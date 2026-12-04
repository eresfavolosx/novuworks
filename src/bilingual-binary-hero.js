// ─────────────────────────────────────────────────────────────
//  BilingualBinaryHero & Fullscreen Tesla-Style Cinematic Intro
//  Fabián Vélez Vicente — novu.works
//  The Trifecta of Mastery: Design × Marketing × Engineering
// ─────────────────────────────────────────────────────────────

import './bilingual-binary-hero.css';
import { getLanguage } from './i18n.js';
import { audio } from './audio.js';
import { logCandidateEvent } from './firebase.js';
import { bindDialogLightDismissFallback } from './utils.js';

export const DISCIPLINE_DATA = {
  en: {
    badge_title: 'BEYOND CODE · THE HYBRID MAKER',
    badge_subtitle: 'A creative technologist and computer engineering student turning open-ended questions into working prototypes, interactive experiences, and human stories.',
    disciplines: {
      all: {
        id: 'all',
        icon: '✨',
        pillLabel: 'The Unified Hybrid Maker',
        headline: 'Where Storytelling, Human-Centric Design & Frontier Engineering Meet',
        body: 'Great creative technology requires more than isolated code or static mockups—it demands someone who can ask an open-ended question, design an emotionally resonant interaction, and engineer the frontier model orchestration or WebGL shaders to make it real. Fabián bridges all three with a 4.0 GPA in Computer Engineering, a Stanford University Innovation Fellowship, and 110+ shipped prototypes.',
        tags: [
          'The Hybrid Maker',
          'Human-Centric Design',
          'Frontier Models',
          'Interactive Experiences',
          'Generative Prototypes'
        ]
      },
      design: {
        id: 'design',
        icon: '🎨',
        pillLabel: 'Human-Centric & Sensory Design',
        headline: 'Tactile Craft, Assistive Accessibility & 60 FPS Sensory Interfaces',
        body: 'Crafting warm, accessible interfaces where every shader, haptics pulse, and typographic detail invites human participation. From 60 FPS WebRTC Daltonization lenses for color-blindness (Picta) to Three.js particle physics and NTAG215 Web NFC physical tokens (Tocaito).',
        tags: [
          'Human-Centric Design',
          '60 FPS WebGL / WebRTC',
          'Assistive Accessibility',
          'Web NFC Physical Tech',
          'Editorial Typography'
        ]
      },
      marketing: {
        id: 'marketing',
        icon: '📖',
        pillLabel: 'Interactive Storytelling & Synthesis',
        headline: 'Turning Complex Systems into Optimistic, Participatory Stories',
        body: 'Synthesizing 40M+ longitudinal learning journeys in Databricks SQL at Red Ventures (edX) to power +200% generative discovery, and directing 150+ bilingual interactive storytelling experiences through Viva Studio with humor, emotional depth, and optimism.',
        tags: [
          '40M+ Journeys Synthesized',
          '+200% Discovery Lift',
          'Narrative Synthesis',
          'Bilingual Cultural Craft',
          'Participatory Stories'
        ]
      },
      engineering: {
        id: 'engineering',
        icon: '⚡',
        pillLabel: 'Computer Engineering (4.0 GPA)',
        headline: 'Stanford Innovation Fellow · 4.0 GPA Computer Engineering & Agentic AI',
        body: 'Stanford Innovation Fellow with a 4.0 GPA in Computer Engineering. Engineering 20+ autonomous agentic tool-calling workflows (OpenAI / Claude / Python / Docker), real-time telemetry synthesis, and resilient full-stack architectures.',
        tags: [
          'Computer Engineering (4.0 GPA)',
          'Agentic Tool-Calling',
          'Python / SQL / Databricks',
          'Docker & Cloud',
          'Frontier Orchestration'
        ]
      }
    }
  },
  es: {
    badge_title: 'MÁS ALLÁ DEL CÓDIGO · EL CREADOR HÍBRIDO',
    badge_subtitle: 'Un tecnólogo creativo y estudiante de ingeniería de computadoras que transforma preguntas abiertas en prototipos funcionales, experiencias interactivas e historias humanas.',
    disciplines: {
      all: {
        id: 'all',
        icon: '✨',
        pillLabel: 'El Creador Híbrido Unificado',
        headline: 'Donde la Narrativa, el Diseño Humano y la Ingeniería de Frontera se Unen',
        body: 'La gran tecnología creativa requiere más que código aislado o bocetos estáticos: exige a alguien capaz de formular una pregunta abierta, diseñar una interacción emocionalmente resonante y programar la orquestación de modelos de frontera o shaders WebGL para hacerla realidad. Fabián une los tres mundos con un GPA de 4.0 en Ingeniería de Computadoras, un Stanford Innovation Fellowship y más de 110 prototipos lanzados.',
        tags: [
          'El Creador Híbrido',
          'Diseño Centrado en el Humano',
          'Modelos de Frontera',
          'Experiencias Interactivas',
          'Prototipos Generativos'
        ]
      },
      design: {
        id: 'design',
        icon: '🎨',
        pillLabel: 'Diseño Sensorial y Humano',
        headline: 'Artesanía Táctil, Accesibilidad Asistiva e Interfaces Sensoriales a 60 FPS',
        body: 'Diseñando interfaces cálidas y accesibles donde cada shader, pulso háptico y jerarquía tipográfica invita a participar. Desde lentes de Daltonización WebRTC a 60 FPS para daltonismo (Picta) hasta física de partículas en Three.js y hardware físico Web NFC (Tocaito).',
        tags: [
          'Diseño Humano',
          '60 FPS WebGL / WebRTC',
          'Accesibilidad Asistiva',
          'Hardware Físico Web NFC',
          'Tipografía Editorial'
        ]
      },
      marketing: {
        id: 'marketing',
        icon: '📖',
        pillLabel: 'Narrativa Interactiva y Síntesis',
        headline: 'Transformando Sistemas Complejos en Historias Participativas y Optimistas',
        body: 'Sintetizando más de 40M de trayectorias de aprendizaje en Databricks SQL en Red Ventures (edX) para impulsar +200% en descubrimiento generativo, y dirigiendo más de 150 experiencias narrativas bilingües en Viva Studio con humor, profundidad emocional y optimismo.',
        tags: [
          '40M+ Trayectorias Sintetizadas',
          '+200% Descubrimiento Generativo',
          'Síntesis Narrativa',
          'Cultura Bilingüe',
          'Historias Participativas'
        ]
      },
      engineering: {
        id: 'engineering',
        icon: '⚡',
        pillLabel: 'Ingeniería de Computadoras (4.0 GPA)',
        headline: 'Stanford Innovation Fellow · Ingeniería de Computadoras (4.0 GPA) e IA Agéntica',
        body: 'Stanford Innovation Fellow con 4.0 GPA en Ingeniería de Computadoras. Desarrollando más de 20 flujos agénticos autónomos con tool-calling (OpenAI / Claude / Python / Docker), síntesis de telemetría en tiempo real y arquitecturas en la nube.',
        tags: [
          'Ingeniería de Computadoras (4.0 GPA)',
          'Tool-Calling Agéntico',
          'Python / SQL / Databricks',
          'Docker y Nube',
          'Orquestación de Frontera'
        ]
      }
    }
  }
};

