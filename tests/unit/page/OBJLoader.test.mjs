// The OBJ loader, as strict TypeScript in the view project (page-code wave, plan 5, Task 3, rulings P5-T3-n of docs/REFACTOR.md; defects 744-749 of docs/FORK.md).
//
// The oracle is the Java OBJLoader of bb90e71 on Java3D 1.6.2 (tests/unit/fixtures/page/models/obj-java-output.txt holds the program and its scenes for the corpus' OBJ models and for
// tests/unit/support/obj-cases.mjs; obj-java-catalogue.txt the digest of the same scene for each of the 93 models of the default catalogue). The page's scene must have the same triangles
// and segments, with the same positions, appearance colours, shininess, transparency and texture presence: the normals are left out, because the page's GeometryInfo3D and Java3D's
// NormalGenerator differ there (carry item 99). The asynchronous API (the queue, the observer) is the base's: tested on the page's stubs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { CORPUS_DIR, corpusFolders, archiveOf, catalogueModels, modelPage } from '../support/model-corpus.mjs';
import { parseDump, sameAppearance } from '../support/scene-dump.mjs';
import { appearancesOf, loadObj, objCases, archiveOfCase, positionDigest, positionKeys } from '../support/obj-cases.mjs';

const FIXTURES = path.join(CORPUS_DIR);
const JAVA = parseDump(fs.readFileSync(path.join(FIXTURES, 'obj-java-output.txt'), 'utf8'));
const TRIANGLE = 'v 0 0 0\nv 10 0 0\nv 0 10 0\n';

/** The shapes of the scene the page's OBJLoader builds for the files (name to text), or the outcome's error. */
const load = (files) => loadObj(modelPage(), archiveOfCase(files));
const shapeCount = (outcome) => outcome.scene.split('\n').filter((line) => line.trim() === 'Shape').length;

test('the corpus and the extra cases: the page builds the scene Java builds (positions, colours, shininess, transparency, texture), or nothing where Java refuses the file', () => {
  const cases = [...corpusFolders().map(({ name, files }) => ({ name, bytes: archiveOf(files) })), ...objCases()];
  let compared = 0;
  for (const { name, bytes } of cases) {
    const java = JAVA.get(name);
    const outcome = loadObj(modelPage(), bytes);
    assert.deepEqual(outcome.thrown, [], name);
    assert.equal(outcome.calls.join(), 'modelLoaded', name);
    if (java.some((line) => line.includes('no OBJ entry'))) {
      // a 3DS or a DAE model: the OBJ loader reads its first entry as OBJ text and finds no triangle (ModelManager then tries the other loaders)
      assert.equal(shapeCount(outcome), 0, name);
    } else if (java.some((line) => line.trim().startsWith('!'))) {
      // Java's loader throws IncorrectFormatException: the page's gives the empty scene, which is what ModelManager turns into "Unsupported 3D format"
      assert.equal(shapeCount(outcome), 0, name);
    } else {
      const page = outcome.scene.split('\n');
      assert.deepEqual(positionKeys(page), positionKeys(java), name);
      compared++;
    }
  }
  assert.ok(compared >= 10, `${compared} scenes compared`);
});

test('the catalogue: the 93 models give the triangles, colours and textures Java gives (obj-java-catalogue.txt)', () => {
  const expected = fs.readFileSync(path.join(FIXTURES, 'obj-java-catalogue.txt'), 'utf8').split('\n').filter((line) => line !== '' && !line.startsWith('#'));
  const actual = catalogueModels().map(({ name, bytes }) => `${name}\t${positionDigest(loadObj(modelPage(), bytes).scene.split('\n'))}`);
  assert.equal(actual.length, 93);
  assert.deepEqual(actual, expected);
});

test('the halo transparency of a material is ignored as Java ignores it, a plain one counts (defect 750)', () => {
  // OBJLoader.java:1727-1735: `d -halo <v>` reads the number and does nothing with it; base OBJLoader.js:1290 made it the transparency
  const transparency = (line) => load({ 'm.obj': `mtllib m.mtl\n${TRIANGLE}usemtl a\nf 1 2 3\n`, 'm.mtl': `newmtl a\n${line}\n` }).scene.match(/transparency=(\S+)/)[1];
  assert.equal(transparency('d -halo 0.25'), '-');
  assert.equal(transparency('d 0.25'), '0.75');
  assert.equal(shapeCount(load({ 'm.obj': `mtllib m.mtl\n${TRIANGLE}usemtl a\nf 1 2 3\n`, 'm.mtl': 'newmtl a\nd -halo x\n' })), 1);
});

