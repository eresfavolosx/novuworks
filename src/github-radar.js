// ─────────────────────────────────────────────────────────────
//  Novu Works — Live GitHub Codebase Radar & Creative Tech Experiments
//  Queries GitHub REST API live for @eresfavolosx
// ─────────────────────────────────────────────────────────────

import './github-radar.css';
import { audio } from './audio.js';

const GITHUB_USERNAME = 'eresfavolosx';
const GITHUB_PROFILE_URL = 'https://github.com/eresfavolosx';
const FETCH_TIMEOUT_MS = 6000;

const DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

const TIME_FORMATTER = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
});

const LANG_COLORS = {
  JavaScript: '#f7df1e',
  TypeScript: '#3178c6',
  Python: '#3572A5',
  HTML: '#e34c26',
  'HTML / Solidity': '#aa67fe',
  CSS: '#563d7c',
  Shell: '#89e051',
  Solidity: '#aa67fe',
  Swift: '#f05138',
  Kotlin: '#a97bff',
  Go: '#00add8',
  Rust: '#dea584',
  'C++': '#f34b7d',
  'Jupyter Notebook': '#da5b0b',
};

const CREATIVE_REPO_DESCRIPTIONS = {
  JobHelper:
    'JobHelper Career Co-Pilot: Multi-provider AI career command center (Gemini, Claude, OpenAI), MV3 Chrome Extension, 100-pt resume tailoring, and 5-daily-goal milestone celebrations (Next.js 16, React 19).',
  BizPay:
    'Human-centric local payment & instant settlement prototype for independent creators in Puerto Rico—pairing ATH Móvil API handshakes with real-time fee-split mathematics for 1.2s payouts.',
  Picta:
    'Assistive 60 FPS WebRTC computer vision camera applying mathematical Daltonization shaders, Euclidean Delta-E pixel sampling, and Web Speech synthesis so 300M+ people with color blindness can see and hear color.',
  NFC:
    'Tocaito (NFC Physical-Digital Objects): Cross-platform mobile and physical NFC tap experience (Capacitor, Firebase, Vite) with 0.4s contactless tap simulation and bilingual ES/EN parity.',
  hackeaporunacausa:
    'Civic hackathon winner: an inviting youth mentorship discovery and scheduling prototype connecting underserved students at Boys & Girls Clubs in Puerto Rico with engineers, scientists, and artists.',
  TokenFund:
    'Puente a Puente & Civic Relief: Open-source community relief and real-time multi-currency blockchain telemetry infrastructure connecting 1,000+ citizens across Puerto Rico.',
  FavoBot:
    'Supra Bot Autonomous AI Agent: Constitutional AI guardrails, 100-point rubric self-critique engine, Unix IPC daemon, and Next.js Mission Control telemetry across Telegram & Discord.',
  novuworks:
    'Procedural Physics Portfolio & Creative Tech Atelier (novu.works): Interactive 60 FPS procedural physics web experiences, Three.js WebGL shaders, 6DoF gyroscope, and live frontier AI & physical-digital prototypes.',
  Helpr:
    'Community mentorship coordination prototype built for Hackea por una Causa: pairing curious island youth with volunteer creative technologists.',
  'taller-git':
    'Open-source interactive workshop curriculum and hands-on exercises crafted to teach Git & collaborative software making to 5,000+ students in Puerto Rico.',
  CIESESE:
    'Interactive research and fellowship portal connecting Hispanic engineering students with clean-energy and environmental science laboratories.',
  dLiber:
    'Early mobile-first peer-to-peer campus delivery experiment built by students, for students during university hackathon sprints.',
  'HackTurabo-s-Website':
    'Interactive registration and maker hub built with Node.js and Express for the HackTurabo university invention marathon.',
  eresfavolosx:
    'Fabián Vélez Vicente — Creative Technologist, AI Product Leader & Frontier Systems Maker (Computer Engineering 4.0 GPA · Stanford Innovation Fellow).',
};

