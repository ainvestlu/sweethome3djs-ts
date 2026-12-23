// What the interface-inventory specs share (docs/UI-INVENTORY.md, spec docs/superpowers/specs/2026-12-22-ui-inventory-design.md): the page opener, the small home
// they select from, and the toolbar's locators. A class name or an element structure is read only here, and only one the page's own code creates (HomePane.js).
import { expect, type Browser, type Locator, type Page } from '@playwright/test';
import { attachGuards, EN_404_PATHS, type GuardOptions, type Guards } from './guards';
import { gotoEditor } from './scene-page';

/**
 * One entry of a menu (the application menu, a popup menu, the gear menu): its label and whether it can be chosen, or a separator. `checked` is present only on a
 * checkable entry of a popup menu (a radio or a check box: `li.checkable`), true when it is marked (`li.selected`); a plain entry has no `checked` key.
 * `enabled` is always true: the page leaves a disabled action out of its menus, so every entry listed is one that can be chosen.
 */
export type MenuEntry = { readonly label: string; readonly enabled: boolean; readonly checked?: boolean } | { readonly separator: true };

/** `text` with every character that means something in a regular expression escaped. */
function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** The regular expression that matches `text` exactly (the whole string, every special character literal). */
export function exact(text: string): RegExp {
  return new RegExp(`^${escapeRegExp(text)}$`);
}

/** What `select` can select: the wall, the room or the piece `buildSelectionHome` made. */
export type Selection = 'nothing' | 'wall' | 'room' | 'piece';

/**
 * Opens the editor as `openEditor` does (`gotoEditor`), but with the lighting bar shown, and attaches the guards (the 404s of the en-US page allowed). The page starts in
 * the Legacy menu mode, as the whole suite does; `{ menus: 'modern' }` starts it in Modern (the menu bar).
 */
