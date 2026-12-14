// The call sites of our own zip library (the libraries wave, plan 1, phase C, Tasks 4 and 5): every home and model the editor opens is
// read by ZipArchive (ZIPTools.getZIP, HomeRecorder.readHome, ModelLoader, the digests) and every home it saves is written by ZipWriter
// (HomeRecorder.writeHome). JSZip 2.x, which did both before, is gone. Expected values never come from our code: OpenJDK 21's java.util.zip
// (tests/unit/fixtures/zip/: the archives the Java wrote, java-archives.txt; names/java-output.txt; call-sites/java-output.txt; the home saved
// by bb90e71's real HomeFileRecorder, home-file-recorder/program.txt) and node:zlib.
//
// Defects (docs/FORK.md), each with the call site that shows it:
// 571 an archive over the limits (10 000 entries, 256 MiB inflated in all, L1-F) is refused with a ZipException at once, where JSZip
//     opened any archive and inflated what it was asked, whatever its size (a deflate bomb of some hundred KB inflates to gigabytes);
// 572 the entries come in the central directory's order (java.util.zip.ZipFile.entries), where JSZip's plain object listed the integer-like
//     names first ("0", "2" before "Home.xml"): ModelLoader's "first entry" fallback chose another entry;
// 573 a name that is not valid UTF-8 is refused (ZipException "invalid CEN header (bad entry name or comment)" in Java), where JSZip opened it
//     and read the bytes one character each;
// 574 entries named like members of Object.prototype (hasOwnProperty, __proto__) are ordinary entries, where JSZip's plain object broke on
//     the first and lost the second;
// 575 only a name ending with a slash is a folder (java.util.zip.ZipEntry.isDirectory), where JSZip also took the DOS directory bit of the
//     external attributes for one and hid the file from every search;
// 576 an entry whose inflated size or CRC-32 is not its header's is refused when it is read, where JSZip returned the damaged data. Ruling
//     L1-F, not Java's behaviour: java.util.zip.ZipInputStream refuses it ("invalid entry CRC", "invalid entry size") but Sweet Home 3D's
//     DefaultHomeInputStream falls back to ZipFile (no check) and offers to open the damaged home; the JS edition has no such path.
// 577 a model that cannot be read (here: a damaged entry) is reported to its own observer and leaves the loader's queue, so the models loaded
//     after it on the same loader still load (async path of ModelLoader); a damaged texture gives no texture, as a missing one does;
//     the same for a content a save cannot write: HomeRecorder reports it instead of leaving the save unfinished (contentError);
// Not defects: a valid UTF-8 name without the flag reads as UTF-8 in both (the test below passes with JSZip too), and the layout the writer
// gives (the UTF-8 flag always set, the date given as UTC, the entries stored when deflate is not smaller) changes nothing a reader sees.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { webcrypto } from 'node:crypto';
import { crc32, inflateRawSync } from 'node:zlib';
import { loadCore } from '../support/core.mjs';
import { zipOf } from '../support/zip-builder.mjs';
import { CALL_SITE_CASES } from '../support/zip-call-site-cases.mjs';
import { catalogPiece, exportHomeXml } from './golden/homes.mjs';

const FIXTURES = fileURLToPath(new URL('../fixtures/zip/', import.meta.url));
const fixture = (name) => fs.readFileSync(`${FIXTURES}${name}`);

// What the page's XMLHttpRequest answers: the archives by URL (synchronously, as a local file would)
const ARCHIVES = new Map();
class FakeRequest {
  constructor() {
    this.listeners = {};
  }

  open(method, url) {
    this.url = url;
  }

  overrideMimeType() {}

  addEventListener(name, listener) {
    this.listeners[name] = listener;
  }

  send() {
    const bytes = ARCHIVES.get(this.url);
    this.status = bytes === undefined ? 404 : 200;
    // a 404's body is an ArrayBuffer of the error text in the browser (the stub-fidelity case), not null
    this.response = toPage(this.page, bytes === undefined ? Buffer.from('Not Found') : bytes);
    this.readyState = 4;
    this.listeners.readystatechange?.();
    this.listeners.load?.();
  }

  abort() {}
}
FakeRequest.DONE = 4;

/** A copy of the bytes as an ArrayBuffer of the page (what the page's XMLHttpRequest gives for responseType arraybuffer) */
function toPage(page, bytes) {
  const copy = new (vm.runInContext('Uint8Array', page))(bytes.length);
  copy.set(bytes);
  return copy.buffer;
}

