// CatalogListModel (sh3djs/src/ui/CatalogListModel.ts: what the page's furniture catalogue list decides with no DOM; the page-code wave, plan 6, Task 14, ruling P6-B), against the
// base's FurnitureCatalogListPanel.js (git show 78d70cf7:sh3djs/src/FurnitureCatalogListPanel.js, cited FCL:<line>): the search of the list (FCL:63-82), the categories and pieces a
// category choice and a search leave (FCL:277-312), the lines of a tooltip (FCL:539-577), where the tooltip goes (FCL:501-513), where a category's option goes in the selector
// (FCL:216-247) and the points of a rectangle (FCL:112, 169, 441). The DOM half is run in Chromium by the e2e suite (import-furniture-catalog.spec.ts, the ui-* specs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const page = loadCore();
/** A value of the page's realm as one of the test's. */
const plain = (value) => JSON.parse(JSON.stringify(value));
const { CatalogListModel } = page;

/** A piece as the model reads it; its category is set by `categoryOfPieces`. */
function piece(name, { tags = [], creator = null, width = 100, depth = 60, height = 80, modelSize = null } = {}) {
  return { getName: () => name, getTags: () => tags, getCreator: () => creator, getWidth: () => width, getDepth: () => depth, getHeight: () => height, getModelSize: () => modelSize, category: null, getCategory() { return this.category; } };
}
function categoryOf(name, ...pieces) {
  const category = { getName: () => name, getFurniture: () => pieces.slice(0) };
  for (const one of pieces) one.category = category;
  return category;
}
const names = (pieces) => Array.from(pieces, (one) => one.getName());

test('filter: a search keeps the pieces whose name, category, tags or creator hold every word, in any case, with no accents (FCL:63-82)', () => {
  const sofa = piece('Canapé rouge', { tags: ['living', 'salon'], creator: 'Éloïse' });
  const table = piece('Table', { tags: ['dining'] });
  const lamp = piece('Lamp', { creator: null });
  const furniture = categoryOf('Séjour', sofa, table, lamp);
  const all = [sofa, table, lamp];
  // an empty search (also of spaces) keeps everything (FCL:67-68: valueToSearch == "")
  assert.deepEqual(names(CatalogListModel.filter(all, null, '')), ['Canapé rouge', 'Table', 'Lamp']);
  assert.deepEqual(names(CatalogListModel.filter(all, null, '   ')), ['Canapé rouge', 'Table', 'Lamp']);
  // the name, without accents on either side, in any case
  assert.deepEqual(names(CatalogListModel.filter(all, null, 'CANAPE')), ['Canapé rouge']);
  assert.deepEqual(names(CatalogListModel.filter(all, null, 'canapé')), ['Canapé rouge']);
  // the category's name ("Séjour"), a tag, the creator ("Éloïse": 'eloise')
  assert.deepEqual(names(CatalogListModel.filter(all, null, 'sejour')), ['Canapé rouge', 'Table', 'Lamp']);
  assert.deepEqual(names(CatalogListModel.filter(all, null, 'salon')), ['Canapé rouge']);
  assert.deepEqual(names(CatalogListModel.filter(all, null, 'eloise')), ['Canapé rouge']);
  // a piece with no creator has none in its descriptor: "null" is not found (FCL:71-73: only a creator that is not null is joined)
  assert.deepEqual(names(CatalogListModel.filter(all, null, 'null')), []);
  // every word must be found, in any order, across the fields
  assert.deepEqual(names(CatalogListModel.filter(all, null, 'rouge living')), ['Canapé rouge']);
  assert.deepEqual(names(CatalogListModel.filter(all, null, 'rouge dining')), []);
  // the characters of a regular expression's syntax are spaces (FCL:64): "t.ble" is the words "t" and "ble"; "(" alone is an empty word that holds everywhere
  assert.deepEqual(names(CatalogListModel.filter(all, null, 't.ble')), ['Table']);
  assert.deepEqual(names(CatalogListModel.filter(all, null, '(')), ['Canapé rouge', 'Table', 'Lamp']);
  // "[a-z]*" is " a-z  ": the word "a-z" is a literal here, found nowhere
  assert.deepEqual(names(CatalogListModel.filter(all, null, '[a-z]*')), []);
  // a word is a regular expression of what is left: a dash, a slash or a comma is itself
  assert.deepEqual(names(CatalogListModel.filter(all, null, 'a-b')), []);
  // the category: the pieces of that category only
  const other = piece('Table basse');
  categoryOf('Salon', other);
  assert.deepEqual(names(CatalogListModel.filter([...all, other], furniture, 'table')), ['Table']);
  assert.deepEqual(names(CatalogListModel.filter([...all, other], null, 'table')), ['Table', 'Table basse']);
});

