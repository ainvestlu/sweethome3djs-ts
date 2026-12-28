// FurnitureCatalogListPanel (sh3djs/src/ui/FurnitureCatalogListPanel.ts: the DOM half of the furniture catalogue list; the page-code wave, plan 6, Task 14), against the base's
// FurnitureCatalogListPanel.js (git show 78d70cf7:sh3djs/src/FurnitureCatalogListPanel.js, cited FCL:<line>): the list, the category selector and the search field (FCL:30-160), the
// categories and pieces a filter leaves (FCL:277-312), the selection by mouse and touch (FCL:160-212, 420-475), the change of the catalogue (FCL:200-275), the tooltip (FCL:477-577) and
// the disposal (FCL:580-594). What the panel decides with no DOM is CatalogListModel's (CatalogListModel.test.mjs). The DOM is the 'template' stub with tests/unit/support/ui-dom.mjs; the
// catalogue, the controller, the preferences and the texture manager are doubles, and the e2e suite (import-furniture-catalog.spec.ts, the ui-* specs) runs the real page in Chromium.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';
import { installUiDom } from '../support/ui-dom.mjs';

const page = loadCore({ stubs: ['document', 'blob', 'template', 'navigator', 'setTimeout'] });
installUiDom(page);
const { FurnitureCatalogListPanel, UserPreferences, TextureManager, URLContent, CollectionEvent, OperatingSystem } = page;
page.Locales.setDefault('en');
const ElementPrototype = Object.getPrototypeOf(page.document.createElement('div'));
// what the panel reads of an element that the stub does not have: a value, the options and the selected index of a select, scrolling and blurring
const blurred = [];
const scrolled = [];
Object.defineProperties(ElementPrototype, {
  value: { get() { return this.valueStore ?? ''; }, set(v) { this.valueStore = v; } },
  options: { get() { return this.childNodes.filter((child) => child.tagName === 'OPTION'); } },
  selectedIndex: { get() { return this.selectedStore ?? 0; }, set(v) { this.selectedStore = v; } },
  text: { get() { return this.textContent; }, set(v) { this.textContent = v; } },
  placeholder: { get() { return this.getAttribute('placeholder'); }, set(v) { this.setAttribute('placeholder', v); } },
});
Object.assign(ElementPrototype, {
  blur() { blurred.push(this); },
  select() { this.selectedAll = true; },
  scrollIntoView(options) { scrolled.push([this, options]); },
});
page.HTMLInputElement = class { static [Symbol.hasInstance](value) { return value !== null && typeof value === 'object' && value.tagName === 'INPUT'; } };
const scrollsTo = [];
page.scrollTo = (x, y) => scrollsTo.push([x, y]);
page.document.body.scrollTop = 0;

// timers that can be cleared: id -> [callback, delay]
let timerId = 0;
const timers = new Map();
page.setTimeout = (callback, delay) => { timers.set(++timerId, [callback, delay]); return timerId; };
page.clearTimeout = (id) => { timers.delete(id); };
const runTimers = (delay) => { for (const [id, [callback, wanted]] of [...timers]) if (delay === undefined || wanted === delay) { timers.delete(id); callback(); } };

class StringPreferences extends UserPreferences {
  listeners = [];
  getLocalizedString(resourceClass, key, ...parameters) { return key === 'searchLabel.text' ? 'Search:' : `${key}${parameters.length > 0 && parameters[0] !== undefined ? `(${[].concat(parameters[0]).join(',')})` : ''}`; }
  getLengthUnit() { return page.LengthUnit.CENTIMETER; }
  addPropertyChangeListener(name, listener) { this.listeners.push([name, listener]); }
  removePropertyChangeListener(name, listener) { this.listeners = this.listeners.filter((one) => one[1] !== listener); }
}

const imageOf = (url) => { const image = page.document.createElement('img'); image.setAttribute('src', url); image.src = url; return image; };
const iconLoads = [];
let iconAnswer = (content, observer) => observer.textureUpdated(imageOf(content.getURL()));
TextureManager.getInstance = () => ({ loadTexture: (content, observer) => { iconLoads.push(content.getURL()); iconAnswer(content, observer); } });

