// Designs whose names hold a "%" or a backslash (the names the old server homes had: final review A, I2 = B, I3), on the backend page (bin/dev-serve): the design's name is shown by the page and
// by the backend's list page, the design is saved by its address, and the paths that only look like files stay refused by the router.
import { test, expect } from '@playwright/test';
import { designAddress, seedDesign } from './support/backend';
import { snapshotDataDir, storedFiles } from './support/data-dir';
import { attachGuards, EN_404_PATHS } from './support/guards';
import { fixtureBytes } from './support/home-fixture';
import path from 'node:path';

interface PageHome { getName(): string | null; isModified(): boolean; setModified(modified: boolean): void; getWalls(): unknown[] }
declare const application: { getHomes(): PageHome[] };

const FIXTURE_BYTES = fixtureBytes(path.join(__dirname, 'fixtures', 'home-bb90e71', 'Casa Fixture ñ.sh3x'));
const PERCENT_NAME = '50% casa';
const BACKSLASH_NAME = 'casa\\uno ñ';

let restoreData: () => void;
test.beforeAll(() => {
  restoreData = snapshotDataDir();
});
test.afterAll(() => {
  restoreData();
});

test('a design named with a "%" and with a backslash is listed, opened and saved by its address', async ({ page, request }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  const toolbar = page.locator('#toolbar-button-CREATE_WALLS');
  for (const name of [PERCENT_NAME, BACKSLASH_NAME]) {
    const id = await seedDesign(request, FIXTURE_BYTES, name);
    await page.goto(designAddress(id));
    await expect(toolbar).toBeVisible();
    await expect.poll(() => page.evaluate(() => application.getHomes().length)).toBe(1);
    await expect.poll(() => page.evaluate(() => application.getHomes()[0].getName())).toBe(name);
    await expect.poll(() => page.evaluate(() => application.getHomes()[0].getWalls().length), name).toBe(4);
    await page.evaluate(() => application.getHomes()[0].setModified(true));
    await page.locator('#toolbar-button-SAVE').click();
    // the seeded file and the saved one
    await expect.poll(() => storedFiles().filter((file) => file.startsWith(`designs/${id}/`)).length, name).toBe(2);
    await expect.poll(() => page.evaluate(() => application.getHomes()[0].isModified())).toBe(false);
    // the list page links it by its name, and the link opens it
    await page.locator('#toolbar-button-OPEN').click();
    await expect.poll(() => new URL(page.url()).pathname).toBe('/designs');
    await page.getByRole('link', { name, exact: true }).click();
    await expect(toolbar).toBeVisible();
    await expect.poll(() => page.evaluate(() => application.getHomes().length)).toBe(1);
    await expect.poll(() => page.evaluate(() => application.getHomes()[0].getName()), name).toBe(name);
  }
  // A path that only looks like a file stays refused
  for (const spelling of ['/lib/..%5c..%5cmain.js', '/lib/x%5c..%5cy.js', '/lib/%5cx.js', '/lib/a%2fb.js', '/lib/x%00.js', '/lib/50%25.js']) {
    expect((await page.request.get(spelling)).status(), spelling).toBe(400);
  }
  await guards.expectClean();
});
