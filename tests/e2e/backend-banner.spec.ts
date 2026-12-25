// What the page's session listener shows when a lock renewal is answered badly (page-code wave, plan 6, Task 8, defect 863): the renewal is the lock POST, which the spec answers by page.route.
// `?ping=1` makes the interval one second and a real click is the input that makes the next interval renew. A 500 is a failed renewal (the banner says so, and the next answered renewal
// takes the line down), a 409 is a lock taken by someone else, a 401 is a login that ended (the log-in dialog and the banner line).
import { test, expect, type Page } from '@playwright/test';
import { acceptConsoleErrors, consoleErrorsBesides404, designAddress, failedLoadLine, seedDesign } from './support/backend';
import { snapshotDataDir } from './support/data-dir';
import { attachGuards, EN_404_PATHS, type Guards } from './support/guards';
import { dialogByTitle } from './support/ui';

declare const application: { getHomes(): unknown[] };

let restoreData: () => void;
test.beforeAll(() => {
  restoreData = snapshotDataDir();
});
test.afterAll(() => {
  restoreData();
});

async function openDesign(page: Page, id: number): Promise<Guards> {
  const guards = await attachGuards(page, EN_404_PATHS);
  await page.goto(designAddress(id, '&ping=1'));
  await expect(page.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
  await expect.poll(() => page.evaluate(() => application.getHomes().length)).toBe(1);
  return guards;
}

const banner = (page: Page) => page.locator('.backend-banner');
const lockAnswer = (page: Page, id: number, status: number, body: string) => page.route(`**/designs/${id}/lock`,
  (route) => (route.request().method() === 'POST' ? route.fulfill({ status, contentType: 'application/json', body }) : route.continue()));

test('a failed renewal says so in the banner, and the next answered one takes the line down', async ({ page, request }) => {
  const id = await seedDesign(request, null, 'Renewal fails');
  const guards = await openDesign(page, id);
  await lockAnswer(page, id, 500, '{"message":"boom"}');
  await page.mouse.click(300, 300);
  await expect(banner(page)).toContainText('could not renew your editing lock (error 500)');
  await page.unroute(`**/designs/${id}/lock`);
  // a failed renewal asks again at the next interval whatever the user does
  await expect(banner(page)).toBeHidden();
  expect(consoleErrorsBesides404(guards).length).toBeGreaterThan(0);
  expect(new Set(consoleErrorsBesides404(guards))).toEqual(new Set([failedLoadLine(500)]));
  acceptConsoleErrors(guards);
  await guards.expectClean();
});

test('a renewal answered 409 shows the lock taken by someone else in the banner', async ({ page, request }) => {
  const id = await seedDesign(request, null, 'Renewal conflict');
  const guards = await openDesign(page, id);
  await lockAnswer(page, id, 409, JSON.stringify({ error: 'lock', holder: 'other', since: '2026-12-25T09:05:00+00:00' }));
  await page.mouse.click(300, 300);
  await expect(banner(page)).toContainText('other is now editing this design');
  expect(consoleErrorsBesides404(guards)).toEqual([failedLoadLine(409)]);
  acceptConsoleErrors(guards);
  await guards.expectClean();
});

test('a renewal answered 401 shows the login that ended: the banner line and the log-in dialog', async ({ page, request }) => {
  const id = await seedDesign(request, null, 'Renewal ends');
  const guards = await openDesign(page, id);
  await lockAnswer(page, id, 401, '{"message":"Not logged in."}');
  await page.mouse.click(300, 300);
  await expect(dialogByTitle(page, 'Session ended')).toBeVisible();
  await expect(banner(page)).toContainText('Your login has ended');
  expect(consoleErrorsBesides404(guards)).toEqual([failedLoadLine(401)]);
  acceptConsoleErrors(guards);
  await guards.expectClean();
});

// The whole banner, not only the bar: it lies inside the 3D view and covers no other control, and the time slider still takes a click (final review, I2).
test('the read-only banner lies inside the 3D view and covers no other control, at 1280x720 and at 700x632', async ({ page, request, browser }) => {
  const id = await seedDesign(request, null, 'Held design, whole banner');
  await openDesign(page, id);
  const context = await browser.newContext({ baseURL: test.info().project.use.baseURL, locale: 'en-US', viewport: { width: 1280, height: 720 } });
  try {
    const reader = await context.newPage();
    await reader.goto(`/login?user=other&return=${encodeURIComponent(designAddress(id))}`);
    await expect(reader.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
    await expect.poll(() => reader.evaluate(() => application.getHomes().length)).toBe(1);
    await expect(banner(reader)).toContainText('has been editing this design since');
    for (const size of [{ width: 1280, height: 720, at: 0.75 }, { width: 700, height: 632, at: 0.25 }]) {
      await reader.setViewportSize(size);
      await expect(reader.locator('.lighting-bar-time')).toBeVisible();
      const report = await reader.evaluate(() => {
        const banner = document.querySelector('.backend-banner');
        const view = document.getElementById('home-3D-view');
        if (banner === null || view === null) return { problems: ['no banner or no 3D view'], rect: '' };
        const b = banner.getBoundingClientRect();
        const v = view.getBoundingClientRect();
        const problems: string[] = [];
        if (b.left < v.left || b.right > v.right || b.top < v.top || b.bottom > v.bottom) {
          problems.push(`banner ${Math.round(b.left)},${Math.round(b.top)}-${Math.round(b.right)},${Math.round(b.bottom)} is outside the 3D view ${Math.round(v.left)},${Math.round(v.top)}-${Math.round(v.right)},${Math.round(v.bottom)}`);
        }
        // every control that is not the 3D view or the banner must be free of the banner's rectangle
        const controls = ['.lighting-bar', '.tree-table', '#home-plan', '#furniture-plan-splitter', '#plan-3D-view-splitter', '#toolbar', '.pane-splitter', '#catalog-view', '#furniture-view'];
        for (const selector of controls) {
          for (const element of Array.from(document.querySelectorAll(selector))) {
            if (banner.contains(element) || element.contains(banner) || element.contains(view)) continue;
            const r = element.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) continue;
            if (r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top) problems.push(`the banner overlaps ${selector}`);
          }
        }
        return { problems, rect: '' };
      });
      expect(report.problems, `${size.width}x${size.height}`).toEqual([]);
      const slider = reader.locator('.lighting-bar-time');
      const box = await slider.boundingBox();
      if (box === null) throw new Error('the time slider is not shown');
      const before = await reader.locator('.lighting-bar-time-label').textContent();
      await reader.mouse.click(box.x + box.width * size.at, box.y + box.height / 2);
      await expect(reader.locator('.lighting-bar-time-label')).not.toHaveText(before ?? '');
    }
  } finally {
    await context.close();
  }
});

// The read-only line stays up (it has no way to be closed while the design is held), so it must not cover the lighting bar: a reader looks, and lighting is looking (final review, I2).
test('the read-only banner covers no control of the lighting bar, at 1280x720 and at 700x632', async ({ page, request, browser }) => {
  const id = await seedDesign(request, null, 'Held design');
  await openDesign(page, id);
  const context = await browser.newContext({ baseURL: test.info().project.use.baseURL, locale: 'en-US', viewport: { width: 1280, height: 720 } });
  try {
    const reader = await context.newPage();
    await reader.goto(`/login?user=other&return=${encodeURIComponent(designAddress(id))}`);
    await expect(reader.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
    await expect.poll(() => reader.evaluate(() => application.getHomes().length)).toBe(1);
    await expect(banner(reader)).toContainText('has been editing this design since');
    for (const size of [{ width: 1280, height: 720, at: 0.75 }, { width: 700, height: 632, at: 0.25 }]) {
      await reader.setViewportSize(size);
      const slider = reader.locator('.lighting-bar-time');
      await expect(slider).toBeVisible();
      // every point of the bar's own controls is the control, not the banner
      const covered = await reader.evaluate(() => {
        const bar = document.querySelector('.lighting-bar');
        if (bar === null) return ['no bar'];
        const rect = bar.getBoundingClientRect();
        const found: string[] = [];
        for (const fx of [0.1, 0.3, 0.5, 0.7, 0.9]) {
          const top = document.elementFromPoint(rect.left + rect.width * fx, rect.top + rect.height / 2);
          if (top === null || !bar.contains(top)) found.push(String(fx));
        }
        return found;
      });
      expect(covered, `${size.width}x${size.height}`).toEqual([]);
      // the settings menu, which opens upward from the bar, is not covered either
      await reader.locator('.lighting-bar-settings').click();
      const menuCovered = await reader.evaluate(() => {
        const menu = document.querySelector('.lighting-bar-menu');
        if (menu === null) return ['no menu'];
        const rect = menu.getBoundingClientRect();
        const found: string[] = [];
        for (const [fx, fy] of [[0.1, 0.1], [0.9, 0.1], [0.5, 0.5], [0.1, 0.9], [0.9, 0.9]]) {
          const top = document.elementFromPoint(rect.left + rect.width * fx, rect.top + rect.height * fy);
          if (top === null || !menu.contains(top)) found.push(`${fx},${fy}`);
        }
        return found;
      });
      expect(menuCovered, `menu ${size.width}x${size.height}`).toEqual([]);
      await reader.locator('.lighting-bar-settings').click();
      // and a real click on the slider changes the time
      await expect(reader.locator('.lighting-bar-menu').first()).toBeHidden();
      const box = await slider.boundingBox();
      if (box === null) throw new Error('the time slider is not shown');
      const before = await reader.locator('.lighting-bar-time-label').textContent();
      await reader.mouse.click(box.x + box.width * size.at, box.y + box.height / 2);
      await expect(reader.locator('.lighting-bar-time-label')).not.toHaveText(before ?? '');
    }
  } finally {
    await context.close();
  }
});
