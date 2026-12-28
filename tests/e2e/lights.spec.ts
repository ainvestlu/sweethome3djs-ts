// The lamps and the shadows of the 3D view (the lighting plan, Task 3, step 6), against the lighting design, docs/superpowers/specs/2026-12-21-lighting-design.md:
// section 8 (the sun's shadow map at Medium, none at Low; the shadow maps drawn again only when the scene or a light changes; a lost context given back), section 6
// (the lamps: the nearest ones in the slots of the quality, 4 at Medium; their power, amended by the controller's ruling after Task 2's review: a white surface 1.5 m
// under a lamp of power 0.5 at night shows about 229; 186 before BI-1) and section 7 (a lamp lights its own room). Ruling P-F13: the shadow probes are placed from
// Astronomy.sunDirection; the lamps of the row are 300 cm apart, and "the 6th lamp does not light" is the floor under it equal to the same picture without it.
// Each test at a fixed clock (Madrid) and an explicit quality; the canvas is 400 x 300 (the viewport of the picture specs).
import { test, expect, type Page } from '@playwright/test';
import { attachGuards, EN_404_PATHS } from './support/guards';
import { MEDIUM, openEditor, setCamera, setLightingSettings, setSkyClock, type LightingValues } from './support/scene-page';

const LOW: LightingValues = { quality: 'low', toneMapping: 'neutral', sky: 'realistic' };
const HIGH: LightingValues = { quality: 'high', toneMapping: 'neutral', sky: 'realistic' };

/** In the page: the pixels of a PNG (base64), as [r, g, b, a] bytes, and its size. */
const DECODE = `(async (b64) => {
  const bitmap = await createImageBitmap(new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))], { type: 'image/png' }));
  const canvas = document.createElement('canvas'); canvas.width = bitmap.width; canvas.height = bitmap.height;
  const context = canvas.getContext('2d'); context.drawImage(bitmap, 0, 0);
  return { width: bitmap.width, height: bitmap.height, data: Array.from(context.getImageData(0, 0, bitmap.width, bitmap.height).data) };
})`;

interface Picture { width: number; height: number; data: number[] }

async function picture(page: Page): Promise<Picture> {
  const png = await page.locator('#home-3D-view').screenshot();
  return page.evaluate<Picture>(`${DECODE}(${JSON.stringify(png.toString('base64'))})`);
}

const rgb = (p: Picture, x: number, y: number): number[] => [0, 1, 2].map((k) => p.data[(y * p.width + x) * 4 + k]);
/** The luminance (Rec. 709) of a pixel, from 0 to 1. */
const luminance = (c: number[]): number => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;
/** The mean luminance of the 5 x 5 pixels around (x, y). */
const patch = (p: Picture, [x, y]: number[]): number => {
  let sum = 0;
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) sum += luminance(rgb(p, Math.round(x) + dx, Math.round(y) + dy));
  return sum / 25;
};

const VIEW = `window.application.getHomeController(window.application.getHomes()[0]).getHomeController3D().getView()`;

/** In the page: the pixel of the 3D view's canvas where the scene point (x, elevation, y of the plan) is drawn, with the camera of the last frame. */
async function pixelOf(page: Page, x: number, elevation: number, y: number): Promise<number[]> {
  return page.evaluate<number[]>(`(() => {
    const canvas3D = ${VIEW}.canvas3D;
    const point = new Three.Vector3(${x}, ${elevation}, ${y}).project(canvas3D.camera);
    const element = canvas3D.getHTMLElement();
    return [(point.x + 1) / 2 * element.clientWidth, (1 - point.y) / 2 * element.clientHeight];
  })()`);
}

