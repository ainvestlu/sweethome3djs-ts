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
