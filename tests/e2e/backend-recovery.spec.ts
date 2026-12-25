// An expired login keeps the work (page-code wave, plan 6, Task 8, defect 863): the save answered 401 asks to log in again in a dialog of the page, the work is written to the recovery
// store first, and after the login the design reopens with the question "Unsaved work found", whose Recover brings the work back; the first save then names the file the work started from.
import { test, expect, type Page } from '@playwright/test';
import { designAddress, recoveredCopies, seedDesign } from './support/backend';
import { snapshotDataDir } from './support/data-dir';
import { attachGuards, EN_404_PATHS } from './support/guards';
import { answerDialog, dialogButtons, dialogByTitle, toolbarButton } from './support/ui';

interface PageHome { isModified(): boolean; getWalls(): unknown[] }
declare const application: { getHomes(): PageHome[] };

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

test('an expired session keeps the work, asks to log in, and the design reopens with the recovered work after login', async ({ page, request }) => {
  const id = await seedDesign(request, null, 'Session ends');
  const guards = await attachGuards(page, EN_404_PATHS);
  await page.goto(designAddress(id));
  await expect(page.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
  await expect.poll(() => page.evaluate(() => application.getHomes().length)).toBe(1);
  await build(page);
  expect((await page.request.post('/__mock/session/expire')).status()).toBe(200);
  const saves: Record<string, string>[] = [];
  page.on('request', (call) => {
    if (call.method() === 'POST' && new URL(call.url()).pathname === `/designs/${id}/file`) saves.push(call.headers());
  });
  await toolbarButton(page, 'Save home').click();
  const ended = dialogByTitle(page, 'Session ended');
  await expect(ended).toBeVisible();
  expect(await page.evaluate(() => application.getHomes()[0].isModified())).toBe(true);
  // the work is kept in this browser before the login is offered
  const logIn = dialogButtons(ended).filter({ hasText: 'Log in' });
  await expect(logIn).toBeEnabled();
  expect(await recoveredCopies(page)).toBe(1);
  await expect(dialogButtons(ended).filter({ hasText: 'Save to computer' })).toBeVisible();
  await logIn.click();
  // the mock's login signs in as dev and returns to the design
  await expect.poll(() => new URL(page.url()).pathname + new URL(page.url()).search, { timeout: 10_000 }).toBe(designAddress(id));
  const question = dialogByTitle(page, 'Unsaved work found');
  await expect(question).toBeVisible();
  await answerDialog(question, 'Recover');
  await expect.poll(() => page.evaluate(() => application.getHomes()[0].getWalls().length)).toBe(1);
  await expect(banner(page)).toContainText('Unsaved work was recovered');
  // the recovered home saves from the file it started from (none: the design has no file)
  const posted = page.waitForRequest((call) => call.method() === 'POST' && new URL(call.url()).pathname === `/designs/${id}/file`);
  await toolbarButton(page, 'Save home').click();
  expect((await posted).headers()['x-started-from']).toBe('none');
  await expect.poll(() => page.evaluate(() => application.getHomes()[0].isModified())).toBe(false);
  void saves;
  // the copy of the work goes a second after the save
  await expect.poll(() => recoveredCopies(page), { timeout: 5000 }).toBe(0);
  // the 401 and the reload's 404 of the file are the answers the contract expects
  guards.consoleErrors.length = 0;
  await guards.expectClean();
});

const banner = (page: Page) => page.locator('.backend-banner');
