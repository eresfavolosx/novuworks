import { afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';

registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith('.css')) {
      return {
        format: 'module',
        shortCircuit: true,
        source: '',
      };
    }
    return nextLoad(url, context);
  },
});

const prevLocalStorageDesc = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  writable: true,
  value: { getItem: () => null, setItem: () => {} },
});
const { RevOpsTerminal } = await import('../src/revops-terminal.js');
const {
  I18N_STRINGS,
  switchLanguage,
  updateDomTranslations,
  updateProfileDataForLanguage,
} = await import('../src/i18n.js');
if (prevLocalStorageDesc) {
  Object.defineProperty(globalThis, 'localStorage', prevLocalStorageDesc);
} else {
  delete globalThis.localStorage;
}

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VOID_TAGS = new Set(['br', 'hr', 'img', 'input', 'meta', 'link']);
const savedGlobals = new Map();
const trackedTerminals = [];

function setGlobal(key, value) {
  if (!savedGlobals.has(key)) {
    savedGlobals.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
  }
  if (value === undefined) {
    delete globalThis[key];
  } else {
    Object.defineProperty(globalThis, key, {
      configurable: true,
      writable: true,
      value,
    });
  }
}

function restoreGlobals() {
  for (const [key, descriptor] of savedGlobals.entries()) {
    if (descriptor) {
      Object.defineProperty(globalThis, key, descriptor);
    } else {
      delete globalThis[key];
    }
  }
  savedGlobals.clear();
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function decodeHtmlEntities(text) {
  return String(text || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&#39;/g, "'");
}

function parseAttrs(raw) {
  const attrs = new Map();
  const attrRe = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match;
  while ((match = attrRe.exec(raw)) !== null) {
    const val = match[2] ?? match[3] ?? match[4] ?? '';
    attrs.set(match[1].toLowerCase(), decodeHtmlEntities(val));
  }
  return attrs;
}

function splitSelectorChain(selector) {
  return selector
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function matchesSimpleSelector(el, token) {
  if (!el || el.nodeType !== 1) return false;
  let rest = token.trim();
  if (!rest) return false;

  const tagMatch = rest.match(/^([a-zA-Z][a-zA-Z0-9-]*)/);
  if (tagMatch) {
    if (el.localName !== tagMatch[1].toLowerCase()) return false;
    rest = rest.slice(tagMatch[0].length);
  }

  while (rest.length > 0) {
    if (rest[0] === '#') {
      const m = rest.match(/^#([a-zA-Z0-9_-]+)/);
      if (!m) return false;
      if (el.getAttribute('id') !== m[1]) return false;
      rest = rest.slice(m[0].length);
    } else if (rest[0] === '.') {
      const m = rest.match(/^\.([a-zA-Z0-9_-]+)/);
      if (!m) return false;
      if (!el.classList.contains(m[1])) return false;
      rest = rest.slice(m[0].length);
    } else if (rest[0] === '[') {
      const m = rest.match(/^\[([a-zA-Z0-9_:-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\]]*)))?\]/);
      if (!m) return false;
      const attrName = m[1].toLowerCase();
      if (!el.hasAttribute(attrName)) return false;
      const expected = m[2] ?? m[3] ?? m[4];
      if (expected !== undefined && el.getAttribute(attrName) !== expected) return false;
      rest = rest.slice(m[0].length);
    } else {
      return false;
    }
  }
  return true;
}

function parseHtmlInto(root, html, doc) {
  root.childNodes.length = 0;
  const cleaned = String(html || '').replace(/<!--[\s\S]*?-->/g, '');
  const stack = [root];
  const tokenRe = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)([^>]*?)(\/?)>/g;
  let lastIndex = 0;
  let match;

  while ((match = tokenRe.exec(cleaned)) !== null) {
    if (match.index > lastIndex) {
      const text = decodeHtmlEntities(cleaned.slice(lastIndex, match.index));
      stack[stack.length - 1].appendChild(doc.createTextNode(text));
    }
    const isClose = match[1] === '/';
    const tag = match[2].toLowerCase();
    const rawAttrs = match[3] || '';
    const isSelfClosing = match[4] === '/' || VOID_TAGS.has(tag);

    if (isClose) {
      for (let i = stack.length - 1; i >= 1; i--) {
        if (stack[i].localName === tag) {
          stack.length = i;
          break;
        }
      }
    } else {
      const el = doc.createElement(tag);
      for (const [k, v] of parseAttrs(rawAttrs)) {
        el.setAttribute(k, v);
      }
      stack[stack.length - 1].appendChild(el);
      if (!isSelfClosing) {
        stack.push(el);
      }
    }
    lastIndex = tokenRe.lastIndex;
  }

  if (lastIndex < cleaned.length) {
    stack[stack.length - 1].appendChild(doc.createTextNode(decodeHtmlEntities(cleaned.slice(lastIndex))));
  }
}

