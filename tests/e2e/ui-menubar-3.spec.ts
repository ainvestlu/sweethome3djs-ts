// The menu bar, Task 2, the contents (docs/UI-INVENTORY.md "Menu bar", docs/superpowers/plans/2026-12-23-menu-bar.md Review Focus 3): the six menus hold the items of desktop Sweet Home 3D's menus that this
// page has, in their order, with the state each action has for nothing, a wall, a room and a piece selected; toggles are radio buttons and styles check boxes. The coverage of the toolbar and of the
// right-click menus and what the items do are in ui-menubar-4.spec.ts, the keyboard in ui-menubar-5.spec.ts, the roles in ui-menubar-6.spec.ts.
import { test, expect, type Page } from '@playwright/test';
import { buildSelectionHome, openBarMenu, openIn, openPopupMenus, rowText, select, type BarRow, type Selection } from './support/ui';

/** A row of a menu: its text (`rowText`) and whether it is enabled (`e`) or disabled (`d`) with nothing, a wall, a room and a piece selected; a separator is '-'. */
type Expected = readonly [text: string, states: string] | '-';

const SELECTIONS: readonly Selection[] = ['nothing', 'wall', 'room', 'piece'];

const SORT_LABELS = ['Name', 'Description', 'Creator', 'License', 'Width', 'Depth', 'Height', 'Abscissa', 'Ordinate', 'Elevation', 'Angle', 'Level', 'Model size', 'Color', 'Texture', 'Movability', 'Type', 'Visibility'];
const COLUMN_LABELS = ['Name [x]', 'Description', 'Creator', 'License', 'Width [x]', 'Depth [x]', 'Height [x]', 'Abscissa', 'Ordinate', 'Elevation', 'Angle', 'Level', 'Model size', 'Color', 'Texture', 'Movable', 'Door/Window', 'Visible [x]'];
const always = (labels: readonly string[]): Expected[] => labels.map((label) => [`> ${label}`, 'eeee']);

const FILE: Expected[] = [
  ['New', 'eeee'], ['Open...', 'eeee'], ['Open from computer...', 'eeee'], '-',
  ['Save  Ctrl+S', 'eeee'], ['Save as...', 'eeee'], ['Save to computer', 'eeee'], ['Export to AutoCAD (DXF)', 'eeee'], '-',
  ['Preferences...', 'eeee'],
];
const EDIT: Expected[] = [
  ["Can't Undo  Ctrl+Z", 'dddd'], ["Can't Redo  Ctrl+Y", 'dddd'], '-',
  ['Cut  Ctrl+X', 'deee'], ['Copy  Ctrl+C', 'deee'], ['Paste  Ctrl+V', 'dddd'], ['Paste to group', 'dddd'], ['Paste style', 'dddd'], '-',
  ['Delete selection', 'deee'], ['Select all', 'eeee'], ['Select all at all levels', 'dddd'],
];
const FURNITURE: Expected[] = [
  ['Add to home', 'dddd'], ['Add to group', 'dddd'], ['Modify furniture...', 'ddde'], ['Group furniture', 'dddd'], ['Ungroup furniture', 'dddd'], '-',
  ['Align or distribute furniture', 'dddd'],
  ...['Align on top', 'Align on bottom', 'Align on left', 'Align on right', 'Align on front side', 'Align on back side', 'Align on left side', 'Align on right side', 'Align side by side', 'Distribute horizontally', 'Distribute vertically']
    .map((label): Expected => [`> ${label}`, 'dddd']),
  ['Reset elevation', 'ddde'], '-',
  ['Import furniture...', 'eeee'], ['Import texture...', 'eeee'], '-',
  ['Sort by', 'eeee'], ...always(SORT_LABELS), '-', ['> Descending order', 'eeee'],
  ['Display column', 'eeee'], ...always(COLUMN_LABELS), '-',
  ['Export to CSV format...', 'eeee'], '-',
  ['Modify catalogue piece...', 'dddd'], ['Import into catalogue...', 'eeee'],
];
const PLAN: Expected[] = [
  ['Select [x]', 'eeee'], ['Pan', 'eeee'], ['Create walls', 'eeee'], ['Create rooms', 'eeee'], ['Create polylines', 'eeee'], ['Create dimensions', 'eeee'], ['Add texts', 'eeee'], '-',
  ['Disable magnetism', 'eeee'], ['Lock base plan', 'eeee'], ['Flip horizontally', 'deee'], ['Flip vertically', 'deee'], '-',
  ['Modify compass...', 'eeee'], ['Modify walls...', 'dedd'], ['Join walls', 'dddd'], ['Reverse walls direction', 'dedd'], ['Split wall', 'dedd'], ['Modify rooms...', 'dded'],
  ['Modify polylines...', 'dddd'], ['Modify dimensions...', 'dddd'], ['Modify texts...', 'dddd'],
  ['Modify text style', 'ddee'], ['> Increase size', 'ddee'], ['> Decrease size', 'ddee'], ['> Bold', 'ddee'], ['> Italic', 'ddee'], '-',
  ['Import background image...', 'eeee'], ['Hide background image', 'dddd'], ['Delete background image', 'dddd'], '-',
  ['Add level', 'eeee'], ['Add level at same elevation', 'eeee'], ['Modify selected level...', 'dddd'], ['Delete selected level', 'dddd'], '-',
  ['Zoom in', 'eeee'], ['Zoom out', 'eeee'],
];
const VIEW_3D: Expected[] = [
  ['Aerial view [x]', 'eeee'], ['Virtual visit', 'eeee'], ['Modify virtual visitor...', 'dddd'], ['Store point of view...', 'eeee'], ['Go to point of view', 'dddd'], ['Delete points of view...', 'dddd'], '-',
  ['Display all levels', 'dddd'], ['Display selected level [x]', 'dddd'], ['Modify 3D view...', 'eeee'],
];
const HELP: Expected[] = [['About...', 'eeee']];

