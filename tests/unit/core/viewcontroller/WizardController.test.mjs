// Unit tests of the core's WizardController (sh3djs/src/core/viewcontroller/WizardController.ts), through a subclass as the Java class is
// abstract. Expected values: WizardController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/WizardController.java`), cited WC:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore } from '../../support/core.mjs';
import { javaActLines, tracer } from '../../support/wizard-trace.mjs';
import { recorder, recordingViewFactory, testPreferences } from '../../support/controller-doubles.mjs';

const page = loadCore();
const { WizardController } = page;
const preferences = testPreferences(page);
const PageTypeError = vm.runInContext('TypeError', page); // the page's TypeError (its own realm): Java's NullPointerException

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

test('WizardController fires each of its properties with Java\'s old and new values, and the step state\'s three properties move the controller\'s (WC:121-233, 67-81)', () => {
  const controller = new TestWizard(preferences, recordingViewFactory());
  const events = recorder();
  for (const name of ['BACK_STEP_ENABLED', 'NEXT_STEP_ENABLED', 'LAST_STEP', 'STEP_VIEW', 'STEP_ICON', 'TITLE', 'RESIZABLE']) {
    controller.addPropertyChangeListener(name, events);
  }
  const view = { name: 'view' };
  const step = new TestStep(view, null);
  // WC:252-256: a step that is not the first one enables back; its view is new; its null icon equals the held null (WC:193)
  controller.setStepState(step);
  assert.deepEqual(events.events, [['BACK_STEP_ENABLED', false, true], ['STEP_VIEW', null, view]]);
  events.events.length = 0;
  // WC:67-81: each step property moves the controller's own, which fires !value, value (WC:124-125, 142-143, 160)
  step.setFirstStep(true);
  step.setNextStepEnabled(true);
  step.setLastStep(true);
  step.setLastStep(true); // unchanged in the step: nothing fired (WC:349)
  assert.deepEqual(events.events, [['BACK_STEP_ENABLED', true, false], ['NEXT_STEP_ENABLED', false, true], ['LAST_STEP', false, true]]);
  events.events.length = 0;
  // WC:210-216, 228-233: the title fires its old and new strings, the resizable flag !value, value; an equal value fires nothing
  controller.setTitle('T');
  controller.setTitle('T');
  controller.setResizable(true);
  controller.setResizable(true);
  controller.setResizable(false);
  controller.setTitle(null);
  assert.deepEqual(events.events, [['TITLE', null, 'T'], ['RESIZABLE', false, true], ['RESIZABLE', true, false], ['TITLE', 'T', null]]);
  // WC:192-198: a new icon fires its old and new values
  events.events.length = 0;
  const iconStep = new TestStep(view, 'icon.png');
  controller.setStepState(iconStep);
  assert.deepEqual(events.events, [['BACK_STEP_ENABLED', false, true], ['NEXT_STEP_ENABLED', true, false], ['STEP_ICON', null, 'icon.png'],
    ['LAST_STEP', true, false]]);
  assert.deepEqual(step.log, ['enter', 'exit']);
});

test('WizardController.goToNextStep() and goBackToPreviousStep() with no step state throw Java\'s NullPointerException (WC:269-278; defect 312)', () => {
  const controller = new TestWizard(preferences, recordingViewFactory());
  // printed by OpenJDK 21 on the bb90e71 WizardController, a subclass that never calls setStepState
  assert.throws(() => controller.goToNextStep(), (e) => e instanceof PageTypeError && e.message
    === 'Cannot invoke "com.eteks.sweethome3d.viewcontroller.WizardController$WizardControllerStepState.goToNextStep()" because "this.stepState" is null');
  assert.throws(() => controller.goBackToPreviousStep(), (e) => e instanceof PageTypeError && e.message
    === 'Cannot invoke "com.eteks.sweethome3d.viewcontroller.WizardController$WizardControllerStepState.goBackToPreviousStep()" because "this.stepState" is null');
});

