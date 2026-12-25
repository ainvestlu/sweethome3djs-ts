// JSTreeTable (sh3djs/src/ui/JSTreeTable.ts: the furniture list's tree table; the page-code wave, plan 6, Task 10), against the base's toolkit.js
// (git show 78d70cf7:sh3djs/src/toolkit.js, JSTreeTable :2143-2790): a header of one cell per column (sorted by a click), a body of one row per node in the order TreeTableModel
// decides, groups that a click near their left edge expands or collapses (their expanded rows are told to the model), rows that a click selects (the control key, as on a PC, adds),
// the selection a caller sets (it expands the groups above and selects the rows below a group), a cell that is drawn again, the rows made again later when data changes under a body,
// and a table that is not displayed. What the list of rows is, is TreeTableModel's (TreeTableModel.test.mjs). The DOM is the 'template' stub with tests/unit/support/ui-dom.mjs;
// the e2e suites (the furniture list of ui-menubar-*.spec.ts and ui-dialogs-*.spec.ts) run it in Chromium.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';
import { installUiDom } from '../support/ui-dom.mjs';

const page = loadCore({ stubs: ['document', 'blob', 'template', 'navigator', 'setTimeout'] });
installUiDom(page);
const { JSTreeTable, UserPreferences } = page;
const preferences = new UserPreferences();
const ElementPrototype = Object.getPrototypeOf(page.document.createElement('div'));
// what the table reads of an element that the stub does not have
Object.defineProperties(ElementPrototype, { dataset: { get() { return this.datasetValues ?? (this.datasetValues = {}); } } });
ElementPrototype.remove = function remove() { this.parentNode.removeChild(this); };
const display = { value: 'block' };
page.getComputedStyle = () => ({ display: display.value });

const hasClass = (element, name) => element.className.split(' ').includes(name);
const flush = () => { for (const [callback] of page.timers.splice(0)) callback(); };

/** A tree table of two columns over A (A2, A1), B and C, sorted by the name; `told` collects what the model is told. */
function makeTable(options = {}) {
  const told = { selected: [], double: [], expanded: [], sorted: [], rendered: [] };
  const model = {
    columns: [{ name: 'NAME', label: 'Name', defaultWidth: '10em' }, { name: 'PRICE', label: 'Price' }],
    renderCell: (value, columnName, cell) => { told.rendered.push(`${value}/${columnName}`); cell.textContent = `${value} ${columnName}`; },
    getValueComparator: (sort) => (sort === undefined || sort.columnName == null ? null
      : (v1, v2) => (v1 < v2 ? -1 : v1 > v2 ? 1 : 0)),
    selectionChanged: (values) => told.selected.push([...values]),
    rowDoubleClicked: (value) => told.double.push(value),
    expandedRowsChanged: (values, indices) => told.expanded.push([[...values], indices === undefined ? undefined : [...indices]]),
    sortChanged: (sort) => told.sorted.push({ ...sort }),
    initialState: options.state === undefined ? { sort: { columnName: 'NAME', direction: 'asc' } } : options.state,
  };
  const container = page.document.createElement('div');
  const data = [{ value: 'B' }, { value: 'A', children: [{ value: 'A2' }, { value: 'A1' }] }, { value: 'C' }];
  const table = new JSTreeTable(container, preferences, model, options.data === undefined ? data : options.data);
  return { container, table, told, model, data };
}
const tableOf = (container) => container.childNodes[0];
const headerOf = (container) => tableOf(container).childNodes[0];
const bodyOf = (container) => tableOf(container).childNodes[tableOf(container).childNodes.length - 1];
const rowsOf = (container) => bodyOf(container).childNodes;
const shown = (container) => rowsOf(container).map((row) => `${row.childNodes[0].textContent.split(' ')[0]}${row.style.display === 'none' ? '(hidden)' : ''}${hasClass(row, 'selected') ? '*' : ''}`);

