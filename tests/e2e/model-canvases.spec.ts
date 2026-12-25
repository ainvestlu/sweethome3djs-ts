// The two small 3D canvases of the editor (plan 6, Task 1, recorded before the 3D drawing moves to Three.js): the model preview
// (`ModelPreviewComponent`, 200 x 200, what the furniture and model dialogs show) and the plan icon (`PlanComponent.PieceOfFurnitureModelIcon`,
// 128 x 128, what the plan draws for a piece in the "icon of the model" mode), each drawn for three pieces of the default catalogue and
// compared byte for byte with the PNGs of fixtures/model-canvases/ (`RENDER_UPDATE_MODEL_CANVASES=1 npm run e2e -- tests/e2e/model-canvases.spec.ts`
// rewrites them, at the base only):
// - plain: the "Armchair" (opaque, one colour per material, no texture);
// - textured: the "Box" (a texturable piece) with the texture "Small bricks";
// - transparent: the "Window" (its pane shape is drawn half transparent: it is the only transparency the catalogue has).
// Every model and texture is awaited through the managers' callbacks and the canvas's own `isLoadingCompleted()`, never a timer.
import { test, expect, type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { attachGuards, EN_404_PATHS } from './support/guards';
import { LOAD_ALL, openEditor } from './support/scene-page';
import { makeZip } from './support/zip';
import { BOX_OBJ } from './support/import-fixtures';

const CANVASES_DIR = path.join(__dirname, 'fixtures', 'model-canvases');
const UPDATE = process.env.RENDER_UPDATE_MODEL_CANVASES === '1';
const PIECES: ReadonlyArray<{ kind: string; piece: string; texture: string | null }> = [
  { kind: 'plain', piece: 'Armchair', texture: null },
  { kind: 'textured', piece: 'Box', texture: 'Small bricks' },
  { kind: 'transparent', piece: 'Window', texture: null },
];

// Runs in the page, each one resolving to the PNG data URL of the canvas once the scene reported that everything it needs is loaded and drawn.
const PREVIEW = (pieceName: string, textureName: string | null): string => `
  (async () => {
    const preferences = window.application.getUserPreferences();
    const find = (catalog) => catalog.getCategories().flatMap((category) => category.getFurniture ? category.getFurniture() : category.getTextures());
    const piece = find(preferences.getFurnitureCatalog()).find((p) => p.getName() === ${JSON.stringify(pieceName)});
    const canvas = document.createElement('canvas');
    canvas.style.width = '200px'; canvas.style.height = '200px';
    document.body.appendChild(canvas);
    const preview = new ModelPreviewComponent(canvas, false);
    await new Promise((resolve) => ModelManager.getInstance().loadModel(piece.getModel(), false, { modelUpdated: resolve, modelError: resolve }));
    preview.setModel(piece.getModel(), piece.getModelFlags(), piece.getModelRotation(), piece.getWidth(), piece.getDepth(), piece.getHeight());
    const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
    while (preview.previewedPiece === null || preview.previewedPiece === undefined || preview.canvas3D.getScene() === null) await frame();
    if (${JSON.stringify(textureName)} !== null) {
      const texture = find(preferences.getTexturesCatalog()).find((t) => t.getName() === ${JSON.stringify(textureName)});
      await new Promise((resolve) => TextureManager.getInstance().loadTexture(texture.getImage(), false, { textureUpdated: resolve, textureError: resolve }));
      preview.previewedPiece.setTexture(new HomeTexture(texture));
      preview.getModelNode().update();
    }
    let completed = 0;
    while (completed < 3) { await frame(); completed = preview.canvas3D.isLoadingCompleted() ? completed + 1 : 0; }
    // the browser clears a WebGL canvas once it showed it: draw again, then read in the same task
    preview.canvas3D.repaint();
    const url = preview.canvas3D.getImage().src;
    preview.canvas3D.clear();
    canvas.remove();
    return url;
  })()`;

const ICON = (pieceName: string, textureName: string | null): string => `
  (async () => {
    const preferences = window.application.getUserPreferences();
    const find = (catalog) => catalog.getCategories().flatMap((category) => category.getFurniture ? category.getFurniture() : category.getTextures());
    const catalogPiece = find(preferences.getFurnitureCatalog()).find((p) => p.getName() === ${JSON.stringify(pieceName)});
    const piece = new HomePieceOfFurniture(catalogPiece);
    if (${JSON.stringify(textureName)} !== null) {
      const texture = find(preferences.getTexturesCatalog()).find((t) => t.getName() === ${JSON.stringify(textureName)});
      await new Promise((resolve) => TextureManager.getInstance().loadTexture(texture.getImage(), false, { textureUpdated: resolve, textureError: resolve }));
      piece.setTexture(new HomeTexture(texture));
    }
    let icon;
    await new Promise((resolve) => { icon = new PlanComponent.PieceOfFurnitureModelIcon(piece, new Object3DBranchFactory(), { repaint: resolve }, 128); });
    return icon.image.src;
  })()`;

/** The bytes of a PNG data URL. */
function pngBytes(dataUrl: string): Buffer {
  const prefix = 'data:image/png;base64,';
  expect(dataUrl.startsWith(prefix), 'the canvas gave a PNG data URL').toBe(true);
  return Buffer.from(dataUrl.slice(prefix.length), 'base64');
}

function expectCanvas(name: string, dataUrl: string, size: number): void {
  const png = pngBytes(dataUrl);
  expect([png.readUInt32BE(16), png.readUInt32BE(20)], `${name}.png is ${size} x ${size}`).toEqual([size, size]);
  const file = path.join(CANVASES_DIR, `${name}.png`);
  if (UPDATE) {
    fs.mkdirSync(CANVASES_DIR, { recursive: true });
    fs.writeFileSync(file, png);
    test.info().annotations.push({ type: 'model-canvases update', description: `${name}.png rewritten, not compared` });
    return;
  }
  expect(fs.existsSync(file), `${file} is missing: draw it at the base with RENDER_UPDATE_MODEL_CANVASES=1`).toBe(true);
  expect(png.equals(fs.readFileSync(file)), `${name}.png is the one drawn at the base`).toBe(true);
}

async function openLoaded(page: Page): Promise<void> {
  await openEditor(page);
  await page.evaluate(LOAD_ALL);
}

test('the model preview of a plain, a textured and a transparent piece draws the same pixels', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await openLoaded(page);
  for (const { kind, piece, texture } of PIECES) {
    expectCanvas(`preview-${kind}`, await page.evaluate<string>(PREVIEW(piece, texture)), 200);
  }
  await guards.expectClean();
});

