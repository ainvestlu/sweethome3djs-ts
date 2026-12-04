// Unit tests of the core's HomeDoorOrWindow constructors (sh3djs/src/core/model/HomeDoorOrWindow.ts).
// Expected values: HomeDoorOrWindow.java and HomePieceOfFurniture.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/HomeDoorOrWindow.java`), cited HDW:<line> and HPF:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore, pageArray, plain } from '../../support/core.mjs';

const page = loadCore();
const { HomeDoorOrWindow, CatalogDoorOrWindow, Sash, URLContent } = page;

const icon = new URLContent('test://icon.png');
const model = new URLContent('test://window.obj');
const sash = new Sash(0.25, 0.5, 0.75, 0, Math.PI / 2);

// The 18-argument catalog constructor (name, icon, model, width, depth, height, elevation, movable, wallThickness, wallDistance,
// sashes, color, modelRotation, backFaceShown, modelSize, creator, iconYaw, proportional)
const catalogWindow = () => new CatalogDoorOrWindow('Window', icon, model, 120, 15, 100, 90, true, 0.75, 0.125,
  pageArray(page, [sash]), 0x336699, null, false, 2048, 'AInvest', 0.5, true);

/** A home door or window with two properties, as the source of the copies that name properties. */
function homeWindowWithProperties() {
  const source = new HomeDoorOrWindow(catalogWindow());
  source.setProperty('a', '1');
  source.setProperty('b', '2');
  return source;
}

/** HDW:94-103: the door or window values copied, the part of the wall cut out left to the whole wall. */
function assertWindow(door) {
  const catalog = catalogWindow();
  assert.equal(door.getName(), 'Window'); // HPF:411
  assert.deepEqual([door.getWidth(), door.getDepth(), door.getHeight(), door.getElevation()], [120, 15, 100, 90]);
  assert.equal(door.isDoorOrWindow(), true); // HPF:426 from the catalog piece
  assert.equal(door.getWallThickness(), 0.75); // HDW:94
  assert.equal(door.getWallDistance(), 0.125); // HDW:95
  assert.equal(door.getWallWidth(), 1); // HDW:96
  assert.equal(door.getWallLeft(), 0); // HDW:97
  assert.equal(door.getWallHeight(), 1); // HDW:98
  assert.equal(door.getWallTop(), 0); // HDW:99
  assert.equal(door.isWallCutOutOnBothSides(), catalog.isWallCutOutOnBothSides()); // HDW:100
  assert.equal(door.isWidthDepthDeformable(), catalog.isWidthDepthDeformable()); // HDW:101
  assert.deepEqual(plain(door.getSashes()), [sash]); // HDW:102
  assert.equal(door.getCutOutShape(), catalog.getCutOutShape()); // HDW:103
}

test('HomeDoorOrWindow(DoorOrWindow) copies the door or window and no property', () => {
  // HDW:58-60: this(doorOrWindow, EMPTY_PROPERTY_ARRAY) -> HDW:69-71 createId("doorOrWindow") -> HDW:92-104
  const door = new HomeDoorOrWindow(homeWindowWithProperties());
  assert.match(door.getId(), /^doorOrWindow-/);
  assert.equal(door.getWallThickness(), 0.75);
  assert.deepEqual(plain(door.getPropertyNames().toArray()), []);
  assertWindow(new HomeDoorOrWindow(catalogWindow()));
});

test('HomeDoorOrWindow(DoorOrWindow, String[]) copies the named properties', () => {
  // HDW:69-71 -> HDW:92-104 -> HPF:409-489
  const door = new HomeDoorOrWindow(homeWindowWithProperties(), pageArray(page, ['b']));
  assert.match(door.getId(), /^doorOrWindow-/);
  assertWindow(door);
  assert.deepEqual(plain(door.getPropertyNames().toArray()), ['b']);
  assert.equal(door.getProperty('b'), '2');
});

test('HomeDoorOrWindow(String, DoorOrWindow) keeps the id and copies no property', () => {
  // HDW:80-82: this(id, doorOrWindow, EMPTY_PROPERTY_ARRAY)
  const door = new HomeDoorOrWindow('door-1', homeWindowWithProperties());
  assert.equal(door.getId(), 'door-1');
  assert.equal(door.getWallThickness(), 0.75);
  assert.deepEqual(plain(door.getPropertyNames().toArray()), []);
  assertWindow(new HomeDoorOrWindow('door-2', catalogWindow()));
});

test('HomeDoorOrWindow(String, DoorOrWindow, String[]) keeps the id and copies the named properties', () => {
  // HDW:92-104
  const door = new HomeDoorOrWindow('door-1', homeWindowWithProperties(), pageArray(page, ['a']));
  assert.equal(door.getId(), 'door-1');
  assertWindow(door);
  assert.deepEqual(plain(door.getPropertyNames().toArray()), ['a']);
  assert.equal(door.getProperty('a'), '1');
});

