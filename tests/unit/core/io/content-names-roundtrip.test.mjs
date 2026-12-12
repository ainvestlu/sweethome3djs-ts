// Content names between export and read (Review Focus 5 of the io wave): a home whose models, icons, plan icon, textures (of a piece,
// a material, the ground and the sky, both sides of a wall, a baseboard, a room's floor and ceiling), background images (the home's and
// a level's) and content property each have a saved name is written by HomeXMLExporter with those names, as HomeRecorder.js writes a
// Home.xml entry (writeHomeToZip: setSavedContentNames, then writeElement), and read back by HomeXMLHandler, which resolves each name
// in the saved home's archive.
// Expected: the exporter writes each content as its saved name (HomeXMLExporter.java:389-391, 529-530, 570, 215-216, 622-625, 663-664,
// 229, 361, 878-880 at bb90e71, cited HXE:<line>; the JS edition keys the names by URL, the adapter's getExportedContentName,
// SweetHome3DJSweetAdapter.java:315-325); the handler gives a content named in the archive, jar:<home URL>!/<name> (the adapter's
// parseContent, SweetHome3DJSweetAdapter.java:284-294 at bb90e71), so each content read back carries the name it was saved with, and writing the read home again with those names (as HomeRecorder.js does for the contents it saved, savedContentNames
// keyed by URL) gives the same XML.
//
// Browser stub: 'crypto' (tests/unit/support/browser-stubs.mjs), through loadGoldenPage(): the ids the model makes itself.
import test from 'node:test';
import assert from 'node:assert/strict';
import { pageArray } from '../../support/core.mjs';
import { HOME_URL, loadGoldenPage, readHomeXml } from '../golden/homes.mjs';

const page = loadGoldenPage();
const { Home, Level, Wall, Room, HomePieceOfFurniture, CatalogPieceOfFurniture, HomeTexture, CatalogTexture, HomeMaterial, BackgroundImage,
  Baseboard, URLContent, HomeXMLExporter, XMLWriter, StringWriter } = page;

const TIME = 1795348800000;

/** The home, each of its contents given a saved name in <code>names</code> (keyed by URL, as HomeRecorder.js keys them). */
function namedHome() {
  const names = {};
  let index = 0;
  const content = (url) => {
    names[url] = `${index++}/${url.slice(url.lastIndexOf('/') + 1)}`;
    return new URLContent(url);
  };
  const texture = (file) => new HomeTexture(new CatalogTexture(`tex#${file}`, file, content(`https://contents.test/textures/${file}.jpg`),
    20.5, 10.25, 'AInvest'));
  const home = new Home(250.5);
  const level = new Level('level-1', 'Ground', 0.5, 12.5, 250.5);
  level.setBackgroundImage(new BackgroundImage(content('https://contents.test/plans/level.png'), 100.5, 0.5, 1.5, 100.5, 2.5, 0, 0, true));
  home.addLevel(level);
  home.setSelectedLevel(level);
  home.setBackgroundImage(new BackgroundImage(content('https://contents.test/plans/home.png'), 50.5, 0.5, 0.25, 50.5, 0.25, 0, 0, true));
  home.getEnvironment().setGroundTexture(texture('grass'));
  home.getEnvironment().setSkyTexture(texture('sky'));
  const chair = new HomePieceOfFurniture('pieceOfFurniture-chair', new CatalogPieceOfFurniture('cat#chair', 'Chair', null, null, null,
    pageArray(page, []), TIME, null, content('https://contents.test/icons/chair.png'), content('https://contents.test/plan-icons/chair.png'),
    content('jar:https://contents.test/models/chair.zip!/chair.obj'), 40.5, 45.25, 90.75, 0, 1, true, null,
    pageArray(page, [[1, 0, 0], [0, 1, 0], [0, 0, 1]]), 0, null, null, true, true, true, true, null, null, null, null, null));
  chair.setTexture(texture('walnut'));
  chair.setModelMaterials(pageArray(page, [new HomeMaterial('door', null, null, texture('oak'), null)]));
  chair.setProperty('manual', content('https://contents.test/docs/chair.pdf'));
  home.addPieceOfFurniture(chair);
  const wall = new Wall('wall-1', 0.5, 0.5, 100.5, 0.5, 7.5, 250.5);
  wall.setLeftSideTexture(texture('brick'));
  wall.setRightSideTexture(texture('paint'));
  wall.setLeftSideBaseboard(Baseboard.getInstance(1.5, 10.5, null, texture('wood')));
  home.addWall(wall);
  const room = new Room('room-1', pageArray(page, [[0.5, 0.5], [100.5, 0.5], [100.5, 200.5]]));
  room.setFloorTexture(texture('tiles'));
  room.setCeilingTexture(texture('plaster'));
  home.addRoom(room);
  home.getObserverCamera().setTime(TIME);
  home.getTopCamera().setTime(TIME);
  return { home, names };
}

