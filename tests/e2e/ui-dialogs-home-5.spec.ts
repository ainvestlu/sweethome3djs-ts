// The interface inventory, the file dialogs, part 5 of 6 (docs/UI-INVENTORY.md, "Confirmations"; spec docs/superpowers/specs/2026-12-22-ui-inventory-design.md): the dialogs the toolbar's file
// buttons bring up on the dev server's stored homes: the name asked when saving, the overwrite question, the Open dialog with its Delete question, the message of a file that is not a home,
// and the "Save" answer of the save question. Homes are stored under names of their own and removed at the end. The tests share one page and run in order.
import fs from 'node:fs';
import path from 'node:path';
import { test, expect, type Page } from '@playwright/test';
import { snapshotDataDir } from './support/data-dir';
import type { Guards } from './support/guards';
import {
  answerDialog, buildSelectionHome, closeButton, closeDialog, closeWithX, dialogBody, dialogButtons, dialogByTitle, expectDialogChrome, expectNothingOpen, expectShown, homeList, itemAt, okButton, openUi,
  toolbarButton, watchNativeDialogs,
} from './support/ui';

test.describe.configure({ mode: 'serial' });

const DATA_DIR = path.join(process.env.RENDER_E2E_RUN_DIR ?? '', 'data');
const ONE = 'ui-inventory one';
const TWO = 'ui-inventory two';

let page: Page;
let guards: Guards;
let expectNative: ReturnType<typeof watchNativeDialogs>;
let restoreData: () => void;
let listing: 'mine' | 'none' = 'mine';

test.beforeAll(async ({ browser, baseURL, locale, viewport }) => {
  restoreData = snapshotDataDir();
  const context = await browser.newContext({ baseURL, locale, viewport });
  page = await context.newPage();
  guards = await openUi(page);
  // the data directory is shared with the other specs of the shard (a spec that is added later may leave a home there): the list shows only this spec's homes, sorted (the page shows the order
  // the server lists them in), or none, which is the only way to reach the "no home" alert when another spec's home is stored
  await page.route('**/listHomes.php*', async (route) => {
    const names: unknown = await (await route.fetch()).json();
    const mine = Array.isArray(names) ? names.filter((name): name is string => typeof name === 'string' && name.startsWith('ui-inventory ')) : [];
    await route.fulfill({ json: listing === 'none' ? [] : mine.sort() });
  });
  expectNative = watchNativeDialogs(page, guards);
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

const stored = (name: string): boolean => fs.existsSync(path.join(DATA_DIR, `${name}.sh3x`));
const homeName = (): Promise<string | null> => page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].getName());

/** Saves the page's home under `name` with "Save home in a different file", answering the name it asks for. */
async function saveAs(name: string): Promise<void> {
  await expectNative('accept', () => toolbarButton(page, 'Save home in a different file').click(), name);
}

test('open with no stored home says so', async () => {
  listing = 'none';
  const said = await expectNative('dismiss', () => toolbarButton(page, 'Open a home').click());
  listing = 'mine';
  expect(said).toEqual({ type: 'alert', message: 'No home to open.', defaultValue: '' });
});

test('save asks for a name', async () => {
  const asked = await expectNative('dismiss', () => toolbarButton(page, 'Save home in a different file').click());
  expect(asked).toEqual({ type: 'prompt', message: 'Home name:', defaultValue: '' });
  expect(await homeName()).not.toBe(ONE);
  expect(stored(ONE)).toBe(false);
  await saveAs(ONE);
  await expect.poll(() => stored(ONE)).toBe(true);
  expect(await homeName()).toBe(ONE);
  // the second time the page proposes the name the home has now
  const proposed = await expectNative('accept', () => toolbarButton(page, 'Save home in a different file').click(), TWO);
  expect(proposed.defaultValue).toBe(ONE);
  await expect.poll(() => stored(TWO)).toBe(true);
  expect(await homeName()).toBe(TWO);
});

