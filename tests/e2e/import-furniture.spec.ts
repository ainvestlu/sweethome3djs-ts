// The Import furniture wizard of the dev page (the "computer-files" toolbar group of sh3djs/src/HomePane.js, JSViewFactory.createImportedFurnitureWizardStepsView,
// ModelPreviewComponent.js), on the server-mode page (bin/dev-serve). Spec docs/superpowers/specs/2026-12-22-import-wizard-design.md, section 8, tests 1, 2 and 4:
//   1. the toolbar button opens the four steps; Finish puts the piece in the home with its name and size, selected; Undo removes it;
//   2. Cancel and Escape add nothing, and the wizard's three WebGL contexts are released (later wizards still draw);
//   4. a model the wizard cannot read shows its error and Next stays disabled.
// The fixtures are made here (a box OBJ and its MTL, a ZIP of both, a broken ZIP, an empty OBJ): no model file is committed. The tests share one page and run in
// order (ruling IW-K), so the file stays under 20 seconds.
import { test, expect, type Page, type Locator } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { attachGuards, EN_404_PATHS, type Guards } from './support/guards';
import { makeZip } from './support/zip';

interface PagePiece {
  getName(): string;
  getWidth(): number;
  getDepth(): number;
  getHeight(): number;
  getModel(): { getURL(): string };
  getIcon(): { getURL(): string };
}
interface PageHome {
  getFurniture(): PagePiece[];
  getSelectedItems(): unknown[];
}
interface PageApplication {
  getHomes(): PageHome[];
  getUserPreferences(): { setUnit(unit: unknown): void; getFurnitureCatalog(): { getCategories(): unknown[] } };
}
declare const application: PageApplication;

const RUN_DIR = process.env.RENDER_E2E_RUN_DIR;
if (RUN_DIR === undefined || RUN_DIR === '') {
  throw new Error('RENDER_E2E_RUN_DIR is not set: run the suite with `npm run e2e` (playwright.config.ts sets it)');
}
const DATA_DIR = path.join(RUN_DIR, 'data');

/** A box 100 wide (x), 50 high (y) and 20 deep (z), in 8 vertices and 12 triangles, with the material "red". */
const BOX_OBJ = [
  'mtllib box.mtl',
  'v -50 0 -10', 'v 50 0 -10', 'v 50 50 -10', 'v -50 50 -10', 'v -50 0 10', 'v 50 0 10', 'v 50 50 10', 'v -50 50 10',
  'usemtl red',
  'f 5 6 7', 'f 5 7 8', 'f 2 1 4', 'f 2 4 3', 'f 1 5 8', 'f 1 8 4',
  'f 6 2 3', 'f 6 3 7', 'f 1 2 6', 'f 1 6 5', 'f 8 7 3', 'f 8 3 4', '',
].join('\n');
const BOX_MTL = 'newmtl red\nKd 0.8 0.1 0.1\n';
const EMPTY_OBJ = '# no geometry\n';
const BROKEN_ZIP = Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), Buffer.alloc(60, 0xff)]);

function boxZip(): Buffer {
  return makeZip([{ name: 'box.obj', data: Buffer.from(BOX_OBJ) }, { name: 'box.mtl', data: Buffer.from(BOX_MTL) }]);
}

function file(name: string, data: Buffer | string): { name: string; mimeType: string; buffer: Buffer } {
  return { name, mimeType: 'application/octet-stream', buffer: typeof data === 'string' ? Buffer.from(data) : data };
}

test.describe.configure({ mode: 'serial' });

let page: Page;
let guards: Guards;
const consoleTexts: string[] = [];
/** What data/ held before this file's tests: the other specs share the run's data/ and expect to find it as it was. */
let dataBefore: Set<string>;

