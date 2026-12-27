// The realistic materials (docs/superpowers/specs/2026-12-27-realistic-materials-design.md), in Chromium: a wall, a floor and a piece of furniture that show one of
// the Poly Haven textures have its normal and roughness maps in the 3D view, and still have them after the design is saved to its backend and opened again; a texture
// of the default catalogue has none; the texture chooser lists the textures in the language of the page. The guards see no missing file and no console error.
import { test, expect, type Page } from '@playwright/test';
import { snapshotDataDir } from './support/data-dir';
import { designAddress, seedDesign } from './support/backend';
import { attachGuards, EN_404_PATHS } from './support/guards';
import { gotoEditor, hideLightingBar, LOW, noVegetation, setLightingSettings } from './support/scene-page';

let restoreData: () => void;
test.beforeEach(() => {
  restoreData = snapshotDataDir();
});
test.afterEach(() => {
  restoreData();
});

// In the page: a wall, a room and a table, each with the texture of the given catalogue id.
const build = (ids: { wall: string; floor: string; piece: string }): string => `(() => {
  const ids = ${JSON.stringify(ids)};
  const home = application.getHomes()[0];
  const preferences = application.getUserPreferences();
  const texture = (id) => {
    for (const category of preferences.getTexturesCatalog().getCategories()) for (const t of category.getTextures()) if (t.getId() === id) return new HomeTexture(t);
    throw new Error('no texture ' + id);
  };
  home.getEnvironment().setGroundTexture(null);
  const wall = new Wall(0, 0, 400, 0, 10, 250);
  home.addWall(wall);
  wall.setLeftSideTexture(texture(ids.wall));
  wall.setRightSideTexture(texture(ids.wall));
  const room = new Room([[0, 0], [400, 0], [400, 300], [0, 300]]);
  room.setFloorTexture(texture(ids.floor));
  home.addRoom(room);
  for (const category of preferences.getFurnitureCatalog().getCategories()) for (const p of category.getFurniture()) if (p.getId() === 'eTeks#squareTable') {
    const piece = new HomePieceOfFurniture(p);
    piece.setX(200); piece.setY(150);
    piece.setTexture(texture(ids.piece));
    home.addPieceOfFurniture(piece);
  }
  home.setModified(true);
})()`;

// In the page, once the 3D view drew its textures: of each mesh of a wall, a room or a piece whose texture is one of a catalogue, the texture's id and whether its
// material has the two maps (each combination once, sorted).
const RELIEFS = `(async () => {
  const view = application.getHomeController(application.getHomes()[0]).getHomeController3D().getView();
  for (let quiet = 0; quiet < 2;) {
    view.canvas3D.repaint();
    await new Promise((resolve) => requestAnimationFrame(resolve));
    quiet = view.canvas3D.isLoadingCompleted() ? quiet + 1 : 0;
  }
  const found = new Set();
  view.canvas3D.threeScene.scene.traverse((o) => {
    const m = o.material;
    if (o.isMesh && m && m.map && m.map.image && m.map.image.catalogId) {
      found.add([m.map.image.catalogId, m.normalMap !== null && m.normalMap.image.width > 0, m.roughnessMap !== null && m.roughnessMap.image.width > 0].join());
    }
  });
  return [...found].sort();
})()`;

async function open(page: Page, address: string): Promise<void> {
  await page.setViewportSize({ width: 900, height: 700 });
  await setLightingSettings(page, LOW);
  await hideLightingBar(page);
  await gotoEditor(page, address);
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'application').getHomes().length)).toBe(1);
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'application').getUserPreferences().getTexturesCatalog().getCategories()
    .some((category: { getName(): string }) => category.getName() === 'Realistic floors'))).toBe(true);
}

test('a wall, a floor and a table with realistic textures have their relief and their shine, also in the design saved and opened again', async ({ page, request }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  const address = designAddress(await seedDesign(request, null, 'Materiales'));
  await open(page, address);
  await noVegetation(page);
  await page.evaluate(build({ wall: 'polyhaven#white_stucco', floor: 'polyhaven#laminate_floor_02', piece: 'polyhaven#walnut_veneer' }));
  const all = ['polyhaven#laminate_floor_02,true,true', 'polyhaven#walnut_veneer,true,true', 'polyhaven#white_stucco,true,true'];
  await expect.poll(() => page.evaluate(RELIEFS)).toEqual(all);
  await page.locator('#toolbar-button-SAVE').click();
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].isModified())).toBe(false);
  await open(page, address);
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].getWalls().length)).toBe(1);
  await expect.poll(() => page.evaluate(RELIEFS)).toEqual(all);
  await guards.expectClean();
});

test('a texture of the default catalogue has no relief beside one that has', async ({ page, request }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await open(page, designAddress(await seedDesign(request, null, 'Mezcla')));
  await noVegetation(page);
  await page.evaluate(build({ wall: 'eTeks#stoneWall', floor: 'polyhaven#container_side_white', piece: 'eTeks#woodenFloor' }));
  await expect.poll(() => page.evaluate(RELIEFS)).toEqual(['eTeks#stoneWall,false,false', 'eTeks#woodenFloor,false,false', 'polyhaven#container_side_white,true,true']);
  await guards.expectClean();
});