export class BilingualBinaryHero {
  constructor(app) {
    this.app = app;
    this.currentDiscipline = 'all';
    this.currentLang = getLanguage() || 'en';
    this.autoTimer = null;
    this.isOpen = false;
    this.hasSelectionChanged = false;
    this._pendingApplyLens = false;
    this._closeToken = 0;
    this._announceTimer = null;

    this.dom = {
      introOverlay: document.getElementById('cinematic-master-intro'),
      btnSkip: document.getElementById('btn-skip-intro'),
      btnEnter: document.getElementById('btn-enter-portfolio'),
      progressFill: document.getElementById('intro-progress-fill'),
      statementContainer: document.getElementById('intro-statement-display'),
      tablist: document.getElementById('intro-disciplines-tablist'),
      statusLive: document.getElementById('intro-status-live'),
      discCards: Array.from(document.querySelectorAll('.intro-disc-card')),
      btnTailorExperience: document.getElementById('btn-tailor-experience'),
      heroHybridBar: document.getElementById('hero-hybrid-bar')
    };
  }

  init() {
    this.bindEvents();
    this.syncLocaleAccessibility();
    this.render();

    // Do NOT auto-open modal on initial page load.
    // The candidate lands directly on the fluid, editorial Tesla-grade hero.
    // Only opened on demand when visitor clicks "Tailor Experience" or presses 1-4.
  }

