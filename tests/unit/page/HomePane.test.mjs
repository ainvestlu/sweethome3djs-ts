// The home's pane (sh3djs/src/ui/HomePane.ts and the classes it is made of) where it differs from the base's class on purpose: the menu of a touch screen opens (defect 874), messages, errors and the name
// of a point of view are asked in the page and not by the browser's own boxes, a piece added to the catalogue is dragged at once, and a page that lacks what the pane needs says so.
import assert from 'node:assert/strict';
import test from 'node:test';
import { pageArray } from '../support/core.mjs';
import { homePaneOf, homePanePage, tree } from '../support/home-pane-page.mjs';

const page = homePanePage();
for (const name of ['alert', 'prompt', 'confirm']) page[name] = () => { throw new Error(`the browser's own ${name}`); };

function paneOf(options = {}) {
  for (const node of [...page.document.body.childNodes]) page.document.body.removeChild(node);
  page.window = page;
  page.coarse = options.coarse === true;
  page.lines.splice(0);
  const given = homePaneOf(page, options);
  const at = (id) => page.document.getElementById(id);
  const fire = (target, type, init = {}, kind = 'Mouse') => {
    const event = new page[`${kind}Event`](type, { target, currentTarget: target, button: 0, buttons: 0, detail: 1, ...init });
    if (target === page) page.dispatchEvent(event); else target.dispatch(type, event);
    return event;
  };
  const dialog = () => { page.runTimers(500); return page.JSDialog.getTopMostDialog(); };
  const text = (element) => tree(element).filter((line) => line.trim().startsWith('"')).map((line) => line.trim().slice(1, -1));
  return { ...given, at, fire, dialog, text, press: (query) => { const button = dialog().findElement(query); fire(button, 'click'); } };
}

test('the menu button of a touch screen opens the menu over itself, without the click reaching the page (defect 874)', () => {
  const { pane, at, fire } = paneOf({ coarse: true });
  const button = at('application-menu-toolbar').querySelector('button');
  page.measure(button, { rect: { left: 10, top: 20, width: 30, height: 40 } });
  const event = fire(button, 'click');
  assert.equal(event.stopped, true);
  assert.equal(event.defaultPrevented, true);
  const menu = page.JSPopupMenu.current;
  assert.ok(menu !== null);
  assert.deepEqual([menu.getHTMLElement().style.left, menu.getHTMLElement().style.top], ['25px', '40px']);
  page.JSPopupMenu.closeOpenedMenu();
  pane.dispose();
});

test('with a mouse the menu button opens nothing', () => {
  const { pane } = paneOf();
  pane.getAction('SHOW_APPLICATION_MENU').actionPerformed(new page.MouseEvent('click', {}));
  assert.ok(page.JSPopupMenu.current === null);
  pane.dispose();
});

test('an error and a message are shown in the page, their markup as text', () => {
  const { pane, dialog, text, press } = paneOf();
  for (const [show, title] of [['showError', 'Error'], ['showMessage', 'Message']]) {
    pane[show]('No room for <b>this</b>');
    const words = text(dialog().getHTMLElement());
    assert.equal(words[0], title);
    assert.ok(words.includes('No room for <b>this</b>'), words.join('|'));
    press('.dialog-cancel-button');
    assert.ok(dialog() === null);
  }
  pane.dispose();
});

test('a point of view is stored under the name typed, without the spaces around it; an empty name and a cancelled dialog store nothing', () => {
  const home = new page.Home();
  const named = (name) => { const camera = home.getObserverCamera().clone(); camera.setName(name); return camera; };
  home.setStoredCameras(page.pageArray([named('Garden'), named(null)]));
  const { pane, controller, dialog, press } = paneOf({ home });
  const stored = [];
  controller.getHomeController3D().storeCamera = (name) => { stored.push(name); };
  for (const [typed, button] of [['  Kitchen ', '.dialog-ok-button'], ['  ', '.dialog-ok-button'], ['Hall', '.dialog-cancel-button']]) {
    assert.equal(pane.showStoreCameraDialog('Garden 2'), null);
    const input = dialog().getInput('camera-name');
    assert.equal(input.value, 'Garden 2');
    assert.deepEqual(Array.from(dialog().findElements('option'), (option) => option.value ?? option.getAttribute('value')), ['Garden', '']);
    input.value = typed;
    press(button);
    assert.ok(dialog() === null);
  }
  assert.deepEqual(stored, ['Kitchen']);
  pane.dispose();
});

