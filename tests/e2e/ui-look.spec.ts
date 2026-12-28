// The Weatherglass look (docs/superpowers/specs/2026-12-23-weatherglass-design.md): the tokens, the page chrome, the toolbar's states and the focus ring, read as the
// browser computes them. The inventory specs never read a colour; this file is the one that does. `contrast` and `computed` live in support/look.ts, shared by the look tests of the dialogs and wizards.
import { test, expect, type Page } from '@playwright/test';
import type { Guards } from './support/guards';
import { computed, contrast } from './support/look';
import {
  buildSelectionHome, cancelButton, catalog, colorChooser, dialogByTitle, expectNothingOpen, fieldByLabel, okButton, openByDoubleClick, openUi, openWallDialog, plan, popupMenu, select, slotButton, steppers,
  textureChooser, toolbarButton, type Dialog,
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

test('contrast helper', () => {
  expect(contrast('rgb(0, 0, 0)', 'rgb(255, 255, 255)')).toBeCloseTo(21, 5);
  expect(contrast('rgb(255, 255, 255)', 'rgb(255, 255, 255)')).toBeCloseTo(1, 5);
  expect(contrast('rgba(255, 255, 255, 0.5)', 'rgb(0, 0, 0)')).toBeGreaterThan(5);
});

test('tokens', async () => {
  const token = (name: string) => page.evaluate((property) => getComputedStyle(document.documentElement).getPropertyValue(property).trim(), name);
  expect(await token('--wg-chrome')).toBe('#141a24');
  expect(await token('--wg-accent')).toBe('#f0c070');
  expect(await token('--wg-plan')).toBe('#f7f8fa');
});

test('chrome', async () => {
  expect(await computed(page.locator('#home-pane-toolbar'), 'background-color')).toBe('rgb(20, 26, 36)');
  expect(await computed(page.locator('body'), 'font-family')).toMatch(/^Inter\b/);
  // the text of the chrome reads on it
  const catalogue = page.locator('#catalog-furniture-pane');
  expect(contrast(await computed(catalogue, 'color'), await computed(catalogue, 'background-color'))).toBeGreaterThan(7);
});

test('toolbar states stay visible', async () => {
  await select(page, 'nothing');
  const buttons = page.locator('#home-pane-toolbar button:not([hidden])'); // the containers' two are hidden in a home without one
  const count = await buttons.count();
  expect(count).toBeGreaterThan(20);
  for (let i = 0; i < count; i++) {
    const button = buttons.nth(i);
    const title = await button.getAttribute('title');
    expect(Number(await computed(button, 'opacity')), `${title} opacity`).toBeGreaterThanOrEqual(0.4);
    expect(await computed(button, 'visibility'), `${title} visibility`).toBe('visible');
    expect(await computed(button, 'display'), `${title} display`).not.toBe('none');
  }
  const cut = Number(await computed(page.locator('#home-pane-toolbar').getByTitle('Cut', { exact: true }), 'opacity'));
  const choose = Number(await computed(page.locator('#home-pane-toolbar').getByTitle('Select objects in plan', { exact: true }), 'opacity'));
  expect(cut).toBeGreaterThanOrEqual(0.4);
  expect(cut).toBeLessThan(choose);
});

test('focus ring', async () => {
  // the page gives its toolbar buttons tabIndex -1 (HomeToolBar.ts), so Tab never reaches them: a key press, then a focus() call, is how a keyboard user's focus lands on one
  // (the browser then matches :focus-visible)
  await page.keyboard.press('Shift');
  await page.locator('#home-pane-toolbar button').first().focus();
  const focused = page.locator('#home-pane-toolbar button:focus');
  await expect(focused).toHaveCount(1);
  expect(await computed(focused, 'outline-style')).toBe('solid');
  expect(await computed(focused, 'outline-width')).toBe('2px');
  expect(await computed(focused, 'outline-color')).toBe('rgb(240, 192, 112)');
});

test('plan colours', async () => {
  const plan = page.locator('#home-plan');
  expect(await computed(plan, 'background-color')).toBe('rgb(247, 248, 250)');
  expect(await plan.evaluate((element) => getComputedStyle(element, '::selection').backgroundColor)).toBe('rgb(201, 138, 26)');
});

test('the catalogue tooltip reads', async () => {
  // its children (<center>, <b>) are coloured by the page's global rule unless the tooltip passes its colour on
  await catalog.piece(page, 'Bed').hover();
  const tooltip = page.locator('.furniture-tooltip');
  await expect(tooltip).toBeVisible();
  const background = await computed(tooltip, 'background-color');
  const texts = tooltip.locator('b, center, center *');
  expect(await texts.count()).toBeGreaterThan(0);
  for (let i = 0; i < await texts.count(); i++) {
    expect(contrast(await computed(texts.nth(i), 'color'), background), `tooltip text ${i}`).toBeGreaterThanOrEqual(4.5);
  }
  await page.mouse.move(700, 500);
  await expect(tooltip).toBeHidden();
});

test('the right-click menu reads', async () => {
  await popupMenu(page, plan.canvas(page), { x: 100, y: 100 });
  const menu = page.locator('.popup-menu.visible');
  const background = await computed(menu, 'background-color');
  const items = menu.locator('li.item > span:visible');
  expect(await items.count()).toBeGreaterThan(2);
  for (let i = 0; i < await items.count(); i++) {
    expect(contrast(await computed(items.nth(i), 'color'), background), `menu item ${i}`).toBeGreaterThanOrEqual(4.5);
  }
  // an icon is dark line art: it is drawn through the invert filter, so it shows light on the menu
  const icons = menu.locator('li.item img.visible');
  expect(await icons.count()).toBeGreaterThan(0);
  expect(await computed(icons.first(), 'filter')).toContain('invert(1)');
  await page.keyboard.press('Escape');
});

test('the selected camera mode shows in the 3D view menu', async () => {
  await popupMenu(page, page.locator('#home-3D-view'), { x: 100, y: 100 });
  const menu = page.locator('.popup-menu.visible');
  const selected = menu.locator('li.item.checkable.selected');
  await expect(selected).toHaveCount(1);
  expect(await selected.locator('span').last().textContent()).toBe('Aerial view');
  // the fill is the item's own (a filtered image would invert it away): the active token composited over the menu is visibly lighter than the menu
  const fill = await computed(selected, 'background-color');
  const menuBackground = await computed(menu, 'background-color');
  expect(contrast(fill, menuBackground), 'the selected item fill').toBeGreaterThanOrEqual(1.3);
  await page.keyboard.press('Escape');
});

// The dialogs and their fields (Weatherglass task 2). The surface of a dialog is `.dialog-content`; the chrome's own background is what a translucent surface is composited over.
const CHROME = 'rgb(20, 26, 36)';

const surfaceOf = (dialog: Dialog) => dialog.locator('.dialog-content');

async function closeCancel(dialog: Dialog): Promise<void> {
  await cancelButton(dialog).click();
  await expect(dialog).toBeHidden();
}

test('dialog surface', async () => {
  const dialog = await openWallDialog(page);
  const surface = surfaceOf(dialog);
  expect(await computed(surface, 'background-color')).toBe('rgba(20, 26, 36, 0.94)');
  expect(await computed(surface, 'border-radius')).toBe('12px');
  // the blur sits on a layer behind the surface (on the dialog itself it would move the combo boxes' fixed panels)
  expect(await surface.evaluate((element) => getComputedStyle(element, '::before').backdropFilter)).toContain('blur(12px)');
  expect(await computed(surface, 'backdrop-filter')).toBe('none');
  expect(await computed(dialog.locator('.dialog-top'), 'background-color')).toBe(CHROME);
  expect(await computed(okButton(dialog), 'background-color')).toBe('rgb(240, 192, 112)');
  expect(await computed(okButton(dialog), 'color')).toBe('rgb(27, 20, 4)');
  // the other button is outlined, not filled
  expect(await computed(cancelButton(dialog), 'background-color')).toBe('rgba(0, 0, 0, 0)');
  expect(await computed(cancelButton(dialog), 'border-top-color')).toBe('rgba(255, 255, 255, 0.1)');
  await closeCancel(dialog);
});

test('dialog text contrast', async () => {
  const dialog = await openWallDialog(page);
  // the dialog fades in over 0.4 s: what is read below is what the user sees once it is there
  await expect(surfaceOf(dialog)).toHaveCSS('opacity', '1');
  // every visible text of the body (labels, headings, option texts) and every enabled field against the surface
  const texts = await dialog.locator('.dialog-body *').evaluateAll((elements) => elements
    .filter((element) => element.checkVisibility({ visibilityProperty: true, opacityProperty: true })
      && Array.from(element.childNodes).some((node) => node.nodeType === Node.TEXT_NODE && (node.textContent ?? '').trim() !== ''))
    .map((element) => ({ text: (element.textContent ?? '').trim().slice(0, 30), color: getComputedStyle(element).color })));
  expect(texts.length).toBeGreaterThan(10);
  for (const { text, color } of texts) expect(contrast(color, CHROME), `label "${text}"`).toBeGreaterThanOrEqual(4.5);
  const fields = await dialog.locator('input:enabled:not([type="checkbox"]):not([type="radio"]), select:enabled').evaluateAll((elements) => elements
    .filter((element) => element.checkVisibility({ visibilityProperty: true, opacityProperty: true }))
    .map((element) => ({ color: getComputedStyle(element).color, background: getComputedStyle(element).backgroundColor })));
  expect(fields.length).toBeGreaterThan(3);
  for (const { color, background } of fields) {
    expect(contrast(color, CHROME), 'field text on the surface').toBeGreaterThanOrEqual(4.5);
    expect(contrast(color, background), 'field text on its own fill').toBeGreaterThanOrEqual(4.5);
  }
  await closeCancel(dialog);
});

test('spinner arrows', async () => {
  const dialog = await openWallDialog(page);
  const field = fieldByLabel(dialog, 'X (cm):', 0);
  expect(await computed(field, 'appearance')).toBe('none');
  const arrows = steppers(field);
  await expect(arrows).toHaveCount(2);
  for (const i of [0, 1]) expect((await arrows.nth(i).boundingBox())?.height ?? 0, `arrow ${i} height`).toBeGreaterThanOrEqual(12);
  // the "+" button and ArrowUp step by the same amount
  const before = Number(await field.inputValue());
  await arrows.nth(0).click();
  const step = Number(await field.inputValue()) - before;
  expect(step).toBeGreaterThan(0);
  await field.focus();
  await page.keyboard.press('ArrowUp');
  expect(Number(await field.inputValue())).toBeCloseTo(before + 2 * step, 6);
  await closeCancel(dialog);
});

test('check boxes, radio buttons, selects and disabled fields', async () => {
  const room = await openByDoubleClick(page, 'Modify rooms', 300, 250);
  await expect(surfaceOf(room)).toHaveCSS('opacity', '1');
  // a disabled field (the baseboard's height of a room, off until "Add baseboard" is ticked): still readable, at an opacity of at least 0.4
  const disabled = room.locator('input:disabled[type="text"]').first();
  await expect(disabled).toBeVisible();
  const opacity = Number(await computed(disabled, 'opacity'));
  expect(opacity).toBeGreaterThanOrEqual(0.4);
  const [red, green, blue] = (await computed(disabled, 'color')).match(/\d+/g)?.map(Number) ?? [];
  expect(contrast(`rgba(${red}, ${green}, ${blue}, ${opacity})`, CHROME), 'a disabled field').toBeGreaterThanOrEqual(3);
  const box = room.locator('input[type="checkbox"]:checked').first();
  expect(await computed(box, 'appearance')).toBe('none');
  expect(await computed(box, 'background-color')).toBe('rgb(240, 192, 112)');
  expect(await computed(box, 'background-image')).toContain('data:image/svg+xml');
  const radio = room.locator('input[type="radio"]:checked').first();
  expect(await computed(radio, 'appearance')).toBe('none');
  expect(await computed(radio, 'background-image')).toContain('radial-gradient');
  const unchecked = room.locator('input[type="radio"]:not(:checked)').first();
  expect(await computed(unchecked, 'background-color')).toBe('rgb(34, 42, 56)');
  await closeCancel(room);
  await toolbarButton(page, 'Edit preferences').click();
  const preferences = dialogByTitle(page, 'Preferences');
  await expect(preferences).toBeVisible();
  const language = preferences.locator('select').first();
  expect(await computed(language, 'appearance')).toBe('none');
  expect(await computed(language, 'background-color')).toBe('rgb(34, 42, 56)');
  expect(await computed(language, 'background-image')).toContain('data:image/svg+xml');
  await closeCancel(preferences);
});

test('the colour and texture pickers', async () => {
  const dialog = await openWallDialog(page);
  await slotButton(dialog, 'left-side-color-button').click();
  const colour = page.locator('.color-chooser-dialog.visible');
  await expect(colour).toBeVisible();
  const chooser = colorChooser(colour);
  await chooser.tiles.first().click();
  await expect(chooser.selectedTiles).toHaveCount(1);
  expect(await computed(chooser.selectedTiles, 'border-top-color'), 'the selected swatch is ringed').toBe('rgb(240, 192, 112)');
  expect(await computed(chooser.hex, 'background-color')).toBe('rgb(34, 42, 56)');
  await closeCancel(colour);
  await slotButton(dialog, 'left-side-texture-component').click();
  const texture = page.locator('.texture-chooser-dialog.visible');
  await expect(texture).toBeVisible();
  const search = textureChooser(texture).search;
  expect(await computed(search, 'background-color'), 'the search field is dark like the others').toBe('rgb(34, 42, 56)');
  // the magnifier is its own element (only it is inverted): the field itself carries no image and no filter
  expect(await computed(search, 'background-image')).toBe('none');
  expect(await computed(search, 'filter')).toBe('none');
  expect(await search.evaluate((input) => getComputedStyle(input.parentElement ?? input, '::before').filter)).toBe('invert(1)');
  await closeCancel(texture);
  await closeCancel(dialog);
});
