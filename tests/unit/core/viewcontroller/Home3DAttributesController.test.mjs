// Unit tests of the core's Home3DAttributesController (sh3djs/src/core/viewcontroller/Home3DAttributesController.ts).
// Expected values: Home3DAttributesController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/Home3DAttributesController.java`), cited H3AC:<line>.
// The preferences are a UserPreferences subclass, the view factory a recording double (tests/unit/support/controller-doubles.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';
import { recordingViewFactory, testPreferences, undoRecorder } from '../../support/controller-doubles.mjs';
import { javaActLines, javaSection, tracer, withoutRuntimeNpeMessages, withUndoExceptions } from '../../support/wizard-trace.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { Home3DAttributesController, Home, HomeTexture, CatalogTexture, URLContent } = page;
const preferences = testPreferences(page);
const texture = (id) => new HomeTexture(new CatalogTexture(id, id, new URLContent(`test://${id}.png`), 10, 10, null));

test('Home3DAttributesController(Home, UserPreferences, ViewFactory, ContentManager, UndoableEditSupport) reads the home environment (H3AC:70-84, 156-181)', () => {
  const home = new Home();
  const environment = home.getEnvironment();
  environment.setGroundColor(0x123456);
  environment.setSkyColor(0x654321);
  environment.setLightColor(0x0A0B0C);
  environment.setWallsAlpha(0.5);
  environment.setBackgroundImageVisibleOnGround3D(true);
  const controller = new Home3DAttributesController(home, preferences, recordingViewFactory(), null, undoRecorder(page));
  // H3AC:158-181: every edited property is the environment's; no texture: COLORED
  assert.equal(controller.getGroundColor(), 0x123456);
  assert.equal(controller.getSkyColor(), 0x654321);
  assert.equal(controller.getLightColor(), 0x0A0B0C);
  assert.equal(controller.getWallsAlpha(), 0.5);
  assert.equal(controller.isBackgroundImageVisibleOnGround3D(), true);
  assert.equal(controller.getGroundPaint(), Home3DAttributesController.EnvironmentPaint.COLORED);
  assert.equal(controller.getSkyPaint(), Home3DAttributesController.EnvironmentPaint.COLORED);
  // H3AC:164, 173: the texture controllers exist, with no texture
  assert.equal(controller.getGroundTextureController().getTexture(), null);
  assert.equal(controller.getSkyTextureController().getTexture(), null);
});

test('Home3DAttributesController(...) with textured ground and sky selects the TEXTURED paints and the textures (H3AC:164-176)', () => {
  const home = new Home();
  const ground = texture('grass');
  const sky = texture('clouds');
  home.getEnvironment().setGroundTexture(ground);
  home.getEnvironment().setSkyTexture(sky);
  const controller = new Home3DAttributesController(home, preferences, recordingViewFactory(), null, undoRecorder(page));
  assert.equal(controller.getGroundPaint(), Home3DAttributesController.EnvironmentPaint.TEXTURED);
  assert.equal(controller.getSkyPaint(), Home3DAttributesController.EnvironmentPaint.TEXTURED);
  assert.equal(controller.getGroundTextureController().getTexture(), ground);
  assert.equal(controller.getSkyTextureController().getTexture(), sky);
});

// The traces below are what the bb90e71 controller prints under OpenJDK 21 (tests/unit/fixtures/environment-controllers/java-output.txt,
// '@ H3AC ...'): E = a property event of the controller, H = one of the home's environment, A = an action, X = an exception,
// U = an edit posted, F = a view factory call, V = a call of a view, S = a snapshot. Floats print as Float.toString, and "double(...)"
// where the core holds a double: Java's wallsAlpha is a float (defect 353).
const { EnvironmentPaint } = Home3DAttributesController;
const FS = [7.62, 7.62, 0, -0, 0, NaN, NaN, 1e-45, 3.4028235e38, -1.5, 16777217];
const kinds = { GROUND_COLOR: 'value', GROUND_PAINT: EnvironmentPaint, BACKGROUND_IMAGE_VISIBLE_ON_GROUND_3D: 'value', SKY_COLOR: 'value',
  SKY_PAINT: EnvironmentPaint, LIGHT_COLOR: 'value', WALLS_ALPHA: 'float' };
const label = (f) => page.Float.toString(Math.fround(f));
const paint = (p) => (p == null ? 'null' : EnvironmentPaint[p]);
const labelledTexture = (t, name) => t.label(texture(name), name);

function controllerState(t, c) {
  return `ground=${c.getGroundColor()} gp=${paint(c.getGroundPaint())} bg=${c.isBackgroundImageVisibleOnGround3D()} sky=${c.getSkyColor()}`
    + ` sp=${paint(c.getSkyPaint())} light=${c.getLightColor()} alpha=${t.float(c.getWallsAlpha())}`;
}

