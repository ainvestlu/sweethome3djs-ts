// What the plan (sh3djs/src/ui/PlanComponent.ts, PlanInput.ts, PlanIcons.ts, Object3DBranchFactory.ts) does where the base's class stopped with an error or had no such case, which
// PlanComponentBase.test.mjs can't compare: a page without its element, contents without a URL, a plan without a controller, defects 871 and 872, and the selection colour of the page.
import assert from 'node:assert/strict';
import test from 'node:test';
import { drawing, planOf, planPage } from '../support/plan-page.mjs';
import { furnish, setWebGL } from '../support/plan-scenes.mjs';

const page = planPage();
const { PlanComponent, TextStyle } = page;

/** A plan alone in the page, of the home of plan-scenes.mjs unless another is given. */
function plan(options = {}) {
  page.document.body.childNodes.splice(0);
  for (const type of ['resize', 'mousemove', 'mouseup']) for (const listener of page.windowListeners(type)) page.removeEventListener(type, listener);
  page.resetReading();
  setWebGL(page, false);
  const { home, items } = furnish(page);
  return { ...planOf(page, { home, ...options }), items };
}

test('a plan needs its element in the page', () => {
  const { home, preferences } = plan();
  assert.throws(() => new PlanComponent('missing', home, preferences, null), /The page has no element missing/);
});

test('a plan takes the factory of its 3D objects before its controller, and scrolls when its element does not say how', () => {
  const { home, preferences, controller, container } = plan();
  const factory = new page.Object3DBranchFactory(preferences);
  container.style.overflow = '';
  const view = new PlanComponent('home-plan', home, preferences, factory, controller);
  assert.equal(view.object3dFactory, factory);
  assert.notEqual(view.input, null);
  assert.equal(view.scrollPane.style.overflow, 'scroll');
  assert.equal(new PlanComponent('home-plan', home, preferences, factory).input, null);
});

test('a polyline of one point is drawn nowhere and does not stretch the plan (defect 871)', () => {
  const shown = plan();
  const before = [shown.view.getPreferredSize(), drawing(shown)];
  const point = new page.Polyline([[9000, 9000], [9000, 9001]]);
  point.removePoint(1);
  shown.home.addPolyline(point);
  assert.deepEqual([shown.view.getPreferredSize(), drawing(shown)], before);
  shown.home.setSelectedItems([point]);
  assert.equal(shown.view.getSelectionBounds(), null);
});

test('two fingers that touch the plan together, before any other touch, end without a release (defect 872)', () => {
  const { view, controller } = plan();
  const calls = [];
  for (const name of ['pressMouse', 'releaseMouse', 'escape']) controller[name] = () => { calls.push(name); };
  const touch = (type, targets, changed) => view.canvas.dispatch(type, new page.TouchEvent(type, { timeStamp: 0, shiftKey: false, altKey: false, ctrlKey: false, metaKey: false,
    targetTouches: targets.map(([clientX, clientY]) => ({ clientX, clientY })), changedTouches: changed.map(([clientX, clientY]) => ({ clientX, clientY })) }));
  touch('touchstart', [[120, 130], [220, 130]], [[120, 130], [220, 130]]);
  touch('touchend', [], [[120, 130], [220, 130]]);
  assert.deepEqual(calls, ['escape']);
  touch('touchstart', [[120, 130]], [[120, 130]]);
  touch('touchend', [], [[120, 130]]);
  assert.deepEqual(calls, ['escape', 'pressMouse', 'releaseMouse'], 'the next touch works');
});

test('a factory makes a piece and a label without a home, and an empty group for what needs one', () => {
  const { items } = plan();
  const factory = new page.Object3DBranchFactory();
  assert.ok(factory.createObject3D(null, items.sofa, () => {}) instanceof page.HomePieceOfFurniture3D);
  assert.ok(factory.createObject3D(null, items.plain, true) instanceof page.Label3D);
  const none = factory.createObject3D(null, items.inner, true);
  assert.equal(none.constructor, page.Group3D);
  assert.equal(none.getChildren().length, 0);
});

test('the actions that start and end the edition of the tool tip tell the controller', () => {
  const { view, controller } = plan();
  const calls = [];
  controller.setEditionActivated = (activated) => { calls.push(activated); };
  view.actionMap.ACTIVATE_EDITIION();
  view.actionMap.DEACTIVATE_EDITIION();
  assert.deepEqual(calls, [true, false]);
});

test('an event of the wheel that is not one is ignored', () => {
  const { view } = plan();
  const event = new page.Event('mousewheel');
  view.canvas.dispatch('mousewheel', event);
  assert.equal(event.defaultPrevented, false);
});

test('a plan without a controller changes its cursor', () => {
  const { view } = plan({ controlled: false });
  for (const type of ['ROTATION', 'MOVE']) {
    view.setCursor(page.PlanView.CursorType[type]);
    assert.match(view.canvas.style.cursor, new RegExp(`${type.toLowerCase()}16x16`));
  }
  assert.doesNotThrow(() => view.dispose());
});

test('no text hides the tool tip, and its values are not edited in the page', () => {
  const { view } = plan();
  view.setToolTipFeedback('3 m', 10, 10);
  assert.equal(view.tooltip.style.visibility, 'visible');
  view.setToolTipEditedPropertyValue('X', 1);
  assert.equal(view.tooltip.textContent, '3 m');
  view.setToolTipFeedback(null, 10, 10);
  assert.equal(view.tooltip.style.visibility, 'hidden');
});

