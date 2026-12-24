// BackendHomeRecorder (sh3djs/src/BackendHomeRecorder.ts, written for this fork, no Java original): a design read from and saved to a backend. The values are the ones the plan promises
// (docs/superpowers/plans/2026-12-24-page-code-wave-plan-6.md, "The contract" and "The backend contract as this plan builds it": a save is a POST of a zip with the CSRF header and
// X-Started-From, `none` for a design with no file; a resource is stored under its sha256, asked with a HEAD first; a saved Home.xml names every content `resources/<sha256>.<ext>` or
// `jar:resources/<sha256>.<ext>!/<entry>`; ruling P6-I; Review Focus 1, 3 and 4), not read from what the class writes: the hashes are Node's own, the answers are the ones the
// mock will give. Carry item 97 (the save worker's replies cross) is tested in HomeRecorder.test.mjs (defect 861) and once more here, through writeDesign.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { loadCore, compiledOf, pageArray, pageError, pageErrorClass } from '../support/core.mjs';
import { zipOf } from '../support/zip-builder.mjs';

const ORIGIN = 'https://editor.test';
const FILE = `${ORIGIN}/designs/1/file`;
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
const json = (status, body) => ({ status, contentType: 'application/json', text: JSON.stringify(body) });
const html = (status) => ({ status, contentType: 'text/html', text: '<html><body><script>alert(1)</script>Oops</body></html>' });
const BACKEND = {
  designId: 1, designName: 'My design', csrfToken: 'tok', currentFile: null, readOnly: null, canCreate: true,
  urls: { file: '/designs/1/file', lock: '/designs/1/lock', lockRelease: '/designs/1/lock/release', resources: '/resources', preferences: '/preferences', list: '/designs', login: '/login', promote: '/designs/1/promote' }
};

/**
 * A page with the stubs a recorder meets, settings as the page's block gives them (`overrides` replace members of the backend block), a recorder on them and a server: `server.calls` lists
 * the requests (method, url, headers, body) and `server.answer(call)` may return a response to replace the default one (resources are stored by their name; the file POST gives the next
 * file id, the promote POST a design 2).
 */
function rig({ overrides = {}, configuration = {}, stubs = [] } = {}) {
  const page = loadCore({ stubs: ['asyncXMLHttpRequest', 'crypto', 'blob', 'document', ...stubs], prepare: (context) => { context.FormData = FormData; } });
  page.Locales.setDefault('en');
  page.document.baseURI = `${ORIGIN}/`;
  const settings = page.BackendSettings.read({ ...BACKEND, ...overrides }, `${ORIGIN}/`);
  const server = { calls: [], stored: new Set(), nextFile: 12, answer: () => undefined, inFlight: 0, mostInFlight: 0 };
  const transport = {
    send(method, url, body, headers, done) {
      const call = { method, url, headers: { ...headers }, body };
      server.calls.push(call);
      const given = server.answer(call);
      let response = given;
      if (response === undefined) {
        const name = url.startsWith(`${ORIGIN}/resources/`) ? url.slice(`${ORIGIN}/resources/`.length) : null;
        if (method === 'HEAD') {
          response = { status: server.stored.has(name) ? 200 : 404, contentType: '', text: '' };
        } else if (url === `${ORIGIN}/resources`) {
          server.stored.add(headers['X-Resource-Name']);
          response = json(200, { url: `resources/${headers['X-Resource-Name']}` });
        } else if (url === FILE) {
          response = json(200, { file: server.nextFile++ });
        } else {
          response = json(200, { design: 2, editor: '/?design=2' });
        }
      }
      if (server.hold && url === FILE) {
        server.held = () => done(response);
        return;
      }
      server.mostInFlight = Math.max(server.mostInFlight, ++server.inFlight);
      Promise.resolve().then(() => {
        server.inFlight--;
        done(response);
      });
    },
    beacon: () => true
  };
  const session = new page.BackendSession(settings, transport, { now: () => 0, setTimeout: () => 0, clearTimeout: () => {} }, { lockLost() {}, sessionEnded() {}, newerFile() {} });
  const recorder = new page.BackendHomeRecorder(configuration, settings, session, transport);
  return { page, settings, server, recorder };
}

/** Lets the pending promises settle and answers the requests of the zip reader, `rounds` times. */
async function settle(page, rounds = 30) {
  for (let round = 0; round < rounds; round++) {
    await new Promise((resolve) => setImmediate(resolve));
    page.xhr.flush();
  }
}

const archiveOf = (page, bytes) => {
  const copy = new (vm.runInContext('Uint8Array', page))(bytes.length);
  copy.set(bytes);
  return page.ZipArchive.read(copy);
};
const bytesOfBlob = async (blob) => Buffer.from(await blob.arrayBuffer());

/** A Home.xml holding one piece whose icon and model are the given values. */
const HOME_PIECE = (icon, model) => `<?xml version='1.0'?><home version='7400' name='stored'><pieceOfFurniture id='p1' name='P' icon='${icon}' model='${model}' x='0' y='0' width='60' depth='60' height='60'/></home>`;
const homeFile = (xml, entries = []) => zipOf([{ name: 'Home.xml', data: Buffer.from(xml) }, ...entries]);

/** readDesign(version) told: the names of the methods called, with their argument. */
async function read(rigged, version = null) {
  const told = [];
  rigged.recorder.readDesign(version, {
    homeLoaded: (home) => told.push(['homeLoaded', home]),
    noFile: () => told.push(['noFile']),
    sessionEnded: () => told.push(['sessionEnded']),
    homeError: (error) => told.push(['homeError', error])
  });
  await settle(rigged.page);
  return told;
}

/** A blob content of the page, its bytes served. */
function blobOf(page, bytes, type = 'application/octet-stream') {
  const content = new page.BlobURLContent(new page.Blob([bytes], { type }));
  page.xhr.files.set(content.getURL(), Buffer.from(bytes));
  return content;
}

