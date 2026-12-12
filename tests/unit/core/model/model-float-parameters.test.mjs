// The sweep of the model for Java float parameters (docs/REFACTOR.md item 42, audit pass Task 2, ruling AP-B). Java's `float`, `Float`,
// `float[]` and `float[][]` parameters hold floats: a double that is not a float is its float, at entry (item 23's idiom, ruling T6-4;
// arrays: V1-T7-1). This file is the record of the sweep and drives it.
//
// The table below lists every public and protected constructor and method of the model classes whose Java parameter list holds one of
// those four types (the 265 members of `tests/unit/core/java-signatures.json` whose id names `float` or `java.lang.Float`; the Java is
// `git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/<Class>.java`), each as `Class:<Java line of its declaration>`. The first test
// checks that the table and the inventory name the same members: a member added to the inventory (or a line that moved) fails it.
// Each entry then drives the TypeScript with doubles that are not floats and compares with what Java holds after the call, a
// parameter's float:
//   - a constructor: the getter of each float equals Math.fround of the double given;
//   - a setter: the getter holds the float, the listeners hear one change with the float, and the same double and the float's twin
//     then fire nothing (Java compares the float it holds with the float given);
//   - a method that moves or tests with its float parameters (move, addPoint, setPoint, scale, the hit tests): the result and the state
//     equal those of the same call with the float of each argument (the parameter is converted at the call, so that is Java's call).
// The Java lines of the entries are cited in the table, and the line of a member whose float rounding another file already pins by name
// is cited as `already: <file> "<test name>"` (the first test checks that the test exists).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadCore, pageArray, pageObject, plain } from '../../support/core.mjs';

const page = loadCore();
const {
  Camera, ObserverCamera, Compass, DimensionLine, Label, Level, Polyline, Room, Wall, Sash, TextStyle, Baseboard, BoxBounds, BackgroundImage,
  HomeEnvironment, HomeFurnitureGroup, HomePieceOfFurniture, HomeDoorOrWindow, HomeLight, HomeMaterial, HomePrint, HomeTexture,
  HomeShelfUnit, LightSource, CatalogTexture, CatalogPieceOfFurniture, CatalogDoorOrWindow, CatalogLight, URLContent, Home,
  Transformation
} = page;
const { BigDecimal } = page.java.math;
const f = Math.fround;

// Doubles that are not floats (checked below), in a range every setter accepts
const V = [0.3, 94.4, 1 / 3, 12.3000001, 7.7, 1e-7, 123.456, 2.2, 0.7, 45.6, 7.1, 3.3, 5.9, 8.8];
const icon = new URLContent('test://icon.png');
const modelContent = new URLContent('test://model.obj');
const image = new URLContent('test://image.png');

/** A catalog piece (the 31-argument constructor of CPF:612) that is resizable, deformable, texturable and rotatable. */
const catalogPiece = () => new CatalogPieceOfFurniture('chair-1', 'Chair', 'A chair', 'info', 'CC-BY', pageArray(page, ['chair']),
  1234567890123, 4.5, icon, null, modelContent, 45, 50, 90, 2, 0.5, true, null, null, 0, 4096, 'eTeks', true, true, true, true,
  new BigDecimal('99.9'), new BigDecimal('0.21'), 'EUR', pageObject(page, { a: '1' }), pageObject(page, {}));
const catalogDoor = () => new CatalogDoorOrWindow('d1', 'Door', 'd', 'i', 'l', pageArray(page, []), 1, 4.5, icon, null, modelContent, 45, 50, 90, 2, 0.5, true,
  'cutout', 0.5, 0.1, true, false, [new Sash(0.5, 0.5, 20, 0, 1)], null, 0, 4096, 'eTeks', true, true, true, true, new BigDecimal('1'), new BigDecimal('0.21'), 'EUR',
  pageObject(page, {}), pageObject(page, {}));
const piece = () => new HomePieceOfFurniture(catalogPiece());
const group = () => new HomeFurnitureGroup(pageArray(page, [new HomePieceOfFurniture(catalogPiece()), new HomePieceOfFurniture(catalogPiece())]), 'g');
const light = () => new HomeLight(new CatalogLight('l1', 'Light', 'd', 'i', 'l', pageArray(page, []), 1, 4.5, icon, null, modelContent, 45, 50, 90, 2, 0.5,
  true, pageArray(page, [new LightSource(1, 1, 1, 0xFFFFFF)]), null, null, null, 0, 4096, 'eTeks', true, true, true, true, new BigDecimal('1'), new BigDecimal('0.21'), 'EUR',
  pageObject(page, {}), pageObject(page, {})));

/** The events a listener added to <code>object</code> hears, as [name, new value]. */
function events(object) {
  const heard = [];
  object.addPropertyChangeListener((event) => heard.push([event.getPropertyName(), event.getNewValue()]));
  return heard;
}

/** A constructor entry: <code>build(v)</code> takes the doubles <code>v</code>; <code>getters[i]</code> reads the float of <code>v[i]</code> (null: not a float). */
function ctor(cls, lines, build, getters) {
  return { cls, lines, run() {
    const object = build(V);
    getters.forEach((getter, index) => {
      if (getter !== null) {
        const read = object[getter]();
        assert.equal(read, f(V[index]), `${cls}:${lines.join(',')} ${getter}`);
      }
    });
  } };
}

