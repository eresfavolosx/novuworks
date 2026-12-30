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
const { ArchitecturePlanner, PLANNER_STAGES } = await import('../src/planner.js');
const { DISCIPLINES, ROI_PRESETS } = await import('../src/data.js');
const { I18N_STRINGS, switchLanguage, updateProfileDataForLanguage } = await import('../src/i18n.js');
if (prevLocalStorageDesc) {
  Object.defineProperty(globalThis, 'localStorage', prevLocalStorageDesc);
} else {
  delete globalThis.localStorage;
}

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PLANNER_SRC = fs.readFileSync(path.join(ROOT_DIR, 'src/planner.js'), 'utf8');
const PLANNER_CSS = fs.readFileSync(path.join(ROOT_DIR, 'src/planner.css'), 'utf8');
const VOID_TAGS = new Set(['br', 'hr', 'img', 'input', 'meta', 'link']);
const savedGlobals = new Map();
const trackedPlanners = [];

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

function matchesChain(el, chain) {
  const parts = chain.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return false;
  if (!matchesSimpleSelector(el, parts[parts.length - 1])) return false;
  let cursor = el.parentNode;
  for (let i = parts.length - 2; i >= 0; i -= 1) {
    let found = false;
    while (cursor && cursor.nodeType === 1) {
      if (matchesSimpleSelector(cursor, parts[i])) {
        found = true;
        cursor = cursor.parentNode;
        break;
      }
      cursor = cursor.parentNode;
    }
    if (!found) return false;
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
      for (let i = stack.length - 1; i >= 1; i -= 1) {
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

function camelToKebab(key) {
  return key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
}

function createDomEnv({ withCommandEvent = false, clipboardOk = true, direction = 'ltr' } = {}) {
  const windowListeners = new Map();
  let openDialog = null;
  let nextFrameId = 1;
  const pendingFrames = new Map();
  const clipboardWrites = [];
  const dirByEl = new WeakMap();

  class MockClassList {
    constructor(el) {
      this._el = el;
    }
    _read() {
      const raw = this._el._attrs.get('class') || '';
      return new Set(raw.split(/\s+/).filter(Boolean));
    }
    _write(set) {
      const val = [...set].join(' ');
      if (val) this._el._attrs.set('class', val);
      else this._el._attrs.delete('class');
    }
    add(...names) {
      const set = this._read();
      names.forEach((n) => set.add(n));
      this._write(set);
    }
    remove(...names) {
      const set = this._read();
      names.forEach((n) => set.delete(n));
      this._write(set);
    }
    toggle(name, force) {
      const set = this._read();
      const shouldAdd = force === undefined ? !set.has(name) : Boolean(force);
      if (shouldAdd) set.add(name);
      else set.delete(name);
      this._write(set);
      return shouldAdd;
    }
    contains(name) {
      return this._read().has(name);
    }
  }

  class MockNode {
    constructor(nodeType, ownerDocument) {
      this.nodeType = nodeType;
      this.ownerDocument = ownerDocument;
      this.parentNode = null;
      this.childNodes = [];
    }
    appendChild(node) {
      node.parentNode = this;
      this.childNodes.push(node);
      return node;
    }
  }

  class MockText extends MockNode {
    constructor(text, ownerDocument) {
      super(3, ownerDocument);
      this.nodeValue = String(text);
    }
    get textContent() {
      return this.nodeValue;
    }
  }

  class MockElement extends MockNode {
    constructor(tagName, ownerDocument) {
      super(1, ownerDocument);
      this.localName = tagName.toLowerCase();
      this.tagName = tagName.toUpperCase();
      this._attrs = new Map();
      this._listeners = new Map();
      this.classList = new MockClassList(this);
      this.style = {};
      this.open = false;
      this.focusCalls = 0;
      const el = this;
      this.dataset = new Proxy(
        {},
        {
          get(_, prop) {
            return el._attrs.get(`data-${camelToKebab(String(prop))}`);
          },
          set(_, prop, val) {
            el._attrs.set(`data-${camelToKebab(String(prop))}`, String(val));
            return true;
          },
          deleteProperty(_, prop) {
            el._attrs.delete(`data-${camelToKebab(String(prop))}`);
            return true;
          },
        }
      );
    }
    get id() {
      return this._attrs.get('id') || '';
    }
    get offsetWidth() {
      return 120;
    }
    get innerHTML() {
      return this.childNodes
        .map((c) => {
          if (c.nodeType === 3) return c.nodeValue;
          const attrStr = [...c._attrs.entries()].map(([k, v]) => ` ${k}="${v}"`).join('');
          return VOID_TAGS.has(c.localName)
            ? `<${c.localName}${attrStr}>`
            : `<${c.localName}${attrStr}>${c.innerHTML}</${c.localName}>`;
        })
        .join('');
    }
    set innerHTML(val) {
      parseHtmlInto(this, String(val), this.ownerDocument);
    }
    get textContent() {
      return this.childNodes.map((c) => c.textContent).join('');
    }
    set textContent(val) {
      this.childNodes.length = 0;
      if (val !== '' && val !== null && val !== undefined) {
        this.appendChild(this.ownerDocument.createTextNode(String(val)));
      }
    }
    getAttribute(name) {
      const k = String(name).toLowerCase();
      return this._attrs.has(k) ? this._attrs.get(k) : null;
    }
    setAttribute(name, val) {
      this._attrs.set(String(name).toLowerCase(), String(val));
    }
    removeAttribute(name) {
      this._attrs.delete(String(name).toLowerCase());
    }
    hasAttribute(name) {
      return this._attrs.has(String(name).toLowerCase());
    }
    contains(target) {
      let cur = target;
      while (cur) {
        if (cur === this) return true;
        cur = cur.parentNode;
      }
      return false;
    }
    closest(selector) {
      let cur = this;
      while (cur && cur.nodeType === 1) {
        if (matchesSimpleSelector(cur, selector)) return cur;
        cur = cur.parentNode;
      }
      return null;
    }
    querySelectorAll(selector) {
      const groups = selector.split(',').map((s) => s.trim()).filter(Boolean);
      const out = [];
      const walk = (node) => {
        for (const child of node.childNodes) {
          if (child.nodeType === 1) {
            if (groups.some((g) => matchesChain(child, g))) out.push(child);
            walk(child);
          }
        }
      };
      walk(this);
      return out;
    }
    querySelector(selector) {
      return this.querySelectorAll(selector)[0] ?? null;
    }
    addEventListener(type, fn, options = {}) {
      if (options?.signal?.aborted) return;
      const capture = typeof options === 'boolean' ? options : Boolean(options?.capture);
      if (!this._listeners.has(type)) this._listeners.set(type, new Set());
      const entry = { fn, capture };
      this._listeners.get(type).add(entry);
      if (options?.signal) {
        options.signal.addEventListener('abort', () => this._listeners.get(type)?.delete(entry), {
          once: true,
        });
      }
    }
    removeEventListener(type, fn) {
      const set = this._listeners.get(type);
      if (!set) return;
      for (const entry of set) {
        if (entry.fn === fn) set.delete(entry);
      }
    }
    listenerCount(type) {
      return (this._listeners.get(type) ?? new Set()).size;
    }
    dispatchEvent(event) {
      const evt = {
        target: this,
        defaultPrevented: false,
        preventDefault() {
          this.defaultPrevented = true;
        },
        ...event,
      };
      for (const entry of [...(this._listeners.get(evt.type) ?? [])]) {
        entry.fn(evt);
      }
      return !evt.defaultPrevented;
    }
    focus() {
      this.focusCalls += 1;
      this.ownerDocument.activeElement = this;
    }
    click() {
      this.dispatchEvent({ type: 'click', target: this });
    }
  }

  const doc = {
    documentElement: { lang: 'en' },
    activeElement: null,
    body: null,
    createElement(tag) {
      return new MockElement(tag, doc);
    },
    createTextNode(text) {
      return new MockText(text, doc);
    },
    getElementById(id) {
      if (id === 'resume-dialog' && openDialog?.id === 'resume-dialog') return openDialog;
      return doc.body?.querySelector(`#${id}`) ?? null;
    },
    querySelector(selector) {
      if (selector === 'dialog[open]') return openDialog?.open ? openDialog : null;
      return doc.body?.querySelector(selector) ?? null;
    },
    querySelectorAll(selector) {
      return doc.body?.querySelectorAll(selector) ?? [];
    },
  };
  doc.body = new MockElement('body', doc);
  const container = new MockElement('div', doc);
  container.setAttribute('id', 'planner-mount-point');
  doc.body.appendChild(container);

  const win = {
    location: { search: '' },
    addEventListener(type, fn, options = {}) {
      if (options?.signal?.aborted) return;
      if (!windowListeners.has(type)) windowListeners.set(type, new Set());
      const entry = { fn };
      windowListeners.get(type).add(entry);
      if (options?.signal) {
        options.signal.addEventListener('abort', () => windowListeners.get(type)?.delete(entry), {
          once: true,
        });
      }
    },
    removeEventListener(type, fn) {
      const set = windowListeners.get(type);
      if (!set) return;
      for (const entry of set) {
        if (entry.fn === fn) set.delete(entry);
      }
    },
    dispatchEvent(event) {
      for (const entry of [...(windowListeners.get(event.type) ?? [])]) {
        entry.fn(event);
      }
    },
    listenerCount(type) {
      return (windowListeners.get(type) ?? new Set()).size;
    },
  };
  if (withCommandEvent) {
    win.CommandEvent = class CommandEvent {
      constructor(type, init = {}) {
        this.type = type;
        this.command = init.command;
        this.source = init.source;
      }
    };
  }

  const flushFrames = () => {
    const entries = [...pendingFrames.entries()];
    pendingFrames.clear();
    for (const [, cb] of entries) cb();
  };

  setGlobal('document', doc);
  setGlobal('window', win);
  setGlobal('localStorage', { getItem: () => null, setItem: () => {} });
  setGlobal(
    'CustomEvent',
    class {
      constructor(type, init = {}) {
        this.type = type;
        this.detail = init.detail;
      }
    }
  );
  setGlobal('requestAnimationFrame', (cb) => {
    const id = nextFrameId++;
    pendingFrames.set(id, cb);
    return id;
  });
  setGlobal('cancelAnimationFrame', (id) => {
    pendingFrames.delete(id);
  });
  setGlobal('getComputedStyle', (el) => ({
    direction: dirByEl.get(el) || direction,
  }));
  setGlobal('navigator', {
    clipboard: {
      async writeText(text) {
        if (!clipboardOk) throw new Error('clipboard denied');
        clipboardWrites.push(text);
      },
    },
  });

  return {
    doc,
    win,
    container,
    clipboardWrites,
    flushFrames,
    setDirection(el, dir) {
      dirByEl.set(el, dir);
    },
    setOpenDialog(dialogEl) {
      openDialog = dialogEl;
    },
  };
}

function mountPlanner(container, onHighlight) {
  const planner = new ArchitecturePlanner(container, onHighlight);
  trackedPlanners.push(planner);
  return planner;
}

afterEach(() => {
  while (trackedPlanners.length > 0) {
    trackedPlanners.pop().destroy();
  }
  restoreGlobals();
  switchLanguage('en', null, false);
  updateProfileDataForLanguage('en');
});

describe('ArchitecturePlanner i18n, ARIA, lifecycle, and CSS parity', () => {
  it('maintains EN/ES parity, straight double quotes, and resolves every planner_* key', () => {
    const enKeys = Object.keys(I18N_STRINGS.en).filter((k) => k.startsWith('planner_')).sort();
    const esKeys = Object.keys(I18N_STRINGS.es).filter((k) => k.startsWith('planner_')).sort();
    assert.ok(enKeys.length >= 50);
    assert.deepEqual(esKeys, enKeys);

    for (const key of enKeys) {
      assert.ok(String(I18N_STRINGS.en[key]).trim(), `empty EN value for ${key}`);
      assert.ok(String(I18N_STRINGS.es[key]).trim(), `empty ES value for ${key}`);
      assert.equal(
        /[\u201c\u201d]/.test(I18N_STRINGS.en[key] + I18N_STRINGS.es[key]),
        false,
        `curly quotes found in ${key}`
      );
    }

    assert.equal(/[\u201c\u201d]/.test(PLANNER_SRC), false, 'planner.js must use straight double quotes');

    const referenced = new Set(PLANNER_SRC.match(/planner_[a-z0-9_]+/g) || []);
    for (const prefix of ['planner_preset_', 'planner_pillar_']) {
      referenced.delete(prefix);
    }
    for (const key of referenced) {
      assert.ok(key in I18N_STRINGS.en, `missing EN key ${key}`);
      assert.ok(key in I18N_STRINGS.es, `missing ES key ${key}`);
    }

    for (const stage of PLANNER_STAGES) {
      assert.ok(stage.labelKey in I18N_STRINGS.en);
      assert.ok(stage.subKey in I18N_STRINGS.en);
    }
    for (const preset of ROI_PRESETS) {
      const key = `planner_preset_${preset.id.replace(/-/g, '_')}`;
      assert.ok(key in I18N_STRINGS.en, `missing preset key ${key}`);
    }
    for (const disc of DISCIPLINES) {
      const key = `planner_pillar_${disc.id}`;
      assert.ok(key in I18N_STRINGS.en, `missing pillar key ${key}`);
    }
  });

  it('is SSR-safe when container or globals are absent', () => {
    setGlobal('document', undefined);
    setGlobal('window', undefined);
    const planner = new ArchitecturePlanner(null);
    assert.equal(planner.selectedStage, 'seed');
    assert.doesNotThrow(() => planner.update());
    assert.doesNotThrow(() => planner.destroy());
  });

  it('renders WAI-ARIA radiogroup, toggle groups, focusable blueprint, and accurate stage metrics in EN', () => {
    const env = createDomEnv();
    const planner = mountPlanner(env.container);

    const radiogroup = env.container.querySelector('[role="radiogroup"]');
    assert.ok(radiogroup);
    const radios = env.container.querySelectorAll('[role="radio"]');
    assert.equal(radios.length, 3);
    assert.equal(radios[0].getAttribute('aria-checked'), 'true');
    assert.equal(radios[0].getAttribute('tabindex'), '0');
    assert.equal(radios[1].getAttribute('aria-checked'), 'false');
    assert.equal(radios[1].getAttribute('tabindex'), '-1');

    const blueprint = env.container.querySelector('#blueprint-code');
    assert.equal(blueprint.getAttribute('role'), 'img');
    assert.equal(blueprint.getAttribute('tabindex'), '0');
    assert.equal(blueprint.getAttribute('aria-labelledby'), 'blueprint-heading blueprint-sr-summary');

    assert.ok(env.container.textContent.includes('Trujillo Alto, PR & Remote'));
    assert.equal(env.container.querySelector('#metric-sla').textContent, '99.99%');

    const seedMetrics = planner.calculateMetrics();
    planner.setStage('enterprise', { announce: false });
    const entMetrics = planner.calculateMetrics();
    assert.ok(entMetrics.deliveryWeeks > seedMetrics.deliveryWeeks);
    assert.equal(env.container.querySelector('#metric-timeline').textContent, `${entMetrics.deliveryWeeks} Weeks`);
    assert.equal(radios[2].getAttribute('aria-checked'), 'true');
    assert.equal(radios[2].getAttribute('tabindex'), '0');
  });

  it('re-localizes dynamically on novu:language-changed while preserving state and focus', () => {
    const env = createDomEnv();
    const planner = mountPlanner(env.container);

    planner.setStage('series-a', { announce: false });
    const stageBtn = env.container.querySelector('.stage-btn[data-stage="series-a"]');
    stageBtn.focus();

    switchLanguage('es', null, false);

    assert.equal(env.container.querySelector('.planner-title').textContent, I18N_STRINGS.es.planner_title);
    assert.equal(env.container.querySelector('.blueprint-title').textContent, I18N_STRINGS.es.planner_blueprint_title);
    assert.equal(env.container.querySelector('#btn-copy-blueprint span').textContent, I18N_STRINGS.es.planner_copy_btn);
    assert.ok(env.container.querySelector('.guarantee-note').textContent.includes('Trujillo Alto, PR y Remoto'));
    assert.ok(env.container.querySelector('#blueprint-ascii').textContent.includes('Microservicios en Contenedores'));
    assert.ok(env.container.querySelector('#blueprint-sr-summary').textContent.includes('Arquitectura de cuatro capas'));
    assert.ok(planner.generateBlueprintMarkdown().includes('ESPECIFICACIÓN Y PLANO DE ARQUITECTURA'));
    assert.equal(env.doc.activeElement.getAttribute('data-stage'), 'series-a');

    // Does not steal focus from an external element
    const externalBtn = env.doc.createElement('button');
    externalBtn.focus();
    switchLanguage('en', null, false);
    assert.equal(env.doc.activeElement, externalBtn);
    assert.equal(env.container.querySelector('.planner-title').textContent, I18N_STRINGS.en.planner_title);
  });

  it('supports keyboard arrows, RTL mirroring, and enforces at least one selected pillar', () => {
    const env = createDomEnv();
    const planner = mountPlanner(env.container);
    const stageGroup = env.container.querySelector('.stage-toggles');
    const getRadios = () => env.container.querySelectorAll('.stage-btn');

    // LTR: ArrowRight moves forward (seed -> series-a)
    getRadios()[0].dispatchEvent({ type: 'keydown', key: 'ArrowRight' });
    assert.equal(planner.selectedStage, 'series-a');
    assert.equal(env.doc.activeElement.dataset.stage, 'series-a');

    // End -> enterprise, Home -> seed
    getRadios()[1].dispatchEvent({ type: 'keydown', key: 'End' });
    assert.equal(planner.selectedStage, 'enterprise');
    getRadios()[2].dispatchEvent({ type: 'keydown', key: 'Home' });
    assert.equal(planner.selectedStage, 'seed');

    // RTL: ArrowRight reverses (seed -> enterprise), ArrowLeft advances (enterprise -> seed)
    env.setDirection(stageGroup, 'rtl');
    getRadios()[0].dispatchEvent({ type: 'keydown', key: 'ArrowRight' });
    assert.equal(planner.selectedStage, 'enterprise');
    getRadios()[2].dispatchEvent({ type: 'keydown', key: 'ArrowLeft' });
    assert.equal(planner.selectedStage, 'seed');

    // ArrowDown always advances regardless of direction
    getRadios()[0].dispatchEvent({ type: 'keydown', key: 'ArrowDown' });
    assert.equal(planner.selectedStage, 'series-a');

    // Minimum-1-pillar guard with localized announcement
    switchLanguage('es', null, false);
    const firstPillar = [...planner.selectedPillars][0];
    planner.selectedPillars = new Set([firstPillar]);
    planner.update();
    planner.togglePillar(firstPillar);
    env.flushFrames();
    assert.equal(planner.selectedPillars.size, 1);
    assert.ok(planner.selectedPillars.has(firstPillar));
    assert.equal(
      env.container.querySelector('#planner-live-status').textContent,
      I18N_STRINGS.es.planner_sr_min_pillar
    );
  });

  it('handles Invoker Commands, click fallback, failure states, and suppresses inert/modal live announcements', async (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });

    // 1. Click fallback (no CommandEvent) with success feedback in Spanish
    const env = createDomEnv({ withCommandEvent: false, clipboardOk: true });
    const planner = mountPlanner(env.container);
    switchLanguage('es', null, false);
    const copyBtn = env.container.querySelector('#btn-copy-blueprint');
    copyBtn.click();
    await Promise.resolve();
    await Promise.resolve();
    env.flushFrames();
    assert.equal(env.clipboardWrites.length, 1);
    assert.ok(copyBtn.hasAttribute('data-copied'));
    assert.equal(env.container.querySelector('#planner-copy-status').textContent, I18N_STRINGS.es.planner_copied);
    t.mock.timers.tick(2000);
    assert.equal(copyBtn.hasAttribute('data-copied'), false);

    // 2. Inert container suppresses status announcements
    env.container.setAttribute('inert', '');
    planner.announceStatus('Should be suppressed');
    env.flushFrames();
    assert.equal(env.container.querySelector('#planner-live-status').textContent, '');
    env.container.removeAttribute('inert');

    // 3. Open modal dialog suppresses status announcements
    const modal = env.doc.createElement('dialog');
    modal.setAttribute('id', 'resume-dialog');
    modal.open = true;
    env.setOpenDialog(modal);
    planner.announceStatus('Blocked by dialog');
    env.flushFrames();
    assert.equal(env.container.querySelector('#planner-live-status').textContent, '');
    env.setOpenDialog(null);
    planner.destroy();

    // 4. Invoker CommandEvent path with clipboard failure (in EN)
    switchLanguage('en', null, false);
    const cmdEnv = createDomEnv({ withCommandEvent: true, clipboardOk: false });
    const cmdPlanner = mountPlanner(cmdEnv.container);
    const cmdCopyBtn = cmdEnv.container.querySelector('#btn-copy-blueprint');
    cmdEnv.container.dispatchEvent({
      type: 'command',
      command: '--copy-blueprint',
      source: cmdCopyBtn,
    });
    await Promise.resolve();
    await Promise.resolve();
    cmdEnv.flushFrames();
    assert.ok(cmdCopyBtn.hasAttribute('data-failed'));
    assert.equal(cmdEnv.container.querySelector('#planner-copy-status').textContent, I18N_STRINGS.en.planner_copy_failed);
    t.mock.timers.tick(2000);
    cmdPlanner.destroy();
  });

  it('re-instantiates idempotently and tears down window/DOM listeners on destroy()', () => {
    const env = createDomEnv();
    const first = mountPlanner(env.container);
    assert.equal(env.win.listenerCount('novu:language-changed'), 1);

    const second = mountPlanner(env.container);
    assert.equal(env.win.listenerCount('novu:language-changed'), 1, 'previous instance should be destroyed');

    let renderCalls = 0;
    const origRender = second.render.bind(second);
    second.render = (...args) => {
      renderCalls += 1;
      return origRender(...args);
    };
    second.destroy();
    assert.equal(env.win.listenerCount('novu:language-changed'), 0);
    env.win.dispatchEvent(new CustomEvent('novu:language-changed', { detail: { lang: 'es' } }));
    assert.equal(renderCalls, 0);
    assert.doesNotThrow(() => first.destroy());
  });

  it('provides 3-selector light-mode parity, forced-colors, hover/motion gating, and coarse-pointer targets in CSS', () => {
    assert.match(PLANNER_CSS, /\.blueprint-display:focus-visible\s*\{/);
    assert.match(PLANNER_CSS, /@media\s*\(pointer:\s*coarse\)/);
    assert.match(PLANNER_CSS, /@media\s*\(hover:\s*hover\)/);
    assert.match(PLANNER_CSS, /@media\s*\(prefers-reduced-motion:\s*no-preference\)/);
    assert.match(PLANNER_CSS, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
    assert.match(PLANNER_CSS, /@media\s*\(forced-colors:\s*active\)/);
    assert.match(PLANNER_CSS, /:root\[data-theme="light"\]\s+\.planner-card/);
    assert.match(PLANNER_CSS, /html\.light-theme\s+\.planner-card/);
    assert.match(
      PLANNER_CSS,
      /:root:has\(>\s*head\s*>\s*meta\[name="color-scheme"\]\[content="light"\]\)\s+\.planner-card/
    );
    assert.match(PLANNER_CSS, /html\.light-theme\s+\.blueprint-section/);
    assert.match(PLANNER_CSS, /forced-color-adjust:\s*none/);
    assert.match(PLANNER_CSS, /outline:\s*2px solid Highlight/);
  });
});
