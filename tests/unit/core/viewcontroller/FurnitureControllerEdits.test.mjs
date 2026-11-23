// Unit tests of the undoable edits of FurnitureController (sh3djs/src/core/viewcontroller/FurnitureController.ts), built directly with
// the arguments the controller gives them. Expected values: FurnitureController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/FurnitureController.java`), cited FC:<line>.
// Java's (float) casts round to a float: positions are compared within 1e-4. The preferences are a UserPreferences subclass whose
// localized strings are their keys (tests/unit/support/controller-doubles.mjs); a Java abstract class is subclassed here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray, plain } from '../../support/core.mjs';
import { testPreferences } from '../../support/controller-doubles.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { FurnitureController, Home, HomePieceOfFurniture, HomeFurnitureGroup, CatalogPieceOfFurniture } = page;
const preferences = testPreferences(page);

const near = (actual, expected, message) => assert.ok(Math.abs(actual - expected) < 1e-4, `${message ?? ''} ${actual} is not ${expected}`);
const names = (list) => plain(list).map((p) => p.getName());

/** A piece of the given size centered on (x, y), at angle 0. */
function piece(name, x, y, width = 40, depth = 50, height = 90, elevation = 0) {
  const result = new HomePieceOfFurniture(new CatalogPieceOfFurniture(name, null, null, width, depth, height, elevation, true, null, null, null, 0, null, null, 0, 0, 1, false));
  result.setX(x);
  result.setY(y);
  return result;
}
const homeWith = (...pieces) => {
  const home = new Home();
  for (const p of pieces) {
    home.addPieceOfFurniture(p);
  }
  return home;
};

test('FurnitureController.FurnitureAdditionUndoableEdit(...) undoes an addition by deleting the pieces and redoes it at their indices (FC:264-306)', () => {
  const a = piece('A', 10, 10);
  const b = piece('B', 50, 10);
  const home = homeWith(a);
  home.addPieceOfFurniture(b, 1);
  home.setBasePlanLocked(false);
  const edit = new FurnitureController.FurnitureAdditionUndoableEdit(home, preferences, pageArray(page, [a]), true, false,
    pageArray(page, [b]), pageArray(page, [1]), null, null, null, false);
  assert.equal(edit.getPresentationName(), 'undoAddFurnitureName'); // FC:281
  edit.undo(); // FC:294-299: doDeleteFurniture (FC:453-462), then the old selection
  assert.deepEqual(names(home.getFurniture()), ['A']);
  assert.equal(home.isBasePlanLocked(), true); // the old base plan lock is restored (FC:460)
  assert.deepEqual(names(home.getSelectedItems()), ['A']); // the old selection
  edit.redo(); // FC:301-306
  assert.deepEqual(names(home.getFurniture()), ['A', 'B']);
  assert.deepEqual(names(home.getSelectedItems()), ['B']);
});

test('FurnitureController.FurnitureDeletionUndoableEdit(...) undoes a deletion by adding the pieces back at their indices (FC:411-451)', () => {
  const a = piece('A', 10, 10);
  const b = piece('B', 50, 10);
  const c = piece('C', 90, 10);
  const home = homeWith(a, c); // B was deleted from the middle
  const edit = new FurnitureController.FurnitureDeletionUndoableEdit(home, preferences, pageArray(page, [a, b]), false, false,
    pageArray(page, [b]), pageArray(page, [1]), pageArray(page, [null]), pageArray(page, [null]));
  assert.equal(edit.getPresentationName(), 'undoDeleteSelectionName');
  edit.undo();
  assert.deepEqual(names(home.getFurniture()), ['A', 'B', 'C']); // FC:437-443
  assert.deepEqual(names(home.getSelectedItems()), ['A', 'B']); // the old selection
  edit.redo(); // FC:445-450
  assert.deepEqual(names(home.getFurniture()), ['A', 'C']);
});

test('FurnitureController.FurnitureGroupingUndoableEdit(...) undoes a grouping by restoring the pieces and redoes it (FC:913-979)', () => {
  const a = piece('A', 10, 10);
  const b = piece('B', 50, 10);
  const group = new HomeFurnitureGroup(pageArray(page, [a, b]), 'Group');
  const home = homeWith(group); // the state right after grouping
  const edit = new FurnitureController.FurnitureGroupingUndoableEdit(home, preferences, pageArray(page, []), false, false,
    pageArray(page, [a, b]), pageArray(page, [0, 1]), pageArray(page, [null, null]), pageArray(page, [null, null]),
    pageArray(page, [0, 0]), pageArray(page, [true, true]), group, 0, null, pageArray(page, [0, 0]), true);
  assert.equal(edit.getPresentationName(), 'undoGroupName');
  edit.undo(); // FC:955-965: the group is deleted, the pieces are back at their indices
  assert.deepEqual(names(home.getFurniture()), ['A', 'B']);
  edit.redo(); // FC:967-978: the pieces are grouped again
  assert.deepEqual(names(home.getFurniture()), ['Group']);
  assert.deepEqual(names(group.getFurniture()), ['A', 'B']);
});