/** The setters of a class: [line, setter, getter, value, make (optional)]. */
function setters(cls, make, rows) {
  return rows.map(([line, setter, getter, value = V[3]]) => ({ cls, lines: [line], run() {
    const object = make();
    const heard = events(object);
    object[setter](value);
    assert.equal(object[getter](), f(value), `${cls}.${setter}`);
    assert.equal(heard.length >= 1, true, `${cls}.${setter} fires`);
    const count = heard.length;
    object[setter](value); // the double rounds to the float held: no change
    object[setter](f(value)); // the float's twin
    assert.equal(heard.length, count, `${cls}.${setter} twin`);
  } }));
}

/** A method entry: the call with doubles and with their floats leave the same result and the same state. */
function twin(cls, lines, make, call, observe, argumentLists = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((from) => V.slice(from, from + 4))) {
  return { cls, lines, run() {
    for (const args of argumentLists) {
      const a = make();
      const resultA = call(a, args);
      const b = make();
      const resultB = call(b, args.map(f));
      assert.deepEqual([resultA, observe(a)], [resultB, observe(b)], `${cls}:${lines.join(',')} ${args}`);
    }
  } };
}

const wall = () => new Wall(0, 0, 100, 0, 7.5);
const room = () => new Room([[0, 0], [100, 0], [100, 100], [0, 100]]);
const polyline = () => new Polyline([[0, 0], [100, 0], [100, 100]]);
const label = () => new Label('t', 10, 20);
const dimension = () => new DimensionLine(0, 0, 100, 0, 20);
const compass = () => new Compass(50, 50, 100);
const camera = () => new Camera(10, 20, 30, 1, 0.5, 1.2);
const observer = () => new ObserverCamera(10, 20, 30, 1, 0.5, 1.2);

/** Rectangles of doubles that are not floats: the corner (a, b) and the opposite one 100 to the right and below. */
const RECTANGLES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((from) => [V[from], V[from + 1], V[from + 2] + 100, V[from + 3] + 100]);

// Where a double and its float differ after the sum (found by search): the ends of this shape and these moves, x + dx rounded once against x + (float)dx
const WITNESS_MOVES = [[-2.0385895538127032, -3.5255813513199694], [4.731109735260988, 4.304168731758388]];
/** The hit tests and the move of a selectable: every observable result of the call; <code>moved</code> reads what move changes. */
const hitTests = (cls, make, lines, extra = [], moved = (o) => [o.getX(), o.getY()], makeMoved = make, moves = undefined) => [
  twin(cls, [lines.intersects], make, (o, [a, b, c, d]) => o.intersectsRectangle(a, b, c, d), () => null, RECTANGLES),
  twin(cls, [lines.contains], make, (o, [a, b, c]) => o.containsPoint(a * 8, b, c), () => null),
  twin(cls, [lines.move], makeMoved, (o, [a, b]) => o.move(a, b), moved, moves),
  ...extra
];

const TABLE = [];
const add = (...entries) => TABLE.push(...entries.flat());

// ---- Camera, ObserverCamera ----
add(ctor('Camera', [65], (v) => new Camera(v[0], v[1], v[2], v[3], v[4], v[5]), ['getX', 'getY', 'getZ', 'getYaw', 'getPitch', 'getFieldOfView']),
  ctor('Camera', [73], (v) => new Camera('id', v[0], v[1], v[2], v[3], v[4], v[5]), ['getX', 'getY', 'getZ', 'getYaw', 'getPitch', 'getFieldOfView']),
  ctor('Camera', [81], (v) => new Camera(v[0], v[1], v[2], v[3], v[4], v[5], 1000, null), ['getX', 'getY', 'getZ', 'getYaw', 'getPitch', 'getFieldOfView']),
  ctor('Camera', [91], (v) => new Camera('id', v[0], v[1], v[2], v[3], v[4], v[5], 1000, null), ['getX', 'getY', 'getZ', 'getYaw', 'getPitch', 'getFieldOfView']),
  setters('Camera', camera, [[166, 'setYaw', 'getYaw'], [185, 'setPitch', 'getPitch'], [203, 'setFieldOfView', 'getFieldOfView'],
    [221, 'setX', 'getX'], [239, 'setY', 'getY'], [257, 'setZ', 'getZ']]),
  ctor('ObserverCamera', [54], (v) => new ObserverCamera(v[0], v[1], v[2], v[3], v[4], v[5]), ['getX', 'getY', 'getZ', 'getYaw', 'getPitch', 'getFieldOfView']),
  ctor('ObserverCamera', [62], (v) => new ObserverCamera('id', v[0], v[1], v[2], v[3], v[4], v[5]), ['getX', 'getY', 'getZ', 'getYaw', 'getPitch', 'getFieldOfView']),
  setters('ObserverCamera', observer, [[132, 'setYaw', 'getYaw'], [141, 'setX', 'getX'], [150, 'setY', 'getY'], [159, 'setZ', 'getZ']]),
  hitTests('ObserverCamera', observer, { intersects: 231, contains: 243, move: 298 }),
  twin('ObserverCamera', [107], observer, (o, [a]) => o.setPlanScale(a), (o) => o.getPlanScale()));

