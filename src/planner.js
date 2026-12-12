// ─────────────────────────────────────────────────────────────
//  Novu Works — Interactive Prototype & Architecture Scoper
//  A creative technology scoping tool for makers, labs & teams.
// ─────────────────────────────────────────────────────────────

import { DISCIPLINES, ROI_PRESETS, PROFILE } from './data.js';
import { audio } from './audio.js';
import { copyTextToClipboard } from './utils.js';

const STAGES = [
  {
    id: 'seed',
    label: 'Pre-Seed / Seed',
    sub: 'Fast MVP & Launch',
    weeksFactor: 1.5,
    minWeeks: 3,
    valueMultiplier: 1.0,
  },
  {
    id: 'series-a',
    label: 'Series A / Growth',
    sub: 'Scale & Reliability',
    weeksFactor: 2.1,
    minWeeks: 5,
    valueMultiplier: 1.45,
  },
  {
    id: 'enterprise',
    label: 'Enterprise / Scale',
    sub: 'Optimization & FinOps',
    weeksFactor: 2.6,
    minWeeks: 7,
    valueMultiplier: 2.1,
  },
];

const DISCIPLINE_BY_ID = new Map(DISCIPLINES.map((d) => [d.id, d]));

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
    this._lastCopyMessage = '';
    this._lastStatusMessage = '';

    this.render();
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

  getStageConfig(stageId = this.selectedStage) {
    return STAGES.find((s) => s.id === stageId) || STAGES[0];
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

  announceStatus(message) {
    const region = this.container?.querySelector?.('#planner-live-status');
    if (!region || !message) return;

    let announcement = message;
    if (announcement === this._lastStatusMessage) {
      announcement += '\u00A0';
    }
    this._lastStatusMessage = announcement;
    region.textContent = '';

    const write = () => {
      region.textContent = announcement;
    };
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(write);
    } else {
      write();
    }
  }

  setStage(stageId, { focus = false, announce = true } = {}) {
    const stage = STAGES.find((s) => s.id === stageId);
    if (!stage) return;

    this.selectedStage = stage.id;
    audio.click(1100);
    this.update();

    if (focus) {
      this.container.querySelector(`.stage-btn[data-stage="${stage.id}"]`)?.focus();
    }

    if (announce) {
      const metrics = this.calculateMetrics();
      this.announceStatus(
        `Stage set to ${stage.label}: ${metrics.velocityBoost} velocity, $${metrics.annualSavings} estimated annual value, ${metrics.deliveryWeeks} weeks schedule.`
      );
    }
  }

  setPreset(presetId) {
    const preset = ROI_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const validPillars = (preset.pillars || []).filter((id) => DISCIPLINE_BY_ID.has(id));
    if (validPillars.length === 0) return;

    this.selectedPillars = new Set(validPillars);
    audio.confirm();
    if (this.onPillarHighlight) {
      this.onPillarHighlight(validPillars[0]);
    }
    this.update();

    const metrics = this.calculateMetrics();
    this.announceStatus(
      `Applied ${preset.name} template: ${metrics.activeCount} pillars selected, ${metrics.velocityBoost} velocity, $${metrics.annualSavings} estimated annual value.`
    );
  }

  togglePillar(pillarId) {
    if (!DISCIPLINE_BY_ID.has(pillarId)) return;

    const discipline = DISCIPLINE_BY_ID.get(pillarId);
    let wasAdded = false;

    if (this.selectedPillars.has(pillarId)) {
      if (this.selectedPillars.size <= 1) {
        audio.click(650);
        this.announceStatus('At least one technical pillar must remain selected.');
        return;
      }
      this.selectedPillars.delete(pillarId);
    } else {
      this.selectedPillars.add(pillarId);
      wasAdded = true;
    }

    audio.click(1400);
    if (this.onPillarHighlight) {
      this.onPillarHighlight(pillarId);
    }
    this.update();

    const metrics = this.calculateMetrics();
    this.announceStatus(
      `${discipline.title} ${wasAdded ? 'selected' : 'deselected'}: ${metrics.activeCount} pillars active, ${metrics.velocityBoost} velocity, $${metrics.annualSavings} estimated annual value.`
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
      annualSavings: annualSavings.toLocaleString('en-US'),
      slaTarget,
      activeCount: pCount,
      stageLabel: stage.label,
    };
  }

  render() {
    const matchingPresetId = this.getMatchingPresetId();

    this.container.innerHTML = `
      <div class="planner-card glass-panel">
        <div class="planner-header">
          <div class="planner-badge">Creative Lab Scoper</div>
          <h1 class="planner-title">Interactive Prototype &amp; Architecture Scoper</h1>
          <p class="planner-desc">Configure your creative technology pillars to scope prototype topology, iteration velocity, and engineering orchestration.</p>
        </div>

        <!-- Presets Row -->
        <div class="planner-presets">
          <span class="preset-label" id="planner-presets-label">Templates:</span>
          <div class="preset-pills-group" role="group" aria-labelledby="planner-presets-label">
            ${ROI_PRESETS.map((p) => {
              const isMatch = matchingPresetId === p.id;
              return `
                <button type="button" class="preset-pill ${isMatch ? 'active' : ''}" data-preset="${this.escapeHtml(p.id)}" aria-pressed="${isMatch ? 'true' : 'false'}">
                  ${this.escapeHtml(p.name)}
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Stage Selector (WAI-ARIA Radiogroup) -->
        <div class="planner-row">
          <span class="section-label" id="planner-stage-label">Company Stage &amp; Scope</span>
          <div class="stage-toggles" role="radiogroup" aria-labelledby="planner-stage-label">
            ${STAGES.map((stage) => {
              const isSelected = this.selectedStage === stage.id;
              return `
                <button type="button" class="stage-btn ${isSelected ? 'active' : ''}" role="radio" aria-checked="${isSelected ? 'true' : 'false'}" tabindex="${isSelected ? '0' : '-1'}" data-stage="${this.escapeHtml(stage.id)}">
                  <strong>${this.escapeHtml(stage.label)}</strong>
                  <span>${this.escapeHtml(stage.sub)}</span>
                  <svg class="stage-check-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true" focusable="false">${ICON_CHECK_SVG}</svg>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Disciplines Matrix (Toggle Buttons) -->
        <div class="planner-row">
          <span class="section-label" id="planner-pillars-label">
            Select Consulting &amp; Technical Pillars
            <span class="planner-pillar-count" id="planner-pillar-count"></span>
          </span>
          <div class="pillars-grid" role="group" aria-labelledby="planner-pillars-label">
            ${DISCIPLINES.map((d) => {
              const isSelected = this.selectedPillars.has(d.id);
              return `
                <button type="button" class="pillar-chip ${isSelected ? 'selected' : ''}" data-pillar="${this.escapeHtml(d.id)}" aria-pressed="${isSelected ? 'true' : 'false'}" style="--chip-color: ${this.escapeHtml(d.color)};">
                  <span class="chip-dot" aria-hidden="true"></span>
                  <span class="chip-name">${this.escapeHtml(d.number)} · ${this.escapeHtml(d.title)}</span>
                  <svg class="chip-check-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true" focusable="false">${ICON_CHECK_SVG}</svg>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Live Metrics Cards -->
        <div class="metrics-grid">
          <div class="metric-box">
            <span class="metric-kicker">Deployment Velocity</span>
            <div class="metric-val text-gradient" id="metric-velocity">3.2x</div>
            <span class="metric-sub">Faster sprint delivery</span>
          </div>
          <div class="metric-box">
            <span class="metric-kicker">Est. Annual Value</span>
            <div class="metric-val text-gradient" id="metric-savings">$42,000</div>
            <span class="metric-sub">Saved in infra &amp; manual ops</span>
          </div>
          <div class="metric-box">
            <span class="metric-kicker">Target Schedule</span>
            <div class="metric-val text-gradient" id="metric-timeline">5 Weeks</div>
            <span class="metric-sub">From kickoff to production</span>
          </div>
          <div class="metric-box">
            <span class="metric-kicker">Architecture Target</span>
            <div class="metric-val text-gradient" id="metric-sla">99.99%</div>
            <span class="metric-sub">Zero single points of failure</span>
          </div>
        </div>

        <!-- Architecture Topology Blueprint -->
        <div class="blueprint-section">
          <div class="blueprint-header">
            <h2 class="blueprint-title" id="blueprint-heading">System Architecture Topology (Interactive Blueprint)</h2>
            <div class="blueprint-copy-wrap">
              <button type="button" class="action-btn copy-btn" id="btn-copy-blueprint" command="--copy-blueprint" commandfor="blueprint-code">
                <svg class="copy-btn-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false">${ICON_COPY_SVG}</svg>
                <span>Copy Architectural Spec</span>
              </button>
              <span class="planner-copy-status" id="planner-copy-status" role="status" aria-live="polite"></span>
            </div>
          </div>
          <span class="sr-only" id="blueprint-sr-summary"></span>
          <div class="blueprint-display" id="blueprint-code" role="img" aria-labelledby="blueprint-heading blueprint-sr-summary">
            <pre aria-hidden="true"><code class="ascii-diagram" id="blueprint-ascii"></code></pre>
          </div>
        </div>

        <!-- CTA footer -->
        <div class="planner-footer">
          <a href="mailto:${this.escapeHtml(PROFILE.emails.primary)}?subject=Creative%20Prototype%20Architecture%20Inquiry%20-%20Fabian%20Velez" class="primary-btn pulse-glow">
            <span>Prototype This Architecture with Fabian</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
          </a>
          <span class="guarantee-note">8+ years · 80+ founders mentored · Trujillo Alto, PR &amp; Remote</span>
        </div>

        <div class="sr-only" id="planner-live-status" role="status" aria-live="polite" aria-atomic="true"></div>
      </div>
    `;

    this.bindEvents();
    this.update();
  }

  bindEvents() {
    // Stage radio buttons with WAI-ARIA roving tabindex & arrow key navigation
    const stageButtons = Array.from(this.container.querySelectorAll('.stage-btn'));
    stageButtons.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        this.setStage(btn.dataset.stage);
      });

      btn.addEventListener('keydown', (e) => {
        if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
          return;
        }
        e.preventDefault();
        let nextIdx = idx;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          nextIdx = (idx + 1) % stageButtons.length;
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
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
      btn.addEventListener('click', () => {
        this.setPreset(btn.dataset.preset);
      });
    });

    // Pillar chips
    this.container.querySelectorAll('.pillar-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        this.togglePillar(chip.dataset.pillar);
      });
    });

    // Copy blueprint via Invoker Commands (with single-path click fallback)
    if (typeof window !== 'undefined' && 'CommandEvent' in window) {
      this.container.addEventListener(
        'command',
        (event) => {
          if (event.command === '--copy-blueprint' && event.source) {
            this.copyBlueprint(event.source);
          }
        },
        true
      );
    } else {
      const copyBtn = this.container.querySelector('#btn-copy-blueprint');
      copyBtn?.addEventListener('click', (event) => {
        if (event.defaultPrevented) return;
        this.copyBlueprint(copyBtn);
      });
    }
  }

  async copyBlueprint(button) {
    if (!button) return;
    const text = this.generateBlueprintMarkdown();
    const ok = await copyTextToClipboard(text);
    if (ok) {
      audio.confirm();
    }
    this.reportCopyFeedback(button, ok);
  }

  reportCopyFeedback(button, ok) {
    const statusEl = this.container.querySelector('#planner-copy-status');
    const iconEl = button.querySelector('.copy-btn-icon');

    if (this._copyTimer) {
      clearTimeout(this._copyTimer);
      this._copyTimer = null;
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

    let message = ok ? 'Copied' : 'Copy failed';
    if (message === this._lastCopyMessage) {
      message += '\u00A0';
    }
    this._lastCopyMessage = message;

    if (statusEl) {
      statusEl.dataset.visible = 'true';
      statusEl.dataset.tone = ok ? 'success' : 'error';
      const write = () => {
        statusEl.textContent = message;
      };
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(write);
      } else {
        write();
      }
    }

    this._copyTimer = setTimeout(() => {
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
    const previewNames = activeDisciplines.slice(0, 3).map((d) => d.title);
    const extraCount = activeDisciplines.length - previewNames.length;
    const pillarLine =
      previewNames.join(', ') + (extraCount > 0 ? ` (+${extraCount} more)` : '');

    return [
      `[ Client Traffic & Touch Interfaces · ${metrics.stageLabel} ]`,
      '           │',
      '           ▼ (Edge Caching, Security & Sub-50ms Routing)',
      '[ Cloudflare / Global Anycast CDN ]',
      '           │',
      ' ┌─────────┴─────────┐',
      ' ▼                   ▼',
      '[ Edge SSR App ]    [ High-Concurrency API ]',
      ' │                   │',
      ' └─────────┬─────────┘',
      '           ▼',
      '[ Resilient Infrastructure & AI Orchestration ]',
      ` ├── Containerized Microservices (${pillarLine})`,
      ' ├── Real-Time Webhook Fabric & Event Brokers',
      ' └── Vector Index & LLM Safety Guards',
      '           │',
      '           ▼',
      '[ Scalable Storage Layer ]',
      ` └── PostgreSQL + Multi-region Replicas (${metrics.slaTarget} SLA)`,
    ].join('\n');
  }

  generateBlueprintMarkdown() {
    const metrics = this.calculateMetrics();
    const activeNames = this.getSelectedDisciplines().map((d) => d.title);

    return `# NOVU WORKS — ARCHITECTURAL SPECIFICATION & BLUEPRINT
Prepared by: Fabian Velez (Technical Consultant & Senior Software Engineer)
Scope: ${metrics.stageLabel} (${this.selectedStage.toUpperCase()}) Engineering Roadmap
Selected Pillars (${metrics.activeCount}): ${activeNames.join(', ')}

============================================================
PROJECTED VALUE & IMPACT:
• Delivery Velocity:   ${metrics.velocityBoost}
• Est. Annual Savings: $${metrics.annualSavings}
• Delivery Timeline:   ${metrics.deliveryWeeks} Weeks
• Target SLA:          ${metrics.slaTarget}

SYSTEM TOPOLOGY:
[ Global Users / Tesla HUD / Devices ]
               │
               ▼  (Edge Caching & SSL)
   [ Cloudflare / Edge CDN ]
               │
   ┌───────────┴───────────┐
   ▼                       ▼
[ Next.js SSR Web ]    [ Event Ingress API ]
   │                       │
   └───────────┬───────────┘
               ▼
[ Microservices & AI Agent Fabric ]
   ├── High-throughput Cloud Compute (GCP / Firebase)
   ├── Vector Knowledge Base (RAG)
   └── Automated Multi-system Webhooks (CRM/Data)
               │
               ▼
[ Resilient Persistence & Cache ]
   ├── PostgreSQL / ACID Data Store
   └── Redis Low-Latency Distributed Cache
============================================================
Contact: ${PROFILE.emails.primary} | ${PROFILE.links?.website || 'https://novu.works'}
Novu Works · Puerto Rico · Remote Worldwide
`;
  }

  update() {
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
      countEl.textContent = `(${metrics.activeCount} of ${DISCIPLINES.length} selected)`;
    }

    // Update Metric values
    const velEl = this.container.querySelector('#metric-velocity');
    const savEl = this.container.querySelector('#metric-savings');
    const timEl = this.container.querySelector('#metric-timeline');
    const slaEl = this.container.querySelector('#metric-sla');

    if (velEl) velEl.textContent = metrics.velocityBoost;
    if (savEl) savEl.textContent = `$${metrics.annualSavings}`;
    if (timEl) timEl.textContent = `${metrics.deliveryWeeks} Weeks`;
    if (slaEl) slaEl.textContent = metrics.slaTarget;

    // Update Blueprint ASCII visual & screen-reader summary
    const asciiEl = this.container.querySelector('#blueprint-ascii');
    if (asciiEl) {
      asciiEl.textContent = this.buildBlueprintDiagram();
    }

    const srSummaryEl = this.container.querySelector('#blueprint-sr-summary');
    if (srSummaryEl) {
      const pillarList = activeDisciplines.map((d) => d.title).join(', ');
      srSummaryEl.textContent =
        `Four-tier system architecture for ${metrics.stageLabel} covering ${pillarList}: ` +
        'Client touch interfaces route through Cloudflare global CDN to Edge SSR and high-concurrency APIs, ' +
        'then into containerized microservices, webhook event brokers, and vector/LLM safety guards, ' +
        `backed by multi-region PostgreSQL targeting ${metrics.slaTarget} SLA.`;
    }
  }
}
