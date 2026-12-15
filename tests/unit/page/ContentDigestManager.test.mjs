// ContentDigestManager (sh3djs/src/ContentDigestManager.ts, page-code wave, plan 4, Task 2), against two references:
//  - the Java at bb90e71, `git show bb90e71:sh3d/src/com/eteks/sweethome3d/io/ContentDigestManager.java` (cited CDM:<line>), run by OpenJDK 21 on the entries of one archive: the digests
//    of tests/unit/fixtures/page/content-digest/java-output.txt (its `#` lines are the program) are the SHA-1 of the significant entries sorted by name (a URLContent: every entry of the
//    archive, CDM:234-246; a HomeURLContent in a directory: the entries of that directory, CDM:207-225; a content that is no jar entry or a home's entry at the top: its own bytes,
//    CDM:227, :130-137, :336-340), `LICENSE.TXT` ignored at any depth (CDM:251-256), an entry the archive does not hold an IOException, which Java caches as INVALID_CONTENT_DIGEST
//    (CDM:141-142, :89-90) and the JavaScript tells to digestError;
//  - the JavaScript at the base, `git show b491f0e:sh3djs/src/ContentDigestManager.js` (cited JS:<line>), for what has no Java original: the asynchronous contract (digestReady and digestError
//    of an observer, JS:81-101), the Base64 text of the digest the cache keeps, the permanent contents (JS:62-81) and the blob of a local content (JS:89-99); played on the harness's
//    asynchronous XMLHttpRequest, crypto and blob stubs (tests/unit/support/browser-stubs.mjs; their fidelity to Chromium is checked by tests/e2e/stub-fidelity.spec.ts).
// Numbered defects (docs/FORK.md): the file wrote `ModelManager.instance = null` where it means its own singleton (JS:36, defect 658); a request that fails or is answered with an error never
// told the observer, and the error body was digested (JS:182-196, defect 659); without `crypto.subtle`, or when the digest is refused, the observer was never told (JS:209-228, defect 660); the
// one entry a home's top-level content is made of was dropped by the LICENSE.TXT rule, which Java applies only to the entries of an archive or of a directory (JS:150-153 against CDM:227, defect 661);
// a SimpleURLContent on a jar entry was digested as the whole archive where Java digests its entry alone (JS:84-86 against CDM:125-137, defect 662); an archive error given as a text had no message
// for digestError (JS:172, defect 663).
// Ours, not the base's (rulings P4-T2-n, docs/REFACTOR.md): the IE 11 branches (window.msCrypto, digest.result) are gone; a failing digest says why to digestError instead of leaving the observer waiting.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCore, pageError } from '../support/core.mjs';
import { zipOf } from '../support/zip-builder.mjs';

const FIXTURE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'fixtures', 'page', 'content-digest', 'java-output.txt');
// The archive of the Probe, entries in the order it writes them (the program's `entries`)
const ENTRIES = [['b.txt', 'bee'], ['LICENSE.TXT', 'licence'], ['a.txt', 'ay'], ['dir/', ''], ['dir/license.txt', 'lic2'], ['dir/z.bin', 'zed'],
  ['dir/c.bin', 'cee'], ['xLICENSE.TXT', 'xl'], ['dir/sub/LICENSE.TXT', 'nested'], ['dir/sub/d.bin', 'dee'], ['other/o.bin', 'oh']];
const ARCHIVE = zipOf(ENTRIES.map(([name, text]) => ({ name, data: Buffer.from(text) })));

/** The lines of the fixture Java printed: case name to { base64, hex } or 'invalid'; the boolean line apart. */
function javaAnswers() {
  const answers = new Map();
  for (const line of fs.readFileSync(FIXTURE, 'utf8').split('\n')) {
    if (line === '' || line.startsWith('#')) {
      continue;
    }
    const [name, base64, hex] = line.split('\t');
    answers.set(name, hex === undefined ? base64 : { base64, hex });
  }
  return answers;
}
const JAVA = javaAnswers();

/** A page with the stubs the digests meet; the editor's page has the crypto of its window and btoa. */
function newPage() {
  return loadCore({ stubs: ['asyncXMLHttpRequest', 'crypto', 'blob'] });
}

