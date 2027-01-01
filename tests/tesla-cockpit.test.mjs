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
  CURATED_TESLA_NEWS,
  CURATED_TESLA_NEWS_BY_LANG,
  TeslaCockpitDashboard,
} = await import('../src/tesla-cockpit.js');
const { I18N_STRINGS, switchLanguage } = await import('../src/i18n.js');
if (prevLocalStorageDesc) {
  Object.defineProperty(globalThis, 'localStorage', prevLocalStorageDesc);
} else {
  delete globalThis.localStorage;
}

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TESLA_JS = fs.readFileSync(path.join(ROOT_DIR, 'src/tesla-cockpit.js'), 'utf8');
const TESLA_CSS = fs.readFileSync(path.join(ROOT_DIR, 'src/tesla-cockpit.css'), 'utf8');
const I18N_JS = fs.readFileSync(path.join(ROOT_DIR, 'src/i18n.js'), 'utf8');
const STUDIO_HTML = fs.readFileSync(path.join(ROOT_DIR, 'studio.html'), 'utf8');
const savedGlobals = new Map();
const trackedCockpits = [];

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
  constructor(initial = []) {
    this._set = new Set(initial);
  }
  add(...names) {
    names.forEach((n) => this._set.add(n));
  }
  remove(...names) {
    names.forEach((n) => this._set.delete(n));
  }
  toggle(name, force) {
    if (force === undefined) {
      if (this._set.has(name)) {
        this._set.delete(name);
        return false;
      }
      this._set.add(name);
      return true;
    }
    if (force) this._set.add(name);
    else this._set.delete(name);
    return Boolean(force);
  }
  contains(name) {
    return this._set.has(name);
  }
}

class MockElement {
  constructor(tagName, ownerDocument, opts = {}) {
    this.nodeType = 1;
    this.localName = tagName.toLowerCase();
    this.tagName = tagName.toUpperCase();
    this.ownerDocument = ownerDocument;
    this.attrs = new Map();
    this.childNodes = [];
    this.parentNode = null;
    this.style = {};
    this.dataset = {};
    this.listeners = new Map();
    this.classList = new MockClassList(opts.classes || []);
    this._textContent = opts.textContent ?? '';
    this._innerHTML = '';
    this.open = Boolean(opts.open);
    this.returnValue = '';
    this.scrollCalls = [];
    this.showModalCalls = 0;
    this.closeCalls = 0;

    if (opts.id) this.setAttribute('id', opts.id);
    for (const [k, v] of Object.entries(opts.attrs || {})) {
      this.setAttribute(k, v);
    }
    for (const [k, v] of Object.entries(opts.dataset || {})) {
      this.dataset[k] = String(v);
    }
  }

  get id() {
    return this.getAttribute('id') || '';
  }

  get textContent() {
    return this._textContent;
  }

  set textContent(val) {
    this._textContent = String(val ?? '');
  }

  get innerHTML() {
    return this._innerHTML;
  }

  set innerHTML(val) {
    this._innerHTML = String(val ?? '');
  }

  setAttribute(name, value) {
    const key = name.toLowerCase();
    const str = String(value);
    this.attrs.set(key, str);
    if (key.startsWith('data-')) {
      const camel = key.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      this.dataset[camel] = str;
    }
  }

  getAttribute(name) {
    return this.attrs.get(name.toLowerCase()) ?? null;
  }

  hasAttribute(name) {
    return this.attrs.has(name.toLowerCase());
  }

  removeAttribute(name) {
    this.attrs.delete(name.toLowerCase());
  }

