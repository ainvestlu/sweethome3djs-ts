// The interface inventory, toolbar and panes (docs/UI-INVENTORY.md, "Toolbar" and "Panes"; spec docs/superpowers/specs/2026-12-22-ui-inventory-design.md): every toolbar
// button is present, in order, with its tooltip and its enabled state for each selection, and every pane's controls are shown. The tests share one page and run in
// order (the states first: the undo test leaves a clipboard that enables Paste).
import { test, expect, type Page } from '@playwright/test';
import type { Guards } from './support/guards';
import {
  buildSelectionHome, catalog, expectButtonState, expectNothingOpen, furnitureCount, furnitureList, homeModified, lightingBar, openUi, plan, select, toolbarButton,
  toolbarButtonStarting, toolbarTooltips, view3D, type Selection,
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

test.afterEach(async () => {
  await expectNothingOpen(page);
  await guards.expectClean();
});

const SEPARATOR = '|';

/** The inventory's toolbar, in order: the tooltip, then whether the button is enabled with nothing, a wall, a room and a piece selected. */
const TOOLBAR: readonly (typeof SEPARATOR | readonly [string, boolean, boolean, boolean, boolean])[] = [
  ['Create a new home', true, true, true, true],
  ['Open a home', true, true, true, true],
  ['Save home', true, true, true, true],
  ['Save home in a different file', true, true, true, true],
  SEPARATOR,
  ['Open a home file from this computer (.sh3d, .sh3x)', true, true, true, true],
  ['Download the home as a .sh3d file with all its contents', true, true, true, true],
  ['Import texture', true, true, true, true],
  ['Import furniture', true, true, true, true],
  ['Export to CSV format', true, true, true, true],
  SEPARATOR,
  ['View from a top point of view', true, true, true, true],
  ['View from a human observer point of view', true, true, true, true],
  SEPARATOR,
  ["Can't Undo", false, false, false, false],
  ["Can't Redo", false, false, false, false],
  SEPARATOR,
  ['Delete selected furniture and walls', false, true, true, true],
  ['Cut', false, true, true, true],
  ['Copy', false, true, true, true],
  ['Paste', false, false, false, false],
  SEPARATOR,
  ['Add catalog selected furniture to home', false, false, false, false],
  SEPARATOR,
  ['Select objects in plan', true, true, true, true],
  ['Pan in plan', true, true, true, true],
  ['Create walls', true, true, true, true],
  ['Create rooms', true, true, true, true],
  ['Create polylines', true, true, true, true],
  ['Create dimensions', true, true, true, true],
  ['Add texts', true, true, true, true],
  SEPARATOR,
  ['Disable magnetism', true, true, true, true],
  ['Lock base plan', true, true, true, true],
  ['Flip horizontally selected objects', false, true, true, true],
  ['Flip vertically selected objects', false, true, true, true],
  SEPARATOR,
  ['Increase the size of selected texts', false, false, true, true],
  ['Decrease the size of selected texts', false, false, true, true],
  ['Toggle bold style in selected texts', false, false, true, true],
  ['Toggle italic style in selected texts', false, false, true, true],
  SEPARATOR,
  ['Zoom in', true, true, true, true],
  ['Zoom out', true, true, true, true],
  SEPARATOR,
  ['Display information about Sweet Home 3D', true, true, true, true],
  SEPARATOR,
  ['Edit preferences', true, true, true, true],
];

/** The gear menu's entries, in order (its groups' names, then their options). */
const GEAR_MENU: readonly string[] = [
  'Quality', 'Auto', 'Low', 'Medium', 'High',
  'Tone mapping', 'Neutral', 'ACES',
  'Sky', 'Realistic sky', 'Plain colour',
  'Vegetation', 'None', 'Sparse', 'Normal', 'Dense', 'Trees and bushes', 'New layout',
];

test('toolbar order and tooltips', async () => {
  const expected = TOOLBAR.map((entry) => (typeof entry === 'string' ? entry : entry[0]));
  expect(await toolbarTooltips(page)).toEqual(expected);
});

const SELECTIONS: readonly { readonly name: string; readonly what: Selection; readonly column: 1 | 2 | 3 | 4 }[] = [
  { name: 'nothing', what: 'nothing', column: 1 },
  { name: 'a wall', what: 'wall', column: 2 },
  { name: 'a room', what: 'room', column: 3 },
  { name: 'a piece', what: 'piece', column: 4 },
];
for (const { name, what, column } of SELECTIONS) {
  test(`toolbar states with ${name} selected`, async () => {
    await select(page, what);
    for (const entry of TOOLBAR) {
      if (typeof entry !== 'string') {
        await expectButtonState(toolbarButton(page, entry[0]), entry[column] === true);
      }
    }
  });
}

test('undo after an edit', async () => {
  await select(page, 'piece');
  await expect.poll(() => furnitureCount(page)).toBe(1);
  await toolbarButton(page, 'Cut').click();
  await expect.poll(() => furnitureCount(page)).toBe(0);
  expect(await homeModified(page)).toBe(true);
  const undo = toolbarButtonStarting(page, 'Undo');
  await expectButtonState(undo, true);
  await expect(undo).toHaveAttribute('title', /^Undo /);
  await undo.click();
  await expect.poll(() => furnitureCount(page)).toBe(1);
  await expectButtonState(toolbarButtonStarting(page, 'Redo'), true);
  expect(await homeModified(page)).toBe(false);
});

test('panes are present', async () => {
  // catalogue
  await expect(catalog.categorySelect(page)).toBeVisible();
  await expect(catalog.categoryOption(page, 'All')).toHaveCount(1);
  await expect(catalog.searchField(page)).toBeVisible();
  await expect(catalog.categoryHeader(page, 'Bathroom')).toBeVisible();
  await expect(catalog.piece(page, 'Bath')).toBeVisible();
  // the search field filters
  await catalog.searchField(page).fill('Bed');
  await expect(catalog.piece(page, 'Bed')).toBeVisible();
  await expect(catalog.piece(page, 'Bath')).toBeHidden();
  await catalog.searchField(page).fill('');
  await expect(catalog.piece(page, 'Bath')).toBeVisible();
  // furniture list
  for (const header of ['Name', 'Width', 'Depth', 'Height', 'Visible']) {
    await expect(furnitureList.header(page, header)).toBeVisible();
  }
  await expect(furnitureList.row(page, 'Bed')).toBeVisible();
  // plan and 3D view
  await expect(plan.canvas(page)).toBeVisible();
  await expect(view3D.canvas(page)).toBeVisible();
});

test('lighting bar controls', async () => {
  await expect(lightingBar.time(page)).toBeVisible();
  await expect(lightingBar.date(page)).toBeVisible();
  await expect(lightingBar.placeButton(page)).toBeVisible();
  await expect(lightingBar.gearButton(page)).toBeVisible();
  // the place button opens the place panel; Escape closes it
  await lightingBar.placeButton(page).click();
  await expect(lightingBar.placePanel(page)).toBeVisible();
  for (const field of ['Latitude', 'Longitude', 'Time zone']) {
    await expect(lightingBar.placePanel(page).getByLabel(field)).toBeVisible();
  }
  await page.keyboard.press('Escape');
  await expect(lightingBar.placePanel(page)).toBeHidden();
  // the gear opens its menu
  await lightingBar.gearButton(page).click();
  await expect(lightingBar.gearMenu(page)).toBeVisible();
  expect(await lightingBar.gearEntries(page)).toEqual(GEAR_MENU);
  await page.keyboard.press('Escape');
  await expect(lightingBar.gearMenu(page)).toBeHidden();
});
