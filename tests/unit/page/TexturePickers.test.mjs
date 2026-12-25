// JSTextureDialog and TextureChoiceComponent (sh3djs/src/ui/; the page-code wave, plan 6, Task 11), against the base's TextureChoiceComponent.js
// (git show 78d70cf7:sh3djs/src/TextureChoiceComponent.js): the button's preview, the dialog's catalogue list and recent textures, the search, the selection and its transform, the
// import, modify and delete buttons, the catalogue's changes shown in the list, and the question before a texture is deleted (now a dialog of the page, ruling P6-D). What the picker
// decides with no DOM is TextureChoiceModel's (TextureChoiceModel.test.mjs). The DOM is the 'template' stub with tests/unit/support/ui-dom.mjs; the e2e suites (ui-dialogs-home-3.spec.ts,
// hostile-texture-names.spec.ts, texture-recents.spec.ts) run both in Chromium.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';
import { installUiDom } from '../support/ui-dom.mjs';

const page = loadCore({ stubs: ['document', 'blob', 'template', 'navigator', 'setTimeout', 'clock'] });
installUiDom(page);
const { JSTextureDialog, TextureChoiceComponent, JSDialog, UserPreferences, Locales, OperatingSystem, TexturesCatalog, TexturesCategory, CatalogTexture, HomeTexture, URLContent,
  PropertyChangeSupport, TextureManager } = page;
Locales.setDefault('en');
page.window.defaultLocaleLanguageAndCountry = 'en';

// ---- the stub's missing parts: dataset-free, but the element kinds, `select` and `value`/`disabled` as plain properties
const kind = (tag) => class { static [Symbol.hasInstance](value) { return value !== null && typeof value === 'object' && (tag === undefined ? value.nodeType === 1 : value.tagName === tag) && !value.hasAttribute('fake'); } };
page.HTMLInputElement = kind('INPUT');
page.HTMLElement = kind(undefined);
page.HTMLButtonElement = kind('BUTTON');
const ElementPrototype = Object.getPrototypeOf(page.document.createElement('div'));
ElementPrototype.select = function select() { this.selected = true; };

class StringPreferences extends UserPreferences {
  constructor() {
    super();
    this.catalog = new TexturesCatalog();
    this.recent = [];
    this.changes = new PropertyChangeSupport(this);
  }

  getLocalizedString(resourceClass, resourceKey) { return `${resourceClass}.${resourceKey}`; }
  getTexturesCatalog() { return this.catalog; }
  getRecentTextures() { return this.recent; }
  addPropertyChangeListener(name, listener) { this.changes.addPropertyChangeListener(name, listener); }
  removePropertyChangeListener(name, listener) { this.changes.removePropertyChangeListener(name, listener); }
}
const preferences = new StringPreferences();
const texture = (name, url, modifiable = false, creator = null) => new CatalogTexture(name, name, new URLContent(url), 20, 20, creator, modifiable);
const oak = texture('Oak', 'http://x.test/oak.png');
const pine = texture('Pine', 'http://x.test/pine.png', true);
const wood = new TexturesCategory('Wood');
preferences.catalog.add(wood, oak);
preferences.catalog.add(wood, pine);

const make = (tag, attributes = {}, children = []) => {
  const made = page.document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) made.setAttribute(name, value);
  for (const child of children) made.appendChild(child);
  return made;
};
const templates = new Map();
const addTemplate = (id, ...children) => {
  const template = page.document.createElement('template');
  for (const child of children) template.content.appendChild(child);
  templates.set(id, template);
};
const spinnerSpan = (name) => make('span', { 'data-name': name });
const dialogTemplate = (parts = {}) => addTemplate('texture-chooser-dialog-template',
  make('div', { class: 'recent-textures' }),
  make('div', { class: 'texture-catalog-list' }),
  make('div', { class: 'selected-texture-preview' }, [make('div')]),
  spinnerSpan('selected-texture-offset-x'), spinnerSpan('selected-texture-offset-y'), spinnerSpan('selected-texture-angle'), spinnerSpan('selected-texture-scale'),
  make('div', { class: 'texture-search' }, [make('input', parts.input === undefined ? {} : { fake: '' })]),
  make('div', { class: 'imported-textures-panel' }, [make('button', parts.button === undefined ? { import: '' } : { import: '', fake: '' }), make('button', { modify: '' }), make('button', { delete: '' })]));
