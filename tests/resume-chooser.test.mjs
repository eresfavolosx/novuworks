import { afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith('.css')) {
      return { format: 'module', shortCircuit: true, source: '' };
    }
    return nextLoad(url, context);
  },
});

const {
  RESUME_ROLES,
  RESUME_SECTORS,
  buildResumeSelection,
  clampSelectionIndex,
  initChooser,
} = await import('../src/resume-chooser.js');

const savedDocDesc = Object.getOwnPropertyDescriptor(globalThis, 'document');
const savedDialogDesc = Object.getOwnPropertyDescriptor(globalThis, 'HTMLDialogElement');

function restoreDocument() {
  if (savedDocDesc) {
    Object.defineProperty(globalThis, 'document', savedDocDesc);
  } else {
    delete globalThis.document;
  }
  if (savedDialogDesc) {
    Object.defineProperty(globalThis, 'HTMLDialogElement', savedDialogDesc);
  } else {
    delete globalThis.HTMLDialogElement;
  }
}

function createMockElement(tagName, { id = '', href = '', download = '', text = '' } = {}) {
  const listeners = new Map();
  const attrs = new Map();
  const children = [];

  return {
    tagName: tagName.toUpperCase(),
    id,
    href,
    download,
    textContent: text,
    hidden: false,
    open: false,
    returnValue: '',
    scrollTop: 120,
    type: '',
    name: '',
    value: '',
    htmlFor: '',
    checked: false,
    children,
    focusCalls: 0,
    showModalCalls: 0,
    closeCalls: 0,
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
      const evt = {
        type,
        defaultPrevented: false,
        ctrlKey: false,
        metaKey: false,
        shiftKey: false,
        altKey: false,
        button: 0,
        preventDefault() {
          this.defaultPrevented = true;
        },
        ...event,
      };
      for (const fn of [...(listeners.get(type) ?? [])]) {
        fn(evt);
      }
      return evt;
    },
    listenerCount(type) {
      return (listeners.get(type) ?? []).length;
    },
    setAttribute(name, value) {
      attrs.set(name, String(value));
    },
    getAttribute(name) {
      return attrs.get(name) ?? null;
    },
    focus() {
      this.focusCalls += 1;
    },
    showModal() {
      this.open = true;
      this.showModalCalls += 1;
    },
    close() {
      this.open = false;
      this.closeCalls += 1;
      this.dispatch('close');
    },
    replaceChildren(...nodes) {
      children.length = 0;
      children.push(...nodes);
    },
    contains(node) {
      return children.includes(node);
    },
  };
}

function createChooserFixture({ lang = 'en' } = {}) {
  const byId = new Map();
  const ids = [
    'resume-dialog',
    'preferences',
    'roles',
    'sectors',
    'match',
    'preview-pdf',
    'save-pdf',
    'skip-survey',
    'chooser',
    'chooser-title',
    'postcard',
    'thanks',
    'personal',
    'example',
    'schedule',
    'retry-pdf',
    'dismiss',
    'choose-again',
  ];
  for (const id of ids) {
    byId.set(id, createMockElement('div', { id }));
  }

  const dialog = byId.get('resume-dialog');
  const form = byId.get('preferences');
  const rolesGroup = byId.get('roles');
  const sectorsGroup = byId.get('sectors');

  form.elements = {
    roles: {
      get value() {
        return rolesGroup.children.find((node) => node.tagName === 'INPUT' && node.checked)?.value ?? '0';
      },
    },
    sectors: {
      get value() {
        return sectorsGroup.children.find((node) => node.tagName === 'INPUT' && node.checked)?.value ?? '0';
      },
    },
  };

  const general = createMockElement('a', {
    href: '/assets/resumes/Fabian_Velez_Resume_Product_Marketing_AI.pdf?v=test',
    download: 'Fabian_Velez_Vicente_Resume.pdf',
  });
  const triggerBtn = createMockElement('button');
  triggerBtn.hidden = true;
  const directLinks = [0, 1, 2].map((i) =>
    createMockElement('a', {
      href: `/assets/resumes/direct-${i + 1}.pdf`,
      download: `Direct_${i + 1}.pdf`,
    })
  );

  const doc = {
    documentElement: { lang },
    getElementById: (key) => byId.get(key) ?? null,
    querySelector: (selector) => (selector === '.download' ? general : null),
    querySelectorAll: (selector) => {
      if (selector === '[data-chooser]') return [triggerBtn];
      if (selector === '.resume-links a') return directLinks;
      return [];
    },
    createElement: (tag) => createMockElement(tag),
  };

  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    writable: true,
    value: doc,
  });

  return {
    doc,
    byId,
    dialog,
    form,
    rolesGroup,
    sectorsGroup,
    general,
    triggerBtn,
    directLinks,
    setRadioChoice(groupName, index) {
      const group = groupName === 'roles' ? rolesGroup : sectorsGroup;
      for (const node of group.children) {
        if (node.tagName === 'INPUT') {
          node.checked = node.value === String(index);
        }
      }
      form.dispatch('change');
    },
  };
}

