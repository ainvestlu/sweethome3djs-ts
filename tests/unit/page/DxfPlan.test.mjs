// The plan as a DXF file (sh3djs/src/DxfPlan.ts, DxfServices.ts, DxfDrawing.ts, DxfTexts.ts): one plan per floor, everything on a layer of its own. No Java original.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadScenePage } from '../support/scene-dump.mjs';
import { pageArray } from '../support/core.mjs';

const near = (a, b, message) => assert.ok(Math.abs(a - b) < 0.011, `${message ?? ''} ${a} is not ${b}`);

/** The entities of a DXF file: type, layer, tags by code; a polyline holds its vertices. */
function read(text) {
  assert.match(text, /^[\x20-\x7e\xa0-\xff\r\n]*$/, 'the characters of the code page it names');
  assert.ok(text.includes('$DWGCODEPAGE\r\n3\r\nANSI_1252\r\n'));
  const lines = text.split('\r\n');
  assert.equal(lines.pop(), '');
  assert.equal(lines.length % 2, 0);
  const tags = [];
  for (let i = 0; i < lines.length; i += 2) {
    assert.match(lines[i], /^\d+$/);
    tags.push([Number(lines[i]), lines[i + 1]]);
  }
  const entities = [];
  const layers = [];
  let section = null;
  let current = null;
  for (const [i, [code, value]] of tags.entries()) {
    if (code === 0) {
      current = null;
      if (value === 'SECTION') section = tags[i + 1][1];
      else if (value === 'LAYER' && section === 'TABLES') layers.push(tags[i + 1][1]);
      else if (section === 'ENTITIES' && value === 'VERTEX') { current = { type: value }; entities.at(-1).points.push(current); }
      else if (section === 'ENTITIES' && !['ENDSEC', 'SEQEND', 'EOF'].includes(value)) { current = { type: value, points: [] }; entities.push(current); }
    } else if (current != null) {
      current[code] = [8, 1, 6].includes(code) ? value : Number(value);
    }
  }
  assert.deepEqual(tags.at(-1), [0, 'EOF']);
  for (const e of entities) {
    assert.ok(layers.includes(e[8]), `the layer ${e[8]} is declared`);
    for (const point of [e, ...e.points]) for (const code of [10, 20]) assert.ok(point.type === 'POLYLINE' || Number.isFinite(point[code]));
  }
  const on = (layer, type) => entities.filter((e) => e[8] === layer && (type === undefined || e.type === type));
  const texts = (layer) => on(layer, 'TEXT').map((e) => e[1].replace(/\\U\+([0-9A-F]{4})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16))));
  const box = (e) => [Math.min, Math.max].flatMap((f) => [f(...e.points.map((p) => p[10])), f(...e.points.map((p) => p[20]))]);
  return { entities, layers, on, texts, box };
}

function rig() {
  const page = loadScenePage();
  const home = new page.Home(250);
  const wall = (x1, y1, x2, y2, thickness = 10, layers) => {
    const w = new page.Wall(x1, y1, x2, y2, thickness, 250);
    if (layers !== undefined) w.setProperty(page.WallLayers.PROPERTY, layers);
    home.addWall(w);
    return w;
  };
  /** Four walls round the inside 0,0 - width,depth, and the room in them. */
  const box = (width, depth, name = null) => {
    const t = 5;
    const corners = [[-t, -t], [width + t, -t], [width + t, depth + t], [-t, depth + t]];
    const walls = corners.map((c, i) => wall(...c, ...corners[(i + 1) % 4]));
    walls.forEach((w, i) => { w.setWallAtEnd(walls[(i + 1) % 4]); walls[(i + 1) % 4].setWallAtStart(w); });
    const room = new page.Room(pageArray(page, [[0, 0], [width, 0], [width, depth], [0, depth]].map((p) => pageArray(page, p))));
    room.setName(name);
    home.addRoom(room);
    return { walls, room };
  };
  const piece = (name, x, y, width, depth, properties = {}) => {
    const p = new page.HomePieceOfFurniture(new page.CatalogPieceOfFurniture(null, name, null, null, null, null, null, null, null, null, null, width, depth, 90, 0, 1, true, null, null,
      false, null, null, true, true, true, true, null, null, null, properties, null), pageArray(page, Object.keys(properties)));
    p.setX(x);
    p.setY(y);
    home.addPieceOfFurniture(p);
    return p;
  };
  const opening = (name, x, y, width, elevation = 0, sashes = []) => {
    const p = new page.HomeDoorOrWindow(new page.CatalogDoorOrWindow('d', name, null, null, null, width, 10, 210, elevation, true, 1, 0,
      pageArray(page, sashes.map((s) => new page.Sash(...s))), null, null, true, null, null));
    p.setX(x);
    p.setY(y);
    home.addPieceOfFurniture(p);
    return p;
  };
  const dxf = (language = 'en') => read(page.DxfPlan.of(home, language));
  return { page, home, wall, box, piece, opening, dxf };
}

