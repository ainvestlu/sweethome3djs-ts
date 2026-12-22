// The generated vegetation in the 3D view (the vegetation plan, Task 2; design: docs/superpowers/specs/2026-12-22-vegetation-design.md): the settings group of the bar
// and its counts (S2), the setting kept in the saved home and absent from an old one (S2, S6), plants that are never picked (S5), the trees' shadows and the speed
// (S5, S7), and the bioclimatic home whose south window sees the same light with or without the plants (S3.5, rulings V16 and P-V17). Every test writes a fixed seed
// and the Grass ground itself (ruling V13), and waits on the vegetation's own counters, never on a delay (ruling V18). The tests share one page, in order (fix round 1 of
// Task 2: the page loads once), and read their pixels from the drawing buffer of a frame they draw themselves, not from screenshots.
import { test, expect, type BrowserContext, type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { snapshotDataDir } from './support/data-dir';
import { attachGuards, EN_404_PATHS, type Guards } from './support/guards';
import { fixtureBytes, zipOf } from './support/home-fixture';
import { LOW, nextFrames, setCamera, setLightingSettings, setSkyClock, type Place } from './support/scene-page';

const VIEW = 'window.application.getHomeController(window.application.getHomes()[0]).getHomeController3D().getView()';
const HOME = 'window.application.getHomes()[0]';

/** What the vegetation reports (HomeVegetation.Info). */
interface Counts { tufts: number; flowers: number; bushes: number; trees: number; models: string; layouts: number; rebuilds: number; layoutMs: number }
interface Render { programs: number; calls: number; triangles: number; vegetation: Counts | null }
interface Plant { kind: string; x: number; y: number; height: number; variant: number }
interface Point { x: number; y: number }

const RUN_DIR = process.env.RENDER_E2E_RUN_DIR;
if (RUN_DIR === undefined || RUN_DIR === '') {
  throw new Error('RENDER_E2E_RUN_DIR is not set: run the suite with `npm run e2e` (playwright.config.ts sets it)');
}
const DATA_DIR = path.join(RUN_DIR, 'data');
const PROPERTY = 'sweethome3djs-ts.vegetation';

test.describe.configure({ mode: 'serial' });

let context: BrowserContext;
let page: Page;
let guards: Guards;
const answers: string[] = [];
/** Puts the run's data/ back as this file found it (the preferences file the page writes included): the other specs share it. */
let restoreData: () => void;

test.beforeAll(async ({ browser, baseURL, locale }) => {
  restoreData = snapshotDataDir();
  context = await browser.newContext({ baseURL, locale, viewport: { width: 700, height: 632 } });
  page = await context.newPage();
  guards = await attachGuards(page, EN_404_PATHS);
  page.on('dialog', async (dialog) => {
    const answer = answers.shift();
    if (dialog.type() === 'prompt' && answer !== undefined) {
      await dialog.accept(answer);
    } else {
      guards.dialogs.push(`${dialog.type()}: ${dialog.message()}`);
      await dialog.dismiss();
    }
  });
  await setLightingSettings(page, LOW);
  await page.goto('/');
  await expect(page.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'application').getHomes().length)).toBe(1);
  await expect.poll(() => page.evaluate(`(() => { const t = ${HOME}.getEnvironment().getGroundTexture(); return t === null ? null : t.getCatalogId(); })()`)).toBe('polyhaven#leafy_grass');
});

test.afterAll(async () => {
  await context.close();
  restoreData();
});

const vegetation = async (): Promise<Counts> => {
  const info = await page.evaluate<Render>(`${VIEW}.canvas3D.getRenderInfo()`);
  if (info.vegetation === null) throw new Error('the view has no lighting');
  return info.vegetation;
};
const renderInfo = (): Promise<Render> => page.evaluate<Render>(`${VIEW}.canvas3D.getRenderInfo()`);
const total = (c: Counts): number => c.tufts + c.flowers + c.bushes + c.trees;

/** Writes the setting text (null: none) and returns when a layout was computed for it (the vegetation's `layouts` rose) and the frame is drawn. */
async function setPlants(text: string | null): Promise<Counts> {
  const before = (await vegetation()).layouts;
  await page.evaluate(`${HOME}.setProperty(${JSON.stringify(PROPERTY)}, ${JSON.stringify(text)})`);
  if (text !== null && !text.startsWith('off')) {
    await expect.poll(async () => (await vegetation()).layouts, 'a layout for the new setting').toBeGreaterThan(before);
  }
  await nextFrames(page);
  return vegetation();
}

/** Sets the quality of the lighting for the rest of the page's life and returns when it is drawn. */
async function setQuality(quality: 'low' | 'medium' | 'high'): Promise<void> {
  await page.evaluate(`${VIEW}.lighting.applySettings({ quality: '${quality}', toneMapping: 'neutral', sky: 'realistic' })`);
  await nextFrames(page);
}

/** Empties the home (walls, rooms, pieces), turns the plants off and stops the aerial camera following the home's contents. */
async function clearHome(): Promise<void> {
  await page.evaluate(`(() => { const home = ${HOME};
    home.setCamera(home.getTopCamera());
    window.application.getHomeController(home).getHomeController3D().topCameraState.setAerialViewCenteredOnSelectionEnabled(false);
    home.getWalls().forEach((w) => home.deleteWall(w)); home.getRooms().forEach((r) => home.deleteRoom(r));
    home.getFurniture().forEach((p) => home.deletePieceOfFurniture(p)); home.setSelectedItems([]); })()`);
  await setPlants('off 1');
}

/** A 600 x 400 house at the origin, its south wall at y = 400, and a room in it. */
const BUILD_HOUSE = `(() => {
  const home = ${HOME};
  [[0, 0, 600, 0], [600, 0, 600, 400], [600, 400, 0, 400], [0, 400, 0, 0]].forEach((w) => home.addWall(new Wall(w[0], w[1], w[2], w[3], 10, 250)));
  home.addRoom(new Room([[5, 5], [595, 5], [595, 395], [5, 395]]));
})()`;