function piece(name, { tags = [], creator = null, modelSize = null, icon = new URLContent(`http://x.test/${name}.png`), id = null } = {}) {
  return { getId: () => id, getName: () => name, getTags: () => tags, getCreator: () => creator, getWidth: () => 100, getDepth: () => 60, getHeight: () => 80, getModelSize: () => modelSize, getIcon: () => icon,
    category: null, getCategory() { return this.category; } };
}
function categoryOf(name, ...pieces) {
  const category = { getName: () => name, furniture: pieces, getFurniture() { return this.furniture; } };
  for (const one of pieces) one.category = category;
  return category;
}

let panelCount = 0;
function makePanel({ categories, selected = [], tabs } = {}) {
  const chair = piece('Chair', { tags: ['seat'], creator: 'Ana', modelSize: 5000 });
  const stool = piece('Stool');
  const bed = piece('Bed');
  const catA = categoryOf('A', chair, stool);
  const catB = categoryOf('B', bed);
  const catalog = { categories: categories ?? [catA, catB], listeners: [], getCategories() { return this.categories; }, addFurnitureListener(listener) { this.listeners.push(listener); } };
  const container = page.document.createElement('div');
  const id = `catalog-${++panelCount}`;
  container.setAttribute('id', id);
  const list = page.document.createElement('div');
  list.setAttribute('class', 'furniture-catalog-list');
  container.appendChild(list);
  page.document.body.appendChild(container);
  page.document.getElementById = (wanted) => (wanted === id ? container : null);
  page.measure(container, { rect: { left: 0, top: 0, width: 300, height: 400, right: 300, bottom: 400 } });
  const told = [];
  const controllerListeners = [];
  const controller = {
    selection: selected,
    getSelectedFurniture() { return this.selection; },
    setSelectedFurniture(pieces) { this.selection = pieces; told.push(Array.from(pieces, (one) => one.getName())); for (const listener of controllerListeners) listener.selectionChanged({}); },
    addSelectionListener(listener) { controllerListeners.push(listener); },
    removeSelectionListener(listener) { controllerListeners.splice(controllerListeners.indexOf(listener), 1); },
  };
  const preferences = new StringPreferences();
  timers.clear();
  const before = page.windowListeners('mousemove').length;
  const panel = new FurnitureCatalogListPanel(id, catalog, preferences, controller, tabs);
  const windowMove = page.windowListeners('mousemove')[before];
  const filterDiv = container.childNodes[tabs === undefined ? 0 : 1];
  const [select, search] = filterDiv.childNodes;
  const entries = () => list.childNodes;
  // an element of a browser shows with `style.display` "" until a filter hides it (the stub has none)
  for (const entry of entries()) entry.style.display ??= '';
  const shownNames = () => entries().filter((one) => one.style.display !== 'none').map((one) => one.childNodes[0] === undefined ? '' : one.textContent.replace(/\s/g, ''));
  return { panel, container, list, catalog, controller, controllerListeners, preferences, select, search, entries, told, windowMove, chair, stool, bed, catA, catB, id, shownNames, filterDiv };
}
const classes = (element) => element.className.split(' ');

test('a panel needs the element of its id and a list inside it (FCL:25-30) and gives its element back', () => {
  page.document.getElementById = () => null;
  assert.throws(() => new FurnitureCatalogListPanel('none', {}, new StringPreferences(), {}), { name: 'TypeError' });
  const empty = page.document.createElement('div');
  page.document.getElementById = () => empty;
  assert.throws(() => new FurnitureCatalogListPanel('none', {}, new StringPreferences(), {}), { name: 'TypeError' });
  const { panel, container } = makePanel();
  assert.equal(panel.getHTMLElement(), container);
});

