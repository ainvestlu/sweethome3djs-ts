// JSPopupMenu and its Builder (sh3djs/src/ui/JSPopupMenu.ts; the page-code wave, plan 6, Task 9), against the base's toolkit.js (git show 78d70cf7:sh3djs/src/toolkit.js, :287-995): the
// builder's items (actions, labels, check boxes, radio buttons, sub menus, separators, the menu bar's greyed items with their shortcuts), the menu's elements (a back item, roles and
// ARIA state in the bar), where a menu and a sub menu are put, choosing an item closes the menu then acts, and the bar's keys. The positions themselves are PopupMenuModel's
// (PopupMenuModel.test.mjs). The DOM is the 'template' stub with tests/unit/support/ui-dom.mjs; the e2e suites (ui-menus.spec.ts, ui-menubar*.spec.ts) run it in Chromium.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';
import { installUiDom } from '../support/ui-dom.mjs';

const page = loadCore({ stubs: ['document', 'blob', 'template', 'navigator', 'setTimeout'] });
installUiDom(page);
const { JSPopupMenu, UserPreferences, Locales, ResourceAction, AbstractAction } = page;
Locales.setDefault('en');
class StringPreferences extends UserPreferences {
  getLocalizedString(resourceClass, resourceKey) { return `${resourceClass}.${resourceKey}`; }
}
const preferences = new StringPreferences();
const source = () => page.document.createElement('button');
const runTimers = () => { for (const [callback] of page.timers.splice(0)) callback(); };

/** An action with the values the builder reads. */
function action(values = {}, enabled = true) {
  const calls = [];
  const all = { [AbstractAction.NAME]: 'Name', ...values };
  return {
    calls,
    getValue: (key) => all[key],
    isEnabled: () => enabled,
    getURL: (key) => (key === AbstractAction.SMALL_ICON ? (all.icon ?? null) : null),
    actionPerformed() { calls.push('performed'); },
    setEnabled(value) { enabled = value; },
  };
}
const itemsOf = (menuBar, build) => { const builder = new JSPopupMenu.Builder(menuBar); build(builder); return builder.items; };
const plain = (value) => JSON.parse(JSON.stringify(value));

test('the builder adds actions as items: a disabled action only in the bar (greyed, with its shortcut), a hidden one never, a toggle action as a radio button; the action runs only while it is enabled', () => {
  const plainAction = action({ [ResourceAction.POPUP]: 'Popup name', icon: 'i.png' });
  const disabled = action({}, false);
  const hidden = action({ [ResourceAction.VISIBLE]: false });
  const toggle = action({ [ResourceAction.TOGGLE_BUTTON_GROUP]: 'g', [AbstractAction.SELECTED_KEY]: true });
  const toggleUnset = action({ [ResourceAction.TOGGLE_BUTTON_GROUP]: 'g' });
  const nameless = action({ [AbstractAction.NAME]: 5 });
  const withKey = action({ [AbstractAction.ACCELERATOR_KEY]: 'control Z' });
  const build = (builder) => [plainAction, disabled, hidden, toggle, toggleUnset, nameless, withKey].forEach((one) => assert.equal(builder.addMenuItem(one), builder));
  const popup = itemsOf(false, build);
  assert.equal(popup.map((item) => [item.label, item.iconPath, item.selected, item.mode, item.disabled, item.shortcut].join('|')).join(' '),
    'Popup name|i.png|||| Name||true|radiobutton|| Name||||| ||||| Name|||||');
  const bar = itemsOf(true, build);
  assert.equal(bar.map((item) => item.disabled === true).join(), 'false,true,false,false,false,false');
  assert.equal(bar[bar.length - 1].shortcut, 'Ctrl+Z');
  assert.equal(popup.length, 5);
  assert.equal(bar.length, 6);
  // choosing runs the action while it is enabled
  popup[0].itemSelectedListener();
  assert.deepEqual(plainAction.calls, ['performed']);
  plainAction.setEnabled(false);
  popup[0].itemSelectedListener();
  assert.deepEqual(plainAction.calls, ['performed']);
});

