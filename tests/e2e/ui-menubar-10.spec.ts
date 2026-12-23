// The menu bar, Task 3, fix round 1 (docs/superpowers/plans/2026-12-23-menu-bar.md): the column splitter moves the bar and the toolbar with it and leaves nothing behind
// outside Modern, and a window resize that moves the column closes a menu of the bar left open. The layout itself is in ui-menubar-7.spec.ts.
import { test, expect } from '@playwright/test';
import { bottom, box, chooseMenuMode, dragBy, menuButtons, MENUS, modernBoxes, openIn, openPopupMenus, overlap, right } from './support/ui';

const MAIN_DIVIDER = 'com.eteks.sweethome3d.SweetHome3D.MainPaneDividerLocation';

test('the column splitter moves the bar and the toolbar with it, and a stored position loads in either mode', async ({ browser, baseURL }) => {
  const { page, guards } = await openIn(browser, baseURL, 'modern');
  try {
    const before = await modernBoxes(page);
    await dragBy(page, '#furniture-plan-splitter', 120, 0);
    const after = await modernBoxes(page);
    expect(after.splitter.x).toBeGreaterThan(before.splitter.x + 100);
    const edge = right(after.splitter);
    expect(after.bar.x).toBeCloseTo(edge, 0);
    expect(after.toolbar.x).toBeCloseTo(edge, 0);
    expect(right(after.bar)).toBeCloseTo(1280, 0);
    expect(right(after.toolbar)).toBeCloseTo(1280, 0);
    expect(after.column.width).toBeGreaterThan(before.column.width + 100);
    expect(after.plan.x).toBeGreaterThanOrEqual(edge - 1);
    expect(overlap(after.plan, after.toolbar)).toBe(false);
    expect(after.column.y).toBeCloseTo(0, 0);
    expect(bottom(after.column)).toBeCloseTo(800, 0);
    // the stored position survives a round trip of the mode
    await chooseMenuMode(page, 'Legacy');
    await expect(menuButtons(page)).toHaveCount(0);
    // nothing of Modern is left on the page element
    expect(await page.locator('#home-pane').evaluate((pane) => [pane.style.getPropertyValue('--column-edge'), pane.style.getPropertyValue('--toolbar-bottom')])).toEqual(['', '']);
    const toolbarLegacy = await box(page, '#home-pane-toolbar');
    expect(toolbarLegacy.x).toBeCloseTo(0, 0);
    expect(right(toolbarLegacy)).toBeCloseTo(1280, 0);
    expect((await box(page, '#furniture-plan-splitter')).x).toBeCloseTo(after.splitter.x, 0);
    await chooseMenuMode(page, 'Modern');
    await expect(menuButtons(page)).toHaveText(MENUS);
    const again = await modernBoxes(page);
    expect(again.bar.x).toBeCloseTo(edge, 0);
    expect(again.toolbar.x).toBeCloseTo(edge, 0);
    // a position an older session stored (a number of pixels, as every session stored it) is read as it always was
    await page.evaluate((name) => Reflect.get(window, 'application').getHomes()[0].setProperty(name, '380'), MAIN_DIVIDER);
    await chooseMenuMode(page, 'Legacy');
    await chooseMenuMode(page, 'Modern');
    const stored = await modernBoxes(page);
    expect(stored.splitter.x).toBeCloseTo(380, 0);
    expect(stored.bar.x).toBeCloseTo(384, 0);
    expect(stored.toolbar.x).toBeCloseTo(384, 0);
    await guards.expectClean();
  } finally {
    await page.context().close();
  }
});

test('a window resize that moves the column closes a menu of the bar left open', async ({ browser, baseURL }) => {
  const { page, guards } = await openIn(browser, baseURL, 'modern');
  try {
    // a column dragged wide, then a window too narrow for it: the page puts the column back inside the window
    await dragBy(page, '#furniture-plan-splitter', 450, 0);
    const wide = await modernBoxes(page);
    expect(wide.splitter.x).toBeGreaterThan(700);
    await menuButtons(page).filter({ hasText: 'Edit' }).click();
    await expect(openPopupMenus(page)).toHaveCount(1);
    await page.setViewportSize({ width: 700, height: 800 });
    await expect(openPopupMenus(page)).toHaveCount(0);
    const narrow = await modernBoxes(page);
    expect(right(narrow.splitter)).toBeLessThanOrEqual(700);
    expect(narrow.bar.x).toBeCloseTo(right(narrow.splitter), 0);
    // the page is not left scrolled sideways by the menu that was open
    expect(narrow.column.x).toBe(0);
    await guards.expectClean();
  } finally {
    await page.context().close();
  }
});