test('the list holds a label for each category, its pieces with their icons and a separator between categories; the selector and the search field before it (FCL:36-160, 313-390)', () => {
  iconLoads.length = 0;
  const { entries, select, search, filterDiv, container, preferences } = makePanel();
  assert.deepEqual(entries().map((one) => classes(one)[0]), ['furniture-category-label', 'furniture', 'furniture', 'furniture-category-separator', 'furniture-category-label', 'furniture']);
  assert.deepEqual(entries().map((one) => one.textContent), ['A', 'Chair', 'Stool', '', 'B', 'Bed']);
  assert.equal(container.childNodes[0], filterDiv);
  assert.deepEqual(select.options.map((option) => option.value), ['categoryFilterComboBox.noCategory', 'A', 'B']);
  assert.equal(search.getAttribute('placeholder'), 'Search');
  assert.deepEqual(iconLoads, ['http://x.test/Chair.png', 'http://x.test/Stool.png', 'http://x.test/Bed.png']);
  assert.ok(classes(entries()[1].childNodes[1]).includes('furniture-icon'));
  assert.equal(preferences.listeners[0][0], 'LANGUAGE');
  // an icon that cannot load is logged, the piece stays
  const logged = [];
  const log = page.console;
  page.console = { log: (...parts) => logged.push(parts[0]) };
  iconAnswer = (content, observer) => observer.textureError(new Error('x'));
  makePanel();
  assert.deepEqual(logged.slice(0, 1), ['Image cannot be loaded']);
  page.console = log;
  iconAnswer = (content, observer) => observer.textureUpdated(imageOf(content.getURL()));
});

test('the language changes the placeholder and the "no category" option (FCL:130-160)', () => {
  const { preferences, select, search } = makePanel();
  preferences.getLocalizedString = (resourceClass, key) => (key === 'searchLabel.text' ? 'Buscar:' : 'Todas');
  preferences.listeners[0][1]();
  assert.equal(search.getAttribute('placeholder'), 'Buscar');
  assert.equal(select.options[0].text, 'Todas');
  assert.equal(select.options[0].value, 'Todas');
});

test('the category choice and the search leave the matching pieces, and their labels when more than one category shows (FCL:277-312)', () => {
  const { entries, select, search } = makePanel();
  const display = () => entries().map((one) => one.style.display ?? '');
  // category B alone: its piece, no label, no separator
  select.selectedIndex = 2;
  select.dispatch('change');
  assert.deepEqual(display(), ['none', 'none', 'none', 'none', 'none', '']);
  // all categories, a search: only the matching piece and the labels
  select.selectedIndex = 0;
  search.value = 'chair';
  search.dispatch('input');
  assert.deepEqual(display(), ['', '', 'none', '', 'none', 'none']);
  // nothing found
  search.value = 'zzz';
  search.dispatch('input');
  assert.deepEqual(display(), ['none', 'none', 'none', 'none', 'none', 'none']);
  // back to everything: what the elements showed before is restored
  search.value = '';
  search.dispatch('input');
  assert.deepEqual(display(), ['', '', '', '', '', '']);
});

test('the search field: Escape empties it and filters again, the other keys do not go up the page, the pointer over it or the selector hides the tooltip (FCL:97-160)', () => {
  const { search, select, entries } = makePanel();
  search.value = 'chair';
  search.dispatch('input');
  assert.equal(entries()[2].style.display, 'none');
  const escape = page.fire(search, 'keydown', { keyCode: 27 }, 'Keyboard');
  assert.equal(escape.stopped, false);
  assert.equal(search.value, '');
  assert.equal(entries()[2].style.display, '');
  const other = page.fire(search, 'keydown', { keyCode: 65 }, 'Keyboard');
  assert.equal(other.stopped, true);
  for (const target of [search, select]) assert.equal(page.fire(target, 'mousemove').stopped, true);
  // focus: the field grows, a text already there is selected after a moment and the page scrolls to the list; leaving shrinks it, a text left keeps it half open
  search.value = 'x';
  search.dispatch('focusin');
  assert.deepEqual(classes(search).filter((name) => name !== ''), ['expanded']);
  search.dispatch('focusin');
  runTimers(100);
  assert.equal(search.selectedAll, true);
  assert.equal(scrollsTo.length > 0, true);
  search.dispatch('focusout');
  assert.deepEqual(classes(search).filter((name) => name !== ''), ['partly-expanded']);
  search.dispatch('focusout');
  search.dispatch('focusin');
  assert.deepEqual(classes(search).filter((name) => name !== ''), ['expanded']);
  search.value = ' ';
  search.dispatch('focusout');
  assert.deepEqual(classes(search).filter((name) => name !== ''), []);
  // nothing to select in an empty field, and no scrolling when the page did scroll
  search.value = '';
  page.document.body.scrollTop = 40;
  const scrollCount = scrollsTo.length;
  search.dispatch('focusin');
  search.selectedAll = false;
  runTimers(100);
  assert.equal(search.selectedAll, false);
  assert.equal(scrollsTo.length, scrollCount);
  page.document.body.scrollTop = 0;
});