test('labels and listeners make check box and radio items, and a menu has no separator at its start or two in a row; a sub menu is dropped when empty, except in the bar, and greyed when nothing in it can be chosen', () => {
  const heard = [];
  const listener = () => heard.push('x');
  const items = itemsOf(false, (builder) => {
    builder.addSeparator();
    builder.addMenuItem('Plain', listener);
    builder.addSeparator().addSeparator();
    builder.addCheckBoxItem('Check', listener, true);
    builder.addRadioButtonItem('Radio', listener);
    builder.addCheckBoxItem('Unset');
  });
  assert.equal(items.map((item) => (item.separator === true ? '-' : `${item.label}:${item.mode ?? ''}:${item.selected ?? ''}`)).join(' '), 'Plain:: - Check:checkbox:true Radio:radiobutton:false Unset:checkbox:false');
  items[0].itemSelectedListener();
  assert.deepEqual(heard, ['x']);
  const enabled = action({ icon: 's.png' });
  const off = action({}, false);
  const sub = (menuBar, parent, fill) => itemsOf(menuBar, (builder) => assert.equal(builder.addSubMenu(parent, fill), builder));
  assert.equal(sub(false, enabled, () => {}).length, 0, 'an empty sub menu is left out');
  assert.equal(sub(false, off, (b) => b.addMenuItem('x', listener)).length, 0, 'a disabled action is left out');
  const kept = sub(false, enabled, (b) => b.addMenuItem('x', listener));
  assert.deepEqual([kept[0].label, kept[0].iconPath, kept[0].subItems.length, kept[0].disabled], ['Name', 's.png', 1, undefined]);
  assert.equal(sub(true, enabled, () => {})[0].disabled, true, 'in the bar an empty sub menu stays, greyed');
  assert.equal(sub(true, off, (b) => b.addMenuItem('x', listener))[0].disabled, true);
  assert.equal(sub(true, enabled, (b) => { b.addMenuItem(off); b.addSeparator(); })[0].disabled, true, 'nothing in it can be chosen');
  assert.equal(sub(true, enabled, (b) => { b.addMenuItem(off); b.addMenuItem(enabled); })[0].disabled, undefined);
});

function menuOf(build, options, menuBar = false) {
  const sourceElement = source();
  const menu = new JSPopupMenu(preferences, sourceElement, build, menuBar ? { menuBar: true, ...options } : options);
  return { menu, sourceElement, root: menu.getHTMLElement() };
}
const list = (root) => root.childNodes[0];
const entryNames = (root) => list(root).childNodes.map((li) => (li.className.includes('separator') ? '-' : li.className.includes('back') ? 'back' : li.childNodes[1]?.textContent));

test('a context menu opens where the click was, with a back item, the items, sub menus and separators; choosing an item closes it, then acts after 50 ms; a click on back closes it', () => {
  page.document.activeElement = null;
  const chosen = [];
  const closed = [];
  const { menu, sourceElement, root } = menuOf((builder, element) => {
    assert.equal(element, sourceElement);
    builder.addMenuItem('One', () => chosen.push('one'));
    builder.addCheckBoxItem('Check', () => chosen.push('check'), true);
    builder.addSeparator();
    builder.addSubMenu(action({}), (sub) => { sub.addMenuItem('Inner', () => chosen.push('inner')); sub.addSeparator(); });
    builder.addSeparator();
  }, { onClose: (inside) => closed.push(inside) });
  assert.equal(root.className, 'popup-menu');
  assert.equal(root.parentNode, page.document.body);
  const click = page.fire(sourceElement, 'contextmenu', { clientX: 30, clientY: 40 });
  assert.equal(click.defaultPrevented, true);
  assert.equal(JSPopupMenu.current, menu);
  assert.equal(root.className, 'popup-menu visible');
  assert.deepEqual([root.getAttribute('tabindex'), root.style.left, root.style.top, root.style.visibility], ['1000', '30px', '40px', 'visible']);
  // the trailing separator of the root menu is dropped, the sub menu's stays
  assert.deepEqual(entryNames(root), ['back', 'One', 'Check', '-', 'Name']);
  const one = list(root).childNodes[1];
  assert.equal(one.className, 'item');
  const check = list(root).childNodes[2];
  assert.equal(check.className, 'checkable selected item');
  assert.equal(check.childNodes[0].textContent, '\u2713');
  const inner = list(root).childNodes[4].childNodes[2];
  assert.deepEqual(inner.childNodes.map((li) => (li.className.includes('separator') ? '-' : li.className.includes('back') ? 'back' : li.childNodes[1].textContent)), ['back', 'Inner', '-']);
  // choosing: closes at once, acts later
  page.fire(one, 'click');
  assert.equal(JSPopupMenu.current, null);
  assert.deepEqual(closed, [true], 'the focus was in the menu (it takes it when it opens)');
  assert.deepEqual(chosen, []);
  runTimers();
  assert.deepEqual(chosen, ['one']);
  assert.equal(root.childNodes.length, 0);
  // opened again by a second right click: the open menu is closed first; the back item of the root closes it
  page.fire(sourceElement, 'contextmenu', { clientX: 1, clientY: 1 });
  page.fire(sourceElement, 'contextmenu', { clientX: 2, clientY: 2 });
  assert.equal(root.style.left, '2px');
  page.fire(list(root).childNodes[0], 'click');
  assert.equal(JSPopupMenu.current, null);
  // a menu opened by show closes the other one first, and the focus inside is told
  const other = menuOf((builder) => builder.addMenuItem('Other', () => {}));
  other.menu.show(other.sourceElement, 5, 6);
  menu.show(sourceElement, 7, 8);
  assert.equal(other.root.className, 'popup-menu');
  assert.equal(JSPopupMenu.current, menu);
  menu.close();
  assert.deepEqual(closed, [true, true, true, true]);
  menu.show(sourceElement, 7, 8);
  page.document.activeElement = null;
  menu.close();
  assert.equal(closed[4], false);
  // a context menu with an icon item and a disabled-less list; a menu that does not fit is moved by the model
  const wide = menuOf((builder) => builder.addMenuItem('Wide', () => {}));
  JSPopupMenu.closeOpenedMenu();
  assert.equal(JSPopupMenu.closeOpenedMenu(), false);
  wide.menu.show(wide.sourceElement, 995, 695);
  assert.equal(wide.root.style.left, '980px', 'kept 20 px from the right edge');
  menu.dispose();
  other.menu.dispose();
  wide.menu.dispose();
});

