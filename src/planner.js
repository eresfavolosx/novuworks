// ─────────────────────────────────────────────────────────────
//  Novu Works — Interactive Prototype & Architecture Scoper
//  A creative technology scoping tool for makers, labs & teams.
// ─────────────────────────────────────────────────────────────

import './planner.css';
import { DISCIPLINES, ROI_PRESETS, PROFILE } from './data.js';
import { audio } from './audio.js';
import { getLanguage, t } from './i18n.js';
import { copyTextToClipboard, isLiveRegionBlocked } from './utils.js';

export const PLANNER_STAGES = [
  {
    id: 'seed',
    label: 'Pre-Seed / Seed',
    sub: 'Fast MVP & Launch',
    labelKey: 'planner_stage_seed_label',
    subKey: 'planner_stage_seed_sub',
    weeksFactor: 1.5,
    minWeeks: 3,
    valueMultiplier: 1.0,
  },
  {
    id: 'series-a',
    label: 'Series A / Growth',
    sub: 'Scale & Reliability',
    labelKey: 'planner_stage_series_a_label',
    subKey: 'planner_stage_series_a_sub',
    weeksFactor: 2.1,
    minWeeks: 5,
    valueMultiplier: 1.45,
  },
  {
    id: 'enterprise',
    label: 'Enterprise / Scale',
    sub: 'Optimization & FinOps',
    labelKey: 'planner_stage_enterprise_label',
    subKey: 'planner_stage_enterprise_sub',
    weeksFactor: 2.6,
    minWeeks: 7,
    valueMultiplier: 2.1,
  },
];

const DISCIPLINE_BY_ID = new Map(DISCIPLINES.map((d) => [d.id, d]));
const PLANNER_CLEANUPS = new WeakMap();

const PILLAR_VELOCITY = {
  ai: 0.9,
  systems: 0.6,
  data: 0.5,
  growth: 0.4,
  crm: 0.4,
  seo: 0.3,
  governance: 0.3,
  fellowship: 0.2,
};

const ICON_COPY_SVG =
  '<rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>';
const ICON_CHECK_SVG = '<polyline points="20 6 9 17 4 12"></polyline>';
const ICON_ERROR_SVG =
  '<line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>';

function formatMessage(key, vars = {}, fallback = '') {
  let text = t(key, fallback);
  for (const [name, value] of Object.entries(vars)) {
    text = text.replaceAll(`{${name}}`, String(value));
  }
  return text;
}

export class ArchitecturePlanner {
  constructor(containerEl, onPillarHighlight) {
    this.container = containerEl;
    this.onPillarHighlight = onPillarHighlight;

    const presetPillars = (ROI_PRESETS[0]?.pillars || []).filter((id) => DISCIPLINE_BY_ID.has(id));
    const initialPillars =
      presetPillars.length > 0 ? presetPillars : DISCIPLINES.slice(0, 3).map((d) => d.id);

    // Current state
    this.selectedStage = 'seed';
    this.selectedPillars = new Set(initialPillars);
    this.teamSize = 4;
    this.cloudMonthlySpend = 2500;
    this._copyTimer = null;
    this._announceFrame = null;
    this._copyFrame = null;
    this._lastCopyMessage = '';
    this._lastStatusMessage = '';
    this._destroyed = false;
    this._lifecycleController = null;
    this._renderController = null;
    this._lifecycleRemovers = [];
    this._renderRemovers = [];

    if (!this.container || typeof document === 'undefined') {
      return;
    }

    PLANNER_CLEANUPS.get(this.container)?.();

    this._lifecycleController =
      typeof AbortController !== 'undefined' ? new AbortController() : null;

    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      this._addListener(
        window,
        'novu:language-changed',
        () => {
          if (this._destroyed) return;
          this.handleLanguageChange();
        },
        {},
        'lifecycle'
      );
    }

