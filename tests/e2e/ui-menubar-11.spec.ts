// The menu bar, Task 3 (ui-menubar-7.spec.ts has the geometry): the catalogue/list and plan/3D splitters still move their panes in Modern.
import { test, expect } from '@playwright/test';
import { bottom, box, dragBy, modernBoxes, openIn, overlap, right } from './support/ui';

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