/** A page of the editor; with `digests`, ContentDigestManager is there (a home is then read and saved through the digests of its contents, asynchronously), without it is hidden */
function newPage(digests = false) {
  const page = loadCore({
    application: ['scene3d.js', 'HTMLCanvas3D.js', 'ModelLoader.js', 'OBJLoader.js',
      'UserPreferences.js'],
    stubs: ['crypto'],
    prepare: (context) => {
      context.XMLHttpRequest = class extends FakeRequest {
        constructor() {
          super();
          this.page = context;
        }
      };
      context.XMLHttpRequest.DONE = 4;
      context.Blob = Blob;
      context.setTimeout = setTimeout;
      // ModelLoader makes an Image for each texture of a model
      context.Image = class { addEventListener() {} };
      // ContentDigestManager computes the SHA-1 of what it saves with the page's window.crypto.subtle
      context.window = context;
      context.btoa = (binary) => Buffer.from(binary, 'latin1').toString('base64');
      // OperatingSystem.isInternetExplorer reads document.documentMode, URLContent.getURL looks for the script folder
      context.document = { documentMode: undefined, getElementsByTagName: () => [] };
    },
  });
  page.Locales.setDefault('en');
  Object.defineProperty(page.crypto, 'subtle', { value: webcrypto.subtle });
  if (!digests) {
    // ContentDigestManager is part of the compiled core since plan 4 (Task 2), so every page has it; HomeRecorder.readHome reads a home without it when
    // `typeof ContentDigestManager === "undefined"` (the sync tests below): the page's global is set to undefined
    page.ContentDigestManager = undefined;
  }
  return page;
}

const page = newPage();
let counter = 0;
/** Serves the archive at a new URL; returns the URL */
function serve(bytes) {
  const url = `https://zip.test/${counter++}.zip`;
  ARCHIVES.set(url, bytes);
  page.ZIPTools.clear();
  return url;
}

/** HomeRecorder.readHome of `url`: { home, error } */
function readHome(url) {
  const result = { home: null, error: null };
  new page.HomeRecorder().readHome(url, { homeLoaded: (home) => { result.home = home; }, homeError: (error) => { result.error = error; } });
  return result;
}

/** ModelLoader.load of `url` for `extension`, without parsing: { entry (the entry parseModelEntry was given, or null), error } */
function chooseModelEntry(url, extension = 'obj') {
  const loader = new page.ModelLoader(extension);
  const result = { entry: undefined, error: null };
  loader.parseModelEntry = (entry) => { result.entry = entry; };
  loader.load(url, true, { modelLoaded() {}, modelError: (error) => { result.error = error; }, progression() {} });
  return result;
}

/** What readHome or chooseModelEntry found, in a line: the exception's class and message, the home's name or the entry's name */
function describe({ home, entry, error }) {
  if (error !== null) {
    return `${error.constructor.name}: ${error.message}`;
  }
  return home ? `home ${home.getName()}` : `entry ${entry ? entry.name : entry}`;
}

const HOME_XML = Buffer.from('<?xml version="1.0"?><home version="7400" name="a home"/>');
const homeZip = (extra = []) => zipOf([{ name: 'Home.xml', data: HOME_XML }, ...extra]);
const OBJ = Buffer.from('v 0 0 0\nv 1 0 0\nv 0 1 0\nf 1 2 3\n');

// ---------------------------------------------------------------------------------------------------------------------------------
// Review Focus 1: a home saved by the Java at bb90e71's real HomeFileRecorder

test('a home saved by the real HomeFileRecorder opens through HomeRecorder, with its entries and their bytes', () => {
  // home-file-recorder/program.txt: the program that wrote home.sh3d (OpenJDK 21, DefaultHomeOutputStream: data descriptors, deflated
  // entries, level 9) and the entries it printed
  const bytes = fixture('home-file-recorder/home.sh3d');
  const url = serve(bytes);
  const { home, error } = readHome(url);
  assert.equal(error, null);
  assert.equal(home.getName(), 'Casa ñandú\'s "home" & <1>');
  assert.equal(home.getWalls().length, 1);
  assert.equal(home.getLabels()[0].getText(), 'l\'étoile d\'or & ñ');
  const piece = home.getFurniture()[0];
  assert.equal(piece.getName(), 'Silla ñ');
  assert.equal(piece.getDescription(), 'déjà');
  assert.equal(piece.getModel().getURL(), `jar:${url}!/1/chair.obj`);
  assert.equal(piece.getIcon().getURL(), `jar:${url}!/0`);

  const archive = page.ZipArchive.read(toPage(page, bytes));
  const names = Array.from(archive.entries(/.*/), (entry) => entry.name);
  assert.deepEqual([...names].sort(), ['0', '1/chair.mtl', '1/chair.obj', '1/wood.png', 'ContentDigests', 'Home', 'Home.xml']);
  assert.equal(archive.entry('1/chair.obj').text(), 'mtllib chair.mtl\nv 0 0 0\nv 1 0 0\nv 0 1 0\nf 1 2 3\n');
  assert.equal(archive.entry('1/chair.mtl').text(), 'newmtl wood\nmap_Kd wood.png\n');
  assert.equal(archive.entry('1/wood.png').text(), 'not really a png, ñ é');
  assert.deepEqual(Array.from(archive.entry('0').bytes()), [0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10, 0, 0, 0, 13, 1, 2, 3, 4, 5]);
  assert.match(archive.entry('Home.xml').text(), /^<\?xml version='1.0'\?>\n<home version='7400' name='Casa ñandú&apos;s &quot;home&quot; &amp; &lt;1>'/);
});