/** A home with one piece per row of `rows`, whose icon, plan icon and model are the three contents of the row. */
function homeOf(page, rows) {
  const home = new page.Home(250);
  rows.forEach((contents, index) => {
    const piece = new page.HomePieceOfFurniture(`piece-${index}`, new page.CatalogPieceOfFurniture(`x#${index}`, `Piece ${index}`, '', '', '', pageArray(page, []), 0, null,
      contents[0], contents[1], contents[2], 35, 35, 65, 0, 1, true, null, pageArray(page, [[1, 0, 0], [0, 1, 0], [0, 0, 1]]), 0, 2048, 'AInvest', true, true, true, true, null, null, null, null, null));
    home.addPieceOfFurniture(piece);
  });
  home.setModified(true);
  return home;
}

/** writeDesign told: the calls of the observer. */
async function write(rigged, home) {
  const told = [];
  const observer = { homeSaved: (file) => told.push(['homeSaved', file]), conflict: (outcome) => told.push(['conflict', outcome]), sessionEnded: () => told.push(['sessionEnded']),
    refused: (message) => told.push(['refused', message]), failed: (message) => told.push(['failed', message]) };
  rigged.recorder.writeDesign(home, observer);
  await settle(rigged.page);
  return told;
}

const posts = (server, url) => server.calls.filter((call) => call.method === 'POST' && call.url === url);
const names = (server, method) => server.calls.filter((call) => call.method === method && call.url.startsWith(`${ORIGIN}/resources/`)).map((call) => call.url.slice(`${ORIGIN}/resources/`.length));

// ---------------------------------------------------------------------------------------------------------------------------------
// reading

test('readDesign reads the current file, or the file of version N, with a GET of the design\'s file URL and tells the home under the design\'s name', async () => {
  const rigged = rig();
  const { page } = rigged;
  page.xhr.files.set(FILE, homeFile(`<?xml version='1.0'?><home version='7400' name='stored'/>`));
  page.xhr.files.set(`${FILE}?version=3`, homeFile(`<?xml version='1.0'?><home version='7400' name='old'/>`));
  const current = await read(rigged);
  assert.equal(current.length, 1);
  assert.equal(current[0][0], 'homeLoaded');
  assert.equal(current[0][1].getName(), 'My design', 'the design\'s name, whatever the file says');
  assert.deepEqual(page.xhr.created.map((request) => `${request.method} ${request.url}`), [`GET ${FILE}`]);
  const older = await read(rigged, 3);
  assert.equal(older[0][0], 'homeLoaded');
  assert.equal(page.xhr.created[1].url, `${FILE}?version=3`);
  // a file URL that has a query already takes the version after it
  const withQuery = rig({ overrides: { urls: { ...BACKEND.urls, file: '/designs/1/file?x=1' } } });
  withQuery.page.xhr.files.set(`${ORIGIN}/designs/1/file?x=1&version=4`, homeFile(`<?xml version='1.0'?><home version='7400' name='q'/>`));
  assert.equal((await read(withQuery, 4))[0][0], 'homeLoaded');
});

test('a design read twice reads its file twice: the archive of the first read is not kept', async () => {
  const rigged = rig();
  rigged.page.xhr.files.set(FILE, homeFile(`<?xml version='1.0'?><home version='7400' name='first'/>`));
  await read(rigged);
  rigged.page.xhr.files.set(FILE, homeFile(`<?xml version='1.0'?><home version='7400' name='second'><note id='n' text='newer'/></home>`));
  const second = await read(rigged);
  assert.equal(rigged.page.xhr.created.length, 2);
  assert.equal(second[0][0], 'homeLoaded');
});

test('a design with no file opens as a new home: a 404 tells noFile, a 401 or a 419 that the login ended, any other error is a homeError', async () => {
  const rigged = rig();
  assert.deepEqual(await read(rigged), [['noFile']]);
  const { page, recorder } = rigged;
  const failWith = async (error) => {
    page.ZIPTools.getZIP = (url, observer) => observer.zipError(error);
    return read(rigged);
  };
  assert.deepEqual(await failWith(pageError(page, '401 while requesting x')), [['sessionEnded']]);
  assert.deepEqual(await failWith(pageError(page, '419 while requesting x')), [['sessionEnded']]);
  const server = await failWith(pageError(page, '500 while requesting x'));
  assert.equal(server[0][0], 'homeError');
  assert.match(server[0][1].message, /^500 while/);
  const text = await failWith('a text that is no error');
  assert.equal(text[0][1] instanceof pageErrorClass(page), true);
  assert.equal(text[0][1].message, 'a text that is no error');
  assert.equal(recorder.getCurrentFile(), null);
});

test('a truncated zip is a homeError, never a hang', async () => {
  const rigged = rig();
  const whole = homeFile(`<?xml version='1.0'?><home version='7400' name='x'/>`);
  rigged.page.xhr.files.set(FILE, whole.subarray(0, whole.length - 30));
  const told = await read(rigged);
  assert.equal(told.length, 1);
  assert.equal(told[0][0], 'homeError');
  // a file with no Home.xml, and one whose home is not XML
  rigged.page.xhr.files.set(FILE, zipOf([{ name: 'other.txt', data: Buffer.from('x') }]));
  assert.equal((await read(rigged))[0][0], 'homeError');
  rigged.page.xhr.files.set(FILE, homeFile('this is not XML at all'));
  assert.equal((await read(rigged))[0][0], 'homeError');
});

const HASH_A = sha('a');
const HASH_B = sha('b');

