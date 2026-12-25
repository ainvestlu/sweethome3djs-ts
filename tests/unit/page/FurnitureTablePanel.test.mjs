// FurnitureTablePanel (sh3djs/src/ui/FurnitureTablePanel.ts: the DOM half of the home's furniture table; the page-code wave, plan 6, Task 14), against the base's FurnitureTablePanel.js
// (git show 78d70cf7:sh3djs/src/FurnitureTablePanel.js, cited FTP:<line>): the table made over a home, its listeners on the home, its pieces, its groups, its levels and the
// preferences (FTP:90-150, 279-394), what each cell draws (FTP:444-474, 624-695), what the table tells the controller (FTP:279-344), and its disposal (FTP:704-708). What the table decides with
// no DOM is FurnitureTableModel's (FurnitureTableModel.test.mjs). The DOM is the 'template' stub with tests/unit/support/ui-dom.mjs; the texture manager is a double and the e2e suite
// (the ui-* specs, hostile-furniture-currency.spec.ts) runs the real page in Chromium.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';
import { installUiDom } from '../support/ui-dom.mjs';

const page = loadCore({ stubs: ['document', 'blob', 'template', 'navigator', 'setTimeout'] });
installUiDom(page);
const { FurnitureTablePanel, FurnitureTableModel, UserPreferences, HomePieceOfFurniture, HomeFurnitureGroup, CatalogPieceOfFurniture, BigDecimal, Home, Level, TextureManager,
  URLContent, HomeTexture, CatalogTexture } = page;
page.Locales.setDefault('en');
const ElementPrototype = Object.getPrototypeOf(page.document.createElement('div'));
Object.defineProperties(ElementPrototype, { dataset: { get() { return this.datasetValues ?? (this.datasetValues = {}); } } });
ElementPrototype.remove = function remove() { this.parentNode.removeChild(this); };
page.getComputedStyle = () => ({ display: 'block' });
page.HTMLInputElement = class { static [Symbol.hasInstance](value) { return value !== null && typeof value === 'object' && value.tagName === 'INPUT'; } };

class StringPreferences extends UserPreferences {
  listeners = [];
  getLocalizedString(resourceClass, key) { return key; }
  getLengthUnit() { return page.LengthUnit.CENTIMETER; }
  getCurrency() { return 'EUR'; }
  addPropertyChangeListener(listener) { this.listeners.push(listener); }
  removePropertyChangeListener(listener) { this.listeners = this.listeners.filter((one) => one !== listener); }
}
const changeOf = (name) => ({ getPropertyName: () => name });

/** The texture manager double: every load is recorded and answered by `answer`. */
const loads = [];
const imageOf = (url) => { const image = page.document.createElement('img'); image.setAttribute('src', url); image.src = url; return image; };
const errorImage = imageOf('error.png');
let answer = (content, observer) => observer.textureUpdated(imageOf(content.getURL()));
TextureManager.getInstance = () => ({
  loadTexture: (content, width, flag, observer) => { loads.push([content.getURL(), width, flag]); answer(content, observer); },
  getErrorImage: () => errorImage,
});

function catalog(name, width = 40) {
  return new CatalogPieceOfFurniture(name, null, null, width, 40, 50, 0, true, null, null, [[1, 0, 0], [0, 1, 0], [0, 0, 1]], 0, null, null, 0, 0, 1, false);
}
const pieceOf = (name, width) => new HomePieceOfFurniture(catalog(name, width));

