// The interface inventory, the save question, part 6 of 6 (docs/UI-INVENTORY.md, "Confirmations"; spec docs/superpowers/specs/2026-12-22-ui-inventory-design.md): what the page asks on a modified
// home before New home, Open a home and Open from this computer (text, buttons, the cancelling answers leave the home), then the answer "Do not save", which replaces the home (so it runs
// last). The answer "Save" is in ui-dialogs-home-5.spec.ts, which has stored homes. The tests share one page and run in order.
import { test, expect, type Page } from '@playwright/test';
import type { Guards } from './support/guards';
import {
  answerDialog, buildSelectionHome, closeDialog, closeWithX, dialogBody, dialogByTitle, expectDialogChrome, expectNothingOpen, expectShown, markUnmodified, openUi, toolbarButton, type Dialog,
} from './support/ui';

test.describe.configure({ mode: 'serial' });

let page: Page;
let guards: Guards;

test.beforeAll(async ({ browser, baseURL, locale, viewport }) => {
  const context = await browser.newContext({ baseURL, locale, viewport });
  page = await context.newPage();
  guards = await openUi(page);
  await buildSelectionHome(page);
});

test.afterAll(async () => {
  await page.context().close();
});

test.afterEach(async ({}, testInfo) => {
  // a failed test leaves its dialogs open (and the serial run skips the rest): close them so that expectNothingOpen adds no second error to the failure
  if (testInfo.status !== testInfo.expectedStatus) {
    for (let i = 0; i < 3; i++) await page.keyboard.press('Escape');
  }
  await expectNothingOpen(page);
  await guards.expectClean();
});

/** Marks the page's current home, to tell it from the next one. */
async function markHome(): Promise<void> {
  await page.evaluate(() => Reflect.set(window, 'markedHome', Reflect.get(window, 'application').getHomes()[0]));
}

/** What the page holds: how many homes, whether the first is the marked one, whether it is modified. */
function homesState(): Promise<{ homes: number; marked: boolean; modified: boolean }> {
  return page.evaluate(() => {
    const homes = Reflect.get(window, 'application').getHomes();
    return { homes: homes.length, marked: homes[0] === Reflect.get(window, 'markedHome'), modified: homes[0].isModified() };
  });
}

/** Marks the home and its edits as unsaved: what the save question needs. */
async function modifyHome(): Promise<void> {
  await markHome();
  await page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].setModified(true));
}

/** The save question the page asks on a modified home: its title, text and buttons. */
async function expectSaveQuestion(): Promise<Dialog> {
  const dialog = dialogByTitle(page, 'Close');
  await expect(dialog).toBeVisible();
  await expectDialogChrome(dialog, { ok: 'Save', middle: 'Do not save', cancel: 'Cancel' });
  await expectShown(dialogBody(dialog), 'the question');
  await expect(dialogBody(dialog)).toContainText(/Do you want to save home\s+"Design 1"\s+\?/);
  await expect(dialogBody(dialog)).toContainText("Modifications will be lost if you don't save them.");
  return dialog;
}

test('save confirmation asks', async () => {
  await modifyHome();
  for (const [tooltip, entry] of [['Create a new home', 'New home'], ['Open a home', 'Open a home']] as const) {
    await toolbarButton(page, tooltip).click();
    const dialog = await expectSaveQuestion();
    // the cancelling answers (Cancel, then the close "x") leave the home as it was, and nothing else opens
    await closeDialog(dialog, 'Cancel');
    expect(await homesState(), `${entry}: Cancel`).toEqual({ homes: 1, marked: true, modified: true });
    await toolbarButton(page, tooltip).click();
    const again = await expectSaveQuestion();
    await closeWithX(again);
    expect(await homesState(), `${entry}: close`).toEqual({ homes: 1, marked: true, modified: true });
  }
  // Open from computer: the file chooser comes first, then the same question; Cancel drops the file and keeps the home
  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    toolbarButton(page, 'Open a home file from this computer (.sh3d, .sh3x)').click(),
  ]);
  await chooser.setFiles({ name: 'any.sh3d', mimeType: 'application/octet-stream', buffer: Buffer.from('not read: the question comes first') });
  const fromComputer = await expectSaveQuestion();
  await closeDialog(fromComputer, 'Cancel');
  expect(await homesState(), 'Open from computer: Cancel').toEqual({ homes: 1, marked: true, modified: true });
  await markUnmodified(page);
});

test('save confirmation Do not save', async () => {
  // the answer that does not cancel: the page leaves for the backend's list of designs (P6-T7: no home replaces this one in the page), with no question after it
  await modifyHome();
  const filesOfDesign1 = async (): Promise<number | undefined> => ((await (await page.request.get('/__mock/state')).json()) as { designs: Record<string, { files: number }> }).designs['1']?.files;
  const before = await filesOfDesign1();
  await toolbarButton(page, 'Create a new home').click();
  const dialog = await expectSaveQuestion();
  await answerDialog(dialog, 'Do not save');
  await page.waitForURL('**/designs');
  // "Do not save" stored nothing: design 1 holds the files it held
  expect(await filesOfDesign1()).toBe(before);
});
