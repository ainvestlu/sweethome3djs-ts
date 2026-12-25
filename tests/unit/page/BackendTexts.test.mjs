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

test('Task 8: formatTime shows a number of milliseconds or an ISO 8601 text as YYYY-MM-DD HH:MM in the local zone, and a text that is no date as it is', () => {
  const local = new Date(2026, 11, 4, 9, 5, 59);
  assert.equal(BackendTexts.formatTime(local.getTime()), '2026-12-04 09:05');
  assert.equal(BackendTexts.formatTime(local.toISOString()), '2026-12-04 09:05');
  assert.equal(BackendTexts.formatTime(new Date(2027, 0, 31, 23, 59).getTime()), '2027-01-31 23:59');
  assert.equal(BackendTexts.formatTime('yesterday'), 'yesterday');
  assert.equal(BackendTexts.formatTime('<b>x</b>'), '<b>x</b>');
});

test('Task 8: the banner of a read-only design names the reason, and for a lock the holder and the time (an unnamed holder reads "Another user")', () => {
  const texts = BackendTexts.get('en');
  const since = new Date(2026, 11, 4, 10, 30).toISOString();
  assert.equal(BackendTexts.readOnlyLine(texts, { reason: 'rights', holder: null, since: null }), texts.readOnlyRights);
  assert.equal(BackendTexts.readOnlyLine(texts, { reason: 'frozen', holder: null, since: null }), texts.readOnlyFrozen);
  assert.equal(BackendTexts.readOnlyLine(texts, { reason: 'lock', holder: 'other', since }), 'other has been editing this design since 2026-12-04 10:30. You can look at it but not save it.');
  assert.equal(BackendTexts.readOnlyLine(texts, { reason: 'lock', holder: null, since: null }), 'Another user is editing this design. You can look at it but not save it.');
  assert.equal(BackendTexts.readOnlyLine(texts, { reason: 'lock', holder: '', since }), texts.readOnlyLockUnknown);
  // a holder's name is text: it is put in as it is
  assert.match(BackendTexts.readOnlyLine(texts, { reason: 'lock', holder: '<img src=x onerror=alert(1)>', since }), /^<img src=x onerror=alert\(1\)> has been/);
});

test('Task 8: a conflict is a lock another user took or a newer stored file; a failed renewal says no answer or the status', () => {
  const texts = BackendTexts.get('en');
  const since = new Date(2026, 11, 4, 10, 30).toISOString();
  assert.deepEqual({ ...BackendTexts.conflictText(texts, 'stale', 'x', since) }, { title: texts.staleTitle, message: texts.staleMessage });
  const lock = BackendTexts.conflictText(texts, 'lock', 'other', since);
  assert.equal(lock.title, texts.lockLostTitle);
  assert.match(lock.message, /^other is now editing this design \(since 2026-12-04 10:30\)\./);
  assert.match(BackendTexts.conflictText(texts, 'lock', null, null).message, /^Another user is now editing this design\. Your changes/);
  assert.doesNotMatch(BackendTexts.conflictText(texts, 'lock', '', '2026-12-04T10:00:00Z').message, /since/);
  assert.equal(BackendTexts.renewalLine(texts, 0), texts.renewalNoAnswer);
  assert.match(BackendTexts.renewalLine(texts, 502), /\(error 502\)/);
});
