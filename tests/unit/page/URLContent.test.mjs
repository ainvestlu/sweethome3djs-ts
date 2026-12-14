// URLContent, HomeURLContent and SimpleURLContent (sh3djs/src/recorder/, the recorder project: page-code wave, plan 3b, Task 2), against the references of ruling P3b-E:
//  - the Java of bb90e71, cited URLContent.java:<line> (sh3d/src/com/eteks/sweethome3d/tools/URLContent.java), where the JS edition has an original: equals (URLContent.java:205-216),
//    the entry of a JAR URL (isJAREntry :95-97, getJAREntryURL :104-114, getJAREntryName :123-129) and hashCode (URLContent.java:218-221, the hash of the URL: a string here, so Java's String.hashCode);
//  - OpenJDK 21, whose answers for String.hashCode and java.net.URL.getFile (cut at the first "!/" as URLContent.java cuts it) are in
//    tests/unit/fixtures/page/url-content/java-output.txt (the "#" lines are the program and the command that regenerates it);
//  - the JavaScript at the base (45e411d, sh3djs/src/URLContent.js, cited URLContent.js:<line>) for what has no Java original: fromURL with its cache (URLContent.js:34-54), getURL's
//    rewrite of the scheme and port to the first script's (URLContent.js:61-98) and the observer calls (URLContent.js:105-114).
// A divergence kept on purpose is asserted as ours with Java's value cited (ruling P3b-T2-1, carry item 89): the JS edition keeps the URL as a string and never parses it, so a "#"
// in a JAR URL is part of the entry's name, where java.net.URL splits it off as the reference (getFile() has no "#...") before the entry is cut.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { javaClassOf, loadCore, loadWorker } from '../support/core.mjs';
import { SCRIPTS_ORIGIN } from '../support/browser-stubs.mjs';

const unescape = (text) => text.replace(/\\(\\|u[0-9a-f]{4})/g, (m, e) => (e === '\\' ? '\\' : String.fromCharCode(parseInt(e.slice(1), 16))));
const ROWS = { H: [], J: [] };
for (const line of readFileSync(new URL('../fixtures/page/url-content/java-output.txt', import.meta.url), 'utf8').split('\n')) {
  if (line !== '' && !line.startsWith('#')) {
    const columns = line.split('\t');
    ROWS[columns[0]].push(columns.slice(1));
  }
}

const page = loadCore({ stubs: ['document'] });
const { URLContent, HomeURLContent, SimpleURLContent } = page;
const bare = loadCore();

test('hashCode is Java\'s String.hashCode of the URL, printed by OpenJDK 21: ASCII, accents, a surrogate pair, U+0000, U+FFFF, the empty text and a long one', () => {
  assert.equal(ROWS.H.length, 12);
  for (const [text, hash] of ROWS.H) {
    const url = unescape(text);
    assert.equal(new URLContent(url).hashCode(), Number(hash), text);
    assert.equal(new HomeURLContent(url).hashCode(), Number(hash), text);
    assert.equal(new SimpleURLContent(url).hashCode(), Number(hash), text);
  }
});

test('equals: an URL content equals another of the same URL whatever its class, both ways, and nothing else (URLContent.java:205-216: the same object, else an URLContent of the same URL)', () => {
  const url = 'http://h/a.png';
  const plain = new URLContent(url);
  const home = new HomeURLContent(url);
  const simple = new SimpleURLContent(url);
  assert.equal(plain.equals(plain), true);
  for (const [a, b] of [[plain, home], [home, plain], [home, simple], [simple, plain]]) {
    assert.equal(a.equals(b), true);
  }
  assert.equal(plain.equals(new URLContent('http://h/b.png')), false);
  assert.equal(home.equals(new HomeURLContent('HTTP://h/a.png')), false);
  // what is not an URL content is never equal, a string of the same URL included (the JS edition has no java.net.URL to compare)
  for (const other of [null, undefined, url, { url }, 5]) {
    assert.equal(plain.equals(other), false);
  }
  // the hash agrees with equals
  assert.equal(plain.hashCode(), home.hashCode());
});

test('the classes keep the Java names and interface of bb90e71: URLContent and SimpleURLContent in tools, HomeURLContent in io (HomeURLContent.java:20, SimpleURLContent.java:20), all Contents', () => {
  assert.deepEqual([URLContent, HomeURLContent, SimpleURLContent].map((c) => c.__class), [
    'com.eteks.sweethome3d.tools.URLContent', 'com.eteks.sweethome3d.io.HomeURLContent', 'com.eteks.sweethome3d.tools.SimpleURLContent']);
  for (const c of [URLContent, HomeURLContent, SimpleURLContent]) {
    assert.deepEqual(Array.from(c.__interfaces), ['com.eteks.sweethome3d.model.Content']);
  }
  const home = new HomeURLContent('http://h/a');
  assert.ok(home instanceof URLContent && new SimpleURLContent('http://h/a') instanceof URLContent);
  assert.equal(home.url, 'http://h/a');
});