test('a wall is drawn in metres with y up, and stops at each side of a door', () => {
  const { wall, opening, dxf } = rig();
  wall(0, 100, 400, 100);
  assert.deepEqual(dxf().on('WALLS').map(dxf().box).map((b) => b.map((v) => v + 0)), [[0, -1.05, 4, -0.95]]);
  opening('Door', 200, 100, 80);
  const { on, box } = dxf();
  const parts = on('WALLS').map(box).sort((a, b) => a[0] - b[0]);
  assert.equal(parts.length, 2);
  [0, 1.6].forEach((v, i) => near(parts[0][2 * i], v));
  [2.4, 4].forEach((v, i) => near(parts[1][2 * i], v));
  assert.equal(on('DOORS').length, 1);
});

test('a door across a wall or away from it does not cut it, and a round wall stays whole', () => {
  const { wall, opening, dxf } = rig();
  wall(0, 0, 400, 0);
  opening('Door', 200, 0, 80).setAngle(Math.PI / 2);
  opening('Door', 200, 60, 80);
  assert.equal(dxf().on('WALLS').length, 1);
  wall(0, 500, 400, 500).setArcExtent(1);
  opening('Door', 200, 500, 80);
  assert.equal(dxf().on('WALLS').length, 2);
});

test('a leaf turns about its hinge, on the side of the plan', () => {
  const { page, opening, dxf } = rig();
  const door = opening('Door', 200, 100, 80, 0, [[0, 0.5, 1, 0, Math.PI / 2]]);
  let [arc] = dxf().on('DOORS', 'ARC');
  [[10, 1.6], [20, -1], [40, 0.8], [50, 0], [51, 90]].forEach(([code, v]) => near(arc[code], v, code));
  door.setModelMirrored(true);
  [arc] = dxf().on('DOORS', 'ARC');
  [[10, 2.4], [20, -1], [50, 90], [51, 180]].forEach(([code, v]) => near(arc[code], v, code));
  assert.ok(page);
});

test('doors and windows are told by their names, and by their height when these say nothing', () => {
  const { opening, dxf } = rig();
  opening('Puerta', 100, 0, 80, 100);
  opening('Fenêtre', 300, 0, 80);
  opening('X1', 500, 0, 80);
  opening('X2', 700, 0, 80, 90);
  assert.equal(dxf().on('DOORS', 'POLYLINE').length, 2);
  assert.equal(dxf().on('WINDOWS', 'POLYLINE').length, 2);
});

test('the layers of a wall go from the outside in, whichever way the wall was drawn', () => {
  const { piece, wall, dxf } = rig();
  piece('Box', 300, 120, 600, 240, { wallsThickness: '15' });
  wall(600, 7.5, 0, 7.5, 15, '10 15:#b98a55 50:#e3b84f 25');
  const { on, box } = dxf();
  assert.equal(on('CONTAINER').length, 1);
  const y = (layer) => on(layer).map(box)[0].filter((_, i) => i % 2 === 1).map((v) => Math.round(-v * 1000) / 10 + 0).reverse();
  assert.deepEqual(y('STEEL'), [0, 3.8]);
  assert.deepEqual(y('INSULATION'), [3.8, 11.3]);
  assert.deepEqual(y('BOARD'), [11.3, 13.5]);
  assert.deepEqual(y('INNER_FINISH'), [13.5, 15]);
});

test('a room has its name and its area, a container the area inside its walls, a ceiling nothing', () => {
  const { page, home, box, dxf } = rig();
  const { room } = box(400, 300, 'Salón');
  assert.deepEqual(dxf('es').texts('SUPERFICIES'), ['12,00 m²']);
  assert.ok(dxf('es').texts('TEXTOS').includes('Salón'));
  room.setPoints(pageArray(page, [[-10, -10], [410, -10], [410, 310], [-10, 310]].map((p) => pageArray(page, p))));
  room.setProperty(page.PieceShell.FLOOR_PROPERTY, '14');
  assert.deepEqual(dxf('en').texts('AREAS'), ['12.00 m²']);
  assert.equal(dxf().on('ROOMS').length, 0);
  room.setProperty(page.PieceShell.CEILING_PROPERTY, 'true');
  assert.equal(dxf().on('AREAS').length, 0);
  assert.ok(home);
});