function createEventTargetMixin() {
  const listeners = new Map();

  function removeListener(type, fn) {
    const list = listeners.get(type);
    if (!list) return;
    const idx = list.indexOf(fn);
    if (idx !== -1) list.splice(idx, 1);
  }

  return {
    addEventListener(type, fn, options) {
      if (typeof fn !== 'function') return;
      const signal = options && typeof options === 'object' ? options.signal : undefined;
      if (signal?.aborted) return;
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
      if (signal && typeof signal.addEventListener === 'function') {
        signal.addEventListener('abort', () => removeListener(type, fn), { once: true });
      }
    },
    removeEventListener(type, fn) {
      removeListener(type, fn);
    },
    getListeners(type) {
      return [...(listeners.get(type) || [])];
    },
  };
}

function createMockEnvironment({ reducedMotion = false, direction = 'ltr', clipboardResult = true } = {}) {
  class MockClassList {
    constructor(el) {
      this._el = el;
    }
    _getSet() {
      const raw = this._el.getAttribute('class') || '';
      return new Set(raw.split(/\s+/).filter(Boolean));
    }
    _writeSet(set) {
      const value = [...set].join(' ');
      if (value) this._el._attrs.set('class', value);
      else this._el._attrs.delete('class');
    }
    add(...names) {
      const set = this._getSet();
      names.forEach((n) => n && set.add(n));
      this._writeSet(set);
    }
    remove(...names) {
      const set = this._getSet();
      names.forEach((n) => set.delete(n));
      this._writeSet(set);
    }
    toggle(name, force) {
      const set = this._getSet();
      const has = set.has(name);
      const next = force !== undefined ? Boolean(force) : !has;
      if (next) set.add(name);
      else set.delete(name);
      this._writeSet(set);
      return next;
    }
    contains(name) {
      return this._getSet().has(name);
    }
  }

  class MockText {
    constructor(value, doc) {
      this.nodeType = 3;
      this.nodeValue = String(value);
      this.ownerDocument = doc;
      this.parentNode = null;
    }
    get textContent() {
      return this.nodeValue;
    }
  }

  class MockElement {
    constructor(tag, doc) {
      this.nodeType = 1;
      this.localName = tag.toLowerCase();
      this.tagName = tag.toUpperCase();
      this.ownerDocument = doc;
      this.parentNode = null;
      this.childNodes = [];
      this._attrs = new Map();
      this.classList = new MockClassList(this);
      this.style = {};
      this.scrollIntoViewCalls = [];
      this._events = createEventTargetMixin();

      this.dataset = new Proxy(this, {
        get(target, prop) {
          if (typeof prop !== 'string') return undefined;
          const attr = `data-${prop.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}`;
          return target.hasAttribute(attr) ? target.getAttribute(attr) : undefined;
        },
        set(target, prop, value) {
          if (typeof prop !== 'string') return false;
          const attr = `data-${prop.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}`;
          target.setAttribute(attr, String(value));
          return true;
        },
      });
    }

    get children() {
      return this.childNodes.filter((n) => n.nodeType === 1);
    }

    get id() {
      return this.getAttribute('id') || '';
    }
    set id(v) {
      this.setAttribute('id', v);
    }

    get tabIndex() {
      const raw = this.getAttribute('tabindex');
      return raw === null ? -1 : Number(raw);
    }
    set tabIndex(v) {
      this.setAttribute('tabindex', String(v));
    }

    get hidden() {
      if (!this.hasAttribute('hidden')) return false;
      const val = this.getAttribute('hidden');
      return val === 'until-found' ? 'until-found' : true;
    }
    set hidden(v) {
      if (v === false || v === null || v === undefined) {
        this.removeAttribute('hidden');
      } else if (v === 'until-found') {
        this.setAttribute('hidden', 'until-found');
      } else {
        this.setAttribute('hidden', '');
      }
    }

    get textContent() {
      return this.childNodes.map((n) => n.textContent).join('');
    }
    set textContent(value) {
      this.childNodes.length = 0;
      if (value !== null && value !== undefined && value !== '') {
        this.appendChild(this.ownerDocument.createTextNode(String(value)));
      }
    }

    get innerHTML() {
      return this.childNodes.map((n) => (n.nodeType === 3 ? n.nodeValue : `<${n.localName}>${n.innerHTML}</${n.localName}>`)).join('');
    }
    set innerHTML(html) {
      parseHtmlInto(this, html, this.ownerDocument);
    }

    appendChild(node) {
      node.parentNode = this;
      this.childNodes.push(node);
      return node;
    }

    setAttribute(name, value) {
      this._attrs.set(String(name).toLowerCase(), String(value));
    }
    getAttribute(name) {
      const val = this._attrs.get(String(name).toLowerCase());
      return val === undefined ? null : val;
    }
    hasAttribute(name) {
      return this._attrs.has(String(name).toLowerCase());
    }
    removeAttribute(name) {
      this._attrs.delete(String(name).toLowerCase());
    }

    contains(node) {
      let cur = node;
      while (cur) {
        if (cur === this) return true;
        cur = cur.parentNode;
      }
      return false;
    }

    focus() {
      this.ownerDocument.activeElement = this;
    }

    select() {}

    remove() {
      if (!this.parentNode) return;
      const idx = this.parentNode.childNodes.indexOf(this);
      if (idx !== -1) this.parentNode.childNodes.splice(idx, 1);
      this.parentNode = null;
    }

    scrollIntoView(opts) {
      this.scrollIntoViewCalls.push(opts);
    }

    addEventListener(type, fn, options) {
      this._events.addEventListener(type, fn, options);
    }
    removeEventListener(type, fn) {
      this._events.removeEventListener(type, fn);
    }

    dispatchEvent(evt) {
      const eventObj = evt && typeof evt === 'object' ? evt : { type: String(evt) };
      eventObj.target = eventObj.target || this;
      eventObj.defaultPrevented = Boolean(eventObj.defaultPrevented);
      eventObj.preventDefault = () => {
        eventObj.defaultPrevented = true;
      };
      let node = this;
      while (node) {
        eventObj.currentTarget = node;
        if (node._events) {
          for (const fn of node._events.getListeners(eventObj.type)) {
            fn.call(node, eventObj);
          }
        }
        node = node.parentNode;
      }
      return !eventObj.defaultPrevented;
    }

    click() {
      return this.dispatchEvent({ type: 'click' });
    }

    querySelectorAll(selector) {
      const groups = selector.split(',').map((s) => splitSelectorChain(s)).filter((g) => g.length > 0);
      const results = [];

      const matchChain = (el, chain) => {
        if (!matchesSimpleSelector(el, chain[chain.length - 1])) return false;
        if (chain.length === 1) return true;
        let idx = chain.length - 2;
        let ancestor = el.parentNode;
        while (ancestor && idx >= 0) {
          if (ancestor.nodeType === 1 && matchesSimpleSelector(ancestor, chain[idx])) {
            idx -= 1;
          }
          ancestor = ancestor.parentNode;
        }
        return idx < 0;
      };

      const walk = (parent) => {
        for (const child of parent.children) {
          if (groups.some((chain) => matchChain(child, chain))) {
            results.push(child);
          }
          walk(child);
        }
      };
      walk(this);
      return results;
    }

    querySelector(selector) {
      return this.querySelectorAll(selector)[0] ?? null;
    }
  }

  const windowEvents = createEventTargetMixin();
  const storage = new Map();
  let clipboardWrites = [];

  const doc = {
    title: '',
    activeElement: null,
    documentElement: { lang: 'en' },
    body: null,
    execCommand: () => false,
    createElement(tag) {
      return new MockElement(tag, doc);
    },
    createTextNode(text) {
      return new MockText(text, doc);
    },
    querySelectorAll() {
      return [];
    },
    getElementById(id) {
      return doc.body?.querySelector(`#${id}`) ?? null;
    },
  };
  doc.body = doc.createElement('body');

  const win = {
    location: { search: '' },
    matchMedia: (query) => ({
      matches: reducedMotion && query === '(prefers-reduced-motion: reduce)',
      media: query,
    }),
    addEventListener: windowEvents.addEventListener,
    removeEventListener: windowEvents.removeEventListener,
    dispatchEvent(evt) {
      for (const fn of windowEvents.getListeners(evt.type)) {
        fn.call(win, evt);
      }
      return true;
    },
  };

  setGlobal('document', doc);
  setGlobal('window', win);
  setGlobal('localStorage', {
    getItem: (k) => storage.get(k) ?? null,
    setItem: (k, v) => storage.set(k, String(v)),
  });
  setGlobal('getComputedStyle', () => ({ direction }));
  setGlobal('navigator', {
    clipboard: {
      writeText: async (text) => {
        if (clipboardResult instanceof Error) throw clipboardResult;
        if (!clipboardResult) throw new Error('Clipboard denied');
        clipboardWrites.push(text);
      },
    },
  });
  setGlobal(
    'CustomEvent',
    class {
      constructor(type, init) {
        this.type = type;
        this.detail = init?.detail;
      }
    }
  );

  const container = doc.createElement('div');
  container.id = 'revops-terminal-mount';
  doc.body.appendChild(container);

  return {
    doc,
    win,
    container,
    getClipboardWrites: () => clipboardWrites,
    setClipboardResult: (next) => {
      clipboardResult = next;
    },
  };
}

