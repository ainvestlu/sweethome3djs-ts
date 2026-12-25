// TreeTableModel (sh3djs/src/ui/TreeTableModel.ts: what the page's tree table decides with no DOM; the page-code wave, plan 6, Task 10, ruling P6-B), against the base's toolkit.js
// (git show 78d70cf7:sh3djs/src/toolkit.js, JSTreeTable): the list of rows with their depth, groups and hidden rows (generateTableRows :2467-2600, generateRowElement :2604), the
// selection of the rows of a selected group, the expanded rows by index and by value (updateExpandedRowsIndices :2384) and the column widths (getColumnsWidthByName :2774).
// The sort is Java's `Collections.sort`, stable (OpenJDK 21: sorting ["b1","a1","b2","a2","c1","a3","b3"] by the first character prints [a1, a2, a3, b1, b2, b3, c1], and with
// `Collections.reverseOrder(comparator)` [c1, b1, b2, b3, a1, a2, a3]: equal elements keep their order in both).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, plain } from '../support/core.mjs';

const page = loadCore();
const { TreeTableModel } = page;

/** An object of the page's realm as one of the test's. */
const json = (value) => JSON.parse(JSON.stringify(value));

/** A tree: A (A1 (A1a), A2), B (B1), C; a node is `{ value, children }`. */
const node = (value, children = []) => ({ value, children });
const tree = () => [node('A', [node('A1', [node('A1a')]), node('A2')]), node('B', [node('B1')]), node('C')];
const childrenOf = (n) => n.children;
const summary = (rows) => rows.map((row) => `${row.node.value}:${row.depth}${row.hasChildren ? 'g' : ''}${row.collapsed ? 'c' : ''}${row.hidden ? 'h' : ''}`).join(' ');
const expandedValues = (...values) => (n) => values.includes(n.value);

test('rows follow expansion', () => {
  // nothing expanded: every group is collapsed and everything below a root is hidden, in the order a table shows (a node, then its children)
  const none = TreeTableModel.rows(tree(), childrenOf, () => false);
  assert.equal(summary(none), 'A:0gc A1:1gch A1a:2h A2:1h B:0gc B1:1h C:0');
  // A expanded: its children show, and A1 stays collapsed with its child hidden
  assert.equal(summary(TreeTableModel.rows(tree(), childrenOf, expandedValues('A'))), 'A:0g A1:1gc A1a:2h A2:1 B:0gc B1:1h C:0');
  // A and A1 expanded: A1a shows
  assert.equal(summary(TreeTableModel.rows(tree(), childrenOf, expandedValues('A', 'A1'))), 'A:0g A1:1g A1a:2 A2:1 B:0gc B1:1h C:0');
  // A1 expanded but not A: it is expanded in no way a person sees, so it stays collapsed and hidden (the base expanded a group only when no group above it was collapsed)
  assert.equal(summary(TreeTableModel.rows(tree(), childrenOf, expandedValues('A1'))), 'A:0gc A1:1gch A1a:2h A2:1h B:0gc B1:1h C:0');
  // everything expanded; leaves are never collapsed, whatever the predicate says about them
  assert.equal(summary(TreeTableModel.rows(tree(), childrenOf, () => true)), 'A:0g A1:1g A1a:2 A2:1 B:0g B1:1 C:0');
  // a row names its parent row and its node
  const rows = plain(TreeTableModel.rows(tree(), childrenOf, () => true));
  assert.equal(rows[0].parent, null);
  assert.equal(rows[2].parent, rows[1]);
  assert.equal(rows[1].parent, rows[0]);
  assert.equal(rows[2].node.value, 'A1a');
  assert.deepEqual(rows.map((row) => row.selected), rows.map(() => false));
  assert.deepEqual(plain(TreeTableModel.rows([], childrenOf, () => true)), []);
  // a group collapsed by a click: the rows below it are in a collapsed group, the others are not
  rows[1].collapsed = true;
  assert.deepEqual(rows.map((row) => TreeTableModel.isInCollapsedGroup(row)), [false, false, true, false, false, false, false]);
  rows[0].collapsed = true;
  assert.deepEqual(rows.map((row) => TreeTableModel.isInCollapsedGroup(row)), [false, true, true, true, false, false, false]);
  // the selection: a selected group selects the rows below it, a selected child only itself
  TreeTableModel.markSelected(rows, (n) => n.value === 'A' || n.value === 'B1');
  assert.deepEqual(rows.map((row) => row.selected), [true, true, true, true, false, true, false]);
  // the expanded rows by value and by index (an index with no row is skipped)
  const valueOf = (n) => n.value;
  assert.deepEqual(plain(TreeTableModel.indicesOf(rows, ['A1', 'C', 'unknown'], valueOf)), [1, 6]);
  assert.deepEqual(plain(TreeTableModel.indicesOf(rows, [], valueOf)), []);
  assert.deepEqual(plain(TreeTableModel.nodesAt(rows, [4, 1, 9, -1, 0]).map(valueOf)), ['B', 'A1', 'A']);
});

