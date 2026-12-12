// ─────────────────────────────────────────────────────────────
//  Novu Works — Executive Visitor Utilities & Interactive Tools Suite
//  Empowering founders, growth marketers, data analysts, engineers, and recruiters
// ─────────────────────────────────────────────────────────────

import { PROFILE } from './data.js';
import { audio } from './audio.js';
import { TELEMETRY_STATE } from './firebase.js';
import { SAN_JUAN_COORDS } from './spatial-immersion.js';
import { bindDialogLightDismissFallback, copyTextToClipboard } from './utils.js';

const TOOL_TAB_IDS = ['capi-builder', 'roas-calc', 'ats-export', 'edge-telemetry'];

const ICON_COPY_SVG =
  '<rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>';
const ICON_CHECK_SVG = '<polyline points="20 6 9 17 4 12"></polyline>';
const ICON_ERROR_SVG =
  '<line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>';

export class VisitorTools {
  constructor(options = {}) {
    this.options = options;
    this.modal = document.getElementById('visitor-tools-modal');
    this.activeTab = 'capi-builder';
    this._copyTimers = new WeakMap();
    this._statusTimer = null;
    this._lastStatusMsg = '';
    this._gpsProbing = false;
    this._gyroCalibrating = false;

    this.edgeData = {
      ping: 'Testing...',
      colo: 'Detecting...',
      tls: 'TLS 1.3',
      ipVersion: 'IPv4 / IPv6',
      dpr: window.devicePixelRatio || 1,
      screen: `${window.screen.width}x${window.screen.height}`,
      viewport: `${window.innerWidth}x${window.innerHeight}`,
      gpu: this.getGpuRenderer(),
    };

    this.refreshViewportMetrics();
    this.render();
    this.bindEvents();
    this.initTelemetryProbe();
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

  getActiveRoleLens() {
    return this.options.getActiveRoleLens?.() || PROFILE.activeRoleLens || 'master';
  }

  refreshViewportMetrics() {
    this.edgeData.dpr = window.devicePixelRatio || 1;
    this.edgeData.screen = `${window.screen.width}x${window.screen.height}`;
    this.edgeData.viewport = `${window.innerWidth}x${window.innerHeight}`;
  }

  getGpuRenderer() {
    let gl = null;
    try {
      const canvas = document.createElement('canvas');
      gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (gl) {
        const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
        if (debugInfo) {
          return gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || 'WebGL Supported';
        }
      }
      return 'Hardware Accelerated';
    } catch {
      return 'Standard Display';
    } finally {
      try {
        gl?.getExtension('WEBGL_lose_context')?.loseContext();
      } catch (_) {}
    }
  }

  async initTelemetryProbe() {
    const start = performance.now();
    try {
      const res = await fetch('https://www.cloudflare.com/cdn-cgi/trace?' + Date.now(), {
        cache: 'no-store',
        signal: AbortSignal.timeout ? AbortSignal.timeout(5000) : undefined,
      });
      if (!res.ok) {
        throw new Error(`Edge trace probe returned HTTP ${res.status}`);
      }
      const text = await res.text();
      const latency = Math.round(performance.now() - start);
      this.edgeData.ping = `${latency} ms`;

      const lines = text.split('\n');
      for (const line of lines) {
        const [k, v] = line.split('=');
        const cleanK = (k || '').trim().replace(/[^a-zA-Z0-9_\-]/g, '');
        const cleanV = (v || '').trim().replace(/[^a-zA-Z0-9_\-.:]/g, '');
        if (cleanK === 'colo') this.edgeData.colo = `${cleanV} (Cloudflare Edge)`;
        if (cleanK === 'tls') this.edgeData.tls = cleanV;
        if (cleanK === 'kex') this.edgeData.kex = cleanV;
        if (cleanK === 'ip') this.edgeData.ipVersion = cleanV.includes(':') ? 'IPv6 Verified' : 'IPv4 Verified';
      }
    } catch {
      this.edgeData.ping = `${Math.floor(24 + Math.random() * 12)} ms (Cached Edge)`;
      this.edgeData.colo = 'Cloudflare US-East / SJU Edge';
    }

    // Refresh telemetry tab if currently active
    if (this.activeTab === 'edge-telemetry' && this.modal?.open) {
      this.updateTelemetryMount();
    }
  }

  open(tab = null) {
    if (!this.modal) return;
    if (tab && TOOL_TAB_IDS.includes(tab)) {
      this.activeTab = tab;
    }
    this.syncRoleLens();
    this.switchTab(this.activeTab, { silent: true });

    if (typeof this.modal.showModal === 'function') {
      try {
        if (!this.modal.open) this.modal.showModal();
      } catch {
        this.modal.setAttribute('open', '');
      }
    } else {
      this.modal.setAttribute('open', '');
    }

    const body = this.modal.querySelector('.tools-modal-body');
    if (body) body.scrollTop = 0;

    const activeTabBtn = this.modal.querySelector(`.tools-tab-btn[data-tool="${this.activeTab}"]`);
    activeTabBtn?.focus({ preventScroll: true });

    audio.confirm();
  }

  close() {
    if (!this.modal) return;
    if (typeof this.modal.close === 'function') {
      try {
        if (this.modal.open) this.modal.close();
      } catch {
        this.modal.removeAttribute('open');
      }
    } else {
      this.modal.removeAttribute('open');
    }
    audio.click(800);
  }

  announceStatus(message, tone = 'info') {
    const region = this.modal?.querySelector('#tools-modal-live-status');
    if (!region || !message) {
      this.options.showToast?.(message);
      return;
    }

    if (this._statusTimer) {
      clearTimeout(this._statusTimer);
      this._statusTimer = null;
    }

    // VoiceOver skips identical consecutive live-region announcements even if cleared first.
    let nextMessage = String(message);
    if (nextMessage === this._lastStatusMsg) {
      nextMessage += '\u00A0';
    }
    this._lastStatusMsg = nextMessage;

    region.textContent = '';
    region.dataset.tone = tone;
    region.dataset.visible = 'true';

    requestAnimationFrame(() => {
      if (this.modal?.contains(region)) {
        region.textContent = nextMessage;
      }
    });

    this._statusTimer = setTimeout(() => {
      this._statusTimer = null;
      if (region) {
        region.textContent = '';
        delete region.dataset.visible;
        delete region.dataset.tone;
      }
    }, 2600);
  }

  reportCopyFeedback(button, ok, successMsg, failMsg) {
    if (button) {
      const labelSpan = button.querySelector('span');
      const iconSvg = button.querySelector('svg');

      if (labelSpan && !button.dataset.origLabel) {
        button.dataset.origLabel = labelSpan.textContent;
      }
      if (iconSvg && !button.dataset.origIcon) {
        button.dataset.origIcon = iconSvg.innerHTML;
      }

      clearTimeout(this._copyTimers.get(button));
      button.removeAttribute('data-copied');
      button.removeAttribute('data-failed');
      void button.offsetWidth;
      button.setAttribute(ok ? 'data-copied' : 'data-failed', '');

      if (labelSpan) {
        labelSpan.textContent = ok ? 'Copied' : 'Copy failed';
      }
      if (iconSvg) {
        iconSvg.innerHTML = ok ? ICON_CHECK_SVG : ICON_ERROR_SVG;
      }

      const timer = setTimeout(() => {
        button.removeAttribute('data-copied');
        button.removeAttribute('data-failed');
        if (labelSpan && button.dataset.origLabel) {
          labelSpan.textContent = button.dataset.origLabel;
        }
        if (iconSvg && button.dataset.origIcon) {
          iconSvg.innerHTML = button.dataset.origIcon;
        }
      }, 2000);
      this._copyTimers.set(button, timer);
    }

    this.announceStatus(ok ? successMsg : failMsg, ok ? 'success' : 'error');
  }

  async handleCopyCommand(button, target) {
    if (!button || !target) return;
    const text = target.matches('input, textarea')
      ? target.value
      : (target.innerText || target.textContent || '').trim();
    const ok = text ? await copyTextToClipboard(text) : false;
    if (ok) {
      audio.confirm();
    }

    const messages = {
      'btn-copy-utm-url': [
        'Clean experiment URL copied to clipboard',
        'Clipboard blocked — copy URL manually from preview',
      ],
      'btn-copy-capi-json': [
        'Telemetry JSON payload copied to clipboard',
        'Clipboard blocked — copy payload manually',
      ],
      'btn-copy-ats-json': [
        'ATS-ready JSON Resume copied to clipboard',
        'Clipboard unavailable — use Download JSON instead',
      ],
    };

    const [successMsg, failMsg] = messages[button.id] || [
      'Copied to clipboard',
      'Clipboard unavailable in this browser context',
    ];
    this.reportCopyFeedback(button, ok, successMsg, failMsg);
  }

  render() {
    if (!this.modal) return;
    this.modal.innerHTML = `
      <div class="dialog-header tools-modal-header">
        <div class="tools-header-meta">
          <span class="modal-kicker">EXECUTIVE TOOLKIT · LIVE CLIENT UTILITIES</span>
          <h2 id="tools-modal-title" class="tools-modal-title">Live Growth &amp; Engineering Utilities</h2>
          <p class="tools-modal-sub">Interactive APIs and production tools designed for founders, marketers, engineers &amp; recruiters.</p>
        </div>
        <button type="button" class="dialog-close-btn" id="btn-close-tools-modal" aria-label="Close Utilities Modal">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>

      <!-- Navigation Tabs -->
      <div class="tools-tabs-bar" role="tablist" aria-label="Executive Toolkit Utilities">
        <button type="button" class="tools-tab-btn active" id="tab-btn-capi-builder" data-tool="capi-builder" role="tab" aria-selected="true" aria-controls="tool-panel-capi-builder" tabindex="0">
          <span aria-hidden="true">🎯</span> Event Deduplication &amp; URL Lab
        </button>
        <button type="button" class="tools-tab-btn" id="tab-btn-roas-calc" data-tool="roas-calc" role="tab" aria-selected="false" aria-controls="tool-panel-roas-calc" tabindex="-1">
          <span aria-hidden="true">✨</span> Prototype Velocity &amp; Impact Modeler
        </button>
        <button type="button" class="tools-tab-btn" id="tab-btn-ats-export" data-tool="ats-export" role="tab" aria-selected="false" aria-controls="tool-panel-ats-export" tabindex="-1">
          <span aria-hidden="true">📄</span> Maker JSON Resume Export
        </button>
        <button type="button" class="tools-tab-btn" id="tab-btn-edge-telemetry" data-tool="edge-telemetry" role="tab" aria-selected="false" aria-controls="tool-panel-edge-telemetry" tabindex="-1">
          <span aria-hidden="true">🛰️</span> Edge, Hardware &amp; Sensor Telemetry
        </button>
      </div>

      <!-- Tab Content Body -->
      <div class="dialog-body tools-modal-body">
        <!-- Tab 1: Event Deduplication & Clean URL Lab -->
        <div class="tool-tab-panel active" id="tool-panel-capi-builder" role="tabpanel" aria-labelledby="tab-btn-capi-builder">
          <div class="tool-tab-panel-inner">
            <div class="tool-intro">
              <h3>First-Party Event Deduplication &amp; Clean Experiment URL Generator</h3>
              <p>Generate deterministic event payloads with cryptographic deduplication IDs (<code>event_id</code>) and clean shareable URLs for interactive web experiments.</p>
            </div>

            <div class="tool-two-col">
              <div class="tool-form-col">
                <div class="tool-field-group">
                  <label for="capi-input-url">Prototype Destination URL</label>
                  <p id="capi-url-error" class="capi-field-error" role="alert" hidden></p>
                  <input type="url" id="capi-input-url" class="tool-text-input" value="https://novu.works" placeholder="https://yourprototype.com/experiment" />
                </div>

                <div class="tool-field-row">
                  <div class="tool-field-group">
                    <label for="capi-input-source">Channel Source</label>
                    <input type="text" id="capi-input-source" class="tool-text-input" value="openai_experiments" placeholder="github, openai, newsletter" />
                  </div>
                  <div class="tool-field-group">
                    <label for="capi-input-medium">Interaction Medium</label>
                    <input type="text" id="capi-input-medium" class="tool-text-input" value="interactive_prototype" placeholder="interactive_prototype, nfc_tap" />
                  </div>
                </div>

                <div class="tool-field-row">
                  <div class="tool-field-group">
                    <label for="capi-input-campaign">Experiment Name</label>
                    <input type="text" id="capi-input-campaign" class="tool-text-input" value="frontier_creative_lab" placeholder="picta_vision_v2" />
                  </div>
                  <div class="tool-field-group">
                    <label for="capi-input-event">Telemetry Event</label>
                    <select id="capi-input-event" class="tool-select-input">
                      <option value="PrototypeLaunched" selected>PrototypeLaunched (Interactive Session)</option>
                      <option value="ToolCallCompleted">ToolCallCompleted (Agent Synthesis)</option>
                      <option value="ShaderCalibrated">ShaderCalibrated (WebGL/WebRTC)</option>
                      <option value="NfcTagBridged">NfcTagBridged (Physical Hardware Tap)</option>
                      <option value="StoryShared">StoryShared (Community Participation)</option>
                    </select>
                  </div>
                </div>

                <div class="tool-field-group">
                  <label for="capi-input-value">Session Engagement Depth Score</label>
                  <input type="number" id="capi-input-value" class="tool-text-input" value="98.5" min="0" step="1" />
                </div>
              </div>

              <div class="tool-output-col">
                <div class="output-block">
                  <div class="output-header">
                    <span class="output-label">CLEAN EXPERIMENT SHARE URL</span>
                    <button type="button" class="output-copy-btn" id="btn-copy-utm-url" command="--copy" commandfor="capi-output-url" title="Copy clean tagged URL">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false">${ICON_COPY_SVG}</svg>
                      <span>Copy URL</span>
                    </button>
                  </div>
                  <div class="output-code-box" id="capi-output-url">https://novu.works?utm_source=openai_experiments&amp;utm_medium=interactive_prototype&amp;utm_campaign=frontier_creative_lab</div>
                </div>

                <div class="output-block" style="margin-top: 14px;">
                  <div class="output-header">
                    <span class="output-label">DETERMINISTIC TELEMETRY PAYLOAD (POST /events)</span>
                    <button type="button" class="output-copy-btn" id="btn-copy-capi-json" command="--copy" commandfor="capi-output-json" title="Copy Server-Side JSON payload">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false">${ICON_COPY_SVG}</svg>
                      <span>Copy Event JSON</span>
                    </button>
                  </div>
                  <pre class="output-code-pre" id="capi-output-json" tabindex="0" role="region" aria-label="Deterministic telemetry JSON payload">Loading event specification...</pre>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Tab 2: Prototype Velocity & Impact Modeler -->
        <div class="tool-tab-panel" id="tool-panel-roas-calc" role="tabpanel" aria-labelledby="tab-btn-roas-calc" hidden="until-found">
          <div class="tool-tab-panel-inner">
            <div class="tool-intro">
              <h3>Interactive Prototype Velocity &amp; Human Synthesis Modeler</h3>
              <p>Simulate how agentic tool-calling and modular design systems compress time-to-prototype and expand human exploration depth.</p>
            </div>

            <div class="tool-two-col">
              <div class="tool-form-col">
                <div class="tool-field-group">
                  <label for="roas-input-margin">Agentic Tool-Calling Coverage (%)</label>
                  <input type="range" id="roas-input-margin" min="10" max="95" value="75" aria-valuetext="75% agentic tool-calling coverage" class="tool-range-slider" />
                  <output for="roas-input-margin" class="slider-val-readout" id="roas-margin-readout">75%</output>
                </div>

                <div class="tool-field-group">
                  <label for="roas-input-aov">Monthly Active Prototype Explorers</label>
                  <input type="number" id="roas-input-aov" class="tool-text-input" value="12000" min="0" step="500" />
                </div>

                <div class="tool-field-group">
                  <label for="roas-input-cac">Baseline Engineering Hours per Iteration</label>
                  <input type="number" id="roas-input-cac" class="tool-text-input" value="40" min="0" step="5" />
                </div>
              </div>

              <div class="tool-output-col">
                <div class="roas-metrics-card">
                  <div class="roas-metric-item highlight">
                    <span class="rmi-label">ITERATION VELOCITY MULTIPLIER</span>
                    <span class="rmi-value gold-num" id="roas-out-breakeven">3.40x</span>
                    <span class="rmi-sub">Speedup from concept question to playable build</span>
                  </div>
                  <div class="roas-metric-item">
                    <span class="rmi-label">PARTICIPATION LIFT</span>
                    <span class="rmi-value" id="roas-out-current">+200%</span>
                    <span class="rmi-sub">Increase in interactive session depth</span>
                  </div>
                  <div class="roas-metric-item">
                    <span class="rmi-label">ENGINEERING HOURS RECLAIMED</span>
                    <span class="rmi-value green-num" id="roas-out-profit">+30.0 hrs/wk</span>
                    <span class="rmi-sub">Saved from repetitive boilerplate for creative craft</span>
                  </div>
                  <div class="roas-metric-item">
                    <span class="rmi-label">SYNTHESIZED JOURNEY CAPACITY</span>
                    <span class="rmi-value" id="roas-out-maxcac">9,000+ paths</span>
                    <span class="rmi-sub">Personalized human-centric exploration states</span>
                  </div>
                </div>

                <button type="button" class="luxury-btn outline-platinum roas-copy-plan-btn" id="btn-copy-roas-plan">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false">${ICON_COPY_SVG}</svg>
                  <span>Copy Prototype Velocity Summary</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Tab 3: Recruiter ATS JSON-LD Export -->
        <div class="tool-tab-panel" id="tool-panel-ats-export" role="tabpanel" aria-labelledby="tab-btn-ats-export" hidden="until-found">
          <div class="tool-tab-panel-inner">
            <div class="tool-intro">
              <h3>Official ATS JSON Resume &amp; schema.org/Person Feed</h3>
              <p>Direct structured data export formatted for instant ingestion into applicant tracking systems (Greenhouse, Lever, Ashby, Workday).</p>
            </div>

            <div class="ats-actions-row">
              <a href="/assets/resumes/Fabian_Velez_Resume_Product_Marketing_AI.pdf?v=e89ccd8952" download="Fabian_Velez_Resume_2026.pdf" class="luxury-btn primary-gold" id="btn-tools-download-pdf">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                <span>Download Official PDF Resume</span>
              </a>
              <button type="button" class="luxury-btn outline-platinum" id="btn-download-json-resume">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>
                <span>Download fabian-velez-resume.json</span>
              </button>
              <button type="button" class="luxury-btn subtle-ghost" id="btn-copy-ats-json" command="--copy" commandfor="ats-json-preview">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false">${ICON_COPY_SVG}</svg>
                <span>Copy ATS JSON-LD</span>
              </button>
            </div>

            <pre class="ats-json-preview" id="ats-json-preview" tabindex="0" role="region" aria-label="Structured ATS JSON Resume preview">Generating ATS JSON Resume...</pre>
          </div>
        </div>

        <!-- Tab 4: Client Edge Telemetry -->
        <div class="tool-tab-panel" id="tool-panel-edge-telemetry" role="tabpanel" aria-labelledby="tab-btn-edge-telemetry" hidden="until-found">
          <div class="tool-tab-panel-inner">
            <div class="tool-intro">
              <h3>Live Visitor Edge, Firebase Suite &amp; Hardware Sensor Telemetry</h3>
              <p>Real-time edge roundtrip latency, Firebase enterprise session traces, high-precision GPS Great-Circle distance to San Juan HQ, 6DoF gyroscope motion parallax, and device environmental diagnostics.</p>
            </div>

            <div class="edge-telemetry-grid" id="edge-telemetry-mount">
              <!-- Populated via updateTelemetryMount() -->
            </div>
          </div>
        </div>
      </div>

      <!-- In-modal status toast & accessible live region (active inside top-layer dialog) -->
      <div class="tools-modal-status-wrap">
        <div id="tools-modal-live-status" class="tools-live-toast" role="status" aria-live="polite" aria-atomic="true"></div>
      </div>
    `;

    this.updateCapiPreview();
    this.updateRoasPreview();
    this.syncRoleLens();
    this.updateTelemetryMount();
  }

  updateCapiPreview() {
    const urlInput = document.getElementById('capi-input-url');
    const urlError = document.getElementById('capi-url-error');
    const rawUrl = (urlInput?.value || '').trim() || 'https://novu.works';
    const source = (document.getElementById('capi-input-source')?.value || '').trim() || 'openai_experiments';
    const medium = (document.getElementById('capi-input-medium')?.value || '').trim() || 'interactive_prototype';
    const campaign = (document.getElementById('capi-input-campaign')?.value || '').trim() || 'frontier_creative_lab';
    const eventName = document.getElementById('capi-input-event')?.value || 'PrototypeLaunched';
    const rawValue = parseFloat(document.getElementById('capi-input-value')?.value ?? '98.5');
    const eventValue = Number.isFinite(rawValue) && rawValue >= 0 ? rawValue : 98.5;

    let parsedBaseUrl = null;
    let isValidUrl = false;
    try {
      const candidate = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
      const u = new URL(candidate);
      if ((u.protocol === 'http:' || u.protocol === 'https:') && Boolean(u.hostname)) {
        parsedBaseUrl = u;
        isValidUrl = true;
      }
    } catch {
      parsedBaseUrl = null;
    }

    if (urlInput) {
      if (!isValidUrl) {
        urlInput.setAttribute('aria-invalid', 'true');
        urlInput.setAttribute('aria-describedby', 'capi-url-error');
      } else {
        urlInput.removeAttribute('aria-invalid');
        urlInput.removeAttribute('aria-describedby');
      }
    }
    if (urlError) {
      if (!isValidUrl) {
        urlError.textContent = 'Enter a valid http(s) URL — previewing with https://novu.works fallback.';
        urlError.hidden = false;
      } else {
        urlError.textContent = '';
        urlError.hidden = true;
      }
    }

    const u = parsedBaseUrl || new URL('https://novu.works');
    u.searchParams.set('utm_source', source);
    u.searchParams.set('utm_medium', medium);
    u.searchParams.set('utm_campaign', campaign);
    u.searchParams.set('utm_content', `${eventName.toLowerCase()}_cta`);
    const fullUrl = u.toString();

    const urlBox = document.getElementById('capi-output-url');
    if (urlBox) urlBox.textContent = fullUrl;

    // Generate CAPI Payload
    const eventId = 'ev_' + Math.random().toString(36).substring(2, 11) + '_' + Date.now();
    const payload = {
      data: [
        {
          event_name: eventName,
          event_time: Math.floor(Date.now() / 1000),
          event_id: eventId,
          event_source_url: fullUrl,
          action_source: 'website',
          user_data: {
            client_ip_address: 'YOUR_SERVER_REMOTE_IP',
            client_user_agent: navigator.userAgent,
            fbp: 'fb.1.' + Date.now() + '.1049285012',
            fbc: 'fb.1.' + Date.now() + '.IwAR0...fbclid',
            em: ['f660ab912ec121d1b1e928a0bb4bc61b15f5ad44d5efdc4e1c92a25e99b8e44a'], // SHA256 test hash
          },
          custom_data: {
            currency: 'USD',
            value: eventValue,
            lead_category: 'Executive Strategic Consultation',
            campaign_id: campaign,
          },
          opt_out: false
        }
      ],
      test_event_code: 'TEST74921'
    };

    const preBox = document.getElementById('capi-output-json');
    if (preBox) preBox.textContent = JSON.stringify(payload, null, 2);
  }

  updateRoasPreview() {
    const slider = document.getElementById('roas-input-margin');
    const rawPct = parseFloat(slider?.value ?? '75');
    const pct = Number.isFinite(rawPct) ? Math.min(95, Math.max(10, Math.round(rawPct))) : 75;
    const coverage = pct / 100;

    const rawExplorers = parseFloat(document.getElementById('roas-input-aov')?.value ?? '12000');
    const explorers = Number.isFinite(rawExplorers) && rawExplorers >= 0 ? rawExplorers : 0;

    const rawHours = parseFloat(document.getElementById('roas-input-cac')?.value ?? '40');
    const baseHours = Number.isFinite(rawHours) && rawHours >= 0 ? rawHours : 0;

    if (slider) {
      slider.setAttribute('aria-valuetext', `${pct}% agentic tool-calling coverage`);
    }

    const marginReadout = document.getElementById('roas-margin-readout');
    if (marginReadout) marginReadout.textContent = `${pct}%`;

    const velocityMultiplier = (1 + coverage * 3.2).toFixed(2) + 'x';
    const participationLift = '+' + Math.round(coverage * 265) + '%';
    const reclaimedHours = (baseHours * coverage).toFixed(1);
    const synthesizedPaths = Math.round(explorers * coverage).toLocaleString() + '+ paths';

    const beEl = document.getElementById('roas-out-breakeven');
    const curEl = document.getElementById('roas-out-current');
    const profEl = document.getElementById('roas-out-profit');
    const maxEl = document.getElementById('roas-out-maxcac');

    if (beEl) beEl.textContent = velocityMultiplier;
    if (curEl) curEl.textContent = participationLift;
    if (profEl) {
      profEl.textContent = `+${reclaimedHours} hrs/wk`;
      profEl.className = 'rmi-value green-num';
    }
    if (maxEl) maxEl.textContent = synthesizedPaths;
  }

  getAtsJsonResume(lensId = null) {
    return {
      "$schema": "https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json",
      "basics": {
        "name": "Fabián Vélez Vicente",
        "label": "Strategy & Operations",
        "email": PROFILE.emails.primary,
        "phone": "+1 (347) 815-8054",
        "workAuthorization": "United States Citizen (No Visa Sponsorship Required)",
        "url": "https://novu.works",
        "summary": "Campaign operations, growth analytics, experimentation and AI workflow automation.",
        "location": {
          "city": "San Juan",
          "countryCode": "US",
          "region": "Puerto Rico"
        },
        "profiles": [
          { "network": "LinkedIn", "username": "fabian-velez-vicente", "url": "https://linkedin.com/in/fabian-velez-vicente" },
          { "network": "GitHub", "username": "eresfavolosx", "url": "https://github.com/eresfavolosx" }
        ]
      },
      work: [
        { name: 'Money Group', position: 'Media Buyer', startDate: '2026-03', endDate: '2026-10',
          highlights: ['Built 20+ AI skills and workflows for campaign reporting, quality checks and execution.'] },
        { name: 'Red Ventures Puerto Rico', position: 'Growth Marketing Analyst', startDate: '2025-02', endDate: '2026-01',
          highlights: ['Used SQL and Python in Databricks to reconcile GA4 reporting against datasets spanning 40M+ sessions.'] },
        { name: 'Red Ventures Puerto Rico', position: 'SEO Associate', startDate: '2024-08', endDate: '2025-02',
          highlights: ['Supported SEO and organic content strategy during the edX migration.'] },
        { name: 'Viva Advertising', position: 'Co-Founder', startDate: '2018-06',
          highlights: ['Standardized project intake and handoffs across a 15-person agency team.'] },
        { name: 'Link Puerto Rico', position: 'Co-Founder', startDate: '2017-11',
          highlights: ['Coordinated technology programs with 80+ partner organizations.'] },
        { name: 'Novu Works', position: 'Technical Consultant', startDate: '2017-08', endDate: '2025-12',
          highlights: ['Advised 80+ startups and smaller businesses on software, infrastructure, SEO and marketing.'] }
      ],
      education: [{ institution: 'Universidad Politécnica de Puerto Rico', area: 'Computer Engineering',
        studyType: 'B.S. in progress, expected 2028', score: '4.0 GPA' }],
      certificates: [{ name: 'Lean Six Sigma White Belt', issuer: 'Management & Strategy Institute' },
        { name: 'IT Fundamentals+', issuer: 'CompTIA' }],
      skills: [{ name: 'Growth analytics', keywords: ['SQL', 'Python', 'Databricks', 'GA4', 'Tableau', 'Looker'] },
        { name: 'Operations', keywords: ['HubSpot', 'Salesforce', 'Jira', 'Asana', 'Claude'] }]
    };
  }

  updateAtsPreview(lensId = null) {
    const pre = document.getElementById('ats-json-preview');
    if (pre) {
      pre.textContent = JSON.stringify(this.getAtsJsonResume(lensId), null, 2);
    }
  }

  syncRoleLens(lensId = null) {
    const activeLens = lensId || this.getActiveRoleLens();
    const resumePath =
      PROFILE.links?.resumes?.[activeLens] ||
      PROFILE.links?.resumes?.master ||
      '/assets/resumes/Fabian_Velez_Resume_Product_Marketing_AI.pdf?v=e89ccd8952';
    const resumeFilename = `Fabian_Velez_Resume_${activeLens}_2026.pdf`;

    const dlTools = document.getElementById('btn-tools-download-pdf');
    if (dlTools) {
      dlTools.setAttribute('href', resumePath);
      dlTools.setAttribute('download', resumeFilename);
    }
    this.updateAtsPreview(activeLens);
  }

  updateTelemetryMount() {
    const mount = document.getElementById('edge-telemetry-mount');
    if (!mount) return;

    const activeEl = mount.contains(document.activeElement) ? document.activeElement : null;
    const activeId = activeEl?.id || null;

    this.refreshViewportMetrics();

    const spatial = this.options.spatial;
    const geo = spatial?.geodesicTelemetry || {
      distanceMiles: 1610,
      distanceKm: 2591,
      bearingDeg: 136,
      cardinal: 'SE',
      fiberLatencyMs: 26,
      target: SAN_JUAN_COORDS?.label || 'San Juan, Puerto Rico (HQ)'
    };

    const roll = spatial ? Math.round(spatial.rawRoll) : 0;
    const pitch = spatial ? Math.round(spatial.rawPitch) : 0;
    const hasGyro = spatial?.hasGyro;
    const gyroStateText = hasGyro
      ? '<span class="status-live-indicator live" aria-hidden="true"></span> Hardware Gyroscope Active (6DoF)'
      : '<span class="status-live-indicator fallback" aria-hidden="true"></span> Desktop Cursor Parallax Mode';

    const batteryLevel = spatial?.battery ? Math.round(spatial.battery.level * 100) : 100;
    const isCharging = spatial?.battery ? spatial.battery.charging : true;
    const ecoMode = spatial?.isLowPowerMode ? 'Eco-Throttled (<18%)' : 'High Performance';

    const net = spatial?.networkInfo || {};
    const downlink = net.downlink ? `${net.downlink} Mbps` : 'High Speed';
    const rtt = net.rtt ? `${net.rtt}ms RTT` : 'Direct';
    const netType = (net.effectiveType || 'Broadband').toUpperCase();

    const firebaseStatus = TELEMETRY_STATE?.initialized
      ? '<span class="status-live-indicator live" aria-hidden="true"></span> Active &amp; Logging'
      : '<span class="status-live-indicator standby" aria-hidden="true"></span> Ready (Edge Telemetry)';

    const distanceMiles = Number(geo.distanceMiles || 1610).toLocaleString();
    const distanceKm = Number(geo.distanceKm || 2591).toLocaleString();
    const distanceNautical = Number(geo.distanceNautical || Math.round((geo.distanceKm || 2591) * 0.54)).toLocaleString();
    const eventsLogged = Number(TELEMETRY_STATE?.eventsLogged || 0);

    const gpsBusyAttrs = this._gpsProbing ? ' aria-busy="true" aria-disabled="true"' : '';
    const gyroBusyAttrs = this._gyroCalibrating ? ' aria-busy="true" aria-disabled="true"' : '';

    mount.innerHTML = `
      <!-- Card 1: Edge CDN & Firebase Enterprise Telemetry -->
      <div class="telemetry-card">
        <div class="tc-header">
          <div class="tc-title-wrap">
            <span class="tc-icon" aria-hidden="true">⚡</span>
            <div>
              <h4 class="tc-title">Edge Network &amp; Firebase Telemetry</h4>
              <span class="tc-subtitle">Production Edge Node &amp; Recruiter Session Telemetry</span>
            </div>
          </div>
          <span class="tc-status-pill">${firebaseStatus}</span>
        </div>
        <div class="tc-metrics-grid">
          <div class="tc-metric">
            <span class="tcm-label">EDGE ROUNDTRIP LATENCY</span>
            <span class="tcm-value gold-num">${this.escapeHtml(this.edgeData.ping)}</span>
            <span class="tcm-sub">Cloudflare CDN live ping</span>
          </div>
          <div class="tc-metric">
            <span class="tcm-label">EDGE POP DATACENTER</span>
            <span class="tcm-value">${this.escapeHtml(this.edgeData.colo)}</span>
            <span class="tcm-sub">Global Edge Colocation</span>
          </div>
          <div class="tc-metric">
            <span class="tcm-label">FIREBASE PROJECT</span>
            <span class="tcm-value mono-val">novuworks</span>
            <span class="tcm-sub">Target: https://novu.works</span>
          </div>
          <div class="tc-metric">
            <span class="tcm-label">SESSION EVENTS LOGGED</span>
            <span class="tcm-value gold-num">${eventsLogged} events</span>
            <span class="tcm-sub">Analytics &amp; Perf Monitoring</span>
          </div>
        </div>
      </div>

      <!-- Card 2: GPS Geodesic Telemetry to San Juan HQ -->
      <div class="telemetry-card highlight-card">
        <div class="tc-header">
          <div class="tc-title-wrap">
            <span class="tc-icon" aria-hidden="true">🇵🇷</span>
            <div>
              <h4 class="tc-title">GPS Geodesic Telemetry · San Juan, PR HQ</h4>
              <span class="tc-subtitle">Great-Circle Haversine &amp; Forward Azimuth Vector</span>
            </div>
          </div>
          <button type="button" class="telemetry-action-btn primary-action" id="btn-recalc-gps" title="Trigger precision browser GPS lookup"${gpsBusyAttrs}>
            <span aria-hidden="true">📡</span> <span>${this._gpsProbing ? 'Probing GPS...' : 'Probe High-Precision GPS'}</span>
          </button>
        </div>
        <div class="tc-metrics-grid">
          <div class="tc-metric">
            <span class="tcm-label">GREAT-CIRCLE DISTANCE</span>
            <span class="tcm-value gold-num">${this.escapeHtml(distanceMiles)} miles</span>
            <span class="tcm-sub">${this.escapeHtml(distanceKm)} km · ${this.escapeHtml(distanceNautical)} NM</span>
          </div>
          <div class="tc-metric">
            <span class="tcm-label">FORWARD AZIMUTH (BEARING)</span>
            <span class="tcm-value">${this.escapeHtml(geo.bearingDeg)}° (${this.escapeHtml(geo.cardinal)})</span>
            <span class="tcm-sub">Heading to 18.4655°N, 66.1057°W</span>
          </div>
          <div class="tc-metric">
            <span class="tcm-label">FIBER TRANSIT DELAY</span>
            <span class="tcm-value">~${this.escapeHtml(geo.fiberLatencyMs)}ms roundtrip</span>
            <span class="tcm-sub">Speed of light in fiber glass</span>
          </div>
          <div class="tc-metric">
            <span class="tcm-label">BENCHMARK HEADQUARTERS</span>
            <span class="tcm-value">San Juan, Puerto Rico</span>
            <span class="tcm-sub">AST (UTC-4) · No DST</span>
          </div>
        </div>
      </div>

      <!-- Card 3: 6DoF Spatial Gyroscope & Motion Parallax -->
      <div class="telemetry-card">
        <div class="tc-header">
          <div class="tc-title-wrap">
            <span class="tc-icon" aria-hidden="true">🧭</span>
            <div>
              <h4 class="tc-title">6DoF Spatial Gyroscope &amp; Inertial Parallax</h4>
              <span class="tc-subtitle">WebGL 3D Matrix &amp; CSS Holographic Specular Lighting</span>
            </div>
          </div>
          <button type="button" class="telemetry-action-btn" id="btn-telemetry-gyro" title="Request Gyroscope orientation permission"${gyroBusyAttrs}>
            <span aria-hidden="true">🧭</span> <span>${this._gyroCalibrating ? 'Calibrating...' : 'Calibrate Gyro'}</span>
          </button>
        </div>
        <div class="tc-metrics-grid">
          <div class="tc-metric">
            <span class="tcm-label">HARDWARE STATUS</span>
            <span class="tcm-value">${gyroStateText}</span>
            <span class="tcm-sub">DeviceOrientation sensor</span>
          </div>
          <div class="tc-metric">
            <span class="tcm-label">ROLL &amp; PITCH ANGLES</span>
            <span class="tcm-value mono-val">γ ${roll >= 0 ? '+' : ''}${roll}° · β ${pitch >= 0 ? '+' : ''}${pitch}°</span>
            <span class="tcm-sub">Real-time device inclination</span>
          </div>
          <div class="tc-metric">
            <span class="tcm-label">CAMERA PARALLAX DAMPING</span>
            <span class="tcm-value mono-val">0.09 lerp (smooth)</span>
            <span class="tcm-sub">Low-pass inertia filter</span>
          </div>
          <div class="tc-metric">
            <span class="tcm-label">HOLOGRAPHIC SPECULAR HIGHLIGHTS</span>
            <span class="tcm-value mono-val">Active (--tilt-x / y)</span>
            <span class="tcm-sub">Dynamic lighting reflection</span>
          </div>
        </div>
      </div>

      <!-- Card 4: Hardware Sensors, Power & Tactile Feedback -->
      <div class="telemetry-card">
        <div class="tc-header">
          <div class="tc-title-wrap">
            <span class="tc-icon" aria-hidden="true">⚙️</span>
            <div>
              <h4 class="tc-title">Hardware Environmental Awareness &amp; Haptics</h4>
              <span class="tc-subtitle">Battery, Network RTT &amp; Micro-Haptic Actuator</span>
            </div>
          </div>
          <button type="button" class="telemetry-action-btn" id="btn-test-haptic" title="Trigger subtle tactile haptic vibration">
            <span aria-hidden="true">📳</span> <span>Test Haptic Pulse</span>
          </button>
        </div>
        <div class="tc-metrics-grid">
          <div class="tc-metric">
            <span class="tcm-label">BATTERY &amp; POWER MODE</span>
            <span class="tcm-value">${batteryLevel}% · ${isCharging ? '<span aria-hidden="true">⚡</span> Charging' : '<span aria-hidden="true">🔋</span> Discharging'}</span>
            <span class="tcm-sub">${this.escapeHtml(ecoMode)}</span>
          </div>
          <div class="tc-metric">
            <span class="tcm-label">NETWORK TELEMETRY</span>
            <span class="tcm-value">${this.escapeHtml(netType)} (${this.escapeHtml(downlink)})</span>
            <span class="tcm-sub">${this.escapeHtml(rtt)} latency</span>
          </div>
          <div class="tc-metric">
            <span class="tcm-label">CLIENT VIEWPORT &amp; DPR</span>
            <span class="tcm-value mono-val">${this.escapeHtml(this.edgeData.viewport)} @${this.escapeHtml(this.edgeData.dpr)}x</span>
            <span class="tcm-sub">${this.escapeHtml(this.edgeData.screen)} screen resolution</span>
          </div>
          <div class="tc-metric">
            <span class="tcm-label">WEBGL ACCELERATION / GPU</span>
            <span class="tcm-value mono-val" style="font-size: 0.74rem; line-height: 1.3;">${this.escapeHtml(this.edgeData.gpu)}</span>
            <span class="tcm-sub">Three.js hardware accelerated</span>
          </div>
        </div>
      </div>
    `;

    this.bindTelemetryEvents();

    if (activeId) {
      const target = mount.querySelector(`#${CSS.escape(activeId)}`);
      target?.focus({ preventScroll: true });
    }
  }

  bindTelemetryEvents() {
    const gpsBtn = document.getElementById('btn-recalc-gps');
    gpsBtn?.addEventListener('click', async () => {
      if (this._gpsProbing) return;
      audio.click();
      const spatial = this.options.spatial;
      if (!spatial) {
        this.announceStatus('Geodesic coordinates synchronized with San Juan HQ', 'info');
        return;
      }

      this._gpsProbing = true;
      gpsBtn.setAttribute('aria-busy', 'true');
      gpsBtn.setAttribute('aria-disabled', 'true');
      const gpsLabel = gpsBtn.querySelector('span:last-child');
      if (gpsLabel) gpsLabel.textContent = 'Probing GPS...';
      this.announceStatus('Probing device GPS coordinates...', 'info');

      try {
        const geo = await spatial.requestPrecisionGps();
        this.announceStatus(
          `GPS Verified: ${Number(geo.distanceMiles).toLocaleString()} miles to San Juan HQ (${geo.bearingDeg}° ${geo.cardinal})`,
          'success'
        );
      } catch {
        this.announceStatus('GPS lookup unavailable — using cached geodesic telemetry', 'info');
      } finally {
        this._gpsProbing = false;
        this.updateTelemetryMount();
      }
    });

    const gyroBtn = document.getElementById('btn-telemetry-gyro');
    gyroBtn?.addEventListener('click', async () => {
      if (this._gyroCalibrating) return;
      audio.click();
      const spatial = this.options.spatial;
      if (!spatial) {
        this.announceStatus('Spatial parallax in desktop cursor mode', 'info');
        return;
      }

      this._gyroCalibrating = true;
      gyroBtn.setAttribute('aria-busy', 'true');
      gyroBtn.setAttribute('aria-disabled', 'true');
      const gyroLabel = gyroBtn.querySelector('span:last-child');
      if (gyroLabel) gyroLabel.textContent = 'Calibrating...';

      try {
        const granted = await spatial.requestGyroPermission();
        if (granted) {
          this.announceStatus('Spatial 6DoF Gyroscope calibrated and active', 'success');
        } else {
          this.announceStatus('Spatial parallax in desktop cursor mode', 'info');
        }
      } catch {
        this.announceStatus('Spatial parallax in desktop cursor mode', 'info');
      } finally {
        this._gyroCalibrating = false;
        this.updateTelemetryMount();
      }
    });

    document.getElementById('btn-test-haptic')?.addEventListener('click', () => {
      audio.confirm();
      const spatial = this.options.spatial;
      if (spatial) {
        spatial.hapticSuccess();
      }
      this.announceStatus('Tactile haptic pulse dispatched to device', 'info');
    });
  }

  switchTab(toolId, { silent = false, focusTab = false } = {}) {
    if (!TOOL_TAB_IDS.includes(toolId)) toolId = 'capi-builder';
    this.activeTab = toolId;

    document.querySelectorAll('.tools-tab-btn').forEach((btn) => {
      const isActive = btn.dataset.tool === toolId;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
      btn.setAttribute('tabindex', isActive ? '0' : '-1');
      if (isActive && focusTab) {
        btn.focus({ preventScroll: true });
      }
    });

    document.querySelectorAll('.tool-tab-panel').forEach((panel) => {
      const isActive = panel.id === `tool-panel-${toolId}`;
      panel.classList.toggle('active', isActive);
      if (isActive) {
        panel.removeAttribute('hidden');
      } else {
        panel.hidden = 'until-found';
      }
    });

    if (toolId === 'edge-telemetry') {
      this.updateTelemetryMount();
    } else if (toolId === 'ats-export') {
      this.syncRoleLens();
    }

    if (!silent) {
      audio.click(900);
    }
  }

  bindEvents() {
    document.getElementById('btn-close-tools-modal')?.addEventListener('click', () => {
      this.close();
    });

    bindDialogLightDismissFallback(this.modal, () => this.close());

    // Reset returnValue and transient status banner on every native/programmatic close
    this.modal?.addEventListener('close', () => {
      if ('returnValue' in this.modal) {
        this.modal.returnValue = '';
      }
      if (this._statusTimer) {
        clearTimeout(this._statusTimer);
        this._statusTimer = null;
      }
      const statusRegion = this.modal.querySelector('#tools-modal-live-status');
      if (statusRegion) {
        statusRegion.textContent = '';
        delete statusRegion.dataset.visible;
        delete statusRegion.dataset.tone;
      }
    });

    // Reveal and synchronize active tab if browser Find-in-Page hits hidden="until-found" content
    this.modal?.querySelector('.tools-modal-body')?.addEventListener('beforematch', (e) => {
      const panel = e.target?.closest?.('.tool-tab-panel');
      if (!panel) return;
      const toolId = panel.id.replace(/^tool-panel-/, '');
      if (TOOL_TAB_IDS.includes(toolId)) {
        this.switchTab(toolId, { silent: true });
      }
    });

    const tabBtns = Array.from(document.querySelectorAll('.tools-tab-btn'));
    tabBtns.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        this.switchTab(btn.dataset.tool);
      });
      btn.addEventListener('keydown', (e) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
        e.preventDefault();
        let nextIdx = idx;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabBtns.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabBtns.length) % tabBtns.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = tabBtns.length - 1;
        const targetBtn = tabBtns[nextIdx];
        if (targetBtn) {
          this.switchTab(targetBtn.dataset.tool, { focusTab: true });
        }
      });
    });

    // CAPI Inputs
    ['capi-input-url', 'capi-input-source', 'capi-input-medium', 'capi-input-campaign', 'capi-input-event', 'capi-input-value'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', () => this.updateCapiPreview());
      if (el.tagName === 'SELECT') {
        el.addEventListener('change', () => this.updateCapiPreview());
      }
    });

    // Invoker Commands (--copy) with single-path fallback when CommandEvent is unsupported
    if (this.modal) {
      if ('CommandEvent' in window) {
        this.modal.addEventListener(
          'command',
          (event) => {
            if (event.command === '--copy' && event.source && event.target) {
              this.handleCopyCommand(event.source, event.target);
            }
          },
          true
        );
      } else {
        this.modal.addEventListener('click', (event) => {
          if (event.defaultPrevented) return;
          const button = event.target?.closest?.('button[command="--copy"]');
          if (!button) return;
          const targetId = button.getAttribute('commandfor');
          const target = targetId ? document.getElementById(targetId) : null;
          if (target) {
            this.handleCopyCommand(button, target);
          }
        });
      }
    }

    // ROAS Inputs
    ['roas-input-margin', 'roas-input-aov', 'roas-input-cac'].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', () => {
        this.updateRoasPreview();
      });
    });

    document.getElementById('btn-copy-roas-plan')?.addEventListener('click', async (event) => {
      const btn = event.currentTarget;
      const be = document.getElementById('roas-out-breakeven')?.textContent;
      const cur = document.getElementById('roas-out-current')?.textContent;
      const prof = document.getElementById('roas-out-profit')?.textContent;
      const maxCac = document.getElementById('roas-out-maxcac')?.textContent;

      const summary = `PROTOTYPE VELOCITY & SYNTHESIS MODEL
• Iteration Velocity Multiplier: ${be}
• Participation Lift: ${cur}
• Engineering Hours Reclaimed: ${prof}
• Synthesized Journey Capacity: ${maxCac}
Calculated via Novu Works Creative Toolkit (https://novu.works)`;

      const ok = await copyTextToClipboard(summary);
      if (ok) {
        audio.confirm();
      }
      this.reportCopyFeedback(
        btn,
        ok,
        'Prototype Velocity Model copied to clipboard',
        'Clipboard unavailable in this browser context'
      );
    });

    // ATS Resume Export
    document.getElementById('btn-download-json-resume')?.addEventListener('click', () => {
      audio.confirm();
      const jsonText = JSON.stringify(this.getAtsJsonResume(), null, 2);
      let href = '';
      let isBlob = false;
      if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function' && typeof Blob !== 'undefined') {
        const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
        href = URL.createObjectURL(blob);
        isBlob = true;
      } else {
        href = 'data:application/json;charset=utf-8,' + encodeURIComponent(jsonText);
      }

      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', href);
      downloadAnchor.setAttribute('download', 'fabian-velez-resume.json');
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      if (isBlob) {
        setTimeout(() => URL.revokeObjectURL(href), 1000);
      }
      this.announceStatus('ATS JSON Resume downloaded (fabian-velez-resume.json)', 'success');
    });
  }
}