// ---- Compass ----
add(ctor('Compass', [71], (v) => new Compass(v[0], v[1], v[2]), ['getX', 'getY', 'getDiameter']),
  ctor('Compass', [82], (v) => new Compass('id', v[0], v[1], v[2]), ['getX', 'getY', 'getDiameter']),
  ctor('Compass.GeographicPoint', [1081], (v) => new Compass.GeographicPoint(v[0], v[1]), ['getLatitudeInDegrees', 'getLongitudeInDegrees']),
  setters('Compass', compass, [[103, 'setX', 'getX'], [123, 'setY', 'getY'], [143, 'setDiameter', 'getDiameter'], [181, 'setNorthDirection', 'getNorthDirection'],
    [201, 'setLatitude', 'getLatitude'], [221, 'setLongitude', 'getLongitude']]),
  hitTests('Compass', compass, { intersects: 284, contains: 296, move: 308 }));

// ---- DimensionLine ----
add(ctor('DimensionLine', [65], (v) => new DimensionLine(v[0], v[1], v[2], v[3], v[4]), ['getXStart', 'getYStart', 'getXEnd', 'getYEnd', 'getOffset']),
  ctor('DimensionLine', [74], (v) => new DimensionLine(v[0], v[1], v[2], v[3], v[4], v[5], v[6]),
    ['getXStart', 'getYStart', 'getElevationStart', 'getXEnd', 'getYEnd', 'getElevationEnd', 'getOffset']),
  ctor('DimensionLine', [84], (v) => new DimensionLine('id', v[0], v[1], v[2], v[3], v[4]), ['getXStart', 'getYStart', 'getXEnd', 'getYEnd', 'getOffset']),
  ctor('DimensionLine', [93], (v) => new DimensionLine('id', v[0], v[1], v[2], v[3], v[4], v[5], v[6]),
    ['getXStart', 'getYStart', 'getElevationStart', 'getXEnd', 'getYEnd', 'getElevationEnd', 'getOffset']),
  setters('DimensionLine', dimension, [[126, 'setXStart', 'getXStart'], [146, 'setYStart', 'getYStart'], [168, 'setElevationStart', 'getElevationStart'],
    [188, 'setXEnd', 'getXEnd'], [208, 'setYEnd', 'getYEnd'], [230, 'setElevationEnd', 'getElevationEnd'], [260, 'setOffset', 'getOffset'],
    [282, 'setPitch', 'getPitch', 0.7], [354, 'setEndMarkSize', 'getEndMarkSize']]),
  hitTests('DimensionLine', dimension, { intersects: 449, contains: 460, move: 642 }, [],
    (o) => [o.getXStart(), o.getYStart(), o.getXEnd(), o.getYEnd()], () => new DimensionLine(466.865234375, 191.37339782714844, 678.58251953125, 980.1629028320312, 20), WITNESS_MOVES),
  ...[[469, 'isMiddlePointAt'], [487, 'containsStartExtensionLinetAt'], [504, 'containsEndExtensionLineAt'], [521, 'isTopPointAt'],
    [540, 'isRightPointAt'], [561, 'isBottomPointAt'], [580, 'isLeftPointAt']].map(([line, name]) =>
    twin('DimensionLine', [line], dimension, (o, [a, b, c]) => o[name](a * 8, b, c), () => null)));

// ---- Label ----
add(ctor('Label', [54], (v) => new Label('t', v[0], v[1]), ['getX', 'getY']),
  ctor('Label', [62], (v) => new Label('id', 't', v[0], v[1]), ['getX', 'getY']),
  setters('Label', label, [[100, 'setX', 'getX'], [119, 'setY', 'getY'], [154, 'setElevation', 'getElevation'], [236, 'setAngle', 'getAngle', 1.1],
    [262, 'setPitch', 'getPitch', 0.7]]),
  hitTests('Label', label, { intersects: 330, contains: 341, move: 348 }));

// ---- Level ----
add(ctor('Level', [55], (v) => new Level('n', v[0], v[1], v[2]), ['getElevation', 'getFloorThickness', 'getHeight']),
  ctor('Level', [68], (v) => new Level('id', 'n', v[0], v[1], v[2]), ['getElevation', 'getFloorThickness', 'getHeight']),
  setters('Level', () => new Level('n', 1, 2, 3), [[121, 'setElevation', 'getElevation'], [140, 'setFloorThickness', 'getFloorThickness'], [159, 'setHeight', 'getHeight']]));

