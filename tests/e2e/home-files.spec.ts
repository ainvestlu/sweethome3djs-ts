// What the final review of the Three.js drawing found in the flows that replace the home on the page (Open from computer; New and Open leave for the backend's list page),
// on the backend page (bin/dev-serve): no WebGL warning when a new renderer is made on the canvas after a textured home (final review A, I1; the designs whose names hold a "%" or a
// backslash, A, I2 = B, I3, are in design-names.spec.ts), Open from computer opens the file chooser inside the click and asks about the modified home
// after (B, I2: Save, Do not save, Cancel), and the URL of an opened file is given back when its home goes (B, minor 3). The tests share one page and run in order.
import { test, expect, type Page, type Locator } from '@playwright/test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { attachGuards, EN_404_PATHS, type Guards } from './support/guards';
import { recoveredCopies } from './support/backend';
import { snapshotDataDir, storedFiles } from './support/data-dir';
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

test.describe.configure({ mode: 'serial' });

let page: Page;
let guards: Guards;
let fileDir: string;
let restoreData: () => void;
const promptAnswers: string[] = [];
/** Every console message of the page that is a WebGL error or warning ("WebGL: INVALID_OPERATION: texImage3D: FLIP_Y or PREMULTIPLY_ALPHA isn't allowed ..."). */
const webglMessages: string[] = [];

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
  page.on('console', (message) => {
    if (/WebGL: |texImage|FLIP_Y|PREMULTIPLY_ALPHA/.test(message.text())) {
      webglMessages.push(`${message.type()}: ${message.text()}`);
    }
  });
  page.on('dialog', async (dialog) => {
    const answer = promptAnswers.shift();
    if (dialog.type() === 'prompt' && answer !== undefined) {
      await dialog.accept(answer);
    } else {
      guards.dialogs.push(`${dialog.type()}: ${dialog.message()}`);
      await dialog.dismiss();
    }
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
  expect(webglMessages, 'WebGL warnings').toEqual([]);
  expect(promptAnswers, 'prompts that never came').toEqual([]);
});

function openDialog(extraClass = ''): Locator {
  return page.locator(`.dialog-container${extraClass}.visible:not(.closing)`);
}

async function expectNoDialog(): Promise<void> {
  await expect(page.locator('.dialog-container')).toHaveCount(0);
}

/** Marks the page's current home, to tell it from the next one (homes with the same walls look alike). */
async function markHome(): Promise<void> {
  await page.evaluate(() => Reflect.set(window, 'markedHome', application.getHomes()[0]));
}

function homeIsMarked(): Promise<boolean> {
  return page.evaluate(() => application.getHomes()[0] === Reflect.get(window, 'markedHome'));
}

/** Two frames of the page: what a home switch asked the 3D view to draw is drawn, and its console messages are in. */
async function frames(): Promise<void> {
  await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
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

/** The design files the backend holds, as `designs/<id>/<n>.sh3x`. */
const designFiles = (): string[] => storedFiles().filter((name) => name.endsWith('.sh3x')).sort();

test('final review A, I1: a textured home opened and drawn, a reload of its saved design (a fresh canvas) and then Open from computer (a new renderer on the canvas that drew the textured home) log no WebGL warning', async () => {
  await markHome();
  await chooseFromComputer(homeFile('textured.sh3d'));
  await expect.poll(() => page.evaluate(() => !(application.getHomes()[0] === Reflect.get(window, 'markedHome')) && application.getHomes()[0].getWalls().length)).toBe(4);
  // (the reload below proves the saved design reopens and draws on a fresh canvas; the last step, Open from computer, is the one that starts a new renderer on the canvas that drew these textures)
  // A floor and a wall texture, drawn by the 3D view: Three.js uploads them flipped (the canvas's context then holds UNPACK_FLIP_Y_WEBGL = true)
  await page.evaluate((bytes) => {
    const read = (name: string): unknown => Reflect.get(window, name);
    const construct = (name: string, ...args: unknown[]): unknown => Reflect.construct(read(name) as new (...a: unknown[]) => unknown, args);
    const image = (): unknown => construct('BlobURLContent', new Blob([new Uint8Array(bytes)], { type: 'image/png' }));
    const home = application.getHomes()[0] as unknown as {
      getRooms(): { setFloorTexture(texture: unknown): void }[];
      getWalls(): { setLeftSideTexture(texture: unknown): void; setRightSideTexture(texture: unknown): void }[];
    };
    home.getRooms()[0].setFloorTexture(construct('HomeTexture', construct('CatalogTexture', 'Roble', image(), 20, 20)));
    for (const wall of home.getWalls()) {
      wall.setLeftSideTexture(construct('HomeTexture', construct('CatalogTexture', 'Muro', image(), 20, 20)));
      wall.setRightSideTexture(construct('HomeTexture', construct('CatalogTexture', 'Muro', image(), 20, 20)));
    }
  }, [...TEXTURE]);
  const flipped = (): Promise<boolean> => page.evaluate(() => {
    const canvas = document.getElementById('home-3D-view');
    const gl = canvas instanceof HTMLCanvasElement ? canvas.getContext('webgl2') : null;
    return gl !== null && gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL) === true;
  });
  await expect.poll(flipped, 'a texture uploaded by the 3D view').toBe(true);
  // Saved to the backend, the design opened again by a reload (a new renderer on the canvas)
  await page.locator('#toolbar-button-SAVE').click();
  await expect.poll(() => designFiles().filter((name) => name.startsWith('designs/1/')).length).toBeGreaterThan(0);
  await expect.poll(() => page.evaluate(() => application.getHomes()[0].isModified())).toBe(false);
  await expectNoDialog();
  // the auto-recovery copy of the modified home is deleted a second after the save: a reload before that would offer it
  await expect.poll(() => recoveredCopies(page), 'the auto-recovery store').toBe(0);
  await page.reload();
  await expect.poll(() => page.evaluate(() => application.getHomes().length)).toBe(1);
  await expect.poll(() => page.evaluate(() => application.getHomes()[0].getWalls().length)).toBe(4);
  await expect.poll(flipped, 'the reopened home\'s textures uploaded').toBe(true);
  await frames();
  expect(webglMessages, 'WebGL warnings after the reload').toEqual([]);

  await markHome();
  await chooseFromComputer(homeFile('plain.sh3d'));
  await expect.poll(homeIsMarked).toBe(false);
  await frames();
  expect(webglMessages, 'WebGL warnings after Open from computer').toEqual([]);
});

