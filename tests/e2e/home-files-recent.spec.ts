// Final fix 2, N1 of the Three.js drawing review (split from home-files.spec.ts to keep each file under 20 s): a texture of a file opened from the computer, kept in Recent textures, still works in a
// later home, because the file's URL lives for the page's session. On the backend page (bin/dev-serve), where "a later home" is the home a later file of the computer brings.
import { test, expect, type Page, type Locator } from '@playwright/test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { attachGuards, EN_404_PATHS, type Guards } from './support/guards';
import { snapshotDataDir } from './support/data-dir';
import { fixtureBytes } from './support/home-fixture';

interface PageHome {
  getName(): string | null;
  isModified(): boolean;
  getWalls(): unknown[];
  suggestedName?: string;
}
declare const application: { getHomes(): PageHome[]; getUserPreferences(): { getRecentTextures(): unknown[]; setRecentTextures(textures: unknown[]): void } };

const FIXTURE_BYTES = fixtureBytes(path.join(__dirname, 'fixtures', 'home-bb90e71', 'Casa Fixture ñ.sh3x'));
const TEXTURE = fs.readFileSync(path.join(__dirname, 'fixtures', 'texture.png'));

let page: Page;
let guards: Guards;
let fileDir: string;
let restoreData: () => void;

/** A home file on disk, under the given name: the bb90e71 fixture with this run's port. */
function homeFile(name: string): string {
  const file = path.join(fileDir, name);
  fs.writeFileSync(file, FIXTURE_BYTES);
  return file;
}

test.beforeAll(async ({ browser, baseURL, locale, viewport }) => {
  restoreData = snapshotDataDir();
  fileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'render-home-files-'));
  const context = await browser.newContext({ baseURL, locale, viewport });
  page = await context.newPage();
  guards = await attachGuards(page, EN_404_PATHS);
  page.on('dialog', async (dialog) => {
    guards.dialogs.push(`${dialog.type()}: ${dialog.message()}`);
    await dialog.dismiss();
  });
  await page.goto('/');
  await expect(page.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
  await expect.poll(() => page.evaluate(() => application.getHomes().length)).toBe(1);
});

test.afterAll(async () => {
  await page.context().close();
  fs.rmSync(fileDir, { recursive: true, force: true });
  restoreData();
});

test.afterEach(async () => {
  await guards.expectClean();
});

function openDialog(extraClass = ''): Locator {
  return page.locator(`.dialog-container${extraClass}.visible:not(.closing)`);
}

async function expectNoDialog(): Promise<void> {
  await expect(page.locator('.dialog-container')).toHaveCount(0);
}

/** Clicks Open from computer: the chooser must open from the click itself, before any question about the current home. */
async function chooseFromComputer(file: string): Promise<void> {
  const [fileChooser] = await Promise.all([
    page.waitForEvent('filechooser', { timeout: 5_000 }),
    page.locator('#toolbar-button-OPEN_FROM_COMPUTER').click(),
  ]);
  await expect(page.locator('.dialog-container'), 'no question before the chooser').toHaveCount(0);
  await fileChooser.setFiles(file);
}

/** Deletes the walls of the page's home. */
async function clearWalls(): Promise<void> {
  await page.evaluate(() => {
    const home = application.getHomes()[0] as unknown as { getWalls(): unknown[]; deleteWall(wall: unknown): void };
    for (const wall of home.getWalls()) {
      home.deleteWall(wall);
    }
  });
  await expect.poll(() => page.evaluate(() => application.getHomes()[0].getWalls().length)).toBe(0);
}

