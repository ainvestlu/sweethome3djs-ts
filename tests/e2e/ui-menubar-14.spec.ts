// The menu bar, final fix wave (M1, M4): keys an open menu of the bar does not handle never reach the page (Delete, Ctrl+Z), Escape still closes it; the buttons have
// ids that name their menus, and an item's shortcut is an ARIA key shortcut, not a part of its name.
import { test, expect } from '@playwright/test';
import { buildSelectionHome, menuButtons, openIn, openPopupMenus, select, toolbarButton } from './support/ui';

const walls = (page: import('@playwright/test').Page): Promise<number> => page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].getWalls().length);

test('Delete and Ctrl+Z pressed in an open menu of the bar do nothing to the home; Escape closes the menu', async ({ browser, baseURL }) => {
  const { page, guards } = await openIn(browser, baseURL, 'modern');
  try {
    await buildSelectionHome(page);
    await select(page, 'wall');
    await menuButtons(page).filter({ hasText: 'Plan' }).click();
    await expect(openPopupMenus(page)).toHaveCount(1);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Delete');
    expect(await walls(page)).toBe(1);
    await page.keyboard.press('Escape');
    await expect(openPopupMenus(page)).toHaveCount(0);
    // a real deletion, then Ctrl+Z inside a menu does not undo it
    await toolbarButton(page, 'Delete selected furniture and walls').click();
    expect(await walls(page)).toBe(0);
    await menuButtons(page).filter({ hasText: 'Plan' }).click();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Control+z');
    expect(await walls(page)).toBe(0);
    await page.keyboard.press('Escape');
    await expect(openPopupMenus(page)).toHaveCount(0);
    // outside a menu the shortcut works as ever
    await page.locator('#home-plan').click({ position: { x: 600, y: 60 } });
    await page.keyboard.press('Control+z');
    expect(await walls(page)).toBe(1);
    await guards.expectClean();
  } finally {
    await page.context().close();
  }
});

test('the bar buttons have ids their menus are labelled by, and a shortcut is an ARIA key shortcut out of the item name', async ({ browser, baseURL }) => {
  const { page, guards } = await openIn(browser, baseURL, 'modern');
  try {
    await buildSelectionHome(page);
    const buttons = menuButtons(page);
    const count = await buttons.count();
    const ids = new Set<string>();
    for (let i = 0; i < count; i++) {
      const button = buttons.nth(i);
      const id = await button.getAttribute('id');
      expect(id).not.toBeNull();
      ids.add(id ?? '');
      await button.click();
      await expect(openPopupMenus(page)).toHaveCount(1);
      expect(await openPopupMenus(page).getAttribute('aria-labelledby')).toBe(id);
      await expect(openPopupMenus(page)).toHaveAccessibleName((await button.textContent()) ?? '');
      await page.keyboard.press('Escape');
    }
    expect(ids.size).toBe(count);
    await buttons.filter({ hasText: 'Edit' }).click();
    const cut = openPopupMenus(page).getByRole('menuitem', { name: 'Cut', exact: true });
    await expect(cut).toHaveCount(1);
    await expect(cut).toHaveAttribute('aria-keyshortcuts', 'Control+X');
    await expect(cut.locator('.shortcut')).toHaveAttribute('aria-hidden', 'true');
    await guards.expectClean();
  } finally {
    await page.context().close();
  }
});