test('a model zip of the editor (sh3djs/resources/models) loads through OBJLoader', () => {
  const url = serve(fs.readFileSync(fileURLToPath(new URL('../../../sh3djs/resources/models/armchair.zip', import.meta.url))));
  const result = { model: null, error: null };
  new page.OBJLoader().load(url, true, { modelLoaded: (model) => { result.model = model; }, modelError: (error) => { result.error = error; }, progression() {} });
  assert.equal(result.error, null);
  assert.equal(result.model.constructor.name, 'Group3D');
});

// ---------------------------------------------------------------------------------------------------------------------------------
// Defect 571

test('an archive of 10 001 entries is refused with a ZipException when the home is opened (defect 571, ruling L1-F)', () => {
  const entries = [{ name: 'Home.xml', data: HOME_XML }];
  for (let i = 0; i < 10000; i++) {
    entries.push({ name: `e${i}`, data: Buffer.alloc(0), method: 0 });
  }
  const result = readHome(serve(zipOf(entries)));
  assert.equal(describe(result), 'ZipException: zip: 10001 entries, more than the 10000 allowed');
  assert.ok(result.error instanceof page.ZipException);
});

test('10 000 entries still open (defect 571: the limit is at 10 000)', () => {
  const entries = [{ name: 'Home.xml', data: HOME_XML }];
  for (let i = 1; i < 10000; i++) {
    entries.push({ name: `e${i}`, data: Buffer.alloc(0), method: 0 });
  }
  assert.equal(describe(readHome(serve(zipOf(entries)))), 'home a home');
});

test('an archive that inflates to more than 256 MiB is refused when it is opened, before anything is inflated (defect 571)', () => {
  // a 257 MiB entry of zeros deflates to about 250 KB: the declared size alone is over the limit (deflate's best ratio is 1032:1)
  const big = Buffer.alloc(257 * 1024 * 1024);
  const bytes = homeZip([{ name: 'big.bin', data: big }]);
  assert.ok(bytes.length < 1024 * 1024);
  const started = Date.now();
  const result = readHome(serve(bytes));
  assert.match(describe(result), /^ZipException: zip: .* more than the 268435456 bytes allowed$/);
  assert.ok(result.error instanceof page.ZipException);
  assert.ok(Date.now() - started < 2000);
});

test('an archive over the limits is refused as a model too: ModelLoader reports the ZipException (defect 571)', () => {
  const entries = [{ name: 'model.obj', data: OBJ }];
  for (let i = 0; i < 10000; i++) {
    entries.push({ name: `e${i}`, data: Buffer.alloc(0), method: 0 });
  }
  const result = chooseModelEntry(serve(zipOf(entries)));
  assert.equal(describe(result), 'ZipException: zip: 10001 entries, more than the 10000 allowed');
  assert.ok(result.error instanceof page.ZipException);
});

// ---------------------------------------------------------------------------------------------------------------------------------
// Defect 572

test('the first entry ModelLoader falls back on is the first of the central directory, not an integer-like name (defect 572)', () => {
  // java-archives.txt: OpenJDK 21's ZipFile lists java-home-level9.zip as Home.xml, ContentDigests, 0, 1/model.obj, 1/texture.jpg, 2
  const result = chooseModelEntry(serve(fixture('java-home-level9.zip')), 'xyz');
  assert.equal(describe(result), 'entry Home.xml');
});

// ---------------------------------------------------------------------------------------------------------------------------------
// A name without the flag, and defect 573

test('a name without the UTF-8 flag is read as UTF-8, as java.util.zip reads it (not a defect: JSZip did too)', () => {
  // names/java-output.txt: names-valid-noflag.zip holds the name "añ€" (0061 00f1 20ac) with bit 11 clear
  const url = serve(fixture('names/names-valid-noflag.zip'));
  const result = chooseModelEntry(`jar:${url}!/${encodeURIComponent('añ€')}`);
  assert.equal(describe(result), 'entry añ€');
});

test('a name that is not valid UTF-8 is refused with a ZipException, flag or no flag, as java.util.zip refuses it (defect 573)', () => {
  // names/java-output.txt: names-latin1-noflag.zip and names-invalid-flag.zip: ZipException "invalid CEN header (bad entry name or comment)"
  for (const file of ['names-latin1-noflag.zip', 'names-invalid-flag.zip']) {
    const result = chooseModelEntry(serve(fixture(`names/${file}`)));
    assert.match(describe(result), /^ZipException: zip: .*bad entry name or comment\)$/, file);
    assert.ok(result.error instanceof page.ZipException, file);
  }
});

