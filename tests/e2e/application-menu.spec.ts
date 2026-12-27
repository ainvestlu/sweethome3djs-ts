// The application menu of a touch screen (page-code wave, plan 7, step 4, defect 874): a finger on its button opens it, and its entries work.
import { test, expect } from '@playwright/test';
import { openUi } from './support/ui';

test('a finger on the application menu\'s button opens the menu, and an entry opens its dialog', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, locale: 'en-US', viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  try {
    const guards = await openUi(page);
    const button = page.locator('#application-menu-toolbar button');
    await button.tap();
    const menu = page.locator('.popup-menu.visible');
    await expect(menu).toBeVisible();
    // on a touch screen the style sheet makes the menu a drawer that slides in from the window's left edge
    await expect.poll(async () => (await menu.boundingBox())?.x).toBe(0);
    await menu.getByText('About...', { exact: true }).tap();
    await expect(page.locator('.about-dialog.visible')).toBeVisible();
    await guards.expectClean();
  } finally {
    await context.close();
  }
});
