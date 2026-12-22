// The fixtures the import-furniture e2e specs share (ruling IW-J: made by the tests, no model file is committed): a box OBJ and its MTL, a ZIP of both,
// a broken ZIP, an empty OBJ, the shape of a file given to a file chooser, and the wizard's dialog and the catalogue's popup menu.
import { expect, type Locator, type Page } from '@playwright/test';
import { makeZip } from './zip';

/** A box 100 wide (x), 50 high (y) and 20 deep (z), in 8 vertices and 12 triangles, with the material "red". */
export const BOX_OBJ = [
  'mtllib box.mtl',
  'v -50 0 -10', 'v 50 0 -10', 'v 50 50 -10', 'v -50 50 -10', 'v -50 0 10', 'v 50 0 10', 'v 50 50 10', 'v -50 50 10',
  'usemtl red',
  'f 5 6 7', 'f 5 7 8', 'f 2 1 4', 'f 2 4 3', 'f 1 5 8', 'f 1 8 4',
  'f 6 2 3', 'f 6 3 7', 'f 1 2 6', 'f 1 6 5', 'f 8 7 3', 'f 8 3 4', '',
].join('\n');
export const BOX_MTL = 'newmtl red\nKd 0.8 0.1 0.1\n';
export const EMPTY_OBJ = '# no geometry\n';
export const BROKEN_ZIP = Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), Buffer.alloc(60, 0xff)]);

export function boxZip(): Buffer {
  return makeZip([{ name: 'box.obj', data: Buffer.from(BOX_OBJ) }, { name: 'box.mtl', data: Buffer.from(BOX_MTL) }]);
}

export function file(name: string, data: Buffer | string): { name: string; mimeType: string; buffer: Buffer } {
  return { name, mimeType: 'application/octet-stream', buffer: typeof data === 'string' ? Buffer.from(data) : data };
}

/** The open furniture wizard's dialog. */
export function wizardDialog(page: Page): Locator {
  return page.locator('.dialog-container.wizard-dialog.visible:not(.closing)');
}

/** Opens the wizard from the toolbar button and chooses `chosen` in its file chooser. */
export async function openAndChoose(page: Page, ...chosen: { name: string; mimeType: string; buffer: Buffer }[]): Promise<Locator> {
  await page.locator('#toolbar-button-IMPORT_FURNITURE').click();
  const dialog = wizardDialog(page);
  await expect(dialog).toHaveCount(1);
  const [fileChooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    dialog.locator('button[modelChoiceButton]').click(),
  ]);
  await fileChooser.setFiles(chosen);
  return dialog;
}

/** Chooses `item` of the catalogue's popup menu, opened by a right click at `target`. */
export async function catalogMenu(page: Page, target: Locator, item: string): Promise<void> {
  await target.click({ button: 'right' });
  await page.locator('.popup-menu .item', { hasText: item }).click();
}
