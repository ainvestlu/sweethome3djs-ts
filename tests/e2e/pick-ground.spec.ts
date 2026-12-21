// The ground never hides what stands on it from a pick (plan "The 3D drawing on Three.js", Task 5, defect 848). The base drew its picking picture with a 16-bit depth buffer
// under the clip distances of a 24-bit one, so in a large home seen from far the floors and the ground, 0.5 cm apart, had the same depth in bands of the picture and the ground,
// drawn first, won: a pick over a floor answered nothing. Java 3D picks the closest geometry by a ray and always answers the floor. The picks over a large aerial view must be
// the same with the ground taken out of the picking (the answer a pick without a depth to lose gives).
import { test, expect, type Page } from '@playwright/test';
import { attachGuards, EN_404_PATHS } from './support/guards';
import { LOW, openEditor, setCamera, setLightingSettings, setSkyClock } from './support/scene-page';

// Runs in the page: a grid of 10 x 10 rooms of 360 cm in cells of 400 cm, the 300 walls of the cells (their transparency makes them not pickable: the picks fall on the floors), seen from above.
const BUILD_LARGE_HOME = `
  (() => {
    const home = window.application.getHomes()[0];
    window.application.getHomeController(home).getHomeController3D().topCameraState.setAerialViewCenteredOnSelectionEnabled(false);
    for (let i = 0; i < 150; i++) {
      const column = i % 10, row = Math.floor(i / 10);
      home.addWall(new Wall(column * 400, row * 400, (column + 1) * 400, row * 400, 10, 250));
      home.addWall(new Wall(Math.floor(i / 15) * 400, (i % 15) * 400, Math.floor(i / 15) * 400, (i % 15 + 1) * 400, 10, 250));
    }
    for (let i = 0; i < 100; i++) {
      const x = (i % 10) * 400, y = Math.floor(i / 10) * 400;
      home.addRoom(new Room([[x + 20, y + 20], [x + 380, y + 20], [x + 380, y + 380], [x + 20, y + 380]]));
    }
    home.getEnvironment().setWallsAlpha(0.5);
  })()`;

/** In the page: the kind of the item at each point of a grid over the canvas. */
const GRID = `
  (() => {
    const home = window.application.getHomes()[0];
    const view = window.application.getHomeController(home).getHomeController3D().getView();
    const rect = document.getElementById('home-3D-view').getBoundingClientRect();
    const picks = [];
    for (let row = 0; row < 15; row++) {
      for (let column = 0; column < 20; column++) {
        const item = view.getClosestItemAt(rect.left + 10 + 20 * column, rect.top + 10 + 20 * row);
        picks.push(item === null ? '.' : item instanceof Room ? 'R' : 'o');
      }
    }
    return picks.join('');
  })()`;

const settle = (page: Page): Promise<unknown> => page.evaluate(() => new Promise((resolve) =>
  setTimeout(() => setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(resolve)), 0), 0)));

test('over a large home seen from afar a pick finds the floor wherever the ground is not in front of it, as with the ground out of the picking (defect 848)', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await setLightingSettings(page, LOW);
  await openEditor(page);
  await setSkyClock(page, '2026-06-21T12:00');
  await page.evaluate(BUILD_LARGE_HOME);
  await setCamera(page, 'top', 2000, 4800, 4000, Math.PI, 0.9);
  await settle(page);
  const picks = await page.evaluate<string>(GRID);
  await page.evaluate(`(() => {
    const home = window.application.getHomes()[0];
    const view = window.application.getHomeController(home).getHomeController3D().getView();
    const walk = (node) => { if (node instanceof Ground3D) { node.setPickable(false); } else if (node.getChildren) { node.getChildren().forEach(walk); } };
    walk(view.canvas3D.getScene());
    view.canvas3D.repaint();
  })()`);
  await settle(page);
  const withoutGround = await page.evaluate<string>(GRID);
  expect([...withoutGround].filter((c) => c === 'R').length, 'the grid has floors to find').toBeGreaterThan(100);
  expect(picks).toBe(withoutGround);
  await guards.expectClean();
});

// The picture half of defect 848: Three.js's depth buffer left the ground in bands over the floors of the same home (14 800 pixels of this picture with a polygon
// offset of 0 and 1 step, against 141 with the ground taken out: the horizon and the ground's own grey). Since the lighting (the lighting plan, Task 2) the ground is
// hazed and the background's ground plane is not, so only the pixels of the floors are compared.
const COUNT = `(async (a, b) => {
  const load = async (s) => { const i = await createImageBitmap(new Blob([Uint8Array.from(atob(s), (c) => c.charCodeAt(0))], { type: 'image/png' })); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data; };
  const x = await load(a), y = await load(b); let n = 0;
  // a pixel of a floor (red) without the ground that is not a floor's with it: the ground drawn over the floor. The lit ground and the background's ground plane
  // differ by the haze (the lighting plan, Task 2), so the pixels of the ground, and those of the floors' edges, which mix the two, are not compared
  const red = (d, i) => d[i] > 2 * d[i + 1] && d[i] > 2 * d[i + 2];
  for (let i = 0; i < x.length; i += 4) if (red(y, i) && !red(x, i)) n++;
  return n; })`;

test('over a large home seen from afar the picture shows no band of ground over the floors (defect 848)', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await setLightingSettings(page, LOW);
  await openEditor(page);
  await setSkyClock(page, '2026-06-21T12:00');
  await page.evaluate(BUILD_LARGE_HOME);
  await page.evaluate(`(() => { const home = window.application.getHomes()[0]; for (const room of home.getRooms()) room.setFloorColor(0xCC3333); for (const wall of home.getWalls().slice()) home.deleteWall(wall); })()`);
  await setCamera(page, 'top', 2000, 4800, 4000, Math.PI, 0.9);
  const shot = async (): Promise<string> => { await settle(page); return (await page.locator('#home-3D-view').screenshot()).toString('base64'); };
  const grounds = (visible: boolean): Promise<unknown> => page.evaluate(`(() => {
    const home = window.application.getHomes()[0];
    const view = window.application.getHomeController(home).getHomeController3D().getView();
    view.canvas3D.threeScene.scene.traverse((o) => { if (o.isMesh && o.geometry.boundingBox === null) o.geometry.computeBoundingBox(); if (o.isMesh && o.geometry.boundingBox.max.x - o.geometry.boundingBox.min.x > 10000) o.visible = ${visible}; });
    view.canvas3D.repaint();
  })()`);
  const withGround = await shot();
  await grounds(false);
  const withoutGround = await shot();
  const differing = await page.evaluate<number>(`${COUNT}(${JSON.stringify(withGround)}, ${JSON.stringify(withoutGround)})`);
  expect(differing, 'pixels of a floor that the ground changes').toBeLessThan(400);
  await guards.expectClean();
});
