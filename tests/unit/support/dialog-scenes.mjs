// What the dialogs of the view factory do, one by one (page-code wave, plan 7, step 5): each is made by its real controller on items of a home, then every control it has is used and every
// property of its controller changed, and what that changes in the dialog and in the controller is said. `node dialog-scenes.mjs <the base's JSViewFactory.js>` writes the base's lines, the
// fixture tests/unit/fixtures/page/dialogs/base-output.txt.gz, and `node dialog-scenes.mjs classes` the classes'; `diff -U0` of the two is corrections.diff, each difference reviewed
// (docs/FORK.md, from defect 875 on). DialogsBase.test.mjs checks that the classes give the base's lines with those differences and no other.
import fs from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { contentManager } from './controller-doubles.mjs';
import { dialogPage, formLines } from './dialog-page.mjs';
import { editorPreferences } from './home-pane-page.mjs';
import { callLines } from './plan-page.mjs';
import { furnish } from './plan-scenes.mjs';

const say = (value, page, depth = 0) => {
  if (value === null || value === undefined || typeof value === 'boolean') return String(value);
  if (typeof value === 'number') return String(Math.round(value * 1e4) / 1e4 + 0);
  if (typeof value === 'string') return JSON.stringify(value);
  if (Array.isArray(value)) return depth > 2 ? '[…]' : `[${value.map((one) => say(one, page, depth + 1)).join(', ')}]`;
  if (typeof value.getURL === 'function') return `<${value.getURL().replace(/^.*\//, '')}>`;
  if (typeof value.getName === 'function') return `${value.constructor.name} ${value.getName()}`;
  if (value.constructor.name === 'Big' || typeof value.toFixed === 'function') return `${value}`;
  return `<${value.constructor.name}>`;
};

const PASSED = /^(getView|getStepsView|getContentManager|getClass|getPropertyChangeSupport)$/;
/** What a controller answers: every public question that asks for nothing. */
function answers(page, controller, name = '') {
  const lines = [];
  const seen = new Set();
  for (let up = Object.getPrototypeOf(controller); up !== null && up !== Object.prototype; up = Object.getPrototypeOf(up)) {
    for (const key of Object.getOwnPropertyNames(up)) {
      if (!/^(get|is)[A-Z]/.test(key) || PASSED.test(key) || (key === 'getIcon' && controller instanceof page.ImportedFurnitureWizardController) || seen.has(key) || typeof up[key] !== 'function' || up[key].length > 0) continue;
      seen.add(key);
      let value;
      try { value = controller[key](); } catch (error) { value = `throws ${error.constructor.name}`; }
      if (value !== null && typeof value === 'object' && /Controller$/.test(value.constructor.name)) lines.push(...(name.split('.').length > 2 ? [] : answers(page, value, `${name}${key}.`)));
      else lines.push(`${name}${key} = ${say(value, page)}`);
    }
  }
  return lines.sort();
}

/** What is in `now` and was not in `before`, and what is gone, in their order. */
function changes(before, now) {
  const left = new Map();
  for (const line of before) left.set(line, (left.get(line) ?? 0) + 1);
  const added = now.filter((line) => { const count = left.get(line) ?? 0; if (count > 0) left.set(line, count - 1); return count === 0; });
  const kept = new Map();
  for (const line of now) kept.set(line, (kept.get(line) ?? 0) + 1);
  const gone = before.filter((line) => { const count = kept.get(line) ?? 0; if (count > 0) kept.set(line, count - 1); return count === 0; });
  return [...gone.map((line) => `- ${line.trim()}`), ...added.map((line) => `+ ${line.trim()}`)];
}