test('filter: a piece with no category or no tags stops the search, as the base read them (FCL:70)', () => {
  const noCategory = piece('A');
  assert.throws(() => CatalogListModel.filter([noCategory], null, 'a'), { name: 'TypeError', message: "Cannot read properties of null (reading 'getName')" });
  const noTags = piece('B', { tags: null });
  categoryOf('C', noTags);
  assert.throws(() => CatalogListModel.filter([noTags], null, 'b'), { name: 'TypeError', message: "Cannot read properties of null (reading 'join')" });
  // with no search there is nothing to read
  assert.equal(CatalogListModel.filter([noCategory], null, '').length, 1);
});

test('visible: the categories a choice shows, with the pieces a search keeps, and whether their labels show (FCL:291-304)', () => {
  const a1 = piece('Chair'); const a2 = piece('Stool');
  const b1 = piece('Bed');
  const c1 = piece('Lamp');
  const a = categoryOf('A', a1, a2);
  const b = categoryOf('B', b1);
  const c = categoryOf('C', c1);
  const categories = [a, b, c];
  const summary = (matches) => Array.from(matches, (match) => `${match.category.getName()}:${names(match.pieces).join('+')}:${match.showLabel}`);
  // index 0: every category, labels shown
  assert.deepEqual(summary(CatalogListModel.visible(categories, 0, '')), ['A:Chair+Stool:true', 'B:Bed:true', 'C:Lamp:true']);
  // a search drops a category that keeps nothing (FCL:299)
  assert.deepEqual(summary(CatalogListModel.visible(categories, 0, 'st')), ['A:Stool:true']);
  assert.deepEqual(summary(CatalogListModel.visible(categories, 0, 'zzz')), []);
  // index n: the nth category alone, its label hidden (FCL:293, 302: categories.length > 1)
  assert.deepEqual(summary(CatalogListModel.visible(categories, 2, '')), ['B:Bed:false']);
  assert.deepEqual(summary(CatalogListModel.visible(categories, 2, 'x')), []);
  // an index that names no category read a missing one in the base
  assert.throws(() => CatalogListModel.visible(categories, 4, ''), { name: 'TypeError', message: "Cannot read properties of undefined (reading 'getFurniture')" });
  assert.throws(() => CatalogListModel.visible(categories, -1, ''), { name: 'TypeError' });
  // a single category in the catalogue shown with "all": no label (categories.length > 1 is false)
  assert.deepEqual(summary(CatalogListModel.visible([a], 0, '')), ['A:Chair+Stool:false']);
});

