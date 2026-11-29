// ─────────────────────────────────────────────────────────────
//  Fabián Vélez Vicente — Executive Thought Leadership & Intel Radar
//  Better than LinkedIn: 100% signal, zero noise, interactive Databricks/PySpark
//  code execution, verified case metrics, and real-time MarTech API feeds.
// ─────────────────────────────────────────────────────────────

import { INTEL_POSTS, INDUSTRY_PULSE_METRICS, CURATED_INDUSTRY_NEWS } from './data.js';
import { audio } from './audio.js';
import { copyTextToClipboard } from './utils.js';

const FEED_FILTERS = [
  { id: 'all', label: `All Lab Notes (${INTEL_POSTS.length})` },
  { id: 'Frontier Models', label: 'Frontier Models' },
  { id: 'Human-Centric Design', label: 'Human-Centric Design' },
  { id: 'Tool-Calling', label: 'Tool-Calling' },
  { id: 'Synthesis', label: 'Synthesis' },
];

const RADAR_TOPICS = [
  {
    id: 'growth',
    icon: '🎨',
    label: 'Design',
    query: 'interactive design OR webgl OR accessibility',
    streamLabel: 'Interactive Design Stream',
  },
  {
    id: 'ai',
    icon: '🤖',
    label: 'Frontier AI',
    query: 'claude OR anthropic OR openai OR agentic',
    streamLabel: 'Frontier AI & Agents Stream',
  },
  {
    id: 'data',
    icon: '📊',
    label: 'Synthesis',
    query: 'databricks OR pyspark OR sql synthesis',
    streamLabel: 'Behavioral Synthesis Stream',
  },
  {
    id: 'tech',
    icon: '⚡',
    label: 'WebGL/Code',
    query: 'creative coding OR threejs OR webrtc',
    streamLabel: 'Creative Coding & WebGL Stream',
  },
];

const REACTION_META = [
  { key: 'insightful', emoji: '💡', label: 'Insight', title: 'Insightful Framework' },
  { key: 'applaud', emoji: '👏', label: 'Applaud', title: 'Applaud Execution' },
  { key: 'scale', emoji: '🚀', label: 'Scale', title: 'Ready to Scale' },
  { key: 'bookmarked', emoji: '🔖', label: 'Save', title: 'Bookmark Insight' },
];

export class IntelFeed {
  constructor(containerEl, showToastFn = null) {
    this.container = containerEl;
    this.showToast = showToastFn || ((msg) => console.log(msg));
    this.activeFilter = 'all';
    this.searchQuery = '';
    this.expandedPostIds = new Set(['post-01']); // First post expanded by default
    this.newsItems = [...CURATED_INDUSTRY_NEWS];
    this.radarTopic = 'growth';
    this.isFetchingLiveNews = false;
    this.newsAbortController = null;
    this.newsStatusNote = '';
    this._liveTimer = null;
    this._searchAnnounceTimer = null;
    this.lastLiveSync = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Load stored reactions or initialize defaults
    this.reactions = this.loadReactions();
    this.userReactions = this.loadUserReactions();

    this.render();
    this.bindEvents();
    this.fetchLiveNews(false); // background initial live sync
  }

