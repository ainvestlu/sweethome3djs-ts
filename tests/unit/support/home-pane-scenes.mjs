// What the home pane does, scene by scene (page-code wave, plan 7, step 4): its actions and what each calls, its tool bar, its menus, its menu bar, its splitters, the furniture dragged from the
// catalogue, its dialogs, its keys, and what it leaves when it goes. `node home-pane-scenes.mjs <the base's HomePane.js>` writes the base's lines, the fixture
// tests/unit/fixtures/page/home-pane/base-output.txt.gz; HomePaneBase.test.mjs compares the class's with them.
import fs from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { installBaseDom } from './plan-page.mjs';
import { furnish } from './plan-scenes.mjs';
import { setBrowser } from './plan-traces.mjs';
import { homePaneOf, homePanePage, spy, tree } from './home-pane-page.mjs';

/** The methods of a controller that act: every public one that asks nothing and listens to nothing. */
const acting = (controller) => {
  const names = new Set();
  for (let up = Object.getPrototypeOf(controller); up !== null && up !== Object.prototype; up = Object.getPrototypeOf(up)) {
    for (const name of Object.getOwnPropertyNames(up)) if (typeof up[name] === 'function' && name !== 'constructor' && !/^(get|is|add.*Listener|remove.*Listener)/.test(name)) names.add(name);
  }
  return [...names];
};

/** What a scene does with a pane. */
function hands(scene) {
  const { page, pane, controller } = scene;
  const at = (id) => page.document.getElementById(id);
  const fire = (target, type, init = {}, kind = 'Mouse') => {
    const event = new page[`${kind}Event`](type, { target, currentTarget: target, button: 0, buttons: 0, detail: 1, altKey: false, ctrlKey: false, metaKey: false, shiftKey: false, ...init });
    if (target === page) page.dispatchEvent(event);
    else if (target === page.document) for (const listener of page.documentListeners(type)) listener(event);
    else for (let up = target; up !== null && up !== undefined && !(up !== target && (event.stopped || kind === 'Mouse')); up = up.parentNode) up.dispatch?.(type, event);
    page.say(`${type}${event.defaultPrevented ? ' prevented' : ''}${event.stopped ? ' stopped' : ''}${event.stoppedNow ? ' stopped now' : ''}`);
    return event;
  };
  const values = (action) => [`enabled ${action.isEnabled()}`, ...action.getKeys().filter((key) => !/^(ResourceClass|ResourcePrefix)$/.test(key)).sort().map((key) => {
    const value = action.getValue(key);
    return `${key}=${Array.isArray(value) || typeof value === 'object' ? `group of ${value.length}` : String(value)}`;
  })].join(' | ');
  const menu = () => {
    const root = page.JSPopupMenu.current;
    page.lines.push(...(root === null ? ['no menu'] : tree(root.getHTMLElement())));
  };
  return {
    ...scene, at, fire, menu,
    say: (text) => page.say(`-- ${text}`),
    show: (id) => page.lines.push(...tree(at(id))),
    action: (key) => pane.getActionMap()[key],
    actions: () => { for (const [key, action] of Object.entries(pane.getActionMap())) page.say(`${key}: ${action.getKeys === undefined ? 'no table' : values(action)}`); },
    states: () => page.say(Object.entries(pane.getActionMap()).filter(([, action]) => action.isEnabled !== undefined).map(([key, action]) => `${key}${action.isEnabled() ? '+' : '-'}${action.getValue('SwingSelectedKey') === true ? '*' : ''}`).join(' ')),
    mute: () => {
      const seen = new Set();
      for (const one of [controller, controller.getPlanController(), controller.getFurnitureController(), controller.getHomeController3D(), controller.getFurnitureCatalogController()]) {
        if (!seen.has(one)) spy(page, one, acting(one));
        seen.add(one);
      }
      controller.setHomeProperty = (name, value) => page.say(`setHomeProperty(${name.split('.').pop()}, ${value})`);
    },
    open: (id, init = {}) => { fire(at(id), 'contextmenu', { clientX: 30, clientY: 40, ...init }); menu(); },
    /** Chooses the entry of the open menu whose text is `text`, the last one of that text when `last`. */
    choose: (text, last = false) => {
      const root = page.JSPopupMenu.current.getHTMLElement();
      const entries = root.querySelectorAll('li').filter((one) => one.childNodes.some((part) => part.textContent === text));
      const entry = entries[last ? entries.length - 1 : 0];
      if (entry === undefined) throw new Error(`no entry ${text}`);
      fire(entry, 'click');
      page.runTimers(0);
    },
    dialog: () => {
      page.runTimers(100);
      const top = page.JSDialog.getTopMostDialog();
      page.lines.push(...(top === null ? ['no dialog'] : tree(top.getHTMLElement())));
      return top;
    },
    press: (text) => {
      const button = page.JSDialog.getTopMostDialog().findElements('button').find((one) => one.textContent === text);
      button.dispatch('click', new page.MouseEvent('click', { target: button }));
      page.runTimers(500);
    },
    key: (keyCode, init = {}) => fire(page.document, 'keydown', { keyCode, target: page.document.body, ...init }, 'Keyboard'),
    settle: () => { page.runTimers(100); page.runFrames(); },
  };
}

const PIECE = (page) => {
  const { CatalogPieceOfFurniture, FurnitureCategory, URLContent } = page;
  const piece = new CatalogPieceOfFurniture('Stool', new URLContent('test://icon.png'), new URLContent('test://model.obj'), 40, 30, 60, 0, true, null, null, null, 0, null, null, 0, 0, 1, true);
  return { piece, category: new FurnitureCategory('Mine') };
};