test('furniture goes on the layer of what it is, a group by its pieces, a hidden piece nowhere', () => {
  const { page, home, piece, dxf } = rig();
  piece('Sofá', 0, 0, 200, 90);
  piece('Mueble fregadero 90 cm', 300, 0, 90, 60);
  piece('Inodoro', 600, 0, 40, 65);
  piece('Unidad exterior', 900, 0, 77, 28);
  piece('Mesa', 1200, 0, 90, 60).setVisible(false);
  let d = dxf('es');
  for (const layer of ['MOBILIARIO', 'COCINA', 'BANO', 'EQUIPOS']) assert.equal(d.on(layer, 'POLYLINE').length, 1, layer);
  const [a, b] = Array.from(home.getFurniture());
  home.deletePieceOfFurniture(a);
  home.deletePieceOfFurniture(b);
  home.addPieceOfFurniture(new page.HomeFurnitureGroup(pageArray(page, [a, b]), 'Group'));
  d = dxf('es');
  assert.equal(d.on('MOBILIARIO', 'POLYLINE').length, 1);
  assert.equal(d.on('COCINA', 'POLYLINE').length, 1);
});

test('each floor has its plan beside the others, at the same height, with its name; a floor with nothing has none', () => {
  const { page, home, dxf } = rig();
  const levels = ['Ground', 'First', 'Empty'].map((name, i) => { const l = new page.Level(name, i * 260, 12, 250); home.addLevel(l); return l; });
  for (const level of levels.slice(0, 2)) {
    home.setSelectedLevel(level);
    home.addWall(new page.Wall(0, 0, 400, 0, 10, 250));
  }
  const { on, box, texts } = dxf();
  const [a, b] = on('WALLS').map(box);
  assert.ok(b[0] >= a[2] + 2);
  assert.equal(a[1], b[1]);
  assert.deepEqual(texts('TEXTS').filter((t) => ['Ground', 'First', 'Empty'].includes(t)), ['Ground', 'First']);
});

test('dimensions, labels and lines are drawn, and the north where the compass has it', () => {
  const { page, home, dxf } = rig();
  home.addDimensionLine(new page.DimensionLine(0, 0, 325, 0, 40));
  const label = new page.Label('Hola\n100%%d \u0416', 100, 200);
  home.addLabel(label);
  home.addPolyline(new page.Polyline(pageArray(page, [[0, 0], [100, 0], [100, 100]].map((p) => pageArray(page, p)))));
  home.getCompass().setNorthDirection(Math.PI / 2);
  const { on, texts } = dxf('es');
  assert.ok(texts('COTAS').includes('3,25'));
  assert.equal(on('COTAS', 'LINE').length, 3);
  assert.ok(texts('TEXTOS').includes('Hola 100% %d \u0416'));
  assert.equal(on('TEXTOS', 'POLYLINE').length, 2, 'the line and the head of the arrow');
  const [arrow] = on('TEXTOS', 'LINE');
  near(arrow[20], arrow[21], 'the arrow points right');
  assert.ok(arrow[11] > arrow[10]);
});

test('electricity is proposed: a panel by the way in, sockets on the inner walls away from doors and water, a light and its switch', () => {
  const { box, opening, piece, dxf } = rig();
  box(600, 300);
  opening('Door', 200, 305, 90);
  piece('Lavabo', 580, 20, 40, 40);
  const { on, texts } = dxf('es');
  assert.ok(texts('ELEC_FUERZA').includes('CUADRO'));
  assert.ok(texts('ELEC_FUERZA').some((t) => t.includes('A REVISAR')));
  const sockets = on('ELEC_FUERZA', 'ARC');
  assert.ok(sockets.length >= 4);
  for (const { 10: x, 20: y } of sockets) {
    assert.ok(x >= 0 && x <= 6 && y <= 0 && y >= -3, `inside: ${x} ${y}`);
    assert.ok(!(y < -2.8 && Math.abs(x - 2) < 0.5), 'not in the door');
    assert.ok(Math.hypot(Math.max(0, 5.6 - x), Math.max(0, -0.4 - y)) >= 0.6, 'not by the water');
  }
  const lamp = on('ELEC_ILUMINACION', 'CIRCLE').find((c) => c[40] > 0.1);
  near(lamp[10], 3);
  near(lamp[20], -1.5);
  assert.equal(on('ELEC_ILUMINACION', 'CIRCLE').filter((c) => c[40] < 0.1).length, 1);
});