test.beforeAll(async ({ browser, baseURL, locale, viewport }) => {
  dataBefore = new Set(fs.existsSync(DATA_DIR) ? fs.readdirSync(DATA_DIR) : []);
  const context = await browser.newContext({ baseURL, locale, viewport });
  page = await context.newPage();
  guards = await attachGuards(page, EN_404_PATHS);
  // One page load for the file: every test also runs alone (-g)
  await page.goto('/');
  await expect.poll(() => page.evaluate(() => application.getHomes().length)).toBe(1);
  page.on('console', (message) => consoleTexts.push(message.text()));
  page.on('dialog', async (dialog) => {
    guards.dialogs.push(`${dialog.type()}: ${dialog.message()}`);
    await dialog.dismiss();
  });
});

test.afterAll(async () => {
  await page.context().close();
  for (const name of fs.existsSync(DATA_DIR) ? fs.readdirSync(DATA_DIR) : []) {
    if (!dataBefore.has(name)) {
      fs.rmSync(path.join(DATA_DIR, name), { recursive: true, force: true });
    }
  }
});

test.afterEach(async () => {
  await guards.expectClean();
});

function wizard(): Locator {
  return page.locator('.dialog-container.wizard-dialog.visible:not(.closing)');
}

/** Opens the wizard from the toolbar button and chooses `chosen` in its file chooser. */
async function openAndChoose(...chosen: { name: string; mimeType: string; buffer: Buffer }[]): Promise<Locator> {
  await page.locator('#toolbar-button-IMPORT_FURNITURE').click();
  const dialog = wizard();
  await expect(dialog).toHaveCount(1);
  const [fileChooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    dialog.locator('button[modelChoiceButton]').click(),
  ]);
  await fileChooser.setFiles(chosen);
  return dialog;
}

function pieceCount(): Promise<number> {
  return page.evaluate(() => application.getHomes()[0].getFurniture().length);
}

