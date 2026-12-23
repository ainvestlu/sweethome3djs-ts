// The menu bar, Task 1 (docs/superpowers/specs/2026-12-23-menu-bar-design.md, docs/superpowers/plans/2026-12-23-menu-bar.md, Review Focus 4 and 5): the Modern mode has six
// menu buttons above the toolbar that open one menu at a time, the Legacy mode is the page as it was, and a stored value that is neither mode starts Modern without an error.
// The Preferences switch is in ui-menubar-2.spec.ts. Every other spec of the suite runs in Legacy (support/guards.ts).
import { test, expect } from '@playwright/test';
import { box, expectNothingOpen, menuButtons, MENUS, MENUS_KEY, openIn, openPopupMenus, popupEntries } from './support/ui';

test('bar in Modern: six menu buttons, in order, in a menubar above the toolbar', async ({ browser, baseURL }) => {
  const { page, guards } = await openIn(browser, baseURL, 'modern');
  try {
    await expect(page.getByRole('menubar')).toHaveCount(1);
    await expect(page.getByRole('menubar')).toBeVisible();
    await expect(menuButtons(page)).toHaveText(MENUS);
    const barBox = await box(page, '#home-pane-menubar');
    const toolbar = await box(page, '#home-pane-toolbar');
    expect(barBox.y + barBox.height).toBeLessThanOrEqual(toolbar.y + 0.5);
    // Task 3: the left column runs the full height (its own checks are in ui-menubar-7.spec.ts); the bar and the toolbar start at its right edge
    expect((await box(page, '#catalog-furniture-pane')).y).toBeLessThanOrEqual(0.5);
    expect(barBox.x).toBeGreaterThanOrEqual((await box(page, '#catalog-furniture-pane')).width - 0.5);
    expect((await box(page, '#plan-3D-view-pane')).y).toBeGreaterThanOrEqual(toolbar.y + toolbar.height - 0.5);
    await expectNothingOpen(page);
    await guards.expectClean();
  } finally {
    await page.context().close();
  }
});

test('no bar in Legacy: the page as it was', async ({ browser, baseURL }) => {
  const { page, guards } = await openIn(browser, baseURL, 'legacy');
  try {
    await expect(page.getByRole('menubar')).toHaveCount(0);
    await expect(menuButtons(page)).toHaveCount(0);
    expect((await box(page, '#home-pane-toolbar')).y).toBe(0);
    expect((await box(page, '#catalog-furniture-pane')).y).toBe(30);
    await guards.expectClean();
  } finally {
    await page.context().close();
  }
});

test('a menu opens from a click, one at a time, and closes on Escape and on a click outside', async ({ browser, baseURL }) => {
  const { page, guards } = await openIn(browser, baseURL, 'modern');
  try {
    const openMenu = openPopupMenus(page);
    await menuButtons(page).filter({ hasText: 'Plan' }).click();
    await expect(openMenu).toHaveCount(1);
    await expect(popupEntries(openMenu).filter({ hasText: 'Create walls' })).toBeVisible();
    await menuButtons(page).filter({ hasText: 'File' }).click();
    await expect(openMenu).toHaveCount(1);
    await expect(popupEntries(openMenu).filter({ hasText: 'Create walls' })).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(openMenu).toHaveCount(0);
    await menuButtons(page).filter({ hasText: 'Edit' }).click();
    await expect(openMenu).toHaveCount(1);
    // (Task 3: the menus start at the column's right edge now, so a point near the plan's corner is under the Edit menu)
    await page.locator('#home-plan').click({ position: { x: 600, y: 60 } });
    await expect(openMenu).toHaveCount(0);
    await expectNothingOpen(page);
    await guards.expectClean();
  } finally {
    await page.context().close();
  }
});

test('bad stored mode: a value that is neither mode starts Modern, with no error', async ({ browser, baseURL }) => {
  // set before the guards' own pin, which keeps a value that is there
  const { page, guards } = await openIn(browser, baseURL, 'legacy', async (p) => { await p.addInitScript((key) => { window.localStorage.setItem(key, 'x'); }, MENUS_KEY); });
  try {
    await expect(menuButtons(page)).toHaveText(MENUS);
    await guards.expectClean();
  } finally {
    await page.context().close();
  }
});
