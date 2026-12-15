// DefaultFurnitureCatalog.ts and DefaultTexturesCatalog.ts against Java's DefaultFurnitureCatalog and DefaultTexturesCatalog (bb90e71), which read .properties
// files, run by OpenJDK 21 (tests/unit/fixtures/page/default-catalogs/java-output.txt: its `#` lines are the program and the way to print it again).
// The page reads the same text as JSON files (CoreTools.loadResourceBundles); the test makes a bundle of each .properties file of the fixture, and for the
// catalogue the page ships (sh3djs/resources) reads the JSON itself, through the XMLHttpRequest stub, in four locales.
//
// What is compared: every piece of furniture and every texture of a run, as a line of `name=value` fields (tests/unit/support/catalog-lines.mjs).
// Content URLs are compared by their file name only: Java's are `jar:file:...!/name` or `file:` URLs of its classpath and the page's are the
// base URL plus the file name, so the part before the last `/` cannot be the same; the file name is the value the key holds.
// Floats are compared as Float.toString writes them (a float the model holds as a double is printed with the page's Floats.toString).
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
  const page = loadCore({ stubs: ['XMLHttpRequest'] });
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

/** The lines of each id as a map. */
function byId(lines) {
  return new Map(lines.map((line) => [line.split('\t')[1], line]));
}

/** Asserts that the lines of the page are Java's, id by id and field by field, so that a failure names the piece and the field. */
function assertSame(actual, expected, run) {
  const wanted = byId(expected);
  const got = byId(actual);
  // two lines sharing an id (or a piece with no id) would collapse in the maps without a word
  assert.equal(got.size, actual.length, `${run}: the page's lines have distinct ids`);
  assert.equal(wanted.size, expected.length, `${run}: Java's lines have distinct ids`);
  assert.deepEqual([...got.keys()], [...wanted.keys()], `${run}: the ids`);
  for (const [id, line] of wanted) {
    const fields = line.split('\t');
    const pageFields = got.get(id).split('\t');
    assert.deepEqual(pageFields, fields, `${run}: ${id}`);
  }
}

let first = null;
for (const locale of ['en_GB', 'fr_FR', 'ja_JP', 'pt_BR']) {
  test(`the bundled catalogue read in ${locale} is what Java reads (${locale} chain: ${locale === 'en_GB' ? 'the root bundle' : 'the locale, then the root'})`, () => {
    const lines = bundledLines(locale, first);
    if (first === null) {
      first = new Map(lines.map((line) => [line.split('\t')[1], line]));
    }
    assertSame(lines, java.get(`bundled ${locale}`), `bundled ${locale}`);
  });
}

test('the synthetic catalogue (entries the bundled one lacks) is what Java reads', () => {
  assertSame(syntheticLines(), java.get('synthetic en_GB'), 'synthetic en_GB');
});

// The creation dates: `date <text> <milliseconds or ParseException>` lines of Java's output, SimpleDateFormat("yyyy-MM-dd").parse in the UTC zone, a JDK class
// alone. The page reads the digits of the year, the month (from 1) and the day, in the zone of the machine, so a month or a day out of range moves the date as
// Java's lenient parser does. Not kept (ruling P4-T3-4, docs/FORK.md "Findings left unfixed"): a year before 1583, which Java reads in the Julian calendar, a
// sign or a blank before a number, and digits that are not 0 to 9 (a full-width 2020).
const NOT_KEPT = new Set(['20-03-15', '0020-03-15', '-2020-03-15', '1-1-1', '0-1-1', '1582-10-10', '2020--3-15', '2020- 3-15', '\uFF12\uFF10\uFF12\uFF10-03-15']);

