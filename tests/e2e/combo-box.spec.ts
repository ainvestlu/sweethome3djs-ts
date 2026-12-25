// A combo box's selection panel closes when the focus leaves it (the page-code wave, plan 6, Task 9, defect 864). The base's `initSelectionPanel` wrote
// `comboBox.closeSelectionPanel()` in its focusout listener, but no variable `comboBox` exists there (it is `component` in the lines around it): the listener threw a
// ReferenceError and the panel stayed open. The panel's cells cannot take the focus, so the event is sent by hand, as the browser would send it.
import { test, expect, type Page } from '@playwright/test';
import type { Guards } from './support/guards';
import { buildSelectionHome, closeDialog, expectNothingOpen, fieldByLabel, openUi, openWallDialog } from './support/ui';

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

test('the pattern panel of the wall dialog closes on a focusout, with no error (defect 864)', async () => {
  const dialog = await openWallDialog(page);
  const pattern = fieldByLabel(dialog, 'Pattern in plan:');
  const panel = pattern.locator('xpath=following-sibling::div[contains(concat(" ", normalize-space(@class), " "), " selection-panel ")]');
  await expect(panel).toBeHidden();
  await pattern.click();
  await expect(panel).toBeVisible();
  await panel.dispatchEvent('focusout');
  await expect(panel).toBeHidden();
  await closeDialog(dialog, 'Cancel');
  await expectNothingOpen(page);
  await guards.expectClean();
});
