// scene3d (sh3djs/src/view/scene3d.ts, the scene graph of the page's 3D view: nodes, groups, appearances, geometry arrays, bounding boxes, `GeometryInfo3D`)
// (page-code wave, plan 5, Task 2, rulings P5-T2-n of docs/REFACTOR.md; defects 737-743 of docs/FORK.md). It was scene3d.js: converted to strict TypeScript in the view project.
//
// Three groups of tests:
//  - the geometry oracle: `GeometryInfo3D` against Java3D 1.6.2's `GeometryInfo` (tests/unit/fixtures/page/scene3d/geometry-java-output.txt, the program in its `#` lines;
//    the plain triangle, quad, strip and polygon cases and the flat normals are exact; what Java's smoothing and its quad normals do and the page's does not is pinned as it is, carry item 99);
//  - the defects of the conversion, each failing on the JavaScript it replaced;
//  - the members the page's other files read (HTMLCanvas3D.js, ModelManager.ts, the loaders, HomePieceOfFurniture3D.ts, HomeComponent3D.js): the names are pinned, and the behaviour of every class.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { canonicalCase, loadScenePage } from '../support/scene-dump.mjs';

const page = loadScenePage();
// the page runs in its own realm: arrays are compared through JSON
const plain = (value) => JSON.parse(JSON.stringify(value));
const same = (actual, expected, message) => assert.deepEqual(plain(actual), plain(expected), message);
const different = (actual, expected, message) => assert.notDeepEqual(plain(actual), plain(expected), message);
const { vec3, vec2, mat4, vec4, Floats } = page;
const FIXTURE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'fixtures', 'page', 'scene3d', 'geometry-java-output.txt');

// --- the geometry oracle -------------------------------------------------------------------------------------------------------------------------------------

function readCases() {
  const cases = [];
  let current = null;
  for (const line of fs.readFileSync(FIXTURE, 'utf8').split('\n')) {
    if (line.startsWith('case ')) {
      current = { id: line.slice(5), lines: [], inputs: {} };
    } else if (line.startsWith('end ')) {
      cases.push(current);
      current = null;
    } else if (current && line.startsWith('in ')) {
      const m = line.match(/^in (\S+)(?: (.*))?$/);
      current.inputs[m[1]] = m[2];
    } else if (current) {
      current.lines.push(line);
    }
  }
  return new Map(cases.map((c) => [c.id, c]));
}

const numbers = (text) => (text === '-' ? null : text.split(' ').map(Number));
const triple = (a) => `${Floats.toString(a[0])} ${Floats.toString(a[1])} ${Floats.toString(a[2])}`;
const pair = (a) => `${Floats.toString(a[0])} ${Floats.toString(a[1])}`;

/** The page's triangles for a case, printed in the oracle's format. */
function pageTriangles(c) {
  const type = { triangles: 0, strips: 1, fans: 2, quads: 10, polygons: 20 }[c.inputs.type];
  const info = new page.GeometryInfo3D(type);
  const flat = numbers(c.inputs.coordinates);
  const vertices = [];
  for (let k = 0; k < flat.length; k += 3) {
    vertices.push(vec3.fromValues(flat[k], flat[k + 1], flat[k + 2]));
  }
  info.setCoordinates(vertices);
  if (numbers(c.inputs.indices)) {
    info.setCoordinateIndices(numbers(c.inputs.indices));
  }
  if (numbers(c.inputs.textureCoordinates)) {
    const t = numbers(c.inputs.textureCoordinates);
    info.setTextureCoordinates(Array.from({ length: t.length / 2 }, (_, i) => vec2.fromValues(t[2 * i], t[2 * i + 1])));
    if (numbers(c.inputs.textureIndices)) {
      info.setTextureCoordinateIndices(numbers(c.inputs.textureIndices));
    }
  }
  if (numbers(c.inputs.normals)) {
    const n = numbers(c.inputs.normals);
    info.setNormals(Array.from({ length: n.length / 3 }, (_, i) => vec3.fromValues(n[3 * i], n[3 * i + 1], n[3 * i + 2])));
    if (numbers(c.inputs.normalIndices)) {
      info.setNormalIndices(numbers(c.inputs.normalIndices));
    }
  }
  if (numbers(c.inputs.stripCounts)) {
    info.setStripCounts(numbers(c.inputs.stripCounts));
  }
  if (c.inputs.crease !== '-') {
    info.setCreaseAngle(Number(c.inputs.crease));
    info.setGeneratedNormals(true);
  }
  const g = info.getIndexedGeometryArray();
  const lines = [`triangles ${g.vertexIndices.length / 3}`];
  const hasNormals = g.normals && g.normalIndices && g.normalIndices.length > 0;
  const hasTexture = g.textureCoordinates && g.textureCoordinateIndices && g.textureCoordinateIndices.length > 0;
  for (let k = 0; k < g.vertexIndices.length / 3; k++) {
    const corners = [];
    for (let j = 0; j < 3; j++) {
      const q = 3 * k + j;
      corners.push(`${triple(g.vertices[g.vertexIndices[q]])} | ${hasNormals ? triple(g.normals[g.normalIndices[q]]) : '-'} | ${hasTexture ? pair(g.textureCoordinates[g.textureCoordinateIndices[q]]) : '-'}`);
    }
    lines.push('  ' + corners.join(' ;; '));
  }
  return lines;
}

