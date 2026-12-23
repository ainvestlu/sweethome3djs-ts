// The interface inventory, the wizards, part 2 of 2 (docs/UI-INVENTORY.md, "Wizards"; spec docs/superpowers/specs/2026-12-22-ui-inventory-design.md): the furniture wizard, from the toolbar, from the
// catalogue's menu, and to modify a piece of the user's own. Every step's controls, texts and button states, Back once, then Cancel: the home and the catalogues are as they were.
// Finish is in the import specs (import-furniture*.spec.ts), not repeated here; the modify test imports one piece to have one to modify. The tests share one page and run in order.
import { test, expect, type Locator, type Page } from '@playwright/test';
import { snapshotDataDir } from './support/data-dir';
import type { Guards } from './support/guards';
import { boxZip, file, BOX_OBJ } from './support/import-fixtures';
import {
  buildSelectionHome, catalog, chooseFiles, chooseMenuItem, closeDialog, dialogByTitle, expectFieldList, expectImageLoaded, expectNothingOpen, expectShown, expectSteppers, expectWizardButtons,
  expectWizardStep, fieldByLabel, fieldValue, labelOf, markUnmodified, openUi, popupMenu, rotationButtons, toolbarButton, wizardButtons, wizardCanvases, wizardView, type Dialog,
} from './support/ui';
import { storedPreferences, storedPreferencesText } from './support/data-dir';
import { catalogues, expectUntouched } from './support/wizards';

test.describe.configure({ mode: 'serial' });

let page: Page;
let guards: Guards;
let restoreData: () => void;

test.beforeAll(async ({ browser, baseURL, locale, viewport }) => {
  restoreData = snapshotDataDir();
  const context = await browser.newContext({ baseURL, locale, viewport });
  page = await context.newPage();
  guards = await openUi(page);
  await buildSelectionHome(page);
});

test.afterAll(async () => {
  await page.context().close();
  // the modify test imports one piece, which makes the page write its preferences and the piece's files to the dev server's data directory: put it back as found
  restoreData();
});

test.afterEach(async ({}, testInfo) => {
  // a failed test leaves its dialogs open (and the serial run skips the rest): close them so that expectNothingOpen adds no second error to the failure
  if (testInfo.status !== testInfo.expectedStatus) {
    for (let i = 0; i < 4; i++) await page.keyboard.press('Escape');
  }
  await expectNothingOpen(page);
  await guards.expectClean();
});

// ---- what the page says (localization.json, localization_en_US.json overriding it)

const FURNITURE_PANELS = ['modelStep', 'rotationStep', 'attributesStep', 'iconStep'] as const;
const FURNITURE_ICON = 'importedFurnitureWizard.png';
const FURNITURE_TEXTS = {
  choose: 'To choose the 3D model of the piece of furniture you want to import, drag and drop its file in the frame shown below or click on the button Choose model (supported formats: OBJ, DAE, KMZ, 3DS or a ZIP file containing a file of this type). Choose model...',
  change: 'Change the 3D model of the piece of furniture if necessary. Change model...',
  rotation: "Check the model is correctly oriented. If it isn't, make it turn with the arrows below until the front view matches to the front part of the piece. Hold the Shift key down while clicking on an arrow to rotate the model at smaller steps. Perspective Front view Left view Top view If the model rendering looks incorrect, check the following check box to invert its displayed faces. Invert back and front faces Hide model edges",
  attributesImport: "If the following information isn't correct, update it. Name: Add to catalog Category: Creator: Width (cm): + - Depth (cm): + - Height (cm): + - Elevation (cm): + - Keep proportions Movable Door or window Staircase Color: Clear color",
  attributes: "If the following information isn't correct, update it. Name: Category: Creator: Width (cm): + - Depth (cm): + - Height (cm): + - Elevation (cm): + - Keep proportions Movable Door or window Staircase Color: Clear color",
  icon: "The image below shows the icon used as piece icon in the catalog and the plan. If its angle of view isn't correct, make it turn with the mouse.",
};

