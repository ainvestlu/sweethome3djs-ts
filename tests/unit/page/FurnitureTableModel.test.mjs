// FurnitureTableModel (sh3djs/src/ui/FurnitureTableModel.ts: what the page's furniture table decides with no DOM; the page-code wave, plan 6, Task 14, ruling P6-B), against the base's
// FurnitureTablePanel.js (git show 78d70cf7:sh3djs/src/FurnitureTablePanel.js, cited FTP:<line>) and Java's FurnitureTable.java (git show bb90e71:sh3d/src/com/eteks/sweethome3d/swing/FurnitureTable.java,
// cited FT:<line>): the columns (FTP:151-257), the expanded groups a home stores (FTP:258-271, 697-702), the sort (FTP:279-292; FT:2842-2865, 2950-2952), the kind and the text of each cell (FTP:624-695;
// FT:1799-2132), the creator (FTP:576-612; FT:1844-1888) and the rows a property change refreshes (FTP:354-394). The sort is checked through the page's JSTreeTable, which applies the descending order
// (ruling I-4 of Task 10, wired in Task 14). The DOM half is run in Chromium by the e2e suite (the ui-* specs, hostile-furniture-currency.spec.ts).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray } from '../support/core.mjs';
import { installUiDom } from '../support/ui-dom.mjs';

const page = loadCore({ stubs: ['document', 'blob', 'template', 'navigator', 'setTimeout'] });
installUiDom(page);
const { FurnitureTableModel, JSTreeTable, UserPreferences, HomePieceOfFurniture, HomeFurnitureGroup, CatalogPieceOfFurniture, BigDecimal, Home } = page;
const ElementPrototype = Object.getPrototypeOf(page.document.createElement('div'));
Object.defineProperties(ElementPrototype, { dataset: { get() { return this.datasetValues ?? (this.datasetValues = {}); } } });
ElementPrototype.remove = function remove() { this.parentNode.removeChild(this); };
page.getComputedStyle = () => ({ display: 'block' });
page.Locales.setDefault('en');

/** A value of the page's realm as one of the test's. */
const plain = (value) => JSON.parse(JSON.stringify(value));
// the preferences the model reads: a length unit, a currency and the titles (the key is the title; a real UserPreferences needs the page's resources)
const preferences = { getLengthUnit: () => page.LengthUnit.CENTIMETER, getCurrency: () => 'EUR', getLocalizedString: (resourceClass, key) => key };
const tablePreferences = new UserPreferences();

function catalog(name, width = 40) {
  return new CatalogPieceOfFurniture(name, null, null, width, 40, 50, 0, true, null, null, [[1, 0, 0], [0, 1, 0], [0, 0, 1]], 0, null, null, 0, 0, 1, false);
}
const pieceOf = (name, width) => new HomePieceOfFurniture(catalog(name, width));

test('columns: the visible properties the table can show, in the home\'s order, with their titles and the widths of FTP:151-246', () => {
  const columns = plain(FurnitureTableModel.columns(['NAME', 'BOGUS', null, 'CATALOG_ID', 'WIDTH', 'LICENSE', 'DESCRIPTION'], preferences));
  assert.deepEqual(columns.map((column) => column.name), ['NAME', 'CATALOG_ID', 'WIDTH', 'LICENSE', 'DESCRIPTION']);
  assert.deepEqual(columns.map((column) => column.defaultWidth), ['14rem', '4rem', undefined, '5rem', '14rem']);
  assert.deepEqual(columns.map((column) => column.label), ['nameColumn', 'catalogIdColumn', 'widthColumn', 'licenseColumn', 'descriptionColumn']);
  // the 23 names of the base, each with a title
  const all = ['CATALOG_ID', 'NAME', 'DESCRIPTION', 'WIDTH', 'DEPTH', 'HEIGHT', 'MOVABLE', 'DOOR_OR_WINDOW', 'COLOR', 'TEXTURE', 'VISIBLE', 'X', 'Y', 'ELEVATION', 'ANGLE',
    'MODEL_SIZE', 'CREATOR', 'LICENSE', 'PRICE', 'VALUE_ADDED_TAX', 'VALUE_ADDED_TAX_PERCENTAGE', 'PRICE_VALUE_ADDED_TAX_INCLUDED', 'LEVEL'];
  const every = plain(FurnitureTableModel.columns(all, preferences));
  assert.deepEqual(every.map((column) => column.name), all);
  assert.ok(every.every((column) => typeof column.label === 'string' && column.label !== ''));
  assert.deepEqual(plain(FurnitureTableModel.columns([], preferences)), []);
});