/** Opens a home from the computer that is then modified, and records the URL of each file the page reads (to see it given back). */
async function modifiedHomeFromComputer(name: string): Promise<void> {
  await page.evaluate(() => {
    if (Reflect.get(window, 'fileUrls') === undefined) {
      const urls: string[] = [];
      const create = URL.createObjectURL;
      URL.createObjectURL = (object: Blob | MediaSource): string => {
        const url = create.call(URL, object);
        if (object instanceof File) {
          urls.push(url);
        }
        return url;
      };
      Reflect.set(window, 'fileUrls', urls);
    }
  });
  await markHome();
  // the home before it is unmodified (the one the last test opened from a file is modified: it is marked saved here): no question
  await page.evaluate(() => application.getHomes()[0].setModified(false));
  await chooseFromComputer(homeFile(name));
  await expect.poll(homeIsMarked).toBe(false);
  expect(await page.evaluate(() => application.getHomes()[0].isModified())).toBe(true);
}

function fileUrls(): Promise<string[]> {
  return page.evaluate(() => [...(Reflect.get(window, 'fileUrls') as string[])]);
}

/** The console line of a read of a URL given back: logged by the browser for the check below, not by the page. */
const FILE_NOT_FOUND = 'Failed to load resource: net::ERR_FILE_NOT_FOUND';

/** Whether the page can still read a URL of a file (a URL given back cannot be read; the line the browser logs for it is this check's own and is taken out). */
async function readable(url: string): Promise<boolean> {
  const read = await page.evaluate((u) => fetch(u).then(() => true, () => false), url);
  if (!read) {
    await expect.poll(() => guards.consoleErrors.includes(FILE_NOT_FOUND)).toBe(true);
    guards.consoleErrors.splice(guards.consoleErrors.indexOf(FILE_NOT_FOUND), 1);
  }
  return read;
}

test('final review B, I2: Open from computer on a modified home, Cancel: the chooser opened first, the home stays and the file is dropped', async () => {
  await modifiedHomeFromComputer('first.sh3d');
  await markHome();
  await chooseFromComputer(homeFile('dropped.sh3d'));
  const confirm = openDialog();
  await expect(confirm).toBeVisible();
  await confirm.locator('.dialog-cancel-button').click();
  await expectNoDialog();
  // nothing is read: the home is the same one, still modified
  await frames();
  expect(await homeIsMarked()).toBe(true);
  expect(await page.evaluate(() => [application.getHomes().length, application.getHomes()[0].isModified(), application.getHomes()[0].suggestedName])).toEqual([1, true, 'first']);
  expect((await fileUrls()).length, 'no URL made for the dropped file').toBe(1);
});

test('final review B, I2 and minor 3: Do not save opens the chosen file, and the file of the home it replaced is given back', async () => {
  const [firstUrl] = await fileUrls();
  expect(await readable(firstUrl)).toBe(true);
  const files = storedFiles();
  await markHome();
  await chooseFromComputer(homeFile('second.sh3d'));
  await openDialog().locator('.dialog-buttons button', { hasText: 'Do not save' }).click();
  await expect.poll(homeIsMarked).toBe(false);
  await expectNoDialog();
  expect(await page.evaluate(() => application.getHomes()[0].suggestedName)).toBe('second');
  expect(storedFiles().sort(), 'nothing saved').toEqual(files.sort());
  const urls = await fileUrls();
  expect(urls).toHaveLength(2);
  expect(await readable(urls[0]), 'the replaced home\'s file stays readable: Recent textures may still use it (final fix 2, N1)').toBe(true);
  expect(await readable(urls[1]), 'the open home\'s file').toBe(true);
});

test('final review B, I2: Save stores the modified design on the backend (under its name), then opens the chosen file; the saved home\'s file is given back', async () => {
  const before = designFiles().filter((file) => file.startsWith('designs/1/')).length;
  await markHome();
  await chooseFromComputer(homeFile('third.sh3d'));
  await openDialog().locator('.dialog-ok-button').click();
  await expect.poll(() => designFiles().filter((file) => file.startsWith('designs/1/')).length).toBe(before + 1);
  await expect.poll(homeIsMarked).toBe(false);
  await expectNoDialog();
  expect(await page.evaluate(() => [application.getHomes()[0].suggestedName, application.getHomes()[0].isModified()])).toEqual(['third', true]);
  const urls = await fileUrls();
  expect(urls).toHaveLength(3);
  expect(await readable(urls[1]), 'the saved and replaced home\'s file stays readable').toBe(true);
  expect(await readable(urls[2])).toBe(true);
});
