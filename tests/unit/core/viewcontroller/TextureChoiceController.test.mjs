// Unit tests of the core's TextureChoiceController (sh3djs/src/core/viewcontroller/TextureChoiceController.ts).
// Expected values: TextureChoiceController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/TextureChoiceController.java`), cited TCC:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';
import { contentManager, recorder, recordingViewFactory, testPreferences } from '../../support/controller-doubles.mjs';
import { javaSection, npe, tracer } from '../../support/wizard-trace.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { TextureChoiceController, HomeTexture, CatalogTexture, TexturesCatalog, TexturesCategory, URLContent } = page;
const preferences = testPreferences(page);
const manager = contentManager();

const constructors = [
  ['TextureChoiceController(String, UserPreferences, ViewFactory, ContentManager)', 'TCC:53-58', (factory) => new TextureChoiceController('Floor', preferences, factory, manager), null, true],
  ['TextureChoiceController(String, boolean, UserPreferences, ViewFactory, ContentManager)', 'TCC:60-66', (factory) => new TextureChoiceController('Floor', false, preferences, factory, manager), null, false],
  ['TextureChoiceController(String, String, boolean, UserPreferences, ViewFactory, ContentManager)', 'TCC:68-81',
    (factory) => new TextureChoiceController('Floor', 'Fit to the area', false, preferences, factory, manager), 'Fit to the area', false],
];
for (const [name, cite, make, fitAreaText, rotationSupported] of constructors) {
  test(`${name} keeps the title, the fit area text and the rotation flag the chain gives it (${cite})`, () => {
    const factory = recordingViewFactory();
    const controller = make(factory);
    assert.equal(controller.getDialogTitle(), 'Floor'); // TCC:130-132
    assert.equal(controller.getFitAreaText(), fitAreaText); // TCC:65, 138-140: null from the shorter shapes
    assert.equal(controller.isRotationSupported(), rotationSupported); // TCC:57, 61-65, 146-148: true from the first shape
    assert.equal(controller.getTexture(), null);
    const view = controller.getView();
    assert.equal(controller.getView(), view); // TCC:86-92: made once
    assert.deepEqual(factory.calls, [['createTextureChoiceView', preferences, controller]]);
  });
}

test('TextureChoiceController.importTexture() and importTexture(String) show the import wizard over the view, the second with the texture name (TCC:153-164)', () => {
  const shown = [];
  const textureView = { name: 'texture view', confirmDeleteSelectedCatalogTexture: () => true };
  const factory = recordingViewFactory({
    createTextureChoiceView: () => textureView,
    createWizardView: () => ({ displayView: (parent) => shown.push(parent) }),
  });
  const controller = new TextureChoiceController('Floor', preferences, factory, manager);
  controller.importTexture(); // TCC:153-156
  controller.importTexture('wood'); // TCC:161-164
  assert.deepEqual(shown, [textureView, textureView]);
  const stepsViews = factory.calls.filter((call) => call[0] === 'createImportedTextureWizardStepsView');
  assert.equal(stepsViews.length, 2);
  assert.deepEqual([stepsViews[0][1], stepsViews[0][2]], [null, null]); // no texture, no name
  assert.deepEqual([stepsViews[1][1], stepsViews[1][2]], [null, 'wood']); // TCC:162: the name, no texture
  // modifyTexture(CatalogTexture) (TCC:169-172) hands the texture
  const texture = new CatalogTexture('Oak', new URLContent('test://oak.png'), 10, 10);
  controller.modifyTexture(texture);
  const last = factory.calls.filter((call) => call[0] === 'createImportedTextureWizardStepsView')[2];
  assert.equal(last[1], texture);
  assert.equal(shown.length, 3);
});

test('TextureChoiceController.setTexture(HomeTexture) fires TEXTURE only when the texture changes, an equal texture being no change (TCC:111-118)', () => {
  const controller = new TextureChoiceController('Floor', preferences, recordingViewFactory(), manager);
  const listener = recorder();
  controller.addPropertyChangeListener('TEXTURE', listener); // TCC:97-99
  const oak = new HomeTexture(new CatalogTexture('Oak', new URLContent('test://oak.png'), 10, 10));
  controller.setTexture(oak);
  controller.setTexture(oak);
  controller.setTexture(new HomeTexture(new CatalogTexture('Oak', new URLContent('test://oak.png'), 10, 10))); // equal: HomeTexture.equals
  assert.deepEqual(listener.events, [['TEXTURE', null, oak]]);
  controller.setTexture(null);
  assert.equal(listener.events.length, 2);
  controller.removePropertyChangeListener('TEXTURE', listener); // TCC:104-106
  controller.setTexture(oak);
  assert.equal(listener.events.length, 2);
});

