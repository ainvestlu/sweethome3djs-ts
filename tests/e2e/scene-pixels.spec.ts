// The 3D view's pixels (page-code wave, plan 5, Task 1, ruling P5-D): fixture homes are drawn by the editor's own 3D view, in the aerial view and
// in the virtual visitor's, and the canvas is compared byte for byte with the PNGs drawn at the base (75b6238) and committed under
// fixtures/scene-pixels/. A task of plan 5 that changes how a home is built must keep every image: where a numbered defect changes one,
// the new image is committed with the defect (`RENDER_UPDATE_SCENE_PIXELS=1 npm run e2e -- tests/e2e/scene-pixels.spec.ts` rewrites them).
//
// Three homes:
// - the home saved by bb90e71 (fixtures/home-bb90e71: 4 walls, 1 room, 1 piece), opened as the baseline spec opens it;
// - a built home (5 walls with a coloured side and a textured side, a door and a window cut in them, a room with a textured floor and a ceiling,
//   a sofa, a polyline, a dimension line and a label, the default ground);
// - one piece of the default catalogue, mirrored, rotated and resized.
// The page is drawn only after every model and texture of the home reported that it was loaded (the page script `loadAll` waits for the
// callbacks of ModelManager and TextureManager, no timer), then two animation frames are awaited so that the canvas holds the new frame.
// The viewport is 700 x 632 so that the canvas is 400 x 300 (the dev page's layout, dev/editor.css).
import { test, expect, type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { DEV_PORT } from './support/constants';
import { attachGuards, EN_404_PATHS } from './support/guards';

const RUN_DIR = process.env.RENDER_E2E_RUN_DIR;
if (RUN_DIR === undefined || RUN_DIR === '') {
  throw new Error('RENDER_E2E_RUN_DIR is not set: run the suite with `npm run e2e` (playwright.config.ts sets it)');
}
const DATA_DIR = path.join(RUN_DIR, 'data');
const HOME_FIXTURE_DIR = path.join(__dirname, 'fixtures', 'home-bb90e71');
const PIXELS_DIR = path.join(__dirname, 'fixtures', 'scene-pixels');
const FIXTURE_NAME = 'Casa Fixture ñ';
const UPDATE = process.env.RENDER_UPDATE_SCENE_PIXELS === '1';

// Runs in the page: resolves when every model and texture of the home and of the catalogues has reported (loaded or failed) to the
// managers' observers, which is what the 3D view waits for before it draws the real model instead of its white box.
const LOAD_ALL = `
  (async () => {
    const application = window.application;
    const home = application.getHomes()[0];
    const preferences = application.getUserPreferences();
    const pending = [];
    const loadModel = (piece) => pending.push(new Promise((resolve) => ModelManager.getInstance().loadModel(piece.getModel(), false, { modelUpdated: resolve, modelError: resolve })));
    const loadTexture = (texture) => pending.push(new Promise((resolve) => TextureManager.getInstance().loadTexture(texture.getImage(), false, { textureUpdated: resolve, textureError: resolve })));
    for (const category of preferences.getFurnitureCatalog().getCategories()) {
      category.getFurniture().forEach(loadModel);
    }
    for (const category of preferences.getTexturesCatalog().getCategories()) {
      category.getTextures().forEach(loadTexture);
    }
    home.getFurniture().forEach(loadModel);
    for (const room of home.getRooms()) {
      for (const texture of [room.getFloorTexture(), room.getCeilingTexture()]) {
        if (texture !== null) loadTexture(texture);
      }
    }
    for (const wall of home.getWalls()) {
      for (const texture of [wall.getLeftSideTexture(), wall.getRightSideTexture()]) {
        if (texture !== null) loadTexture(texture);
      }
    }
    await Promise.all(pending);
  })()`;

// Runs in the page, after LOAD_ALL: the built home of the second image. Every coordinate is in centimetres.
const BUILD_HOME = `
  (() => {
    const application = window.application;
    const home = application.getHomes()[0];
    const preferences = application.getUserPreferences();
    const pieces = [];
    for (const category of preferences.getFurnitureCatalog().getCategories()) pieces.push(...category.getFurniture());
    const piece = (name) => pieces.find((p) => p.getName() === name);
    const textures = [];
    for (const category of preferences.getTexturesCatalog().getCategories()) textures.push(...category.getTextures());
    const texture = (name) => textures.find((t) => t.getName() === name);
    const walls = [new Wall(0, 0, 600, 0, 10, 250), new Wall(600, 0, 600, 400, 10, 250), new Wall(600, 400, 0, 400, 10, 250),
      new Wall(0, 400, 0, 0, 10, 250), new Wall(300, 0, 300, 400, 7.5, 250)];
    walls[0].setLeftSideColor(0xFFCC99);
    walls[1].setRightSideTexture(new HomeTexture(texture('Small bricks')));
    walls.forEach((wall) => home.addWall(wall));
    const room = new Room([[10, 10], [290, 10], [290, 390], [10, 390]]);
    room.setFloorTexture(new HomeTexture(texture('Wooden floor')));
    room.setCeilingColor(0xEEEEEE);
    home.addRoom(room);
    const door = new HomeDoorOrWindow(piece('Door'));
    door.setX(300); door.setY(200); door.setAngle(Math.PI / 2);
    home.addPieceOfFurniture(door);
    const window3D = new HomeDoorOrWindow(piece('Window'));
    window3D.setX(150); window3D.setY(0);
    home.addPieceOfFurniture(window3D);
    const sofa = new HomePieceOfFurniture(piece('Sofa'));
    sofa.setX(450); sofa.setY(300); sofa.setAngle(0.5);
    home.addPieceOfFurniture(sofa);
    const polyline = new Polyline([[320, 60], [560, 60], [560, 150]]);
    polyline.setVisibleIn3D(true); polyline.setElevation(1); polyline.setThickness(8); polyline.setColor(0xFF0000);
    home.addPolyline(polyline);
    const dimension = new DimensionLine(20, 330, 280, 330, 0);
    dimension.setElevationStart(0); dimension.setElevationEnd(0); dimension.setVisibleIn3D(true);
    home.addDimensionLine(dimension);
    const label = new Label('Salon', 150, 200);
    label.setPitch(0); label.setElevation(1); label.setStyle(new TextStyle(40)); label.setColor(0x00AA00);
    home.addLabel(label);
  })()`;

// Runs in the page: the home of the third image, one piece mirrored, rotated and resized.
const BUILD_PIECE = `
  (() => {
    const application = window.application;
    const home = application.getHomes()[0];
    const preferences = application.getUserPreferences();
    const pieces = [];
    for (const category of preferences.getFurnitureCatalog().getCategories()) pieces.push(...category.getFurniture());
    const armchair = new HomePieceOfFurniture(pieces.find((p) => p.getName() === 'Armchair'));
    armchair.setX(0); armchair.setY(0);
    armchair.setModelMirrored(true);
    armchair.setAngle(0.7);
    armchair.setWidth(armchair.getWidth() * 1.5);
    armchair.setDepth(armchair.getDepth() * 0.8);
    armchair.setHeight(armchair.getHeight() * 1.2);
    home.addPieceOfFurniture(armchair);
  })()`;

const nextFrames = (page: Page): Promise<unknown> => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));

