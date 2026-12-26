import { afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  DECISION_ANNOUNCE_DELAY_MS,
  DECISION_EXAMPLES,
  cancelDecisionAnnouncement,
  destroyDecisions,
  evaluateDecision,
  formatSliderValueText,
  initDecisions,
  resetDecisionValues,
  showExamples,
} from '../src/decisions.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const savedDocumentDesc = Object.getOwnPropertyDescriptor(globalThis, 'document');

function setDocument(value) {
  if (value === undefined) {
    delete globalThis.document;
  } else {
    Object.defineProperty(globalThis, 'document', {
      configurable: true,
      writable: true,
      value,
    });
  }
}

function createMockDom() {
  const byId = new Map();

  class MockElement {
    constructor(tag, id = '') {
      this.tagName = tag.toUpperCase();
      this.id = id;
      this.children = [];
      this.attrs = new Map();
      this.listeners = new Map();
      this.style = {
        _props: new Map(),
        setProperty: (k, v) => this.style._props.set(k, v),
      };
      this.hidden = false;
      this.textContent = '';
      this.value = '';
      this.max = 0;
      this.href = '';
      this._checkedRadio = null;
      this._fieldset = null;
      this._heading = null;
      if (id) byId.set(id, this);
    }
    get firstChild() {
      return this.children[0] ?? null;
    }
    get valueAsNumber() {
      return Number(this.value);
    }
    setAttribute(k, v) {
      this.attrs.set(k, String(v));
    }
    getAttribute(k) {
      return this.attrs.has(k) ? this.attrs.get(k) : null;
    }
    append(...nodes) {
      this.children.push(...nodes);
    }
    replaceChildren(...nodes) {
      this.children.length = 0;
      this.children.push(...nodes);
    }
    addEventListener(type, fn, options) {
      if (options?.signal?.aborted) return;
      if (!this.listeners.has(type)) this.listeners.set(type, []);
      this.listeners.get(type).push(fn);
      options?.signal?.addEventListener(
        'abort',
        () => this.removeEventListener(type, fn),
        { once: true }
      );
    }
    removeEventListener(type, fn) {
      const list = this.listeners.get(type);
      if (!list) return;
      this.listeners.set(type, list.filter((entry) => entry !== fn));
    }
    dispatch(type, event = {}) {
      for (const fn of this.listeners.get(type) ?? []) {
        fn(event);
      }
    }
    querySelector(selector) {
      if (selector === 'input:checked') return this._checkedRadio;
      if (selector === 'fieldset') return this._fieldset;
      if (selector === 'h3') return this._heading;
      return null;
    }
  }

  const picker = new MockElement('section', 'decisions');
  const fieldset = new MockElement('fieldset');
  const checkedRadio = new MockElement('input');
  checkedRadio.value = '0';
  picker._fieldset = fieldset;
  picker._checkedRadio = checkedRadio;

  const slider = new MockElement('input', 'amount');
  const streams = new MockElement('svg', 'streams');
  const signature = new MockElement('svg', 'signature');
  for (const id of ['sequence', 'question', 'situation', 'total', 'pass', 'rest', 'answer', 'decisions-status', 'related', 'unit', 'positive', 'negative', 'adjust']) {
    new MockElement(id === 'related' ? 'a' : 'span', id);
  }
  for (const [id, name] of [
    ['money-group', 'Money Group'],
    ['red-ventures', 'Red Ventures Puerto Rico'],
    ['viva-advertising', 'Viva Advertising'],
  ]) {
    const article = new MockElement('article', id);
    const h3 = new MockElement('h3');
    h3.textContent = name;
    article._heading = h3;
  }

  const doc = {
    getElementById: (id) => byId.get(id) ?? null,
    createElementNS: (_ns, tag) => new MockElement(tag),
  };

  return { doc, picker, fieldset, checkedRadio, slider, streams, signature, byId };
}

