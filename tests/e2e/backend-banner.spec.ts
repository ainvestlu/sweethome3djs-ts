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