const CHOICES = {
  Paint: ['DEFAULT', 'COLORED', 'TEXTURED', 'MODEL_MATERIALS'], Alignment: ['LEFT', 'RIGHT'], Orientation: ['ELEVATION', 'PLAN'], Shape: ['SLOPING_WALL', 'RECTANGULAR_WALL'], CapStyle: ['ROUND', 'SQUARE'],
  JoinStyle: ['ROUND', 'CURVED'], DashStyle: ['DOT', 'CUSTOMIZED'], ArrowStyle: ['OPEN', 'DISC'], HorizontalAxis: ['ROLL', 'PITCH'], Shininess: ['MATT', 'SHINY'],
};
/** The values a property is given. */
function valuesOf(page, scene, key, value) {
  if (scene.values?.[key] !== undefined) return scene.values[key](page, value);
  for (const [name, choices] of Object.entries(CHOICES)) if (key.endsWith(name) && !(name === 'Shininess' && typeof value === 'number')) return choices.map((one) => scene.enumOf(page, key, one)).filter((one) => one !== undefined);
  if (key === 'Image') return [new page.URLContent('test://plan.png'), null];
  if (key === 'DashPattern') return [page.pageArray([1, 2, 3, 4])];
  if (/Shininess$/.test(key)) return [0, 0.25];
  if (/Color$/.test(key)) return [0x336699, null];
  if (/Alpha$|LightPower$/.test(key)) return [0.25];
  if (/^(Name|Text|Description|DefaultFontName|FontName)$/.test(key)) return ['Other <b>name</b>', null];
  if (typeof value === 'boolean') return [!value, value];
  if (typeof value === 'number') return [value + 7, value];
  if (value === null || value === undefined) return [/Visible|Viewable|Enabled|Item|Mirrored|Flat/.test(key) ? true : 12];
  return [];
}

/** Uses every control of what `root` shows, in their order. */
function useControls(page, root, step) {
  const control = (index) => root().querySelectorAll('*').filter((one) => /^(INPUT|SELECT|BUTTON|TEXTAREA)$/.test(one.tagName))[index];
  const event = (one, type, kind = '') => one.dispatch(type, new page[`${kind}Event`](type, { target: one, currentTarget: one, shiftKey: false, pageX: 10, pageY: 20 }));
  const total = root().querySelectorAll('*').filter((one) => /^(INPUT|SELECT|BUTTON|TEXTAREA)$/.test(one.tagName)).length;
  for (let index = 0; index < total; index++) {
    const one = control(index);
    if (one === undefined || /dialog-(ok|cancel)-button/.test(one.className)) continue;
    const type = one.tagName === 'INPUT' ? one.getAttribute('type') ?? one.type : one.tagName.toLowerCase();
    const at = `${index} ${type} ${one.name || one.parentNode.getAttribute('data-name') || one.parentNode.className} ${one.getAttribute('value') ?? ''}`.trim();
    if (type === 'checkbox') for (const checked of [!one.checked, one.checked]) step(`${at} ${checked ? 'ticked' : 'unticked'}`, () => { one.checked = checked; event(one, 'change'); });
    else if (type === 'radio') step(`${at} chosen`, () => { one.checked = true; event(one, 'change'); event(one, 'click', 'Mouse'); });
    else if (type === 'select') for (const choice of [...one.options].slice(0, 6).keys()) step(`${at} option ${choice}`, () => { one.selectedIndex = choice; event(one, 'change'); });
    else if (type === 'button') {
      if (/panel$/.test(one.parentNode.className)) continue;
      step(`${at} pressed`, () => { event(one, 'mousedown', 'Mouse'); event(one, 'click', 'Mouse'); });
    } else if (one.parentNode.className.includes('spinner')) {
      for (const text of ['3', '1000000', 'x', '']) step(`${at} typed ${JSON.stringify(text)}`, () => { one.focus(); one.value = text; event(one, 'input'); page.document.activeElement = null; event(one, 'blur'); event(one, 'focusout'); });
    } else for (const text of [' Typed <i>text</i> ', '']) step(`${at} typed ${JSON.stringify(text)}`, () => { one.value = text; for (const kind of ['focus', 'input', 'change', 'blur', 'focusout']) event(one, kind); });
  }
  return total;
}

