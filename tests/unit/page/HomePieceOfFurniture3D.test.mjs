// HomePieceOfFurniture3D (page-code wave, plan 5, Task 8, rulings P5-T8-n of docs/REFACTOR.md): the 3D piece of furniture, a strict TypeScript class since this task.
// Java is the oracle (HomePieceOfFurniture3D.java of bb90e71 on Java3D 1.6.2, the cases pc1 to pc14 of scene-cases.txt, staged: a piece moved, turned, pitched, rolled,
// resized, mirrored, centered, hidden; a colour, a shininess, a texture (left to right or not, with a transparent pixel), materials, transformations, a model rotation and
// a new model; a door or window; a light, selected and not; a group; levels; no home; a model that cannot be read). Java cannot run the page-only cases (a late model, a
// piece with no model, a texture that is not an URL, the events): the tests below build them.
// The defects are numbered 822 to 834 (docs/FORK.md): each test cites the base line (`git show 1e76c2c3:sh3djs/src/HomePieceOfFurniture3D.js`) and fails at the base.
import test from 'node:test';
import assert from 'node:assert/strict';
import { casesOf, differences, javaCases, pageCases, PIECE_BOX_STAGES } from '../support/builder-oracle.mjs';
import { loadScenePage, parseAppearance } from '../support/scene-dump.mjs';
import { modelUrl, piecePage, settle } from '../support/piece-cases.mjs';
import { PIECE_MODELS, pieceModelArchive } from '../support/piece-models.mjs';
import { pngOf, TEXTURE_URL } from '../support/builder-cases.mjs';
import { pageArray } from '../support/core.mjs';
import { javaDefaultPreferences } from '../support/test-preferences.mjs';

const IDS = ['pc1', 'pc2', 'pc3', 'pc4', 'pc5', 'pc6', 'pc8', 'pc9', 'pc11', 'pc12', 'pc13', 'pc14', 'pc15'];
const diffs = await differences('pieces');

test('every piece case is built by Java and by the page, stage by stage', () => {
  assert.deepEqual(casesOf('pieces').map((c) => c.id), IDS);
  assert.equal(diffs.size, 75);
  assert.deepEqual(PIECE_BOX_STAGES.filter((id) => !diffs.has(id)), []);
});

for (const id of IDS) {
  test(`${id}: the page's piece is Java's after every stage: the nodes, the transforms, the shapes with their triangles, the colours, the texture and its coordinates, the visibility, the pickable flags`, () => {
    for (const [key, found] of diffs) {
      if (key.startsWith(`${id}.`)) {
        assert.deepEqual(found, [], key);
      }
    }
  });
}

/** The stages of Java's output that repeat the stage before them, each with why: every other stage changes what Java builds (a stage that changes nothing tests nothing). */
const REPEATS = {
  'pc1.4': 'the centring of a model is read when it loads: changing it afterwards changes nothing, in Java or in the page',
  'pc6.2': 'the piece of a selected group is shown as selected, as when it is selected itself',
  'pc6.5': 'with editing in 3D off no selection box is shown, whatever is selected',
  'pc13.3': 'the model has no edge colour shape for the flag to hide (the hand-built model of the tests below has one)',
  'pc14.4': 'a rotation does not change the red box'
};

test('every stage of the oracle cases changes what Java builds, but the ones that say why they do not', () => {
  const repeats = [];
  for (const id of IDS) {
    for (let stage = 1; javaCases.has(`${id}.${stage}`); stage++) {
      if (JSON.stringify(javaCases.get(`${id}.${stage}`)) === JSON.stringify(javaCases.get(`${id}.${stage - 1}`))) {
        repeats.push(`${id}.${stage}`);
      }
    }
  }
  assert.deepEqual(repeats, Object.keys(REPEATS));
});

const attributeOf = (lines, shape, key) => {
  const appearances = lines.filter((line) => line.trim().startsWith('appearance '));
  return parseAppearance(appearances[shape])[key];
};

test('P5-T8-1 and P5-T8-2 pin what the comparison leaves out: the window pane keeps the model\'s specular colour where Java restores it with a shininess of 1/128, and a textured material keeps the loader\'s ambient colour', async () => {
  const page = await pageCases('pieces');
  // the pane (shape 2 of piece-window) after a colour, a texture, mirrored...: Java's restore gives 1/128, the page keeps the default (0)
  for (const id of ['pc4.1', 'pc4.2']) {
    assert.equal(attributeOf(javaCases.get(id), 2, 'specular'), '0.0078125 0.0078125 0.0078125', id);
    assert.equal(attributeOf(page.get(id), 2, 'specular'), '0.0 0.0 0.0', id);
  }
  // a colour over a shape whose material has no shininess (P5-T8-12): Java's default of 64 gives it a highlight, the page keeps drawing it without one
  assert.equal(attributeOf(javaCases.get('pc15.6'), 1, 'shininess'), '64.0');
  assert.equal(attributeOf(page.get('pc15.6'), 1, 'shininess'), '1.0');
  assert.equal(attributeOf(javaCases.get('pc15.6'), 1, 'specular'), '0.5 0.5 0.5');
  assert.equal(attributeOf(page.get('pc15.6'), 1, 'specular'), '0.0 0.0 0.0');
  // the textured material of obj-groups (shape 1): Java's loader turns the lights off and sets the ambient to 0.2
  for (const id of ['pc12.0', 'pc12.2', 'pc12.4', 'pc12.6']) {
    assert.equal(attributeOf(javaCases.get(id), 1, 'ambient'), '0.2 0.2 0.2', id);
    assert.equal(attributeOf(page.get(id), 1, 'ambient'), '0.1 0.1 0.1', id);
  }
});

// ---- the page-only cases ----

/** A page with the texture image, a home, and the pieces made by `piece`. */
async function rig() {
  const page = piecePage([]);
  const home = new page.Home();
  const preferences = javaDefaultPreferences(page);
  page.imageFiles.set(TEXTURE_URL, { width: 16, height: 8 });
  page.xhr.files.set(TEXTURE_URL, await pngOf(16, 8, true));
  const models = new Set();
  const content = (name) => {
    if (!models.has(name) && name !== 'missing') {
      models.add(name);
      page.xhr.files.set(modelUrl(name), pieceModelArchive(name));
    }
    return new page.URLContent(modelUrl(name));
  };
  const texture = (leftToRight = true) => new page.HomeTexture(new page.CatalogTexture('t', new page.URLContent(TEXTURE_URL), 100, 100), 10, 20, 0.5, 2, false, leftToRight);
  const piece = (name, { x = 100, model = content(name) } = {}) => {
    const catalog = new page.CatalogPieceOfFurniture(null, 'Piece', null, null, null, null, null, null, null, model, 80, 60, 90, 0, 1, true,
      null, null, false, null, null, true, true, true, true, null, null, null, null);
    const made = new page.HomePieceOfFurniture(catalog);
    made.setX(x);
    home.addPieceOfFurniture(made);
    return made;
  };
  return { page, home, preferences, content, texture, piece, build: (made, wait = false) => new page.HomePieceOfFurniture3D(made, home, preferences, wait) };
}