afterEach(() => {
  restoreDocument();
});

describe('resume-chooser helpers and lifecycle', () => {
  it('clamps selection indices safely across bounds and non-finite inputs', () => {
    assert.equal(clampSelectionIndex(0, 6), 0);
    assert.equal(clampSelectionIndex('4', 6), 4);
    assert.equal(clampSelectionIndex(2.6, 6), 3);
    assert.equal(clampSelectionIndex(-3, 6), 0);
    assert.equal(clampSelectionIndex(99, 6), 5);
    assert.equal(clampSelectionIndex(Number.NaN, 6), 0);
    assert.equal(clampSelectionIndex(undefined, 6), 0);
    assert.equal(clampSelectionIndex(2, 0), 0);
  });

  it('builds localized selection metadata and ASCII download names in EN and ES', () => {
    const general = {
      href: '/assets/resumes/Fabian_Velez_Resume_Product_Marketing_AI.pdf',
      download: 'Fabian_Velez_Vicente_Resume.pdf',
    };

    const enGeneral = buildResumeSelection(0, 0, false, general);
    assert.deepEqual(enGeneral, {
      role: 0,
      sector: 0,
      focusLabel: '',
      matchLabel: 'General résumé',
      href: general.href,
      download: general.download,
    });

    const esGeneral = buildResumeSelection(0, 0, true, general);
    assert.equal(esGeneral.matchLabel, 'Résumé general');
    assert.equal(esGeneral.href, general.href);
    assert.equal(esGeneral.download, general.download);

    const roleOnly = buildResumeSelection(1, 0, true, general);
    assert.equal(roleOnly.focusLabel, RESUME_ROLES[1][1]);
    assert.equal(roleOnly.href, '/assets/resumes/tailored/1-0.pdf');
    assert.equal(roleOnly.download, 'Fabian_Velez_Vicente_Strategy_operations.pdf');

    const sectorOnly = buildResumeSelection(0, 5, false, general);
    assert.equal(sectorOnly.focusLabel, RESUME_SECTORS[5][0]);
    assert.equal(sectorOnly.href, '/assets/resumes/tailored/0-5.pdf');
    assert.equal(sectorOnly.download, 'Fabian_Velez_Vicente_Nonprofit_civic_tech.pdf');

    const enPair = buildResumeSelection(4, 2, false, general);
    assert.equal(enPair.focusLabel, 'Product · Education');
    assert.equal(enPair.href, '/assets/resumes/tailored/4-2.pdf');
    assert.equal(enPair.download, 'Fabian_Velez_Vicente_Product_Education.pdf');

    const esPair = buildResumeSelection(4, 2, true, general);
    assert.equal(esPair.focusLabel, 'Producto · Educación');
    assert.equal(esPair.href, '/assets/resumes/tailored/4-2.pdf');
    assert.equal(esPair.download, 'Fabian_Velez_Vicente_Product_Education.pdf');

    const clamped = buildResumeSelection(99, -2, false, general);
    assert.equal(clamped.role, RESUME_ROLES.length - 1);
    assert.equal(clamped.sector, 0);
  });

  it('returns an SSR-safe no-op chooser when document is unavailable', () => {
    delete globalThis.document;
    const chooser = initChooser();
    assert.equal(typeof chooser, 'function');
    assert.equal(typeof chooser.updateLocale, 'function');
    assert.equal(typeof chooser.destroy, 'function');
    chooser();
    chooser.updateLocale(true);
    chooser.destroy();
  });

  it('manages trigger, form selection, postcard transitions, shortcuts, and close resets', () => {
    const fixture = createChooserFixture({ lang: 'en' });
    const chooser = initChooser();

    assert.equal(fixture.triggerBtn.hidden, false);
    assert.equal(fixture.triggerBtn.getAttribute('aria-haspopup'), 'dialog');

    const openEvent = fixture.triggerBtn.dispatch('click');
    assert.equal(openEvent.defaultPrevented, true);
    assert.equal(fixture.dialog.open, true);
    assert.equal(fixture.dialog.showModalCalls, 1);
    assert.equal(fixture.dialog.getAttribute('aria-labelledby'), 'chooser-title');
    assert.equal(fixture.dialog.scrollTop, 0);
    assert.equal(fixture.byId.get('chooser-title').focusCalls, 1);
    assert.equal(fixture.rolesGroup.children.filter((n) => n.tagName === 'INPUT').length, RESUME_ROLES.length);
    assert.equal(fixture.sectorsGroup.children.filter((n) => n.tagName === 'INPUT').length, RESUME_SECTORS.length);
    assert.equal(fixture.byId.get('match').textContent, 'General résumé');

    fixture.setRadioChoice('roles', 4);
    fixture.setRadioChoice('sectors', 2);
    assert.equal(fixture.byId.get('match').textContent, 'Product · Education');
    assert.equal(fixture.byId.get('save-pdf').href, '/assets/resumes/tailored/4-2.pdf');
    assert.equal(fixture.byId.get('preview-pdf').href, '/assets/resumes/tailored/4-2.pdf');
    assert.equal(fixture.byId.get('save-pdf').download, 'Fabian_Velez_Vicente_Product_Education.pdf');

    fixture.byId.get('save-pdf').dispatch('click');
    assert.equal(fixture.byId.get('chooser').hidden, true);
    assert.equal(fixture.byId.get('postcard').hidden, false);
    assert.equal(fixture.dialog.getAttribute('aria-labelledby'), 'thanks');
    assert.equal(fixture.byId.get('thanks').focusCalls, 1);
    assert.match(fixture.byId.get('personal').textContent, /edX Degree Hub/);
    assert.match(decodeURIComponent(fixture.byId.get('example').href), /About your project · Product · Education/);
    assert.match(decodeURIComponent(fixture.byId.get('schedule').href), /Scheduling a conversation · Product · Education/);
    assert.equal(fixture.byId.get('retry-pdf').href, '/assets/resumes/tailored/4-2.pdf');

    fixture.byId.get('choose-again').dispatch('click');
    assert.equal(fixture.byId.get('chooser').hidden, false);
    assert.equal(fixture.byId.get('postcard').hidden, true);
    assert.equal(fixture.dialog.getAttribute('aria-labelledby'), 'chooser-title');

    fixture.dialog.returnValue = 'stale-value';
    fixture.byId.get('dismiss').dispatch('click');
    assert.equal(fixture.dialog.open, false);
    assert.equal(fixture.dialog.returnValue, '');

    fixture.directLinks[1].dispatch('click');
    assert.equal(fixture.dialog.open, true);
    assert.equal(fixture.byId.get('postcard').hidden, false);
    assert.equal(fixture.byId.get('retry-pdf').href, '/assets/resumes/direct-2.pdf');
    assert.equal(fixture.byId.get('retry-pdf').download, 'Direct_2.pdf');

    chooser.destroy();
  });

  it('preserves active selection and re-localizes chooser and postcard on updateLocale()', () => {
    const fixture = createChooserFixture({ lang: 'en' });
    const chooser = initChooser();

    chooser(4, 2);
    assert.equal(fixture.byId.get('match').textContent, 'Product · Education');

    fixture.doc.documentElement.lang = 'es';
    chooser.updateLocale(true);
    assert.equal(fixture.byId.get('match').textContent, 'Producto · Educación');
    const esRoleLabels = fixture.rolesGroup.children.filter((n) => n.tagName === 'LABEL').map((n) => n.textContent);
    assert.deepEqual(esRoleLabels, RESUME_ROLES.map((pair) => pair[1]));
    assert.equal(fixture.rolesGroup.children.find((n) => n.tagName === 'INPUT' && n.value === '4').checked, true);
    assert.equal(fixture.sectorsGroup.children.find((n) => n.tagName === 'INPUT' && n.value === '2').checked, true);

    fixture.byId.get('save-pdf').dispatch('click');
    assert.match(decodeURIComponent(fixture.byId.get('example').href), /Sobre tu proyecto · Producto · Educación/);
    assert.match(decodeURIComponent(fixture.byId.get('schedule').href), /Coordinemos una llamada · Producto · Educación/);

    fixture.doc.documentElement.lang = 'en';
    chooser.updateLocale(false);
    assert.match(decodeURIComponent(fixture.byId.get('example').href), /About your project · Product · Education/);
    assert.match(decodeURIComponent(fixture.byId.get('schedule').href), /Scheduling a conversation · Product · Education/);

    chooser.destroy();
  });

  it('is idempotent across repeated initChooser() calls and detaches listeners on destroy()', () => {
    const fixture = createChooserFixture({ lang: 'en' });
    const first = initChooser();
    const second = initChooser();

    assert.equal(fixture.dialog.listenerCount('close'), 1);
    assert.equal(fixture.triggerBtn.listenerCount('click'), 1);
    assert.equal(fixture.form.listenerCount('change'), 1);
    assert.equal(fixture.byId.get('save-pdf').listenerCount('click'), 1);

    fixture.triggerBtn.dispatch('click');
    assert.equal(fixture.dialog.showModalCalls, 1);

    first.destroy();
    second.destroy();
    assert.equal(fixture.dialog.listenerCount('close'), 0);
    assert.equal(fixture.triggerBtn.listenerCount('click'), 0);
    assert.equal(fixture.form.listenerCount('change'), 0);
    assert.equal(fixture.byId.get('save-pdf').listenerCount('click'), 0);
    assert.equal(fixture.byId.get('skip-survey').listenerCount('click'), 0);
  });

  it('detaches fallback light-dismiss pointer listeners on destroy() and re-binds on re-init', () => {
    Object.defineProperty(globalThis, 'HTMLDialogElement', {
      configurable: true,
      writable: true,
      value: class {},
    });
    const fixture = createChooserFixture({ lang: 'en' });
    const first = initChooser();

    assert.equal(fixture.dialog.listenerCount('pointerdown'), 1);
    assert.equal(fixture.dialog.listenerCount('pointercancel'), 1);
    assert.equal(fixture.dialog.listenerCount('pointerup'), 1);

    first.destroy();
    assert.equal(fixture.dialog.listenerCount('pointerdown'), 0);
    assert.equal(fixture.dialog.listenerCount('pointercancel'), 0);
    assert.equal(fixture.dialog.listenerCount('pointerup'), 0);

    const second = initChooser();
    assert.equal(fixture.dialog.listenerCount('pointerdown'), 1);
    assert.equal(fixture.dialog.listenerCount('pointercancel'), 1);
    assert.equal(fixture.dialog.listenerCount('pointerup'), 1);

    second.destroy();
    assert.equal(fixture.dialog.listenerCount('pointerdown'), 0);
    assert.equal(fixture.dialog.listenerCount('pointercancel'), 0);
    assert.equal(fixture.dialog.listenerCount('pointerup'), 0);
  });

  it('invokes onOpen only when transitioning the dialog from closed to open', () => {
    const fixture = createChooserFixture({ lang: 'en' });
    let openEvents = 0;
    const chooser = initChooser({
      onOpen: () => {
        openEvents += 1;
      },
    });

    chooser(0, 0);
    assert.equal(openEvents, 1);
    assert.equal(fixture.dialog.open, true);

    // Transitioning chooser -> postcard -> chooser while already open must not re-fire onOpen.
    fixture.byId.get('save-pdf').dispatch('click');
    assert.equal(openEvents, 1);
    fixture.byId.get('choose-again').dispatch('click');
    assert.equal(openEvents, 1);

    // Closing and reopening fires onOpen again.
    fixture.byId.get('dismiss').dispatch('click');
    assert.equal(fixture.dialog.open, false);
    chooser(1, 0);
    assert.equal(openEvents, 2);

    chooser.destroy();
  });

  it('skips closed-dialog locale rebuilds and redundant #match text writes', () => {
    const fixture = createChooserFixture({ lang: 'en' });
    const matchEl = fixture.byId.get('match');
    let matchValue = '';
    let matchWrites = 0;
    Object.defineProperty(matchEl, 'textContent', {
      configurable: true,
      get() {
        return matchValue;
      },
      set(val) {
        matchWrites += 1;
        matchValue = val;
      },
    });

    const rolesGroup = fixture.rolesGroup;
    const sectorsGroup = fixture.sectorsGroup;
    let roleRebuilds = 0;
    let sectorRebuilds = 0;
    const origRolesReplace = rolesGroup.replaceChildren.bind(rolesGroup);
    const origSectorsReplace = sectorsGroup.replaceChildren.bind(sectorsGroup);
    rolesGroup.replaceChildren = (...nodes) => {
      roleRebuilds += 1;
      return origRolesReplace(...nodes);
    };
    sectorsGroup.replaceChildren = (...nodes) => {
      sectorRebuilds += 1;
      return origSectorsReplace(...nodes);
    };

    const chooser = initChooser();
    chooser(4, 2);
    assert.equal(matchValue, 'Product · Education');
    assert.equal(matchWrites, 1);
    assert.equal(roleRebuilds, 1);
    assert.equal(sectorRebuilds, 1);

    // Repeating change with the same selection must not rewrite #match.textContent.
    fixture.form.dispatch('change');
    assert.equal(matchWrites, 1);

    // Closing and toggling locale must not touch hidden DOM nodes or #match.
    fixture.byId.get('dismiss').dispatch('click');
    assert.equal(fixture.dialog.open, false);
    fixture.doc.documentElement.lang = 'es';
    chooser.updateLocale(true);
    assert.equal(matchValue, 'Product · Education');
    assert.equal(matchWrites, 1);
    assert.equal(roleRebuilds, 1);
    assert.equal(sectorRebuilds, 1);

    // Reopening renders localized choices and #match in the active language.
    chooser(4, 2);
    assert.equal(matchValue, 'Producto · Educación');
    assert.equal(matchWrites, 2);
    assert.equal(roleRebuilds, 2);
    assert.equal(sectorRebuilds, 2);

    chooser.destroy();
  });

  it('defers hidden chooser rebuilds and #match writes until the chooser view is actually shown', () => {
    const fixture = createChooserFixture({ lang: 'en' });
    const matchEl = fixture.byId.get('match');
    let matchValue = '';
    let matchWrites = 0;
    Object.defineProperty(matchEl, 'textContent', {
      configurable: true,
      get() {
        return matchValue;
      },
      set(val) {
        matchWrites += 1;
        matchValue = val;
      },
    });

    let roleRebuilds = 0;
    let sectorRebuilds = 0;
    const origRolesReplace = fixture.rolesGroup.replaceChildren.bind(fixture.rolesGroup);
    const origSectorsReplace = fixture.sectorsGroup.replaceChildren.bind(fixture.sectorsGroup);
    fixture.rolesGroup.replaceChildren = (...nodes) => {
      roleRebuilds += 1;
      return origRolesReplace(...nodes);
    };
    fixture.sectorsGroup.replaceChildren = (...nodes) => {
      sectorRebuilds += 1;
      return origSectorsReplace(...nodes);
    };

    const chooser = initChooser();

    // Direct shortcut opens #postcard without touching hidden chooser radios or #match.
    fixture.directLinks[1].dispatch('click');
    assert.equal(fixture.dialog.open, true);
    assert.equal(fixture.byId.get('postcard').hidden, false);
    assert.equal(fixture.byId.get('chooser').hidden, true);
    assert.equal(roleRebuilds, 0);
    assert.equal(sectorRebuilds, 0);
    assert.equal(matchWrites, 0);

    // Switching to the chooser renders it lazily with the shortcut's role pre-selected.
    fixture.byId.get('choose-again').dispatch('click');
    assert.equal(fixture.byId.get('chooser').hidden, false);
    assert.equal(roleRebuilds, 1);
    assert.equal(sectorRebuilds, 1);
    assert.equal(matchWrites, 1);
    assert.equal(matchValue, RESUME_ROLES[2][0]);
    assert.equal(fixture.rolesGroup.children.find((n) => n.tagName === 'INPUT' && n.value === '2').checked, true);

    // Round-tripping through #postcard and back with no state/locale change triggers 0 extra rebuilds.
    fixture.setRadioChoice('sectors', 2);
    assert.equal(matchValue, 'Analytics · Education');
    assert.equal(matchWrites, 2);
    fixture.byId.get('save-pdf').dispatch('click');
    assert.equal(fixture.byId.get('postcard').hidden, false);
    fixture.byId.get('choose-again').dispatch('click');
    assert.equal(roleRebuilds, 1);
    assert.equal(sectorRebuilds, 1);
    assert.equal(matchWrites, 2);

    // Updating locale while #postcard is open updates mailto links without touching hidden chooser nodes.
    fixture.byId.get('save-pdf').dispatch('click');
    fixture.doc.documentElement.lang = 'es';
    chooser.updateLocale(true);
    assert.match(decodeURIComponent(fixture.byId.get('example').href), /Sobre tu proyecto · Analítica · Educación/);
    assert.match(decodeURIComponent(fixture.byId.get('schedule').href), /Coordinemos una llamada · Analítica · Educación/);
    assert.equal(roleRebuilds, 1);
    assert.equal(sectorRebuilds, 1);
    assert.equal(matchWrites, 2);

    // Returning to the chooser lazily re-renders in Spanish while preserving (role, sector).
    fixture.byId.get('choose-again').dispatch('click');
    assert.equal(roleRebuilds, 2);
    assert.equal(sectorRebuilds, 2);
    assert.equal(matchWrites, 3);
    assert.equal(matchValue, 'Analítica · Educación');
    assert.equal(fixture.rolesGroup.children.find((n) => n.tagName === 'INPUT' && n.value === '2').checked, true);
    assert.equal(fixture.sectorsGroup.children.find((n) => n.tagName === 'INPUT' && n.value === '2').checked, true);

    chooser.destroy();
  });

  it('preserves keyboard focus on the active radio input across live locale rebuilds without stealing focus from other controls', () => {
    const fixture = createChooserFixture({ lang: 'en' });
    const chooser = initChooser();
    chooser(2, 1);

    // Focusing an active radio inside #roles restores focus to the rebuilt #roles2 input.
    const activeRole = fixture.rolesGroup.children.find((n) => n.id === 'roles2');
    fixture.doc.activeElement = activeRole;
    fixture.doc.documentElement.lang = 'es';
    chooser.updateLocale(true);

    const rebuiltRole = fixture.rolesGroup.children.find((n) => n.id === 'roles2');
    assert.notEqual(rebuiltRole, activeRole);
    assert.equal(rebuiltRole.checked, true);
    assert.equal(rebuiltRole.focusCalls, 1);
    for (const node of fixture.sectorsGroup.children) {
      assert.equal(node.focusCalls, 0);
    }

    // Focusing a control outside the radio groups does not move focus into #roles or #sectors.
    fixture.doc.activeElement = fixture.byId.get('save-pdf');
    fixture.doc.documentElement.lang = 'en';
    chooser.updateLocale(false);
    for (const node of [...fixture.rolesGroup.children, ...fixture.sectorsGroup.children]) {
      assert.equal(node.focusCalls, 0);
    }

    // An external element with a matching ID outside #roles must not cause #roles to steal focus.
    fixture.doc.activeElement = createMockElement('input', { id: 'roles2' });
    fixture.doc.documentElement.lang = 'es';
    chooser.updateLocale(true);
    for (const node of [...fixture.rolesGroup.children, ...fixture.sectorsGroup.children]) {
      assert.equal(node.focusCalls, 0);
    }

    chooser.destroy();
  });
});
