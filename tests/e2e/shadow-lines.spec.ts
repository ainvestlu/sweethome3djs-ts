// The shadow lines of the windows (beta; docs/superpowers/specs/2026-12-23-shadow-lines-design.md and the brief of 2026-12-24), in Chromium on SwiftShader at Medium: on every window
// and door-window of the shown levels, two lines across the glass where the shadow of the home's solid geometry ends at the solar noon of the summer and of the winter solstice,
// found by ray casting (never from the shadow map), with their share of the glass in shade. The owner's formula is checked case by case: an overhang of depth L whose
// underside is U leaves the glass in shade down to U - L tan(omega), tan(omega) = tan(elevation) / cos(gamma): Luxembourg (49.6 N, 6.13 E), L = 98 cm over a glass 200 cm high
// (the underside at the head): the summer noon (63.84 degrees) leaves no glass in the sun, the winter one (17.0) shades 98 tan(16.96) = 29.9 cm. Each expectation is within 2 cm.
// Then a wall turned 30 degrees off south, the southern hemisphere (Cape Town, where summer is December), the agreement with the shadow the 3D view renders on a plane at the
// glass (a white board beside the window, read as sun-overhang-box.spec.ts reads the wall), the switch (off: nothing built), and the time of 12 windows.
import { test, expect, type Page } from '@playwright/test';
import { setSkyClock, setCamera, type Place } from './support/scene-page';
import { LUX, build, reset, lumAt, openShared, VIEW, type Shared } from './support/floor-shadow';

const CAPE_TOWN: Place = { latitude: -33.9, longitude: 18.4, timeZone: 'Africa/Johannesburg', northDirection: 0 };
/** The catalogue window is 0.845 of the piece's height in glass (measured): 236.7 cm gives a glass 200 cm high. */
const PIECE_HEIGHT = 236.7;

let shared: Shared;
let page: Page;

test.beforeAll(async ({ browser }) => {
  shared = await openShared(browser);
  page = shared.page;
});

test.afterAll(async () => {
  await shared.guards.expectClean();
  await page.close();
});

interface Season { label: string; detail: string; share: number | null; month: number; elevation: number; heights: number[]; profile: number | null; gamma: number }
interface Lines { millis: number; count: number; glass: { left: number; width: number; bottom: number; height: number; depth: number; side: number }; seasons: Season[] }

/** In the page: waits until the lines of `count` windows are computed and nothing waits, then reads the lines of the window number `index`. */
const READ = (count: number, index: number): string => `(async () => {
  const lighting = ${VIEW}.lighting;
  const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
  for (let i = 0; i < 200; i++) {
    await frame();
    const lines = lighting.getShadowLines();
    if (lines !== null && !lines.isPending() && lines.getResults().length === ${count}) break;
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  await frame(); await frame();
  const lines = lighting.getShadowLines();
  const result = lines.getResults()[${index}];
  const f = result.frame;
  return { millis: lines.getComputeMillis(), count: lines.getResults().length,
    glass: { left: f.left, width: f.width, bottom: f.bottom, height: f.height, depth: f.depth, side: f.side },
    seasons: result.seasons.map((s) => ({ label: s.label, detail: s.detail, share: s.share, month: new Date(s.instant.cameraTime).getUTCMonth(), elevation: s.instant.sun.elevation * 180 / Math.PI,
      heights: s.columns.map((c) => c.height), profile: s.profile === null ? null : s.profile * 180 / Math.PI, gamma: s.gamma * 180 / Math.PI })) };
})()`;
const lines = (count = 1, index = 0): Promise<Lines> => page.evaluate<Lines>(READ(count, index));

/** The window piece: at (x, y), `angle`, 150 wide and PIECE_HEIGHT high from the ground, the switch on. */
const windowScript = (x: number, y: number, angle: number): string => `
  home.setSelectedLevel(level(0));
  const win = new HomeDoorOrWindow(pieces.find((p) => p.getName() === 'Window'));
  win.setX(${x}); win.setY(${y}); win.setAngle(${angle}); win.setWidth(150); win.setElevation(0); win.setHeight(${PIECE_HEIGHT});
  home.addPieceOfFurniture(win);
  ShadowLinesModel.setOn(home, true);`;

