// The homes of the golden round trip (tests/unit/core/golden/roundtrip.test.mjs, bin/lib/golden.mjs) and the two operations it
// compares: writing a home as the editor writes its Home.xml entry, and reading one back as the editor reads it.
//
// The golden files are an equivalence oracle, not Java expected values (docs/TESTING.md, "The golden round trip"): they hold
// what today's core writes for these homes, so that a refactoring of the model can prove it writes and reads the same bytes.
// Together the homes hold every element HomeXMLExporter writes (ELEMENTS in roundtrip.test.mjs, from the Java at bb90e71), with
// the optional attributes at values other than their defaults where the model allows it.
//
//   loadGoldenPage()            the page the homes are built in: the core, CoreTools.js (StringWriter), LengthUnit.js and
//                               UserPreferences.js (the preferences HomeXMLHandler makes by default), and the 'crypto' stub
//                               of browser-stubs.mjs (seeded ids for the objects whose constructor takes none)
//   buildGoldenHomes(page)      [{ name, home }], the homes; build them first in a fresh page, so that the seeded ids match
//   exportHomeXml(page, home)   the XML HomeXMLExporter writes for the home (HomeRecorder.js writeHomeToZip, without the saved
//                               content names: every content is written as its URL)
//   readHomeXml(page, xml)      the home HomeXMLHandler reads from the XML (HomeRecorder.js parseHomeXMLEntry)
//   goldenCases(page)           [{ name, xml }]: each home's XML, then the e2e fixture's (FIXTURE) read and written again
//
// Determinism: every id the exporter writes is given to a constructor; the other ids come from the seeded stub. Camera times,
// the compass time zone and its position are set explicitly (their defaults read the clock and the time zone). Creation dates
// are given where a constructor takes one (they are not written).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCore, pageArray } from '../../support/core.mjs';

export const GOLDEN_DIR = path.dirname(fileURLToPath(import.meta.url));
// The Home.xml entry of tests/e2e/fixtures/home-bb90e71/Casa Fixture ñ.sh3x (written by the bb90e71 build), extracted as is
export const FIXTURE = { name: 'casa-fixture', source: 'casa-fixture.home.xml' };

// The URL the content names of a home are resolved against (HomeRecorder.js gives the handler the URL of the .sh3x file);
// every content below is an absolute URL, which the handler keeps as it is (HomeXMLHandler.parseContent)
const HOME_URL = 'https://golden.test/homes/Golden.sh3x';
// 2026-11-22 12:00:00 UTC, the time of every camera and the creation date of every catalogue piece
const TIME = 1795348800000;

export function loadGoldenPage() {
  const page = loadCore({ application: ['CoreTools.js', 'LengthUnit.js', 'UserPreferences.js'], stubs: ['crypto'] });
  // The default preferences ask Locale.getDefault(), which reads navigator.language unless a default is set (core.js)
  page.Locale.setDefault('en');
  return page;
}

export function exportHomeXml(page, home) {
  const out = new page.StringWriter();
  new page.HomeXMLExporter().writeElement(new page.XMLWriter(out), home);
  return out.toString();
}

