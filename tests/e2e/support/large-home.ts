// The large home of the speed checks (ruling P-F14 of the lighting plan): the grid of tests/e2e/pick-ground.spec.ts (300 walls 250 cm high, 100 rooms of 360 cm in
// cells of 400 cm), with 500 pieces of the default catalogue (5 in each room), 100 doors (one in the middle of the wall on the far side of each room) and 20 lamps
// (the catalogue's "White light source", power 0.5, 200 cm up, in every fifth room). Used by tests/e2e/lighting-bar.spec.ts (Review Focus 3) and the lighting plan's
// speed bench (Task 6). Every coordinate is in centimetres.
import type { Page } from '@playwright/test';

/** The pieces of the rooms, in turn. */
export const LARGE_HOME_PIECES: readonly string[] = ['Chair', 'Table', 'Armchair', 'Sofa', 'Bookcase'];

/**
 * Runs in the page: builds the large home in the page's one home and resolves when every model of it has loaded (or failed). The seven models are loaded first, while
 * the home is empty: loaded while the home grows, each would wait for frames of the half-built home (about 3 s more on a software renderer).
 */
export const BUILD_LARGE_HOME = `
  (async () => {
    const application = window.application;
    const home = application.getHomes()[0];
    const pieces = [];
    for (const category of application.getUserPreferences().getFurnitureCatalog().getCategories()) pieces.push(...category.getFurniture());
    const piece = (name) => {
      const found = pieces.find((p) => p.getName() === name);
      if (found === undefined) throw new Error('no catalogue piece ' + name);
      return found;
    };
    // the models first, while the home is empty and its frames cheap: the pieces then find them loaded
    const load = (model) => new Promise((resolve) => ModelManager.getInstance().loadModel(model, false, { modelUpdated: resolve, modelError: resolve }));
    await Promise.all([...${JSON.stringify(LARGE_HOME_PIECES)}, 'Door', 'White light source'].map((name) => load(piece(name).getModel())));
    for (let i = 0; i < 150; i++) {
      const column = i % 10, row = Math.floor(i / 10);
      home.addWall(new Wall(column * 400, row * 400, (column + 1) * 400, row * 400, 10, 250));
      home.addWall(new Wall(Math.floor(i / 15) * 400, (i % 15) * 400, Math.floor(i / 15) * 400, (i % 15 + 1) * 400, 10, 250));
    }
    const added = [];
    for (let i = 0; i < 100; i++) {
      const x = (i % 10) * 400, y = Math.floor(i / 10) * 400;
      home.addRoom(new Room([[x + 20, y + 20], [x + 380, y + 20], [x + 380, y + 380], [x + 20, y + 380]]));
      ${JSON.stringify(LARGE_HOME_PIECES)}.forEach((name, k) => {
        const furniture = new HomePieceOfFurniture(piece(name));
        furniture.setX(x + 80 + 60 * k);
        furniture.setY(y + 120 + 40 * k);
        home.addPieceOfFurniture(furniture);
        added.push(furniture);
      });
      const door = new HomeDoorOrWindow(piece('Door'));
      door.setX(x + 200);
      door.setY(y + 400);
      home.addPieceOfFurniture(door);
      added.push(door);
      if (i % 5 === 0) {
        const lamp = new HomeLight(piece('White light source'));
        lamp.setLightSources([new LightSource(0.5, 0.5, 0.5, 0xFFFFFF)]);
        lamp.setX(x + 200);
        lamp.setY(y + 200);
        lamp.setElevation(200 - lamp.getHeight() / 2);
        lamp.setPower(0.5);
        home.addPieceOfFurniture(lamp);
        added.push(lamp);
      }
    }
    await Promise.all(added.map((p) => load(p.getModel())));
  })()`;

/** Builds the large home ({@link BUILD_LARGE_HOME}) in the page's home. */
export async function buildLargeHome(page: Page): Promise<void> {
  await page.evaluate(BUILD_LARGE_HOME);
}