/** The shapes of the model of a built piece (not its selection box), in order. */
function modelShapes(page, root) {
  const found = [];
  const walk = (node) => {
    if (node instanceof page.Shape3D) {
      found.push(node);
    } else if (node instanceof page.Group3D) {
      node.getChildren().forEach(walk);
    }
  };
  walk(root.getChild(0).getChild(0).getChild(0));
  return found;
}

const isBox = (page, root) => modelShapes(page, root).length === 1 && modelShapes(page, root)[0].getUserData() === page.HomePieceOfFurniture3D.DEFAULT_BOX;

/** Counts what a function makes the scene fire: appearance events, node events, requests of a model. */
function counting(page) {
  const counts = { appearance: 0, node: 0, loadModel: 0 };
  const patch = (proto, name, key) => {
    const original = proto[name];
    proto[name] = function (...args) {
      counts[key]++;
      return original.apply(this, args);
    };
  };
  patch(page.Appearance3D.prototype, 'firePropertyChange', 'appearance');
  patch(page.Node3D.prototype, 'firePropertyChange', 'node');
  patch(page.ModelManager.getInstance(), 'loadModel', 'loadModel');
  return (action) => {
    counts.appearance = counts.node = counts.loadModel = 0;
    action();
    return { ...counts };
  };
}

test('defect 822: a texture that is not left to right starts at the model\'s origin (base 3D.js getTextureCoordinates read -lower.x * sx and the height term whatever the texture)', async () => {
  // base: HomePieceOfFurniture3D.js:547-548 `var sw = -lower [0] * sx; ... var tw = -lower [1] * ty + upper [2] * tz;` (Java: `texture.isLeftToRightOriented() ? ... : 0`)
  const { page, piece, build, texture } = await rig();
  // a model whose lower corner is not the origin, so that the terms are not 0 anyway
  page.xhr.files.set(modelUrl('shifted'), pieceModelArchive('piece-two', PIECE_MODELS['piece-two'].replace('v 0 0 0', 'v -1 -1 -1')));
  const shifted = () => new page.URLContent(modelUrl('shifted'));
  const left = piece('piece-two', { model: shifted() });
  const right = piece('piece-two', { x: 300, model: shifted() });
  left.setTexture(texture(false));
  right.setTexture(texture(true));
  const rootLeft = build(left);
  const rootRight = build(right);
  await settle(page);
  const planes = (root) => modelShapes(page, root).map((shape) => shape.getAppearance().getTextureCoordinatesGeneration());
  assert.ok(planes(rootLeft).every((p) => p.planeS[3] === 0 && p.planeT[3] === 0));
  assert.ok(planes(rootRight).every((p) => p.planeS[3] !== 0 && p.planeT[3] !== 0));
});

test('defect 823: removing a colour gives the shapes their own ambient colour back, also when the model left it unset (base 3D.js:476 restored it only when the default one was set, so a red piece kept a red ambient colour)', async () => {
  // base: HomePieceOfFurniture3D.js:630-632 `if (defaultAppearance.getAmbientColor() !== undefined) { appearance.setAmbientColor(...) }`; the page's loader leaves the ambient colour of most materials unset
  const { page, piece, build } = await rig();
  const made = piece('piece-two');
  const root = build(made);
  await settle(page);
  const before = modelShapes(page, root).map((shape) => shape.getAppearance().getAmbientColor());
  made.setColor(0xFF0000);
  root.update();
  assert.ok(modelShapes(page, root).every((shape) => shape.getAppearance().getAmbientColor()[0] === 1));
  made.setColor(null);
  root.update();
  assert.ok(modelShapes(page, root).every((shape, i) => shape.getAppearance().getAmbientColor() === before[i]));
});

test('defect 824: a colour with no shininess of its own keeps the model\'s shininess, not the one the previous colour left (base 3D.js:442 read the current appearance: 0 then none gave 1/128)', async () => {
  // base: HomePieceOfFurniture3D.js:441-446 `appearance.getSpecularColor() !== undefined && appearance.getShininess() !== undefined ? appearance.getShininess() / 128 : 0` (Java reads the default material)
  const { page, piece, build } = await rig();
  const made = piece('piece-two');
  const root = build(made);
  await settle(page);
  const original = modelShapes(page, root).map((shape) => [Array.from(shape.getAppearance().getSpecularColor()), shape.getAppearance().getShininess()]);
  made.setColor(0x0000FF);
  made.setShininess(0);
  root.update();
  made.setShininess(null);
  root.update();
  modelShapes(page, root).forEach((shape, i) => {
    assert.equal(shape.getAppearance().getShininess(), original[i][1]);
    assert.deepEqual(Array.from(shape.getAppearance().getSpecularColor()), original[i][0].map((s) => Math.fround(original[i][1] / 128)));
  });
});

/** A piece of the corpus model with a textured material of its own (obj-groups, whose second shape has texture coordinates). */
async function texturedRig() {
  const context = await rig();
  const { page, piece, build } = context;
  const made = piece('corpus/obj-groups');
  const root = build(made);
  await settle(page);
  const shape = modelShapes(page, root).find((s) => s.getAppearance().getTextureImage() != null);
  assert.ok(shape !== undefined);
  return { ...context, made, root, shape };
}

test('defect 825: removing the piece\'s texture gives a shape that has its own texture its own coordinates back (base 3D.js:634-636 restored the generation only when the default one was set: the generated planes stayed)', async () => {
  // base: HomePieceOfFurniture3D.js:633-636 `if (defaultAppearance.getTextureCoordinatesGeneration() !== undefined) appearance.setTextureCoordinatesGeneration(...)`
  const { page, made, root, shape, texture } = await texturedRig();
  assert.equal(shape.getAppearance().getTextureCoordinatesGeneration(), undefined);
  made.setTexture(texture());
  root.update();
  assert.notEqual(shape.getAppearance().getTextureCoordinatesGeneration(), undefined);
  made.setTexture(null);
  root.update();
  await settle(page);
  assert.equal(shape.getAppearance().getTextureCoordinatesGeneration(), undefined);
});

test('defect 825: a material with a texture of its own, over a shape that has coordinates of its own, takes over from the piece\'s texture without its generated planes (base 3D.js:640-648, restoreDefaultTextureCoordinatesGeneration)', async () => {
  const { page, made, root, shape, texture } = await texturedRig();
  made.setTexture(texture());
  root.update();
  made.setTexture(null);
  made.setModelMaterials([new page.HomeMaterial('textured', null, null, texture(), null)]);
  root.update();
  await settle(page);
  assert.equal(shape.getAppearance().getTextureCoordinatesGeneration(), undefined);
});

test('defect 826: removing the piece\'s texture or giving it a colour gives the shape its own texture transformation back (base 3D.js:476-487 and 626-640 never restored it: the texture of the model was drawn with the scale and offset of the one removed)', async () => {
  // base: HomePieceOfFurniture3D.js:456-464 (the colour branch sets only the generation) and restoreDefaultAppearance (no texture transform); Java restores the texture attributes
  const { page, made, root, shape, texture } = await texturedRig();
  const original = shape.getAppearance().getTextureTransform();
  made.setTexture(texture());
  root.update();
  assert.notDeepEqual(Array.from(shape.getAppearance().getTextureTransform()), original === undefined ? [] : Array.from(original));
  made.setTexture(null);
  root.update();
  await settle(page);
  assert.equal(shape.getAppearance().getTextureTransform(), original);
  made.setTexture(texture());
  root.update();
  made.setTexture(null);
  made.setColor(0x00FF00);
  root.update();
  assert.equal(shape.getAppearance().getTextureTransform(), original);
});