  appendChild(child) {
    child.parentNode = this;
    this.childNodes.push(child);
    return child;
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
      if (matchesSimple(cur, selector)) return cur;
      cur = cur.parentNode;
    }
    return null;
  }

  querySelectorAll(selector) {
    const out = [];
    const visit = (node) => {
      for (const child of node.childNodes) {
        if (matchesSimple(child, selector)) out.push(child);
        visit(child);
      }
    };
    visit(this);
    return out;
  }

  querySelector(selector) {
    return this.querySelectorAll(selector)[0] ?? null;
  }

  addEventListener(type, fn, opts) {
    if (opts?.signal?.aborted) return;
    if (!this.listeners.has(type)) this.listeners.set(type, []);
    const list = this.listeners.get(type);
    const wrapped = { fn, once: Boolean(opts?.once) };
    list.push(wrapped);
    if (opts?.signal) {
      opts.signal.addEventListener(
        'abort',
        () => {
          this.removeEventListener(type, fn);
        },
        { once: true }
      );
    }
  }

  removeEventListener(type, fn) {
    const list = this.listeners.get(type);
    if (!list) return;
    this.listeners.set(
      type,
      list.filter((entry) => entry.fn !== fn)
    );
  }

  dispatchEvent(evt) {
    const event = evt || { type: '' };
    event.target = event.target || this;
    event.defaultPrevented = Boolean(event.defaultPrevented);
    event.preventDefault = () => {
      event.defaultPrevented = true;
    };
    event.stopPropagation = () => {
      event._stopped = true;
    };
    const list = [...(this.listeners.get(event.type) || [])];
    for (const entry of list) {
      entry.fn(event);
      if (entry.once) this.removeEventListener(event.type, entry.fn);
    }
    return !event.defaultPrevented;
  }

  click() {
    this.dispatchEvent({ type: 'click', target: this });
  }

  focus() {
    if (this.ownerDocument) {
      this.ownerDocument.activeElement = this;
    }
  }

  scrollIntoView(opts) {
    this.scrollCalls.push(opts);
  }

  showModal() {
    this.showModalCalls += 1;
    this.open = true;
    this.setAttribute('open', '');
  }

  close() {
    this.closeCalls += 1;
    this.open = false;
    this.removeAttribute('open');
    this.dispatchEvent({ type: 'close', target: this });
  }

  getBoundingClientRect() {
    return { left: 100, right: 900, top: 80, bottom: 720, width: 800, height: 640 };
  }
}