/** A home with levels, items of each kind and two stored cameras. */
function lived({ page, home, items }) {
  const ground = new page.Level('Ground', 0, 12, 250);
  const first = new page.Level('First', 262, 12, 250);
  home.addLevel(ground);
  home.addLevel(first);
  home.setSelectedLevel(ground);
  for (const all of [home.getFurniture(), home.getWalls(), home.getRooms(), home.getPolylines(), home.getDimensionLines(), home.getLabels()]) for (const item of all) item.setLevel(ground);
  const camera = home.getObserverCamera().clone();
  camera.setName('Front <b>door</b>');
  const other = home.getTopCamera().clone();
  other.setName('Garden');
  home.setStoredCameras(page.pageArray([camera, other]));
  Object.assign(items, { ground, first, camera, other });
}

const BAR = ['catalogue', 'furniture', 'plan', '3D view'];
const VIEWS = { catalogue: 'furniture-catalog', furniture: 'furniture-view', plan: 'home-plan', '3D view': 'home-3D-view' };
const legacy = (page) => page.localStorage.setItem('sweethome3djs-ts.menus', 'legacy');

const DRAGS = {
  mouse: { down: 'mousedown', move: 'mousemove', up: 'mouseup', kind: 'Mouse', on: 'furniture-catalog', init: (x, y, buttons = 1) => ({ clientX: x, clientY: y, buttons }) },
  touch: { down: 'touchstart', move: 'touchmove', up: 'touchend', kind: 'Touch', on: null, init: (x, y, buttons = 1) => ({ button: undefined, targetTouches: buttons === 1 ? [{ clientX: x, clientY: y }] : [], changedTouches: [{ clientX: x, clientY: y }] }) },
};

/** A scene of the furniture dragged: the first piece of the catalogue is selected and carried through `path`, each place an [x, y]. */
function drag(given, path, { by = 'mouse', then = () => {} } = {}) {
  const { page, at, fire, say } = given;
  const { down, move, up, kind, on, init } = DRAGS[by];
  const icon = at('furniture-catalog').querySelector('.furniture.selected');
  const carried = () => page.document.body.childNodes.filter((node) => node.tagName === 'IMG').forEach((node) => page.lines.push(...tree(node)));
  fire(on === null ? icon : at(on), down, { target: icon, ...init(100, 100) }, kind);
  path.forEach(([x, y], index) => {
    say(`to ${x} ${y}`);
    fire(page, move, init(x, y), kind);
    carried();
    then(index, given);
  });
  const [x, y] = path[path.length - 1];
  say('released');
  fire(page, up, init(x, y, 0), kind);
  carried();
}

const dropping = (options = {}) => ({
  furnished: options.empty !== true,
  prepare: (given) => { lived(given); if (options.prepare !== undefined) options.prepare(given); },
  run: (given) => {
    const { page, controller, preferences, home, pane } = given;
    const { piece } = PIECE(page);
    controller.getFurnitureCatalogController().getSelectedFurniture = () => page.pageArray(options.nothing ? [] : [piece]);
    preferences.setEditingIn3DViewEnabled(options.in3D !== false);
    for (const method of ['startDraggedItems', 'moveMouse', 'stopDraggedItems']) controller.getPlanController()[method] = (...args) => page.say(`${method}(${args.map((one) => (typeof one === 'number' ? one : one.length)).join(', ')})`);
    spy(page, controller, ['drop']);
    page.floor = (x, y, elevation) => page.pageArray([x - 100, y - 200, elevation]);
    options.run({ ...given, home, pane });
  },
});

/** Drops the piece in the 3D view over `picked`. */
const onto = (label, picked, more = {}) => [`dropped in the 3D view on ${label}`, dropping({ ...more, run: (given) => {
  const { page, home } = given;
  page.picked = picked(given);
  const [x, y] = more.from ?? [900, -200];
  home.getCamera().setX(x); home.getCamera().setY(y); home.getCamera().setZ(170);
  drag(given, [[400, 450], [420, 460]]);
} })];

const shelf = (page, home, items) => {
  const { CatalogShelfUnit, HomeShelfUnit } = page;
  const made = new HomeShelfUnit(new CatalogShelfUnit(null, 'Shelf', null, null, null, null, null, null, items.icon, null, items.model, 80, 30, 200, 0, 1, page.pageArray([0.2, 0.6]), null, true, null, null, false, null, null, true, true, true, true, null, null, null, null, null));
  made.setX(450); made.setY(200); made.setLevel(home.getSelectedLevel());
  return made;
};

const SPLITTERS = { plan: 'furniture-plan-splitter', views: 'plan-3D-view-splitter', column: 'catalog-furniture-splitter' };
const showSplitters = ({ page, at, container }) => {
  for (const id of [...Object.values(SPLITTERS), 'catalog-furniture-pane', 'plan-3D-view-pane', 'home-plan', 'home-3D-view', 'furniture-catalog', 'furniture-view']) page.lines.push(tree(at(id))[0]);
  page.say(`edge ${container.style.getPropertyValue('--column-edge')} bottom ${container.style.getPropertyValue('--toolbar-bottom')}`);
};
const splitterDrag = (given, id, places, touch = false) => {
  const { page, at, fire, say } = given;
  const init = (x, y) => (touch ? { touches: [{ clientX: x, clientY: y }] } : { clientX: x, clientY: y });
  fire(at(id), touch ? 'touchstart' : 'mousedown', init(...places[0]));
  page.lines.push(tree(at(id))[0]);
  for (const [x, y] of places.slice(1)) { say(`${x} ${y}`); fire(page, touch ? 'touchmove' : 'mousemove', init(x, y)); showSplitters(given); }
  fire(page, touch ? 'touchend' : 'mouseup', { touches: [], clientX: 0, clientY: 0 });
  showSplitters(given);
  fire(page, 'mousemove', { clientX: 1, clientY: 1 });
};

