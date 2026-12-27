// The 3D view (sh3djs/src/ui/HomeComponent3D.ts and its View3D*.ts; page-code wave, plan 7, step 3) where only a browser tells: the areas of the arrows' map get the clicks of the picture, a key
// with several modifiers acts (item 83), and the canvas has the pixels of a box of fractional size on a screen of ratio 2 (item 117).
import { test, expect, type Page } from '@playwright/test';
import { attachGuards, EN_404_PATHS } from './support/guards';
import { MEDIUM, nextFrames, openEditor, setLightingSettings } from './support/scene-page';

/** The place and the angles of the camera of the page's home. */
const camera = (page: Page): Promise<number[]> => page.evaluate(() => {
  const shown = Reflect.get(window, 'application').getHomes()[0].getCamera();
  return [shown.getX(), shown.getY(), shown.getZ(), shown.getYaw(), shown.getPitch()].map(Number);
});

test('the arrows over the 3D view turn the camera as long as they are pressed, and stop when they are released', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await openEditor(page);
  await page.evaluate(() => {
    const application = Reflect.get(window, 'application');
    const home = application.getHomes()[0];
    home.setCamera(home.getObserverCamera());
    application.getUserPreferences().setNavigationPanelVisible(true);
  });
  const picture = page.locator('.navigation-panel-image');
  await expect(picture).toBeVisible();
  const box = await picture.boundingBox();
  if (box === null) throw new Error('the arrows have no box');
  const before = await camera(page);
  // the middle of the right arrow, in the picture's coordinates
  await page.mouse.move(box.x + 42, box.y + 28);
  await page.mouse.down();
  // more than the first turn: it goes on while the button is down
  await expect.poll(async () => (await camera(page))[3] - before[3]).toBeGreaterThan(2.5 * Math.PI / 60);
  await page.mouse.up();
  const released = await camera(page);
  await page.evaluate(() => new Promise((resolve) => { setTimeout(resolve, 200); }));
  expect(await camera(page)).toEqual(released);
  await guards.expectClean();
});

test('Alt and Shift with an arrow key move the visitor sideways, and Control pressed under Shift starts the duplication (item 83)', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await openEditor(page);
  await page.evaluate(() => {
    const application = Reflect.get(window, 'application');
    const home = application.getHomes()[0];
    home.setCamera(home.getObserverCamera());
    const controller = application.getHomeController(home).getHomeController3D();
    const calls: boolean[] = [];
    Reflect.set(window, 'testDuplications', calls);
    const original = controller.setDuplicationActivated.bind(controller);
    controller.setDuplicationActivated = (activated: boolean): void => { calls.push(activated); original(activated); };
  });
  await page.locator('#home-3D-view').focus();
  const before = await camera(page);
  await page.keyboard.press('Alt+Shift+ArrowRight');
  const after = await camera(page);
  expect(Math.hypot(after[0] - before[0], after[1] - before[1])).toBeCloseTo(10, 2);
  await page.keyboard.down('Shift');
  await page.keyboard.down('Control');
  await page.keyboard.up('Control');
  await page.keyboard.up('Shift');
  expect(await page.evaluate(() => Reflect.get(window, 'testDuplications'))).toEqual([true, false]);
  await guards.expectClean();
});

test('on a screen of ratio 2 the canvas has the pixels of its box, a fraction of a CSS pixel included (item 117)', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, deviceScaleFactor: 2, viewport: { width: 900, height: 700 }, locale: 'en-US' });
  try {
    const page = await context.newPage();
    const guards = await attachGuards(page, EN_404_PATHS);
    // Low draws at a ratio of 1
    await setLightingSettings(page, MEDIUM);
    await openEditor(page);
    const sizes = await page.evaluate(() => {
      const canvas = document.getElementById('home-3D-view');
      if (!(canvas instanceof HTMLCanvasElement)) throw new Error('no canvas');
      canvas.style.width = '400.5px';
      canvas.style.height = '383.5px';
      window.dispatchEvent(new Event('resize'));
      const box = canvas.getBoundingClientRect();
      return { canvas: [canvas.width, canvas.height], box: [Math.round(box.width * 2), Math.round(box.height * 2)] };
    });
    // 400.5 x 383.5 and the border of 1 px under the canvas
    expect(sizes.box).toEqual([801, 769]);
    expect(sizes.canvas).toEqual(sizes.box);
    await nextFrames(page);
    await guards.expectClean();
  } finally {
    await context.close();
  }
});