/** The text of each row of `expected`, and the state of each of its items for the selection `index` (0 nothing, 1 wall, 2 room, 3 piece). */
const texts = (expected: readonly Expected[]): string[] => expected.map((row) => (row === '-' ? '-' : row[0]));
const states = (expected: readonly Expected[], index: number): string[] => expected.map((row) => (row === '-' ? '-' : row[1].charAt(index)));
const actual = (rows: readonly BarRow[]): string[] => rows.map((row) => ('separator' in row ? '-' : row.disabled ? 'd' : 'e'));

/** Opens each of `names` for each selection and compares its rows (texts, then states) with `expected`. */
async function expectMenus(page: Page, tables: readonly (readonly [name: string, expected: readonly Expected[]])[]): Promise<void> {
  for (const [index, selection] of SELECTIONS.entries()) {
    await select(page, selection);
    for (const [name, expected] of tables) {
      const rows = await openBarMenu(page, name);
      expect(rows.map(rowText), `${name}, ${selection}: the rows`).toEqual(texts(expected));
      expect(actual(rows), `${name}, ${selection}: enabled (e) and disabled (d)`).toEqual(states(expected, index));
      await page.keyboard.press('Escape');
      await expect(openPopupMenus(page)).toHaveCount(0);
    }
  }
}

test('menus File, Edit and Furniture: the items in order, with their states for nothing, a wall, a room and a piece', async ({ browser, baseURL }) => {
  const { page, guards } = await openIn(browser, baseURL, 'modern');
  try {
    await buildSelectionHome(page);
    await expectMenus(page, [['File', FILE], ['Edit', EDIT], ['Furniture', FURNITURE]]);
    await guards.expectClean();
  } finally {
    await page.context().close();
  }
});

test('menus Plan, 3D view and Help: the items in order, with their states for nothing, a wall, a room and a piece', async ({ browser, baseURL }) => {
  const { page, guards } = await openIn(browser, baseURL, 'modern');
  try {
    await buildSelectionHome(page);
    await expectMenus(page, [['Plan', PLAN], ['3D view', VIEW_3D], ['Help', HELP]]);
    await guards.expectClean();
  } finally {
    await page.context().close();
  }
});

test('the toggles are radio buttons, the styles check boxes and the other items plain items', async ({ browser, baseURL }) => {
  const { page, guards } = await openIn(browser, baseURL, 'modern');
  try {
    const rows = await openBarMenu(page, 'Plan');
    const role = (label: string): string | null => {
      const row = rows.find((found) => !('separator' in found) && found.label === label);
      return row !== undefined && !('separator' in row) ? row.role : null;
    };
    expect(role('Select')).toBe('menuitemradio');
    expect(role('Create walls')).toBe('menuitemradio');
    expect(role('Bold')).toBe('menuitemcheckbox');
    expect(role('Italic')).toBe('menuitemcheckbox');
    expect(role('Zoom in')).toBe('menuitem');
    expect(role('Modify text style')).toBe('menuitem');
    await page.keyboard.press('Escape');
    await guards.expectClean();
  } finally {
    await page.context().close();
  }
});
