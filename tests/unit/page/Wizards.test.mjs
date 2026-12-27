// The steps of the wizards (sh3djs/src/ui/BackgroundImageWizardPanel.ts, ImportedTextureWizardPanel.ts, ImportedFurniturePanel.ts and the classes they are made of; page-code wave, plan 7, step 5) in
// what the scenes of DialogsBase.test.mjs don't show: an image that can't be shown, an answer that comes too late, catalogues that are missing, a button held.
import assert from 'node:assert/strict';
import test from 'node:test';
import { dialogPage } from '../support/dialog-page.mjs';
import { FILES, MODELS, NAMED, dialogWorld } from '../support/dialog-scenes.mjs';

const page = dialogPage();
const text = (element) => element.textContent;

function wizard(kind, make, prepare) {
  const world = dialogWorld(page, { wizard: kind, prepare });
  const controller = make(world);
  const view = controller.getStepsView();
  page.runTimers(1000);
  const root = view.getHTMLElement();
  const find = (query) => view.findElement(query);
  const fire = (element, type, init = {}, kindOf = '') => { const event = new page[`${kindOf}Event`](type, { target: element, currentTarget: element, shiftKey: false, ...init }); element.dispatch(type, event); return event; };
  const at = (attribute) => root.querySelectorAll('*').find((one) => one.hasAttribute(attribute));
  const named = (name) => root.querySelectorAll('*').find((one) => one.getAttribute('name') === name || one.getAttribute('data-name') === name);
  const choose = (file) => { const input = root.querySelectorAll('input').find((one) => one.getAttribute('type') === 'file'); input.files = [file]; fire(input, 'input'); };
  const error = () => { page.runTimers(1000); const dialog = page.JSDialog.getTopMostDialog(); if (dialog === null) return null; const words = text(dialog.getHTMLElement()); dialog.close(); page.runTimers(1000); return words; };
  return { ...world, controller, view, root, find, fire, at, named, choose, error };
}
const background = ({ home, preferences, factory, content, undo }) => new page.BackgroundImageWizardController(home, preferences, factory, content, undo);
const texture = ({ preferences, factory, content }) => new page.ImportedTextureWizardController(preferences, factory, content);
const furniture = ({ home, preferences, factory, content, undo }) => new page.ImportedFurnitureWizardController(home, preferences, null, factory, content, undo);
const inCatalog = ({ preferences, factory, content }) => new page.ImportedFurnitureWizardController(preferences, factory, content);

test('a background image that can\'t be shown is taken away and said', () => {
  const { controller, error } = wizard(true, (world) => { page.TextureManager.getInstance().loadTexture = (content, observer) => page.setTimeout(() => observer.textureError('lost')); return background(world); });
  controller.setImage(new page.URLContent('test://lost.png'));
  assert.ok(error() !== null);
  assert.equal(controller.getImage(), null);
  // the answer of an image taken away meanwhile changes nothing
  controller.setImage(new page.URLContent('test://lost.png'));
  controller.setImage(null);
  assert.ok(error() === null);
});

test('an image shown after another was chosen isn\'t drawn', () => {
  const late = [];
  const { controller, find } = wizard(true, (world) => { page.TextureManager.getInstance().loadTexture = (content, observer) => late.push(observer); return background(world); });
  controller.setImage(new page.URLContent('test://first.png'));
  controller.setImage(new page.URLContent('test://second.png'));
  late[0].textureUpdated(Object.assign(page.document.createElement('img'), { src: 'first', width: 10, height: 10 }));
  assert.notEqual(find('[choiceStep] [preview] img').src, 'first');
  late[1].textureUpdated(Object.assign(page.document.createElement('img'), { src: 'second', width: 20, height: 10 }));
  assert.equal(find('[choiceStep] [preview] img').src, 'second');
});

