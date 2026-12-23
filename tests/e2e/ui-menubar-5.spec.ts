// The menu bar, Task 2, the keyboard (docs/superpowers/plans/2026-12-23-menu-bar.md, Review Focus 4): one menu open at a time; Tab reaches the six buttons, Enter, Space and the arrows open and move; Escape
// closes a menu and gives the focus back to its button. The roles are in ui-menubar-6.spec.ts.
import { test, expect, type Locator, type Page } from '@playwright/test';
import { barItem, buildSelectionHome, expectNothingOpen, menuButtons, MENUS, openIn, openPopupMenus, select, toolbarButton } from './support/ui';

const button = (page: Page, name: string): Locator => menuButtons(page).filter({ hasText: new RegExp(`^${name}$`) });

/** The button's `aria-expanded` of each menu, in order. */
async function expanded(page: Page): Promise<string[]> {
  return menuButtons(page).evaluateAll((buttons) => buttons.map((found) => found.getAttribute('aria-expanded') ?? ''));
}

test('one menu at a time: pointing at another button, choosing an item, a second click and a right-click', async ({ browser, baseURL }) => {
  const { page, guards } = await openIn(browser, baseURL, 'modern');
  try {
    await button(page, 'Plan').click();
    await expect(openPopupMenus(page)).toHaveCount(1);
    expect(await expanded(page)).toEqual(['false', 'false', 'false', 'true', 'false', 'false']);
    // pointing at another button opens that menu instead
    await button(page, 'Edit').hover();
    await expect(barItem(page, 'Select all')).toBeVisible();
    await expect(openPopupMenus(page)).toHaveCount(1);
    expect(await expanded(page)).toEqual(['false', 'true', 'false', 'false', 'false', 'false']);
    // a right-click on the button of the open menu leaves it as it is (the browser's own menu does not show: the page keeps the event)
    await button(page, 'Edit').click({ button: 'right' });
    await expect(openPopupMenus(page)).toHaveCount(1);
    expect(await expanded(page)).toEqual(['false', 'true', 'false', 'false', 'false', 'false']);
    // choosing an item closes the menu, and so does a second click on its button
    await barItem(page, 'Select all').click();
    await expect(openPopupMenus(page)).toHaveCount(0);
    expect(await expanded(page)).toEqual(['false', 'false', 'false', 'false', 'false', 'false']);
    await button(page, 'File').click();
    await expect(openPopupMenus(page)).toHaveCount(1);
    await button(page, 'File').click();
    await expect(openPopupMenus(page)).toHaveCount(0);
    expect(await expanded(page)).toEqual(['false', 'false', 'false', 'false', 'false', 'false']);
    // a right-click on a button with nothing open opens nothing either
    await button(page, 'Help').click({ button: 'right' });
    await expectNothingOpen(page);
    await guards.expectClean();
  } finally {
    await page.context().close();
  }
});

test('keyboard on the bar: Tab reaches the six buttons, ArrowDown opens on the first item, ArrowRight goes to the next menu, Escape gives the focus back', async ({ browser, baseURL }) => {
  const { page, guards } = await openIn(browser, baseURL, 'modern');
  try {
    // the page's tab order starts with the 3D view (a positive tabindex), then the bar's six buttons
    await page.locator('#home-3D-view').focus();
    for (const name of MENUS) {
      await page.keyboard.press('Tab');
      await expect(button(page, name), `Tab reaches ${name}`).toBeFocused();
    }
    await page.keyboard.press('Shift+Tab');
    await expect(button(page, '3D view')).toBeFocused();
    // the arrows move along a closed bar, round
    await page.keyboard.press('ArrowRight');
    await expect(button(page, 'Help')).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(button(page, 'File')).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(button(page, 'Help')).toBeFocused();
    await button(page, 'File').focus();
    await page.keyboard.press('ArrowDown');
    await expect(openPopupMenus(page)).toHaveCount(1);
    await expect(button(page, 'File')).toHaveAttribute('aria-expanded', 'true');
    await expect(barItem(page, 'New')).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(button(page, 'Edit')).toHaveAttribute('aria-expanded', 'true');
    await expect(button(page, 'File')).toHaveAttribute('aria-expanded', 'false');
    await expect(openPopupMenus(page)).toHaveCount(1);
    // the first item that can be chosen: Undo, Redo, Cut, Copy, Paste... are disabled with nothing selected
    await expect(barItem(page, 'Select all')).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(barItem(page, 'New')).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Escape');
    await expect(openPopupMenus(page)).toHaveCount(0);
    await expect(button(page, 'Edit')).toBeFocused();
    await expect(button(page, 'Edit')).toHaveAttribute('aria-expanded', 'false');
    // Enter, Space and ArrowUp open too (ArrowUp on the last item)
    await page.keyboard.press('Enter');
    await expect(barItem(page, 'Select all')).toBeFocused();
    await page.keyboard.press('Escape');
    await button(page, 'Plan').focus();
    await page.keyboard.press('Space');
    await expect(barItem(page, 'Select')).toBeFocused();
    await page.keyboard.press('Escape');
    await page.keyboard.press('ArrowUp');
    await expect(barItem(page, 'Zoom out')).toBeFocused();
    // Tab leaves the menu: it closes and the focus is on its button
    await page.keyboard.press('Tab');
    await expect(openPopupMenus(page)).toHaveCount(0);
    await expect(button(page, 'Plan')).toBeFocused();
    await guards.expectClean();
  } finally {
    await page.context().close();
  }
});

