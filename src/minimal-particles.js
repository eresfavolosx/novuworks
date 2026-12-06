// ─────────────────────────────────────────────────────────────
//  MinimalParticleMatrix — Minimalist Interactive Particle Canvas
//  Inspired by the NovuWorks GPU particle monogram & constellation math.
//  Engineered by Fabián Vélez Vicente.
// ─────────────────────────────────────────────────────────────

import './minimal-particles.css';
import { audio } from './audio.js';
import { t } from './i18n.js';

const NOVU_BRAND_STOPS = [
  { r: 223, g: 99, b: 94 },   // #DF635E Coral Red
  { r: 164, g: 91, b: 131 },  // #A45B83 Mauve Rose
  { r: 107, g: 82, b: 174 },  // #6B52AE Violet Indigo
  { r: 37, g: 87, b: 229 },   // #2557E5 Royal Blue
];

const PALETTE_ORDER = ['novu', 'gold', 'emerald'];

export class MinimalParticleMatrix {
  constructor(canvasEl, options = {}) {
    this.canvas = canvasEl;
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    if (!this.ctx) return;

    this.options = options;
    this.particles = [];
    this.width = 0;
    this.height = 0;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.mouse = { x: -9999, y: -9999, radius: 85, isDown: false };
    this.animFrameId = null;
    this.lastFrameTime = 0;
    this.isVisible = true;
    this.isTabActive = typeof document !== 'undefined' ? !document.hidden : true;

    this.motionQuery = typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;
    this.prefersReducedMotion = Boolean(this.motionQuery?.matches);
    this.isPaused = this.prefersReducedMotion;
    this.pausedByReducedMotion = this.prefersReducedMotion;
    this.userMotionOverride = false;

    this.abortController = new AbortController();
    this.resizeObserver = null;
    this.observer = null;
    this._announceTimer = null;

    // Color palettes & resolved theme
    this.paletteMode = 'novu'; // 'novu', 'gold', 'emerald'
    const initialTheme = options.theme || document.documentElement.getAttribute('data-theme') || 'dark';
    this.theme = initialTheme === 'light' ? 'light' : 'dark';

    const showcaseRoot = this.canvas.closest('#particle-matrix-showcase') || document;
    this.dom = {
      showcase: showcaseRoot,
      toolbar: showcaseRoot.querySelector('#ep-controls-toolbar'),
      pauseBtn: showcaseRoot.querySelector('#ep-btn-pause'),
      warpBtn: showcaseRoot.querySelector('#ep-btn-warp'),
      statusPill: showcaseRoot.querySelector('#ep-status-pill'),
      statusText: showcaseRoot.querySelector('#ep-status-text'),
      liveStatus: showcaseRoot.querySelector('#ep-live-status'),
    };

    this.handleResize = () => {
      this.resize();
      if (this.isStatic() || !this.animFrameId) {
        this.draw();
      }
    };

    this.handleVisibilityChange = () => {
      this.isTabActive = !document.hidden;
      if (this.isVisible && this.isTabActive && !this.isStatic()) {
        this.start();
      } else {
        this.stop();
      }
    };

    this.handleMotionChange = (e) => {
      this.prefersReducedMotion = Boolean(e.matches);
      if (this.prefersReducedMotion) {
        this.userMotionOverride = false;
        this.isPaused = true;
        this.pausedByReducedMotion = true;
        this.stop();
        this.settleParticles();
        this.draw();
      } else {
        this.userMotionOverride = false;
        if (this.pausedByReducedMotion) {
          this.isPaused = false;
        }
        this.pausedByReducedMotion = false;
        if (this.isVisible && this.isTabActive && !this.isStatic()) {
          this.start();
        } else {
          this.draw();
        }
      }
      this.syncAccessibleUI();
    };

    this.init();
  }

  isStatic() {
    return this.isPaused || (this.prefersReducedMotion && !this.userMotionOverride);
  }

  init() {
    if (!this.ctx) return;
    this.resize();
    this.createParticles();
    this.bindEvents();
    this.syncAccessibleUI();
    this.draw();
    if (!this.isStatic()) {
      this.start();
    }
  }

