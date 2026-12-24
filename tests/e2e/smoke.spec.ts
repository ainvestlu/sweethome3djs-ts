// Smoke of the essential editor functions on our build, served by bin/dev-serve (upstream dev/index.html + the PHP save
// scripts). Actions go through the real UI (toolbar, mouse on the plan, catalogue drag, dialogs, prompt()); state is read
// through the page's `application` global. The tests share one page and run in order: each step builds on the home the
// previous one left (bin/dev-serve starts the run with an empty data/, and the browser context is new, so its IndexedDB
// auto-recovery store is empty).
import { test, expect, type Page, type Locator } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { snapshotDataDir } from './support/data-dir';
import { attachGuards, EN_404_PATHS, type Guards } from './support/guards';
import { zipEntries } from './support/zip';

// The subset of upstream's API the tests read (sh3djs/src/*.js and the TypeScript core, sh3djs/src/core). Only used inside page.evaluate.
interface UpstreamContent { getURL(): string }
interface UpstreamTexture { getName(): string; getImage(): UpstreamContent }
interface UpstreamWall { getWallAtStart(): UpstreamWall | null; getWallAtEnd(): UpstreamWall | null }
interface UpstreamRoom { getArea(): number; getPoints(): number[][]; getFloorTexture(): UpstreamTexture | null }
interface UpstreamPiece { getX(): number; getY(): number; getWidth(): number }
interface UpstreamHome {
  getName(): string | null;
  isModified(): boolean;
  getWalls(): UpstreamWall[];
  getRooms(): UpstreamRoom[];
  getFurniture(): UpstreamPiece[];
}
interface UpstreamRectangle { getMinX(): number; getMinY(): number }
interface UpstreamPlanComponent {
  canvas: HTMLCanvasElement;
  scrollPane: HTMLElement;
  getInsets(): { left: number; top: number };
  getPlanBounds(): UpstreamRectangle;
  getPixelLength(): number;
  getScale(): number;
  setScale(scale: number): void;
  isScrolled(): boolean;
  convertXModelToScreen(x: number): number;
  convertYModelToScreen(y: number): number;
}
interface UpstreamApplication {
  getHomes(): UpstreamHome[];
  getHomeController(home: UpstreamHome): { getPlanController(): { getView(): UpstreamPlanComponent } };
}
declare const application: UpstreamApplication;
declare const PlanComponent: { MARGIN: number };

const RUN_DIR = process.env.RENDER_E2E_RUN_DIR;
if (RUN_DIR === undefined || RUN_DIR === '') {
  throw new Error('RENDER_E2E_RUN_DIR is not set: run the suite with `npm run e2e` (playwright.config.ts sets it)');
}
const DATA_DIR = path.join(RUN_DIR, 'data');
const TEXTURE_FIXTURE = path.join(__dirname, 'fixtures', 'texture.png');
const HOME_NAME = 'Casa Árbol ñ';
const SECOND_HOME_NAME = 'Casa Ñu 2';

test.describe.configure({ mode: 'serial' });

let page: Page;
let guards: Guards;
const promptAnswers: string[] = [];
let exportedHome: Buffer = Buffer.alloc(0);
const texturesLoaded: { url: string; status: number }[] = [];

let restoreData: () => void;

test.beforeAll(async ({ browser, baseURL, locale, viewport }) => {
  restoreData = snapshotDataDir();
  const context = await browser.newContext({ baseURL, locale, viewport, acceptDownloads: true });
  page = await context.newPage();
  guards = await attachGuards(page, EN_404_PATHS);
  page.on('response', (response) => {
    const url = new URL(response.url());
    if (url.pathname.startsWith('/data/') && url.pathname.endsWith('.png')) {
      texturesLoaded.push({ url: response.url(), status: response.status() });
    }
  });
  // Upstream asks for home names with prompt(); each expected prompt has its answer queued by expectPrompt()
  page.on('dialog', async (dialog) => {
    const answer = promptAnswers.shift();
    if (dialog.type() === 'prompt' && answer !== undefined) {
      await dialog.accept(answer);
    } else {
      guards.dialogs.push(`${dialog.type()}: ${dialog.message()}`);
      await dialog.dismiss();
    }
  });
});

test.afterAll(async () => {
  await page.context().close();
  // the homes it saved, the texture it imported and the preferences the page wrote are put back as found: later specs of the shard start from the same data
  restoreData();
});

test.afterEach(async () => {
  await guards.expectClean();
  expect(promptAnswers, 'prompts that never came').toEqual([]);
});

function expectPrompt(answer: string): void {
  promptAnswers.push(answer);
}