/** How many triangles Java and the page do not both build, the two counts equal. */
function differing(id) {
  const c = oracle.get(id);
  const a = canonicalCase(c.lines);
  const b = canonicalCase(pageTriangles(c));
  assert.equal(a.triangles.length, b.triangles.length, `${id}: same number of triangles`);
  const inB = new Set(b.triangles);
  return a.triangles.filter((t) => !inB.has(t)).length;
}

const oracle = readCases();

test('the fixture holds the program in its # lines and the 17 cases Java printed', () => {
  const text = fs.readFileSync(FIXTURE, 'utf8');
  assert.ok(text.includes('# public class GeometryDump {'));
  assert.equal(oracle.size, 17);
  assert.ok(!/\/home\/|\/tmp\//.test(text));
});

test('the flat normals, and the triangles, quads, strips and polygons as Java builds them: exact (P5-T2, defect 737: the normals were computed in double, 16 of grid-0\'s 18 triangles differed by a float)', () => {
  for (const id of ['grid-0', 'box-0', 'box-44', 'diagonal-0', 'diagonal-44', 'strip-0', 'quads-texture', 'quads-unindexed', 'strips-texture', 'triangles-plain', 'polygon-0', 'polygon-44']) {
    assert.equal(differing(id), 0, id);
  }
});

test('what the page does not do as Java3D\'s NormalGenerator does is pinned as it is (carry item 99): smoothing in a grid, the normal of a quad, a smoothed strip or fan, a face with no area', () => {
  // smoothing: Java adds the unit normals of the faces within the crease angle that share an edge, the page those that share a vertex
  assert.equal(differing('grid-pi8'), 18);
  // a quad: Java's normal is the one of its diagonals, the page's the one of each of its two triangles
  assert.equal(differing('quadgrid-0'), 18);
  assert.equal(differing('strip-44'), 8);
  assert.equal(differing('fan-44'), 5);
  assert.equal(differing('degenerate-0'), 2);
});

// --- GeometryInfo3D, beyond the oracle ------------------------------------------------------------------------------------------------------------------------

test('GeometryInfo3D: with no indices given the triangles keep the vertices in order; given indices, texture coordinates and normals they are kept', () => {
  const info = new page.GeometryInfo3D(page.GeometryInfo3D.TRIANGLE_ARRAY);
  const vertices = [vec3.fromValues(0, 0, 0), vec3.fromValues(1, 0, 0), vec3.fromValues(0, 1, 0)];
  info.setCoordinates(vertices);
  info.setTextureCoordinates([vec2.fromValues(0, 0), vec2.fromValues(1, 0), vec2.fromValues(0, 1)]);
  info.setNormals([vec3.fromValues(0, 0, 1)]);
  info.setNormalIndices([0, 0, 0]);
  const g = info.getIndexedGeometryArray();
  same(g.vertexIndices, [0, 1, 2]);
  same(g.textureCoordinateIndices, [0, 1, 2]);
  same(g.normalIndices, [0, 0, 0]);
  assert.equal(g.hasTextureCoordinates(), true);
  const plain = new page.GeometryInfo3D(page.GeometryInfo3D.TRIANGLE_ARRAY);
  plain.setCoordinates(vertices);
  plain.setCoordinateIndices([2, 1, 0]);
  plain.setNormals([vec3.fromValues(0, 0, 1), vec3.fromValues(0, 0, 1), vec3.fromValues(0, 0, 1)]);
  const p = plain.getIndexedGeometryArray();
  same(p.vertexIndices, [2, 1, 0]);
  same(p.normalIndices, [0, 1, 2]);
});

test('GeometryInfo3D: generated normals with a crease angle merge the equal vertices first; a zero crease angle makes one normal per run of equal faces', () => {
  const quad = (creaseAngle) => {
    const info = new page.GeometryInfo3D(page.GeometryInfo3D.TRIANGLE_ARRAY);
    // two coplanar triangles with the vertices 1 and 3 repeated (indices 3 and 5 equal 0 and 2)
    info.setCoordinates([vec3.fromValues(0, 0, 0), vec3.fromValues(1, 0, 0), vec3.fromValues(1, 1, 0),
      vec3.fromValues(0, 0, 0), vec3.fromValues(1, 1, 0), vec3.fromValues(0, 1, 0)]);
    info.setGeneratedNormals(true);
    if (creaseAngle !== undefined) {
      info.setCreaseAngle(creaseAngle);
    }
    return info.getIndexedGeometryArray();
  };
  const smooth = quad();
  same(smooth.vertexIndices, [0, 1, 2, 0, 2, 5]);
  same(smooth.normals.map((n) => Array.from(n)), [0, 0, 0, 0, 0, 0].map(() => [0, 0, 1]));
  const flat = quad(0);
  same(flat.vertexIndices, [0, 1, 2, 3, 4, 5]);
  assert.equal(flat.normals.length, 1);
  same(flat.normalIndices, [0, 0, 0, 0, 0, 0]);
});

test('GeometryInfo3D: smoothed normals add the faces of a crease smaller than the angle, and keep the face normal against a larger one', () => {
  const hinge = (angle, creaseAngle) => {
    // two triangles sharing the edge (0,0,0)-(1,0,0), the second turned up by `angle` radians
    const info = new page.GeometryInfo3D(page.GeometryInfo3D.TRIANGLE_ARRAY);
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    info.setCoordinates([vec3.fromValues(1, 0, 0), vec3.fromValues(0, 0, 0), vec3.fromValues(0, 1, 0),
      vec3.fromValues(0, 0, 0), vec3.fromValues(1, 0, 0), vec3.fromValues(0, -c, s)]);
    info.setCoordinateIndices([0, 1, 2, 1, 0, 5]);
    info.setGeneratedNormals(true);
    info.setCreaseAngle(creaseAngle);
    return info.getIndexedGeometryArray();
  };
  const close = hinge(0.2, 1);
  assert.ok(Math.abs(Math.hypot(...close.normals[close.normalIndices[0]]) - 1) < 1e-6);
  same(Array.from(close.normals[close.normalIndices[0]]), Array.from(close.normals[close.normalIndices[4]]));
  const far = hinge(1.2, 0.5);
  different(Array.from(far.normals[far.normalIndices[0]]), Array.from(far.normals[far.normalIndices[4]]));
  // a crease over a right angle takes in the faces whose normals form an obtuse angle
  const obtuse = hinge(2.0, 3);
  same(Array.from(obtuse.normals[obtuse.normalIndices[0]]), Array.from(obtuse.normals[obtuse.normalIndices[4]]));
  // opposite faces cancel: the face normal is kept
  const flip = hinge(Math.PI, 3.1);
  assert.equal(Math.hypot(...flip.normals[flip.normalIndices[0]]).toFixed(5), '1.00000');
});

test('GeometryInfo3D: strips, fans, quads and polygons are cut into triangles with their texture coordinates and normals; the missing parts are none', () => {
  const vertices = [vec3.fromValues(0, 0, 0), vec3.fromValues(1, 0, 0), vec3.fromValues(1, 1, 0), vec3.fromValues(0, 1, 0), vec3.fromValues(0, 2, 0)];
  const textures = vertices.map((v) => vec2.fromValues(v[0], v[1]));
  const normals = vertices.map(() => vec3.fromValues(0, 0, 1));
  const build = (type, stripCounts, withParts) => {
    const info = new page.GeometryInfo3D(type);
    info.setCoordinates(type === page.GeometryInfo3D.QUAD_ARRAY ? vertices.slice(0, 4) : vertices);
    if (withParts) {
      info.setTextureCoordinates(textures);
      info.setNormals(normals);
    }
    if (stripCounts) {
      info.setStripCounts(stripCounts);
    }
    return info.getIndexedGeometryArray();
  };
  const strip = build(page.GeometryInfo3D.TRIANGLE_STRIP_ARRAY, [5], true);
  same(strip.vertexIndices, [0, 1, 2, 1, 3, 2, 2, 3, 4]);
  same(strip.textureCoordinateIndices, strip.vertexIndices);
  same(strip.normalIndices, strip.vertexIndices);
  same(build(page.GeometryInfo3D.TRIANGLE_STRIP_ARRAY, [5], false).textureCoordinateIndices, []);
  const fan = build(page.GeometryInfo3D.TRIANGLE_FAN_ARRAY, [5], true);
  same(fan.vertexIndices, [0, 1, 2, 0, 2, 3, 0, 3, 4]);
  same(fan.normalIndices, fan.vertexIndices);
  same(build(page.GeometryInfo3D.TRIANGLE_FAN_ARRAY, [5], false).normalIndices, []);
  const quad = build(page.GeometryInfo3D.QUAD_ARRAY, undefined, true);
  same(quad.vertexIndices, [0, 1, 2, 2, 3, 0]);
  same(quad.normalIndices, quad.vertexIndices);
  same(build(page.GeometryInfo3D.QUAD_ARRAY, undefined, false).textureCoordinateIndices, []);
  const polygon = build(page.GeometryInfo3D.POLYGON_ARRAY, [4], true);
  assert.equal(polygon.vertexIndices.length, 6);
  assert.equal(polygon.textureCoordinateIndices.length, 6);
  assert.equal(polygon.normalIndices.length, 6);
  assert.equal(build(page.GeometryInfo3D.POLYGON_ARRAY, [4], false).textureCoordinateIndices.length, 0);
  // no strip counts: one polygon of all the vertices
  assert.equal(build(page.GeometryInfo3D.POLYGON_ARRAY, undefined, false).vertexIndices.length, 9);
});

test('GeometryInfo3D: an error is thrown, named, when a type needing coordinates or strip counts has none (P5-T2, defect 741, scene3d.js:1626-1695 at cf958a3e: no check before the triangulator call and the strip loops; a TypeError from the triangulator or a loop)', () => {
  for (const [type, message] of [[page.GeometryInfo3D.POLYGON_ARRAY, /coordinates/], [page.GeometryInfo3D.QUAD_ARRAY, /coordinates/],
    [page.GeometryInfo3D.TRIANGLE_STRIP_ARRAY, /coordinates/], [page.GeometryInfo3D.TRIANGLE_FAN_ARRAY, /coordinates/]]) {
    assert.throws(() => new page.GeometryInfo3D(type).getIndexedGeometryArray(), (e) => e instanceof page.IllegalStateError && message.test(e.message), `type ${type}`);
  }
  for (const type of [page.GeometryInfo3D.TRIANGLE_STRIP_ARRAY, page.GeometryInfo3D.TRIANGLE_FAN_ARRAY]) {
    const info = new page.GeometryInfo3D(type);
    info.setCoordinates([vec3.create(), vec3.create(), vec3.create()]);
    assert.throws(() => info.getIndexedGeometryArray(), (e) => e instanceof page.IllegalStateError && /strip counts/.test(e.message));
  }
});

// --- the defects ---------------------------------------------------------------------------------------------------------------------------------------------

test('Group3D.removeChild of a node that is not a child changes nothing (P5-T2, defect 738, scene3d.js:444-452 at cf958a3e: `indexOf` gave -1 and `splice(-1, 1)` took the last child; the last child was removed, its parent deleted and a listener told index -1)', () => {
  const group = new page.Group3D();
  const first = new page.Group3D();
  const last = new page.Group3D();
  group.addChild(first);
  group.addChild(last);
  const events = [];
  group.addChildrenListener({ childAdded() {}, childRemoved: (e) => events.push(e) });
  group.removeChild(new page.Group3D());
  assert.ok(group.getChildren().length === 2 && group.getChildren()[0] === first && group.getChildren()[1] === last);
  assert.equal(last.getParent(), group);
  assert.equal(events.length, 0);
  group.removeChild(last);
  assert.ok(group.getChildren().length === 1 && group.getChildren()[0] === first);
  assert.equal(events.length, 1);
  assert.equal(events[0].index, 1);
  assert.equal(last.getParent(), null);
});

test('Appearance3D.clone has the attributes of the appearance and none of its listeners (P5-T2, defect 739, scene3d.js:965-973 at cf958a3e: the loop over the own properties copied `propertyChangeSupport`; the clone shared the listener list, so a change of the clone told the original\'s listeners)', () => {
  const appearance = new page.Appearance3D('wood');
  appearance.setDiffuseColor(vec3.fromValues(1, 0, 0));
  appearance.defaultCullFace = 2;
  appearance.setTextureTransform([2, 0, 0, 0, 3, 0, 0.5, 0.25, 1]);
  const told = [];
  appearance.addPropertyChangeListener((e) => told.push(e.getPropertyName()));
  const clone = appearance.clone();
  assert.equal(clone.getName(), 'wood');
  same(Array.from(clone.getDiffuseColor()), [1, 0, 0]);
  assert.equal(clone.defaultCullFace, 2);
  same(clone.getTextureTransform(), [2, 0, 0, 0, 3, 0, 0.5, 0.25, 1]);
  clone.setTransparency(0.5);
  same(told, []);
  appearance.setTransparency(0.25);
  same(told, ['TRANSPARENCY']);
});

test('BranchGroup3D.detach of a branch group that is the geometry of a background takes it from no group, and leaves its parent (P5-T2, defect 740, scene3d.js:531-535 at cf958a3e: `this.parent.removeChild(this)`; a TypeError, the background has no removeChild)', () => {
  const branch = new page.BranchGroup3D();
  const root = new page.Group3D();
  root.addChild(branch);
  branch.detach();
  same(root.getChildren(), []);
  branch.detach();
  const geometry = new page.BranchGroup3D();
  const background = new page.Background3D(geometry);
  geometry.detach();
  assert.equal(geometry.getParent(), background);
  assert.equal(background.getGeometry(), geometry);
});

test('GeometryInfo3D of nothing has no vertices, not an undefined array (P5-T2, defect 742, scene3d.js:1722 at cf958a3e: `new IndexedTriangleArray3D(this.vertices, ...)`)', () => {
  const none = new page.GeometryInfo3D(page.GeometryInfo3D.TRIANGLE_ARRAY).getIndexedGeometryArray();
  same([none.vertexIndices, none.vertices, none.normals === undefined], [[], [], true]);
});

test('hasTextureCoordinates is true or false, never undefined (P5-T2, defect 743, scene3d.js:990 at cf958a3e: `this.textureCoordinateIndices && ...`: it was undefined for a geometry without texture coordinate indices)', () => {
  assert.strictEqual(new page.IndexedLineArray3D([], [], undefined, []).hasTextureCoordinates(), false);
  assert.strictEqual(new page.IndexedTriangleArray3D([], []).hasTextureCoordinates(), false);
  assert.strictEqual(new page.IndexedTriangleArray3D([vec3.create()], [0], [vec2.fromValues(0, 0)], [0]).hasTextureCoordinates(), true);
});

// --- the members the other files read -----------------------------------------------------------------------------------------------------------------------

test('the names the page\'s other files read are kept: every method of every class, the statics and the fields (P5-B)', () => {
  // the public names; a class may hold more (its private helpers)
  const has = (actual, expected) => same(expected.filter((name) => !actual.includes(name)), []);
  const methods = (C) => Object.getOwnPropertyNames(C.prototype).filter((k) => k !== 'constructor').sort();
  const statics = (C) => Object.getOwnPropertyNames(C).filter((k) => !['length', 'name', 'prototype', 'arguments', 'caller'].includes(k)).sort();
  const node = ['addPropertyChangeListener', 'clone', 'getCapability', 'getName', 'getParent', 'getPropertyChangeListeners',
    'getUserData', 'isPickable', 'removePropertyChangeListener', 'setCapability', 'setName', 'setPickable', 'setUserData'];
  has(methods(page.Node3D), node);
  has(statics(page.Node3D), ['BINDING_MODEL', 'BUILDING_MODEL', 'PARSING_MODEL', 'READING_MODEL']);
  has(methods(page.Shape3D), ['addGeometry', 'clone', 'getAppearance', 'getBounds', 'getGeometries', 'removeGeometry', 'setAppearance', 'setGeometry']);
  has(statics(page.Shape3D), ['ALLOW_GEOMETRY_WRITE']);
  has(methods(page.Background3D), ['clone', 'getGeometry']);
  has(methods(page.Light3D), ['getColor', 'setColor']);
  has(methods(page.AmbientLight3D), ['clone']);
  has(methods(page.DirectionalLight3D), ['clone', 'getDirection']);
  has(methods(page.Group3D), ['addChild', 'addChildrenListener', 'clone', 'getChild', 'getChildren', 'getChildrenListeners', 'insertChild', 'removeAllChildren',
    'removeChild', 'removeChildrenListener', 'setPickable']);
  has(statics(page.Group3D), ['ALLOW_CHILDREN_EXTEND']);
  has(methods(page.BranchGroup3D), ['clone', 'detach']);
  has(methods(page.SharedGroup3D), ['clone']);
  has(methods(page.Link3D), ['clone', 'getSharedGroup', 'setPickable', 'setSharedGroup']);
  has(methods(page.TransformGroup3D), ['clone', 'getTransform', 'setTransform']);
  has(statics(page.TransformGroup3D), ['ALLOW_TRANSFORM_WRITE', 'areTransformationsEqual', 'isIdentity']);
  has(methods(page.Appearance3D).filter((k) => /^(get|is|set)/.test(k)), ['getAmbientColor', 'getBackFaceNormalFlip', 'getCullFace', 'getDiffuseColor',
    'getEmissiveColor', 'getIllumination', 'getName', 'getShininess', 'getSpecularColor', 'getTextureCoordinatesGeneration', 'getTextureImage', 'getTextureTransform',
    'getTransparency', 'isBackFaceNormalFlip', 'isVisible', 'setAmbientColor', 'setBackFaceNormalFlip', 'setCullFace', 'setDiffuseColor', 'setEmissiveColor', 'setIllumination',
    'setName', 'setShininess', 'setSpecularColor', 'setTextureCoordinatesGeneration', 'setTextureImage', 'setTextureTransform', 'setTransparency', 'setVisible']);
  has(statics(page.Appearance3D), ['CULL_BACK', 'CULL_FRONT', 'CULL_NONE', 'areTextureCoordinatesGenerationsEqual', 'getNextHighestPowerOfTwo', 'isPowerOfTwo']);
  has(methods(page.IndexedGeometryArray3D), ['disposeCoordinates', 'hasTextureCoordinates']);
  has(methods(page.BoundingBox3D), ['clone', 'combine', 'getLower', 'getUpper', 'intersect', 'isEmpty', 'transform']);
  has(statics(page.GeometryInfo3D), ['POLYGON_ARRAY', 'QUAD_ARRAY', 'TRIANGLE_ARRAY', 'TRIANGLE_FAN_ARRAY', 'TRIANGLE_STRIP_ARRAY']);
  assert.equal(typeof page.IncorrectFormat3DException, 'function');
  assert.equal(new page.IncorrectFormat3DException('bad').message, 'bad');
});

test('the public fields are what the other files read: children, geometries, parent, the arrays of a geometry and the appearance\'s loader fields', () => {
  const group = new page.Group3D();
  const shape = new page.Shape3D(new page.IndexedLineArray3D([vec3.create()], [0]), new page.Appearance3D());
  group.addChild(shape);
  assert.equal(group.children[0], shape);
  assert.equal(shape.geometries.length, 1);
  assert.equal(shape.parent, group);
  const geometry = new page.IndexedTriangleArray3D([vec3.create()], [0, 0, 0], [vec2.fromValues(0, 0)], [0, 0, 0], [vec3.create()], [0, 0, 0]);
  same([geometry.vertices.length, geometry.vertexIndices.length, geometry.textureCoordinates.length, geometry.textureCoordinateIndices.length,
    geometry.normals.length, geometry.normalIndices.length], [1, 3, 1, 3, 1, 3]);
  const appearance = new page.Appearance3D();
  appearance.imageEntryName = 'a.png';
  appearance.defaultAppearance = new page.Appearance3D('d');
  appearance.defaultCullFace = 1;
  same([appearance.imageEntryName, appearance.defaultAppearance.getName(), appearance.defaultCullFace], ['a.png', 'd', 1]);
  assert.equal(new page.Link3D(new page.SharedGroup3D()).getSharedGroup().children.length, 0);
});

// --- behaviour ----------------------------------------------------------------------------------------------------------------------------------------

test('Node3D: capabilities, user data, name, pickable and listeners; clone copies the attributes and not the parent', () => {
  const node = new page.Group3D();
  assert.equal(node.getCapability(page.Group3D.ALLOW_CHILDREN_EXTEND), false);
  node.setCapability(page.Group3D.ALLOW_CHILDREN_EXTEND);
  node.setCapability(page.TransformGroup3D.ALLOW_TRANSFORM_WRITE);
  assert.equal(node.getCapability(page.Group3D.ALLOW_CHILDREN_EXTEND), true);
  assert.equal(node.getCapability(page.Shape3D.ALLOW_GEOMETRY_WRITE), false);
  same([node.getUserData(), node.getName(), node.getParent(), node.isPickable()], [null, null, null, true]);
  same(node.getPropertyChangeListeners(), []);
  node.removePropertyChangeListener('X', () => {});
  node.setUserData({ a: 1 });
  node.setName('n');
  node.setPickable(false);
  const clone = node.clone();
  same([clone.getUserData(), clone.getName(), clone.isPickable(), clone.getCapability(1), clone.getParent()], [node.getUserData(), 'n', false, true, null]);
  assert.equal(page.Node3D.prototype.clone.call(new page.Group3D()) instanceof page.Node3D, true);
  const plain = node.constructor === page.Group3D ? new page.Appearance3D() : null;
  assert.ok(plain);
  // listeners of a property
  const shape = new page.Shape3D();
  const told = [];
  const listener = (e) => told.push([e.getPropertyName(), e.getNewValue() === null]);
  shape.addPropertyChangeListener('GEOMETRY', listener);
  assert.equal(shape.getPropertyChangeListeners().length, 1);
  shape.addGeometry(new page.IndexedLineArray3D([vec3.fromValues(1, 2, 3)], [0]));
  shape.removeGeometry(0);
  shape.removePropertyChangeListener('GEOMETRY', listener);
  shape.removePropertyChangeListener(listener);
  shape.addGeometry(new page.IndexedLineArray3D([vec3.fromValues(1, 2, 3)], [0]));
  same(told, [['GEOMETRY', false], ['GEOMETRY', true]]);
  const other = new page.Shape3D();
  other.addPropertyChangeListener('GEOMETRY', listener);
  // the listener of a property is not removed by the form without the name
  other.removePropertyChangeListener(listener);
  other.addGeometry(new page.IndexedLineArray3D([vec3.fromValues(1, 2, 3)], [0]));
  assert.equal(told.length, 3);
});

test('Shape3D: geometries and bounds (an empty shape has the infinite empty bounds, a set geometry clears them), clone shares the geometries', () => {
  const empty = new page.Shape3D();
  assert.equal(empty.getBounds().isEmpty(), true);
  assert.equal(empty.getAppearance(), null);
  const appearance = new page.Appearance3D();
  const shape = new page.Shape3D(new page.IndexedLineArray3D([vec3.fromValues(0, 0, 0), vec3.fromValues(2, 4, 6)], [0, 1]), appearance);
  assert.equal(shape.getAppearance(), appearance);
  const lower = vec3.create();
  const upper = vec3.create();
  shape.getBounds().getLower(lower);
  shape.getBounds().getUpper(upper);
  same([Array.from(lower), Array.from(upper)], [[0, 0, 0], [2, 4, 6]]);
  shape.addGeometry(new page.IndexedLineArray3D([vec3.fromValues(-1, 0, 9)], [0]));
  shape.getBounds().getLower(lower);
  shape.getBounds().getUpper(upper);
  same([Array.from(lower), Array.from(upper)], [[-1, 0, 0], [2, 4, 9]]);
  const first = new page.IndexedLineArray3D([vec3.fromValues(5, 5, 5)], [0]);
  shape.setGeometry(first, 0);
  assert.equal(shape.getGeometries()[0], first);
  shape.getBounds().getLower(lower);
  same(Array.from(lower), [-1, 0, 5].map((v, i) => Math.min(v, [5, 5, 5][i], i === 0 ? -1 : [5, 5, 5][i])));
  shape.removeGeometry(1);
  assert.equal(shape.getGeometries().length, 1);
  shape.setAppearance(null);
  assert.equal(shape.getAppearance(), null);
  const noIndices = new page.Shape3D();
  noIndices.addGeometry(new page.IndexedLineArray3D([vec3.create()], []));
  noIndices.setGeometry({ vertices: [], vertexIndices: undefined }, 0);
  assert.equal(noIndices.getBounds().isEmpty(), true);
  const clone = shape.clone();
  assert.equal(clone.getGeometries(), shape.getGeometries());
  assert.equal(clone.getAppearance(), null);
});

test('Background3D, the lights, the groups and the link: parents, children listeners, pickable and clones', () => {
  const group = new page.Group3D();
  const background = new page.Background3D(group);
  assert.equal(group.getParent(), background);
  assert.equal(background.clone().getGeometry(), group);
  const ambient = new page.AmbientLight3D(vec3.fromValues(1, 1, 1));
  const colours = [];
  ambient.addPropertyChangeListener('COLOR', (e) => colours.push(Array.from(e.getNewValue())));
  ambient.setColor(vec3.fromValues(0, 1, 0));
  same([colours, Array.from(ambient.clone().getColor())], [[[0, 1, 0]], [0, 1, 0]]);
  const directional = new page.DirectionalLight3D(vec3.fromValues(1, 0, 0), vec3.fromValues(0, -1, 0));
  same([Array.from(directional.getColor()), Array.from(directional.getDirection()), Array.from(directional.clone().getDirection())], [[1, 0, 0], [0, -1, 0], [0, -1, 0]]);
  const root = new page.BranchGroup3D();
  const events = [];
  const listener = { childAdded: (e) => events.push(['add', e.index]), childRemoved: (e) => events.push(['remove', e.index]) };
  root.addChildrenListener(listener);
  same(root.getChildrenListeners(), [listener]);
  const a = new page.TransformGroup3D();
  const b = new page.SharedGroup3D();
  root.addChild(a);
  root.insertChild(b, 0);
  assert.equal(root.getChild(0), b);
  root.setPickable(false);
  same([a.isPickable(), b.isPickable()], [false, false]);
  root.removeChild(0);
  root.removeAllChildren();
  same(events, [['add', 0], ['add', 0], ['remove', 0], ['remove', 0]]);
  root.removeChildrenListener({ childAdded() {}, childRemoved() {} });
  root.removeChildrenListener(listener);
  same(root.getChildrenListeners(), []);
  new page.Group3D().removeChildrenListener(listener);
  same(new page.Group3D().getChildrenListeners(), []);
  assert.ok(root.clone() instanceof page.BranchGroup3D && b.clone() instanceof page.SharedGroup3D && new page.Group3D().clone() instanceof page.Group3D);
  const link = new page.Link3D(b);
  link.setPickable(true);
  assert.equal(b.isPickable(), true);
  assert.equal(link.clone().getSharedGroup(), b);
  link.setSharedGroup(null);
  assert.equal(link.getSharedGroup(), null);
  assert.throws(() => link.setPickable(false), (e) => e.constructor.name === 'TypeError');
  assert.equal(new page.Group3D().getChild(0), undefined);
});

test('TransformGroup3D: the transform is copied in and out, a change is told once, the identity is known', () => {
  const identity = mat4.create();
  const group = new page.TransformGroup3D();
  const told = [];
  group.addPropertyChangeListener('TRANSFORM', (e) => told.push(Array.from(e.getOldValue())));
  const out = mat4.create();
  const moved = mat4.fromTranslation(mat4.create(), vec3.fromValues(1, 2, 3));
  group.setTransform(identity);
  same(told, []);
  group.setTransform(moved);
  group.setTransform(moved);
  same(told, [Array.from(identity)]);
  group.getTransform(out);
  same(Array.from(out), Array.from(moved));
  same(Array.from((() => { const c = group.clone(); c.getTransform(out); return out; })()), Array.from(moved));
  assert.equal(page.TransformGroup3D.isIdentity(identity), true);
  assert.equal(page.TransformGroup3D.isIdentity(moved), false);
  const t = page.TransformGroup3D.areTransformationsEqual;
  same([t(identity, mat4.create()), t(identity, moved), t(identity, [1]), t(undefined, undefined), t(identity, undefined), t(undefined, identity)], [true, false, false, true, false, false]);
  assert.equal(new page.TransformGroup3D(moved).getTransform(out) === undefined, true);
  same(Array.from(out), Array.from(moved));
});

test('Appearance3D: each attribute is told when it changes, the texture setters tell only a real change, the power-of-two helpers', () => {
  const appearance = new page.Appearance3D();
  const told = [];
  appearance.addPropertyChangeListener((e) => told.push(e.getPropertyName()));
  const colour = vec3.fromValues(0.1, 0.2, 0.3);
  appearance.setName('x');
  appearance.setAmbientColor(colour);
  appearance.setEmissiveColor(colour);
  appearance.setDiffuseColor(colour);
  appearance.setSpecularColor(colour);
  assert.equal(appearance.getEmissiveColor(), colour);
  assert.equal(appearance.getSpecularColor(), colour);
  appearance.setShininess(0.5);
  appearance.setTransparency(0.5);
  appearance.setIllumination(1);
  appearance.setVisible(false);
  appearance.setCullFace(page.Appearance3D.CULL_BACK);
  appearance.setBackFaceNormalFlip(true);
  same(told, ['AMBIENT_COLOR', 'EMISSIVE_COLOR', 'DIFFUSE_COLOR', 'SPECULAR_COLOR', 'SHININESS', 'TRANSPARENCY', 'ILLUMINATION', 'VISIBLE', 'CULL_FRONT'.replace('FRONT', 'FACE'), 'BACK_FACE_NORMAL_FLIP']);
  same([appearance.getName(), appearance.getShininess(), appearance.getTransparency(), appearance.getIllumination(), appearance.isVisible(), appearance.getCullFace(),
    appearance.isBackFaceNormalFlip(), appearance.getBackFaceNormalFlip(), Array.from(appearance.getAmbientColor())],
  ['x', 1, 0.5, 1, false, 1, true, true, [Math.fround(0.1), Math.fround(0.2), Math.fround(0.3)]]);
  const fresh = new page.Appearance3D();
  same([fresh.isVisible(), fresh.isBackFaceNormalFlip(), fresh.getName(), fresh.getTextureImage(), fresh.getTextureTransform(), fresh.getTextureCoordinatesGeneration()],
    [true, false, undefined, undefined, undefined, undefined]);
  fresh.removePropertyChangeListener(() => {});
  const removable = (e) => told.push(e.getPropertyName());
  appearance.addPropertyChangeListener(removable);
  appearance.removePropertyChangeListener(removable);
  told.length = 0;
  appearance.setVisible(true);
  assert.equal(told.length, 1); // only the first listener is left
  told.length = 0;
  const image = { width: 2 };
  appearance.setTextureImage(image);
  appearance.setTextureImage(image);
  const planes = { planeS: vec4.fromValues(1, 0, 0, 0), planeT: vec4.fromValues(0, 1, 0, 0) };
  appearance.setTextureCoordinatesGeneration(planes);
  appearance.setTextureCoordinatesGeneration({ planeS: vec4.fromValues(1, 0, 0, 0), planeT: vec4.fromValues(0, 1, 0, 0) });
  appearance.setTextureCoordinatesGeneration({ planeS: vec4.fromValues(1, 0, 0, 0), planeT: vec4.fromValues(0, 2, 0, 0) });
  appearance.setTextureCoordinatesGeneration({ planeS: vec4.fromValues(2, 0, 0, 0), planeT: vec4.fromValues(0, 2, 0, 0) });
  appearance.setTextureCoordinatesGeneration(undefined);
  appearance.setTextureTransform(mat4.create());
  appearance.setTextureTransform(mat4.create());
  same(told, ['TEXTURE_IMAGE', 'TEXTURE_COORDINATES_GENERATION', 'TEXTURE_COORDINATES_GENERATION', 'TEXTURE_COORDINATES_GENERATION', 'TEXTURE_COORDINATES_GENERATION', 'TEXTURE_TRANSFORM']);
  assert.equal(appearance.getTextureImage(), image);
  assert.equal(appearance.getTextureTransform().length, 16);
  const equalGenerations = page.Appearance3D.areTextureCoordinatesGenerationsEqual;
  same([equalGenerations(undefined, undefined), equalGenerations(planes, undefined), equalGenerations({}, planes), equalGenerations(planes, {})], [true, false, false, false]);
  same([1, 2, 3, 64, 100].map((x) => page.Appearance3D.isPowerOfTwo(x)), [true, true, false, true, false]);
  same([1, 3, 65, 100, 128].map((x) => page.Appearance3D.getNextHighestPowerOfTwo(x)), [1, 4, 128, 128, 128]);
});

test('geometry arrays: the texture coordinates are dropped by disposeCoordinates, the triangle array keeps its vertices and loses its normals', () => {
  const lines = new page.IndexedLineArray3D([vec3.create()], [0], [vec2.fromValues(0, 0)], [0]);
  assert.equal(lines.hasTextureCoordinates(), true);
  lines.disposeCoordinates();
  same([lines.textureCoordinates, lines.textureCoordinateIndices, lines.vertices.length, lines.hasTextureCoordinates()], [undefined, undefined, 1, true]);
  const triangles = new page.IndexedTriangleArray3D([vec3.create()], [0, 0, 0], undefined, undefined, [vec3.create()], [0, 0, 0]);
  triangles.disposeCoordinates();
  same([triangles.normals, triangles.normalIndices, triangles.vertexIndices.length], [undefined, undefined, 3]);
});

test('BoundingBox3D: bounds, combining with a point or another box, intersection, and the transform of the eight corners', () => {
  const box = new page.BoundingBox3D();
  const p = vec3.create();
  box.getLower(p);
  same(Array.from(p), [-1, -1, -1]);
  box.getUpper(p);
  same(Array.from(p), [1, 1, 1]);
  const empty = new page.BoundingBox3D(vec3.fromValues(Infinity, Infinity, Infinity), vec3.fromValues(-Infinity, -Infinity, -Infinity));
  assert.equal(empty.isEmpty(), true);
  assert.equal(empty.intersect(vec3.create()), false);
  empty.transform(mat4.create());
  assert.equal(empty.isEmpty(), true);
  empty.combine(vec3.fromValues(1, 2, 3));
  empty.combine(vec3.fromValues(-1, 5, 0));
  empty.getLower(p);
  same(Array.from(p), [-1, 2, 0]);
  empty.getUpper(p);
  same(Array.from(p), [1, 5, 3]);
  box.combine(empty);
  box.combine(new page.BoundingBox3D(vec3.fromValues(-2, 0, 0), vec3.fromValues(0, 0, 9)));
  box.getLower(p);
  same(Array.from(p), [-2, -1, -1]);
  box.getUpper(p);
  same(Array.from(p), [1, 5, 9]);
  const inside = [[0, 0, 0], [-2, -1, -1], [1, 5, 9]];
  assert.ok(inside.every((q) => box.intersect(vec3.fromValues(...q))));
  const outside = [[-3, 0, 0], [2, 0, 0], [0, -2, 0], [0, 6, 0], [0, 0, -2], [0, 0, 10]];
  assert.ok(outside.every((q) => !box.intersect(vec3.fromValues(...q))));
  // a quarter turn about y and a translation: the box of the eight corners
  const turn = mat4.fromYRotation(mat4.create(), Math.PI / 2);
  const t = new page.BoundingBox3D(vec3.fromValues(0, 0, 0), vec3.fromValues(2, 1, 4));
  t.transform(turn);
  t.getLower(p);
  same(Array.from(p).map((v) => Math.round(v * 1e4) / 1e4), [0, 0, -2]);
  t.getUpper(p);
  same(Array.from(p).map((v) => Math.round(v * 1e4) / 1e4), [4, 1, 0]);
  const c = t.clone();
  c.combine(vec3.fromValues(9, 9, 9));
  t.getUpper(p);
  assert.equal(p[0] < 9, true);
});

test('Box3D: twelve triangles, the bounds of its half sizes', () => {
  const appearance = new page.Appearance3D();
  const box = new page.Box3D(1, 2, 3, appearance);
  assert.equal(box.getAppearance(), appearance);
  assert.equal(box.getGeometries()[0].vertexIndices.length, 36);
  const lower = vec3.create();
  box.getBounds().getLower(lower);
  same(Array.from(lower), [-1, -2, -3]);
});

test('P5-T8 defect 835: an unset shininess stays unset, and a set one is at least 1 (the base made `Math.max(undefined, 1)`, NaN)', () => {
  // base: scene3d.js Appearance3D.setShininess `Math.max(shininess, 1)`
  const appearance = new page.Appearance3D('s');
  const told = [];
  appearance.addPropertyChangeListener({ propertyChange: (e) => told.push([e.getPropertyName(), e.getNewValue()]) });
  appearance.setShininess(50);
  appearance.setShininess(0.2);
  assert.equal(appearance.getShininess(), 1);
  appearance.setShininess(undefined);
  assert.equal(appearance.getShininess(), undefined);
  assert.deepEqual(told, [['SHININESS', 50], ['SHININESS', 1], ['SHININESS', undefined]]);
});
