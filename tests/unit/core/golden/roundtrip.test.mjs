// The golden round trip of the .sh3x format (docs/TESTING.md, "The golden round trip"): an equivalence oracle, generated from
// the tree at the start of Step 1d (bin/lib/golden.mjs), not Java expected values. For each home of homes.mjs and for the e2e
// fixture, the XML HomeXMLExporter writes must equal golden/<name>.xml byte for byte; that golden file read back with
// HomeXMLHandler and written again must equal golden/<name>.reread.xml where one is committed (only where the re-export differs:
// read-differences, explained in homes.mjs), else golden/<name>.xml itself.
//
// ELEMENTS lists every element HomeXMLExporter.java writes at bb90e71 (`git show
// bb90e71:sh3d/src/com/eteks/sweethome3d/io/HomeXMLExporter.java`, cited HXE:<line>) with the attributes it writes, and ROLES the
// values of their `attribute` attribute: a test checks that the golden files hold each of them, so that the homes keep covering
// the whole format. A tag made by ObjectXMLExporter.getTag is the class name without "Home", first letter in lower case
// (ObjectXMLExporter.java:47-54 at bb90e71).
//
// Browser stub: 'crypto' (tests/unit/support/browser-stubs.mjs), through loadGoldenPage(): the ids the model makes itself come
// from a seeded sequence.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { FIXTURE, GOLDEN_DIR, exportHomeXml, goldenCases, loadGoldenPage, readHomeXml } from './homes.mjs';

const ROOT = path.resolve(GOLDEN_DIR, '..', '..', '..', '..');
const FIXTURE_SH3X = path.join(ROOT, 'tests', 'e2e', 'fixtures', 'home-bb90e71', 'Casa Fixture ñ.sh3x');

// The piece attributes every kind of piece may write (HXE:382-452), then the ones of a kind
const PIECE = ['id', 'level', 'catalogId', 'name', 'creator', 'model', 'icon', 'planIcon', 'x', 'y', 'elevation', 'angle', 'pitch',
  'roll', 'width', 'widthInPlan', 'depth', 'depthInPlan', 'height', 'heightInPlan', 'modelFlags', 'modelMirrored', 'visible', 'color',
  'shininess', 'modelRotation', 'modelCenteredAtOrigin', 'modelSize', 'description', 'information', 'license', 'movable',
  'staircaseCutOutShape', 'dropOnTopElevation', 'nameVisible', 'nameAngle', 'nameXOffset', 'nameYOffset'];

