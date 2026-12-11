import { after, afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const prevLocalStorageDesc = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  writable: true,
  value: { getItem: () => null, setItem: () => {} },
});
const { buildPaletteCommands, commandMatchesQuery, normalizeSearchText } = await import('../src/command-palette.js');
const { I18N_STRINGS, switchLanguage, updateProfileDataForLanguage } = await import('../src/i18n.js');

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PALETTE_SRC = fs.readFileSync(path.join(ROOT_DIR, 'src/command-palette.js'), 'utf8');

function search(commands, query) {
  return commands.filter((cmd) => commandMatchesQuery(cmd, query)).map((cmd) => cmd.id);
}

afterEach(() => {
  switchLanguage('en', null, false);
  updateProfileDataForLanguage('en');
});

describe('Command Palette i18n', () => {
  it('keeps EN/ES parity for every cmdp_* key', () => {
    const enKeys = Object.keys(I18N_STRINGS.en).filter((k) => k.startsWith('cmdp_')).sort();
    const esKeys = Object.keys(I18N_STRINGS.es).filter((k) => k.startsWith('cmdp_')).sort();
    assert.ok(enKeys.length > 0);
    assert.deepEqual(esKeys, enKeys);
    for (const key of enKeys) {
      assert.ok(String(I18N_STRINGS.es[key]).trim(), `empty ES value for ${key}`);
      assert.ok(!/[\u201C\u201D]/.test(I18N_STRINGS.en[key] + I18N_STRINGS.es[key]), `curly quotes in ${key}`);
    }
  });

  it('references only cmdp_* keys that exist', () => {
    const referenced = new Set(PALETTE_SRC.match(/cmdp_[a-z_]+/g));
    referenced.delete('cmdp_footer_'); // template prefix resolved via data-cmdp-footer
    for (const key of referenced) {
      assert.ok(key in I18N_STRINGS.en, `missing EN key ${key}`);
    }
    for (const part of ['navigate', 'execute', 'dismiss']) {
      assert.ok(`cmdp_footer_${part}` in I18N_STRINGS.en);
    }
  });

  it('builds localized titles and categories for the active language', () => {
    switchLanguage('en', null, false);
    const en = buildPaletteCommands();
    const hireEn = en.find((c) => c.id === 'hire');
    assert.equal(hireEn.title, I18N_STRINGS.en.cmdp_title_hire);
    assert.equal(hireEn.category, I18N_STRINGS.en.cmdp_cat_recruiter);

    switchLanguage('es', null, false);
    const es = buildPaletteCommands();
    assert.equal(es.length, en.length, 'same command set in both languages');
    const hireEs = es.find((c) => c.id === 'hire');
    assert.equal(hireEs.title, I18N_STRINGS.es.cmdp_title_hire);
    assert.equal(hireEs.category, I18N_STRINGS.es.cmdp_cat_recruiter);

    const contact = es.find((c) => c.id === 'contact');
    assert.ok(!contact.title.includes('{email}'), 'email placeholder is filled');
    assert.ok(es.some((c) => c.id.startsWith('disc-') && c.category === I18N_STRINGS.es.cmdp_cat_disciplines));
  });

  it('matches accent-insensitively and across EN/ES keywords', () => {
    switchLanguage('es', null, false);
    const es = buildPaletteCommands();
    assert.ok(search(es, 'contratar').includes('hire'));
    assert.ok(search(es, 'hire').includes('hire'), 'English keyword still works in Spanish UI');
    assert.ok(search(es, 'espanol').includes('lang-es'));
    assert.ok(search(es, 'COQUI').includes('coqui'));
    assert.deepEqual(search(es, 'zzz-no-match'), []);
    assert.equal(search(es, '   ').length, es.length);
  });

  it('normalizes diacritics and case', () => {
    assert.equal(normalizeSearchText('  Español Coquí  '), 'espanol coqui');
    assert.equal(normalizeSearchText(null), '');
  });
});

after(() => {
  if (prevLocalStorageDesc) {
    Object.defineProperty(globalThis, 'localStorage', prevLocalStorageDesc);
  } else {
    delete globalThis.localStorage;
  }
});
