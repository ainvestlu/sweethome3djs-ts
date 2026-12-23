// The menu bar, Task 3: Legacy after a dragged column is a fresh Legacy load, and the touch layout is the same in both modes (no menu bar).
import { test, expect } from '@playwright/test';
import { box, chooseMenuMode, dragBy, menuButtons, openIn, openUi, type Box } from './support/ui';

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
    await fresh.guards.expectClean();
    await dragged.guards.expectClean();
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
