// Unit tests of the core's BaseboardChoiceController (sh3djs/src/core/viewcontroller/BaseboardChoiceController.ts).
// Expected values: BaseboardChoiceController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/BaseboardChoiceController.java`), cited BCC:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';
import { recordingViewFactory, testPreferences } from '../../support/controller-doubles.mjs';
import { javaSection, tracer } from '../../support/wizard-trace.mjs';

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