export async function openUi(page: Page, options: GuardOptions = {}): Promise<Guards> {
  const guards = await attachGuards(page, EN_404_PATHS, options);
  // every ui spec records the browser's own dialogs: one nobody expected fails the guard instead of being dismissed silently
  watchNativeDialogs(page, guards);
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

/** Asserts the button is shown (not hidden, not transparent), then that it is enabled or disabled (a button that is missing fails the first assertion, never the second). */
export async function expectButtonState(button: Locator, enabled: boolean): Promise<void> {
  await expectShown(button, 'the button');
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
  return page.locator('#home-pane-toolbar').getByTitle(new RegExp(`^${escapeRegExp(prefix)}`));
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
  /** Every row of the list (a piece's row, whatever its name). */
  rows: (page: Page): Locator => page.locator('#furniture-view [body="true"] [row="true"]'),
  /** A position of the pane just below its last row, where no row is drawn. */
  emptyPoint: async (page: Page): Promise<{ x: number; y: number }> => {
    const pane = await furnitureList.pane(page).boundingBox();
    const last = await furnitureList.rows(page).last().boundingBox();
    if (pane === null || last === null) throw new Error('the furniture list or its last row is not shown');
    const y = last.y + last.height + 15 - pane.y;
    if (y >= pane.height) throw new Error('no empty space below the last row of the furniture list');
    return { x: pane.width / 2, y };
  },
};

/** The plan pane's drawing and the 3D view's. */
export const plan = {
  canvas: (page: Page): Locator => page.locator('#home-plan canvas'),
  /** The drop-down list of the home's levels over the plan (`<select id="level-selector">`, dev/index.html): the page shows it once the home has two levels. */
  levelSelector: (page: Page): Locator => page.locator('#level-selector'),
};
export const view3D = { canvas: (page: Page): Locator => page.locator('#home-3D-view') };

/** The time and season bar over the 3D view. */
export const lightingBar = {
  time: (page: Page): Locator => page.getByRole('slider', { name: 'Time of day' }),
  date: (page: Page): Locator => page.getByRole('slider', { name: 'Date' }),
  placeButton: (page: Page): Locator => page.getByRole('button', { name: /^Location/ }),
  placePanel: (page: Page): Locator => page.getByRole('group', { name: 'Location' }),
  gearButton: (page: Page): Locator => page.getByRole('button', { name: 'Light settings' }),
  gearMenu: (page: Page): Locator => page.getByRole('group', { name: 'Light settings' }),
  /** The gear menu's entries in order, as the user reads them: each group's name, then its options and buttons. It throws on an entry that is not shown (hidden, or at opacity 0). */
  gearEntries: (page: Page): Promise<readonly string[]> =>
    page.getByRole('group', { name: 'Light settings' }).evaluate((menu) =>
      Array.from(menu.querySelectorAll('legend, .lighting-bar-option-text, button')).map((element) => {
        const text = (element.textContent ?? '').trim();
        if (!element.checkVisibility({ visibilityProperty: true, opacityProperty: true })) throw new Error(`a gear menu entry is not shown: ${text}`);
        return text;
      })),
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
    const entry = menu.locator('li.item.sub-menu > span').filter({ hasText: exact(subMenu) });
    await entry.click();
    await expect(entry.locator('xpath=..').locator(':scope > ul.items')).toBeVisible();
  }
  return menu.evaluate((root, subMenuLabel) => {
    const shown = (element: Element): boolean => element.checkVisibility({ visibilityProperty: true, opacityProperty: true });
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

/**
 * Clicks the shown entry `label` of the open popup menu; the menu closes. Two click-opened sub-menus can both show an entry of the same label ("Name" in "Sort by" and in
 * "Display column"): give `subMenu` (the label of the entry that owns the sub-menu, which must be open) to click that sub-menu's entry only.
 */
export async function chooseMenuItem(page: Page, label: string, subMenu?: string): Promise<void> {
  const menu = page.locator('.popup-menu.visible');
  const scope = subMenu === undefined
    ? menu.locator('li.item > span:visible')
    : menu.locator('li.item.sub-menu').filter({ has: page.locator(':scope > span').filter({ hasText: exact(subMenu) }) }).locator(':scope > ul.items > li.item > span:visible');
  await scope.filter({ hasText: exact(label) }).click();
  await expect(menu).toHaveCount(0);
}

// The dialogs (JSDialog, toolkit.js): `.dialog-container` is shown with the class `visible`, its title is the `.title` span, its buttons are the OK / Cancel buttons of the
// `.dialog-buttons` panel. A field has no `for`/`id` link to its label: the label is a text of the template (dev/index.html `*-dialog-template`), and the field is the first
// control inside that text's own `<label>` or the `<label>` around it (a check box, a radio button), or else the first control after it in the document.

/** The open dialog whose title is exactly `title`. */
export function dialogByTitle(page: Page, title: string): Locator {
  return page.locator('.dialog-container.visible').filter({ has: page.locator('.title').filter({ hasText: exact(title) }) });
}

const CONTROL = 'self::input or self::select or self::textarea or self::button';

function labelPattern(label: string, occurrence: number, root: string): string {
  if (label.includes('"')) throw new Error(`a label with a double quote: ${label}`);
  return `(${root}//*[text()[normalize-space(.)="${label}" or normalize-space(.)="${label}:"]])[${occurrence + 1}]`;
}

/**
 * The element that carries the text of the label `label` in `dialog` (the span or the label that holds the words). `label` is the text as shown, with or without its colon.
 * When the same text appears several times in the dialog ("X (cm):" for the start and the end point), `occurrence` (0 for the first, in document order, which no CSS can change)
 * picks one.
 */
export function labelOf(dialog: Locator, label: string, occurrence = 0): Locator {
  return dialog.locator(`xpath=${labelPattern(label, occurrence, '.')}`);
}

/**
 * The control the label `label` names in `dialog`: the input, select, text area or button (a check box or a radio button when the label wraps one or sits in one). It is the
 * first control inside or around the label's own `<label>`, else the first control after the label's text with no other text between them: a label whose control is missing
 * names nothing (the locator matches no element) instead of taking the next field. `label` and `occurrence` as for `labelOf`. It is a locator: assert it is shown before reading it.
 */
export function fieldByLabel(dialog: Locator, label: string, occurrence = 0): Locator {
  const anchor = labelPattern(label, occurrence, '.');
  const inside = `descendant::*[${CONTROL}]`;
  const wrapper = `ancestor::label[1]/descendant::*[${CONTROL}]`;
  // the first control after the label's text that is not the check box or radio button of a label of its own, kept only when there is no text after the label (other than a button's or an option's) or the first one comes after that control
  const control = `following::*[${CONTROL}][not(ancestor::label)][1]`;
  const nextText = 'following::text()[normalize-space(.)!=""][not(parent::button or parent::option)][1]';
  const next = `${anchor}[not(${nextText}) or not(count(${nextText} | ${control}/preceding::text()) = count(${control}/preceding::text()))]/${control}`;
  return dialog.locator(`xpath=(${anchor}/${inside} | ${anchor}/${wrapper} | ${next})[1]`);
}

/** Asserts `target` is shown to the user: not removed, not `display: none`, not `visibility: hidden`, not at opacity 0 (Playwright counts opacity 0 as visible). */
export async function expectShown(target: Locator, what = 'the control'): Promise<void> {
  await expect(target, `${what} is not shown`).toBeVisible();
  await expect.poll(() => target.evaluate((element) => element.checkVisibility({ visibilityProperty: true, opacityProperty: true })), `${what} is not shown (opacity)`).toBe(true);
}

/** The text input that follows `field` (a radio button whose label is followed by its number field: "X axis (°):"). */
export function inputAfter(field: Locator): Locator {
  return field.locator('xpath=following::input[@type="text"][1]');
}

/** The "+" and "-" step buttons of a number field, the two buttons that follow it. */
export function steppers(field: Locator): Locator {
  return field.locator('xpath=following-sibling::button');
}

/**
 * Asserts a number field's two step buttons are shown (not hidden, not transparent), read "+" and "-", and are enabled (`enabled` true, the default: the field is on) or
 * disabled (the field is off: the page disables the spinner's input and both buttons together).
 */
export async function expectSteppers(field: Locator, enabled = true): Promise<void> {
  const buttons = steppers(field);
  await expect(buttons).toHaveCount(2);
  await expectShown(buttons.nth(0), 'the "+" step button');
  await expectShown(buttons.nth(1), 'the "-" step button');
  await expect(buttons).toHaveText(['+', '-']);
  for (const i of [0, 1]) {
    if (enabled) await expect(buttons.nth(i), `step button ${i + 1} is enabled`).toBeEnabled();
    else await expect(buttons.nth(i), `step button ${i + 1} is disabled`).toBeDisabled();
  }
}

/**
 * What the user sees of a field, after asserting it is shown (not hidden, not transparent): "checked" or "unchecked" for a check box or a radio button, the selected option's text for a select, "button"
 * for a button, else the text typed in it.
 */
export async function fieldValue(field: Locator): Promise<string> {
  await expectShown(field);
  return field.evaluate((element) => {
    if (element instanceof HTMLSelectElement) return element.selectedOptions[0]?.text ?? '';
    if (element instanceof HTMLButtonElement) return 'button';
    if (element instanceof HTMLInputElement && (element.type === 'checkbox' || element.type === 'radio')) return element.checked ? 'checked' : 'unchecked';
    if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) return element.value;
    throw new Error(`not a field: ${element.tagName}`);
  });
}

/** Clicks the dialog's OK or Cancel button and waits until the dialog is hidden (it fades out for about 500 ms). */
export async function closeDialog(dialog: Locator, button: 'OK' | 'Cancel'): Promise<void> {
  const target = button === 'OK' ? okButton(dialog) : cancelButton(dialog);
  await expect(target).toBeVisible();
  await expect(target).toHaveText(button);
  await target.click();
  await expect(dialog).toBeHidden();
}

/** Setup: adds to the home a label "Kitchen" (100,-100), a polyline (200,-100)-(350,-100) and a dimension line (0,400)-(400,400) with an offset of 50; nothing selected, home unmodified. */
export async function addAnnotations(page: Page): Promise<void> {
  await page.evaluate(() => {
    const home = Reflect.get(window, 'application').getHomes()[0];
    home.addLabel(new (Reflect.get(window, 'Label'))('Kitchen', 100, -100));
    home.addPolyline(new (Reflect.get(window, 'Polyline'))([[200, -100], [350, -100]]));
    home.addDimensionLine(new (Reflect.get(window, 'DimensionLine'))(0, 400, 400, 400, 50));
    home.setSelectedItems([]);
    home.setModified(false);
  });
}

/** Setup: nothing selected, home unmodified (after an OK and its undo). */
export async function markUnmodified(page: Page): Promise<void> {
  await page.evaluate(() => {
    const home = Reflect.get(window, 'application').getHomes()[0];
    home.setSelectedItems([]);
    home.setModified(false);
  });
}

/** An open dialog, as `dialogByTitle` finds it. */
export type Dialog = Locator;

/**
 * A field of a dialog as the inventory lists it: its label as shown, which occurrence of that text it is (0 = the first), what it shows at the start, and whether it can be
 * used then ('on') or is disabled ('off').
 */
export type Field = readonly [label: string, occurrence: number, start: string, state: 'on' | 'off'];

/** The labels of a dialog's buttons when they are not "OK" and "Cancel": the answer that applies (`.dialog-ok-button`), the one that cancels (`.dialog-cancel-button`) and, between them, an extra button. */
interface ButtonLabels { readonly ok: string; readonly cancel: string; readonly middle?: string }

/** The dialog's own chrome: its close "×" and its buttons (OK and Cancel unless `labels` says otherwise), each shown. */
export async function expectDialogChrome(dialog: Dialog, labels: ButtonLabels = { ok: 'OK', cancel: 'Cancel' }): Promise<void> {
  const close = closeButton(dialog);
  await expectShown(close, 'the close button');
  await expect(close).toHaveText('\u00d7');
  for (const [text, button] of [[labels.ok, okButton(dialog)], [labels.cancel, cancelButton(dialog)]] as const) {
    await expectShown(button, `the ${text} button`);
    await expect(button).toHaveText(text);
  }
  if (labels.middle !== undefined) {
    const middle = dialogButtons(dialog).filter({ hasText: labels.middle });
    await expectShown(middle, `the ${labels.middle} button`);
    await expect(middle).toHaveText(labels.middle);
  }
}

/** Asserts the dialog's chrome and, for every field of `fields`, that its label is shown, that it shows its starting value (shown first) and that it is enabled or disabled as listed. */
export async function expectFields(dialog: Dialog, fields: readonly Field[]): Promise<void> {
  await expectDialogChrome(dialog);
  await expectFieldList(dialog, fields);
}

/** As `expectFields`, without the dialog's chrome (a wizard has no OK and Cancel). */
export async function expectFieldList(dialog: Dialog, fields: readonly Field[]): Promise<void> {
  for (const [label, occurrence, start, state] of fields) {
    await expectShown(labelOf(dialog, label, occurrence), `the label "${label}" (${occurrence})`);
    const field = fieldByLabel(dialog, label, occurrence);
    expect(await fieldValue(field), `${label} (${occurrence})`).toBe(start);
    if (state === 'on') await expect(field, `${label} (${occurrence}) is enabled`).toBeEnabled();
    else await expect(field, `${label} (${occurrence}) is disabled`).toBeDisabled();
  }
}

/** A button of a template slot (`data-name`), such as the colour and texture buttons of the wall, room and furniture dialogs; it is one that the dialog's own JavaScript fills. */
export function slotButton(dialog: Dialog, slot: string): Locator {
  return dialog.locator(`[data-name="${slot}"] button`);
}

/** Asserts each template slot of `slots` holds one shown button, enabled or disabled as given (`[slot, 'on' | 'off']`). */
export async function expectSlotButtons(dialog: Dialog, slots: readonly (readonly [slot: string, state: 'on' | 'off'])[]): Promise<void> {
  for (const [slot, state] of slots) {
    const button = slotButton(dialog, slot);
    await expect(button, slot).toHaveCount(1);
    await expectShown(button, `the button of ${slot}`);
    if (state === 'on') await expect(button, slot).toBeEnabled();
    else await expect(button, slot).toBeDisabled();
  }
}

/**
 * Opens the choice panel of the combo box (Pattern, Arrows, Join style, Dash style) whose label is `label`, asserts every choice of the panel is shown, that there are
 * `choices` of them, closes it with Escape (the dialog stays open) and asserts it is hidden.
 */
export async function expectChoicePanel(dialog: Dialog, label: string, choices: number): Promise<void> {
  const button = fieldByLabel(dialog, label);
  await expectShown(button, label);
  const panel = button.locator('xpath=following-sibling::div[contains(concat(" ", normalize-space(@class), " "), " selection-panel ")]');
  await expect(panel).toBeHidden();
  await button.click();
  await expect(panel).toBeVisible();
  const items = panel.locator(':scope > div');
  await expect(items).toHaveCount(choices);
  for (let i = 0; i < choices; i++) await expectShown(items.nth(i), `choice ${i + 1} of ${label}`);
  await dialog.page().keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(dialog).toBeVisible();
}

/** Asserts each text is shown in the dialog (a section title, a button's label): visible and not transparent. */
export async function expectTexts(dialog: Dialog, texts: readonly string[]): Promise<void> {
  for (const text of texts) await expectShown(dialog.getByText(text, { exact: true }).first(), text);
}

/**
 * The Cancel test and the OK test of one field: with `open` (which opens the dialog and returns it), set `typed` in the field `label`, Cancel, the item is read back as `before`
 * and the home is unmodified; open again, set it, OK, the item reads `after` and the home is modified; the toolbar's Undo puts it back to `before`.
 */
export async function cancelThenOk(page: Page, open: () => Promise<Dialog>, label: string, typed: string, read: () => Promise<string | number>, before: string | number, after: string | number): Promise<void> {
  await markUnmodified(page);
  expect(await read()).toEqual(before);
  const cancelled = await open();
  await fieldByLabel(cancelled, label).fill(typed);
  await closeDialog(cancelled, 'Cancel');
  expect(await read()).toEqual(before);
  expect(await homeModified(page)).toBe(false);
  const confirmed = await open();
  await fieldByLabel(confirmed, label).fill(typed);
  await closeDialog(confirmed, 'OK');
  await expect.poll(read).toEqual(after);
  expect(await homeModified(page)).toBe(true);
  await toolbarButtonStarting(page, 'Undo').click();
  await expect.poll(read).toEqual(before);
  await markUnmodified(page);
}

/** The compass dialog's preview of the north direction (a canvas the template names `compass-preview`). */
export function compassPreview(dialog: Dialog): Locator {
  return dialog.locator('canvas[data-name="compass-preview"]');
}

/** The level dialog's summary table: its header cells and the cells of each row (`table[data-name="levels-table"]`, the template's own). */
export function levelsTable(dialog: Dialog): { headers: Locator; rows: Locator; cells: (row: number) => Locator } {
  const table = dialog.locator('table[data-name="levels-table"]');
  const rows = table.locator('tbody tr');
  return { headers: table.locator('thead th'), rows, cells: (row) => rows.nth(row).locator('td') };
}

/** The level dialog's two buttons that move the level up or down the list (the template names them; they carry an icon and no text). */
export function elevationIndexButtons(dialog: Dialog): { increase: Locator; decrease: Locator } {
  return { increase: dialog.locator('button[name="increase-elevation-index-button"]'), decrease: dialog.locator('button[name="decrease-elevation-index-button"]') };
}

/** Clicks the dialog's close "×" and waits until the dialog is hidden. */
export async function closeWithX(dialog: Dialog): Promise<void> {
  const close = closeButton(dialog);
  await expectShown(close, 'the close button');
  await close.click();
  await expect(dialog).toBeHidden();
}

/** Opens the wall dialog: the wall selected, a double-click on it in the plan. */
export async function openWallDialog(page: Page): Promise<Dialog> {
  await select(page, 'wall');
  await plan.canvas(page).dblclick({ position: await planPoint(page, 100, 0) });
  const dialog = dialogByTitle(page, 'Modify walls');
  await expect(dialog).toBeVisible();
  return dialog;
}

/** Opens the furniture dialog of the Bed: the piece selected, a double-click on its row in the furniture list. */
export async function openPieceDialog(page: Page): Promise<Dialog> {
  await select(page, 'piece');
  await furnitureList.row(page, 'Bed').dblclick();
  const dialog = dialogByTitle(page, 'Modify furniture');
  await expect(dialog).toBeVisible();
  return dialog;
}

/** Opens "Modify 3D view" from the 3D view's menu. */
export async function open3DViewDialog(page: Page): Promise<Dialog> {
  await popupMenu(page, view3D.canvas(page));
  await chooseMenuItem(page, 'Modify 3D view...');
  const dialog = dialogByTitle(page, 'Modify 3D view');
  await expect(dialog).toBeVisible();
  return dialog;
}

/** Opens the dialog titled `title` of the item drawn at the model point (x, y) of the plan, by a double-click on it (nothing selected first). */
export async function openByDoubleClick(page: Page, title: string, x: number, y: number): Promise<Dialog> {
  await select(page, 'nothing');
  await plan.canvas(page).dblclick({ position: await planPoint(page, x, y) });
  const dialog = dialogByTitle(page, title);
  await expect(dialog).toBeVisible();
  return dialog;
}

/**
 * Setup: adds the default catalogue's "Mannequin" (a deformable model) to the open home at (600, 150), selects it and leaves the home unmodified. The furniture dialog of a
 * deformable piece shows the button that opens the model transformations dialog.
 */
export async function addMannequin(page: Page): Promise<void> {
  await page.evaluate(() => {
    const application = Reflect.get(window, 'application');
    const home = application.getHomes()[0];
    const pieces: { getName(): string }[] = [];
    for (const category of application.getUserPreferences().getFurnitureCatalog().getCategories()) pieces.push(...category.getFurniture());
    const mannequin = pieces.find((piece) => piece.getName() === 'Mannequin');
    if (mannequin === undefined) throw new Error('the default catalogue has no Mannequin');
    const piece = new (Reflect.get(window, 'HomePieceOfFurniture'))(mannequin);
    piece.setX(600);
    piece.setY(150);
    home.addPieceOfFurniture(piece);
    home.setSelectedItems([piece]);
    home.setModified(false);
  });
}

/** The parts of the model transformations dialog ("Modify deformation", `JSViewFactory.js`): its explanation, the model preview, the reset and view buttons and the preset shapes list. */
export function modelTransformations(dialog: Dialog): { explanation: Locator; canvas: Locator; reset: Locator; presets: Locator; front: Locator; side: Locator; top: Locator } {
  return {
    explanation: dialog.locator('[data-name="label-panel"]'),
    canvas: dialog.locator('[data-name="preview-panel"] canvas'),
    reset: dialog.getByRole('button', { name: 'Reset shape', exact: true }),
    presets: fieldByLabel(dialog, 'Preset shapes:'),
    front: dialog.getByRole('button', { name: 'Front view', exact: true }),
    side: dialog.getByRole('button', { name: 'Side view', exact: true }),
    top: dialog.getByRole('button', { name: 'Top view', exact: true }),
  };
}

/** What a combo box (Pattern, Arrows, Join style, Dash style) shows of its current choice: the preview inside its button (the page fills it). */
function comboPreview(button: Locator): Locator {
  return button.locator('.preview');
}

/** The image a combo box's preview shows, read from the inline style the page's code sets on it (`background-image: url("...")`), not from the computed style. */
export function comboImage(button: Locator): Promise<string> {
  return comboPreview(button).evaluate((preview) => {
    if (!(preview instanceof HTMLElement)) throw new Error('the combo box preview is not an HTML element');
    return preview.style.backgroundImage;
  });
}

/** The wall dialog's two "Modify baseboard..." buttons, the left side's and the right side's. */
export function baseboardButtons(dialog: Dialog): { left: Locator; right: Locator } {
  const buttons = dialog.getByRole('button', { name: 'Modify baseboard...' });
  return { left: buttons.first(), right: buttons.last() };
}

// The home and program dialogs, the pickers and the confirmations (docs/UI-INVENTORY.md, "Dialogs: home and program", "Pickers", "Confirmations").

/** The control of a dialog template that has the given `name` attribute (dev/index.html): for a control whose label text shares its parent with other controls ("Icon size:"). */
export function fieldByName(dialog: Dialog, name: string): Locator {
  return dialog.locator(`[name="${name}"]`);
}

/** The body of a dialog: the message of a confirmation or the content of a message dialog. */
export function dialogBody(dialog: Dialog): Locator {
  return dialog.locator('.dialog-body');
}

/** Asserts every element `locator` matches is shown (not removed, hidden or transparent), and that there are `count` of them (every one is read, not a sample). */
export async function expectAllShown(locator: Locator, count: number, what: string): Promise<void> {
  await expect(locator, `${what}: how many`).toHaveCount(count);
  const hidden = await locator.evaluateAll((elements) => elements.filter((element) => !element.checkVisibility({ visibilityProperty: true, opacityProperty: true })).length);
  expect(hidden, `${what}: how many are not shown`).toBe(0);
}

/** A value of the inline style the page's JavaScript sets on an element (`element.style`), not the computed style. */
export function inlineStyle(target: Locator, property: 'backgroundColor' | 'backgroundImage'): Promise<string> {
  return target.evaluate((element, name) => {
    if (!(element instanceof HTMLElement)) throw new Error('not an HTML element');
    return element.style[name];
  }, property);
}

/** What a colour button (the slot's button) shows: the inline background colour of its preview. */
export function buttonColor(dialog: Dialog, slot: string): Promise<string> {
  return inlineStyle(slotButton(dialog, slot).locator('.color-preview'), 'backgroundColor');
}

/** What a texture button shows: the inline background image of its preview ("none" without a texture). */
export function buttonTexture(dialog: Dialog, slot: string): Promise<string> {
  return inlineStyle(slotButton(dialog, slot).locator('.texture-preview'), 'backgroundImage');
}

/** The parts of the colour picker dialog (`ColorButton.js`): the swatches, the hexadecimal field, the custom colour preview with the browser's own colour input, the current colour and the recent colours. */
export function colorChooser(dialog: Dialog): { tiles: Locator; selectedTiles: Locator; hex: Locator; customPreview: Locator; nativeInput: Locator; currentPreview: Locator; recentTiles: Locator } {
  const chooser = dialog.locator('.color-chooser');
  return {
    tiles: chooser.locator('.picker > div'),
    selectedTiles: chooser.locator('.picker > div.selected'),
    hex: chooser.locator('.custom-color-editor input[type="text"]'),
    customPreview: chooser.locator('.custom-color-preview'),
    nativeInput: chooser.locator('.custom-color-preview input[type="color"]'),
    currentPreview: chooser.locator('.current-color-preview'),
    recentTiles: chooser.locator('.recent-colors > div'),
  };
}

/** The parts of the texture picker dialog (`TextureChoiceComponent.js`): the search field, the catalogue items, the recent textures, the preview of the selected texture. */
export function textureChooser(dialog: Dialog): { search: Locator; items: Locator; selectedItems: Locator; recentItems: Locator; preview: Locator } {
  return {
    search: dialog.locator('.texture-search input'),
    items: dialog.locator('.texture-catalog-list .item'),
    selectedItems: dialog.locator('.texture-catalog-list .item.selected'),
    recentItems: dialog.locator('.recent-textures .item'),
    preview: dialog.locator('.selected-texture-preview > div'),
  };
}

/** The list of materials of the furniture materials dialog (`ModelMaterialsComponent.js`): one entry per material, the selected one has the class the page sets. */
export function materialsList(dialog: Dialog): { items: Locator; selected: Locator; canvas: Locator } {
  return {
    items: dialog.locator('[data-name="materials-list"] > div'),
    selected: dialog.locator('[data-name="materials-list"] > div.selected'),
    canvas: dialog.locator('[data-name="preview-panel"] canvas'),
  };
}

/** What a native browser dialog (alert, confirm, prompt) said. */
interface NativeDialog { readonly type: string; readonly message: string; readonly defaultValue: string }

/**
 * Installs the page's one handler of native dialogs and returns the function that expects one: `expectNative(answer, act, promptText?)` runs `act` (which opens the dialog),
 * answers the dialog that comes ('accept' with `promptText` for a prompt, or 'dismiss') and returns what it said. A dialog nobody expected goes to `guards.dialogs` (the guard
 * fails the test) and is dismissed. Waits for the dialog: `act` that opens none fails.
 */
export function watchNativeDialogs(page: Page, guards: Guards): (answer: 'accept' | 'dismiss', act: () => Promise<void>, promptText?: string) => Promise<NativeDialog> {
  const installed = nativeWatchers.get(page);
  if (installed !== undefined) return installed;
  const waiting: { want?: { answer: 'accept' | 'dismiss'; promptText?: string; seen?: NativeDialog } } = {};
  page.on('dialog', async (dialog) => {
    const want = waiting.want;
    if (want === undefined) {
      guards.dialogs.push(`${dialog.type()}: ${dialog.message()}`);
      await dialog.dismiss();
      return;
    }
    waiting.want = undefined;
    want.seen = { type: dialog.type(), message: dialog.message(), defaultValue: dialog.defaultValue() };
    if (want.answer === 'accept') await dialog.accept(want.promptText);
    else await dialog.dismiss();
  });
  const expectNative = async (answer: 'accept' | 'dismiss', act: () => Promise<void>, promptText?: string): Promise<NativeDialog> => {
    const want: { answer: 'accept' | 'dismiss'; promptText?: string; seen?: NativeDialog } = { answer, promptText };
    waiting.want = want;
    try {
      await act();
      await expect.poll(() => want.seen, 'a native browser dialog came').not.toBeUndefined();
    } finally {
      // a dialog that came after a failed `act` is nobody's expected one: it reaches the guard
      waiting.want = undefined;
    }
    const seen = want.seen;
    if (seen === undefined) throw new Error('no native dialog came');
    return seen;
  };
  nativeWatchers.set(page, expectNative);
  return expectNative;
}

type NativeExpecter = (answer: 'accept' | 'dismiss', act: () => Promise<void>, promptText?: string) => Promise<NativeDialog>;
const nativeWatchers = new WeakMap<Page, NativeExpecter>();

/** Clicks the button of `dialog` whose text is exactly `label` (a confirmation's "Do not save", "Delete") and waits until the dialog is hidden. */
export async function answerDialog(dialog: Dialog, label: string): Promise<void> {
  const button = dialogButtons(dialog).filter({ hasText: exact(label) });
  await expectShown(button, `the button ${label}`);
  await button.click();
  await expect(dialog).toBeHidden();
}

/** Every button of a dialog's buttons panel (OK, Cancel and the others). */
export function dialogButtons(dialog: Dialog): Locator {
  return dialog.locator('.dialog-buttons button');
}

/** The button that applies a dialog (`.dialog-ok-button`; a dialog may have none). */
export function okButton(dialog: Dialog): Locator {
  return dialog.locator('.dialog-ok-button');
}

/** The button that cancels a dialog (`.dialog-cancel-button`; "Close" in a message). */
export function cancelButton(dialog: Dialog): Locator {
  return dialog.locator('.dialog-cancel-button');
}

/** The close "x" of a dialog's top bar. */
export function closeButton(dialog: Dialog): Locator {
  return dialog.locator('.dialog-close-button');
}

/** The title of a dialog. */
export function dialogTitle(dialog: Dialog): Locator {
  return dialog.locator('.title');
}

/** The open dialog whose text matches `text` (for two dialogs that share a title). */
export function dialogByText(page: Page, text: RegExp): Dialog {
  return page.locator('.dialog-container.visible').filter({ hasText: text });
}

/** The homes listed in the Open dialog. */
export function homeList(dialog: Dialog): Locator {
  return dialog.locator('.home-list .item');
}

/** The `index`th element (from 0) of a list of equal controls (a colour tile, a material). */
export function itemAt(list: Locator, index: number): Locator {
  return list.nth(index);
}

/** The picture a dialog shows (the logo of About): its only `<img>`. */
export function dialogImage(dialog: Dialog): Locator {
  return dialog.locator('img');
}

/** The choices of a drop-down list (its `<option>` elements). */
export function optionsOf(select: Locator): Locator {
  return select.locator('option');
}

// The wizards (JSWizardDialog in toolkit.js; the steps views of JSViewFactory.js): a dialog with a step icon, one step panel shown at a time (each panel is marked by an attribute
// of its own: `choiceStep`, `scaleStep`, `imageStep`, `modelStep`, ...) and the buttons "< Go back", "Continue >" / "Finish" and "Cancel".

/** The wizard's three buttons: Back ("< Go back"), Next ("Continue >", "Finish" on the last step) and Cancel (its text is "Cancel"). */
export function wizardButtons(dialog: Dialog): { back: Locator; next: Locator; cancel: Locator } {
  return { back: dialog.locator('.wizard-back-button'), next: dialog.locator('.wizard-next-button'), cancel: dialog.locator('.wizard-cancel-button') };
}

/** The step panel the page marks with the attribute `name` (`scaleStep`). */
function wizardPanel(dialog: Dialog, name: string): Locator {
  return dialog.locator(`[${name}]`);
}

/** The picture of the wizard's left band. */
function wizardStepIcon(dialog: Dialog): Locator {
  return dialog.locator('[stepIcon] img');
}

/** The pictures (`<img>`) of the step panel `name`. */
export function wizardImages(dialog: Dialog, name: string): Locator {
  return dialog.locator(`[${name}] img`);
}

/** One of the three still pictures of the furniture wizard's orientation step, by the attribute the page gives it (`frontView`, `sideView`, `topView`). */
export function wizardView(dialog: Dialog, name: string): Locator {
  return dialog.locator(`img[${name}]`);
}

/** The tiled preview the texture wizard's attributes step draws (a block whose background is the image, `backgroundImage` of its inline style). */
export function wizardTexturePreview(dialog: Dialog, name: string): Locator {
  return dialog.locator(`[${name}] [preview] div`);
}

/** The canvases of the step panel `name`. */
export function wizardCanvases(dialog: Dialog, name: string): Locator {
  return dialog.locator(`[${name}] canvas`);
}

/** The element of the step panel `name` that the page marks with the attribute `mark` (the zoom buttons of the background image wizard: `previewZoomIn`). */
export function wizardMark(dialog: Dialog, name: string, mark: string): Locator {
  return dialog.locator(`[${name}] [${mark}]`);
}

/** Asserts a picture is shown and loaded (its natural width is above 0). */
export async function expectImageLoaded(image: Locator, what: string): Promise<void> {
  await expectShown(image, what);
  await expect.poll(() => image.evaluate((element) => element instanceof HTMLImageElement && element.naturalWidth > 0), `${what} is loaded`).toBe(true);
}

/**
 * Asserts the wizard's buttons: the "x" and "Cancel" are shown and enabled, "< Go back" and the Next button (its text is "Continue >", or "Finish" on the last step) are shown
 * and enabled or disabled as given.
 */
export async function expectWizardButtons(dialog: Dialog, back: 'on' | 'off', next: 'on' | 'off', nextText: 'Continue >' | 'Finish'): Promise<void> {
  const buttons = wizardButtons(dialog);
  const close = closeButton(dialog);
  await expectShown(close, 'the close button');
  await expect(close).toHaveText('\u00d7');
  for (const [name, button, text, state] of [['Back', buttons.back, '< Go back', back], ['Next', buttons.next, nextText, next], ['Cancel', buttons.cancel, 'Cancel', 'on']] as const) {
    await expectShown(button, `the ${name} button`);
    await expect(button, `${name} text`).toHaveText(text);
    if (state === 'on') await expect(button, `${name} is enabled`).toBeEnabled();
    else await expect(button, `${name} is disabled`).toBeDisabled();
  }
}

/**
 * Asserts the wizard shows the step panel `current` and none of the other `panels`, that its step icon (`icon`, a file name) is loaded, and that the step view reads `text`
 * (the text a user reads there, line breaks as spaces).
 */
export async function expectWizardStep(dialog: Dialog, current: string, panels: readonly string[], icon: string, text: string): Promise<void> {
  for (const name of panels) {
    if (name === current) await expectShown(wizardPanel(dialog, name), `the ${name} panel`);
    else await expect(wizardPanel(dialog, name), `the ${name} panel is hidden`).toBeHidden();
  }
  const image = wizardStepIcon(dialog);
  await expectImageLoaded(image, 'the step icon');
  await expect(image).toHaveAttribute('src', new RegExp(`/${icon}$`));
  // the panel's text content, not `innerText`: CSS (`text-transform`) changes the second, so a restyle that only uppercases a label must not change what is compared. A line break (<br>)
  // and each button and option (the "+" and "-" of a number field touch; so do the options of a list) read as separated by a space; whitespace is normalised.
  await expect.poll(() => wizardPanel(dialog, current).evaluate((panel) => {
    const copy = panel.cloneNode(true);
    if (!(copy instanceof Element)) throw new Error('the step panel cannot be copied');
    for (const lineBreak of Array.from(copy.querySelectorAll('br'))) lineBreak.replaceWith(' ');
    for (const item of Array.from(copy.querySelectorAll('button, option'))) {
      item.before(' ');
      item.after(' ');
    }
    return (copy.textContent ?? '').replace(/\s+/g, ' ').trim();
  }), `the text of the ${current} step`).toBe(text);
}

/** Clicks `button` (which opens the browser's file chooser) and gives the chooser `files`. */
export async function chooseFiles(page: Page, button: Locator, ...files: { name: string; mimeType: string; buffer: Buffer }[]): Promise<void> {
  await expectShown(button, 'the choose button');
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), button.click()]);
  await chooser.setFiles(files);
}

