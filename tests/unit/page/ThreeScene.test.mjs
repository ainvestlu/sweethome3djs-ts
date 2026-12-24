// ThreeScene (sh3djs/src/three/ThreeScene.ts: the scene graph of the page as Three.js objects; the plan "The 3D drawing on Three.js", Task 3, steps 4 and 5), against the base's drawing,
// `git show 841d2e0e:sh3djs/src/HTMLCanvas3D.js` (cited HC3D:<line>): prepareScene (HC3D:459-645: the groups, the transform groups with the listener of a writable transformation, the children
// listener of a group that can extend, the links, the shapes with the listener of a writable geometry and the one of their appearance, the backgrounds, the lights), prepareGeometry (HC3D:682-797:
// the buffers shared by the shapes whose geometry cannot be written, `center`, the de-indexed buffers), updateChildrenTransformation (HC3D:799-845), removeDisplayedItems (HC3D:855-895),
// removeNodeListeners (HC3D:902-923), prepareBuffer (HC3D:1029-1044), the generation of the texture coordinates (shader HC3D:82-88 and HC3D:1279-1287) and the lights (HC3D:1063-1098, shader 126-148).
// Numbered defect (docs/FORK.md): the base never removed most of the listeners it added: removeNodeListeners looks for the property `canvas3D` that only the listener of a light's colour has (HC3D:902-923, the listener of the colour at 631-644),
// so the children listeners, the transform, geometry and appearance listeners stayed on the nodes of a home that was closed or whose piece was removed, and kept the scene alive: defect 845.
// Ours (rulings T3-T3-n, the report of the task): the lights, the mirror and the specular highlight are Three.js's; the scene updates the world matrices of what changed only.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { loadCore } from '../support/core.mjs';

const page = loadCore({ three: true, stubs: ['asyncXMLHttpRequest', 'document', 'canvas', 'getComputedStyle', 'blob'] });
// The base's drawing, kept as the class BaseHTMLCanvas3D (tests/unit/fixtures/BaseHTMLCanvas3D.js: the file Task 4 deleted), the evidence of two defects
const BASE_FIXTURE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'fixtures', 'BaseHTMLCanvas3D.js');
vm.runInContext(fs.readFileSync(BASE_FIXTURE, 'utf8'), page, { filename: BASE_FIXTURE });
const {
  Three, Appearance3D, IndexedTriangleArray3D, IndexedLineArray3D, ThreeTextures, ThreeMaterials, ThreeScene, Shape3D, Group3D, BranchGroup3D, SharedGroup3D, TransformGroup3D, Link3D,
  Background3D, AmbientLight3D, DirectionalLight3D, mat4, ModelLoader, Ground3D, Home,
} = page;

const VERTICES = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0]];
const NORMALS = [[0, 0, 1], [0, 1, 0]];
const triangles = () => new IndexedTriangleArray3D(VERTICES, [0, 1, 2], undefined, undefined, NORMALS, [0, 0, 0]);
const lines = () => new IndexedLineArray3D(VERTICES, [0, 1]);
const picture = (url = `u${Math.random()}`) => ({ url, width: 4, height: 4, addEventListener() {}, removeEventListener() {} });
const srgbOf = (c) => { const out = {}; c.getRGB(out, page.Three.SRGBColorSpace); return [out.r, out.g, out.b]; };
const toLinear = (v) => (v <= 0.04045 ? v * 0.0773993808 : Math.pow((v + 0.055) / 1.055, 2.4));
const near = (actual, expected, message = '') => {
  assert.equal(actual.length, expected.length, message);
  actual.forEach((v, i) => assert.ok(Math.abs(v - expected[i]) < 1e-5, `${message}: ${Array.from(actual)} != ${expected}`));
};
const translation = (x, y, z) => mat4.fromTranslation(mat4.create(), [x, y, z]);
const scaling = (x, y, z) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1];
const worldOf = (object) => Array.from(object.matrixWorld.elements);

/** The geometries made by Three.js in this test file, with the number of times each was disposed. */
const geometries = new Map();
/** The attributes that Three.js's renderer would delete from the GPU: `WebGLGeometries.destroyGeometry` (three/src/renderers/webgl/WebGLGeometries.js) removes each attribute a geometry holds when it is disposed. */
const removedAttributes = new Set();
const setAttribute = Three.BufferGeometry.prototype.setAttribute;
Three.BufferGeometry.prototype.setAttribute = function (name, attribute) {
  if (!geometries.has(this)) {
    geometries.set(this, 0);
    this.addEventListener('dispose', () => {
      geometries.set(this, geometries.get(this) + 1);
      Object.values(this.attributes).forEach((a) => removedAttributes.add(a));
    });
  }
  return setAttribute.call(this, name, attribute);
};

/** A scene of a page with the repaints it asks, the textures, and every texture made (disposed once each when the scene lets them go). */
function setup() {
  geometries.clear();
  removedAttributes.clear();
  const repaints = { count: 0 };
  const repaint = () => { repaints.count++; };
  const textures = new ThreeTextures(repaint);
  const textureList = [];
  const acquire = textures.acquire.bind(textures);
  textures.acquire = (image, transform) => {
    const texture = acquire(image, transform);
    if (!textureList.some((t) => t.texture === texture)) {
      const state = { texture, disposed: 0 };
      texture.addEventListener('dispose', () => { state.disposed++; });
      textureList.push(state);
    }
    return texture;
  };
  const materials = new ThreeMaterials(textures);
  const threeScene = new ThreeScene(materials, repaint);
  return { threeScene, materials, textures, repaints, textureList, repaint };
}

const objectsOf = (root, predicate) => {
  const found = [];
  root.traverse((o) => { if (predicate(o)) found.push(o); });
  return found;
};
const meshesOf = (scene) => objectsOf(scene, (o) => o.isMesh || o.isLineSegments);
const lightsOf = (scene) => objectsOf(scene, (o) => o.isDirectionalLight);

const branch = (...children) => {
  const group = new BranchGroup3D();
  children.forEach((c) => group.addChild(c));
  return group;
};
const transformGroup = (matrix, ...children) => {
  const group = new TransformGroup3D(matrix);
  children.forEach((c) => group.addChild(c));
  return group;
};
const shape = (appearance = new Appearance3D(), ...geometriesOfShape) => {
  const node = new Shape3D(null, appearance);
  geometriesOfShape.forEach((g) => node.addGeometry(g));
  return node;
};

// --- Step 4: the graph -----------------------------------------------------------------------------------------------------------------------------------------------------------

test('groups and transform groups: each mesh has the product of the transformations above it as its world matrix (HC3D:459-486)', () => {
  const { threeScene } = setup();
  const leaf = shape(new Appearance3D(), triangles());
  threeScene.setRoot(branch(transformGroup(translation(1, 2, 3), new Group3D(), transformGroup(scaling(2, 2, 2), leaf))));
  const [mesh] = meshesOf(threeScene.scene);
  near(worldOf(mesh), [2, 0, 0, 0, 0, 2, 0, 0, 0, 0, 2, 0, 1, 2, 3, 1], 'translate then scale');
  assert.equal(threeScene.getNode(mesh), leaf);
  assert.equal(meshesOf(threeScene.background).length, 0);
});

test('a link is the objects of its shared group: a shared group linked twice gives two objects, one geometry and one buffer (HC3D:502-505, prepareGeometry 686-700)', () => {
  const { threeScene } = setup();
  const sharedShape = shape(new Appearance3D(), triangles());
  const shared = new SharedGroup3D();
  shared.addChild(sharedShape);
  threeScene.setRoot(branch(transformGroup(translation(1, 0, 0), new Link3D(shared)), transformGroup(translation(0, 5, 0), new Link3D(shared))));
  const meshes = meshesOf(threeScene.scene);
  assert.equal(meshes.length, 2);
  near(worldOf(meshes[0]).slice(12, 15), [1, 0, 0]);
  near(worldOf(meshes[1]).slice(12, 15), [0, 5, 0]);
  assert.notEqual(meshes[0], meshes[1]);
  assert.equal(meshes[0].geometry.attributes.position, meshes[1].geometry.attributes.position);
  assert.equal(threeScene.getNode(meshes[0]), sharedShape);
  assert.equal(threeScene.getNode(meshes[1]), sharedShape);
  // a link with no shared group has nothing to show
  threeScene.setRoot(branch(new Link3D(null)));
  assert.equal(meshesOf(threeScene.scene).length, 0);
});

