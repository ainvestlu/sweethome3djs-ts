// Unit tests of the core's HomeController3D (sh3djs/src/core/viewcontroller/HomeController3D.ts).
// Expected values: HomeController3D.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/HomeController3D.java`), cited HC3:<line>.
// Doubles (tests/unit/support/controller-doubles.mjs): the preferences are a UserPreferences subclass, the view factory records its
// calls, the 3D view is a double implementing the View3D interface the controller tests for, and the plan controller is the real one
// over a plan view double.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadCore, pageArray, plain } from '../../support/core.mjs';
import { recorder, recordingViewFactory, testPreferences, undoRecorder } from '../../support/controller-doubles.mjs';
import { playScenario, readScenarios } from '../../support/home3d-scenarios.mjs';
import { javaSection, withoutRuntimeNpeMessages, withUndoExceptions } from '../../support/wizard-trace.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { HomeController3D, Home, PlanController, Level, HomePieceOfFurniture, CatalogPieceOfFurniture, PropertyChangeEvent, View } = page;
const preferences = testPreferences(page);

const planView = {
  getScale: () => 1, setCursor() {}, setResizeIndicatorVisible() {}, makeSelectionVisible() {}, deleteFeedback() {},
  isFurnitureSizeInPlanSupported: () => true,
};

/** A 3D view that answers the piece the test says is under the mouse, and a point a fixed distance away. */
class View3DDouble {
  constructor(pieceUnderMouse) {
    this.pieceUnderMouse = pieceUnderMouse;
  }
  getClosestSelectableItemAt() {
    return this.pieceUnderMouse;
  }
  convertPixelLocationToVirtualWorld() {
    return [10, 10, 10];
  }
  displayView() {}
}
View3DDouble.__interfaces = ['com.eteks.sweethome3d.viewcontroller.View3D'];

const piece = () => new HomePieceOfFurniture(new CatalogPieceOfFurniture('Chair', null, null, 40, 40, 90, 0, true, null, null, null, 0, null, null, 0, 0, 1, false));

function newController(home = new Home(), factory = recordingViewFactory()) {
  return { controller: new HomeController3D(home, preferences, factory, null, undoRecorder(page)), home, factory };
}

test('HomeController3D(Home, UserPreferences, ViewFactory, ContentManager, UndoableEditSupport) starts in the state of the home camera and follows camera changes (HC3:75-93, 115-120)', () => {
  const home = new Home();
  const top = home.getTopCamera();
  const observer = home.getObserverCamera();
  const { controller } = newController(home);
  assert.equal(home.getCamera(), top); // the home starts with its top camera
  // HC3:86-91 the top camera state; its camera is moved by moveCamera
  const topBefore = [top.getX(), top.getY(), top.getZ(), top.getYaw()];
  const observerBefore = [observer.getX(), observer.getY(), observer.getZ(), observer.getYaw()];
  const values = (camera) => [camera.getX(), camera.getY(), camera.getZ(), camera.getYaw()];
  controller.rotateCameraYaw(0.25);
  assert.notDeepEqual(values(top), topBefore); // the top camera state moves the top camera
  assert.deepEqual(values(observer), observerBefore);
  // HC3:115-120: the CAMERA listener switches the state when the home camera changes
  const topAfter = values(top);
  home.setCamera(observer);
  controller.rotateCameraYaw(0.25);
  assert.deepEqual(values(top), topAfter);
  assert.notDeepEqual(values(observer), observerBefore);
  // a home that starts with the observer camera starts in the observer state (HC3:89-91)
  const homeObserver = new Home();
  homeObserver.setCamera(homeObserver.getObserverCamera());
  const second = newController(homeObserver).controller;
  const before = values(homeObserver.getObserverCamera());
  second.rotateCameraYaw(0.25);
  assert.notDeepEqual(values(homeObserver.getObserverCamera()), before);
});

test('HomeController3D(Home, UserPreferences, ViewFactory, ContentManager, UndoableEditSupport) creates its 3D view once, lazily (HC3:183-189)', () => {
  const { controller, home, factory } = newController();
  assert.deepEqual(factory.calls, []);
  const view = controller.getView();
  assert.equal(controller.getView(), view);
  assert.deepEqual(factory.calls, [['createView3D', home, preferences, controller]]);
});

