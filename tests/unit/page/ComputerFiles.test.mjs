// ComputerFiles (sh3djs/src/ComputerFiles.ts, written for this fork, no Java original): the file names and the CSV text of "Open from computer",
// "Save to computer" and "Export to CSV", the browser's file chooser and download, and the reader of a home file of the computer, which refuses every content
// that is not inside the file. The values are the ones the feature promises (docs/FEATURES.md), not read from the code's output: Sweet Home 3D desktop reads
// a zip with a Home.xml entry named .sh3d (DefaultHomeInputStream.java:266-305 at bb90e71); the CSV columns are the table's (FurnitureTablePanel.js);
// a cell that starts with = + - @ TAB or CR is a formula to a spreadsheet (OWASP, "CSV Injection"), so a text cell starting with one gets a leading apostrophe
// and a number is never changed. The same checks run in Chromium in tests/e2e/computer-files.spec.ts.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';
import { zipOf } from '../support/zip-builder.mjs';

/** A minimal document: the elements chooseFile and download make, the body they are appended to, the events they listen to. */
function fakeDocument() {
  const doc = {
    appended: [],
    removed: [],
    body: {
      appendChild(element) { doc.appended.push(element); },
      removeChild(element) { doc.removed.push(element); },
    },
    createElement(tag) {
      return {
        tag, attributes: {}, listeners: {}, clicked: 0, hidden: false, files: null,
        setAttribute(name, value) { this.attributes[name] = value; },
        addEventListener(name, listener) { this.listeners[name] = listener; },
        click() { this.clicked++; },
      };
    },
  };
  return doc;
}

const STUBS = ['asyncXMLHttpRequest', 'blob', 'crypto', 'setTimeout'];
/** A page with the stubs the recorder meets; `withFakeDocument` replaces the harness's document by a fake one (for the file chooser and the download). */
function newPage(withFakeDocument = true) {
  const document = fakeDocument();
  const page = loadCore({ stubs: withFakeDocument ? STUBS : [...STUBS, 'document'], prepare: withFakeDocument ? (context) => { context.document = document; } : undefined });
  page.Locales.setDefault('en');
  return { page, document };
}
const { page, document } = newPage();
const { ComputerFiles } = page;

test('homeNameFromFile drops a home extension of any case and a folder, nothing else', () => {
  assert.equal(ComputerFiles.homeNameFromFile('Casa ñ.sh3d'), 'Casa ñ');
  assert.equal(ComputerFiles.homeNameFromFile('Casa.SH3X'), 'Casa');
  assert.equal(ComputerFiles.homeNameFromFile('dir/Casa.sh3d'), 'Casa');
  assert.equal(ComputerFiles.homeNameFromFile('plan.v2.txt'), 'plan.v2.txt');
  assert.equal(ComputerFiles.homeNameFromFile('.sh3d'), '.sh3d');
});

test('homeFileName: the home name, else the opened file name, else "home", always with .sh3d', () => {
  assert.equal(ComputerFiles.homeFileName('Casa', 'default', undefined), 'Casa.sh3d');
  assert.equal(ComputerFiles.homeFileName('Casa.sh3x', 'default', undefined), 'Casa.sh3d');
  assert.equal(ComputerFiles.homeFileName('default', 'default', 'first'), 'first.sh3d');
  assert.equal(ComputerFiles.homeFileName(null, 'default', 'first.sh3x'), 'first.sh3d');
  assert.equal(ComputerFiles.homeFileName(null, 'default', ''), 'home.sh3d');
  assert.equal(ComputerFiles.homeFileName('', undefined, undefined), 'home.sh3d');
});

test('csvField quotes a field with a comma, a quote or a line break and doubles its quotes', () => {
  assert.equal(ComputerFiles.csvField('plain'), 'plain');
  assert.equal(ComputerFiles.csvField('a,b'), '"a,b"');
  assert.equal(ComputerFiles.csvField('say "hi"'), '"say ""hi"""');
  assert.equal(ComputerFiles.csvField('a\nb'), '"a\nb"');
  assert.equal(ComputerFiles.csvField('a\rb'), '"a\rb"');
});

test('neutralizedText prefixes an apostrophe to a text starting with = + - @ TAB or CR, and only to those', () => {
  for (const first of ['=', '+', '-', '@', '\t', '\r']) {
    assert.equal(ComputerFiles.neutralizedText(`${first}SUM(A1)`), `'${first}SUM(A1)`, JSON.stringify(first));
  }
  assert.equal(ComputerFiles.neutralizedText('a=b'), 'a=b');
  assert.equal(ComputerFiles.neutralizedText("'=x"), "'=x");
  assert.equal(ComputerFiles.neutralizedText(''), '');
  assert.equal(ComputerFiles.neutralizedText('Mesa'), 'Mesa');
});