test('FurnitureController.FurnitureUngroupingUndoableEdit(...) undoes an ungrouping by grouping the pieces again and redoes it (FC:1140-1205)', () => {
  const a = piece('A', 10, 10);
  const b = piece('B', 50, 10);
  const group = new HomeFurnitureGroup(pageArray(page, [a, b]), 'Group');
  const home = homeWith(a, b); // the state right after ungrouping: the pieces are loose
  const edit = new FurnitureController.FurnitureUngroupingUndoableEdit(home, preferences, pageArray(page, []), false, false,
    pageArray(page, [group]), pageArray(page, [0]), pageArray(page, [null]), pageArray(page, [null]),
    pageArray(page, [a, b]), pageArray(page, [0, 1]), pageArray(page, [null, null]), pageArray(page, [null, null]), false);
  assert.equal(edit.getPresentationName(), 'undoUngroupName');
  edit.undo(); // FC:1181-1187
  assert.deepEqual(names(home.getFurniture()), ['Group']);
  edit.redo(); // FC:1190-1196
  assert.deepEqual(names(home.getFurniture()), ['A', 'B']);
});

test('FurnitureController.FurnitureDistributionUndoableEdit(...) restores the positions on undo and distributes again on redo (FC:1724-1765)', () => {
  const pieces = [piece('A', 0, 0, 20, 20), piece('B', 30, 0, 20, 20), piece('C', 200, 0, 20, 20)];
  const home = homeWith(...pieces);
  // distributed horizontally by the controller: B was moved from 30 to 100 (FC:1815-1830, the gap between the outer pieces)
  pieces[1].setX(100);
  const edit = new FurnitureController.FurnitureDistributionUndoableEdit(home, preferences, pageArray(page, []),
    pageArray(page, [0, 30, 200]), pageArray(page, [0, 0, 0]), pageArray(page, pieces), true);
  assert.equal(edit.getPresentationName(), 'undoDistributeName');
  edit.undo(); // FC:1747-1751
  assert.deepEqual(pieces.map((p) => p.getX()), [0, 30, 200]);
  edit.redo(); // FC:1754-1758: the middle piece goes to the middle of the gap
  assert.deepEqual(names(home.getSelectedItems()), ['A', 'B', 'C']);
  near(pieces[1].getX(), 100);
  assert.deepEqual([pieces[0].getX(), pieces[2].getX()], [0, 200]);
});

test('FurnitureController.FurnitureElevationResetUndoableEdit(...) sets the old elevations on undo and the new ones on redo (FC:1836-1870)', () => {
  const a = piece('A', 0, 0);
  const b = piece('B', 50, 0);
  const home = homeWith(a, b);
  a.setElevation(0);
  b.setElevation(0);
  const edit = new FurnitureController.FurnitureElevationResetUndoableEdit(home, preferences, pageArray(page, []),
    pageArray(page, [10, 20]), pageArray(page, [a, b]), pageArray(page, [0, 0]));
  assert.equal(edit.getPresentationName(), 'undoResetElevation');
  edit.undo(); // FC:1850-1854
  assert.deepEqual([a.getElevation(), b.getElevation()], [10, 20]);
  edit.redo(); // FC:1857-1861
  assert.deepEqual([a.getElevation(), b.getElevation()], [0, 0]);
  assert.deepEqual(names(home.getSelectedItems()), ['A', 'B']);
});

// The alignment edits (FC:1564-1626 and the nine subclasses): every one is built over a lead piece (100 x 50 at (200, 200), angle 0,
// so its sides are x 150..250 and y 175..225) and a piece to align (60 x 40 at (50, 100): x 20..80, y 80..120)
const ALIGNMENTS = [
  // [class, expected position of the aligned piece]
  ['FurnitureTopAlignmentUndoableEdit', 'top edges on y = 175: y = 175 + 20', [50, 195], 'FC:1207-1223'],
  ['FurnitureBottomAlignmentUndoableEdit', 'bottom edges on y = 225: y = 225 - 20', [50, 205], 'FC:1234-1250'],
  ['FurnitureLeftAlignmentUndoableEdit', 'left edges on x = 150: x = 150 + 30', [180, 100], 'FC:1261-1277'],
  ['FurnitureRightAlignmentUndoableEdit', 'right edges on x = 250: x = 250 - 30', [220, 100], 'FC:1288-1304'],
  ['FurnitureFrontSideAlignmentUndoableEdit', 'front side on the front of the lead piece (y = 225): y = 225 - 20', [50, 205], 'FC:1315-1331'],
  ['FurnitureBackSideAlignmentUndoableEdit', 'back side on the back of the lead piece (y = 175): y = 175 + 20', [50, 195], 'FC:1342-1358'],
  ['FurnitureLeftSideAlignmentUndoableEdit', 'left side on the left of the lead piece (x = 150): x = 150 + 30', [180, 100], 'FC:1369-1385'],
  ['FurnitureRightSideAlignmentUndoableEdit', 'right side on the right of the lead piece (x = 250): x = 250 - 30', [220, 100], 'FC:1396-1412'],
];