/** What a canvas shows, as the data URL of its bitmap (the page's own drawing: to tell a redraw from none, never to judge it). */
export function canvasBitmap(canvas: Locator): Promise<string> {
  return canvas.evaluate((element) => {
    if (!(element instanceof HTMLCanvasElement)) throw new Error('not a canvas');
    return element.toDataURL();
  });
}

/** The width of a canvas in its own units (`canvas.width`, which the background image wizard's zoom buttons double and halve). */
export function canvasWidth(canvas: Locator): Promise<number> {
  return canvas.evaluate((element) => {
    if (!(element instanceof HTMLCanvasElement)) throw new Error('not a canvas');
    return element.width;
  });
}

/** The turn buttons of the furniture wizard's orientation step and the one that resets the orientation. */
export function rotationButtons(dialog: Dialog): { left: Locator; right: Locator; up: Locator; down: Locator; reset: Locator } {
  return { left: dialog.locator('button[turnLeft]'), right: dialog.locator('button[turnRight]'), up: dialog.locator('button[turnUp]'), down: dialog.locator('button[turnDown]'), reset: dialog.locator('button[defaultOrientation]') };
}

// The menu bar (docs/superpowers/specs/2026-12-23-menu-bar-design.md): what ui-menubar.spec.ts and ui-menubar-2.spec.ts share.