const scenes = {
  'the actions': { run: ({ actions, states, controller, home, preferences, pane, page, say }) => {
    actions();
    say('the pane says each state');
    pane.setEnabled(page.HomeView.ActionType.PRINT, true); pane.setActionEnabled('SAVE_TO_COMPUTER', false); pane.setActionEnabled('NONE', true);
    states();
    say('undo and redo names');
    pane.setUndoRedoName('Undo Add wall', 'Redo Move'); page.say(String(pane.getActionMap().UNDO.getValue('Name'))); page.say(String(pane.getActionMap().REDO.getValue('ShortDescription')));
    pane.setUndoRedoName(null, null); page.say(String(pane.getActionMap().UNDO.getValue('Name'))); page.say(String(pane.getActionMap().REDO.getValue('ShortDescription')));
    say(`${home.getName()} ${preferences.getCurrency()} ${controller.getVersion()} ${pane.getHTMLElement().id}`);
  } },
  'what each action calls': { furnished: true, prepare: lived, run: ({ pane, mute, page }) => {
    mute();
    for (const [key, action] of Object.entries(pane.getActionMap())) {
      page.say(`-- ${key}`);
      if (/^(CUT|COPY|PASTE|SHOW_APPLICATION_MENU|EscapeDragFromFurnitureCatalog)$/.test(key)) continue;
      try { action.actionPerformed(); } catch (error) { page.say(`throws ${error.constructor.name}`); }
    }
  } },
  'the clipboard': { furnished: true, run: ({ pane, page, home, items, controller, action, say }) => {
    const event = new page.Event('click');
    page.say(`${pane.isClipboardEmpty()} ${pane.getClipboardItems()}`);
    home.setSelectedItems(page.pageArray([items.sofa, items.inner]));
    spy(page, controller, ['cut', 'paste', 'enablePasteAction'], true);
    for (const key of ['COPY', 'PASTE', 'PASTE', 'CUT', 'PASTE']) {
      say(key);
      action(key).actionPerformed(event);
      page.say(`${pane.isClipboardEmpty()} ${pane.getClipboardItems().length} of ${home.getFurniture().length} and ${home.getWalls().length} own ${pane.getClipboardItems()[0] !== items.sofa}`);
    }
  } },
  'the toggled actions': { furnished: true, prepare: lived, run: ({ page, home, controller, preferences, states, items, action, say, show }) => {
    for (const mode of ['PANNING', 'WALL_CREATION', 'ROOM_CREATION', 'POLYLINE_CREATION', 'DIMENSION_LINE_CREATION', 'LABEL_CREATION', 'SELECTION']) { say(mode); controller.getPlanController().setMode(page.PlanController.Mode[mode]); states(); }
    say('cameras'); home.setCamera(home.getObserverCamera()); states(); home.setCamera(home.getTopCamera()); states();
    say('levels'); home.getEnvironment().setAllLevelsVisible(true); states(); home.getEnvironment().setAllLevelsVisible(false); states();
    const visible = () => page.say(['PRICE', 'VALUE_ADDED_TAX_PERCENTAGE', 'VALUE_ADDED_TAX', 'PRICE_VALUE_ADDED_TAX_INCLUDED'].map((name) => `${action(`DISPLAY_HOME_FURNITURE_${name}`).getValue('Visible')} ${action(`SORT_HOME_FURNITURE_BY_${name}`).getValue('Visible')}`).join(', '));
    say('currency'); visible(); preferences.setCurrency('EUR'); visible(); preferences.setValueAddedTaxEnabled(true); visible(); preferences.setValueAddedTaxEnabled(false); preferences.setCurrency(null); visible();
    say('the text styles');
    const { TextStyle, Label } = page;
    const style = (bold, italic) => new TextStyle(18, bold, italic);
    const label = (bold, italic) => { const made = new Label('text', 0, 0); made.setStyle(bold === null ? null : style(bold, italic)); home.addLabel(made); return made; };
    const [plain, bold, italic, none] = [label(false, false), label(true, false), label(false, true), label(null)];
    const room = items.kitchen; room.setNameStyle(style(true, true)); room.setAreaStyle(style(true, false));
    items.sofa.setNameStyle(style(true, true)); items.dimension.setLengthStyle(style(true, true));
    for (const [name, selection] of Object.entries({ none: [], plain: [plain], bold: [bold], italic: [italic], default: [none], 'bold and plain': [bold, plain], 'bold twice': [bold, items.sofa], room: [room], 'other room': [items.room],
      'room, bold': [room, bold], 'bold, room': [bold, room], sofa: [items.sofa], hidden: [items.hidden], wall: [items.inner], 'dimension, wall': [items.dimension, items.inner], 'room, sofa': [room, items.sofa], 'italic, sofa': [italic, items.sofa] })) {
      home.setSelectedItems(page.pageArray(selection));
      page.say(`${name}: ${action('TOGGLE_BOLD_STYLE').getValue('SwingSelectedKey')} ${action('TOGGLE_ITALIC_STYLE').getValue('SwingSelectedKey')}`);
    }
    say('the buttons'); home.setSelectedItems(page.pageArray([items.sofa])); home.setBasePlanLocked(!home.isBasePlanLocked()); preferences.setMagnetismEnabled(!preferences.isMagnetismEnabled()); show('home-pane-toolbar');
    home.setBasePlanLocked(!home.isBasePlanLocked()); preferences.setMagnetismEnabled(!preferences.isMagnetismEnabled()); show('home-pane-toolbar');
    say('the language'); action('UNDO').putValue('ShortDescription', 'Changed'); show('home-pane-toolbar');
  } },
  'the tool bar': { run: ({ show, at, fire, mute, page }) => {
    show('home-pane'); mute();
    for (const button of at('home-pane-toolbar').querySelectorAll('button')) { if (button.disabled) continue; page.say(`-- ${button.id}`); if (!/_(CUT|COPY|PASTE)$/.test(button.id)) fire(button, 'click'); }
    show('home-pane-toolbar');
  } },
  'the tool bar of a page with no file button': { options: { toolBar: 'toolbar', computer: false }, before: legacy, run: ({ show }) => show('home-pane') },
  'the tool bar without the menu button': { options: { without: ['application-menu-toolbar', 'level-selector', 'home-pane-menubar'], toolBar: 'toolbar open' }, run: ({ show, pane }) => { show('home-pane'); pane.dispose(); } },
  'the right click menus of an empty home': { run: ({ open, say, page }) => { for (const name of BAR) { say(name); open(VIEWS[name]); } page.JSPopupMenu.closeOpenedMenu(); } },
  'the right click menus of a home': { furnished: true, prepare: lived, run: ({ open, say, page, home, items, choose, mute, preferences, controller }) => {
    preferences.setCurrency('EUR'); preferences.setValueAddedTaxEnabled(true);
    home.setFurnitureSortedProperty('NAME'); home.setFurnitureDescendingSorted(true); home.setFurnitureVisibleProperties(page.pageArray(['NAME', 'WIDTH', 'VISIBLE']));
    const { piece, category } = PIECE(page); preferences.getFurnitureCatalog().add(category, piece); controller.getFurnitureCatalogController().setSelectedFurniture(page.pageArray([piece]));
    home.setSelectedItems(page.pageArray([items.sofa, items.light, items.window, ...items.outer, items.kitchen, items.dimension, items.label].filter((one) => one !== undefined)));
    for (const name of BAR) { say(name); open(VIEWS[name]); }
    mute();
    for (const [name, text] of [['3D view', 'Front <b>door</b>'], ['3D view', 'Garden'], ['furniture', 'Width'], ['furniture', 'Descending order'], ['plan', 'Add level']]) { say(text); open(VIEWS[name]); choose(text); }
    say('no stored camera'); home.setStoredCameras(page.pageArray([])); home.setFurnitureSortedProperty(null); open('home-3D-view'); open('furniture-view'); page.JSPopupMenu.closeOpenedMenu();
  } },
  'the application menu of a touch screen': { furnished: true, prepare: lived, before: (page) => { page.coarse = true; }, run: ({ at, fire, menu, page, choose, mute, say, home, show, controller }) => {
    show('home-pane');
    const button = at('application-menu-toolbar').querySelector('button');
    const open = () => { fire(button, 'contextmenu', { clientX: 5, clientY: 6 }); menu(); };
    open(); mute(); say('a camera'); choose('Garden'); say('the furniture list hidden, no camera'); at('furniture-view').style.display = 'none'; home.setStoredCameras(page.pageArray([])); open(); page.JSPopupMenu.closeOpenedMenu();
    say('no file button'); at('home-pane-toolbar').className = 'toolbar'; open(); page.JSPopupMenu.closeOpenedMenu(); say(`${controller.getVersion()}`);
  } },
  'the menu bar': { furnished: true, prepare: lived, run: (given) => {
    const { at, fire, menu, page, say, show, home, preferences, items, mute, choose } = given;
    const buttons = () => at('home-pane-menubar').querySelectorAll('button');
    const state = () => page.say(`${buttons().map((one) => `${one.className} ${one.getAttribute('aria-expanded')}`).join(', ')} focus ${page.document.activeElement?.id || page.document.activeElement?.className}`);
    home.setSelectedItems(page.pageArray([items.sofa]));
    for (const button of buttons()) { say(button.textContent); fire(button, 'click'); state(); menu(); }
    say('the open one again'); fire(buttons()[5], 'click'); state(); menu();
    say('the locked plan'); home.setBasePlanLocked(true); preferences.setMagnetismEnabled(false); home.setStoredCameras(page.pageArray([])); fire(buttons()[3], 'click'); menu(); fire(buttons()[4], 'click'); menu();
    say('an image'); home.setBackgroundImage(new page.BackgroundImage(new page.URLContent('test://plan.png'), 100, 0, 0, 1, 1, 0, 0)); fire(buttons()[3], 'click'); menu();
    home.setBackgroundImage(home.getBackgroundImage().getContent === undefined ? null : new page.BackgroundImage(new page.URLContent('test://plan.png'), 100, 0, 0, 1, 1, 0, 0, false)); page.JSPopupMenu.closeOpenedMenu(); fire(buttons()[3], 'click'); menu();
    say('by the keyboard'); page.JSPopupMenu.closeOpenedMenu();
    for (const [index, key, init] of [[0, 'ArrowDown'], [0, 'ArrowUp'], [0, 'ArrowRight'], [0, 'ArrowLeft'], [5, 'ArrowRight'], [2, 'x'], [2, 'ArrowDown', { altKey: true }], [2, 'ArrowDown', { ctrlKey: true }], [2, 'ArrowDown', { metaKey: true }]]) { say(`${index} ${key}`); fire(buttons()[index], 'keydown', { key, ...init }, 'Keyboard'); state(); }
    page.JSPopupMenu.closeOpenedMenu(); say('a click of the keyboard'); fire(buttons()[1], 'click', { detail: 0 }); state();
    const root = () => page.JSPopupMenu.current.getHTMLElement();
    for (const key of ['ArrowRight', 'ArrowLeft', 'ArrowLeft', 'ArrowLeft']) { say(key); fire(root(), 'keydown', { key }, 'Keyboard'); state(); }
    page.JSPopupMenu.closeOpenedMenu(); state();
    say('pointing'); fire(buttons()[1], 'mouseenter'); state(); fire(buttons()[0], 'click'); fire(buttons()[0], 'mouseenter'); fire(buttons()[1], 'mouseenter'); state(); fire(buttons()[1], 'click'); state(); fire(buttons()[1], 'click'); state();
    fire(buttons()[0], 'click'); fire(buttons()[2], 'mouseenter'); fire(buttons()[2], 'mouseleave'); fire(buttons()[2], 'click'); state();
    say('beside a right click menu'); given.open('home-plan'); fire(buttons()[2], 'mouseenter'); state(); page.JSPopupMenu.closeOpenedMenu();
    mute(); say('choosing'); fire(buttons()[0], 'click'); choose('Preferences...'); state(); home.setStoredCameras(page.pageArray([items.other])); fire(buttons()[4], 'click'); choose('Garden');
    say('legacy'); fire(buttons()[0], 'click'); page.MenuMode.setMenuMode('legacy'); page.runTimers(); show('home-pane-menubar'); menu(); page.MenuMode.setMenuMode('modern'); page.runTimers(); show('home-pane-menubar'); page.say(given.container.className);
    given.pane.dispose(); show('home-pane'); page.MenuMode.setMenuMode('legacy'); page.MenuMode.setMenuMode('modern');
  } },
  'the menu bar comes to a legacy page': { before: legacy, run: ({ page, show }) => { show('home-pane-menubar'); page.MenuMode.setMenuMode('modern'); show('home-pane-menubar'); } },
  'the levels': { furnished: true, prepare: lived, run: ({ show, home, items, at, fire, page, say }) => {
    show('level-selector'); say('choosing'); at('level-selector').value = '1'; fire(at('level-selector'), 'change', { target: { value: '1' } }); delete at('level-selector').value; page.say(home.getSelectedLevel().getName()); show('level-selector');
    items.first.setName('Attic'); show('level-selector'); items.ground.setElevation(500); show('level-selector'); items.ground.setElevationIndex(3); items.ground.setHeight(200); show('level-selector');
    const third = new page.Level('Third', 900, 12, 250); home.addLevel(third); show('level-selector'); third.setName('Roof'); show('level-selector'); home.deleteLevel(items.first); items.first.setName('gone'); show('level-selector');
    home.deleteLevel(third); show('level-selector');
  } },
  'a locked plan and no magnetism': { furnished: true, prepare: ({ home, preferences }) => { home.setBasePlanLocked(true); preferences.setMagnetismEnabled(false); }, run: ({ show, at, fire, mute, action, page, home, items, say, open, choose }) => {
    show('home-pane-toolbar'); mute();
    say('bold'); const { TextStyle } = page; items.room.setNameStyle(new TextStyle(18, true, false)); items.room.setAreaStyle(new TextStyle(18, false, true)); home.setSelectedItems(page.pageArray([items.room]));
    page.say(`${action('TOGGLE_BOLD_STYLE').getValue('SwingSelectedKey')} ${action('TOGGLE_ITALIC_STYLE').getValue('SwingSelectedKey')}`);
    const button = at('home-pane-toolbar').querySelectorAll('button').find((one) => one.id.endsWith('TOGGLE_BOLD_STYLE'));
    action('TOGGLE_BOLD_STYLE').setEnabled(true); fire(button, 'click'); page.say(`${button.className} ${action('TOGGLE_BOLD_STYLE').getValue('SwingSelectedKey')}`); fire(button, 'click'); page.say(`${button.className} ${action('TOGGLE_BOLD_STYLE').getValue('SwingSelectedKey')}`);
    say('a shown property'); open('furniture-view'); choose('Width', true);
  } },
  'the scroll of the plan and the first focus': { prepare: ({ home }) => { home.setProperty('com.eteks.sweethome3d.SweetHome3D.PlanViewportX', '12.7'); home.setProperty('com.eteks.sweethome3d.SweetHome3D.PlanViewportY', '30'); }, run: ({ at, fire, page, mute }) => {
    const plan = at('home-plan'); page.say(`${plan.scrollLeft} ${plan.scrollTop}`); mute(); plan.scrollLeft = 40; fire(plan, 'scroll'); page.runTimers(); page.say(page.document.activeElement.id);
    fire(at('home-pane'), 'focusin', { target: at('level-selector') }); fire(at('home-pane'), 'focusin', { target: at('home-3D-view') }); fire(at('home-pane'), 'focusin', { target: at('furniture-view') });
  } },
  'the keys': { furnished: true, run: ({ key, mute, page, home, items, say, open, at, pane, action }) => {
    mute();
    home.setSelectedItems(page.pageArray([items.sofa])); action('UNDO').setEnabled(true); action('CUT').setEnabled(true); action('COPY').setEnabled(true);
    for (const [name, code, init] of [['control Z', 90, { ctrlKey: true }], ['control A', 65, { ctrlKey: true }], ['Z', 90, {}], ['control C', 67, { ctrlKey: true }], ['control X', 88, { ctrlKey: true }], ['delete', 46, {}], ['control Y', 89, { ctrlKey: true }], ['shift', 16, { shiftKey: true }], ['escape', 27, {}]]) { say(name); key(code, init); }
    say('in a menu'); open('home-plan'); key(90, { ctrlKey: true, target: page.JSPopupMenu.current.getHTMLElement() }); key(90, { ctrlKey: true, target: at('home-plan') }); key(90, { ctrlKey: true, target: page }); page.JSPopupMenu.closeOpenedMenu();
    say('under a dialog'); pane.confirmSave('home', () => {}); page.runTimers(100); key(90, { ctrlKey: true });
  } },
  'the splitters': { prepare: ({ home }) => { for (const [name, value] of [['MainPaneDividerLocation', '250'], ['PlanPaneDividerLocation', '260'], ['CatalogPaneDividerLocation', '200']]) home.setProperty(`com.eteks.sweethome3d.SweetHome3D.${name}`, value); }, run: (given) => {
    const { say, mute, page, fire, at } = given;
    showSplitters(given); mute();
    say('the column'); splitterDrag(given, SPLITTERS.plan, [[300, 100], [350, 100], [-20, 100], [2000, 100]]);
    say('the plan'); splitterDrag(given, SPLITTERS.views, [[400, 380], [400, 300], [400, 5], [400, 3000]]);
    say('the catalogue'); splitterDrag(given, SPLITTERS.column, [[100, 380], [100, 200]], true);
    say('the window'); at(SPLITTERS.plan).style.left = '5000px'; fire(page, 'resize'); page.runFrames(); showSplitters(given); at(SPLITTERS.plan).style.left = '20px'; fire(page, 'resize'); page.runFrames(); showSplitters(given);
    say('the tool bar on two rows'); at('home-pane-toolbar').measures.offsetHeight = 60; fire(page, 'resize'); page.runFrames(); page.runFrames(); showSplitters(given);
    say('the column moves under a menu'); given.open('home-plan'); page.document.body.scrollLeft = 9; at(SPLITTERS.plan).measures.offsetLeft = 200; fire(page, 'resize'); page.runFrames(); page.runFrames(); given.menu(); page.say(`${page.document.body.scrollLeft} ${page.document.documentElement.scrollLeft}`); showSplitters(given);
    say('the mode'); page.MenuMode.setMenuMode('legacy'); page.runFrames(); showSplitters(given); page.columnGap = 'normal'; page.MenuMode.setMenuMode('modern'); page.runFrames(); showSplitters(given); page.columnGap = '2px';
    at('home-pane-menubar').querySelectorAll('button').forEach((one) => page.measure(one, { offsetWidth: 90.5 })); splitterDrag(given, SPLITTERS.plan, [[300, 100], [900, 100]]);
    page.measure(at('home-pane-menubar'), {}); page.columnGap = '3px'; splitterDrag(given, SPLITTERS.plan, [[300, 100], [900, 100]]); page.columnGap = '2px';
  } },
  'the splitters hidden, the 3D view first': { options: { layout: { 'catalog-furniture-splitter': { width: 0, height: 0 }, 'furniture-plan-splitter': { width: 0 }, 'furniture-catalog': { left: 0, top: 350, width: 300, height: 350 }, 'home-3D-view': { left: 0, top: 30, width: 500, height: 300 },
    'plan-3D-view-splitter': { left: 500, top: 30, width: 4, height: 300 } } }, run: (given) => { showSplitters(given); given.mute(); splitterDrag(given, SPLITTERS.views, [[500, 100], [450, 100]]); } },
  'the panes in the body': { options: { layout: {} }, prepare: ({ page, home }) => {
    for (const id of ['catalog-furniture-pane', 'home-plan', 'furniture-catalog']) page.document.getElementById(id).measures.offsetParent = page.document.body;
    page.measure(page.document.body, { clientWidth: 1000, clientHeight: 700, offsetLeft: 3, offsetTop: 7 });
    for (const [name, value] of [['MainPaneDividerLocation', '1'], ['PlanPaneDividerLocation', '10']]) home.setProperty(`com.eteks.sweethome3d.SweetHome3D.${name}`, value);
  }, run: (given) => { showSplitters(given); given.mute(); splitterDrag(given, SPLITTERS.views, [[400, 380], [400, 20], [400, 100]]); } },
  'a touch screen turned': { before: (page) => { page.coarse = true; }, run: (given) => { const { page, at, fire, settle } = given; at('home-plan').style.width = '5px'; fire(page, 'resize'); showSplitters(given); settle(); showSplitters(given); } },
  'a piece dragged to the plan': dropping({ run: (given) => { drag(given, [[100, 105], [500, 100], [520, 110], [900, 650], [500, 100]]); drag(given, [[100, 500], [110, 510]]); } }),
  'a piece dragged by a finger': dropping({ run: (given) => { drag(given, [[500, 100], [520, 110]], { by: 'touch' }); given.fire(given.page, 'touchmove', { button: undefined, targetTouches: [{ clientX: 1, clientY: 1 }, { clientX: 2, clientY: 2 }], changedTouches: [] }, 'Touch'); } }),
  'a piece dragged, then the escape key': dropping({ run: (given) => { const { key, page } = given; drag(given, [[500, 100], [520, 110], [100, 500], [520, 110]], { then: (index) => { if (index === 1) { key(27); key(27); } } }); page.say(`inputMap ${key(27) === undefined}`);
    drag(given, [[100, 105], [500, 600]], { then: (index) => { if (index === 0) key(27); } }); } }),
  'a piece dragged on a level not viewable': dropping({ prepare: ({ items }) => items.ground.setViewable(false), run: (given) => { drag(given, [[500, 100]]); given.home.setSelectedLevel(null); drag(given, [[500, 100]]); } }),
  'no drag': dropping({ nothing: true, run: (given) => { const { page, at, fire, say } = given; drag(given, [[500, 100]]);
    say('the other button'); fire(at('furniture-catalog'), 'mousedown', { target: at('furniture-catalog').querySelector('.selected'), button: 2 }); say('a piece not selected'); fire(at('furniture-catalog'), 'mousedown', { target: at('furniture-catalog').querySelector('.furniture') });
    say('the menu'); fire(at('furniture-catalog'), 'contextmenu', { clientX: 1, clientY: 1 }); page.JSPopupMenu.closeOpenedMenu(); drag(given, [[500, 100]]); } }),
  'the menu during a drag': dropping({ run: (given) => { drag(given, [[500, 100], [510, 100]], { then: (index, { fire, at }) => { if (index === 0) fire(at('furniture-catalog'), 'contextmenu', { clientX: 1, clientY: 1 }); } }); } }),
  'a piece dragged in Edge': { ...dropping({ run: (given) => { const { page, at, fire, say } = given; const icon = at('furniture-catalog').querySelector('.furniture.selected');
    say('a finger'); fire(icon, 'pointerdown', { target: icon, pointerType: 'touch', pointerId: 4, clientX: 1, clientY: 1 }, 'Pointer'); fire(page, 'pointermove', { pointerType: 'touch', pointerId: 4, clientX: 500, clientY: 100 }, 'Pointer'); fire(page, 'pointerup', { pointerType: 'touch', pointerId: 4, clientX: 500, clientY: 100 }, 'Pointer');
    say('the mouse'); fire(icon, 'pointerdown', { target: icon, pointerType: 'mouse', pointerId: 1, clientX: 1, clientY: 1 }, 'Pointer'); fire(page, 'pointermove', { pointerType: 'mouse', pointerId: 1, buttons: 1, clientX: 500, clientY: 100 }, 'Pointer'); fire(page, 'pointerup', { pointerType: 'mouse', pointerId: 1, clientX: 500, clientY: 100 }, 'Pointer');
    const count = () => page.say(at('furniture-catalog').querySelectorAll('.furniture').map((one) => ['touchstart', 'pointerdown'].map((type) => one.listenersOf?.get(type)?.length ?? 0).join('/')).join(' '));
    const { piece, category } = PIECE(page); const shown = page.document.createElement('div'); shown.className = 'furniture'; at('furniture-catalog').appendChild(shown); given.preferences.getFurnitureCatalog().add(category, piece); page.runTimers(100); count();
    given.pane.setTransferEnabled(false); count(); fire(icon, 'pointerdown', { target: icon, pointerType: 'mouse', pointerId: 1 }, 'Pointer'); } }), options: { edge: true } },
  'the pieces added to the catalogue': dropping({ run: (given) => { const { page, at, preferences, pane } = given; const count = () => page.say(at('furniture-catalog').querySelectorAll('.furniture').map((one) => ['touchstart', 'pointerdown'].map((type) => one.listenersOf?.get(type)?.length ?? 0).join('/')).join(' '));
    const add = () => { const { piece, category } = PIECE(page); const shown = page.document.createElement('div'); shown.className = 'furniture'; at('furniture-catalog').appendChild(shown); preferences.getFurnitureCatalog().add(category, piece); return piece; };
    count(); const piece = add(); add(); count(); page.runTimers(100); count(); preferences.getFurnitureCatalog().delete(piece); page.runTimers(100); count(); pane.setTransferEnabled(true); add(); pane.setTransferEnabled(false); page.runTimers(100); count(); pane.setTransferEnabled(true); count(); } }),
  ...Object.fromEntries([
    onto('nothing', () => null), onto('nothing of an empty home', () => null, { empty: true }), onto('a piece', ({ items }) => { items.sofa.setDropOnTopElevation?.(0.8); return items.sofa; }),
    onto('a piece nothing is put on', ({ items }) => items.light), onto('a light with no top', ({ items }) => { Object.defineProperty(items.light, 'getDropOnTopElevation', { value: () => -1 }); return items.light; }), onto('a door', ({ items }) => items.door), onto('a turned piece', ({ items }) => { items.sofa.setPitch(0.5); return items.sofa; }),
    onto('a shelf unit', ({ page, home, items }) => shelf(page, home, items)), onto('a shelf unit of a home without levels', ({ page, home, items }) => { for (const level of [...home.getLevels()]) home.deleteLevel(level); return shelf(page, home, items); }),
    onto('the middle of a piece', ({ page, home, items }) => { page.floor = () => page.pageArray([460, 310]); home.getCamera().setX(300); home.getCamera().setY(100); return items.sofa; }),
    onto('a wall', ({ items }) => items.inner), onto('another wall', ({ items }) => items.outer[0]), onto('a wall from its other side', ({ items }) => items.inner, { from: [-900, 900] }), onto('a wall seen straight', ({ items }) => items.outer[0], { from: [16.01, -200] }), onto('a wall seen along it', ({ items }) => items.outer[1], { from: [16.01, -200] }),
    onto('a wall across', ({ items }) => items.outer[1]), onto('a wall seen level', ({ items }) => items.inner, { from: [900, 260.2] }), onto('a wall seen in its own direction', ({ items }) => items.outer[0], { from: [900, 260.001] }), onto('a round wall', ({ items }) => items.arc), onto('a wall of another level', ({ items }) => { items.inner.setLevel(items.first); return items.inner; }),
    onto('a room', ({ items }) => items.kitchen), onto('nothing of a home without levels', () => null, { prepare: ({ home }) => { for (const level of [...home.getLevels()]) home.deleteLevel(level); } }),
  ]),
  'nothing dropped in the 3D view when it is not edited': dropping({ in3D: false, run: (given) => drag(given, [[400, 450]]) }),
  'the dialogs': { furnished: true, prepare: lived, run: ({ pane, page, dialog, press, say, controller, home }) => {
    for (const [name, answer] of [['my <home>', 'Save'], [null, 'Do not save'], ['x', 'Cancel']]) { say(`save ${name}`); page.say(String(pane.confirmSave(name, (save) => page.say(`answer ${save}`)))); dialog(); press(answer); dialog(); }
    say('about'); pane.showAboutDialog(); dialog(); press('Close');
    say('the cameras'); spy(page, controller.getHomeController3D(), ['deleteCameras']);
    page.say(String(pane.showDeletedCamerasDialog())); const list = dialog(); press('OK'); dialog(); page.say(String(list.isDisplayed()));
    for (const answer of ['Do not delete', 'Delete']) { pane.showDeletedCamerasDialog(); const chosen = dialog(); chosen.findElements('input').forEach((box, index) => { if (index === 1) { box.checked = true; box.setAttribute('checked', ''); } }); chosen.findElements = ((find) => (query) => (query.endsWith(':checked') ? [chosen.getHTMLElement().querySelectorAll('input')[1]] : find.call(chosen, query)))(chosen.findElements); press('OK'); dialog(); press(answer); }
    say(`${home.getStoredCameras().length}`);
  } },
  'what the pane answers alone': { run: ({ pane, page }) => {
    for (const name of ['detachView', 'attachView', 'showOpenDialog', 'showNewHomeFromExampleDialog', 'confirmOpenDamagedHome', 'showImportLanguageLibraryDialog', 'confirmReplaceLanguageLibrary', 'showImportFurnitureLibraryDialog', 'confirmReplaceFurnitureLibrary', 'showImportTexturesLibraryDialog',
      'confirmReplaceTexturesLibrary', 'confirmReplacePlugin', 'showSaveDialog', 'showActionTipMessage', 'confirmSaveNewerHome', 'confirmExit', 'showUpdatesMessage', 'showPrintDialog', 'showPrintToPDFDialog', 'printToPDF', 'showExportToCSVDialog', 'exportToCSV', 'showExportToSVGDialog', 'exportToSVG',
      'showExportToOBJDialog', 'exportToOBJ', 'confirmDeleteCatalogSelection']) page.say(`${name} ${pane[name]('a', 'b', 'c') ?? 'nothing'}`);
    pane.invokeLater(() => page.say('later')); page.runTimers(0);
  } },
  'the pane goes': { furnished: true, prepare: lived, run: ({ pane, page, show, say }) => {
    const left = () => page.say(`${['resize', 'mousemove', 'mouseup', 'touchmove', 'touchend'].map((type) => `${type} ${page.windowListeners(type).length}`).join(', ')}, keydown ${page.documentListeners('keydown').length}, body ${page.document.body.childNodes.map((one) => one.className || one.id).join(' ')}`);
    left(); say('gone'); pane.dispose(); left(); show('home-pane');
  } },
};

