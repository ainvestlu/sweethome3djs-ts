// The localhost mock of the backend contract (bin/lib/dev-backend.php, P6-T6-*): what it answers to the requests the editor's client sends
// (BackendSession, BackendHomeRecorder, RecordedUserPreferences) and what it refuses. Requests only, no page: the contract's client side is
// tested by its unit suites, and the page's own use of it by the other specs. The mock's data is shared by the specs of a shard (the page reads the stored preferences of
// the user `dev`): this file puts it back as it found it.
import { createHash, randomBytes } from 'node:crypto';
import { crc32 } from 'node:zlib';
import { expect, test, type APIRequestContext, type APIResponse, type Playwright } from '@playwright/test';
import { DEV_PORT } from './support/constants';
import { snapshotDataDir } from './support/data-dir';
import { makeZip } from './support/zip';

const BASE = `http://127.0.0.1:${DEV_PORT}`;

let restoreData: () => void;
test.beforeAll(() => {
  restoreData = snapshotDataDir();
});
test.afterAll(() => {
  restoreData();
});
const CONFIG = /<script type="application\/json" id="editor-config">([\s\S]*?)<\/script>/;
const BASE_PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
function textChunk(value: string): Buffer {
  const body = Buffer.concat([Buffer.from('tEXt'), Buffer.from(`k\0${value}`)]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(body.length - 4);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
}
/** A PNG no other test (or earlier run of this server) has stored: the base image with a random tEXt chunk before IEND. */
const PNG = Buffer.concat([BASE_PNG.subarray(0, BASE_PNG.length - 12), textChunk(randomBytes(8).toString('hex')), BASE_PNG.subarray(BASE_PNG.length - 12)]);
const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.from('JFIF test bytes')]);
const OBJ = Buffer.from('# a cube\nv 0 0 0\nv 1 0 0\nv 0 1 0\nf 1 2 3\n');
const SHA = (bytes: Buffer): string => createHash('sha256').update(bytes).digest('hex');

/** A member of a parsed JSON value (undefined when the value is no object). */
function member(value: unknown, key: string): unknown {
  return typeof value === 'object' && value !== null ? Reflect.get(value, key) : undefined;
}

async function jsonOf(response: APIResponse): Promise<unknown> {
  const value: unknown = await response.json();
  return value;
}

function text(value: unknown): string {
  if (typeof value !== 'string') {
    throw new Error(`not a text: ${JSON.stringify(value)}`);
  }
  return value;
}

function number(value: unknown): number {
  if (typeof value !== 'number') {
    throw new Error(`not a number: ${JSON.stringify(value)}`);
  }
  return value;
}

interface Settings {
  readonly csrf: Record<string, string>;
  readonly token: string;
  readonly raw: string;
  readonly backend: unknown;
}

/** The settings the page of design <id> carries, as the user of <request> sees them (a visitor with no session becomes `dev`). */
async function settingsOf(request: APIRequestContext, id: number, query = ''): Promise<Settings> {
  const response = await request.get(`/?design=${id}${query}`);
  expect(response.status()).toBe(200);
  const html = await response.text();
  const found = CONFIG.exec(html);
  if (found === null) {
    throw new Error('no editor-config element');
  }
  const config: unknown = JSON.parse(found[1]);
  expect(member(config, 'mode')).toBe('backend');
  const backend = member(config, 'backend');
  const token = text(member(backend, 'csrfToken'));
  return { csrf: { [text(member(backend, 'csrfHeader'))]: token }, token, raw: html, backend };
}

/** A new design made by the test hook, with a zip as its first file when one is given; returns its id. */
async function seed(request: APIRequestContext, zip: Buffer | null = null, name?: string): Promise<number> {
  const response = await request.post(`/__mock/designs${name === undefined ? '' : `?name=${encodeURIComponent(name)}`}`, {
    data: zip ?? '', headers: { 'Content-Type': 'application/zip' },
  });
  expect(response.status()).toBe(200);
  return number(member(await jsonOf(response), 'design'));
}

const homeXml = (...attributes: string[]): string => `<home version="7.5" name="x"><pieceOfFurniture id="p" name="p" ${attributes.join(' ')}/></home>`;
const homeZip = (xml: string): Buffer => makeZip([{ name: 'Home.xml', data: Buffer.from(xml) }]);

/** Uploads <bytes> as a resource the way the client does (the CSRF header and X-Resource-Name); returns the response. */
async function upload(request: APIRequestContext, token: Record<string, string>, bytes: Buffer, name: string | null, type = 'application/octet-stream'): Promise<APIResponse> {
  return request.post('/resources', { data: bytes, headers: { ...token, 'Content-Type': type, ...(name === null ? {} : { 'X-Resource-Name': name }) } });
}

