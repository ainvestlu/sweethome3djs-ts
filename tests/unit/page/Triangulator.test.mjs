// Triangulator (sh3djs/src/Triangulator.js, upstream's JavaScript port of Java3D's com.sun.j3d.utils.geometry.Triangulator), checked against Java3D 1.6.2
// (page-code wave, plan 3c, Task 3, rulings P3c-C to P3c-E and P3c-T3-n of docs/REFACTOR.md), on the JavaScript as it was before the conversion.
//
// The oracle is Java3D 1.6.2's Triangulator run through GeometryInfo (POLYGON_ARRAY, strip counts, no contour counts, as GeometryInfo3D calls ours,
// scene3d.js), printed once by the program in the "#" lines of tests/unit/fixtures/page/triangulator/java-output.txt (OpenJDK 21, the jars named there by file
// name and sha256; no gate needs a JDK) and committed. Where Java3D's bytecode explains a value it is cited as `j3dutils.jar <class>.<method>`
// (J3U:Triangulator.triangulate: GeometryInfo.indexify() then the strips, `new Triangulator()` reads no contour counts, so no face has a hole and Bridge
// is never run; J3U:Basic.det2D, lengthL2, dotProduct, vectorProduct, divScalar and J3U:Numerics.baseLength, sideLength: float arithmetic; J3U:Project.projectPoints:
// javax.vecmath.Matrix4f.transform, float arithmetic; J3U:Simple.simpleFace: the messages on System.out).
//
// The corpus (tests/unit/support/triangulator-corpus.mjs, shared with the Java program): 57 hand cases, 1 570 real ones (the polygons GeometryInfo3D handed the
// Triangulator, captured in Chromium from the dev page: the e2e fixture home and the 100 pieces of the default catalogue (OBJ models), more rooms, walls with
// arcs, slopes, doors and windows, the five catalogue doors and windows with a curved cut-out in walls (Wall3D.js: createGeometriesSurroundingDoorOrWindow), and polylines), and 6 000 random ones from a seeded generator (the inputs of those are not committed).
// Each case is compared with Java3D's indices (and, for the cases that have them, the texture and normal indices). Every case runs under a time limit
// (triangulator-run.mjs: vm's `timeout`); no case reaches it.
//
// Divergences: where today's JavaScript differs from Java3D the test asserts the JavaScript's value, with Java3D's in java-output.txt under the same id, both
// listed in js-divergences.txt (id, cause, the JavaScript's value), the one table of this test; Task 4 turns each cause into a numbered defect and empties it.
// The causes (each checked by making that one change in a scratch copy of the JavaScript, after which the cases listed under it agree with Java3D): geometry-info
// (6 hand cases: Java3D's GeometryInfo refuses the input before the triangulator runs, GeometryInfo3D checks nothing: not the Triangulator's own behaviour),
// float-arithmetic (69: Java3D works in float, javax.vecmath's Tuple3f and Point2f, where the JavaScript works in double or with gl-matrix's single rounding:
// the plane's normal, the projection, the 2D determinants, lengths and dot products, the midpoint of a split). A third cause, 14 cases where the JavaScript
// read `this.ZERO`, which does not exist, was defect 645 (fixed; its cases are asserted as Java3D's below).
import test from 'node:test';
import assert from 'node:assert/strict';
import { allCases, digest, floatsCrc, RANDOM_COUNT, readDivergences, readJavaOutput } from '../support/triangulator-corpus.mjs';
import vm from 'node:vm';
import { makeRunner, printResult } from '../support/triangulator-run.mjs';