/**
 * Asks for the digest of `content` and lets the requests be answered and the promises settle: ['ready', digest], ['error', status, message],
 * or ['hung'] when nothing was told.
 */
async function digestOf(page, content, manager = page.ContentDigestManager.getInstance()) {
  let told = ['hung'];
  manager.getContentDigest(content, {
    digestReady: (readyContent, digest) => {
      assert.equal(readyContent, content);
      told = ['ready', digest];
    },
    digestError: (status, error) => {
      told = ['error', status, error];
    },
  });
  for (let round = 0; round < 8; round++) {
    await new Promise((resolve) => setImmediate(resolve));
    page.xhr.flush();
  }
  return told;
}

let counter = 0;
/** A URL of an archive served by the page: each case has its own, as the managers cache by URL. */
function serve(page, bytes = ARCHIVE) {
  const url = `http://digest.test/${counter++}/home.zip`;
  page.xhr.files.set(url, bytes);
  return url;
}

const CASES = [
  ['zip entry a.txt', (page, jar) => new page.URLContent(`${jar}a.txt`)],
  ['zip entry dir/c.bin', (page, jar) => new page.URLContent(`${jar}dir/c.bin`)],
  ['home dir/c.bin', (page, jar) => new page.HomeURLContent(`${jar}dir/c.bin`)],
  ['home dir/sub/d.bin', (page, jar) => new page.HomeURLContent(`${jar}dir/sub/d.bin`)],
  ['home other/o.bin', (page, jar) => new page.HomeURLContent(`${jar}other/o.bin`)],
  ['home b.txt', (page, jar) => new page.HomeURLContent(`${jar}b.txt`)],
  ['home LICENSE.TXT', (page, jar) => new page.HomeURLContent(`${jar}LICENSE.TXT`)],
  ['home missing.txt', (page, jar) => new page.HomeURLContent(`${jar}missing.txt`)],
  ['simple a.txt', (page, jar) => new page.SimpleURLContent(`${jar}a.txt`)],
  ['simple LICENSE.TXT', (page, jar) => new page.SimpleURLContent(`${jar}LICENSE.TXT`)],
];

for (const [name, makeContent] of CASES) {
  const known = {
    'home LICENSE.TXT': 'defect 661: the entry alone, whatever its name (CDM:227)',
    'simple a.txt': 'defect 662: the entry alone (CDM:125-137)',
    'simple LICENSE.TXT': 'defect 662: the entry alone (CDM:125-137)',
  }[name];
  test(`the digest of "${name}" is Java's (printed by OpenJDK 21)${known === undefined ? '' : `; ${known}`}`, async () => {
    const page = newPage();
    const jar = `jar:${serve(page)}!/`;
    const told = await digestOf(page, makeContent(page, jar));
    const expected = JAVA.get(name);
    if (expected === 'invalid') {
      // Java caches an empty array for the IOException of an entry the archive lacks (CDM:141-142); the asynchronous contract tells the observer
      assert.equal(told[0], 'error');
      assert.match(told[2], /missing\.txt/);
    } else {
      assert.deepEqual(told, ['ready', expected.base64]);
      assert.equal(Buffer.from(told[1], 'base64').toString('hex'), expected.hex);
    }
  });
}

test('the digest of a content that is no jar entry is the SHA-1 of its bytes, in Base64 (Java: "plain abc", printed by OpenJDK 21)', async () => {
  const page = newPage();
  const url = 'http://digest.test/abc.bin';
  page.xhr.files.set(url, Buffer.from('abc'));
  assert.deepEqual(await digestOf(page, new page.URLContent(url)), ['ready', JAVA.get('plain abc').base64]);
  assert.equal(page.xhr.created.length, 1);
  assert.equal([page.xhr.created[0].method, page.xhr.created[0].responseType].join(' '), 'GET arraybuffer');
});