/**
 * Adds, to the page's home, a box 700 cm wide and 10 thick turned as the window `index` of the lines, its underside `rise` cm over the glass's head, reaching `reach` cm out from the
 * glass's outer plane (and 2 cm back of it); returns the world point of the glass's centre on that plane and the outward normal.
 */
async function overhang(index: number, reach: number, rise: number): Promise<{ plane: number[]; normal: number[]; top: number }> {
  await page.evaluate(READ(1, index));
  return page.evaluate<{ plane: number[]; normal: number[]; top: number }>(`(() => {
    const home = window.application.getHomes()[0];
    const level0 = home.getLevels()[0];
    const pieces = [];
    for (const category of window.application.getUserPreferences().getFurnitureCatalog().getCategories()) pieces.push(...category.getFurniture());
    const win = home.getFurniture().filter((p) => p instanceof HomeDoorOrWindow)[${index}];
    const f = ${VIEW}.lighting.getShadowLines().getResults()[${index}].frame;
    const normal = [f.front[0] * f.side, f.front[1] * f.side];
    const u = f.left + f.width / 2;
    const plane = [win.getX() + f.right[0] * u + f.front[0] * f.depth, win.getY() + f.right[1] * u + f.front[1] * f.depth];
    const top = f.bottom + f.height;
    const box = new HomePieceOfFurniture(pieces.find((p) => p.getName() === 'Box'));
    box.setWidth(700); box.setDepth(${reach + 2}); box.setHeight(10); box.setWidthInPlan(700); box.setDepthInPlan(${reach + 2}); box.setHeightInPlan(10);
    box.setAngle(win.getAngle());
    box.setX(plane[0] + normal[0] * ${reach - 2} / 2); box.setY(plane[1] + normal[1] * ${reach - 2} / 2);
    box.setElevation(top + ${rise}); box.setColor(0x808080);
    home.addPieceOfFurniture(box);
    return { plane, normal, top };
  })()`);
}

/** What a test measured, kept as an annotation of its report. */
const note = (name: string, value: string): void => { test.info().annotations.push({ type: name, description: value }); };
const mean = (values: number[]): number => values.reduce((sum, v) => sum + v, 0) / values.length;
const within = (measured: number, expected: number, message: string): void => {
  expect(Math.abs(measured - expected), `${message}: ${measured} cm, expected ${expected} cm`).toBeLessThanOrEqual(2);
};
const TAN = (degrees: number): number => Math.tan(degrees * Math.PI / 180);

test('the owner\'s formula: 98 cm over a glass 200 cm high (the underside at the head) at 49.6 N: summer 100 % shaded (the line at the sill), winter 98 tan(16.96) = 29.9 cm under the head, 15 %', async () => {
  await reset(page);
  await setSkyClock(page, '2026-06-21T12:00', LUX);
  await build(page, windowScript(300, 400, Math.PI));
  await page.evaluate(READ(1, 0));
  await overhang(0, 98, 0);
  const result = await lines();
  within(result.glass.height, 200, 'the glass');
  const [summer, winter] = result.seasons;
  expect(Math.round(summer.elevation * 100) / 100, 'the summer noon').toBeCloseTo(63.84, 1);
  expect(summer.heights.length, 'at least 9 columns').toBeGreaterThanOrEqual(9);
  note('glass height', result.glass.height.toFixed(2));
  note('summer line, columns (cm over the sill; expected 0)', summer.heights.map((h) => h.toFixed(2)).join(' '));
  for (const h of summer.heights) within(h, 0, 'the summer line, at the sill');
  expect(summer.label).toBe('Summer 100 % shaded ?');
  const expected = result.glass.height - 98 * TAN(16.96);
  note('winter line, mean of the columns (expected ' + expected.toFixed(2) + ')', mean(winter.heights).toFixed(2));
  for (const h of winter.heights) within(h, expected, 'the winter line');
  expect(winter.label).toBe('Winter 15 % shaded ?');
  expect(winter.detail).toMatch(/^Winter 12:3\d · sun 17\.0° · az 18[01]\.\d° · profile 17\.0° · 15 % shaded$/);
  expect(summer.detail).toMatch(/^Summer 13:3\d · sun 63\.8° · az 18[01]\.\d° · profile 63\.8° · 100 % shaded$/);
  expect(winter.gamma + 360 === 360 || Math.abs(Math.abs(winter.gamma) - 180) < 0.1 || Math.abs(winter.gamma) < 0.1, 'the wall faces the sun').toBe(true);
});