test('a menu with no source element, or an empty list of them, is refused; the bar menu cancels the browser menu and a context menu on a list of elements answers each', () => {
  assert.throws(() => new JSPopupMenu(preferences, [], () => {}), /empty list of elements/);
  assert.throws(() => new JSPopupMenu(preferences, null, () => {}), /empty list of elements/);
  const a = source();
  const b = source();
  const { menu, root } = menuOf(() => {}, undefined);
  const many = new JSPopupMenu(preferences, [a, b], (builder, element) => builder.addMenuItem(element === a ? 'A' : 'B', () => {}));
  page.fire(b, 'contextmenu', { clientX: 0, clientY: 0 });
  assert.equal(entryNames(many.getHTMLElement())[1], 'B');
  // a contextmenu event that is no mouse event shows nothing
  many.close();
  page.fire(a, 'contextmenu', {}, '');
  assert.equal(many.getHTMLElement().childNodes.length, 0);
  assert.equal(JSPopupMenu.current, null);
  // a context menu on the menu itself is the browser's, cancelled
  assert.equal(root.childNodes.length, 0);
  menu.dispose();
  many.dispose();
});

const barMenu = (build, options) => menuOf(build, options, true);
const keyOf = (key, init = {}) => ({ key, altKey: false, ctrlKey: false, metaKey: false, ...init });

