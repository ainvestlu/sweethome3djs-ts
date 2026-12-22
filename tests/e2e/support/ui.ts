// What the interface-inventory specs share (docs/UI-INVENTORY.md, spec docs/superpowers/specs/2026-12-22-ui-inventory-design.md): the page opener, the small home
// they select from, and the toolbar's locators. A class name or an element structure is read only here, and only one the page's own code creates (HomePane.js).
import { expect, type Locator, type Page } from '@playwright/test';
import { attachGuards, EN_404_PATHS, type Guards } from './guards';
import { gotoEditor } from './scene-page';

/**
 * One entry of a menu (the application menu, a popup menu, the gear menu): its label and whether it can be chosen, or a separator. `checked` is present only on a
 * checkable entry of a popup menu (a radio or a check box: `li.checkable`), true when it is marked (`li.selected`); a plain entry has no `checked` key.
 */
export type MenuEntry = { readonly label: string; readonly enabled: boolean; readonly checked?: boolean } | { readonly separator: true };

/** What `select` can select: the wall, the room or the piece `buildSelectionHome` made. */
export type Selection = 'nothing' | 'wall' | 'room' | 'piece';

/** Opens the editor as `openEditor` does (`gotoEditor`), but with the lighting bar shown, and attaches the guards (the 404s of the en-US page allowed). */
export async function openUi(page: Page): Promise<Guards> {
  const guards = await attachGuards(page, EN_404_PATHS);
  await gotoEditor(page);
  return guards;
}

/**
 * Adds to the open home one wall (0,0)-(400,0), one room (0,0)-(400,0)-(400,300)-(0,300) and one piece of the default catalogue ("Bed"), leaves nothing selected and
 * the home unmodified.
 */
export async function buildSelectionHome(page: Page): Promise<void> {
  await page.evaluate(() => {
    const application = Reflect.get(window, 'application');
    const home = application.getHomes()[0];
    const pieces: { getName(): string }[] = [];
    for (const category of application.getUserPreferences().getFurnitureCatalog().getCategories()) pieces.push(...category.getFurniture());
    const bed = pieces.find((piece) => piece.getName() === 'Bed');
    if (bed === undefined) throw new Error('the default catalogue has no Bed');
    const Wall = Reflect.get(window, 'Wall');
    const Room = Reflect.get(window, 'Room');
    const HomePieceOfFurniture = Reflect.get(window, 'HomePieceOfFurniture');
    home.addWall(new Wall(0, 0, 400, 0, 10, 250));
    home.addRoom(new Room([[0, 0], [400, 0], [400, 300], [0, 300]]));
    const piece = new HomePieceOfFurniture(bed);
    piece.setX(200);
    piece.setY(150);
    home.addPieceOfFurniture(piece);
    home.setSelectedItems([]);
    home.setModified(false);
  });
}

/** Sets the selection of the home (setup: through the page's model, not the UI). */
export async function select(page: Page, what: Selection): Promise<void> {
  await page.evaluate((kind) => {
    const home = Reflect.get(window, 'application').getHomes()[0];
    const items = kind === 'wall' ? home.getWalls() : kind === 'room' ? home.getRooms() : kind === 'piece' ? home.getFurniture() : [];
    home.setSelectedItems(items.slice(0, 1));
  }, what);
}

/** The toolbar button whose tooltip is exactly `tooltip` (a tooltip that changes with the state, "Undo" / "Can't Undo", is matched by the string given). */
export function toolbarButton(page: Page, tooltip: string): Locator {
  return page.locator('#home-pane-toolbar').getByTitle(tooltip, { exact: true });
}

/** The toolbar's tooltips in order, '|' between two groups of buttons. */
export function toolbarTooltips(page: Page): Promise<readonly (string | '|')[]> {
  return page.locator('#home-pane-toolbar').evaluate((toolbar) => {
    const result: string[] = [];
    for (const group of Array.from(toolbar.children)) {
      if (result.length > 0) result.push('|');
      for (const button of Array.from(group.children)) result.push(button.getAttribute('title') ?? '');
    }
    return result;
  });
}

/** Asserts the button is shown, then that it is enabled or disabled (a button that is missing fails the first assertion, never the second). */
export async function expectButtonState(button: Locator, enabled: boolean): Promise<void> {
  await expect(button).toBeVisible();
  if (enabled) await expect(button).toBeEnabled();
  else await expect(button).toBeDisabled();
}