// Stage 1 (plan 4, Task 5): the setters, the copies, the clone and duplicate. The page's own TypeError for Java's
// NullPointerException (docs/TESTING.md, "Java exceptions in the core").
const PageTypeError = vm.runInContext('TypeError', page);

/** The [name, oldValue, newValue] of each event a piece fires. */
function eventsOf(piece) {
  const events = [];
  piece.addPropertyChangeListener((event) => events.push([event.getPropertyName(), event.getOldValue(), event.getNewValue()]));
  return events;
}

// A DoorOrWindow whose sashes are null: a subclass of CatalogDoorOrWindow is a Java-legal DoorOrWindow (HDW:102 reads them
// through the interface)
class NullSashesWindow extends CatalogDoorOrWindow {
  getSashes() { return null; }
}
const nullSashesWindow = () => new NullSashesWindow('Window', icon, model, 120, 15, 100, 90, true, 0.75, 0.125,
  pageArray(page, [sash]), 0x336699, null, false, 2048, 'AInvest', 0.5, true);

test('each HomeDoorOrWindow constructor of a null door or window throws the NullPointerException of HPF:411', () => {
  // HDW:92-93 -> HPF:411: piece.getName() on a null piece, whichever shape was called (HDW:58-60, 69-71, 80-82)
  assert.throws(() => new HomeDoorOrWindow('door-1', null, pageArray(page, [])), PageTypeError);
  assert.throws(() => new HomeDoorOrWindow('door-1', null), PageTypeError);
  assert.throws(() => new HomeDoorOrWindow(null), PageTypeError);
  assert.throws(() => new HomeDoorOrWindow(null, pageArray(page, [])), PageTypeError);
});

test('HomeDoorOrWindow\'s wall setters fire their property once per new value (HDW:134-255)', () => {
  const door = new HomeDoorOrWindow(catalogWindow());
  const events = eventsOf(door);
  door.setWallThickness(0.75);
  door.setWallDistance(0.125);
  door.setWallWidth(1);
  door.setWallLeft(0);
  door.setWallHeight(1);
  door.setWallTop(0);
  assert.deepEqual(events, []);
  door.setWallThickness(0.5);
  door.setWallDistance(0.25);
  door.setWallWidth(0.8);
  door.setWallLeft(0.1);
  door.setWallHeight(0.9);
  door.setWallTop(0.05);
  // the setters take Java's float parameters: 0.8 is stored as the float 0.8f (defect 290; 0.5, 0.25, 1 and 0 are floats already)
  const f = Math.fround;
  assert.deepEqual(events, [['WALL_THICKNESS', 0.75, 0.5], ['WALL_DISTANCE', 0.125, 0.25], ['WALL_WIDTH', 1, f(0.8)],
    ['WALL_LEFT', 0, f(0.1)], ['WALL_HEIGHT', 1, f(0.9)], ['WALL_TOP', 0, f(0.05)]]);
  assert.deepEqual([door.getWallThickness(), door.getWallDistance(), door.getWallWidth(), door.getWallLeft(), door.getWallHeight(),
    door.getWallTop()], [0.5, 0.25, f(0.8), f(0.1), f(0.9), f(0.05)]);
});

test('HomeDoorOrWindow.setSashes keeps a copy, an empty array as it is, and fires with the old copy (HDW:261-285)', () => {
  const door = new HomeDoorOrWindow(catalogWindow());
  const events = eventsOf(door);
  door.setSashes(pageArray(page, [sash])); // HDW:276: Arrays.equals, the same Sash (no equals of its own: identity)
  assert.deepEqual(events, []);
  const other = new Sash(0.5, 0.5, 0.5, 0, Math.PI);
  const sashes = pageArray(page, [other]);
  door.setSashes(sashes);
  assert.equal(events.length, 1);
  assert.equal(events[0][0], 'SASHES');
  assert.deepEqual(plain(events[0][1]), [sash]); // HDW:277-279: a clone of the old array
  assert.equal(events[0][2], sashes);
  sashes[0] = sash;
  assert.equal(door.getSashes()[0], other); // HDW:282: a clone kept
  const empty = pageArray(page, []);
  door.setSashes(empty);
  assert.equal(door.getSashes(), empty); // HDW:262-263 and HDW:280-281: the empty array as it is
  door.setSashes(pageArray(page, [other, sash])); // another length
  assert.equal(events[2][1], empty);
});

