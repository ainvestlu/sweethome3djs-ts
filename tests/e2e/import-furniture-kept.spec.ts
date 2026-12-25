// What the Import furniture wizard makes is kept (sh3djs/src/RecordedUserPreferences.ts, the furniture keys of FileUserPreferences; spec
// docs/superpowers/specs/2026-12-22-import-wizard-design.md, section 6 and section 8 test 5), on the server-mode page (bin/dev-serve):
//   a catalogue piece is in the user preferences, its icon and model uploaded, and is still there, icon drawn, after a reload;
//   a home piece is saved with the home, comes back when the home is opened again, and Save to computer writes its model into the file.
// The fixtures are made here (./support/import-fixtures) and the file makes its own catalogue piece, whatever the other specs did.
import { test, expect, type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { attachGuards, EN_404_PATHS, type Guards } from './support/guards';
import { BOX_OBJ, boxZip, file, openAndChoose, catalogMenu, wizardDialog } from './support/import-fixtures';
import { seedDesign, designAddress } from './support/backend';
import { DATA_DIR, snapshotDataDir, storedFiles, storedPreferencesRecord } from './support/data-dir';
import { zipEntries } from './support/zip';

interface PagePiece {
  getName(): string;
  getModel(): unknown;
  getIcon(): unknown;
}
interface PageApplication {
  getHomes(): { getName(): string | null; getFurniture(): PagePiece[] }[];
}
declare const application: PageApplication;
declare const ModelManager: { getInstance(): { loadModel(content: unknown, async: boolean, observer: { modelUpdated(model: unknown): void; modelError(ex: unknown): void }): void } };

const HOME_NAME = 'Import fixture';

test.describe.configure({ mode: 'serial' });

let page: Page;
let guards: Guards;
const promptAnswers: string[] = [];
/** Puts the run's data/ back as this file found it: the other specs share it and expect to find it as it was. */
let restoreData: () => void;

test.beforeAll(async ({ browser, baseURL, locale, viewport }) => {
  restoreData = snapshotDataDir();
  const context = await browser.newContext({ baseURL, locale, viewport, acceptDownloads: true });
  page = await context.newPage();
  guards = await attachGuards(page, EN_404_PATHS);
  await page.goto('/');
  await expect.poll(() => page.evaluate(() => application.getHomes().length)).toBe(1);
  page.on('dialog', async (dialog) => {
    const answer = promptAnswers.shift();
    if (dialog.type() === 'prompt' && answer !== undefined) {
      await dialog.accept(answer);
    } else {
      guards.dialogs.push(`${dialog.type()}: ${dialog.message()}`);
      await dialog.dismiss();
    }
  });
});

test.afterAll(async () => {
  await page.context().close();
  restoreData();
});

test.afterEach(async () => {
  await guards.expectClean();
  expect(promptAnswers, 'prompts that never came').toEqual([]);
});

test('Kept: the catalogue piece after a reload; the home piece after Save and reopen and in Save to computer', async () => {
  // A catalogue piece, from the catalogue's popup menu
  await catalogMenu(page, page.locator('#furniture-catalog'), 'Import furniture...');
  let dialog = wizardDialog(page);
  await expect(dialog).toHaveCount(1);
  const [fileChooser] = await Promise.all([page.waitForEvent('filechooser'), dialog.locator('button[modelChoiceButton]').click()]);
  await fileChooser.setFiles(file('box.zip', boxZip()));
  let next = dialog.locator('.wizard-next-button');
  await expect(next).toBeEnabled();
  await next.click();
  await next.click();
  await dialog.locator('input[pieceName]').fill('Box door');
  await dialog.locator('input[category]').fill('Imports');
  await next.click();
  await expect(next).toHaveText('Finish');
  await next.click();
  await expect(page.locator('.wizard-dialog')).toHaveCount(0);

  // The preferences hold it once the icon and the model are uploaded: no blob URL, the model a jar: URL of the upload
  const preferences = (): Record<string, string> | null => {
    try {
      return storedPreferencesRecord();
    } catch {
      return null;
    }
  };
  await expect.poll(() => {
    const stored = preferences();
    const model = stored?.['furnitureModel#1'];
    return stored?.['furnitureName#1'] === 'Box door' && model?.startsWith('jar:') === true && !model.includes('blob:')
      && stored['furnitureIcon#1']?.startsWith('blob:') === false;
  }, { timeout: 15000 }).toBe(true);
  const stored = preferences();
  expect(stored?.['furnitureModel#1']).not.toContain('blob:');
  expect(stored?.['furnitureModel#1']).toMatch(/!\/box\.obj$/);
  expect(stored?.['furnitureCategory#1']).toBe('Imports');

  // After a reload the catalogue has it, its icon drawn
  await page.reload();
  await expect.poll(() => page.evaluate(() => application.getHomes().length)).toBe(1);
  const piece = page.locator('#furniture-catalog .furniture', { hasText: 'Box door' });
  await expect(piece).toHaveCount(1);
  await expect(page.locator('#furniture-catalog .furniture-category-label', { hasText: 'Imports' })).toHaveCount(1);
  await expect.poll(() => piece.locator('img.furniture-icon').evaluate((icon) => icon instanceof HTMLImageElement && icon.naturalWidth)).toBeGreaterThan(0);

  // A home piece: imported from the toolbar into a design of its own, saved with the home, the design opened again
  const design = await seedDesign(page.request, null, HOME_NAME);
  await page.goto(designAddress(design));
  await expect.poll(() => page.evaluate(() => application.getHomes().length)).toBe(1);
  dialog = await openAndChoose(page, file('box.obj', BOX_OBJ));
  next = dialog.locator('.wizard-next-button');
  await expect(next).toBeEnabled();
  await next.click();
  await next.click();
  await dialog.locator('input[pieceName]').fill('Kept box');
  await next.click();
  await expect(next).toHaveText('Finish');
  await next.click();
  await expect(page.locator('.wizard-dialog')).toHaveCount(0);
  expect(await page.evaluate(() => application.getHomes()[0].getFurniture().map((furniture) => furniture.getName()))).toEqual(['Kept box']);

  await page.locator('#toolbar-button-SAVE').click();
  await expect.poll(() => storedFiles().includes(`designs/${design}/1.sh3x`)).toBe(true);
  await page.goto(designAddress(design));
  await expect.poll(() => page.evaluate(() => application.getHomes().length)).toBe(1);
  await expect.poll(() => page.evaluate(() => application.getHomes()[0].getFurniture().map((furniture) => furniture.getName()))).toEqual(['Kept box']);
  // Defect 854: the piece holds no blob: URL (the archive's blob is still alive in this page, so a load alone would not tell), nor does the saved home's entry
  const urls = await page.evaluate(() => {
    const furniture = application.getHomes()[0].getFurniture()[0];
    return [String(Reflect.get(furniture.getModel() as object, 'url')), String(Reflect.get(furniture.getIcon() as object, 'url'))];
  });
  expect(urls[0]).toMatch(/^jar:.+!\/box\.obj$/);
  expect(urls.join(' ')).not.toContain('blob:');
  expect(fs.readFileSync(path.join(DATA_DIR, 'designs', String(design), '1.sh3x')).toString('latin1')).not.toContain('blob:');
  // Its model loads
  const loaded = await page.evaluate(() => new Promise<boolean>((resolve) => ModelManager.getInstance().loadModel(
    application.getHomes()[0].getFurniture()[0].getModel(), false, { modelUpdated: () => resolve(true), modelError: () => resolve(false) })));
  expect(loaded).toBe(true);

  // Save to computer writes the model into the file
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#toolbar-button-SAVE_TO_COMPUTER').click()]);
  const target = path.join(DATA_DIR, `${HOME_NAME}.download.sh3d`);
  await download.saveAs(target);
  const entries = zipEntries(fs.readFileSync(target));
  fs.rmSync(target, { force: true });
  expect([...entries.values()].some((bytes) => bytes.equals(Buffer.from(BOX_OBJ)))).toBe(true);
});