test('expandedRows and expandedRowsValue: the groups a home stored by version 5000, the numbers only; nothing written when there is nothing and no value yet (FTP:258-271, 697-702)', () => {
  const home = new Home();
  assert.deepEqual(Array.from(FurnitureTableModel.expandedRows(home)), []);
  home.setProperty(FurnitureTableModel.EXPANDED_ROWS_VISUAL_PROPERTY, '0,3,x, 5,');
  assert.deepEqual(Array.from(FurnitureTableModel.expandedRows(home)), [0, 3, 5]);
  home.setVersion(4999);
  assert.deepEqual(Array.from(FurnitureTableModel.expandedRows(home)), []);
  assert.equal(FurnitureTableModel.EXPANDED_ROWS_VISUAL_PROPERTY, 'com.eteks.sweethome3d.SweetHome3D.ExpandedGroups');
  // a value to write: the indices joined; an empty list is "" when a value exists (the groups were all collapsed) and none when it did not
  assert.equal(FurnitureTableModel.expandedRowsValue([2, 4], null), '2,4');
  assert.equal(FurnitureTableModel.expandedRowsValue([2, 4], '1'), '2,4');
  assert.equal(FurnitureTableModel.expandedRowsValue([], '1'), '');
  assert.equal(FurnitureTableModel.expandedRowsValue([], null), null);
  assert.throws(() => FurnitureTableModel.expandedRowsValue(undefined, null), { name: 'TypeError', message: "Cannot read properties of undefined (reading 'join')" });
});

test('sortedColumnOf, pieceOf, nodes and cellKind', () => {
  assert.equal(FurnitureTableModel.sortedColumnOf({ columnName: 'NAME', direction: 'asc' }), 'NAME');
  assert.throws(() => FurnitureTableModel.sortedColumnOf({ direction: 'asc' }), { name: 'TypeError' });
  const piece = pieceOf('A');
  assert.equal(FurnitureTableModel.pieceOf(piece), piece);
  assert.throws(() => FurnitureTableModel.pieceOf({}), { name: 'TypeError' });
  const group = new HomeFurnitureGroup([pieceOf('G1'), pieceOf('G2')], 'Group');
  const nodes = FurnitureTableModel.nodes([piece, group]);
  assert.equal(nodes.length, 2);
  assert.equal(nodes[0].value, piece);
  assert.equal(nodes[0].children, undefined);
  assert.equal(nodes[1].value, group);
  assert.deepEqual(Array.from(nodes[1].children, (node) => node.value.getName()), ['G1', 'G2']);
  // FTP:624-695: the name, the colour, the texture and the three check boxes are cells of their own, the numbers are right-aligned, the rest is text
  const kinds = {};
  for (const name of ['NAME', 'COLOR', 'TEXTURE', 'MOVABLE', 'DOOR_OR_WINDOW', 'VISIBLE', 'WIDTH', 'DEPTH', 'HEIGHT', 'X', 'Y', 'ELEVATION', 'ANGLE', 'MODEL_SIZE', 'PRICE',
    'VALUE_ADDED_TAX_PERCENTAGE', 'VALUE_ADDED_TAX', 'PRICE_VALUE_ADDED_TAX_INCLUDED', 'CATALOG_ID', 'DESCRIPTION', 'CREATOR', 'LICENSE', 'LEVEL']) {
    kinds[name] = FurnitureTableModel.cellKind(name);
  }
  assert.deepEqual([kinds.NAME, kinds.COLOR, kinds.TEXTURE, kinds.MOVABLE, kinds.DOOR_OR_WINDOW, kinds.VISIBLE], ['name', 'color', 'texture', 'boolean', 'boolean', 'boolean']);
  assert.ok(['WIDTH', 'DEPTH', 'HEIGHT', 'X', 'Y', 'ELEVATION', 'ANGLE', 'MODEL_SIZE', 'PRICE', 'VALUE_ADDED_TAX_PERCENTAGE', 'VALUE_ADDED_TAX', 'PRICE_VALUE_ADDED_TAX_INCLUDED'].every((name) => kinds[name] === 'number'));
  assert.ok(['CATALOG_ID', 'DESCRIPTION', 'CREATOR', 'LICENSE', 'LEVEL'].every((name) => kinds[name] === 'text'));
});

