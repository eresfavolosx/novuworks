// ─────────────────────────────────────────────────────────────
//  Novu Works — Fullscreen Tesla In-Car Cockpit HUD Dashboard
//  Transforms the portfolio into an edge-to-edge, cinematic,
//  multi-panel telemetry cockpit featuring "About Fabián" metrics,
//  6DoF artificial horizon, live clock/weather/battery, and
//  a real-time streaming news radar (Hacker News Algolia API).
// ─────────────────────────────────────────────────────────────

import './tesla-cockpit.css';
import { audio } from './audio.js';
import { logCandidateEvent } from './firebase.js';
import { getLanguage, t } from './i18n.js';
import { bindDialogLightDismissFallback, isLiveRegionBlocked } from './utils.js';

export const CURATED_TESLA_NEWS = [
  {
    id: 't-news-1',
    source: 'OpenAI & Frontier Research',
    time: '24m ago',
    title: 'Autonomous Tool-Calling Agents Turn Open-Ended Questions into Working Prototypes',
    summary: 'How hybrid makers are pairing structured LLM function-calling with interactive canvases to build participatory software experiences in hours.',
    category: 'Frontier Models',
    url: 'https://news.ycombinator.com',
    isLive: false,
  },
  {
    id: 't-news-2',
    source: 'Creative Applications',
    time: '42m ago',
    title: 'WebGPU, WebRTC & Three.js Shaders Bring Tactile Physics and Assistive Vision to the Browser',
    summary: 'Real-time Daltonization shaders and procedural spring physics transform standard web browsers into expressive sensory instruments.',
    category: 'Interactive Experiences',
    url: 'https://news.ycombinator.com',
    isLive: false,
  },
  {
    id: 't-news-3',
    source: 'Hacker News Live',
    time: '1h ago',
    title: 'Databricks Lakehouse Architectures Powering Human-Centric Behavioral Synthesis at Scale',
    summary: 'Synthesizing 40M+ longitudinal learning journeys enables generative discovery systems that adapt empathetically to human curiosity.',
    category: 'Behavioral Synthesis',
    url: 'https://news.ycombinator.com',
    isLive: false,
  },
  {
    id: 't-news-4',
    source: 'Stanford d.school / UIF',
    time: '2h ago',
    title: 'Stanford Innovation Fellows Champion the Hybrid Maker: Storytelling, Design & Code',
    summary: 'Cross-functional creative technologists who bridge computer engineering rigor with humor, optimism, and emotional depth outpace siloed teams.',
    category: 'Human-Centric Design',
    url: 'https://news.ycombinator.com',
    isLive: false,
  },
];

export const CURATED_TESLA_NEWS_BY_LANG = {
  en: CURATED_TESLA_NEWS,
  es: [
    {
      id: 't-news-1',
      source: 'OpenAI e Investigación de Frontera',
      time: 'hace 24m',
      title: 'Agentes Autónomos con Tool-Calling Convierten Preguntas Abiertas en Prototipos Funcionales',
      summary: 'Cómo los creadores híbridos combinan llamadas estructuradas a funciones de LLM con lienzos interactivos para crear experiencias participativas en horas.',
      category: 'Modelos de Frontera',
      url: 'https://news.ycombinator.com',
      isLive: false,
    },
    {
      id: 't-news-2',
      source: 'Aplicaciones Creativas',
      time: 'hace 42m',
      title: 'Shaders en WebGPU, WebRTC y Three.js Llevan Física Táctil y Visión Asistiva al Navegador',
      summary: 'Shaders de daltonización en tiempo real y física de resortes convierten el navegador estándar en un instrumento sensorial expresivo.',
      category: 'Experiencias Interactivas',
      url: 'https://news.ycombinator.com',
      isLive: false,
    },
    {
      id: 't-news-3',
      source: 'Hacker News en Vivo',
      time: 'hace 1h',
      title: 'Arquitecturas Databricks Lakehouse para Síntesis Conductual Centrada en las Personas',
      summary: 'Sintetizar más de 40M de trayectorias de aprendizaje permite crear sistemas de descubrimiento que responden con empatía a la curiosidad humana.',
      category: 'Síntesis Conductual',
      url: 'https://news.ycombinator.com',
      isLive: false,
    },
    {
      id: 't-news-4',
      source: 'Stanford d.school / UIF',
      time: 'hace 2h',
      title: 'Becarios de Innovación de Stanford Impulsan al Creador Híbrido: Narrativa, Diseño y Código',
      summary: 'Los tecnólogos creativos que unen rigor de ingeniería con humor, optimismo y profundidad emocional avanzan más rápido que los equipos en silos.',
      category: 'Diseño Centrado en las Personas',
      url: 'https://news.ycombinator.com',
      isLive: false,
    },
  ],
};