test('a table has a header of one cell per column, a body of one row per node in the sorted order, and groups collapsed', () => {
  display.value = 'block';
  const { container } = makeTable();
  assert.equal(container.childNodes.length, 1);
  assert.equal(tableOf(container).className, 'tree-table');
  assert.deepEqual(tableOf(container).childNodes.map((node) => node.tagName), ['DIV', 'BR', 'DIV']);
  const head = headerOf(container);
  assert.equal(head.getAttribute('header'), 'true');
  assert.deepEqual(head.childNodes.map((cell) => [cell.textContent, cell.dataset.name, cell.style.width, cell.className, cell.getAttribute('cell')]),
    [['Name', 'NAME', '10em', 'sort', 'true'], ['Price', 'PRICE', '6rem', '', 'true']]);
  assert.equal(bodyOf(container).getAttribute('body'), 'true');
  assert.deepEqual(shown(container), ['A', 'A1(hidden)', 'A2(hidden)', 'B', 'C']);
  const [group, , , plain] = rowsOf(container);
  assert.deepEqual([group.getAttribute('row'), hasClass(group, 'group'), hasClass(group, 'collapsed'), hasClass(plain, 'group')], ['true', true, true, false]);
  assert.deepEqual(group.childNodes.map((cell) => [cell.getAttribute('cell'), cell.className, cell.style.width, cell.textContent]),
    [['true', 'main', '10em', 'A NAME'], ['true', '', '6rem', 'A PRICE']]);
  assert.deepEqual(rowsOf(container).map((row) => row.childNodes[0].style.paddingLeft), ['15px', '25px', '25px', '15px', '15px']);
  // a descending sort in the state puts the head cell in `descending`, and a table with no sort shows the data in its order
  const descending = makeTable({ state: { sort: { columnName: 'NAME', direction: 'desc' } } });
  assert.equal(headerOf(descending.container).childNodes[0].className, 'sort descending');
  assert.deepEqual(shown(descending.container), ['C', 'B', 'A', 'A2(hidden)', 'A1(hidden)']);
  const unsorted = makeTable({ state: {} });
  assert.deepEqual(shown(unsorted.container), ['B', 'A', 'A2(hidden)', 'A1(hidden)', 'C']);
  assert.equal(headerOf(unsorted.container).childNodes[0].className, '');
});

test('a click near the left edge of a group expands or collapses it and tells the model the expanded rows; a click elsewhere selects, with the control key it adds, and a double click is told', () => {
  display.value = 'block';
  const { container, table, told } = makeTable();
  const [group, , , rowB, rowC] = rowsOf(container);
  // far from the left edge, a click on the group selects it
  page.fire(group.childNodes[0], 'click', { clientX: 40 });
  assert.deepEqual(told.expanded, []);
  // near it, the group opens: its children show (and, as the base did, are marked selected), and the model is told the group's value and its index
  const click = page.fire(group.childNodes[0], 'click', { clientX: 5 });
  assert.equal(click.stoppedNow, true);
  assert.deepEqual(shown(container), ['A', 'A1*', 'A2*', 'B', 'C']);
  assert.equal(hasClass(group, 'collapsed'), false);
  assert.deepEqual(told.expanded, [[['A'], [0]]]);
  // again: it closes and its children hide
  page.fire(group.childNodes[0], 'click', { clientX: 5 });
  assert.deepEqual(shown(container).map((s) => s.replace('*', '')), ['A', 'A1(hidden)', 'A2(hidden)', 'B', 'C']);
  assert.equal(hasClass(group, 'collapsed'), true);
  assert.deepEqual(told.expanded[1][0], []);
  // a click selects a row, a click with the control key adds one, and again takes it out
  page.fire(rowB, 'click', {});
  assert.deepEqual(told.selected[told.selected.length - 1], ['B']);
  page.fire(rowC, 'click', { ctrlKey: true });
  assert.deepEqual(told.selected[told.selected.length - 1], ['B', 'C']);
  page.fire(rowB, 'click', { ctrlKey: true });
  assert.deepEqual(told.selected[told.selected.length - 1], ['C']);
  assert.equal(hasClass(rowB, 'selected'), false);
  page.fire(rowC, 'dblclick', {});
  assert.deepEqual(told.double, ['C']);
  // a model with no listener for them is not troubled
  const quiet = makeTable();
  quiet.model.selectionChanged = undefined;
  quiet.model.rowDoubleClicked = undefined;
  page.fire(rowsOf(quiet.container)[3], 'click', {});
  page.fire(rowsOf(quiet.container)[3], 'dblclick', {});
  assert.equal(table.getData().length, 3);
});

