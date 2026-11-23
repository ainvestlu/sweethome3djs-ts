// Unit test of the core's Object3DFactory (sh3djs/src/core/viewcontroller/Object3DFactory.ts), an interface with no code in the core.
// The JS edition's implementation of its (Home, Selectable, boolean) shape is the hand-written Object3DBranchFactory of
// sh3djs/src/HomeComponent3D.js (lines 2927-2960, upstream's): the test loads it, with the sources it needs, after the core
// (loadCore's application option; tests/unit/support/core.mjs) and calls the interface method through it. The Java contract:
// Object3DFactory.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/Object3DFactory.java`), cited O3F:<line>:
// "Returns the 3D object matching a given item" (O3F:31-37). Label3D.js is not loaded: it needs a browser document at load time.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray } from '../../support/core.mjs';

const page = loadCore({ application: ['scene3d.js', 'HTMLCanvas3D.js', 'CoreTools.js', 'ModelLoader.js', 'OBJLoader.js', 'DAELoader.js',
  'Max3DSLoader.js', 'ModelManager.js', 'ModelPreviewComponent.js', 'ShapeTools.js', 'HomeComponent3D.js', 'Object3DBranch.js',
  'HomePieceOfFurniture3D.js', 'Room3D.js', 'Wall3D.js', 'Ground3D.js', 'Polyline3D.js', 'DimensionLine3D.js', 'LengthUnit.js',
  'UserPreferences.js'] });
const { Object3DBranchFactory, Home, Wall, Room, Polyline, DimensionLine, Group3D, Wall3D, Room3D, Polyline3D, DimensionLine3D } = page;

test('Object3DFactory.createObject3D(Home, Selectable, boolean) returns the 3D object of the item: one per kind of item, and an empty group for any other (O3F:31-37; HomeComponent3D.js:2940-2960)', () => {
  const home = new Home();
  const factory = new Object3DBranchFactory(null);
  const wall = new Wall(0, 0, 100, 0, 7.5, 250);
  const room = new Room(pageArray(page, [[0, 0], [100, 0], [100, 100]]));
  const polyline = new Polyline(pageArray(page, [[0, 0], [10, 0]]));
  const line = new DimensionLine(0, 0, 100, 0, 20);
  for (const [item, expected] of [[wall, Wall3D], [room, Room3D], [polyline, Polyline3D], [line, DimensionLine3D], [home.getCompass(), Group3D]]) {
    const object3D = factory.createObject3D(home, item, true);
    assert.ok(object3D instanceof expected, `${item.constructor.name} -> ${object3D.constructor.name}`);
  }
});