  computeMonogramLayout() {
    const centerX = this.width / 2;
    const centerY = this.height / 2;
    const scale = Math.min(this.width * 0.44, this.height * 0.75);
    const minMonogramX = centerX - scale * 0.48;
    const maxMonogramX = centerX + scale * 0.56;
    const totalMonogramWidth = Math.max(1, maxMonogramX - minMonogramX);

    return { centerX, centerY, scale, minMonogramX, totalMonogramWidth };
  }

  computeTargetPosition(index, count, layout, orbitFactor = 0, jitterX = 0, jitterY = 0) {
    const { centerX, centerY, scale, minMonogramX, totalMonogramWidth } = layout;
    const tNorm = index / count;
    let targetX = 0;
    let targetY = 0;

    if (tNorm < 0.45) {
      // "N" monogram stroke (serif top-left lip, left vertical, diagonal, right vertical)
      const sub = tNorm / 0.45;
      const nWidth = scale * 0.38;
      const nHeight = scale * 0.65;
      const leftX = centerX - scale * 0.45;

      if (sub < 0.08) {
        const s = sub / 0.08;
        targetX = leftX - scale * 0.05 * (1 - s);
        targetY = centerY - nHeight * 0.5 - scale * 0.02 * (1 - s);
      } else if (sub < 0.36) {
        const s = (sub - 0.08) / 0.28;
        targetX = leftX;
        targetY = centerY + nHeight * 0.5 - s * nHeight;
      } else if (sub < 0.68) {
        const s = (sub - 0.36) / 0.32;
        targetX = leftX + s * nWidth;
        targetY = centerY - nHeight * 0.5 + s * nHeight;
      } else {
        const s = (sub - 0.68) / 0.32;
        targetX = leftX + nWidth;
        targetY = centerY + nHeight * 0.5 - s * nHeight;
      }
    } else if (tNorm < 0.90) {
      // "W" monogram stroke (four angular legs)
      const sub = (tNorm - 0.45) / 0.45;
      const wWidth = scale * 0.52;
      const wHeight = scale * 0.60;
      const leftX = centerX + scale * 0.02;

      if (sub < 0.25) {
        const s = sub / 0.25;
        targetX = leftX + s * (wWidth * 0.25);
        targetY = centerY - wHeight * 0.48 + s * wHeight;
      } else if (sub < 0.50) {
        const s = (sub - 0.25) / 0.25;
        targetX = leftX + (wWidth * 0.25) + s * (wWidth * 0.25);
        targetY = centerY + wHeight * 0.52 - s * wHeight;
      } else if (sub < 0.75) {
        const s = (sub - 0.50) / 0.25;
        targetX = leftX + (wWidth * 0.50) + s * (wWidth * 0.25);
        targetY = centerY - wHeight * 0.48 + s * wHeight;
      } else {
        const s = (sub - 0.75) / 0.25;
        targetX = leftX + (wWidth * 0.75) + s * (wWidth * 0.25);
        targetY = centerY + wHeight * 0.52 - s * wHeight;
      }
    } else {
      // Ambient orbit nodes surrounding the monogram
      const orbitSpan = Math.max(1, count * 0.10);
      const angle = ((index - count * 0.90) / orbitSpan) * Math.PI * 2;
      const dist = (scale * 0.48) + orbitFactor * (scale * 0.18);
      targetX = centerX + Math.cos(angle) * dist;
      targetY = centerY + Math.sin(angle) * (dist * 0.58);
    }

    const gradT = Math.max(0, Math.min(1, (targetX - minMonogramX) / totalMonogramWidth));

    return {
      x: targetX + jitterX,
      y: targetY + jitterY,
      gradT,
    };
  }

  resize() {
    if (!this.canvas || !this.ctx) return;

    const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.getBoundingClientRect();

    let nextWidth = this.width;
    let nextHeight = this.height;
    if (rect.width > 0 && rect.height > 0) {
      nextWidth = rect.width;
      nextHeight = rect.height;
    } else if (this.width === 0 || this.height === 0) {
      nextWidth = 600;
      nextHeight = 220;
    }

    const sizeChanged =
      nextWidth !== this.width ||
      nextHeight !== this.height ||
      nextDpr !== this.dpr;

    if (!sizeChanged) return;

    this.width = nextWidth;
    this.height = nextHeight;
    this.dpr = nextDpr;

    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    if (this.particles.length > 0) {
      this.reanchorParticles();
      if (this.isStatic()) {
        this.settleParticles();
        this.draw();
      }
    }
  }

