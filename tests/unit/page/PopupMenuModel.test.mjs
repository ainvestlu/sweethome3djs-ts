// PopupMenuModel (sh3djs/src/ui/PopupMenuModel.ts: what the page's popup menus decide with no DOM; the page-code wave, plan 6, Task 9, ruling P6-B), against the base's toolkit.js
// (git show 78d70cf7:sh3djs/src/toolkit.js, JSPopupMenu and its Builder):
//  - `Builder.addSeparator` (:943): no separator at the start or after another; `showSourceElement` (:360-368): a root menu drops a last separator;
//  - `focusItem` (:659) and `keyDown` (:675): the first or last enabled item takes the focus, the arrows wrap round the items (a disabled item takes the focus too, with an arrow);
//  - `showSourceElement` (:369-402) and the sub menu's mouseover (:496-518): the menu stays in the window (20 px from its right edge, 10 from its bottom; a sub menu against the edge);
//  - `Builder.formatShortcut` (:862) and `initMenuBarItemElement` (:605): `control Z` is `Ctrl+Z`, `Ctrl` is `Control` and the command key `Meta` for ARIA.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const { PopupMenuModel } = loadCore({ stubs: ['blob'] });
const SEP = { separator: true };
const item = (name, disabled = false) => ({ name, disabled });
const names = (items) => items.map((one) => (one.separator ? '-' : one.name)).join(' ');
const plain = (value) => JSON.parse(JSON.stringify(value));

test('separators collapse at the ends and in pairs', () => {
  const a = item('a');
  const b = item('b');
  assert.equal(names(PopupMenuModel.visibleItems([SEP, a, SEP, SEP, b, SEP, SEP])), 'a - b');
  assert.equal(names(PopupMenuModel.visibleItems([a, b])), 'a b');
  assert.equal(PopupMenuModel.visibleItems([]).length, 0);
  assert.equal(PopupMenuModel.visibleItems([SEP, SEP]).length, 0);
  // the items themselves are the ones given
  assert.equal(PopupMenuModel.visibleItems([SEP, a])[0], a);
  // the builder's rule: a separator follows an item only
  assert.equal(PopupMenuModel.canAddSeparator([]), false);
  assert.equal(PopupMenuModel.canAddSeparator([a]), true);
  assert.equal(PopupMenuModel.canAddSeparator([a, SEP]), false);
});

// `nextEnabled` is what `JSPopupMenu.focusItem` uses (the first or last enabled item when a menu opens). The page's arrow keys use `wrap`, which stops at disabled items as the base does
// (ui-menubar-5.spec.ts: a disabled item takes the focus); both are checked below.
test('arrows skip disabled items and separators and wrap', () => {
  const items = [item('a', true), SEP, item('b'), item('c', true), item('d'), SEP];
  // down from the top and up from the bottom: the first and the last enabled items (what focusItem gives)
  assert.equal(PopupMenuModel.nextEnabled(items, -1, 1), 2);
  assert.equal(PopupMenuModel.nextEnabled(items, items.length, -1), 4);
  // down skips the disabled item and the separator, and wraps from the last enabled item to the first
  assert.equal(PopupMenuModel.nextEnabled(items, 2, 1), 4);
  assert.equal(PopupMenuModel.nextEnabled(items, 4, 1), 2);
  // up wraps from the first enabled item to the last
  assert.equal(PopupMenuModel.nextEnabled(items, 4, -1), 2);
  assert.equal(PopupMenuModel.nextEnabled(items, 2, -1), 4);
  // nothing can be reached: -1 (the caller then takes the first or last item, as the base did)
  assert.equal(PopupMenuModel.nextEnabled([item('a', true), SEP], -1, 1), -1);
  assert.equal(PopupMenuModel.nextEnabled([], -1, 1), -1);
  // the one enabled item is reached from itself, after a full turn
  assert.equal(PopupMenuModel.nextEnabled([item('a')], 0, 1), 0);
  // the menu bar's arrows stop at every item, a disabled one included: they wrap round the count (the base's (index + 1) % n and (index - 1 + n) % n)
  assert.equal(PopupMenuModel.wrap(3, 2, 1), 0);
  assert.equal(PopupMenuModel.wrap(3, 0, -1), 2);
  assert.equal(PopupMenuModel.wrap(3, 1, 1), 2);
  assert.equal(PopupMenuModel.wrap(3, -1, 1), 0);
  // nothing active and ArrowUp: the base's (-1 - 1 + n) % n, the one before the last
  assert.equal(PopupMenuModel.wrap(3, -1, -1), 1);
});

