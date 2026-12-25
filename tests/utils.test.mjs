import { afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { bindDialogLightDismissFallback, copyTextToClipboard, isLiveRegionBlocked } from '../src/utils.js';

const savedDialogDesc = Object.getOwnPropertyDescriptor(globalThis, 'HTMLDialogElement');
const savedDocDesc = Object.getOwnPropertyDescriptor(globalThis, 'document');
const savedNavDesc = Object.getOwnPropertyDescriptor(globalThis, 'navigator');

function setGlobal(name, value) {
  if (value === undefined) {
    delete globalThis[name];
  } else {
    Object.defineProperty(globalThis, name, {
      configurable: true,
      writable: true,
      value,
    });
  }
}

function restoreGlobal(name, desc) {
  if (desc) {
    Object.defineProperty(globalThis, name, desc);
  } else {
    delete globalThis[name];
  }
}

function createMockDialog({ open = true, rect = { left: 100, right: 400, top: 80, bottom: 380 } } = {}) {
  const listeners = new Map();
  let closeCalls = 0;

  return {
    open,
    getBoundingClientRect() {
      return rect;
    },
    addEventListener(type, fn, options) {
      if (options?.signal?.aborted) return;
      if (!listeners.has(type)) listeners.set(type, []);
      const list = listeners.get(type);
      list.push(fn);
      options?.signal?.addEventListener(
        'abort',
        () => {
          const idx = list.indexOf(fn);
          if (idx >= 0) list.splice(idx, 1);
        },
        { once: true }
      );
    },
    removeEventListener(type, fn) {
      const list = listeners.get(type);
      if (!list) return;
      const idx = list.indexOf(fn);
      if (idx >= 0) list.splice(idx, 1);
    },
    dispatch(type, event = {}) {
      for (const fn of [...(listeners.get(type) ?? [])]) {
        fn(event);
      }
    },
    close() {
      closeCalls += 1;
      this.open = false;
    },
    get closeCalls() {
      return closeCalls;
    },
    listenerCount(type) {
      return (listeners.get(type) ?? []).length;
    },
    totalListeners() {
      let total = 0;
      for (const list of listeners.values()) total += list.length;
      return total;
    },
  };
}

afterEach(() => {
  restoreGlobal('HTMLDialogElement', savedDialogDesc);
  restoreGlobal('document', savedDocDesc);
  restoreGlobal('navigator', savedNavDesc);
});

describe('bindDialogLightDismissFallback lifecycle and pointer safety', () => {
  it('returns an idempotent cleanup that detaches listeners and allows re-binding', () => {
    setGlobal('HTMLDialogElement', class {});
    const dialog = createMockDialog();
    let firstDismiss = 0;
    let secondDismiss = 0;

    const cleanup1 = bindDialogLightDismissFallback(dialog, () => {
      firstDismiss += 1;
    });
    const cleanupAgain = bindDialogLightDismissFallback(dialog, () => {
      secondDismiss += 1;
    });

    assert.equal(cleanup1, cleanupAgain);
    assert.equal(dialog.totalListeners(), 3);

    cleanup1();
    cleanup1();
    assert.equal(dialog.totalListeners(), 0);

    dialog.dispatch('pointerdown', { clientX: 20, clientY: 20 });
    dialog.dispatch('pointerup', { clientX: 20, clientY: 20 });
    assert.equal(firstDismiss, 0);

    const cleanup2 = bindDialogLightDismissFallback(dialog, () => {
      secondDismiss += 1;
    });
    assert.equal(dialog.totalListeners(), 3);

    dialog.dispatch('pointerdown', { clientX: 20, clientY: 20 });
    dialog.dispatch('pointerup', { clientX: 20, clientY: 20 });
    assert.equal(firstDismiss, 0);
    assert.equal(secondDismiss, 1);

    cleanup2();
    assert.equal(dialog.totalListeners(), 0);
  });

  it('respects AbortSignal for teardown and skips binding when already aborted', () => {
    setGlobal('HTMLDialogElement', class {});
    const aborted = new AbortController();
    aborted.abort();
    const skippedDialog = createMockDialog();
    const noop = bindDialogLightDismissFallback(skippedDialog, null, { signal: aborted.signal });
    assert.equal(typeof noop, 'function');
    assert.equal(skippedDialog.totalListeners(), 0);

    const active = new AbortController();
    const dialog = createMockDialog();
    bindDialogLightDismissFallback(dialog, null, { signal: active.signal });
    assert.equal(dialog.totalListeners(), 3);

    active.abort();
    assert.equal(dialog.totalListeners(), 0);
  });

  it('ignores secondary mouse buttons, non-primary pointers, and mismatched pointerId sequences', () => {
    setGlobal('HTMLDialogElement', class {});
    const dialog = createMockDialog();
    const cleanup = bindDialogLightDismissFallback(dialog);

    // Secondary (right) button click
    dialog.dispatch('pointerdown', { clientX: 20, clientY: 20, button: 2, isPrimary: true, pointerId: 1 });
    dialog.dispatch('pointerup', { clientX: 20, clientY: 20, button: 2, isPrimary: true, pointerId: 1 });
    assert.equal(dialog.closeCalls, 0);

    // Auxiliary (middle) button click
    dialog.dispatch('pointerdown', { clientX: 20, clientY: 20, button: 1, isPrimary: true, pointerId: 2 });
    dialog.dispatch('pointerup', { clientX: 20, clientY: 20, button: 1, isPrimary: true, pointerId: 2 });
    assert.equal(dialog.closeCalls, 0);

    // Non-primary touch pointer
    dialog.dispatch('pointerdown', { clientX: 20, clientY: 20, button: 0, isPrimary: false, pointerId: 3 });
    dialog.dispatch('pointerup', { clientX: 20, clientY: 20, button: 0, isPrimary: false, pointerId: 3 });
    assert.equal(dialog.closeCalls, 0);

    // Mismatched pointerId between down and up
    dialog.dispatch('pointerdown', { clientX: 20, clientY: 20, button: 0, isPrimary: true, pointerId: 4 });
    dialog.dispatch('pointerup', { clientX: 20, clientY: 20, button: 0, isPrimary: true, pointerId: 5 });
    assert.equal(dialog.closeCalls, 0);

    // Matching primary pointer dismisses cleanly
    dialog.dispatch('pointerup', { clientX: 20, clientY: 20, button: 0, isPrimary: true, pointerId: 4 });
    assert.equal(dialog.closeCalls, 1);

    cleanup();
  });
});

describe('copyTextToClipboard', () => {
  it('uses navigator.clipboard.writeText when available', async () => {
    const writes = [];
    setGlobal('navigator', {
      clipboard: {
        async writeText(value) {
          writes.push(value);
        },
      },
    });
    assert.equal(await copyTextToClipboard('hello novu'), true);
    assert.deepEqual(writes, ['hello novu']);
  });

  it('falls back to a readonly textarea and restores focus when clipboard.writeText rejects', async () => {
    let focusRestored = false;
    let removed = false;
    let selected = false;
    let appended = null;
    const attrs = new Map();
    const textarea = {
      value: '',
      tabIndex: 0,
      style: {},
      setAttribute(k, v) {
        attrs.set(k, v);
      },
      select() {
        selected = true;
      },
      remove() {
        removed = true;
      },
    };
    const previousFocus = {
      focus(opts) {
        focusRestored = opts?.preventScroll === true;
      },
    };

    setGlobal('navigator', {
      clipboard: {
        async writeText() {
          throw new Error('denied');
        },
      },
    });
    setGlobal('document', {
      activeElement: previousFocus,
      body: {
        appendChild(node) {
          appended = node;
        },
      },
      createElement(tag) {
        assert.equal(tag, 'textarea');
        return textarea;
      },
      execCommand(cmd) {
        assert.equal(cmd, 'copy');
        return true;
      },
    });

    assert.equal(await copyTextToClipboard('fallback text'), true);
    assert.equal(appended, textarea);
    assert.equal(textarea.value, 'fallback text');
    assert.equal(attrs.get('readonly'), '');
    assert.equal(attrs.get('aria-hidden'), 'true');
    assert.equal(textarea.tabIndex, -1);
    assert.equal(selected, true);
    assert.equal(removed, true);
    assert.equal(focusRestored, true);
  });

  it('returns false safely for empty, non-string, or missing document.body inputs', async () => {
    setGlobal('navigator', { clipboard: undefined });
    setGlobal('document', undefined);

    assert.equal(await copyTextToClipboard(''), false);
    assert.equal(await copyTextToClipboard(null), false);
    assert.equal(await copyTextToClipboard(12345), false);
    assert.equal(await copyTextToClipboard('text'), false);

    setGlobal('document', { body: null });
    assert.equal(await copyTextToClipboard('text'), false);
  });
});

describe('isLiveRegionBlocked', () => {
  it('returns true for missing elements or elements inside an [inert] subtree', () => {
    setGlobal('document', {
      getElementById: () => null,
      querySelector: () => null,
    });

    assert.equal(isLiveRegionBlocked(null), true);
    assert.equal(isLiveRegionBlocked(undefined), true);

    const inertEl = { closest: (selector) => (selector === '[inert]' ? {} : null) };
    assert.equal(isLiveRegionBlocked(inertEl), true);

    const activeEl = { closest: () => null };
    assert.equal(isLiveRegionBlocked(activeEl), false);
  });

  it('blocks external live regions behind open #resume-dialog while allowing descendants', () => {
    const insideEl = { closest: () => null };
    const outsideEl = { closest: () => null };

    // Mock without .contains still treats external elements as blocked.
    const dialogNoContains = { open: true };
    setGlobal('document', {
      getElementById: (id) => (id === 'resume-dialog' ? dialogNoContains : null),
      querySelector: () => null,
    });
    assert.equal(isLiveRegionBlocked(outsideEl), true);

    // Real-like dialog with .contains blocks outside nodes but allows inside nodes.
    const dialogWithContains = { open: true, contains: (el) => el === insideEl };
    setGlobal('document', {
      getElementById: (id) => (id === 'resume-dialog' ? dialogWithContains : null),
      querySelector: () => null,
    });
    assert.equal(isLiveRegionBlocked(outsideEl), true);
    assert.equal(isLiveRegionBlocked(insideEl), false);

    dialogWithContains.open = false;
    assert.equal(isLiveRegionBlocked(outsideEl), false);
  });

  it('blocks external live regions behind any other open dialog while allowing descendants', () => {
    const insideEl = { closest: () => null };
    const outsideEl = { closest: () => null };
    const otherDialog = { open: true, contains: (el) => el === insideEl };

    setGlobal('document', {
      getElementById: () => null,
      querySelector: (selector) => (selector === 'dialog[open]' ? otherDialog : null),
    });

    assert.equal(isLiveRegionBlocked(outsideEl), true);
    assert.equal(isLiveRegionBlocked(insideEl), false);

    setGlobal('document', {
      getElementById: () => null,
      querySelector: () => null,
    });
    assert.equal(isLiveRegionBlocked(outsideEl), false);
  });
});
