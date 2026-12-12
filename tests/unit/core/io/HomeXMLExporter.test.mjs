// Unit tests of the core's HomeXMLExporter (sh3djs/src/core/io/HomeXMLExporter.ts) against the Java it was converted from.
// Expected values: HomeXMLExporter.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/io/HomeXMLExporter.java`),
// cited HXE:<line>. A Java float is written as Float.toString writes it, a whole value "250.0" (see XMLWriter.test.mjs; before
// defect 251 the JS edition wrote "250"): the homes below mostly use fractional values where a float attribute is asserted.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore, pageArray } from '../../support/core.mjs';

const page = loadCore({ application: ['CoreTools.js'] });
const PageTypeError = vm.runInContext('TypeError', page); // the page's TypeError (its own realm): Java's NullPointerException
const { HomeXMLExporter, XMLWriter, StringWriter, Home, Level, Wall, Label, HomePieceOfFurniture, CatalogPieceOfFurniture, ObjectXMLExporter,
  CatalogDoorOrWindow, CatalogLight, CatalogShelfUnit, HomeDoorOrWindow, HomeLight, HomeShelfUnit, HomeFurnitureGroup, Sash, LightSource,
  BoxBounds, URLContent } = page;
const { BigDecimal } = page.java.math;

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
    `<p id='${piece.getId()}' level='${level.getId()}' name='Chair' model='test://m.obj' icon='test://icon.png' x='20.25' y='25.0'`
    + " elevation='2.5' width='40.5' depth='50.0' height='90.0' visible='false' nameVisible='true'");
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
  // HXE:493-502: the sashes of a door or window, each float as Float.toString writes it (the end angle Math.PI / 2 given, its float
  // 1.5707964: defect 251)
  assert.deepEqual(childrenOf(windowPiece()), ["<sash xAxis='0.25' yAxis='0.5' width='0.75' startAngle='0.0' endAngle='1.5707964'/>"]);
  // HXE:478-491: the light sources
  assert.deepEqual(childrenOf(lamp()), ["<lightSource x='0.25' y='0.5' z='0.75' color='00FFFFFF' diameter='10.0'/>"]);
  // HXE:504-525: the shelf elevations (504-511), then the shelf boxes (512-525)
  assert.deepEqual(childrenOf(shelf()), ["<shelf elevation='30.0'/>", "<shelf elevation='70.0'/>",
    "<shelf xLower='0.0' yLower='0.0' zLower='0.0' xUpper='80.0' yUpper='30.0' zUpper='2.0'/>"]);
  // HXE:474-476: the pieces of a group, written through writePieceOfFurniture
  const group = childrenOf(new HomeFurnitureGroup(pageArray(page, [chair()]), 'Group'));
  assert.ok(group[0].startsWith("<pieceOfFurniture id='pieceOfFurniture-"));
});

// Every attribute of each kind of piece (HXE:381-549) and the saved names of its contents (Review Focus 5 of the io wave, HXE:907-927),
// printed by OpenJDK 21: the home below, built the same way in Java (HomeXMLExporter.java and the model of bb90e71 compiled with -g; a
// probe in package com.eteks.sweethome3d.io, whose savedContentNames map holds each URLContent given a saved name below), written by
// exporter.writeElement (which stores the level ids, HXE:99-105), then each piece by exporter.writePieceOfFurniture(new XMLWriter(out),
// piece) (HXE:369-371), the XML declaration removed. Every float is a fraction, which Java's Float.toString and the JS edition wrote
// alike before defect 251 (the JS edition wrote a whole float without its ".0"). The JS edition's saved names are keyed by URL
// (the adapter's getExportedContentName, SweetHome3DJSweetAdapter.java:315-325), Java's by content: the same name for each content.
const JAVA_PIECES = {
  'pieceOfFurniture-chair': [
    "<pieceOfFurniture id='pieceOfFurniture-chair' level='level-main' catalogId='cat#chair' name='Chair' creator='AInvest' model='3/chair.obj' icon='1/icon.png' planIcon='2/plan.png' x='120.5' y='30.25' elevation='10.5' angle='0.5' pitch='0.125' roll='0.25' width='40.5' widthInPlan='42.5' depth='45.25' depthInPlan='46.5' height='90.75' heightInPlan='91.5' modelFlags='1' modelMirrored='true' visible='false' color='80FF8040' shininess='0.5' modelRotation='0.5 0 -1 1 1 -1 1 0 0.5' modelCenteredAtOrigin='false' modelSize='2048' description='Chair description' information='Chair information' license='CC-BY' nameVisible='true' nameAngle='0.375' nameXOffset='4.5' nameYOffset='-6.5'>",
    "  <property name='alpha' value='a &lt; &amp; &apos; &quot;'/>",
    "  <property name='manual' value='5/manual.pdf' type='CONTENT'/>",
    "  <property name='zeta' value='z'/>",
    "  <textStyle attribute='nameStyle' fontName='Sans' fontSize='12.5' bold='true' italic='true' alignment='RIGHT'/>",
    "  <texture name='Walnut' creator='AInvest' catalogId='tex#walnut' width='40.5' height='30.25' xOffset='0.5' yOffset='0.25' angle='0.125' scale='2.5' fittingArea='true' leftToRightOriented='false' image='4/walnut.jpg'/>",
    "  <material name='door' key='door_key' color='FF102030' shininess='0.25'>",
    "    <texture name='Oak' catalogId='tex#oak' width='20.5' height='10.25' image='file:/textures/oak.jpg'/>",
    "  </material>",
    "  <material name='handle'/>",
    "  <transformation name='hinge' matrix='1 0 0 5.5 0 0.5 -0.75 0 1 0.25 -1 2.25'/>",
    '</pieceOfFurniture>',
  ],
  'pieceOfFurniture-box': [
    "<pieceOfFurniture id='pieceOfFurniture-box' catalogId='cat#box' name='Box' model='file:/models/box.obj' icon='6/icon.png' x='-20.5' y='0.5' elevation='2.5' width='60.5' depth='58.25' height='85.5' movable='false' horizontallyRotatable='false' resizable='false' deformable='false' texturable='false' price='349.99' valueAddedTaxPercentage='0.21' currency='EUR' staircaseCutOutShape='M0,0 v1 h1 v-1 z' dropOnTopElevation='0.75'/>",
  ],
  'doorOrWindow-window': [
    "<doorOrWindow id='doorOrWindow-window' level='level-main' catalogId='cat#window' name='Window' creator='AInvest' model='8/window.obj' icon='7/icon.png' x='200.5' y='0.5' elevation='90.5' width='120.5' depth='15.25' height='100.5' description='Window description' information='Window information' license='GPL' resizable='false' texturable='false' price='120' currency='USD' wallThickness='0.75' wallDistance='0.125' wallWidth='0.875' wallLeft='0.0625' wallHeight='0.9375' wallTop='0.03125' cutOutShape='M0,0 v1 h1 v-1 z' wallCutOutOnBothSides='true' widthDepthDeformable='false' boundToWall='false'>",
    "  <sash xAxis='0.25' yAxis='0.5' width='0.75' startAngle='0.5' endAngle='1.5'/>",
    "  <sash xAxis='0.75' yAxis='0.5' width='0.25' startAngle='3.25' endAngle='1.5'/>",
    '</doorOrWindow>',
  ],
  'light-lamp': [
    "<light id='light-lamp' catalogId='cat#lamp' name='Lamp' creator='AInvest' model='10/lamp.obj' icon='9/icon.png' x='10.5' y='20.5' elevation='150.5' width='20.5' depth='21.5' height='60.5' horizontallyRotatable='false' power='0.375'>",
    "  <lightSource x='0.25' y='0.5' z='0.75' color='00FFEEDD' diameter='10.5'/>",
    "  <lightSource x='0.5' y='0.5' z='0.5' color='0000FF00'/>",
    "  <lightSourceMaterial name='bulb'/>",
    "  <lightSourceMaterial name='shade'/>",
    '</light>',
  ],
  'shelfUnit-shelves': [
    "<shelfUnit id='shelfUnit-shelves' catalogId='cat#shelves' name='Shelves' creator='AInvest' model='12/shelves.obj' icon='11/icon.png' x='40.5' y='60.5' width='80.5' depth='30.5' height='180.5'>",
    "  <shelf elevation='30.5'/>",
    "  <shelf elevation='70.25'/>",
    "  <shelf xLower='0.5' yLower='0.25' zLower='0.125' xUpper='80.5' yUpper='30.5' zUpper='2.5'/>",
    '</shelfUnit>',
  ],
  'furnitureGroup-stools': [
    "<furnitureGroup id='furnitureGroup-stools' level='level-main' name='Stools' x='120.875' y='200.25' width='71.75' depth='20.5' height='40.5' price='80.5'>",
    "  <pieceOfFurniture id='pieceOfFurniture-stool1' level='level-main' catalogId='cat#stool' name='Stool' x='100.25' y='200.25' width='30.5' depth='20.5' height='40.5'/>",
    "  <pieceOfFurniture id='pieceOfFurniture-stool2' level='level-main' catalogId='cat#stool' name='Stool' x='141.5' y='200.25' width='30.5' depth='20.5' height='40.5'/>",
    "  <property name='set' value='stools'/>",
    '</furnitureGroup>',
  ],
  'furnitureGroup-priced': [
    "<furnitureGroup id='furnitureGroup-priced' name='Priced' x='300.25' y='400.25' width='30.5' depth='20.5' height='40.5'>",
    "  <pieceOfFurniture id='pieceOfFurniture-stool3' catalogId='cat#stool' name='Stool' x='300.25' y='400.25' width='30.5' depth='20.5' height='40.5' price='40.25'/>",
    '</furnitureGroup>',
  ],
};