function mountTerminal(envOptions = {}) {
  const env = createMockEnvironment(envOptions);
  switchLanguage('en', null, false);
  const terminal = new RevOpsTerminal(env.container);
  trackedTerminals.push(terminal);
  return { ...env, terminal };
}

afterEach(() => {
  while (trackedTerminals.length > 0) {
    trackedTerminals.pop().destroy();
  }
  restoreGlobals();
  updateProfileDataForLanguage('en');
  updateDomTranslations('en');
});

describe('RevOpsTerminal i18n, accessibility, copy, and lifecycle', () => {
  it('renders WAI-ARIA tablist/tabpanel semantics, keyboard-scrollable code regions, and table accessibility in EN', () => {
    const { container } = mountTerminal();

    const tablist = container.querySelector('[role="tablist"]');
    assert.ok(tablist);
    assert.equal(tablist.getAttribute('aria-label'), I18N_STRINGS.en.revops_tablist_aria);

    const tabs = container.querySelectorAll('[role="tab"]');
    assert.equal(tabs.length, 3);
    assert.equal(tabs[0].getAttribute('aria-selected'), 'true');
    assert.equal(tabs[0].getAttribute('tabindex'), '0');
    assert.equal(tabs[1].getAttribute('aria-selected'), 'false');
    assert.equal(tabs[1].getAttribute('tabindex'), '-1');
    for (const tab of tabs) {
      assert.equal(tab.hasAttribute('aria-controls'), false, 'Tabs should omit unused aria-controls');
    }

    const panels = container.querySelectorAll('[role="tabpanel"]');
    assert.equal(panels.length, 3);
    assert.equal(panels[0].hasAttribute('hidden'), false);
    assert.equal(panels[1].getAttribute('hidden'), 'until-found');
    assert.equal(panels[2].getAttribute('hidden'), 'until-found');
    assert.equal(panels[0].getAttribute('aria-labelledby'), tabs[0].id);

    const codeRegions = container.querySelectorAll('pre.win-code');
    assert.equal(codeRegions.length, 3);
    for (const pre of codeRegions) {
      assert.equal(pre.getAttribute('tabindex'), '0');
      assert.equal(pre.getAttribute('role'), 'region');
      assert.ok(pre.getAttribute('aria-label').includes('Source code for '));
    }

    const tables = container.querySelectorAll('.term-data-table');
    assert.equal(tables.length, 3);
    for (const table of tables) {
      const caption = table.querySelector('caption');
      assert.ok(caption && caption.textContent.trim().length > 0);
      const colHeaders = table.querySelectorAll('thead th');
      assert.equal(colHeaders.length, 4);
      colHeaders.forEach((th) => assert.equal(th.getAttribute('scope'), 'col'));
      const rowHeaders = table.querySelectorAll('tbody th');
      assert.ok(rowHeaders.length >= 3);
      rowHeaders.forEach((th) => assert.equal(th.getAttribute('scope'), 'row'));
      const style = table.getAttribute('style') || '';
      assert.ok(style.includes(`--label-2: '${colHeaders[1].textContent}'`));
      assert.ok(style.includes(`--label-3: '${colHeaders[2].textContent}'`));
      assert.ok(style.includes(`--label-4: '${colHeaders[3].textContent}'`));
    }

    const svgs = container.querySelectorAll('svg');
    assert.ok(svgs.length >= 9);
    for (const svg of svgs) {
      assert.equal(svg.getAttribute('aria-hidden'), 'true');
    }

    const copyBtn = container.querySelector('[data-copy-tab="attribution"]');
    assert.ok(copyBtn);
    assert.equal(copyBtn.querySelector('.win-copy-label').textContent, I18N_STRINGS.en.revops_copy_btn);
    assert.ok(copyBtn.textContent.includes(I18N_STRINGS.en.revops_copy_btn));

    const status = container.querySelector('[data-revops-status]');
    assert.ok(status);
    assert.equal(status.getAttribute('role'), 'status');
    assert.equal(status.getAttribute('aria-live'), 'polite');
    assert.equal(status.getAttribute('aria-atomic'), 'true');
  });

  it('localizes dynamically on novu:language-changed, preserves active tab/focus, and uses semantic risk/agent classes', () => {
    const src = fs.readFileSync(path.join(ROOT_DIR, 'src/revops-terminal.js'), 'utf8');
    assert.equal(/[\u201c\u201d]/.test(src), false, 'src/revops-terminal.js must use straight double quotes');

    const { container, doc, terminal } = mountTerminal();
    terminal.selectTab('churn', { focusTab: true, playAudio: false });

    const runChurnBtn = container.querySelector('[data-run-tab="churn"]');
    runChurnBtn.focus();

    switchLanguage('es', null, false);

    assert.equal(terminal.activeTab, 'churn');
    assert.equal(doc.activeElement.dataset.runTab, 'churn');
    assert.equal(container.querySelector('.revops-heading').textContent, I18N_STRINGS.es.revops_heading);
    assert.equal(container.querySelector('[role="tablist"]').getAttribute('aria-label'), I18N_STRINGS.es.revops_tablist_aria);
    assert.equal(container.querySelector('[data-run-tab="churn"]').textContent.trim(), I18N_STRINGS.es.revops_run_btn);
    assert.equal(container.querySelector('[data-copy-tab="churn"] .win-copy-label').textContent, I18N_STRINGS.es.revops_copy_btn);

    const churnTable = container.querySelector('#revops-panel-churn .term-data-table');
    const esChurnHeaders = churnTable.querySelectorAll('thead th');
    assert.equal(esChurnHeaders[0].textContent, 'Colaboración Creativa');
    assert.ok(churnTable.getAttribute('style').includes("--label-2: 'Señal de Fricción'"));
    assert.equal(churnTable.querySelectorAll('.td-risk-low').length, 2);
    assert.equal(churnTable.querySelectorAll('.td-risk-high').length, 1);

    const agentsTable = container.querySelector('#revops-panel-agents .term-data-table');
    assert.equal(agentsTable.querySelectorAll('.agent-tag-active').length, 2);
    assert.equal(agentsTable.querySelectorAll('.agent-tag-idle').length, 1);

    switchLanguage('en', null, false);
    switchLanguage('es', null, false);
    assert.equal(container.querySelector('.revops-kicker').textContent, I18N_STRINGS.es.revops_kicker);
    assert.equal(terminal.activeTab, 'churn');
  });

  it('supports keyboard navigation, RTL mirroring, and beforematch reveal', () => {
    const { container, terminal } = mountTerminal();
    const tablist = container.querySelector('[role="tablist"]');
    const firstTab = container.querySelector('#revops-tab-attribution');
    firstTab.focus();

    tablist.dispatchEvent({ type: 'keydown', key: 'ArrowRight' });
    assert.equal(terminal.activeTab, 'churn');
    assert.equal(container.querySelector('#revops-tab-churn').getAttribute('aria-selected'), 'true');

    tablist.dispatchEvent({ type: 'keydown', key: 'ArrowRight' });
    assert.equal(terminal.activeTab, 'agents');

    tablist.dispatchEvent({ type: 'keydown', key: 'ArrowRight' });
    assert.equal(terminal.activeTab, 'attribution');

    tablist.dispatchEvent({ type: 'keydown', key: 'ArrowLeft' });
    assert.equal(terminal.activeTab, 'agents');

    tablist.dispatchEvent({ type: 'keydown', key: 'Home' });
    assert.equal(terminal.activeTab, 'attribution');

    tablist.dispatchEvent({ type: 'keydown', key: 'End' });
    assert.equal(terminal.activeTab, 'agents');

    // RTL direction reverses ArrowLeft / ArrowRight
    setGlobal('getComputedStyle', () => ({ direction: 'rtl' }));
    terminal.selectTab('attribution', { focusTab: true, playAudio: false });
    tablist.dispatchEvent({ type: 'keydown', key: 'ArrowLeft' });
    assert.equal(terminal.activeTab, 'churn');
    tablist.dispatchEvent({ type: 'keydown', key: 'ArrowRight' });
    assert.equal(terminal.activeTab, 'attribution');

    // Find-in-page beforematch on hidden="until-found" panel switches tab state
    const agentsPanel = container.querySelector('#revops-panel-agents');
    agentsPanel.dispatchEvent({ type: 'beforematch' });
    assert.equal(terminal.activeTab, 'agents');
    assert.equal(agentsPanel.hasAttribute('hidden'), false);
    assert.equal(container.querySelector('#revops-panel-attribution').getAttribute('hidden'), 'until-found');
  });

  it('completes synthesis synchronously under reduced motion and handles cancellation cleanly in standard motion', async () => {
    const reduced = mountTerminal({ reducedMotion: true });
    reduced.terminal.runQuery('attribution');

    assert.equal(reduced.terminal.isExecuting, false);
    assert.equal(reduced.terminal.executedTabs.has('attribution'), true);
    const reducedRunBtn = reduced.container.querySelector('[data-run-tab="attribution"]');
    assert.ok(reducedRunBtn.textContent.includes('Executed in 142ms'));
    const reducedResults = reduced.container.querySelector('[data-results-panel="attribution"]');
    assert.equal(reducedResults.classList.contains('flash-glow'), false);

    await sleep(45);
    const firstMsg = reduced.container.querySelector('[data-revops-status]').textContent;
    assert.ok(firstMsg.includes('Journey Synthesis (SQL) executed in 142ms'));

    // Repeating identical run appends NBSP so screen readers re-announce
    reduced.terminal.runQuery('attribution');
    await sleep(45);
    const secondMsg = reduced.container.querySelector('[data-revops-status]').textContent;
    assert.equal(secondMsg, `${firstMsg}\u00A0`);

    // Language switch preserves executed state in ES
    switchLanguage('es', null, false);
    assert.ok(reduced.container.querySelector('[data-run-tab="attribution"]').textContent.includes('Ejecutado en 142ms'));
    reduced.terminal.destroy();

    // Standard motion path: no interstitial live announcement, clean cancel on tab switch, glow on completion
    const standard = mountTerminal({ reducedMotion: false });
    standard.terminal.runQuery('attribution');
    const stdBtn = standard.container.querySelector('[data-run-tab="attribution"]');
    const stdResults = standard.container.querySelector('[data-results-panel="attribution"]');
    assert.equal(standard.terminal.isExecuting, true);
    assert.equal(stdBtn.getAttribute('aria-disabled'), 'true');
    assert.equal(stdResults.getAttribute('aria-busy'), 'true');
    assert.equal(standard.container.querySelector('[data-revops-status]').textContent, '');

    // Tab switch mid-run cancels safely
    standard.terminal.selectTab('churn', { playAudio: false });
    assert.equal(standard.terminal.isExecuting, false);
    assert.equal(stdBtn.hasAttribute('aria-disabled'), false);
    assert.equal(stdResults.hasAttribute('aria-busy'), false);

    // Full execution completes cleanly and clears flash-glow after 600ms
    standard.terminal.runQuery('churn');
    await sleep(400);
    assert.equal(standard.terminal.isExecuting, false);
    const churnResults = standard.container.querySelector('[data-results-panel="churn"]');
    assert.equal(churnResults.classList.contains('flash-glow'), true);
    assert.ok(standard.container.querySelector('[data-revops-status]').textContent.includes('Collaboration Vitality (Python) executed in 98ms'));

    await sleep(650);
    assert.equal(churnResults.classList.contains('flash-glow'), false);
  });

  it('copies snippet source to clipboard and reports copied or failure status', async () => {
    const { container, terminal, getClipboardWrites, setClipboardResult } = mountTerminal();

    await terminal.copyCode('attribution');
    assert.deepEqual(getClipboardWrites(), [terminal.queries.attribution.code]);
    const copyBtn = container.querySelector('[data-copy-tab="attribution"]');
    assert.equal(copyBtn.getAttribute('data-copy-state'), 'copied');
    assert.equal(copyBtn.querySelector('.win-copy-label').textContent, I18N_STRINGS.en.revops_copied_btn);
    await sleep(45);
    assert.ok(
      container.querySelector('[data-revops-status]').textContent.includes('Curiosity_Journey_Synthesis_Databricks.sql')
    );

    // Failure path sets error state and announces fallback instruction
    setClipboardResult(new Error('Permission denied'));
    await terminal.copyCode('churn');
    const churnCopyBtn = container.querySelector('[data-copy-tab="churn"]');
    assert.equal(churnCopyBtn.getAttribute('data-copy-state'), 'error');
    assert.equal(churnCopyBtn.querySelector('.win-copy-label').textContent, I18N_STRINGS.en.revops_copy_failed_btn);
    await sleep(45);
    assert.ok(
      container.querySelector('[data-revops-status]').textContent.includes('Could not copy code for Empathetic_Collaboration_Health_Scorer.py')
    );
  });

  it('aborts window/DOM listeners and clears timers on destroy()', async () => {
    const { container, terminal } = mountTerminal({ reducedMotion: false });
    terminal.runQuery('attribution');
    terminal.destroy();

    switchLanguage('es', null, false);
    assert.equal(container.querySelector('.revops-heading').textContent, I18N_STRINGS.en.revops_heading);

    await sleep(400);
    assert.equal(container.querySelector('[data-revops-status]').textContent, '');
  });

  it('provides WCAG AAA light-mode overrides, reduced-motion opt-in, forced-colors, and focus-visible rules in CSS', () => {
    const css = fs.readFileSync(path.join(ROOT_DIR, 'src/revops-terminal.css'), 'utf8');
    assert.ok(css.includes('#065f46'), 'Expected WCAG AAA light-mode emerald text color');
    assert.ok(css.includes('#991b1b'), 'Expected WCAG AAA light-mode crimson text color');
    assert.ok(css.includes('#784900'), 'Expected WCAG AAA light-mode gold kicker color');
    assert.ok(css.includes('#5c3d00'), 'Expected WCAG AAA light-mode active tab color');
    assert.ok(css.includes('@media (prefers-reduced-motion: no-preference)'));
    assert.ok(css.includes('@media (forced-colors: active)'));
    assert.ok(css.includes(':focus-visible'));
    assert.ok(css.includes('@media (pointer: coarse)'));
    assert.ok(css.includes('@container (width < 600px)'));
  });
});
