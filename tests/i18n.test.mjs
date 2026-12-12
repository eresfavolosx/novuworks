import { afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { PROFILE } from '../src/data.js';
import {
  DEFAULT_LANG,
  I18N_HTML_ALLOWED_ATTRS,
  I18N_HTML_ALLOWED_ELEMENTS,
  I18N_STRINGS,
  SUPPORTED_LANGS,
  getLanguage,
  resolveInitialLanguage,
  setSafeI18nHtml,
  switchLanguage,
  t,
  updateDomTranslations,
  updateProfileDataForLanguage,
} from '../src/i18n.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VOID_TAGS = new Set(['br', 'hr', 'img', 'input', 'meta', 'link']);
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

function parseAttrs(raw) {
  const attrs = new Map();
  const attrRe = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match;
  while ((match = attrRe.exec(raw)) !== null) {
    attrs.set(match[1].toLowerCase(), match[2] ?? match[3] ?? match[4] ?? '');
  }
  return attrs;
}

function parseMockHtmlInto(root, html, doc) {
  root.childNodes.length = 0;
  const stack = [root];
  const tokenRe = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)([^>]*?)(\/?)>/g;
  let lastIndex = 0;
  let match;

  while ((match = tokenRe.exec(html)) !== null) {
    if (match.index > lastIndex) {
      stack[stack.length - 1].appendChild(doc.createTextNode(html.slice(lastIndex, match.index)));
    }
    const isClose = match[1] === '/';
    const tag = match[2].toLowerCase();
    const rawAttrs = match[3] || '';
    const isSelfClosing = match[4] === '/' || VOID_TAGS.has(tag);

    if (isClose) {
      for (let i = stack.length - 1; i >= 1; i--) {
        if (stack[i].localName === tag) {
          stack.length = i;
          break;
        }
      }
    } else {
      const el = doc.createElement(tag);
      for (const [k, v] of parseAttrs(rawAttrs)) {
        el.setAttribute(k, v);
      }
      stack[stack.length - 1].appendChild(el);
      if (!isSelfClosing) {
        stack.push(el);
      }
    }
    lastIndex = tokenRe.lastIndex;
  }

  if (lastIndex < html.length) {
    stack[stack.length - 1].appendChild(doc.createTextNode(html.slice(lastIndex)));
  }
}

function createMockDocument() {
  class MockClassList {
    constructor(initial = []) {
      this._set = new Set(initial);
    }
    add(...names) {
      names.forEach((n) => this._set.add(n));
    }
    remove(...names) {
      names.forEach((n) => this._set.delete(n));
    }
    contains(name) {
      return this._set.has(name);
    }
  }

  class MockNode {
    constructor(nodeType, ownerDocument) {
      this.nodeType = nodeType;
      this.ownerDocument = ownerDocument;
      this.childNodes = [];
    }
    get firstChild() {
      return this.childNodes[0] ?? null;
    }
    appendChild(node) {
      if (node.nodeType === 11) {
        const children = [...node.childNodes];
        node.childNodes.length = 0;
        this.childNodes.push(...children);
      } else {
        this.childNodes.push(node);
      }
      return node;
    }
    removeChild(node) {
      const idx = this.childNodes.indexOf(node);
      if (idx >= 0) this.childNodes.splice(idx, 1);
      return node;
    }
    replaceChildren(...nodes) {
      this.childNodes.length = 0;
      nodes.forEach((n) => {
        if (typeof n === 'string') {
          this.appendChild(this.ownerDocument.createTextNode(n));
        } else {
          this.appendChild(n);
        }
      });
    }
  }

  class MockText extends MockNode {
    constructor(text, ownerDocument) {
      super(3, ownerDocument);
      this.nodeValue = String(text);
    }
    get textContent() {
      return this.nodeValue;
    }
  }

  class MockFragment extends MockNode {
    constructor(ownerDocument) {
      super(11, ownerDocument);
    }
  }

  class MockElement extends MockNode {
    constructor(tagName, ownerDocument, options = {}) {
      super(1, ownerDocument);
      this.localName = tagName.toLowerCase();
      this.tagName = tagName.toUpperCase();
      this._attrs = new Map(Object.entries(options.attrs || {}));
      this._text = options.text ?? '';
      this.classList = new MockClassList(options.classes || []);
      this._rawInnerHtmlWrites = 0;
      this._content = this.localName === 'template' ? new MockFragment(ownerDocument) : null;
    }
    get content() {
      return this._content;
    }
    get textContent() {
      if (this.childNodes.length) {
        return this.childNodes.map((c) => c.textContent).join('');
      }
      return this._text;
    }
    set textContent(val) {
      this.childNodes.length = 0;
      this._text = String(val);
    }
    get innerHTML() {
      return this.childNodes
        .map((c) => {
          if (c.nodeType === 3) return c.nodeValue;
          const attrStr = [...c._attrs.entries()].map(([k, v]) => ` ${k}="${v}"`).join('');
          return VOID_TAGS.has(c.localName)
            ? `<${c.localName}${attrStr}>`
            : `<${c.localName}${attrStr}>${c.innerHTML}</${c.localName}>`;
        })
        .join('');
    }
    set innerHTML(val) {
      this._rawInnerHtmlWrites += 1;
      if (this.localName === 'template') {
        parseMockHtmlInto(this._content, String(val), this.ownerDocument);
      } else {
        this._text = String(val);
      }
    }
    hasAttribute(name) {
      return this._attrs.has(name);
    }
    getAttribute(name) {
      return this._attrs.has(name) ? this._attrs.get(name) : null;
    }
    setAttribute(name, value) {
      this._attrs.set(name, String(value));
    }
    querySelector(selector) {
      if (selector.startsWith('.')) {
        const cls = selector.slice(1);
        return this.childNodes.find((c) => c.nodeType === 1 && c.classList.contains(cls)) ?? null;
      }
      return null;
    }
  }

  const elements = [];
  const doc = {
    title: '',
    documentElement: { lang: 'en' },
    createElement(tag) {
      return new MockElement(tag, doc);
    },
    createTextNode(text) {
      return new MockText(text, doc);
    },
    createDocumentFragment() {
      return new MockFragment(doc);
    },
    registerElement(el) {
      elements.push(el);
      return el;
    },
    querySelectorAll(selector) {
      const attrMatch = selector.match(/^\[([a-zA-Z0-9_-]+)\]$/);
      if (!attrMatch) return [];
      const attr = attrMatch[1];
      return elements.filter((el) => el.hasAttribute(attr));
    },
    getElementById(id) {
      return elements.find((el) => el.getAttribute('id') === id) ?? null;
    },
  };

  return { doc, MockElement };
}