const ELEMENTS = [
  // HXE:106 (ObjectXMLExporter.writeElement of the home), attributes HXE:113-125
  { name: 'home', hxe: 106, attributes: ['version', 'name', 'camera', 'selectedLevel', 'wallHeight', 'basePlanLocked',
    'furnitureSortedProperty', 'furnitureDescendingSorted'] },
  { name: 'property', hxe: 876, attributes: ['name', 'value', 'type'] }, // HXE:873-886 (type: a content property, HXE:881-883)
  { name: 'furnitureVisibleProperty', hxe: 140, attributes: ['name'] }, // HXE:139-143
  { name: 'environment', hxe: 218, attributes: ['groundColor', 'backgroundImageVisibleOnGround3D', 'skyColor', 'lightColor', // HXE:182-219
    'wallsAlpha', 'allLevelsVisible', 'observerCameraElevationAdjusted', 'ceillingLightColor', 'drawingMode', 'subpartSizeUnderLight',
    'photoWidth', 'photoHeight', 'photoAspectRatio', 'photoQuality', 'videoWidth', 'videoAspectRatio', 'videoQuality', 'videoSpeed',
    'videoFrameRate'] },
  { name: 'backgroundImage', hxe: 239, attributes: ['image', 'scaleDistance', 'scaleDistanceXStart', 'scaleDistanceYStart', // HXE:224-241
    'scaleDistanceXEnd', 'scaleDistanceYEnd', 'xOrigin', 'yOrigin', 'visible'] },
  { name: 'print', hxe: 277, attributes: ['headerFormat', 'footerFormat', 'furniturePrinted', 'planPrinted', 'view3DPrinted', // HXE:246-279
    'planScale', 'paperWidth', 'paperHeight', 'paperTopMargin', 'paperLeftMargin', 'paperBottomMargin', 'paperRightMargin',
    'paperOrientation'] },
  { name: 'printedLevel', hxe: 271, attributes: ['level'] }, // HXE:268-276
  { name: 'compass', hxe: 302, attributes: ['x', 'y', 'diameter', 'northDirection', 'longitude', 'latitude', 'timeZone', 'visible'] }, // HXE:284-303
  // HXE:308-339: an ObserverCamera is written as observerCamera, any other Camera as camera; id except for the home's own two
  // cameras (HXE:314-317), fixedSize for an observer camera only (HXE:327-329)
  { name: 'observerCamera', hxe: 337, attributes: ['attribute', 'id', 'name', 'lens', 'x', 'y', 'z', 'yaw', 'pitch', 'fieldOfView',
    'time', 'fixedSize', 'renderer'] },
  { name: 'camera', hxe: 337, attributes: ['attribute', 'id', 'name', 'lens', 'x', 'y', 'z', 'yaw', 'pitch', 'fieldOfView', 'time',
    'renderer'] },
  { name: 'level', hxe: 363, attributes: ['id', 'name', 'elevation', 'floorThickness', 'height', 'elevationIndex', 'visible', 'viewable'] }, // HXE:344-364
  // HXE:369-370 and PieceOfFurnitureExporter (HXE:376-550): the tag is the class's
  { name: 'pieceOfFurniture', hxe: 370, attributes: [...PIECE, 'doorOrWindow', 'horizontallyRotatable', 'resizable', 'deformable',
    'texturable', 'price', 'valueAddedTaxPercentage', 'currency'] }, // HXE:423-431, 443-445
  { name: 'doorOrWindow', hxe: 370, attributes: ['id', 'resizable', 'deformable', 'texturable', 'wallThickness', 'wallDistance', // HXE:453-464
    'wallWidth', 'wallLeft', 'wallHeight', 'wallTop', 'cutOutShape', 'wallCutOutOnBothSides', 'widthDepthDeformable', 'boundToWall'] },
  { name: 'light', hxe: 370, attributes: ['id', 'power'] }, // HXE:465-466
  { name: 'shelfUnit', hxe: 370, attributes: ['id'] },
  { name: 'furnitureGroup', hxe: 370, attributes: ['id', 'name', 'price'] }, // HXE:432-441
  { name: 'lightSource', hxe: 479, attributes: ['x', 'y', 'z', 'color', 'diameter'] }, // HXE:478-486
  { name: 'lightSourceMaterial', hxe: 488, attributes: ['name'] }, // HXE:487-491
  { name: 'sash', hxe: 494, attributes: ['xAxis', 'yAxis', 'width', 'startAngle', 'endAngle'] }, // HXE:493-501
  // HXE:504-524: the shelf elevations, then the shelf boxes
  { name: 'shelf', hxe: 507, attributes: ['elevation', 'xLower', 'yLower', 'zLower', 'xUpper', 'yUpper', 'zUpper'] },
  { name: 'transformation', hxe: 538, attributes: ['name', 'matrix'] }, // HXE:536-548
  { name: 'material', hxe: 572, attributes: ['name', 'key', 'color', 'shininess'] }, // HXE:555-574
  { name: 'wall', hxe: 627, attributes: ['id', 'level', 'wallAtStart', 'wallAtEnd', 'xStart', 'yStart', 'xEnd', 'yEnd', 'height', // HXE:579-628
    'heightAtEnd', 'thickness', 'arcExtent', 'pattern', 'topColor', 'leftSideColor', 'leftSideShininess', 'rightSideColor',
    'rightSideShininess'] },
  { name: 'room', hxe: 672, attributes: ['id', 'level', 'name', 'nameAngle', 'nameXOffset', 'nameYOffset', 'areaVisible', 'areaAngle', // HXE:633-673
    'areaXOffset', 'areaYOffset', 'floorVisible', 'floorColor', 'floorShininess', 'ceilingVisible', 'ceilingColor', 'ceilingShininess',
    'ceilingFlat'] },
  { name: 'point', hxe: 666, attributes: ['x', 'y'] }, // HXE:665-670 (room), 712-717 (polyline)
  { name: 'polyline', hxe: 719, attributes: ['id', 'level', 'thickness', 'capStyle', 'joinStyle', 'dashStyle', 'dashPattern', // HXE:678-720
    'dashOffset', 'startArrowStyle', 'endArrowStyle', 'elevation', 'color', 'closedPath'] },
  { name: 'dimensionLine', hxe: 751, attributes: ['id', 'level', 'xStart', 'yStart', 'elevationStart', 'xEnd', 'yEnd', 'elevationEnd', // HXE:725-752
    'offset', 'endMarkSize', 'pitch', 'color', 'visibleIn3D'] },
  { name: 'label', hxe: 783, attributes: ['id', 'level', 'x', 'y', 'angle', 'elevation', 'pitch', 'color', 'outlineColor'] }, // HXE:757-784
  { name: 'text', hxe: 779, attributes: [] }, // HXE:778-781
  { name: 'textStyle', hxe: 802, attributes: ['attribute', 'fontName', 'fontSize', 'bold', 'italic', 'alignment'] }, // HXE:789-804
  { name: 'baseboard', hxe: 825, attributes: ['attribute', 'thickness', 'height', 'color'] }, // HXE:809-827
  { name: 'texture', hxe: 852, attributes: ['attribute', 'name', 'creator', 'catalogId', 'width', 'height', 'xOffset', 'yOffset', // HXE:832-854
    'angle', 'scale', 'fittingArea', 'leftToRightOriented', 'image'] },
];

