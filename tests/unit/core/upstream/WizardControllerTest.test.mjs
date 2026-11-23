/*
 * WizardControllerTest.java 7 juin 07
 *
 * Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com>
 *
 * This program is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation; either version 2 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program; if not, write to the Free Software
 * Foundation, Inc., 59 Temple Place, Suite 330, Boston, MA  02111-1307  USA
 */

// Port of upstream's test/com/eteks/sweethome3d/junit/WizardControllerTest.java (Sweet Home 3D 7.5; the original is committed under
// tests/unit/upstream-junit/): testWizardController, with upstream's steps and expected values; the GPL notice above is the one of the
// Java file.
//
// What differs: upstream reads the buttons and the step view of a Swing WizardPane. Here the view is a small double that does what
// WizardPane does with its controller (WizardPane.java:92-203, 108-166): the back button is enabled as controller.isBackStepEnabled()
// follows (111-125), the next / finish button as isNextStepEnabled() (127-136) and its text is "finish" when isLastStep() and "next"
// otherwise (137-145, 171-183), a click on the back button calls goBackToPreviousStep() (147-151), a click on the next / finish button
// calls finish() on the last step and goToNextStep() otherwise (153-165), and the step view displayed is controller.getStepView()
// (92-97, 188-203). Upstream's two Swing views (a JLabel, a JPanel with a JCheckBox) are two view objects, the check box one calling
// the second step's setFinishEnabled when "clicked" (WizardControllerTest.java:232-238).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';
import { javaDefaultPreferences } from '../../support/test-preferences.mjs';

const page = loadCore({ application: ['CoreTools.js', 'LengthUnit.js', 'UserPreferences.js'] });
const { WizardController } = page;

// WizardPane.java:92-203, as far as the test looks
class WizardPaneDouble {
  constructor(controller) {
    this.controller = controller;
    this.backEnabled = controller.isBackStepEnabled();
    controller.addPropertyChangeListener('BACK_STEP_ENABLED', () => { this.backEnabled = controller.isBackStepEnabled(); });
    this.nextEnabled = controller.isNextStepEnabled();
    controller.addPropertyChangeListener('NEXT_STEP_ENABLED', () => { this.nextEnabled = controller.isNextStepEnabled(); });
    this.updateNextFinishText();
    controller.addPropertyChangeListener('LAST_STEP', () => this.updateNextFinishText());
    this.stepView = controller.getStepView();
    controller.addPropertyChangeListener('STEP_VIEW', () => { this.stepView = controller.getStepView(); });
  }

  updateNextFinishText() {
    this.nextText = this.controller.isLastStep() ? 'finishOptionButton.text' : 'nextOptionButton.text';
  }

  clickBack() {
    this.controller.goBackToPreviousStep();
  }

  clickNextFinish() {
    if (this.controller.isLastStep()) {
      this.controller.finish();
    } else {
      this.controller.goToNextStep();
    }
  }
}

// WizardControllerTest.java:151-242 (ControllerTest, FirstStepView 194, SecondStepView 229): the Swing views are classes whose instances the test tells apart
class FirstStepView {}
class SecondStepView {
  constructor(secondStep) {
    this.secondStep = secondStep;
    this.selected = false;
  }

  // the check box's action (WizardControllerTest.java:232-238)
  clickYesCheckBox() {
    this.selected = !this.selected;
    this.secondStep.setFinishEnabled(this.selected);
  }
}

// WizardControllerTest.java:51-141 (testWizardController; the controller class and its steps are ControllerTest of 151-242)
test('testWizardController', () => {
  // 1. Create a wizard controller test waiting for finish call
  const finished = [false];
  class ControllerTest extends WizardController {
    constructor(preferences, viewFactory) {
      super(preferences, viewFactory);
      // Choose step to display
      this.setStepState(new FirstStep(this));
    }

    finish() {
      finished[0] = true;
    }
  }
  // First step of wizard (WizardControllerTest.java:166-192)
  class FirstStep extends WizardController.WizardControllerStepState {
    constructor(controller) {
      super();
      this.controller = controller;
    }

    enter() {
      this.setNextStepEnabled(true);
    }

    getView() {
      return new FirstStepView();
    }

    isFirstStep() {
      return true;
    }

    goToNextStep() {
      this.controller.setStepState(new SecondStep(this.controller));
    }
  }
  // Second step of wizard (WizardControllerTest.java:201-227)
  class SecondStep extends WizardController.WizardControllerStepState {
    constructor(controller) {
      super();
      this.controller = controller;
    }

    getView() {
      return new SecondStepView(this);
    }

    isLastStep() {
      return true;
    }

    goBackToPreviousStep() {
      this.controller.setStepState(new FirstStep(this.controller));
    }

    setFinishEnabled(enabled) {
      // Activate next step when check box is selected
      this.setNextStepEnabled(enabled);
    }
  }

  class TestViewFactory {
    createWizardView(_preferences, wizardController) {
      return new WizardPaneDouble(wizardController);
    }
  }
  TestViewFactory.__interfaces = ['com.eteks.sweethome3d.viewcontroller.ViewFactory'];
  const viewFactory = new TestViewFactory();
  const controller = new ControllerTest(javaDefaultPreferences(page), viewFactory);
  const view = controller.getView();
  const nextFinishOptionButtonText = view.nextText;
  // Check view displays first step view
  assert.ok(view.stepView instanceof FirstStepView, "First step view class isn't correct");
  // Check back button is disabled and next button is enabled
  assert.equal(view.backEnabled, false, "Back button isn't disabled");
  assert.equal(view.nextEnabled, true, "Next button isn't enabled");

  // 2. Click on nextFinishButton
  view.clickNextFinish();
  // Check view displays second step view
  assert.ok(view.stepView instanceof SecondStepView, "Second step view class isn't correct");
  // Check back button is enabled and next button is disabled
  assert.equal(view.backEnabled, true, "Back button isn't enabled");
  assert.equal(view.nextEnabled, false, "Next button isn't disabled");
  // Check next button text changed
  assert.notEqual(view.nextText, nextFinishOptionButtonText, "Next button text didn't changed");

  // 3. Click on backButton
  view.clickBack();
  // Check view displays first step view
  assert.ok(view.stepView instanceof FirstStepView, "First step view class isn't correct");
  // Check back button is disabled and next button is enabled
  assert.equal(view.backEnabled, false, "Back button isn't disabled");
  assert.equal(view.nextEnabled, true, "Next button isn't enabled");
  // Check next button text changed back to its first value
  assert.equal(view.nextText, nextFinishOptionButtonText, "Next button text didn't changed");

  // 4. Click on nextFinishButton
  view.clickNextFinish();
  // Check view displays second step view
  assert.ok(view.stepView instanceof SecondStepView, "Second step view class isn't correct");
  // Check the check box in second step view isn't selected
  const yesCheckBox = view.stepView;
  assert.equal(yesCheckBox.selected, false, 'Check box is selected');
  // Select the check box in second step view
  yesCheckBox.clickYesCheckBox();
  // Check the check box is selected and next button is enabled
  assert.equal(yesCheckBox.selected, true, "Check box isn't selected");
  assert.equal(view.nextEnabled, true, "Next button isn't enabled");

  // 5. Click on nextFinishButton
  view.clickNextFinish();
  // Check finish was called
  assert.ok(finished[0], "Finish wasn't called");
});
