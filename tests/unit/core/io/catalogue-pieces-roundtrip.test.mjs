// The round trip of pieces made from catalogue pieces (Review Focus 5 of plan 4): a home holding a piece, a door or window, a
// light and a shelf unit, each made from a catalogue piece through a shape and with values the golden homes leave at their
// defaults (tests/unit/core/golden/homes.mjs builds theirs with the 31-argument shapes and no catalogue color, model flags,
// properties nor contents), written with HomeXMLExporter and read back with HomeXMLHandler.
// Expected: what HomeXMLHandler reads is what HomeXMLExporter wrote, value for value, and writing it again gives the same XML: the
// exporter writes each value of the piece (HomeXMLExporter.java:381-466 and 471-528 at bb90e71, cited HXE:<line>) and the handler
// gives each one back to the piece it builds (HomeXMLHandler.java:1237-1460, cited HXH:<line>).
//
// Browser stub: 'crypto' (tests/unit/support/browser-stubs.mjs), through loadGoldenPage(): the ids the model makes itself.
import test from 'node:test';
import assert from 'node:assert/strict';
import { pageArray, pageObject, plain } from '../../support/core.mjs';
import { exportHomeXml, loadGoldenPage, readHomeXml } from '../golden/homes.mjs';

const page = loadGoldenPage();
const { Home, HomePieceOfFurniture, HomeDoorOrWindow, HomeLight, HomeShelfUnit, CatalogPieceOfFurniture, CatalogDoorOrWindow,
  CatalogLight, CatalogShelfUnit, PieceOfFurniture, Sash, LightSource, BoxBounds } = page;
const { BigDecimal } = page.java.math;

const url = (file) => page.URLContent.fromURL(`https://golden.test/${file}`);
const TIME = 1795348800000;
const ROTATION = [[0, 0, -1], [0, 1, 0], [1, 0, 0]];
// Java's int colors: 0xFF336699 and 0xFF804020 are negative ints in Java (the JS literals are not, hence the | 0)
const BLUE = 0xFF336699 | 0;
const BROWN = 0xFF804020 | 0;

/** Every value of a home piece the exporter writes (HXE:381-466, 471-528), read through its getters. */
function written(piece) {
  const content = (c) => (c == null ? null : c.getURL());
  const view = {
    class: piece.constructor.__class, id: piece.getId(), catalogId: piece.getCatalogId(), name: piece.getName(),
    creator: piece.getCreator(), model: content(piece.getModel()), icon: content(piece.getIcon()),
    planIcon: content(piece.getPlanIcon()), x: piece.getX(), y: piece.getY(), elevation: piece.getElevation(),
    width: piece.getWidth(), depth: piece.getDepth(), height: piece.getHeight(), modelFlags: piece.getModelFlags(),
    color: piece.getColor(), modelRotation: plain(piece.getModelRotation()), modelSize: piece.getModelSize(),
    description: piece.getDescription(), information: piece.getInformation(), license: piece.getLicense(),
    movable: piece.isMovable(), doorOrWindow: piece.isDoorOrWindow(), horizontallyRotatable: piece.isHorizontallyRotatable(),
    resizable: piece.isResizable(), deformable: piece.isDeformable(), texturable: piece.isTexturable(),
    price: piece.getPrice() == null ? null : piece.getPrice().toString(),
    valueAddedTaxPercentage: piece.getValueAddedTaxPercentage() == null ? null : piece.getValueAddedTaxPercentage().toString(),
    currency: piece.getCurrency(), staircaseCutOutShape: piece.getStaircaseCutOutShape(),
    dropOnTopElevation: piece.getDropOnTopElevation(),
    // HXE:528, writeProperties: each property, a content one with its URL (type CONTENT)
    properties: plain(piece.getPropertyNames().toArray()).sort().map((name) => [name, piece.isContentProperty(name)
      ? content(piece.getContentProperty(name)) : piece.getProperty(name)]),
  };
  if (piece instanceof HomeDoorOrWindow) {
    // HXE:454-464, 493-501
    Object.assign(view, { wallThickness: piece.getWallThickness(), wallDistance: piece.getWallDistance(),
      cutOutShape: piece.getCutOutShape(), wallCutOutOnBothSides: piece.isWallCutOutOnBothSides(),
      widthDepthDeformable: piece.isWidthDepthDeformable(),
      sashes: plain(piece.getSashes()).map((s) => [s.getXAxis(), s.getYAxis(), s.getWidth(), s.getStartAngle(), s.getEndAngle()]) });
  }
  if (piece instanceof HomeLight) {
    // HXE:465-466, 477-491
    Object.assign(view, { power: piece.getPower(),
      lightSources: plain(piece.getLightSources()).map((s) => [s.getX(), s.getY(), s.getZ(), s.getColor(), s.getDiameter()]),
      lightSourceMaterialNames: plain(piece.getLightSourceMaterialNames()) });
  }
  if (piece instanceof HomeShelfUnit) {
    // HXE:503-524
    Object.assign(view, { shelfElevations: plain(piece.getShelfElevations()),
      shelfBoxes: plain(piece.getShelfBoxes()).map((b) => [b.getXLower(), b.getYLower(), b.getZLower(), b.getXUpper(), b.getYUpper(), b.getZUpper()]) });
  }
  return view;
}