/** Asserts no dialog, no popup menu, and neither the lighting bar's gear menu nor its place panel is shown. */
export async function expectNothingOpen(page: Page): Promise<void> {
  await expect(page.locator('.dialog-container.visible')).toHaveCount(0);
  await expect(page.locator('.popup-menu.visible')).toHaveCount(0);
  await expect(lightingBar.gearMenu(page)).toBeHidden();
  await expect(lightingBar.placePanel(page)).toBeHidden();
}

/** Whether the home has unsaved changes. */
export function homeModified(page: Page): Promise<boolean> {
  return page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].isModified());
}

/** The toolbar button whose tooltip starts with `prefix` (for a tooltip that changes with the state: "Undo Cut", "Can't Undo"). */
export function toolbarButtonStarting(page: Page, prefix: string): Locator {
  return page.locator('#home-pane-toolbar').getByTitle(new RegExp(`^${prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`));
}

/** The number of pieces of furniture in the home. */
export function furnitureCount(page: Page): Promise<number> {
  return page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].getFurniture().length);
}

// The panes. Each is a locator of what the user sees: a field by its placeholder, a piece by its name, a column by its header.

/** The catalogue pane: the category selector, the search field, the list, a category's header, a piece by its name. */
export const catalog = {
  categorySelect: (page: Page): Locator => page.locator('#furniture-category-select'),
  categoryOption: (page: Page, name: string): Locator => page.locator('#furniture-category-select').getByRole('option', { name, exact: true }),
  searchField: (page: Page): Locator => page.getByPlaceholder('Search', { exact: true }),
  categoryHeader: (page: Page, name: string): Locator => page.locator('#furniture-catalog-list .furniture-category-label', { hasText: name }),
  piece: (page: Page, name: string): Locator => page.locator('#furniture-catalog-list .furniture').filter({ has: page.getByText(name, { exact: true }) }),
};

/** The furniture list: a column header by its text (Name, Width, Depth, Height, Visible) and the row of a piece of the home by its name. */
export const furnitureList = {
  header: (page: Page, name: string): Locator => page.locator('#furniture-view [header="true"] [cell="true"]', { hasText: name }),
  row: (page: Page, name: string): Locator => page.locator('#furniture-view [body="true"] [row="true"]').filter({ has: page.getByText(name, { exact: true }) }),
  pane: (page: Page): Locator => page.locator('#furniture-view'),
  /** A position of the pane just below its last row, where no row is drawn. */
  emptyPoint: async (page: Page): Promise<{ x: number; y: number }> => {
    const pane = await page.locator('#furniture-view').boundingBox();
    const last = await page.locator('#furniture-view [body="true"] [row="true"]').last().boundingBox();
    if (pane === null || last === null) throw new Error('the furniture list or its last row is not shown');
    const y = last.y + last.height + 15 - pane.y;
    if (y >= pane.height) throw new Error('no empty space below the last row of the furniture list');
    return { x: pane.width / 2, y };
  },
};

/** The plan pane's drawing and the 3D view's. */
export const plan = { canvas: (page: Page): Locator => page.locator('#home-plan canvas') };
export const view3D = { canvas: (page: Page): Locator => page.locator('#home-3D-view') };

/** The time and season bar over the 3D view. */
export const lightingBar = {
  time: (page: Page): Locator => page.getByRole('slider', { name: 'Time of day' }),
  date: (page: Page): Locator => page.getByRole('slider', { name: 'Date' }),
  placeButton: (page: Page): Locator => page.getByRole('button', { name: /^Location/ }),
  placePanel: (page: Page): Locator => page.getByRole('group', { name: 'Location' }),
  gearButton: (page: Page): Locator => page.getByRole('button', { name: 'Light settings' }),
  gearMenu: (page: Page): Locator => page.getByRole('group', { name: 'Light settings' }),
  /** The gear menu's entries in order, as the user reads them: each group's name, then its options and buttons. */
  gearEntries: (page: Page): Promise<readonly string[]> =>
    page.getByRole('group', { name: 'Light settings' }).evaluate((menu) =>
      Array.from(menu.querySelectorAll('legend, .lighting-bar-option-text, button')).map((element) => (element.textContent ?? '').trim())),
};

// The popup menus (JSPopupMenu, toolkit.js): four `.popup-menu` elements always exist, one is open with the class `visible`; its `ul.items` holds one `li.item` per entry
// (label in its last `span`, a nested `ul` for a sub-menu), `li.separator` between groups and a first `li.back` (the "×" for touch screens), which is not an entry.
// The page leaves a disabled action out of a menu, so every entry listed is one that can be chosen.