/** The files of the computer and the pictures made of them: each is read when the timers run, `fails` says whether the file or its picture can't be. */
function installPictures(page) {
  const picture = (file) => Object.assign(page.document.createElement('img'), { src: `picture:${file.name}`, width: file.width, height: file.height });
  const files = new Map();
  page.FileReader = class { readAsDataURL(file) { files.set(`data:${file.name}`, file); page.setTimeout(() => {
    if (file.fails === 'file') { this.onerror('unreadable'); return; }
    this.result = `data:${file.name}`;
    this.onload({ target: this });
  }); } };
  page.Image = function Image() {
    const image = page.document.createElement('img');
    let source = '';
    Object.defineProperty(image, 'src', { get: () => source, set: (url) => {
      source = url;
      const file = files.get(url);
      if (file === undefined) return;
      Object.assign(image, { width: file.width, height: file.height });
      page.setTimeout(() => image.dispatch(file.fails === 'picture' ? 'error' : 'load', { target: image, toString: () => 'no picture' }));
    } });
    return image;
  };
  page.ImageTools.isImageWithAlpha = (image) => /alpha/.test(image.src);
  page.ImageTools.resize = (image, width, height, ready, type) => { page.say(`resize ${width} ${height} ${type}`); ready(Object.assign(picture({ name: 'reduced', width, height }))); };
  const sizes = { 'test://made': [300, 200], 'test://plan.png': [400, 200], 'test://oak.png': [64, 32] };
  for (const file of Object.values(FILES)) sizes[`test://${file.name}`] = [file.width, file.height];
  page.TextureManager.getInstance().loadTexture = (content, synchronous, observer) => {
    const [width, height] = sizes[content.getURL()];
    (observer ?? synchronous).textureUpdated(Object.assign(page.document.createElement('img'), { src: content.getURL(), width, height }));
  };
  page.BlobURLContent.fromBlob = (file) => new page.URLContent(`test://${file.name}`);
  page.BlobURLContent.fromImage = (image, type, ready) => { page.say(`content of ${image.src} ${image.width}x${image.height} ${type}`); ready(new page.URLContent('test://made')); };
}
export const FILES = {
  'a photo': { name: 'photo.jpg', type: 'image/jpeg', width: 640, height: 320 },
  'a small photo': { name: 'dir/small.photo.png', type: 'image/png', width: 200, height: 100 },
  'a drawing': { name: 'alpha.gif', type: 'image/gif', width: 300, height: 200 },
  'a large photo': { name: 'large.jpg', type: 'image/jpeg', width: 5000, height: 4000 },
  'a tall photo': { name: 'tall', type: 'image/png', width: 400, height: 3000 },
  'a photo that is no picture': { name: 'text.jpg', type: 'image/jpeg', fails: 'picture' },
  'a photo that can not be read': { name: 'lost.jpg', type: 'image/jpeg', fails: 'file' },
};

/** Goes through a wizard: files chosen and dropped, the steps, the distance and the origin drawn on their canvases. */
function goThrough({ page, controller, root, step }) {
  const input = () => root().querySelectorAll('input').find((one) => one.getAttribute('type') === 'file');
  const answer = (name) => () => {
    page.runTimers(1000);
    const dialog = page.JSDialog.getTopMostDialog();
    if (dialog === null) { page.say('no dialog'); return; }
    page.lines.push(...formLines(dialog.getHTMLElement()));
    const button = dialog.getHTMLElement().querySelectorAll('button').find((one) => one.className.includes(name));
    button.dispatch('click', new page.MouseEvent('click', { target: button }));
  };
  step('no file chosen', () => { input().files = []; input().dispatch('input', new page.Event('input')); });
  for (const [name, file] of Object.entries(FILES)) {
    step(`${name} chosen`, () => {
      input().files = [file];
      input().dispatch('input', new page.Event('input'));
      if (/large|tall/.test(name)) answer(/large/.test(name) ? 'ok' : 'keep')();
    });
  }
  step('a photo dropped', () => {
    const preview = root().querySelectorAll('*').find((one) => one.hasAttribute('preview'));
    const target = preview.querySelector('img').listenersOf?.has('drop') !== true ? preview : preview.querySelector('img');
    page.say(`over ${page.fire(target, 'dragover', {}, 'Drag').defaultPrevented}`);
    page.say(`drop ${page.fire(target, 'drop', { dataTransfer: { files: [FILES['a photo']] } }, 'Drag').defaultPrevented}`);
  });
  const canvases = root().querySelectorAll('canvas');
  for (const canvas of canvases) page.measure(canvas, { rect: { left: 10, top: 20, width: 400, height: 200 } });
  const drawn = (canvas, words, action) => step(words, () => { const { calls } = canvas.getContext('2d'); const from = calls.length; action(); page.lines.push(...callLines(calls.slice(from))); page.say(`cursor ${canvas.style.cursor}`); });
  const at = (x, y, more = {}) => ({ clientX: x + 10, clientY: y + 20, shiftKey: false, ...more });
  const touch = (x, y) => ({ touches: [{ clientX: x + 10, clientY: y + 20 }] });
  for (let turn = 0; turn < 2; turn++) {
    step('next step', () => controller.goToNextStep());
    const canvas = canvases[turn];
    if (canvas === undefined) continue;
    for (const [words, type, init] of [['over nothing', 'mousemove', at(5, 5)], ['over the start', 'mousemove', at(41, 101)], ['pressed on the start', 'mousedown', at(40, 100)], ['drawn', 'mousemove', at(80, 60)],
      ['drawn straight', 'mousemove', at(90, 104, { shiftKey: true })], ['drawn straight up', 'mousemove', at(359, 30, { shiftKey: true })], ['drawn on the other end', 'mousemove', at(360, 100)], ['released', 'mouseup', at(90, 100)],
      ['touched on the end', 'touchstart', touch(360, 100)], ['drawn by a finger', 'touchmove', touch(300, 120)], ['the finger up', 'touchend', { touches: [] }], ['pressed on nothing', 'mousedown', at(5, 5)], ['released there', 'mouseup', at(5, 5)]]) {
      drawn(canvas, `canvas ${turn} ${words}`, () => page.fire(canvas, type, init, /^touch/.test(type) ? 'Touch' : 'Mouse'));
    }
  }
}

