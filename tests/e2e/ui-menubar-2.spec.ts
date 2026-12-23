// The menu bar, Task 1, the switch (docs/superpowers/plans/2026-12-23-menu-bar.md, Review Focus 1): Preferences changes the menu mode at once, with the panes exactly where a
// fresh load of that mode puts them; Cancel changes nothing. The bar itself is in ui-menubar.spec.ts.
import { test, expect, type Browser, type Locator, type Page } from '@playwright/test';
import type { Guards } from './support/guards';
import { closeDialog, dialogByTitle, expectNothingOpen, fieldByLabel, openUi, toolbarButton } from './support/ui';

const MENUS = ['File', 'Edit', 'Furniture', 'Plan', '3D view', 'Help'];
const MENUS_KEY = 'sweethome3djs-ts.menus';

interface Box { readonly x: number; readonly y: number; readonly width: number; readonly height: number }

const bar = (page: Page): Locator => page.locator('#home-pane-menubar');
const menuButtons = (page: Page): Locator => bar(page).getByRole('button');

async function box(page: Page, selector: string): Promise<Box> {
  const found = await page.locator(selector).boundingBox();
  if (found === null) throw new Error(`${selector} has no box`);
  return found;
}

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

/** A page of its own context, opened in `menus`, with its guards. */
async function openIn(browser: Browser, baseURL: string | undefined, menus: 'legacy' | 'modern', prepare?: (page: Page) => Promise<void>): Promise<{ page: Page; guards: Guards }> {
  const context = await browser.newContext({ baseURL, locale: 'en-US', viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  if (prepare !== undefined) await prepare(page);
  return { page, guards: await openUi(page, { menus }) };
}

test('mode switch is exact: Preferences changes the mode at once, and the panes are where a fresh load of that mode puts them', async ({ browser, baseURL }) => {
  const fresh = { legacy: await openIn(browser, baseURL, 'legacy'), modern: await openIn(browser, baseURL, 'modern') };
  try {
    const legacyBoxes = await layout(fresh.legacy.page);
    const modernBoxes = await layout(fresh.modern.page);
    expect(modernBoxes[0].y).toBeGreaterThan(legacyBoxes[0].y);
    const page = fresh.modern.page;
    await chooseMenus(page, 'Legacy');
    await expect(page.getByRole('menubar')).toHaveCount(0);
    await expect(menuButtons(page)).toHaveCount(0);
    await expect.poll(() => layout(page)).toEqual(legacyBoxes);
    expect(await page.evaluate((key) => window.localStorage.getItem(key), MENUS_KEY)).toBe('legacy');
    await chooseMenus(page, 'Modern');
    await expect(menuButtons(page)).toHaveText(MENUS);
    await expect(page.getByRole('menubar')).toHaveCount(1);
    await expect.poll(() => layout(page)).toEqual(modernBoxes);
    // the round trip left one bar, and the preferences dialog shows the mode that is on
    await expect(page.locator('#home-pane-menubar')).toHaveCount(1);
    await expect(menuButtons(page)).toHaveCount(6);
    await toolbarButton(page, 'Edit preferences').click();
    const dialog = dialogByTitle(page, 'Preferences');
    await expect(fieldByLabel(dialog, 'Modern')).toBeChecked();
    await expect(fieldByLabel(dialog, 'Legacy')).not.toBeChecked();
    await closeDialog(dialog, 'Cancel');
    await expectNothingOpen(page);
    await fresh.modern.guards.expectClean();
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