test('the sort is stable and descending reverses it', () => {
  const list = ['b1', 'a1', 'b2', 'a2', 'c1', 'a3', 'b3'];
  const byFirst = (s1, s2) => (s1[0] < s2[0] ? -1 : s1[0] > s2[0] ? 1 : 0);
  // Java's Collections.sort and Collections.reverseOrder(comparator): equal elements keep their order, also when descending
  assert.deepEqual(plain(TreeTableModel.sort(list, byFirst, false)), ['a1', 'a2', 'a3', 'b1', 'b2', 'b3', 'c1']);
  assert.deepEqual(plain(TreeTableModel.sort(list, byFirst, true)), ['c1', 'b1', 'b2', 'b3', 'a1', 'a2', 'a3']);
  // the list given is not changed
  assert.deepEqual(list, ['b1', 'a1', 'b2', 'a2', 'c1', 'a3', 'b3']);
  // with no equal elements descending is the reverse of ascending
  const numbers = [3, 1, 4, 15, 9, 2, 6];
  const ascending = plain(TreeTableModel.sort(numbers, (n1, n2) => n1 - n2, false));
  assert.deepEqual(ascending, [1, 2, 3, 4, 6, 9, 15]);
  assert.deepEqual(plain(TreeTableModel.sort(numbers, (n1, n2) => n1 - n2, true)), [...ascending].reverse());
  assert.deepEqual(plain(TreeTableModel.sort([], byFirst, true)), []);
  // a long list of few keys stays in its order inside each key (an unstable sort would not)
  const many = Array.from({ length: 200 }, (_, i) => `${i % 3}-${i}`);
  const sorted = plain(TreeTableModel.sort(many, byFirst, false));
  for (let key = 0; key < 3; key++) {
    const same = sorted.filter((s) => s[0] === String(key)).map((s) => Number(s.slice(2)));
    assert.deepEqual(same, [...same].sort((n1, n2) => n1 - n2));
  }
});

test('column widths', () => {
  // the width a column gives, else 6rem (the base's `column.defaultWidth ? column.defaultWidth : "6rem"`: an empty width is none)
  assert.deepEqual(json(TreeTableModel.columnWidths([{ name: 'NAME', defaultWidth: '12em' }, { name: 'WIDTH' }, { name: 'DEPTH', defaultWidth: '' }, { name: 'HEIGHT', defaultWidth: '40px' }])),
    { NAME: '12em', WIDTH: '6rem', DEPTH: '6rem', HEIGHT: '40px' });
  assert.deepEqual(json(TreeTableModel.columnWidths([])), {});
});

