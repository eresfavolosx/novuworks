import { afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';

registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith('.css')) {
      return {
        format: 'module',
        shortCircuit: true,
        source: '',
      };
    }
    return nextLoad(url, context);
  },
});

const prevLocalStorageDesc = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  writable: true,
  value: { getItem: () => null, setItem: () => {} },
});
const {
  CHAT_STARTERS,
  EMAIL_STARTERS,
  ExecutiveChatManager,
  PRIMARY_EMAIL,
  WHATSAPP_PHONE,
} = await import('../src/executive-chat.js');
const { I18N_STRINGS, switchLanguage } = await import('../src/i18n.js');
if (prevLocalStorageDesc) {
  Object.defineProperty(globalThis, 'localStorage', prevLocalStorageDesc);
} else {
  delete globalThis.localStorage;
}

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHAT_JS = fs.readFileSync(path.join(ROOT_DIR, 'src/executive-chat.js'), 'utf8');
const CHAT_CSS = fs.readFileSync(path.join(ROOT_DIR, 'src/executive-chat.css'), 'utf8');
const STUDIO_HTML = fs.readFileSync(path.join(ROOT_DIR, 'studio.html'), 'utf8');
const savedGlobals = new Map();
const trackedManagers = [];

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

function createClassList(el) {
  const getSet = () => new Set((el.attributes.get('class') || '').split(/\s+/).filter(Boolean));
  const writeSet = (set) => {
    if (set.size === 0) {
      el.attributes.delete('class');
    } else {
      el.attributes.set('class', [...set].join(' '));
    }
  };
  return {
    add(...names) {
      const set = getSet();
      for (const n of names) if (n) set.add(n);
      writeSet(set);
    },
    remove(...names) {
      const set = getSet();
      for (const n of names) set.delete(n);
      writeSet(set);
    },
    toggle(name, force) {
      const set = getSet();
      const has = set.has(name);
      const next = force === undefined ? !has : Boolean(force);
      if (next) set.add(name);
      else set.delete(name);
      writeSet(set);
      return next;
    },
    contains(name) {
      return getSet().has(name);
    },
  };
}