test('resource contents resolve against the resource base: resources/<sha>.png, jar:resources/<sha>.zip!/a.obj keeps its entry; 0 and 1/model.obj stay zip entries', async () => {
  const rigged = rig();
  const { page, server } = rigged;
  server.stored.add(`${HASH_A}.png`);
  server.stored.add(`${HASH_B}.zip`);
  page.xhr.files.set(FILE, homeFile(HOME_PIECE(`resources/${HASH_A}.png`, `jar:resources/${HASH_B}.zip!/a.obj`)));
  const [loaded] = await read(rigged);
  assert.equal(loaded[0], 'homeLoaded');
  const piece = loaded[1].getFurniture()[0];
  assert.equal(piece.getIcon().getURL(), `${ORIGIN}/resources/${HASH_A}.png`);
  assert.equal(piece.getModel().getURL(), `jar:${ORIGIN}/resources/${HASH_B}.zip!/a.obj`);
  // the resources are asked once each, before the home is told (a missing one is a read error)
  assert.deepEqual(names(server, 'HEAD').sort(), [`${HASH_A}.png`, `${HASH_B}.zip`].sort());
  // any other relative value is an entry of the file, as Java's
  const handler = rigged.recorder.getHomeXMLHandler();
  handler.homeUrl = FILE;
  for (const entry of ['0', '1/model.obj']) {
    const content = handler.parseContent('pieceOfFurniture', new Map([['icon', entry]]), 'icon');
    assert.equal(content instanceof page.HomeURLContent, true, entry);
    assert.equal(content.getURL(), `jar:${FILE}!/${entry}`);
  }
  assert.equal(handler.parseContent('pieceOfFurniture', new Map(), 'icon'), null);
  // a resource prefix of the settings other than the default
  const other = rig({ overrides: { resourcePrefix: 'files/' } });
  const otherHandler = other.recorder.getHomeXMLHandler();
  otherHandler.homeUrl = FILE;
  assert.equal(otherHandler.parseContent('x', new Map([['icon', `files/${HASH_A}.png`]]), 'icon').getURL(), `${ORIGIN}/resources/${HASH_A}.png`);
  assert.equal(otherHandler.parseContent('x', new Map([['icon', `resources/${HASH_A}.png`]]), 'icon').getURL(), `jar:${FILE}!/resources/${HASH_A}.png`);
});

test('a name under the resource prefix that is not a hash and an extension is refused, naming it', async () => {
  const rigged = rig();
  const handler = rigged.recorder.getHomeXMLHandler();
  for (const value of ['resources/../secret.png', 'resources/x.png', `resources/${HASH_A}`, `resources/${HASH_A}.PNG`, `resources/${HASH_A}.png/..`, 'jar:resources/a.zip!/x', `jar:resources/${HASH_A}.zip`]) {
    assert.throws(() => handler.parseContent('x', new Map([['icon', value]]), 'icon'), (error) => error.message.includes(value) && /not stored by its hash/.test(error.message), value);
  }
});

test('an absolute URL of another origin is refused when the design is read, naming it (item 111), and nothing is requested for it', async () => {
  for (const url of ['https://other.test/lib/resources/x.png', `${ORIGIN}/writeData.php?path=x`, `${ORIGIN}/resources/${HASH_A}.png`, 'jar:https://other.test/m.zip!/a.obj', 'file:///etc/passwd']) {
    const rigged = rig();
    rigged.page.xhr.files.set(FILE, homeFile(HOME_PIECE(url, 'model.obj'), [{ name: 'model.obj', data: Buffer.from('m') }]));
    const told = await read(rigged);
    assert.equal(told[0][0], 'homeError', url);
    assert.match(told[0][1].message, /outside itself/);
    assert.equal(told[0][1].message.includes(url), true, 'the message names the URL');
    assert.deepEqual(rigged.server.calls, [], 'nothing asked of the backend');
    assert.deepEqual(rigged.page.xhr.created.map((request) => request.url), [FILE], 'only the file was read');
  }
});

test('a same-origin lib/resources/ URL of a legacy home opens, and is uploaded and made relative at the next save', async () => {
  const rigged = rig();
  const { page, server } = rigged;
  page.xhr.files.set(`${ORIGIN}/lib/resources/icons/stool.png`, PNG);
  page.xhr.files.set(FILE, homeFile(HOME_PIECE(`${ORIGIN}/lib/resources/icons/stool.png`, `${ORIGIN}/lib/resources/icons/stool.png`)));
  const [loaded] = await read(rigged);
  assert.equal(loaded[0], 'homeLoaded');
  assert.equal(loaded[1].getFurniture()[0].getIcon().getURL(), `${ORIGIN}/lib/resources/icons/stool.png`);
  assert.deepEqual(server.calls, [], 'a catalogue file is not asked of the backend');
  const told = await write(rigged, loaded[1]);
  assert.deepEqual(told, [['homeSaved', 12]]);
  const zip = archiveOf(page, await bytesOfBlob(posts(server, FILE)[0].body));
  const xml = zip.entry('Home.xml').text();
  assert.equal(xml.includes('lib/resources'), false);
  assert.equal(xml.includes(`icon='resources/${sha(PNG)}.png'`), true, xml);
  assert.deepEqual(names(server, 'HEAD'), [`${sha(PNG)}.png`], 'both pieces name one file: one question');
  assert.equal(posts(server, `${ORIGIN}/resources`).length, 1);
});

test('a design that names a resource the backend lacks is a homeError naming it, told once; a 401 is sessionEnded', async () => {
  const rigged = rig();
  const { page, server } = rigged;
  const xml = HOME_PIECE(`resources/${HASH_A}.png`, `resources/${HASH_B}.png`);
  page.xhr.files.set(FILE, homeFile(xml));
  const missing = await read(rigged);
  assert.equal(missing.length, 1, 'one answer for two missing resources');
  assert.equal(missing[0][0], 'homeError');
  assert.match(missing[0][1].message, /missing \(404\)/);
  assert.equal(/resources\/[0-9a-f]{64}\.png/.test(missing[0][1].message), true);
  server.answer = () => ({ status: 401, contentType: '', text: '' });
  assert.deepEqual(await read(rigged), [['sessionEnded']]);
  server.answer = () => ({ status: 0, contentType: '', text: '' });
  assert.equal((await read(rigged))[0][0], 'homeError');
  // 200 for both: the home is told once, after the last answer
  server.answer = () => ({ status: 200, contentType: '', text: '' });
  const found = await read(rigged);
  assert.equal(found.length, 1);
  assert.equal(found[0][0], 'homeLoaded');
});

// ---------------------------------------------------------------------------------------------------------------------------------
// writing

