// What the final review of the Three.js drawing found in the flows that replace the home on the page (New, Open, Open from computer), on the server-mode page
// (bin/dev-serve): no WebGL warning when a new renderer is made on the canvas after a textured home (final review A, I1), server homes whose names hold a "%" or a
// backslash save, list, open and delete as at the base (A, I2 = B, I3), Open from computer opens the file chooser inside the click and asks about the modified home
// after (B, I2: Save, Do not save, Cancel), and the URL of an opened file is given back when its home goes (B, minor 3). The tests share one page and run in order.
import { test, expect, type Page, type Locator } from '@playwright/test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { attachGuards, EN_404_PATHS, type Guards } from './support/guards';
import { fixtureBytes } from './support/home-fixture';

interface PageHome {
  getName(): string | null;
  isModified(): boolean;
  getWalls(): unknown[];
  suggestedName?: string;
}
declare const application: { getHomes(): PageHome[]; getUserPreferences(): { getRecentTextures(): unknown[]; setRecentTextures(textures: unknown[]): void } };

const RUN_DIR = process.env.RENDER_E2E_RUN_DIR;
if (RUN_DIR === undefined || RUN_DIR === '') {
  throw new Error('RENDER_E2E_RUN_DIR is not set: run the suite with `npm run e2e` (playwright.config.ts sets it)');
}
const DATA_DIR = path.join(RUN_DIR, 'data');
const FIXTURE_BYTES = fixtureBytes(path.join(__dirname, 'fixtures', 'home-bb90e71', 'Casa Fixture ñ.sh3x'));
const TEXTURE = fs.readFileSync(path.join(__dirname, 'fixtures', 'texture.png'));
const TEXTURED_NAME = 'Con texturas ñ';
const PERCENT_NAME = '50% casa';
const BACKSLASH_NAME = 'casa\\uno ñ';

test.describe.configure({ mode: 'serial' });

let page: Page;
let guards: Guards;
let fileDir: string;
let dataBefore: Set<string>;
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
  dataBefore = new Set(fs.existsSync(DATA_DIR) ? fs.readdirSync(DATA_DIR) : []);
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
  for (const name of fs.existsSync(DATA_DIR) ? fs.readdirSync(DATA_DIR) : []) {
    if (!dataBefore.has(name)) {
      fs.rmSync(path.join(DATA_DIR, name), { recursive: true, force: true });
    }
  }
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

/** Opens a server home through the Open dialog. */
async function openServerHome(name: string): Promise<void> {
  await page.locator('#toolbar-button-OPEN').click();
  const dialog = openDialog('.open-dialog');
  await dialog.locator('.home-list .item', { hasText: name }).click();
  await dialog.locator('.dialog-ok-button').click();
  await expect.poll(() => page.evaluate(() => application.getHomes()[0].getName())).toBe(name);
  await expectNoDialog();
}

/** The listed server homes. */
async function listedHomes(): Promise<string[]> {
  return (await (await page.request.get('/listHomes.php')).json()) as string[];
}

test('final review A, I1: after a textured home is drawn, New home, Open and Open from computer log no WebGL warning (a new renderer starts from WebGL\'s pixel storage)', async () => {
  await markHome();
  await chooseFromComputer(homeFile('textured.sh3d'));
  await expect.poll(() => page.evaluate(() => !(application.getHomes()[0] === Reflect.get(window, 'markedHome')) && application.getHomes()[0].getWalls().length)).toBe(4);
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
  // Stored on the server: Save asks for its name
  promptAnswers.push(TEXTURED_NAME);
  await page.locator('#toolbar-button-SAVE').click();
  await expect.poll(() => fs.existsSync(path.join(DATA_DIR, `${TEXTURED_NAME}.sh3x`))).toBe(true);
  await expect.poll(() => page.evaluate(() => application.getHomes()[0].isModified())).toBe(false);
  await expectNoDialog();

  await page.locator('#toolbar-button-NEW_HOME').click();
  await expect.poll(() => page.evaluate(() => application.getHomes()[0].getWalls().length)).toBe(0);
  await frames();
  expect(webglMessages, 'WebGL warnings after New home').toEqual([]);

  await openServerHome(TEXTURED_NAME);
  await expect.poll(() => page.evaluate(() => application.getHomes()[0].getWalls().length)).toBe(4);
  await expect.poll(flipped, 'the reopened home\'s textures uploaded').toBe(true);
  await frames();
  expect(webglMessages, 'WebGL warnings after Open').toEqual([]);

  await markHome();
  await chooseFromComputer(homeFile('plain.sh3d'));
  await expect.poll(homeIsMarked).toBe(false);
  await frames();
  expect(webglMessages, 'WebGL warnings after Open from computer').toEqual([]);
});

