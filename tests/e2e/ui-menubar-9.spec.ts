// The menu bar, Task 3, the rest (spec ui-menubar-7.spec.ts has the geometry): the catalogue/list and plan/3D splitters still move their panes in Modern, Legacy after
// a moved column is a fresh Legacy load, and the touch layout is the same in both modes (no menu bar).
import { test, expect } from '@playwright/test';
import { bottom, box, chooseMenuMode, dragBy, menuButtons, modernBoxes, openIn, openUi, overlap, right, type Box } from './support/ui';

test('the other two splitters still move their panes in Modern', async ({ browser, baseURL }) => {
  const { page, guards } = await openIn(browser, baseURL, 'modern');
  try {
    const before = await modernBoxes(page);
    await dragBy(page, '#catalog-furniture-splitter', 0, -100);
    const moved = await modernBoxes(page);
    expect(moved.catalog.height).toBeLessThan(before.catalog.height - 80);
    expect(moved.list.height).toBeGreaterThan(before.list.height + 80);
    expect(Math.abs(bottom(moved.list) - 800)).toBeLessThanOrEqual(1.1);
    expect(moved.catalog.y).toBeLessThanOrEqual(1);
    const planBefore = await box(page, '#home-plan');
    const viewBefore = await box(page, '#home-3D-view');
    const vertical = viewBefore.y > planBefore.y + 10;
    await dragBy(page, '#plan-3D-view-splitter', vertical ? 0 : -80, vertical ? -80 : 0);
    const planAfter = await box(page, '#home-plan');
    if (vertical) expect(planAfter.height).toBeLessThan(planBefore.height - 60);
    else expect(planAfter.width).toBeLessThan(planBefore.width - 60);
    const after = await modernBoxes(page);
    expect(overlap(after.plan, after.view3D)).toBe(false);
    expect(overlap(after.plan, after.toolbar)).toBe(false);
    expect(after.bar.x).toBeCloseTo(right(after.splitter), 0);
    await guards.expectClean();
  } finally {
    await page.context().close();
  }
});

test('Legacy after a dragged column is a fresh Legacy load, and the touch layout is the same in both modes (no bar)', async ({ browser, baseURL }) => {
  const fresh = await openIn(browser, baseURL, 'legacy');
  const dragged = await openIn(browser, baseURL, 'modern');
  try {
    const expected = await box(fresh.page, '#home-pane-toolbar');
    await dragBy(dragged.page, '#furniture-plan-splitter', -60, 0);
    await chooseMenuMode(dragged.page, 'Legacy');
    await expect(menuButtons(dragged.page)).toHaveCount(0);
    expect(await box(dragged.page, '#home-pane-toolbar')).toEqual(expected);
    expect(await box(dragged.page, '#catalog-furniture-pane').then((b) => b.y)).toBeCloseTo(30, 0);
  } finally {
    await fresh.page.context().close();
    await dragged.page.context().close();
  }
  const touched: Record<string, Box[]> = {};
  for (const menus of ['legacy', 'modern'] as const) {
    const context = await browser.newContext({ baseURL, locale: 'en-US', viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true });
    const page = await context.newPage();
    try {
      const guards = await openUi(page, { menus });
      await expect(page.getByRole('menubar')).toBeHidden();
      touched[menus] = [await box(page, '#home-plan'), await box(page, '#home-3D-view'), await box(page, '#furniture-catalog'), await box(page, '#home-pane-toolbar'), await box(page, '#catalog-furniture-pane')];
      await guards.expectClean();
    } finally {
      await context.close();
    }
  }
  expect(touched.modern).toEqual(touched.legacy);
});