/** A second user's request context. */
async function otherUser(playwright: Playwright): Promise<APIRequestContext> {
  const other = await playwright.request.newContext({ baseURL: BASE });
  expect((await other.get('/login?user=other&return=/designs', { maxRedirects: 0 })).status()).toBe(302);
  return other;
}

test('a new design has no file', async ({ request }) => {
  const id = await seed(request);
  const settings = await settingsOf(request, id);
  expect(member(settings.backend, 'currentFile')).toBeNull();
  expect(member(settings.backend, 'designId')).toBe(id);
  expect(member(settings.backend, 'readOnly')).toBeNull();
  const urls = member(settings.backend, 'urls');
  expect(text(member(urls, 'file'))).toBe(`/designs/${id}/file`);
  const response = await request.get(`/designs/${id}/file`);
  expect(response.status()).toBe(404);
  expect(response.headers()['content-type']).toMatch(/^application\/json/);
  // the design 1 of a fresh server has no file either, and the page's settings name it
  expect(member((await settingsOf(request, 1)).backend, 'designId')).toBe(1);
});

test('a write without the token is 419, without a session 401, by GET 405', async ({ request, playwright }) => {
  const id = await seed(request);
  const settings = await settingsOf(request, id);
  const zip = homeZip(homeXml());
  const headers = { 'Content-Type': 'application/zip', 'X-Started-From': 'none' };
  const noToken = await request.post(`/designs/${id}/file`, { data: zip, headers });
  expect(noToken.status()).toBe(419);
  expect((await request.post(`/designs/${id}/file`, { data: zip, headers: { ...headers, 'X-CSRF-TOKEN': 'not-the-token' } })).status()).toBe(419);
  const anonymous = await playwright.request.newContext({ baseURL: BASE });
  try {
    for (const path of [`/designs/${id}/file`, `/designs/${id}/lock`, `/designs/${id}/lock/release`, `/designs/${id}/promote`, '/resources', '/preferences']) {
      const refused = await anonymous.post(path, { data: zip, headers: { ...headers, ...settings.csrf } });
      expect(refused.status(), path).toBe(401);
      expect(refused.headers()['content-type'], path).toMatch(/^application\/json/);
    }
    expect((await anonymous.get(`/designs/${id}/file`)).status()).toBe(401);
  } finally {
    await anonymous.dispose();
  }
  for (const path of [`/designs/${id}/file`, `/designs/${id}/lock`, `/designs/${id}/promote`, '/resources', '/preferences']) {
    const method = path.endsWith('file') || path === '/preferences' ? 'DELETE' : 'GET';
    const response = await request.fetch(path, { method });
    expect(response.status(), `${method} ${path}`).toBe(405);
    expect(response.headers()['allow'], path).toMatch(/POST/);
  }
  expect((await request.get(`/designs/${id}/lock`)).status()).toBe(405);
  expect((await request.get('/__mock/state')).status()).toBe(200);
  // nothing was written
  expect((await request.get(`/designs/${id}/file`)).status()).toBe(404);
});

test('save, then a save from a stale file is 409 stale', async ({ request }) => {
  const id = await seed(request);
  const { csrf } = await settingsOf(request, id);
  const save = (zip: Buffer, from: string): Promise<APIResponse> => request.post(`/designs/${id}/file`, {
    data: zip, headers: { ...csrf, 'Content-Type': 'application/zip', 'X-Started-From': from },
  });
  const first = homeZip(homeXml());
  const saved = await save(first, 'none');
  expect(saved.status()).toBe(200);
  expect(saved.headers()['content-type']).toMatch(/^application\/json/);
  expect(await jsonOf(saved)).toEqual({ file: 1 });
  // the page that opened before the save still starts from "none"
  const stale = await save(homeZip(homeXml('description="q"')), 'none');
  expect(stale.status()).toBe(409);
  expect(await jsonOf(stale)).toEqual({ error: 'stale', current: 1, holder: null, since: null });
  expect(await jsonOf(await save(homeZip(homeXml('description="q"')), '7'))).toMatchObject({ error: 'stale', current: 1 });
  const second = homeZip(homeXml('description="r"'));
  expect(await jsonOf(await save(second, '1'))).toEqual({ file: 2 });
  expect(Buffer.compare(await (await request.get(`/designs/${id}/file`)).body(), second)).toBe(0);
  expect(Buffer.compare(await (await request.get(`/designs/${id}/file?version=1`)).body(), first)).toBe(0);
  expect((await request.get(`/designs/${id}/file?version=3`)).status()).toBe(404);
  expect((await request.get(`/designs/${id}/file?version=../x`)).status()).toBe(404);
  expect(member(await settingsOf(request, id).then((s) => s.backend), 'currentFile')).toBe(2);
  expect((await request.post(`/designs/${id}/file`, { data: second, headers: { ...csrf, 'Content-Type': 'application/zip', 'X-Started-From': 'x' } })).status()).toBe(422);
});

