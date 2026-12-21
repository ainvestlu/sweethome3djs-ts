// Fix round 1 of the lighting plan's Task 6 (the speed bench: an edit at Medium drew the whole sun's shadow map of the 300-wall home again; the controller asked for
// remedies that leave the pictures unchanged). ShadowRegion draws again only the part of the map that the edit reached: a depth map keeps the nearest depth of every
// caster whatever their order, so the map, and the picture drawn with it, are those of a drawing of all of it. Here in the browser, on the built home of the picture
// specs at Medium in the aerial view: a sofa moved, and a wall made lower, each draw a part of the map; the map's pixels and the picture are then compared with those
// of the same scene once all of the map is drawn again (a lost context given back: tests/unit/page/ShadowRegion.test.mjs proves the rest in Node).
import { test, expect, type Page } from '@playwright/test';
import { attachGuards, EN_404_PATHS } from './support/guards';
import { BUILD_HOME, LOAD_ALL, MEDIUM, nextFrames, openEditor, setCamera, setLightingSettings, setSkyClock } from './support/scene-page';

const VIEW = `window.application.getHomeController(window.application.getHomes()[0]).getHomeController3D().getView()`;

/** In the page: draws a frame now and returns the pixels of the sun's shadow map (its colour, the depth Three.js writes there) and of the picture. */
const PIXELS = `(() => {
  const canvas3D = ${VIEW}.canvas3D;
  canvas3D.drawScene();
  const renderer = canvas3D.renderer;
  let sun = null;
  canvas3D.threeScene.scene.traverse((o) => { if (o.isDirectionalLight) sun = o; });
  const map = sun.shadow.map;
  const mapPixels = new Uint8Array(map.width * map.height * 4);
  renderer.readRenderTargetPixels(map, 0, 0, map.width, map.height, mapPixels);
  const gl = renderer.getContext();
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const picture = new Uint8Array(gl.drawingBufferWidth * gl.drawingBufferHeight * 4);
  gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, picture);
  const digest = (bytes) => { let h = 2166136261; for (let i = 0; i < bytes.length; i++) { h = Math.imul(h ^ bytes[i], 16777619); } return h >>> 0; };
  let shadowed = 0;
  for (let i = 0; i < mapPixels.length; i += 4) { if (mapPixels[i] !== 255) shadowed++; }
  return { map: digest(mapPixels), picture: digest(picture), shadowed, size: map.width };
})()`;

/** In the page: the number of drawings of a part of the sun's map so far. */
const PARTS = `${VIEW}.lighting.getShadowParts()`;

/** Returns the pixels after the frames of an edit, and those of the same scene with all of the map drawn again. */
async function partAndAll(page: Page): Promise<{ part: { map: number; picture: number; shadowed: number; size: number }; all: { map: number; picture: number } }> {
  await nextFrames(page);
  const part = await page.evaluate<{ map: number; picture: number; shadowed: number; size: number }>(PIXELS);
  await page.evaluate(`${VIEW}.lighting.contextRestored()`);
  const all = await page.evaluate<{ map: number; picture: number }>(PIXELS);
  return { part, all };
}

test('Task 6 fix rounds 1 and 2: a moved sofa, a lower wall and a moved sheared sofa draw a part of the sun\'s shadow map at Medium; the map and the picture are those of all of it drawn again', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await setLightingSettings(page, MEDIUM);
  await openEditor(page);
  await setSkyClock(page, '2026-06-21T10:00');
  await page.evaluate(LOAD_ALL);
  await page.evaluate(BUILD_HOME);
  await setCamera(page, 'top', 300, 900, 900, Math.PI, 0.8);
  await expect.poll(() => page.evaluate(`${VIEW}.canvas3D.isLoadingCompleted()`)).toBe(true);
  await nextFrames(page);
  const before = await page.evaluate<number>(PARTS);
  await page.evaluate(`(() => { const sofa = window.application.getHomes()[0].getFurniture().find((p) => p.getName() === 'Sofa'); sofa.setX(sofa.getX() - 60); })()`);
  const sofa = await partAndAll(page);
  expect(await page.evaluate<number>(PARTS), 'the sofa drew a part of the map').toBe(before + 1);
  expect(sofa.part.size).toBe(2048);
  expect(sofa.part.shadowed, 'the map holds the home').toBeGreaterThan(1000);
  expect(sofa.part.map, 'the map').toBe(sofa.all.map);
  expect(sofa.part.picture, 'the picture').toBe(sofa.all.picture);
  await page.evaluate(`window.application.getHomes()[0].getWalls()[4].setHeight(150)`);
  const wall = await partAndAll(page);
  expect(await page.evaluate<number>(PARTS), 'the wall drew a part of the map').toBe(before + 2);
  expect(wall.part.map, 'the map').toBe(wall.all.map);
  expect(wall.part.picture, 'the picture').toBe(wall.all.picture);
  expect(wall.part.map, 'the wall changed the map').not.toBe(sofa.part.map);
  // fix round 2 (re-review I-1): the sofa's model turned 45 degrees about the vertical, the sofa made twice as wide and 0.4 times as deep, in the middle of the
  // home: its size scale over the turned model shears its meshes' world matrices; moved, its rectangle must hold every pixel it draws, before and after
  await page.evaluate(`(() => {
    const sofa = window.application.getHomes()[0].getFurniture().find((p) => p.getName() === 'Sofa');
    const c = Math.cos(45 * Math.PI / 180), s = Math.sin(45 * Math.PI / 180);
    sofa.setModelRotation([[c, 0, s], [0, 1, 0], [-s, 0, c]]);
    sofa.setX(300); sofa.setY(200); sofa.setAngle(0);
    sofa.setWidth(sofa.getWidth() * 2); sofa.setDepth(sofa.getDepth() * 0.4);
  })()`);
  await expect.poll(() => page.evaluate(`${VIEW}.canvas3D.isLoadingCompleted()`)).toBe(true);
  await partAndAll(page);
  const parts = await page.evaluate<number>(PARTS);
  await page.evaluate(`(() => { const sofa = window.application.getHomes()[0].getFurniture().find((p) => p.getName() === 'Sofa'); sofa.setX(sofa.getX() + 10); sofa.setY(sofa.getY() + 10); })()`);
  const sheared = await partAndAll(page);
  expect(await page.evaluate<number>(PARTS), 'the sheared sofa drew a part of the map').toBe(parts + 1);
  expect(sheared.part.map, 'the map').toBe(sheared.all.map);
  expect(sheared.part.picture, 'the picture').toBe(sheared.all.picture);
  await guards.expectClean();
});