test('a click in the list outside the search field takes the focus out of it (FCL:112-120)', () => {
  const { list, search } = makePanel();
  page.measure(search, { rect: { left: 0, top: 0, width: 100, height: 20, right: 100, bottom: 20 } });
  blurred.length = 0;
  page.fire(list, 'click', { clientX: 50, clientY: 10 });
  assert.deepEqual(blurred, []);
  page.fire(list, 'click', { clientX: 150, clientY: 10 });
  assert.deepEqual(blurred, [search]);
});

test('a press on a piece selects it for the controller, without scrolling to it; another button does nothing (FCL:160-212)', () => {
  const { entries, told } = makePanel();
  scrolled.length = 0;
  page.fire(entries()[1], 'mousedown', { button: 2 });
  assert.deepEqual(told, []);
  page.fire(entries()[1], 'mousedown', { button: 0 });
  assert.deepEqual(told, [['Chair']]);
  assert.deepEqual(entries().map((one) => classes(one).includes('selected')), [false, true, false, false, false, false]);
  assert.deepEqual(scrolled, []);
});

test('the controller selects pieces: the list marks them and scrolls to the first, or waits for a rebuild when a piece is not there yet (FCL:204-226)', () => {
  const { entries, controller, controllerListeners, catalog, chair, bed } = makePanel();
  scrolled.length = 0;
  controller.selection = [bed, chair];
  controllerListeners[0].selectionChanged({});
  assert.deepEqual(entries().map((one) => classes(one).includes('selected')), [false, true, false, false, false, true]);
  assert.equal(scrolled.length, 1);
  assert.equal(scrolled[0][0], entries()[1]);
  assert.equal(scrolled[0][1].block, 'nearest');
  // a piece the list does not hold yet: nothing to scroll to, until the catalogue changes and the list is built again
  const imported = piece('Imported');
  controller.selection = [imported];
  scrolled.length = 0;
  controllerListeners[0].selectionChanged({});
  assert.deepEqual(scrolled, []);
  const catC = categoryOf('C', imported);
  catalog.categories.push(catC);
  for (const listener of catalog.listeners) listener({ getItem: () => imported, getType: () => CollectionEvent.Type.ADD });
  runTimers(0);
  assert.equal(scrolled.length, 1);
  assert.equal(entries().length, 9);
  // an empty selection scrolls to nothing
  controller.selection = [];
  scrolled.length = 0;
  controllerListeners[0].selectionChanged({});
  assert.deepEqual(scrolled, []);
});

test('a touch that ends on a piece selects it and takes the focus; one that ends elsewhere, or with other fingers on the screen, does not (FCL:420-475)', () => {
  const { entries, container, told } = makePanel();
  page.measure(entries()[1], { rect: { left: 0, top: 0, width: 100, height: 20, right: 100, bottom: 20 } });
  page.focused.length = 0;
  const touch = (touches, changed) => page.fire(entries()[1], 'touchend', { touches, changedTouches: changed }, '');
  touch([], [{ clientX: 500, clientY: 500 }]);
  touch([1], [{ clientX: 50, clientY: 10 }]);
  touch([], [{ clientX: 50, clientY: 10 }, { clientX: 1, clientY: 1 }]);
  assert.deepEqual(told, []);
  touch([], [{ clientX: 50, clientY: 10 }]);
  assert.deepEqual(told, [['Chair']]);
  assert.deepEqual(page.focused, [container]);
});

