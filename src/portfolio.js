import { initDecisions, showExamples, destroyDecisions, cancelDecisionAnnouncement } from './decisions.js';
import { initChooser } from './resume-chooser.js';
import { initCarousel, updateCarouselLocale } from './carousel.js';
import { initFirebase } from './firebase.js';

const PORTFOLIO_CLEANUPS = new WeakMap();
const ORIGINAL_COPY = new WeakMap();

const STUDIO_VIEWS = ['ai-lab', 'arcade', 'hud', 'tesla', 'planner', 'intel-feed', 'tailor'];
const STUDIO_PARAMS = ['arcade', 'hud', 'tesla', 'tailor'];
const ROUTE_ALIASES = new Map([
  ['core', 'top'],
  ['case-studies', 'experience'],
  ['dossier', 'experience'],
  ['hire', 'experience'],
  ['projects', 'work'],
  ['resume', 'resume'],
]);

/** Normalizes locale codes such as "es", "ES", or "es-PR" to "es" or "en". */
export function normalizeLang(value) {
  return typeof value === 'string' && value.trim().toLowerCase().startsWith('es') ? 'es' : 'en';
}

/** Maps current and legacy case-study hash identifiers to canonical element IDs. */
export function resolveCaseId(hash) {
  const clean = typeof hash === 'string' ? hash.replace(/^#/, '').trim() : '';
  const oldCases = new Map([['money-group-scale', 'money-group'], ['red-ventures-edx', 'red-ventures']]);
  return oldCases.get(clean) || clean;
}

/** Computes whether a URL routes to the interactive studio or a portfolio section. */
export function resolveRoute(params, hash = '') {
  const cleanHash = typeof hash === 'string' ? hash.replace(/^#/, '') : '';
  const view = params.get('view') || cleanHash.replace(/^view-/, '');
  const studioRedirect =
    params.get('view') === 'projects' ||
    STUDIO_VIEWS.includes(view) ||
    view.startsWith('project-') ||
    STUDIO_PARAMS.some(key => params.get(key) === '1');
  const expandRoles = !studioRedirect && (view === 'case-studies' || view === 'dossier');
  const openResume = !studioRedirect && params.get('resume') === '1';
  const dest = studioRedirect
    ? null
    : openResume
      ? 'resume'
      : params.get('hire') === '1'
        ? 'experience'
        : (ROUTE_ALIASES.get(view) ?? null);
  return { studioRedirect, view, dest, expandRoles, openResume };
}

/** Idempotently initializes localization, role disclosures, routing, and teardown. */
export function initPortfolio({ enableFirebase = true } = {}) {
  if (typeof document === 'undefined' || typeof window === 'undefined' || typeof location === 'undefined') {
    return null;
  }

  PORTFOLIO_CLEANUPS.get(document)?.();

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const fallbackRemovers = [];
  const addListener = (target, type, handler, options) => {
    if (!target) return;
    if (controller) {
      target.addEventListener(type, handler, { ...(options || {}), signal: controller.signal });
      return;
    }
    target.addEventListener(type, handler, options);
    fallbackRemovers.push(() => target.removeEventListener(type, handler, options));
  };

  const url = new URL(location.href);
  const params = url.searchParams;
  const primaryNav = document.querySelector('header.mast nav');
  const language = document.querySelector('#btn-lang-toggle');
  const translations = Array.from(document.querySelectorAll('[data-es]'), node => {
    if (!ORIGINAL_COPY.has(node)) ORIGINAL_COPY.set(node, node.textContent);
    return [node, ORIGINAL_COPY.get(node)];
  });

  initDecisions();
  const projectCarousel = document.querySelector('#project-carousel');
  const carousel = initCarousel(projectCarousel);
  const openChooser = initChooser({ onOpen: cancelDecisionAnnouncement });

  function localize(lang) {
    const spanish = normalizeLang(lang) === 'es';
    document.documentElement.lang = spanish ? 'es' : 'en';
    for (const [node, english] of translations) node.textContent = spanish ? node.dataset.es : english;
    if (primaryNav) primaryNav.setAttribute('aria-label', spanish ? 'Principal' : 'Primary');
    showExamples(spanish);
    updateCarouselLocale(projectCarousel, spanish);
    openChooser?.updateLocale?.(spanish);
    if (language) {
      language.lang = spanish ? 'en' : 'es';
      language.textContent = spanish ? 'EN' : 'ES';
      language.setAttribute('aria-label', spanish ? 'View in English' : 'Ver en español');
      language.hidden = false;
    }
    document.title = 'Fabián Vélez Vicente | ' + (spanish ? 'Estrategia y operaciones' : 'Strategy & Operations');
  }

  let preferred;
  try { preferred = localStorage.getItem('nov_lang'); } catch { /* Storage is optional. */ }
  localize(params.get('lang') || preferred);
  addListener(language, 'click', () => {
    const lang = language.lang;
    localize(lang);
    try { localStorage.setItem('nov_lang', lang); } catch { /* Keep working in private mode. */ }
    const current = new URL(location.href);
    current.searchParams.set('lang', lang);
    if (typeof history !== 'undefined') history.replaceState(null, '', current);
  });

  const toggleRoles = document.querySelector('#toggle-roles');
  const roles = [...document.querySelectorAll('#experience details')];
  function syncRoles() {
    if (toggleRoles) {
      toggleRoles.setAttribute('aria-expanded', String(roles.length > 0 && roles.every(panel => panel.open)));
    }
  }
  function showRoles(open) {
    for (const panel of roles) panel.open = open;
    syncRoles();
  }
  for (const panel of roles) addListener(panel, 'toggle', syncRoles);
  if (toggleRoles) {
    addListener(toggleRoles, 'click', () => showRoles(!roles.every(panel => panel.open)));
    toggleRoles.hidden = false;
    syncRoles();
  }

  // Each role link opens the same case on a fresh visit, including former case IDs.
  function revealCase(hashOverride = null, { moveFocus = false } = {}) {
    const hash = typeof hashOverride === 'string' ? hashOverride : location.hash.slice(1);
    if (carousel?.syncToHash?.(hash, { moveFocus })) return true;
    const target = document.getElementById(resolveCaseId(hash));
    if (!target?.matches('#experience article, #earlier, #report-check')) return false;
    const panel = target.matches('details') ? target : target.querySelector('details');
    if (!panel) return false;
    panel.open = true;
    syncRoles();
    if (moveFocus) {
      panel.querySelector?.('summary')?.focus?.();
    }
    target.scrollIntoView();
    return true;
  }
  addListener(window, 'hashchange', () => revealCase(null, { moveFocus: true }));
  addListener(document, 'click', event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return;
    const link = event.target?.closest?.('a[href^="#"]');
    const hash = link?.getAttribute('href')?.slice(1);
    if (hash && hash === location.hash.slice(1)) {
      if (revealCase(hash, { moveFocus: true })) {
        event.preventDefault?.();
      }
    }
  });

  // Preserve old bookmarks without loading studio code on a recruiter visit.
  const route = resolveRoute(params, url.hash);
  if (route.studioRedirect) {
    location.replace('/studio' + url.search + url.hash);
  } else {
    const { dest, expandRoles, openResume } = route;
    if (expandRoles) showRoles(true);
    if (dest) document.getElementById(dest)?.scrollIntoView();
    revealCase();
    if (openResume) openChooser?.();
  }

  const destroy = () => {
    if (controller) {
      controller.abort();
    } else {
      for (const remove of fallbackRemovers) remove();
    }
    fallbackRemovers.length = 0;
    carousel?.destroy?.();
    openChooser?.destroy?.();
    destroyDecisions();
    PORTFOLIO_CLEANUPS.delete(document);
  };

  PORTFOLIO_CLEANUPS.set(document, destroy);

  if (enableFirebase) {
    initFirebase().catch(() => {});
  }

  return { localize, showRoles, revealCase, destroy };
}

if (typeof document !== 'undefined' && typeof window !== 'undefined') {
  initPortfolio();
}
