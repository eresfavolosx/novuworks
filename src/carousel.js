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
      markers[idx].title = title;
    }
  });
}

export function initCarousel(rootEl) {
  if (!rootEl) return;
  const track = rootEl.querySelector('.carousel-track');
  const markersNav = rootEl.querySelector('.carousel-markers');
  const statusEl = rootEl.querySelector('[role="status"]');
  const prevBtn = rootEl.querySelector('[data-direction="previous"]');
  const nextBtn = rootEl.querySelector('[data-direction="next"]');
  if (!track || !markersNav) return;

  const slides = Array.from(track.children);
  const total = slides.length;
  if (total === 0) return;

  if (typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && !CSS.supports('order: sibling-count()')) {
    track.style.setProperty('--children-count', String(total));
  }

  const reducedMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const scrollBehavior = () => (reducedMotion.matches ? 'auto' : 'smooth');

  markersNav.innerHTML = '';
  const markers = slides.map((slide, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'carousel-marker';
    btn.dataset.slideIndex = String(idx);
    const title = slide.dataset.markerName || slide.querySelector('h3')?.textContent?.trim() || `Project ${idx + 1}`;
    btn.setAttribute('aria-label', title);
    btn.title = title;
    if (idx === 0) btn.setAttribute('aria-current', 'true');
    markersNav.appendChild(btn);
    return btn;
  });

  let lastSettledIndex = 0;
  let pendingTarget = null;
  let ignoreSettleAtScrollLeft = null;
  let queuedDirection = 0;
  let rafId = 0;
  let debounceTimer = 0;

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
    for (let i = 0; i < markers.length; i++) {
      if (i === domIndex) markers[i].setAttribute('aria-current', 'true');
      else markers[i].removeAttribute('aria-current');
    }
  };

  const applyParkedCurrent = (nextCurrent, anchorSlide, { skipOverflowLock = false } = {}) => {
    const prevValue = track.style.getPropertyValue('--current');
    const nextValue = nextCurrent === null ? '' : String(nextCurrent);
    if (prevValue === nextValue) return;

    const beforeLeft = anchorSlide.getBoundingClientRect().left;
    const prevSnap = track.style.scrollSnapType;
    const prevBehavior = track.style.scrollBehavior;

    track.style.scrollSnapType = 'none';
    track.style.scrollBehavior = 'auto';
    if (!skipOverflowLock) track.style.overflowX = 'hidden';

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
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          track.style.overflowX = '';
        });
      });
    }
  };

  const announceSlide = (domIndex) => {
    if (!statusEl) return;
    const title = slides[domIndex]?.dataset.markerName || slides[domIndex]?.querySelector('h3')?.textContent?.trim() || '';
    const spanish = document.documentElement.lang === 'es';
    statusEl.textContent = spanish
      ? `Proyecto ${domIndex + 1} de ${total}${title ? `: ${title}` : ''}`
      : `Project ${domIndex + 1} of ${total}${title ? `: ${title}` : ''}`;
  };

  const scrollToSlide = (targetDomIndex, { fromMarker = false } = {}) => {
    const targetSlide = slides[targetDomIndex];
    if (!targetSlide) return;

    if (fromMarker && total >= 3) {
      const currentDom = getNearestDomIndex();
      applyParkedCurrent(null, slides[currentDom], { skipOverflowLock: true });
    }

    pendingTarget = targetDomIndex;
    setActiveMarker(targetDomIndex);

    const delta = getCenterOffset(targetSlide);
    if (Math.abs(delta) < 1) {
      pendingTarget = null;
      handleSettle(false);
      return;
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
    const nextVisualPos = (visualPos + direction + visual.length) % visual.length;
    scrollToSlide(visual[nextVisualPos].domIndex);
  };

  const handleSettle = (shouldAnnounce = true) => {
    if (ignoreSettleAtScrollLeft !== null && Math.round(track.scrollLeft) === ignoreSettleAtScrollLeft && pendingTarget !== null) {
      return;
    }
    ignoreSettleAtScrollLeft = null;

    const settledDom = getNearestDomIndex();
    pendingTarget = null;
    setActiveMarker(settledDom);

    if (total >= 3) {
      const skipLock = queuedDirection !== 0;
      applyParkedCurrent(settledDom, slides[settledDom], { skipOverflowLock: skipLock });
    }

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

  track.addEventListener('scroll', () => {
    if (pendingTarget !== null || rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = 0;
      if (pendingTarget !== null) return;
      setActiveMarker(getNearestDomIndex());
    });
  }, { passive: true });

  if ('onscrollend' in window) {
    track.addEventListener('scrollend', () => handleSettle(true), { passive: true });
  } else {
    track.addEventListener('scroll', () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => handleSettle(true), 120);
    }, { passive: true });
  }

  // Keep the page's own keys available when a link inside a project has focus.
  track.addEventListener('keydown', (event) => {
    if (event.target !== track || event.defaultPrevented || event.altKey ||
        event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'Home' || event.key === 'End') {
      queuedDirection = 0;
      scrollToSlide(event.key === 'Home' ? 0 : total - 1, { fromMarker: true });
    } else {
      stepByDirection(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });

  prevBtn?.addEventListener('click', () => stepByDirection(-1));
  nextBtn?.addEventListener('click', () => stepByDirection(1));

  markersNav.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-slide-index]');
    if (!btn) return;
    const targetIdx = Number(btn.dataset.slideIndex);
    if (!Number.isInteger(targetIdx) || targetIdx < 0 || targetIdx >= total) return;
    scrollToSlide(targetIdx, { fromMarker: true });
  });

  if (total >= 3) {
    applyParkedCurrent(0, slides[0], { skipOverflowLock: true });
  }
  setActiveMarker(0);
}
