// DefaultFurnitureCatalog.ts and DefaultTexturesCatalog.ts against Java's DefaultFurnitureCatalog and DefaultTexturesCatalog (bb90e71), which read .properties
// files, run by OpenJDK 21 (tests/unit/fixtures/page/default-catalogs/java-output.txt: its `#` lines are the program and the way to print it again).
// The page reads the same text as JSON files (CoreTools.loadResourceBundles); the test makes a bundle of each .properties file of the fixture, and for the
// catalogue the page ships (sh3djs/resources) reads the JSON itself, through the XMLHttpRequest stub, in four locales.
//
// What is compared: every piece of furniture and every texture of a run, as a line of `name=value` fields (tests/unit/support/catalog-lines.mjs).
// Content URLs are compared by their file name only: Java's are `jar:file:...!/name` or `file:` URLs of its classpath and the page's are the
// base URL plus the file name, so the part before the last `/` cannot be the same; the file name is the value the key holds.
// Floats are compared as Float.toString writes them (a float the model holds as a double is printed with the page's Floats.toString).
//
// Step 1 of plan 4, Task 3: the reader is still the hand-written page file, so where it differs from Java the test asserts the value the page gives
// (base-values.json: run, id, field, the page's value) and Java's line for everything else; each entry becomes a numbered defect in the next commit.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadCore } from '../support/core.mjs';
import { SCRIPT_FOLDER } from '../support/browser-stubs.mjs';
import { catalogLines, differences } from '../support/catalog-lines.mjs';

process.env.TZ = 'UTC';

const FIXTURES = new URL('../fixtures/page/default-catalogs/', import.meta.url);

/** The runs of Java's output by `<label> <locale>`, each the lines Java printed. */
const java = new Map();
let current = [];
for (const line of readFileSync(new URL('java-output.txt', FIXTURES), 'utf8').split('\n')) {
  if (line.startsWith('@ ')) {
    current = [];
    java.set(line.slice(2), current);
  } else if (line !== '' && !line.startsWith('#')) {
    current.push(line);
  }
}

/** The entries of a .properties file as the page's JSON holds them: a key's `\:` is its `:`, a value keeps its trailing spaces. */
function bundleOf(file) {
  const bundle = {};
  for (const line of readFileSync(new URL(`synthetic/com/eteks/sweethome3d/io/${file}`, FIXTURES), 'latin1').split('\n')) {
    if (line !== '' && !line.startsWith('#')) {
      const index = line.indexOf('=');
      bundle[line.slice(0, index).replaceAll('\\:', ':')] = line.slice(index + 1);
    }
  }
  return bundle;
}

/** The lines of the page's two catalogues of the bundled files, for one default locale. */
function bundledLines(locale, reference) {
  const page = loadCore({ application: ["UserPreferences.js", "DefaultFurnitureCatalog.js", "DefaultTexturesCatalog.js"], stubs: ['XMLHttpRequest'] });
  page.Locales.setDefault(locale);
  const furniture = new page.DefaultFurnitureCatalog([`${SCRIPT_FOLDER}resources/DefaultFurnitureCatalog.json`], 'https://example.test/');
  const textures = new page.DefaultTexturesCatalog([`${SCRIPT_FOLDER}resources/DefaultTexturesCatalog.json`], 'https://example.test/');
  const lines = catalogLines(page, furniture, textures);
  return reference === null ? lines : differences(lines, reference);
}

/** The lines of the page's two catalogues of the synthetic files (en-GB). */
function syntheticLines() {
  const files = {
    'https://synthetic.test/DefaultFurnitureCatalog.json': bundleOf('DefaultFurnitureCatalog.properties'),
    'https://synthetic.test/DefaultTexturesCatalog.json': bundleOf('DefaultTexturesCatalog.properties'),
  };
  const page = loadCore({
    application: ["UserPreferences.js", "DefaultFurnitureCatalog.js", "DefaultTexturesCatalog.js"],
    prepare: (context) => {
      context.XMLHttpRequest = class {
        open(method, url) { this.url = url; }
        send() {
          this.status = this.url in files ? 200 : 404;
          this.responseText = this.url in files ? JSON.stringify(files[this.url]) : '';
        }
      };
    },
  });
  page.Locales.setDefault('en_GB');
  const furniture = new page.DefaultFurnitureCatalog(['https://synthetic.test/DefaultFurnitureCatalog.json'], 'https://example.test/');
  const textures = new page.DefaultTexturesCatalog(['https://synthetic.test/DefaultTexturesCatalog.json'], 'https://example.test/');
  return catalogLines(page, furniture, textures);
}

/** The values the page reader gives where it differs from Java: run, then id, then field name and value. */
const baseValues = JSON.parse(readFileSync(new URL('base-values.json', FIXTURES), 'utf8'));

/** Java's lines of a run, with the page's value in each field of base-values.json. */
function javaWithBase(run) {
  const table = baseValues[run] ?? {};
  return java.get(run).map((line) => {
    const fields = line.split('\t');
    const entry = table[fields[1].slice(3)];
    return entry === undefined ? line : fields.map((field) => {
      const name = field.slice(0, field.indexOf('='));
      return name in entry ? `${name}=${entry[name]}` : field;
    }).join('\t');
  });
}

/** The lines of each id as a map. */
function byId(lines) {
  return new Map(lines.map((line) => [line.split('\t')[1], line]));
}

/** Asserts that the lines of the page are Java's, id by id and field by field, so that a failure names the piece and the field. */
function assertSame(actual, expected, run) {
  const wanted = byId(expected);
  const got = byId(actual);
  assert.deepEqual([...got.keys()], [...wanted.keys()], `${run}: the ids`);
  for (const [id, line] of wanted) {
    const fields = line.split('\t');
    const pageFields = got.get(id).split('\t');
    assert.deepEqual(pageFields, fields, `${run}: ${id}`);
  }
}

let first = null;
for (const locale of ['en_GB', 'fr_FR', 'ja_JP', 'pt_BR']) {
  test(`the bundled catalogue read in ${locale} is what Java reads, but for base-values.json (${locale} chain: ${locale === 'en_GB' ? 'the root bundle' : 'the locale, then the root'})`, () => {
    const lines = bundledLines(locale, first);
    if (first === null) {
      first = new Map(lines.map((line) => [line.split('\t')[1], line]));
    }
    assertSame(lines, javaWithBase(`bundled ${locale}`), `bundled ${locale}`);
  });
}

test('the synthetic catalogue (entries the bundled one lacks) is what Java reads, but for base-values.json', () => {
  assertSame(syntheticLines(), javaWithBase('synthetic en_GB'), 'synthetic en_GB');
});
