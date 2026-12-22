// The interface inventory, the dialogs that edit a selected item, part 5 of 5 (docs/UI-INVENTORY.md, "Dialogs: editing"; spec docs/superpowers/specs/2026-12-22-ui-inventory-design.md):
// the choice panels of the wall dialog (Pattern in plan) and the polyline dialog (Arrows, Join style, Dash style): each opens, lists its choices, closes with Escape and leaves the
// item as it was; and the Modify entries the plan's menu offers for a selected text, polyline or dimension line. The tests share one page and run in order.
import { test, expect, type Page } from '@playwright/test';
import type { Guards } from './support/guards';
import {
  addAnnotations, buildSelectionHome, chooseMenuItem, closeDialog, comboPreview, dialogByTitle, expectChoicePanel, expectNothingOpen, expectShown, fieldByLabel, markUnmodified,
  openUi, plan, planPoint, popupMenu, select, type Dialog,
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

/** The wall's pattern in plan: the URL of its image. */
const wallPattern = (): Promise<string> => page.evaluate(() => {
  const pattern = Reflect.get(window, 'application').getHomes()[0].getWalls()[0].getPattern();
  return pattern === null ? 'null' : String(pattern.getImage().getURL());
});
/** The polyline's arrow styles, join style and dash style (the numbers of the model's enums). */
const polylineStyles = (): Promise<string> => page.evaluate(() => {
  const polyline = Reflect.get(window, 'application').getHomes()[0].getPolylines()[0];
  return [polyline.getStartArrowStyle(), polyline.getEndArrowStyle(), polyline.getJoinStyle(), polyline.getDashStyle()].map(String).join(' ');
});

async function openByDoubleClick(title: string, x: number, y: number): Promise<Dialog> {
  await select(page, 'nothing');
  await plan.canvas(page).dblclick({ position: await planPoint(page, x, y) });
  const dialog = dialogByTitle(page, title);
  await expect(dialog).toBeVisible();
  return dialog;
}

test('wall pattern choice panel', async () => {
  await markUnmodified(page);
  await select(page, 'wall');
  await plan.canvas(page).dblclick({ position: await planPoint(page, 100, 0) });
  const dialog = dialogByTitle(page, 'Modify walls');
  await expect(dialog).toBeVisible();
  // the starting choice is the hatch drawn rising to the right
  const pattern = fieldByLabel(dialog, 'Pattern in plan:');
  await expectShown(pattern);
  await expect(comboPreview(pattern)).toHaveCSS('background-image', /hatchUp\.png/);
  await expectChoicePanel(dialog, 'Pattern in plan:', 8);
  await expect(comboPreview(pattern)).toHaveCSS('background-image', /hatchUp\.png/);
  await closeDialog(dialog, 'OK');
  expect(await wallPattern()).toMatch(/hatchUp\.png$/);
  await markUnmodified(page);
});

test('polyline choice panels', async () => {
  await markUnmodified(page);
  const dialog = await openByDoubleClick('Modify polylines', 275, -100);
  expect(await polylineStyles()).toBe('0 0 1 0');
  await expectChoicePanel(dialog, 'Arrows:', 16);
  await expectChoicePanel(dialog, 'Dash style:', 5);
  // the join style cannot be chosen for a polyline of two points
  await expect(fieldByLabel(dialog, 'Join style:')).toBeDisabled();
  await closeDialog(dialog, 'OK');
  expect(await polylineStyles()).toBe('0 0 1 0');
  await markUnmodified(page);
});

test('plan menu Modify entries', async () => {
  const entries: readonly (readonly [kind: 'getLabels' | 'getPolylines' | 'getDimensionLines', x: number, y: number, entry: string, title: string])[] = [
    ['getLabels', 100, -100, 'Modify texts...', 'Modify text'],
    ['getPolylines', 275, -100, 'Modify polylines...', 'Modify polylines'],
    ['getDimensionLines', 200, 450, 'Modify dimensions...', 'Modify dimensions'],
  ];
  for (const [getter, x, y, entry, title] of entries) {
    await page.evaluate((name) => {
      const home = Reflect.get(window, 'application').getHomes()[0];
      home.setSelectedItems(home[name]().slice(0, 1));
    }, getter);
    await popupMenu(page, plan.canvas(page), await planPoint(page, x, y));
    await chooseMenuItem(page, entry);
    const dialog = dialogByTitle(page, title);
    await expect(dialog).toBeVisible();
    await closeDialog(dialog, 'Cancel');
  }
});