test('the illumination: a material with illum 0 or 1 has no specular colour and a shininess of 1, whatever the order of its lines (defect 749)', () => {
  // OBJMaterial.java:153-160 (bb90e71) sets both when the illumination is below 2, and ignores Ks and Ns after; base OBJLoader.js:1300-1330 kept them
  const outcome = load({
    'm.obj': `mtllib m.mtl\n${TRIANGLE}usemtl a\nf 1 2 3\nusemtl b\nf 1 2 3\nusemtl c\nf 1 2 3\n`,
    'm.mtl': 'newmtl a\nillum 1\nKs 0.5 0.5 0.5\nNs 50\nnewmtl b\nKs 0.5 0.5 0.5\nNs 50\nillum 0\nnewmtl c\nillum 2\nKs 0.5 0.5 0.5\nNs 50\n',
  });
  const [a, b, c] = appearancesOf(outcome.scene.split('\n'));
  for (const unlit of [a, b]) {
    assert.match(unlit, /specular=0\.0 0\.0 0\.0 shininess=1\.0/);
  }
  assert.match(c, /specular=0\.5 0\.5 0\.5 shininess=50\.0/);
  // the defaults of Java3D's own materials have it too: "illum 1" materials of the default table
  assert.ok(sameAppearance(a, 'appearance specular=0.0 0.0 0.0 shininess=1.0'));
});

test('a number that does not parse refuses the file as Java does, in a vertex, a normal or a texture coordinate (defect 744)', () => {
  // Java: Float.parseFloat throws, OBJLoader.java turns it into IncorrectFormatException; base OBJLoader.js:1190-1215 parsed with parseFloat (a NaN or the digits before the letters)
  // and dropped a normal it could not read (the try/catch around `vn`, which also logged the whole file)
  for (const line of ['v 10 abc 0', 'v 10 5', 'vn 0 0 x', 'vt 0 x', 'v 1e 0 0', 'v 1 2 3x']) {
    const outcome = load({ 'm.obj': `${TRIANGLE}${line}\nvn 0 0 1\nf 1//1 2//1 3//1\n` });
    assert.equal(shapeCount(outcome), 0, line);
  }
  // a number as Java reads it is accepted: exponent, sign, a trailing f or d, hexadecimal float
  const good = load({ 'm.obj': 'v 0 0 0\nv 1E1 0 0\nv 0 +1.0e1f 0\nf 1 2 3\n' });
  assert.equal(shapeCount(good), 1);
  assert.match(good.scene, /10\.0 0\.0 0\.0/);
});

test('a number of a material that does not parse: the model keeps its geometry and takes the default materials', () => {
  for (const mtl of ['newmtl a\nKd 0.5 abc 0.1\n', 'newmtl a\nNs x\n', 'newmtl a\nd q\n', 'newmtl a\nillum 1.5\n', 'newmtl a\nKd 1 1\n']) {
    const outcome = load({ 'm.obj': `mtllib m.mtl\n${TRIANGLE}usemtl a\nf 1 2 3\n`, 'm.mtl': mtl });
    assert.equal(shapeCount(outcome), 1, mtl);
    assert.doesNotMatch(outcome.scene, /NaN/, mtl);
  }
});

test('an index that is zero or past what the file has refuses the file: the loader answers with the empty scene instead of hanging (defect 745)', () => {
  // OBJLoader.java: IncorrectFormatException("Incorrect index"); base OBJLoader.js:1010-1040 read `vertices [index]` as undefined and the triangulator threw a TypeError inside the
  // timer, so the observer was never told and the loader's queue stayed busy
  for (const face of ['f 1 2 9', 'f 0 1 2', 'f 1/5 2/1 3/1', 'f 1//3 2//3 3//3', 'l 1 7']) {
    const outcome = load({ 'm.obj': `${TRIANGLE}vt 0 0\nvn 0 0 1\n${face}\n` });
    assert.deepEqual(outcome.thrown, [], face);
    assert.equal(outcome.calls.join(), 'modelLoaded', face);
    assert.equal(shapeCount(outcome), 0, face);
  }
});

