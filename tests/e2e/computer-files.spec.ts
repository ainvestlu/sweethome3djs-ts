// The dev page's buttons for files on the user's computer (sh3djs/src/ComputerFiles.js, DirectRecordingHomeController in
// SweetHome3DJSApplication.js, the "computer-files" group of HomePane.js's toolbar): Open from computer, Save to computer,
// Import texture and Export to CSV, on the server-mode page (bin/dev-serve). The tests share one page and run in order.
import { test, expect, type Page, type Locator } from '@playwright/test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { crc32, deflateSync, inflateRawSync } from 'node:zlib';
import { DEV_PORT } from './support/constants';
import { attachGuards, EN_404_PATHS, type Guards } from './support/guards';
import { fixtureBytes } from './support/home-fixture';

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
const FIXTURE_SOURCE = path.join(__dirname, 'fixtures', 'home-bb90e71', 'Casa Fixture ñ.sh3x');
// The bb90e71 home holds absolute URLs of the port it was saved on (8295): the file the tests open is a copy, under the same name, with this run's port written
// again (support/home-fixture.ts; the fixture file is not changed), written into the download folder by beforeAll
const FIXTURE_HOME_BYTES = fixtureBytes(FIXTURE_SOURCE);
let FIXTURE_HOME: string;
// The origin of this run's dev server (each e2e process has its own port, support/constants.ts), and the same port on another host
const ORIGIN = `http://127.0.0.1:${DEV_PORT}`;
const OTHER_HOST = `http://127.0.0.2:${DEV_PORT}`;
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
  FIXTURE_HOME = path.join(downloadDir, 'fixture', path.basename(FIXTURE_SOURCE));
  fs.mkdirSync(path.dirname(FIXTURE_HOME));
  fs.writeFileSync(FIXTURE_HOME, FIXTURE_HOME_BYTES);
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

test('Open from computer refuses a file that is not a home, with a dialog of the editor (no browser alert)', async () => {
  const notAHome = path.join(downloadDir, 'not-a-home.sh3d');
  fs.writeFileSync(notAHome, 'this is not a zip file');
  await openFromComputer(notAHome);
  const dialog = openDialog();
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('.dialog-body')).toContainText('not-a-home.sh3d');
  await dialog.locator('.dialog-cancel-button').click();
  await expectNoDialog();
  // The home being edited is still there
  expect(await page.evaluate(() => application.getHomes()[0].getName())).toBe(SERVER_NAME);
});

test('the error message shows a hostile file name as text, not as HTML', async () => {
  const hostile = path.join(downloadDir, '<b id="injected">x<b>.sh3d');
  fs.writeFileSync(hostile, 'this is not a zip file');
  await openFromComputer(hostile);
  const dialog = openDialog();
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('.dialog-body')).toContainText('<b id="injected">x<b>.sh3d');
  await expect(page.locator('#injected')).toHaveCount(0);
  await dialog.locator('.dialog-cancel-button').click();
  await expectNoDialog();
});

/** A zip with stored entries (what a Sweet Home 3D file needs: Home.xml and the contents it names). */
function makeZip(entries: { name: string; data: Buffer }[]): Buffer {
  const locals: Buffer[] = [];
  const centrals: Buffer[] = [];
  let offset = 0;
  for (const { name, data } of entries) {
    const nameBytes = Buffer.from(name, 'utf8');
    const header = Buffer.alloc(30);
    header.writeUInt32LE(0x04034b50, 0);
    header.writeUInt16LE(20, 4);
    header.writeUInt16LE(0x0800, 6);
    header.writeUInt32LE(crc32(data), 14);
    header.writeUInt32LE(data.length, 18);
    header.writeUInt32LE(data.length, 22);
    header.writeUInt16LE(nameBytes.length, 26);
    const local = Buffer.concat([header, nameBytes, data]);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt32LE(crc32(data), 16);
    central.writeUInt32LE(data.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(nameBytes.length, 28);
    central.writeUInt32LE(offset, 42);
    centrals.push(Buffer.concat([central, nameBytes]));
    locals.push(local);
    offset += local.length;
  }
  const directory = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, directory, end]);
}

