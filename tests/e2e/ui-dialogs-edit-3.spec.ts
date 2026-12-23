// The interface inventory, the dialogs that edit a selected item, third part (docs/UI-INVENTORY.md, "Dialogs: editing"; spec docs/superpowers/specs/2026-12-22-ui-inventory-design.md):
// for the dimension and level dialogs, the title, every field (label, starting value, enabled or not) and the dialog's buttons; and a Cancel test and an OK test that change the same
// field. The tests share one page and run in order; each OK test undoes its edit. The level tests run last (they add a level). The wall and room dialogs are in
// ui-dialogs-edit.spec.ts, the compass, text and polyline dialogs in ui-dialogs-edit-2.spec.ts, the furniture dialog, the close "x" and the baseboard dialogs in
// ui-dialogs-edit-4.spec.ts, the choice panels and the plan menu's Modify entries in ui-dialogs-edit-5.spec.ts, the model transformations dialog in ui-dialogs-edit-6.spec.ts. The observer camera dialog is in ui-dialogs-home-2.spec.ts.
import { test, expect, type Page } from '@playwright/test';
import type { Guards } from './support/guards';
import {
  addAnnotations, buildSelectionHome, cancelThenOk, chooseMenuItem, closeDialog, dialogByTitle, elevationIndexButtons, expectFields, expectNothingOpen, expectSteppers, expectTexts, fieldByLabel,
  expectShown, fieldValue, levelsTable, markUnmodified, openUi, optionsOf, plan, planEmptyPoint, planPoint, popupMenu, select, type Dialog,
} from './support/ui';

test.describe.configure({ mode: 'serial' });

let page: Page;
let guards: Guards;

test.beforeAll(async ({ browser, baseURL, locale, viewport }) => {
  const context = await browser.newContext({ baseURL, locale, viewport });
  page = await context.newPage();
  guards = await openUi(page);
  await buildSelectionHome(page);
  await addAnnotations(page);
});

test.afterAll(async () => {
  await page.context().close();
});

test.afterEach(async ({}, testInfo) => {
  // a failed test leaves its dialog open (and the serial run skips the rest): close it so that expectNothingOpen adds no second error to the failure
  if (testInfo.status !== testInfo.expectedStatus) await page.keyboard.press('Escape');
  await expectNothingOpen(page);
  await guards.expectClean();
});

/** Opens the dimension dialog: nothing selected, a double-click on the dimension line drawn at (200, 450). */
async function openDimension(): Promise<Dialog> {
  await select(page, 'nothing');
  await plan.canvas(page).dblclick({ position: await planPoint(page, 200, 450) });
  const dialog = dialogByTitle(page, 'Modify dimensions');
  await expect(dialog).toBeVisible();
  return dialog;
}

/** Setup through the page's menu: the home gets a second level, which is selected (once). */
async function ensureLevel(): Promise<void> {
  const levels = (): Promise<number> => page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].getLevels().length);
  if ((await levels()) === 0) {
    await select(page, 'nothing');
    await popupMenu(page, plan.canvas(page), await planEmptyPoint(page));
    await chooseMenuItem(page, 'Add level');
    await expect.poll(levels).toBe(2);
  }
  await markUnmodified(page);
}

/** Opens the level dialog: the plan's menu entry "Modify selected level...". */
async function openLevel(): Promise<Dialog> {
  await ensureLevel();
  await popupMenu(page, plan.canvas(page), await planEmptyPoint(page));
  await chooseMenuItem(page, 'Modify selected level...');
  const dialog = dialogByTitle(page, 'Modify level');
  await expect(dialog).toBeVisible();
  return dialog;
}

const levelName = (): Promise<string> => page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].getSelectedLevel().getName());
const dimensionOffset = (): Promise<number> => page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].getDimensionLines()[0].getOffset());

test('dimension fields', async () => {
  const dialog = await openDimension();
  await expectTexts(dialog, ['Start point', 'End point', 'Style', '3D rendering']);
  await expectFields(dialog, [
    ['X (cm):', 0, '0', 'on'], ['Y (cm):', 0, '400', 'on'], ['Elevation (cm):', 0, '0', 'off'], ['X (cm):', 1, '400', 'on'], ['Y (cm):', 1, '400', 'on'], ['Distance between end points (cm):', 0, '400', 'on'],
    ['Extension lines (cm):', 0, '50', 'on'], ['Plan dimension', 0, 'checked', 'on'], ['Elevation dimension', 0, 'unchecked', 'on'], ['Font size (cm):', 0, '18', 'on'], ['Color:', 0, 'button', 'on'],
    ['Visible in 3D view', 0, 'unchecked', 'on'], ['Horizontal', 0, 'checked', 'off'], ['Vertical', 0, 'unchecked', 'off'],
  ]);
  await closeDialog(dialog, 'Cancel');
});

test('dimension Cancel and OK', async () => {
  await cancelThenOk(page, openDimension, 'Extension lines (cm):', '80', dimensionOffset, 50, 80);
});

test('level selector is hidden without levels', async () => {
  // a home with no level (or one) has nothing to choose: the page does not show the drop-down list over the plan
  await expect(plan.levelSelector(page)).toBeHidden();
});

test('level fields', async () => {
  const dialog = await openLevel();
  await expectFields(dialog, [
    ['Viewable', 0, 'checked', 'on'], ['Name:', 0, 'Level 1', 'on'], ['Elevation (cm):', 0, '262', 'on'], ['Floor thickness (cm):', 0, '12', 'on'], ['Height (cm):', 0, '250', 'on'],
  ]);
  await expectTexts(dialog, ['Levels summary (the edited level is selected):']);
  const table = levelsTable(dialog);
  await expect(table.headers).toHaveText(['Name', 'Elevation', 'Floor thickness', 'Height']);
  await expect(table.rows).toHaveCount(2);
  await expect(table.cells(0)).toHaveText(['Level 1', '262', '12', '250']);
  await expect(table.cells(1)).toHaveText(['Level 0', '0', '', '250']);
  const { increase, decrease } = elevationIndexButtons(dialog);
  await expectShown(increase, 'the move-up button');
  await expectShown(decrease, 'the move-down button');
  // they move the level among levels at the same elevation: there is none here
  await expect(increase).toBeDisabled();
  await expect(decrease).toBeDisabled();
  await expectSteppers(fieldByLabel(dialog, 'Elevation (cm):'));
  expect(await fieldValue(fieldByLabel(dialog, 'Name:'))).toBe('Level 1');
  await closeDialog(dialog, 'Cancel');
});

test('level Cancel and OK', async () => {
  await cancelThenOk(page, openLevel, 'Name:', 'Upper', levelName, 'Level 1', 'Upper');
});

test('level selector', async () => {
  await ensureLevel();
  const selector = plan.levelSelector(page);
  await expectShown(selector, 'the level selector');
  await expect(selector).toBeEnabled();
  await expect(optionsOf(selector)).toHaveText(['Level 0', 'Level 1']);
  expect(await fieldValue(selector)).toBe('Level 1');
  // choosing "Level 0" selects that level of the home; choosing "Level 1" puts it back
  await selector.selectOption({ label: 'Level 0' });
  await expect.poll(levelName).toBe('Level 0');
  expect(await fieldValue(selector)).toBe('Level 0');
  await selector.selectOption({ label: 'Level 1' });
  await expect.poll(levelName).toBe('Level 1');
  expect(await fieldValue(selector)).toBe('Level 1');
  await markUnmodified(page);
});