test('what can not be measured or drawn says why', () => {
  const { view, items, home, context } = plan();
  assert.throws(() => view.getTextBounds(null, new TextStyle(10), 0, 0, 0), /No text to measure/);
  const g2D = new page.Graphics2D(view.canvas);
  assert.throws(() => view.getWallPaint(g2D, 1, '#FFFFFF', '#000000', null), /without a URL/);
  const create = page.document.createElement;
  page.document.createElement = (name) => (name === 'canvas' ? { getContext: () => null } : create(name));
  assert.throws(() => view.makePatternImage(page.document.createElement('img'), '#FFFFFF', '#000000'), /can't draw a pattern/);
  page.document.createElement = create;
  items.sofa.setModel(null);
  assert.throws(() => new page.PlanModelIcon(items.sofa, new page.Object3DBranchFactory(), null, 128), /no icon seen from top/);
  void home;
  // the names of the rooms follow the rooms: without them there is nothing to write
  view.sortedLevelRooms = null;
  const from = context.calls.length;
  view.paintRoomsNameAndArea(g2D, [], 1, '#000000', PlanComponent.PaintMode.PAINT);
  assert.deepEqual(context.calls.slice(from).filter(([name]) => name === 'fillText'), []);
});

test('a piece without a name writes none', () => {
  const shown = plan();
  const written = () => drawing(shown).filter((line) => line.startsWith('fillText "Sofa"')).length;
  assert.equal(written(), 1);
  shown.items.sofa.getName = () => null;
  shown.view.getItemBounds = () => new page.Rectangle2D.Float(0, 0, 1, 1);
  assert.equal(written(), 0);
});

test('the scene of the icons is a group', () => {
  assert.throws(() => page.PlanModelIcon.sceneRootOf({ getScene: () => null }), /no scene/);
});

test('an icon key equals only a key, and a piece never drawn has no icon to forget', () => {
  const { items } = plan();
  assert.equal(new page.PlanTopViewIconKey(items.sofa).equals(items.sofa), false);
  const icons = new page.PlanTopViewIcons();
  const icon = icons.getIcon(items.sofa, true, () => new page.PlanTopViewIcon(page.TextureManager.getInstance().getWaitImage()));
  icons.remove(items.light);
  assert.equal(icons.getIcon(items.sofa, true, () => assert.fail('the icon is known')), icon);
  // an equal piece that must be drawn at once does not take the icon still waited for
  const drawn = new page.PlanTopViewIcon(page.TextureManager.getInstance().getErrorImage());
  assert.equal(icons.getIcon(items.sofa.clone(), false, () => drawn), drawn);
});

test('the selection colour is the page\'s, the system\'s when the page has none, and blue when neither says one', () => {
  const { view, container } = plan();
  const colorWith = (selection, highlight) => {
    PlanComponent.shared.defaultSelectionColor = null;
    const { getComputedStyle } = page;
    page.getComputedStyle = (element, pseudo) => (pseudo === '::selection' ? { backgroundColor: selection } : { ...getComputedStyle(element), color: highlight });
    try { return PlanComponent.getDefaultSelectionColor(view); } finally { page.getComputedStyle = getComputedStyle; }
  };
  assert.equal(colorWith('rgb(1, 2, 3)', 'rgb(9, 9, 9)'), '#010203');
  assert.equal(PlanComponent.getDefaultSelectionColor(view), '#010203', 'asked once');
  for (const none of ['Highlight', 'rgba(0, 0, 0, 0)', 'rgb(250, 251, 252)']) {
    assert.equal(colorWith(none, 'rgb(9, 8, 7)'), '#090807');
    assert.equal(container.style.color, 'Highlight');
    assert.equal(colorWith(none, none), '#0042E0');
  }
  PlanComponent.shared.defaultSelectionColor = null;
});

test('a key pressed under a dialog does not reach the plan; released, it does (defect 888)', () => {
  const { view, controller } = planOf(page);
  const seen = [];
  controller.deleteSelection = () => seen.push('delete');
  controller.setDuplicationActivated = (activated) => seen.push(`duplication ${activated}`);
  const press = (type, keyCode, more = {}) => view.getHTMLElement().dispatch(type, new page.KeyboardEvent(type, { keyCode, ...more }));
  const { hasKeys } = page.JSDialog;
  page.JSDialog.hasKeys = () => true;
  press('keydown', 46);
  press('keydown', 17, { ctrlKey: true });
  press('keyup', 17);
  assert.deepEqual(seen, ['duplication false']);
  page.JSDialog.hasKeys = hasKeys;
  press('keydown', 46);
  assert.deepEqual(seen, ['duplication false', 'delete']);
});

test('a background image already read is in the first drawing (defect 889)', () => {
  const home = new page.Home();
  home.setBackgroundImage(new page.BackgroundImage(new page.URLContent('http://h/plan.png'), 100, 0, 0, 100, 0, 0, 0));
  const { view } = planOf(page, { home });
  view.backgroundImageCache = null;
  const image = view.readBackgroundImage(home.getBackgroundImage().getImage());
  assert.equal(image.src, 'http://h/plan.png');
});

test('a piece that brings its walls (PieceWalls.ts) is drawn as an outline, that hides neither them nor what stands inside', () => {
  const home = new page.Home();
  const [source] = furnish(page).home.getFurniture();
  const piece = new page.HomePieceOfFurniture(source);
  home.addPieceOfFurniture(piece);
  setWebGL(page, false);
  const shown = planOf(page, { home });
  const icons = () => drawing(shown).filter((line) => /drawImage/.test(line)).length;
  drawing(shown);
  page.runTimers();
  const drawn = icons();
  piece.setProperty('wallsThickness', '13');
  assert.deepEqual([drawn > 0, icons()], [true, 0]);
});