/** A small PNG (a flat colour), to tell two images apart byte for byte. */
function pngOf(size: number, [r, g, b]: [number, number, number]): Buffer {
  const chunk = (type: string, data: Buffer): Buffer => {
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(body));
    return Buffer.concat([length, body, crc]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.writeUInt8(8, 8);
  header.writeUInt8(2, 9);
  const row = Buffer.concat([Buffer.from([0]), Buffer.from(Array.from({ length: size }, () => [r, g, b]).flat())]);
  const raw = Buffer.concat(Array.from({ length: size }, () => row));
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', header), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

const FIXTURE_XML = zipEntries(FIXTURE_HOME_BYTES).get('Home.xml')?.toString('utf8') ?? '';

test('a crafted file whose contents point at the dev scripts, another site or out of the catalogue is refused before anything is fetched', async () => {
  const victim = path.join(DATA_DIR, 'Victim.sh3x');
  fs.writeFileSync(victim, 'keep me');
  const hostile = [
    `${ORIGIN}/writeData.php?path=../../victim-target`,
    `${ORIGIN}/deleteHome.php?home=Victim`,
    `${OTHER_HOST}/lib/resources/models/bath.png`,
    `${ORIGIN}/lib/resources/../../writeData.php?path=Victim.sh3x`,
    // a "!/" in a URL that is not a jar: one cut nothing: the browser fetches the whole URL and resolves the dot segments after it
    `${ORIGIN}/lib/resources/x!/../../writeData.php?path=Victim.sh3x`,
    `${ORIGIN}/lib/resources/x!/../../deleteHome.php?home=Victim`,
    // an encoded slash: php -S decodes it before it resolves the dot segments
    `${ORIGIN}/lib/resources/..%2f..%2fwriteData.php?path=Victim.sh3x`,
    `${ORIGIN}/lib/resources/..%2F..%2FdeleteHome.php?home=Victim`,
    // final review A, I3: the browser keeps "..;" as a plain segment, which Tomcat, Jetty and some proxies read as ".." with a path parameter
    `${ORIGIN}/lib/resources/x/..;/..;/writeData.php?path=Victim.sh3x`,
    `${ORIGIN}/lib/resources/x/..;/..;/deleteHome.php?home=Victim`,
  ];
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));
  try {
    for (const [index, url] of hostile.entries()) {
      // a jar: URL is cut at its first "!/": the archive is what is fetched, so those URLs go in the icon only
      for (const asModel of url.includes('!/') ? [false] : [false, true]) {
        const xml = FIXTURE_XML
          .replace(/ icon='[^']*'/, asModel ? ' icon=\'icon.png\'' : ` icon='${url}'`)
          .replace(/ model='[^']*'/, asModel ? ` model='jar:${url}!/bath.obj'` : ' model=\'model.obj\'');
        const file = path.join(downloadDir, `crafted-${index}-${asModel ? 'model' : 'icon'}.sh3d`);
        fs.writeFileSync(file, makeZip([
          { name: 'Home.xml', data: Buffer.from(xml) }, { name: 'icon.png', data: pngOf(4, [1, 2, 3]) }, { name: 'model.obj', data: Buffer.from('v 0 0 0\n') },
        ]));
        await openFromComputer(file);
        const dialog = openDialog();
        await expect(dialog).toBeVisible();
        await expect(dialog.locator('.dialog-body')).toContainText('outside itself');
        await dialog.locator('.dialog-cancel-button').click();
        await expectNoDialog();
      }
    }
    // Let anything the page would have fetched go out, then look at what it asked for
    await page.waitForTimeout(500);
  } finally {
    page.removeAllListeners('request');
  }
  expect(requests.filter((url) => /writeData|deleteHome|127\.0\.0\.2|victim/.test(url)), 'requests to the scripts or another site').toEqual([]);
  expect(fs.readFileSync(victim, 'utf8')).toBe('keep me');
  expect(fs.existsSync(path.join(DATA_DIR, '..', 'victim-target'))).toBe(false);
  expect(await page.evaluate(() => [application.getHomes().length, application.getHomes()[0].getName()])).toEqual([1, SERVER_NAME]);
  fs.rmSync(victim);
});