test('final review A, I2: server homes named with a "%" and with a backslash are saved, listed, opened and deleted, as at the base', async () => {
  // Save as stores the page's home under each name
  const walls = await page.evaluate(() => application.getHomes()[0].getWalls().length);
  for (const name of [PERCENT_NAME, BACKSLASH_NAME]) {
    promptAnswers.push(name);
    await page.locator('#toolbar-button-SAVE_AS').click();
    await expect.poll(() => fs.existsSync(path.join(DATA_DIR, `${name}.sh3x`))).toBe(true);
    await expect.poll(() => page.evaluate(() => application.getHomes()[0].getName())).toBe(name);
    await expectNoDialog();
  }
  for (const name of [PERCENT_NAME, BACKSLASH_NAME]) {
    expect(await listedHomes()).toContain(name);
    // the page's own request, data/<encodeURIComponent(name)>.sh3x, is served
    const answer = await page.request.get(`/data/${encodeURIComponent(name)}.sh3x`);
    expect(answer.status(), name).toBe(200);
    await page.locator('#toolbar-button-NEW_HOME').click();
    await expect.poll(() => page.evaluate(() => application.getHomes()[0].getName())).not.toBe(name);
    await openServerHome(name);
    expect(await page.evaluate(() => application.getHomes()[0].getWalls().length), name).toBe(walls);
  }
  // Delete from the Open dialog (a home other than the one open)
  await page.locator('#toolbar-button-NEW_HOME').click();
  await expect.poll(() => page.evaluate(() => application.getHomes()[0].getWalls().length)).toBe(0);
  for (const name of [PERCENT_NAME, BACKSLASH_NAME]) {
    await page.locator('#toolbar-button-OPEN').click();
    const dialog = openDialog('.open-dialog');
    await dialog.locator('.home-list .item', { hasText: name }).click();
    await dialog.locator('.dialog-buttons button', { hasText: 'Delete' }).click();
    await page.locator('.dialog-container.visible:not(.closing):not(.open-dialog) .dialog-ok-button').click();
    await expect(dialog.locator('.home-list .item', { hasText: name })).toHaveCount(0);
    await dialog.locator('.dialog-cancel-button').click();
    await expectNoDialog();
    expect(fs.existsSync(path.join(DATA_DIR, `${name}.sh3x`)), name).toBe(false);
    expect(await listedHomes()).not.toContain(name);
  }
  // A path that only looks like a home file stays refused
  for (const spelling of ['/data/..%5c..%5cwriteData.php', '/data/x%5c..%5cy.sh3x', '/data/%5cx.sh3x', '/data/a%2fb.sh3x', '/data/x%00.sh3x', '/lib/50%25.js']) {
    expect((await page.request.get(spelling)).status(), spelling).toBe(400);
  }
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
  // the home before it is unmodified (a new home): no question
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
  const files = fs.readdirSync(DATA_DIR);
  await markHome();
  await chooseFromComputer(homeFile('second.sh3d'));
  await openDialog().locator('.dialog-buttons button', { hasText: 'Do not save' }).click();
  await expect.poll(homeIsMarked).toBe(false);
  await expectNoDialog();
  expect(await page.evaluate(() => application.getHomes()[0].suggestedName)).toBe('second');
  expect(fs.readdirSync(DATA_DIR).sort(), 'nothing saved').toEqual(files.sort());
  const urls = await fileUrls();
  expect(urls).toHaveLength(2);
  expect(await readable(urls[0]), 'the replaced home\'s file stays readable: Recent textures may still use it (final fix 2, N1)').toBe(true);
  expect(await readable(urls[1]), 'the open home\'s file').toBe(true);
});

test('final review B, I2: Save stores the modified home on the server (asking its name), then opens the chosen file; the saved home\'s file is given back', async () => {
  const name = 'Guardada antes ñ';
  await markHome();
  await chooseFromComputer(homeFile('third.sh3d'));
  promptAnswers.push(name);
  await openDialog().locator('.dialog-ok-button').click();
  await expect.poll(() => fs.existsSync(path.join(DATA_DIR, `${name}.sh3x`))).toBe(true);
  await expect.poll(homeIsMarked).toBe(false);
  await expectNoDialog();
  expect(await page.evaluate(() => [application.getHomes()[0].suggestedName, application.getHomes()[0].isModified()])).toEqual(['third', true]);
  expect(await listedHomes()).toContain(name);
  const urls = await fileUrls();
  expect(urls).toHaveLength(3);
  expect(await readable(urls[1]), 'the saved and replaced home\'s file stays readable').toBe(true);
  expect(await readable(urls[2])).toBe(true);
  // New home, without saving: the last file's URL lives on, as the others
  await page.locator('#toolbar-button-NEW_HOME').click();
  await openDialog().locator('.dialog-buttons button', { hasText: 'Do not save' }).click();
  await expect.poll(() => page.evaluate(() => application.getHomes()[0].getWalls().length)).toBe(0);
  expect(await readable(urls[2])).toBe(true);
});

test('final fix 2, N1: a texture of a computer-opened file kept in Recent textures still works in a later home (the file\'s URL lives for the page\'s session)', async () => {
  // A home with a textured wall, saved to the computer as file A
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
  const newHome = async (): Promise<void> => {
    await page.locator('#toolbar-button-NEW_HOME').click();
    // every home here is modified (a file opened from the computer opens modified): the question comes
    await openDialog().locator('.dialog-buttons button', { hasText: 'Do not save' }).click();
    await expect.poll(() => page.evaluate(() => application.getHomes()[0].getWalls().length)).toBe(0);
    await expectNoDialog();
  };
  await newHome();
  // Open A, and keep its wall texture in Recent textures (what the texture dialog's OK does)
  await chooseFromComputer(fileA);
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
