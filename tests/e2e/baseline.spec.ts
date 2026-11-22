// Baseline of behaviour the Java removal (docs/superpowers/specs) must keep: a home saved by the pre-conversion build still
// opens, undo/redo, and the Spanish UI. Written and passing on bb90e71. Each test has its own browser context, so these
// tests do not depend on the serial state of smoke.spec.ts; they leave data/ as they found it.
import { test, expect, type Page, type Browser } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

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

// Same by-design 404s as smoke.spec.ts (locale variants upstream probes, the preferences file before it is written);
// the Spanish page probes localization_es (exists) and the _es_ES / catalogue variants (not shipped).
const EXPECTED_404_PATHS = new Set([
  '/lib/resources/localization_en.json',
  '/lib/resources/DefaultFurnitureCatalog_en.json',
  '/lib/resources/DefaultTexturesCatalog_en_US.json',
  '/lib/resources/DefaultTexturesCatalog_en.json',
  '/lib/resources/localization_es_ES.json',
  '/lib/resources/DefaultFurnitureCatalog_es.json',
  '/lib/resources/DefaultFurnitureCatalog_es_ES.json',
  '/lib/resources/DefaultTexturesCatalog_es.json',
  '/lib/resources/DefaultTexturesCatalog_es_ES.json',
  '/data/userPreferences.json',
]);
const EXPECTED_404_CONSOLE_TEXT = 'Failed to load resource: the server responded with a status of 404 (Not Found)';

interface Guards { pageErrors: string[]; consoleErrors: string[]; notFound: string[]; dialogs: string[] }

async function openGuardedEditor(browser: Browser, locale: string): Promise<{ page: Page; guards: Guards }> {
  const context = await browser.newContext({ baseURL: 'http://127.0.0.1:8295', locale, viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  const guards: Guards = { pageErrors: [], consoleErrors: [], notFound: [], dialogs: [] };
  page.on('pageerror', (error) => guards.pageErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') {
      guards.consoleErrors.push(message.text());
    }
  });
  page.on('response', (response) => {
    if (response.status() === 404) {
      guards.notFound.push(new URL(response.url()).pathname);
    }
  });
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

function expectClean(guards: Guards): void {
  expect(guards.pageErrors, 'page errors').toEqual([]);
  expect(guards.dialogs, 'unexpected browser dialogs').toEqual([]);
  expect(guards.notFound.filter((p) => !EXPECTED_404_PATHS.has(p)), 'unexpected 404 responses').toEqual([]);
  expect(guards.consoleErrors.filter((text) => text !== EXPECTED_404_CONSOLE_TEXT), 'console errors').toEqual([]);
}

test('opens a home saved before the conversion', async ({ browser }) => {
  // The fixture is what dev/writeData.php wrote for a home saved by bb90e71 (fixtures/home-bb90e71/README.md)
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const copied = fs.readdirSync(FIXTURE_DIR).filter((file) => file !== 'README.md');
  for (const file of copied) {
    fs.copyFileSync(path.join(FIXTURE_DIR, file), path.join(DATA_DIR, file));
  }
  try {
    const { page, guards } = await openGuardedEditor(browser, 'en-US');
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
    expectClean(guards);
    await page.context().close();
  } finally {
    for (const file of copied) {
      fs.rmSync(path.join(DATA_DIR, file), { force: true });
    }
  }
});

test('undo and redo', async ({ browser }) => {
  const { page, guards } = await openGuardedEditor(browser, 'en-US');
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
  expectClean(guards);
  await page.context().close();
});

test('Spanish UI', async ({ browser }) => {
  const { page, guards } = await openGuardedEditor(browser, 'es-ES');
  // Toolbar titles come from "HomePane.<ACTION>.ShortDescription" in sh3djs/lib/resources/localization_es.json
  // (English: localization.json): CREATE_WALLS "Crear Paredes" / "Create walls", UNDO "No Se Puede Deshacer" / "Can't Undo"
  await expect(page.locator('#toolbar-button-CREATE_WALLS')).toHaveAttribute('title', 'Crear Paredes');
  await expect(page.locator('#toolbar-button-UNDO')).toHaveAttribute('title', 'No Se Puede Deshacer');
  expect(await page.locator('[title="Create walls"]').count()).toBe(0);
  expect(await page.locator('[title="Can\'t Undo"]').count()).toBe(0);
  expectClean(guards);
  await page.context().close();
});
