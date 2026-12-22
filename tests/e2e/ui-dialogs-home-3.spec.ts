// The interface inventory, the pickers, part 3 of 6 (docs/UI-INVENTORY.md, "Pickers"; spec docs/superpowers/specs/2026-12-22-ui-inventory-design.md): the colour picker and the texture picker
// opened from the ground's buttons of "Modify 3D view", the texture picker's delete question, and the furniture materials dialog opened from the furniture dialog. Each is opened from its
// button, shows its controls, and Cancel leaves what the button showed. The tests share one page and run in order.
import fs from 'node:fs';
import path from 'node:path';
import { test, expect, type Page } from '@playwright/test';
import { snapshotDataDir } from './support/data-dir';
import type { Guards } from './support/guards';
import {
  buildSelectionHome, buttonColor, buttonTexture, chooseMenuItem, closeDialog, colorChooser, dialogByTitle, expectAllShown, expectDialogChrome, expectFields, expectNothingOpen, expectShown,
  expectSlotButtons, expectSteppers, expectTexts, fieldByLabel, fieldByName, fieldValue, furnitureList, homeModified, itemAt, inlineStyle, markUnmodified, materialsList, openUi, popupMenu,
  slotButton, textureChooser, view3D, watchNativeDialogs, type Dialog,
} from './support/ui';

test.describe.configure({ mode: 'serial' });

const TEXTURE_PNG = fs.readFileSync(path.join(__dirname, 'fixtures', 'texture.png'));

let page: Page;
let guards: Guards;
let expectNative: ReturnType<typeof watchNativeDialogs>;
let restoreData: () => void;

test.beforeAll(async ({ browser, baseURL, locale, viewport }) => {
  restoreData = snapshotDataDir();
  const context = await browser.newContext({ baseURL, locale, viewport });
  page = await context.newPage();
  guards = await openUi(page);
  expectNative = watchNativeDialogs(page, guards);
  await buildSelectionHome(page);
});

test.afterAll(async () => {
  await page.context().close();
  // adding a texture to the catalogue makes the page write its preferences (and the texture's image) to the dev server's data directory: put it back as found
  restoreData();
});

test.afterEach(async ({}, testInfo) => {
  // a failed test leaves its dialogs open (and the serial run skips the rest): close them so that expectNothingOpen adds no second error to the failure
  if (testInfo.status !== testInfo.expectedStatus) {
    for (let i = 0; i < 3; i++) await page.keyboard.press('Escape');
  }
  await expectNothingOpen(page);
  await guards.expectClean();
});

/** Opens "Modify 3D view" from the 3D view's menu. */
async function open3DView(): Promise<Dialog> {
  await popupMenu(page, view3D.canvas(page));
  await chooseMenuItem(page, 'Modify 3D view...');
  const dialog = dialogByTitle(page, 'Modify 3D view');
  await expect(dialog).toBeVisible();
  return dialog;
}

/** Opens the furniture dialog of the Bed from its row in the furniture list. */
async function openPiece(): Promise<Dialog> {
  await furnitureList.row(page, 'Bed').dblclick();
  const dialog = dialogByTitle(page, 'Modify furniture');
  await expect(dialog).toBeVisible();
  return dialog;
}

const groundColor = (): Promise<number> => page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].getEnvironment().getGroundColor());
const groundTexture = (): Promise<string> => page.evaluate(() => String(Reflect.get(window, 'application').getHomes()[0].getEnvironment().getGroundTexture()));
const bedMaterials = (): Promise<string> => page.evaluate(() => String(Reflect.get(window, 'application').getHomes()[0].getFurniture()[0].getModelMaterials()));

/** The hexadecimal text of a `rgb(r, g, b)` colour, as the picker's field writes it (upper case, no "#"). */
function hexOf(rgb: string): string {
  const parts = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(rgb);
  if (parts === null) throw new Error(`not a colour: ${rgb}`);
  return parts.slice(1, 4).map((part) => Number(part).toString(16).padStart(2, '0')).join('').toUpperCase();
}

