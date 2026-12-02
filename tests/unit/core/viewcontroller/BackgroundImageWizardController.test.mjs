// Unit tests of the core's BackgroundImageWizardController (sh3djs/src/core/viewcontroller/BackgroundImageWizardController.ts).
// Expected values: BackgroundImageWizardController.java and WizardController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/<file>`), cited BIWC:<line> and WC:<line>.
// The view factory is a recording double (tests/unit/support/controller-doubles.mjs): the steps view it makes is a view double.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore, plain } from '../../support/core.mjs';
import { contentManager, recorder, recordingViewFactory, testPreferences, undoRecorder } from '../../support/controller-doubles.mjs';
import { javaSection, tracer } from '../../support/wizard-trace.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { BackgroundImageWizardController, Home, Level, BackgroundImage, URLContent } = page;
const preferences = testPreferences(page);
const { Step } = BackgroundImageWizardController;
const pageTypeError = vm.runInContext('TypeError', page);

const image = (name) => new BackgroundImage(new URLContent(`test://${name}.png`), 100, 0, 0, 100, 0, 0, 0);

function newController(home = new Home()) {
  const stepsView = { name: 'steps view' };
  const factory = recordingViewFactory({ createBackgroundImageWizardStepsView: () => stepsView });
  const controller = new BackgroundImageWizardController(home, preferences, factory, null, undoRecorder(page));
  return { controller, stepsView, factory, home };
}

test('BackgroundImageWizardController(Home, UserPreferences, ViewFactory, ContentManager, UndoableEditSupport) starts on the image choice step (BIWC:71-103)', () => {
  const { controller } = newController();
  assert.equal(controller.getTitle(), 'wizard.title'); // BIWC:83
  assert.equal(controller.isResizable(), true); // BIWC:84
  // BIWC:86-89: the first step is the image choice; it is a first step with no image yet (BIWC:408-412, WC:setStepState)
  assert.equal(controller.getStep(), Step.CHOICE);
  assert.equal(controller.isBackStepEnabled(), false);
  assert.equal(controller.isNextStepEnabled(), false);
  assert.equal(controller.isLastStep(), false);
  assert.equal(controller.getReferenceBackgroundImage(), null); // BIWC:91-102: no selected level
  assert.equal(controller.getImage(), null);
  assert.equal(controller.getScaleDistance(), null);
});

test('BackgroundImageWizardController(...) takes the reference image from the closest lower level, else from an upper one (BIWC:91-102)', () => {
  const home = new Home();
  const levels = ['a', 'b', 'c', 'd'].map((name, i) => new Level(name, i * 250, 12, 250));
  for (const level of levels) {
    home.addLevel(level);
  }
  const lower = image('lower');
  const farLower = image('far');
  const upper = image('upper');
  levels[0].setBackgroundImage(farLower);
  levels[1].setBackgroundImage(lower);
  levels[3].setBackgroundImage(upper);
  home.setSelectedLevel(levels[2]);
  // BIWC:95-97: from the level below, downwards, the first image found
  assert.equal(newController(home).controller.getReferenceBackgroundImage(), lower);
  // BIWC:99-101: no image below, the first one above
  levels[0].setBackgroundImage(null);
  levels[1].setBackgroundImage(null);
  assert.equal(newController(home).controller.getReferenceBackgroundImage(), upper);
  levels[3].setBackgroundImage(null);
  assert.equal(newController(home).controller.getReferenceBackgroundImage(), null);
});

test('BackgroundImageWizardController.BackgroundImageWizardStepState(controller) enters its step, shows the steps view and the wizard icon (BIWC:373-393)', () => {
  const { controller, stepsView } = newController();
  class ScaleState extends BackgroundImageWizardController.BackgroundImageWizardStepState {
    getStep() {
      return Step.ORIGIN;
    }
  }
  const state = new ScaleState(controller);
  state.enter(); // BIWC:379-381: setStep(getStep())
  assert.equal(controller.getStep(), Step.ORIGIN);
  assert.equal(state.getView(), stepsView); // BIWC:384-386: getStepsView()
  assert.equal(state.getIcon(), 'resources/backgroundImageWizard.png'); // BIWC:374, 389-391
});