test('a relative index counts back from the last vertex, texture coordinate or normal read so far (defect 746)', () => {
  // OBJLoader.java parses a negative index from the number of the elements read; the corpus' obj-negative-indices made the base's triangulator throw (the base hung)
  const outcome = load({ 'm.obj': 'v 0 0 0\nv 10 0 0\nv 10 10 0\nv 0 10 0\nvt 0 0\nvt 1 1\nvn 0 0 1\nf -4/-2/-1 -3/-1/-1 -2/-1/-1\nf -1 -2 -3\n' });
  assert.deepEqual(outcome.thrown, []);
  assert.equal(shapeCount(outcome), 2);
  const rel = load({ 'm.obj': 'v 0 0 0\nv 10 0 0\nv 10 10 0\nf -3 -2 -1\n' });
  const abs = load({ 'm.obj': 'v 0 0 0\nv 10 0 0\nv 10 10 0\nf 1 2 3\n' });
  assert.deepEqual(positionKeys(rel.scene.split('\n')), positionKeys(abs.scene.split('\n')));
  // a relative index past the start is out of range
  assert.equal(shapeCount(load({ 'm.obj': 'v 0 0 0\nv 10 0 0\nv 10 10 0\nf -4 -2 -1\n' })), 0);
});

test('a group named as a property of Object, or by a number, is a group like another and groups keep the order of their first line (defect 748)', () => {
  // OBJLoader.java keeps its groups in a LinkedHashMap; base OBJLoader.js:1070-1095 kept them in an object: "__proto__" is not a key of it, "toString" and "constructor"
  // were the functions of Object.prototype, and "10" came after "2" because the integer keys of an object are listed by value
  const names = ['__proto__', 'constructor', 'hasOwnProperty', '10', '2', 'toString', 'valueOf', 'a b'];
  const lines = names.map((name, index) => `g ${name.split(' ')[0]}\nf ${(index % 2) + 1} ${(index % 2) + 2} 4\nusemtl m${index}\n`);
  const outcome = load({ 'm.obj': `v 0 0 0\nv 10 0 0\nv 0 10 0\nv 10 10 0\n${lines.join('')}` });
  assert.deepEqual(outcome.thrown, []);
  assert.deepEqual(Array.from(outcome.model.children, (shape) => shape.getName()), names.map((name) => name.split(' ')[0]));
});

test('the groups of a file that names the same group again, the default group and the sweethome3d_ groups', () => {
  const outcome = load({ 'm.obj': `${TRIANGLE}f 1 2 3\ng sweethome3d_x\nvn 0 0 1\nusemtl a\nf 1//1 2//1 3//1\ng other\nusemtl a\nf 1//1 2//1 3//1\no\nf 1 2 3\n` });
  assert.deepEqual(Array.from(outcome.model.children, (shape) => shape.getName()), ['default', 'sweethome3d_x', 'other']);
});

test('a model that breaks the loader tells its observer once and the loads after it still run (defect 747)', () => {
  // base ModelLoader.js:151-175: an exception in a timer callback left parserBusy true, so every later model on the loader waited for ever
  const page = modelPage();
  const good = archiveOfCase({ 'm.obj': `${TRIANGLE}f 1 2 3\n` });
  page.xhr.files.set('http://models.test/a.zip', good);
  page.xhr.files.set('http://models.test/b.zip', good);
  page.xhr.files.set('http://models.test/c.zip', good);
  const told = [];
  const loader = new page.OBJLoader();
  const observer = (name, throwing) => ({
    modelLoaded: () => { told.push(`${name} loaded`); if (throwing) { throw new Error('the observer failed'); } },
    modelError: (error) => told.push(`${name} error ${error.message}`),
    progression() {},
  });
  loader.load('http://models.test/a.zip', false, observer('a', true));
  loader.load('http://models.test/b.zip', false, observer('b', false));
  loader.load('http://models.test/c.zip', false, observer('c', false));
  const thrown = [];
  const run = (action) => { try { action(); } catch (e) { thrown.push(e.message); } };
  run(() => page.xhr.flush());
  while (page.timers.length > 0) {
    const [callback] = page.timers.shift();
    run(callback);
    run(() => page.xhr.flush());
  }
  // the observer's own failure reaches the timer (the browser reports it) but the loader goes on
  assert.deepEqual(thrown, ['the observer failed']);
  assert.deepEqual(told, ['a loaded', 'b loaded', 'c loaded']);
  assert.equal(loader.parserBusy, false);
});

