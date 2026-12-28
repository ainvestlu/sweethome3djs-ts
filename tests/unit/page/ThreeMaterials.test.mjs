// ThreeMaterials (sh3djs/src/three/ThreeMaterials.ts: the materials of the Three.js drawing; the plan "The 3D drawing on Three.js", Task 3, steps 2 and 3), against the base's drawing,
// `git show 841d2e0e:sh3djs/src/HTMLCanvas3D.js` (cited HC3D:<line>): what drawGeometry (HC3D:1184-1360) and the shader (HC3D:57-166) did with an appearance, and what its listener did with a change of
// the appearance (HC3D:561-619). The base's rules, in short:
//  - lit = (illumination unset or >= 1) and the geometry has normals (HC3D:778-780: `geometry.normalBuffer !== null`, which a line's undefined `normalBuffer` satisfies, so a line is lit too, with the normal (1, 1, 1) of the shader, HC3D:91-103 and 1254-1256); a lit geometry is lit by the ambient colour (the material's ambient colour times the
//    sum of the ambient lights, HC3D:1217-1222, and none with a texture) plus the diffuse colour times the directional lights, plus the specular colour when it and the shininess are set, unless the
//    shininess is ignored, and its three parts are above 0 (HC3D:1229-1240, shader 126-153); an unlit one is drawn in its diffuse colour (shader 155-156);
//  - a texture replaces the diffuse colour by white (HC3D:1265, shader 159-164); a transparency t gives alpha 1 - t, drawn blended with ONE, ONE_MINUS_SRC_ALPHA after the opaque ones (HC3D:1133-1139,
//    1141-1162), or not at all when it is 0 (HC3D:1139); a transparent texture image is drawn blended too (HC3D:1135-1137); a geometry that is not visible is not drawn (HC3D:1132);
//  - the faces: the base culls by the winding of the triangles on the screen, with cull BACK when the cull face is unset (HC3D:1186-1209, no correction for a mirror), and lights a triangle with its normal
//    as it is, or with the opposite when backFaceNormalFlip (shader 91-103), whichever face is drawn.
// Ours (rulings T3-T3-n, the report of the task): Three.js's own materials; a texture is not premultiplied at upload (the material premultiplies).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const page = loadCore({ three: true });
const { Three, Appearance3D, IndexedTriangleArray3D, IndexedLineArray3D, ThreeTextures, ThreeMaterials } = page;
const { CULL_NONE, CULL_BACK, CULL_FRONT } = Appearance3D;

const VERTICES = [[0, 0, 0], [1, 0, 0], [0, 1, 0]];
const NORMALS = [[0, 0, 1]];
const triangles = () => new IndexedTriangleArray3D(VERTICES, [0, 1, 2], undefined, undefined, NORMALS, [0, 0, 0]);
const trianglesWithoutNormals = () => new IndexedTriangleArray3D(VERTICES, [0, 1, 2]);
const lines = () => new IndexedLineArray3D(VERTICES, [0, 1]);

/** A texture image the test controls: loaded, with the `transparent` mark the texture manager gives. */
const image = (transparent = false, url = `u${Math.random()}`) => ({ url, width: 4, height: 4, transparent, addEventListener() {}, removeEventListener() {} });

