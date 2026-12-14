import { postcard } from './postcard.js';
import { logCandidateEvent } from './firebase.js';
import { bindDialogLightDismissFallback } from './utils.js';
import './resume-chooser.css';

// Array positions correspond to the role and sector IDs in scripts/resume-options.cjs.
const roles = [
  ['Any', 'Todos'], ['Strategy & operations', 'Estrategia y operaciones'],
  ['Analytics', 'Analítica'], ['Marketing', 'Marketing'], ['Product', 'Producto'],
  ['AI & automation', 'IA y automatización']
];
const sectors = [
  ['Any', 'Todas'], ['Financial services', 'Servicios financieros'],
  ['Education', 'Educación'], ['Technology', 'Tecnología'],
  ['Advertising & media', 'Publicidad y medios'], ['Nonprofit & civic tech', 'ONG y tecnología cívica']
];
const id = key => document.getElementById(key);
const isSpanish = () => document.documentElement.lang === 'es';

function choices(group, options, selected) {
  id(group).replaceChildren(...options.flatMap((text, index) => {
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = group;
    input.value = String(index);
    input.id = group + index;
    input.checked = index === selected;
    const label = document.createElement('label');
    label.htmlFor = input.id;
    label.textContent = text[Number(isSpanish())];
    return [input, label];
  }));
}

export function initChooser() {
  const dialog = id('resume-dialog');
  if (!dialog?.showModal) return () => {};
  bindDialogLightDismissFallback(dialog);
  dialog.addEventListener('close', () => {
    dialog.returnValue = '';
  });
  const general = document.querySelector('.download');
  const form = id('preferences');
  const save = id('save-pdf');
  const skip = id('skip-survey');
  skip.href = general.href;
  skip.download = general.download;

  function focusLabel(role, sector) {
    const lang = Number(isSpanish());
    return [role && roles[role][lang], sector && sectors[sector][lang]].filter(Boolean).join(' · ');
  }

  function select() {
    const role = Number(form.elements.roles.value);
    const sector = Number(form.elements.sectors.value);
    const lang = Number(isSpanish());
    const title = focusLabel(role, sector);
    id('match').textContent = title || (lang ? 'Résumé general' : 'General résumé');
    save.href = title ? '/assets/resumes/tailored/' + role + '-' + sector + '.pdf' : general.href;
    save.download = title ? 'Fabian_Velez_Vicente_' + [role && roles[role][0], sector && sectors[sector][0]].filter(Boolean).join('_').replace(/[^A-Za-z]+/g, '_') + '.pdf' : general.download;
    id('preview-pdf').href = save.href;
    return [role, sector];
  }

  function show(note) {
    const heading = note ? id('thanks') : id('chooser-title');
    id('postcard').hidden = !note;
    id('chooser').hidden = note;
    dialog.setAttribute('aria-labelledby', heading.id);
    if (!dialog.open) dialog.showModal();
    heading.focus({ preventScroll:true });
    dialog.scrollTop = 0;
  }

  function open(role = 0, sector = 0) {
    choices('roles', roles, role);
    choices('sectors', sectors, sector);
    select();
    show(false);
  }

  function thank(link, role, sector) {
    const note = postcard(role, sector, isSpanish(), focusLabel(role, sector));
    id('personal').textContent = note.story;
    id('example').href = note.example;
    id('schedule').href = note.schedule;
    id('retry-pdf').href = link.href;
    id('retry-pdf').download = link.download;
    // The browser owns the transfer. The card acknowledges the visit, not a successful save.
    show(true);
    logCandidateEvent('resume_download', { language: document.documentElement.lang });
  }

  const plainClick = event => !event.defaultPrevented && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey && !event.button;
  document.querySelectorAll('[data-chooser]').forEach(trigger => {
    trigger.hidden = false;
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.addEventListener('click', event => {
      if (!plainClick(event)) return;
      event.preventDefault();
      open();
    });
  });
  form.addEventListener('change', select);
  id('dismiss').addEventListener('click', () => dialog.close());
  id('choose-again').addEventListener('click', () => show(false));
  save.addEventListener('click', event => {
    if (plainClick(event)) thank(save, ...select());
  });
  skip.addEventListener('click', event => {
    if (plainClick(event)) thank(skip, 0, 0);
  });
  // Keep the three established shortcuts as direct downloads.
  document.querySelectorAll('.resume-links a').forEach((link, i) => {
    link.addEventListener('click', event => {
      if (!plainClick(event)) return;
      const role = i + 1;
      choices('roles', roles, role);
      choices('sectors', sectors, 0);
      select();
      thank(link, role, 0);
    });
  });
  return open;
}
