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

const {
  CURATED_INTEL_NEWS_BY_LANG,
  INTEL_PULSE_METRICS_BY_LANG,
  IntelFeed,
} = await import('../src/intel-feed.js');
const { I18N_STRINGS, switchLanguage } = await import('../src/i18n.js');

if (prevLocalStorageDesc) {
  Object.defineProperty(globalThis, 'localStorage', prevLocalStorageDesc);
} else {
  delete globalThis.localStorage;
}

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const INTEL_JS = fs.readFileSync(path.join(ROOT_DIR, 'src/intel-feed.js'), 'utf8');
const INTEL_CSS = fs.readFileSync(path.join(ROOT_DIR, 'src/intel-feed.css'), 'utf8');
const VOID_TAGS = new Set(['br', 'hr', 'img', 'input', 'meta', 'link', 'area', 'base', 'col', 'embed', 'source', 'track', 'wbr']);
const savedGlobals = new Map();
const trackedFeeds = [];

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

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function decodeEntities(str) {
  return String(str || '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&amp;/g, '&');
}

function parseAttrs(raw) {
  const attrs = new Map();
  const attrRe = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match;
  while ((match = attrRe.exec(raw)) !== null) {
    attrs.set(match[1].toLowerCase(), decodeEntities(match[2] ?? match[3] ?? match[4] ?? ''));
  }
  return attrs;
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
      stack[stack.length - 1].appendChild(doc.createTextNode(decodeEntities(cleaned.slice(lastIndex, match.index))));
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
    stack[stack.length - 1].appendChild(doc.createTextNode(decodeEntities(cleaned.slice(lastIndex))));
  }
}

function matchesSimple(el, selector) {
  if (!el || el.nodeType !== 1) return false;
  let rest = selector.trim();
  const tagMatch = rest.match(/^([a-zA-Z][a-zA-Z0-9-]*)/);
  if (tagMatch) {
    if (el.localName !== tagMatch[1].toLowerCase()) return false;
    rest = rest.slice(tagMatch[0].length);
  }
  while (rest.length > 0) {
    if (rest[0] === '#') {
      const m = rest.match(/^#([a-zA-Z0-9_-]+)/);
      if (!m || el.getAttribute('id') !== m[1]) return false;
      rest = rest.slice(m[0].length);
    } else if (rest[0] === '.') {
      const m = rest.match(/^\.([a-zA-Z0-9_-]+)/);
      if (!m || !el.classList.contains(m[1])) return false;
      rest = rest.slice(m[0].length);
    } else if (rest[0] === '[') {
      const m = rest.match(/^\[([a-zA-Z0-9_:-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\]]*)))?\]/);
      if (!m) return false;
      const attr = m[1].toLowerCase();
      if (!el.hasAttribute(attr)) return false;
      const expected = m[2] ?? m[3] ?? m[4];
      if (expected !== undefined && el.getAttribute(attr) !== expected) return false;
      rest = rest.slice(m[0].length);
    } else {
      return false;
    }
  }
  return true;
}

class MockClassList {
  constructor(owner) {
    this._owner = owner;
    this._set = new Set();
  }
  _syncFromAttr(val) {
    this._set = new Set(String(val || '').split(/\s+/).filter(Boolean));
  }
  _syncToAttr() {
    this._owner._attrs.set('class', [...this._set].join(' '));
  }
  add(...names) {
    names.forEach((n) => n && this._set.add(n));
    this._syncToAttr();
  }
  remove(...names) {
    names.forEach((n) => this._set.delete(n));
    this._syncToAttr();
  }
  toggle(name, force) {
    if (force === undefined) {
      if (this._set.has(name)) {
        this._set.delete(name);
        this._syncToAttr();
        return false;
      }
      this._set.add(name);
      this._syncToAttr();
      return true;
    }
    if (force) this._set.add(name);
    else this._set.delete(name);
    this._syncToAttr();
    return Boolean(force);
  }
  contains(name) {
    return this._set.has(name);
  }
}

