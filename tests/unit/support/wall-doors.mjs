// What the tests of Wall3D (page-code wave, plan 5, Task 7) share to build a wall with doors and windows whose model is loaded: a page that holds the model
// manager and the timers, the archive of a triangle model (its front area is not the whole face, so the wall is cut around it), and doors and windows made as
// the plan controller makes them.
import assert from 'node:assert/strict';
import { loadCore, pageArray } from './core.mjs';
import { archiveOf, corpusFolders } from './model-corpus.mjs';
import { APPLICATION } from './scene-cases.mjs';
import { javaDefaultPreferences } from './test-preferences.mjs';

export const MODEL_URL = (n) => `http://models.test/door${n}.zip`;
export const CUT_OUT = 'M0,0 L1,0 L0,1 z';
/** The `cutOutShape` option that stands for the default cut out of the catalogue (`PieceOfFurniture.DEFAULT_CUT_OUT_SHAPE`, which only the page knows). */
export const DEFAULT_CUT_OUT = 'default';

/** The archive of a triangular model (what the loader needs for a door or window whose cut out shape is not the default one). */
export const triangleModel = () => archiveOf({ 'model.obj': Buffer.from('v 0 0 0\nv 10 0 0\nv 0 10 0\nf 1 2 3\n') });

/** The archive of a square model, which has no corner cut: its front area is the whole box. */
export const squareModel = () => archiveOf({ 'model.obj': Buffer.from('v 0 0 0\nv 10 0 0\nv 10 10 0\nv 0 10 0\nf 1 2 3 4\n') });

/** The archive of a model the loader refuses (an OBJ with nothing in it): the error comes after the parsing, when a valid model of the same wall has been read. */
export const brokenModel = () => archiveOf(corpusFolders().find((folder) => folder.name === 'obj-empty').files);

/** A page with the builders, the model manager, the textures and the timers (`page.timers`, run by `settle`). */
export function wallPage() {
  return loadCore({ application: APPLICATION, stubs: ['asyncXMLHttpRequest', 'document', 'canvas', 'getComputedStyle', 'blob', 'setTimeout'] });
}

/** Runs what the page scheduled: the requests, then the timers, until nothing is left; a page that keeps scheduling work fails the test. */
export function settle(page) {
  page.xhr.flush();
  for (let rounds = 0; page.timers.length > 0; rounds++) {
    assert.ok(rounds < 1000, 'the page keeps scheduling work');
    const [callback] = page.timers.shift();
    callback();
    page.xhr.flush();
  }
}

/** A door or window of the model number `n` (a URL: the archive is given to `page.xhr.files`), cut out with `cutOutShape`. */
export function doorWithModel(page, n, { x, y = 0, width = 90, depth = 10, height = 200, elevation = 0, angle = 0, cutOutShape = CUT_OUT, wallWidth = 1, wallLeft = 0, wallHeight = 1, wallTop = 0, mirrored = false, transformations = null, modelRotation = null, plainPiece = false }) {
  const cutOut = cutOutShape === DEFAULT_CUT_OUT ? page.PieceOfFurniture.DEFAULT_CUT_OUT_SHAPE : cutOutShape;
  const catalog = new page.CatalogDoorOrWindow(null, 'Door', null, null, null, null, null, null, null, new page.URLContent(MODEL_URL(n)), width, depth, height, elevation, 1, true,
    cutOut, 1, 0, false, true, pageArray(page, []), null, false, null, null, true, true, true, null, null, null, null);
  // a piece made from a catalog door or window that is not a HomeDoorOrWindow: its `isDoorOrWindow()` is true all the same
  const piece = plainPiece ? new page.HomePieceOfFurniture(catalog) : new page.HomeDoorOrWindow(catalog);
  piece.setX(x);
  piece.setY(y);
  piece.setAngle(angle);
  if (!plainPiece) {
    piece.setWallWidth(wallWidth);
    piece.setWallLeft(wallLeft);
    piece.setWallHeight(wallHeight);
    piece.setWallTop(wallTop);
  }
  piece.setModelMirrored(mirrored);
  if (modelRotation !== null) {
    piece.setModelRotation(modelRotation);
  }
  if (transformations !== null) {
    piece.setModelTransformations(transformations);
  }
  return piece;
}

/** The distinct vertices of the geometries of the wall's child `index` (a shape), rounded, one text per geometry. */
export function verticesOf(wall3d, index) {
  return Array.from(wall3d.getChildren()[index].getChild(0).getGeometries(),
    (geometry) => [...new Set(geometry.vertices.map((v) => Array.from(v, (x) => Math.round(x * 100) / 100).join(',')))].sort().join(' '));
}

/** A home with a wall along x and the given pieces; `preferences` are Java's defaults. */
export function wallHome(page, pieces, { wallLength = 600, thickness = 10 } = {}) {
  const home = new page.Home();
  const wall = new page.Wall(0, 0, wallLength, 0, thickness, 250);
  home.addWall(wall);
  pieces.forEach((piece) => home.addPieceOfFurniture(piece));
  return { home, wall, preferences: javaDefaultPreferences(page) };
}

/** The number of geometries of the shapes of a wall (left side, baseboard, side, top; then right side), in the order of its children. */
export function geometryCounts(wall3d) {
  return Array.from(wall3d.getChildren()).slice(0, 8).map((group) => group.getChild(0).getGeometries().length);
}
