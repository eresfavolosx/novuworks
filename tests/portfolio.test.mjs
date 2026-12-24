import { afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { registerHooks } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith('.css')) {
      return { format: 'module', shortCircuit: true, source: '' };
    }
    return nextLoad(url, context);
  },
});

const { DECISION_ANNOUNCE_DELAY_MS, destroyDecisions, resetDecisionValues } = await import('../src/decisions.js');
const {
  initPortfolio,
  normalizeLang,
  resolveCaseId,
  resolveRoute,
} = await import('../src/portfolio.js');

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const GLOBALS = ['document', 'window', 'location', 'history', 'localStorage'];
const savedDescriptors = Object.fromEntries(
  GLOBALS.map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)])
);

function setGlobal(key, value) {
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

class MockEventTarget {
  constructor() {
    this.listeners = new Map();
  }
  addEventListener(type, fn, options) {
    if (options?.signal?.aborted) return;
    if (!this.listeners.has(type)) this.listeners.set(type, []);
    this.listeners.get(type).push(fn);
    options?.signal?.addEventListener(
      'abort',
      () => this.removeEventListener(type, fn),
      { once: true }
    );
  }
  removeEventListener(type, fn) {
    const list = this.listeners.get(type);
    if (!list) return;
    this.listeners.set(type, list.filter((entry) => entry !== fn));
  }
  dispatch(type, event = {}) {
    for (const fn of [...(this.listeners.get(type) ?? [])]) {
      fn(event);
    }
  }
  listenerCount(type) {
    return (this.listeners.get(type) ?? []).length;
  }
}

function createPortfolioDom(initialUrl = 'https://novu.works/') {
  const byId = new Map();
  const scrolled = [];
  const replacedHistory = [];
  const replacedLocations = [];
  const storage = new Map();
  let throwOnStorage = false;

  class MockElement extends MockEventTarget {
    constructor(tag, id = '') {
      super();
      this.tagName = tag.toUpperCase();
      this.id = id;
      this.children = [];
      this.attrs = new Map();
      this.dataset = {};
      this.style = {
        _props: new Map(),
        setProperty: (k, v) => this.style._props.set(k, v),
      };
      this.hidden = false;
      this.open = false;
      this.lang = '';
      this.textContent = '';
      this.value = '';
      this.max = 0;
      this.href = '';
      this.download = '';
      this.innerHTML = '';
      this.returnValue = '';
      this._matches = new Set();
      this._queryMap = new Map();
      if (id) byId.set(id, this);
    }
    get firstChild() {
      return this.children[0] ?? null;
    }
    get valueAsNumber() {
      return Number(this.value);
    }
    setAttribute(k, v) {
      this.attrs.set(k, String(v));
    }
    getAttribute(k) {
      return this.attrs.has(k) ? this.attrs.get(k) : null;
    }
    removeAttribute(k) {
      this.attrs.delete(k);
    }
    append(...nodes) {
      this.children.push(...nodes);
    }
    appendChild(node) {
      this.children.push(node);
      return node;
    }
    replaceChildren(...nodes) {
      this.children.length = 0;
      this.children.push(...nodes);
    }
    matches(selector) {
      return selector
        .split(',')
        .map((part) => part.trim())
        .some((part) => this._matches.has(part) || part.toLowerCase() === this.tagName.toLowerCase());
    }
    querySelector(selector) {
      return this._queryMap.get(selector) ?? null;
    }
    scrollIntoView() {
      scrolled.push(this.id);
    }
    focus() {}
  }

  const primaryNav = new MockElement('nav');
  const langToggle = new MockElement('button', 'btn-lang-toggle');
  langToggle.hidden = true;
  langToggle.textContent = 'ES';
  langToggle.lang = 'es';

  const heroTitle = new MockElement('p');
  heroTitle.textContent = 'Strategy & operations';
  heroTitle.dataset.es = 'Estrategia y operaciones';
  const navWork = new MockElement('a');
  navWork.textContent = 'Projects';
  navWork.dataset.es = 'Proyectos';
  const translatedNodes = [heroTitle, navWork];

  const toggleRoles = new MockElement('button', 'toggle-roles');
  toggleRoles.hidden = true;

  const roleArticles = [];
  const roleDetails = [];
  for (const [id, name] of [
    ['money-group', 'Money Group'],
    ['red-ventures', 'Red Ventures Puerto Rico'],
    ['viva-advertising', 'Viva Advertising'],
  ]) {
    const article = new MockElement('article', id);
    article._matches.add('#experience article');
    const h3 = new MockElement('h3');
    h3.textContent = name;
    article._queryMap.set('h3', h3);
    const details = new MockElement('details');
    article._queryMap.set('details', details);
    roleArticles.push(article);
    roleDetails.push(details);
  }

  const earlier = new MockElement('details', 'earlier');
  earlier._matches.add('#earlier');
  earlier._matches.add('details');
  roleDetails.push(earlier);

  const picker = new MockElement('section', 'decisions');
  const fieldset = new MockElement('fieldset');
  const checkedRadio = new MockElement('input');
  checkedRadio.value = '0';
  picker._queryMap.set('fieldset', fieldset);
  picker._queryMap.set('input:checked', checkedRadio);
  new MockElement('input', 'amount');
  new MockElement('svg', 'streams');
  new MockElement('svg', 'signature');
  for (const id of ['sequence', 'question', 'situation', 'total', 'pass', 'rest', 'answer', 'decisions-status', 'related', 'unit', 'positive', 'negative', 'adjust']) {
    new MockElement(id === 'related' ? 'a' : 'span', id);
  }

  const carousel = new MockElement('div', 'project-carousel');
  const track = new MockElement('div');
  const slide = new MockElement('article');
  const slideTitle = new MockElement('h3');
  slideTitle.textContent = 'Eventiu';
  slide._queryMap.set('h3', slideTitle);
  track.append(slide);
  const markers = new MockElement('nav');
  const status = new MockElement('p');
  const prevBtn = new MockElement('button');
  const nextBtn = new MockElement('button');
  carousel._queryMap.set('.carousel-track', track);
  carousel._queryMap.set('.carousel-markers', markers);
  carousel._queryMap.set('[role="status"]', status);
  carousel._queryMap.set('[data-direction="previous"]', prevBtn);
  carousel._queryMap.set('[data-direction="next"]', nextBtn);

  const dialog = new MockElement('dialog', 'resume-dialog');
  dialog.showModal = () => {
    dialog.open = true;
  };
  dialog.close = () => {
    dialog.open = false;
  };
  const general = new MockElement('a');
  general.href = '/assets/resumes/general.pdf';
  general.download = 'Fabian_Velez_Vicente_Resume.pdf';
  const prefs = new MockElement('form', 'preferences');
  prefs.elements = { roles: { value: '0' }, sectors: { value: '0' } };
  new MockElement('a', 'save-pdf');
  new MockElement('a', 'skip-survey');
  new MockElement('div', 'roles');
  new MockElement('div', 'sectors');
  new MockElement('output', 'match');
  new MockElement('a', 'preview-pdf');
  new MockElement('a', 'retry-pdf');
  new MockElement('button', 'dismiss');
  new MockElement('button', 'choose-again');
  new MockElement('div', 'chooser');
  new MockElement('div', 'postcard');
  new MockElement('h2', 'chooser-title');
  new MockElement('h2', 'thanks');
  new MockElement('p', 'personal');
  new MockElement('a', 'example');
  new MockElement('a', 'schedule');
  new MockElement('section', 'resume');
  new MockElement('section', 'work');
  new MockElement('section', 'experience');

  const doc = new MockEventTarget();
  doc.documentElement = { lang: 'en' };
  doc.title = '';
  doc.getElementById = (id) => byId.get(id) ?? null;
  doc.createElement = (tag) => new MockElement(tag);
  doc.createElementNS = (_ns, tag) => new MockElement(tag);
  doc.querySelector = (selector) => {
    if (selector === 'header.mast nav') return primaryNav;
    if (selector === '#btn-lang-toggle') return langToggle;
    if (selector === '#project-carousel') return carousel;
    if (selector === '#toggle-roles') return toggleRoles;
    if (selector === '.download') return general;
    return null;
  };
  doc.querySelectorAll = (selector) => {
    if (selector === '[data-es]') return translatedNodes;
    if (selector === '#experience details') return roleDetails;
    if (selector === '[data-chooser]' || selector === '.resume-links a') return [];
    return [];
  };

  const win = new MockEventTarget();
  const parsedUrl = new URL(initialUrl);
  const loc = {
    get href() {
      return parsedUrl.href;
    },
    set href(val) {
      parsedUrl.href = val;
    },
    get hash() {
      return parsedUrl.hash;
    },
    set hash(val) {
      parsedUrl.hash = val;
    },
    replace(target) {
      replacedLocations.push(target);
    },
  };
  const hist = {
    replaceState(_state, _title, nextUrl) {
      parsedUrl.href = nextUrl.href;
      replacedHistory.push(nextUrl.href);
    },
  };
  const ls = {
    getItem(key) {
      if (throwOnStorage) throw new Error('blocked');
      return storage.has(key) ? storage.get(key) : null;
    },
    setItem(key, value) {
      if (throwOnStorage) throw new Error('blocked');
      storage.set(key, String(value));
    },
  };

  return {
    doc,
    win,
    loc,
    hist,
    ls,
    byId,
    primaryNav,
    langToggle,
    heroTitle,
    navWork,
    toggleRoles,
    roleDetails,
    carousel,
    dialog,
    scrolled,
    replacedHistory,
    replacedLocations,
    storage,
    setThrowOnStorage(flag) {
      throwOnStorage = flag;
    },
  };
}

let activePortfolio = null;

afterEach(() => {
  activePortfolio?.destroy?.();
  activePortfolio = null;
  destroyDecisions();
  resetDecisionValues();
  for (const key of GLOBALS) {
    if (savedDescriptors[key]) {
      Object.defineProperty(globalThis, key, savedDescriptors[key]);
    } else {
      delete globalThis[key];
    }
  }
});

describe('portfolio controller and helpers', () => {
  it('uses straight double quotes across portfolio source and tests', () => {
    const source = fs.readFileSync(path.join(ROOT_DIR, 'src/portfolio.js'), 'utf8');
    assert.equal(/[\u201c\u201d]/.test(source), false);
  });

  it('normalizes regional and mixed-case locale codes', () => {
    assert.equal(normalizeLang('es'), 'es');
    assert.equal(normalizeLang('ES'), 'es');
    assert.equal(normalizeLang(' es-PR '), 'es');
    assert.equal(normalizeLang('es-419'), 'es');
    assert.equal(normalizeLang('en'), 'en');
    assert.equal(normalizeLang('fr'), 'en');
    assert.equal(normalizeLang(''), 'en');
    assert.equal(normalizeLang(null), 'en');
    assert.equal(normalizeLang(undefined), 'en');
  });

  it('resolves current and legacy case-study hash identifiers', () => {
    assert.equal(resolveCaseId('#money-group-scale'), 'money-group');
    assert.equal(resolveCaseId('red-ventures-edx'), 'red-ventures');
    assert.equal(resolveCaseId('#report-check'), 'report-check');
    assert.equal(resolveCaseId(''), '');
    assert.equal(resolveCaseId(null), '');
  });

  it('computes studio redirects and portfolio aliases accurately', () => {
    assert.equal(resolveRoute(new URLSearchParams('view=projects')).studioRedirect, true);
    assert.equal(resolveRoute(new URLSearchParams(), '#view-arcade').studioRedirect, true);
    assert.equal(resolveRoute(new URLSearchParams(), '#project-demo').studioRedirect, true);
    assert.equal(resolveRoute(new URLSearchParams('tesla=1')).studioRedirect, true);

    assert.deepEqual(resolveRoute(new URLSearchParams('view=case-studies')), {
      studioRedirect: false,
      view: 'case-studies',
      dest: 'experience',
      expandRoles: true,
      openResume: false,
    });
    assert.deepEqual(resolveRoute(new URLSearchParams('view=dossier')), {
      studioRedirect: false,
      view: 'dossier',
      dest: 'experience',
      expandRoles: true,
      openResume: false,
    });
    assert.deepEqual(resolveRoute(new URLSearchParams('resume=1')), {
      studioRedirect: false,
      view: '',
      dest: 'resume',
      expandRoles: false,
      openResume: true,
    });
    assert.deepEqual(resolveRoute(new URLSearchParams('hire=1')), {
      studioRedirect: false,
      view: '',
      dest: 'experience',
      expandRoles: false,
      openResume: false,
    });
    assert.deepEqual(resolveRoute(new URLSearchParams(), '#projects'), {
      studioRedirect: false,
      view: 'projects',
      dest: 'work',
      expandRoles: false,
      openResume: false,
    });
  });

  it('is SSR-safe when document and window are unavailable', () => {
    setGlobal('document', undefined);
    setGlobal('window', undefined);
    assert.equal(initPortfolio({ enableFirebase: false }), null);
  });

  it('handles regional Spanish init, language toggling, private storage, role expand/collapse, case reveals, and teardown', () => {
    const env = createPortfolioDom('https://novu.works/?lang=es-PR#money-group-scale');
    setGlobal('document', env.doc);
    setGlobal('window', env.win);
    setGlobal('location', env.loc);
    setGlobal('history', env.hist);
    setGlobal('localStorage', env.ls);

    activePortfolio = initPortfolio({ enableFirebase: false });
    assert.ok(activePortfolio);
    assert.equal(env.doc.documentElement.lang, 'es');
    assert.equal(env.heroTitle.textContent, 'Estrategia y operaciones');
    assert.equal(env.primaryNav.getAttribute('aria-label'), 'Principal');
    assert.equal(env.langToggle.textContent, 'EN');
    assert.equal(env.langToggle.lang, 'en');
    assert.equal(env.langToggle.hidden, false);
    assert.match(env.doc.title, /Estrategia y operaciones$/);
    assert.equal(env.roleDetails[0].open, true);
    assert.equal(env.scrolled.includes('money-group'), true);

    env.setThrowOnStorage(true);
    env.langToggle.dispatch('click');
    assert.equal(env.doc.documentElement.lang, 'en');
    assert.equal(env.heroTitle.textContent, 'Strategy & operations');
    assert.equal(env.primaryNav.getAttribute('aria-label'), 'Primary');
    assert.equal(env.langToggle.textContent, 'ES');
    assert.equal(env.replacedHistory.at(-1), 'https://novu.works/?lang=en#money-group-scale');

    env.setThrowOnStorage(false);
    env.langToggle.dispatch('click');
    assert.equal(env.storage.get('nov_lang'), 'es');
    assert.equal(env.doc.documentElement.lang, 'es');

    env.toggleRoles.dispatch('click');
    assert.equal(env.roleDetails.every((panel) => panel.open), true);
    assert.equal(env.toggleRoles.getAttribute('aria-expanded'), 'true');
    env.toggleRoles.dispatch('click');
    assert.equal(env.roleDetails.every((panel) => !panel.open), true);
    assert.equal(env.toggleRoles.getAttribute('aria-expanded'), 'false');

    env.roleDetails[1].open = false;
    env.loc.hash = '#red-ventures-edx';
    env.doc.dispatch('click', {
      defaultPrevented: false,
      button: 0,
      target: {
        closest(selector) {
          if (selector !== 'a[href^="#"]') return null;
          return { getAttribute: () => '#red-ventures-edx' };
        },
      },
    });
    assert.equal(env.roleDetails[1].open, true);

    // Re-initialization must replace listeners idempotently without duplicate counts.
    activePortfolio = initPortfolio({ enableFirebase: false });
    assert.equal(env.langToggle.listenerCount('click'), 1);
    assert.equal(env.toggleRoles.listenerCount('click'), 1);
    assert.equal(env.win.listenerCount('hashchange'), 1);
    assert.equal(env.doc.listenerCount('click'), 1);

    activePortfolio.destroy();
    assert.equal(env.langToggle.listenerCount('click'), 0);
    assert.equal(env.toggleRoles.listenerCount('click'), 0);
    assert.equal(env.win.listenerCount('hashchange'), 0);
    assert.equal(env.doc.listenerCount('click'), 0);
  });

  it('syncs toggle-roles aria-expanded on revealCase(), handles empty roles safely, and routes hashchange to carousel slides', () => {
    const env = createPortfolioDom('https://novu.works/');
    const track = env.carousel.querySelector('.carousel-track');
    const slide1 = track.children[0];
    slide1.id = 'eventiu';
    const slide2 = env.doc.createElement('article');
    slide2.id = 'teslagas';
    const slide2Title = env.doc.createElement('h3');
    slide2Title.textContent = 'Gasify';
    slide2._queryMap.set('h3', slide2Title);
    track.append(slide2);

    setGlobal('document', env.doc);
    setGlobal('window', env.win);
    setGlobal('location', env.loc);
    setGlobal('history', env.hist);
    setGlobal('localStorage', env.ls);

    activePortfolio = initPortfolio({ enableFirebase: false });
    assert.equal(env.win.listenerCount('hashchange'), 1);

    // Open all but the last role panel, then reveal the last via revealCase()
    for (let i = 0; i < env.roleDetails.length - 1; i++) {
      env.roleDetails[i].open = true;
    }
    env.roleDetails.at(-1).open = false;
    env.toggleRoles.setAttribute('aria-expanded', 'false');
    activePortfolio.revealCase('earlier');
    assert.equal(env.roleDetails.at(-1).open, true);
    assert.equal(env.toggleRoles.getAttribute('aria-expanded'), 'true');

    // hashchange to a carousel slide updates its marker without adding a second listener
    env.loc.hash = '#teslagas';
    env.win.dispatch('hashchange');
    const markers = env.carousel.querySelector('.carousel-markers').children;
    assert.equal(markers[1].getAttribute('aria-current'), 'true');
    assert.equal(env.win.listenerCount('hashchange'), 1);

    // Empty roles list must report aria-expanded="false" instead of [].every() === true
    activePortfolio.destroy();
    env.roleDetails.length = 0;
    activePortfolio = initPortfolio({ enableFirebase: false });
    assert.equal(env.toggleRoles.getAttribute('aria-expanded'), 'false');
  });

  it('moves focus to the revealed disclosure summary on hashchange and same-hash clicks without stealing load focus', () => {
    const env = createPortfolioDom('https://novu.works/#money-group-scale');
    const summaryFocusCounts = env.roleDetails.map((details) => {
      const summary = env.doc.createElement('summary');
      let focusCalls = 0;
      summary.focus = (options) => {
        assert.equal(options, undefined);
        focusCalls += 1;
      };
      details._queryMap.set('summary', summary);
      return () => focusCalls;
    });

    setGlobal('document', env.doc);
    setGlobal('window', env.win);
    setGlobal('location', env.loc);
    setGlobal('history', env.hist);
    setGlobal('localStorage', env.ls);

    activePortfolio = initPortfolio({ enableFirebase: false });
    assert.equal(env.roleDetails[0].open, true);
    assert.equal(env.scrolled.includes('money-group'), true);
    assert.equal(summaryFocusCounts[0](), 0);

    // hashchange reveals and focuses the target disclosure summary.
    env.roleDetails[1].open = false;
    env.loc.hash = '#red-ventures-edx';
    env.win.dispatch('hashchange');
    assert.equal(env.roleDetails[1].open, true);
    assert.equal(summaryFocusCounts[1](), 1);
    assert.equal(env.scrolled.at(-1), 'red-ventures');

    // Same-hash click re-opens a closed disclosure, moves focus, prevents default, and scrolls.
    env.roleDetails[1].open = false;
    let prevented = false;
    env.doc.dispatch('click', {
      defaultPrevented: false,
      button: 0,
      preventDefault() {
        prevented = true;
      },
      target: {
        closest(selector) {
          if (selector !== 'a[href^="#"]') return null;
          return { getAttribute: () => '#red-ventures-edx' };
        },
      },
    });
    assert.equal(env.roleDetails[1].open, true);
    assert.equal(summaryFocusCounts[1](), 2);
    assert.equal(prevented, true);
    assert.equal(env.scrolled.at(-1), 'red-ventures');
  });

  it('focuses carousel track on hashchange and same-hash clicks without stealing load focus, and cancels pending decision announcements on chooser open', (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const env = createPortfolioDom('https://novu.works/#teslagas');
    const track = env.carousel.querySelector('.carousel-track');
    const slide1 = track.children[0];
    slide1.id = 'eventiu';
    const slide2 = env.doc.createElement('article');
    slide2.id = 'teslagas';
    const slide2Title = env.doc.createElement('h3');
    slide2Title.textContent = 'Gasify';
    slide2._queryMap.set('h3', slide2Title);
    track.append(slide2);

    let trackFocusCalls = 0;
    track.focus = (options) => {
      assert.equal(options, undefined);
      trackFocusCalls += 1;
    };

    const trigger = env.doc.createElement('button');
    const origQuerySelectorAll = env.doc.querySelectorAll;
    env.doc.querySelectorAll = (selector) => {
      if (selector === '[data-chooser]') return [trigger];
      return origQuerySelectorAll(selector);
    };

    setGlobal('document', env.doc);
    setGlobal('window', env.win);
    setGlobal('location', env.loc);
    setGlobal('history', env.hist);
    setGlobal('localStorage', env.ls);

    activePortfolio = initPortfolio({ enableFirebase: false });
    const markers = env.carousel.querySelector('.carousel-markers').children;
    assert.equal(markers[1].getAttribute('aria-current'), 'true');
    assert.equal(env.scrolled.includes('project-carousel'), false);
    assert.equal(trackFocusCalls, 0);

    // Interactive hashchange scrolls carousel into view and focuses track.
    env.loc.hash = '#eventiu';
    env.win.dispatch('hashchange');
    assert.equal(markers[0].getAttribute('aria-current'), 'true');
    assert.equal(env.scrolled.at(-1), 'project-carousel');
    assert.equal(trackFocusCalls, 1);

    // Same-hash click scrolls carousel into view, focuses track, and prevents default.
    let prevented = false;
    env.doc.dispatch('click', {
      defaultPrevented: false,
      button: 0,
      preventDefault() {
        prevented = true;
      },
      target: {
        closest(selector) {
          if (selector !== 'a[href^="#"]') return null;
          return { getAttribute: () => '#eventiu' };
        },
      },
    });
    assert.equal(prevented, true);
    assert.equal(env.scrolled.at(-1), 'project-carousel');
    assert.equal(trackFocusCalls, 2);

    // Opening #resume-dialog cancels any pending debounced #decisions announcement.
    const slider = env.byId.get('amount');
    const status = env.byId.get('decisions-status');
    slider.value = '40';
    slider.dispatch('input');
    assert.equal(status.textContent, '');
    trigger.dispatch('click', {
      defaultPrevented: false,
      ctrlKey: false,
      metaKey: false,
      shiftKey: false,
      altKey: false,
      button: 0,
      preventDefault() {},
    });
    assert.equal(env.dialog.open, true);
    t.mock.timers.tick(DECISION_ANNOUNCE_DELAY_MS);
    assert.equal(status.textContent, '');
  });
});
