// The interface inventory, the dialogs about the home and the program, part 1 of 6 (docs/UI-INVENTORY.md, "Dialogs: home and program"; spec docs/superpowers/specs/2026-12-22-ui-inventory-design.md):
// Preferences and the 3D view's attributes ("Modify 3D view"): the title, every field (label, starting value, enabled or not), the buttons, and a Cancel test and an OK test that change the
// same field (the new walls' thickness read back from the preferences, the walls' transparency read from the home). The tests share one page and run in order; each OK test puts its change
// back. The virtual visitor's dialog and About are in ui-dialogs-home-2.spec.ts, the colour, texture and materials pickers in ui-dialogs-home-3.spec.ts, the confirmations in
// ui-dialogs-home-4.spec.ts, the file dialogs in ui-dialogs-home-5.spec.ts and the save question in ui-dialogs-home-6.spec.ts.
import { test, expect, type Page } from '@playwright/test';
import { snapshotDataDir, storedPreferencesText } from './support/data-dir';
import type { Guards } from './support/guards';
import {
  cancelThenOk, closeDialog, comboImage, dialogByTitle, expectChoicePanel, expectFields, expectNothingOpen, expectShown, expectSlotButtons, expectSteppers, expectTexts,
  fieldByLabel, fieldByName, fieldValue, homeModified, labelOf, open3DViewDialog, openUi, optionsOf, toolbarButton, type Dialog,
} from './support/ui';

test.describe.configure({ mode: 'serial' });

let page: Page;
let guards: Guards;
let restoreData: () => void;

test.beforeAll(async ({ browser, baseURL, locale, viewport }) => {
  restoreData = snapshotDataDir();
  const context = await browser.newContext({ baseURL, locale, viewport });
  page = await context.newPage();
  guards = await openUi(page);
});

test.afterAll(async () => {
  // the page writes its preferences a moment after the change: wait until the last write (the thickness put back) has landed, so that it cannot come after the restore below
  try {
    await expect.poll(storedPreferencesText, 'the last preferences write').toContain('"newWallThickness":"7.5"');
  } finally {
    await page.context().close();
    // the preferences are written to the dev server's data directory: leave it as this file found it
    restoreData();
  }
});

test.afterEach(async ({}, testInfo) => {
  // a failed test leaves its dialog open (and the serial run skips the rest): close it so that expectNothingOpen adds no second error to the failure
  if (testInfo.status !== testInfo.expectedStatus) await page.keyboard.press('Escape');
  await expectNothingOpen(page);
  await guards.expectClean();
});

/** Opens Preferences from the toolbar. */
async function openPreferences(): Promise<Dialog> {
  await toolbarButton(page, 'Edit preferences').click();
  const dialog = dialogByTitle(page, 'Preferences');
  await expect(dialog).toBeVisible();
  return dialog;
}

const open3DView = (): Promise<Dialog> => open3DViewDialog(page);
const newWallThickness = (): Promise<number> => page.evaluate(() => Reflect.get(window, 'application').getUserPreferences().getNewWallThickness());
/** The walls' transparency as the slider counts it (0 to 255): the home keeps it as a 32-bit float. */
const wallsAlpha = (): Promise<number> => page.evaluate(() => Math.round(Reflect.get(window, 'application').getHomes()[0].getEnvironment().getWallsAlpha() * 255));