test("a second user's lock is 409 with the holder", async ({ request, playwright }) => {
  const id = await seed(request);
  const dev = await settingsOf(request, id);
  const other = await otherUser(playwright);
  try {
    const mine = await settingsOf(other, id);
    expect(member(mine.backend, 'canCreate')).toBe(false);
    expect(member(member(mine.backend, 'urls'), 'promote')).toBeNull();
    expect(member(dev.backend, 'canCreate')).toBe(true);
    const taken = await request.post(`/designs/${id}/lock`, { headers: dev.csrf });
    expect(taken.status()).toBe(200);
    const body = await jsonOf(taken);
    expect(Date.parse(text(member(body, 'expires')))).toBeGreaterThan(Date.now());
    expect(member(body, 'newerFile')).toBeNull();
    // another user is told who holds it and since when; the holder's renewal keeps that time
    const first = await other.post(`/designs/${id}/lock`, { headers: mine.csrf });
    expect(first.status()).toBe(409);
    const since = text(member(await jsonOf(first), 'since'));
    expect(since).toMatch(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/);
    expect((await request.post(`/designs/${id}/lock`, { headers: dev.csrf })).status()).toBe(200);
    const refused = await other.post(`/designs/${id}/lock`, { headers: mine.csrf });
    expect(refused.status()).toBe(409);
    expect(refused.headers()['content-type']).toMatch(/^application\/json/);
    expect(await jsonOf(refused)).toEqual({ holder: 'dev', since });
    // a save by the other user names the lock, and the page it loads is read-only for it
    const save = await other.post(`/designs/${id}/file`, { data: homeZip(homeXml()), headers: { ...mine.csrf, 'Content-Type': 'application/zip', 'X-Started-From': 'none' } });
    expect(save.status()).toBe(409);
    expect(await jsonOf(save)).toEqual({ error: 'lock', current: null, holder: 'dev', since });
    expect(member(member((await settingsOf(other, id)).backend, 'readOnly'), 'reason')).toBe('lock');
    expect(member(member((await settingsOf(other, id)).backend, 'readOnly'), 'holder')).toBe('dev');
    // the other user cannot release it; the holder can, by the form of a beacon (field _token), and the answer is 204
    expect((await other.post(`/designs/${id}/lock/release`, { multipart: { _token: mine.token } })).status()).toBe(204);
    expect((await other.post(`/designs/${id}/lock`, { headers: mine.csrf })).status()).toBe(409);
    expect((await request.post(`/designs/${id}/lock/release`, { multipart: { _token: 'wrong' } })).status()).toBe(419);
    expect((await request.post(`/designs/${id}/lock/release`, { multipart: { _token: dev.token } })).status()).toBe(204);
    expect((await other.post(`/designs/${id}/lock`, { headers: mine.csrf })).status()).toBe(200);
    // the state hook shows the holder
    expect(member(member(member(await jsonOf(await request.get('/__mock/state')), 'designs'), String(id)), 'holder')).toBe('other');
    // "Save as" is the dev user's only
    const promote = await other.post(`/designs/${id}/promote`, { data: homeZip(homeXml()), headers: { ...mine.csrf, 'Content-Type': 'application/zip' } });
    expect(promote.status()).toBe(403);
  } finally {
    await other.dispose();
  }
});

test('a renewal names a stored file newer than the one the page holds', async ({ request }) => {
  const id = await seed(request);
  const { csrf } = await settingsOf(request, id);
  const headers = { ...csrf, 'Content-Type': 'application/zip' };
  for (const from of ['none', '1']) {
    expect((await request.post(`/designs/${id}/file`, { data: homeZip(homeXml()), headers: { ...headers, 'X-Started-From': from } })).status()).toBe(200);
  }
  expect(member(await jsonOf(await request.post(`/designs/${id}/lock`, { headers: { ...csrf, 'X-Started-From': '1' } })), 'newerFile')).toBe(2);
  expect(member(await jsonOf(await request.post(`/designs/${id}/lock`, { headers: { ...csrf, 'X-Started-From': '2' } })), 'newerFile')).toBeNull();
  expect(member(await jsonOf(await request.post(`/designs/${id}/lock`, { headers: csrf })), 'newerFile')).toBeNull();
});