test('tooltipLines: the dimensions, the model size in KB when it is more than 0, and the creator when it is not empty (FCL:540-553, 571-577)', () => {
  const calls = [];
  const preferences = {
    getLengthUnit: () => ({ getFormatWithUnit: () => ({ format: (value) => `${value}cm` }) }),
    getLocalizedString: (resourceClass, key, ...parameters) => { calls.push(`${resourceClass}.${key}`); return `${key}(${parameters.join(',')})`; },
  };
  const lines = (options) => plain(CatalogListModel.tooltipLines(piece('P', options), preferences));
  assert.deepEqual(lines({}), ['tooltipPieceOfFurnitureDimensions(100cm,60cm,80cm)']);
  assert.ok(calls.every((call) => call.startsWith('CatalogItemToolTip.')));
  // the model size in KB: at least 1 (Math.max(1, Math.round(size / 1000)))
  assert.deepEqual(lines({ modelSize: 139580 }), ['tooltipPieceOfFurnitureDimensions(100cm,60cm,80cm)', 'tooltipModelSize(140)']);
  assert.deepEqual(lines({ modelSize: 12 }), ['tooltipPieceOfFurnitureDimensions(100cm,60cm,80cm)', 'tooltipModelSize(1)']);
  // a size of 0 or none, and a creator that is empty or none, add no line
  assert.deepEqual(lines({ modelSize: 0, creator: '' }), ['tooltipPieceOfFurnitureDimensions(100cm,60cm,80cm)']);
  assert.deepEqual(lines({ modelSize: null, creator: null }), ['tooltipPieceOfFurnitureDimensions(100cm,60cm,80cm)']);
  // all three, in this order
  assert.deepEqual(lines({ modelSize: 2500, creator: 'Ana', width: 12.5 }),
    ['tooltipPieceOfFurnitureDimensions(12.5cm,60cm,80cm)', 'tooltipModelSize(3)', 'tooltipCreator(Ana)']);
});

test('tooltipPosition: 10 pixels right of and below the pointer, then back into the window (FCL:492-513), the base setting the left side from the vertical position when the tooltip is above the window (FCL:506)', () => {
  const window = { width: 1000, height: 700 };
  const bounds = (x, y, width = 200, height = 120) => ({ x, y, width, height });
  assert.deepEqual(plain(CatalogListModel.tooltipPosition(100, 200, bounds(110, 210), window)), { left: 110, top: 210 });
  // too far right: the tooltip's width, at least 150, ends at the window's edge
  assert.deepEqual(plain(CatalogListModel.tooltipPosition(900, 200, bounds(910, 210), window)), { left: 800, top: 210 });
  assert.deepEqual(plain(CatalogListModel.tooltipPosition(900, 200, bounds(910, 210, 100), window)), { left: 850, top: 210 });
  // too low: the tooltip's height ends at the window's bottom
  assert.deepEqual(plain(CatalogListModel.tooltipPosition(100, 650, bounds(110, 660), window)), { left: 110, top: 580 });
  // left of the window: moved by the overshoot (FCL:502-504)
  assert.deepEqual(plain(CatalogListModel.tooltipPosition(-30, 200, bounds(-20, 210), window)), { left: -30 + 10 + 20, top: 210 });
  // above the window: the base wrote the left side from clientY (FCL:505-507)
  assert.deepEqual(plain(CatalogListModel.tooltipPosition(100, -30, bounds(110, -20), window)), { left: -30 + 10 + 20, top: -20 });
  // the right edge wins over the corrections before it, the bottom one is its own
  assert.deepEqual(plain(CatalogListModel.tooltipPosition(5, 5, bounds(-5, -5, 2000, 800), window)), { left: -1000, top: -100 });
});

test('categoryOptionIndex: where a new category goes in the selector, after the "no category" option and by name; -1 when it is there (FCL:228-246)', () => {
  const values = ['All', 'Bath', 'Kitchen', 'Sofas'];
  assert.equal(CatalogListModel.categoryOptionIndex(values, 'Bedroom'), 2);
  assert.equal(CatalogListModel.categoryOptionIndex(values, 'Zoo'), 4);
  assert.equal(CatalogListModel.categoryOptionIndex(values, 'Bath'), -1);
  assert.equal(CatalogListModel.categoryOptionIndex(values, 'Kitchen'), -1);
  // the first option is never compared: a name before or equal to it goes second or after
  assert.equal(CatalogListModel.categoryOptionIndex(values, 'A'), 1);
  assert.equal(CatalogListModel.categoryOptionIndex(values, 'All'), 1);
  // only the "no category" option: at the end
  assert.equal(CatalogListModel.categoryOptionIndex(['All'], 'Bath'), 1);
});

