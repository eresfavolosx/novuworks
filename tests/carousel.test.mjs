import { afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { formatCarouselStatus, initCarousel, updateCarouselLocale } from '../src/carousel.js';

const savedGlobals = new Map();

function setGlobal(key, value) {
  if (!savedGlobals.has(key)) {
    savedGlobals.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
  }
  if (value === undefined) {
    delete globalThis[key];
  } else {
    Object.defineProperty(globalThis, key, {
      configurable: true,
      writable: true,
      value,
    });
  }
}

function restoreGlobals() {
  for (const [key, descriptor] of savedGlobals.entries()) {
    if (descriptor) {
      Object.defineProperty(globalThis, key, descriptor);
    } else {
      delete globalThis[key];
    }
  }
  savedGlobals.clear();
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function createMockElement(tagName, { attrs = {}, text = '' } = {}) {
  const listeners = new Map();
  const attrMap = new Map(Object.entries(attrs));
  const styleMap = new Map();
  const children = [];

  const el = {
    tagName: tagName.toUpperCase(),
    children,
    parentElement: null,
    dataset: {},
    textContent: text,
    title: '',
    type: '',
    className: '',
    clientWidth: 600,
    scrollLeft: 0,
    scrollByCalls: [],
    style: {
      setProperty(k, v) {
        styleMap.set(k, String(v));
      },
      getPropertyValue(k) {
        return styleMap.get(k) || '';
      },
      removeProperty(k) {
        styleMap.delete(k);
      },
      get scrollSnapType() {
        return styleMap.get('scrollSnapType') || '';
      },
      set scrollSnapType(v) {
        styleMap.set('scrollSnapType', v || '');
      },
      get scrollBehavior() {
        return styleMap.get('scrollBehavior') || '';
      },
      set scrollBehavior(v) {
        styleMap.set('scrollBehavior', v || '');
      },
      get overflowX() {
        return styleMap.get('overflowX') || '';
      },
      set overflowX(v) {
        styleMap.set('overflowX', v || '');
      },
    },
    set innerHTML(val) {
      if (val === '') children.length = 0;
    },
    get innerHTML() {
      return '';
    },
    appendChild(child) {
      child.parentElement = el;
      children.push(child);
      return child;
    },
    setAttribute(k, v) {
      attrMap.set(k, String(v));
    },
    getAttribute(k) {
      return attrMap.has(k) ? attrMap.get(k) : null;
    },
    removeAttribute(k) {
      attrMap.delete(k);
    },
    hasAttribute(k) {
      return attrMap.has(k);
    },
    addEventListener(type, fn, options = {}) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      const entry = { fn, options };
      listeners.get(type).add(entry);
      if (options?.signal) {
        options.signal.addEventListener(
          'abort',
          () => listeners.get(type)?.delete(entry),
          { once: true }
        );
      }
    },
    removeEventListener(type, fn) {
      const set = listeners.get(type);
      if (!set) return;
      for (const entry of set) {
        if (entry.fn === fn) set.delete(entry);
      }
    },
    dispatch(type, event = {}) {
      const fullEvent = {
        type,
        target: el,
        defaultPrevented: false,
        preventDefault() {
          this.defaultPrevented = true;
        },
        ...event,
      };
      for (const entry of [...(listeners.get(type) ?? [])]) {
        entry.fn(fullEvent);
      }
      return fullEvent;
    },
    listenerCount(type) {
      return (listeners.get(type) ?? new Set()).size;
    },
    closest(selector) {
      if (selector === 'button[data-slide-index]') {
        return el.tagName === 'BUTTON' && el.dataset.slideIndex !== undefined ? el : null;
      }
      return null;
    },
    querySelector(selector) {
      if (selector === '.carousel-track') return findBy((n) => n.className.split(/\s+/).includes('carousel-track'));
      if (selector === '.carousel-markers') return findBy((n) => n.className.split(/\s+/).includes('carousel-markers'));
      if (selector === '[role="status"]') return findBy((n) => n.getAttribute('role') === 'status');
      if (selector === '[data-direction="previous"]') return findBy((n) => n.getAttribute('data-direction') === 'previous');
      if (selector === '[data-direction="next"]') return findBy((n) => n.getAttribute('data-direction') === 'next');
      if (selector === 'h3') return findBy((n) => n.tagName === 'H3');
      return null;
    },
  };

  function findBy(pred, node = el) {
    for (const child of node.children) {
      if (pred(child)) return child;
      const nested = findBy(pred, child);
      if (nested) return nested;
    }
    return null;
  }

  return el;
}

function createCarouselFixture({
  titles = ['Eventiu', 'AI Workflows', 'edX Telemetry', 'JobHelper', 'Gasify'],
  ids = [],
  lang = 'en',
  reducedMotion = false,
  supportsScrollEnd = true,
  supportsSiblingCount = true,
  direction = 'ltr',
} = {}) {
  const slideWidth = 600;
  const gap = 20;
  const step = slideWidth + gap;

  const root = createMockElement('div', { attrs: { id: 'project-carousel' } });
  const prevBtn = createMockElement('button', { attrs: { 'data-direction': 'previous' } });
  const nextBtn = createMockElement('button', { attrs: { 'data-direction': 'next' } });
  const track = createMockElement('div');
  track.className = 'carousel-track';
  const status = createMockElement('p', { attrs: { role: 'status', 'aria-live': 'polite' } });
  const markersNav = createMockElement('nav');
  markersNav.className = 'carousel-markers';

  root.appendChild(prevBtn);
  root.appendChild(nextBtn);
  root.appendChild(track);
  root.appendChild(status);
  root.appendChild(markersNav);

  const slides = titles.map((title, idx) => {
    const slide = createMockElement('article', { attrs: { role: 'group' } });
    if (ids[idx]) slide.id = ids[idx];
    const h3 = createMockElement('h3', { text: title });
    slide.appendChild(h3);
    track.appendChild(slide);
    return slide;
  });

  // Order slots matching CSS :first-child / :last-child parking logic
  const getVisualSlides = () => {
    const curVal = track.style.getPropertyValue('--current');
    const current = curVal === '' ? NaN : Number(curVal);
    return slides
      .map((slide, domIndex) => {
        let order = 0;
        if (Number.isFinite(current) && slides.length >= 3) {
          if (domIndex === 0) {
            order = Math.max(0, Math.min(1, current - (slides.length - 3)));
          } else if (domIndex === slides.length - 1) {
            order = -Math.max(0, Math.min(1, 2 - current));
          }
        }
        return { slide, domIndex, order };
      })
      .sort((a, b) => a.order - b.order || a.domIndex - b.domIndex);
  };

  track.getBoundingClientRect = () => ({ left: 0, width: slideWidth });
  slides.forEach((slide) => {
    slide.getBoundingClientRect = () => {
      const visual = getVisualSlides();
      const slot = visual.findIndex((item) => item.slide === slide);
      const left = slot * step - track.scrollLeft;
      return { left, width: slideWidth };
    };
  });

  track.scrollBy = ({ left, behavior }) => {
    track.scrollByCalls.push({ left, behavior });
    track.scrollLeft += left;
  };

  const doc = {
    documentElement: { lang },
    createElement(tag) {
      return createMockElement(tag);
    },
  };

  const win = {
    matchMedia: () => ({ matches: reducedMotion }),
  };
  if (supportsScrollEnd) {
    win.onscrollend = null;
  }

  setGlobal('document', doc);
  setGlobal('window', win);
  setGlobal('CSS', { supports: () => supportsSiblingCount });
  setGlobal('getComputedStyle', () => ({ direction }));

  return { root, track, prevBtn, nextBtn, status, markersNav, slides, doc };
}

afterEach(() => {
  restoreGlobals();
});

describe('carousel module', () => {
  it('formats EN/ES live status strings cleanly', () => {
    assert.equal(formatCarouselStatus(0, 5, '  Eventiu  ', false), 'Project 1 of 5: Eventiu');
    assert.equal(formatCarouselStatus(2, 5, 'edX Telemetry', true), 'Proyecto 3 de 5: edX Telemetry');
    assert.equal(formatCarouselStatus(1, 3, '', false), 'Project 2 of 3');
  });

  it('guards against null targets and SSR environments without document', () => {
    setGlobal('document', undefined);
    assert.equal(initCarousel(null), null);
    const dummy = createMockElement('div');
    assert.equal(initCarousel(dummy), null);
    assert.doesNotThrow(() => updateCarouselLocale(null, true));
  });

  it('initializes markers, sibling-count fallback, and parked initial state without announcing on load', () => {
    const { root, track, status, markersNav } = createCarouselFixture({
      supportsSiblingCount: false,
    });
    const instance = initCarousel(root);
    assert.ok(instance && typeof instance.destroy === 'function');
    assert.equal(track.style.getPropertyValue('--children-count'), '5');
    assert.equal(track.style.getPropertyValue('--current'), '0');
    assert.equal(markersNav.children.length, 5);
    assert.equal(markersNav.children[0].getAttribute('aria-current'), 'true');
    assert.equal(markersNav.children.filter((b) => b.hasAttribute('aria-current')).length, 1);
    assert.equal(status.textContent, '');
    instance.destroy();
  });

  it('skips --children-count when sibling-count() is natively supported', () => {
    const { root, track } = createCarouselFixture({ supportsSiblingCount: true });
    const instance = initCarousel(root);
    assert.equal(track.style.getPropertyValue('--children-count'), '');
    instance.destroy();
  });

  it('wraps continuously via parked end slides and updates live status on scrollend', () => {
    const { root, track, prevBtn, nextBtn, status, markersNav } = createCarouselFixture({
      reducedMotion: true,
    });
    const instance = initCarousel(root);

    // At slide 0, slide 4 is parked before slide 0 (order -1), so previous wraps to slide 4
    prevBtn.dispatch('click');
    assert.equal(track.scrollByCalls.at(-1).behavior, 'auto');
    track.dispatch('scrollend');
    assert.equal(track.style.getPropertyValue('--current'), '4');
    assert.equal(markersNav.children[4].getAttribute('aria-current'), 'true');
    assert.equal(status.textContent, 'Project 5 of 5: Gasify');

    // From slide 4 (parked first slide after it), next wraps back to slide 0
    nextBtn.dispatch('click');
    track.dispatch('scrollend');
    assert.equal(track.style.getPropertyValue('--current'), '0');
    assert.equal(markersNav.children[0].getAttribute('aria-current'), 'true');
    assert.equal(status.textContent, 'Project 1 of 5: Eventiu');

    instance.destroy();
  });

  it('unparks for marker jumps to other slides and skips unparking when clicking the active marker', () => {
    const { root, track, status, markersNav } = createCarouselFixture({
      reducedMotion: false,
    });
    const instance = initCarousel(root);

    // Clicking active marker 0 is a no-op
    markersNav.dispatch('click', { target: markersNav.children[0] });
    assert.equal(track.scrollByCalls.length, 0);
    assert.equal(track.style.getPropertyValue('--current'), '0');
    assert.equal(status.textContent, '');

    // Clicking marker 3 unparks then re-parks to 3 upon scrollend
    markersNav.dispatch('click', { target: markersNav.children[3] });
    assert.equal(track.scrollByCalls.at(-1).behavior, 'smooth');
    assert.equal(markersNav.children[3].getAttribute('aria-current'), 'true');
    track.dispatch('scrollend');
    assert.equal(track.style.getPropertyValue('--current'), '3');
    assert.equal(status.textContent, 'Project 4 of 5: JobHelper');

    instance.destroy();
  });

  it('falls back to debounced scroll settling when scrollend is unsupported', async () => {
    const { root, track, nextBtn, status } = createCarouselFixture({
      supportsScrollEnd: false,
      reducedMotion: true,
    });
    const instance = initCarousel(root);

    nextBtn.dispatch('click');
    track.dispatch('scroll');
    await sleep(160);

    assert.equal(track.style.getPropertyValue('--current'), '1');
    assert.equal(status.textContent, 'Project 2 of 5: AI Workflows');
    instance.destroy();
  });

  it('mirrors keyboard arrows in RTL and leaves modified or child-target events unhandled', () => {
    const { root, track, slides, status } = createCarouselFixture({
      direction: 'rtl',
      reducedMotion: true,
    });
    const instance = initCarousel(root);

    // ArrowLeft advances +1 in RTL
    const rtlLeft = track.dispatch('keydown', { key: 'ArrowLeft' });
    assert.equal(rtlLeft.defaultPrevented, true);
    track.dispatch('scrollend');
    assert.equal(track.style.getPropertyValue('--current'), '1');
    assert.equal(status.textContent, 'Project 2 of 5: AI Workflows');

    // ArrowRight goes -1 in RTL back to 0
    const rtlRight = track.dispatch('keydown', { key: 'ArrowRight' });
    assert.equal(rtlRight.defaultPrevented, true);
    track.dispatch('scrollend');
    assert.equal(track.style.getPropertyValue('--current'), '0');

    // Modified key or nested child target must not intercept
    const modified = track.dispatch('keydown', { key: 'ArrowLeft', ctrlKey: true });
    assert.equal(modified.defaultPrevented, false);
    const nested = track.dispatch('keydown', { key: 'ArrowLeft', target: slides[0] });
    assert.equal(nested.defaultPrevented, false);

    instance.destroy();
  });

  it('updates localized ARIA labels and clears stale status text on updateCarouselLocale', () => {
    const { root, track, prevBtn, nextBtn, status, markersNav, slides } = createCarouselFixture();
    const instance = initCarousel(root);
    nextBtn.dispatch('click');
    track.dispatch('scrollend');
    assert.match(status.textContent, /^Project 2 of 5/);

    updateCarouselLocale(root, true);
    assert.equal(root.getAttribute('aria-roledescription'), 'carrusel');
    assert.equal(prevBtn.getAttribute('aria-label'), 'Proyecto anterior');
    assert.equal(nextBtn.getAttribute('aria-label'), 'Siguiente proyecto');
    assert.equal(track.getAttribute('aria-label'), 'Diapositivas de proyectos');
    assert.equal(markersNav.getAttribute('aria-label'), 'Elegir un proyecto');
    assert.equal(slides[0].getAttribute('aria-roledescription'), 'diapositiva');
    assert.equal(slides[0].getAttribute('aria-label'), '1 de 5');
    assert.equal(status.textContent, '');

    instance.destroy();
  });

  it('is idempotent across repeated initCarousel calls and aborts listeners on destroy()', () => {
    const { root, track, nextBtn } = createCarouselFixture({ reducedMotion: true });
    initCarousel(root);
    const second = initCarousel(root);

    assert.equal(nextBtn.listenerCount('click'), 1);
    assert.equal(track.listenerCount('keydown'), 1);

    nextBtn.dispatch('click');
    assert.equal(track.scrollByCalls.length, 1);

    second.destroy();
    assert.equal(nextBtn.listenerCount('click'), 0);
    assert.equal(track.listenerCount('keydown'), 0);
    assert.equal(track.style.overflowX, '');

    nextBtn.dispatch('click');
    assert.equal(track.scrollByCalls.length, 1);
  });

  it('exposes localized marker aria-labels without setting mouse-only title tooltips', () => {
    const { root, markersNav } = createCarouselFixture();
    const instance = initCarousel(root);

    for (const marker of markersNav.children) {
      assert.ok(marker.getAttribute('aria-label'));
      assert.equal(marker.title, '');
    }

    updateCarouselLocale(root, true);
    for (const marker of markersNav.children) {
      assert.ok(marker.getAttribute('aria-label'));
      assert.equal(marker.title, '');
    }

    instance.destroy();
  });

  it('cancels a queued prev/next direction when a marker is clicked during an unparked trip', () => {
    const { root, track, nextBtn, status, markersNav } = createCarouselFixture({
      reducedMotion: true,
    });
    const instance = initCarousel(root);

    // Start marker jump to slide 3 (unparks track: --current === '')
    markersNav.dispatch('click', { target: markersNav.children[3] });
    assert.equal(track.style.getPropertyValue('--current'), '');

    // Queue a next click while unparked, then override with marker 4 before scrollend
    nextBtn.dispatch('click');
    markersNav.dispatch('click', { target: markersNav.children[4] });
    track.dispatch('scrollend');

    assert.equal(track.style.getPropertyValue('--current'), '4');
    assert.equal(markersNav.children[4].getAttribute('aria-current'), 'true');
    assert.equal(status.textContent, 'Project 5 of 5: Gasify');

    instance.destroy();
  });

  it('syncs initial slide from matching location hash or restored scrollLeft silently', () => {
    const ids = ['eventiu', 'ai-workflows', 'edx-analytics', 'jobhelper', 'teslagas'];
    setGlobal('location', { hash: '#jobhelper' });
    const hashed = createCarouselFixture({ ids, reducedMotion: true });
    const hashedInstance = initCarousel(hashed.root);

    assert.equal(hashed.track.style.getPropertyValue('--current'), '3');
    assert.equal(hashed.markersNav.children[3].getAttribute('aria-current'), 'true');
    assert.equal(hashed.status.textContent, '');
    hashedInstance.destroy();

    setGlobal('location', { hash: '' });
    const restored = createCarouselFixture({ ids, reducedMotion: true });
    restored.track.scrollLeft = 2 * 620;
    const restoredInstance = initCarousel(restored.root);

    assert.equal(restored.track.style.getPropertyValue('--current'), '2');
    assert.equal(restored.markersNav.children[2].getAttribute('aria-current'), 'true');
    assert.equal(restored.status.textContent, '');
    restoredInstance.destroy();
  });

  it('ignores a stale scrollend from an interrupted rapid Next click until the replacement target settles', () => {
    const { root, track, nextBtn, status, markersNav } = createCarouselFixture({
      reducedMotion: true,
    });
    const instance = initCarousel(root);

    nextBtn.dispatch('click');
    nextBtn.dispatch('click');
    const targetScrollLeft = track.scrollLeft;

    // Simulate a stale scrollend arriving mid-flight near parked slide 4 (distinct from ignoreSettleAtScrollLeft)
    track.scrollLeft = 100;
    track.dispatch('scrollend');
    assert.equal(track.style.getPropertyValue('--current'), '0');
    assert.equal(markersNav.children[2].getAttribute('aria-current'), 'true');
    assert.equal(status.textContent, '');

    // Now the replacement scroll reaches slide 2 and settles cleanly
    track.scrollLeft = targetScrollLeft;
    track.dispatch('scrollend');
    assert.equal(track.style.getPropertyValue('--current'), '2');
    assert.equal(markersNav.children[2].getAttribute('aria-current'), 'true');
    assert.equal(status.textContent, 'Project 3 of 5: edX Telemetry');

    instance.destroy();
  });

  it('clears pendingTarget on manual pointerdown or wheel so live scroll marker updates resume', async () => {
    const { root, track, nextBtn, prevBtn, markersNav } = createCarouselFixture({
      reducedMotion: true,
    });
    const instance = initCarousel(root);

    // At --current=0, visual order is [slide 4, slide 0, slide 1, slide 2, slide 3]
    nextBtn.dispatch('click');
    track.dispatch('pointerdown');
    track.scrollLeft = 4 * 620;
    track.dispatch('scroll');
    await sleep(20);
    assert.equal(markersNav.children[3].getAttribute('aria-current'), 'true');

    prevBtn.dispatch('click');
    track.dispatch('wheel');
    track.scrollLeft = 0;
    track.dispatch('scroll');
    await sleep(20);
    assert.equal(markersNav.children[4].getAttribute('aria-current'), 'true');

    instance.destroy();
  });

  it('disables boundary buttons without wrapping on finite carousels and redirects focus when disabled', () => {
    const two = createCarouselFixture({
      titles: ['Eventiu', 'AI Workflows'],
      reducedMotion: true,
    });
    let prevFocusCalls = 0;
    let nextFocusCalls = 0;
    two.prevBtn.focus = () => { prevFocusCalls += 1; };
    two.nextBtn.focus = () => { nextFocusCalls += 1; };
    two.doc.activeElement = two.nextBtn;

    const twoInstance = initCarousel(two.root);
    assert.equal(two.prevBtn.disabled, true);
    assert.equal(two.nextBtn.disabled, false);

    two.nextBtn.dispatch('click');
    two.track.dispatch('scrollend');
    assert.equal(two.prevBtn.disabled, false);
    assert.equal(two.nextBtn.disabled, true);
    assert.equal(prevFocusCalls, 1);

    // Extra next click at boundary must not wrap
    two.nextBtn.dispatch('click');
    assert.equal(two.track.scrollByCalls.length, 1);

    two.doc.activeElement = two.prevBtn;
    two.prevBtn.dispatch('click');
    two.track.dispatch('scrollend');
    assert.equal(two.prevBtn.disabled, true);
    assert.equal(two.nextBtn.disabled, false);
    assert.equal(nextFocusCalls, 1);
    twoInstance.destroy();

    const one = createCarouselFixture({
      titles: ['Solo'],
      reducedMotion: true,
    });
    let trackFocusCalls = 0;
    one.track.focus = () => { trackFocusCalls += 1; };
    one.doc.activeElement = one.nextBtn;
    const oneInstance = initCarousel(one.root);
    assert.equal(one.prevBtn.disabled, true);
    assert.equal(one.nextBtn.disabled, true);
    assert.equal(trackFocusCalls, 1);
    oneInstance.destroy();
  });

  it('syncs to a matching slide via syncToHash() and ignores unknown or empty hashes', () => {
    const ids = ['eventiu', 'ai-workflows', 'edx-analytics', 'jobhelper', 'teslagas'];
    const { root, track, markersNav } = createCarouselFixture({ ids, reducedMotion: true });
    let scrollCalls = 0;
    let focusCalls = 0;
    const callOrder = [];
    root.scrollIntoView = () => {
      scrollCalls += 1;
      callOrder.push('scrollIntoView');
    };
    track.focus = (options) => {
      assert.equal(options, undefined);
      focusCalls += 1;
      callOrder.push('focus');
    };
    const origScrollBy = track.scrollBy.bind(track);
    track.scrollBy = (opts) => {
      callOrder.push('scrollBy');
      return origScrollBy(opts);
    };

    const instance = initCarousel(root);

    assert.equal(instance.syncToHash(''), false);
    assert.equal(instance.syncToHash('#does-not-exist'), false);
    assert.equal(instance.syncToHash('#teslagas'), true);
    assert.equal(scrollCalls, 0);
    assert.equal(focusCalls, 0);
    track.dispatch('scrollend');
    assert.equal(track.style.getPropertyValue('--current'), '4');
    assert.equal(markersNav.children[4].getAttribute('aria-current'), 'true');

    callOrder.length = 0;
    assert.equal(instance.syncToHash('#eventiu', { moveFocus: true }), true);
    assert.equal(scrollCalls, 1);
    assert.equal(focusCalls, 1);
    assert.deepEqual(callOrder, ['scrollIntoView', 'focus', 'scrollBy']);
    track.dispatch('scrollend');
    assert.equal(track.style.getPropertyValue('--current'), '0');
    assert.equal(markersNav.children[0].getAttribute('aria-current'), 'true');

    instance.destroy();
  });

  it('suppresses live status announcements while inert or behind an open modal while still settling state', (t) => {
    const ids = ['eventiu', 'ai-workflows', 'edx-analytics', 'jobhelper', 'teslagas'];
    const { root, track, nextBtn, status, markersNav, doc } = createCarouselFixture({
      ids,
      reducedMotion: true,
    });

    let inertAncestor = null;
    status.closest = (selector) => (selector === '[inert]' ? inertAncestor : null);
    const resumeDialog = { open: false, contains: () => false };
    const otherDialog = { open: false, contains: () => false };
    doc.getElementById = (id) => (id === 'resume-dialog' ? resumeDialog : null);
    doc.querySelector = (selector) => (selector === 'dialog[open]' && otherDialog.open ? otherDialog : null);

    const instance = initCarousel(root);

    // 1. Blocked by [inert] ancestor on scrollend
    inertAncestor = {};
    nextBtn.dispatch('click');
    track.dispatch('scrollend');
    assert.equal(track.style.getPropertyValue('--current'), '1');
    assert.equal(markersNav.children[1].getAttribute('aria-current'), 'true');
    assert.equal(status.textContent, '');

    // 2. Blocked by open #resume-dialog on scrollend
    inertAncestor = null;
    resumeDialog.open = true;
    nextBtn.dispatch('click');
    track.dispatch('scrollend');
    assert.equal(track.style.getPropertyValue('--current'), '2');
    assert.equal(markersNav.children[2].getAttribute('aria-current'), 'true');
    assert.equal(status.textContent, '');

    // 3. Blocked by another open dialog on scrollend
    resumeDialog.open = false;
    otherDialog.open = true;
    nextBtn.dispatch('click');
    track.dispatch('scrollend');
    assert.equal(track.style.getPropertyValue('--current'), '3');
    assert.equal(markersNav.children[3].getAttribute('aria-current'), 'true');
    assert.equal(status.textContent, '');

    // 4. Resumes announcing once modal/inert states clear
    otherDialog.open = false;
    nextBtn.dispatch('click');
    track.dispatch('scrollend');
    assert.equal(track.style.getPropertyValue('--current'), '4');
    assert.equal(markersNav.children[4].getAttribute('aria-current'), 'true');
    assert.equal(status.textContent, 'Project 5 of 5: Gasify');

    instance.destroy();

    // 5. Debounced settle path (without scrollend) also respects modal suppression
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const debounced = createCarouselFixture({
      ids,
      reducedMotion: true,
      supportsScrollEnd: false,
    });
    const debouncedDialog = { open: true, contains: () => false };
    debounced.doc.getElementById = (id) => (id === 'resume-dialog' ? debouncedDialog : null);
    debounced.doc.querySelector = () => null;

    const debouncedInstance = initCarousel(debounced.root);
    debounced.nextBtn.dispatch('click');
    debounced.track.dispatch('scroll');
    t.mock.timers.tick(200);
    assert.equal(debounced.track.style.getPropertyValue('--current'), '1');
    assert.equal(debounced.markersNav.children[1].getAttribute('aria-current'), 'true');
    assert.equal(debounced.status.textContent, '');

    debouncedDialog.open = false;
    debounced.nextBtn.dispatch('click');
    debounced.track.dispatch('scroll');
    t.mock.timers.tick(200);
    assert.equal(debounced.track.style.getPropertyValue('--current'), '2');
    assert.equal(debounced.status.textContent, 'Project 3 of 5: edX Telemetry');

    debouncedInstance.destroy();
  });

  it('skips redundant empty-string status writes in updateCarouselLocale while still clearing stale text', () => {
    const { root, nextBtn, track, status, doc } = createCarouselFixture({ reducedMotion: true });
    let statusValue = '';
    let statusWrites = 0;
    Object.defineProperty(status, 'textContent', {
      configurable: true,
      get() {
        return statusValue;
      },
      set(val) {
        statusWrites += 1;
        statusValue = val;
      },
    });

    const instance = initCarousel(root);
    doc.documentElement.lang = 'es';
    updateCarouselLocale(root, true);
    assert.equal(statusValue, '');
    assert.equal(statusWrites, 0);

    nextBtn.dispatch('click');
    track.dispatch('scrollend');
    assert.equal(statusWrites, 1);
    assert.match(statusValue, /^Proyecto 2 de 5/);

    doc.documentElement.lang = 'en';
    updateCarouselLocale(root, false);
    assert.equal(statusWrites, 2);
    assert.equal(statusValue, '');

    instance.destroy();
  });
});
