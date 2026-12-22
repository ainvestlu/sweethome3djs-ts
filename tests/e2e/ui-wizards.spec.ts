// The interface inventory, the wizards, part 1 of 2 (docs/UI-INVENTORY.md, "Wizards"; spec docs/superpowers/specs/2026-12-22-ui-inventory-design.md): the background image wizard (to import
// and to modify) and the texture wizard (from the toolbar, and from the texture picker, to import and to modify). Every step's controls, texts and button states, Back once, then Cancel
// ("Close"): the home and the catalogues are as they were. Finish is in the import specs, not repeated here. The tests share one page and run in order.
import { test, expect, type Page } from '@playwright/test';
import { snapshotDataDir } from './support/data-dir';
import type { Guards } from './support/guards';
import {
  buildSelectionHome, canvasBitmap, canvasWidth, chooseFiles, chooseMenuItem, closeDialog, closeWithX, dialogByTitle, dialogTitle, expectFieldList, expectImageLoaded, expectNothingOpen, expectShown,
  expectSteppers, expectWizardButtons, expectWizardStep, fieldByLabel, fieldValue, inlineStyle, markUnmodified, openUi, optionsOf, plan, planEmptyPoint, popupMenu, slotButton, textureChooser,
  toolbarButton, view3D, wizardButtons, wizardCanvases, wizardImages, wizardMark, wizardTexturePreview, type Dialog,
} from './support/ui';
import { backgroundImage, catalogues, expectUntouched, TEXTURE_PNG } from './support/wizards';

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
  // the picker test adds a texture to the catalogue, which makes the page write its preferences to the dev server's data directory: put it back as found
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

const CHOOSE_TEXT = 'drag and drop an image in the frame shown below or click on the button Choose image (supported formats: BMP, JPEG, GIF, PNG).';

const TEXTURE_PANELS = ['imageStep', 'attributesStep'] as const;
const TEXTURE_ICON = 'importedTextureWizard.png';
const TEXTURE_TEXTS = {
  choose: `To create a texture, ${CHOOSE_TEXT} Choose image... Find images...`,
  change: 'Change the image used for the texture if necessary. Change image... Find images...',
  attributes: "If the following information isn't correct, update it. The width and the height of the texture should match the size of its image in real life. Name: Category: Floor Ground Sky Wall User Creator: Width (cm): + - Height (cm): + -",
};

const BACKGROUND_PANELS = ['choiceStep', 'scaleStep', 'originStep'] as const;
const BACKGROUND_ICON = 'backgroundImageWizard.png';
const BACKGROUND_TEXTS = {
  choose: `To choose an image, ${CHOOSE_TEXT} Choose image...`,
  change: 'Change the image to display as plan background if necessary. Change image...',
  scale: 'Define the scale of the image, by moving the end points of the drawn line in the image below, and entering the length of this line in the real life, at the current unit. You may use the zoom buttons or enlarge the size of this wizard to view the image at a larger size. Length of drawn line (cm): + -',
  origin: 'Define the origin of the image in plan, by clicking at its location in the image below or by changing the values of X and Y. X (cm): + - Y (cm): + -',
};

// ---- what the tests read of the page

/** Opens "Import background image..." / "Modify background image..." from the plan's menu on empty space. */
async function openBackgroundWizard(entry: string): Promise<Dialog> {
  await popupMenu(page, plan.canvas(page), await planEmptyPoint(page));
  await chooseMenuItem(page, entry);
  const dialog = dialogByTitle(page, 'Background image wizard');
  await expect(dialog).toBeVisible();
  return dialog;
}

async function expectBackgroundStep(dialog: Dialog, current: (typeof BACKGROUND_PANELS)[number], text: string): Promise<void> {
  await expectWizardStep(dialog, current, BACKGROUND_PANELS, BACKGROUND_ICON, text);
}

async function expectTextureStep(dialog: Dialog, current: (typeof TEXTURE_PANELS)[number], text: string): Promise<void> {
  await expectWizardStep(dialog, current, TEXTURE_PANELS, TEXTURE_ICON, text);
}

