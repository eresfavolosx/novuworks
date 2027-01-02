// ─────────────────────────────────────────────────────────────
//  Fabián Vélez Vicente — Executive Thought Leadership & Intel Radar
//  Better than LinkedIn: 100% signal, zero noise, interactive Databricks/PySpark
//  code execution, verified case metrics, and real-time MarTech API feeds.
// ─────────────────────────────────────────────────────────────

import './intel-feed.css';
import { INTEL_POSTS, INDUSTRY_PULSE_METRICS, CURATED_INDUSTRY_NEWS } from './data.js';
import { audio } from './audio.js';
import { getLanguage, t } from './i18n.js';
import { copyTextToClipboard, isLiveRegionBlocked } from './utils.js';

export const INTEL_PULSE_METRICS_BY_LANG = {
  en: INDUSTRY_PULSE_METRICS,
  es: [
    { name: 'Paridad Tool-Calling de Modelos de Frontera', value: '99.4%', status: 'Óptimo', color: '#4ade80' },
    { name: 'Estabilidad de Cuadros WebGL / WebRTC', value: 'WebGL', status: 'Bloqueado', color: '#38bdf8' },
    { name: 'Aceleración de Prototipado Generativo', value: '3.2x', status: 'Alto Ritmo', color: '#d4af37' },
    { name: 'Latencia de Síntesis Conductual en Databricks', value: '142ms', status: 'Velocidad Máxima', color: '#a855f7' },
  ],
};

export const CURATED_INTEL_NEWS_BY_LANG = {
  en: CURATED_INDUSTRY_NEWS,
  es: [
    {
      id: 'news-01',
      source: 'OpenAI Creative & Frontier Lab',
      time: 'hace 2 horas',
      title: 'Salidas estructuradas y orquestación multiherramienta desbloquean prototipos interactivos expresivos',
      summary: 'La validación determinista de esquemas JSON permite vincular el razonamiento de modelos de frontera directo a componentes WebGL e interfaces en tiempo real.',
      category: 'Modelos de Frontera e Interfaz',
      url: 'https://platform.openai.com/docs/guides/structured-outputs',
    },
    {
      id: 'news-02',
      source: 'Creative Computing Digest',
      time: 'hace 5 horas',
      title: 'WebGPU y grafos de shaders en Three.js llevan física de partículas de nivel cine al navegador',
      summary: 'Los shaders de cómputo acelerados por hardware permiten simular decenas de miles de partículas reactivas en dispositivos móviles.',
      category: 'Lienzo Interactivo',
      url: 'https://threejs.org',
    },
    {
      id: 'news-03',
      source: 'Multimodal AI Report',
      time: 'hace 12 horas',
      title: 'APIs de voz y visión en tiempo real transforman la accesibilidad asistiva en la web abierta',
      summary: 'Combinar video WebRTC con modelos multimodales de baja latencia impulsa nuevas herramientas asistivas para daltonismo y accesibilidad sensorial.',
      category: 'IA Centrada en Personas',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API',
    },
    {
      id: 'news-04',
      source: 'Data & Behavior Synthesis',
      time: 'hace 1 día',
      title: 'Delta Lake 3.0 UniForm acelera la síntesis longitudinal de trayectorias humanas',
      summary: 'Formatos unificados de lakehouse permiten consultar 40M+ sesiones conductuales en menos de 150ms para entender cómo las personas aprenden y exploran.',
      category: 'Síntesis Conductual',
      url: 'https://www.databricks.com/product/delta-lake',
    },
    {
      id: 'news-05',
      source: 'Physical-Digital Interfaces',
      time: 'hace 2 días',
      title: 'Web NFC y sensores espaciales conectan objetos físicos con prototipos en el navegador',
      summary: 'La programación directa de chips NDEF y giroscopios 6DoF permite convertir objetos cotidianos en experiencias web táctiles sin apps nativas.',
      category: 'Prototipos Táctiles',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/Web_NFC_API',
    },
  ],
};

const FEED_FILTERS = [
  { id: 'all', labelKey: 'intel_filter_all', fallback: `All Lab Notes (${INTEL_POSTS.length})` },
  { id: 'Frontier Models', labelKey: 'intel_filter_frontier', fallback: 'Frontier Models' },
  { id: 'Human-Centric Design', labelKey: 'intel_filter_design', fallback: 'Human-Centric Design' },
  { id: 'Tool-Calling', labelKey: 'intel_filter_tools', fallback: 'Tool-Calling' },
  { id: 'Synthesis', labelKey: 'intel_filter_synthesis', fallback: 'Synthesis' },
];

const RADAR_TOPICS = [
  {
    id: 'growth',
    icon: '🎨',
    labelKey: 'intel_radar_topic_growth',
    labelFallback: 'Design',
    query: 'interactive design OR webgl OR accessibility',
    streamKey: 'intel_radar_stream_growth',
    streamFallback: 'Interactive Design Stream',
  },
  {
    id: 'ai',
    icon: '🤖',
    labelKey: 'intel_radar_topic_ai',
    labelFallback: 'Frontier AI',
    query: 'claude OR anthropic OR openai OR agentic',
    streamKey: 'intel_radar_stream_ai',
    streamFallback: 'Frontier AI & Agents Stream',
  },
  {
    id: 'data',
    icon: '📊',
    labelKey: 'intel_radar_topic_data',
    labelFallback: 'Synthesis',
    query: 'databricks OR pyspark OR sql synthesis',
    streamKey: 'intel_radar_stream_data',
    streamFallback: 'Behavioral Synthesis Stream',
  },
  {
    id: 'tech',
    icon: '⚡',
    labelKey: 'intel_radar_topic_tech',
    labelFallback: 'WebGL/Code',
    query: 'creative coding OR threejs OR webrtc',
    streamKey: 'intel_radar_stream_tech',
    streamFallback: 'Creative Coding & WebGL Stream',
  },
];

const REACTION_META = [
  { key: 'insightful', emoji: '💡', labelKey: 'intel_react_insightful_label', labelFallback: 'Insight', titleKey: 'intel_react_insightful_title', titleFallback: 'Insightful Framework' },
  { key: 'applaud', emoji: '👏', labelKey: 'intel_react_applaud_label', labelFallback: 'Applaud', titleKey: 'intel_react_applaud_title', titleFallback: 'Applaud Execution' },
  { key: 'scale', emoji: '🚀', labelKey: 'intel_react_scale_label', labelFallback: 'Scale', titleKey: 'intel_react_scale_title', titleFallback: 'Ready to Scale' },
  { key: 'bookmarked', emoji: '🔖', labelKey: 'intel_react_bookmarked_label', labelFallback: 'Save', titleKey: 'intel_react_bookmarked_title', titleFallback: 'Bookmark Insight' },
];

const SLA_ROWS = [
  { nameKey: 'intel_sla_row1_name', nameFallback: 'JobHelper LLM Rubric Engine', metricKey: 'intel_sla_row1_metric', metricFallback: '99.98% · 24ms' },
  { nameKey: 'intel_sla_row2_name', nameFallback: 'Picta WebRTC Shader Lens', metricKey: 'intel_sla_row2_metric', metricFallback: 'On-Device' },
  { nameKey: 'intel_sla_row3_name', nameFallback: 'Databricks Delta Lake Synthesis', metricKey: 'intel_sla_row3_metric', metricFallback: '142ms Execution' },
  { nameKey: 'intel_sla_row4_name', nameFallback: 'Tocaito Web NFC Hardware Bridge', metricKey: 'intel_sla_row4_metric', metricFallback: '<300ms Tap' },
  { nameKey: 'intel_sla_row5_name', nameFallback: 'BizPay & Hackea Cloud Run Nodes', metricKey: 'intel_sla_row5_metric', metricFallback: '100% Uptime' },
];

const COPY_ICON_PATHS = '<rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>';
const CHECK_ICON_PATHS = '<polyline points="20 6 9 17 4 12"></polyline>';
const ERROR_ICON_PATHS = '<circle cx="12" cy="12" r="9"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line>';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const INTEL_FEED_CLEANUPS = new WeakMap();

function _formatTemplate(template, vars = {}) {
  return String(template || '').replace(/\{(\w+)\}/g, (_, key) =>
    Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : `{${key}}`
  );
}

