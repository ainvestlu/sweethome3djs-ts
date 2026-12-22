// The generated vegetation in the 3D view (the vegetation plan, Task 2; design: docs/superpowers/specs/2026-12-22-vegetation-design.md): the settings group of the bar
// and its counts (S2), the setting kept in the saved home and absent from an old one (S2, S6), plants that are never picked (S5), the trees' shadows and the speed
// (S5, S7), and the bioclimatic home whose south window sees the same light with or without the plants (S3.5, rulings V16 and P-V17). Every test writes a fixed seed
// and the Grass ground itself (ruling V13), and waits on the vegetation's own counters, never on a delay (ruling V18).
import { test, expect, type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { attachGuards, EN_404_PATHS } from './support/guards';
import { fixtureBytes } from './support/home-fixture';
import { buildLargeHome } from './support/large-home';
import { LOW, MEDIUM, nextFrames, setCamera, setLightingSettings, setSkyClock, type Place, type LightingValues } from './support/scene-page';

const VIEW = 'window.application.getHomeController(window.application.getHomes()[0]).getHomeController3D().getView()';
const HOME = 'window.application.getHomes()[0]';

/** What the vegetation reports (HomeVegetation.Info). */
interface Counts { tufts: number; flowers: number; bushes: number; trees: number; models: string; layouts: number; rebuilds: number; layoutMs: number }
interface Render { programs: number; calls: number; triangles: number; vegetation: Counts | null }

const vegetation = async (page: Page): Promise<Counts> => {
  const info = await page.evaluate<Render>(`${VIEW}.canvas3D.getRenderInfo()`);
  if (info.vegetation === null) throw new Error('the view has no lighting');
  return info.vegetation;
};
const total = (c: Counts): number => c.tufts + c.flowers + c.bushes + c.trees;

/** Writes the setting text (null: none) and returns when a layout was computed for it (the vegetation's `layouts` rose) and the frame is drawn. */
async function setPlants(page: Page, text: string | null): Promise<Counts> {
  const before = (await vegetation(page)).layouts;
  await page.evaluate(`${HOME}.setProperty('sweethome3djs-ts.vegetation', ${JSON.stringify(text)})`);
  if (text !== null && !text.startsWith('off')) {
    await expect.poll(async () => (await vegetation(page)).layouts, 'a layout for the new setting').toBeGreaterThan(before);
  }
  await nextFrames(page);
  return vegetation(page);
}

/** Opens the editor with the bar shown (the new home's own ground: Grass, which the server mode sets once the catalogues are read) at the given settings. */
async function open(page: Page, values: LightingValues = LOW): Promise<void> {
  await page.setViewportSize({ width: 700, height: 632 });
  await setLightingSettings(page, values);
  await page.goto('/');
  await expect(page.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'application').getHomes().length)).toBe(1);
  await expect.poll(() => page.evaluate(`(() => { const t = ${HOME}.getEnvironment().getGroundTexture(); return t === null ? null : t.getCatalogId(); })()`)).toBe('polyhaven#leafy_grass');
}

/** A 600 x 400 house at the origin, its south wall at y = 400, and a room in it. */
const BUILD_HOUSE = `(() => {
  const home = ${HOME};
  [[0, 0, 600, 0], [600, 0, 600, 400], [600, 400, 0, 400], [0, 400, 0, 0]].forEach((w) => home.addWall(new Wall(w[0], w[1], w[2], w[3], 10, 250)));
  home.addRoom(new Room([[5, 5], [595, 5], [595, 395], [5, 395]]));
})()`;

/** In the page: the plants the layout gives for the home now, at `quality`, by kind (the view draws exactly these). */
const planOf = (page: Page, seed: number, density: string, quality: string): Promise<{ kind: string; x: number; y: number; height: number; variant: number }[]> =>
  page.evaluate(`VegetationLayout.plan(VegetationLayout.inputOf(${HOME}), ${seed}, '${density}', '${quality}')`);