test('IE and legacy Edge: the pointer events do what touch events do, a mouse pointer is left to the mouse events (FCL:430-455)', () => {
  const saved = OperatingSystem.isInternetExplorerOrLegacyEdge;
  OperatingSystem.isInternetExplorerOrLegacyEdge = () => true;
  page.PointerEvent = function PointerEvent() {};
  try {
    const { entries, told } = makePanel();
    page.measure(entries()[1], { rect: { left: 0, top: 0, width: 100, height: 20, right: 100, bottom: 20 } });
    const up = page.fire(entries()[1], 'pointerup', { pointerType: 'mouse', clientX: 50, clientY: 10 }, '');
    assert.equal(up.defaultPrevented, false);
    assert.deepEqual(told, []);
    const touchUp = page.fire(entries()[1], 'pointerup', { pointerType: 'touch', clientX: 50, clientY: 10 }, '');
    assert.equal(touchUp.defaultPrevented, true);
    assert.deepEqual(told, [['Chair']]);
    assert.equal(page.fire(entries()[1], 'pointerdown', { pointerType: 'mouse' }, '').defaultPrevented, false);
    assert.equal(page.fire(entries()[1], 'pointerdown', { pointerType: 'touch' }, '').defaultPrevented, true);
    assert.equal(page.fire(entries()[1], 'mousedown', {}).defaultPrevented, true);
    // no touch listener is added in this mode
    assert.equal(entries()[1].listenersOf.get('touchend'), undefined);
  } finally {
    OperatingSystem.isInternetExplorerOrLegacyEdge = saved;
    page.PointerEvent = undefined;
  }
});

test('a piece added to the catalogue adds its category to the selector in order, a category left empty leaves it; the list is built once for a series of changes (FCL:216-275)', () => {
  const { catalog, select, entries, catA, chair } = makePanel();
  const change = (item, type) => { for (const listener of catalog.listeners) listener({ getItem: () => item, getType: () => type }); };
  // a new category goes between the options by name, or at the end
  const kitchen = piece('Kettle');
  const catK = categoryOf('AK', kitchen);
  catalog.categories.splice(1, 0, catK);
  change(kitchen, CollectionEvent.Type.ADD);
  assert.deepEqual(select.options.map((option) => option.value), ['categoryFilterComboBox.noCategory', 'A', 'AK', 'B']);
  const zoo = piece('Zebra');
  const catZ = categoryOf('Z', zoo);
  catalog.categories.push(catZ);
  change(zoo, CollectionEvent.Type.ADD);
  assert.deepEqual(select.options.map((option) => option.value), ['categoryFilterComboBox.noCategory', 'A', 'AK', 'B', 'Z']);
  // a piece added to a category the selector has: no new option
  const extra = piece('Extra');
  catA.furniture.push(extra);
  extra.category = catA;
  change(extra, CollectionEvent.Type.ADD);
  assert.equal(select.options.length, 5);
  // a piece deleted from a category that stays, and one from a category that left
  change(extra, CollectionEvent.Type.DELETE);
  assert.equal(select.options.length, 5);
  catalog.categories.splice(catalog.categories.indexOf(catZ), 1);
  change(zoo, CollectionEvent.Type.DELETE);
  assert.deepEqual(select.options.map((option) => option.value), ['categoryFilterComboBox.noCategory', 'A', 'AK', 'B']);
  // a category that left and has no option (never shown): nothing to remove
  const ghost = piece('Ghost');
  categoryOf('G', ghost);
  change(ghost, CollectionEvent.Type.DELETE);
  assert.equal(select.options.length, 4);
  // many changes, one rebuild
  assert.equal([...timers.values()].filter(([, delay]) => delay === 0).length, 1);
  runTimers(0);
  assert.equal(entries().length, 10);
  change(chair, CollectionEvent.Type.ADD);
  assert.equal([...timers.values()].filter(([, delay]) => delay === 0).length, 1);
});