const flush = () => { for (const [callback] of page.timers.splice(0)) callback(); };
const plain = (value) => JSON.parse(JSON.stringify(value));
let panelCount = 0;
/** A table panel over a home with a loose piece, a group of two pieces and another loose one; the controller double records what it is told. */
function makePanel({ withController = true, furniture, storesProperty = false } = {}) {
  const container = page.document.createElement('div');
  const id = `table-${++panelCount}`;
  container.setAttribute('id', id);
  page.document.getElementById = (wanted) => (wanted === id ? container : null);
  const home = new Home();
  const loose = pieceOf('Loose', 30);
  const inner1 = pieceOf('Inner1', 10);
  const inner2 = pieceOf('Inner2', 20);
  const group = new HomeFurnitureGroup([inner1, inner2], 'Group');
  const last = pieceOf('Last', 50);
  for (const piece of furniture ?? [loose, group, last]) home.addPieceOfFurniture(piece);
  home.setFurnitureVisibleProperties(['NAME', 'WIDTH', 'PRICE', 'COLOR', 'TEXTURE', 'VISIBLE', 'MOVABLE', 'DOOR_OR_WINDOW', 'DESCRIPTION']);
  const told = [];
  const controller = withController ? {
    setSelectedFurniture: (pieces, flag) => told.push(['select', Array.from(pieces, (piece) => piece.getName()), flag]),
    modifySelectedFurniture: () => told.push(['modify']),
    setHomeProperty: (name, value) => { told.push(['property', name, value]); if (storesProperty) home.setProperty(name, value); },
    sortFurniture: (name) => told.push(['sort', name]),
    toggleSelectedFurnitureVisibility: () => told.push(['toggle']),
  } : null;
  const preferences = new StringPreferences();
  const panel = new FurnitureTablePanel(id, home, preferences, controller);
  const body = () => { const table = container.childNodes[0]; return table.childNodes[table.childNodes.length - 1]; };
  const rows = () => { flush(); return body().childNodes; };
  const cellOf = (rowIndex, columnName) => {
    const names = Array.from(panel.treeTable.model.columns, (column) => column.name);
    return rows()[rowIndex].childNodes[names.indexOf(columnName)];
  };
  return { panel, container, home, preferences, told, rows, cellOf, loose, group, inner1, inner2, last };
}
const classes = (element) => element.className.split(' ');
const names = (rows) => Array.from(rows, (row) => row.childNodes[0].textContent.replace(/^.*?(?=[A-Za-z])/, ''));

test('a panel needs the element of its id (FTP:61-65) and gives it back', () => {
  page.document.getElementById = () => null;
  assert.throws(() => new FurnitureTablePanel('none', new Home(), new StringPreferences(), null), { name: 'TypeError' });
  const { panel, container } = makePanel();
  assert.equal(panel.getHTMLElement(), container);
});

test('the table shows the home\'s furniture: a row per piece, a group above the pieces it holds, with the columns of the home', () => {
  const { rows, panel } = makePanel();
  assert.deepEqual(Array.from(panel.treeTable.model.columns, (column) => column.name), ['NAME', 'WIDTH', 'PRICE', 'COLOR', 'TEXTURE', 'VISIBLE', 'MOVABLE', 'DOOR_OR_WINDOW', 'DESCRIPTION']);
  assert.equal(rows().length, 5);
  assert.deepEqual(names(rows()).map((name) => name.trim()), ['Loose', 'Group', 'Inner1', 'Inner2', 'Last']);
});

test('what each cell draws: a name with its icon, numbers, a colour square, a texture, check boxes (FTP:444-474, 624-695)', () => {
  loads.length = 0;
  const { cellOf, rows, home, loose } = makePanel();
  // the name: an icon span (the group's icon is a page resource, a piece with none gets an empty 15 pixel image), then the name as text
  const nameCell = (rowIndex) => cellOf(rowIndex, 'NAME');
  assert.ok(nameCell(1).className.split(' ').includes('main') && nameCell(1).className.split(' ').includes('name'));
  const groupIcon = nameCell(1).childNodes[0];
  assert.equal(groupIcon.getAttribute('icon'), 'true');
  assert.ok(groupIcon.childNodes[0].getAttribute('src').endsWith('resources/groupIcon.png'));
  assert.equal(nameCell(1).childNodes[1].textContent, 'Group');
  const emptyIcon = nameCell(0).childNodes[0].childNodes[0];
  assert.equal(emptyIcon.tagName, 'IMG');
  assert.equal(emptyIcon.width, 15);
  assert.equal(nameCell(0).childNodes[1].textContent, 'Loose');
  assert.deepEqual(loads.map((load) => load.slice(1)), [[0, false]]);
  // a number is a text with the class number; a hostile name stays text
  assert.equal(cellOf(0, 'WIDTH').textContent, '30');
  assert.ok(cellOf(0, 'WIDTH').className.split(' ').includes('number'));
  loose.setName('<b>x</b>');
  assert.equal(nameCell(0).childNodes[1].textContent, '<b>x</b>');
  // a text column is a text, never markup
  loose.setDescription('<i>d</i>');
  assert.equal(cellOf(0, 'DESCRIPTION').textContent, '<i>d</i>');
  // a colour: no text and no square without one ("-"), a square with one
  assert.equal(cellOf(0, 'COLOR').textContent, '-');
  assert.equal(cellOf(0, 'COLOR').childNodes.length, 1);
  loose.setColor(0xFF00AA);
  assert.equal(cellOf(0, 'COLOR').textContent, '');
  assert.equal(cellOf(0, 'COLOR').childNodes[0].style.backgroundColor, '#FF00AA');
  assert.ok(cellOf(0, 'COLOR').className.split(' ').includes('color'));
  // a texture: a preview square with the texture's image, or the error image when it fails to load
  assert.equal(cellOf(0, 'TEXTURE').childNodes.length, 0);
  assert.ok(cellOf(0, 'TEXTURE').className.split(' ').includes('texture'));
  loose.setTexture(new HomeTexture(new CatalogTexture(null, 'oak', new URLContent('http://x.test/oak.png'), 10, 10, null)));
  assert.equal(cellOf(0, 'TEXTURE').childNodes[0].style.backgroundImage, "url('http://x.test/oak.png')");
  answer = (content, observer) => observer.textureError(new Error('x'));
  loose.setTexture(new HomeTexture(new CatalogTexture(null, 'pine', new URLContent('http://x.test/pine.png'), 10, 10, null)));
  assert.equal(cellOf(0, 'TEXTURE').childNodes[0].style.backgroundImage, "url('error.png')");
  // and the name cell when its icon cannot load: the error image
  const withIcon = new HomePieceOfFurniture(new CatalogPieceOfFurniture('i', 'Chair', null, null, null, null, null, null, new URLContent('http://x.test/i.png'), null, null, 40, 40, 50, 0, 0, true, null, null, false, null, null,
    true, true, true, true, null, null, null, null));
  home.addPieceOfFurniture(withIcon);
  const row = Array.from(rows()).find((one) => one.childNodes[0].textContent.includes('Chair'));
  assert.equal(row.childNodes[0].childNodes[0].childNodes[0].getAttribute('src'), 'error.png');
  answer = (content, observer) => observer.textureUpdated(imageOf(content.getURL()));
});