// Runs in the page: resolves when every piece of the home has its model (loaded or failed), the textures are loaded, no environment map waits and three frames were drawn.
const SETTLED = `
  (async () => {
    const home = window.application.getHomes()[0];
    const view = ${VIEW};
    await Promise.all(home.getFurniture().map((piece) => new Promise((resolve) => ModelManager.getInstance().loadModel(piece.getModel(), false, { modelUpdated: resolve, modelError: resolve }))));
    const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
    for (let quiet = 0; quiet < 3;) {
      view.canvas3D.repaint();
      await frame();
      quiet = view.canvas3D.isLoadingCompleted() && !view.lighting.isEnvironmentPending() ? quiet + 1 : 0;
    }
  })()`;

/**
 * In the page: a script that defines `lamp(x, y, sourceHeight, power)` (the catalogue's 10 cm "White light source", its one source white, its centre at
 * `sourceHeight` cm), `walls(points, height)` (closed walls through the points) and `room(points)` (a room with its floor white and its ceiling).
 */
const BUILDERS = `
  const application = window.application;
  const home = application.getHomes()[0];
  const pieces = [];
  for (const category of application.getUserPreferences().getFurnitureCatalog().getCategories()) pieces.push(...category.getFurniture());
  const lamp = (x, y, sourceHeight, power) => {
    const light = new HomeLight(pieces.find((p) => p.getName() === 'White light source'));
    light.setLightSources([new LightSource(0.5, 0.5, 0.5, 0xFFFFFF)]);
    light.setX(x); light.setY(y); light.setElevation(sourceHeight - light.getHeight() / 2);
    light.setPower(power);
    home.addPieceOfFurniture(light);
    return light;
  };
  const walls = (points, height) => points.forEach((p, i) => { const q = points[(i + 1) % points.length]; home.addWall(new Wall(p[0], p[1], q[0], q[1], 10, height)); });
  const room = (points) => { const r = new Room(points); r.setFloorColor(0xFFFFFF); r.setCeilingColor(0xFFFFFF); home.addRoom(r); return r; };
`;

async function build(page: Page, script: string): Promise<void> {
  await page.evaluate(`(() => { ${BUILDERS} ${script} })()`);
  await page.evaluate(SETTLED);
}

const settle = (page: Page): Promise<unknown> => page.evaluate(SETTLED);

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 632 });
});

test('(a) noon, Medium: the ground 100 cm on the far side of a 300 cm high wall from the sun is at least 40 % darker than 100 cm on the sun\'s side; at Low the two are within 5 %', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  const ratios: Record<string, number> = {};
  for (const settings of [MEDIUM, LOW]) {
    await setLightingSettings(page, settings);
    await openEditor(page);
    await setSkyClock(page, '2026-12-21T12:00');
    // the wall along x, at y = 0 of the plan (z = 0 of the scene); the sun's side is the side its direction points to (ruling P-F13)
    const sun = await page.evaluate<number[]>(`(() => { const home = window.application.getHomes()[0]; return Astronomy.sunDirection(home.getCompass(), home.getCamera().getTime()); })()`);
    expect(sun[1], 'the sun is up').toBeGreaterThan(0.3);
    const side = Math.sign(sun[2]);
    await build(page, 'home.addWall(new Wall(-400, 0, 400, 0, 10, 300));');
    // the observer at the wall's east end, 600 cm out, looking west along it, down
    await setCamera(page, 'observer', 600, 0, 170, Math.PI / 2, 0.3);
    await settle(page);
    const shot = await picture(page);
    const lit = patch(shot, await pixelOf(page, 0, 0, side * 100));
    const shadowed = patch(shot, await pixelOf(page, 0, 0, -side * 100));
    ratios[settings.quality] = shadowed / lit;
    expect(lit, 'the sunlit ground is not black').toBeGreaterThan(0.1);
  }
  expect(ratios.medium, `Medium: the shadowed ground over the sunlit one ${JSON.stringify(ratios)}`).toBeLessThanOrEqual(0.6);
  expect(Math.abs(ratios.low - 1), `Low: no shadow ${JSON.stringify(ratios)}`).toBeLessThanOrEqual(0.05);
  await guards.expectClean();
});

