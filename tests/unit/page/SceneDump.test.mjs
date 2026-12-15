// The 3D oracle and the scene dump (page-code wave, plan 5, Task 1, rulings P5-C and P5-T1-n of docs/REFACTOR.md).
//
// The oracle is the Java of bb90e71 (Wall3D, Object3DBranch, ...) on Java3D 1.6.2's own scene graph, run headless by OpenJDK 21 (Java3D's no-op pipeline) by the program in the
// `#` lines of tests/unit/fixtures/page/scene3d/java-output.txt (the jars and the steps are named there; no gate needs a JDK) for the cases of scene-cases.txt: a Java3D `Box`
// (Primitive.java of j3dutils.jar: six TriangleStripArray faces) and walls (`Wall3D.java:94-135`, one wall of a home, no drawing-mode shapes). Both sides print one format
// (tests/unit/support/scene-dump.mjs): the page's scene3d graph through `dumpScene`, Java through the program. This test
//  - pins the format with Java's own lines: the Java3D box and the wall's bottom shape, character for character, and the same shapes as the page prints them;
//  - compares the page's scene with Java's for each case: the nodes, and, shape by shape in node order (`sameShapes`), the shape's appearance with its triangles and segments (P5-T1-3);
//    only the Box, whose Java form is six strips against the page's one shape, is compared in the merged form;
//  - records what differs at the base (the findings below), which a later task of plan 5 either fixes under a defect number or keeps.
// Findings at the base (75b6238), none fixed by Task 1:
//  - the sign of a zero: Java3D's NormalGenerator gives `-0.0` for the x of a normal pointing along +x (`1.0 -0.0 0.0`), the page's `0.0`; not what a drawing reads (compared as 0.0);
//  - the float: for a wall that is not along an axis Java's normals are `-0.59999996 0.0 -0.79999995` (float arithmetic, NormalGenerator), the page's `-0.6 0.0 -0.8` (GeometryInfo3D.computeNormals
//    works in double and rounds once): one float apart (the normals of the 8 triangles of the two long sides);
//  - the page's Box3D is one shape of 12 triangles where Java3D's Box is six strips: the same faces, corners, normals and texture coordinates, split along the other diagonal in 8 of the 12 triangles;
//  - the page's wall appearances leave attributes unset where Java holds its defaults: the emissive colour (`-`, Java's `0.0 0.0 0.0`) of the 8 wall shapes, the transparency of 2 of them (`-`,
//    Java's `0.0`), and the selection shape is a diffuse colour where Java's is coloring attributes (`material=-`, transparency 0.6): every one of the 9 lines differs as text, and no attribute
//    that both sides set differs (`sameAppearance`).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { canonicalCase, dumpScene, parseAppearance, parseDump, sameAppearance, sameShapes, ulpsBetween } from '../support/scene-dump.mjs';
import { APPLICATION, buildScene, JAVA_OUTPUT, programOf, readCases } from '../support/scene-cases.mjs';
import { loadScenePage } from '../support/scene-dump.mjs';

const javaText = fs.readFileSync(JAVA_OUTPUT, 'utf8');
const java = parseDump(javaText);
const cases = readCases();
const page = loadScenePage(APPLICATION);
const js = new Map(cases.map((c) => [c.id, dumpScene(page, buildScene(page, c)).split('\n')]));
const shapesOf = (lines) => lines.filter((line) => line.trim() === 'Shape').length;
const skeleton = (lines) => lines.filter((line) => /^\s*(BranchGroup|Group|SharedGroup|Link|TransformGroup|Shape)\b/.test(line)).map((line) => line.replace(/ [-\d.E ]+$/, ''));