test('the tooltip: shown a second after the pointer stops over a piece, with its category, name, dimensions, size and creator, kept inside the window, hidden after 3 seconds, or when the pointer leaves (FCL:477-577)', () => {
  const { windowMove, entries, panel, list } = makePanel();
  assert.equal(panel.toolTipDiv.style.display, 'none');
  page.measure(panel.toolTipDiv, { rect: { x: 110, y: 210, width: 200, height: 120 } });
  // over the panel but on no piece: nothing is shown
  windowMove({ clientX: 10, clientY: 10 });
  windowMove({ clientX: 11, clientY: 11 });
  runTimers(1000);
  assert.equal(panel.toolTipDiv.style.display, 'none');
  // over the chair
  page.fire(entries()[1], 'mousemove');
  windowMove({ clientX: 100, clientY: 200 });
  windowMove({ clientX: 101, clientY: 200 });
  runTimers(1000);
  assert.equal(panel.toolTipDiv.style.display, 'block');
  assert.equal(panel.toolTipDiv.style.left, '111px');
  assert.equal(panel.toolTipDiv.style.top, '210px');
  const lines = panel.toolTipDiv.childNodes[0];
  assert.equal(lines.tagName, 'CENTER');
  const tipText = lines.textContent.replace(/\s+/g, ' ');
  assert.ok(tipText.startsWith('- A -Chair'));
  assert.ok(tipText.includes('tooltipPieceOfFurnitureDimensions') && tipText.includes('tooltipModelSize(5)') && tipText.endsWith('tooltipCreator(Ana)'));
  assert.equal(lines.querySelector('img').src, 'http://x.test/Chair.png');
  // a pointer move with the tooltip shown: still the same piece, the hide timer starts again
  windowMove({ clientX: 102, clientY: 200 });
  assert.equal(panel.toolTipDiv.style.display, 'block');
  // another piece: its tooltip
  page.fire(entries()[2], 'mousemove');
  windowMove({ clientX: 100, clientY: 230 });
  assert.ok(panel.toolTipDiv.childNodes[0].textContent.includes('Stool'));
  // after 3 seconds it goes
  runTimers(3000);
  assert.equal(panel.toolTipDiv.style.display, 'none');
  // outside the panel: forgotten and hidden
  page.fire(entries()[1], 'mousemove');
  windowMove({ clientX: 100, clientY: 200 });
  windowMove({ clientX: 900, clientY: 900 });
  runTimers(1000);
  assert.equal(panel.toolTipDiv.style.display, 'none');
  // leaving the list hides it; a press on a piece too
  page.fire(entries()[1], 'mousemove');
  windowMove({ clientX: 100, clientY: 200 });
  windowMove({ clientX: 101, clientY: 200 });
  runTimers(1000);
  assert.equal(panel.toolTipDiv.style.display, 'block');
  page.fire(list, 'mouseleave');
  assert.equal(panel.toolTipDiv.style.display, 'none');
  windowMove({ clientX: 100, clientY: 200 });
  runTimers(1000);
  page.fire(entries()[1], 'mousedown', { button: 0 });
  assert.equal(panel.toolTipDiv.style.display, 'none');
});