test('a new background image takes the scale and the origin of another level\'s when they suit its size', () => {
  for (const [file, kept] of [['a photo', true], ['a small photo', false], ['a photo of another shape', false]]) {
    const { controller, choose } = wizard(true, (world) => {
      const one = background(world);
      one.getReferenceBackgroundImage = () => new page.BackgroundImage(new page.URLContent('test://plan.png'), 500, 10, 20, 410, 220, 30, 40);
      return one;
    });
    choose(file === 'a photo of another shape' ? { name: 'photo.jpg', type: 'image/jpeg', width: 640, height: 200 } : FILES[file]);
    page.runTimers(1000);
    assert.equal(controller.getScaleDistance(), kept ? 500 : null, file);
    assert.deepEqual([controller.getXOrigin(), controller.getYOrigin()], kept ? [30, 40] : [0, 0]);
  }
});

test('the origin is moved on its canvas once the length of the line is known, and no pointer moves nothing', () => {
  const { controller, root, fire, choose } = wizard(true, background);
  choose(FILES['a photo']);
  page.runTimers(1000);
  const canvas = root.querySelectorAll('canvas')[1];
  page.measure(canvas, { rect: { left: 0, top: 0, width: 400, height: 200 } });
  const press = () => { fire(canvas, 'mousedown', { clientX: 50, clientY: 60 }, 'Mouse'); fire(canvas, 'mouseup', { clientX: 50, clientY: 60 }, 'Mouse'); };
  press();
  assert.deepEqual([controller.getXOrigin(), controller.getYOrigin()], [0, 0]);
  controller.setScaleDistance(500);
  press();
  const { getXOrigin } = controller;
  assert.ok(getXOrigin.call(controller) > 0);
  const before = controller.getXOrigin();
  fire(canvas, 'touchmove', { touches: [] }, 'Touch');
  assert.equal(controller.getXOrigin(), before);
});

test('the button of an image opens the files of the computer', () => {
  const { root, fire } = wizard(true, background);
  const input = root.querySelectorAll('input').find((one) => one.getAttribute('type') === 'file');
  let clicks = 0;
  input.click = () => { clicks += 1; };
  fire(root.querySelector('button'), 'click', {}, 'Mouse');
  assert.equal(clicks, 1);
});

test('a texture that can\'t be read is taken away and said, unless another was chosen', () => {
  for (const changed of [false, true]) {
    const { controller, error } = wizard(true, texture);
    const lost = new page.URLContent('test://lost.png');
    let answer = null;
    lost.getStreamURL = (observer) => { answer = observer; };
    controller.setImage(lost);
    if (changed) controller.setImage(null);
    (answer.urlError ?? answer.urlReady)('lost');
    assert.equal(error() !== null, !changed);
    assert.equal(controller.getImage(), null);
  }
});

test('without a catalogue of textures there is the user\'s category; one without a name is listed blank', () => {
  const none = wizard(true, texture, (given, preferences) => { preferences.getTexturesCatalog = () => null; });
  assert.deepEqual(none.root.querySelector('select').options.map(text), [none.preferences.getLocalizedString('ImportedTextureWizardStepsPanel', 'userCategory')]);
  const { root, controller, fire } = wizard(true, texture, (given, preferences) => {
    const nameless = new page.TexturesCategory('Any');
    nameless.getName = () => null;
    const user = new page.TexturesCategory(preferences.getLocalizedString('ImportedTextureWizardStepsPanel', 'userCategory'));
    preferences.getTexturesCatalog = () => ({ getCategories: () => page.pageArray([nameless, user]) });
  });
  const select = root.querySelector('select');
  assert.equal(select.options.length, 2);
  select.selectedIndex = 0; fire(select, 'change');
  assert.equal(select.selectedIndex, 0);
  controller.setCategory(null);
  assert.equal(select.selectedIndex, 0);
});

test('a texture chosen by a user of inches is 8 inches wide', () => {
  const { controller, choose } = wizard(true, texture, (given, preferences) => preferences.setUnit(page.LengthUnit.INCH));
  choose(FILES['a photo']);
  page.runTimers(1000);
  assert.ok(Math.abs(controller.getWidth() - page.LengthUnit.inchToCentimeter(8)) < 1e-4);
});

