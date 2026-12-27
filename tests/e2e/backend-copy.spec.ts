// A copy of a library design: it follows the library until its first save, which is asked about (No keeps the work and saves nothing); a version the library publishes while the
// copy is open is told by its number.
import { test, expect, type Page } from '@playwright/test';
import { designAddress, mockState, seedCopy, seedFixtureDesign } from './support/backend';
import { snapshotDataDir } from './support/data-dir';
import { attachGuards, EN_404_PATHS } from './support/guards';
import { answerDialog, dialogBody, dialogByTitle, toolbarButton } from './support/ui';

let restoreData: () => void;
test.beforeAll(() => {
  restoreData = snapshotDataDir();
});
test.afterAll(() => {
  restoreData();
});

async function openDesign(page: Page, id: number): Promise<void> {
  await page.goto(designAddress(id));
  await expect(page.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'application').getHomes().length)).toBe(1);
}

async function change(page: Page): Promise<void> {
  await page.evaluate(() => {
    const home = Reflect.get(window, 'application').getHomes()[0];
    home.addLabel(Reflect.construct(Reflect.get(window, 'Label'), ['Mine', 10, 20]));
    home.setModified(true);
  });
}

test('the first save of a copy that follows its library asks; No saves nothing, Yes separates it for good', async ({ page, request }) => {
  const library = await seedFixtureDesign(request);
  const copy = await seedCopy(request, library, 'Project kitchen');
  const guards = await attachGuards(page, EN_404_PATHS);
  await openDesign(page, copy);
  await change(page);
  await toolbarButton(page, 'Save home').click();
  const question = dialogByTitle(page, 'Separate from the library?');
  await expect(dialogBody(question)).toContainText('it will no longer receive its new versions automatically');
  await answerDialog(question, 'Keep editing');
  await expect(question).toHaveCount(0);
  expect(await mockState(request)).toMatchObject({ designs: { [copy]: { files: 1, copy: { following: true } } } });
  expect(await page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].isModified())).toBe(true);
  await toolbarButton(page, 'Save home').click();
  await answerDialog(question, 'Save and separate');
  await expect.poll(() => mockState(request)).toMatchObject({ designs: { [copy]: { files: 2, copy: { following: false, base: 1 } } } });
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].isModified())).toBe(false);
  await change(page);
  await toolbarButton(page, 'Save home').click();
  await expect.poll(() => mockState(request)).toMatchObject({ designs: { [copy]: { files: 3 } } });
  await expect(question).toHaveCount(0);
  await guards.expectClean();
});

test('a version published while a following copy is open is told by its number at the next renewal', async ({ page, request, browser }) => {
  const library = await seedFixtureDesign(request);
  const copy = await seedCopy(request, library, 'Project kitchen');
  await page.goto(designAddress(copy, '&ping=1'));
  await expect(page.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
  const context = await browser.newContext({ baseURL: test.info().project.use.baseURL, locale: 'en-US' });
  try {
    const other = await context.newPage();
    await openDesign(other, library);
    await change(other);
    await toolbarButton(other, 'Save home').click();
    await expect.poll(() => mockState(request)).toMatchObject({ designs: { [copy]: { files: 2, copy: { following: true, base: 2 } } } });
  } finally {
    await context.close();
  }
  // a press is the input that makes the next interval renew
  await page.mouse.click(300, 300);
  await expect(page.locator('.backend-banner')).toContainText('The library has published version 2.');
});
