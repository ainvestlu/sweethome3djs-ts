// CoreTools (sh3djs/src/recorder/CoreTools.ts, the recorder project: page-code wave, plan 3b, Task 3), against the references of ruling P3b-E:
//  - OpenJDK 21's String.format(Locale.ROOT, ...) for `format`: the rows of tests/unit/fixtures/page/core-tools/java-output.txt (the "#" lines are the program and the command that
//    regenerates it), whose argument kinds are the ones the callers pass (strings, ints, the longs that Rounding.roundToLong returns as bigints, null);
//    `format` skips the arguments when there are none, as UserPreferences.java:494-495 does (bb90e71: String.format only when resourceParameters.length > 0);
//  - the JavaScript at the base (`git show e34f276:sh3djs/src/CoreTools.js`, cited CoreTools.js:<line>) for what has no Java original: the resource bundles
//    (loadResourceBundles :167-182, getStringFromKey :189-197, getKeys :203-211), the map helpers (:219-322), sortArray :330-337, merge :347-351, removeAccents :152-160 and the lists of
//    font names (:371-373, printed into tests/unit/fixtures/page/core-tools/base-output.txt by running that script).
// A divergence kept on purpose is asserted as ours with Java's value cited (ruling P3b-T3-3, carry item 91): what Java refuses (a missing argument, a lone %, a conversion
// that does not fit the argument) the JS edition has no exception for and writes as the base wrote it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { javaClassOf, loadCore, loadWorker, pageArray, pageObject, plain } from '../support/core.mjs';
import { SCRIPT_FOLDER } from '../support/browser-stubs.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const unescape = (text) => text.replace(/\\(\\|u[0-9a-f]{4})/g, (m, e) => (e === '\\' ? '\\' : String.fromCharCode(parseInt(e.slice(1), 16))));
const FIXTURES = path.join(ROOT, 'tests', 'unit', 'fixtures', 'page', 'core-tools');
const rows = (name, kind) => fs.readFileSync(path.join(FIXTURES, name), 'utf8').split('\n').filter((line) => line.startsWith(`${kind}\t`)).map((line) => line.split('\t').slice(1).map(unescape));
const argument = (token) => (token === 'null' ? null : token[0] === 's' ? token.slice(2) : token[0] === 'i' ? Number(token.slice(2)) : BigInt(token.slice(2)));
const argumentsOf = (text) => (text === '' ? [] : text.split('|').map(argument));

const page = loadCore({ stubs: ['XMLHttpRequest', 'crypto'] });
const { CoreTools } = page;
const format = (...args) => CoreTools.format(...args);

// What OpenJDK 21 refuses: the rows whose result is "E <exception>". Ours, as the base wrote it (CoreTools.js:100-143): a place holder with no argument left writes nothing (a numbered one
// "undefined"), a conversion is not checked against its argument, and a lone % or an unknown conversion stays as it is.
const OURS_WHERE_JAVA_THROWS = new Map([
  ['%s\t', '%s'],
  ['%s %s\ts:a', 'a '],
  ['%1$s %2$s\ts:a', 'a undefined'],
  ['%d\ts:12', '12'],
  ['%s%\ts:a', 'a%'],
  ['%y\ts:a', '%y'],
  ['100%\ts:a', '100%'],
  ['%08X\ts:12', '0000000C'],
]);
test('format gives what OpenJDK 21 gives for the place holders of the localization files, the URL templates and %08X, with the arguments the callers pass', () => {
  const javaRows = rows('java-output.txt', 'F');
  assert.equal(javaRows.length, 60);
  let kept = 0;
  for (const [text, args, expected] of javaRows) {
    const key = `${text}\t${args}`;
    const parameters = argumentsOf(args);
    let actual;
    try {
      actual = format(text, ...parameters);
    } catch (ex) {
      actual = `threw ${ex.message}`;
    }
    if (OURS_WHERE_JAVA_THROWS.has(key)) {
      assert.match(expected, /^E java\.util\./, key);
      assert.equal(actual, OURS_WHERE_JAVA_THROWS.get(key), key);
      kept++;
    } else if (/^threw /.test(actual)) {
      assert.fail(`${key}: ${actual}`);
    } else {
      assert.equal(actual, expected, key);
    }
  }
  assert.equal(kept, OURS_WHERE_JAVA_THROWS.size);
});