test('BackgroundImageWizardController.ImageChoiceStepState(controller) enables the next step once an image is chosen (BIWC:398-425)', () => {
  const { controller } = newController();
  const state = new BackgroundImageWizardController.ImageChoiceStepState(controller);
  assert.equal(state.getStep(), Step.CHOICE); // BIWC:415-417
  // BIWC:399-405: the IMAGE listener of its constructor
  controller.setImage(new URLContent('test://plan.png'));
  assert.equal(state.isNextStepEnabled(), true);
  controller.setImage(null);
  assert.equal(state.isNextStepEnabled(), false);
  state.enter(); // BIWC:408-413
  assert.equal(state.isFirstStep(), true);
  state.goToNextStep(); // BIWC:420-422: the scale step
  assert.equal(controller.getStep(), Step.SCALE);
});

test('BackgroundImageWizardController.ImageScaleStepState(controller) enables the next step once a scale is known (BIWC:429-460)', () => {
  const { controller } = newController();
  const state = new BackgroundImageWizardController.ImageScaleStepState(controller);
  assert.equal(state.getStep(), Step.SCALE); // BIWC:445-447
  // BIWC:430-436: the SCALE_DISTANCE listener of its constructor
  controller.setScaleDistance(250);
  assert.equal(state.isNextStepEnabled(), true);
  controller.setScaleDistance(null);
  assert.equal(state.isNextStepEnabled(), false);
  state.goToNextStep(); // BIWC:455-457: the origin step
  assert.equal(controller.getStep(), Step.ORIGIN);
  state.goBackToPreviousStep(); // BIWC:450-452: the choice step
  assert.equal(controller.getStep(), Step.CHOICE);
});

test('BackgroundImageWizardController.setScaleDistance(Float), setScaleDistancePoints(float, float, float, float) and setOrigin(float, float) take the float of the numbers they are given (BIWC:291-353; defect 303)', () => {
  const { controller, home } = newController();
  const events = recorder();
  for (const name of ['SCALE_DISTANCE', 'SCALE_DISTANCE_POINTS', 'X_ORIGIN', 'Y_ORIGIN']) {
    controller.addPropertyChangeListener(name, events);
  }
  // Printed by OpenJDK 21 on bb90e71 (tests/unit/fixtures/wizard/java-output.txt, "@ BIWC drive CENTIMETER"): Java holds and fires the
  // floats 123.4, 1.1, 2.2, 3.3, 4.4, 0.1 and -2.54, read back here with Math.fround
  controller.setScaleDistance(123.4);
  controller.setScaleDistancePoints(1.1, 2.2, 3.3, 4.4);
  controller.setOrigin(0.1, -2.54);
  const f = Math.fround;
  assert.equal(controller.getScaleDistance(), f(123.4));
  assert.deepEqual(plain(controller.getScaleDistancePoints()), [[f(1.1), f(2.2)], [f(3.3), f(4.4)]]);
  assert.deepEqual([controller.getXOrigin(), controller.getYOrigin()], [f(0.1), f(-2.54)]);
  assert.deepEqual(plain(events.events), [['SCALE_DISTANCE', null, f(123.4)],
    ['SCALE_DISTANCE_POINTS', [[0, 0], [0, 0]], [[f(1.1), f(2.2)], [f(3.3), f(4.4)]]],
    ['X_ORIGIN', 0, f(0.1)], ['Y_ORIGIN', 0, f(-2.54)]]);
  // an equal float fires nothing (BIWC:312-315, 341, 347: the float of 0.1 is the held one)
  controller.setScaleDistancePoints(1.1, 2.2, 3.3, 4.4);
  controller.setOrigin(0.1, -2.54);
  assert.equal(events.events.length, 4);
  // the image is made of those floats (BIWC:114-118)
  controller.setImage(new URLContent('test://plan.png'));
  controller.finish();
  const made = home.getBackgroundImage();
  assert.deepEqual([made.getScaleDistance(), made.getScaleDistanceXStart(), made.getScaleDistanceYEnd(), made.getXOrigin(), made.getYOrigin()],
    [f(123.4), f(1.1), f(4.4), f(0.1), f(-2.54)]);
});