class MockEventTarget {
  constructor() {
    this._listeners = new Map();
  }
  addEventListener(type, fn, options) {
    const capture = typeof options === 'boolean' ? options : Boolean(options?.capture);
    const signal = typeof options === 'object' ? options?.signal : null;
    if (signal?.aborted) return;
    const entry = { fn, capture };
    if (!this._listeners.has(type)) this._listeners.set(type, []);
    this._listeners.get(type).push(entry);
    if (signal) {
      signal.addEventListener('abort', () => this.removeEventListener(type, fn, { capture }), { once: true });
    }
  }
  removeEventListener(type, fn, options) {
    const capture = typeof options === 'boolean' ? options : Boolean(options?.capture);
    const arr = this._listeners.get(type);
    if (!arr) return;
    this._listeners.set(type, arr.filter((e) => !(e.fn === fn && e.capture === capture)));
  }
  listenerCount(type) {
    return (this._listeners.get(type) || []).length;
  }
  dispatchEvent(event) {
    event.target ||= this;
    if (event.preventDefault === undefined) {
      event.defaultPrevented = false;
      event.preventDefault = () => { event.defaultPrevented = true; };
    }
    const chain = [];
    let cur = this;
    while (cur) {
      chain.push(cur);
      cur = cur.parentNode || null;
    }
    // Capture phase (top -> target)
    for (let i = chain.length - 1; i >= 0; i--) {
      const node = chain[i];
      event.currentTarget = node;
      const list = [...(node._listeners?.get(event.type) || [])].filter((e) => e.capture);
      for (const entry of list) entry.fn.call(node, event);
    }
    // Bubble phase (target -> top)
    const bubbles = event.bubbles !== false;
    for (let i = 0; i < (bubbles ? chain.length : 1); i++) {
      const node = chain[i];
      event.currentTarget = node;
      const list = [...(node._listeners?.get(event.type) || [])].filter((e) => !e.capture);
      for (const entry of list) entry.fn.call(node, event);
    }
    return !event.defaultPrevented;
  }
}

class MockNode extends MockEventTarget {
  constructor(nodeType, doc) {
    super();
    this.nodeType = nodeType;
    this.ownerDocument = doc;
    this.parentNode = null;
    this.childNodes = [];
  }
  appendChild(child) {
    if (child.parentNode) {
      const idx = child.parentNode.childNodes.indexOf(child);
      if (idx >= 0) child.parentNode.childNodes.splice(idx, 1);
    }
    child.parentNode = this;
    this.childNodes.push(child);
    return child;
  }
  remove() {
    if (!this.parentNode) return;
    const idx = this.parentNode.childNodes.indexOf(this);
    if (idx >= 0) this.parentNode.childNodes.splice(idx, 1);
    this.parentNode = null;
  }
  get textContent() {
    if (this.nodeType === 3) return this._text;
    return this.childNodes.map((c) => c.textContent).join('');
  }
  set textContent(val) {
    if (this.nodeType === 3) {
      this._text = String(val ?? '');
      return;
    }
    this.childNodes.length = 0;
    if (val !== '' && val !== null && val !== undefined) {
      this.appendChild(this.ownerDocument.createTextNode(String(val)));
    }
  }
  contains(node) {
    let cur = node;
    while (cur) {
      if (cur === this) return true;
      cur = cur.parentNode;
    }
    return false;
  }
}

