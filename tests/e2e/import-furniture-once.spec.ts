// The Import furniture wizard ends once, and lets go of what it read (sh3djs/src/toolkit.js, JSWizardDialog and the document's Enter handler;
// JSViewFactory.createImportedFurnitureWizardStepsView), on the server-mode page (bin/dev-serve). Spec docs/superpowers/specs/2026-12-22-import-wizard-design.md,
// sections 3.1, 5 and 8, and the final review's findings F1, F4 and F6:
//   1. one Enter on Finish, a double click on Finish, and Finish then Enter during the dialog's 500 ms fade each put one piece in the home, one undo step (defect 855);
//   2. a file dropped on the dialog outside the model step's drop zone is swallowed (the browser would open or download it); the zone still reads it;
//   3. the ZIP of a model the wizard read and did not keep (replaced by another model, or the wizard cancelled) is released: its blob URL revoked and its
//      content gone from the URL contents; the ZIP of a finished import stays (defect 854: the home recorder finds it again).
// The fixtures are made by the tests (./support/import-fixtures). The tests share one page and run in order (ruling IW-K).
import { test, expect, type Page, type Locator } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { attachGuards, EN_404_PATHS, type Guards } from './support/guards';
import { BOX_OBJ, boxZip, file, openAndChoose, wizardDialog } from './support/import-fixtures';

interface PageHome {
  getFurniture(): { getModel(): { getURL(): string } }[];
}
interface PageApplication {
  getHomes(): PageHome[];
}
declare const application: PageApplication;
declare const URLContent: { urlContents: Record<string, unknown> };

const RUN_DIR = process.env.RENDER_E2E_RUN_DIR;
if (RUN_DIR === undefined || RUN_DIR === '') {
  throw new Error('RENDER_E2E_RUN_DIR is not set: run the suite with `npm run e2e` (playwright.config.ts sets it)');
}
const DATA_DIR = path.join(RUN_DIR, 'data');
/** The page's record of the ZIP blob URLs made and revoked (installed by `recordZips`). */
const ZIPS = '__importWizardZips';

test.describe.configure({ mode: 'serial' });

let page: Page;
let guards: Guards;
/** What data/ held before this file's tests: the other specs share the run's data/ and expect to find it as it was. */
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

function pieceCount(): Promise<number> {
  return page.evaluate(() => application.getHomes()[0].getFurniture().length);
}

/** Opens the wizard on a box and goes to its last step with the mouse: Finish has the focus. */
async function toFinish(): Promise<Locator> {
  const dialog = await openAndChoose(page, file('box.obj', BOX_OBJ));
  const next = dialog.locator('.wizard-next-button');
  await expect(next).toBeEnabled();
  for (let step = 0; step < 3; step++) {
    await next.click();
  }
  await expect(next).toHaveText('Finish');
  await expect(next).toBeFocused();
  return next;
}

/** After an import: one piece, and one undo takes it away and leaves nothing to undo (a second import would be a second undo step). */
async function expectOneImport(): Promise<void> {
  await expect(page.locator('.wizard-dialog')).toHaveCount(0);
  expect(await pieceCount()).toBe(1);
  await page.locator('#toolbar-button-UNDO').click();
  expect(await pieceCount()).toBe(0);
  await expect(page.locator('#toolbar-button-UNDO')).toBeDisabled();
}

test('Finish runs once: one Enter, a double click, and Finish then Enter during the fade each import one piece, one undo step (defect 855)', async () => {
  await expect(page.locator('#toolbar-button-UNDO')).toBeDisabled();
  // Next keeps the focus, so Enter reaches the focused Finish button twice: the browser's own activation and the dialog's default button
  await toFinish();
  await page.keyboard.press('Enter');
  await expectOneImport();

  // A double click: the second click lands on the dialog while it fades out
  let finish = await toFinish();
  await finish.dblclick();
  await expectOneImport();

  // Finish, then Enter while the closing dialog is still the topmost one
  finish = await toFinish();
  await finish.click();
  await page.keyboard.press('Enter');
  await expectOneImport();
});

