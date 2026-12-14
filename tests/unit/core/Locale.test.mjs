// Unit tests of the java.util.Locale bridge of the page, Locales of sh3djs/src/bridges/Locales.ts (page-code wave, plan 3, Task 3): the default locale, as the
// text java.util.Locale.toString() gives (an ISO 639 language, then an underscore and an ISO 3166 country). Expected values: OpenJDK 21's
// Locale.forLanguageTag(tag).toString() of the tags a browser's navigator.language holds, by the program in the "#" lines of
// tests/unit/fixtures/locale/tags.txt. The page's navigator is stubbed (the harness has none): the language of the browser, or none.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadCore } from '../support/core.mjs';

const page = loadCore();
const { Locales } = page;
const tags = readFileSync(new URL('../fixtures/locale/tags.txt', import.meta.url), 'utf8').split('\n')
  .filter((line) => line !== '' && !line.startsWith('#')).map((line) => line.split(' '));

// The tags where the bridge differs from Java, ruling P3-T3-10 (carry item 84): Java's Locale.toString of them is in tags.txt (fra, fil, zh_TW_#Hant, sr_RS_#Latn).
const DIVERGENT = { fra: null, fil: null, 'zh-Hant-TW': 'zh_HANT', 'sr-Latn-RS': 'sr_LATN' };

test('Locales.getDefault gives java.util.Locale.toString of the browser language: a language, or a language and a region (OpenJDK 21, tags.txt)', () => {
  assert.equal(tags.length, 16);
  page.window.defaultLocaleLanguageAndCountry = undefined;
  for (const [tag, java] of tags.filter(([tag]) => !Object.hasOwn(DIVERGENT, tag))) {
    page.navigator = { language: tag };
    assert.equal(Locales.getDefault(), java, tag);
  }
});

test('Locales.getDefault differs from Locale.toString for a three-letter language and a script tag: our values, Java\'s in tags.txt (P3-T3-10)', () => {
  page.window.defaultLocaleLanguageAndCountry = undefined;
  const java = Object.fromEntries(tags);
  assert.deepEqual([java.fra, java.fil, java['zh-Hant-TW'], java['sr-Latn-RS']], ['fra', 'fil', 'zh_TW_#Hant', 'sr_RS_#Latn']);
  for (const [tag, ours] of Object.entries(DIVERGENT)) {
    page.navigator = { language: tag };
    assert.equal(Locales.getDefault(), ours, tag);
  }
});

test('Locales.getDefault is null when the browser language is none, or a language code of another shape', () => {
  page.window.defaultLocaleLanguageAndCountry = undefined;
  for (const language of [undefined, '', 'e']) {
    page.navigator = { language };
    assert.equal(Locales.getDefault(), null, String(language));
  }
});

test('Locales.setDefault sets the default locale, which the browser language no longer decides; an empty one is no setting', () => {
  page.navigator = { language: 'pt-BR' };
  page.window.defaultLocaleLanguageAndCountry = undefined;
  Locales.setDefault('es');
  assert.equal(Locales.getDefault(), 'es');
  Locales.setDefault('fr_FR');
  assert.equal(Locales.getDefault(), 'fr_FR');
  Locales.setDefault('');
  assert.equal(Locales.getDefault(), 'pt_BR');
  Locales.setDefault('en');
});