// ---------------------------------------------------------------------------------------------------------------------------------
// Defect 574

test('an entry named __proto__ is an ordinary entry (defect 574)', () => {
  // java-archives.txt: java-names.zip, written by OpenJDK 21, holds "__proto__" (5 bytes)
  const url = serve(fixture('java-names.zip'));
  const result = chooseModelEntry(`jar:${url}!/__proto__`);
  assert.equal(describe(result), 'entry __proto__');
  assert.equal(result.entry.text().length, 5);
});

test('an archive with an entry named hasOwnProperty is searched as any other (defect 574)', () => {
  // call-sites/java-output.txt: OpenJDK 21 lists has-own-property.zip as hasOwnProperty, a.obj
  assert.deepEqual(CALL_SITE_CASES['has-own-property'], fixture('call-sites/has-own-property.zip'));
  const result = chooseModelEntry(serve(fixture('call-sites/has-own-property.zip')));
  assert.equal(describe(result), 'entry a.obj');
});

// ---------------------------------------------------------------------------------------------------------------------------------
// Defect 575

test('an entry with the DOS directory bit but no trailing slash is a file (defect 575)', () => {
  // call-sites/java-output.txt: dos-directory-bit.zip: model.obj, directory=false
  assert.deepEqual(CALL_SITE_CASES['dos-directory-bit'], fixture('call-sites/dos-directory-bit.zip'));
  const result = chooseModelEntry(serve(fixture('call-sites/dos-directory-bit.zip')));
  assert.equal(describe(result), 'entry model.obj');
});

// ---------------------------------------------------------------------------------------------------------------------------------
// Defect 576

test('a home whose Home.xml does not match its CRC-32 or its size is refused when it is read (defect 576, ruling L1-F)', () => {
  // call-sites/java-output.txt: ZipInputStream says "invalid entry CRC" / "invalid entry size", ZipFile reads the bytes; we refuse (ruling L1-F)
  for (const [file, message] of [['bad-crc', /^ZipException: zip: entry 'Home.xml' does not match its CRC-32$/], ['bad-size', /^ZipException: deflate: .*declared size/]]) {
    assert.deepEqual(CALL_SITE_CASES[file], fixture(`call-sites/${file}.zip`));
    const result = readHome(serve(fixture(`call-sites/${file}.zip`)));
    assert.match(describe(result), message, file);
    assert.ok(result.error instanceof page.ZipException, file);
  }
});

// ---------------------------------------------------------------------------------------------------------------------------------
// Task 5: saving

/** Two homes without any content (a home with contents is saved through the digests and the zips they come from) */
function homesWithoutContent(testPage) {
  const plain = new testPage.Home(250);
  const walls = new testPage.Home(250);
  walls.addWall(new testPage.Wall('wall-1', 0, 0, 500, 0, 7.5, 250));
  walls.addWall(new testPage.Wall('wall-2', 500, 0, 500, 300, 7.5, 250));
  walls.addLabel(new testPage.Label('label-1', 'l\'étoile "d\'or" & ñ <1>', 10, 20));
  walls.setProperty('note', 'ñandú \'q\' "r" & <s>');
  return [{ name: 'plain', home: plain }, { name: 'walls', home: walls }];
}

/** Freezes the page's clock: `new Date()` gives `milliseconds` */
function freezeClock(testPage, milliseconds) {
  vm.runInContext(`(function() { var Real = Date; var fixed = ${milliseconds};
    Date = function(a, b, c, d, e, f, g) { return arguments.length === 0 ? new Real(fixed) : new Real(a, b, c, d, e, f, g); };
    Date.prototype = Real.prototype; Date.UTC = Real.UTC; Date.parse = Real.parse; Date.now = function() { return fixed; };
  })()`, testPage);
}

/** HomeRecorder.writeHome of `home` with the configuration; the data it gives */
function saveHome(testPage, home, configuration, homeName = 'saved.sh3x') {
  let saved = null;
  let failure = null;
  new testPage.HomeRecorder(configuration).writeHome(home, homeName, { homeSaved: (savedHome, data) => { saved = data; }, homeError: (status, error) => { failure = error; } });
  assert.equal(failure, null);
  return saved;
}