test('HomeDoorOrWindow.setSashes: null to null is no change, a null array throws Java\'s NullPointerException (HDW:261-285)', () => {
  const door = new HomeDoorOrWindow(nullSashesWindow());
  const events = eventsOf(door);
  door.setSashes(null); // HDW:276: Arrays.equals(null, null)
  assert.throws(() => door.getSashes(), PageTypeError); // HDW:262: this.sashes.length
  assert.throws(() => door.setSashes(pageArray(page, [sash])), PageTypeError); // HDW:277: this.sashes.length
  assert.throws(() => new HomeDoorOrWindow(catalogWindow()).setSashes(null), PageTypeError); // HDW:280: sashes.length
  assert.deepEqual(events, []);
});

test('HomeDoorOrWindow\'s cut-out and deformation setters fire their property once per new value (HDW:301-357)', () => {
  const door = new HomeDoorOrWindow(catalogWindow());
  const events = eventsOf(door);
  door.setCutOutShape(door.getCutOutShape()); // HDW:302-303: the same string
  door.setCutOutShape('M0,0 v1 h1 v-1 z'); // a new shape
  door.setCutOutShape('M0,0 v1 h1 v-1 z');
  door.setCutOutShape(null);
  door.setCutOutShape(null);
  door.setWallCutOutOnBothSides(door.isWallCutOutOnBothSides());
  door.setWallCutOutOnBothSides(!door.isWallCutOutOnBothSides());
  door.setWidthDepthDeformable(door.isWidthDepthDeformable());
  door.setWidthDepthDeformable(!door.isWidthDepthDeformable());
  const catalog = catalogWindow();
  assert.deepEqual(events, [['CUT_OUT_SHAPE', catalog.getCutOutShape(), 'M0,0 v1 h1 v-1 z'], ['CUT_OUT_SHAPE', 'M0,0 v1 h1 v-1 z', null],
    ['WALL_CUT_OUT_ON_BOTH_SIDES', catalog.isWallCutOutOnBothSides(), !catalog.isWallCutOutOnBothSides()],
    ['WIDTH_DEPTH_DEFORMABLE', catalog.isWidthDepthDeformable(), !catalog.isWidthDepthDeformable()]]);
  assert.equal(door.getCutOutShape(), null);
});

test('HomeDoorOrWindow is no longer bound to its wall once moved, turned or deepened, and its duplicate never is (HDW:363-444)', () => {
  const door = new HomeDoorOrWindow(catalogWindow());
  const events = eventsOf(door);
  door.setBoundToWall(true);
  door.setBoundToWall(true);
  assert.deepEqual(events, [['BOUND_TO_WALL', false, true]]); // HDW:372-377
  const bound = (change) => {
    door.setBoundToWall(true);
    change();
    return door.isBoundToWall();
  };
  // HDW:384-425: the same value keeps the bond, another value breaks it (without an event of its own)
  assert.deepEqual([bound(() => door.setX(door.getX())), bound(() => door.setX(10)), bound(() => door.setY(door.getY())),
    bound(() => door.setY(20)), bound(() => door.setAngle(door.getAngle())), bound(() => door.setAngle(1)),
    bound(() => door.setDepth(door.getDepth())), bound(() => door.setDepth(25))], [true, false, true, false, true, false, true, false]);
  assert.deepEqual([door.getX(), door.getY(), door.getAngle(), door.getDepth()], [10, 20, 1, 25]);
  assert.equal(door.isDoorOrWindow(), true); // HDW:431-433
  door.setBoundToWall(true);
  const copy = door.duplicate(); // HDW:440-444: HomeObject.duplicate, then not bound
  assert.ok(copy instanceof HomeDoorOrWindow);
  assert.equal(copy.isBoundToWall(), false);
  assert.equal(door.isBoundToWall(), true);
  assert.notEqual(copy.getId(), door.getId());
});

test('HomeDoorOrWindow.clone is a HomeDoorOrWindow with the same fields whose arrays the original does not share (HDW, HPF clone)', () => {
  const door = new HomeDoorOrWindow(catalogWindow());
  door.setBoundToWall(true);
  const clone = door.clone();
  assert.ok(clone instanceof HomeDoorOrWindow);
  assertWindow(clone);
  assert.equal(clone.isBoundToWall(), true); // HomeObject.clone copies the fields; only duplicate unbinds
  assert.equal(clone.getId(), door.getId());
  clone.getSashes()[0] = null; // a copy (HDW:265)
  clone.setSashes(pageArray(page, []));
  assert.deepEqual(plain(door.getSashes()), [sash]);
  clone.getModelRotation()[0][0] = 5; // HPF getModelRotation: a deep copy
  assert.deepEqual(plain(door.getModelRotation()), [[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
});