// ---- what the tests read of the page

async function expectFurnitureStep(dialog: Dialog, current: (typeof FURNITURE_PANELS)[number], text: string): Promise<void> {
  await expectWizardStep(dialog, current, FURNITURE_PANELS, FURNITURE_ICON, text);
}

/** Opens the furniture wizard from the toolbar. */
async function openFurnitureWizard(): Promise<Dialog> {
  await toolbarButton(page, 'Import furniture').click();
  const dialog = dialogByTitle(page, 'Furniture import wizard');
  await expect(dialog).toBeVisible();
  return dialog;
}

/** The three views of the orientation step, which the wizard draws a moment after the model is read. */
async function expectViewsDrawn(dialog: Dialog): Promise<void> {
  for (const view of ['frontView', 'sideView', 'topView']) await expectImageLoaded(wizardView(dialog, view), `the ${view} picture`);
}

test('furniture wizard steps', async () => {
  const before = await catalogues(page);
  const dialog = await openFurnitureWizard();
  const buttons = wizardButtons(dialog);

  // step 1: choose the model
  await expectFurnitureStep(dialog, 'modelStep', FURNITURE_TEXTS.choose);
  await expectWizardButtons(dialog, 'off', 'off', 'Continue >');
  const choose = dialog.getByRole('button', { name: 'Choose model...', exact: true });
  await expectShown(choose, 'the Choose model button');
  await expect(choose).toBeEnabled();
  await expectShown(wizardCanvases(dialog, 'modelStep'), 'the model preview');
  await chooseFiles(page, choose, file('box.obj', BOX_OBJ));
  await expectFurnitureStep(dialog, 'modelStep', FURNITURE_TEXTS.change);
  const change = dialog.getByRole('button', { name: 'Change model...', exact: true });
  await expectShown(change, 'the Change model button');
  await expect(change).toBeEnabled();
  await expectWizardButtons(dialog, 'off', 'on', 'Continue >');

  // step 2: the orientation
  await buttons.next.click();
  await expectFurnitureStep(dialog, 'rotationStep', FURNITURE_TEXTS.rotation);
  await expectWizardButtons(dialog, 'on', 'on', 'Continue >');
  await expectShown(wizardCanvases(dialog, 'rotationStep'), 'the perspective preview');
  await expectViewsDrawn(dialog);
  const turn = rotationButtons(dialog);
  for (const [name, button] of [['turn left', turn.left], ['turn right', turn.right], ['turn up', turn.up], ['turn down', turn.down], ['reset', turn.reset]] as const) {
    await expectShown(button, `the ${name} button`);
    await expect(button, name).toBeEnabled();
  }
  await expect(turn.reset).toHaveAttribute('title', 'Reset to default orientation');
  // each turn button has its name, as its tooltip and as its accessible name
  for (const [name, button] of [['Turn left', turn.left], ['Turn right', turn.right], ['Turn up', turn.up], ['Turn down', turn.down]] as const) {
    await expect(button, `${name} tooltip`).toHaveAttribute('title', name);
    await expect(dialog.getByRole('button', { name, exact: true }), `${name} accessible name`).toHaveCount(1);
  }
  // after a turn the tooltip adds the angle turned about its axis so far; a turn about the other axis starts the angle of this one again
  await turn.left.click();
  await expect(turn.left, 'turn left shows its angle').toHaveAttribute('title', 'Turn left (-90\u00B0)');
  await expect(dialog.getByRole('button', { name: 'Turn left', exact: true }), 'the accessible name stays plain after a turn').toHaveCount(1);
  await turn.right.click();
  await expect(turn.right, 'turn right undoes it').toHaveAttribute('title', 'Turn right (0\u00B0)');
  await turn.right.click();
  await expect(turn.right, 'turn right shows its angle').toHaveAttribute('title', 'Turn right (90\u00B0)');
  await turn.up.click();
  await expect(turn.up, 'turn up shows its angle').toHaveAttribute('title', 'Turn up (-90\u00B0)');
  await turn.down.click();
  await turn.down.click();
  await expect(turn.down, 'turn down shows its angle').toHaveAttribute('title', 'Turn down (90\u00B0)');
  await turn.reset.click();
  await expect(turn.left, 'reset clears the angle').toHaveAttribute('title', 'Turn left');
  await expect(turn.down, 'reset clears every angle').toHaveAttribute('title', 'Turn down');
  await expectFieldList(dialog, [['Invert back and front faces', 0, 'unchecked', 'on'], ['Hide model edges', 0, 'unchecked', 'off']]);
  await fieldByLabel(dialog, 'Invert back and front faces').check();
  await expect(fieldByLabel(dialog, 'Invert back and front faces')).toBeChecked();

  // step 3: the attributes of a home piece: "Add to catalog" is there, and the category waits for it
  await buttons.next.click();
  await expectFurnitureStep(dialog, 'attributesStep', FURNITURE_TEXTS.attributesImport);
  await expectWizardButtons(dialog, 'on', 'on', 'Continue >');
  await expectFieldList(dialog, [
    ['Name:', 0, 'box', 'on'], ['Add to catalog', 0, 'unchecked', 'on'], ['Category:', 0, '', 'off'], ['Creator:', 0, '', 'on'],
    ['Width (cm):', 0, '100', 'on'], ['Depth (cm):', 0, '20', 'on'], ['Height (cm):', 0, '50', 'on'], ['Elevation (cm):', 0, '0', 'on'],
    ['Keep proportions', 0, 'checked', 'on'], ['Movable', 0, 'checked', 'on'], ['Door or window', 0, 'unchecked', 'on'], ['Staircase', 0, 'unchecked', 'on'],
  ]);
  for (const label of ['Width (cm):', 'Depth (cm):', 'Height (cm):', 'Elevation (cm):']) await expectSteppers(fieldByLabel(dialog, label));
  await expectShown(wizardCanvases(dialog, 'attributesStep'), 'the model preview');
  const color = fieldByLabel(dialog, 'Color:');
  await expectShown(color, 'the color button');
  await expect(color).toBeEnabled();
  const clear = dialog.getByRole('button', { name: 'Clear color', exact: true });
  await expectShown(clear, 'the Clear color button');
  await expect(clear).toBeEnabled();
  // the color button opens the colour picker above the wizard; its Cancel leaves the wizard as it was
  await color.click();
  const picker = dialogByTitle(page, 'Furniture color');
  await expect(picker).toBeVisible();
  await closeDialog(picker, 'Cancel');
  await expect(dialog).toBeVisible();
  // the same fields the OK path changes
  await fieldByLabel(dialog, 'Name:').fill('Typed piece');
  await fieldByLabel(dialog, 'Add to catalog').check();
  await expect(fieldByLabel(dialog, 'Category:'), 'Add to catalog enables the category').toBeEnabled();
  await fieldByLabel(dialog, 'Category:').fill('Typed category');
  await fieldByLabel(dialog, 'Door or window').check();
  await expect(fieldByLabel(dialog, 'Movable'), 'a door or window is not movable').toBeDisabled();
  await fieldByLabel(dialog, 'Door or window').uncheck();
  await expect(fieldByLabel(dialog, 'Movable'), 'unticking it frees Movable').toBeEnabled();
  await fieldByLabel(dialog, 'Staircase').check();
  await expect(fieldByLabel(dialog, 'Movable'), 'a staircase is not movable').toBeDisabled();
  await fieldByLabel(dialog, 'Staircase').uncheck();
  await expect(fieldByLabel(dialog, 'Movable'), 'unticking it frees Movable').toBeEnabled();
  await fieldByLabel(dialog, 'Width (cm):').fill('200');
  await expect.poll(() => fieldValue(fieldByLabel(dialog, 'Depth (cm):')), 'keep proportions').toBe('40');

  // step 4: the icon; the last step says Finish
  await buttons.next.click();
  await expectFurnitureStep(dialog, 'iconStep', FURNITURE_TEXTS.icon);
  await expectWizardButtons(dialog, 'on', 'on', 'Finish');
  await expectShown(wizardCanvases(dialog, 'iconStep'), 'the icon preview');

  // Back once: the attributes, with what was typed
  await buttons.back.click();
  await expectFurnitureStep(dialog, 'attributesStep', FURNITURE_TEXTS.attributesImport);
  expect(await fieldValue(fieldByLabel(dialog, 'Name:'))).toBe('Typed piece');
  await expectWizardButtons(dialog, 'on', 'on', 'Continue >');

  // Cancel
  await buttons.cancel.click();
  await expect(dialog).toBeHidden();
  await expectUntouched(page, before);
});