test('save uploads each content once: HEAD 404 then POST of the file with the CSRF header, its name and its type; a HEAD 200 skips the POST; two pieces sharing a model make one upload', async () => {
  const rigged = rig();
  const { page, server } = rigged;
  const icon = blobOf(page, PNG, 'image/png');
  const model = Buffer.from('v 0 0 0\nv 1 0 0\nv 0 1 0\nf 1 2 3\n');
  const home = homeOf(page, [[icon, icon, blobOf(page, model)], [icon, icon, blobOf(page, model)]]);
  const told = await write(rigged, home);
  assert.deepEqual(told, [['homeSaved', 12]]);
  const pngName = `${sha(PNG)}.png`;
  const objName = `${sha(model)}.obj`;
  assert.deepEqual(names(server, 'HEAD').sort(), [objName, pngName].sort(), 'one question for each file');
  const uploads = posts(server, `${ORIGIN}/resources`);
  assert.deepEqual(uploads.map((call) => call.headers['X-Resource-Name']).sort(), [objName, pngName].sort());
  const png = uploads.find((call) => call.headers['X-Resource-Name'] === pngName);
  assert.equal(png.headers['X-CSRF-TOKEN'], 'tok');
  assert.equal(png.headers['Content-Type'], 'image/png');
  assert.deepEqual(await bytesOfBlob(png.body), PNG);
  assert.equal(uploads.find((call) => call.headers['X-Resource-Name'] === objName).headers['Content-Type'], 'text/plain');
  // the zip is posted after every upload
  const order = server.calls.map((call) => call.method + ' ' + call.url.replace(ORIGIN, ''));
  assert.equal(order[order.length - 1], 'POST /designs/1/file');
  // a second recorder meets a backend that has the files: its HEAD says 200 and nothing is posted to the resource endpoint
  const known = rig();
  known.server.stored.add(pngName);
  known.server.stored.add(objName);
  const knownHome = homeOf(known.page, [[blobOf(known.page, PNG), blobOf(known.page, PNG), blobOf(known.page, model)]]);
  assert.deepEqual(await write(known, knownHome), [['homeSaved', 12]]);
  assert.equal(posts(known.server, `${ORIGIN}/resources`).length, 0);
  assert.equal(posts(known.server, FILE).length, 1);
});

test('the contents of one save are stored at most four at a time, and the same bytes found under two URLs are sent once', async () => {
  const rigged = rig();
  const { page, server } = rigged;
  const contents = [];
  for (let i = 0; i < 10; i++) {
    contents.push(blobOf(page, Buffer.concat([PNG, Buffer.from([i])]), 'image/png'));
  }
  // the same bytes behind two other URLs
  contents.push(blobOf(page, PNG, 'image/png'), blobOf(page, PNG, 'image/png'));
  const rows = [];
  for (let i = 0; i < contents.length; i += 3) {
    rows.push([contents[i], contents[i + 1] ?? contents[0], contents[i + 2] ?? contents[0]]);
  }
  const told = await write(rigged, homeOf(page, rows));
  assert.deepEqual(told, [['homeSaved', 12]]);
  assert.ok(server.mostInFlight >= 2 && server.mostInFlight <= 4, `in flight: ${server.mostInFlight}`);
  assert.equal(posts(server, `${ORIGIN}/resources`).length, 11, '10 different files, and the repeated bytes once');
});

test('every kind of the contract is stored with its extension: PNG, JPEG, zip, 3DS, OBJ, MTL and DAE; any other data fails the save naming the file', async () => {
  const kinds = [
    ['png', PNG, 'image/png'], ['jpg', Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1]), 'image/jpeg'], ['zip', zipOf([{ name: 'a.obj', data: Buffer.from('v') }]), 'application/zip'],
    ['3ds', Buffer.from([0x4d, 0x4d, 10, 0, 0, 0, 1, 2]), 'application/octet-stream'], ['obj', Buffer.from('# a model\nv 0 0 0\n'), 'text/plain'],
    ['mtl', Buffer.from('# comment\n  newmtl red\nKd 1 0 0\n'), 'text/plain'], ['dae', Buffer.from('<?xml version="1.0"?><COLLADA version="1.4.1"/>'), 'text/xml']
  ];
  const rigged = rig();
  const { page, server } = rigged;
  const contents = kinds.map(([, bytes]) => blobOf(page, bytes));
  contents.push(contents[0], contents[0]);
  const rows = [contents.slice(0, 3), contents.slice(3, 6), contents.slice(6, 9)];
  assert.deepEqual(await write(rigged, homeOf(page, rows)), [['homeSaved', 12]]);
  const uploaded = posts(server, `${ORIGIN}/resources`).map((call) => [call.headers['X-Resource-Name'], call.headers['Content-Type']]).sort();
  assert.deepEqual(uploaded, kinds.map(([extension, bytes, type]) => [`${sha(bytes)}.${extension}`, type]).sort());
  for (const bytes of [Buffer.from([0, 1, 2, 3]), Buffer.alloc(0), Buffer.from([1, 0, 2])]) {
    const bad = rig();
    const told = await write(bad, homeOf(bad.page, [[blobOf(bad.page, bytes), blobOf(bad.page, PNG), blobOf(bad.page, PNG)]]));
    assert.equal(told.length, 1);
    assert.equal(told[0][0], 'failed');
    assert.match(told[0][1], /^A file of the design could not be sent \(blob:/);
    assert.equal(posts(bad.server, FILE).length, 0, 'the zip is not sent');
  }
});