test('a menu of the bar has roles and ARIA state, greyed disabled items with their shortcut, and a maximum height under its button', () => {
  const chosen = [];
  const cut = action({ [AbstractAction.ACCELERATOR_KEY]: 'meta X', icon: 'cut.png' }, false);
  const select = action({ [AbstractAction.ACCELERATOR_KEY]: 'control A' });
  const { menu, sourceElement, root } = barMenu((builder) => {
    builder.addMenuItem(cut);
    builder.addMenuItem(select);
    builder.items[1].actionName = 'SELECT_ALL';
    builder.addRadioButtonItem('Radio', () => chosen.push('radio'), true);
    builder.addCheckBoxItem('Box', () => {}, false);
    builder.addSubMenu(action({}, false), (sub) => sub.addMenuItem('x', () => {}));
    builder.addSubMenu(action({}), (sub) => sub.addMenuItem('Inner', () => chosen.push('inner')));
    builder.addSeparator();
    builder.addMenuItem('Last', () => {});
  });
  const items = (index) => list(root).childNodes[index];
  const click = page.fire(sourceElement, 'contextmenu', {}, 'Mouse');
  assert.equal(click.defaultPrevented, true, 'the browser menu stays away from the bar');
  menu.show(sourceElement, 100, 40);
  assert.equal(root.className, 'popup-menu menu-bar visible');
  assert.equal(root.style.maxHeight, '650px');
  assert.equal(list(root).getAttribute('role'), 'menu');
  assert.equal(items(0).getAttribute('aria-hidden'), 'true');
  const cutItem = items(1);
  assert.deepEqual(['role', 'tabindex', 'aria-disabled', 'data-action', 'aria-keyshortcuts'].map((name) => cutItem.getAttribute(name)), ['menuitem', '-1', 'true', null, 'Meta+X']);
  assert.equal(cutItem.className.includes('disabled'), true);
  assert.equal(cutItem.childNodes[0].getAttribute('alt'), '');
  assert.equal(cutItem.childNodes[2].className, 'shortcut');
  assert.equal(cutItem.childNodes[2].getAttribute('aria-hidden'), 'true');
  assert.equal(items(2).getAttribute('aria-keyshortcuts'), 'Control+A');
  assert.equal(items(2).getAttribute('data-action'), 'SELECT_ALL');
  const radio = items(3);
  assert.deepEqual([radio.getAttribute('role'), radio.getAttribute('aria-checked'), radio.childNodes[0].getAttribute('aria-hidden')], ['menuitemradio', 'true', 'true']);
  assert.deepEqual([items(4).getAttribute('role'), items(4).getAttribute('aria-checked')], ['menuitemcheckbox', 'false']);
  const greySub = items(5);
  assert.deepEqual([greySub.getAttribute('aria-haspopup'), greySub.getAttribute('aria-disabled'), greySub.className.includes('sub-menu')], ['menu', 'true', true]);
  const sub = items(6);
  assert.equal(sub.getAttribute('aria-haspopup'), 'menu');
  assert.equal(items(7).getAttribute('role'), 'separator');
  // a disabled item has no listener: a click does nothing; a disabled sub menu does not open
  page.fire(cutItem, 'click');
  page.fire(greySub, 'click');
  assert.equal(greySub.childNodes[2].className.includes('visible'), false);
  assert.equal(JSPopupMenu.current, menu);
  menu.close();
  menu.dispose();
});

test('a sub menu opens on a click and is put by the model on a mouseover: in the bar by its measured box, in a context menu by its client size (the style left and top are then bare numbers, as in the base)', () => {
  const build = (builder) => builder.addSubMenu(action({}), (sub) => sub.addMenuItem('Inner', () => {}));
  for (const menuBar of [true, false]) {
    const { menu, sourceElement, root } = menuOf(build, undefined, menuBar);
    menu.show(sourceElement, 0, 0);
    const parent = list(root).childNodes[1];
    const subMenu = parent.childNodes[2];
    page.measure(parent, { clientWidth: 150, rect: { left: 900, top: 650, width: 150, height: 20 } });
    page.measure(subMenu, { clientWidth: 200, clientHeight: 100, rect: { left: 0, top: 0, width: 200, height: 100 } });
    page.fire(parent, 'click');
    assert.equal(subMenu.className.includes('visible'), true);
    page.fire(parent, 'mouseover');
    assert.equal(subMenu.style.position, 'fixed');
    const unit = menuBar ? 'px' : '';
    assert.deepEqual([subMenu.style.left, subMenu.style.top], [`800${unit}`, `600${unit}`]);
    // the back item of a sub menu closes the sub menu only, the root's back item closes the menu
    page.fire(subMenu.childNodes[0], 'click');
    assert.equal(subMenu.className.includes('visible'), false);
    assert.equal(JSPopupMenu.current, menu);
    page.fire(list(root).childNodes[0], 'click');
    assert.equal(JSPopupMenu.current, null);
    menu.dispose();
  }
  // a back item with no parent counts as the root's
  const orphan = menuOf(build);
  orphan.menu.show(orphan.sourceElement, 0, 0);
  const detached = list(orphan.root);
  orphan.root.removeChild(detached);
  page.fire(detached.childNodes[0], 'click');
  orphan.menu.dispose();
});