/** The six menus of the Modern bar, in order. */
export const MENUS = ['File', 'Edit', 'Furniture', 'Plan', '3D view', 'Help'];
/** The key of the menu mode in the page's local storage (sh3djs/src/MenuMode.ts). */
export const MENUS_KEY = 'sweethome3djs-ts.menus';

export interface Box { readonly x: number; readonly y: number; readonly width: number; readonly height: number }

/** The bounding box of the element `selector` of `page`. */
export async function box(page: Page, selector: string): Promise<Box> {
  const found = await page.locator(selector).boundingBox();
  if (found === null) throw new Error(`${selector} has no box`);
  return found;
}

/** The right and the bottom edge of a box. */
export const right = (b: Box): number => b.x + b.width;
export const bottom = (b: Box): number => b.y + b.height;
/** Whether two boxes share an area (touching edges and a half pixel do not count). */
export const overlap = (a: Box, b: Box): boolean => a.x < right(b) - 0.5 && b.x < right(a) - 0.5 && a.y < bottom(b) - 0.5 && b.y < bottom(a) - 0.5;

/** The boxes of the Modern layout (docs/UI-INVENTORY.md, "Menu bar"): the left column, its splitter, the bar, the toolbar, the plan and the 3D view. */
export async function modernBoxes(page: Page) {
  return {
    column: await box(page, '#catalog-furniture-pane'),
    catalog: await box(page, '#furniture-catalog'),
    list: await box(page, '#furniture-view'),
    splitter: await box(page, '#furniture-plan-splitter'),
    bar: await box(page, '#home-pane-menubar'),
    toolbar: await box(page, '#home-pane-toolbar'),
    plan: await box(page, '#home-plan'),
    view3D: await box(page, '#home-3D-view'),
  };
}