    PLANNER_CLEANUPS.set(this.container, () => this.destroy());
    this.render();
  }

  _addListener(target, type, handler, options = {}, scope = 'render') {
    if (!target || typeof target.addEventListener !== 'function') return;
    const controller = scope === 'lifecycle' ? this._lifecycleController : this._renderController;
    const removers = scope === 'lifecycle' ? this._lifecycleRemovers : this._renderRemovers;
    if (controller) {
      target.addEventListener(type, handler, { ...options, signal: controller.signal });
      return;
    }
    target.addEventListener(type, handler, options);
    removers.push(() => target.removeEventListener?.(type, handler, options));
  }

  _cleanupRenderListeners() {
    if (this._renderController) {
      this._renderController.abort();
      this._renderController = null;
    }
    while (this._renderRemovers.length > 0) {
      this._renderRemovers.pop()();
    }
  }

  _cancelPendingFrames() {
    if (this._announceFrame !== null) {
      if (typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(this._announceFrame);
      }
      this._announceFrame = null;
    }
    if (this._copyFrame !== null) {
      if (typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(this._copyFrame);
      }
      this._copyFrame = null;
    }
  }

  _clearCopyTimer() {
    if (this._copyTimer) {
      clearTimeout(this._copyTimer);
      this._copyTimer = null;
    }
  }

  _safeAudio(method, arg) {
    try {
      audio?.[method]?.(arg);
    } catch (_) {}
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

  getLocaleNumberTag() {
    return getLanguage() === 'es' ? 'es-PR' : 'en-US';
  }

  getStageConfig(stageId = this.selectedStage) {
    return PLANNER_STAGES.find((s) => s.id === stageId) || PLANNER_STAGES[0];
  }

  getStageLabel(stage) {
    return t(stage.labelKey, stage.label);
  }

  getStageSub(stage) {
    return t(stage.subKey, stage.sub);
  }

  getPresetName(preset) {
    const key = `planner_preset_${String(preset.id).replace(/-/g, '_')}`;
    return t(key, preset.name);
  }

  getDisciplineTitle(discipline) {
    const key = `planner_pillar_${discipline.id}`;
    return t(key, discipline.title);
  }

  getSelectedDisciplines() {
    return DISCIPLINES.filter((d) => this.selectedPillars.has(d.id));
  }

  getMatchingPresetId() {
    for (const preset of ROI_PRESETS) {
      const valid = (preset.pillars || []).filter((id) => DISCIPLINE_BY_ID.has(id));
      if (
        valid.length > 0 &&
        valid.length === this.selectedPillars.size &&
        valid.every((id) => this.selectedPillars.has(id))
      ) {
        return preset.id;
      }
    }
    return null;
  }

  _captureFocusDescriptor() {
    if (typeof document === 'undefined' || !this.container) return null;
    const activeEl = document.activeElement;
    if (!activeEl || !this.container.contains?.(activeEl)) return null;
    if (activeEl.id) return { attr: 'id', value: activeEl.id };
    if (activeEl.dataset?.preset) return { attr: 'data-preset', value: activeEl.dataset.preset };
    if (activeEl.dataset?.stage) return { attr: 'data-stage', value: activeEl.dataset.stage };
    if (activeEl.dataset?.pillar) return { attr: 'data-pillar', value: activeEl.dataset.pillar };
    return null;
  }

  _restoreFocusDescriptor(descriptor) {
    if (!descriptor || !this.container) return;
    const selector =
      descriptor.attr === 'id'
        ? `#${descriptor.value}`
        : `[${descriptor.attr}="${descriptor.value}"]`;
    this.container.querySelector?.(selector)?.focus?.({ preventScroll: true });
  }

  handleLanguageChange() {
    const focusDescriptor = this._captureFocusDescriptor();
    this._clearCopyTimer();
    this._cancelPendingFrames();
    this._lastCopyMessage = '';
    this._lastStatusMessage = '';
    this.render();
    this._restoreFocusDescriptor(focusDescriptor);
  }

  announceStatus(message) {
    const region = this.container?.querySelector?.('#planner-live-status');
    if (!region || !message || isLiveRegionBlocked(region)) return;

    if (this._announceFrame !== null) {
      if (typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(this._announceFrame);
      }
      this._announceFrame = null;
    }

    let announcement = message;
    if (announcement === this._lastStatusMessage) {
      announcement += '\u00A0';
    }
    this._lastStatusMessage = announcement;
    region.textContent = '';

    const write = () => {
      this._announceFrame = null;
      if (this._destroyed || isLiveRegionBlocked(region)) return;
      region.textContent = announcement;
    };
    if (typeof requestAnimationFrame === 'function') {
      this._announceFrame = requestAnimationFrame(write);
    } else {
      write();
    }
  }

  setStage(stageId, { focus = false, announce = true } = {}) {
    const stage = PLANNER_STAGES.find((s) => s.id === stageId);
    if (!stage) return;

    this.selectedStage = stage.id;
    this._safeAudio('click', 1100);
    this.update();

    if (focus) {
      this.container?.querySelector?.(`.stage-btn[data-stage="${stage.id}"]`)?.focus?.();
    }

    if (announce) {
      const metrics = this.calculateMetrics();
      this.announceStatus(
        formatMessage(
          'planner_sr_stage',
          {
            stage: metrics.stageLabel,
            velocity: metrics.velocityBoost,
            savings: metrics.annualSavings,
            weeks: metrics.deliveryWeeks,
          },
          `Stage set to ${metrics.stageLabel}: ${metrics.velocityBoost} velocity, $${metrics.annualSavings} estimated annual value, ${metrics.deliveryWeeks} weeks schedule.`
        )
      );
    }
  }

  setPreset(presetId) {
    const preset = ROI_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const validPillars = (preset.pillars || []).filter((id) => DISCIPLINE_BY_ID.has(id));
    if (validPillars.length === 0) return;

    this.selectedPillars = new Set(validPillars);
    this._safeAudio('confirm');
    if (this.onPillarHighlight) {
      this.onPillarHighlight(validPillars[0]);
    }
    this.update();

    const metrics = this.calculateMetrics();
    const presetName = this.getPresetName(preset);
    this.announceStatus(
      formatMessage(
        'planner_sr_preset',
        {
          preset: presetName,
          count: metrics.activeCount,
          velocity: metrics.velocityBoost,
          savings: metrics.annualSavings,
        },
        `Applied ${presetName} template: ${metrics.activeCount} pillars selected, ${metrics.velocityBoost} velocity, $${metrics.annualSavings} estimated annual value.`
      )
    );
  }

  togglePillar(pillarId) {
    if (!DISCIPLINE_BY_ID.has(pillarId)) return;

    const discipline = DISCIPLINE_BY_ID.get(pillarId);
    let wasAdded = false;

    if (this.selectedPillars.has(pillarId)) {
      if (this.selectedPillars.size <= 1) {
        this._safeAudio('click', 650);
        this.announceStatus(
          t('planner_sr_min_pillar', 'At least one technical pillar must remain selected.')
        );
        return;
      }
      this.selectedPillars.delete(pillarId);
    } else {
      this.selectedPillars.add(pillarId);
      wasAdded = true;
    }

    this._safeAudio('click', 1400);
    if (this.onPillarHighlight) {
      this.onPillarHighlight(pillarId);
    }
    this.update();

    const metrics = this.calculateMetrics();
    const pillarTitle = this.getDisciplineTitle(discipline);
    const key = wasAdded ? 'planner_sr_pillar_added' : 'planner_sr_pillar_removed';
    const fallback = `${pillarTitle} ${wasAdded ? 'selected' : 'deselected'}: ${metrics.activeCount} pillars active, ${metrics.velocityBoost} velocity, $${metrics.annualSavings} estimated annual value.`;
    this.announceStatus(
      formatMessage(
        key,
        {
          pillar: pillarTitle,
          count: metrics.activeCount,
          velocity: metrics.velocityBoost,
          savings: metrics.annualSavings,
        },
        fallback
      )
    );
  }

  calculateMetrics() {
    const stage = this.getStageConfig();
    const pCount = this.selectedPillars.size;

    // 1. Time to delivery
    const deliveryWeeks = Math.max(stage.minWeeks, Math.round(pCount * stage.weeksFactor));

    // 2. Velocity multiplier
    let velocityBoost = 1.6;
    for (const id of this.selectedPillars) {
      velocityBoost += PILLAR_VELOCITY[id] ?? 0.25;
    }

    // 3. Projected monthly ops/cloud cost savings & value across active disciplines
    const pillarMonthlyValue = {
      ai: 1400,
      systems: this.cloudMonthlySpend * 0.38,
      data: this.teamSize * 300,
      crm: this.teamSize * 250,
      growth: 850,
      seo: 900,
      governance: 700,
      fellowship: 600,
    };

    let estimatedMonthlySavings = 0;
    for (const id of this.selectedPillars) {
      estimatedMonthlySavings += pillarMonthlyValue[id] ?? 700;
    }

    // 4. Annual financial impact scaled by organizational stage
    const annualSavings = Math.round(estimatedMonthlySavings * stage.valueMultiplier * 12);

    // 5. Architecture reliability target
    const slaTarget =
      this.selectedPillars.has('systems') ||
      this.selectedPillars.has('governance') ||
      this.selectedStage === 'enterprise'
        ? '99.99%'
        : '99.95%';

    return {
      deliveryWeeks,
      velocityBoost: velocityBoost.toFixed(1) + 'x',
      annualSavings: annualSavings.toLocaleString(this.getLocaleNumberTag()),
      slaTarget,
      activeCount: pCount,
      stageLabel: this.getStageLabel(stage),
    };
  }

  render() {
    if (!this.container || this._destroyed) return;
    this._cleanupRenderListeners();
    this._renderController =
      typeof AbortController !== 'undefined' ? new AbortController() : null;

    const matchingPresetId = this.getMatchingPresetId();
    const mailSubject = encodeURIComponent(
      t('planner_cta_subject', 'Creative Prototype Architecture Inquiry - Fabian Velez')
    );

    this.container.innerHTML = `
      <div class="planner-card glass-panel">
        <div class="planner-header">
          <div class="planner-badge">${this.escapeHtml(t('planner_badge', 'Creative Lab Scoper'))}</div>
          <h1 class="planner-title">${this.escapeHtml(t('planner_title', 'Interactive Prototype & Architecture Scoper'))}</h1>
          <p class="planner-desc">${this.escapeHtml(t('planner_desc', 'Configure your creative technology pillars to scope prototype topology, iteration velocity, and engineering orchestration.'))}</p>
        </div>

        <!-- Presets Row -->
        <div class="planner-presets">
          <span class="preset-label" id="planner-presets-label">${this.escapeHtml(t('planner_presets_label', 'Templates:'))}</span>
          <div class="preset-pills-group" role="group" aria-labelledby="planner-presets-label">
            ${ROI_PRESETS.map((p) => {
              const isMatch = matchingPresetId === p.id;
              return `
                <button type="button" class="preset-pill ${isMatch ? 'active' : ''}" data-preset="${this.escapeHtml(p.id)}" aria-pressed="${isMatch ? 'true' : 'false'}">
                  ${this.escapeHtml(this.getPresetName(p))}
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Stage Selector (WAI-ARIA Radiogroup) -->
        <div class="planner-row">
          <span class="section-label" id="planner-stage-label">${this.escapeHtml(t('planner_stage_label', 'Company Stage & Scope'))}</span>
          <div class="stage-toggles" role="radiogroup" aria-labelledby="planner-stage-label">
            ${PLANNER_STAGES.map((stage) => {
              const isSelected = this.selectedStage === stage.id;
              return `
                <button type="button" class="stage-btn ${isSelected ? 'active' : ''}" role="radio" aria-checked="${isSelected ? 'true' : 'false'}" tabindex="${isSelected ? '0' : '-1'}" data-stage="${this.escapeHtml(stage.id)}">
                  <strong>${this.escapeHtml(this.getStageLabel(stage))}</strong>
                  <span>${this.escapeHtml(this.getStageSub(stage))}</span>
                  <svg class="stage-check-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true" focusable="false">${ICON_CHECK_SVG}</svg>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Disciplines Matrix (Toggle Buttons) -->
        <div class="planner-row">
          <span class="section-label" id="planner-pillars-label">
            ${this.escapeHtml(t('planner_pillars_label', 'Select Consulting & Technical Pillars'))}
            <span class="planner-pillar-count" id="planner-pillar-count"></span>
          </span>
          <div class="pillars-grid" role="group" aria-labelledby="planner-pillars-label">
            ${DISCIPLINES.map((d) => {
              const isSelected = this.selectedPillars.has(d.id);
              return `
                <button type="button" class="pillar-chip ${isSelected ? 'selected' : ''}" data-pillar="${this.escapeHtml(d.id)}" aria-pressed="${isSelected ? 'true' : 'false'}" style="--chip-color: ${this.escapeHtml(d.color)};">
                  <span class="chip-dot" aria-hidden="true"></span>
                  <span class="chip-name">${this.escapeHtml(d.number)} · ${this.escapeHtml(this.getDisciplineTitle(d))}</span>
                  <svg class="chip-check-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true" focusable="false">${ICON_CHECK_SVG}</svg>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Live Metrics Cards -->
        <div class="metrics-grid">
          <div class="metric-box">
            <span class="metric-kicker">${this.escapeHtml(t('planner_metric_velocity_kicker', 'Deployment Velocity'))}</span>
            <div class="metric-val text-gradient" id="metric-velocity">3.2x</div>
            <span class="metric-sub">${this.escapeHtml(t('planner_metric_velocity_sub', 'Faster sprint delivery'))}</span>
          </div>
          <div class="metric-box">
            <span class="metric-kicker">${this.escapeHtml(t('planner_metric_savings_kicker', 'Est. Annual Value'))}</span>
            <div class="metric-val text-gradient" id="metric-savings">$42,000</div>
            <span class="metric-sub">${this.escapeHtml(t('planner_metric_savings_sub', 'Saved in infra & manual ops'))}</span>
          </div>
          <div class="metric-box">
            <span class="metric-kicker">${this.escapeHtml(t('planner_metric_timeline_kicker', 'Target Schedule'))}</span>
            <div class="metric-val text-gradient" id="metric-timeline">5 Weeks</div>
            <span class="metric-sub">${this.escapeHtml(t('planner_metric_timeline_sub', 'From kickoff to production'))}</span>
          </div>
          <div class="metric-box">
            <span class="metric-kicker">${this.escapeHtml(t('planner_metric_sla_kicker', 'Architecture Target'))}</span>
            <div class="metric-val text-gradient" id="metric-sla">99.99%</div>
            <span class="metric-sub">${this.escapeHtml(t('planner_metric_sla_sub', 'Zero single points of failure'))}</span>
          </div>
        </div>

        <!-- Architecture Topology Blueprint -->
        <div class="blueprint-section">
          <div class="blueprint-header">
            <h2 class="blueprint-title" id="blueprint-heading">${this.escapeHtml(t('planner_blueprint_title', 'System Architecture Topology (Interactive Blueprint)'))}</h2>
            <div class="blueprint-copy-wrap">
              <button type="button" class="action-btn copy-btn" id="btn-copy-blueprint" command="--copy-blueprint" commandfor="blueprint-code">
                <svg class="copy-btn-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false">${ICON_COPY_SVG}</svg>
                <span>${this.escapeHtml(t('planner_copy_btn', 'Copy Architectural Spec'))}</span>
              </button>
              <span class="planner-copy-status" id="planner-copy-status" role="status" aria-live="polite"></span>
            </div>
          </div>
          <span class="sr-only" id="blueprint-sr-summary"></span>
          <div class="blueprint-display" id="blueprint-code" role="img" tabindex="0" aria-labelledby="blueprint-heading blueprint-sr-summary">
            <pre aria-hidden="true"><code class="ascii-diagram" id="blueprint-ascii"></code></pre>
          </div>
        </div>

        <!-- CTA footer -->
        <div class="planner-footer">
          <a href="mailto:${this.escapeHtml(PROFILE.emails.primary)}?subject=${mailSubject}" class="primary-btn pulse-glow">
            <span>${this.escapeHtml(t('planner_cta_btn', 'Prototype This Architecture with Fabián'))}</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
          </a>
          <span class="guarantee-note">${this.escapeHtml(t('planner_guarantee_note', '8+ years · 80+ founders mentored · Trujillo Alto, PR & Remote'))}</span>
        </div>

        <div class="sr-only" id="planner-live-status" role="status" aria-live="polite" aria-atomic="true"></div>
      </div>
    `;

    this.bindEvents();
    this.update();
  }

  bindEvents() {
    if (!this.container) return;

    // Stage radio buttons with WAI-ARIA roving tabindex, RTL mirroring, and arrow key navigation
    const stageGroup = this.container.querySelector('.stage-toggles');
    const stageButtons = Array.from(this.container.querySelectorAll('.stage-btn'));
    stageButtons.forEach((btn, idx) => {
      this._addListener(btn, 'click', () => {
        this.setStage(btn.dataset.stage);
      });

      this._addListener(btn, 'keydown', (e) => {
        if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
          return;
        }
        e.preventDefault();
        const isRtl =
          typeof getComputedStyle === 'function' &&
          stageGroup &&
          getComputedStyle(stageGroup)?.direction === 'rtl';

        let nextIdx = idx;
        if (e.key === 'ArrowRight') {
          nextIdx = (idx + (isRtl ? -1 : 1) + stageButtons.length) % stageButtons.length;
        } else if (e.key === 'ArrowLeft') {
          nextIdx = (idx + (isRtl ? 1 : -1) + stageButtons.length) % stageButtons.length;
        } else if (e.key === 'ArrowDown') {
          nextIdx = (idx + 1) % stageButtons.length;
        } else if (e.key === 'ArrowUp') {
          nextIdx = (idx - 1 + stageButtons.length) % stageButtons.length;
        } else if (e.key === 'Home') {
          nextIdx = 0;
        } else if (e.key === 'End') {
          nextIdx = stageButtons.length - 1;
        }
        const targetBtn = stageButtons[nextIdx];
        if (targetBtn) {
          this.setStage(targetBtn.dataset.stage, { focus: true });
        }
      });
    });

    // Preset pills
    this.container.querySelectorAll('.preset-pill').forEach((btn) => {
      this._addListener(btn, 'click', () => {
        this.setPreset(btn.dataset.preset);
      });
    });

    // Pillar chips
    this.container.querySelectorAll('.pillar-chip').forEach((chip) => {
      this._addListener(chip, 'click', () => {
        this.togglePillar(chip.dataset.pillar);
      });
    });

    // Copy blueprint via Invoker Commands (with single-path click fallback)
    if (typeof window !== 'undefined' && 'CommandEvent' in window) {
      this._addListener(
        this.container,
        'command',
        (event) => {
          if (event.command === '--copy-blueprint' && event.source) {
            this.copyBlueprint(event.source);
          }
        },
        { capture: true }
      );
    } else {
      const copyBtn = this.container.querySelector('#btn-copy-blueprint');
      this._addListener(copyBtn, 'click', (event) => {
        if (event.defaultPrevented) return;
        this.copyBlueprint(copyBtn);
      });
    }
  }

  async copyBlueprint(button) {
    if (!button || this._destroyed) return;
    const text = this.generateBlueprintMarkdown();
    const ok = await copyTextToClipboard(text);
    if (this._destroyed) return;
    if (ok) {
      this._safeAudio('confirm');
    }
    this.reportCopyFeedback(button, ok);
  }

  reportCopyFeedback(button, ok) {
    const statusEl = this.container?.querySelector?.('#planner-copy-status');
    const iconEl = button.querySelector('.copy-btn-icon');

    this._clearCopyTimer();
    if (this._copyFrame !== null) {
      if (typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(this._copyFrame);
      }
      this._copyFrame = null;
    }

    button.removeAttribute('data-copied');
    button.removeAttribute('data-failed');
    button.classList.remove('copied');

    if (statusEl) {
      statusEl.textContent = '';
    }

    // Trigger reflow to restart visual state cleanly on repeated clicks
    void button.offsetWidth;

    if (ok) {
      button.setAttribute('data-copied', '');
      button.classList.add('copied');
      if (iconEl) iconEl.innerHTML = ICON_CHECK_SVG;
    } else {
      button.setAttribute('data-failed', '');
      if (iconEl) iconEl.innerHTML = ICON_ERROR_SVG;
    }

    let message = ok
      ? t('planner_copied', 'Copied')
      : t('planner_copy_failed', 'Copy failed');
    if (message === this._lastCopyMessage) {
      message += '\u00A0';
    }
    this._lastCopyMessage = message;

    if (statusEl && !isLiveRegionBlocked(statusEl)) {
      statusEl.dataset.visible = 'true';
      statusEl.dataset.tone = ok ? 'success' : 'error';
      const write = () => {
        this._copyFrame = null;
        if (this._destroyed || isLiveRegionBlocked(statusEl)) return;
        statusEl.textContent = message;
      };
      if (typeof requestAnimationFrame === 'function') {
        this._copyFrame = requestAnimationFrame(write);
      } else {
        write();
      }
    }

    this._copyTimer = setTimeout(() => {
      if (this._destroyed) return;
      button.removeAttribute('data-copied');
      button.removeAttribute('data-failed');
      button.classList.remove('copied');
      if (iconEl) iconEl.innerHTML = ICON_COPY_SVG;
      if (statusEl) {
        statusEl.textContent = '';
        delete statusEl.dataset.visible;
        delete statusEl.dataset.tone;
      }
      this._copyTimer = null;
    }, 2000);
  }

  buildBlueprintDiagram() {
    const metrics = this.calculateMetrics();
    const activeDisciplines = this.getSelectedDisciplines();
    const previewNames = activeDisciplines.slice(0, 3).map((d) => this.getDisciplineTitle(d));
    const extraCount = activeDisciplines.length - previewNames.length;
    const moreLabel =
      extraCount > 0
        ? ` ${formatMessage('planner_more_pillars', { count: extraCount }, `(+${extraCount} more)`)}`
        : '';
    const pillarLine = previewNames.join(', ') + moreLabel;

    return [
      formatMessage(
        'planner_diagram_client',
        { stage: metrics.stageLabel },
        `[ Client Traffic & Touch Interfaces · ${metrics.stageLabel} ]`
      ),
      '           │',
      `           ${t('planner_diagram_edge_note', '▼ (Edge Caching, Security & Sub-50ms Routing)')}`,
      t('planner_diagram_cdn', '[ Cloudflare / Global Anycast CDN ]'),
      '           │',
      ' ┌─────────┴─────────┐',
      ' ▼                   ▼',
      t('planner_diagram_apps', '[ Edge SSR App ]    [ High-Concurrency API ]'),
      ' │                   │',
      ' └─────────┬─────────┘',
      '           ▼',
      t('planner_diagram_infra', '[ Resilient Infrastructure & AI Orchestration ]'),
      ` ${formatMessage('planner_diagram_services', { pillars: pillarLine }, `├── Containerized Microservices (${pillarLine})`)}`,
      ` ${t('planner_diagram_webhooks', '├── Real-Time Webhook Fabric & Event Brokers')}`,
      ` ${t('planner_diagram_vector', '└── Vector Index & LLM Safety Guards')}`,
      '           │',
      '           ▼',
      t('planner_diagram_storage', '[ Scalable Storage Layer ]'),
      ` ${formatMessage('planner_diagram_db', { sla: metrics.slaTarget }, `└── PostgreSQL + Multi-region Replicas (${metrics.slaTarget} SLA)`)}`,
    ].join('\n');
  }

  generateBlueprintMarkdown() {
    const metrics = this.calculateMetrics();
    const activeNames = this.getSelectedDisciplines().map((d) => this.getDisciplineTitle(d));
    const website = PROFILE.links?.website || 'https://novu.works';

    return [
      t('planner_md_header', '# NOVU WORKS — ARCHITECTURAL SPECIFICATION & BLUEPRINT'),
      t(
        'planner_md_prepared',
        'Prepared by: Fabián Vélez Vicente (Technical Consultant & Senior Software Engineer)'
      ),
      formatMessage(
        'planner_md_scope',
        { stage: metrics.stageLabel, stageId: this.selectedStage.toUpperCase() },
        `Scope: ${metrics.stageLabel} (${this.selectedStage.toUpperCase()}) Engineering Roadmap`
      ),
      formatMessage(
        'planner_md_pillars',
        { count: metrics.activeCount, pillars: activeNames.join(', ') },
        `Selected Pillars (${metrics.activeCount}): ${activeNames.join(', ')}`
      ),
      '',
      '============================================================',
      t('planner_md_value_heading', 'PROJECTED VALUE & IMPACT:'),
      formatMessage(
        'planner_md_velocity',
        { velocity: metrics.velocityBoost },
        `• Delivery Velocity:   ${metrics.velocityBoost}`
      ),
      formatMessage(
        'planner_md_savings',
        { savings: metrics.annualSavings },
        `• Est. Annual Savings: $${metrics.annualSavings}`
      ),
      formatMessage(
        'planner_md_timeline',
        { weeks: metrics.deliveryWeeks },
        `• Delivery Timeline:   ${metrics.deliveryWeeks} Weeks`
      ),
      formatMessage(
        'planner_md_sla',
        { sla: metrics.slaTarget },
        `• Target SLA:          ${metrics.slaTarget}`
      ),
      '',
      t('planner_md_topology', 'SYSTEM TOPOLOGY:'),
      this.buildBlueprintDiagram(),
      '============================================================',
      formatMessage(
        'planner_md_contact',
        { email: PROFILE.emails.primary, website },
        `Contact: ${PROFILE.emails.primary} | ${website}`
      ),
      t('planner_md_footer', 'Novu Works · Trujillo Alto, PR · Remote Worldwide'),
      '',
    ].join('\n');
  }

  update() {
    if (!this.container || this._destroyed) return;
    const metrics = this.calculateMetrics();
    const matchingPresetId = this.getMatchingPresetId();
    const activeDisciplines = this.getSelectedDisciplines();

    // Sync Presets
    this.container.querySelectorAll('.preset-pill').forEach((btn) => {
      const isMatch = matchingPresetId === btn.dataset.preset;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    });

    // Sync Stage Radio Group & Roving Tabindex
    this.container.querySelectorAll('.stage-btn').forEach((btn) => {
      const isActive = btn.dataset.stage === this.selectedStage;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-checked', isActive ? 'true' : 'false');
      btn.setAttribute('tabindex', isActive ? '0' : '-1');
    });

    // Sync Pillar Toggle Buttons
    this.container.querySelectorAll('.pillar-chip').forEach((chip) => {
      const isSelected = this.selectedPillars.has(chip.dataset.pillar);
      chip.classList.toggle('selected', isSelected);
      chip.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    });

    const countEl = this.container.querySelector('#planner-pillar-count');
    if (countEl) {
      countEl.textContent = formatMessage(
        'planner_pillar_count',
        { count: metrics.activeCount, total: DISCIPLINES.length },
        `(${metrics.activeCount} of ${DISCIPLINES.length} selected)`
      );
    }

    // Update Metric values
    const velEl = this.container.querySelector('#metric-velocity');
    const savEl = this.container.querySelector('#metric-savings');
    const timEl = this.container.querySelector('#metric-timeline');
    const slaEl = this.container.querySelector('#metric-sla');

    if (velEl) velEl.textContent = metrics.velocityBoost;
    if (savEl) savEl.textContent = `$${metrics.annualSavings}`;
    if (timEl) {
      timEl.textContent = formatMessage(
        'planner_metric_timeline_weeks',
        { weeks: metrics.deliveryWeeks },
        `${metrics.deliveryWeeks} Weeks`
      );
    }
    if (slaEl) slaEl.textContent = metrics.slaTarget;

    // Update Blueprint ASCII visual & screen-reader summary
    const asciiEl = this.container.querySelector('#blueprint-ascii');
    if (asciiEl) {
      asciiEl.textContent = this.buildBlueprintDiagram();
    }

    const srSummaryEl = this.container.querySelector('#blueprint-sr-summary');
    if (srSummaryEl) {
      const pillarList = activeDisciplines.map((d) => this.getDisciplineTitle(d)).join(', ');
      srSummaryEl.textContent = formatMessage(
        'planner_blueprint_sr',
        {
          stage: metrics.stageLabel,
          pillars: pillarList,
          sla: metrics.slaTarget,
        },
        `Four-tier system architecture for ${metrics.stageLabel} covering ${pillarList}: Client touch interfaces route through Cloudflare global CDN to Edge SSR and high-concurrency APIs, then into containerized microservices, webhook event brokers, and vector/LLM safety guards, backed by multi-region PostgreSQL targeting ${metrics.slaTarget} SLA.`
      );
    }
  }

  destroy() {
    if (this._destroyed) return;
    this._destroyed = true;
    this._clearCopyTimer();
    this._cancelPendingFrames();
    this._cleanupRenderListeners();
    if (this._lifecycleController) {
      this._lifecycleController.abort();
      this._lifecycleController = null;
    }
    while (this._lifecycleRemovers.length > 0) {
      this._lifecycleRemovers.pop()();
    }
    if (this.container) {
      PLANNER_CLEANUPS.delete(this.container);
    }
  }
}