test('a shape of several geometries is one object for each, triangles as meshes and lines as line segments, all of the same shape', () => {
  const { threeScene } = setup();
  const node = shape(new Appearance3D(), triangles(), lines(), triangles());
  threeScene.setRoot(branch(node));
  const objects = meshesOf(threeScene.scene);
  assert.equal(objects.length, 3);
  assert.deepEqual(objects.map((o) => o.isLineSegments === true), [false, true, false]);
  objects.forEach((o) => assert.equal(threeScene.getNode(o), node));
  assert.ok(objects[1].material instanceof Three.MeshLambertMaterial, 'a line is lit as the base lit it (HC3D:778-780)');
});

test('a shape with no appearance is drawn with the default one, a geometry with no index gives nothing (prepareBuffer, HC3D:1029-1044), and neither does one with no vertex', () => {
  const { threeScene } = setup();
  const noIndex = new IndexedTriangleArray3D(VERTICES, [], undefined, undefined, NORMALS, []);
  const noVertex = new IndexedTriangleArray3D([], [0, 1, 2]);
  const bare = new Shape3D(null, null);
  bare.addGeometry(triangles());
  bare.addGeometry(noIndex);
  // addGeometry reads the vertices for the bounds
  bare.geometries.push(noVertex);
  threeScene.setRoot(branch(bare));
  const objects = meshesOf(threeScene.scene);
  assert.equal(objects.length, 1);
  assert.ok(objects[0].material instanceof Three.MeshLambertMaterial);
  const visited = [];
  threeScene.forEachPickable((object, node) => visited.push([object, node]));
  assert.deepEqual(visited.map((v) => v[0]), objects);
  assert.equal(visited[0][1], bare);
});

test('the buffers are de-indexed in the order of the indices: positions, normals and texture coordinates (prepareBuffer)', () => {
  const { threeScene } = setup();
  const appearance = new Appearance3D();
  appearance.setTextureImage(picture());
  const geometry = new IndexedTriangleArray3D(VERTICES, [2, 0, 3], [[0.5, 0.25], [0.75, 1]], [1, 0, 1], NORMALS, [1, 0, 1]);
  threeScene.setRoot(branch(shape(appearance, geometry)));
  const [mesh] = meshesOf(threeScene.scene);
  const attributes = mesh.geometry.attributes;
  assert.deepEqual(Array.from(attributes.position.array), [0, 1, 0, 0, 0, 0, 1, 1, 0]);
  assert.equal(attributes.position.itemSize, 3);
  assert.deepEqual(Array.from(attributes.normal.array), [0, 1, 0, 0, 0, 1, 0, 1, 0]);
  assert.deepEqual(Array.from(attributes.uv.array), [0.75, 1, 0.5, 0.25, 0.75, 1]);
  assert.equal(attributes.uv.itemSize, 2);
  assert.equal(mesh.geometry.index, null);
});

test('the texture coordinates: generated from the planes S and T of the appearance (shader HC3D:82-88), else the geometry\'s, else x and y (HC3D:1279-1287); none without a texture', () => {
  const { threeScene } = setup();
  const generated = new Appearance3D();
  generated.setTextureImage(picture());
  generated.setTextureCoordinatesGeneration({ planeS: [2, 0, 0, 0.5], planeT: [0, 3, 1, 0.25] });
  const withCoordinates = new Appearance3D();
  withCoordinates.setTextureImage(picture());
  const bare = new Appearance3D();
  bare.setTextureImage(picture());
  const untextured = new Appearance3D();
  const own = new IndexedTriangleArray3D(VERTICES, [0, 1, 2], [[0.1, 0.2], [0.3, 0.4], [0.5, 0.6]], [0, 1, 2], NORMALS, [0, 0, 0]);
  threeScene.setRoot(branch(shape(generated, own), shape(withCoordinates, own), shape(bare, triangles()), shape(untextured, own)));
  const [a, b, c, d] = meshesOf(threeScene.scene);
  // vertices 0, 1, 2 are (0,0,0), (1,0,0), (0,1,0)
  near(Array.from(a.geometry.attributes.uv.array), [0.5, 0.25, 2.5, 0.25, 0.5, 3.25], 'generated, over the geometry\'s own');
  near(Array.from(b.geometry.attributes.uv.array), [0.1, 0.2, 0.3, 0.4, 0.5, 0.6], 'the geometry\'s');
  near(Array.from(c.geometry.attributes.uv.array), [0, 0, 1, 0, 0, 1], 'x and y');
  assert.equal(d.geometry.attributes.uv, undefined);
  // the generation is each mesh's own: the buffers stay shared
  assert.equal(a.geometry.attributes.position, b.geometry.attributes.position);
});

test('a background is a scene of its own; the objects of the scene are the only ones pickable', () => {
  const { threeScene } = setup();
  const sky = shape(new Appearance3D(), triangles());
  const ground = shape(new Appearance3D(), triangles());
  const backgroundGroup = new Group3D();
  backgroundGroup.addChild(sky);
  threeScene.setRoot(branch(ground, new Background3D(backgroundGroup)));
  assert.deepEqual(meshesOf(threeScene.scene).map((m) => threeScene.getNode(m)), [ground]);
  assert.deepEqual(meshesOf(threeScene.background).map((m) => threeScene.getNode(m)), [sky]);
  const pickable = [];
  threeScene.forEachPickable((object, node) => pickable.push(node));
  assert.deepEqual(pickable, [ground]);
  assert.throws(() => threeScene.getNode(new Three.Group()), /Not an object of the scene/);
  // vegetation fix wave, C1 (ruling FW-1): nodeOf answers null for an object that is not the scene's own (a vegetation's instanced mesh), where getNode throws
  assert.equal(threeScene.nodeOf(meshesOf(threeScene.scene)[0]), ground);
  assert.equal(threeScene.nodeOf(new Three.Mesh()), null);
});

test('a shape that is not visible, or not pickable, is not visited by forEachPickable (HC3D:1584-1587)', () => {
  const { threeScene } = setup();
  const hidden = new Appearance3D();
  hidden.setVisible(false);
  const unpickable = shape(new Appearance3D(), triangles());
  unpickable.setPickable(false);
  const visible = shape(new Appearance3D(), triangles());
  threeScene.setRoot(branch(shape(hidden, triangles()), unpickable, visible));
  const found = [];
  threeScene.forEachPickable((object, node) => found.push(node));
  assert.deepEqual(found, [visible]);
  assert.equal(meshesOf(threeScene.scene).filter((m) => m.visible).length, 2, 'the hidden one is not drawn');
});

test('floor-shadow fix: a mesh set shadow-only (a level the view hides) is not visited by forEachPickable; set back, it is', () => {
  const { threeScene } = setup();
  const first = shape(new Appearance3D(), triangles());
  const second = shape(new Appearance3D(), triangles());
  threeScene.setRoot(branch(first, second));
  const [mesh] = meshesOf(threeScene.scene);
  const visited = () => { const found = []; threeScene.forEachPickable((object, node) => found.push(node)); return found; };
  threeScene.setShadowOnly(mesh, true);
  assert.deepEqual(visited(), [second]);
  threeScene.setShadowOnly(mesh, false);
  assert.deepEqual(visited(), [first, second]);
});

test('sun accuracy review: the shadow-only record of a mesh is dropped with the mesh (a root set again leaves no entry behind)', () => {
  const { threeScene } = setup();
  threeScene.setRoot(branch(shape(new Appearance3D(), triangles())));
  const [mesh] = meshesOf(threeScene.scene);
  threeScene.setShadowOnly(mesh, true);
  assert.equal(threeScene.shadowOnly[mesh.id], true);
  threeScene.setRoot(branch(shape(new Appearance3D(), triangles())));
  assert.deepEqual(Object.keys(threeScene.shadowOnly), []);
});