/** Asserts the two zoom buttons of a step of the background image wizard are shown with their icons, and that they double and halve the step's picture. */
async function expectZoom(dialog: Dialog, panel: string): Promise<void> {
  const canvas = wizardCanvases(dialog, panel);
  const zoomIn = wizardMark(dialog, panel, 'previewZoomIn');
  const zoomOut = wizardMark(dialog, panel, 'previewZoomOut');
  await expectShown(zoomIn, 'the zoom in button');
  await expectShown(zoomOut, 'the zoom out button');
  await expect.poll(() => inlineStyle(zoomIn, 'backgroundImage')).toContain('plan-zoom-in');
  await expect.poll(() => inlineStyle(zoomOut, 'backgroundImage')).toContain('plan-zoom-out');
  const width = await canvasWidth(canvas);
  await zoomIn.click();
  await expect.poll(() => canvasWidth(canvas), 'zoom in doubles the picture').toBe(width * 2);
  await zoomOut.click();
  await expect.poll(() => canvasWidth(canvas), 'zoom out halves it').toBe(width);
}

// ---- the background image wizard

test('background image wizard steps', async () => {
  const before = await catalogues(page);
  const dialog = await openBackgroundWizard('Import background image...');
  const buttons = wizardButtons(dialog);
  await expect(dialogTitle(dialog)).toHaveText('Background image wizard');

  // step 1: choose the image; nothing can be done before it is chosen
  await expectBackgroundStep(dialog, 'choiceStep', BACKGROUND_TEXTS.choose);
  await expectWizardButtons(dialog, 'off', 'off', 'Continue >');
  const choose = dialog.getByRole('button', { name: 'Choose image...', exact: true });
  await expectShown(choose, 'the Choose image button');
  await expect(choose).toBeEnabled();
  await chooseFiles(page, choose, TEXTURE_PNG);
  await expectBackgroundStep(dialog, 'choiceStep', BACKGROUND_TEXTS.change);
  await expectImageLoaded(wizardImages(dialog, 'choiceStep'), 'the chosen image');
  await expectWizardButtons(dialog, 'off', 'on', 'Continue >');

  // step 2: the scale; Next waits for the length of the drawn line
  await buttons.next.click();
  await expectBackgroundStep(dialog, 'scaleStep', BACKGROUND_TEXTS.scale);
  await expectWizardButtons(dialog, 'on', 'off', 'Continue >');
  await expectFieldList(dialog, [['Length of drawn line (cm):', 0, '', 'on']]);
  const length = fieldByLabel(dialog, 'Length of drawn line (cm):');
  await expectSteppers(length);
  await expectShown(wizardCanvases(dialog, 'scaleStep'), 'the picture with the drawn line');
  await expectZoom(dialog, 'scaleStep');
  await length.fill('100');
  await expectWizardButtons(dialog, 'on', 'on', 'Continue >');
  // clearing the field afterwards leaves Continue enabled: the field keeps its last value
  await length.fill('');
  await expectWizardButtons(dialog, 'on', 'on', 'Continue >');
  await length.fill('100');
  // the end points of the drawn line move with the mouse: the drawing changes. The line starts at 10 % and 90 % of the image's width, half way down
  const scaleCanvas = wizardCanvases(dialog, 'scaleStep');
  const scaleBefore = await canvasBitmap(scaleCanvas);
  const box = await scaleCanvas.boundingBox();
  if (box === null) throw new Error('the scale picture has no box');
  const endX = box.x + box.width * 0.9;
  const endY = box.y + box.height * 0.5;
  await page.mouse.move(endX, endY);
  await page.mouse.down();
  await page.mouse.move(endX - 40, endY - 40);
  await page.mouse.up();
  await expect.poll(() => canvasBitmap(scaleCanvas), 'dragging an end point redraws the line').not.toBe(scaleBefore);

  // step 3: the origin; the last step says Finish
  await buttons.next.click();
  await expectBackgroundStep(dialog, 'originStep', BACKGROUND_TEXTS.origin);
  await expectWizardButtons(dialog, 'on', 'on', 'Finish');
  await expectFieldList(dialog, [['X (cm):', 0, '0', 'on'], ['Y (cm):', 0, '0', 'on']]);
  await expectSteppers(fieldByLabel(dialog, 'X (cm):'));
  await expectSteppers(fieldByLabel(dialog, 'Y (cm):'));
  await expectZoom(dialog, 'originStep');
  // a click in the picture sets the origin
  const originCanvas = wizardCanvases(dialog, 'originStep');
  await expectShown(originCanvas, 'the picture of the origin');
  await originCanvas.click({ position: { x: 60, y: 40 } });
  await expect.poll(() => fieldValue(fieldByLabel(dialog, 'X (cm):')), 'the click sets X').not.toBe('0');
  expect(await fieldValue(fieldByLabel(dialog, 'Y (cm):'))).not.toBe('0');
  await fieldByLabel(dialog, 'X (cm):').fill('30');
  expect(await fieldValue(fieldByLabel(dialog, 'X (cm):'))).toBe('30');

  // Back once: the scale step, with what was typed
  await buttons.back.click();
  await expectBackgroundStep(dialog, 'scaleStep', BACKGROUND_TEXTS.scale);
  await expectWizardButtons(dialog, 'on', 'on', 'Continue >');
  expect(await fieldValue(length)).toBe('100');

  // Cancel ("Close"): nothing was imported
  await buttons.cancel.click();
  await expect(dialog).toBeHidden();
  await expectUntouched(page, before);
  // the menu still offers Import, not Modify
  const entries = await popupMenu(page, plan.canvas(page), await planEmptyPoint(page));
  expect(entries).toContainEqual({ label: 'Import background image...', enabled: true });
  expect(entries).not.toContainEqual({ label: 'Modify background image...', enabled: true });
  await page.keyboard.press('Escape');
});

