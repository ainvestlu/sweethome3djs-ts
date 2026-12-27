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
function rig({ overrides = {}, configuration = {}, stubs = [], imageEncoder } = {}) {
  const page = loadCore({ stubs: ['asyncXMLHttpRequest', 'crypto', 'blob', 'document', 'canvas', ...stubs], prepare: (context) => { context.FormData = FormData; } });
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
  const recorder = new page.BackendHomeRecorder(configuration, settings, session, transport, imageEncoder);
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
  for (const url of ['https://other.test/lib/resources/x.png', `${ORIGIN}/writeData.php?path=x`, `${ORIGIN}/resources/nota.png`, `${ORIGIN}/other/${HASH_A}.png`, 'jar:https://other.test/m.zip!/a.obj', 'file:///etc/passwd']) {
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

// final review M3: the read side asks the backend about the stored resources at most as many at a time as the write side stores them (four)
test('a design that names many resources asks about at most four at once, every one is still asked, and the answers tell the same: loaded once, or one error', async () => {
  const pieces = (count) => Array.from({ length: count }, (value, i) => `<pieceOfFurniture id='p${i}' name='P${i}' icon='resources/${sha(`icon${i}`)}.png' model='resources/${HASH_B}.png' x='0' y='0' width='60' depth='60' height='60'/>`).join('');
  const xml = `<?xml version='1.0'?><home version='7400' name='stored'>${pieces(12)}</home>`;
  const asked = (rigged) => names(rigged.server, 'HEAD');
  const stocked = () => {
    const rigged = rig();
    rigged.page.xhr.files.set(FILE, homeFile(xml));
    rigged.server.stored.add(`${HASH_B}.png`);
    for (let i = 0; i < 12; i++) rigged.server.stored.add(`${sha(`icon${i}`)}.png`);
    return rigged;
  };
  const all = stocked();
  const loaded = await read(all);
  assert.deepEqual(loaded.map((told) => told[0]), ['homeLoaded'], 'told once, after the last answer');
  assert.equal(asked(all).length, 13, 'every resource is asked, once');
  assert.equal(new Set(asked(all)).size, 13);
  assert.equal(all.server.mostInFlight, 4, 'four at once, never more');
  // a missing resource among them: one error, and the others are still asked (the same questions as when all are stored)
  const lacking = stocked();
  lacking.server.stored.delete(`${sha('icon5')}.png`);
  const failed = await read(lacking);
  assert.deepEqual(failed.map((told) => told[0]), ['homeError']);
  assert.match(failed[0][1].message, /missing \(404\)/);
  assert.equal(asked(lacking).length, 13);
  assert.ok(lacking.server.mostInFlight <= 4);
  // a login that ended: told once
  const ended = stocked();
  ended.server.answer = (call) => (call.method === 'HEAD' && call.url.includes(sha('icon7')) ? { status: 401, contentType: '', text: '' } : undefined);
  assert.deepEqual(await read(ended), [['sessionEnded']]);
  assert.equal(asked(ended).length, 13);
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
    assert.match(told[0][1], /^A file of the design could not be sent \(Piece 0: blob:/);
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
  const home = (pieces) => homeOf(page, Array.from({ length: pieces }, () => [blobOf(page, PNG), blobOf(page, PNG), blobOf(page, PNG)]));
  rigged.recorder.writeDesign(home(1), observer('first'));
  rigged.recorder.writeDesign(home(2), observer('second'));
  await settle(page, 60);
  assert.deepEqual(told.map((entry) => entry.slice(0, 2).join(' ')).sort(), ['first saved', 'second saved']);
  // each post holds the zip of its own save (a reply taken by both would send the first save's zip twice)
  const pieces = [];
  for (const post of posts(server, FILE)) {
    pieces.push((archiveOf(page, await bytesOfBlob(post.body)).entry('Home.xml').text().match(/<pieceOfFurniture /g) ?? []).length);
  }
  assert.deepEqual(pieces.sort(), [1, 2]);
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
  assert.match(told[0][1], new RegExp(`\\(Piece 0: ${ORIGIN.replace('.', '\\.')}/dir/\\)`));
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

// ---------------------------------------------------------------------------------------------------------------------------------
// Fix round 1

const GIF = Buffer.from('GIF89a\x0a\x00\x0a\x00\x80\x00\x00\x00\x00\x00\xff\xff\xff;', 'latin1');
const BMP = Buffer.from([0x42, 0x4d, 0x3a, 0, 0, 0, 0, 0, 0, 0, 0x36, 0, 0, 0, 0x28, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]);
const OPAQUE_JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 7, 7]);
const ALPHA_PNG = Buffer.concat([PNG, Buffer.from([9, 9])]);
/** An encoder that answers each image of `answers` (by its first bytes) and records what it was given. */
const encoderOf = (answers) => {
  const given = [];
  const encoder = (bytes, done) => {
    given.push(Buffer.from(bytes));
    const answer = answers.get(Buffer.from(bytes).subarray(0, 2).toString('latin1'));
    Promise.resolve().then(() => done(answer === undefined ? null : answer === null ? null : new (vm.runInContext('Uint8Array', rigged0.page))(answer)));
  };
  return { encoder, given };
};
let rigged0;

test('an image that is not a PNG or a JPEG (GIF, BMP) is stored as the PNG or JPEG the encoder makes of it, and Home.xml names that resource; undecodable data still fails the save', async () => {
  rigged0 = rig();
  const answers = new Map([['GI', ALPHA_PNG], ['BM', OPAQUE_JPEG]]);
  const { encoder, given } = encoderOf(answers);
  const rigged = rig({ imageEncoder: encoder });
  rigged0 = rigged;
  const { page, server } = rigged;
  const told = await write(rigged, homeOf(page, [[blobOf(page, GIF), blobOf(page, BMP), blobOf(page, PNG)]]));
  assert.deepEqual(told, [['homeSaved', 12]]);
  assert.deepEqual(given.map((bytes) => bytes.subarray(0, 2).toString('latin1')).sort(), ['BM', 'GI'], 'the GIF and the BMP, nothing else');
  const uploaded = posts(server, `${ORIGIN}/resources`).map((call) => [call.headers['X-Resource-Name'], call.headers['Content-Type']]).sort();
  assert.deepEqual(uploaded, [[`${sha(ALPHA_PNG)}.png`, 'image/png'], [`${sha(OPAQUE_JPEG)}.jpg`, 'image/jpeg'], [`${sha(PNG)}.png`, 'image/png']].sort());
  const xml = archiveOf(page, await bytesOfBlob(posts(server, FILE)[0].body)).entry('Home.xml').text();
  assert.equal(xml.includes(`icon='resources/${sha(ALPHA_PNG)}.png'`), true, xml);
  assert.equal(xml.includes(`planIcon='resources/${sha(OPAQUE_JPEG)}.jpg'`), true, xml);
  // an image the encoder can not decode, one it turns into something that is not an image, and data of no image kind at all
  for (const [name, bytes, answer] of [['undecodable gif', GIF, null], ['not an image back', GIF, Buffer.from('plain text')], ['a zip back', GIF, zipOf([{ name: 'a', data: Buffer.from('x') }])], ['no signature', Buffer.from([0, 1, 2, 3]), null]]) {
    const bad = rig({ imageEncoder: encoderOf(new Map([[bytes.subarray(0, 2).toString('latin1'), answer]])).encoder });
    rigged0 = bad;
    const result = await write(bad, homeOf(bad.page, [[blobOf(bad.page, bytes), blobOf(bad.page, PNG), blobOf(bad.page, PNG)]]));
    assert.equal(result[0][0], 'failed', name);
    assert.match(result[0][1], /^A file of the design could not be sent \(Piece 0: blob:/, name);
    assert.equal(posts(bad.server, FILE).length, 0, name);
  }
});

/** The page's canvas, drawn and read as the browser's, for the encoder of the page (BackendImageEncoder). */
function encodeIn(page, source, bytes) {
  page.URL.createObjectURL = () => source;
  return new Promise((resolve) => {
    page.BackendImageEncoder.encode(bytes, (encoded) => resolve(encoded));
    settle(page, 5);
  });
}

test('the page\'s encoder draws the image on a canvas: PNG when it has transparent pixels, JPEG when it is opaque, null when the browser can not decode it or has nothing to draw on', async (t) => {
  const { page } = rig();
  // the page's URL is Node's own: what this test replaces is put back
  const originals = { create: page.URL.createObjectURL, revoke: page.URL.revokeObjectURL };
  t.after(() => Object.assign(page.URL, { createObjectURL: originals.create, revokeObjectURL: originals.revoke }));
  const canvas = (colour) => {
    const c = page.document.createElement('canvas');
    c.width = 2;
    c.height = 2;
    const context = c.getContext('2d');
    context.fillStyle = colour;
    context.fillRect(0, 0, 2, 2);
    return c.toDataURL('image/png');
  };
  const text = (bytes) => (bytes === null ? null : Buffer.from(bytes).toString());
  assert.equal(text(await encodeIn(page, canvas('rgba(255, 0, 0, 0.5)'), GIF)), 'stub image/png 2x2');
  assert.equal(text(await encodeIn(page, canvas('rgb(255, 0, 0)'), BMP)), 'stub image/jpeg 2x2');
  assert.equal(await encodeIn(page, 'blob:nothing-the-browser-can-draw', GIF), null);
  const revoked = [];
  page.URL.revokeObjectURL = (url) => revoked.push(url);
  await encodeIn(page, 'blob:nothing', GIF);
  assert.deepEqual(revoked, ['blob:nothing'], 'the object URL is released');
  // no 2D context, a canvas with no blob, a blob that can not be read
  const real = page.document.createElement;
  const source = canvas('rgb(1, 2, 3)');
  page.document.createElement = (tag) => {
    const made = real.call(page.document, tag);
    return tag === 'canvas' ? Object.assign(made, { getContext: () => null }) : made;
  };
  assert.equal(await encodeIn(page, source, GIF), null);
  const withCanvas = (change) => {
    page.document.createElement = (tag) => {
      const made = real.call(page.document, tag);
      if (tag === 'canvas') {
        const toBlob = made.toBlob.bind(made);
        made.toBlob = (callback, type, quality) => change(toBlob, callback, type, quality);
      }
      return made;
    };
  };
  withCanvas((toBlob, callback) => callback(null));
  assert.equal(await encodeIn(page, source, GIF), null);
  withCanvas((toBlob, callback) => callback({ arrayBuffer: () => Promise.reject(new Error('unreadable')) }));
  assert.equal(await encodeIn(page, source, GIF), null);
  page.document.createElement = real;
});

test('the failure of a file of a home file names the piece and the entry (legacy.sh3x!/0), not the entry number alone', async () => {
  const rigged = rig();
  const { page } = rigged;
  const legacyUrl = `${ORIGIN}/legacy.sh3x`;
  page.xhr.files.set(legacyUrl, homeFile(HOME_PIECE('0', '0'), [{ name: '0', data: Buffer.from([0, 1, 2, 3]) }]));
  const told = await write(rigged, homeOf(page, [[new page.HomeURLContent(`jar:${legacyUrl}!/0`), blobOf(page, PNG), blobOf(page, PNG)]]));
  assert.match(told[0][1], /\(Piece 0: legacy\.sh3x!\/0\)/);
});

test('a content added to the home while an upload is unanswered is not in this save (and no absolute URL lands in Home.xml): it is in the next', async () => {
  const rigged = rig();
  const { page, server } = rigged;
  const home = homeOf(page, [[blobOf(page, PNG), blobOf(page, PNG), blobOf(page, PNG)]]);
  const extra = Buffer.concat([PNG, Buffer.from([42])]);
  let added = false;
  server.answer = (call) => {
    if (!added && call.method === 'POST' && call.url === `${ORIGIN}/resources`) {
      added = true;
      home.addPieceOfFurniture(homeOf(page, [[blobOf(page, extra), blobOf(page, extra), blobOf(page, extra)]]).getFurniture()[0]);
    }
    return undefined;
  };
  assert.deepEqual(await write(rigged, home), [['homeSaved', 12]]);
  const xml = archiveOf(page, await bytesOfBlob(posts(server, FILE)[0].body)).entry('Home.xml').text();
  for (const forbidden of ['http', 'editor.test', 'lib/resources', 'blob:']) {
    assert.equal(xml.includes(forbidden), false, `${forbidden} in Home.xml`);
  }
  assert.equal((xml.match(/<pieceOfFurniture /g) ?? []).length, 1, 'the piece added meanwhile is not in this save');
  assert.deepEqual(await write(rigged, home), [['homeSaved', 13]]);
  const next = archiveOf(page, await bytesOfBlob(posts(server, FILE)[1].body)).entry('Home.xml').text();
  assert.equal((next.match(/<pieceOfFurniture /g) ?? []).length, 2);
  assert.equal(next.includes(`resources/${sha(extra)}.png`), true, next);
  assert.equal(next.includes('blob:'), false);
});

test('a name two uploads of one save share is not remembered when the upload that sent it failed: the next save asks again', async () => {
  const rigged = rig();
  const { page, server } = rigged;
  // two contents (two URLs, two keys) with the same bytes: one name, claimed by the first upload
  const first = blobOf(page, PNG);
  const second = blobOf(page, PNG);
  server.answer = (call) => (call.method === 'POST' && call.url === `${ORIGIN}/resources` ? html(500) : undefined);
  assert.equal((await write(rigged, homeOf(page, [[first, second, second]])))[0][0], 'failed');
  server.answer = () => undefined;
  // the next save uses the second content alone: its name must not have been taken as stored
  assert.deepEqual(await write(rigged, homeOf(page, [[second, second, second]])), [['homeSaved', 12]]);
  assert.equal(posts(server, `${ORIGIN}/resources`).length, 2, 'the failed POST, then the one of the next save');
  assert.deepEqual(names(server, 'HEAD'), [`${sha(PNG)}.png`, `${sha(PNG)}.png`]);
  assert.equal(server.stored.has(`${sha(PNG)}.png`), true);
});

test('a save aborted while its zip is posted still moves the file the next save starts from: no 409 stale against its own file', async () => {
  const rigged = rig();
  const { page, server, recorder } = rigged;
  server.hold = true;
  const operation = recorder.writeDesign(homeOf(page, []), { homeSaved() { throw new Error('told'); }, conflict() {}, sessionEnded() {}, refused() {}, failed() {} });
  await settle(page);
  operation.abort();
  server.held();
  await settle(page);
  assert.equal(recorder.getCurrentFile(), 12);
  server.hold = false;
  assert.deepEqual(await write(rigged, homeOf(page, [])), [['homeSaved', 13]]);
  assert.equal(posts(server, FILE)[1].headers['X-Started-From'], '12');
  // an aborted save the backend refused changes nothing
  server.hold = true;
  const refused = recorder.writeDesign(homeOf(page, []), { homeSaved() {}, conflict() { throw new Error('told'); }, sessionEnded() {}, refused() {}, failed() {} });
  await settle(page);
  refused.abort();
  server.answer = (call) => (call.url === FILE ? json(409, { error: 'stale', current: 40 }) : undefined);
  server.held = null;
  server.hold = false;
  assert.equal(recorder.getCurrentFile(), 13);
});

test('the zip of a directory of a home file has the same bytes in every session: it is stored once, whatever the day', async () => {
  const hashes = [];
  for (const time of [Date.UTC(2026, 0, 5, 10), Date.UTC(2026, 11, 25, 22)]) {
    const rigged = rig();
    const { page, server } = rigged;
    const legacyUrl = `${ORIGIN}/legacy.sh3x`;
    page.xhr.files.set(legacyUrl, homeFile(HOME_PIECE('0', '0'), [{ name: '1/model.obj', data: Buffer.from('v 1 1 1\n') }]));
    vm.runInContext(`globalThis.Date = class extends Date { constructor(...args) { super(...(args.length === 0 ? [${time}] : args)); } static now() { return ${time}; } };`, page);
    assert.deepEqual(await write(rigged, homeOf(page, [[new page.HomeURLContent(`jar:${legacyUrl}!/1/model.obj`), blobOf(page, PNG), blobOf(page, PNG)]])), [['homeSaved', 12]]);
    hashes.push(posts(server, `${ORIGIN}/resources`).map((call) => call.headers['X-Resource-Name']).filter((name) => name.endsWith('.zip')));
  }
  assert.equal(hashes[0].length, 1);
  assert.deepEqual(hashes[0], hashes[1]);
});

test('the failure names a piece of a group by its own name, and only the path for a piece with no name', async () => {
  const rigged = rig();
  const { page } = rigged;
  const bad = (name) => page.URLContent.fromURL(`${ORIGIN}/${name}/model.obj`);
  const home = homeOf(page, [[bad('grouped'), blobOf(page, PNG), blobOf(page, PNG)]]);
  const grouped = home.getFurniture()[0];
  home.deletePieceOfFurniture(grouped);
  home.addPieceOfFurniture(new page.HomeFurnitureGroup(pageArray(page, [grouped]), 'Shelves'));
  const told = await write(rigged, home);
  assert.match(told[0][1], /\(Piece 0: model\.obj\)/, "a piece of a group is named by its own name");
  const nameless = homeOf(page, [[bad('nameless'), blobOf(page, PNG), blobOf(page, PNG)]]);
  nameless.getFurniture()[0].setName(null);
  assert.match((await write(rigged, nameless))[0][1], /\(model\.obj\)/);
});

// ---------------------------------------------------------------------------------------------------------------------------------
// Task 7: the read of a content's bytes has the transport's limit; the preferences' resources go through the hash-and-HEAD path (carry items of P6-T6-3, Review Focus 4)

test('the read of the bytes of a content has the transport\'s limit (120 s) and a read that times out fails the save naming the file, never a hang', async () => {
  const rigged = rig();
  const told = [];
  rigged.recorder.writeDesign(homeOf(rigged.page, [[blobOf(rigged.page, PNG), blobOf(rigged.page, PNG), blobOf(rigged.page, PNG)]]), {
    homeSaved: () => told.push(['homeSaved']), conflict: () => told.push(['conflict']), sessionEnded: () => told.push(['sessionEnded']),
    refused: (message) => told.push(['refused', message]), failed: (message) => told.push(['failed', message])
  });
  // let the save reach its reads, answering none
  for (let round = 0; round < 10; round++) {
    await new Promise((resolve) => setImmediate(resolve));
  }
  const reads = rigged.page.xhr.created.filter((request) => request.responseType === 'arraybuffer' && request.method === 'GET');
  assert.ok(reads.length > 0, 'the save read the bytes of its contents');
  for (const request of reads) {
    assert.equal(request.timeout, 120000);
  }
  rigged.page.xhr.pending.splice(0);
  for (const request of reads) {
    request.status = 0;
    request.fire('timeout');
  }
  await settle(rigged.page);
  assert.equal(told.length, 1, JSON.stringify(told));
  assert.equal(told[0][0], 'failed');
  assert.match(told[0][1], /^A file of the design could not be sent \(.+\)\. Nothing was saved\.$/);
  assert.equal(posts(rigged.server, FILE).length, 0);
});

/** storeResource told: the calls of its observer. */
async function storeResource(rigged, bytes, type = 'image/png') {
  const told = [];
  const operation = rigged.recorder.storeResource(new rigged.page.Blob([bytes], { type }), {
    stored: (name) => told.push(['stored', name]), failed: (status, message) => told.push(['failed', status, message])
  });
  await settle(rigged.page);
  return { told, operation };
}

test('storeResource names a blob by its sha256: a HEAD asks, a POST with the CSRF header and the name sends it, and the name is told (what the preferences keep and read back by)', async () => {
  const rigged = rig();
  const { told } = await storeResource(rigged, PNG);
  const name = `${sha(PNG)}.png`;
  assert.deepEqual(told, [['stored', name]]);
  assert.deepEqual(rigged.server.calls.map((call) => `${call.method} ${call.url}`), [`HEAD ${ORIGIN}/resources/${name}`, `POST ${ORIGIN}/resources`]);
  const [, post] = rigged.server.calls;
  assert.equal(post.headers['X-CSRF-TOKEN'], 'tok');
  assert.equal(post.headers['X-Resource-Name'], name);
  assert.equal(post.headers['Content-Type'], 'image/png');
  assert.ok(Buffer.from(await post.body.arrayBuffer()).equals(PNG));
  // the same bytes again are found by the HEAD: no second POST
  const again = await storeResource(rigged, PNG);
  assert.deepEqual(again.told, [['stored', name]]);
  assert.equal(posts(rigged.server, `${ORIGIN}/resources`).length, 1);
});

test('storeResource tells what stopped it: the host\'s refusal with its status, a 500 or a missing answer as status 0, a login that ended as 401, a conflict as 409, data that is no kind of the contract', async () => {
  const cases = [
    [(call) => (call.method === 'POST' ? json(422, { message: 'Not a PNG' }) : undefined), ['failed', 422, 'Not a PNG']],
    [(call) => (call.method === 'POST' ? json(413, {}) : undefined), ['failed', 413, 'The server could not save the design (error 413). Your changes are kept in this page: try again.']],
    [(call) => (call.method === 'POST' ? html(500) : undefined), ['failed', 0, 'The server could not save the design (error 500). Your changes are kept in this page: try again.']],
    [(call) => (call.method === 'POST' ? { status: 419, contentType: '', text: '' } : undefined), ['failed', 401]],
    [(call) => (call.method === 'POST' ? json(409, {}) : undefined), ['failed', 409]],
    [(call) => (call.method === 'HEAD' ? { status: 401, contentType: '', text: '' } : undefined), ['failed', 401]],
    [(call) => (call.method === 'HEAD' ? { status: 500, contentType: '', text: '' } : undefined), ['failed', 0]],
    [(call) => (call.method === 'POST' ? json(200, { url: 'resources/other.png' }) : undefined), ['failed', 0]]
  ];
  for (const [answer, expected] of cases) {
    const rigged = rig();
    rigged.server.answer = answer;
    const { told } = await storeResource(rigged, PNG);
    assert.equal(told.length, 1, JSON.stringify(told));
    assert.deepEqual(told[0].slice(0, expected.length), expected);
  }
  const unknown = rig({ imageEncoder: (bytes, done) => done(null) });
  const { told } = await storeResource(unknown, Buffer.from('GIF89a....'), 'image/gif');
  assert.equal(told[0][0], 'failed');
  assert.equal(told[0][1], 0);
  assert.deepEqual(unknown.server.calls, []);
  // a blob with no type is told as "preferences" in the failure's text
  const untyped = rig({ imageEncoder: (bytes, done) => done(null) });
  const untypedTold = (await storeResource(untyped, Buffer.from('GIF89a....'), '')).told;
  assert.equal(untypedTold[0][0], 'failed');
  assert.match(untypedTold[0][2], /preferences/);
  assert.match(told[0][2], /image\/gif/);
});

test('storeResource re-encodes an image the contract has no kind for, as a save does, and tells the name of the PNG; an aborted one tells nothing', async () => {
  const rigged = rig({ imageEncoder: (bytes, done) => done(new Uint8Array(PNG)) });
  const { told } = await storeResource(rigged, Buffer.from('GIF89a....'), 'image/gif');
  assert.deepEqual(told, [['stored', `${sha(PNG)}.png`]]);
  const aborted = rig();
  const operation = aborted.recorder.storeResource(new aborted.page.Blob([PNG], { type: 'image/png' }), { stored: () => assert.fail('told'), failed: () => assert.fail('told') });
  operation.abort();
  await settle(aborted.page);
});

test('Task 8: a recovered home saves from the file its work started from: setCurrentFile sets the file the next save names (a newer stored file is then found by that save, a 409), and null is none', async () => {
  const { page, recorder, server } = rig({ overrides: { currentFile: 9 } });
  assert.equal(recorder.getCurrentFile(), 9);
  recorder.setCurrentFile(4);
  assert.equal(recorder.getCurrentFile(), 4);
  await write({ page, recorder, server }, homeOf(page, []));
  assert.equal(posts(server, FILE)[0].headers['X-Started-From'], '4');
  recorder.setCurrentFile(null);
  assert.equal(recorder.getCurrentFile(), null);
  await write({ page, recorder, server }, homeOf(page, []));
  assert.equal(posts(server, FILE)[1].headers['X-Started-From'], 'none');
});

// ---------------------------------------------------------------------------------------------------------------------------------
// comparing and taking changes

const COPY = { copy: { following: false, base: 1, latest: 3 }, urls: { ...BACKEND.urls, library: '/designs/1/library', pull: '/designs/1/pull' } };
const LABELS = (...labels) => `<?xml version='1.0'?><home version='7400' name='stored'>${labels.map(([id, text]) => `<label id='${id}' x='1' y='2'><text>${text}</text></label>`).join('')}</home>`;

/** compare(comparing, home) told: the names of the methods called, with their argument. */
async function compareHomes(rigged, comparing, home) {
  const told = [];
  const operation = rigged.recorder.compare(comparing, home, { compared: (comparison) => told.push(['compared', comparison]), conflict: (outcome) => told.push(['conflict', outcome]),
    sessionEnded: () => told.push(['sessionEnded']), refused: (message) => told.push(['refused', message]), failed: (message) => told.push(['failed', message]) });
  await settle(rigged.page, 60);
  return { told, operation };
}

test('libraryChanges: a customised copy behind its library compares the two published versions and saves to the pull URL; any other design has none', () => {
  const { recorder } = rig({ overrides: { ...COPY, currentFile: 7 } });
  assert.deepEqual({ ...recorder.libraryChanges(), headers: { ...recorder.libraryChanges().headers } }, {
    base: `${ORIGIN}/designs/1/library?version=1`, newer: `${ORIGIN}/designs/1/library?version=3`, url: `${ORIGIN}/designs/1/pull`, headers: { 'X-Started-From': '7', 'X-Library-Version': '3' } });
  for (const overrides of [{}, { ...COPY, copy: null }, { ...COPY, copy: { following: true, base: 1, latest: 3 } }, { ...COPY, copy: { following: false, base: 3, latest: 3 } },
    { ...COPY, readOnly: { reason: 'frozen', holder: null, since: null } }, { ...COPY, urls: BACKEND.urls }, { ...COPY, urls: { ...COPY.urls, pull: null } }]) {
    assert.equal(rig({ overrides }).recorder.libraryChanges(), null, JSON.stringify(overrides));
  }
});

test('storedChanges: a stale save compares the file the page started from with the one stored since, and saves starting from that one', () => {
  const { recorder } = rig({ overrides: { currentFile: 7 } });
  const plainOf = (comparing) => ({ ...comparing, headers: { ...comparing.headers } });
  assert.deepEqual(plainOf(recorder.storedChanges(9)), { base: `${FILE}?version=7`, newer: `${FILE}?version=9`, url: FILE, headers: { 'X-Started-From': '9' } });
  recorder.setCurrentFile(null);
  assert.equal(recorder.storedChanges(9).base, null);
});

test('compare reads the two files and tells the changes; writeMerged saves the ticked ones with the page\'s own work, contents stored, and the next save starts from that file', async () => {
  const rigged = rig({ overrides: { ...COPY, currentFile: 7 } });
  const { page, recorder, server } = rigged;
  const icon = `resources/${sha(PNG)}.png`;
  server.stored.add(`${sha(PNG)}.png`);
  page.xhr.files.set(`${ORIGIN}/designs/1/library?version=1`, homeFile(LABELS(['a', 'old'])));
  page.xhr.files.set(`${ORIGIN}/designs/1/library?version=3`, homeFile(LABELS(['a', 'new'], ['b', 'added']).replace('<label', `<pieceOfFurniture id='p1' name='P' icon='${icon}' model='${icon}' x='0' y='0' width='60' depth='60' height='60'/><label`)));
  page.xhr.files.set(FILE, homeFile(LABELS(['a', 'old'], ['m', 'mine'])));
  const [[, home]] = await read(rigged);
  const comparing = recorder.libraryChanges();
  const { told } = await compareHomes(rigged, comparing, home);
  assert.equal(told.length, 1);
  assert.equal(told[0][0], 'compared');
  const comparison = told[0][1];
  assert.deepEqual([...comparison.changes].map((change) => change.id), ['furniture/p1', 'label/a', 'label/b']);
  const saved = [];
  server.answer = (call) => (call.url === `${ORIGIN}/designs/1/pull` ? json(200, { file: 12 }) : undefined);
  recorder.writeMerged(comparing, comparison, ['furniture/p1', 'label/a'], { homeSaved: (file) => saved.push(file) });
  await settle(page, 60);
  assert.deepEqual(saved, [12]);
  const [post] = posts(server, `${ORIGIN}/designs/1/pull`);
  assert.equal(post.headers['X-Started-From'], '7');
  assert.equal(post.headers['X-Library-Version'], '3');
  assert.equal(post.headers['X-CSRF-TOKEN'], 'tok');
  const xml = archiveOf(page, await bytesOfBlob(post.body)).entry('Home.xml').text();
  assert.match(xml, new RegExp(`id='p1'[^>]*icon='${icon}'`));
  assert.match(xml, /<text>new<\/text>/);
  assert.match(xml, /<text>mine<\/text>/);
  assert.doesNotMatch(xml, /added/);
  assert.match(xml, /name='My design'/);
  assert.equal(recorder.getCurrentFile(), 12);
  assert.equal(home.getLabels().length, 2, 'the open home is left as it is');
});

test('compare of a page that started from no file; a file that is missing or no home, a login that ended and an abort', async () => {
  const none = rig();
  none.page.xhr.files.set(`${FILE}?version=9`, homeFile(LABELS(['a', 'theirs'])));
  const first = await compareHomes(none, none.recorder.storedChanges(9), new none.page.Home(250));
  assert.ok([...first.told[0][1].changes].some((change) => change.id === 'label/a'));

  const missing = rig({ overrides: { currentFile: 7 } });
  assert.deepEqual((await compareHomes(missing, missing.recorder.storedChanges(9), new missing.page.Home(250))).told, [['failed', 'The two versions could not be compared.']]);

  const damaged = rig();
  damaged.page.xhr.files.set(`${FILE}?version=9`, Buffer.from('no zip'));
  assert.deepEqual((await compareHomes(damaged, damaged.recorder.storedChanges(9), new damaged.page.Home(250))).told, [['failed', 'The two versions could not be compared.']]);

  const ended = rig();
  ended.recorder.readHome = (url, observer) => observer.homeError(pageError(ended.page, '401 while requesting x'));
  assert.deepEqual((await compareHomes(ended, ended.recorder.storedChanges(9), new ended.page.Home(250))).told, [['sessionEnded']]);

  const aborted = rig();
  aborted.page.xhr.files.set(`${FILE}?version=9`, homeFile(LABELS(['a', 'theirs'])));
  const told = [];
  const tell = (name) => () => told.push(name);
  aborted.recorder.compare(aborted.recorder.storedChanges(9), new aborted.page.Home(250), { compared: tell('compared'), conflict: tell('conflict'), sessionEnded: tell('sessionEnded'), refused: tell('refused'), failed: tell('failed') }).abort();
  await settle(aborted.page, 60);
  assert.deepEqual(told, []);
});

test('writeMerged refuses a text that holds no home, before anything is sent', () => {
  const { page, recorder, server } = rig();
  const handlerOf = recorder.getHomeXMLHandler.bind(recorder);
  recorder.getHomeXMLHandler = () => Object.assign(handlerOf(), { getHome: () => null });
  assert.throws(() => recorder.writeMerged(recorder.storedChanges(9), { merge: () => LABELS() }, [], {}), page.IllegalStateError);
  assert.equal(server.calls.length, 0);
});

/** The calls of a write that has to tell nothing. */
const SILENT = Object.fromEntries(['homeSaved', 'promoted', 'conflict', 'sessionEnded', 'refused', 'failed'].map((name) => [name, () => assert.fail(`told ${name}`)]));

test('a save with the changes of another file, cancelled while it is posted, leaves the next save starting from the old file: it is stale, never written over what the page does not show (defect 885)', async () => {
  const rigged = rig({ overrides: { currentFile: 7 } });
  const { page, server, recorder } = rigged;
  const home = homeOf(page, []);
  page.xhr.files.set(`${FILE}?version=7`, homeFile(LABELS(['a', 'old'])));
  page.xhr.files.set(`${FILE}?version=9`, homeFile(LABELS(['a', 'theirs'])));
  const comparing = recorder.storedChanges(9);
  const { told } = await compareHomes(rigged, comparing, home);
  server.hold = true;
  const operation = recorder.writeMerged(comparing, told[0][1], ['label/a'], SILENT);
  await settle(page, 60);
  assert.equal(posts(server, FILE).length, 1);
  operation.abort();
  server.held();
  server.hold = false;
  await settle(page);
  assert.equal(recorder.getCurrentFile(), 7);
  await write(rigged, home);
  assert.equal(posts(server, FILE)[1].headers['X-Started-From'], '7');
});

test('a save, or a Save as, cancelled while its zip is written is never posted (defect 884)', async () => {
  for (const [method, url] of [['writeDesign', FILE], ['promote', `${ORIGIN}/designs/1/promote`]]) {
    const { page, server, recorder } = rig();
    const written = [];
    recorder.writeHomeToZip = (home, name, contents, names, type, observer) => { written.push(() => observer.homeSaved(home, new page.Blob(['zip']))); };
    const operation = recorder[method](homeOf(page, []), SILENT);
    await settle(page);
    assert.equal(written.length, 1);
    operation.abort();
    written[0]();
    await settle(page);
    assert.equal(posts(server, url).length, 0, method);
  }
});

test('a save made while a cancelled one is still on its way waits for its answer, and starts from the file it made: no conflict with one\'s own save (defect 886)', async () => {
  const rigged = rig({ overrides: { currentFile: 7 } });
  const { page, server, recorder } = rigged;
  server.hold = true;
  const first = recorder.writeDesign(homeOf(page, []), SILENT);
  await settle(page);
  first.abort();
  const dropped = recorder.writeDesign(homeOf(page, []), SILENT);
  const saved = [];
  recorder.writeDesign(homeOf(page, []), { ...SILENT, homeSaved: (file) => saved.push(file) });
  await settle(page);
  assert.equal(posts(server, FILE).length, 1, 'the others wait');
  dropped.abort();
  server.hold = false;
  server.held();
  await settle(page);
  assert.deepEqual(posts(server, FILE).map((post) => post.headers['X-Started-From']), ['7', '12']);
  assert.deepEqual(saved, [13]);
});

test('the first file stored of a copy that followed its library separates it, also when the save was cancelled meanwhile (defect 887)', async () => {
  const rigged = rig({ overrides: { ...COPY, copy: { following: true, base: 3, latest: 3 } } });
  const { page, server, recorder } = rigged;
  server.answer = (call) => (call.url === FILE ? json(500, {}) : undefined);
  await write(rigged, homeOf(page, []));
  assert.equal(recorder.settings.copy.following, true, 'a refused save separates nothing');
  server.answer = () => undefined;
  server.hold = true;
  const operation = recorder.writeDesign(homeOf(page, []), SILENT);
  await settle(page);
  operation.abort();
  server.held();
  await settle(page);
  assert.equal(recorder.settings.copy.following, false);
});
