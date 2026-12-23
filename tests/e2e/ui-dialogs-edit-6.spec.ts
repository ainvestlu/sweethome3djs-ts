// The interface inventory, the dialogs that edit a selected item, part 6 of 6 (docs/UI-INVENTORY.md, "Dialogs: editing"; spec docs/superpowers/specs/2026-12-22-ui-inventory-design.md):
// the model transformations dialog ("Modify posture..." of the default Mannequin, opened from its furniture dialog): its fields, buttons and preset shapes, a Cancel test that
// leaves the piece as it was, and an OK test whose posture is read back and undone. The tests share one page and run in order.
import { test, expect, type Page } from '@playwright/test';
import type { Guards } from './support/guards';
import {
  addMannequin, buildSelectionHome, closeDialog, dialogByTitle, expectDialogChrome, expectNothingOpen, expectShown, fieldValue, furnitureList, homeModified, markUnmodified, modelTransformations,
  openUi, optionsOf, toolbarButtonStarting, type Dialog,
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
  // a failed test leaves its dialogs open (and the serial run skips the rest): close them so that expectNothingOpen adds no second error to the failure
  if (testInfo.status !== testInfo.expectedStatus) {
    for (let i = 0; i < 2; i++) await page.keyboard.press('Escape');
  }
  await expectNothingOpen(page);
  await guards.expectClean();
});

/** The Mannequin's model transformations as the model keeps them: "none" before any, else how many parts of the model are transformed. */
const mannequinPose = (): Promise<string> => page.evaluate(() => {
  const piece = Reflect.get(window, 'application').getHomes()[0].getFurniture().find((candidate: { getName(): string }) => candidate.getName() === 'Mannequin');
  const transformations = piece.getModelTransformations();
  return transformations === null ? 'none' : String(transformations.length);
});

/** Opens the furniture dialog of the Mannequin (a double-click on its row) and, from it, "Modify posture...": returns both dialogs. */
async function openPosture(): Promise<{ furniture: Dialog; posture: Dialog }> {
  const furniture = await openMannequin();
  const button = furniture.getByRole('button', { name: 'Modify posture...', exact: true });
  await expectShown(button, 'the posture button');
  await expect(button).toBeEnabled();
  await button.click();
  const posture = dialogByTitle(page, 'Modify deformation');
  await expect(posture).toBeVisible();
  return { furniture, posture };
}

async function openMannequin(): Promise<Dialog> {
  await furnitureList.row(page, 'Mannequin').dblclick();
  const furniture = dialogByTitle(page, 'Modify furniture');
  await expect(furniture).toBeVisible();
  return furniture;
}

test('posture dialog fields', async () => {
  await addMannequin(page);
  const { furniture, posture } = await openPosture();
  // a deformable piece offers "Modify posture..." (a deformable door or window: "Modify openings..."); this is the Mannequin's "Modify furniture" dialog (a deformable piece, not a door or window), so "Modify openings..." stays hidden (it is listed under "Not covered" in the inventory)
  await expect(furniture.getByRole('button', { name: 'Modify openings...' })).toBeHidden();
  await expectDialogChrome(posture);
  const parts = modelTransformations(posture);
  await expectShown(parts.explanation, 'the explanation');
  await expect(parts.explanation).toHaveText('Drag and drop parts of the 3D model below to move them,or click in the background to change of point of view.');
  await expectShown(parts.canvas, 'the model preview');
  for (const [button, text] of [[parts.reset, 'Reset shape'], [parts.front, 'Front view'], [parts.side, 'Side view'], [parts.top, 'Top view']] as const) {
    await expectShown(button, text);
    await expect(button, text).toBeEnabled();
  }
  await expectShown(posture.getByText('Preset shapes:', { exact: true }), 'the preset shapes label');
  await expectShown(parts.presets, 'the preset shapes list');
  await expect(parts.presets).toBeEnabled();
  expect(await fieldValue(parts.presets)).toBe('Select...');
  await expect(optionsOf(parts.presets)).toHaveText([
    'Select...', 'Standing', 'Standing with arms folded', 'Standing cross-legged', 'Walking', 'Running', 'Jumping', 'Dancing', 'Sitting', 'Sitting cross-legged', 'Cross-legged', 'Lying down',
    'Lying on the back', 'Lying on the stomach',
  ]);
  // the view buttons only turn the point of view of the preview (a WebGL drawing the page does not keep): pressing them leaves the dialog as it is
  await parts.top.click();
  await parts.front.click();
  await closeDialog(posture, 'Cancel');
  await closeDialog(furniture, 'Cancel');
  expect(await mannequinPose()).toBe('none');
  expect(await homeModified(page)).toBe(false);
});

test('posture Cancel and OK', async () => {
  await markUnmodified(page);
  expect(await mannequinPose()).toBe('none');
  // Choosing a preset at once is safe: the select's change handler (JSViewFactory.js, the model transformations dialog) sets the transformations on the previewed piece synchronously,
  // and the OK button reads them back from that piece (getModelTransformations), so nothing here waits for the WebGL drawing.
  // Cancel in the posture dialog, then in the furniture dialog: a chosen shape is dropped
  let { furniture, posture } = await openPosture();
  await modelTransformations(posture).presets.selectOption({ label: 'Sitting' });
  await closeDialog(posture, 'Cancel');
  await closeDialog(furniture, 'Cancel');
  expect(await mannequinPose()).toBe('none');
  expect(await homeModified(page)).toBe(false);
  // OK in the posture dialog does not change the piece until the furniture dialog's OK
  ({ furniture, posture } = await openPosture());
  await modelTransformations(posture).presets.selectOption({ label: 'Sitting' });
  await closeDialog(posture, 'OK');
  await closeDialog(furniture, 'Cancel');
  expect(await mannequinPose()).toBe('none');
  expect(await homeModified(page)).toBe(false);
  // OK in both: the piece is posed, and the toolbar's Undo takes it back
  ({ furniture, posture } = await openPosture());
  await modelTransformations(posture).presets.selectOption({ label: 'Sitting' });
  await closeDialog(posture, 'OK');
  await closeDialog(furniture, 'OK');
  // mannequinPose reads the number of transformed parts of the model as a string (what the Sitting preset turns); only "not none" is asserted because that count belongs to the model file, not to the page
  await expect.poll(mannequinPose).not.toBe('none');
  expect(await homeModified(page)).toBe(true);
  await toolbarButtonStarting(page, 'Undo').click();
  await expect.poll(mannequinPose).toBe('none');
  await markUnmodified(page);
});
