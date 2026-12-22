// The 3D view draws each edit of a wall, a room or a level by itself (defect 838): no camera move helps it here. Each edit, and its undo, is made
// as the user makes it (the plan's mouse, the wall and level controllers), and the picture the view then holds must equal the one a forced repaint
// gives and differ from the one before the edit. Nothing is selected or moved between the pictures, so only the view's own listeners ask for frames.
import { test, expect, type Page } from '@playwright/test';
import { attachGuards, EN_404_PATHS } from './support/guards';
import { hideLightingBar, LOW, noVegetation, plainGround, setLightingSettings, setSkyClock } from './support/scene-page';

// Runs in the page: four outer walls, an inner wall and a coloured room on one level, and a low wall on a second one at the same elevation. The edits
// stay inside the outer walls and the aerial view is not centred on the selection: a change of the bounds it follows would move its camera, which
// draws a frame. Centimetres.
const BUILD_HOME = `
  (() => {
    const application = window.application;
    const home = application.getHomes()[0];
    const plan = application.getHomeController(home).getPlanController();
    // The controller's own state, not the preference: a preference is saved on the server for the specs that follow, the language with it
    application.getHomeController(home).getHomeController3D().topCameraState.setAerialViewCenteredOnSelectionEnabled(false);
    const ground = new Level('Ground', 0, 12, 250);
    const partitions = new Level('Partitions', 0, 12, 250);
    home.addLevel(ground);
    home.addLevel(partitions);
    home.setSelectedLevel(partitions);
    home.addWall(new Wall(60, 60, 60, 160, 10, 80));
    home.setSelectedLevel(ground);
    for (const [xStart, yStart, xEnd, yEnd] of [[0, 0, 600, 0], [600, 0, 600, 400], [600, 400, 0, 400], [0, 400, 0, 0]]) {
      home.addWall(new Wall(xStart, yStart, xEnd, yEnd, 10, 250));
    }
    const inner = new Wall(300, 100, 300, 250, 10, 150);
    inner.setLeftSideColor(0x3366CC);
    inner.setRightSideColor(0xCC6633);
    home.addWall(inner);
    const room = new Room([[360, 60], [540, 60], [540, 240], [360, 240]]);
    room.setFloorColor(0x22AA44);
    home.addRoom(room);
    home.setSelectedItems([]);
    window.repaintTest = { home, plan, controller: application.getHomeController(home), ground, partitions, inner, room };
  })()`;

interface Edit {
  readonly name: string;
  /** Runs in the page before the first picture: what the edit needs selected. */
  readonly prepare: string;
  readonly edit: string;
}

const MOUSE_DRAG = (x: number, y: number, toX: number, toY: number): string =>
  `plan.moveMouse(${x}, ${y}); plan.pressMouse(${x}, ${y}, 1, false, false, false, true); plan.moveMouse(${toX}, ${toY}); plan.releaseMouse(${toX}, ${toY});`;

const EDITS: readonly Edit[] = [
  {
    name: "a wall's height",
    prepare: 'home.setSelectedItems([inner]);',
    edit: `const walls = new WallController(home, controller.preferences, controller.viewFactory, controller.contentManager, controller.undoSupport);
      walls.setRectangularWallHeight(60);
      walls.modifyWalls();`,
  },
  { name: 'an inner wall moved', prepare: 'home.setSelectedItems([inner]);', edit: MOUSE_DRAG(300, 150, 240, 180) },
  { name: "a room's point moved", prepare: 'home.setSelectedItems([room]);', edit: MOUSE_DRAG(360, 240, 420, 180) },
  { name: 'a level hidden', prepare: 'home.setSelectedItems([]); home.setSelectedLevel(partitions);', edit: 'plan.toggleSelectedLevelViewability();' },
];

/** In the page: lets the updates of the 3D objects run (they wait for a timer of 0 ms), then two frames. */
const settle = (page: Page): Promise<unknown> => page.evaluate(() => new Promise((resolve) =>
  setTimeout(() => setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(resolve)), 0), 0)));

const run = async (page: Page, script: string): Promise<void> => {
  await page.evaluate(`(() => { const { home, plan, controller, ground, partitions, inner, room } = window.repaintTest; ${script} })()`);
  await settle(page);
};

const picture = (page: Page): Promise<Buffer> => page.locator('#home-3D-view').screenshot();

const camera = (page: Page): Promise<number[]> => page.evaluate<number[]>(
  '(() => { const c = window.repaintTest.home.getCamera(); return [c.getX(), c.getY(), c.getZ(), c.getYaw(), c.getPitch()]; })()');

/** The picture after a repaint that nothing but this test asks for: what the scene is now. */
async function forcedPicture(page: Page): Promise<Buffer> {
  await run(page, 'controller.getHomeController3D().getView().canvas3D.repaint();');
  return picture(page);
}

/** Runs `script` and checks that the view drew what it changed (every edit is tried: a stale picture does not stop the test): returns the right picture. */
async function expectDrawn(page: Page, what: string, before: Buffer, script: string): Promise<Buffer> {
  const cameraBefore = await camera(page);
  await run(page, script);
  const drawn = await picture(page);
  expect(await camera(page), `${what}: the camera did not move`).toEqual(cameraBefore);
  const repainted = await forcedPicture(page);
  expect(repainted.equals(before), `${what}: the edit can be seen from this camera`).toBe(false);
  expect.soft(drawn.equals(repainted), `${what}: the view holds the picture a forced repaint gives`).toBe(true);
  return repainted;
}

const CAMERAS = {
  aerial: 'const camera = home.getTopCamera(); camera.setX(300); camera.setY(700); camera.setZ(700); camera.setYaw(Math.PI); camera.setPitch(0.9); home.setCamera(camera);',
  visitor: 'const camera = home.getObserverCamera(); camera.setX(300); camera.setY(385); camera.setZ(170); camera.setYaw(Math.PI); camera.setPitch(0.25); camera.setFieldOfView(1.8); home.setCamera(camera);',
};

for (const [view, setCamera] of Object.entries(CAMERAS)) {
  test(`the ${view} view draws the edits of a wall, a room and a level, and their undo, without a move of the camera`, async ({ page }) => {
    await page.setViewportSize({ width: 700, height: 632 });
    const guards = await attachGuards(page, EN_404_PATHS);
    await setLightingSettings(page, LOW);
    await hideLightingBar(page);
    await page.goto('/');
    await expect(page.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
    await expect.poll(() => page.evaluate(() => Reflect.get(window, 'application').getHomes().length)).toBe(1);
    await plainGround(page);
    await noVegetation(page);
    await setSkyClock(page, '2026-06-21T12:00');
    await page.evaluate(BUILD_HOME);
    await run(page, setCamera);
    for (const { name, prepare, edit } of EDITS) {
      await run(page, prepare);
      const before = await forcedPicture(page);
      const edited = await expectDrawn(page, name, before, edit);
      const undone = await expectDrawn(page, `${name}, undone`, edited, 'controller.undo();');
      expect(undone.equals(before), `${name}, undone: the picture from before the edit`).toBe(true);
    }
    await guards.expectClean();
  });
}
