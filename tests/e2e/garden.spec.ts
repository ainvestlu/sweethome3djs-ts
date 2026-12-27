// The natural ground textures, the grass of a new home and the hedge (the lighting plan, Task 5), in Chromium, against the lighting design,
// docs/superpowers/specs/2026-12-21-lighting-design.md, section 10: the five Poly Haven textures in the textures catalogue under "Ground", with their icons; a new home's
// ground is Grass (ruling L-O) and a home saved before keeps its ground; with a natural ground the ground's material has its normal and roughness maps, with the old
// catalogue's Grass neither; the committed garden catalogue's Hedge under "Shrubs and hedges" draws and resizes. The other picture specs set the ground back to the
// plain colour (scene-page.ts, plainGround; the controller's ruling P-F12): only this spec sees the grass. The guards see no unexpected 404 (a missing icon or map),
// no Content-Security-Policy report and no console error.
import { test, expect, type Page } from '@playwright/test';
import { snapshotDataDir } from './support/data-dir';
import { designAddress, FIXTURE_NAME, seedFixtureDesign } from './support/backend';
import { attachGuards, EN_404_PATHS } from './support/guards';
import { hideLightingBar, LOW, noVegetation, setCamera, setLightingSettings, setSkyClock } from './support/scene-page';


const VIEW = `window.application.getHomeController(window.application.getHomes()[0]).getHomeController3D().getView()`;

/** The home's ground texture: its catalogue id, or null for none. */
const groundId = (page: Page): Promise<string | null> => page.evaluate(() => {
  const texture = Reflect.get(window, 'application').getHomes()[0].getEnvironment().getGroundTexture();
  return texture === null ? null : texture.getCatalogId();
});

/**
 * Opens the editor at Low (the physical materials are on at every quality), the lighting bar hidden; the new home as it is made (its ground, not modified), then,
 * unless `clock` is false, the sky at noon in Madrid.
 */
async function open(page: Page, clock = true, address = '/'): Promise<void> {
  await page.setViewportSize({ width: 700, height: 632 });
  await setLightingSettings(page, LOW);
  await hideLightingBar(page);
  await page.goto(address);
  await expect(page.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'application').getHomes().length)).toBe(1);
  if (address === '/') {
    // the page reads the catalogues after the first home is made: its grass comes with them (a design that was saved keeps the ground it has)
    await expect.poll(() => groundId(page)).toBe('polyhaven#leafy_grass');
    expect(await page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].isModified()), 'the grass does not modify the new home').toBe(false);
    await noVegetation(page);
  }
  if (clock) {
    await setSkyClock(page, '2026-06-21T12:00');
  }
}


// In the page: once the 3D view drew its textures, the ground's meshes (drawn with the depth bias) with a texture: the URL of their colour map, the kind of their
// material, and whether they have a normal and a roughness map.
const GROUND_MATERIALS = `(async () => {
  const view = ${VIEW};
  const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
  for (let quiet = 0; quiet < 2;) {
    view.canvas3D.repaint();
    await frame();
    quiet = view.canvas3D.isLoadingCompleted() ? quiet + 1 : 0;
  }
  const found = [];
  view.canvas3D.threeScene.scene.traverse((o) => {
    const m = o.material;
    if (o.isMesh && m && m.map && m.map.image && m.map.image.url && m.polygonOffset) {
      found.push({ url: m.map.image.url, normal: m.normalMap !== null, roughness: m.roughnessMap !== null, kind: m.type });
    }
  });
  return found;
})()`;

/** The materials of the ground's meshes whose colour map's URL ends with `suffix`: each "kind,normal map,roughness map" once. */
async function groundKinds(page: Page, suffix: string | RegExp): Promise<string[]> {
  const found = await page.evaluate<{ url: string; normal: boolean; roughness: boolean; kind: string }[]>(GROUND_MATERIALS);
  return [...new Set(found.filter((m) => (typeof suffix === 'string' ? m.url.endsWith(suffix) : suffix.test(m.url)))
    .map((m) => [m.kind, m.normal, m.roughness].join()))];
}

