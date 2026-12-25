// An expired login keeps the work (page-code wave, plan 6, Task 8, defect 863): the save answered 401 asks to log in again in a dialog of the page, the work is written to the recovery store
// first, and after the login the design reopens with the question "Unsaved work found", whose Recover brings the work back; the first save then names the file the work started from.
// (The newer stored file case is in backend-stale.spec.ts.)
import { test, expect, type Page } from '@playwright/test';
import { acceptConsoleErrors, consoleErrorsBesides404, designAddress, failedLoadLine, recoveredCopies, seedDesign } from './support/backend';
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

test('an expired session keeps the work, asks to log in, and the design reopens with the recovered work after login', async ({ page, request }) => {
  const id = await seedDesign(request, null, 'Session ends');
  const guards = await attachGuards(page, EN_404_PATHS);
  const logIn = await endSession(page, id);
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
  // the copy of the work goes a second after the save
  await expect.poll(() => recoveredCopies(page), { timeout: 5000 }).toBe(0);
  // the 401 of the first save is the one console error besides the contract's 404s
  expect(consoleErrorsBesides404(guards)).toEqual([failedLoadLine(401)]);
  acceptConsoleErrors(guards);
  await guards.expectClean();
});