  createParticles() {
    this.particles = [];
    const count = this.width < 480 ? 44 : 72;
    const layout = this.computeMonogramLayout();
    const staticStart = this.isStatic();

    for (let i = 0; i < count; i++) {
      const orbitFactor = Math.random();
      const jitterX = (Math.random() - 0.5) * 6;
      const jitterY = (Math.random() - 0.5) * 6;
      const pos = this.computeTargetPosition(i, count, layout, orbitFactor, jitterX, jitterY);
      const baseRadius = 1.6 + Math.random() * 1.8;

      this.particles.push({
        x: staticStart ? pos.x : pos.x + (Math.random() - 0.5) * 60,
        y: staticStart ? pos.y : pos.y + (Math.random() - 0.5) * 60,
        originX: pos.x,
        originY: pos.y,
        orbitFactor,
        jitterX,
        jitterY,
        vx: 0,
        vy: 0,
        radius: baseRadius,
        baseRadius,
        gradT: pos.gradT,
        angle: Math.random() * Math.PI * 2,
        speed: 0.02 + Math.random() * 0.03,
        amplitude: 2.2 + Math.random() * 3.0,
      });
    }
  }

  reanchorParticles() {
    const layout = this.computeMonogramLayout();
    const count = this.particles.length;

    for (let i = 0; i < count; i++) {
      const p = this.particles[i];
      const pos = this.computeTargetPosition(
        i,
        count,
        layout,
        p.orbitFactor ?? 0,
        p.jitterX ?? 0,
        p.jitterY ?? 0
      );
      p.originX = pos.x;
      p.originY = pos.y;
      p.gradT = pos.gradT;
    }
  }