test('format returns the text as it is when there is no argument, and takes each argument as one value, an array too: it has no array branch since Task 4 (CoreTools.js:100-103, :108; UserPreferences.java:494-495; ruling P3b-T4-5)', () => {
  assert.equal(format('%s of %d'), '%s of %d');
  assert.equal(format('100%%'), '100%%');
  assert.equal(format('%s of %d', 'a', 5), 'a of 5');
  // the URL templates of the recorders: the browser's own encodeURIComponent of the name is the one argument
  assert.equal(format('http://h/read?name=%s', 'a%20b'), 'http://h/read?name=a%20b');
  // an array is one value, written as JavaScript writes it (the base took it as the list of the values: nothing passes one to format since writeBlob spreads its names)
  assert.equal(format('%s of %d', ['a', 5]), 'a,5 of ');
  assert.equal(format('%s', []), '');
});

test('getStringFromKey takes one array as the list of the parameters, as UserPreferences.getLocalizedString(family, key, [a, b]) passes them, and an empty one as none (CoreTools.js:100-108, :189-197; SweetHome3DJSApplication.js:429, JSViewFactory.js:666)', () => {
  const bundles = [pageObject(page, { two: '%s of %d', numbered: '%2$s then %1$s', plain: '100%%' })];
  assert.equal(CoreTools.getStringFromKey(bundles, 'two', ['a', 5]), 'a of 5');
  assert.equal(CoreTools.getStringFromKey(bundles, 'two', pageArray(page, ['a', 5])), 'a of 5');
  assert.equal(CoreTools.getStringFromKey(bundles, 'numbered', ['a', 'b']), 'b then a');
  // an empty array is no parameter: the text as it is
  assert.equal(CoreTools.getStringFromKey(bundles, 'two', []), '%s of %d');
  assert.equal(CoreTools.getStringFromKey(bundles, 'plain', []), '100%%');
  // the array is the first parameter, the others are not read (as the base)
  assert.equal(CoreTools.getStringFromKey(bundles, 'two', ['a', 5], 'ignored'), 'a of 5');
  // the parameters of a call with no array are the arguments
  assert.equal(CoreTools.getStringFromKey(bundles, 'two', 'a', 5), 'a of 5');
  // an array holding one undefined is a value (the "undefined" of Java's null), unlike a sole undefined argument
  assert.equal(CoreTools.getStringFromKey(bundles, 'two', [undefined]), 'undefined of ');
});

test('a sole undefined is no argument: the text stays as it is, as the empty varargs of Java arrive in this edition (SwingTools.java:382-386, UserPreferences.java:494-495; ResourceAction.js:152-153, UserPreferences.js:338)', () => {
  const bundles = [pageObject(page, { light: 'Light power (%%):', width: 'Width (%s):', page: 'Page %1$d' })];
  assert.equal(CoreTools.getStringFromKey(bundles, 'light', undefined), 'Light power (%%):');
  assert.equal(CoreTools.getStringFromKey(bundles, 'width', undefined), 'Width (%s):');
  assert.equal(CoreTools.getStringFromKey(bundles, 'page', undefined), 'Page %1$d');
  assert.equal(format('%s', undefined), '%s');
  // an undefined that is not alone is an argument as another (Java's null is the text "null")
  assert.equal(format('%s %s', undefined, 'b'), 'undefined b');
  assert.equal(format('%s', ''), '');
  assert.equal(format('<%s>', null), '<null>');
});