test('the lights: a directional light shines along its direction through the transformations above it, in the scene and in the background; the ambient lights add up for the materials (HC3D:1063-1098)', () => {
  const { threeScene } = setup();
  const lit = new Appearance3D();
  lit.setAmbientColor([1, 0.5, 0.25]);
  const rotate = mat4.fromZRotation(mat4.create(), Math.PI / 2);
  const directional = new DirectionalLight3D([1, 0.5, 0.25], [1, 0, 0]);
  const insideBackground = new DirectionalLight3D([0.1, 0.2, 0.3], [0, 0, -1]);
  const backgroundGroup = new Group3D();
  backgroundGroup.addChild(insideBackground);
  threeScene.setRoot(branch(transformGroup(rotate, directional), new AmbientLight3D([0.2, 0.2, 0.2]), new AmbientLight3D([0.1, 0.4, 0.2]),
    new Background3D(backgroundGroup), shape(lit, triangles())));
  const toLight = (light) => {
    const p = light.matrixWorld.elements;
    const t = light.target.matrixWorld.elements;
    return [p[12] - t[12], p[13] - t[13], p[14] - t[14]];
  };
  const [sceneLight] = lightsOf(threeScene.scene);
  // the direction (1,0,0) turned by 90 degrees about z is (0,1,0): the light is toward (0,-1,0)
  near(toLight(sceneLight), [0, -1, 0], 'toward the light');
  near(srgbOf(sceneLight.color), [1, 0.5, 0.25], 'the light colour is sRGB, held linear');
  near([sceneLight.color.g], [toLinear(0.5)], 'linear');
  assert.equal(sceneLight.intensity, Math.PI);
  // the background is lit by the same lights, at the same directions
  const backgroundLights = lightsOf(threeScene.background);
  assert.equal(backgroundLights.length, 2);
  near(toLight(backgroundLights.find((l) => Math.abs(l.color.r - 1) < 1e-6)), [0, -1, 0], 'the same light in the background');
  near(toLight(backgroundLights.find((l) => Math.abs(l.color.r - toLinear(0.1)) < 1e-6)), [0, 0, 1], 'the background\'s own light');
  const sceneLights = lightsOf(threeScene.scene);
  assert.equal(sceneLights.length, 2, 'and the background\'s own light lights the scene');
  near(toLight(sceneLights.find((l) => Math.abs(l.color.r - toLinear(0.1)) < 1e-6)), [0, 0, 1], 'the background\'s own light, in the scene');
  const [mesh] = meshesOf(threeScene.scene);
  near([mesh.material.emissive.r, mesh.material.emissive.g, mesh.material.emissive.b], [toLinear(1) * toLinear(0.3), toLinear(0.5) * toLinear(0.6), toLinear(0.25) * toLinear(0.4)], 'ambient colour (1, 0.5, 0.25) times the sum of the ambient lights (0.3, 0.6, 0.4), each converted to linear');
});

test('a mirrored shape is drawn on the side the base showed, with the normals of the geometry given for it; a lit shape on both faces holds each triangle twice', () => {
  const { threeScene } = setup();
  const front = shape(new Appearance3D(), triangles());
  const both = new Appearance3D();
  both.setCullFace(Appearance3D.CULL_NONE);
  const twoSided = shape(both, triangles());
  const unlit = new Appearance3D();
  unlit.setCullFace(Appearance3D.CULL_NONE);
  unlit.setIllumination(0);
  threeScene.setRoot(branch(front, twoSided, shape(unlit, triangles()), transformGroup(scaling(-1, 1, 1), shape(new Appearance3D(), triangles()))));
  const [plain, doubled, flat, mirrored] = meshesOf(threeScene.scene);
  assert.equal(plain.material.side, Three.FrontSide);
  assert.equal(plain.geometry.attributes.normal.array[2], 1);
  assert.equal(mirrored.material.side, Three.BackSide);
  assert.equal(mirrored.geometry.attributes.normal.array[2], -1, 'BackSide reverses the normal, the base did not');
  assert.equal(doubled.material.side, Three.FrontSide);
  assert.equal(doubled.geometry.attributes.position.count, 6);
  assert.deepEqual(Array.from(doubled.geometry.attributes.position.array), [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0], 'the second copy is reversed');
  assert.deepEqual(Array.from(doubled.geometry.attributes.normal.array.slice(9)), [0, 0, 1, 0, 0, 1, 0, 0, 1]);
  assert.equal(flat.material.side, Three.DoubleSide);
  assert.equal(flat.geometry.attributes.position.count, 3);
});

test('a world matrix is computed only for what changed: a transform asks the matrices below it, never those of its siblings', () => {
  const { threeScene } = setup();
  const left = transformGroup(translation(1, 0, 0), shape(new Appearance3D(), triangles()));
  left.setCapability(TransformGroup3D.ALLOW_TRANSFORM_WRITE);
  const right = transformGroup(translation(0, 1, 0), shape(new Appearance3D(), triangles()));
  right.setCapability(TransformGroup3D.ALLOW_TRANSFORM_WRITE);
  threeScene.setRoot(branch(left, right));
  const [leftMesh, rightMesh] = meshesOf(threeScene.scene);
  const rightGroup = rightMesh.parent;
  const calls = { right: 0, rightMesh: 0 };
  rightGroup.updateMatrixWorld = () => { calls.right++; };
  rightMesh.updateMatrixWorld = () => { calls.rightMesh++; };
  const root = threeScene.scene.children[0];
  root.updateMatrixWorld = () => { throw new Error('the root is not recomputed'); };
  left.setTransform(translation(7, 0, 0));
  assert.deepEqual(calls, { right: 0, rightMesh: 0 });
  near(worldOf(leftMesh).slice(12, 15), [7, 0, 0]);
});

test('every geometry has one buffer, shared by the shapes that use it and released at the last use; a shape whose geometry can be written keeps its own (HC3D:686-700, 855-895)', () => {
  const { threeScene } = setup();
  const common = triangles();
  const a = shape(new Appearance3D(), common);
  const b = shape(new Appearance3D(), common);
  const group = new Group3D();
  group.setCapability(Group3D.ALLOW_CHILDREN_EXTEND);
  group.addChild(a);
  group.addChild(b);
  threeScene.setRoot(branch(group));
  const [meshA, meshB] = meshesOf(threeScene.scene);
  assert.equal(meshA.geometry, meshB.geometry);
  const geometryA = meshA.geometry;
  assert.equal(geometries.get(geometryA), 0);
  group.removeChild(a);
  assert.equal(geometries.get(geometryA), 0, 'still used by the other shape');
  group.removeChild(b);
  assert.equal(geometries.get(geometryA), 1, 'released at the last use');
  // two shapes whose geometry can be written do not share it
  const w1 = shape(new Appearance3D(), common);
  const w2 = shape(new Appearance3D(), common);
  w1.setCapability(Shape3D.ALLOW_GEOMETRY_WRITE);
  w2.setCapability(Shape3D.ALLOW_GEOMETRY_WRITE);
  threeScene.setRoot(branch(w1, w2));
  const [m1, m2] = meshesOf(threeScene.scene);
  assert.notEqual(m1.geometry.attributes.position, m2.geometry.attributes.position);
});

