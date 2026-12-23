// The menu bar, Task 3, final fix wave (I1): a wide column, a narrowed window or a stored divider position never push the bar out of the window in Modern: the six menu
// buttons keep their room (the column stops short of it) and the plan and the 3D view keep a height. Legacy keeps its own, wider limit.
import { test, expect, type Page } from '@playwright/test';
import { bottom, box, chooseMenuMode, dragBy, menuButtons, MENUS, modernBoxes, openIn, right } from './support/ui';

const MAIN_DIVIDER = 'com.eteks.sweethome3d.SweetHome3D.MainPaneDividerLocation';
/** What the six buttons need: the bar is at least this wide whatever the column does. */
const MIN_BAR = 340;

/** Asserts the bar is wide enough, every menu button is inside the window and the panes below the toolbar still have a size. */
async function expectBarReachable(page: Page, width: number, height: number): Promise<void> {
  const b = await modernBoxes(page);
  expect(b.bar.width).toBeGreaterThanOrEqual(MIN_BAR);
  expect(right(b.bar)).toBeLessThanOrEqual(width + 0.5);
  const buttons = menuButtons(page);
  await expect(buttons).toHaveText(MENUS);
  for (const one of await buttons.all()) {
    const bb = await one.boundingBox();
    if (bb === null) throw new Error('a menu button has no box');
    expect(bb.x).toBeGreaterThanOrEqual(b.bar.x - 0.5);
    expect(right(bb)).toBeLessThanOrEqual(width + 0.5);
  }
  expect(right(b.toolbar)).toBeLessThanOrEqual(width + 0.5);
  expect(b.plan.height).toBeGreaterThan(50);
  expect(bottom(b.plan)).toBeLessThanOrEqual(height + 1);
}

test('a column dragged to the right edge leaves the bar its room, and the menus still open', async ({ browser, baseURL }) => {
  const { page, guards } = await openIn(browser, baseURL, 'modern');
  try {
    await dragBy(page, '#furniture-plan-splitter', 1100, 0);
    await expectBarReachable(page, 1280, 800);
    await menuButtons(page).filter({ hasText: 'Help' }).click();
    await expect(page.locator('.popup-menu.visible')).toHaveCount(1);
    await guards.expectClean();
  } finally {
    await page.context().close();
  }
});

test('a window narrowed with a wide column, and a stored divider position, leave the bar its room (Legacy keeps its own limit)', async ({ browser, baseURL }) => {
  const { page, guards } = await openIn(browser, baseURL, 'modern');
  try {
    await dragBy(page, '#furniture-plan-splitter', 450, 0);
    await page.setViewportSize({ width: 700, height: 800 });
    await expect.poll(async () => (await box(page, '#home-pane-menubar')).width).toBeGreaterThanOrEqual(MIN_BAR);
    await expectBarReachable(page, 700, 800);
    // a stored position far beyond what the bar allows (an older session, or another window) is read as a position the bar allows
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.evaluate((name) => Reflect.get(window, 'application').getHomes()[0].setProperty(name, '1200'), MAIN_DIVIDER);
    await chooseMenuMode(page, 'Legacy');
    await expect(menuButtons(page)).toHaveCount(0);
    expect((await box(page, '#furniture-plan-splitter')).x).toBeCloseTo(1200, 0);
    await chooseMenuMode(page, 'Modern');
    await expectBarReachable(page, 1280, 800);
    await guards.expectClean();
  } finally {
    await page.context().close();
  }
});