test('a wall turned 30 degrees off south: the line follows the profile angle, tan(omega) = tan(elevation) / cos(30), within 2 cm', async () => {
  await reset(page);
  await setSkyClock(page, '2026-06-21T12:00', LUX);
  await build(page, windowScript(300, 400, Math.PI + 30 * Math.PI / 180));
  await overhang(0, 98, 0);
  const result = await lines();
  const winter = result.seasons[1];
  expect(Math.abs(winter.gamma), 'gamma').toBeGreaterThan(29.9);
  expect(Math.abs(winter.gamma), 'gamma').toBeLessThan(30.1);
  const omega = Math.atan(TAN(winter.elevation) / Math.cos(30 * Math.PI / 180));
  expect(winter.profile, 'the profile angle (degrees)').toBeCloseTo(omega * 180 / Math.PI, 1);
  const expected = result.glass.height - 98 * Math.tan(omega);
  within(expected, result.glass.height - 34.6, 'by hand: 98 x 0.3061 / 0.866 is 34.6 cm');
  note('30 degrees: winter line, mean (expected ' + expected.toFixed(2) + ')', mean(winter.heights).toFixed(2));
  for (const h of winter.heights) within(h, expected, 'the winter line off south');
  expect(winter.detail).toMatch(/profile 19\.\d°/);
});

test('southern hemisphere (33.9 S, a wall facing north): summer is the December solstice noon, the line is L tan(omega) under the head as above', async () => {
  await reset(page);
  await setSkyClock(page, '2026-06-21T12:00', CAPE_TOWN);
  await build(page, windowScript(300, 400, 0));
  await overhang(0, 98, 0);
  const result = await lines();
  const [summer, winter] = result.seasons;
  expect(summer.month, 'summer is December').toBe(11);
  expect(winter.month, 'winter is June').toBe(5);
  // the noon sun is 79.5 degrees high in the north in December, 32.7 in June
  expect(summer.elevation).toBeGreaterThan(79.3);
  expect(summer.elevation).toBeLessThan(79.8);
  expect(winter.elevation).toBeGreaterThan(32.5);
  expect(winter.elevation).toBeLessThan(32.9);
  for (const h of summer.heights) within(h, 0, 'December: all the glass in shade');
  const expected = result.glass.height - 98 * TAN(winter.elevation);
  note('33.9 S: winter (June) line, mean (expected ' + expected.toFixed(2) + ')', mean(winter.heights).toFixed(2));
  note('33.9 S: summer elevation', summer.elevation.toFixed(2));
  for (const h of winter.heights) within(h, expected, 'June: the winter line');
  expect(summer.label).toBe('Summer 100 % shaded ?');
  expect(winter.label).toMatch(/^Winter 3\d % shaded \?$/);
});

/**
 * The edge the 3D view renders on the white board at the glass's plane, at the column x, in cm of elevation: the luminance each 0.5 cm from 6 to 246 cm as seen from 360 cm away,
 * the lit plateau below the edge and the shaded above it (`near` is the line to find, only to choose them): the edge is where the luminance crosses their mean.
 */