test('colour picker opens and cancels', async () => {
  const outer = await open3DView();
  const groundBefore = await groundColor();
  expect(await buttonColor(outer, 'ground-color-button')).toBe('rgb(168, 168, 168)');
  await slotButton(outer, 'ground-color-button').click();
  const picker = dialogByTitle(page, 'Ground color');
  await expect(picker).toBeVisible();
  await expectDialogChrome(picker);
  const chooser = colorChooser(picker);
  // the 212 swatches, each shown, none selected for a colour that is not one of them; the colour field shows the current colour
  await expectAllShown(chooser.tiles, 212, 'the colour swatches');
  await expect(chooser.selectedTiles).toHaveCount(0);
  await expectShown(chooser.hex, 'the colour field');
  await expect(chooser.hex).toBeEnabled();
  await expect(chooser.hex).toHaveValue('A8A8A8');
  await expectShown(chooser.customPreview, 'the custom colour preview');
  await expectShown(chooser.currentPreview, 'the current colour preview');
  // the browser's own colour input sits on the custom preview (the page makes it invisible on purpose: only its presence is asserted)
  await expect(chooser.nativeInput).toHaveCount(1);
  await expect(chooser.nativeInput).toBeEnabled();
  await expectAllShown(chooser.recentTiles, await chooser.recentTiles.count(), 'the recent colours');
  // a swatch is selected by a click and its colour goes to the field; a typed colour goes to the custom preview
  await itemAt(chooser.tiles, 10).click();
  await expect(chooser.selectedTiles).toHaveCount(1);
  await expect(chooser.hex).toHaveValue(hexOf(await inlineStyle(itemAt(chooser.tiles, 10), 'backgroundColor')));
  await chooser.hex.fill('FF0000');
  expect(await inlineStyle(chooser.customPreview, 'backgroundColor')).toBe('rgb(255, 0, 0)');
  // Cancel: the button, the home and the dialog under the picker are as they were
  await closeDialog(picker, 'Cancel');
  expect(await buttonColor(outer, 'ground-color-button')).toBe('rgb(168, 168, 168)');
  await closeDialog(outer, 'Cancel');
  expect(await groundColor()).toBe(groundBefore);
  expect(await homeModified(page)).toBe(false);
});