/** Adds the catalogue's Box at (x, y) (plan centimetres). */
const addBox = (x: number, y: number): Promise<unknown> => page.evaluate(`(() => { const home = ${HOME};
  const box = new HomePieceOfFurniture(window.application.getUserPreferences().getFurnitureCatalog().getCategories().flatMap((c) => c.getFurniture()).find((p) => p.getName() === 'Box'));
  box.setX(${x}); box.setY(${y}); home.addPieceOfFurniture(box); })()`);

/** The plants the layout gives for the home now, at `quality` (the view draws exactly these). */
const planOf = (seed: number, density: string, quality: string, woody = true): Promise<Plant[]> =>
  page.evaluate(`VegetationLayout.plan(VegetationLayout.inputOf(${HOME}), ${seed}, '${density}', '${quality}', ${woody})`);

/** The client point of the world point (plan x, height, plan y) in the picture last drawn. */
const project = (x: number, up: number, y: number): Promise<Point> => page.evaluate(`(() => {
  const camera = ${VIEW}.canvas3D.camera;
  const rect = document.getElementById('home-3D-view').getBoundingClientRect();
  const m = camera.matrixWorldInverse.elements, p = camera.projectionMatrix.elements;
  const view = [m[0] * ${x} + m[4] * ${up} + m[8] * ${y} + m[12], m[1] * ${x} + m[5] * ${up} + m[9] * ${y} + m[13], m[2] * ${x} + m[6] * ${up} + m[10] * ${y} + m[14]];
  const clip = [0, 1, 3].map((r) => p[r] * view[0] + p[r + 4] * view[1] + p[r + 8] * view[2] + p[r + 12]);
  return { x: rect.left + (clip[0] / clip[2] + 1) / 2 * rect.width, y: rect.top + (1 - clip[1] / clip[2]) / 2 * rect.height };
})()`);

/**
 * Draws a frame in the page and reads the drawing buffer: the mean luminance of the block of 7 x 7 pixels around each client point (an error for a point outside
 * the picture), and, when `rows` is given, the luminance of every pixel of the rows [rows[0], rows[1]) of the picture, as fractions of its height from the top.
 */
async function read(points: Point[], rows: [number, number] | null = null): Promise<{ values: number[]; lum: number[]; digest: number }> {
  return page.evaluate(`(() => {
    const canvas3D = ${VIEW}.canvas3D;
    canvas3D.drawScene();
    const gl = canvas3D.renderer.getContext();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
    const px = new Uint8Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
    const lumAt = (bx, by) => { const i = (by * w + bx) * 4; return 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]; };
    const rect = document.getElementById('home-3D-view').getBoundingClientRect();
    const values = ${JSON.stringify(points)}.map((p) => {
      const bx = Math.round((p.x - rect.left) / rect.width * w), by = Math.round(h - (p.y - rect.top) / rect.height * h);
      if (bx < 3 || by < 3 || bx >= w - 3 || by >= h - 3) throw new Error('the point is out of the picture: ' + JSON.stringify(p));
      let sum = 0;
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) sum += lumAt(bx + dx, by + dy);
      return sum / 49;
    });
    const rows = ${JSON.stringify(rows)};
    const lum = [];
    if (rows !== null) {
      for (let y = Math.floor(h * rows[0]); y < Math.floor(h * rows[1]); y++) for (let x = 0; x < w; x++) lum.push(Math.round(lumAt(x, h - 1 - y)));
    }
    let digest = 2166136261;
    for (let i = 0; i < px.length; i++) digest = Math.imul(digest ^ px[i], 16777619);
    return { values, lum, digest: digest >>> 0 };
  })()`);
}

/** The fraction of the pixels of two readings that are within `levels` of each other. */
function within(a: number[], b: number[], levels: number): number {
  expect(a.length, 'the same number of pixels').toBe(b.length);
  expect(a.length, 'pixels were read').toBeGreaterThan(0);
  return a.filter((v, i) => Math.abs(v - b[i]) <= levels).length / a.length;
}

const openSettings = async (): Promise<void> => {
  if (await page.locator('.lighting-bar-menu:not(.lighting-bar-location-panel)').isHidden()) await page.locator('.lighting-bar-settings').click();
};
const vegetationRadio = (value: string): ReturnType<Page['locator']> => page.locator(`.lighting-bar-vegetation input[value="${value}"]`);
const settingText = (): Promise<string | null> => page.evaluate(`${HOME}.getProperty(${JSON.stringify(PROPERTY)})`);

