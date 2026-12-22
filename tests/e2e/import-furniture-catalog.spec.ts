// The Import furniture wizard from the furniture catalogue's popup menu (sh3djs/src/HomePane.js, FurnitureCatalogListPanel.js), on the server-mode page
// (bin/dev-serve). Spec docs/superpowers/specs/2026-12-22-import-wizard-design.md, sections 4 and 5, section 8 test 3, Review Focus 1:
//   a door or window imported into the catalogue is selected after Finish (defect 852) and shown as text (defect 853), Modify renames it, Cancel keeps the selection.
// The fixtures are made by the tests (./support/import-fixtures).
import { test, expect, type Page, type Locator } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { attachGuards, EN_404_PATHS, type Guards } from './support/guards';
import { boxZip, file } from './support/import-fixtures';

interface PagePiece {
  getName(): string;
  isDoorOrWindow(): boolean;
}
interface PageCategory {
  getName(): string;
  getFurniture(): PagePiece[];
}
interface PageApplication {
  getHomes(): unknown[];
  getHomeController(home: unknown): { getFurnitureCatalogController(): { getSelectedFurniture(): PagePiece[] } };
  getUserPreferences(): { getFurnitureCatalog(): { getCategories(): PageCategory[] } };
}
declare const application: PageApplication;

const RUN_DIR = process.env.RENDER_E2E_RUN_DIR;
if (RUN_DIR === undefined || RUN_DIR === '') {
  throw new Error('RENDER_E2E_RUN_DIR is not set: run the suite with `npm run e2e` (playwright.config.ts sets it)');
}
const DATA_DIR = path.join(RUN_DIR, 'data');

/** A name with markup: it must show as these characters, never as HTML. */
const MARKUP_NAME = '<b>Box</b> & "door"';

let page: Page;
let guards: Guards;
let dataBefore: Set<string>;