test('final fix 2, N1: a texture of a computer-opened file kept in Recent textures still works in a later home (the file\'s URL lives for the page\'s session)', async () => {
  // A home with a textured wall (the walls of the page's home, the design opened at the start, are deleted), saved to the computer as file A
  await clearWalls();
  await page.evaluate((bytes) => {
    const read = (name: string): unknown => Reflect.get(window, name);
    const construct = (name: string, ...args: unknown[]): unknown => Reflect.construct(read(name) as new (...a: unknown[]) => unknown, args);
    const home = application.getHomes()[0] as unknown as { addWall(wall: unknown): void; setModified(modified: boolean): void };
    const wall = construct('Wall', 0, 0, 500, 0, 10, 250) as { setLeftSideTexture(texture: unknown): void };
    const image = construct('BlobURLContent', new Blob([new Uint8Array(bytes)], { type: 'image/png' }));
    wall.setLeftSideTexture(construct('HomeTexture', construct('CatalogTexture', 'Muro', image, 20, 20)));
    home.addWall(wall);
    home.setModified(true);
  }, [...TEXTURE]);
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#toolbar-button-SAVE_TO_COMPUTER').click()]);
  const fileA = path.join(fileDir, 'textured-a.sh3d');
  await download.saveAs(fileA);
  // a later home: the page's homes are replaced by a file from the computer (the question comes: every home here is modified), emptied of its walls
  const newHome = async (): Promise<void> => {
    await chooseFromComputer(homeFile('later.sh3d'));
    await openDialog().locator('.dialog-buttons button', { hasText: 'Do not save' }).click();
    await expect.poll(() => page.evaluate(() => application.getHomes()[0].suggestedName)).toBe('later');
    await clearWalls();
    await expectNoDialog();
  };
  await newHome();
  // Open A, and keep its wall texture in Recent textures (what the texture dialog's OK does)
  await chooseFromComputer(fileA);
  await openDialog().locator('.dialog-buttons button', { hasText: 'Do not save' }).click();
  await expect.poll(() => page.evaluate(() => application.getHomes()[0].getWalls().length)).toBe(1);
  await page.evaluate(() => {
    const wall = application.getHomes()[0].getWalls()[0] as unknown as { getLeftSideTexture(): unknown };
    application.getUserPreferences().setRecentTextures([wall.getLeftSideTexture()]);
  });
  // Open file B over it (A is modified: Do not save), then a new home
  await chooseFromComputer(homeFile('textured-b.sh3d'));
  await openDialog().locator('.dialog-buttons button', { hasText: 'Do not save' }).click();
  await expect.poll(() => page.evaluate(() => application.getHomes()[0].suggestedName)).toBe('textured-b');
  await expectNoDialog();
  await newHome();
  // The recent texture on a wall of the new home: Save to the computer writes it, and its image still loads
  await page.evaluate(() => {
    const read = (name: string): unknown => Reflect.get(window, name);
    const home = application.getHomes()[0] as unknown as { addWall(wall: unknown): void; setModified(modified: boolean): void };
    const wall = Reflect.construct(read('Wall') as new (...a: unknown[]) => unknown, [0, 0, 300, 0, 10, 250]) as { setLeftSideTexture(texture: unknown): void };
    wall.setLeftSideTexture(Reflect.construct(read('HomeTexture') as new (...a: unknown[]) => unknown, [application.getUserPreferences().getRecentTextures()[0]]));
    home.addWall(wall);
    home.setModified(true);
  });
  const [saved] = await Promise.all([page.waitForEvent('download', { timeout: 15_000 }), page.locator('#toolbar-button-SAVE_TO_COMPUTER').click()]);
  const savedFile = path.join(fileDir, 'textured-later.sh3d');
  await saved.saveAs(savedFile);
  expect(fs.statSync(savedFile).size, 'the later home was saved with the texture').toBeGreaterThan(TEXTURE.length);
  await expectNoDialog();
  const imageLoads = await page.evaluate(() => {
    const wall = application.getHomes()[0].getWalls()[0] as unknown as { getLeftSideTexture(): { getImage(): { getURL(): string } } };
    const url = wall.getLeftSideTexture().getImage().getURL().replace(/^jar:/, '').replace(/!\/.*$/, '');
    return fetch(url).then(() => true, () => false);
  });
  expect(imageLoads, 'the texture\'s image').toBe(true);
});