dialogTemplate();
page.document.getElementById = (id) => templates.get(id) ?? null;
const runTimers = () => { for (const [callback] of page.timers.splice(0)) callback(); };

/** The texture manager as the page loads images: what it answers is the test's. */
const loads = [];
TextureManager.getInstance = () => ({ loadTexture: (content, observer) => loads.push({ content, observer }) });
page.JSDialog.prototype.displayView = function displayView() { page.shownDialogs.push(this); };
page.shownDialogs = [];

/** A texture chooser controller with the calls the view makes. */
function controllerOf(texture = null) {
  const support = new PropertyChangeSupport({});
  const calls = [];
  return {
    texture, calls,
    getDialogTitle() { return 'A title'; },
    getTexture() { return this.texture; },
    setTexture(made) { this.texture = made; calls.push(['set', made]); },
    addRecentTexture(made) { calls.push(['recent', made]); },
    importTexture() { calls.push(['import']); },
    modifyTexture(made) { calls.push(['modify', made]); },
    deleteTexture(made) { calls.push(['delete', made]); },
    addPropertyChangeListener(name, listener) { support.addPropertyChangeListener(name, listener); },
    removePropertyChangeListener(name, listener) { support.removePropertyChangeListener(name, listener); },
    fire(name) { support.firePropertyChange(name, 0, 1); },
  };
}
/** The item of the list that shows the texture of that name. */
const itemOf = (dialog, name) => [...itemsOf(dialog)].find((item) => item.lastChild.nodeValue.endsWith(` - ${name}`));
const itemsOf = (dialog) => dialog.findElement('.texture-catalog-list').childNodes;
const preview = (dialog) => dialog.findElement('.selected-texture-preview').firstChild;
const spinner = (dialog, name) => dialog.findElement(`[data-name='${name}'] input`);

// ---- JSTextureDialog
test('the dialog lists the catalogue as items with an image and a label, the recent textures as items, and selects a clicked item', () => {
  const homeTexture = new HomeTexture(pine);
  preferences.recent = [homeTexture];
  loads.length = 0;
  const controller = controllerOf();
  const dialog = new JSTextureDialog(preferences, controller);
  assert.ok(dialog instanceof JSDialog);
  assert.ok(dialog.getHTMLElement().className.split(' ').includes('texture-chooser-dialog'));
  const items = itemsOf(dialog);
  assert.equal(items.length, 2);
  assert.deepEqual([items[0].firstChild.tagName, items[0].firstChild.src, items[0].lastChild.nodeValue], ['IMG', 'http://x.test/oak.png', 'Wood - Oak']);
  assert.equal(dialog.findElement('.recent-textures').childNodes.length, 1);
  assert.equal(loads.length, 1);
  loads[0].observer.textureUpdated({ src: 'blob:one' });
  assert.equal(dialog.findElement('.recent-textures').firstChild.style.backgroundImage, "url('blob:one')");
  // a click selects the item: the preview shows its image, an item of the catalogue is selected, and a modifiable one can be modified or deleted
  page.fire(items[1], 'click');
  assert.deepEqual([items[1].className.includes('selected'), preview(dialog).style.backgroundImage, dialog.getSelectedCatalogTexture()], [true, "url('http://x.test/pine.png')", pine]);
  const [, modify, remove] = dialog.findElements('.imported-textures-panel button');
  assert.deepEqual([modify.disabled, remove.disabled], [false, false]);
  page.fire(items[0], 'click');
  assert.ok(!items[1].className.includes('selected'));
  assert.deepEqual([modify.disabled, remove.disabled], [true, true]);
  // the scroll to an item that is not in view is made after 10 ms
  const list = dialog.findElement('.texture-catalog-list');
  Object.assign(items[1], { offsetTop: 500 });
  page.measure(items[1], { clientHeight: 20 });
  Object.assign(list, { offsetTop: 0, scrollTop: 0 });
  page.measure(list, { clientHeight: 100 });
  page.fire(items[1], 'click');
  runTimers();
  assert.notEqual(list.scrollTop, 0);
  Object.assign(items[1], { offsetTop: 10 });
  list.scrollTop = 0;
  page.fire(items[1], 'click');
  runTimers();
  assert.equal(list.scrollTop, 0, 'an item in view needs no scroll');
  // a click on a recent texture selects it: an image the manager loads for the preview
  loads.length = 0;
  const recentItem = dialog.findElement('.recent-textures').firstChild;
  page.fire(recentItem, 'click');
  assert.equal(dialog.getSelectedCatalogTexture(), null);
  loads[0].observer.textureUpdated({ src: 'blob:two' });
  assert.equal(preview(dialog).style.backgroundImage, "url('blob:two')");
  loads[0].observer.textureError();
  assert.equal(preview(dialog).style.backgroundImage, 'none');
  // a click whose target is not an element selects nothing
  page.fire(items[0], 'click', { currentTarget: null });
  dialog.dispose();
});