test('a home saved and opened again is the same home, whatever the compression level (task 5, save then open)', () => {
  const savePage = newPage();
  const homes = homesWithoutContent(savePage);
  assert.equal(homes.length, 2);
  for (const { name, home } of homes) {
    for (const compressionLevel of [0, 1, 5, 9]) {
      const bytes = saveHome(savePage, home, { writeDataType: 'uint8array', compressionLevel });
      const url = `https://zip.test/saved-${name}-${compressionLevel}.sh3x`;
      ARCHIVES.set(url, bytes);
      const reread = { home: null, error: null };
      const recorder = new savePage.HomeRecorder();
      recorder.readHome(url, { homeLoaded: (read) => { reread.home = read; }, homeError: (error) => { reread.error = error; } });
      assert.equal(reread.error, null, `${name} level ${compressionLevel}`);
      // the exporter's output of the home read is the Home.xml that was saved (a fixpoint after the first round trip)
      const archive = savePage.ZipArchive.read(toPage(savePage, bytes));
      const savedXml = archive.entry('Home.xml').text();
      assert.equal(savedXml.charAt(0), '<');
      assert.equal(exportHomeXml(savePage, reread.home), savedXml, `${name} level ${compressionLevel}`);
      if (compressionLevel === 0) {
        // level 0 stores: method 0 in the entry's central directory header (offset 10)
        const buffer = Buffer.from(bytes);
        assert.equal(buffer.readUInt16LE(buffer.indexOf(Buffer.from([0x50, 0x4b, 0x01, 0x02])) + 10), 0, name);
      }
    }
  }
});

test('the saved archive is deterministic for a given date, in every data type (task 5)', async () => {
  const savePage = newPage();
  const { home } = homesWithoutContent(savePage)[0];
  freezeClock(savePage, Date.UTC(2026, 11, 12, 10, 30, 42));
  const first = saveHome(savePage, home, { writeDataType: 'uint8array' });
  const second = saveHome(savePage, home, { writeDataType: 'uint8array' });
  assert.deepEqual(Buffer.from(first), Buffer.from(second));
  // the same bytes in the other types
  const asBuffer = Buffer.from(first);
  assert.deepEqual(Buffer.from(saveHome(savePage, home, { writeDataType: 'arraybuffer' })), asBuffer);
  assert.deepEqual(Buffer.from(Array.from(saveHome(savePage, home, { writeDataType: 'array' }))), asBuffer);
  assert.deepEqual(Buffer.from(saveHome(savePage, home, { writeDataType: 'base64' }), 'base64'), asBuffer);
  assert.deepEqual(Buffer.from(await saveHome(savePage, home, { writeDataType: 'blob' }).arrayBuffer()), asBuffer);
  assert.deepEqual(Buffer.from(await saveHome(savePage, home, {}).arrayBuffer()), asBuffer);
  // the date given is the date written: 2026-12-12 10:30:42 as MS-DOS time and date (UTC)
  const central = asBuffer.indexOf(Buffer.from([0x50, 0x4b, 0x01, 0x02]));
  assert.equal(asBuffer.readUInt16LE(central + 12), (10 << 11) | (30 << 5) | 21);
  assert.equal(asBuffer.readUInt16LE(central + 14), ((2026 - 1980) << 9) | (12 << 5) | 12);
});

test('a home with accents saved by the editor is read back by node:zlib and by the Java layout: UTF-8 Home.xml, entry named Home.xml', () => {
  const savePage = newPage();
  const home = new savePage.Home(250);
  const bytes = Buffer.from(saveHome(savePage, home, { writeDataType: 'uint8array', compressionLevel: 9 }, 'Casa ñandú \'q\' "r" & <s>'));
  const nameLength = bytes.readUInt16LE(26);
  assert.equal(bytes.subarray(30, 30 + nameLength).toString(), 'Home.xml');
  assert.equal(bytes.readUInt16LE(6) & 0x800, 0x800, 'the UTF-8 flag');
  const method = bytes.readUInt16LE(8);
  const packed = bytes.subarray(30 + nameLength, 30 + nameLength + bytes.readUInt32LE(18));
  const xml = (method === 8 ? inflateRawSync(packed) : packed).toString('utf8');
  assert.match(xml, /name='Casa ñandú &apos;q&apos; &quot;r&quot; &amp; &lt;s>'/);
  assert.equal(crc32(Buffer.from(xml)), bytes.readUInt32LE(14));
});