test('escapeHtml escapes the five characters of HTML', () => {
  assert.equal(ComputerFiles.escapeHtml(`<a href="x">Tom & 'Jerry'</a>`), '&lt;a href=&quot;x&quot;&gt;Tom &amp; &#39;Jerry&#39;&lt;/a&gt;');
});

function catalog(name, width = 40) {
  return new page.CatalogPieceOfFurniture(name, null, null, width, 40, 50, 0, true, null, null, [[1, 0, 0], [0, 1, 0], [0, 0, 1]], 0, null, null, 0, 0, 1, false);
}
function pieceOf(name, width) {
  return new page.HomePieceOfFurniture(catalog(name, width));
}

test('furnitureCsv: BOM, titles of the visible columns, a row per piece, groups followed by their pieces', () => {
  const home = new page.Home();
  const group = new page.HomeFurnitureGroup([pieceOf('Silla', 40), pieceOf('Lámpara', 10)], 'Grupo');
  home.addPieceOfFurniture(pieceOf('Mesa, "grande"', 120.456));
  home.addPieceOfFurniture(group);
  home.setFurnitureVisibleProperties(['NAME', 'WIDTH', 'MOVABLE', 'BOGUS']);
  const csv = ComputerFiles.furnitureCsv(home, (column) => `T-${column}`);
  assert.equal(csv, '\uFEFFT-NAME,T-WIDTH,T-MOVABLE\r\n"Mesa, ""grande""",120.46,true\r\nGrupo,40,true\r\nSilla,40,true\r\nLámpara,10,true\r\n');
});

test('furnitureCsv neutralises the text cells of each leading character and leaves numbers alone (a negative X, Y and elevation stay numbers)', () => {
  const home = new page.Home();
  const names = ['=1+1', '+1', '-1', '@A1', '\tx', '\rx'];
  names.forEach((name, i) => {
    const piece = pieceOf(name, 40);
    piece.setX(-50 - i);
    piece.setY(-5);
    piece.setElevation(-2.5);
    piece.setDescription('=D');
    home.addPieceOfFurniture(piece);
  });
  home.setFurnitureVisibleProperties(['NAME', 'DESCRIPTION', 'X', 'Y', 'ELEVATION']);
  const csv = ComputerFiles.furnitureCsv(home, (column) => column);
  const rows = csv.slice(1).split('\r\n');
  assert.equal(rows[0], 'NAME,DESCRIPTION,X,Y,ELEVATION');
  // home.getFurniture() order is the order of addition; a \r in a field is quoted
  assert.equal(rows[1], "'=1+1,'=D,-50,-5,-2.5");
  assert.equal(rows[2], "'+1,'=D,-51,-5,-2.5");
  assert.equal(rows[3], "'-1,'=D,-52,-5,-2.5");
  assert.equal(rows[4], "'@A1,'=D,-53,-5,-2.5");
  assert.equal(rows[5], "'\tx,'=D,-54,-5,-2.5");
  assert.ok(csv.includes('"\'\rx",\'=D,-55,-5,-2.5'));
});

test('pieceValue: every column, empty for what a piece lacks and for an unknown column', () => {
  const piece = pieceOf('X', 10);
  for (const column of ['CATALOG_ID', 'DESCRIPTION', 'CREATOR', 'LICENSE', 'LEVEL', 'COLOR', 'TEXTURE', 'PRICE', 'VALUE_ADDED_TAX_PERCENTAGE', 'VALUE_ADDED_TAX', 'PRICE_VALUE_ADDED_TAX_INCLUDED', 'MODEL_SIZE', 'NOPE']) {
    assert.equal(ComputerFiles.pieceValue(piece, column), '', column);
  }
  assert.equal(ComputerFiles.pieceValue(piece, 'NAME'), 'X');
  for (const [column, expected] of [['WIDTH', '10'], ['DEPTH', '40'], ['HEIGHT', '50'], ['X', '5'], ['Y', '20'], ['ELEVATION', '0'], ['ANGLE', '0'],
    ['MOVABLE', 'true'], ['DOOR_OR_WINDOW', 'false'], ['VISIBLE', 'true']]) {
    assert.equal(ComputerFiles.pieceValue(piece, column), expected, column);
  }
  piece.setColor(0xFF00AA);
  assert.equal(ComputerFiles.pieceValue(piece, 'COLOR'), '#FF00AA');
  piece.setColor(0x0000AA);
  assert.equal(ComputerFiles.pieceValue(piece, 'COLOR'), '#0000AA');
  const level = new page.Level('Planta -1', 0, 12, 250);
  piece.setLevel(level);
  assert.equal(ComputerFiles.pieceValue(piece, 'LEVEL'), 'Planta -1');
  piece.setTexture(new page.HomeTexture(new page.CatalogTexture('Roble', new page.URLContent('https://x.test/a.png'), 10, 10)));
  assert.equal(ComputerFiles.pieceValue(piece, 'TEXTURE'), 'Roble');
  piece.setPrice(new page.BigDecimal('12.50'));
  piece.setValueAddedTaxPercentage(new page.BigDecimal('0.25'));
  assert.equal(ComputerFiles.pieceValue(piece, 'PRICE'), '12.50');
  assert.equal(ComputerFiles.pieceValue(piece, 'VALUE_ADDED_TAX_PERCENTAGE'), '25');
  assert.equal(ComputerFiles.pieceValue(piece, 'VALUE_ADDED_TAX'), '3.13');
  assert.equal(ComputerFiles.pieceValue(piece, 'PRICE_VALUE_ADDED_TAX_INCLUDED'), '15.63');
  piece.setModelSize(139580);
  assert.equal(ComputerFiles.pieceValue(piece, 'MODEL_SIZE'), '140');
  piece.setModelSize(0);
  assert.equal(ComputerFiles.pieceValue(piece, 'MODEL_SIZE'), '');
});

