// ─────────────────────────────────────────────────────────────
//  Novu Works — Executive Command Palette (Cmd + K / Quick Action)
//  EN/ES localized via src/i18n.js (`cmdp_*` keys). Search is
//  accent-insensitive and matches both the active language and
//  English keywords, so "hire" and "contratar" both work.
// ─────────────────────────────────────────────────────────────

import { DISCIPLINES, PROFILE } from './data.js';
import { audio } from './audio.js';
import { getLanguage, t, I18N_STRINGS } from './i18n.js';
import { bindDialogLightDismissFallback } from './utils.js';

const DIACRITICS_RE = /[\u0300-\u036f]/g;

/** Lowercases and strips diacritics so "espanol" matches "Español". */
export function normalizeSearchText(value) {
  if (value == null) return '';
  return String(value).normalize('NFD').replace(DIACRITICS_RE, '').toLowerCase().trim();
}

/** Replaces `{token}` placeholders in a translated string. */
function fill(template, vars = {}) {
  return String(template ?? '').replace(/\{(\w+)\}/g, (m, key) => (key in vars ? String(vars[key]) : m));
}

function englishString(key, vars) {
  const en = I18N_STRINGS?.en?.[key];
  return en === undefined ? '' : fill(en, vars);
}

/** True when every whitespace-separated token appears in the command's search haystack. */
export function commandMatchesQuery(cmd, query) {
  const tokens = normalizeSearchText(query).split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;
  const haystack = cmd?.searchText ?? normalizeSearchText(`${cmd?.title ?? ''} ${cmd?.category ?? ''} ${cmd?.shortcut ?? ''}`);
  return tokens.every((token) => haystack.includes(token));
}

const openSubdomain = (host) => () => window.open(`https://${host}?from=novuworks`, '_blank', 'noopener,noreferrer');

/**
 * Static command definitions. Titles/categories are i18n keys resolved at build time
 * so the palette re-renders in place on `novu:language-changed`.
 */
