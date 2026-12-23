// The menu bar, Task 1 (docs/superpowers/specs/2026-12-23-menu-bar-design.md, docs/superpowers/plans/2026-12-23-menu-bar.md, Review Focus 4 and 5): the Modern mode has six
// menu buttons above the toolbar that open one menu at a time, the Legacy mode is the page as it was, and a stored value that is neither mode starts Modern without an error.
// The Preferences switch is in ui-menubar-2.spec.ts. Every other spec of the suite runs in Legacy (support/guards.ts).
import { test, expect, type Browser, type Locator, type Page } from '@playwright/test';
import type { Guards } from './support/guards';
import { expectNothingOpen, openUi } from './support/ui';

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

/** A page of its own context, opened in `menus`, with its guards. */
async function openIn(browser: Browser, baseURL: string | undefined, menus: 'legacy' | 'modern', prepare?: (page: Page) => Promise<void>): Promise<{ page: Page; guards: Guards }> {
  const context = await browser.newContext({ baseURL, locale: 'en-US', viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  if (prepare !== undefined) await prepare(page);
  return { page, guards: await openUi(page, { menus }) };
}

test('bar in Modern: six menu buttons, in order, in a menubar above the toolbar', async ({ browser, baseURL }) => {
  const { page, guards } = await openIn(browser, baseURL, 'modern');
  try {
    await expect(page.getByRole('menubar')).toHaveCount(1);
    await expect(page.getByRole('menubar')).toBeVisible();
    await expect(menuButtons(page)).toHaveText(MENUS);
    const barBox = await box(page, '#home-pane-menubar');
    const toolbar = await box(page, '#home-pane-toolbar');
    expect(barBox.y + barBox.height).toBeLessThanOrEqual(toolbar.y + 0.5);
    expect((await box(page, '#catalog-furniture-pane')).y).toBeGreaterThanOrEqual(toolbar.y + toolbar.height - 0.5);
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
    const openMenu = page.locator('.popup-menu.visible');
    await menuButtons(page).filter({ hasText: 'Plan' }).click();
    await expect(openMenu).toHaveCount(1);
    await expect(openMenu.locator('li.item > span').filter({ hasText: 'Create walls' })).toBeVisible();
    await menuButtons(page).filter({ hasText: 'File' }).click();
    await expect(openMenu).toHaveCount(1);
    await expect(openMenu.locator('li.item > span').filter({ hasText: 'Create walls' })).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(openMenu).toHaveCount(0);
    await menuButtons(page).filter({ hasText: 'Edit' }).click();
    await expect(openMenu).toHaveCount(1);
    await page.locator('#home-plan').click({ position: { x: 60, y: 60 } });
    await expect(openMenu).toHaveCount(0);
    await expectNothingOpen(page);
    await guards.expectClean();
  } finally {
    await page.context().close();
  }
});

test('bad stored mode: a value that is neither mode starts Modern, with no error', async ({ browser, baseURL }) => {
  // set before the guards' own pin, which keeps a value that is there
  const { page, guards } = await openIn(browser, baseURL, 'legacy', (p) => p.addInitScript((key) => { window.localStorage.setItem(key, 'x'); }, MENUS_KEY));
  try {
    await expect(menuButtons(page)).toHaveText(MENUS);
    await guards.expectClean();
  } finally {
    await page.context().close();
  }
});