test('chooseFile: the chosen file goes to the callback; a cancel, no file and a missing list call nothing; the input is always removed', () => {
  const chosen = [];
  const before = document.appended.length;
  ComputerFiles.chooseFile('.sh3d,.sh3x', (file) => chosen.push(file));
  const input = document.appended[before];
  assert.equal(input.tag, 'input');
  assert.equal(input.hidden, true);
  assert.deepEqual(input.attributes, { type: 'file', accept: '.sh3d,.sh3x' });
  assert.equal(input.clicked, 1);
  const removedBefore = document.removed.length;
  input.files = [{ name: 'a.sh3d' }];
  input.listeners.change();
  assert.deepEqual(chosen, [{ name: 'a.sh3d' }]);
  assert.equal(document.removed.length, removedBefore + 1);
  input.files = [];
  input.listeners.change();
  input.files = null;
  input.listeners.change();
  assert.equal(chosen.length, 1);
  input.listeners.cancel();
  assert.equal(document.removed.length, removedBefore + 4);
});

test('download: a hidden link with the file name and an object URL is clicked, then removed and revoked after half a second', () => {
  const { page, document } = newPage();
  const blob = new page.Blob(['x']);
  page.ComputerFiles.download(blob, 'Casa ñ.sh3d');
  const link = document.appended[0];
  assert.equal(link.tag, 'a');
  assert.equal(link.hidden, true);
  assert.equal(link.attributes.download, 'Casa ñ.sh3d');
  assert.ok(link.attributes.href.startsWith('blob:'));
  assert.equal(link.clicked, 1);
  assert.equal(document.removed.length, 0);
  assert.equal(page.timers.length, 1);
  assert.equal(page.timers[0][1], 500);
  page.timers[0][0]();
  assert.deepEqual(document.removed, [link]);
});

// ---- the reader: what a home file may refer to
const PREFIX = 'https://editor.test/lib/resources/';
const HOME_PIECE = (icon, model) => `<?xml version='1.0'?><home version='7400' name='h'><pieceOfFurniture id='p1' name='P' icon='${icon}' model='${model}' x='0' y='0' width='60' depth='60' height='60'/></home>`;

/** Reads a home file made of the given Home.xml (and entries) with the recorder of the computer's files: { home, error, requested }. */
async function read(xml, entries = []) {
  const { page } = newPage(false);
  const url = 'https://editor.test/file.sh3d';
  page.xhr.files.set(url, zipOf([{ name: 'Home.xml', data: Buffer.from(xml) }, ...entries]));
  const result = { home: null, error: null };
  new page.ComputerFileRecorder({}, PREFIX).readHome(url, { homeLoaded: (home) => { result.home = home; }, homeError: (error) => { result.error = error; } });
  for (let round = 0; round < 12; round++) {
    await new Promise((resolve) => setImmediate(resolve));
    page.xhr.flush();
  }
  result.requested = page.xhr.created.map((request) => request.url ?? request.openedUrl).filter(Boolean);
  return result;
}