test('a JAR entry: isJAREntry, getJAREntryURL and getJAREntryName equal what OpenJDK 21 prints for java.net.URL.getFile() cut at the first "!/" (URLContent.java:95-97, 104-114, 123-129); the entry name stays encoded', () => {
  // a "#" is the one thing the JS edition keeps in the entry's name: ruling P3b-T2-1 below
  const kept = new Set(['jar:file:/x.sh3d!/Home.xml#1', 'jar:http://h/a.zip!/a#b#c']);
  let jars = 0;
  for (const [text, entry, base, name] of ROWS.J.filter((row) => row[1] === 'true' || row[1] === 'false')) {
    const url = unescape(text);
    const content = new URLContent(url);
    assert.equal(content.isJAREntry(), entry === 'true', url);
    if (entry === 'true') {
      jars++;
      assert.equal(content.getJAREntryURL(), base, url);
      assert.equal(content.getJAREntryName(), kept.has(url) ? url.slice(url.indexOf('!/') + 2) : name, url);
    }
  }
  assert.equal(jars, 7);
  // the three entries of the brief, by name
  const entry = (url) => new URLContent(url);
  assert.deepEqual([entry('jar:http://h/a.zip!/b%20c.obj').getJAREntryURL(), entry('jar:http://h/a.zip!/b%20c.obj').getJAREntryName()], ['http://h/a.zip', 'b%20c.obj']);
  assert.deepEqual([entry('jar:http://h/a.zip!/d/e.zip!/f').getJAREntryURL(), entry('jar:http://h/a.zip!/d/e.zip!/f').getJAREntryName()], ['http://h/a.zip', 'd/e.zip!/f']);
});

test('ours, not Java\'s (ruling P3b-T2-1, carry item 89): a "#" in a JAR URL stays in the entry\'s name, where java.net.URL splits it off before getFile() (OpenJDK 21 prints Home.xml and a for these two)', () => {
  const printed = Object.fromEntries(ROWS.J.map((row) => [unescape(row[0]), row[3]]));
  assert.equal(printed['jar:file:/x.sh3d!/Home.xml#1'], 'Home.xml');
  assert.equal(printed['jar:http://h/a.zip!/a#b#c'], 'a');
  assert.equal(new URLContent('jar:file:/x.sh3d!/Home.xml#1').getJAREntryName(), 'Home.xml#1');
  assert.equal(new URLContent('jar:http://h/a.zip!/a#b#c').getJAREntryName(), 'a#b#c');
  assert.equal(new URLContent('jar:file:/x.sh3d!/Home.xml#1').getJAREntryURL(), 'file:/x.sh3d');
});

test('an URL that is not a JAR entry: isJAREntry is false and the two entry getters throw Java\'s IllegalStateException "Content isn\'t a JAR entry" (URLContent.java:105-107, 124-126); Java refuses "jar:" URLs with no "!/" at construction, ours are plain contents', () => {
  const refused = ROWS.J.filter((row) => row[1] === 'M').map((row) => unescape(row[0]));
  assert.deepEqual(refused, ['jar:http://h/a.zip', 'jar:http://h/a.zip!']);
  assert.ok(ROWS.J.filter((row) => row[1] === 'M').every((row) => row[2] === 'no !/ in spec'));
  const notEntries = [...refused, ...ROWS.J.filter((row) => row[1] === 'false').map((row) => unescape(row[0])), '', 'jar:', 'blob:http://h/6e1c'];
  for (const url of notEntries) {
    const content = new URLContent(url);
    assert.equal(content.isJAREntry(), false, url);
    for (const getter of ['getJAREntryURL', 'getJAREntryName']) {
      assert.throws(() => content[getter](), (ex) => javaClassOf(ex) === 'java.lang.IllegalStateException' && ex.message === "Content isn't a JAR entry", `${url} ${getter}`);
    }
  }
});

test('getJAREntryURL reads the adjusted URL (the scheme and port of the first script), getJAREntryName the URL as given (URLContent.js:121-152)', () => {
  const content = new URLContent('jar:https://127.0.0.1:9000/a.zip!/b%20c.obj');
  assert.equal(content.getJAREntryURL(), `${SCRIPTS_ORIGIN}/a.zip`);
  assert.equal(content.getJAREntryName(), 'b%20c.obj');
  assert.equal(new URLContent('jar:https://elsewhere.test/a.zip!/b').getJAREntryURL(), 'https://elsewhere.test/a.zip');
});