const CAUSES = ['geometry-info', 'float-arithmetic'];
const answers = readJavaOutput();
const divergences = readDivergences();
const runner = makeRunner();
/** The page's global names (own properties of its global object), the harness's own `__` ones apart. */
const globalNames = () => Array.from(vm.runInContext('Object.getOwnPropertyNames(globalThis)', runner.page)).filter((name) => !name.startsWith('__'));
const globalsBefore = globalNames();
const cases = allCases();
const results = new Map();
const started = Date.now();
for (const c of cases) {
  results.set(c.id, runner.run(c));
}
const elapsed = Date.now() - started;
const group = (c) => (c.id.startsWith('h-') ? 'hand' : /^r\d+$/.test(c.id) ? 'random' : 'real');
const casesOf = (name) => cases.filter((c) => group(c) === name);

test('the corpus: 57 hand cases, 1 570 real ones (rooms, walls, grounds, polylines and the OBJ models of the catalogue) and 6 000 random ones, each with Java3D\'s answer', () => {
  assert.deepEqual([casesOf('hand').length, casesOf('real').length, casesOf('random').length], [57, 1570, RANDOM_COUNT]);
  assert.equal(answers.size, cases.length);
  assert.equal(new Set(cases.map((c) => c.id)).size, cases.length);
  const count = (list) => list.reduce((counts, c) => ({ ...counts, [c.kind]: (counts[c.kind] ?? 0) + 1 }), {});
  assert.deepEqual(count(casesOf('real')), { ground: 4, room: 89, 'wall-horizontal': 319, 'wall-top': 279, obj: 826, polyline: 13, 'wall-surround': 40 });
  assert.deepEqual(count(casesOf('random')), {
    walk: 575, tilted: 891, rectilinear: 487, pinch: 498, blob: 1060, multi: 651, comb: 353, sliver: 623, star: 587, spiral: 275,
  });
});

test('both sides read the same floats: Java3D\'s CRC32 of the bits of each case\'s coordinates is the one computed here', () => {
  const wrong = cases.filter((c) => answers.get(c.id).crc !== floatsCrc(c.coordinates)).map((c) => c.id);
  assert.deepEqual(wrong, []);
});

test('no case reaches the time limit, and the whole corpus runs in under a minute', () => {
  const stuck = cases.filter((c) => results.get(c.id).timeout).map((c) => c.id);
  assert.deepEqual(stuck, []);
  assert.ok(elapsed < 60000, `the corpus took ${elapsed} ms`);
});

/** The ids whose JavaScript result is not the one expected, with both values: Java3D's (the fixture's, or its digest) and ours. */
function mismatches(list) {
  const wrong = [];
  for (const c of list) {
    const javaResult = answers.get(c.id).result;
    const ours = printResult(results.get(c.id));
    const known = divergences.get(c.id);
    if (known !== undefined) {
      // a divergence: the JavaScript's value as the table has it, and Java3D's full value under the same id (never a digest, never equal)
      if (ours !== known.result || javaResult.startsWith('=') || javaResult === known.result) wrong.push({ id: c.id, ours, table: known.result, java: javaResult });
    } else if (javaResult.startsWith('=') ? `=${digest(ours)}` !== javaResult : ours !== javaResult) {
      wrong.push({ id: c.id, ours, java: javaResult });
    }
  }
  return wrong;
}

test('hand cases: the JavaScript returns Java3D\'s indices (texture and normal indices too), except the six GeometryInfo refuses', () => {
  assert.deepEqual(mismatches(casesOf('hand')), []);
});

test('real cases: every polygon GeometryInfo3D handed the Triangulator (rooms, ground, walls, polylines, OBJ models) gets Java3D\'s triangles', () => {
  assert.deepEqual(mismatches(casesOf('real')), []);
  assert.deepEqual(casesOf('real').filter((c) => divergences.has(c.id)), []);
});

test('random cases: the JavaScript returns Java3D\'s triangles, except the 69 of the table (digest of the result for the others)', () => {
  assert.deepEqual(mismatches(casesOf('random')), []);
});

