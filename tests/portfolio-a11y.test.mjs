import { afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { registerHooks } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith('.css')) {
      return { format: 'module', shortCircuit: true, source: '' };
    }
    return nextLoad(url, context);
  },
});

const { bindDialogLightDismissFallback } = await import('../src/utils.js');
const { initChooser } = await import('../src/resume-chooser.js');

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const savedDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'HTMLDialogElement');
const savedDocDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'document');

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
  if (savedDocDescriptor) {
    Object.defineProperty(globalThis, 'document', savedDocDescriptor);
  } else {
    delete globalThis.document;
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

  it('clears dialog.returnValue on native close events inside initChooser', () => {
    const dialog = createMockDialog();
    dialog.returnValue = 'stale-value';
    dialog.showModal = () => {
      dialog.open = true;
    };
    const noopEl = () => ({
      href: '/resume.pdf',
      download: 'resume.pdf',
      value: '0',
      hidden: false,
      textContent: '',
      elements: { roles: { value: '0' }, sectors: { value: '0' } },
      addEventListener() {},
      setAttribute() {},
      focus() {},
      replaceChildren() {},
    });
    const elements = new Map([['resume-dialog', dialog]]);
    const doc = {
      documentElement: { lang: 'en' },
      getElementById: (id) => {
        if (!elements.has(id)) elements.set(id, noopEl());
        return elements.get(id);
      },
      querySelector: () => noopEl(),
      querySelectorAll: () => [],
      createElement: () => noopEl(),
    };
    Object.defineProperty(globalThis, 'document', {
      configurable: true,
      writable: true,
      value: doc,
    });

    initChooser();
    assert.equal(dialog.listenerCount('close'), 1);
    dialog.dispatch('close');
    assert.equal(dialog.returnValue, '');
  });
});