/** Models that are told, in the order the test chooses, which of two pieces' models arrives: `early` is already loaded by the model manager, `late` is requested and waits for the flush. */
async function lateRig() {
  const context = await rig();
  const { page, piece, build } = context;
  const early = piece('piece-window', { x: 0 });
  build(early);
  await settle(page);
  return { ...context, early };
}

test('defect 827: a model that arrives after the piece asked for another one is ignored (base 3D.js:79-90 had no check: the old model replaced the new one and the piece showed a model it no longer has)', async () => {
  // base: HomePieceOfFurniture3D.js:79-90 `modelUpdated : function(modelRoot) { ... piece3D.updatePieceOfFurnitureModelNode(...) }`, no token
  const { page, piece, build, content } = await lateRig();
  const made = piece('piece-two');
  const root = build(made);
  assert.ok(isBox(page, root));
  // the window's model is in the manager: asking for it answers at once, before the model of piece-two, which the flush brings
  made.setModel(content('piece-window'));
  root.update();
  assert.equal(modelShapes(page, root).length, 3);
  await settle(page);
  assert.equal(modelShapes(page, root).length, 3, 'the late model of piece-two replaced the window\'s');
});

test('defect 827: a late model error is ignored too: the piece keeps the model it asked for last', async () => {
  // base: HomePieceOfFurniture3D.js:91-95, `modelError` replaced the scene with the red box without a check
  const { page, piece, build, content } = await lateRig();
  const made = piece('missing', { model: content('missing') });
  const root = build(made);
  made.setModel(content('piece-window'));
  root.update();
  assert.equal(modelShapes(page, root).length, 3);
  await settle(page);
  assert.equal(modelShapes(page, root).length, 3);
  assert.ok(!isBox(page, root));
});

test('defect 828: an update while the model loads does not ask for it again, whatever the model\'s rotation (base 3D.js:73 stored the identity rotation on the box: a rotated model was requested again by every update)', async () => {
  // base: HomePieceOfFurniture3D.js:62 `normalization.setUserData(PieceOfFurniture.IDENTITY_ROTATION)` compared by update() with the piece's rotation
  const { page, piece, build } = await rig();
  const count = counting(page);
  const made = piece('piece-two');
  made.setModelRotation([[0, 1, 0], [-1, 0, 0], [0, 0, 1]]);
  let root;
  assert.equal(count(() => { root = build(made); }).loadModel, 1);
  assert.equal(count(() => { root.update(); root.update(); }).loadModel, 0);
  await settle(page);
  assert.equal(modelShapes(page, root).length, 2);
  // a rotation that changes while it loads is a new request
  const other = piece('piece-two', { x: 500 });
  const second = build(other);
  other.setModelRotation([[0, 0, 1], [0, 1, 0], [-1, 0, 0]]);
  assert.equal(count(() => second.update()).loadModel, 1);
  await settle(page);
  assert.equal(modelShapes(page, second).length, 2);
});

test('defect 829: a piece removed from the scene while its model loads does not build the model, and what waits for it is told (base 3D.js:79-90 built the model into the detached branch and the wait function was called)', async () => {
  // base: HomePieceOfFurniture3D.js:79 (no check that the branch is still in the scene); deleteObject (HomeComponent3D.js:2775) detaches the branch
  const { page, piece, home, preferences } = await rig();
  const made = piece('piece-two');
  const calls = [];
  const root = new page.HomePieceOfFurniture3D(made, home, preferences, (piece3D) => calls.push(piece3D));
  const scene = new page.BranchGroup3D();
  scene.addChild(root);
  root.detach();
  assert.deepEqual(calls, [root]);
  const count = counting(page);
  assert.deepEqual(count(() => { page.xhr.flush(); }).node, 0);
  await settle(page);
  assert.ok(isBox(page, root), 'the detached piece built its model');
  assert.equal(calls.length, 1);
  // detaching twice, or a piece whose load ended, tells no one
  root.detach();
  assert.equal(calls.length, 1);
});

test('a piece hidden or changed while its model loads shows the model it has when the model arrives: hidden shapes, the new colour, no box left', async () => {
  const { page, piece, build } = await rig();
  const hidden = piece('piece-two');
  const coloured = piece('piece-two', { x: 400 });
  const rootHidden = build(hidden);
  const rootColoured = build(coloured);
  hidden.setVisible(false);
  rootHidden.update();
  coloured.setColor(0xFF0000);
  rootColoured.update();
  await settle(page);
  assert.equal(modelShapes(page, rootHidden).length, 2);
  assert.ok(modelShapes(page, rootHidden).every((shape) => shape.getAppearance().isVisible() === false));
  assert.ok(modelShapes(page, rootColoured).every((shape) => shape.getAppearance().getDiffuseColor()[0] === 1 && shape.getAppearance().getDiffuseColor()[1] === 0));
  hidden.setVisible(true);
  rootHidden.update();
  assert.ok(modelShapes(page, rootHidden).every((shape) => shape.getAppearance().isVisible()));
});

test('defect 830: a piece with no model to read shows the red box instead of stopping the 3D view, and a model given later replaces it (base 3D.js:70-71 passed null to the model manager: a TypeError from the constructor, and from update())', async () => {
  // base: HomePieceOfFurniture3D.js:67-71 `ModelManager.getInstance().loadModel(model, ...)` with a null model, and update() `piece.getModel().equals(...)`; a home file reaches it with a piece whose model is missing
  const { page, piece, build, content } = await rig();
  const made = piece('piece-two', { model: null });
  const root = build(made);
  await settle(page);
  assert.ok(isBox(page, root));
  assert.deepEqual(Array.from(modelShapes(page, root)[0].getAppearance().getDiffuseColor()), [1, 0, 0]);
  root.update();
  assert.ok(isBox(page, root));
  made.setModel(content('piece-two'));
  root.update();
  await settle(page);
  assert.equal(modelShapes(page, root).length, 2);
});

test('a model that cannot be read leaves the red box, which an update keeps until the model changes, and the scene stays usable', async () => {
  const { page, piece, build, content } = await rig();
  const made = piece('missing', { model: content('missing') });
  const root = build(made);
  assert.ok(isBox(page, root), 'the white box while it loads');
  assert.deepEqual(Array.from(modelShapes(page, root)[0].getAppearance().getDiffuseColor()), [1, 1, 1]);
  await settle(page);
  assert.ok(isBox(page, root));
  assert.deepEqual(Array.from(modelShapes(page, root)[0].getAppearance().getDiffuseColor()), [1, 0, 0]);
  made.setX(900);
  root.update();
  await settle(page);
  assert.ok(isBox(page, root));
  made.setModel(content('piece-two'));
  root.update();
  await settle(page);
  assert.equal(modelShapes(page, root).length, 2);
});