test.beforeAll(async ({ browser, baseURL, locale, viewport }) => {
  dataBefore = new Set(fs.existsSync(DATA_DIR) ? fs.readdirSync(DATA_DIR) : []);
  const context = await browser.newContext({ baseURL, locale, viewport });
  page = await context.newPage();
  guards = await attachGuards(page, EN_404_PATHS);
  await page.goto('/');
  await expect.poll(() => page.evaluate(() => application.getHomes().length)).toBe(1);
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

/** The names the catalogue controller has selected. */
function selectedNames(): Promise<string[]> {
  return page.evaluate(() => application.getHomeController(application.getHomes()[0]).getFurnitureCatalogController().getSelectedFurniture()
      .map((piece) => piece.getName()));
}

/** Chooses `item` of the catalogue's popup menu, opened by a right click at `target`. */
async function catalogMenu(target: Locator, item: string): Promise<void> {
  await target.click({ button: 'right' });
  await page.locator('.popup-menu .item', { hasText: item }).click();
}

test('Import furniture into the catalogue from its popup menu: a door or window, selected after Finish, shown as text; Modify renames it; Cancel keeps the selection', async () => {
  // Modify furniture... is not offered for a piece of the default catalogue (not modifiable); Import furniture... is
  const defaultPiece = page.locator('#furniture-catalog .furniture').first();
  await defaultPiece.click();
  await defaultPiece.click({ button: 'right' });
  await expect(page.locator('.popup-menu .item', { hasText: 'Import furniture...' })).toBeVisible();
  await expect(page.locator('.popup-menu .item', { hasText: 'Modify furniture...' })).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(page.locator('.popup-menu .item')).toHaveCount(0);
  // The list is at its top: the new piece is in a category below the first screen
  await page.locator('#furniture-catalog .furniture-catalog-list').evaluate((list) => { list.scrollTop = 0; });

  // Import furniture... from the catalogue's popup menu
  await catalogMenu(page.locator('#furniture-catalog'), 'Import furniture...');
  let dialog = wizard();
  await expect(dialog).toHaveCount(1);
  let [fileChooser] = await Promise.all([page.waitForEvent('filechooser'), dialog.locator('button[modelChoiceButton]').click()]);
  await fileChooser.setFiles(file('box.zip', boxZip()));
  const next = dialog.locator('.wizard-next-button');
  await expect(next).toBeEnabled();
  await next.click();
  await next.click();
  await dialog.locator('input[pieceName]').fill(MARKUP_NAME);
  await dialog.locator('input[category]').fill('Imports');
  const movable = dialog.locator('input[movable]');
  await expect(movable).toBeChecked();
  await dialog.locator('input[doorOrWindow]').check();
  await expect(movable).not.toBeChecked();
  await expect(movable).toBeDisabled();
  await next.click();
  await expect(next).toHaveText('Finish');
  await next.click();
  await expect(page.locator('.wizard-dialog')).toHaveCount(0);

  // The catalogue holds the category and the piece, a door or window
  const imported = await page.evaluate(() => application.getUserPreferences().getFurnitureCatalog().getCategories()
      .filter((category) => category.getName() === 'Imports')
      .map((category) => category.getFurniture().map((piece) => ({ name: piece.getName(), doorOrWindow: piece.isDoorOrWindow() }))));
  expect(imported).toEqual([[{ name: MARKUP_NAME, doorOrWindow: true }]]);
  // Selected (defect 852), and shown as the typed characters (defect 853, Review Focus 1)
  expect(await selectedNames()).toEqual([MARKUP_NAME]);
  const label = page.locator('#furniture-catalog .furniture.selected .furniture-label');
  await expect(label).toHaveCount(1);
  await expect(label).toHaveText(MARKUP_NAME);
  expect(await label.evaluate((element) => element.textContent)).toBe(MARKUP_NAME);
  await expect(label.locator('b')).toHaveCount(0);
  const categoryLabel = page.locator('#furniture-catalog .furniture-category-label', { hasText: 'Imports' });
  await expect(categoryLabel).toHaveCount(1);
  expect(await categoryLabel.evaluate((element) => element.children.length)).toBe(0);
  // The tooltip names it as typed
  const piece = page.locator('#furniture-catalog .furniture.selected');
  const box = await piece.boundingBox();
  const listBox = await page.locator('#furniture-catalog .furniture-catalog-list').boundingBox();
  if (box === null || listBox === null) throw new Error('the piece or the list has no box');
  expect(box.y).toBeGreaterThanOrEqual(listBox.y);
  expect(box.y + box.height).toBeLessThanOrEqual(listBox.y + listBox.height);
  const tooltip = page.locator('.furniture-tooltip');
  // One hover over the piece (the page's tooltip shows 1 s after the pointer stops)
  await page.mouse.move(box.x + 5, box.y + 5);
  await page.mouse.move(box.x + 8, box.y + 8);
  await expect(tooltip).toBeVisible({ timeout: 3000 });
  await expect(tooltip.locator('b')).toHaveText(['Imports', MARKUP_NAME]);
  expect(await tooltip.evaluate((element) => element.querySelectorAll('b b, b i, b u').length)).toBe(0);
  await page.mouse.move(2, 2);

  // Modify furniture...: the wizard opens on the model step with the change button, the name is the piece's
  await catalogMenu(piece, 'Modify furniture...');
  dialog = wizard();
  await expect(dialog).toHaveCount(1);
  await expect(dialog.locator('button[modelChoiceButton]')).toHaveText('Change model...');
  const modifyNext = dialog.locator('.wizard-next-button');
  await expect(modifyNext).toBeEnabled();
  await modifyNext.click();
  await modifyNext.click();
  await expect(dialog.locator('input[pieceName]')).toHaveValue(MARKUP_NAME);
  await dialog.locator('input[pieceName]').fill('Box door');
  await modifyNext.click();
  await expect(modifyNext).toHaveText('Finish');
  await modifyNext.click();
  await expect(page.locator('.wizard-dialog')).toHaveCount(0);
  const names = await page.evaluate(() => application.getUserPreferences().getFurnitureCatalog().getCategories()
      .flatMap((category) => category.getFurniture().map((furniture) => furniture.getName())));
  expect(names).toContain('Box door');
  expect(names).not.toContain(MARKUP_NAME);
  expect(await selectedNames()).toEqual(['Box door']);
  await expect(page.locator('#furniture-catalog .furniture.selected .furniture-label')).toHaveText('Box door');

  // Import furniture... then Cancel: the selection is unchanged
  await catalogMenu(page.locator('#furniture-catalog .furniture.selected'), 'Import furniture...');
  dialog = wizard();
  await expect(dialog).toHaveCount(1);
  [fileChooser] = await Promise.all([page.waitForEvent('filechooser'), dialog.locator('button[modelChoiceButton]').click()]);
  await fileChooser.setFiles(file('box.zip', boxZip()));
  await expect(dialog.locator('.wizard-next-button')).toBeEnabled();
  await dialog.locator('.wizard-cancel-button').click();
  await expect(page.locator('.wizard-dialog')).toHaveCount(0);
  expect(await selectedNames()).toEqual(['Box door']);
  await expect(page.locator('#furniture-catalog .furniture.selected')).toHaveCount(1);
});