/** Opens the furniture wizard from the catalogue's menu on `target`; with `menu`, asserts first the entries of that menu ("—" for a separator). */
async function openCatalogWizard(target: Locator, entry: string, title: string, menu?: readonly string[]): Promise<Dialog> {
  const entries = await popupMenu(page, target);
  if (menu !== undefined) expect(entries.map((item) => ('separator' in item ? '\u2014' : item.label))).toEqual(menu);
  await chooseMenuItem(page, entry);
  const dialog = dialogByTitle(page, title);
  await expect(dialog).toBeVisible();
  return dialog;
}

test('furniture wizard from the catalogue menu', async () => {
  const before = await catalogues(page);
  const storedBefore = storedPreferences();
  const dialog = await openCatalogWizard(catalog.piece(page, 'Bed'), 'Import furniture...', 'Furniture import wizard');
  const buttons = wizardButtons(dialog);
  await expectFurnitureStep(dialog, 'modelStep', FURNITURE_TEXTS.choose);
  await expectWizardButtons(dialog, 'off', 'off', 'Continue >');
  await chooseFiles(page, dialog.getByRole('button', { name: 'Choose model...', exact: true }), file('box.zip', boxZip()));
  await expectWizardButtons(dialog, 'off', 'on', 'Continue >');
  await buttons.next.click();
  await expectFurnitureStep(dialog, 'rotationStep', FURNITURE_TEXTS.rotation);
  await buttons.next.click();
  // a piece for the catalogue: no "Add to catalog" (it is going there), and the category is open
  await expectFurnitureStep(dialog, 'attributesStep', FURNITURE_TEXTS.attributes);
  await expectFieldList(dialog, [['Name:', 0, 'box', 'on'], ['Category:', 0, 'User', 'on'], ['Creator:', 0, '', 'on'], ['Width (cm):', 0, '100', 'on']]);
  await expect(labelOf(dialog, 'Add to catalog')).toHaveCount(0);
  await fieldByLabel(dialog, 'Name:').fill('Typed catalogue piece');
  await buttons.next.click();
  await expectFurnitureStep(dialog, 'iconStep', FURNITURE_TEXTS.icon);
  await expectWizardButtons(dialog, 'on', 'on', 'Finish');
  await buttons.back.click();
  await expectFurnitureStep(dialog, 'attributesStep', FURNITURE_TEXTS.attributes);
  await buttons.cancel.click();
  await expect(dialog).toBeHidden();
  await expectUntouched(page, before);
  expect(storedPreferences(), 'the stored preferences').toBe(storedBefore);
});

