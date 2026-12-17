// Triangulator (sh3djs/src/triangulator/Triangulator.ts, upstream's port of Java3D's com.sun.j3d.utils.geometry.Triangulator), checked against Java3D 1.6.2
// (page-code wave, plan 3c, Task 3, rulings P3c-C to P3c-E and P3c-T3-n of docs/REFACTOR.md), first on the JavaScript as it was before the conversion, now on the compiled TypeScript.
//
// The oracle is Java3D 1.6.2's Triangulator run through GeometryInfo (POLYGON_ARRAY, strip counts, no contour counts, as GeometryInfo3D calls ours,
// scene3d.js), printed once by the program in the "#" lines of tests/unit/fixtures/page/triangulator/java-output.txt (OpenJDK 21, the jars named there by file
// name and sha256; no gate needs a JDK) and committed. Where Java3D's bytecode explains a value it is cited as `j3dutils.jar <class>.<method>`, written `J3U:<class>.<method>` below (`docs/TESTING.md`)
// (J3U:Triangulator.triangulate: GeometryInfo.indexify() then the strips, `new Triangulator()` reads no contour counts, so no face has a hole and Bridge
// is never run; J3U:Basic.det2D, lengthL2, dotProduct, vectorProduct, divScalar and J3U:Numerics.baseLength, sideLength: float arithmetic; J3U:Project.projectPoints:
// vecmath.jar javax.vecmath.Matrix4f.transform, float arithmetic; J3U:Simple.simpleFace: the messages on System.out).
//
// The corpus (tests/unit/support/triangulator-corpus.mjs, shared with the Java program): 57 hand cases, 1 570 real ones (the polygons GeometryInfo3D handed the
// Triangulator, captured in Chromium from the dev page: the e2e fixture home and the 100 pieces of the default catalogue (OBJ models), more rooms, walls with
// arcs, slopes, doors and windows, the five catalogue doors and windows with a curved cut-out in walls (Wall3D.ts: createGeometriesSurroundingDoorOrWindow), and polylines), and 6 000 random ones from a seeded generator (the inputs of those are not committed).
// Each case is compared with Java3D's indices (and, for the cases that have them, the texture and normal indices). Every case runs under a time limit
// (triangulator-run.mjs: vm's `timeout`); no case reaches it.
//
// Divergences: where the JavaScript differs from Java3D the test asserts the JavaScript's value, with Java3D's in java-output.txt under the same id, both
// listed in js-divergences.txt (id, cause, the JavaScript's value), the one table of this test. What is left are the 6 hand cases that GeometryInfo refuses
// (geometry-info: Java3D's GeometryInfo refuses the input before the triangulator runs, GeometryInfo3D checks nothing: not the Triangulator's own behaviour;
// controller ruling P3c-X2, no input check is added). The two other causes of the base, 14 cases of `this.ZERO` (defect 645) and 69 of float arithmetic
// (Java3D works in float, javax.vecmath's Tuple3f and Point2f, where the JavaScript worked in double or with gl-matrix's single rounding: defects 648 to 656),
// are fixed: their cases are asserted as Java3D's, and each defect's test also puts the base's arithmetic back (a few lines of JavaScript run in the page
// after it loaded) and checks that its cases then differ from Java3D's.
import test from 'node:test';
import assert from 'node:assert/strict';
import { allCases, digest, floatsCrc, RANDOM_COUNT, readDivergences, readJavaOutput } from '../support/triangulator-corpus.mjs';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { CASE_TIME_LIMIT_MS, makeRunner, printResult } from '../support/triangulator-run.mjs';

const CAUSES = ['geometry-info'];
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
const caseById = new Map(cases.map((c) => [c.id, c]));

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

test('hand cases: the page Triangulator returns Java3D\'s indices (texture and normal indices too), except the six GeometryInfo refuses', () => {
  assert.deepEqual(mismatches(casesOf('hand')), []);
});

test('real cases: every polygon GeometryInfo3D handed the Triangulator (rooms, ground, walls, polylines, OBJ models) gets Java3D\'s triangles', () => {
  assert.deepEqual(mismatches(casesOf('real')), []);
  assert.deepEqual(casesOf('real').filter((c) => divergences.has(c.id)), []);
});

test('random cases: the page Triangulator returns Java3D\'s triangles in all 6 000 (the full value for the ones the table of the base listed, the digest of the result for the others)', () => {
  assert.deepEqual(mismatches(casesOf('random')), []);
});