test('ruling FW-11: noon, a room with its ceiling hidden (a terrace) and the same room with its ceiling shown, seen by the virtual visitor: at Low the floor is within 10 % of Medium\'s, sunlit without a ceiling (Low draws no shadow, so its sun is only kept off covered rooms) and sun-free under one (Medium\'s ceiling shadows it)', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  const floors: Record<string, Record<string, number>> = { hidden: {}, shown: {} };
  for (const settings of [MEDIUM, LOW]) {
    await setLightingSettings(page, settings);
    await openEditor(page);
    await setSkyClock(page, '2026-06-21T12:00');
    await build(page, 'walls([[0, 0], [400, 0], [400, 400], [0, 400]], 250); room([[0, 0], [400, 0], [400, 400], [0, 400]]).setCeilingVisible(false);');
    // from the south side of the room, looking north and down at its middle, which the noon sun reaches over the south wall
    await setCamera(page, 'observer', 200, 360, 170, Math.PI, 0.6);
    for (const ceiling of ['hidden', 'shown']) {
      // the ceiling shown in the same page: the lighting hears the change (ruling FW-11)
      await page.evaluate(`window.application.getHomes()[0].getRooms()[0].setCeilingVisible(${ceiling === 'shown'})`);
      await settle(page);
      floors[ceiling][settings.quality] = patch(await picture(page), await pixelOf(page, 200, 0, 200));
    }
  }
  const text = JSON.stringify(floors);
  expect(floors.hidden.medium, `the sunlit floor is bright ${text}`).toBeGreaterThan(0.3);
  for (const ceiling of ['hidden', 'shown']) {
    expect(Math.abs(floors[ceiling].low - floors[ceiling].medium) / floors[ceiling].medium, `ceiling ${ceiling}: Low against Medium ${text}`).toBeLessThanOrEqual(0.1);
  }
  await guards.expectClean();
});

/** Rooms A (0..400 x 0..400) and B (400..800 x 0..400) with their ceilings, walls 250 cm high around them and between them, a lamp of `power` at A's centre, 150 cm up. */
const TWO_ROOMS = (power: number): string => `
  walls([[0, 0], [800, 0], [800, 400], [0, 400]], 250);
  home.addWall(new Wall(400, 0, 400, 400, 10, 250));
  room([[0, 0], [400, 0], [400, 400], [0, 400]]);
  room([[400, 0], [800, 0], [800, 400], [400, 400]]);
  lamp(200, 200, 150, ${power});`;

/** The floor 30 cm east of the middle of room A (x0 = 0) or B (x0 = 400), seen from 150 cm west of the middle, looking east and down: the same picture of each room. */
async function floorOf(page: Page, x0: number): Promise<number> {
  await setCamera(page, 'observer', x0 + 50, 200, 170, -Math.PI / 2, 0.9);
  await settle(page);
  return patch(await picture(page), await pixelOf(page, x0 + 230, 0, 200));
}

/**
 * A's side of the long wall from (0, 0) to (800, 0), 120 cm up at x = 200 (under A's lamp), seen from 250 cm in front of it: the wall runs along A and B, the middle of its
 * side on the partition (fix round 1 of Task 3, ruling T3-R4: a wall side has the rooms all along it).
 */
async function longWallOf(page: Page): Promise<number> {
  await setCamera(page, 'observer', 200, 255, 170, Math.PI, 0.2);
  await settle(page);
  return patch(await picture(page), await pixelOf(page, 200, 120, 5.5));
}