test('a click on a head cell sorts by it, descending when it is the sorted ascending one', () => {
  display.value = 'block';
  const { container, told } = makeTable();
  const [nameCell, priceCell] = headerOf(container).childNodes;
  page.fire(nameCell, 'click', {});
  assert.deepEqual(told.sorted, [{ columnName: 'NAME', direction: 'desc' }]);
  page.fire(priceCell, 'click', {});
  assert.deepEqual(told.sorted[1], { columnName: 'PRICE', direction: 'asc' });
  // a table that was given no sort makes one
  const none = makeTable({ state: {} });
  page.fire(headerOf(none.container).childNodes[1], 'click', {});
  assert.deepEqual(none.told.sorted, [{ columnName: 'PRICE', direction: 'asc' }]);
});

test('the selection a caller sets opens the groups above it, selects the rows below a selected group, and replaces the earlier selection', () => {
  display.value = 'block';
  const { container, table } = makeTable();
  table.setSelectedRowsByValue(['A2']);
  assert.deepEqual(shown(container), ['A', 'A1', 'A2*', 'B', 'C']);
  assert.equal(hasClass(rowsOf(container)[0], 'collapsed'), false);
  table.setSelectedRowsByValue(['B']);
  assert.deepEqual(shown(container), ['A', 'A1', 'A2', 'B*', 'C']);
  // a selected open group selects its children
  table.setSelectedRowsByValue(['A']);
  assert.deepEqual(shown(container), ['A*', 'A1*', 'A2*', 'B', 'C']);
  // a value that is no row selects nothing
  table.setSelectedRowsByValue(['nothing']);
  assert.deepEqual(shown(container), ['A', 'A1', 'A2', 'B', 'C']);
  table.setSelectedRowsByValue([]);
  assert.deepEqual(shown(container), ['A', 'A1', 'A2', 'B', 'C']);
  // rows made later are selected too
  table.setSelectedRowsByValue(['C']);
  table.setData([{ value: 'C' }, { value: 'D' }]);
  flush();
  assert.deepEqual(shown(container), ['C*', 'D']);
});

test('a cell is drawn again for its value, or every cell of its row; a table sorted by a column draws its rows again when that column changes', () => {
  display.value = 'block';
  const { container, table, told } = makeTable();
  told.rendered.length = 0;
  table.updateRowData('B', 'PRICE');
  assert.deepEqual(told.rendered, ['B/PRICE']);
  told.rendered.length = 0;
  table.updateRowData('nobody', 'PRICE');
  table.updateRowData('B', 'UNKNOWN');
  assert.deepEqual(told.rendered, []);
  // the table is sorted by NAME: a change of that column sorts again (later, the base made the rows at the next turn)
  const body = bodyOf(container);
  table.updateRowData('B', 'NAME');
  assert.equal(bodyOf(container), body, 'not yet');
  flush();
  assert.notEqual(bodyOf(container), body);
  assert.deepEqual(shown(container), ['A', 'A1(hidden)', 'A2(hidden)', 'B', 'C']);
  // several changes in one turn make the rows once
  table.updateRowData('B', 'NAME');
  table.updateRowData('C', 'NAME');
  assert.equal(page.timers.length, 1);
  flush();
  // a change of the row with no column, in a table sorted by one, sorts the rows again as well
  table.updateRowData('B');
  assert.equal(page.timers.length, 1);
  flush();
  // a table with no sort draws the cell, or every cell of the row
  const free = makeTable({ state: {} });
  free.told.rendered.length = 0;
  free.table.updateRowData('C', 'NAME');
  assert.deepEqual(free.told.rendered, ['C/NAME']);
  free.told.rendered.length = 0;
  free.table.updateRowData('C');
  assert.deepEqual(free.told.rendered, ['C/NAME', 'C/PRICE']);
});