/** The home: one piece of each family, each made from a catalogue piece, every value exact in a float. */
function catalogueHome() {
  const home = new Home(250);
  // A piece of the 3D importer (CPF:768-776, the 18-argument modifiable shape): a catalogue color, both model flags, a model
  // size, not movable
  const imported = new HomePieceOfFurniture('pieceOfFurniture-imported', new CatalogPieceOfFurniture('Imported chair', url('icons/chair.png'),
    url('models/chair.obj'), 40.5, 50.25, 90.5, 10.5, false, 'M0,0 v1 h1 v-1 z', BLUE, pageArray(page, ROTATION),
    PieceOfFurniture.SHOW_BACK_FACE | PieceOfFurniture.HIDE_EDGE_COLOR_MATERIAL, 4096, 'AInvest', 0.5, 0.25, 2, false));
  // A piece of the default catalogue (CPF:612-628, the 31-argument shape) with a property and a content of its catalogue piece,
  // all copied to the home piece (copiedProperties null, HomePieceOfFurniture.java:409, 471-479), the edge colour hidden, neither
  // resizable nor texturable, a price
  const table = new HomePieceOfFurniture('pieceOfFurniture-table', new CatalogPieceOfFurniture('golden#table', 'Side table',
    'Table description', 'Table information', 'CC0', pageArray(page, ['side']), TIME, 4.5, url('icons/table.png'),
    url('plan-icons/table.png'), url('models/table.obj'), 45.5, 45.5, 60.5, 0, 0.5, true, null, pageArray(page, ROTATION),
    PieceOfFurniture.HIDE_EDGE_COLOR_MATERIAL, 1024, 'eTeks', false, true, false, true, new BigDecimal('99.5'), new BigDecimal('0.1'), 'USD',
    pageObject(page, { brand: 'Acme' }), pageObject(page, { manual: url('docs/table.pdf') })), null);
  // A door of the import wizard (CDW:706-722, the 20-argument modifiable shape): a catalogue color, the back face shown, a sash
  const door = new HomeDoorOrWindow('doorOrWindow-door', new CatalogDoorOrWindow('Imported door', url('icons/door.png'),
    url('models/door.obj'), 90.5, 10.5, 210.5, 0, true, 0.5, 0.25, pageArray(page, [new Sash(0.5, 0.25, 0.75, 0, 1.5)]),
    BROWN, null, PieceOfFurniture.SHOW_BACK_FACE, 512, 'AInvest', 0.5, 0.25, 2, true));
  // A light of the default catalogue (CL:355-367, the 29-argument shape): the back face shown, no material name, a source
  // without diameter, not horizontally rotatable
  const spot = new HomeLight('light-spot', new CatalogLight('golden#spot', 'Spot', null, null, pageArray(page, []), TIME, null,
    url('icons/spot.png'), null, url('models/spot.obj'), 10.5, 10.5, 20.5, 200, 1, true,
    pageArray(page, [new LightSource(0.5, 0.5, 0.25, 0xFFFFFF, null)]), null, null, true, 256, 'AInvest', true, true, true, false,
    null, null, null));
  // A shelf unit (CS:94-99) without shelf, with a property copied to the home piece
  const rack = new HomeShelfUnit('shelfUnit-rack', new CatalogShelfUnit('golden#rack', 'Rack', null, null, null, pageArray(page, []), TIME,
    null, url('icons/rack.png'), null, url('models/rack.obj'), 60.5, 30.5, 120.5, 0, 1, null, null, true, null, null, 0, null, null,
    true, true, true, true, null, null, null, pageObject(page, { finish: 'oak' }), null), null);
  [imported, table, door, spot, rack].forEach((piece, i) => {
    piece.setX(50.5 + 100 * i);
    piece.setY(25.25);
    home.addPieceOfFurniture(piece);
  });
  return home;
}

