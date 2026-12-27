import { postcard } from './postcard.js';
import { logCandidateEvent } from './firebase.js';
import { bindDialogLightDismissFallback } from './utils.js';
import './resume-chooser.css';

// Array positions correspond to the role and sector IDs in scripts/resume-options.cjs.
export const RESUME_ROLES = [
  ['Any', 'Todos'], ['Strategy & operations', 'Estrategia y operaciones'],
  ['Analytics', 'Analítica'], ['Marketing', 'Marketing'], ['Product', 'Producto'],
  ['AI & automation', 'IA y automatización']
];
export const RESUME_SECTORS = [
  ['Any', 'Todas'], ['Financial services', 'Servicios financieros'],
  ['Education', 'Educación'], ['Technology', 'Tecnología'],
  ['Advertising & media', 'Publicidad y medios'], ['Nonprofit & civic tech', 'ONG y tecnología cívica']
];

const CHOOSER_CLEANUPS = new WeakMap();
const id = key => (typeof document === 'undefined' ? null : document.getElementById(key));
const isSpanish = () => typeof document !== 'undefined' && document.documentElement?.lang === 'es';

/** Clamps a role or sector index to valid option bounds. */
export function clampSelectionIndex(value, length) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || length <= 0) return 0;
  return Math.max(0, Math.min(length - 1, Math.round(parsed)));
}

/** Computes localized display copy and download metadata for a chooser selection. */
export function buildResumeSelection(roleIndex, sectorIndex, spanish = false, general = { href: '', download: '' }) {
  const role = clampSelectionIndex(roleIndex, RESUME_ROLES.length);
  const sector = clampSelectionIndex(sectorIndex, RESUME_SECTORS.length);
  const lang = Number(Boolean(spanish));
  const focusLabel = [role && RESUME_ROLES[role][lang], sector && RESUME_SECTORS[sector][lang]].filter(Boolean).join(' · ');
  const matchLabel = focusLabel || (lang ? 'Résumé general' : 'General résumé');
  const href = focusLabel ? '/assets/resumes/tailored/' + role + '-' + sector + '.pdf' : (general?.href || '');
  const download = focusLabel
    ? 'Fabian_Velez_Vicente_' + [role && RESUME_ROLES[role][0], sector && RESUME_SECTORS[sector][0]].filter(Boolean).join('_').replace(/[^A-Za-z]+/g, '_') + '.pdf'
    : (general?.download || '');
  return { role, sector, focusLabel, matchLabel, href, download };
}

function noopChooser() {
  const noop = () => {};
  noop.updateLocale = () => {};
  noop.destroy = () => {};
  return noop;
}

function choices(group, options, selected, spanish = isSpanish()) {
  const container = id(group);
  if (!container) return;
  const activeEl = typeof document !== 'undefined' ? document.activeElement : null;
  const activeId = typeof activeEl?.id === 'string' ? activeEl.id : '';
  const shouldRestoreFocus = Boolean(
    activeId &&
    activeId.startsWith(group) &&
    (!container.contains || container.contains(activeEl))
  );
  const lang = Number(Boolean(spanish));
  let focusTarget = null;
  container.replaceChildren(...options.flatMap((text, index) => {
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = group;
    input.value = String(index);
    input.id = group + index;
    input.checked = index === selected;
    if (shouldRestoreFocus && input.id === activeId) focusTarget = input;
    const label = document.createElement('label');
    label.htmlFor = input.id;
    label.textContent = text[lang];
    return [input, label];
  }));
  focusTarget?.focus?.();
}