test('HomeController3D(Home, PlanController, UserPreferences, ViewFactory, ContentManager, UndoableEditSupport) edits furniture from the 3D view through the plan controller (HC3:100-109, 389-391, 567-)', () => {
  const home = new Home();
  const chair = piece();
  home.addPieceOfFurniture(chair);
  home.setSelectedItems(pageArray(page, [chair]));
  const planController = new PlanController(home, preferences,
    recordingViewFactory({ createPlanView: () => planView }), null, new page.javax.swing.undo.UndoableEditSupport());
  const view = new View3DDouble(chair);
  const factory = recordingViewFactory({ createView3D: () => view });
  preferences.setEditingIn3DViewEnabled(true);
  try {
    // with the plan controller (HC3:108: this.planController = planController), a press on a selected piece starts moving it
    const withPlan = new HomeController3D(home, planController, preferences, factory, null, undoRecorder(page));
    assert.equal(withPlan.isEditingState(), false);
    withPlan.pressMouse(5, 5, 1, false, false, false, false, View.PointerType.MOUSE);
    assert.equal(withPlan.isEditingState(), true); // HC3:532-534 isEditingState: movedItems != null
    // without it (the 5-argument constructor), the same press edits nothing
    const without = new HomeController3D(home, preferences, factory, null, undoRecorder(page));
    without.pressMouse(5, 5, 1, false, false, false, false, View.PointerType.MOUSE);
    assert.equal(without.isEditingState(), false);
  } finally {
    preferences.setEditingIn3DViewEnabled(false);
  }
});

test('HomeController3D.CameraControllerState() ignores every camera and mouse command and is not an editing state (HC3:445-508)', () => {
  const state = new HomeController3D.CameraControllerState();
  for (const [name, args] of [['enter', []], ['exit', []], ['moveCamera', [1]], ['moveCameraSideways', [1]], ['elevateCamera', [1]],
    ['rotateCameraYaw', [1]], ['rotateCameraPitch', [1]], ['modifyFieldOfView', [1]], ['goToCamera', [null]],
    ['pressMouse', [1, 2, 1, false, false, false, false, null]], ['releaseMouse', [1, 2]], ['moveMouse', [1, 2]], ['escape', []],
    ['toggleMagnetism', [true]], ['setAlignmentActivated', [true]], ['setDuplicationActivated', [true]], ['setEditionActivated', [true]]]) {
    assert.equal(state[name](...args), undefined, name);
  }
  assert.equal(state.isEditingState(), false);
});

test('HomeController3D.EditingCameraState() edits furniture only while its moved items are set (HC3:510-580)', () => {
  const home = new Home();
  const chair = piece();
  home.addPieceOfFurniture(chair);
  home.setSelectedItems(pageArray(page, [chair]));
  const planController = new PlanController(home, preferences,
    recordingViewFactory({ createPlanView: () => planView }), null, new page.javax.swing.undo.UndoableEditSupport());
  preferences.setEditingIn3DViewEnabled(true);
  try {
    const controller = new HomeController3D(home, planController, preferences,
      recordingViewFactory({ createView3D: () => new View3DDouble(chair) }), null, undoRecorder(page));
    const state = new HomeController3D.EditingCameraState(controller);
    assert.equal(state.isEditingState(), false); // HC3:532-534, movedItems == null
    // the camera commands of this state only record that the camera moved (HC3:536-566)
    state.moveCamera(1);
    assert.equal(state.isEditingState(), false);
    state.pressMouse(5, 5, 1, false, false, false, false, View.PointerType.MOUSE);
    assert.equal(state.isEditingState(), true); // HC3:567-: the selected piece under the mouse is movable
  } finally {
    preferences.setEditingIn3DViewEnabled(false);
  }
});