test('two contents on entries of one archive have the same digest, and equals says so (CDM:87-95; Java: "equals zip a.txt, zip dir/c.bin" is true)', async () => {
  assert.equal(JAVA.get('equals zip a.txt, zip dir/c.bin'), 'true');
  const page = newPage();
  const jar = `jar:${serve(page)}!/`;
  const manager = page.ContentDigestManager.getInstance();
  const first = new page.URLContent(`${jar}a.txt`);
  const second = new page.URLContent(`${jar}dir/c.bin`);
  const third = new page.URLContent(`${jar}b.txt`);
  assert.equal(manager.equals(first, second), false);
  await digestOf(page, first);
  assert.equal(manager.equals(first, second), false);
  await digestOf(page, second);
  assert.equal(manager.equals(first, second), true);
  assert.equal(manager.equals(second, first), true);
  assert.equal(manager.equals(first, first), true);
  assert.equal(manager.equals(third, first), false);
  const plain = new page.URLContent('http://digest.test/abc.bin');
  page.xhr.files.set(plain.getURL(), Buffer.from('abc'));
  await digestOf(page, plain);
  assert.equal(manager.equals(first, plain), false);
  assert.equal(manager.equals(plain, first), false);
});

test('a digest already known is told at once, with the same text, and nothing is requested again (JS:81-84)', async () => {
  const page = newPage();
  const url = 'http://digest.test/abc.bin';
  page.xhr.files.set(url, Buffer.from('abc'));
  const content = new page.URLContent(url);
  assert.deepEqual(await digestOf(page, content), ['ready', 'qZk+NkcGgWq6PiVxeFDCbJzQ2J0=']);
  const told = [];
  page.ContentDigestManager.getInstance().getContentDigest(content, { digestReady: (c, digest) => told.push([c === content, digest]), digestError: () => told.push('error') });
  assert.deepEqual(told, [[true, 'qZk+NkcGgWq6PiVxeFDCbJzQ2J0=']]);
  assert.equal(page.xhr.created.length, 1);
});

test('setContentDigest gives a content its digest and makes it the permanent content of that digest; getPermanentContentDigest finds it from any content of the same digest (JS:62-81)', async () => {
  const page = newPage();
  const manager = page.ContentDigestManager.getInstance();
  const permanent = new page.URLContent('http://digest.test/preferences/wood.png');
  const copy = new page.URLContent('http://digest.test/home/0');
  const other = new page.URLContent('http://digest.test/home/1');
  assert.equal(manager.getPermanentContentDigest(copy), null);
  manager.setContentDigest(permanent, 'AAAA');
  assert.equal(manager.getPermanentContentDigest(permanent), permanent);
  assert.equal(manager.getPermanentContentDigest(copy), null);
  manager.setContentDigest(copy, 'AAAA');
  assert.equal(manager.getPermanentContentDigest(copy), copy);
  manager.setContentDigest(other, 'BBBB');
  assert.equal(manager.getPermanentContentDigest(other), other);
  assert.equal(manager.equals(permanent, copy), true);
  assert.equal(manager.equals(permanent, other), false);
  // a content with a digest answers it without any request
  assert.deepEqual(await digestOf(page, permanent), ['ready', 'AAAA']);
  assert.equal(page.xhr.created.length, 0);
});

test('a content whose digest is not set and whose permanent content is unknown has none (JS:75-80: the digest of another content only)', () => {
  const page = newPage();
  const manager = page.ContentDigestManager.getInstance();
  const known = new page.URLContent('http://digest.test/known');
  manager.setContentDigest(known, 'AAAA');
  assert.equal(manager.getPermanentContentDigest(new page.URLContent('http://digest.test/unknown')), null);
});

test('getInstance always answers the same manager (CDM:70-80), and a manager made by new has caches of its own', () => {
  const page = newPage();
  const manager = page.ContentDigestManager.getInstance();
  assert.equal(page.ContentDigestManager.getInstance(), manager);
  const content = new page.URLContent('http://digest.test/own');
  manager.setContentDigest(content, 'AAAA');
  assert.equal(new page.ContentDigestManager().getPermanentContentDigest(content), null);
});

test('defect 658: the file does not touch ModelManager: it loads and works, and leaves the singleton of ModelManager alone', () => {
  // JS:36 wrote `ModelManager.instance = null`, a ReferenceError in a page without ModelManager, and in one with it the reset of its singleton; ContentDigestManager.instance stayed undefined
  const page = loadCore({ stubs: ['crypto'] });
  // ModelManager is a class of the view project since P5-T5: the manager's own instance is not reset by the digest manager
  const modelManager = page.ModelManager.getInstance();
  assert.equal(page.ContentDigestManager.getInstance(), page.ContentDigestManager.getInstance());
  assert.equal(page.ModelManager.getInstance(), modelManager);
  assert.ok(page.ContentDigestManager.getInstance() instanceof page.ContentDigestManager);
});