async function renderedEdge(x: number, plane: number, near: number): Promise<number> {
  await setCamera(page, 'observer', x, plane + 360, 125, Math.PI, 0);
  const elevations: number[] = [];
  for (let e = 6; e <= 246; e += 0.5) elevations.push(e);
  const values = await lumAt(page, elevations.map((e) => [x, e, plane + 0.05]));
  const mean = (from: number, to: number): number => {
    const some = values.filter((_, i) => elevations[i] >= from && elevations[i] <= to);
    return some.reduce((sum, v) => sum + v, 0) / some.length;
  };
  const middle = (mean(Math.max(6, near - 25), Math.max(8, near - 10)) + mean(near + 10, near + 20)) / 2;
  for (let i = 1; i < values.length; i++) {
    if (elevations[i] > near - 10 && values[i - 1] >= middle && values[i] < middle) {
      return elevations[i - 1] + (values[i - 1] - middle) / (values[i - 1] - values[i]) * 0.5;
    }
  }
  throw new Error(`no shadow edge near ${near}`);
}

test('the lines agree with the shadow the view renders at the same instant, within 2 cm: a white board in the glass\'s plane beside the window, the summer and the winter noon', async () => {
  await reset(page);
  await setSkyClock(page, '2026-06-21T12:00', LUX);
  await build(page, windowScript(300, 400, Math.PI));
  const before = await lines();
  // the window is moved so that the glass's outer plane is the plane y = 405.05 (the board's face, where the render is read), the overhang 25 cm over the head
  const move = await page.evaluate<number>(`(() => {
    const home = window.application.getHomes()[0];
    const win = home.getFurniture()[0];
    const plane = win.getY() + Math.cos(win.getAngle()) * ${before.glass.depth};
    win.setY(win.getY() + 405.05 - plane);
    return win.getY();
  })()`);
  expect(move).toBeGreaterThan(0);
  await build(page, `
    const board = new HomePieceOfFurniture(pieces.find((p) => p.getName() === 'Box'));
    board.setWidth(500); board.setDepth(2); board.setHeight(300); board.setWidthInPlan(500); board.setDepthInPlan(2); board.setHeightInPlan(300);
    board.setX(300); board.setY(404.05); board.setElevation(0); board.setColor(0xFFFFFF);
    home.addPieceOfFurniture(board);`);
  const placed = await overhang(0, 98, 25);
  expect(Math.abs(placed.plane[1] - 405.05), 'the glass plane is the board\'s face').toBeLessThan(0.05);
  const result = await lines();
  // the column 100 cm from the window's middle: beyond its frame, on the board, under the 700 cm box
  for (const [index, season] of [[0, 'summer'], [1, 'winter']] as const) {
    const line = result.glass.bottom + result.seasons[index].heights[Math.floor(result.seasons[index].heights.length / 2)];
    await setSkyClock(page, season === 'summer' ? '2026-06-21T13:37:18' : '2026-12-21T12:33:33', LUX);
    const rendered = await renderedEdge(400, 405.05, line);
    note(`rendered edge, ${season} (line ${line.toFixed(2)})`, rendered.toFixed(2));
    within(rendered, line, `${season}: the rendered edge against the line (${line.toFixed(1)} cm)`);
  }
});

