// The dev page's buttons for files on the user's computer (sh3djs/src/ComputerFiles.js, DirectRecordingHomeController in
// SweetHome3DJSApplication.js, the "computer-files" group of HomePane.js's toolbar): Open from computer, Save to computer,
// Import texture and Export to CSV, on the server-mode page (bin/dev-serve). The tests share one page and run in order.
import { test, expect, type Page, type Locator } from '@playwright/test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { inflateRawSync } from 'node:zlib';
import { attachGuards, EN_404_PATHS, type Guards } from './support/guards';

interface PageHome {
  getName(): string | null;
  isModified(): boolean;
  getWalls(): { getXStart(): number; getYStart(): number; getXEnd(): number; getYEnd(): number; getThickness(): number }[];
  getRooms(): { getPoints(): number[][]; getArea(): number }[];
  getFurniture(): { getName(): string; getWidth(): number; getDepth(): number; getHeight(): number; getX(): number; getY(): number }[];
  suggestedName?: string;
}
interface PageTexture { getName(): string }
interface PageApplication {
  getHomes(): PageHome[];
  getUserPreferences(): { getTexturesCatalog(): { getCategoriesCount(): number; getCategory(i: number): { getTexturesCount(): number; getTexture(i: number): PageTexture } } };
}
declare const application: PageApplication;

const RUN_DIR = process.env.RENDER_E2E_RUN_DIR;
if (RUN_DIR === undefined || RUN_DIR === '') {
  throw new Error('RENDER_E2E_RUN_DIR is not set: run the suite with `npm run e2e` (playwright.config.ts sets it)');
}
const DATA_DIR = path.join(RUN_DIR, 'data');
const FIXTURE_HOME = path.join(__dirname, 'fixtures', 'home-bb90e71', 'Casa Fixture ñ.sh3x');
const FIXTURE_NAME = 'Casa Fixture ñ';
const TEXTURE_FIXTURE = path.join(__dirname, 'fixtures', 'texture.png');
const SERVER_NAME = 'Casa del ordenador ñ';

test.describe.configure({ mode: 'serial' });

let page: Page;
let guards: Guards;
let downloadDir: string;
const promptAnswers: string[] = [];
const promptDefaults: string[] = [];
/** The alerts the test expects: while it is true, an alert's message is kept here and the alert is accepted. */
let alertsExpected = false;
const alerts: string[] = [];

/** What data/ held before this file's tests: the other specs share the run's data/ and expect to find it as it was. */
let dataBefore: Set<string>;

test.beforeAll(async ({ browser, baseURL, locale, viewport }) => {
  dataBefore = new Set(fs.existsSync(DATA_DIR) ? fs.readdirSync(DATA_DIR) : []);
  downloadDir = fs.mkdtempSync(path.join(os.tmpdir(), 'render-computer-files-'));
  const context = await browser.newContext({ baseURL, locale, viewport, acceptDownloads: true });
  page = await context.newPage();
  guards = await attachGuards(page, EN_404_PATHS);
  page.on('dialog', async (dialog) => {
    const answer = promptAnswers.shift();
    if (dialog.type() === 'prompt' && answer !== undefined) {
      promptDefaults.push(dialog.defaultValue());
      await dialog.accept(answer);
    } else if (dialog.type() === 'alert' && alertsExpected) {
      alerts.push(dialog.message());
      await dialog.accept();
    } else {
      guards.dialogs.push(`${dialog.type()}: ${dialog.message()}`);
      await dialog.dismiss();
    }
  });
});

test.afterAll(async () => {
  await page.context().close();
  fs.rmSync(downloadDir, { recursive: true, force: true });
  for (const name of fs.existsSync(DATA_DIR) ? fs.readdirSync(DATA_DIR) : []) {
    if (!dataBefore.has(name)) {
      fs.rmSync(path.join(DATA_DIR, name), { recursive: true, force: true });
    }
  }
});