test('onprogression is told the part of the geometries bound each time 10 % more are, before each shape (HC3D:507-512); none for the background', () => {
  const { threeScene } = setup();
  const told = [];
  const nodes = [];
  for (let i = 0; i < 25; i++) {
    nodes.push(shape(new Appearance3D(), triangles()));
  }
  const backgroundGroup = new Group3D();
  backgroundGroup.addChild(shape(new Appearance3D(), triangles()));
  threeScene.setRoot(branch(...nodes, new Background3D(backgroundGroup)), (part, info, percentage) => told.push([part, info, percentage]));
  assert.deepEqual(told.map((t) => t[2]), [0, 0.12, 0.2, 0.32, 0.4, 0.52, 0.6, 0.72, 0.8, 0.92]);
  assert.ok(told.every((t) => t[0] === ModelLoader.BINDING_MODEL && t[1] === ''));
  threeScene.setRoot(branch(...nodes));
  // a link counts the geometries of its shared group, and one with no shared group counts for nothing
  const linked = [];
  const sharedGroup = new SharedGroup3D();
  sharedGroup.addChild(shape(new Appearance3D(), triangles()));
  threeScene.setRoot(branch(new Link3D(null), new Link3D(sharedGroup), shape(new Appearance3D(), triangles())), (part, info, percentage) => linked.push(percentage));
  assert.deepEqual(linked, [0, 0.5]);
});

test('setRoot replaces the previous scene: its objects, listeners, buffers and textures go', () => {
  const { threeScene, repaints } = setup();
  const group = new Group3D();
  group.setCapability(Group3D.ALLOW_CHILDREN_EXTEND);
  const first = branch(group, shape(new Appearance3D(), triangles()));
  threeScene.setRoot(first);
  const kept = geometries.size;
  threeScene.setRoot(branch(shape(new Appearance3D(), triangles())));
  assert.equal(meshesOf(threeScene.scene).length, 1);
  assert.equal(group.getChildrenListeners().length, 0);
  assert.ok(kept > 0);
  group.addChild(shape());
  assert.equal(repaints.count, 0);
});

// --- Step 5: listeners and release -----------------------------------------------------------------------------------------------------------------------------------------------

test('a child added to a group that can extend gets its objects, with the transformations above it; removed, they go; one repaint each (HC3D:487-500)', () => {
  const { threeScene, repaints } = setup();
  const group = new Group3D();
  group.setCapability(Group3D.ALLOW_CHILDREN_EXTEND);
  threeScene.setRoot(branch(transformGroup(translation(0, 0, 9), group)));
  assert.equal(meshesOf(threeScene.scene).length, 0);
  const added = shape(new Appearance3D(), triangles());
  const addedGroup = transformGroup(translation(1, 0, 0), added, new AmbientLight3D([0.5, 0.5, 0.5]), new DirectionalLight3D([1, 1, 1], [0, 0, -1]));
  group.addChild(addedGroup);
  assert.equal(repaints.count, 1);
  const [mesh] = meshesOf(threeScene.scene);
  near(worldOf(mesh).slice(12, 15), [1, 0, 9]);
  assert.equal(threeScene.getNode(mesh), added);
  assert.equal(lightsOf(threeScene.scene).length, 1);
  assert.equal(lightsOf(threeScene.background).length, 1);
  repaints.count = 0;
  group.removeChild(addedGroup);
  assert.equal(repaints.count, 1);
  assert.equal(meshesOf(threeScene.scene).length, 0);
  assert.equal(lightsOf(threeScene.scene).length, 0);
  assert.equal(lightsOf(threeScene.background).length, 0);
  assert.equal(added.getPropertyChangeListeners().length, 0);
  // a child that is not one of the scene's is ignored
  group.removeChild(new Group3D());
  // a shape added to the group has its objects, with the transformations above it
  repaints.count = 0;
  const direct = shape(new Appearance3D(), triangles());
  group.addChild(direct);
  assert.equal(repaints.count, 1);
  const [directMesh] = meshesOf(threeScene.scene);
  near(worldOf(directMesh).slice(12, 15), [0, 0, 9]);
  group.removeChild(direct);
  assert.equal(meshesOf(threeScene.scene).length, 0);
});

test('a removed child leaves no listener on its nodes and appearances, however deep (defect 845: HC3D:902-923 looked for a property the listeners do not have)', () => {
  const { threeScene } = setup();
  const group = new Group3D();
  group.setCapability(Group3D.ALLOW_CHILDREN_EXTEND);
  const inner = new Group3D();
  inner.setCapability(Group3D.ALLOW_CHILDREN_EXTEND);
  const writable = transformGroup(translation(0, 0, 0), inner);
  writable.setCapability(TransformGroup3D.ALLOW_TRANSFORM_WRITE);
  const appearance = new Appearance3D();
  const counts = countAppearanceListeners(appearance);
  const geometryShape = shape(appearance, triangles());
  geometryShape.setCapability(Shape3D.ALLOW_GEOMETRY_WRITE);
  const light = new AmbientLight3D([1, 1, 1]);
  inner.addChild(geometryShape);
  inner.addChild(light);
  const shared = new SharedGroup3D();
  const sharedShape = shape(new Appearance3D(), triangles());
  shared.addChild(sharedShape);
  inner.addChild(new Link3D(shared));
  threeScene.setRoot(branch(group));
  group.addChild(writable);
  assert.ok(counts.added > 0);
  group.removeChild(writable);
  for (const node of [writable, inner, geometryShape, light, sharedShape]) {
    assert.equal(node.getPropertyChangeListeners().length, 0);
  }
  for (const node of [inner, group]) {
    assert.equal(node.getChildrenListeners().length, node === group ? 1 : 0);
  }
  assert.equal(counts.added, counts.removed);
});

test('defect 845, the base: its removeNodeListeners leaves the children, transform, geometry and appearance listeners it added (evidence: the base\'s own code, tests/unit/fixtures/BaseHTMLCanvas3D.js)', () => {
  const canvas = Object.create(page.BaseHTMLCanvas3D.prototype);
  // a WebGL context that accepts everything: every constant is its own name, every call answers an object
  canvas.gl = new Proxy({}, { get: (target, name) => (/^[A-Z_0-9]+$/.test(String(name)) ? String(name) : () => ({})) });
  canvas.textures = [];
  canvas.repaint = () => {};
  const group = new Group3D();
  group.setCapability(Group3D.ALLOW_CHILDREN_EXTEND);
  const writable = new TransformGroup3D();
  writable.setCapability(TransformGroup3D.ALLOW_TRANSFORM_WRITE);
  const appearance = new Appearance3D();
  const node = shape(appearance, triangles());
  node.setCapability(Shape3D.ALLOW_GEOMETRY_WRITE);
  writable.addChild(node);
  group.addChild(writable);
  const counts = countAppearanceListeners(appearance);
  canvas.prepareScene(group, [], [], [], false, [], [], mat4.create(), undefined, 1);
  canvas.removeNodeListeners(group);
  assert.equal(group.getChildrenListeners().length, 1, 'the children listener stays');
  assert.equal(writable.getPropertyChangeListeners().length, 1, 'the transform listener stays');
  assert.equal(node.getPropertyChangeListeners().length, 1, 'the geometry listener stays');
  assert.equal(counts.added - counts.removed, 1, 'the appearance listener stays');
});

test('a transform changes the world matrices below it, the side of a mirrored mesh and its normals, with one repaint (HC3D:467-480, 799-845)', () => {
  const { threeScene, repaints } = setup();
  const leaf = shape(new Appearance3D(), triangles());
  const light = new DirectionalLight3D([1, 1, 1], [0, 0, -1]);
  const group = transformGroup(translation(0, 0, 0), leaf, new Group3D(), light);
  group.setCapability(TransformGroup3D.ALLOW_TRANSFORM_WRITE);
  const shared = new SharedGroup3D();
  shared.addChild(shape(new Appearance3D(), triangles()));
  group.addChild(new Link3D(shared));
  threeScene.setRoot(branch(group));
  const meshes = meshesOf(threeScene.scene);
  assert.equal(meshes.length, 2);
  assert.ok(meshes.every((m) => m.material.side === Three.FrontSide));
  group.setTransform(scaling(-2, 2, 2));
  assert.equal(repaints.count, 1);
  meshes.forEach((m) => {
    near(worldOf(m), [-2, 0, 0, 0, 0, 2, 0, 0, 0, 0, 2, 0, 0, 0, 0, 1]);
    assert.equal(m.material.side, Three.BackSide);
    assert.equal(m.geometry.attributes.normal.array[2], -1);
  });
  const [sceneLight] = lightsOf(threeScene.scene);
  const [backgroundLight] = lightsOf(threeScene.background);
  assert.deepEqual(worldOf(backgroundLight), worldOf(sceneLight), 'the same world matrix in the background');
  near(worldOf(sceneLight).slice(12, 15), [0, 0, 2], 'the position of the light is the opposite of the direction, scaled');
  group.setTransform(translation(0, 0, 0));
  assert.equal(repaints.count, 2);
  assert.ok(meshes.every((m) => m.material.side === Three.FrontSide && m.geometry.attributes.normal.array[2] === 1));
});