const TOPIC_KEY_MAP = {
  all: 'tesla_topic_all',
  ai: 'tesla_topic_ai',
  growth: 'tesla_topic_growth',
  tech: 'tesla_topic_tech',
};

const TOPIC_FALLBACKS = {
  all: 'All Signals',
  ai: 'Frontier AI',
  growth: 'Interactive Design',
  tech: 'Creative Code',
};

const TESLA_CLEANUPS = new WeakMap();

function _formatTemplate(template, vars = {}) {
  return String(template ?? '').replace(/\{([a-zA-Z0-9_]+)\}/g, (_, key) =>
    vars[key] !== undefined && vars[key] !== null ? String(vars[key]) : ''
  );
}

function _prefersReducedMotion() {
  return Boolean(
    typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)')?.matches
  );
}

function _threeLerp(a, b, alpha) {
  return a + (b - a) * alpha;
}

export class TeslaCockpitDashboard {
  constructor(app = null) {
    this.app = app;
    this.isOpen = false;
    this.activeTopic = 'all';
    this.newsItems = [...CURATED_TESLA_NEWS];
    this.isFetchingNews = false;
    this.newsAbortController = null;
    this.hasLoadedLiveNews = false;
    this.lastNewsSyncMs = 0;
    this.newsStatusNote = '';
    this.clockInterval = null;
    this.newsSyncInterval = null;
    this._liveTimer = null;
    this.currentPitchPx = 0;
    this.currentRollDeg = 0;

    this._controller = null;
    this._lightDismissCleanup = null;
    this._cleanupFn = null;
    this._battery = null;
    this._onBatteryChange = null;
    this._batteryState = null;
    this._lastGeo = null;
    this._newsStatusState = { kind: 'none', topic: 'all', status: null };
    this._liveNewsCache = [];
    this._lastAnnouncedMessage = '';
    this._destroyed = false;

    this.dom = this._queryDom();
  }

  _queryDom() {
    if (typeof document === 'undefined') return {};
    const horizonRing = document.getElementById('tesla-horizon-ring');
    return {
      container: document.getElementById('tesla-cockpit-hud'),
      btnClose: document.getElementById('btn-exit-tesla-cockpit'),
      clockDisplay: document.getElementById('tesla-clock-display'),
      weatherTemp: document.getElementById('tesla-weather-temp'),
      weatherIcon: document.getElementById('tesla-weather-icon'),
      gpsDist: document.getElementById('tesla-gps-dist'),
      battLevel: document.getElementById('tesla-batt-level'),
      horizonRing,
      horizonLine: horizonRing?.querySelector?.('.horizon-line') || null,
      pitchReadout: document.getElementById('tesla-pitch-readout'),
      rollReadout: document.getElementById('tesla-roll-readout'),
      gReadout: document.getElementById('tesla-g-readout'),
      gyroBadge: document.getElementById('tesla-gyro-badge'),
      newsMount: document.getElementById('tesla-news-mount'),
      btnRefreshNews: document.getElementById('btn-tesla-refresh-news'),
      newsSyncLabel: document.getElementById('tesla-news-sync-label'),
      btnOpenRecruiter: document.getElementById('btn-tesla-open-recruiter'),
      btnOpenWa: document.getElementById('btn-tesla-open-wa'),
      statusLive: document.getElementById('tesla-status-live'),
    };
  }