test('S10: the textures dialog lists the five natural textures under "Ground", each with its icon; a new home\'s ground is Grass, with its normal and roughness maps, and the old catalogue\'s Grass has neither', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await open(page);
  // the ground's meshes (one or more pieces of ground) all have both maps, once the maps are loaded
  await expect.poll(() => groundKinds(page, '/lib/resources/textures/natural/grass.jpg')).toEqual(['MeshStandardMaterial,true,true']);
  // the ground texture chooser of the 3D view's attributes
  await page.evaluate(`${VIEW.replace('.getView()', '')}.modifyAttributes()`);
  const dialog = page.locator('.dialog-container.visible:not(.closing)');
  await dialog.locator('[name="ground-color-and-texture-choice"][value="TEXTURED"]').check();
  await dialog.locator('[data-name="ground-texture-component"] .texture-button').click();
  const chooser = page.locator('.dialog-container.texture-chooser-dialog.visible:not(.closing)');
  const items = chooser.locator('.texture-catalog-list .item', { hasText: /^Ground - / });
  await expect(items).toHaveText(['Ground - Decking', 'Ground - Grass', 'Ground - Gravel', 'Ground - Paving', 'Ground - Soil']);
  await expect.poll(() => items.locator('img').evaluateAll((images) => images.map((image) => (image as HTMLImageElement).naturalWidth > 0)))
    .toEqual([true, true, true, true, true]);
  await chooser.locator('.dialog-cancel-button').click();
  await dialog.locator('.dialog-cancel-button').click();
  // the old catalogue's Grass: no relief
  await page.evaluate(() => {
    const application = Reflect.get(window, 'application');
    let old = null;
    for (const category of application.getUserPreferences().getTexturesCatalog().getCategories()) {
      for (const texture of category.getTextures()) if (texture.getId() === 'eTeks#grass') old = texture;
    }
    application.getHomes()[0].getEnvironment().setGroundTexture(new (Reflect.get(window, 'HomeTexture'))(old));
  });
  await expect.poll(() => groundKinds(page, '/lib/resources/textures/grass.jpg')).toEqual(['MeshStandardMaterial,false,false']);
  expect(await groundKinds(page, '/natural/grass.jpg'), 'the natural grass is gone').toEqual([]);
  await guards.expectClean();
});

/** The number of clearly green pixels of the 3D view, once it is drawn. */
async function greenCount(page: Page): Promise<number> {
  await page.evaluate(GROUND_MATERIALS);
  const png = await page.locator('#home-3D-view').screenshot();
  return page.evaluate<number>(`(async (b64) => {
    const bitmap = await createImageBitmap(new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))], { type: 'image/png' }));
    const canvas = document.createElement('canvas'); canvas.width = bitmap.width; canvas.height = bitmap.height;
    const context = canvas.getContext('2d'); context.drawImage(bitmap, 0, 0);
    const data = context.getImageData(0, 0, bitmap.width, bitmap.height).data;
    let count = 0;
    for (let i = 0; i < data.length; i += 4) if (data[i + 1] > data[i] + 12 && data[i + 1] > data[i + 2] + 12) count++;
    return count;
  })(${JSON.stringify(png.toString('base64'))})`);
}

test('S10: the Hedge is in the furniture catalogue under "Shrubs and hedges"; added, it draws green, and twice as wide it draws more', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await open(page);
  await expect(page.locator('#furniture-category-select option', { hasText: 'Shrubs and hedges' })).toHaveCount(1);
  await page.evaluate(() => {
    const application = Reflect.get(window, 'application');
    const home = application.getHomes()[0];
    // the plain ground: the green counted is the hedge's
    home.getEnvironment().setGroundTexture(null);
    let hedge = null;
    for (const category of application.getUserPreferences().getFurnitureCatalog().getCategories()) {
      for (const piece of category.getFurniture()) if (piece.getId() === 'sweethome3djs-ts#hedge' && category.getName() === 'Shrubs and hedges') hedge = piece;
    }
    const piece = new (Reflect.get(window, 'HomePieceOfFurniture'))(hedge);
    piece.setX(0);
    piece.setY(0);
    home.addPieceOfFurniture(piece);
    Reflect.set(window, 'hedge', piece);
  });
  expect(await page.evaluate(() => { const piece = Reflect.get(window, 'hedge'); return [piece.getName(), piece.getWidth(), piece.getDepth(), piece.getHeight(), piece.isResizable()]; }))
    .toEqual(['Hedge', 100, 60, 120, true]);
  await setCamera(page, 'observer', 0, 500, 170, Math.PI, 0.15);
  const small = await greenCount(page);
  expect(small, 'the hedge draws green').toBeGreaterThan(500);
  await page.evaluate(() => { const piece = Reflect.get(window, 'hedge'); piece.setWidth(piece.getWidth() * 2); });
  const large = await greenCount(page);
  expect(large, `twice as wide: more green than ${small}`).toBeGreaterThan(small * 1.5);
  await guards.expectClean();
});