test('furniture wizard modify steps', async () => {
  // setup: one piece of the user's own in the catalogue, imported through the wizard (the import specs check its Finish); it is selected afterwards
  const imported = await openCatalogWizard(catalog.piece(page, 'Bed'), 'Import furniture...', 'Furniture import wizard');
  await chooseFiles(page, imported.getByRole('button', { name: 'Choose model...', exact: true }), file('box.zip', boxZip()));
  await expect(wizardButtons(imported).next).toBeEnabled();
  await wizardButtons(imported).next.click();
  await wizardButtons(imported).next.click();
  await fieldByLabel(imported, 'Name:').fill('Wizard test box');
  await wizardButtons(imported).next.click();
  await wizardButtons(imported).next.click();
  await expect(imported).toBeHidden();
  await markUnmodified(page);
  const before = await catalogues(page);
  expect(before.pieces).toContain('Wizard test box');
  // the page writes the stored catalogue a moment after the import: wait until it holds the piece, then it is the value Cancel must leave
  await expect.poll(storedPreferencesText, 'the piece is stored').toContain('Wizard test box');
  const storedBefore = storedPreferences();

  // a piece of the user's own: its menu also offers to modify it
  const dialog = await openCatalogWizard(catalog.piece(page, 'Wizard test box'), 'Modify furniture...', 'Furniture modification wizard', ['Add to home', 'Modify furniture...', '\u2014', 'Import furniture...']);
  const buttons = wizardButtons(dialog);
  // step 1 offers to change the model; the wizard has read the piece, so Next is enabled
  await expectFurnitureStep(dialog, 'modelStep', FURNITURE_TEXTS.change);
  const change = dialog.getByRole('button', { name: 'Change model...', exact: true });
  await expectShown(change, 'the Change model button');
  await expect(change).toBeEnabled();
  await expectWizardButtons(dialog, 'off', 'on', 'Continue >');
  await buttons.next.click();
  await expectFurnitureStep(dialog, 'rotationStep', FURNITURE_TEXTS.rotation);
  await expectWizardButtons(dialog, 'on', 'on', 'Continue >');
  const turn = rotationButtons(dialog);
  for (const button of [turn.left, turn.right, turn.up, turn.down, turn.reset]) await expectShown(button, 'a turn button');
  await expectFieldList(dialog, [['Invert back and front faces', 0, 'unchecked', 'on'], ['Hide model edges', 0, 'unchecked', 'off']]);
  await buttons.next.click();
  await expectFurnitureStep(dialog, 'attributesStep', FURNITURE_TEXTS.attributes);
  await expectFieldList(dialog, [
    ['Name:', 0, 'Wizard test box', 'on'], ['Category:', 0, 'User', 'on'], ['Creator:', 0, '', 'on'],
    ['Width (cm):', 0, '100', 'on'], ['Depth (cm):', 0, '20', 'on'], ['Height (cm):', 0, '50', 'on'], ['Elevation (cm):', 0, '0', 'on'],
    ['Keep proportions', 0, 'checked', 'on'], ['Movable', 0, 'checked', 'on'], ['Door or window', 0, 'unchecked', 'on'], ['Staircase', 0, 'unchecked', 'on'],
  ]);
  const clear = dialog.getByRole('button', { name: 'Clear color', exact: true });
  await expectShown(clear, 'the Clear color button');
  await expect(clear).toBeEnabled();
  await expectShown(fieldByLabel(dialog, 'Color:'), 'the color button');
  await fieldByLabel(dialog, 'Name:').fill('Renamed by the wizard');
  await buttons.next.click();
  await expectFurnitureStep(dialog, 'iconStep', FURNITURE_TEXTS.icon);
  await expectWizardButtons(dialog, 'on', 'on', 'Finish');
  await buttons.back.click();
  await expectFurnitureStep(dialog, 'attributesStep', FURNITURE_TEXTS.attributes);
  expect(await fieldValue(fieldByLabel(dialog, 'Name:'))).toBe('Renamed by the wizard');
  await buttons.cancel.click();
  await expect(dialog).toBeHidden();
  await expectUntouched(page, before);
  expect(storedPreferences(), 'the stored preferences').toBe(storedBefore);
  await expectShown(catalog.piece(page, 'Wizard test box'), 'the piece, still named as it was');
});