test('a PNG is stored once under its hash, and HEAD finds it', async ({ request }) => {
  const { csrf } = await settingsOf(request, 1);
  const name = `${SHA(PNG)}.png`;
  expect((await request.head(`/resources/${name}`)).status()).toBe(404);
  const stored = await upload(request, csrf, PNG, name, 'image/png');
  expect(stored.status()).toBe(200);
  expect(stored.headers()['content-type']).toMatch(/^application\/json/);
  expect(await jsonOf(stored)).toEqual({ url: `resources/${name}` });
  const head = await request.head(`/resources/${name}`);
  expect(head.status()).toBe(200);
  expect(head.headers()['content-type']).toBe('image/png');
  expect(head.headers()['x-content-type-options']).toBe('nosniff');
  expect(head.headers()['content-length']).toBe(String(PNG.length));
  // again: the same name, no second file (and the name the page does not give is made by the mock)
  expect(await jsonOf(await upload(request, csrf, PNG, name, 'image/png'))).toEqual({ url: `resources/${name}` });
  expect(await jsonOf(await upload(request, csrf, PNG, null, 'image/png'))).toEqual({ url: `resources/${name}` });
  const state = await jsonOf(await request.get('/__mock/state'));
  const listed = member(state, 'resources');
  expect(Array.isArray(listed) ? listed.filter((entry) => entry === name) : []).toEqual([name]);
  const served = await request.get(`/resources/${name}`);
  expect(Buffer.compare(await served.body(), PNG)).toBe(0);
  expect(served.headers()['content-security-policy']).toMatch(/sandbox/);
  // the other kinds get their own names and fixed types
  const jpg = await upload(request, csrf, JPEG, `${SHA(JPEG)}.jpg`, 'image/jpeg');
  expect(jpg.status()).toBe(200);
  const obj = await upload(request, csrf, OBJ, `${SHA(OBJ)}.obj`, 'text/plain');
  expect(obj.status()).toBe(200);
  expect((await request.get(`/resources/${SHA(OBJ)}.obj`)).headers()['content-type']).toMatch(/^text\/plain/);
  const model = makeZip([{ name: 'cube.obj', data: OBJ }, { name: 'tex.png', data: PNG }]);
  expect((await upload(request, csrf, model, `${SHA(model)}.zip`, 'application/zip')).status()).toBe(200);
  expect((await request.get(`/resources/${SHA(model)}.zip`)).headers()['content-type']).toBe('application/zip');
  const max = Buffer.concat([Buffer.from('MM'), Buffer.from([10, 0, 0, 0]), Buffer.alloc(4)]);
  expect((await upload(request, csrf, max, `${SHA(max)}.3ds`)).status()).toBe(200);
  const collada = Buffer.from('<?xml version="1.0"?><COLLADA xmlns="http://www.collada.org/2005/11/COLLADASchema"/>');
  expect((await upload(request, csrf, collada, `${SHA(collada)}.dae`, 'text/xml')).status()).toBe(200);
  expect((await request.get(`/resources/${SHA(collada)}.dae`)).headers()['content-type']).toMatch(/^text\/plain/);
  const mtl = Buffer.from('newmtl red\nKd 1 0 0\n');
  expect((await upload(request, csrf, mtl, `${SHA(mtl)}.mtl`)).status()).toBe(200);
});

