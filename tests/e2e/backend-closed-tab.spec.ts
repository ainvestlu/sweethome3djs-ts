// A closed tab keeps its work (page-code wave, plan 6, Task 15, defect 869): the page keeps the unsaved work in the recovery store as soon as it is hidden (a closing tab, a tab left,
// a minimised window), instead of at the next timer (60 s). The spec edits, hides the page, closes the tab well under a minute after the edit, opens the design again in a new tab and finds
// the question "Unsaved work found" with the wall in it. Headless Chromium never hides a page by itself (a second tab in front does not), so the spec sets the page's visibility state and
// fires the event the browser fires: the page's own listener is what is under test. A saved home writes nothing (the unit test of RecoveryModel.keepWhenHidden; here the home is edited).
import { test, expect, type Page } from '@playwright/test';
import { designAddress, recoveredCopies, seedDesign } from './support/backend';
import { snapshotDataDir } from './support/data-dir';
import { answerDialog, dialogByTitle } from './support/ui';

interface PageHome { getWalls(): unknown[] }
declare const application: { getHomes(): PageHome[] };

let restoreData: () => void;
test.beforeAll(() => {
  restoreData = snapshotDataDir();
});
test.afterAll(() => {
  restoreData();
});

/** Makes the page tell that it is hidden, as the browser does before a tab closes. */
function hide(page: Page): Promise<void> {
  return page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));
  });
}

test('a tab closed seconds after an edit offers the work when the design is opened again', async ({ page, context, request }) => {
  const id = await seedDesign(request, null, 'Closed tab');
  await page.goto(designAddress(id, '&ping=600'));
  await expect(page.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
  await expect.poll(() => page.evaluate(() => application.getHomes().length)).toBe(1);
  await page.evaluate(() => {
    const home = Reflect.get(window, 'application').getHomes()[0];
    home.addWall(Reflect.construct(Reflect.get(window, 'Wall'), [0, 0, 400, 0, 7.5, home.getWallHeight()]));
    home.setModified(true);
  });
  expect(await recoveredCopies(page)).toBe(0);
  // far under the 60 s of the timer: only the hiding of the page can have kept the work
  await hide(page);
  await expect.poll(() => recoveredCopies(page)).toBe(1);
  await page.close();
  const again = await context.newPage();
  await again.goto(designAddress(id, '&ping=600'));
  await expect.poll(() => again.evaluate(() => Reflect.get(window, 'application')?.getHomes().length)).toBe(1);
  const question = dialogByTitle(again, 'Unsaved work found');
  await expect(question).toBeVisible();
  await answerDialog(question, 'Recover');
  await expect.poll(() => again.evaluate(() => application.getHomes()[0].getWalls().length)).toBe(1);
});
