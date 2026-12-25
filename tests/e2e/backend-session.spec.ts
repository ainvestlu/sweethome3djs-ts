// The backend contract's visible side (page-code wave, plan 6, Task 8, defect 863): the edit lock taken on opening, a second user opening the design read-only with the holder and the time
// in the banner, and a save after a lost lock answered with the three choices of the dialog (the work stays in the page). The lock's renewal and release are in backend-lock.spec.ts, the
// banner's lines for what a renewal answers in backend-banner.spec.ts.
// Each user is a browser context of its own (the mock keys its session by cookie): `dev` by default, `other` through /login?user=other.
import { test, expect, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { acceptConsoleErrors, consoleErrorsBesides404, designAddress, failedLoadLine, seedDesign } from './support/backend';
import { snapshotDataDir } from './support/data-dir';
import { attachGuards, EN_404_PATHS, type Guards } from './support/guards';
import { answerDialog, dialogButtons, dialogByTitle, toolbarButton } from './support/ui';

interface PageHome { isModified(): boolean }
declare const application: { getHomes(): PageHome[]; getBackend(): { session: { stop(): void } } };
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

/** A second browser context, logged in as the user `other` of the mock. */
async function otherUser(browser: Browser, id: number): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({ baseURL: test.info().project.use.baseURL, locale: 'en-US', viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  await page.goto(`/login?user=other&return=${encodeURIComponent(designAddress(id))}`);
  return { context, page };
}

async function build(page: Page): Promise<void> {
  await page.evaluate(() => {
    const home = Reflect.get(window, 'application').getHomes()[0];
    home.addWall(Reflect.construct(Reflect.get(window, 'Wall'), [0, 0, 400, 0, 7.5, home.getWallHeight()]));
    home.setModified(true);
  });
}

const banner = (page: Page) => page.locator('.backend-banner');

// the mock's /__mock/state names the user who opened the design (dev) as its holder
test('opening takes the lock', async ({ page, request }) => {
  const id = await seedDesign(request, null, 'Lock taken');
  expect(await holderOf(page, id)).toBeNull();
  const guards = await openDesign(page, id);
  await expect.poll(() => holderOf(page, id)).toBe('dev');
  await expect(banner(page)).toBeHidden();
  await guards.expectClean();
});

test('a second user opens read-only, with the holder and time in the banner, and Save disabled', async ({ page, request, browser }) => {
  const id = await seedDesign(request, null, 'Held design');
  await openDesign(page, id);
  await expect.poll(() => holderOf(page, id)).toBe('dev');
  const second = await otherUser(browser, id);
  try {
    const guards = await attachGuards(second.page, EN_404_PATHS);
    await expect(second.page.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
    await expect.poll(() => second.page.evaluate(() => application.getHomes().length)).toBe(1);
    await expect(banner(second.page)).toBeVisible();
    await expect(banner(second.page)).toContainText(/dev has been editing this design since \d{4}-\d{2}-\d{2}/);
    await expect(toolbarButton(second.page, 'Save home')).toBeDisabled();
    expect(await holderOf(page, id)).toBe('dev');
    await guards.expectClean();
  } finally {
    await second.context.close();
  }
});

// Keep editing leaves the home modified; Save to computer downloads the design as a .sh3d (the file the computer-file actions write, not the brief's .sh3x)
test('a save after a lost lock shows the 409 dialog with its three choices', async ({ page, request, browser }) => {
  const id = await seedDesign(request, null, 'Lock lost');
  const guards = await openDesign(page, id);
  await expect.poll(() => holderOf(page, id)).toBe('dev');
  await build(page);
  // the lock lapses (the page lets it go), and another user opens the design and takes it
  await page.evaluate(() => application.getBackend().session.stop());
  await expect.poll(() => holderOf(page, id)).toBeNull();
  const second = await otherUser(browser, id);
  try {
    await expect(second.page.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
    await expect.poll(() => holderOf(page, id)).toBe('other');
    await toolbarButton(page, 'Save home').click();
    const dialog = dialogByTitle(page, 'Design taken over');
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('other is now editing this design');
    await expect(dialogButtons(dialog)).toHaveText(['Save as a new design', 'Save to computer', 'Keep editing']);
    await answerDialog(dialog, 'Keep editing');
    expect(await page.evaluate(() => application.getHomes()[0].isModified())).toBe(true);
    // the same dialog again: Save to computer writes the file
    await toolbarButton(page, 'Save home').click();
    const again = dialogByTitle(page, 'Design taken over');
    await expect(again).toBeVisible();
    const download = page.waitForEvent('download');
    await dialogButtons(again).filter({ hasText: 'Save to computer' }).click();
    expect((await download).suggestedFilename()).toBe('Lock lost.sh3d');
    expect(await page.evaluate(() => application.getHomes()[0].isModified())).toBe(true);
    // the two saves' 409s are the only console errors besides the contract's 404s
    expect(consoleErrorsBesides404(guards)).toEqual([failedLoadLine(409), failedLoadLine(409)]);
    acceptConsoleErrors(guards);
    await guards.expectClean();
  } finally {
    await second.context.close();
  }
});