test('S2: the bar\'s Vegetation group sets None, Sparse, Normal and Dense and New layout, with the counts following (within Low\'s caps); the Trees and bushes box (ruling GW-1) is off for a new home and adds them; the new home starts at Normal, not modified', async () => {
  expect(await page.evaluate(`${HOME}.isModified()`), 'the default garden does not mark a new home modified').toBe(false);
  expect(await settingText(), 'a new home: grass and flowers, no trees and bushes (ruling GW-1)').toMatch(/^normal [1-9][0-9]*$/);
  await page.evaluate(BUILD_HOUSE);
  await setPlants('normal 1');
  await openSettings();
  await expect(page.locator('.lighting-bar-vegetation legend')).toHaveText('Vegetation');
  await expect(vegetationRadio('normal')).toBeChecked();
  const woodyBox = page.locator('.lighting-bar-woody');
  await expect(page.locator('.lighting-bar-vegetation label', { has: woodyBox })).toHaveText('Trees and bushes');
  await expect(woodyBox).not.toBeChecked();
  await expect(woodyBox).toBeEnabled();
  const grass = await vegetation();
  expect([grass.tufts > 0, grass.flowers > 0, grass.bushes, grass.trees], 'grass and flowers only').toEqual([true, true, 0, 0]);
  await woodyBox.check();
  expect(await settingText()).toBe('normal 1 woody');
  await expect.poll(async () => (await vegetation()).trees).toBeGreaterThan(0);
  // the grass did not move: the grass-only plan is the woody plan's tufts and flowers, place for place, and the counts drawn are theirs
  const grassPlan = await planOf(1, 'normal', 'low', false);
  expect(grassPlan.length).toBeGreaterThan(0);
  expect((await planOf(1, 'normal', 'low', true)).filter((p) => p.kind === 'tuft' || p.kind === 'flower')).toEqual(grassPlan);
  const woodyCounts = await vegetation();
  expect([woodyCounts.tufts, woodyCounts.flowers]).toEqual([grassPlan.filter((p) => p.kind === 'tuft').length, grassPlan.filter((p) => p.kind === 'flower').length]);
  expect([grass.tufts, grass.flowers]).toEqual([woodyCounts.tufts, woodyCounts.flowers]);
  const normal = await vegetation();
  expect([normal.tufts, normal.flowers, normal.bushes, normal.trees].every((n) => n > 0), 'every kind grows at Low').toBe(true);
  expect(normal.tufts).toBeLessThanOrEqual(1500);
  expect(normal.flowers).toBeLessThanOrEqual(150);
  expect(normal.bushes).toBeLessThanOrEqual(30);
  expect(normal.trees).toBeLessThanOrEqual(8);
  expect(normal.models).toBe('procedural');
  await vegetationRadio('dense').check();
  await expect.poll(async () => (await vegetation()).tufts).toBeGreaterThan(normal.tufts);
  expect(await settingText()).toBe('dense 1 woody');
  expect(await page.evaluate(`${HOME}.isModified()`)).toBe(true);
  await vegetationRadio('sparse').check();
  await expect.poll(async () => total(await vegetation())).toBeLessThan(total(normal));
  await vegetationRadio('dense').check();
  await expect.poll(async () => (await vegetation()).tufts).toBeGreaterThan(normal.tufts);
  // New layout: another seed with the density kept, and the first tuft is elsewhere
  const firstTuft = async (seed: number): Promise<Point> => {
    const tuft = (await planOf(seed, 'dense', 'low')).find((p) => p.kind === 'tuft');
    if (tuft === undefined) throw new Error('no tuft');
    return { x: tuft.x, y: tuft.y };
  };
  const first = await firstTuft(1);
  const layouts = (await vegetation()).layouts;
  await page.locator('.lighting-bar-new-layout').click();
  await expect.poll(() => settingText()).toMatch(/^dense (?!1 )[1-9][0-9]* woody$/);
  await expect.poll(async () => (await vegetation()).layouts).toBeGreaterThan(layouts);
  const seed = Number((await settingText())?.split(' ')[1]);
  expect(await firstTuft(seed), 'the first tuft moved with the seed').not.toEqual(first);
  // None: nothing is drawn, the seed is kept, the button is off
  await vegetationRadio('off').check();
  await expect.poll(async () => total(await vegetation())).toBe(0);
  expect(await settingText()).toBe(`off ${seed} woody`);
  await expect(woodyBox).toBeDisabled();
  await expect(page.locator('.lighting-bar-new-layout')).toBeDisabled();
  await vegetationRadio('normal').check();
  await expect.poll(async () => total(await vegetation())).toBeGreaterThan(0);
  expect(await settingText()).toBe(`normal ${seed} woody`);
  await expect(woodyBox).toBeEnabled();
  await page.keyboard.press('Escape');
});

test('S5: a pick passes through the plants: over a bush the aerial pick answers the ground and a click with 3D editing on selects nothing (one on the wall behind the plants selects it); over a tree it answers the box behind it', async () => {
  await clearHome();
  await page.evaluate(BUILD_HOUSE);
  await setPlants('dense 3 woody');
  const plan = await planOf(3, 'dense', 'low');
  const bush = plan.find((p) => p.kind === 'bush');
  const tree = plan.filter((p) => p.kind === 'tree').sort((a, b) => b.height - a.height)[0];
  if (bush === undefined || tree === undefined) throw new Error('seed 3 gives no tree or no bush');
  /** The pick at a client point: whether it answers the same shape as the ground at `aside`, whether it is a home item, and that item's name. */
  const pick = (at: Point, aside: Point): Promise<{ ground: boolean; shape: boolean; item: string | null }> => page.evaluate(`(() => {
    const view = ${VIEW};
    const a = view.canvas3D.getClosestShapeAt(${at.x}, ${at.y}), b = view.canvas3D.getClosestShapeAt(${aside.x}, ${aside.y});
    const item = view.getClosestItemAt(${at.x}, ${at.y});
    return { ground: a !== null && a === b, shape: a !== null, item: item === null ? null : item.getName() };
  })()`);
  // aerial camera over the bush
  await setCamera(page, 'top', bush.x, bush.y + 500, 1400, Math.PI, 1.1);
  const onBush = await project(bush.x, 40, bush.y);
  const aside = await project(bush.x + 300, 0, bush.y);
  const withBush = (await read([onBush])).values[0];
  const bushPick = await pick(onBush, aside);
  expect(bushPick, 'over a bush the pick answers the ground\'s shape').toEqual({ ground: true, shape: true, item: null });
  await setPlants('off 3');
  const withoutBush = (await read([onBush])).values[0];
  expect(Math.abs(withBush - withoutBush), `the bush is drawn at the probed pixel (${withBush.toFixed(1)} with, ${withoutBush.toFixed(1)} without)`).toBeGreaterThan(8);
  await setPlants('dense 3 woody');
  // a click selects in the 3D view only with 3D editing on (ruling M2 of the final review): the preference is saved by the editor to the server's data folder,
  // which the next spec would read, so the save is answered here, not made, and the preference is put back after
  const SAVE = /writeData\.php\?path=userPreferences\.json/;
  await page.route(SAVE, (route) => route.fulfill({ status: 200, body: '' }));
  await page.evaluate(() => { Reflect.get(window, 'application').getUserPreferences().setEditingIn3DViewEnabled(true); });
  await page.evaluate(`${HOME}.setSelectedItems([])`);
  await page.mouse.click(onBush.x, onBush.y);
  await nextFrames(page);
  expect(await page.evaluate(`${HOME}.getSelectedItems().length`), 'a click on the bush over the ground selects nothing').toBe(0);
  // the control: the same click on the house's south wall, through the plants in front of it, selects that wall
  const onWall = await project(300, 125, 405);
  await page.mouse.click(onWall.x, onWall.y);
  await nextFrames(page);
  expect(await page.evaluate(`${HOME}.getSelectedItems().map((item) => item.constructor.name)`), 'a click on the wall selects it').toEqual(['Wall']);
  await page.evaluate(`${HOME}.setSelectedItems([])`);
  await page.evaluate(() => { Reflect.get(window, 'application').getUserPreferences().setEditingIn3DViewEnabled(false); });
  await page.unroute(SAVE);
  // aerial camera low behind the tree line: the ray through the tree's body reaches the ground beyond it, where the box stands
  await setCamera(page, 'top', tree.x, tree.y + 2500, 800, Math.PI, 0.31);
  const body = await project(tree.x, tree.height * 0.6, tree.y);
  const ground = await page.evaluate<Point>(`(() => {
    const e = ${VIEW}.canvas3D.camera.matrixWorld.elements;
    const t = e[13] / (e[13] - ${tree.height * 0.6});
    return { x: e[12] + t * (${tree.x} - e[12]), y: e[14] + t * (${tree.y} - e[14]) };
  })()`);
  expect(Math.hypot(ground.x - tree.x, ground.y - tree.y), 'the box stands more than twice the tree\'s height behind it, where the layout lets it').toBeGreaterThan(2 * tree.height);
  await addBox(ground.x, ground.y);
  await expect.poll(async () => (await vegetation()).trees).toBe((await planOf(3, 'dense', 'low')).filter((p) => p.kind === 'tree').length);
  expect((await planOf(3, 'dense', 'low')).some((p) => p.kind === 'tree' && p.x === tree.x && p.y === tree.y), 'the tree stands').toBe(true);
  await setCamera(page, 'top', tree.x, tree.y + 2500, 800, Math.PI, 0.31);
  const withTree = (await read([body])).values[0];
  expect(await pick(body, body), 'over the tree the pick answers the box').toMatchObject({ shape: true, item: 'Box' });
  await setPlants('off 3');
  const withoutTree = (await read([body])).values[0];
  expect(Math.abs(withTree - withoutTree), `the tree is drawn at the probed pixel (${withTree.toFixed(1)} with, ${withoutTree.toFixed(1)} without)`).toBeGreaterThan(8);
  await setPlants('dense 3 woody');
});

