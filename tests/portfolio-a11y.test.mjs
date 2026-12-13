import { afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { bindDialogLightDismissFallback } from '../src/utils.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const savedDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'HTMLDialogElement');

function setHtmlDialogElement(value) {
  if (value === undefined) {
    delete globalThis.HTMLDialogElement;
  } else {
    Object.defineProperty(globalThis, 'HTMLDialogElement', {
      configurable: true,
      writable: true,
      value,
    });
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
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    dispatch(type, event = {}) {
      for (const fn of listeners.get(type) ?? []) {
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
  if (savedDescriptor) {
    Object.defineProperty(globalThis, 'HTMLDialogElement', savedDescriptor);
  } else {
    delete globalThis.HTMLDialogElement;
  }
});

describe('bindDialogLightDismissFallback', () => {
  it('is a no-op when HTMLDialogElement.prototype already defines closedBy', () => {
    setHtmlDialogElement(class {
      get closedBy() {
        return 'any';
      }
    });
    const dialog = createMockDialog();
    bindDialogLightDismissFallback(dialog);
    assert.equal(dialog.totalListeners(), 0);
  });

  it('dismisses on outside pointerdown + outside pointerup when closedBy is unsupported', () => {
    setHtmlDialogElement(class {});
    const dialog = createMockDialog();
    bindDialogLightDismissFallback(dialog);

    assert.equal(dialog.listenerCount('pointerdown'), 1);
    assert.equal(dialog.listenerCount('pointercancel'), 1);
    assert.equal(dialog.listenerCount('pointerup'), 1);

    dialog.dispatch('pointerdown', { clientX: 20, clientY: 20 });
    dialog.dispatch('pointerup', { clientX: 20, clientY: 20 });

    assert.equal(dialog.closeCalls, 1);
    assert.equal(dialog.open, false);
  });

  it('calls optional onDismiss callback instead of dialog.close() when provided', () => {
    setHtmlDialogElement(class {});
    const dialog = createMockDialog();
    let customCalls = 0;
    bindDialogLightDismissFallback(dialog, () => {
      customCalls += 1;
      dialog.open = false;
    });

    dialog.dispatch('pointerdown', { clientX: 15, clientY: 15 });
    dialog.dispatch('pointerup', { clientX: 15, clientY: 15 });

    assert.equal(customCalls, 1);
    assert.equal(dialog.closeCalls, 0);
    assert.equal(dialog.open, false);
  });

  it('ignores inside pointerdown followed by outside pointerup', () => {
    setHtmlDialogElement(class {});
    const dialog = createMockDialog();
    bindDialogLightDismissFallback(dialog);

    dialog.dispatch('pointerdown', { clientX: 200, clientY: 200 });
    dialog.dispatch('pointerup', { clientX: 20, clientY: 20 });

    assert.equal(dialog.closeCalls, 0);
    assert.equal(dialog.open, true);
  });

  it('ignores outside pointerdown followed by inside pointerup', () => {
    setHtmlDialogElement(class {});
    const dialog = createMockDialog();
    bindDialogLightDismissFallback(dialog);

    dialog.dispatch('pointerdown', { clientX: 20, clientY: 20 });
    dialog.dispatch('pointerup', { clientX: 200, clientY: 200 });

    assert.equal(dialog.closeCalls, 0);
    assert.equal(dialog.open, true);
  });

  it('ignores synthetic keyboard (0, 0) coordinates', () => {
    setHtmlDialogElement(class {});
    const dialog = createMockDialog();
    bindDialogLightDismissFallback(dialog);

    dialog.dispatch('pointerdown', { clientX: 0, clientY: 0 });
    dialog.dispatch('pointerup', { clientX: 0, clientY: 0 });

    assert.equal(dialog.closeCalls, 0);
    assert.equal(dialog.open, true);
  });

  it('resets startedOutside on pointercancel so a later outside pointerup does not dismiss', () => {
    setHtmlDialogElement(class {});
    const dialog = createMockDialog();
    bindDialogLightDismissFallback(dialog);

    dialog.dispatch('pointerdown', { clientX: 20, clientY: 20 });
    dialog.dispatch('pointercancel');
    dialog.dispatch('pointerup', { clientX: 20, clientY: 20 });

    assert.equal(dialog.closeCalls, 0);
    assert.equal(dialog.open, true);
  });

  it('is idempotent on repeated calls for the same dialog instance', () => {
    setHtmlDialogElement(class {});
    const dialog = createMockDialog();
    bindDialogLightDismissFallback(dialog);
    bindDialogLightDismissFallback(dialog);

    assert.equal(dialog.listenerCount('pointerdown'), 1);
    assert.equal(dialog.listenerCount('pointercancel'), 1);
    assert.equal(dialog.listenerCount('pointerup'), 1);
  });
});

describe('portfolio HTML and CSS accessibility invariants', () => {
  it('enforces native controls, skip-link target, radio labels, img dimensions, and disambiguated role permalinks', () => {
    const html = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');

    assert.match(html, /<button id="btn-lang-toggle"[^>]*\btype="button"/);
    assert.match(html, /<main id="main"[^>]*\btabindex="-1"/);

    for (const index of ['0', '1', '2']) {
      assert.match(
        html,
        new RegExp(`<label for="demo-${index}"><input id="demo-${index}" type="radio" name="demo" value="${index}"`)
      );
    }

    const expectedPermalinks = [
      ['#money-group', 'Money Group'],
      ['#red-ventures', 'Red Ventures Puerto Rico'],
      ['#viva-advertising', 'Viva Advertising'],
      ['#link-puerto-rico', 'Link Puerto Rico'],
      ['#novu-works', 'Novu Works'],
    ];
    const enNames = new Set();
    const esNames = new Set();
    for (const [href, company] of expectedPermalinks) {
      const escapedCompany = company.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const linkRe = new RegExp(
        `<a href="${href}"><span data-es="([^"]+)">([^<]+)</span><span class="sr">(: ${escapedCompany})</span></a>`
      );
      const match = html.match(linkRe);
      assert.ok(match, `Expected disambiguated role permalink for ${href}`);
      assert.doesNotMatch(
        html,
        new RegExp(`<a href="${href}"[^>]*data-es=`),
        `data-es must live on inner <span> so .sr suffix stays intact on ${href}`
      );
      const [, esVisible, enVisible, srSuffix] = match;
      assert.equal(enVisible, 'Link to this role');
      assert.equal(esVisible, 'Enlace a este puesto');
      const enAccessible = `${enVisible}${srSuffix}`;
      const esAccessible = `${esVisible}${srSuffix}`;
      assert.ok(enAccessible.startsWith(enVisible));
      assert.ok(esAccessible.startsWith(esVisible));
      enNames.add(enAccessible);
      esNames.add(esAccessible);
    }
    assert.equal(enNames.size, 5);
    assert.equal(esNames.size, 5);

    const markImgs = [...html.matchAll(/<div class="mark[^"]*"><img\b([^>]*)><\/div>/g)];
    assert.equal(markImgs.length, 5);
    for (const [, attrs] of markImgs) {
      assert.match(attrs, /\bwidth="\d+"/);
      assert.match(attrs, /\bheight="\d+"/);
      assert.match(attrs, /\balt=""/);
    }

    assert.match(html, /<dialog id="resume-dialog"[^>]*\baria-labelledby="chooser-title"[^>]*\bclosedby="any"/);
    assert.match(html, /<output id="match"[^>]*\bform="preferences"[^>]*\baria-live="polite"[^>]*\baria-atomic="true"/);
  });

  it('wires dialog light-dismiss fallback, scroll containment, and forced-colors parity across chooser and portfolio', () => {
    const chooserJs = fs.readFileSync(path.join(ROOT_DIR, 'src/resume-chooser.js'), 'utf8');
    const chooserCss = fs.readFileSync(path.join(ROOT_DIR, 'src/resume-chooser.css'), 'utf8');
    const portfolioCss = fs.readFileSync(path.join(ROOT_DIR, 'src/portfolio.css'), 'utf8');

    assert.match(chooserJs, /import\s+\{\s*bindDialogLightDismissFallback\s*\}\s+from\s+'\.\/utils\.js'/);
    assert.match(chooserJs, /bindDialogLightDismissFallback\(dialog\)/);

    assert.doesNotMatch(chooserCss, /html:has\(#resume-dialog\[open\]\)/);
    assert.match(chooserCss, /#resume-dialog:modal\s*\{[^}]*overscroll-behavior:\s*contain/);
    assert.match(
      chooserCss,
      /#resume-dialog::backdrop\s*\{[^}]*overflow:\s*hidden[^}]*overscroll-behavior:\s*contain|#resume-dialog::backdrop\s*\{[^}]*overscroll-behavior:\s*contain[^}]*overflow:\s*hidden/
    );

    assert.match(chooserCss, /@media\s*\(forced-colors:\s*active\)/);
    assert.match(portfolioCss, /@media\s*\(forced-colors:\s*active\)/);
    assert.doesNotMatch(chooserCss, /forced-color-adjust:\s*none/);
    assert.doesNotMatch(portfolioCss, /forced-color-adjust:\s*none/);

    assert.match(portfolioCss, /\.sr,\.demo-head input\s*\{[^}]*overflow:\s*hidden[^}]*white-space:\s*nowrap/);
    assert.match(portfolioCss, /\.references a\s*\{\s*position:\s*relative\s*\}/);
    assert.match(portfolioCss, /main:focus:not\(:focus-visible\)\s*\{\s*outline:\s*none\s*\}/);
  });
});