test('Import furniture from the toolbar: the four steps, Finish, the piece is in the home with its name and size, selected; undo removes it', async () => {
  await expect(page.locator('#toolbar-button-IMPORT_FURNITURE')).toBeVisible();
  // en-US gives inches: the sizes below are in centimetres
  await page.evaluate(() => application.getUserPreferences().setUnit(Reflect.get(Reflect.get(window, 'LengthUnit'), 'CENTIMETER')));
  const catalogPieces = (): Promise<number> => page.evaluate(() => application.getUserPreferences().getFurnitureCatalog().getCategories()
      .reduce((count, category) => count + category.getFurniture().length, 0));
  const categoriesBefore = await page.evaluate(() => application.getUserPreferences().getFurnitureCatalog().getCategories().length);
  const piecesBefore = await catalogPieces();

  await page.locator('#toolbar-button-IMPORT_FURNITURE').click();
  const dialog = wizard();
  await expect(dialog).toHaveCount(1);
  const next = dialog.locator('.wizard-next-button');
  await expect(next).toBeDisabled();
  const [fileChooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    dialog.locator('button[modelChoiceButton]').click(),
  ]);
  await fileChooser.setFiles(file('box.obj', BOX_OBJ));
  await expect(next).toBeEnabled();
  await next.click();

  // The rotation step: turn the box to the left, its width and depth swap
  const turnLeft = dialog.locator('button[turnLeft]');
  const titleBefore = await turnLeft.getAttribute('title');
  // As Java: the angle keeps its sign (one turn to the left is -90), and a turn about the other axis starts the angle of this one again
  await turnLeft.click();
  await expect(turnLeft).toHaveAttribute('title', '-90\u00B0');
  await dialog.locator('button[turnUp]').click();
  await expect(dialog.locator('button[turnUp]')).toHaveAttribute('title', '-90\u00B0');
  await turnLeft.click();
  await expect(turnLeft).toHaveAttribute('title', '-90\u00B0');
  await dialog.locator('button[turnUp]').click();
  await expect(dialog.locator('button[turnUp]')).toHaveAttribute('title', '-90\u00B0');
  // Default orientation gives the four buttons their first tooltip back
  await dialog.locator('button[defaultOrientation]').click();
  await expect(turnLeft).toHaveAttribute('title', titleBefore ?? '');
  await expect(dialog.locator('button[turnUp]')).toHaveAttribute('title', titleBefore ?? '');
  await turnLeft.click();
  await next.click();
  const width = dialog.locator('span[width] input');
  const depth = dialog.locator('span[depth] input');
  const height = dialog.locator('span[height] input');
  const number = async (input: Locator): Promise<number> => parseFloat(await input.inputValue());
  await expect.poll(() => number(width)).toBeCloseTo(20, 3);
  await expect.poll(() => number(depth)).toBeCloseTo(100, 3);
  await dialog.locator('input[pieceName]').fill('Box fixture');
  // Keep proportions follows the turned sizes, not the original ones
  await expect(dialog.locator('input[keepProportions]')).toBeChecked();
  await width.fill('40');
  await expect.poll(() => number(depth)).toBeCloseTo(200, 3);
  await expect.poll(() => number(height)).toBeCloseTo(100, 3);
  await expect(dialog.locator('input[addToCatalog]')).not.toBeChecked();
  await next.click();

  await expect(dialog.locator('canvas[iconPreview]')).toBeVisible();
  await expect(next).toHaveText('Finish');
  await next.click();
  await expect(page.locator('.wizard-dialog')).toHaveCount(0);

  const piece = await page.evaluate(() => {
    const home = application.getHomes()[0];
    const found = home.getFurniture();
    const selected = home.getSelectedItems();
    return {
      count: found.length,
      name: found[0].getName(),
      size: [found[0].getWidth(), found[0].getDepth(), found[0].getHeight()],
      selectedIsPiece: selected.length === 1 && selected[0] === found[0],
      model: found[0].getModel().getURL(),
      icon: found[0].getIcon().getURL(),
      categories: application.getUserPreferences().getFurnitureCatalog().getCategories().length,
    };
  });
  expect(piece.count).toBe(1);
  expect(piece.name).toBe('Box fixture');
  expect(piece.size[0]).toBeCloseTo(40, 3);
  expect(piece.size[1]).toBeCloseTo(200, 3);
  expect(piece.size[2]).toBeCloseTo(100, 3);
  expect(piece.selectedIsPiece).toBe(true);
  expect(piece.model.startsWith('jar:blob:')).toBe(true);
  expect(piece.icon.startsWith('blob:')).toBe(true);
  // "Add to catalog" was not ticked: the catalogue is unchanged
  expect(piece.categories).toBe(categoriesBefore);
  expect(await catalogPieces()).toBe(piecesBefore);

  // The icon's background is transparent: its corner has no opacity and the box in its middle has
  const alpha = await page.evaluate(async () => {
    const url = application.getHomes()[0].getFurniture()[0].getIcon().getURL();
    const bitmap = await createImageBitmap(await (await fetch(url)).blob());
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext('2d');
    if (context === null) throw new Error('no 2d context');
    context.drawImage(bitmap, 0, 0);
    return { corner: context.getImageData(1, 1, 1, 1).data[3], middle: context.getImageData(bitmap.width >> 1, bitmap.height >> 1, 1, 1).data[3] };
  });
  expect(alpha.corner).toBe(0);
  expect(alpha.middle).toBe(255);

  await page.locator('#toolbar-button-UNDO').click();
  expect(await pieceCount()).toBe(0);
  expect(await page.evaluate(() => application.getHomes()[0].getSelectedItems().length)).toBe(0);
});