test('the saved Home.xml holds only relative resource URLs and the zip holds Home.xml alone: no http, no host, no lib/resources/, no content entry', async () => {
  const rigged = rig();
  const { page, server } = rigged;
  const catalogueIcon = `${ORIGIN}/lib/resources/icons/stool.png`;
  const modelZip = zipOf([{ name: 'stool.obj', data: Buffer.from('v 0 0 0\n') }, { name: 'stool.mtl', data: Buffer.from('newmtl a\n') }]);
  page.xhr.files.set(catalogueIcon, PNG);
  page.xhr.files.set(`${ORIGIN}/lib/resources/models/stool.zip`, modelZip);
  // a home file of the computer: entry 0 alone, and a directory 1/ that holds a model
  const legacyUrl = `${ORIGIN}/legacy.sh3x`;
  page.xhr.files.set(legacyUrl, homeFile(HOME_PIECE('0', '1/model.obj'), [
    { name: '0', data: Buffer.from([0xff, 0xd8, 0xff, 0xe0, 9]) }, { name: '1/model.obj', data: Buffer.from('v 1 1 1\n') }, { name: '1/model.mtl', data: Buffer.from('newmtl b\n') }]));
  const home = homeOf(page, [
    [page.URLContent.fromURL(catalogueIcon), blobOf(page, PNG), page.URLContent.fromURL(`jar:${ORIGIN}/lib/resources/models/stool.zip!/stool.obj`)],
    [page.URLContent.fromURL(catalogueIcon), blobOf(page, PNG), page.URLContent.fromURL(`jar:${ORIGIN}/lib/resources/models/stool.zip!/stool.mtl`)],
    [new page.HomeURLContent(`jar:${legacyUrl}!/0`), blobOf(page, PNG), new page.HomeURLContent(`jar:${legacyUrl}!/1/model.obj`)],
    [new page.HomeURLContent(`jar:${legacyUrl}!/0`), blobOf(page, PNG), new page.HomeURLContent(`jar:${legacyUrl}!/1/model.mtl`)]
  ]);
  const told = await write(rigged, home);
  assert.deepEqual(told, [['homeSaved', 12]]);
  const zip = archiveOf(page, await bytesOfBlob(posts(server, FILE)[0].body));
  assert.deepEqual(Array.from(zip.entries(/.*/), (entry) => entry.name), ['Home.xml']);
  const xml = zip.entry('Home.xml').text();
  for (const forbidden of ['http', '127.0.0.1', 'editor.test', 'lib/resources', 'blob:']) {
    assert.equal(xml.includes(forbidden), false, `${forbidden} in Home.xml`);
  }
  const values = Array.from(xml.matchAll(/(?:icon|planIcon|model)='([^']*)'/g), (match) => match[1]);
  assert.equal(values.length, 12);
  const directory = posts(server, `${ORIGIN}/resources`).find((call) => call.headers['X-Resource-Name'].endsWith('.zip') && call.headers['X-Resource-Name'] !== `${sha(modelZip)}.zip`);
  const directoryBytes = await bytesOfBlob(directory.body);
  assert.deepEqual(Array.from(archiveOf(page, directoryBytes).entries(/.*/), (entry) => entry.name).sort(), ['model.mtl', 'model.obj'], 'the directory of the home file, as a zip of its own');
  const expected = [
    `resources/${sha(PNG)}.png`, `jar:resources/${sha(modelZip)}.zip!/stool.obj`, `jar:resources/${sha(modelZip)}.zip!/stool.mtl`,
    `resources/${sha(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 9]))}.jpg`, `jar:resources/${sha(directoryBytes)}.zip!/model.obj`, `jar:resources/${sha(directoryBytes)}.zip!/model.mtl`
  ];
  for (const value of expected) {
    assert.equal(values.includes(value), true, value);
  }
  assert.equal(values.every((value) => /^(jar:)?resources\/[0-9a-f]{64}\.[a-z0-9]+(!\/.+)?$/.test(value)), true, values.join(' '));
  // each file is stored once: the PNG (catalogue icon and two blobs of the same bytes), the model zip, the JPEG entry, the directory zip
  assert.equal(posts(server, `${ORIGIN}/resources`).length, 4);
});

test('a home file whose entry or directory is missing, or whose content can not be read, fails the save naming the file, before the zip is sent', async () => {
  const rigged = rig();
  const { page, server } = rigged;
  const legacyUrl = `${ORIGIN}/legacy.sh3x`;
  page.xhr.files.set(legacyUrl, homeFile(HOME_PIECE('0', '0'), [{ name: '0', data: PNG }]));
  for (const url of [`jar:${legacyUrl}!/9`, `jar:${legacyUrl}!/9/model.obj`, `jar:${ORIGIN}/nothing.sh3x!/0`, `${ORIGIN}/nothing.png`, `jar:${ORIGIN}/nothing.zip!/a.obj`]) {
    const content = url.startsWith('jar:') && url.includes('legacy') ? new page.HomeURLContent(url) : page.URLContent.fromURL(url);
    const told = await write(rigged, homeOf(page, [[content, blobOf(page, PNG), blobOf(page, PNG)]]));
    assert.equal(told.length, 1, url);
    assert.equal(told[0][0], 'failed', url);
    assert.match(told[0][1], /could not be sent/, url);
  }
  assert.equal(posts(server, FILE).length, 0);
  // a network error while reading a content
  const failing = blobOf(page, PNG);
  page.xhr.failures.add(failing.getURL());
  assert.equal((await write(rigged, homeOf(page, [[failing, failing, failing]])))[0][0], 'failed');
  // a content whose URL can not be read at all
  const broken = blobOf(page, PNG);
  broken.getStreamURL = (observer) => observer.urlError(1, 'no way');
  assert.equal((await write(rigged, homeOf(page, [[broken, broken, broken]])))[0][0], 'failed');
  const throwing = blobOf(page, PNG);
  page.XMLHttpRequest = class { open() { throw new Error('not a URL'); } };
  const toldThrowing = await write(rigged, homeOf(page, [[throwing, throwing, throwing]]));
  assert.equal(toldThrowing[0][0], 'failed');
});

test('a design read and saved again keeps the names of its stored resources, with nothing read, hashed or sent for them', async () => {
  const rigged = rig();
  const { page, server } = rigged;
  server.stored.add(`${HASH_A}.png`);
  server.stored.add(`${HASH_B}.zip`);
  page.xhr.files.set(FILE, homeFile(HOME_PIECE(`resources/${HASH_A}.png`, `jar:resources/${HASH_B}.zip!/a.obj`)));
  const [loaded] = await read(rigged);
  const calls = server.calls.length;
  const reads = page.xhr.created.length;
  assert.deepEqual(await write(rigged, loaded[1]), [['homeSaved', 12]]);
  assert.deepEqual(server.calls.slice(calls).map((call) => `${call.method} ${call.url}`), [`POST ${FILE}`]);
  assert.equal(page.xhr.created.length, reads);
  const xml = archiveOf(page, await bytesOfBlob(posts(server, FILE)[0].body)).entry('Home.xml').text();
  assert.equal(xml.includes(`icon='resources/${HASH_A}.png'`), true, xml);
  assert.equal(xml.includes(`model='jar:resources/${HASH_B}.zip!/a.obj'`), true, xml);
});

test('a zip that can not be written fails the save, unless the save was aborted', async () => {
  const rigged = rig();
  const { page } = rigged;
  page.ZipWriter.prototype.toBlob = () => { throw pageError(page, 'zip broke'); };
  const told = await write(rigged, homeOf(page, []));
  assert.deepEqual(told, [['failed', 'zip broke']]);
  const told2 = [];
  const aborted = rigged.recorder.writeDesign(homeOf(page, [[blobOf(page, PNG), blobOf(page, PNG), blobOf(page, PNG)]]), { homeSaved: () => told2.push('saved'), conflict: () => {}, sessionEnded: () => {}, refused: () => {}, failed: () => told2.push('failed') });
  aborted.abort();
  await settle(page);
  assert.deepEqual(told2, []);
});