/** Idempotently initializes the resume chooser dialog with teardown and locale sync. */
export function initChooser({ onOpen = null } = {}) {
  if (typeof document === 'undefined') return noopChooser();
  const dialog = id('resume-dialog');
  const general = document.querySelector('.download');
  const form = id('preferences');
  const save = id('save-pdf');
  const skip = id('skip-survey');
  if (!dialog?.showModal || !general || !form || !save || !skip) return noopChooser();

  CHOOSER_CLEANUPS.get(dialog)?.();

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const fallbackRemovers = [];
  const addListener = (target, type, handler, options) => {
    if (!target) return;
    if (controller) {
      target.addEventListener(type, handler, { ...(options || {}), signal: controller.signal });
      return;
    }
    target.addEventListener(type, handler, options);
    fallbackRemovers.push(() => target.removeEventListener?.(type, handler, options));
  };

  let currentRole = 0;
  let currentSector = 0;
  let showingPostcard = false;
  let hasRenderedChoices = false;
  let chooserLocaleEs = null;
  let chooserDirty = false;
  let postcardRole = 0;
  let postcardSector = 0;

  const unbindLightDismiss = bindDialogLightDismissFallback(dialog);
  addListener(dialog, 'close', () => {
    dialog.returnValue = '';
    showingPostcard = false;
  });

  skip.href = general.href;
  skip.download = general.download;

  function select(spanishOverride = isSpanish()) {
    const rawRole = form.elements?.roles?.value ?? form.querySelector?.('input[name="roles"]:checked')?.value ?? currentRole;
    const rawSector = form.elements?.sectors?.value ?? form.querySelector?.('input[name="sectors"]:checked')?.value ?? currentSector;
    const selection = buildResumeSelection(rawRole, rawSector, spanishOverride, general);
    currentRole = selection.role;
    currentSector = selection.sector;
    const match = id('match');
    if (match && match.textContent !== selection.matchLabel) match.textContent = selection.matchLabel;
    save.href = selection.href;
    save.download = selection.download;
    const preview = id('preview-pdf');
    if (preview) preview.href = save.href;
    return [selection.role, selection.sector];
  }

  function syncChooserView(spanishOverride = isSpanish()) {
    const useEs = Boolean(spanishOverride);
    choices('roles', RESUME_ROLES, currentRole, useEs);
    choices('sectors', RESUME_SECTORS, currentSector, useEs);
    hasRenderedChoices = true;
    chooserLocaleEs = useEs;
    chooserDirty = false;
    select(useEs);
  }

  function show(note) {
    showingPostcard = Boolean(note);
    const heading = id(showingPostcard ? 'thanks' : 'chooser-title');
    const postcardEl = id('postcard');
    const chooserEl = id('chooser');
    if (postcardEl) postcardEl.hidden = !showingPostcard;
    if (chooserEl) chooserEl.hidden = showingPostcard;
    if (!showingPostcard && (!hasRenderedChoices || chooserDirty || chooserLocaleEs !== isSpanish())) {
      syncChooserView(isSpanish());
    }
    if (heading) dialog.setAttribute('aria-labelledby', heading.id);
    if (!dialog.open) {
      if (typeof onOpen === 'function') onOpen();
      dialog.showModal();
    }
    heading?.focus?.({ preventScroll: true });
    dialog.scrollTop = 0;
  }

  function renderPostcard(role, sector, spanishOverride = isSpanish()) {
    const useEs = Boolean(spanishOverride);
    const { focusLabel } = buildResumeSelection(role, sector, useEs, general);
    const note = postcard(role, sector, useEs, focusLabel);
    const personal = id('personal');
    const example = id('example');
    const schedule = id('schedule');
    if (personal) personal.textContent = note.story;
    if (example) example.href = note.example;
    if (schedule) schedule.href = note.schedule;
  }

  function open(role = 0, sector = 0) {
    currentRole = clampSelectionIndex(role, RESUME_ROLES.length);
    currentSector = clampSelectionIndex(sector, RESUME_SECTORS.length);
    chooserDirty = true;
    show(false);
  }

  function thank(link, role, sector) {
    postcardRole = clampSelectionIndex(role, RESUME_ROLES.length);
    postcardSector = clampSelectionIndex(sector, RESUME_SECTORS.length);
    renderPostcard(postcardRole, postcardSector, isSpanish());
    const retry = id('retry-pdf');
    if (retry) {
      retry.href = link.href;
      retry.download = link.download;
    }
    // The browser owns the transfer. The card acknowledges the visit, not a successful save.
    show(true);
    logCandidateEvent('resume_download', { language: document.documentElement?.lang || 'en' });
  }

  const plainClick = event => !event.defaultPrevented && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey && !event.button;
  document.querySelectorAll('[data-chooser]').forEach(trigger => {
    trigger.hidden = false;
    trigger.setAttribute('aria-haspopup', 'dialog');
    addListener(trigger, 'click', event => {
      if (!plainClick(event)) return;
      event.preventDefault();
      open();
    });
  });
  addListener(form, 'change', () => select());
  addListener(id('dismiss'), 'click', () => dialog.close());
  addListener(id('choose-again'), 'click', () => show(false));
  addListener(save, 'click', event => {
    if (plainClick(event)) thank(save, ...select());
  });
  addListener(skip, 'click', event => {
    if (plainClick(event)) thank(skip, 0, 0);
  });
  // Keep the three established shortcuts as direct downloads.
  document.querySelectorAll('.resume-links a').forEach((link, i) => {
    addListener(link, 'click', event => {
      if (!plainClick(event)) return;
      const role = i + 1;
      currentRole = role;
      currentSector = 0;
      chooserDirty = true;
      thank(link, role, 0);
    });
  });

  open.updateLocale = (spanishOverride = isSpanish()) => {
    if (!dialog.open) return;
    const useEs = Boolean(spanishOverride);
    if (showingPostcard) {
      chooserDirty = true;
      renderPostcard(postcardRole, postcardSector, useEs);
      return;
    }
    if (hasRenderedChoices) {
      syncChooserView(useEs);
    }
  };

  open.destroy = () => {
    if (controller) {
      controller.abort();
    } else {
      for (const remove of fallbackRemovers) remove();
    }
    fallbackRemovers.length = 0;
    showingPostcard = false;
    chooserDirty = false;
    chooserLocaleEs = null;
    unbindLightDismiss?.();
    CHOOSER_CLEANUPS.delete(dialog);
  };

  CHOOSER_CLEANUPS.set(dialog, open.destroy);
  return open;
}
