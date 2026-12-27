// The tabs a host asks for in the furniture catalogue (BackendSettings.catalogTabs), completed into the page's settings on their way to the browser as in backend-exit.spec.ts; and
// what the page tells the user: a banner that can be read, a message that can be selected and copied.
import { test, expect, type Locator, type Page } from '@playwright/test';
import { designAddress, seedDesign } from './support/backend';
import { snapshotDataDir } from './support/data-dir';
import { attachGuards, EN_404_PATHS } from './support/guards';

declare const application: { getHomes(): unknown[]; getUserPreferences(): unknown };
declare const FileDialogs: { message(preferences: unknown, title: string, text: string): { displayView(): void } };

let restoreData: () => void;
test.beforeAll(() => {
  restoreData = snapshotDataDir();
});
test.afterAll(() => {
  restoreData();
});

async function open(page: Page, id: number, member: string): Promise<void> {
  const address = designAddress(id);
  await page.route((url) => url.pathname + url.search === address, async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, body: (await response.text()).replace('"urls":', `${member},"urls":`) });
  });
  await page.goto(address);
  await expect(page.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
  await expect.poll(() => page.evaluate(() => application.getHomes().length)).toBe(1);
}

const shown = (page: Page) => page.locator('.furniture-catalog-list .furniture:visible');

test('each tab shows its own pieces with its own search, and the list fills the pane under them', async ({ page, request }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  const id = await seedDesign(request, null, 'Tabs');
  await open(page, id, '"catalogTabs":[{"label":"Garden <b>","prefix":"sweethome3djs-ts#"},{"label":"Decoration","prefix":null}]');
  const garden = page.getByRole('tab', { name: 'Garden <b>', exact: true });
  const rest = page.getByRole('tab', { name: 'Decoration', exact: true });
  await expect(garden).toHaveAttribute('aria-selected', 'true');
  const gardenCount = await shown(page).count();
  expect(gardenCount).toBeGreaterThan(0);
  const search = page.locator('#furniture-search-field');
  const lines = await shown(page).first().locator('.furniture-label').evaluate((label) => {
    label.textContent = 'a very long name of a piece that would cover its own picture';
    return label.getBoundingClientRect().height / parseFloat(getComputedStyle(label).lineHeight);
  });
  expect(lines, 'a long name keeps to two lines').toBeLessThan(2.5);
  await search.fill('zzzz');
  await expect(shown(page)).toHaveCount(0);
  await rest.click();
  await expect(search).toHaveValue('');
  expect(await shown(page).count()).toBeGreaterThan(gardenCount);
  await garden.click();
  await expect(search).toHaveValue('zzzz');
  await expect(shown(page)).toHaveCount(0);
  const boxOf = async (one: Locator) => {
    const box = await one.boundingBox();
    if (box === null) {
      throw new Error('no box');
    }
    return box;
  };
  const list = await boxOf(page.locator('.furniture-catalog-list'));
  const pane = await boxOf(page.locator('#furniture-catalog'));
  const filter = await boxOf(page.locator('#furniture-filter'));
  const tab = await boxOf(garden);
  expect(tab.y + tab.height).toBeLessThanOrEqual(filter.y + 1);
  expect(filter.y + filter.height).toBeLessThanOrEqual(list.y + 5);
  expect(Math.abs(list.y + list.height - (pane.y + pane.height)), 'the list ends where the pane ends').toBeLessThanOrEqual(2);
  await guards.expectClean();
});

test('a banner is light on dark, and the text of a message can be selected', async ({ page, request }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  const id = await seedDesign(request, null, 'Told');
  await open(page, id, '"note":null');
  await page.evaluate(() => {
    FileDialogs.message(application.getUserPreferences(), 'Error', 'What went wrong').displayView();
  });
  const body = page.locator('.dialog-container.visible .dialog-body');
  await expect(body).toHaveText('What went wrong');
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  const copied = () => page.evaluate(() => navigator.clipboard.readText());
  // as a user does: the mouse over the text, then the keys
  const box = await body.locator('xpath=.').boundingBox();
  if (box === null) {
    throw new Error('the message is not drawn');
  }
  await page.mouse.move(box.x + 2, box.y + 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width - 2, box.y + box.height - 2, { steps: 5 });
  await page.mouse.up();
  expect(await page.evaluate(() => getSelection()?.toString().trim())).toBe('What went wrong');
  await page.keyboard.press('Control+c');
  await expect.poll(async () => (await copied()).trim(), 'the keys copy the selected text').toBe('What went wrong');
  await page.evaluate(() => navigator.clipboard.writeText(''));
  await page.locator('.dialog-container.visible .dialog-copy-button').click();
  await expect.poll(copied, 'the button copies the message').toBe('What went wrong');
  const styles = await page.evaluate(() => {
    const line = document.createElement('div');
    line.className = 'backend-banner-line';
    const text = document.createElement('span');
    line.appendChild(text);
    const banner = document.createElement('div');
    banner.className = 'backend-banner visible';
    banner.appendChild(line);
    document.body.appendChild(banner);
    const message = document.querySelector('.dialog-container.visible .dialog-body');
    if (message === null) {
      throw new Error('no message');
    }
    const found = { color: getComputedStyle(text).color, selects: [getComputedStyle(text).userSelect, getComputedStyle(message).userSelect] };
    banner.remove();
    return found;
  });
  expect(styles.selects).toEqual(['text', 'text']);
  const light = (styles.color.match(/\d+/g) ?? []).slice(0, 3).map(Number);
  expect(Math.min(...light), styles.color).toBeGreaterThan(180);
  await guards.expectClean();
});