test('BackgroundImageWizardController.setScaleDistance(Float) compares its Float objects by reference, so 0 and -0 replace each other and fire (BIWC:291-298; defect 304)', () => {
  const { controller } = newController();
  const events = recorder();
  controller.addPropertyChangeListener('SCALE_DISTANCE', events);
  // Printed by OpenJDK 21 on bb90e71 ("@ BIWC floats"): `scaleDistance != this.scaleDistance` compares two Float objects, and
  // java.beans fires for Float 0.0 and -0.0, which Float.equals tells apart; it fires nothing for a second NaN (Float.equals)
  controller.setScaleDistance(0);
  controller.setScaleDistance(-0);
  assert.ok(Object.is(controller.getScaleDistance(), -0));
  controller.setScaleDistance(0);
  controller.setScaleDistance(NaN);
  controller.setScaleDistance(NaN);
  assert.equal(events.events.length, 4);
  assert.deepEqual(events.events.map(([name, from, to]) => [name, Object.is(from, -0) ? '-0' : from, Object.is(to, -0) ? '-0' : to]),
    [['SCALE_DISTANCE', null, 0], ['SCALE_DISTANCE', 0, '-0'], ['SCALE_DISTANCE', '-0', 0], ['SCALE_DISTANCE', 0, NaN]]);
});

test('BackgroundImageWizardController.finish() without a scale distance throws Java\'s NullPointerException, changes nothing and posts no edit (BIWC:115-116; defect 305)', () => {
  const home = new Home();
  const support = undoRecorder(page);
  const controller = new BackgroundImageWizardController(home, preferences, recordingViewFactory(), null, support);
  controller.setImage(new URLContent('test://plan.png'));
  // Printed by OpenJDK 21 on bb90e71 ("@ BIWC levels", "modify finish"): the null Float is unboxed for the BackgroundImage constructor
  assert.throws(() => controller.finish(), (ex) => ex instanceof pageTypeError && ex.message === 'Cannot invoke "java.lang.Float.floatValue()" '
    + 'because the return value of "com.eteks.sweethome3d.viewcontroller.BackgroundImageWizardController.getScaleDistance()" is null');
  assert.equal(home.getBackgroundImage(), null);
  assert.equal(support.edits.length, 0);
});

// The scenarios of the Java program of tests/unit/fixtures/wizard/java-output.txt ("@ BIWC ..." sections), played on the core: the
// same calls, the same trace (tests/unit/support/wizard-trace.mjs), compared line by line with what OpenJDK 21 printed on bb90e71.
const BI_KINDS = {
  BACK_STEP_ENABLED: 'value', NEXT_STEP_ENABLED: 'value', LAST_STEP: 'value', STEP_VIEW: 'value', STEP_ICON: 'value', TITLE: 'value',
  RESIZABLE: 'value', STEP: Step, IMAGE: 'value', SCALE_DISTANCE: 'float', SCALE_DISTANCE_POINTS: 'floats', X_ORIGIN: 'float',
  Y_ORIGIN: 'float',
};

function biState(t, c) {
  return `S step=${Step[c.getStep()]} ${t.buttons(c)} image=${t.value(c.getImage())} scale=${t.float(c.getScaleDistance())}`
    + ` points=${t.floats(c.getScaleDistancePoints())} origin=${t.float(c.getXOrigin())},${t.float(c.getYOrigin())}`
    + ` ref=${t.value(c.getReferenceBackgroundImage())}`;
}

function biHome(t, home) {
  return [`H home=${t.value(home.getBackgroundImage())} selected=${t.value(home.getSelectedLevel())}`,
    ...home.getLevels().map((level) => `${t.value(level)}=${t.value(level.getBackgroundImage())}`)].join(' ');
}