test('defect 831: the function that waits for the piece is called once, when every shape has its texture (base 3D.js:488-497 counted down to 0 after the first cached texture: called early, and again for each other shape)', async () => {
  // base: HomePieceOfFurniture3D.js:422 `getTextureObserver` increments, textureUpdated `--piece3D.modifiedTexturesCount === 0` runs inside the loop over the shapes when the texture is cached
  const { page, piece, build, texture } = await rig();
  const first = piece('piece-two');
  first.setTexture(texture());
  build(first);
  await settle(page);
  const second = piece('piece-two', { x: 500 });
  second.setTexture(texture());
  const calls = [];
  let root;
  root = build(second, (piece3D) => calls.push(modelShapes(page, piece3D).map((shape) => shape.getAppearance().getTextureImage() != null)));
  await settle(page);
  assert.ok(root !== undefined);
  assert.deepEqual(calls, [[true, true]]);
});

test('defect 833: a texture whose image is not an URL gets the error image (base 3D.js:303 passed it to the texture manager: a TypeError from update())', async () => {
  // base: HomePieceOfFurniture3D.js:303 `TextureManager.getInstance().loadTexture(texture.getImage(), 0, ...)`; Object3DBranch.loadAppearanceTexture does the same for the other builders (P5-T7-10)
  const { page, piece, build, texture } = await rig();
  const made = piece('piece-two');
  const root = build(made);
  await settle(page);
  const odd = new page.HomeTexture(new page.CatalogTexture('t', { getURL: undefined }, 100, 100), 0, 0, 0, 1, false, true);
  made.setTexture(odd);
  root.update();
  assert.ok(modelShapes(page, root).every((shape) => shape.getAppearance().getTextureImage() === page.TextureManager.getInstance().getErrorImage()));
  made.setTexture(texture());
  root.update();
  await settle(page);
  assert.ok(modelShapes(page, root).every((shape) => shape.getAppearance().getTextureImage() !== page.TextureManager.getInstance().getErrorImage()));
});

/** Counts the events the canvas would hear (those a real listener receives, not the calls of `firePropertyChange`, which drops an unchanged value): on the appearances of the shapes of a built piece and on its transform. */
function delivered(page, root) {
  const counts = { appearance: 0, transform: 0 };
  for (const shape of modelShapes(page, root)) {
    shape.getAppearance().addPropertyChangeListener({ propertyChange: () => counts.appearance++ });
  }
  root.getChild(0).addPropertyChangeListener('TRANSFORM', { propertyChange: () => counts.transform++ });
  return (action) => {
    counts.appearance = counts.transform = 0;
    action();
    return { ...counts };
  };
}

test('defects 834 and 835: an update with nothing changed delivers no event, whatever the piece has, and moving or turning a piece delivers only its own transform (base: mirrored, shininess, flags, materials or a removed colour delivered 1 to 10 events per update, each of which scans the scene\'s geometries and repaints; a plain piece delivered none)', async () => {
  // base: HomePieceOfFurniture3D.js:466 `this.setCullFace(...)` after `restoreDefaultAppearance` that had set the model's cull face back: 2 -> undefined, undefined -> 2 on every update of a mirrored piece
  const { page, piece, build, texture } = await rig();
  const pieces = {
    plain: () => {},
    mirrored: (made) => made.setModelMirrored(true),
    shininess: (made) => made.setShininess(0.5),
    'shininess 0': (made) => made.setShininess(0),
    flags: (made) => made.setModelFlags(page.PieceOfFurniture.SHOW_BACK_FACE),
    'material shininess': (made) => made.setModelMaterials([new page.HomeMaterial('flgrey', null, null, null, 0.7)]),
    'material colour on one shape': (made) => made.setModelMaterials([new page.HomeMaterial('flgrey', null, 0xFF00FF00, null, null)]),
    'material texture on one shape': (made) => made.setModelMaterials([new page.HomeMaterial('flgrey', null, null, texture(), null)]),
    coloured: (made) => made.setColor(0xFF0000),
    'coloured, then removed': (made) => made.setColor(null),
    'textured and mirrored': (made) => {
      made.setTexture(texture());
      made.setModelMirrored(true);
    }
  };
  for (const [name, setup] of Object.entries(pieces)) {
    const made = piece('piece-two');
    if (name === 'coloured, then removed') {
      made.setColor(0xFF0000);
    }
    const root = build(made);
    await settle(page);
    if (name === 'coloured, then removed') {
      made.setColor(null);
      root.update();
    } else {
      setup(made);
      root.update();
    }
    await settle(page);
    const count = delivered(page, root);
    assert.deepEqual(count(() => root.update()), { appearance: 0, transform: 0 }, `idle ${name}`);
    made.setX(made.getX() + 10);
    assert.deepEqual(count(() => root.update()), { appearance: 0, transform: 1 }, `move ${name}`);
    made.setAngle(0.4);
    assert.deepEqual(count(() => root.update()), { appearance: 0, transform: 1 }, `turn ${name}`);
  }
});

test('defect 834, what must still fire: a colour, a hidden piece, a mirror and a new model reach the shapes (an event is saved only when the value is the same)', async () => {
  const { page, piece, build } = await rig();
  const made = piece('piece-two');
  const root = build(made);
  await settle(page);
  const count = delivered(page, root);
  made.setColor(0x00FF00);
  assert.ok(count(() => root.update()).appearance > 0);
  made.setColor(null);
  root.update();
  made.setVisible(false);
  assert.equal(count(() => root.update()).appearance, 2, 'one per shape');
  made.setVisible(true);
  root.update();
  made.setModelMirrored(true);
  assert.equal(count(() => root.update()).appearance, 2, 'the cull face of each shape, once');
  assert.ok(modelShapes(page, root).every((shape) => shape.getAppearance().getCullFace() === page.Appearance3D.CULL_FRONT && shape.getAppearance().isVisible()));
  made.setModelMirrored(false);
  assert.equal(count(() => root.update()).appearance, 2);
  assert.ok(modelShapes(page, root).every((shape) => shape.getAppearance().getCullFace() === page.Appearance3D.CULL_BACK));
});

test('the piece adds no listener to the home, the pieces, the scene or the appearances, and keeps one model shared by all the pieces that use it', async () => {
  const { page, piece, build } = await rig();
  let added = 0;
  for (const [proto, name] of [[page.Home.prototype, 'addPropertyChangeListener'], [page.HomeObject.prototype, 'addPropertyChangeListener'], [page.Node3D.prototype, 'addPropertyChangeListener'],
    [page.Appearance3D.prototype, 'addPropertyChangeListener'], [page.Group3D.prototype, 'addChildrenListener']]) {
    const original = proto[name];
    proto[name] = function (...args) {
      added++;
      return original.apply(this, args);
    };
  }
  const pieces = [piece('piece-two', { x: 0 }), piece('piece-two', { x: 300 }), piece('piece-two', { x: 600 })];
  const roots = pieces.map((made) => build(made));
  await settle(page);
  roots.forEach((root) => root.update());
  roots[0].detach();
  assert.equal(added, 0);
  const geometries = roots.map((root) => modelShapes(page, root).map((shape) => shape.getGeometries()[0]));
  assert.ok(geometries[1].every((geometry, i) => geometry === geometries[0][i] && geometry === geometries[2][i]), 'one geometry per shape, shared');
  assert.ok(modelShapes(page, roots[0])[0].getAppearance() !== modelShapes(page, roots[1])[0].getAppearance(), 'an appearance per piece');
});

