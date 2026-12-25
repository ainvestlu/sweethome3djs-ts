// The edit lock's two rules (page-code wave, plan 6, Task 8, defect 863; the dialogs are in backend-session.spec.ts): it is renewed only after real input (an interval with no input sends
// nothing, and one input makes one renewal), and closing the page releases it at once. The mock's `?ping=1` makes the interval one second.
import { test, expect, type Page } from '@playwright/test';
import { designAddress, seedDesign } from './support/backend';
import { snapshotDataDir } from './support/data-dir';
import { attachGuards, EN_404_PATHS, type Guards } from './support/guards';

declare const application: { getHomes(): unknown[] };
interface MockState { readonly designs: Record<string, { readonly holder: string | null }> }

let restoreData: () => void;
test.beforeAll(() => {
  restoreData = snapshotDataDir();
});
test.afterAll(() => {
  restoreData();
});

async function holderOf(page: Page, id: number): Promise<string | null> {
  const state = (await (await page.request.get('/__mock/state')).json()) as MockState;
  return state.designs[String(id)]?.holder ?? null;
}

async function openDesign(page: Page, id: number, query = ''): Promise<Guards> {
  const guards = await attachGuards(page, EN_404_PATHS);
  await page.goto(designAddress(id, query));
  await expect(page.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
  await expect.poll(() => page.evaluate(() => application.getHomes().length)).toBe(1);
  return guards;
}

test('no input, no ping; input, one ping', async ({ page, request }) => {
  const id = await seedDesign(request, null, 'Pings');
  const locks: string[] = [];
  page.on('request', (call) => {
    if (call.method() === 'POST' && new URL(call.url()).pathname === `/designs/${id}/lock`) locks.push(call.url());
  });
  // the page's clock is Playwright's: it runs as the real one until paused, then moves only when the test moves it (no waiting in real time)
  await page.clock.install();
  const guards = await openDesign(page, id, '&ping=1');
  await expect.poll(() => locks.length).toBe(1);
  await page.clock.pauseAt(new Date(Date.now() + 60_000));
  // three intervals with no input: the lock is not renewed
  await page.clock.runFor(3000);
  expect(locks.length).toBe(1);
  // one real input: the next interval renews it once, and the ones after it, with no more input, do not
  await page.mouse.click(300, 300);
  await page.clock.runFor(1000);
  await expect.poll(() => locks.length).toBe(2);
  await page.clock.runFor(3000);
  expect(locks.length).toBe(2);
  await guards.expectClean();
});

test('closing the page releases the lock', async ({ page, request }) => {
  const id = await seedDesign(request, null, 'Release');
  await openDesign(page, id);
  await expect.poll(() => holderOf(page, id)).toBe('dev');
  const other = await page.context().newPage();
  await page.close({ runBeforeUnload: true });
  await expect.poll(() => holderOf(other, id)).toBeNull();
  await other.close();
});