/** Sets the camera of the home (`top` is the aerial view, `observer` the virtual visitor) and returns when the frame is drawn. */
async function setCamera(page: Page, kind: 'top' | 'observer', x: number, y: number, z: number, yaw: number, pitch: number): Promise<void> {
  const getter = kind === 'top' ? 'getTopCamera' : 'getObserverCamera';
  await page.evaluate(`(() => { const home = window.application.getHomes()[0]; const c = home.${getter}(); c.setX(${x}); c.setY(${y}); c.setZ(${z}); c.setYaw(${yaw}); c.setPitch(${pitch}); home.setCamera(c); })()`);
  await nextFrames(page);
}

/** In the page: the number of pixels that differ between two PNGs, and a PNG of the differences (differing pixels red on a dimmed copy of the base's image). */
const DIFF_PNGS = `(async (expectedBase64, actualBase64) => {
  const decode = async (base64) => {
    const bitmap = await createImageBitmap(new Blob([Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))], { type: 'image/png' }));
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width; canvas.height = bitmap.height;
    const context = canvas.getContext('2d');
    context.drawImage(bitmap, 0, 0);
    return context.getImageData(0, 0, bitmap.width, bitmap.height);
  };
  const expected = await decode(expectedBase64);
  const actual = await decode(actualBase64);
  if (expected.width !== actual.width || expected.height !== actual.height) return { differing: -1, size: [expected.width, expected.height, actual.width, actual.height], png: null };
  const out = new ImageData(expected.width, expected.height);
  let differing = 0;
  for (let i = 0; i < expected.data.length; i += 4) {
    const same = expected.data[i] === actual.data[i] && expected.data[i + 1] === actual.data[i + 1] && expected.data[i + 2] === actual.data[i + 2] && expected.data[i + 3] === actual.data[i + 3];
    if (same) { out.data[i] = expected.data[i] >> 2; out.data[i + 1] = expected.data[i + 1] >> 2; out.data[i + 2] = expected.data[i + 2] >> 2; out.data[i + 3] = 255; }
    else { differing++; out.data[i] = 255; out.data[i + 1] = 0; out.data[i + 2] = 0; out.data[i + 3] = 255; }
  }
  const canvas = document.createElement('canvas');
  canvas.width = out.width; canvas.height = out.height;
  canvas.getContext('2d').putImageData(out, 0, 0);
  return { differing, size: [expected.width, expected.height, actual.width, actual.height], png: canvas.toDataURL('image/png').slice('data:image/png;base64,'.length) };
})`;

