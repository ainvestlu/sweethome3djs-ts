// ColorButton, JSColorChooser and JSColorChooserDialog (sh3djs/src/ui/; the page-code wave, plan 6, Task 11), against the base's ColorButton.js
// (git show 78d70cf7:sh3djs/src/ColorButton.js): the button's preview, the chooser's tiles (the RAL colours, the recent colours, the current colour), the custom hexadecimal field and the
// browser's colour input, the dialog that validates on a double click or a double touch of a tile, and the button that stores the chosen colour in the recent ones. What a text or a
// list means is ColorChooserModel's (ColorChooserModel.test.mjs). The DOM is the 'template' stub with tests/unit/support/ui-dom.mjs; the e2e suites (ui-dialogs-home-3.spec.ts and
// ui-look.spec.ts: "the colour and texture pickers") run the three in Chromium.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';
import { installUiDom } from '../support/ui-dom.mjs';

const page = loadCore({ stubs: ['document', 'blob', 'template', 'navigator', 'setTimeout', 'clock'] });
installUiDom(page);
const { ColorButton, JSColorChooser, JSColorChooserDialog, JSDialog, UserPreferences, Locales, OperatingSystem } = page;
Locales.setDefault('en');

// ---- the stub's missing parts: dataset, and the element kinds the code checks
const ElementPrototype = Object.getPrototypeOf(page.document.createElement('div'));
Object.defineProperty(ElementPrototype, 'dataset', { get() {
  const element = this;
  return new Proxy({}, {
    get: (target, name) => element.getAttribute(`data-${String(name)}`) ?? undefined,
    set: (target, name, value) => { element.setAttribute(`data-${String(name)}`, value); return true; },
  });
} });
const kind = (tag) => class { static [Symbol.hasInstance](value) { return value !== null && typeof value === 'object' && value.tagName === tag && !value.hasAttribute('fake'); } };
page.HTMLInputElement = kind('INPUT');
page.HTMLButtonElement = kind('BUTTON');

class StringPreferences extends UserPreferences {
  constructor() {
    super();
    this.recent = [];
    this.stored = [];
  }

  getLocalizedString(resourceClass, resourceKey) { return `${resourceClass}.${resourceKey}`; }
  getRecentColors() { return this.recent; }
  setRecentColors(colors) { this.stored.push(colors); this.recent = colors; }
}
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
const chooserTemplate = (withInput = true) => addTemplate('color-chooser-template',
  make('div', { class: 'picker' }), make('div', { class: 'recent-colors' }),
  make('div', { class: 'custom-color-editor' }, [make('input', withInput ? {} : { fake: '' })]),
  make('div', { class: 'custom-color-preview' }), make('div', { class: 'current-color-preview' }));
chooserTemplate();
addTemplate('color-chooser-dialog-template', make('div', { 'data-name': 'color-chooser' }));
page.document.getElementById = (id) => templates.get(id) ?? null;
const runTimers = () => { for (const [callback] of page.timers.splice(0)) callback(); };
const preferences = new StringPreferences();

// ---- JSColorChooser
test('a chooser makes a tile for each RAL colour, one for each recent colour, and the current colour as its first tile', () => {
  preferences.recent = [0xFF0000, 0x00FF00];
  const target = make('div');
  const chooser = new JSColorChooser(preferences, target);
  assert.equal(target.firstChild, chooser.getHTMLElement());
  assert.ok(chooser.getHTMLElement().className.split(' ').includes('color-chooser'));
  const tiles = chooser.getColorTileElements();
  const picker = chooser.findElement('.picker');
  const recent = chooser.findElement('.recent-colors');
  assert.deepEqual([recent.childNodes.length, tiles.length], [2, picker.childNodes.length + 3]);
  assert.equal(tiles[0], chooser.findElement('.current-color-preview'));
  assert.deepEqual([recent.firstChild.dataset.color, recent.firstChild.style.backgroundColor], ['16711680', '#FF0000']);
  assert.equal(picker.firstChild.style.backgroundColor, '#BEBD7F');
  assert.equal(chooser.getColor(), null);
  // a chooser needs no target
  assert.equal(new JSColorChooser(preferences, null).getHTMLElement().parentNode, null);
});

