// The round trip of home pieces with the values the golden homes leave at their defaults (Review Focus 5 of plan 4, Task 5): a
// group holding a piece with two model transformations and, in a nested group, a door bound to its wall with its own cut-out shape,
// a light with sources of their own colors and diameters and material names, and a shelf unit with shelves and boxes, written with
// HomeXMLExporter and read back with HomeXMLHandler. The golden homes (tests/unit/core/golden/homes.mjs) hold one group of two plain
// pieces, a piece with one transformation, and a window, a light and a shelf unit outside any group, the window not bound to a wall.
// Expected: what HomeXMLHandler reads is what HomeXMLExporter wrote, value for value, and writing it again gives the same XML: the
// exporter writes each value of each piece and of each group with its pieces (HomeXMLExporter.java:381-546 at bb90e71, cited
// HXE:<line>) and the handler builds them back (HomeXMLHandler.java:1237-1460, cited HXH:<line>).
//
// Browser stub: 'crypto' (tests/unit/support/browser-stubs.mjs), through loadGoldenPage(): the ids the model makes itself.
import test from 'node:test';
import assert from 'node:assert/strict';
import { pageArray, plain } from '../../support/core.mjs';
import { exportHomeXml, loadGoldenPage, readHomeXml } from '../golden/homes.mjs';

const page = loadGoldenPage();
const { Home, HomePieceOfFurniture, HomeDoorOrWindow, HomeLight, HomeShelfUnit, HomeFurnitureGroup, CatalogPieceOfFurniture,
  CatalogDoorOrWindow, CatalogLight, CatalogShelfUnit, Sash, LightSource, BoxBounds, Transformation, Level } = page;

const url = (file) => page.URLContent.fromURL(`https://golden.test/${file}`);
const TIME = 1795348800000;

/**
 * The values of a home piece the exporter writes (HXE:381-546) that this home sets away from the golden homes' defaults, read through
 * its getters, a group's pieces too: not every one (the texture, materials, shininess, prices, name style, description and others are
 * left out); the final comparison of the re-exported XML covers those.
 */
function written(piece) {
  const content = (c) => (c == null ? null : c.getURL());
  const view = {
    class: piece.constructor.__class, id: piece.getId(), catalogId: piece.getCatalogId(), name: piece.getName(),
    model: content(piece.getModel()), x: piece.getX(), y: piece.getY(), elevation: piece.getElevation(), angle: piece.getAngle(),
    pitch: piece.getPitch(), roll: piece.getRoll(), width: piece.getWidth(), depth: piece.getDepth(), height: piece.getHeight(),
    widthInPlan: piece.getWidthInPlan(), depthInPlan: piece.getDepthInPlan(), heightInPlan: piece.getHeightInPlan(),
    modelMirrored: piece.isModelMirrored(), visible: piece.isVisible(), movable: piece.isMovable(), nameVisible: piece.isNameVisible(),
    nameXOffset: piece.getNameXOffset(), nameYOffset: piece.getNameYOffset(), nameAngle: piece.getNameAngle(),
    level: piece.getLevel() == null ? null : piece.getLevel().getId(), color: piece.getColor(),
    modelCenteredAtOrigin: piece.isModelCenteredAtOrigin(), dropOnTopElevation: piece.getDropOnTopElevation(),
    modelTransformations: piece.getModelTransformations() == null ? null
      : plain(piece.getModelTransformations()).map((t) => [t.getName(), plain(t.getMatrix())]),
    properties: plain(piece.getPropertyNames().toArray()).sort().map((name) => [name, piece.getProperty(name)]),
  };
  if (piece instanceof HomeDoorOrWindow) {
    Object.assign(view, { wallThickness: piece.getWallThickness(), wallDistance: piece.getWallDistance(), wallWidth: piece.getWallWidth(),
      wallLeft: piece.getWallLeft(), wallHeight: piece.getWallHeight(), wallTop: piece.getWallTop(), cutOutShape: piece.getCutOutShape(),
      wallCutOutOnBothSides: piece.isWallCutOutOnBothSides(), widthDepthDeformable: piece.isWidthDepthDeformable(),
      boundToWall: piece.isBoundToWall(),
      sashes: plain(piece.getSashes()).map((s) => [s.getXAxis(), s.getYAxis(), s.getWidth(), s.getStartAngle(), s.getEndAngle()]) });
  }
  if (piece instanceof HomeLight) {
    Object.assign(view, { power: piece.getPower(),
      lightSources: plain(piece.getLightSources()).map((s) => [s.getX(), s.getY(), s.getZ(), s.getColor(), s.getDiameter()]),
      lightSourceMaterialNames: plain(piece.getLightSourceMaterialNames()) });
  }
  if (piece instanceof HomeShelfUnit) {
    Object.assign(view, { shelfElevations: plain(piece.getShelfElevations()),
      shelfBoxes: plain(piece.getShelfBoxes()).map((b) => [b.getXLower(), b.getYLower(), b.getZLower(), b.getXUpper(), b.getYUpper(), b.getZUpper()]) });
  }
  if (piece instanceof HomeFurnitureGroup) {
    view.furniture = plain(piece.getFurniture()).map(written);
  }
  return view;
}