test('keyboard in a menu: arrows skip separators and wrap, a disabled item takes the focus and does nothing, a sub menu opens with ArrowRight, Enter chooses', async ({ browser, baseURL }) => {
  const { page, guards } = await openIn(browser, baseURL, 'modern');
  try {
    await buildSelectionHome(page);
    await select(page, 'wall');
    const wall = (): Promise<number[]> => page.evaluate(() => {
      const home = Reflect.get(window, 'application').getHomes()[0];
      const found = home.getWalls()[0];
      return [found.getXStart(), found.getYStart(), found.getXEnd(), found.getYEnd()];
    });
    const before = await wall();
    await button(page, 'Plan').focus();
    await page.keyboard.press('Enter');
    await expect(barItem(page, 'Select')).toBeFocused();
    // wraps up to the last item and down to the first; Home and End
    await page.keyboard.press('ArrowUp');
    await expect(barItem(page, 'Zoom out')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(barItem(page, 'Select')).toBeFocused();
    await page.keyboard.press('End');
    await expect(barItem(page, 'Zoom out')).toBeFocused();
    await page.keyboard.press('Home');
    await expect(barItem(page, 'Select')).toBeFocused();
    // the separator between the modes and the items that follow is skipped
    await barItem(page, 'Add texts').focus();
    await page.keyboard.press('ArrowDown');
    await expect(barItem(page, 'Disable magnetism')).toBeFocused();
    // an item that is disabled (Join walls needs two walls) takes the focus, and Enter and Space do nothing
    await barItem(page, 'Modify walls...').focus();
    await page.keyboard.press('ArrowDown');
    const join = barItem(page, 'Join walls');
    await expect(join).toBeFocused();
    await expect(join).toHaveAttribute('aria-disabled', 'true');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    await expect(openPopupMenu(page)).toBeVisible();
    // the arrows of the menu did not move the selected wall
    expect(await wall()).toEqual(before);
    // Enter on an enabled item chooses it: the menu closes, the button has the focus again, and the toolbar shows the new mode
    await barItem(page, 'Create walls').focus();
    await page.keyboard.press('Enter');
    await expect(openPopupMenus(page)).toHaveCount(0);
    await expect(button(page, 'Plan')).toBeFocused();
    await expect(toolbarButton(page, 'Create walls')).toHaveClass(/selected/);
    // a sub menu: ArrowRight opens it on its first item, ArrowDown moves, ArrowLeft closes it and gives the focus back to its item, Escape closes the whole menu
    await button(page, 'Furniture').focus();
    await page.keyboard.press('ArrowDown');
    await barItem(page, 'Sort by').focus();
    await page.keyboard.press('ArrowRight');
    const sortBy = barItem(page, 'Sort by');
    await expect(sortBy.locator(':scope > ul.items.visible')).toHaveCount(1);
    await expect(sortBy.locator(':scope > ul.items > li.item:not(.back)').first()).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(sortBy.locator(':scope > ul.items > li.item:not(.back)').nth(1)).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(sortBy).toBeFocused();
    await expect(sortBy.locator(':scope > ul.items.visible')).toHaveCount(0);
    await page.keyboard.press('Enter');
    await expect(sortBy.locator(':scope > ul.items.visible')).toHaveCount(1);
    await page.keyboard.press('Escape');
    await expect(openPopupMenus(page)).toHaveCount(0);
    await expect(button(page, 'Furniture')).toBeFocused();
    // ArrowLeft on a menu's own list goes to the previous menu: Furniture to Edit
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowLeft');
    await expect(button(page, 'Edit')).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await guards.expectClean();
  } finally {
    await page.context().close();
  }
});

/** The menu that is open. */
function openPopupMenu(page: Page): Locator {
  return openPopupMenus(page);
}