test.afterEach(async () => {
  await guards.expectClean();
  expect(promptAnswers, 'prompts that never came').toEqual([]);
});

/** The entries of a zip file (stored or deflated), from its central directory. */
function zipEntries(zip: Buffer): Map<string, Buffer> {
  const end = zip.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (end < 0) {
    throw new Error('not a zip file: no end of central directory');
  }
  const entries = new Map<string, Buffer>();
  const count = zip.readUInt16LE(end + 10);
  let offset = zip.readUInt32LE(end + 16);
  for (let i = 0; i < count; i++) {
    const method = zip.readUInt16LE(offset + 10);
    const compressedSize = zip.readUInt32LE(offset + 20);
    const nameLength = zip.readUInt16LE(offset + 28);
    const extraLength = zip.readUInt16LE(offset + 30);
    const commentLength = zip.readUInt16LE(offset + 32);
    const localHeader = zip.readUInt32LE(offset + 42);
    const name = zip.toString('utf8', offset + 46, offset + 46 + nameLength);
    const dataStart = localHeader + 30 + zip.readUInt16LE(localHeader + 26) + zip.readUInt16LE(localHeader + 28);
    const data = zip.subarray(dataStart, dataStart + compressedSize);
    entries.set(name, method === 8 ? inflateRawSync(data) : data);
    offset += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
}

function openDialog(extraClass = ''): Locator {
  return page.locator(`.dialog-container${extraClass}.visible:not(.closing)`);
}

async function expectNoDialog(): Promise<void> {
  await expect(page.locator('.dialog-container')).toHaveCount(0);
}

/** What the page's one home holds, to compare a home with the one reopened from its download. */
function homeContent(): Promise<unknown> {
  return page.evaluate(() => {
    const home = application.getHomes()[0];
    return {
      walls: home.getWalls().map((w) => [w.getXStart(), w.getYStart(), w.getXEnd(), w.getYEnd(), w.getThickness()]),
      rooms: home.getRooms().map((r) => [r.getPoints(), r.getArea()]),
      furniture: home.getFurniture().map((f) => [f.getName(), f.getWidth(), f.getDepth(), f.getHeight(), f.getX(), f.getY()]),
    };
  });
}

/** Clicks Open from computer and chooses the file; resolves when the chooser accepted it. */
async function openFromComputer(file: string): Promise<void> {
  const [fileChooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.locator('#toolbar-button-OPEN_FROM_COMPUTER').click(),
  ]);
  await fileChooser.setFiles(file);
}

async function saveDownload(download: import('@playwright/test').Download, name: string): Promise<Buffer> {
  const target = path.join(downloadDir, name);
  await download.saveAs(target);
  return fs.readFileSync(target);
}

test('the toolbar has the four buttons after the file buttons, each with a tooltip', async () => {
  await page.goto('/');
  await expect(page.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
  await expect.poll(() => page.evaluate(() => application.getHomes().length)).toBe(1);
  const ids = await page.locator('#home-pane-toolbar button').evaluateAll((buttons) => buttons.map((b) => b.id));
  expect(ids.slice(0, 8)).toEqual([
    'toolbar-button-NEW_HOME', 'toolbar-button-OPEN', 'toolbar-button-SAVE', 'toolbar-button-SAVE_AS',
    'toolbar-button-OPEN_FROM_COMPUTER', 'toolbar-button-SAVE_TO_COMPUTER', 'toolbar-button-IMPORT_TEXTURE', 'toolbar-button-EXPORT_TO_CSV',
  ]);
  const titles = await page.locator('#home-pane-toolbar button').evaluateAll(
    (buttons) => buttons.slice(4, 8).map((b) => b instanceof HTMLButtonElement ? [b.title, b.disabled, b.style.backgroundImage] : []));
  expect(titles.map((t) => t[0])).toEqual([
    'Open a home file from this computer (.sh3d, .sh3x)', 'Download the home as a .sh3d file with all its contents',
    'Import texture', 'Export to CSV format',
  ]);
  for (const [, disabled, icon] of titles) {
    expect(disabled).toBe(false);
    expect(icon).toMatch(/\.svg/);
  }
});

test('Open from computer: a home file opens as an unsaved home that Save stores on the server under the file name', async () => {
  const [fileChooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.locator('#toolbar-button-OPEN_FROM_COMPUTER').click(),
  ]);
  await fileChooser.setFiles(FIXTURE_HOME);
  await expect.poll(() => page.evaluate(() => {
    const home = application.getHomes()[0];
    return [home.getWalls().length, home.getRooms().length, home.getFurniture().length];
  })).toEqual([4, 1, 1]);
  await expectNoDialog();
  const state = await page.evaluate(() => {
    const home = application.getHomes()[0];
    return { count: application.getHomes().length, modified: home.isModified(), suggested: home.suggestedName, piece: home.getFurniture()[0].getWidth() };
  });
  expect(state).toEqual({ count: 1, modified: true, suggested: FIXTURE_NAME, piece: 60 });
  expect(fs.existsSync(path.join(DATA_DIR, `${FIXTURE_NAME}.sh3x`))).toBe(false);
});