test('a creation date is the one Java reads, or an error where Java gives a ParseException', () => {
  const page = loadCore();
  let checked = 0;
  for (const line of java.get('dates')) {
    const [, text, expected] = line.split('\t');
    if (NOT_KEPT.has(text)) {
      continue;
    }
    if (expected === 'ParseException') {
      assert.throws(() => page.DefaultFurnitureCatalog.parseDate(text), (error) => error instanceof page.IllegalArgumentError, JSON.stringify(text));
    } else {
      assert.equal(page.DefaultFurnitureCatalog.parseDate(text), Number(expected), JSON.stringify(text));
    }
    checked++;
  }
  assert.equal(checked, java.get('dates').length - NOT_KEPT.size);
});

test('the years the page does not keep are read as Gregorian years, a few days from Java\'s Julian ones (ruling P4-T3-4)', () => {
  const page = loadCore();
  assert.equal(new Date(page.DefaultFurnitureCatalog.parseDate('0020-03-15')).getUTCFullYear(), 20);
  for (const text of ['-2020-03-15', '2020--3-15', '2020- 3-15', '\uFF12\uFF10\uFF12\uFF10-03-15']) {
    assert.throws(() => page.DefaultFurnitureCatalog.parseDate(text), (error) => error instanceof page.IllegalArgumentError, text);
  }
});

// The paths the fixture does not run: a reader made with no list or no base, the libraries, the digests of the contents, the errors that are not Java's
// NumberFormatException or MissingResourceException (they are not swallowed), and the checks of the counts of values.