const FALLBACK_REPOS = [
  {
    name: 'JobHelper',
    html_url: 'https://github.com/eresfavolosx/JobHelper',
    description: CREATIVE_REPO_DESCRIPTIONS.JobHelper,
    language: 'JavaScript',
    stargazers_count: 5,
    forks_count: 1,
    updated_at: null,
  },
  {
    name: 'FavoBot',
    html_url: 'https://github.com/eresfavolosx/FavoBot',
    description: CREATIVE_REPO_DESCRIPTIONS.FavoBot,
    language: 'Python',
    stargazers_count: 5,
    forks_count: 1,
    updated_at: null,
  },
  {
    name: 'Picta',
    html_url: 'https://github.com/eresfavolosx/Picta',
    description: CREATIVE_REPO_DESCRIPTIONS.Picta,
    language: 'JavaScript',
    stargazers_count: 3,
    forks_count: 0,
    updated_at: null,
  },
  {
    name: 'NFC',
    html_url: 'https://github.com/eresfavolosx/NFC',
    description: CREATIVE_REPO_DESCRIPTIONS.NFC,
    language: 'JavaScript',
    stargazers_count: 4,
    forks_count: 0,
    updated_at: null,
  },
  {
    name: 'BizPay',
    html_url: 'https://github.com/eresfavolosx/BizPay',
    description: CREATIVE_REPO_DESCRIPTIONS.BizPay,
    language: 'JavaScript',
    stargazers_count: 4,
    forks_count: 0,
    updated_at: '2026-10-24T17:33:45Z',
  },
  {
    name: 'novuworks',
    html_url: 'https://github.com/eresfavolosx/novuworks',
    description: CREATIVE_REPO_DESCRIPTIONS.novuworks,
    language: 'JavaScript',
    stargazers_count: 6,
    forks_count: 1,
    updated_at: null,
  },
];

function createFetchSignal(userSignal, timeoutMs = FETCH_TIMEOUT_MS) {
  if (
    typeof AbortSignal !== 'undefined' &&
    typeof AbortSignal.any === 'function' &&
    typeof AbortSignal.timeout === 'function'
  ) {
    const signal = userSignal
      ? AbortSignal.any([userSignal, AbortSignal.timeout(timeoutMs)])
      : AbortSignal.timeout(timeoutMs);
    return { signal, cleanup: () => {} };
  }

  const combined = typeof AbortController !== 'undefined' ? new AbortController() : null;
  if (!combined) return { signal: undefined, cleanup: () => {} };

  const onUserAbort = () => combined.abort(userSignal?.reason);
  if (userSignal) {
    if (userSignal.aborted) {
      combined.abort(userSignal.reason);
      return { signal: combined.signal, cleanup: () => {} };
    }
    userSignal.addEventListener('abort', onUserAbort, { once: true });
  }

  const timerId = setTimeout(() => {
    combined.abort(new DOMException(`Request timed out after ${timeoutMs}ms`, 'TimeoutError'));
  }, timeoutMs);

  return {
    signal: combined.signal,
    cleanup: () => {
      clearTimeout(timerId);
      userSignal?.removeEventListener('abort', onUserAbort);
    },
  };
}

export class GitHubRadar {
  constructor(mountPoint, options = {}) {
    this.mount = mountPoint;
    this.options = options;
    this.userData = null;
    this.repos = [];
    this.isLoading = true;
    this.isRefreshing = false;
    this.activeLanguage = 'all';
    this.dataStatus = 'loading';
    this.profileSource = 'snapshot';
    this.reposSource = 'snapshot';
    this.lastSyncedAt = null;
    this.abortController = null;
    this.fetchSeq = 0;
    this.liveTimer = null;
    this.toolbarCleanup = null;
    this.rootEl = null;
    this.liveRegionEl = null;
    this.boundHandleClick = this.handleClick.bind(this);

    if (!this.mount) return;
    this.initShell();
    this.renderLoading();
    this.fetchData();
  }

  initShell() {
    this.rootEl = document.createElement('div');
    this.rootEl.className = 'gh-radar-root';

    this.liveRegionEl = document.createElement('p');
    this.liveRegionEl.className = 'sr-only';
    this.liveRegionEl.setAttribute('role', 'status');
    this.liveRegionEl.setAttribute('aria-live', 'polite');
    this.liveRegionEl.setAttribute('aria-atomic', 'true');

    this.mount.replaceChildren(this.rootEl, this.liveRegionEl);
    this.mount.addEventListener('click', this.boundHandleClick);
  }