/** The XML HomeXMLExporter writes for the home with the saved content names (HomeRecorder.js writeHomeToZip). */
function exportWithNames(home, names) {
  const out = new StringWriter();
  const exporter = new HomeXMLExporter();
  exporter.setSavedContentNames(names);
  exporter.writeElement(new XMLWriter(out), home);
  return out.toString();
}

/** Each content of the home, by where it is held, read through its getters. */
function contentsOf(home) {
  const piece = home.getFurniture()[0];
  const wall = home.getWalls()[0];
  const room = home.getRooms()[0];
  return {
    levelBackground: home.getLevels()[0].getBackgroundImage().getImage(),
    homeBackground: home.getBackgroundImage().getImage(),
    ground: home.getEnvironment().getGroundTexture().getImage(),
    sky: home.getEnvironment().getSkyTexture().getImage(),
    icon: piece.getIcon(),
    planIcon: piece.getPlanIcon(),
    model: piece.getModel(),
    pieceTexture: piece.getTexture().getImage(),
    materialTexture: piece.getModelMaterials()[0].getTexture().getImage(),
    contentProperty: piece.getContentProperty('manual'),
    leftSide: wall.getLeftSideTexture().getImage(),
    rightSide: wall.getRightSideTexture().getImage(),
    baseboard: wall.getLeftSideBaseboard().getTexture().getImage(),
    floor: room.getFloorTexture().getImage(),
    ceiling: room.getCeilingTexture().getImage(),
  };
}

test('every content of a home keeps its saved name between export and read (Review Focus 5; HXE:229, 361, 389-391, 529-530, 570, 215-216, 622-625, 663-664, 878-880)', () => {
  const { home, names } = namedHome();
  const xml = exportWithNames(home, names);
  const saved = Object.fromEntries(Object.entries(contentsOf(home)).map(([where, content]) => [where, names[content.getURL()]]));
  // The exporter writes each content as its saved name, never its URL
  for (const name of Object.values(saved)) {
    assert.ok(xml.includes(`='${name}'`), `${name} is written`);
  }
  assert.ok(!xml.includes('contents.test'));
  // Each content read back is the archive entry of its saved name
  const read = readHomeXml(page, xml);
  const readContents = contentsOf(read);
  for (const [where, name] of Object.entries(saved)) {
    assert.equal(readContents[where].getURL(), `jar:${HOME_URL}!/${name}`, where);
  }
  // Written again with the names it was read from, the home gives the same XML
  const readNames = Object.fromEntries(Object.entries(saved).map(([where, name]) => [readContents[where].getURL(), name]));
  assert.equal(exportWithNames(read, readNames), xml);
});

test('a label whose text holds a control character XML 1.0 refuses is saved and reopened with U+FFFD (defect 587, ruling F-A1)', async () => {
  const { exportHomeXml, loadGoldenPage, readHomeXml } = await import('../golden/homes.mjs');
  const page = loadGoldenPage();
  for (const text of ['a\u000Bb', 'a\fb']) {
    const home = new page.Home(250);
    home.addLabel(new page.Label('label-1', text, 10, 20));
    // XML 1.0 section 2.2: the reader refuses the raw character, so the home written before the fix never reopened
    assert.equal(readHomeXml(page, exportHomeXml(page, home)).getLabels()[0].getText(), 'a�b');
  }
});