/** In the page: the client point of the world point (plan x, height, plan y) in the picture last drawn. */
const project = (page: Page, x: number, up: number, y: number): Promise<{ x: number; y: number }> => page.evaluate(`(() => {
  const camera = ${VIEW}.canvas3D.camera;
  const rect = document.getElementById('home-3D-view').getBoundingClientRect();
  const m = camera.matrixWorldInverse.elements, p = camera.projectionMatrix.elements;
  const view = [m[0] * ${x} + m[4] * ${up} + m[8] * ${y} + m[12], m[1] * ${x} + m[5] * ${up} + m[9] * ${y} + m[13], m[2] * ${x} + m[6] * ${up} + m[10] * ${y} + m[14]];
  const clip = [0, 1, 3].map((r) => p[r] * view[0] + p[r + 4] * view[1] + p[r + 8] * view[2] + p[r + 12]);
  return { x: rect.left + (clip[0] / clip[2] + 1) / 2 * rect.width, y: rect.top + (1 - clip[1] / clip[2]) / 2 * rect.height };
})()`);

/** The picture of the 3D view as RGBA bytes with its size. */
interface Picture { width: number; height: number; data: number[] }
const DECODE = `(async (b64) => {
  const bitmap = await createImageBitmap(new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))], { type: 'image/png' }));
  const canvas = document.createElement('canvas'); canvas.width = bitmap.width; canvas.height = bitmap.height;
  const context = canvas.getContext('2d'); context.drawImage(bitmap, 0, 0);
  return { width: bitmap.width, height: bitmap.height, data: Array.from(context.getImageData(0, 0, bitmap.width, bitmap.height).data) };
})`;
const picture = async (page: Page): Promise<Picture> =>
  page.evaluate<Picture>(`${DECODE}(${JSON.stringify((await page.locator('#home-3D-view').screenshot()).toString('base64'))})`);
const luminance = (p: Picture, i: number): number => 0.2126 * p.data[i * 4] + 0.7152 * p.data[i * 4 + 1] + 0.0722 * p.data[i * 4 + 2];
/** The mean luminance of the pixels of the rows [from, to) of the picture. */
function meanRows(p: Picture, from: number, to: number): number {
  let sum = 0;
  for (let i = from * p.width; i < to * p.width; i++) sum += luminance(p, i);
  return sum / ((to - from) * p.width);
}
/** The mean luminance of the 7 x 7 block around the point (client coordinates of the 3D view's canvas). */
async function around(page: Page, point: { x: number; y: number }): Promise<{ at: number; picture: Picture }> {
  const box = await page.locator('#home-3D-view').boundingBox();
  if (box === null) throw new Error('no canvas');
  const p = await picture(page);
  const cx = Math.round(point.x - box.x), cy = Math.round(point.y - box.y);
  let sum = 0;
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) sum += luminance(p, (cy + dy) * p.width + cx + dx);
  return { at: sum / 49, picture: p };
}

const openSettings = async (page: Page): Promise<void> => {
  if (await page.locator('.lighting-bar-menu:not(.lighting-bar-location-panel)').isHidden()) await page.locator('.lighting-bar-settings').click();
};
const vegetationRadio = (page: Page, value: string): ReturnType<Page['locator']> => page.locator(`.lighting-bar-vegetation input[value="${value}"]`);
const settingText = (page: Page): Promise<string | null> => page.evaluate(`${HOME}.getProperty('sweethome3djs-ts.vegetation')`);

test('S2: the bar\'s Vegetation group sets None, Sparse, Normal and Dense and New layout, with the counts following; the new home starts at Normal, not modified', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await open(page);
  await page.evaluate(BUILD_HOUSE);
  expect(await page.evaluate(`${HOME}.isModified()`), 'the default garden does not mark a new home modified').toBe(false);
  expect(await settingText(page)).toMatch(/^normal [1-9][0-9]*$/);
  await setPlants(page, 'normal 1');
  await openSettings(page);
  await expect(page.locator('.lighting-bar-vegetation legend')).toHaveText('Vegetation');
  await expect(vegetationRadio(page, 'normal')).toBeChecked();
  const normal = await vegetation(page);
  expect(normal.tufts, 'tufts').toBeGreaterThan(0);
  expect(normal.bushes + normal.trees, 'bushes and trees').toBeGreaterThan(0);
  expect(normal.models).toBe('procedural');
  await vegetationRadio(page, 'dense').check();
  await expect.poll(async () => total(await vegetation(page))).toBeGreaterThan(total(normal));
  expect(await settingText(page)).toBe('dense 1');
  expect(await page.evaluate(`${HOME}.isModified()`)).toBe(true);
  await vegetationRadio(page, 'sparse').check();
  await expect.poll(async () => total(await vegetation(page))).toBeLessThan(total(normal));
  await vegetationRadio(page, 'dense').check();
  await expect.poll(async () => total(await vegetation(page))).toBeGreaterThan(total(normal));
  const dense = await vegetation(page);
  const layouts = dense.layouts;
  // New layout: another seed with the density kept, other plants, the same kinds drawn
  await page.locator('.lighting-bar-new-layout').click();
  await expect.poll(() => settingText(page)).toMatch(/^dense (?!1$)[1-9][0-9]*$/);
  await expect.poll(async () => (await vegetation(page)).layouts).toBeGreaterThan(layouts);
  expect(total(await vegetation(page)), 'plants again').toBeGreaterThan(total(normal));
  // None: nothing is drawn, the seed is kept, the button is off
  const seed = (await settingText(page))?.split(' ')[1];
  await vegetationRadio(page, 'off').check();
  await expect.poll(async () => total(await vegetation(page))).toBe(0);
  expect(await settingText(page)).toBe(`off ${seed}`);
  await expect(page.locator('.lighting-bar-new-layout')).toBeDisabled();
  await vegetationRadio(page, 'normal').check();
  await expect.poll(async () => total(await vegetation(page))).toBeGreaterThan(0);
  expect(await settingText(page)).toBe(`normal ${seed}`);
  await guards.expectClean();
});