test('a room ceiling is an overhang: a terrace drawn as a room (its ceiling shown, one-sided, facing down) shades the glass as the formula says and as the view renders it, within 2 cm', async () => {
  await reset(page);
  await setSkyClock(page, '2026-06-21T12:00', LUX);
  await build(page, windowScript(300, 400, Math.PI));
  const before = await lines();
  await page.evaluate(`(() => {
    const home = window.application.getHomes()[0];
    const win = home.getFurniture()[0];
    const plane = win.getY() + Math.cos(win.getAngle()) * ${before.glass.depth};
    win.setY(win.getY() + 405.05 - plane);
  })()`);
  await build(page, `
    const board = new HomePieceOfFurniture(pieces.find((p) => p.getName() === 'Box'));
    board.setWidth(500); board.setDepth(2); board.setHeight(300); board.setWidthInPlan(500); board.setDepthInPlan(2); board.setHeightInPlan(300);
    board.setX(300); board.setY(404.05); board.setElevation(0); board.setColor(0xFFFFFF);
    home.addPieceOfFurniture(board);
    home.setSelectedLevel(level(0));
    const terrace = new Room([[-200, 405.05], [1000, 405.05], [1000, 503.05], [-200, 503.05]]);
    terrace.setFloorColor(0xFFFFFF); terrace.setCeilingVisible(true);
    home.addRoom(terrace);
    // the house's room on the other side of the wall: rooms on both sides, the house's ceiling hidden as the owner draws it, the terrace's shown: no wall tells them apart, the back (the south) is outside
    const inside = new Room([[-200, 5], [1000, 5], [1000, 395], [-200, 395]]);
    inside.setFloorColor(0xFFFFFF); inside.setCeilingVisible(false);
    home.addRoom(inside);`);
  const result = await lines();
  // the ceiling of Level 0 is 250 cm up, 50 over the head: the summer edge is 250 - 98 tan(63.84) = 49.1, the winter edge 250 - 29.9 is over the head
  const [summer, winter] = result.seasons;
  const expected = 250 - 98 * TAN(summer.profile ?? 0);
  note('terrace ceiling: summer line, mean (expected ' + expected.toFixed(2) + ')', mean(summer.heights).toFixed(2));
  for (const h of summer.heights) within(h, expected - result.glass.bottom, 'the summer line under the ceiling');
  expect(winter.share, 'the winter sun passes under a ceiling 50 cm over the head').toBe(0);
  const line = result.glass.bottom + summer.heights[Math.floor(summer.heights.length / 2)];
  await setSkyClock(page, '2026-06-21T13:37:18', LUX);
  const rendered = await renderedEdge(400, 405.05, line);
  note('terrace ceiling: rendered edge (line ' + line.toFixed(2) + ')', rendered.toFixed(2));
  within(rendered, line, 'the rendered edge against the line under the room ceiling');
});

test('the switch: off, nothing is built; on, a group of ribbons and labels is in the scene; off again, it is gone and the scene is as it was', async () => {
  await reset(page);
  // the earlier tests left it on: a home is off until asked (tests/unit/page/HomeLighting.test.mjs), this one starts as a home that was never asked
  await page.evaluate(`ShadowLinesModel.setOn(window.application.getHomes()[0], false)`);
  await setSkyClock(page, '2026-06-21T12:00', LUX);
  await build(page, `home.setSelectedLevel(level(0));
    const win = new HomeDoorOrWindow(pieces.find((p) => p.getName() === 'Window'));
    win.setX(300); win.setY(400); win.setAngle(Math.PI); win.setWidth(150); win.setElevation(0); win.setHeight(${PIECE_HEIGHT});
    home.addPieceOfFurniture(win);`);
  const state = (): Promise<{ lines: boolean; group: boolean; children: number; property: string | null }> => page.evaluate(`(() => {
    const view = ${VIEW};
    const scene = view.lighting.threeScene.scene;
    return { lines: view.lighting.getShadowLines() !== null, group: scene.getObjectByName('shadow-lines') !== undefined, children: scene.children.length,
      property: window.application.getHomes()[0].getProperty(ShadowLinesModel.PROPERTY) };
  })()`);
  const off = await state();
  expect(off).toMatchObject({ lines: false, group: false, property: null });
  await page.evaluate(`ShadowLinesModel.setOn(window.application.getHomes()[0], true)`);
  const result = await lines();
  expect(result.seasons.length).toBe(2);
  const on = await state();
  expect(on).toMatchObject({ lines: true, group: true, property: 'on' });
  expect(on.children, 'the group is the one new child').toBe(off.children + 1);
  await page.evaluate(`ShadowLinesModel.setOn(window.application.getHomes()[0], false)`);
  await page.evaluate(`new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))`);
  expect(await state()).toEqual(off);
});