test('S5: at Medium a tree\'s shadow is at least 30 % darker than the ground 300 cm aside, at Low the two are within 5 %, and a piece added in the shadow leaves it as it was', async () => {
  await clearHome();
  await page.evaluate(BUILD_HOUSE);
  await addBox(7000, -7000);
  await addBox(-6000, 5000);
  await setQuality('medium');
  // a summer evening (the sun about 15 degrees up in the west-north-west): a tree's shadow is long enough to hold a piece 2.45 x the tree's height from it (its
  // margin, ruling FW-3), and points away from the equator's side, so that the tree is not in the piece's equator quarter (ruling FW-4)
  await setSkyClock(page, '2026-06-21T20:15');
  const sun = await page.evaluate<number[]>(`(() => { let s = null; ${VIEW}.canvas3D.threeScene.scene.traverse((o) => { if (o.isDirectionalLight) s = o; });
    const d = [s.position.x - s.target.position.x, s.position.y - s.target.position.y, s.position.z - s.target.position.z]; const n = Math.hypot(d[0], d[1], d[2]); return d.map((v) => v / n); })()`);
  expect(sun[1], 'the sun is up at 20:15 on 21 June').toBeGreaterThan(0.1);
  const horizontal = Math.hypot(sun[0], sun[2]);
  const reach = (t: Plant, fraction: number, aside = 0): Point => ({
    x: t.x - (sun[0] / sun[1]) * t.height * fraction + aside * (-sun[2] / horizontal), y: t.y - (sun[2] / sun[1]) * t.height * fraction + aside * (sun[0] / horizontal) });
  const FRACTIONS = [0.6, 0.7, 0.8];
  // the first seed of 1 to 40 with a broadleaf tree whose long shadow stays inside the built area and holds a piece 2.45 x the tree's height away, with no other
  // plant on the shadow or on the points 300 cm aside: nothing but the shadow tells the two points apart
  let seed = 0;
  let plan: Plant[] = [];
  let tree: Plant | undefined;
  for (let s = 1; s <= 40 && tree === undefined; s++) {
    const candidates = await planOf(s, 'dense', 'medium');
    const clear = (t: Plant, point: Point): boolean => candidates.every((q) => q === t || Math.hypot(q.x - point.x, q.y - point.y) > (q.kind === 'tuft' || q.kind === 'flower' ? 50 : 300));
    tree = candidates.filter((p) => p.kind === 'tree' && p.variant >= 0.3 && Math.hypot(reach(p, 0.85).x - p.x, reach(p, 0.85).y - p.y) >= 2.45 * p.height + 50
      && reach(p, 0.85).x > -6000 && reach(p, 0.85).x < 7000 && reach(p, 0.85).y > -7000 && reach(p, 0.85).y < 5000
      && FRACTIONS.every((f) => clear(p, reach(p, f)) && clear(p, reach(p, f, 300)))).sort((x, y) => y.height - x.height)[0];
    seed = s;
    plan = candidates;
  }
  if (tree === undefined) throw new Error('no seed of 1 to 40 gives a broadleaf tree with a clear shadow in the built area');
  await setPlants(`dense ${seed} woody`);
  const middle = reach(tree, 0.55);
  await setCamera(page, 'top', middle.x, middle.y + 1587, 2000, Math.PI, 0.9);
  const points = async (): Promise<Point[]> => Promise.all([...FRACTIONS.map((f) => reach(tree, f)), ...FRACTIONS.map((f) => reach(tree, f, 300))].map((p) => project(p.x, 0, p.y)));
  const shadowPoints = await points();
  const medium = (await read(shadowPoints)).values;
  for (const i of [0, 1, 2]) {
    expect(medium[i], `the shadow at ${FRACTIONS[i]} of its length (${medium[i].toFixed(1)}) against the ground 300 cm aside (${medium[i + 3].toFixed(1)})`).toBeLessThan(0.7 * medium[i + 3]);
  }
  await setQuality('low');
  const low = (await read(shadowPoints)).values;
  for (const i of [0, 1, 2]) {
    expect(Math.abs(low[i] / low[i + 3] - 1), `at Low, with no shadows, the two points are alike (${low[i].toFixed(1)}, ${low[i + 3].toFixed(1)})`).toBeLessThan(0.05);
  }
  await setQuality('medium');
  // a piece added in the shadow, more than twice the tree's height from it: the shadow nearer the tree is as it was
  await expect.poll(async () => (await vegetation()).trees, 'the Medium layout is drawn again').toBe(plan.filter((p) => p.kind === 'tree').length);
  // (the aerial camera follows a piece that is added: it is put back where it was before each reading)
  const reading = async (): Promise<number> => {
    await setCamera(page, 'top', middle.x, middle.y + 1587, 2000, Math.PI, 0.9);
    return (await read([await project(reach(tree, 0.3).x, 0, reach(tree, 0.3).y)])).values[0];
  };
  const before = await reading();
  const layouts = (await vegetation()).layouts;
  const far = reach(tree, 0.85);
  await addBox(far.x, far.y);
  await expect.poll(async () => (await vegetation()).layouts, 'the garden is laid out again around the piece').toBeGreaterThan(layouts);
  const planned = await planOf(seed, 'dense', 'medium');
  expect(planned.some((p) => p.kind === 'tree' && p.x === tree.x && p.y === tree.y && p.height === tree.height), 'the tree stands where it was').toBe(true);
  await expect.poll(async () => (await vegetation()).trees).toBe(planned.filter((p) => p.kind === 'tree').length);
  const after = await reading();
  expect(Math.abs(after - before), 'the shadow nearer the tree is as it was (within 2 levels)').toBeLessThanOrEqual(2);
});

