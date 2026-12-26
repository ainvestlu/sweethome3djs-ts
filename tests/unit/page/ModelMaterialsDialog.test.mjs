// ModelMaterialsComponent and JSModelMaterialsSelectorDialog (sh3djs/src/ui/; the page-code wave, plan 6, Task 13), against the base's ModelMaterialsComponent.js (git show
// 78d70cf7:sh3djs/src/ModelMaterialsComponent.js, cited MMC:<line>): the list of materials and its selection, the radio buttons, the colour and texture buttons and the slider that follow
// the selected material, what each choice stores, the blink, the pick in the preview and the double click. What the dialog decides with no DOM is ModelMaterialsModel's
// (ModelMaterialsModel.test.mjs). The DOM is the 'template' stub with tests/unit/support/ui-dom.mjs; the model, the preview and the texture manager are doubles; the e2e suite
// (ui-dialogs-home-3.spec.ts "materials dialog opens and cancels", hostile-names.spec.ts) runs the real ones in Chromium.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';
import { installUiDom } from '../support/ui-dom.mjs';

const page = loadCore({ stubs: ['document', 'blob', 'template', 'navigator', 'setTimeout', 'clock'] });
installUiDom(page);
const { ModelMaterialsComponent, JSModelMaterialsSelectorDialog, JSDialog, UserPreferences, Locales, OperatingSystem, HomeMaterial, HomeTexture, CatalogTexture, URLContent,
  PropertyChangeSupport, TextureManager, ModelManager, TextureChoiceComponent } = page;
Locales.setDefault('en');
page.window.defaultLocaleLanguageAndCountry = 'en';

// ---- the stub's missing parts: the element kinds, `checked`, `value` and `disabled` as plain properties
const kind = (tag) => class { static [Symbol.hasInstance](value) { return value !== null && typeof value === 'object' && (tag === undefined ? value.nodeType === 1 : value.tagName === tag); } };
page.HTMLInputElement = kind('INPUT');
page.HTMLElement = kind(undefined);
page.HTMLButtonElement = kind('BUTTON');
page.HTMLCanvasElement = kind('CANVAS');
// radio buttons of one name in one dialog: checking one unchecks the others, as a browser does
Object.defineProperty(Object.getPrototypeOf(page.document.createElement('div')), 'checked', {
  get() { return this.isChecked === true; },
  set(on) {
    if (on && this.getAttribute('type') === 'radio') {
      let root = this;
      while (root.parentElement !== null) root = root.parentElement;
      for (const other of root.querySelectorAll(`[name='${this.getAttribute('name')}']`)) other.isChecked = false;
    }
    this.isChecked = on;
  },
});

class StringPreferences extends UserPreferences {
  getLocalizedString(resourceClass, resourceKey) { return `${resourceClass}.${resourceKey}`; }
  addPropertyChangeListener() {}
  removePropertyChangeListener() {}
}
const preferences = new StringPreferences();

const make = (tag, attributes = {}, children = []) => {
  const made = page.document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) made.setAttribute(name, value);
  for (const child of children) made.appendChild(child);
  return made;
};
const templates = new Map();
/** The template of page/index.html, `model-materials-dialog-template`; `broken` names the one part a test takes away or makes another kind of element. */
const dialogTemplate = (broken = '') => {
  const radio = (value) => make('label', {}, [make(broken === 'radio' ? 'div' : 'input', { type: 'radio', name: 'color-and-texture-checkbox', value })]);
  const template = page.document.createElement('template');
  for (const child of [make('div', { 'data-name': 'preview-panel' }, [make('span'), make(broken === 'canvas' ? 'div' : 'canvas', { id: 'model-preview-canvas' })]),
    make('div', { 'data-name': 'edit-panel' }, [make('div', {}, [make('span'), make('div', { 'data-name': broken === 'list' ? 'no-list' : 'materials-list' })]),
      make('div', { class: 'color-texture-shininess-panel' }, [make('div', { class: 'label-input-grid' }, [radio('DEFAULT'), radio('INVISIBLE'), radio('COLOR'),
        make('span', { 'data-name': 'color-button' }), radio('TEXTURE'), make('span', { 'data-name': 'texture-component' })]),
      make('input', { type: 'range', name: 'shininess-slider' }),
        ...(broken === 'datalist' ? [] : [make('datalist', { id: 'model-materials-shininess-list' })])])])]) template.content.appendChild(child);
  return template;
};
templates.set('model-materials-dialog-template', dialogTemplate());
page.document.getElementById = (id) => templates.get(id) ?? null;

