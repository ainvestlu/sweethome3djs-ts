/*
 * HomeControllerTest.java 6 juin 2006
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

// Port of upstream's test/com/eteks/sweethome3d/junit/HomeTest.java (Sweet Home 3D 7.5; the original is committed under
// tests/unit/upstream-junit/). The scenarios and their expected values are upstream's, in upstream's order; the GPL notice above is
// the one of the Java file. What differs: JUnit's assertEquals/assertSame/assertTrue become node:assert/strict, Java listener
// classes become functions, and a Java Collection is read through plain() (a page array to this realm).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, plain } from '../../support/core.mjs';

const page = loadCore();
const { Home, Wall, Label, HomeObject, URLContent, CollectionEvent } = page;

// HomeTest.java:190-195 (assertWallCollectionContains)
function assertWallCollectionContains(wallCollection, ...walls) {
  const collection = plain(wallCollection);
  assert.equal(collection.length, walls.length, 'Walls incorrect count');
  for (const wall of walls) {
    assert.ok(collection.includes(wall), "Wall doesn't belong to collection");
  }
}

// HomeTest.java:44-134
test('testHomeWalls', () => {
  // Create a home and a wall listener that updates lists when notified
  const home = new Home();
  const addedWalls = [];
  const deletedWalls = [];
  let updatedWalls = [];
  const wallChangeListener = (ev) => {
    updatedWalls.push(ev.getSource());
  };
  home.addWallsListener((ev) => {
    switch (ev.getType()) {
      case CollectionEvent.Type.ADD:
        addedWalls.push(ev.getItem());
        ev.getItem().addPropertyChangeListener(wallChangeListener);
        break;
      case CollectionEvent.Type.DELETE:
        deletedWalls.push(ev.getItem());
        ev.getItem().removePropertyChangeListener(wallChangeListener);
        break;
      default:
        break;
    }
  });

  // Create 2 walls
  const wall1 = new Wall(0, 0, 100, 0, 0, home.getWallHeight());
  const wall2 = new Wall(100, 0, 100, 100, 0, home.getWallHeight());
  // Add them to home
  home.addWall(wall1);
  home.addWall(wall2);
  // Check they were added and that wall listener received a notification for each wall
  assertWallCollectionContains(home.getWalls(), wall1, wall2);
  assertWallCollectionContains(addedWalls, wall1, wall2);

  // Join end point of first wall to start point of second wall
  wall1.setWallAtEnd(wall2);
  // Check wall1 end wall is wall2 and that wall listener received 1 notification
  assert.equal(wall1.getWallAtEnd(), wall2, 'Wall not joined');
  assertWallCollectionContains(updatedWalls, wall1);

  // Join start point of second wall to end point of first wall
  updatedWalls = [];
  wall2.setWallAtStart(wall1);
  // Check wall2 start wall is wall1 and that wall listener received 1 notification
  assert.equal(wall2.getWallAtStart(), wall1, 'Wall not joined');
  assertWallCollectionContains(updatedWalls, wall2);

  // Move end point of second wall
  updatedWalls = [];
  wall2.setXEnd(60);
  wall2.setYEnd(100);
  // Check wall2 end position and that wall listener received 1 notifications
  assert.equal(wall2.getXEnd(), 60, 'Incorrect abscissa');
  assert.equal(wall2.getYEnd(), 100, 'Incorrect ordinate');
  assertWallCollectionContains(updatedWalls, wall2);

  // Move point shared by the two walls
  updatedWalls = [];
  wall2.setXStart(60);
  wall2.setYStart(0);
  // Check wall2 start point position
  assert.equal(wall2.getXStart(), 60, 'Incorrect abscissa');
  assert.equal(wall2.getYStart(), 0, 'Incorrect ordinate');
  // Check that wall listener received 2 notifications
  assertWallCollectionContains(updatedWalls, wall2);

  updatedWalls = [];
  wall1.setXEnd(60);
  wall1.setYEnd(0);
  // Check wall1 end point position
  assert.equal(wall1.getXEnd(), 60, 'Incorrect abscissa');
  assert.equal(wall1.getYEnd(), 0, 'Incorrect ordinate');
  // Check that wall listener received 2 notifications
  assertWallCollectionContains(updatedWalls, wall1);

  // Detach second wall from first wall
  updatedWalls = [];
  wall2.setWallAtStart(null);
  // Check wall2 and wall1 are not joined and that wall listener received 2 notifications
  assert.equal(wall1.getWallAtEnd(), null, 'Wall joined');
  assert.equal(wall2.getWallAtStart(), null, 'Wall joined');
  assertWallCollectionContains(updatedWalls, wall1, wall2);

  // Delete second wall
  home.deleteWall(wall2);
  // Check it was removed and that wall listener received a notification
  assertWallCollectionContains(home.getWalls(), wall1);
  assertWallCollectionContains(deletedWalls, wall2);
});

// HomeTest.java:136-188
test('testProperties', () => {
  // Test properties management on a subclass of HomeObject
  class TestObject extends HomeObject {}
  const object = new TestObject();
  assert.ok(object.getId().startsWith('object-'), 'Missing internal id');
  let propertyName = null;
  const userPropertyChangeListener = (ev) => {
    propertyName = ev.getPropertyName();
  };
  object.addPropertyChangeListener(userPropertyChangeListener);
  object.setProperty('name', 'My object');
  assert.equal(plain(object.getPropertyNames().toArray())[0], 'name', 'Wrong property name');
  assert.equal(propertyName, 'name', 'Wrong property property name');
  assert.equal(object.getProperty('name'), 'My object', 'Wrong property value');
  assert.equal(object.clone().getProperty('name'), 'My object', 'Wrong property value on clone');
  // Change the property to check it behaves correctly with one property
  object.setProperty('name', 'My other object');
  assert.equal(object.getProperty('name'), 'My other object', 'Wrong property value');
  // Set a second property that should change internally the way properties are stored
  object.setProperty('id', 'Object1');
  assert.equal(plain(object.getPropertyNames().toArray()).length, 2, 'Wrong count of properties');
  assert.equal(object.getProperty('id'), 'Object1', 'Wrong property value');
  assert.equal(object.getProperty('name'), 'My other object', 'Wrong property value');
  assert.equal(plain(object.clone().getPropertyNames().toArray()).length, 2, 'Wrong properties count on clone');
  object.setProperty('name', null);
  object.setProperty('id', null);
  assert.equal(plain(object.getPropertyNames().toArray()).length, 0, 'Wrong count of properties');
  assert.equal(plain(object.clone().getPropertyNames().toArray()).length, 0, 'Wrong properties count on clone');
  // Check content is handled correctly. Upstream reads resources/test.png (a file of its test tree); a URLContent only keeps
  // the URL, so a URL of the same name stands for it
  const imageContent = new URLContent('test://resources/test.png');
  object.setProperty('image', imageContent);
  assert.equal(plain(object.getPropertyNames().toArray())[0], 'image', 'Wrong property name');
  assert.equal(plain(object.getPropertyNames().toArray()).length, 1, 'Wrong count of properties');
  assert.equal(propertyName, 'image', 'Wrong property property name');
  assert.ok(object.isContentProperty('image'), 'Property not content');
  assert.equal(object.clone().getProperty('image'), null, 'Content string not null');
  assert.ok(imageContent.equals(object.clone().getContentProperty('image')), 'Wrong property value on clone');

  const label = new Label('Text', 0, 0);
  const modelPropertyChangeListener = (ev) => {
    propertyName = ev.getPropertyName();
  };
  label.addPropertyChangeListener(modelPropertyChangeListener);
  label.setText('Text2');
  assert.equal(propertyName, 'TEXT', 'Wrong property property name'); // Label.Property.TEXT.name()
  label.removePropertyChangeListener(modelPropertyChangeListener);
  label.addPropertyChangeListener(userPropertyChangeListener);
  label.setProperty('prop', 'value');
  assert.equal(propertyName, 'prop', 'Wrong property property name');
});
