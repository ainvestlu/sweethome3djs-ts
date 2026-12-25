// A currency code that holds markup is text in the furniture table's price columns (the page-code wave, plan 6, Task 14; defect 868). A piece's currency is read from the home's
// file; when the browser refuses a code that is not an ISO 4217 one, the format writes the code before the number as it is, and the table set that text with `innerHTML`
// (FurnitureTablePanel.js:426 at 78d70cf7), so the code `<img src=x onerror=window.__pwned=1>` was parsed there.
import { test, expect, type Page } from '@playwright/test';
import type { Guards } from './support/guards';
import { buildSelectionHome, expectNothingOpen, furnitureList, markUnmodified, openUi } from './support/ui';

const HOSTILE = '<img src=x onerror=window.__pwned=1>';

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

test('a hostile currency code is text in the price columns (defect 868)', async () => {
  await buildSelectionHome(page);
  // the piece gets a price in a currency the browser refuses, and the table shows the price and the price with tax
  await page.evaluate((code) => {
    const home = Reflect.get(window, 'application').getHomes()[0];
    const BigDecimal = Reflect.get(window, 'BigDecimal');
    const piece = home.getFurniture()[0];
    piece.setPrice(new BigDecimal('5'));
    piece.setValueAddedTaxPercentage(new BigDecimal('0.2'));
    piece.setCurrency(code);
    home.setFurnitureVisibleProperties(['NAME', 'PRICE', 'PRICE_VALUE_ADDED_TAX_INCLUDED']);
  }, HOSTILE);
  const cells = furnitureList.rows(page).first().locator('[cell="true"]');
  await expect(cells).toHaveCount(3);
  // the code is the text the cell shows (with the number after it), and no element came of it
  await expect(cells.nth(1)).toContainText(HOSTILE);
  await expect(cells.nth(2)).toContainText(HOSTILE);
  await expect(furnitureList.pane(page).locator('img[src="x"]')).toHaveCount(0);
  await expect(cells.nth(1).locator('img')).toHaveCount(0);
  expect(await page.evaluate(() => Reflect.get(window, '__pwned'))).toBeUndefined();
  await markUnmodified(page);
});