test('a local content that holds a zip is digested as an archive and any other local content as its bytes (JS:89-99)', async () => {
  const page = newPage();
  const zipBlob = new page.Blob([ARCHIVE], { type: 'application/zip' });
  const zipContent = page.BlobURLContent.fromBlob(zipBlob);
  page.xhr.files.set(zipContent.getURL(), ARCHIVE);
  // not a jar entry, so every significant entry of the archive: the digest of "zip entry a.txt"
  assert.deepEqual(await digestOf(page, zipContent), ['ready', JAVA.get('zip entry a.txt').base64]);
  const textBlob = new page.Blob(['abc'], { type: 'text/plain' });
  const textContent = page.BlobURLContent.fromBlob(textBlob);
  page.xhr.files.set(textContent.getURL(), Buffer.from('abc'));
  assert.deepEqual(await digestOf(page, textContent), ['ready', JAVA.get('plain abc').base64]);
});

test('a local content whose blob cannot be read is told to digestError with the status and the error (JS:96-98)', async () => {
  const page = newPage();
  const content = new page.BlobURLContent(new page.Blob(['x']));
  content.getBlob = (observer) => observer.blobError(404, 'no blob');
  assert.deepEqual(await digestOf(page, content), ['error', 404, 'no blob']);
});

test('a content whose stream URL cannot be made is told to digestError with that status and error (JS:197-199)', async () => {
  const page = newPage();
  const content = new page.URLContent('http://digest.test/none');
  content.getStreamURL = (observer) => observer.urlError(500, 'no url');
  assert.deepEqual(await digestOf(page, content), ['error', 500, 'no url']);
});

test('a significant entry is told from its name: LICENSE.TXT in any case, at any depth, and only as a whole name (CDM:251-256)', async () => {
  const page = newPage();
  const archive = zipOf([['a.txt', 'A'], ['license.txt', 'x'], ['d/License.Txt', 'y'], ['e/MYLICENSE.TXT', 'z'], ['f/LICENSE.TXT/g', 'w']].map(([name, text]) => ({ name, data: Buffer.from(text) })));
  const url = serve(page, archive);
  // the entries that count, sorted by name: a.txt, e/MYLICENSE.TXT, f/LICENSE.TXT/g
  const expected = createHash('sha1').update('Azw').digest('base64');
  assert.deepEqual(await digestOf(page, new page.URLContent(`jar:${url}!/a.txt`)), ['ready', expected]);
});

test('entries come in the order of their names, whatever the order of the archive (CDM:322, JS:117-128)', async () => {
  const page = newPage();
  const ascending = zipOf([['a', '1'], ['b', '2'], ['c', '3']].map(([name, text]) => ({ name, data: Buffer.from(text) })));
  const shuffled = zipOf([['c', '3'], ['a', '1'], ['b', '2']].map(([name, text]) => ({ name, data: Buffer.from(text) })));
  const first = await digestOf(page, new page.URLContent(`jar:${serve(page, ascending)}!/a`));
  const second = await digestOf(page, new page.URLContent(`jar:${serve(page, shuffled)}!/a`));
  assert.deepEqual(first, second);
  assert.equal(first[1], createHash('sha1').update('123').digest('base64'));
});

test('an archive that cannot be read is told to digestError, with its message (JS:170-173)', async () => {
  const page = newPage();
  const url = 'http://digest.test/missing.zip';
  const told = await digestOf(page, new page.URLContent(`jar:${url}!/a.txt`));
  assert.equal(told[0], 'error');
  assert.match(told[2], /404 while requesting http:\/\/digest\.test\/missing\.zip/);
  assert.equal(told[1].message, told[2]);
});

test('defect 663: an archive error told as a text reaches digestError as its own message (JS:172 read .message of a string)', async () => {
  const page = newPage();
  const url = 'http://digest.test/nostream.zip';
  // the zip tools ask the content of the archive's URL for a stream URL; one that cannot say tells zipError a text
  page.URLContent.urlContents[url] = { getStreamURL: (observer) => observer.urlError(500, 'no stream URL') };
  const told = await digestOf(page, new page.URLContent(`jar:${url}!/a.txt`));
  assert.deepEqual(told, ['error', 'no stream URL', 'no stream URL']);
});