function matchesSimpleSelector(el, selector) {
  const trimmed = selector.trim();
  if (!trimmed || !el || el.nodeType !== 1) return false;
  if (trimmed === 'dialog[open]') return el.localName === 'dialog' && el.hasAttribute('open');

  let rest = trimmed;
  const tagMatch = rest.match(/^[a-zA-Z][a-zA-Z0-9-]*/);
  if (tagMatch) {
    if (el.localName !== tagMatch[0].toLowerCase()) return false;
    rest = rest.slice(tagMatch[0].length);
  }
  for (const idMatch of rest.matchAll(/#([a-zA-Z0-9_-]+)/g)) {
    if (el.getAttribute('id') !== idMatch[1]) return false;
  }
  for (const clsMatch of rest.matchAll(/\.([a-zA-Z0-9_-]+)/g)) {
    if (!el.classList.contains(clsMatch[1])) return false;
  }
  for (const attrMatch of rest.matchAll(/\[([a-zA-Z0-9_-]+)(?:="([^"]*)")?\]/g)) {
    const [, name, val] = attrMatch;
    if (val === undefined) {
      if (!el.hasAttribute(name)) return false;
    } else if (el.getAttribute(name) !== val) {
      return false;
    }
  }
  return true;
}

function matchesSelector(el, selector) {
  return selector.split(',').some((part) => matchesSimpleSelector(el, part));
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

function decodeEntities(str) {
  return str
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&amp;', '&');
}

function createMockElement(tag, ownerDocument, attrs = {}) {
  const el = {
    nodeType: 1,
    localName: tag.toLowerCase(),
    tagName: tag.toUpperCase(),
    ownerDocument,
    parentNode: null,
    childNodes: [],
    attributes: new Map(),
    style: {},
    listeners: new Map(),
    value: '',
    placeholder: '',
    scrollTop: 0,
    returnValue: '',
    _innerHtml: '',
    _text: '',
  };

  for (const [k, v] of Object.entries(attrs)) {
    el.attributes.set(k.toLowerCase(), String(v));
  }

  el.classList = createClassList(el);
  el.dataset = new Proxy(
    {},
    {
      get(_t, prop) {
        const key = 'data-' + String(prop).replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
        return el.attributes.get(key);
      },
      set(_t, prop, value) {
        const key = 'data-' + String(prop).replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
        el.attributes.set(key, String(value));
        return true;
      },
    }
  );

  el.getAttribute = (name) => el.attributes.get(String(name).toLowerCase()) ?? null;
  el.hasAttribute = (name) => el.attributes.has(String(name).toLowerCase());
  el.setAttribute = (name, val) => {
    el.attributes.set(String(name).toLowerCase(), String(val));
  };
  el.removeAttribute = (name) => {
    el.attributes.delete(String(name).toLowerCase());
  };

  Object.defineProperty(el, 'id', {
    get: () => el.getAttribute('id') || '',
    set: (v) => el.setAttribute('id', v),
  });
  Object.defineProperty(el, 'open', {
    get: () => el.hasAttribute('open'),
  });
  Object.defineProperty(el, 'hidden', {
    get: () => {
      if (!el.hasAttribute('hidden')) return false;
      const v = el.getAttribute('hidden');
      return v === 'until-found' ? 'until-found' : true;
    },
    set: (val) => {
      if (val === 'until-found') el.setAttribute('hidden', 'until-found');
      else if (val) el.setAttribute('hidden', '');
      else el.removeAttribute('hidden');
    },
  });
  Object.defineProperty(el, 'textContent', {
    get: () => el._text,
    set: (val) => {
      el._text = String(val ?? '');
    },
  });
  Object.defineProperty(el, 'innerHTML', {
    get: () => el._innerHtml,
    set: (val) => {
      el._innerHtml = String(val ?? '');
      el.childNodes.length = 0;
      const buttonRe = /<button\b([^>]*)>([\s\S]*?)<\/button>/g;
      let match;
      while ((match = buttonRe.exec(el._innerHtml)) !== null) {
        const btn = createMockElement('button', ownerDocument);
        for (const [k, v] of parseAttrs(match[1])) {
          btn.setAttribute(k, decodeEntities(v));
        }
        btn._innerHtml = match[2];
        btn._text = decodeEntities(match[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
        el.appendChild(btn);
      }
    },
  });

  el.appendChild = (child) => {
    child.parentNode = el;
    el.childNodes.push(child);
    return child;
  };
  el.remove = () => {
    if (!el.parentNode) return;
    const idx = el.parentNode.childNodes.indexOf(el);
    if (idx !== -1) el.parentNode.childNodes.splice(idx, 1);
    el.parentNode = null;
  };
  el.removeChild = (child) => {
    const idx = el.childNodes.indexOf(child);
    if (idx !== -1) {
      el.childNodes.splice(idx, 1);
      child.parentNode = null;
    }
    return child;
  };
  el.contains = (target) => {
    let node = target;
    while (node) {
      if (node === el) return true;
      node = node.parentNode;
    }
    return false;
  };
  el.closest = (selector) => {
    let node = el;
    while (node && node.nodeType === 1) {
      if (matchesSelector(node, selector)) return node;
      node = node.parentNode;
    }
    return null;
  };
  el.querySelectorAll = (selector) => {
    const results = [];
    const walk = (node) => {
      for (const child of node.childNodes) {
        if (child.nodeType === 1) {
          if (matchesSelector(child, selector)) results.push(child);
          walk(child);
        }
      }
    };
    walk(el);
    return results;
  };
  el.querySelector = (selector) => el.querySelectorAll(selector)[0] || null;
  el.focus = () => {
    ownerDocument.activeElement = el;
  };
  el.scrollIntoView = (opts) => {
    el._lastScrollIntoView = opts;
  };
  el.click = () => {
    el.dispatchEvent({ type: 'click', target: el, bubbles: true });
  };
  el.addEventListener = (type, fn, opts = {}) => {
    const signal = typeof opts === 'object' ? opts?.signal : undefined;
    if (signal?.aborted) return;
    if (!el.listeners.has(type)) el.listeners.set(type, []);
    const entry = { fn, capture: Boolean(typeof opts === 'object' ? opts?.capture : opts) };
    el.listeners.get(type).push(entry);
    if (signal) {
      signal.addEventListener(
        'abort',
        () => {
          const arr = el.listeners.get(type);
          if (!arr) return;
          const idx = arr.indexOf(entry);
          if (idx !== -1) arr.splice(idx, 1);
        },
        { once: true }
      );
    }
  };
  el.removeEventListener = (type, fn) => {
    const arr = el.listeners.get(type);
    if (!arr) return;
    const idx = arr.findIndex((item) => item.fn === fn);
    if (idx !== -1) arr.splice(idx, 1);
  };
  el.dispatchEvent = (event) => {
    let propagationStopped = false;
    const evt = {
      target: el,
      currentTarget: el,
      bubbles: false,
      defaultPrevented: false,
      preventDefault() {
        this.defaultPrevented = true;
      },
      stopPropagation() {
        propagationStopped = true;
      },
      ...event,
    };
    let node = el;
    while (node) {
      evt.currentTarget = node;
      for (const entry of [...(node.listeners?.get(evt.type) || [])]) {
        entry.fn(evt);
      }
      if (!evt.bubbles || propagationStopped) break;
      node = node.parentNode;
    }
    return !evt.defaultPrevented;
  };

  if (el.localName === 'dialog') {
    el.showModal = () => {
      el.setAttribute('open', '');
    };
    el.close = () => {
      if (!el.hasAttribute('open')) return;
      el.removeAttribute('open');
      el.dispatchEvent({ type: 'close' });
    };
  }

  return el;
}

function createChatFixture({ dir = 'ltr', withCommandEvent = false, clipboardOk = true, pointerCoarse = false } = {}) {
  const doc = {
    nodeType: 9,
    title: '',
    activeElement: null,
    documentElement: null,
    body: null,
    createElement(tag) {
      return createMockElement(tag, doc);
    },
    getElementById(id) {
      return doc.body.querySelector(`#${id}`);
    },
    querySelector(selector) {
      return doc.body.querySelector(selector);
    },
    querySelectorAll(selector) {
      return doc.body.querySelectorAll(selector);
    },
  };
  doc.documentElement = createMockElement('html', doc, { lang: 'en', dir });
  doc.body = createMockElement('body', doc);
  doc.documentElement.appendChild(doc.body);

  const mainContent = createMockElement('main', doc, { id: 'main-content', tabindex: '-1' });
  const triggerBtn = createMockElement('button', doc, { id: 'btn-hero-lets-chat', class: 'lets-chat-trigger' });
  const dialog = createMockElement('dialog', doc, { id: 'executive-chat-modal', closedby: 'any', 'aria-labelledby': 'chat-modal-title' });
  const headerStatusText = createMockElement('span', doc, { id: 'chat-header-status-text' });
  const headerStatusDot = createMockElement('span', doc, { id: 'chat-header-status-dot' });
  const closeBtn = createMockElement('button', doc, { id: 'btn-close-chat-modal' });
  const tabWa = createMockElement('button', doc, { id: 'tab-chat-whatsapp', role: 'tab', 'aria-selected': 'true', tabindex: '0' });
  const tabEmail = createMockElement('button', doc, { id: 'tab-chat-email', role: 'tab', 'aria-selected': 'false', tabindex: '-1' });
  const modalBody = createMockElement('div', doc, { class: 'chat-modal-body' });
  const panelWa = createMockElement('div', doc, { id: 'panel-chat-whatsapp', role: 'tabpanel', 'aria-labelledby': 'tab-chat-whatsapp' });
  const panelEmail = createMockElement('div', doc, { id: 'panel-chat-email', role: 'tabpanel', 'aria-labelledby': 'tab-chat-email', hidden: 'until-found' });
  const waStarters = createMockElement('div', doc, { id: 'chat-starters-mount' });
  const emailStarters = createMockElement('div', doc, { id: 'email-starters-mount' });
  const waTextarea = createMockElement('textarea', doc, { id: 'custom-chat-message' });
  const waSendBtn = createMockElement('button', doc, { id: 'btn-send-custom-wa' });
  const nudgeToEmail = createMockElement('button', doc, { id: 'btn-nudge-to-email' });
  const nudgeToWa = createMockElement('button', doc, { id: 'btn-nudge-to-wa' });
  const copyBtn = createMockElement('button', doc, { id: 'btn-copy-chat-email', command: '--copy-email', commandfor: 'chat-email-address' });
  const copyLabel = createMockElement('span', doc, { id: 'copy-email-label' });
  copyLabel.textContent = 'Copy Address';
  copyBtn.appendChild(copyLabel);
  const emailAddr = createMockElement('span', doc, { id: 'chat-email-address' });
  emailAddr.textContent = PRIMARY_EMAIL;
  const mailtoPill = createMockElement('a', doc, { id: 'btn-direct-mailto', href: `mailto:${PRIMARY_EMAIL}` });
  const gmailPill = createMockElement('button', doc, { id: 'btn-open-gmail-web' });
  const composerBox = createMockElement('div', doc, { class: 'email-composer-box' });
  const subjLabel = createMockElement('label', doc, { id: 'label-custom-email-subject', for: 'custom-email-subject' });
  const emailSubject = createMockElement('input', doc, { id: 'custom-email-subject', type: 'text' });
  emailSubject.value = I18N_STRINGS.en.chat_default_subject;
  const bodyLabel = createMockElement('label', doc, { id: 'label-custom-email-body', for: 'custom-email-body' });
  const emailBody = createMockElement('textarea', doc, { id: 'custom-email-body' });
  const sendEmailBtn = createMockElement('button', doc, { id: 'btn-send-custom-email' });
  const sendGmailBtn = createMockElement('button', doc, { id: 'btn-send-custom-gmail' });
  const liveStatus = createMockElement('div', doc, { id: 'chat-modal-live-status', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' });

  const floatingBadge = createMockElement('aside', doc, { id: 'floating-whatsapp-badge', class: 'floating-whatsapp-badge' });
  const floatingWaBtn = createMockElement('button', doc, { id: 'btn-floating-wa', class: 'f-wa-btn' });
  const floatingCloseBtn = createMockElement('button', doc, { id: 'btn-floating-wa-close', class: 'f-wa-close' });
  floatingBadge.appendChild(floatingWaBtn);
  floatingBadge.appendChild(floatingCloseBtn);

  composerBox.appendChild(subjLabel);
  composerBox.appendChild(emailSubject);
  composerBox.appendChild(bodyLabel);
  composerBox.appendChild(emailBody);
  composerBox.appendChild(sendEmailBtn);
  composerBox.appendChild(sendGmailBtn);

  panelWa.appendChild(waStarters);
  panelWa.appendChild(waTextarea);
  panelWa.appendChild(waSendBtn);
  panelWa.appendChild(nudgeToEmail);

  panelEmail.appendChild(emailAddr);
  panelEmail.appendChild(copyBtn);
  panelEmail.appendChild(mailtoPill);
  panelEmail.appendChild(gmailPill);
  panelEmail.appendChild(emailStarters);
  panelEmail.appendChild(composerBox);
  panelEmail.appendChild(nudgeToWa);

  modalBody.appendChild(panelWa);
  modalBody.appendChild(panelEmail);

  dialog.appendChild(headerStatusDot);
  dialog.appendChild(headerStatusText);
  dialog.appendChild(closeBtn);
  dialog.appendChild(tabWa);
  dialog.appendChild(tabEmail);
  dialog.appendChild(modalBody);
  dialog.appendChild(liveStatus);

  doc.body.appendChild(mainContent);
  doc.body.appendChild(triggerBtn);
  doc.body.appendChild(dialog);
  doc.body.appendChild(floatingBadge);

  const windowListeners = new Map();
  const openedUrls = [];
  const copiedTexts = [];
  const localStore = new Map();
  const sessionStore = new Map();

  const win = {
    innerWidth: pointerCoarse ? 390 : 1280,
    location: { search: '' },
    open: (url, target, features) => {
      openedUrls.push({ url, target, features });
    },
    matchMedia: (q) => ({
      matches: q.includes('pointer: coarse') ? pointerCoarse : false,
    }),
    addEventListener(type, fn, opts = {}) {
      const signal = typeof opts === 'object' ? opts?.signal : undefined;
      if (signal?.aborted) return;
      if (!windowListeners.has(type)) windowListeners.set(type, []);
      const entry = { fn };
      windowListeners.get(type).push(entry);
      if (signal) {
        signal.addEventListener(
          'abort',
          () => {
            const arr = windowListeners.get(type);
            if (!arr) return;
            const idx = arr.indexOf(entry);
            if (idx !== -1) arr.splice(idx, 1);
          },
          { once: true }
        );
      }
    },
    dispatchEvent(event) {
      for (const entry of [...(windowListeners.get(event.type) || [])]) {
        entry.fn(event);
      }
    },
  };
  if (withCommandEvent) {
    win.CommandEvent = class CommandEvent {};
  }

  setGlobal('document', doc);
  setGlobal('window', win);
  setGlobal('localStorage', {
    getItem: (k) => localStore.get(k) ?? null,
    setItem: (k, v) => localStore.set(k, String(v)),
  });
  setGlobal('sessionStorage', {
    getItem: (k) => sessionStore.get(k) ?? null,
    setItem: (k, v) => sessionStore.set(k, String(v)),
  });
  setGlobal('navigator', {
    clipboard: {
      writeText: async (text) => {
        copiedTexts.push(text);
        if (!clipboardOk) throw new Error('Clipboard denied');
      },
    },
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
  setGlobal('HTMLDialogElement', class { closedBy = 'any'; });

  const toasts = [];
  const app = { showToast: (msg) => toasts.push(msg) };
  const manager = new ExecutiveChatManager(app);
  trackedManagers.push(manager);

  return {
    doc,
    win,
    manager,
    toasts,
    openedUrls,
    copiedTexts,
    localStore,
    sessionStore,
    els: {
      mainContent,
      triggerBtn,
      dialog,
      headerStatusText,
      headerStatusDot,
      closeBtn,
      tabWa,
      tabEmail,
      panelWa,
      panelEmail,
      waStarters,
      emailStarters,
      waTextarea,
      waSendBtn,
      nudgeToEmail,
      nudgeToWa,
      copyBtn,
      copyLabel,
      emailAddr,
      gmailPill,
      composerBox,
      subjLabel,
      emailSubject,
      bodyLabel,
      emailBody,
      sendEmailBtn,
      sendGmailBtn,
      liveStatus,
      floatingBadge,
      floatingWaBtn,
      floatingCloseBtn,
    },
  };
}

afterEach(() => {
  while (trackedManagers.length > 0) {
    trackedManagers.pop()?.destroy();
  }
  switchLanguage('en');
  restoreGlobals();
});

describe('ExecutiveChatManager', () => {
  it('maintains EN/ES chat_* key parity, starter parity, and straight double quotes', () => {
    const enChatKeys = Object.keys(I18N_STRINGS.en).filter((k) => k.startsWith('chat_')).sort();
    const esChatKeys = Object.keys(I18N_STRINGS.es).filter((k) => k.startsWith('chat_')).sort();
    assert.deepEqual(esChatKeys, enChatKeys);
    assert.ok(enChatKeys.includes('chat_btn_copied'));
    assert.ok(enChatKeys.includes('chat_btn_copy_failed'));
    assert.ok(enChatKeys.includes('chat_default_subject'));

    assert.equal(CHAT_STARTERS.en.length, CHAT_STARTERS.es.length);
    assert.equal(EMAIL_STARTERS.en.length, EMAIL_STARTERS.es.length);
    assert.deepEqual(
      CHAT_STARTERS.en.map((s) => s.id),
      CHAT_STARTERS.es.map((s) => s.id)
    );
    assert.deepEqual(
      EMAIL_STARTERS.en.map((s) => s.id),
      EMAIL_STARTERS.es.map((s) => s.id)
    );

    for (const [label, content] of [
      ['src/executive-chat.js', CHAT_JS],
      ['src/executive-chat.css', CHAT_CSS],
      ['studio.html', STUDIO_HTML],
      ['src/i18n.js', fs.readFileSync(path.join(ROOT_DIR, 'src/i18n.js'), 'utf8')],
    ]) {
      assert.equal(/[\u201c\u201d]/.test(content), false, `${label} must use straight double quotes`);
    }
  });

  it('handles SSR environments safely without window, document, or storage', () => {
    setGlobal('window', undefined);
    setGlobal('document', undefined);
    setGlobal('localStorage', undefined);
    setGlobal('sessionStorage', undefined);

    const manager = new ExecutiveChatManager();
    trackedManagers.push(manager);
    assert.doesNotThrow(() => manager.init());
    assert.doesNotThrow(() => manager.open('ssr'));
    assert.doesNotThrow(() => manager.close());
    assert.doesNotThrow(() => manager.dismissFloatingBadge());
    assert.doesNotThrow(() => manager.destroy());
  });

  it('manages native dialog lifecycle, returnValue reset, hidden="until-found", beforematch, and LTR/RTL tab navigation', () => {
    const ltr = createChatFixture({ dir: 'ltr' });
    ltr.manager.init();
    ltr.manager.open('test');

    assert.equal(ltr.els.dialog.open, true);
    assert.equal(ltr.els.panelWa.hidden, false);
    assert.equal(ltr.els.panelEmail.hidden, 'until-found');

    // LTR ArrowRight moves WA -> Email and focuses tab
    ltr.els.tabWa.dispatchEvent({ type: 'keydown', key: 'ArrowRight' });
    assert.equal(ltr.manager.activeChannel, 'email');
    assert.equal(ltr.els.tabEmail.getAttribute('aria-selected'), 'true');
    assert.equal(ltr.els.tabEmail.getAttribute('tabindex'), '0');
    assert.equal(ltr.els.tabWa.getAttribute('aria-selected'), 'false');
    assert.equal(ltr.els.tabWa.getAttribute('tabindex'), '-1');
    assert.equal(ltr.els.panelEmail.hidden, false);
    assert.equal(ltr.els.panelWa.hidden, 'until-found');
    assert.equal(ltr.doc.activeElement, ltr.els.tabEmail);

    // Home / End and nudge buttons
    ltr.els.tabEmail.dispatchEvent({ type: 'keydown', key: 'Home' });
    assert.equal(ltr.manager.activeChannel, 'whatsapp');
    ltr.els.tabWa.dispatchEvent({ type: 'keydown', key: 'End' });
    assert.equal(ltr.manager.activeChannel, 'email');
    ltr.els.nudgeToWa.click();
    assert.equal(ltr.manager.activeChannel, 'whatsapp');
    assert.equal(ltr.doc.activeElement, ltr.els.tabWa);

    // beforematch syncs active tab when Find-in-Page reveals hidden panel
    ltr.els.panelEmail.dispatchEvent({ type: 'beforematch' });
    assert.equal(ltr.manager.activeChannel, 'email');
    assert.equal(ltr.els.tabEmail.getAttribute('aria-selected'), 'true');

    // Native close clears returnValue and active state
    ltr.els.dialog.returnValue = 'stale';
    ltr.els.dialog.close();
    assert.equal(ltr.els.dialog.open, false);
    assert.equal(ltr.els.dialog.returnValue, '');
    assert.equal(ltr.els.dialog.classList.contains('active'), false);
    assert.equal(ltr.doc.body.classList.contains('modal-open'), false);
    ltr.manager.destroy();

    // RTL reverses ArrowLeft/ArrowRight direction
    const rtl = createChatFixture({ dir: 'rtl' });
    rtl.manager.init();
    rtl.els.tabWa.dispatchEvent({ type: 'keydown', key: 'ArrowLeft' });
    assert.equal(rtl.manager.activeChannel, 'email');
    rtl.els.tabEmail.dispatchEvent({ type: 'keydown', key: 'ArrowRight' });
    assert.equal(rtl.manager.activeChannel, 'whatsapp');
  });

  it('re-localizes live on novu:language-changed while preserving user-edited email subjects', () => {
    const { manager, els } = createChatFixture();
    manager.init();

    assert.equal(els.emailSubject.value, I18N_STRINGS.en.chat_default_subject);
    assert.equal(els.headerStatusText.textContent, I18N_STRINGS.en.chat_status_online);

    switchLanguage('es');
    assert.equal(els.headerStatusText.textContent, I18N_STRINGS.es.chat_status_online);
    assert.equal(els.emailSubject.value, I18N_STRINGS.es.chat_default_subject);
    assert.equal(els.emailSubject.placeholder, I18N_STRINGS.es.chat_placeholder_subject);
    assert.equal(els.emailBody.placeholder, I18N_STRINGS.es.chat_placeholder_message);
    assert.equal(els.subjLabel.textContent, I18N_STRINGS.es.chat_label_email_subject);
    assert.equal(els.bodyLabel.textContent, I18N_STRINGS.es.chat_label_email_body);
    assert.equal(els.copyBtn.getAttribute('title'), I18N_STRINGS.es.chat_copy_email_title);
    assert.equal(els.gmailPill.getAttribute('title'), I18N_STRINGS.es.chat_gmail_web_title);
    assert.ok(els.waStarters.innerHTML.includes(CHAT_STARTERS.es[0].label));

    // User-edited subject must NOT be overwritten on locale switch
    els.emailSubject.value = 'Custom Hiring Manager Subject';
    switchLanguage('en');
    assert.equal(els.emailSubject.value, 'Custom Hiring Manager Subject');
    assert.equal(els.headerStatusText.textContent, I18N_STRINGS.en.chat_status_online);
  });

  it('launches WhatsApp deep links, loads email starters, and constructs Gmail/mailto drafts', () => {
    const { doc, manager, openedUrls, els } = createChatFixture();
    manager.init();
    manager.open('test', 'whatsapp');

    // Starter click via delegation
    const firstWaStarter = els.waStarters.querySelector('.chat-starter-card');
    firstWaStarter.click();
    assert.equal(openedUrls.length, 1);
    assert.ok(openedUrls[0].url.startsWith(`https://wa.me/${WHATSAPP_PHONE}?text=`));
    assert.ok(decodeURIComponent(openedUrls[0].url).includes(CHAT_STARTERS.en[0].text));

    // Ctrl+Enter custom message
    els.waTextarea.value = 'Hello from keyboard shortcut';
    els.waTextarea.dispatchEvent({ type: 'keydown', key: 'Enter', ctrlKey: true });
    assert.equal(openedUrls.length, 2);
    assert.ok(decodeURIComponent(openedUrls[1].url).includes('Hello from keyboard shortcut'));

    // Email starter populates draft & highlights composer
    manager.switchChannel('email', { silent: true });
    const firstEmailStarter = els.emailStarters.querySelector('.email-starter-card');
    firstEmailStarter.click();
    assert.equal(els.emailSubject.value, EMAIL_STARTERS.en[0].subject);
    assert.equal(els.emailBody.value, EMAIL_STARTERS.en[0].body);
    assert.equal(els.composerBox.classList.contains('composer-highlight'), true);

    // Gmail Web URL
    els.sendGmailBtn.click();
    assert.equal(openedUrls.length, 3);
    assert.ok(openedUrls[2].url.startsWith(`https://mail.google.com/mail/?view=cm&fs=1&to=${PRIMARY_EMAIL}`));
    assert.ok(decodeURIComponent(openedUrls[2].url).includes(EMAIL_STARTERS.en[0].subject));

    // mailto anchor launch appends an anchor with encoded subject/body
    els.sendEmailBtn.click();
    const mailtoAnchor = doc.body.childNodes.find((node) => node.localName === 'a');
    assert.ok(mailtoAnchor?.href?.startsWith(`mailto:${PRIMARY_EMAIL}?subject=`));
    assert.ok(decodeURIComponent(mailtoAnchor.href).includes(EMAIL_STARTERS.en[0].subject));
  });

  it('supports Invoker Commands, click fallback, failure state, repeat VoiceOver suffix, and closed-dialog suppression', async () => {
    // 1. Invoker Commands success path + repeat VoiceOver suffix
    const cmdFixture = createChatFixture({ withCommandEvent: true, clipboardOk: true });
    cmdFixture.manager.init();

    // Closed dialog suppresses live announcements
    cmdFixture.manager.announceStatus('Should stay silent');
    assert.equal(cmdFixture.els.liveStatus.textContent, '');

    cmdFixture.manager.open('test', 'email');
    cmdFixture.els.dialog.dispatchEvent({
      type: 'command',
      command: '--copy-email',
      source: cmdFixture.els.copyBtn,
    });
    await new Promise((r) => setTimeout(r, 10));
    assert.equal(cmdFixture.copiedTexts.length, 1);
    assert.equal(cmdFixture.els.copyBtn.hasAttribute('data-copied'), true);
    assert.equal(cmdFixture.els.copyBtn.hasAttribute('data-failed'), false);
    assert.equal(cmdFixture.els.copyLabel.textContent, I18N_STRINGS.en.chat_btn_copied);
    assert.equal(cmdFixture.els.liveStatus.textContent, I18N_STRINGS.en.chat_copy_success_status);

    // Repeat announcement appends \u00A0 for VoiceOver
    cmdFixture.manager.announceStatus(I18N_STRINGS.en.chat_copy_success_status);
    assert.equal(cmdFixture.els.liveStatus.textContent, `${I18N_STRINGS.en.chat_copy_success_status}\u00A0`);

    // Clicking button when CommandEvent is supported must NOT double-copy
    cmdFixture.els.copyBtn.click();
    await new Promise((r) => setTimeout(r, 10));
    assert.equal(cmdFixture.copiedTexts.length, 1);
    cmdFixture.manager.destroy();

    // 2. Fallback click path when CommandEvent is absent AND clipboard fails
    const failFixture = createChatFixture({ withCommandEvent: false, clipboardOk: false });
    failFixture.manager.init();
    failFixture.manager.open('test', 'email');
    failFixture.els.copyBtn.click();
    await new Promise((r) => setTimeout(r, 10));
    assert.equal(failFixture.els.copyBtn.hasAttribute('data-failed'), true);
    assert.equal(failFixture.els.copyBtn.hasAttribute('data-copied'), false);
    assert.equal(failFixture.els.copyLabel.textContent, I18N_STRINGS.en.chat_btn_copy_failed);
    assert.notEqual(failFixture.els.copyLabel.textContent, I18N_STRINGS.en.chat_btn_copied);
    assert.equal(failFixture.els.liveStatus.textContent, I18N_STRINGS.en.chat_copy_failed_status);

    // Inert ancestor suppresses live region announcements
    failFixture.els.dialog.setAttribute('inert', '');
    const before = failFixture.els.liveStatus.textContent;
    failFixture.manager.announceStatus('Blocked by inert');
    assert.equal(failFixture.els.liveStatus.textContent, before);
  });

  it('guarantees idempotent init, clean destroy teardown, and floating badge focus handoff', () => {
    const { doc, manager, sessionStore, openedUrls, els } = createChatFixture();
    manager.init();
    manager.init(); // re-init must NOT stack duplicate listeners

    manager.open('test', 'whatsapp');
    els.waStarters.querySelector('.chat-starter-card').click();
    assert.equal(openedUrls.length, 1);

    // Dismissing focused floating badge moves focus to #main-content and persists sessionStorage
    els.floatingCloseBtn.focus();
    els.floatingCloseBtn.click();
    assert.equal(els.floatingBadge.style.display, 'none');
    assert.equal(sessionStore.get('fv_wa_badge_dismissed'), 'true');
    assert.equal(doc.activeElement, els.mainContent);

    // Destroy aborts listeners cleanly
    manager.destroy();
    els.dialog.close();
    els.triggerBtn.click();
    assert.equal(els.dialog.open, false);
    assert.doesNotThrow(() => manager.destroy());
  });

  it('enforces executive-chat.css invariants and studio.html dialog/tab/invoker markup', () => {
    assert.match(CHAT_CSS, /\.chat-modal:modal\s*\{[^}]*overscroll-behavior:\s*contain/s);
    assert.match(CHAT_CSS, /\.chat-modal::backdrop\s*\{[^}]*overflow:\s*hidden[^}]*overscroll-behavior:\s*contain/s);
    assert.match(CHAT_CSS, /#066a4b/);
    assert.match(CHAT_CSS, /#054d38/);
    assert.match(CHAT_CSS, /@media\s*\(pointer:\s*coarse\)[\s\S]*44px/);
    assert.match(CHAT_CSS, /@media\s*\(hover:\s*hover\)/);
    assert.match(CHAT_CSS, /@media\s*\(hover:\s*none\)/);
    assert.match(CHAT_CSS, /@media\s*\(prefers-reduced-motion:\s*no-preference\)/);
    assert.match(CHAT_CSS, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
    assert.match(CHAT_CSS, /:root\[data-theme="light"\]\s+\.chat-modal/);
    assert.match(CHAT_CSS, /html\.light-theme\s+\.chat-modal/);
    assert.match(CHAT_CSS, /:root:has\(>\s*head\s*>\s*meta\[name="color-scheme"\]\[content="light"\]\)\s+\.chat-modal/);
    assert.match(CHAT_CSS, /@media\s*\(forced-colors:\s*active\)[\s\S]*CanvasText[\s\S]*ButtonFace[\s\S]*ButtonText[\s\S]*Highlight[\s\S]*LinkText/);

    // studio.html markup invariants
    assert.match(STUDIO_HTML, /id="btn-copy-chat-email"[^>]*command="--copy-email"[^>]*commandfor="chat-email-address"/);
    assert.match(STUDIO_HTML, /id="chat-email-address"/);
    assert.match(STUDIO_HTML, /id="chat-modal-live-status"[^>]*role="status"/);
    const tabWaTag = STUDIO_HTML.match(/<button[^>]*id="tab-chat-whatsapp"[^>]*>/)?.[0] || '';
    const tabEmailTag = STUDIO_HTML.match(/<button[^>]*id="tab-chat-email"[^>]*>/)?.[0] || '';
    assert.ok(tabWaTag && tabEmailTag);
    assert.equal(/aria-controls=/.test(tabWaTag), false, 'tab-chat-whatsapp must not add aria-controls');
    assert.equal(/aria-controls=/.test(tabEmailTag), false, 'tab-chat-email must not add aria-controls');
    const dialogTag = STUDIO_HTML.match(/<dialog[^>]*id="executive-chat-modal"[^>]*>/)?.[0] || '';
    assert.ok(dialogTag);
    assert.equal(/role="dialog"|aria-modal=/.test(dialogTag), false, 'native <dialog> must not add redundant role="dialog" or aria-modal');
  });
});
