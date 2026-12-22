// The interface inventory, the confirmations, part 4 of 5 (docs/UI-INVENTORY.md, "Confirmations"; spec docs/superpowers/specs/2026-12-22-ui-inventory-design.md): what the page asks before it
// does something that loses work: the save question (New home and Open a home on a modified home), the name asked for a point of view, the points of view to delete and their question, and
// deleting a level (which asks nothing). For each, the question's text and buttons, and the answer that cancels changes nothing. The tests share one page and run in order; the one that
// answers "Do not save" runs last (it replaces the home).
import { test, expect, type Page } from '@playwright/test';
import type { Guards } from './support/guards';
import {
  answerDialog, buildSelectionHome, chooseMenuItem, closeDialog, dialogBody, dialogByTitle, expectDialogChrome, expectFields, expectNothingOpen, expectShown, expectTexts, fieldByLabel, homeModified, markUnmodified,
  openUi, plan, planPoint, popupMenu, popupSubMenu, toolbarButton, view3D, watchNativeDialogs, type Dialog,
} from './support/ui';

test.describe.configure({ mode: 'serial' });

let page: Page;
let guards: Guards;
let expectNative: ReturnType<typeof watchNativeDialogs>;

test.beforeAll(async ({ browser, baseURL, locale, viewport }) => {
  const context = await browser.newContext({ baseURL, locale, viewport });
  page = await context.newPage();
  guards = await openUi(page);
  expectNative = watchNativeDialogs(page, guards);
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
  await expect(dialogBody(dialog)).toContainText(/Do you want to save home\s+\?/);
  await expect(dialogBody(dialog)).toContainText("Modifications will be lost if you don't save them.");
  return dialog;
}

const cameraNames = (): Promise<string[]> => page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].getStoredCameras().map((camera: { getName(): string }) => camera.getName()));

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
    await again.locator('.dialog-close-button').click();
    await expect(again).toBeHidden();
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

test('store point of view asks', async () => {
  // the 3D view's menu asks for a name with the browser's own question; its cancelling answer stores nothing
  const store = async (answer: 'accept' | 'dismiss', name?: string) => {
    await popupMenu(page, view3D.canvas(page));
    return expectNative(answer, () => chooseMenuItem(page, 'Store point of view...'), name);
  };
  const asked = await store('dismiss');
  expect(asked.type).toBe('prompt');
  expect(asked.message).toBe('Give a name to the current point of view:');
  expect(asked.defaultValue).not.toBe('');
  expect(await cameraNames()).toEqual([]);
  expect(await homeModified(page)).toBe(false);
  await store('accept', 'Front door');
  expect(await cameraNames()).toEqual(['Front door']);
  expect(await homeModified(page)).toBe(true);
  await markUnmodified(page);
});

test('delete points of view asks', async () => {
  // the menu now lists the stored view and the entry that deletes it
  const entries = await popupMenu(page, view3D.canvas(page));
  expect(entries.map((entry) => ('label' in entry ? entry.label : '|'))).toEqual(['Aerial view', 'Virtual visit', 'Store point of view...', 'Go to point of view', 'Delete points of view...', '|', 'Modify 3D view...']);
  expect(await popupSubMenu(page, 'Go to point of view')).toEqual([{ label: 'Front door', enabled: true }]);
  await chooseMenuItem(page, 'Delete points of view...');
  const open = async (): Promise<Dialog> => {
    await popupMenu(page, view3D.canvas(page));
    await chooseMenuItem(page, 'Delete points of view...');
    const dialog = dialogByTitle(page, 'Delete points of view');
    await expect(dialog).toBeVisible();
    return dialog;
  };
  // the list: one check box per stored view
  const list = dialogByTitle(page, 'Delete points of view');
  await expect(list).toBeVisible();
  await expectDialogChrome(list);
  await expectTexts(list, ['Points of view to delete:']);
  await expectFields(list, [['Front door', 0, 'unchecked', 'on']]);
  // OK with nothing ticked asks nothing and deletes nothing
  await closeDialog(list, 'OK');
  expect(await cameraNames()).toEqual(['Front door']);
  // ticked, OK asks; "Do not delete" keeps it
  const ticked = await open();
  await fieldByLabel(ticked, 'Front door').check();
  await ticked.locator('.dialog-ok-button').click();
  const question = page.locator('.dialog-container.visible').filter({ hasText: /Do you really want to delete the selected\s*points of view\?/ });
  await expect(question).toBeVisible();
  await expectDialogChrome(question, { ok: 'Delete', cancel: 'Do not delete' });
  await expect(question.locator('.title')).toHaveText('Delete points of view');
  await answerDialog(question, 'Do not delete');
  expect(await cameraNames()).toEqual(['Front door']);
  // "Delete" removes it, and the menu no longer offers to
  const again = await open();
  await fieldByLabel(again, 'Front door').check();
  await again.locator('.dialog-ok-button').click();
  const confirm = page.locator('.dialog-container.visible').filter({ hasText: /Do you really want to delete the selected\s*points of view\?/ });
  await expect(confirm).toBeVisible();
  await answerDialog(confirm, 'Delete');
  await expect.poll(cameraNames).toEqual([]);
  const after = await popupMenu(page, view3D.canvas(page));
  expect(after.map((entry) => ('label' in entry ? entry.label : '|'))).toEqual(['Aerial view', 'Virtual visit', 'Store point of view...', '|', 'Modify 3D view...']);
  await page.keyboard.press('Escape');
  await expect(page.locator('.popup-menu.visible')).toHaveCount(0);
  await markUnmodified(page);
});

test('delete level asks nothing', async () => {
  // the page deletes the level at once, as desktop Sweet Home 3D does (PlanController.deleteSelectedLevel has no question)
  await popupMenu(page, plan.canvas(page), await planPoint(page, 700, 700));
  await chooseMenuItem(page, 'Add level');
  const levels = (): Promise<number> => page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].getLevels().length);
  await expect.poll(levels).toBe(2);
  const before = 2;
  await popupMenu(page, plan.canvas(page), await planPoint(page, 700, 700));
  await chooseMenuItem(page, 'Delete selected level');
  await expect.poll(levels).toBe(before - 1);
  await expect(page.locator('.dialog-container.visible')).toHaveCount(0);
  expect(guards.dialogs).toEqual([]);
  await markUnmodified(page);
});

test('save confirmation Do not save', async () => {
  // the answer that does not cancel: the home is replaced by a new one, with no question after it
  await modifyHome();
  await toolbarButton(page, 'Create a new home').click();
  const dialog = await expectSaveQuestion();
  await answerDialog(dialog, 'Do not save');
  await expect.poll(homesState).toEqual({ homes: 1, marked: false, modified: false });
  expect(await page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].getWalls().length)).toBe(0);
});