test('an item whose image cannot be read still shows its label; a texture not in any item, and an item with no image, are refused', () => {
  const unreadable = texture('Gone', 'http://x.test/gone.png');
  const original = URLContent.prototype.getStreamURL;
  URLContent.prototype.getStreamURL = function getStreamURL(observer) {
    if (this.getURL().endsWith('gone.png')) observer.urlError('no'); else original.call(this, observer);
  };
  try {
    preferences.catalog.add(wood, unreadable);
    preferences.recent = [];
    const dialog = new JSTextureDialog(preferences, controllerOf());
    const item = itemOf(dialog, 'Gone');
    assert.deepEqual([item.firstChild.tagName, item.firstChild.src, item.lastChild.nodeValue], ['IMG', undefined, 'Wood - Gone']);
    // there is an image, but not its address: the preview shows "undefined" as the base did
    page.fire(item, 'click');
    assert.equal(dialog.getSelectedCatalogTexture(), unreadable);
    assert.equal(preview(dialog).style.backgroundImage, "url('undefined')");
    // an item with no image at all (the image is not there yet)
    item.removeChild(item.firstChild);
    assert.throws(() => page.fire(item, 'click'), { name: 'TypeError' });
    // an element of the list that stands for no texture, and one that stands for a texture of the home: the search refuses both; one that is not an HTMLElement is not an item
    const search = dialog.findElement('.texture-search input');
    const list = dialog.findElement('.texture-catalog-list');
    list.appendChild(make('div', { fake: '' }));
    const bare = make('div');
    list.appendChild(bare);
    assert.throws(() => page.fire(search, 'input', {}, ''), /An item of the list stands for a texture/);
    dialog.textures.set(bare, new HomeTexture(oak));
    assert.throws(() => page.fire(search, 'input', {}, ''), /stands for a catalogue texture/);
    dialog.dispose();
  } finally {
    URLContent.prototype.getStreamURL = original;
    preferences.catalog.delete(unreadable);
  }
});

test('the transform spinners change the selection; setSelectedTexture shows a texture and its transform; none shows no image; OK hands over a home texture and remembers it', () => {
  preferences.recent = [];
  const controller = controllerOf();
  const dialog = new JSTextureDialog(preferences, controller);
  page.fire(itemsOf(dialog)[0], 'click');
  const input = (name, text) => { const field = spinner(dialog, name); page.document.activeElement = field; field.value = text; page.fire(field, 'input', {}, ''); };
  input('selected-texture-offset-x', 'ten');
  input('selected-texture-offset-x', '10');
  input('selected-texture-angle', '90');
  assert.equal(preview(dialog).style.transform, ' rotate(90deg)');
  dialog.validate();
  const made = controller.calls[0][1];
  assert.deepEqual([controller.calls[0][0], Math.fround(made.getXOffset()), made.getAngle() > 1.57, controller.calls[1][0], made.isFittingArea()], ['set', Math.fround(0.1), true, 'recent', false]);
  // a texture of the home that is in the catalogue is selected in the list; its transform is shown
  const known = new HomeTexture(oak, 0.25, 0.5, Math.PI, 2, true, true);
  const second = new JSTextureDialog(preferences, controllerOf(known));
  second.setSelectedTexture(known);
  assert.deepEqual([itemsOf(second)[0].className.includes('selected'), spinner(second, 'selected-texture-offset-x').value, spinner(second, 'selected-texture-scale').value],
    [true, '25', '200']);
  // a texture that is not in the catalogue is loaded by the manager
  loads.length = 0;
  const foreign = new HomeTexture(new CatalogTexture('Other', 'Other', new URLContent('http://x.test/other.png'), 20, 20, null, false));
  second.setSelectedTexture(foreign);
  loads[0].observer.textureUpdated({ src: 'blob:foreign' });
  assert.equal(preview(second).style.backgroundImage, "url('blob:foreign')");
  // no texture: no image
  second.setSelectedTexture(null);
  assert.equal(preview(second).style.backgroundImage, 'none');
  // no texture selected: OK hands over none and remembers nothing
  const none = controllerOf();
  const empty = new JSTextureDialog(preferences, none);
  empty.validate();
  assert.deepEqual(none.calls.map((call) => call[0]), ['set']);
  assert.equal(none.calls[0][1], null);
});

