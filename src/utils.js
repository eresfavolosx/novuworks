// ─────────────────────────────────────────────────────────────
//  Novu Works — Shared DOM Dialog & Clipboard Utilities
// ─────────────────────────────────────────────────────────────

const dialogLightDismissCleanups = new WeakMap();

function isPrimaryPointer(e) {
  return e?.isPrimary !== false && (typeof e?.button !== 'number' || e.button === 0);
}

function isPointerOutsideElementRect(el, e) {
  if (!el || typeof e.clientX !== 'number' || typeof e.clientY !== 'number') return false;
  // Ignore keyboard-triggered synthetic clicks where pointer coordinates are 0,0
  if (e.clientX === 0 && e.clientY === 0) return false;
  const rect = el.getBoundingClientRect();
  return (
    e.clientX < rect.left ||
    e.clientX > rect.right ||
    e.clientY < rect.top ||
    e.clientY > rect.bottom
  );
}

/**
 * Attaches a cross-browser outside-click light-dismiss fallback ONLY when the
 * browser does not natively support HTMLDialogElement `closedby="any"`.
 * Tests pointerdown + pointerup coordinates outside the dialog bounding rect
 * so padding/gap clicks or text-selection drags never accidentally dismiss.
 */
export function bindDialogLightDismissFallback(dialogEl, onDismiss = null, options = {}) {
  if (!dialogEl || typeof dialogEl.addEventListener !== 'function') return () => {};
  if (dialogLightDismissCleanups.has(dialogEl)) return dialogLightDismissCleanups.get(dialogEl);
  if (options?.signal?.aborted) return () => {};

  if (typeof HTMLDialogElement !== 'undefined' && 'closedBy' in HTMLDialogElement.prototype) {
    const noopCleanup = () => {
      if (dialogLightDismissCleanups.get(dialogEl) === noopCleanup) {
        dialogLightDismissCleanups.delete(dialogEl);
      }
    };
    dialogLightDismissCleanups.set(dialogEl, noopCleanup);
    return noopCleanup;
  }

  let startedOutside = false;
  let activePointerId = null;
  let cleaned = false;
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const listenerOpts = controller ? { signal: controller.signal } : undefined;

  const onPointerDown = (e) => {
    if (!dialogEl.open || !isPrimaryPointer(e)) {
      startedOutside = false;
      activePointerId = null;
      return;
    }
    startedOutside = isPointerOutsideElementRect(dialogEl, e);
    activePointerId = startedOutside && typeof e.pointerId === 'number' ? e.pointerId : null;
  };

  const onPointerCancel = () => {
    startedOutside = false;
    activePointerId = null;
  };

  const onPointerUp = (e) => {
    if (!dialogEl.open || !startedOutside || !isPrimaryPointer(e)) return;
    if (activePointerId !== null && typeof e.pointerId === 'number' && e.pointerId !== activePointerId) return;
    startedOutside = false;
    activePointerId = null;
    if (isPointerOutsideElementRect(dialogEl, e)) {
      if (typeof onDismiss === 'function') {
        onDismiss();
      } else if (typeof dialogEl.close === 'function') {
        dialogEl.close();
      }
    }
  };

  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    startedOutside = false;
    activePointerId = null;
    controller?.abort();
    dialogEl.removeEventListener?.('pointerdown', onPointerDown);
    dialogEl.removeEventListener?.('pointercancel', onPointerCancel);
    dialogEl.removeEventListener?.('pointerup', onPointerUp);
    options?.signal?.removeEventListener?.('abort', cleanup);
    if (dialogLightDismissCleanups.get(dialogEl) === cleanup) {
      dialogLightDismissCleanups.delete(dialogEl);
    }
  };

  dialogEl.addEventListener('pointerdown', onPointerDown, listenerOpts);
  dialogEl.addEventListener('pointercancel', onPointerCancel, listenerOpts);
  dialogEl.addEventListener('pointerup', onPointerUp, listenerOpts);
  options?.signal?.addEventListener?.('abort', cleanup, { once: true });

  dialogLightDismissCleanups.set(dialogEl, cleanup);
  return cleanup;
}

/**
 * Safely copies plain text using Clipboard API with execCommand fallback
 * and consistent Promise resolution even when Clipboard API is restricted.
 */
export async function copyTextToClipboard(text) {
  if (typeof text !== 'string' || !text) return false;
  if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {
      // Fall through to legacy textarea fallback
    }
  }
  if (typeof document === 'undefined' || !document.body) return false;
  const previousFocus = document.activeElement;
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.setAttribute('aria-hidden', 'true');
  ta.tabIndex = -1;
  ta.style.position = 'fixed';
  ta.style.insetBlockStart = '0';
  ta.style.opacity = '0';
  ta.style.pointerEvents = 'none';
  try {
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand ? document.execCommand('copy') : false;
    return Boolean(ok);
  } catch (_) {
    return false;
  } finally {
    ta.remove?.();
    previousFocus?.focus?.({ preventScroll: true });
  }
}

/**
 * Returns true when a live region cannot safely announce because it is missing,
 * inside an `[inert]` subtree, or obscured behind an open modal `<dialog>`.
 */
export function isLiveRegionBlocked(statusEl) {
  if (!statusEl) return true;
  if (statusEl.closest?.('[inert]')) return true;
  if (typeof document !== 'undefined') {
    const resumeDialog = document.getElementById?.('resume-dialog');
    if (resumeDialog?.open && (!resumeDialog.contains || !resumeDialog.contains(statusEl))) return true;
    const openDialog = document.querySelector?.('dialog[open]');
    if (openDialog && (!openDialog.contains || !openDialog.contains(statusEl))) return true;
  }
  return false;
}