// The values of the `attribute` attribute: the role of a camera, text style, texture or baseboard in its parent
const ROLES = [
  { element: 'observerCamera', value: 'observerCamera' }, // HXE:149
  { element: 'camera', value: 'topCamera' }, // HXE:150
  { element: 'camera', value: 'storedCamera' }, // HXE:151-153
  { element: 'observerCamera', value: 'storedCamera' }, // HXE:151-153 (a stored ObserverCamera)
  { element: 'camera', value: 'cameraPath' }, // HXE:210-214
  { element: 'texture', value: 'groundTexture' }, // HXE:215
  { element: 'texture', value: 'skyTexture' }, // HXE:216
  { element: 'texture', value: 'leftSideTexture' }, // HXE:622
  { element: 'texture', value: 'rightSideTexture' }, // HXE:623
  { element: 'baseboard', value: 'leftSideBaseboard' }, // HXE:624
  { element: 'baseboard', value: 'rightSideBaseboard' }, // HXE:625
  { element: 'textStyle', value: 'nameStyle' }, // HXE:529 (piece), 661 (room)
  { element: 'textStyle', value: 'areaStyle' }, // HXE:662
  { element: 'texture', value: 'floorTexture' }, // HXE:663
  { element: 'texture', value: 'ceilingTexture' }, // HXE:664
  { element: 'textStyle', value: 'lengthStyle' }, // HXE:749
];

const page = loadGoldenPage();
const cases = goldenCases(page); // first, in the fresh page: the seeded ids are the ones of bin/lib/golden.mjs

const goldenFile = (name) => path.join(GOLDEN_DIR, `${name}.xml`);
const rereadFile = (name) => path.join(GOLDEN_DIR, `${name}.reread.xml`);

