// Unit tests of the core's TextureChoiceController (sh3djs/src/core/viewcontroller/TextureChoiceController.ts).
// Expected values: TextureChoiceController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/TextureChoiceController.java`), cited TCC:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';
import { contentManager, recorder, recordingViewFactory, testPreferences } from '../../support/controller-doubles.mjs';
import { javaActLines, javaSection, tracer, withoutRuntimeNpeMessages } from '../../support/wizard-trace.mjs';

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
  t.act('addRecentTexture null over a recent texture without image', () => q.addRecentTexture(null));
  assert.deepEqual(...withoutRuntimeNpeMessages(t.lines, javaSection('TCC recent textures', 'choice')));
  // the two nulls compared with Java's own messages: the argument is read before the recent image is checked (JLS 15.12.4)
  const messages = (lines) => lines.filter((line) => line.startsWith('X '));
  assert.deepEqual(messages(t.lines).slice(-2), messages(javaSection('TCC recent textures', 'choice')).slice(-2));
});

test('TextureChoiceController keeps what its three constructors give it, makes its view once and fires TEXTURE for a texture that differs, an equal one being no change (TCC:53-81, 86-125)', () => {
  const t = tracer(page);
  const manager = t.label(contentManager(), 'manager');
  const hooks = { confirm: false };
  const made = [new TextureChoiceController('Floor', preferences, t.factory(null, hooks), manager),
    new TextureChoiceController('Floor', false, preferences, t.factory(null, hooks), manager),
    new TextureChoiceController('Floor', 'Fit to the area', false, preferences, t.factory(null, hooks), manager)];
  for (const c of made) {
    t.line(`S ${t.value(c.getDialogTitle())} ${t.value(c.getFitAreaText())} ${c.isRotationSupported()} ${t.value(c.getTexture())}`);
  }
  const controller = made[0];
  t.act('getView twice', () => {
    controller.getView();
    controller.getView();
  });
  t.listenAll(controller, { TEXTURE: 'value' });
  const oak = homeTexture(t, 'oak', 'oak', 'oak');
  const oak2 = homeTexture(t, 'oak', 'oak', 'oak2');
  const pine = homeTexture(t, 'pine', 'pine', 'pine');
  t.act('setTexture null', () => controller.setTexture(null));
  t.act('setTexture oak', () => controller.setTexture(oak));
  t.act('setTexture oak again', () => controller.setTexture(oak));
  t.act('setTexture oak2 (equal)', () => controller.setTexture(oak2));
  t.act('setTexture pine', () => controller.setTexture(pine));
  t.act('setTexture null', () => controller.setTexture(null));
  t.act('setTexture null again', () => controller.setTexture(null));
  t.line(`S texture ${t.value(controller.getTexture())}`);
  const removable = new TextureChoiceController('Floor', preferences, t.factory(null, hooks), manager);
  const once = (ev) => t.line(`E ${ev.getPropertyName()} ${t.value(ev.getOldValue())} ${t.value(ev.getNewValue())}`);
  removable.addPropertyChangeListener('TEXTURE', once);
  t.act('setTexture oak', () => removable.setTexture(oak));
  removable.removePropertyChangeListener('TEXTURE', once);
  t.act('setTexture pine after removing the listener', () => removable.setTexture(pine));
  t.act('five arguments with nulls', () => {
    const n = new TextureChoiceController('T', true, null, null, null);
    t.line(`S ${t.value(n.getDialogTitle())} ${n.isRotationSupported()}`);
  });
  t.act('six arguments with nulls', () => {
    const n = new TextureChoiceController(null, null, true, null, null, null);
    t.line(`S ${t.value(n.getDialogTitle())} ${t.value(n.getFitAreaText())} ${n.isRotationSupported()}`);
  });
  assert.deepEqual(t.lines, javaSection('TCC constructors, view and texture', 'choice'));
});

