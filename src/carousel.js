import { isLiveRegionBlocked } from './utils.js';

const CAROUSEL_CLEANUPS = new WeakMap();

export function formatCarouselStatus(domIndex, total, title = '', spanish = false) {
  const label = typeof title === 'string' ? title.trim() : '';
  return spanish
    ? `Proyecto ${domIndex + 1} de ${total}${label ? `: ${label}` : ''}`
    : `Project ${domIndex + 1} of ${total}${label ? `: ${label}` : ''}`;
}

export function updateCarouselLocale(rootEl, spanish) {
  if (!rootEl) return;
  rootEl.setAttribute('aria-roledescription', spanish ? 'carrusel' : 'carousel');
  rootEl.setAttribute('aria-label', spanish ? 'Proyectos destacados' : 'Featured projects');
  const prevBtn = rootEl.querySelector('[data-direction="previous"]');
  const nextBtn = rootEl.querySelector('[data-direction="next"]');
  if (prevBtn) prevBtn.setAttribute('aria-label', spanish ? 'Proyecto anterior' : 'Previous project');
  if (nextBtn) nextBtn.setAttribute('aria-label', spanish ? 'Siguiente proyecto' : 'Next project');
  const track = rootEl.querySelector('.carousel-track');
  if (track) track.setAttribute('aria-label', spanish ? 'Diapositivas de proyectos' : 'Project slides');
  const markersNav = rootEl.querySelector('.carousel-markers');
  if (markersNav) markersNav.setAttribute('aria-label', spanish ? 'Elegir un proyecto' : 'Choose a project');
  const statusEl = rootEl.querySelector('[role="status"]');
  if (statusEl && statusEl.textContent) statusEl.textContent = '';

  const slides = track ? Array.from(track.children) : [];
  const total = slides.length;
  const markers = markersNav ? Array.from(markersNav.children) : [];
  slides.forEach((slide, idx) => {
    slide.setAttribute('aria-roledescription', spanish ? 'diapositiva' : 'slide');
    slide.setAttribute('aria-label', `${idx + 1} ${spanish ? 'de' : 'of'} ${total}`);
    const title = slide.querySelector('h3')?.textContent?.trim() || (spanish ? `Proyecto ${idx + 1}` : `Project ${idx + 1}`);
    slide.dataset.markerName = title;
    if (markers[idx]) {
      markers[idx].setAttribute('aria-label', title);
    }
  });
}

