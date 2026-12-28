// The menu bar, Task 2, what the items are and do (docs/superpowers/plans/2026-12-23-menu-bar.md Review Focus 2 and 3): every action of the toolbar and of the four right-click menus is in the bar, once;
// a disabled item is greyed and does nothing; the bar follows the toolbar. The contents are in ui-menubar-3.spec.ts.
import { test, expect, type Locator, type Page } from '@playwright/test';
import { snapshotDataDir, storedPreferencesText } from './support/data-dir';
import { barItem, buildSelectionHome, catalog, furnitureList, MENUS, openBarMenu, openIn, openPopupMenus, plan, planEmptyPoint, planPoint, popupMenu, popupSubMenu, select, toolbarButton, view3D, type Selection } from './support/ui';

const SELECTIONS: readonly Selection[] = ['nothing', 'wall', 'room', 'piece'];

/** The toolbar's buttons that show (those of the containers do not in a home without one), by the name of their action (the page gives each button the id `toolbar-button-<ACTION>`). */
async function toolbarActions(page: Page): Promise<string[]> {
  return page.locator('#home-pane-toolbar button:not([hidden])').evaluateAll((buttons) => buttons.map((button) => button.id.replace(/^toolbar-button-/, '')));
}

/** The labels of the entries of the right-click menu opened on `target`, a sub menu's entries as `<sub menu> > <entry>`; the menu is closed again. */
async function rightClickLabels(page: Page, target: Locator, position?: { x: number; y: number }): Promise<string[]> {
  const labels: string[] = [];
  const entries = await popupMenu(page, target, position);
  const subMenus = ['Align or distribute furniture', 'Sort by', 'Display column', 'Modify text style', 'Go to point of view'];
  for (const entry of entries) {
    if ('separator' in entry) continue;
    labels.push(entry.label);
    if (subMenus.includes(entry.label)) {
      labels.push(...(await popupSubMenu(page, entry.label)).flatMap((sub) => ('separator' in sub ? [] : [`${entry.label} > ${sub.label}`])));
    }
  }
  await page.keyboard.press('Escape');
  await expect(openPopupMenus(page)).toHaveCount(0);
  return labels;
}

test('every toolbar and right-click action is in the bar, once', async ({ browser, baseURL }) => {
  const { page, guards } = await openIn(browser, baseURL, 'modern');
  try {
    await buildSelectionHome(page);
    // the bar: the action each item names (data-action), and each item's label (a sub menu's entries as `<sub menu> > <entry>`), over the six menus
    const actions: string[] = [];
    const labels: string[] = [];
    for (const name of MENUS) {
      let parent = '';
      for (const row of await openBarMenu(page, name)) {
        if ('separator' in row) continue;
        if (row.depth === 0) parent = row.label;
        if (row.action !== null) actions.push(row.action);
        labels.push(row.depth === 0 ? row.label : `${parent} > ${row.label}`);
      }
      await page.keyboard.press('Escape');
    }
    // the toolbar: each button once; the two that swap with their opposite (magnetism, the base plan's lock) stand for both
    const swapped: Record<string, string> = { DISABLE_MAGNETISM: 'MAGNETISM', ENABLE_MAGNETISM: 'MAGNETISM', LOCK_BASE_PLAN: 'BASE_PLAN_LOCK', UNLOCK_BASE_PLAN: 'BASE_PLAN_LOCK' };
    const key = (action: string): string => swapped[action] ?? action;
    const toolbar = await toolbarActions(page);
    expect(toolbar, 'the toolbar has its 37 buttons').toHaveLength(37);
    for (const action of toolbar) {
      expect(actions.filter((found) => key(found) === key(action)), `the toolbar button ${action} is once in the bar`).toHaveLength(1);
    }
    expect(new Set(actions).size, 'no action twice').toBe(actions.length);
    // the right-click menus (catalogue, furniture list, plan and 3D view, with each selection): each entry once in the bar. The catalogue menu's two actions read as the home's
    // Modify furniture... and Import furniture... in that right-click menu, and have their own text in the bar (checked below)
    expect(labels.filter((found) => found === 'Modify catalogue piece...' || found === 'Import into catalogue...')).toHaveLength(2);
    const rightClick: string[] = [];
    for (const [selection, x, y] of [['nothing', 380, 280], ['wall', 100, 0], ['room', 50, 250], ['piece', 200, 150]] as const) {
      await select(page, selection);
      const point = selection === 'nothing' ? await planEmptyPoint(page) : await planPoint(page, x, y);
      rightClick.push(...(await rightClickLabels(page, plan.canvas(page), point)));
    }
    await select(page, 'nothing');
    rightClick.push(...(await rightClickLabels(page, view3D.canvas(page))));
    rightClick.push(...(await rightClickLabels(page, furnitureList.pane(page), await furnitureList.emptyPoint(page))));
    await select(page, 'piece');
    rightClick.push(...(await rightClickLabels(page, furnitureList.row(page, 'Bed'), { x: 20, y: 5 })));
    await select(page, 'nothing');
    await catalog.piece(page, 'Bed').click();
    rightClick.push(...(await rightClickLabels(page, catalog.piece(page, 'Bed'), { x: 5, y: 5 })));
    expect(new Set(rightClick).size, 'the right-click menus gave their entries').toBeGreaterThan(50);
    for (const label of new Set(rightClick)) {
      expect(labels.filter((found) => found === label), `the right-click entry "${label}" is once in the bar`).toHaveLength(1);
    }
    await guards.expectClean();
  } finally {
    await page.context().close();
  }
});