function getCommandDefinitions(options) {
  const toast = (key) => options.showToast && options.showToast(t(key));
  return [
    { id: 'hire', titleKey: 'cmdp_title_hire', categoryKey: 'cmdp_cat_recruiter', shortcut: 'H', action: () => options.onOpenHire && options.onOpenHire() },
    { id: 'whatsapp-chat', titleKey: 'cmdp_title_whatsapp', categoryKey: 'cmdp_cat_direct', shortcut: 'W', action: () => options.onOpenChat && options.onOpenChat() },
    { id: 'projects', titleKey: 'cmdp_title_projects', categoryKey: 'cmdp_cat_shipped', shortcut: '3', action: () => options.onOpenProjects && options.onOpenProjects() },
    { id: 'subdomain-bizpay', titleKey: 'cmdp_title_bizpay', categoryKey: 'cmdp_cat_subdomain', shortcut: 'PAY', action: openSubdomain('bizpay.novu.works') },
    { id: 'subdomain-picta', titleKey: 'cmdp_title_picta', categoryKey: 'cmdp_cat_subdomain', shortcut: 'PIC', action: openSubdomain('picta.novu.works') },
    { id: 'subdomain-nfc', titleKey: 'cmdp_title_nfc', categoryKey: 'cmdp_cat_subdomain', shortcut: 'NFC', action: openSubdomain('nfc.novu.works') },
    { id: 'subdomain-hackea', titleKey: 'cmdp_title_hackea', categoryKey: 'cmdp_cat_subdomain', shortcut: 'HAC', action: openSubdomain('hackea.novu.works') },
    { id: 'subdomain-jobhelper', titleKey: 'cmdp_title_jobhelper', categoryKey: 'cmdp_cat_subdomain', shortcut: 'JOB', action: openSubdomain('jobhelper.novu.works') },
    { id: 'planner', titleKey: 'cmdp_title_planner', categoryKey: 'cmdp_cat_productivity', shortcut: 'P', action: () => options.onOpenPlanner && options.onOpenPlanner() },
    { id: 'feed', titleKey: 'cmdp_title_feed', categoryKey: 'cmdp_cat_leadership', shortcut: 'F', action: () => options.onOpenFeed && options.onOpenFeed() },
    { id: 'tailor-survey', titleKey: 'cmdp_title_survey', categoryKey: 'cmdp_cat_personalization', shortcut: 'O', action: () => options.onOpenSurvey && options.onOpenSurvey() },
    { id: 'tools-suite', titleKey: 'cmdp_title_tools_suite', categoryKey: 'cmdp_cat_tools', shortcut: 'U', action: () => options.onOpenTools && options.onOpenTools('capi-builder') },
    { id: 'tools-capi', titleKey: 'cmdp_title_tools_capi', categoryKey: 'cmdp_cat_tools', shortcut: 'UTM', action: () => options.onOpenTools && options.onOpenTools('capi-builder') },
    { id: 'tools-roas', titleKey: 'cmdp_title_tools_roas', categoryKey: 'cmdp_cat_tools', shortcut: 'SIM', action: () => options.onOpenTools && options.onOpenTools('roas-calc') },
    { id: 'tools-ats', titleKey: 'cmdp_title_tools_ats', categoryKey: 'cmdp_cat_tools', shortcut: 'ATS', action: () => options.onOpenTools && options.onOpenTools('ats-export') },
    { id: 'tools-telemetry', titleKey: 'cmdp_title_tools_telemetry', categoryKey: 'cmdp_cat_tools', shortcut: 'LAT', action: () => options.onOpenTools && options.onOpenTools('edge-telemetry') },
    { id: 'lens-growth', titleKey: 'cmdp_title_lens_growth', categoryKey: 'cmdp_cat_personalization', shortcut: '1', action: () => options.onSelectLens && options.onSelectLens('revops_analytics') },
    { id: 'lens-ai', titleKey: 'cmdp_title_lens_ai', categoryKey: 'cmdp_cat_personalization', shortcut: '2', action: () => options.onSelectLens && options.onSelectLens('ai_engineering') },
    { id: 'lens-data', titleKey: 'cmdp_title_lens_data', categoryKey: 'cmdp_cat_personalization', shortcut: '3', action: () => options.onSelectLens && options.onSelectLens('data_governance') },
    { id: 'lens-leadership', titleKey: 'cmdp_title_lens_leadership', categoryKey: 'cmdp_cat_personalization', shortcut: '4', action: () => options.onSelectLens && options.onSelectLens('tech_ops') },
    { id: 'lens-master', titleKey: 'cmdp_title_lens_master', categoryKey: 'cmdp_cat_personalization', shortcut: '0', action: () => options.onSelectLens && options.onSelectLens('master') },
    { id: 'arcade', titleKey: 'cmdp_title_arcade', categoryKey: 'cmdp_cat_easter_egg', shortcut: 'G', action: () => options.onOpenArcade && options.onOpenArcade() },
    { id: 'lang-es', titleKey: 'cmdp_title_lang_es', categoryKey: 'cmdp_cat_language', shortcut: 'ES', action: () => options.onSwitchLanguage && options.onSwitchLanguage('es') },
    { id: 'lang-en', titleKey: 'cmdp_title_lang_en', categoryKey: 'cmdp_cat_language', shortcut: 'EN', action: () => options.onSwitchLanguage && options.onSwitchLanguage('en') },
    { id: 'theme-toggle', titleKey: 'cmdp_title_theme_toggle', categoryKey: 'cmdp_cat_appearance', shortcut: 'D', action: () => options.onToggleTheme && options.onToggleTheme() },
    { id: 'theme-light', titleKey: 'cmdp_title_theme_light', categoryKey: 'cmdp_cat_appearance', shortcut: 'L', action: () => options.onSetTheme && options.onSetTheme('light') },
    { id: 'theme-dark', titleKey: 'cmdp_title_theme_dark', categoryKey: 'cmdp_cat_appearance', shortcut: 'K', action: () => options.onSetTheme && options.onSetTheme('dark') },
    { id: 'theme-system', titleKey: 'cmdp_title_theme_system', categoryKey: 'cmdp_cat_appearance', shortcut: 'S', action: () => options.onSetTheme && options.onSetTheme('system') },
    { id: 'tesla', titleKey: 'cmdp_title_tesla', categoryKey: 'cmdp_cat_telemetry', shortcut: 'T', action: () => options.onToggleTesla && options.onToggleTesla() },
    { id: 'visualizer', titleKey: 'cmdp_title_visualizer', categoryKey: 'cmdp_cat_graphics', shortcut: 'Z', action: () => options.onToggleVisualizer && options.onToggleVisualizer() },
    { id: 'morph', titleKey: 'cmdp_title_morph', categoryKey: 'cmdp_cat_graphics', shortcut: 'M', action: () => options.onCycleMorph && options.onCycleMorph() },
    {
      id: 'audio', titleKey: 'cmdp_title_audio', categoryKey: 'cmdp_cat_audio', shortcut: 'A',
      action: () => toast(audio.toggleAmbient() ? 'cmdp_toast_ambient_on' : 'cmdp_toast_ambient_off'),
    },
    {
      id: 'mute', titleKey: 'cmdp_title_mute', categoryKey: 'cmdp_cat_audio', shortcut: 'U',
      action: () => toast(audio.toggleMute() ? 'cmdp_toast_muted' : 'cmdp_toast_unmuted'),
    },
    {
      id: 'coqui', titleKey: 'cmdp_title_coqui', categoryKey: 'cmdp_cat_culture', shortcut: 'PR',
      action: () => {
        audio.coqui();
        toast('cmdp_toast_coqui');
      },
    },
    {
      id: 'contact', titleKey: 'cmdp_title_contact', categoryKey: 'cmdp_cat_contact', shortcut: 'C',
      vars: () => ({ email: PROFILE.emails.primary }),
      action: () => {
        const subject = encodeURIComponent(t('cmdp_mail_subject', "Executive Inquiry - Let's Chat"));
        window.location.href = `mailto:${PROFILE.emails.primary}?subject=${subject}`;
      },
    },
  ];
}