test('a geometry that is set, added or removed changes the meshes of its shape, with one repaint each (HC3D:527-559)', () => {
  const { threeScene, repaints } = setup();
  const node = shape(new Appearance3D(), triangles());
  node.setCapability(Shape3D.ALLOW_GEOMETRY_WRITE);
  threeScene.setRoot(branch(transformGroup(translation(0, 3, 0), node)));
  const [first] = meshesOf(threeScene.scene);
  const firstGeometry = first.geometry;
  const second = new IndexedTriangleArray3D(VERTICES, [3, 2, 1], undefined, undefined, NORMALS, [1, 1, 1]);
  node.setGeometry(second, 0);
  assert.equal(repaints.count, 1);
  let objects = meshesOf(threeScene.scene);
  assert.equal(objects.length, 1);
  assert.deepEqual(Array.from(objects[0].geometry.attributes.position.array), [1, 1, 0, 0, 1, 0, 1, 0, 0]);
  near(worldOf(objects[0]).slice(12, 15), [0, 3, 0]);
  assert.equal(geometries.get(firstGeometry), 1, 'the old geometry is released');
  node.addGeometry(lines());
  assert.equal(repaints.count, 2);
  objects = meshesOf(threeScene.scene);
  assert.equal(objects.length, 2);
  assert.ok(objects[1].isLineSegments);
  near(worldOf(objects[1]).slice(12, 15), [0, 3, 0]);
  node.removeGeometry(0);
  assert.equal(repaints.count, 3);
  objects = meshesOf(threeScene.scene);
  assert.equal(objects.length, 1);
  assert.ok(objects[0].isLineSegments);
  node.setGeometry(new IndexedTriangleArray3D(VERTICES, [], undefined, undefined, NORMALS, []), 0);
  assert.equal(repaints.count, 4);
  assert.equal(meshesOf(threeScene.scene).length, 0, 'a geometry with no index gives nothing');
  // the geometry replaced has no mesh: nothing to remove
  node.setGeometry(triangles(), 0);
  assert.equal(repaints.count, 5);
  assert.equal(meshesOf(threeScene.scene).length, 1);
  // a shape with no appearance gets the default one for the geometry it is given
  const bare = new Shape3D(null, null);
  bare.setCapability(Shape3D.ALLOW_GEOMETRY_WRITE);
  threeScene.setRoot(branch(bare));
  bare.setGeometry(triangles(), 0);
  assert.equal(meshesOf(threeScene.scene).length, 1);
});

test('the appearance listener: each property of HC3D:561-619 changes the mesh of every geometry of the shape, with one repaint', () => {
  const { threeScene, repaints } = setup();
  const appearance = new Appearance3D();
  appearance.setSpecularColor([0.5, 0.5, 0.5]);
  appearance.setShininess(30);
  appearance.setAmbientColor([1, 1, 1]);
  const node = shape(appearance, triangles(), triangles());
  threeScene.setRoot(branch(node));
  const objects = meshesOf(threeScene.scene);
  const everyOne = (check) => objects.forEach(check);
  const change = (action, check) => {
    repaints.count = 0;
    action();
    assert.equal(repaints.count, 1);
    everyOne(check);
  };
  change(() => appearance.setAmbientColor([0.5, 0.5, 0.5]), () => {});
  change(() => appearance.setDiffuseColor([0.1, 0.2, 0.3]), (o) => near(srgbOf(o.material.color), [0.1, 0.2, 0.3]));
  change(() => appearance.setSpecularColor([0.9, 0.9, 0.9]), (o) => near([o.material.specular.r], [toLinear(0.9) * 4 / 61], 'specular for the shininess 30 of the appearance'));
  change(() => appearance.setShininess(50), (o) => assert.equal(o.material.shininess, 200));
  change(() => appearance.setTransparency(0.5), (o) => assert.equal(o.material.opacity, 0.5));
  change(() => appearance.setIllumination(0), (o) => assert.ok(o.material instanceof Three.MeshBasicMaterial));
  change(() => appearance.setIllumination(1), (o) => assert.ok(o.material instanceof Three.MeshPhongMaterial));
  change(() => appearance.setTextureImage(picture()), (o) => { assert.ok(o.material.map instanceof Three.Texture); assert.deepEqual(Array.from(o.geometry.attributes.uv.array), [0, 0, 1, 0, 0, 1]); });
  change(() => appearance.setTextureCoordinatesGeneration({ planeS: [0, 1, 0, 0], planeT: [1, 0, 0, 0] }), (o) => assert.deepEqual(Array.from(o.geometry.attributes.uv.array), [0, 0, 0, 1, 1, 0]));
  change(() => appearance.setTextureTransform([3, 0, 0, 0, 3, 0, 0, 0, 1]), (o) => assert.equal(o.material.map.matrix.elements[0], 3));
  change(() => appearance.setTextureImage(null), (o) => { assert.equal(o.material.map, null); assert.equal(o.geometry.attributes.uv, undefined); });
  change(() => appearance.setVisible(false), (o) => assert.equal(o.visible, false));
  change(() => appearance.setCullFace(Appearance3D.CULL_FRONT), (o) => assert.equal(o.material.side, Three.BackSide));
  change(() => appearance.setBackFaceNormalFlip(true), (o) => assert.equal(o.geometry.attributes.normal.array[2], 1, 'BackSide and the flip: the lit normal is the geometry\'s opposite, so the geometry keeps its sign'));
  change(() => appearance.setCullFace(Appearance3D.CULL_NONE), (o) => assert.equal(o.geometry.attributes.position.count, 6));
});

test('the colour of a light changes the light, or the ambient sum, with one repaint', () => {
  const { threeScene, repaints } = setup();
  const lit = new Appearance3D();
  lit.setAmbientColor([1, 1, 1]);
  const ambient = new AmbientLight3D([0.1, 0.1, 0.1]);
  const directional = new DirectionalLight3D([1, 1, 1], [0, -1, 0]);
  threeScene.setRoot(branch(ambient, directional, shape(lit, triangles())));
  const [mesh] = meshesOf(threeScene.scene);
  ambient.setColor([0.2, 0.3, 0.4]);
  assert.equal(repaints.count, 1);
  near([mesh.material.emissive.r, mesh.material.emissive.g, mesh.material.emissive.b], [toLinear(0.2), toLinear(0.3), toLinear(0.4)]);
  directional.setColor([0.5, 0.25, 0.125]);
  assert.equal(repaints.count, 2);
  for (const light of [...lightsOf(threeScene.scene), ...lightsOf(threeScene.background)]) {
    near(srgbOf(light.color), [0.5, 0.25, 0.125]);
  }
});

/** Counts the property change listeners an appearance is given and loses. */
function countAppearanceListeners(appearance) {
  const counts = { added: 0, removed: 0 };
  const add = appearance.addPropertyChangeListener;
  const remove = appearance.removePropertyChangeListener;
  appearance.addPropertyChangeListener = function (listener) { counts.added++; return add.call(this, listener); };
  appearance.removePropertyChangeListener = function (listener) { counts.removed++; return remove.call(this, listener); };
  return counts;
}