test('disabled items are drawn greyed and do nothing, with a click and with Enter', async ({ browser, baseURL }) => {
  const { page, guards } = await openIn(browser, baseURL, 'modern');
  try {
    await buildSelectionHome(page);
    // spies on two actions of the page: Cut (disabled with nothing selected) and Select all (enabled)
    await page.evaluate(() => {
      const application = Reflect.get(window, 'application');
      const view = application.getHomeController(application.getHomes()[0]).getView();
      const spies: Record<string, number> = { CUT: 0, SELECT_ALL: 0 };
      for (const name of Object.keys(spies)) {
        const action = view.getAction(name);
        const performed = action.actionPerformed;
        action.actionPerformed = function (...args: unknown[]): void {
          spies[name] += 1;
          performed.apply(action, args);
        };
      }
      Reflect.set(window, '__spies', spies);
    });
    const spies = (): Promise<Record<string, number>> => page.evaluate(() => Reflect.get(window, '__spies'));
    await openBarMenu(page, 'Edit');
    const cut = barItem(page, 'Cut');
    await expect(cut).toHaveAttribute('aria-disabled', 'true');
    // (force: Playwright does not click what the page says is disabled, and this click is to prove the page does nothing with it)
    await cut.click({ force: true });
    // the menu stays open: nothing was chosen
    await expect(openPopupMenus(page)).toHaveCount(1);
    await expect(cut).toHaveAttribute('aria-disabled', 'true');
    // Enter on the focused disabled item does nothing either
    await cut.focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    await expect(openPopupMenus(page)).toHaveCount(1);
    // the enabled one runs (the check that the spies see an action that runs), and closes the menu
    await barItem(page, 'Select all').click();
    await expect(openPopupMenus(page)).toHaveCount(0);
    await expect.poll(spies).toEqual({ CUT: 0, SELECT_ALL: 1 });
    // a disabled sub menu does not open
    await openBarMenu(page, 'Furniture');
    const align = barItem(page, 'Align or distribute furniture');
    await align.click({ force: true });
    await expect(align.locator(':scope > ul.items.visible')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await guards.expectClean();
  } finally {
    await page.context().close();
  }
});

test('selection follows the toolbar: a toggle chosen on the toolbar is marked in the bar at once, and the swapping items show the other action', async ({ browser, baseURL }) => {
  // Disable magnetism makes the page write its preferences to the dev server's data directory: put it back as found
  const restoreData = snapshotDataDir();
  const { page, guards } = await openIn(browser, baseURL, 'modern');
  try {
    const marked = async (menu: string): Promise<string[]> => {
      const rows = await openBarMenu(page, menu);
      await page.keyboard.press('Escape');
      return rows.flatMap((row) => ('separator' in row || row.checked !== true ? [] : [row.label]));
    };
    expect(await marked('Plan')).toEqual(['Select']);
    await toolbarButton(page, 'Create walls').click();
    expect(await marked('Plan')).toEqual(['Create walls']);
    await toolbarButton(page, 'Pan in plan').click();
    expect(await marked('Plan')).toEqual(['Pan']);
    expect(await marked('3D view')).toEqual(['Aerial view', 'Display selected level']);
    await toolbarButton(page, 'View from a human observer point of view').click();
    expect(await marked('3D view')).toEqual(['Virtual visit', 'Display selected level']);
    // the other way: a choice in the bar is marked on the toolbar
    await openBarMenu(page, 'Plan');
    await barItem(page, 'Create rooms').click();
    await expect(toolbarButton(page, 'Create rooms')).toHaveClass(/selected/);
    expect(await marked('Plan')).toEqual(['Create rooms']);
    // magnetism and the lock of the base plan swap their text with the toolbar's
    const planLabels = async (): Promise<string[]> => {
      const rows = await openBarMenu(page, 'Plan');
      await page.keyboard.press('Escape');
      return rows.flatMap((row) => ('separator' in row ? [] : [row.label]));
    };
    expect(await planLabels()).toEqual(expect.arrayContaining(['Disable magnetism', 'Lock base plan']));
    await toolbarButton(page, 'Disable magnetism').click();
    await toolbarButton(page, 'Lock base plan').click();
    const swapped = await planLabels();
    expect(swapped).toEqual(expect.arrayContaining(['Enable magnetism', 'Unlock base plan']));
    expect(swapped).not.toEqual(expect.arrayContaining(['Disable magnetism']));
    expect(swapped).not.toEqual(expect.arrayContaining(['Lock base plan']));
    // magnetism back on, and wait until the page's last write (a moment after the change) has landed, so that it cannot come after the restore below
    await toolbarButton(page, 'Enable magnetism').click();
    await expect.poll(storedPreferencesText, 'the last preferences write').toContain('magnetismEnabled":"true"');
    await guards.expectClean();
  } finally {
    await page.context().close();
    restoreData();
  }
});

