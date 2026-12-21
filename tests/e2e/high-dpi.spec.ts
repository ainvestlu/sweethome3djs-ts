// The 3D view on a high-DPI screen (the plan "The 3D drawing on Three.js", Task 6, step 2): in a second browser context with `deviceScaleFactor: 2`, the canvas has two device pixels
// for a CSS pixel (800 x 600 for the 400 x 300 view), the picture is sharp (not a 400 x 300 picture enlarged: its 2 x 2 blocks are not all one colour, and it
// is close to the ratio 1 picture once its blocks are averaged), a pick at CSS coordinates tells apart the two device pixels of one CSS pixel at the edge of a piece, and the ratio 1
// picture is the recorded one (the step changes nothing at ratio 1). The lighting plan, Task 3: Medium draws the sun's shadows, which Low (the other picture specs) does not, so
// the ratio 1 picture is recorded at Medium, fixtures/scene-pixels/built-aerial-medium.png (RENDER_UPDATE_SCENE_PIXELS=1 rewrites it).
import { test, expect, type Browser, type BrowserContext, type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { attachGuards, EN_404_PATHS, type Guards } from './support/guards';
import { BUILD_HOME, LOAD_ALL, MEDIUM, openEditor, setCamera, setLightingSettings, setSkyClock } from './support/scene-page';

const PIXELS_DIR = path.join(__dirname, 'fixtures', 'scene-pixels');
const UPDATE = process.env.RENDER_UPDATE_SCENE_PIXELS === '1';

/** A page at the given ratio with the built home, its guards attached before it loads (a load-time error, 404 or CSP violation at that ratio is seen); its context is
 * added to <code>contexts</code> at once, for the test to close whatever happens. */
async function openBuilt(browser: Browser, baseURL: string | undefined, ratio: number, contexts: BrowserContext[]): Promise<{ page: Page; guards: Guards }> {
  const context = await browser.newContext({ baseURL, deviceScaleFactor: ratio, viewport: { width: 700, height: 632 }, locale: 'en-US' });
  contexts.push(context);
  const page = await context.newPage();
  const guards = await attachGuards(page, EN_404_PATHS);
  // Medium (ruling P-F10): Low draws at a ratio of 1
  await setLightingSettings(page, MEDIUM);
  await openEditor(page);
  await setSkyClock(page, '2026-06-21T12:00');
  await page.evaluate(LOAD_ALL);
  await page.evaluate(BUILD_HOME);
  await page.evaluate(LOAD_ALL);
  await setCamera(page, 'top', 300, 560, 800, Math.PI, 1.1);
  return { page, guards };
}

/** In the page: the pixels of a PNG (base64), as rows of [r, g, b], and its size. */
const DECODE = `(async (b64) => {
  const bitmap = await createImageBitmap(new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))], { type: 'image/png' }));
  const canvas = document.createElement('canvas'); canvas.width = bitmap.width; canvas.height = bitmap.height;
  const context = canvas.getContext('2d'); context.drawImage(bitmap, 0, 0);
  const data = context.getImageData(0, 0, bitmap.width, bitmap.height).data;
  return { width: bitmap.width, height: bitmap.height, data: Array.from(data) };
})`;

interface Decoded { width: number; height: number; data: number[] }
const decode = (page: Page, png: Buffer): Promise<Decoded> => page.evaluate<Decoded>(`${DECODE}(${JSON.stringify(png.toString('base64'))})`);

// In the page: for each row of a few, the picks at x = i + 0.25 and i + 0.75 CSS pixels (the two device pixels of CSS pixel i at ratio 2) as item identities
const PICK_PAIRS = `(() => {
  const home = window.application.getHomes()[0];
  const component = window.application.getHomeController(home).getHomeController3D().getView();
  const rect = document.getElementById('home-3D-view').getBoundingClientRect();
  const ids = new Map();
  const id = (item) => { if (item === null) return -1; if (!ids.has(item)) ids.set(item, ids.size); return ids.get(item); };
  const pairs = [];
  for (let y = 20.25; y < 300; y += 10) {
    for (let i = 0; i < 400; i++) {
      const a = id(component.getClosestItemAt(rect.left + i + 0.25, rect.top + y));
      const b = id(component.getClosestItemAt(rect.left + i + 0.75, rect.top + y));
      if (a !== b) pairs.push([i, y]);
    }
  }
  return pairs;
})()`;

test('at a device pixel ratio of 2 the 3D view has two device pixels for a CSS pixel, a sharp picture, and a pick that tells apart the two pixels of one CSS pixel at an edge', async ({ browser, baseURL }) => {
  const contexts: BrowserContext[] = [];
  try {
    const { page, guards } = await openBuilt(browser, baseURL, 2, contexts);
    expect(await page.evaluate(() => { const c = document.getElementById('home-3D-view'); return [c instanceof HTMLCanvasElement ? c.width : -1, c instanceof HTMLCanvasElement ? c.height : -1, devicePixelRatio]; })).toEqual([800, 600, 2]);
    const picture = await decode(page, await page.locator('#home-3D-view').screenshot());
    expect([picture.width, picture.height]).toEqual([800, 600]);
    // sharp: an enlarged 400 x 300 picture has every 2 x 2 block of one colour; a picture drawn at 800 x 600 has many that are not
    const at = (x: number, y: number, k: number): number => picture.data[(y * picture.width + x) * 4 + k];
    let blocks = 0;
    let mixed = 0;
    for (let y = 0; y < 600; y += 2) {
      for (let x = 0; x < 800; x += 2) {
        blocks++;
        if ([0, 1, 2].some((k) => at(x, y, k) !== at(x + 1, y, k) || at(x, y, k) !== at(x, y + 1, k) || at(x, y, k) !== at(x + 1, y + 1, k))) mixed++;
      }
    }
    expect(mixed / blocks, 'the share of 2 x 2 blocks that are not one colour').toBeGreaterThan(0.05);
    // the same view at ratio 1, averaged by blocks, is close to it
    const low = await openBuilt(browser, baseURL, 1, contexts);
    const small = await decode(low.page, await low.page.locator('#home-3D-view').screenshot());
    expect([small.width, small.height]).toEqual([400, 300]);
    let total = 0;
    for (let y = 0; y < 300; y++) {
      for (let x = 0; x < 400; x++) {
        for (let k = 0; k < 3; k++) {
          const mean = (at(2 * x, 2 * y, k) + at(2 * x + 1, 2 * y, k) + at(2 * x, 2 * y + 1, k) + at(2 * x + 1, 2 * y + 1, k)) / 4;
          total += Math.abs(mean - small.data[(y * 400 + x) * 4 + k]);
        }
      }
    }
    expect(total / (400 * 300 * 3), 'the mean difference, in levels, between the ratio 2 picture averaged by blocks and the ratio 1 picture').toBeLessThan(6);
    // ratio 1 draws what was recorded (at Medium)
    const file = path.join(PIXELS_DIR, 'built-aerial-medium.png');
    const shot = await low.page.locator('#home-3D-view').screenshot();
    if (UPDATE) {
      fs.writeFileSync(file, shot);
      test.info().annotations.push({ type: 'scene-pixels update', description: 'built-aerial-medium.png rewritten, not compared' });
    }
    expect(shot.equals(fs.readFileSync(file)), 'the ratio 1 picture is the recorded built-aerial-medium.png').toBe(true);
    // a pick at CSS coordinates: at ratio 1 the two half pixels of a CSS pixel always agree, at ratio 2 they differ at some edge of a piece
    expect((await low.page.evaluate<number[][]>(PICK_PAIRS)).length, 'ratio 1: no pixel is split').toBe(0);
    const split = await page.evaluate<number[][]>(PICK_PAIRS);
    expect(split.length, 'ratio 2: edges between two items are told within a CSS pixel').toBeGreaterThan(0);
    // and the picture agrees: at the first such edge the two device pixels have not the same colour
    const [column, y] = split[0];
    const row = Math.floor(y * 2);
    const same = [0, 1, 2].every((k) => at(column * 2, row, k) === at(column * 2 + 1, row, k));
    expect(same, 'the device pixels of the split CSS pixel differ in the picture').toBe(false);
    await guards.expectClean();
    await low.guards.expectClean();
  } finally {
    for (const context of contexts) {
      await context.close();
    }
  }
});