test('each tool gives the plan its own mode, and only its button stays pressed', () => {
  const { pane, controller } = paneOf();
  const { Mode } = page.PlanController;
  for (const [type, mode] of [['SELECT', 'SELECTION'], ['PAN', 'PANNING'], ['CREATE_WALLS', 'WALL_CREATION'], ['CREATE_ROOMS', 'ROOM_CREATION'], ['CREATE_POLYLINES', 'POLYLINE_CREATION'],
    ['CREATE_DIMENSION_LINES', 'DIMENSION_LINE_CREATION'], ['CREATE_LABELS', 'LABEL_CREATION']]) {
    pane.getAction(type).actionPerformed();
    assert.equal(controller.getPlanController().getMode(), Mode[mode], type);
    assert.deepEqual(['SELECT', 'PAN', 'CREATE_WALLS', 'CREATE_ROOMS', 'CREATE_POLYLINES', 'CREATE_DIMENSION_LINES', 'CREATE_LABELS'].filter((other) => pane.getAction(other).isSelected()), [type]);
  }
  pane.dispose();
});

test('a piece added to the catalogue is dragged at once', () => {
  const { pane, controller, at, fire } = paneOf();
  const { CatalogPieceOfFurniture, URLContent } = page;
  at('furniture-catalog').removeChild(at('furniture-catalog').querySelector('.selected'));
  pane.setTransferEnabled(true);
  const piece = new CatalogPieceOfFurniture('Lamp', new URLContent('http://x/lamp.png'), new URLContent('http://x/lamp.obj'), 40, 40, 80, true, false);
  controller.getFurnitureCatalogController().setSelectedFurniture(page.pageArray([piece]));
  const shown = page.document.createElement('div');
  shown.className = 'furniture selected';
  at('furniture-catalog').appendChild(shown);
  const event = fire(at('furniture-catalog'), 'touchstart', { target: shown, targetTouches: [{ clientX: 1, clientY: 1 }], changedTouches: [] }, 'Touch');
  assert.equal(event.defaultPrevented, true);
  const over = [{ clientX: 500, clientY: 100 }];
  assert.equal(fire(page, 'touchmove', { targetTouches: over, changedTouches: over }, 'Touch').defaultPrevented, true);
  assert.ok(page.lines.includes('plan cursor copy'));
  // it has no icon yet: nothing follows the finger
  assert.equal(page.document.body.childNodes.filter((node) => node.tagName === 'IMG').length, 0);
  fire(page, 'touchend', { targetTouches: [], changedTouches: over }, 'Touch');
  assert.equal(page.lines.at(-1), 'plan cursor default');
  pane.setTransferEnabled(false);
  pane.dispose();
});

test('a page without what the pane needs says what is missing', () => {
  assert.throws(() => page.Dom.byId('nowhere'), /No element nowhere in the page/);
  const { pane } = paneOf();
  assert.throws(() => new page.HomePane('elsewhere', new page.Home(), null, null), /No element elsewhere/);
  assert.equal(pane.getAction('NOTHING'), null);
  assert.throws(() => pane.actions.get('NOTHING'), /No action NOTHING/);
  pane.setActionEnabled('NOTHING', true);
  assert.throws(() => page.HomeDialogs.part({ findElement: () => null }, '.x'), /No \.x in a dialog/);
  pane.dispose();
  assert.throws(() => paneOf({ prepare: ({ views }) => { views.view3D.__proto__ = {}; } }), /four views/);
});

test('a save question asked without a listener is answered all the same', () => {
  const { pane, dialog, press } = paneOf();
  assert.equal(pane.confirmSave('house'), page.HomeView.SaveAnswer.CANCEL);
  press('.dialog-ok-button');
  assert.ok(dialog() === null);
  pane.dispose();
});

test('pasting with an empty clipboard adds nothing', () => {
  const { pane, home } = paneOf();
  assert.equal(pane.isClipboardEmpty(), true);
  assert.deepEqual(Array.from(pane.clipboard.copyItems()), []);
  assert.equal(home.getFurniture().length, 0);
  pane.dispose();
});