  announce(message) {
    if (!this.liveRegionEl || !message) return;
    clearTimeout(this.liveTimer);
    this.liveRegionEl.textContent = '';
    this.liveTimer = setTimeout(() => {
      if (this.liveRegionEl) {
        this.liveRegionEl.textContent = message;
      }
    }, 40);
  }

  handleClick(e) {
    const filterBtn = e.target.closest('[data-gh-lang]');
    if (filterBtn && this.mount?.contains(filterBtn)) {
      const lang = filterBtn.dataset.ghLang || 'all';
      if (lang === this.activeLanguage) return;
      this.activeLanguage = lang;
      try { audio.click(1200); } catch (_) {}
      this.updateFilteredGrid();
      return;
    }

    const refreshBtn = e.target.closest('[data-gh-action="refresh"]');
    if (refreshBtn && this.mount?.contains(refreshBtn)) {
      if (refreshBtn.getAttribute('aria-disabled') === 'true' || this.isRefreshing) {
        e.preventDefault();
        return;
      }
      try { audio.click(1400); } catch (_) {}
      this.fetchData({ isManual: true });
    }
  }

  syncRefreshButtonUi() {
    const btn = this.rootEl?.querySelector('[data-gh-action="refresh"]');
    if (!btn) return;
    btn.setAttribute('aria-disabled', this.isRefreshing ? 'true' : 'false');
    const icon = btn.querySelector('.gh-refresh-icon');
    const label = btn.querySelector('.gh-refresh-label');
    if (icon) icon.classList.toggle('is-spinning', this.isRefreshing);
    if (label) {
      label.textContent = this.isRefreshing
        ? 'Syncing…'
        : this.dataStatus === 'live'
          ? 'Refresh Sync'
          : 'Retry Live Sync';
    }
  }

  renderLoading() {
    if (!this.mount || !this.rootEl) return;
    this.mount.setAttribute('aria-busy', 'true');
    const cardPlaceholders = Array.from({ length: 6 }, () => `
      <div class="gh-repo-card gh-repo-card-skeleton">
        <div class="gh-card-header">
          <div class="nw-skeleton" style="height: 16px; width: 52%;"></div>
          <div class="nw-skeleton" style="height: 18px; width: 76px; border-radius: 999px;"></div>
        </div>
        <div style="display: flex; flex-direction: column; gap: 8px; flex: 1;">
          <div class="nw-skeleton" style="height: 12px; width: 96%;"></div>
          <div class="nw-skeleton" style="height: 12px; width: 74%;"></div>
        </div>
        <div class="gh-card-footer">
          <div class="nw-skeleton" style="height: 12px; width: 68px;"></div>
          <div class="nw-skeleton" style="height: 12px; width: 92px;"></div>
        </div>
      </div>
    `).join('');

    this.rootEl.innerHTML = `
      <div class="gh-radar-container gh-radar-skeleton" role="region" aria-label="Loading GitHub Codebase Radar">
        <progress aria-label="Loading GitHub repositories and telemetry" class="sr-only"></progress>
        <div aria-hidden="true" class="gh-telemetry-bar">
          <div class="gh-user-badge">
            <div class="nw-skeleton" style="width: 150px; height: 14px;"></div>
            <div class="nw-skeleton" style="width: 140px; height: 18px;"></div>
          </div>
          <div class="gh-stats-cluster">
            <div class="nw-skeleton" style="width: 110px; height: 14px;"></div>
            <div class="nw-skeleton" style="width: 80px; height: 14px;"></div>
            <div class="nw-skeleton" style="width: 130px; height: 14px;"></div>
          </div>
        </div>
        <div aria-hidden="true" class="gh-repos-grid">
          ${cardPlaceholders}
        </div>
      </div>
    `;
  }