async function expectPixels(page: Page, name: string): Promise<void> {
  const canvas = page.locator('#home-3D-view');
  const box = await canvas.boundingBox();
  expect(box).not.toBeNull();
  expect([box?.width, box?.height]).toEqual([400, 300]);
  const png = await canvas.screenshot();
  const file = path.join(PIXELS_DIR, `${name}.png`);
  const info = test.info();
  if (UPDATE) {
    // an update never compares a file with itself: the image is rewritten and the comparison is skipped, said in the report
    fs.mkdirSync(PIXELS_DIR, { recursive: true });
    fs.writeFileSync(file, png);
    info.annotations.push({ type: 'scene-pixels update', description: `${name}.png rewritten, not compared: commit it only with the numbered defect that changes it` });
    return;
  }
  expect(fs.existsSync(file), `${file} is missing: draw it at the base with RENDER_UPDATE_SCENE_PIXELS=1`).toBe(true);
  const expected = fs.readFileSync(file);
  if (png.equals(expected)) {
    return;
  }
  // a mismatch leaves the actual image, the base's and a diff where a person can open them (the run's output folder), never over the committed one
  const actualPath = info.outputPath(`${name}-actual.png`);
  fs.mkdirSync(path.dirname(actualPath), { recursive: true });
  fs.writeFileSync(actualPath, png);
  await info.attach(`${name}-actual.png`, { body: png, contentType: 'image/png' });
  await info.attach(`${name}-base.png`, { body: expected, contentType: 'image/png' });
  const diff = await page.evaluate<{ differing: number; size: number[]; png: string | null }>(`${DIFF_PNGS}(${JSON.stringify(expected.toString('base64'))}, ${JSON.stringify(png.toString('base64'))})`);
  let diffPath = 'no diff image (sizes differ)';
  if (diff.png !== null) {
    const diffBytes = Buffer.from(diff.png, 'base64');
    diffPath = info.outputPath(`${name}-diff.png`);
    fs.writeFileSync(diffPath, diffBytes);
    await info.attach(`${name}-diff.png`, { body: diffBytes, contentType: 'image/png' });
  }
  throw new Error(`${name}.png differs from the base's image (${diff.differing} pixels, sizes ${diff.size.join(' ')}): actual ${actualPath}, diff ${diffPath}, base ${file}`);
}

