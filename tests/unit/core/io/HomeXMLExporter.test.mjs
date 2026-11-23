// Unit tests of the core's HomeXMLExporter (sh3djs/src/core/io/HomeXMLExporter.ts) against the Java it was converted from.
// Expected values: HomeXMLExporter.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/io/HomeXMLExporter.java`),
// cited HXE:<line>. A Java float with a whole value is written "250.0" there and "250" by the JS edition (see XMLWriter.test.mjs):
// the homes below use fractional values where a float attribute is asserted.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray } from '../../support/core.mjs';

const page = loadCore({ application: ['CoreTools.js'] });
const { HomeXMLExporter, XMLWriter, StringWriter, Home, Level, Wall, Label, HomePieceOfFurniture, CatalogPieceOfFurniture, ObjectXMLExporter,
  CatalogDoorOrWindow, CatalogLight, CatalogShelfUnit, HomeDoorOrWindow, HomeLight, HomeShelfUnit, HomeFurnitureGroup, Sash, LightSource,
  BoxBounds, URLContent } = page;

const HEADER = "<?xml version='1.0'?>\n";

function newWriter() {
  const out = new StringWriter();
  return { out, writer: new XMLWriter(out) };
}

/** The XML a home exporter writes for the given home, the declaration removed. */
function exportHome(home) {
  const { out, writer } = newWriter();
  new HomeXMLExporter().writeElement(writer, home);
  return out.toString().slice(HEADER.length);
}

/** The tags of the direct children of the root element, in order (an element at the 2-space indentation of XMLWriter). */
const childTags = (xml) => Array.from(xml.matchAll(/^ {2}<(\w+)/gm), (m) => m[1]);

const piece = () => new HomePieceOfFurniture(new CatalogPieceOfFurniture('Chair', null, null, 40.5, 50, 90, 0, true, null, null, null, 0, null, null, 0, 0, 1, false));

test('HomeXMLExporter() makes an exporter (HXE:65, implicit constructor of a class with field initializers)', () => {
  const exporter = new HomeXMLExporter();
  assert.ok(exporter instanceof ObjectXMLExporter);
  // HXE:61-63: its level and wall id maps start empty (the exporter has no id for a wall it was not given)
  assert.equal(exporter.getId(null), null);
  assert.equal(exporter.getId(new Wall(0, 0, 1, 0, 1, 1)), null);
});

test('HomeXMLExporter.writeElement(XMLWriter, Home) stores the level and wall ids, then writes the home element (HXE:97-107)', () => {
  const home = new Home();
  const level = new Level('Ground', 0, 12, 250);
  home.addLevel(level);
  home.setSelectedLevel(level);
  const wall = new Wall(0, 0, 100, 0, 7.5, 250);
  home.addWall(wall);
  const exporter = new HomeXMLExporter();
  const { out, writer } = newWriter();
  exporter.writeElement(writer, home);
  // HXE:99-105: the ids of the levels and of the walls are the ones the elements write and reference
  assert.equal(exporter.getId(level), level.getId());
  assert.equal(exporter.getId(wall), wall.getId());
  const xml = out.toString().slice(HEADER.length);
  assert.match(xml, /^<home /);
  assert.match(xml, /<\/home>$/); // HXE:106: super.writeElement(writer, home)
  assert.ok(xml.includes(`<level id='${level.getId()}' name='Ground'`));
  assert.ok(xml.includes(`<wall id='${wall.getId()}' level='${level.getId()}'`)); // the wall's level reference uses the stored id
});

test('HomeXMLExporter.writeAttributes(XMLWriter, Home) writes the version, name, camera, selected level and wall height (HXE:113-125)', () => {
  const home = new Home(262.5);
  home.setName('My home');
  const level = new Level('Ground', 0, 12, 250);
  home.addLevel(level);
  home.setSelectedLevel(level);
  home.setBasePlanLocked(true);
  home.setFurnitureSortedPropertyName('NAME');
  home.setFurnitureDescendingSorted(true);
  const exporter = new HomeXMLExporter();
  const { out, writer } = newWriter();
  exporter.writeElement(newWriter().writer, home); // HXE:99-105 stores the ids of the levels, which writeAttributes and writeChildren read
  writer.writeStartElement('home');
  exporter.writeAttributes(writer, home);
  // HXE:114: the current version; HXE:117: the top camera is the home's camera
  assert.equal(out.toString().slice(HEADER.length),
    `<home version='7400' name='My home' camera='topCamera' selectedLevel='${level.getId()}' wallHeight='262.5' basePlanLocked='true'`
    + " furnitureSortedProperty='NAME' furnitureDescendingSorted='true'");
});

