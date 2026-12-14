// Unit tests of the java.util.Locale bridge of the page, Locales of sh3djs/src/bridges/Locales.ts (page-code wave, plan 3, Task 3): the default locale, as
// the bundle lookup of Java's UserPreferences reads it (UserPreferences.java:452-457): Locale.getLanguage(), then an underscore and Locale.getCountry() when
// there is one (a script and the other subtags are dropped: defect 676, carry item 84, plan 4, Task 4). Expected values: OpenJDK 21's
// Locale.forLanguageTag(tag) of the tags a browser's navigator.language holds, by the program in the "#" lines of
// tests/unit/fixtures/locale/tags.txt (its second column is Locale.toString(), its third the language and country). The page's navigator is stubbed (the harness has none): the language of the browser, or none.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadCore } from '../support/core.mjs';

const page = loadCore();
const { Locales } = page;
const tags = readFileSync(new URL('../fixtures/locale/tags.txt', import.meta.url), 'utf8').split('\n')
  .filter((line) => line !== '' && !line.startsWith('#')).map((line) => line.split(' '));

test('Locales.getDefault gives the language and the country of java.util.Locale.forLanguageTag of the browser language (OpenJDK 21, tags.txt, defect 676)', () => {
  assert.equal(tags.length, 22);
  page.window.defaultLocaleLanguageAndCountry = undefined;
  for (const [tag, , languageAndCountry] of tags) {
    page.navigator = { language: tag };
    assert.equal(Locales.getDefault(), languageAndCountry, tag);
  }
});

test('Locales.getDefault differs from Locale.toString only by the script and the variants it drops (tags.txt)', () => {
  page.window.defaultLocaleLanguageAndCountry = undefined;
  for (const [tag, toString, languageAndCountry] of tags) {
    page.navigator = { language: tag };
    assert.equal(Locales.getDefault() === toString, toString === languageAndCountry, tag);
  }
  // The five tags of another shape: a three-letter language is kept (it was none), a script is skipped (it was the region)
  const java = Object.fromEntries(tags.map(([tag, toString]) => [tag, toString]));
  assert.deepEqual([java.fra, java.fil, java['zh-Hant-TW'], java['sr-Latn-RS'], java['zh-Hant']], ['fra', 'fil', 'zh_TW_#Hant', 'sr_RS_#Latn', 'zh__#Hant']);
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
