// The menu bar, Task 2, the roles and the right-click menus (docs/superpowers/plans/2026-12-23-menu-bar.md, Review Focus 4): the ARIA roles of a menu bar, and the right-click menus as they were in Modern.
import { test, expect, type Locator, type Page } from '@playwright/test';
import { buildSelectionHome, expectNothingOpen, menuButtons, openBarMenu, openIn, openPopupMenus, plan, planEmptyPoint, popupMenu, select } from './support/ui';

const button = (page: Page, name: string): Locator => menuButtons(page).filter({ hasText: new RegExp(`^${name}$`) });

test('roles: a menu bar of menu items, menus of items, check boxes and radio buttons, separators, and a localized name', async ({ browser, baseURL }) => {
  const { page, guards } = await openIn(browser, baseURL, 'modern');
  try {
    await expect(page.getByRole('menubar', { name: 'Menus' })).toBeVisible();
    await expect(menuButtons(page)).toHaveCount(6);
    for (const found of await menuButtons(page).all()) {
      await expect(found).toHaveAttribute('aria-haspopup', 'menu');
      await expect(found).toHaveAttribute('aria-expanded', 'false');
    }
    await button(page, 'Plan').click();
    const menu = page.getByRole('menu').first();
    await expect(menu).toBeVisible();
    await expect(menu.getByRole('menuitemradio', { name: 'Select', checked: true })).toHaveCount(1);
    await expect(menu.getByRole('menuitemradio', { name: 'Create walls', checked: false })).toHaveCount(1);
    await expect(menu.getByRole('menuitemcheckbox', { name: 'Bold', includeHidden: true })).toHaveCount(1);
    await expect(menu.getByRole('menuitem', { name: 'Zoom in' })).toHaveCount(1);
    await expect(menu.getByRole('separator').first()).toBeAttached();
    await expect(menu.getByRole('menuitem', { name: 'Flip horizontally', disabled: true })).toHaveCount(1);
    await page.keyboard.press('Escape');
    await guards.expectClean();
  } finally {
    await page.context().close();
  }
});

test('the right-click menus are as they were in Modern: disabled actions left out, no roles, a right-click opens them where it is made', async ({ browser, baseURL }) => {
  const { page, guards } = await openIn(browser, baseURL, 'modern');
  try {
    await buildSelectionHome(page);
    await select(page, 'nothing');
    const entries = await popupMenu(page, plan.canvas(page), await planEmptyPoint(page));
    expect(entries.map((entry) => ('separator' in entry ? '-' : entry.label))).toEqual(['Select all', '-', 'Modify compass...', '-', 'Import background image...', '-', 'Add level', 'Add level at same elevation']);
    await expect(openPopupMenus(page).locator('[role], .disabled, .shortcut, [tabindex="-1"]')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expectNothingOpen(page);
    // the keys of a right-click menu are the page's: Escape closes it (the arrows are not taken by it)
    await openBarMenu(page, 'Edit');
    await page.keyboard.press('Escape');
    await expectNothingOpen(page);
    await guards.expectClean();
  } finally {
    await page.context().close();
  }
});