  bindEvents() {
    // 1. Close / Apply buttons
    if (this.dom.btnSkip) {
      this.dom.btnSkip.addEventListener('click', () => this.closeIntro(false));
    }
    if (this.dom.btnEnter) {
      this.dom.btnEnter.addEventListener('click', () => this.closeIntro(true));
    }

    // 2. Native <dialog> light-dismiss fallback (Safari), cancel animation guard, and close sync
    if (this.dom.introOverlay) {
      bindDialogLightDismissFallback(this.dom.introOverlay, () => this.closeIntro(false));

      this.dom.introOverlay.addEventListener('cancel', (e) => {
        const prefersReduced =
          typeof window !== 'undefined' &&
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        if (prefersReduced || this.dom.introOverlay.hasAttribute('data-closing')) {
          return;
        }
        e.preventDefault();
        this.closeIntro(false);
      });

      this.dom.introOverlay.addEventListener('close', () => {
        this.dom.introOverlay.returnValue = '';
        this.dom.introOverlay.removeAttribute('data-closing');
        this.dom.introOverlay.classList.remove('is-visible');
        this.clearAutoTimer();
        this.isOpen = false;

        try {
          sessionStorage.setItem('seen_cinematic_intro', '1');
        } catch (e) {}

        if (this._pendingApplyLens) {
          this._applyLensToApp(this.currentDiscipline);
        }
        this._pendingApplyLens = false;
        this.hasSelectionChanged = false;
      });
    }

    // 3. Discipline card tabs in modal (manual-activation WAI-ARIA 2D tablist)
    if (this.dom.discCards.length) {
      this.dom.discCards.forEach((card, idx) => {
        card.addEventListener('click', () => {
          const disc = card.dataset.discipline;
          if (disc) {
            this.clearAutoTimer();
            this.selectDiscipline(disc, { announce: true });
          }
        });

        card.addEventListener('keydown', (e) => {
          const keys = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End'];
          if (!keys.includes(e.key)) return;
          e.preventDefault();

          const count = this.dom.discCards.length;
          if (!count) return;
          const cols =
            typeof window !== 'undefined' && window.matchMedia?.('(max-width: 520px)').matches
              ? 1
              : 2;

          let nextIdx = idx;
          if (e.key === 'ArrowRight') nextIdx = (idx + 1) % count;
          else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + count) % count;
          else if (e.key === 'ArrowDown') nextIdx = idx + cols < count ? idx + cols : idx % cols;
          else if (e.key === 'ArrowUp') {
            nextIdx = idx - cols >= 0 ? idx - cols : Math.min(count - 1, idx + cols);
          } else if (e.key === 'Home') nextIdx = 0;
          else if (e.key === 'End') nextIdx = count - 1;

          const targetTab = this.dom.discCards[nextIdx];
          if (targetTab) {
            this.dom.discCards.forEach((c) => {
              c.tabIndex = c === targetTab ? 0 : -1;
            });
            targetTab.focus();
            targetTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
          }
        });
      });
    }

    if (this.dom.tablist) {
      this.dom.tablist.addEventListener('focusout', (e) => {
        if (!this.dom.tablist.contains(e.relatedTarget)) {
          this.dom.discCards.forEach((c) => {
            c.tabIndex = c.getAttribute('aria-selected') === 'true' ? 0 : -1;
          });
        }
      });
    }