/** The materials of a page, the repaints its textures ask, and a mesh made as the scene makes it. */
function setup() {
  const repaints = { count: 0 };
  const textures = new ThreeTextures(() => { repaints.count++; });
  const materials = new ThreeMaterials(textures);
  const make = (appearance, geometry = triangles(), matrixWorld = null) => {
    const material = materials.create(appearance, geometry);
    const mesh = geometry instanceof IndexedLineArray3D ? new Three.LineSegments(new Three.BufferGeometry(), material) : new Three.Mesh(new Three.BufferGeometry(), material);
    mesh.matrixAutoUpdate = false;
    if (matrixWorld !== null) {
      mesh.matrixWorld.fromArray(matrixWorld);
    }
    materials.bind(mesh);
    return mesh;
  };
  return { textures, materials, make, repaints };
}
const MIRROR = [-1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
/** What a Three.js colour holds is linear (Task 6, step 3: the model's sRGB values are converted when they are set): `colour` reads it back in sRGB, `linear` is the stored value. */
const colour = (c) => { const out = {}; c.getRGB(out, Three.SRGBColorSpace); return [out.r, out.g, out.b]; };
const linear = (c) => [c.r, c.g, c.b];
const toLinear = (v) => (v <= 0.04045 ? v * 0.0773993808 : Math.pow((v + 0.055) / 1.055, 2.4));
const near = (actual, expected, message) => {
  assert.equal(actual.length, expected.length, message);
  actual.forEach((v, i) => assert.ok(Math.abs(v - expected[i]) < 2e-5, `${message}: ${actual} != ${expected}`));
};
/** The specular colour part that gives Three.js's highlight (with its Fresnel term taken out, see `fresnelFree` below) the base's peak: f0 * 4 / (2 s + 1), since the peak of Blinn-Phong with the light's intensity PI is (n / 2 + 1) / 4 * specular and n = 4 s. */
const expectedSpecular = (f0, shininess) => toLinear(f0) * 4 / (2 * shininess + 1);
const disposedCount = (object) => {
  const state = { count: 0 };
  object.addEventListener('dispose', () => { state.count++; });
  return state;
};

test('the class follows the appearance and the geometry: Phong for lit triangles with a specular colour and a shininess (HC3D:1229-1240), Lambert for lit ones without, basic for the unlit, line for lines', () => {
  const { make } = setup();
  const phong = new Appearance3D();
  phong.setSpecularColor([0.5, 0.5, 0.5]);
  phong.setShininess(20);
  assert.ok(make(phong).material instanceof Three.MeshPhongMaterial);
  assert.ok(make(new Appearance3D()).material instanceof Three.MeshLambertMaterial);
  const noShininess = new Appearance3D();
  noShininess.setSpecularColor([1, 1, 1]);
  assert.ok(make(noShininess).material instanceof Three.MeshLambertMaterial);
  const noSpecular = new Appearance3D();
  noSpecular.setShininess(20);
  assert.ok(make(noSpecular).material instanceof Three.MeshLambertMaterial);
  for (const parts of [[0, 1, 1], [1, 0, 1], [1, 1, 0]]) {
    const black = new Appearance3D();
    black.setSpecularColor(parts);
    black.setShininess(20);
    assert.ok(make(black).material instanceof Three.MeshLambertMaterial, `a specular colour ${parts} has a part that is not above 0 (shader HC3D:131-136)`);
  }
  const unlit = new Appearance3D();
  unlit.setIllumination(0.5);
  assert.ok(make(unlit).material instanceof Three.MeshBasicMaterial);
  const lit = new Appearance3D();
  lit.setIllumination(1);
  assert.ok(make(lit).material instanceof Three.MeshLambertMaterial);
  assert.ok(make(new Appearance3D(), trianglesWithoutNormals()).material instanceof Three.MeshBasicMaterial);
  // a line is lit too (HC3D:778-780: its normalBuffer is undefined, which is not null; the shader lights it with the normal (1, 1, 1), HC3D:91-103), unless its illumination is below 1
  assert.ok(make(new Appearance3D(), lines()).material instanceof Three.MeshLambertMaterial);
  assert.ok(make(phong, lines()).material instanceof Three.MeshPhongMaterial);
  const textured = new Appearance3D();
  textured.setIllumination(0);
  assert.ok(make(textured, lines()).material instanceof Three.LineBasicMaterial);
});

test('a geometry whose normals were disposed or are empty is not lit (the buffer is null, HC3D:1029-1044)', () => {
  const { make } = setup();
  const geometry = triangles();
  geometry.disposeCoordinates();
  assert.ok(make(new Appearance3D(), geometry).material instanceof Three.MeshBasicMaterial);
  assert.ok(make(new Appearance3D(), new IndexedTriangleArray3D(VERTICES, [0, 1, 2], undefined, undefined, [], [])).material instanceof Three.MeshBasicMaterial);
});

test('ignoreShininess turns every Phong material into a Lambert one, and back (HC3D:1229)', () => {
  const { materials, make } = setup();
  const appearance = new Appearance3D();
  appearance.setSpecularColor([0.5, 0.5, 0.5]);
  appearance.setShininess(20);
  const mesh = make(appearance);
  const phong = mesh.material;
  assert.ok(phong instanceof Three.MeshPhongMaterial);
  materials.setIgnoreShininess(true);
  assert.ok(mesh.material instanceof Three.MeshLambertMaterial);
  assert.notEqual(mesh.material, phong);
  materials.setIgnoreShininess(true);
  const lambert = mesh.material;
  materials.setIgnoreShininess(false);
  assert.ok(mesh.material instanceof Three.MeshPhongMaterial);
  assert.notEqual(mesh.material, lambert);
  // the parameters that give Three.js's highlight the base's (shininess 4 s, specular (f0 * 4 / (2 s + 1) - p) / (1 - p): the test of the specular highlight below)
  near([mesh.material.shininess], [80], 'shininess');
  near(linear(mesh.material.specular), [expectedSpecular(0.5, 20), expectedSpecular(0.5, 20), expectedSpecular(0.5, 20)], 'specular');
  // a material made when the shininess is ignored is Lambert's from the start
  materials.setIgnoreShininess(true);
  assert.ok(make(appearance).material instanceof Three.MeshLambertMaterial);
});

test('the colours: the diffuse colour (white when unset), the emissive colour is the material ambient colour times the ambient light (HC3D:1217-1222), a line and an unlit mesh show the diffuse colour (shader 155-156)', () => {
  const { materials, make } = setup();
  const appearance = new Appearance3D();
  appearance.setDiffuseColor([0.2, 0.4, 0.6]);
  appearance.setAmbientColor([0.5, 0.25, 1]);
  const mesh = make(appearance);
  near(colour(mesh.material.color), [0.2, 0.4, 0.6], 'diffuse');
  near(colour(mesh.material.emissive), [0, 0, 0], 'no ambient light yet');
  materials.setAmbientLight([0.4, 0.8, 0.5]);
  near(linear(mesh.material.emissive), [toLinear(0.5) * toLinear(0.4), toLinear(0.25) * toLinear(0.8), toLinear(1) * toLinear(0.5)], 'ambient times the light, both converted to linear');
  // a material made after the light is lit by it
  near(linear(make(appearance).material.emissive), [toLinear(0.5) * toLinear(0.4), toLinear(0.25) * toLinear(0.8), toLinear(1) * toLinear(0.5)], 'made after');
  const bare = make(new Appearance3D());
  near(colour(bare.material.color), [1, 1, 1], 'white by default');
  near(colour(bare.material.emissive), [0, 0, 0], 'no ambient colour: no ambient term');
  const unlit = new Appearance3D();
  unlit.setIllumination(0);
  unlit.setDiffuseColor([0.1, 0.2, 0.3]);
  unlit.setAmbientColor([1, 1, 1]);
  near(colour(make(unlit).material.color), [0.1, 0.2, 0.3], 'unlit');
  const line = new Appearance3D();
  line.setDiffuseColor([0.9, 0.8, 0.7]);
  near(colour(make(line, lines()).material.color), [0.9, 0.8, 0.7], 'line');
});

test('Task 6, step 3: the colours of the model are sRGB and the material holds them linear, as Three.js converts them; a lit material is tone mapped, an unlit one, a line and a triangle with no normals (the sky) are not (they show the colour as it is)', () => {
  const { make, materials } = setup();
  const appearance = new Appearance3D();
  appearance.setDiffuseColor([0.5, 0.25, 1]);
  appearance.setAmbientColor([0.5, 0.5, 0.5]);
  appearance.setSpecularColor([0.5, 0.5, 0.5]);
  appearance.setShininess(20);
  const lit = make(appearance).material;
  near(linear(lit.color), [toLinear(0.5), toLinear(0.25), 1], 'diffuse, linear');
  near(colour(lit.color), [0.5, 0.25, 1], 'and sRGB again');
  near(linear(lit.specular), [toLinear(0.5) * 4 / 41, toLinear(0.5) * 4 / 41, toLinear(0.5) * 4 / 41], 'the specular colour is converted, then given the factor of the highlight');
  assert.equal(lit.toneMapped, true);
  const unlit = new Appearance3D();
  unlit.setIllumination(0);
  assert.equal(make(unlit).material.toneMapped, false, 'unlit');
  assert.equal(make(new Appearance3D(), lines()).material.toneMapped, false, 'line');
  // the same appearance on lit triangles of the background (the ground of the horizon) is tone mapped as the ground of the home is, so that no seam shows
  const geometry = new IndexedTriangleArray3D(VERTICES, [0, 1, 2], undefined, undefined, NORMALS, [0, 0, 0]);
  assert.equal(materials.create(appearance, geometry, false).toneMapped, true);
  assert.equal(materials.create(appearance, trianglesWithoutNormals(), false).toneMapped, false, 'no normals: not lit, as the sky');
  // Task 6 fix round 1 (I1): what the drawing says is shown as it is chosen (polylines, labels) is not lit (so not tone mapped), and is another material of the pool
  const asChosen = materials.create(appearance, geometry, false, false);
  assert.equal(asChosen.toneMapped, false);
  assert.ok(asChosen.isMeshBasicMaterial, 'not lit: its colour reaches the screen as it is');
  assert.notEqual(asChosen, materials.create(appearance, geometry, false));
  assert.equal(asChosen, materials.create(appearance, geometry, false, false), 'pooled by value');
  near(colour(asChosen.color), colour(lit.color), 'the same colours');
  const texture = new Appearance3D();
  texture.setTextureImage(image());
  assert.equal(make(texture).material.map.colorSpace, Three.SRGBColorSpace, 'a texture is sRGB');
});

test('a texture is the map, the colour is white and there is no ambient term (HC3D:1217-1222, 1265); a texture on a line is kept as a map', () => {
  const { make } = setup();
  const appearance = new Appearance3D();
  appearance.setDiffuseColor([0.2, 0.4, 0.6]);
  appearance.setAmbientColor([1, 1, 1]);
  appearance.setTextureImage(image());
  const mesh = make(appearance);
  assert.ok(mesh.material.map instanceof Three.Texture);
  near(colour(mesh.material.color), [1, 1, 1], 'white');
  near(colour(mesh.material.emissive), [0, 0, 0], 'no ambient');
  const line = new Appearance3D();
  line.setTextureImage(image());
  assert.ok(make(line, lines()).material.map instanceof Three.Texture);
  assert.equal(make(new Appearance3D()).material.map, null);
});

test('the texture transformation is the map\'s matrix, and the same image gives the same texture to two materials', () => {
  const { make } = setup();
  const picture = image(false, 'http://t/a.png');
  const a = new Appearance3D();
  a.setTextureImage(picture);
  a.setTextureTransform([0, 1, 0, -1, 0, 0, 0.5, 0.5, 1]);
  const b = new Appearance3D();
  b.setTextureImage(picture);
  near(Array.from(make(a).material.map.matrix.elements), [0, 1, 0, -1, 0, 0, 0.5, 0.5, 1], 'matrix');
  const first = make(b).material.map;
  assert.equal(make(b).material.map, first);
});

test('transparency: a transparency t above 0, or a transparent image, makes the material transparent with premultiplied blending and the opacity 1 - t (HC3D:1133-1162); t = 1 is not drawn (HC3D:1139)', () => {
  const { make } = setup();
  const opaque = make(new Appearance3D()).material;
  assert.equal(opaque.transparent, false);
  assert.equal(opaque.premultipliedAlpha, false);
  assert.equal(opaque.opacity, 1);
  assert.equal(opaque.visible, true);
  const half = new Appearance3D();
  half.setTransparency(0.25);
  const material = make(half).material;
  assert.equal(material.transparent, true);
  assert.equal(material.premultipliedAlpha, true);
  near([material.opacity], [0.75], 'opacity');
  assert.equal(material.visible, true);
  assert.equal(material.blending, 1, "NormalBlending: with premultipliedAlpha Three.js blends ONE, ONE_MINUS_SRC_ALPHA");
  const gone = new Appearance3D();
  gone.setTransparency(1);
  assert.equal(make(gone).material.visible, false);
  const glass = new Appearance3D();
  glass.setTextureImage(image(true));
  const leaf = make(glass).material;
  assert.equal(leaf.transparent, true);
  assert.equal(leaf.premultipliedAlpha, true);
  assert.equal(leaf.opacity, 1);
  const solid = new Appearance3D();
  solid.setTextureImage(image(false));
  assert.equal(make(solid).material.transparent, false);
  const zero = new Appearance3D();
  zero.setTransparency(0);
  assert.equal(make(zero).material.transparent, false);
});

test('a shape that is not visible is not drawn (HC3D:1132), and a mesh is shown again when it becomes visible', () => {
  const { materials, make } = setup();
  const appearance = new Appearance3D();
  appearance.setVisible(false);
  const mesh = make(appearance);
  assert.equal(mesh.visible, false);
  appearance.setVisible(true);
  materials.update(mesh, 'VISIBLE');
  assert.equal(mesh.visible, true);
});

test('every property name of the base\'s appearance listener (HC3D:561-619) gives the mesh the material of its new values and leaves the material it shared as it was, and the name of nothing changes nothing', () => {
  const { materials, make } = setup();
  const appearance = new Appearance3D();
  appearance.setSpecularColor([0.5, 0.5, 0.5]);
  appearance.setShininess(20);
  appearance.setDiffuseColor([0.2, 0.2, 0.2]);
  appearance.setAmbientColor([1, 1, 1]);
  const mesh = make(appearance);
  materials.setAmbientLight([1, 1, 1]);
  // a second mesh of the same values shares the material, and none of the changes below touches it
  const twin = new Appearance3D();
  twin.setSpecularColor([0.5, 0.5, 0.5]);
  twin.setShininess(20);
  twin.setDiffuseColor([0.2, 0.2, 0.2]);
  twin.setAmbientColor([1, 1, 1]);
  const sibling = make(twin);
  const shared = sibling.material;
  assert.equal(mesh.material, shared, 'equal values, one material');
  const frozen = JSON.stringify(shared.toJSON());
  let material = mesh.material;
  const changed = (name, change, check) => {
    change();
    materials.update(mesh, name);
    material = mesh.material;
    assert.equal(sibling.material, shared, `${name}: the other mesh keeps its material`);
    assert.equal(JSON.stringify(shared.toJSON()), frozen, `${name}: a shared material is never changed`);
    check();
  };
  changed('AMBIENT_COLOR', () => appearance.setAmbientColor([0.5, 0.5, 0.5]), () => near(colour(material.emissive), [0.5, 0.5, 0.5], 'ambient'));
  changed('DIFFUSE_COLOR', () => appearance.setDiffuseColor([0.7, 0.6, 0.5]), () => near(colour(material.color), [0.7, 0.6, 0.5], 'diffuse'));
  changed('SPECULAR_COLOR', () => appearance.setSpecularColor([0.9, 0.8, 0.7]), () => near(linear(material.specular), [expectedSpecular(0.9, 20), expectedSpecular(0.8, 20), expectedSpecular(0.7, 20)], 'specular for the shininess 20 the appearance has at this point'));
  changed('SHININESS', () => appearance.setShininess(64), () => near([material.shininess], [256], 'shininess'));
  changed('TRANSPARENCY', () => appearance.setTransparency(0.5), () => { assert.equal(material.transparent, true); near([material.opacity], [0.5], 'opacity'); });
  changed('TRANSPARENCY', () => appearance.setTransparency(undefined), () => { assert.equal(material.transparent, false); near([material.opacity], [1], 'opacity'); });
  changed('TEXTURE_IMAGE', () => appearance.setTextureImage(image()), () => { assert.ok(material.map instanceof Three.Texture); near(colour(material.color), [1, 1, 1], 'white'); });
  const first = mesh.material.map;
  changed('TEXTURE_TRANSFORM', () => appearance.setTextureTransform([2, 0, 0, 0, 2, 0, 0, 0, 1]), () => { assert.notEqual(material.map, first); near(Array.from(material.map.matrix.elements), [2, 0, 0, 0, 2, 0, 0, 0, 1], 'matrix'); });
  changed('TEXTURE_IMAGE', () => appearance.setTextureImage(null), () => { assert.equal(material.map, null); near(colour(material.color), [0.7, 0.6, 0.5], 'diffuse again'); });
  changed('TEXTURE_COORDINATES_GENERATION', () => appearance.setTextureCoordinatesGeneration({ planeS: [1, 0, 0, 0], planeT: [0, 1, 0, 0] }), () => {});
  changed('VISIBLE', () => appearance.setVisible(false), () => assert.equal(mesh.visible, false));
  changed('CULL_FACE', () => appearance.setCullFace(CULL_FRONT), () => assert.equal(material.side, Three.BackSide));
  changed('BACK_FACE_NORMAL_FLIP', () => appearance.setBackFaceNormalFlip(true), () => assert.equal(material.side, Three.BackSide));
  // the class changes with the illumination, the specular colour and the shininess
  appearance.setIllumination(0);
  materials.update(mesh, 'ILLUMINATION');
  assert.ok(mesh.material instanceof Three.MeshBasicMaterial);
  assert.notEqual(mesh.material, shared);
  const basic = mesh.material;
  near(colour(basic.color), [0.7, 0.6, 0.5], 'diffuse of the new material');
  assert.equal(basic.visible, true);
  appearance.setIllumination(1);
  materials.update(mesh, 'ILLUMINATION');
  assert.ok(mesh.material instanceof Three.MeshPhongMaterial);
  appearance.setShininess(undefined);
  materials.update(mesh, 'SHININESS');
  assert.ok(mesh.material instanceof Three.MeshLambertMaterial);
  appearance.setShininess(5);
  materials.update(mesh, 'SHININESS');
  assert.ok(mesh.material instanceof Three.MeshPhongMaterial);
  appearance.setSpecularColor(undefined);
  materials.update(mesh, 'SPECULAR_COLOR');
  assert.ok(mesh.material instanceof Three.MeshLambertMaterial);
  // unknown names, and a mesh the materials did not make, change nothing
  const kept = mesh.material;
  materials.update(mesh, 'NAME');
  assert.equal(mesh.material, kept);
  materials.update(new Three.Mesh(new Three.BufferGeometry(), new Three.MeshBasicMaterial()), 'VISIBLE');
});

test('a material replaced by a change of class goes with its mesh and the old one is disposed when no other mesh shows it; the texture follows', () => {
  const { materials, make } = setup();
  const appearance = new Appearance3D();
  appearance.setTextureImage(image());
  const mesh = make(appearance);
  const map = mesh.material.map;
  const old = mesh.material;
  const oldDisposed = disposedCount(old);
  appearance.setIllumination(0);
  materials.update(mesh, 'ILLUMINATION');
  assert.equal(oldDisposed.count, 1);
  assert.equal(mesh.material.map, map);
});

test('release: the material is disposed and its texture released at the last use; the materials forget the mesh', () => {
  const { materials, make } = setup();
  const picture = image(false, 'http://t/b.png');
  const appearance = new Appearance3D();
  appearance.setTextureImage(picture);
  const a = make(appearance);
  const b = make(appearance);
  const map = a.material.map;
  assert.equal(b.material, a.material, 'one material for the two meshes');
  assert.equal(b.material.map, map);
  const mapDisposed = disposedCount(map);
  const aMaterial = disposedCount(a.material);
  materials.release(a);
  assert.equal(aMaterial.count, 0, 'the other mesh still shows it');
  assert.equal(mapDisposed.count, 0);
  materials.release(b);
  assert.equal(aMaterial.count, 1);
  assert.equal(mapDisposed.count, 1);
  materials.release(b);
  materials.update(a, 'VISIBLE');
  materials.bind(a);
  assert.equal(materials.orientationOf(a).doubled, false);
});

test('pooled by value: meshes whose appearances give the same values share one material, and any value that changes the drawing gives another', () => {
  const { materials, make } = setup();
  const plain = () => { const a = new Appearance3D(); a.setDiffuseColor([0.3, 0.4, 0.5]); a.setAmbientColor([0.1, 0.1, 0.1]); return a; };
  const base = make(plain());
  assert.equal(make(plain()).material, base.material, 'equal values');
  assert.equal(make(plain(), triangles(), MIRROR).material.side, Three.BackSide);
  assert.notEqual(make(plain(), triangles(), MIRROR).material, base.material, 'the side');
  const other = (change) => { const a = plain(); change(a); return make(a).material; };
  for (const [name, change] of [
    ['diffuse', (a) => a.setDiffuseColor([0.3, 0.4, 0.6])],
    ['ambient', (a) => { materials.setAmbientLight([1, 1, 1]); a.setAmbientColor([0.2, 0.1, 0.1]); }],
    ['transparency', (a) => a.setTransparency(0.25)],
    ['specular and shininess', (a) => { a.setSpecularColor([0.5, 0.5, 0.5]); a.setShininess(10); }],
    ['unlit', (a) => a.setIllumination(0)],
    ['texture', (a) => a.setTextureImage(image())]
  ]) {
    assert.notEqual(other(change), base.material, name);
  }
  // two textures of the same image and transformation, and of the same image with another transformation
  const picture = image(false, 'http://t/pooled.png');
  const textured = (transform) => { const a = plain(); a.setTextureImage(picture); a.setTextureTransform(transform); return make(a).material; };
  assert.equal(textured([1, 0, 0, 0, 1, 0, 0, 0, 1]), textured([1, 0, 0, 0, 1, 0, 0, 0, 1]));
  assert.notEqual(textured([1, 0, 0, 0, 1, 0, 0, 0, 1]), textured([2, 0, 0, 0, 2, 0, 0, 0, 1]));
  // an unlit line and an unlit mesh are of another class, so they do not share
  const unlit = () => { const a = plain(); a.setIllumination(0); return a; };
  assert.notEqual(make(unlit(), lines()).material, make(unlit()).material);
});

test('copy on write: an appearance that changes gives its mesh the pooled material of the new values, and the meshes that share the old one are untouched', () => {
  const { materials, make } = setup();
  const make1 = () => { const a = new Appearance3D(); a.setDiffuseColor([0.3, 0.4, 0.5]); return a; };
  const first = make1();
  const meshes = [make(first), make(make1()), make(make1())];
  const old = meshes[0].material;
  assert.deepEqual(meshes.map((m) => m.material === old), [true, true, true]);
  first.setDiffuseColor([0.9, 0.9, 0.9]);
  materials.update(meshes[0], 'DIFFUSE_COLOR');
  assert.notEqual(meshes[0].material, old);
  near(colour(meshes[0].material.color), [0.9, 0.9, 0.9], 'the changed mesh');
  near(colour(old.color), [0.3, 0.4, 0.5], 'the shared material');
  assert.equal(meshes[1].material, old);
  assert.equal(meshes[2].material, old);
  // the mesh that changes back finds the pooled material again, and the one nobody shows is freed
  const gone = disposedCount(meshes[0].material);
  first.setDiffuseColor([0.3, 0.4, 0.5]);
  materials.update(meshes[0], 'DIFFUSE_COLOR');
  assert.equal(meshes[0].material, old);
  assert.equal(gone.count, 1, 'the material no mesh shows any more is disposed');
});

test('the ambient light changes the emissive colour of the meshes without touching a material that others share: each mesh gets the pooled material of its new value', () => {
  const { materials, make } = setup();
  const appearance = () => { const a = new Appearance3D(); a.setAmbientColor([0.5, 0.5, 0.5]); return a; };
  const a = make(appearance());
  const b = make(appearance());
  assert.equal(a.material, b.material);
  materials.setAmbientLight([0.5, 1, 1]);
  assert.equal(a.material, b.material);
  near(linear(a.material.emissive), [toLinear(0.5) * toLinear(0.5), toLinear(0.5), toLinear(0.5)].map((v, i) => i === 0 ? v : toLinear(0.5) * toLinear(1)), 'the light');
});

test('the ground\'s depth bias: a surface made with the depth bias has a polygon offset, is not pooled with the same values without it, and an unbiased one has none', () => {
  const { materials } = setup();
  const appearance = () => { const a = new Appearance3D(); a.setDiffuseColor([0.3, 0.4, 0.5]); return a; };
  const made = (bias) => {
    const material = materials.create(appearance(), triangles(), bias);
    const mesh = new Three.Mesh(new Three.BufferGeometry(), material);
    materials.bind(mesh);
    return mesh.material;
  };
  const biased = made(true);
  assert.equal(biased.polygonOffset, true);
  assert.equal(biased.polygonOffsetFactor, ThreeMaterials.DEPTH_BIAS_FACTOR);
  assert.equal(biased.polygonOffsetUnits, ThreeMaterials.DEPTH_BIAS_UNITS);
  assert.equal(made(true), biased);
  const plain = made(false);
  assert.notEqual(plain, biased);
  assert.equal(plain.polygonOffset, false);
});

// --- Step 3: sides and normals ----------------------------------------------------------------------------------------------------------------------------------------------------

/** Whether the faces seen with the winding `winding` ('ccw' or 'cw') on the screen are drawn by the base: cull BACK hides the clockwise ones, cull FRONT the counter-clockwise ones (HC3D:1186-1209), cull NONE none. */
const baseDraws = (cull, winding) => cull === CULL_NONE || (cull === CULL_BACK ? winding === 'ccw' : winding === 'cw');
/** The same for Three.js: its front faces have the winding `frontFace` of the GL state, which is turned to clockwise for a world matrix of a negative determinant (WebGLRenderer renderObject: setFlipSided). */
const threeDraws = (side, determinant, winding) => {
  const front = winding === (determinant < 0 ? 'cw' : 'ccw');
  return side === Three.DoubleSide || (side === Three.FrontSide ? front : !front);
};
/** The winding on the screen of a triangle whose winding in its own space is counter-clockwise from its front, seen from the front or from the back, under a mirror or not. */
const screenWinding = (fromFront, mirrored) => (fromFront !== mirrored ? 'ccw' : 'cw');

for (const cull of [undefined, CULL_BACK, CULL_FRONT, CULL_NONE]) {
  for (const flip of [false, true]) {
    for (const mirrored of [false, true]) {
      for (const lit of [true, false]) {
        const name = `cull ${cull === undefined ? 'unset' : ['NONE', 'BACK', 'FRONT'][cull]}, normal flip ${flip}, ${mirrored ? 'mirrored' : 'not mirrored'}, ${lit ? 'lit' : 'unlit'}`;
        test(`the visible side and the lit normal are the base's: ${name}`, () => {
          const { materials, make } = setup();
          const appearance = new Appearance3D();
          appearance.setCullFace(cull);
          appearance.setBackFaceNormalFlip(flip);
          if (!lit) {
            appearance.setIllumination(0);
          }
          const mesh = make(appearance, triangles(), mirrored ? MIRROR : null);
          const determinant = mesh.matrixWorld.determinant();
          assert.equal(determinant < 0, mirrored);
          const orientation = materials.orientationOf(mesh);
          assert.equal(mesh.material.side, orientation.side);
          const effective = cull === undefined ? CULL_BACK : cull;
          for (const fromFront of [true, false]) {
            const winding = screenWinding(fromFront, mirrored);
            // the triangle's own winding is counter-clockwise from its front; a doubled geometry also holds it reversed, which Three.js draws from the back
            const own = threeDraws(mesh.material.side, determinant, winding);
            const reversed = orientation.doubled ? threeDraws(mesh.material.side, determinant, winding === 'ccw' ? 'cw' : 'ccw') : false;
            assert.equal(own || reversed, baseDraws(effective, winding), `drawn ${fromFront ? 'from the front' : 'from the back'}`);
            if (lit && (own || reversed)) {
              // the normal Three.js lights with: the geometry's, times -1 for BackSide (defaultnormal_vertex FLIP_SIDED) and -1 when the geometry is negated
              const sign = (own ? (mesh.material.side === Three.BackSide ? -1 : 1) : 1) * (orientation.negated ? -1 : 1);
              assert.equal(sign, flip ? -1 : 1, `lit normal ${fromFront ? 'from the front' : 'from the back'}`);
            }
          }
          assert.equal(orientation.doubled, lit && effective === CULL_NONE);
          assert.equal(orientation.negated && !lit, false);
          if (!lit && effective === CULL_NONE) {
            assert.equal(mesh.material.side, Three.DoubleSide);
          }
        });
      }
    }
  }
}

test('the side is set again when the world matrix changes: update(mesh, "CULL_FACE") follows the determinant', () => {
  const { materials, make } = setup();
  const appearance = new Appearance3D();
  const mesh = make(appearance);
  assert.equal(mesh.material.side, Three.FrontSide);
  mesh.matrixWorld.fromArray(MIRROR);
  materials.update(mesh, 'CULL_FACE');
  assert.equal(mesh.material.side, Three.BackSide);
  mesh.matrixWorld.identity();
  materials.update(mesh, 'CULL_FACE');
  assert.equal(mesh.material.side, Three.FrontSide);
  // a zero determinant is not a mirror
  mesh.matrixWorld.fromArray([0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  materials.update(mesh, 'CULL_FACE');
  assert.equal(mesh.material.side, Three.FrontSide);
});

test('ThreeMaterials.orientation is pure: the table of the base (cull, flip, lit, mirrored) gives the side, the sign of the normals and the doubling', () => {
  const o = (cull, flip, lit, mirrored) => { const r = ThreeMaterials.orientation(cull, flip, lit, mirrored); return [r.side === Three.FrontSide ? 'front' : r.side === Three.BackSide ? 'back' : 'double', r.negated, r.doubled]; };
  assert.deepEqual(o(CULL_BACK, false, true, false), ['front', false, false]);
  assert.deepEqual(o(CULL_BACK, true, true, false), ['front', true, false]);
  assert.deepEqual(o(CULL_BACK, false, true, true), ['back', true, false]);
  assert.deepEqual(o(CULL_BACK, true, true, true), ['back', false, false]);
  assert.deepEqual(o(CULL_FRONT, false, true, false), ['back', true, false]);
  assert.deepEqual(o(CULL_FRONT, true, true, false), ['back', false, false]);
  assert.deepEqual(o(CULL_FRONT, false, true, true), ['front', false, false]);
  assert.deepEqual(o(CULL_NONE, false, true, false), ['front', false, true]);
  assert.deepEqual(o(CULL_NONE, true, true, true), ['front', true, true]);
  assert.deepEqual(o(CULL_NONE, true, false, true), ['double', false, false]);
  assert.deepEqual(o(undefined, false, false, true), ['back', false, false]);
});

test('a texture whose image is still decoding is drawn with the diffuse colour, as the base did (HC3D:1266-1269, 1320-1322), then with the map once it is there, with one repaint (fix round 1, finding 5)', () => {
  const { make, repaints } = setup();
  const listeners = [];
  const loading = { url: 'http://t/late.png', width: 0, height: 0, transparent: false,
    addEventListener(type, listener) { listeners.push(listener); }, removeEventListener() {},
    finish() { this.width = this.height = 4; listeners.forEach((l) => l()); } };
  const appearance = new Appearance3D();
  appearance.setDiffuseColor([0.2, 0.4, 0.6]);
  appearance.setAmbientColor([1, 1, 1]);
  appearance.setTextureImage(loading);
  const mesh = make(appearance);
  assert.equal(mesh.material.map, null);
  near(colour(mesh.material.color), [0.2, 0.4, 0.6], 'the diffuse colour while the image decodes');
  // the base drew no ambient term for a geometry that has a texture, loaded or not (HC3D:1217-1222: geometry.texture === undefined)
  near(colour(mesh.material.emissive), [0, 0, 0], 'no ambient term, as with a texture');
  loading.finish();
  assert.ok(mesh.material.map instanceof Three.Texture);
  assert.ok(mesh.material.map.version > 0);
  near(colour(mesh.material.color), [1, 1, 1], 'white with the map');
  assert.equal(repaints.count, 1);
});

/** The highlight of the base's shader for N = V = (0, 0, 1) and a light at the angle `theta` from N: reflect(-L, N).E is cos(theta) (HC3D:145-146, no factor for N.L), times the specular colour. */
const baseHighlight = (theta, shininess, specular) => specular * Math.pow(Math.max(Math.cos(theta), 0), shininess);
/** The highlight of Three.js r187 for the same geometry, written from its shaders (bsdfs.glsl.js BRDF_BlinnPhong with `F = specularColor` as the material's patch makes it, D_BlinnPhong, G_BlinnPhong_Implicit; lights_phong_pars_fragment.glsl.js RE_Direct_BlinnPhong), with the light colour times the intensity PI of the scene. */
const threeHighlight = (theta, shininess, specular) => {
  const dotNL = Math.max(Math.cos(theta), 0);
  const dotNH = Math.cos(theta / 2);
  const D = (1 / Math.PI) * (shininess / 2 + 1) * Math.pow(dotNH, shininess);
  return Math.PI * dotNL * specular * 0.25 * D;
};
/** The angle (degrees) at which a highlight falls to half its peak. */
const halfWidth = (highlight) => {
  let low = 0;
  let high = Math.PI / 2;
  for (let i = 0; i < 60; i++) {
    const middle = (low + high) / 2;
    if (highlight(middle) > highlight(0) / 2) low = middle; else high = middle;
  }
  return low * 180 / Math.PI;
};

test('fix round 1, finding 1: the highlight of the material is the base\'s at the peak and, at the shininess values 1, 16, 64 and 128 and the angles 0, 30, 60 and 90 degrees off the view, never above it by more than the N.L factor and Blinn\'s lobe allow (base formula HC3D:144-153 against r187 with the material\'s own parameters)', () => {
  const { make } = setup();
  for (const shininess of [1, 16, 64, 128]) {
    const appearance = new Appearance3D();
    appearance.setSpecularColor([0.5, 0.5, 0.5]);
    appearance.setShininess(shininess);
    const material = make(appearance).material;
    // the highlight is added to the light in linear space: the base's peak, 0.5 in its own (display) space, is its linear value here
    const base = (theta) => baseHighlight(theta, shininess, toLinear(0.5));
    const head = (theta) => threeHighlight(theta, material.shininess, material.specular.r);
    assert.ok(Math.abs(head(0) / base(0) - 1) < 1e-9, `the peak at shininess ${shininess}: ${head(0)} against ${base(0)}`);
    assert.ok(Math.abs(halfWidth(head) / halfWidth(base) - 1) < (shininess === 1 ? 0.3 : 0.03), `the half-width at shininess ${shininess}`);
    for (const degrees of [30, 60, 90]) {
      const theta = degrees * Math.PI / 180;
      // never brighter than the base's peak (the white streaks of the first Task 4 pictures were 2 to 3 times it), and never above the base's value by more than 0.5 (the peak)
      assert.ok(head(theta) <= base(0) + 1e-9, `${degrees} degrees at shininess ${shininess}: ${head(theta)} above the peak ${base(0)}`);
      assert.ok(head(theta) - base(theta) < toLinear(0.5) * 0.5, `${degrees} degrees at shininess ${shininess}: ${head(theta)} against ${base(theta)}`);
      // the normal on the half vector (the mirror case: the base's reflection is the view, so its highlight is its peak whatever the angle): Three.js's has the N.L factor
      // cos(theta / 2) and nothing else, no Fresnel growth (it was 1.12 times the peak at 90 degrees for shininess 128 before the patch)
      const mirror = Math.PI * Math.cos(theta / 2) * material.specular.r * 0.25 * (1 / Math.PI) * (material.shininess / 2 + 1);
      assert.ok(Math.abs(mirror / base(0) - Math.cos(theta / 2)) < 1e-9, `the mirror case at ${degrees} degrees and shininess ${shininess}: ${mirror}`);
    }
  }
});

test('fix round 1, finding 1: the Phong materials draw Three.js\'s Blinn-Phong highlight without its Fresnel term: the shader patch finds its one line in the bsdfs chunk of r187, and the program cache key names the variant', () => {
  const { make } = setup();
  const line = 'vec3 F = F_Schlick( specularColor, 1.0, dotVH );';
  const chunk = Three.ShaderChunk.bsdfs;
  assert.equal(Three.REVISION, '187', 'the chunk text below is r187\'s: a new Three.js needs this patch looked at');
  assert.equal(chunk.split(line).length - 1, 1, 'the line is in the chunk exactly once');
  const appearance = new Appearance3D();
  appearance.setSpecularColor([0.5, 0.5, 0.5]);
  appearance.setShininess(20);
  const material = make(appearance).material;
  const shader = { fragmentShader: '#include <common>\n#include <bsdfs>\nvoid main() {}' };
  material.onBeforeCompile(shader);
  assert.ok(!shader.fragmentShader.includes('#include <bsdfs>'), 'the chunk is replaced');
  assert.ok(shader.fragmentShader.includes('vec3 F = specularColor;'));
  assert.ok(!shader.fragmentShader.includes(line));
  assert.ok(shader.fragmentShader.includes('#include <common>'), 'the rest of the shader is as it was');
  assert.equal(typeof material.customProgramCacheKey(), 'string');
  assert.ok(material.customProgramCacheKey().length > 0);
  // a shader without the include is a failure of the patch, not a silent white highlight
  assert.throws(() => material.onBeforeCompile({ fragmentShader: 'void main() {}' }), /bsdfs/);
});

test('fix round 1, finding 1: a Three.js whose bsdfs chunk lacks the line, or has it twice, or a shader with no include, stops the patch with a message', () => {
  const { make } = setup();
  const appearance = new Appearance3D();
  appearance.setSpecularColor([0.5, 0.5, 0.5]);
  appearance.setShininess(20);
  const material = make(appearance).material;
  const chunk = Three.ShaderChunk.bsdfs;
  const line = 'vec3 F = F_Schlick( specularColor, 1.0, dotVH );';
  try {
    Three.ShaderChunk.bsdfs = 'nothing';
    assert.throws(() => material.onBeforeCompile({ fragmentShader: '#include <bsdfs>' }), /not the one line/);
    Three.ShaderChunk.bsdfs = chunk + line;
    assert.throws(() => material.onBeforeCompile({ fragmentShader: '#include <bsdfs>' }), /not the one line/);
  } finally {
    Three.ShaderChunk.bsdfs = chunk;
  }
});

test('fix round 1, important 1: a CULL_NONE shape that changes between lit and unlit gets the side its new class has, the one orientationOf answers', () => {
  const { materials, make } = setup();
  const appearance = new Appearance3D();
  appearance.setCullFace(CULL_NONE);
  const mesh = make(appearance);
  assert.equal(mesh.material.side, Three.FrontSide, 'lit: front side, the geometry holds each triangle twice');
  assert.equal(materials.orientationOf(mesh).doubled, true);
  appearance.setIllumination(0);
  materials.update(mesh, 'ILLUMINATION');
  assert.equal(materials.orientationOf(mesh).doubled, false);
  assert.equal(mesh.material.side, Three.DoubleSide, 'unlit: both sides of one copy');
  assert.equal(mesh.material.side, materials.orientationOf(mesh).side);
  appearance.setIllumination(1);
  materials.update(mesh, 'ILLUMINATION');
  assert.equal(mesh.material.side, Three.FrontSide);
  assert.equal(mesh.material.side, materials.orientationOf(mesh).side);
});

// --- Physical materials (the lighting plan, Task 2, step 2; the lighting design, docs/superpowers/specs/2026-12-21-lighting-design.md, section 5.2, cited S5.2, ruling L-A;
// the name rules match whole words, ruling P-F19; the interior fill in the shader, ruling P-F6) ---------------------------------------------------------------------------------

/** An appearance with a name, a transparency, colours and a shininess, as the tests of S5.2's table need them. */
const surfaceOf = ({ name, transparency, specular, diffuse, shininess }) => {
  const appearance = new Appearance3D(name);
  if (transparency !== undefined) appearance.setTransparency(transparency);
  if (specular !== undefined) appearance.setSpecularColor(specular);
  if (diffuse !== undefined) appearance.setDiffuseColor(diffuse);
  if (shininess !== undefined) appearance.setShininess(shininess);
  return appearance;
};
const surface = (fields, ignoreShininess = false) => ({ ...ThreeMaterials.surface(surfaceOf(fields), ignoreShininess) });
const GLASS = { roughness: 0.05, metalness: 0 };
const METAL = { roughness: 0.3, metalness: 0.85 };
const LACQUER = { roughness: 0.3, metalness: 0 };
const LACQUER_BY_NUMBERS = { roughness: 0.35, metalness: 0 };
const MATTE = { roughness: 0.85, metalness: 0 };

test('S5.2, row 1: a transparency above 0 is glass (roughness 0.05, metalness 0), whatever the name and the numbers; 0 is not', () => {
  assert.deepEqual(surface({ transparency: 0.5 }), GLASS);
  assert.deepEqual(surface({ name: 'steel', transparency: 0.01 }), GLASS);
  assert.deepEqual(surface({ transparency: 0.3, specular: [1, 1, 1], diffuse: [0.1, 0.1, 0.1], shininess: 128 }, true), GLASS);
  assert.deepEqual(surface({ transparency: 0 }), MATTE);
});

test('S5.2, rows 2 to 4: the names, in English, French and Spanish, any case and with accents, as whole words (ruling P-F19)', () => {
  for (const name of ['glass', 'Glass', 'GLASS', 'verre', 'Verre_clair', 'vidrio', 'mirror', 'Espejo', 'miroir', 'Window glass', 'glass-2']) {
    assert.deepEqual(surface({ name }), GLASS, name);
  }
  for (const name of ['metal', 'Metallic', 'métal brossé', 'chrome', 'Chromed', 'chromé', 'steel', 'Stainless steel', 'inox', 'acier', 'Acier_inox', 'acero', 'alu', 'Aluminium',
    'aluminum', 'gold', 'silver', 'brass', 'copper', 'iron', 'Cast iron']) {
    assert.deepEqual(surface({ name }), METAL, name);
  }
  for (const name of ['varnish', 'lacquer', 'laque', 'barniz', 'gloss', 'polished', 'Polish', 'polished_wood', 'ceramic', 'porcelain', 'PORCELAIN']) {
    assert.deepEqual(surface({ name }), LACQUER, name);
  }
  // the first rule that matches: glass before metal before lacquer
  assert.deepEqual(surface({ name: 'steel glass' }), GLASS);
  assert.deepEqual(surface({ name: 'polished steel' }), METAL);
});

test('ruling P-F19: a rule word inside another word does not match: "Environment" (iron), "plaque" (laque), "valve" (alu), "glossary", "goldfish", "Ironwood" are matte', () => {
  for (const name of ['Environment', 'plaque', 'plaque de plâtre', 'valve', 'glossary', 'goldfish', 'Ironwood', 'Steelers', 'mirrors', 'aluminio']) {
    // aluminio starts with alumin: a prefix of the metal rule
    assert.deepEqual(surface({ name }), name === 'aluminio' ? METAL : MATTE, name);
  }
});

test('S5.2, rows 5 to 7: metal by numbers (average specular >= 0.6, average diffuse < 0.5, shininess >= 60), lacquer by numbers (shininess >= 100, average specular >= 0.4), else matte', () => {
  assert.deepEqual(surface({ specular: [0.6, 0.6, 0.6], diffuse: [0.4, 0.4, 0.4], shininess: 60 }), METAL);
  assert.deepEqual(surface({ specular: [0.9, 0.6, 0.3], diffuse: [0.2, 0.8, 0.4], shininess: 70 }), METAL, 'the averages: 0.6 and 0.4667');
  assert.deepEqual(surface({ specular: [0.59, 0.59, 0.59], diffuse: [0.4, 0.4, 0.4], shininess: 60 }), MATTE);
  assert.deepEqual(surface({ specular: [0.6, 0.6, 0.6], diffuse: [0.5, 0.5, 0.5], shininess: 60 }), MATTE);
  assert.deepEqual(surface({ specular: [0.6, 0.6, 0.6], diffuse: [0.4, 0.4, 0.4], shininess: 59 }), MATTE);
  assert.deepEqual(surface({ specular: [0.6, 0.6, 0.6], shininess: 60 }), MATTE, 'no diffuse colour is white');
  assert.deepEqual(surface({ specular: [0.4, 0.4, 0.4], diffuse: [0.9, 0.9, 0.9], shininess: 100 }), LACQUER_BY_NUMBERS);
  assert.deepEqual(surface({ specular: [0.6, 0.6, 0.6], diffuse: [0.4, 0.4, 0.4], shininess: 100 }), METAL, 'metal first');
  assert.deepEqual(surface({ specular: [0.39, 0.39, 0.39], shininess: 128 }), MATTE);
  assert.deepEqual(surface({ specular: [0.4, 0.4, 0.4], shininess: 99 }), MATTE);
  assert.deepEqual(surface({ shininess: 128 }), MATTE, 'no specular colour');
  assert.deepEqual(surface({ specular: [1, 1, 1] }), MATTE, 'no shininess');
  assert.deepEqual(surface({}), MATTE);
  assert.deepEqual(surface({ name: 'fabric', diffuse: [0.3, 0.2, 0.1] }), MATTE);
});

test('S5.2: ignoreShininess keeps only the transparency and the name rules', () => {
  assert.deepEqual(surface({ specular: [0.6, 0.6, 0.6], diffuse: [0.4, 0.4, 0.4], shininess: 60 }, true), MATTE);
  assert.deepEqual(surface({ specular: [0.4, 0.4, 0.4], shininess: 100 }, true), MATTE);
  assert.deepEqual(surface({ name: 'chrome' }, true), METAL);
  assert.deepEqual(surface({ name: 'ceramic' }, true), LACQUER);
  assert.deepEqual(surface({ name: 'mirror' }, true), GLASS);
  assert.deepEqual(surface({ transparency: 0.2 }, true), GLASS);
});

test('S5.2: in physical mode every lit material is a MeshStandardMaterial with the roughness and the metalness of its appearance (the specular colour and the shininess of today\'s Phong ignored), its colour as today, tone mapped; the unlit ones and the lines stay as today', () => {
  const { materials, make } = setup();
  materials.setPhysical(true);
  const chrome = surfaceOf({ name: 'chrome', diffuse: [0.8, 0.5, 0.2], specular: [1, 1, 1], shininess: 30 });
  const mesh = make(chrome);
  assert.ok(mesh.material instanceof Three.MeshStandardMaterial);
  assert.equal(mesh.material.roughness, 0.3);
  assert.equal(mesh.material.metalness, 0.85);
  near(colour(mesh.material.color), [0.8, 0.5, 0.2], 'the diffuse colour, sRGB as today');
  assert.equal(mesh.material.toneMapped, true);
  assert.ok(materials.isLit(mesh));
  const matte = make(new Appearance3D());
  assert.ok(matte.material instanceof Three.MeshStandardMaterial);
  assert.equal(matte.material.roughness, 0.85);
  assert.equal(matte.material.metalness, 0);
  const unlit = new Appearance3D();
  unlit.setIllumination(0);
  assert.ok(make(unlit).material instanceof Three.MeshBasicMaterial);
  assert.ok(make(new Appearance3D(), trianglesWithoutNormals()).material instanceof Three.MeshBasicMaterial, 'no normals (the sky): not lit');
  assert.ok(make(unlit, lines()).material instanceof Three.LineBasicMaterial);
  // a lit line is lit by the same lights, with the constant normal of today
  const lineMesh = make(new Appearance3D(), lines());
  assert.ok(lineMesh.material instanceof Three.MeshStandardMaterial);
  assert.ok(materials.isLit(lineMesh));
  // the side of a lit shape drawn on both faces: one copy of each triangle per face, as the Phong and Lambert materials have it
  const both = new Appearance3D();
  both.setCullFace(CULL_NONE);
  assert.deepEqual({ ...materials.orientationOf(make(both)) }, { side: Three.FrontSide, negated: false, doubled: true });
});

test('S5.2: a textured physical material keeps its map, in sRGB, with a white colour and no ambient term; the emissive colour is the ambient term of today\'s lit materials (none once the scene lights are not built)', () => {
  const { materials, make } = setup();
  materials.setPhysical(true);
  const appearance = new Appearance3D();
  appearance.setTextureImage(image());
  const mesh = make(appearance);
  assert.ok(mesh.material instanceof Three.MeshStandardMaterial);
  assert.ok(mesh.material.map instanceof Three.Texture);
  assert.equal(mesh.material.map.colorSpace, Three.SRGBColorSpace);
  near(colour(mesh.material.color), [1, 1, 1], 'white');
  assert.deepEqual(linear(mesh.material.emissive), [0, 0, 0]);
  materials.setAmbientLight([0.2, 0.2, 0.2]);
  const ambient = new Appearance3D();
  ambient.setAmbientColor([1, 1, 1]);
  const lit = make(ambient);
  near(colour(lit.material.emissive), [0.2, 0.2, 0.2], 'the ambient colour times the ambient light, as the Lambert material has it');
});

test('S5.2: the pool key holds the physical flag and the surface values: the same colours with other surfaces are two materials, the same surfaces one, and a material of each mode', () => {
  const { materials, make } = setup();
  materials.setPhysical(true);
  const a = make(surfaceOf({ name: 'oak', diffuse: [0.5, 0.4, 0.3] }));
  const b = make(surfaceOf({ name: 'linen', diffuse: [0.5, 0.4, 0.3] }));
  assert.equal(a.material, b.material, 'two matte surfaces of one colour share');
  const c = make(surfaceOf({ name: 'steel', diffuse: [0.5, 0.4, 0.3] }));
  assert.notEqual(c.material, a.material);
  const d = make(surfaceOf({ name: 'lacquer', diffuse: [0.5, 0.4, 0.3] }));
  assert.notEqual(d.material, a.material);
  assert.notEqual(d.material, c.material);
  const lambert = setup();
  const e = lambert.make(surfaceOf({ name: 'oak', diffuse: [0.5, 0.4, 0.3] }));
  assert.ok(e.material instanceof Three.MeshLambertMaterial);
  // in one pool: physical, then not
  materials.setPhysical(false);
  assert.ok(a.material instanceof Three.MeshLambertMaterial);
  assert.equal(a.material, b.material);
  assert.equal(a.material, c.material, 'the surface values make no difference out of the physical mode');
});

/** The materials of a page whose document measures the cutouts as ThreeTextures.test.mjs's do: `alphaAt(x, y)` gives the alpha of the 64 x 64 copy. */
function cutoutSetup() {
  const page = loadCore({
    three: true,
    prepare: (context) => {
      context.document = {
        createElement: () => {
          const canvas = { width: 0, height: 0 };
          canvas.getContext = () => ({
            drawImage(drawn) { canvas.image = drawn; },
            getImageData(x, y, width, height) {
              const data = new Uint8ClampedArray(width * height * 4);
              for (let i = 0; i < width * height; i++) data[i * 4 + 3] = canvas.image.alphaAt(i % width, Math.floor(i / width));
              return { data };
            },
          });
          return canvas;
        },
      };
    },
  });
  const textures = new page.ThreeTextures(() => {});
  const materials = new page.ThreeMaterials(textures);
  const make = (appearance) => {
    const material = materials.create(appearance, new page.IndexedTriangleArray3D(VERTICES, [0, 1, 2], undefined, undefined, NORMALS, [0, 0, 0]));
    const mesh = new page.Three.Mesh(new page.Three.BufferGeometry(), material);
    materials.bind(mesh);
    return mesh;
  };
  const textured = (alphaAt, transparency) => {
    const appearance = new page.Appearance3D();
    appearance.setTextureImage({ ...image(true), alphaAt });
    if (transparency !== undefined) appearance.setTransparency(transparency);
    return appearance;
  };
  return { page, materials, make, textured };
}

test('S5.2, ruling L-R: in physical mode a cutout texture (half its alpha 0, half 255) is drawn with alphaTest 0.5 and no blending; a gradient alpha stays blended; a cutout with a transparency stays blended; out of the physical mode nothing changes', () => {
  const { materials, make, textured } = cutoutSetup();
  materials.setPhysical(true);
  const cutout = make(textured((x) => (x < 32 ? 0 : 255)));
  assert.equal(cutout.material.alphaTest, 0.5);
  assert.equal(cutout.material.transparent, false);
  assert.equal(cutout.material.premultipliedAlpha, false);
  const gradient = make(textured((x) => x * 4));
  assert.equal(gradient.material.alphaTest, 0);
  assert.equal(gradient.material.transparent, true);
  assert.equal(gradient.material.premultipliedAlpha, true);
  const glassy = make(textured((x) => (x < 32 ? 0 : 255), 0.5));
  assert.equal(glassy.material.alphaTest, 0);
  assert.equal(glassy.material.transparent, true);
  materials.setPhysical(false);
  assert.equal(cutout.material.alphaTest, 0);
  assert.equal(cutout.material.transparent, true);
});

test('S5.2, ruling L-A: setPhysical(false) gives back exactly the materials of today (the model preview and the plan icons never take the physical mode)', () => {
  const appearances = () => {
    const list = [new Appearance3D(), surfaceOf({ name: 'chrome', diffuse: [0.8, 0.5, 0.2], specular: [1, 1, 1], shininess: 30 }), surfaceOf({ transparency: 0.4, diffuse: [0.2, 0.3, 0.4] })];
    const textured = new Appearance3D();
    textured.setTextureImage(image(false, 'same-url'));
    list.push(textured);
    const unlit = new Appearance3D();
    unlit.setIllumination(0);
    list.push(unlit);
    const both = surfaceOf({ specular: [0.5, 0.5, 0.5], shininess: 20 });
    both.setCullFace(CULL_NONE);
    list.push(both);
    return list;
  };
  const describe = (mesh) => {
    const json = mesh.material.toJSON();
    delete json.uuid;
    if (json.map !== undefined) json.map = 'map';
    delete json.textures;
    delete json.images;
    return JSON.stringify({ json, key: mesh.material.customProgramCacheKey(), type: mesh.material.type });
  };
  const today = setup();
  const expected = appearances().map((a) => describe(today.make(a)));
  const toggled = setup();
  toggled.materials.setPhysical(true);
  const meshes = appearances().map((a) => toggled.make(a));
  assert.ok(meshes.every((m) => !(m.material instanceof Three.MeshPhongMaterial)));
  toggled.materials.setPhysical(false);
  assert.deepEqual(meshes.map(describe), expected);
  // setting the same mode again changes nothing
  const before = meshes.map((m) => m.material);
  toggled.materials.setPhysical(false);
  assert.deepEqual(meshes.map((m) => m.material), before);
});

test('ruling P-F6: the physical materials scale the light of the sky (the environment map\'s irradiance and radiance) in the shader by the interior fill 0.75 (BI-1; was 0.6), grey of its luminance (pre-review fix (c) of Task 3), for a mesh with a room tag of 0 or more or "all" (-2, ruling T3-R5), 1 outdoors (-1); the tags (up to 4, ruling T3-R4) are a vec4 uniform of the material, -1 and none (-3) by default, and one program serves every tag', () => {
  const { materials, make } = setup();
  materials.setPhysical(true);
  const appearance = new Appearance3D();
  const outdoors = make(appearance);
  const indoors = make(appearance);
  assert.equal(outdoors.material, indoors.material);
  materials.setRoomTags(indoors, [3]);
  assert.notEqual(indoors.material, outdoors.material, 'the tag is in the pool key');
  const all = make(appearance);
  materials.setRoomTags(all, [-2]);
  const along = make(appearance);
  materials.setRoomTags(along, [-1, 4, 7, 2, 9]);
  // what Three.js does when it makes the program of a material (WebGLRenderer.js getProgram): onBeforeCompile with the shader of its class and the uniforms of its own
  const compile = (material) => {
    const shader = { uniforms: {}, fragmentShader: Three.ShaderChunk.meshphysical_frag, vertexShader: Three.ShaderChunk.meshphysical_vert };
    material.onBeforeCompile(shader, null);
    return shader;
  };
  const outside = compile(outdoors.material);
  const inside = compile(indoors.material);
  const everywhere = compile(all.material);
  assert.deepEqual([...outside.uniforms.roomTags.value], [-1, -3, -3, -3]);
  assert.deepEqual([...inside.uniforms.roomTags.value], [3, -3, -3, -3]);
  assert.deepEqual([...everywhere.uniforms.roomTags.value], [-2, -3, -3, -3]);
  assert.deepEqual([...compile(along.material).uniforms.roomTags.value], [-1, 4, 7, 2], 'the first 4 (RoomTags gives the most found first)');
  assert.equal(ThreeMaterials.NO_TAG, -3);
  assert.equal(Three.REVISION, '187', 'the chunk names below are r187\'s: a new Three.js needs this patch looked at');
  const patched = inside.fragmentShader;
  assert.ok(patched.includes('uniform vec4 roomTags;'));
  const maps = patched.indexOf('#include <lights_fragment_maps>');
  const end = patched.indexOf('#include <lights_fragment_end>');
  // the pre-review fix (c) of Task 3: indoors the light of the sky is made grey of its luminance (Rec. 709) before the fill
  const scale = patched.indexOf('if ( roomTags.x == -2.0 || any( greaterThan( roomTags, vec4( -0.5 ) ) ) ) {');
  assert.ok(patched.includes('const vec3 luma = vec3( 0.2126, 0.7152, 0.0722 );'));
  // BI-1 (the owner's decision of 2026-12-22): 0.750, was 0.600
  assert.ok(patched.includes('iblIrradiance = vec3( dot( iblIrradiance, luma ) * 0.750 );'));
  assert.ok(patched.includes('radiance = vec3( dot( radiance, luma ) * 0.750 );'));
  assert.ok(maps >= 0 && scale > maps && end > scale, 'the scale is set after the light of the environment is gathered, before it is used');
  assert.equal(patched.indexOf('uniform vec4 roomTags;'), patched.indexOf('#include <common>') + '#include <common>\n'.length, 'declared after the common chunk');
  assert.equal(outdoors.material.customProgramCacheKey(), indoors.material.customProgramCacheKey());
  assert.equal(outside.fragmentShader, inside.fragmentShader, 'the same program text for every tag');
  // the tag of a mesh goes back to outdoors, and an unknown mesh changes nothing
  materials.setRoomTags(indoors, [-1]);
  assert.equal(indoors.material, outdoors.material);
  materials.setRoomTags(new Three.Mesh(), [4]);
  // a shader without the chunks the patch needs stops it with a message
  assert.throws(() => outdoors.material.onBeforeCompile({ uniforms: {}, fragmentShader: '#include <common>\nvoid main() {}' }, null), /lights_fragment_maps/);
  assert.throws(() => outdoors.material.onBeforeCompile({ uniforms: {}, fragmentShader: '#include <lights_fragment_maps>\nvoid main() {}' }, null), /common/);
});

// --- Task 3 of the lighting plan: the lamps' rooms (S7), the glow of a bulb (S6), the shadows of a mesh (S8), the haze, and the lit lines (Task 2's minor (a)) ----------

/** What Three.js 0.187 does to a program's text after the includes (WebGLProgram.js 270-290): the loops between the unroll pragmas written out for each index. */
const unrollLoops = (text) => text.replace(/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g,
  (match, start, end, snippet) => { let out = ''; for (let i = Number(start); i < Number(end); i++) out += snippet.replace(/\[\s*i\s*\]/g, `[ ${i} ]`).replace(/UNROLLED_LOOP_INDEX/g, i); return out; });

test('ruling FW-11: setRoomTags takes whether the mesh is under a shown ceiling (a room\'s tag whose ceiling is visible): the material\'s own uniform roomCovered is 1 then, 0 by default and outdoors; a change of it alone gives the mesh another material of the same program', () => {
  const { materials, make } = setup();
  materials.setPhysical(true);
  const compile = (material) => {
    const shader = { uniforms: {}, fragmentShader: Three.ShaderChunk.meshphysical_frag, vertexShader: Three.ShaderChunk.meshphysical_vert };
    material.onBeforeCompile(shader, null);
    return shader.uniforms;
  };
  const terrace = make(new Appearance3D());
  const indoors = make(new Appearance3D());
  assert.equal(compile(terrace.material).roomCovered.value, 0, 'not covered until the lighting says so');
  materials.setRoomTags(terrace, [3]);
  materials.setRoomTags(indoors, [3], true);
  assert.equal(compile(terrace.material).roomCovered.value, 0, 'a room\'s tag, not covered');
  assert.equal(compile(indoors.material).roomCovered.value, 1);
  assert.notEqual(terrace.material, indoors.material, 'two materials');
  assert.equal(terrace.material.customProgramCacheKey(), indoors.material.customProgramCacheKey(), 'one program');
  const before = indoors.material;
  materials.setRoomTags(indoors, [3], true);
  assert.equal(indoors.material, before, 'nothing changed: the same material');
  materials.setRoomTags(indoors, [3], false);
  assert.equal(indoors.material, terrace.material, 'the ceiling hidden: the terrace\'s material');
});

test('S7: a lamp lights its own room: in the loop over the point lights, after getPointLightInfo, the light of slot i is kept only when lampRooms[ i ] is one of the mesh\'s tags (ruling T3-R4) or its tag is -2 (doors and windows), or the slot casts shadows (-3); lampRooms is one uniform shared by every physical material, set by setLampRooms, declared when there are point lights; ruling FW-2: the sun reaches a room\'s tag or -2 only while the shared interiorSun is 1 (setInteriorSun); ruling FW-11: a room\'s tag only when its mesh is covered (roomCovered)', () => {
  const { materials, make } = setup();
  materials.setPhysical(true);
  const mesh = make(new Appearance3D());
  materials.setRoomTags(mesh, [2, 5]);
  const other = make(surfaceOf({ name: 'chrome' }));
  const compile = (material) => {
    const shader = { uniforms: {}, fragmentShader: Three.ShaderChunk.meshphysical_frag, vertexShader: Three.ShaderChunk.meshphysical_vert };
    material.onBeforeCompile(shader, null);
    return shader;
  };
  const shader = compile(mesh.material);
  const otherShader = compile(other.material);
  assert.equal(shader.uniforms.lampRooms, otherShader.uniforms.lampRooms, 'one uniform for all');
  assert.equal(shader.uniforms.lampRooms.value.length, 0, 'no slot until the lighting sets them');
  const rooms = new Float32Array([2, -1, 5, 2]);
  materials.setLampRooms(rooms);
  assert.equal(shader.uniforms.lampRooms.value, rooms, 'the array itself: the lighting changes it in place at each frame');
  const text = shader.fragmentShader;
  assert.ok(!text.includes('#include <lights_fragment_begin>'), 'the chunk written in, patched');
  assert.ok(text.includes('#if NUM_POINT_LIGHTS > 0\nuniform float lampRooms[ NUM_POINT_LIGHTS ];\n#endif'));
  const line = 'directLight.color *= float( roomTags.x == -2.0 || lampRooms[ i ] == -3.0 || any( lessThan( abs( roomTags - lampRooms[ i ] ), vec4( 0.5 ) ) ) );';
  assert.ok(!line.includes('}'), 'no brace: Three.js unrolls the loop up to the first one');
  assert.equal(text.split(line).length, 2, 'once');
  assert.ok(text.indexOf(line) > text.indexOf('getPointLightInfo( pointLight, geometryPosition, directLight );'));
  // written out by Three.js for 3 point lights: each slot its own index, after its own light's info
  const unrolled = unrollLoops(text.replace(/NUM_POINT_LIGHTS/g, '3'));
  for (let i = 0; i < 3; i++) {
    const info = unrolled.indexOf(`pointLight = pointLights[ ${i} ];`);
    const kept = unrolled.indexOf(`abs( roomTags - lampRooms[ ${i} ] )`);
    assert.ok(info >= 0 && kept > info, `slot ${i}`);
  }
  assert.ok(!/lampRooms\[ i \]/.test(unrolled), 'every [ i ] written out');
  // the spot and directional lights (the sun) are not touched
  assert.equal(unrolled.split('lampRooms[').length - 1, 1 + 6, 'the declaration and the 3 point lights, twice each');
  // ruling FW-2, amended by FW-11: in the loop over the directional lights, after getDirectionalLightInfo, the sun reaches a covered room's mesh (roomCovered 1) or -2 only
  // while interiorSun is 1; any other mesh (outdoors, a room whose ceiling is hidden) always
  assert.ok(text.includes('uniform float interiorSun;'));
  assert.ok(text.includes('uniform float roomCovered;'));
  const sunLine = 'directLight.color *= float( interiorSun > 0.5 || !( roomTags.x == -2.0 || roomCovered > 0.5 ) );';
  assert.ok(!sunLine.includes('}'), 'no brace');
  assert.equal(text.split(sunLine).length, 2, 'once');
  assert.ok(text.indexOf(sunLine) > text.indexOf('getDirectionalLightInfo( directionalLight, directLight );'));
  const unrolledSun = unrollLoops(text.replace(/NUM_DIR_LIGHTS/g, '1'));
  assert.ok(unrolledSun.indexOf(sunLine) > unrolledSun.indexOf('directionalLight = directionalLights[ 0 ];'), 'written out after the sun\'s own info');
  assert.equal(shader.uniforms.interiorSun, otherShader.uniforms.interiorSun, 'one uniform for all');
  assert.equal(shader.uniforms.interiorSun.value, 1, 'the sun lights the rooms until the lighting says otherwise');
  materials.setInteriorSun(false);
  assert.equal(shader.uniforms.interiorSun.value, 0);
  materials.setInteriorSun(true);
  assert.equal(shader.uniforms.interiorSun.value, 1);
  // a Three.js whose chunk has not the one line stops the patch with a message
  const chunk = Three.ShaderChunk.lights_fragment_begin;
  try {
    Three.ShaderChunk.lights_fragment_begin = 'void nothing() {}';
    assert.throws(() => compile(mesh.material), /not the one line the lights are patched at: getPointLightInfo/);
    Three.ShaderChunk.lights_fragment_begin = chunk.split('getDirectionalLightInfo( directionalLight, directLight );').join('');
    assert.throws(() => compile(mesh.material), /not the one line the lights are patched at: getDirectionalLightInfo/);
  } finally {
    Three.ShaderChunk.lights_fragment_begin = chunk;
  }
  assert.throws(() => mesh.material.onBeforeCompile({ uniforms: {}, fragmentShader: '#include <common>\n#include <lights_fragment_maps>\nvoid main() {}' }, null), /lights_fragment_begin/);
});

test('S8: an opaque mesh casts and receives shadows, a cutout too; a transparent one neither; the ground (drawn with the depth bias) only receives; a line neither; getChanges counts the meshes whose material, visibility or shadows changed', () => {
  const { materials, make } = setup();
  materials.setPhysical(true);
  const opaque = make(new Appearance3D());
  assert.equal(opaque.castShadow, true);
  assert.equal(opaque.receiveShadow, true);
  const glass = new Appearance3D();
  glass.setTransparency(0.5);
  const transparent = make(glass);
  assert.equal(transparent.castShadow, false, 'glass casts none: the sun goes through it');
  assert.equal(transparent.receiveShadow, true, 'glass receives: a shaded window looks shaded');
  const groundMaterial = materials.create(new Appearance3D(), triangles(), true);
  const ground = new Three.Mesh(new Three.BufferGeometry(), groundMaterial);
  materials.bind(ground);
  assert.equal(ground.castShadow, false);
  assert.equal(ground.receiveShadow, true);
  const line = make(new Appearance3D(), lines());
  assert.equal(line.castShadow, false);
  assert.equal(line.receiveShadow, false);
  // a change of transparency: the mesh's shadows follow, and the change is counted
  const changes = materials.getChanges();
  const appearance = new Appearance3D();
  const mesh = make(appearance);
  assert.ok(materials.getChanges() > changes, 'a mesh bound');
  let before = materials.getChanges();
  appearance.setTransparency(0.5);
  materials.update(mesh, 'TRANSPARENCY');
  assert.equal(mesh.castShadow, false);
  assert.ok(materials.getChanges() > before);
  before = materials.getChanges();
  appearance.setVisible(false);
  materials.update(mesh, 'VISIBLE');
  assert.equal(mesh.visible, false);
  assert.ok(materials.getChanges() > before, 'hidden');
  before = materials.getChanges();
  materials.update(mesh, 'VISIBLE');
  assert.equal(materials.getChanges(), before, 'nothing changed');
});

test('pre-review fix (a) of Task 3: setCasting(mesh, false) keeps an opaque mesh from casting (a ceiling in the aerial view); it still receives; true gives the cast back; each change counted, none when nothing changes; an unknown mesh changes nothing', () => {
  const { materials, make } = setup();
  materials.setPhysical(true);
  const ceiling = make(new Appearance3D());
  assert.equal(ceiling.castShadow, true);
  let before = materials.getChanges();
  materials.setCasting(ceiling, false);
  assert.equal(ceiling.castShadow, false);
  assert.equal(ceiling.receiveShadow, true);
  assert.ok(materials.getChanges() > before);
  before = materials.getChanges();
  materials.setCasting(ceiling, false);
  assert.equal(materials.getChanges(), before, 'nothing changed');
  materials.setCasting(ceiling, true);
  assert.equal(ceiling.castShadow, true);
  assert.ok(materials.getChanges() > before);
  // held back is what would cast otherwise: not a mesh that casts, nor one that never does, nor one the materials do not know
  assert.equal(materials.isWithheld(ceiling), false);
  materials.setCasting(ceiling, false);
  assert.equal(materials.isWithheld(ceiling), true);
  materials.setCasting(ceiling, true);
  const glass = new Appearance3D();
  glass.setTransparency(0.5);
  const pane = make(glass);
  materials.setCasting(pane, false);
  assert.equal(materials.isWithheld(pane), false);
  assert.equal(materials.isWithheld(new Three.Mesh()), false);
  before = materials.getChanges();
  materials.setCasting(new Three.Mesh(), false);
  // a transparent mesh allowed to cast still does not
  materials.setCasting(pane, true);
  assert.equal(pane.castShadow, false);
});

test('floor-shadow fix: setShadowOnly(mesh, true) draws a mesh for the shadow maps only: no colour and no depth in the picture, it still casts, and it receives none; false takes it back; counted, and an unknown mesh changes nothing', () => {
  const { materials, make } = setup();
  materials.setPhysical(true);
  const mesh = make(new Appearance3D());
  assert.equal(mesh.material.colorWrite, true);
  const before = materials.getChanges();
  materials.setShadowOnly(mesh, true);
  assert.equal(mesh.material.colorWrite, false);
  assert.equal(mesh.material.depthWrite, false);
  assert.equal(mesh.visible, true);
  assert.equal(mesh.castShadow, true);
  assert.equal(mesh.receiveShadow, false);
  assert.ok(materials.getChanges() > before);
  const again = materials.getChanges();
  materials.setShadowOnly(mesh, true);
  assert.equal(materials.getChanges(), again, 'nothing changed');
  materials.setShadowOnly(new Three.Mesh(), true);
  materials.setShadowOnly(mesh, false);
  assert.equal(mesh.material.colorWrite, true);
  assert.equal(mesh.material.depthWrite, true);
  assert.equal(mesh.receiveShadow, true);
});

test('S8: a cutout texture (alphaTest) casts its shadow', () => {
  const { materials, make, textured } = cutoutSetup();
  materials.setPhysical(true);
  const leaves = make(textured((x) => (x < 2 ? 0 : 255)));
  assert.equal(leaves.material.alphaTest, 0.5);
  assert.equal(leaves.castShadow, true);
  assert.equal(leaves.receiveShadow, true);
});

test('S6: setGlow gives a physical mesh the emissive colour and intensity of a bulb, in the pool key, and takes it back; a glowing mesh casts no shadow; an unknown mesh changes nothing', () => {
  const { materials, make } = setup();
  materials.setPhysical(true);
  const appearance = new Appearance3D();
  const bulb = make(appearance);
  const shade = make(appearance);
  assert.equal(bulb.material, shade.material);
  materials.setGlow(bulb, { color: [1, 0.5, 0.25], intensity: 1.2 });
  assert.notEqual(bulb.material, shade.material, 'the glow is in the pool key');
  assert.deepEqual(linear(bulb.material.emissive), [1, 0.5, 0.25]);
  assert.equal(bulb.material.emissiveIntensity, 1.2);
  assert.equal(bulb.castShadow, false);
  assert.equal(bulb.receiveShadow, true);
  const again = make(appearance);
  materials.setGlow(again, { color: [1, 0.5, 0.25], intensity: 1.2 });
  assert.equal(again.material, bulb.material, 'the same glow, one material');
  const material = bulb.material;
  materials.setGlow(bulb, { color: [1, 0.5, 0.25], intensity: 1.2 });
  assert.equal(bulb.material, material, 'the same glow again changes nothing');
  materials.setGlow(bulb, null);
  assert.equal(bulb.material, shade.material);
  assert.equal(bulb.castShadow, true);
  materials.setGlow(new Three.Mesh(), { color: [1, 1, 1], intensity: 1 });
});

test('S5.1, Task 2\'s minor (a): in physical mode a lit line is tone mapped as the lit triangles are, and takes the haze; out of it a line is as today; the unlit and the sky take no haze', () => {
  const { materials, make } = setup();
  materials.setPhysical(true);
  const line = make(new Appearance3D(), lines());
  assert.equal(line.material.toneMapped, true);
  assert.equal(line.material.fog, true);
  assert.equal(make(new Appearance3D()).material.fog, true);
  const unlit = new Appearance3D();
  unlit.setIllumination(0);
  assert.equal(make(unlit).material.fog, false);
  assert.equal(make(new Appearance3D(), trianglesWithoutNormals()).material.fog, false, 'the sky');
  assert.equal(make(new Appearance3D(), trianglesWithoutNormals()).material.toneMapped, false);
  materials.setPhysical(false);
  assert.equal(make(new Appearance3D(), lines()).material.toneMapped, false, 'today\'s line');
});

// --- The relief of the textures (docs/superpowers/specs/2026-12-27-realistic-materials-design.md, RM) -----------------------------------------------------------------------

/** Surfaces textured with the image of a catalogue texture, and a relief that has the maps of the ids in `known`. */
function reliefSetup(known = ['polyhaven#oak']) {
  const { materials, textures } = setup();
  materials.setPhysical(true);
  const transform = [0.005, 0, 0, 0, 0.005, 0, 0, 0, 1];
  const maps = Object.fromEntries(['polyhaven#oak', 'polyhaven#tile'].map((id) => [id, { normal: image(false, `${id}-normal.jpg`), roughness: image(false, `${id}-roughness.jpg`) }]));
  const relief = { mapsOf: (id) => (known.includes(id) ? maps[id] : null) };
  const surface = (picture, change = () => {}, bias = false) => {
    const appearance = new Appearance3D();
    appearance.setTextureImage(picture);
    appearance.setTextureTransform(transform);
    change(appearance);
    const mesh = new Three.Mesh(new Three.BufferGeometry(), materials.create(appearance, triangles(), bias));
    materials.bind(mesh);
    return mesh;
  };
  const of = (id) => Object.assign(image(false, `${id}.jpg`), { catalogId: id });
  return { materials, textures, transform, maps, relief, known, surface, of };
}

test('RM 3: a surface that shows a texture with maps gets them (linear, with the colour map\'s transformation) and the roughness of its map, the ground like a wall; without a relief neither', () => {
  const { materials, transform, maps, relief, surface, of } = reliefSetup();
  const meshes = [surface(of('polyhaven#oak')), surface(of('polyhaven#oak'), () => {}, true)];
  for (const mesh of meshes) assert.deepEqual([mesh.material.normalMap, mesh.material.roughnessMap, mesh.material.roughness], [null, null, 0.85]);
  const before = materials.getChanges();
  materials.setRelief(relief);
  assert.ok(materials.getChanges() > before, 'the surfaces were given other materials');
  for (const { material } of meshes) {
    assert.ok(material.normalMap.image === maps['polyhaven#oak'].normal && material.roughnessMap.image === maps['polyhaven#oak'].roughness);
    for (const map of [material.normalMap, material.roughnessMap]) {
      assert.equal(map.colorSpace, Three.NoColorSpace);
      assert.deepEqual([...map.matrix.elements], transform);
    }
    assert.equal(material.roughness, 1);
  }
  const gone = [disposedCount(meshes[0].material.normalMap), disposedCount(meshes[0].material.roughnessMap)];
  materials.setRelief(null);
  for (const mesh of meshes) assert.deepEqual([mesh.material.normalMap, mesh.material.roughnessMap, mesh.material.roughness], [null, null, 0.85]);
  assert.deepEqual(gone.map((g) => g.count), [1, 1], 'the maps are freed');
});

test('RM 3: updateRelief(id) gives the maps that have loaded to the surfaces of that texture, and to no other', () => {
  const { materials, relief, known, surface, of } = reliefSetup([]);
  materials.setRelief(relief);
  const oak = surface(of('polyhaven#oak'));
  const tile = surface(of('polyhaven#tile'));
  assert.equal(oak.material.normalMap, null, 'still loading');
  known.push('polyhaven#oak', 'polyhaven#tile');
  materials.updateRelief('polyhaven#oak');
  assert.notEqual(oak.material.normalMap, null);
  assert.equal(tile.material.normalMap, null);
});

test('RM 3: no maps for an image with no catalogue id, a canvas, no image, a texture without maps, or a colour map that is still decoding', () => {
  const { materials, relief, surface, of } = reliefSetup();
  materials.setRelief(relief);
  const canvas = { width: 4, height: 4, addEventListener() {}, removeEventListener() {} };
  const decoding = { url: 'late.jpg', catalogId: 'polyhaven#oak', width: 0, height: 0, addEventListener() {}, removeEventListener() {} };
  for (const picture of [image(false, 'model.jpg'), canvas, null, of('polyhaven#tile'), decoding]) assert.equal(surface(picture).material.normalMap, null);
});

test('RM 4: a surface shinier than a plain one scales the roughness of the map; a transparent one takes no maps', () => {
  const { materials, relief, surface, of } = reliefSetup();
  materials.setRelief(relief);
  const lacquer = surface(of('polyhaven#oak'), (appearance) => appearance.setName('varnish'));
  assert.ok(Math.abs(lacquer.material.roughness - 0.3 / 0.85) < 1e-9 && lacquer.material.roughnessMap !== null);
  const glass = surface(of('polyhaven#oak'), (appearance) => appearance.setTransparency(0.5));
  assert.deepEqual([glass.material.normalMap, glass.material.roughness], [null, 0.05]);
});

test('RM 5: out of the physical mode (the previews, the plan icons) a texture has no maps', () => {
  const { materials, relief, surface, of } = reliefSetup();
  materials.setRelief(relief);
  const wall = surface(of('polyhaven#oak'));
  assert.notEqual(wall.material.normalMap, null);
  materials.setPhysical(false);
  assert.deepEqual([wall.material.type, wall.material.normalMap], ['MeshLambertMaterial', null]);
});

test('ruling T5-C of the lighting plan: setBothSidesCast(mesh, true) gives the physical material of a piece of furniture both sides in the shadow maps (shadowSide DoubleSide: a one-sided leaf casts), its drawn side unchanged; a wall or room mesh keeps Three.js\'s default (null); false takes it back; each change counted, none when nothing changes; an unknown mesh changes nothing', () => {
  const { materials, make } = setup();
  materials.setPhysical(true);
  const leaf = make(new Appearance3D());
  const wall = make(new Appearance3D());
  assert.equal(leaf.material.shadowSide, null);
  assert.equal(wall.material.shadowSide, null);
  const side = leaf.material.side;
  let before = materials.getChanges();
  materials.setBothSidesCast(leaf, true);
  assert.equal(leaf.material.shadowSide, Three.DoubleSide);
  assert.equal(leaf.material.side, side, 'the drawn side is the same');
  assert.notEqual(leaf.material, wall.material, 'a pooled material of its own');
  assert.equal(wall.material.shadowSide, null, 'the wall keeps the default');
  assert.equal(leaf.castShadow, true);
  assert.ok(materials.getChanges() > before);
  before = materials.getChanges();
  materials.setBothSidesCast(leaf, true);
  assert.equal(materials.getChanges(), before, 'nothing changed');
  materials.setBothSidesCast(leaf, false);
  assert.equal(leaf.material.shadowSide, null);
  assert.equal(leaf.material, wall.material);
  assert.ok(materials.getChanges() > before);
  materials.setBothSidesCast(new Three.Mesh(), true);
  // out of the physical mode (no shadows) a piece's material is today's
  materials.setBothSidesCast(leaf, true);
  materials.setPhysical(false);
  assert.equal(leaf.material.shadowSide, null);
});

test('vegetation design S5: outdoor(material) gives a material the caller keeps the room-tag patch of a mesh outdoors and not covered: the tags (-1, -3, -3, -3), roomCovered 0, the same program text and cache key as the scene\'s outdoor meshes, the lamps\' rooms and the interior sun shared', () => {
  const { materials, make } = setup();
  materials.setPhysical(true);
  const scene = make(new Appearance3D());
  const kept = new Three.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0 });
  assert.equal(materials.outdoor(kept), kept, 'the same material, patched');
  const compile = (material) => {
    const shader = { uniforms: {}, fragmentShader: Three.ShaderChunk.meshphysical_frag, vertexShader: Three.ShaderChunk.meshphysical_vert };
    material.onBeforeCompile(shader, null);
    return shader;
  };
  const own = compile(kept);
  const reference = compile(scene.material);
  assert.deepEqual([...own.uniforms.roomTags.value], [-1, -3, -3, -3]);
  assert.equal(own.uniforms.roomCovered.value, 0);
  assert.equal(own.uniforms.lampRooms, reference.uniforms.lampRooms, 'the lamps\' rooms are the materials\'');
  assert.equal(own.uniforms.interiorSun, reference.uniforms.interiorSun, 'so is the interior sun');
  assert.equal(own.fragmentShader, reference.fragmentShader, 'the same program text');
  assert.equal(kept.customProgramCacheKey(), scene.material.customProgramCacheKey());
  assert.equal(kept.customProgramCacheKey(), 'standard-room-tag');
  // a lamp's rooms set after the patch reach it
  const rooms = new Float32Array([4, 5]);
  materials.setLampRooms(rooms);
  assert.equal(own.uniforms.lampRooms.value, rooms);
});

test('a texture image that failed to decode is never shown: the shape keeps the colour of its material, at the failure and at every later update (defect 867)', () => {
  const { materials, textures, make } = setup();
  let fail = () => {};
  const broken = { url: 'broken', width: 0, height: 0, transparent: false, addEventListener: (type, l) => { if (type === 'error') fail = l; }, removeEventListener() {} };
  const appearance = new Appearance3D();
  appearance.setDiffuseColor([0.6, 0.1, 0.1]);
  appearance.setTextureImage(broken);
  const mesh = make(appearance);
  const before = colour(mesh.material.color);
  assert.equal(mesh.material.map, null, 'while it decodes');
  fail();
  assert.equal(textures.isLoadingCompleted(), true);
  materials.setAmbientLight([0.5, 0.5, 0.5]);
  materials.update(mesh, 'DIFFUSE_COLOR');
  assert.equal(mesh.material.map, null, 'after the failure and a material update');
  near(colour(mesh.material.color), before, 'the colour is the diffuse colour, not white');
  materials.setAmbientLight([1, 1, 1]);
  assert.equal(mesh.material.map, null);
  // a clone of the appearance made later (the model cache shares the image) is ended too
  const later = new Appearance3D();
  later.setDiffuseColor([0.6, 0.1, 0.1]);
  later.setTextureImage(Object.assign({}, broken, { complete: true, naturalWidth: 0, src: 'blob:x' }));
  const second = make(later);
  assert.equal(second.material.map, null);
  assert.equal(textures.isLoadingCompleted(), true);
});
