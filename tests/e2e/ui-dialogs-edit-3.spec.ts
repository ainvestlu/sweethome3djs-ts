// The interface inventory, the dialogs that edit a selected item, third part (docs/UI-INVENTORY.md, "Dialogs: editing"; spec docs/superpowers/specs/2026-12-22-ui-inventory-design.md):
// for the dimension and level dialogs, the title, every field (label, starting value) and the buttons; and a Cancel test and an OK test that change the same field. The tests share
// one page and run in order; each OK test undoes its edit. The level tests run last (they add a level). The wall, room and furniture dialogs are in ui-dialogs-edit.spec.ts, the
// compass, text and polyline dialogs in ui-dialogs-edit-2.spec.ts. The observer camera dialog is not here (the 3D view's, Task 4).
import { test, expect, type Page } from '@playwright/test';
import type { Guards } from './support/guards';
import {
  addAnnotations, buildSelectionHome, cancelThenOk, chooseMenuItem, closeDialog, dialogByTitle, elevationIndexButtons, expectFields, expectNothingOpen, expectTexts, fieldByLabel,
  fieldValue, levelsTable, markUnmodified, openUi, plan, planEmptyPoint, planPoint, popupMenu, select, steppers, type Dialog,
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
  // a failed test leaves its dialog open: close it so that the failure is the test's own, not the next one's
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
    ['X (cm):', 0, '0'], ['Y (cm):', 0, '400'], ['Elevation (cm):', 0, '0'], ['X (cm):', 1, '400'], ['Y (cm):', 1, '400'], ['Distance between end points (cm):', 0, '400'],
    ['Extension lines (cm):', 0, '50'], ['Plan dimension', 0, 'checked'], ['Elevation dimension', 0, 'unchecked'], ['Font size (cm):', 0, '18'], ['Color:', 0, 'button'],
    ['Visible in 3D view', 0, 'unchecked'], ['Horizontal', 0, 'checked'], ['Vertical', 0, 'unchecked'],
  ]);
  await closeDialog(dialog, 'Cancel');
});

test('dimension Cancel and OK', async () => {
  await cancelThenOk(page, openDimension, 'Extension lines (cm):', '80', dimensionOffset, 50, 80);
});

test('level fields', async () => {
  const dialog = await openLevel();
  await expectFields(dialog, [
    ['Viewable', 0, 'checked'], ['Name:', 0, 'Level 1'], ['Elevation (cm):', 0, '262'], ['Floor thickness (cm):', 0, '12'], ['Height (cm):', 0, '250'],
  ]);
  await expectTexts(dialog, ['Levels summary (the edited level is selected):']);
  const table = levelsTable(dialog);
  await expect(table.headers).toHaveText(['Name', 'Elevation', 'Floor thickness', 'Height']);
  await expect(table.rows).toHaveCount(2);
  await expect(table.rows.nth(0).locator('td')).toHaveText(['Level 1', '262', '12', '250']);
  await expect(table.rows.nth(1).locator('td')).toHaveText(['Level 0', '0', '', '250']);
  const { increase, decrease } = elevationIndexButtons(dialog);
  await expect(increase).toBeVisible();
  await expect(decrease).toBeVisible();
  await expect(steppers(fieldByLabel(dialog, 'Elevation (cm):'))).toHaveText(['+', '-']);
  expect(await fieldValue(fieldByLabel(dialog, 'Name:'))).toBe('Level 1');
  await closeDialog(dialog, 'Cancel');
});

test('level Cancel and OK', async () => {
  await cancelThenOk(page, openLevel, 'Name:', 'Upper', levelName, 'Level 1', 'Upper');
});