const NOTHING = { shape: () => null };
export const box = (width, height, depth, edge = false) => ({ shape: (page) => {
  const root = new page.BranchGroup3D();
  const appearance = new page.Appearance3D(edge ? 'edge_color_1' : 'Wood');
  const wood = new page.Box3D(width, height, depth, appearance);
  root.addChild(wood);
  return root;
} });
export const NAMED = (name, more = {}) => ({ name, bytes: [...Buffer.from('v 0 0 0\n')], ...more });
/** What the user chooses in the furniture wizard, and what the model manager answers. */
export const MODELS = {
  'a chair': { files: [NAMED('chair.oak.obj')], ...box(40, 90, 50) },
  'a chair with edges': { files: [NAMED('edges.obj'), NAMED('edges.mtl'), NAMED('oak.png')], ...box(20, 30, 60, true) },
  'a file that is no model': { files: [NAMED('notes.txt')] },
  'a file that can not be read': { files: [NAMED('lost.obj', { fails: true })] },
  'a model that can not be read': { files: [NAMED('broken.obj')], fails: true },
  'an empty model': { files: [NAMED('empty.obj')], ...NOTHING },
  'a model as flat as a sheet': { files: [NAMED('flat.obj')], ...box(10, 0, 10) },
};

/** The models of the computer, read when the timers run, and the previews that show them, which say what they are asked. */
function installModels(page) {
  let chosen = null;
  page.choose = (model) => { chosen = model; };
  page.FileReader = class { readAsArrayBuffer(file) { page.setTimeout(() => { if (file.fails) { this.onerror(); return; } this.result = vm.runInContext(`Uint8Array.from([${file.bytes}]).buffer`, page); this.onload(); }); } };
  page.Blob = class { constructor(parts, { type }) { this.type = type; } };
  let blobs = 0;
  page.URL.createObjectURL = () => `blob:archive-${++blobs}`;
  page.URL.revokeObjectURL = (url) => page.say(`revoked ${url}`);
  const manager = page.ModelManager.getInstance();
  manager.loadModel = (content, synchronous, observer) => {
    const model = chosen;
    page.say(`model ${content.getURL()} asked`);
    page.setTimeout(() => (model.fails ? observer.modelError('broken') : observer.modelUpdated(model.shape(page) ?? new page.BranchGroup3D())));
  };
  manager.unloadModel = (content, geometries) => page.say(`unloaded ${content.getURL()} ${geometries}`);
  page.ZIPTools.disposeZIP = (url) => page.say(`zip ${url} let go`);
  let previews = 0;
  page.ModelPreviewComponent = class {
    constructor(canvas, turned, transformed) {
      this.canvas = canvas; this.name = `preview ${++previews}`; this.state = { ViewYaw: 0, ViewPitch: 0, ViewScale: 1 };
      this.canvas3D = { updateViewportSize: () => page.say(`${this.name} sized`), repaint: () => page.say(`${this.name} repainted`) };
      page.say(`${this.name} of ${canvas.width}x${canvas.height} ${turned} ${transformed} ${canvas.style.backgroundColor ?? ''}`.trim());
      page.previews.push(this);
    }
    getHTMLElement() { return { getContext: (kind) => ({ isContextLost: () => false, getExtension: (name) => ({ loseContext: () => page.say(`${this.name} ${kind} ${name}`) }) }) }; }
    getSnapshotNow() { page.say(`${this.name} snapshot over ${this.canvas.style.backgroundColor}`); return 'data:image/png;base64,AAAA'; }
    getSnapshot(ready) { const { ViewYaw, ViewPitch } = this.state; page.setTimeout(() => ready(`picture:${say(ViewYaw)}/${say(ViewPitch)}`)); }
  };
  page.previews = [];
  for (const name of ['setModel', 'setModelColor', 'setModelFlags', 'setModelRotationAndSize', 'setParallelProjection', 'startRotationAnimation', 'stopRotationAnimation', 'dispose']) {
    page.ModelPreviewComponent.prototype[name] = function told(...words) { page.say(`${this.name} ${name} ${words.filter((word) => typeof word !== 'function').map((word) => say(word, page)).join(' ')}`.trim()); };
  }
  for (const name of ['ViewYaw', 'ViewPitch', 'ViewScale']) {
    page.ModelPreviewComponent.prototype[`set${name}`] = function set(value) { this.state[name] = value; page.say(`${this.name} ${name} ${say(value)}`); };
    page.ModelPreviewComponent.prototype[`get${name}`] = function get() { return this.state[name]; };
  }
}