  settleParticles() {
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.x = p.originX;
      p.y = p.originY;
      p.vx = 0;
      p.vy = 0;
      p.radius = p.baseRadius;
    }
  }

  getColor(gradT = 0.5, alpha = 1) {
    const isLight = this.theme === 'light';

    if (this.paletteMode === 'gold') {
      return isLight ? `rgba(180, 83, 9, ${alpha})` : `rgba(212, 175, 55, ${alpha})`;
    }
    if (this.paletteMode === 'emerald') {
      return isLight ? `rgba(4, 120, 87, ${alpha})` : `rgba(16, 185, 129, ${alpha})`;
    }

    // Authentic 4-stop horizontal NovuWorks brand gradient
    const tNorm = typeof gradT === 'number' ? Math.max(0, Math.min(1, gradT)) : 0.5;
    let c0;
    let c1;
    let localT;
    if (tNorm < 0.33) {
      c0 = NOVU_BRAND_STOPS[0];
      c1 = NOVU_BRAND_STOPS[1];
      localT = tNorm / 0.33;
    } else if (tNorm < 0.66) {
      c0 = NOVU_BRAND_STOPS[1];
      c1 = NOVU_BRAND_STOPS[2];
      localT = (tNorm - 0.33) / 0.33;
    } else {
      c0 = NOVU_BRAND_STOPS[2];
      c1 = NOVU_BRAND_STOPS[3];
      localT = (tNorm - 0.66) / 0.34;
    }
    const r = Math.round(c0.r + (c1.r - c0.r) * localT);
    const g = Math.round(c0.g + (c1.g - c0.g) * localT);
    const b = Math.round(c0.b + (c1.b - c0.b) * localT);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  bindEvents() {
    const { signal } = this.abortController;

    window.addEventListener('resize', this.handleResize, { signal });

    if ('ResizeObserver' in window) {
      this.resizeObserver = new ResizeObserver(() => this.handleResize());
      this.resizeObserver.observe(this.canvas);
    }

    const updatePointer = (clientX, clientY) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouse.x = clientX - rect.left;
      this.mouse.y = clientY - rect.top;
    };

    const clearPointer = () => {
      this.mouse.x = -9999;
      this.mouse.y = -9999;
    };

    // Unified pointer interaction over canvas
    this.canvas.addEventListener('pointerenter', (e) => {
      this.mouse.radius = e.pointerType === 'touch' ? 120 : 110;
      if (!this.isStatic()) {
        updatePointer(e.clientX, e.clientY);
      }
    }, { signal });

    this.canvas.addEventListener('pointermove', (e) => {
      if (this.isStatic()) return;
      updatePointer(e.clientX, e.clientY);
    }, { signal });

    this.canvas.addEventListener('pointerdown', (e) => {
      this.mouse.radius = e.pointerType === 'touch' ? 120 : 110;
      if (!this.isStatic()) {
        updatePointer(e.clientX, e.clientY);
      }
    }, { signal });

    this.canvas.addEventListener('pointerup', (e) => {
      if (e.pointerType === 'touch') {
        clearPointer();
      }
    }, { signal });

    this.canvas.addEventListener('pointerleave', clearPointer, { signal });
    this.canvas.addEventListener('pointercancel', clearPointer, { signal });

    this.canvas.addEventListener('click', (e) => {
      if (this.isStatic()) {
        this.announce(
          t('ep_sr_warp_paused', 'Particle matrix motion is paused. Turn off Pause Motion to animate shockwaves.')
        );
        return;
      }
      updatePointer(e.clientX, e.clientY);
      this.warp(this.mouse.x, this.mouse.y, { announce: true });
      if (e.pointerType === 'touch') {
        clearPointer();
      }
    }, { signal });

    // Motion pause toggle button (WCAG 2.2.2)
    if (this.dom.pauseBtn) {
      this.dom.pauseBtn.addEventListener('click', () => {
        this.togglePause();
        try {
          audio.click(760, 0.04);
        } catch (_) {}
      }, { signal });
    }

    // Screen-reader feedback for Warp button (warp() itself is invoked by main.js)
    if (this.dom.warpBtn) {
      this.dom.warpBtn.addEventListener('click', () => {
        const msg = this.isStatic()
          ? t('ep_sr_warp_paused', 'Particle matrix motion is paused. Turn off Pause Motion to animate shockwaves.')
          : t('ep_sr_warp', 'Kinetic shockwave emitted across the particle matrix.');
        this.announce(msg);
      }, { signal });
    }

    // WAI-ARIA toolbar roving-tabindex fallback when native focusgroup is unsupported
    if (this.dom.toolbar && !('focusGroup' in HTMLElement.prototype)) {
      const bar = this.dom.toolbar;
      const items = Array.from(bar.querySelectorAll('button'));
      if (items.length > 0) {
        items.forEach((b, i) => {
          b.tabIndex = i === 0 ? 0 : -1;
        });

        bar.addEventListener('focusin', ({ target }) => {
          if (items.includes(target)) {
            items.forEach((b) => {
              b.tabIndex = b === target ? 0 : -1;
            });
          }
        }, { signal });

        bar.addEventListener('keydown', (e) => {
          const active = document.activeElement;
          const currentIdx = items.indexOf(active);
          if (currentIdx === -1) return;

          const vertical = bar.getAttribute('aria-orientation') === 'vertical';
          const rtl = getComputedStyle(bar).direction === 'rtl';
          const steps = vertical
            ? { ArrowDown: 1, ArrowUp: -1 }
            : { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 };

          let nextIdx = null;
          if (Object.hasOwn(steps, e.key)) {
            nextIdx = (currentIdx + steps[e.key] + items.length) % items.length;
          } else if (e.key === 'Home') {
            nextIdx = 0;
          } else if (e.key === 'End') {
            nextIdx = items.length - 1;
          }

          if (nextIdx === null) return;
          e.preventDefault();
          const targetBtn = items[nextIdx];
          items.forEach((b) => {
            b.tabIndex = b === targetBtn ? 0 : -1;
          });
          targetBtn.focus();
        }, { signal });
      }
    }

    // Sync accessible strings when site language toggles EN <-> ES
    window.addEventListener('novu:language-changed', () => {
      this.syncAccessibleUI();
    }, { signal });

    // Visibility Observer (0% CPU when scrolled away)
    if ('IntersectionObserver' in window) {
      this.observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          this.isVisible = entry.isIntersecting;
          if (this.isVisible && this.isTabActive && !this.isStatic()) {
            this.start();
          } else if (!this.isVisible) {
            this.stop();
          }
        });
      }, { threshold: 0.1 });
      this.observer.observe(this.canvas);
    }

    document.addEventListener('visibilitychange', this.handleVisibilityChange, { signal });
    if (this.motionQuery) {
      if (typeof this.motionQuery.addEventListener === 'function') {
        this.motionQuery.addEventListener('change', this.handleMotionChange, { signal });
      } else if (typeof this.motionQuery.addListener === 'function') {
        this.motionQuery.addListener(this.handleMotionChange);
      }
    }
  }

  togglePause() {
    if (this.isPaused) {
      this.isPaused = false;
      this.pausedByReducedMotion = false;
      if (this.prefersReducedMotion) {
        this.userMotionOverride = true;
      }
      if (this.isVisible && this.isTabActive) {
        this.start();
      }
      this.syncAccessibleUI();
      this.announce(t('ep_sr_resumed', 'Particle matrix motion resumed.'));
    } else {
      this.isPaused = true;
      this.pausedByReducedMotion = false;
      this.userMotionOverride = false;
      this.mouse.x = -9999;
      this.mouse.y = -9999;
      this.stop();
      this.draw();
      this.syncAccessibleUI();
      this.announce(t('ep_sr_paused', 'Particle matrix motion paused.'));
    }
    return this.isPaused;
  }

  warp(originX, originY, { announce = false } = {}) {
    if (this.isStatic()) {
      this.settleParticles();
      this.draw();
      if (announce) {
        this.announce(
          t('ep_sr_warp_paused', 'Particle matrix motion is paused. Turn off Pause Motion to animate shockwaves.')
        );
      }
      return;
    }

    const cx = typeof originX === 'number' && originX > 0 ? originX : this.width / 2;
    const cy = typeof originY === 'number' && originY > 0 ? originY : this.height / 2;

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      const dx = p.x - cx;
      const dy = p.y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      const force = Math.max(0, 160 - dist) / 160;
      const angle = Math.atan2(dy, dx);
      p.vx += Math.cos(angle) * force * 14;
      p.vy += Math.sin(angle) * force * 14;
      p.radius = p.baseRadius * (1 + force * 2);
    }

    if (announce) {
      this.announce(t('ep_sr_warp', 'Kinetic shockwave emitted across the particle matrix.'));
    }
  }

  setTheme(theme) {
    this.theme = theme === 'light' ? 'light' : 'dark';
    if (this.isStatic() || !this.animFrameId) {
      this.draw();
    }
  }

  cyclePalette() {
    const idx = PALETTE_ORDER.indexOf(this.paletteMode);
    this.paletteMode = PALETTE_ORDER[(idx + 1) % PALETTE_ORDER.length];

    if (this.isStatic() || !this.animFrameId) {
      this.draw();
    }
    this.syncAccessibleUI();

    const paletteName = this.getLocalizedPaletteName();
    this.announce(
      t('ep_sr_palette', 'Particle palette changed to {palette}.').replace('{palette}', paletteName)
    );
    return this.paletteMode;
  }

  getLocalizedPaletteName() {
    if (this.paletteMode === 'gold') {
      return t('ep_palette_gold', 'Champagne Gold');
    }
    if (this.paletteMode === 'emerald') {
      return t('ep_palette_emerald', 'Cyber Emerald');
    }
    return t('ep_palette_novu', 'Novu Signature');
  }

  syncAccessibleUI() {
    const paused = this.isStatic();

    if (this.dom.pauseBtn) {
      this.dom.pauseBtn.setAttribute('aria-pressed', String(paused));
    }
    if (this.dom.statusPill) {
      this.dom.statusPill.setAttribute('data-state', paused ? 'paused' : 'live');
    }
    if (this.dom.statusText) {
      const statusKey = paused ? 'ep_status_paused' : 'ep_status_live';
      const fallback = paused ? 'PAUSED · STATIC' : '60 FPS PROCEDURAL';
      this.dom.statusText.setAttribute('data-i18n', statusKey);
      this.dom.statusText.textContent = t(statusKey, fallback);
    }
    if (this.canvas) {
      const paletteName = this.getLocalizedPaletteName();
      const labelKey = paused ? 'ep_canvas_label_paused' : 'ep_canvas_label_live';
      const fallback = paused
        ? `NovuWorks NW monogram particle constellation, paused in ${paletteName} palette`
        : `Interactive NovuWorks NW monogram particle constellation, animating in ${paletteName} palette`;
      this.canvas.setAttribute('aria-label', t(labelKey, fallback).replace('{palette}', paletteName));
    }
  }

  announce(message) {
    const live = this.dom?.liveStatus;
    if (!live || !message) return;
    if (this._announceTimer) {
      clearTimeout(this._announceTimer);
    }
    live.textContent = '';
    this._announceTimer = setTimeout(() => {
      this._announceTimer = null;
      if (live.isConnected) {
        live.textContent = message;
      }
    }, 30);
  }

  update(dt = 1) {
    const spring = 0.045;
    const friction = 0.88;
    const damp = Math.pow(friction, dt);
    const radiusLerp = 1 - Math.pow(0.9, dt);

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];

      // Harmonic breathing drift
      p.angle += p.speed * dt;
      const targetX = p.originX + Math.cos(p.angle) * p.amplitude;
      const targetY = p.originY + Math.sin(p.angle) * (p.amplitude * 0.7);

      // Spring towards origin
      const dxOrigin = targetX - p.x;
      const dyOrigin = targetY - p.y;
      p.vx += dxOrigin * spring * dt;
      p.vy += dyOrigin * spring * dt;

      // Pointer repulsion
      const dxMouse = this.mouse.x - p.x;
      const dyMouse = this.mouse.y - p.y;
      const distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);

      if (distMouse < this.mouse.radius && distMouse > 0) {
        const force = (this.mouse.radius - distMouse) / this.mouse.radius;
        const angle = Math.atan2(dyMouse, dxMouse);
        p.vx -= Math.cos(angle) * force * 7 * dt;
        p.vy -= Math.sin(angle) * force * 7 * dt;
        p.radius = p.baseRadius + force * 2.5;
      } else {
        p.radius += (p.baseRadius - p.radius) * radiusLerp;
      }

      // Apply frame-rate-independent damping and position integration
      p.vx *= damp;
      p.vy *= damp;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  draw() {
    if (!this.ctx) return;

    this.ctx.clearRect(0, 0, this.width, this.height);

    const isLight = this.theme === 'light';
    const maxDist = this.width < 480 ? 38 : 50;
    const maxDistSq = maxDist * maxDist;

    // 1. Draw connecting filament lines
    this.ctx.lineWidth = 0.75;
    for (let i = 0; i < this.particles.length; i++) {
      const p1 = this.particles[i];
      for (let j = i + 1; j < this.particles.length; j++) {
        const p2 = this.particles[j];
        const dx = p1.x - p2.x;
        const dy = p1.y - p2.y;
        const distSq = dx * dx + dy * dy;

        if (distSq < maxDistSq) {
          const dist = Math.sqrt(distSq);
          const alpha = (1 - dist / maxDist) * (isLight ? 0.48 : 0.52);
          this.ctx.strokeStyle = this.getColor((p1.gradT + p2.gradT) * 0.5, alpha);
          this.ctx.beginPath();
          this.ctx.moveTo(p1.x, p1.y);
          this.ctx.lineTo(p2.x, p2.y);
          this.ctx.stroke();
        }
      }
    }

    // 2. Draw glowing particles
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];

      // Soft outer aura
      this.ctx.fillStyle = this.getColor(p.gradT, isLight ? 0.34 : 0.38);
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.radius * 2.2, 0, Math.PI * 2);
      this.ctx.fill();

      // Sharp central particle core
      this.ctx.fillStyle = this.getColor(p.gradT, isLight ? 0.96 : 0.98);
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }

  start() {
    if (!this.ctx) return;
    if (this.isStatic()) {
      this.draw();
      return;
    }
    if (this.animFrameId) return;

    this.lastFrameTime = 0;
    const loop = (timestamp) => {
      if (this.isVisible && this.isTabActive && !this.isStatic()) {
        const dt = this.lastFrameTime
          ? Math.min(Math.max((timestamp - this.lastFrameTime) / 16.6667, 0.25), 2.5)
          : 1;
        this.lastFrameTime = timestamp;
        this.update(dt);
        this.draw();
        this.animFrameId = requestAnimationFrame(loop);
      } else {
        this.lastFrameTime = 0;
        this.animFrameId = null;
      }
    };
    this.animFrameId = requestAnimationFrame(loop);
  }

  stop() {
    this.lastFrameTime = 0;
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
  }

  destroy() {
    this.stop();
    if (this._announceTimer) {
      clearTimeout(this._announceTimer);
      this._announceTimer = null;
    }
    this.abortController?.abort();
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    if (this.motionQuery && typeof this.motionQuery.removeListener === 'function') {
      this.motionQuery.removeListener(this.handleMotionChange);
    }
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
  }
}
