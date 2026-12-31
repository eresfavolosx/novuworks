// ─────────────────────────────────────────────────────────────
//  Novu Works — Executive WhatsApp & Direct Communications Suite
//  100% Client-Side, Zero-Third-Party, Air-Tight Security Protocol
//  Provides dual-channel access: Instant WhatsApp Live Chat and
//  Direct Executive Email with topic templates, 1-click clipboard copy,
//  Gmail Web integration, telephone/SMS, and LinkedIn routing.
// ─────────────────────────────────────────────────────────────

import './executive-chat.css';
import { audio } from './audio.js';
import { logCandidateEvent } from './firebase.js';
import { I18N_STRINGS, getLanguage, t } from './i18n.js';
import { bindDialogLightDismissFallback, copyTextToClipboard, isLiveRegionBlocked } from './utils.js';

export const WHATSAPP_PHONE = '13478158054';
export const DISPLAY_PHONE = '+1 (347) 815-8054';
export const PRIMARY_EMAIL = 'fabianvvicente1@gmail.com';
export const LINKEDIN_URL = 'https://linkedin.com/in/fabian-velez-vicente';

const CHAT_CLEANUPS = new WeakMap();

export const CHAT_STARTERS = {
  en: [
    {
      id: 'recruiting',
      icon: '✨',
      label: 'Creative, Experiments / Maker Role',
      desc: 'Discuss a Creative Technologist, Frontier Prototyping, or AI role',
      text: "Hi Fabián, I explored your interactive prototypes on novu.works and would love to discuss a Creative Technologist / Frontier Experiments role with our team.",
    },
    {
      id: 'advisory',
      icon: '🚀',
      label: 'Interactive Prototyping & AI Lab',
      desc: 'Collaborate on frontier model orchestration, WebGL/WebRTC, or interactive stories',
      text: "Hi Fabián, I'm reaching out to collaborate on an interactive AI prototype and creative technology experiment.",
    },
    {
      id: 'general',
      icon: '🤝',
      label: 'Creative & Technical Introduction',
      desc: 'Connect, share ideas, or discuss storytelling, design, and frontier tech',
      text: "Hi Fabián, I saw your creative technology experiments on novu.works and wanted to connect directly.",
    },
  ],
  es: [
    {
      id: 'recruiting',
      icon: '✨',
      label: 'Rol de Creative Technologist / Maker',
      desc: 'Conversar sobre un rol de Tecnología Creativa, Prototipado de Frontera o IA',
      text: "Hola Fabián, exploré tus prototipos interactivos en novu.works y me gustaría conversar sobre un rol de Creative Technologist en nuestro equipo.",
    },
    {
      id: 'advisory',
      icon: '🚀',
      label: 'Prototipado Interactivo y Laboratorio de IA',
      desc: 'Colaborar en orquestación de modelos de frontera, WebGL/WebRTC o narrativa',
      text: "Hola Fabián, me comunico contigo para colaborar en un prototipo interactivo de IA y tecnología creativa.",
    },
    {
      id: 'general',
      icon: '🤝',
      label: 'Introducción Creativa y Técnica',
      desc: 'Conectar, compartir ideas o conversar sobre narrativa, diseño y tecnología',
      text: "Hola Fabián, vi tus experimentos de tecnología creativa en novu.works y me encantaría conectar directamente contigo.",
    },
  ],
};