/** Asserts that the text, encoded in UTF-8, is the file's bytes (the string comparison first, for a readable diff). */
function assertSameBytes(text, file) {
  assert.ok(fs.existsSync(file), `${path.relative(ROOT, file)} is missing: write the golden files with npm run golden:write`);
  const bytes = fs.readFileSync(file);
  assert.equal(text, bytes.toString('utf8'), `${path.relative(ROOT, file)} differs`);
  assert.equal(Buffer.compare(Buffer.from(text, 'utf8'), bytes), 0, `${path.relative(ROOT, file)} differs in its bytes`);
}

for (const { name, xml } of cases) {
  test(`golden ${name}: the exported XML is golden/${name}.xml byte for byte`, () => {
    assertSameBytes(xml, goldenFile(name));
  });

  test(`golden ${name}: golden/${name}.xml read back and exported again is its reread file, or itself`, () => {
    const golden = fs.readFileSync(goldenFile(name), 'utf8');
    const again = exportHomeXml(page, readHomeXml(page, golden));
    if (fs.existsSync(rereadFile(name))) {
      assertSameBytes(again, rereadFile(name));
      // A reread file is committed only where the re-export differs
      assert.notEqual(again, golden, `golden/${name}.reread.xml equals golden/${name}.xml: delete it`);
    } else {
      assertSameBytes(again, goldenFile(name));
    }
  });
}

test('golden: the folder holds only the golden files of the cases, their reread files, their pre-floats copies and the fixture source', () => {
  const expected = new Set([FIXTURE.source]);
  for (const { name } of cases) {
    expected.add(`${name}.xml`);
    expected.add(`${name}.pre-floats.xml`);
    if (fs.existsSync(rereadFile(name))) {
      expected.add(`${name}.reread.xml`);
    }
  }
  expected.add('read-differences.reread.pre-floats.xml');
  const found = fs.readdirSync(GOLDEN_DIR).filter((file) => file.endsWith('.xml'));
  assert.deepEqual(found.sort(), [...expected].sort());
});

test('golden: casa-fixture.home.xml is the Home.xml entry of the e2e fixture, read as HomeRecorder.js reads it', () => {
  // HomeRecorder.js parseHomeXMLEntry: ZipArchive.read(...).entry('Home.xml').text() with the page's zip library
  const zip = page.ZipArchive.read(vm.runInContext('Uint8Array', page).from(fs.readFileSync(FIXTURE_SH3X)));
  assert.equal(zip.entry('Home.xml').text(), fs.readFileSync(path.join(GOLDEN_DIR, FIXTURE.source), 'utf8'));
});

// The golden files as they stood before the io wave's Task 5 (ruling P5-C), kept as golden/<name>.pre-floats.xml: the core then held
// doubles and wrote them as JavaScript prints a number (yaw='3.141592653589793', width='60'). Read back now, each gives the model Java's
// float of its old value, Float.parseFloat's (defects 253-257), which the exporter writes as Float.toString (defects 251, 252):
// written again, every attribute is the old text or, number for number (a matrix, a rotation and a dash pattern hold several), a text
// of the same float. Java's Float.parseFloat and Math.fround of the double agree on every number of these files (printed by OpenJDK 21:
// no old text there lies near the midpoint of two floats). A group's location and size are not read but computed from its pieces
// (HomeFurnitureGroup.java:156-258, as Java's reader does), in floats since defect 268: furniture.xml's group gives Java's values,
// printed by OpenJDK 21 (its two pieces and new HomeFurnitureGroup(..., 0.5f, true, "Dining") built in Java), where the old text held
// the core's doubles.
const JAVA_GROUPS = new Map([['furnitureGroup-dining',
  { x: '304.84366', y: '252.549', angle: '0.5', width: '144.34247', depth: '146.53642', height: '90.5' }]]);