/** Goes through the furniture wizard: models chosen and dropped, turned by its buttons, its steps and its icon. */
function goThroughFurniture({ page, controller, root, step }) {
  const find = (attribute) => root().querySelectorAll('*').find((one) => one.hasAttribute(attribute));
  step('no file chosen', () => { find('modelFile').files = []; page.fire(find('modelFile'), 'input'); });
  for (const [name, model] of Object.entries(MODELS)) step(`${name} chosen`, () => { page.choose(model); find('modelFile').files = model.files; page.fire(find('modelFile'), 'input'); });
  step('turned without a model', () => page.fire(find('turnLeft'), 'click', { shiftKey: false }, 'Mouse'));
  step('a chair dropped', () => {
    const slot = find('modelStep').querySelectorAll('*').find((one) => one.hasAttribute('previewSlot'));
    page.choose(MODELS['a chair']);
    page.say(`over ${page.fire(slot, 'dragover', {}, 'Drag').defaultPrevented}`);
    page.fire(slot, 'drop', { dataTransfer: null }, 'Drag');
    page.fire(slot, 'drop', { dataTransfer: { files: [] } }, 'Drag');
    page.fire(slot, 'drop', { dataTransfer: { files: MODELS['a chair'].files } }, 'Drag');
  });
  step('another chair chosen before the first is read', () => { for (const name of ['a chair with edges', 'a chair']) { page.choose(MODELS[name]); find('modelFile').files = MODELS[name].files; page.fire(find('modelFile'), 'input'); } });
  step('next step', () => controller.goToNextStep());
  for (const name of ['turnLeft', 'turnRight', 'turnRight', 'turnUp', 'turnDown', 'turnDown', 'defaultOrientation']) {
    step(`${name} pressed`, () => { page.fire(find(name), 'pointerdown', { shiftKey: false }, 'Mouse'); page.fire(find(name), 'pointerup', {}, 'Mouse'); page.fire(find(name), 'click', { shiftKey: false }, 'Mouse'); });
  }
  step('turnLeft by a degree', () => page.fire(find('turnLeft'), 'click', { shiftKey: true }, 'Mouse'));
  step('turnDown by a degree', () => page.fire(find('turnDown'), 'click', { shiftKey: true }, 'Mouse'));
  step('next step', () => controller.goToNextStep());
  step('next step', () => controller.goToNextStep());
  step('icon turned', () => { Object.assign(page.previews.at(-1).state, { ViewYaw: 1, ViewPitch: -0.5, ViewScale: 1.5 }); page.fire(find('iconPreview'), 'pointerup', {}, 'Mouse'); });
  step('icon zoomed', () => { page.previews.at(-1).state.ViewScale = 2; page.fire(find('iconPreview'), 'wheel', {}, 'Mouse'); });
  step('icon turned outside', () => { page.previews.at(-1).state.ViewYaw = 2; page.dispatchEvent?.(new page.Event('pointerup')); });
  step('icon', () => page.say(`icon ${say(controller.getStepsView().getIcon(), page)}`));
  for (let back = 0; back < 3; back++) step('step before', () => controller.goBackToPreviousStep());
}

