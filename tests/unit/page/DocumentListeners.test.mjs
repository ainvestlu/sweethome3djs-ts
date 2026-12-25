// DocumentListeners (sh3djs/src/ui/DocumentListeners.ts; the page-code wave, plan 6, Task 10), against the base's toolkit.js (git show 78d70cf7:sh3djs/src/toolkit.js, :1420-1460, the
// "global initializations" it ran when it loaded): a click or a touch outside the open popup menu closes it and goes no further, Escape closes the open selection panel of a combo box
// or else the top most dialog and the open menu, Enter goes to `JSDialog.pressEnter`; any other key does nothing. The converted classes are replaced by spies, so the test asks what
// the listeners decide; the classes themselves are tested in JSPopupMenu.test.mjs, JSComboBox.test.mjs and JSDialog.test.mjs, and the e2e suites (ui-menus, ui-dialogs-*) run them
// in Chromium.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';
import { installUiDom } from '../support/ui-dom.mjs';

const page = loadCore({ stubs: ['document', 'blob', 'template', 'navigator', 'setTimeout'] });
installUiDom(page);
const { DocumentListeners, JSPopupMenu, JSComboBox, JSDialog } = page;

const documentListeners = [];
page.document.addEventListener = (type, listener) => documentListeners.push([type, listener]);

const calls = [];
const state = { menuElement: null, menuOpen: true, comboOpen: false };
Object.defineProperty(JSPopupMenu, 'current', { get: () => (state.menuElement === null ? null : { getHTMLElement: () => state.menuElement }), configurable: true });
JSPopupMenu.closeOpenedMenu = () => { calls.push('menu'); return state.menuOpen; };
JSComboBox.closeOpenedSelectionPanel = () => { calls.push('combo'); return state.comboOpen; };
JSDialog.closeTopMostDialog = () => { calls.push('dialog'); };
JSDialog.pressEnter = () => { calls.push('enter'); };

const element = (parent = null) => {
  const created = page.document.createElement('div');
  if (parent !== null) parent.appendChild(created);
  return created;
};
const keydown = (init) => documentListeners.filter(([type]) => type === 'keydown').forEach(([, listener]) => listener({ ...init }));
const clickAt = (target, type = 'click') => {
  const event = { type, target, stopped: false, prevented: false, stopPropagation() { this.stopped = true; }, preventDefault() { this.prevented = true; } };
  page.windowListeners(type).forEach((listener) => listener(event));
  return event;
};

test('the document closes the open menu on a click or a touch outside it, and Escape and Enter reach the combo box, the dialogs and the menu; installing twice adds nothing', () => {
  assert.equal(page.windowListeners('click').length + page.windowListeners('touchstart').length + documentListeners.length, 0, 'nothing runs when the script loads');
  DocumentListeners.install();
  DocumentListeners.install();
  assert.deepEqual([page.windowListeners('click').length, page.windowListeners('touchstart').length, documentListeners.length], [1, 1, 1]);

  // no menu is open: a click does nothing
  state.menuElement = null;
  const none = clickAt(element());
  assert.deepEqual([calls.length, none.stopped, none.prevented], [0, false, false]);

  // a click inside the menu (or on the menu) leaves it open
  const menu = element();
  state.menuElement = menu;
  const inside = clickAt(element(menu));
  const onMenu = clickAt(menu);
  assert.deepEqual([calls.length, inside.stopped, onMenu.prevented], [0, false, false]);

  // a click outside closes it, and goes no further; a touch does the same
  state.menuOpen = true;
  const outside = clickAt(element());
  assert.deepEqual([calls.splice(0), outside.stopped, outside.prevented], [['menu'], true, true]);
  const touch = clickAt(element(), 'touchstart');
  assert.deepEqual([calls.splice(0), touch.stopped, touch.prevented], [['menu'], true, true]);
  // a menu that was not open any more (the answer is false): the click goes on
  state.menuOpen = false;
  const gone = clickAt(element());
  assert.deepEqual([calls.splice(0), gone.stopped, gone.prevented], [['menu'], false, false]);
  // a target that is not an element (the document itself) is outside
  state.menuOpen = true;
  const document = clickAt(null);
  assert.deepEqual([calls.splice(0), document.stopped], [['menu'], true]);

  // Escape closes the open panel of a combo box and nothing else
  state.comboOpen = true;
  keydown({ key: 'Escape', keyCode: 27 });
  assert.deepEqual(calls.splice(0), ['combo']);
  // with no panel open, the top most dialog and then the menu
  state.comboOpen = false;
  keydown({ key: 'Escape', keyCode: 27 });
  assert.deepEqual(calls.splice(0), ['combo', 'dialog', 'menu']);
  // an old browser's event has the key code only, and Enter is the dialog's
  keydown({ keyCode: 27 });
  assert.deepEqual(calls.splice(0), ['combo', 'dialog', 'menu']);
  keydown({ key: 'Enter', keyCode: 13 });
  assert.deepEqual(calls.splice(0), ['enter']);
  keydown({ key: 'a', keyCode: 65 });
  assert.deepEqual(calls.splice(0), []);
});
