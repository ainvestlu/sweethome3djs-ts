// The menu bar, Task 3 (docs/superpowers/specs/2026-12-23-menu-bar-design.md, addendum): in Modern the left column (catalogue above, furniture list below) runs the
// full window height, and the menu bar and the toolbar start at its right edge, above the plan and the 3D view only. Legacy and the touch layout are today's.
import { test, expect } from '@playwright/test';
import { bottom, box, menuButtons, MENUS, modernBoxes, openIn, overlap, right } from './support/ui';

// 800 by 600 is under the 940 px of the page's own wide toolbar rules
const SIZES = [{ width: 1280, height: 800 }, { width: 1024, height: 768 }, { width: 800, height: 600 }];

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