function _normalizeSearchText(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function _supportsUserInvalid() {
  try {
    return typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('selector(:user-invalid)');
  } catch {
    return false;
  }
}

export class IntelFeed {
  constructor(containerEl, showToastFn = null) {
    this.container = containerEl || null;
    this.showToast = showToastFn || ((msg) => console.log(msg));
    this.activeFilter = 'all';
    this.searchQuery = '';
    this.expandedPostIds = new Set(['post-01']); // First post expanded by default
    this.radarTopic = 'growth';
    this.isFetchingLiveNews = false;
    this.newsAbortController = null;
    this._abortController = typeof AbortController !== 'undefined' ? new AbortController() : null;
    this._manualCleanups = [];
    this._destroyed = false;
    this._liveNewsCache = [];
    this._newsStatusState = { kind: 'none', topic: 'growth', status: null };
    this._lastSyncedLive = false;
    this._liveTimer = null;
    this._searchAnnounceTimer = null;
    this._lastAnnouncedMessage = '';
    this._lastCopyTipMessage = '';
    this._copyTimers = new WeakMap();
    this._reactionTimers = new WeakMap();
    this._trackedTimers = new Set();
    this._nlTouched = false;
    this._nlBlurred = false;
    this._nlDraftEmail = '';
    this.lastLiveSync = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    this.newsItems = [...this._getCuratedNews()];
    this.newsStatusNote = '';

    // Load stored reactions or initialize defaults
    this.reactions = this.loadReactions();
    this.userReactions = this.loadUserReactions();

    if (!this.container || typeof document === 'undefined') {
      return;
    }

    const previousCleanup = INTEL_FEED_CLEANUPS.get(this.container);
    if (typeof previousCleanup === 'function') {
      previousCleanup();
    }

    this._cleanupFn = () => this.destroy();
    INTEL_FEED_CLEANUPS.set(this.container, this._cleanupFn);

    this.render();
    this.bindEvents();
    this.fetchLiveNews(false); // background initial live sync
  }

  _trackTimer(fn, ms) {
    const id = setTimeout(() => {
      this._trackedTimers.delete(id);
      if (this._destroyed) return;
      fn();
    }, ms);
    this._trackedTimers.add(id);
    return id;
  }

  _clearTrackedTimer(id) {
    if (!id) return;
    clearTimeout(id);
    this._trackedTimers.delete(id);
  }

  _addListener(target, type, handler, options) {
    if (!target || typeof target.addEventListener !== 'function') return;
    if (this._abortController) {
      const opts = typeof options === 'boolean'
        ? { capture: options, signal: this._abortController.signal }
        : { ...(options || {}), signal: this._abortController.signal };
      target.addEventListener(type, handler, opts);
    } else {
      target.addEventListener(type, handler, options);
      this._manualCleanups.push(() => target.removeEventListener?.(type, handler, options));
    }
  }

  destroy() {
    if (this._destroyed) return;
    this._destroyed = true;

    if (this.newsAbortController) {
      try {
        this.newsAbortController.abort();
      } catch (_) {}
      this.newsAbortController = null;
    }

    if (this._abortController) {
      try {
        this._abortController.abort();
      } catch (_) {}
      this._abortController = null;
    }

    for (const cleanup of this._manualCleanups) {
      try {
        cleanup();
      } catch (_) {}
    }
    this._manualCleanups = [];

    if (this._searchAnnounceTimer) {
      clearTimeout(this._searchAnnounceTimer);
      this._searchAnnounceTimer = null;
    }
    if (this._liveTimer) {
      clearTimeout(this._liveTimer);
      this._liveTimer = null;
    }
    for (const timerId of this._trackedTimers) {
      clearTimeout(timerId);
    }
    this._trackedTimers.clear();

    if (this.container && INTEL_FEED_CLEANUPS.get(this.container) === this._cleanupFn) {
      INTEL_FEED_CLEANUPS.delete(this.container);
    }
  }

  _getCuratedNews() {
    const lang = getLanguage();
    return CURATED_INTEL_NEWS_BY_LANG[lang] || CURATED_INTEL_NEWS_BY_LANG.en;
  }

  _getPulseMetrics() {
    const lang = getLanguage();
    return INTEL_PULSE_METRICS_BY_LANG[lang] || INTEL_PULSE_METRICS_BY_LANG.en;
  }

  _getFilterLabel(filterId) {
    const entry = FEED_FILTERS.find((f) => f.id === filterId);
    if (!entry) return filterId;
    const raw = t(entry.labelKey, entry.fallback);
    return _formatTemplate(raw, { count: INTEL_POSTS.length });
  }

  _getTopicConfig(topicId = this.radarTopic) {
    return RADAR_TOPICS.find((item) => item.id === topicId) || RADAR_TOPICS[0];
  }

  _getTopicLabel(topicId = this.radarTopic) {
    const cfg = this._getTopicConfig(topicId);
    return t(cfg.labelKey, cfg.labelFallback);
  }

  _getTopicStreamLabel(topicId = this.radarTopic) {
    const cfg = this._getTopicConfig(topicId);
    return t(cfg.streamKey, cfg.streamFallback);
  }

  _getNoteNoun(count) {
    return count === 1
      ? t('intel_note_singular', 'lab note')
      : t('intel_note_plural', 'lab notes');
  }

  _composeStatusNote() {
    const state = this._newsStatusState || { kind: 'none', topic: this.radarTopic, status: null };
    const topicStream = this._getTopicStreamLabel(state.topic || this.radarTopic);
    if (state.kind === 'no_matches') {
      return _formatTemplate(
        t('intel_news_no_matches', 'No live Algolia stories matched "{topic}" — showing curated signal archive.'),
        { topic: topicStream }
      );
    }
    if (state.kind === 'http_error') {
      return _formatTemplate(
        t('intel_news_http_error', 'Live stream unavailable (HTTP {status}) — showing curated signal archive.'),
        { status: state.status ?? '' }
      );
    }
    if (state.kind === 'offline') {
      return t('intel_news_offline', 'Offline or API timeout — showing curated signal archive.');
    }
    return '';
  }

  _composeNewsItems() {
    const curated = this._getCuratedNews();
    if (this._liveNewsCache.length > 0) {
      const liveSourceFallback = t('intel_news_live_source', 'Hacker News Live');
      const liveSummaryTpl = t(
        'intel_news_live_summary',
        'Live trending discussion with {points} points and {comments} engineer comments.'
      );
      const liveItems = this._liveNewsCache.slice(0, 4).map((item) => ({
        id: item.id,
        source: item.author ? `HN / @${item.author}` : liveSourceFallback,
        time: this.formatRelativeTime(item.createdAtSec),
        title: item.title,
        summary: _formatTemplate(liveSummaryTpl, {
          points: item.points ?? 0,
          comments: item.comments ?? 0,
        }),
        category: this._getTopicStreamLabel(item.topic || this.radarTopic),
        url: item.url,
      }));
      return [...liveItems, ...curated.slice(0, 2)];
    }
    return [...curated];
  }

  loadReactions() {
    const defaults = {};
    INTEL_POSTS.forEach((p) => {
      defaults[p.id] = { ...p.reactions };
    });

    if (typeof localStorage === 'undefined' || typeof localStorage.getItem !== 'function') {
      return defaults;
    }

    try {
      const stored = localStorage.getItem('fv_intel_reactions');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          INTEL_POSTS.forEach((p) => {
            const savedForPost = parsed[p.id];
            if (savedForPost && typeof savedForPost === 'object' && !Array.isArray(savedForPost)) {
              Object.keys(defaults[p.id]).forEach((key) => {
                const val = Number(savedForPost[key]);
                if (Number.isFinite(val) && val >= 0) {
                  defaults[p.id][key] = val;
                }
              });
            }
          });
          return defaults;
        }
      }
    } catch {
      // ignore storage errors
    }
    return defaults;
  }

  saveReactions() {
    if (typeof localStorage === 'undefined' || typeof localStorage.setItem !== 'function') return;
    try {
      localStorage.setItem('fv_intel_reactions', JSON.stringify(this.reactions));
    } catch {
      // ignore storage errors
    }
  }

  loadUserReactions() {
    if (typeof localStorage === 'undefined' || typeof localStorage.getItem !== 'function') {
      return {};
    }
    try {
      const stored = localStorage.getItem('fv_intel_user_reactions');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // ignore storage errors
    }
    return {};
  }

  saveUserReactions() {
    if (typeof localStorage === 'undefined' || typeof localStorage.setItem !== 'function') return;
    try {
      localStorage.setItem('fv_intel_user_reactions', JSON.stringify(this.userReactions));
    } catch {
      // ignore storage errors
    }
  }

  _isLiveAnnouncementSuppressed(liveEl) {
    if (this._destroyed || !liveEl) return true;
    if (isLiveRegionBlocked(liveEl)) return true;
    if (this.container?.closest?.('.viewport-view.hidden, [hidden]')) return true;
    return false;
  }

  announceStatus(message, debounceMs = 0) {
    if (this._searchAnnounceTimer) {
      clearTimeout(this._searchAnnounceTimer);
      this._searchAnnounceTimer = null;
    }
    if (this._liveTimer) {
      clearTimeout(this._liveTimer);
      this._liveTimer = null;
    }
    if (this._destroyed || !message) return;

    const initialLiveEl = this.container?.querySelector('[data-intel-status]');
    if (this._isLiveAnnouncementSuppressed(initialLiveEl)) return;

    let announcement = String(message);
    if (announcement === this._lastAnnouncedMessage) {
      announcement += '\u00A0';
    }
    this._lastAnnouncedMessage = announcement;

    const dispatch = () => {
      const liveEl = this.container?.querySelector('[data-intel-status]');
      if (this._isLiveAnnouncementSuppressed(liveEl)) return;
      liveEl.textContent = '';
      this._liveTimer = setTimeout(() => {
        this._liveTimer = null;
        const target = this.container?.querySelector('[data-intel-status]');
        if (this._isLiveAnnouncementSuppressed(target)) return;
        target.textContent = announcement;
      }, 20);
    };

    if (debounceMs > 0) {
      this._searchAnnounceTimer = setTimeout(() => {
        this._searchAnnounceTimer = null;
        dispatch();
      }, debounceMs);
    } else {
      dispatch();
    }
  }

  getFilteredPosts() {
    const filterNorm = _normalizeSearchText(this.activeFilter);
    const queryNorm = _normalizeSearchText(this.searchQuery).trim();

    return INTEL_POSTS.filter((post) => {
      const matchesFilter =
        this.activeFilter === 'all' ||
        post.tags.some((tag) => _normalizeSearchText(tag).includes(filterNorm));

      const matchesSearch =
        !queryNorm ||
        _normalizeSearchText(post.title).includes(queryNorm) ||
        _normalizeSearchText(post.summary).includes(queryNorm) ||
        _normalizeSearchText(post.author?.name).includes(queryNorm) ||
        _normalizeSearchText(post.author?.badge).includes(queryNorm) ||
        post.tags.some((tag) => _normalizeSearchText(tag).includes(queryNorm));

      return matchesFilter && matchesSearch;
    });
  }

  refreshForLanguage() {
    if (this._destroyed || !this.container) return;

    // Preserve transient form state and focus target across live re-render
    const prevNlInput = this.container.querySelector('#nl-email-input');
    if (prevNlInput && typeof prevNlInput.value === 'string') {
      this._nlDraftEmail = prevNlInput.value;
    }

    const activeEl = typeof document !== 'undefined' ? document.activeElement : null;
    const activeId = activeEl && this.container.contains?.(activeEl) ? activeEl.id || null : null;

    this.newsItems = this._composeNewsItems();
    this.newsStatusNote = this._composeStatusNote();
    this.render();

    const restoredNlInput = this.container.querySelector('#nl-email-input');
    if (restoredNlInput && this._nlDraftEmail) {
      restoredNlInput.value = this._nlDraftEmail;
    }
    if (restoredNlInput && (this._nlTouched || this._nlBlurred)) {
      this._syncNewsletterValidation(restoredNlInput, { announce: false });
    }

    if (activeId) {
      const nextTarget = this.container.querySelector(`#${activeId}`);
      nextTarget?.focus?.({ preventScroll: true });
    }
  }

  render() {
    if (!this.container) return;

    const pulseMetrics = this._getPulseMetrics();
    const syncText = this._lastSyncedLive
      ? _formatTemplate(t('intel_radar_synced', 'Synced: {time}'), { time: this.lastLiveSync })
      : _formatTemplate(t('intel_radar_curated', 'Curated: {time}'), { time: this.lastLiveSync });
    const syncBtnLabel = this.isFetchingLiveNews
      ? t('intel_radar_syncing_btn', 'Syncing...')
      : t('intel_radar_sync_btn', 'Sync API');

    this.container.innerHTML = `
      <div class="intel-feed-wrapper">
        <!-- Executive Header & Open Notebook Banner -->
        <header class="feed-top-header">
          <div class="feed-title-block">
            <div class="feed-kicker-row">
              <span class="feed-kicker">${this.escapeHtml(t('intel_kicker', 'CREATIVE TECHNOLOGY LAB NOTES & FRONTIER PULSE'))}</span>
              <span class="feed-live-badge">
                <span class="pulse-radar-dot" aria-hidden="true"></span>
                <span>${this.escapeHtml(t('intel_live_badge', 'Live Feed Active'))}</span>
              </span>
            </div>
            <h1 class="feed-main-heading">${this.escapeHtml(t('intel_heading', 'Frontier Experiments & Creative Tech Notes'))}</h1>
            <p class="feed-main-sub">
              ${this.escapeHtml(t('intel_subtitle', 'An open notebook of interactive prototyping playbooks, frontier model tool-calling architectures, sensory WebGL/WebRTC experiments, and live research signals.'))}
            </p>
          </div>

          <!-- Open Notebook Value Matrix -->
          <div class="linkedin-killer-card">
            <div class="lk-header">
              <span class="lk-title">${this.escapeHtml(t('intel_adv_title', 'THE OPEN NOTEBOOK ADVANTAGE'))}</span>
              <span class="lk-tag">${this.escapeHtml(t('intel_adv_tag', '100% Craft · 0% Noise'))}</span>
            </div>
            <div class="lk-grid">
              <div class="lk-pill">
                <span class="lk-icon" aria-hidden="true">⚡</span>
                <span class="lk-text"><strong>${this.escapeHtml(t('intel_adv_1_strong', 'Working Prototypes First:'))}</strong> ${this.escapeHtml(t('intel_adv_1_body', 'Open-source architectures and interactive sandboxes instead of surface-level buzzwords.'))}</span>
              </div>
              <div class="lk-pill">
                <span class="lk-icon" aria-hidden="true">📊</span>
                <span class="lk-text"><strong>${this.escapeHtml(t('intel_adv_2_strong', 'Executable Code & Shaders:'))}</strong> ${this.escapeHtml(t('intel_adv_2_body', 'Real Databricks SQL synthesis, GLSL Daltonization matrices, and TypeScript agents rendered natively.'))}</span>
              </div>
              <div class="lk-pill">
                <span class="lk-icon" aria-hidden="true">🔒</span>
                <span class="lk-text"><strong>${this.escapeHtml(t('intel_adv_3_strong', 'Direct Maker Access:'))}</strong> ${this.escapeHtml(t('intel_adv_3_body', 'Instant collaboration and creative brainstorming with zero gatekeeping.'))}</span>
              </div>
              <div class="lk-pill">
                <span class="lk-icon" aria-hidden="true">🌐</span>
                <span class="lk-text"><strong>${this.escapeHtml(t('intel_adv_4_strong', 'Live Research Signals:'))}</strong> ${this.escapeHtml(t('intel_adv_4_body', 'Continuous telemetry across frontier LLMs, WebGPU/WebGL graphics, and assistive computing.'))}</span>
              </div>
            </div>
          </div>

          <!-- Real-Time Industry Telemetry Ticker Ribbon -->
          <div class="industry-pulse-ticker">
            <div class="pulse-ticker-inner">
              <span class="pulse-label">${this.escapeHtml(t('intel_pulse_label', 'LIVE FRONTIER PROTOTYPE TELEMETRY:'))}</span>
              <div class="pulse-chips-row" tabindex="0" role="region" aria-label="${this.escapeHtml(t('intel_pulse_region_aria', 'Live Frontier Prototype Telemetry'))}">
                ${pulseMetrics
                  .map(
                    (m) => `
                  <div class="pulse-chip">
                    <span class="chip-name">${this.escapeHtml(m.name)}:</span>
                    <span class="chip-val" style="color: ${this.escapeHtml(m.color)}; font-weight: 800;">${this.escapeHtml(m.value)}</span>
                    <span class="chip-status">(${this.escapeHtml(m.status)})</span>
                  </div>
                `
                  )
                  .join('')}
              </div>
            </div>
          </div>
        </header>

        <!-- Verified LinkedIn Profile & Live Post Mirror Banner -->
        <section class="linkedin-live-mirror-banner" aria-label="${this.escapeHtml(t('intel_linkedin_region_aria', 'LinkedIn Verified Stream'))}">
          <div class="llm-card">
            <div class="llm-left">
              <div class="llm-avatar-wrap">
                <img src="/assets/fabian-velez.jpg" alt="" class="llm-avatar" width="44" height="44" loading="lazy" />
                <span class="llm-in-badge" title="${this.escapeHtml(t('intel_linkedin_verified_title', 'LinkedIn Verified Profile'))}" aria-hidden="true">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="#ffffff" aria-hidden="true" focusable="false"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                </span>
              </div>
              <div class="llm-details">
                <div class="llm-name-row">
                  <span class="llm-name">Fabián Vélez Vicente</span>
                  <span class="llm-sync-status">
                    <span class="status-pulse-dot" aria-hidden="true"></span>
                    <span>${this.escapeHtml(t('intel_linkedin_mirror_active', 'Live LinkedIn Feed Mirror Active'))}</span>
                  </span>
                </div>
                <div class="llm-headline">${this.escapeHtml(t('intel_linkedin_headline', 'Creative Technologist · Frontier AI Prototypes & Interactive Experiences · 8+ Years'))}</div>
                <div class="llm-meta-row">
                  <span class="llm-stat"><strong>1,500+</strong> ${this.escapeHtml(t('intel_linkedin_network_label', 'Maker & Research Network'))}</span>
                  <span class="llm-dot" aria-hidden="true">·</span>
                  <span class="llm-stat">Money Group &amp; Red Ventures (edX)</span>
                  <span class="llm-dot" aria-hidden="true">·</span>
                  <span class="llm-stat">${this.escapeHtml(t('intel_linkedin_location', 'Trujillo Alto, PR (US Remote)'))}</span>
                </div>
              </div>
            </div>
            <div class="llm-actions">
              <a href="https://linkedin.com/in/fabian-velez-vicente" target="_blank" rel="noopener noreferrer" class="luxury-btn primary-gold llm-connect-btn" title="${this.escapeHtml(t('intel_linkedin_connect_title', 'Open Fabian\'s LinkedIn profile in a new tab'))}">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                <span>${this.escapeHtml(t('intel_linkedin_connect_btn', 'Connect on LinkedIn'))}</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
              </a>
            </div>
          </div>
        </section>

        <!-- Dual-Stream Layout: Main Playbooks (Left) + Live Radar (Right) -->
        <div class="feed-dual-layout">
          <!-- Left Stream: Fabián's Verified Playbooks -->
          <section class="feed-main-stream" aria-label="${this.escapeHtml(t('intel_stream_aria', 'Fabián\'s Creative Technology Feed'))}">
            <!-- Filter & Search Controls -->
            <div class="feed-controls-bar">
              <div class="feed-filter-chips" role="group" aria-label="${this.escapeHtml(t('intel_filter_group_aria', 'Filter lab notes by topic'))}">
                ${FEED_FILTERS.map((f) => {
                  const isActive = this.activeFilter === f.id;
                  const label = this._getFilterLabel(f.id);
                  return `<button type="button" class="filter-chip ${isActive ? 'active' : ''}" data-filter="${this.escapeHtml(f.id)}" aria-pressed="${isActive ? 'true' : 'false'}">${this.escapeHtml(label)}</button>`;
                }).join('')}
              </div>
              <div class="feed-search-box">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                <label for="feed-search-input" class="sr-only">${this.escapeHtml(t('intel_search_label', 'Search creative technology notes, SQL, and prototypes'))}</label>
                <input type="search" id="feed-search-input" class="feed-search-input" placeholder="${this.escapeHtml(t('intel_search_placeholder', 'Search prototypes, shaders, SQL, agents...'))}" value="${this.escapeHtml(this.searchQuery)}" autocomplete="off" spellcheck="false" />
                <button type="button" id="btn-clear-feed-search" class="feed-search-clear-btn" aria-label="${this.escapeHtml(t('intel_search_clear_aria', 'Clear search query'))}" ${this.searchQuery ? '' : 'hidden'}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true" focusable="false"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
              </div>
            </div>

            <!-- Posts Stream Mount -->
            <div class="feed-posts-list" id="feed-posts-mount">
              ${this.renderPostsHtml()}
            </div>
          </section>

          <!-- Right Stream: Real-Time Frontier AI & Creative Tech Radar -->
          <aside class="feed-sidebar-radar" aria-label="${this.escapeHtml(t('intel_sidebar_aria', 'Real-Time Creative Technology News and Telemetry'))}">
            <!-- Live Industry News Widget -->
            <div class="radar-card">
              <div class="radar-card-header">
                <div class="radar-title-group">
                  <span class="radar-badge">
                    <span class="live-dot green" aria-hidden="true"></span>
                    <span>${this.escapeHtml(t('intel_radar_badge', 'LIVE FRONTIER RADAR'))}</span>
                  </span>
                  <h2 class="radar-heading">${this.escapeHtml(t('intel_radar_heading', 'Creative AI & Systems Stream'))}</h2>
                  <span class="radar-sync-time">${this.escapeHtml(syncText)}</span>
                </div>
                <button type="button" class="radar-refresh-btn ${this.isFetchingLiveNews ? 'spinning' : ''}" id="btn-refresh-radar" title="${this.escapeHtml(t('intel_radar_refresh_title', 'Fetch latest live Frontier AI & Creative Tech updates'))}" ${this.isFetchingLiveNews ? 'aria-busy="true"' : ''}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true" focusable="false"><path d="M23 4v6h-6"></path><path d="M1 20v-6h6"></path><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>
                  <span class="radar-refresh-label">${this.escapeHtml(syncBtnLabel)}</span>
                </button>
              </div>

              <!-- Multi-Topic Real-Time Radar Switcher (WAI-ARIA Manual-Activation Tabs) -->
              <div class="radar-topic-switcher" role="tablist" aria-label="${this.escapeHtml(t('intel_radar_tablist_aria', 'Live Frontier Radar Topics'))}">
                ${RADAR_TOPICS.map((topic) => {
                  const isSelected = this.radarTopic === topic.id;
                  const topicLabel = t(topic.labelKey, topic.labelFallback);
                  return `
                    <button
                      type="button"
                      class="radar-topic-btn ${isSelected ? 'active' : ''}"
                      id="radar-tab-${this.escapeHtml(topic.id)}"
                      role="tab"
                      aria-selected="${isSelected ? 'true' : 'false'}"
                      tabindex="${isSelected ? '0' : '-1'}"
                      data-topic="${this.escapeHtml(topic.id)}"
                    >
                      <span class="radar-tab-icon" aria-hidden="true">${topic.icon}</span>
                      <span>${this.escapeHtml(topicLabel)}</span>
                    </button>
                  `;
                }).join('')}
              </div>

              <div class="radar-news-list" id="radar-news-mount" role="tabpanel" aria-labelledby="radar-tab-${this.escapeHtml(this.radarTopic)}" ${this.isFetchingLiveNews ? 'aria-busy="true"' : ''}>
                ${this.isFetchingLiveNews ? this.renderNewsSkeletonHtml() : this.renderNewsHtml()}
              </div>
            </div>

            <!-- Global Platform API Health Monitor -->
            <div class="radar-card platform-health-card">
              <div class="radar-card-header">
                <span class="radar-badge">
                  <span class="live-dot blue" aria-hidden="true"></span>
                  <span>${this.escapeHtml(t('intel_sla_badge', 'PROTOTYPE TELEMETRY'))}</span>
                </span>
                <h2 class="radar-sub-heading">${this.escapeHtml(t('intel_sla_heading', 'Creative Subdomains & Runtime SLA'))}</h2>
              </div>
              <div class="platform-sla-list">
                ${SLA_ROWS.map(
                  (row) => `
                  <div class="sla-row">
                    <div class="sla-name">
                      <span class="sla-dot green" aria-hidden="true"></span>
                      <span>${this.escapeHtml(t(row.nameKey, row.nameFallback))}</span>
                    </div>
                    <span class="sla-metric">${this.escapeHtml(t(row.metricKey, row.metricFallback))}</span>
                  </div>
                `
                ).join('')}
              </div>
            </div>

            <!-- Executive Newsletter & Direct Connect Card -->
            <div class="radar-card newsletter-cta-card">
              <div class="nl-kicker">${this.escapeHtml(t('intel_nl_kicker', 'MONTHLY MAKER DISPATCH'))}</div>
              <h2 class="nl-title">${this.escapeHtml(t('intel_nl_title', 'The Creative Experiments Memo'))}</h2>
              <p class="nl-desc">
                ${this.escapeHtml(t('intel_nl_desc', 'Open-source generative prototypes, tool-calling patterns, and human-centric interface experiments shared once a month.'))}
              </p>
              <form class="nl-form" id="feed-newsletter-form" novalidate>
                <div class="nl-field-stack">
                  <label for="nl-email-input" class="sr-only">${this.escapeHtml(t('intel_nl_email_label', 'Email address for monthly creative tech notes'))}</label>
                  <span id="nl-email-hint" class="nl-hint">${this.escapeHtml(t('intel_nl_email_hint', 'Format: you@example.com'))}</span>
                  <div class="nl-input-row">
                    <input
                      type="email"
                      class="nl-input"
                      id="nl-email-input"
                      name="email"
                      placeholder="${this.escapeHtml(t('intel_nl_email_placeholder', 'your.email@domain.com'))}"
                      required
                      autocomplete="email"
                      aria-invalid="false"
                      aria-describedby="nl-email-hint"
                      data-error="nl-email-error"
                    />
                    <button type="submit" class="nl-submit-btn">${this.escapeHtml(t('intel_nl_submit_btn', 'Subscribe'))}</button>
                  </div>
                  <div id="nl-email-error" class="nl-error-msg" hidden>
                    <span class="nl-error-icon" role="img" aria-label="${this.escapeHtml(t('intel_nl_error_icon_aria', 'Error'))}">!</span>
                    <span>${this.escapeHtml(t('intel_nl_email_error', 'Enter an email address in the format you@example.com.'))}</span>
                  </div>
                </div>
              </form>
              <div class="nl-footer-links">
                <a href="https://linkedin.com/in/fabian-velez-vicente" target="_blank" rel="noopener noreferrer" class="nl-linkedin-link">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                  <span>${this.escapeHtml(t('intel_nl_follow_linkedin', 'Follow on LinkedIn'))}</span>
                </a>
              </div>
            </div>
          </aside>
        </div>

        <div class="sr-only" aria-live="polite" aria-atomic="true" data-intel-status></div>
      </div>
    `;
  }

  renderPostsHtml() {
    const posts = this.getFilteredPosts();
    if (posts.length === 0) {
      return `
        <div class="feed-empty-state">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <div class="empty-title">${this.escapeHtml(t('intel_empty_title', 'No matching playbooks found'))}</div>
          <div class="empty-desc">${this.escapeHtml(t('intel_empty_desc', 'Try clearing your search query or selecting "All Lab Notes".'))}</div>
          <button type="button" class="luxury-btn primary-gold" id="btn-reset-feed-filters" style="margin-top: 14px; font-size: 11px;">
            ${this.escapeHtml(t('intel_empty_reset_btn', 'Reset Filters'))}
          </button>
        </div>
      `;
    }

    const expandText = t('intel_post_expand_btn', 'Read Full Playbook & Code');
    const collapseText = t('intel_post_collapse_btn', 'Collapse Full Playbook');
    const linkedinBadge = t('intel_post_linkedin_badge', 'LinkedIn Post');
    const linkedinTitle = t('intel_post_linkedin_title', 'Mirrored from Fabian\'s verified LinkedIn feed');
    const verifiedNwTitle = t('intel_verified_nw_title', 'Novu Works Verified');
    const verifiedTrackTitle = t('intel_verified_track_title', 'Verified Track Record');
    const actionLinkedinLabel = t('intel_action_linkedin_label', 'LinkedIn');
    const actionLinkedinTitle = t('intel_action_linkedin_title', 'View & discuss on LinkedIn');
    const actionCopyLabel = t('intel_action_copy_label', 'Copy');
    const actionCopyTitle = t('intel_action_copy_title', 'Copy clean playbook text to clipboard');
    const actionDiscussLabel = t('intel_action_discuss_label', 'Discuss with Fabián');
    const actionDiscussTitle = t('intel_action_discuss_title', 'Discuss this playbook directly with Fabián');
    const discussSubjectPrefix = t('intel_discuss_subject_prefix', 'Strategic Discussion:');

    return posts
      .map((post) => {
        const isExpanded = this.expandedPostIds.has(post.id);
        const reactions = this.reactions[post.id] || post.reactions;
        const postUserReactions = this.userReactions[post.id] || {};
        const safePostId = this.escapeHtml(post.id);
        const safeTitle = this.escapeHtml(post.title);
        const mailtoHref = `mailto:fabianvvicente1@gmail.com?subject=${encodeURIComponent(`${discussSubjectPrefix} ${post.title}`)}`;

        return `
        <article class="intel-post-card" id="card-${safePostId}" data-post-id="${safePostId}">
          <!-- Post Author & Accreditations Header -->
          <div class="post-header-row">
            <div class="post-author-block">
              <div class="post-avatar-wrap">
                <img src="${this.escapeHtml(post.author.avatar)}" alt="" class="post-author-img" width="44" height="44" loading="lazy" />
                <span class="post-nw-dot" title="${this.escapeHtml(verifiedNwTitle)}" aria-hidden="true"></span>
              </div>
              <div class="post-author-meta">
                <div class="post-author-name-row">
                  <span class="post-author-name">${this.escapeHtml(post.author.name)}</span>
                  <span class="post-verified-badge" title="${this.escapeHtml(verifiedTrackTitle)}" aria-hidden="true">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="#38bdf8" aria-hidden="true" focusable="false"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
                  </span>
                </div>
                <span class="post-author-title">${this.escapeHtml(post.author.title)}</span>
                <span class="post-employer-pill">${this.escapeHtml(post.author.badge)}</span>
              </div>
            </div>
            <div class="post-timestamp-group">
              <a href="https://linkedin.com/in/fabian-velez-vicente" target="_blank" rel="noopener noreferrer" class="post-linkedin-pill" title="${this.escapeHtml(linkedinTitle)}">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="#0a66c2" aria-hidden="true" focusable="false"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                <span>${this.escapeHtml(linkedinBadge)}<span class="sr-only"> — ${safeTitle}</span></span>
              </a>
              <span class="post-date">${this.escapeHtml(post.publishedAt)}</span>
              <span class="post-read-time">· ${this.escapeHtml(post.readTime)}</span>
            </div>
          </div>

          <!-- Tags & Metrics Highlight -->
          <div class="post-tags-row">
            <div class="post-tag-chips">
              ${post.tags.map((tag) => `<span class="post-tag">#${this.escapeHtml(tag)}</span>`).join('')}
            </div>
            <span class="post-metric-badge">${this.escapeHtml(post.metricsBadge)}</span>
          </div>

          <!-- Post Content -->
          <div class="post-body">
            <h2 class="post-title">
              <button
                type="button"
                class="post-title-btn"
                data-action="toggle-expand"
                aria-expanded="${isExpanded ? 'true' : 'false'}"
                aria-controls="post-panel-${safePostId}"
              >${safeTitle}</button>
            </h2>
            <p class="post-summary">${this.escapeHtml(post.summary)}</p>

            <div
              class="post-expanded-panel"
              id="post-panel-${safePostId}"
              data-post-panel="${safePostId}"
              ${isExpanded ? '' : 'hidden="until-found"'}
            >
              <div class="post-expanded-content">
                ${post.content}
              </div>
            </div>
          </div>

          <!-- Expand / Collapse Bar -->
          <div class="post-expand-toggle-bar">
            <button
              type="button"
              class="post-toggle-btn ${isExpanded ? 'is-expanded' : ''}"
              data-action="toggle-expand"
              aria-expanded="${isExpanded ? 'true' : 'false'}"
              aria-controls="post-panel-${safePostId}"
            >
              <span class="post-toggle-label">${this.escapeHtml(isExpanded ? collapseText : expandText)}</span>
              <span class="sr-only">: ${safeTitle}</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </button>
          </div>

          <!-- Post Reactive Footer -->
          <footer class="post-footer">
            <div class="post-reactions-group">
              ${REACTION_META.map((meta) => {
                const isReacted = Boolean(postUserReactions[meta.key]);
                const count = reactions[meta.key] ?? 0;
                const label = t(meta.labelKey, meta.labelFallback);
                const title = t(meta.titleKey, meta.titleFallback);
                return `
                  <button
                    type="button"
                    class="reaction-btn"
                    data-reaction="${this.escapeHtml(meta.key)}"
                    title="${this.escapeHtml(title)}"
                    aria-pressed="${isReacted ? 'true' : 'false'}"
                  >
                    <span class="react-emoji" aria-hidden="true">${meta.emoji}</span>
                    <span class="react-label">${this.escapeHtml(label)}</span>
                    <span class="react-count">${count}</span>
                    <span class="sr-only"> — ${safeTitle}</span>
                  </button>
                `;
              }).join('')}
            </div>

            <div class="post-actions-group">
              <a href="https://linkedin.com/in/fabian-velez-vicente" target="_blank" rel="noopener noreferrer" class="post-action-btn post-action-linkedin" title="${this.escapeHtml(actionLinkedinTitle)}">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="#0a66c2" aria-hidden="true" focusable="false"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                <span>${this.escapeHtml(actionLinkedinLabel)}<span class="sr-only"> — ${safeTitle}</span></span>
              </a>
              <span class="post-copy-wrap">
                <button
                  type="button"
                  class="post-action-btn post-copy-btn"
                  data-action="copy-post"
                  command="--copy-post"
                  commandfor="card-${safePostId}"
                  title="${this.escapeHtml(actionCopyTitle)}"
                >
                  <svg class="copy-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false">${COPY_ICON_PATHS}</svg>
                  <span class="copy-btn-label">${this.escapeHtml(actionCopyLabel)}</span>
                  <span class="sr-only"> — ${safeTitle}</span>
                </button>
                <span class="post-copy-tip" role="status"></span>
              </span>
              <a href="${this.escapeHtml(mailtoHref)}" class="post-action-btn discuss-btn" title="${this.escapeHtml(actionDiscussTitle)}">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                <span>${this.escapeHtml(actionDiscussLabel)}<span class="sr-only"> — ${safeTitle}</span></span>
              </a>
            </div>
          </footer>
        </article>
      `;
      })
      .join('');
  }

  renderNewsSkeletonHtml() {
    const items = Array.from({ length: 4 }, () => `
      <div class="radar-news-item radar-news-skeleton-item">
        <div class="r-news-top">
          <div class="nw-skeleton" style="width: 96px; height: 11px;"></div>
          <div class="nw-skeleton" style="width: 48px; height: 11px;"></div>
        </div>
        <div class="nw-skeleton" style="width: 88%; height: 14px; margin: 6px 0;"></div>
        <div class="nw-skeleton" style="width: 96%; height: 11px; margin-bottom: 4px;"></div>
        <div class="nw-skeleton" style="width: 68%; height: 11px; margin-bottom: 8px;"></div>
        <div class="nw-skeleton" style="width: 120px; height: 11px;"></div>
      </div>
    `).join('');

    return `
      <progress aria-label="${this.escapeHtml(t('intel_radar_loading_aria', 'Syncing Live Frontier AI and Creative Tech stream'))}" class="sr-only"></progress>
      <div aria-hidden="true" class="radar-news-skeleton">
        ${items}
      </div>
    `;
  }

  renderNewsHtml() {
    const statusBanner = this.newsStatusNote
      ? `<div class="radar-news-status">${this.escapeHtml(this.newsStatusNote)}</div>`
      : '';
    return (
      statusBanner +
      this.newsItems
        .map(
          (news) => `
        <div class="radar-news-item">
          <div class="r-news-top">
            <span class="r-news-source">${this.escapeHtml(news.source)}</span>
            <span class="r-news-time">${this.escapeHtml(news.time)}</span>
          </div>
          <a href="${this.escapeHtml(this.sanitizeUrl(news.url))}" target="_blank" rel="noopener noreferrer" class="r-news-title">
            <span>${this.escapeHtml(news.title)}</span>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
          </a>
          <p class="r-news-summary">${this.escapeHtml(news.summary)}</p>
          <span class="r-news-cat">#${this.escapeHtml(news.category)}</span>
        </div>
      `
        )
        .join('')
    );
  }

  async fetchLiveNews(playAudio = true, topic = this.radarTopic) {
    if (!this.container || this._destroyed) return;
    if (this.newsAbortController) {
      try {
        this.newsAbortController.abort();
      } catch (_) {}
    }

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    this.newsAbortController = controller;
    this.isFetchingLiveNews = true;
    if (playAudio) audio.click(1200);

    const refreshBtn = this.container.querySelector('#btn-refresh-radar');
    if (refreshBtn) {
      refreshBtn.classList.add('spinning');
      refreshBtn.setAttribute('aria-busy', 'true');
      const refreshLabel = refreshBtn.querySelector('.radar-refresh-label');
      if (refreshLabel) {
        refreshLabel.textContent = t('intel_radar_syncing_btn', 'Syncing...');
      }
    }

    const loadingMount = this.container.querySelector('#radar-news-mount');
    if (loadingMount) {
      loadingMount.setAttribute('aria-busy', 'true');
      loadingMount.innerHTML = this.renderNewsSkeletonHtml();
    }

    const topicCfg = this._getTopicConfig(topic);
    const query = topicCfg.query;

    let syncedLive = false;
    let emptyLiveResult = false;
    let timeoutId = null;

    try {
      if (controller) {
        timeoutId = setTimeout(() => controller.abort(new Error('timeout')), 6000);
      }
      const res = await fetch(
        `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&tags=story&hitsPerPage=6`,
        controller ? { signal: controller.signal } : undefined
      );
      if (res.ok) {
        const data = await res.json();
        const liveHits = Array.isArray(data.hits)
          ? data.hits
              .filter((h) => h && h.title && (h.url || h.story_url))
              .map((h, i) => ({
                id: `live-${h.objectID || i}`,
                author: h.author || '',
                createdAtSec: h.created_at_i,
                title: h.title,
                points: h.points || 0,
                comments: h.num_comments || 0,
                topic: topicCfg.id,
                url: h.url || h.story_url || `https://news.ycombinator.com/item?id=${h.objectID}`,
              }))
          : [];

        if (liveHits.length > 0) {
          this._liveNewsCache = liveHits;
          this._newsStatusState = { kind: 'none', topic: topicCfg.id, status: null };
          this.newsItems = this._composeNewsItems();
          this.newsStatusNote = '';
          syncedLive = true;
        } else {
          emptyLiveResult = true;
          this._liveNewsCache = [];
          this._newsStatusState = { kind: 'no_matches', topic: topicCfg.id, status: null };
          this.newsItems = this._composeNewsItems();
          this.newsStatusNote = this._composeStatusNote();
        }
      } else {
        this._liveNewsCache = [];
        this._newsStatusState = { kind: 'http_error', topic: topicCfg.id, status: res.status };
        this.newsItems = this._composeNewsItems();
        this.newsStatusNote = this._composeStatusNote();
      }
    } catch (e) {
      if (e?.name === 'AbortError' && this.newsAbortController !== controller) {
        return;
      }
      this._liveNewsCache = [];
      this._newsStatusState = { kind: 'offline', topic: topicCfg.id, status: null };
      this.newsItems = this._composeNewsItems();
      this.newsStatusNote = this._composeStatusNote();
      console.warn('Live API news fetch notice (using curated stream):', e);
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
      if (this._destroyed || this.newsAbortController !== controller) return;

      this.isFetchingLiveNews = false;
      this._lastSyncedLive = syncedLive;
      this.lastLiveSync = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      const currentRefreshBtn = this.container.querySelector('#btn-refresh-radar');
      if (currentRefreshBtn) {
        currentRefreshBtn.classList.remove('spinning');
        currentRefreshBtn.removeAttribute('aria-busy');
        const refreshLabel = currentRefreshBtn.querySelector('.radar-refresh-label');
        if (refreshLabel) {
          refreshLabel.textContent = t('intel_radar_sync_btn', 'Sync API');
        }
      }

      const mount = this.container.querySelector('#radar-news-mount');
      if (mount) {
        mount.removeAttribute('aria-busy');
        mount.innerHTML = this.renderNewsHtml();
      }

      const timeEl = this.container.querySelector('.radar-sync-time');
      if (timeEl) {
        timeEl.textContent = syncedLive
          ? _formatTemplate(t('intel_radar_synced', 'Synced: {time}'), { time: this.lastLiveSync })
          : _formatTemplate(t('intel_radar_curated', 'Curated: {time}'), { time: this.lastLiveSync });
      }

      if (playAudio) {
        audio.confirm();
        const categoryLabel = this._getTopicStreamLabel(topicCfg.id);
        if (syncedLive) {
          this.showToast(t('intel_toast_radar_synced', 'Live Frontier AI & Creative Tech radar synchronized'));
          this.announceStatus(
            _formatTemplate(t('intel_status_radar_synced', '{topic} updated with {count} stories.'), {
              topic: categoryLabel,
              count: this.newsItems.length,
            })
          );
        } else if (emptyLiveResult) {
          this.showToast(t('intel_toast_radar_empty', 'No live hits returned — displaying curated archive'));
          this.announceStatus(
            _formatTemplate(t('intel_status_radar_empty', 'No live hits for {topic}; displaying {count} curated stories.'), {
              topic: categoryLabel,
              count: this.newsItems.length,
            })
          );
        } else {
          this.showToast(t('intel_toast_radar_offline', 'Live feed unreachable — displaying curated offline archive'));
          this.announceStatus(
            _formatTemplate(t('intel_status_radar_offline', 'Live feed unreachable; displaying {count} curated archive stories.'), {
              count: this.newsItems.length,
            })
          );
        }
      }
    }
  }

  formatRelativeTime(unixSecs) {
    const ts = Number(unixSecs);
    if (!Number.isFinite(ts) || ts <= 0) return t('intel_time_recently', 'Recently');
    const diffSecs = Math.max(0, Math.round(Date.now() / 1000 - ts));
    if (diffSecs < 60) return t('intel_time_just_now', 'Just now');
    const diffMin = Math.round(diffSecs / 60);
    if (diffMin < 60) return _formatTemplate(t('intel_time_min', '{n}m ago'), { n: diffMin });
    const diffHours = Math.round(diffMin / 60);
    if (diffHours < 24) return _formatTemplate(t('intel_time_hr', '{n}h ago'), { n: diffHours });
    return _formatTemplate(t('intel_time_day', '{n}d ago'), { n: Math.round(diffHours / 24) });
  }

  setPostExpanded(postId, expanded, { playAudio = true, skipHiddenMutation = false } = {}) {
    if (!postId) return;
    if (expanded) {
      this.expandedPostIds.add(postId);
      if (playAudio) audio.click(1050);
    } else {
      this.expandedPostIds.delete(postId);
      if (playAudio) audio.click(750);
    }

    const card = Array.from(this.container?.querySelectorAll('.intel-post-card') || []).find(
      (el) => el.dataset.postId === postId
    );
    if (!card) return;

    const panel = card.querySelector('.post-expanded-panel');
    if (panel && !skipHiddenMutation) {
      if (expanded) {
        panel.removeAttribute('hidden');
      } else {
        panel.setAttribute('hidden', 'until-found');
      }
    }

    card.querySelectorAll('[data-action="toggle-expand"]').forEach((btn) => {
      btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    });

    const toggleBtn = card.querySelector('.post-toggle-btn');
    if (toggleBtn) {
      toggleBtn.classList.toggle('is-expanded', expanded);
      const labelSpan = toggleBtn.querySelector('.post-toggle-label');
      if (labelSpan) {
        labelSpan.textContent = expanded
          ? t('intel_post_collapse_btn', 'Collapse Full Playbook')
          : t('intel_post_expand_btn', 'Read Full Playbook & Code');
      }
    }
  }

  _scrollTabIntoView(tabEl) {
    if (!tabEl || typeof tabEl.scrollIntoView !== 'function') return;
    try {
      tabEl.scrollIntoView({ block: 'nearest', inline: 'nearest', container: 'nearest' });
    } catch {
      tabEl.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }

  selectRadarTopic(topic) {
    const topicCfg = RADAR_TOPICS.find((item) => item.id === topic);
    if (!topicCfg || topic === this.radarTopic) return;
    this.radarTopic = topic;

    let selectedBtn = null;
    this.container?.querySelectorAll('.radar-topic-btn').forEach((btn) => {
      const isSelected = btn.dataset.topic === topic;
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      btn.setAttribute('tabindex', isSelected ? '0' : '-1');
      if (isSelected) selectedBtn = btn;
    });

    if (selectedBtn) {
      this._scrollTabIntoView(selectedBtn);
    }

    const newsMount = this.container?.querySelector('#radar-news-mount');
    if (newsMount) {
      newsMount.setAttribute('aria-labelledby', `radar-tab-${topic}`);
    }

    this.fetchLiveNews(true, topic);
  }

  _reportCopyFeedback(button, ok) {
    if (!button || this._destroyed) return;
    const prevTimer = this._copyTimers.get(button);
    if (prevTimer) this._clearTrackedTimer(prevTimer);

    button.removeAttribute('data-copied');
    button.removeAttribute('data-failed');

    const icon = button.querySelector('.copy-icon');
    if (icon) {
      icon.innerHTML = ok ? CHECK_ICON_PATHS : ERROR_ICON_PATHS;
    }

    const tip = button.nextElementSibling?.classList?.contains('post-copy-tip')
      ? button.nextElementSibling
      : null;

    let message = ok
      ? t('intel_action_copied_label', 'Copied')
      : t('intel_action_copy_failed_label', 'Copy failed');
    if (message === this._lastCopyTipMessage) {
      message += '\u00A0';
    }
    this._lastCopyTipMessage = message;

    if (tip) tip.textContent = '';
    button.setAttribute(ok ? 'data-copied' : 'data-failed', '');

    if (tip && !this._isLiveAnnouncementSuppressed(tip)) {
      this._trackTimer(() => {
        if (!this._isLiveAnnouncementSuppressed(tip)) {
          tip.textContent = message;
        }
      }, 20);
    }

    const resetTimer = this._trackTimer(() => {
      button.removeAttribute('data-copied');
      button.removeAttribute('data-failed');
      if (icon) icon.innerHTML = COPY_ICON_PATHS;
      if (tip) tip.textContent = '';
    }, 2000);
    this._copyTimers.set(button, resetTimer);
  }

  async _handleCopyPost(copyBtn, card) {
    if (!copyBtn || !card || this._destroyed) return;
    const postId = card.dataset.postId;
    const post = INTEL_POSTS.find((p) => p.id === postId);
    if (!post) return;

    const byline = _formatTemplate(t('intel_copy_byline', 'By Fabián Vélez Vicente ({badge})'), {
      badge: post.author.badge,
    });
    const footer = t('intel_copy_footer', 'Read more frameworks at https://novu.works');
    const cleanText = `${post.title.toUpperCase()}\n${byline}\n\n${post.summary}\n\n${footer}`;

    const ok = await copyTextToClipboard(cleanText);
    if (this._destroyed) return;
    this._reportCopyFeedback(copyBtn, ok);
    if (ok) {
      audio.confirm();
      this.showToast(t('intel_toast_copy_ok', 'Playbook copied to clipboard'));
      this.announceStatus(t('intel_status_copy_ok', 'Playbook copied to clipboard.'));
    } else {
      this.showToast(t('intel_toast_copy_fail', 'Clipboard permission unavailable in this browser context'));
      this.announceStatus(t('intel_status_copy_fail', 'Clipboard permission unavailable in this browser context.'));
    }
  }

  _linkErrorDescription(input, shown) {
    const errorId = input?.dataset?.error;
    if (!errorId || !input) return;
    const ids = (input.getAttribute('aria-describedby') || '')
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length > 0) {
      input.setAttribute('aria-describedby', ids.join(' '));
    } else {
      input.removeAttribute('aria-describedby');
    }
  }

  _isEmailFieldValid(input) {
    if (!input) return false;
    const val = String(input.value || '').trim();
    if (input.validity && typeof input.validity.valid === 'boolean') {
      return input.validity.valid && EMAIL_PATTERN.test(val);
    }
    return EMAIL_PATTERN.test(val);
  }

  _syncNewsletterValidation(input, { announce = false, forceInvalid = false } = {}) {
    if (!input || !this.container || this._destroyed) return true;
    const errorEl = this.container.querySelector('#nl-email-error');
    const isValid = this._isEmailFieldValid(input);
    let matchesUserInvalid = false;

    if (!isValid && _supportsUserInvalid()) {
      try {
        matchesUserInvalid = input.matches(':user-invalid');
      } catch {
        matchesUserInvalid = false;
      }
    }

    const showError = forceInvalid || (!isValid && (matchesUserInvalid || (this._nlTouched && this._nlBlurred)));

    input.classList.toggle('user-invalid-fallback', showError);
    input.classList.toggle('user-valid-fallback', isValid && (this._nlTouched || this._nlBlurred));
    input.setAttribute('aria-invalid', showError ? 'true' : 'false');
    this._linkErrorDescription(input, showError);

    if (errorEl) {
      if (showError) {
        errorEl.removeAttribute('hidden');
        errorEl.classList.add('is-visible');
      } else {
        errorEl.setAttribute('hidden', '');
        errorEl.classList.remove('is-visible');
      }
    }

    if (showError && announce) {
      this.announceStatus(
        t('intel_nl_email_error', 'Enter an email address in the format you@example.com.'),
        500
      );
    }

    return isValid;
  }

  bindEvents() {
    if (!this.container) return;

    const hasNativeCommandEvent = typeof window !== 'undefined' && 'CommandEvent' in window;

    // 1. Native Invoker Commands for Copy Playbook (capture phase — command events do not bubble)
    if (hasNativeCommandEvent && typeof document !== 'undefined') {
      this._addListener(
        document,
        'command',
        (event) => {
          if (event.command !== '--copy-post') return;
          const card = event.target;
          const btn = event.source;
          if (!card || !btn || !this.container?.contains?.(btn)) return;
          this._handleCopyPost(btn, card);
        },
        true
      );
    }

    // 2. Delegated Click Handler
    this._addListener(this.container, 'click', (e) => {
      // Filter Chips
      const chip = e.target.closest('.filter-chip');
      if (chip) {
        const filter = chip.dataset.filter;
        this.activeFilter = filter;
        audio.click(900);
        this.container.querySelectorAll('.filter-chip').forEach((c) => {
          const isSelected = c === chip;
          c.classList.toggle('active', isSelected);
          c.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
        });
        this.updatePosts();
        const count = this.getFilteredPosts().length;
        const filterLabel = this._getFilterLabel(filter);
        this.announceStatus(
          _formatTemplate(t('intel_status_filter_shown', 'Showing {count} {noun} for {topic}.'), {
            count,
            noun: this._getNoteNoun(count),
            topic: filterLabel,
          })
        );
        return;
      }

      // Expand / Collapse Playbook (in-place mutation preserves keyboard focus)
      const expandTarget = e.target.closest('[data-action="toggle-expand"]');
      if (expandTarget) {
        const card = expandTarget.closest('.intel-post-card');
        if (card) {
          const postId = card.dataset.postId;
          const nextExpanded = !this.expandedPostIds.has(postId);
          this.setPostExpanded(postId, nextExpanded);
        }
        return;
      }

      // Reactions (toggleable with aria-pressed persistence)
      const reactionBtn = e.target.closest('.reaction-btn');
      if (reactionBtn) {
        const card = reactionBtn.closest('.intel-post-card');
        const reactionKey = reactionBtn.dataset.reaction;
        if (card && reactionKey) {
          const postId = card.dataset.postId;
          if (!this.reactions[postId]) {
            this.reactions[postId] = { insightful: 0, applaud: 0, scale: 0, bookmarked: 0 };
          }
          if (!this.userReactions[postId]) {
            this.userReactions[postId] = {};
          }
          const wasReacted = Boolean(this.userReactions[postId][reactionKey]);
          const nextReacted = !wasReacted;
          this.userReactions[postId][reactionKey] = nextReacted;

          const currentCount = Number(this.reactions[postId][reactionKey]) || 0;
          const nextCount = Math.max(0, currentCount + (nextReacted ? 1 : -1));
          this.reactions[postId][reactionKey] = nextCount;
          this.saveReactions();
          this.saveUserReactions();
          audio.click(nextReacted ? 1400 : 850);

          reactionBtn.setAttribute('aria-pressed', nextReacted ? 'true' : 'false');
          const countSpan = reactionBtn.querySelector('.react-count');
          if (countSpan) countSpan.textContent = String(nextCount);

          const prevReactionTimer = this._reactionTimers.get(reactionBtn);
          if (prevReactionTimer) this._clearTrackedTimer(prevReactionTimer);
          if (nextReacted) {
            reactionBtn.classList.add('reacted');
            const timerId = this._trackTimer(() => reactionBtn.classList.remove('reacted'), 400);
            this._reactionTimers.set(reactionBtn, timerId);
          } else {
            reactionBtn.classList.remove('reacted');
          }

          const labelText = reactionBtn.querySelector('.react-label')?.textContent || reactionKey;
          const tpl = nextReacted
            ? t('intel_status_reaction_added', '{label} reaction added. Total {count}.')
            : t('intel_status_reaction_removed', '{label} reaction removed. Total {count}.');
          this.announceStatus(_formatTemplate(tpl, { label: labelText, count: nextCount }));
        }
        return;
      }

      // Copy Playbook Fallback (only when Invoker Commands are unsupported)
      const copyBtn = e.target.closest('[data-action="copy-post"]');
      if (copyBtn) {
        if (!hasNativeCommandEvent && !e.defaultPrevented) {
          const card = copyBtn.closest('.intel-post-card');
          if (card) this._handleCopyPost(copyBtn, card);
        }
        return;
      }

      // Refresh Radar Button
      if (e.target.closest('#btn-refresh-radar')) {
        this.fetchLiveNews(true, this.radarTopic);
        return;
      }

      // News Topic Switcher
      const topicBtn = e.target.closest('.radar-topic-btn');
      if (topicBtn) {
        const topic = topicBtn.dataset.topic;
        this.selectRadarTopic(topic);
        return;
      }

      // Clear Search Button
      if (e.target.closest('#btn-clear-feed-search')) {
        this.searchQuery = '';
        const searchInput = this.container.querySelector('#feed-search-input');
        const clearBtn = this.container.querySelector('#btn-clear-feed-search');
        if (searchInput) {
          searchInput.value = '';
          searchInput.focus();
        }
        if (clearBtn) clearBtn.hidden = true;
        audio.click(800);
        this.updatePosts();
        const count = this.getFilteredPosts().length;
        this.announceStatus(
          _formatTemplate(t('intel_status_search_cleared', 'Search cleared. Showing {count} {noun}.'), {
            count,
            noun: this._getNoteNoun(count),
          })
        );
        return;
      }

      // Reset Filters Button in Empty State
      if (e.target.closest('#btn-reset-feed-filters')) {
        this.activeFilter = 'all';
        this.searchQuery = '';
        const searchInput = this.container.querySelector('#feed-search-input');
        const clearBtn = this.container.querySelector('#btn-clear-feed-search');
        if (searchInput) searchInput.value = '';
        if (clearBtn) clearBtn.hidden = true;
        this.container.querySelectorAll('.filter-chip').forEach((c) => {
          const isAll = c.dataset.filter === 'all';
          c.classList.toggle('active', isAll);
          c.setAttribute('aria-pressed', isAll ? 'true' : 'false');
        });
        audio.click(800);
        this.updatePosts();
        const count = this.getFilteredPosts().length;
        this.announceStatus(
          _formatTemplate(t('intel_status_filters_reset', 'Filters reset. Showing all {count} {noun}.'), {
            count,
            noun: this._getNoteNoun(count),
          })
        );
        this.container.querySelector('.filter-chip[data-filter="all"]')?.focus();
      }
    });

    // 3. Reveal collapsed playbooks automatically on browser Find-in-Page matches
    this._addListener(this.container, 'beforematch', (e) => {
      const panel = e.target?.closest?.('.post-expanded-panel');
      if (!panel) return;
      const postId = panel.dataset.postPanel;
      if (!postId) return;
      this.setPostExpanded(postId, true, { playAudio: false, skipHiddenMutation: true });
    });

    // 4. Delegated RTL-Aware Manual-Activation WAI-ARIA Tablist Keyboard Navigation
    this._addListener(this.container, 'keydown', (e) => {
      const radarTablist = e.target?.closest?.('.radar-topic-switcher');
      if (!radarTablist) return;
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;

      const tabs = Array.from(radarTablist.querySelectorAll('.radar-topic-btn'));
      if (tabs.length === 0) return;

      const isRtl = (() => {
        try {
          if (typeof getComputedStyle === 'function') {
            return getComputedStyle(radarTablist).direction === 'rtl';
          }
        } catch {}
        return radarTablist.dir === 'rtl';
      })();

      const activeEl = typeof document !== 'undefined' ? document.activeElement : null;
      const currentIdx = tabs.indexOf(activeEl);
      const activeIdx = currentIdx >= 0 ? currentIdx : tabs.findIndex((tab) => tab.dataset.topic === this.radarTopic);
      let nextIdx = activeIdx >= 0 ? activeIdx : 0;

      if (e.key === 'ArrowRight') nextIdx = (nextIdx + (isRtl ? -1 : 1) + tabs.length) % tabs.length;
      else if (e.key === 'ArrowLeft') nextIdx = (nextIdx + (isRtl ? 1 : -1) + tabs.length) % tabs.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = tabs.length - 1;

      e.preventDefault();
      const targetTab = tabs[nextIdx];
      if (targetTab) {
        targetTab.focus();
        this._scrollTabIntoView(targetTab);
      }
    });

    // 5. Delegated Input Handling (Search & Newsletter Live Error Clearing)
    this._addListener(this.container, 'input', (e) => {
      if (e.target?.id === 'feed-search-input') {
        this.searchQuery = e.target.value;
        const clearBtn = this.container.querySelector('#btn-clear-feed-search');
        if (clearBtn) clearBtn.hidden = !this.searchQuery;
        this.updatePosts();
        const count = this.getFilteredPosts().length;
        const trimmed = this.searchQuery.trim();
        if (trimmed) {
          this.announceStatus(
            _formatTemplate(t('intel_status_search_matches', '{count} {noun} matching "{query}".'), {
              count,
              noun: this._getNoteNoun(count),
              query: trimmed,
            }),
            300
          );
        } else {
          this.announceStatus(
            _formatTemplate(t('intel_status_search_all', 'Showing {count} {noun}.'), {
              count,
              noun: this._getNoteNoun(count),
            }),
            300
          );
        }
        return;
      }

      if (e.target?.id === 'nl-email-input') {
        this._nlDraftEmail = e.target.value;
        this._nlTouched = true;
        if (this._nlBlurred || e.target.getAttribute('aria-invalid') === 'true') {
          this._syncNewsletterValidation(e.target, { announce: false });
        }
      }
    });

    // 6. Delegated Post-Interaction Validation (blur/invalid/reset)
    this._addListener(
      this.container,
      'blur',
      (e) => {
        if (e.target?.id !== 'nl-email-input') return;
        this._nlBlurred = true;
        if (this._nlTouched || String(e.target.value || '').trim().length > 0) {
          this._syncNewsletterValidation(e.target, { announce: true });
        }
      },
      true
    );

    this._addListener(
      this.container,
      'invalid',
      (e) => {
        if (e.target?.id !== 'nl-email-input') return;
        this._nlTouched = true;
        this._nlBlurred = true;
        this._syncNewsletterValidation(e.target, { announce: false, forceInvalid: true });
      },
      true
    );

    this._addListener(
      this.container,
      'reset',
      (e) => {
        if (e.target?.id !== 'feed-newsletter-form') return;
        this._nlTouched = false;
        this._nlBlurred = false;
        this._nlDraftEmail = '';
        const emailInput = this.container.querySelector('#nl-email-input');
        const errorEl = this.container.querySelector('#nl-email-error');
        if (emailInput) {
          emailInput.classList.remove('user-invalid-fallback', 'user-valid-fallback');
          emailInput.setAttribute('aria-invalid', 'false');
          this._linkErrorDescription(emailInput, false);
        }
        if (errorEl) {
          errorEl.setAttribute('hidden', '');
          errorEl.classList.remove('is-visible');
        }
      },
      true
    );

    // 7. Delegated Newsletter Submit (validate before opening mailto:)
    this._addListener(this.container, 'submit', (e) => {
      if (e.target?.id !== 'feed-newsletter-form') return;
      e.preventDefault();
      const emailInput = e.target.querySelector('#nl-email-input');
      const email = String(emailInput?.value || '').trim();
      this._nlTouched = true;
      this._nlBlurred = true;

      if (!this._syncNewsletterValidation(emailInput, { announce: true, forceInvalid: !this._isEmailFieldValid(emailInput) })) {
        emailInput?.focus?.();
        return;
      }

      audio.confirm();
      const subject = encodeURIComponent(
        t('intel_nl_mailto_subject', 'Creative Experiments Memo Subscription Request')
      );
      const body = encodeURIComponent(
        _formatTemplate(
          t(
            'intel_nl_mailto_body',
            'Hi Fabián,\n\nPlease add {email} to the monthly Creative Experiments Memo.\n\nSent from novu.works'
          ),
          { email }
        )
      );
      try {
        if (typeof window !== 'undefined' && window.location) {
          window.location.href = `mailto:fabianvvicente1@gmail.com?subject=${subject}&body=${body}`;
        }
      } catch (_) {}

      this.showToast(
        _formatTemplate(
          t('intel_nl_toast_opening', 'Static preview: opening email client to request Memo delivery for {email}'),
          { email }
        )
      );
      this.announceStatus(
        _formatTemplate(
          t(
            'intel_nl_status_opening',
            'Opening email client to request Creative Experiments Memo delivery for {email}.'
          ),
          { email }
        )
      );

      this._nlTouched = false;
      this._nlBlurred = false;
      this._nlDraftEmail = '';
      if (emailInput) {
        emailInput.value = '';
        emailInput.classList.remove('user-invalid-fallback', 'user-valid-fallback');
        emailInput.setAttribute('aria-invalid', 'false');
        this._linkErrorDescription(emailInput, false);
      }
      const errorEl = this.container.querySelector('#nl-email-error');
      if (errorEl) {
        errorEl.setAttribute('hidden', '');
        errorEl.classList.remove('is-visible');
      }
    });

    // 8. Live Locale Switching (re-renders in active language without re-fetching network feeds)
    if (typeof window !== 'undefined') {
      this._addListener(window, 'novu:language-changed', () => {
        this.refreshForLanguage();
      });
    }
  }

  updatePosts() {
    const mount = this.container?.querySelector('#feed-posts-mount');
    if (mount) {
      mount.innerHTML = this.renderPostsHtml();
    }
  }

  escapeHtml(str) {
    if (str === null || str === undefined) return '';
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
    } catch {}
    return '#';
  }
}