test('the fixture holds the Java program and one case per line of scene-cases.txt, as Java printed them', () => {
  assert.deepEqual(cases.map((c) => c.id), ['box1', 'wall1', 'wall2']);
  assert.deepEqual([...java.keys()], ['box1', 'wall1', 'wall2']);
  const program = programOf(javaText);
  assert.match(program, /public class SceneDump \{/);
  assert.match(program, /j3dcore\.jar sha256 ab5f27b966ddc491e490c6822334a0cac88378d0f573e0b4d2654a8fa27a13cf/);
  assert.match(program, /-Dj3d\.rend=noop/);
  for (const lines of java.values()) {
    assert.equal(lines.some((line) => line.trim().startsWith('!')), false);
  }
});

test('the format, pinned by Java: a Java3D Box of half sizes 1 2 3 is a BranchGroup of six strips, each printed with its raw arrays and its two triangles', () => {
  const box = java.get('box1');
  assert.deepEqual(box.slice(0, 13), [
    '  BranchGroup',
    '    Shape',
    '      appearance material=- transparency=- cull=- backFaceNormalFlip=- texture=none',
    '      geometry triangles source=TriangleStripArray vertices=4 indices=-',
    '        coordinates 1.0 -2.0 3.0 1.0 2.0 3.0 -1.0 -2.0 3.0 -1.0 2.0 3.0',
    '        normals 0.0 0.0 1.0 0.0 0.0 1.0 0.0 0.0 1.0 0.0 0.0 1.0',
    '        textureCoordinates 2: 1.0 0.0 1.0 1.0 0.0 0.0 0.0 1.0',
    '        coordinateIndices -',
    '        normalIndices -',
    '        textureCoordinateIndices -',
    '        triangles 2',
    '          1.0 -2.0 3.0 | 0.0 0.0 1.0 | 1.0 0.0 ;; 1.0 2.0 3.0 | 0.0 0.0 1.0 | 1.0 1.0 ;; -1.0 -2.0 3.0 | 0.0 0.0 1.0 | 0.0 0.0',
    '          -1.0 -2.0 3.0 | 0.0 0.0 1.0 | 0.0 0.0 ;; 1.0 2.0 3.0 | 0.0 0.0 1.0 | 1.0 1.0 ;; -1.0 2.0 3.0 | 0.0 0.0 1.0 | 0.0 1.0',
  ]);
  assert.equal(shapesOf(box), 6);
});

test('the format, pinned by Java: the bottom shape of a wall 500 long, 7.5 thick and 250 high is an indexed triangle array whose indices, normals and `-0.0` are printed as Java3D holds them', () => {
  const wall = java.get('wall1');
  const start = wall.findIndex((line) => line.trim() === 'geometry triangles source=IndexedTriangleArray vertices=4 indices=6');
  assert.ok(start > 0);
  assert.deepEqual(wall.slice(start, start + 9).map((line) => line.trim()), [
    'geometry triangles source=IndexedTriangleArray vertices=4 indices=6',
    'coordinates 0.0 0.0 -3.75 0.0 0.0 0.0 500.0 0.0 0.0 500.0 0.0 -3.75',
    'normals 0.0 -1.0 0.0 0.0 -1.0 0.0 0.0 -1.0 0.0 0.0 -1.0 0.0',
    'textureCoordinates -',
    'coordinateIndices 3 2 1 3 1 0',
    'normalIndices 0 1 2 0 2 3',
    'textureCoordinateIndices -',
    'triangles 2',
    '500.0 0.0 -3.75 | 0.0 -1.0 0.0 | - ;; 500.0 0.0 0.0 | 0.0 -1.0 0.0 | - ;; 0.0 0.0 0.0 | 0.0 -1.0 0.0 | -',
  ]);
  // Java3D's NormalGenerator prints the zero of a normal along +x with its sign
  assert.ok(wall.some((line) => line.includes('normals -1.0 0.0 0.0 -1.0 0.0 0.0 1.0 -0.0 0.0 1.0 -0.0 0.0')));
  // the selection shape: line strips, printed as segments
  assert.ok(wall.some((line) => line.trim() === 'geometry lines source=IndexedLineStripArray vertices=8 indices=18'));
  assert.ok(wall.some((line) => line.trim() === 'appearance material=- transparency=0.6 cull=NONE backFaceNormalFlip=false texture=none'));
});

test('the page prints the same format: a Box3D is one shape of 12 triangles, a wall the nodes Java has', () => {
  const box = js.get('box1');
  assert.deepEqual(box.slice(0, 3), [
    '  Shape',
    '    appearance material=- transparency=- cull=- backFaceNormalFlip=- texture=none',
    '    geometry triangles source=IndexedTriangleArray3D vertices=8 indices=36',
  ]);
  assert.equal(shapesOf(box), 1);
  assert.deepEqual(skeleton(js.get('wall1')), skeleton(java.get('wall1')));
  assert.deepEqual(skeleton(js.get('wall2')), skeleton(java.get('wall2')));
  assert.equal(shapesOf(js.get('wall1')), 9);
  // printing is deterministic and does not change the scene
  const again = loadScenePage(APPLICATION);
  assert.deepEqual(dumpScene(again, buildScene(again, cases[1])).split('\n'), js.get('wall1'));
});

test('walls: along an axis the page builds Java\'s triangles and segments exactly (a zero\'s sign apart)', () => {
  const a = canonicalCase(java.get('wall1'));
  const b = canonicalCase(js.get('wall1'));
  assert.equal(a.triangles.length, 20);
  assert.deepEqual(b.triangles, a.triangles);
  assert.equal(a.segments.length, 12);
  assert.deepEqual(b.segments, a.segments);
  // shape by shape: each shape holds the same triangles and segments as Java's shape at its place, and an appearance that agrees (the selection shape's colour apart)
  const perShape = sameShapes(a, b, { materialAgainstColour: true });
  assert.equal(perShape.length, 9);
  assert.ok(perShape.every((shape) => shape.appearance && shape.triangles && shape.segments));
  // swapping two shapes' geometry is seen
  const swapped = { ...b, shapes: b.shapes.map((shape, i) => ({ ...shape, triangles: b.shapes[(i + 1) % b.shapes.length].triangles })) };
  assert.ok(sameShapes(a, swapped, { materialAgainstColour: true }).some((shape) => !shape.triangles));
  // the selection shape is a colour where Java's is coloring attributes: without the allowance exactly that shape differs
  assert.deepEqual(sameShapes(a, b).filter((shape) => !shape.appearance).map((shape) => shape.index), [8]);
});

test('walls: along a diagonal 8 of the 20 triangles differ from Java\'s by one float in their normals (-0.6 against -0.59999996) and by nothing else', () => {
  const a = canonicalCase(java.get('wall2'));
  const b = canonicalCase(js.get('wall2'));
  const perShape = sameShapes(a, b, { materialAgainstColour: true });
  assert.ok(perShape.every((shape) => shape.appearance && shape.segments));
  assert.equal(perShape.filter((shape) => !shape.triangles).length, 2); // the two long sides
  const inB = new Set(b.triangles);
  const inA = new Set(a.triangles);
  const onlyJava = a.triangles.filter((t) => !inB.has(t));
  const onlyPage = b.triangles.filter((t) => !inA.has(t));
  assert.deepEqual([onlyJava.length, onlyPage.length], [8, 8]);
  const positionsOf = (t) => t.split(' ;; ').map((corner) => corner.split(' | ')[0]).join(' ;; ');
  for (const t of onlyJava) {
    const pairs = onlyPage.filter((u) => positionsOf(u) === positionsOf(t));
    assert.equal(pairs.length, 1, `no page triangle on the vertices of ${t}`);
    assert.ok(ulpsBetween(t, pairs[0]) <= 1, `${t} and ${pairs[0]} are more than one float apart`);
  }
  assert.deepEqual(b.segments, a.segments);
});

test('the Java3D box and the page\'s Box3D hold the same corners (position, normal, texture coordinates), split into triangles along different diagonals', () => {
  const corners = (lines) => new Set(lines.filter((line) => line.includes(' ;; ')).flatMap((line) => line.trim().split(' ;; ')));
  assert.deepEqual([...corners(js.get('box1'))].sort(), [...corners(java.get('box1'))].sort());
  const a = canonicalCase(java.get('box1'));
  const b = canonicalCase(js.get('box1'));
  assert.deepEqual([a.triangles.length, b.triangles.length], [12, 12]);
  const inB = new Set(b.triangles);
  assert.equal(a.triangles.filter((t) => !inB.has(t)).length, 8);
});

test('appearances: the 9 of a wall agree with Java\'s on every attribute both set, and differ as text (the page leaves the emissive colour and, for 3 shapes, the transparency unset)', () => {
  const a = canonicalCase(java.get('wall1')).appearances;
  const b = canonicalCase(js.get('wall1')).appearances;
  assert.equal(a.length, 9);
  assert.deepEqual(a.map((line, i) => sameAppearance(line, b[i], { materialAgainstColour: true })), new Array(9).fill(true));
  assert.deepEqual(a.map((line, i) => sameAppearance(line, b[i])), [true, true, true, true, true, true, true, true, false]);
  assert.deepEqual(a.map((line, i) => line === b[i]), new Array(9).fill(false));
  assert.equal(b.filter((line) => parseAppearance(line).emissive === '-').length, 9);
  assert.equal(b.filter((line) => parseAppearance(line).transparency === '-').length, 3); // two wall shapes and the selection shape
  assert.equal(sameAppearance('appearance ambient=0.2 0.2 0.2 diffuse=1.0 1.0 1.0 texture=none', 'appearance ambient=0.2 0.2 0.2 diffuse=0.0 1.0 1.0 texture=none'), false);
  // `material=-` on one side only is a difference (coloring attributes against a material), unless the caller allows it
  assert.equal(sameAppearance('appearance material=- texture=none', 'appearance ambient=0.2 0.2 0.2 texture=none'), false);
  assert.equal(sameAppearance('appearance material=- texture=none', 'appearance ambient=0.2 0.2 0.2 texture=none', { materialAgainstColour: true }), true);
  assert.equal(sameAppearance('appearance material=- texture=none', 'appearance ambient=- diffuse=- texture=none'), true);
  assert.equal(sameAppearance('appearance material=- texture=none', 'appearance material=- texture=none'), true);
  assert.deepEqual(parseAppearance(a[0]), { ambient: '0.2 0.2 0.2', diffuse: '1.0 1.0 1.0', emissive: '0.0 0.0 0.0', specular: '0.0 0.0 0.0', shininess: '1.0', transparency: '0.0', cull: '-', backFaceNormalFlip: '-', texture: 'none' });
  assert.equal(parseAppearance(b[0]).emissive, '-');
});

test('canonicalCase: triangles are compared as sets with the orientation kept; segments with their ends in order; an error is returned as such', () => {
  const triangle = (a, b, c) => `${a} ;; ${b} ;; ${c}`;
  const x = canonicalCase(['  triangles 2', `    ${triangle('2 | - | -', '1 | - | -', '3 | - | -')}`, `    ${triangle('1 | - | -', '3 | - | -', '2 | - | -')}`]);
  assert.deepEqual(x.triangles, [triangle('1 | - | -', '3 | - | -', '2 | - | -'), triangle('1 | - | -', '3 | - | -', '2 | - | -')]);
  assert.deepEqual(canonicalCase(['  segments 1', '    b | - | - ;; a | - | -']).segments, ['a | - | - ;; b | - | -']);
  assert.deepEqual(canonicalCase(['  !java.lang.Error: x']), { error: '!java.lang.Error: x' });
  assert.equal(ulpsBetween('1.0 2.0', '1.0 2.0'), 0);
  assert.equal(ulpsBetween('0.6', '0.59999996'), 1);
  assert.equal(ulpsBetween('a', '1'), Infinity);
  assert.equal(ulpsBetween('1 2', '1'), Infinity);
});
