// The 3D view's pixels (page-code wave, plan 5, Task 1, ruling P5-D): fixture homes are drawn by the editor's own 3D view, in the aerial view and
// in the virtual visitor's, and the canvas is compared byte for byte with the PNGs drawn at the base (75b6238) and committed under
// fixtures/scene-pixels/. A task of plan 5 that changes how a home is built must keep every image: where a numbered defect changes one,
// the new image is committed with the defect (`RENDER_UPDATE_SCENE_PIXELS=1 npm run e2e -- tests/e2e/scene-pixels.spec.ts` rewrites them).
//
// Three homes:
// - the home saved by bb90e71 (fixtures/home-bb90e71: 4 walls, 1 room, 1 piece), opened as the baseline spec opens it;
// - a built home (5 walls with a coloured side and a textured side, a door and a window cut in them, a room with a textured floor and a ceiling,
//   a sofa, a polyline, a dimension line and a label, the default ground);
// - one piece of the default catalogue, mirrored, rotated and resized;
// - a second built home (the plan "The 3D drawing on Three.js", Task 1, recorded before the 3D drawing moves to Three.js) for what is drawn through glass: a window in the
//   front wall, a mirrored window and a glass door in the back wall on one line of sight (x = 300), a sofa behind the mirrored window, a selected dimension line, a polyline and a label.
// The page is drawn only after every model and texture of the home reported that it was loaded (the page script `loadAll` waits for the
// callbacks of ModelManager and TextureManager, no timer), then two animation frames are awaited so that the canvas holds the new frame.
// The viewport is 700 x 632 so that the canvas is 400 x 300 (the dev page's layout, page/editor.css).
import { test, expect, type Page } from '@playwright/test';
import path from 'node:path';
import { DEV_PORT } from './support/constants';
import { snapshotDataDir } from './support/data-dir';
import { designAddress, FIXTURE_NAME, seedFixtureDesign } from './support/backend';
import { attachGuards, EN_404_PATHS } from './support/guards';
import { expectPng } from './support/pixels';
import { BUILD_GLASS, BUILD_HOME, LOAD_ALL, LOW, openEditor, setCamera, setLightingSettings, setSkyClock } from './support/scene-page';

const PIXELS_DIR = path.join(__dirname, 'fixtures', 'scene-pixels');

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

async function expectPixels(page: Page, name: string): Promise<void> {
  const canvas = page.locator('#home-3D-view');
  const box = await canvas.boundingBox();
  expect(box).not.toBeNull();
  expect([box?.width, box?.height]).toEqual([400, 300]);
  await expectPng(page, await canvas.screenshot(), PIXELS_DIR, name, 'RENDER_UPDATE_SCENE_PIXELS');
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 632 });
  // the lighting plan, Task 2: the pictures are taken at Low, in Madrid at noon on 21 June 2026 (setSkyClock after the editor opens)
  await setLightingSettings(page, LOW);
});

test('a built home with doors, windows, rooms, a textured floor, a polyline, a dimension line, a label and a sofa draws the same pixels', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await openEditor(page);
  await setSkyClock(page, '2026-06-21T12:00');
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

test('a second built home draws, through its glass, the same pixels', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await openEditor(page);
  await setSkyClock(page, '2026-06-21T12:00');
  await page.evaluate(LOAD_ALL);
  await page.evaluate(BUILD_GLASS);
  await page.evaluate(LOAD_ALL);
  // from outside the front wall, along the line x = 300: through the front window, the mirrored window and the French window (three panes in line,
  // with the sofa between the first two)
  await setCamera(page, 'observer', 300, -220, 140, 0, 0.05);
  await expectPixels(page, 'transparent-front');
  // from beyond the back wall, the same line the other way: the French window, the mirrored window, the sofa behind it, the front window
  await setCamera(page, 'observer', 300, 640, 140, Math.PI, 0.05);
  await expectPixels(page, 'transparent-back');
  // the mirrored window and what is behind it, from above
  await setCamera(page, 'top', 300, 380, 300, Math.PI, 0.9);
  await expectPixels(page, 'mirrored-transparent');
  // the selected dimension line, the polyline and the label, from above
  await setCamera(page, 'top', 270, 330, 520, Math.PI, 1.35);
  await expectPixels(page, 'lines-and-label');
  await guards.expectClean();
});

test('a mirrored, rotated and resized piece draws the same pixels', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await openEditor(page);
  await setSkyClock(page, '2026-06-21T12:00');
  await page.evaluate(LOAD_ALL);
  await page.evaluate(BUILD_PIECE);
  await page.evaluate(LOAD_ALL);
  await setCamera(page, 'top', 0, 250, 250, Math.PI, 0.9);
  await expectPixels(page, 'piece-aerial');
  await setCamera(page, 'observer', 0, 200, 120, Math.PI, 0.3);
  await expectPixels(page, 'piece-visitor');
  await guards.expectClean();
});

test('the home saved by bb90e71 draws the same pixels', async ({ page, request }) => {
  const restoreData = snapshotDataDir();
  try {
    const design = await seedFixtureDesign(request);
    const guards = await attachGuards(page, EN_404_PATHS);
    await openEditor(page, designAddress(design));
    await expect.poll(() => page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].getName())).toBe(FIXTURE_NAME);
    await setSkyClock(page, '2026-06-21T12:00');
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
    restoreData();
  }
});