    // 4. Number key shortcuts (1-4) inside modal; native <dialog> owns Escape dismissal
    document.addEventListener('keydown', (e) => {
      if (!this.isOpen) return;
      if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;

      const target = e.target;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const keyMap = {
        '1': 'all',
        '2': 'design',
        '3': 'marketing',
        '4': 'engineering'
      };
      const disc = keyMap[e.key];
      if (!disc) return;

      this.clearAutoTimer();
      this.selectDiscipline(disc, { announce: true });
      const activeTab = this.dom.discCards.find((c) => c.dataset.discipline === disc);
      activeTab?.focus();
    });
  }

  openIntro(withAutoTimer = false) {
    if (!this.dom.introOverlay) return;

    this._closeToken += 1;
    this.dom.introOverlay.removeAttribute('data-closing');
    this.isOpen = true;
    this.hasSelectionChanged = false;
    this._pendingApplyLens = false;
    this.currentLang = getLanguage() || this.currentLang || 'en';

    try {
      audio.confirm();
    } catch (e) {}

    // Synchronize current role lens from app
    const activeLens = (this.app && this.app.activeRoleLens) || 'master';
    const discMap = {
      master: 'all',
      revops_analytics: 'marketing',
      tech_ops: 'design',
      ai_engineering: 'engineering',
      data_governance: 'engineering',
      growth: 'marketing',
      design: 'design',
      systems: 'engineering',
      all: 'all'
    };
    this.currentDiscipline = discMap[activeLens] || 'all';
    this.syncLocaleAccessibility();
    this.updateActiveCardUI(this.currentDiscipline);
    this.renderStatement();

    if (typeof this.dom.introOverlay.showModal === 'function') {
      if (!this.dom.introOverlay.open) {
        this.dom.introOverlay.showModal();
      }
    } else {
      this.dom.introOverlay.setAttribute('open', '');
    }
    this.dom.introOverlay.classList.add('is-visible');

    const activeTab =
      this.dom.discCards.find((c) => c.dataset.discipline === this.currentDiscipline) ||
      this.dom.discCards[0];
    activeTab?.focus?.({ preventScroll: true });

    if (withAutoTimer) {
      this.startAutoTimer();
    } else {
      this.clearAutoTimer();
    }
  }

  async closeIntro(applySelection = false) {
    const dialog = this.dom.introOverlay;
    if (!dialog || (!this.isOpen && !dialog.open)) return;

    this.clearAutoTimer();
    this._pendingApplyLens = Boolean(applySelection);

    try {
      audio.click();
    } catch (e) {}

    try {
      sessionStorage.setItem('seen_cinematic_intro', '1');
    } catch (e) {}

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || dialog.hasAttribute('data-closing') || typeof dialog.close !== 'function') {
      dialog.removeAttribute('data-closing');
      if (typeof dialog.close === 'function' && dialog.open) {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
        dialog.classList.remove('is-visible');
        this.isOpen = false;
        if (this._pendingApplyLens) {
          this._applyLensToApp(this.currentDiscipline);
        }
        this._pendingApplyLens = false;
        this.hasSelectionChanged = false;
      }
      return;
    }

    const token = ++this._closeToken;
    dialog.setAttribute('data-closing', '');

    const animations = typeof dialog.getAnimations === 'function'
      ? dialog.getAnimations({ subtree: true })
      : [];
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((resolve) => setTimeout(resolve, 320))
      ]);
    }

    if (token !== this._closeToken || !dialog.hasAttribute('data-closing')) return;
    dialog.removeAttribute('data-closing');
    if (dialog.open) {
      dialog.close();
    }
  }

  _applyLensToApp(disciplineId) {
    if (this.app && typeof this.app.setRoleLens === 'function') {
      const lensMap = {
        all: 'master',
        design: 'tech_ops',
        marketing: 'revops_analytics',
        engineering: 'ai_engineering'
      };
      const lens = lensMap[disciplineId] || 'master';
      this.app.setRoleLens(lens);
    }
  }

  startAutoTimer() {
    this.clearAutoTimer();

    if (this.dom.progressFill) {
      this.dom.progressFill.style.transition = 'none';
      this.dom.progressFill.style.width = '0%';
      void this.dom.progressFill.offsetWidth;
      this.dom.progressFill.style.transition = 'width 3.5s linear';
      this.dom.progressFill.style.width = '100%';
    }

    this.autoTimer = setTimeout(() => {
      this.closeIntro(true);
    }, 3600);
  }

  clearAutoTimer() {
    if (this.autoTimer) {
      clearTimeout(this.autoTimer);
      this.autoTimer = null;
    }
    if (this.dom.progressFill) {
      this.dom.progressFill.style.transition = 'none';
      this.dom.progressFill.style.width = '0%';
    }
  }

  selectDiscipline(disciplineId, { announce = false } = {}) {
    if (this.currentDiscipline === disciplineId) {
      this.updateActiveCardUI(disciplineId);
      return;
    }
    this.currentDiscipline = disciplineId;
    this.hasSelectionChanged = true;

    try {
      audio.click();
    } catch (e) {}

    this.updateActiveCardUI(disciplineId);
    this.renderStatement();
    this._applyLensToApp(disciplineId);

    if (announce) {
      const langData = DISCIPLINE_DATA[this.currentLang] || DISCIPLINE_DATA.en;
      const disc = langData.disciplines[disciplineId] || langData.disciplines.all;
      const msg =
        this.currentLang === 'es'
          ? `Enfoque actualizado: ${disc.pillLabel}`
          : `Lens updated: ${disc.pillLabel}`;
      this.announce(msg);
    }

    try {
      logCandidateEvent('hybrid_discipline_selected', {
        discipline: disciplineId,
        lang: this.currentLang
      });
    } catch (e) {}
  }

  updateActiveCardUI(disciplineId) {
    let activeTabId = 'intro-pill-all';
    if (this.dom.discCards.length) {
      this.dom.discCards.forEach((card) => {
        const isActive = card.dataset.discipline === disciplineId;
        card.classList.toggle('active', isActive);
        card.setAttribute('aria-selected', String(isActive));
        card.tabIndex = isActive ? 0 : -1;
        if (isActive && card.id) {
          activeTabId = card.id;
        }
      });
    }
    if (this.dom.statementContainer) {
      this.dom.statementContainer.setAttribute('aria-labelledby', activeTabId);
    }
  }

  syncLocaleAccessibility() {
    const isEs = this.currentLang === 'es';
    if (this.dom.btnSkip) {
      this.dom.btnSkip.setAttribute(
        'aria-label',
        isEs ? 'Cerrar (Atajo: Escape)' : 'Close (Shortcut: Escape)'
      );
    }
    if (this.dom.tablist) {
      this.dom.tablist.setAttribute(
        'aria-label',
        isEs ? 'Disciplinas Principales' : 'Core Disciplines'
      );
    }
  }

  announce(message) {
    const live = this.dom.statusLive;
    if (!live || !message) return;
    if (this._announceTimer) {
      clearTimeout(this._announceTimer);
    }
    live.textContent = '';
    this._announceTimer = setTimeout(() => {
      live.textContent = message;
    }, 30);
  }

  setLanguage(lang) {
    this.currentLang = lang === 'es' ? 'es' : 'en';
    this.syncLocaleAccessibility();
    this.render();
  }

  render() {
    this.updateActiveCardUI(this.currentDiscipline);
    this.renderStatement();
  }

  renderStatement() {
    if (!this.dom.statementContainer) return;

    const langData = DISCIPLINE_DATA[this.currentLang] || DISCIPLINE_DATA.en;
    const disc = langData.disciplines[this.currentDiscipline] || langData.disciplines.all;

    const header = document.createElement('div');
    header.className = 'intro-statement-header';

    const icon = document.createElement('span');
    icon.className = 'statement-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = disc.icon;

    const headline = document.createElement('h2');
    headline.className = 'statement-headline';
    headline.textContent = disc.headline;

    header.append(icon, headline);

    const body = document.createElement('p');
    body.className = 'statement-body';
    body.textContent = disc.body;

    const tagsRow = document.createElement('div');
    tagsRow.className = 'statement-tags-row';
    disc.tags.forEach((tag) => {
      const span = document.createElement('span');
      span.className = 'lens-tag';
      span.textContent = tag;
      tagsRow.appendChild(span);
    });

    this.dom.statementContainer.replaceChildren(header, body, tagsRow);
    this.dom.statementContainer.style.opacity = '1';
    this.dom.statementContainer.style.transform = 'translateY(0)';
  }
}