class MockElement extends MockNode {
  constructor(tag, doc) {
    super(1, doc);
    this.localName = tag.toLowerCase();
    this.tagName = tag.toUpperCase();
    this._attrs = new Map();
    this.classList = new MockClassList(this);
    this.style = {};
    this.dir = '';
    this.scrollCalls = [];
    this._value = '';
    this._innerHTML = '';
  }
  get id() {
    return this._attrs.get('id') || '';
  }
  set id(val) {
    this.setAttribute('id', val);
  }
  get value() {
    return this._value;
  }
  set value(val) {
    this._value = String(val ?? '');
    this._attrs.set('value', this._value);
  }
  get hidden() {
    return this._attrs.has('hidden');
  }
  set hidden(val) {
    if (val === false || val === null || val === undefined) this._attrs.delete('hidden');
    else this._attrs.set('hidden', val === true ? '' : String(val));
  }
  get dataset() {
    const target = this;
    return new Proxy({}, {
      get(_, prop) {
        const kebab = String(prop).replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
        return target._attrs.get(`data-${kebab}`);
      },
      set(_, prop, value) {
        const kebab = String(prop).replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
        target.setAttribute(`data-${kebab}`, value);
        return true;
      },
    });
  }
  get innerHTML() {
    return this._innerHTML;
  }
  set innerHTML(html) {
    this._innerHTML = String(html || '');
    parseHtmlInto(this, this._innerHTML, this.ownerDocument);
  }
  get nextElementSibling() {
    if (!this.parentNode) return null;
    const siblings = this.parentNode.childNodes;
    const idx = siblings.indexOf(this);
    for (let i = idx + 1; i < siblings.length; i++) {
      if (siblings[i].nodeType === 1) return siblings[i];
    }
    return null;
  }
  setAttribute(name, value) {
    const key = String(name).toLowerCase();
    const str = String(value ?? '');
    this._attrs.set(key, str);
    if (key === 'class') this.classList._syncFromAttr(str);
    if (key === 'value') this._value = str;
    if (key === 'dir') this.dir = str;
  }
  getAttribute(name) {
    const key = String(name).toLowerCase();
    return this._attrs.has(key) ? this._attrs.get(key) : null;
  }
  hasAttribute(name) {
    return this._attrs.has(String(name).toLowerCase());
  }
  removeAttribute(name) {
    const key = String(name).toLowerCase();
    this._attrs.delete(key);
    if (key === 'class') this.classList._syncFromAttr('');
  }
  matches(selector) {
    return selector.split(',').some((part) => matchesSimple(this, part.trim()));
  }
  closest(selector) {
    let cur = this;
    while (cur && cur.nodeType === 1) {
      if (cur.matches(selector)) return cur;
      cur = cur.parentNode;
    }
    return null;
  }
  querySelectorAll(selector) {
    const parts = selector.split(',').map((s) => s.trim()).filter(Boolean);
    const out = [];
    const visit = (node) => {
      for (const child of node.childNodes) {
        if (child.nodeType === 1) {
          if (parts.some((p) => matchesSimple(child, p))) out.push(child);
          visit(child);
        }
      }
    };
    visit(this);
    return out;
  }
  querySelector(selector) {
    return this.querySelectorAll(selector)[0] || null;
  }
  focus() {
    this.ownerDocument.activeElement = this;
  }
  scrollIntoView(opts) {
    this.scrollCalls.push(opts);
  }
}

class MockStorage {
  constructor(initial = {}) {
    this._map = new Map(Object.entries(initial));
  }
  getItem(k) {
    return this._map.has(k) ? this._map.get(k) : null;
  }
  setItem(k, v) {
    this._map.set(k, String(v));
  }
  removeItem(k) {
    this._map.delete(k);
  }
}