let firstContent: unknown;
let downloaded: Buffer;

test('Save to computer: the download is a .sh3d zip with Home.xml and every content the home uses', async () => {
  firstContent = await homeContent();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('#toolbar-button-SAVE_TO_COMPUTER').click(),
  ]);
  expect(download.suggestedFilename()).toBe(`${FIXTURE_NAME}.sh3d`);
  downloaded = await saveDownload(download, 'first.sh3d');
  expect(downloaded.subarray(0, 2).toString('latin1')).toBe('PK');
  const entries = zipEntries(downloaded);
  const xml = (entries.get('Home.xml') ?? Buffer.alloc(0)).toString('utf8');
  expect(xml.match(/<wall /g)).toHaveLength(4);
  expect(xml.match(/<room /g)).toHaveLength(1);
  expect(xml).toMatch(/<pieceOfFurniture [^>]* width='60.0' /);
  // The piece's model and icon are inside the file, named by relative entries, and no content is left as a URL of the server
  expect(xml).not.toContain('http://');
  const model = / model='([^']+)'/.exec(xml);
  const icon = / icon='([^']+)'/.exec(xml);
  expect(model, 'a model in Home.xml').not.toBeNull();
  expect(icon, 'an icon in Home.xml').not.toBeNull();
  const names = [...entries.keys()];
  expect(names.some((name) => name.endsWith('.obj')), `an .obj model among ${names.join(', ')}`).toBe(true);
  expect(names).toContain(icon === null ? '' : icon[1]);
  // It neither named the home nor saved it
  expect(await page.evaluate(() => application.getHomes()[0].isModified())).toBe(true);
  expect(fs.existsSync(path.join(DATA_DIR, `${FIXTURE_NAME}.sh3x`))).toBe(false);
  await expectNoDialog();
});

test('the download opens again, with the same home', async () => {
  // The home is modified (opened from a file, never saved): opening another asks first, and "Do not save" goes on
  const [fileChooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    (async () => {
      await page.locator('#toolbar-button-OPEN_FROM_COMPUTER').click();
      const confirm = openDialog();
      await expect(confirm).toBeVisible();
      await confirm.locator('.dialog-buttons button', { hasText: 'Do not save' }).click();
    })(),
  ]);
  await fileChooser.setFiles(path.join(downloadDir, 'first.sh3d'));
  await expect.poll(() => page.evaluate(() => application.getHomes()[0].getWalls().length)).toBe(4);
  await expectNoDialog();
  expect(await homeContent()).toEqual(firstContent);
  expect(await page.evaluate(() => application.getHomes()[0].suggestedName)).toBe('first');
  // The 3D view shows it without error (the guards catch a page error)
  await expect(page.locator('#home-3D-view')).toBeVisible();
});