export const SCENES = Object.entries(scenes).map(([name, scene]) => ({ name, ...scene }));

/** The lines of a scene, after its name. */
export function sceneLines(page, { name, options = {}, furnished = false, prepare = () => {}, before = () => {}, run }) {
  if (page.JSPopupMenu.current !== null) page.JSPopupMenu.closeOpenedMenu();
  page.runTimers(1000);
  for (const node of [...page.document.body.childNodes]) page.document.body.removeChild(node);
  for (const type of ['resize', 'mousemove', 'mouseup', 'touchmove', 'touchend', 'pointermove', 'pointerup']) for (const listener of page.windowListeners(type)) page.removeEventListener(type, listener);
  for (const listener of page.documentListeners('keydown')) page.document.removeEventListener('keydown', listener);
  page.timers.clear(); page.frames.splice(0); page.lines.splice(0);
  page.localStorage.setItem('sweethome3djs-ts.menus', 'modern');
  Object.assign(page, { window: page, coarse: false, picked: null, columnGap: '2px' });
  page.document.activeElement = null;
  setBrowser(page, options);
  before(page);
  const made = furnished ? furnish(page) : { home: new page.Home(), items: {} };
  let left = true;
  const scene = homePaneOf(page, { home: made.home, ...options, prepare: (given) => prepare({ ...given, items: made.items }) });
  const { dispose } = scene.pane;
  scene.pane.dispose = () => { left = false; dispose.call(scene.pane); };
  run(hands({ ...scene, items: made.items }));
  const lines = [`# ${name}`, ...page.lines];
  if (left) scene.pane.dispose();
  return lines;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const page = homePanePage();
  installBaseDom(page);
  vm.runInContext(fs.readFileSync(process.argv[2], 'utf8'), page, { filename: process.argv[2] });
  const only = process.argv[3];
  const scenesRun = SCENES.filter(({ name }) => only === undefined || name.includes(only));
  process.stdout.write(`${scenesRun.flatMap((scene) => { try { return sceneLines(page, scene); } catch (error) { if (only === undefined) process.stderr.write(`${scene.name}: ${error.stack.split('\n').slice(0, 4).join('\n')}\n`); else throw error; return []; } }).join('\n')}\n`);
}