/** Loads a page of the editor and waits until the toolbar, the catalogue and the new home are there. */
async function openEditor(url: string): Promise<void> {
  await page.goto(url);
  await expect(page.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
  await expect(page.locator('#furniture-catalog-list .furniture').first()).toBeVisible();
  await expect.poll(() => page.evaluate(() => application.getHomes().length)).toBe(1);
}

/** The visible dialog the editor opened (dialogs fade out for 500 ms with the class `closing`). */
function openDialog(extraClass = ''): Locator {
  return page.locator(`.dialog-container${extraClass}.visible:not(.closing)`);
}

async function expectNoDialog(): Promise<void> {
  await expect(page.locator('.dialog-container')).toHaveCount(0);
}

/** Screen coordinates of a plan point in cm, with the conversion PlanComponent applies to mouse events. */
async function planPointOnScreen(x: number, y: number): Promise<{ x: number; y: number }> {
  return page.evaluate(([xModel, yModel]) => {
    const plan = application.getHomeController(application.getHomes()[0]).getPlanController().getView();
    const rect = plan.canvas.getBoundingClientRect();
    const insets = plan.getInsets();
    const bounds = plan.getPlanBounds();
    const pixelLength = plan.getPixelLength();
    const scrollLeft = plan.isScrolled() ? plan.scrollPane.scrollLeft : 0;
    const scrollTop = plan.isScrolled() ? plan.scrollPane.scrollTop : 0;
    return {
      x: rect.left + insets.left - scrollLeft + (xModel + PlanComponent.MARGIN - bounds.getMinX()) / pixelLength,
      y: rect.top + insets.top - scrollTop + (yModel + PlanComponent.MARGIN - bounds.getMinY()) / pixelLength,
    };
  }, [x, y]);
}

async function listHomes(): Promise<string[]> {
  const response = await page.request.get('/listHomes.php');
  expect(response.status()).toBe(200);
  const homes: unknown = JSON.parse(await response.text());
  if (!Array.isArray(homes) || !homes.every((name): name is string => typeof name === 'string')) {
    throw new Error(`listHomes.php did not answer an array of names: ${JSON.stringify(homes)}`);
  }
  return [...homes].sort();
}

/** The home's floor texture file in data/, read from the saved Home.xml (the home references it by URL). */
function savedFloorTextureFile(homeFile: string): string {
  const homeXml = zipEntries(fs.readFileSync(homeFile)).get('Home.xml');
  if (homeXml === undefined) {
    throw new Error(`${homeFile} holds no Home.xml`);
  }
  const match = /<texture attribute='floorTexture'[^>]* image='[^']*\/data\/([^'/]+)'/.exec(homeXml.toString('utf8'));
  if (match === null) {
    throw new Error(`the Home.xml of ${homeFile} has no floor texture in data/`);
  }
  return decodeURIComponent(match[1]);
}

test('editor loads', async () => {
  await openEditor('/');
  await expect(page.locator('#home-plan')).toBeVisible();
  await expect(page.locator('#home-3D-view')).toBeVisible();
  const webgl = await page.evaluate(() => {
    const canvas = document.getElementById('home-3D-view');
    return canvas instanceof HTMLCanvasElement && canvas.getContext('webgl2') !== null;
  });
  expect(webgl).toBe(true);
});

// The geometry library's classes are plain globals (page-code wave, plan 2): `Path2D` stays the canvas class, ours is `GeomPath2D`, and the `java`, `javax` and `sun` namespaces no longer exist (the last family, the decimal and undo libraries, went in plan 2, Task 4).
test('the geometry classes are globals: Path2D is the canvas class, GeomPath2D is ours; no java, javax or sun global', async () => {
  const names = await page.evaluate(() => {
    const read = (name: string): unknown => Reflect.get(window, name);
    const canvasPath = read('Path2D');
    const ours = read('GeomPath2D');
    return {
      canvasPathWorks: typeof canvasPath === 'function' && Reflect.construct(canvasPath, ['M0 0']) instanceof canvasPath,
      different: canvasPath !== ours,
      oursIsFunction: typeof ours === 'function',
      area: typeof read('Area'),
      curve: typeof read('AreaCurve'),
      internalError: typeof read('GeomInternalError'),
      java: typeof read('java'),
      javax: typeof read('javax'),
      sun: typeof read('sun'),
    };
  });
  expect(names).toEqual({ canvasPathWorks: true, different: true, oursIsFunction: true, area: 'function', curve: 'function', internalError: 'function', java: 'undefined', javax: 'undefined', sun: 'undefined' });
});

// The zip library is its own script (page-code wave, plan 3b, P3b-B): zip.min.js, compiled once, is loaded by the page right after core.min.js and again by the recorder's
// worker; sweethome3d.min.js no longer holds it. A listener cannot see a script that has already run, so the order is read from the document's scripts and the absence from
// the text of sweethome3d.min.js: whatever it defines of the library would run after, and shadow, the global that zip.min.js made.
test('the zip library is a global made by zip.min.js, loaded before sweethome3d.min.js runs, which defines none of it', async () => {
  const found = await page.evaluate(async () => {
    const scripts = Array.from(document.scripts, (script) => script.src.slice(script.src.lastIndexOf('/') + 1)).filter((name) => name !== '');
    const text = async (name: string): Promise<string> => (await fetch(`lib/${name}`)).text();
    const defines = (source: string, name: string): boolean => new RegExp(`(?:function|class|var|let|const)\\s+${name}\\b|[,;{(]${name}=`).test(source);
    const names = ['ZipArchive', 'ZipWriter', 'ZipException'];
    const zip = await text('zip.min.js');
    const application = await text('sweethome3d.min.js');
    return {
      order: scripts.indexOf('core.min.js') < scripts.indexOf('zip.min.js') && scripts.indexOf('zip.min.js') < scripts.indexOf('sweethome3d.min.js'),
      zipDefines: names.filter((name) => defines(zip, name)),
      applicationDefines: names.filter((name) => defines(application, name)),
      globals: names.filter((name) => typeof Reflect.get(window, name) === 'function'),
    };
  });
  expect(found).toEqual({ order: true, zipDefines: ['ZipArchive', 'ZipWriter', 'ZipException'], applicationDefines: [], globals: ['ZipArchive', 'ZipWriter', 'ZipException'] });
});

test('the recorder classes are globals made by recorderworker.min.js, loaded before sweethome3d.min.js runs, which defines none of them', async () => {
  const found = await page.evaluate(async () => {
    const scripts = Array.from(document.scripts, (script) => script.src.slice(script.src.lastIndexOf('/') + 1)).filter((name) => name !== '');
    const text = async (name: string): Promise<string> => (await fetch(`lib/${name}`)).text();
    const defines = (source: string, name: string): boolean => new RegExp(`(?:function|class|var|let|const)\\s+${name}\\b|[,;{(]${name}=`).test(source);
    const names = ['URLContent', 'StorageURLs', 'IndexedDBStore', 'LocalURLContent', 'BlobURLContent', 'LocalStorageURLContent', 'IndexedDBURLContent', 'HomeURLContent', 'SimpleURLContent', 'OperatingSystem', 'ZIPTools', 'CoreTools', 'ColorTools', 'ImageTools', 'HomeZipWriter', 'HomeZipWorker'];
    const worker = await text('recorderworker.min.js');
    const application = await text('sweethome3d.min.js');
    return {
      order: scripts.indexOf('zip.min.js') < scripts.indexOf('recorderworker.min.js') && scripts.indexOf('recorderworker.min.js') < scripts.indexOf('sweethome3d.min.js'),
      workerDefines: names.filter((name) => defines(worker, name)),
      applicationDefines: names.filter((name) => defines(application, name)),
      globals: names.filter((name) => Reflect.get(window, name) !== undefined),
      // the page class is the application's, the save worker's script has none
      recorder: { worker: defines(worker, 'HomeRecorder'), application: defines(application, 'HomeRecorder'), global: typeof Reflect.get(window, 'HomeRecorder') },
      // the logic project's global added by plan 4 (the bundle of the resource bundles), the application's and not the worker's
      bundleTools: { worker: defines(worker, 'ResourceBundleTools'), application: defines(application, 'ResourceBundleTools'), global: typeof Reflect.get(window, 'ResourceBundleTools') },
    };
  });
  const names = ['URLContent', 'StorageURLs', 'IndexedDBStore', 'LocalURLContent', 'BlobURLContent', 'LocalStorageURLContent', 'IndexedDBURLContent', 'HomeURLContent', 'SimpleURLContent', 'OperatingSystem', 'ZIPTools', 'CoreTools', 'ColorTools', 'ImageTools', 'HomeZipWriter', 'HomeZipWorker'];
  expect(found).toEqual({ order: true, workerDefines: names, applicationDefines: [], globals: names, recorder: { worker: false, application: true, global: 'function' }, bundleTools: { worker: false, application: true, global: 'object' } });
});

test('the graphics2d classes are globals made by graphics2d.min.js, which keeps their names; sweethome3d.min.js defines none of them; a Graphics2D on a real canvas follows its transform (P3b-T5)', async () => {
  const found = await page.evaluate(async () => {
    const text = async (name: string): Promise<string> => (await fetch(`lib/${name}`)).text();
    const defines = (source: string, name: string): boolean => new RegExp(`(?:function|class|var|let|const)\\s+${name}\\b|[,;{(]${name}=`).test(source);
    const names = ['Graphics2D', 'FontMetrics', 'Font', 'AbstractAction'];
    const script = await text('graphics2d.min.js');
    const application = await text('sweethome3d.min.js');
    const read = (name: string): unknown => Reflect.get(window, name);
    const canvas = document.createElement('canvas');
    canvas.style.font = '10px Arial';
    document.body.appendChild(canvas);
    const Graphics2DClass: unknown = read('Graphics2D');
    const g: unknown = typeof Graphics2DClass === 'function' ? Reflect.construct(Graphics2DClass, [canvas]) : null;
    const context = canvas.getContext('2d');
    const call = (name: string, ...args: unknown[]): void => { Reflect.apply(Reflect.get(Object(g), name), g, args); };
    call('rotate', Math.PI / 2, 10, 0);
    const matrix = context === null ? [] : [context.getTransform().a, context.getTransform().b, context.getTransform().c, context.getTransform().d, context.getTransform().e, context.getTransform().f].map((v) => Math.round(v * 1e9) / 1e9 + 0);
    const names2 = names.map((name) => { const value = read(name); return typeof value === 'function' ? value.name : ''; });
    return {
      scriptDefines: names.filter((name) => defines(script, name)),
      applicationDefines: names.filter((name) => defines(application, name)),
      globals: names.filter((name) => typeof read(name) === 'function'),
      names: names2,
      matrix,
    };
  });
  const names = ['Graphics2D', 'FontMetrics', 'Font', 'AbstractAction'];
  // rotate(pi/2) about (10, 0) is translate(10, 0), rotate, translate(-10, 0): the point (10, 0) stays, (0, 0) goes to (10, -10)
  expect(found).toEqual({ scriptDefines: names, applicationDefines: [], globals: names, names, matrix: [0, 1, -1, 0, 10, -10] });
});

test('ResourceAction is a global made by the view project in sweethome3d.min.js, which keeps its name and extends AbstractAction; the toolbar\'s actions are its instances with the texts and the icon of the resources (P3b-T6)', async () => {
  const found = await page.evaluate(async () => {
    const application = await (await fetch('lib/sweethome3d.min.js')).text();
    const defined = /(?:function|class|var|let|const)\s+ResourceAction\b|[,;{(]ResourceAction=/.test(application);
    const ResourceActionClass: unknown = Reflect.get(window, 'ResourceAction');
    const AbstractActionClass: unknown = Reflect.get(window, 'AbstractAction');
    const button = document.getElementById('toolbar-button-NEW_HOME');
    const action: unknown = button === null ? null : Reflect.get(button, 'action');
    const call = (name: string, ...args: unknown[]): unknown => Reflect.apply(Reflect.get(Object(action), name), action, args);
    const prototypeOf = (cls: unknown): unknown => (typeof cls === 'function' ? Reflect.get(cls, 'prototype') : null);
    return {
      defined,
      name: typeof ResourceActionClass === 'function' ? ResourceActionClass.name : null,
      extendsAbstractAction: Reflect.getPrototypeOf(Object(prototypeOf(ResourceActionClass))) === prototypeOf(AbstractActionClass),
      isInstance: Reflect.getPrototypeOf(Object(action)) === prototypeOf(ResourceActionClass),
      prefix: call('getValue', 'ResourcePrefix'),
      label: call('getValue', 'Name'),
      description: call('getValue', 'ShortDescription'),
      icon: call('getURL', 'SmallIcon'),
      title: button === null ? null : button.title,
    };
  });
  expect(found).toEqual({
    defined: true,
    name: 'ResourceAction',
    extendsAbstractAction: true,
    isInstance: true,
    prefix: 'NEW_HOME',
    label: 'New',
    description: 'Create a new home',
    icon: new URL('lib/resources/actions/document-new.svg', page.url()).href,
    title: 'Create a new home',
  });
});

// The ui project (page-code wave, plan 6, Task 2): TemplateText, SwingHtml, Dom and Templates are namespaces of sweethome3d.min.js, after the three project and before the page JavaScript that is left. In
// the browser: Dom builds a Swing label from nodes (nothing in it is read as markup), and Templates clones a <template> and localizes it with the page's language (P6-T2).
test('the ui namespaces are globals made by sweethome3d.min.js; Dom builds a Swing label with no markup parsed, and Templates clones and localizes a template (P6-T2)', async () => {
  const found = await page.evaluate(() => {
    const read = (name: string): unknown => Reflect.get(window, name);
    const call = (owner: string, name: string, ...args: unknown[]): unknown => {
      const target = Object(read(owner));
      return Reflect.apply(Reflect.get(target, name), target, args);
    };
    const walk = (node: Node): unknown => (node instanceof Element
      ? [node.tagName.toLowerCase(), Array.from(node.attributes, (attribute) => `${attribute.name}=${attribute.value}`), Array.from(node.childNodes, walk)]
      : node.nodeValue);
    const names = ['TemplateText', 'SwingHtml', 'Dom', 'Templates'];
    const label = document.createElement('div');
    call('Dom', 'swingLabel', label, '<html>A<br>B <b>C</b> <a href="https://example.test/?a=1&amp;b=2" onclick="alert(1)">l</a><script>u</script>'
      + '<img src="lib/resources/actions/document-new.svg" onerror="alert(1)"><img src="data:image/png;base64,AAAA">&lt;i&gt;</html>');
    const template = document.createElement('template');
    const field = document.createElement('input');
    field.setAttribute('placeholder', '@{HomePane.NEW_HOME.ShortDescription}');
    field.setAttribute('data-name', '@{HomePane.NEW_HOME.ShortDescription}');
    const text = document.createElement('p');
    text.append('@{HomePane.NEW_HOME.ShortDescription}!');
    template.content.append(field, text);
    const fragment = call('Templates', 'instantiate', template, application.getUserPreferences());
    return {
      present: names.filter((name) => typeof read(name) === 'object'),
      label: Array.from(label.childNodes, walk),
      fragment: fragment instanceof DocumentFragment ? [fragment.ownerDocument === document, Array.from(fragment.childNodes, walk)] : null,
      template: Array.from(template.content.childNodes, walk),
      plain: [call('SwingHtml', 'toPlainText', '<html>A<br>B <b>C</b></html>'), call('TemplateText', 'substitute', '@{A.b} @{C.d.e}', (resourceClass: string, key: string) => `${key}.${resourceClass}`)],
    };
  });
  expect(found).toEqual({
    present: ['TemplateText', 'SwingHtml', 'Dom', 'Templates'],
    label: ['A', ['br', [], []], 'B ', ['b', [], ['C']], ' ', ['a', ['href=https://example.test/?a=1&b=2', 'target=_blank', 'rel=noopener noreferrer'], ['l']], 'u',
      ['img', ['src=lib/resources/actions/document-new.svg'], []], ['img', [], []], '<i>'],
    fragment: [true, [['input', ['placeholder=Create a new home', 'data-name=@{HomePane.NEW_HOME.ShortDescription}'], []], ['p', [], ['Create a new home!']]]],
    template: [['input', ['placeholder=@{HomePane.NEW_HOME.ShortDescription}', 'data-name=@{HomePane.NEW_HOME.ShortDescription}'], []], ['p', [], ['@{HomePane.NEW_HOME.ShortDescription}!']]],
    plain: [' A B C ', 'b.A d.e.C'],
  });
});

test('TextureManager is a global made by the view project in sweethome3d.min.js, which keeps its name; the browser loads a texture through it, with the transparency of its file, and the error and wait images are 2x2 (P3b-T7)', async () => {
  const found = await page.evaluate(async () => {
    const application = await (await fetch('lib/sweethome3d.min.js')).text();
    const defined = /(?:function|class|var|let|const)\s+TextureManager\b|[,;{(]TextureManager=/.test(application);
    const TextureManagerClass: unknown = Reflect.get(window, 'TextureManager');
    const URLContentClass: unknown = Reflect.get(window, 'URLContent');
    const manager: unknown = typeof TextureManagerClass === 'function' ? Reflect.apply(Reflect.get(TextureManagerClass, 'getInstance'), TextureManagerClass, []) : null;
    const call = (name: string, ...args: unknown[]): unknown => Reflect.apply(Reflect.get(Object(manager), name), manager, args);
    const sizeOf = (image: unknown): number[] => (image instanceof HTMLImageElement ? [image.width, image.height] : []);
    const url = new URL('lib/resources/wallOrientation.png', document.baseURI).href;
    const events: string[] = [];
    const content = typeof URLContentClass === 'function' ? Reflect.construct(URLContentClass, [url]) : null;
    const loaded = await new Promise<unknown>((resolve) => {
      call('loadTexture', content, {
        progression: (part: unknown, info: unknown, percentage: unknown) => { events.push(`${String(part)} ${String(percentage)}`); },
        textureUpdated: resolve,
        textureError: (error: unknown) => { resolve(String(error)); },
      });
    });
    const error = call('getErrorImage');
    const wait = call('getWaitImage');
    return {
      defined,
      name: typeof TextureManagerClass === 'function' ? TextureManagerClass.name : null,
      same: manager !== null && manager === Reflect.apply(Reflect.get(Object(TextureManagerClass), 'getInstance'), TextureManagerClass, []),
      events,
      loaded: loaded instanceof HTMLImageElement ? { size: sizeOf(loaded), url: Reflect.get(loaded, 'url') === url, crossOrigin: loaded.crossOrigin, transparent: call('isTextureTransparent', loaded) } : loaded,
      cached: await new Promise<unknown>((resolve) => { call('loadTexture', content, { textureUpdated: (image: unknown) => { resolve(image === loaded); } }); }),
      errorAndWait: [sizeOf(error), sizeOf(wait), error === call('getErrorImage'), error === wait, error instanceof HTMLImageElement && error.src.startsWith('data:image/png;base64,')],
    };
  });
  expect(found).toEqual({
    defined: true,
    name: 'TextureManager',
    same: true,
    events: ['Reading texture 0', 'Reading texture 1'],
    loaded: { size: [30, 63], url: true, crossOrigin: 'anonymous', transparent: true },
    cached: true,
    errorAndWait: [[2, 2], [2, 2], true, false, true],
  });
});

// The exception bridges are plain Error classes, built by `errorClass` in the compiled bridges that core.min.js starts with (page-code wave, plan 3, P3-T2):
// the `*Error` names are globals of the page and the Java-style names are gone.
test('the exception bridges are *Error globals made by errorClass; the *Exception names and javaException are gone', async () => {
  const stems = ['IllegalArgument', 'IllegalState', 'UnsupportedOperation', 'NoSuchElement', 'IndexOutOfBounds', 'Arithmetic', 'NumberFormat', 'EmptyStack', 'ConcurrentModification', 'ClassCast', 'Parse'];
  const found = await page.evaluate((names: string[]) => {
    const read = (name: string): unknown => Reflect.get(window, name);
    const errorClass = read('errorClass');
    return {
      errorClass: typeof errorClass,
      present: names.filter((n) => typeof read(`${n}Error`) === 'function'),
      absent: names.filter((n) => read(`${n}Exception`) !== undefined),
      javaException: typeof read('javaException'),
      leaked: ['RUNTIME_EXCEPTION', 'Bridge', '__spreadArray'].filter((n) => read(n) !== undefined),
    };
  }, stems);
  expect(found).toEqual({ errorClass: 'function', present: stems, absent: [], javaException: 'undefined', leaked: [] });
});

// The text and runtime bridges are plain globals made by the compiled bridges that core.min.js starts with (page-code wave, plan 3, P3-T3): the Java-style names they
// had in core.js are gone, and what a bridge keeps private is not a global.
test('the text and runtime bridges are plain globals; System, JavaString, Enum, characterDigit, Locale, UUID, KeyStroke and Boolean.unbox are gone', async () => {
  const found = await page.evaluate(() => {
    const read = (name: string): unknown => Reflect.get(window, name);
    const names = ['Objects', 'Arrays', 'Collections', 'Enums', 'Strings', 'Chars', 'Booleans', 'StringBuilder', 'StringWriter', 'Locales', 'Uuids', 'KeyStrokes'];
    return {
      present: names.filter((name) => typeof read(name) === 'object' || typeof read(name) === 'function'),
      absent: ['System', 'JavaString', 'Enum', 'characterDigit', 'Locale', 'UUID', 'KeyStroke'].filter((name) => read(name) !== undefined),
      booleanUnbox: typeof Reflect.get(Boolean, 'unbox'),
      moved: [typeof Reflect.get(Object(read('Arrays')), 'arraycopy'), typeof Reflect.get(Object(read('Objects')), 'identityHashCode'),
        typeof Reflect.get(Object(read('Chars')), 'digit'), typeof Reflect.get(Object(read('Chars')), 'isDecimal'), typeof Reflect.get(Object(read('Booleans')), 'unbox')],
      leaked: ['KEY_CODE_TEXTS', 'identityHashes', 'lastIdentityHash', 'equalArrays', 'decimal'].filter((name) => read(name) !== undefined),
      privateMembers: ['Arrays:equalArrays', 'Objects:identityHashes', 'KeyStrokes:KEY_CODE_TEXTS', 'Chars:decimal'].filter((entry) => entry.split(':')[1] in Object(read(entry.split(':')[0]))),
      uuid: /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(String(Reflect.apply(Reflect.get(Object(read('Uuids')), 'randomUUID'), undefined, []))),
    };
  });
  expect(found).toEqual({ present: ['Objects', 'Arrays', 'Collections', 'Enums', 'Strings', 'Chars', 'Booleans', 'StringBuilder', 'StringWriter', 'Locales', 'Uuids', 'KeyStrokes'],
    absent: [], booleanUnbox: 'undefined', moved: ['function', 'function', 'function', 'function', 'function'], leaked: [], privateMembers: [], uuid: true });
});

// The number bridges are plain globals (page-code wave, plan 3, P3-T4): Floats, Doubles, Ints, Longs, Currency, Rounding and Angles come from the compiled bridges that
// core.min.js starts with, FloatPaths from sweethome3d.min.js; Float, Double, Integer, Long, parseJavaInteger, Path2DFloat and the Math additions are gone.
test('the number bridges are plain globals; Float, Double, Integer, Long, parseJavaInteger, Path2DFloat and the patches of Math are gone', async () => {
  const found = await page.evaluate(() => {
    const read = (name: string): unknown => Reflect.get(window, name);
    const names = ['Floats', 'Doubles', 'Ints', 'Longs', 'Currency', 'Rounding', 'Angles', 'FloatPaths'];
    const member = (holder: string, name: string): unknown => Reflect.get(Object(read(holder)), name);
    return {
      present: names.filter((name) => typeof read(name) === 'object'),
      absent: ['Float', 'Double', 'Integer', 'Long', 'parseJavaInteger', 'Path2DFloat'].filter((name) => read(name) !== undefined),
      mathPatches: ['signum', 'toDegrees', 'toRadians', 'roundToInt', 'roundToLong', 'roundToLongAsInt'].filter((name) => Reflect.get(Math, name) !== undefined),
      mathSign: typeof Reflect.get(Math, 'sign'),
      leaked: ['exact', 'exactArithmetic', 'exactDecimal', 'fastDecimal', 'exponentialDigits', 'zeros', 'cachedArithmetic', 'fractionDigits', 'parse', 'ELLIPSE_CONTROL_POINTS', 'CONTROL', 'PCV', 'NCV']
        .filter((name) => read(name) !== undefined),
      privateMembers: ['Floats:exact', 'Floats:fastDecimal', 'Floats:cachedArithmetic', 'Currency:fractionDigits', 'Longs:parse', 'FloatPaths:ELLIPSE_CONTROL_POINTS']
        .filter((entry) => entry.split(':')[1] in Object(read(entry.split(':')[0]))),
      text: [member('Floats', 'toString'), member('Ints', 'parseInt'), member('Rounding', 'roundToInt'), member('Angles', 'toRadians')]
        .map((fn) => typeof fn),
      floatText: String(Reflect.apply(Reflect.get(Object(read('Floats')), 'toString'), undefined, [0.1])),
    };
  });
  expect(found).toEqual({ present: ['Floats', 'Doubles', 'Ints', 'Longs', 'Currency', 'Rounding', 'Angles', 'FloatPaths'], absent: [], mathPatches: [], mathSign: 'function',
    leaked: [], privateMembers: [], text: ['function', 'function', 'function', 'function'], floatText: '0.1' });
});

// The map, event, time and collation bridges are plain globals (page-code wave, plan 3, P3-T5): HashMapKeys, HashMapKeySet, EventObject, PropertyChangeEvent, PropertyChangeListenerProxy,
// PropertyChangeSupport and TimeZone are classes and Collator a namespace of the compiled bridges that core.min.js starts with; JavaHashMapKeys, JavaKeySet and JavaKeyIterator are gone.
test('the map, event, time and collation bridges are plain globals; JavaHashMapKeys, JavaKeySet and JavaKeyIterator are gone', async () => {
  const found = await page.evaluate(() => {
    const read = (name: string): unknown => Reflect.get(window, name);
    const names = ['HashMapKeys', 'HashMapKeySet', 'EventObject', 'PropertyChangeEvent', 'PropertyChangeListenerProxy', 'PropertyChangeSupport', 'TimeZone'];
    const member = (holder: string, name: string): unknown => Reflect.get(Object(read(holder)), name);
    return {
      present: names.filter((name) => typeof read(name) === 'function'),
      collator: typeof read('Collator'),
      absent: ['JavaHashMapKeys', 'JavaKeySet', 'JavaKeyIterator'].filter((name) => read(name) !== undefined),
      leaked: ['HashMapKeyIterator', 'JAVA_IDS', 'javaIds', 'getZoneFormat', 'parseCustomTimeZone', 'getUTCTime', 'intlCollators', 'compareAt', 'StringCollationKey', 'SENSITIVITIES', 'extract']
        .filter((name) => read(name) !== undefined),
      privateMembers: ['Collator:intlCollators', 'Collator:compareAt', 'Collator:StringCollationKey']
        .filter((entry) => entry.split(':')[1] in Object(read(entry.split(':')[0]))),
      members: [member('HashMapKeySet', 'of'), member('HashMapKeys', 'orderOf'), member('TimeZone', 'getTimeZone'), member('Collator', 'getInstance')].map((fn) => typeof fn),
    };
  });
  expect(found).toEqual({ present: ['HashMapKeys', 'HashMapKeySet', 'EventObject', 'PropertyChangeEvent', 'PropertyChangeListenerProxy', 'PropertyChangeSupport', 'TimeZone'], collator: 'object',
    absent: [], leaked: [], privateMembers: [], members: ['function', 'function', 'function', 'function'] });
});

// The formats are the last bridges (page-code wave, plan 3, P3-T6): Format, ParsePosition, NumberFormat, DecimalFormat, IntegerFormat and CurrencyFormat are classes of the compiled bridges, and
// the two helpers of NumberFormat are protected statics of it, never globals (P3-T1-3).
test('the formats are plain globals and the helpers of NumberFormat are not', async () => {
  const found = await page.evaluate(() => {
    const read = (name: string): unknown => Reflect.get(window, name);
    const names = ['Format', 'ParsePosition', 'NumberFormat', 'DecimalFormat', 'IntegerFormat', 'CurrencyFormat'];
    return {
      present: names.filter((name) => typeof read(name) === 'function'),
      absent: ['toLocaleStringUniversal', 'formatDigits', 'parseLocalizedNumber'].filter((name) => read(name) !== undefined),
      members: ['toLocaleStringUniversal', 'formatDigits', 'parseLocalizedNumber'].map((name) => typeof Reflect.get(Object(read('NumberFormat')), name)),
      rounded: new (read('DecimalFormat') as new (pattern: string) => { format(n: number): string })('0.##').format(51.235),
    };
  });
  expect(found).toEqual({ present: ['Format', 'ParsePosition', 'NumberFormat', 'DecimalFormat', 'IntegerFormat', 'CurrencyFormat'], absent: [], members: ['undefined', 'function', 'function'], rounded: '51.23' });
});

// LengthUnit is page code in strict TypeScript (page-code wave, plan 3, P3-T7): its seven units are constants of one class, and the format, parser and unit classes it
// nests are not globals.
test('LengthUnit holds the seven units and none of its nested classes is a global', async () => {
  const found = await page.evaluate(() => {
    const read = (name: string): unknown => Reflect.get(window, name);
    const units = Object(read('LengthUnit'));
    const unit = (name: string): unknown => Reflect.get(units, name);
    return {
      type: typeof units,
      units: ['MILLIMETER', 'CENTIMETER', 'METER', 'INCH', 'INCH_FRACTION', 'INCH_DECIMALS', 'FOOT_DECIMALS'].map((name) => String(Reflect.apply(Reflect.get(Object(unit(name)), 'name'), unit(name), []))),
      leaked: ['MeterFamilyFormat', 'SquareMeterAreaFormatWithUnit', 'InchFractionFormat', 'SquareFootAreaFormatWithUnit', 'InchDecimalsFormat', 'FootDecimalsFormat', 'MeterFamilyUnit', 'InchFamilyUnit',
        'InchFractionUnit', 'InchDecimalsUnit', 'FootDecimalsUnit', 'LengthFormat'].filter((name) => read(name) !== undefined || name in units),
    };
  });
  expect(found).toEqual({ type: 'function', units: ['MILLIMETER', 'CENTIMETER', 'METER', 'INCH', 'INCH_FRACTION', 'INCH_DECIMALS', 'FOOT_DECIMALS'], leaked: [] });
});

// Java's PlanComponent answers int screen pixels (PlanComponent.java:5843-5856: the int length in pixels, (int)Math.round(length / getPixelLength()) at
// :5836-5838, plus insets.left at :5818-5822, moved by the component's int location on screen, SwingUtilities.convertPointToScreen): the plan controller's
// panning state subtracts two of them as ints (PlanController.java:10210). The page's view rounds the canvas offset, its insets and its scroll to a whole pixel
// (ruling V4-T5-F5), so that with a fractional offset two screen abscissas differ by Java's pixels exactly.
test('the plan view answers int screen pixels, as Java\'s PlanComponent', async () => {
  const rows = await page.evaluate(() => {
    const plan = application.getHomeController(application.getHomes()[0]).getPlanController().getView();
    const bounds = plan.getPlanBounds();
    const insets = plan.getInsets();
    const pixelLength = plan.getPixelLength();
    const results: { got: number[]; want: number[]; scroll: number[] | null; scrolled: number[] }[] = [];
    // three fractional canvas offsets with the plan's own scroll, then the first two with a fractional scroll (a browser gives one under zoom)
    for (const [left, top, scroll] of [[200 + 1 / 3, 8.5, null], [77.7, 250 + 2 / 3, null], [0.1, 123.456789, null], [200 + 1 / 3, 8.5, [12.4, 30.75]],
      [77.7, 250 + 2 / 3, [0.5, 7 + 1 / 3]]] as [number, number, number[] | null][]) {
      // the plan view itself, but for a canvas whose offset on screen is fractional, and a scroll pane whose scroll is
      const view: UpstreamPlanComponent = Object.create(plan, scroll === null ? { canvas: { value: { getBoundingClientRect: () => ({ left, top }) } } }
        : { canvas: { value: { getBoundingClientRect: () => ({ left, top }) } }, scrollPane: { value: { scrollLeft: scroll[0], scrollTop: scroll[1] } } });
      const scrollLeft = view.isScrolled() ? view.scrollPane.scrollLeft : 0;
      const scrollTop = view.isScrolled() ? view.scrollPane.scrollTop : 0;
      for (let i = 0; i < 400; i++) {
        const model = -300 + i * 7.3;
        results.push({
          got: [view.convertXModelToScreen(model), view.convertYModelToScreen(model)],
          want: [Math.round(left + insets.left - scrollLeft) + Math.round((model - bounds.getMinX() + PlanComponent.MARGIN) / pixelLength),
            Math.round(top + insets.top - scrollTop) + Math.round((model - bounds.getMinY() + PlanComponent.MARGIN) / pixelLength)],
          scroll,
          scrolled: [scrollLeft, scrollTop],
        });
      }
    }
    return results;
  });
  for (const { got, want, scroll, scrolled } of rows) {
    expect(got).toEqual(want);
    expect(got.every((n) => Number.isInteger(n))).toBe(true);
    if (scroll !== null) {
      // the fractional scroll is the one the view reads
      expect(scrolled).toEqual(scroll);
    }
  }
  expect(rows.some(({ scrolled }) => !Number.isInteger(scrolled[0]) || !Number.isInteger(scrolled[1]))).toBe(true);
  // the difference of two screen abscissas is the difference of their pixels, as Java's int subtraction
  for (let i = 1; i < rows.length; i++) {
    expect(rows[i].got[0] - rows[i - 1].got[0]).toBe(rows[i].want[0] - rows[i - 1].want[0]);
  }
});

// Java's PlanComponent.getPixelLength is a float, 1 / getScale() / resolutionScale (PlanComponent.java:5862-5864), which the plan controller's magnetism and its
// snapping margins read. The page's is the double 1 / getScale() (page code: docs/REFACTOR.md, item 74, Steps 2 and 3): this test pins the divergence, so that fixing it
// (a Math.fround of the quotient) shows here and the expectation for the scales whose quotient is not a float flips.
test('the plan view\'s pixel length is the double 1 / scale where Java\'s is a float (item 74)', async () => {
  const rows = await page.evaluate(() => {
    const plan = application.getHomeController(application.getHomes()[0]).getPlanController().getView();
    const initial = plan.getScale();
    const results: { scale: number; length: number }[] = [];
    for (const wanted of [0.5, 1, 3, 0.7, 1.3]) {
      plan.setScale(wanted);
      results.push({ scale: plan.getScale(), length: plan.getPixelLength() });
    }
    plan.setScale(initial);
    return results;
  });
  for (const { scale, length } of rows) {
    expect(length).toBe(1 / scale);
  }
  // exact quotients are floats on both sides; the others are not floats in the page, and Java's are
  expect(rows.map(({ scale, length }) => length === Math.fround(1 / scale))).toEqual([true, true, false, false, false]);
});

test('draw walls and a room', async () => {
  const plan = await page.locator('#home-plan').boundingBox();
  if (plan === null) {
    throw new Error('#home-plan has no box');
  }
  // A 150 px square (300 cm at the default scale), well inside the plan
  const left = plan.x + 150;
  const top = plan.y + 80;
  const side = 150;
  await page.locator('#toolbar-button-CREATE_WALLS').click();
  await expect(page.locator('#toolbar-button-CREATE_WALLS')).toHaveClass(/selected/);
  for (const [x, y] of [[left, top], [left + side, top], [left + side, top + side], [left, top + side]]) {
    await page.mouse.click(x, y);
  }
  await page.mouse.dblclick(left, top);
  await expect.poll(() => page.evaluate(() => application.getHomes()[0].getWalls().length)).toBe(4);
  // Closed: every wall is joined at both ends
  expect(await page.evaluate(() => application.getHomes()[0].getWalls()
    .every((wall) => wall.getWallAtStart() !== null && wall.getWallAtEnd() !== null))).toBe(true);

  await page.locator('#toolbar-button-CREATE_ROOMS').click();
  await expect(page.locator('#toolbar-button-CREATE_ROOMS')).toHaveClass(/selected/);
  await page.mouse.dblclick(left + side / 2, top + side / 2);
  await expect.poll(() => page.evaluate(() => application.getHomes()[0].getRooms().length)).toBe(1);
  expect(await page.evaluate(() => application.getHomes()[0].getRooms()[0].getArea())).toBeGreaterThan(0);
});

test('furniture and texture', async () => {
  await page.locator('#toolbar-button-SELECT').click();
  await expect(page.locator('#toolbar-button-SELECT')).toHaveClass(/selected/);

  // Drag the first catalogue item into the room (a quarter of the way in from its top-left corner)
  const roomBox = await page.evaluate(() => {
    const points = application.getHomes()[0].getRooms()[0].getPoints();
    const xs = points.map((point) => point[0]);
    const ys = points.map((point) => point[1]);
    return { minX: Math.min(...xs), minY: Math.min(...ys), maxX: Math.max(...xs), maxY: Math.max(...ys) };
  });
  const dropPoint = await planPointOnScreen(
    roomBox.minX + (roomBox.maxX - roomBox.minX) / 4, roomBox.minY + (roomBox.maxY - roomBox.minY) / 4);
  const firstItem = await page.locator('#furniture-catalog-list .furniture').first().boundingBox();
  if (firstItem === null) {
    throw new Error('the first catalogue item has no box');
  }
  await page.mouse.move(firstItem.x + firstItem.width / 2, firstItem.y + firstItem.height / 2);
  await page.mouse.down();
  await page.mouse.move(dropPoint.x, dropPoint.y, { steps: 10 });
  await page.mouse.up();
  await expect.poll(() => page.evaluate(() => application.getHomes()[0].getFurniture().length)).toBe(1);
  const piece = await page.evaluate(() => {
    const p = application.getHomes()[0].getFurniture()[0];
    return { x: p.getX(), y: p.getY(), width: p.getWidth() };
  });
  expect(piece.width, 'the first catalogue item must not already be 60 cm wide').not.toBe(60);

  // Width 600 mm through the modify dialog (double-click on the piece); the length unit is cm, so the field takes 60
  const pieceOnScreen = await planPointOnScreen(piece.x, piece.y);
  await page.mouse.dblclick(pieceOnScreen.x, pieceOnScreen.y);
  const furnitureDialog = openDialog();
  await expect(furnitureDialog.locator('.home-furniture-dialog')).toBeVisible();
  const widthInput = furnitureDialog.locator('[data-name="width-input"] input');
  await expect.poll(async () => Number(await widthInput.inputValue())).toBeCloseTo(piece.width, 1);
  await widthInput.fill('60');
  await furnitureDialog.locator('.dialog-ok-button').click();
  await expect.poll(() => page.evaluate(() => application.getHomes()[0].getFurniture()[0].getWidth())).toBe(60);
  await expectNoDialog();

  // Import fixtures/texture.png as the room's floor texture through the room dialog (double-click on the room, away from
  // the piece), its texture chooser and the texture import wizard
  const roomPoint = await planPointOnScreen(
    roomBox.minX + (roomBox.maxX - roomBox.minX) * 0.8, roomBox.minY + (roomBox.maxY - roomBox.minY) * 0.8);
  await page.mouse.dblclick(roomPoint.x, roomPoint.y);
  const roomDialog = openDialog();
  await expect(roomDialog.locator('[data-name="floor-texture-component"]')).toBeVisible();
  await roomDialog.locator('[name="floor-color-and-texture-choice"][value="TEXTURED"]').check();
  await roomDialog.locator('[data-name="floor-texture-component"] .texture-button').click();
  const textureDialog = openDialog('.texture-chooser-dialog');
  await textureDialog.locator('.imported-textures-panel [import]').click();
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
  await expect(textureDialog.locator('.texture-catalog-list .selected')).toHaveCount(1);
  await textureDialog.locator('.dialog-ok-button').click();
  await expect(textureDialog).toHaveCount(0);
  await roomDialog.locator('.dialog-ok-button').click();
  await expect.poll(() => page.evaluate(() => {
    const texture = application.getHomes()[0].getRooms()[0].getFloorTexture();
    return texture === null ? null : texture.getName();
  })).toBe('texture');
  await expectNoDialog();
});

test('save, reload, open', async () => {
  expectPrompt(HOME_NAME);
  await page.locator('#toolbar-button-SAVE_AS').click();
  await expect.poll(listHomes).toEqual([HOME_NAME]);
  await expect.poll(() => page.evaluate(() => {
    const home = application.getHomes()[0];
    return { name: home.getName(), modified: home.isModified() };
  })).toEqual({ name: HOME_NAME, modified: false });
  await expectNoDialog();

  // data/ holds the home and the imported texture, which the saved home references
  const homeFile = path.join(DATA_DIR, `${HOME_NAME}.sh3x`);
  expect(fs.existsSync(homeFile)).toBe(true);
  const textureFile = savedFloorTextureFile(homeFile);
  expect(fs.readFileSync(path.join(DATA_DIR, textureFile)).equals(fs.readFileSync(TEXTURE_FIXTURE))).toBe(true);

  // Reload: a new, empty home; then Open the saved one from the list
  await page.reload();
  await expect.poll(() => page.evaluate(() => application.getHomes().length)).toBe(1);
  await expect(page.locator('#toolbar-button-OPEN')).toBeEnabled();
  expect(await page.evaluate(() => application.getHomes()[0].getWalls().length)).toBe(0);
  texturesLoaded.length = 0;
  await page.locator('#toolbar-button-OPEN').click();
  const openHomeDialog = openDialog('.open-dialog');
  await expect(openHomeDialog.locator('.home-list .item')).toHaveText([HOME_NAME]);
  await openHomeDialog.locator('.home-list .item', { hasText: HOME_NAME }).click();
  await openHomeDialog.locator('.dialog-ok-button').click();
  await expect.poll(() => page.evaluate(() => application.getHomes()[0].getName())).toBe(HOME_NAME);
  expect(await page.evaluate(() => {
    const home = application.getHomes()[0];
    const texture = home.getRooms().length === 1 ? home.getRooms()[0].getFloorTexture() : null;
    return {
      homes: application.getHomes().length,
      walls: home.getWalls().length,
      rooms: home.getRooms().length,
      widths: home.getFurniture().map((piece) => piece.getWidth()),
      textureUrl: texture === null ? null : texture.getImage().getURL(),
    };
  })).toEqual({
    homes: 1,
    walls: 4,
    rooms: 1,
    widths: [60],
    textureUrl: new URL(`/data/${encodeURIComponent(textureFile)}`, page.url()).href,
  });
  // The floor texture image loads (the 3D view fetches it) and decodes as the 64×64 fixture
  await expect.poll(() => texturesLoaded.map((load) => `${new URL(load.url).pathname} ${load.status}`))
    .toContain(`/data/${encodeURIComponent(textureFile)} 200`);
  expect(texturesLoaded.filter((load) => load.status !== 200)).toEqual([]);
  const imageSize = await page.evaluate(async () => {
    const texture = application.getHomes()[0].getRooms()[0].getFloorTexture();
    if (texture === null) {
      return null;
    }
    const image = new Image();
    image.src = texture.getImage().getURL();
    await image.decode();
    return [image.naturalWidth, image.naturalHeight];
  });
  expect(imageSize).toEqual([64, 64]);
  await expectNoDialog();
});

test('save as, list, delete', async () => {
  expectPrompt(SECOND_HOME_NAME);
  await page.locator('#toolbar-button-SAVE_AS').click();
  await expect.poll(listHomes).toEqual([SECOND_HOME_NAME, HOME_NAME].sort());
  await expect.poll(() => page.evaluate(() => application.getHomes()[0].getName())).toBe(SECOND_HOME_NAME);
  await expectNoDialog();

  // The Open dialog lists both; open the first one again (the dialog refuses to delete the home being edited)
  await page.locator('#toolbar-button-OPEN').click();
  const openHomeDialog = openDialog('.open-dialog');
  const items = openHomeDialog.locator('.home-list .item');
  await expect(items).toHaveCount(2);
  expect((await items.allInnerTexts()).sort()).toEqual([SECOND_HOME_NAME, HOME_NAME].sort());
  await items.filter({ hasText: HOME_NAME }).click();
  await openHomeDialog.locator('.dialog-ok-button').click();
  await expect.poll(() => page.evaluate(() => application.getHomes()[0].getName())).toBe(HOME_NAME);
  await expectNoDialog();

  // Delete "Casa Ñu 2" from the Open dialog, confirming in the editor's own dialog
  await page.locator('#toolbar-button-OPEN').click();
  await expect(items).toHaveCount(2);
  await items.filter({ hasText: SECOND_HOME_NAME }).click();
  const deleteButton = openHomeDialog.locator('.dialog-buttons button', { hasText: 'Delete' });
  await expect(deleteButton).toBeEnabled();
  await deleteButton.click();
  const confirmDialog = page.locator('.dialog-container.visible:not(.closing):not(.open-dialog)');
  await expect(confirmDialog.locator('.dialog-body')).toContainText(`"${SECOND_HOME_NAME}"`);
  await confirmDialog.locator('.dialog-ok-button').click();
  await expect(items).toHaveText([HOME_NAME]);
  await expect.poll(listHomes).toEqual([HOME_NAME]);
  expect(fs.existsSync(path.join(DATA_DIR, `${SECOND_HOME_NAME}.sh3x`))).toBe(false);
  await openHomeDialog.locator('.dialog-cancel-button').click();
  await expectNoDialog();
  expect(await page.evaluate(() => application.getHomes()[0].getName())).toBe(HOME_NAME);
});

test('export', async () => {
  // The harness page saves to the server (DirectRecordingHomeController): it has no download or export action (HomePane's
  // EXPORT_TO_* are no-ops in the JS version). The downloadLink path of SweetHome3DJSApplication.js belongs to upstream's
  // local-file mode (LocalFileHomeController), used when the configuration names no server URL. dev/main.js picks that mode
  // from the "mode" of the page's JSON configuration: this test serves the same page (with the router's headers) with
  // "local-file" there, opens the home saved above from a file with its Open button, and exports it with Save as.
  await page.route('/local-file-mode.html', async (route) => {
    const response = await route.fetch({ url: new URL('/', route.request().url()).href });
    const configuration = /(<script type="application\/json" id="editor-config">\s*)\{[^}]*\}/;
    const body = await response.text();
    expect(body.match(configuration)).not.toBeNull();
    await route.fulfill({ response, body: body.replace(configuration, '$1{"mode": "local-file"}') });
  });
  await openEditor('/local-file-mode.html');

  const [fileChooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.locator('#toolbar-button-OPEN').click(),
  ]);
  await fileChooser.setFiles(path.join(DATA_DIR, `${HOME_NAME}.sh3x`));
  await expect.poll(() => page.evaluate(() => {
    const home = application.getHomes()[0];
    return [home.getWalls().length, home.getRooms().length, home.getFurniture().length];
  })).toEqual([4, 1, 1]);
  await expectNoDialog();

  expectPrompt(HOME_NAME);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('#toolbar-button-SAVE_AS').click(),
  ]);
  expect(download.suggestedFilename()).toBe(`${HOME_NAME}.sh3x`);
  const exported = fs.readFileSync(await download.path());
  expect(exported.subarray(0, 2).toString('latin1')).toBe('PK');
  const entries = zipEntries(exported);
  const homeXml = entries.get('Home.xml');
  expect(homeXml, 'Home.xml in the exported zip').toBeDefined();
  const xml = homeXml === undefined ? '' : homeXml.toString('utf8');
  // Local-file mode names the home after the file, extension included
  expect(xml).toContain(`<home version='7400' name='${HOME_NAME}.sh3x'`);
  expect(xml.match(/<wall /g)).toHaveLength(4);
  expect(xml.match(/<room /g)).toHaveLength(1);
  // a float written as Java's Float.toString writes it (docs/FORK.md, defect 251)
  expect(xml).toMatch(/<pieceOfFurniture [^>]* width='60.0' /);
  // includeAllContent: the floor texture travels inside the file
  const fixture = fs.readFileSync(TEXTURE_FIXTURE);
  expect([...entries.values()].some((data) => data.equals(fixture)), 'the texture inside the exported zip').toBe(true);
  await expectNoDialog();
  exportedHome = exported;
});

// Defect 628: the page sent the worker the class name of each embedded content (`constructor.name`) and the worker dispatched on it, so a minified
// constructor name made a HomeURLContent a plain URLContent and wrote the whole home file under the content's name as a directory (the page now sends plain
// data records, `HomeZipWriter.recordOf`, whose kind says the class). This writes,
// through the worker, a home holding a piece of furniture whose model is a HomeURLContent (the model directory of the file exported above) and whose icon
// is a BlobURLContent (an imported image), and reads the zip back.
test('a home holding a HomeURLContent and a BlobURLContent is saved through the worker with its contents as files, which Home.xml names', async () => {
  const sourceEntries = zipEntries(exportedHome);
  const fixture = fs.readFileSync(TEXTURE_FIXTURE);
  const modelFiles = [...sourceEntries.keys()].filter((name) => name.includes('/'));
  expect(modelFiles.length, 'the files of the model directory of the exported file').toBeGreaterThanOrEqual(1);
  const { written, sent } = await page.evaluate(async ({ bytes, folder, image }) => {
    const read = (name: string): unknown => Reflect.get(window, name);
    const construct = (name: string, ...args: unknown[]): unknown => Reflect.construct(read(name) as new (...a: unknown[]) => unknown, args);
    const zipUrl = URL.createObjectURL(new Blob([new Uint8Array(bytes)]));
    const model = construct('HomeURLContent', `jar:${zipUrl}!/${folder}`);
    const icon = construct('BlobURLContent', new Blob([new Uint8Array(image)], { type: 'image/png' }));
    const home = construct('Home') as Record<string, (...a: unknown[]) => unknown>;
    const catalogPiece = construct('CatalogPieceOfFurniture', 'piece', icon, model, 10, 10, 10, 0, false, null, null, [[1, 0, 0], [0, 1, 0], [0, 0, 1]], 0, null, null, 0, 0, 1, false);
    home.addPieceOfFurniture(construct('HomePieceOfFurniture', catalogPiece));
    const recorder = construct('HomeRecorder', { writeHomeWithWorker: true, includeAllContent: true }) as Record<string, (...a: unknown[]) => unknown>;
    const blob = await new Promise<Blob>((resolve, reject) => {
      recorder.writeHome(home, 'worker-home', {
        homeSaved: (_home: unknown, data: Blob) => resolve(data),
        homeError: (status: unknown, error: unknown) => reject(new Error(`${String(status)} ${String(error)}`)),
      });
    });
    URL.revokeObjectURL(zipUrl);
    // the classes of these contents, which the worker is told apart by their kind (HomeZipWriter.recordOf), the BlobURLContent case included
    const sent = [model, icon].map((content) => (Object.getPrototypeOf(content) as { constructor: { name: string } }).constructor.name);
    return { written: Array.from(new Uint8Array(await blob.arrayBuffer())), sent };
  }, { bytes: [...exportedHome], folder: modelFiles[0], image: [...fixture] });
  expect(sent).toEqual(['HomeURLContent', 'BlobURLContent']);
  const entries = zipEntries(Buffer.from(written));
  const names = [...entries.keys()];
  const xml = (entries.get('Home.xml') ?? Buffer.alloc(0)).toString('utf8');
  const icon = xml.match(/ icon='([^']+)'/);
  const model = xml.match(/ model='([^']+)'/);
  expect(icon, `an icon in ${xml}`).not.toBeNull();
  expect(model, `a model in ${xml}`).not.toBeNull();
  // the BlobURLContent: an entry named by the icon, holding the image
  const iconData = entries.get(icon === null ? '' : icon[1]);
  expect(iconData === undefined ? undefined : iconData.equals(fixture), `the icon entry of ${names.join(', ')}`).toBe(true);
  // the HomeURLContent: the model's file under the entry name Home.xml gives it, as it was in the file it came from (a plain URLContent wrote
  // every entry of that file under the content's name as a directory, and the name Home.xml gives did not exist)
  const reference = model === null ? '' : model[1];
  const modelData = entries.get(reference);
  const sourceData = sourceEntries.get(modelFiles[0]);
  expect(modelData === undefined ? undefined : modelData.equals(sourceData === undefined ? Buffer.alloc(0) : sourceData), `the model entry ${reference} of ${names.join(', ')}`).toBe(true);
  expect(names.filter((name) => name.endsWith('/') || name === 'Home.xml' || name === reference || name === (icon === null ? '' : icon[1])), names.join(', ')).toHaveLength(3);
});