  _getCuratedNews() {
    const lang = getLanguage();
    return CURATED_TESLA_NEWS_BY_LANG[lang] || CURATED_TESLA_NEWS_BY_LANG.en;
  }

  _getTopicLabel(topic = this.activeTopic) {
    const key = TOPIC_KEY_MAP[topic] || TOPIC_KEY_MAP.all;
    const fallback = TOPIC_FALLBACKS[topic] || TOPIC_FALLBACKS.all;
    return t(key, fallback);
  }

  _composeStatusNote() {
    const state = this._newsStatusState || { kind: 'none', topic: 'all', status: null };
    const topicLabel = this._getTopicLabel(state.topic || this.activeTopic);
    if (state.kind === 'no_matches') {
      return _formatTemplate(
        t('tesla_news_no_matches', 'No live matches for {topic} — showing curated signal archive.'),
        { topic: topicLabel }
      );
    }
    if (state.kind === 'http_error') {
      return _formatTemplate(
        t('tesla_news_http_error', 'Live radar returned HTTP {status} — showing curated signal archive.'),
        { status: state.status ?? '' }
      );
    }
    if (state.kind === 'offline') {
      return t('tesla_news_offline', 'Showing curated signal archive (live radar offline).');
    }
    return '';
  }

  _composeNewsItems() {
    const curated = this._getCuratedNews();
    if (this._liveNewsCache.length > 0) {
      const liveSourceFallback = t('tesla_news_live_source', 'Hacker News Live');
      const liveSummaryTpl = t(
        'tesla_news_live_summary',
        'Trending discussion with {points} points and {comments} engineer comments.'
      );
      const liveItems = this._liveNewsCache.slice(0, 4).map((item) => ({
        id: item.id,
        source: item.author ? `HN / @${item.author}` : liveSourceFallback,
        time: this.formatTimeAgo(item.createdAtSec),
        title: item.title,
        summary: _formatTemplate(liveSummaryTpl, {
          points: item.points ?? 0,
          comments: item.comments ?? 0,
        }),
        category: String(item.topic || this.activeTopic).toUpperCase(),
        url: item.url,
        isLive: true,
      }));
      return [...liveItems, ...curated.slice(0, 2)];
    }
    return [...curated];
  }

  _renderBatteryDisplay() {
    if (!this.dom.battLevel) return;
    if (!this._batteryState) {
      this.dom.battLevel.textContent = t('tesla_batt_default', '98% Charged');
      return;
    }
    const { pct, charging } = this._batteryState;
    const key = charging ? 'tesla_batt_charging' : 'tesla_batt_discharging';
    const fallback = charging ? '{pct}% Charged (Charging)' : '{pct}% Charged (Discharging)';
    this.dom.battLevel.textContent = _formatTemplate(t(key, fallback), { pct });
  }

  _renderGpsDisplay() {
    if (!this.dom.gpsDist) return;
    const geo = this._lastGeo || this.app?.spatial?.geodesicTelemetry || null;
    if (!geo) {
      this.dom.gpsDist.textContent = t('tesla_gps_hq', '0 mi away (HQ)');
      return;
    }
    this._lastGeo = geo;
    this.dom.gpsDist.textContent = _formatTemplate(
      t('tesla_gps_distance', '{miles} mi away ({cardinal})'),
      { miles: geo.distanceMiles, cardinal: geo.cardinal }
    );
  }

  _renderGyroBadge() {
    if (!this.dom.gyroBadge) return;
    if (this.isOpen || this.app?.spatial) {
      const hasGyro = Boolean(this.app?.spatial?.hasGyro);
      this.dom.gyroBadge.textContent = hasGyro
        ? t('tesla_gyro_live', '6DoF GYRO LIVE')
        : t('tesla_gyro_cursor', 'CURSOR PARALLAX');
      return;
    }
    this.dom.gyroBadge.textContent = t('tesla_gyro_active', 'GYRO ACTIVE');
  }

  _renderSyncLabel() {
    if (!this.dom.newsSyncLabel) return;
    this.dom.newsSyncLabel.textContent = this.isFetchingNews
      ? t('tesla_sync_busy', 'Syncing...')
      : t('tesla_sync_idle', 'Sync');
  }