test('cellText: a piece of each kind, column by column (FTP:624-695; FT:1799-2132)', () => {
  const text = (piece, column) => FurnitureTableModel.cellText(piece, column, preferences);
  const lamp = pieceOf('Lamp', 123.456);
  lamp.setCatalogId('cat#1');
  lamp.setDescription('A lamp');
  lamp.setLicense('CC0');
  // sizes: the unit's format (centimetres: "#,##0.#", FT:1909-1925), 123.456 is 123.5
  assert.deepEqual(['CATALOG_ID', 'NAME', 'DESCRIPTION', 'LICENSE', 'WIDTH', 'DEPTH', 'HEIGHT', 'X', 'ELEVATION'].map((column) => text(lamp, column)),
    ['cat#1', 'Lamp', 'A lamp', 'CC0', '123.5', '40', '50', '61.7', '0']);
  lamp.setY(-1234.56);
  assert.equal(text(lamp, 'Y'), '-1,234.6');
  // an angle is a whole number of degrees from 0 to 359 (FT:2091-2109): 3 radians are 171.887 degrees
  lamp.setAngle(3);
  assert.equal(text(lamp, 'ANGLE'), '172');
  lamp.setAngle(-Math.PI / 2);
  assert.equal(text(lamp, 'ANGLE'), '270');
  // the model size in KB, at least 1, nothing for 0 or none (FT:2114-2132)
  assert.equal(text(lamp, 'MODEL_SIZE'), '');
  lamp.setModelSize(139580);
  assert.equal(text(lamp, 'MODEL_SIZE'), '140');
  lamp.setModelSize(10);
  assert.equal(text(lamp, 'MODEL_SIZE'), '1');
  lamp.setModelSize(0);
  assert.equal(text(lamp, 'MODEL_SIZE'), '');
  // level (FT:1799-1815), nothing without
  assert.equal(text(lamp, 'LEVEL'), '');
  lamp.setLevel(new page.Level('Planta -1', 0, 12, 250));
  assert.equal(text(lamp, 'LEVEL'), 'Planta -1');
  // colour: "-" with none (the cell shows no swatch), a swatch otherwise; texture and the check boxes have no text
  assert.equal(text(lamp, 'COLOR'), '-');
  lamp.setColor(0xFF00AA);
  assert.equal(text(lamp, 'COLOR'), '');
  assert.deepEqual(['TEXTURE', 'MOVABLE', 'DOOR_OR_WINDOW', 'VISIBLE'].map((column) => text(lamp, column)), ['', '', '', '']);
  // a column the table does not know
  assert.equal(text(lamp, 'BOGUS'), '-');
  // a piece with no name, no description: nothing (textContent = null shows nothing)
  const bare = pieceOf(null, 10);
  assert.deepEqual(['NAME', 'DESCRIPTION', 'CATALOG_ID', 'LICENSE', 'CREATOR'].map((column) => text(bare, column)), ['', '', '', '', '']);
  // a door
  const door = new HomePieceOfFurniture(new CatalogPieceOfFurniture(null, 'Door', null, null, null, null, null, null, null, null, 90, 10, 210, 0, false, true, null, null, false, null, null,
    true, true, true, true, null, null, null, null));
  assert.equal(text(door, 'WIDTH'), '90');
  // a light: the cells of any piece (HomeLight adds light sources, no column)
  const light = new page.HomeLight(new page.CatalogLight(null, 'Light', null, null, null, null, null, null, null, null, 100, 50, 80, 0, false, true, pageArray(page, []), null, null, false, null,
    null, true, true, true, true, null, null, null));
  light.setPrice(new BigDecimal('30'));
  assert.deepEqual(['NAME', 'WIDTH', 'DEPTH', 'HEIGHT', 'PRICE', 'MOVABLE'].map((column) => text(light, column)), ['Light', '100', '50', '80', '€30.00', '']);
  assert.equal(FurnitureTableModel.cellKind('NAME'), 'name');
  // a group: its own size (the group is a piece)
  const group = new HomeFurnitureGroup([pieceOf('G1', 40), pieceOf('G2', 40)], 'Group');
  assert.equal(text(group, 'NAME'), 'Group');
  assert.equal(text(group, 'DEPTH'), '40');
});