test('ruling T5-D: a home with Grass saved to a file (with its contents) and opened again keeps its ground\'s normal and roughness maps, found by catalogue id', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await open(page, false);
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#toolbar-button-SAVE_TO_COMPUTER').click()]);
  const file = test.info().outputPath('grass.sh3d');
  await download.saveAs(file);
  await page.evaluate(() => { const home = Reflect.get(window, 'application').getHomes()[0]; Reflect.set(window, 'savedHome', home); home.setModified(false); });
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.locator('#toolbar-button-OPEN_FROM_COMPUTER').click()]);
  await chooser.setFiles(file);
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'application').getHomes()[0] !== Reflect.get(window, 'savedHome'))).toBe(true);
  expect(await groundId(page)).toBe('polyhaven#leafy_grass');
  // its colour map is now an entry of the file's zip; the maps come from the shipped natural folder
  expect(await page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].getEnvironment().getGroundTexture().getImage().getURL()))
    .toMatch(/^jar:/);
  await expect.poll(() => groundKinds(page, /^jar:/)).toEqual(['MeshStandardMaterial,true,true']);
  await guards.expectClean();
});

test('S10, ruling L-O: the home saved by bb90e71 keeps its ground (no texture) when opened', async ({ page, request }) => {
  const restoreData = snapshotDataDir();
  try {
    const design = await seedFixtureDesign(request);
    const guards = await attachGuards(page, EN_404_PATHS);
    await open(page, false, designAddress(design));
    await expect.poll(() => page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].getName())).toBe(FIXTURE_NAME);
    expect(await groundId(page)).toBeNull();
    await guards.expectClean();
  } finally {
    restoreData();
  }
});

test('every Mediterranean plant is in the catalogue at its own size, and its model draws', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await open(page);
  const drawn = await page.evaluate(async () => {
    const app = Reflect.get(window, 'application');
    const out: { id: string; tall: boolean; triangles: boolean }[] = [];
    for (const category of app.getUserPreferences().getFurnitureCatalog().getCategories()) {
      if (category.getName() !== 'Mediterranean plants') continue;
      for (const piece of category.getFurniture()) {
        const box = await new Promise<number[]>((resolve, reject) => {
          Reflect.get(window, 'ModelManager').getInstance().loadModel(piece.getModel(), {
            modelUpdated: (node: unknown) => resolve(Array.from(Reflect.get(window, 'ModelManager').getInstance().getSize(node))),
            modelError: (error: unknown) => reject(new Error(String(error))),
          });
        });
        out.push({ id: piece.getId(), tall: piece.getHeight() > 40 && piece.getHeight() < 301, triangles: box.every((side) => side > 1) });
      }
    }
    return out;
  });
  expect(drawn.map((plant) => plant.id.replace('sweethome3djs-ts#', '')).sort()).toEqual(['agave', 'bougainvillea', 'geranium_pot', 'lavender', 'lavender_row', 'lemon_tree', 'lemon_tree_potted',
    'oleander', 'olive_tree', 'olive_tree_potted', 'orange_tree', 'rosemary']);
  expect(drawn.filter((plant) => !plant.tall || !plant.triangles)).toEqual([]);
  await guards.expectClean();
});
