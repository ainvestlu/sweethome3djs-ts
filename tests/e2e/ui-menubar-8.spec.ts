// The menu bar, fix round 1 of Task 2: no two items of a menu share a label (the catalogue's two actions have their own text), a menu releases what it
// registers when it closes, an item chosen after its action was disabled does nothing, and the sub menus fit in a small window.
import { test, expect } from '@playwright/test';
import { barItem, buildSelectionHome, openBarMenu, openIn, openPopupMenus, select, MENUS } from './support/ui';

test('no two items of a menu share a label, and the catalogue pair has its own text', async ({ browser, baseURL }) => {
  const { page, guards } = await openIn(browser, baseURL, 'modern');
  try {
    await buildSelectionHome(page);
    await select(page, 'wall');
    for (const name of MENUS) {
      const labels: string[] = [];
      let parent = '';
      for (const row of await openBarMenu(page, name)) {
        if ('separator' in row) continue;
        if (row.depth === 0) parent = row.label;
        labels.push(row.depth === 0 ? row.label : `${parent} > ${row.label}`);
      }
      await page.keyboard.press('Escape');
      const twice = labels.filter((label, index) => labels.indexOf(label) !== index);
      expect(twice, `${name}: labels found twice`).toEqual([]);
      if (name === 'Furniture') {
        expect(labels).toEqual(expect.arrayContaining(['Modify furniture...', 'Import furniture...', 'Modify catalogue piece...', 'Import into catalogue...']));
      }
    }
    await guards.expectClean();
  } finally {
    await page.context().close();
  }
});

test('a menu opened ten times holds the listeners it held the first time', async ({ browser, baseURL }) => {
  const { page, guards } = await openIn(browser, baseURL, 'modern');
  try {
    await buildSelectionHome(page);
    // the listeners the page's menu object has registered, read while the menu is open
    const count = (): Promise<number> => page.evaluate(() => {
      const popup = Reflect.get(Reflect.get(window, 'JSPopupMenu'), 'current');
      return Reflect.get(popup, 'listeners').length;
    });
    const counts: number[] = [];
    for (let i = 0; i < 10; i++) {
      await openBarMenu(page, 'Furniture');
      // the sub menus' items are built with the menu: hover one so that its listeners are in use too
      await barItem(page, 'Sort by').hover();
      counts.push(await count());
      await page.keyboard.press('Escape');
      await expect(openPopupMenus(page)).toHaveCount(0);
    }
    expect(counts[9], `listeners at each opening: ${counts.join(', ')}`).toBe(counts[0]);
    await guards.expectClean();
  } finally {
    await page.context().close();
  }
});

test('an item chosen after its action was disabled does nothing', async ({ browser, baseURL }) => {
  const { page, guards } = await openIn(browser, baseURL, 'modern');
  try {
    await buildSelectionHome(page);
    await select(page, 'wall');
    await page.evaluate(() => {
      const application = Reflect.get(window, 'application');
      const action = application.getHomeController(application.getHomes()[0]).getView().getAction('CUT');
      const performed = action.actionPerformed;
      let count = 0;
      action.actionPerformed = function (...args: unknown[]): void {
        count += 1;
        Reflect.set(window, '__cuts', count);
        performed.apply(action, args);
      };
      Reflect.set(window, '__cuts', 0);
    });
    await openBarMenu(page, 'Edit');
    await expect(barItem(page, 'Cut')).not.toHaveAttribute('aria-disabled', 'true');
    // the selection goes while the menu is open (the same as Ctrl+X cutting it): Cut is disabled now, and the menu still shows it as it was drawn
    await select(page, 'nothing');
    await barItem(page, 'Cut').click();
    await expect(openPopupMenus(page)).toHaveCount(0);
    // the menu closes at once and runs its action 50 ms later: wait for 150 ms of the page's own clock, then see that it did not
    await page.evaluate(() => new Promise<void>((done) => { const start = performance.now(); const tick = (): void => { if (performance.now() - start > 150) done(); else requestAnimationFrame(tick); }; tick(); }));
    expect(await page.evaluate(() => Reflect.get(window, '__cuts'))).toBe(0);
    await expect(page.locator('#home-pane-toolbar').getByTitle('Cut', { exact: true })).toBeDisabled();
    await guards.expectClean();
  } finally {
    await page.context().close();
  }
});

test('the sub menus fit in a window of 1024 by 768', async ({ browser, baseURL }) => {
  const { page, guards } = await openIn(browser, baseURL, 'modern');
  try {
    await page.setViewportSize({ width: 1024, height: 768 });
    await buildSelectionHome(page);
    for (const sub of ['Sort by', 'Display column']) {
      await openBarMenu(page, 'Furniture');
      await barItem(page, sub).hover();
      const box = await barItem(page, sub).locator(':scope > ul.items').boundingBox();
      if (box === null) throw new Error(`the sub menu ${sub} is not drawn`);
      expect(box.y, `${sub}: top edge`).toBeGreaterThanOrEqual(0);
      expect(box.y + box.height, `${sub}: bottom edge`).toBeLessThanOrEqual(768);
      expect(box.x + box.width, `${sub}: right edge`).toBeLessThanOrEqual(1024);
      await page.keyboard.press('Escape');
    }
    await guards.expectClean();
  } finally {
    await page.context().close();
  }
});