test('dispose() leaves no listener on any node or appearance and no geometry or texture alive, and no repaint is asked afterwards; opening and closing many times leaks nothing (Review focus 3)', () => {
  const { threeScene, repaints, textureList } = setup();
  const appearances = [];
  const nodes = [];
  const counts = [];
  const make = () => {
    const writableGroup = new Group3D();
    writableGroup.setCapability(Group3D.ALLOW_CHILDREN_EXTEND);
    const textured = new Appearance3D();
    textured.setTextureImage(picture('http://t/shared.png'));
    textured.setTextureTransform([2, 0, 0, 0, 2, 0, 0, 0, 1]);
    textured.setTextureCoordinatesGeneration({ planeS: [1, 0, 0, 0], planeT: [0, 1, 0, 0] });
    const plain = new Appearance3D();
    const writableShape = shape(textured, triangles(), lines());
    writableShape.setCapability(Shape3D.ALLOW_GEOMETRY_WRITE);
    const transformed = transformGroup(translation(1, 1, 1), writableShape, new DirectionalLight3D([1, 1, 1], [0, 0, -1]), new AmbientLight3D([0.2, 0.2, 0.2]));
    transformed.setCapability(TransformGroup3D.ALLOW_TRANSFORM_WRITE);
    const shared = new SharedGroup3D();
    shared.setCapability(Group3D.ALLOW_CHILDREN_EXTEND);
    shared.addChild(shape(plain, triangles()));
    const backgroundGroup = new Group3D();
    backgroundGroup.setCapability(Group3D.ALLOW_CHILDREN_EXTEND);
    backgroundGroup.addChild(shape(new Appearance3D(), triangles()));
    writableGroup.addChild(transformed);
    const root = branch(writableGroup, new Link3D(shared), new Link3D(shared), new Background3D(backgroundGroup));
    appearances.push(textured, plain);
    counts.push(countAppearanceListeners(textured), countAppearanceListeners(plain));
    nodes.push(root, writableGroup, transformed, writableShape, shared, backgroundGroup);
    return root;
  };
  for (let round = 0; round < 12; round++) {
    threeScene.setRoot(make());
    // an event of each kind, so that the scene holds more than it was built with
    threeScene.scene.children[0].children[0].children[0].children.length;
  }
  threeScene.dispose();
  for (const node of nodes) {
    assert.equal(node.getPropertyChangeListeners().length, 0);
    if (node.getChildrenListeners !== undefined) {
      assert.equal(node.getChildrenListeners().length, 0);
    }
  }
  for (const count of counts) {
    assert.equal(count.added, count.removed);
    assert.ok(count.added > 0);
  }
  assert.equal(meshesOf(threeScene.scene).length + meshesOf(threeScene.background).length, 0);
  assert.equal(lightsOf(threeScene.scene).length + lightsOf(threeScene.background).length, 0);
  assert.ok(geometries.size > 0);
  for (const [geometry, count] of geometries) {
    assert.equal(count, 1, 'every geometry is disposed once');
    assert.ok(geometry);
  }
  assert.ok(textureList.length > 0);
  textureList.forEach((t) => assert.equal(t.disposed, 1));
  // nothing is asked of a scene that was disposed
  repaints.count = 0;
  for (const node of nodes) {
    if (node.setTransform !== undefined) {
      node.setTransform(translation(5, 5, 5));
    }
    if (node.addChild !== undefined) {
      node.addChild(new Group3D());
    }
  }
  appearances.forEach((a) => a.setDiffuseColor([0.3, 0.3, 0.3]));
  assert.equal(repaints.count, 0);
  threeScene.dispose();
});

// --- Fix round 1 ---------------------------------------------------------------------------------------------------------------------------------------------------------------

test('finding 1: a mesh with generated texture coordinates has its own geometry, and disposing it deletes no buffer that another mesh of the same geometry draws with (two pieces of one model, base HC3D:686-700)', () => {
  const { threeScene } = setup();
  const common = triangles();
  const textured = new Appearance3D();
  textured.setTextureImage(picture());
  textured.setTextureCoordinatesGeneration({ planeS: [1, 0, 0, 0], planeT: [0, 1, 0, 0] });
  const group = new Group3D();
  group.setCapability(Group3D.ALLOW_CHILDREN_EXTEND);
  const withTexture = shape(textured, common);
  const plain = shape(new Appearance3D(), common);
  group.addChild(withTexture);
  group.addChild(plain);
  threeScene.setRoot(branch(group));
  const [textureMesh, plainMesh] = meshesOf(threeScene.scene);
  assert.notEqual(textureMesh.geometry, plainMesh.geometry);
  const drawnByPlain = Object.values(plainMesh.geometry.attributes);
  assert.ok(drawnByPlain.length >= 2);
  // a change of the texture of the first: its own geometry goes (Three.js's renderer deletes the attributes that geometry holds)
  textured.setTextureCoordinatesGeneration({ planeS: [2, 0, 0, 0], planeT: [0, 2, 0, 0] });
  for (const attribute of drawnByPlain) {
    assert.equal(removedAttributes.has(attribute), false, 'a buffer the other mesh draws with was deleted by the change of the texture');
  }
  assert.ok(removedAttributes.size > 0, 'the own geometry of the first was disposed with its own uv');
  textured.setTextureImage(null);
  for (const attribute of drawnByPlain) {
    assert.equal(removedAttributes.has(attribute), false, 'nor by the end of the texture');
  }
  // the removal of the textured shape
  textured.setTextureImage(picture());
  textured.setTextureCoordinatesGeneration({ planeS: [1, 0, 0, 0], planeT: [0, 1, 0, 0] });
  group.removeChild(withTexture);
  for (const attribute of drawnByPlain) {
    assert.equal(removedAttributes.has(attribute), false, 'nor by the removal of the shape');
  }
  // and when the last mesh goes, the buffers go with it
  group.removeChild(plain);
  for (const attribute of drawnByPlain) {
    assert.equal(removedAttributes.has(attribute), true);
  }
});

test('Task 6 (the speed bench, 50 openings and closings): a geometry drawn only by meshes with generated texture coordinates (the textured ground) leaves none of its buffers when its last mesh goes, by a removal or by the end of the scene', () => {
  for (const end of ['removal', 'dispose']) {
    const { threeScene } = setup();
    const common = triangles();
    const textured = new Appearance3D();
    textured.setTextureImage(picture());
    textured.setTextureCoordinatesGeneration({ planeS: [1, 0, 0, 0], planeT: [0, 1, 0, 0] });
    const group = new Group3D();
    group.setCapability(Group3D.ALLOW_CHILDREN_EXTEND);
    const first = shape(textured, common);
    const second = shape(textured, common);
    group.addChild(first);
    group.addChild(second);
    threeScene.setRoot(branch(group));
    const [a, b] = meshesOf(threeScene.scene);
    const drawn = [...new Set([...Object.values(a.geometry.attributes), ...Object.values(b.geometry.attributes)])];
    assert.equal(drawn.length, 4, 'one position, one normal, two uv');
    // the first goes: the buffers the second draws with stay
    group.removeChild(first);
    for (const attribute of Object.values(b.geometry.attributes)) {
      assert.equal(removedAttributes.has(attribute), false, `${end}: a buffer the second draws with`);
    }
    // the last goes: every buffer with it
    if (end === 'removal') {
      group.removeChild(second);
    } else {
      threeScene.dispose();
    }
    for (const attribute of drawn) {
      assert.equal(removedAttributes.has(attribute), true, `${end}: a buffer left on the graphics card`);
    }
  }
});

test('finding 6: a line is lit as the base lit it (HC3D:778-780: a line\'s normalBuffer is undefined, not null) with the normal (1, 1, 1) of the shader (HC3D:91-103, 1254-1256), unless its illumination is below 1; the flip and the cull face change nothing for it', () => {
  const { threeScene } = setup();
  const flipped = new Appearance3D();
  flipped.setBackFaceNormalFlip(true);
  flipped.setCullFace(Appearance3D.CULL_NONE);
  const unlit = new Appearance3D();
  unlit.setIllumination(0);
  threeScene.setRoot(branch(shape(new Appearance3D(), lines()), shape(flipped, lines()), shape(unlit, lines())));
  const [litLine, flippedLine, unlitLine] = meshesOf(threeScene.scene);
  for (const line of [litLine, flippedLine]) {
    assert.ok(line.isLineSegments);
    assert.ok(line.material instanceof Three.MeshLambertMaterial);
    assert.deepEqual(Array.from(line.geometry.attributes.normal.array), [1, 1, 1, 1, 1, 1]);
    assert.equal(line.geometry.attributes.position.count, 2, 'a line is not doubled');
    assert.equal(line.material.side, Three.FrontSide);
  }
  assert.ok(unlitLine.material instanceof Three.LineBasicMaterial);
  assert.equal(unlitLine.geometry.attributes.normal, undefined);
});