test('focusItem gives the focus to the first or last enabled item, else the first or last item', () => {
  const off = action({}, false);
  const { menu, sourceElement, root } = barMenu((builder) => {
    builder.addMenuItem(off);
    builder.addSeparator();
    builder.addMenuItem('Two', () => {});
    builder.addMenuItem('Three', () => {});
    builder.addMenuItem(off);
  });
  const before = page.focused.length;
  menu.focusItem(false);
  assert.equal(page.focused.length, before, 'closed: no list, nothing to focus');
  menu.show(sourceElement, 0, 0);
  page.focused.length = 0;
  menu.focusItem();
  menu.focusItem(true);
  assert.deepEqual(page.focused.map((one) => one.childNodes[1].textContent), ['Two', 'Three']);
  menu.close();
  const none = barMenu((builder) => { builder.addMenuItem(off); builder.addMenuItem(off); });
  none.menu.show(none.sourceElement, 0, 0);
  page.focused.length = 0;
  none.menu.focusItem(false);
  none.menu.focusItem(true);
  assert.equal(page.focused[0], list(none.root).childNodes[1]);
  assert.equal(page.focused[1], list(none.root).childNodes[2]);
  none.menu.close();
  const empty = barMenu(() => {});
  empty.menu.show(empty.sourceElement, 0, 0);
  page.focused.length = 0;
  empty.menu.focusItem(false);
  assert.equal(page.focused.length, 0);
  empty.menu.close();
  menu.dispose(); none.menu.dispose(); empty.menu.dispose();
});

test('the keys of a menu of the bar: arrows wrap round the items (a disabled one takes the focus), Home and End, the horizontal keys go to the bar or open and close sub menus, Enter and Space choose, Tab closes; a key with a modifier is not handled', () => {
  const chosen = [];
  const horizontal = [];
  const off = action({}, false);
  const { menu, sourceElement, root } = barMenu((builder) => {
    builder.addMenuItem('One', () => chosen.push('one'));
    builder.addMenuItem(off);
    builder.addSubMenu(action({}), (sub) => { sub.addMenuItem('Inner', () => chosen.push('inner')); sub.addMenuItem('Inner 2', () => {}); });
    builder.addSubMenu(action({}, false), (sub) => sub.addMenuItem('x', () => {}));
  }, { onHorizontalKey: (direction) => horizontal.push(direction) });
  menu.show(sourceElement, 0, 0);
  let rows = list(root).childNodes;
  const press = (key, init) => page.fire(root, 'keydown', keyOf(key, init), 'Keyboard');
  const active = () => page.document.activeElement;
  // nothing active: ArrowDown reaches the first item, ArrowUp the one before the last (the base's formula)
  const first = press('ArrowDown');
  assert.deepEqual([first.defaultPrevented, first.stopped], [true, true]);
  assert.equal(active(), rows[1]);
  press('ArrowDown');
  assert.equal(active(), rows[2], 'a disabled item takes the focus');
  press('ArrowUp'); press('ArrowUp');
  assert.equal(active(), rows[4], 'wrapped to the last');
  press('ArrowDown');
  assert.equal(active(), rows[1]);
  press('End');
  assert.equal(active(), rows[4]);
  press('Home');
  assert.equal(active(), rows[1]);
  // Enter and Space choose: the menu closes and the action runs later
  press('Enter');
  assert.equal(JSPopupMenu.current, null);
  runTimers();
  assert.deepEqual(chosen, ['one']);
  menu.show(sourceElement, 0, 0);
  rows = list(root).childNodes;
  page.document.activeElement = null;
  // modifiers are the page's
  assert.equal(press('ArrowDown', { ctrlKey: true }).defaultPrevented, false);
  assert.equal(press('ArrowDown', { altKey: true }).defaultPrevented, false);
  assert.equal(press('ArrowDown', { metaKey: true }).defaultPrevented, false);
  assert.equal(press('a').defaultPrevented, false);
  // the horizontal keys: no sub menu under the focus: the bar is asked
  rows[1].focus();
  press('ArrowRight'); press('ArrowLeft');
  assert.deepEqual(horizontal, [1, -1]);
  // a sub menu opens with ArrowRight (focus on its first item), Enter and Space open it too, ArrowLeft closes it and gives the focus back
  rows[3].focus();
  press('ArrowRight');
  const subMenu = rows[3].childNodes[2];
  assert.equal(subMenu.className.includes('visible'), true);
  assert.equal(active(), subMenu.childNodes[1]);
  press('ArrowDown'); press('ArrowDown');
  assert.equal(active(), subMenu.childNodes[1], 'the arrows wrap inside the sub menu');
  press('ArrowLeft');
  assert.equal(subMenu.className.includes('visible'), false);
  assert.equal(active(), rows[3]);
  assert.deepEqual(horizontal, [1, -1], 'the sub menu took it');
  press(' ');
  assert.equal(subMenu.className.includes('visible'), true);
  subMenu.classList.remove('visible');
  rows[3].focus();
  press('Enter');
  assert.equal(active(), subMenu.childNodes[1]);
  // a disabled sub menu does not open; Enter on a disabled item does nothing
  rows[4].focus();
  press('Enter');
  assert.equal(rows[4].childNodes[2].className.includes('visible'), false);
  rows[2].focus();
  press('Enter');
  assert.equal(JSPopupMenu.current, menu);
  // ArrowLeft with no horizontal handler, and Enter with nothing active
  const quiet = barMenu((builder) => builder.addMenuItem('Q', () => {}));
  quiet.menu.show(quiet.sourceElement, 0, 0);
  page.document.activeElement = null;
  page.fire(quiet.root, 'keydown', keyOf('ArrowLeft'), 'Keyboard');
  page.fire(quiet.root, 'keydown', keyOf('ArrowRight'), 'Keyboard');
  page.fire(quiet.root, 'keydown', keyOf('Enter'), 'Keyboard');
  assert.equal(JSPopupMenu.current, quiet.menu);
  // Tab closes; a menu with no items answers arrows with nothing
  page.fire(quiet.root, 'keydown', keyOf('Tab'), 'Keyboard');
  assert.equal(JSPopupMenu.current, null);
  const bare = barMenu(() => {});
  bare.menu.show(bare.sourceElement, 0, 0);
  for (const key of ['ArrowDown', 'ArrowUp', 'Home', 'End']) assert.equal(page.fire(bare.root, 'keydown', keyOf(key), 'Keyboard').defaultPrevented, true);
  // a menu with no list (closed) and a key that is no keyboard event
  bare.menu.close();
  assert.equal(page.fire(bare.root, 'keydown', keyOf('ArrowDown'), 'Keyboard').defaultPrevented, false);
  assert.equal(page.fire(bare.root, 'keydown', keyOf('ArrowDown'), '').defaultPrevented, false);
  menu.close();
  menu.dispose(); quiet.menu.dispose(); bare.menu.dispose();
});