// ---- Polyline ----
const polylineArrays = [[V[0], V[1]], [V[2], V[3]], [V[4], V[5]]];
const polylinePoints = (o) => o.getPoints();
const polyFloats = () => polylineArrays.map((p) => p.map(f));
add({ cls: 'Polyline', lines: [95, 103], run() {
  for (const p of [new Polyline(polylineArrays), new Polyline('id', polylineArrays)]) {
    assert.deepEqual(p.getPoints(), polyFloats());
  }
} }, {
  cls: 'Polyline', lines: [110, 121, 133], run() {
    const { CapStyle, JoinStyle, DashStyle, ArrowStyle } = Polyline;
    const made = [
      new Polyline(polylineArrays, V[6], CapStyle.BUTT, JoinStyle.MITER, DashStyle.SOLID, ArrowStyle.NONE, ArrowStyle.NONE, false, 0),
      new Polyline(polylineArrays, V[6], CapStyle.BUTT, JoinStyle.MITER, DashStyle.SOLID, V[7], ArrowStyle.NONE, ArrowStyle.NONE, false, 0),
      new Polyline('id', polylineArrays, V[6], CapStyle.BUTT, JoinStyle.MITER, DashStyle.SOLID, V[7], ArrowStyle.NONE, ArrowStyle.NONE, false, 0)
    ];
    for (const [index, p] of made.entries()) {
      assert.deepEqual(p.getPoints(), polyFloats(), `points ${index}`);
      assert.equal(p.getThickness(), f(V[6]), `thickness ${index}`);
      if (index > 0) {
        assert.equal(p.getDashOffset(), f(V[7]), `dash offset ${index}`);
      }
    }
  } },
  setters('Polyline', () => { const p = polyline(); p.setVisibleIn3D(true); return p; }, [[321, 'setThickness', 'getThickness'], [453, 'setDashOffset', 'getDashOffset'], [565, 'setElevation', 'getElevation']]),
  {
    cls: 'Polyline', lines: [225], run() {
      const p = polyline();
      p.setPoints(polylineArrays);
      assert.deepEqual(p.getPoints(), polyFloats());
    } }, {
    cls: 'Polyline', lines: [416], run() {
      const p = polyline();
      p.setDashPattern([V[0], V[1]]);
      assert.deepEqual(p.getDashPattern(), [f(V[0]), f(V[1])]);
    } },
  twin('Polyline', [245], polyline, (o, [a, b]) => o.addPoint(a, b), polylinePoints),
  twin('Polyline', [253], polyline, (o, [a, b]) => o.addPoint(a, b, 1), polylinePoints),
  twin('Polyline', [274], polyline, (o, [a, b]) => o.setPoint(a, b, 1), polylinePoints),
  hitTests('Polyline', polyline, { intersects: 654, contains: 664, move: 746 }, [
    twin('Polyline', [673], polyline, (o, [a, b, c]) => o.getPointIndexAt(a * 8, b, c), () => null)
  ], polylinePoints, () => new Polyline([[466.865234375, 191.37339782714844], [678.58251953125, 980.1629028320312]]), WITNESS_MOVES));

// ---- Room ----
const roomPoints = (o) => o.getPoints();
add({ cls: 'Room', lines: [80, 87], run() {
  for (const r of [new Room(polylineArrays), new Room('id', polylineArrays)]) {
    assert.deepEqual(r.getPoints(), polyFloats());
  }
} },
  setters('Room', room, [[141, 'setNameXOffset', 'getNameXOffset'], [161, 'setNameYOffset', 'getNameYOffset'], [201, 'setNameAngle', 'getNameAngle', 1.1],
    [386, 'setAreaXOffset', 'getAreaXOffset'], [406, 'setAreaYOffset', 'getAreaYOffset'], [446, 'setAreaAngle', 'getAreaAngle', 1.1],
    [554, 'setFloorShininess', 'getFloorShininess', 0.3], [634, 'setCeilingShininess', 'getCeilingShininess', 0.3]]),
  { cls: 'Room', lines: [239], run() {
    const r = room();
    r.setPoints(polylineArrays);
    assert.deepEqual(r.getPoints(), polyFloats());
  } },
  twin('Room', [261], room, (o, [a, b]) => o.addPoint(a, b), roomPoints),
  twin('Room', [270], room, (o, [a, b]) => o.addPoint(a, b, 1), roomPoints),
  twin('Room', [293], room, (o, [a, b]) => o.setPoint(a, b, 1), roomPoints),
  twin('Room', [763], room, (o, [a, b, c, d]) => o.intersectsRectangle(a, b, c, d), () => null, RECTANGLES),
  twin('Room', [773], room, (o, [a, b, c]) => o.containsPoint(a * 8, b, c), () => null),
  twin('Room', [782], room, (o, [a, b, c]) => o.getPointIndexAt(a * 8, b, c), () => null),
  twin('Room', [796], room, (o, [a, b, c]) => o.isNameCenterPointAt(a * 8, b, c), () => null),
  twin('Room', [806], room, (o, [a, b, c]) => o.isAreaCenterPointAt(a * 8, b, c), () => null),
  twin('Room', [844], room, (o, [a, b]) => o.move(a, b), roomPoints));