test('water is proposed: cold and hot to what takes them, a drain for each, nothing without a tap', () => {
  const { box, piece, dxf } = rig();
  box(600, 300);
  for (const layer of ['WATER_COLD', 'WATER_HOT', 'DRAINAGE', 'AIR_CONDITIONING']) assert.equal(dxf().on(layer).length, 0);
  piece('Ducha', 50, 50, 80, 80);
  piece('Inodoro', 200, 35, 40, 65);
  piece('Lavabo', 300, 25, 55, 40);
  const { on, texts } = dxf();
  assert.equal(on('WATER_COLD', 'CIRCLE').length, 3);
  assert.equal(on('WATER_HOT', 'CIRCLE').length, 2);
  assert.equal(on('DRAINAGE', 'CIRCLE').length, 3);
  assert.ok(on('WATER_COLD', 'POLYLINE').length >= 3);
  assert.ok(texts('WATER_COLD').includes('SUPPLY'));
  for (const layer of ['WATER_COLD', 'WATER_HOT', 'DRAINAGE']) assert.ok(texts(layer).some((t) => t.includes('TO BE CHECKED')), layer);
});

test('a sofa named after a bath, a picture of a sink: whole words only', () => {
  const { box, piece, dxf } = rig();
  box(600, 300);
  piece('Bathurst sofa', 100, 100, 200, 90);
  piece('Sinking ship', 300, 100, 50, 5);
  assert.equal(dxf().on('WATER_COLD').length, 0);
});

test('the units of an air conditioner are joined, and an oven is fed', () => {
  const { box, piece, dxf } = rig();
  box(600, 300);
  piece('Unidad interior', 300, 10, 88, 20);
  piece('Unidad exterior', 300, -40, 77, 28);
  piece('Mueble con horno 60 cm', 500, 270, 60, 60);
  const { on } = dxf();
  assert.equal(on('AIR_CONDITIONING', 'POLYLINE').length, 1);
  assert.equal(on('ELEC_POWER', 'CIRCLE').length, 3);
});

test('the bytes of the file are those of its code page', () => {
  const { page } = rig();
  assert.deepEqual(Array.from(page.DxfDrawing.toBytes('m\u00b2 \u00d1')), [0x6d, 0xb2, 0x20, 0xd1]);
});

test('the lamp of a room with no door is switched with the nearest one, and a symbol is never dashed', () => {
  const { page, home, box, opening, dxf } = rig();
  box(600, 300);
  opening('Door', 200, 305, 90);
  home.addRoom(new page.Room(pageArray(page, [[610, 0], [900, 0], [900, 300], [610, 300]].map((p) => pageArray(page, p)))));
  const { on } = dxf();
  assert.equal(on('ELEC_LIGHTING', 'POLYLINE').length, 2);
  for (const symbol of [...on('ELEC_LIGHTING', 'CIRCLE'), ...on('ELEC_LIGHTING', 'LINE')]) assert.equal(symbol[6], 'CONTINUOUS');
  assert.ok(on('ELEC_LIGHTING', 'POLYLINE').every((run) => run[6] === undefined));
});

test('a long name fits its piece', () => {
  const { piece, dxf } = rig();
  piece('Mueble con horno de 60 cm', 0, 0, 60, 60);
  piece('Mesa', 300, 0, 160, 90);
  const [long, short] = dxf('es').on('TEXTOS', 'TEXT');
  assert.ok(long[40] < short[40]);
  near(short[40], 0.06);
});

test('an empty home is a file that opens, and a language with no words of its own reads English', () => {
  const { dxf } = rig();
  assert.deepEqual(dxf('ja').layers, dxf('en').layers);
  assert.deepEqual(dxf('es_ES').layers, dxf('es').layers);
  for (const language of ['en', 'es', 'fr', 'de']) {
    const { layers } = dxf(language);
    assert.equal(new Set(layers).size, 23, language);
    layers.forEach((name) => assert.match(name, /^[A-Z0-9_]{1,31}$/));
  }
});