test('(b) 01:00, Medium: a lamp of power 0.5 in room A lights A\'s floor at least 3 times B\'s, through no wall, and A\'s side of the long wall along A and B (ruling T3-R4) at least twice as bright as without it; at power 0 the floors are within 5 %', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await setLightingSettings(page, MEDIUM);
  const floors: Record<string, number[]> = {};
  const longWall: Record<string, number> = {};
  for (const power of [0.5, 0]) {
    await openEditor(page);
    await setSkyClock(page, '2026-12-21T01:00');
    await build(page, TWO_ROOMS(power));
    floors[power] = [await floorOf(page, 0), await floorOf(page, 400)];
    longWall[power] = await longWallOf(page);
  }
  expect(longWall['0.5'], `the long wall ${longWall['0.5']} with the lamp, ${longWall['0']} without`).toBeGreaterThanOrEqual(2 * longWall['0']);
  const [a, b] = floors['0.5'];
  expect(a, `A ${a} and B ${b} with the lamp`).toBeGreaterThanOrEqual(3 * b);
  const [a0, b0] = floors['0'];
  expect(Math.abs(a0 - b0) / b0, `A ${a0} and B ${b0} without it`).toBeLessThanOrEqual(0.05);
  await guards.expectClean();
});

test('ruling on the lamps\' power (S6 amended): at night a white floor 150 cm under a lamp of power 0.5 is about 229 (within 15; BI-1 raised it from 186), not clipped', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await setLightingSettings(page, MEDIUM);
  await openEditor(page);
  await setSkyClock(page, '2026-12-21T01:00');
  await build(page, TWO_ROOMS(0.5));
  await setCamera(page, 'observer', 50, 200, 170, -Math.PI / 2, 0.9);
  await settle(page);
  const shot = await picture(page);
  const [x, y] = await pixelOf(page, 200, 0, 200);
  const under = rgb(shot, Math.round(x), Math.round(y));
  for (let k = 0; k < 3; k++) {
    expect(under[k], `the floor under the lamp ${under}`).toBeLessThan(255);
    // BI-1 (the owner's decision of 2026-12-22): 229 (measured 229,230,230), was 186; the lamp is 1.5 times brighter
    expect(Math.abs(under[k] - 229), `the floor under the lamp ${under}`).toBeLessThanOrEqual(15);
  }
  await guards.expectClean();
});

/** One room 3300 x 400 cm with its ceiling, 10 lamps of power 0.5 along its middle, 300 cm apart from x = 300, 200 cm up; `without` leaves one out (1 to 10). */
const ROW = (without = 0): string => `
  walls([[0, 0], [3300, 0], [3300, 400], [0, 400]], 250);
  room([[0, 0], [3300, 0], [3300, 400], [0, 400]]);
  for (let i = 1; i <= 10; i++) if (i !== ${without}) lamp(300 * i, 200, 200, 0.5);`;

/** The observer at the west end of the row, looking east along it, a little down. */
const alongRow = (page: Page, x = 20): Promise<void> => setCamera(page, 'observer', x, 200, 170, -Math.PI / 2, 0.25);

test('(c) Medium, 10 lamps in a row seen along it: the floor is lit under the 4 nearest; the 6th does not light (the floor under it is that of the same picture without it, within 5 %)', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await setLightingSettings(page, MEDIUM);
  const under: Record<string, number[]> = {};
  for (const without of [0, 6, 1]) {
    await openEditor(page);
    await setSkyClock(page, '2026-12-21T01:00');
    await build(page, ROW(without));
    await alongRow(page);
    await settle(page);
    const shot = await picture(page);
    under[without] = [];
    for (let i = 1; i <= 7; i++) under[without].push(patch(shot, await pixelOf(page, 300 * i, 0, 200)));
  }
  const all = under['0'];
  // with the 1st lamp left out the 5th lamp takes its slot: the floors under the 4 nearest of the full row are brighter than under the 6th and 7th
  for (let i = 0; i < 4; i++) {
    expect(all[i], `the floor under lamp ${i + 1}: ${all.map((v) => v.toFixed(3))}`).toBeGreaterThan(1.5 * all[5]);
  }
  expect(Math.abs(all[5] - under['6'][5]) / under['6'][5], `under the 6th with it ${all[5]} and without it ${under['6'][5]}`).toBeLessThanOrEqual(0.05);
  // the slots follow the camera: without the 1st lamp, the 5th is lit
  expect(under['1'][4], `under the 5th without the 1st ${under['1'][4]}, with it ${all[4]}`).toBeGreaterThan(1.2 * all[4]);
  await guards.expectClean();
});