/** Empties the page and gives what a dialog is made of: `scene.prepare` changes the preferences, `scene.wizard` gives the page the files of its wizard. */
export function dialogWorld(page, scene = {}) {
  page.runTimers(1000);
  for (const node of [...page.document.body.childNodes]) if (node.tagName !== 'TEMPLATE') page.document.body.removeChild(node);
  page.JSDialog.opened.splice(0);
  page.JSComboBox.opened.close = null;
  page.timers.clear(); page.frames.splice(0); page.lines.splice(0);
  page.document.activeElement = null;
  page.Locales.setDefault('en');
  const preferences = editorPreferences(page);
  scene.prepare?.(page, preferences);
  if (scene.wizard === 'furniture') installModels(page);
  else if (scene.wizard) installPictures(page);
  const { home, items } = furnish(page);
  return { page, home, items, preferences, factory: new page.JSViewFactory(), content: contentManager(), undo: new page.UndoableEditSupport() };
}

/** Runs `scene` and gives its lines. */
export function dialogLines(page, scene) {
  const { ModelPreviewComponent } = page;
  const controller = scene.make(dialogWorld(page, scene));
  let view = null;
  const root = () => view.getHTMLElement();
  const state = () => [...answers(page, controller), ...formLines(root())];
  const lines = [`# ${scene.name}`];
  let before = [];
  const step = (words, action) => {
    page.lines.push(`-- ${words}`);
    try { action(); } catch (error) { page.lines.push(`throws ${error.message ?? error}${process.env.TRACE ? String(error.stack).split('\n').slice(1, 4).join(' ') : ''}`); }
    const top = page.JSDialog.getTopMostDialog();
    if (top !== null && top !== view) {
      page.lines.push(`dialog ${top.getHTMLElement().querySelector('.title').textContent}`);
      const button = top.getHTMLElement().querySelector(/olou?r/.test(top.constructor.name) ? '.dialog-ok-button' : '.dialog-cancel-button');
      try { button.dispatch('click', new page.MouseEvent('click', { target: button })); } catch (error) { page.lines.push(`throws ${error.message}`); }
    }
    page.runTimers(1000);
    const now = state();
    page.lines.push(...changes(before, now));
    before = now;
  };
  const opened = () => { view = scene.wizard ? controller.getStepsView() : controller.getView(); };
  try { opened(); } catch (error) { return [...lines, `throws ${error.message ?? error}${process.env.TRACE ? String(error.stack).split('\n').slice(1, 4).join(' ') : ''}`]; }
  if (view.displayView !== undefined && view instanceof page.JSDialog) view.displayView(null);
  page.runTimers(1000);
  before = state();
  page.lines.push(...before);
  if (scene.wizard) (scene.wizard === 'furniture' ? goThroughFurniture : goThrough)({ page, controller, root, step });
  useControls(page, root, step);
  for (let up = Object.getPrototypeOf(controller); up !== null && up !== Object.prototype; up = Object.getPrototypeOf(up)) {
    for (const setter of Object.getOwnPropertyNames(up).filter((key) => /^set[A-Z]/.test(key)).sort()) {
      const key = setter.slice(3);
      const getter = [`get${key}`, `is${key}`].find((one) => typeof controller[one] === 'function');
      if (getter === undefined || key === 'AdditionalProperties') continue;
      for (const value of valuesOf(page, scene, key, controller[getter]())) step(`controller ${setter}(${say(value, page)})`, () => controller[setter](value));
    }
  }
  if (view instanceof page.JSDialog) {
    step('OK', () => { const ok = root().querySelector('.dialog-ok-button'); if (ok !== null) ok.dispatch('click', new page.MouseEvent('click', { target: ok })); });
    page.lines.push(`in the page ${page.document.body.contains(root())}`);
  } else view.dispose?.();
  if (scene.wizard === 'furniture') { controller.viewClosed(); page.ModelPreviewComponent = ModelPreviewComponent; }
  return [...lines, ...page.lines.flatMap((line) => line.split('\n'))];
}

