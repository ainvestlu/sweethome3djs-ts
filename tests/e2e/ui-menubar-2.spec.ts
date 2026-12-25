// The menu bar, Task 1, the switch (docs/superpowers/plans/2026-12-23-menu-bar.md, Review Focus 1): Preferences changes the menu mode at once, with the panes exactly where a
// fresh load of that mode puts them; Cancel changes nothing. The bar itself is in ui-menubar.spec.ts.
import path from 'node:path';
import { test, expect, type Page } from '@playwright/test';
import { fixtureBytes } from './support/home-fixture';
import { box, closeDialog, dialogByTitle, expectNothingOpen, fieldByLabel, menuButtons, MENUS, MENUS_KEY, openIn, openPopupMenus, popupEntries, popupMenuElements, toolbarButton, type Box } from './support/ui';

/** The boxes of the plan, the 3D view, the catalogue and the toolbar: what the mode moves. */
async function layout(page: Page): Promise<readonly Box[]> {
  return [await box(page, '#home-plan'), await box(page, '#home-3D-view'), await box(page, '#furniture-catalog'), await box(page, '#home-pane-toolbar')];
}

async function chooseMenus(page: Page, mode: 'Modern' | 'Legacy'): Promise<void> {
  await toolbarButton(page, 'Edit preferences').click();
  const dialog = dialogByTitle(page, 'Preferences');
  await expect(dialog).toBeVisible();
  await fieldByLabel(dialog, mode).check();
  await closeDialog(dialog, 'OK');
}

test('mode switch is exact: Preferences changes the mode at once, and the panes are where a fresh load of that mode puts them', async ({ browser, baseURL }) => {
  const fresh = { legacy: await openIn(browser, baseURL, 'legacy'), modern: await openIn(browser, baseURL, 'modern') };
  try {
    const legacyBoxes = await layout(fresh.legacy.page);
    const modernBoxes = await layout(fresh.modern.page);
    expect(modernBoxes[0].y).toBeGreaterThan(legacyBoxes[0].y);
    const page = fresh.modern.page;
    const modernPopups = await popupMenuElements(page);
    expect(await popupMenuElements(fresh.legacy.page)).toBeLessThan(modernPopups);
    await chooseMenus(page, 'Legacy');
    await expect(page.getByRole('menubar')).toHaveCount(0);
    await expect(menuButtons(page)).toHaveCount(0);
    await expect.poll(() => layout(page)).toEqual(legacyBoxes);
    expect(await page.evaluate((key) => window.localStorage.getItem(key), MENUS_KEY)).toBe('legacy');
    await chooseMenus(page, 'Modern');
    await expect(menuButtons(page)).toHaveText(MENUS);
    await expect(page.getByRole('menubar')).toHaveCount(1);
    await expect.poll(() => layout(page)).toEqual(modernBoxes);
    // the round trip left no menu behind (the body holds as many popup menu elements as a fresh Modern page's) and one menu opens at a time
    await expect(menuButtons(page)).toHaveCount(6);
    expect(await popupMenuElements(page)).toBe(modernPopups);
    await menuButtons(page).filter({ hasText: 'Plan' }).click();
    await expect(openPopupMenus(page)).toHaveCount(1);
    await expect(popupEntries(openPopupMenus(page)).filter({ hasText: 'Create walls' })).toHaveCount(1);
    await page.keyboard.press('Escape');
    await expect(openPopupMenus(page)).toHaveCount(0);
    // a new home in the same page, then Legacy and Modern again: the same. (P6-T7: New home leaves for the backend's list, so the second home arrives through Open from computer, which installs
    // a new home view in this page, as New home did.)
    const [chooser] = await Promise.all([
      page.waitForEvent('filechooser'),
      toolbarButton(page, 'Open a home file from this computer (.sh3d, .sh3x)').click(),
    ]);
    await chooser.setFiles({ name: 'second.sh3x', mimeType: 'application/octet-stream', buffer: fixtureBytes(path.join(__dirname, 'fixtures', 'home-bb90e71', 'Casa Fixture \u00f1.sh3x')) });
    await expect.poll(() => page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].getWalls().length)).toBeGreaterThan(0);
    await expect(menuButtons(page)).toHaveCount(6);
    await chooseMenus(page, 'Legacy');
    await expect(menuButtons(page)).toHaveCount(0);
    await chooseMenus(page, 'Modern');
    await expect(menuButtons(page)).toHaveText(MENUS);
    await menuButtons(page).filter({ hasText: 'Edit' }).click();
    await expect(openPopupMenus(page)).toHaveCount(1);
    await page.keyboard.press('Escape');
    // the preferences dialog shows the mode that is on
    await toolbarButton(page, 'Edit preferences').click();
    const dialog = dialogByTitle(page, 'Preferences');
    await expect(fieldByLabel(dialog, 'Modern')).toBeChecked();
    await expect(fieldByLabel(dialog, 'Legacy')).not.toBeChecked();
    await closeDialog(dialog, 'Cancel');
    await expectNothingOpen(page);
    await fresh.modern.guards.expectClean();
    await fresh.legacy.guards.expectClean();
  } finally {
    await fresh.legacy.page.context().close();
    await fresh.modern.page.context().close();
  }
});

test('Cancel in Preferences leaves the mode as it was', async ({ browser, baseURL }) => {
  const { page, guards } = await openIn(browser, baseURL, 'modern');
  try {
    await toolbarButton(page, 'Edit preferences').click();
    const dialog = dialogByTitle(page, 'Preferences');
    await fieldByLabel(dialog, 'Legacy').check();
    await closeDialog(dialog, 'Cancel');
    await expect(menuButtons(page)).toHaveCount(6);
    expect(await page.evaluate((key) => window.localStorage.getItem(key), MENUS_KEY)).toBe('modern');
    await guards.expectClean();
  } finally {
    await page.context().close();
  }
});