test('Cancel and Escape add nothing and release the wizard', async () => {
  consoleTexts.length = 0;
  const warned = (): string[] => consoleTexts.filter((text) => text.includes('Too many active WebGL contexts'));
  // Every wizard goes as far as the icon step (three contexts each): six of them are 18 contexts, more than the 16 Chromium keeps, with no help from
  // another test. If none were released, Chromium drops the oldest and says so, and the test fails.
  const toIconStep = async (dialog: Locator): Promise<void> => {
    const next = dialog.locator('.wizard-next-button');
    await expect(next).toBeEnabled();
    for (let step = 0; step < 3; step++) {
      await next.click();
    }
    await expect(dialog.locator('canvas[iconPreview]')).toBeVisible();
  };
  let dialog = await openAndChoose(file('box.obj', BOX_OBJ));
  await toIconStep(dialog);
  await dialog.locator('.wizard-cancel-button').click();
  await expect(page.locator('.wizard-dialog')).toHaveCount(0);
  expect(await pieceCount()).toBe(0);

  dialog = await openAndChoose(file('box.obj', BOX_OBJ));
  await toIconStep(dialog);
  await page.keyboard.press('Escape');
  await expect(page.locator('.wizard-dialog')).toHaveCount(0);
  expect(await pieceCount()).toBe(0);

  for (let round = 0; round < 4; round++) {
    dialog = await openAndChoose(file('box.obj', BOX_OBJ));
    await toIconStep(dialog);
    await dialog.locator('.wizard-cancel-button').click();
    await expect(page.locator('.wizard-dialog')).toHaveCount(0);
  }
  expect(await pieceCount()).toBe(0);
  expect(warned()).toEqual([]);

  // The next wizard still draws: its model loads and its contexts are alive
  dialog = await openAndChoose(file('box.obj', BOX_OBJ));
  await expect(dialog.locator('.wizard-next-button')).toBeEnabled();
  expect(await dialog.locator('[modelStep] canvas').evaluate((canvas) => canvas instanceof HTMLCanvasElement && canvas.getContext('webgl2')?.isContextLost())).toBe(false);
  await dialog.locator('.wizard-cancel-button').click();
  await expect(page.locator('.wizard-dialog')).toHaveCount(0);
  expect(warned()).toEqual([]);
});

test('a model the wizard cannot read shows its error and Next stays disabled; a good one clears it', async () => {
  const error = (dialog: Locator): Locator => dialog.locator('[modelChoiceError]');
  const readError = "Couldn't read the model. Please choose a new model.";
  // A broken ZIP
  let dialog = await openAndChoose(file('broken.zip', BROKEN_ZIP));
  await expect(error(dialog)).toBeVisible();
  await expect(error(dialog)).toHaveText(readError);
  await expect(dialog.locator('.wizard-next-button')).toBeDisabled();
  // then a box: the error goes, Next is enabled
  const [fileChooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    dialog.locator('button[modelChoiceButton]').click(),
  ]);
  await fileChooser.setFiles(file('box.zip', boxZip()));
  await expect(dialog.locator('.wizard-next-button')).toBeEnabled();
  await expect(error(dialog)).toBeHidden();
  await dialog.locator('.wizard-cancel-button').click();
  await expect(page.locator('.wizard-dialog')).toHaveCount(0);

  // An OBJ with no geometry
  dialog = await openAndChoose(file('empty.obj', EMPTY_OBJ));
  await expect(error(dialog)).toBeVisible();
  await expect(error(dialog)).toHaveText(readError);
  await expect(dialog.locator('.wizard-next-button')).toBeDisabled();
  await dialog.locator('.wizard-cancel-button').click();
  await expect(page.locator('.wizard-dialog')).toHaveCount(0);

  // Two models: the format error
  dialog = await openAndChoose(file('a.obj', BOX_OBJ), file('b.obj', BOX_OBJ));
  await expect(error(dialog)).toBeVisible();
  await expect(error(dialog)).toContainText("The format of the chosen model isn't supported.");
  await expect(dialog.locator('.wizard-next-button')).toBeDisabled();
  await dialog.locator('.wizard-cancel-button').click();
  await expect(page.locator('.wizard-dialog')).toHaveCount(0);
  expect(await pieceCount()).toBe(0);
});
