import { postcard } from './postcard.js';
import { logCandidateEvent } from './firebase.js';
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
  if (!dialog.showModal) return () => {};
  const general = document.querySelector('.download');
  const form = id('preferences');
  const save = id('save-pdf');
  const skip = id('skip-survey');
  skip.href = general.href;
  skip.download = general.download;

  function select() {
    const role = Number(form.elements.roles.value);
    const sector = Number(form.elements.sectors.value);
    const lang = Number(isSpanish());
    const title = [role && roles[role][lang], sector && sectors[sector][lang]].filter(Boolean).join(' · ');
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
    const es = isSpanish();
    const lang = Number(es);
    const { story, question } = postcard(role, sector, es);
    id('personal').textContent = story;
    id('prompt').textContent = question;
    const subject = [es ? 'Coordinemos una llamada' : 'Scheduling a conversation', role && roles[role][lang], sector && sectors[sector][lang]].filter(Boolean).join(' · ');
    const body = es ? 'Hola Fabián,\n\nVi tu portafolio y me gustaría coordinar una llamada. ¿Qué disponibilidad tienes esta semana?\n\n' :
      'Hi Fabián,\n\nI saw your portfolio and would like to schedule a conversation. What times work for you this week?\n\n';
    id('schedule').href = 'mailto:fabianvvicente1@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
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
