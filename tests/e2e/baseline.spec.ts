// Baseline of behaviour the Java removal (docs/superpowers/specs) must keep: a home saved by the pre-conversion build still
// opens, undo/redo, and the Spanish UI. Written and passing on bb90e71. Each test has its own browser context, so these
// tests do not depend on the serial state of smoke.spec.ts; they leave data/ as they found it.
import { test, expect, type Page, type Browser, type BrowserContext } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { DEV_PORT } from './support/constants';
import { copyHomeFixture } from './support/home-fixture';
import { attachGuards, EN_404_PATHS, type Guards } from './support/guards';

interface UpstreamWall { getXStart(): number; getYStart(): number; getXEnd(): number; getYEnd(): number }
interface UpstreamPiece { getWidth(): number }
interface UpstreamHome {
  getName(): string | null;
  getWalls(): UpstreamWall[];
  getRooms(): unknown[];
  getFurniture(): UpstreamPiece[];
}
declare const application: { getHomes(): UpstreamHome[] };

const RUN_DIR = process.env.RENDER_E2E_RUN_DIR;
if (RUN_DIR === undefined || RUN_DIR === '') {
  throw new Error('RENDER_E2E_RUN_DIR is not set: run the suite with `npm run e2e` (playwright.config.ts sets it)');
}
const DATA_DIR = path.join(RUN_DIR, 'data');
const FIXTURE_DIR = path.join(__dirname, 'fixtures', 'home-bb90e71');
const FIXTURE_NAME = 'Casa Fixture ñ';

// The Spanish editor also probes the variants of its own locale, none of them shipped (recorded by running the page)
const ES_404_PATHS: readonly string[] = [
  '/lib/resources/localization_es_ES.json',
  '/lib/resources/DefaultFurnitureCatalog_es_ES.json',
  '/lib/resources/DefaultTexturesCatalog_es_ES.json',
  '/lib/resources/GardenCatalog_es_ES.json',
  '/lib/resources/GardenCatalog_es.json',
  '/lib/resources/NaturalTexturesCatalog_es_ES.json',
  '/lib/resources/NaturalTexturesCatalog_es.json',
  '/data/userPreferences.json',
];

const contexts: BrowserContext[] = [];
test.afterEach(async () => {
  for (const context of contexts.splice(0)) {
    await context.close();
  }
});

async function openGuardedEditor(browser: Browser, locale: string, allowed404: readonly string[]): Promise<{ page: Page; guards: Guards }> {
  const context = await browser.newContext({ baseURL: `http://127.0.0.1:${DEV_PORT}`, locale, viewport: { width: 1280, height: 800 } });
  contexts.push(context);
  const page = await context.newPage();
  const guards = await attachGuards(page, allowed404);
  page.on('dialog', async (dialog) => {
    guards.dialogs.push(`${dialog.type()}: ${dialog.message()}`);
    await dialog.dismiss();
  });
  await page.goto('/');
  await expect(page.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
  await expect(page.locator('#furniture-catalog-list .furniture').first()).toBeVisible();
  await expect.poll(() => page.evaluate(() => application.getHomes().length)).toBe(1);
  return { page, guards };
}

test('opens a home saved before the conversion', async ({ browser }) => {
  // The fixture is what dev/writeData.php wrote for a home saved by bb90e71 (fixtures/home-bb90e71/README.md)
  const copied = copyHomeFixture(FIXTURE_DIR, DATA_DIR);
  try {
    const { page, guards } = await openGuardedEditor(browser, 'en-US', EN_404_PATHS);
    const response = await page.request.get('/listHomes.php');
    expect(JSON.parse(await response.text())).toContain(FIXTURE_NAME);

    await page.locator('#toolbar-button-OPEN').click();
    const dialog = page.locator('.dialog-container.open-dialog.visible:not(.closing)');
    await dialog.locator('.home-list .item', { hasText: FIXTURE_NAME }).click();
    await dialog.locator('.dialog-ok-button').click();
    await expect.poll(() => page.evaluate(() => application.getHomes()[0].getName())).toBe(FIXTURE_NAME);
    expect(await page.evaluate(() => {
      const home = application.getHomes()[0];
      return {
        walls: home.getWalls().length,
        rooms: home.getRooms().length,
        widths: home.getFurniture().map((piece) => piece.getWidth()),
      };
    })).toEqual({ walls: 4, rooms: 1, widths: [60] });
    await guards.expectClean();
  } finally {
    for (const file of copied) {
      fs.rmSync(path.join(DATA_DIR, file), { force: true });
    }
  }
});

test('undo and redo', async ({ browser }) => {
  const { page, guards } = await openGuardedEditor(browser, 'en-US', EN_404_PATHS);
  const walls = (): Promise<number> => page.evaluate(() => application.getHomes()[0].getWalls().length);
  const plan = await page.locator('#home-plan').boundingBox();
  if (plan === null) {
    throw new Error('#home-plan has no box');
  }
  await page.locator('#toolbar-button-CREATE_WALLS').click();
  await page.mouse.click(plan.x + 150, plan.y + 100);
  await page.mouse.dblclick(plan.x + 350, plan.y + 100);
  await expect.poll(walls).toBe(1);
  const coordinates = (): Promise<number[]> => page.evaluate(() => {
    const wall = application.getHomes()[0].getWalls()[0];
    return [wall.getXStart(), wall.getYStart(), wall.getXEnd(), wall.getYEnd()];
  });
  const before = await coordinates();
  expect(before[2] - before[0]).toBeGreaterThan(0);

  await page.locator('#toolbar-button-UNDO').click();
  await expect.poll(walls).toBe(0);
  await page.locator('#toolbar-button-REDO').click();
  await expect.poll(walls).toBe(1);
  expect(await coordinates()).toEqual(before);
  await guards.expectClean();
});

test('Spanish UI', async ({ browser }) => {
  const { page, guards } = await openGuardedEditor(browser, 'es-ES', ES_404_PATHS);
  // Toolbar titles come from "HomePane.<ACTION>.ShortDescription" in sh3djs/resources/localization_es.json
  // (English: localization.json): CREATE_WALLS "Crear Paredes" / "Create walls"
  await expect(page.locator('#toolbar-button-CREATE_WALLS')).toHaveAttribute('title', 'Crear Paredes');
  expect(await page.locator('[title="Create walls"]').count()).toBe(0);
  await guards.expectClean();
});