test('setColor selects the tile of that colour, else shows it in the custom field; a null colour is white', () => {
  preferences.recent = [];
  const chooser = new JSColorChooser(preferences, null);
  const field = chooser.findElement('.custom-color-editor input');
  const preview = chooser.findElement('.custom-color-preview');
  const current = chooser.findElement('.current-color-preview');
  const browserInput = chooser.findElement('.color-input');
  chooser.setColor(0xBEBD7F);
  const tile = chooser.findElement('.picker').firstChild;
  assert.ok(tile.className.includes('selected'));
  assert.equal(chooser.getColor(), 0xBEBD7F);
  assert.deepEqual([field.value, preview.style.backgroundColor, browserInput.value, current.style.backgroundColor, current.dataset.color], ['BEBD7F', '#BEBD7F', '#BEBD7F', '#BEBD7F', String(0xBEBD7F)]);
  chooser.setColor(0x123456);
  assert.equal(chooser.getColor(), 0x123456);
  assert.deepEqual([field.value, preview.style.backgroundColor, browserInput.value], ['123456', '#123456', '#123456']);
  chooser.setColor(null);
  assert.equal(chooser.getColor(), 0xFFFFFF, 'a chooser with no colour selects the white tile, as the base did');
  assert.equal(current.style.backgroundColor, '#FFFFFF');
});

test('the current colour tile, before any colour is set, has no colour', () => {
  const chooser = new JSColorChooser(preferences, null);
  page.fire(chooser.findElement('.current-color-preview'), 'click');
  assert.ok(Number.isNaN(chooser.getColor()));
});

test('a click on a tile selects it and unselects the others', () => {
  const chooser = new JSColorChooser(preferences, null);
  const [first, second] = chooser.findElement('.picker').childNodes;
  page.fire(first, 'click');
  assert.ok(first.className.includes('selected'));
  assert.equal(chooser.getColor(), 0xBEBD7F);
  page.fire(second, 'click');
  assert.ok(!first.className.includes('selected'));
  assert.ok(second.className.includes('selected'));
  assert.equal(chooser.getColor(), 0xC2B078);
  // a click whose target is not an element selects nothing
  page.fire(first, 'click', { currentTarget: null });
  assert.equal(chooser.getColor(), 0xC2B078);
});

test('the custom field takes a typed hexadecimal text, the browser input a picked colour', () => {
  const chooser = new JSColorChooser(preferences, null);
  const field = chooser.findElement('.custom-color-editor input');
  const preview = chooser.findElement('.custom-color-preview');
  const browserInput = chooser.findElement('.color-input');
  field.value = 'A1B2C3';
  page.fire(field, 'input', {}, '');
  assert.deepEqual([chooser.getColor(), preview.style.backgroundColor, browserInput.value], [0xA1B2C3, '#A1B2C3', '#A1B2C3']);
  field.value = 'xyz';
  page.fire(field, 'input', {}, '');
  assert.equal(chooser.getColor(), 0xA1B2C3, 'a text that is not a colour changes nothing');
  browserInput.value = '#00ff80';
  page.fire(browserInput, 'input', {}, '');
  assert.deepEqual([chooser.getColor(), field.value, preview.style.backgroundColor], [0x00FF80, '00FF80', '#00ff80']);
});

test('a browser that is Internet Explorer or legacy Edge has no colour input', () => {
  const original = OperatingSystem.isInternetExplorerOrLegacyEdge;
  OperatingSystem.isInternetExplorerOrLegacyEdge = () => true;
  try {
    const chooser = new JSColorChooser(preferences, null);
    assert.equal(chooser.findElement('.color-input'), null);
    chooser.setColor(0x010203);
    const field = chooser.findElement('.custom-color-editor input');
    field.value = '0A0B0C';
    page.fire(field, 'input', {}, '');
    assert.equal(chooser.getColor(), 0x0A0B0C);
  } finally {
    OperatingSystem.isInternetExplorerOrLegacyEdge = original;
  }
});

test('a template without its parts is refused', () => {
  const kept = templates.get('color-chooser-template');
  try {
    chooserTemplate(false);
    assert.throws(() => new JSColorChooser(preferences, null), /A color chooser has a field for a custom color/);
    addTemplate('color-chooser-template', make('div'));
    assert.throws(() => new JSColorChooser(preferences, null), /A color chooser has an element/);
  } finally {
    templates.set('color-chooser-template', kept);
  }
});

// ---- JSColorChooserDialog
test('a dialog shows a chooser with the colour; a double click or a double touch on a tile validates it', () => {
  const applied = [];
  const dialog = new JSColorChooserDialog(preferences, 'A title', 0xBEBD7F, { applier: (made) => applied.push(made) });
  assert.ok(dialog instanceof JSDialog);
  const classes = dialog.getHTMLElement().className.split(' ');
  assert.ok(classes.includes('color-chooser-dialog') && classes.includes('small'));
  assert.equal(dialog.getSelectedColor(), 0xBEBD7F);
  const tile = dialog.findElement('.picker').firstChild;
  page.fire(tile, 'dblclick');
  assert.deepEqual(applied, [dialog]);
  // a double touch: two touches of the same tile within half a second
  const setNow = (time) => { page.clock.now = time; };
  const touch = (target) => page.fire(target, 'touchstart', {}, '');
  setNow(1000);
  touch(tile);
  assert.equal(applied.length, 1);
  setNow(1100);
  const second = touch(tile);
  assert.deepEqual([applied.length, second.defaultPrevented], [2, true]);
  setNow(5000);
  touch(tile);
  setNow(5100);
  touch(dialog.findElement('.picker').childNodes[1]);
  assert.equal(applied.length, 2, 'two touches on two tiles are no double touch');
  setNow(9000);
  touch(tile);
  assert.equal(applied.length, 2);
  dialog.dispose();
  // no title: none; no colour: white
  const untitled = new JSColorChooserDialog(preferences, undefined, null, { applier: () => {} });
  assert.equal(untitled.getSelectedColor(), 0xFFFFFF);
  assert.equal(new JSColorChooserDialog(preferences, null, null, { applier: () => {} }).getSelectedColor(), 0xFFFFFF);
});

