// A spinner's text that is not a value is drawn in the colour of --wg-error through the class `invalid` (the page-code wave, plan 6, Task 10). The base wrote `style.color = "red"`
// on the input (Weatherglass's deferred minor: about 3.6:1 on the dark surface); the class leaves the colour to the stylesheet, and leaves the input with no inline style.
import { test, expect, type Locator, type Page } from '@playwright/test';
import type { Guards } from './support/guards';
import { buildSelectionHome, closeDialog, expectNothingOpen, openUi, openWallDialog } from './support/ui';

let page: Page;
let guards: Guards;

test.beforeAll(async ({ browser, baseURL, locale, viewport }) => {
  const context = await browser.newContext({ baseURL, locale, viewport });
  page = await context.newPage();
  guards = await openUi(page);
  await buildSelectionHome(page);
});

test.afterAll(async () => {
  await page.context().close();
});

const colorOf = (input: Locator) => input.evaluate((element) => getComputedStyle(element).color);

test('a text that is not a value is in the colour of --wg-error, with no inline style, until it is one or the focus leaves', async () => {
  const dialog = await openWallDialog(page);
  const input = dialog.locator('.spinner input[type="text"]').first();
  const normal = await colorOf(input);
  const error = await page.evaluate(() => {
    const probe = document.createElement('span');
    probe.style.color = 'var(--wg-error)';
    document.body.appendChild(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  });
  expect(error).toBe('rgb(255, 154, 154)');
  expect(normal).not.toBe(error);
  await input.click();
  await input.fill('12abc');
  await expect(input).toHaveClass(/\binvalid\b/);
  expect(await colorOf(input)).toBe(error);
  expect(await input.getAttribute('style')).toBeNull();
  await input.fill('25');
  await expect(input).not.toHaveClass(/\binvalid\b/);
  expect(await colorOf(input)).toBe(normal);
  await input.fill('abc');
  await expect(input).toHaveClass(/\binvalid\b/);
  await dialog.locator('.dialog-title, .title').first().click();
  await expect(input).not.toHaveClass(/\binvalid\b/);
  expect(await colorOf(input)).toBe(normal);
  await closeDialog(dialog, 'Cancel');
  await expectNothingOpen(page);
  await guards.expectClean();
});
