// The interface inventory, the dialogs that edit a selected item, first half (docs/UI-INVENTORY.md, "Dialogs: editing"; spec docs/superpowers/specs/2026-12-22-ui-inventory-design.md):
// for the wall, room and furniture dialogs, the title, every field (label, starting value) and the buttons; and a Cancel test and an OK test that change the same field. The tests
// share one page and run in order; each OK test undoes its edit. The compass, level, text, polyline and dimension dialogs are in ui-dialogs-edit-2.spec.ts.
import { test, expect, type Page } from '@playwright/test';
import type { Guards } from './support/guards';
import {
  buildSelectionHome, cancelThenOk, closeDialog, dialogByTitle, expectFields, expectNothingOpen, expectTexts, fieldByLabel, fieldValue, furnitureList, inputAfter, openUi, planPoint,
  plan, select, steppers, type Dialog,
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
  // a failed test leaves its dialog open: close it so that the failure is the test's own, not the next one's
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

/** Opens the room dialog: the room selected, a double-click on it in the plan. */
async function openRoom(): Promise<Dialog> {
  await select(page, 'room');
  await plan.canvas(page).dblclick({ position: await planPoint(page, 50, 250) });
  const dialog = dialogByTitle(page, 'Modify rooms');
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
const roomName = (): Promise<string> => page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].getRooms()[0].getName() ?? '');
const pieceName = (): Promise<string> => page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].getFurniture()[0].getName());

test('wall fields', async () => {
  const dialog = await openWall();
  await expectTexts(dialog, ['Start point', 'End point', 'Left side', 'Right side', 'Pattern and color of the top', 'Height', 'Modify baseboard...']);
  await expectFields(dialog, [
    ['X (cm):', 0, '0'], ['Y (cm):', 0, '0'], ['X (cm):', 1, '400'], ['Y (cm):', 1, '0'], ['Distance between end points (cm):', 0, '400'],
    ['Color:', 0, 'unchecked'], ['Texture:', 0, 'unchecked'], ['Matt', 0, 'checked'], ['Shiny', 0, 'unchecked'],
    ['Color:', 1, 'unchecked'], ['Texture:', 1, 'unchecked'], ['Matt', 1, 'checked'], ['Shiny', 1, 'unchecked'],
    ['Pattern in plan:', 0, 'button'], ['Default', 0, 'checked'], ['Color:', 2, 'unchecked'],
    ['Rectangular wall', 0, 'checked'], ['Height (cm):', 0, '250'], ['Sloping wall', 0, 'unchecked'], ['Height at start:', 0, '250'], ['Height at end:', 0, '250'],
    ['Thickness (cm):', 0, '10'], ['Arc extent (°):', 0, '0'],
  ]);
  // each side has its own "Modify baseboard..." button
  await expect(dialog.getByRole('button', { name: 'Modify baseboard...' })).toHaveCount(2);
  await expect(dialog.getByRole('button', { name: 'Modify baseboard...' }).first()).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Modify baseboard...' }).last()).toBeVisible();
  // a number field has its two step buttons
  await expect(steppers(fieldByLabel(dialog, 'Thickness (cm):'))).toHaveText(['+', '-']);
  await closeDialog(dialog, 'Cancel');
});

test('wall Cancel and OK', async () => {
  await cancelThenOk(page, openWall, 'Thickness (cm):', '25', wallThickness, 10, 25);
});

test('room fields', async () => {
  const dialog = await openRoom();
  await expectTexts(dialog, ['Name and area', 'Floor', 'Ceiling', 'Wall sides around room', 'Wall sides baseboard']);
  await expectFields(dialog, [
    ['Name:', 0, ''], ['Display area', 0, 'checked'],
    ['Display floor', 0, 'checked'], ['Color:', 0, 'unchecked'], ['Texture:', 0, 'unchecked'], ['Matt', 0, 'checked'], ['Shiny', 0, 'unchecked'],
    ['Display ceiling', 0, 'checked'], ['Color:', 1, 'unchecked'], ['Texture:', 1, 'unchecked'], ['Flat ceiling only', 0, 'checked'], ['Matt', 1, 'checked'], ['Shiny', 1, 'unchecked'],
    ['Recompute walls', 0, 'unchecked'], ['Color:', 2, 'unchecked'], ['Texture:', 2, 'unchecked'], ['Matt', 2, 'checked'], ['Shiny', 2, 'unchecked'],
    ['Add baseboard', 0, 'unchecked'], ['Wall side color/texture', 0, 'checked'], ['Color:', 3, 'unchecked'], ['Texture:', 3, 'unchecked'],
    ['Height (cm):', 0, '7'], ['Thickness (cm):', 0, '1'],
  ]);
  await closeDialog(dialog, 'Cancel');
});

test('room Cancel and OK', async () => {
  await cancelThenOk(page, openRoom, 'Name:', 'Salon', roomName, '', 'Salon');
});

test('furniture fields', async () => {
  const dialog = await openPiece();
  await expectTexts(dialog, ['Name', 'Location', 'Color and texture', 'Orientation', 'Size', 'Shininess', 'Vertical rotation around Z axis', 'Horizontal rotation around', 'Modify...']);
  await expectFields(dialog, [
    ['Name:', 0, 'Bed'], ['Display name in plan', 0, 'unchecked'], ['Description:', 0, ''],
    ['X (cm):', 0, '200'], ['Y (cm):', 0, '150'], ['Elevation (cm):', 0, '0'], ['Mirrored shape', 0, 'unchecked'], ['Part of base plan', 0, 'unchecked'],
    ['Unchanged', 0, 'checked'], ['Color:', 0, 'unchecked'], ['Texture:', 0, 'unchecked'], ['Materials:', 0, 'unchecked'],
    ['Angle (°):', 0, '0'], ['X axis (°):', 0, 'unchecked'], ["Y axis (°):", 0, "unchecked"],
    ['Width (cm):', 0, '144.6'], ['Depth (cm):', 0, '193.1'], ['Height (cm):', 0, '52.8'], ['Keep proportions', 0, 'unchecked'],
    ['Unchanged', 1, 'checked'], ['Matt', 0, 'unchecked'], ['Shiny', 0, 'unchecked'], ['Visible', 0, 'checked'],
  ]);
  expect(await fieldValue(inputAfter(fieldByLabel(dialog, 'X axis (°):')))).toBe('0');
  expect(await fieldValue(inputAfter(fieldByLabel(dialog, 'Y axis (°):')))).toBe('0');
  // the price fields exist but the page shows them only when the price column is on; "Modify openings..." only for a door or window
  await expect(fieldByLabel(dialog, 'Price:')).toBeHidden();
  await expect(fieldByLabel(dialog, 'Sales tax %:')).toBeHidden();
  await expect(dialog.getByRole('button', { name: 'Modify openings...' })).toBeHidden();
  await closeDialog(dialog, 'Cancel');
});

test('furniture Cancel and OK', async () => {
  await cancelThenOk(page, openPiece, 'Name:', 'Sofa', pieceName, 'Bed', 'Sofa');
});