// ---- Wall ----
add(ctor('Wall', [82], (v) => new Wall(v[0], v[1], v[2], v[3], v[4]), ['getXStart', 'getYStart', 'getXEnd', 'getYEnd', 'getThickness']),
  ctor('Wall', [91], (v) => new Wall(v[0], v[1], v[2], v[3], v[4], v[5]), ['getXStart', 'getYStart', 'getXEnd', 'getYEnd', 'getThickness', 'getHeight']),
  ctor('Wall', [101], (v) => new Wall('id', v[0], v[1], v[2], v[3], v[4], v[5]), ['getXStart', 'getYStart', 'getXEnd', 'getYEnd', 'getThickness', 'getHeight']),
  ctor('Wall', [112], (v) => new Wall(v[0], v[1], v[2], v[3], v[4], v[5], null), ['getXStart', 'getYStart', 'getXEnd', 'getYEnd', 'getThickness', 'getHeight']),
  ctor('Wall', [123], (v) => new Wall('id', v[0], v[1], v[2], v[3], v[4], v[5], null), ['getXStart', 'getYStart', 'getXEnd', 'getYEnd', 'getThickness', 'getHeight']),
  setters('Wall', wall, [[145, 'setXStart', 'getXStart'], [166, 'setYStart', 'getYStart'], [187, 'setXEnd', 'getXEnd'], [208, 'setYEnd', 'getYEnd'],
    [246, 'setArcExtent', 'getArcExtent', 0.7], [410, 'setThickness', 'getThickness'], [432, 'setHeight', 'getHeight'], [452, 'setHeightAtEnd', 'getHeightAtEnd'],
    [568, 'setLeftSideShininess', 'getLeftSideShininess', 0.3], [590, 'setRightSideShininess', 'getRightSideShininess', 0.3]]),
  hitTests('Wall', wall, { intersects: 1087, contains: 1097, move: 1185 }, [
    twin('Wall', [1106], wall, (o, [a, b, c]) => o.containsPoint(a * 8, b, true, c), () => null),
    twin('Wall', [1114], wall, (o, [a, b, c]) => o.isMiddlePointAt(a * 8, b, c), () => null),
    twin('Wall', [1133], wall, (o, [a, b, c]) => o.containsWallStartAt(a * 8, b, c), () => null),
    twin('Wall', [1145], wall, (o, [a, b, c]) => o.containsWallEndAt(a * 8, b, c), () => null)
  ], (o) => [o.getXStart(), o.getYStart(), o.getXEnd(), o.getYEnd()], () => new Wall(466.865234375, 191.37339782714844, 678.58251953125, 980.1629028320312, 7.5), WITNESS_MOVES));

// ---- Home, Baseboard, TextStyle, BoxBounds, Sash, LightSource, BackgroundImage ----
add({ cls: 'Home', lines: [147], run() {
  assert.equal(new Home(V[3]).getWallHeight(), f(V[3]));
} },
  // Baseboard.java:47-49 passes (height, thickness) to the private constructor: the first argument is the height (as upstream's Java)
  ctor('Baseboard', [47], (v) => new Baseboard(v[0], v[1], null, null), ['getHeight', 'getThickness']),
  ctor('Baseboard', [74], (v) => Baseboard.getInstance(v[0], v[1], null, null), ['getThickness', 'getHeight']),
  ctor('TextStyle', [47], (v) => new TextStyle(v[0]), ['getFontSize']),
  ctor('TextStyle', [51], (v) => new TextStyle(v[0], true, false), ['getFontSize']),
  ctor('TextStyle', [59], (v) => new TextStyle('Arial', v[0], true, false), ['getFontSize']),
  ctor('TextStyle', [67], (v) => new TextStyle('Arial', v[0], true, false, TextStyle.Alignment.LEFT), ['getFontSize']),
  ctor('TextStyle', [164], (v) => new TextStyle(1).deriveStyleWithFontSize(v[0]), ['getFontSize']),
  ctor('BoxBounds', [42], (v) => new BoxBounds(v[0], v[1], v[2], v[3], v[4], v[5]), ['getXLower', 'getYLower', 'getZLower', 'getXUpper', 'getYUpper', 'getZUpper']),
  ctor('Sash', [41], (v) => new Sash(v[0], v[1], v[2], v[3], v[4]), ['getXAxis', 'getYAxis', 'getWidth', 'getStartAngle', 'getEndAngle']),
  ctor('LightSource', [40], (v) => new LightSource(v[0], v[1], v[2], 0xFFFFFF), ['getX', 'getY', 'getZ']),
  ctor('LightSource', [48], (v) => new LightSource(v[0], v[1], v[2], 0xFFFFFF, v[3]), ['getX', 'getY', 'getZ', 'getDiameter']),
  ctor('BackgroundImage', [45], (v) => new BackgroundImage(image, v[0], v[1], v[2], v[3], v[4], v[5], v[6]),
    ['getScaleDistance', 'getScaleDistanceXStart', 'getScaleDistanceYStart', 'getScaleDistanceXEnd', 'getScaleDistanceYEnd', 'getXOrigin', 'getYOrigin']),
  ctor('BackgroundImage', [57], (v) => new BackgroundImage(image, v[0], v[1], v[2], v[3], v[4], v[5], v[6], true),
    ['getScaleDistance', 'getScaleDistanceXStart', 'getScaleDistanceYStart', 'getScaleDistanceXEnd', 'getScaleDistanceYEnd', 'getXOrigin', 'getYOrigin']),
  { cls: 'BackgroundImage', lines: [135], run() {
    // BI:135-139 returns (float)(scaleDistance / Point2D.distance(...)) of the floats given. Printed by OpenJDK 21 (BackgroundImage.getScale of bb90e71,
    // called with the floats of the doubles): 0.003639459 and 2.8141744 as Float.toString prints them
    for (const [values, java] of [[[0.3, 94.4, 1 / 3, 12.3000001, 7.7], 0.003639459], [[123.456, 2.2, 0.7, 45.6, 7.1], 2.8141744]]) {
      assert.equal(BackgroundImage.getScale(...values), f(java));
      assert.equal(new BackgroundImage(image, ...values, 0, 0).getScale(), f(java));
    }
  } });