test('texture picker opens and cancels', async () => {
  const outer = await open3DView();
  expect(await buttonTexture(outer, 'ground-texture-component')).toBe('none');
  await slotButton(outer, 'ground-texture-component').click();
  const picker = dialogByTitle(page, 'Ground texture');
  await expect(picker).toBeVisible();
  await expectDialogChrome(picker);
  const chooser = textureChooser(picker);
  await expectTexts(picker, ['X offset (%):', 'Y offset (%):', 'Angle (\u00b0):', 'Scale (%):']);
  // the search field, the 31 catalogue textures, the recent ones, the preview
  await expectShown(chooser.search, 'the search field');
  await expect(chooser.search).toBeEnabled();
  await expect(chooser.search).toHaveAttribute('placeholder', 'Search');
  await expectAllShown(chooser.items, 31, 'the catalogue textures');
  await expectAllShown(chooser.recentItems, await chooser.recentItems.count(), 'the recent textures');
  await expectShown(chooser.preview, 'the preview');
  await expect(chooser.selectedItems).toHaveCount(0);
  // the four number fields with their step buttons, and the three buttons
  await expectFields(picker, [['X offset (%):', 0, '0', 'on'], ['Y offset (%):', 0, '0', 'on'], ['Angle (\u00b0):', 0, '0', 'on'], ['Scale (%):', 0, '100', 'on']]);
  for (const label of ['X offset (%):', 'Y offset (%):', 'Angle (\u00b0):', 'Scale (%):']) await expectSteppers(fieldByLabel(picker, label));
  for (const [name, state] of [['Import...', 'on'], ['Modify...', 'off'], ['Delete...', 'off']] as const) {
    const button = picker.getByRole('button', { name, exact: true });
    await expectShown(button, `the button ${name}`);
    if (state === 'on') await expect(button, name).toBeEnabled();
    else await expect(button, name).toBeDisabled();
  }
  // the search narrows the list; a click selects a texture and shows it in the preview
  await chooser.search.fill('zzzz-no-texture');
  await expect.poll(() => chooser.items.evaluateAll((items) => items.filter((item) => item.checkVisibility({ visibilityProperty: true, opacityProperty: true })).length)).toBe(0);
  await chooser.search.fill('');
  await expectAllShown(chooser.items, 31, 'the catalogue textures after the search is cleared');
  await chooser.items.first().click();
  await expect(chooser.selectedItems).toHaveCount(1);
  await expect.poll(() => inlineStyle(chooser.preview, 'backgroundImage')).toMatch(/^url\(/);
  // Cancel: the button, the ground and the radio buttons under the picker are as they were
  await closeDialog(picker, 'Cancel');
  expect(await buttonTexture(outer, 'ground-texture-component')).toBe('none');
  await expectFields(outer, [['Color:', 0, 'checked', 'on'], ['Texture:', 0, 'unchecked', 'on']]);
  await closeDialog(outer, 'Cancel');
  expect(await groundTexture()).toBe('null');
  expect(await homeModified(page)).toBe(false);
});

test('texture delete asks', async () => {
  // an imported texture (the one kind the picker can delete): a catalogue texture added by the setup, as the import wizard adds one
  await page.evaluate((bytes) => {
    const read = (name: string): unknown => Reflect.get(window, name);
    const construct = (name: string, ...args: unknown[]): unknown => Reflect.construct(read(name) as new (...a: unknown[]) => unknown, args);
    const catalog = Reflect.get(window, 'application').getUserPreferences().getTexturesCatalog();
    const image = construct('BlobURLContent', new Blob([new Uint8Array(bytes)], { type: 'image/png' }));
    catalog.add(catalog.getCategories()[0], construct('CatalogTexture', 'ui-inventory-id', 'Imported by setup', image, 20, 20, null, true));
  }, [...TEXTURE_PNG]);
  const texturesCount = (): Promise<number> => page.evaluate(() => Reflect.get(window, 'application').getUserPreferences().getTexturesCatalog().getCategories().reduce((sum: number, category: { getTexturesCount(): number }) => sum + category.getTexturesCount(), 0));
  const before = await texturesCount();
  try {
    const outer = await open3DView();
    await slotButton(outer, 'ground-texture-component').click();
    const picker = dialogByTitle(page, 'Ground texture');
    await expect(picker).toBeVisible();
    const chooser = textureChooser(picker);
    await chooser.items.filter({ hasText: 'Imported by setup' }).click();
    const modify = picker.getByRole('button', { name: 'Modify...', exact: true });
    const remove = picker.getByRole('button', { name: 'Delete...', exact: true });
    await expect(modify).toBeEnabled();
    await expect(remove).toBeEnabled();
    // the cancelling answer keeps the texture
    const asked = await expectNative('dismiss', () => remove.click());
    expect(asked.type).toBe('confirm');
    expect(asked.message).toBe("Do you really want to delete the selected imported texture? The deleted texture won't appear in the list anymore.");
    expect(await texturesCount()).toBe(before);
    await expect(chooser.items.filter({ hasText: 'Imported by setup' })).toHaveCount(1);
    // the other answer deletes it
    await expectNative('accept', () => remove.click());
    await expect.poll(texturesCount).toBe(before - 1);
    await expect(chooser.items.filter({ hasText: 'Imported by setup' })).toHaveCount(0);
    await closeDialog(picker, 'Cancel');
    await closeDialog(outer, 'Cancel');
  } finally {
    // whatever happened, the catalogue is back to what it was
    await page.evaluate(() => {
      const catalog = Reflect.get(window, 'application').getUserPreferences().getTexturesCatalog();
      for (const category of catalog.getCategories()) {
        for (const texture of category.getTextures()) if (texture.getName() === 'Imported by setup') catalog.delete(texture);
      }
    });
  }
  expect(await texturesCount()).toBe(before - 1);
  await markUnmodified(page);
});

test('materials dialog opens and cancels', async () => {
  const piece = await openPiece();
  await slotButton(piece, 'material-component').click();
  const dialog = dialogByTitle(page, 'Furniture materials');
  await expect(dialog).toBeVisible();
  await expectDialogChrome(dialog);
  await expectTexts(dialog, ['Preview:', 'Model materials:', 'Color and texture:', 'Shininess:', 'Matt', 'Shiny']);
  const list = materialsList(dialog);
  await expectShown(list.canvas, 'the model preview');
  // the Bed's five materials, the first one selected: every choice about it is available
  await expect(list.items).toHaveText(['flgrey', 'flltbrown', 'flwhite', 'ltgrey', 'sand_stone']);
  await expectAllShown(list.items, 5, 'the materials');
  await expect(list.selected).toHaveText('flgrey');
  await expectFields(dialog, [['Unchanged', 0, 'checked', 'on'], ['Invisible', 0, 'unchecked', 'on'], ['Color:', 0, 'unchecked', 'on'], ['Texture:', 0, 'unchecked', 'on']]);
  await expectSlotButtons(dialog, [['color-button', 'on'], ['texture-component', 'on']]);
  await expectShown(fieldByName(dialog, 'shininess-slider'), 'the shininess slider');
  await expect(fieldByName(dialog, 'shininess-slider')).toBeEnabled();
  expect(await fieldValue(fieldByName(dialog, 'shininess-slider'))).toBe('1');
  // select another material, make it invisible; Cancel keeps the piece as it was
  await itemAt(list.items, 1).click();
  await expect(list.selected).toHaveText('flltbrown');
  await fieldByLabel(dialog, 'Invisible').check();
  await closeDialog(dialog, 'Cancel');
  await closeDialog(piece, 'OK');
  expect(await bedMaterials()).toBe('null');
  // the furniture dialog's OK is an edit even when nothing in it changed (desktop Sweet Home 3D does the same): the home is modified, and the test puts that back
  expect(await homeModified(page)).toBe(true);
  await markUnmodified(page);
});