  async fetchData({ isManual = false } = {}) {
    if (!this.mount) return;

    this.abortController?.abort();
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    this.abortController = controller;
    const seq = ++this.fetchSeq;

    if (isManual) {
      this.isRefreshing = true;
      this.mount.setAttribute('aria-busy', 'true');
      this.syncRefreshButtonUi();
    }

    const { signal, cleanup } = createFetchSignal(controller?.signal, FETCH_TIMEOUT_MS);
    const headers = { Accept: 'application/vnd.github.v3+json' };

    try {
      const [userResult, reposResult] = await Promise.allSettled([
        fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, { headers, signal }),
        fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=6`, { headers, signal }),
      ]);

      if (controller?.signal.aborted || seq !== this.fetchSeq) return;

      let profileOk = false;
      if (userResult.status === 'fulfilled' && userResult.value.ok) {
        try {
          const userJson = await userResult.value.json();
          if (userJson && typeof userJson === 'object' && !Array.isArray(userJson)) {
            this.userData = userJson;
            profileOk = true;
          }
        } catch (_) {}
      }

      let reposOk = false;
      if (reposResult.status === 'fulfilled' && reposResult.value.ok) {
        try {
          const reposJson = await reposResult.value.json();
          if (Array.isArray(reposJson) && reposJson.length > 0) {
            this.repos = reposJson.map((r) => {
              const repoName = typeof r?.name === 'string' ? r.name : '';
              const customDesc = Object.hasOwn(CREATIVE_REPO_DESCRIPTIONS, repoName)
                ? CREATIVE_REPO_DESCRIPTIONS[repoName]
                : null;
              return {
                ...r,
                description: customDesc || r?.description || 'Open-source creative technology experiment and working prototype.',
              };
            });
            reposOk = true;
          }
        } catch (_) {}
      }

      if (controller?.signal.aborted || seq !== this.fetchSeq) return;

      this.profileSource = profileOk ? 'live' : (this.userData ? 'cached' : 'snapshot');
      if (!reposOk && this.repos.length === 0) {
        this.repos = FALLBACK_REPOS.map((r) => ({ ...r }));
      }
      this.reposSource = reposOk ? 'live' : (this.reposSource === 'live' && this.repos.length > 0 ? 'cached' : 'snapshot');

      if (profileOk && reposOk) {
        this.dataStatus = 'live';
      } else if (profileOk || reposOk) {
        this.dataStatus = 'partial';
      } else {
        this.dataStatus = 'snapshot';
      }

      if (profileOk || reposOk) {
        this.lastSyncedAt = new Date();
      }

      if (this.activeLanguage !== 'all') {
        const hasActiveLang = this.repos.some((r) => (r.language || 'JavaScript') === this.activeLanguage);
        if (!hasActiveLang) {
          this.activeLanguage = 'all';
        }
      }
    } catch (_) {
      if (controller?.signal.aborted || seq !== this.fetchSeq) return;
      if (this.repos.length === 0) {
        this.repos = FALLBACK_REPOS.map((r) => ({ ...r }));
      }
      this.dataStatus = 'snapshot';
    } finally {
      cleanup();
    }

    if (controller?.signal.aborted || seq !== this.fetchSeq) return;

    const refocusRefresh = isManual && Boolean(document.activeElement?.closest?.('[data-gh-action="refresh"]'));
    this.isLoading = false;
    this.isRefreshing = false;
    this.render();

    if (refocusRefresh) {
      this.rootEl?.querySelector('[data-gh-action="refresh"]')?.focus({ preventScroll: true });
    }

    if (isManual) {
      try { audio.chime(4); } catch (_) {}
      if (this.dataStatus === 'live') {
        this.announce(`Synced live GitHub telemetry and ${this.repos.length} repositories for @${GITHUB_USERNAME}.`);
      } else if (this.dataStatus === 'partial') {
        this.announce(
          this.reposSource === 'live'
            ? `Synced ${this.repos.length} live repositories; profile telemetry fell back to cached values.`
            : 'Synced live profile telemetry; repository list fell back to cached data.'
        );
      } else {
        this.announce('GitHub API unavailable. Showing cached portfolio snapshot.');
      }
    }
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

  sanitizeGithubUrl(url) {
    if (!url) return GITHUB_PROFILE_URL;
    try {
      const parsed = new URL(url);
      if (parsed.protocol === 'https:' && parsed.hostname === 'github.com') {
        return parsed.href;
      }
    } catch (_) {}
    return GITHUB_PROFILE_URL;
  }

  formatDateParts(dateStr) {
    if (!dateStr) return { label: 'Snapshot archive', iso: null };
    const d = new Date(dateStr);
    if (!Number.isFinite(d.getTime())) {
      return { label: 'Recently', iso: null };
    }
    return {
      label: `Updated ${DATE_FORMATTER.format(d)}`,
      iso: d.toISOString(),
    };
  }

  getLangColor(lang) {
    return Object.hasOwn(LANG_COLORS, lang) ? LANG_COLORS[lang] : '#d4af37';
  }

  getLanguageCounts() {
    const grouped = typeof Object.groupBy === 'function'
      ? Object.groupBy(this.repos, (repo) => repo.language || 'JavaScript')
      : this.repos.reduce((acc, repo) => {
          const key = repo.language || 'JavaScript';
          if (!Object.hasOwn(acc, key)) acc[key] = [];
          acc[key].push(repo);
          return acc;
        }, Object.create(null));

    return Object.entries(grouped)
      .map(([lang, items]) => [lang, items.length])
      .toSorted((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }

  getFilteredRepos() {
    if (this.activeLanguage === 'all') return this.repos;
    return this.repos.filter((repo) => (repo.language || 'JavaScript') === this.activeLanguage);
  }

  getStatusPresentation() {
    if (this.dataStatus === 'live') {
      return {
        dotClass: 'gh-dot-live',
        handleLabel: `GitHub Live: @${GITHUB_USERNAME}`,
        badgeClass: 'gh-sync-badge gh-sync-badge--live',
        badgeText: this.lastSyncedAt ? `Synced live · ${TIME_FORMATTER.format(this.lastSyncedAt)}` : 'Synced live',
        refreshLabel: 'Refresh Sync',
      };
    }

    if (this.dataStatus === 'partial') {
      return {
        dotClass: 'gh-dot-partial',
        handleLabel: `GitHub Partial Sync: @${GITHUB_USERNAME}`,
        badgeClass: 'gh-sync-badge gh-sync-badge--partial',
        badgeText: this.reposSource === 'live' ? 'Partial sync · cached profile' : 'Partial sync · cached repos',
        refreshLabel: 'Retry Live Sync',
      };
    }

    return {
      dotClass: 'gh-dot-snapshot',
      handleLabel: `GitHub Snapshot: @${GITHUB_USERNAME}`,
      badgeClass: 'gh-sync-badge gh-sync-badge--snapshot',
      badgeText: 'Cached snapshot · API unavailable',
      refreshLabel: 'Retry Live Sync',
    };
  }

  renderRepoCardsHtml(repos) {
    return repos.map((repo) => {
      const repoName = typeof repo.name === 'string' ? repo.name : 'Repository';
      const safeName = this.escapeHtml(repoName);
      const lang = repo.language || 'JavaScript';
      const safeLang = this.escapeHtml(lang);
      const rawDesc = Object.hasOwn(CREATIVE_REPO_DESCRIPTIONS, repoName)
        ? CREATIVE_REPO_DESCRIPTIONS[repoName]
        : (repo.description || 'Open-source creative technology experiment and working prototype.');
      const stars = Number(repo.stargazers_count);
      const starCount = Number.isFinite(stars) && stars > 0 ? stars : 0;
      const { label: updatedLabel, iso: updatedIso } = this.formatDateParts(repo.updated_at);
      const timeHtml = updatedIso
        ? `<time class="gh-updated-time" datetime="${this.escapeHtml(updatedIso)}">${this.escapeHtml(updatedLabel)}</time>`
        : `<span class="gh-updated-time">${this.escapeHtml(updatedLabel)}</span>`;

      return `
        <li class="gh-repo-item">
          <a href="${this.sanitizeGithubUrl(repo.html_url)}" target="_blank" rel="noopener noreferrer" class="gh-repo-card">
            <div class="gh-card-header">
              <div class="gh-card-title-row">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
                <h3 class="gh-repo-name">${safeName}<span class="sr-only"> (opens on GitHub in a new tab)</span></h3>
              </div>
              <span class="gh-badge-public">Open Experiment</span>
            </div>
            <p class="gh-repo-desc">${this.escapeHtml(rawDesc)}</p>
            <div class="gh-card-footer">
              <div class="gh-lang-tag">
                <span class="gh-lang-dot" style="background: ${this.getLangColor(lang)}" aria-hidden="true"></span>
                <span>${safeLang}</span>
              </div>
              ${starCount > 0 ? `
                <span class="gh-metric-tag">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                  <span>${starCount}</span><span class="sr-only"> GitHub ${starCount === 1 ? 'star' : 'stars'}</span>
                </span>
              ` : ''}
              ${timeHtml}
            </div>
          </a>
        </li>
      `;
    }).join('');
  }

  render() {
    if (!this.mount || !this.rootEl) return;
    if (!this.isRefreshing) {
      this.mount.removeAttribute('aria-busy');
    }

    const rawRepos = Number(this.userData?.public_repos);
    const rawFollowers = Number(this.userData?.followers);
    const publicReposCount = Number.isFinite(rawRepos) && rawRepos >= 0 ? rawRepos : 15;
    const followers = Number.isFinite(rawFollowers) && rawFollowers >= 0 ? rawFollowers : 7;

    const status = this.getStatusPresentation();
    const langCounts = this.getLanguageCounts();
    const filteredRepos = this.getFilteredRepos();

    this.rootEl.innerHTML = `
      <div class="gh-radar-container">
        <!-- GitHub Telemetry Bar -->
        <div class="gh-telemetry-bar">
          <div class="gh-user-badge">
            <span class="${status.dotClass}" aria-hidden="true"></span>
            <span class="gh-handle">${this.escapeHtml(status.handleLabel)}</span>
            <span class="gh-verified-tag">Open-Source Creative Technologist</span>
            <span class="${status.badgeClass}">${this.escapeHtml(status.badgeText)}</span>
          </div>
          <div class="gh-stats-cluster">
            <span class="gh-stat-pill"><strong>${publicReposCount}</strong> Experiments &amp; Repos</span>
            <span class="gh-stat-pill"><strong>${followers}</strong> Followers</span>
            <span class="gh-stat-pill"><strong>Puerto Rico</strong> Maker Lab</span>
            <a href="${GITHUB_PROFILE_URL}" target="_blank" rel="noopener noreferrer" class="gh-view-all-link">
              <span>Explore All Open-Source Experiments</span>
              <span class="sr-only"> (opens in a new tab)</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
            </a>
          </div>
        </div>

        <!-- WAI-ARIA Filter & Sync Toolbar -->
        <div class="gh-toolbar" role="toolbar" focusgroup="toolbar wrap" aria-label="Filter and sync GitHub repositories" aria-controls="gh-repos-grid">
          <div class="gh-filter-group" role="group" aria-label="Filter repositories by language">
            <button type="button" class="gh-filter-btn" data-gh-lang="all" aria-pressed="${this.activeLanguage === 'all' ? 'true' : 'false'}">
              <span>All</span>
              <span class="gh-filter-count">${this.repos.length}</span>
            </button>
            ${langCounts.map(([lang, count]) => `
              <button type="button" class="gh-filter-btn" data-gh-lang="${this.escapeHtml(lang)}" aria-pressed="${this.activeLanguage === lang ? 'true' : 'false'}">
                <span class="gh-lang-dot" style="background: ${this.getLangColor(lang)}" aria-hidden="true"></span>
                <span>${this.escapeHtml(lang)}</span>
                <span class="gh-filter-count">${count}</span>
              </button>
            `).join('')}
          </div>
          <span class="gh-toolbar-sep" role="separator" aria-orientation="vertical"></span>
          <button type="button" class="gh-refresh-btn" data-gh-action="refresh" aria-disabled="${this.isRefreshing ? 'true' : 'false'}">
            <svg class="gh-refresh-icon${this.isRefreshing ? ' is-spinning' : ''}" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"></path><path d="M16 16h5v5"></path></svg>
            <span class="gh-refresh-label">${this.isRefreshing ? 'Syncing…' : this.escapeHtml(status.refreshLabel)}</span>
          </button>
        </div>

        <!-- Repository Grid -->
        <ul id="gh-repos-grid" class="gh-repos-grid" role="list">
          ${this.renderRepoCardsHtml(filteredRepos)}
        </ul>
      </div>
    `;

    this.bindToolbarKeyboardFallback();
  }

  updateFilteredGrid() {
    if (!this.rootEl) return;
    const filterBtns = this.rootEl.querySelectorAll('.gh-filter-btn[data-gh-lang]');
    filterBtns.forEach((btn) => {
      const isSelected = btn.dataset.ghLang === this.activeLanguage;
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    });

    const filteredRepos = this.getFilteredRepos();
    const grid = this.rootEl.querySelector('#gh-repos-grid');
    if (grid) {
      const tpl = document.createElement('template');
      tpl.innerHTML = this.renderRepoCardsHtml(filteredRepos);
      grid.replaceChildren(tpl.content);
    }

    if (this.activeLanguage === 'all') {
      this.announce(`Showing all ${filteredRepos.length} repositories.`);
    } else {
      this.announce(
        `Showing ${filteredRepos.length} ${this.activeLanguage} ${filteredRepos.length === 1 ? 'repository' : 'repositories'} of ${this.repos.length}.`
      );
    }
  }

  bindToolbarKeyboardFallback() {
    this.toolbarCleanup?.();
    this.toolbarCleanup = null;

    const bar = this.rootEl?.querySelector('.gh-toolbar[role="toolbar"]');
    if (!bar) return;
    if (typeof HTMLElement !== 'undefined' && 'focusGroup' in HTMLElement.prototype) return;

    const items = Array.from(bar.querySelectorAll('button'));
    if (items.length === 0) return;

    let initialIdx = items.findIndex((b) => b.getAttribute('aria-pressed') === 'true');
    if (initialIdx < 0) initialIdx = 0;
    items.forEach((b, i) => {
      b.tabIndex = i === initialIdx ? 0 : -1;
    });

    const onFocusIn = (e) => {
      const target = e.target.closest('button');
      if (!target || !items.includes(target)) return;
      items.forEach((b) => {
        b.tabIndex = b === target ? 0 : -1;
      });
    };

    const onKeyDown = (e) => {
      const current = e.target.closest('button');
      const idx = items.indexOf(current);
      if (idx < 0) return;

      const vertical = bar.getAttribute('aria-orientation') === 'vertical';
      const rtl = getComputedStyle(bar).direction === 'rtl';
      const steps = vertical
        ? { ArrowDown: 1, ArrowUp: -1 }
        : { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 };

      let nextIdx = null;
      if (Object.hasOwn(steps, e.key)) {
        nextIdx = (idx + steps[e.key] + items.length) % items.length;
      } else if (e.key === 'Home') {
        nextIdx = 0;
      } else if (e.key === 'End') {
        nextIdx = items.length - 1;
      }

      if (nextIdx === null) return;
      e.preventDefault();
      const nextBtn = items[nextIdx];
      items.forEach((b) => {
        b.tabIndex = b === nextBtn ? 0 : -1;
      });
      nextBtn.focus();
    };

    bar.addEventListener('focusin', onFocusIn);
    bar.addEventListener('keydown', onKeyDown);
    this.toolbarCleanup = () => {
      bar.removeEventListener('focusin', onFocusIn);
      bar.removeEventListener('keydown', onKeyDown);
    };
  }

  destroy() {
    this.abortController?.abort();
    this.abortController = null;
    clearTimeout(this.liveTimer);
    this.liveTimer = null;
    this.isRefreshing = false;
    this.toolbarCleanup?.();
    this.toolbarCleanup = null;
    this.mount?.removeAttribute('aria-busy');
    this.mount?.removeEventListener('click', this.boundHandleClick);
  }
}