function createMockEnv({ storageInitial = {}, fetchImpl = null, commandEvent = false, dir = 'ltr', clipboardImpl = null } = {}) {
  const doc = new MockEventTarget();
  doc.activeElement = null;
  doc.createTextNode = (text) => {
    const n = new MockNode(3, doc);
    n._text = String(text ?? '');
    return n;
  };
  doc.createElement = (tag) => new MockElement(tag, doc);
  doc.documentElement = doc.createElement('html');
  doc.body = doc.createElement('body');
  doc.documentElement.appendChild(doc.body);

  doc.querySelectorAll = (sel) => doc.documentElement.querySelectorAll(sel);
  doc.querySelector = (sel) => doc.documentElement.querySelector(sel);
  doc.getElementById = (id) => doc.documentElement.querySelector(`#${id}`);

  const viewSection = doc.createElement('section');
  viewSection.id = 'view-intel-feed';
  viewSection.className = '';
  viewSection.setAttribute('class', 'viewport-view');
  const container = doc.createElement('div');
  container.id = 'intel-feed-mount';
  viewSection.appendChild(container);
  doc.body.appendChild(viewSection);

  const win = new MockEventTarget();
  win.location = { href: 'https://novu.works/' };
  if (commandEvent) {
    win.CommandEvent = class MockCommandEvent {};
  }
  win.getComputedStyle = (el) => ({ direction: el?.dir || dir });

  const storage = new MockStorage(storageInitial);
  const navigatorObj = {
    clipboard: clipboardImpl !== undefined
      ? (clipboardImpl === null ? { writeText: async () => {} } : clipboardImpl)
      : { writeText: async () => {} },
  };

  setGlobal('document', doc);
  setGlobal('window', win);
  setGlobal('localStorage', storage);
  setGlobal('navigator', navigatorObj);
  setGlobal('CustomEvent', class MockCustomEvent {
    constructor(type, init = {}) {
      this.type = type;
      this.detail = init.detail;
    }
  });
  setGlobal('CSS', { supports: () => false });
  setGlobal('fetch', fetchImpl || (async () => ({
    ok: true,
    status: 200,
    json: async () => ({ hits: [] }),
  })));

  return { doc, win, storage, viewSection, container };
}

function createFeed(container, opts) {
  const toasts = [];
  const feed = new IntelFeed(container, (msg) => toasts.push(msg), opts);
  trackedFeeds.push(feed);
  return { feed, toasts };
}

afterEach(() => {
  for (const feed of trackedFeeds.splice(0)) {
    try { feed.destroy(); } catch {}
  }
  switchLanguage('en', null, false);
  restoreGlobals();
});