test('S5, FW-2: at a grazing sun (Madrid, 21 June, 21:00, about 6° up) at Medium the house\'s own shadow, at least 10 % darker than the ground beside it, is kept with the plants on: the ground in it is no lighter than with the plants off', async () => {
  await clearHome();
  await page.evaluate(BUILD_HOUSE);
  // the plain ground of an old home: bushes and trees, no tufts or flowers to stand on the points (the Grass ground is put back at the end)
  await page.evaluate(`(() => { const environment = ${HOME}.getEnvironment(); window.groundBefore = environment.getGroundTexture(); environment.setGroundTexture(null); })()`);
  await setQuality('medium');
  await setSkyClock(page, '2026-06-21T21:00');
  const sun = await page.evaluate<number[]>(`(() => { let s = null; ${VIEW}.canvas3D.threeScene.scene.traverse((o) => { if (o.isDirectionalLight) s = o; });
    const d = [s.position.x - s.target.position.x, s.position.y - s.target.position.y, s.position.z - s.target.position.z]; const n = Math.hypot(d[0], d[1], d[2]); return d.map((v) => v / n); })()`);
  const elevation = Math.asin(sun[1]) * 180 / Math.PI;
  expect(elevation, 'the sun is low: between 4 and 9 degrees up').toBeGreaterThan(4);
  expect(elevation).toBeLessThan(9);
  // three points on the house's shadow, 500 to 1100 cm from its centre away from the sun (the shadow of its 250 cm walls is about 2 300 cm long), and the ground
  // 800 cm aside of each, out of the house's shadow (with the plants on, a plant's shadow may fall there: the points aside are read with the plants off only). The
  // vegetation fix wave (ruling FW-2) found no defect behind the final review's I1: the house's shadow was there in every picture of it, with the bushes standing in
  // it; this test keeps it so
  const horizontal = Math.hypot(sun[0], sun[2]);
  const away = [-sun[0] / horizontal, -sun[2] / horizontal];
  const at = (distance: number, aside: number): Point => ({ x: 300 + away[0] * distance - away[1] * aside, y: 200 + away[1] * distance + away[0] * aside });
  const DISTANCES = [500, 800, 1100];
  const ground = [...DISTANCES.map((d) => at(d, 0)), ...DISTANCES.map((d) => at(d, 800))];
  // the first seed with no bush within 200 cm of the three points in the house's shadow, no tree within 400 and no plant's own shadow over them (a crown taken as
  // 0.8 x its height + 50 cm wide each side, its shadow as long as height / tan(elevation) + half its height): with the plants on, nothing but the house's shadow
  // falls there, so a house that stopped casting would leave them as light as the ground aside
  const tangent = sun[1] / horizontal;
  const shaded = (q: Plant, p: Point): boolean => {
    const along = (p.x - q.x) * away[0] + (p.y - q.y) * away[1];
    const across = Math.abs((p.x - q.x) * away[1] - (p.y - q.y) * away[0]);
    return along > -0.5 * q.height && along < q.height / tangent + 0.5 * q.height && across < 0.8 * q.height + 50;
  };
  let seed = 0;
  for (let s = 1; s <= 40 && seed === 0; s++) {
    const plan = await planOf(s, 'normal', 'medium');
    if (plan.some((q) => q.kind === 'bush') && ground.slice(0, 3).every((p) => plan.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > (q.kind === 'tree' ? 400 : 200)
        && !shaded(q, p)))) {
      seed = s;
    }
  }
  expect(seed, 'a seed of 1 to 40 leaves the points clear').toBeGreaterThan(0);
  const middle = at(800, 400);
  await setCamera(page, 'top', middle.x, middle.y + 2000, 2600, Math.PI, 0.9);
  const points = await Promise.all(ground.map((p) => project(p.x, 0, p.y)));
  const off = (await read(points)).values;
  for (const i of [0, 1, 2]) {
    expect(off[i], `plants off: the house's shadow ${DISTANCES[i]} cm away (${off[i].toFixed(1)}) against the ground aside (${off[i + 3].toFixed(1)})`).toBeLessThan(0.9 * off[i + 3]);
  }
  await setPlants(`normal ${seed} woody`);
  await setCamera(page, 'top', middle.x, middle.y + 2000, 2600, Math.PI, 0.9);
  const on = (await read(points)).values;
  for (const i of [0, 1, 2]) {
    expect(on[i], `plants on: the house's shadow ${DISTANCES[i]} cm away (${on[i].toFixed(1)}) is kept (plants off: ${off[i].toFixed(1)})`).toBeLessThanOrEqual(off[i] * 1.05 + 1);
  }
  await page.evaluate(`(() => { const environment = ${HOME}.getEnvironment(); environment.setGroundTexture(window.groundBefore); })()`);
});

