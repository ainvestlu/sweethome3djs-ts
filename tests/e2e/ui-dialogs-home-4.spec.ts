// The interface inventory, the confirmations, part 4 of 6 (docs/UI-INVENTORY.md, "Confirmations"; spec docs/superpowers/specs/2026-12-22-ui-inventory-design.md): the name asked for a point of
// view, the points of view to delete and their question (the cancelling answers and the two answers of the second question), and deleting a level (which asks nothing). The tests share
// one page and run in order. The save question is in ui-dialogs-home-6.spec.ts, the file dialogs in ui-dialogs-home-5.spec.ts.
import { test, expect, type Page } from '@playwright/test';
import type { Guards } from './support/guards';
import {
  answerDialog, buildSelectionHome, chooseMenuItem, closeDialog, closeWithX, dialogByText, dialogByTitle, dialogTitle, expectDialogChrome, expectFields, expectNothingOpen, expectTexts, fieldByLabel, homeModified, markUnmodified, okButton, openUi, plan, planPoint, popupMenu, popupSubMenu, view3D, watchNativeDialogs, type Dialog,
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

const cameraNames = (): Promise<string[]> => page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].getStoredCameras().map((camera: { getName(): string }) => camera.getName()));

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
  // ticked, Cancel and the close "x" delete nothing and ask nothing: the view is still stored and its box starts unticked again
  for (const how of ['Cancel', 'x'] as const) {
    const cancelled = await open();
    await fieldByLabel(cancelled, 'Front door').check();
    if (how === 'Cancel') await closeDialog(cancelled, 'Cancel');
    else await closeWithX(cancelled);
    expect(await cameraNames(), how).toEqual(['Front door']);
  }
  const reopened = await open();
  await expectFields(reopened, [['Front door', 0, 'unchecked', 'on']]);
  await closeDialog(reopened, 'Cancel');
  // ticked, OK asks; "Do not delete" keeps it
  const ticked = await open();
  await fieldByLabel(ticked, 'Front door').check();
  await okButton(ticked).click();
  const question = dialogByText(page, /Do you really want to delete the selected\s*points of view\?/);
  await expect(question).toBeVisible();
  await expectDialogChrome(question, { ok: 'Delete', cancel: 'Do not delete' });
  await expect(dialogTitle(question)).toHaveText('Delete points of view');
  await answerDialog(question, 'Do not delete');
  expect(await cameraNames()).toEqual(['Front door']);
  // "Delete" removes it, and the menu no longer offers to
  const again = await open();
  await fieldByLabel(again, 'Front door').check();
  await okButton(again).click();
  const confirm = dialogByText(page, /Do you really want to delete the selected\s*points of view\?/);
  await expect(confirm).toBeVisible();
  await answerDialog(confirm, 'Delete');
  await expect.poll(cameraNames).toEqual([]);
  const after = await popupMenu(page, view3D.canvas(page));
  expect(after.map((entry) => ('label' in entry ? entry.label : '|'))).toEqual(['Aerial view', 'Virtual visit', 'Store point of view...', '|', 'Modify 3D view...']);
  await page.keyboard.press('Escape');
  await expectNothingOpen(page);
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
  await expectNothingOpen(page);
  expect(guards.dialogs).toEqual([]);
  await markUnmodified(page);
});