test('the buttons import, modify and delete; the modify and delete ones act on the selected catalogue texture, and on none when it is not one', () => {
  preferences.recent = [];
  const controller = controllerOf();
  const dialog = new JSTextureDialog(preferences, controller);
  const [importButton, modify, remove] = dialog.findElements('.imported-textures-panel button');
  importButton.click();
  modify.click();
  remove.click();
  assert.deepEqual(controller.calls.map((call) => call[0]), ['import']);
  page.fire(itemsOf(dialog)[1], 'click');
  modify.click();
  remove.click();
  assert.deepEqual(controller.calls.slice(1), [['modify', pine], ['delete', pine]]);
});

test('a texture of the home whose catalogue item is gone cannot be selected', () => {
  preferences.recent = [];
  const dialog = new JSTextureDialog(preferences, controllerOf());
  const list = dialog.findElement('.texture-catalog-list');
  list.removeChild(itemOf(dialog, 'Oak'));
  assert.throws(() => dialog.setSelectedTexture(new HomeTexture(oak)), /The list shows no item for the texture/);
});

test('the search hides the items that do not match, and selects its text when it gets the focus', () => {
  preferences.recent = [];
  const dialog = new JSTextureDialog(preferences, controllerOf());
  const search = dialog.findElement('.texture-search input');
  assert.equal(search.placeholder, 'TextureChoiceComponent.searchLabel.text');
  search.value = 'oak';
  page.fire(search, 'input', {}, '');
  assert.deepEqual([...itemsOf(dialog)].map((item) => item.className.includes('hidden')), [false, true]);
  search.value = '';
  page.fire(search, 'input', {}, '');
  assert.deepEqual([...itemsOf(dialog)].map((item) => item.className.includes('hidden')), [false, false]);
  page.fire(search, 'focusin', {}, '');
  runTimers();
  assert.ok(!search.selected, 'an empty search is not selected');
  search.value = 'pi';
  page.fire(search, 'focusin', {}, '');
  runTimers();
  assert.equal(search.selected, true);
});

test('a double click on an item, or a double touch, validates the dialog', () => {
  preferences.recent = [];
  const controller = controllerOf();
  const dialog = new JSTextureDialog(preferences, controller);
  const item = itemsOf(dialog)[0];
  page.fire(item, 'click');
  page.fire(item, 'dblclick');
  assert.equal(controller.calls.length, 2);
  page.clock.now = 1000;
  page.fire(item, 'touchstart', {}, '');
  page.clock.now = 1100;
  const second = page.fire(item, 'touchstart', {}, '');
  assert.deepEqual([controller.calls.length, second.defaultPrevented], [4, true]);
  page.clock.now = 5000;
  page.fire(item, 'touchstart', {}, '');
  page.clock.now = 5100;
  page.fire(itemsOf(dialog)[1], 'touchstart', {}, '');
  assert.equal(controller.calls.length, 4);
  // Internet Explorer without pointer events keeps the double touch; with them it has none
  const original = OperatingSystem.isInternetExplorerOrLegacyEdge;
  OperatingSystem.isInternetExplorerOrLegacyEdge = () => true;
  try {
    const legacyController = controllerOf();
    const legacy = new JSTextureDialog(preferences, legacyController);
    page.clock.now = 30000;
    page.fire(itemsOf(legacy)[0], 'click');
    page.fire(itemsOf(legacy)[0], 'touchstart', {}, '');
    page.fire(itemsOf(legacy)[0], 'touchstart', {}, '');
    assert.equal(legacyController.calls.length, 2, 'no pointer events: the double touch validates');
    page.PointerEvent = {};
    const oldController = controllerOf();
    const old = new JSTextureDialog(preferences, oldController);
    page.fire(itemsOf(old)[0], 'click');
    page.fire(itemsOf(old)[0], 'touchstart', {}, '');
    page.fire(itemsOf(old)[0], 'touchstart', {}, '');
    assert.equal(oldController.calls.length, 0, 'pointer events: no double touch');
  } finally {
    OperatingSystem.isInternetExplorerOrLegacyEdge = original;
    delete page.PointerEvent;
  }
});