/** The home of JAVA_PIECES, its exporter (with the saved content names, the level ids stored) and its pieces by id. */
function javaPiecesHome() {
  const { CatalogTexture, HomeTexture, HomeMaterial, Transformation, TextStyle, PieceOfFurniture } = page;
  const TIME = 1795348800000;
  const names = {};
  const content = (url, savedName) => {
    if (savedName != null) {
      names[url] = savedName;
    }
    return new URLContent(url);
  };
  const home = new Home(250.5);
  const level = new Level('level-main', 'Main', 0.5, 12.5, 250.5);
  home.addLevel(level);
  const identity = () => pageArray(page, [[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
  const none = () => pageArray(page, []);

  const chair = new HomePieceOfFurniture('pieceOfFurniture-chair', new CatalogPieceOfFurniture('cat#chair', 'Chair', 'Chair description',
    'Chair information', 'CC-BY', none(), TIME, null, content('file:/icons/chair.png', '1/icon.png'), content('file:/plan/chair.png', '2/plan.png'),
    content('jar:file:/models/chair.zip!/chair.obj', '3/chair.obj'), 40.5, 45.25, 90.75, 0, 1, true, null,
    identity(), 0, 2048, 'AInvest', true, true, true, true, null, null, null, null, null));
  chair.setX(120.5);
  chair.setY(30.25);
  chair.setElevation(10.5);
  chair.setAngle(0.5);
  chair.setPitch(0.125);
  chair.setRoll(0.25);
  chair.setWidthInPlan(42.5);
  chair.setDepthInPlan(46.5);
  chair.setHeightInPlan(91.5);
  chair.setModelFlags(PieceOfFurniture.SHOW_BACK_FACE);
  chair.setModelMirrored(true);
  chair.setVisible(false);
  chair.setColor(0x80FF8040);
  chair.setShininess(0.5);
  // HXE:411-416 and 892-902: 1E-7 within 1E-6 of 0, 0.9999999 of 1 and -1.0000001 of -1 (floats in Java, the same doubles here)
  chair.setModelRotation(pageArray(page, [[0.5, 1E-7, -1], [0.9999999, 1, -1.0000001], [1, 0, 0.5]]));
  chair.setModelCenteredAtOrigin(false);
  chair.setNameVisible(true);
  chair.setNameAngle(0.375);
  chair.setNameXOffset(4.5);
  chair.setNameYOffset(-6.5);
  chair.setNameStyle(new TextStyle('Sans', 12.5, true, true, TextStyle.Alignment.RIGHT));
  chair.setTexture(new HomeTexture(new CatalogTexture('tex#walnut', 'Walnut', content('file:/textures/walnut.jpg', '4/walnut.jpg'), 40.5, 30.25, 'AInvest'),
    0.5, 0.25, 0.125, 2.5, true, false));
  chair.setModelMaterials(pageArray(page, [
    new HomeMaterial('door', 'door_key', 0xFF102030,
      new HomeTexture(new CatalogTexture('tex#oak', 'Oak', content('file:/textures/oak.jpg', null), 20.5, 10.25, null)), 0.25),
    new HomeMaterial('handle', null, null, null, null), null])); // HXE:556: a null material is skipped
  chair.setModelTransformations(pageArray(page, [
    new Transformation('hinge', pageArray(page, [[1, 1E-7, 0, 5.5], [0, 0.5, -0.75, 0], [0.9999999, 0.25, -1, 2.25]]))]));
  chair.setProperty('zeta', 'z');
  chair.setProperty('alpha', 'a < & \' "');
  chair.setProperty('manual', content('file:/docs/chair.pdf', '5/manual.pdf'));
  home.addPieceOfFurniture(chair);
  chair.setLevel(level); // after addPieceOfFurniture, which gives a piece the selected level (none here)

  const box = new HomePieceOfFurniture('pieceOfFurniture-box', new CatalogPieceOfFurniture('cat#box', 'Box', null, null,
    null, none(), TIME, null, content('file:/icons/box.png', '6/icon.png'), null,
    content('file:/models/box.obj', null), 60.5, 58.25, 85.5, 2.5, 0.75, false, 'M0,0 v1 h1 v-1 z',
    identity(), 0, null, null, false, false, false, false, new BigDecimal('349.99'), new BigDecimal('0.21'), 'EUR', null, null));
  box.setX(-20.5);
  box.setY(0.5);
  home.addPieceOfFurniture(box);

  const window = new HomeDoorOrWindow('doorOrWindow-window', new CatalogDoorOrWindow('cat#window', 'Window', 'Window description',
    'Window information', 'GPL', none(), TIME, null, content('file:/icons/window.png', '7/icon.png'), null,
    content('file:/models/window.obj', '8/window.obj'), 120.5, 15.25, 100.5, 90.5, 1, true, 'M0,0 v1 h1 v-1 z', 0.75, 0.125, true, false,
    pageArray(page, [new Sash(0.25, 0.5, 0.75, 0.5, 1.5), new Sash(0.75, 0.5, 0.25, 3.25, 1.5)]),
    identity(), 0, null, 'AInvest', false, true, false, new BigDecimal('120'), null, 'USD', null, null));
  window.setX(200.5);
  window.setY(0.5);
  window.setWallWidth(0.875);
  window.setWallLeft(0.0625);
  window.setWallHeight(0.9375);
  window.setWallTop(0.03125);
  window.setBoundToWall(false);
  home.addPieceOfFurniture(window);
  window.setLevel(level);

  const lamp = new HomeLight('light-lamp', new CatalogLight('cat#lamp', 'Lamp', null, null, null, none(), TIME, null,
    content('file:/icons/lamp.png', '9/icon.png'), null, content('file:/models/lamp.obj', '10/lamp.obj'), 20.5, 21.5, 60.5, 150.5, 1, true,
    pageArray(page, [new LightSource(0.25, 0.5, 0.75, 0xFFEEDD, 10.5), new LightSource(0.5, 0.5, 0.5, 0x00FF00, null)]),
    pageArray(page, ['bulb', 'shade']), null, identity(), 0, null, 'AInvest', true, true, true, false, null, null, null, null, null));
  lamp.setX(10.5);
  lamp.setY(20.5);
  lamp.setPower(0.375);
  home.addPieceOfFurniture(lamp);

  const shelves = new HomeShelfUnit('shelfUnit-shelves', new CatalogShelfUnit('cat#shelves', 'Shelves', null, null, null,
    none(), TIME, null, content('file:/icons/shelves.png', '11/icon.png'), null, content('file:/models/shelves.obj', '12/shelves.obj'),
    80.5, 30.5, 180.5, 0, 1, pageArray(page, [30.5, 70.25]), pageArray(page, [new BoxBounds(0.5, 0.25, 0.125, 80.5, 30.5, 2.5)]),
    true, null, identity(), 0, null, 'AInvest', true, true, true, true, null, null, null, null, null));
  shelves.setX(40.5);
  shelves.setY(60.5);
  home.addPieceOfFurniture(shelves);

  const stoolModel = new CatalogPieceOfFurniture('cat#stool', 'Stool', null, null, null, none(), TIME, null, null, null, null,
    30.5, 20.5, 40.5, 0, 1, true, null, identity(), 0, null, null, true, true, true, true, null, null, null, null, null);
  const stool1 = new HomePieceOfFurniture('pieceOfFurniture-stool1', stoolModel);
  stool1.setX(100.25);
  stool1.setY(200.25);
  const stool2 = new HomePieceOfFurniture('pieceOfFurniture-stool2', stoolModel);
  stool2.setX(141.5);
  stool2.setY(200.25);
  const stools = new HomeFurnitureGroup('furnitureGroup-stools', pageArray(page, [stool1, stool2]), 0, false, 'Stools');
  stools.setPrice(new BigDecimal('80.5'));
  stools.setProperty('set', 'stools');
  home.addPieceOfFurniture(stools);
  stools.setLevel(level);

  const pricedStool = new HomePieceOfFurniture('pieceOfFurniture-stool3', stoolModel);
  pricedStool.setX(300.25);
  pricedStool.setY(400.25);
  const priced = new HomeFurnitureGroup('furnitureGroup-priced', pageArray(page, [pricedStool]), 0, false, 'Priced');
  priced.setPrice(new BigDecimal('99.5')); // set while its piece has no price (HomeFurnitureGroup.java:760-764 refuses it otherwise)
  pricedStool.setPrice(new BigDecimal('40.25'));
  home.addPieceOfFurniture(priced);

  const exporter = new HomeXMLExporter();
  exporter.setSavedContentNames(names);
  exporter.writeElement(newWriter().writer, home);
  return { exporter, pieces: new Map(home.getFurniture().map((p) => [p.getId(), p])) };
}

/** The XML <code>exporter.writePieceOfFurniture</code> writes for the piece, the declaration removed, split in lines. */
function writtenPiece(exporter, piece) {
  const { out, writer } = newWriter();
  exporter.writePieceOfFurniture(writer, piece);
  return out.toString().slice(HEADER.length).split('\n');
}

for (const [id, what] of [
  ['pieceOfFurniture-chair', 'a piece with every attribute, its properties in name order, text style, texture, materials and transformation'],
  ['pieceOfFurniture-box', 'a piece with its flags false, a price, a tax, a currency, a staircase and a drop elevation'],
  ['doorOrWindow-window', 'a door or window with its wall cut-out values and its sashes'],
  ['light-lamp', 'a light with its power, its light sources and their material names'],
  ['shelfUnit-shelves', 'a shelf unit with its shelf elevations, then its shelf boxes'],
  ['furnitureGroup-stools', 'a group with its own price and its pieces'],
  ['furnitureGroup-priced', 'a group whose piece has a price, without its own price'],
]) {
  test(`HomeXMLExporter.writePieceOfFurniture writes ${what} as Java does (HXE:369-549, printed by OpenJDK 21)`, () => {
    const { exporter, pieces } = javaPiecesHome();
    assert.deepEqual(writtenPiece(exporter, pieces.get(id)), JAVA_PIECES[id]);
  });
}

test('HomeXMLExporter.writePieceOfFurniture writes doorOrWindow=\'true\' for a plain piece made of a catalogue door or window, as Java does (HXE:423-426, printed by OpenJDK 21)', () => {
  // A HomePieceOfFurniture (not a HomeDoorOrWindow) copies isDoorOrWindow() of its catalogue piece (HomePieceOfFurniture.java:426): a
  // CatalogDoorOrWindow's is true, so the piece writes doorOrWindow='true' with horizontallyRotatable (HXE:424-426), which
  // HomeXMLHandler reads back as a HomeDoorOrWindow (HXH:1258-1259). Printed by OpenJDK 21 (the window of JAVA_PIECES, one sash, made into
  // new HomePieceOfFurniture("pieceOfFurniture-door", windowModel), at x 200.5f, y 0.5f, its contents named 7/icon.png and 8/window.obj).
  const icon = new URLContent('file:/icons/window.png');
  const model = new URLContent('file:/models/window.obj');
  const windowModel = new CatalogDoorOrWindow('cat#window', 'Window', 'Window description', 'Window information', 'GPL',
    pageArray(page, []), 1795348800000, null, icon, null, model, 120.5, 15.25, 100.5, 90.5, 1, true, 'M0,0 v1 h1 v-1 z', 0.75, 0.125,
    true, false, pageArray(page, [new Sash(0.25, 0.5, 0.75, 0.5, 1.5)]), pageArray(page, [[1, 0, 0], [0, 1, 0], [0, 0, 1]]), 0, null,
    'AInvest', false, true, false, new BigDecimal('120'), null, 'USD', null, null);
  const piece = new HomePieceOfFurniture('pieceOfFurniture-door', windowModel);
  piece.setX(200.5);
  piece.setY(0.5);
  assert.equal(piece instanceof HomeDoorOrWindow, false);
  const exporter = new HomeXMLExporter();
  exporter.setSavedContentNames({ 'file:/icons/window.png': '7/icon.png', 'file:/models/window.obj': '8/window.obj' });
  assert.deepEqual(writtenPiece(exporter, piece), ["<pieceOfFurniture id='pieceOfFurniture-door' catalogId='cat#window' name='Window' "
    + "creator='AInvest' model='8/window.obj' icon='7/icon.png' x='200.5' y='0.5' elevation='90.5' width='120.5' depth='15.25' "
    + "height='100.5' description='Window description' information='Window information' license='GPL' doorOrWindow='true' "
    + "horizontallyRotatable='false' resizable='false' texturable='false' price='120' currency='USD'/>"]);
});

test('HomeXMLExporter.floatToString writes the float nearest the value as Float.toString does, but 0, 1 and -1 (HXE:892-902, defect 252)', () => {
  // Private in Java, called by the model rotation (HXE:413-415), the transformation matrix (HXE:542-544) and the dash pattern
  // (HXE:693) with float values: its parameter is the float nearest a caller's double, compared with 1E-6 (HXE:893-897), then
  // String.valueOf(float) (HXE:899). Printed by OpenJDK 21 (the method called by reflection) for 5f, (float)0.1, (float)Math.PI,
  // 1E-6f, 9.9E-7f, -1E-6f, 1.000001f, 0.999999f, -1.0000009f, (float)1E-5, (float)1E7, -0f, Float.NaN, 2.5f, (float)(2400.0 / 3600):
  // 5.0 0.1 3.1415927 0 0 0 1 0.999999 -1 1.0E-5 1.0E7 0 NaN 2.5 0.6666667
  const values = [5, 0.1, Math.PI, 1E-6, 9.9E-7, -1E-6, 1.000001, 0.999999, -1.0000009, 1E-5, 1E7, -0, NaN, 2.5, 2400 / 3600];
  assert.deepEqual(values.map((value) => HomeXMLExporter.floatToString(value)),
    ['5.0', '0.1', '3.1415927', '0', '0', '0', '1', '0.999999', '-1', '1.0E-5', '1.0E7', '0', 'NaN', '2.5', '0.6666667']);
});

test('HomeXMLExporter.getId throws IllegalArgumentException for an object that is neither a level nor a wall (HXE:81-91)', () => {
  // HXE:88-89; printed by OpenJDK 21: "No Id provided for object of class com.eteks.sweethome3d.model.Room", and "... Camera"
  const { Room, Camera, IllegalArgumentException } = page;
  const exporter = new HomeXMLExporter();
  assert.throws(() => exporter.getId(new Room(pageArray(page, [[0, 0], [1, 1]]))),
    (e) => e instanceof IllegalArgumentException && e.message === 'No Id provided for object of class com.eteks.sweethome3d.model.Room');
  assert.throws(() => exporter.getId(new Camera(0, 0, 0, 0, 0, 0)),
    (e) => e instanceof IllegalArgumentException && e.message === 'No Id provided for object of class com.eteks.sweethome3d.model.Camera');
});

test('HomeXMLExporter.setSavedContentNames sets the names getExportedContentName gives, else the URL (HXE:73-75, the adapter\'s getExportedContentName)', () => {
  // The JS edition's getExportedContentName is upstream's @Replace (SweetHome3DJSweetAdapter.java:315-325), tested as written: null
  // for no content, the saved name of the content's URL when one is set, else the URL. (HXE:907-927, Java's, returns null without
  // saved names and keys them by content; the pieces and the home above, printed by OpenJDK 21, are written with a name for each
  // content or for none, where both agree.)
  const exporter = new HomeXMLExporter();
  const named = new URLContent('file:/models/named.obj');
  const unnamed = new URLContent('jar:file:/models/m.zip!/unnamed.obj');
  assert.equal(exporter.getExportedContentName(null, null), null);
  assert.equal(exporter.getExportedContentName(null, named), 'file:/models/named.obj'); // no saved names
  exporter.setSavedContentNames({ 'file:/models/named.obj': '0/named.obj' });
  assert.equal(exporter.getExportedContentName(null, named), '0/named.obj');
  assert.equal(exporter.getExportedContentName(null, unnamed), 'jar:file:/models/m.zip!/unnamed.obj');
  assert.equal(exporter.getExportedContentName(null, null), null);
});

test('HomeXMLExporter.writeElement, writeAttributes and writeChildren with a null writer or home throw NullPointerException where Java does (HXE:97-177)', () => {
  // Printed by OpenJDK 21 for each call (the messages are Java's, the class here the page's TypeError)
  const home = new Home(250.5);
  const level = new Level('level-1', 'L', 0.5, 1.5, 2.5);
  home.addLevel(level);
  // HXE:99-106: the level ids are stored, then super.writeElement starts the element: 'Cannot invoke
  // "com.eteks.sweethome3d.io.XMLWriter.writeStartElement(String)" because "writer" is null', getId(level) then 'level-1'
  const exporter = new HomeXMLExporter();
  assert.throws(() => exporter.writeElement(null, home), PageTypeError);
  assert.equal(exporter.getId(level), 'level-1');
  // HXE:99: 'Cannot invoke "com.eteks.sweethome3d.model.Home.getLevels()" because "home" is null', nothing written
  let { out, writer } = newWriter();
  assert.throws(() => new HomeXMLExporter().writeElement(writer, null), PageTypeError);
  assert.equal(out.toString(), HEADER);
  // HXE:114-115: the version is set, then 'Cannot invoke "com.eteks.sweethome3d.io.XMLWriter.writeAttribute(String, String)" because
  // "writer" is null'; version 7400 after
  home.setVersion(1);
  assert.throws(() => new HomeXMLExporter().writeAttributes(null, home), PageTypeError);
  assert.equal(home.getVersion(), 7400);
  // HXE:114: 'Cannot invoke "com.eteks.sweethome3d.model.Home.setVersion(long)" because "home" is null', nothing more written
  ({ out, writer } = newWriter());
  writer.writeStartElement('home');
  assert.throws(() => new HomeXMLExporter().writeAttributes(writer, null), PageTypeError);
  assert.equal(out.toString(), `${HEADER}<home`);
  // HXE:140 (the home has no property, its first furniture visible property): 'Cannot invoke
  // "com.eteks.sweethome3d.io.XMLWriter.writeStartElement(String)" because "writer" is null'
  assert.throws(() => new HomeXMLExporter().writeChildren(null, home), PageTypeError);
  // HXE:133: 'Cannot invoke "com.eteks.sweethome3d.model.Home.getPropertyNames()" because "home" is null', nothing more written
  ({ out, writer } = newWriter());
  writer.writeStartElement('home');
  assert.throws(() => new HomeXMLExporter().writeChildren(writer, null), PageTypeError);
  assert.equal(out.toString(), `${HEADER}<home`);
});

test('PieceOfFurnitureExporter.writeAttributes and writeChildren with a null writer or piece throw NullPointerException where Java does (HXE:381-549)', () => {
  // Printed by OpenJDK 21 for each call, with a piece of the 8-argument catalogue constructor (the class here the page's TypeError)
  const { exporter } = pieceExporter();
  const plain = () => new HomePieceOfFurniture(new CatalogPieceOfFurniture('Chair', null, null, 40.5, 50.5, 90.5, true, false));
  // HXE:382: 'Cannot invoke "com.eteks.sweethome3d.io.XMLWriter.writeAttribute(String, String)" because "writer" is null'
  assert.throws(() => exporter.writeAttributes(null, plain()), PageTypeError);
  // HXE:382: 'Cannot invoke "com.eteks.sweethome3d.model.HomePieceOfFurniture.getId()" because "piece" is null', nothing written
  let { out, writer } = newWriter();
  writer.writeStartElement('p');
  assert.throws(() => exporter.writeAttributes(writer, null), PageTypeError);
  assert.equal(out.toString(), `${HEADER}<p`);
  // HXE:473-548: a piece of no subclass, without properties, style, texture, materials or transformations writes nothing, so a null
  // writer is never used: no exception
  exporter.writeChildren(null, plain());
  // HXE:528, 860: with a property, 'Cannot invoke "com.eteks.sweethome3d.io.XMLWriter.writeStartElement(String)" because "writer" is
  // null'
  const withProperty = plain();
  withProperty.setProperty('a', '1');
  assert.throws(() => exporter.writeChildren(null, withProperty), PageTypeError);
  // HXE:528, 860: 'Cannot invoke "com.eteks.sweethome3d.model.HomeObject.getPropertyNames()" because "object" is null', nothing written
  ({ out, writer } = newWriter());
  writer.writeStartElement('p');
  assert.throws(() => exporter.writeChildren(writer, null), PageTypeError);
  assert.equal(out.toString(), `${HEADER}<p`);
});

// The XML of a home holding every element and attribute HomeXMLExporter writes besides the pieces (HXE:97-884), printed by OpenJDK 21:
// the home javaHome() builds, built the same way in Java (as JAVA_PIECES above: savedContentNames holds the contents given a saved name)
// and written by HomeXMLExporter.writeElement, the XML declaration removed. Every float is a fraction (see JAVA_PIECES). The wall
// "wall-outside", joined to wall-1 but not in the home, has no id, so wall-1 has no wallAtStart (HXE:587-593); the walls, rooms,
// polylines, dimension lines and labels added while the level "First" is selected are on it.
const JAVA_HOME = [
  "<home version='7400' name='Home &lt;1> &amp; &apos;one&apos;' camera='observerCamera' selectedLevel='level-first' wallHeight='250.5' basePlanLocked='true' furnitureSortedProperty='NAME' furnitureDescendingSorted='true'>",
  "  <property name='alpha' value='1'/>",
  "  <property name='zeta' value='2'/>",
  "  <furnitureVisibleProperty name='NAME'/>",
  "  <furnitureVisibleProperty name='WIDTH'/>",
  "  <furnitureVisibleProperty name='DEPTH'/>",
  "  <furnitureVisibleProperty name='HEIGHT'/>",
  "  <furnitureVisibleProperty name='VISIBLE'/>",
  "  <environment groundColor='00336600' backgroundImageVisibleOnGround3D='true' skyColor='0099CCFF' lightColor='00EEEEEE' wallsAlpha='0.25' allLevelsVisible='true' observerCameraElevationAdjusted='false' ceillingLightColor='00707070' drawingMode='OUTLINE' subpartSizeUnderLight='0.5' photoWidth='640' photoHeight='480' photoAspectRatio='RATIO_4_3' photoQuality='3' videoWidth='1280' videoAspectRatio='RATIO_16_9' videoQuality='2' videoSpeed='0.5' videoFrameRate='30'>",
  "    <property name='env' value='e'/>",
  "    <camera attribute='cameraPath' id='camera-path' lens='NORMAL' x='1.5' y='2.5' z='3.5' yaw='0.5' pitch='0.25' fieldOfView='1.25' time='1795348800000'/>",
  "    <texture attribute='groundTexture' name='grass' creator='AInvest' catalogId='tex#grass' width='20.5' height='10.25' xOffset='0.5' yOffset='0.25' angle='0.125' scale='2.5' fittingArea='true' leftToRightOriented='false' image='2/grass.jpg'/>",
  "    <texture attribute='skyTexture' name='sky' creator='AInvest' catalogId='tex#sky' width='20.5' height='10.25' xOffset='0.5' yOffset='0.25' angle='0.125' scale='2.5' fittingArea='true' leftToRightOriented='false' image='file:/textures/sky.jpg'/>",
  "  </environment>",
  "  <backgroundImage image='file:/plans/home.png' scaleDistance='50.5' scaleDistanceXStart='0.5' scaleDistanceYStart='0.25' scaleDistanceXEnd='50.5' scaleDistanceYEnd='0.25'/>",
  "  <print headerFormat='Header' footerFormat='Footer' furniturePrinted='false' planPrinted='false' view3DPrinted='false' planScale='0.5' paperWidth='20.5' paperHeight='29.5' paperTopMargin='1.5' paperLeftMargin='1.25' paperBottomMargin='1.75' paperRightMargin='1.125' paperOrientation='LANDSCAPE'>",
  "    <printedLevel level='level-ground'/>",
  "    <printedLevel level='level-first'/>",
  "  </print>",
  "  <compass x='-100.5' y='50.5' diameter='100.5' northDirection='0.5' longitude='-0.0625' latitude='0.6875' timeZone='Europe/Madrid' visible='false'>",
  "    <property name='compass' value='c'/>",
  "  </compass>",
  "  <observerCamera attribute='observerCamera' lens='SPHERICAL' x='10.5' y='20.5' z='170.5' yaw='0.5' pitch='0.25' fieldOfView='1.25' time='1795348800000' fixedSize='true' renderer='Renderer'>",
  "    <property name='observer' value='o'/>",
  "  </observerCamera>",
  "  <camera attribute='topCamera' name='Top' lens='PINHOLE' x='30.5' y='40.5' z='1000.5' yaw='0.75' pitch='0.625' fieldOfView='1.125' time='1795348800000'/>",
  "  <camera attribute='storedCamera' id='camera-stored' name='View 1' lens='FISHEYE' x='5.5' y='6.5' z='7.5' yaw='0.5' pitch='0.25' fieldOfView='1.25' time='1795348800000' renderer='Renderer'/>",
  "  <observerCamera attribute='storedCamera' id='observerCamera-stored' lens='PINHOLE' x='8.5' y='9.5' z='10.5' yaw='0.5' pitch='0.25' fieldOfView='1.25' time='1795348800000'/>",
  "  <level id='level-ground' name='Ground' elevation='0.5' floorThickness='12.5' height='250.5' elevationIndex='0'/>",
  "  <level id='level-first' name='First' elevation='262.5' floorThickness='10.5' height='240.5' elevationIndex='3' visible='false' viewable='false'>",
  "    <property name='floor' value='1'/>",
  "    <backgroundImage image='1/first.png' scaleDistance='100.5' scaleDistanceXStart='0.5' scaleDistanceYStart='1.5' scaleDistanceXEnd='100.5' scaleDistanceYEnd='2.5' xOrigin='3.5' yOrigin='4.5' visible='false'/>",
  "  </level>",
  "  <wall id='wall-1' level='level-first' wallAtEnd='wall-2' xStart='0.5' yStart='0.5' xEnd='100.5' yEnd='0.5' height='250.5' heightAtEnd='260.5' thickness='7.5' arcExtent='0.5' pattern='hatchUp' topColor='00111111' leftSideColor='00222222' leftSideShininess='0.25' rightSideColor='00333333' rightSideShininess='0.5'>",
  "    <property name='wall' value='w'/>",
  "    <texture attribute='leftSideTexture' name='brick' creator='AInvest' catalogId='tex#brick' width='20.5' height='10.25' xOffset='0.5' yOffset='0.25' angle='0.125' scale='2.5' fittingArea='true' leftToRightOriented='false' image='3/brick.jpg'/>",
  "    <texture attribute='rightSideTexture' name='paint' creator='AInvest' catalogId='tex#paint' width='20.5' height='10.25' xOffset='0.5' yOffset='0.25' angle='0.125' scale='2.5' fittingArea='true' leftToRightOriented='false' image='file:/textures/paint.jpg'/>",
  "    <baseboard attribute='leftSideBaseboard' thickness='1.5' height='10.5' color='00444444'>",
  "      <texture name='wood' creator='AInvest' catalogId='tex#wood' width='20.5' height='10.25' xOffset='0.5' yOffset='0.25' angle='0.125' scale='2.5' fittingArea='true' leftToRightOriented='false' image='4/wood.jpg'/>",
  "    </baseboard>",
  "    <baseboard attribute='rightSideBaseboard' thickness='1.25' height='8.5'/>",
  "  </wall>",
  "  <wall id='wall-2' level='level-ground' wallAtStart='wall-1' xStart='100.5' yStart='0.5' xEnd='100.5' yEnd='200.5' height='250.5' thickness='7.5'/>",
  "  <room id='room-1' level='level-first' name='Kitchen' nameAngle='0.5' nameXOffset='1.5' nameYOffset='2.5' areaAngle='0.25' areaXOffset='3.5' areaYOffset='4.5' floorVisible='false' floorColor='00555555' floorShininess='0.25' ceilingVisible='false' ceilingColor='00666666' ceilingShininess='0.5'>",
  "    <property name='room' value='r'/>",
  "    <textStyle attribute='nameStyle' fontName='Serif' fontSize='24.5' bold='true' alignment='LEFT'/>",
  "    <textStyle attribute='areaStyle' fontSize='18.5'/>",
  "    <texture attribute='floorTexture' name='tiles' creator='AInvest' catalogId='tex#tiles' width='20.5' height='10.25' xOffset='0.5' yOffset='0.25' angle='0.125' scale='2.5' fittingArea='true' leftToRightOriented='false' image='5/tiles.jpg'/>",
  "    <texture attribute='ceilingTexture' name='plaster' creator='AInvest' catalogId='tex#plaster' width='20.5' height='10.25' xOffset='0.5' yOffset='0.25' angle='0.125' scale='2.5' fittingArea='true' leftToRightOriented='false' image='file:/textures/plaster.jpg'/>",
  "    <point x='0.5' y='0.5'/>",
  "    <point x='100.5' y='0.5'/>",
  "    <point x='100.5' y='200.5'/>",
  "  </room>",
  "  <room id='room-2' level='level-first' areaVisible='true' ceilingFlat='true'>",
  "    <point x='0.5' y='0.5'/>",
  "    <point x='10.5' y='0.5'/>",
  "  </room>",
  "  <polyline id='polyline-1' level='level-first' thickness='2.5' capStyle='ROUND' joinStyle='BEVEL' dashStyle='CUSTOMIZED' dashPattern='2.5 0 1 1.25' dashOffset='0.5' startArrowStyle='DELTA' endArrowStyle='DISC' elevation='10.5' color='00777777' closedPath='true'>",
  "    <property name='polyline' value='p'/>",
  "    <point x='0.5' y='0.5'/>",
  "    <point x='10.5' y='20.5'/>",
  "    <point x='30.5' y='0.25'/>",
  "  </polyline>",
  "  <polyline id='polyline-2' level='level-ground' dashStyle='DOT' color='FF000000'>",
  "    <point x='1.5' y='2.5'/>",
  "    <point x='3.5' y='4.5'/>",
  "  </polyline>",
  "  <dimensionLine id='dimensionLine-1' level='level-first' xStart='0.5' yStart='1.5' elevationStart='2.5' xEnd='100.5' yEnd='1.5' elevationEnd='3.5' offset='20.5' endMarkSize='12.5' pitch='0.5' color='00888888' visibleIn3D='true'>",
  "    <property name='dimension' value='d'/>",
  "    <textStyle attribute='lengthStyle' fontName='Mono' fontSize='14.5' italic='true'/>",
  "  </dimensionLine>",
  "  <label id='label-1' level='level-first' x='10.5' y='20.5' angle='0.5' elevation='30.5' pitch='0.25' color='00999999' outlineColor='00AAAAAA'>",
  "    <property name='label' value='l'/>",
  "    <textStyle fontSize='16.5'/>",
  "    <text>Two&#10;lines &amp; &lt;more></text>",
  "  </label>",
  "  <label id='label-2' level='level-ground' x='1.5' y='2.5'>",
  "    <text>Plain</text>",
  "  </label>",
  "</home>",
];

function javaHome() {
  const { Room, Polyline, DimensionLine, Camera, ObserverCamera, HomeTexture, CatalogTexture, BackgroundImage, HomePrint, Baseboard,
    TextStyle, AspectRatio, HomeEnvironment } = page;
  const TIME = 1795348800000;
  const names = {};
  const content = (url, savedName) => {
    if (savedName != null) {
      names[url] = savedName;
    }
    return new URLContent(url);
  };
  const texture = (id, file, savedName) => new HomeTexture(new CatalogTexture(id, id.substring(4), content(file, savedName), 20.5, 10.25,
    'AInvest'), 0.5, 0.25, 0.125, 2.5, true, false);
  const list = (array) => pageArray(page, array);

  const home = new Home(250.5);
  home.setName("Home <1> & 'one'");
  home.setBasePlanLocked(true);
  home.setFurnitureSortedPropertyName('NAME');
  home.setFurnitureDescendingSorted(true);
  home.setProperty('zeta', '2');
  home.setProperty('alpha', '1');

  const ground = new Level('level-ground', 'Ground', 0.5, 12.5, 250.5);
  const first = new Level('level-first', 'First', 262.5, 10.5, 240.5);
  first.setElevationIndex(3);
  first.setVisible(false);
  first.setViewable(false);
  first.setProperty('floor', '1');
  first.setBackgroundImage(new BackgroundImage(content('file:/plans/first.png', '1/first.png'), 100.5, 0.5, 1.5, 100.5, 2.5, 3.5, 4.5, false));
  home.addLevel(ground);
  home.addLevel(first);
  home.setSelectedLevel(first);

  const environment = home.getEnvironment();
  environment.setGroundColor(0x336600);
  environment.setGroundTexture(texture('tex#grass', 'file:/textures/grass.jpg', '2/grass.jpg'));
  environment.setBackgroundImageVisibleOnGround3D(true);
  environment.setSkyColor(0x99CCFF);
  environment.setSkyTexture(texture('tex#sky', 'file:/textures/sky.jpg', null));
  environment.setLightColor(0xEEEEEE);
  environment.setWallsAlpha(0.25);
  environment.setAllLevelsVisible(true);
  environment.setObserverCameraElevationAdjusted(false);
  environment.setCeillingLightColor(0x707070);
  environment.setDrawingMode(HomeEnvironment.DrawingMode.OUTLINE);
  environment.setSubpartSizeUnderLight(0.5);
  environment.setPhotoWidth(640);
  environment.setPhotoHeight(480);
  environment.setPhotoAspectRatio(AspectRatio.RATIO_4_3);
  environment.setPhotoQuality(3);
  environment.setVideoWidth(1280);
  environment.setVideoAspectRatio(AspectRatio.RATIO_16_9);
  environment.setVideoQuality(2);
  environment.setVideoSpeed(0.5);
  environment.setVideoFrameRate(30);
  environment.setVideoCameraPath(list([new Camera('camera-path', 1.5, 2.5, 3.5, 0.5, 0.25, 1.25, TIME, Camera.Lens.NORMAL)]));
  environment.setProperty('env', 'e');

  home.setBackgroundImage(new BackgroundImage(content('file:/plans/home.png', null), 50.5, 0.5, 0.25, 50.5, 0.25, 0, 0, true));
  home.setPrint(new HomePrint(HomePrint.PaperOrientation.LANDSCAPE, 20.5, 29.5, 1.5, 1.25, 1.75, 1.125,
    false, false, list([ground, first]), false, 0.5, 'Header', 'Footer'));

  const compass = home.getCompass();
  compass.setX(-100.5);
  compass.setY(50.5);
  compass.setDiameter(100.5);
  compass.setNorthDirection(0.5);
  compass.setLongitude(-0.0625);
  compass.setLatitude(0.6875);
  compass.setTimeZone('Europe/Madrid');
  compass.setVisible(false);
  compass.setProperty('compass', 'c');

  const observer = home.getObserverCamera();
  observer.setX(10.5);
  observer.setY(20.5);
  observer.setZ(170.5);
  observer.setYaw(0.5);
  observer.setPitch(0.25);
  observer.setFieldOfView(1.25);
  observer.setTime(TIME);
  observer.setLens(Camera.Lens.SPHERICAL);
  observer.setFixedSize(true);
  observer.setRenderer('Renderer');
  observer.setProperty('observer', 'o');
  const top = home.getTopCamera();
  top.setX(30.5);
  top.setY(40.5);
  top.setZ(1000.5);
  top.setYaw(0.75);
  top.setPitch(0.625);
  top.setFieldOfView(1.125);
  top.setTime(TIME);
  top.setName('Top');
  home.setCamera(observer);
  const stored = new Camera('camera-stored', 5.5, 6.5, 7.5, 0.5, 0.25, 1.25, TIME, Camera.Lens.FISHEYE);
  stored.setName('View 1');
  stored.setRenderer('Renderer');
  const storedObserver = new ObserverCamera('observerCamera-stored', 8.5, 9.5, 10.5, 0.5, 0.25, 1.25);
  storedObserver.setTime(TIME);
  home.setStoredCameras(list([stored, storedObserver]));

  const wall1 = new Wall('wall-1', 0.5, 0.5, 100.5, 0.5, 7.5, 250.5);
  const wall2 = new Wall('wall-2', 100.5, 0.5, 100.5, 200.5, 7.5, 250.5);
  const outside = new Wall('wall-outside', 0.5, 200.5, 0.5, 0.5, 7.5, 250.5);
  wall1.setWallAtEnd(wall2);
  wall2.setWallAtStart(wall1);
  wall1.setWallAtStart(outside);
  wall1.setHeightAtEnd(260.5);
  wall1.setArcExtent(0.5);
  wall1.setPattern(new CatalogTexture('hatchUp', content('file:/patterns/hatchUp.png', null), 10.5, 10.5));
  wall1.setTopColor(0x111111);
  wall1.setLeftSideColor(0x222222);
  wall1.setLeftSideShininess(0.25);
  wall1.setRightSideColor(0x333333);
  wall1.setRightSideShininess(0.5);
  wall1.setLeftSideTexture(texture('tex#brick', 'file:/textures/brick.jpg', '3/brick.jpg'));
  wall1.setRightSideTexture(texture('tex#paint', 'file:/textures/paint.jpg', null));
  wall1.setLeftSideBaseboard(Baseboard.getInstance(1.5, 10.5, 0x444444, texture('tex#wood', 'file:/textures/wood.jpg', '4/wood.jpg')));
  wall1.setRightSideBaseboard(Baseboard.getInstance(1.25, 8.5, null, null));
  wall1.setProperty('wall', 'w');
  home.addWall(wall1);
  home.addWall(wall2);
  wall2.setLevel(ground);

  const room = new Room('room-1', list([list([0.5, 0.5]), list([100.5, 0.5]), list([100.5, 200.5])]));
  room.setName('Kitchen');
  room.setNameAngle(0.5);
  room.setNameXOffset(1.5);
  room.setNameYOffset(2.5);
  room.setAreaVisible(false);
  room.setAreaAngle(0.25);
  room.setAreaXOffset(3.5);
  room.setAreaYOffset(4.5);
  room.setFloorVisible(false);
  room.setFloorColor(0x555555);
  room.setFloorShininess(0.25);
  room.setCeilingVisible(false);
  room.setCeilingColor(0x666666);
  room.setCeilingShininess(0.5);
  room.setCeilingFlat(false);
  room.setNameStyle(new TextStyle('Serif', 24.5, true, false, TextStyle.Alignment.LEFT));
  room.setAreaStyle(new TextStyle(18.5));
  room.setFloorTexture(texture('tex#tiles', 'file:/textures/tiles.jpg', '5/tiles.jpg'));
  room.setCeilingTexture(texture('tex#plaster', 'file:/textures/plaster.jpg', null));
  room.setProperty('room', 'r');
  home.addRoom(room);
  home.addRoom(new Room('room-2', list([list([0.5, 0.5]), list([10.5, 0.5])])));

  const polyline = new Polyline('polyline-1', list([list([0.5, 0.5]), list([10.5, 20.5]), list([30.5, 0.25])]));
  polyline.setThickness(2.5);
  polyline.setCapStyle(Polyline.CapStyle.ROUND);
  polyline.setJoinStyle(Polyline.JoinStyle.BEVEL);
  polyline.setDashPattern(list([2.5, 1E-7, 0.9999999, 1.25])); // HXE:691-697 and 892-902
  polyline.setDashOffset(0.5);
  polyline.setStartArrowStyle(Polyline.ArrowStyle.DELTA);
  polyline.setEndArrowStyle(Polyline.ArrowStyle.DISC);
  polyline.setVisibleIn3D(true);
  polyline.setElevation(10.5);
  polyline.setColor(0x777777);
  polyline.setClosedPath(true);
  polyline.setProperty('polyline', 'p');
  home.addPolyline(polyline);
  const dotted = new Polyline('polyline-2', list([list([1.5, 2.5]), list([3.5, 4.5])]));
  dotted.setDashStyle(Polyline.DashStyle.DOT);
  dotted.setElevation(5.5); // not written: the polyline is not visible in 3D (HXE:702-704)
  home.addPolyline(dotted);
  dotted.setLevel(ground);

  const dimension = new DimensionLine('dimensionLine-1', 0.5, 1.5, 2.5, 100.5, 1.5, 3.5, 20.5);
  dimension.setEndMarkSize(12.5);
  dimension.setPitch(0.5);
  dimension.setColor(0x888888);
  dimension.setVisibleIn3D(true);
  dimension.setLengthStyle(new TextStyle('Mono', 14.5, false, true, TextStyle.Alignment.CENTER));
  dimension.setProperty('dimension', 'd');
  home.addDimensionLine(dimension);

  const label = new Label('label-1', 'Two\nlines & <more>', 10.5, 20.5);
  label.setAngle(0.5);
  label.setElevation(30.5);
  label.setPitch(0.25);
  label.setColor(0x999999);
  label.setOutlineColor(0xAAAAAA);
  label.setStyle(new TextStyle(16.5));
  label.setProperty('label', 'l');
  home.addLabel(label);
  const plainLabel = new Label('label-2', 'Plain', 1.5, 2.5);
  home.addLabel(plainLabel);
  plainLabel.setLevel(ground);
  return { home, names };
}

test('HomeXMLExporter.writeElement writes a home with every element besides the pieces, each attribute and saved content name as Java does (HXE:97-884, printed by OpenJDK 21)', () => {
  const { home, names } = javaHome();
  const exporter = new HomeXMLExporter();
  exporter.setSavedContentNames(names);
  const { out, writer } = newWriter();
  exporter.writeElement(writer, home);
  assert.deepEqual(out.toString().slice(HEADER.length).split('\n'), JAVA_HOME);
});

test('HomeXMLExporter.getId gives null for a level or a wall the exporter was not given, and an exporter may write a home twice (HXE:81-107)', () => {
  // HXE:85, 87: HashMap.get of a key never put is null, before any home was written or after; HXE:99-105: writing the home again puts
  // the same ids again (HashMap.put replaces the value of a key already there), and writes the same XML
  const home = new Home(250.5);
  const level = new Level('level-1', 'L', 0.5, 1.5, 2.5);
  home.addLevel(level);
  const wall = new Wall('wall-1', 0.5, 0.5, 10.5, 0.5, 7.5, 250.5);
  home.addWall(wall);
  const exporter = new HomeXMLExporter();
  assert.equal(exporter.getId(level), null);
  const first = newWriter();
  exporter.writeElement(first.writer, home);
  assert.equal(exporter.getId(new Level('level-2', 'M', 0.5, 1.5, 2.5)), null);
  assert.equal(exporter.getId(new Wall('wall-2', 0.5, 0.5, 10.5, 0.5, 7.5, 250.5)), null);
  const second = newWriter();
  exporter.writeElement(second.writer, home);
  assert.equal(second.out.toString(), first.out.toString());
  assert.equal(exporter.getId(level), 'level-1');
  assert.equal(exporter.getId(wall), 'wall-1');
});

test('HomeXMLExporter.getId names the constructor of a value of no Java class in its IllegalArgumentException (HXE:89, a limit of the JS edition)', () => {
  // HXE:89: object.getClass().getName(); printed by OpenJDK 21 for the String "x": "No Id provided for object of class
  // java.lang.String". A JavaScript value outside the core has no Java class (a number may stand for an Integer, a Float or a Double):
  // the JS edition names its constructor, "String" (docs/FORK.md, "Findings left unfixed"). A core object gets its Java class name
  // (the getId test above).
  const { IllegalArgumentException } = page;
  assert.throws(() => new HomeXMLExporter().getId('x'),
    (e) => e instanceof IllegalArgumentException && e.message === 'No Id provided for object of class String');
});

// Defects of the io wave, Task 3 (docs/FORK.md), each printed by OpenJDK 21 running HomeXMLExporter.java of bb90e71 on the same objects
const shortPoint = (index, length) => (e) => e instanceof page.IndexOutOfBoundsException
  && e.message === `Index ${index} out of bounds for length ${length}`
  && JSON.stringify(Array.from(e.__classes)) === JSON.stringify(['java.lang.Throwable', 'java.lang.ArrayIndexOutOfBoundsException',
    'java.lang.IndexOutOfBoundsException', 'java.lang.Object', 'java.lang.RuntimeException', 'java.lang.Exception']);

test('HomeXMLExporter.writeRoom throws ArrayIndexOutOfBoundsException for a point of fewer than two coordinates (HXE:665-669) (defect 224)', () => {
  // HXE:667-668 read point[0], then point[1] (PR-7: a Room point is a float[] that may be shorter). Printed by OpenJDK 21: on
  // [[1.5], [2.5, 3.5]], 'Index 1 out of bounds for length 1' after <point x='1.5'; on [[2.5, 3.5], []], 'Index 0 out of bounds for
  // length 0' after the first point and <point
  const { Room } = page;
  let { out, writer } = newWriter();
  assert.throws(() => new HomeXMLExporter().writeRoom(writer, new Room('room-1', pageArray(page, [[1.5], [2.5, 3.5]]))), shortPoint(1, 1));
  assert.equal(out.toString().slice(HEADER.length), "<room id='room-1' areaVisible='true' ceilingFlat='true'>\n  <point x='1.5'");
  ({ out, writer } = newWriter());
  assert.throws(() => new HomeXMLExporter().writeRoom(writer, new Room('room-1', pageArray(page, [[2.5, 3.5], []]))), shortPoint(0, 0));
  assert.equal(out.toString().slice(HEADER.length),
    "<room id='room-1' areaVisible='true' ceilingFlat='true'>\n  <point x='2.5' y='3.5'/>\n  <point");
});

test('HomeXMLExporter.writePolyline throws ArrayIndexOutOfBoundsException for a point of fewer than two coordinates (HXE:712-716) (defect 225)', () => {
  // HXE:714-715 read point[0], then point[1] (PR-7). Printed by OpenJDK 21: on [[1.5], [2.5, 3.5]], 'Index 1 out of bounds for
  // length 1' after <point x='1.5'; on [[2.5, 3.5], []], 'Index 0 out of bounds for length 0' after the first point and <point
  const { Polyline } = page;
  let { out, writer } = newWriter();
  assert.throws(() => new HomeXMLExporter().writePolyline(writer, new Polyline('polyline-1', pageArray(page, [[1.5], [2.5, 3.5]]))),
    shortPoint(1, 1));
  assert.equal(out.toString().slice(HEADER.length), "<polyline id='polyline-1' color='FF000000'>\n  <point x='1.5'");
  ({ out, writer } = newWriter());
  assert.throws(() => new HomeXMLExporter().writePolyline(writer, new Polyline('polyline-1', pageArray(page, [[2.5, 3.5], []]))),
    shortPoint(0, 0));
  assert.equal(out.toString().slice(HEADER.length),
    "<polyline id='polyline-1' color='FF000000'>\n  <point x='2.5' y='3.5'/>\n  <point");
});

test('HomeXMLExporter writes the properties of an object with a null name as Java does: its sort throws NullPointerException (HXE:859-868) (defect 226)', () => {
  // HXE:860-861: Collections.sort of the names; the core lists a null name first, as Java's HashMap does (HomeObject.getPropertyNames,
  // defect 32), and ComparableTimSort first compares a[1] with a[0], String.compareTo(null). Printed by OpenJDK 21 for a label whose
  // properties are named null and "b" (getPropertyNames [null, b]), then null, "a" and "b": NullPointerException 'Cannot read field
  // "value" because "anotherString" is null', nothing written after the label's attributes. With the null name alone, the sort compares
  // nothing and HXE:877 writes the name null: XMLWriter's NullPointerException 'Cannot invoke "String.replace(java.lang.CharSequence,
  // java.lang.CharSequence)" because "s" is null' after <property
  const named = (...names) => {
    const label = new Label('label-1', 't', 1.5, 2.5);
    for (const name of names) {
      label.setProperty(name, 'v');
    }
    return label;
  };
  for (const names of [['b', null], ['b', 'a', null]]) {
    const { out, writer } = newWriter();
    assert.throws(() => new HomeXMLExporter().writeLabel(writer, named(...names)),
      (e) => e instanceof PageTypeError && e.message === 'Cannot read field "value" because "anotherString" is null');
    assert.equal(out.toString().slice(HEADER.length), "<label id='label-1' x='1.5' y='2.5'");
  }
  const { out, writer } = newWriter();
  assert.throws(() => new HomeXMLExporter().writeLabel(writer, named(null)), (e) => e instanceof PageTypeError
    && e.message === 'Cannot invoke "String.replace(java.lang.CharSequence, java.lang.CharSequence)" because "s" is null');
  assert.equal(out.toString().slice(HEADER.length), "<label id='label-1' x='1.5' y='2.5'>\n  <property");
});

test('HomeXMLExporter.writeChildren writes the properties of a home with a null name as Java does: its sort throws NullPointerException (HXE:133-137) (defect 227)', () => {
  // HXE:133-134: Collections.sort of the home's names, listed with the null name first (Home.getPropertyNames, defect 199). Printed by
  // OpenJDK 21: properties null and "b", NullPointerException 'Cannot read field "value" because "anotherString" is null', nothing
  // written in the home element; the null name alone: 'Cannot invoke "String.replace(java.lang.CharSequence, java.lang.CharSequence)"
  // because "s" is null' after <property
  const home = new Home(250.5);
  home.setProperty('b', '2');
  home.setProperty(null, 'v');
  let { out, writer } = newWriter();
  writer.writeStartElement('home');
  assert.throws(() => new HomeXMLExporter().writeChildren(writer, home),
    (e) => e instanceof PageTypeError && e.message === 'Cannot read field "value" because "anotherString" is null');
  assert.equal(out.toString().slice(HEADER.length), '<home');
  const alone = new Home(250.5);
  alone.setProperty(null, 'v');
  ({ out, writer } = newWriter());
  writer.writeStartElement('home');
  assert.throws(() => new HomeXMLExporter().writeChildren(writer, alone), (e) => e instanceof PageTypeError
    && e.message === 'Cannot invoke "String.replace(java.lang.CharSequence, java.lang.CharSequence)" because "s" is null');
  assert.equal(out.toString().slice(HEADER.length), '<home>\n  <property');
});

test('HomeXMLExporter.writePolyline of a CUSTOMIZED style without a pattern throws Java\'s NullPointerException message (HXE:692, printed by OpenJDK 21)', () => {
  // DashProbe: the for-each of HXE:692 reads the length of a null array, held in a local javac does not name (compiled with -g):
  // 'Cannot read the array length because "<local4>" is null', after <polyline id='polyline-1' dashStyle='CUSTOMIZED'
  const { Polyline } = page;
  const withoutPattern = new Polyline('polyline-1', pageArray(page, [[0.5, 0.5], [1.5, 1.5]]));
  withoutPattern.setDashStyle(Polyline.DashStyle.CUSTOMIZED);
  const { out, writer } = newWriter();
  assert.throws(() => new HomeXMLExporter().writePolyline(writer, withoutPattern),
    (e) => e instanceof PageTypeError && e.message === 'Cannot read the array length because "<local4>" is null');
  assert.equal(out.toString().slice(HEADER.length), "<polyline id='polyline-1' dashStyle='CUSTOMIZED'");
});

test('the exporters throw Java\'s NullPointerException for an enum value the model holds null, after what Java writes (HXE:194, 198, 263, 319, 687-689, 700-701, 800, printed by OpenJDK 21)', () => {
  // Each writes getX().name() of an enum value the model may hold null (each setter of a null stores it, then throws its own
  // NullPointerException, as Java's does). Printed by OpenJDK 21 (HomeXMLExporter of bb90e71 compiled with -g, each object made the same
  // way, its setter's exception caught): the message, then what was written before it.
  const { Camera, HomeEnvironment, HomePrint, Polyline, TextStyle } = page;
  const model = 'com.eteks.sweethome3d.model.';
  const message = (enumClass, getter) => `Cannot invoke "${model}${enumClass}.name()" because the return value of "${model}${getter}()" is null`;
  const environment = "<environment groundColor='00A8A8A8' skyColor='00CCE4FC' lightColor='00D0D0D0' ceillingLightColor='00D0D0D0'";
  const polyline = (setter) => {
    const line = new Polyline('polyline-1', pageArray(page, [[0.5, 0.5], [1.5, 1.5]]));
    assert.throws(() => line[setter](null), PageTypeError);
    return line;
  };
  const cases = [
    [(exporter, writer) => {
      const camera = new Camera('camera-1', 1, 2, 3, 0.5, 0.25, 1);
      assert.throws(() => camera.setLens(null), PageTypeError);
      exporter.writeCamera(writer, camera, 'storedCamera');
    }, message('Camera$Lens', 'Camera.getLens'), "<camera attribute='storedCamera' id='camera-1'"],
    [(exporter, writer) => {
      const homeEnvironment = new HomeEnvironment();
      homeEnvironment.setDrawingMode(null);
      exporter.writeEnvironment(writer, homeEnvironment);
    }, message('HomeEnvironment$DrawingMode', 'HomeEnvironment.getDrawingMode'), environment],
    [(exporter, writer) => {
      const homeEnvironment = new HomeEnvironment();
      assert.throws(() => homeEnvironment.setPhotoAspectRatio(null), PageTypeError);
      exporter.writeEnvironment(writer, homeEnvironment);
    }, message('AspectRatio', 'HomeEnvironment.getPhotoAspectRatio'), environment + " photoWidth='400' photoHeight='300'"],
    [(exporter, writer) => exporter.writePrint(writer, new HomePrint(null, 21, 29.7, 1, 1, 1, 1, true, true, null, true, null, null, null)),
      message('HomePrint$PaperOrientation', 'HomePrint.getPaperOrientation'), "<print paperWidth='21.0' paperHeight='29.7' "
        + "paperTopMargin='1.0' paperLeftMargin='1.0' paperBottomMargin='1.0' paperRightMargin='1.0'"],
    [(exporter, writer) => exporter.writePolyline(writer, polyline('setCapStyle')), message('Polyline$CapStyle', 'Polyline.getCapStyle'),
      "<polyline id='polyline-1'"],
    [(exporter, writer) => exporter.writePolyline(writer, polyline('setJoinStyle')), message('Polyline$JoinStyle', 'Polyline.getJoinStyle'),
      "<polyline id='polyline-1'"],
    [(exporter, writer) => exporter.writePolyline(writer, polyline('setDashStyle')), message('Polyline$DashStyle', 'Polyline.getDashStyle'),
      "<polyline id='polyline-1'"],
    [(exporter, writer) => exporter.writePolyline(writer, polyline('setStartArrowStyle')),
      message('Polyline$ArrowStyle', 'Polyline.getStartArrowStyle'), "<polyline id='polyline-1'"],
    [(exporter, writer) => exporter.writePolyline(writer, polyline('setEndArrowStyle')),
      message('Polyline$ArrowStyle', 'Polyline.getEndArrowStyle'), "<polyline id='polyline-1'"],
    [(exporter, writer) => exporter.writeTextStyle(writer, new TextStyle('Sans', 12.5, false, false, null), 'nameStyle'),
      message('TextStyle$Alignment', 'TextStyle.getAlignment'), "<textStyle attribute='nameStyle' fontName='Sans' fontSize='12.5'"],
  ];
  for (const [write, javaMessage, written] of cases) {
    const { out, writer } = newWriter();
    assert.throws(() => write(new HomeXMLExporter(), writer), (e) => e instanceof PageTypeError && e.message === javaMessage, javaMessage);
    assert.equal(out.toString().slice(HEADER.length), written);
  }
});

test('HomeXMLExporter.writePolyline throws StringIndexOutOfBoundsException for an empty custom dash pattern (HXE:690-698) (defect 228)', () => {
  // Polyline.setDashPattern(new float [0]) makes the style CUSTOMIZED with an empty pattern (Polyline.java:416-434); HXE:696
  // dashPattern.setLength(dashPattern.length() - 1) is setLength(-1). Printed by OpenJDK 21: StringIndexOutOfBoundsException 'String
  // index out of range: -1' after dashStyle='CUSTOMIZED'. A CUSTOMIZED style without a pattern: HXE:692's for-each reads the length of
  // null, NullPointerException at the same point
  const { Polyline, IndexOutOfBoundsException } = page;
  const polyline = new Polyline('polyline-1', pageArray(page, [[0.5, 0.5], [1.5, 1.5]]));
  polyline.setDashPattern(pageArray(page, []));
  let { out, writer } = newWriter();
  assert.throws(() => new HomeXMLExporter().writePolyline(writer, polyline), (e) => e instanceof IndexOutOfBoundsException
    && e.message === 'String index out of range: -1'
    && JSON.stringify(Array.from(e.__classes)) === JSON.stringify(['java.lang.Throwable', 'java.lang.StringIndexOutOfBoundsException',
      'java.lang.IndexOutOfBoundsException', 'java.lang.Object', 'java.lang.RuntimeException', 'java.lang.Exception']));
  assert.equal(out.toString().slice(HEADER.length), "<polyline id='polyline-1' dashStyle='CUSTOMIZED'");
  const withoutPattern = new Polyline('polyline-1', pageArray(page, [[0.5, 0.5], [1.5, 1.5]]));
  withoutPattern.setDashStyle(Polyline.DashStyle.CUSTOMIZED);
  ({ out, writer } = newWriter());
  assert.throws(() => new HomeXMLExporter().writePolyline(writer, withoutPattern), PageTypeError);
  assert.equal(out.toString().slice(HEADER.length), "<polyline id='polyline-1' dashStyle='CUSTOMIZED'");
});