test('three windows of one model share their pooled glass material: the switch on and then off leaves its side as it was (the side fan makes it double-sided only while it computes)', async () => {
  await reset(page);
  await page.evaluate(`ShadowLinesModel.setOn(window.application.getHomes()[0], false)`);
  await setSkyClock(page, '2026-06-21T12:00', LUX);
  await build(page, `home.setSelectedLevel(level(0));
    for (const x of [300, 600, 900]) {
      const win = new HomeDoorOrWindow(pieces.find((p) => p.getName() === 'Window'));
      win.setX(x); win.setY(400); win.setAngle(Math.PI); win.setWidth(150); win.setElevation(0); win.setHeight(${PIECE_HEIGHT});
      home.addPieceOfFurniture(win);
    }`);
  /** The pooled glass materials of the windows' panes (transparent, no shadow cast), each with the number of meshes that use it, and its side. */
  const glass = (): Promise<{ side: number; meshes: number }[]> => page.evaluate(`(() => {
    const found = new Map();
    ${VIEW}.lighting.threeScene.scene.traverse((o) => {
      let own = false;
      for (let p = o; p !== null; p = p.parent) own = own || p.name === 'shadow-lines';
      if (!o.isMesh || o.castShadow || own) return;
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        if (m.transparent) { const e = found.get(m.id) || { id: m.id, side: m.side, meshes: 0 }; e.meshes++; found.set(m.id, e); }
      }
    });
    return Array.from(found.values()).map((e) => ({ side: e.side, meshes: e.meshes }));
  })()`);
  const before = await glass();
  expect(before.some((m) => m.meshes >= 2), 'a glass material is shared by the panes of the windows').toBe(true);
  await page.evaluate(`ShadowLinesModel.setOn(window.application.getHomes()[0], true)`);
  const result = await lines(3, 2);
  expect(result.count).toBe(3);
  expect(await glass(), 'on: the sides are those of before').toEqual(before);
  await page.evaluate(`ShadowLinesModel.setOn(window.application.getHomes()[0], false)`);
  await page.evaluate(`new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))`);
  expect(await glass(), 'off again: the same').toEqual(before);
});

test('12 windows are computed in under 300 ms (the time of the last computation is read from the lines)', async () => {
  await reset(page);
  await setSkyClock(page, '2026-06-21T12:00', LUX);
  const windows = Array.from({ length: 12 }, (_, i) => `{ const w = new HomeDoorOrWindow(pieces.find((p) => p.getName() === 'Window'));
    w.setX(${150 + 200 * i}); w.setY(400); w.setAngle(Math.PI); w.setWidth(150); w.setElevation(0); w.setHeight(${PIECE_HEIGHT}); home.addPieceOfFurniture(w); }`).join('\n');
  await build(page, `home.setSelectedLevel(level(0)); ${windows}
    const roof = new HomePieceOfFurniture(pieces.find((p) => p.getName() === 'Box'));
    roof.setWidth(2600); roof.setDepth(150); roof.setHeight(10); roof.setWidthInPlan(2600); roof.setDepthInPlan(150); roof.setHeightInPlan(10);
    roof.setX(1200); roof.setY(450); roof.setElevation(210); roof.setColor(0x808080); home.addPieceOfFurniture(roof);
    ShadowLinesModel.setOn(home, true);`);
  const result = await lines(12, 11);
  expect(result.count).toBe(12);
  test.info().annotations.push({ type: 'compute 12 windows (ms)', description: String(result.millis) });
  expect(result.millis, `12 windows: ${result.millis} ms`).toBeLessThan(300);
  // the last window sees the roof like the first: winter share under a roof 0 cm over the head
  expect(result.seasons[1].heights.length).toBeGreaterThanOrEqual(9);
});