test('the icon of a piece is asked for once its step is shown', () => {
  const { view } = wizard('furniture', furniture);
  assert.throws(() => view.getIcon(), /once its step is shown/);
});

test('a model is turned only once there is one', () => {
  const { controller, at, fire } = wizard('furniture', furniture);
  const before = controller.getModelRotation();
  fire(at('defaultOrientation'), 'click', {}, 'Mouse');
  assert.equal(controller.getModelRotation(), before);
});

test('without a catalogue of furniture the user\'s category is offered; one without a name isn\'t', () => {
  const user = (preferences) => preferences.getLocalizedString('ImportedFurnitureWizardStepsPanel', 'userCategory');
  const none = wizard('furniture', inCatalog, (given, preferences) => { preferences.getFurnitureCatalog = () => null; });
  assert.deepEqual(none.find('datalist').childNodes.map((one) => one.value), [user(none.preferences)]);
  const some = wizard('furniture', inCatalog, (given, preferences) => {
    const nameless = new page.FurnitureCategory('Any');
    nameless.getName = () => null;
    const categories = page.pageArray([nameless, new page.FurnitureCategory(user(preferences))]);
    preferences.getFurnitureCatalog = () => ({ getCategories: () => categories });
  });
  assert.deepEqual(some.find('datalist').childNodes.map((one) => one.value), [user(some.preferences)]);
});

test('a piece of the home added to the catalogue goes in the category typed, or in the user\'s', () => {
  const { controller, at, named, fire, preferences, choose } = wizard('furniture', furniture);
  const add = at('addToCatalog');
  const category = at('category') ?? named('category');
  add.checked = true; fire(add, 'change');
  assert.equal(category.value, preferences.getLocalizedString('ImportedFurnitureWizardStepsPanel', 'userCategory'));
  category.value = ' Lamps '; fire(category, 'input');
  add.checked = false; fire(add, 'change');
  assert.equal(controller.getCategory(), null);
  category.value = 'Lamps';
  add.checked = true; fire(add, 'change');
  assert.equal(controller.getCategory().getName(), 'Lamps');
  // the model read next keeps it
  page.choose(MODELS['a chair']);
  choose(MODELS['a chair'].files[0]);
  page.runTimers(1000);
  assert.equal(controller.getCategory().getName(), 'Lamps');
});

test('a turn button held with the shift key turns by degrees until it is let go, and its click turns nothing more', () => {
  const { controller, at, fire, choose, view } = wizard('furniture', furniture);
  page.choose(MODELS['a chair']);
  choose(MODELS['a chair'].files[0]);
  page.runTimers(1000);
  const button = at('turnLeft');
  const turned = () => JSON.stringify(controller.getModelRotation());
  const intervals = [];
  const { setInterval, clearInterval } = page;
  page.setInterval = (task) => { intervals.push(task); return intervals.length; };
  page.clearInterval = (id) => { if (id > 0) delete intervals[id - 1]; };
  const start = turned();
  fire(button, 'pointerdown', { shiftKey: true }, 'Mouse');
  page.runTimers(1000);
  const once = turned();
  assert.notEqual(once, start);
  intervals[0]();
  const twice = turned();
  assert.notEqual(twice, once);
  fire(button, 'pointerup', {}, 'Mouse');
  assert.equal(intervals[0], undefined);
  fire(button, 'click', { shiftKey: true }, 'Mouse');
  assert.equal(turned(), twice);
  fire(button, 'click', { shiftKey: true }, 'Mouse');
  assert.notEqual(turned(), twice);
  view.dispose();
  Object.assign(page, { setInterval, clearInterval });
});