test('sortInPlace writes the stable order into the array it is given, so ties keep the order of the last sort (fix round 1, I-3)', () => {
  const first = (a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
  const last = (a, b) => (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0);
  const nodes = ['b1', 'a1', 'b2', 'a2', 'c1', 'a3', 'b3'];
  TreeTableModel.sortInPlace(nodes, first, false);
  assert.deepEqual(plain(nodes), ['a1', 'a2', 'a3', 'b1', 'b2', 'b3', 'c1']);
  TreeTableModel.sortInPlace(nodes, last, false);
  assert.deepEqual(plain(nodes), ['a1', 'b1', 'c1', 'a2', 'b2', 'a3', 'b3']);
  TreeTableModel.sortInPlace(nodes, first, true);
  assert.deepEqual(plain(nodes), ['c1', 'b1', 'b2', 'b3', 'a1', 'a2', 'a3']);
});

test('layout makes the rows with every group collapsed, finds the expanded ones by value or by index, and makes them again with those groups open (fix round 1, M-1)', () => {
  const tree = { r: ['A', 'B'], A: ['A1', 'A2'], A1: ['A1a'] };
  const children = (node) => tree[node] || [];
  const valueOf = (node) => node;
  const names = (result) => plain(result.rows.map((row) => row.node + (row.hidden ? '-' : '') + (row.collapsed ? '+' : '')));
  const none = TreeTableModel.layout(['A', 'B'], children, valueOf, undefined, undefined);
  assert.deepEqual(names(none), ['A+', 'A1-+', 'A1a-', 'A2-', 'B']);
  assert.deepEqual([none.indices, plain(none.expandedNodes)], [undefined, []]);
  // by value (the indices are looked up in the collapsed rows), the indices of the state ignored
  const byValue = TreeTableModel.layout(['A', 'B'], children, valueOf, ['A', 'A1', 'nothing'], [4]);
  assert.deepEqual(names(byValue), ['A', 'A1', 'A1a', 'A2', 'B']);
  assert.deepEqual([plain(byValue.indices), plain(byValue.expandedNodes)], [[0, 1], ['A', 'A1']]);
  // by index only
  const byIndex = TreeTableModel.layout(['A', 'B'], children, valueOf, null, [0]);
  assert.deepEqual(names(byIndex), ['A', 'A1+', 'A1a-', 'A2', 'B']);
  assert.deepEqual([plain(byIndex.indices), plain(byIndex.expandedNodes)], [[0], ['A']]);
  // an index with no row, and no values found: nothing is expanded
  const missing = TreeTableModel.layout(['A', 'B'], children, valueOf, ['zzz'], undefined);
  assert.deepEqual(names(missing), ['A+', 'A1-+', 'A1a-', 'A2-', 'B']);
  assert.deepEqual([plain(missing.indices), plain(missing.expandedNodes)], [[], []]);
  const stray = TreeTableModel.layout(['A', 'B'], children, valueOf, null, [9]);
  assert.deepEqual([names(stray).length, plain(stray.expandedNodes)], [5, []]);
});

test('reveal says which group to open for a hidden row, the group\'s row and the rows of its children, and nothing for a row that shows (fix round 1, M-1)', () => {
  const tree = { r: ['A', 'B'], A: ['A1', 'A2'], A1: ['A1a'] };
  const rows = TreeTableModel.rows(['A', 'B'], (node) => tree[node] || [], () => false);
  const valueOf = (node) => node;
  const summary = (reveal) => (reveal === null ? null : { group: reveal.group.node, groupIndex: reveal.groupIndex, childIndices: plain(reveal.childIndices) });
  assert.deepEqual(summary(TreeTableModel.reveal(rows, 'A1a', valueOf)), { group: 'A1', groupIndex: 1, childIndices: [2] });
  assert.deepEqual(summary(TreeTableModel.reveal(rows, 'A2', valueOf)), { group: 'A', groupIndex: 0, childIndices: [1, 3] });
  assert.equal(TreeTableModel.reveal(rows, 'A', valueOf), null, 'a root shows');
  assert.equal(TreeTableModel.reveal(rows, 'B', valueOf), null);
  assert.equal(TreeTableModel.reveal(rows, 'nothing', valueOf), null);
});
