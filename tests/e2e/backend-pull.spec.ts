// Taking single changes of a newer version by hand: a copy of a library design that was changed in its project compares with the version the library published since, takes the ticked changes
// and keeps its own work; a save refused because another page saved first compares with that file instead.
import { test, expect, type APIRequestContext, type Browser, type Page } from '@playwright/test';
import { designAddress, mockState, seedCopy, seedFixtureDesign } from './support/backend';
import { snapshotDataDir } from './support/data-dir';
import { attachGuards, EN_404_PATHS } from './support/guards';
import { answerDialog, dialogByTitle, toolbarButton } from './support/ui';

let restoreData: () => void;
test.beforeAll(() => {
  restoreData = snapshotDataDir();
});
test.afterAll(() => {
  restoreData();
});

async function openDesign(page: Page, id: number): Promise<void> {
  await page.goto(designAddress(id));
  await ready(page);
}

async function ready(page: Page): Promise<void> {
  await expect(page.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'application').getHomes().length)).toBe(1);
}

/** Adds a label of the given text to the open home, and removes its first piece of furniture when asked. */
async function change(page: Page, text: string, removePiece = false): Promise<void> {
  await page.evaluate(([label, remove]) => {
    const home = Reflect.get(window, 'application').getHomes()[0];
    home.addLabel(Reflect.construct(Reflect.get(window, 'Label'), [label, 10, 20]));
    if (remove) {
      home.deletePieceOfFurniture(home.getFurniture()[0]);
    }
    home.setModified(true);
  }, [text, removePiece] as const);
}

const contents = (page: Page) => page.evaluate(() => {
  const home = Reflect.get(window, 'application').getHomes()[0];
  return { labels: home.getLabels().map((label: { getText(): string }) => label.getText()).sort(), pieces: home.getFurniture().length, modified: home.isModified() };
});

/** Saves a change of a design from another browser session, as another person does. */
async function saveElsewhere(browser: Browser, request: APIRequestContext, id: number, files: number, act: (page: Page) => Promise<void>): Promise<void> {
  const context = await browser.newContext({ baseURL: test.info().project.use.baseURL, locale: 'en-US' });
  try {
    const other = await context.newPage();
    await openDesign(other, id);
    await act(other);
    await toolbarButton(other, 'Save home').click();
    await expect.poll(() => mockState(request)).toMatchObject({ designs: { [id]: { files } } });
  } finally {
    await context.close();
  }
}

test('a customised copy takes the ticked changes of its library and keeps its own work', async ({ page, request, browser }) => {
  const library = await seedFixtureDesign(request);
  const copy = await seedCopy(request, library, 'Project kitchen');
  const guards = await attachGuards(page, EN_404_PATHS);
  await openDesign(page, copy);
  const start = await contents(page);
  await expect(page.locator('.backend-banner-action')).toHaveCount(0);
  await change(page, 'Mine');
  await toolbarButton(page, 'Save home').click();
  await answerDialog(dialogByTitle(page, 'Separate from the library?'), 'Save and separate');
  await expect.poll(() => mockState(request)).toMatchObject({ designs: { [copy]: { files: 2, copy: { following: false, base: 1 } } } });
  await saveElsewhere(browser, request, library, 2, (other) => change(other, 'Theirs', true));

  await page.reload();
  await ready(page);
  await change(page, 'Unsaved');
  await expect(page.locator('.backend-banner')).toContainText('The library has changed since version 1');
  await page.locator('.backend-banner-action').click();
  const dialog = dialogByTitle(page, 'Changes of the newer version');
  await expect(dialog.locator('input[type=checkbox]')).toHaveCount(2);
  await expect(dialog).toContainText('Added: Theirs');
  for (const box of await dialog.locator('input[type=checkbox]').all()) {
    await expect(box).toBeChecked();
  }
  // the deleted piece is not taken
  await dialog.locator('input[data-name^="furniture/"]').uncheck();
  const reloaded = page.waitForEvent('load');
  await answerDialog(dialog, 'Save with the ticked changes');
  await reloaded;
  await ready(page);
  expect(await contents(page)).toEqual({ labels: [...start.labels, 'Mine', 'Theirs', 'Unsaved'].sort(), pieces: start.pieces, modified: false });
  expect(await mockState(request)).toMatchObject({ designs: { [copy]: { files: 3, copy: { following: false, base: 2 } } } });
  await expect(page.locator('.backend-banner-action')).toHaveCount(0);
  await expect(dialogByTitle(page, 'Unsaved work found')).toHaveCount(0);
  await guards.expectClean();
});

test('a save refused because another page saved first compares with that file, and saves both works', async ({ page, request, browser }) => {
  const design = await seedFixtureDesign(request);
  await openDesign(page, design);
  const start = await contents(page);
  // the same person in another session: the lock is theirs in both, so the save is refused for the newer file alone
  await saveElsewhere(browser, request, design, 2, (other) => change(other, 'Theirs'));
  await change(page, 'Mine');
  await toolbarButton(page, 'Save home').click();
  await answerDialog(dialogByTitle(page, 'A newer version exists'), 'Compare and take changes');
  const dialog = dialogByTitle(page, 'Changes of the newer version');
  await expect(dialog.locator('input[type=checkbox]')).toHaveCount(1);
  const reloaded = page.waitForEvent('load');
  await answerDialog(dialog, 'Save with the ticked changes');
  await reloaded;
  await ready(page);
  expect(await contents(page)).toEqual({ labels: [...start.labels, 'Mine', 'Theirs'].sort(), pieces: start.pieces, modified: false });
  expect(await mockState(request)).toMatchObject({ designs: { [design]: { files: 3 } } });
});