test('background image wizard modify steps', async () => {
  // setup: the home has a background image (scale 100, origin 30,40), unmodified
  await page.evaluate((bytes) => {
    const read = (name: string): unknown => Reflect.get(window, name);
    const construct = (name: string, ...args: unknown[]): unknown => Reflect.construct(read(name) as new (...a: unknown[]) => unknown, args);
    const image = construct('BlobURLContent', new Blob([new Uint8Array(bytes)], { type: 'image/png' }));
    Reflect.get(window, 'application').getHomes()[0].setBackgroundImage(construct('BackgroundImage', image, 100, 6.4, 32, 57.6, 32, 30, 40));
  }, [...TEXTURE_PNG.buffer]);
  await markUnmodified(page);
  const before = await catalogues(page);
  const original = { scale: 100, x: 30, y: 40 };
  try {
    const dialog = await openBackgroundWizard('Modify background image...');
    const buttons = wizardButtons(dialog);
    await expect(dialogTitle(dialog)).toHaveText('Background image wizard');
    // step 1 offers to change the image; Next is enabled once the wizard has read the home's image
    await expectBackgroundStep(dialog, 'choiceStep', BACKGROUND_TEXTS.change);
    const change = dialog.getByRole('button', { name: 'Change image...', exact: true });
    await expectShown(change, 'the Change image button');
    await expect(change).toBeEnabled();
    await expectWizardButtons(dialog, 'off', 'on', 'Continue >');
    await expectImageLoaded(wizardImages(dialog, 'choiceStep'), 'the home\'s image');
    await buttons.next.click();
    await expectBackgroundStep(dialog, 'scaleStep', BACKGROUND_TEXTS.scale);
    await expectFieldList(dialog, [['Length of drawn line (cm):', 0, '100', 'on']]);
    await expectWizardButtons(dialog, 'on', 'on', 'Continue >');
    // the same field the OK path changes, then Cancel
    await fieldByLabel(dialog, 'Length of drawn line (cm):').fill('250');
    await buttons.next.click();
    await expectBackgroundStep(dialog, 'originStep', BACKGROUND_TEXTS.origin);
    await expectFieldList(dialog, [['X (cm):', 0, '30', 'on'], ['Y (cm):', 0, '40', 'on']]);
    await expectWizardButtons(dialog, 'on', 'on', 'Finish');
    await fieldByLabel(dialog, 'Y (cm):').fill('55');
    await buttons.back.click();
    await expectBackgroundStep(dialog, 'scaleStep', BACKGROUND_TEXTS.scale);
    expect(await fieldValue(fieldByLabel(dialog, 'Length of drawn line (cm):'))).toBe('250');
    await closeWithX(dialog);
    await expectUntouched(page, before, original);
  } finally {
    await page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].setBackgroundImage(null));
    await markUnmodified(page);
  }
});