test('S7: the plants add at most 9 draw calls at Medium and 6 at Low, 10 camera moves compile no program, and the large home\'s layout takes under a second', async () => {
  await clearHome();
  await page.evaluate(BUILD_HOUSE);
  await setCamera(page, 'top', 300, 1500, 1400, Math.PI, 0.8);
  const calls = async (): Promise<number> => {
    await page.evaluate(`${VIEW}.canvas3D.drawScene()`);
    await page.evaluate(`${VIEW}.canvas3D.drawScene()`);
    return (await renderInfo()).calls;
  };
  const added = async (): Promise<number> => {
    await setPlants('off 5');
    const without = await calls();
    await setPlants('dense 5 woody');
    return (await calls()) - without;
  };
  await setQuality('medium');
  const medium = await added();
  expect(medium, 'the plants are drawn').toBeGreaterThan(0);
  expect(medium, 'draw calls added by the plants at Medium').toBeLessThanOrEqual(9);
  const programs = (await renderInfo()).programs;
  // ten moves of the aerial camera, each drawn at once (the animation between two views is not waited for: only the programs are counted)
  await page.evaluate(`(() => { const home = ${HOME}; const c = home.getTopCamera();
    for (let i = 0; i < 10; i++) { c.setX(300 + 40 * i); c.setY(1500 - 20 * i); home.setCamera(c); ${VIEW}.canvas3D.drawScene(); } })()`);
  expect((await renderInfo()).programs, 'moving the camera compiles nothing').toBe(programs);
  await setQuality('low');
  const low = await added();
  expect(low, 'the plants are drawn at Low').toBeGreaterThan(0);
  expect(low, 'draw calls added by the plants at Low').toBeLessThanOrEqual(6);
  // the walls and rooms of the large home of support/large-home.ts (its pieces and lamps change nothing of a layout's cost but its footprints)
  await clearHome();
  await page.evaluate(`(() => { const home = ${HOME};
    for (let i = 0; i < 150; i++) {
      const column = i % 10, row = Math.floor(i / 10);
      home.addWall(new Wall(column * 400, row * 400, (column + 1) * 400, row * 400, 10, 250));
      home.addWall(new Wall(Math.floor(i / 15) * 400, (i % 15) * 400, Math.floor(i / 15) * 400, (i % 15 + 1) * 400, 10, 250));
    }
    for (let i = 0; i < 100; i++) {
      const x = (i % 10) * 400, y = Math.floor(i / 10) * 400;
      home.addRoom(new Room([[x + 20, y + 20], [x + 380, y + 20], [x + 380, y + 380], [x + 20, y + 380]]));
    }
  })()`);
  const counts = await setPlants('normal 9 woody');
  expect(total(counts), 'plants around the large home').toBeGreaterThan(0);
  expect(counts.layoutMs, 'the last layout took (ms)').toBeLessThan(1000);
});

test('S3.5, V16: a bioclimatic home (49.6 N, solar noon): the floor lit through the south window equals the one with no plants within 2 levels on 99.5 % of its pixels at midsummer and midwinter noon; no tree and no bush near the walls stands in the equator quarter; over a hard ground the pictures are equal', async () => {
  await clearHome();
  const place: Place = { latitude: 49.6, longitude: 0, timeZone: 'UTC', northDirection: 0 };
  await page.evaluate(`(() => {
    const home = ${HOME};
    [[0, 0, 600, 0], [600, 0, 600, 400], [600, 400, 0, 400], [0, 400, 0, 0]].forEach((w) => home.addWall(new Wall(w[0], w[1], w[2], w[3], 10, 250)));
    home.addRoom(new Room([[5, 5], [595, 5], [595, 395], [5, 395]]));
    const pieces = window.application.getUserPreferences().getFurnitureCatalog().getCategories().flatMap((c) => c.getFurniture());
    const piece = (name) => pieces.find((p) => p.getName() === name);
    const window3D = new HomeDoorOrWindow(piece('Window'));
    window3D.setX(300); window3D.setY(400); window3D.setAngle(Math.PI); window3D.setWidth(120); window3D.setHeight(150); window3D.setElevation(60);
    home.addPieceOfFurniture(window3D);
    const overhang = new HomePieceOfFurniture(piece('Box'));
    overhang.setX(300); overhang.setY(430); overhang.setWidth(200); overhang.setDepth(60); overhang.setHeight(5); overhang.setElevation(215);
    home.addPieceOfFurniture(overhang);
  })()`);
  await setQuality('medium');
  await setCamera(page, 'observer', 300, 100, 140, 0, 0.6);
  const FLOOR: [number, number] = [0.6, 1];
  for (const day of ['2026-06-21T12:00', '2026-12-21T12:00']) {
    await setSkyClock(page, day, place);
    await setPlants('off 11');
    const bare = (await read([], FLOOR)).lum;
    await setPlants('dense 11 woody');
    await expect.poll(async () => total(await vegetation())).toBeGreaterThan(0);
    await nextFrames(page);
    const planted = (await read([], FLOOR)).lum;
    expect(bare.reduce((a, b) => a + b, 0) / bare.length, 'the floor is lit').toBeGreaterThan(60);
    expect(within(bare, planted, 2), `pixels of the floor within 2 levels at ${day}`).toBeGreaterThanOrEqual(0.995);
  }
  // the equator quarter, by the layout's own rule (ruling FW-4: seen from the nearest built point), computed here from the built polygons: no tree at any distance,
  // no bush within 600 cm of a built polygon
  const offenders = await page.evaluate<string[]>(`(() => {
    const input = VegetationLayout.inputOf(${HOME});
    const foot = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy; const t = l === 0 ? 0 : Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l)); return [a[0] + t * dx, a[1] + t * dy]; };
    const edge = (x, y, a, b) => { const f = foot(x, y, a, b); return Math.hypot(x - f[0], y - f[1]); };
    const nearest = (x, y) => { let best = null; for (const poly of input.built) poly.forEach((p, i) => { const f = foot(x, y, p, poly[(i + 1) % poly.length]); if (best === null || Math.hypot(x - f[0], y - f[1]) < Math.hypot(x - best[0], y - best[1])) best = f; }); return best; };
    const inside = (x, y, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) if ((poly[i][1] > y) !== (poly[j][1] > y) && x < (poly[j][0] - poly[i][0]) * (y - poly[i][1]) / (poly[j][1] - poly[i][1]) + poly[i][0]) c = !c; return c; };
    const gap = (x, y) => Math.min(...input.built.map((poly) => inside(x, y, poly) ? 0 : Math.min(...poly.map((p, i) => edge(x, y, p, poly[(i + 1) % poly.length])))));
    const found = [];
    for (const kind of ['tree', 'bush']) for (const seed of [11, 12]) for (const density of ['dense']) for (const q of ['medium'])
      for (const p of VegetationLayout.plan(input, seed, density, q, true)) {
        if (p.kind !== kind) continue;
        const from = nearest(p.x, p.y);
        const dx = p.x - from[0], dy = p.y - from[1], l = Math.hypot(dx, dy);
        if ((dx * input.equator[0] + dy * input.equator[1]) / l >= Math.SQRT1_2 && (kind === 'tree' || gap(p.x, p.y) < 600)) found.push(kind + ' ' + Math.round(p.x) + ',' + Math.round(p.y));
      }
    return found;
  })()`);
  expect(offenders, 'trees, and bushes near the walls, in the equator quarter (seeds 11 and 12 at Medium)').toEqual([]);
  // nothing changes over a hard ground: no plant is made and the pictures are the same
  await page.evaluate(`(() => { const environment = ${HOME}.getEnvironment(); window.groundBefore = environment.getGroundTexture(); const textures = window.application.getUserPreferences().getTexturesCatalog().getCategories().flatMap((c) => c.getTextures());
    environment.setGroundTexture(new HomeTexture(textures.find((t) => t.getName() === 'Small bricks'))); })()`);
  await setPlants('off 11');
  const hardBare = (await read([])).digest;
  await page.evaluate(`${HOME}.setProperty(${JSON.stringify(PROPERTY)}, 'dense 11 woody')`);
  await nextFrames(page);
  const hardPlanted = (await read([])).digest;
  expect(total(await vegetation()), 'a hard ground grows nothing').toBe(0);
  expect(hardPlanted, 'every pixel of the picture equal over a hard ground').toBe(hardBare);
  await page.evaluate(`(() => { const environment = ${HOME}.getEnvironment(); environment.setGroundTexture(window.groundBefore); })()`);
});

