import { initFirebase, logCandidateEvent } from './firebase.js';

const url = new URL(location.href);
const params = url.searchParams;
const language = document.querySelector('#btn-lang-toggle');
const translations = Array.from(document.querySelectorAll('[data-es]'), node => [node, node.textContent]);

function localize(lang) {
  const spanish = lang === 'es';
  document.documentElement.lang = spanish ? 'es' : 'en';
  for (const [node, english] of translations) node.textContent = spanish ? node.dataset.es : english;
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

// Preserve old bookmarks without loading studio code on a recruiter visit.
const view = params.get('view') || url.hash.slice(1).replace(/^view-/, '');
const studio = ['ai-lab', 'arcade', 'hud', 'tesla', 'planner', 'intel-feed', 'tailor'];
if (params.get('view') === 'projects' || studio.includes(view) || view.startsWith('project-') ||
    ['arcade', 'hud', 'tesla', 'tailor'].some(key => params.get(key) === '1')) {
  location.replace('/studio' + url.search + url.hash);
} else {
  const aliases = new Map([['core','top'], ['case-studies','work'], ['dossier','experience'],
    ['hire','experience'], ['projects','work'], ['resume','resume']]);
  const dest = params.get('resume') === '1' ? 'resume' : params.get('hire') === '1' ? 'experience' : aliases.get(view);
  if (dest) document.getElementById(dest).scrollIntoView();
}

initFirebase().catch(() => {});
document.addEventListener('click', event => {
  const a = event.target.closest('a[download]');
  if (a) logCandidateEvent('resume_download', { file: a.download, language: document.documentElement.lang });
});