test('(d) Medium, those 10 lamps, 20 camera places along the row: the programs are those of the first frame and no shadow map is drawn again', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await setLightingSettings(page, MEDIUM);
  await openEditor(page);
  await setSkyClock(page, '2026-12-21T01:00');
  await build(page, ROW());
  await alongRow(page);
  await settle(page);
  const info = (): Promise<{ programs: number; shadowUpdates: number }> => page.evaluate(`(() => ({ ...${VIEW}.canvas3D.getRenderInfo() }))()`);
  const first = await info();
  for (let i = 1; i <= 20; i++) {
    await alongRow(page, 20 + 150 * i);
    const now = await info();
    expect(now.programs, `place ${i}`).toBe(first.programs);
    expect(now.shadowUpdates, `place ${i}`).toBe(first.shadowUpdates);
  }
  await guards.expectClean();
});

test('(e) High, 21:30, a lamp: the context lost and given back draws the same picture (within 2 levels on 99.5 % of the pixels): the shadows and the lamps are back (ruling P-F9), with no console warning (final review A, M3: the objects of the lost context were deleted on the new one)', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  const warnings: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'warning') warnings.push(message.text());
  });
  await setLightingSettings(page, HIGH);
  await openEditor(page);
  await setSkyClock(page, '2026-06-21T21:30');
  await build(page, TWO_ROOMS(0.5));
  await setCamera(page, 'observer', 50, 200, 170, -Math.PI / 2, 0.9);
  await settle(page);
  const before = await picture(page);
  await page.evaluate(`new Promise((resolve) => {
    const canvas3D = ${VIEW}.canvas3D;
    const element = canvas3D.getHTMLElement();
    const lose = canvas3D.gl.getExtension('WEBGL_lose_context');
    element.addEventListener('webglcontextlost', () => setTimeout(() => lose.restoreContext(), 50), { once: true });
    element.addEventListener('webglcontextrestored', () => resolve(undefined), { once: true });
    lose.loseContext();
  })`);
  await settle(page);
  const after = await picture(page);
  let differing = 0;
  for (let i = 0; i < before.data.length; i += 4) {
    if ([0, 1, 2].some((k) => Math.abs(before.data[i + k] - after.data[i + k]) > 2)) differing++;
  }
  const pixels = before.data.length / 4;
  expect(differing / pixels, `${differing} of ${pixels} pixels differ by more than 2 levels`).toBeLessThanOrEqual(0.005);
  // the lamp's light is in both
  expect(patch(after, await pixelOf(page, 230, 0, 200)), 'the floor lit by the lamp').toBeGreaterThan(0.4);
  expect(warnings, 'console warnings').toEqual([]);
  await guards.expectClean();
});

/** A room 400 x 400 cm, closed by a ceiling, with a lamp in it and a window in the middle of its south wall, but none in its east wall. */
const WINDOWED_ROOM = (power: number): string => `
  walls([[0, 0], [400, 0], [400, 400], [0, 400]], 250);
  room([[0, 0], [400, 0], [400, 400], [0, 400]]);
  const window_ = new HomeDoorOrWindow(pieces.find((p) => p.isDoorOrWindow() && /window/i.test(p.getName())));
  window_.setWidth(200); window_.setHeight(150); window_.setX(200); window_.setY(400); window_.setElevation(60);
  home.addPieceOfFurniture(window_);
  lamp(200, 200, 200, ${power});
`;

