// The 3D view when the browser takes its WebGL context away and gives it back (the GPU was reset, or too many contexts are alive), and a pick at the
// very edge of the picture: the context is lost with WEBGL_lose_context, the view answers nothing to a pick and does not throw, and once the context is
// restored the picture is the one drawn before; a piece cut by the border of the picture is still picked at the pixels inside it.
import { test, expect, type Page } from '@playwright/test';
import { attachGuards, EN_404_PATHS } from './support/guards';
import { BUILD_HOME, LOAD_ALL, LOW, nextFrames, openEditor, setCamera, setLightingSettings, setSkyClock } from './support/scene-page';

const CANVAS = '#home-3D-view';

/** Runs in the page: the pick at a point of the canvas, as the mouse handlers ask for it, as a class name or null. */
const PICK_AT = (x: number, y: number): string => `
  (() => {
    const home = window.application.getHomes()[0];
    const component = window.application.getHomeController(home).getHomeController3D().getView();
    const rect = document.getElementById('home-3D-view').getBoundingClientRect();
    const item = component.getClosestItemAt(rect.left + ${x}, rect.top + ${y});
    return item === null ? null : item.constructor.name;
  })()`;

async function lose(page: Page, action: 'loseContext' | 'restoreContext'): Promise<void> {
  await page.evaluate(`(() => {
    // a lost context gives no extension: the first call keeps it
    const gl = document.getElementById('home-3D-view').getContext('webgl2');
    window.loseContextExtension = window.loseContextExtension || gl.getExtension('WEBGL_lose_context');
    window.loseContextExtension.${action}();
  })()`);
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 632 });
});

test('a lost WebGL context answers no pick, and its restoration draws the same picture again, with no console warning (final review A, M3: the objects of the lost context were deleted on the new one)', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  const warnings: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'warning') warnings.push(message.text());
  });
  await setLightingSettings(page, LOW);
  await openEditor(page);
  await setSkyClock(page, '2026-06-21T12:00');
  await page.evaluate(LOAD_ALL);
  await page.evaluate(BUILD_HOME);
  await page.evaluate(LOAD_ALL);
  await setCamera(page, 'top', 300, 560, 800, Math.PI, 1.1);
  const before = await page.locator(CANVAS).screenshot();
  expect(await page.evaluate(PICK_AT(100, 100)), 'the wall is picked before the loss').toBe('Wall');

  await lose(page, 'loseContext');
  await expect.poll(() => page.evaluate(`document.getElementById('home-3D-view').getContext('webgl2').isContextLost()`)).toBe(true);
  expect(await page.evaluate(PICK_AT(100, 100)), 'nothing is picked while the context is lost').toBeNull();

  await lose(page, 'restoreContext');
  await expect.poll(() => page.evaluate(`document.getElementById('home-3D-view').getContext('webgl2').isContextLost()`)).toBe(false);
  await nextFrames(page);
  await nextFrames(page);
  const after = await page.locator(CANVAS).screenshot();
  expect(Buffer.compare(after, before), 'the restored view is the picture drawn before').toBe(0);
  expect(await page.evaluate(PICK_AT(100, 100)), 'the wall is picked again').toBe('Wall');
  expect(warnings, 'console warnings').toEqual([]);
  await guards.expectClean();
});

test('a piece cut by the border of the picture is picked at its last pixel inside, and nothing outside it', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await setLightingSettings(page, LOW);
  await openEditor(page);
  await setSkyClock(page, '2026-06-21T12:00');
  await page.evaluate(LOAD_ALL);
  await page.evaluate(BUILD_HOME);
  await page.evaluate(LOAD_ALL);
  // the observer stands inside the room, so the walls run beyond every border of the picture
  await setCamera(page, 'observer', 500, 40, 150, 0, 0.25);
  const size = await page.evaluate(`(() => { const r = document.getElementById('home-3D-view').getBoundingClientRect(); return [r.width, r.height]; })()`);
  expect(await page.evaluate(PICK_AT(0, 0)), 'the first pixel').toBe('Wall');
  expect(await page.evaluate(PICK_AT(size[0] - 1, 0)), 'the last pixel of the first row').toBe('Wall');
  expect(await page.evaluate(PICK_AT(0, size[1] - 1)), 'the first pixel of the last row').toBe('Wall');
  expect(await page.evaluate(PICK_AT(size[0], 10)), 'a point on the right border line is outside').toBeNull();
  expect(await page.evaluate(PICK_AT(10, size[1])), 'a point on the bottom border line is outside').toBeNull();
  expect(await page.evaluate(PICK_AT(-1, 10)), 'a point left of the picture is outside').toBeNull();
  await guards.expectClean();
});
