import { showExamples } from './decisions.js';
import { initChooser } from './resume-chooser.js';
import { initCarousel, updateCarouselLocale } from './carousel.js';
import { initFirebase } from './firebase.js';

const url = new URL(location.href);
const params = url.searchParams;
const primaryNav = document.querySelector('header.mast nav');
const language = document.querySelector('#btn-lang-toggle');
const translations = Array.from(document.querySelectorAll('[data-es]'), node => [node, node.textContent]);

const projectCarousel = document.querySelector('#project-carousel');
initCarousel(projectCarousel);
const openChooser = initChooser();

function localize(lang) {
  const spanish = lang === 'es';
  document.documentElement.lang = spanish ? 'es' : 'en';
  for (const [node, english] of translations) node.textContent = spanish ? node.dataset.es : english;
  if (primaryNav) primaryNav.setAttribute('aria-label', spanish ? 'Principal' : 'Primary');
  showExamples(spanish);
  updateCarouselLocale(projectCarousel, spanish);
  openChooser?.updateLocale?.(spanish);
  language.lang = spanish ? 'en' : 'es';
  language.textContent = spanish ? 'EN' : 'ES';
  language.setAttribute('aria-label', spanish ? 'View in English' : 'Ver en español');
  language.hidden = false;
  document.title = 'Fabián Vélez Vicente | ' + (spanish ? 'Estrategia y operaciones' : 'Strategy & Operations');
}

let preferred;
try { preferred = localStorage.getItem('nov_lang'); } catch { /* Storage is optional. */ }
localize(params.get('lang') || preferred);
language.addEventListener('click', () => {
  const lang = language.lang;
  localize(lang);
  try { localStorage.setItem('nov_lang', lang); } catch { /* Keep working in private mode. */ }
  const current = new URL(location.href);
  current.searchParams.set('lang', lang);
  history.replaceState(null, '', current);
});

const toggleRoles = document.querySelector('#toggle-roles');
const roles = [...document.querySelectorAll('#experience details')];
function syncRoles() {
  toggleRoles.setAttribute('aria-expanded', String(roles.every(panel => panel.open)));
}
function showRoles(open) {
  for (const panel of roles) panel.open = open;
  syncRoles();
}
for (const panel of roles) panel.addEventListener('toggle', syncRoles);
toggleRoles.addEventListener('click', () => showRoles(!roles.every(panel => panel.open)));
toggleRoles.hidden = false;
syncRoles();

// Each role link opens the same case on a fresh visit, including former case IDs.
function revealCase(hashOverride = null) {
  const hash = typeof hashOverride === 'string' ? hashOverride : location.hash.slice(1);
  const oldCases = new Map([['money-group-scale', 'money-group'], ['red-ventures-edx', 'red-ventures']]);
  const target = document.getElementById(oldCases.get(hash) || hash);
  if (!target?.matches('#experience article, #earlier, #report-check')) return;
  const panel = target.matches('details') ? target : target.querySelector('details');
  if (!panel) return;
  panel.open = true;
  target.scrollIntoView();
}
window.addEventListener('hashchange', () => revealCase());
document.addEventListener('click', event => {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return;
  const link = event.target?.closest?.('a[href^="#"]');
  const hash = link?.getAttribute('href')?.slice(1);
  if (hash && hash === location.hash.slice(1)) {
    revealCase(hash);
  }
});

// Preserve old bookmarks without loading studio code on a recruiter visit.
const view = params.get('view') || url.hash.slice(1).replace(/^view-/, '');
const studio = ['ai-lab', 'arcade', 'hud', 'tesla', 'planner', 'intel-feed', 'tailor'];
if (params.get('view') === 'projects' || studio.includes(view) || view.startsWith('project-') ||
    ['arcade', 'hud', 'tesla', 'tailor'].some(key => params.get(key) === '1')) {
  location.replace('/studio' + url.search + url.hash);
} else {
  const aliases = new Map([['core','top'], ['case-studies','experience'], ['dossier','experience'],
    ['hire','experience'], ['projects','work'], ['resume','resume']]);
  const dest = params.get('resume') === '1' ? 'resume' : params.get('hire') === '1' ? 'experience' : aliases.get(view);
  if (view === 'case-studies' || view === 'dossier') showRoles(true);
  if (dest) document.getElementById(dest)?.scrollIntoView();
  revealCase();
  if (params.get('resume') === '1') openChooser();
}

initFirebase().catch(() => {});