afterEach(() => {
  destroyDecisions();
  resetDecisionValues();
  if (savedDocumentDesc) {
    Object.defineProperty(globalThis, 'document', savedDocumentDesc);
  } else {
    delete globalThis.document;
  }
});

describe('decisions interactive explorer', () => {
  it('is SSR-safe when document is unavailable', () => {
    setDocument(undefined);
    assert.equal(initDecisions(), false);
    assert.doesNotThrow(() => showExamples(false));
  });

  it('evaluates all three scenarios across EN/ES boundaries and clamps invalid inputs', () => {
    assert.equal(DECISION_EXAMPLES.length, 3);
    const source = fs.readFileSync(path.join(ROOT_DIR, 'src/decisions.js'), 'utf8');
    assert.equal(/[\u201c\u201d]/.test(source), false, 'decisions.js must use straight double quotes');

    const zeroEn = evaluateDecision(0, 0, false);
    assert.match(zeroEn.answer, /undefined/);
    assert.equal(zeroEn.valueText, '0 qualified, 60 unqualified');

    const targetEs = evaluateDecision(0, 48, true);
    assert.match(targetEs.answer, /^\$25 por contacto calificado\. Justo en la meta\.$/);
    assert.equal(targetEs.valueText, '48 calificados, 12 sin calificar');

    const clampedLow = evaluateDecision(0, -10, false);
    assert.equal(clampedLow.n, 0);
    assert.equal(clampedLow.other, 60);

    const clampedHigh = evaluateDecision(0, 999, false);
    assert.equal(clampedHigh.n, 60);
    assert.match(clampedHigh.answer, /^\$20 per qualified lead\. Below target\.$/);

    const fallbackValue = evaluateDecision(1, 'not-a-number', false);
    assert.equal(fallbackValue.n, 32);
    assert.match(fallbackValue.answer, /38 left midway/);

    const tieEs = evaluateDecision(1, 40, true);
    assert.match(tieEs.answer, /Perdimos 30 en cada paso/);

    const overCapEn = evaluateDecision(2, 24, false);
    assert.match(overCapEn.answer, /6 over capacity/);
    assert.equal(
      overCapEn.valueText,
      formatSliderValueText(overCapEn.n, overCapEn.other, overCapEn.labels)
    );
  });

  it('draws portrait threads, updates DOM state, and reuses stream branch groups across updates', () => {
    const { doc, picker, fieldset, checkedRadio, slider, streams, signature, byId } = createMockDom();
    setDocument(doc);

    assert.equal(initDecisions(), true);
    assert.equal(initDecisions(), false);
    assert.equal(signature.getAttribute('viewBox'), '-96 0 632 390');
    assert.equal(signature.children.length, 46);
    assert.equal(signature.children.filter((node) => node.getAttribute('class') === 'pulse').length, 4);

    showExamples(false);
    assert.equal(picker.hidden, false);
    assert.equal(streams.children.length, 2);
    const [firstBranch, secondBranch] = streams.children;
    assert.equal(byId.get('sequence').textContent, '01 / 03');
    assert.equal(byId.get('pass').textContent, 48);
    assert.equal(byId.get('rest').textContent, 12);
    assert.equal(byId.get('related').href, '#money-group');
    assert.equal(slider.getAttribute('aria-valuetext'), '48 qualified, 12 unqualified');

    checkedRadio.value = '1';
    fieldset.dispatch('change');
    assert.equal(streams.children[0], firstBranch);
    assert.equal(streams.children[1], secondBranch);
    assert.equal(byId.get('sequence').textContent, '02 / 03');
    assert.equal(slider.max, 70);
    assert.equal(byId.get('related').href, '#red-ventures');

    slider.value = '40';
    slider.dispatch('input');
    assert.match(byId.get('answer').textContent, /Both steps lost 30/);
    assert.equal(byId.get('pass').textContent, 40);
    assert.equal(byId.get('rest').textContent, 30);
    assert.equal(DECISION_EXAMPLES[1].value, 32);

    showExamples(true);
    assert.equal(streams.children[0], firstBranch);
    assert.equal(streams.children[1], secondBranch);
    assert.match(byId.get('answer').textContent, /Perdimos 30/);
    assert.equal(byId.get('related').textContent, 'Mi trabajo en Red Ventures Puerto Rico');
    assert.equal(slider.getAttribute('aria-valuetext'), '40 terminaron, 30 salieron');
  });

  it('detaches input and change listeners cleanly on destroyDecisions() and allows re-init', () => {
    const { doc, picker, fieldset, checkedRadio, slider, byId } = createMockDom();
    setDocument(doc);

    assert.equal(initDecisions(), true);
    showExamples(false);
    assert.equal(destroyDecisions(picker), true);
    assert.equal(destroyDecisions(picker), false);

    slider.value = '10';
    slider.dispatch('input');
    assert.equal(byId.get('pass').textContent, 48);

    checkedRadio.value = '1';
    fieldset.dispatch('change');
    assert.equal(byId.get('sequence').textContent, '01 / 03');

    assert.equal(initDecisions(), true);
    fieldset.dispatch('change');
    assert.equal(byId.get('sequence').textContent, '02 / 03');
  });

  it('debounces slider live announcements, flushes on change, deduplicates verdicts, and cancels on topic/locale/teardown', (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const { doc, picker, fieldset, checkedRadio, slider, byId } = createMockDom();
    setDocument(doc);

    assert.equal(initDecisions(), true);
    showExamples(false);
    const status = byId.get('decisions-status');
    assert.equal(byId.get('sequence').textContent, `01 / 0${DECISION_EXAMPLES.length}`);
    assert.equal(status.textContent, '');

    // Rapid slider input updates visual #answer immediately while debouncing #decisions-status.
    slider.value = '40';
    slider.dispatch('input');
    assert.match(byId.get('answer').textContent, /^\$30 per qualified lead/);
    assert.equal(status.textContent, '');

    t.mock.timers.tick(DECISION_ANNOUNCE_DELAY_MS - 1);
    assert.equal(status.textContent, '');

    slider.value = '30';
    slider.dispatch('input');
    assert.match(byId.get('answer').textContent, /^\$40 per qualified lead/);
    assert.equal(status.textContent, '');

    t.mock.timers.tick(DECISION_ANNOUNCE_DELAY_MS - 1);
    assert.equal(status.textContent, '');

    t.mock.timers.tick(1);
    assert.match(status.textContent, /^\$40 per qualified lead/);

    // Switching topic cancels a pending slider timer and immediately announces question + answer.
    slider.value = '20';
    slider.dispatch('input');
    assert.match(status.textContent, /^\$40 per qualified lead/);

    checkedRadio.value = '1';
    fieldset.dispatch('change');
    assert.equal(
      status.textContent,
      `${DECISION_EXAMPLES[1].question[0]} ${byId.get('answer').textContent}`
    );

    t.mock.timers.tick(DECISION_ANNOUNCE_DELAY_MS);
    assert.equal(
      status.textContent,
      `${DECISION_EXAMPLES[1].question[0]} ${byId.get('answer').textContent}`
    );

    // Flushes immediately on change and skips duplicate announcement when verdict text is unchanged.
    slider.value = '41';
    slider.dispatch('change');
    const firstAbove = byId.get('answer').textContent;
    assert.match(firstAbove, /before signup/);
    assert.equal(status.textContent, firstAbove);

    status.textContent = '';
    slider.value = '42';
    slider.dispatch('change');
    assert.equal(byId.get('answer').textContent, firstAbove);
    assert.equal(status.textContent, '');

    // Switching topic in Spanish announces Spanish question + answer immediately.
    showExamples(true);
    assert.equal(status.textContent, '');
    checkedRadio.value = '2';
    fieldset.dispatch('change');
    assert.equal(
      status.textContent,
      `${DECISION_EXAMPLES[2].question[1]} ${byId.get('answer').textContent}`
    );

    // Language toggle cancels pending debounce timer so stale text never writes.
    slider.value = '18';
    slider.dispatch('input');
    showExamples(false);
    t.mock.timers.tick(DECISION_ANNOUNCE_DELAY_MS);
    assert.equal(status.textContent, '');

    // Teardown cancels pending debounce timer so nothing writes after destroyDecisions().
    slider.value = '20';
    slider.dispatch('input');
    assert.equal(destroyDecisions(picker), true);
    t.mock.timers.tick(DECISION_ANNOUNCE_DELAY_MS);
    assert.equal(status.textContent, '');
  });

  it('cancels pending announcements without clearing settled state and suppresses inert or modal-blocked announcements', (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const { doc, picker, slider, byId } = createMockDom();
    let inertAncestor = null;
    const status = byId.get('decisions-status');
    status.closest = (selector) => (selector === '[inert]' ? inertAncestor : null);
    const dialog = { open: false };
    const baseGetById = doc.getElementById;
    doc.getElementById = (id) => (id === 'resume-dialog' ? dialog : baseGetById(id));
    doc.querySelector = (selector) => (selector === 'dialog[open]' && dialog.open ? dialog : null);
    setDocument(doc);

    assert.equal(initDecisions(), true);
    showExamples(false);

    // Establish a settled announcement, then cancel a pending debounced change without clearing lastAnnounced.
    slider.value = '40';
    slider.dispatch('change');
    const settled = status.textContent;
    assert.match(settled, /^\$30 per qualified lead/);

    slider.value = '20';
    slider.dispatch('input');
    cancelDecisionAnnouncement();
    t.mock.timers.tick(DECISION_ANNOUNCE_DELAY_MS);
    assert.equal(status.textContent, settled);

    // Re-emitting the settled verdict must remain deduplicated after cancelDecisionAnnouncement().
    status.textContent = '';
    slider.value = '40';
    slider.dispatch('change');
    assert.equal(status.textContent, '');

    // While #resume-dialog is open, immediate and debounced announcements are suppressed without advancing lastAnnounced.
    dialog.open = true;
    slider.value = '30';
    slider.dispatch('change');
    const blockedVerdict = byId.get('answer').textContent;
    assert.match(blockedVerdict, /^\$40 per qualified lead/);
    assert.equal(status.textContent, '');

    slider.value = '20';
    slider.dispatch('input');
    t.mock.timers.tick(DECISION_ANNOUNCE_DELAY_MS);
    assert.equal(status.textContent, '');

    // Once the dialog closes, the previously suppressed verdict announces cleanly.
    dialog.open = false;
    slider.value = '30';
    slider.dispatch('change');
    assert.equal(status.textContent, blockedVerdict);

    // When #decisions-status sits inside an [inert] ancestor, announcements are suppressed until no longer inert.
    status.textContent = '';
    inertAncestor = { nodeName: 'MAIN' };
    slider.value = '60';
    slider.dispatch('change');
    const inertVerdict = byId.get('answer').textContent;
    assert.match(inertVerdict, /^\$20 per qualified lead/);
    assert.equal(status.textContent, '');

    inertAncestor = null;
    slider.value = '60';
    slider.dispatch('change');
    assert.equal(status.textContent, inertVerdict);

    assert.equal(destroyDecisions(picker), true);
  });

  it('skips redundant empty-string #decisions-status writes in showExamples while still clearing stale text', () => {
    const { doc, picker, slider, byId } = createMockDom();
    const status = byId.get('decisions-status');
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
    setDocument(doc);

    assert.equal(initDecisions(), true);
    showExamples(false);
    showExamples(true);
    assert.equal(statusValue, '');
    assert.equal(statusWrites, 0);

    slider.value = '40';
    slider.dispatch('change');
    assert.equal(statusWrites, 1);
    assert.match(statusValue, /^\$30 por contacto calificado/);

    showExamples(false);
    assert.equal(statusWrites, 2);
    assert.equal(statusValue, '');

    assert.equal(destroyDecisions(picker), true);
  });
});