test('a home file may refer to its own entries and to the catalogue resources of the page', async () => {
  const entries = [{ name: 'icon.png', data: Buffer.from('i') }, { name: 'model.obj', data: Buffer.from('m') }];
  const own = await read(HOME_PIECE('icon.png', 'model.obj'), entries);
  assert.equal(own.error, null);
  assert.equal(own.home.getFurniture()[0].getName(), 'P');
  assert.ok(own.requested.includes('https://editor.test/file.sh3d'), 'the harness records the requests it answers');
  const catalogue = await read(HOME_PIECE(`${PREFIX}models/bath.png`, `jar:${PREFIX}models/bath.zip!/bath.obj`));
  assert.equal(catalogue.error, null);
  assert.equal(catalogue.home.getFurniture().length, 1);
  // a "!/" inside a jar entry name (an entry name is no URL: the archive is what is fetched), a "?" after the file name stay inside the catalogue
  for (const url of [`jar:${PREFIX}models/bath.zip!/a!/b.obj`, `${PREFIX}models/bath.png?v=2`,
    `jar:${PREFIX}x!/../../../writeData.php`, `${PREFIX}x.png#/../../writeData.php`]) {
    const ok = await read(HOME_PIECE(url, `jar:${PREFIX}models/bath.zip!/bath.obj`));
    assert.equal(ok.error, null, url);
  }
  // a dot segment that stays inside the catalogue is the catalogue
  const inside = await read(HOME_PIECE(`${PREFIX}models/../models/bath.png`, 'model.obj'), entries);
  assert.equal(inside.error, null);
});

test('a home file that refers to anything else is refused when it is read, and nothing is requested for the contents', async () => {
  const outside = [
    'https://editor.test/writeData.php?path=../../victim',
    'https://editor.test/deleteHome.php?home=Victim',
    'https://other.test/lib/resources/x.png',
    'https://editor.test/lib/resources/../../writeData.php?path=x',
    'https://editor.test/lib/resources/%2e%2e/writeData.php',
    'https://editor.test/lib/resources/..%2fwriteData.php/../../x',
    'jar:https://editor.test/writeData.php?path=x!/a.obj',
    'jar:jar:https://editor.test/lib/resources/a.zip!/a.obj',
    'http://',
    'file:///etc/passwd',
    // the review's attacks: a "!/" in a URL that is not a jar: one is no archive cut, the browser fetches the whole URL and resolves the dot segments after it
    'https://editor.test/lib/resources/x!/../../../writeData.php?path=Victim.sh3x',
    'https://editor.test/lib/resources/x!/../../../deleteHome.php?home=Victim',
    'https://editor.test/lib/resources/!/../../../../other',
    'JAR:https://editor.test/lib/resources/x!/../../../writeData.php',
    // encoded slashes and backslashes, any case, twice encoded too: a server may decode them before it resolves ".."
    'https://editor.test/lib/resources/..%2f..%2fwriteData.php?path=x',
    'https://editor.test/lib/resources/..%2F..%2FwriteData.php',
    'https://editor.test/lib/resources/..%5c..%5cwriteData.php',
    'https://editor.test/lib/resources/..%5C..%5CwriteData.php',
    'https://editor.test/lib/resources/..%252f..%252fwriteData.php',
    'https://editor.test/lib/resources/..\\..\\writeData.php',
    'jar:https://editor.test/lib/resources/..%2f..%2fwriteData.php!/a.obj',
    // a ";" or a "?" never changes where the path is (a "#" part is never sent to a server: accepted above)
    'https://editor.test/writeData.php;/lib/resources/x.png',
    // final review A, I3: a ";" in the path, plain or encoded: the browser keeps "..;" as a segment, a server that reads path parameters (Tomcat, Jetty) as ".."
    'https://editor.test/lib/resources/x/..;/..;/writeData.php?path=v16',
    'https://editor.test/lib/resources/..;/deleteHome.php?home=Victim',
    'https://editor.test/lib/resources/x/..%3b/..%3B/writeData.php',
    'jar:https://editor.test/lib/resources/x/..;/..;/writeData.php!/a.obj',
    'https://editor.test/lib/resources/models/bath.png;x',
    'https://editor.test/writeData.php?/lib/resources/x.png',
    'https://editor.test/lib/resources/../writeData.php?x=/lib/resources/',
    'https://editor.test/lib/resourcesX/x.png',
    'https://editor.test@other.test/lib/resources/x.png',
    'https://other.test/x?https://editor.test/lib/resources/',
    'blob:https://editor.test/uuid',
    'localstorage://x',
  ];
  for (const url of outside) {
    for (const [icon, model] of [[url, 'model.obj'], ['icon.png', url]]) {
      const { home, error, requested } = await read(HOME_PIECE(icon, model), [{ name: 'icon.png', data: Buffer.from('i') }, { name: 'model.obj', data: Buffer.from('m') }]);
      assert.equal(home, null, url);
      assert.match(String(error.message), /outside itself/, url);
      assert.deepEqual(requested.filter((requestUrl) => requestUrl !== 'https://editor.test/file.sh3d'), [], url);
    }
  }
});

test('a content attribute the element does not have is no content, and nothing is refused', () => {
  const { page } = newPage(false);
  const handler = new page.ComputerFileRecorder({}, PREFIX).getHomeXMLHandler();
  assert.equal(handler.parseContent('pieceOfFurniture', new Map(), 'icon'), null);
});