export function initCarousel(rootEl) {
  if (!rootEl || typeof document === 'undefined') return null;

  CAROUSEL_CLEANUPS.get(rootEl)?.();

  const track = rootEl.querySelector('.carousel-track');
  const markersNav = rootEl.querySelector('.carousel-markers');
  const statusEl = rootEl.querySelector('[role="status"]');
  const prevBtn = rootEl.querySelector('[data-direction="previous"]');
  const nextBtn = rootEl.querySelector('[data-direction="next"]');
  if (!track || !markersNav) return null;

  const slides = Array.from(track.children);
  const total = slides.length;
  if (total === 0) return null;

  if (typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && !CSS.supports('order: sibling-count()')) {
    track.style.setProperty('--children-count', String(total));
  }

  const reducedMotion =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : { matches: false };
  const scrollBehavior = () => (reducedMotion.matches ? 'auto' : 'smooth');

  const scheduleFrame =
    typeof requestAnimationFrame === 'function'
      ? requestAnimationFrame
      : (cb) => setTimeout(cb, 0);
  const cancelFrame =
    typeof cancelAnimationFrame === 'function'
      ? cancelAnimationFrame
      : (id) => clearTimeout(id);

  markersNav.innerHTML = '';
  const markers = slides.map((slide, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'carousel-marker';
    btn.dataset.slideIndex = String(idx);
    const title = slide.dataset.markerName || slide.querySelector('h3')?.textContent?.trim() || `Project ${idx + 1}`;
    btn.setAttribute('aria-label', title);
    markersNav.appendChild(btn);
    return btn;
  });

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const fallbackRemovers = [];
  const addListener = (target, type, handler, options) => {
    if (!target) return;
    if (controller) {
      target.addEventListener(type, handler, { ...(options || {}), signal: controller.signal });
      return;
    }
    target.addEventListener(type, handler, options);
    fallbackRemovers.push(() => target.removeEventListener(type, handler, options));
  };

  let activeMarkerIndex = -1;
  let lastSettledIndex = 0;
  let pendingTarget = null;
  let ignoreSettleAtScrollLeft = null;
  let abortedScrollEndCount = 0;
  let queuedDirection = 0;
  let rafId = 0;
  let debounceTimer = 0;
  let unlockRaf1 = 0;
  let unlockRaf2 = 0;

  const cancelOverflowUnlock = () => {
    if (unlockRaf1) {
      cancelFrame(unlockRaf1);
      unlockRaf1 = 0;
    }
    if (unlockRaf2) {
      cancelFrame(unlockRaf2);
      unlockRaf2 = 0;
    }
  };

  const getVisualOrder = () =>
    slides
      .map((el, domIndex) => ({ el, domIndex, left: el.getBoundingClientRect().left }))
      .sort((a, b) => a.left - b.left);

  const getCenterOffset = (slideEl) => {
    const trackRect = track.getBoundingClientRect();
    const slideRect = slideEl.getBoundingClientRect();
    return slideRect.left - trackRect.left - (trackRect.width - slideRect.width) / 2;
  };

  const getNearestDomIndex = () => {
    const trackCenter = track.getBoundingClientRect().left + track.clientWidth / 2;
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < slides.length; i++) {
      const r = slides[i].getBoundingClientRect();
      const dist = Math.abs(r.left + r.width / 2 - trackCenter);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    return bestIdx;
  };

  const setActiveMarker = (domIndex) => {
    if (domIndex === activeMarkerIndex) return;
    activeMarkerIndex = domIndex;
    for (let i = 0; i < markers.length; i++) {
      if (i === domIndex) markers[i].setAttribute('aria-current', 'true');
      else markers[i].removeAttribute('aria-current');
    }
  };

  const applyParkedCurrent = (nextCurrent, anchorSlide, { skipOverflowLock = false } = {}) => {
    const prevValue = track.style.getPropertyValue('--current');
    const nextValue = nextCurrent === null ? '' : String(nextCurrent);
    if (prevValue === nextValue) return;

    cancelOverflowUnlock();

    const beforeLeft = anchorSlide.getBoundingClientRect().left;
    const prevSnap = track.style.scrollSnapType;
    const prevBehavior = track.style.scrollBehavior;

    track.style.scrollSnapType = 'none';
    track.style.scrollBehavior = 'auto';
    track.style.overflowX = skipOverflowLock ? '' : 'hidden';

    if (nextCurrent === null) track.style.removeProperty('--current');
    else track.style.setProperty('--current', nextValue);

    const delta = anchorSlide.getBoundingClientRect().left - beforeLeft;
    if (Math.abs(delta) > 0.5) {
      ignoreSettleAtScrollLeft = Math.round(track.scrollLeft);
      track.scrollLeft += delta;
    }

    track.style.scrollBehavior = prevBehavior;
    track.style.scrollSnapType = prevSnap;

    if (!skipOverflowLock) {
      unlockRaf1 = scheduleFrame(() => {
        unlockRaf1 = 0;
        unlockRaf2 = scheduleFrame(() => {
          unlockRaf2 = 0;
          track.style.overflowX = '';
        });
      });
    }
  };

  const announceSlide = (domIndex) => {
    if (isLiveRegionBlocked(statusEl)) return;
    const title = slides[domIndex]?.dataset.markerName || slides[domIndex]?.querySelector('h3')?.textContent?.trim() || '';
    const spanish = typeof document !== 'undefined' && document.documentElement?.lang === 'es';
    statusEl.textContent = formatCarouselStatus(domIndex, total, title, spanish);
  };

  const syncBoundaryButtons = (domIndex) => {
    if (total >= 3) return;
    const disablePrev = domIndex <= 0;
    const disableNext = domIndex >= total - 1;
    const activeEl = typeof document !== 'undefined' ? document.activeElement : null;
    if (prevBtn && !disablePrev) prevBtn.disabled = false;
    if (nextBtn && !disableNext) nextBtn.disabled = false;
    if (prevBtn && disablePrev && activeEl === prevBtn) {
      if (nextBtn && !disableNext) nextBtn.focus?.();
      else track.focus?.();
    }
    if (nextBtn && disableNext && activeEl === nextBtn) {
      if (prevBtn && !disablePrev) prevBtn.focus?.();
      else track.focus?.();
    }
    if (prevBtn) prevBtn.disabled = disablePrev;
    if (nextBtn) nextBtn.disabled = disableNext;
  };

  const scrollToSlide = (targetDomIndex, { fromMarker = false } = {}) => {
    const targetSlide = slides[targetDomIndex];
    if (!targetSlide) return;

    const currentDom = getNearestDomIndex();
    if (fromMarker && total >= 3 && targetDomIndex !== currentDom) {
      applyParkedCurrent(null, slides[currentDom], { skipOverflowLock: true });
    }

    const replacingInFlight = pendingTarget !== null;
    pendingTarget = targetDomIndex;
    setActiveMarker(targetDomIndex);

    const delta = getCenterOffset(targetSlide);
    if (Math.abs(delta) < 1) {
      pendingTarget = null;
      abortedScrollEndCount = 0;
      ignoreSettleAtScrollLeft = null;
      handleSettle(false);
      return;
    }

    if (replacingInFlight) {
      abortedScrollEndCount += 1;
    }
    ignoreSettleAtScrollLeft = Math.round(track.scrollLeft);
    track.scrollBy({ left: delta, behavior: scrollBehavior() });
  };

  const stepByDirection = (direction) => {
    if (total === 0) return;
    if (total >= 3 && track.style.getPropertyValue('--current') === '') {
      queuedDirection = direction;
      return;
    }
    const baseDom = pendingTarget !== null ? pendingTarget : getNearestDomIndex();
    const visual = getVisualOrder();
    const visualPos = visual.findIndex((item) => item.domIndex === baseDom);
    if (visualPos === -1) return;
    if (total < 3) {
      const nextVisualPos = visualPos + direction;
      if (nextVisualPos < 0 || nextVisualPos >= visual.length) return;
      scrollToSlide(visual[nextVisualPos].domIndex);
      return;
    }
    const nextVisualPos = (visualPos + direction + visual.length) % visual.length;
    scrollToSlide(visual[nextVisualPos].domIndex);
  };

  const handleSettle = (shouldAnnounce = true) => {
    const settledDom = getNearestDomIndex();
    if (
      pendingTarget !== null &&
      ignoreSettleAtScrollLeft !== null &&
      Math.round(track.scrollLeft) === ignoreSettleAtScrollLeft
    ) {
      if (abortedScrollEndCount > 0) abortedScrollEndCount -= 1;
      return;
    }
    if (pendingTarget !== null && abortedScrollEndCount > 0 && settledDom !== pendingTarget) {
      abortedScrollEndCount -= 1;
      return;
    }
    ignoreSettleAtScrollLeft = null;
    abortedScrollEndCount = 0;

    pendingTarget = null;
    setActiveMarker(settledDom);

    if (total >= 3) {
      const skipLock = queuedDirection !== 0;
      applyParkedCurrent(settledDom, slides[settledDom], { skipOverflowLock: skipLock });
    }
    syncBoundaryButtons(settledDom);

    if (shouldAnnounce && settledDom !== lastSettledIndex) {
      announceSlide(settledDom);
    }
    lastSettledIndex = settledDom;

    if (queuedDirection !== 0) {
      const dir = queuedDirection;
      queuedDirection = 0;
      stepByDirection(dir);
    }
  };

  const cancelPendingScroll = () => {
    pendingTarget = null;
    ignoreSettleAtScrollLeft = null;
    abortedScrollEndCount = 0;
    queuedDirection = 0;
  };
  addListener(track, 'pointerdown', cancelPendingScroll, { passive: true });
  addListener(track, 'wheel', cancelPendingScroll, { passive: true });

  addListener(
    track,
    'scroll',
    () => {
      if (pendingTarget !== null || rafId) return;
      rafId = scheduleFrame(() => {
        rafId = 0;
        if (pendingTarget !== null) return;
        setActiveMarker(getNearestDomIndex());
      });
    },
    { passive: true }
  );

  const hasScrollEnd = typeof window !== 'undefined' && 'onscrollend' in window;
  if (hasScrollEnd) {
    addListener(track, 'scrollend', () => handleSettle(true), { passive: true });
  } else {
    addListener(
      track,
      'scroll',
      () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
          debounceTimer = 0;
          handleSettle(true);
        }, 120);
      },
      { passive: true }
    );
  }

  // Keep the page's own keys available when a link inside a project has focus.
  addListener(track, 'keydown', (event) => {
    if (event.target !== track || event.defaultPrevented || event.altKey ||
        event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'Home' || event.key === 'End') {
      queuedDirection = 0;
      scrollToSlide(event.key === 'Home' ? 0 : total - 1, { fromMarker: true });
    } else {
      const isRtl = typeof getComputedStyle === 'function' && getComputedStyle(track)?.direction === 'rtl';
      const dir = event.key === 'ArrowLeft' ? (isRtl ? 1 : -1) : (isRtl ? -1 : 1);
      stepByDirection(dir);
    }
  });

  addListener(prevBtn, 'click', () => stepByDirection(-1));
  addListener(nextBtn, 'click', () => stepByDirection(1));

  addListener(markersNav, 'click', (e) => {
    const btn = e.target.closest('button[data-slide-index]');
    if (!btn) return;
    const targetIdx = Number(btn.dataset.slideIndex);
    if (!Number.isInteger(targetIdx) || targetIdx < 0 || targetIdx >= total) return;
    queuedDirection = 0;
    scrollToSlide(targetIdx, { fromMarker: true });
  });

  const hashId =
    typeof location !== 'undefined' && typeof location.hash === 'string'
      ? location.hash.slice(1)
      : '';
  const hashIndex = hashId ? slides.findIndex((slide) => slide.id === hashId) : -1;
  const hasGeometry =
    typeof track.getBoundingClientRect === 'function' &&
    slides.every((slide) => typeof slide.getBoundingClientRect === 'function');
  const initialIndex = hashIndex >= 0 ? hashIndex : hasGeometry ? getNearestDomIndex() : 0;
  if (hashIndex >= 0 && hasGeometry) {
    const delta = getCenterOffset(slides[initialIndex]);
    if (Math.abs(delta) >= 1) {
      track.scrollLeft += delta;
    }
  }
  if (total >= 3) {
    applyParkedCurrent(initialIndex, slides[initialIndex], { skipOverflowLock: true });
  }
  setActiveMarker(initialIndex);
  syncBoundaryButtons(initialIndex);
  lastSettledIndex = initialIndex;

  const syncToHash = (hash, { moveFocus = false } = {}) => {
    const cleanId = typeof hash === 'string' ? hash.replace(/^#/, '').trim() : '';
    if (!cleanId) return false;
    const targetIdx = slides.findIndex((slide) => slide.id === cleanId);
    if (targetIdx < 0) return false;
    queuedDirection = 0;
    if (moveFocus) {
      rootEl.scrollIntoView?.();
      track.focus?.();
    }
    if (!hasGeometry) {
      setActiveMarker(targetIdx);
      lastSettledIndex = targetIdx;
      syncBoundaryButtons(targetIdx);
      return true;
    }
    scrollToSlide(targetIdx, { fromMarker: true });
    return true;
  };

  const destroy = () => {
    controller?.abort();
    while (fallbackRemovers.length) {
      fallbackRemovers.pop()();
    }
    if (rafId) {
      cancelFrame(rafId);
      rafId = 0;
    }
    if (debounceTimer) {
      clearTimeout(debounceTimer);
      debounceTimer = 0;
    }
    cancelOverflowUnlock();
    track.style.overflowX = '';
    if (CAROUSEL_CLEANUPS.get(rootEl) === destroy) {
      CAROUSEL_CLEANUPS.delete(rootEl);
    }
  };

  CAROUSEL_CLEANUPS.set(rootEl, destroy);
  return { destroy, syncToHash };
}
