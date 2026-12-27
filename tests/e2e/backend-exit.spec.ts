// The way back to the host page (BackendSettings.exit): a button with the host's words, first in the tool bar, that asks about unsaved work before it leaves. The mock gives none, so the
// settings of the page are completed on their way to the browser.
import { test, expect, type Page } from '@playwright/test';
import { designAddress, seedDesign } from './support/backend';
import { snapshotDataDir } from './support/data-dir';
import { attachGuards, EN_404_PATHS } from './support/guards';

declare const application: { getHomes(): { setModified(modified: boolean): void }[] };

let restoreData: () => void;
test.beforeAll(() => {
  restoreData = snapshotDataDir();
});
test.afterAll(() => {
  restoreData();
});

const LABEL = 'Volver al inicio <b>';

async function open(page: Page, id: number, exit: boolean): Promise<void> {
  const address = designAddress(id);
  if (exit) {
    await page.route((url) => url.pathname + url.search === address, async (route) => {
      const response = await route.fetch();
      const body = (await response.text()).replace('"urls":', `"exit":${JSON.stringify({ url: '/designs?from=editor', label: LABEL }).replace(/</g, '\\u003c')},"urls":`);
      await route.fulfill({ response, body });
    });
  }
  await page.goto(address);
  await expect(page.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
  await expect.poll(() => page.evaluate(() => application.getHomes().length)).toBe(1);
}

const button = (page: Page) => page.getByRole('button', { name: `← ${LABEL}`, exact: true });

test('the button is first in the tool bar, in full, and leaves for the host at once when nothing is unsaved', async ({ page, request }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await open(page, await seedDesign(request, null, 'Way back'), true);
  await expect(button(page)).toBeVisible();
  expect(await page.locator('#home-pane-toolbar').evaluate((bar) => bar.firstElementChild?.id)).toBe('toolbar-button-HOST_EXIT');
  const box = await button(page).boundingBox();
  const next = await page.locator('#toolbar-button-NEW_HOME').boundingBox();
  if (box === null || next === null) {
    throw new Error('the buttons have no box');
  }
  expect(Math.abs(box.y + box.height / 2 - (next.y + next.height / 2))).toBeLessThanOrEqual(3);
  expect(box.x + box.width).toBeLessThanOrEqual(next.x);
  // the text's own width against the room inside the button: scrollWidth rounds up
  const room = await button(page).evaluate((b) => {
    const text = document.createRange();
    text.selectNodeContents(b);
    const style = getComputedStyle(b);
    return b.getBoundingClientRect().width - 2 * parseFloat(style.paddingLeft) - 2 * parseFloat(style.borderLeftWidth) - text.getBoundingClientRect().width;
  });
  expect(room, 'the text is not cut').toBeGreaterThanOrEqual(-0.5);
  await button(page).click();
  await expect(page).toHaveURL(/\/designs\?from=editor$/);
  await guards.expectClean();
});

test('unsaved work is asked about first: Cancel stays, «Do not save» leaves', async ({ page, request }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await open(page, await seedDesign(request, null, 'Way back asked'), true);
  await page.evaluate(() => application.getHomes()[0]?.setModified(true));
  const dialog = page.locator('.dialog-container.visible');
  await button(page).click();
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
  await button(page).click();
  await dialog.getByRole('button', { name: /^(Do not save|Don't save)$/ }).click();
  await expect(page).toHaveURL(/\/designs\?from=editor$/);
  await guards.expectClean();
});

test('a host that names no way back gets no button', async ({ page, request }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await open(page, await seedDesign(request, null, 'No way back'), false);
  await expect(page.locator('#toolbar-button-HOST_EXIT')).toHaveCount(0);
  await guards.expectClean();
});
