// What the 3D view (sh3djs/src/ui/HomeComponent3D.ts, View3DInput.ts, View3DLandscape.ts, HomeExtent.ts, View3DKeys.ts, Gestures.ts) does where the base's class stopped with an error or did
// something else, which HomeComponent3DBase.test.mjs can't compare: item 107 (a late texture), item 109 (the item under a point), defect 873 (the top of a wall), and gestures the base ended with an error.
import assert from 'node:assert/strict';
import test from 'node:test';
import { furnish } from '../support/plan-scenes.mjs';
import { setBrowser } from '../support/plan-traces.mjs';
import { view3DOf, view3DPage } from '../support/view3d-page.mjs';

const page = view3DPage();
const { vec3 } = page;

/** A view alone in the page, of the home of plan-scenes.mjs unless another is given; `calls` are the calls of the controller. */
function shown({ edge = false, ...options } = {}) {
  page.document.body.childNodes.splice(0);
  page.document.activeElement = null;
  page.timers.clear(); page.textures.splice(0); page.lines.splice(0);
  Object.assign(page, { depthBits: 24, pickedNode: null });
  setBrowser(page, { edge });
  const made = view3DOf(page, { home: furnish(page).home, ...options });
  const calls = [];
  for (const name of ['pressMouse', 'moveMouse', 'releaseMouse', 'escape', 'moveCamera', 'rotateCameraYaw', 'rotateCameraPitch']) made.controller[name] = (...args) => { calls.push([name, ...args.slice(0, 2)]); };
  const flags = { shiftKey: false, altKey: false, ctrlKey: false, metaKey: false, button: 0, buttons: 0, timeStamp: 0 };
  const points = (list) => list.map(([clientX, clientY]) => ({ clientX, clientY }));
  return {
    ...made, calls,
    mouse: (target, type, clientX, clientY) => {
      const event = new page.MouseEvent(type, { ...flags, clientX, clientY });
      if (target === page) page.dispatchEvent(event); else target.dispatch(type, event);
    },
    touch: (type, targets, changed) => made.canvas.dispatch(type, new page.TouchEvent(type, { ...flags, targetTouches: points(targets), changedTouches: points(changed) })),
  };
}

const catalog = (url) => new page.HomeTexture(new page.CatalogTexture(url, new page.URLContent(`test://${url}.png`), 100, 100));

test('a texture of the sky or of the ground that arrives after a colour or another texture was chosen is not shown (item 107)', () => {
  const { home, view } = shown();
  const environment = home.getEnvironment();
  const shapes = view.canvas3D.getScene().getChild(0).getGeometry().getChildren();
  const [sky, , horizon] = shapes.map((shape) => shape.getAppearance());
  // each change of the environment asks for the textures of both again
  const asked = (url) => page.textures.splice(0).find((one) => one.url === `test://${url}.png`);
  for (const [appearance, choose] of [[sky, (texture) => environment.setSkyTexture(texture)], [horizon, (texture) => environment.setGroundTexture(texture)]]) {
    choose(catalog('late'));
    const late = asked('late');
    choose(null);
    late.loaded();
    assert.equal(appearance.getTextureImage(), null, 'no texture any more');
    choose(catalog('first'));
    const first = asked('first');
    choose(catalog('second'));
    const second = asked('second');
    second.loaded();
    first.loaded();
    assert.equal(appearance.getTextureImage().url, 'test://second.png');
    choose(null);
  }
});

test('the item under a point of the canvas is asked of the view itself, whichever was made last (item 109)', () => {
  const { home, view } = shown();
  page.document.body.childNodes.splice(0);
  view3DOf(page, { home: new page.Home(), rect: { left: 500, top: 300, width: 600, height: 400 } });
  const objects = view.canvas3D.getScene().getChild(2).getChildren();
  page.pickedNode = objects[0];
  const item = view.getClosestSelectableItemAt(180, 180);
  assert.notEqual(item, null);
  assert.ok(home.getSelectableViewableItems().includes(item));
  assert.equal(page.lines.at(-1), 'pick 200 210', 'the point is the canvas\'s, not the window\'s');
});

test('the bounds of a home reach the top of its walls (defect 873), whose height is the home\'s when they have none', () => {
  const home = new page.Home(250);
  home.addWall(new page.Wall(0, 0, 400, 0, 10, 300));
  const extent = new page.HomeExtent(home);
  const upper = () => { const point = vec3.create(); extent.getBounds().getUpper(point); return Array.from(point); };
  assert.deepEqual(upper(), [400, 0, 300]);
  home.getWalls()[0].setHeight(null);
  assert.deepEqual(upper(), [400, 0, 300], 'kept until something changes');
  extent.invalidate();
  assert.deepEqual(upper(), [400, 0, 250]);
  assert.equal(extent.getHeight(), 250);
});

test('with 16 bits of depth the front clip distance follows the distance to the walls (defect 873)', () => {
  const home = new page.Home(250);
  home.addWall(new page.Wall(0, 0, 400, 0, 10, 250));
  page.lines.splice(0);
  const { view } = shown({ home });
  page.depthBits = 16;
  page.lines.splice(0);
  home.getTopCamera().setX(200); home.getTopCamera().setY(4000); home.getTopCamera().setZ(250); home.getTopCamera().setPitch(-1);
  page.runTimers();
  assert.ok(page.lines.includes('front 400'), page.lines.join('\n'));
  view.dispose();
});