test('The wizard controllers (WizardController\'s methods) throw Java\'s NullPointerException for a null property in add and removePropertyChangeListener (WC:107-120; defect 324)', () => {
  // printed by OpenJDK 21 on bb90e71 (tests/unit/fixtures/choice/java-output.txt, '@ NPL controllers'): `property.name()` of a null enum, in the
  // overload of the wizard's own class. A Java call of WizardController's overload names WizardController$Property; the JS edition has one
  // method and names the instance's class (ruling V1-T6-R1b).
  const t = tracer(page);
  const { BackgroundImageWizardController, ImportedTextureWizardController, ImportedFurnitureWizardController, Home } = page;
  const wizards = {
    BackgroundImageWizardController: new BackgroundImageWizardController(new Home(), preferences, t.factory(), null, new page.UndoableEditSupport()),
    ImportedTextureWizardController: new ImportedTextureWizardController(preferences, t.factory(), null),
    ImportedFurnitureWizardController: new ImportedFurnitureWizardController(preferences, t.factory(), null),
  };
  const listener = () => {};
  for (const [name, wizard] of Object.entries(wizards)) {
    t.act(`${name} add`, () => wizard.addPropertyChangeListener(null, listener));
    t.act(`${name} remove`, () => wizard.removePropertyChangeListener(null, listener));
  }
  assert.deepEqual(t.lines.filter((line) => !line.startsWith('F ')),
    javaActLines('NPL controllers', 'choice', (name) => /^(BackgroundImage|ImportedTexture|ImportedFurniture)WizardController (add|remove)$/.test(name)));
});

// afterViewClosed and viewClosed have no Java counterpart: Java's displayView blocks until the wizard is closed, so the code after it runs
// then. The browser's returns at once; the wizard's dialog calls viewClosed when it closes (spec 2026-12-22-import-wizard-design.md, section 5).
test('WizardController.afterViewClosed(task) queues a task that viewClosed() runs once, in order, and forgets (spec section 5)', () => {
  const controller = new TestWizard(preferences, recordingViewFactory());
  const log = [];
  controller.viewClosed(); // nothing queued: nothing runs, no error
  controller.afterViewClosed(() => log.push('first'));
  controller.afterViewClosed(() => log.push('second'));
  assert.deepEqual(log, []); // queued only
  controller.viewClosed();
  assert.deepEqual(log, ['first', 'second']);
  controller.viewClosed(); // forgotten: a second close runs none
  assert.deepEqual(log, ['first', 'second']);
  controller.afterViewClosed(() => log.push('third')); // a later task is kept for the next close
  controller.viewClosed();
  assert.deepEqual(log, ['first', 'second', 'third']);
});

test('WizardController.viewClosed() runs every task even when one throws, then throws the first error; the queue is forgotten (spec section 5)', () => {
  const controller = new TestWizard(preferences, recordingViewFactory());
  const log = [];
  const first = new Error('first');
  controller.afterViewClosed(() => log.push('a'));
  controller.afterViewClosed(() => { log.push('b'); throw first; });
  controller.afterViewClosed(() => log.push('c'));
  controller.afterViewClosed(() => { log.push('d'); throw new Error('second'); });
  controller.afterViewClosed(() => log.push('e'));
  // The catalogue's selection task comes before the steps view's disposal: an error in the first must not keep the second from running
  assert.throws(() => controller.viewClosed(), (error) => error === first);
  assert.deepEqual(log, ['a', 'b', 'c', 'd', 'e']);
  controller.viewClosed(); // forgotten, the throwing ones too
  assert.deepEqual(log, ['a', 'b', 'c', 'd', 'e']);
  // A task that throws something that is not an Error (undefined included) is rethrown as it is
  controller.afterViewClosed(() => { throw undefined; });
  controller.afterViewClosed(() => log.push('f'));
  assert.throws(() => controller.viewClosed(), (error) => error === undefined);
  assert.deepEqual(log, ['a', 'b', 'c', 'd', 'e', 'f']);
});

test('WizardController.viewClosed() runs a task queued by a task of the same close at the next close, not in this one (spec section 5)', () => {
  const controller = new TestWizard(preferences, recordingViewFactory());
  const log = [];
  controller.afterViewClosed(() => {
    log.push('outer');
    controller.afterViewClosed(() => log.push('inner'));
  });
  controller.viewClosed();
  assert.deepEqual(log, ['outer']);
  controller.viewClosed();
  assert.deepEqual(log, ['outer', 'inner']);
});