test('a resource that is not what it claims is 422', async ({ request }) => {
  const { csrf } = await settingsOf(request, 1);
  const cases: [string, Buffer, string | null][] = [
    ['a PNG named .jpg', PNG, `${SHA(PNG)}.jpg`],
    ['a PNG named by another hash', PNG, `${SHA(JPEG)}.png`],
    ['a name that is no hash', PNG, 'evil.php'],
    ['PHP bytes with a PNG name', Buffer.from('<?php echo 1;'), `${SHA(Buffer.from('<?php echo 1;'))}.png`],
    ['text with a NUL', Buffer.from('v 0 0 0\0\n'), null],
    ['an empty body', Buffer.alloc(0), null],
    ['a GIF', Buffer.from('GIF89a\x01\x00\x01\x00'), null],
    ['a 3DS with a bad chunk length', Buffer.concat([Buffer.from('MM'), Buffer.from([255, 255, 0, 0])]), null],
    ['PHP text named .php', Buffer.from('<?php system($_GET["c"]); ?>'), `${SHA(Buffer.from('<?php system($_GET["c"]); ?>'))}.php`],
    ['a zip holding a script', makeZip([{ name: 'a.obj', data: OBJ }, { name: 'shell.php', data: Buffer.from('<?php') }]), null],
    ['a zip with a fake PNG texture', makeZip([{ name: 'a.obj', data: OBJ }, { name: 't.png', data: Buffer.from('not a png') }]), null],
    ['bytes that are not a zip', Buffer.from('PK\x03\x04 truncated'), null],
  ];
  for (const [label, bytes, name] of cases) {
    const response = await upload(request, csrf, bytes, name);
    expect(response.status(), label).toBe(422);
    expect(response.headers()['content-type'], label).toMatch(/^application\/json/);
    expect(typeof member(await jsonOf(response), 'message'), label).toBe('string');
  }
  const stored = member(await jsonOf(await request.get('/__mock/state')), 'resources');
  for (const [, bytes] of cases.filter(([, candidate]) => !candidate.equals(PNG))) {
    expect(Array.isArray(stored) ? stored.some((entry) => typeof entry === 'string' && entry.startsWith(SHA(bytes))) : false).toBe(false);
  }
});

test('a zip with ../a, a backslash or a / entry is 422', async ({ request }) => {
  const id = await seed(request);
  const { csrf } = await settingsOf(request, id);
  const headers = { ...csrf, 'Content-Type': 'application/zip', 'X-Started-From': 'none' };
  for (const name of ['../a', 'a/../../b', 'a\\b', '/a', '/etc/passwd', 'C:/a', 'a/b']) {
    const zip = makeZip([{ name: 'Home.xml', data: Buffer.from(homeXml()) }, { name, data: Buffer.from('x') }]);
    const response = await request.post(`/designs/${id}/file`, { data: zip, headers });
    expect(response.status(), JSON.stringify(name)).toBe(422);
    if (name !== 'a/b') {
      const model = makeZip([{ name: 'a.obj', data: OBJ }, { name: `${name}.png`, data: PNG }]);
      expect((await upload(request, csrf, model, null, 'application/zip')).status(), JSON.stringify(name)).toBe(422);
    }
  }
  // Home.xml alone is the one entry of a save; another name for it, or a second entry that is harmless, is refused too
  expect((await request.post(`/designs/${id}/file`, { data: makeZip([{ name: 'home.xml', data: Buffer.from(homeXml()) }]), headers })).status()).toBe(422);
  expect((await request.post(`/designs/${id}/file`, { data: makeZip([{ name: 'Home.xml', data: Buffer.from(homeXml()) }, { name: '0', data: PNG }]), headers })).status()).toBe(422);
  expect((await request.post(`/designs/${id}/file`, { data: Buffer.from('not a zip'), headers })).status()).toBe(422);
  expect((await request.get(`/designs/${id}/file`)).status()).toBe(404);
});

test('a Home.xml naming an absolute URL or a missing resource is 422', async ({ request }) => {
  const id = await seed(request);
  const { csrf } = await settingsOf(request, id);
  const headers = { ...csrf, 'Content-Type': 'application/zip' };
  const save = (xml: string, from: string): Promise<APIResponse> => request.post(`/designs/${id}/file`, { data: homeZip(xml), headers: { ...headers, 'X-Started-From': from } });
  const missing = `${'0'.repeat(63)}1`;
  const refused = [
    homeXml('model="http://127.0.0.1:8295/lib/resources/chair.obj"'),
    homeXml(`icon="http://example.test/${missing}.png"`),
    homeXml('model="/lib/resources/chair.obj"'),
    homeXml('model="lib/resources/chair.obj"'),
    homeXml('planIcon="0"'),
    homeXml(`model="resources/${missing}.obj"`),
    homeXml(`model="resources/${missing}.php"`),
    homeXml(`model="jar:resources/${missing}.zip!/a.obj"`),
    homeXml('model=""'),
    `<home version="7.5"><backgroundImage image="https://example.test/a.png"/></home>`,
    `<home version="7.5"><texture image="resources/../x.png"/></home>`,
    `<home version="7.5"><property name="p" value="http://example.test/x" type="CONTENT"/></home>`,
    '<!DOCTYPE home [<!ENTITY a "b">]><home version="7.5"/>',
    '<home version="7.5"><a></home>',
    '<other/>',
  ];
  for (const xml of refused) {
    const response = await save(xml, 'none');
    expect(response.status(), xml).toBe(422);
    expect(typeof member(await jsonOf(response), 'message'), xml).toBe('string');
  }
  expect((await request.get(`/designs/${id}/file`)).status()).toBe(404);
  // the same names, stored first, are accepted
  const png = `${SHA(PNG)}.png`;
  expect((await upload(request, csrf, PNG, png, 'image/png')).status()).toBe(200);
  const model = makeZip([{ name: 'cube.obj', data: OBJ }]);
  const zipName = `${SHA(model)}.zip`;
  expect((await upload(request, csrf, model, zipName, 'application/zip')).status()).toBe(200);
  const accepted = homeXml(`icon="resources/${png}"`, `planIcon="resources/${png}"`, `model="jar:resources/${zipName}!/cube.obj"`);
  expect(await jsonOf(await save(accepted, 'none'))).toEqual({ file: 1 });
  expect(await jsonOf(await save(`<home version="7.5"><texture image="resources/${png}"/><property name="p" value="resources/${png}" type="CONTENT"/><property name="q" value="http://x/y" type="STRING"/></home>`, '1'))).toEqual({ file: 2 });
  // "Save as" checks the same, then opens a new design with the file
  const promoted = await request.post(`/designs/${id}/promote`, { data: homeZip(accepted), headers });
  expect(promoted.status()).toBe(200);
  const editor = text(member(await jsonOf(promoted), 'editor'));
  expect(editor).toBe(`/?design=${number(member(await jsonOf(promoted), 'design'))}`);
  expect((await request.post(`/designs/${id}/promote`, { data: homeZip(homeXml('model="http://x/y.obj"')), headers })).status()).toBe(422);
  expect(member((await settingsOf(request, number(member(await jsonOf(promoted), 'design')))).backend, 'currentFile')).toBe(1);
});