test('the list follows the catalogue: an added texture is shown and selected, a deleted one removed and the first selected; the recent ones follow the preferences', () => {
  // its own preferences: the dialogs of the other tests, never disposed, listen to the shared ones
  const own = new StringPreferences();
  const ownWood = new TexturesCategory('Wood');
  const ownOak = texture('Oak', 'http://x.test/oak.png');
  const ownPine = texture('Pine', 'http://x.test/pine.png', true);
  own.catalog.add(ownWood, ownOak);
  own.catalog.add(ownWood, ownPine);
  const dialog = new JSTextureDialog(own, controllerOf());
  const search = dialog.findElement('.texture-search input');
  search.value = 'zzz';
  const added = texture('Added', 'http://x.test/added.png');
  own.catalog.add(ownWood, added);
  assert.equal(search.value, '');
  assert.equal(itemsOf(dialog).length, 3);
  assert.equal(dialog.getSelectedCatalogTexture(), added);
  page.fire(itemOf(dialog, 'Oak'), 'click');
  own.catalog.delete(added);
  assert.equal(itemsOf(dialog).length, 2);
  assert.equal(dialog.getSelectedCatalogTexture(), ownOak, 'the list is selected at its first item');
  // every texture deleted: the list is empty and the selection stays: the last texture selected, the one that was left when the first was deleted
  const lone = new JSTextureDialog(own, controllerOf());
  const kept = [ownOak, ownPine];
  for (const one of kept) own.catalog.delete(one);
  assert.equal(itemsOf(lone).length, 0);
  assert.equal(lone.getSelectedCatalogTexture(), ownPine);
  for (const one of kept) own.catalog.add(ownWood, one);
  // the recent textures change
  loads.length = 0;
  own.recent = [new HomeTexture(ownOak), new HomeTexture(ownPine)];
  own.changes.firePropertyChange('RECENT_TEXTURES', 0, 1);
  assert.equal(dialog.findElement('.recent-textures').childNodes.length, 2);
  const [firstRecent, secondRecent] = dialog.findElement('.recent-textures').childNodes;
  loads[0].observer.textureError();
  loads[1].observer.textureUpdated({ src: 'blob:b' });
  assert.equal(secondRecent.style.backgroundImage, "url('blob:b')");
  assert.equal(firstRecent.style.backgroundImage, undefined);
  assert.deepEqual([...dialog.findElement('.recent-textures').childNodes], [secondRecent]);
  // once disposed the dialog no longer listens to the catalogue
  dialog.dispose();
  const after = texture('After', 'http://x.test/after.png');
  own.catalog.add(ownWood, after);
  assert.equal(itemsOf(dialog).length, 2);
  own.catalog.delete(after);
});

test('a template without its parts is refused', () => {
  const kept = templates.get('texture-chooser-dialog-template');
  try {
    addTemplate('texture-chooser-dialog-template', make('div'));
    assert.throws(() => new JSTextureDialog(preferences, controllerOf()), /A texture dialog has an element/);
    dialogTemplate({ input: 'fake' });
    assert.throws(() => new JSTextureDialog(preferences, controllerOf()), /A texture dialog has an input/);
    dialogTemplate({ button: 'fake' });
    assert.throws(() => new JSTextureDialog(preferences, controllerOf()), /A texture dialog has a button/);
  } finally {
    templates.set('texture-chooser-dialog-template', kept);
  }
});

// ---- TextureChoiceComponent
test('a button shows the texture of the controller, follows it, and is enabled or not', () => {
  loads.length = 0;
  const controller = controllerOf();
  const component = new TextureChoiceComponent(preferences, controller);
  const button = component.getHTMLElement().firstChild;
  const shown = button.firstChild;
  assert.equal(component.getHTMLElement().tagName, 'SPAN');
  assert.equal(shown.style.backgroundImage, 'none');
  controller.texture = new HomeTexture(oak);
  controller.fire('TEXTURE');
  loads[0].observer.textureUpdated({ src: 'blob:oak' });
  assert.equal(shown.style.backgroundImage, "url('blob:oak')");
  const logged = [];
  page.console = { log: (...parts) => logged.push(parts) };
  loads[0].observer.textureError('broken');
  delete page.console;
  assert.deepEqual(logged, [['Image cannot be loaded', 'broken']]);
  component.setEnabled(false);
  assert.equal(button.disabled, true);
  component.setEnabled(true);
  assert.equal(button.disabled, false);
});

