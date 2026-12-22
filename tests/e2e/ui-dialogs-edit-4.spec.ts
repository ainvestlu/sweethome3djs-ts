// The interface inventory, the dialogs that edit a selected item, part 4 of 5 (docs/UI-INVENTORY.md, "Dialogs: editing"; spec docs/superpowers/specs/2026-12-22-ui-inventory-design.md):
// the furniture dialog (fields, Cancel and OK), the dialog's close "x" (a changed field is dropped), and the two baseboard dialogs the wall dialog opens (fields, and a Cancel that
// leaves the wall without a baseboard). The tests share one page and run in order.
import { test, expect, type Page } from '@playwright/test';
import type { Guards } from './support/guards';
import {
  baseboardButtons, buildSelectionHome, cancelThenOk, closeDialog, closeWithX, dialogByTitle, expectFields, expectNothingOpen, expectSlotButtons, expectSteppers, expectTexts, fieldByLabel, fieldValue,
  furnitureList, homeModified, inputAfter, markUnmodified, openUi, planPoint, plan, select, type Dialog,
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
  // a failed test leaves its dialog open (and the serial run skips the rest): close it so that expectNothingOpen adds no second error to the failure
  if (testInfo.status !== testInfo.expectedStatus) await page.keyboard.press('Escape');
  await expectNothingOpen(page);
  await guards.expectClean();
});

/** Opens the wall dialog: the wall selected, a double-click on it in the plan. */
async function openWall(): Promise<Dialog> {
  await select(page, 'wall');
  await plan.canvas(page).dblclick({ position: await planPoint(page, 100, 0) });
  const dialog = dialogByTitle(page, 'Modify walls');
  await expect(dialog).toBeVisible();
  return dialog;
}

/** Opens the furniture dialog: the piece selected, a double-click on its row in the furniture list. */
async function openPiece(): Promise<Dialog> {
  await select(page, 'piece');
  await furnitureList.row(page, 'Bed').dblclick();
  const dialog = dialogByTitle(page, 'Modify furniture');
  await expect(dialog).toBeVisible();
  return dialog;
}

const wallThickness = (): Promise<number> => page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].getWalls()[0].getThickness());
const pieceName = (): Promise<string> => page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].getFurniture()[0].getName());
/** Whether the wall has a baseboard on its left side and on its right side. */
const wallBaseboards = (): Promise<string> => page.evaluate(() => {
  const wall = Reflect.get(window, 'application').getHomes()[0].getWalls()[0];
  return `${wall.getLeftSideBaseboard() !== null} ${wall.getRightSideBaseboard() !== null}`;
});

test('furniture fields', async () => {
  const dialog = await openPiece();
  await expectTexts(dialog, ['Name', 'Location', 'Color and texture', 'Orientation', 'Size', 'Shininess', 'Vertical rotation around Z axis', 'Horizontal rotation around', 'Modify...']);
  await expectFields(dialog, [
    ['Name:', 0, 'Bed', 'on'], ['Display name in plan', 0, 'unchecked', 'on'], ['Description:', 0, '', 'on'],
    ['X (cm):', 0, '200', 'on'], ['Y (cm):', 0, '150', 'on'], ['Elevation (cm):', 0, '0', 'on'], ['Mirrored shape', 0, 'unchecked', 'on'], ['Part of base plan', 0, 'unchecked', 'on'],
    ['Unchanged', 0, 'checked', 'on'], ['Color:', 0, 'unchecked', 'on'], ['Texture:', 0, 'unchecked', 'on'], ['Materials:', 0, 'unchecked', 'on'],
    ['Angle (°):', 0, '0', 'on'], ['X axis (°):', 0, 'unchecked', 'on'], ["Y axis (°):", 0, "unchecked", 'on'],
    ['Width (cm):', 0, '144.6', 'on'], ['Depth (cm):', 0, '193.1', 'on'], ['Height (cm):', 0, '52.8', 'on'], ['Keep proportions', 0, 'unchecked', 'on'],
    ['Unchanged', 1, 'checked', 'on'], ['Matt', 0, 'unchecked', 'on'], ['Shiny', 0, 'unchecked', 'on'], ['Visible', 0, 'checked', 'on'],
  ]);
  expect(await fieldValue(inputAfter(fieldByLabel(dialog, 'X axis (°):')))).toBe('0');
  expect(await fieldValue(inputAfter(fieldByLabel(dialog, 'Y axis (°):')))).toBe('0');
  // the price fields exist but the page shows them only when the price column is on; "Modify openings..." only for a door or window
  await expect(fieldByLabel(dialog, 'Price:')).toBeHidden();
  await expect(fieldByLabel(dialog, 'Sales tax %:')).toBeHidden();
  await expect(dialog.getByRole('button', { name: 'Modify openings...' })).toBeHidden();
  // the colour, texture and materials buttons (the materials one reads "Modify...")
  await expectSlotButtons(dialog, [['color-button', 'on'], ['texture-component', 'on'], ['material-component', 'on']]);
  await closeDialog(dialog, 'Cancel');
});

test('furniture Cancel and OK', async () => {
  await cancelThenOk(page, openPiece, 'Name:', 'Sofa', pieceName, 'Bed', 'Sofa');
});

test('wall close button', async () => {
  await markUnmodified(page);
  const dialog = await openWall();
  await fieldByLabel(dialog, 'Thickness (cm):').fill('25');
  await closeWithX(dialog);
  expect(await wallThickness()).toBe(10);
  expect(await homeModified(page)).toBe(false);
});

test('wall baseboard dialogs', async () => {
  await markUnmodified(page);
  const dialog = await openWall();
  const buttons = baseboardButtons(dialog);
  const baseboardFields = [
    ['Add baseboard', 0, 'unchecked', 'on'], ['Wall side color/texture', 0, 'checked', 'off'], ['Color:', 0, 'unchecked', 'off'], ['Texture:', 0, 'unchecked', 'off'],
    ['Height (cm):', 0, '7', 'off'], ['Thickness (cm):', 0, '1', 'off'],
  ] as const;
  for (const side of ['left', 'right'] as const) {
    await buttons[side].click();
    const baseboard = dialogByTitle(page, `Modify ${side} baseboard`);
    await expect(baseboard).toBeVisible();
    await expectFields(baseboard, baseboardFields);
    await expectSlotButtons(baseboard, [['baseboard-color-button', 'off'], ['baseboard-texture-component', 'off']]);
    await expectSteppers(fieldByLabel(baseboard, 'Height (cm):'), false);
    // ticking "Add baseboard" enables the rest; Cancel drops it
    await fieldByLabel(baseboard, 'Add baseboard').check();
    await expect(fieldByLabel(baseboard, 'Height (cm):')).toBeEnabled();
    await closeDialog(baseboard, 'Cancel');
  }
  // the wall dialog is still open; its OK now applies nothing that the cancelled dialogs had set
  await closeDialog(dialog, 'OK');
  expect(await wallBaseboards()).toBe('false false');
  await markUnmodified(page);
});