test('a dialog of Internet Explorer without pointer events still has the double touch', () => {
  const original = OperatingSystem.isInternetExplorerOrLegacyEdge;
  OperatingSystem.isInternetExplorerOrLegacyEdge = () => true;
  try {
    const applied = [];
    const dialog = new JSColorChooserDialog(preferences, 'T', null, { applier: (made) => applied.push(made) });
    const tile = dialog.findElement('.picker').firstChild;
    page.clock.now = 20000;
    page.fire(tile, 'touchstart', {}, '');
    page.fire(tile, 'touchstart', {}, '');
    assert.equal(applied.length, 1);
  } finally {
    OperatingSystem.isInternetExplorerOrLegacyEdge = original;
  }
});

test('a dialog of Internet Explorer with pointer events has no double touch', () => {
  const original = OperatingSystem.isInternetExplorerOrLegacyEdge;
  OperatingSystem.isInternetExplorerOrLegacyEdge = () => true;
  page.PointerEvent = {};
  try {
    const applied = [];
    const dialog = new JSColorChooserDialog(preferences, 'T', null, { applier: (made) => applied.push(made) });
    const tile = dialog.findElement('.picker').firstChild;
    page.fire(tile, 'touchstart', {}, '');
    page.fire(tile, 'touchstart', {}, '');
    assert.deepEqual(applied, []);
  } finally {
    OperatingSystem.isInternetExplorerOrLegacyEdge = original;
    delete page.PointerEvent;
  }
});

// ---- ColorButton
test('a button shows its colour in its preview, is enabled or not, and keeps the title of its dialog', () => {
  const button = new ColorButton(preferences);
  const preview = button.getHTMLElement().firstChild.firstChild;
  assert.equal(button.getHTMLElement().tagName, 'SPAN');
  assert.equal(button.getColor(), null);
  button.setColor(0x123456);
  assert.deepEqual([button.getColor(), preview.style.backgroundColor], [0x123456, '#123456']);
  button.setColor(null);
  assert.equal(preview.style.backgroundColor, 'transparent');
  button.setEnabled(false);
  assert.equal(button.getHTMLElement().firstChild.disabled, true);
  button.setEnabled(true);
  assert.equal(button.getHTMLElement().firstChild.disabled, false);
  assert.equal(button.getColorDialogTitle(), undefined);
  button.setColorDialogTitle('Pick');
  assert.equal(button.getColorDialogTitle(), 'Pick');
});

test('a click opens the dialog; its OK sets the colour opaque, keeps it as the first recent colour and tells the observer', () => {
  const shown = [];
  const original = JSDialog.prototype.displayView;
  JSDialog.prototype.displayView = function () { shown.push(this); };
  try {
    preferences.recent = [0x111111];
    preferences.stored = [];
    const told = [];
    const button = new ColorButton(preferences, { colorChanged: (color) => told.push(color) });
    button.setColor(0xBEBD7F);
    button.setColorDialogTitle('Pick');
    button.getHTMLElement().firstChild.click();
    const dialog = shown[0];
    assert.equal(dialog.getSelectedColor(), 0xBEBD7F);
    page.fire(dialog.findElement('.picker').childNodes[1], 'click');
    dialog.validate();
    const chosen = (0xC2B078 | 0xFF000000);
    assert.deepEqual([button.getColor(), told], [chosen, [chosen]]);
    assert.deepEqual([...preferences.stored[0]], [chosen, 0x111111]);
    // the same colour again is already the first: nothing is stored
    button.getHTMLElement().firstChild.click();
    shown[1].validate();
    assert.equal(preferences.stored.length, 1);
    assert.equal(told.length, 2);
    // an observer with no colorChanged, and a button with no observer
    const quiet = new ColorButton(preferences, {});
    quiet.getHTMLElement().firstChild.click();
    shown[2].validate();
    assert.equal(quiet.getColor(), 0xFFFFFFFF | 0, 'the white of the chooser is a colour');
    const alone = new ColorButton(preferences);
    alone.getHTMLElement().firstChild.click();
    shown[3].validate();
    assert.notEqual(alone.getColor(), null);
  } finally {
    JSDialog.prototype.displayView = original;
  }
});