test('the table of divergences: the 6 hand cases GeometryInfo refuses, each a case of the corpus whose two values differ', () => {
  const rows = [...divergences].map(([id, row]) => ({ id, ...row }));
  assert.deepEqual(rows.filter((row) => !CAUSES.includes(row.cause)), []);
  const byCause = (cause) => rows.filter((row) => row.cause === cause).length;
  assert.deepEqual(CAUSES.map(byCause), [6]);
  assert.deepEqual(rows.filter((row) => row.id.startsWith('r')), []);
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

/** The ids of `ids` whose triangles are Java3D's (as `runner` computes them); the answers of the cases listed here are full, never a digest. */
const same = (runner, ids) => ids.filter((id) => printResult(runner.run(caseById.get(id))) === answers.get(id).result);
/** A page whose Triangulator has `code` run after it loaded: the base's arithmetic of one place put back, as it stood before its defect. */
const withBase = (code) => {
  const mutated = makeRunner();
  vm.runInContext(code, mutated.page);
  return mutated;
};
/** What a page call of the base's double arithmetic gives for the function `source` (a function expression), called on a fresh Triangulator. */
const call = (runner, source, ...args) => vm.runInContext(`(${source})`, runner.page)(...args);

// The cases of the random corpus whose value changes with each place of the float arithmetic: the ids listed in the table of the base (ef4ffb6) that differ
// from Java3D's when that one place is put back (found with the mutations below; every one of the 69 needs at least one of the four).
const DET_IDS = ['r729', 'r911', 'r1289', 'r1807', 'r2465', 'r2762', 'r2837', 'r2850', 'r3090', 'r3835', 'r5168', 'r5779', 'r5813'];
const PLANE_IDS = ['r67', 'r524', 'r719', 'r931', 'r937', 'r1289', 'r1497', 'r1637', 'r1654', 'r1661', 'r1702', 'r1741', 'r1761', 'r2275', 'r2282', 'r2465', 'r2548',
  'r2640', 'r2749', 'r2773', 'r2837', 'r3090', 'r4432', 'r4980', 'r5106', 'r5168', 'r5246', 'r5300', 'r5346', 'r5632', 'r5761', 'r5779', 'r5813', 'r5855'];
const TRANSFORM_IDS = ['r67', 'r656', 'r719', 'r729', 'r871', 'r911', 'r931', 'r937', 'r1497', 'r1637', 'r1654', 'r1702', 'r1741', 'r1805', 'r1903', 'r2105', 'r2195',
  'r2228', 'r2282', 'r2419', 'r2463', 'r2465', 'r2548', 'r2749', 'r2773', 'r2837', 'r3090', 'r3167', 'r3886', 'r4112', 'r4138', 'r4760', 'r4768', 'r4980', 'r5168',
  'r5246', 'r5397', 'r5655', 'r5779', 'r5813', 'r5855'];
const MIDPOINT_IDS = ['r755', 'r1856', 'r3675', 'r5343', 'r5689'];

test('defect 648: det2D computed in double where J3U:Basic.det2D rounds every difference, product and sum to float (13 random cases)', () => {
  assert.deepEqual(same(runner, DET_IDS), DET_IDS);
  const base = withBase('Triangulator.prototype.det2D = function (u, v, w) { return (u[0] - v[0]) * (v[1] - w[1]) + (v[1] - u[1]) * (v[0] - w[0]); };');
  assert.deepEqual(same(base, DET_IDS), []);
});

test('defect 649: the plane\'s normal and the basis of the projection (determineNormal, projectPoints) rounded to float only where gl-matrix stores into a Float32Array: J3U:Basic.lengthL2, dotProduct, vectorProduct and divScalar round every operation, divScalar divides in double (34 random cases)', () => {
  assert.deepEqual(same(runner, PLANE_IDS), PLANE_IDS);
  // the base's gl-matrix calls, whose results were stored into Float32Arrays (the page's vectors are plain arrays now: each store goes through one here)
  const base = withBase(`var store = function (out, f) { var t = vec3.create(); f(t); out[0] = t[0]; out[1] = t[1]; out[2] = t[2]; };
    Triangulator.lengthL2 = function (v) { return vec3.length(Float32Array.from(v)); };
    Triangulator.divScalar = function (d, v) { store(v, function (t) { vec3.scale(t, v, 1 / d); }); };
    Triangulator.vectorProduct = function (u, v, r) { store(r, function (t) { vec3.cross(t, u, v); }); };
    Triangulator.dotProduct = function (a, b) { return vec3.dot(a, b); };`);
  assert.deepEqual(same(base, PLANE_IDS), []);
});

test('defect 650: the projection of each vertex with gl-matrix\'s transformMat4 (one rounding at the end) where J3U:Matrix4f.transform rounds every product and sum to float (41 random cases)', () => {
  assert.deepEqual(same(runner, TRANSFORM_IDS), TRANSFORM_IDS);
  const base = withBase('Triangulator.transform = function (m, p, r) { vec3.transformMat4(r, p, m); };');
  assert.deepEqual(same(base, TRANSFORM_IDS), []);
});

test('defect 651: the middle of a split computed in double where J3U:Desperate.foundSplit adds in float (vectorAdd2D) then multiplies by 0.5 (multScalar2D) (5 random cases)', () => {
  assert.deepEqual(same(runner, MIDPOINT_IDS), MIDPOINT_IDS);
  const base = withBase('Triangulator.midpoint = function (p, q) { return [(p[0] + q[0]) * 0.5, (p[1] + q[1]) * 0.5]; };');
  assert.deepEqual(same(base, MIDPOINT_IDS), []);
});

// The five places below are in no case of the corpus (the 7 627 agree with Java3D whatever they compute): their expected values are Java3D's own, printed by a
// scratch program that calls the package-private methods of j3dutils.jar by reflection (Numerics.baseLength, Numerics.angle, Numerics.isConvexAngle and
// Numerics.recSpikeAngle on a Triangulator whose points and list it sets, epsilon 1.0E-8; the same program as the corpus's, OpenJDK 21, the jars of
// java-output.txt), for the inputs written here; the inputs were found by searching for ones where the double arithmetic of the base and the float one differ.
const f32 = Math.fround;

test('defect 652: Triangulator.baseLength subtracted in double where J3U:Numerics.baseLength subtracts in float (fsub) before Math.abs', () => {
  // Numerics.baseLength(Point2f(ux, uy), Point2f(vx, vy)): (0.1, 0.2) (0.3, 0.7) = 0.7000000178813934; (1.7, -2.3) (0.3, 5.9) = 9.599999904632568;
  // (-0.0001, 0.33333334) (123.456, -7.7) = 131.48943328857422 (every coordinate a float)
  const baseLength = 'function (u, v) { return new Triangulator().baseLength(u, v); }';
  const samples = [
    [[f32(0.1), f32(0.2)], [f32(0.3), f32(0.7)], 0.7000000178813934],
    [[f32(1.7), f32(-2.3)], [f32(0.3), f32(5.9)], 9.599999904632568],
    [[f32(-0.0001), f32(0.33333334)], [f32(123.456), f32(-7.7)], 131.48943328857422],
  ];
  const base = withBase('Triangulator.prototype.baseLength = function (u, v) { return Math.abs(v[0] - u[0]) + Math.abs(v[1] - u[1]); };');
  for (const [u, v, java] of samples) {
    assert.equal(call(runner, baseLength, u, v), java);
    assert.notEqual(call(base, baseLength, u, v), java);
  }
});

test('defect 653: isConvexAngle took the dot product of the two collinear (within epsilon) edges in double where J3U:Basic.vectorSub2D and dotProduct2D work in float: here the float dot is 0, not negative', () => {
  // Numerics.isConvexAngle(t, 0, 1, 2, 1) on the ring of the points (-0.00004863237336394377, -0.00003798427860601805), (0, 0),
  // (0.00002585934089438524, -0.000033108462957898155): 2 (the base's double dot is -4.0e-17, so it answered 0)
  const source = `function (a, b, c) {
    var t = new Triangulator();
    t.epsilon = 1e-8;
    t.points = [a, b, c];
    t.list = [new Triangulator.ListNode(0), new Triangulator.ListNode(1), new Triangulator.ListNode(2)];
    t.list[0].prev = 2; t.list[0].next = 1; t.list[1].prev = 0; t.list[1].next = 2; t.list[2].prev = 1; t.list[2].next = 0;
    return t.isConvexAngle(0, 1, 2, 1);
  }`;
  const a = [-0.00004863237336394377, -0.00003798427860601805];
  const b = [0, 0];
  const c = [0.00002585934089438524, -0.000033108462957898155];
  const base = withBase('Triangulator.dotProductOfDifferences = function (p, q, r) { return (p[0] - q[0]) * (r[0] - q[0]) + (p[1] - q[1]) * (r[1] - q[1]); };');
  assert.equal(call(runner, source, a, b, c), 2);
  assert.equal(call(base, source, a, b, c), 0);
});

test('defect 654: recSpikeAngle took the same dot product in double: with Numerics.recSpikeAngle(t, 1, 2, 1, 1, 3) on the ring A P X P C (X = (-1, 0)) Java3D answers 2, the base -2', () => {
  const source = `function (a, p, c, x) {
    var t = new Triangulator();
    t.epsilon = 1e-8;
    t.points = [a, p, x, c];
    var index = [0, 1, 2, 1, 3], prev = [4, 0, 1, 2, 3], next = [1, 2, 3, 4, 0];
    t.list = index.map(function (i, k) { var n = new Triangulator.ListNode(i); n.prev = prev[k]; n.next = next[k]; return n; });
    return t.recSpikeAngle(1, 2, 1, 1, 3);
  }`;
  const a = [-0.00004863237336394377, -0.00003798427860601805];
  const c = [0.00002585934089438524, -0.000033108462957898155];
  const base = withBase('Triangulator.dotProductOfDifferences = function (p, q, r) { return (p[0] - q[0]) * (r[0] - q[0]) + (p[1] - q[1]) * (r[1] - q[1]); };');
  assert.equal(call(runner, source, a, [0, 0], c, [-1, 0]), 2);
  assert.equal(call(base, source, a, [0, 0], c, [-1, 0]), -2);
});

test('defect 655: Triangulator.angle took the determinant and the two direction vectors in double where J3U:Numerics.angle uses Basic.det2D and vectorSub2D (float)', () => {
  // Numerics.angle(t, p, p1, p2) with t.epsilon 1.0E-12 (a new Triangulator's)
  const samples = [
    [[0.00041349325329065323, 0.00011249166709603742], [0.0027809443417936563, 0.00014802352234255522], [0.0015673507004976273, 0.0010829555103555322], 0.6842738806770131],
    [[0.27741730213165283, 0.27981236577033997], [1.2542321681976318, 1.4223239421844482], [1.556430459022522, 1.08739173412323], -0.30022892503262],
    [[-0.00004522207746049389, -0.000043676500354195014], [0.00032402374199591577, 0.00034207667340524495], [0.0008647888316772878, 0.002318486338481307], 0.3958155816140234],
  ];
  const angle = 'function (p, p1, p2) { return new Triangulator().angle(p, p1, p2); }';
  const base = withBase(`Triangulator.prototype.angle = function (p, p1, p2) {
    var det = (p2[0] - p[0]) * (p[1] - p1[1]) + (p[1] - p2[1]) * (p[0] - p1[0]);
    var sign = det <= this.epsilon ? (det < -this.epsilon ? -1 : 0) : 1;
    if (sign === 0) return 0.0;
    var v1 = [p1[0] - p[0], p1[1] - p[1]], v2 = [p2[0] - p[0], p2[1] - p[1]];
    var angle1 = Math.atan2(v1[1], v1[0]), angle2 = Math.atan2(v2[1], v2[0]);
    if (angle1 < 0.0) angle1 += 2.0 * Math.PI;
    if (angle2 < 0.0) angle2 += 2.0 * Math.PI;
    var angle = angle1 - angle2;
    if (angle > Math.PI) angle = 2.0 * Math.PI - angle; else if (angle < -Math.PI) angle = 2.0 * Math.PI + angle;
    if (sign === 1) return angle < 0.0 ? -angle : angle;
    return angle > 0.0 ? -angle : angle;
  };`);
  for (const [p, p1, p2, java] of samples) {
    assert.equal(call(runner, angle, p, p1, p2), java);
    assert.notEqual(call(base, angle, p, p1, p2), java);
  }
});

test('defect 656: simpleFace (a polygon of four vertices) took the normal that picks its projection plane with gl-matrix\'s cross (one rounding) where J3U:Simple.simpleFace uses Basic.vectorProduct (every product and difference rounded to float)', () => {
  // Java3D's GeometryInfo(POLYGON_ARRAY) + Triangulator for the quad of these 12 floats, strip count 4 (a scratch program like the corpus's):
  // the two quads (v2 at the origin, v1 and v3 chosen so that two components of the normal tie to within a float rounding) triangulate as Java3D's
  const quads = [
    [[-0.3219367563724518, 0.43922725319862366, -0.011775434948503971, 0, 0, 0, 0.5545486807823181, -0.2694021463394165, -0.3498647212982178,
      0.002440155018121004, 0.17116747796535492, -0.9723024964332581], '1 2 3 1 3 0', '0 1 2 0 2 3'],
    [[-0.2082049399614334, -0.0807698667049408, -0.22204598784446716, 0, 0, 0, -0.3575822114944458, 0.1311752200126648, -0.33510351181030273,
      -0.6312349438667297, 0.1287463903427124, 0.05209541320800781], '0 1 2 0 2 3', '1 2 3 1 3 0'],
  ];
  const triangulate = `function (c) {
    var vertices = [];
    for (var i = 0; i < c.length; i += 3) vertices.push(vec3.fromValues(c[i], c[i + 1], c[i + 2]));
    var triangles = [];
    new Triangulator().triangulate(vertices, [0, 1, 2, 3], [], [], [4], triangles, [], []);
    return triangles.join(' ');
  }`;
  const base = withBase('Triangulator.vectorProduct = function (u, v, r) { vec3.cross(r, u, v); };');
  for (const [coordinates, java, before] of quads) {
    assert.equal(call(runner, triangulate, coordinates), java);
    assert.equal(call(base, triangulate, coordinates), before);
  }
});

test('what Java3D prints on System.out (J3U:Simple.simpleFace: a polygon of one or two vertices) the page Triangulator does not raise: its call for them throws nothing', () => {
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

test('clipEar of a ring whose clipped ear has its two neighbours at the same point, the first stored reflex: it leaves the reflex list, as J3U:EarClip.clipEar does (P3c-T4-4)', () => {
  // The state is built by hand (no polygon of the corpus reaches the arm: i0, i1 and i3 equal with the stored angle of ind1 reflex). It is reachable with a
  // stale stored angle: Desperate.handleCrossOver's second branch unlinks ind3 and leaves ind4's angle unrecomputed. It is set in
  // Java3D's own Triangulator by reflection (a scratch program as the corpus's, OpenJDK 21: EarClip.clipEar called with the heap holding the ear 2
  // between 1 and 3, the reflex list holding 1): Java3D prints the line below, which the page must print too.
  // A ring of five nodes: point index 0, 0, 1, 0, 2 (the points (0,0), (1,0), (0,1)); the second node is reflex, the others convex.
  const state = `function () {
    var t = new Triangulator();
    t.points = [[0, 0], [1, 0], [0, 1]];
    t.numPoints = 3;
    var index = [0, 0, 1, 0, 2], prev = [4, 0, 1, 2, 3], next = [1, 2, 3, 4, 0], convex = [1, -1, 1, 1, 1];
    t.list = index.map(function (i, k) { var n = new Triangulator.ListNode(i); n.prev = prev[k]; n.next = next[k]; n.convex = convex[k]; return n; });
    t.epsilon = 1e-8; t.ccwLoop = true; t.triangles = [];
    t.initHeap(); t.dumpOnHeap(0.0, 2, 1, 3);
    var node = new Triangulator.PointNode(); node.pnt = 1; node.next = -1;
    t.vertexList = [node]; t.reflexVertices = 0; t.numReflex = 1;
    var done = [false];
    var res = t.clipEar(done);
    var tr = t.triangles[0];
    return 'result ' + res + ' done ' + done[0] + ' numReflex ' + t.numReflex + ' reflexVertices ' + t.reflexVertices + ' numTriangles ' + t.triangles.length
      + ' triangle ' + tr.v1 + ' ' + tr.v2 + ' ' + tr.v3 + ' angles ' + t.list.map(function (n) { return n.convex; }).join(' ')
      + ' links ' + t.list.map(function (n) { return n.prev + '/' + n.next; }).join(' ') + ' numHeap ' + t.numHeap + ' numZero ' + t.numZero;
  }`;
  assert.equal(call(runner, state),
    'result true done false numReflex 0 reflexVertices -1 numTriangles 1 triangle 1 2 3 angles 1 1 1 1 1 links 4/1 0/3 2/2 1/4 3/0 numHeap 2 numZero 2');
});

test('the page\'s Triangulator (the compiled project, not minified) has the class and its six nested classes under their names', () => {
  const names = vm.runInContext('[Triangulator, Triangulator.ListNode, Triangulator.Triangle, Triangulator.BoundingBox, Triangulator.HeapNode, Triangulator.Distance, Triangulator.PointNode]'
    + '.map(function (c) { return c.name; })', runner.page);
  assert.deepEqual(Array.from(names), ['Triangulator', 'ListNode', 'Triangle', 'BoundingBox', 'HeapNode', 'Distance', 'PointNode']);
});

// The built script, sh3djs/dist/lib/triangulator.min.js (minified with keep-names, the dist the page loads), in a bare vm context: the corpus on it
test('the BUILT triangulator.min.js, run alone in a bare context, gives the triangles of the harness run (Java3D\'s, as the tests above prove) for the whole corpus, Java3D\'s for the defect 645 cases, and leaks no global (`area`, `currIndex`, `ori`)', () => {
  const context = vm.createContext({});
  vm.runInContext(readFileSync(new URL('../../../sh3djs/dist/lib/triangulator.min.js', import.meta.url), 'utf8'), context, { filename: 'triangulator.min.js' });
  const before = Object.getOwnPropertyNames(context);
  vm.runInContext(`globalThis.__triangulate = function (c) {
    var vertices = [];
    for (var i = 0; i < c.coordinates.length; i += 3) vertices.push(new Float32Array([c.coordinates[i], c.coordinates[i + 1], c.coordinates[i + 2]]));
    var tri = [], tex = [], nor = [];
    new Triangulator().triangulate(vertices, c.indices.slice(), c.texture.slice(), c.normals.slice(), c.strips === null ? null : c.strips.slice(), tri, tex, nor);
    return JSON.stringify([tri, tex, nor]);
  };`, context);
  const script = new vm.Script('globalThis.__result = __triangulate(__case)');
  const built = (c) => {
    context.__case = c;
    try {
      script.runInContext(context, { timeout: CASE_TIME_LIMIT_MS });
    } catch (e) {
      return printResult(e && e.code === 'ERR_SCRIPT_EXECUTION_TIMEOUT' ? { timeout: true } : { error: e && e.name });
    }
    const [coordinates, texture, normals] = JSON.parse(context.__result);
    return printResult({ coordinates, texture, normals });
  };
  // every case, the 6 GeometryInfo refuses included (their value is the table's, which the harness run has as `results`)
  const wrong = cases.filter((c) => built(c) !== printResult(results.get(c.id))).map((c) => c.id);
  assert.deepEqual(wrong, []);
  for (const id of ['r583', 'r718', 'r867', 'r954', 'r1974', 'r2621', 'r2656', 'r2750', 'r3997', 'r4289', 'r5428', 'r5561', 'r5897', 'r5988']) {
    assert.equal(built(caseById.get(id)), answers.get(id).result, id);
  }
  assert.deepEqual(Object.getOwnPropertyNames(context).filter((name) => !before.includes(name) && name !== '__case' && name !== '__result'), ['__triangulate']);
  for (const name of ['area', 'currIndex', 'ori']) assert.ok(!(name in context), name);
});

test('defect 657: BoundingBox.isInBoundingBox and overlaps answered false for a NaN where J3U:BBox.pntInBBox and BBoxOverlap, which return false early on < and > (dcmpg, dcmpl), answer true', () => {
  // Java3D 1.6.2 (a scratch program calling BBox.pntInBBox and BBox.BBoxOverlap by reflection, OpenJDK 21, on boxes made from the points (0,0), (1,NaN), (2,5)
  // for the indices 0..2 and the fields set as written): a point whose y is NaN, a box whose ymin or ymax is NaN, and an other box whose ymax is NaN: true, each
  const answers = `function () {
    var points = [[0, 0], [1, NaN], [2, 5]];
    var box = function (i, j, ymin, ymax) {
      var b = new Triangulator.BoundingBox(points, i, j);
      if (ymin !== undefined) b.ymin = ymin;
      if (ymax !== undefined) b.ymax = ymax;
      return b;
    };
    var other = box(1, 2);
    return [box(0, 2).isInBoundingBox(points[1], 1), box(0, 2, NaN).isInBoundingBox(points[2], 2), box(0, 2, 0, NaN).isInBoundingBox(points[2], 2),
      box(0, 2, NaN).overlaps(other), box(0, 2, undefined, NaN).overlaps(other), box(0, 2).overlaps(box(0, 2, undefined, NaN))].join(' ');
  }`;
  assert.equal(call(runner, answers), 'true true true true true true');
});
