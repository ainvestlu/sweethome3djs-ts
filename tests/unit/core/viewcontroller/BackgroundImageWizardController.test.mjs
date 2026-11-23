// Unit tests of the core's BackgroundImageWizardController (sh3djs/src/core/viewcontroller/BackgroundImageWizardController.ts).
// Expected values: BackgroundImageWizardController.java and WizardController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/<file>`), cited BIWC:<line> and WC:<line>.
// The view factory is a recording double (tests/unit/support/controller-doubles.mjs): the steps view it makes is a view double.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';
import { recordingViewFactory, testPreferences, undoRecorder } from '../../support/controller-doubles.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { BackgroundImageWizardController, Home, Level, BackgroundImage, URLContent } = page;
const preferences = testPreferences(page);
const { Step } = BackgroundImageWizardController;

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