test('preferences fields', async () => {
  const dialog = await openPreferences();
  await expectTexts(dialog, [
    '3D navigation arrows:', 'Selection and editing in 3D view:', 'Aerial view centered on selection:', 'Select visitor in plan at 3D move:', 'Magnetism:', 'Grid:', 'Default font:',
    'Furniture icons in plan:', 'Room rendering in plan:',
  ]);
  await expectFields(dialog, [
    ['Language:', 0, 'English', 'on'], ['Unit:', 0, 'Centimeter', 'on'], ['Currency:', 0, 'Ignore prices', 'on'], ['Use sales tax', 0, 'unchecked', 'off'],
    ['Visible', 0, 'unchecked', 'on'], ['Enabled', 0, 'unchecked', 'on'], ['Enabled', 1, 'checked', 'on'], ['Enabled', 2, 'checked', 'on'], ['Enabled', 3, 'checked', 'on'], ['Visible', 2, 'checked', 'on'],
    ['Default font:', 0, 'System default', 'on'], ['Catalog icons', 0, 'unchecked', 'on'], ['Top view', 0, 'checked', 'on'],
    ['Monochrome', 0, 'unchecked', 'on'], ['Floor color or texture', 0, 'checked', 'on'],
    ['New walls thickness:', 0, '7.5', 'on'], ['New walls height:', 0, '250', 'on'], ['New levels floor thickness:', 0, '12', 'on'],
  ]);
  // the icon size shares its row with the two radio buttons
  await expectShown(labelOf(dialog, 'Icon size:'), 'the label "Icon size:"');
  expect(await fieldValue(fieldByName(dialog, 'icon-size-select'))).toBe('128\u00d7128');
  await expect(fieldByName(dialog, 'icon-size-select')).toBeEnabled();
  // the lists
  await expect(optionsOf(fieldByLabel(dialog, 'Language:'))).toHaveCount(19);
  await expect(optionsOf(fieldByLabel(dialog, 'Unit:'))).toHaveText(['Millimeter', 'Centimeter', 'Meter', 'Foot/Inch/Fraction', 'Inch/Fraction', 'Inch/Decimals', 'Foot/Decimals']);
  await expect(optionsOf(fieldByLabel(dialog, 'Currency:'))).toHaveCount(157);
  await expect(optionsOf(fieldByName(dialog, 'icon-size-select'))).toHaveText(['128\u00d7128', '256\u00d7256', '512\u00d7512', '1024\u00d71024']);
  // the new walls' pattern (a choice panel) and the three number fields with their step buttons
  const pattern = fieldByLabel(dialog, 'New walls pattern in plan:');
  await expectShown(pattern, 'the new walls pattern');
  expect(await comboImage(pattern)).toMatch(/hatchUp\.png/);
  await expectChoicePanel(dialog, 'New walls pattern in plan:', 8);
  for (const label of ['New walls thickness:', 'New walls height:', 'New levels floor thickness:']) await expectSteppers(fieldByLabel(dialog, label));
  // what the page hides on purpose (code `&& false`, JSViewFactory.js, createUserPreferencesView): a restyle must not start showing it
  for (const hidden of ['Furniture catalog view:', 'Rulers:', 'Category folders', 'Searchable list']) {
    // the label exists (a renamed text finds none and fails here) and is not shown
    await expect(labelOf(dialog, hidden), `${hidden} exists`).toHaveCount(1);
    await expect(labelOf(dialog, hidden), `${hidden} stays hidden`).toBeHidden();
  }
  await expect(fieldByLabel(dialog, 'Visible', 1), 'the rulers box exists').toHaveCount(1);
  await expect(fieldByLabel(dialog, 'Visible', 1), 'the rulers box stays hidden').toBeHidden();
  // choosing a currency enables "Use sales tax"; the catalogue icons disable the icon size
  await fieldByLabel(dialog, 'Currency:').selectOption({ label: 'EUR \u20ac' });
  await expect(fieldByLabel(dialog, 'Use sales tax')).toBeEnabled();
  await fieldByLabel(dialog, 'Catalog icons').check();
  await expect(fieldByName(dialog, 'icon-size-select')).toBeDisabled();
  await fieldByLabel(dialog, 'Top view').check();
  await expect(fieldByName(dialog, 'icon-size-select')).toBeEnabled();
  await closeDialog(dialog, 'Cancel');
});

test('preferences Cancel and OK', async () => {
  expect(await newWallThickness()).toBe(7.5);
  const cancelled = await openPreferences();
  await fieldByLabel(cancelled, 'New walls thickness:').fill('20');
  await closeDialog(cancelled, 'Cancel');
  expect(await newWallThickness()).toBe(7.5);
  const confirmed = await openPreferences();
  await fieldByLabel(confirmed, 'New walls thickness:').fill('20');
  await closeDialog(confirmed, 'OK');
  await expect.poll(newWallThickness).toBe(20);
  // put the preferences back: the dev server keeps them for the other specs
  const restored = await openPreferences();
  await fieldByLabel(restored, 'New walls thickness:').fill('7.5');
  await closeDialog(restored, 'OK');
  await expect.poll(newWallThickness).toBe(7.5);
  expect(await homeModified(page)).toBe(false);
});

test('3D view fields', async () => {
  const dialog = await open3DView();
  await expectTexts(dialog, ['Ground', 'Sky', '3D rendering', 'Dark', 'Bright', 'Opaque', 'Invisible']);
  await expectFields(dialog, [
    ['Color:', 0, 'checked', 'on'], ['Texture:', 0, 'unchecked', 'on'], ['Background image', 0, 'unchecked', 'on'],
    ['Color:', 1, 'checked', 'on'], ['Texture:', 1, 'unchecked', 'on'],
    ['Light brightness:', 0, '208', 'on'], ['Walls transparency:', 0, '0', 'on'],
  ]);
  await expectSlotButtons(dialog, [['ground-color-button', 'on'], ['ground-texture-component', 'on'], ['sky-color-button', 'on'], ['sky-texture-component', 'on']]);
  await closeDialog(dialog, 'Cancel');
});

test('3D view Cancel and OK', async () => {
  await cancelThenOk(page, open3DView, 'Walls transparency:', '128', wallsAlpha, 0, 128);
});