test('pieces made from catalogue pieces of each family read back with every value the exporter wrote (HXE:381-528, HXH:1237-1460)', () => {
  const home = catalogueHome();
  const xml = exportHomeXml(page, home);
  const reread = readHomeXml(page, xml);
  const before = plain(home.getFurniture()).map(written);
  const after = plain(reread.getFurniture()).map(written);
  // the home pieces hold the catalogue values the shapes give (CPF:768-776, 612-628; CDW:706-722; CL:355-367; CS:94-99), copied by
  // the home pieces' constructors (HomePieceOfFurniture.java:409-479)
  const pick = (view, keys) => Object.fromEntries(keys.map((k) => [k, view[k]]));
  assert.deepEqual(pick(before[0], ['catalogId', 'color', 'modelFlags', 'modelSize', 'movable', 'staircaseCutOutShape', 'creator']),
    { catalogId: null, color: BLUE, modelFlags: 3, modelSize: 4096, movable: false, staircaseCutOutShape: 'M0,0 v1 h1 v-1 z', creator: 'AInvest' });
  assert.deepEqual(pick(before[1], ['catalogId', 'modelFlags', 'resizable', 'texturable', 'price', 'currency', 'dropOnTopElevation']),
    { catalogId: 'golden#table', modelFlags: 2, resizable: false, texturable: false, price: '99.5', currency: 'USD', dropOnTopElevation: 0.5 });
  assert.deepEqual(pick(before[2], ['color', 'modelFlags', 'wallThickness', 'wallDistance', 'cutOutShape', 'wallCutOutOnBothSides', 'widthDepthDeformable', 'sashes']),
    { color: BROWN, modelFlags: 1, wallThickness: 0.5, wallDistance: 0.25, cutOutShape: null, wallCutOutOnBothSides: true,
      widthDepthDeformable: true, sashes: [[0.5, 0.25, 0.75, 0, 1.5]] });
  assert.deepEqual(pick(before[3], ['modelFlags', 'horizontallyRotatable', 'lightSources', 'lightSourceMaterialNames']),
    { modelFlags: 1, horizontallyRotatable: false, lightSources: [[0.5, 0.5, 0.25, 0xFFFFFF, null]], lightSourceMaterialNames: [] });
  assert.deepEqual(pick(before[4], ['shelfElevations', 'shelfBoxes', 'properties']), { shelfElevations: [], shelfBoxes: [], properties: [['finish', 'oak']] });
  assert.equal(after.length, 5);
  for (let i = 0; i < before.length; i++) {
    assert.deepEqual(after[i], before[i], before[i].id);
  }
  // the values the golden homes leave at their defaults are in the XML
  assert.ok(xml.includes(" modelFlags='3'"), 'both model flags (HXE:404)');
  assert.ok(xml.includes(" color='FF336699'"), 'a catalogue color (HXE:407)');
  assert.ok(xml.includes(" movable='false'"), 'not movable (HXE:422)');
  assert.deepEqual(after[1].properties, [['brand', 'Acme'], ['manual', 'https://golden.test/docs/table.pdf']]);
  assert.deepEqual(after[4].properties, [['finish', 'oak']]);
  assert.ok(xml.includes("<property name='brand' value='Acme'/>"), 'a property of the catalogue piece (HXE:528)');
  assert.ok(xml.includes("<property name='manual' value='https://golden.test/docs/table.pdf' type='CONTENT'/>"), 'a content (HXE:876-884)');
  // and the home read back writes the same XML
  assert.equal(exportHomeXml(page, reread), xml);
});