test('save posts the zip with the CSRF header and X-Started-From: none for a new design, else the current file; 200 {file: 12} makes 12 the next save\'s start', async () => {
  const fresh = rig();
  const first = await write(fresh, homeOf(fresh.page, []));
  assert.deepEqual(first, [['homeSaved', 12]]);
  const post = posts(fresh.server, FILE)[0];
  assert.equal(post.headers['X-CSRF-TOKEN'], 'tok');
  assert.equal(post.headers['X-Started-From'], 'none');
  assert.equal(post.headers['Content-Type'], 'application/zip');
  assert.equal(fresh.recorder.getCurrentFile(), 12);
  fresh.server.nextFile = 13;
  assert.deepEqual(await write(fresh, homeOf(fresh.page, [])), [['homeSaved', 13]]);
  assert.equal(posts(fresh.server, FILE)[1].headers['X-Started-From'], '12');
  assert.equal(fresh.recorder.getCurrentFile(), 13);
  // a design opened with a file starts from it
  const opened = rig({ overrides: { currentFile: 7, csrfHeader: 'X-Xsrf' } });
  assert.equal(opened.recorder.getCurrentFile(), 7);
  await write(opened, homeOf(opened.page, []));
  const reopened = posts(opened.server, FILE)[0];
  assert.equal(reopened.headers['X-Started-From'], '7');
  assert.equal(reopened.headers['X-Xsrf'], 'tok');
  // the zip is Home.xml named for the design
  const zip = archiveOf(opened.page, await bytesOfBlob(reopened.body));
  assert.match(zip.entry('Home.xml').text(), /name='My design'/);
});

test('409, 401, 419, 413, 422 and an HTML 500 reach the observer\'s matching method; the home stays modified and nothing is parsed from HTML', async () => {
  const rigged = rig();
  const { page, server } = rigged;
  const home = homeOf(page, []);
  const answers = [
    [json(409, { error: 'stale', current: 20, holder: 'Ana', since: '2026-12-25T10:00:00+01:00' }), ['conflict', { kind: 'conflict', error: 'stale', current: 20, holder: 'Ana', since: '2026-12-25T10:00:00+01:00' }]],
    [json(409, { error: 'lock', current: null, holder: 'Ben', since: '2026-12-25T10:00:00+01:00' }), ['conflict', { kind: 'conflict', error: 'lock', current: null, holder: 'Ben', since: '2026-12-25T10:00:00+01:00' }]],
    [{ status: 401, contentType: 'text/html', text: '<html>login</html>' }, ['sessionEnded']],
    [json(419, { message: 'CSRF token mismatch' }), ['sessionEnded']],
    [json(413, { message: 'Too big' }), ['refused', 'Too big']],
    [json(422, { message: 'Bad Home.xml' }), ['refused', 'Bad Home.xml']],
    [html(422), ['refused', '']],
    [html(500), ['failed', 'The server could not save the design (error 500). Your changes are kept in this page: try again.']],
    [{ status: 0, contentType: '', text: '' }, ['failed', 'The server did not answer. Your changes are kept in this page: try again.']],
    [json(200, { file: 'twelve' }), ['failed', 'The server could not save the design (error 200). Your changes are kept in this page: try again.']],
    [{ status: 200, contentType: 'text/html', text: '<html>ok</html>' }, ['failed', 'The server could not save the design (error 200). Your changes are kept in this page: try again.']]
  ];
  for (const [response, expected] of answers) {
    server.answer = (call) => (call.url === FILE ? response : undefined);
    const told = await write(rigged, home);
    assert.deepEqual(JSON.parse(JSON.stringify(told)), [expected]);
    assert.equal(home.isModified(), true, 'the work is not marked saved');
    assert.equal(rigged.recorder.getCurrentFile(), null, 'the file the save started from is unchanged');
  }
});

test('a failed upload ends the save before the zip is sent: a POST that fails, is refused, or ends the login; a HEAD that fails', async () => {
  const content = (rigged) => homeOf(rigged.page, [[blobOf(rigged.page, PNG), blobOf(rigged.page, PNG), blobOf(rigged.page, PNG)]]);
  const cases = [
    [(call) => (call.method === 'POST' ? html(500) : undefined), ['failed', 'The server could not save the design (error 500). Your changes are kept in this page: try again.']],
    [(call) => (call.method === 'POST' ? json(422, { message: 'Not a PNG' }) : undefined), ['refused', 'Not a PNG']],
    [(call) => (call.method === 'POST' ? { status: 419, contentType: '', text: '' } : undefined), ['sessionEnded']],
    [(call) => (call.method === 'POST' ? json(409, {}) : undefined), ['conflict']],
    [(call) => (call.method === 'POST' ? json(200, { url: 'resources/other.png' }) : undefined), ['failed']],
    [(call) => (call.method === 'POST' ? json(200, {}) : undefined), ['failed']],
    [(call) => (call.method === 'HEAD' ? { status: 401, contentType: '', text: '' } : undefined), ['sessionEnded']],
    [(call) => (call.method === 'HEAD' ? { status: 500, contentType: 'text/html', text: '<p>' } : undefined), ['failed']],
    [(call) => (call.method === 'HEAD' ? { status: 0, contentType: '', text: '' } : undefined), ['failed']]
  ];
  for (const [answer, expected] of cases) {
    const rigged = rig();
    rigged.server.answer = answer;
    const told = await write(rigged, content(rigged));
    assert.equal(told.length, 1, JSON.stringify(told));
    assert.equal(told[0][0], expected[0]);
    if (expected.length > 1) {
      assert.equal(told[0][1], expected[1]);
    }
    assert.equal(posts(rigged.server, FILE).length, 0, 'the zip was not sent');
    assert.equal(rigged.recorder.getCurrentFile(), null);
  }
  // the failure names the file that could not be sent
  const rigged = rig();
  rigged.server.answer = (call) => (call.method === 'HEAD' ? { status: 500, contentType: '', text: '' } : undefined);
  const [[, message]] = await write(rigged, content(rigged));
  assert.match(message, /^A file of the design could not be sent \(.+\)\. Nothing was saved\.$/);
});

