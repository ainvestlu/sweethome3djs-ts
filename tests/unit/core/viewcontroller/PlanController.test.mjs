// Unit tests of the core's PlanController (sh3djs/src/core/viewcontroller/PlanController.ts) against the Java it was converted
// from. Expected values: PlanController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/PlanController.java`), cited PC:<line>.
//
// These tests settle two calls the signature audit could not decide from the types (docs/AUDIT.md, "Unverified calls"): the
// comparator of joinSelectedWalls calls computeIntersection with the coordinates of a captured wall (`this.walls[0]`, typed
// any), and RectangleSelectionState.releaseMouse calls selectItems with a boolean the audit cannot type. Each test drives the
// controller as the user does and checks the outcome only the intended shape gives.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray, plain } from '../../support/core.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
page.Locale.setDefault('en');
const { Home, Wall, PlanController } = page;

class TestPreferences extends page.UserPreferences {
  getLocalizedString(_resourceClass, resourceKey) {
    return resourceKey;
  }
}

// The plan view the controller asks its view factory for: the methods these scenarios call, doing nothing (a scale of 1, so a
// pixel margin is a centimetre)
const planView = {
  getScale: () => 1,
  setCursor: () => {},
  setResizeIndicatorVisible: () => {},
  makeSelectionVisible: () => {},
  deleteFeedback: () => {},
};
class TestViewFactory {
  createPlanView() {
    return planView;
  }
}
// The controller's overload test looks for the ViewFactory interface on the constructor, as JSweet marks implementations
TestViewFactory.__interfaces = ['com.eteks.sweethome3d.viewcontroller.ViewFactory'];

function planController(home) {
  return new PlanController(home, new TestPreferences(), new TestViewFactory(), null, new page.javax.swing.undo.UndoableEditSupport());
}

test('joinSelectedWalls with one free wall joins it to the wall whose intersection is closest (PC:1446-1492, the comparator)', () => {
  // PC:1449-1462: the first straight wall free at one end at least is walls[0]; B and C are joined at both ends, so walls[1]
  // stays null and PC:1463-1478 sorts the selected walls by the squared distance from walls[0]'s ends to their intersection
  // with walls[0]'s line (computeIntersection, PC:3120-3153: (100, 0) for A itself, parallel; (150, 0) for C; (300, 0) for B).
  // PC:1479-1481: walls[1] is the second of the sorted list, C. PC:1490-1492: not parallel, the join point is (150, 0);
  // doJoinWalls (PC:1601-1641) moves A's end there, joins nothing as C has no free end, and selects A alone.
  const home = new Home();
  const a = new Wall(0, 0, 100, 0, 10, 250);
  const b = new Wall(300, -100, 300, 100, 10, 250);
  const c = new Wall(150, -100, 150, 100, 10, 250);
  for (const wall of [a, b, c]) {
    home.addWall(wall);
  }
  b.setWallAtStart(c);
  b.setWallAtEnd(c);
  c.setWallAtStart(b);
  c.setWallAtEnd(b);
  const controller = planController(home);
  // Unsorted, the second selected wall would be A itself and nothing would be joined (PC:1479)
  home.setSelectedItems(pageArray(page, [b, a, c]));
  controller.joinSelectedWalls();
  assert.equal(a.getXEnd(), 150);
  assert.equal(a.getYEnd(), 0);
  assert.equal(a.getXStart(), 0);
  assert.equal(a.getWallAtEnd(), null);
  assert.equal(c.getXStart(), 150);
  assert.equal(b.getXStart(), 300);
  assert.deepEqual(plain(home.getSelectedItems()), [a]);
});

test('a shift click on a wall toggles it in the selection and keeps the all-levels selection (PC:10069-10102, selectItems(List, boolean))', () => {
  // PC:9608-9618: a press with shift down goes to RectangleSelectionState; PC:10069-10096: released without a move, the item
  // under the cursor is added to the selection, or removed if it was in it, then PC:10097-10098 calls
  // selectItems(items, home.isAllLevelsSelection() && wasShiftDownLastMousePress()); PC:6173-6180 sets the selection and
  // home.setAllLevelsSelection(that boolean), where the one-argument selectItems (PC:6166-6168) would set it to false
  const home = new Home();
  const a = new Wall(0, 0, 500, 0, 10, 250);
  const b = new Wall(0, 300, 500, 300, 10, 250);
  home.addWall(a);
  home.addWall(b);
  const controller = planController(home);
  home.setSelectedItems(pageArray(page, [a]));
  home.setAllLevelsSelection(true);
  controller.pressMouse(250, 300, 1, true, false, false, false);
  controller.releaseMouse(250, 300);
  assert.deepEqual(plain(home.getSelectedItems()), [a, b]);
  assert.equal(home.isAllLevelsSelection(), true);
  controller.pressMouse(250, 0, 1, true, false, false, false);
  controller.releaseMouse(250, 0);
  assert.deepEqual(plain(home.getSelectedItems()), [b]);
  assert.equal(home.isAllLevelsSelection(), true);
  // Without the all-levels selection, the boolean is false (PC:10097-10098)
  home.setAllLevelsSelection(false);
  controller.pressMouse(250, 0, 1, true, false, false, false);
  controller.releaseMouse(250, 0);
  assert.deepEqual(plain(home.getSelectedItems()), [b, a]);
  assert.equal(home.isAllLevelsSelection(), false);
});