test('S4.2, V22, FW-1: with a catalogue of trees and bushes served (the editor-config routed to a fixture on the committed hedge model and a transparent leafy tree), the models are not requested at Medium and are at High, where the instanced meshes of their meshes replace the procedural trees and bushes; the leafy tree\'s transparent leaves are drawn as cut-outs and the view keeps drawing', async () => {
  const CATALOGUE = 'assets/vegetation/VegetationCatalog.json';
  const second = await context.newPage();
  // the catalogue's localized variants do not exist, as the default catalogue's French and German ones do not either
  const secondGuards = await attachGuards(second, [...EN_404_PATHS, '/assets/vegetation/VegetationCatalog_en_US.json', '/assets/vegetation/VegetationCatalog_en.json']);
  const hedge: string[] = [];
  const leaves: string[] = [];
  second.on('request', (request) => {
    if (request.url().includes('hedge.zip')) hedge.push(request.url());
    if (request.url().includes('leaves.zip')) leaves.push(request.url());
  });
  // the transparent fixture model (two leaf materials with a dissolve of 0.6, as the asset tree searsia_burchellii's leaves are transparent: ruling FW-1)
  await second.route('**/assets/vegetation/leaves.zip', async (route) => {
    await route.fulfill({ contentType: 'application/zip', body: zipOf(path.join(__dirname, 'fixtures', 'vegetation', 'leaves'), ['leaves.obj', 'leaves.mtl']) });
  });
  await second.route('**/' + CATALOGUE, async (route) => {
    await route.fulfill({ contentType: 'application/json', body: fs.readFileSync(path.join(__dirname, 'fixtures', 'vegetation', 'VegetationCatalog.json'), 'utf8') });
  });
  await second.route((url) => url.pathname === '/', async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace(/(<script type="application\/json" id="editor-config">\s*)(\{[^}]*\})/, (_, open: string, json: string) =>
      open + JSON.stringify({ ...JSON.parse(json), furnitureCatalogs: [CATALOGUE] }));
    await route.fulfill({ response, body });
  });
  try {
    await second.goto('/');
    await expect(second.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
    const info = (): Promise<Render> => second.evaluate<Render>(`${VIEW}.canvas3D.getRenderInfo()`);
    const quality = async (value: string): Promise<void> => {
      await second.evaluate(`${VIEW}.lighting.applySettings({ quality: '${value}', toneMapping: 'neutral', sky: 'realistic' })`);
      await nextFrames(second);
    };
    await expect.poll(() => second.evaluate(`window.application.getUserPreferences().getFurnitureCatalog().getPieceOfFurnitureWithId('polyhaven#fake_tree') !== null`), 'the fixture catalogue is read').toBe(true);
    // ruling V13: this home writes its own setting and has the Grass ground, as the shared page's tests do
    await expect.poll(() => second.evaluate(`(() => { const t = ${HOME}.getEnvironment().getGroundTexture(); return t === null ? null : t.getCatalogId(); })()`), 'the Grass ground of a new home').toBe('polyhaven#leafy_grass');
    await second.evaluate(`${HOME}.setProperty(${JSON.stringify(PROPERTY)}, 'normal 7 woody')`);
    await quality('medium');
    await expect.poll(async () => ((await info()).vegetation?.trees ?? 0), 'trees at Medium').toBeGreaterThan(0);
    expect((await info()).vegetation?.models).toBe('procedural');
    expect(hedge, 'the hedge model is not requested at Medium').toEqual([]);
    expect(leaves, 'the leafy model is not requested at Medium').toEqual([]);
    await quality('high');
    await expect.poll(async () => (await info()).vegetation?.models, 'the models arrive').toBe('assets');
    expect(hedge.length, 'the hedge model is requested at High').toBeGreaterThan(0);
    expect(leaves.length, 'the leafy model is requested at High').toBeGreaterThan(0);
    // FW-1: the trees are the two fixture trees sorted by id (the leafy one first): this seed places the leafy one, whose two transparent parts are drawn as
    // alpha-tested cut-outs on clones of their materials (before the fix they went into the transparent list, whose sort threw on every frame: the view froze)
    const trees = await second.evaluate<Plant[]>(`VegetationLayout.plan(VegetationLayout.inputOf(${HOME}), 7, 'normal', 'high', true)`);
    expect(trees.filter((p) => p.kind === 'tree' && p.variant < 0.5).length, 'leafy trees placed at seed 7').toBeGreaterThan(0);
    // the view keeps drawing: frames asked after the models arrived are drawn whole (a frozen view stays at the sky's 3 calls, ruling FW-1)
    await second.evaluate(`(() => { const c = ${HOME}.getTopCamera(); c.setYaw(c.getYaw() + 0.3); ${HOME}.setCamera(c); })()`);
    await nextFrames(second);
    await nextFrames(second);
    expect((await info()).calls, 'a whole frame: sky, ground, plants and their shadow maps').toBeGreaterThan(10);
    const leafy = await second.evaluate<{ source: boolean; drawn: boolean; alphaTest: number; casts: boolean }[]>(`${VIEW}.lighting.getVegetation().meshes
      .filter((e) => e.source !== null && e.source.material.transparent)
      .map((e) => ({ source: e.source.material.transparent, drawn: e.mesh.material.transparent, alphaTest: e.mesh.material.alphaTest, casts: e.mesh.castShadow }))`);
    expect(leafy, 'the leafy model\'s two transparent parts, drawn as cut-outs that cast').toEqual([1, 2].map(() => ({ source: true, drawn: false, alphaTest: 0.5, casts: true })));
    // the group holds the instanced meshes of the models' meshes (three pieces: two trees and a bush), and no procedural tree or bush
    const own = await second.evaluate<number[]>(`(() => { const group = ${VIEW}.lighting.getVegetation().group;
      const procedural = ['bush', 'broadleaf', 'conifer'].map((n) => VegetationModels.geometry(n));
      return [group.children.filter((c) => c.isInstancedMesh && !['tuft', 'flowerStems', 'flowerHeads', 'bush', 'broadleaf', 'conifer'].some((n) => c.geometry === VegetationModels.geometry(n))).length,
        group.children.filter((c) => procedural.includes(c.geometry)).length]; })()`);
    expect(own[0], 'instanced meshes of the hedge and leafy models').toBeGreaterThanOrEqual(4);
    expect(own[1], 'no procedural bush or tree').toBe(0);
    await quality('medium');
    await expect.poll(async () => (await info()).vegetation?.models, 'back at Medium').toBe('procedural');
    await secondGuards.expectClean();
  } finally {
    await second.close();
  }
});