export const EMAIL_STARTERS = {
  en: [
    {
      id: 'recruiting',
      icon: '✨',
      label: 'Creative, Experiments / Maker Role',
      desc: 'Discuss a Creative Technologist, Frontier Prototyping, or AI role',
      subject: 'Creative Technologist / Frontier Experiments Opportunity — Fabián Vélez Vicente',
      body: "Hi Fabián,\n\nI explored your interactive prototypes and creative technology experiments on novu.works and would love to discuss a role on our team.\n\nLooking forward to speaking soon,\n[Your Name]\n[Your Team]",
    },
    {
      id: 'advisory',
      icon: '🚀',
      label: 'Interactive Prototyping & AI Collaboration',
      desc: 'Explore frontier model orchestration, WebGL/WebRTC, or interactive stories',
      subject: 'Creative Technology & Prototyping Collaboration — Fabián Vélez Vicente',
      body: "Hi Fabián,\n\nI'm reaching out regarding an interactive AI prototype and creative technology collaboration.\n\nBest regards,\n[Your Name]\n[Your Organization]",
    },
    {
      id: 'general',
      icon: '🤝',
      label: 'Creative & Technical Introduction',
      desc: 'Connect, share ideas, or discuss storytelling, design, and frontier tech',
      subject: 'Creative Technology Introduction — Fabián Vélez Vicente',
      body: "Hi Fabián,\n\nI saw your work on novu.works and wanted to connect directly to discuss creative technology, design, and frontier experiments.\n\nBest regards,\n[Your Name]",
    },
  ],
  es: [
    {
      id: 'recruiting',
      icon: '✨',
      label: 'Rol de Creative Technologist / Maker',
      desc: 'Conversar sobre un rol de Tecnología Creativa, Prototipado de Frontera o IA',
      subject: 'Oportunidad de Creative Technologist — Fabián Vélez Vicente',
      body: "Hola Fabián,\n\nExploré tus prototipos interactivos en novu.works y me gustaría conversar sobre una oportunidad en nuestro equipo.\n\nSaludos cordiales,\n[Tu Nombre]\n[Tu Equipo]",
    },
    {
      id: 'advisory',
      icon: '🚀',
      label: 'Colaboración de Prototipado Interactivo e IA',
      desc: 'Explorar orquestación de modelos de frontera, WebGL/WebRTC o narrativa',
      subject: 'Colaboración de Tecnología Creativa y Prototipado — Fabián Vélez Vicente',
      body: "Hola Fabián,\n\nMe comunico contigo para explorar una colaboración de prototipado interactivo y tecnología creativa.\n\nSaludos cordiales,\n[Tu Nombre]\n[Tu Organización]",
    },
    {
      id: 'general',
      icon: '🤝',
      label: 'Introducción Creativa y Técnica',
      desc: 'Conectar, compartir ideas o conversar sobre narrativa, diseño y tecnología',
      subject: 'Introducción de Tecnología Creativa — Fabián Vélez Vicente',
      body: "Hola Fabián,\n\nVi tu trabajo en novu.works y me encantaría conectar directamente contigo para conversar sobre tecnología creativa e innovación.\n\nSaludos cordiales,\n[Tu Nombre]",
    },
  ],
};

function _escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function _matchesMedia(query) {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    Boolean(window.matchMedia(query)?.matches)
  );
}

export class ExecutiveChatManager {
  constructor(app = null) {
    this.app = app;
    this.modal = null;
    this.floatingBadge = null;
    this.activeChannel = 'whatsapp'; // 'whatsapp' | 'email'
    this._copyResetTimer = null;
    this._composerHighlightTimer = null;
    this._focusTimer = null;
    this._mailtoCleanupTimer = null;
    this._controller = null;
    this._lightDismissCleanup = null;
    this._cleanupFn = null;
    this._lastAnnouncedMessage = '';
    this._copyState = 'idle'; // 'idle' | 'copied' | 'failed'
    this._destroyed = false;
  }

  init() {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;

    if (this._controller) {
      this.destroy();
    }

    const modalEl = document.getElementById('executive-chat-modal');
    if (modalEl && CHAT_CLEANUPS.has(modalEl)) {
      CHAT_CLEANUPS.get(modalEl)?.();
    }

    this._destroyed = false;
    this._controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const signal = this._controller?.signal;
    const listenerOpts = signal ? { signal } : undefined;

    this.modal = modalEl;
    this.floatingBadge = document.getElementById('floating-whatsapp-badge');

    // Respect previously dismissed floating concierge badge in sessionStorage
    try {
      if (this.floatingBadge && typeof sessionStorage !== 'undefined' && sessionStorage.getItem('fv_wa_badge_dismissed') === 'true') {
        this.floatingBadge.style.display = 'none';
      }
    } catch (e) {}

    // Retrieve user's stored channel preference if available
    try {
      if (typeof localStorage !== 'undefined') {
        const stored = localStorage.getItem('fabian_preferred_chat_channel');
        if (stored === 'email' || stored === 'whatsapp') {
          this.activeChannel = stored;
        }
      }
    } catch (e) {}

    this.bindTriggers(listenerOpts);
    this.bindModalEvents(listenerOpts, signal);
    this.renderStarters();
    this.renderEmailStarters();
    this.updateHeaderStatus();
    this.updateComposerLocalization();

    // Listen to global language change to re-render starters and update status text
    window.addEventListener(
      'novu:language-changed',
      () => {
        if (this._destroyed) return;
        this.renderStarters();
        this.renderEmailStarters();
        this.updateHeaderStatus();
        this.updateComposerLocalization();
      },
      listenerOpts
    );

    if (this.modal) {
      const cleanup = () => this.destroy();
      this._cleanupFn = cleanup;
      CHAT_CLEANUPS.set(this.modal, cleanup);
    }
  }

