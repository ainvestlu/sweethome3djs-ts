// The interface inventory, right-click menus (docs/UI-INVENTORY.md, "Right-click menus"; spec docs/superpowers/specs/2026-12-22-ui-inventory-design.md): each popup menu, on each
// target, lists the entries the inventory names, in order. The page leaves a disabled action out of a menu, so a menu lists what can be chosen with that selection. The tests
// share one page and run in order (the menu that acts runs last).
import { test, expect, type Page } from '@playwright/test';
import type { Guards } from './support/guards';
import {
  buildSelectionHome, catalog, chooseMenuItem, expectNothingOpen, furnitureCount, furnitureList, openUi, planEmptyPoint, planPoint, plan, popupMenu, popupSubMenu, select,
  toolbarButtonStarting, view3D, type MenuEntry,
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

const SEPARATOR = '—';

/** The labels of the entries that are marked (checked) among `entries`. */
function checkedLabels(entries: readonly MenuEntry[]): readonly string[] {
  return entries.flatMap((entry) => ('label' in entry && entry.checked === true ? [entry.label] : []));
}

/** The entries as the inventory writes them: the labels, "—" for a separator, "(disabled)" after a disabled entry; a sub-menu is its label. */
function labels(entries: readonly MenuEntry[]): readonly string[] {
  return entries.map((entry) => ('separator' in entry ? SEPARATOR : entry.enabled ? entry.label : `${entry.label} (disabled)`));
}

async function closeWithEscape(): Promise<void> {
  await page.keyboard.press('Escape');
  await expectNothingOpen(page);
}

test('plan menu on empty space', async () => {
  await select(page, 'nothing');
  expect(labels(await popupMenu(page, plan.canvas(page), await planEmptyPoint(page)))).toEqual([
    'Select all', SEPARATOR, 'Modify compass...', SEPARATOR, 'Import background image...', SEPARATOR, 'Add level', 'Add level at same elevation',
  ]);
  await closeWithEscape();
});

test('plan menu on a wall', async () => {
  await select(page, 'wall');
  expect(labels(await popupMenu(page, plan.canvas(page), await planPoint(page, 100, 0)))).toEqual([
    'Delete selection', 'Cut', 'Copy', SEPARATOR, 'Select all', SEPARATOR, 'Modify compass...', 'Modify walls...', 'Reverse walls direction', 'Split wall', SEPARATOR,
    'Import background image...', SEPARATOR, 'Add level', 'Add level at same elevation',
  ]);
  await closeWithEscape();
});

test('plan menu on a room', async () => {
  await select(page, 'room');
  const entries = await popupMenu(page, plan.canvas(page), await planPoint(page, 50, 250));
  expect(labels(entries)).toEqual([
    'Delete selection', 'Cut', 'Copy', SEPARATOR, 'Select all', SEPARATOR, 'Modify compass...', 'Modify rooms...', SEPARATOR, 'Modify text style', SEPARATOR,
    'Import background image...', SEPARATOR, 'Add level', 'Add level at same elevation',
  ]);
  expect(labels(await popupSubMenu(page, 'Modify text style'))).toEqual([
    'Increase size', 'Decrease size', 'Bold', 'Italic',
  ]);
  await closeWithEscape();
});

test('plan menu on a piece', async () => {
  await select(page, 'piece');
  expect(labels(await popupMenu(page, plan.canvas(page), await planPoint(page, 200, 150)))).toEqual([
    'Delete selection', 'Cut', 'Copy', SEPARATOR, 'Select all', SEPARATOR, 'Modify furniture...', 'Reset elevation', SEPARATOR, 'Modify compass...', SEPARATOR,
    'Modify text style', SEPARATOR, 'Import background image...', SEPARATOR, 'Add level', 'Add level at same elevation',
  ]);
  await closeWithEscape();
});

test('3D view menu', async () => {
  await select(page, 'nothing');
  const entries = await popupMenu(page, view3D.canvas(page), { x: 100, y: 100 });
  expect(labels(entries)).toEqual(['Aerial view', 'Virtual visit', 'Store point of view...', SEPARATOR, 'Modify 3D view...']);
  expect(checkedLabels(entries)).toEqual(['Aerial view']);
  // the two radios are checkable, the other entries are not
  expect(entries.filter((entry) => 'checked' in entry).length).toBe(2);
  await closeWithEscape();
});

test('furniture list menu', async () => {
  await select(page, 'nothing');
  const entries = await popupMenu(page, furnitureList.pane(page), await furnitureList.emptyPoint(page));
  expect(labels(entries)).toEqual(['Sort by', 'Display column']);
  const sortBy = await popupSubMenu(page, 'Sort by');
  // a new home is not sorted, and its order is not descending
  expect(checkedLabels(sortBy)).toEqual([]);
  expect(sortBy[sortBy.length - 1]).toEqual({ label: 'Descending order', enabled: true, checked: false });
  expect(labels(sortBy)).toEqual([
    'Name', 'Description', 'Creator', 'License', 'Width', 'Depth', 'Height', 'Abscissa', 'Ordinate', 'Elevation', 'Angle', 'Level', 'Model size', 'Color', 'Texture',
    'Movability', 'Type', 'Visibility', SEPARATOR, 'Descending order',
  ]);
  const displayColumn = await popupSubMenu(page, 'Display column');
  expect(checkedLabels(displayColumn)).toEqual(['Name', 'Width', 'Depth', 'Height', 'Visible']);
  expect(labels(displayColumn)).toEqual([
    'Name', 'Description', 'Creator', 'License', 'Width', 'Depth', 'Height', 'Abscissa', 'Ordinate', 'Elevation', 'Angle', 'Level', 'Model size', 'Color', 'Texture',
    'Movable', 'Door/Window', 'Visible',
  ]);
  await closeWithEscape();
});

test('furniture list menu on a row', async () => {
  await select(page, 'piece');
  expect(labels(await popupMenu(page, furnitureList.row(page, 'Bed'), { x: 20, y: 5 }))).toEqual([
    'Modify furniture...', 'Reset elevation', SEPARATOR, 'Sort by', 'Display column',
  ]);
  await closeWithEscape();
});

test('catalogue menu on a piece', async () => {
  await select(page, 'nothing');
  await catalog.piece(page, 'Bed').click();
  expect(labels(await popupMenu(page, catalog.piece(page, 'Bed'), { x: 5, y: 5 }))).toEqual(['Add to home', SEPARATOR, 'Import furniture...']);
  await closeWithEscape();
});

test('a menu entry acts', async () => {
  await select(page, 'piece');
  expect(await furnitureCount(page)).toBe(1);
  await popupMenu(page, plan.canvas(page), await planPoint(page, 200, 150));
  await chooseMenuItem(page, 'Delete selection');
  await expect.poll(() => furnitureCount(page)).toBe(0);
  await toolbarButtonStarting(page, 'Undo').click();
  await expect.poll(() => furnitureCount(page)).toBe(1);
});

test('a sub-menu entry acts', async () => {
  // "Name" is an entry of both "Sort by" and "Display column": choosing it in "Display column" hides the Name column, and choosing it again shows it
  await select(page, 'nothing');
  await expect(furnitureList.header(page, 'Name')).toHaveCount(1);
  for (const expected of [0, 1]) {
    await popupMenu(page, furnitureList.pane(page), await furnitureList.emptyPoint(page));
    await popupSubMenu(page, 'Display column');
    await chooseMenuItem(page, 'Name', 'Display column');
    await expect(furnitureList.header(page, 'Name')).toHaveCount(expected);
  }
});
