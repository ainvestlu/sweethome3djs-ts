// The Weatherglass look (docs/superpowers/specs/2026-12-23-weatherglass-design.md): the tokens, the page chrome, the toolbar's states and the focus ring, read as the
// browser computes them. The inventory specs never read a colour; this file is the one that does. `contrast` and `computed` live in support/look.ts, shared by the look tests of the dialogs and wizards.
import { test, expect, type Page } from '@playwright/test';
import type { Guards } from './support/guards';
import { computed, contrast } from './support/look';
import { buildSelectionHome, catalog, expectNothingOpen, openUi, plan, popupMenu, select } from './support/ui';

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
  const buttons = page.locator('#home-pane-toolbar button');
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
  // the page gives its toolbar buttons tabIndex -1 (HomePane.js), so Tab never reaches them: a key press, then a focus() call, is how a keyboard user's focus lands on one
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