function environmentState(t, e) {
  return `ground=${e.getGroundColor()} gt=${t.value(e.getGroundTexture())} bg=${e.isBackgroundImageVisibleOnGround3D()} sky=${e.getSkyColor()}`
    + ` st=${t.value(e.getSkyTexture())} light=${e.getLightColor()} alpha=${t.float(e.getWallsAlpha())}`;
}

test('Home3DAttributesController\'s setters fire Java\'s events, the ground color putting the paint back to COLORED, and setWallsAlpha takes the float of its value (H3AC:197-290; defect 353)', () => {
  const t = tracer(page);
  const controller = new Home3DAttributesController(new Home(), preferences, t.viewFactory(), null, null);
  t.listenAll(controller, kinds);
  t.line(`S ${controllerState(t, controller)}`);
  for (const i of [0xFF123456 | 0, 0xFF123456 | 0, 0, 7, -1, 7]) {
    t.act(`setGroundColor ${i}`, () => controller.setGroundColor(i));
    t.act(`setSkyColor ${i}`, () => controller.setSkyColor(i));
    t.act(`setLightColor ${i}`, () => controller.setLightColor(i));
  }
  t.line(`S ${controllerState(t, controller)}`);
  for (const p of [EnvironmentPaint.TEXTURED, EnvironmentPaint.TEXTURED, EnvironmentPaint.COLORED, null, null]) {
    t.act(`setGroundPaint ${paint(p)}`, () => controller.setGroundPaint(p));
    t.act(`setSkyPaint ${paint(p)}`, () => controller.setSkyPaint(p));
  }
  t.act('setGroundColor 99 (paint back to COLORED)', () => {
    controller.setGroundPaint(EnvironmentPaint.TEXTURED);
    controller.setGroundColor(99);
  });
  for (const b of [true, true, false, false]) {
    t.act(`setBackgroundImageVisibleOnGround3D ${b}`, () => controller.setBackgroundImageVisibleOnGround3D(b));
  }
  for (const f of FS) {
    t.act(`setWallsAlpha ${label(f)}`, () => controller.setWallsAlpha(f));
  }
  t.line(`S ${controllerState(t, controller)}`);
  assert.deepEqual(t.lines, javaSection('H3AC setters', 'environment-controllers'));
});

test('Home3DAttributesController\'s texture controllers are made lazily, once, and a texture chosen sets the TEXTURED paint (H3AC:89-123, 164-176)', () => {
  const t = tracer(page);
  const controller = new Home3DAttributesController(new Home(), preferences, t.viewFactory(), null, null);
  t.listenAll(controller, kinds);
  t.act('ground texture controller twice', () => {
    t.label(controller.getGroundTextureController(), 'ground-tc');
    controller.getGroundTextureController();
  });
  t.act('sky texture controller twice', () => {
    t.label(controller.getSkyTextureController(), 'sky-tc');
    controller.getSkyTextureController();
  });
  t.act('ground title and sky title', () => t.line(`S ${controller.getGroundTextureController().getDialogTitle()} ${controller.getSkyTextureController().getDialogTitle()}`
    + ` ${controller.getGroundTextureController().isRotationSupported()} ${controller.getSkyTextureController().isRotationSupported()}`));
  t.act('choose a ground texture', () => controller.getGroundTextureController().setTexture(labelledTexture(t, 'grass')));
  t.act('choose a sky texture', () => controller.getSkyTextureController().setTexture(labelledTexture(t, 'clouds')));
  t.line(`S ${controllerState(t, controller)}`);
  t.act('clear the ground texture', () => controller.getGroundTextureController().setTexture(null));
  t.line(`S ${controllerState(t, controller)}`);
  t.act('getView twice', () => {
    controller.getView();
    controller.getView();
  });
  t.act('displayView', () => controller.displayView(null));
  assert.deepEqual(t.lines, javaSection('H3AC textures and view', 'environment-controllers'));
});

test('Home3DAttributesController(...) takes the textures, colors, light and walls alpha of the environment (H3AC:156-181)', () => {
  const t = tracer(page);
  const home = new Home();
  home.getEnvironment().setGroundColor(0xFF00FF00 | 0);
  home.getEnvironment().setGroundTexture(labelledTexture(t, 'grass'));
  home.getEnvironment().setSkyColor(0xFF0000FF | 0);
  home.getEnvironment().setSkyTexture(labelledTexture(t, 'clouds'));
  home.getEnvironment().setLightColor(0xFF111111 | 0);
  home.getEnvironment().setWallsAlpha(0.3);
  home.getEnvironment().setBackgroundImageVisibleOnGround3D(true);
  const controller = new Home3DAttributesController(home, preferences, t.viewFactory(), null, null);
  t.line(`S ${controllerState(t, controller)}`);
  t.line(`S textures ${t.value(controller.getGroundTextureController().getTexture())} ${t.value(controller.getSkyTextureController().getTexture())}`);
  assert.deepEqual(t.lines, javaSection('H3AC constructor with textures', 'environment-controllers'));
});

