// Unit tests of the core's BaseboardChoiceController (sh3djs/src/core/viewcontroller/BaseboardChoiceController.ts).
// Expected values: BaseboardChoiceController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/BaseboardChoiceController.java`), cited BCC:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';
import { recordingViewFactory, testPreferences } from '../../support/controller-doubles.mjs';
import { javaActLines, javaSection, tracer, withoutRuntimeNpeMessages } from '../../support/wizard-trace.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { BaseboardChoiceController, HomeTexture, CatalogTexture, URLContent } = page;
const preferences = testPreferences(page);

test('BaseboardChoiceController(UserPreferences, ViewFactory, ContentManager) starts with no edited value (BCC:62-69)', () => {
  const factory = recordingViewFactory();
  const controller = new BaseboardChoiceController(preferences, factory, null);
  // BCC:51-56: Boolean, Float and Integer fields, null until set
  for (const getter of ['getVisible', 'getThickness', 'getHeight', 'getMaxHeight', 'getColor', 'getPaint']) {
    assert.equal(controller[getter](), null, getter);
  }
  assert.deepEqual(factory.calls, []); // nothing is created before it is asked for
});

test('BaseboardChoiceController creates its texture controller and its view lazily, once (BCC:72-86, 90-96)', () => {
  const factory = recordingViewFactory();
  const controller = new BaseboardChoiceController(preferences, factory, null);
  const textureController = controller.getTextureController();
  assert.equal(controller.getTextureController(), textureController);
  // BCC:75: the title is the preferences' "baseboardTextureTitle"
  assert.equal(textureController.getDialogTitle(), 'baseboardTextureTitle');
  // BCC:78-83: choosing a texture sets the TEXTURED paint
  assert.equal(controller.getPaint(), null);
  textureController.setTexture(new HomeTexture(new CatalogTexture('oak', 'Oak', new URLContent('test://oak.png'), 10, 10, null)));
  assert.equal(controller.getPaint(), BaseboardChoiceController.BaseboardPaint.TEXTURED);
  const view = controller.getView();
  assert.equal(controller.getView(), view);
  assert.deepEqual(factory.calls.map((c) => c[0]), ['createBaseboardChoiceView']);
  assert.equal(factory.calls[0][1], preferences);
  assert.equal(factory.calls[0][2], controller);
});

// The traces below are what the bb90e71 controller prints under OpenJDK 21 (tests/unit/fixtures/choice/java-output.txt, '@ BCC ...'):
// E = a property event of the controller, T = the texture controller's TEXTURE event, F = a view factory call, S = a snapshot.
const { Baseboard } = page;
const { BaseboardPaint } = BaseboardChoiceController;
const kinds = { VISIBLE: 'value', THICKNESS: 'float', HEIGHT: 'float', MAX_HEIGHT: 'float', COLOR: 'value', PAINT: BaseboardPaint };
const texture = (t, name) => t.label(new HomeTexture(new CatalogTexture(name, name, new URLContent(`test://${name}.png`), 10, 10, null)), name);

test('BaseboardChoiceController.setVisible, setThickness, setHeight, setMaxHeight, setColor and setPaint fire Java\'s events (BCC:101-215)', () => {
  const t = tracer(page);
  const controller = new BaseboardChoiceController(preferences, recordingViewFactory(), null);
  t.listenAll(controller, kinds);
  t.act('setVisible true', () => controller.setVisible(true));
  t.act('setVisible true again', () => controller.setVisible(true));
  t.act('setVisible false', () => controller.setVisible(false));
  t.act('setVisible null', () => controller.setVisible(null));
  t.act('setVisible null again', () => controller.setVisible(null));
  for (const f of [7.62, 7.62, 0, -0, 0, NaN, NaN, null, null]) {
    t.act(`setThickness ${t.float(f == null ? f : Math.fround(f))}`, () => controller.setThickness(f));
    t.act(`setHeight ${t.float(f == null ? f : Math.fround(f))}`, () => controller.setHeight(f));
  }
  t.line(`S thickness ${t.float(controller.getThickness())} height ${t.float(controller.getHeight())}`);
  for (const f of [null, null, 5, 5, -0, 0, NaN, NaN, null, null, 2.54]) {
    t.act(`setMaxHeight ${t.float(f == null ? f : Math.fround(f))}`, () => controller.setMaxHeight(f));
  }
  t.line(`S maxHeight ${t.float(controller.getMaxHeight())}`);
  t.act('setColor 0xFF8800', () => controller.setColor(0xFF8800));
  t.act('setColor 0xFF8800 again', () => controller.setColor(0xFF8800));
  t.act('setColor 7', () => controller.setColor(7));
  t.act('setColor 7 again', () => controller.setColor(7));
  t.act('setColor null', () => controller.setColor(null));
  t.act('setColor null again', () => controller.setColor(null));
  t.act('setColor 0', () => controller.setColor(0));
  t.line(`S color ${t.value(controller.getColor())} paint ${BaseboardPaint[controller.getPaint()]}`);
  t.act('setPaint DEFAULT', () => controller.setPaint(BaseboardPaint.DEFAULT));
  t.act('setPaint null', () => controller.setPaint(null));
  assert.deepEqual(t.lines, javaSection('BCC visible, floats and color', 'choice'));
});