const RUN_DIR = process.env.RENDER_E2E_RUN_DIR;
if (RUN_DIR === undefined || RUN_DIR === '') {
  throw new Error('RENDER_E2E_RUN_DIR is not set: run the suite with `npm run e2e` (playwright.config.ts sets it)');
}
const DATA_DIR = path.join(RUN_DIR, 'data');

test('S2, S6: the setting is saved with the home and read again by the radios and the counts; an old home with no setting opens with no plants and not modified', async ({ page }, testInfo) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  const dataBefore = new Set(fs.existsSync(DATA_DIR) ? fs.readdirSync(DATA_DIR) : []);
  const saved = `Jardin ${testInfo.workerIndex} ñ`;
  const old = `Casa vieja ${testInfo.workerIndex} ñ`;
  const answers: string[] = [];
  try {
    page.on('dialog', async (dialog) => {
      const answer = answers.shift();
      if (dialog.type() === 'prompt' && answer !== undefined) {
        await dialog.accept(answer);
      } else {
        guards.dialogs.push(`${dialog.type()}: ${dialog.message()}`);
        await dialog.dismiss();
      }
    });
    await open(page);
    await page.evaluate(BUILD_HOUSE);
    await setPlants(page, 'dense 7');
    const made = await vegetation(page);
    expect(total(made)).toBeGreaterThan(0);
    // stored on the server (Save asks for the name); a home made before the vegetation is the bb90e71 fixture put there
    answers.push(saved);
    await page.locator('#toolbar-button-SAVE').click();
    await expect.poll(() => fs.existsSync(path.join(DATA_DIR, `${saved}.sh3x`))).toBe(true);
    await expect.poll(() => page.evaluate(`${HOME}.isModified()`)).toBe(false);
    fs.writeFileSync(path.join(DATA_DIR, `${old}.sh3x`), fixtureBytes(path.join(__dirname, 'fixtures', 'home-bb90e71', 'Casa Fixture ñ.sh3x')));
    const openServerHome = async (name: string): Promise<void> => {
      await page.locator('#toolbar-button-NEW_HOME').click();
      await expect.poll(() => page.evaluate(`${HOME}.getWalls().length`)).toBe(0);
      await page.locator('#toolbar-button-OPEN').click();
      const dialog = page.locator('.dialog-container.open-dialog.visible:not(.closing)');
      await dialog.locator('.home-list .item', { hasText: name }).click();
      await dialog.locator('.dialog-ok-button').click();
      await expect.poll(() => page.evaluate(`${HOME}.getName()`)).toBe(name);
      await nextFrames(page);
    };
    // a new home first: the default garden, then the saved one: its own setting, the counts of the same seed and density, the radio on Dense, not modified
    await openServerHome(saved);
    expect(await settingText(page)).toBe('dense 7');
    await expect.poll(async () => total(await vegetation(page))).toBe(total(made));
    await openSettings(page);
    await expect(vegetationRadio(page, 'dense')).toBeChecked();
    expect(await page.evaluate(`${HOME}.isModified()`), 'opened, not modified').toBe(false);
    // the old home: no setting, nothing drawn, not modified, the radio on None
    await openServerHome(old);
    expect(await settingText(page), 'an old home has no setting').toBeNull();
    const counts = await vegetation(page);
    expect([counts.tufts, counts.flowers, counts.bushes, counts.trees]).toEqual([0, 0, 0, 0]);
    await openSettings(page);
    await expect(vegetationRadio(page, 'off')).toBeChecked();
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

test('S5: a pick passes through the plants: a bush and a tree are never the closest item, the wall behind a tree is', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await open(page);
  await page.evaluate(BUILD_HOUSE);
  await setPlants(page, 'dense 3');
  const plan = await planOf(page, 3, 'dense', 'low');
  const tree = plan.find((p) => p.kind === 'tree');
  const bush = plan.find((p) => p.kind === 'bush');
  if (tree === undefined || bush === undefined) throw new Error('seed 3 gives no tree or no bush');
  const item = (point: { x: number; y: number }): Promise<string | null> => page.evaluate(`(() => { const i = ${VIEW}.getClosestItemAt(${point.x}, ${point.y}); return i === null ? null : i.constructor.name; })()`);
  const centre = { x: 300, y: 200 };
  // the visitor stands on the line from the house's centre through the plant, 500 cm beyond it, its eyes at the height of the plant's middle, looking at it:
  // the wall of the house is behind it, and a plant that drew into the picking picture would hide that wall
  const lookAt = async (plant: { x: number; y: number }, up: number): Promise<{ x: number; y: number }> => {
    const length = Math.hypot(plant.x - centre.x, plant.y - centre.y);
    const from = { x: plant.x + 500 * (plant.x - centre.x) / length, y: plant.y + 500 * (plant.y - centre.y) / length };
    await setCamera(page, 'observer', from.x, from.y, up, Math.atan2(-(plant.x - from.x), plant.y - from.y), 0);
    return project(page, plant.x, up, plant.y);
  };
  expect(await item(await lookAt(bush, 60)), 'a bush is not picked: the wall behind it is').toBe('Wall');
  expect(await item(await lookAt(tree, 150)), 'a tree is not picked: the wall behind it is').toBe('Wall');
  await guards.expectClean();
});

/** Opens at `values`, builds the house and a box in the far corner of the garden (the built area, and so the garden, is the same when a second box stands inside it later). */
async function openGarden(page: Page, values: LightingValues): Promise<void> {
  await open(page, values);
  await page.evaluate(BUILD_HOUSE);
  await page.evaluate(`(() => { const home = ${HOME};
    window.application.getHomeController(home).getHomeController3D().topCameraState.setAerialViewCenteredOnSelectionEnabled(false);
    const box = new HomePieceOfFurniture(window.application.getUserPreferences().getFurnitureCatalog().getCategories().flatMap((c) => c.getFurniture()).find((p) => p.getName() === 'Box'));
    box.setX(3500); box.setY(-1500); home.addPieceOfFurniture(box); })()`);
}

test('S7: the plants add at most 9 draw calls at Medium and 6 at Low, and 10 camera moves compile no program', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await openGarden(page, MEDIUM);
  await setPlants(page, 'off 5');
  await setSkyClock(page, '2026-12-21T15:00');
  await setCamera(page, 'top', 1700, 1800, 3200, Math.PI, 0.8);
  const calls = async (): Promise<number> => {
    await page.evaluate(`${VIEW}.canvas3D.drawScene()`);
    await page.evaluate(`${VIEW}.canvas3D.drawScene()`);
    return (await page.evaluate<Render>(`${VIEW}.canvas3D.getRenderInfo()`)).calls;
  };
  const added = async (): Promise<number> => {
    await setPlants(page, 'off 5');
    const without = await calls();
    await setPlants(page, 'dense 5');
    return (await calls()) - without;
  };
  const medium = await added();
  expect(medium, 'the plants are drawn').toBeGreaterThan(0);
  expect(medium, 'draw calls added by the plants at Medium').toBeLessThanOrEqual(9);
  const programs = (await page.evaluate<Render>(`${VIEW}.canvas3D.getRenderInfo()`)).programs;
  for (let i = 0; i < 10; i++) await setCamera(page, 'top', 1700 + 40 * i, 1800 - 20 * i, 3200, Math.PI, 0.8);
  expect((await page.evaluate<Render>(`${VIEW}.canvas3D.getRenderInfo()`)).programs, 'moving the camera compiles nothing').toBe(programs);
  await page.evaluate(`${VIEW}.lighting.applySettings({ quality: 'low', toneMapping: 'neutral', sky: 'realistic' })`);
  await nextFrames(page);
  const low = await added();
  expect(low, 'the plants are drawn at Low').toBeGreaterThan(0);
  expect(low, 'draw calls added by the plants at Low').toBeLessThanOrEqual(6);
  await guards.expectClean();
});