test('defect 659: a request that fails is told to digestError instead of leaving the observer waiting (JS:182-196 had no error listener)', async () => {
  const page = newPage();
  const url = 'http://digest.test/down.bin';
  page.xhr.failures.add(url);
  const told = await digestOf(page, new page.URLContent(url));
  assert.equal(told[0], 'error');
  assert.match(told[2], /http:\/\/digest\.test\/down\.bin/);
  // nothing is cached: the content can be asked again
  assert.equal(page.ContentDigestManager.getInstance().equals(new page.URLContent(url), new page.URLContent(url)), false);
});

test('defect 659: an answer that is an error is not digested: 404 and 500 are told to digestError with their status, and nothing is cached', async () => {
  const page = newPage();
  const url = 'http://digest.test/missing.bin';
  const content = new page.URLContent(url);
  const told = await digestOf(page, content);
  assert.equal(told[0], 'error');
  assert.equal(told[1], 404);
  assert.match(told[2], /404 while requesting http:\/\/digest\.test\/missing\.bin/);
  // the file exists afterwards: the digest of its bytes, not of the error page
  page.xhr.files.set(url, Buffer.from('abc'));
  assert.deepEqual(await digestOf(page, content), ['ready', 'qZk+NkcGgWq6PiVxeFDCbJzQ2J0=']);
});

test('a status 0 with a body (a file or blob URL) is digested; an answer with no body is an error', async () => {
  const page = newPage();
  const url = 'http://digest.test/zero.bin';
  page.xhr.files.set(url, Buffer.from('abc'));
  // the stub answers 200 or 404: the answer is made to carry status 0, as a request of a file URL does, or to have no body
  const setBody = page.XMLHttpRequest.prototype.setBody;
  page.XMLHttpRequest.prototype.setBody = function (body) {
    setBody.call(this, body);
    this.status = 0;
  };
  assert.deepEqual(await digestOf(page, new page.URLContent(url)), ['ready', 'qZk+NkcGgWq6PiVxeFDCbJzQ2J0=']);
  page.XMLHttpRequest.prototype.setBody = function (body) {
    setBody.call(this, body);
    this.response = null;
  };
  const empty = 'http://digest.test/empty.bin';
  page.xhr.files.set(empty, Buffer.from('abc'));
  const told = await digestOf(page, new page.URLContent(empty));
  assert.equal(told[0], 'error');
  assert.match(told[2], /200 while requesting http:\/\/digest\.test\/empty\.bin/);
});

test('a request that cannot even be opened is told to digestError (a throw of open or send)', async () => {
  const page = newPage();
  page.XMLHttpRequest.prototype.open = () => {
    throw pageError(page, 'invalid URL');
  };
  assert.deepEqual((await digestOf(page, new page.URLContent('http://digest.test/x'))).slice(2), ['invalid URL']);
});

test('a content whose blob tells it is not its kind (urlError) is told to digestError (a hang before: nobody answered)', async () => {
  const page = newPage();
  const content = new page.BlobURLContent(new page.Blob(['x']));
  content.getBlob = (observer) => observer.urlError(1, 'not a blob url');
  assert.deepEqual(await digestOf(page, content), ['error', 1, 'not a blob url']);
});

test('a page whose window has no crypto at all is told the same as one with no crypto.subtle (defect 660)', async () => {
  const page = newPage();
  page.crypto = undefined;
  const url = 'http://digest.test/abc.bin';
  page.xhr.files.set(url, Buffer.from('abc'));
  const told = await digestOf(page, new page.URLContent(url));
  assert.equal(told[0], 'error');
  assert.match(told[2], /crypto\.subtle/);
});

test('defect 660: without crypto.subtle (an insecure origin) the observer is told by digestError, for a plain content and for an archive', async () => {
  const page = newPage();
  Object.defineProperty(page.crypto, 'subtle', { value: undefined });
  const url = 'http://digest.test/abc.bin';
  page.xhr.files.set(url, Buffer.from('abc'));
  const plain = await digestOf(page, new page.URLContent(url));
  assert.equal(plain[0], 'error');
  assert.match(plain[2], /crypto\.subtle/);
  const archive = await digestOf(page, new page.URLContent(`jar:${serve(page)}!/a.txt`));
  assert.equal(archive[0], 'error');
  assert.match(archive[2], /crypto\.subtle/);
});