test('a body over the cap is 413', async ({ request }) => {
  const id = await seed(request);
  const { csrf } = await settingsOf(request, id);
  const big = Buffer.alloc(33 * 1024 * 1024, 1);
  const save = await request.post(`/designs/${id}/file`, { data: big, headers: { ...csrf, 'Content-Type': 'application/zip', 'X-Started-From': 'none' } });
  expect(save.status()).toBe(413);
  expect(save.headers()['content-type']).toMatch(/^application\/json/);
  expect(typeof member(await jsonOf(save), 'message')).toBe('string');
  expect((await upload(request, csrf, big, null)).status()).toBe(413);
  const preferences = await request.post('/preferences', { data: Buffer.alloc(1024 * 1024 + 1, 0x20), headers: { ...csrf, 'Content-Type': 'application/json' } });
  expect(preferences.status()).toBe(413);
  expect((await request.get(`/designs/${id}/file`)).status()).toBe(404);
});

test('preferences round-trip', async ({ request, playwright }) => {
  const { csrf } = await settingsOf(request, 1);
  const document = JSON.stringify({ language: 'fr', 'furnitureViewedFromTop': 'true', magnetismEnabled: 1 });
  const saved = await request.post('/preferences?updateId=abc', { data: document, headers: { ...csrf, 'Content-Type': 'application/json' } });
  expect(saved.status()).toBe(200);
  const read = await request.get('/preferences?requestId=abc');
  expect(read.status()).toBe(200);
  expect(read.headers()['content-type']).toMatch(/^application\/json/);
  expect(await read.text()).toBe(document);
  // each user has its own
  const other = await otherUser(playwright);
  try {
    expect(await (await other.get('/preferences')).text()).toBe('{}');
  } finally {
    await other.dispose();
  }
  for (const body of ['[1]', '"x"', '{"a":{"b":1}}', '{"a":null}', 'not json']) {
    expect((await request.post('/preferences', { data: body, headers: { ...csrf, 'Content-Type': 'application/json' } })).status(), body).toBe(422);
  }
  expect((await request.post('/preferences', { data: document, headers: { 'Content-Type': 'application/json' } })).status()).toBe(419);
  expect(await (await request.get('/preferences')).text()).toBe(document);
});