test('the distance to a box is the one to its closest point, 0 inside, and a flat box has one', () => {
  const box = new page.BoundingBox3D(vec3.fromValues(0, 0, 0), vec3.fromValues(10, 20, 30));
  const distance = (...point) => page.HomeExtent.getDistanceToBox(...point, box);
  assert.equal(distance(5, 5, 5), 0);
  assert.equal(distance(-3, 5, 5), 3);
  assert.equal(distance(13, 24, 30), 5);
  assert.equal(distance(5, -3, 34), 5);
  assert.equal(page.HomeExtent.getDistanceToBox(5, 3, 4, new page.BoundingBox3D(vec3.fromValues(0, 0, 0), vec3.fromValues(10, 0, 0))), 5);
});

test('an empty home has no bounds: its view keeps the closest clip distance', () => {
  page.depthBits = 16;
  const home = new page.Home();
  assert.equal(new page.HomeExtent(home).getBounds(), null);
  shown({ home });
  page.depthBits = 16;
  page.lines.splice(0);
  home.getTopCamera().setPitch(-1);
  page.runTimers();
  assert.ok(page.lines.includes('front 2.5'), page.lines.join('\n'));
});

test('two fingers that touch the view together, before any other touch, end without a release (as defect 872 in the plan)', () => {
  const { touch, calls } = shown();
  touch('touchstart', [[120, 130], [220, 130]], [[120, 130], [220, 130]]);
  touch('touchend', [], [[120, 130], [220, 130]]);
  assert.deepEqual(calls, [['escape']]);
  touch('touchstart', [[120, 130]], [[120, 130]]);
  touch('touchend', [], [[120, 130]]);
  assert.deepEqual(calls.map(([name]) => name), ['escape', 'pressMouse', 'releaseMouse'], 'the next touch works');
});

test('a button released with the context menu shown after a drag is released where the mouse is', () => {
  const { canvas, mouse, calls } = shown();
  canvas.focus();
  mouse(canvas, 'mousedown', 120, 130);
  mouse(page, 'mousemove', 140, 130);
  mouse(canvas, 'contextmenu', 140, 130);
  mouse(page, 'mouseup', 150, 140);
  assert.deepEqual(calls.at(-1), ['releaseMouse', 130, 110]);
});

test('the disc of a long touch leaves the page with the view, which the base left there', () => {
  const { view, touch, preferences } = shown();
  preferences.setEditingIn3DViewEnabled(true);
  page.pickedNode = view.canvas3D.getScene().getChild(2).getChild(0);
  const discs = () => page.document.body.childNodes.filter((node) => node.className === 'touch-overlay-timer').length;
  touch('touchstart', [[120, 130]], [[120, 130]]);
  page.now += 250; page.runTimers(250);
  assert.equal(discs(), 1);
  touch('touchend', [], [[120, 130]]);
  view.dispose();
  assert.equal(discs(), 0);
});

test('an event of the wheel that is not one is ignored', () => {
  const { canvas, calls } = shown();
  canvas.dispatch('mousewheel', new page.Event('mousewheel'));
  canvas.dispatch('DOMMouseScroll', new page.Event('DOMMouseScroll'));
  assert.deepEqual(calls, []);
});

test('without a factory the view makes the objects of the default one', () => {
  const { view, home } = shown({ factory: null });
  const kinds = view.canvas3D.getScene().getChild(2).getChildren().map((child) => child.constructor.name);
  assert.ok(kinds.includes('Wall3D') && kinds.includes('Room3D'), kinds.join(' '));
  assert.ok(home.getWalls().length > 0);
});

test('the arrows of the navigation panel have the names the page\'s map can be read with', () => {
  shown();
  const panel = page.document.body.childNodes[0];
  const map = panel.childNodes.find((node) => node.tagName === 'MAP');
  assert.deepEqual(map.childNodes.map((area) => area.getAttribute('data-simulated-key')), ['UP', 'LEFT', 'DOWN', 'RIGHT', 'PAGE_UP', 'PAGE_DOWN']);
});

test('an element alone has no parent to give', () => {
  assert.throws(() => page.Dom.parentOf(page.document.createElement('div')), /Element without a parent/);
});

test('a key pressed under a dialog does not reach the view; released, it does (defect 888)', () => {
  const { controller, canvas } = shown();
  const seen = [];
  controller.setDuplicationActivated = (activated) => seen.push(activated);
  const press = (type, more = {}) => canvas.dispatch(type, new page.KeyboardEvent(type, { keyCode: 17, ...more }));
  const { hasKeys } = page.JSDialog;
  page.JSDialog.hasKeys = () => true;
  press('keydown', { ctrlKey: true });
  press('keyup');
  assert.deepEqual(seen, [false]);
  page.JSDialog.hasKeys = hasKeys;
  press('keydown', { ctrlKey: true });
  assert.deepEqual(seen, [false, true]);
});
