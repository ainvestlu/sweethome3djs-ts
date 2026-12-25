// A recovered home saves from the file its work started from (page-code wave, plan 6, Task 8, defect 863): the work is kept by the 401 of a save, a second browser context logged in as the
// same user saves a newer file, and after the login the recovery question says the work started from an older version; Recover, then the first save is refused (409, "A newer version
// exists") and the work stays. A wrong started-from (the stored file instead of the work's own) makes this test fail: the save would go through.
import { test, expect, type Browser, type Page } from '@playwright/test';
import { acceptConsoleErrors, consoleErrorsBesides404, designAddress, failedLoadLine, recoveredCopies, seedDesign } from './support/backend';
import { snapshotDataDir } from './support/data-dir';
import { attachGuards, EN_404_PATHS } from './support/guards';
import { answerDialog, dialogBody, dialogButtons, dialogByTitle, toolbarButton } from './support/ui';

interface PageHome { isModified(): boolean; isRecovered(): boolean; getWalls(): unknown[] }
declare const application: { getHomes(): PageHome[] };
interface MockState { readonly designs: Record<string, { readonly files: number }> }

let restoreData: () => void;
test.beforeAll(() => {
  restoreData = snapshotDataDir();
});
test.afterAll(() => {
  restoreData();
});

async function build(page: Page): Promise<void> {
  await page.evaluate(() => {
    const home = Reflect.get(window, 'application').getHomes()[0];
    home.addWall(Reflect.construct(Reflect.get(window, 'Wall'), [0, 0, 400, 0, 7.5, home.getWallHeight()]));
    home.setModified(true);
  });
}

const banner = (page: Page) => page.locator('.backend-banner');

/** Opens design <id>, builds a wall, ends the session, saves (401): the log-in dialog is up and the work is kept in the browser. Returns the dialog's Log in button. */
async function endSession(page: Page, id: number) {
  // ping=600: the lock is not renewed during the spec (a renewal after the session ended would add a 401 of its own, as the clock runs long under load); the mock keeps it for the design
  await page.goto(designAddress(id, '&ping=600'));
  await expect(page.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
  await expect.poll(() => page.evaluate(() => application.getHomes().length)).toBe(1);
  await build(page);
  expect((await page.request.post('/__mock/session/expire')).status()).toBe(200);
  await toolbarButton(page, 'Save home').click();
  const ended = dialogByTitle(page, 'Session ended');
  await expect(ended).toBeVisible();
  expect(await page.evaluate(() => application.getHomes()[0].isModified())).toBe(true);
  // the work is kept in this browser before the login is offered
  const logIn = dialogButtons(ended).filter({ hasText: 'Log in' });
  await expect(logIn).toBeEnabled();
  expect(await recoveredCopies(page)).toBe(1);
  await expect(dialogButtons(ended).filter({ hasText: 'Save to computer' })).toBeVisible();
  return logIn;
}

/** A second browser context logged in as the same user (dev), which saves a wall as the design's first file. */
async function saveNewerFile(browser: Browser, id: number): Promise<void> {
  const context = await browser.newContext({ baseURL: test.info().project.use.baseURL, locale: 'en-US', viewport: { width: 1280, height: 800 } });
  try {
    const other = await context.newPage();
    await other.goto(`/login?user=dev&return=${encodeURIComponent(designAddress(id))}`);
    await expect(other.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
    await expect.poll(() => other.evaluate(() => application.getHomes().length)).toBe(1);
    await build(other);
    await toolbarButton(other, 'Save home').click();
    await expect.poll(async () => ((await (await other.request.get('/__mock/state')).json()) as MockState).designs[String(id)]?.files).toBe(1);
  } finally {
    await context.close();
  }
}

test('a recovered home saves from the file its work started from: a newer stored file is found by the first save (409), and the work stays', async ({ page, request, browser }) => {
  const id = await seedDesign(request, null, 'Newer file');
  const guards = await attachGuards(page, EN_404_PATHS);
  const logIn = await endSession(page, id);
  await saveNewerFile(browser, id);
  await logIn.click();
  await expect.poll(() => new URL(page.url()).pathname + new URL(page.url()).search, { timeout: 10_000 }).toBe(designAddress(id));
  const question = dialogByTitle(page, 'Unsaved work found');
  await expect(question).toBeVisible();
  await expect(dialogBody(question)).toContainText('It started from an older version of this design');
  await answerDialog(question, 'Recover');
  await expect.poll(() => page.evaluate(() => application.getHomes()[0].getWalls().length)).toBe(1);
  await expect(banner(page)).toContainText('A newer version of this design has been saved');
  await toolbarButton(page, 'Save home').click();
  const stale = dialogByTitle(page, 'A newer version exists');
  await expect(stale).toBeVisible();
  await answerDialog(stale, 'Keep editing');
  // a recovered home is the unsaved work: it stays recovered (the page asks before closing it) and the wall is still there
  expect(await page.evaluate(() => application.getHomes()[0].isRecovered())).toBe(true);
  expect(await page.evaluate(() => application.getHomes()[0].getWalls().length)).toBe(1);
  expect(((await (await page.request.get('/__mock/state')).json()) as MockState).designs[String(id)]?.files).toBe(1);
  expect(consoleErrorsBesides404(guards)).toEqual([failedLoadLine(401), failedLoadLine(409)]);
  acceptConsoleErrors(guards);
  await guards.expectClean();
});