test('any .php path is 404, and the mock\'s data is never served', async ({ request }) => {
  const { csrf } = await settingsOf(request, 1);
  const name = `${SHA(PNG)}.png`;
  await upload(request, csrf, PNG, name, 'image/png');
  for (const path of ['/index.php', '/x/y.php', '/designs/1/file.php', '/resources/a.php', '/INDEX.PHP', '/designs.php', '/lib/evil.php', `/resources/${SHA(PNG)}.php`]) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(404);
    expect(await response.text(), path).not.toMatch(/<\?php/);
    expect((await request.post(path, { data: '<?php echo 1;' })).status(), `POST ${path}`).toBe(404);
  }
  // dev/'s three upstream scripts (writeData, deleteHome, listHomes) were deleted with the page's move to the backend: they are .php paths like any other
  for (const path of ['/writeData.php', '/deleteHome.php', '/listHomes.php']) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
  for (const path of [
    '/data/designs.json', '/data/sessions.json', '/data/designs/1/1.sh3x', '/backend/designs.json', '/designs.json', '/sessions.json', '/preferences.json',
    '/designs/1/1.sh3x', '/designs/1', '/designs/1/', `/resources/${SHA(PNG)}`, `/resources/${SHA(PNG)}.PNG`, `/resources/${SHA(PNG)}.png/x`, '/resources/', '/resources',
    '/resources/..%2fdesigns.json', '/__mock/nothing',
  ]) {
    const response = await request.get(path);
    expect([404, 405, 400], path).toContain(response.status());
    expect(await response.text(), path).not.toMatch(/"csrf"|"sessions?"/);
  }
  // only the exact stored name is served
  expect((await request.get(`/resources/${name}`)).status()).toBe(200);
});

test('login redirects only to a path on this origin', async ({ request, playwright }) => {
  const go = async (returnTo: string | null, user = 'dev'): Promise<APIResponse> => {
    const query = `?user=${user}${returnTo === null ? '' : `&return=${encodeURIComponent(returnTo)}`}`;
    return request.get(`/login${query}`, { maxRedirects: 0 });
  };
  const location = async (returnTo: string | null): Promise<string | undefined> => {
    const response = await go(returnTo);
    expect(response.status(), String(returnTo)).toBe(302);
    return response.headers()['location'];
  };
  expect(await location('/designs')).toBe('/designs');
  expect(await location('/?design=1')).toBe('/?design=1');
  expect(await location('/designs/1/file')).toBe('/designs/1/file');
  expect(await location(null)).toBe('/designs');
  for (const bad of ['//evil.example/x', '/\\evil.example', 'https://evil.example/', 'http://127.0.0.1/', 'evil', '', '/a\nSet-Cookie: x=y', '/a\\b', '//', '/\t/evil.example', `/${'a'.repeat(400)}`]) {
    expect(await location(bad), JSON.stringify(bad)).toBe('/designs');
  }
  expect((await go('/designs', 'admin')).status()).toBe(400);
  expect((await go('/designs', '')).status()).toBe(400);
  // the login makes a session: the page is served to that user
  const other = await playwright.request.newContext({ baseURL: BASE });
  try {
    expect((await other.get('/login?user=other&return=/designs', { maxRedirects: 0 })).status()).toBe(302);
    expect(await (await other.get('/designs')).text()).toContain('Logged in as other');
    // a session that ends: its writes are 401, and the next page gives a new session
    const { csrf } = await settingsOf(other, 1);
    expect((await other.post('/__mock/session/expire')).status()).toBe(200);
    expect((await other.post('/designs/1/lock', { headers: csrf })).status()).toBe(401);
    expect((await other.get('/preferences')).status()).toBe(401);
    expect(await (await other.get('/designs')).text()).toContain('Logged in as dev');
  } finally {
    await other.dispose();
  }
});

test('the settings block cannot be closed by a design name holding </script>', async ({ request }) => {
  const hostile = '</script><script>window.pwned=1</script><img src=x onerror=alert(1)>&"\'';
  const plain = await (await request.get('/?design=1')).text();
  const created = await request.post('/designs', { form: { _token: (await settingsOf(request, 1)).token, name: hostile }, maxRedirects: 0 });
  expect(created.status()).toBe(303);
  expect(created.headers()['location']).toBe('/designs');
  const seeded = await seed(request, null, hostile);
  const designs = member(await jsonOf(await request.get('/__mock/state')), 'designs');
  const ids = Object.keys(typeof designs === 'object' && designs !== null ? designs : {}).filter((key) => member(Reflect.get(designs ?? {}, key), 'name') === hostile).map(Number);
  expect(ids.length).toBe(2);
  expect(ids).toContain(seeded);
  for (const id of ids) {
    const settings = await settingsOf(request, id);
    expect(member(settings.backend, 'designName')).toBe(hostile);
    expect(settings.raw).not.toContain('<script>window.pwned');
    expect(settings.raw).not.toContain('<img src=x');
    // the page has exactly the script elements it had, so the name never closed or opened one
    expect(settings.raw.split('</script>').length).toBe(plain.split('</script>').length);
    expect(settings.raw.split('<script').length).toBe(plain.split('<script').length);
  }
  // the list page shows it as text
  const list = await (await request.get('/designs')).text();
  expect(list).not.toContain('<script>window.pwned');
  expect(list).not.toContain('<img src=x');
  expect(list).toContain('&lt;/script&gt;&lt;script&gt;window.pwned=1');
  // names the form refuses
  expect((await request.post('/designs', { form: { _token: (await settingsOf(request, 1)).token, name: 'a'.repeat(201) }, maxRedirects: 0 })).status()).toBe(422);
  expect((await request.post('/designs', { form: { _token: 'wrong', name: 'x' }, maxRedirects: 0 })).status()).toBe(419);
  expect((await request.get('/?design=999999')).status()).toBe(404);
  expect((await request.get('/?design=1&ping=0')).status()).toBe(400);
  expect((await request.get('/?design=abc')).status()).toBe(404);
  expect(member((await settingsOf(request, 1, '&ping=3')).backend, 'pingSeconds')).toBe(3);
});