test('an item with an icon shows it; a sub menu that is open and has no list inside opens nothing', () => {
  const withIcon = action({ icon: 'a.png' });
  const { menu, sourceElement, root } = menuOf((builder) => { builder.addMenuItem(withIcon); builder.addRadioButtonItem('R', () => {}, true); });
  menu.show(sourceElement, 0, 0);
  const icon = list(root).childNodes[1].childNodes[0];
  assert.deepEqual([icon.tagName, icon.src, icon.className], ['IMG', 'a.png', 'visible icon']);
  const radio = list(root).childNodes[2];
  assert.deepEqual([radio.childNodes[0].tagName, radio.childNodes[0].textContent, radio.childNodes[0].className], ['SPAN', '\u2713', 'visible icon']);
  menu.close();
  menu.dispose();
  // a checkable item with an icon keeps its icon; an unselected one has a blank
  const mixed = menuOf((builder) => { builder.items.push({ label: 'M', iconPath: 'm.png', mode: 'checkbox', selected: false }); builder.addCheckBoxItem('B', () => {}, false); });
  mixed.menu.show(mixed.sourceElement, 0, 0);
  assert.equal(list(mixed.root).childNodes[1].childNodes[0].tagName, 'IMG');
  assert.equal(list(mixed.root).childNodes[2].childNodes[0].textContent, '\u00a0');
  mixed.menu.close();
  mixed.menu.dispose();
  // an item of the bar with a sub menu that has no list element: the key opens what there is
  const bar = barMenu((builder) => builder.addSubMenu(action({}), (sub) => sub.addMenuItem('x', () => {})));
  bar.menu.show(bar.sourceElement, 0, 0);
  const row = list(bar.root).childNodes[1];
  row.removeChild(row.childNodes[2]);
  row.focus();
  page.fire(bar.root, 'keydown', keyOf('Enter'), 'Keyboard');
  assert.equal(page.document.activeElement, row);
  bar.menu.close();
  bar.menu.dispose();
});