test('the check boxes: checked as the piece is, the visible one enabled for a piece out of a group only, and a click on it toggles the selection\'s visibility (FTP:644-695)', () => {
  const { cellOf, told, loose } = makePanel();
  const box = (rowIndex, column) => cellOf(rowIndex, column).childNodes[0];
  // rows: Loose, Group, Inner1, Inner2, Last
  assert.equal(box(0, 'VISIBLE').getAttribute('type'), 'checkbox');
  assert.equal(box(0, 'VISIBLE').hasAttribute('disabled'), false);
  assert.equal(box(2, 'VISIBLE').hasAttribute('disabled'), true);
  assert.equal(box(0, 'MOVABLE').hasAttribute('disabled'), true);
  assert.equal(box(0, 'MOVABLE').hasAttribute('checked'), true);
  assert.equal(box(0, 'DOOR_OR_WINDOW').hasAttribute('checked'), false);
  assert.equal(box(0, 'VISIBLE').hasAttribute('checked'), true);
  loose.setVisible(false);
  assert.equal(box(0, 'VISIBLE').hasAttribute('checked'), false);
  assert.ok(cellOf(0, 'VISIBLE').className.split(' ').includes('boolean'));
  box(0, 'VISIBLE').dispatch('click');
  assert.deepEqual(told, [['toggle']]);
  // a table with no controller changes nothing
  const alone = makePanel({ withController: false });
  alone.cellOf(0, 'VISIBLE').childNodes[0].dispatch('click');
  assert.deepEqual(alone.told, []);
});

test('what the table tells the controller: the selection, a double click, the expanded groups and the sort (FTP:279-344)', () => {
  const { panel, told, home, loose, last } = makePanel();
  const model = panel.treeTable.model;
  model.selectionChanged([loose, last]);
  model.rowDoubleClicked(loose);
  assert.deepEqual(told.splice(0), [['select', ['Loose', 'Last'], false], ['modify']]);
  // the expanded groups: written to the home's property, nothing for an empty list when none was ever written (FTP:697-702)
  model.expandedRowsChanged([], [0, 2]);
  assert.deepEqual(told.splice(0), [['property', FurnitureTableModel.EXPANDED_ROWS_VISUAL_PROPERTY, '0,2']]);
  model.expandedRowsChanged([], []);
  assert.deepEqual(told.splice(0), []);
  home.setProperty(FurnitureTableModel.EXPANDED_ROWS_VISUAL_PROPERTY, '0');
  model.expandedRowsChanged([], []);
  assert.deepEqual(told.splice(0), [['property', FurnitureTableModel.EXPANDED_ROWS_VISUAL_PROPERTY, '']]);
  model.sortChanged({ columnName: 'WIDTH', direction: 'desc' });
  assert.deepEqual(told.splice(0), [['sort', 'WIDTH']]);
  assert.throws(() => model.sortChanged({ direction: 'asc' }), { name: 'TypeError' });
  // no controller: nothing is told, and nothing breaks
  const alone = makePanel({ withController: false });
  const aloneModel = alone.panel.treeTable.model;
  aloneModel.selectionChanged([alone.loose]);
  aloneModel.rowDoubleClicked(alone.loose);
  aloneModel.expandedRowsChanged([], [1]);
  aloneModel.sortChanged({ columnName: 'NAME', direction: 'asc' });
  assert.deepEqual(alone.told, []);
  // the state the table starts with: the home's columns, sort and expanded groups
  home.setFurnitureSortedProperty('WIDTH');
  home.setFurnitureDescendingSorted(true);
  assert.deepEqual(plain(panel.treeTable.model.initialState.sort), { columnName: 'WIDTH', direction: 'desc' });
  assert.deepEqual(Array.from(panel.treeTable.model.initialState.expandedRowsIndices), [0]);
});