export function readHomeXml(page, xml) {
  const handler = new page.HomeXMLHandler();
  handler.homeUrl = HOME_URL;
  // HomeRecorder.js:125-126: ' is replaced by " before parsing (the SAX parser turns &apos; into ' too early)
  new page.SAXParser(handler, handler, handler, handler, handler).parseString(xml.replace(/'/g, '"'));
  return handler.getHome();
}

export function goldenCases(page) {
  const cases = buildGoldenHomes(page).map(({ name, home }) => ({ name, xml: exportHomeXml(page, home) }));
  const fixture = fs.readFileSync(path.join(GOLDEN_DIR, FIXTURE.source), 'utf8');
  cases.push({ name: FIXTURE.name, xml: exportHomeXml(page, readHomeXml(page, fixture)) });
  return cases;
}

export function buildGoldenHomes(page) {
  return [
    { name: 'structure', home: structureHome(page) },
    { name: 'annotations', home: annotationsHome(page) },
    { name: 'furniture', home: furnitureHome(page) },
    { name: 'settings', home: settingsHome(page) },
    { name: 'read-differences', home: readDifferencesHome(page) },
  ];
}

const url = (page, file) => page.URLContent.fromURL(`https://golden.test/${file}`);

function texture(page, id, name, file, options = {}) {
  const { xOffset = 0, yOffset = 0, angle = 0, scale = 1, fittingArea = false, leftToRightOriented = true } = options;
  return new page.HomeTexture(new page.CatalogTexture(id, name, url(page, file), 40.5, 30.25, 'AInvest'),
    xOffset, yOffset, angle, scale, fittingArea, leftToRightOriented);
}

// The observer and top cameras of a home: times fixed, the rest as the home made them
function fixCameras(home) {
  home.getObserverCamera().setTime(TIME);
  home.getTopCamera().setTime(TIME);
}

// The compass of a home: position and time zone fixed (Compass's defaults depend on the machine's time zone)
function fixCompass(home) {
  const compass = home.getCompass();
  compass.setTimeZone('Europe/Madrid');
  compass.setLatitude(0.7051);
  compass.setLongitude(-0.0656);
}

/** Levels, walls with both sides' textures and baseboards, rooms; the home's own attributes and properties. */
function structureHome(page) {
  const home = new page.Home(262.5);
  fixCameras(home);
  fixCompass(home);
  home.setName('Estructura ñ & \'planta\' <baja>'); // one of each escaped character (see readDifferencesHome)
  home.setBasePlanLocked(true);
  home.setFurnitureSortedPropertyName('NAME');
  home.setFurnitureDescendingSorted(true);
  home.setCamera(home.getObserverCamera()); // camera='observerCamera'
  home.setProperty('zeta', 'last');
  home.setProperty('alpha', 'first');
  home.setFurnitureVisiblePropertyNames(pageArray(page, ['NAME', 'PRICE', 'LEVEL']));

  const ground = new page.Level('level-ground', 'Planta baja', 0, 12.5, 262.5);
  const upper = new page.Level('level-upper', 'Planta 1', 275, 15, 250.5);
  upper.setElevationIndex(1);
  upper.setVisible(false);
  upper.setViewable(false);
  upper.setProperty('use', 'bedrooms');
  upper.setBackgroundImage(new page.BackgroundImage(url(page, 'plans/upper.png'), 512.5, 10.5, 20.5, 523, 20.5, 15.25, 25.75, false));
  home.addLevel(ground);
  home.addLevel(upper);
  home.setSelectedLevel(ground);

  const north = new page.Wall('wall-north', 0, 0, 400.5, 0, 7.5, 262.5);
  const east = new page.Wall('wall-east', 400.5, 0, 400.5, 300.25, 10.5, 262.5);
  north.setWallAtEnd(east);
  east.setWallAtStart(north);
  north.setHeightAtEnd(280.5);
  north.setArcExtent(0.5235987755982988);
  north.setPattern(new page.DefaultPatternTexture('crossHatch'));
  north.setTopColor(0x112233);
  north.setLeftSideColor(0xAABBCC);
  north.setLeftSideShininess(0.25);
  north.setRightSideColor(0x445566);
  north.setRightSideShininess(0.5);
  north.setLeftSideTexture(texture(page, 'golden#brick', 'Brick', 'textures/brick.jpg',
    { xOffset: 0.125, yOffset: 0.25, angle: 0.75, scale: 1.5, fittingArea: true, leftToRightOriented: false }));
  north.setRightSideTexture(texture(page, 'golden#plaster', 'Plaster', 'textures/plaster.jpg'));
  north.setLeftSideBaseboard(page.Baseboard.getInstance(1.5, 7.25, 0x998877, null));
  north.setRightSideBaseboard(page.Baseboard.getInstance(1.25, 10.5, null, texture(page, 'golden#oak', 'Oak', 'textures/oak.jpg')));
  north.setProperty('finish', 'painted');
  north.setLevel(ground);
  east.setLevel(ground);
  home.addWall(north);
  home.addWall(east);
  // Home.addWall, addRoom, addPieceOfFurniture, ... put the item on the selected level (Home.java:1071, 1011): another level is set after
  const upperWall = new page.Wall('wall-upper', 0, 0, 300.5, 0, 7.5, 250.5);
  home.addWall(upperWall);
  upperWall.setLevel(upper);

  const mainRoom = new page.Room('room-main', pageArray(page, [[0, 0], [400.5, 0], [400.5, 300.25], [0, 300.25]]));
  mainRoom.setName('Sala');
  mainRoom.setNameAngle(0.25);
  mainRoom.setNameXOffset(5.5);
  mainRoom.setNameYOffset(-20.5);
  mainRoom.setAreaVisible(true);
  mainRoom.setAreaAngle(0.5);
  mainRoom.setAreaXOffset(-3.5);
  mainRoom.setAreaYOffset(12.5);
  mainRoom.setFloorVisible(false);
  mainRoom.setFloorColor(0xC0FFEE);
  mainRoom.setFloorShininess(0.125);
  mainRoom.setCeilingVisible(false);
  mainRoom.setCeilingColor(0xFEFEFE);
  mainRoom.setCeilingShininess(0.375);
  mainRoom.setCeilingFlat(true);
  mainRoom.setNameStyle(new page.TextStyle('Serif', 24.5, true, false, page.TextStyle.Alignment.LEFT));
  mainRoom.setAreaStyle(new page.TextStyle('Sans', 18.5, false, true, page.TextStyle.Alignment.RIGHT));
  mainRoom.setFloorTexture(texture(page, 'golden#tiles', 'Tiles', 'textures/tiles.jpg', { angle: 0.5 }));
  mainRoom.setCeilingTexture(texture(page, 'golden#plaster', 'Plaster', 'textures/plaster.jpg'));
  mainRoom.setProperty('area', 'main');
  mainRoom.setLevel(ground);
  home.addRoom(mainRoom);
  const landing = new page.Room('room-landing', pageArray(page, [[0, 0], [100.5, 0], [100.5, 100.5]]));
  home.addRoom(landing);
  landing.setLevel(upper);
  return home;
}

/** Polylines, dimension lines and labels with their styles. */
function annotationsHome(page) {
  const home = new page.Home(250);
  fixCameras(home);
  fixCompass(home);
  const level = new page.Level('level-notes', 'Notes', 0, 12, 250);
  home.addLevel(level);
  home.setSelectedLevel(level);

  const dashed = new page.Polyline('polyline-dashed', pageArray(page, [[0, 0], [100.5, 50.25], [200, 0]]), 2.5,
    page.Polyline.CapStyle.ROUND, page.Polyline.JoinStyle.BEVEL, page.Polyline.DashStyle.CUSTOMIZED, 1.5,
    page.Polyline.ArrowStyle.DELTA, page.Polyline.ArrowStyle.OPEN, true, 0xFF336699);
  dashed.setDashPattern(pageArray(page, [4.5, 2.25, 1, 2.25]));
  dashed.setVisibleIn3D(true); // elevation written only when visible in 3D (HXE:702-704); setElevation needs it (Polyline.java:565-571)
  dashed.setElevation(120.5);
  dashed.setProperty('kind', 'outline');
  dashed.setLevel(level);
  home.addPolyline(dashed);
  const dotted = new page.Polyline('polyline-dotted', pageArray(page, [[10, 10], [20, 20]]), 1,
    page.Polyline.CapStyle.SQUARE, page.Polyline.JoinStyle.ROUND, page.Polyline.DashStyle.DOT, 0,
    page.Polyline.ArrowStyle.DISC, page.Polyline.ArrowStyle.NONE, false, 0xFF000000);
  home.addPolyline(dotted);

  const width = new page.DimensionLine('dimensionLine-width', 0, -20.5, 15.5, 400.5, -20.5, 30.25, 25.5);
  width.setEndMarkSize(12.5);
  width.setPitch(0.7853981633974483);
  width.setColor(0xFF8800);
  width.setVisibleIn3D(true);
  width.setLengthStyle(new page.TextStyle('Monospace', 14.5, true, true, page.TextStyle.Alignment.RIGHT));
  width.setProperty('measure', 'width');
  width.setLevel(level);
  home.addDimensionLine(width);
  home.addDimensionLine(new page.DimensionLine('dimensionLine-plain', 0, 0, 100, 0, 10));

  const label = new page.Label('label-note', 'Nota: ñ & <b> "dos" \'tres\'\nsegunda línea', 50.5, 75.25);
  label.setAngle(0.25);
  label.setElevation(90.5);
  label.setPitch(1.5707963267948966);
  label.setColor(0x123456);
  label.setOutlineColor(0x654321);
  label.setStyle(new page.TextStyle('Serif', 20.5, true, true, page.TextStyle.Alignment.LEFT));
  label.setProperty('author', 'Alice');
  label.setLevel(level);
  home.addLabel(label);
  home.addLabel(new page.Label('label-plain', 'Plain', 0, 0));
  return home;
}

// The 31-argument CatalogPieceOfFurniture (HomeXMLHandler builds pieces with it), every value given
function catalogPiece(page, options) {
  const { id, name, width, depth, height, resizable = true, deformable = true, texturable = true, horizontallyRotatable = true,
    movable = true, price = null, vat = null, currency = null, staircase = null, dropOnTop = 1 } = options;
  const file = id.slice(id.indexOf('#') + 1);
  return new page.CatalogPieceOfFurniture(id, name, `${name} description`, `${name} information`, 'CC-BY', pageArray(page, []), TIME,
    null, url(page, `icons/${file}.png`), url(page, `plan-icons/${file}.png`), url(page, `models/${file}.obj`), width, depth, height,
    0, dropOnTop, movable, staircase, pageArray(page, [[1, 0, 0], [0, 1, 0], [0, 0, 1]]), 0, 2048, 'AInvest', resizable, deformable,
    texturable, horizontallyRotatable, price, vat, currency, null, null);
}

/** Furniture of each kind: a piece with every attribute, a door or window with sashes, a light, a shelf unit, a group. */
function furnitureHome(page) {
  const home = new page.Home(250);
  fixCameras(home);
  fixCompass(home);
  const level = new page.Level('level-main', 'Main', 0, 12, 250);
  home.addLevel(level);
  home.setSelectedLevel(level);

  const box = new page.HomePieceOfFurniture('pieceOfFurniture-box', catalogPiece(page, {
    id: 'golden#box', name: 'Box', width: 60.5, depth: 58.25, height: 85.5, resizable: false, deformable: false,
    texturable: false, horizontallyRotatable: false, movable: false, price: new page.Big('349.99'), vat: new page.Big('0.21'),
    currency: 'EUR', staircase: 'M0,0 v1 h1 v-1 z', dropOnTop: 0.75 }));
  box.setModel(page.URLContent.fromURL('jar:https://golden.test/models/box.zip!/box.obj'));
  box.setX(120.5);
  box.setY(30.25);
  box.setElevation(10.5);
  box.setAngle(1.5707963267948966);
  box.setWidthInPlan(70.5);
  box.setDepthInPlan(65.25);
  box.setHeightInPlan(90.5);
  box.setModelFlags(page.PieceOfFurniture.SHOW_BACK_FACE);
  box.setVisible(false);
  box.setModelRotation(pageArray(page, [[0, 0, -1], [0, 1, 0], [1, 0, 0]]));
  box.setModelCenteredAtOrigin(false);
  box.setNameVisible(true);
  box.setNameAngle(0.5);
  box.setNameXOffset(4.5);
  box.setNameYOffset(-6.5);
  box.setNameStyle(new page.TextStyle('Sans', 12.5, false, true, page.TextStyle.Alignment.RIGHT));
  box.setProperty('ref', 'BOX-60');
  box.setProperty('manual', url(page, 'docs/box.pdf')); // a content property: type='CONTENT' (HXE:876-884)
  box.setLevel(level);
  home.addPieceOfFurniture(box);

  // The box's flags are false: pitch and roll need a horizontally rotatable piece, a mirrored model a resizable one, a
  // colour, shininess, texture or materials a texturable one (HomePieceOfFurniture.java:1396-1435, 1480-1488, 1078-1172 throw
  // otherwise)
  const stool = new page.HomePieceOfFurniture('pieceOfFurniture-stool', catalogPiece(page, { id: 'golden#stool', name: 'Stool', width: 35.5, depth: 35.5, height: 65.5 }));
  stool.setX(150.5);
  stool.setY(120.25);
  stool.setPitch(0.125);
  stool.setRoll(0.25);
  stool.setModelMirrored(true);
  stool.setColor(0x80FF8040);
  stool.setShininess(0.5);
  stool.setTexture(texture(page, 'golden#walnut', 'Walnut', 'textures/walnut.jpg', { scale: 2 }));
  stool.setModelMaterials(pageArray(page, [
    new page.HomeMaterial('door', 'door_key', 0xFF102030, texture(page, 'golden#oak', 'Oak', 'textures/oak.jpg'), 0.25),
    new page.HomeMaterial('handle', null, null, null, null),
  ]));
  stool.setModelTransformations(pageArray(page, [
    new page.Transformation('hinge', pageArray(page, [[1, 0, 0, 5.5], [0, 0.5, -0.8660254037844386, 0], [0, 0.8660254037844386, 0.5, 2.25]])),
  ]));
  stool.setLevel(level);
  home.addPieceOfFurniture(stool);

  const window = new page.HomeDoorOrWindow('doorOrWindow-window', new page.CatalogDoorOrWindow('golden#window', 'Window',
    'Window description', null, null, pageArray(page, []), TIME, null, url(page, 'icons/window.png'), null, url(page, 'models/window.obj'),
    120.5, 15.25, 100.5, 90, 1, true, 'M0,0 v1 h1 v-1 z', 0.75, 0.125, true, false,
    pageArray(page, [new page.Sash(0.25, 0.5, 0.75, 0, 1.5707963267948966), new page.Sash(0.75, 0.5, 0.25, 3.141592653589793, 1.5707963267948966)]),
    pageArray(page, [[1, 0, 0], [0, 1, 0], [0, 0, 1]]), 0, null, 'AInvest', false, false, false, null, null, null, null, null));
  window.setX(200.5);
  window.setY(0);
  window.setWallWidth(0.875);
  window.setWallLeft(0.0625);
  window.setWallHeight(0.9375);
  window.setWallTop(0.03125);
  window.setBoundToWall(false);
  window.setLevel(level);
  home.addPieceOfFurniture(window);

  const lamp = new page.HomeLight('light-lamp', new page.CatalogLight('golden#lamp', 'Lamp', null, null, null, pageArray(page, []), TIME,
    null, url(page, 'icons/lamp.png'), null, url(page, 'models/lamp.obj'), 20.5, 21.5, 60.5, 150, 1, true,
    pageArray(page, [new page.LightSource(0.25, 0.5, 0.75, 0xFFEEDD, 10.5), new page.LightSource(0.5, 0.5, 0.5, 0x00FF00, null)]),
    pageArray(page, ['bulb', 'shade']), null, pageArray(page, [[1, 0, 0], [0, 1, 0], [0, 0, 1]]), 0, null, 'AInvest', true, true, true,
    true, null, null, null, null, null));
  lamp.setPower(0.375);
  lamp.setLevel(level);
  home.addPieceOfFurniture(lamp);

  const shelves = new page.HomeShelfUnit('shelfUnit-shelves', new page.CatalogShelfUnit('golden#shelves', 'Shelves', null, null, null,
    pageArray(page, []), TIME, null, url(page, 'icons/shelves.png'), null, url(page, 'models/shelves.obj'), 80.5, 30.5, 180.5, 0, 1,
    pageArray(page, [30.5, 70.25]), pageArray(page, [new page.BoxBounds(0, 0, 0, 80.5, 30.5, 2.5)]), true, null,
    pageArray(page, [[1, 0, 0], [0, 1, 0], [0, 0, 1]]), 0, null, 'AInvest', true, true, true, true, null, null, null, null, null));
  shelves.setLevel(level);
  home.addPieceOfFurniture(shelves);

  const chair = new page.HomePieceOfFurniture('pieceOfFurniture-chair', catalogPiece(page, { id: 'golden#chair', name: 'Chair', width: 40.5, depth: 45.5, height: 90.5 }));
  chair.setX(300.5);
  chair.setY(200.5);
  const table = new page.HomePieceOfFurniture('pieceOfFurniture-table', catalogPiece(page, { id: 'golden#table', name: 'Table', width: 120.5, depth: 80.5, height: 75.5 }));
  table.setX(300.5);
  table.setY(260.5);
  const group = new page.HomeFurnitureGroup('furnitureGroup-dining', pageArray(page, [chair, table]), 0.5, true, 'Dining');
  group.setProperty('set', 'dining');
  group.setLevel(level);
  home.addPieceOfFurniture(group);
  return home;
}

/** Environment, background image, print, compass, the cameras with stored cameras and a video path. */
function settingsHome(page) {
  const home = new page.Home(250);
  fixCameras(home);
  fixCompass(home);
  const ground = new page.Level('level-ground', 'Ground', 0, 12, 250);
  const first = new page.Level('level-first', 'First', 262, 12, 250);
  home.addLevel(ground);
  home.addLevel(first);
  home.setSelectedLevel(first);

  const environment = home.getEnvironment();
  environment.setGroundColor(0x336600);
  environment.setBackgroundImageVisibleOnGround3D(true);
  environment.setSkyColor(0x99CCFF);
  environment.setLightColor(0xEEEEEE);
  environment.setWallsAlpha(0.25);
  environment.setAllLevelsVisible(true);
  environment.setObserverCameraElevationAdjusted(false);
  environment.setCeillingLightColor(0x707070);
  environment.setDrawingMode(page.HomeEnvironment.DrawingMode.FILL_AND_OUTLINE);
  environment.setSubpartSizeUnderLight(20.5);
  environment.setPhotoWidth(1920);
  environment.setPhotoHeight(1080);
  environment.setPhotoAspectRatio(page.AspectRatio.RATIO_16_9);
  environment.setPhotoQuality(3);
  environment.setVideoWidth(1280);
  environment.setVideoAspectRatio(page.AspectRatio.RATIO_16_9);
  environment.setVideoQuality(2);
  environment.setVideoSpeed(1.5);
  environment.setVideoFrameRate(30);
  environment.setGroundTexture(texture(page, 'golden#grass', 'Grass', 'textures/grass.jpg', { scale: 0.5 }));
  environment.setSkyTexture(texture(page, 'golden#sky', 'Sky', 'textures/sky.jpg'));
  environment.setProperty('season', 'summer');
  environment.setVideoCameraPath(pageArray(page, [
    new page.Camera('camera-path-1', 10.5, 20.5, 170.5, 0.5, 0.25, 1.0995574287564276, TIME, page.Camera.Lens.NORMAL),
    new page.Camera('camera-path-2', 110.5, 20.5, 170.5, 1.5, 0.25, 1.0995574287564276, TIME + 3600000, page.Camera.Lens.NORMAL),
  ]));

  home.setBackgroundImage(new page.BackgroundImage(url(page, 'plans/ground.png'), 400.5, 10, 10.5, 410.5, 10.5, 5.25, 6.75, false));
  home.setPrint(new page.HomePrint(page.HomePrint.PaperOrientation.REVERSE_LANDSCAPE, 842, 595, 54.5, 36.5, 72.5, 18.5, false, false,
    pageArray(page, [ground, first]), false, 0.02, 'Header $name', 'Page $pageNumber / $pageCount'));

  const compass = home.getCompass();
  compass.setX(-150.5);
  compass.setY(75.25);
  compass.setDiameter(120.5);
  compass.setNorthDirection(0.5235987755982988);
  compass.setVisible(false);
  compass.setProperty('surveyed', 'yes');

  const observer = home.getObserverCamera();
  observer.setLens(page.Camera.Lens.FISHEYE);
  observer.setFixedSize(true);

  const stored = new page.Camera('camera-stored', 300.5, 400.5, 500.5, 3.141592653589793, 0.7853981633974483, 1.0995574287564276, TIME,
    page.Camera.Lens.SPHERICAL);
  stored.setName('Vista casa');
  stored.setRenderer('golden-renderer');
  stored.setProperty('favourite', 'true');
  const storedObserver = new page.ObserverCamera('observerCamera-stored', 50.5, 60.5, 170, 1.5, 0.125, 1.0995574287564276);
  storedObserver.setTime(TIME);
  storedObserver.setName('Entrada');
  home.setStoredCameras(pageArray(page, [stored, storedObserver]));
  return home;
}

/**
 * What HomeXMLHandler does not read back as HomeXMLExporter wrote it, so that this home's re-export differs from its export
 * (read-differences.reread.xml, docs/TESTING.md "The golden round trip"). As the Java does:
 * - a piece made from a catalogue door or window that is not a HomeDoorOrWindow: the only piece whose doorOrWindow attribute
 *   is written (HXE:424-425); it is read back as a door or window (HXH:1257-1270, with the default cut-out shape) and written
 *   as a doorOrWindow element, not bound to a wall (HomeDoorOrWindow.java:51; HXH:1433-1436 sets the flag only for a
 *   doorOrWindow element);
 * - a group's price (written, HXE:432-441, when none of its pieces has one; HXH:1325-1335 does not read it);
 * - the transformations of a piece that is not deformable (written, HXE:536-548; read only for a deformable piece, HXH:1424-1427);
 * - the name, renderer and properties of the observer and top cameras (written, HXE:318-336; HXH:632-642 copies the
 *   position, time and lens, and fixedSize, into the home's own cameras).
 * Against the Java (a defect of the conversion, reported, not fixed here): an attribute value with two of the same escaped
 * character ("…" written as &quot;…&quot;) is read with the second one left escaped, because HomeXMLHandler.startElement
 * decodes only the first occurrence of each entity (upstream's SAXParserJSweetAdapter writes String.replace, which replaces
 * one occurrence in JavaScript and all of them in Java; the Java SAX parser decodes every entity).
 */
function readDifferencesHome(page) {
  const home = new page.Home(250);
  fixCameras(home);
  fixCompass(home);
  home.setName('Casa "uno" y "dos"');
  const door = new page.HomePieceOfFurniture('pieceOfFurniture-door', new page.CatalogDoorOrWindow('golden#door', 'Door', null, null, null,
    pageArray(page, []), TIME, null, url(page, 'icons/door.png'), null, url(page, 'models/door.obj'), 90.5, 10.5, 210.5, 0, 1, true,
    null, 1, 0, false, true, pageArray(page, []), pageArray(page, [[1, 0, 0], [0, 1, 0], [0, 0, 1]]), 0, null, 'AInvest', true, true, true,
    null, null, null, null, null));
  home.addPieceOfFurniture(door);

  const rigid = new page.HomePieceOfFurniture('pieceOfFurniture-rigid', catalogPiece(page, { id: 'golden#rigid', name: 'Rigid',
    width: 50.5, depth: 50.5, height: 50.5, deformable: false }));
  rigid.setModelTransformations(pageArray(page, [
    new page.Transformation('lid', pageArray(page, [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 12.5]])),
  ]));
  home.addPieceOfFurniture(rigid);

  const chair = new page.HomePieceOfFurniture('pieceOfFurniture-chair', catalogPiece(page, { id: 'golden#chair', name: 'Chair', width: 40.5, depth: 45.5, height: 90.5 }));
  const table = new page.HomePieceOfFurniture('pieceOfFurniture-table', catalogPiece(page, { id: 'golden#table', name: 'Table', width: 120.5, depth: 80.5, height: 75.5 }));
  const group = new page.HomeFurnitureGroup('furnitureGroup-priced', pageArray(page, [chair, table]), 0, false, 'Priced');
  group.setPrice(new page.Big('599.5'));
  home.addPieceOfFurniture(group);

  const observer = home.getObserverCamera();
  observer.setName('Visitor');
  observer.setRenderer('golden-renderer');
  observer.setProperty('height', 'adult');
  const top = home.getTopCamera();
  top.setName('Aerial');
  top.setRenderer('golden-renderer');
  top.setProperty('view', 'aerial');
  return home;
}
