// The interface inventory, the dialogs that edit a selected item, part 1 of 5 (docs/UI-INVENTORY.md, "Dialogs: editing"; spec docs/superpowers/specs/2026-12-22-ui-inventory-design.md):
// for the wall and room dialogs, the title, every field (label, starting value, enabled or not), the colour and texture buttons and the dialog's buttons; and a Cancel test
// and an OK test that change the same field. The tests share one page and run in order; each OK test undoes its edit. The compass, text and polyline dialogs are in
// ui-dialogs-edit-2.spec.ts, the dimension and level dialogs in ui-dialogs-edit-3.spec.ts, the furniture dialog, the close "x" and the baseboard dialogs in ui-dialogs-edit-4.spec.ts, the
// choice panels and the plan menu's Modify entries in ui-dialogs-edit-5.spec.ts.
import { test, expect, type Page } from '@playwright/test';
import type { Guards } from './support/guards';
import {
  baseboardButtons, buildSelectionHome, cancelThenOk, closeDialog, dialogByTitle, expectFields, expectNothingOpen, expectShown, expectSlotButtons, expectSteppers, expectTexts, fieldByLabel, openUi, planPoint, plan, select,
  type Dialog,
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

/** Opens the room dialog: the room selected, a double-click on it in the plan. */
async function openRoom(): Promise<Dialog> {
  await select(page, 'room');
  await plan.canvas(page).dblclick({ position: await planPoint(page, 50, 250) });
  const dialog = dialogByTitle(page, 'Modify rooms');
  await expect(dialog).toBeVisible();
  return dialog;
}

const wallThickness = (): Promise<number> => page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].getWalls()[0].getThickness());
const roomName = (): Promise<string> => page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].getRooms()[0].getName() ?? '');

test('wall fields', async () => {
  const dialog = await openWall();
  await expectTexts(dialog, ['Start point', 'End point', 'Left side', 'Right side', 'Pattern and color of the top', 'Height', 'Modify baseboard...']);
  await expectFields(dialog, [
    ['X (cm):', 0, '0', 'on'], ['Y (cm):', 0, '0', 'on'], ['X (cm):', 1, '400', 'on'], ['Y (cm):', 1, '0', 'on'], ['Distance between end points (cm):', 0, '400', 'on'],
    ['Color:', 0, 'unchecked', 'on'], ['Texture:', 0, 'unchecked', 'on'], ['Matt', 0, 'checked', 'on'], ['Shiny', 0, 'unchecked', 'on'],
    ['Color:', 1, 'unchecked', 'on'], ['Texture:', 1, 'unchecked', 'on'], ['Matt', 1, 'checked', 'on'], ['Shiny', 1, 'unchecked', 'on'],
    ['Pattern in plan:', 0, 'button', 'on'], ['Default', 0, 'checked', 'on'], ['Color:', 2, 'unchecked', 'on'],
    ['Rectangular wall', 0, 'checked', 'on'], ['Height (cm):', 0, '250', 'on'], ['Sloping wall', 0, 'unchecked', 'on'], ['Height at start:', 0, '250', 'on'], ['Height at end:', 0, '250', 'on'],
    ['Thickness (cm):', 0, '10', 'on'], ['Arc extent (°):', 0, '0', 'on'],
  ]);
  // each side has its own "Modify baseboard..." button
  await expectShown(baseboardButtons(dialog).left, 'the left baseboard button');
  await expectShown(baseboardButtons(dialog).right, 'the right baseboard button');
  // a number field has its two step buttons
  await expectSteppers(fieldByLabel(dialog, 'Thickness (cm):'));
  // the colour and texture buttons beside the radio buttons
  await expectSlotButtons(dialog, [
    ['left-side-color-button', 'on'], ['left-side-texture-component', 'on'], ['right-side-color-button', 'on'], ['right-side-texture-component', 'on'], ['top-color-button', 'on'],
  ]);
  await closeDialog(dialog, 'Cancel');
});

test('wall Cancel and OK', async () => {
  await cancelThenOk(page, openWall, 'Thickness (cm):', '25', wallThickness, 10, 25);
});

test('room fields', async () => {
  const dialog = await openRoom();
  await expectTexts(dialog, ['Name and area', 'Floor', 'Ceiling', 'Wall sides around room', 'Wall sides baseboard']);
  await expectFields(dialog, [
    ['Name:', 0, '', 'on'], ['Display area', 0, 'checked', 'on'],
    ['Display floor', 0, 'checked', 'on'], ['Color:', 0, 'unchecked', 'on'], ['Texture:', 0, 'unchecked', 'on'], ['Matt', 0, 'checked', 'on'], ['Shiny', 0, 'unchecked', 'on'],
    ['Display ceiling', 0, 'checked', 'on'], ['Color:', 1, 'unchecked', 'on'], ['Texture:', 1, 'unchecked', 'on'], ['Flat ceiling only', 0, 'checked', 'on'], ['Matt', 1, 'checked', 'on'], ['Shiny', 1, 'unchecked', 'on'],
    ['Recompute walls', 0, 'unchecked', 'off'], ['Color:', 2, 'unchecked', 'on'], ['Texture:', 2, 'unchecked', 'on'], ['Matt', 2, 'checked', 'on'], ['Shiny', 2, 'unchecked', 'on'],
    ['Add baseboard', 0, 'unchecked', 'on'], ['Wall side color/texture', 0, 'checked', 'off'], ['Color:', 3, 'unchecked', 'off'], ['Texture:', 3, 'unchecked', 'off'],
    ['Height (cm):', 0, '7', 'off'], ['Thickness (cm):', 0, '1', 'off'],
  ]);
  await expectSlotButtons(dialog, [
    ['floor-color-button', 'on'], ['floor-texture-component', 'on'], ['ceiling-color-button', 'on'], ['ceiling-texture-component', 'on'],
    ['wall-sides-color-button', 'on'], ['wall-sides-texture-component', 'on'], ['baseboard-color-button', 'off'], ['baseboard-texture-component', 'off'],
  ]);
  // the baseboard height is off until "Add baseboard" is ticked: its step buttons are disabled with it
  await expectSteppers(fieldByLabel(dialog, 'Height (cm):'), false);
  // ticking "Add baseboard" enables the height and its step buttons; Cancel drops the change
  await fieldByLabel(dialog, 'Add baseboard').check();
  await expect(fieldByLabel(dialog, 'Height (cm):')).toBeEnabled();
  await expectSteppers(fieldByLabel(dialog, 'Height (cm):'), true);
  await closeDialog(dialog, 'Cancel');
});

test('room Cancel and OK', async () => {
  await cancelThenOk(page, openRoom, 'Name:', 'Salon', roomName, '', 'Salon');
});