test('Home3DAttributesController.modify3DAttributes() changes the environment and posts one edit, whose undo and redo restore it in Java\'s order (H3AC:296-336; Review Focus 1; defect 353)', () => {
  const t = tracer(page);
  const home = new Home();
  const environment = home.getEnvironment();
  t.listenModel('H', environment, (name) => name === 'WALLS_ALPHA');
  const undoSupport = t.undoSupport();
  const controller = new Home3DAttributesController(home, preferences, t.viewFactory(), null, undoSupport);
  t.line(`S ${controllerState(t, controller)}`);
  t.act('modify unchanged', () => controller.modify3DAttributes());
  t.line(`S ${environmentState(t, environment)}`);
  t.act('set values', () => {
    controller.setGroundColor(0xFF223344 | 0);
    controller.setSkyColor(0xFF556677 | 0);
    controller.setLightColor(0xFF8899AA | 0);
    controller.setWallsAlpha(0.7);
    controller.setBackgroundImageVisibleOnGround3D(true);
    controller.getGroundTextureController().setTexture(labelledTexture(t, 'grass'));
    controller.getSkyTextureController().setTexture(labelledTexture(t, 'clouds'));
  });
  t.act('modify', () => controller.modify3DAttributes());
  t.line(`S ${environmentState(t, environment)}`);
  t.act('undo', () => undoSupport.edits[1].undo());
  t.line(`S ${environmentState(t, environment)}`);
  t.act('undo again', () => undoSupport.edits[1].undo());
  t.act('redo', () => undoSupport.edits[1].redo());
  t.line(`S ${environmentState(t, environment)}`);
  t.act('redo again', () => undoSupport.edits[1].redo());
  t.act('set colored', () => {
    controller.setGroundPaint(EnvironmentPaint.COLORED);
    controller.setSkyPaint(EnvironmentPaint.COLORED);
  });
  t.act('modify colored', () => controller.modify3DAttributes());
  t.line(`S ${environmentState(t, environment)}`);
  t.act('undo to textures', () => undoSupport.edits[2].undo());
  t.line(`S ${environmentState(t, environment)}`);
  t.act('redo to colored', () => undoSupport.edits[2].redo());
  t.line(`S ${environmentState(t, environment)}`);
  const bare = new Home();
  const bareController = new Home3DAttributesController(bare, preferences, t.viewFactory(), null, null);
  t.act('modify with no undo support', () => {
    bareController.setWallsAlpha(0.25);
    bareController.modify3DAttributes();
  });
  t.line(`S ${environmentState(t, bare.getEnvironment())}`);
  t.act('null home', () => new Home3DAttributesController(null, preferences, t.viewFactory(), null, null));
  t.act('null preferences', () => new Home3DAttributesController(bare, null, t.viewFactory(), null, null));
  const edits = t.undoSupport();
  const named = new Home3DAttributesController(bare, preferences, t.viewFactory(), null, edits);
  t.act('edit name', () => {
    named.modify3DAttributes();
    edits.edits[0].getPresentationName();
  });
  const noFactory = new Home3DAttributesController(bare, preferences, null, null, null);
  t.act('getView with no factory', () => noFactory.getView());
  t.act('displayView with no factory', () => noFactory.displayView(null));
  assert.deepEqual(...withoutRuntimeNpeMessages(withUndoExceptions(t.lines), javaSection('H3AC modify', 'environment-controllers')));
});

test('Home3DAttributesController.addPropertyChangeListener and removePropertyChangeListener throw Java\'s NullPointerException for a null property (H3AC:128-140; defect 354)', () => {
  // printed by OpenJDK 21 on bb90e71 (tests/unit/fixtures/environment-controllers/java-output.txt, '@ NPL controllers')
  const t = tracer(page);
  const controller = new Home3DAttributesController(new Home(), preferences, t.viewFactory(), null, null);
  const listener = () => {};
  t.act('Home3DAttributesController add', () => controller.addPropertyChangeListener(null, listener));
  t.act('Home3DAttributesController remove', () => controller.removePropertyChangeListener(null, listener));
  assert.deepEqual(t.lines, javaActLines('NPL controllers', 'environment-controllers', (name) => name.startsWith('Home3DAttributesController ')));
});

test('Home3DAttributesController.removePropertyChangeListener(Property, PropertyChangeListener) stops the events of that property (H3AC:136-140)', () => {
  const controller = new Home3DAttributesController(new Home(), preferences, recordingViewFactory(), null, null);
  const events = [];
  const listener = (ev) => events.push(ev.getPropertyName());
  controller.addPropertyChangeListener('SKY_COLOR', listener);
  controller.setSkyColor(1);
  controller.removePropertyChangeListener('SKY_COLOR', listener);
  controller.setSkyColor(2);
  assert.deepEqual(events, ['SKY_COLOR']);
});