test('the place holder forms present in the 22 localization files are the ones the fixture formats (%s, %d, %%, %1$s to %4$s, %1$d, %2$d, %4$d), plus three no text formats; the forms callers format are %s, %d, %% and %1$s', () => {
  // present in the files; callers format %s, %d, %% and %1$s (HomePane.js:2577), %08X (XMLWriter.ts:225) and the recorder URL templates; the others sit in keys no caller reads
  const FORMATTED = ['%s', '%d', '%%', '%1$s', '%2$s', '%3$s', '%4$s', '%1$d', '%2$d', '%4$d'];
  // no key with these forms is formatted by a caller: the video panel's hours and minutes, the OBJ header's %tc or the damaged home message (a stray space flag in the Traditional Chinese file)
  const UNFORMATTED = ['%2$02d', '%tc', '%2$ d'];
  const resources = path.join(ROOT, 'sh3djs', 'resources');
  const files = fs.readdirSync(resources).filter((name) => /^localization.*\.json$/.test(name));
  assert.equal(files.length, 22);
  const found = new Set();
  for (const file of files) {
    for (const value of Object.values(JSON.parse(fs.readFileSync(path.join(resources, file), 'utf8')))) {
      for (const match of value.matchAll(/%(\d+\$)?[-#+ 0,(<]*\d*(\.\d+)?[tT]?[a-zA-Z%]/g)) {
        // a % that is only a percent sign of the text (the VAT labels: "% TV", "%(V"...) is no place holder of a formatted text
        if (/^%(\d+\$)?[sd%]$/.test(match[0]) || UNFORMATTED.includes(match[0])) {
          found.add(match[0]);
        }
      }
    }
  }
  assert.deepEqual([...found].filter((form) => !UNFORMATTED.includes(form)).sort(), [...FORMATTED].sort());
  assert.deepEqual([...found].filter((form) => UNFORMATTED.includes(form)).sort(), [...UNFORMATTED].sort());
  // every formatted form is in a row of the fixture
  const fixture = rows('java-output.txt', 'F').map(([text]) => text).join('\n');
  for (const form of FORMATTED) {
    assert.ok(fixture.includes(form), form);
  }
  assert.ok(fixture.includes('%08X'));
});

test('getStringFromKey takes the first bundle that holds the key, formats it with the parameters, and throws IllegalArgumentError for an unknown key (CoreTools.js:189-197)', () => {
  const bundles = [undefined, null, pageObject(page, { a: 'first %s', empty: '' }), pageObject(page, { a: 'second', b: 'only second: %d%%' })];
  assert.equal(CoreTools.getStringFromKey(bundles, 'a', 'x'), 'first x');
  assert.equal(CoreTools.getStringFromKey(bundles, 'a'), 'first %s');
  assert.equal(CoreTools.getStringFromKey(bundles, 'b', 7), 'only second: 7%');
  // an empty text is a text: it wins over the next bundle
  assert.equal(CoreTools.getStringFromKey([pageObject(page, { empty: '' }), pageObject(page, { empty: 'no' })], 'empty'), '');
  assert.throws(() => CoreTools.getStringFromKey(bundles, 'c'), (ex) => javaClassOf(ex) === 'java.lang.IllegalArgumentException' && ex.message === "Can't find resource bundle for c");
  assert.throws(() => CoreTools.getStringFromKey([], 'c'), (ex) => ex.message === "Can't find resource bundle for c");
});

test('loadResourceBundles asks for <base>_<language>_<country>.json, <base>_<language>.json and <base>.json, in that order, and answers undefined for a file it cannot read (CoreTools.js:167-182)', () => {
  const requests = page.XMLHttpRequest.requests;
  const resources = path.join(ROOT, 'sh3djs', 'resources');
  const json = (name) => JSON.parse(fs.readFileSync(path.join(resources, name), 'utf8'));
  const url = (name) => `${SCRIPT_FOLDER}resources/${name}`;
  requests.length = 0;
  // fr_CA has no file, fr and the base have
  const bundles = CoreTools.loadResourceBundles('resources/localization', 'fr_CA');
  assert.deepEqual(requests, [url('localization_fr_CA.json'), url('localization_fr.json'), url('localization.json')]);
  assert.equal(bundles.length, 3);
  assert.equal(bundles[0], undefined);
  assert.deepEqual(plain(Object.keys(bundles[1])), Object.keys(json('localization_fr.json')));
  assert.equal(bundles[2]['HomePane.about.message'], json('localization.json')['HomePane.about.message']);
  // a failed file is remembered: not requested again
  requests.length = 0;
  CoreTools.loadResourceBundles('resources/localization', 'fr_CA');
  assert.deepEqual(requests, [url('localization_fr.json'), url('localization.json')]);
  // a language without country, then none at all (null, undefined or empty)
  for (const [language, expected] of [['fr', ['localization_fr.json', 'localization.json']], [null, ['localization.json']], [undefined, ['localization.json']], ['', ['localization.json']]]) {
    requests.length = 0;
    assert.equal(CoreTools.loadResourceBundles('resources/localization', language).length, expected.length);
    assert.deepEqual(requests, expected.map(url));
  }
});

test('loadResourceBundles keeps an absolute URL and a URL with a scheme, and adds one new request id to every file of a call that is told not to cache (CoreTools.js:167-170)', () => {
  const requests = page.XMLHttpRequest.requests;
  requests.length = 0;
  CoreTools.loadResourceBundles('https://h.test/catalog', 'es_ES', true);
  CoreTools.loadResourceBundles('/catalogs/furniture', null, false);
  CoreTools.loadResourceBundles('/catalogs/textures', null, true);
  assert.deepEqual(requests, [
    'https://h.test/catalog_es_ES.json?requestId=00000000-0000-4000-8000-000000000001', 'https://h.test/catalog_es.json?requestId=00000000-0000-4000-8000-000000000001',
    'https://h.test/catalog.json?requestId=00000000-0000-4000-8000-000000000001', '/catalogs/furniture.json', '/catalogs/textures.json?requestId=00000000-0000-4000-8000-000000000002']);
});

test('getKeys lists the keys of the bundles, the first bundle that has a key first, and skips the bundles that are missing (CoreTools.js:203-211)', () => {
  const bundles = [pageObject(page, { b: '1', a: '2' }), undefined, null, pageObject(page, { c: '3', a: '4' })];
  assert.deepEqual(plain(CoreTools.getKeys(bundles)), ['b', 'a', 'c']);
  assert.deepEqual(plain(CoreTools.getKeys([])), []);
});

test('removeAccents takes the combining marks off the NFD form of a text, and returns null and undefined as they are (CoreTools.js:152-160)', () => {
  assert.equal(CoreTools.removeAccents('éèâ'), 'eea');
  assert.equal(CoreTools.removeAccents('ÀÉÎÕÜ ñ ç'), 'AEIOU n c');
  // the same letter written decomposed
  assert.equal(CoreTools.removeAccents('éà'), 'ea');
  // letters with no decomposition stay, and so does everything else
  assert.equal(CoreTools.removeAccents('ß ø ł plain 123'), 'ß ø ł plain 123');
  assert.equal(CoreTools.removeAccents(''), '');
  assert.equal(CoreTools.removeAccents(null), null);
  assert.equal(CoreTools.removeAccents(undefined), undefined);
});

// A key that is not a string, with the equals and hashCode of a Java object
function pageKey(id, equalHash = id) {
  const calls = { equals: 0, hashCode: 0 };
  const key = pageObject(page, {
    id,
    equals(other) {
      calls.equals++;
      return other !== null && typeof other === 'object' && other.id === id;
    },
    hashCode() {
      calls.hashCode++;
      return equalHash;
    },
  });
  return { key, calls };
}

test('a map object holds a string key as a property and any other key in a list of entries, found by equals after a comparison of hashCode, and by identity (CoreTools.js:219-322)', () => {
  const map = pageObject(page);
  // string keys
  assert.equal(CoreTools.getFromMap(map, 'a'), null);
  CoreTools.putToMap(map, 'a', 1);
  CoreTools.putToMap(map, 'b', 0);
  assert.equal(CoreTools.getFromMap(map, 'a'), 1);
  assert.equal(CoreTools.getFromMap(map, 'b'), 0);
  assert.equal(map.entries, undefined);
  assert.deepEqual(plain(CoreTools.valuesFromMap(map)), [1, 0]);
  assert.equal(CoreTools.removeFromMap(map, 'a'), 1);
  assert.equal(CoreTools.removeFromMap(map, 'a'), null);
  assert.equal(CoreTools.removeFromMap(map, 'b'), 0);
  assert.deepEqual(plain(CoreTools.valuesFromMap(map)), []);
  // a get with an object key before any put (PlanComponent's caches are asked first): nothing is found, and the entry list is there
  const untouched = pageObject(page, {});
  assert.equal(CoreTools.getFromMap(untouched, pageKey(7).key), null);
  assert.deepEqual(plain(untouched.entries), []);
  // objects with equals and hashCode: an equal key finds the entry, another does not
  const first = pageKey(1);
  const equalToFirst = pageKey(1);
  const other = pageKey(2);
  CoreTools.putToMap(map, first.key, 'one');
  assert.equal(map.entries.length, 1);
  assert.equal(map.entries[0].keyHashCode, 1);
  assert.equal(map.entries[0].key, first.key);
  // the base's PlanComponent.js:3735-3736 walks the entries of the wall areas with getKey and getValue
  assert.equal(map.entries[0].getKey(), first.key);
  assert.equal(map.entries[0].getValue(), 'one');
  assert.equal(CoreTools.getFromMap(map, equalToFirst.key), 'one');
  assert.equal(CoreTools.getFromMap(map, other.key), null);
  // an equal key replaces the value and adds no entry
  CoreTools.putToMap(map, equalToFirst.key, 'uno');
  CoreTools.putToMap(map, other.key, 'two');
  assert.equal(map.entries.length, 2);
  assert.equal(CoreTools.getFromMap(map, first.key), 'uno');
  assert.deepEqual(plain(CoreTools.valuesFromMap(map)), ['uno', 'two']);
  assert.equal(CoreTools.removeFromMap(map, equalToFirst.key), 'uno');
  assert.equal(CoreTools.removeFromMap(map, equalToFirst.key), null);
  assert.deepEqual(plain(CoreTools.valuesFromMap(map)), ['two']);
});

test('the map helpers compare hashCode before equals, call equals only on an entry of the same hash, and take identity as equal (CoreTools.js:226-232, :255-260, :290-295)', () => {
  const map = pageObject(page);
  const stored = pageKey(1, 7);
  const sameHash = pageKey(2, 7);
  const otherHash = pageKey(1, 8);
  CoreTools.putToMap(map, stored.key, 'stored');
  stored.calls.equals = 0;
  // another hash: equals is not asked, though the keys would be equal
  assert.equal(CoreTools.getFromMap(map, otherHash.key), null);
  assert.equal(stored.calls.equals, 0);
  // the same hash and not equal: asked once, not found
  assert.equal(CoreTools.getFromMap(map, sameHash.key), null);
  assert.equal(stored.calls.equals, 1);
  // the identical key is found whatever its equals and hash say
  const liar = pageObject(page, { equals: () => false, hashCode: () => 3 });
  CoreTools.putToMap(map, liar, 'liar');
  assert.equal(CoreTools.getFromMap(map, liar), 'liar');
  // a key with neither is found by identity only (the lists of walls the plan caches areas of)
  const walls = pageArray(page, ['wall']);
  CoreTools.putToMap(map, walls, 'walls');
  assert.equal(map.entries[2].keyHashCode, undefined);
  assert.equal(CoreTools.getFromMap(map, walls), 'walls');
  assert.equal(CoreTools.getFromMap(map, pageArray(page, ['wall'])), null);
  // a key with a hash and no equals is found by identity too
  const hashOnly = pageObject(page, { hashCode: () => 5 });
  CoreTools.putToMap(map, hashOnly, 'hash');
  assert.equal(CoreTools.getFromMap(map, hashOnly), 'hash');
  assert.equal(CoreTools.getFromMap(map, pageObject(page, { hashCode: () => 5 })), null);
});

test('removeFromMap of an object key on a map that never held one answers null, where the base read the length of undefined (ruling P3b-T3-2; CoreTools.js:290)', () => {
  const map = pageObject(page, { a: 1 });
  assert.equal(CoreTools.removeFromMap(map, pageKey(1).key), null);
  assert.equal(map.entries, undefined);
});

test('sortArray sorts in place with a comparator object (its compare) or with a function (CoreTools.js:330-337)', () => {
  const array = pageArray(page, [3, 1, 2]);
  const result = CoreTools.sortArray(array, { compare: (e1, e2) => e1 - e2 });
  assert.equal(result, undefined);
  assert.deepEqual(plain(array), [1, 2, 3]);
  CoreTools.sortArray(array, (e1, e2) => e2 - e1);
  assert.deepEqual(plain(array), [3, 2, 1]);
  // the comparator object is called as a method of itself
  const comparator = { factor: -1, compare(e1, e2) { return this.factor * (e1 - e2); } };
  CoreTools.sortArray(array, comparator);
  assert.deepEqual(plain(array), [3, 2, 1]);
});

test('merge copies the enumerable properties of the source, its inherited ones included, over the destination (CoreTools.js:347-351)', () => {
  const destination = pageObject(page, { a: 1, b: 2 });
  const prototype = { inherited: 'i' };
  const source = Object.assign(Object.create(prototype), { b: 3, c: 4 });
  const result = CoreTools.merge(destination, source);
  assert.equal(result, undefined);
  assert.deepEqual({ ...destination }, { a: 1, b: 3, c: 4, inherited: 'i' });
});

function fontPage(platform) {
  const fontPage = loadCore({ stubs: ['navigator', 'document'] });
  fontPage.navigator.platform = platform;
  return fontPage;
}
const names = (list) => rows('base-output.txt', list).map(([name]) => name);
// the observer's answer, as plain data
function fontNames(fontPage) {
  const answers = [];
  fontPage.CoreTools.loadAvailableFontNames((list) => answers.push(plain(list)));
  return answers;
}

test('loadAvailableFontNames hands over the fixed list of the system, when the browser has no document.fonts or cannot tell a font that does not exist (CoreTools.js:370-403)', () => {
  const WINDOWS = rows('base-output.txt', 'W').map(([name]) => name);
  const MAC = rows('base-output.txt', 'M').map(([name]) => name);
  const OTHER = rows('base-output.txt', 'D').map(([name]) => name);
  assert.deepEqual([WINDOWS.length, MAC.length, OTHER.length], [59, 61, 10]);
  for (const [platform, expected] of [['Win32', WINDOWS], ['MacIntel', MAC], ['Linux x86_64', OTHER], ['', OTHER]]) {
    // a browser without document.fonts, then Chromium's, which answers true for any family
    const withoutFonts = fontPage(platform);
    delete withoutFonts.document.fonts;
    assert.deepEqual(fontNames(withoutFonts), [expected], platform);
    const chromium = fontPage(platform);
    const answers = fontNames(chromium);
    assert.deepEqual(answers, [expected], platform);
    assert.deepEqual(chromium.document.fonts.checked, ["12px '@$#%#$@"]);
  }
});

test('loadAvailableFontNames keeps the fonts of both lists that the browser has, once each and sorted, when check tells a font that does not exist (CoreTools.js:379-398)', async () => {
  const have = new Set(['Segoe UI', 'Arial', 'Menlo', 'Georgia', 'Zapfino']);
  const fontsPage = fontPage('Linux x86_64');
  const asked = [];
  // a browser that tells fonts apart: false for a family that does not exist, which is the one the code was written for
  fontsPage.document.fonts.check = (font) => {
    asked.push(font);
    return have.has(/^12px '([^']*)'?$/.exec(font)[1]);
  };
  const answers = [];
  const called = new Promise((resolve) => {
    fontsPage.CoreTools.loadAvailableFontNames((list) => {
      answers.push(plain(list));
      resolve();
    });
  });
  // not before document.fonts.ready
  assert.deepEqual(answers, []);
  await called;
  assert.deepEqual(answers, [['Arial', 'Georgia', 'Menlo', 'Segoe UI', 'Zapfino']]);
  assert.equal(asked[0], "12px '@$#%#$@");
  // each name of the lists is asked about, a family of both lists once it is available
  const tested = new Set([...names('W'), ...names('M')]);
  assert.deepEqual(new Set(asked.slice(1).map((font) => /^12px '(.*)'$/.exec(font)[1])), tested);
  assert.equal(asked.length - 1, names('W').length + names('M').length - [...have].filter((font) => names('W').includes(font) && names('M').includes(font)).length);
});

test('CoreTools, ColorTools and ImageTools are in the recorder worker, which has no document: they only define their namespaces when they load (P3b-C)', () => {
  const worker = loadWorker();
  assert.equal(typeof worker.CoreTools, 'object');
  assert.equal(worker.CoreTools.format('%s=%d%%', 'a', 5), 'a=5%');
  assert.deepEqual([typeof worker.ColorTools, typeof worker.ImageTools], ['object', 'object']);
});