// ---- HomeEnvironment ----
add({ cls: 'HomeEnvironment', lines: [106], run() {
  assert.equal(new HomeEnvironment(0x112233, null, 0x445566, 0x778899, V[0]).getWallsAlpha(), f(V[0]));
} }, { cls: 'HomeEnvironment', lines: [117], run() {
  assert.equal(new HomeEnvironment(0x112233, null, 0x445566, null, 0x778899, V[0]).getWallsAlpha(), f(V[0]));
} }, { cls: 'HomeEnvironment', lines: [128], run() {
  assert.equal(new HomeEnvironment('id', 0x112233, null, 0x445566, null, 0x778899, V[0]).getWallsAlpha(), f(V[0]));
} },
  setters('HomeEnvironment', () => new HomeEnvironment(), [[363, 'setWallsAlpha', 'getWallsAlpha', 0.3], [402, 'setSubpartSizeUnderLight', 'getSubpartSizeUnderLight'],
    [599, 'setVideoSpeed', 'getVideoSpeed', 0.7]]));

// ---- HomeTexture, HomeMaterial, HomePrint, CatalogTexture, Transformation ----
const textureImage = new CatalogTexture('wood', image, 30, 40);
add(ctor('HomeTexture', [60], (v) => new HomeTexture(textureImage, v[0]), ['getAngle']),
  ctor('HomeTexture', [73], (v) => new HomeTexture(textureImage, v[0], true), ['getAngle']),
  ctor('HomeTexture', [85], (v) => new HomeTexture(textureImage, v[0], v[1], true), ['getAngle', 'getScale']),
  ctor('HomeTexture', [99], (v) => new HomeTexture(textureImage, v[0], v[1], v[2], v[3], true), ['getXOffset', 'getYOffset', 'getAngle', 'getScale']),
  ctor('HomeTexture', [114], (v) => new HomeTexture(textureImage, v[0], v[1], v[2], v[3], false, true), ['getXOffset', 'getYOffset', 'getAngle', 'getScale']),
  ctor('HomeMaterial', [42], (v) => new HomeMaterial('m', 0xFF0000, null, v[0]), ['getShininess']),
  ctor('HomeMaterial', [50], (v) => new HomeMaterial('m', 'k', 0xFF0000, null, v[0]), ['getShininess']),
  ctor('HomePrint', [56], (v) => new HomePrint(HomePrint.PaperOrientation.LANDSCAPE, v[0], v[1], v[2], v[3], v[4], v[5], true, false, true, v[6], 'h', 'f'),
    ['getPaperWidth', 'getPaperHeight', 'getPaperTopMargin', 'getPaperLeftMargin', 'getPaperBottomMargin', 'getPaperRightMargin', 'getPlanScale']),
  ctor('HomePrint', [77], (v) => new HomePrint(HomePrint.PaperOrientation.LANDSCAPE, v[0], v[1], v[2], v[3], v[4], v[5], true, false, pageArray(page, []), true, v[6], 'h', 'f'),
    ['getPaperWidth', 'getPaperHeight', 'getPaperTopMargin', 'getPaperLeftMargin', 'getPaperBottomMargin', 'getPaperRightMargin', 'getPlanScale']),
  ctor('CatalogTexture', [64], (v) => new CatalogTexture('n', image, v[0], v[1]), ['getWidth', 'getHeight']),
  ctor('CatalogTexture', [77], (v) => new CatalogTexture('id', 'n', image, v[0], v[1], 'c'), ['getWidth', 'getHeight']),
  ctor('CatalogTexture', [92], (v) => new CatalogTexture('n', image, v[0], v[1], true), ['getWidth', 'getHeight']),
  ctor('CatalogTexture', [107], (v) => new CatalogTexture('id', 'n', image, v[0], v[1], 'c', true), ['getWidth', 'getHeight']),
  { cls: 'Transformation', lines: [40], run() {
    const matrix = [[V[0], V[1], V[2], V[3]], [V[4], V[5], V[6], V[7]], [V[8], V[9], V[10], V[11]]];
    assert.deepEqual(plain(new Transformation('t', matrix).getMatrix()), matrix.map((row) => row.map(f)));
  } });