describe('portfolio HTML and CSS accessibility invariants', () => {
  it('enforces native controls, skip-link target, radio labels, img dimensions, and disambiguated role permalinks', () => {
    const html = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');

    assert.match(html, /<meta name="color-scheme" content="light dark">/);
    assert.match(html, /<button id="btn-lang-toggle"[^>]*\btype="button"/);
    assert.match(html, /<main id="main"[^>]*\btabindex="-1"/);
    assert.match(html, /<header class="mast">\s*<nav class="wrap" aria-label="Primary">/);
    assert.match(html, /<ul class="code-list" role="list">/);
    assert.match(html, /<ul class="press-list" role="list">/);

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

    const heroPortrait = html.match(/<img\b[^>]*src="\/assets\/fabian-velez\.jpg"[^>]*>/);
    assert.ok(heroPortrait, 'Expected hero portrait <img>');
    assert.match(heroPortrait[0], /\bfetchpriority="high"/);
    assert.doesNotMatch(heroPortrait[0], /\bloading="lazy"/);

    const markImgs = [...html.matchAll(/<div class="mark[^"]*"><img\b([^>]*)><\/div>/g)];
    assert.equal(markImgs.length, 5);
    for (const [, attrs] of markImgs) {
      assert.match(attrs, /\bwidth="\d+"/);
      assert.match(attrs, /\bheight="\d+"/);
      assert.match(attrs, /\bloading="lazy"/);
      assert.match(attrs, /\bdecoding="async"/);
      assert.doesNotMatch(attrs, /\bfetchpriority="low"/);
      assert.match(attrs, /\balt=""/);
    }

    assert.match(html, /<output id="answer" for="amount" aria-live="off"><\/output>/);
    assert.match(html, /<p id="decisions-status" class="sr" role="status" aria-live="polite" aria-atomic="true"><\/p>/);

    const reportCheckLinks = [...html.matchAll(/<a\b[^>]*href="#report-check"[^>]*>([^<]+)<\/a>/g)];
    assert.equal(reportCheckLinks.length, 2);
    for (const [tag, enText] of reportCheckLinks) {
      assert.equal(enText, 'See a sample report check');
      assert.match(tag, /\bdata-es="Ver un ejemplo de verificación"/);
    }

    assert.match(html, /<dialog id="resume-dialog"[^>]*\baria-labelledby="chooser-title"[^>]*\bclosedby="any"/);
    assert.match(html, /<output id="match"[^>]*\bform="preferences"[^>]*\baria-live="polite"[^>]*\baria-atomic="true"/);

    assert.match(
      html,
      /<a href="https:\/\/www\.elnuevodia\.com\/[^"]+" target="_blank" rel="noopener noreferrer"><span data-es="Leer en El Nuevo Día">Read in El Nuevo Día<\/span><span class="sr" lang="es"> · Los hackers buscan cómo optimizar la democracia<\/span><span class="sr" data-es=" \(se abre en una nueva pestaña\)"> \(opens in a new tab\)<\/span><\/a>/
    );
    assert.match(
      html,
      /<a href="https:\/\/www\.primerahora\.com\/[^"]+" target="_blank" rel="noopener noreferrer"><span data-es="Leer en Primera Hora">Read in Primera Hora<\/span><span class="sr" lang="es"> · Estudiantes boricuas brillan en Silicon Valley<\/span><span class="sr" data-es=" \(se abre en una nueva pestaña\)"> \(opens in a new tab\)<\/span><\/a>/
    );
    assert.match(
      html,
      /<a href="https:\/\/www\.us-ignite\.org\/[^"]+" target="_blank" rel="noopener noreferrer"><span data-es="Leer en US Ignite">Read on US Ignite<\/span><span class="sr"> · <span lang="es">De Puente a Puente<\/span><\/span><span class="sr" data-es=" \(se abre en una nueva pestaña\)"> \(opens in a new tab\)<\/span><\/a>/
    );
    assert.match(
      html,
      /<a id="preview-pdf" target="_blank" rel="noopener noreferrer"><span data-es="Vista previa">Preview PDF<\/span><span aria-hidden="true">&nbsp;↗<\/span><span class="sr" data-es=" \(se abre en una nueva pestaña\)"> \(opens in a new tab\)<\/span><\/a>/
    );
    assert.match(
      html,
      /<a class="back" href="#top"><span data-es="Volver arriba">Back to top<\/span><span aria-hidden="true">&nbsp;↑<\/span><\/a>/
    );
    assert.match(
      html,
      /<a href="\/Fabian-Velez-Vicente\.vcf" download><span data-es="Guardar contacto">Save contact<\/span><span aria-hidden="true">&nbsp;↓<\/span><\/a>/
    );
    assert.match(
      html,
      /<a id="example"><span data-es="Pedir detalles">Ask for details<\/span><span aria-hidden="true">&nbsp;↗<\/span><\/a>/
    );
    assert.match(
      html,
      /<a id="schedule"><span data-es="Coordinar llamada">Set up a call<\/span><span aria-hidden="true">&nbsp;↗<\/span><\/a>/
    );

    assert.match(
      html,
      /<blockquote lang="en" cite="https:\/\/www\.linkedin\.com\/in\/fabian-velez-vicente\/">/
    );
    assert.match(html, /<h3 lang="es">Gerry Y Sus Historias<\/h3>/);
    assert.match(html, /<h3 lang="es">Universidad del Turabo<\/h3>/);
    assert.match(html, /<h3 lang="es">Universidad del Turabo · Escuela de Ingeniería<\/h3>/);
    assert.match(html, /<h3 lang="es">De Puente a Puente<\/h3>/);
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

    const portfolioJs = fs.readFileSync(path.join(ROOT_DIR, 'src/portfolio.js'), 'utf8');
    assert.match(portfolioJs, /revealCase\(hash,\s*\{\s*moveFocus:\s*true\s*\}\)/);
    assert.match(portfolioJs, /panel\.querySelector\?\.\('summary'\)\?\.focus\?\.\(\)/);
    assert.match(portfolioJs, /if\s*\(!panel\)\s*return false;/);
    assert.match(portfolioJs, /document\.getElementById\(dest\)\?\.scrollIntoView\(\)/);
    assert.match(portfolioJs, /primaryNav\.setAttribute\('aria-label',\s*spanish \? 'Principal' : 'Primary'\)/);
    assert.doesNotMatch(portfolioJs, /setAttribute\('aria-label',\s*spanish \? 'Navegación principal' : 'Primary navigation'\)/);
    assert.match(portfolioJs, /openChooser\?\.updateLocale\?\.\(spanish\)/);

    assert.match(chooserJs, /dialog\.returnValue\s*=\s*''/);

    assert.match(portfolioCss, /nav button\s*\{[^}]*min-inline-size:\s*44px[^}]*min-block-size:\s*44px/);
    assert.doesNotMatch(portfolioCss, /nav button\s*\{\s*width:\s*32px\s*\}/);
    assert.match(portfolioCss, /nav a:not\(\.brand\)::after\s*\{[^}]*border-block-end:\s*2px solid var\(--coral\)/);
    assert.match(
      portfolioCss,
      /@media\s*\(forced-colors:\s*active\)\s*\{[\s\S]*\.skip:focus\s*\{[^}]*LinkText[\s\S]*#streams path\s*\{[^}]*CanvasText[\s\S]*#amount:focus-visible,\.skip:focus-visible,\.download:focus-visible,\.drive:focus-visible,\.carousel-btn:focus-visible,:focus-visible\s*\{[^}]*outline:\s*3px solid Highlight/
    );

    assert.match(portfolioCss, /body\s*\{\s*overflow-wrap:\s*break-word\s*\}/);
    assert.match(
      portfolioCss,
      /@media\s*\(hover:hover\)\s*\{\s*a:hover,summary:hover\s*\{\s*text-decoration:underline 2px;\s*text-underline-offset:\.25em\s*\}\s*\}/
    );
    assert.match(
      portfolioCss,
      /@media\s*\(hover:hover\)\s*\{\s*\.drive:hover\s*\{\s*background:#ffb0c1\s*\}\s*\}/
    );
    assert.match(
      portfolioCss,
      /#report-check\s*\{\s*--report-a:#4c7ec4;\s*--report-b:#c41e45;\s*margin-top:1\.5rem\s*\}/
    );
    assert.match(
      portfolioCss,
      /@media\(prefers-color-scheme:dark\)\s*\{\s*#report-check\s*\{\s*--report-a:var\(--sky\);\s*--report-b:#ff6584\s*\}\s*\}/
    );
    assert.match(portfolioCss, /#report-check dl div\s*\{\s*border-inline-start:3px solid var\(--report-a\)/);
    assert.match(portfolioCss, /#report-check dl div:last-child\s*\{\s*border-color:var\(--report-b\)\s*\}/);
    assert.match(
      portfolioCss,
      /#decisions\s*\{\s*--demo-active:#c41e45;\s*--demo-hover:#4c7ec4;/
    );
    assert.match(
      portfolioCss,
      /@media\(prefers-color-scheme:dark\)\s*\{\s*#decisions\s*\{\s*--demo-active:#ff6584;\s*--demo-hover:var\(--sky\);/
    );
    assert.match(
      portfolioCss,
      /@media\s*\(hover:hover\)\s*\{\s*\.demo-head label:hover :not\(:checked\) \+ span\s*\{\s*border-color:var\(--demo-hover\)\s*\}\s*\}/
    );
    assert.match(portfolioCss, /\.demo-head :checked \+ span\s*\{\s*color:var\(--ink\);\s*border-color:var\(--demo-active\)\s*\}/);
    assert.match(portfolioCss, /#answer\s*\{[^}]*border-inline-start:3px solid var\(--demo-active\)/);
    assert.match(
      portfolioCss,
      /\.skip:where\(:not\(:focus, :focus-visible\)\)\s*\{[^}]*clip-path:inset\(50%\)/
    );
    assert.match(portfolioCss, /\.skip:focus-visible\s*\{\s*outline:3px solid #fff;\s*outline-offset:3px\s*\}/);
    assert.match(portfolioCss, /#related::after\s*\{\s*content:"→";\s*content:"→" \/ "";\s*margin-left:\.35em\s*\}/);
    assert.match(portfolioCss, /\.carousel-btn:focus-visible\s*\{\s*outline:3px solid #fff;\s*outline-offset:3px\s*\}/);
    assert.match(
      portfolioCss,
      /@media\(max-width:760px\)\s*\{[\s\S]*\.carousel-btn:focus-visible\s*\{\s*outline-color:var\(--link\)\s*\}/
    );
    assert.match(portfolioCss, /@media\(prefers-reduced-motion:no-preference\)\s*\{\s*\.needle\s*\{[^}]*\}\s*\.feature:focus-within \.needle\s*\{\s*transform:rotate\(0deg\)\s*\}\s*@media \(hover:hover\)\s*\{\s*\.feature:hover \.needle\s*\{\s*transform:rotate\(0deg\)\s*\}\s*\}/);
    assert.match(portfolioCss, /nav a:not\(\.brand\):focus-visible\s*\{\s*text-decoration:none\s*\}/);
    assert.match(portfolioCss, /nav a:not\(\.brand\):focus-visible::after\s*\{\s*transform:scaleX\(1\)\s*\}/);
    assert.match(portfolioCss, /\.download:focus-visible svg\s*\{\s*animation:download-cue \.42s ease-out\s*\}/);
    assert.match(portfolioCss, /\.samples article:focus-within svg\s*\{\s*transform:translateX\(\.45rem\)\s*\}/);
    assert.match(portfolioCss, /@media \(hover:hover\)\s*\{[\s\S]*nav a:not\(\.brand\):hover\s*\{\s*text-decoration:none\s*\}[\s\S]*\.download:hover svg\s*\{[\s\S]*\.samples article:hover svg\s*\{/);
    assert.match(portfolioCss, /\.press-list li:focus-within\s*\{\s*transform:translateY\(-2px\)\s*\}\s*@media \(hover:hover\)\s*\{\s*\.press-list li:hover\s*\{\s*transform:translateY\(-2px\)\s*\}\s*\}/);
    assert.match(portfolioCss, /\.kicker\s*\{[^}]*color:#cfe4ff/);
    assert.match(portfolioCss, /\.meta\s*\{[^}]*color:#d4e5fc/);
    assert.match(portfolioCss, /\.slide-meta\s*\{[^}]*color:#c8dfff/);
    assert.match(portfolioCss, /#rest\s*\{\s*color:#ffb8c6\s*\}/);
    assert.match(portfolioCss, /\.carousel-marker\[aria-current="true"\]\s*\{[^}]*background:#c41e45/);
    assert.doesNotMatch(portfolioCss, /#c0d7f6|#b7d4ff|#ff94a8/);
    assert.match(portfolioCss, /\.role-visual\s*\{[^}]*--rv-accent:#a3163b/);
    assert.doesNotMatch(portfolioCss, /--rv-accent:#d92b52/);
    assert.match(
      portfolioCss,
      /@media\s*\(prefers-color-scheme:dark\)\s*\{[\s\S]*\.role-visual\s*\{[^}]*--rv-accent:#ff8da4/
    );
    assert.match(portfolioCss, /\.press-list\s*\{[^}]*--press-accent:#a3163b/);
    assert.match(
      portfolioCss,
      /@media\s*\(prefers-color-scheme:dark\)\s*\{[\s\S]*\.press-list\s*\{[^}]*--press-accent:#ff8da4/
    );

    assert.match(portfolioCss, /summary::before\s*\{\s*content:"\+";\s*content:"\+" \/ "";/);
    assert.match(portfolioCss, /details\[open\] summary::before\s*\{\s*content:"−";\s*content:"−" \/ ""\s*\}/);
    assert.match(portfolioCss, /\.project-links a::after\s*\{\s*content:"↗";\s*content:"↗" \/ "";/);
    assert.match(portfolioCss, /\.press-list a::after\s*\{\s*content:"↗";\s*content:"↗" \/ "";/);

    assert.match(portfolioCss, /@media\s*\(prefers-reduced-motion:no-preference\)\s*\{[^}]*\.carousel-track\s*\{[^}]*\}[^}]*\.carousel-marker\s*\{\s*transition:/);
    assert.match(portfolioCss, /\.carousel-btn\s*\{[^}]*border:1px solid #93bcf5;/);
    assert.doesNotMatch(portfolioCss, /#a0c6ff66/);
    assert.match(portfolioCss, /@media\s*\(hover:hover\)\s*\{\s*\.carousel-btn:hover:not\(:disabled\)\s*\{/);
    assert.doesNotMatch(portfolioCss, /:is\(:hover,:focus-within\)/);

    const assertAllHoverGated = (css, name) => {
      const stripped = css.replace(/\/\*[\s\S]*?\*\//g, '');
      const stack = [];
      let buf = '';
      for (let i = 0; i < stripped.length; i++) {
        const ch = stripped[i];
        if (ch === '{') {
          const prelude = buf.trim();
          const inHoverMedia = stack.some((item) => item.isHoverMedia);
          if (prelude.includes(':hover') && !prelude.startsWith('@media') && !inHoverMedia) {
            assert.fail(`${name} has ungated :hover selector: ${prelude}`);
          }
          stack.push({ isHoverMedia: /@media\s*\(\s*hover\s*:\s*hover\s*\)/.test(prelude) });
          buf = '';
        } else if (ch === '}') {
          stack.pop();
          buf = '';
        } else if (ch === ';') {
          buf = '';
        } else {
          buf += ch;
        }
      }
    };
    assertAllHoverGated(portfolioCss, 'src/portfolio.css');
    assertAllHoverGated(chooserCss, 'src/resume-chooser.css');
    assert.match(portfolioCss, /\.carousel-marker\s*\{[^}]*background:#50749f;\s*background-clip:content-box/);
    assert.doesNotMatch(portfolioCss, /#50749f80|#a0c6ff55/);
    assert.match(portfolioCss, /@media\s*\(prefers-color-scheme:dark\)\s*\{[\s\S]*\.carousel-marker\s*\{\s*background:#8bb4ec/);

    const printIndex = portfolioCss.indexOf('@media print');
    assert.ok(
      printIndex > portfolioCss.lastIndexOf('@media (forced-colors:active)'),
      '@media print must appear after @media (forced-colors:active)'
    );
    const nonPrintPortfolioCss = portfolioCss.slice(0, printIndex);
    assert.ok(
      nonPrintPortfolioCss.lastIndexOf('@media (forced-colors:active)') > nonPrintPortfolioCss.lastIndexOf('.press-list {'),
      '@media (forced-colors:active) must appear after .press-list base styles'
    );
    assert.ok(
      portfolioCss.lastIndexOf('@media (forced-colors:active)') > portfolioCss.lastIndexOf('.carousel-marker {\n  box-sizing:border-box'),
      '@media (forced-colors:active) must appear after .carousel-marker base styles'
    );
    assert.match(
      portfolioCss,
      /@media\s*\(forced-colors:active\)\s*\{[\s\S]*\.carousel-marker\s*\{[^}]*min-inline-size:24px;\s*min-block-size:24px/
    );
    assert.doesNotMatch(portfolioCss, /\.carousel-marker\s*\{[^}]*width:12px/);

    assert.match(chooserCss, /\.choices input\s*\{[^}]*overflow:\s*hidden[^}]*white-space:\s*nowrap[^}]*clip-path:\s*inset\(50%\)/);
    assert.match(chooserCss, /#resume-dialog h2:focus:not\(:focus-visible\)\s*\{\s*outline:\s*none\s*\}/);
    assert.doesNotMatch(chooserCss, /#resume-dialog h2:focus\s*\{/);
    assert.match(chooserCss, /#resume-dialog #dismiss\s*\{[^}]*border:1px solid #85a2ca;/);
    assert.doesNotMatch(chooserCss, /#ffffff5e/);
    assert.match(chooserCss, /#resume-dialog #dismiss:focus-visible\s*\{[^}]*outline:\s*3px solid #ff8eaa/);
    assert.match(chooserCss, /#resume-dialog:has\(#postcard:not\(\[hidden\]\)\)\s+#dismiss:focus-visible\s*\{\s*outline-color:\s*#b51a48\s*\}/);
    assert.match(chooserCss, /#resume-dialog #postcard :is\(a,button\):focus-visible\s*\{[^}]*outline:\s*3px solid #b51a48/);
    assert.match(chooserCss, /@media\s*\(hover:hover\)\s*\{\s*\.choices label:hover\s*\{\s*border-color:white\s*\}\s*\}/);
    assert.match(chooserJs, /unbindLightDismiss\?\.\(\)/);
    assert.match(chooserCss, /\.choices label\s*\{[^}]*border:1px solid #85a2ca/);
    assert.match(chooserCss, /#postcard \.origin\s*\{[^}]*color:#2e4d6f/);
    assert.doesNotMatch(chooserCss, /#3e6184|#6d88ae/);
    assert.match(chooserCss, /@media\s*\(hover:hover\)\s*\{\s*#resume-dialog #postcard \.options a:hover\s*\{\s*text-decoration:underline\s*\}\s*\}/);
    assert.match(
      chooserCss,
      /@media\s*\(forced-colors:\s*active\)\s*\{[\s\S]*#resume-dialog #choose-again[\s\S]*outline:\s*2px solid Highlight/
    );

    for (const [name, css] of [
      ['src/portfolio.css', portfolioCss],
      ['src/resume-chooser.css', chooserCss],
    ]) {
      const clamps = [...css.matchAll(/font-size\s*:\s*clamp\(\s*([^,]+?)\s*,\s*([^,]+?)\s*,\s*([^)]+?)\s*\)/g)];
      assert.ok(clamps.length > 0, `Expected clamp() font-size declarations in ${name}`);
      for (const [full, minExpr, preferredExpr, maxExpr] of clamps) {
        assert.match(
          preferredExpr,
          /(?:rem|em)\b/,
          `${name} fluid font-size must mix font-relative units in preferred value: ${full}`
        );
        const minRem = Number.parseFloat(minExpr);
        const maxRem = Number.parseFloat(maxExpr);
        assert.ok(minExpr.endsWith('rem') && maxExpr.endsWith('rem'), `Expected rem bounds in ${name}: ${full}`);
        assert.ok(maxRem / minRem <= 2.5, `Expected max/min <= 2.5 in ${name}: ${full}`);
      }
    }

    assert.match(
      chooserCss,
      /@media\s*\(prefers-color-scheme:\s*dark\)\s*\{[\s\S]*#resume \[data-chooser\]\s*\{\s*background:#8ec2ff;\s*color:var\(--navy\)\s*\}/
    );
    assert.match(
      portfolioCss,
      /@media\s*\(pointer:\s*coarse\)\s*\{\s*\.carousel-marker\s*\{\s*height:44px;\s*padding-block:17px\s*\}\s*\.carousel-marker\[aria-current="true"\]\s*\{\s*padding-block:17px\s*\}\s*\}/
    );
    assert.ok(
      portfolioCss.lastIndexOf('@media (forced-colors:active)') > portfolioCss.lastIndexOf('@media (pointer:coarse)'),
      '@media (forced-colors:active) must appear after @media (pointer:coarse)'
    );
    assert.match(
      portfolioCss,
      /@media\s*\(forced-colors:\s*active\)\s*\{[\s\S]*\.carousel-marker\[aria-current="true"\]\s*\{\s*width:38px;\s*padding:0;\s*background:Highlight;\s*border:2px solid Highlight\s*\}/
    );
    assert.match(
      portfolioCss,
      /@media\s*\(hover:hover\)\s*\{\s*\.actions a:not\(\.download\):hover\s*\{\s*text-decoration:underline 2px;\s*text-underline-offset:\.25em\s*\}\s*\.actions \.download:hover\s*\{\s*background:#dceaff\s*\}\s*\}/
    );
    assert.match(
      chooserCss,
      /@media\s*\(hover:hover\)\s*\{\s*#resume-dialog #save-pdf:hover\s*\{\s*background:#ffa3b7\s*\}\s*\}/
    );
    assert.match(portfolioJs, /initChooser\(\{\s*onOpen:\s*cancelDecisionAnnouncement\s*\}\)/);
    assert.match(portfolioJs, /carousel\?\.syncToHash\?\.\(hash,\s*\{\s*moveFocus\s*\}\)/);
    const carouselJs = fs.readFileSync(path.join(ROOT_DIR, 'src/carousel.js'), 'utf8');
    assert.match(carouselJs, /if\s*\(moveFocus\)\s*\{\s*rootEl\.scrollIntoView\?\.\(\);\s*track\.focus\?\.\(\);\s*\}/);
    const decisionsJs = fs.readFileSync(path.join(ROOT_DIR, 'src/decisions.js'), 'utf8');
    assert.match(decisionsJs, /import\s+\{\s*isLiveRegionBlocked\s*\}\s+from\s+'\.\/utils\.js'/);
    assert.match(decisionsJs, /function isStatusInert\(\)\s*\{\s*return isLiveRegionBlocked\(byId\('decisions-status'\)\);\s*\}/);
    assert.match(decisionsJs, /export function cancelDecisionAnnouncement\(\)/);
    assert.match(carouselJs, /import\s+\{\s*isLiveRegionBlocked\s*\}\s+from\s+'\.\/utils\.js'/);
    assert.match(carouselJs, /if\s*\(isLiveRegionBlocked\(statusEl\)\)\s*return;/);
    const html = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
    assert.match(html, /<p class="sr" role="status" aria-live="polite" aria-atomic="true"><\/p>/);
    assert.match(chooserJs, /open\.updateLocale\s*=\s*\(spanishOverride = isSpanish\(\)\)\s*=>\s*\{\s*if\s*\(!dialog\.open\)\s*return;/);
    assert.match(portfolioCss, /\.carousel-btn:disabled\s*\{\s*opacity:\.45;\s*cursor:not-allowed\s*\}/);
    assert.match(portfolioCss, /@media\s*\(hover:hover\)\s*\{\s*nav button:hover\s*\{/);
    assert.match(portfolioCss, /@media\s*\(hover:hover\)\s*\{\s*#toggle-roles:hover\s*\{/);
    assert.match(portfolioCss, /@media\s*\(hover:hover\)\s*\{\s*\.carousel-marker:not\(\[aria-current="true"\]\):hover\s*\{\s*background:#164fa0;/);
    assert.match(portfolioCss, /\.carousel-btn:not\(:disabled\):active\s*\{\s*transform:scale\(\.97\)\s*\}/);
    assert.match(portfolioCss, /@media\s*\(forced-colors:active\)\s*\{[\s\S]*nav button\s*\{\s*border:1px solid ButtonText/);
    assert.match(portfolioCss, /@media\s*\(forced-colors:active\)\s*\{[\s\S]*\.carousel-btn:disabled\s*\{\s*color:GrayText;\s*border-color:GrayText;\s*opacity:1\s*\}/);
    assert.match(chooserCss, /#resume-dialog #postcard #example:hover\s*\{\s*background:#0c2546\s*\}/);
    assert.match(chooserCss, /#resume-dialog #postcard #schedule:hover\s*\{\s*background:#e8f1fb\s*\}/);
    assert.match(chooserCss, /#resume-dialog #choose-again:hover\s*\{\s*text-decoration:underline 2px;/);
    assert.match(chooserCss, /#resume-dialog #save-pdf:active[^{]*\{\s*transform:scale\(\.97\);\s*\}/);
    assert.match(portfolioCss, /nav button,#toggle-roles\s*\{\s*transition:transform \.12s ease-out\s*\}/);
    assert.match(portfolioCss, /nav button:active,#toggle-roles:active,\.carousel-marker:active\s*\{\s*transform:scale\(\.97\)\s*\}/);
    assert.match(portfolioCss, /\.carousel-marker\s*\{\s*transition:width \.18s ease, background-color \.18s ease, transform \.12s ease-out\s*\}/);
    assert.match(chooserCss, /\.choices label\s*\{\s*transition:transform \.12s ease-out;\s*\}/);
    assert.match(chooserCss, /\.choices label:active\s*\{\s*transform:scale\(\.97\);\s*\}/);
    assert.match(portfolioCss, /@media\s*\(forced-colors:active\)\s*\{[\s\S]*\.demo-head :focus-visible \+ span\s*\{\s*outline:3px solid Highlight\s*\}/);
    assert.match(portfolioCss, /@media\s*\(forced-colors:active\)\s*\{[\s\S]*\.samples svg\s*\{\s*stroke:CanvasText\s*\}/);
    assert.match(portfolioCss, /@media\s*\(forced-colors:active\)\s*\{[\s\S]*\.samples svg \.accent\s*\{\s*stroke:Highlight\s*\}/);
    assert.match(portfolioCss, /@media\s*\(forced-colors:active\)\s*\{[\s\S]*\.role-visual svg polyline\s*\{\s*stroke:CanvasText\s*\}/);
    assert.match(portfolioCss, /@media\s*\(forced-colors:active\)\s*\{[\s\S]*\.role-visual svg \.rv-bar,\.role-visual svg \.rv-node,\.role-visual svg \.rv-peer\s*\{\s*fill:CanvasText\s*\}/);
    assert.match(portfolioCss, /@media\s*\(forced-colors:active\)\s*\{[\s\S]*\.role-visual svg \.rv-node:last-of-type\s*\{\s*fill:Highlight\s*\}/);
    assert.match(portfolioCss, /@media\s*\(forced-colors:active\)\s*\{[\s\S]*\.role-visual svg \.rv-mod\s*\{\s*fill:Canvas\s*\}/);
    assert.match(chooserCss, /@media\s*\(forced-colors:active\)\s*\{[\s\S]*#postcard svg\s*\{\s*display:none\s*\}/);
    assert.match(portfolioCss, /@media print\s*\{[\s\S]*\.carousel-track\s*\{\s*display:grid;\s*gap:1rem;\s*overflow:visible\s*\}/);
    assert.match(portfolioCss, /@media print\s*\{[\s\S]*\.carousel-track > :first-child,\.carousel-track > :last-child\s*\{\s*order:0\s*\}/);
    assert.match(portfolioCss, /@media print\s*\{[\s\S]*\.skip,\.mast,#decisions,#toggle-roles,\.carousel-controls,\.carousel-markers,\.dial,\.back,#resume \[data-chooser\],#resume-dialog\s*\{\s*display:none\s*\}/);
    assert.match(portfolioCss, /@media print\s*\{[\s\S]*#experience article,\.feature,\.samples article,\.press-list li,blockquote\s*\{\s*break-inside:avoid\s*\}/);
    assert.match(chooserCss, /@media print\s*\{\s*#resume \[data-chooser\],#resume-dialog\s*\{\s*display:none\s*\}\s*\}/);
    assert.match(html, /<meta name="text-scale" content="scale">/);
    for (const [name, css] of [
      ['src/portfolio.css', portfolioCss],
      ['src/resume-chooser.css', chooserCss],
    ]) {
      const rootBlocks = [...css.matchAll(/(?:^|[}\s])(?::root|html)\s*\{([^}]*)\}/g)];
      for (const [, body] of rootBlocks) {
        assert.doesNotMatch(body, /\bfont-size\s*:/, `${name} must not override root font-size`);
      }
    }
    assert.match(chooserCss, /#resume-dialog #dismiss\s*\{[^}]*min-inline-size:44px;\s*min-block-size:44px;/);
    assert.doesNotMatch(chooserCss, /#resume-dialog #dismiss\s*\{[^}]*width:44px;\s*height:44px;/);
    assert.match(portfolioCss, /\.demo-head label span\s*\{\s*transition:transform \.12s ease-out\s*\}/);
    assert.match(portfolioCss, /\.demo-head label:active span\s*\{\s*transform:scale\(\.97\)\s*\}/);
    assert.match(chooserCss, /#resume-dialog #choose-again\s*\{\s*transition:transform \.12s ease-out;\s*\}/);
    assert.match(chooserCss, /#resume-dialog #choose-again:active\s*\{\s*transform:scale\(\.97\);\s*\}/);
    assert.match(portfolioCss, /@media\s*\(forced-colors:active\)\s*\{[\s\S]*#signature,\.portrait::after\s*\{\s*display:none\s*\}/);
    assert.match(portfolioCss, /@media\s*\(forced-colors:active\)\s*\{[\s\S]*#toggle-roles\s*\{\s*border:1px solid ButtonText;/);
    assert.match(portfolioCss, /@media print\s*\{\s*:root\s*\{\s*color-scheme:light;/);
    assert.match(portfolioCss, /@media print\s*\{[\s\S]*#signature,\.portrait::after\s*\{\s*display:none\s*\}/);
    assert.match(portfolioCss, /@media print\s*\{[\s\S]*\.portrait img\s*\{\s*border-color:#999;\s*box-shadow:none\s*\}/);
    assert.match(portfolioCss, /@media print\s*\{[\s\S]*\.role-visual\s*\{\s*--rv-surface:#fff;\s*--rv-muted:#444;\s*--rv-primary:#000;\s*--rv-accent:#000\s*\}/);
    assert.match(portfolioCss, /@media print\s*\{[\s\S]*\.press-list\s*\{\s*--press-surface:#fff;\s*--press-accent:#000\s*\}/);
    assert.match(portfolioCss, /@media print\s*\{[\s\S]*#report-check\s*\{\s*--report-a:#000;\s*--report-b:#000\s*\}/);
    assert.match(chooserJs, /focusTarget\?\.focus\?\.\(\);/);
    assert.doesNotMatch(chooserJs, /focusTarget\?\.focus\?\.\(\{\s*preventScroll:\s*true\s*\}\)/);

    for (const relPath of [
      'index.html',
      'src/carousel.js',
      'src/decisions.js',
      'src/portfolio.js',
      'src/postcard.js',
      'src/resume-chooser.js',
      'src/utils.js',
      'src/portfolio.css',
      'src/resume-chooser.css',
      'tests/carousel.test.mjs',
      'tests/decisions.test.mjs',
      'tests/portfolio-a11y.test.mjs',
      'tests/portfolio.test.mjs',
      'tests/postcard.test.mjs',
      'tests/resume-chooser.test.mjs',
      'tests/utils.test.mjs',
    ]) {
      const text = fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf8');
      assert.equal(/[\u201c\u201d]/.test(text), false, `${relPath} must use straight double quotes`);
    }
  });

  it('enforces forced-colors focus specificity, monochrome logo visibility, and section print parity', () => {
    const portfolioCss = fs.readFileSync(path.join(ROOT_DIR, 'src/portfolio.css'), 'utf8');
    const chooserCss = fs.readFileSync(path.join(ROOT_DIR, 'src/resume-chooser.css'), 'utf8');

    const forcedColorsStart = portfolioCss.indexOf('@media (forced-colors:active) {');
    const lightForcedColorsStart = portfolioCss.indexOf('@media (forced-colors:active) and (prefers-color-scheme:light)');
    const printStart = portfolioCss.indexOf('@media print {');
    assert.ok(forcedColorsStart >= 0, 'Expected @media (forced-colors:active) block in src/portfolio.css');
    assert.ok(lightForcedColorsStart > forcedColorsStart, 'Expected light forced-colors block after base forced-colors block');
    assert.ok(printStart > lightForcedColorsStart, 'Expected @media print after light forced-colors block');

    const forcedColorsBlock = portfolioCss.slice(forcedColorsStart, lightForcedColorsStart);
    assert.match(
      forcedColorsBlock,
      /\.carousel-marker:focus-visible,\.carousel-track:focus-visible\s*\{\s*outline:3px solid Highlight\s*\}/
    );
    assert.match(
      forcedColorsBlock,
      /\.intro,\.quote\s*\{\s*border-bottom:1px solid CanvasText\s*\}/
    );
    assert.match(
      forcedColorsBlock,
      /\.quote,footer\s*\{\s*border-top:1px solid CanvasText\s*\}/
    );

    const lightForcedColorsBlock = portfolioCss.slice(lightForcedColorsStart, printStart);
    assert.match(
      lightForcedColorsBlock,
      /@media\s*\(forced-colors:active\)\s+and\s*\(prefers-color-scheme:light\)\s*\{\s*\.mark\.link img\s*\{\s*filter:brightness\(0\)\s*\}\s*\}/
    );

    const printBlock = portfolioCss.slice(printStart);
    assert.match(printBlock, /\.mark\s*\{\s*border:1px solid #999;\s*background:none\s*\}/);
    assert.match(printBlock, /\.mark\.link img\s*\{\s*filter:brightness\(0\)\s*\}/);
    assert.match(printBlock, /\.samples svg,\.samples svg \.accent\s*\{\s*stroke:#000\s*\}/);
    assert.match(printBlock, /\.kicker::before,h2::before\s*\{\s*background:none;\s*border:2px solid #000\s*\}/);
    assert.match(printBlock, /\.intro,\.quote\s*\{\s*border-bottom:1px solid #999\s*\}/);
    assert.match(printBlock, /\.quote,footer\s*\{\s*border-top:1px solid #999\s*\}/);
    assert.match(printBlock, /\.surname span\s*\{\s*color:#000\s*\}/);

    const chooserForcedColorsStart = chooserCss.indexOf('@media (forced-colors:active) {');
    const chooserPrintStart = chooserCss.indexOf('@media print {');
    assert.ok(chooserForcedColorsStart >= 0, 'Expected @media (forced-colors:active) block in src/resume-chooser.css');
    assert.ok(chooserPrintStart > chooserForcedColorsStart, 'Expected @media print after forced-colors in src/resume-chooser.css');
    const chooserForcedColorsBlock = chooserCss.slice(chooserForcedColorsStart, chooserPrintStart);
    assert.match(
      chooserForcedColorsBlock,
      /#resume \[data-chooser\]:focus-visible\s*\{\s*outline:3px solid Highlight\s*\}/
    );
  });

  it('enforces dark forced-colors logo inversion and print link contrast, filter reset, and pagination', () => {
    const html = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
    const portfolioCss = fs.readFileSync(path.join(ROOT_DIR, 'src/portfolio.css'), 'utf8');

    const forcedColorsStart = portfolioCss.indexOf('@media (forced-colors:active) {');
    const lightForcedColorsStart = portfolioCss.indexOf('@media (forced-colors:active) and (prefers-color-scheme:light)');
    const darkForcedColorsStart = portfolioCss.indexOf('@media (forced-colors:active) and (prefers-color-scheme:dark)');
    const printStart = portfolioCss.indexOf('@media print {');
    assert.ok(forcedColorsStart >= 0, 'Expected @media (forced-colors:active) block in src/portfolio.css');
    assert.ok(lightForcedColorsStart > forcedColorsStart, 'Expected light forced-colors block after base forced-colors block');
    assert.ok(darkForcedColorsStart > lightForcedColorsStart, 'Expected dark forced-colors block after light forced-colors block');
    assert.ok(printStart > darkForcedColorsStart, 'Expected @media print after dark forced-colors block');

    const darkForcedColorsBlock = portfolioCss.slice(darkForcedColorsStart, printStart);
    assert.match(
      darkForcedColorsBlock,
      /@media\s*\(forced-colors:active\)\s+and\s*\(prefers-color-scheme:dark\)\s*\{\s*\.mark:not\(\.link\) img\s*\{\s*filter:brightness\(0\) invert\(1\)\s*\}\s*\}/
    );

    const printBlock = portfolioCss.slice(printStart);
    assert.match(printBlock, /\.actions,\.actions a\s*\{\s*color:#000\s*\}/);
    assert.match(printBlock, /\.mark:not\(\.link\) img\s*\{\s*filter:none\s*\}/);
    assert.match(printBlock, /#earlier > div,\.code-list li\s*\{\s*break-inside:avoid\s*\}/);
    assert.match(printBlock, /h2,h3\s*\{\s*break-after:avoid\s*\}/);

    const nonLinkMarks = [...html.matchAll(/<div class="mark"><img\b/g)];
    const linkMarks = [...html.matchAll(/<div class="mark link"><img\b/g)];
    assert.equal(nonLinkMarks.length, 4, 'Expected 4 non-link employer logo wrappers');
    assert.equal(linkMarks.length, 1, 'Expected 1 .mark.link logo wrapper');
  });
});