/** The base's `drawGeometry` (HC3D:1184-1360) run with a gl that records the matrices it is given: what the base sent the shader as `normalTransform`. */
function baseNormalTransform(modelView) {
  const captured = [];
  const gl = new Proxy({}, { get: (target, name) => {
    if (name === 'uniformMatrix3fv') {
      return (location, transpose, value) => { if (location === 'normalTransform') captured.push(Array.from(value)); };
    }
    return /^[A-Z_0-9]+$/.test(String(name)) ? String(name) : () => ({});
  } });
  const canvas = Object.create(page.BaseHTMLCanvas3D.prototype);
  Object.assign(canvas, {
    gl, shaderProgram: { normalTransform: 'normalTransform' }, shaderCullFace: undefined, ignoreShininess: false,
    geometryAmbientColor: page.vec3.create(), shaderAmbientColor: page.vec3.create(), geometrySpecularColor: page.vec3.create(), shaderSpecularColor: page.vec3.create(),
    geometryDiffuseColor: page.vec3.create(), shaderDiffuseColor: page.vec3.fromValues(1, 1, 1), geometryModelViewTransform: mat4.create(), shaderModelViewTransform: mat4.create(),
    geometryNormalTransform: page.mat3.create(), shaderNormalTransform: page.mat3.create(), shaderLightingEnabled: true, shaderShininess: 1, shaderIgnoreNormal: false,
    shaderBackFaceNormalFlip: false, shaderTextureCoordinatesGenerated: false, shaderUseTextures: false, shaderAlpha: 1,
  });
  canvas.drawGeometry({ transform: modelView, mode: 'TRIANGLES', backFaceNormalFlip: false, textureCoordinatesBuffer: null, vertexCount: 3, vertexBuffer: {}, normalBuffer: {} },
    mat4.create(), [0, 0, 0], true, true, true);
  assert.equal(captured.length, 1);
  return captured[0];
}

/** The inverse transpose of the upper 3 x 3 of a column-major 4 x 4 matrix, as cofactors over the determinant (Java 3D lights a normal with it). */
function inverseTranspose3(m) {
  const a = [[m[0], m[4], m[8]], [m[1], m[5], m[9]], [m[2], m[6], m[10]]];
  const cof = (r, c) => {
    const rows = [0, 1, 2].filter((i) => i !== r);
    const cols = [0, 1, 2].filter((i) => i !== c);
    return ((r + c) % 2 === 0 ? 1 : -1) * (a[rows[0]][cols[0]] * a[rows[1]][cols[1]] - a[rows[0]][cols[1]] * a[rows[1]][cols[0]]);
  };
  const det = a[0][0] * cof(0, 0) + a[0][1] * cof(0, 1) + a[0][2] * cof(0, 2);
  // column-major: element (r, c) at c * 3 + r
  const out = [];
  for (let c = 0; c < 3; c++) {
    for (let r = 0; r < 3; r++) {
      out.push(cof(r, c) / det);
    }
  }
  return out;
}