test('the expanded rows the state holds by index open their groups, and are told by value and index when the data is set again', () => {
  display.value = 'block';
  const { container, told } = makeTable({ state: { sort: { columnName: 'NAME', direction: 'asc' }, expandedRowsIndices: [0] } });
  assert.deepEqual(shown(container), ['A', 'A1', 'A2', 'B', 'C']);
  assert.equal(hasClass(rowsOf(container)[0], 'collapsed'), false);
  // the data is set again: the expanded group (by value) stays open, and its index is told
  const { table: table2, container: container2, told: told2 } = makeTable({ state: { sort: { columnName: 'NAME', direction: 'asc' }, expandedRowsIndices: [0] } });
  table2.setData([{ value: 'A', children: [{ value: 'A1' }] }, { value: 'Z' }]);
  flush();
  assert.deepEqual(shown(container2), ['A', 'A1', 'Z']);
  assert.deepEqual(told2.expanded[told2.expanded.length - 1], [['A'], [0]]);
  assert.deepEqual(told.expanded, [[['A'], [0]]], 'told when the first data was set');
  // an index with no row is ignored
  const odd = makeTable({ state: { expandedRowsIndices: [9] } });
  assert.deepEqual(shown(odd.container), ['B', 'A', 'A2(hidden)', 'A1(hidden)', 'C']);
});

test('a table that is not displayed makes no rows, a model replaced shows its headers, and disposing takes the table away', () => {
  display.value = 'none';
  const hidden = makeTable();
  assert.equal(tableOf(hidden.container).childNodes.length, 0);
  hidden.table.setSelectedRowsByValue(['B']);
  hidden.table.updateRowData('B', 'NAME');
  hidden.table.setData([{ value: 'x' }]);
  assert.equal(tableOf(hidden.container).childNodes.length, 0);
  assert.deepEqual(hidden.told.rendered, []);
  // once shown, a new model makes the header and the rows
  display.value = 'block';
  hidden.table.setModel({ ...hidden.model, columns: [{ name: 'ONLY', label: 'Only' }], renderCell: (value, columnName, cell) => { cell.textContent = `${value} ${columnName}`; } });
  assert.deepEqual(headerOf(hidden.container).childNodes.map((cell) => cell.textContent), ['Only']);
  assert.deepEqual(shown(hidden.container), ['x']);
  // the header is made again in the same element
  hidden.table.setModel({ ...hidden.model, columns: [{ name: 'A', label: 'First' }, { name: 'B', label: 'Second' }] });
  assert.deepEqual(headerOf(hidden.container).childNodes.map((cell) => cell.textContent), ['First', 'Second']);
  assert.equal(tableOf(hidden.container).childNodes.filter((node) => node.tagName === 'BR').length, 1);
  hidden.table.dispose();
  assert.equal(hidden.container.childNodes.length, 0);
});

test('a table made with no data is empty; a selection in a table not yet shown is kept until its rows are made; the Mac takes the meta key for the add click', () => {
  display.value = 'block';
  const container = page.document.createElement('div');
  const table = new JSTreeTable(container, preferences, makeTable().model);
  assert.equal(table.getData().length, 0);
  assert.equal(rowsOf(container).length, 0);
  // shown only after the table was made: no body yet, and a selection waits for it
  display.value = 'none';
  const later = makeTable();
  display.value = 'block';
  const isTypeError = (error) => error.name === 'TypeError' && /reading 'children'/.test(error.message);
  assert.throws(() => later.table.setSelectedRowsByValue(['B']), isTypeError, 'no rows yet: the base read bodyElement.children');
  assert.throws(() => later.table.updateRowData('B', 'PRICE'), isTypeError);
  later.table.setData(later.data);
  flush();
  assert.deepEqual(shown(later.container), ['A', 'A1(hidden)', 'A2(hidden)', 'B*', 'C']);
  const [, , , rowB, rowC] = rowsOf(later.container);
  page.navigator.platform = 'MacIntel';
  try {
    page.fire(rowC, 'click', { ctrlKey: true });
    assert.deepEqual(later.told.selected[later.told.selected.length - 1], ['C'], 'the control key only selects on a Mac');
    page.fire(rowB, 'click', { metaKey: true });
    assert.deepEqual(later.told.selected[later.told.selected.length - 1], ['C', 'B']);
  } finally {
    page.navigator.platform = 'Linux x86_64';
  }
});