  loadReactions() {
    const defaults = {};
    INTEL_POSTS.forEach((p) => {
      defaults[p.id] = { ...p.reactions };
    });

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
    } catch (e) {
      // ignore
    }
    return defaults;
  }

  saveReactions() {
    try {
      localStorage.setItem('fv_intel_reactions', JSON.stringify(this.reactions));
    } catch (e) {
      // ignore
    }
  }

  loadUserReactions() {
    try {
      const stored = localStorage.getItem('fv_intel_user_reactions');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      // ignore
    }
    return {};
  }

  saveUserReactions() {
    try {
      localStorage.setItem('fv_intel_user_reactions', JSON.stringify(this.userReactions));
    } catch (e) {
      // ignore
    }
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
    if (!message) return;

    const dispatch = () => {
      const liveEl = this.container?.querySelector('[data-intel-status]');
      if (!liveEl) return;
      liveEl.textContent = '';
      this._liveTimer = setTimeout(() => {
        this._liveTimer = null;
        const target = this.container?.querySelector('[data-intel-status]');
        if (target) {
          target.textContent = message;
        }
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
    return INTEL_POSTS.filter((post) => {
      const matchesFilter =
        this.activeFilter === 'all' ||
        post.tags.some((t) => t.toLowerCase().includes(this.activeFilter.toLowerCase()));

      const q = this.searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.summary.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q));

      return matchesFilter && matchesSearch;
    });
  }

  render() {
    if (!this.container) return;
    this.container.innerHTML = `
      <div class="intel-feed-wrapper">
        <!-- Executive Header & Why This Beats LinkedIn Banner -->
        <header class="feed-top-header">
          <div class="feed-title-block">
            <div class="feed-kicker-row">
              <span class="feed-kicker">CREATIVE TECHNOLOGY LAB NOTES &amp; FRONTIER PULSE</span>
              <span class="feed-live-badge">
                <span class="pulse-radar-dot" aria-hidden="true"></span>
                <span>Live Feed Active</span>
              </span>
            </div>
            <h1 class="feed-main-heading">Frontier Experiments &amp; Creative Tech Notes</h1>
            <p class="feed-main-sub">
              An open notebook of interactive prototyping playbooks, frontier model tool-calling architectures, sensory WebGL/WebRTC experiments, and live research signals.
            </p>
          </div>

          <!-- Why This Beats LinkedIn Value Matrix -->
          <div class="linkedin-killer-card">
            <div class="lk-header">
              <span class="lk-title">THE OPEN NOTEBOOK ADVANTAGE</span>
              <span class="lk-tag">100% Craft · 0% Noise</span>
            </div>
            <div class="lk-grid">
              <div class="lk-pill">
                <span class="lk-icon" aria-hidden="true">⚡</span>
                <span class="lk-text"><strong>Working Prototypes First:</strong> Open-source architectures and interactive sandboxes instead of surface-level buzzwords.</span>
              </div>
              <div class="lk-pill">
                <span class="lk-icon" aria-hidden="true">📊</span>
                <span class="lk-text"><strong>Executable Code &amp; Shaders:</strong> Real Databricks SQL synthesis, GLSL Daltonization matrices, and TypeScript agents rendered natively.</span>
              </div>
              <div class="lk-pill">
                <span class="lk-icon" aria-hidden="true">🔒</span>
                <span class="lk-text"><strong>Direct Maker Access:</strong> Instant collaboration and creative brainstorming with zero gatekeeping.</span>
              </div>
              <div class="lk-pill">
                <span class="lk-icon" aria-hidden="true">🌐</span>
                <span class="lk-text"><strong>Live Research Signals:</strong> Continuous telemetry across frontier LLMs, WebGPU/WebGL graphics, and assistive computing.</span>
              </div>
            </div>
          </div>

          <!-- Real-Time Industry Telemetry Ticker Ribbon -->
          <div class="industry-pulse-ticker">
            <div class="pulse-ticker-inner">
              <span class="pulse-label">LIVE FRONTIER PROTOTYPE TELEMETRY:</span>
              <div class="pulse-chips-row" tabindex="0" role="region" aria-label="Live Frontier Prototype Telemetry">
                ${INDUSTRY_PULSE_METRICS.map(
                  (m) => `
                  <div class="pulse-chip">
                    <span class="chip-name">${m.name}:</span>
                    <span class="chip-val" style="color: ${m.color}; font-weight: 800;">${m.value}</span>
                    <span class="chip-status">(${m.status})</span>
                  </div>
                `
                ).join('')}
              </div>
            </div>
          </div>
        </header>

        <!-- Verified LinkedIn Profile & Live Post Mirror Banner -->
        <section class="linkedin-live-mirror-banner" aria-label="LinkedIn Verified Stream">
          <div class="llm-card">
            <div class="llm-left">
              <div class="llm-avatar-wrap">
                <img src="/assets/fabian-velez.jpg" alt="Fabián Vélez Vicente" class="llm-avatar" width="44" height="44" loading="lazy" />
                <span class="llm-in-badge" title="LinkedIn Verified Profile" aria-hidden="true">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="#ffffff" aria-hidden="true"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                </span>
              </div>
              <div class="llm-details">
                <div class="llm-name-row">
                  <span class="llm-name">Fabián Vélez Vicente</span>
                  <span class="llm-sync-status">
                    <span class="status-pulse-dot" aria-hidden="true"></span>
                    <span>Live LinkedIn Feed Mirror Active</span>
                  </span>
                </div>
                <div class="llm-headline">Creative Technologist · Frontier AI Prototypes &amp; Interactive Experiences · 8+ Years</div>
                <div class="llm-meta-row">
                  <span class="llm-stat"><strong>1,500+</strong> Maker &amp; Research Network</span>
                  <span class="llm-dot" aria-hidden="true">·</span>
                  <span class="llm-stat">Money Group &amp; Red Ventures (edX)</span>
                  <span class="llm-dot" aria-hidden="true">·</span>
                  <span class="llm-stat">San Juan, PR (US Remote)</span>
                </div>
              </div>
            </div>
            <div class="llm-actions">
              <a href="https://linkedin.com/in/fabian-velez-vicente" target="_blank" rel="noopener noreferrer" class="luxury-btn primary-gold llm-connect-btn" title="Open Fabian's LinkedIn profile in new tab">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                <span>Connect on LinkedIn</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
              </a>
            </div>
          </div>
        </section>

        <!-- Dual-Stream Layout: Main Playbooks (Left) + Live Radar (Right) -->
        <div class="feed-dual-layout">
          <!-- Left Stream: Fabián's Verified Playbooks -->
          <section class="feed-main-stream" aria-label="Fabián's Creative Technology Feed">
            <!-- Filter & Search Controls -->
            <div class="feed-controls-bar">
              <div class="feed-filter-chips" role="group" aria-label="Filter lab notes by topic">
                ${FEED_FILTERS.map((f) => {
                  const isActive = this.activeFilter === f.id;
                  return `<button type="button" class="filter-chip ${isActive ? 'active' : ''}" data-filter="${this.escapeHtml(f.id)}" aria-pressed="${isActive ? 'true' : 'false'}">${this.escapeHtml(f.label)}</button>`;
                }).join('')}
              </div>
              <div class="feed-search-box">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                <label for="feed-search-input" class="sr-only">Search creative technology notes, SQL, and prototypes</label>
                <input type="search" id="feed-search-input" class="feed-search-input" placeholder="Search prototypes, shaders, SQL, agents..." value="${this.escapeHtml(this.searchQuery)}" autocomplete="off" spellcheck="false" />
                <button type="button" id="btn-clear-feed-search" class="feed-search-clear-btn" aria-label="Clear search query" ${this.searchQuery ? '' : 'hidden'}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
              </div>
            </div>

            <!-- Posts Stream Mount -->
            <div class="feed-posts-list" id="feed-posts-mount">
              ${this.renderPostsHtml()}
            </div>
          </section>

          <!-- Right Stream: Real-Time Frontier AI & Creative Tech Radar -->
          <aside class="feed-sidebar-radar" aria-label="Real-Time Creative Technology News and Telemetry">
            <!-- Live Industry News Widget -->
            <div class="radar-card">
              <div class="radar-card-header">
                <div class="radar-title-group">
                  <span class="radar-badge">
                    <span class="live-dot green" aria-hidden="true"></span>
                    <span>LIVE FRONTIER RADAR</span>
                  </span>
                  <h2 class="radar-heading">Creative AI &amp; Systems Stream</h2>
                  <span class="radar-sync-time">Synced: ${this.lastLiveSync}</span>
                </div>
                <button type="button" class="radar-refresh-btn ${this.isFetchingLiveNews ? 'spinning' : ''}" id="btn-refresh-radar" title="Fetch Latest Live Frontier AI &amp; Creative Tech Updates" ${this.isFetchingLiveNews ? 'aria-busy="true"' : ''}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M23 4v6h-6"></path><path d="M1 20v-6h6"></path><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>
                  <span>Sync API</span>
                </button>
              </div>

              <!-- Multi-Topic Real-Time Radar Switcher (WAI-ARIA Manual-Activation Tabs) -->
              <div class="radar-topic-switcher" role="tablist" aria-label="Live Frontier Radar Topics">
                ${RADAR_TOPICS.map((t) => {
                  const isSelected = this.radarTopic === t.id;
                  return `
                    <button
                      type="button"
                      class="radar-topic-btn ${isSelected ? 'active' : ''}"
                      id="radar-tab-${t.id}"
                      role="tab"
                      aria-selected="${isSelected ? 'true' : 'false'}"
                      tabindex="${isSelected ? '0' : '-1'}"
                      data-topic="${t.id}"
                    >
                      <span class="radar-tab-icon" aria-hidden="true">${t.icon}</span>
                      <span>${this.escapeHtml(t.label)}</span>
                    </button>
                  `;
                }).join('')}
              </div>

              <div class="radar-news-list" id="radar-news-mount" role="tabpanel" aria-labelledby="radar-tab-${this.escapeHtml(this.radarTopic)}">
                ${this.renderNewsHtml()}
              </div>
            </div>

            <!-- Global Platform API Health Monitor -->
            <div class="radar-card platform-health-card">
              <div class="radar-card-header">
                <span class="radar-badge">
                  <span class="live-dot blue" aria-hidden="true"></span>
                  <span>PROTOTYPE TELEMETRY</span>
                </span>
                <h3 class="radar-sub-heading">Creative Subdomains &amp; Runtime SLA</h3>
              </div>
              <div class="platform-sla-list">
                <div class="sla-row">
                  <div class="sla-name">
                    <span class="sla-dot green" aria-hidden="true"></span>
                    <span>JobHelper LLM Rubric Engine</span>
                  </div>
                  <span class="sla-metric">99.98% · 24ms</span>
                </div>
                <div class="sla-row">
                  <div class="sla-name">
                    <span class="sla-dot green" aria-hidden="true"></span>
                    <span>Picta 60 FPS WebRTC Shader Lens</span>
                  </div>
                  <span class="sla-metric">60 FPS · On-Device</span>
                </div>
                <div class="sla-row">
                  <div class="sla-name">
                    <span class="sla-dot green" aria-hidden="true"></span>
                    <span>Databricks Delta Lake Synthesis</span>
                  </div>
                  <span class="sla-metric">142ms Execution</span>
                </div>
                <div class="sla-row">
                  <div class="sla-name">
                    <span class="sla-dot green" aria-hidden="true"></span>
                    <span>Tocaito Web NFC Hardware Bridge</span>
                  </div>
                  <span class="sla-metric">&lt;300ms Tap</span>
                </div>
                <div class="sla-row">
                  <div class="sla-name">
                    <span class="sla-dot green" aria-hidden="true"></span>
                    <span>BizPay &amp; Hackea Cloud Run Nodes</span>
                  </div>
                  <span class="sla-metric">100% Uptime</span>
                </div>
              </div>
            </div>

            <!-- Executive Newsletter & Direct Connect Card -->
            <div class="radar-card newsletter-cta-card">
              <div class="nl-kicker">MONTHLY MAKER DISPATCH</div>
              <h3 class="nl-title">The Creative Experiments Memo</h3>
              <p class="nl-desc">
                Open-source generative prototypes, tool-calling patterns, and human-centric interface experiments shared once a month.
              </p>
              <form class="nl-form" id="feed-newsletter-form">
                <label for="nl-email-input" class="sr-only">Email address for monthly creative tech notes</label>
                <input type="email" class="nl-input" id="nl-email-input" placeholder="your.email@domain.com" required autocomplete="email" />
                <button type="submit" class="nl-submit-btn">Subscribe</button>
              </form>
              <div class="nl-footer-links">
                <a href="https://linkedin.com/in/fabian-velez-vicente" target="_blank" rel="noopener noreferrer" class="nl-linkedin-link">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                  <span>Follow on LinkedIn</span>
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
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <div class="empty-title">No matching playbooks found</div>
          <div class="empty-desc">Try clearing your search query or selecting "All Lab Notes".</div>
          <button type="button" class="luxury-btn primary-gold" id="btn-reset-feed-filters" style="margin-top: 14px; font-size: 11px;">
            Reset Filters
          </button>
        </div>
      `;
    }

    return posts
      .map((post) => {
        const isExpanded = this.expandedPostIds.has(post.id);
        const reactions = this.reactions[post.id] || post.reactions;
        const postUserReactions = this.userReactions[post.id] || {};
        const safePostId = this.escapeHtml(post.id);
        const safeTitle = this.escapeHtml(post.title);

        return `
        <article class="intel-post-card" id="card-${safePostId}" data-post-id="${safePostId}">
          <!-- Post Author & Accreditations Header -->
          <div class="post-header-row">
            <div class="post-author-block">
              <div class="post-avatar-wrap">
                <img src="${this.escapeHtml(post.author.avatar)}" alt="${this.escapeHtml(post.author.name)}" class="post-author-img" width="44" height="44" loading="lazy" />
                <span class="post-nw-dot" title="Novu Works Verified" aria-hidden="true"></span>
              </div>
              <div class="post-author-meta">
                <div class="post-author-name-row">
                  <span class="post-author-name">${this.escapeHtml(post.author.name)}</span>
                  <span class="post-verified-badge" title="Verified Track Record" aria-hidden="true">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="#38bdf8" aria-hidden="true"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
                  </span>
                </div>
                <span class="post-author-title">${this.escapeHtml(post.author.title)}</span>
                <span class="post-employer-pill">${this.escapeHtml(post.author.badge)}</span>
              </div>
            </div>
            <div class="post-timestamp-group">
              <a href="https://linkedin.com/in/fabian-velez-vicente" target="_blank" rel="noopener noreferrer" class="post-linkedin-pill" title="Mirrored from Fabian's verified LinkedIn feed">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="#0a66c2" aria-hidden="true"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                <span>LinkedIn Post<span class="sr-only"> — ${safeTitle}</span></span>
              </a>
              <span class="post-date">${this.escapeHtml(post.publishedAt)}</span>
              <span class="post-read-time">· ${this.escapeHtml(post.readTime)}</span>
            </div>
          </div>

          <!-- Tags & Metrics Highlight -->
          <div class="post-tags-row">
            <div class="post-tag-chips">
              ${post.tags.map((t) => `<span class="post-tag">#${this.escapeHtml(t)}</span>`).join('')}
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
              <span class="post-toggle-label">${isExpanded ? 'Collapse Full Playbook' : 'Read Full Playbook & Code'}</span>
              <span class="sr-only">: ${safeTitle}</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </button>
          </div>

          <!-- Post Reactive Footer -->
          <footer class="post-footer">
            <div class="post-reactions-group">
              ${REACTION_META.map((meta) => {
                const isReacted = Boolean(postUserReactions[meta.key]);
                const count = reactions[meta.key] ?? 0;
                return `
                  <button
                    type="button"
                    class="reaction-btn"
                    data-reaction="${meta.key}"
                    title="${meta.title}"
                    aria-pressed="${isReacted ? 'true' : 'false'}"
                  >
                    <span class="react-emoji" aria-hidden="true">${meta.emoji}</span>
                    <span class="react-label">${meta.label}</span>
                    <span class="react-count">${count}</span>
                    <span class="sr-only"> — ${safeTitle}</span>
                  </button>
                `;
              }).join('')}
            </div>

            <div class="post-actions-group">
              <a href="https://linkedin.com/in/fabian-velez-vicente" target="_blank" rel="noopener noreferrer" class="post-action-btn post-action-linkedin" title="View &amp; discuss on LinkedIn">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="#0a66c2" aria-hidden="true"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                <span>LinkedIn<span class="sr-only"> — ${safeTitle}</span></span>
              </a>
              <button type="button" class="post-action-btn" data-action="copy-post" title="Copy clean playbook text to clipboard">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                <span>Copy<span class="sr-only"> — ${safeTitle}</span></span>
              </button>
              <a href="mailto:fabianvvicente1@gmail.com?subject=Strategic%20Discussion:%20${encodeURIComponent(post.title)}" class="post-action-btn discuss-btn" title="Discuss this playbook directly with Fabián">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                <span>Discuss with Fabián<span class="sr-only"> — ${safeTitle}</span></span>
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
      <progress aria-label="Syncing Live Frontier AI and Creative Tech stream" class="sr-only"></progress>
      <div aria-hidden="true" class="radar-news-skeleton">
        ${items}
      </div>
    `;
  }

  renderNewsHtml() {
    const statusBanner = this.newsStatusNote
      ? `<div class="radar-news-status">${this.escapeHtml(this.newsStatusNote)}</div>`
      : '';
    return statusBanner + this.newsItems
      .map(
        (news) => `
        <div class="radar-news-item">
          <div class="r-news-top">
            <span class="r-news-source">${this.escapeHtml(news.source)}</span>
            <span class="r-news-time">${this.escapeHtml(news.time)}</span>
          </div>
          <a href="${this.sanitizeUrl(news.url)}" target="_blank" rel="noopener noreferrer" class="r-news-title">
            <span>${this.escapeHtml(news.title)}</span>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
          </a>
          <p class="r-news-summary">${this.escapeHtml(news.summary)}</p>
          <span class="r-news-cat">#${this.escapeHtml(news.category)}</span>
        </div>
      `
      )
      .join('');
  }

  async fetchLiveNews(playAudio = true, topic = this.radarTopic) {
    if (!this.container) return;
    if (this.newsAbortController) {
      try {
        this.newsAbortController.abort();
      } catch (_) {}
    }

    const controller = new AbortController();
    this.newsAbortController = controller;
    this.isFetchingLiveNews = true;
    if (playAudio) audio.click(1200);

    const refreshBtn = this.container.querySelector('#btn-refresh-radar');
    if (refreshBtn) {
      refreshBtn.classList.add('spinning');
      refreshBtn.setAttribute('aria-busy', 'true');
    }

    const loadingMount = this.container.querySelector('#radar-news-mount');
    if (loadingMount) {
      loadingMount.setAttribute('aria-busy', 'true');
      loadingMount.innerHTML = this.renderNewsSkeletonHtml();
    }

    const topicCfg = RADAR_TOPICS.find((t) => t.id === topic) || RADAR_TOPICS[0];
    const query = topicCfg.query;
    const categoryLabel = topicCfg.streamLabel;

    let syncedLive = false;
    let emptyLiveResult = false;
    let timeoutId = null;

    try {
      timeoutId = setTimeout(() => controller.abort(new Error('timeout')), 6000);
      // Connect to Hacker News Algolia Search API dynamically with strict cancellation
      const res = await fetch(
        `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&tags=story&hitsPerPage=6`,
        { signal: controller.signal }
      );
      if (res.ok) {
        const data = await res.json();
        const liveArticles = Array.isArray(data.hits)
          ? data.hits
              .filter((h) => h.title && (h.url || h.story_url))
              .map((h, i) => ({
                id: `live-${h.objectID || i}`,
                source: h.author ? `HN / @${h.author}` : 'Hacker News Live',
                time: this.formatRelativeTime(h.created_at_i),
                title: h.title,
                summary: `Live trending discussion with ${h.points || 0} points and ${h.num_comments || 0} engineer comments.`,
                category: categoryLabel,
                url: h.url || h.story_url || `https://news.ycombinator.com/item?id=${h.objectID}`,
              }))
          : [];

        if (liveArticles.length > 0) {
          this.newsItems = [...liveArticles.slice(0, 4), ...CURATED_INDUSTRY_NEWS.slice(0, 2)];
          this.newsStatusNote = '';
          syncedLive = true;
        } else {
          emptyLiveResult = true;
          this.newsItems = [...CURATED_INDUSTRY_NEWS];
          this.newsStatusNote = `No live Algolia stories matched "${categoryLabel}" — showing curated signal archive.`;
        }
      } else {
        this.newsItems = [...CURATED_INDUSTRY_NEWS];
        this.newsStatusNote = 'Live stream unavailable (HTTP ' + res.status + ') — showing curated signal archive.';
      }
    } catch (e) {
      if (e?.name === 'AbortError' && this.newsAbortController !== controller) {
        // Superseded by a newer topic selection or refresh
        return;
      }
      this.newsItems = [...CURATED_INDUSTRY_NEWS];
      this.newsStatusNote = 'Offline or API timeout — showing curated signal archive.';
      console.warn('Live API news fetch notice (using curated stream):', e);
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
      if (this.newsAbortController !== controller) return;

      this.isFetchingLiveNews = false;
      this.lastLiveSync = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      if (refreshBtn) {
        refreshBtn.classList.remove('spinning');
        refreshBtn.removeAttribute('aria-busy');
      }

      const mount = this.container.querySelector('#radar-news-mount');
      if (mount) {
        mount.removeAttribute('aria-busy');
        mount.innerHTML = this.renderNewsHtml();
      }

      const timeEl = this.container.querySelector('.radar-sync-time');
      if (timeEl) {
        timeEl.textContent = syncedLive ? `Synced: ${this.lastLiveSync}` : `Curated: ${this.lastLiveSync}`;
      }

      if (playAudio) {
        audio.confirm();
        if (syncedLive) {
          this.showToast('Live Frontier AI & Creative Tech radar synchronized');
          this.announceStatus(`${categoryLabel} updated with ${this.newsItems.length} stories.`);
        } else if (emptyLiveResult) {
          this.showToast('No live hits returned — displaying curated archive');
          this.announceStatus(`No live hits for ${categoryLabel}; displaying ${this.newsItems.length} curated stories.`);
        } else {
          this.showToast('Live feed unreachable — displaying curated offline archive');
          this.announceStatus(`Live feed unreachable; displaying ${this.newsItems.length} curated archive stories.`);
        }
      }
    }
  }

  formatRelativeTime(unixSecs) {
    const ts = Number(unixSecs);
    if (!Number.isFinite(ts) || ts <= 0) return 'Recently';
    const diffSecs = Math.max(0, Math.round(Date.now() / 1000 - ts));
    if (diffSecs < 60) return 'Just now';
    const diffMin = Math.round(diffSecs / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHours = Math.round(diffMin / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${Math.round(diffHours / 24)}d ago`;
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

    const card = Array.from(this.container?.querySelectorAll('.intel-post-card') || [])
      .find((el) => el.dataset.postId === postId);
    if (!card) return;

    const panel = card.querySelector('.post-expanded-panel');
    if (panel && !skipHiddenMutation) {
      if (expanded) {
        panel.hidden = false;
        panel.removeAttribute('hidden');
      } else {
        panel.hidden = 'until-found';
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
        labelSpan.textContent = expanded ? 'Collapse Full Playbook' : 'Read Full Playbook & Code';
      }
    }
  }

  selectRadarTopic(topic) {
    const topicCfg = RADAR_TOPICS.find((t) => t.id === topic);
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
      selectedBtn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }

    const newsMount = this.container?.querySelector('#radar-news-mount');
    if (newsMount) {
      newsMount.setAttribute('aria-labelledby', `radar-tab-${topic}`);
    }

    this.fetchLiveNews(true, topic);
  }

  bindEvents() {
    if (!this.container) return;

    this.container.addEventListener('click', (e) => {
      // 1. Filter Chips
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
        const filterLabel = filter === 'all' ? 'All Lab Notes' : filter;
        this.announceStatus(`Showing ${count} ${count === 1 ? 'lab note' : 'lab notes'} for ${filterLabel}.`);
        return;
      }

      // 2. Expand / Collapse Playbook (in-place mutation preserves keyboard focus)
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

      // 3. Reactions (toggleable with aria-pressed persistence)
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
          if (nextReacted) {
            reactionBtn.classList.add('reacted');
            setTimeout(() => reactionBtn.classList.remove('reacted'), 400);
          } else {
            reactionBtn.classList.remove('reacted');
          }

          const labelText = reactionBtn.querySelector('.react-label')?.textContent || reactionKey;
          this.announceStatus(
            nextReacted
              ? `${labelText} reaction added. Total ${nextCount}.`
              : `${labelText} reaction removed. Total ${nextCount}.`
          );
        }
        return;
      }

      // 4. Copy Playbook Action
      const copyBtn = e.target.closest('[data-action="copy-post"]');
      if (copyBtn) {
        const card = copyBtn.closest('.intel-post-card');
        if (card) {
          const postId = card.dataset.postId;
          const post = INTEL_POSTS.find((p) => p.id === postId);
          if (post) {
            const cleanText = `${post.title.toUpperCase()}\nBy Fabián Vélez Vicente (${post.author.badge})\n\n${post.summary}\n\nRead more frameworks at https://novu.works`;
            copyTextToClipboard(cleanText).then((ok) => {
              if (ok) {
                audio.confirm();
                this.showToast('Playbook copied to clipboard');
                this.announceStatus('Playbook copied to clipboard.');
              } else {
                this.showToast('Clipboard permission unavailable in this browser context');
                this.announceStatus('Clipboard permission unavailable in this browser context.');
              }
            });
          }
        }
        return;
      }

      // 5. Refresh Radar Button
      if (e.target.closest('#btn-refresh-radar')) {
        this.fetchLiveNews(true, this.radarTopic);
        return;
      }

      // 5b. News Topic Switcher
      const topicBtn = e.target.closest('.radar-topic-btn');
      if (topicBtn) {
        const topic = topicBtn.dataset.topic;
        this.selectRadarTopic(topic);
        return;
      }

      // 6. Clear Search Button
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
        this.announceStatus(`Search cleared. Showing ${count} ${count === 1 ? 'lab note' : 'lab notes'}.`);
        return;
      }

      // 7. Reset Filters Button in Empty State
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
        this.announceStatus(`Filters reset. Showing all ${count} lab notes.`);
        this.container.querySelector('.filter-chip[data-filter="all"]')?.focus();
      }
    });

    // Reveal collapsed playbooks automatically on browser Find-in-Page matches
    this.container.addEventListener('beforematch', (e) => {
      const panel = e.target?.closest?.('.post-expanded-panel');
      if (!panel) return;
      const postId = panel.dataset.postPanel;
      if (!postId) return;
      this.setPostExpanded(postId, true, { playAudio: false, skipHiddenMutation: true });
    });

    // Manual-activation WAI-ARIA tablist keyboard navigation for Live Frontier Radar topics
    const radarTablist = this.container.querySelector('.radar-topic-switcher');
    if (radarTablist) {
      radarTablist.addEventListener('keydown', (e) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
        const tabs = Array.from(radarTablist.querySelectorAll('.radar-topic-btn'));
        if (tabs.length === 0) return;
        const currentIdx = tabs.indexOf(document.activeElement);
        const activeIdx = currentIdx >= 0 ? currentIdx : tabs.findIndex((t) => t.dataset.topic === this.radarTopic);
        let nextIdx = activeIdx >= 0 ? activeIdx : 0;
        if (e.key === 'ArrowRight') nextIdx = (nextIdx + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') nextIdx = (nextIdx - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = tabs.length - 1;
        e.preventDefault();
        const targetTab = tabs[nextIdx];
        if (targetTab) {
          targetTab.focus();
          targetTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        }
      });
    }

    // Search Input (debounced aria-live result announcement)
    const searchInput = this.container.querySelector('#feed-search-input');
    const clearBtn = this.container.querySelector('#btn-clear-feed-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.searchQuery = e.target.value;
        if (clearBtn) clearBtn.hidden = !this.searchQuery;
        this.updatePosts();
        const count = this.getFilteredPosts().length;
        const trimmed = this.searchQuery.trim();
        if (trimmed) {
          this.announceStatus(
            `${count} ${count === 1 ? 'lab note' : 'lab notes'} matching "${trimmed}".`,
            300
          );
        } else {
          this.announceStatus(`Showing ${count} ${count === 1 ? 'lab note' : 'lab notes'}.`, 300);
        }
      });
    }

    // Newsletter Form (static portfolio — direct email handoff instead of fake persistence)
    const nlForm = this.container.querySelector('#feed-newsletter-form');
    if (nlForm) {
      nlForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const emailInput = nlForm.querySelector('#nl-email-input');
        const email = emailInput?.value?.trim();
        if (email) {
          audio.confirm();
          const subject = encodeURIComponent('Creative Experiments Memo Subscription Request');
          const body = encodeURIComponent(`Hi Fabián,\n\nPlease add ${email} to the monthly Creative Experiments Memo.\n\nSent from novu.works`);
          try {
            window.location.href = `mailto:fabianvvicente1@gmail.com?subject=${subject}&body=${body}`;
          } catch (_) {}
          this.showToast(`Static preview: opening email client to request Memo delivery for ${email}`);
          this.announceStatus(`Opening email client to request Creative Experiments Memo delivery for ${email}.`);
          emailInput.value = '';
        }
      });
    }
  }

  updatePosts() {
    const mount = this.container.querySelector('#feed-posts-mount');
    if (mount) {
      mount.innerHTML = this.renderPostsHtml();
    }
  }

  escapeHtml(str) {
    if (!str) return '';
    return str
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