// ---- the texture wizard

/** Opens the texture wizard from the toolbar. */
async function openTextureWizard(): Promise<Dialog> {
  await toolbarButton(page, 'Import texture').click();
  const dialog = dialogByTitle(page, 'Texture import wizard');
  await expect(dialog).toBeVisible();
  return dialog;
}

test('texture wizard steps', async () => {
  const before = await catalogues(page);
  const dialog = await openTextureWizard();
  const buttons = wizardButtons(dialog);

  // step 1: choose the image; "Find images..." opens a web page, which the test does not follow
  await expectTextureStep(dialog, 'imageStep', TEXTURE_TEXTS.choose);
  await expectWizardButtons(dialog, 'off', 'off', 'Continue >');
  const choose = dialog.getByRole('button', { name: 'Choose image...', exact: true });
  await expectShown(choose, 'the Choose image button');
  await expect(choose).toBeEnabled();
  const find = dialog.getByRole('button', { name: 'Find images...', exact: true });
  await expectShown(find, 'the Find images button');
  await expect(find).toBeEnabled();
  await chooseFiles(page, choose, TEXTURE_PNG);
  await expectTextureStep(dialog, 'imageStep', TEXTURE_TEXTS.change);
  const change = dialog.getByRole('button', { name: 'Change image...', exact: true });
  await expectShown(change, 'the Change image button');
  await expect(change).toBeEnabled();
  await expectImageLoaded(wizardImages(dialog, 'imageStep'), 'the chosen image');
  await expectWizardButtons(dialog, 'off', 'on', 'Continue >');

  // step 2: the attributes, from the image's file name; the last step says Finish
  await buttons.next.click();
  await expectTextureStep(dialog, 'attributesStep', TEXTURE_TEXTS.attributes);
  await expectWizardButtons(dialog, 'on', 'on', 'Finish');
  await expectFieldList(dialog, [['Name:', 0, 'texture', 'on'], ['Category:', 0, 'User', 'on'], ['Creator:', 0, '', 'on'], ['Width (cm):', 0, '20', 'on'], ['Height (cm):', 0, '20', 'on']]);
  await expectSteppers(fieldByLabel(dialog, 'Width (cm):'));
  await expectSteppers(fieldByLabel(dialog, 'Height (cm):'));
  await expect(optionsOf(fieldByLabel(dialog, 'Category:'))).toHaveText(['Floor', 'Ground', 'Sky', 'Wall', 'User']);
  await expectShown(wizardTexturePreview(dialog, 'attributesStep'), 'the texture preview');
  await expect.poll(() => inlineStyle(wizardTexturePreview(dialog, 'attributesStep'), 'backgroundImage'), 'the preview tiles the image').toMatch(/^url\("blob:/);
  // the same fields the OK path changes
  await fieldByLabel(dialog, 'Name:').fill('Typed texture');
  await fieldByLabel(dialog, 'Category:').selectOption('Wall');
  await fieldByLabel(dialog, 'Creator:').fill('Someone');
  await fieldByLabel(dialog, 'Width (cm):').fill('50');

  // Back once: the image step, Next still enabled
  await buttons.back.click();
  await expectTextureStep(dialog, 'imageStep', TEXTURE_TEXTS.change);
  await expectWizardButtons(dialog, 'off', 'on', 'Continue >');
  await buttons.next.click();
  await expectTextureStep(dialog, 'attributesStep', TEXTURE_TEXTS.attributes);
  expect(await fieldValue(fieldByLabel(dialog, 'Name:'))).toBe('Typed texture');

  // Cancel ("Close")
  await buttons.cancel.click();
  await expect(dialog).toBeHidden();
  await expectUntouched(page, before);
});

test('texture wizard from the picker', async () => {
  // an imported texture, added by the setup as the wizard adds one: the picker's Modify... needs it
  await page.evaluate((bytes) => {
    const read = (name: string): unknown => Reflect.get(window, name);
    const construct = (name: string, ...args: unknown[]): unknown => Reflect.construct(read(name) as new (...a: unknown[]) => unknown, args);
    const catalogOfTextures = Reflect.get(window, 'application').getUserPreferences().getTexturesCatalog();
    const image = construct('BlobURLContent', new Blob([new Uint8Array(bytes)], { type: 'image/png' }));
    catalogOfTextures.add(catalogOfTextures.getCategories()[0], construct('CatalogTexture', 'ui-inventory-wizard-id', 'Imported by setup', image, 30, 40, null, true));
  }, [...TEXTURE_PNG.buffer]);
  await markUnmodified(page);
  const before = await catalogues(page);
  try {
    await popupMenu(page, view3D.canvas(page));
    await chooseMenuItem(page, 'Modify 3D view...');
    const outer = dialogByTitle(page, 'Modify 3D view');
    await expect(outer).toBeVisible();
    await slotButton(outer, 'ground-texture-component').click();
    const picker = dialogByTitle(page, 'Ground texture');
    await expect(picker).toBeVisible();

    // Import... opens the same wizard, over the picker; Close returns to the picker
    await picker.getByRole('button', { name: 'Import...', exact: true }).click();
    let wizard = dialogByTitle(page, 'Texture import wizard');
    await expect(wizard).toBeVisible();
    await expectTextureStep(wizard, 'imageStep', TEXTURE_TEXTS.choose);
    await expectWizardButtons(wizard, 'off', 'off', 'Continue >');
    await wizardButtons(wizard).cancel.click();
    await expect(wizard).toBeHidden();
    await expect(picker).toBeVisible();

    // Modify... on the imported texture: the modification wizard, with the texture's name and size
    await textureChooser(picker).items.filter({ hasText: 'Imported by setup' }).click();
    await picker.getByRole('button', { name: 'Modify...', exact: true }).click();
    wizard = dialogByTitle(page, 'Texture modification wizard');
    await expect(wizard).toBeVisible();
    const buttons = wizardButtons(wizard);
    await expectTextureStep(wizard, 'imageStep', TEXTURE_TEXTS.change);
    await expectWizardButtons(wizard, 'off', 'on', 'Continue >');
    await buttons.next.click();
    await expectTextureStep(wizard, 'attributesStep', TEXTURE_TEXTS.attributes);
    await expectWizardButtons(wizard, 'on', 'on', 'Finish');
    await expectFieldList(wizard, [['Name:', 0, 'Imported by setup', 'on'], ['Category:', 0, 'Floor', 'on'], ['Width (cm):', 0, '30', 'on'], ['Height (cm):', 0, '40', 'on']]);
    await fieldByLabel(wizard, 'Name:').fill('Renamed by the wizard');
    await buttons.back.click();
    await expectTextureStep(wizard, 'imageStep', TEXTURE_TEXTS.change);
    await buttons.cancel.click();
    await expect(wizard).toBeHidden();
    await expect(textureChooser(picker).items.filter({ hasText: 'Imported by setup' })).toHaveCount(1);
    await expect(textureChooser(picker).items.filter({ hasText: 'Renamed by the wizard' })).toHaveCount(0);
    await closeDialog(picker, 'Cancel');
    await closeDialog(outer, 'Cancel');
    await expectUntouched(page, before);
  } finally {
    // whatever happened, the catalogue is back to what it was
    await page.evaluate(() => {
      const catalogOfTextures = Reflect.get(window, 'application').getUserPreferences().getTexturesCatalog();
      for (const category of catalogOfTextures.getCategories()) {
        for (const texture of category.getTextures()) if (texture.getName() === 'Imported by setup') catalogOfTextures.delete(texture);
      }
    });
  }
});