test('Save asks for a name (the file name is suggested), then stores a server home that Open lists', async () => {
  promptAnswers.push(SERVER_NAME);
  await page.locator('#toolbar-button-SAVE').click();
  await expect.poll(() => fs.existsSync(path.join(DATA_DIR, `${SERVER_NAME}.sh3x`))).toBe(true);
  await expectNoDialog();
  expect(promptDefaults.at(-1)).toBe('first');
  expect(await page.evaluate(() => [application.getHomes()[0].getName(), application.getHomes()[0].isModified()])).toEqual([SERVER_NAME, false]);
  const homes = (await (await page.request.get('/listHomes.php')).json()) as string[];
  expect(homes).toContain(SERVER_NAME);
  // A second Save writes the same server home without asking again
  await page.locator('#toolbar-button-SAVE').click();
  await expectNoDialog();
  // Save to computer now names the file after the server home
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('#toolbar-button-SAVE_TO_COMPUTER').click(),
  ]);
  expect(download.suggestedFilename()).toBe(`${SERVER_NAME}.sh3d`);
  const entries = zipEntries(await saveDownload(download, 'second.sh3d'));
  expect(entries.has('Home.xml')).toBe(true);
});

test('Import texture opens the wizard and adds the image to the textures catalogue', async () => {
  await page.locator('#toolbar-button-IMPORT_TEXTURE').click();
  const wizard = openDialog('.wizard-dialog');
  const [fileChooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    wizard.locator('button[changeImage]').click(),
  ]);
  await fileChooser.setFiles(TEXTURE_FIXTURE);
  const nextButton = wizard.locator('.wizard-next-button');
  await expect(nextButton).toBeEnabled();
  await nextButton.click();
  await expect(wizard.locator('input[name="name"]')).toHaveValue('texture');
  await nextButton.click();
  await expect(wizard).toHaveCount(0);
  const names = await page.evaluate(() => {
    const catalog = application.getUserPreferences().getTexturesCatalog();
    const found: string[] = [];
    for (let i = 0; i < catalog.getCategoriesCount(); i++) {
      const category = catalog.getCategory(i);
      for (let j = 0; j < category.getTexturesCount(); j++) {
        found.push(category.getTexture(j).getName());
      }
    }
    return found;
  });
  expect(names).toContain('texture');
  await expectNoDialog();
});

test('Export to CSV downloads the furniture list as UTF-8 CSV', async () => {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('#toolbar-button-EXPORT_TO_CSV').click(),
  ]);
  expect(download.suggestedFilename()).toBe(`${SERVER_NAME}.csv`);
  const text = (await saveDownload(download, 'furniture.csv')).toString('utf8');
  expect(text.charCodeAt(0)).toBe(0xFEFF);
  const lines = text.slice(1).split('\r\n');
  expect(lines.at(-1)).toBe('');
  expect(lines.length).toBe(3);
  expect(lines[0].split(',')).toContain('Name');
  const header = lines[0].split(',');
  const row = lines[1].split(',');
  expect(row).toHaveLength(header.length);
  expect(row[header.indexOf('Name')]).toBe(await page.evaluate(() => application.getHomes()[0].getFurniture()[0].getName()));
  expect(row[header.indexOf('Width')]).toBe('60');
});

test('Open from computer refuses a file that is not a home, with the editor\'s error message', async () => {
  const notAHome = path.join(downloadDir, 'not-a-home.sh3d');
  fs.writeFileSync(notAHome, 'this is not a zip file');
  alertsExpected = true;
  await openFromComputer(notAHome);
  await expect.poll(() => alerts.length).toBe(1);
  alertsExpected = false;
  expect(alerts[0]).toContain('not-a-home.sh3d');
  // The home being edited is still there
  expect(await page.evaluate(() => application.getHomes()[0].getName())).toBe(SERVER_NAME);
  await expectNoDialog();
});