test('a change of the home sorts the table again, shows other columns, or selects other rows (FTP:90-150)', () => {
  const { panel, home, rows, loose, last } = makePanel();
  const model = panel.treeTable.model;
  home.setFurnitureSortedProperty('WIDTH');
  assert.notEqual(panel.treeTable.model, model);
  assert.deepEqual(names(rows()).map((name) => name.trim()), ['Group', 'Inner1', 'Inner2', 'Loose', 'Last']);
  home.setFurnitureDescendingSorted(true);
  assert.deepEqual(names(rows()).map((name) => name.trim()), ['Last', 'Loose', 'Group', 'Inner2', 'Inner1']);
  home.setFurnitureVisibleProperties(['NAME']);
  assert.deepEqual(Array.from(panel.treeTable.model.columns, (column) => column.name), ['NAME']);
  home.setSelectedItems([loose, last]);
  assert.deepEqual(Array.from(rows(), (row) => row.className.split(' ').includes('selected')), [true, true, false, false, false]);
});

test('a change of a piece refreshes its cells, and those of the groups above it for a price (FTP:354-394)', () => {
  const { home, cellOf, inner1, loose } = makePanel();
  home.setFurnitureVisibleProperties(['NAME', 'PRICE', 'VALUE_ADDED_TAX', 'PRICE_VALUE_ADDED_TAX_INCLUDED', 'VALUE_ADDED_TAX_PERCENTAGE']);
  // rows: Loose, Group, Inner1, Inner2, Last
  inner1.setPrice(new BigDecimal('10'));
  assert.equal(cellOf(2, 'PRICE').textContent, '€10.00');
  inner1.setValueAddedTaxPercentage(new BigDecimal('0.1'));
  assert.equal(cellOf(2, 'VALUE_ADDED_TAX').textContent, '€1.00');
  assert.equal(cellOf(2, 'PRICE_VALUE_ADDED_TAX_INCLUDED').textContent, '€11.00');
  assert.equal(cellOf(1, 'PRICE_VALUE_ADDED_TAX_INCLUDED').textContent, '€11.00');
  inner1.setCurrency('USD');
  assert.equal(cellOf(2, 'PRICE').textContent, '$10.00');
  loose.setName('Renamed');
  assert.equal(cellOf(0, 'NAME').childNodes[1].textContent, 'Renamed');
});

test('a change with no property name refreshes nothing (FTP:354-357)', () => {
  const heard = [];
  const watched = pieceOf('Watched', 10);
  const add = watched.addPropertyChangeListener.bind(watched);
  watched.addPropertyChangeListener = (listener) => { heard.push(listener); add(listener); };
  const { panel } = makePanel({ furniture: [watched] });
  const updated = [];
  panel.treeTable.updateRowData = (value, column) => updated.push([value, column]);
  assert.equal(heard.length, 1);
  heard[0]({ getPropertyName: () => null, getSource: () => watched });
  assert.deepEqual(updated, []);
  heard[0]({ getPropertyName: () => 'NAME', getSource: () => watched });
  assert.deepEqual(updated, [[watched, 'NAME']]);
});