/** Drags the centre of `selector` by (dx, dy) with the mouse. */
export async function dragBy(page: Page, selector: string, dx: number, dy: number): Promise<void> {
  const b = await box(page, selector);
  const x = b.x + b.width / 2;
  const y = b.y + b.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx / 2, y + dy / 2);
  await page.mouse.move(x + dx, y + dy);
  await page.mouse.up();
}

/** Chooses the menu mode in the Preferences dialog (the page switches at once). */
export async function chooseMenuMode(page: Page, mode: 'Modern' | 'Legacy'): Promise<void> {
  await toolbarButton(page, 'Edit preferences').click();
  const dialog = dialogByTitle(page, 'Preferences');
  await expect(dialog).toBeVisible();
  await fieldByLabel(dialog, mode).check();
  await closeDialog(dialog, 'OK');
}

/** The menu bar's buttons (each has the role `menuitem` of a menu bar's children). */
export function menuButtons(page: Page): Locator {
  return page.getByRole('menubar').getByRole('menuitem');
}

/** The popup menus that are open (the page keeps one hidden element per menu in the body: `popupMenuElements`). */
export function openPopupMenus(page: Page): Locator {
  return page.locator('.popup-menu.visible');
}

/** The entries (labels) of an open popup menu. */
export function popupEntries(menu: Locator): Locator {
  return menu.locator('li.item > span');
}