for (const [className, description, expected, lines] of ALIGNMENTS) {
  test(`FurnitureController.${className}(Home, UserPreferences, Selectable[], HomePieceOfFurniture[], HomePieceOfFurniture) aligns the ${description} (${lines})`, () => {
    const lead = piece('Lead', 200, 200, 100, 50);
    const other = piece('Other', 50, 100, 60, 40);
    const home = homeWith(lead, other);
    const edit = new FurnitureController[className](home, preferences, pageArray(page, [lead, other]), pageArray(page, [lead, other]), lead);
    assert.equal(edit.getPresentationName(), 'undoAlignName'); // FC:1570
    // the shape (HomePieceOfFurniture[], HomePieceOfFurniture): moves the given pieces on the lead piece
    edit.alignFurniture(pageArray(page, [other]), lead);
    near(other.getX(), expected[0], 'x');
    near(other.getY(), expected[1], 'y');
    assert.deepEqual([lead.getX(), lead.getY()], [200, 200]); // the lead piece never moves
    // the no-argument shape realigns the pieces recorded at construction (FC:1600-1602), which undo and redo use
    edit.undo();
    assert.deepEqual([other.getX(), other.getY()], [50, 100]); // FC:1587-1591
    edit.redo();
    near(other.getX(), expected[0], 'redo x');
    near(other.getY(), expected[1], 'redo y');
  });
}

test('FurnitureController.FurnitureSideBySideAlignmentUndoableEdit(Home, UserPreferences, Selectable[], HomePieceOfFurniture[], HomePieceOfFurniture) puts the pieces side by side along the back of the lead piece (FC:1423-1460)', () => {
  const lead = piece('Lead', 200, 200, 100, 50);
  const left = piece('Left', 50, 100, 60, 40);
  const right = piece('Right', 400, 300, 20, 30);
  const home = homeWith(lead, left, right);
  const edit = new FurnitureController.FurnitureSideBySideAlignmentUndoableEdit(home, preferences, pageArray(page, [lead, left, right]),
    pageArray(page, [lead, left, right]), lead);
  assert.equal(edit.getPresentationName(), 'undoAlignName');
  edit.alignFurniture(pageArray(page, [left, right]), lead);
  // the back sides are on the lead's back (y = 175); the pieces touch the lead piece's sides: the right one starts at x = 250
  near(left.getX(), 150 - 30, 'left x'); // 150 = the lead's left side, minus half the piece's width
  near(left.getY(), 175 + 20, 'left y'); // the back side (y = 175) plus half its depth
  near(right.getX(), 250 + 10, 'right x');
  near(right.getY(), 175 + 15, 'right y');
});

test('FurnitureController.FurnitureAlignmentUndoableEdit(Home, UserPreferences, Selectable[], HomePieceOfFurniture[], HomePieceOfFurniture) records the pieces other than the lead piece and their positions (FC:1564-1626)', () => {
  const lead = piece('Lead', 200, 200, 100, 50);
  const a = piece('A', 50, 100);
  const b = piece('B', 90, 130);
  const home = homeWith(lead, a, b);
  const calls = [];
  // the alignment itself is the subclass's (FC:1618-1619); this one moves each piece by (1, 2) and records what it was given
  class MoveEdit extends FurnitureController.FurnitureAlignmentUndoableEdit {
    alignFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture_A$com_eteks_sweethome3d_model_HomePieceOfFurniture(aligned, leadPiece) {
      calls.push([plain(aligned), leadPiece]);
      for (const p of aligned) {
        p.move(1, 2);
      }
    }
  }
  const edit = new MoveEdit(home, preferences, pageArray(page, []), pageArray(page, [a, lead, b]), lead);
  assert.deepEqual(plain(edit.alignedFurniture), [a, b]); // FC:1585-1597: the lead piece is left out
  assert.deepEqual([...edit.oldX], [50, 90]);
  assert.deepEqual([...edit.oldY], [100, 130]);
  edit.alignFurniture(); // FC:1600-1602: the no-argument shape aligns the recorded pieces on the lead piece
  assert.deepEqual(calls.map(([aligned, leadPiece]) => [aligned, leadPiece]), [[[a, b], lead]]);
  assert.deepEqual([a.getX(), a.getY(), b.getX(), b.getY()], [51, 102, 91, 132]);
  edit.alignFurniture(pageArray(page, [b]), lead); // FC:1604-1605: the shape (HomePieceOfFurniture[], HomePieceOfFurniture)
  assert.deepEqual([b.getX(), b.getY()], [92, 134]);
  edit.undo();
  assert.deepEqual([a.getX(), a.getY(), b.getX(), b.getY()], [50, 100, 90, 130]);
  // without a lead piece every piece is aligned (FC:1585)
  const free = new MoveEdit(home, preferences, pageArray(page, []), pageArray(page, [a, b]), null);
  assert.deepEqual(plain(free.alignedFurniture), [a, b]);
});