test('cellText: the price columns, with the piece\'s currency, else the preferences\', and a currency code that is text, never markup (defect 868)', () => {
  const text = (piece, column) => FurnitureTableModel.cellText(piece, column, preferences);
  const piece = pieceOf('Bed', 40);
  assert.deepEqual(['PRICE', 'VALUE_ADDED_TAX', 'PRICE_VALUE_ADDED_TAX_INCLUDED', 'VALUE_ADDED_TAX_PERCENTAGE'].map((column) => text(piece, column)), ['', '', '', '']);
  piece.setPrice(new BigDecimal('12.50'));
  piece.setValueAddedTaxPercentage(new BigDecimal('0.25'));
  piece.setCurrency('EUR');
  assert.deepEqual(['PRICE', 'VALUE_ADDED_TAX', 'PRICE_VALUE_ADDED_TAX_INCLUDED', 'VALUE_ADDED_TAX_PERCENTAGE'].map((column) => text(piece, column)), ['€12.50', '€3.13', '€15.63', '25']);
  piece.setCurrency('USD');
  assert.equal(text(piece, 'PRICE'), '$12.50');
  // no currency on the piece: the preferences' one
  piece.setCurrency(null);
  const withCurrency = { getCurrency: () => 'EUR', getLengthUnit: () => preferences.getLengthUnit() };
  assert.equal(FurnitureTableModel.cellText(piece, 'PRICE', withCurrency), '€12.50');
  // no currency at all: the format writes the text "null" before the number, as the base's cell did (item 129)
  assert.equal(FurnitureTableModel.cellText(piece, 'PRICE', { getCurrency: () => null, getLengthUnit: () => preferences.getLengthUnit() }), 'null12.50');
  // a code Intl refuses is written before the number as it is, and stays a plain text (the cell sets textContent, FTP:624-695 set innerHTML at 426)
  piece.setCurrency('<img src=x onerror=window.__pwned=1>');
  assert.equal(text(piece, 'PRICE'), '<img src=x onerror=window.__pwned=1>12.50');
});

test('creatorOf: the creator and the creators of its texture or material textures that are not its own (FTP:576-612, FT:1844-1888)', () => {
  const piece = pieceOf('P');
  assert.equal(FurnitureTableModel.creatorOf(piece), null);
  piece.setCreator('Ana');
  assert.equal(FurnitureTableModel.creatorOf(piece), 'Ana');
  const textureOf = (creator) => new page.HomeTexture(new page.CatalogTexture(null, 't' + creator, new page.URLContent('https://x.test/a.png'), 10, 10, creator));
  piece.setTexture(textureOf('Ben'));
  assert.equal(FurnitureTableModel.creatorOf(piece), 'Ana, Ben');
  piece.setTexture(textureOf('Ana'));
  assert.equal(FurnitureTableModel.creatorOf(piece), 'Ana');
  piece.setTexture(textureOf(null));
  assert.equal(FurnitureTableModel.creatorOf(piece), 'Ana');
  // no texture: the textures of the model's materials, each creator once
  piece.setTexture(null);
  const material = (creator) => new page.HomeMaterial('m', null, creator === undefined ? null : textureOf(creator), null);
  piece.setModelMaterials([material('Ben'), null, material('Ben'), material('Cy'), material('Ana'), material(null), material(undefined)]);
  assert.equal(FurnitureTableModel.creatorOf(piece), 'Ana, Ben, Cy');
  // the table shows it
  assert.equal(FurnitureTableModel.cellText(piece, 'CREATOR', preferences), 'Ana, Ben, Cy');
});