/**
 * Resolves command definitions + disciplines into display-ready commands for the active language.
 * Exported for regression tests.
 */
export function buildPaletteCommands(options = {}) {
  const resolved = getCommandDefinitions(options).map(({ titleKey, categoryKey, vars, ...rest }) => {
    const v = typeof vars === 'function' ? vars() : {};
    const title = fill(t(titleKey), v);
    const category = t(categoryKey);
    const searchText = normalizeSearchText(
      [title, category, englishString(titleKey, v), englishString(categoryKey), rest.shortcut, rest.id].join(' ')
    );
    return { ...rest, title, category, searchText };
  });

  // Append the 8 disciplines (DISCIPLINES is localized in place by updateProfileDataForLanguage)
  const discCategory = t('cmdp_cat_disciplines');
  const discEnCategory = englishString('cmdp_cat_disciplines');
  for (const d of DISCIPLINES) {
    const title = `${d.number} · ${d.title} — ${d.subtitle}`;
    resolved.push({
      id: `disc-${d.id}`,
      title,
      category: discCategory,
      shortcut: d.number,
      searchText: normalizeSearchText(`${title} ${discCategory} ${discEnCategory} ${d.number} ${d.id}`),
      action: () => options.onSelectDiscipline && options.onSelectDiscipline(d),
    });
  }
  return resolved;
}

export class CommandPalette {
  constructor(options = {}) {
    this.options = options;
    this.isOpen = false;
    this.selectedIndex = 0;
    this.query = '';
    this._announceTimer = null;
    this._lastPointer = { x: null, y: null };
    this._abortController = typeof AbortController === 'function' ? new AbortController() : null;
    this._destroyed = false;

    this.commands = buildPaletteCommands(options);
    this._builtLang = getLanguage();

    this.filteredCommands = [...this.commands];
    this.render();
    this.bindEvents();
  }