test('a home opened from the Java HomeFileRecorder file, saved with its contents and opened again keeps every entry (task 5, writeZipEntry)', async () => {
  const savePage = newPage(true);
  const readAgain = (url) => new Promise((resolve, reject) => {
    new savePage.HomeRecorder().readHome(url, { homeLoaded: resolve, homeError: reject });
  });
  const javaUrl = 'https://zip.test/java-home.sh3x';
  ARCHIVES.set(javaUrl, fixture('home-file-recorder/home.sh3d'));
  const opened = await readAgain(javaUrl);
  assert.equal(opened.getFurniture().length, 1);

  const saved = await new Promise((resolve, reject) => {
    new savePage.HomeRecorder({ writeDataType: 'uint8array', compressionLevel: 9 }).writeHome(opened, 'again.sh3x',
      { homeSaved: (home, data) => resolve(data), homeError: (status, error) => reject(new Error(`${status}: ${error}`)) });
  });
  const url = 'https://zip.test/again.sh3x';
  ARCHIVES.set(url, Buffer.from(saved));
  const reread = await readAgain(url);
  assert.equal(reread.getName(), 'again.sh3x');
  const piece = reread.getFurniture()[0];
  assert.equal(piece.getName(), 'Silla ñ');

  // the entries the editor wrote (the contents are numbered in the order it saves them) hold the bytes the Java wrote
  // (home-file-recorder/program.txt), entry by entry
  const again = savePage.ZipArchive.read(toPage(savePage, Buffer.from(saved)));
  const [, modelEntry] = /!\/(.*)\/chair\.obj$/.exec(piece.getModel().getURL());
  const [, iconEntry] = /!\/(.*)$/.exec(piece.getIcon().getURL());
  assert.deepEqual(Array.from(again.entries(/.*/), (entry) => entry.name).sort(),
    [iconEntry, `${modelEntry}/chair.mtl`, `${modelEntry}/chair.obj`, `${modelEntry}/wood.png`, 'Home.xml'].sort());
  assert.equal(again.entry(`${modelEntry}/chair.obj`).text(), 'mtllib chair.mtl\nv 0 0 0\nv 1 0 0\nv 0 1 0\nf 1 2 3\n');
  assert.equal(again.entry(`${modelEntry}/chair.mtl`).text(), 'newmtl wood\nmap_Kd wood.png\n');
  assert.equal(again.entry(`${modelEntry}/wood.png`).text(), 'not really a png, ñ é');
  assert.deepEqual(Array.from(again.entry(iconEntry).bytes()), [0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10, 0, 0, 0, 13, 1, 2, 3, 4, 5]);
});

test('a home whose contents are plain URLs is saved with each of them as an entry, and opened again (task 5, writeZipEntry of a URL)', async () => {
  const savePage = newPage(true);
  const home = new savePage.Home(250);
  const piece = new savePage.HomePieceOfFurniture('piece-1', catalogPiece(savePage, { id: 'x#stool', name: 'Stool', width: 35, depth: 35, height: 65 }));
  home.addPieceOfFurniture(piece);
  const contents = [piece.getIcon(), piece.getPlanIcon(), piece.getModel()];
  contents.forEach((content, index) => ARCHIVES.set(content.getURL(), Buffer.from(`content ${index} ñ`)));

  const saved = await new Promise((resolve, reject) => {
    new savePage.HomeRecorder({ writeDataType: 'uint8array', compressionLevel: 5 }).writeHome(home, 'plain.sh3x',
      { homeSaved: (savedHome, data) => resolve(data), homeError: (status, error) => reject(new Error(`${status}: ${error}`)) });
  });
  const url = 'https://zip.test/plain.sh3x';
  ARCHIVES.set(url, Buffer.from(saved));
  const reread = await new Promise((resolve, reject) => {
    new savePage.HomeRecorder().readHome(url, { homeLoaded: resolve, homeError: reject });
  });
  const archive = savePage.ZipArchive.read(toPage(savePage, Buffer.from(saved)));
  const reopened = reread.getFurniture()[0];
  const texts = [reopened.getIcon(), reopened.getPlanIcon(), reopened.getModel()].map((content) => archive.entry(/!\/(.*)$/.exec(content.getURL())[1]).text());
  assert.deepEqual(texts, ['content 0 ñ', 'content 1 ñ', 'content 2 ñ']);
});

test('dist/lib/zip.min.js, which the recorder worker imports, holds the zip library alone and writes what it reads (task 5, tsconfig.zip.json)', () => {
  // a bare global object, as a worker's: nothing of the editor, only what the library needs (Blob, for toBlob)
  const worker = vm.createContext({ Blob });
  vm.runInContext(fs.readFileSync(fileURLToPath(new URL('../../../sh3djs/dist/lib/zip.min.js', import.meta.url)), 'utf8'), worker);
  assert.equal(vm.runInContext('[typeof ZipArchive, typeof ZipWriter, typeof ZipException, typeof Home].join()', worker), 'function,function,function,undefined');
  const bytes = vm.runInContext(`(function() {
    var writer = new ZipWriter();
    writer.add('Home.xml', '<home name="ñ"/>', 5);
    writer.add('0', new Uint8Array([1, 2, 3]), 0);
    return Array.from(writer.toBytes(new Date(Date.UTC(2026, 11, 12, 10, 30, 42))));
  })()`, worker);
  const text = vm.runInContext('(function(bytes) { return ZipArchive.read(new Uint8Array(bytes)).entry("Home.xml").text(); })', worker)(Array.from(bytes));
  assert.equal(text, '<home name="ñ"/>');
});

// ---------------------------------------------------------------------------------------------------------------------------------
// Defect 577 (fix round 1 of phase C)

const CORRUPT_OBJ = Buffer.from('v 0 0 0\nv 1 0 0\nv 0 1 0\nf 1 2 3\n');
const TEXTURED_OBJ = Buffer.from('mtllib m.mtl\nusemtl t\nv 0 0 0\nv 1 0 0\nv 0 1 0\nvt 0 0\nvt 1 0\nvt 0 1\nf 1/1 2/2 3/3\n');
const TEXTURE_MTL = Buffer.from('newmtl t\nmap_Kd tex.png\n');
const TEXTURE_PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10, 0, 0, 0, 13, 1, 2, 3, 4, 5]);