test('textures and a background image go inside the file and come out byte for byte after open, save and reopen', async () => {
  const texture = fs.readFileSync(TEXTURE_FIXTURE);
  const background = pngOf(8, [200, 30, 60]);
  // A home with an imported floor texture, a wall texture and a background image (the fixture holds none)
  await page.evaluate(() => Reflect.set(window, 'previousHome', application.getHomes()[0]));
  const [fileChooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    // The home before it is unmodified (the crafted files were refused): no question first
    page.locator('#toolbar-button-OPEN_FROM_COMPUTER').click(),
  ]);
  await fileChooser.setFiles(FIXTURE_HOME);
  // The new home replaces the previous one (both have four walls: tell them apart by identity)
  await expect.poll(() => page.evaluate(() => application.getHomes()[0] !== Reflect.get(window, 'previousHome') && application.getHomes()[0].getWalls().length)).toBe(4);
  await page.evaluate(({ textureBytes, backgroundBytes }) => {
    const read = (name: string): unknown => Reflect.get(window, name);
    const construct = (name: string, ...args: unknown[]): unknown => Reflect.construct(read(name) as new (...a: unknown[]) => unknown, args);
    const image = (bytes: number[]): unknown => construct('BlobURLContent', new Blob([new Uint8Array(bytes)], { type: 'image/png' }));
    const home = application.getHomes()[0] as unknown as {
      getRooms(): { setFloorTexture(texture: unknown): void }[];
      getWalls(): { setLeftSideTexture(texture: unknown): void }[];
      setBackgroundImage(image: unknown): void;
    };
    const roomTexture = construct('HomeTexture', construct('CatalogTexture', 'Roble', image(textureBytes), 20, 20));
    const wallTexture = construct('HomeTexture', construct('CatalogTexture', 'Muro', image(textureBytes), 20, 20));
    home.getRooms()[0].setFloorTexture(roomTexture);
    home.getWalls()[0].setLeftSideTexture(wallTexture);
    home.setBackgroundImage(construct('BackgroundImage', image(backgroundBytes), 100, 0, 0, 100, 0, 0, 0));
  }, { textureBytes: [...texture], backgroundBytes: [...background] });

  const save = async (name: string): Promise<Map<string, Buffer>> => {
    const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#toolbar-button-SAVE_TO_COMPUTER').click()]);
    return zipEntries(await saveDownload(download, name));
  };
  const imageEntries = (entries: Map<string, Buffer>, wanted: Buffer): string[] => [...entries].filter(([, data]) => data.equals(wanted)).map(([name]) => name);
  const first = await save('textures-1.sh3d');
  // Each image is inside the file, referenced by Home.xml through a relative entry
  const firstXml = (first.get('Home.xml') ?? Buffer.alloc(0)).toString('utf8');
  expect(imageEntries(first, texture), 'the texture inside the first download').toHaveLength(1);
  expect(imageEntries(first, background), 'the background image inside the first download').toHaveLength(1);
  expect(firstXml).toMatch(/<backgroundImage [^>]*image='[^'/:]+'/);
  expect(firstXml).toMatch(/<texture attribute='floorTexture'[^>]* image='[^'/:]+'/);
  expect(firstXml).toMatch(/<texture attribute='leftSideTexture'[^>]* image='[^'/:]+'/);
  expect(firstXml).not.toContain('blob:');

  // Reopen it, save again: the same images, byte for byte, and the home still names them
  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    (async () => {
      await page.locator('#toolbar-button-OPEN_FROM_COMPUTER').click();
      const confirm = openDialog();
      await expect(confirm).toBeVisible();
      await confirm.locator('.dialog-buttons button', { hasText: 'Do not save' }).click();
    })(),
  ]);
  await chooser.setFiles(path.join(downloadDir, 'textures-1.sh3d'));
  await expect.poll(() => page.evaluate(() => {
    const home = application.getHomes()[0];
    const room = home.getRooms()[0] as unknown as { getFloorTexture(): PageTexture | null };
    const texture = room.getFloorTexture();
    return texture === null ? null : texture.getName();
  })).toBe('Roble');
  const second = await save('textures-2.sh3d');
  expect(imageEntries(second, texture), 'the texture inside the second download').toHaveLength(1);
  expect(imageEntries(second, background), 'the background image inside the second download').toHaveLength(1);
  // The third generation reads the second without loss either
  const secondXml = (second.get('Home.xml') ?? Buffer.alloc(0)).toString('utf8');
  expect(secondXml).toMatch(/<backgroundImage [^>]*image='[^'/:]+'/);
  expect(secondXml).toMatch(/<texture attribute='leftSideTexture'[^>]* name='Muro'/);
  expect(secondXml).not.toContain('blob:');
});
