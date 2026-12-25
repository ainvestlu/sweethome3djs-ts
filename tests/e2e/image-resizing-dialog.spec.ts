// The question the wizards ask about a big image (JSImageResizingDialog; the page-code wave, plan 6, Task 9): a message, three buttons, and the answer reaches the one callback
// that matches. No inventory spec reaches it (it shows only for an image over 10 million pixels, which the wizards' specs do not use), so it is built here as the wizards build it
// (JSViewFactory.js, createBackgroundImageWizardStepsView), with the same keys of the localization.
import { test, expect, type Page } from '@playwright/test';
import type { Guards } from './support/guards';
import { dialogBody, dialogByTitle, expectNothingOpen, openUi } from './support/ui';

test.describe.configure({ mode: 'serial' });

let page: Page;
let guards: Guards;

test.beforeAll(async ({ browser, baseURL, locale, viewport }) => {
  const context = await browser.newContext({ baseURL, locale, viewport });
  page = await context.newPage();
  guards = await openUi(page);
});

test.afterAll(async () => {
  await page.context().close();
});

test.afterEach(async () => {
  await expectNothingOpen(page);
  await guards.expectClean();
});

/** Opens the question as the background image wizard does, with a message of two lines; the page's `answers` records which callback ran. */
async function ask(): Promise<void> {
  await page.evaluate(() => {
    const application = Reflect.get(window, 'application');
    const answers: string[] = [];
    Reflect.set(window, 'imageAnswers', answers);
    const Dialog = Reflect.get(window, 'JSImageResizingDialog');
    const dialog = new Dialog(application.getUserPreferences(),
      '@{BackgroundImageWizardStepsPanel.reduceImageSize.title}',
      '<html>This image is big<br>and <b>wide</b> <u onmouseover=window.__pwned=1>x</u>',
      '@{BackgroundImageWizardStepsPanel.reduceImageSize.cancel}',
      '@{BackgroundImageWizardStepsPanel.reduceImageSize.keepUnchanged}',
      '@{BackgroundImageWizardStepsPanel.reduceImageSize.reduceSize}',
      () => answers.push('resize'),
      () => answers.push('original'));
    dialog.displayView();
  });
}

const answers = (): Promise<string[]> => page.evaluate(() => [...Reflect.get(window, 'imageAnswers')]);

test('the question shows its message as a label (the line break is a space, bold stays, nothing else runs) and the three buttons', async () => {
  await ask();
  const dialog = dialogByTitle(page, 'Image size');
  await expect(dialog).toBeVisible();
  const message = dialogBody(dialog);
  await expect(message).toContainText('This image is big and wide');
  await expect(message.locator('b')).toHaveText('wide');
  await expect(message.locator('br')).toHaveCount(0);
  expect(await page.evaluate(() => Reflect.get(window, '__pwned'))).toBeUndefined();
  await expect(dialog.locator('.dialog-buttons button')).toHaveCount(3);
  await expect(dialog.locator('.dialog-buttons button').nth(0)).toHaveText('Reduce size');
  await expect(dialog.locator('.dialog-buttons button').nth(1)).toHaveText('Keep unchanged');
  await expect(dialog.locator('.dialog-buttons button').nth(2)).toHaveText('Cancel');
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(dialog).toBeHidden();
  expect(await answers()).toEqual([]);
});

test('the first button reduces the image, the second keeps it, Cancel and Escape call nothing', async () => {
  for (const [button, expected] of [['Reduce size', ['resize']], ['Keep unchanged', ['original']]] as const) {
    await ask();
    const dialog = dialogByTitle(page, 'Image size');
    await dialog.getByRole('button', { name: button }).click();
    await expect(dialog).toBeHidden();
    expect(await answers()).toEqual(expected);
  }
  await ask();
  const dialog = dialogByTitle(page, 'Image size');
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  expect(await answers()).toEqual([]);
});
