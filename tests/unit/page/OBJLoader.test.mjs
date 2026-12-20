// The OBJ loader, as strict TypeScript in the view project (page-code wave, plan 5, Task 3, rulings P5-T3-n of docs/REFACTOR.md; defects 744-752 and 796-800 of docs/FORK.md).
//
// The oracle is the Java OBJLoader of bb90e71 on Java3D 1.6.2 (tests/unit/fixtures/page/models/obj-java-output.txt holds the program and its scenes for the corpus' OBJ models and for
// tests/unit/support/obj-cases.mjs; obj-java-catalogue.txt the digest of the same scene for each of the 93 models of the default catalogue). The page's scene must have the same triangles
// and segments, with the same positions, appearance colours, shininess, transparency and texture presence: the normals are left out, because the page's GeometryInfo3D and Java3D's
// NormalGenerator differ there (carry item 99). The asynchronous API (the queue, the observer) is the base's: tested on the page's stubs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CORPUS_DIR, corpusFolders, archiveOf, catalogueModels, modelPage } from '../support/model-corpus.mjs';
import { CATALOGUE_SHARDS } from '../support/catalogue-shards.mjs';
import { parseDump, sameAppearance } from '../support/scene-dump.mjs';
import { appearancesOf, loadObj, objCases, archiveOfCase, positionDigest, shapeKeys } from '../support/obj-cases.mjs';

const FIXTURES = path.join(CORPUS_DIR);
const JAVA = parseDump(fs.readFileSync(path.join(FIXTURES, 'obj-java-output.txt'), 'utf8'));
// the cases Java refuses and the page loads, by the owner's decision (P5-T5b-1, -7), pinned by their own tests below; the other three obj-index-* cases hold one face with a bad vertex index each, so the page's scene is empty as Java's refusal
const OWNER_RULED = ['obj-bad-numbers', 'obj-index-texture', 'obj-index-normal'];
const TRIANGLE = 'v 0 0 0\nv 10 0 0\nv 0 10 0\n';
const SQUARE = 'v 0 0 0\nv 10 0 0\nv 10 10 0\nv 0 10 0\n';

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
    } else if (OWNER_RULED.includes(name)) {
      assert.equal(java.some((line) => line.trim().startsWith('!')), true, name);
    } else if (java.some((line) => line.trim().startsWith('!'))) {
      // Java's loader throws (ArrayIndexOutOfBoundsException for an index; IncorrectFormatException for a number, which the page reads as 0: obj-bad-numbers loads, its bad faces dropped, P5-T5b-1): the page's gives the empty scene, which is what ModelManager turns into "Unsupported 3D format"
      assert.equal(shapeCount(outcome), 0, name);
    } else {
      const page = outcome.scene.split('\n');
      assert.deepEqual(shapeKeys(page), shapeKeys(java), name);
      compared++;
    }
  }
  assert.ok(compared >= 10, `${compared} scenes compared`);
});

// The 93 catalogue models are compared with Java's by OBJLoaderCatalogue0..3.test.mjs, a quarter each (tests/unit/support/catalogue-shards.mjs), so that the suites run on several cores
test('the catalogue: 93 models, 93 digests of Java\'s, and every shard file that compares a quarter of them is there', () => {
  const expected = fs.readFileSync(path.join(FIXTURES, 'obj-java-catalogue.txt'), 'utf8').split('\n').filter((line) => line !== '' && !line.startsWith('#'));
  assert.equal(catalogueModels().length, 93);
  assert.equal(expected.length, 93);
  for (let part = 0; part < CATALOGUE_SHARDS; part++) {
    const file = path.join(path.dirname(fileURLToPath(import.meta.url)), `OBJLoaderCatalogue${part}.test.mjs`);
    assert.match(fs.readFileSync(file, 'utf8'), new RegExp(`registerObjDigestShard\\(${part}\\);`), file);
  }
});