async function openEditor(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'application').getHomes().length)).toBe(1);
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 632 });
});

test('a built home with doors, windows, rooms, a textured floor, a polyline, a dimension line, a label and a sofa draws the same pixels', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await openEditor(page);
  await page.evaluate(LOAD_ALL);
  await page.evaluate(BUILD_HOME);
  await page.evaluate(LOAD_ALL);
  await setCamera(page, 'top', 300, 560, 800, Math.PI, 1.1);
  await expectPixels(page, 'built-aerial');
  await setCamera(page, 'observer', 500, 40, 150, 0, 0.25);
  await expectPixels(page, 'built-visitor');
  await setCamera(page, 'observer', 150, 350, 150, Math.PI, 0.1);
  await expectPixels(page, 'built-visitor-window');
  // the door's cut reaches the floor: seen from the room on its left, at an angle (yaw -1.97, looking from (60, 300) at (300, 200)), and the ceiling seen from under it, looking up
  await setCamera(page, 'observer', 60, 300, 110, -1.97, 0.05);
  await expectPixels(page, 'built-visitor-door');
  await setCamera(page, 'observer', 150, 120, 120, 0, -0.9);
  await expectPixels(page, 'built-visitor-ceiling');
  await guards.expectClean();
});

test('a mirrored, rotated and resized piece draws the same pixels', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await openEditor(page);
  await page.evaluate(LOAD_ALL);
  await page.evaluate(BUILD_PIECE);
  await page.evaluate(LOAD_ALL);
  await setCamera(page, 'top', 0, 250, 250, Math.PI, 0.9);
  await expectPixels(page, 'piece-aerial');
  await setCamera(page, 'observer', 0, 200, 120, Math.PI, 0.3);
  await expectPixels(page, 'piece-visitor');
  await guards.expectClean();
});

test('the home saved by bb90e71 draws the same pixels', async ({ page }) => {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const copied = fs.readdirSync(HOME_FIXTURE_DIR).filter((file) => file !== 'README.md');
  for (const file of copied) {
    fs.copyFileSync(path.join(HOME_FIXTURE_DIR, file), path.join(DATA_DIR, file));
  }
  try {
    const guards = await attachGuards(page, EN_404_PATHS);
    await openEditor(page);
    await page.locator('#toolbar-button-OPEN').click();
    const dialog = page.locator('.dialog-container.open-dialog.visible:not(.closing)');
    await dialog.locator('.home-list .item', { hasText: FIXTURE_NAME }).click();
    await dialog.locator('.dialog-ok-button').click();
    await expect.poll(() => page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].getName())).toBe(FIXTURE_NAME);
    await page.evaluate(LOAD_ALL);
    const bounds = await page.evaluate<number[]>(`(() => {
      const walls = window.application.getHomes()[0].getWalls();
      const xs = walls.flatMap((wall) => [wall.getXStart(), wall.getXEnd()]);
      const ys = walls.flatMap((wall) => [wall.getYStart(), wall.getYEnd()]);
      return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    })()`);
    const [minX, minY, maxX, maxY] = bounds;
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;
    await setCamera(page, 'top', centerX, maxY + (maxY - minY) * 0.9, 700, Math.PI, 1.1);
    await expectPixels(page, 'fixture-aerial');
    await setCamera(page, 'observer', centerX, maxY - 10, 170, Math.PI, 0.4);
    await expectPixels(page, 'fixture-visitor');
    await guards.expectClean();
  } finally {
    for (const file of copied) {
      fs.rmSync(path.join(DATA_DIR, file), { force: true });
    }
  }
});