test('contains and containsInclusive: the sides a point may be on (FCL:169-170, 441-442; FCL:112-113)', () => {
  const bounds = { left: 10, top: 20, width: 100, height: 50, right: 110, bottom: 70 };
  assert.ok(CatalogListModel.contains(bounds, 10, 20));
  assert.ok(CatalogListModel.contains(bounds, 109.9, 69.9));
  assert.ok(!CatalogListModel.contains(bounds, 110, 30));
  assert.ok(!CatalogListModel.contains(bounds, 50, 70));
  assert.ok(!CatalogListModel.contains(bounds, 9, 30));
  assert.ok(!CatalogListModel.contains(bounds, 50, 19));
  assert.ok(CatalogListModel.containsInclusive(bounds, 110, 70));
  assert.ok(CatalogListModel.containsInclusive(bounds, 10, 20));
  assert.ok(!CatalogListModel.containsInclusive(bounds, 111, 30));
  assert.ok(!CatalogListModel.containsInclusive(bounds, 50, 71));
  assert.ok(!CatalogListModel.containsInclusive(bounds, 9, 30));
  assert.ok(!CatalogListModel.containsInclusive(bounds, 50, 19));
});

test('the texts of a category: an option and a tooltip write a missing name as "null", a label as nothing (FCL:240-241, 337)', () => {
  const named = { getName: () => 'Sofas' };
  const nameless = { getName: () => null };
  assert.equal(CatalogListModel.optionTextOf(named), 'Sofas');
  assert.equal(CatalogListModel.optionTextOf(nameless), 'null');
  assert.equal(CatalogListModel.labelTextOf(named), 'Sofas');
  assert.equal(CatalogListModel.labelTextOf(nameless), '');
});

test('categoryOf says what the base took for granted: a piece has a category', () => {
  const withCategory = piece('P');
  const category = categoryOf('C', withCategory);
  assert.equal(CatalogListModel.categoryOf(withCategory), category);
  assert.throws(() => CatalogListModel.categoryOf(piece('Q')), { name: 'TypeError', message: "Cannot read properties of null (reading 'getName')" });
});

test('categoryOptionIndex and optionToRemove with a category that has no name: nothing equals it, nothing is after it, so it goes last and removes nothing (FCL:220-237)', () => {
  const values = ['All', 'Bath', 'Kitchen'];
  assert.equal(CatalogListModel.categoryOptionIndex(values, null), 3);
  assert.equal(CatalogListModel.optionToRemove(values, null), -1);
});

test('optionToRemove: the first option with the name, the first one included (FCL:220-226)', () => {
  const values = ['All', 'Bath', 'Kitchen', 'Bath'];
  assert.equal(CatalogListModel.optionToRemove(values, 'Bath'), 1);
  assert.equal(CatalogListModel.optionToRemove(values, 'All'), 0);
  assert.equal(CatalogListModel.optionToRemove(values, 'Kitchen'), 2);
  assert.equal(CatalogListModel.optionToRemove(values, 'Zoo'), -1);
  assert.equal(CatalogListModel.optionToRemove([], 'Zoo'), -1);
});

test('showsEntry: the label and separator of a category show with it when more than one category shows, a piece when the search kept it (FCL:291-299)', () => {
  const kept = piece('Kept');
  const dropped = piece('Dropped');
  const match = (showLabel) => ({ category: null, pieces: [kept], showLabel });
  assert.equal(CatalogListModel.showsEntry(match(true), undefined), true);
  assert.equal(CatalogListModel.showsEntry(match(false), undefined), false);
  assert.equal(CatalogListModel.showsEntry(match(false), kept), true);
  assert.equal(CatalogListModel.showsEntry(match(true), dropped), false);
});