test('the halo transparency of a material is ignored as Java ignores it, a plain one counts (defect 750)', () => {
  // OBJLoader.java:1727-1735: `d -halo <v>` reads the number and does nothing with it; base OBJLoader.js:1476 made it the transparency
  const transparency = (line) => load({ 'm.obj': `mtllib m.mtl\n${TRIANGLE}usemtl a\nf 1 2 3\n`, 'm.mtl': `newmtl a\n${line}\n` }).scene.match(/transparency=(\S+)/)[1];
  assert.equal(transparency('d -halo 0.25'), '-');
  assert.equal(transparency('d 0.25'), '0.75');
  assert.equal(shapeCount(load({ 'm.obj': `mtllib m.mtl\n${TRIANGLE}usemtl a\nf 1 2 3\n`, 'm.mtl': 'newmtl a\nd -halo x\n' })), 1);
});

test('the illumination: a material with illum 0 or 1 has no specular colour and a shininess of 1, whatever the order of its lines (defect 749)', () => {
  // OBJLoader.java:1748-1759 (bb90e71) sets no specular colour and a shininess of 1 when the illumination is below 2, and Ks (:1687-1698) and Ns (:1700-1711) do the same after it;
  // base OBJLoader.js:1470-1478 kept them as written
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

test('a number with nothing to read, or missing, reads as 0 and the rest of the model loads, where Java refuses the file (owner-ruled, P5-T5b-1, defects 744 and 796)', () => {
  // Java: Float.parseFloat throws, OBJLoader.java turns it into IncorrectFormatException (obj-bad-numbers of obj-java-output.txt: "Found abc instead of a number at line 3"); base OBJLoader.js:1441 (parseNumber) parsed with parseFloat
  // (a NaN or the digits before the letters). The owner's rule: a model with a few broken bits loads the rest, and an unreadable number is 0, as Java's loader does for a COLLADA array (defect 770)
  const positionOf = (line) => load({ 'm.obj': `${TRIANGLE}${line}\nvn 0 0 1\nf 1//1 2//1 3//1\n` });
  for (const line of ['v 10 abc 0', 'v 10 5', 'v 1e 0 0', 'v 1 2 3x', 'v nan 0 0', 'v -nan(ind) 0 0', 'v 1.#QNAN0 0 0', 'v', 'vn 0 0 x', 'vt 0 x']) {
    const outcome = positionOf(line);
    assert.deepEqual(outcome.thrown, [], line);
    assert.equal(outcome.calls.join(), 'modelLoaded', line);
    assert.ok(shapeCount(outcome) > 0, line);
    assert.doesNotMatch(outcome.scene, /NaN/, line);
  }
  // the unreadable number is 0 where it stands: the fourth vertex (10 abc 0) is (10, 0, 0), the triangle 1 2 4 is read with it
  const abc = load({ 'm.obj': `${TRIANGLE}v 10 abc 0\nf 1 2 4\n` });
  const zero = load({ 'm.obj': `${TRIANGLE}v 10 0 0\nf 1 2 4\n` });
  assert.equal(shapeCount(abc), 1);
  assert.deepEqual(shapeKeys(abc.scene.split('\n')), shapeKeys(zero.scene.split('\n')));
  // NaN and the infinities, which Java's parseFloat reads, are not usable either: 0 as well
  for (const bad of ['NaN', 'Infinity', '-Infinity']) {
    const read = load({ 'm.obj': `${TRIANGLE}v 10 ${bad} 0\nf 1 2 4\n` });
    assert.deepEqual(shapeKeys(read.scene.split('\n')), shapeKeys(zero.scene.split('\n')), bad);
    assert.doesNotMatch(read.scene, /NaN|Infinity/, bad);
  }
  // a missing coordinate is 0 too
  const missing = load({ 'm.obj': `${TRIANGLE}v 10 5\nf 1 2 4\n` });
  const five = load({ 'm.obj': `${TRIANGLE}v 10 5 0\nf 1 2 4\n` });
  assert.deepEqual(shapeKeys(missing.scene.split('\n')), shapeKeys(five.scene.split('\n')));
  // a comma between digits, the only one of its text, is a decimal comma (defect 842: 796's first form read 0, so nothing was visible of a file written with decimal commas, and the base read the 10 of 10,5)
  const pointOf = (text) => load({ 'm.obj': `v 0 0 0\nv 100 0 0\nv 0 ${text} 0\nf 1 2 3\n` }).scene;
  for (const [text, number] of [['10,5', '10.5'], ['-0,25', '-0.25'], ['1,5e1', '15'], ['10,5x', '10.5'],
    // otherwise what stands in front of the first bad character counts, as at the base
    ['3x', '3'], ['1.#QNAN0', '1'], ['2e', '2'], ['1,000,5', '1'], ['12,', '12'], ['4,x', '4'], ['7.5.2', '7.5'], ['1.5,2.5', '1.5']]) {
    assert.equal(pointOf(text), pointOf(number), text);
  }
  for (const text of [',5', 'abc', 'x3', '-', 'NaNx', 'Infinityx', '1e400']) {
    assert.equal(pointOf(text), pointOf('0'), text);
  }
  // a number as Java reads it keeps its exact parse: exponent, sign, a trailing f or d, hexadecimal float
  const good = load({ 'm.obj': 'v 0 0 0\nv 1E1 0 0\nv 0 +1.0e1f 0\nf 1 2 3\n' });
  assert.equal(shapeCount(good), 1);
  assert.match(good.scene, /10\.0 0\.0 0\.0/);
  // the corpus' obj-bad-numbers loads now (it was refused, as Java refuses it): the `abc` is 0, its faces "f 1 2 x" and "f 1 2 9" are dropped (defect 799) and "f 1 3 4" is the triangle it builds
  const corpus = corpusFolders().find(({ name }) => name === 'obj-bad-numbers');
  const badNumbers = loadObj(modelPage(), archiveOf(corpus.files));
  assert.equal(shapeCount(badNumbers), 1);
  assert.match(badNumbers.scene, /triangles 1\n\s+0\.0 0\.0 0\.0 \|[^\n]*;; 0\.0 10\.0 0\.0 \|[^\n]*;; 10\.0 10\.0 0\.0 \|/);
  assert.ok(JAVA.get('obj-bad-numbers').some((line) => line.includes('Found abc instead of a number')));
});

test('a material line whose number cannot be read is ignored, and the material keeps that property\'s default: the library and the model load (owner-ruled, P5-T5b-1, defects 744 and 796)', () => {
  const sceneOf = (mtl) => {
    const outcome = load({ 'm.obj': `mtllib m.mtl\n${TRIANGLE}usemtl a\nf 1 2 3\n`, 'm.mtl': mtl });
    assert.equal(shapeCount(outcome), 1, mtl);
    assert.doesNotMatch(outcome.scene, /NaN/, mtl);
    return outcome.scene;
  };
  // an unreadable or missing `Kd` keeps the default colour (none is set), an earlier good line is kept
  assert.match(sceneOf('newmtl a\nKd 0.5 abc 0.1\n'), /material=- /);
  assert.match(sceneOf('newmtl a\nKd 1 1\n'), /material=- /);
  assert.match(sceneOf('newmtl a\nKd 0.2 0.3 0.4\nKd 0.5 abc 0.1\n'), /diffuse=0\.2 0\.3 0\.4 /);
  assert.match(sceneOf('newmtl a\nKa 1 x 1\n'), /material=- /);
  assert.match(sceneOf('newmtl a\nKs 1 1 q\n'), /material=- /);
  assert.match(sceneOf('newmtl a\nKs 0.6 0.6 0.6\nNs x\n'), /specular=0\.6 0\.6 0\.6 shininess=-/);
  // a decimal comma, and what stands in front of a bad character, are read as in a vertex (defect 842)
  assert.match(sceneOf('newmtl a\nKd 0,2 0,3 0.4x\nd 0,25\n'), /diffuse=0\.2 0\.3 0\.4 .*transparency=0\.75 /);
  // an unreadable `d`, a bare `d` and `d -halo` leave the material opaque
  for (const line of ['d q', 'd', 'd -halo 0.5', 'd -halo x']) {
    assert.match(sceneOf(`newmtl a\n${line}\n`), /transparency=- /, line);
  }
  assert.match(sceneOf('newmtl a\nd 0.25\nd q\n'), /transparency=0\.75 /);
  // NaN and the infinities Java reads are not usable numbers either: the line is ignored
  for (const line of ['Kd NaN 0 0', 'Kd 0 Infinity 0', 'Ks -Infinity 0 0', 'Ka 1 1 NaN']) {
    assert.match(sceneOf(`newmtl a\n${line}\n`), /material=- /, line);
  }
  assert.match(sceneOf('newmtl a\nd NaN\n'), /transparency=- /);
  assert.match(sceneOf('newmtl a\nNs Infinity\n'), /material=- /);
  // Tr and Ni are not read, whatever their numbers
  assert.match(sceneOf('newmtl a\nTr q\nNi\n'), /transparency=- /);
  // the library is kept when a line is bad: the lines and the materials after it are read
  assert.match(sceneOf('newmtl b\nKd 0.2 0.2 0.2\nNs x\nnewmtl a\nKd 0.5 0.5 0.5\nKd 0.4 q 0.4\nd 0.5\n'), /diffuse=0\.5 0\.5 0\.5 .*transparency=0\.5 /);
});

test('a line or a face with a vertex index that is unreadable, zero or past what the file has is dropped and the rest of the model loads, where Java refuses the file (owner-ruled, P5-T5b-7, defects 745 and 799)', () => {
  // Java3D's arrays throw ArrayIndexOutOfBoundsException for each (the obj-index-* cases of obj-java-output.txt); base OBJLoader.js:1320-1368 pushed `parseInteger(...) - 1` unchecked, `vertices [index]` was undefined and the
  // triangulator threw a TypeError inside the timer, so the observer was never told and the loader's queue stayed busy (the hang of defect 745, fixed). Defect 799: the bad face is dropped, the good ones are built
  for (const face of ['f 1 2 9', 'f 0 1 2', 'f 1 2 x', 'f 1 2 3.5', 'f 1/1/1 2/1/1 9/1/1', 'l 1 7', 'l 1 x', 'l 1/1 7/1']) {
    const outcome = load({ 'm.obj': `${TRIANGLE}vt 0 0\nvn 0 0 1\n${face}\nf 1 2 3\n` });
    assert.deepEqual(outcome.thrown, [], face);
    assert.equal(outcome.calls.join(), 'modelLoaded', face);
    assert.equal(shapeCount(outcome), 1, face);
    assert.match(outcome.scene, /triangles 1\n/, face);
  }
  // 0 is no index, even when a vertex is written after the face (Java counts it back to that vertex)
  assert.equal(shapeCount(load({ 'm.obj': `${TRIANGLE}f 0 1 2\nv 5 5 5\n` })), 0);
  assert.equal(shapeCount(load({ 'm.obj': `${TRIANGLE}f 1 2 3\nf 0 1 2\nv 5 5 5\n` })), 1);
  // a model left with nothing to build is the empty scene (no shape)
  for (const face of ['f 1 2 9', 'f 1 2 x', 'l 1 7']) {
    const outcome = load({ 'm.obj': `${TRIANGLE}vt 0 0\nvn 0 0 1\n${face}\n` });
    assert.equal(outcome.calls.join(), 'modelLoaded', face);
    assert.equal(shapeCount(outcome), 0, face);
  }
  // the dropped face does not move the others: a bad face between two good ones gives the shapes of the file without it
  const mixed = load({ 'm.obj': `${TRIANGLE}v 10 10 0\nf 1 2 3\nf 1 2 9\nf 2 4 3\n` });
  const clean = load({ 'm.obj': `${TRIANGLE}v 10 10 0\nf 1 2 3\nf 2 4 3\n` });
  assert.deepEqual(shapeKeys(mixed.scene.split('\n')), shapeKeys(clean.scene.split('\n')));
});

test('faces that cite texture coordinates or normals the file does not have are drawn without them, or with generated normals, as if they did not cite them (owner-ruled, P5-T5b-7, defect 799)', () => {
  // the first form of 799 dropped them all, so a file without a `vt` or a `vn` line was refused, where the base drew it (measured: 6 corners in the three cases, at the base and here)
  const VT = 'vt 0 0\nvt 1 0\nvt 1 1\nvt 0 1\n';
  const VN = 'vn 0 0 1\n';
  const square = (head, corner) => load({ 'm.obj': `${SQUARE}${head}f ${corner(1)} ${corner(2)} ${corner(3)}\nf ${corner(1)} ${corner(3)} ${corner(4)}\n` });
  const cited = (index) => `${index}/${index}/1`;
  for (const [kind, head, corner] of [['no vt line', VN, (index) => `${index}//1`], ['no vn line', VT, (index) => `${index}/${index}`], ['neither', '', (index) => `${index}`]]) {
    const outcome = square(head, cited);
    assert.deepEqual(outcome.thrown, [], kind);
    assert.equal(outcome.calls.join(), 'modelLoaded', kind);
    assert.match(outcome.scene, /triangles 2\n/, kind);
    assert.doesNotMatch(outcome.scene, /\?/, kind);
    assert.equal(outcome.scene, square(head, corner).scene, kind);
  }
});

test('a face or a line whose only bad index is a texture or a normal one keeps its shape without that attribute (owner-ruled, P5-T5b-7, defect 799)', () => {
  const HEAD = `${SQUARE}vt 0 0\nvt 1 0\nvt 1 1\nvn 0 0 1\n`;
  const good = 'f 1/1/1 2/2/1 3/3/1\n';
  // each bad face or line, and the same one written without what it cites wrongly
  for (const [bad, without] of [['f 1/1/1 3/3/1 4/4/1', 'f 1//1 3//1 4//1'], ['f 1/x/1 3/3/1 4/1/1', 'f 1//1 3//1 4//1'], ['f 1/1/1 3/3/1 4/1/2', 'f 1/1 3/3 4/1'], ['f 1/1/1 3/3/y 4/1/1', 'f 1/1 3/3 4/1'],
    ['f 1/1/1 3/3/0 4/9/1', 'f 1 3 4'], ['l 1/1 3/4', 'l 1 3']]) {
    for (const others of ['', good]) {
      const outcome = load({ 'm.obj': `${HEAD}${others}${bad}\n` });
      assert.deepEqual(outcome.thrown, [], bad);
      assert.equal(outcome.calls.join(), 'modelLoaded', bad);
      assert.doesNotMatch(outcome.scene, /\?/, bad);
      assert.equal(shapeCount(outcome), others === '' ? 1 : 2, bad);
      assert.equal(outcome.scene, load({ 'm.obj': `${HEAD}${others}${without}\n` }).scene, bad);
    }
  }
});

test('an illumination model that is not an integer, or is missing its number, is ignored and the material keeps its other lines (owner-ruled, P5-T5b-8, defect 800)', () => {
  // OBJLoader.java:1748-1759 parses it with Integer.parseInt and refuses the model; base OBJLoader.js gave the whole model the default materials
  const sceneOf = (mtl) => {
    const outcome = load({ 'm.obj': `mtllib m.mtl\n${TRIANGLE}usemtl a\nf 1 2 3\n`, 'm.mtl': mtl });
    assert.equal(shapeCount(outcome), 1, mtl);
    return outcome.scene;
  };
  const kept = /diffuse=0\.5 0\.5 0\.1 emissive=.* specular=0\.6 0\.6 0\.6 shininess=50\.0/;
  for (const line of ['illum 1.5', 'illum', 'illum x', 'illum 99999999999']) {
    assert.match(sceneOf(`newmtl a\nKd 0.5 0.5 0.1\nKs 0.6 0.6 0.6\nNs 50\n${line}\n`), kept, line);
  }
  // the lines after it are read too, and an integer one still counts
  assert.match(sceneOf('newmtl a\nillum q\nKd 0.5 0.5 0.1\nKs 0.6 0.6 0.6\nNs 50\n'), kept);
  assert.match(sceneOf('newmtl a\nKd 0.5 0.5 0.1\nKs 0.6 0.6 0.6\nNs 50\nillum 1\n'), /specular=0\.0 0\.0 0\.0 shininess=1\.0/);
});

test('a relative index counts back from the last vertex, texture coordinate or normal read so far (defect 746)', () => {
  // OBJLoader.java:1345-1356 and :1396-1419 add the number of the elements read to a negative index; base OBJLoader.js:1320-1368 did not (`-3 - 1`), and the corpus' obj-negative-indices made its triangulator throw (the base hung)
  const outcome = load({ 'm.obj': 'v 0 0 0\nv 10 0 0\nv 10 10 0\nv 0 10 0\nvt 0 0\nvt 1 1\nvn 0 0 1\nf -4/-2/-1 -3/-1/-1 -2/-1/-1\nf -1 -2 -3\n' });
  assert.deepEqual(outcome.thrown, []);
  assert.equal(shapeCount(outcome), 2);
  const rel = load({ 'm.obj': 'v 0 0 0\nv 10 0 0\nv 10 10 0\nf -3 -2 -1\n' });
  const abs = load({ 'm.obj': 'v 0 0 0\nv 10 0 0\nv 10 10 0\nf 1 2 3\n' });
  assert.deepEqual(shapeKeys(rel.scene.split('\n')), shapeKeys(abs.scene.split('\n')));
  // a relative index past the start is out of range
  assert.equal(shapeCount(load({ 'm.obj': 'v 0 0 0\nv 10 0 0\nv 10 10 0\nf -4 -2 -1\n' })), 0);
});

test('a group named as a property of Object, or by a number, is a group like another and groups keep the order of their first line (defect 748)', () => {
  // OBJLoader.java keeps its groups in a LinkedHashMap; base OBJLoader.js:1278-1287 (and :955-971) kept them in an object: "__proto__" is not a key of it, "toString" and "constructor"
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
  // base ModelLoader.js:170-182: an observer that throws in modelLoaded left parserBusy true, so every later model on the loader waited for ever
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
  // OBJLoader.java reads each word of the line as a library; base OBJLoader.js:1131-1133 looked for the whole text of the line as one file name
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
  // base ModelLoader.js:170-182 had no guard around parseEntryScene: the error went to the timer and parserBusy stayed true (the DAE and 3DS loaders are still JavaScript)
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

test('whatever else fails while a model is read or built gives the empty scene, never a hang: an observer of the progression that throws, a material entry that cannot be read (P5-T5b)', () => {
  // the loader's own failures are gone (a bad number, index or illum no longer throws), what is left is what its callers and the zip can throw: the catches that keep the queue from stalling
  const page = modelPage();
  const loader = new page.OBJLoader();
  const throwing = (step) => {
    let thrown = false;
    return (current) => {
      if (current === step && !thrown) {
        thrown = true;
        throw new Error('the observer refuses');
      }
    };
  };
  const context = () => ({ appearances: new Map() });
  const content = `${TRIANGLE}f 1 2 3\n`;
  const runTimers = () => {
    while (page.timers.length > 0) {
      page.timers.shift()[0]();
    }
  };
  assert.equal(loader.parseEntryScene(content, 'm.obj', null, context(), null, throwing(page.ModelLoader.PARSING_MODEL)).children.length, 0);
  for (const step of [page.ModelLoader.PARSING_MODEL, page.ModelLoader.BUILDING_MODEL]) {
    const scenes = [];
    loader.parseEntryScene(content, 'm.obj', null, context(), (scene) => scenes.push(scene), throwing(step));
    runTimers();
    assert.equal(scenes.length, 1, `step ${step}`);
    assert.equal(scenes[0].children.length, 0, `step ${step}`);
  }
  const unreadable = { entry: () => ({ binary: () => { throw new Error('a corrupt entry'); } }) };
  const withLibrary = context();
  loader.parseDependencies('mtllib m.mtl\n', 'm.obj', unreadable, withLibrary);
  assert.equal(withLibrary.appearances.size, 0);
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

test('a material named as a property of Object is a material like another: usemtl of an unknown one takes the default, newmtl of one defines it (defect 752)', () => {
  // base OBJLoader.js:1102 (`appearances [material]`), :1119 and :1464 (`appearances [name] = ...`), :1272-1274 (`materialGroupsWithNormals [face.material]`): the tables were objects,
  // so `usemtl toString` gave Object.prototype.toString as the appearance (clone() threw in the timer: the load hung) and `newmtl __proto__` set the table's prototype
  for (const name of ['toString', 'constructor', '__proto__', 'hasOwnProperty']) {
    const unknown = load({ 'm.obj': `${TRIANGLE}vn 0 0 1\nusemtl ${name}\nf 1//1 2//1 3//1\n` });
    assert.deepEqual(unknown.thrown, [], name);
    assert.equal(shapeCount(unknown), 1, name);
    assert.match(unknown.scene, /diffuse=0\.7102 0\.702 0\.6531/, name);
    const defined = load({ 'm.obj': `mtllib m.mtl\n${TRIANGLE}usemtl ${name}\nf 1 2 3\n`, 'm.mtl': `newmtl ${name}\nKd 0.1 0.2 0.3\n` });
    assert.match(defined.scene, /diffuse=0\.1 0\.2 0\.3/, name);
  }
});

test('a line ending with a back slash is read as the base read it: only an untrimmed back slash joins the next line, which is appended as it is (kept, P5-T3-9)', () => {
  // Java's loader has no continuation (OBJLoader.java reads the `\` as a token and refuses the file); the base's rule (OBJLoader.js:1220-1240) is kept as it was
  assert.equal(shapeCount(load({ 'm.obj': `${TRIANGLE}f 1 \\\n2 3\n` })), 1);
  assert.equal(shapeCount(load({ 'm.obj': `${TRIANGLE}f 1 \\\r\n2 3\r\n` })), 1);
  // a space after the back slash: the line does not end with it, the `\` is a token that is not an index
  assert.equal(shapeCount(load({ 'm.obj': `${TRIANGLE}f 1 \\ \n2 3\n` })), 0);
  // the next line is searched from its second character: a blank one after the back slash joins the line after it
  assert.equal(shapeCount(load({ 'm.obj': `${TRIANGLE}f 1 2 \\\n\n3\n` })), 1);
});

test('load reads its synchronous flag as the base did: an observer in the third place makes the second one a flag by its truthiness (kept, P5-T3-10)', () => {
  const page = modelPage();
  page.xhr.files.set('http://models.test/a.zip', archiveOfCase({ 'm.obj': `${TRIANGLE}f 1 2 3\n` }));
  for (const flag of [undefined, null, 0, '']) {
    const told = [];
    new page.OBJLoader().load('http://models.test/a.zip', flag, { modelLoaded: () => told.push('loaded'), modelError: (e) => told.push(e.message), progression() {} });
    page.xhr.flush();
    while (page.timers.length > 0) {
      page.timers.shift()[0]();
    }
    assert.deepEqual(told, ['loaded'], String(flag));
  }
});

test('a missing entry of a jar: url is told to its own observer at once, whatever the loader is parsing (defect 747)', () => {
  // base ModelLoader.js:150: a null entry waited in the queue and `parsedEntry.modelEntry.name` threw a TypeError in the timer of the model parsed before it: its observer was never told
  const page = modelPage();
  page.xhr.files.set('http://models.test/a.zip', archiveOfCase({ 'm.obj': `${TRIANGLE}f 1 2 3\n` }));
  const told = [];
  const loader = new page.OBJLoader();
  loader.load('http://models.test/a.zip', false, { modelLoaded: () => told.push('a loaded'), modelError: (e) => told.push(`a ${e.message}`), progression() {} });
  loader.load('jar:http://models.test/a.zip!/missing.obj', false, { modelLoaded: () => told.push('b loaded'), modelError: (e) => told.push(`b ${e.message}`), progression() {} });
  const thrown = [];
  const run = (action) => { try { action(); } catch (e) { thrown.push(e.message); } };
  run(() => page.xhr.flush());
  while (page.timers.length > 0) {
    run(page.timers.shift()[0]);
    run(() => page.xhr.flush());
  }
  assert.deepEqual(thrown, []);
  assert.deepEqual(told, ['b Missing entry missing.obj', 'a loaded']);
});

test('an observer whose modelError throws does not stop the queue, and one told its scene by a loader that tells it at once is not told an error (defect 747)', () => {
  const page = modelPage();
  const bytes = archiveOfCase({ 'm.obj': `${TRIANGLE}f 1 2 3\n` });
  for (const name of ['a', 'b']) {
    page.xhr.files.set(`http://models.test/${name}.zip`, bytes);
  }
  const drain = (thrown) => {
    page.xhr.flush();
    while (page.timers.length > 0) {
      try {
        page.timers.shift()[0]();
      } catch (e) {
        thrown.push(e.message);
      }
    }
  };
  class Odd extends page.OBJLoader {
    parseEntryScene(content, name, zip, context, onmodelloaded, onprogression) {
      if (onmodelloaded === null) {
        return super.parseEntryScene(content, name, zip, context, onmodelloaded, onprogression);
      }
      if (this.mode === 'fail') {
        throw new Error('cannot parse');
      }
      // a loader that tells its scene before it returns
      onmodelloaded(new page.Group3D());
      return undefined;
    }
  }
  const loader = new Odd();
  const told = [];
  const thrown = [];
  loader.mode = 'fail';
  loader.load('http://models.test/a.zip', false, { modelLoaded: () => told.push('a loaded'), modelError: () => { told.push('a error'); throw new Error('observer a'); }, progression() {} });
  loader.load('http://models.test/b.zip', false, { modelLoaded: () => told.push('b loaded'), modelError: () => told.push('b error'), progression() {} });
  loader.mode = 'fail';
  drain(thrown);
  assert.deepEqual(thrown, ['observer a']);
  // b was waiting: the queue went on, b failed in its turn and was told once
  assert.deepEqual(told, ['a error', 'b error']);
  assert.equal(loader.parserBusy, false);
  // the scene told at once and an observer that throws: the error is the observer's own, nobody is told a second time
  loader.mode = 'at once';
  told.length = 0;
  thrown.length = 0;
  loader.load('http://models.test/a.zip', false, { modelLoaded: () => { told.push('a loaded'); throw new Error('observer again'); }, modelError: () => told.push('a error'), progression() {} });
  drain(thrown);
  assert.deepEqual([told, thrown], [['a loaded'], ['observer again']]);
  assert.equal(loader.parserBusy, false);
});

test('the model of an archive is the entry with the extension of the loader, in any case of letters, wherever it is in the archive', () => {
  const outcome = load({ 'a-readme.txt': 'no model', 'MODEL.OBJ': `${TRIANGLE}f 1 2 3\n` });
  assert.deepEqual(outcome.thrown, []);
  assert.equal(shapeCount(outcome), 1);
});

test('the image of a texture says whether it is transparent: the canvas sorts and draws its shapes after the others', () => {
  // PNG files of one pixel: RGB (colour type 2), RGB with alpha (6), and a palette (3) with transparent colours (a tRNS chunk)
  const png = (...chunks) => Buffer.concat([Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]), ...chunks.map(([type, data]) => {
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    return Buffer.concat([length, Buffer.from(type), Buffer.from(data), Buffer.alloc(4)]);
  }), Buffer.alloc(12)]);
  const header = (type) => ['IHDR', [0, 0, 0, 1, 0, 0, 0, 1, 8, type, 0, 0, 0]];
  for (const [name, image, transparent] of [['opaque', png(header(2), ['IDAT', [0]]), false], ['alpha', png(header(6), ['IDAT', [0]]), true],
    ['palette', png(header(3), ['PLTE', [0, 0, 0]], ['tRNS', [0]], ['IDAT', [0]]), true]]) {
    const outcome = loadObj(modelPage(), archiveOfCase({
      'm.obj': `mtllib m.mtl\n${TRIANGLE}usemtl a\nf 1 2 3\n`, 'm.mtl': 'newmtl a\nmap_Kd tex.png\n', 'tex.png': image,
    }));
    assert.equal(outcome.model.children[0].getAppearance().getTextureImage().transparent, transparent, name);
  }
});