test('HomeController3D.TopCameraState(UserPreferences) follows the preference of an aerial view centered on the selection (HC3:924-926, 990-993)', () => {
  const home = new Home();
  const { controller } = newController(home);
  const state = new HomeController3D.TopCameraState(controller, preferences);
  state.enter(); // HC3:949-: the state listens to the preferences with the listener its constructor made
  const initial = preferences.isAerialViewCenteredOnSelectionEnabled();
  try {
    preferences.setAerialViewCenteredOnSelectionEnabled(!initial);
    assert.equal(state.aerialViewCenteredOnSelectionEnabled, !initial); // HC3:991-992
  } finally {
    state.exit();
    preferences.setAerialViewCenteredOnSelectionEnabled(initial);
  }
});

test('HomeController3D.UserPreferencesChangeListener(TopCameraState) copies the preference to the top camera state (HC3:1361-1378)', () => {
  const { controller } = newController();
  const state = new HomeController3D.TopCameraState(controller, preferences);
  state.enter(); // the camera of the home is taken on entering (HC3:950)
  const listener = new HomeController3D.UserPreferencesChangeListener(state);
  const initial = preferences.isAerialViewCenteredOnSelectionEnabled();
  try {
    preferences.setAerialViewCenteredOnSelectionEnabled(!initial); // the preference changes, the listener was not added to it
    listener.propertyChange(new PropertyChangeEvent(preferences, 'AERIAL_VIEW_CENTERED_ON_SELECTION_ENABLED', initial, !initial));
    assert.equal(state.aerialViewCenteredOnSelectionEnabled, !initial); // HC3:1375
  } finally {
    state.exit();
    preferences.setAerialViewCenteredOnSelectionEnabled(initial);
  }
});

test('HomeController3D.getTopCameraState() and getObserverCameraState() return the two states the controller switches between (HC3:431-440)', () => {
  const { controller } = newController();
  const top = controller.getTopCameraState();
  const observer = controller.getObserverCameraState();
  assert.ok(top instanceof HomeController3D.TopCameraState); // HC3:86
  assert.ok(observer instanceof HomeController3D.ObserverCameraState); // HC3:87
  assert.notEqual(top, observer);
  assert.equal(controller.getTopCameraState(), top); // the same states every time
  assert.equal(controller.getObserverCameraState(), observer);
});

// The scenarios of tests/unit/fixtures/home-controller-3d/scenarios.txt, played on the core and compared line by line with what the bb90e71
// HomeController3D prints under OpenJDK 21 (java-output.txt; tests/unit/support/home3d-scenarios.mjs describes the commands).
/** The preferences of a scenario: the real UserPreferences, with the stored cameras maximum a field (Java's Prefs does the same). */
function scenarioPreferences() {
  page.Locale.setDefault('en');
  class ScenarioPreferences extends page.UserPreferences {
    constructor() {
      super();
      this.max = 50;
    }
    getLocalizedString(_resourceClass, resourceKey, ...args) {
      return args.length === 0 ? resourceKey : `${resourceKey}:${args.join(',')}`;
    }
    getStoredCamerasMaxCount() {
      return this.max;
    }
  }
  return new ScenarioPreferences();
}
// A camera made without a time is at midday UTC of the day it is made (Camera.java's default, pinned by Camera.test.mjs), and the fixture holds the day of printing
// (2026-12-03, 1796299200000): that timestamp and today's are compared as "midday", and no other number (a 13-digit decimal fraction is not one)
const todayMidday = String(new Date().setUTCHours(12, 0, 0, 0));
const dayless = (lines) => lines.map((line) => line.split('1796299200000').join('midday').split(todayMidday).join('midday'));
const scenarios = readScenarios(fs.readFileSync(new URL('../../fixtures/home-controller-3d/scenarios.txt', import.meta.url), 'utf8'));
for (const { name, commands } of scenarios) {
  test(`${name} (printed by OpenJDK 21)`, () => {
    // the core's IllegalArgumentException is a bridge without __classes: the tracer names it by its constructor
    const core = withUndoExceptions(playScenario(page, commands, scenarioPreferences))
      .map((line) => line.replace(/^X IllegalArgumentException: /, 'X java.lang.IllegalArgumentException: '));
    assert.deepEqual(...withoutRuntimeNpeMessages(dayless(core), dayless(javaSection(name, 'home-controller-3d'))));
  });
}