/** The page with the two catalogues' JSON files served from `files`, the bundles by URL. */
function pageServing(files) {
  const page = loadCore({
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
  return page;
}

/** The first piece of furniture of the catalogue the page reads from `bundle`, an object of the keys of a .properties file. */
function readPiece(bundle, page = pageServing({ 'https://t.test/f.json': bundle }), base = 'https://base.test/') {
  const catalog = new page.DefaultFurnitureCatalog(['https://t.test/f.json'], base);
  return Array.from(catalog.getCategories()).flatMap((category) => Array.from(category.getFurniture()))[0];
}

const PIECE = {
  'name#1': 'P', 'category#1': 'C', 'icon#1': 'i.png', 'model#1': 'm.obj', 'width#1': '10', 'depth#1': '20', 'height#1': '30',
  'movable#1': 'true', 'doorOrWindow#1': 'false',
};

test('a catalogue made with no list of files, or no base URL, is empty or gives the URLs of its files as they are', () => {
  const page = pageServing({ 'https://t.test/f.json': PIECE });
  assert.equal(new page.DefaultFurnitureCatalog(null, null).getCategories().length, 0);
  assert.equal(new page.DefaultTexturesCatalog(null, null).getCategories().length, 0);
  assert.equal(readPiece(PIECE, page, null).getModel().getURL(), 'm.obj');
  const jarBundle = { ...PIECE, 'icon#1': 'https://x.test/a.zip!/i.png' };
  const jar = readPiece(jarBundle, pageServing({ 'https://t.test/f.json': jarBundle }), null).getIcon();
  assert.equal(jar.isJAREntry(), true);
  assert.equal(jar.getJAREntryName(), 'i.png');
});

test('the catalogues have no library: the page loads no plug-in', () => {
  const page = pageServing({});
  assert.equal(new page.DefaultFurnitureCatalog(null, null).getLibraries().length, 0);
  assert.equal(new page.DefaultTexturesCatalog(null, null).getLibraries().length, 0);
});

test('the digest of a content is told to the content digest manager, unless it is empty', () => {
  const page = pageServing({ 'https://t.test/f.json': { ...PIECE, 'modelDigest#1': 'c2hhMQ==', 'iconDigest#1': '' } });
  const piece = readPiece(null, page);
  const manager = page.ContentDigestManager.getInstance();
  assert.equal(manager.getPermanentContentDigest(piece.getModel()), piece.getModel());
  assert.equal(manager.getPermanentContentDigest(piece.getIcon()), null);
  const textures = pageServing({
    'https://t.test/t.json': { 'name#1': 'T', 'category#1': 'C', 'image#1': 'i.png', 'imageDigest#1': 'dGV4', 'width#1': '1', 'height#1': '1' },
  });
  const texture = Array.from(new textures.DefaultTexturesCatalog(['https://t.test/t.json'], 'https://base.test/').getCategories())[0].getTextures()[0];
  assert.equal(textures.ContentDigestManager.getInstance().getPermanentContentDigest(texture.getImage()), texture.getImage());
});

test('an ignored piece or texture still tells the digests of its contents, and an empty digest none (defect 675: the image key of a texture)', () => {
  const page = pageServing({
    'https://t.test/f.json': { 'ignored#1': 'true', 'icon#1': 'i.png', 'iconDigest#1': 'aWNvbg==', 'planIcon#1': 'p.png', 'planIconDigest#1': '', 'model#1': 'm.obj', 'modelDigest#1': 'bW9kZWw=' },
    'https://t.test/t.json': { 'ignored#1': 'true', 'image#1': 't.png', 'imageDigest#1': 'dGV4' },
  });
  new page.DefaultFurnitureCatalog(['https://t.test/f.json'], 'https://base.test/');
  new page.DefaultTexturesCatalog(['https://t.test/t.json'], 'https://base.test/');
  const manager = page.ContentDigestManager.getInstance();
  for (const file of ['i.png', 'm.obj', 't.png']) {
    assert.equal(manager.getPermanentContentDigest(page.URLContent.fromURL(`https://base.test/${file}`)).getURL(), `https://base.test/${file}`);
  }
  assert.equal(manager.getPermanentContentDigest(page.URLContent.fromURL('https://base.test/p.png')), null);
});

test('a number that is not one stops the reading with Java\'s NumberFormatException, where it was NaN', () => {
  const page = pageServing({ 'https://t.test/f.json': { ...PIECE, 'width#1': 'wide' } });
  assert.throws(() => readPiece(null, page), (error) => error instanceof page.NumberFormatError);
});

test('a model size is a long, read as Java reads it', () => {
  assert.equal(readPiece({ ...PIECE, 'modelSize#1': '12345678901' }).getModelSize(), 12345678901);
});

test('only the errors of Java are caught: another one stops the reading (a catch of any error made a typo a missing key)', () => {
  const failing = (namespace, name, error, bundle, only = () => true) => {
    const page = pageServing({ 'https://t.test/f.json': bundle });
    const original = page[namespace][name];
    page[namespace][name] = (...args) => (only(args[0]) ? (() => { throw error; })() : original.apply(page[namespace], args));
    try {
      return assert.throws(() => readPiece(bundle, page), (thrown) => thrown === error);
    } finally {
      page[namespace][name] = original;
    }
  };
  failing('CoreTools', 'getStringFromKey', new RangeError('other'), { ...PIECE, 'x#2:PRICE': '1' });
  failing('Ints', 'parseInt', new RangeError('other'), { ...PIECE, 'x#2': '1' });
  failing('Enums', 'valueOf', new RangeError('other'), { ...PIECE, 'x#1:PRICE': '1' });
  failing('Floats', 'parseFloat', new RangeError('other'), { ...PIECE, 'modelRotation#1': '7 0 0 0 1 0 0 0 1' }, (text) => text === '7');
});

test('a list of values of another count than its first key is refused, as Java does (IllegalArgumentException)', () => {
  const door = { ...PIECE, 'doorOrWindow#1': 'true', 'doorOrWindowSashXAxis#1': '1 2', 'doorOrWindowSashYAxis#1': '1',
    'doorOrWindowSashWidth#1': '1 2', 'doorOrWindowSashStartAngle#1': '0 0', 'doorOrWindowSashEndAngle#1': '0 0' };
  assert.throws(() => readPiece(door), { message: 'Expected 2 values in doorOrWindowSashYAxis#1 key' });
  assert.throws(() => readPiece({ ...PIECE, 'shelfBoxes#1': '1 2 3 4 5' }), { message: 'Expected a multiple of 6 values in shelfBoxes#1 key' });
});