test('a save in a page with no crypto.subtle fails naming the file, before anything is sent', async () => {
  const rigged = rig();
  rigged.page.crypto.subtle = undefined;
  const told = await write(rigged, homeOf(rigged.page, [[blobOf(rigged.page, PNG), blobOf(rigged.page, PNG), blobOf(rigged.page, PNG)]]));
  assert.equal(told[0][0], 'failed');
  assert.deepEqual(rigged.server.calls, []);
  const noCrypto = rig();
  noCrypto.page.crypto = undefined;
  assert.equal((await write(noCrypto, homeOf(noCrypto.page, [[blobOf(noCrypto.page, PNG), blobOf(noCrypto.page, PNG), blobOf(noCrypto.page, PNG)]])))[0][0], 'failed');
  // a digest the browser refuses
  const refusing = rig();
  refusing.page.crypto.subtle = { digest: () => Promise.reject(pageError(refusing.page, 'refused')) };
  assert.equal((await write(refusing, homeOf(refusing.page, [[blobOf(refusing.page, PNG), blobOf(refusing.page, PNG), blobOf(refusing.page, PNG)]])))[0][0], 'failed');
});

test('the first failure ends a save with several contents: it is told once and nothing more is stored', async () => {
  const rigged = rig();
  rigged.server.answer = (call) => (call.method === 'POST' && call.url.endsWith('/resources') ? html(500) : undefined);
  const contents = [1, 2, 3, 4, 5, 6].map((i) => blobOf(rigged.page, Buffer.concat([PNG, Buffer.from([i])])));
  const told = await write(rigged, homeOf(rigged.page, [contents.slice(0, 3), contents.slice(3)]));
  assert.equal(told.length, 1);
  assert.equal(told[0][0], 'failed');
  assert.equal(posts(rigged.server, FILE).length, 0);
});

test('a save that was aborted tells nothing, whether it is stopped before or while its zip is posted', async () => {
  const rigged = rig();
  const { page, server, recorder } = rigged;
  const told = [];
  const observer = { homeSaved: () => told.push('saved'), conflict: () => told.push('conflict'), sessionEnded: () => told.push('ended'), refused: () => told.push('refused'), failed: () => told.push('failed') };
  const content = () => homeOf(page, [[blobOf(page, PNG), blobOf(page, PNG), blobOf(page, PNG)]]);
  recorder.writeDesign(content(), observer).abort();
  await settle(page);
  assert.deepEqual(told, []);
  assert.equal(posts(server, FILE).length, 0);
  server.hold = true;
  const operation = recorder.writeDesign(content(), observer);
  await settle(page);
  assert.equal(posts(server, FILE).length, 1, 'the zip is on its way');
  operation.abort();
  server.held();
  await settle(page);
  assert.deepEqual(told, [], 'the answer of an aborted save is not told');
  server.hold = false;
  // a failure after the abort is not told either
  server.answer = () => html(500);
  recorder.writeDesign(content(), observer).abort();
  await settle(page);
  assert.deepEqual(told, []);
});

test('a content this recorder stored is not read, hashed or asked again by the next save', async () => {
  const rigged = rig();
  const { page, server, recorder } = rigged;
  const home = homeOf(page, [[blobOf(page, PNG), blobOf(page, PNG), blobOf(page, PNG)]]);
  assert.deepEqual(await write(rigged, home), [['homeSaved', 12]]);
  const requests = server.calls.length;
  const reads = page.xhr.created.length;
  assert.deepEqual(await write(rigged, home), [['homeSaved', 13]]);
  assert.deepEqual(server.calls.slice(requests).map((call) => `${call.method} ${call.url}`), [`POST ${FILE}`]);
  assert.equal(page.xhr.created.length, reads, 'no content was read again');
});

test('promote posts the zip to urls.promote and tells the editor URL, which must be on the page\'s origin', async () => {
  const rigged = rig();
  const { page, server } = rigged;
  const told = [];
  const observer = (extra = {}) => ({ promoted: (url) => told.push(['promoted', url]), conflict: () => told.push(['conflict']), sessionEnded: () => told.push(['sessionEnded']),
    refused: (message) => told.push(['refused', message]), failed: (message) => told.push(['failed', message]), ...extra });
  const home = homeOf(page, [[blobOf(page, PNG), blobOf(page, PNG), blobOf(page, PNG)]]);
  rigged.recorder.promote(home, observer());
  await settle(page);
  assert.deepEqual(told, [['promoted', `${ORIGIN}/?design=2`]]);
  const post = posts(server, `${ORIGIN}/designs/1/promote`)[0];
  assert.equal(post.headers['X-CSRF-TOKEN'], 'tok');
  assert.equal('X-Started-From' in post.headers, false);
  assert.deepEqual(Array.from(archiveOf(page, await bytesOfBlob(post.body)).entries(/.*/), (entry) => entry.name), ['Home.xml']);
  assert.equal(rigged.recorder.getCurrentFile(), null, 'the design itself is unchanged');
  for (const answer of [json(200, { design: 3, editor: 'https://other.test/?design=3' }), json(200, { design: 3, editor: 'javascript:alert(1)' }), json(200, { design: 3, editor: 'http://[' }),
    json(200, { design: 3 }), json(200, { editor: '/?design=3' }), json(200, { design: 0, editor: '/?design=3' }), json(200, { design: 3, editor: 7 })]) {
    told.length = 0;
    server.answer = (call) => (call.url.endsWith('/promote') ? answer : undefined);
    rigged.recorder.promote(home, observer());
    await settle(page);
    assert.equal(told.length, 1);
    assert.equal(told[0][0], 'failed', answer.text);
  }
  told.length = 0;
  server.answer = (call) => (call.url.endsWith('/promote') ? json(403, { message: 'no' }) : undefined);
  rigged.recorder.promote(home, observer());
  await settle(page);
  assert.equal(told[0][0], 'failed');
  server.answer = (call) => (call.url.endsWith('/promote') ? json(422, { message: 'Name taken' }) : undefined);
  told.length = 0;
  rigged.recorder.promote(home, observer());
  await settle(page);
  assert.deepEqual(told, [['refused', 'Name taken']]);
  // a design that cannot be copied
  const closed = rig({ overrides: { canCreate: false, urls: { ...BACKEND.urls, promote: null } } });
  assert.throws(() => closed.recorder.promote(home, observer()), /cannot be copied/);
});