/** The appearances of the shapes of a scene */
function appearances(node) {
  if (node instanceof page.Group3D) {
    return Array.from(node.children, appearances).flat();
  }
  return node instanceof page.Shape3D ? [node.getAppearance()] : [];
}

/** Loads each url with `loader` asynchronously, one after the other as the editor does; resolves with what each observer was told */
function loadAllAsync(loader, urls) {
  const told = [];
  for (const url of urls) {
    loader.load(url, false, {
      modelLoaded: (scene) => told.push([url, 'loaded', scene]),
      modelError: (error) => told.push([url, `error: ${error.message}`]),
      progression() {},
    });
  }
  return new Promise((resolve) => setTimeout(() => resolve(told), 100));
}

test('a damaged model reports its own error, then the models after it on the same loader still load (defect 577)', async () => {
  // call-sites/java-output.txt: ZipInputStream refuses a CRC-32 that is not the header's; with JSZip nothing was checked and all three loaded
  const bad = serve(zipOf([{ name: 'm.obj', data: CORRUPT_OBJ, crc: crc32(CORRUPT_OBJ) ^ 1 }]));
  const good = serve(zipOf([{ name: 'm.obj', data: CORRUPT_OBJ }]));
  const good2 = serve(zipOf([{ name: 'm.obj', data: CORRUPT_OBJ }]));
  const loader = new page.OBJLoader();
  const told = await loadAllAsync(loader, [bad, good, good2]);
  assert.deepEqual(told.map(([url, outcome]) => [url, outcome]),
    [[bad, "error: zip: entry 'm.obj' does not match its CRC-32"], [good, 'loaded'], [good2, 'loaded']]);
  assert.equal(Object.keys(loader.waitingParsedEntries).length, 0, 'the queue is empty');
  assert.equal(loader.parserBusy, false);
});

test('a damaged texture gives no texture and does not stop the loader, a good one is loaded (defect 577)', async () => {
  const model = (crc) => zipOf([{ name: 'm.obj', data: TEXTURED_OBJ }, { name: 'm.mtl', data: TEXTURE_MTL }, { name: 'tex.png', data: TEXTURE_PNG, crc }]);
  const bad = serve(model(crc32(TEXTURE_PNG) ^ 1));
  const good = serve(model(crc32(TEXTURE_PNG)));
  const loader = new page.OBJLoader();
  const uncaught = [];
  const listener = (error) => uncaught.push(error.message);
  process.on('uncaughtException', listener);
  let told;
  try {
    told = await loadAllAsync(loader, [bad, good]);
  } finally {
    process.off('uncaughtException', listener);
  }
  assert.deepEqual(uncaught, []);
  assert.deepEqual(told.map(([url, outcome]) => [url, outcome]), [[bad, 'loaded'], [good, 'loaded']]);
  assert.deepEqual(Array.from(appearances(told[0][2]), (appearance) => appearance.getTextureImage()), [null]);
  assert.equal(appearances(told[1][2]).length, 1);
  assert.notEqual(appearances(told[1][2])[0].getTextureImage(), null);
  assert.equal(loader.parserBusy, false);
});

test('a content the zip writer refuses is reported by the save, which does not stay unfinished (defect 577)', async () => {
  const savePage = newPage(true);
  const home = new savePage.Home(250);
  const piece = new savePage.HomePieceOfFurniture('piece-1', catalogPiece(savePage, { id: 'x#stool', name: 'Stool', width: 35, depth: 35, height: 65 }));
  home.addPieceOfFurniture(piece);
  for (const content of [piece.getIcon(), piece.getPlanIcon(), piece.getModel()]) {
    ARCHIVES.set(content.getURL(), Buffer.from('content'));
  }
  // ZipWriter.add refuses what a zip cannot hold (65 535 entries, 4 GiB in all): the writer of the page is made to refuse every entry but Home.xml
  const add = savePage.ZipWriter.prototype.add;
  savePage.ZipWriter.prototype.add = function(name, data, level) {
    if (name !== 'Home.xml') {
      throw new savePage.ZipException('zip: too much');
    }
    add.call(this, name, data, level);
  };
  const told = await new Promise((resolve) => {
    new savePage.HomeRecorder({ writeDataType: 'uint8array' }).writeHome(home, 'refused.sh3x',
      { homeSaved: () => resolve('saved'), homeError: (status, error) => resolve(`error ${status.constructor.name}: ${error}`) });
  });
  assert.equal(told, 'error ZipException: zip: too much');
});