test('an archive without entries, an entry the url names that is not there and an archive without an OBJ entry', () => {
  const empty = loadObj(modelPage(), archiveOf({}));
  assert.deepEqual([empty.calls, empty.error], [['modelError'], 'Empty file']);
  // the first entry is read when there is no .obj one: a text that has no triangle gives the empty scene
  const readme = load({ 'readme.txt': 'hello' });
  assert.equal(shapeCount(readme), 0);
  const page = modelPage();
  page.xhr.files.set('http://models.test/good.zip', archiveOfCase({ 'm.obj': `${TRIANGLE}f 1 2 3\n` }));
  const told = [];
  new page.OBJLoader().load('jar:http://models.test/good.zip!/missing.obj', { modelLoaded: () => told.push('loaded'), modelError: (error) => told.push(error.message), progression() {} });
  page.xhr.flush();
  assert.deepEqual(told, ['Missing entry missing.obj']);
});

test('an empty file, a missing material library and a missing texture give a scene (Java: the default material, no texture)', () => {
  assert.equal(shapeCount(load({ 'm.obj': '' })), 0);
  const noMtl = load({ 'm.obj': `mtllib absent.mtl\n${TRIANGLE}usemtl x\nf 1 2 3\n` });
  assert.equal(shapeCount(noMtl), 1);
  const noTexture = load({ 'm.obj': `mtllib m.mtl\n${TRIANGLE}usemtl a\nf 1 2 3\n`, 'm.mtl': 'newmtl a\nmap_Kd absent.png\n' });
  assert.match(noTexture.scene, /texture=none/);
});

test('an OBJ with its library and texture in a subfolder of the archive loads them from there, as the base did', () => {
  const outcome = loadObj(modelPage(), objCases().find(({ name }) => name === 'obj-subfolder').bytes);
  assert.deepEqual(outcome.thrown, []);
  assert.equal(shapeCount(outcome), 1);
  assert.doesNotMatch(outcome.scene, /texture=none/);
});

test('several libraries on an mtllib line are read, and a library whose name has spaces when none of the words is one (defect 751)', () => {
  // OBJLoader.java reads each word of the line as a library; base OBJLoader.js:1130-1145 looked for the whole text of the line as one file name
  const outcome = loadObj(modelPage(), objCases().find(({ name }) => name === 'obj-folder').bytes);
  assert.deepEqual(outcome.thrown, []);
  const textures = outcome.scene.split('\n').filter((line) => line.includes('appearance')).map((line) => line.match(/texture=(\S+)/)[1] === 'none');
  // "one" has its texture, from the folder; "two" (in the library with a space in its name, read only when no other name of the line is a library, as Java does) and "three"
  // (a texture that is not in the archive) both take the default material and share one shape
  assert.deepEqual(textures, [false, true]);
  const spaced = load({ 'm.obj': `mtllib my materials.mtl\n${TRIANGLE}usemtl a\nf 1 2 3\n`, 'my materials.mtl': 'newmtl a\nKd 0.1 0.2 0.3\n' });
  assert.match(spaced.scene, /diffuse=0\.1 0\.2 0\.3/);
  const two = load({ 'm.obj': `mtllib x.mtl m.mtl\n${TRIANGLE}usemtl a\nf 1 2 3\n`, 'm.mtl': 'newmtl a\nKd 0.1 0.2 0.3\n' });
  assert.match(two.scene, /diffuse=0\.1 0\.2 0\.3/);
});