// ---- HomePieceOfFurniture, HomeDoorOrWindow, HomeLight, HomeShelfUnit, HomeFurnitureGroup ----
const pieceFields = (o) => [o.getX(), o.getY(), o.getWidth(), o.getDepth(), o.getHeight(), o.getAngle(), o.getElevation()];
add(setters('HomePieceOfFurniture', piece, [[599, 'setNameXOffset', 'getNameXOffset'], [619, 'setNameYOffset', 'getNameYOffset'], [659, 'setNameAngle', 'getNameAngle', 1.1],
  [768, 'setDepth', 'getDepth'], [794, 'setDepthInPlan', 'getDepthInPlan'], [815, 'setHeight', 'getHeight'], [840, 'setHeightInPlan', 'getHeightInPlan'],
  [860, 'setWidth', 'getWidth'], [886, 'setWidthInPlan', 'getWidthInPlan'], [940, 'setElevation', 'getElevation'], [1163, 'setShininess', 'getShininess', 0.3],
  [1332, 'setX', 'getX'], [1352, 'setY', 'getY'], [1372, 'setAngle', 'getAngle', 1.1], [1396, 'setPitch', 'getPitch', 0.7], [1424, 'setRoll', 'getRoll', 0.7]]),
  twin('HomePieceOfFurniture', [900], piece, (o, [a]) => o.scale(a), pieceFields, [[1.3], [1.7], [0.9]]),
  { cls: 'HomePieceOfFurniture', lines: [1460], run() {
    const p = piece();
    p.setModelRotation([[V[0], V[1], V[2]], [V[3], V[4], V[5]], [V[6], V[7], V[8]]]);
    assert.deepEqual(plain(p.getModelRotation()), [[V[0], V[1], V[2]], [V[3], V[4], V[5]], [V[6], V[7], V[8]]].map((row) => row.map(f)));
  } },
  hitTests('HomePieceOfFurniture', piece, { intersects: 1682, contains: 1694, move: 1828 }, [
    twin('HomePieceOfFurniture', [1706], piece, (o, [a, b, c]) => o.isPointAt(a * 8, b, c), () => null),
    twin('HomePieceOfFurniture', [1720], piece, (o, [a, b, c]) => o.isTopLeftPointAt(a * 8, b, c), () => null),
    twin('HomePieceOfFurniture', [1733], piece, (o, [a, b, c]) => o.isTopRightPointAt(a * 8, b, c), () => null),
    twin('HomePieceOfFurniture', [1746], piece, (o, [a, b, c]) => o.isBottomLeftPointAt(a * 8, b, c), () => null),
    twin('HomePieceOfFurniture', [1759], piece, (o, [a, b, c]) => o.isBottomRightPointAt(a * 8, b, c), () => null),
    twin('HomePieceOfFurniture', [1772], piece, (o, [a, b, c]) => o.isNameCenterPointAt(a * 8, b, c), () => null)
  ]),
  setters('HomeDoorOrWindow', () => new HomeDoorOrWindow(catalogDoor()), [[134, 'setWallThickness', 'getWallThickness', 0.3], [156, 'setWallDistance', 'getWallDistance', 0.4],
    [179, 'setWallWidth', 'getWallWidth', 0.7], [202, 'setWallLeft', 'getWallLeft', 0.3], [226, 'setWallHeight', 'getWallHeight', 0.7], [249, 'setWallTop', 'getWallTop', 0.3],
    [384, 'setX', 'getX'], [396, 'setY', 'getY'], [408, 'setAngle', 'getAngle', 1.1], [420, 'setDepth', 'getDepth']]),
  setters('HomeLight', light, [[181, 'setPower', 'getPower', 0.3]]),
  { cls: 'HomeShelfUnit', lines: [99], run() {
    const shelf = new HomeShelfUnit(new page.CatalogShelfUnit('s1', 'Shelf', 'd', 'i', 'l', pageArray(page, []), 1, 4.5, icon, null, modelContent, 45, 50, 90, 2, 0.5,
      [0.1, 0.5], [], true, null, null, 0, 4096, 'eTeks', true, true, true, true, new BigDecimal('1'), new BigDecimal('0.21'), 'EUR', pageObject(page, {}), pageObject(page, {})));
    shelf.setShelfElevations([V[0], V[1]]);
    assert.deepEqual(shelf.getShelfElevations(), [f(V[0]), f(V[1])]);
  } },
  { cls: 'HomeFurnitureGroup', lines: [89, 101], run() {
    // Two chairs (45 x 50 x 90) at (100.3, 200.7) turned 0.3 and at (130.126, 260.9) turned 1.1, grouped at the angle 0.10274000200000001
    // (not a float). Printed by OpenJDK 21 (HomeFurnitureGroup(List, float, boolean, String) of bb90e71, the angle cast to float):
    // x 118.13754, y 232.88094, width 96.01437, depth 118.21329, height 90.0. updateLocationAndSize gets Java's float (HG:101-105, :132, :136).
    const chairs = () => pageArray(page, [[100.3, 200.7, 0.3], [130.126, 260.9, 1.1]].map(([x, y, angle]) => {
      const chair = new HomePieceOfFurniture(catalogPiece());
      chair.setX(x);
      chair.setY(y);
      chair.setAngle(angle);
      return chair;
    }));
    const angle = 0.10274000200000001;
    const java = [118.13754, 232.88094, 96.01437, 118.21329, 90].map(f);
    for (const g of [new HomeFurnitureGroup(chairs(), angle, false, 'g'), new HomeFurnitureGroup('id', chairs(), angle, false, 'g')]) {
      assert.equal(g.getAngle(), f(angle));
      assert.deepEqual([g.getX(), g.getY(), g.getWidth(), g.getDepth(), g.getHeight()], java);
    }
  } },
  setters('HomeFurnitureGroup', group, [[924, 'setAngle', 'getAngle', 1.1], [946, 'setX', 'getX'], [962, 'setY', 'getY'], [979, 'setWidth', 'getWidth'],
    [1011, 'setDepth', 'getDepth'], [1043, 'setHeight', 'getHeight'], [1092, 'setElevation', 'getElevation']]),
  { cls: 'HomeFurnitureGroup', lines: [912], run() {
    const g = group();
    // HG:912-918 gives every piece the Float; HG:902-905 reads null for the group
    g.setShininess(V[0]);
    assert.deepEqual(plain(g.getFurniture().map((p) => p.getShininess())), [f(V[0]), f(V[0])]);
  } },
  { cls: 'HomeFurnitureGroup', lines: [616], run() {
    // HG:616-619 throws IllegalStateException before it reads the array
    assert.throws(() => group().setModelRotation([[V[0], V[1], V[2]], [V[3], V[4], V[5]], [V[6], V[7], V[8]]]),
      (error) => error.message === "Can't set model rotation of a group");
  } },
  twin('HomeFurnitureGroup', [1062], group, (o, [a]) => o.scale(a), pieceFields, [[1.3], [1.7], [0.9]]),
  twin('HomeFurnitureGroup', [1160], group, (o, [a, b, c, d]) => o.intersectsRectangle(a, b, c, d), () => null, RECTANGLES),
  twin('HomeFurnitureGroup', [1177], group, (o, [a, b, c]) => o.containsPoint(a * 8, b, c), () => null));