  refreshForLanguage() {
    if (this._destroyed) return;
    this._renderSyncLabel();
    this._renderGpsDisplay();
    this._renderBatteryDisplay();
    this._renderGyroBadge();
    if (this.isOpen) {
      this.updateClock();
    }
    this.renderNews();
  }

  init() {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;

    if (this._controller) {
      this.destroy();
    }

    this.dom = this._queryDom();
    if (!this.dom.container) return;

    if (TESLA_CLEANUPS.has(this.dom.container)) {
      TESLA_CLEANUPS.get(this.dom.container)?.();
    }

    this._destroyed = false;
    this._controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const signal = this._controller?.signal;
    const listenerOpts = signal ? { signal } : undefined;

    this.bindEvents(listenerOpts, signal);
    this.initBattery(signal);
    this.renderNews();

    const cleanup = () => this.destroy();
    this._cleanupFn = cleanup;
    TESLA_CLEANUPS.set(this.dom.container, cleanup);
  }

  bindEvents(listenerOpts, signal) {
    // 1. Exit Cockpit Button
    this.dom.btnClose?.addEventListener(
      'click',
      () => {
        this.close();
      },
      listenerOpts
    );

    // 2. Native <dialog> light-dismiss fallback (Safari) & close sync (no manual Escape handler)
    this._lightDismissCleanup = bindDialogLightDismissFallback(
      this.dom.container,
      () => this.close(),
      signal ? { signal } : undefined
    );
    this.dom.container.addEventListener(
      'close',
      () => {
        if (this.dom.container && 'returnValue' in this.dom.container) {
          this.dom.container.returnValue = '';
        }
        if (this.isOpen) {
          this._teardown({ triggerToast: true, playAudio: true });
        } else {
          this.dom.container?.classList?.remove('active');
        }
      },
      listenerOpts
    );

    // 3. News Filter Tabs (WAI-ARIA manual-activation tablist: arrows move focus, Enter/Space activates)
    const filterChips = Array.from(this.dom.container.querySelectorAll('.tesla-filter-chip'));
    filterChips.forEach((chip, idx) => {
      chip.addEventListener(
        'click',
        () => {
          const topic = chip.dataset?.topic || 'all';
          this.setTopic(topic);
        },
        listenerOpts
      );

      chip.addEventListener(
        'keydown',
        (e) => {
          if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
          e.preventDefault();
          const isRtl =
            document?.documentElement?.dir === 'rtl' ||
            Boolean(this.dom.container?.closest?.('[dir="rtl"]'));
          let nextIdx = idx;
          if (e.key === 'ArrowRight') {
            nextIdx = (idx + (isRtl ? -1 : 1) + filterChips.length) % filterChips.length;
          } else if (e.key === 'ArrowLeft') {
            nextIdx = (idx + (isRtl ? 1 : -1) + filterChips.length) % filterChips.length;
          } else if (e.key === 'Home') {
            nextIdx = 0;
          } else if (e.key === 'End') {
            nextIdx = filterChips.length - 1;
          }
          const targetTab = filterChips[nextIdx];
          if (targetTab) {
            targetTab.focus?.();
            targetTab.scrollIntoView?.({ block: 'nearest', inline: 'nearest', container: 'nearest' });
          }
        },
        listenerOpts
      );
    });

    // 4. Refresh News Button
    this.dom.btnRefreshNews?.addEventListener(
      'click',
      () => {
        this.fetchLiveNews(true, this.activeTopic);
      },
      listenerOpts
    );

    // 5. Quick Touch Pedals
    this.dom.btnOpenRecruiter?.addEventListener(
      'click',
      () => {
        this.close(false);
        this.app?.openRecruiterModal?.();
      },
      listenerOpts
    );

    this.dom.btnOpenWa?.addEventListener(
      'click',
      () => {
        this.app?.executiveChat?.open?.('tesla-pedal');
      },
      listenerOpts
    );

    // 6. Listen to Spatial Tilt for Artificial Horizon
    window.addEventListener(
      'novu:spatial-tilt',
      (e) => {
        if (!this.isOpen || this._destroyed) return;
        const { tiltX, tiltY } = e.detail || {};
        this.updateArtificialHorizon(tiltX, tiltY);
      },
      listenerOpts
    );

    // 7. Live locale switching without refetching network feeds
    window.addEventListener(
      'novu:language-changed',
      () => {
        this.refreshForLanguage();
      },
      listenerOpts
    );
  }