test('the constructors: with the preferences and the wait flag, or the wait flag alone; a piece with no home has no selection box (P5-T8-11)', async () => {
  const { page, home, piece, preferences } = await rig();
  const made = piece('piece-two');
  const withPreferences = new page.HomePieceOfFurniture3D(made, home, preferences, false);
  assert.equal(withPreferences.getUserPreferences(), preferences);
  const without = new page.HomePieceOfFurniture3D(made, null, false);
  assert.equal(without.getUserPreferences(), null);
  assert.equal(without.getHome(), null);
  // a piece with no home has no selection box
  assert.equal(without.getChild(0).getChild(0).getChildren().length, 1);
  await settle(page);
  assert.equal(without.getChild(0).getChild(0).getChildren().length, 1);
  assert.equal(withPreferences.getChild(0).getChild(0).getChildren().length, 2);
  assert.equal(typeof page.HomePieceOfFurniture3D.DEFAULT_BOX, 'object');
  assert.equal(page.HomePieceOfFurniture3D.SELECTION_BOX_GEOMETRY.constructor, page.IndexedLineArray3D);
  assert.equal(typeof without.update, 'function');
  // the preferences given without the wait flag are kept, and the model is not waited for (the base took them for the flag and read the model at once)
  const noFlag = new page.HomePieceOfFurniture3D(made, home, preferences);
  assert.equal(noFlag.getUserPreferences(), preferences);
  assert.equal(noFlag.getChild(0).getChild(0).getChildren().length, 2);
  const waits = new page.HomePieceOfFurniture3D(made, null, true);
  assert.equal(waits.getUserPreferences(), null);
});

// A model built by hand and handed to the piece in place of a read one: the oracle's models (OBJ text) have no named transform groups, no links and no shape with a transparency,
// which are what a model of the catalogue (Collada, 3DS) brings. The expected values are Java's code (HomePieceOfFurniture3D.java: updateTransformation, setColorAndTexture, setVisible,
// setTransparentShapeNotPickable), cited in each test; no oracle compares them (the Java program has no loader for such a model).
async function handRig() {
  const context = await rig();
  const { page } = context;
  const parts = {};
  const shape = (name, setup) => {
    const appearance = new page.Appearance3D(name);
    setup(appearance);
    return new page.Box3D(1, 1, 1, appearance);
  };
  const plain = shape('plain', () => {});
  const clear = shape('clear', (a) => {
    a.setTransparency(0.5);
    a.setCullFace(page.Appearance3D.CULL_NONE);
  });
  const edge = shape(`${page.ModelManager.EDGE_COLOR_MATERIAL_PREFIX}outline`, () => {});
  const linked = shape('linked', (a) => a.setTransparency(0.25));
  const shared = new page.SharedGroup3D();
  shared.addChild(linked);
  const linkedBare = new page.Shape3D(page.HomePieceOfFurniture3D.SELECTION_BOX_GEOMETRY, null);
  shared.addChild(linkedBare);
  const hinge = new page.TransformGroup3D();
  hinge.setName(`hinge${page.ModelManager.DEFORMABLE_TRANSFORM_GROUP_SUFFIX}`);
  hinge.addChild(plain);
  const root = new page.Group3D();
  root.addChild(hinge);
  root.addChild(clear);
  root.addChild(edge);
  root.addChild(new page.Link3D(shared));
  root.addChild(new page.Link3D(null));
  // a shape with no appearance of its own (Java: `appearance == null` gives it a new one)
  const bare = new page.Shape3D(page.HomePieceOfFurniture3D.SELECTION_BOX_GEOMETRY, null);
  root.addChild(bare);
  // a shape drawn on its back faces by the model itself (Java's polygon attributes of the model: cull front)
  const front = shape('front', (a) => a.setCullFace(page.Appearance3D.CULL_FRONT));
  root.addChild(front);
  Object.assign(parts, { plain, clear, edge, linked, hinge, bare, linkedBare, front });
  page.ModelManager.getInstance().loadModel = (content, wait, observer) => observer.modelUpdated(root);
  return { ...context, parts };
}

const hingeMatrix = (page, rows) => new page.Transformation('hinge', rows);