  bindTriggers(listenerOpts) {
    // 1. Any element with class .lets-chat-trigger or ids
    document.querySelectorAll('.lets-chat-trigger, #btn-hero-lets-chat, #btn-dossier-chat, #btn-resume-cta-chat').forEach((btn) => {
      btn.addEventListener(
        'click',
        (e) => {
          e.preventDefault();
          const preferredChannel = btn.getAttribute('data-chat-channel') || null;
          this.open('button-trigger', preferredChannel);
        },
        listenerOpts
      );
    });

    // 2. Floating WhatsApp Concierge Badge Click
    this.floatingBadge?.addEventListener(
      'click',
      (e) => {
        if (e.target.closest?.('.f-wa-close')) {
          e.stopPropagation();
          this.dismissFloatingBadge();
          return;
        }
        if (e.target.closest?.('#btn-floating-wa')) {
          this.open('floating-concierge');
        }
      },
      listenerOpts
    );
  }

  bindModalEvents(listenerOpts, signal) {
    if (!this.modal) return;

    // Close button
    this.modal.querySelector('#btn-close-chat-modal')?.addEventListener(
      'click',
      () => {
        this.close();
      },
      listenerOpts
    );

    // Outside-rect light-dismiss fallback & native close sync (no manual Escape handler)
    this._lightDismissCleanup = bindDialogLightDismissFallback(
      this.modal,
      () => this.close(),
      signal ? { signal } : undefined
    );
    this.modal.addEventListener(
      'close',
      () => {
        if (this._focusTimer) {
          clearTimeout(this._focusTimer);
          this._focusTimer = null;
        }
        if (this.modal && 'returnValue' in this.modal) {
          this.modal.returnValue = '';
        }
        this.modal?.classList.remove('active');
        document.body?.classList?.remove('modal-open');
      },
      listenerOpts
    );

    // Channel Switcher Tabs & RTL-aware WAI-ARIA Arrow/Home/End Navigation
    const tabWa = this.modal.querySelector('#tab-chat-whatsapp');
    const tabEmail = this.modal.querySelector('#tab-chat-email');
    const channelTabs = [
      { btn: tabWa, channel: 'whatsapp' },
      { btn: tabEmail, channel: 'email' },
    ].filter((item) => item.btn);

    channelTabs.forEach(({ btn, channel }, idx) => {
      btn.addEventListener(
        'click',
        () => {
          this.switchChannel(channel);
        },
        listenerOpts
      );

      btn.addEventListener(
        'keydown',
        (e) => {
          if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
          e.preventDefault();
          const isRtl =
            document?.documentElement?.dir === 'rtl' ||
            Boolean(this.modal?.closest?.('[dir="rtl"]'));
          let nextIdx = idx;
          if (e.key === 'ArrowRight') {
            nextIdx = (idx + (isRtl ? -1 : 1) + channelTabs.length) % channelTabs.length;
          } else if (e.key === 'ArrowLeft') {
            nextIdx = (idx + (isRtl ? 1 : -1) + channelTabs.length) % channelTabs.length;
          } else if (e.key === 'Home') {
            nextIdx = 0;
          } else if (e.key === 'End') {
            nextIdx = channelTabs.length - 1;
          }
          const target = channelTabs[nextIdx];
          if (target) {
            this.switchChannel(target.channel, { focusTab: true });
          }
        },
        listenerOpts
      );
    });

    // Sync active tab when browser Find-in-Page matches inside hidden="until-found" panel
    this.modal.querySelector('#panel-chat-whatsapp')?.addEventListener(
      'beforematch',
      () => {
        this.switchChannel('whatsapp', { silent: true });
      },
      listenerOpts
    );
    this.modal.querySelector('#panel-chat-email')?.addEventListener(
      'beforematch',
      () => {
        this.switchChannel('email', { silent: true });
      },
      listenerOpts
    );

    // Channel Switch Nudges (move focus to newly selected tab before hiding current panel)
    this.modal.querySelector('#btn-nudge-to-email')?.addEventListener(
      'click',
      () => {
        this.switchChannel('email', { focusTab: true });
      },
      listenerOpts
    );

    this.modal.querySelector('#btn-nudge-to-wa')?.addEventListener(
      'click',
      () => {
        this.switchChannel('whatsapp', { focusTab: true });
      },
      listenerOpts
    );

    // Delegated starter card clicks (bound once to avoid duplicate listeners on re-render)
    this.modal.querySelector('#chat-starters-mount')?.addEventListener(
      'click',
      (e) => {
        const card = e.target.closest?.('.chat-starter-card');
        if (!card) return;
        const encoded = card.getAttribute('data-message');
        const msg = decodeURIComponent(encoded || '');
        const id = card.getAttribute('data-starter-id');
        this.launchWhatsApp(msg, `starter-${id}`);
      },
      listenerOpts
    );

    this.modal.querySelector('#email-starters-mount')?.addEventListener(
      'click',
      (e) => {
        const card = e.target.closest?.('.email-starter-card');
        if (!card) return;
        this._applyEmailStarter(card);
      },
      listenerOpts
    );

    // WhatsApp: Send Custom Message Button & Cmd/Ctrl+Enter Shortcut
    const sendWaBtn = this.modal.querySelector('#btn-send-custom-wa');
    const waTextarea = this.modal.querySelector('#custom-chat-message');
    const sendCustomWhatsApp = () => {
      const msg = waTextarea?.value?.trim();
      this.launchWhatsApp(msg || t('chat_default_wa_message'), 'custom-input');
    };

    sendWaBtn?.addEventListener('click', sendCustomWhatsApp, listenerOpts);
    waTextarea?.addEventListener(
      'keydown',
      (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
          e.preventDefault();
          sendCustomWhatsApp();
        }
      },
      listenerOpts
    );