const enums = (holder) => (page, key, one) => { const owner = holder(page, key); return owner === undefined ? undefined : owner[one]; };
const selected = (Controller, which, more = {}) => ({ enumOf: () => undefined, ...more, make: ({ page, home, items, preferences, factory, content, undo }) => {
  home.setSelectedItems(page.pageArray(which(items, home, page)));
  return new page[Controller](home, preferences, factory, ...(more.content === false ? [] : [content]), ...(more.undo === false ? [] : [undo]));
} });

export const SCENES = [
  { name: 'compass', ...selected('CompassController', () => [], { content: false }) },
  { name: 'observer camera', ...selected('ObserverCameraController', () => [], { content: false, undo: false }) },
  { name: '3D view attributes', ...selected('Home3DAttributesController', () => [], { enumOf: enums((page) => page.Home3DAttributesController.EnvironmentPaint) }) },
  { name: 'wall', ...selected('WallController', (items, home) => [home.getWalls()[0]], { values: { Pattern: (page) => [page.testPatterns.getPatterns()[1]] }, enumOf: enums((page, key) => (key === 'Shape' ? page.WallController.WallShape : page.WallController.WallPaint)) }) },
  { name: 'walls', ...selected('WallController', (items, home) => home.getWalls(), { values: { Pattern: (page) => [page.testPatterns.getPatterns()[1]] }, enumOf: enums((page, key) => (key === 'Shape' ? page.WallController.WallShape : page.WallController.WallPaint)) }) },
  { name: 'room', ...selected('RoomController', (items, home) => [home.getRooms()[0]], { enumOf: enums((page) => page.RoomController.RoomPaint) }) },
  { name: 'rooms', ...selected('RoomController', (items, home) => home.getRooms(), { enumOf: enums((page) => page.RoomController.RoomPaint) }) },
  { name: 'polyline', ...selected('PolylineController', (items, home) => [home.getPolylines()[0]], { enumOf: enums((page, key) => page.Polyline[key.replace(/^(Start|End)/, '')]) }) },
  { name: 'polylines', ...selected('PolylineController', (items, home) => home.getPolylines(), { enumOf: enums((page, key) => page.Polyline[key.replace(/^(Start|End)/, '')]) }) },
  { name: 'dimension line', ...selected('DimensionLineController', (items, home) => [home.getDimensionLines()[0]], { content: false, enumOf: enums((page) => page.DimensionLineController.DimensionLineOrientation) }) },
  { name: 'dimension lines', ...selected('DimensionLineController', (items, home) => home.getDimensionLines(), { content: false, enumOf: enums((page) => page.DimensionLineController.DimensionLineOrientation) }) },
  { name: 'label', ...selected('LabelController', (items, home) => [home.getLabels()[0]], { content: false, enumOf: enums((page) => page.TextStyle.Alignment) }) },
  { name: 'labels', ...selected('LabelController', (items, home) => home.getLabels(), { content: false, enumOf: enums((page) => page.TextStyle.Alignment) }) },
  { name: 'new label', enumOf: enums((page) => page.TextStyle.Alignment), make: ({ page, home, preferences, factory, undo }) => new page.LabelController(home, 10, 20, preferences, factory, undo) },
  { name: 'piece of furniture', ...selected('HomeFurnitureController', (items, home) => [home.getFurniture()[0]], { enumOf: enums((page, key) => ({ Paint: page.HomeFurnitureController.FurniturePaint,
    Shininess: page.HomeFurnitureController.FurnitureShininess, HorizontalAxis: page.HomeFurnitureController.FurnitureHorizontalAxis })[key]) }) },
  { name: 'pieces of furniture', ...selected('HomeFurnitureController', (items, home) => home.getFurniture(), { enumOf: enums((page, key) => ({ Paint: page.HomeFurnitureController.FurniturePaint,
    Shininess: page.HomeFurnitureController.FurnitureShininess, HorizontalAxis: page.HomeFurnitureController.FurnitureHorizontalAxis })[key]) }) },
  { name: 'level', enumOf: () => undefined, make: ({ page, home, preferences, factory, undo }) => {
    const levels = [new page.Level('Ground', 0, 12, 250), new page.Level('First', 262, 12, 250), new page.Level('Terrace', 262, 12, 250)];
    for (const level of levels) home.addLevel(level);
    home.setSelectedLevel(levels[1]);
    return new page.LevelController(home, preferences, factory, undo);
  } },
  // the name is changed by the controller alone: emptied, the base can't draw its row again
  { name: 'no level', ...selected('LevelController', () => [], { content: false }) },
  ...['background image', 'background image to change'].map((name, index) => ({ name, wizard: true, enumOf: () => undefined, make: ({ page, home, preferences, factory, content, undo }) => {
    if (index === 1) home.setBackgroundImage(new page.BackgroundImage(new page.URLContent('test://plan.png'), 500, 10, 20, 210, 20, 30, 40));
    preferences.isImportedImageResizedWithoutPrompting = () => index === 0;
    return new page.BackgroundImageWizardController(home, preferences, factory, content, undo);
  } })),
  ...['imported texture', 'imported texture to change'].map((name, index) => ({ name, wizard: true, enumOf: () => undefined, make: ({ page, preferences, factory, content }) => {
    const texture = new page.CatalogTexture('oak', 'Oak', new page.URLContent('test://oak.png'), 30, 15, 'Ana', true);
    preferences.getTexturesCatalog().add(new page.TexturesCategory('Wood'), texture);
    preferences.isImportedImageResizedWithoutPrompting = () => index === 0;
    return new page.ImportedTextureWizardController(...(index === 1 ? [texture] : []), preferences, factory, content);
  } })),
  ...['imported furniture', 'imported furniture to change', 'furniture imported in the catalog'].map((name, index) => ({ name, wizard: 'furniture', enumOf: () => undefined, values: { Category: (page) => [new page.FurnitureCategory('Other'), null], ModelRotation: (page) => [page.pageArray([[0, 0, 1], [0, 1, 0], [-1, 0, 0]].map((row) => page.pageArray(row))), null], Model: () => [], StaircaseCutOutShape: () => ['M0,0 z', null] }, make: ({ page, home, preferences, factory, content, undo }) => {
    const piece = new page.CatalogPieceOfFurniture('Oak chair', new page.URLContent('test://icon.png'), new page.URLContent('test://chair.obj'), 40, 50, 90, 5, true, 'M0,0 v1 h1 v-1 z', 0x336699, page.pageArray([[0, 0, 1], [0, 1, 0], [-1, 0, 0]].map((row) => page.pageArray(row))), 3, 1234, 'Ana', 0.5, -0.25, 1.5, false);
    preferences.getFurnitureCatalog().add(new page.FurnitureCategory('Chairs'), piece);
    page.choose(box(40, 90, 50));
    return index === 1 ? new page.ImportedFurnitureWizardController(piece, preferences, factory, content)
      : index === 0 ? new page.ImportedFurnitureWizardController(home, preferences, null, factory, content, undo) : new page.ImportedFurnitureWizardController(preferences, factory, content);
  } })),
  { name: 'preferences', enumOf: () => undefined, values: {
    Unit: (page) => [page.LengthUnit.INCH, page.LengthUnit.METER], Language: () => ['fr', 'en'], Currency: () => ['EUR', null], FurnitureModelIconSize: () => [256],
    WallPattern: (page) => [page.testPatterns.getPatterns()[1]], NewWallPattern: (page) => [page.testPatterns.getPatterns()[2]],
  }, make: ({ page, home, preferences, factory, content }) => new page.UserPreferencesController(preferences, factory, content, new page.HomeController(home, preferences, factory, content)) },
];

/** A line whatever the way its element was made: an element of Dom has its type and its source as attributes, one the base made as properties. */
export const plain = (line) => line.replace(/ type="?button"?/g, '').replace(/ src="([^"]*)"/g, ' src=$1');

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [, , source, only] = process.argv;
  const page = dialogPage({ base: source !== 'classes' });
  if (source !== 'classes') vm.runInContext(`${fs.readFileSync(source, 'utf8')}\nglobalThis.JSViewFactory = JSViewFactory;`, page, { filename: source });
  for (const scene of SCENES) if (only === undefined || scene.name.includes(only)) process.stdout.write(`${dialogLines(page, scene).map(plain).join('\n')}\n`);
}