test('HomeXMLExporter.writeAttributes names the observer camera when it is the home camera and skips defaults (HXE:114-124)', () => {
  const home = new Home(262.5);
  home.setCamera(home.getObserverCamera());
  home.setVersion(1);
  const { out, writer } = newWriter();
  writer.writeStartElement('home');
  new HomeXMLExporter().writeAttributes(writer, home);
  // HXE:114: the version is set to Home.CURRENT_VERSION whatever it was; no name, no selected level, no sort property, no flags
  assert.equal(out.toString().slice(HEADER.length), "<home version='7400' camera='observerCamera' wallHeight='262.5'");
  assert.equal(home.getVersion(), 7400);
});

test('HomeXMLExporter.writeChildren(XMLWriter, Home) writes properties, visible properties, environment, compass, cameras, then the items (HXE:131-176)', () => {
  const home = new Home(262.5);
  home.setProperty('zeta', '2'); // HXE:133-137: alphabetic order (Collections.sort, 134) of the property names
  home.setProperty('alpha', '1');
  const level = new Level('Ground', 0, 12, 250);
  home.addLevel(level);
  home.addPieceOfFurniture(piece());
  home.addWall(new Wall(0, 0, 100, 0, 7.5, 250));
  home.addLabel(new Label('hi', 5, 6));
  const exporter = new HomeXMLExporter();
  exporter.writeElement(newWriter().writer, home); // HXE:99-105 stores the ids of the levels, which writeAttributes and writeChildren read
  const { out, writer } = newWriter();
  writer.writeStartElement('home');
  exporter.writeChildren(writer, home);
  writer.writeEndElement();
  const xml = out.toString();
  assert.ok(xml.indexOf("<property name='alpha' value='1'/>") < xml.indexOf("<property name='zeta' value='2'/>"));
  assert.deepEqual(childTags(xml), [
    'property', 'property', // HXE:133-137
    'furnitureVisibleProperty', 'furnitureVisibleProperty', 'furnitureVisibleProperty', 'furnitureVisibleProperty', 'furnitureVisibleProperty', // HXE:139-143 (the 5 default columns)
    'environment', 'compass', 'observerCamera', 'camera', // HXE:145-153 (the top camera is written as camera, its attribute "topCamera")
    'level', // HXE:155-157
    'pieceOfFurniture', 'wall', 'label', // HXE:159-176
  ]);
  assert.ok(xml.includes("<camera attribute='topCamera'"));
});

// PieceOfFurnitureExporter (HXE:377-): the exporter writeElement of HomeXMLExporter uses for each piece
const icon = new URLContent('test://icon.png');
const model = new URLContent('test://m.obj');
const chair = () => new HomePieceOfFurniture(new CatalogPieceOfFurniture('Chair', icon, model, 40.5, 50, 90, 0, true, null, null, null, 0, null, null, 0, 0, 1, false));
const windowPiece = () => new HomeDoorOrWindow(new CatalogDoorOrWindow('Window', icon, model, 120, 15, 100, 90, true, 0.75, 0.125,
  pageArray(page, [new Sash(0.25, 0.5, 0.75, 0, Math.PI / 2)]), 0x336699, null, false, 2048, 'AInvest', 0.5, true));
const lamp = () => new HomeLight(new CatalogLight('lamp-1', 'Lamp', 'A lamp', null, pageArray(page, []), null, null, icon, null, model,
  20, 21, 60, 5, 1, true, pageArray(page, [new LightSource(0.25, 0.5, 0.75, 0xFFFFFF, 10)]), null, null, false, null, 'eTeks', true, true, true, true, null, null, null));
const shelf = () => new HomeShelfUnit(new CatalogShelfUnit('shelf-1', 'Shelf', null, null, null, pageArray(page, []), null, null, icon, null, model,
  80, 30, 180, 0, 1, pageArray(page, [30, 70]), pageArray(page, [new BoxBounds(0, 0, 0, 80, 30, 2)]), true, null, null, 0, null, null,
  true, true, true, true, null, null, null, null, null));

/** A home exporter that has written a home with the level (so that it knows its id), and the exporter of pieces it makes. */
function pieceExporter() {
  const home = new Home();
  const level = new Level('Ground', 0, 12, 250);
  home.addLevel(level);
  home.setSelectedLevel(level);
  const parent = new HomeXMLExporter();
  parent.writeElement(newWriter().writer, home);
  return { level, exporter: new HomeXMLExporter.PieceOfFurnitureExporter(parent) };
}