test('fromURL makes one instance per URL and keeps it (URLContent.js:34-54); localstorage:// and indexeddb:// URLs make the local contents', () => {
  const a = URLContent.fromURL('http://h/one.png');
  assert.ok(a instanceof URLContent && a.constructor === URLContent);
  assert.equal(URLContent.fromURL('http://h/one.png'), a);
  assert.notEqual(URLContent.fromURL('http://h/two.png'), a);
  assert.equal(URLContent.urlContents['http://h/one.png'], a);
  const stored = URLContent.fromURL('localstorage://k');
  assert.ok(stored instanceof page.LocalStorageURLContent);
  assert.equal(URLContent.fromURL('localstorage://k'), stored);
  assert.equal(stored.getURL(), 'localstorage://k');
  const database = URLContent.fromURL('indexeddb://db/store/field?id=1');
  assert.ok(database instanceof page.IndexedDBURLContent);
  assert.equal(URLContent.fromURL('indexeddb://db/store/field?id=1'), database);
  // a content made elsewhere and put in the cache (the blob contents of URLContent.js do) is the one fromURL returns
  const blob = new URLContent('blob:x');
  URLContent.urlContents['blob:x'] = blob;
  assert.equal(URLContent.fromURL('blob:x'), blob);
  // an instance made with new is not cached
  assert.notEqual(URLContent.fromURL('http://h/three.png'), new URLContent('http://h/three.png'));
});

test('getURL gives the URL as it is, but for an http(s) URL of the first script\'s host, whose scheme and port become the script\'s (URLContent.js:61-98)', () => {
  const url = (text) => new URLContent(text).getURL();
  // the page's first script is http://127.0.0.1:8295/lib/core.min.js
  assert.equal(url('https://127.0.0.1:8295/lib/a.png'), 'http://127.0.0.1:8295/lib/a.png');
  assert.equal(url('https://127.0.0.1:9000/a.png'), 'http://127.0.0.1:8295/a.png');
  assert.equal(url('https://127.0.0.1/a.png?x=1#y'), 'http://127.0.0.1:8295/a.png?x=1#y');
  assert.equal(url('jar:https://127.0.0.1:9000/a.zip!/b'), 'jar:http://127.0.0.1:8295/a.zip!/b');
  // another host, the same scheme (the script's), no http(s) URL at all: unchanged
  assert.equal(url('https://elsewhere.test/a.png'), 'https://elsewhere.test/a.png');
  assert.equal(url('http://127.0.0.1:9000/a.png'), 'http://127.0.0.1:9000/a.png');
  assert.equal(url('data:image/png;base64,AAAA'), 'data:image/png;base64,AAAA');
  assert.equal(url('localstorage://k'), 'localstorage://k');
  assert.equal(url(''), '');
  // an https script and an http URL of its host: the port of the script, or none
  const scripts = (src) => { page.document = { getElementsByTagName: () => (src === null ? [] : [{ src }]) }; };
  try {
    scripts('https://a.test:8443/x.js');
    assert.equal(url('http://a.test/b'), 'https://a.test:8443/b');
    assert.equal(url('http://a.test:80/b'), 'https://a.test:8443/b');
    assert.equal(url('http://b.test/b'), 'http://b.test/b');
    scripts('https://a.test/x.js');
    assert.equal(url('http://a.test:8080/b'), 'https://a.test/b');
    // no script in the page: unchanged
    scripts(null);
    assert.equal(url('https://127.0.0.1:9000/a.png'), 'https://127.0.0.1:9000/a.png');
  } finally {
    page.document = loadCore({ stubs: ['document'] }).document;
  }
  // no document (a worker, or the harness without the stub): unchanged
  assert.equal(new bare.URLContent('https://127.0.0.1:9000/a.png').getURL(), 'https://127.0.0.1:9000/a.png');
});

test('getStreamURL calls urlReady at once with the adjusted URL, and the URL is always ready (URLContent.js:105-114)', () => {
  const content = new URLContent('https://127.0.0.1:9000/a.png');
  const urls = [];
  content.getStreamURL({ urlReady: (u) => urls.push(u), urlError: () => assert.fail('no error') });
  assert.deepEqual(urls, [`${SCRIPTS_ORIGIN}/a.png`]);
  assert.equal(content.isStreamURLReady(), true);
});

test('the worker has the URL contents: loadWorker\'s context defines the three classes, and the base reads no global of the page at load', () => {
  const worker = loadWorker();
  const { URLContent: WorkerURLContent, HomeURLContent: WorkerHome } = worker;
  assert.equal(new WorkerHome('http://h/a.png').equals(new WorkerURLContent('http://h/a.png')), true);
  // no document in a worker: the URL is returned as given
  assert.equal(new WorkerURLContent('https://127.0.0.1:9000/a.png').getURL(), 'https://127.0.0.1:9000/a.png');
  // IllegalStateError is a bridge, not in the worker: a content that is no JAR entry throws a ReferenceError there (the base's behaviour, URLContent.js:131)
  assert.throws(() => new WorkerURLContent('http://h/a').getJAREntryName(), (ex) => ex.name === 'ReferenceError' && ex.message === 'IllegalStateError is not defined');
});