test('TextureChoiceController.importTexture(), importTexture(String) and modifyTexture(CatalogTexture) show the import wizard over the texture view, and deleteTexture asks the view first, then the catalog, which refuses a texture it does not hold (TCC:153-179)', () => {
  const t = tracer(page);
  const manager = t.label(contentManager(), 'manager');
  const hooks = { confirm: false };
  const prefs = testPreferences(page);
  const catalog = new Catalog();
  prefs.setTexturesCatalog(catalog);
  const controller = new TextureChoiceController('Floor', prefs, t.factory(null, hooks), manager);
  const held = catalogTexture(t, 'held');
  const gone = catalogTexture(t, 'gone');
  catalog.add(new TexturesCategory('Wood'), held);
  catalog.addTexturesListener({ collectionChanged: (ev) => t.line(`C ${CollectionEvent.Type[ev.getType()]} ${t.value(ev.getItem())}`) });
  t.act('importTexture', () => controller.importTexture());
  t.act('importTexture wood', () => controller.importTexture('wood'));
  t.act('importTexture null name', () => controller.importTexture(null));
  t.act('modifyTexture held', () => controller.modifyTexture(held));
  t.act('modifyTexture null', () => controller.modifyTexture(null));
  hooks.confirm = false;
  t.act('deleteTexture refused', () => controller.deleteTexture(held));
  t.line(`S categories ${catalog.getCategoriesCount()}`);
  hooks.confirm = true;
  t.act('deleteTexture a texture the catalog does not hold', () => controller.deleteTexture(gone));
  t.act('deleteTexture held', () => controller.deleteTexture(held));
  t.act('deleteTexture held again', () => controller.deleteTexture(held));
  t.line(`S categories ${catalog.getCategoriesCount()}`);
  t.act('deleteTexture null', () => controller.deleteTexture(null));
  // the page's IllegalArgumentException bridge lists its class as 'IllegalArgumentException' where Java's getName() has its package
  const named = (line) => line.replace(/^X IllegalArgumentException:/, 'X java.lang.IllegalArgumentException:');
  assert.deepEqual(...withoutRuntimeNpeMessages(t.lines.map(named), javaSection('TCC import, modify and delete', 'choice')));
});

test('TextureChoiceController reads its preferences, view factory and catalog where Java does: a null of each ends in a NullPointerException (TCC:86-92, 153-210)', () => {
  const t = tracer(page);
  const hooks = { confirm: false };
  const noPreferences = new TextureChoiceController('Floor', null, t.factory(null, hooks), null);
  const held = catalogTexture(t, 'h');
  t.act('importTexture without preferences', () => noPreferences.importTexture());
  t.act('deleteTexture without preferences', () => noPreferences.deleteTexture(held));
  t.act('addRecentTexture without preferences', () => noPreferences.addRecentTexture(homeTexture(t, 'q', 'q', 'q')));
  const noFactory = new TextureChoiceController('Floor', testPreferences(page), null, null);
  t.act('getView without view factory', () => noFactory.getView());
  t.act('importTexture without view factory', () => noFactory.importTexture());
  t.act('deleteTexture without view factory', () => noFactory.deleteTexture(held));
  t.act('null title', () => t.line(`S title ${t.value(new TextureChoiceController(null, testPreferences(page), t.factory(null, hooks), null).getDialogTitle())}`));
  assert.deepEqual(...withoutRuntimeNpeMessages(t.lines, javaSection('TCC nulls', 'choice')));
});

test('TextureChoiceController.addRecentTexture(TextureImage) compares the images of a Content that does not override equals by reference, as Object.equals does (TCC:191)', () => {
  // a Java Content implementation without equals compares by identity; the page's URLContent has its own equals (the trace above)
  const prefs = testPreferences(page);
  const controller = new TextureChoiceController('Floor', prefs, recordingViewFactory(), contentManager());
  const names = (p) => Array.from(p.getRecentTextures(), (texture) => texture.getName());
  const image = {};
  const first = new HomeTexture(new CatalogTexture('first', 'first', image, 10, 10, null));
  const sameImage = new HomeTexture(new CatalogTexture('same', 'same', image, 10, 10, null));
  const otherImage = new HomeTexture(new CatalogTexture('other', 'other', {}, 10, 10, null));
  controller.addRecentTexture(first);
  controller.addRecentTexture(sameImage); // the same object first in the list: nothing changes
  assert.deepEqual(names(prefs), ['first']);
  controller.addRecentTexture(otherImage); // another object: put in front
  assert.deepEqual(names(prefs), ['other', 'first']);
  controller.addRecentTexture(sameImage); // the same object further down: moved to the front
  assert.deepEqual(names(prefs), ['same', 'other']);
});

test('TextureChoiceController.addPropertyChangeListener and removePropertyChangeListener throw Java\'s NullPointerException for a null property (TCC:97-106; defect 320)', () => {
  // printed by OpenJDK 21 on bb90e71 (tests/unit/fixtures/choice/java-output.txt, '@ NPL controllers'): `property.name()` of a null enum
  const t = tracer(page);
  const controller = new TextureChoiceController('T', preferences, t.factory(), null);
  const listener = () => {};
  t.act('TextureChoiceController add', () => controller.addPropertyChangeListener(null, listener));
  t.act('TextureChoiceController remove', () => controller.removePropertyChangeListener(null, listener));
  assert.deepEqual(t.lines, javaActLines('NPL controllers', 'choice', (name) => name.startsWith('TextureChoiceController ')));
});