test('the table of divergences: 6 refused by GeometryInfo and 69 of float arithmetic, each a case of the corpus whose two values differ', () => {
  const rows = [...divergences].map(([id, row]) => ({ id, ...row }));
  assert.deepEqual(rows.filter((row) => !CAUSES.includes(row.cause)), []);
  const byCause = (cause) => rows.filter((row) => row.cause === cause).length;
  assert.deepEqual(CAUSES.map(byCause), [6, 69]);
  assert.deepEqual(rows.filter((row) => !answers.has(row.id)), []);
  // geometry-info: the hand cases GeometryInfo (J3U:GeometryInfo.checkForBadData, called by indexify) refuses with an exception, which the JavaScript does not check
  assert.deepEqual(rows.filter((row) => row.cause === 'geometry-info').map((row) => [row.id, answers.get(row.id).result.split(':')[0], row.result]), [
    ['h-null-strips', '!java.lang.IllegalArgumentException', '3 4 0 3 0 1 3 1 2'],
    ['h-index-out-of-range', '!java.lang.ArrayIndexOutOfBoundsException', '!TypeError'],
    ['h-negative-index', '!java.lang.ArrayIndexOutOfBoundsException', '!TypeError'],
    ['h-strips-exceed-indices', '!java.lang.IllegalArgumentException', '!TypeError'],
    ['h-strips-short-of-indices', '!java.lang.IllegalArgumentException', '0 1 2'],
    ['h-no-strips', '!java.lang.IllegalArgumentException', ''],
  ]);
});

test('defect 645: handleDegeneracies compared the areas with `this.ZERO`, which does not exist, so its last test was always false; the 14 cases it changed (11 pinch, 3 multi, listed in the table at ef4ffb6) get Java3D\'s triangles (J3U:Degenerate.handleDegeneracies: Numerics.le and ge against 1.0E-8)', () => {
  const ids = ['r583', 'r718', 'r867', 'r954', 'r1974', 'r2621', 'r2656', 'r2750', 'r3997', 'r4289', 'r5428', 'r5561', 'r5897', 'r5988'];
  assert.deepEqual(cases.filter((c) => ids.includes(c.id)).map((c) => c.kind).sort(), [...Array(11).fill('pinch'), ...Array(3).fill('multi')].sort());
  assert.equal(ids.filter((id) => divergences.has(id)).length, 0);
  const full = ids.map((id) => answers.get(id).result);
  assert.deepEqual(full.filter((r) => r.startsWith('=')), []);
  assert.deepEqual(ids.map((id) => printResult(results.get(id))), full);
});

test('defects 646 and 647: the corpus leaves no global behind (`area`, an undeclared assignment of handleDegeneracies where `var aera` was meant, and `currIndex`, an undeclared assignment of copyToTriangles that nothing reads, were written to the page\'s global object)', () => {
  assert.deepEqual(globalNames().filter((name) => !globalsBefore.includes(name)), []);
  // the two paths that wrote them are in the corpus: handleDegeneracies runs (the hand case below) and a case with normal indices
  assert.ok(cases.some((c) => c.id === 'h-cov-degeneracies-next-vertex-in-triangle'));
  assert.ok(cases.some((c) => c.id === 'h-texture-normals-quad' && c.normals.length > 0));
});

test('what Java3D prints on System.out (J3U:Simple.simpleFace: a polygon of one or two vertices) the JavaScript says nowhere: its call for them throws nothing', () => {
  const printed = [...answers].filter(([, answer]) => answer.out !== '').map(([id, answer]) => [id, answer.out]);
  assert.deepEqual(printed, [
    ['h-two-vertices', '***** polygon with only two vertices?! *****\\n\\n'],
    ['h-one-vertex', '***** polygon with only one vertex?! *****\\n\\n'],
    ['h-empty-strip', '***** polygon with only one vertex?! *****\\n\\n'],
    ['h-strips-short-between', '***** polygon with only two vertices?! *****\\n\\n'],
  ]);
  for (const [id] of printed) {
    assert.equal(results.get(id).error, undefined);
  }
});