test('iconOf: the group icon of the page for a group, the piece\'s own icon otherwise', () => {
  const group = new HomeFurnitureGroup([pieceOf('G1')], 'Group');
  assert.ok(FurnitureTableModel.iconOf(group).getURL().endsWith('resources/groupIcon.png'));
  assert.equal(FurnitureTableModel.iconOf(pieceOf('P')), null);
  const withIcon = new HomePieceOfFurniture(new CatalogPieceOfFurniture('i', 'Chair', null, null, null, null, null, null, new page.URLContent('http://x.test/i.png'), null, null, 40, 40, 50, 0, 0, true, null, null, false, null, null,
    true, true, true, true, null, null, null, null));
  assert.equal(FurnitureTableModel.iconOf(withIcon).getURL(), 'http://x.test/i.png');
});

test('groupsOf: the groups on the way to a piece, innermost first, found in the first group of each list only (FTP:358-371; item 130)', () => {
  const inner = pieceOf('Inner');
  const innerGroup = new HomeFurnitureGroup([inner, pieceOf('Other')], 'Inner group');
  const outerGroup = new HomeFurnitureGroup([pieceOf('Side'), innerGroup], 'Outer group');
  const loose = pieceOf('Loose');
  const second = pieceOf('Second');
  const secondGroup = new HomeFurnitureGroup([second], 'Second group');
  const names = (groups) => Array.from(groups, (group) => group.getName());
  assert.deepEqual(names(FurnitureTableModel.groupsOf([loose], loose)), []);
  assert.deepEqual(names(FurnitureTableModel.groupsOf([loose, innerGroup], inner)), ['Inner group']);
  // nested: the search goes into the first group of each list
  assert.deepEqual(names(FurnitureTableModel.groupsOf([loose, outerGroup], inner)), ['Inner group', 'Outer group']);
  // the base returned after the first group of a list: a piece in a later group is not refreshed
  assert.deepEqual(names(FurnitureTableModel.groupsOf([innerGroup, secondGroup], second)), []);
  assert.deepEqual(names(FurnitureTableModel.groupsOf([], loose)), []);
});

test('rowUpdates: the columns a change of a property refreshes, for the piece and for its groups (FTP:373-393)', () => {
  const updates = (name) => plain(FurnitureTableModel.rowUpdates(name)).map((update) => `${update.groups ? 'groups' : 'piece'}:${update.column}`);
  assert.deepEqual(updates('NAME'), ['piece:NAME']);
  assert.deepEqual(updates('PRICE'), ['piece:PRICE', 'groups:PRICE', 'piece:PRICE_VALUE_ADDED_TAX_INCLUDED', 'groups:PRICE_VALUE_ADDED_TAX_INCLUDED']);
  assert.deepEqual(updates('VALUE_ADDED_TAX_PERCENTAGE'), ['piece:VALUE_ADDED_TAX_PERCENTAGE', 'groups:VALUE_ADDED_TAX_PERCENTAGE', 'piece:PRICE_VALUE_ADDED_TAX_INCLUDED',
    'groups:PRICE_VALUE_ADDED_TAX_INCLUDED', 'groups:VALUE_ADDED_TAX_PERCENTAGE', 'piece:VALUE_ADDED_TAX', 'groups:VALUE_ADDED_TAX']);
  assert.deepEqual(updates('CURRENCY'), ['piece:CURRENCY', 'piece:PRICE', 'groups:PRICE', 'piece:PRICE_VALUE_ADDED_TAX_INCLUDED', 'groups:PRICE_VALUE_ADDED_TAX_INCLUDED']);
});