  get listenerOptions() {
    return this._abortController ? { signal: this._abortController.signal } : undefined;
  }

  escapeHtml(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  render() {
    let modal = document.getElementById('command-palette-modal');
    if (!modal) {
      modal = document.createElement('dialog');
      modal.id = 'command-palette-modal';
      modal.className = 'cmd-palette-backdrop';
      modal.setAttribute('closedby', 'any');
      modal.innerHTML = `
        <div class="cmd-palette-window glass-panel">
          <div class="cmd-input-bar">
            <svg class="cmd-search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            <input
              type="text"
              id="cmd-input"
              role="combobox"
              aria-expanded="false"
              aria-controls="cmd-results-list"
              aria-autocomplete="list"
              autocomplete="off"
              spellcheck="false"
              autofocus
            />
            <button type="button" class="cmd-esc-badge" id="cmd-close-btn">
              <kbd>ESC</kbd>
            </button>
          </div>
          <div class="cmd-results" id="cmd-results-list" role="listbox"></div>
          <div id="cmd-live-status" class="sr-only" role="status" aria-live="polite" aria-atomic="true"></div>
          <div class="cmd-footer">
            <span><kbd>↑</kbd><kbd>↓</kbd> <span data-cmdp-footer="navigate"></span></span>
            <span><kbd>↵</kbd> <span data-cmdp-footer="execute"></span></span>
            <span><kbd>ESC</kbd> <span data-cmdp-footer="dismiss"></span></span>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
    }
    this.modal = modal;
    this.input = modal.querySelector('#cmd-input');
    this.closeBtn = modal.querySelector('#cmd-close-btn');
    this.resultsList = modal.querySelector('#cmd-results-list');
    this.liveStatus = modal.querySelector('#cmd-live-status');
    this.applyChromeTranslations();
  }

  /** Localizes the dialog chrome (labels, placeholder, footer hints). */
  applyChromeTranslations() {
    if (!this.modal) return;
    this.modal.setAttribute('aria-label', t('cmdp_dialog_aria'));
    this.input?.setAttribute('placeholder', t('cmdp_input_placeholder'));
    this.input?.setAttribute('aria-label', t('cmdp_input_aria'));
    this.closeBtn?.setAttribute('aria-label', t('cmdp_close_aria'));
    this.resultsList?.setAttribute('aria-label', t('cmdp_results_aria'));
    this.modal.querySelectorAll('[data-cmdp-footer]').forEach((el) => {
      el.textContent = t(`cmdp_footer_${el.dataset.cmdpFooter}`);
    });
  }

  /** Rebuilds commands for the active language, preserving query and highlighted command. */
  refreshForLanguage() {
    if (this._destroyed) return;
    const activeId = this.filteredCommands[this.selectedIndex]?.id;
    this.commands = buildPaletteCommands(this.options);
    this._builtLang = getLanguage();
    this.applyChromeTranslations();
    this.filter({ announce: false, preserveId: activeId });
  }

  destroy() {
    this._destroyed = true;
    this.clearLiveAnnouncement();
    this._abortController?.abort();
    this._abortController = null;
  }

  bindEvents() {
    // Global Cmd+K / Ctrl+K toggle (native <dialog> handles Escape)
    const opts = this.listenerOptions;
    window.addEventListener('keydown', (e) => {
      if (e.isComposing || e.defaultPrevented) return;
      if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key?.toLowerCase() === 'k') {
        e.preventDefault();
        if (!e.repeat) this.toggle();
      }
    }, opts);

    window.addEventListener('novu:language-changed', () => this.refreshForLanguage(), opts);

    // Scope listbox keyboard navigation to the combobox input so buttons inside the dialog keep native Enter behavior
    this.input.addEventListener('keydown', (e) => {
      if (!this.isOpen || e.isComposing) return;
      const count = this.filteredCommands.length;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (count === 0) return;
        this.setSelectedIndex((this.selectedIndex + 1) % count, { scroll: true });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (count === 0) return;
        this.setSelectedIndex((this.selectedIndex - 1 + count) % count, { scroll: true });
      } else if (e.key === 'PageDown') {
        e.preventDefault();
        if (count === 0) return;
        this.setSelectedIndex(Math.min(count - 1, this.selectedIndex + 5), { scroll: true });
      } else if (e.key === 'PageUp') {
        e.preventDefault();
        if (count === 0) return;
        this.setSelectedIndex(Math.max(0, this.selectedIndex - 5), { scroll: true });
      } else if (e.key === 'Enter') {
        e.preventDefault();
        this.executeSelected();
      }
    }, opts);

    this.closeBtn?.addEventListener('click', () => this.close(), opts);

    // Delegated click & pointer tracking on listbox results
    this.resultsList.addEventListener('click', (e) => {
      const item = e.target.closest('.cmd-item[data-index]');
      if (!item) return;
      const idx = parseInt(item.dataset.index, 10);
      if (Number.isNaN(idx)) return;
      this.selectedIndex = idx;
      this.executeSelected();
    }, opts);

    this.resultsList.addEventListener('pointermove', (e) => {
      if (e.clientX === this._lastPointer.x && e.clientY === this._lastPointer.y) return;
      this._lastPointer.x = e.clientX;
      this._lastPointer.y = e.clientY;
      const item = e.target.closest('.cmd-item[data-index]');
      if (!item) return;
      const idx = parseInt(item.dataset.index, 10);
      if (!Number.isNaN(idx) && idx !== this.selectedIndex) {
        this.setSelectedIndex(idx, { scroll: false });
      }
    }, opts);

    // Input filter
    this.input.addEventListener('input', (e) => {
      this.query = normalizeSearchText(e.target.value);
      this.filter({ announce: true });
    }, opts);

    // Sync state on native <dialog> close (Escape or light-dismiss)
    this.modal.addEventListener('close', () => {
      // Native close events can arrive after a second shortcut already reopened the dialog.
      if (this.modal.open) return;
      this.clearLiveAnnouncement();
      this.input?.setAttribute('aria-expanded', 'false');
      this.input?.removeAttribute('aria-activedescendant');
      if (this.isOpen) {
        this.isOpen = false;
        this.modal.classList.remove('visible');
        audio.click(800);
      }
    }, opts);

    // Outside-rect fallback for browsers without native closedby="any"
    bindDialogLightDismissFallback(this.modal, () => this.close());
  }

  filter({ announce = false, preserveId = null } = {}) {
    this.filteredCommands = this.commands.filter((cmd) => commandMatchesQuery(cmd, this.query));
    const keptIndex = preserveId ? this.filteredCommands.findIndex((cmd) => cmd.id === preserveId) : -1;
    this.selectedIndex = keptIndex >= 0 ? keptIndex : 0;
    this.renderList();
    if (announce) {
      this.announceResults();
    }
  }

  clearLiveAnnouncement() {
    if (this._announceTimer) {
      clearTimeout(this._announceTimer);
      this._announceTimer = null;
    }
    if (this.liveStatus) {
      this.liveStatus.textContent = '';
    }
  }

  announceResults() {
    clearTimeout(this._announceTimer);
    this._announceTimer = setTimeout(() => {
      this._announceTimer = null;
      if (!this.isOpen || !this.liveStatus) return;
      const count = this.filteredCommands.length;
      if (count === 0) {
        this.liveStatus.textContent = t('cmdp_empty');
      } else if (count === 1) {
        this.liveStatus.textContent = t('cmdp_count_one');
      } else {
        this.liveStatus.textContent = fill(t('cmdp_count_many'), { count });
      }
    }, 200);
  }

  renderList() {
    if (this.filteredCommands.length === 0) {
      this.resultsList.innerHTML = `<div class="cmd-empty" role="presentation">${this.escapeHtml(t('cmdp_empty'))}</div>`;
      this.input?.removeAttribute('aria-activedescendant');
      return;
    }

    this.resultsList.innerHTML = this.filteredCommands
      .map((cmd, i) => {
        const isActive = i === this.selectedIndex;
        return `
        <div class="cmd-item ${isActive ? 'active' : ''}" id="cmd-opt-${this.escapeHtml(cmd.id)}" role="option" aria-selected="${isActive ? 'true' : 'false'}" data-index="${i}">
          <div class="cmd-item-left">
            <span class="cmd-category-tag">${this.escapeHtml(cmd.category)}</span>
            <span class="cmd-item-title">${this.escapeHtml(cmd.title)}</span>
          </div>
          ${cmd.shortcut ? `<kbd class="cmd-shortcut">${this.escapeHtml(cmd.shortcut)}</kbd>` : ''}
        </div>
      `;
      })
      .join('');

    this.updateActiveOption({ scroll: true });
  }

  setSelectedIndex(index, options = { scroll: true }) {
    const count = this.filteredCommands.length;
    if (count === 0) {
      this.selectedIndex = 0;
      this.input?.removeAttribute('aria-activedescendant');
      return;
    }
    const clamped = Math.max(0, Math.min(index, count - 1));
    this.selectedIndex = clamped;
    this.updateActiveOption(options);
  }

  updateActiveOption({ scroll = true } = {}) {
    this.resultsList.querySelectorAll('.cmd-item.active, .cmd-item[aria-selected="true"]').forEach((el) => {
      el.classList.remove('active');
      el.setAttribute('aria-selected', 'false');
    });

    const activeEl = this.resultsList.querySelector(`.cmd-item[data-index="${this.selectedIndex}"]`);
    if (activeEl) {
      activeEl.classList.add('active');
      activeEl.setAttribute('aria-selected', 'true');
      this.input?.setAttribute('aria-activedescendant', activeEl.id);
      if (scroll) {
        activeEl.scrollIntoView({ block: 'nearest' });
      }
    } else {
      this.input?.removeAttribute('aria-activedescendant');
    }
  }

  executeSelected() {
    const cmd = this.filteredCommands[this.selectedIndex];
    if (cmd && cmd.action) {
      audio.confirm();
      this.close();
      cmd.action();
    }
  }

  open() {
    if (!this.modal || this._destroyed) return;
    this.clearLiveAnnouncement();
    if (this._builtLang !== getLanguage()) {
      this.commands = buildPaletteCommands(this.options);
      this._builtLang = getLanguage();
      this.applyChromeTranslations();
    }
    this._lastPointer = { x: null, y: null };
    this.isOpen = true;
    this.input.value = '';
    this.query = '';
    this.input.setAttribute('aria-expanded', 'true');
    this.filter({ announce: false });
    if (typeof this.modal.showModal === 'function') {
      try {
        if (!this.modal.open) this.modal.showModal();
      } catch (_) {
        this.modal.setAttribute('open', '');
      }
    } else {
      this.modal.setAttribute('open', '');
    }
    this.modal.classList.add('visible');
    audio.click(1400);
    if (document.activeElement !== this.input) {
      this.input.focus();
    }
  }

  close() {
    if (!this.modal || !this.isOpen) return;
    this.clearLiveAnnouncement();
    this.input?.setAttribute('aria-expanded', 'false');
    this.input?.removeAttribute('aria-activedescendant');
    this.isOpen = false;
    this.modal.classList.remove('visible');
    if (typeof this.modal.close === 'function') {
      try {
        if (this.modal.open) this.modal.close();
      } catch (_) {
        this.modal.removeAttribute('open');
      }
    } else {
      this.modal.removeAttribute('open');
    }
    audio.click(800);
  }

  toggle() {
    if (this.isOpen) this.close();
    else this.open();
  }
}