/** The home: a group of a turned piece with two transformations and of a nested group of a door, a light and a shelf unit. */
function groupedHome() {
  const home = new Home(250);
  const level = new Level('level-ground', 'Ground', 0, 12, 250);
  home.addLevel(level);
  const piece = new HomePieceOfFurniture('pieceOfFurniture-cupboard', new CatalogPieceOfFurniture('golden#cupboard', 'Cupboard', null,
    null, null, pageArray(page, []), TIME, null, url('icons/cupboard.png'), null, url('models/cupboard.obj'), 80.5, 40.25, 200.5, 0, 1,
    true, null, null, 0, null, 'AInvest', true, true, true, true, null, null, null, null, null));
  piece.setX(50.5);
  piece.setY(30.25);
  piece.setAngle(0.5);
  piece.setModelTransformations(pageArray(page, [
    // a transformation's matrix is a Java float [][]: cos(pi / 6) as the float Java holds (HomeXMLHandler reads it back with
    // Float.parseFloat, defect 255)
    new Transformation('left_door', pageArray(page, [[1, 0, 0, 5.5], [0, 0.5, -Math.fround(0.8660254037844386), 0],
      [0, Math.fround(0.8660254037844386), 0.5, 2.25]])),
    new Transformation('right_door', pageArray(page, [[1, 0, 0, -5.5], [0, 1, 0, 0], [0, 0, 1, 0]])),
  ]));
  // a door bound to its wall (HXE:464, written only when false), with its own cut-out shape (HXE:461) and not cut out on both sides
  const door = new HomeDoorOrWindow('doorOrWindow-door', new CatalogDoorOrWindow('golden#door', 'Door', null, null, null,
    pageArray(page, []), TIME, null, url('icons/door.png'), null, url('models/door.obj'), 90.5, 10.5, 210.5, 0, 1, true, null, 0.5, 0.25,
    false, true, pageArray(page, [new Sash(0.5, 0.25, 0.75, 0, 1.5)]), null, 0, null, 'AInvest', true, true, true, null, null, null,
    null, null));
  door.setX(150.5);
  door.setY(60.25);
  door.setCutOutShape('M0,0 v1 h0.5 v-1 z');
  door.setBoundToWall(true);
  const light = new HomeLight('light-spot', new CatalogLight('golden#spot', 'Spot', null, null, pageArray(page, []), TIME, null,
    url('icons/spot.png'), null, url('models/spot.obj'), 10.5, 10.5, 20.5, 150, 1, true,
    pageArray(page, [new LightSource(0.5, 0.5, 0.25, 0xFF8000, 2.5), new LightSource(0.25, 0.75, 0.5, 0x0080FF, null)]),
    null, null, true, 256, 'AInvest', true, true, true, true, null, null, null));
  light.setX(200.5);
  light.setY(60.25);
  light.setLightSourceMaterialNames(pageArray(page, ['bulb_1', 'bulb_2']));
  const shelves = new HomeShelfUnit('shelfUnit-shelves', new CatalogShelfUnit('golden#shelves', 'Shelves', null, null, null,
    pageArray(page, []), TIME, null, url('icons/shelves.png'), null, url('models/shelves.obj'), 60.5, 30.5, 120.5, 0, 1,
    pageArray(page, [30.5, 60.25, 90.125]), pageArray(page, [new BoxBounds(0, 0, 0, 60.5, 30.5, 2.5), new BoxBounds(0, 0, 60, 30.25, 30.5, 62.5)]),
    true, null, null, 0, null, 'AInvest', true, true, true, true, null, null, null, null, null));
  shelves.setX(260.5);
  shelves.setY(60.25);
  const inner = new HomeFurnitureGroup('furnitureGroup-inner', pageArray(page, [door, light, shelves]), 0.25, true, 'Inner');
  const outer = new HomeFurnitureGroup('furnitureGroup-outer', pageArray(page, [piece, inner]), 0.5, false, 'Outer');
  outer.setLevel(level);
  home.addPieceOfFurniture(outer);
  return home;
}

test('a group of a piece with transformations and of a nested group of a door, a light and a shelf unit reads back with every value the exporter wrote (HXE:381-546, HXH:1237-1460)', () => {
  const home = groupedHome();
  const xml = exportHomeXml(page, home);
  const reread = readHomeXml(page, xml);
  const before = plain(home.getFurniture()).map(written);
  const after = plain(reread.getFurniture()).map(written);
  assert.equal(after.length, 1);
  assert.deepEqual(after, before);
  // the nested pieces are where they were put, and the values the golden homes leave at their defaults are in the XML
  const [piece, inner] = before[0].furniture;
  assert.deepEqual(inner.furniture.map((p) => p.class), ['com.eteks.sweethome3d.model.HomeDoorOrWindow',
    'com.eteks.sweethome3d.model.HomeLight', 'com.eteks.sweethome3d.model.HomeShelfUnit']);
  assert.equal(piece.modelTransformations.length, 2);
  assert.deepEqual(inner.furniture[0].boundToWall, true);
  assert.ok(xml.includes("<furnitureGroup id='furnitureGroup-inner'"), 'a group in a group (HXE:472-476)');
  assert.ok(xml.includes(" cutOutShape='M0,0 v1 h0.5 v-1 z'"), 'a door\'s own cut-out shape (HXE:461)');
  assert.ok(xml.includes("<lightSourceMaterial name='bulb_2'/>"), 'material names (HXE:487-491)');
  assert.ok(xml.includes("<transformation name='right_door'"), 'a second transformation (HXE:536-546)');
  // and the home read back writes the same XML
  assert.equal(exportHomeXml(page, reread), xml);
});