function newWizard(t, home, support, unitPreferences = preferences) {
  const c = new BackgroundImageWizardController(home, unitPreferences, t.factory(), null, support);
  t.listenAll(c, BI_KINDS);
  return c;
}

for (const unit of ['CENTIMETER', 'INCH', 'MILLIMETER']) {
  test(`BackgroundImageWizardController driven back and forth under ${unit} keeps Java's steps, buttons, floats and edits, and its undoable edits restore the home (BIWC:71-482, WC:245-260; printed by OpenJDK 21)`, () => {
    const t = tracer(page);
    const a = t.label(new URLContent('file:/a.png'), 'a.png');
    const b = t.label(new URLContent('file:/b.png'), 'b.png');
    const unitPreferences = testPreferences(page);
    unitPreferences.setUnit(page.LengthUnit[unit]);
    const home = new Home();
    const support = t.undoSupport();
    const c = newWizard(t, home, support, unitPreferences);
    t.line(biState(t, c));
    t.act('setImage a', () => c.setImage(a)); t.line(biState(t, c));
    t.act('setImage a again', () => c.setImage(a)); t.line(biState(t, c));
    t.act('goToNextStep', () => c.goToNextStep()); t.line(biState(t, c));
    t.act('setScaleDistance 123.4', () => c.setScaleDistance(123.4)); t.line(biState(t, c));
    t.act('setScaleDistancePoints 1.1 2.2 3.3 4.4', () => c.setScaleDistancePoints(1.1, 2.2, 3.3, 4.4)); t.line(biState(t, c));
    t.act('goToNextStep', () => c.goToNextStep()); t.line(biState(t, c));
    t.act('setOrigin 0.1 -2.54', () => c.setOrigin(0.1, -2.54)); t.line(biState(t, c));
    t.act('goBackToPreviousStep', () => c.goBackToPreviousStep()); t.line(biState(t, c));
    t.act('setScaleDistance null', () => c.setScaleDistance(null)); t.line(biState(t, c));
    t.act('goBackToPreviousStep', () => c.goBackToPreviousStep()); t.line(biState(t, c));
    t.act('setImage null', () => c.setImage(null)); t.line(biState(t, c));
    t.act('setImage b', () => c.setImage(b)); t.line(biState(t, c));
    t.act('goToNextStep', () => c.goToNextStep()); t.line(biState(t, c));
    t.act('setScaleDistance 2.54', () => c.setScaleDistance(2.54)); t.line(biState(t, c));
    t.act('goToNextStep', () => c.goToNextStep()); t.line(biState(t, c));
    t.act('finish', () => c.finish()); t.line(biState(t, c)); t.line(biHome(t, home));
    const edits = support.edits;
    t.act('undo', () => edits[0].undo()); t.line(biHome(t, home));
    t.act('redo', () => edits[0].redo()); t.line(biHome(t, home));
    const c2 = new BackgroundImageWizardController(home, unitPreferences, t.factory(), null, support);
    t.listenAll(c2, BI_KINDS);
    t.line(biState(t, c2));
    t.act('setImage a', () => c2.setImage(a));
    t.act('setScaleDistance 1000', () => c2.setScaleDistance(1000));
    t.act('finish', () => c2.finish()); t.line(biHome(t, home));
    t.act('undo', () => edits[1].undo()); t.line(biHome(t, home));
    t.act('undo first', () => edits[0].undo()); t.line(biHome(t, home));
    t.act('redo first', () => edits[0].redo()); t.line(biHome(t, home));
    t.act('redo', () => edits[1].redo()); t.line(biHome(t, home));
    assert.deepEqual(t.lines, javaSection(`BIWC drive ${unit}`));
  });
}

