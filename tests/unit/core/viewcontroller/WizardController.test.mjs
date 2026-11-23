// Unit tests of the core's WizardController (sh3djs/src/core/viewcontroller/WizardController.ts), through a subclass as the Java class is
// abstract. Expected values: WizardController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/WizardController.java`), cited WC:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';
import { recorder, recordingViewFactory, testPreferences } from '../../support/controller-doubles.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { WizardController } = page;
const preferences = testPreferences(page);

class TestWizard extends WizardController {
  finish() {}
}

/** A step state whose view and icon are given (getView is abstract, getIcon answers null by default, WC:322-324). */
class TestStep extends WizardController.WizardControllerStepState {
  constructor(view, icon) {
    super();
    this.view = view;
    this.icon = icon;
    this.log = [];
  }
  getView() { return this.view; }
  getIcon() { return this.icon === undefined ? super.getIcon() : this.icon; }
  enter() { this.log.push('enter'); }
  exit() { this.log.push('exit'); }
}

test('WizardController(UserPreferences, ViewFactory) starts with nothing enabled, and makes its dialog view once (WC:62-85, 89-95)', () => {
  const factory = recordingViewFactory({ createWizardView: () => ({ displayView() {} }) });
  const controller = new TestWizard(preferences, factory);
  // WC:50-60: every field has its Java default
  assert.deepEqual([controller.isBackStepEnabled(), controller.isNextStepEnabled(), controller.isLastStep(), controller.isResizable()],
    [false, false, false, false]);
  assert.deepEqual([controller.getStepView(), controller.getStepIcon(), controller.getTitle()], [null, null, null]);
  assert.equal(factory.calls.length, 0); // the view is created lazily (WC:89-94)
  const view = controller.getView();
  assert.equal(controller.getView(), view);
  assert.deepEqual(factory.calls, [['createWizardView', preferences, controller]]); // WC:92
});

test('WizardController.addPropertyChangeListener(Property, PropertyChangeListener) and removePropertyChangeListener(Property, PropertyChangeListener) listen to one property (WC:107-116)', () => {
  const controller = new TestWizard(preferences, recordingViewFactory());
  const listener = recorder();
  controller.addPropertyChangeListener('TITLE', listener); // WC:107-109: property.name()
  controller.setTitle('First'); // WC:210-216
  controller.setResizable(true); // RESIZABLE: not listened
  controller.setTitle('Second');
  assert.deepEqual(listener.events, [['TITLE', null, 'First'], ['TITLE', 'First', 'Second']]);
  controller.removePropertyChangeListener('TITLE', listener); // WC:114-116
  controller.setTitle('Third');
  assert.equal(listener.events.length, 2);
  assert.equal(controller.getTitle(), 'Third');
});

test('WizardController.WizardControllerStepState() starts as a step with nothing set and fires its three properties (WC:288-366)', () => {
  const step = new TestStep(null);
  assert.deepEqual([step.isFirstStep(), step.isLastStep(), step.isNextStepEnabled()], [false, false, false]); // WC:291-293
  assert.equal(step.getIcon(), null); // WC:322-324
  const listener = recorder();
  step.addPropertyChangeListener(listener); // WC:303-305 (private in Java: the controller's own use)
  step.setFirstStep(true);
  step.setFirstStep(true); // unchanged: nothing fired (WC:337)
  step.setLastStep(true);
  step.setNextStepEnabled(true);
  step.setNextStepEnabled(false);
  assert.deepEqual(listener.events, [['FIRST_STEP', false, true], ['LAST_STEP', false, true], ['NEXT_STEP_ENABLED', false, true],
    ['NEXT_STEP_ENABLED', true, false]]);
  step.removePropertyChangeListener(listener); // WC:310-312
  step.setLastStep(false);
  assert.equal(listener.events.length, 4);
  step.enter = WizardController.WizardControllerStepState.prototype.enter; // WC:314-319: empty by default
  assert.equal(step.enter(), undefined);
  assert.equal(step.goToNextStep(), undefined); // WC:326-331
  assert.equal(step.goBackToPreviousStep(), undefined);
});

test('WizardController.setStepState(WizardControllerStepState) takes the step as it is, exits the previous one and follows the new one (WC:245-260)', () => {
  const controller = new TestWizard(preferences, recordingViewFactory());
  const events = recorder();
  for (const name of ['BACK_STEP_ENABLED', 'NEXT_STEP_ENABLED', 'LAST_STEP', 'STEP_VIEW', 'STEP_ICON']) {
    controller.addPropertyChangeListener(name, events);
  }
  const view1 = { name: 'view 1' };
  const view2 = { name: 'view 2' };
  const first = new TestStep(view1, 'icon1.png');
  first.setFirstStep(true);
  controller.setStepState(first);
  // WC:252-257: not a first step -> back disabled (unchanged here); next, view, icon, last step
  assert.equal(controller.getStepState(), first); // WC:262-264
  assert.equal(controller.getStepView(), view1);
  assert.equal(controller.getStepIcon(), 'icon1.png');
  assert.deepEqual(first.log, ['enter']); // WC:259
  assert.deepEqual(events.events.map((e) => e[0]), ['STEP_VIEW', 'STEP_ICON']);
  const second = new TestStep(view2, 'icon2.png');
  second.setNextStepEnabled(true);
  second.setLastStep(true);
  controller.setStepState(second);
  assert.deepEqual(first.log, ['enter', 'exit']); // WC:246-249
  assert.deepEqual([controller.isBackStepEnabled(), controller.isNextStepEnabled(), controller.isLastStep()], [true, true, true]);
  assert.equal(controller.getStepView(), view2);
  // WC:258: the controller follows the new step's three properties, and no longer the old one's
  second.setNextStepEnabled(false);
  second.setLastStep(false);
  second.setFirstStep(true);
  first.setNextStepEnabled(true);
  assert.deepEqual([controller.isBackStepEnabled(), controller.isNextStepEnabled(), controller.isLastStep()], [false, false, false]);
  // the step's actions are the controller's (WC:269-278)
  const actions = [];
  second.goToNextStep = () => actions.push('next');
  second.goBackToPreviousStep = () => actions.push('back');
  controller.goToNextStep();
  controller.goBackToPreviousStep();
  assert.deepEqual(actions, ['next', 'back']);
});

test('WizardController.displayView(View) displays the dialog view over the parent view (WC:100-102)', () => {
  const shown = [];
  const controller = new TestWizard(preferences, recordingViewFactory({ createWizardView: () => ({ displayView: (parent) => shown.push(parent) }) }));
  const parent = { name: 'parent' };
  controller.displayView(parent);
  assert.deepEqual(shown, [parent]);
});
