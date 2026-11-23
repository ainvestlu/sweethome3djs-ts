// Unit tests of the core's HomeDoorOrWindow constructors (sh3djs/src/core/model/HomeDoorOrWindow.ts).
// Expected values: HomeDoorOrWindow.java and HomePieceOfFurniture.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/HomeDoorOrWindow.java`), cited HDW:<line> and HPF:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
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
  assert.deepEqual(plain(door.getPropertyNames()), []);
  assertWindow(new HomeDoorOrWindow(catalogWindow()));
});

test('HomeDoorOrWindow(DoorOrWindow, String[]) copies the named properties', () => {
  // HDW:69-71 -> HDW:92-104 -> HPF:409-489
  const door = new HomeDoorOrWindow(homeWindowWithProperties(), pageArray(page, ['b']));
  assert.match(door.getId(), /^doorOrWindow-/);
  assertWindow(door);
  assert.deepEqual(plain(door.getPropertyNames()), ['b']);
  assert.equal(door.getProperty('b'), '2');
});

test('HomeDoorOrWindow(String, DoorOrWindow) keeps the id and copies no property', () => {
  // HDW:80-82: this(id, doorOrWindow, EMPTY_PROPERTY_ARRAY)
  const door = new HomeDoorOrWindow('door-1', homeWindowWithProperties());
  assert.equal(door.getId(), 'door-1');
  assert.equal(door.getWallThickness(), 0.75);
  assert.deepEqual(plain(door.getPropertyNames()), []);
  assertWindow(new HomeDoorOrWindow('door-2', catalogWindow()));
});

test('HomeDoorOrWindow(String, DoorOrWindow, String[]) keeps the id and copies the named properties', () => {
  // HDW:92-104
  const door = new HomeDoorOrWindow('door-1', homeWindowWithProperties(), pageArray(page, ['a']));
  assert.equal(door.getId(), 'door-1');
  assertWindow(door);
  assert.deepEqual(plain(door.getPropertyNames()), ['a']);
  assert.equal(door.getProperty('a'), '1');
});