/** How many popup menu elements the body holds, open or not: it grows if a switch of the menu mode leaves a menu behind. */
export function popupMenuElements(page: Page): Promise<number> {
  return page.locator('body > .popup-menu').count();
}

/** A page of its own context, opened in the menu mode `menus` (a `prepare` runs on the page first), with its guards. */
export async function openIn(browser: Browser, baseURL: string | undefined, menus: 'legacy' | 'modern', prepare?: (page: Page) => Promise<void>): Promise<{ page: Page; guards: Guards }> {
  const context = await browser.newContext({ baseURL, locale: 'en-US', viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  if (prepare !== undefined) await prepare(page);
  return { page, guards: await openUi(page, { menus }) };
}

/** One row of an open menu of the bar, sub menu rows included (depth 1): a separator, or an item with what a user sees of it. */
export type BarRow =
  | { readonly separator: true }
  | { readonly depth: number; readonly label: string; readonly disabled: boolean; readonly checked: boolean | null; readonly shortcut: string | null; readonly action: string | null; readonly role: string | null };

/** The rows of the menu that is open, read from the page (a closed sub menu is read too: its rows are there, not shown). */
export function barRows(page: Page): Promise<readonly BarRow[]> {
  return openPopupMenus(page).evaluate((root) => {
    const rows: BarRow[] = [];
    const walk = (list: Element, depth: number): void => {
      for (const item of Array.from(list.children)) {
        if (item.classList.contains('back')) continue;
        if (item.classList.contains('separator')) {
          rows.push({ separator: true });
          continue;
        }
        const labelElement = Array.from(item.children).find((child) => child.tagName === 'SPAN' && !child.classList.contains('shortcut') && !child.classList.contains('icon'));
        const shortcutElement = item.querySelector(':scope > .shortcut');
        const checked = item.getAttribute('aria-checked');
        rows.push({
          depth,
          label: labelElement?.textContent ?? '',
          disabled: item.getAttribute('aria-disabled') === 'true',
          checked: checked === null ? null : checked === 'true',
          shortcut: shortcutElement?.textContent ?? null,
          action: item.getAttribute('data-action'),
          role: item.getAttribute('role'),
        });
        const sub = item.querySelector(':scope > ul.items');
        if (sub !== null) walk(sub, depth + 1);
      }
    };
    const list = root.querySelector('ul.items');
    if (list === null) throw new Error('the open menu has no list');
    walk(list, 0);
    return rows;
  });
}

/** Opens the menu `name` of the bar with a click and returns its rows (the menu stays open). */
export async function openBarMenu(page: Page, name: string): Promise<readonly BarRow[]> {
  await menuButtons(page).filter({ hasText: exact(name) }).click();
  await expect(openPopupMenus(page)).toHaveCount(1);
  return barRows(page);
}

/** A row as one line: `> ` per level of depth, the label, `  <shortcut>`, ` [x]` for a marked item; a separator is `-`. */
export function rowText(row: BarRow): string {
  if ('separator' in row) return '-';
  return `${'> '.repeat(row.depth)}${row.label}${row.shortcut === null ? '' : `  ${row.shortcut}`}${row.checked === true ? ' [x]' : ''}`;
}

/** The item of the open menu whose label is exactly `label` (the first one of the menu: a sub menu's item can share a label). */
export function barItem(page: Page, label: string): Locator {
  return openPopupMenus(page).locator('li.item > span:not(.shortcut):not(.icon)').filter({ hasText: exact(label) }).first().locator('xpath=..');
}