test('S5: at Medium a tree casts its shadow on the ground, at least 30 % darker than the same ground unshadowed; a piece added inside the shadow leaves the rest of it as it was', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await openGarden(page, MEDIUM);
  await setPlants(page, 'off 5');
  await setSkyClock(page, '2026-12-21T15:00');
  await setPlants(page, 'dense 5');
  const plan = await planOf(page, 5, 'dense', 'medium');
  const sun = await page.evaluate<number[]>(`(() => { let s = null; ${VIEW}.canvas3D.threeScene.scene.traverse((o) => { if (o.isDirectionalLight) s = o; });
    const d = [s.position.x - s.target.position.x, s.position.y - s.target.position.y, s.position.z - s.target.position.z]; const n = Math.hypot(d[0], d[1], d[2]); return d.map((v) => v / n); })()`);
  expect(sun[1], 'the sun is up at 15:00 on 21 December').toBeGreaterThan(0.1);
  /** Where the shadow of a tree's `fraction` of its height falls on the ground. */
  const reach = (tree: { x: number; y: number; height: number }, fraction: number): { x: number; z: number } =>
    ({ x: tree.x - (sun[0] / sun[1]) * tree.height * fraction, z: tree.y - (sun[2] / sun[1]) * tree.height * fraction });
  // the tallest broadleaf tree whose long shadow stays inside the built area, more than twice its height away from it where the piece will stand
  const tree = plan.filter((p) => p.kind === 'tree' && p.variant >= 0.3 && reach(p, 0.85).x > 0 && reach(p, 0.85).x < 3500 && reach(p, 0.85).z > -1500 && reach(p, 0.85).z < 400
    && Math.hypot(reach(p, 0.85).x - p.x, reach(p, 0.85).z - p.y) >= 2 * p.height
    && plan.every((q) => q === p || (q.kind !== 'tree' && q.kind !== 'bush') || Math.hypot(q.x - reach(p, 0.3).x, q.y - reach(p, 0.3).z) > 300)).sort((a, b) => b.height - a.height)[0];
  if (tree === undefined) throw new Error(`seed 5 gives no tree with a shadow in the built area: sun ${sun.join(',')}, trees ${JSON.stringify(plan.filter((p) => p.kind === 'tree').map((p) => [Math.round(p.x), Math.round(p.y), Math.round(p.height), p.variant.toFixed(2)]))}`);
  const FRACTIONS = [0.6, 0.7, 0.8];
  // the camera looks down at the middle of the shadow from the south, the tree and its shadow in the picture, set again before each reading
  const middle = reach(tree, 0.55);
  const lit = async (fraction: number): Promise<number> => {
    await setCamera(page, 'top', middle.x, middle.z + 1587, 2000, Math.PI, 0.9);
    const at = reach(tree, fraction);
    const point = await project(page, at.x, 0, at.z);
    const box = await page.locator('#home-3D-view').boundingBox();
    if (box === null || point.x < box.x + 10 || point.x > box.x + box.width - 10 || point.y < box.y + 10 || point.y > box.y + box.height - 10) throw new Error(`the sample point is out of the picture: ${JSON.stringify(point)}`);
    return (await around(page, point)).at;
  };
  const shadowed: number[] = [];
  for (const f of FRACTIONS) shadowed.push(await lit(f));
  await page.evaluate(`${VIEW}.lighting.applySettings({ quality: 'low', toneMapping: 'neutral', sky: 'realistic' })`);
  await nextFrames(page);
  const ratios: number[] = [];
  for (const [i, f] of FRACTIONS.entries()) ratios.push(shadowed[i] / await lit(f));
  expect(Math.min(...ratios), `the ground in the tree's shadow against the same ground at Low, which draws no shadows (ratios ${ratios.map((r) => r.toFixed(2)).join(' ')})`).toBeLessThan(0.7);
  await page.evaluate(`${VIEW}.lighting.applySettings({ quality: 'medium', toneMapping: 'neutral', sky: 'realistic' })`);
  await nextFrames(page);
  // V14: a piece added in the tree's shadow, more than twice its height from the tree, changes the sun's map there (the part drawing that keeps the casting plants is a unit test of HomeLighting): the shadow nearer the tree is as it was
  await expect.poll(async () => (await vegetation(page)).trees, 'the Medium layout is drawn again').toBe(plan.filter((p) => p.kind === 'tree').length);
  await nextFrames(page);
  const before = await lit(0.3);
  const layouts = (await vegetation(page)).layouts;
  const far = reach(tree, 0.85);
  await page.evaluate(`(() => { const home = ${HOME}; const box = new HomePieceOfFurniture(home.getFurniture().find((p) => p.getName() === 'Box')); box.setX(${far.x}); box.setY(${far.z}); home.addPieceOfFurniture(box); })()`);
  await expect.poll(async () => (await vegetation(page)).layouts, 'the garden is laid out again around the piece').toBeGreaterThan(layouts);
  await nextFrames(page);
  const standing = (await planOf(page, 5, 'dense', 'medium')).some((p) => p.kind === 'tree' && p.x === tree.x && p.y === tree.y && p.height === tree.height);
  expect(standing, 'the tree stands where it was').toBe(true);
  await expect.poll(async () => (await vegetation(page)).trees, 'the layout with the piece is drawn').toBe((await planOf(page, 5, 'dense', 'medium')).filter((p) => p.kind === 'tree').length);
  await nextFrames(page);
  const after = await lit(0.3);
  expect(Math.abs(after - before), 'the shadow nearer the tree is as it was (within 2 levels)').toBeLessThanOrEqual(2);
  await guards.expectClean();
});