// ---- doubles
/** The model manager: a model that is ready at once, and the materials it has. */
const modelState = { defaults: [], loads: [], error: false, creator: 'the creator' };
ModelManager.getInstance = () => ({
  loadModel: (content, synchronous, observer) => {
    modelState.loads.push({ content, synchronous, observer });
    if (modelState.error) observer.modelError?.('broken');
    else observer.modelUpdated?.('the model root');
  },
  getMaterials: (root, ignoreEdgeColor, creator) => {
    modelState.asked = [root, ignoreEdgeColor, creator];
    return modelState.defaults;
  },
});
const images = [];
TextureManager.getInstance = () => ({ loadTexture: (content, observer) => images.push({ content, observer }) });
/** The preview: what it is given, and the material the user picked in it. */
const previews = [];
page.ModelPreviewComponent = class {
  constructor(canvas, pitchAndScale) {
    this.canvas = canvas;
    this.calls = [];
    this.picked = null;
    previews.push(this);
    this.pitchAndScale = pitchAndScale;
  }
  getHTMLElement() { return this.canvas; }
  setModel(...args) { this.calls.push(['setModel', ...args]); }
  setModelMaterials(materials) { this.calls.push(['materials', materials === null ? null : [...materials].map((one) => (one === null ? null : [one.getName(), one.getColor(), one.getShininess()]))]); }
  setModelTransformations(transformations) { this.calls.push(['transformations', transformations]); }
  getPickedMaterial() { return this.picked; }
};
page.JSDialog.prototype.displayView = function displayView() { page.shownDialogs.push(this); };
page.shownDialogs = [];

const material = (name, color = null, texture = null, shininess = null) => new HomeMaterial(name, color, texture, shininess);
const texture = (name) => new HomeTexture(new CatalogTexture(name, new URLContent(`file:/${name}.png`), 10, 10));
const plain = (made) => (made == null ? null : [made.getName(), made.getColor(), made.getTexture(), made.getShininess()]);

/** The texture controller: its view is a real texture button. */
function textureControllerOf() {
  const support = new PropertyChangeSupport({});
  const controller = {
    texture: null,
    getTexture() { return this.texture; },
    setTexture(made) {
      const old = this.texture;
      this.texture = made;
      support.firePropertyChange('TEXTURE', old, made);
    },
    addPropertyChangeListener(name, listener) { support.addPropertyChangeListener(name, listener); },
    removePropertyChangeListener(name, listener) { support.removePropertyChangeListener(name, listener); },
    getDialogTitle() { return 'A title'; },
    getView() { return this.view ?? (this.view = new TextureChoiceComponent(preferences, this)); },
  };
  return controller;
}