test('the 128 px plan icon of a plain, a textured and a transparent piece draws the same pixels', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await openLoaded(page);
  for (const { kind, piece, texture } of PIECES) {
    expectCanvas(`icon-${kind}`, await page.evaluate<string>(ICON(piece, texture)), 128);
  }
  await guards.expectClean();
});

// Carried item 110 (defect 867): a texture image whose bytes do not decode fires `error`, never `load`; the texture loading count then never dropped, `isLoadingCompleted()` stayed false
// and a preview's `getSnapshot` waited its full 5 s. The model here is a box whose material names the texture "bad.png", a file of garbage bytes. The model manager hands every scene
// a clone of the model it cached, which shares the one image: the second canvas gets an image whose `error` fired before it asked, and must not wait either.
const FAILING_MATERIAL = 'mtllib box.mtl\n' + BOX_OBJ.replace('mtllib box.mtl\n', '').replace('usemtl red', 'usemtl textured');
const FAILING_MTL = 'newmtl textured\nKd 0.8 0.8 0.8\nmap_Kd bad.png\n';

test('an image that fails to decode ends the preview\'s wait', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await openEditor(page);
  const zip = makeZip([
    { name: 'box.obj', data: Buffer.from(FAILING_MATERIAL) },
    { name: 'box.mtl', data: Buffer.from(FAILING_MTL) },
    { name: 'bad.png', data: Buffer.from('these bytes are not a picture') },
  ]);
  const result = await page.evaluate<{ first: { completed: boolean; waited: number }; second: { completed: boolean; waited: number } }, string>(`
    (async () => {
      const blob = new Blob([Uint8Array.from(atob(${JSON.stringify(zip.toString('base64'))}), (c) => c.charCodeAt(0))]);
      const content = new URLContent('jar:' + URL.createObjectURL(blob) + '!/box.obj');
      // the model is read once through the manager's callback, so that each preview below is shown at once, from the manager's cache
      await new Promise((resolve) => ModelManager.getInstance().loadModel(content, false, { modelUpdated: resolve, modelError: resolve }));
      const measure = async () => {
        const canvas = document.createElement('canvas');
        canvas.style.width = '200px'; canvas.style.height = '200px';
        document.body.appendChild(canvas);
        const preview = new ModelPreviewComponent(canvas, false);
        preview.setModel(content, 0, null, 100, 20, 50);
        if (preview.previewedPiece === null || preview.previewedPiece === undefined || preview.canvas3D.getScene() === null) throw new Error('the cached model was not shown at once');
        // the canvas makes the textures of its scene when it draws it: a few frames, as many as it takes to draw once (never a wait for a condition)
        for (let i = 0; i < 4; i++) await new Promise((resolve) => requestAnimationFrame(resolve));
        const started = performance.now();
        await new Promise((resolve) => preview.getSnapshot(resolve));
        const waited = performance.now() - started;
        const completed = preview.canvas3D.isLoadingCompleted();
        preview.canvas3D.clear();
        canvas.remove();
        return { completed, waited };
      };
      const first = await measure();
      const second = await measure();
      return { first, second };
    })()`);
  expect(result.first.completed).toBe(true);
  expect(result.first.waited).toBeLessThan(3000);
  expect(result.second.completed).toBe(true);
  expect(result.second.waited).toBeLessThan(3000);
  await guards.expectClean();
});