test('a click opens the dialog, with the controller\'s texture selected when there is one', () => {
  page.shownDialogs.length = 0;
  preferences.recent = [];
  const without = new TextureChoiceComponent(preferences, controllerOf());
  without.getHTMLElement().firstChild.click();
  assert.ok(page.shownDialogs[0] instanceof JSTextureDialog);
  assert.equal(page.shownDialogs[0].getSelectedCatalogTexture(), null);
  const withTexture = new TextureChoiceComponent(preferences, controllerOf(new HomeTexture(oak)));
  withTexture.getHTMLElement().firstChild.click();
  assert.equal(page.shownDialogs[1].getSelectedCatalogTexture(), oak);
});

test('the delete question is a dialog of the page that answers false at once, asks for the selected catalogue texture, and deletes it on "Delete"', () => {
  page.shownDialogs.length = 0;
  preferences.recent = [];
  const component = new TextureChoiceComponent(preferences, controllerOf());
  // no dialog open, or no catalogue texture selected: nothing to ask
  assert.equal(component.confirmDeleteSelectedCatalogTexture(), false);
  component.getHTMLElement().firstChild.click();
  assert.equal(component.confirmDeleteSelectedCatalogTexture(), false);
  assert.equal(page.shownDialogs.length, 1);
  page.fire(itemOf(page.shownDialogs[0], 'Pine'), 'click');
  assert.equal(component.confirmDeleteSelectedCatalogTexture(), false);
  const question = page.shownDialogs[1];
  assert.equal(question.findElement('.dialog-ok-button').textContent, 'TextureChoiceComponent.confirmDeleteSelectedCatalogTexture.delete');
  assert.equal(question.findElement('.dialog-cancel-button').textContent, 'TextureChoiceComponent.confirmDeleteSelectedCatalogTexture.cancel');
  assert.ok(question.findElement('.dialog-body').textContent.includes('TextureChoiceComponent.confirmDeleteSelectedCatalogTexture.message'));
  question.validate();
  assert.deepEqual([...preferences.catalog.getCategories()[0].getTextures().map((one) => one.getName())], ['Oak']);
  preferences.catalog.add(wood, pine);
});

test('the component lets go of a disposed dialog, and keeps the one opened after it', () => {
  page.shownDialogs.length = 0;
  preferences.recent = [];
  const component = new TextureChoiceComponent(preferences, controllerOf());
  component.getHTMLElement().firstChild.click();
  const [first] = page.shownDialogs;
  page.fire(itemOf(first, 'Pine'), 'click');
  first.dispose();
  assert.equal(component.textureDialog, null);
  assert.equal(component.confirmDeleteSelectedCatalogTexture(), false);
  assert.equal(page.shownDialogs.length, 1, 'nothing to ask: the dialog is gone');
  // a second dialog is opened, then the first is disposed again: the second stays
  component.getHTMLElement().firstChild.click();
  component.getHTMLElement().firstChild.click();
  const [, second, third] = page.shownDialogs;
  second.dispose();
  assert.equal(component.textureDialog, third);
  third.dispose();
  assert.equal(component.textureDialog, null);
});

test('a question without its OK or Cancel button is refused', () => {
  page.shownDialogs.length = 0;
  preferences.recent = [];
  const component = new TextureChoiceComponent(preferences, controllerOf());
  component.getHTMLElement().firstChild.click();
  page.fire(itemOf(page.shownDialogs[0], 'Pine'), 'click');
  const original = JSDialog.prototype.findElement;
  for (const missing of ['.dialog-ok-button', '.dialog-cancel-button']) {
    JSDialog.prototype.findElement = function findElement(query) { return query === missing ? null : original.call(this, query); };
    try {
      assert.throws(() => component.confirmDeleteSelectedCatalogTexture(), new RegExp(`A dialog has the button \\${missing}`));
    } finally {
      JSDialog.prototype.findElement = original;
    }
  }
});