    // Email: Copy Email via Invoker Commands when supported, otherwise click fallback
    if (typeof window !== 'undefined' && 'CommandEvent' in window) {
      this.modal.addEventListener(
        'command',
        (event) => {
          if (event.command === '--copy-email') {
            this.copyEmail(event.source || null);
          }
        },
        signal ? { capture: true, signal } : { capture: true }
      );
    } else {
      this.modal.querySelectorAll('#btn-copy-chat-email, .btn-copy-email-action').forEach((btn) => {
        btn.addEventListener(
          'click',
          (event) => {
            if (event?.defaultPrevented) return;
            this.copyEmail(btn);
          },
          listenerOpts
        );
      });
    }

    // Email: Direct Mailto Link Click
    this.modal.querySelector('#btn-direct-mailto')?.addEventListener(
      'click',
      () => {
        audio?.confirm();
        logCandidateEvent('email_inquiry_launched', { client: 'mailto-direct' });
      },
      listenerOpts
    );

    // Email: Open in Gmail Web Pill
    this.modal.querySelector('#btn-open-gmail-web')?.addEventListener(
      'click',
      () => {
        this.launchEmail(
          t('chat_gmail_default_subject'),
          t('chat_gmail_default_body'),
          'gmail',
          'gmail-web-pill'
        );
      },
      listenerOpts
    );

    // Email: Custom Email Compose & Send Buttons + Cmd/Ctrl+Enter Shortcut
    const sendEmailBtn = this.modal.querySelector('#btn-send-custom-email');
    const sendGmailBtn = this.modal.querySelector('#btn-send-custom-gmail');
    const emailSubject = this.modal.querySelector('#custom-email-subject');
    const emailBody = this.modal.querySelector('#custom-email-body');
    const sendCustomEmail = (client, source) => {
      const subject = emailSubject?.value?.trim() || t('chat_default_subject');
      const body = emailBody?.value?.trim() || t('chat_default_email_body');
      this.launchEmail(subject, body, client, source);
    };

    sendEmailBtn?.addEventListener(
      'click',
      () => {
        sendCustomEmail('default', 'custom-composer-mailto');
      },
      listenerOpts
    );

    sendGmailBtn?.addEventListener(
      'click',
      () => {
        sendCustomEmail('gmail', 'custom-composer-gmail');
      },
      listenerOpts
    );