test('a file dropped on the dialog outside the drop zone is swallowed; the zone still reads it', async () => {
  await page.locator('#toolbar-button-IMPORT_FURNITURE').click();
  const dialog = wizardDialog(page);
  await expect(dialog).toHaveCount(1);
  await expect(dialog.locator('.wizard-next-button')).toBeDisabled();
  // A drag over and a drop at each place, as the browser sends them for a file: cancelled means the browser neither opens nor downloads the file
  const cancelled = await dialog.evaluate((element, obj) => {
    const fire = (target: Element | null, type: string): boolean => {
      if (target === null) throw new Error(`no target for ${type}`);
      const data = new DataTransfer();
      data.items.add(new File([obj], 'box.obj'));
      const event = new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: data });
      target.dispatchEvent(event);
      return event.defaultPrevented;
    };
    const places: Record<string, Element | null> = {
      next: element.querySelector('.wizard-next-button'),
      title: element.querySelector('.dialog-top .title'),
      description: element.querySelector('[modelStep] [modelChoiceLabel]'),
      backdrop: element,
    };
    const result: Record<string, boolean[]> = {};
    for (const name of Object.keys(places)) {
      result[name] = [fire(places[name], 'dragover'), fire(places[name], 'drop')];
    }
    return result;
  }, BOX_OBJ);
  expect(cancelled).toEqual({ next: [true, true], title: [true, true], description: [true, true], backdrop: [true, true] });
  // None of those drops read the file
  await expect(dialog.locator('.wizard-next-button')).toBeDisabled();
  // The drop zone, the model step's preview, reads it
  await dialog.locator('[modelStep] [previewSlot]').evaluate((slot, obj) => {
    const data = new DataTransfer();
    data.items.add(new File([obj], 'box.obj'));
    slot.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: data }));
  }, BOX_OBJ);
  await expect(dialog.locator('.wizard-next-button')).toBeEnabled();
  await dialog.locator('.wizard-cancel-button').click();
  await expect(page.locator('.wizard-dialog')).toHaveCount(0);
  expect(await pieceCount()).toBe(0);
});

/** Records in the page every ZIP blob URL made, and every blob URL revoked. */
async function recordZips(): Promise<void> {
  await page.evaluate((key) => {
    const made: string[] = [];
    const revoked: string[] = [];
    const record = { made, revoked };
    Reflect.set(window, key, record);
    const create = URL.createObjectURL.bind(URL);
    const revoke = URL.revokeObjectURL.bind(URL);
    URL.createObjectURL = (object: Blob | MediaSource): string => {
      const url = create(object);
      if (object instanceof Blob && object.type === 'application/zip') record.made.push(url);
      return url;
    };
    URL.revokeObjectURL = (url: string): void => {
      record.revoked.push(url);
      revoke(url);
    };
  }, ZIPS);
}

/** The ZIP blob URLs made since `recordZips`, each with whether it was revoked and whether the URL contents still hold it. */
function zips(): Promise<{ url: string; revoked: boolean; known: boolean }[]> {
  return page.evaluate((key) => {
    const record: unknown = Reflect.get(window, key);
    if (typeof record !== 'object' || record === null) throw new Error('recordZips was not called');
    const made: unknown = Reflect.get(record, 'made');
    const revoked: unknown = Reflect.get(record, 'revoked');
    if (!Array.isArray(made) || !Array.isArray(revoked)) throw new Error('no record');
    return made.map((url) => ({ url: String(url), revoked: revoked.includes(url), known: URLContent.urlContents[String(url)] !== undefined }));
  }, ZIPS);
}

test('the ZIP of a replaced or cancelled model is released; the ZIP of a finished import is kept', async () => {
  await recordZips();
  // A box, then another box in its place: the first ZIP is released while the wizard is open
  const dialog = await openAndChoose(page, file('box.obj', BOX_OBJ));
  const next = dialog.locator('.wizard-next-button');
  await expect(next).toBeEnabled();
  await expect.poll(async () => (await zips()).length).toBe(1);
  const [fileChooser] = await Promise.all([page.waitForEvent('filechooser'), dialog.locator('button[modelChoiceButton]').click()]);
  await fileChooser.setFiles(file('box.zip', boxZip()));
  await expect.poll(async () => (await zips()).map((zip) => [zip.revoked, zip.known])).toEqual([[true, false], [false, true]]);
  // Cancel: the second is released too
  await dialog.locator('.wizard-cancel-button').click();
  await expect(page.locator('.wizard-dialog')).toHaveCount(0);
  await expect.poll(async () => (await zips()).map((zip) => [zip.revoked, zip.known])).toEqual([[true, false], [true, false]]);

  // A finished import keeps its ZIP: the piece's model is an entry of it, found again by its URL
  const finish = await toFinish();
  await finish.click();
  await expect(page.locator('.wizard-dialog')).toHaveCount(0);
  expect(await pieceCount()).toBe(1);
  const all = await zips();
  expect(all.length).toBe(3);
  expect([all[2].revoked, all[2].known]).toEqual([false, true]);
  const model = await page.evaluate(() => application.getHomes()[0].getFurniture()[0].getModel().getURL());
  expect(model.startsWith(`jar:${all[2].url}!/`)).toBe(true);
  await page.locator('#toolbar-button-UNDO').click();
  expect(await pieceCount()).toBe(0);
});