// The traces below are what the bb90e71 controller prints under OpenJDK 21 (tests/unit/fixtures/choice/java-output.txt, '@ TCC ...'):
// E = a TEXTURE event, F = a view factory call, V = the texture view asked to confirm a deletion (hooks.confirm answers), W = the wizard
// view displayed, C = a textures catalog event, P = the preferences' RECENT_TEXTURES event, S = a snapshot, X = an exception.
const { CollectionEvent, TexturesCatalog: Catalog } = page;
const homeTexture = (t, name, url, label) => t.label(new HomeTexture(new CatalogTexture(name, name, new URLContent(`test://${url}.png`), 10, 10, null)), label);
const catalogTexture = (t, name) => t.label(new CatalogTexture(name, name, new URLContent(`test://${name}.png`), 10, 10, null), name);
const showTextures = (t, list) => `[${list.map((x) => t.value(x)).join(', ')}]`;

test('TextureChoiceController.addRecentTexture(TextureImage) puts a texture first, moves one of the same image, keeps 15 and tells the preferences (TCC:184-210)', () => {
  const t = tracer(page);
  const manager = t.label(contentManager(), 'manager');
  const hooks = { confirm: false };
  const prefs = testPreferences(page);
  prefs.addPropertyChangeListener('RECENT_TEXTURES', (ev) => t.line(`P ${ev.getPropertyName()} ${showTextures(t, ev.getOldValue())} -> ${showTextures(t, ev.getNewValue())}`));
  const controller = new TextureChoiceController('Floor', prefs, t.factory(null, hooks), manager);
  const a = homeTexture(t, 'a', 'a', 'a');
  const a2 = homeTexture(t, 'a', 'a', 'a2');
  const b = homeTexture(t, 'b', 'b', 'b');
  const c = homeTexture(t, 'c', 'c', 'c');
  t.act('addRecentTexture null with no recent texture', () => controller.addRecentTexture(null));
  t.line(`S recent ${showTextures(t, prefs.getRecentTextures())}`);
  prefs.setRecentTextures([]);
  t.act('addRecentTexture a', () => controller.addRecentTexture(a));
  t.act('addRecentTexture a2 (same image, first)', () => controller.addRecentTexture(a2));
  t.act('addRecentTexture b', () => controller.addRecentTexture(b));
  t.act('addRecentTexture c', () => controller.addRecentTexture(c));
  t.act('addRecentTexture a2 (same image, last)', () => controller.addRecentTexture(a2));
  t.act('addRecentTexture b (middle)', () => controller.addRecentTexture(b));
  t.line(`S recent ${showTextures(t, prefs.getRecentTextures())}`);
  t.act('addRecentTexture null with recent textures', () => controller.addRecentTexture(null));
  const p4 = testPreferences(page);
  const many = new TextureChoiceController('Floor', p4, t.factory(null, hooks), manager);
  const all = Array.from({ length: 17 }, (_, i) => homeTexture(t, `t${i}`, `t${i}`, `t${i}`));
  t.act('addRecentTexture 17 textures', () => all.forEach((x) => many.addRecentTexture(x)));
  const recent = () => t.line(`S recent ${p4.getRecentTextures().length} ${t.value(p4.getRecentTextures()[0])} ${t.value(p4.getRecentTextures()[14])}`);
  recent();
  t.act('addRecentTexture t3 (old, kept)', () => many.addRecentTexture(all[3]));
  recent();
  const p5 = testPreferences(page);
  const noImage = t.label(new HomeTexture(new CatalogTexture('n', 'n', null, 10, 10, null)), 'noImage');
  const q = new TextureChoiceController('Floor', p5, t.factory(null, hooks), manager);
  t.act('setRecentTextures [noImage]', () => p5.setRecentTextures([noImage]));
  t.act('addRecentTexture b over a recent texture without image', () => q.addRecentTexture(b));
  t.line(`S recent ${showTextures(t, p5.getRecentTextures())}`);
  t.act('setRecentTextures [a]', () => p5.setRecentTextures([a]));
  t.act('addRecentTexture noImage over a recent texture with an image', () => q.addRecentTexture(noImage));
  t.line(`S recent ${showTextures(t, p5.getRecentTextures())}`);
  assert.deepEqual(t.lines.map(npe), javaSection('TCC recent textures', 'choice').map(npe));
});