// "left" is the base's clamp, not a flip: the sub menu stays at its parent's right edge when it fits, else it is pushed against the window's right edge (over its parent)
test('a sub-menu opens on the side with room', () => {
  const viewport = { width: 1000, height: 700 };
  const menu = { width: 200, height: 300 };
  // room on the right of its parent: it opens there, at its parent's height
  assert.equal(PopupMenuModel.subMenuSide({ right: 400, top: 100 }, menu, viewport), 'right');
  assert.deepEqual(plain(PopupMenuModel.subMenuPosition({ right: 400, top: 100 }, menu, viewport)), { x: 400, y: 100 });
  // it just fits
  assert.equal(PopupMenuModel.subMenuSide({ right: 800, top: 0 }, menu, viewport), 'right');
  // no room on the right: it is pushed back against the window's right edge, over its parent
  assert.equal(PopupMenuModel.subMenuSide({ right: 801, top: 0 }, menu, viewport), 'left');
  assert.deepEqual(plain(PopupMenuModel.subMenuPosition({ right: 900, top: 0 }, menu, viewport)), { x: 800, y: 0 });
  // wider than the window: at 0
  assert.deepEqual(plain(PopupMenuModel.subMenuPosition({ right: 10, top: 0 }, { width: 1200, height: 100 }, viewport)), { x: 0, y: 0 });
  // not enough room below: it is pushed up against the bottom edge; higher than the window: at 0
  assert.deepEqual(plain(PopupMenuModel.subMenuPosition({ right: 400, top: 500 }, menu, viewport)), { x: 400, y: 400 });
  assert.deepEqual(plain(PopupMenuModel.subMenuPosition({ right: 400, top: 500 }, { width: 200, height: 800 }, viewport)), { x: 400, y: 0 });
  // a menu as high as the window and at its top fits
  assert.deepEqual(plain(PopupMenuModel.subMenuPosition({ right: 400, top: 0 }, { width: 200, height: 700 }, viewport)), { x: 400, y: 0 });
});

test('a menu opened at a point stays in the window; a menu of the bar scrolls instead of moving up', () => {
  const viewport = { width: 1000, height: 700 };
  const menu = { width: 200, height: 300 };
  assert.deepEqual(plain(PopupMenuModel.menuPlacement({ x: 100, y: 100 }, menu, viewport, false)), { left: 100, top: 100, maxHeight: null });
  // 20 px from the right edge, 10 from the bottom one
  assert.deepEqual(plain(PopupMenuModel.menuPlacement({ x: 900, y: 600 }, menu, viewport, false)), { left: 780, top: 390, maxHeight: null });
  // it fits exactly: the point stays
  assert.deepEqual(plain(PopupMenuModel.menuPlacement({ x: 780, y: 390 }, menu, viewport, false)), { left: 780, top: 390, maxHeight: null });
  // larger than the window: at 0 (and never left of 0)
  assert.deepEqual(plain(PopupMenuModel.menuPlacement({ x: 50, y: 50 }, { width: 1100, height: 800 }, viewport, false)), { left: 0, top: 0, maxHeight: null });
  assert.deepEqual(plain(PopupMenuModel.menuPlacement({ x: 50, y: 50 }, { width: 990, height: 100 }, viewport, false)), { left: 0, top: 50, maxHeight: null });
  // the bar: the top is the button's whatever the height, the menu scrolls from 100 px
  assert.deepEqual(plain(PopupMenuModel.menuPlacement({ x: 100, y: 40 }, menu, viewport, true)), { left: 100, top: 40, maxHeight: 650 });
  assert.deepEqual(plain(PopupMenuModel.menuPlacement({ x: 100, y: 690 }, menu, viewport, true)), { left: 100, top: 690, maxHeight: 100 });
});

test('a key stroke is written as a menu shows it, and as ARIA names it', () => {
  assert.equal(PopupMenuModel.formatShortcut('control Z'), 'Ctrl+Z');
  assert.equal(PopupMenuModel.formatShortcut('ctrl shift Z'), 'Ctrl+Shift+Z');
  assert.equal(PopupMenuModel.formatShortcut('meta alt A'), '\u2318+Alt+A');
  assert.equal(PopupMenuModel.formatShortcut('DELETE'), 'Delete');
  assert.equal(PopupMenuModel.formatShortcut('control PAGE_DOWN'), 'Ctrl+Page Down');
  assert.equal(PopupMenuModel.formatShortcut('x'), 'X');
  // a word that is a property of every object is not a modifier
  assert.equal(PopupMenuModel.formatShortcut('toString'), 'Tostring');
  assert.equal(PopupMenuModel.formatShortcut(''), null);
  assert.equal(PopupMenuModel.formatShortcut(null), null);
  assert.equal(PopupMenuModel.formatShortcut(undefined), null);
  assert.equal(PopupMenuModel.formatShortcut(5), null);
  assert.equal(PopupMenuModel.ariaShortcut('Ctrl+Z'), 'Control+Z');
  assert.equal(PopupMenuModel.ariaShortcut('\u2318+Z'), 'Meta+Z');
  assert.equal(PopupMenuModel.ariaShortcut('Shift+Delete'), 'Shift+Delete');
});
