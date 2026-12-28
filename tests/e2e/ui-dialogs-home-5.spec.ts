// The interface inventory, the file dialogs, part 5 of 6 (docs/UI-INVENTORY.md, "Confirmations"; spec docs/superpowers/specs/2026-12-22-ui-inventory-design.md): what the toolbar's file
// buttons do on the page of the backend contract: Open goes to the backend's list page, Save as opens the editor of the new design, the message of a file that is not a home, and the
// "Save" answer of the save question. (The name prompt, the overwrite question and the Open dialog with its Delete question were upstream's, for the PHP scripts' stored homes: P6-E removed them.)
// The designs are seeded through the mock's test hook and removed at the end. The tests share one page and run in order.
import { test, expect, type APIRequestContext, type Page } from '@playwright/test';
import { designAddress, mockState, seedDesign } from './support/backend';
import { snapshotDataDir, storedFiles } from './support/data-dir';
import type { Guards } from './support/guards';
import {
  answerDialog, buildSelectionHome, closeButton, dialogBody, dialogButtons, dialogByTitle, expectDialogChrome, expectNothingOpen, expectShown, okButton, openUi,
  toolbarButton, watchNativeDialogs,
} from './support/ui';

test.describe.configure({ mode: 'serial' });

const NAME = 'ui-inventory design';

let page: Page;
let guards: Guards;
let restoreData: () => void;
let seeded: number;

test.beforeAll(async ({ browser, baseURL, locale, viewport }) => {
  restoreData = snapshotDataDir();
  const context = await browser.newContext({ baseURL, locale, viewport });
  page = await context.newPage();
  guards = await openUi(page);
  watchNativeDialogs(page, guards);
  await buildSelectionHome(page);
});

test.afterAll(async () => {
  await page.context().close();
  restoreData();
});

test.afterEach(async ({}, testInfo) => {
  // a failed test leaves its dialogs open (and the serial run skips the rest): close them so that expectNothingOpen adds no second error to the failure
  if (testInfo.status !== testInfo.expectedStatus) {
    for (let i = 0; i < 3; i++) await page.keyboard.press('Escape');
  }
  await expectNothingOpen(page);
  await guards.expectClean();
});

const homeName = (): Promise<string | null> => page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].getName());
const designId = (): string | null => new URL(page.url()).searchParams.get('design');

/** Seeds a design and opens its editor on the page, with the selection home built in it (unmodified). */
async function openSeeded(request: APIRequestContext): Promise<void> {
  seeded = await seedDesign(request, null, NAME);
  await page.goto(designAddress(seeded));
  await expect(toolbarButton(page, 'Open a home')).toBeVisible();
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'application').getHomes().length)).toBe(1);
  await buildSelectionHome(page);
}

test('failed open asks', async () => {
  // a file that is not a home: the page says so in a dialog of its own (not a browser alert) with the file's name and the reason, and keeps the home
  await page.evaluate(() => Reflect.set(window, 'markedHome', Reflect.get(window, 'application').getHomes()[0]));
  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    toolbarButton(page, 'Open a home file from this computer (.sh3d, .sh3x)').click(),
  ]);
  await chooser.setFiles({ name: 'not-a-home.sh3d', mimeType: 'application/octet-stream', buffer: Buffer.from('this is not a zip file') });
  const dialog = dialogByTitle(page, 'Error');
  await expect(dialog).toBeVisible();
  const close = closeButton(dialog);
  await expectShown(close, 'the close button');
  await expect(close).toHaveText('\u00d7');
  await expectShown(dialogBody(dialog), 'the message');
  await expect(dialogBody(dialog)).toContainText('Can\'t open home "not-a-home.sh3d"');
  await expect(dialogBody(dialog)).toContainText('not a zip archive');
  await expect(okButton(dialog)).toHaveCount(0);
  await expect(dialogButtons(dialog)).toHaveText(['Copy', 'Close']);
  await answerDialog(dialog, 'Close');
  expect(await page.evaluate(() => Reflect.get(window, 'application').getHomes()[0] === Reflect.get(window, 'markedHome'))).toBe(true);
});

test('open goes to the list page', async ({ request }) => {
  await openSeeded(request);
  expect(await homeName()).toBe(NAME);
  // the home is unmodified: no question, the page leaves for the backend's list of designs, which links this one
  await toolbarButton(page, 'Open a home').click();
  await expect.poll(() => new URL(page.url()).pathname).toBe('/designs');
  await expect(page.getByRole('link', { name: NAME, exact: true })).toHaveAttribute('href', designAddress(seeded));
});

test('save as opens the editor of a new design', async ({ request }) => {
  await openSeeded(request);
  const before = Object.keys((await mockState(request) as { designs: Record<string, unknown> }).designs).length;
  await toolbarButton(page, 'Save home in a different file').click();
  await expect.poll(designId).not.toBe(String(seeded));
  await expect(toolbarButton(page, 'Open a home')).toBeVisible();
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'application').getHomes().length)).toBe(1);
  // the new design holds the selection home: one wall, one room, one piece
  await expect.poll(() => page.evaluate(() => {
    const home = Reflect.get(window, 'application').getHomes()[0];
    return [home.getWalls().length, home.getRooms().length, home.getFurniture().length];
  })).toEqual([1, 1, 1]);
  expect(Object.keys((await mockState(request) as { designs: Record<string, unknown> }).designs).length).toBe(before + 1);
});

test('save confirmation Save', async ({ request }) => {
  // the answer "Save" stores the modified design, then goes on: the new home leaves for the backend's list
  await openSeeded(request);
  await page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].setModified(true));
  await toolbarButton(page, 'Create a new home').click();
  const dialog = dialogByTitle(page, 'Close');
  await expect(dialog).toBeVisible();
  await expectDialogChrome(dialog, { ok: 'Save', middle: 'Do not save', cancel: 'Cancel' });
  await expectShown(dialogBody(dialog), 'the question');
  await expect(dialogBody(dialog)).toContainText(`Do you want to save home "${NAME}" ?`);
  await answerDialog(dialog, 'Save');
  await expect.poll(() => new URL(page.url()).pathname).toBe('/designs');
  expect(storedFiles()).toContain(`designs/${seeded}/1.sh3x`);
});