test('01:00, High: a lamp in a closed room lights the ground outside its window, and not the ground behind a wall', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await setLightingSettings(page, HIGH);
  const ground: Record<string, number[]> = {};
  for (const power of [1, 0]) {
    await openEditor(page);
    await setSkyClock(page, '2026-12-21T01:00');
    await build(page, WINDOWED_ROOM(power));
    // from the south-east, looking north-west and down at the corner of the room
    await setCamera(page, 'observer', 900, 900, 500, 3 * Math.PI / 4, 0.6);
    await settle(page);
    const shot = await picture(page);
    ground[power] = [patch(shot, await pixelOf(page, 150, 0, 700)), patch(shot, await pixelOf(page, 520, 0, 200))];
  }
  const [[window, wall], [windowDark, wallDark]] = [ground['1'], ground['0']];
  expect(window, JSON.stringify(ground)).toBeGreaterThanOrEqual(1.3 * windowDark);
  expect(Math.abs(wall - wallDark), JSON.stringify(ground)).toBeLessThanOrEqual(0.01);
  await guards.expectClean();
});

test('01:00, High: five lamps light the ground outside their window together, the same from every side', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await setLightingSettings(page, HIGH);
  await openEditor(page);
  await setSkyClock(page, '2026-12-21T01:00');
  await build(page, `${WINDOWED_ROOM(0.7)} for (const x of [80, 110, 290, 320]) lamp(x, 330, 200, 0.6);`);
  const seen: number[][] = [];
  // from the south-west, the south-east and above: another lamp is the nearest each time
  for (const [x, y, z, yaw, pitch] of [[-500, 1000, 500, -3 * Math.PI / 4, 0.5], [900, 1000, 500, 3 * Math.PI / 4, 0.5], [200, 1400, 700, Math.PI, 0.6]]) {
    await setCamera(page, 'observer', x, y, z, yaw, pitch);
    await settle(page);
    const shot = await picture(page);
    seen.push([patch(shot, await pixelOf(page, -100, 0, 600)), patch(shot, await pixelOf(page, 500, 0, 600))]);
  }
  // the ground at each side of the window, where only the lamp of the other side shines
  for (const place of [0, 1]) {
    const lights = seen.map((view) => view[place]);
    expect(Math.min(...lights), JSON.stringify(seen)).toBeGreaterThan(0.23);
    expect(Math.max(...lights) / Math.min(...lights), JSON.stringify(seen)).toBeLessThan(1.1);
  }
  await guards.expectClean();
});

test('01:00, High: the lamp of a room raised off the ground does not shine through its floor', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await setLightingSettings(page, HIGH);
  const ground: Record<string, number[]> = {};
  for (const power of [1, 0]) {
    await openEditor(page);
    await setSkyClock(page, '2026-12-21T01:00');
    await build(page, `
      const level = new Level('raised', 0, 12, 250);
      home.addLevel(level);
      home.setSelectedLevel(level);
      walls([[0, 0], [400, 0], [400, 400], [0, 400]], 250);
      room([[0, 0], [400, 0], [400, 400], [0, 400]]);
      lamp(200, 200, 200, ${power});
    `);
    // raised once it is drawn, as a container is by the stands put under it
    await page.evaluate(`window.application.getHomes()[0].getLevels()[0].setElevation(62)`);
    await setCamera(page, 'observer', 900, 900, 500, 3 * Math.PI / 4, 0.6);
    await settle(page);
    const shot = await picture(page);
    // the ground beside the room, which a ray from the lamp through the edge of the floor reaches
    ground[power] = [patch(shot, await pixelOf(page, 235, 0, 440)), patch(shot, await pixelOf(page, 440, 0, 235))];
  }
  for (const place of [0, 1]) {
    expect(Math.abs(ground['1'][place] - ground['0'][place]), JSON.stringify(ground)).toBeLessThanOrEqual(0.01);
  }
  await guards.expectClean();
});