describe('IntelFeed i18n, lifecycle, validation, and accessibility', () => {
  it('maintains EN/ES intel_* key parity, data parity, and straight double quotes', () => {
    const enKeys = Object.keys(I18N_STRINGS.en).filter((k) => k.startsWith('intel_')).sort();
    const esKeys = Object.keys(I18N_STRINGS.es).filter((k) => k.startsWith('intel_')).sort();
    assert.ok(enKeys.length >= 90, `expected >=90 intel_* keys, got ${enKeys.length}`);
    assert.deepEqual(enKeys, esKeys, 'EN/ES intel_* key mismatch');

    const curlyRe = /[\u201c\u201d]/;
    for (const key of enKeys) {
      assert.equal(typeof I18N_STRINGS.en[key], 'string', `en.${key} must be string`);
      assert.equal(typeof I18N_STRINGS.es[key], 'string', `es.${key} must be string`);
      assert.ok(!curlyRe.test(I18N_STRINGS.en[key]), `curly quote in en.${key}`);
      assert.ok(!curlyRe.test(I18N_STRINGS.es[key]), `curly quote in es.${key}`);
    }

    assert.equal(INTEL_PULSE_METRICS_BY_LANG.en.length, INTEL_PULSE_METRICS_BY_LANG.es.length);
    assert.equal(CURATED_INTEL_NEWS_BY_LANG.en.length, CURATED_INTEL_NEWS_BY_LANG.es.length);
    for (let i = 0; i < CURATED_INTEL_NEWS_BY_LANG.en.length; i++) {
      assert.equal(CURATED_INTEL_NEWS_BY_LANG.en[i].id, CURATED_INTEL_NEWS_BY_LANG.es[i].id);
      assert.equal(CURATED_INTEL_NEWS_BY_LANG.en[i].url, CURATED_INTEL_NEWS_BY_LANG.es[i].url);
      assert.ok(!curlyRe.test(CURATED_INTEL_NEWS_BY_LANG.es[i].title));
      assert.ok(!curlyRe.test(CURATED_INTEL_NEWS_BY_LANG.es[i].summary));
    }
  });

  it('handles SSR environments safely without window, document, or storage', () => {
    setGlobal('document', undefined);
    setGlobal('window', undefined);
    setGlobal('localStorage', undefined);
    const feed = new IntelFeed(null);
    assert.doesNotThrow(() => feed.refreshForLanguage());
    assert.doesNotThrow(() => feed.destroy());
    assert.doesNotThrow(() => feed.destroy());
  });

  it('filters posts, supports accent-insensitive bilingual search, and restores focus on clear/reset', () => {
    const { container, doc } = createMockEnv();
    const { feed } = createFeed(container);

    const searchInput = container.querySelector('#feed-search-input');
    const clearBtn = container.querySelector('#btn-clear-feed-search');
    assert.ok(searchInput);
    assert.equal(clearBtn.hidden, true);

    // Accent-insensitive match for Loíza -> post-05
    searchInput.value = 'loiza';
    searchInput.dispatchEvent({ type: 'input' });
    assert.equal(clearBtn.hidden, false);
    const cards = container.querySelectorAll('.intel-post-card');
    assert.equal(cards.length, 1);
    assert.equal(cards[0].dataset.postId, 'post-05');

    // Empty state + reset restores focus to "All Lab Notes" chip
    searchInput.value = 'nonexistent-query-xyz';
    searchInput.dispatchEvent({ type: 'input' });
    assert.ok(container.querySelector('.feed-empty-state'));
    const resetBtn = container.querySelector('#btn-reset-feed-filters');
    assert.ok(resetBtn);
    resetBtn.dispatchEvent({ type: 'click' });
    assert.equal(feed.activeFilter, 'all');
    assert.equal(feed.searchQuery, '');
    assert.equal(doc.activeElement?.dataset?.filter, 'all');

    // Clear button restores focus to search input
    searchInput.value = 'fabian';
    searchInput.dispatchEvent({ type: 'input' });
    assert.equal(clearBtn.hidden, false);
    clearBtn.dispatchEvent({ type: 'click' });
    assert.equal(doc.activeElement, searchInput);
    assert.equal(clearBtn.hidden, true);
  });

  it('manages hidden="until-found" disclosures, beforematch reveal, and malformed reaction recovery', () => {
    const { container, storage } = createMockEnv({
      storageInitial: {
        fv_intel_reactions: '{not valid json',
        fv_intel_user_reactions: '[1,2,3]',
      },
    });
    const { feed } = createFeed(container);
    assert.ok(feed.reactions['post-01'].insightful > 0);
    assert.deepEqual(feed.userReactions, {});

    const post2Card = container.querySelector('#card-post-02');
    const post2Panel = post2Card.querySelector('.post-expanded-panel');
    assert.equal(post2Panel.getAttribute('hidden'), 'until-found');

    // Expand via title button -> syncs both buttons and removes hidden
    const titleBtn = post2Card.querySelector('.post-title-btn');
    titleBtn.dispatchEvent({ type: 'click' });
    assert.equal(post2Panel.hasAttribute('hidden'), false);
    assert.equal(titleBtn.getAttribute('aria-expanded'), 'true');
    assert.equal(post2Card.querySelector('.post-toggle-btn').getAttribute('aria-expanded'), 'true');

    // Collapse sets hidden="until-found"
    post2Card.querySelector('.post-toggle-btn').dispatchEvent({ type: 'click' });
    assert.equal(post2Panel.getAttribute('hidden'), 'until-found');
    assert.equal(titleBtn.getAttribute('aria-expanded'), 'false');

    // beforematch auto-syncs expanded state
    post2Panel.dispatchEvent({ type: 'beforematch' });
    assert.equal(titleBtn.getAttribute('aria-expanded'), 'true');
    assert.equal(feed.expandedPostIds.has('post-02'), true);

    // Toggle reaction persists to storage
    const reactBtn = post2Card.querySelector('.reaction-btn');
    const initialCount = Number(reactBtn.querySelector('.react-count').textContent);
    reactBtn.dispatchEvent({ type: 'click' });
    assert.equal(reactBtn.getAttribute('aria-pressed'), 'true');
    assert.equal(Number(reactBtn.querySelector('.react-count').textContent), initialCount + 1);
    const saved = JSON.parse(storage.getItem('fv_intel_reactions'));
    assert.equal(saved['post-02'].insightful, initialCount + 1);
  });

  it('supports Invoker Commands without double-copy and reports copy failure without disabling', async () => {
    // 1. Native CommandEvent path
    const copied = [];
    const envNative = createMockEnv({
      commandEvent: true,
      clipboardImpl: { writeText: async (text) => { copied.push(text); } },
    });
    const { feed: nativeFeed } = createFeed(envNative.container);
    const card = envNative.container.querySelector('#card-post-01');
    const copyBtn = card.querySelector('.post-copy-btn');
    assert.equal(copyBtn.getAttribute('command'), '--copy-post');
    assert.equal(copyBtn.getAttribute('commandfor'), 'card-post-01');

    // Plain click must NOT copy when CommandEvent is supported
    copyBtn.dispatchEvent({ type: 'click' });
    await wait(30);
    assert.equal(copied.length, 0);

    // Native command event copies exactly once
    envNative.doc.dispatchEvent({
      type: 'command',
      command: '--copy-post',
      source: copyBtn,
      target: card,
      bubbles: false,
    });
    await wait(40);
    assert.equal(copied.length, 1);
    assert.equal(copyBtn.hasAttribute('data-copied'), true);
    assert.equal(copyBtn.hasAttribute('disabled'), false);
    const tip = copyBtn.nextElementSibling;
    assert.equal(tip.getAttribute('role'), 'status');
    assert.match(tip.textContent, /Copied/);
    nativeFeed.destroy();

    // 2. Fallback click path with clipboard failure
    const envFallback = createMockEnv({
      commandEvent: false,
      clipboardImpl: { writeText: async () => { throw new Error('denied'); } },
    });
    createFeed(envFallback.container);
    const fallbackBtn = envFallback.container.querySelector('#card-post-01').querySelector('.post-copy-btn');
    fallbackBtn.dispatchEvent({ type: 'click' });
    await wait(40);
    assert.equal(fallbackBtn.hasAttribute('data-failed'), true);
    assert.equal(fallbackBtn.hasAttribute('disabled'), false);
    assert.match(fallbackBtn.nextElementSibling.textContent, /Copy failed/);
  });

  it('supports LTR/RTL tablist navigation, fetch abort, URL sanitization, and live EN/ES re-render without refetching', async () => {
    let fetchCount = 0;
    const calls = [];
    const env = createMockEnv({
      dir: 'ltr',
      fetchImpl: async (url, init = {}) => {
        fetchCount += 1;
        calls.push({ url, signal: init.signal });
        if (fetchCount === 1) {
          return {
            ok: true,
            status: 200,
            json: async () => ({
              hits: [
                {
                  objectID: '123',
                  author: 'maker',
                  created_at_i: Math.floor(Date.now() / 1000) - 180,
                  title: 'WebGL Shader Craft',
                  points: 42,
                  num_comments: 9,
                  url: 'javascript:alert(1)',
                },
              ],
            }),
          };
        }
        return { ok: false, status: 503, json: async () => ({}) };
      },
    });
    const { feed } = createFeed(env.container);
    await wait(25);
    assert.equal(fetchCount, 1);

    // Unsafe javascript: URL sanitized to #
    const firstNewsLink = env.container.querySelector('.r-news-title');
    assert.equal(firstNewsLink.getAttribute('href'), '#');

    // No aria-controls on tabs
    const tabs = env.container.querySelectorAll('.radar-topic-btn');
    tabs.forEach((tab) => assert.equal(tab.hasAttribute('aria-controls'), false));

    // LTR ArrowRight moves focus without fetching
    tabs[0].focus();
    tabs[0].dispatchEvent({ type: 'keydown', key: 'ArrowRight' });
    assert.equal(env.doc.activeElement, tabs[1]);
    assert.deepEqual(tabs[1].scrollCalls[0], { block: 'nearest', inline: 'nearest', container: 'nearest' });
    assert.equal(fetchCount, 1);

    // Switch locale live -> re-renders live summary & headings in Spanish WITHOUT refetching
    switchLanguage('es', null, false);
    assert.equal(fetchCount, 1);
    assert.equal(env.container.querySelector('.feed-main-heading').textContent, I18N_STRINGS.es.intel_heading);
    assert.match(env.container.querySelector('.r-news-summary').textContent, /42 puntos y 9 comentarios/);
    assert.match(env.container.querySelector('.r-news-time').textContent, /hace 3m/);
    assert.equal(env.container.querySelector('.radar-refresh-label').textContent, I18N_STRINGS.es.intel_radar_sync_btn);

    // Trigger RTL ArrowRight moves focus backward
    const esTablist = env.container.querySelector('.radar-topic-switcher');
    esTablist.dir = 'rtl';
    const esTabs = env.container.querySelectorAll('.radar-topic-btn');
    esTabs[0].focus();
    esTabs[0].dispatchEvent({ type: 'keydown', key: 'ArrowRight' });
    assert.equal(env.doc.activeElement, esTabs[esTabs.length - 1]);

    // Selecting topic triggers HTTP 503 fallback with localized status banner
    esTabs[1].dispatchEvent({ type: 'click' });
    await wait(25);
    assert.equal(fetchCount, 2);
    assert.match(env.container.querySelector('.radar-news-status').textContent, /HTTP 503/);
    assert.equal(feed.radarTopic, 'ai');
  });

  it('validates newsletter email after interaction and blocks invalid mailto launches', async () => {
    const env = createMockEnv();
    const { feed } = createFeed(env.container);
    const input = env.container.querySelector('#nl-email-input');
    const errorEl = env.container.querySelector('#nl-email-error');
    const form = env.container.querySelector('#feed-newsletter-form');

    // Initial state: aria-invalid="false", error hidden and NOT referenced in aria-describedby
    assert.equal(input.getAttribute('aria-invalid'), 'false');
    assert.equal(input.getAttribute('aria-describedby'), 'nl-email-hint');
    assert.equal(errorEl.hasAttribute('hidden'), true);

    // Invalid blur exposes error and links aria-describedby
    input.value = 'not-an-email';
    input.dispatchEvent({ type: 'input' });
    input.dispatchEvent({ type: 'blur' });
    assert.equal(input.getAttribute('aria-invalid'), 'true');
    assert.equal(input.getAttribute('aria-describedby'), 'nl-email-hint nl-email-error');
    assert.equal(errorEl.hasAttribute('hidden'), false);

    // Submit while invalid blocks mailto navigation and focuses input
    form.dispatchEvent({ type: 'submit' });
    assert.equal(env.win.location.href, 'https://novu.works/');
    assert.equal(env.doc.activeElement, input);

    // Valid input clears error immediately
    input.value = 'reader@novu.works';
    input.dispatchEvent({ type: 'input' });
    assert.equal(input.getAttribute('aria-invalid'), 'false');
    assert.equal(input.getAttribute('aria-describedby'), 'nl-email-hint');
    assert.equal(errorEl.hasAttribute('hidden'), true);

    // Valid submit launches mailto and resets field cleanly
    form.dispatchEvent({ type: 'submit' });
    assert.match(env.win.location.href, /^mailto:fabianvvicente1@gmail\.com\?subject=/);
    assert.equal(input.value, '');
    assert.equal(input.getAttribute('aria-invalid'), 'false');
    assert.equal(feed._nlTouched, false);
  });

  it('suppresses live announcements when hidden/inert/modal-blocked, deduplicates VoiceOver repeats, and cleans up on re-mount/destroy', async () => {
    const env = createMockEnv();
    const { feed } = createFeed(env.container);
    const liveEl = env.container.querySelector('[data-intel-status]');

    // Blocked when ancestor view is hidden
    env.viewSection.classList.add('hidden');
    feed.announceStatus('Should be suppressed');
    await wait(35);
    assert.equal(liveEl.textContent, '');

    // Blocked when open modal dialog exists
    env.viewSection.classList.remove('hidden');
    const dialog = env.doc.createElement('dialog');
    dialog.setAttribute('open', '');
    dialog.open = true;
    env.doc.body.appendChild(dialog);
    feed.announceStatus('Blocked by dialog');
    await wait(35);
    assert.equal(liveEl.textContent, '');
    dialog.remove();

    // VoiceOver repeat deduplication appends \u00A0
    feed.announceStatus('Updated');
    await wait(35);
    assert.equal(liveEl.textContent, 'Updated');
    feed.announceStatus('Updated');
    await wait(35);
    assert.equal(liveEl.textContent, 'Updated\u00A0');

    // Re-mounting same container cleans up old listeners (no duplicate window listeners)
    const beforeCount = env.win.listenerCount('novu:language-changed');
    assert.equal(beforeCount, 1);
    const { feed: feed2 } = createFeed(env.container);
    assert.equal(feed._destroyed, true);
    assert.equal(env.win.listenerCount('novu:language-changed'), 1);

    // destroy() removes all listeners
    feed2.destroy();
    assert.equal(env.win.listenerCount('novu:language-changed'), 0);
  });

  it('enforces intel-feed.css and intel-feed.js static invariants', () => {
    assert.match(INTEL_JS, /import '\.\/intel-feed\.css';/);
    assert.ok(!/role="tab"[\s\S]{0,200}aria-controls=/.test(INTEL_JS), 'tabs must not declare aria-controls');
    assert.match(INTEL_JS, /hidden="until-found"/);
    assert.match(INTEL_JS, /focusable="false"/);
    assert.match(INTEL_JS, /command="--copy-post"/);

    // All 3 light-mode selectors present
    assert.match(INTEL_CSS, /:root\[data-theme="light"\]/);
    assert.match(INTEL_CSS, /html\.light-theme/);
    assert.match(INTEL_CSS, /:root:has\(> head > meta\[name="color-scheme"\]\[content="light"\]\)/);

    // Responsive, motion, hover, validation, tablist, and forced-colors invariants
    assert.match(INTEL_CSS, /@media \(forced-colors: active\)/);
    assert.match(INTEL_CSS, /@media \(pointer: coarse\)/);
    assert.match(INTEL_CSS, /min-block-size:\s*44px/);
    assert.match(INTEL_CSS, /@media \(hover: hover\)/);
    assert.match(INTEL_CSS, /@media \(hover: none\)/);
    assert.match(INTEL_CSS, /@media \(prefers-reduced-motion: no-preference\)/);
    assert.match(INTEL_CSS, /@media \(prefers-reduced-motion: reduce\)/);
    assert.match(INTEL_CSS, /:user-invalid/);
    assert.match(INTEL_CSS, /scroll-padding-inline:\s*16px/);
    assert.ok(!/\.post-expanded-panel\s*\{[^}]*display:\s*none/s.test(INTEL_CSS));
  });
});