function createCockpitFixture({
  reducedMotion = false,
  hasGyro = true,
  geodesicTelemetry = { distanceMiles: 1420, cardinal: 'NW' },
  weather = { tempC: 29, tempF: 84, cond: '🌤️ Warm' },
  fetchImpl = null,
  batteryPromise = null,
} = {}) {
  const byId = new Map();
  const doc = {
    documentElement: null,
    body: null,
    activeElement: null,
    fullscreenElement: null,
    getElementById: (id) => byId.get(id) ?? doc.body?.querySelector?.(`#${id}`) ?? null,
    querySelectorAll: (selector) => doc.body.querySelectorAll(selector),
    querySelector: (selector) => doc.body.querySelector(selector),
  };
  doc.documentElement = new MockElement('html', doc, { attrs: { lang: 'en', dir: 'ltr' } });
  doc.body = new MockElement('body', doc);
  doc.documentElement.appendChild(doc.body);

  const register = (el) => {
    if (el.id) byId.set(el.id, el);
    return el;
  };

  const dialog = register(
    new MockElement('dialog', doc, {
      id: 'tesla-cockpit-hud',
      classes: ['tesla-cockpit-hud'],
      attrs: { closedby: 'any', 'aria-labelledby': 'tesla-cockpit-title' },
    })
  );
  doc.body.appendChild(dialog);

  const statusLive = register(
    new MockElement('div', doc, {
      id: 'tesla-status-live',
      attrs: { role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' },
    })
  );
  const btnClose = register(new MockElement('button', doc, { id: 'btn-exit-tesla-cockpit' }));
  const clockDisplay = register(new MockElement('span', doc, { id: 'tesla-clock-display' }));
  const weatherTemp = register(new MockElement('span', doc, { id: 'tesla-weather-temp' }));
  const weatherIcon = register(new MockElement('span', doc, { id: 'tesla-weather-icon' }));
  const gpsDist = register(new MockElement('span', doc, { id: 'tesla-gps-dist' }));
  const battLevel = register(new MockElement('span', doc, { id: 'tesla-batt-level' }));
  const horizonRing = register(new MockElement('div', doc, { id: 'tesla-horizon-ring' }));
  const horizonLine = new MockElement('div', doc, { classes: ['horizon-line'] });
  horizonRing.appendChild(horizonLine);
  const pitchReadout = register(new MockElement('span', doc, { id: 'tesla-pitch-readout' }));
  const rollReadout = register(new MockElement('span', doc, { id: 'tesla-roll-readout' }));
  const gReadout = register(new MockElement('span', doc, { id: 'tesla-g-readout' }));
  const gyroBadge = register(new MockElement('span', doc, { id: 'tesla-gyro-badge' }));
  const btnRefreshNews = register(new MockElement('button', doc, { id: 'btn-tesla-refresh-news' }));
  const spinIcon = new MockElement('span', doc, { classes: ['spin-icon'] });
  btnRefreshNews.appendChild(spinIcon);
  const newsSyncLabel = register(new MockElement('span', doc, { id: 'tesla-news-sync-label' }));
  const btnOpenRecruiter = register(new MockElement('button', doc, { id: 'btn-tesla-open-recruiter' }));
  const btnOpenWa = register(new MockElement('button', doc, { id: 'btn-tesla-open-wa' }));

  const tabSpecs = [
    { id: 'tesla-tab-all', topic: 'all', selected: true },
    { id: 'tesla-tab-ai', topic: 'ai', selected: false },
    { id: 'tesla-tab-growth', topic: 'growth', selected: false },
    { id: 'tesla-tab-tech', topic: 'tech', selected: false },
  ];
  const tabs = tabSpecs.map((spec) =>
    register(
      new MockElement('button', doc, {
        id: spec.id,
        classes: spec.selected ? ['tesla-filter-chip', 'active'] : ['tesla-filter-chip'],
        attrs: {
          type: 'button',
          role: 'tab',
          'aria-selected': String(spec.selected),
          tabindex: spec.selected ? '0' : '-1',
          'data-topic': spec.topic,
        },
      })
    )
  );
  const tablist = new MockElement('div', doc, { attrs: { role: 'tablist' } });
  tabs.forEach((tab) => tablist.appendChild(tab));

  const newsMount = register(
    new MockElement('div', doc, {
      id: 'tesla-news-mount',
      attrs: { role: 'tabpanel', 'aria-labelledby': 'tesla-tab-all' },
    })
  );

  for (const child of [
    statusLive,
    btnClose,
    clockDisplay,
    weatherTemp,
    weatherIcon,
    gpsDist,
    battLevel,
    horizonRing,
    pitchReadout,
    rollReadout,
    gReadout,
    gyroBadge,
    btnRefreshNews,
    newsSyncLabel,
    btnOpenRecruiter,
    btnOpenWa,
    tablist,
    newsMount,
  ]) {
    dialog.appendChild(child);
  }

  const windowListeners = new Map();
  const win = {
    location: { search: '' },
    matchMedia: (q) => ({ matches: q.includes('prefers-reduced-motion: reduce') ? reducedMotion : false }),
    addEventListener: (type, fn, opts) => {
      if (opts?.signal?.aborted) return;
      if (!windowListeners.has(type)) windowListeners.set(type, []);
      windowListeners.get(type).push(fn);
      if (opts?.signal) {
        opts.signal.addEventListener(
          'abort',
          () => {
            win.removeEventListener(type, fn);
          },
          { once: true }
        );
      }
    },
    removeEventListener: (type, fn) => {
      const list = windowListeners.get(type);
      if (!list) return;
      windowListeners.set(
        type,
        list.filter((entry) => entry !== fn)
      );
    },
    dispatchEvent: (evt) => {
      for (const fn of [...(windowListeners.get(evt.type) || [])]) {
        fn(evt);
      }
    },
  };

  setGlobal('document', doc);
  setGlobal('window', win);
  setGlobal('localStorage', { getItem: () => null, setItem: () => {} });
  setGlobal(
    'CustomEvent',
    class {
      constructor(type, init) {
        this.type = type;
        this.detail = init?.detail;
      }
    }
  );

  if (batteryPromise) {
    setGlobal('navigator', { getBattery: () => batteryPromise });
  } else {
    setGlobal('navigator', {});
  }

  const fetchCalls = [];
  const defaultFetch = async (url, opts) => {
    fetchCalls.push({ url, signal: opts?.signal });
    return {
      ok: true,
      status: 200,
      json: async () => ({
        hits: [
          {
            objectID: '101',
            author: 'ada',
            created_at_i: Math.floor(Date.now() / 1000) - 300,
            title: '<script>alert(1)</script> Creative WebGL Engines',
            points: 420,
            num_comments: 87,
            url: 'https://example.com/webgl?a=1&b=2',
          },
          {
            objectID: '102',
            author: '',
            created_at_i: 0,
            title: 'Unsafe Link Story',
            points: 12,
            num_comments: 3,
            url: 'javascript:alert(1)',
          },
        ],
      }),
    };
  };
  setGlobal('fetch', fetchImpl ? (...args) => {
    fetchCalls.push({ url: args[0], signal: args[1]?.signal });
    return fetchImpl(...args);
  } : defaultFetch);

  const toasts = [];
  const teslaButtonStates = [];
  let recruiterOpens = 0;
  let waOpens = 0;
  const app = {
    currentView: 'core',
    prWeather: weather,
    spatial: { hasGyro, geodesicTelemetry },
    showToast: (msg) => toasts.push(msg),
    updateTeslaButton: (active) => teslaButtonStates.push(active),
    openRecruiterModal: () => {
      recruiterOpens += 1;
    },
    executiveChat: {
      open: () => {
        waOpens += 1;
      },
    },
  };

  const cockpit = new TeslaCockpitDashboard(app);
  trackedCockpits.push(cockpit);

  return {
    doc,
    win,
    app,
    cockpit,
    toasts,
    teslaButtonStates,
    fetchCalls,
    getRecruiterOpens: () => recruiterOpens,
    getWaOpens: () => waOpens,
    els: {
      dialog,
      statusLive,
      btnClose,
      clockDisplay,
      weatherTemp,
      weatherIcon,
      gpsDist,
      battLevel,
      horizonRing,
      horizonLine,
      pitchReadout,
      rollReadout,
      gReadout,
      gyroBadge,
      btnRefreshNews,
      spinIcon,
      newsSyncLabel,
      btnOpenRecruiter,
      btnOpenWa,
      tablist,
      tabs,
      newsMount,
    },
  };
}

function createMockBattery(level = 0.84, charging = true) {
  const listeners = new Map();
  const removed = [];
  return {
    level,
    charging,
    listeners,
    removed,
    addEventListener(type, fn, opts) {
      if (opts?.signal?.aborted) return;
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    removeEventListener(type, fn) {
      removed.push({ type, fn });
      const list = listeners.get(type);
      if (!list) return;
      listeners.set(
        type,
        list.filter((entry) => entry !== fn)
      );
    },
    emit(type) {
      for (const fn of [...(listeners.get(type) || [])]) {
        fn();
      }
    },
  };
}

afterEach(() => {
  while (trackedCockpits.length > 0) {
    trackedCockpits.pop().destroy();
  }
  switchLanguage('en', null, false);
  restoreGlobals();
});

describe('TeslaCockpitDashboard i18n, lifecycle, and accessibility', () => {
  it('maintains EN/ES tesla_* key parity, straight quotes, curated parity, and Label in Name', () => {
    const enKeys = Object.keys(I18N_STRINGS.en).filter((k) => k.startsWith('tesla_')).sort();
    const esKeys = Object.keys(I18N_STRINGS.es).filter((k) => k.startsWith('tesla_')).sort();
    assert.ok(enKeys.length >= 50, 'Expected full tesla_* dictionary');
    assert.deepEqual(esKeys, enKeys);

    for (const key of enKeys) {
      assert.ok(String(I18N_STRINGS.en[key]).trim(), `empty EN value for ${key}`);
      assert.ok(String(I18N_STRINGS.es[key]).trim(), `empty ES value for ${key}`);
    }

    const referenced = new Set([
      ...(TESLA_JS.match(/tesla_[a-z0-9_]+/g) || []),
      ...(STUDIO_HTML.match(/data-i18n(?:-(?:title|aria-label))?="(tesla_[a-z0-9_]+)"/g) || []).map(
        (m) => m.match(/"(tesla_[a-z0-9_]+)"/)[1]
      ),
    ]);
    referenced.delete('tesla_cockpit_opened'); // analytics event name
    for (const key of referenced) {
      assert.ok(key in I18N_STRINGS.en, `missing EN key ${key}`);
      assert.ok(key in I18N_STRINGS.es, `missing ES key ${key}`);
    }

    for (const [name, src] of [
      ['src/tesla-cockpit.js', TESLA_JS],
      ['src/i18n.js', I18N_JS],
      ['studio.html', STUDIO_HTML],
    ]) {
      assert.equal(/[\u201c\u201d]/.test(src), false, `${name} must use straight double quotes`);
    }

    assert.equal(CURATED_TESLA_NEWS_BY_LANG.en, CURATED_TESLA_NEWS);
    assert.equal(CURATED_TESLA_NEWS_BY_LANG.es.length, CURATED_TESLA_NEWS.length);
    for (let i = 0; i < CURATED_TESLA_NEWS.length; i += 1) {
      assert.equal(CURATED_TESLA_NEWS_BY_LANG.es[i].id, CURATED_TESLA_NEWS[i].id);
      assert.equal(CURATED_TESLA_NEWS_BY_LANG.es[i].url, CURATED_TESLA_NEWS[i].url);
      assert.notEqual(CURATED_TESLA_NEWS_BY_LANG.es[i].title, CURATED_TESLA_NEWS[i].title);
    }

    // WCAG 2.5.3 Label in Name for exit button
    for (const lang of ['en', 'es']) {
      const visible = I18N_STRINGS[lang].tesla_exit_btn.toLowerCase();
      const aria = I18N_STRINGS[lang].tesla_exit_aria.toLowerCase();
      assert.ok(aria.includes(visible), `${lang}.tesla_exit_aria must include "${visible}"`);
    }
  });

  it('handles SSR / Node environments without window or document safely', () => {
    setGlobal('window', undefined);
    setGlobal('document', undefined);
    setGlobal('navigator', undefined);

    const cockpit = new TeslaCockpitDashboard();
    assert.doesNotThrow(() => cockpit.init());
    assert.doesNotThrow(() => cockpit.open());
    assert.doesNotThrow(() => cockpit.updateClock());
    assert.doesNotThrow(() => cockpit.updateArtificialHorizon(0.5, -0.25));
    assert.doesNotThrow(() => cockpit.close());
    assert.doesNotThrow(() => cockpit.destroy());
  });

  it('manages native dialog lifecycle, returnValue reset, and late battery resolution safely', async () => {
    let resolveBattery;
    const batteryPromise = new Promise((resolve) => {
      resolveBattery = resolve;
    });
    const battery = createMockBattery(0.76, true);
    const { cockpit, els, toasts, teslaButtonStates } = createCockpitFixture({
      batteryPromise,
      hasGyro: false,
    });

    cockpit.init();
    cockpit.open();
    await sleep(35);

    assert.equal(els.dialog.showModalCalls, 1);
    assert.equal(els.dialog.open, true);
    assert.equal(els.dialog.classList.contains('active'), true);
    assert.equal(els.gyroBadge.textContent, I18N_STRINGS.en.tesla_gyro_cursor);
    assert.equal(els.gpsDist.textContent, '1420 mi away (NW)');
    assert.equal(els.weatherTemp.textContent, '29°C / 84°F');
    assert.equal(els.statusLive.textContent, I18N_STRINGS.en.tesla_status_opened);
    assert.deepEqual(teslaButtonStates, [true]);

    resolveBattery(battery);
    await sleep(10);
    assert.equal(els.battLevel.textContent, '76% Charged (Charging)');

    // Native close resets stale returnValue and triggers localized toast
    els.dialog.returnValue = 'stale-value';
    els.dialog.close();
    assert.equal(els.dialog.returnValue, '');
    assert.equal(cockpit.isOpen, false);
    assert.equal(toasts.at(-1), I18N_STRINGS.en.tesla_toast_closed);
    assert.equal(teslaButtonStates.at(-1), false);

    // close(false) suppresses toast
    cockpit.open();
    const toastCount = toasts.length;
    cockpit.close(false);
    assert.equal(toasts.length, toastCount);

    // destroy() removes battery listeners
    cockpit.destroy();
    assert.ok(battery.removed.some((r) => r.type === 'levelchange'));
    assert.ok(battery.removed.some((r) => r.type === 'chargingchange'));

    // Late battery promise resolving after destroy must NOT attach listeners or mutate DOM
    let resolveLateBattery;
    const latePromise = new Promise((resolve) => {
      resolveLateBattery = resolve;
    });
    const lateBattery = createMockBattery(0.15, false);
    const second = createCockpitFixture({ batteryPromise: latePromise });
    second.cockpit.init();
    second.cockpit.destroy();
    resolveLateBattery(lateBattery);
    await sleep(10);
    assert.equal(lateBattery.listeners.size, 0);
    assert.equal(second.els.battLevel.textContent, '');
  });

  it('supports manual-activation WAI-ARIA tablist navigation in LTR and RTL without fetching', async () => {
    const { doc, cockpit, els, fetchCalls } = createCockpitFixture();
    cockpit.init();
    const [tabAll, tabAi, tabGrowth, tabTech] = els.tabs;

    // LTR: ArrowRight moves focus without fetching
    tabAll.focus();
    tabAll.dispatchEvent({ type: 'keydown', key: 'ArrowRight' });
    assert.equal(doc.activeElement, tabAi);
    assert.deepEqual(tabAi.scrollCalls.at(-1), {
      block: 'nearest',
      inline: 'nearest',
      container: 'nearest',
    });
    assert.equal(fetchCalls.length, 0);

    tabAi.dispatchEvent({ type: 'keydown', key: 'End' });
    assert.equal(doc.activeElement, tabTech);
    tabTech.dispatchEvent({ type: 'keydown', key: 'Home' });
    assert.equal(doc.activeElement, tabAll);
    assert.equal(fetchCalls.length, 0);

    // RTL: ArrowRight moves backward (wraps from All -> Tech), ArrowLeft moves forward (Tech -> All)
    doc.documentElement.setAttribute('dir', 'rtl');
    tabAll.focus();
    tabAll.dispatchEvent({ type: 'keydown', key: 'ArrowRight' });
    assert.equal(doc.activeElement, tabTech);
    tabTech.dispatchEvent({ type: 'keydown', key: 'ArrowLeft' });
    assert.equal(doc.activeElement, tabAll);
    assert.equal(fetchCalls.length, 0);

    // Activation updates ARIA state, aria-labelledby, scrollIntoView, and fetches
    tabGrowth.click();
    await sleep(30);
    assert.equal(tabGrowth.getAttribute('aria-selected'), 'true');
    assert.equal(tabGrowth.getAttribute('tabindex'), '0');
    assert.equal(tabAll.getAttribute('aria-selected'), 'false');
    assert.equal(tabAll.getAttribute('tabindex'), '-1');
    assert.equal(els.newsMount.getAttribute('aria-labelledby'), 'tesla-tab-growth');
    assert.equal(fetchCalls.length, 1);
    assert.deepEqual(tabGrowth.scrollCalls.at(-1), {
      block: 'nearest',
      inline: 'nearest',
      container: 'nearest',
    });
  });

  it('sanitizes live feeds, handles abort/fallbacks, and re-localizes in place on novu:language-changed', async () => {
    const battery = createMockBattery(0.62, false);
    const { cockpit, els, fetchCalls } = createCockpitFixture({
      batteryPromise: Promise.resolve(battery),
      hasGyro: true,
    });
    cockpit.init();
    cockpit.open();
    await sleep(35);

    assert.equal(fetchCalls.length, 1);
    assert.equal(els.newsMount.innerHTML.includes('<script>'), false);
    assert.equal(els.newsMount.innerHTML.includes('&lt;script&gt;alert(1)&lt;/script&gt;'), true);
    assert.equal(els.newsMount.innerHTML.includes('javascript:'), false);
    assert.equal(els.newsMount.innerHTML.includes('href="#"'), true);
    assert.equal(els.newsMount.innerHTML.includes('href="https://example.com/webgl?a=1&amp;b=2"'), true);
    assert.equal(els.newsMount.innerHTML.includes(I18N_STRINGS.en.tesla_news_badge_live), true);
    assert.equal(els.newsMount.innerHTML.includes(I18N_STRINGS.en.tesla_news_badge_curated), true);
    assert.equal(els.battLevel.textContent, '62% Charged (Discharging)');
    assert.equal(cockpit.newsItems.length, 4); // 2 live + 2 curated

    // Switch to Spanish: must re-render live summaries, badges, curated cards, GPS, battery, gyro, sync without refetching
    switchLanguage('es', null, false);
    assert.equal(fetchCalls.length, 1, 'language switch must not re-fetch HN API');
    assert.equal(els.newsMount.innerHTML.includes(I18N_STRINGS.es.tesla_news_badge_live), true);
    assert.equal(els.newsMount.innerHTML.includes(I18N_STRINGS.es.tesla_news_badge_curated), true);
    assert.equal(els.newsMount.innerHTML.includes('420 puntos'), true);
    assert.equal(els.newsMount.innerHTML.includes('Hacker News en Vivo'), true);
    assert.equal(els.newsMount.innerHTML.includes(CURATED_TESLA_NEWS_BY_LANG.es[0].title), true);
    assert.equal(els.gpsDist.textContent, '1420 mi de distancia (NW)');
    assert.equal(els.battLevel.textContent, '62% Cargada (Descargando)');
    assert.equal(els.gyroBadge.textContent, I18N_STRINGS.es.tesla_gyro_live);
    assert.equal(els.newsSyncLabel.textContent, I18N_STRINGS.es.tesla_sync_idle);

    // Rapid topic switch aborts prior request and HTTP error sets localized status banner
    let capturedSignals = [];
    const errorFixture = createCockpitFixture({
      fetchImpl: (url, opts) => {
        capturedSignals.push(opts?.signal);
        if (capturedSignals.length === 1) {
          return new Promise(() => {}); // hangs until aborted
        }
        return Promise.resolve({ ok: false, status: 503, json: async () => ({}) });
      },
    });
    errorFixture.cockpit.init();
    errorFixture.cockpit.fetchLiveNews(false, 'ai');
    await errorFixture.cockpit.fetchLiveNews(false, 'tech');
    assert.equal(capturedSignals[0].aborted, true);
    assert.equal(
      errorFixture.els.newsMount.innerHTML.includes('HTTP 503'),
      true
    );
    switchLanguage('es', null, false);
    assert.equal(
      errorFixture.els.newsMount.innerHTML.includes('devolvió HTTP 503'),
      true
    );

    // Empty hits and network failure localize cleanly
    switchLanguage('en', null, false);
    const emptyFixture = createCockpitFixture({
      fetchImpl: async () => ({ ok: true, status: 200, json: async () => ({ hits: [] }) }),
    });
    emptyFixture.cockpit.init();
    await emptyFixture.cockpit.fetchLiveNews(false, 'ai');
    assert.equal(
      emptyFixture.els.newsMount.innerHTML.includes('No live matches for Frontier AI'),
      true
    );

    const offlineFixture = createCockpitFixture({
      fetchImpl: async () => {
        throw new Error('offline');
      },
    });
    offlineFixture.cockpit.init();
    await offlineFixture.cockpit.fetchLiveNews(false, 'all');
    assert.equal(
      offlineFixture.els.newsMount.innerHTML.includes(I18N_STRINGS.en.tesla_news_offline),
      true
    );
  });

  it('suppresses live announcements when closed/inert/obscured and deduplicates repeats for VoiceOver', async () => {
    const { doc, cockpit, els } = createCockpitFixture();
    cockpit.init();

    // Closed cockpit does not announce
    cockpit.announceStatus('Should be ignored while closed');
    await sleep(30);
    assert.equal(els.statusLive.textContent, '');

    cockpit.open();
    await sleep(35);
    assert.equal(els.statusLive.textContent, I18N_STRINGS.en.tesla_status_opened);

    // Identical repeat appends \u00A0
    cockpit.announceStatus(I18N_STRINGS.en.tesla_status_opened);
    await sleep(35);
    assert.equal(els.statusLive.textContent, `${I18N_STRINGS.en.tesla_status_opened}\u00A0`);

    // Inert ancestor suppresses
    els.dialog.setAttribute('inert', '');
    const beforeInert = els.statusLive.textContent;
    cockpit.announceStatus('Blocked by inert');
    await sleep(30);
    assert.equal(els.statusLive.textContent, beforeInert);
    els.dialog.removeAttribute('inert');

    // Unrelated open modal dialog suppresses
    const otherDialog = new MockElement('dialog', doc, { id: 'resume-dialog', open: true });
    doc.body.appendChild(otherDialog);
    cockpit.announceStatus('Blocked by other dialog');
    await sleep(30);
    assert.equal(els.statusLive.textContent, beforeInert);
  });

  it('updates artificial horizon transforms in standard motion and clears them under reduced motion', () => {
    const std = createCockpitFixture({ reducedMotion: false });
    std.cockpit.init();
    std.cockpit.open();
    std.win.dispatchEvent({ type: 'novu:spatial-tilt', detail: { tiltX: 0.5, tiltY: -0.25 } });
    assert.match(std.els.horizonRing.style.transform, /^rotate\(/);
    assert.match(std.els.horizonLine.style.transform, /^translateY\(/);
    assert.equal(std.els.pitchReadout.textContent, '-7.5°');
    assert.equal(std.els.rollReadout.textContent, '15.0°');

    const reduced = createCockpitFixture({ reducedMotion: true });
    reduced.cockpit.init();
    reduced.cockpit.open();
    reduced.els.horizonRing.style.transform = 'rotate(9deg)';
    reduced.els.horizonLine.style.transform = 'translateY(12px)';
    reduced.cockpit.updateArtificialHorizon(0.5, -0.25);
    assert.equal(reduced.els.horizonRing.style.transform, '');
    assert.equal(reduced.els.horizonLine.style.transform, '');
    assert.equal(reduced.els.pitchReadout.textContent, '-7.5°');
    assert.equal(reduced.els.rollReadout.textContent, '15.0°');
  });

  it('guarantees idempotent init/re-instantiation and enforces CSS + studio.html invariants', () => {
    const fixture = createCockpitFixture();
    fixture.cockpit.init();
    fixture.cockpit.init(); // must not stack duplicate listeners
    fixture.cockpit.open();
    fixture.els.btnOpenRecruiter.click();
    assert.equal(fixture.getRecruiterOpens(), 1);

    // Second instance on same container replaces prior cleanup cleanly
    const second = new TeslaCockpitDashboard(fixture.app);
    trackedCockpits.push(second);
    second.init();
    second.open();
    fixture.els.btnOpenWa.click();
    assert.equal(fixture.getWaOpens(), 1);

    // src/tesla-cockpit.css invariants
    assert.match(TESLA_CSS, /\.tesla-cockpit-hud:modal\s*\{[^}]*overscroll-behavior:\s*contain/s);
    assert.match(
      TESLA_CSS,
      /\.tesla-cockpit-hud::backdrop\s*\{[^}]*overflow:\s*hidden[^}]*overscroll-behavior:\s*contain/s
    );
    assert.match(TESLA_CSS, /#066a4b/);
    assert.match(TESLA_CSS, /#054d38/);
    assert.match(TESLA_CSS, /#b91c1c/);
    assert.match(TESLA_CSS, /#991b1b/);
    assert.match(TESLA_CSS, /@media\s*\(pointer:\s*coarse\)[\s\S]*44px/);
    assert.match(TESLA_CSS, /@media\s*\(hover:\s*hover\)/);
    assert.match(TESLA_CSS, /@media\s*\(hover:\s*none\)/);
    assert.match(TESLA_CSS, /@media\s*\(prefers-reduced-motion:\s*no-preference\)/);
    assert.match(TESLA_CSS, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
    assert.match(TESLA_CSS, /:root\[data-theme="light"\]\s+\.tesla-cockpit-hud/);
    assert.match(TESLA_CSS, /html\.light-theme\s+\.tesla-cockpit-hud/);
    assert.match(
      TESLA_CSS,
      /:root:has\(>\s*head\s*>\s*meta\[name="color-scheme"\]\[content="light"\]\)\s+\.tesla-cockpit-hud/
    );
    assert.match(
      TESLA_CSS,
      /@media\s*\(forced-colors:\s*active\)[\s\S]*CanvasText[\s\S]*ButtonFace[\s\S]*ButtonText[\s\S]*Highlight[\s\S]*LinkText/
    );

    // studio.html invariants inside #tesla-cockpit-hud
    const dialogMatch = STUDIO_HTML.match(/<dialog[^>]*id="tesla-cockpit-hud"[^>]*>[\s\S]*?<\/dialog>/);
    assert.ok(dialogMatch, 'Expected #tesla-cockpit-hud dialog in studio.html');
    const dialogHtml = dialogMatch[0];
    const dialogOpenTag = dialogHtml.match(/<dialog[^>]*>/)?.[0] || '';
    assert.equal(
      /role="dialog"|aria-modal=/.test(dialogOpenTag),
      false,
      'native <dialog> must not add redundant role="dialog" or aria-modal'
    );
    for (const tabTag of dialogHtml.match(/<button[^>]*role="tab"[^>]*>/g) || []) {
      assert.equal(/aria-controls=/.test(tabTag), false, `tab must not add aria-controls: ${tabTag}`);
    }
    const svgs = dialogHtml.match(/<svg\b[^>]*>/g) || [];
    assert.ok(svgs.length >= 5);
    for (const svg of svgs) {
      assert.match(svg, /aria-hidden="true"/, `SVG must be hidden: ${svg}`);
    }
  });
});