test('BackgroundImageWizardController on a level takes the reference image of another level, and its edit reselects the level it changed (BIWC:91-102, 109-176; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const a = t.label(new URLContent('file:/a.png'), 'a.png');
  const b = t.label(new URLContent('file:/b.png'), 'b.png');
  const home = new Home();
  const [l0, l1, l2] = ['l0', 'l1', 'l2'].map((name, i) => t.label(new Level(name, i * 250, 12, 250), name));
  home.addLevel(l0); home.addLevel(l1); home.addLevel(l2);
  l2.setBackgroundImage(new BackgroundImage(a, 50.5, 1, 2, 3, 4, 5, 6));
  home.setSelectedLevel(l1);
  const support = t.undoSupport();
  const c = newWizard(t, home, support);
  const edits = support.edits;
  t.line(biState(t, c));
  t.act('setImage b', () => c.setImage(b));
  t.act('setScaleDistance 10', () => c.setScaleDistance(10));
  t.act('finish', () => c.finish()); t.line(biHome(t, home));
  t.act('select l0', () => home.setSelectedLevel(l0)); t.line(biHome(t, home));
  t.act('undo', () => edits[0].undo()); t.line(biHome(t, home));
  t.act('select l2', () => home.setSelectedLevel(l2));
  t.act('redo', () => edits[0].redo()); t.line(biHome(t, home));
  const modify = new BackgroundImageWizardController(home, preferences, t.factory(), null, t.undoSupport());
  t.line(biState(t, modify));
  // BIWC:115-116: the Float scale distance is unboxed for the BackgroundImage constructor
  t.act('modify finish', () => modify.finish()); t.line(biHome(t, home));
  assert.deepEqual(t.lines, javaSection('BIWC levels'));
});

test('BackgroundImageWizardController holds its scale distance, points and origin as Java\'s floats, -0, NaN and infinities included (BIWC:291-353; printed by OpenJDK 21)', () => {
  const t = tracer(page);
  const f = newWizard(t, new Home(), t.undoSupport());
  t.act('setScaleDistance 0', () => f.setScaleDistance(0));
  t.act('setScaleDistance -0', () => f.setScaleDistance(-0));
  t.act('setScaleDistance 0 again', () => f.setScaleDistance(0));
  t.act('setScaleDistance NaN', () => f.setScaleDistance(NaN));
  t.act('setScaleDistance NaN again', () => f.setScaleDistance(NaN));
  t.act('setScaleDistance 1e-40', () => f.setScaleDistance(1e-40));
  t.act('setOrigin -0 NaN', () => f.setOrigin(-0, NaN));
  t.act('setOrigin -0 NaN again', () => f.setOrigin(-0, NaN));
  t.act('setOrigin Infinity 0.3', () => f.setOrigin(Infinity, 0.3));
  t.act('setScaleDistancePoints 0 0 0 0', () => f.setScaleDistancePoints(0, 0, 0, 0));
  t.act('setScaleDistancePoints -0 0 0 0', () => f.setScaleDistancePoints(-0, 0, 0, 0));
  t.act('setScaleDistancePoints NaN 0 0 0', () => f.setScaleDistancePoints(NaN, 0, 0, 0));
  t.act('setScaleDistancePoints NaN 0 0 0 again', () => f.setScaleDistancePoints(NaN, 0, 0, 0));
  t.line(biState(t, f));
  assert.deepEqual(t.lines, javaSection('BIWC floats'));
});

test('BackgroundImageWizardController.getContentManager() answers its content manager, and getStepState() the current step state, one of its three (BIWC:181-212)', () => {
  const manager = contentManager();
  const controller = new BackgroundImageWizardController(new Home(), preferences, recordingViewFactory(), manager, undoRecorder(page));
  assert.equal(controller.getContentManager(), manager); // BIWC:181-183
  // BIWC:188-212: the current state is the choice step, then the scale step and the origin step it goes to
  assert.equal(controller.getStepState(), controller.getImageChoiceStepState());
  controller.goToNextStep();
  assert.equal(controller.getStepState(), controller.getImageScaleStepState());
  controller.goToNextStep();
  assert.equal(controller.getStepState(), controller.getImageOriginStepState());
  assert.deepEqual(new Set([controller.getImageChoiceStepState(), controller.getImageScaleStepState(), controller.getImageOriginStepState()]).size, 3);
});