test('two saves in flight on one recorder, written by the worker, each get their own reply (item 97)', async () => {
  const recorderScript = compiledOf('recorder');
  const rigged = rig({ configuration: { writeHomeWithWorker: true }, stubs: ['worker'] });
  const { page, server } = rigged;
  page.workers.scripts.set('zip.min.js', fs.readFileSync(compiledOf('zip'), 'utf8'));
  page.workers.scripts.set(recorderScript, fs.readFileSync(recorderScript, 'utf8'));
  page.workers.setup = (scope) => { scope.URL = page.URL; scope.XMLHttpRequest = page.XMLHttpRequest; scope.btoa = page.btoa; scope.indexedDB = null; };
  page.document.getElementById = (id) => (id === 'recorder-worker' ? { src: recorderScript } : null);
  const told = [];
  const observer = (label) => ({ homeSaved: (file) => told.push([label, 'saved', file]), conflict: () => told.push([label, 'conflict']), sessionEnded: () => told.push([label, 'ended']),
    refused: () => told.push([label, 'refused']), failed: (message) => told.push([label, 'failed', message]) });
  const home = () => homeOf(page, [[blobOf(page, PNG), blobOf(page, PNG), blobOf(page, PNG)]]);
  rigged.recorder.writeDesign(home(), observer('first'));
  rigged.recorder.writeDesign(home(), observer('second'));
  await settle(page, 60);
  assert.deepEqual(told.map((entry) => entry.slice(0, 2).join(' ')).sort(), ['first saved', 'second saved']);
  assert.equal(posts(server, FILE).length, 2);
  assert.equal(page.workers.created.length, 1, 'one worker, shared');
});

test('the resource endpoint may end with a slash; a file under it that is not named by a hash is an ordinary content, stored as any other', async () => {
  const rigged = rig({ overrides: { urls: { ...BACKEND.urls, resources: '/resources/' } } });
  const { page, server } = rigged;
  page.xhr.files.set(`${ORIGIN}/resources/plain.png`, PNG);
  const told = await write(rigged, homeOf(page, [[page.URLContent.fromURL(`${ORIGIN}/resources/plain.png`), page.URLContent.fromURL(`jar:${ORIGIN}/resources/plain.zip`), blobOf(page, PNG)]]));
  assert.equal(told.length, 1);
  // the endpoint is the one of the settings (`/resources/`) and the question is asked of the resource under it
  assert.deepEqual(names(server, 'HEAD').filter((name) => name.endsWith('.png')), [`${sha(PNG)}.png`]);
  assert.equal(posts(server, `${ORIGIN}/resources/`).length, 1);
});

test('a directory of a home file is zipped at the compression level of the configuration', async () => {
  const rigged = rig({ configuration: { compressionLevel: 9 } });
  const { page, server } = rigged;
  const legacyUrl = `${ORIGIN}/legacy.sh3x`;
  page.xhr.files.set(legacyUrl, homeFile(HOME_PIECE('0', '0'), [{ name: '1/model.obj', data: Buffer.from('v 1 1 1\n'.repeat(50)) }]));
  const told = await write(rigged, homeOf(page, [[new page.HomeURLContent(`jar:${legacyUrl}!/1/model.obj`), blobOf(page, PNG), blobOf(page, PNG)]]));
  assert.deepEqual(told, [['homeSaved', 12]]);
  const zipPost = posts(server, `${ORIGIN}/resources`).find((call) => call.headers['X-Resource-Name'].endsWith('.zip'));
  const bytes = await bytesOfBlob(zipPost.body);
  assert.deepEqual(Array.from(archiveOf(page, bytes).entries(/.*/), (entry) => entry.name), ['model.obj']);
});

test('a content whose URL ends with a slash is named by its whole URL when it can not be sent; the texts follow the language of the page, English when it has none', async () => {
  const rigged = rig();
  const { page } = rigged;
  const told = await write(rigged, homeOf(page, [[page.URLContent.fromURL(`${ORIGIN}/dir/`), blobOf(page, PNG), blobOf(page, PNG)]]));
  assert.equal(told[0][0], 'failed');
  assert.match(told[0][1], new RegExp(`\\(${ORIGIN.replace('.', '\\.')}/dir/\\)`));
  page.Locales.setDefault('fr');
  const french = await write(rigged, homeOf(page, [[page.URLContent.fromURL(`${ORIGIN}/dir/`), blobOf(page, PNG), blobOf(page, PNG)]]));
  assert.match(french[0][1], /^Un fichier du projet n’a pas pu être envoyé/);
  // the browser has no language and none was set
  page.defaultLocaleLanguageAndCountry = undefined;
  page.navigator = { language: null };
  const unset = await write(rigged, homeOf(page, [[page.URLContent.fromURL(`${ORIGIN}/dir/`), blobOf(page, PNG), blobOf(page, PNG)]]));
  assert.match(unset[0][1], /^A file of the design could not be sent/);
});

test('an answer that is JSON but not the object the contract gives is a failure: a save and a promote answered with an array or a text', async () => {
  const rigged = rig();
  const { page, server } = rigged;
  for (const body of [[1], 'twelve']) {
    server.answer = (call) => (call.url === FILE || call.url.endsWith('/promote') ? json(200, body) : undefined);
    assert.equal((await write(rigged, homeOf(page, [])))[0][0], 'failed');
    const told = [];
    rigged.recorder.promote(homeOf(page, []), { promoted: () => told.push('promoted'), conflict() {}, sessionEnded() {}, refused() {}, failed: () => told.push('failed') });
    await settle(page);
    assert.deepEqual(told, ['failed']);
  }
  // an upload answered with a text
  server.answer = (call) => (call.method === 'POST' && call.url.endsWith('/resources') ? json(200, 'resources/x.png') : undefined);
  assert.equal((await write(rigged, homeOf(page, [[blobOf(page, PNG), blobOf(page, PNG), blobOf(page, PNG)]])))[0][0], 'failed');
});
