// BackendTexts (sh3djs/src/BackendTexts.ts, written for this fork, no Java original): the words of the backend's banners and dialogs, in the languages of
// ShadowLinesModel's table (en, fr, es, de), English for any other (the plan: docs/superpowers/plans/2026-12-24-page-code-wave-plan-6.md, Task 4).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const { BackendTexts } = loadCore();
const LANGUAGES = ['en', 'fr', 'es', 'de'];

test('the table has the languages of ShadowLinesModel', () => {
  assert.deepEqual([...BackendTexts.LANGUAGES], LANGUAGES);
});

test('every language has every key', () => {
  const keys = Object.keys(BackendTexts.get('en')).sort();
  assert.ok(keys.length >= 20);
  for (const language of LANGUAGES) {
    const texts = BackendTexts.get(language);
    assert.deepEqual(Object.keys(texts).sort(), keys, language);
    for (const key of keys) {
      assert.equal(typeof texts[key], 'string', language + ' ' + key);
      assert.ok(texts[key].length > 0, language + ' ' + key);
    }
  }
});

test('every language keeps the places of the English text', () => {
  const places = (text) => (text.match(/\{[A-Za-z]+\}/g) ?? []).sort();
  const english = BackendTexts.get('en');
  for (const language of LANGUAGES) {
    const texts = BackendTexts.get(language);
    for (const key of Object.keys(english)) {
      assert.deepEqual(places(texts[key]), places(english[key]), language + ' ' + key);
    }
  }
  assert.deepEqual(places(english.readOnlyLock), ['{holder}', '{since}']);
});

test('a language is read from its first part, in any case; any other is English', () => {
  assert.equal(BackendTexts.get('fr_FR'), BackendTexts.get('fr'));
  assert.equal(BackendTexts.get('es-ES'), BackendTexts.get('es'));
  assert.equal(BackendTexts.get('DE'), BackendTexts.get('de'));
  for (const other of ['ja', '', 'zz_ZZ', 'constructor', '__proto__', 'toString', 'hasOwnProperty']) {
    assert.equal(BackendTexts.get(other), BackendTexts.get('en'), other);
  }
  assert.notEqual(BackendTexts.get('fr').loginButton, BackendTexts.get('en').loginButton);
});

test('format fills each place, leaves an unknown one and never reads the prototype', () => {
  assert.equal(BackendTexts.format('{holder} since {since}, {holder}', { holder: 'Ana', since: '10:00' }), 'Ana since 10:00, Ana');
  assert.equal(BackendTexts.format('{name} {other}', { name: 'x' }), 'x {other}');
  assert.equal(BackendTexts.format('{constructor} {toString}', {}), '{constructor} {toString}');
  assert.equal(BackendTexts.format('no place', { a: 'b' }), 'no place');
  assert.equal(BackendTexts.format('{message}', { message: '<img src=x onerror=alert(1)>' }), '<img src=x onerror=alert(1)>');
});