test('HomeXMLExporter.PieceOfFurnitureExporter() makes the exporter of the pieces of its home exporter (HXE:377-379)', () => {
  const { exporter } = pieceExporter();
  assert.ok(exporter instanceof ObjectXMLExporter);
  const { out, writer } = newWriter();
  exporter.writeElement(writer, chair());
  assert.match(out.toString().slice(HEADER.length), /^<pieceOfFurniture id='pieceOfFurniture-/);
});

test('PieceOfFurnitureExporter.writeAttributes(XMLWriter, HomePieceOfFurniture) writes the identity, size, position and non default flags (HXE:381-467)', () => {
  const { level, exporter } = pieceExporter();
  const piece = chair();
  piece.setLevel(level);
  piece.setElevation(2.5);
  piece.setNameVisible(true);
  piece.setVisible(false);
  const { out, writer } = newWriter();
  writer.writeStartElement('p');
  exporter.writeAttributes(writer, piece);
  // HXE:382-385 id and level; 387 name; 389-391 content names; 392-393 x, y; 394 elevation (not 0); 398-402 width, depth, height;
  // 406 visible (not true); 449 nameVisible (not false). The other attributes are at their defaults and skipped (HXE:395-448, 450-452)
  assert.equal(out.toString().slice(HEADER.length),
    `<p id='${piece.getId()}' level='${level.getId()}' name='Chair' model='test://m.obj' icon='test://icon.png' x='20.25' y='25'`
    + " elevation='2.5' width='40.5' depth='50' height='90' visible='false' nameVisible='true'");
});

test('PieceOfFurnitureExporter.writeAttributes writes the wall cut-out values of a door or window and the power of a light (HXE:454-466)', () => {
  const { exporter } = pieceExporter();
  const door = windowPiece();
  door.setBoundToWall(true);
  const doorOut = newWriter();
  doorOut.writer.writeStartElement('d');
  exporter.writeAttributes(doorOut.writer, door);
  const doorXml = doorOut.out.toString();
  // HXE:455-456: wallThickness and wallDistance differ from 1 and 0; HXE:424-426: no doorOrWindow attribute for a door or window
  assert.ok(doorXml.includes(" wallThickness='0.75' wallDistance='0.125'"));
  assert.ok(!doorXml.includes('doorOrWindow='));
  assert.ok(!doorXml.includes('boundToWall=')); // true is the default, HXE:464
  const lampOut = newWriter();
  lampOut.writer.writeStartElement('l');
  exporter.writeAttributes(lampOut.writer, lamp());
  assert.match(lampOut.out.toString(), / power='0\.5'$/); // HXE:465-466
});

test('PieceOfFurnitureExporter.writeChildren(XMLWriter, HomePieceOfFurniture) writes the sub-elements of each kind and the properties (HXE:471-555)', () => {
  const { exporter } = pieceExporter();
  const childrenOf = (piece) => {
    const { out, writer } = newWriter();
    writer.writeStartElement('p');
    exporter.writeChildren(writer, piece);
    writer.writeEndElement();
    return out.toString().slice(HEADER.length).replace(/^<p>\n/, '').replace(/\n<\/p>$/, '').split('\n').map((l) => l.trim());
  };
  const plain = chair();
  plain.setProperty('b', '2');
  plain.setProperty('a', '1');
  // HXE:528: the properties
  assert.deepEqual(childrenOf(plain), ["<property name='a' value='1'/>", "<property name='b' value='2'/>"]);
  // HXE:493-502: the sashes of a door or window
  assert.deepEqual(childrenOf(windowPiece()), ["<sash xAxis='0.25' yAxis='0.5' width='0.75' startAngle='0' endAngle='1.5707963267948966'/>"]);
  // HXE:478-491: the light sources
  assert.deepEqual(childrenOf(lamp()), ["<lightSource x='0.25' y='0.5' z='0.75' color='00FFFFFF' diameter='10'/>"]);
  // HXE:504-525: the shelf elevations (504-511), then the shelf boxes (512-525)
  assert.deepEqual(childrenOf(shelf()), ["<shelf elevation='30'/>", "<shelf elevation='70'/>",
    "<shelf xLower='0' yLower='0' zLower='0' xUpper='80' yUpper='30' zUpper='2'/>"]);
  // HXE:474-476: the pieces of a group, written through writePieceOfFurniture
  const group = childrenOf(new HomeFurnitureGroup(pageArray(page, [chair()]), 'Group'));
  assert.ok(group[0].startsWith("<pieceOfFurniture id='pieceOfFurniture-"));
});