test('S2, S6: the setting is saved with the home and read again by the radios and the counts; an old home with no setting opens with no plants and not modified', async ({}, testInfo) => {
  const dataBefore = new Set(fs.existsSync(DATA_DIR) ? fs.readdirSync(DATA_DIR) : []);
  const saved = `Jardin ${testInfo.workerIndex} ñ`;
  const old = `Casa vieja ${testInfo.workerIndex} ñ`;
  try {
    await clearHome();
    await page.evaluate(BUILD_HOUSE);
    await setPlants('dense 7 woody');
    const made = await vegetation();
    expect(total(made)).toBeGreaterThan(0);
    // stored on the server (Save asks for the name); a home made before the vegetation is the bb90e71 fixture put there
    answers.push(saved);
    await page.locator('#toolbar-button-SAVE').click();
    await expect.poll(() => fs.existsSync(path.join(DATA_DIR, `${saved}.sh3x`))).toBe(true);
    await expect.poll(() => page.evaluate(`${HOME}.isModified()`)).toBe(false);
    fs.writeFileSync(path.join(DATA_DIR, `${old}.sh3x`), fixtureBytes(path.join(__dirname, 'fixtures', 'home-bb90e71', 'Casa Fixture ñ.sh3x')));
    const openServerHome = async (name: string): Promise<void> => {
      await page.locator('#toolbar-button-OPEN').click();
      const dialog = page.locator('.dialog-container.open-dialog.visible:not(.closing)');
      await dialog.locator('.home-list .item', { hasText: name }).click();
      await dialog.locator('.dialog-ok-button').click();
      await expect.poll(() => page.evaluate(`${HOME}.getName()`)).toBe(name);
      await nextFrames(page);
    };
    await openServerHome(saved);
    expect(await settingText()).toBe('dense 7 woody');
    await expect.poll(async () => total(await vegetation())).toBe(total(made));
    await openSettings();
    await expect(vegetationRadio('dense')).toBeChecked();
    await expect(page.locator('.lighting-bar-woody'), 'a reopened home keeps its trees and bushes').toBeChecked();
    expect(await page.evaluate(`${HOME}.isModified()`), 'opened, not modified').toBe(false);
    await openServerHome(old);
    expect(await settingText(), 'an old home has no setting').toBeNull();
    const counts = await vegetation();
    expect([counts.tufts, counts.flowers, counts.bushes, counts.trees]).toEqual([0, 0, 0, 0]);
    await openSettings();
    await expect(vegetationRadio('off')).toBeChecked();
    expect(await page.evaluate(`${HOME}.isModified()`), 'opening an old home does not modify it').toBe(false);
    expect(guards.dialogs, 'no question was asked').toEqual([]);
    expect(answers, 'every prompt came').toEqual([]);
    await guards.expectClean();
  } finally {
    for (const name of fs.existsSync(DATA_DIR) ? fs.readdirSync(DATA_DIR) : []) {
      if (!dataBefore.has(name)) fs.rmSync(path.join(DATA_DIR, name), { recursive: true, force: true });
    }
  }
});