test('defect 660: a digest the browser refuses is told by digestError, after trying SHA-256 when SHA-1 is refused (JS:210-216 tried it only for a throw)', async () => {
  const page = newPage();
  const url = 'http://digest.test/abc.bin';
  page.xhr.files.set(url, Buffer.from('abc'));
  const asked = [];
  const digest = page.crypto.subtle.digest;
  // SHA-1 refused by a rejected promise, as a browser with SHA-1 turned off does; SHA-256 works
  Object.defineProperty(page.crypto, 'subtle', {
    value: {
      digest: async (algorithm, data) => {
        asked.push(algorithm);
        if (algorithm === 'SHA-1') {
          throw pageError(page, 'SHA-1 is refused');
        }
        return digest(algorithm, data);
      },
    },
  });
  const told = await digestOf(page, new page.URLContent(url));
  assert.deepEqual(asked, ['SHA-1', 'SHA-256']);
  assert.deepEqual(told, ['ready', Buffer.from('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad', 'hex').toString('base64')]);
  // a throw before any promise exists is the same as a rejection; when SHA-256 is refused too, the error of the last one is told
  const second = newPage();
  second.xhr.files.set(url, Buffer.from('abc'));
  const attempts = [];
  Object.defineProperty(second.crypto, 'subtle', {
    value: {
      digest: (algorithm) => {
        attempts.push(algorithm);
        throw pageError(second, `${algorithm} is refused`);
      },
    },
  });
  const failed = await digestOf(second, new second.URLContent(url));
  assert.deepEqual(attempts, ['SHA-1', 'SHA-256']);
  assert.equal(failed[0], 'error');
  assert.equal(failed[2], 'SHA-256 is refused');
});

test('defect 661: the one entry of a home content at the top of the archive is digested whatever its name, as Java does (CDM:227; Java: "home LICENSE.TXT")', async () => {
  const page = newPage();
  const url = serve(page);
  assert.deepEqual(await digestOf(page, new page.HomeURLContent(`jar:${url}!/LICENSE.TXT`)), ['ready', JAVA.get('home LICENSE.TXT').base64]);
});

test('defect 662: a SimpleURLContent on a jar entry is the digest of that entry alone, so two entries of one archive differ (CDM:125-137; Java: "simple a.txt")', async () => {
  const page = newPage();
  const url = serve(page);
  const first = await digestOf(page, new page.SimpleURLContent(`jar:${url}!/a.txt`));
  const second = await digestOf(page, new page.SimpleURLContent(`jar:${url}!/b.txt`));
  assert.deepEqual(first, ['ready', JAVA.get('simple a.txt').base64]);
  assert.notDeepEqual(first, second);
  assert.equal(page.ContentDigestManager.getInstance().equals(new page.SimpleURLContent(`jar:${url}!/a.txt`), new page.SimpleURLContent(`jar:${url}!/b.txt`)), false);
});

test('a big archive is digested as its entries joined, in the order of their names', async () => {
  const page = newPage();
  const entries = [];
  const hash = createHash('sha1');
  for (let i = 0; i < 300; i++) {
    const data = Buffer.alloc(2000, i % 251);
    entries.push({ name: `e${String(i).padStart(3, '0')}`, data });
    hash.update(data);
  }
  const url = serve(page, zipOf(entries));
  assert.deepEqual(await digestOf(page, new page.URLContent(`jar:${url}!/e000`)), ['ready', hash.digest('base64')]);
});

test('an entry name with regular expression metacharacters is a prefix, never a pattern (defect 588)', async () => {
  const page = newPage();
  const archive = zipOf([{ name: 'Home.xml', data: Buffer.from('<home/>') }, { name: '(a+)+b/x.obj', data: Buffer.from('v 0 0 0\n') },
    { name: `${'a'.repeat(40)}!`, data: Buffer.from('x') }]);
  const url = serve(page, archive);
  const started = Date.now();
  const told = await digestOf(page, new page.HomeURLContent(`jar:${url}!/(a+)+b/x.obj`));
  assert.equal(told[0], 'ready');
  assert.ok(Date.now() - started < 1000);
});
