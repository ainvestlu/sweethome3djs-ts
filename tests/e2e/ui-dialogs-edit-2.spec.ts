// The interface inventory, the dialogs that edit a selected item, second part (docs/UI-INVENTORY.md, "Dialogs: editing"; spec docs/superpowers/specs/2026-12-22-ui-inventory-design.md):
// for the compass, text (label) and polyline dialogs, the title, every field (label, starting value, enabled or not) and the dialog's buttons; and a Cancel test and an OK test that
// change the same field. The tests share one page and run in order; each OK test undoes its edit. The wall and room dialogs are in ui-dialogs-edit.spec.ts, the dimension
// and level dialogs in ui-dialogs-edit-3.spec.ts, the furniture dialog, the close "x" and the baseboard dialogs in ui-dialogs-edit-4.spec.ts, the choice panels and the plan
// menu's Modify entries in ui-dialogs-edit-5.spec.ts, the model transformations dialog in ui-dialogs-edit-6.spec.ts. The observer camera dialog is in ui-dialogs-home-2.spec.ts.
import { test, expect, type Page } from '@playwright/test';
import type { Guards } from './support/guards';
import {
  addAnnotations, buildSelectionHome, cancelThenOk, chooseMenuItem, closeDialog, compassPreview, dialogByTitle, expectFields, expectNothingOpen, expectSteppers, expectTexts, fieldByLabel, fieldValue, openByDoubleClick, openUi,
  plan, planEmptyPoint, popupMenu, select, type Dialog,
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

/** Opens the compass dialog: nothing selected, right-click on empty plan space, "Modify compass...". */
async function openCompass(): Promise<Dialog> {
  await select(page, 'nothing');
  await popupMenu(page, plan.canvas(page), await planEmptyPoint(page));
  await chooseMenuItem(page, 'Modify compass...');
  const dialog = dialogByTitle(page, 'Modify compass');
  await expect(dialog).toBeVisible();
  return dialog;
}

const openLabel = (): Promise<Dialog> => openByDoubleClick(page, 'Modify text', 100, -100);
const openPolyline = (): Promise<Dialog> => openByDoubleClick(page, 'Modify polylines', 275, -100);
const northDegrees = (): Promise<number> => page.evaluate(() => Math.round(Reflect.get(window, 'application').getHomes()[0].getCompass().getNorthDirection() * 180 / Math.PI));
const labelText = (): Promise<string> => page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].getLabels()[0].getText());
const polylineThickness = (): Promise<number> => page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].getPolylines()[0].getThickness());

test('compass fields', async () => {
  const dialog = await openCompass();
  await expectTexts(dialog, ['Compass rose', 'Geographic location']);
  await expectFields(dialog, [
    ['X (cm):', 0, '-100', 'on'], ['Y (cm):', 0, '50', 'on'], ['Diameter (cm):', 0, '100', 'on'], ['Visible in plan', 0, 'checked', 'on'],
    ['Latitude (°):', 0, '0.000', 'on'], ['North direction (°):', 0, '0', 'on'], ['Longitude (°):', 0, '0.000', 'on'], ['Time zone:', 0, 'UTC', 'on'],
  ]);
  await expect(compassPreview(dialog)).toBeVisible();
  await expectSteppers(fieldByLabel(dialog, 'Diameter (cm):'));
  await closeDialog(dialog, 'Cancel');
});

test('compass Cancel and OK', async () => {
  await cancelThenOk(page, openCompass, 'North direction (°):', '90', northDegrees, 0, 90);
});

test('text fields', async () => {
  const dialog = await openLabel();
  await expectTexts(dialog, ['Text and style', '3D rendering']);
  await expectFields(dialog, [
    ['Text:', 0, 'Kitchen', 'on'], ['Left', 0, 'unchecked', 'on'], ['Center', 0, 'checked', 'on'], ['Right', 0, 'unchecked', 'on'], ['Font:', 0, 'System default', 'on'], ['Size (cm):', 0, '18', 'on'],
    ['Color:', 0, 'button', 'on'], ['Visible in 3D view', 0, 'unchecked', 'on'], ['Horizontal', 0, 'unchecked', 'off'], ['Vertical', 0, 'unchecked', 'off'], ['Elevation (cm):', 0, '0', 'off'],
  ]);
  await closeDialog(dialog, 'Cancel');
});

test('text Cancel and OK', async () => {
  await cancelThenOk(page, openLabel, 'Text:', 'Pantry', labelText, 'Kitchen', 'Pantry');
});

test('Enter in the text area makes a new line and leaves the dialog open (defect 860)', async () => {
  // Swing's JTextArea keeps Enter for a new line (LabelPanel.java:109); the dialog's other fields still apply on Enter, so only the area is special
  const dialog = await openLabel();
  const area = fieldByLabel(dialog, 'Text:');
  await area.click();
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  await page.keyboard.type('Pantry');
  await expect(dialog).toBeVisible();
  expect(await fieldValue(area)).toBe('Kitchen\nPantry');
  expect(await labelText()).toBe('Kitchen');
  await closeDialog(dialog, 'Cancel');
});

test('polyline fields', async () => {
  const dialog = await openPolyline();
  await expectFields(dialog, [
    ['Thickness (cm):', 0, '1', 'on'], ['Arrows:', 0, 'button', 'on'], ['Join style:', 0, 'button', 'off'], ['Dash style:', 0, 'button', 'on'], ['Dash offset (%):', 0, '0', 'off'], ['Color:', 0, 'button', 'on'],
    ['Visible in 3D view', 0, 'unchecked', 'on'],
  ]);
  await closeDialog(dialog, 'Cancel');
});

test('polyline Cancel and OK', async () => {
  await cancelThenOk(page, openPolyline, 'Thickness (cm):', '4', polylineThickness, 1, 4);
});