    emailBody?.addEventListener(
      'keydown',
      (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
          e.preventDefault();
          sendCustomEmail('default', 'custom-composer-shortcut');
        }
      },
      listenerOpts
    );
  }

  _applyEmailStarter(card) {
    audio?.click(1250);
    const subj = decodeURIComponent(card.getAttribute('data-subject') || '');
    const body = decodeURIComponent(card.getAttribute('data-body') || '');

    const subjInput = this.modal?.querySelector('#custom-email-subject');
    const bodyInput = this.modal?.querySelector('#custom-email-body');

    if (subjInput) subjInput.value = subj;
    if (bodyInput) bodyInput.value = body;

    // Visual flash indication on the composer
    const composer = this.modal?.querySelector('.email-composer-box');
    if (composer) {
      if (this._composerHighlightTimer) {
        clearTimeout(this._composerHighlightTimer);
      }
      composer.classList.add('composer-highlight');
      this._composerHighlightTimer = setTimeout(() => {
        composer.classList.remove('composer-highlight');
        this._composerHighlightTimer = null;
      }, 1200);
    }

    const isMobile =
      (typeof window !== 'undefined' && window.innerWidth <= 768) ||
      _matchesMedia('(pointer: coarse)');
    if (!isMobile) {
      bodyInput?.focus?.();
    } else {
      const prefersReduced = _matchesMedia('(prefers-reduced-motion: reduce)');
      composer?.scrollIntoView?.({ block: 'nearest', behavior: prefersReduced ? 'auto' : 'smooth' });
    }

    this.announceStatus(t('chat_status_template_loaded'));
    if (typeof this.app?.showToast === 'function') {
      this.app.showToast(t('chat_toast_template_loaded'));
    }
  }

  /**
   * Switch between WhatsApp live chat and Executive direct email
   * @param {'whatsapp' | 'email'} channel
   * @param {{ silent?: boolean, focusTab?: boolean }} [options]
   */
  switchChannel(channel, { silent = false, focusTab = false } = {}) {
    if (channel !== 'whatsapp' && channel !== 'email') channel = 'whatsapp';
    this.activeChannel = channel;

    if (!silent) {
      audio?.click(channel === 'whatsapp' ? 1200 : 1000);
      try {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem('fabian_preferred_chat_channel', channel);
        }
      } catch (e) {}
    }

    const tabWa = this.modal?.querySelector('#tab-chat-whatsapp');
    const tabEmail = this.modal?.querySelector('#tab-chat-email');
    const panelWa = this.modal?.querySelector('#panel-chat-whatsapp');
    const panelEmail = this.modal?.querySelector('#panel-chat-email');
    const isWa = channel === 'whatsapp';

    if (tabWa) {
      tabWa.classList.toggle('active', isWa);
      tabWa.setAttribute('aria-selected', String(isWa));
      tabWa.setAttribute('tabindex', isWa ? '0' : '-1');
    }
    if (tabEmail) {
      tabEmail.classList.toggle('active', !isWa);
      tabEmail.setAttribute('aria-selected', String(!isWa));
      tabEmail.setAttribute('tabindex', !isWa ? '0' : '-1');
    }

    if (panelWa) {
      if (isWa) {
        panelWa.removeAttribute('hidden');
        panelWa.classList.add('active');
      } else {
        panelWa.hidden = 'until-found';
        panelWa.classList.remove('active');
      }
    }

    if (panelEmail) {
      if (!isWa) {
        panelEmail.removeAttribute('hidden');
        panelEmail.classList.add('active');
      } else {
        panelEmail.hidden = 'until-found';
        panelEmail.classList.remove('active');
      }
    }

    if (focusTab) {
      (isWa ? tabWa : tabEmail)?.focus?.();
    }

    this.updateHeaderStatus();
    if (!silent) {
      logCandidateEvent('executive_chat_channel_switched', { channel });
    }
  }

  updateHeaderStatus() {
    const statusText = this.modal?.querySelector('#chat-header-status-text');
    const statusDot = this.modal?.querySelector('#chat-header-status-dot');

    if (this.activeChannel === 'whatsapp') {
      if (statusText) {
        statusText.dataset.channel = 'whatsapp';
        statusText.setAttribute('data-i18n', 'chat_status_online');
        statusText.textContent = t('chat_status_online');
      }
      if (statusDot) {
        statusDot.dataset.channel = 'whatsapp';
      }
    } else {
      if (statusText) {
        statusText.dataset.channel = 'email';
        statusText.setAttribute('data-i18n', 'chat_status_email');
        statusText.textContent = t('chat_status_email');
      }
      if (statusDot) {
        statusDot.dataset.channel = 'email';
      }
    }
  }

  updateComposerLocalization() {
    if (!this.modal) return;
    const lang = getLanguage() === 'es' ? 'es' : 'en';

    const waTextarea = this.modal.querySelector('#custom-chat-message');
    if (waTextarea) {
      waTextarea.placeholder = t('chat_placeholder_message');
    }

    const copyBtn = this.modal.querySelector('#btn-copy-chat-email');
    if (copyBtn) {
      copyBtn.setAttribute('title', t('chat_copy_email_title'));
    }

    const gmailPill = this.modal.querySelector('#btn-open-gmail-web');
    if (gmailPill) {
      gmailPill.setAttribute('title', t('chat_gmail_web_title'));
    }

    const copyLabelKey =
      this._copyState === 'copied'
        ? 'chat_btn_copied'
        : this._copyState === 'failed'
          ? 'chat_btn_copy_failed'
          : 'chat_btn_copy_email';
    this.modal.querySelectorAll('#copy-email-label').forEach((lbl) => {
      lbl.textContent = t(copyLabelKey);
    });

    const emailSubject = this.modal.querySelector('#custom-email-subject');
    if (emailSubject) {
      emailSubject.placeholder = t('chat_placeholder_subject');
      const val = (emailSubject.value || '').trim();
      const enDefault = I18N_STRINGS.en.chat_default_subject;
      const esDefault = I18N_STRINGS.es.chat_default_subject;
      if (!val || val === enDefault || val === esDefault) {
        emailSubject.value = I18N_STRINGS[lang].chat_default_subject;
      }
    }

    const emailBody = this.modal.querySelector('#custom-email-body');
    if (emailBody) {
      emailBody.placeholder = t('chat_placeholder_message');
    }

    const subjLabel = this.modal.querySelector('#label-custom-email-subject');
    if (subjLabel) {
      subjLabel.textContent = t('chat_label_email_subject');
    }

    const bodyLabel = this.modal.querySelector('#label-custom-email-body');
    if (bodyLabel) {
      bodyLabel.textContent = t('chat_label_email_body');
    }
  }

  announceStatus(message) {
    const region = this.modal?.querySelector('#chat-modal-live-status');
    if (this._destroyed || !region || !message || !this.modal?.open || isLiveRegionBlocked(region)) {
      return;
    }
    let nextMessage = String(message);
    if (nextMessage === this._lastAnnouncedMessage) {
      nextMessage += '\u00A0';
    }
    this._lastAnnouncedMessage = nextMessage;
    region.textContent = nextMessage;
  }

  renderStarters() {
    const mount = this.modal?.querySelector('#chat-starters-mount');
    if (!mount) return;

    const lang = getLanguage();
    const starters = CHAT_STARTERS[lang] || CHAT_STARTERS.en;

    mount.innerHTML = starters
      .map(
        (s) => `
        <button type="button" class="chat-starter-card" data-starter-id="${_escapeHtml(s.id)}" data-message="${_escapeHtml(encodeURIComponent(s.text))}">
          <span class="starter-icon-col" aria-hidden="true">${_escapeHtml(s.icon)}</span>
          <span class="starter-text-col">
            <span class="starter-label">${_escapeHtml(s.label)}</span>
            <span class="starter-desc">${_escapeHtml(s.desc)}</span>
          </span>
          <span class="starter-arrow-col" aria-hidden="true">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </span>
        </button>
      `
      )
      .join('');
  }

  renderEmailStarters() {
    const mount = this.modal?.querySelector('#email-starters-mount');
    if (!mount) return;

    const lang = getLanguage();
    const starters = EMAIL_STARTERS[lang] || EMAIL_STARTERS.en;

    mount.innerHTML = starters
      .map(
        (s) => `
        <button type="button" class="chat-starter-card email-starter-card" data-email-id="${_escapeHtml(s.id)}" data-subject="${_escapeHtml(encodeURIComponent(s.subject))}" data-body="${_escapeHtml(encodeURIComponent(s.body))}">
          <span class="starter-icon-col" aria-hidden="true">${_escapeHtml(s.icon)}</span>
          <span class="starter-text-col">
            <span class="starter-label">${_escapeHtml(s.label)}</span>
            <span class="starter-desc">${_escapeHtml(s.desc)}</span>
          </span>
          <span class="starter-arrow-col email-arrow-col" aria-hidden="true">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
          </span>
        </button>
      `
      )
      .join('');
  }

  /**
   * Safely opens the official WhatsApp Click-to-Chat protocol URL
   * @param {string} message
   * @param {string} source
   */
  launchWhatsApp(message, source = 'direct') {
    audio?.confirm();
    const encoded = encodeURIComponent(message);
    const waUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${encoded}`;

    logCandidateEvent('whatsapp_chat_launched', {
      source,
      charCount: message.length,
      phone: WHATSAPP_PHONE,
    });

    this.announceStatus(t('chat_status_opening_wa'));
    if (typeof this.app?.showToast === 'function') {
      this.app.showToast(t('chat_toast_opening_wa'));
    }

    // Open WhatsApp via universal deep link (app or web)
    if (typeof window !== 'undefined' && typeof window.open === 'function') {
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    }
  }

  /**
   * Safely opens the direct executive email channel (mailto or Gmail Web)
   * @param {string} subject
   * @param {string} body
   * @param {'default' | 'gmail'} client
   * @param {string} source
   */
  launchEmail(subject, body, client = 'default', source = 'direct') {
    audio?.confirm();

    logCandidateEvent('executive_email_launched', {
      client,
      source,
      subjectLen: subject.length,
      bodyLen: body.length,
    });

    if (client === 'gmail') {
      const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${PRIMARY_EMAIL}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      this.announceStatus(t('chat_status_opening_gmail'));
      if (typeof this.app?.showToast === 'function') {
        this.app.showToast(t('chat_toast_opening_gmail'));
      }
      if (typeof window !== 'undefined' && typeof window.open === 'function') {
        window.open(gmailUrl, '_blank', 'noopener,noreferrer');
      }
    } else {
      const mailtoUrl = `mailto:${PRIMARY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      this.announceStatus(t('chat_status_opening_mailto'));
      if (typeof this.app?.showToast === 'function') {
        this.app.showToast(t('chat_toast_opening_mailto'));
      }
      if (typeof document !== 'undefined' && document.body) {
        // Trigger via anchor click to ensure clean cross-browser mail client opening
        const a = document.createElement('a');
        a.href = mailtoUrl;
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click?.();
        if (this._mailtoCleanupTimer) {
          clearTimeout(this._mailtoCleanupTimer);
        }
        this._mailtoCleanupTimer = setTimeout(() => {
          this._mailtoCleanupTimer = null;
          if (typeof a.remove === 'function') {
            a.remove();
          } else {
            a.parentNode?.removeChild?.(a);
          }
        }, 200);
      }
    }
  }

  /**
   * Copies the primary executive email to clipboard with accurate success/failure feedback
   * @param {Element | null} [invokerBtn]
   * @returns {Promise<boolean>}
   */
  async copyEmail(invokerBtn = null) {
    audio?.click(1400);
    if (this._copyResetTimer) {
      clearTimeout(this._copyResetTimer);
      this._copyResetTimer = null;
    }

    const copiedOk = await copyTextToClipboard(PRIMARY_EMAIL);
    if (this._destroyed) return copiedOk;

    const buttons = new Set(
      this.modal?.querySelectorAll('#btn-copy-chat-email, .btn-copy-email-action') || []
    );
    if (invokerBtn) buttons.add(invokerBtn);

    buttons.forEach((btn) => {
      btn.removeAttribute?.('data-copied');
      btn.removeAttribute?.('data-failed');
      btn.setAttribute?.(copiedOk ? 'data-copied' : 'data-failed', '');
    });

    this._copyState = copiedOk ? 'copied' : 'failed';
    const labelText = t(copiedOk ? 'chat_btn_copied' : 'chat_btn_copy_failed');
    this.modal?.querySelectorAll('#copy-email-label').forEach((lbl) => {
      lbl.textContent = labelText;
    });

    const statusMsg = t(copiedOk ? 'chat_copy_success_status' : 'chat_copy_failed_status');
    this.announceStatus(statusMsg);

    if (typeof this.app?.showToast === 'function') {
      this.app.showToast(
        copiedOk ? t('chat_toast_copy_success') : t('chat_copy_failed_status')
      );
    }

    this._copyResetTimer = setTimeout(() => {
      this._copyResetTimer = null;
      if (this._destroyed) return;
      this._copyState = 'idle';
      buttons.forEach((btn) => {
        btn.removeAttribute?.('data-copied');
        btn.removeAttribute?.('data-failed');
      });
      const resetLabel = t('chat_btn_copy_email');
      this.modal?.querySelectorAll('#copy-email-label').forEach((lbl) => {
        lbl.textContent = resetLabel;
      });
      const region = this.modal?.querySelector('#chat-modal-live-status');
      if (region && region.textContent.replace(/\u00A0$/, '') === statusMsg) {
        region.textContent = '';
      }
    }, 2000);

    return copiedOk;
  }

  /**
   * Opens the communications popup modal with channel pre-selection
   * @param {string} source
   * @param {'whatsapp' | 'email' | null} preferredChannel
   */
  open(source = 'direct', preferredChannel = null) {
    audio?.confirm();
    if (!this.modal) return;

    const channel = preferredChannel || this.activeChannel || 'whatsapp';
    this.switchChannel(channel, { silent: true });

    this.renderStarters();
    this.renderEmailStarters();
    this.updateComposerLocalization();

    if (typeof this.modal.showModal === 'function') {
      try {
        if (!this.modal.open) this.modal.showModal();
      } catch (e) {
        this.modal.setAttribute('open', '');
      }
    } else {
      this.modal.setAttribute('open', '');
    }
    this.modal.classList.add('active');
    if (typeof document !== 'undefined') {
      document.body?.classList?.add('modal-open');
    }

    // Reset scroll position to top
    const modalBody = this.modal.querySelector('.chat-modal-body');
    if (modalBody) modalBody.scrollTop = 0;

    // Focus active channel's primary input only on desktop (avoids viewport shift / keyboard popup on mobile)
    if (this._focusTimer) {
      clearTimeout(this._focusTimer);
      this._focusTimer = null;
    }
    const isMobile =
      (typeof window !== 'undefined' && window.innerWidth <= 768) ||
      _matchesMedia('(pointer: coarse)');
    if (!isMobile) {
      this._focusTimer = setTimeout(() => {
        this._focusTimer = null;
        if (this._destroyed || !this.modal?.open) return;
        if (this.activeChannel === 'whatsapp') {
          this.modal.querySelector('#custom-chat-message')?.focus?.();
        } else {
          this.modal.querySelector('#custom-email-body')?.focus?.();
        }
      }, 150);
    }

    logCandidateEvent('executive_chat_modal_opened', { source, channel });
  }

  close() {
    audio?.click(1100);
    if (this._focusTimer) {
      clearTimeout(this._focusTimer);
      this._focusTimer = null;
    }
    if (!this.modal) return;
    if (typeof this.modal.close === 'function') {
      try {
        if (this.modal.open) this.modal.close();
      } catch (e) {
        this.modal.removeAttribute('open');
      }
    } else {
      this.modal.removeAttribute('open');
    }
    this.modal.classList.remove('active');
    if (typeof document !== 'undefined') {
      document.body?.classList?.remove('modal-open');
    }
  }

  dismissFloatingBadge() {
    if (this.floatingBadge) {
      const hadFocus = Boolean(
        typeof document !== 'undefined' &&
        this.floatingBadge.contains?.(document.activeElement)
      );
      this.floatingBadge.style.display = 'none';
      if (hadFocus && typeof document !== 'undefined') {
        document.getElementById?.('main-content')?.focus?.();
      }
      try {
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.setItem('fv_wa_badge_dismissed', 'true');
        }
      } catch (e) {}
    }
  }

  destroy() {
    if (this._destroyed) return;
    this._destroyed = true;

    if (this._copyResetTimer) {
      clearTimeout(this._copyResetTimer);
      this._copyResetTimer = null;
    }
    if (this._composerHighlightTimer) {
      clearTimeout(this._composerHighlightTimer);
      this._composerHighlightTimer = null;
    }
    if (this._focusTimer) {
      clearTimeout(this._focusTimer);
      this._focusTimer = null;
    }
    if (this._mailtoCleanupTimer) {
      clearTimeout(this._mailtoCleanupTimer);
      this._mailtoCleanupTimer = null;
    }

    this._lightDismissCleanup?.();
    this._lightDismissCleanup = null;

    this._controller?.abort();
    this._controller = null;

    if (this.modal && this._cleanupFn && CHAT_CLEANUPS.get(this.modal) === this._cleanupFn) {
      CHAT_CLEANUPS.delete(this.modal);
    }
    this._cleanupFn = null;
  }
}