afterEach(() => {
  restoreGlobals();
  updateProfileDataForLanguage(DEFAULT_LANG);
  updateDomTranslations(DEFAULT_LANG);
});

describe('i18n dictionary, HTML accessibility, and sanitization', () => {
  it('maintains exact EN/ES key parity, non-empty strings, and straight double quotes', () => {
    const enKeys = Object.keys(I18N_STRINGS.en);
    const esKeys = Object.keys(I18N_STRINGS.es);

    assert.deepEqual(
      enKeys.filter((k) => !(k in I18N_STRINGS.es)),
      [],
      'Missing ES translations for EN keys'
    );
    assert.deepEqual(
      esKeys.filter((k) => !(k in I18N_STRINGS.en)),
      [],
      'Missing EN translations for ES keys'
    );

    for (const lang of SUPPORTED_LANGS) {
      for (const [key, val] of Object.entries(I18N_STRINGS[lang])) {
        assert.equal(typeof val, 'string', `${lang}.${key} must be a string`);
        assert.ok(val.trim().length > 0, `${lang}.${key} must be non-empty`);
      }
    }

    for (const relPath of ['index.html', 'studio.html', 'src/i18n.js', 'src/data.js']) {
      const content = fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf8');
      assert.equal(/[\u201c\u201d]/.test(content), false, `${relPath} must use straight double quotes`);
    }
  });

  it('resolves every studio.html i18n reference and satisfies HTML/ARIA accessibility rules', () => {
    const html = fs.readFileSync(path.join(ROOT_DIR, 'studio.html'), 'utf8');
    const htmlAttrs = [
      ...html.matchAll(/data-i18n(?:-(?:title|aria-label|placeholder))?="([^"]+)"/g),
    ].map((m) => m[1]);

    assert.ok(htmlAttrs.includes('projects_title') && htmlAttrs.includes('nav_overview'), 'Expected studio and portfolio navigation copy');
    for (const key of htmlAttrs) {
      assert.ok(key in I18N_STRINGS.en, `Missing EN key for studio.html attr: ${key}`);
      assert.ok(key in I18N_STRINGS.es, `Missing ES key for studio.html attr: ${key}`);
    }

    const htmlKeys = new Set(
      [...html.matchAll(/data-i18n="([^"]+)"[^>]*data-i18n-html="true"/g)].map((m) => m[1])
    );
    const allowedTagSet = new Set(I18N_HTML_ALLOWED_ELEMENTS);
    const allowedAttrSet = new Set(I18N_HTML_ALLOWED_ATTRS);
    for (const key of htmlKeys) {
      for (const lang of SUPPORTED_LANGS) {
        const snippet = I18N_STRINGS[lang][key];
        for (const tagMatch of snippet.matchAll(/<\/?([a-zA-Z][a-zA-Z0-9-]*)([^>]*)>/g)) {
          const tag = tagMatch[1].toLowerCase();
          assert.ok(allowedTagSet.has(tag), `${lang}.${key} uses disallowed HTML tag <${tag}>`);
          if (!tagMatch[0].startsWith('</')) {
            for (const attr of parseAttrs(tagMatch[2]).keys()) {
              assert.ok(allowedAttrSet.has(attr), `${lang}.${key} uses disallowed attribute ${attr}`);
            }
          }
        }
      }
    }

    const svgs = [...html.matchAll(/<svg\b[^>]*>/g)].map((m) => m[0]);
    const unhiddenSvgs = svgs.filter((tag) => !/aria-hidden="true"/.test(tag) && !/role="img"/.test(tag));
    assert.deepEqual(unhiddenSvgs, [], 'Every <svg> in studio.html must declare aria-hidden="true" or role="img"');

    // No redundant "navigation" / "navegación" role words in <nav> accessible names
    for (const lang of SUPPORTED_LANGS) {
      assert.equal(/navigation|navegaci[oó]n/i.test(I18N_STRINGS[lang].nav_primary_label), false);
      assert.equal(/navigation|navegaci[oó]n/i.test(I18N_STRINGS[lang].nav_drawer_label), false);
    }

    // #btn-tailor-experience accessible name comes from visible label (no stale hardcoded aria-label)
    const tailorBtnMatch = html.match(/<button[^>]*id="btn-tailor-experience"[^>]*>/);
    assert.ok(tailorBtnMatch, 'Expected #btn-tailor-experience in studio.html');
    assert.equal(/aria-label=/.test(tailorBtnMatch[0]), false);

    // WCAG 2.5.3 Label in Name across EN and ES header/visualizer controls
    const labelPairs = [
      ['tools_label', 'tools_aria'],
      ['pr_roots_label', 'pr_roots_aria'],
      ['visualizer_label', 'visualizer_aria'],
      ['theme_label', 'theme_aria'],
      ['cmd_text_label', 'cmd_aria'],
      ['audio_label', 'audio_aria'],
      ['menu_label', 'menu_aria'],
      ['viz_exit_btn', 'viz_exit_aria'],
    ];
    for (const lang of SUPPORTED_LANGS) {
      for (const [visibleKey, ariaKey] of labelPairs) {
        const visibleText = I18N_STRINGS[lang][visibleKey].toLowerCase();
        const ariaText = I18N_STRINGS[lang][ariaKey].toLowerCase();
        assert.ok(
          ariaText.includes(visibleText),
          `${lang}.${ariaKey} ("${I18N_STRINGS[lang][ariaKey]}") must contain visible label "${I18N_STRINGS[lang][visibleKey]}"`
        );
      }
    }
  });

  it('keeps EN and ES profile snapshots isolated across switches and mutations', () => {
    const initialEnSummary = PROFILE.summary;
    const initialEnStatLabel = PROFILE.headlineStats[0].label;

    updateProfileDataForLanguage('es');
    assert.equal(PROFILE.summary, I18N_STRINGS.es ? PROFILE.summary : '');
    assert.notEqual(PROFILE.summary, initialEnSummary);

    // Mutate runtime PROFILE aggressively while in Spanish mode
    PROFILE.headlineStats[0].label = 'MUTATED_RUNTIME_STAT';
    PROFILE.roleVariants.master.experiences[0].company = 'MUTATED_COMPANY';

    updateProfileDataForLanguage('en');
    assert.equal(PROFILE.summary, initialEnSummary);
    assert.equal(PROFILE.headlineStats[0].label, initialEnStatLabel);
    assert.equal(PROFILE.roleVariants.master.experiences[0].company, 'Money Group');

    // Re-applying Spanish restores uncorrupted Spanish snapshot
    updateProfileDataForLanguage('es');
    assert.notEqual(PROFILE.headlineStats[0].label, 'MUTATED_RUNTIME_STAT');
    assert.equal(PROFILE.roleVariants.master.experiences[0].company, 'Money Group');
  });

  it('sanitizes i18n HTML with native Element.prototype.setHTML when available', () => {
    const calls = [];
    function FakeElement() {}
    FakeElement.prototype.setHTML = function (html, opts) {
      calls.push({ el: this, html, opts });
    };
    setGlobal('Element', FakeElement);

    const target = new FakeElement();
    setSafeI18nHtml(target, '<strong>Safe</strong>');

    assert.equal(calls.length, 1);
    assert.equal(calls[0].html, '<strong>Safe</strong>');
    assert.deepEqual(calls[0].opts, {
      sanitizer: {
        elements: I18N_HTML_ALLOWED_ELEMENTS,
        attributes: I18N_HTML_ALLOWED_ATTRS,
      },
    });
  });

  it('sanitizes untrusted HTML via inert <template> + replaceChildren fallback when setHTML is absent', () => {
    const { doc } = createMockDocument();
    const target = doc.createElement('h1');

    setSafeI18nHtml(
      target,
      '<script>alert(1)</script><img src="x" onerror="xss()" />' +
        '<span class="editorial-serif" onclick="steal()" style="color:red">Hello</span>' +
        '<br /><kbd class="intro-kbd">ENTER</kbd> <code>@eresfavolosx</code> <em>ok</em>'
    );

    assert.equal(target._rawInnerHtmlWrites, 0, 'Must never assign innerHTML directly on live element');
    assert.equal(
      target.innerHTML,
      '<span class="editorial-serif">Hello</span><br><kbd class="intro-kbd">ENTER</kbd> <code>@eresfavolosx</code> <em>ok</em>'
    );
  });

  it('handles SSR safety, DOM updates, document.title, and language events cleanly', () => {
    setGlobal('window', undefined);
    setGlobal('document', undefined);
    setGlobal('localStorage', undefined);

    assert.equal(resolveInitialLanguage(), 'en');
    assert.equal(updateDomTranslations('fr'), 'en');
    assert.equal(getLanguage(), 'en');

    const { doc, MockElement } = createMockDocument();
    const dispatched = [];
    const storage = new Map();

    setGlobal('document', doc);
    setGlobal('window', {
      location: { search: '?lang=es' },
      dispatchEvent: (evt) => dispatched.push(evt),
    });
    setGlobal('localStorage', {
      getItem: (k) => storage.get(k) ?? null,
      setItem: (k, v) => storage.set(k, String(v)),
    });
    setGlobal(
      'CustomEvent',
      class {
        constructor(type, init) {
          this.type = type;
          this.detail = init?.detail;
        }
      }
    );

    assert.equal(resolveInitialLanguage(), 'es');

    const navEl = doc.registerElement(new MockElement('nav', doc, { attrs: { 'data-i18n-aria-label': 'nav_primary_label' } }));
    const htmlHeading = doc.registerElement(
      new MockElement('h1', doc, { attrs: { 'data-i18n': 'hero_title', 'data-i18n-html': 'true' } })
    );
    const titleBtn = doc.registerElement(new MockElement('button', doc, { attrs: { 'data-i18n-title': 'tools_title' } }));
    const inputEl = doc.registerElement(new MockElement('input', doc, { attrs: { 'data-i18n-placeholder': 'cmd_text_label' } }));
    const langBtn = doc.registerElement(new MockElement('button', doc, { attrs: { id: 'btn-lang-toggle' } }));
    const enCode = new MockElement('span', doc, { classes: ['lang-code-en', 'active'] });
    const esCode = new MockElement('span', doc, { classes: ['lang-code-es'] });
    langBtn.appendChild(enCode);
    langBtn.appendChild(esCode);

    const switched = switchLanguage('es');
    assert.equal(switched, 'es');
    assert.equal(storage.get('nov_lang'), 'es');
    assert.equal(doc.documentElement.lang, 'es');
    assert.equal(doc.title, I18N_STRINGS.es.page_title);
    assert.equal(navEl.getAttribute('aria-label'), I18N_STRINGS.es.nav_primary_label);
    assert.equal(titleBtn.getAttribute('title'), I18N_STRINGS.es.tools_title);
    assert.equal(inputEl.getAttribute('placeholder'), I18N_STRINGS.es.cmd_text_label);
    assert.ok(htmlHeading.innerHTML.includes('<span class="editorial-serif">'));
    assert.equal(enCode.classList.contains('active'), false);
    assert.equal(esCode.classList.contains('active'), true);
    assert.equal(dispatched.length, 1);
    assert.equal(dispatched[0].type, 'novu:language-changed');
    assert.deepEqual(dispatched[0].detail, { lang: 'es' });
    assert.equal(t('nav_overview'), I18N_STRINGS.es.nav_overview);
  });
});