/** A tree table over `pieces`, sorted as `sort`, as the panel makes it: the model's comparator, the descending order the table's; returns the names in the order of the rows. */
function sortedNames(pieces, sort) {
  const model = {
    columns: [{ name: 'NAME', label: 'Name' }, { name: 'WIDTH', label: 'Width' }],
    renderCell: (value, columnName, cell) => { cell.textContent = FurnitureTableModel.cellText(FurnitureTableModel.pieceOf(value), columnName, preferences); },
    getValueComparator: FurnitureTableModel.comparator,
    selectionChanged() {}, rowDoubleClicked() {}, expandedRowsChanged() {}, sortChanged() {},
    initialState: sort === undefined ? {} : { sort },
  };
  const container = page.document.createElement('div');
  new JSTreeTable(container, tablePreferences, model, FurnitureTableModel.nodes(pieces));
  const body = container.childNodes[0].childNodes[container.childNodes[0].childNodes.length - 1];
  return body.childNodes.map((row) => row.childNodes[0].textContent);
}

test('the sort: per column, ascending and descending, equal pieces keeping their order (Collections.sort is stable, FT:2842-2843; reverseOrder, FT:2950-2952)', () => {
  const b1 = pieceOf('b', 30); const a1 = pieceOf('a', 30); const c1 = pieceOf('c', 10); const a2 = pieceOf('A', 20);
  const pieces = [b1, a1, c1, a2];
  assert.deepEqual(sortedNames(pieces, undefined), ['b', 'a', 'c', 'A']);
  assert.equal(FurnitureTableModel.comparator(undefined), null);
  assert.equal(FurnitureTableModel.comparator({ direction: 'asc' }), null);
  assert.equal(FurnitureTableModel.comparator({ columnName: 'BOGUS', direction: 'asc' }), null);
  assert.equal(typeof FurnitureTableModel.comparator({ columnName: 'NAME', direction: 'desc' }), 'function');
  // by name: Java's Collator puts "a" before "A" (equal at the base level, different at the third)
  assert.deepEqual(sortedNames(pieces, { columnName: 'NAME', direction: 'asc' }), ['a', 'A', 'b', 'c']);
  // descending: the opposite order
  assert.deepEqual(sortedNames(pieces, { columnName: 'NAME', direction: 'desc' }), ['c', 'b', 'A', 'a']);
  // by width: 10, 20, 30 (b, a tied, in the table's order), and descending 30 (b, a still tied in that order, not reversed), 20, 10
  const byWidth = (direction) => sortedNames(pieces, { columnName: 'WIDTH', direction });
  assert.deepEqual(byWidth('asc'), ['c', 'A', 'b', 'a']);
  assert.deepEqual(byWidth('desc'), ['b', 'a', 'A', 'c']);
  // the comparator is the ascending one, over pieces only
  const compare = FurnitureTableModel.comparator({ columnName: 'WIDTH', direction: 'desc' });
  assert.ok(compare(c1, b1) < 0 && compare(b1, c1) > 0 && compare(b1, a1) === 0);
  assert.throws(() => compare({}, b1), { name: 'TypeError' });
});

test('booleanCell: checked as the piece is, the visible box editable for a piece that is a root of the table only (FTP:644-698)', () => {
  const movable = pieceOf('M');
  const inGroup = pieceOf('In');
  const group = new HomeFurnitureGroup([inGroup], 'Group');
  const roots = FurnitureTableModel.nodes([movable, group]);
  const cell = (piece, column) => plain(FurnitureTableModel.booleanCell(piece, column, roots));
  assert.deepEqual(cell(movable, 'VISIBLE'), { checked: true, editable: true });
  assert.deepEqual(cell(group, 'VISIBLE'), { checked: true, editable: true });
  assert.deepEqual(cell(inGroup, 'VISIBLE'), { checked: true, editable: false });
  movable.setVisible(false);
  assert.deepEqual(cell(movable, 'VISIBLE'), { checked: false, editable: true });
  assert.deepEqual(cell(movable, 'MOVABLE'), { checked: true, editable: false });
  assert.deepEqual(cell(movable, 'DOOR_OR_WINDOW'), { checked: false, editable: false });
  assert.equal(FurnitureTableModel.isRoot(roots, movable), true);
  assert.equal(FurnitureTableModel.isRoot(roots, inGroup), false);
});