test('S7: the first layout of the 300-wall home takes under one second', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await open(page, MEDIUM);
  await setPlants(page, 'off 9');
  await setCamera(page, 'top', 2000, 4800, 4000, Math.PI, 0.9);
  await buildLargeHome(page);
  const before = (await vegetation(page)).layouts;
  await page.evaluate(`${HOME}.setProperty('sweethome3djs-ts.vegetation', 'normal 9')`);
  await expect.poll(async () => (await vegetation(page)).layouts).toBeGreaterThan(before);
  await expect.poll(async () => (await vegetation(page)).rebuilds).toBeGreaterThan(0);
  const counts = await vegetation(page);
  expect(total(counts), 'plants around the large home').toBeGreaterThan(0);
  expect(counts.layoutMs, 'the last layout took (ms)').toBeLessThan(1000);
  await guards.expectClean();
});

test('S3.5, V16: a bioclimatic home (49.6 N, solar noon): the light on its floor through the south window is within 3 % with or without the plants at midsummer and midwinter noon, and no tree or bush stands in the equator quarter', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await open(page, MEDIUM);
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
  await setPlants(page, 'off 11');
  await setSkyClock(page, '2026-06-21T12:00', place);
  await setCamera(page, 'observer', 300, 100, 140, 0, 0.6);
  const floorLight = async (): Promise<number> => { const p = await picture(page); return meanRows(p, Math.floor(p.height * 0.6), p.height); };
  for (const day of ['2026-06-21T12:00', '2026-12-21T12:00']) {
    await setSkyClock(page, day, place);
    await setPlants(page, 'off 11');
    const bare = await floorLight();
    const planted = await setPlants(page, 'dense 11');
    await expect.poll(async () => total(await vegetation(page))).toBeGreaterThan(0);
    await nextFrames(page);
    const withPlants = await floorLight();
    expect(bare, 'the floor is lit').toBeGreaterThan(60);
    expect(Math.abs(withPlants - bare) / bare, `mean luminance of the floor at ${day} with and without plants (${bare.toFixed(1)}, ${withPlants.toFixed(1)}, ${total(planted)} plants)`).toBeLessThan(0.03);
  }
  // nothing tall grows on the equator side: the layout keeps trees, and bushes near the walls, out of the 45 degree quarter around the south
  const plan = await planOf(page, 11, 'dense', 'medium');
  const quarter = plan.filter((p) => (p.kind === 'tree' || p.kind === 'bush') && (p.y - 200) / Math.hypot(p.x - 300, p.y - 200) >= Math.SQRT1_2 && Math.hypot(p.x - 300, p.y - 200) < 900);
  expect(quarter.map((p) => `${p.kind} ${Math.round(p.x)},${Math.round(p.y)}`), 'trees and bushes near the house in the equator quarter').toEqual([]);
  await guards.expectClean();
});