test('BaseboardChoiceController\'s texture controller and view are made once, and a texture chosen or cleared sets the TEXTURED paint (BCC:72-96)', () => {
  const t = tracer(page);
  const controller = new BaseboardChoiceController(preferences, t.factory(), null);
  const show = (v) => t.value(v);
  t.line(`S ${['getVisible', 'getThickness', 'getHeight', 'getMaxHeight', 'getColor', 'getPaint'].map((g) => show(controller[g]())).join(' ')}`);
  t.listenAll(controller, { PAINT: BaseboardPaint });
  t.act('getView twice', () => {
    controller.getView();
    controller.getView();
  });
  let textures;
  t.act('getTextureController', () => {
    textures = controller.getTextureController();
    t.line(`S title ${show(textures.getDialogTitle())} same ${textures === controller.getTextureController()}`);
  });
  t.act('setTexture oak', () => textures.setTexture(texture(t, 'oak')));
  t.act('setTexture oak again', () => textures.setTexture(textures.getTexture()));
  t.act('setPaint COLORED', () => controller.setPaint(BaseboardPaint.COLORED));
  t.act('setTexture null', () => textures.setTexture(null));
  t.line(`S paint ${BaseboardPaint[controller.getPaint()]}`);
  assert.deepEqual(t.lines, javaSection('BCC defaults and the texture controller', 'choice'));
});

test('BaseboardChoiceController.setBaseboard(Baseboard) sets the visibility, the sizes, then the colour or the texture, and its events follow in Java\'s order (BCC:221-248)', () => {
  const t = tracer(page);
  const controller = new BaseboardChoiceController(preferences, recordingViewFactory(), null);
  t.listenAll(controller, kinds);
  controller.getTextureController().addPropertyChangeListener('TEXTURE', (ev) => t.line(`T ${ev.getPropertyName()} ${t.value(ev.getOldValue())} ${t.value(ev.getNewValue())}`));
  const oak = texture(t, 'oak');
  const pine = texture(t, 'pine');
  const plain = new Baseboard(7.5, 10, null, null);
  const colored = new Baseboard(5, 8, 0xFF8800, null);
  const textured = new Baseboard(6, 9, null, oak);
  const both = new Baseboard(4, 7, 0x123456, pine);
  t.act('setBaseboard null', () => controller.setBaseboard(null));
  t.act('setBaseboard plain', () => controller.setBaseboard(plain));
  t.act('setBaseboard colored', () => controller.setBaseboard(colored));
  t.act('setBaseboard textured', () => controller.setBaseboard(textured));
  t.act('setBaseboard colored after a texture', () => controller.setBaseboard(colored));
  t.act('setBaseboard textured', () => controller.setBaseboard(textured));
  t.act('setBaseboard plain after a texture', () => controller.setBaseboard(plain));
  t.act('setBaseboard both', () => controller.setBaseboard(both));
  t.act('setBaseboard both again', () => controller.setBaseboard(both));
  t.act('setBaseboard null after a texture', () => controller.setBaseboard(null));
  t.act('setBaseboard null again', () => controller.setBaseboard(null));
  t.line(`S ${t.value(controller.getVisible())} ${t.float(controller.getThickness())} ${t.float(controller.getHeight())} ${t.value(controller.getColor())}`
    + ` ${controller.getPaint() == null ? 'null' : BaseboardPaint[controller.getPaint()]} ${t.value(controller.getTextureController().getTexture())}`);
  assert.deepEqual(t.lines, javaSection('BCC setBaseboard', 'choice'));
});

test('BaseboardChoiceController reads its preferences and view factory where Java does: a null of each ends in a NullPointerException (BCC:72-96, 221-248)', () => {
  const t = tracer(page);
  const plain = new Baseboard(7.5, 10, null, null);
  const noPreferences = new BaseboardChoiceController(null, t.factory(), null);
  t.act('getTextureController without preferences', () => noPreferences.getTextureController());
  t.act('setBaseboard null without preferences', () => noPreferences.setBaseboard(null));
  const state = () => t.line(`S visible ${t.value(noPreferences.getVisible())} thickness ${t.float(noPreferences.getThickness())} height ${t.float(noPreferences.getHeight())}`);
  state();
  t.act('setBaseboard plain without preferences', () => noPreferences.setBaseboard(plain));
  state();
  const noFactory = new BaseboardChoiceController(preferences, null, null);
  t.act('getView without view factory', () => noFactory.getView());
  t.act('getTextureController without view factory', () => t.line(`S title ${noFactory.getTextureController().getDialogTitle()}`));
  assert.deepEqual(...withoutRuntimeNpeMessages(t.lines, javaSection('BCC nulls', 'choice')));
});

test('BaseboardChoiceController.removePropertyChangeListener(Property, PropertyChangeListener) stops the events of that property (BCC:101-110)', () => {
  const controller = new BaseboardChoiceController(preferences, recordingViewFactory(), null);
  const events = [];
  const listener = (ev) => events.push(ev.getPropertyName());
  controller.addPropertyChangeListener('VISIBLE', listener);
  controller.setVisible(true);
  controller.removePropertyChangeListener('VISIBLE', listener);
  controller.setVisible(false);
  assert.deepEqual(events, ['VISIBLE']);
});

test('BaseboardChoiceController.addPropertyChangeListener and removePropertyChangeListener throw Java\'s NullPointerException for a null property (BCC:105-118; defect 318)', () => {
  // printed by OpenJDK 21 on bb90e71 (tests/unit/fixtures/choice/java-output.txt, '@ NPL controllers'): `property.name()` of a null enum
  const t = tracer(page);
  const controller = new BaseboardChoiceController(preferences, t.factory(), null);
  const listener = () => {};
  t.act('BaseboardChoiceController add', () => controller.addPropertyChangeListener(null, listener));
  t.act('BaseboardChoiceController remove', () => controller.removePropertyChangeListener(null, listener));
  assert.deepEqual(t.lines, javaActLines('NPL controllers', 'choice', (name) => name.startsWith('BaseboardChoiceController ')));
});