/** The materials controller of a piece whose model has the given materials; the changed ones are `changed`. */
function controllerOf(defaults, changed = null) {
  modelState.defaults = defaults;
  modelState.loads.length = 0;
  modelState.error = false;
  const textureController = textureControllerOf();
  return {
    changed, set: [], textureController,
    getMaterials() { return this.changed; },
    setMaterials(materials) { this.set.push(materials === null ? null : [...materials].map(plain)); },
    getModel() { return new URLContent('file:/bed.obj'); },
    getModelFlags() { return 2; },
    getModelCreator() { return 'the creator'; },
    getModelRotation() { return [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; },
    getModelWidth() { return 100; },
    getModelDepth() { return 200; },
    getModelHeight() { return 50; },
    getModelTransformations() { return null; },
    getTextureController() { return textureController; },
  };
}
const open = (controller) => {
  page.timers.length = 0;
  return new JSModelMaterialsSelectorDialog(preferences, controller);
};
const items = (dialog) => dialog.findElement("[data-name='materials-list']").children;
const names = (dialog) => Array.from(items(dialog), (item) => item.firstChild.nodeValue);
const selected = (dialog) => Array.from(items(dialog), (item, index) => (item.className.split(' ').includes('selected') ? index : -1)).filter((index) => index >= 0);
const radios = (dialog) => Object.fromEntries(['DEFAULT', 'INVISIBLE', 'COLOR', 'TEXTURE'].map((value) => [value, dialog.findElement(`[name='color-and-texture-checkbox'][value='${value}']`)]));
const checkedRadio = (dialog) => Object.entries(radios(dialog)).filter(([, element]) => element.checked).map(([value]) => value);
/** What a click on a radio button does in a browser: it checks it, then the page hears the click. */
const clickRadio = (dialog, value) => { const element = radios(dialog)[value]; element.checked = true; element.click(); };
const slider = (dialog) => dialog.findElement("[name='shininess-slider']");
const modifier = OperatingSystem.isMacOSX() ? 'metaKey' : 'ctrlKey';
const okOf = (dialog) => dialog.findElement('.dialog-ok-button');

const grey = material('flgrey', 0xFF808080);
const brown = material('flltbrown', 0xFFA0522D, null, 0.25);
const white = material('flwhite', 0xFFFFFFFF);
const tile = texture('tile');
const tiled = material('ltgrey', null, tile);

test('the component is a button that opens the dialog', () => {
  const controller = controllerOf([grey]);
  const component = new ModelMaterialsComponent(preferences, controller);
  assert.equal(component.getHTMLElement().tagName, 'SPAN');
  const button = component.getHTMLElement().firstChild;
  // MMC:36-40: its label is the localized text, as text, and it starts disabled
  assert.deepEqual([button.tagName, button.className, button.firstChild.nodeValue, button.disabled], ['BUTTON', 'model-materials-button', 'ModelMaterialsComponent.modifyButton.text', true]);
  component.setEnabled(true);
  assert.equal(button.disabled, false);
  component.setEnabled(false);
  assert.equal(button.disabled, true);
  // MMC:42-44, :60-63: a click opens the dialog and displays it
  page.shownDialogs.length = 0;
  button.click();
  assert.equal(page.shownDialogs.length, 1);
  assert.ok(page.shownDialogs[0] instanceof JSModelMaterialsSelectorDialog);
  assert.ok(page.shownDialogs[0] instanceof JSDialog);
  page.shownDialogs[0].dispose();
});

test('the dialog lists the materials of the model, selects the first and shows its look', () => {
  const controller = controllerOf([grey, brown, white, tiled]);
  const dialog = open(controller);
  assert.ok(dialog.getHTMLElement().className.split(' ').includes('model-materials-chooser-dialog'));
  // MMC:247-256: the model of the piece is loaded at once (the list), and again for the preview; the edge colour is ignored when the flag 2 is set
  assert.deepEqual(modelState.loads.map((load) => load.synchronous), [true, false]);
  assert.deepEqual(modelState.asked, ['the model root', true, 'the creator']);
  // MMC:409-423: one item per material, in the model's order, named as text; MMC:130-131: the first one is selected
  assert.deepEqual(names(dialog), ['flgrey', 'flltbrown', 'flwhite', 'ltgrey']);
  assert.deepEqual(selected(dialog), [0]);
  assert.deepEqual(Array.from(items(dialog), (item) => item.lastChild.className), ['icon', 'icon', 'icon', 'icon']);
  // MMC:380-398: the icon shows the default colour, or loads the default texture's image
  assert.equal(items(dialog)[0].lastChild.style.backgroundColor, '#808080');
  assert.equal(items(dialog)[3].lastChild.style.backgroundColor, undefined);
  assert.equal(images.at(-1).content, tile.getImage());
  images.at(-1).observer.textureUpdated({ src: 'blob:tile' });
  assert.equal(items(dialog)[3].lastChild.style.backgroundImage, "url('blob:tile')");
  images.at(-1).observer.textureError('x');
  assert.equal(items(dialog)[3].lastChild.style.backgroundImage, 'none');
  // MMC:536-595: "Unchanged", the colour button shows the default colour, the slider 0 (no shininess)
  assert.deepEqual(checkedRadio(dialog), ['DEFAULT']);
  assert.equal(dialog.colorButton.getColor(), 0xFF808080);
  assert.equal(slider(dialog).value, '0');
  // MMC:143, :799-808: every control is enabled
  assert.deepEqual([...Object.values(radios(dialog)).map((element) => element.disabled), slider(dialog).disabled], [false, false, false, false, false]);
  assert.equal(dialog.findElement('.color-button').disabled, false);
  assert.equal(dialog.findElement('.texture-button').disabled, false);
  // MMC:776-782: the ticks of the slider, from 0 to 128 in steps of 16
  assert.deepEqual(Array.from(dialog.findElement('#model-materials-shininess-list').children, (option) => option.getAttribute('value')), ['0', '16', '32', '48', '64', '80', '96', '112', '128']);
  // MMC:597-624: the preview is a 250 x 250 canvas that shows the model with the controller's flags, rotation and size, then the materials and the transformations
  const [preview] = previews.slice(-1);
  assert.deepEqual([preview.canvas.width, preview.canvas.height, preview.pitchAndScale], [250, 250, true]);
  assert.deepEqual(preview.calls.map((call) => call[0]), ['setModel', 'materials', 'transformations']);
  assert.equal(preview.calls[0][2], 2);
  assert.deepEqual(preview.calls[0].slice(4), [100, 200, 50]);
  assert.deepEqual(preview.calls[1], ['materials', null]);
  dialog.dispose();
});

test('the radio buttons, the buttons and the slider follow the selected material', () => {
  const given = [null, material('flltbrown', 0xFF336699, null, 0.5), null, material('ltgrey', null, tile, 1)];
  const controller = controllerOf([grey, brown, white, tiled], given);
  const dialog = open(controller);
  // the first material is not changed: "Unchanged"
  assert.deepEqual(checkedRadio(dialog), ['DEFAULT']);
  // the second has a colour (MMC:576-580): "Color", the texture cleared, the colour on the button, the slider at 0.5 * 128
  page.fire(items(dialog)[1], 'click');
  assert.deepEqual([checkedRadio(dialog), controller.textureController.texture, dialog.colorButton.getColor(), slider(dialog).value], [['COLOR'], null, 0xFF336699, '64']);
  assert.deepEqual(selected(dialog), [1]);
  // the fourth has a texture (MMC:558-561): "Texture", the colour button cleared, the texture chosen, the slider at 128
  page.fire(items(dialog)[3], 'click');
  assert.deepEqual([checkedRadio(dialog), controller.textureController.texture === tile, dialog.colorButton.getColor(), slider(dialog).value], [['TEXTURE'], true, null, '128']);
  // the third is not changed (MMC:544-557): "Unchanged" with the default colour on the button, and the texture cleared; the slider is back to 0
  page.fire(items(dialog)[2], 'click');
  assert.deepEqual([checkedRadio(dialog), controller.textureController.texture, dialog.colorButton.getColor(), slider(dialog).value], [['DEFAULT'], null, 0xFFFFFFFF, '0']);
  // neither the first material nor its default has a shininess: the slider is at 0 (MMC:585-587)
  page.fire(items(dialog)[0], 'click');
  assert.equal(slider(dialog).value, '0');
  dialog.dispose();
});

test('a click selects one item, the multi-selection key adds and removes', () => {
  const dialog = open(controllerOf([grey, brown, white]));
  // MMC:436-444: without the key, the clicked item alone
  page.fire(items(dialog)[2], 'click');
  assert.deepEqual(selected(dialog), [2]);
  page.fire(items(dialog)[2], 'click');
  assert.deepEqual(selected(dialog), [2]);
  // MMC:429-435: with it a selected item leaves, any other joins
  page.fire(items(dialog)[0], 'click', { [modifier]: true });
  assert.deepEqual(selected(dialog), [0, 2]);
  page.fire(items(dialog)[2], 'click', { [modifier]: true });
  assert.deepEqual(selected(dialog), [0]);
  // the key of the other system does nothing
  page.fire(items(dialog)[1], 'click', { [modifier === 'ctrlKey' ? 'metaKey' : 'ctrlKey']: true });
  assert.deepEqual(selected(dialog), [1]);
  dialog.dispose();
});

test('a choice changes every selected material and OK gives the controller the result', () => {
  const controller = controllerOf([grey, brown, white], [null, material('flltbrown', 0xFF111111, null, 0.25), null]);
  const dialog = open(controller);
  page.fire(items(dialog)[1], 'click', { [modifier]: true });
  assert.deepEqual(selected(dialog), [0, 1]);
  // "Invisible" (MMC:698-704): the colour 0 on both selected, the brown one keeps its shininess
  clickRadio(dialog, 'INVISIBLE');
  assert.deepEqual(selected(dialog), [0, 1], 'the selection stays through the list being made again');
  assert.deepEqual(names(dialog), ['flgrey', 'flltbrown', 'flwhite']);
  // MMC:393-395: an invisible material has no icon colour
  assert.equal(items(dialog)[0].lastChild.style.backgroundColor, undefined);
  okOf(dialog).click();
  assert.deepEqual(controller.set, [[['flgrey', 0, null, null], ['flltbrown', 0, null, 0.25], null]]);
  // the preview is told at each change (MMC:618-620)
  assert.deepEqual(previews.at(-1).calls.at(-1), ['materials', [['flgrey', 0, null], ['flltbrown', 0, 0.25], null]]);
  // "Unchanged" (MMC:690-696) puts them back: nothing is left changed, so the controller gets null
  const second = controllerOf([grey, brown], [material('flgrey', 0), null]);
  const other = open(second);
  clickRadio(other, 'DEFAULT');
  okOf(other).click();
  assert.deepEqual(second.set, [null]);
  dialog.dispose();
  other.dispose();
});

test('the colour and the texture are chosen with their buttons or their radio buttons', () => {
  const controller = controllerOf([grey, brown, tiled]);
  const dialog = open(controller);
  // MMC:716-727: a colour chosen with the button checks "Color" and applies; the model's own colour changes nothing, as MMC:710 compares it
  dialog.colorButton.setColor(0xFF336699);
  dialog.colorButton.observer.colorChanged(0xFF336699);
  assert.deepEqual(checkedRadio(dialog), ['COLOR']);
  okOf(dialog).click();
  assert.deepEqual(controller.set, [[['flgrey', 0xFF336699, null, null], null, null]]);
  // the same colour as the model's: no colour is stored
  const again = controllerOf([grey, brown]);
  const dialogTwo = open(again);
  dialogTwo.colorButton.setColor(0xFF808080);
  dialogTwo.colorButton.observer.colorChanged(0xFF808080);
  okOf(dialogTwo).click();
  assert.deepEqual(again.set, [null]);
  // no colour (the colour dialog cancelled): nothing happens
  const none = controllerOf([grey]);
  const dialogThree = open(none);
  dialogThree.colorButton.observer.colorChanged(null);
  assert.deepEqual(checkedRadio(dialogThree), ['DEFAULT']);
  // MMC:728-733: a click on "Color" applies the button's colour
  const clicked = controllerOf([brown]);
  const dialogFour = open(clicked);
  dialogFour.colorButton.setColor(0xFF010203);
  clickRadio(dialogFour, 'COLOR');
  okOf(dialogFour).click();
  assert.deepEqual(clicked.set, [[['flltbrown', 0xFF010203, null, null]]]);
  // MMC:758-766: a texture chosen in the controller checks "Texture" and applies
  const wood = texture('wood');
  const withTexture = controllerOf([grey, brown]);
  const dialogFive = open(withTexture);
  withTexture.textureController.setTexture(wood);
  assert.deepEqual(checkedRadio(dialogFive), ['TEXTURE']);
  okOf(dialogFive).click();
  assert.deepEqual(withTexture.set, [[['flgrey', null, wood, null], null]]);
  // MMC:753-757: a click on "Texture" applies the controller's texture
  const clickedTexture = controllerOf([grey]);
  const dialogSix = open(clickedTexture);
  clickedTexture.textureController.texture = wood;
  clickRadio(dialogSix, 'TEXTURE');
  okOf(dialogSix).click();
  assert.deepEqual(clickedTexture.set, [[['flgrey', null, wood, null]]]);
  // a texture cleared in the controller does nothing
  clickedTexture.textureController.setTexture(null);
  assert.deepEqual(checkedRadio(dialogSix), ['TEXTURE']);
  for (const one of [dialog, dialogTwo, dialogThree, dialogFour, dialogFive, dialogSix]) one.dispose();
});

test('selecting a material whose default has a texture leaves "Texture" checked, as the base\'s listener does', () => {
  // MMC:545-552 then :758-766: the selection listener checks "Unchanged" and gives the controller the default texture; the controller's TEXTURE listener checks "Texture" and
  // applies it, which stores nothing because it is the default's own: the base shows "Texture" and the material is not changed
  const controller = controllerOf([tiled, grey]);
  const dialog = open(controller);
  assert.deepEqual(checkedRadio(dialog), ['TEXTURE']);
  assert.equal(controller.textureController.texture, tile);
  okOf(dialog).click();
  assert.deepEqual(controller.set, [null]);
  dialog.dispose();
});

test('the slider changes the shininess of every selected material', () => {
  const controller = controllerOf([grey, brown, white], [material('flgrey', 0xFF222222), null, null]);
  const dialog = open(controller);
  page.fire(items(dialog)[2], 'click', { [modifier]: true });
  // MMC:783-795: the slider's value divided by 128, the colour kept
  slider(dialog).value = '64';
  page.fire(slider(dialog), 'input', {}, '');
  assert.deepEqual(selected(dialog), [0, 2]);
  okOf(dialog).click();
  assert.deepEqual(controller.set, [[['flgrey', 0xFF222222, null, 0.5], null, ['flwhite', null, null, 0.5]]]);
  dialog.dispose();
});

test('a material that the model does not have is dropped, and an empty model has nothing to choose', () => {
  // MMC:257-278: the changed materials are those of the model's names; none is left, so nothing is changed
  const unknown = controllerOf([grey], [material('zzz', 0xFF111111)]);
  const dialog = open(unknown);
  okOf(dialog).click();
  assert.deepEqual(unknown.set, [null]);
  dialog.dispose();
  // MMC:130-143, :799-808: no material, no selection, and everything disabled
  const empty = controllerOf([]);
  const emptyDialog = open(empty);
  assert.deepEqual([names(emptyDialog), selected(emptyDialog)], [[], []]);
  assert.deepEqual([...Object.values(radios(emptyDialog)).map((element) => element.disabled), slider(emptyDialog).disabled], [true, true, true, true, true]);
  assert.equal(emptyDialog.findElement('.color-button').disabled, true);
  assert.equal(emptyDialog.findElement('.texture-button').disabled, true);
  emptyDialog.dispose();
});

test('a material\'s name is text, whatever it holds', () => {
  const hostile = material('<img src=x onerror=alert(1)>', 0xFF123456);
  const dialog = open(controllerOf([hostile]));
  const [item] = items(dialog);
  assert.equal(item.childNodes.length, 2);
  assert.equal(item.firstChild.nodeValue, '<img src=x onerror=alert(1)>');
  assert.equal(item.lastChild.tagName, 'DIV');
  dialog.dispose();
  // a material of no name shows nothing (the base set `textContent` to null)
  const unnamed = open(controllerOf([material(null, 0xFF123456)]));
  assert.equal(items(unnamed)[0].firstChild.nodeValue, '');
  unnamed.dispose();
});

test('the selected materials blink in the preview', () => {
  const controller = controllerOf([grey, brown, white], [null, material('flltbrown', 0xFF202020, null, 0.5), null]);
  const dialog = open(controller);
  const [preview] = previews.slice(-1);
  // MMC:216, :146: the first blink comes after 500 ms
  assert.deepEqual(page.timers.map(([, delay]) => delay), [500]);
  preview.calls.length = 0;
  const run = () => page.timers.splice(0)[0][0]();
  // MMC:153-157: the colour first (the first material is selected: halved grey 0x80 is 0x40), and the next step in 100 ms
  run();
  assert.deepEqual(preview.calls, [['materials', [['flgrey', 0xFF404040 | 0, null], ['flltbrown', 0xFF202020, 0.5], null]]]);
  assert.deepEqual(page.timers.map(([, delay]) => delay), [100]);
  // MMC:194-195: then the real look, and the next step in a second
  preview.calls.length = 0;
  run();
  assert.deepEqual(preview.calls, [['materials', [null, ['flltbrown', 0xFF202020, 0.5], null]]]);
  assert.deepEqual(page.timers.map(([, delay]) => delay), [1000]);
  run();
  assert.deepEqual(page.timers.map(([, delay]) => delay), [100]);
  // MMC:209-213, :217-219: a new selection restarts the blink at 101 ms, which is shown for 100 ms like any other delay but 100
  page.timers.length = 0;
  page.fire(items(dialog)[1], 'click');
  assert.deepEqual(page.timers.map(([, delay]) => delay), [101]);
  preview.calls.length = 0;
  run();
  assert.deepEqual(preview.calls, [['materials', [null, ['flltbrown', 0xFF404040 | 0, 0.5], null]]]);
  dialog.dispose();
  // a model of one material does not blink (MMC:151)
  const single = open(controllerOf([grey]));
  const [alone] = previews.slice(-1);
  alone.calls.length = 0;
  run();
  assert.deepEqual(alone.calls, []);
  assert.deepEqual(page.timers.map(([, delay]) => delay), [500]);
  single.dispose();
});

test('a click on the preview selects the material that is picked', () => {
  const dialog = open(controllerOf([grey, brown, material('flgrey', 0xFF111111)]));
  const [preview] = previews.slice(-1);
  // MMC:627-652: nothing is picked, nothing happens
  page.fire(preview.canvas, 'mousedown');
  assert.deepEqual(selected(dialog), [0]);
  // a picked material selects each one of its name (the base's loop did not stop at the first), and only those
  preview.picked = material('flltbrown');
  page.fire(preview.canvas, 'mousedown');
  assert.deepEqual(selected(dialog), [1]);
  preview.picked = material('flgrey');
  page.fire(preview.canvas, 'touchstart');
  assert.deepEqual(selected(dialog), [2]);
  // with the multi-selection key: each material of the name is toggled in turn (both flgrey items: the first, not selected, joins, the second, selected, leaves)
  preview.picked = material('flgrey');
  page.fire(preview.canvas, 'mousedown', { [modifier]: true });
  assert.deepEqual(selected(dialog), [0]);
  preview.picked = material('flltbrown');
  page.fire(preview.canvas, 'mousedown', { [modifier]: true });
  assert.deepEqual(selected(dialog), [0, 1]);
  page.fire(preview.canvas, 'mousedown', { [modifier]: true });
  assert.deepEqual(selected(dialog), [0]);
  page.fire(preview.canvas, 'mousedown', { [modifier]: true });
  assert.deepEqual(selected(dialog), [0, 1], 'toggled on again');
  // a material that is not in the list selects nothing
  preview.picked = material('zzz');
  page.fire(preview.canvas, 'mousedown');
  assert.deepEqual(selected(dialog), [0, 1]);
  dialog.dispose();
});

test('a double click on an item opens the button that holds a colour, or else the texture', () => {
  const controller = controllerOf([grey, tiled, material('plain')]);
  const dialog = open(controller);
  // the colour dialog and the texture dialog the two buttons open are doubles that say they were made
  const clicks = [];
  page.JSColorChooserDialog = class { displayView() { clicks.push('color'); } };
  page.JSTextureDialog = class { setSelectedTexture() {} displayView() { clicks.push('texture'); } };
  // MMC:448-456: the item is selected, then the colour button opens when it shows a colour
  page.fire(items(dialog)[0], 'dblclick');
  assert.deepEqual(clicks, ['color']);
  // on the textured one the colour button is empty and the texture is chosen: the texture button
  page.fire(items(dialog)[1], 'click');
  clicks.length = 0;
  page.fire(items(dialog)[1], 'dblclick');
  assert.deepEqual(clicks, ['texture']);
  // neither: a material with no look of its own on a default with none leaves both buttons as they were, and nothing opens
  page.fire(items(dialog)[2], 'click');
  dialog.colorButton.setColor(null);
  controller.textureController.texture = null;
  page.fire(items(dialog)[2], 'dblclick');
  assert.deepEqual(selected(dialog), [2]);
  assert.deepEqual(clicks, ['texture']);
  dialog.dispose();
});

test('a model that cannot be shown hides the preview, and disposing the dialog stops the blink and releases the buttons', () => {
  const controller = controllerOf([grey, brown]);
  modelState.error = false;
  const dialog = open(controller);
  // MMC:622-624: an error of the preview's model hides the preview panel (the list's load had no error observer: MMC:252-280)
  modelState.loads[1].observer.modelError();
  assert.equal(dialog.findElement("[data-name='preview-panel']").style.visibility, 'hidden');
  // MMC:115-119: the disposer stops the blink and disposes the two buttons; the listeners of the dialog go too
  let stopped = 0;
  const realClear = page.clearTimeout;
  page.clearTimeout = () => { stopped++; };
  const disposed = [];
  for (const [name, component] of [['color', dialog.colorButton], ['texture', dialog.textureComponent]]) {
    const dispose = component.dispose.bind(component);
    component.dispose = () => { disposed.push(name); dispose(); };
  }
  dialog.dispose();
  page.clearTimeout = realClear;
  assert.deepEqual([stopped, disposed], [1, ['color', 'texture']]);
  // a click on the closed dialog's items is not heard any more
  const before = selected(dialog);
  page.fire(items(dialog)[1], 'click');
  assert.deepEqual(selected(dialog), before);
  // a model that is not an URL content is the base's TypeError
  const broken = controllerOf([grey]);
  broken.getModel = () => null;
  assert.throws(() => open(broken), { name: 'TypeError' });
});

test('a template or a view that lacks what the dialog needs is refused', () => {
  const refused = (broken) => {
    templates.set('model-materials-dialog-template', dialogTemplate(broken));
    try {
      assert.throws(() => open(controllerOf([grey])), (error) => error instanceof page.IllegalStateError);
    } finally {
      templates.set('model-materials-dialog-template', dialogTemplate());
    }
  };
  // the list, a radio button that is not an input, a preview that is not a canvas, and a list of ticks that is missing
  for (const broken of ['list', 'radio', 'canvas', 'datalist']) refused(broken);
  // a texture view that is not the page's texture button
  const strange = controllerOf([grey]);
  strange.textureController.getView = () => ({});
  assert.throws(() => open(strange), (error) => error instanceof page.IllegalStateError);
  // a colour or texture button without its button element is a TypeError, as MMC:451 and :454 were
  const dialog = open(controllerOf([grey]));
  dialog.colorButton.findElement = () => null;
  assert.throws(() => page.fire(items(dialog)[0], 'dblclick'), { name: 'TypeError' });
  dialog.dispose();
});

test('with IE or legacy Edge the preview listens to the pointer and the mouse, elsewhere to the touch and the mouse', () => {
  const heard = (canvas) => ['pointerdown', 'touchstart', 'mousedown'].filter((type) => (canvas.listenersOf?.get(type) ?? []).length > 0);
  // MMC:655-658: elsewhere
  const dialog = open(controllerOf([grey]));
  assert.deepEqual(heard(previews.at(-1).canvas), ['touchstart', 'mousedown']);
  dialog.dispose();
  // MMC:650-654: with IE or legacy Edge, when the browser has pointer events
  const real = OperatingSystem.isInternetExplorerOrLegacyEdge;
  OperatingSystem.isInternetExplorerOrLegacyEdge = () => true;
  page.PointerEvent = class PointerEvent {};
  try {
    const ie = open(controllerOf([grey]));
    assert.deepEqual(heard(previews.at(-1).canvas), ['pointerdown', 'mousedown']);
    ie.dispose();
    // without pointer events it is the touch again
    delete page.PointerEvent;
    const noPointer = open(controllerOf([grey]));
    assert.deepEqual(heard(previews.at(-1).canvas), ['touchstart', 'mousedown']);
    noPointer.dispose();
  } finally {
    OperatingSystem.isInternetExplorerOrLegacyEdge = real;
    delete page.PointerEvent;
  }
});