  announceStatus(message) {
    const liveEl = this.dom.statusLive;
    if (this._destroyed || !this.isOpen || !liveEl || !message || isLiveRegionBlocked(liveEl)) {
      return;
    }

    let announcement = String(message);
    if (announcement === this._lastAnnouncedMessage) {
      announcement += '\u00A0';
    }
    this._lastAnnouncedMessage = announcement;

    if (this._liveTimer) {
      clearTimeout(this._liveTimer);
      this._liveTimer = null;
    }
    liveEl.textContent = '';
    this._liveTimer = setTimeout(() => {
      this._liveTimer = null;
      if (this._destroyed || !this.isOpen || !this.dom.statusLive || isLiveRegionBlocked(this.dom.statusLive)) {
        return;
      }
      this.dom.statusLive.textContent = announcement;
    }, 20);
  }

  open() {
    if (typeof document === 'undefined' || !this.dom.container) return;
    audio?.confirm?.();

    this.isOpen = true;
    this.currentPitchPx = 0;
    this.currentRollDeg = 0;

    if (typeof this.dom.container.showModal === 'function') {
      try {
        if (!this.dom.container.open) this.dom.container.showModal();
      } catch (e) {
        this.dom.container.setAttribute('open', '');
      }
    } else {
      this.dom.container.setAttribute('open', '');
    }

    this.dom.container.classList.add('active');
    this.app?.updateTeslaButton?.(true);

    // Attempt browser fullscreen if user triggered
    try {
      if (document.documentElement?.requestFullscreen && !document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } catch (e) {}

    // Synchronize current weather if available
    if (this.app?.prWeather) {
      const w = this.app.prWeather;
      this.updateWeather(`${w.tempC}°C / ${w.tempF}°F`, w.cond?.split(' ')[0] || '☀️');
    }

    // Synchronize current GPS, battery, and gyro badge in active language
    this._lastGeo = this.app?.spatial?.geodesicTelemetry || null;
    this._renderGpsDisplay();
    this._renderBatteryDisplay();
    this._renderGyroBadge();
    this._renderSyncLabel();

    this.startClock();
    this.renderNews();

    if (!this.hasLoadedLiveNews || Date.now() - this.lastNewsSyncMs > 60000) {
      this.fetchLiveNews(false, this.activeTopic);
    }

    // Auto-sync news every 60s while cockpit is open
    if (this.newsSyncInterval) clearInterval(this.newsSyncInterval);
    this.newsSyncInterval = setInterval(() => {
      if (this.isOpen) this.fetchLiveNews(false, this.activeTopic);
    }, 60000);

    this.announceStatus(
      t('tesla_status_opened', 'Tesla Executive Cockpit opened. Press Escape to exit.')
    );
    logCandidateEvent('tesla_cockpit_opened', { view: this.app?.currentView || 'core' });
  }

  _teardown({ triggerToast = true, playAudio = true } = {}) {
    if (playAudio) audio?.click?.(900);
    this.isOpen = false;
    this.dom.container?.classList?.remove('active');
    this.app?.updateTeslaButton?.(false);

    if (this.newsAbortController) {
      try {
        this.newsAbortController.abort();
      } catch (_) {}
      this.newsAbortController = null;
    }

    this.isFetchingNews = false;
    const spin = this.dom.btnRefreshNews?.querySelector?.('.spin-icon');
    spin?.classList?.remove('spinning');
    this.dom.btnRefreshNews?.removeAttribute?.('aria-busy');
    this.dom.newsMount?.removeAttribute?.('aria-busy');
    this._renderSyncLabel();

    if (this.clockInterval) {
      clearInterval(this.clockInterval);
      this.clockInterval = null;
    }

    if (this.newsSyncInterval) {
      clearInterval(this.newsSyncInterval);
      this.newsSyncInterval = null;
    }

    if (this._liveTimer) {
      clearTimeout(this._liveTimer);
      this._liveTimer = null;
    }

    // Exit fullscreen if active
    try {
      if (typeof document !== 'undefined' && document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    } catch (e) {}

    if (triggerToast && typeof this.app?.showToast === 'function') {
      this.app.showToast(
        t('tesla_toast_closed', '✓ Tesla Cockpit Closed · Standard Viewport Restored')
      );
    }
  }

  close(triggerToast = true) {
    if (!this.dom.container) return;
    if (!this.isOpen && !this.dom.container.open) return;

    this._teardown({ triggerToast, playAudio: triggerToast });

    if (typeof this.dom.container.close === 'function') {
      try {
        if (this.dom.container.open) this.dom.container.close();
      } catch (e) {
        this.dom.container.removeAttribute('open');
      }
    } else {
      this.dom.container.removeAttribute('open');
    }
  }

  destroy() {
    this._destroyed = true;
    this._teardown({ triggerToast: false, playAudio: false });

    if (this._controller) {
      this._controller.abort();
      this._controller = null;
    }

    if (this._lightDismissCleanup) {
      this._lightDismissCleanup();
      this._lightDismissCleanup = null;
    }

    if (this._battery && this._onBatteryChange) {
      this._battery.removeEventListener?.('levelchange', this._onBatteryChange);
      this._battery.removeEventListener?.('chargingchange', this._onBatteryChange);
    }
    this._battery = null;
    this._onBatteryChange = null;

    if (this.dom.container && TESLA_CLEANUPS.get(this.dom.container) === this._cleanupFn) {
      TESLA_CLEANUPS.delete(this.dom.container);
    }
    this._cleanupFn = null;
  }

  startClock() {
    if (this.clockInterval) clearInterval(this.clockInterval);
    this.updateClock();
    this.clockInterval = setInterval(() => {
      if (this.isOpen) {
        this.updateClock();
      }
    }, 1000);
  }

  updateClock() {
    if (!this.dom.clockDisplay || !this.isOpen) return;
    const now = new Date();
    const locale = getLanguage() === 'es' ? 'es-PR' : 'en-US';
    this.dom.clockDisplay.textContent = now.toLocaleTimeString(locale, {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
      timeZone: 'America/Puerto_Rico',
    });
  }

  initBattery(signal) {
    if (typeof navigator === 'undefined' || !('getBattery' in navigator) || typeof navigator.getBattery !== 'function') {
      return;
    }
    const listenerOpts = signal ? { signal } : undefined;
    navigator
      .getBattery()
      .then((battery) => {
        if (this._destroyed || signal?.aborted || !battery) return;
        const updateBatt = () => {
          if (this._destroyed || signal?.aborted) return;
          this._batteryState = {
            pct: Math.round(battery.level * 100),
            charging: Boolean(battery.charging),
          };
          this._renderBatteryDisplay();
        };
        this._battery = battery;
        this._onBatteryChange = updateBatt;
        updateBatt();
        battery.addEventListener?.('levelchange', updateBatt, listenerOpts);
        battery.addEventListener?.('chargingchange', updateBatt, listenerOpts);
      })
      .catch(() => {});
  }

  updateWeather(tempStr, icon = '☀️') {
    if (this.dom.weatherTemp) this.dom.weatherTemp.textContent = tempStr;
    if (this.dom.weatherIcon) this.dom.weatherIcon.textContent = icon;
  }

  updateArtificialHorizon(tiltX = 0, tiltY = 0) {
    if (!this.dom.horizonRing) return;

    const safeTiltX = Number.isFinite(tiltX) ? tiltX : 0;
    const safeTiltY = Number.isFinite(tiltY) ? tiltY : 0;

    if (_prefersReducedMotion()) {
      this.dom.horizonRing.style.transform = '';
      if (this.dom.horizonLine) {
        this.dom.horizonLine.style.transform = '';
      }
    } else {
      // Smooth Pitch: vertical offset of horizon line (-38 to +38px)
      // Smooth Roll: rotation in degrees (-28 to +28 deg)
      this.currentPitchPx = _threeLerp(this.currentPitchPx, -safeTiltY * 38, 0.2);
      this.currentRollDeg = _threeLerp(this.currentRollDeg, safeTiltX * 28, 0.2);

      this.dom.horizonRing.style.transform = `rotate(${this.currentRollDeg.toFixed(2)}deg)`;
      if (this.dom.horizonLine) {
        this.dom.horizonLine.style.transform = `translateY(${this.currentPitchPx.toFixed(2)}px)`;
      }
    }

    if (this.dom.pitchReadout) {
      this.dom.pitchReadout.textContent = `${(safeTiltY * 30).toFixed(1)}°`;
    }
    if (this.dom.rollReadout) {
      this.dom.rollReadout.textContent = `${(safeTiltX * 30).toFixed(1)}°`;
    }
    if (this.dom.gReadout) {
      const inertialG = 1 + Math.hypot(safeTiltX, safeTiltY) * 0.35;
      this.dom.gReadout.textContent = `${inertialG.toFixed(2)} G`;
    }
  }

  setTopic(topic) {
    audio?.click?.(1300);
    this.activeTopic = topic;

    let activeChip = null;
    this.dom.container?.querySelectorAll('.tesla-filter-chip').forEach((c) => {
      const isActive = (c.dataset?.topic || 'all') === topic;
      c.classList.toggle('active', isActive);
      c.setAttribute('aria-selected', String(isActive));
      c.setAttribute('tabindex', isActive ? '0' : '-1');
      if (isActive) activeChip = c;
    });

    if (activeChip) {
      if (activeChip.id && this.dom.newsMount) {
        this.dom.newsMount.setAttribute('aria-labelledby', activeChip.id);
      }
      activeChip.scrollIntoView?.({ block: 'nearest', inline: 'nearest', container: 'nearest' });
    }

    this.fetchLiveNews(true, topic);
  }

  async fetchLiveNews(playAudio = true, topic = this.activeTopic) {
    if (this.newsAbortController) {
      try {
        this.newsAbortController.abort();
      } catch (_) {}
    }

    const controller = new AbortController();
    this.newsAbortController = controller;
    this.isFetchingNews = true;
    if (playAudio) audio?.click?.(1400);

    const spin = this.dom.btnRefreshNews?.querySelector?.('.spin-icon');
    spin?.classList?.add('spinning');
    this.dom.btnRefreshNews?.setAttribute?.('aria-busy', 'true');
    this.dom.newsMount?.setAttribute?.('aria-busy', 'true');
    this._renderSyncLabel();

    const topicQueries = {
      all: 'artificial intelligence OR creative coding OR webgl',
      ai: 'artificial intelligence OR LLM OR agents',
      growth: 'interactive design OR accessibility OR storytelling',
      tech: 'software engineering OR typescript OR rust OR python',
    };

    const query = topicQueries[topic] || topicQueries.all;
    let timeoutId = null;
    let syncedLive = false;

    try {
      timeoutId = setTimeout(() => controller.abort(new Error('timeout')), 6000);
      const res = await fetch(
        `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&tags=story&hitsPerPage=6`,
        { signal: controller.signal }
      );
      if (res.ok) {
        const data = await res.json();
        const liveRaw = Array.isArray(data.hits)
          ? data.hits
              .filter((h) => h && h.title && (h.url || h.story_url))
              .map((h, i) => ({
                id: `live-${h.objectID || i}`,
                author: h.author || '',
                createdAtSec: h.created_at_i || 0,
                title: h.title,
                points: h.points || 0,
                comments: h.num_comments || 0,
                topic,
                url: h.url || h.story_url || `https://news.ycombinator.com/item?id=${h.objectID}`,
              }))
          : [];

        if (liveRaw.length > 0) {
          this._liveNewsCache = liveRaw;
          this._newsStatusState = { kind: 'none', topic, status: null };
          this.hasLoadedLiveNews = true;
          this.lastNewsSyncMs = Date.now();
          syncedLive = true;
        } else {
          this._liveNewsCache = [];
          this._newsStatusState = { kind: 'no_matches', topic, status: null };
        }
      } else {
        this._liveNewsCache = [];
        this._newsStatusState = { kind: 'http_error', topic, status: res.status };
      }
    } catch (e) {
      if (e?.name === 'AbortError' && this.newsAbortController !== controller) {
        return;
      }
      this._liveNewsCache = [];
      this._newsStatusState = { kind: 'offline', topic, status: null };
      console.warn('Tesla news fetch notice:', e);
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
      if (this.newsAbortController !== controller) return;

      this.newsAbortController = null;
      this.isFetchingNews = false;
      spin?.classList?.remove('spinning');
      this.dom.btnRefreshNews?.removeAttribute?.('aria-busy');
      this.dom.newsMount?.removeAttribute?.('aria-busy');
      this._renderSyncLabel();
      this.renderNews();

      if (playAudio && !this._destroyed) {
        const topicLabel = this._getTopicLabel(topic);
        const tpl = syncedLive
          ? t('tesla_status_synced', '{topic} radar synced with {count} signals.')
          : t('tesla_status_curated', '{topic} showing {count} curated signals.');
        this.announceStatus(
          _formatTemplate(tpl, { topic: topicLabel, count: this.newsItems.length })
        );
      }
    }
  }

  renderNews() {
    this.newsItems = this._composeNewsItems();
    this.newsStatusNote = this._composeStatusNote();
    if (!this.dom.newsMount) return;

    const liveLabel = t('tesla_news_badge_live', 'LIVE STREAM');
    const curatedLabel = t('tesla_news_badge_curated', 'CURATED ARCHIVE');

    const statusHtml = this.newsStatusNote
      ? `<div class="tesla-news-status">${this.escapeHtml(this.newsStatusNote)}</div>`
      : '';

    const cardsHtml = this.newsItems
      .map(
        (news) => `
        <article class="tesla-news-card">
          <div class="tn-top-row">
            <span class="tn-source">${this.escapeHtml(news.source)}</span>
            <span class="tn-time">${this.escapeHtml(news.time)}</span>
          </div>
          <a href="${this.escapeHtml(this.sanitizeUrl(news.url))}" target="_blank" rel="noopener noreferrer" class="tn-title-link">
            <span>${this.escapeHtml(news.title)}</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
          </a>
          <p class="tn-summary">${this.escapeHtml(news.summary)}</p>
          <div class="tn-footer">
            <span class="tn-category">#${this.escapeHtml(news.category)}</span>
            <span class="tn-pulse-tag ${news.isLive ? '' : 'is-curated'}"><span aria-hidden="true">●</span> ${this.escapeHtml(news.isLive ? liveLabel : curatedLabel)}</span>
          </div>
        </article>
      `
      )
      .join('');

    this.dom.newsMount.innerHTML = statusHtml + cardsHtml;
  }

  formatTimeAgo(timestampSeconds) {
    if (!timestampSeconds) return t('tesla_time_just_now', 'Just now');
    const seconds = Math.max(0, Math.floor(Date.now() / 1000 - timestampSeconds));
    if (seconds < 60) {
      return _formatTemplate(t('tesla_time_sec', '{n}s ago'), { n: seconds });
    }
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) {
      return _formatTemplate(t('tesla_time_min', '{n}m ago'), { n: minutes });
    }
    const hours = Math.floor(minutes / 60);
    if (hours < 24) {
      return _formatTemplate(t('tesla_time_hr', '{n}h ago'), { n: hours });
    }
    return _formatTemplate(t('tesla_time_day', '{n}d ago'), { n: Math.floor(hours / 24) });
  }

  escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  sanitizeUrl(url) {
    if (!url) return '#';
    try {
      const parsed = new URL(url);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.href;
      }
    } catch (e) {}
    return '#';
  }
}
