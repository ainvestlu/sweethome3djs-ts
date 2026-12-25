// A save the backend answers with an error (docs/FORK.md, the backend page code): the page says so in a dialog, the home stays modified and the backend holds no file of it.
// The design is seeded through the mock's test hook; the 500 is a routed answer to the save's POST.
import { test, expect, type Page } from '@playwright/test';
import { designAddress, seedDesign } from './support/backend';
import { snapshotDataDir } from './support/data-dir';
import { attachGuards, EN_404_PATHS, type Guards } from './support/guards';
import { answerDialog, dialogBody, dialogByTitle, toolbarButton } from './support/ui';

interface PageHome { isModified(): boolean; setModified(modified: boolean): void }
declare const application: { getHomes(): PageHome[] };
interface MockState { readonly designs: Record<string, { readonly files: number }> }

let restoreData: () => void;
test.beforeAll(() => {
  restoreData = snapshotDataDir();
});
test.afterAll(() => {
  restoreData();
});

let guards: Guards;
async function openDesign(page: Page, id: number): Promise<void> {
  guards = await attachGuards(page, EN_404_PATHS);
  await page.goto(designAddress(id));
  await expect(page.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
  await expect.poll(() => page.evaluate(() => application.getHomes().length)).toBe(1);
}

/** Adds a wall to the page's home (the home is modified). */
async function build(page: Page): Promise<void> {
  await page.evaluate(() => {
    const home = Reflect.get(window, 'application').getHomes()[0];
    home.addWall(Reflect.construct(Reflect.get(window, 'Wall'), [0, 0, 400, 0, 7.5, home.getWallHeight()]));
    home.setModified(true);
  });
  expect(await page.evaluate(() => application.getHomes()[0].isModified())).toBe(true);
}

async function mockState(page: Page): Promise<MockState> {
  return (await (await page.request.get('/__mock/state')).json()) as MockState;
}

test('a 500 from the save is reported, and the home stays modified', async ({ page, request }) => {
  const id = await seedDesign(request, null, 'Save fails');
  await openDesign(page, id);
  await build(page);
  await page.route(`**/designs/${id}/file`, (route) => (route.request().method() === 'POST' ? route.fulfill({ status: 500, contentType: 'application/json', body: '{"message":"boom"}' }) : route.continue()));
  await toolbarButton(page, 'Save home').click();
  const dialog = dialogByTitle(page, 'The design was not saved');
  await expect(dialog).toBeVisible();
  await expect(dialogBody(dialog)).toContainText('The server could not save the design (error 500)');
  await answerDialog(dialog, 'Close');
  expect(await page.evaluate(() => application.getHomes()[0].isModified())).toBe(true);
  expect((await mockState(page)).designs[String(id)]?.files).toBe(0);
  // the 500 is the one console error of the test (the guard tolerates the 404 lines the page's other requests cause)
  expect(guards.consoleErrors.filter((text) => !text.includes('404 (Not Found)'))).toEqual(['Failed to load resource: the server responded with a status of 500 (Internal Server Error)']);
});

test('a 500 that answers an HTML page is reported as plain text: no element of the server\'s markup reaches the dialog', async ({ page, request }) => {
  const id = await seedDesign(request, null, 'Save fails with markup');
  await openDesign(page, id);
  await build(page);
  const html = '<h1>boom</h1><img src="/never-requested.png" onerror="window.pwned = 1">';
  await page.route(`**/designs/${id}/file`, (route) => (route.request().method() === 'POST' ? route.fulfill({ status: 500, contentType: 'text/html', body: html }) : route.continue()));
  await toolbarButton(page, 'Save home').click();
  const dialog = dialogByTitle(page, 'The design was not saved');
  await expect(dialog).toBeVisible();
  const body = dialogBody(dialog);
  await expect(body).toContainText('The server could not save the design (error 500)');
  await expect(body).not.toContainText('boom');
  await expect(body.locator('h1, img')).toHaveCount(0);
  expect(await page.evaluate(() => Reflect.get(window, 'pwned'))).toBeUndefined();
  await answerDialog(dialog, 'Close');
  expect(await page.evaluate(() => application.getHomes()[0].isModified())).toBe(true);
  expect((await mockState(page)).designs[String(id)]?.files).toBe(0);
  expect(guards.consoleErrors.filter((text) => !text.includes('404 (Not Found)'))).toEqual(['Failed to load resource: the server responded with a status of 500 (Internal Server Error)']);
});
