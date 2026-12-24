// A name that holds markup is text wherever the page shows it (the page-code wave, plan 6, Task 3, ruling P6-C; defects 857 to 859): a level's name in the level selector over the plan
// and in the level dialog's table, a stored point of view's name in the dialog that deletes them, and the home's name in the question that asks whether to save it. Before, the page built
// those places from HTML text, so the name `<img src=x onerror=window.__pwned=1>` was parsed (the selector's option lost it, the table and the dialogs made an element of it).
// The last test is defect 860's: Enter in the label dialog's text area (not a name, but the same dialog code). The tests share one page and run in order.
import { test, expect, type Page } from '@playwright/test';
import type { Guards } from './support/guards';
import {
  answerDialog, chooseMenuItem, closeDialog, dialogBody, dialogByTitle, expectNothingOpen, fieldByLabel, fieldValue, levelsTable, openByDoubleClick, markUnmodified, openUi, optionsOf, plan, planEmptyPoint, popupMenu,
  select, toolbarButton, view3D, watchNativeDialogs, type Dialog,
} from './support/ui';

test.describe.configure({ mode: 'serial' });

const HOSTILE = '<img src=x onerror=window.__pwned=1>';

let page: Page;
let guards: Guards;
let expectNative: ReturnType<typeof watchNativeDialogs>;

test.beforeAll(async ({ browser, baseURL, locale, viewport }) => {
  const context = await browser.newContext({ baseURL, locale, viewport });
  page = await context.newPage();
  guards = await openUi(page);
  expectNative = watchNativeDialogs(page, guards);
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

/** Nothing of the name ran: the handler did not set the flag, and the page holds no element the name could have made. */
async function expectNoMarkup(dialog?: Dialog): Promise<void> {
  expect(await page.evaluate(() => Reflect.get(window, '__pwned'))).toBeUndefined();
  await expect(page.locator('img[src="x"]')).toHaveCount(0);
  if (dialog !== undefined) await expect(dialog.locator('img')).toHaveCount(0);
}

async function openLevel(): Promise<Dialog> {
  await select(page, 'nothing');
  await popupMenu(page, plan.canvas(page), await planEmptyPoint(page));
  await chooseMenuItem(page, 'Modify selected level...');
  const dialog = dialogByTitle(page, 'Modify level');
  await expect(dialog).toBeVisible();
  return dialog;
}

test('a hostile level name is text', async () => {
  // the home gets a second level, then the selected one is renamed in the level dialog
  await select(page, 'nothing');
  await popupMenu(page, plan.canvas(page), await planEmptyPoint(page));
  await chooseMenuItem(page, 'Add level');
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].getLevels().length)).toBe(2);
  const renamer = await openLevel();
  await fieldByLabel(renamer, 'Name:').fill(HOSTILE);
  await closeDialog(renamer, 'OK');
  // the selector over the plan lists the name as it is
  await expect(optionsOf(plan.levelSelector(page))).toHaveText(['Level 0', HOSTILE]);
  await expectNoMarkup();
  // and so does the level dialog's table
  const dialog = await openLevel();
  await expect(levelsTable(dialog).cells(0).first()).toHaveText(HOSTILE);
  expect(await fieldByLabel(dialog, 'Name:').inputValue()).toBe(HOSTILE);
  await expectNoMarkup(dialog);
  await closeDialog(dialog, 'Cancel');
  await markUnmodified(page);
});

test('a hostile point of view name is text in the dialog that deletes it', async () => {
  await popupMenu(page, view3D.canvas(page));
  await expectNative('accept', () => chooseMenuItem(page, 'Store point of view...'), HOSTILE);
  await popupMenu(page, view3D.canvas(page));
  await chooseMenuItem(page, 'Delete points of view...');
  const dialog = dialogByTitle(page, 'Delete points of view');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('label')).toHaveText([HOSTILE]);
  await expectNoMarkup(dialog);
  await closeDialog(dialog, 'Cancel');
  await markUnmodified(page);
});

test('a hostile home name is text in the question that asks to save it', async () => {
  await page.evaluate((name) => {
    const home = Reflect.get(window, 'application').getHomes()[0];
    home.setName(name);
    home.setModified(true);
  }, HOSTILE);
  await toolbarButton(page, 'Create a new home').click();
  const dialog = dialogByTitle(page, 'Close');
  await expect(dialog).toBeVisible();
  await expect(dialogBody(dialog)).toContainText(`Do you want to save home "${HOSTILE}" ?`);
  await expectNoMarkup(dialog);
  await answerDialog(dialog, 'Cancel');
  await markUnmodified(page);
});

test('Enter in the label dialog\'s text area makes a new line and leaves the dialog open (defect 860)', async () => {
  // Swing's JTextArea keeps Enter for a new line (LabelPanel.java:109); the base clicked the default button whatever the target
  await page.evaluate(() => {
    const home = Reflect.get(window, 'application').getHomes()[0];
    home.addLabel(new (Reflect.get(window, 'Label'))('Kitchen', 100, -100));
  });
  const dialog = await openByDoubleClick(page, 'Modify text', 100, -100);
  const area = fieldByLabel(dialog, 'Text:');
  await area.click();
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  await page.keyboard.type('Pantry');
  await expect(dialog).toBeVisible();
  expect(await fieldValue(area)).toBe('Kitchen\nPantry');
  await closeDialog(dialog, 'Cancel');
  await markUnmodified(page);
});