test('a piece whose icon has not loaded has no tooltip (FCL:480-484); a piece with no name or creator shows what it has', () => {
  iconAnswer = () => {};
  const { windowMove, entries, panel } = makePanel();
  page.measure(panel.toolTipDiv, { rect: { x: 0, y: 0, width: 10, height: 10 } });
  page.fire(entries()[1], 'mousemove');
  windowMove({ clientX: 100, clientY: 200 });
  windowMove({ clientX: 101, clientY: 200 });
  runTimers(1000);
  assert.equal(panel.toolTipDiv.style.display, 'none');
  iconAnswer = (content, observer) => observer.textureUpdated(imageOf(content.getURL()));
  // a name that is none shows as nothing
  const nameless = piece(null);
  const cat = categoryOf('N', nameless);
  const second = makePanel({ categories: [cat] });
  page.measure(second.panel.toolTipDiv, { rect: { x: 0, y: 0, width: 10, height: 10 } });
  page.fire(second.entries()[1], 'mousemove');
  second.windowMove({ clientX: 100, clientY: 200 });
  second.windowMove({ clientX: 101, clientY: 200 });
  runTimers(1000);
  assert.equal(second.panel.toolTipDiv.childNodes[0].textContent.startsWith('- N -'), true);
});

test('dispose removes the selection and language listeners, the list, the filter and the tooltip (FCL:580-594)', () => {
  const { panel, controllerListeners, preferences, container, list, filterDiv } = makePanel();
  const tip = panel.toolTipDiv;
  panel.dispose();
  assert.equal(controllerListeners.length, 0);
  assert.equal(preferences.listeners.length, 0);
  assert.equal(list.childNodes.length, 0);
  assert.equal(container.childNodes.includes(filterDiv), false);
  assert.equal(page.document.body.childNodes.includes(tip), false);
});

test('a category with no name shows as the base showed it: "null" in the selector, nothing in its label, last in the selector (FCL:240-241, 337)', () => {
  const unnamed = categoryOf(null, piece('Orphan'));
  const { select, entries, catalog } = makePanel({ categories: [unnamed] });
  assert.deepEqual(select.options.map((option) => option.value), ['categoryFilterComboBox.noCategory', 'null']);
  assert.equal(entries()[0].textContent, '');
  // a piece added to it, then deleted from the catalogue: the option has no name to be found by, so it stays
  const added = piece('Added');
  added.category = unnamed;
  for (const listener of catalog.listeners) listener({ getItem: () => added, getType: () => CollectionEvent.Type.ADD });
  assert.equal(select.options.length, 3);
  catalog.categories.length = 0;
  for (const listener of catalog.listeners) listener({ getItem: () => added, getType: () => CollectionEvent.Type.DELETE });
  assert.equal(select.options.length, 3);
});

// The tabs a host asks for (BackendSettings.catalogTabs): not of the base
const TABS = [{ label: 'Elements', prefix: 'element#' }, { label: 'Decoration', prefix: null }];
function tabbed({ withElements = true, selected } = {}) {
  const sink = piece('Sink', { id: 'element#S1' });
  const hob = piece('Hob', { id: 'element#H1' });
  const vase = piece('Vase', { id: 'x#vase' });
  const lamp = piece('Lamp');
  const kitchen = withElements ? categoryOf('Kitchen', sink, hob, vase) : categoryOf('Kitchen', vase);
  const light = categoryOf('Light', lamp);
  const made = makePanel({ categories: [kitchen, light], tabs: TABS, selected });
  const buttons = made.container.childNodes[0].childNodes;
  const names = () => made.entries().filter((one) => one.style.display !== 'none' && classes(one)[0] === 'furniture').map((one) => one.childNodes[0].textContent);
  const options = () => made.select.options.map((option) => option.value);
  const change = (item, type) => { for (const listener of made.catalog.listeners) listener({ getItem: () => item, getType: () => type }); };
  return { ...made, buttons, names, options, change, sink, hob, vase, lamp, kitchen, light, pressed: () => buttons.map((one) => one.getAttribute('aria-selected')) };
}