test('overwrite asks', async () => {
  const mtime = (name: string): number => fs.statSync(path.join(DATA_DIR, `${name}.sh3x`)).mtimeMs;
  const before = mtime(ONE);
  await expectNative('accept', () => toolbarButton(page, 'Save home in a different file').click(), ONE);
  const dialog = dialogByTitle(page, 'Save');
  await expect(dialog).toBeVisible();
  await expectDialogChrome(dialog, { ok: 'Overwrite', cancel: 'Cancel' });
  await expectShown(dialogBody(dialog), 'the question');
  await expect(dialogBody(dialog)).toHaveText(`File "${ONE}" already exists. Do you want to overwrite it?`);
  // Cancel: the home keeps its name and the stored file is not written
  await closeDialog(dialog, 'Cancel');
  expect(await homeName()).toBe(TWO);
  expect(mtime(ONE)).toBe(before);
  // the close "x" cancels as well
  await expectNative('accept', () => toolbarButton(page, 'Save home in a different file').click(), ONE);
  const again = dialogByTitle(page, 'Save');
  await expect(again).toBeVisible();
  await closeWithX(again);
  expect(await homeName()).toBe(TWO);
  expect(mtime(ONE)).toBe(before);
});

test('open dialog and its delete question', async () => {
  await toolbarButton(page, 'Open a home').click();
  const dialog = dialogByTitle(page, 'Open');
  await expect(dialog).toBeVisible();
  await expectDialogChrome(dialog, { ok: 'Open', middle: 'Delete...', cancel: 'Cancel' });
  await expect(dialog.getByText('Choose a home:', { exact: true })).toBeVisible();
  const items = homeList(dialog);
  await expect(items).toHaveText([ONE, TWO]);
  for (const item of [itemAt(items, 0), itemAt(items, 1)]) await expectShown(item, 'a stored home');
  const open = okButton(dialog);
  const remove = dialog.getByRole('button', { name: 'Delete...', exact: true });
  // nothing is selected: neither Open nor Delete... works
  await expect(open).toBeDisabled();
  await expect(remove).toBeDisabled();
  // the home being edited can be opened again but not deleted; another one can be both
  await items.filter({ hasText: TWO }).click();
  await expect(open).toBeEnabled();
  await expect(remove).toBeDisabled();
  await items.filter({ hasText: ONE }).click();
  await expect(open).toBeEnabled();
  await expect(remove).toBeEnabled();
  // Delete... asks; the cancelling answer keeps the home
  await remove.click();
  const question = dialogByTitle(page, 'Delete home');
  await expect(question).toBeVisible();
  await expectDialogChrome(question, { ok: 'Delete', cancel: 'Do not delete' });
  await expectShown(dialogBody(question), 'the question');
  await expect(dialogBody(question)).toContainText(`Do you really want to delete the home "${ONE}"?`);
  await expect(dialogBody(question)).toContainText("Once deleted, a home can't be recovered.");
  await answerDialog(question, 'Do not delete');
  await expect(items).toHaveText([ONE, TWO]);
  expect(stored(ONE)).toBe(true);
  // the other answer deletes it from the server and from the list
  await remove.click();
  const confirm = dialogByTitle(page, 'Delete home');
  await expect(confirm).toBeVisible();
  await answerDialog(confirm, 'Delete');
  await expect(items).toHaveText([TWO]);
  expect(stored(ONE)).toBe(false);
  await expect(open).toBeDisabled();
  await expect(remove).toBeDisabled();
  await closeDialog(dialog, 'Cancel');
});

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
  await expect(dialogButtons(dialog)).toHaveText(['Close']);
  await answerDialog(dialog, 'Close');
  expect(await page.evaluate(() => Reflect.get(window, 'application').getHomes()[0] === Reflect.get(window, 'markedHome'))).toBe(true);
});

test('save confirmation Save', async () => {
  // the answer "Save" stores the modified home under its name, then goes on: the new home replaces it
  const mtime = (name: string): number => fs.statSync(path.join(DATA_DIR, `${name}.sh3x`)).mtimeMs;
  const before = mtime(TWO);
  await page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].setModified(true));
  await toolbarButton(page, 'Create a new home').click();
  const dialog = dialogByTitle(page, 'Close');
  await expect(dialog).toBeVisible();
  await expectDialogChrome(dialog, { ok: 'Save', middle: 'Do not save', cancel: 'Cancel' });
  await expectShown(dialogBody(dialog), 'the question');
  await expect(dialogBody(dialog)).toContainText(`Do you want to save home "${TWO}" ?`);
  await answerDialog(dialog, 'Save');
  await expect.poll(() => mtime(TWO)).toBeGreaterThan(before);
  await expect.poll(homeName).not.toBe(TWO);
});