test('the views of a model are not drawn once the wizard is closed', () => {
  const { controller, choose } = wizard('furniture', furniture);
  page.choose(MODELS['a chair']);
  choose(MODELS['a chair'].files[0]);
  page.runTimers(1000);
  page.lines.splice(0);
  controller.goToNextStep();
  controller.viewClosed();
  page.runTimers(1000);
  assert.ok(!page.lines.some((line) => /snapshot|of 128x128/.test(line)), page.lines.join('\n'));
});

test('the side of a model is its left one in the United States', () => {
  for (const [language, yaw] of [['en_US', -Math.PI / 2], ['fr', Math.PI / 2]]) {
    const { controller, choose } = wizard('furniture', furniture);
    page.choose(MODELS['a chair']);
    choose(MODELS['a chair'].files[0]);
    page.runTimers(1000);
    page.Locales.setDefault(language);
    page.lines.splice(0);
    controller.goToNextStep();
    page.runTimers(1000);
    assert.ok(page.lines.some((line) => line.endsWith(`ViewYaw ${Math.round(yaw * 1e4) / 1e4}`)), page.lines.join('\n'));
  }
  page.Locales.setDefault('en');
});

test('a preview without a WebGL context, or whose context is lost, has none to give back', () => {
  for (const gl of [null, { isContextLost: () => true }, { isContextLost: () => false, getExtension: () => null }]) {
    let disposed = 0;
    page.ModelStills.release({ dispose: () => { disposed += 1; }, getHTMLElement: () => ({ getContext: () => gl }) });
    assert.equal(disposed, 1);
  }
});

test('a model of no thickness is refused', () => {
  const { controller, choose, find } = wizard('furniture', furniture);
  const manager = page.ModelManager.getInstance();
  const { getSize } = manager;
  manager.getSize = () => [10, 0, 10];
  page.choose(MODELS['a chair']);
  choose(NAMED('sheet.obj'));
  page.runTimers(1000);
  manager.getSize = getSize;
  assert.equal(controller.getModel(), null);
  assert.equal(find('[modelChoiceError]').hidden, false);
});

test('a piece to change whose model has no size known has none', () => {
  const { controller } = wizard('furniture', ({ preferences, factory, content }) => {
    page.choose(MODELS['a chair']);
    const piece = new page.CatalogPieceOfFurniture('Oak chair', new page.URLContent('test://icon.png'), new page.URLContent('test://chair.obj'), 40, 50, 90, 5, true, null, null, null, null, 'Ana', null, 0, 0, 1, true);
    piece.getModelSize = () => null;
    preferences.getFurnitureCatalog().add(new page.FurnitureCategory('Chairs'), piece);
    return new page.ImportedFurnitureWizardController(piece, preferences, factory, content);
  });
  assert.equal(controller.getModelSize(), 0);
  assert.equal(controller.getName(), 'Oak chair');
});

test('the icon keeps its preview when its step is shown again', () => {
  const { controller, choose } = wizard('furniture', furniture);
  page.choose(MODELS['a chair']);
  choose(MODELS['a chair'].files[0]);
  page.runTimers(1000);
  for (let step = 0; step < 3; step++) controller.goToNextStep();
  page.runTimers(1000);
  const count = page.previews.length;
  controller.goBackToPreviousStep();
  controller.goToNextStep();
  assert.equal(page.previews.length, count);
  controller.viewClosed();
});

test('a texture of the catalogue whose image the browser can\'t load is taken away and said, unless it was already (defect 894)', () => {
  const { controller, root, error, fire } = wizard(true, ({ preferences, factory, content }) =>
    new page.ImportedTextureWizardController(new page.CatalogTexture('gone', 'Gone', new page.URLContent('test://gone.png'), 30, 15, 'Ana', true), preferences, factory, content));
  const preview = root.querySelectorAll('img').find((one) => one.getAttribute('src') === 'test://gone.png');
  fire(preview, 'error');
  assert.ok(controller.getImage() === null);
  assert.ok(error() !== null);
  fire(preview, 'error');
  assert.ok(error() === null);
});