test('pieces added to the home or to a group are listened to, and removed ones are not (FTP:108-135)', () => {
  const { panel, home, rows, last } = makePanel();
  const updated = [];
  panel.treeTable.updateRowData = (value, column) => updated.push([value.getName(), column]);
  const added = pieceOf('Added', 10);
  home.addPieceOfFurniture(added);
  assert.equal(rows().length, 6);
  added.setPrice(new BigDecimal('5'));
  assert.deepEqual(updated.splice(0).map((one) => one.join(':')), ['Added:PRICE', 'Added:PRICE_VALUE_ADDED_TAX_INCLUDED']);
  // a group added with its pieces: its pieces are listened to as well
  const g2 = new HomeFurnitureGroup([pieceOf('G1', 10), pieceOf('G2', 10)], 'G');
  home.addPieceOfFurniture(g2);
  const inside = g2.getFurniture()[0];
  updated.length = 0;
  inside.setPrice(new BigDecimal('7'));
  assert.deepEqual(updated.map((one) => one.join(':')), ['G1:PRICE', 'G1:PRICE_VALUE_ADDED_TAX_INCLUDED']);
  // deleted: no listener left on it, so a change refreshes nothing
  home.deletePieceOfFurniture(last);
  home.deletePieceOfFurniture(g2);
  updated.length = 0;
  last.setPrice(new BigDecimal('9'));
  inside.setPrice(new BigDecimal('9'));
  assert.deepEqual(updated, []);
});

test('a level, added or removed or renamed, makes the rows again (FTP:137-150)', () => {
  const { panel, home } = makePanel();
  let datas = 0;
  const setData = panel.treeTable.setData.bind(panel.treeTable);
  panel.treeTable.setData = (data) => { datas++; setData(data); };
  const level = new Level('Ground', 0, 12, 250);
  home.addLevel(level);
  level.setName('Floor');
  assert.equal(datas, 1);
  home.deleteLevel(level);
  level.setName('Gone');
  assert.equal(datas, 1);
  // a level the home already had is listened to from the start
  const container = page.document.createElement('div');
  container.setAttribute('id', 'with-level');
  page.document.getElementById = () => container;
  const home2 = new Home();
  const early = new Level('Early', 0, 12, 250);
  home2.addLevel(early);
  const panel2 = new FurnitureTablePanel('with-level', home2, new StringPreferences(), null);
  let datas2 = 0;
  const setData2 = panel2.treeTable.setData.bind(panel2.treeTable);
  panel2.treeTable.setData = (data) => { datas2++; setData2(data); };
  early.setName('Renamed');
  assert.equal(datas2, 1);
});

test('a change of the unit or the language draws the table again, another preference does not; dispose removes the listener (FTP:94-100, 704-708)', () => {
  const { panel, preferences } = makePanel();
  const model = panel.treeTable.model;
  const [listener] = preferences.listeners;
  listener(changeOf('UNIT'));
  assert.notEqual(panel.treeTable.model, model);
  const afterUnit = panel.treeTable.model;
  listener(changeOf('LANGUAGE'));
  assert.notEqual(panel.treeTable.model, afterUnit);
  const afterLanguage = panel.treeTable.model;
  listener(changeOf('CURRENCY'));
  assert.equal(panel.treeTable.model, afterLanguage);
  panel.dispose();
  assert.equal(preferences.listeners.length, 0);
  flush();
});

test('expanded groups survive the table being made again: a group opened by a click is stored in the home\'s property and still open after the model is rebuilt (FTP:258-271, 697-702)', () => {
  const { home, rows, told } = makePanel({ storesProperty: true });
  const isOpen = () => !classes(rows()[1]).includes('collapsed');
  const visibleRows = () => Array.from(rows()).filter((row) => row.style.display !== 'none').length;
  assert.equal(isOpen(), false);
  assert.equal(visibleRows(), 3);
  // a click near the left edge of the group's first cell opens it
  page.fire(rows()[1].childNodes[0], 'click', { clientX: 5 });
  assert.equal(isOpen(), true);
  assert.equal(visibleRows(), 5);
  assert.deepEqual(told.filter((one) => one[0] === 'property'), [['property', FurnitureTableModel.EXPANDED_ROWS_VISUAL_PROPERTY, '1']]);
  assert.equal(home.getProperty(FurnitureTableModel.EXPANDED_ROWS_VISUAL_PROPERTY), '1');
  // the model is made again (another column set): the stored index opens the same group
  home.setFurnitureVisibleProperties(['NAME', 'WIDTH']);
  assert.equal(isOpen(), true);
  assert.equal(visibleRows(), 5);
  assert.equal(home.getProperty(FurnitureTableModel.EXPANDED_ROWS_VISUAL_PROPERTY), '1');
  assert.deepEqual(Array.from(FurnitureTableModel.expandedRows(home)), [1]);
  // closed again: the stored value is the empty text, which opens nothing when the model is made again
  page.fire(rows()[1].childNodes[0], 'click', { clientX: 5 });
  assert.equal(home.getProperty(FurnitureTableModel.EXPANDED_ROWS_VISUAL_PROPERTY), '');
  home.setFurnitureVisibleProperties(['NAME']);
  assert.equal(isOpen(), false);
});