// ---- the Catalog* families: the floats go through the one constructor of CatalogPieceOfFurniture (defects 333-336, 407) ----
const ALREADY = {
  CatalogDoorOrWindow: 'tests/unit/core/model/CatalogDoorOrWindow.test.mjs|the wall thickness and distance take the float of a double, in every shape',
  CatalogLight: 'tests/unit/core/model/CatalogLight.test.mjs|the float parameters of the constructors take the float of a double, through CatalogPieceOfFurniture',
  CatalogPieceOfFurniture: 'tests/unit/core/model/CatalogPieceOfFurniture.test.mjs|the float parameters of the constructors take the float of a double',
  CatalogShelfUnit: 'tests/unit/core/model/CatalogShelfUnit.test.mjs|the shelf elevations take the float of each double given'
};

/** The members of the inventory with a float parameter, as `Class:line`; the 24 whose constructors upstream's adapter erased have no TypeScript shape. */
function inventory() {
  const record = JSON.parse(fs.readFileSync(new URL('../java-signatures.json', import.meta.url), 'utf8'));
  const members = [];
  for (const entry of record.classes) {
    if (!entry.java.includes('.model.')) {
      continue;
    }
    for (const member of entry.members) {
      if ((member.access === 'public' || member.access === 'protected') && /float|java\.lang\.Float/.test(member.id.slice(member.id.indexOf('(')))) {
        members.push({ key: `${entry.java.split('model.')[1]}:${member.line}`, erased: member.adapter.startsWith('erased') });
      }
    }
  }
  return members;
}

test('the table names exactly the public and protected members of the model with a Java float parameter (265 in the inventory)', () => {
  const members = inventory();
  assert.equal(members.length, 265);
  const named = new Set();
  for (const entry of TABLE) {
    for (const line of entry.lines) {
      named.add(`${entry.cls}:${line}`);
    }
  }
  const wanted = members.filter((member) => !member.erased && !/^(Catalog(DoorOrWindow|Light|PieceOfFurniture|ShelfUnit)|Selectable):/.test(member.key)).map((member) => member.key);
  assert.deepEqual([...named].filter((key) => !wanted.includes(key)), [], 'a table line that is no member');
  assert.deepEqual(wanted.filter((key) => !named.has(key)), [], 'a member the table does not drive');
  // the Catalog* constructors and the interface methods: erased (no shape in the core), cited, or implemented by the classes above
  const rest = members.filter((member) => /^(Catalog(DoorOrWindow|Light|PieceOfFurniture|ShelfUnit)|Selectable):/.test(member.key));
  assert.equal(rest.length, 48);
  for (const [name, citation] of Object.entries(ALREADY)) {
    const [file, title] = citation.split('|');
    assert.equal(fs.readFileSync(new URL(`../../../../${file}`, import.meta.url), 'utf8').includes(`test('${title}`), true, `${name}: ${citation}`);
  }
});

test('the doubles of the table are not floats', () => {
  for (const value of V) {
    assert.notEqual(f(value), value);
  }
});

for (const entry of TABLE) {
  test(`${entry.cls}:${entry.lines.join(',')} takes Java's floats at its float parameters (item 42)`, entry.run);
}