test('what has no name or no text is drawn with none, and a door that is no real one with its outline only', () => {
  const { page, home, piece, dxf } = rig();
  piece(null, 0, 0, 90, 60);
  home.addLabel(new page.Label('', 100, 200));
  const gate = piece('Gate', 300, 0, 90, 10);
  gate.isDoorOrWindow = () => true;
  const { on, texts } = dxf();
  assert.equal(on('FURNITURE', 'POLYLINE').length, 1);
  assert.equal(on('DOORS').length, 1);
  assert.deepEqual(texts('TEXTS').filter((t) => t === 'null' || t === ''), []);
});

test('a wall with layers that is in no container has its steel on its left', () => {
  const { wall, dxf } = rig();
  wall(0, 0, 400, 0, 15, '25 50:#e3b84f 15:#b98a55 10');
  const { on, box } = dxf();
  assert.ok(box(on('STEEL')[0])[1] > box(on('INNER_FINISH')[0])[1], 'the left of a wall drawn to the right is above it');
});

test('a dimension drawn from right to left is not read upside down', () => {
  const { page, home, dxf } = rig();
  home.addDimensionLine(new page.DimensionLine(325, 0, 0, 0, 40));
  const [text] = dxf().on('DIMENSIONS', 'TEXT');
  near(Math.cos((text[50] ?? 0) * Math.PI / 180), 1);
});

test('a short wall has no socket, a high window leaves the one under it, and hot water comes from the boiler', () => {
  const { page, home, box, opening, piece, dxf } = rig();
  box(600, 300);
  opening('Window', 450, -5, 100, 90);
  const before = dxf().on('ELEC_POWER', 'ARC').length;
  assert.ok(dxf().on('ELEC_POWER', 'ARC').some((arc) => Math.abs(arc[10] - 4.5) < 0.01 && Math.abs(arc[20]) < 0.01), 'a socket under the window');
  home.addWall(new page.Wall(300, 120, 300, 180, 10, 250));
  assert.equal(dxf().on('ELEC_POWER', 'ARC').length, before);
  piece('Lavabo', 300, 25, 55, 40);
  piece('Termo', 100, 25, 50, 50);
  const { on, box: boxOf } = dxf();
  assert.equal(on('WATER_HOT', 'CIRCLE').length, 2);
  const [run] = on('WATER_HOT', 'POLYLINE');
  near(boxOf(run)[0], 1.06, 'from the boiler');
  near(boxOf(run)[2], 3.06, 'to the basin');
});

test('the lamp of a room with no door goes to the nearest of the switched ones', () => {
  const { page, home, box, opening, dxf } = rig();
  box(600, 300);
  opening('Door', 200, 305, 90);
  const room = (x) => home.addRoom(new page.Room(pageArray(page, [[x, 0], [x + 290, 0], [x + 290, 300], [x, 300]].map((p) => pageArray(page, p)))));
  room(610);
  home.addWall(new page.Wall(610, 305, 900, 305, 10, 250));
  opening('Door', 750, 305, 90);
  room(1000);
  room(-400);
  const runs = dxf().on('ELEC_LIGHTING', 'POLYLINE').map((run) => run.points.map((p) => p[10]));
  assert.ok(runs.some((xs) => Math.abs(xs[0] - 7.55) < 0.02 && Math.abs(xs.at(-1) - 11.45) < 0.02), JSON.stringify(runs));
  assert.ok(runs.some((xs) => Math.abs(xs[0] - 3) < 0.02 && Math.abs(xs.at(-1) + 2.55) < 0.02), JSON.stringify(runs));
});

test('a room with lamps has them on the plan, and none in its middle', () => {
  const { page, home, box, dxf } = rig();
  box(600, 300);
  const lamp = new page.HomeLight(new page.CatalogLight('lamp', 'Lamp', 'A lamp', null, pageArray(page, []), null, null, null, null, null, 20, 20, 20, 200, 1, true,
    pageArray(page, []), null, null, false, null, null, true, true, true, true, null, null, null));
  lamp.setX(100);
  lamp.setY(200);
  home.addPieceOfFurniture(lamp);
  const circles = dxf().on('ELEC_LIGHTING', 'CIRCLE');
  assert.equal(circles.length, 1);
  near(circles[0][10], 1);
  near(circles[0][20], -2);
});
