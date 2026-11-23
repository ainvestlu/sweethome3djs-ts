// Unit tests of the core's Home3DAttributesController (sh3djs/src/core/viewcontroller/Home3DAttributesController.ts).
// Expected values: Home3DAttributesController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/Home3DAttributesController.java`), cited H3AC:<line>.
// The preferences are a UserPreferences subclass, the view factory a recording double (tests/unit/support/controller-doubles.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';
import { recordingViewFactory, testPreferences, undoRecorder } from '../../support/controller-doubles.mjs';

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