test('levels and points of view without a name are listed with an empty one, and a menu leaves out an action the page has not', () => {
  const home = new page.Home();
  for (const [name, elevation] of [['Ground', 0], [null, 250]]) { const level = new page.Level(name ?? '', elevation, 12, 250); level.setName(name); home.addLevel(level); }
  const camera = home.getObserverCamera().clone();
  camera.setName(null);
  home.setStoredCameras(page.pageArray([camera]));
  const { pane, at, fire, text } = paneOf({ home, computer: false });
  assert.equal(at('level-selector').querySelectorAll('option').length, 2);
  assert.deepEqual(text(at('level-selector')), ['Ground']);
  const openMenu = (index) => { fire(at(`home-pane-menubar-button-${index}`), 'click'); const root = page.JSPopupMenu.current.getHTMLElement(); const shown = { words: text(root), items: root.querySelectorAll('.item').length }; page.JSPopupMenu.closeOpenedMenu(); return shown; };
  assert.equal(openMenu(0).words.some((word) => /computer/i.test(word)), false);
  const { items } = openMenu(4);
  home.setStoredCameras(page.pageArray([]));
  assert.ok(items > openMenu(4).items);
  pane.dispose();
});

test('a splitter whose panes are not displayed starts at the edge', () => {
  const { pane, at } = paneOf({ prepare: () => { Object.defineProperty(page.document.getElementById('catalog-furniture-pane'), 'offsetParent', { value: null }); }, home: (() => { const home = new page.Home(); home.setProperty('com.eteks.sweethome3d.SweetHome3D.MainPaneDividerLocation', '120'); return home; })() });
  assert.equal(at('furniture-plan-splitter').style.left, '0px');
  pane.dispose();
});

test('a page opened with a mouse, then used with a finger, opens the application menu and not the catalogue\'s (defect 893)', () => {
  const { pane, at, fire } = paneOf();
  page.coarse = true;
  fire(at('application-menu-toolbar').querySelector('button'), 'click');
  const words = tree(page.JSPopupMenu.current.getHTMLElement()).join(' ');
  page.JSPopupMenu.closeOpenedMenu();
  pane.dispose();
  const touch = paneOf({ coarse: true });
  touch.fire(touch.at('application-menu-toolbar').querySelector('button'), 'click');
  assert.equal(words, tree(page.JSPopupMenu.current.getHTMLElement()).join(' '));
  page.JSPopupMenu.closeOpenedMenu();
  touch.pane.dispose();
});

test('the containers\' buttons show while the home has a container, and can be pressed once one is selected', () => {
  const { pane, at, controller } = paneOf();
  const home = controller.home;
  const states = () => ['JOIN_SHELLS', 'TURN_SHELLS'].map((name) => { const button = at(`toolbar-button-${name}`); return [button.hidden, button.disabled]; });
  assert.deepEqual(states(), [[true, true], [true, true]]);
  const box = new page.HomePieceOfFurniture(new page.CatalogPieceOfFurniture(null, 'Box', null, null, null, null, null, null, null, null, null, 600, 240, 260, 0, 1, true, null, null,
    false, null, null, true, true, true, true, null, null, null, { wallsThickness: '15' }, null), pageArray(page, ['wallsThickness']));
  home.addPieceOfFurniture(box);
  home.setSelectedItems([]);
  assert.deepEqual(states(), [[false, true], [false, true]]);
  home.setSelectedItems([box]);
  assert.deepEqual(states(), [[false, true], [false, false]], 'nothing to join it with');
  home.deletePieceOfFurniture(box);
  assert.deepEqual(states(), [[true, true], [true, true]]);
  pane.dispose();
});

test('Ctrl+S saves the home, from a text field too, once however long it is held; the browser never saves the page, not even when there is nothing to save or a dialog is open', () => {
  const { pane, controller, at, fire, dialog } = paneOf();
  const saved = [];
  controller.save = () => saved.push('saved');
  const save = pane.getAction('SAVE');
  assert.equal(save.getValue(page.AbstractAction.ACCELERATOR_KEY), 'control S');
  const press = (init = {}) => fire(page, 'keydown', { keyCode: 83, ctrlKey: true, target: at('home-plan'), ...init }, 'Keyboard');
  save.setEnabled(true);
  const event = press();
  assert.deepEqual([saved.length, event.defaultPrevented, event.stopped], [1, true, true]);
  press({ target: page.document.createElement('input') });
  assert.equal(saved.length, 2);
  assert.equal(press({ repeat: true }).defaultPrevented, true);
  assert.equal(press({ ctrlKey: false }).defaultPrevented, false);
  save.setEnabled(false);
  assert.equal(press().defaultPrevented, true);
  save.setEnabled(true);
  pane.showMessage('Wait');
  assert.ok(dialog() !== null);
  assert.equal(press().defaultPrevented, true);
  assert.equal(saved.length, 2);
  dialog().close();
  pane.dispose();
  assert.equal(press().defaultPrevented, false);
  assert.equal(saved.length, 2);
});