/** The elements of an XML text in order: [name, [[attribute, value], ...]]. */
const xmlElements = (text) => Array.from(text.matchAll(/<([A-Za-z]\w*)((?:\s+\w+='[^']*')*)\s*\/?>/g),
  (m) => [m[1], Array.from(m[2].matchAll(/(\w+)='([^']*)'/g), (a) => [a[1], a[2]])]);
const preFloatsFile = (name) => path.join(GOLDEN_DIR, `${name}.pre-floats.xml`);

for (const { name } of cases) {
  test(`golden ${name}: golden/${name}.pre-floats.xml read back holds Java's float of every old value (ruling P5-C)`, () => {
    const old = fs.readFileSync(preFloatsFile(name), 'utf8');
    // what the old file gave written back, its reread copy where the reader does not give back what is written (read-differences)
    const oldAgain = fs.existsSync(path.join(GOLDEN_DIR, `${name}.reread.pre-floats.xml`))
      ? fs.readFileSync(path.join(GOLDEN_DIR, `${name}.reread.pre-floats.xml`), 'utf8') : old;
    const now = xmlElements(exportHomeXml(page, readHomeXml(page, old)));
    const before = xmlElements(oldAgain);
    assert.deepEqual(now.map(([element, attributes]) => [element, attributes.map(([attribute]) => attribute)]),
      before.map(([element, attributes]) => [element, attributes.map(([attribute]) => attribute)]));
    const differences = [];
    now.forEach(([element, attributes], i) => attributes.forEach(([attribute, value], j) => {
      const group = element === 'furnitureGroup' ? JAVA_GROUPS.get(new Map(attributes).get('id')) : undefined;
      const oldValue = group !== undefined && attribute in group ? group[attribute] : before[i][1][j][1];
      const numbers = value.split(' ');
      const oldNumbers = oldValue.split(' ');
      const sameFloats = numbers.length === oldNumbers.length && numbers.every((number, k) => /^-?(\d+\.?\d*(E-?\d+)?|NaN|Infinity)$/.test(number)
        && Object.is(Math.fround(Number(number)), Math.fround(Number(oldNumbers[k]))));
      if (value !== oldValue && !sameFloats) {
        differences.push(`<${element} ${attribute}='${oldValue}'> written '${value}'`);
      }
    }));
    assert.deepEqual(differences, []);
  });
}

/** Each element of the golden files: { file, name, attributes: Map<name, value> }. */
function goldenElements() {
  const elements = [];
  for (const { name } of cases) {
    for (const file of [goldenFile(name), rereadFile(name)].filter((f) => fs.existsSync(f))) {
      for (const match of fs.readFileSync(file, 'utf8').matchAll(/<([A-Za-z]\w*)((?:\s+\w+='[^']*')*)\s*\/?>/g)) {
        const attributes = new Map(Array.from(match[2].matchAll(/(\w+)='([^']*)'/g), (a) => [a[1], a[2]]));
        elements.push({ file: path.basename(file), name: match[1], attributes });
      }
    }
  }
  return elements;
}

test('golden: the golden files hold every element HomeXMLExporter writes, with each of its attributes (HXE, ELEMENTS)', () => {
  const elements = goldenElements();
  const missing = [];
  for (const { name, hxe, attributes } of ELEMENTS) {
    const written = elements.filter((element) => element.name === name);
    if (written.length === 0) {
      missing.push(`<${name}> (HXE:${hxe})`);
    }
    for (const attribute of attributes) {
      if (!written.some((element) => element.attributes.has(attribute))) {
        missing.push(`<${name} ${attribute}> (HXE:${hxe})`);
      }
    }
  }
  assert.deepEqual(missing, []);
  // And nothing else: an element of the golden files that ELEMENTS does not list is a format change to cite
  const known = new Set(ELEMENTS.map((element) => element.name));
  assert.deepEqual([...new Set(elements.map((element) => element.name))].filter((name) => !known.has(name)), []);
});

test('golden: the golden files hold every role of a camera, text style, texture and baseboard (HXE, ROLES)', () => {
  const elements = goldenElements();
  const missing = ROLES.filter(({ element, value }) =>
    !elements.some((written) => written.name === element && written.attributes.get('attribute') === value));
  assert.deepEqual(missing, []);
});
