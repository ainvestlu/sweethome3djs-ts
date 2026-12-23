// The menu bar, Task 3 (docs/superpowers/specs/2026-12-23-menu-bar-design.md, addendum): in Modern the left column (catalogue above, furniture list below) runs the
// full window height, and the menu bar and the toolbar start at its right edge, above the plan and the 3D view only. Legacy and the touch layout are today's.
import { test, expect } from '@playwright/test';
import { bottom, box, chooseMenuMode, dragBy, menuButtons, MENUS, modernBoxes, openIn, overlap, right } from './support/ui';

const MAIN_DIVIDER = 'com.eteks.sweethome3d.SweetHome3D.MainPaneDividerLocation';
const SIZES = [{ width: 1280, height: 800 }, { width: 1024, height: 768 }];

for (const size of SIZES) {
  test(`Modern ${size.width}x${size.height}: the column is full height, the bar and the toolbar start at its right edge and nothing overlaps`, async ({ browser, baseURL }) => {
    const { page, guards } = await openIn(browser, baseURL, 'modern', async (p) => p.setViewportSize(size));
    try {
      await expect(menuButtons(page)).toHaveText(MENUS);
      const b = await modernBoxes(page);
      expect(b.catalog.y).toBeLessThanOrEqual(1);
      // the list ends at the column's 1 px border (a fraction more, the percent heights are not whole pixels)
      expect(Math.abs(bottom(b.list) - size.height)).toBeLessThanOrEqual(1.1);
      expect(b.column.y).toBeCloseTo(0, 0);
      expect(bottom(b.column)).toBeCloseTo(size.height, 0);
      expect(b.splitter.y).toBeCloseTo(0, 0);
      expect(bottom(b.splitter)).toBeCloseTo(size.height, 0);
      const edge = right(b.splitter);
      expect(b.bar.x).toBeCloseTo(edge, 0);
      expect(b.toolbar.x).toBeCloseTo(edge, 0);
      expect(right(b.bar)).toBeCloseTo(size.width, 0);
      expect(right(b.toolbar)).toBeCloseTo(size.width, 0);
      expect(b.bar.y).toBeCloseTo(0, 0);
      expect(b.toolbar.y).toBeGreaterThanOrEqual(bottom(b.bar) - 1);
      for (const pane of [b.plan, b.view3D]) {
        expect(pane.x).toBeGreaterThanOrEqual(edge - 1);
        expect(pane.y).toBeGreaterThanOrEqual(bottom(b.toolbar) - 1);
        expect(bottom(pane)).toBeLessThanOrEqual(size.height + 1);
        expect(right(pane)).toBeLessThanOrEqual(size.width + 1);
      }
      const named = Object.entries({ column: b.column, splitter: b.splitter, bar: b.bar, toolbar: b.toolbar, plan: b.plan, view3D: b.view3D });
      for (let i = 0; i < named.length; i++) {
        for (let j = i + 1; j < named.length; j++) {
          expect(overlap(named[i][1], named[j][1]), `${named[i][0]} overlaps ${named[j][0]}`).toBe(false);
        }
      }
      // the toolbar's buttons are all inside it (none wrapped out of its box)
      const buttons = page.locator('#home-pane-toolbar .toolbar-button');
      for (const one of await buttons.all()) {
        if (!(await one.isVisible())) continue;
        const bb = await one.boundingBox();
        if (bb === null) continue;
        expect(right(bb)).toBeLessThanOrEqual(right(b.toolbar) + 1);
        expect(bb.x).toBeGreaterThanOrEqual(b.toolbar.x - 1);
      }
      await guards.expectClean();
    } finally {
      await page.context().close();
    }
  });
}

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