test('the text kinds are judged as the client judges them', async ({ request }) => {
  const { csrf } = await settingsOf(request, 1);
  // a Latin-1 OBJ, an OBJ with no vertex line, a DAE whose COLLADA tag comes after a long prolog (past 4096 bytes: an OBJ to the client), and an MTL
  const latin1 = Buffer.from('# caf\xe9\nv 0 0 0\n', 'latin1');
  const noVertex = Buffer.from('# nothing but a comment\n');
  const late = Buffer.from(`<?xml version="1.0"?><!-- ${'x'.repeat(4200)} --><COLLADA/>`);
  const early = Buffer.from(`<?xml version="1.0"?><!-- ${'x'.repeat(100)} --><COLLADA/>`);
  const mtl = Buffer.from(`# ${'y'.repeat(50)}\n  newmtl m\nKd 1 1 1\n`);
  // a MTL whose lines end in a lone CR (an old Mac file): the client's `^` after a line terminator is also after "\r", so the mock's `(*ANYCRLF)` must be too (P6-T7 carry)
  const crMtl = Buffer.from('# c\rnewmtl m\r');
  for (const [bytes, extension] of [[latin1, 'obj'], [noVertex, 'obj'], [late, 'obj'], [early, 'dae'], [mtl, 'mtl'], [crMtl, 'mtl']] as [Buffer, string][]) {
    const name = `${SHA(bytes)}.${extension}`;
    expect(await jsonOf(await upload(request, csrf, bytes, name)), name).toEqual({ url: `resources/${name}` });
    expect((await upload(request, csrf, bytes, `${SHA(bytes)}.${extension === 'obj' ? 'dae' : 'obj'}`)).status()).toBe(422);
  }
});

test('a trailing newline never passes a pattern, and a name is counted in UTF-16 units', async ({ request }) => {
  const id = await seed(request);
  const { csrf } = await settingsOf(request, id);
  const png = `${SHA(PNG)}.png`;
  await upload(request, csrf, PNG, png, 'image/png');
  const headers = { ...csrf, 'Content-Type': 'application/zip', 'X-Started-From': 'none' };
  for (const value of [`resources/${png}&#10;`, `resources/${png}&#13;`]) {
    expect((await request.post(`/designs/${id}/file`, { data: homeZip(homeXml(`icon="${value}"`)), headers })).status(), value).toBe(422);
  }
  expect((await request.get('/login?user=dev&return=%2Fa%0A', { maxRedirects: 0 })).headers()['location']).toBe('/designs');
  expect((await request.get('/designs/1/file%0A')).status()).toBe(400);
  // 101 emoji are 202 UTF-16 units: the page's BackendSettings refuses them, so the mock does
  const emoji = '\u{1F3E0}'.repeat(101);
  expect((await request.post(`/__mock/designs?name=${encodeURIComponent(emoji)}`, { data: '', headers: { 'Content-Type': 'application/zip' } })).status()).toBe(422);
  const fits = '\u{1F3E0}'.repeat(100);
  const ok = await seed(request, null, fits);
  expect(text(member((await settingsOf(request, ok)).backend, 'designName'))).toBe(fits);
  // "Save as" of a design named so keeps the copy's name inside 200 units
  const promoted = await request.post(`/designs/${ok}/promote`, { data: homeZip(homeXml()), headers: { ...(await settingsOf(request, ok)).csrf, 'Content-Type': 'application/zip' } });
  expect(promoted.status()).toBe(200);
  const name = text(member((await settingsOf(request, number(member(await jsonOf(promoted), 'design')))).backend, 'designName'));
  expect(name.length).toBeLessThanOrEqual(200);
  expect(name.startsWith('Copy of ')).toBe(true);
});