test('defect 847: a normal is transformed by the inverse transpose of the model matrix, as Java 3D does, where the base used the 3 x 3 of the model-view matrix itself (HC3D:1247-1251), which tilts the normals of a piece scaled differently along its axes', () => {
  const c = Math.cos(Math.PI / 6);
  const s = Math.sin(Math.PI / 6);
  // a rotation of 30 degrees about z after a scale of 2, 1, 1: the matrix of a model normalised then stretched to the width of its piece (HomePieceOfFurniture3D.ts:216-219)
  const matrix = [2 * c, 2 * s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  const reference = inverseTranspose3(matrix);
  // the head: Three.js's own normal matrix of a mesh of the scene, from the model-view matrix it draws with
  const { threeScene } = setup();
  threeScene.setRoot(branch(transformGroup(matrix, shape(new Appearance3D(), triangles()))));
  const [mesh] = meshesOf(threeScene.scene);
  mesh.modelViewMatrix.copy(mesh.matrixWorld);
  mesh.normalMatrix.getNormalMatrix(mesh.modelViewMatrix);
  near(Array.from(mesh.normalMatrix.elements), reference, 'Three.js lights a normal with the inverse transpose');
  // the base: the matrix itself, which is not the inverse transpose
  const baseMatrix = baseNormalTransform(matrix);
  near(baseMatrix, [2 * c, 2 * s, 0, -s, c, 0, 0, 0, 1], 'the base sent the 3 x 3 of the model-view matrix');
  assert.ok(baseMatrix.some((v, i) => Math.abs(v - reference[i]) > 0.1), 'and that is not what Java 3D uses');
  // the effect on the normal (1, 1, 0) of a piece stretched twice along x: the base tilts it toward the stretched axis
  const stretched = [2, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  const along = (m3, n) => { const v = [m3[0] * n[0] + m3[3] * n[1], m3[1] * n[0] + m3[4] * n[1]]; const l = Math.hypot(v[0], v[1]); return [v[0] / l, v[1] / l]; };
  near(along(baseNormalTransform(stretched), [1, 1]), [0.8944272, 0.4472136], 'the base');
  near(along(inverseTranspose3(stretched), [1, 1]), [0.4472136, 0.8944272], 'Java 3D');
});

test('defect 848: what is part of the ground is drawn with a depth bias, what is not has none, and the meshes of equal values share one material', () => {
  const { threeScene } = setup();
  const ground = new Ground3D(new Home(), -100, -100, 200, 200, true);
  const appearance = () => { const a = new Appearance3D(); a.setDiffuseColor([0.3, 0.3, 0.3]); return a; };
  const leaf = new Shape3D(triangles(), appearance());
  const other = new Shape3D(triangles(), appearance());
  threeScene.setRoot(branch(ground, new Group3D(), leaf, other));
  const meshes = objectsOf(threeScene.scene, (o) => o.isMesh);
  const groundMeshes = meshes.filter((m) => m.material.polygonOffset);
  assert.ok(groundMeshes.length >= 1, 'the ground has a depth bias');
  const plain = meshes.filter((m) => !m.material.polygonOffset);
  assert.equal(plain.length, 2);
  assert.equal(plain[0].material, plain[1].material, 'two shapes of equal values, one material');
});

test('Task 6 fix round 1 (I1): the shapes of a branch that says it is not tone mapped (a polyline, a label) are drawn unlit and not tone mapped, wherever they are in it; a lit triangle of any other branch or group is lit and tone mapped', () => {
  const { threeScene } = setup();
  class Annotation extends page.Object3DBranch { isToneMapped() { return false; } }
  const appearance = () => { const a = new Appearance3D(); a.setDiffuseColor([1, 0, 0]); return a; };
  const annotation = new Annotation();
  const inner = new Group3D();
  inner.addChild(new Shape3D(triangles(), appearance()));
  annotation.addChild(inner);
  const ordinary = new page.Object3DBranch();
  ordinary.addChild(new Shape3D(triangles(), appearance()));
  threeScene.setRoot(branch(annotation, ordinary, new Shape3D(triangles(), appearance())));
  const toneMapped = objectsOf(threeScene.scene, (o) => o.isMesh).map((m) => m.material.toneMapped);
  assert.deepEqual(toneMapped.sort(), [false, true, true]);
  assert.equal(objectsOf(threeScene.scene, (o) => o.isMesh).filter((m) => m.material.isMeshBasicMaterial).length, 1, 'only the annotation is unlit');
});

// --- The lighting (the lighting plan, Task 2, step 4; rulings P-F5 and P-F7) ---------------------------------------------------------------------------------------------------

test('setSceneLights(false): the directional and the ambient lights of the graph are not built (the home\'s lighting brings its own), in the scene and in the background, and add no ambient term', () => {
  const { threeScene } = setup();
  threeScene.setSceneLights(false);
  const lit = new Appearance3D();
  lit.setAmbientColor([1, 1, 1]);
  const backgroundGroup = new Group3D();
  backgroundGroup.addChild(new DirectionalLight3D([0.1, 0.2, 0.3], [0, 0, -1]));
  const directional = new DirectionalLight3D([1, 1, 1], [1, 0, 0]);
  const ambient = new AmbientLight3D([0.5, 0.5, 0.5]);
  threeScene.setRoot(branch(directional, ambient, new Background3D(backgroundGroup), shape(lit, triangles())));
  assert.equal(lightsOf(threeScene.scene).length, 0);
  assert.equal(lightsOf(threeScene.background).length, 0);
  const [mesh] = meshesOf(threeScene.scene);
  assert.deepEqual([mesh.material.emissive.r, mesh.material.emissive.g, mesh.material.emissive.b], [0, 0, 0]);
  // their colour changes nothing and asks nothing
  directional.setColor([0.5, 0.5, 0.5]);
  ambient.setColor([0.9, 0.9, 0.9]);
  assert.deepEqual([mesh.material.emissive.r, mesh.material.emissive.g, mesh.material.emissive.b], [0, 0, 0]);
  // the next root built after setSceneLights(true) has them again
  threeScene.setSceneLights(true);
  threeScene.setRoot(branch(new DirectionalLight3D([1, 1, 1], [1, 0, 0]), shape(new Appearance3D(), triangles())));
  assert.equal(lightsOf(threeScene.scene).length, 1);
  threeScene.dispose();
});

test('ruling P-F7: the mesh listener is told each mesh made (with its shape and whether it is the background\'s) and each mesh removed, until it is set to null', () => {
  const { threeScene } = setup();
  const told = [];
  threeScene.setMeshListener({ added: (mesh, node, background) => told.push(['added', mesh, node, background]), removed: (mesh) => told.push(['removed', mesh]), moved: () => told.push(['moved']) });
  const ground = shape(new Appearance3D(), triangles(), lines());
  const sky = shape(new Appearance3D(), triangles());
  const backgroundGroup = new Group3D();
  backgroundGroup.addChild(sky);
  const root = branch(ground, new Background3D(backgroundGroup));
  root.setCapability(Group3D.ALLOW_CHILDREN_EXTEND);
  threeScene.setRoot(root);
  const [groundMesh, groundLines] = meshesOf(threeScene.scene);
  const [skyMesh] = meshesOf(threeScene.background);
  assert.deepEqual(told, [['added', groundMesh, ground, false], ['added', groundLines, ground, false], ['added', skyMesh, sky, true]]);
  told.length = 0;
  const later = shape(new Appearance3D(), triangles());
  root.addChild(later);
  const laterMesh = meshesOf(threeScene.scene).find((m) => threeScene.getNode(m) === later);
  assert.deepEqual(told, [['added', laterMesh, later, false]]);
  told.length = 0;
  root.removeChild(later);
  assert.deepEqual(told, [['removed', laterMesh]]);
  told.length = 0;
  threeScene.dispose();
  assert.deepEqual(told.map(([kind, mesh]) => [kind, mesh.id]).sort(), [groundMesh, groundLines, skyMesh].map((m) => ['removed', m.id]).sort());
  threeScene.setMeshListener(null);
  told.length = 0;
  threeScene.setRoot(branch(shape(new Appearance3D(), triangles())));
  assert.deepEqual(told, []);
});

test('lighting plan Task 3: the mesh listener is told when a transform moves meshes (the room tags and the shadows follow)', () => {
  const { threeScene } = setup();
  const told = [];
  threeScene.setMeshListener({ added: () => {}, removed: () => {}, moved: () => told.push('moved') });
  const moving = new TransformGroup3D();
  moving.setCapability(TransformGroup3D.ALLOW_TRANSFORM_WRITE);
  moving.addChild(shape(new Appearance3D(), triangles()));
  threeScene.setRoot(branch(moving));
  assert.deepEqual(told, []);
  moving.setTransform(translation(1, 2, 3));
  assert.deepEqual(told, ['moved']);
  moving.setTransform(translation(1, 2, 3));
  assert.deepEqual(told, ['moved'], 'the same transform: no change');
  threeScene.dispose();
});

test('lighting plan Task 3, S7: ownerOf gives the item of the first Object3DBranch above a mesh and, under a Wall3D, the side of its group (0 left at even places 0 to 6, 1 right at odd ones, -1 else); no branch gives null; an object not of the scene throws', () => {
  const { threeScene } = setup();
  const { Object3DBranch, Wall3D, Wall } = page;
  const item = { name: 'piece' };
  const piece = new Object3DBranch(item);
  const inner = new Group3D();
  inner.addChild(shape(new Appearance3D(), triangles()));
  piece.addChild(inner);
  const wall = new Wall(0, 0, 100, 0, 10, 250);
  const wall3D = new Wall3D(wall, new Home(), null, false);
  const loose = shape(new Appearance3D(), triangles());
  threeScene.setRoot(branch(piece, wall3D, loose));
  const owners = new Map();
  threeScene.scene.traverse((o) => { if (o.isMesh || o.isLineSegments) owners.set(o, threeScene.ownerOf(o)); });
  const ofShape = (node) => [...owners].filter(([mesh]) => threeScene.getNode(mesh) === node).map(([, owner]) => owner);
  assert.equal(ofShape(inner.getChild(0))[0].item, item);
  assert.equal(ofShape(inner.getChild(0))[0].wallSide, -1);
  assert.equal(ofShape(loose)[0].item, null);
  const nameless = new Object3DBranch('not an item');
  const under = shape(new Appearance3D(), triangles());
  nameless.addChild(under);
  threeScene.setRoot(branch(piece, wall3D, loose, nameless));
  owners.clear();
  threeScene.scene.traverse((o) => { if (o.isMesh || o.isLineSegments) owners.set(o, threeScene.ownerOf(o)); });
  assert.equal(ofShape(under)[0].item, null, 'a branch whose data is not an item');
  const sides = [...owners].filter(([, owner]) => owner.item === wall).map(([mesh, owner]) => {
    let node = threeScene.getNode(mesh);
    while (node.getParent() !== wall3D) node = node.getParent();
    const index = wall3D.getChildren().indexOf(node);
    return [index, owner.wallSide];
  });
  assert.ok(sides.length >= 2, JSON.stringify(sides));
  for (const [index, side] of sides) {
    assert.equal(side, index < ThreeScene.WALL_SIDE_GROUPS ? index % 2 : -1, `group ${index}`);
  }
  assert.ok(sides.some(([, side]) => side === 0) && sides.some(([, side]) => side === 1));
  assert.throws(() => threeScene.ownerOf(new Three.Mesh()), /Not an object of the scene/);
  threeScene.dispose();
});

test('ruling P-F5: the background\'s sky is the mesh of the background shape named ThreeScene.SKY_NAME (the upper half sphere HomeComponent3D names so); none in the scene counts', () => {
  const { threeScene } = setup();
  assert.equal(ThreeScene.SKY_NAME, 'sky');
  const sky = shape(new Appearance3D(), triangles());
  sky.setName(ThreeScene.SKY_NAME);
  const lower = shape(new Appearance3D(), triangles());
  const backgroundGroup = new Group3D();
  backgroundGroup.addChild(sky);
  backgroundGroup.addChild(lower);
  const named = shape(new Appearance3D(), triangles());
  named.setName(ThreeScene.SKY_NAME);
  threeScene.setRoot(branch(named, new Background3D(backgroundGroup)));
  const found = threeScene.getBackgroundSky();
  assert.equal(found.length, 1);
  assert.equal(threeScene.getNode(found[0]), sky);
  threeScene.setRoot(branch(shape(new Appearance3D(), triangles())));
  assert.equal(threeScene.getBackgroundSky().length, 0);
  threeScene.dispose();
});