test('a content whose entry name holds regular expression metacharacters is digested at once, never run as a pattern (defect 588)', async () => {
  // ContentDigestManager.getZipContentDigest built new RegExp("^" + entryDirectory + ".*") from the name a Home.xml gives: (a+)+b/ against an
  // entry of 40 'a' and a '!' backtracks for hours (a catastrophic pattern; V8 has no safeguard)
  const digestPage = newPage(true);
  const url = 'https://zip.test/redos.zip';
  ARCHIVES.set(url, zipOf([{ name: 'Home.xml', data: Buffer.from('<home/>') }, { name: '(a+)+b/x.obj', data: Buffer.from('v 0 0 0\n') },
    { name: `${'a'.repeat(40)}!`, data: Buffer.from('x') }]));
  digestPage.ZIPTools.clear();
  const content = new digestPage.HomeURLContent(`jar:${url}!/(a+)+b/x.obj`);
  const started = Date.now();
  const told = await new Promise((resolve) => {
    new digestPage.ContentDigestManager().getContentDigest(content, { digestReady: (c, digest) => resolve(`ready ${digest.length}`),
      digestError: (status, error) => resolve(`error ${error}`) });
  });
  assert.equal(told, 'ready 28');
  assert.ok(Date.now() - started < 1000);
});

test('a home the zip writer refuses is reported by homeError while the home stays open, when the refused entry is Home.xml (defect 589; a content: defect 577)', async () => {
  const savePage = newPage(true);
  const home = new savePage.Home(250);
  // the writer's own limits are those of the reader (10 000 entries, 256 MiB): a Home.xml over them is refused by add
  const add = savePage.ZipWriter.prototype.add;
  savePage.ZipWriter.prototype.add = function(name, data, level) {
    if (name === 'Home.xml') {
      throw new savePage.ZipException('zip: the entries hold more than the 268435456 bytes a reader allows');
    }
    add.call(this, name, data, level);
  };
  const told = await new Promise((resolve) => {
    new savePage.HomeRecorder({ writeDataType: 'uint8array' }).writeHome(home, 'refused.sh3x',
      { homeSaved: () => resolve('saved'), homeError: (status, error) => resolve(`error ${status.constructor.name}: ${error}`) });
  });
  assert.equal(told, 'error ZipException: zip: the entries hold more than the 268435456 bytes a reader allows');
  assert.equal(home.getName(), null, 'the home keeps its state: nothing was recorded as saved');
});

test('a worker that throws while it saves is reported by homeError, and its listeners are removed (defect 590)', async () => {
  const savePage = newPage(true);
  // a Worker stub: it never answers; it throws, as a worker whose script threw does (an `error` event with the exception's message)
  const workers = [];
  savePage.Worker = class {
    constructor() {
      this.listeners = { message: [], error: [] };
      workers.push(this);
    }

    addEventListener(name, listener) {
      this.listeners[name].push(listener);
    }

    removeEventListener(name, listener) {
      this.listeners[name] = this.listeners[name].filter((candidate) => candidate !== listener);
    }

    postMessage() {}
    terminate() {}
  };
  savePage.URL = { createObjectURL: () => 'blob:worker' };
  savePage.document.getElementById = () => null;
  const told = await new Promise((resolve) => {
    new savePage.HomeRecorder({ writeDataType: 'uint8array', writeHomeWithWorker: true }).writeHome(new savePage.Home(250), 'worker.sh3x',
      { homeSaved: () => resolve('saved'), homeError: (status, error) => resolve(`error ${error}`) });
    assert.equal(workers.length, 1);
    assert.equal(workers[0].listeners.error.length, 1);
    workers[0].listeners.error[0]({ message: 'Uncaught ZipException: zip: too much' });
  });
  assert.equal(told, 'error Uncaught ZipException: zip: too much');
  assert.deepEqual(workers[0].listeners, { message: [], error: [] });
});

test('a worker whose script failed to load (an error event with no message) is reported by plain text, not by the event (defect 590)', async () => {
  const savePage = newPage(true);
  const workers = [];
  savePage.Worker = class {
    constructor() {
      this.listeners = { message: [], error: [] };
      workers.push(this);
    }

    addEventListener(name, listener) {
      this.listeners[name].push(listener);
    }

    removeEventListener(name, listener) {
      this.listeners[name] = this.listeners[name].filter((candidate) => candidate !== listener);
    }

    postMessage() {}
    terminate() {}
  };
  savePage.URL = { createObjectURL: () => 'blob:worker' };
  savePage.document.getElementById = () => null;
  const told = await new Promise((resolve) => {
    new savePage.HomeRecorder({ writeDataType: 'uint8array', writeHomeWithWorker: true }).writeHome(new savePage.Home(250), 'worker.sh3x',
      { homeSaved: () => resolve('saved'), homeError: (status, error) => resolve(`${status}<br>${error}`) });
    workers[0].listeners.error[0]({ type: 'error' });
  });
  assert.equal(told, "worker<br>The worker's script could not be loaded");
});