test('the selection of a row inside two closed groups opens both, and the body scrolls to a selected row that is out of view and stays when one is in view', () => {
  display.value = 'block';
  const nested = [{ value: 'G', children: [{ value: 'H', children: [{ value: 'leaf' }] }, { value: 'other' }] }, { value: 'Z' }];
  const { container, table } = makeTable({ data: nested });
  assert.deepEqual(shown(container), ['G', 'H(hidden)', 'leaf(hidden)', 'other(hidden)', 'Z']);
  const body = bodyOf(container);
  const place = (top, height) => { rowsOf(container).forEach((row, i) => { row.offsetTop = top + i * height; page.measure(row, { clientHeight: height, clientWidth: 0 }); }); };
  body.offsetTop = 0;
  body.scrollTop = 0;
  page.measure(body, { clientHeight: 40, clientWidth: 0 });
  place(0, 20);
  table.setSelectedRowsByValue(['leaf']);
  assert.deepEqual(shown(container), ['G', 'H', 'leaf*', 'other', 'Z']);
  assert.equal(body.scrollTop, 40, 'a row below the view scrolls into it, at the top');
  body.scrollTop = 20;
  table.setSelectedRowsByValue(['H']);
  assert.equal(body.scrollTop, 20, 'a row in view leaves the scroll alone');
});

test('the order of tied rows inside a group keeps the previous sort\'s order: each group\'s children are sorted where they are, and a removed sort leaves the last order (fix round 1, I-3)', () => {
  display.value = 'block';
  // the model sorts by the first character of the value or by its last one
  const byName = { columnName: 'NAME', direction: 'asc' };
  const sorts = { NAME: (v1, v2) => (v1[0] < v2[0] ? -1 : v1[0] > v2[0] ? 1 : 0), PRICE: (v1, v2) => (v1.slice(-1) < v2.slice(-1) ? -1 : v1.slice(-1) > v2.slice(-1) ? 1 : 0) };
  const { container, table, model } = makeTable({
    state: {},
    data: [{ value: 'G', children: [{ value: 'b2' }, { value: 'a3' }, { value: 'c1' }, { value: 'a2' }, { value: 'b1' }] }, { value: 'r2' }, { value: 'q2' }, { value: 'p1' }],
  });
  model.getValueComparator = (sort) => (sort === undefined || sort.columnName == null ? null : sorts[sort.columnName]);
  table.setSelectedRowsByValue([]);
  const names = () => rowsOf(container).map((row) => row.childNodes[0].textContent.split(' ')[0]);
  table.setModel({ ...model, initialState: { sort: byName } });
  flush();
  assert.deepEqual(names(), ['G', 'a3', 'a2', 'b2', 'b1', 'c1', 'p1', 'q2', 'r2']);
  // sorted by the last character: ties (the 2s) keep what the first sort gave them (a2 before b2; the roots are copied, so r2 stays before q2, the data's order)
  table.setModel({ ...model, initialState: { sort: { columnName: 'PRICE', direction: 'asc' } } });
  flush();
  assert.deepEqual(names(), ['p1', 'r2', 'q2', 'G', 'b1', 'c1', 'a2', 'b2', 'a3']);
  // descending (the comparator is the ascending one: the table reverses it): the rows that tie keep the order the last sort gave them, they are not reversed
  table.setModel({ ...model, initialState: { sort: { columnName: 'PRICE', direction: 'desc' } } });
  flush();
  assert.deepEqual(names(), ['G', 'a3', 'a2', 'b2', 'b1', 'c1', 'r2', 'q2', 'p1']);
  // no sort: the group keeps the last order, the roots are the data's
  table.setModel({ ...model, initialState: { sort: {} } });
  flush();
  assert.deepEqual(names(), ['G', 'a3', 'a2', 'b2', 'b1', 'c1', 'r2', 'q2', 'p1']);
});