/** The plan canvas position (relative to its top left corner) of the model point (x, y) in centimetres, as the plan draws it now. */
export function planPoint(page: Page, x: number, y: number): Promise<{ x: number; y: number }> {
  return page.evaluate(([modelX, modelY]) => {
    const application = Reflect.get(window, 'application');
    const view = application.getHomeController(application.getHomes()[0]).getPlanController().getView();
    const bounds = view.canvas.getBoundingClientRect();
    return { x: view.convertXModelToScreen(modelX) - bounds.left, y: view.convertYModelToScreen(modelY) - bounds.top };
  }, [x, y]);
}

/** A position of the plan canvas where nothing is drawn (its bottom right corner area). */
export async function planEmptyPoint(page: Page): Promise<{ x: number; y: number }> {
  const box = await plan.canvas(page).boundingBox();
  if (box === null) throw new Error('the plan canvas is not shown');
  return { x: box.width - 30, y: box.height - 30 };
}

/**
 * The entries of the open popup menu, or, with `subMenu`, of the sub-menu of that entry (opened by a click on it, which must show it). Every entry (label) and every
 * separator returned is shown, and a marked entry without an icon shows its "✓". Separators are `{ separator: true }`.
 */
async function openMenuEntries(page: Page, subMenu?: string): Promise<readonly MenuEntry[]> {
  const menu = page.locator('.popup-menu.visible');
  await expect(menu).toBeVisible();
  if (subMenu !== undefined) {
    const entry = menu.locator('li.item.sub-menu > span').filter({ hasText: new RegExp(`^${subMenu.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) });
    await entry.click();
    await expect(entry.locator('xpath=..').locator(':scope > ul.items')).toBeVisible();
  }
  return menu.evaluate((root, subMenuLabel) => {
    const shown = (element: Element): boolean => element.checkVisibility({ visibilityProperty: true });
    let list: Element | undefined = root.querySelector('ul.items') ?? undefined;
    if (subMenuLabel !== undefined) {
      const owner = Array.from(root.querySelectorAll('li.item.sub-menu')).filter((item) => Array.from(item.children).some((child) => child.tagName === 'SPAN' && child.textContent?.trim() === subMenuLabel))[0];
      list = owner?.querySelector(':scope > ul.items') ?? undefined;
    }
    if (list === undefined) throw new Error('the menu has no such list');
    return Array.from(list.children).filter((item) => !item.classList.contains('back')).map((item) => {
      if (!shown(item)) throw new Error(`a menu entry is not shown: ${item.textContent}`);
      if (item.classList.contains('separator')) return { separator: true as const };
      const spans = Array.from(item.children).filter((child) => child.tagName === 'SPAN');
      const label = spans[spans.length - 1];
      if (label === undefined || !shown(label)) throw new Error(`a menu entry has no shown label: ${item.textContent}`);
      const text = label.textContent?.trim() ?? '';
      if (!item.classList.contains('checkable')) return { label: text, enabled: true };
      const checked = item.classList.contains('selected');
      const mark = spans.length > 1 ? spans[0] : undefined;
      if (checked && mark !== undefined && (!shown(mark) || mark.textContent !== '\u2713')) throw new Error(`the marked entry "${text}" shows no check mark`);
      return { label: text, enabled: true, checked };
    });
  }, subMenu);
}

/** Right-clicks `target` (at `position` in it, its centre by default), waits for the popup menu and returns its entries in order (a sub-menu as its label only). */
export async function popupMenu(page: Page, target: Locator, position?: { x: number; y: number }): Promise<readonly MenuEntry[]> {
  await target.click({ button: 'right', position });
  return openMenuEntries(page);
}

/** The entries of the sub-menu `label` of the open popup menu (a click on that entry opens it); the menu stays open. */
export function popupSubMenu(page: Page, label: string): Promise<readonly MenuEntry[]> {
  return openMenuEntries(page, label);
}

/** Clicks the shown entry `label` of the open popup menu (a sub-menu's too, when it is open); the menu closes. */
export async function chooseMenuItem(page: Page, label: string): Promise<void> {
  await page.locator('.popup-menu.visible li.item > span:visible').filter({ hasText: new RegExp(`^${label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) }).click();
  await expect(page.locator('.popup-menu.visible')).toHaveCount(0);
}
