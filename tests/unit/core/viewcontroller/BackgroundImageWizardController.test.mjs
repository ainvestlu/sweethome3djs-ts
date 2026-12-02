// Unit tests of the core's BackgroundImageWizardController (sh3djs/src/core/viewcontroller/BackgroundImageWizardController.ts).
// Expected values: BackgroundImageWizardController.java and WizardController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/<file>`), cited BIWC:<line> and WC:<line>.
// The view factory is a recording double (tests/unit/support/controller-doubles.mjs): the steps view it makes is a view double.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore, plain } from '../../support/core.mjs';
import { recorder, recordingViewFactory, testPreferences, undoRecorder } from '../../support/controller-doubles.mjs';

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