test('tabs: each shows its own pieces and categories, the first one that has a piece opens, and a host that asks for none gets none', () => {
  const { container, buttons, names, options, pressed } = tabbed();
  assert.equal(container.childNodes[0].getAttribute('role'), 'tablist');
  assert.deepEqual(buttons.map((one) => one.textContent), ['Elements', 'Decoration']);
  assert.deepEqual(pressed(), ['true', 'false']);
  assert.deepEqual(names(), ['Sink', 'Hob']);
  assert.deepEqual(options(), ['categoryFilterComboBox.noCategory', 'Kitchen']);
  buttons[1].dispatch('click');
  assert.deepEqual(pressed(), ['false', 'true']);
  assert.deepEqual(names(), ['Vase', 'Lamp']);
  assert.deepEqual(options(), ['categoryFilterComboBox.noCategory', 'Kitchen', 'Light']);
  assert.equal(classes(makePanel().container.childNodes[0])[0], '');
  // the pointer over the tabs is not over a piece: the list does not see it
  assert.equal(page.fire(container.childNodes[0], 'mousemove').stopped, true);
});

test('tabs: each keeps its own search and category', () => {
  const { buttons, names, select, search } = tabbed();
  search.value = 'hob';
  search.dispatch('input');
  assert.deepEqual(names(), ['Hob']);
  buttons[1].dispatch('click');
  assert.equal(search.value, '');
  select.selectedIndex = 2;
  select.dispatch('change');
  assert.deepEqual(names(), ['Lamp']);
  buttons[0].dispatch('click');
  assert.equal(search.value, 'hob');
  assert.equal(select.selectedIndex, 0);
  assert.deepEqual(names(), ['Hob']);
  buttons[1].dispatch('click');
  assert.equal(select.selectedIndex, 2);
  assert.deepEqual(names(), ['Lamp']);
});

test('tabs: one without a piece cannot be chosen; pieces that come later enable it, and it opens unless the user chose a tab', () => {
  const { buttons, names, pressed, change, catalog, kitchen, sink, options } = tabbed({ withElements: false });
  assert.deepEqual(pressed(), ['false', 'true']);
  assert.deepEqual(buttons.map((one) => one.disabled), [true, false]);
  sink.category = kitchen;
  kitchen.furniture.push(sink);
  change(sink, CollectionEvent.Type.ADD);
  runTimers(0);
  assert.deepEqual(buttons.map((one) => one.disabled), [false, false]);
  assert.deepEqual(pressed(), ['true', 'false']);
  assert.deepEqual(names(), ['Sink']);
  // the user chose the second: a change of the catalogue leaves it, with its category, and a category that left goes back to all of them
  buttons[1].dispatch('click');
  const [, , light] = options();
  assert.equal(light, 'Light');
  catalog.categories.length = 1;
  change(sink, CollectionEvent.Type.ADD);
  runTimers(0);
  assert.deepEqual(pressed(), ['false', 'true']);
  assert.deepEqual(options(), ['categoryFilterComboBox.noCategory', 'Kitchen']);
  assert.deepEqual(names(), ['Vase']);
});

test('tabs: a category of the chosen tab stays chosen when the catalogue changes, and one that left does not', () => {
  const { buttons, names, select, change, catalog, lamp } = tabbed();
  buttons[1].dispatch('click');
  select.selectedIndex = 2;
  select.dispatch('change');
  change(lamp, CollectionEvent.Type.ADD);
  runTimers(0);
  assert.equal(select.selectedIndex, 2);
  assert.deepEqual(names(), ['Lamp']);
  catalog.categories.length = 1;
  change(lamp, CollectionEvent.Type.DELETE);
  runTimers(0);
  assert.equal(select.selectedIndex, 0);
  assert.deepEqual(names(), ['Vase']);
});

test('tabs: a piece the controller selects opens its tab, and the tabs leave with the panel', () => {
  const { panel, controller, controllerListeners, pressed, vase, entries, container, buttons } = tabbed();
  const bar = container.childNodes[0];
  scrolled.length = 0;
  controller.selection = [vase];
  controllerListeners[0].selectionChanged({});
  assert.deepEqual(pressed(), ['false', 'true']);
  assert.equal(scrolled[0][0], entries()[3]);
  assert.equal(buttons.length, 2);
  panel.dispose();
  assert.equal(container.childNodes.includes(bar), false);
});