test('a loader that fails before it tells its scene reports the error once and the queue goes on (defect 747)', () => {
  // base ModelLoader.js:151-175 had no guard around parseEntryScene: the error went to the timer and parserBusy stayed true (the DAE and 3DS loaders are still JavaScript)
  const page = modelPage();
  const bytes = archiveOfCase({ 'm.obj': `${TRIANGLE}f 1 2 3\n` });
  page.xhr.files.set('http://models.test/a.zip', bytes);
  page.xhr.files.set('http://models.test/b.zip', bytes);
  class Failing extends page.OBJLoader {
    parseEntryScene(content, name, zip, context, onmodelloaded, onprogression) {
      if (this.failures-- > 0) {
        throw new Error('cannot parse');
      }
      return super.parseEntryScene(content, name, zip, context, onmodelloaded, onprogression);
    }
  }
  const loader = new Failing();
  loader.failures = 1;
  const told = [];
  for (const name of ['a', 'b']) {
    loader.load(`http://models.test/${name}.zip`, false, { modelLoaded: () => told.push(`${name} loaded`), modelError: (error) => told.push(`${name} ${error.message}`), progression() {} });
  }
  page.xhr.flush();
  while (page.timers.length > 0) {
    page.timers.shift()[0]();
  }
  assert.deepEqual(told, ['a cannot parse', 'b loaded']);
  // an observer without modelError is not told of it
  loader.failures = 1;
  loader.load('http://models.test/a.zip', false, { modelLoaded: () => told.push('never'), progression() {} });
  page.xhr.flush();
  while (page.timers.length > 0) {
    page.timers.shift()[0]();
  }
  assert.deepEqual(told, ['a cannot parse', 'b loaded']);
  assert.equal(loader.parserBusy, false);
});

test('clear drops the models waiting to be parsed', () => {
  const page = modelPage();
  const bytes = archiveOfCase({ 'm.obj': `${TRIANGLE}f 1 2 3\n` });
  page.xhr.files.set('http://models.test/a.zip', bytes);
  page.xhr.files.set('http://models.test/b.zip', bytes);
  const told = [];
  const loader = new page.OBJLoader();
  for (const name of ['a', 'b']) {
    loader.load(`http://models.test/${name}.zip`, false, { modelLoaded: () => told.push(name), progression() {} });
  }
  page.xhr.flush();
  loader.clear();
  while (page.timers.length > 0) {
    page.timers.shift()[0]();
  }
  // a is being parsed, b was waiting
  assert.deepEqual(told, ['a']);
});

test('the synchronous parse of a content gives the scene, or the empty scene when the content is wrong', () => {
  const page = modelPage();
  const loader = new page.OBJLoader();
  const parse = (content) => loader.parseEntryScene(content, 'm.obj', null, { appearances: new Map() }, null, () => {});
  assert.equal(parse(`${TRIANGLE}f 1 2 3\n`).children.length, 1);
  assert.equal(parse(`${TRIANGLE}f 1 2 9\n`).children.length, 0);
});

test('a line ending with a back slash goes on with the next one', () => {
  const outcome = load({ 'm.obj': `${TRIANGLE}f 1 \\\n2 \\\r\n3\n` });
  assert.equal(shapeCount(outcome), 1);
});

test('textures: two materials with the same image share it, a name with spaces is found whole, a name that cannot be decoded gives no texture', () => {
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
  const outcome = loadObj(modelPage(), archiveOfCase({
    'm.obj': `mtllib m.mtl\n${TRIANGLE}v 10 10 0\nusemtl a\nf 1 2 3\nusemtl b\nf 3 2 1\nusemtl c\nf 1 3 2\nusemtl d\nf 2 1 3\nusemtl e\nf 1 2 3 4\nusemtl f\nf 4 3 2 1\n`,
    'm.mtl': 'newmtl a\nKd 1 0 0\nmap_Kd my tex.png\nnewmtl b\nKd 0 1 0\nmap_Kd my tex.png\nnewmtl c\nKd 0 0 1\nmap_Kd bad%zz.png\nnewmtl d\nKd 1 1 0\nmap_Kd a%2Eb.png\nnewmtl e\nKd 0 1 1\nmap_Kd photo.jpg\nnewmtl f\nKd 1 0 1\nmap_Kd pic.BMP\n',
    'my tex.png': png,
    'bad%zz.png': png,
    'a%2Eb.png': png,
    'photo.jpg': Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0]),
    'pic.BMP': Buffer.from('BM...'),
  }));
  assert.deepEqual(outcome.thrown, []);
  const images = Array.from(outcome.model.children, (shape) => shape.getAppearance().getTextureImage());
  assert.equal(images[0], images[1]);
  assert.notEqual(images[0], null);
  // "bad%zz.png" cannot be decoded, "a%2Eb.png" is looked for as "a.b.png": there is no such entry
  assert.deepEqual([images[2], images[3]], [null, null]);
  // the type of the image is read from its bytes (JPEG, PNG) or from the extension
  assert.deepEqual([1, 4, 5].map((index) => images[index].src.split(';')[0]), ['data:image/png', 'data:image/jpeg', 'data:image/bmp']);
});