test('the model transformations reach the transform group of that name, as Java\'s updateTransformation sets its matrix, and the groups that are not named go back to the identity', async () => {
  const { page, piece, build, parts } = await handRig();
  const rows = [[0, -1, 0, 5], [1, 0, 0, 6], [0, 0, 1, 7]];
  const made = piece('piece-two');
  made.setModelTransformations([hingeMatrix(page, rows)]);
  const root = build(made);
  const read = () => {
    const matrix = new Float32Array(16);
    parts.hinge.getTransform(matrix);
    return [...matrix];
  };
  const expected = [0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 1, 0, 5, 6, 7, 1];
  assert.deepEqual(read(), expected);
  // a transformation that changes is applied again and the model is normalized again (Java: updateModelTransformations(this) then getNormalizedTransform)
  made.setModelTransformations([hingeMatrix(page, [[1, 0, 0, 1], [0, 1, 0, 2], [0, 0, 1, 3]])]);
  root.update();
  assert.deepEqual(read(), [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 2, 3, 1]);
  // the same transformation again changes nothing, and no event (the node would fire one)
  const events = counting(page);
  assert.equal(events(() => root.update()).node, 0);
  // no transformation: the group goes back to the identity (Java's setNotUpdatedTranformationsToIdentity)
  made.setModelTransformations(null);
  root.update();
  assert.deepEqual(read(), [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
});

test('defect 844: a transform group is deformable when its name ends with the suffix, for the piece and for the preview of the model as for the model manager', async () => {
  // base: HomePieceOfFurniture3D.js `name.indexOf(suffix) === name.length - suffix.length` missed a name that holds the suffix twice; ModelPreviewComponent.js:703 (the base's, now sh3djs/src/ui/ModelPreviewComponent.ts and ModelPreviewModel.transformationName) `name.lastIndexOf(suffix) ===
  // name.length - suffix.length` took every name of one letter less than the suffix (-1 is then the difference), and removed the transformation such a group of the file has
  const page = loadScenePage([]);
  const { prototype } = page.ModelPreviewComponent;
  const moved = Float32Array.of(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 5, 6, 7, 1);
  const suffix = page.ModelManager.DEFORMABLE_TRANSFORM_GROUP_SUFFIX;
  for (const [name, deformable] of [[`lid${suffix}`, true], [`lid${suffix}${suffix}`, true], ['x'.repeat(suffix.length - 1), false], [`lid${suffix}s`, false], [undefined, false]]) {
    const root = new page.Group3D();
    const group = new page.TransformGroup3D(moved);
    if (name !== undefined) {
      group.setName(name);
    }
    root.addChild(group);
    const isMoved = () => {
      const matrix = new Float32Array(16);
      group.getTransform(matrix);
      return matrix[12] === 5;
    };
    assert.equal(page.ModelManager.getInstance().isDeformableGroup(group), deformable, name);
    prototype.setNodeTransformations(root, null);
    assert.equal(isMoved(), !deformable, `the preview, ${name}`);
    group.setTransform(moved);
    page.HomePieceOfFurniture3D.prototype.setNotUpdatedTransformationsToIdentity(root, null);
    assert.equal(isMoved(), !deformable, `the piece, ${name}`);
  }
});

test('back faces, edge colour shapes, links and transparent shapes: Java\'s setVisible and setTransparentShapeNotPickable on a model with links', async () => {
  const { page, piece, build, parts } = await handRig();
  const catalog = new page.CatalogDoorOrWindow(null, 'Door', null, null, null, null, null, null, null, new page.URLContent(modelUrl('piece-two')), 80, 20, 90, 0, 1, true,
    page.PieceOfFurniture.DEFAULT_CUT_OUT_SHAPE, 1, 0, false, true, pageArray(page, []), null, false, null, null, true, true, true, null, null, null, null);
  const made = new page.HomeDoorOrWindow(catalog);
  made.setX(100);
  made.setModelFlags(page.PieceOfFurniture.SHOW_BACK_FACE | page.PieceOfFurniture.HIDE_EDGE_COLOR_MATERIAL);
  const root = build(made);
  const flip = (shape) => shape.getAppearance().isBackFaceNormalFlip();
  // Java's setCullFace: `mirrored ^ backFaceShown ^ (default == CULL_FRONT)` is front: a shape that culls its front by default is culled at the back when back faces are shown
  assert.ok(parts.front.getAppearance().getCullFace() === page.Appearance3D.CULL_BACK && parts.plain.getAppearance().getCullFace() === page.Appearance3D.CULL_FRONT);
  // a shape whose back face alone is shown has its normals flipped, as Java's `backFaceNormalFlip != (cullFace == CULL_FRONT)`; the one that shows its front face now, and the one
  // drawn on both faces (clear), keep theirs (defect 839)
  assert.deepEqual([parts.plain, parts.edge, parts.linked, parts.front, parts.clear].map(flip), [true, true, true, false, false]);
  assert.ok(parts.edge.getAppearance().isVisible() === false && parts.plain.getAppearance().isVisible() === true && parts.linked.getAppearance().isVisible() === true);
  // transparent shapes cannot be picked, the others can (Java: transparency > 0 sets the pickable capability off)
  assert.ok(parts.clear.isPickable() === false && parts.linked.isPickable() === false && parts.plain.isPickable() === true);
  // a colour keeps the transparency and the cull face the shapes had (Java: restoreTransparencyAndCullFace), and none gives them back
  made.setColor(0xFF0000);
  root.update();
  assert.ok(parts.clear.getAppearance().getTransparency() === Math.fround(0.5) && parts.linked.getAppearance().getTransparency() === Math.fround(0.25));
  made.setColor(null);
  root.update();
  assert.ok(parts.clear.getAppearance().getTransparency() === Math.fround(0.5) && parts.linked.getAppearance().getTransparency() === Math.fround(0.25));
  made.setTexture(null);
  made.setModelFlags(0);
  root.update();
  assert.ok(parts.edge.getAppearance().isVisible() === true);
  // with the flag back to false no normal stays flipped, and the model's own cull faces are back
  assert.deepEqual([parts.plain, parts.edge, parts.linked, parts.front, parts.clear].map(flip), [false, false, false, false, false]);
  assert.ok(parts.front.getAppearance().getCullFace() === page.Appearance3D.CULL_FRONT && parts.plain.getAppearance().getCullFace() === page.Appearance3D.CULL_BACK);
});

test('defect 839: a transparent texture put on a piece that shows its back faces draws both faces with their own normals, and taken off, or replaced by an opaque one, the back faces are flipped again', async () => {
  const { page, piece, build, parts, texture } = await handRig();
  const state = (shape) => [shape.getAppearance().getCullFace(), shape.getAppearance().isBackFaceNormalFlip()];
  const { CULL_NONE, CULL_FRONT, CULL_BACK } = page.Appearance3D;
  const made = piece('piece-two');
  made.setModelFlags(page.PieceOfFurniture.SHOW_BACK_FACE);
  const root = build(made);
  assert.deepEqual([state(parts.plain), state(parts.front)], [[CULL_FRONT, true], [CULL_BACK, false]]);
  made.setTexture(await alphaTexture(page));
  root.update();
  await settle(page);
  assert.deepEqual([state(parts.plain), state(parts.front)], [[CULL_NONE, false], [CULL_NONE, false]]);
  made.setTexture(null);
  root.update();
  assert.deepEqual([state(parts.plain), state(parts.front)], [[CULL_FRONT, true], [CULL_BACK, false]]);
  made.setTexture(await alphaTexture(page));
  root.update();
  await settle(page);
  made.setTexture(texture());
  root.update();
  await settle(page);
  assert.deepEqual([state(parts.plain), state(parts.front)], [[CULL_FRONT, true], [CULL_BACK, false]]);
  // a mirrored piece shows the same face of its model, seen from the other side of the mirror: its normals need no flip
  made.setModelFlags(0);
  made.setModelMirrored(true);
  root.update();
  await settle(page);
  assert.deepEqual([state(parts.plain), state(parts.front)], [[CULL_FRONT, false], [CULL_BACK, false]]);
});

test('a material with a colour whose alpha is set colours the shape of that name and keeps its transparency, as Java\'s setColorAndTexture', async () => {
  const { page, piece, build, parts } = await handRig();
  const made = piece('piece-two');
  made.setModelMaterials([new page.HomeMaterial('clear', null, 0xFF0000FF, null, null)]);
  build(made);
  const appearance = parts.clear.getAppearance();
  assert.deepEqual([...appearance.getDiffuseColor()], [0, 0, 1]);
  assert.ok(appearance.getTransparency() === Math.fround(0.5) && appearance.getTextureImage() === null);
  assert.ok(parts.plain.getAppearance().getDiffuseColor() === undefined || parts.plain.getAppearance().getDiffuseColor()[2] !== 1);
});

test('a piece turned around a horizontal axis is placed by its model\'s centre when the model is built (Java: updatePieceOfFurnitureTransform after the model is added)', async () => {
  const { page, piece, build } = await handRig();
  const made = piece('piece-two');
  made.setPitch(0.3);
  const root = build(made);
  const matrix = new Float32Array(16);
  root.getChild(0).getTransform(matrix);
  const plain = piece('piece-two');
  const flat = new Float32Array(16);
  build(plain).getChild(0).getTransform(flat);
  assert.ok(matrix.some((value, i) => value !== flat[i]));
});

test('defect 843: a shape with no appearance has one before its model joins the scene, so what listens to the scene from then on is told of what the piece changes on it', async () => {
  // base: HomePieceOfFurniture3D.js:433-438 `appearance = new Appearance3D(); node.setAppearance(appearance);` after `transformGroup.addChild(modelBranch)`: the canvas had
  // prepared the shape as one with no appearance, and listened to none (a COLLADA geometry with no material, see tests/e2e/back-faces.spec.ts)
  const { page, home, piece, preferences, parts } = await handRig();
  const scene = new page.BranchGroup3D();
  const made = piece('piece-two', { model: null });
  const root = new page.HomePieceOfFurniture3D(made, home, preferences, false);
  scene.addChild(root);
  // what the two shapes have when the last branch is added: the box that stands for the model, then the model
  let joined = [];
  root.getChild(0).addChildrenListener({
    childAdded: () => { joined = [parts.bare.getAppearance(), parts.linkedBare.getAppearance()]; },
    childRemoved: () => {}
  });
  made.setModel(new page.URLContent(modelUrl('piece-two')));
  root.update();
  assert.deepEqual(joined.map((appearance) => appearance instanceof page.Appearance3D), [true, true]);
  made.setColor(0xFF0000);
  root.update();
  assert.ok(joined[0] === parts.bare.getAppearance() && joined[1] === parts.linkedBare.getAppearance());
  assert.deepEqual(joined.map((appearance) => [...appearance.getDiffuseColor()]), [[1, 0, 0], [1, 0, 0]]);
});

test('a shape with no appearance gets one, and what the model changed on a shape after the piece took its colour is given back with the colour removed (Java: restoreDefaultMaterialAndTexture sets the default transparency and polygon attributes)', async () => {
  const { page, piece, build, parts } = await handRig();
  const made = piece('piece-two');
  made.setColor(0xFF0000);
  made.setModelFlags(page.PieceOfFurniture.SHOW_BACK_FACE);
  made.setVisible(true);
  const root = build(made);
  assert.ok(parts.bare.getAppearance() !== null && parts.bare.getAppearance().isVisible() === true);
  // the transparency of a shape changed by someone else is the default one again with the next colour, and with the colour removed
  parts.clear.getAppearance().setTransparency(0);
  made.setColor(0x00FF00);
  root.update();
  assert.equal(parts.clear.getAppearance().getTransparency(), Math.fround(0.5));
  parts.clear.getAppearance().setTransparency(0);
  made.setColor(null);
  root.update();
  assert.equal(parts.clear.getAppearance().getTransparency(), Math.fround(0.5));
});

test('a texture that cannot be read gets the error image, and what waits for the piece is told (Java: the texture manager answers the error image)', async () => {
  const { page, piece, build } = await rig();
  const made = piece('piece-two');
  made.setTexture(new page.HomeTexture(new page.CatalogTexture('t', new page.URLContent('http://scene.test/missing-texture.png'), 100, 100), 0, 0, 0, 1, false, true));
  const told = [];
  const root = build(made, (done) => told.push(done));
  await settle(page);
  assert.ok(modelShapes(page, root).every((shape) => shape.getAppearance().getTextureImage() === page.TextureManager.getInstance().getErrorImage()));
  assert.equal(told.length, 1);
});

test('a material is found by its key when it has one, and by its name when it has none', async () => {
  const { page, piece, build, parts } = await handRigWithNames();
  const made = piece('piece-two');
  made.setModelMaterials([
    new page.HomeMaterial('other name', 'keyed', 0xFF00FF00, null, null),
    new page.HomeMaterial('clear', 'not the key of any shape', 0xFFFF0000, null, null)]);
  build(made);
  assert.deepEqual([...parts.plain.getAppearance().getDiffuseColor()], [0, 1, 0]);
  assert.ok(parts.clear.getAppearance().getDiffuseColor() === undefined || parts.clear.getAppearance().getDiffuseColor()[0] !== 1);
});

async function handRigWithNames() {
  const context = await handRig();
  context.parts.plain.getAppearance().setName('keyed');
  return context;
}

/** A rig whose texture manager answers nothing until told (`pending` keeps the observers in the order they were asked). */
async function heldRig() {
  const context = await rig();
  const pending = [];
  context.page.TextureManager.getInstance().loadTexture = (...args) => pending.push(args[args.length - 1]);
  return { ...context, pending };
}

test('defect 832: the textures of a model that was replaced do not report the loading end of the new one, which is told once, when its own textures are there (base 3D.js:355 reset one counter shared by both loads: with the first model in and its texture pending, the base called the waiter once with [false, false, false])', async () => {
  // base: HomePieceOfFurniture3D.js:355 `this.modifiedTexturesCount = 0` at the arrival of each model, the counter of the replaced load's observers still decrements it
  const { page, piece, build, texture, content, pending } = await heldRig();
  const calls = [];
  const made = piece('piece-two', { x: 500 });
  made.setTexture(texture());
  const root = build(made, (piece3D) => calls.push(modelShapes(page, piece3D).map((shape) => shape.getAppearance().getTextureImage() != null)));
  await settle(page);
  const old = pending.splice(0);
  assert.equal(old.length, 2, 'the first model has its two textures pending');
  made.setModel(content('piece-window'));
  root.update();
  await settle(page);
  const wanted = pending.splice(0);
  assert.equal(wanted.length, 2, 'the new model asks for its own (the third shape is the window\'s pane, which a texture of the piece does not reach)');
  // the textures of the replaced model arrive: nothing is reported
  old.forEach((observer) => observer.textureUpdated(page.TextureManager.getInstance().getWaitImage()));
  assert.deepEqual(calls, []);
  wanted.forEach((observer) => observer.textureUpdated(page.TextureManager.getInstance().getWaitImage()));
  assert.deepEqual(calls, [[true, true, false]]);
});

test('what waits for the piece is told once: not again at a later texture change nor at a later model change (the load ends once)', async () => {
  const { page, piece, build, texture, content } = await rig();
  const calls = [];
  const made = piece('piece-two', { x: 500 });
  made.setTexture(texture());
  const root = build(made, (piece3D) => calls.push(piece3D));
  await settle(page);
  assert.equal(calls.length, 1);
  made.setTexture(texture(false));
  root.update();
  await settle(page);
  assert.equal(calls.length, 1, 'a texture that changes later is not the loading end');
  made.setModel(content('piece-window'));
  root.update();
  await settle(page);
  assert.equal(calls.length, 1, 'neither is a model that changes later');
});

test('a deleted piece leaves the scene: detach removes its branch from its parent (HomeComponent3D.deleteObject)', async () => {
  const { page, piece, build } = await rig();
  const root = build(piece('piece-two'));
  const scene = new page.BranchGroup3D();
  scene.addChild(root);
  assert.equal(scene.getChildren().length, 1);
  root.detach();
  assert.equal(scene.getChildren().length, 0);
});

test('a model that comes back as an equal object is not loaded again, and a model with another URL is (the piece ignores an equal model, but not one that went through another while it was hidden)', async () => {
  const { page, piece, build, content } = await rig();
  const count = counting(page);
  const made = piece('piece-two');
  const root = build(made);
  await settle(page);
  made.setVisible(false);
  root.update();
  made.setModel(content('piece-window'));
  root.update();
  made.setModel(new page.URLContent(modelUrl('piece-two')));
  root.update();
  made.setVisible(true);
  assert.equal(count(() => root.update()).loadModel, 0, 'the same model, under another object');
  made.setModel(content('piece-window'));
  assert.equal(count(() => root.update()).loadModel, 1);
});

/** A texture with a transparent pixel, which the piece draws on both faces. */
async function alphaTexture(page) {
  const url = 'http://scene.test/piece-alpha.png';
  page.imageFiles.set(url, { width: 16, height: 8 });
  page.xhr.files.set(url, await pngOf(16, 8, false));
  return new page.HomeTexture(new page.CatalogTexture('a', new page.URLContent(url), 100, 100), 10, 20, 0.5, 2, false, true);
}

test('a shape drawn on both faces for a transparent texture gets its face back when the texture is removed, when an opaque one replaces it and when a colour does', async () => {
  const { page, piece, build, texture } = await rig();
  const made = piece('piece-two');
  const root = build(made);
  await settle(page);
  const faces = () => modelShapes(page, root).map((shape) => shape.getAppearance().getCullFace());
  const back = page.Appearance3D.CULL_BACK;
  assert.deepEqual(faces(), [back, back]);
  made.setTexture(await alphaTexture(page));
  root.update();
  await settle(page);
  assert.deepEqual(faces(), [page.Appearance3D.CULL_NONE, page.Appearance3D.CULL_NONE]);
  made.setTexture(null);
  root.update();
  assert.deepEqual(faces(), [back, back], 'texture removed');
  made.setTexture(await alphaTexture(page));
  root.update();
  await settle(page);
  made.setTexture(texture());
  root.update();
  await settle(page);
  assert.deepEqual(faces(), [back, back], 'an opaque texture instead');
  made.setTexture(await alphaTexture(page));
  root.update();
  await settle(page);
  made.setTexture(null);
  made.setColor(0xFF0000);
  root.update();
  assert.deepEqual(faces(), [back, back], 'a colour instead');
});

/** A model whose shapes leave things unset, as the OBJ ones of home files do: no diffuse colour; no shininess; a texture and no specular colour. */
async function bareRig() {
  const context = await rig();
  const { page } = context;
  const shape = (name, setup) => {
    const appearance = new page.Appearance3D(name);
    setup(appearance);
    return new page.Box3D(1, 1, 1, appearance);
  };
  const noDiffuse = shape('nodiffuse', (a) => {
    a.setSpecularColor([0.3, 0.3, 0.3]);
    a.setShininess(50);
  });
  const noShininess = shape('noshininess', (a) => {
    a.setDiffuseColor([0.2, 0.4, 0.6]);
    a.setSpecularColor([0.4, 0.4, 0.4]);
  });
  const textureOnly = shape('textureonly', (a) => a.setTextureImage(page.TextureManager.getInstance().getWaitImage()));
  const root = new page.Group3D();
  [noDiffuse, noShininess, textureOnly].forEach((one) => root.addChild(one));
  page.ModelManager.getInstance().loadModel = (content, wait, observer) => observer.modelUpdated(root);
  const state = () => [noDiffuse, noShininess, textureOnly].map((one) => {
    const a = one.getAppearance();
    return [a.getDiffuseColor() === undefined ? 'unset' : [...a.getDiffuseColor()], a.getSpecularColor() === undefined ? 'unset' : [...a.getSpecularColor()],
      a.getShininess() ?? 'unset', a.getTextureImage() ?? 'none'];
  });
  return { ...context, state };
}

test('defect 835: removing a colour gives every shape what its model had, what the model left unset included: the shape is drawn as when it was loaded (base 3D.js:655-688 restored the diffuse colour, the specular colour and the shininess only when the model had a diffuse colour: a red shape kept its red, its highlight and its shininess)', async () => {
  // base: HomePieceOfFurniture3D.js:661 `if (defaultAppearance.getDiffuseColor() !== undefined) { ...diffuse, specular, shininess... }`; an unset shininess became NaN (Math.max(undefined, 1))
  const { piece, build, state } = await bareRig();
  const made = piece('piece-two');
  const root = build(made);
  const loaded = state();
  assert.deepEqual(loaded.map((one) => one[0]), ['unset', [0.2, 0.4, 0.6], 'unset']);
  made.setColor(0xFF0000);
  made.setShininess(0.8);
  root.update();
  assert.notDeepEqual(state(), loaded);
  made.setColor(null);
  made.setShininess(null);
  root.update();
  assert.deepEqual(state(), loaded);
  // a shininess of the piece without a colour reaches the shapes whose model had no diffuse colour too (Java's restoreDefaultMaterialAndTexture)
  made.setShininess(0.5);
  root.update();
  assert.deepEqual(state().map((one) => [one[1], one[2]]), [[[0.5, 0.5, 0.5], 64], [[0.5, 0.5, 0.5], 64], [[0.5, 0.5, 0.5], 64]]);
  made.setShininess(null);
  root.update();
  assert.deepEqual(state(), loaded);
  // a mirror and a colour, then both removed: no highlight appears for a shape that had none
  made.setModelMirrored(true);
  made.setColor(0x0000FF);
  root.update();
  made.setColor(null);
  made.setModelMirrored(false);
  root.update();
  assert.deepEqual(state(), loaded);
});

test('defect 836: a model that cannot be read, or a piece with no model, keeps its red box until the model or its rotation changes: it is asked for once, not at every update, and the box does not flicker (base 3D.js:94-97 stored no rotation on the red box, so every update asked again, showing the white box, then the red one)', async () => {
  // base: HomePieceOfFurniture3D.js:94-97 `piece3D.updatePieceOfFurnitureModelNode(piece3D.getModelBox(vec3.fromValues(1, 0, 0)), new TransformGroup3D(), ...)`
  const { page, piece, build, content } = await rig();
  const count = counting(page);
  const made = piece('missing', { model: content('missing') });
  let root;
  assert.equal(count(() => { root = build(made); }).loadModel, 1);
  await settle(page);
  const box = modelShapes(page, root)[0];
  assert.ok(isBox(page, root));
  for (let i = 0; i < 10; i++) {
    made.setX(made.getX() + 10);
    assert.equal(count(() => root.update()).loadModel, 0, `move ${i}`);
    assert.equal(modelShapes(page, root)[0], box, 'the same red box');
  }
  // the rotation changes: asked for again; the model changes: asked for again
  made.setModelRotation([[0, 1, 0], [-1, 0, 0], [0, 0, 1]]);
  assert.equal(count(() => root.update()).loadModel, 1);
  await settle(page);
  made.setModel(content('piece-two'));
  assert.equal(count(() => root.update()).loadModel, 1);
  await settle(page);
  assert.equal(modelShapes(page, root).length, 2);
  // a piece with no model: its box is not rebuilt either
  const none = piece('piece-two', { model: null });
  const noneRoot = build(none);
  const noneBox = modelShapes(page, noneRoot)[0];
  noneRoot.update();
  noneRoot.update();
  assert.ok(isBox(page, noneRoot) && modelShapes(page, noneRoot)[0] === noneBox);
});

test('defect 837, the piece: a texture that arrives after a colour, after no texture or after another texture does not replace the choice, and what waits for the piece is told all the same', async () => {
  // base: HomePieceOfFurniture3D.js:566-600 `getTextureObserver` set the image whenever it arrived (Java does too)
  const { page, piece, build, texture, pending } = await heldRig();
  const wait = page.TextureManager.getInstance().getWaitImage();
  const error = page.TextureManager.getInstance().getErrorImage();
  const calls = [];
  const made = piece('piece-two');
  made.setTexture(texture());
  const root = build(made, (piece3D) => calls.push(piece3D));
  await settle(page);
  const first = pending.splice(0);
  assert.equal(first.length, 2);
  const shown = () => modelShapes(page, root).map((shape) => shape.getAppearance().getTextureImage());
  made.setColor(0xFF0000);
  root.update();
  first.forEach((observer) => observer.textureUpdated(error));
  assert.deepEqual(shown(), [null, null]);
  made.setColor(null);
  root.update();
  const second = pending.splice(0);
  made.setTexture(texture(false));
  root.update();
  const third = pending.splice(0);
  third.forEach((observer) => observer.textureUpdated(wait));
  second.forEach((observer) => observer.textureUpdated(error));
  assert.deepEqual(shown(), [wait, wait]);
  made.setTexture(null);
  root.update();
  const fourth = pending.splice(0);
  assert.equal(fourth.length, 0);
  assert.deepEqual(shown().map((image) => image === error), [false, false]);
});
