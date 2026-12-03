// Unit tests of the core's Level (sh3djs/src/core/model/Level.ts): its two constructors, the setters and their events, and clone.
// Expected values: Level.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/Level.java`), cited LV:<line>, and
// its superclass HomeObject.java at bb90e71, cited HO:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';

const page = loadCore();
const { Level, BackgroundImage, URLContent, IllegalArgumentException } = page;
const UUID = /^level-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** The events a listener added to <code>level</code> hears, as [name, old value, new value]. */
function events(level) {
  const heard = [];
  level.addPropertyChangeListener((event) => heard.push([event.getPropertyName(), event.getOldValue(), event.getNewValue()]));
  return heard;
}

test('Level(String, String, float, float, float) keeps the id, the name and the three sizes, visible and viewable', () => {
  // LV:68-77 stores name, elevation, floorThickness, height; visible and viewable true, elevationIndex -1
  const level = new Level('lv-1', 'Ground floor', 0, 12, 250);
  assert.equal(level.getId(), 'lv-1');
  assert.equal(level.getName(), 'Ground floor'); // LV:93
  assert.equal(level.getElevation(), 0); // LV:113
  assert.equal(level.getFloorThickness(), 12); // LV:132
  assert.equal(level.getHeight(), 250); // LV:151
  assert.equal(level.isVisible(), true); // LV:188
  assert.equal(level.isViewable(), true); // LV:207
  assert.equal(level.isViewableAndVisible(), true); // LV:227
  assert.equal(level.getElevationIndex(), -1); // LV:235
  assert.equal(level.getBackgroundImage(), null); // LV:170, never set
  const upper = new Level('lv-2', 'First floor', 262, 10, 240);
  assert.equal(upper.getElevation(), 262);
  assert.equal(upper.getFloorThickness(), 10);
  assert.equal(upper.getHeight(), 240);
});

test('Level(String, float, float, float) makes a "level" id and sets the same fields as the constructor with an id', () => {
  // LV:55-57: this(createId("level"), name, elevation, floorThickness, height); HO:61-63: prefix + "-" + UUID; LV:68-77
  const level = new Level('Attic', 500, 15, 220);
  assert.match(level.getId(), UUID);
  assert.notEqual(new Level('Attic', 500, 15, 220).getId(), level.getId());
  assert.equal(level.getName(), 'Attic');
  assert.equal(level.getElevation(), 500);
  assert.equal(level.getFloorThickness(), 15);
  assert.equal(level.getHeight(), 220);
  // the fields Java leaves at their defaults (LV:43) or sets to constants (LV:74-76)
  assert.equal(level.getBackgroundImage(), null);
  assert.equal(level.isVisible(), true);
  assert.equal(level.isViewable(), true);
  assert.equal(level.getElevationIndex(), -1);
});

test('Level keeps a null name and refuses a null id', () => {
  // LV:70 stores the name as given; LV:56 / LV:69 super(id); HO:70-72 throws IllegalArgumentException("ID must exist") for a null id
  assert.equal(new Level(null, 0, 12, 250).getName(), null);
  const level = new Level('lv-1', null, 0, 12, 250);
  assert.equal(level.getId(), 'lv-1');
  assert.equal(level.getName(), null);
  assert.throws(() => new Level(null, 'Ground floor', 0, 12, 250),
    (e) => e instanceof IllegalArgumentException && e.message === 'ID must exist');
});

test('Level.setName fires NAME when the name changes, null included, and nothing for an equal name', () => {
  // LV:101-108: name != this.name && (name == null || !name.equals(this.name))
  const level = new Level('lv-1', 'Ground', 0, 12, 250);
  const heard = events(level);
  level.setName('Ground');
  level.setName(['Gro', 'und'].join(''));
  assert.deepEqual(heard, []);
  level.setName('Basement');
  level.setName(null);
  level.setName(null);
  level.setName('Ground');
  assert.deepEqual(heard, [['NAME', 'Ground', 'Basement'], ['NAME', 'Basement', null], ['NAME', null, 'Ground']]);
  assert.equal(level.getName(), 'Ground');
});

test('Level.setElevation, setFloorThickness, setHeight and setElevationIndex fire their property when the value changes', () => {
  // LV:121-127 ELEVATION, LV:140-146 FLOOR_THICKNESS, LV:159-165 HEIGHT, LV:243-249 ELEVATION_INDEX
  const level = new Level('lv-1', 'Ground', 0, 12, 250);
  const heard = events(level);
  level.setElevation(0);
  level.setFloorThickness(12);
  level.setHeight(250);
  level.setElevationIndex(-1);
  assert.deepEqual(heard, []);
  level.setElevation(10);
  level.setFloorThickness(20);
  level.setHeight(300);
  level.setElevationIndex(2);
  assert.deepEqual(heard, [['ELEVATION', 0, 10], ['FLOOR_THICKNESS', 12, 20], ['HEIGHT', 250, 300], ['ELEVATION_INDEX', -1, 2]]);
  assert.equal(level.getElevation(), 10);
  assert.equal(level.getFloorThickness(), 20);
  assert.equal(level.getHeight(), 300);
  assert.equal(level.getElevationIndex(), 2);
});

test('Level.setBackgroundImage fires BACKGROUND_IMAGE when the image is another one, null included', () => {
  // LV:177-183: backgroundImage != this.backgroundImage
  const level = new Level('lv-1', 'Ground', 0, 12, 250);
  const heard = events(level);
  const image = new BackgroundImage(new URLContent('test://plan.png'), 100, 0, 0, 100, 0, 0, 0);
  level.setBackgroundImage(null);
  assert.deepEqual(heard, []);
  level.setBackgroundImage(image);
  level.setBackgroundImage(image);
  assert.equal(level.getBackgroundImage(), image);
  level.setBackgroundImage(null);
  assert.deepEqual(heard, [['BACKGROUND_IMAGE', null, image], ['BACKGROUND_IMAGE', image, null]]);
  assert.equal(level.getBackgroundImage(), null);
});

test('Level.setVisible and setViewable fire the opposite value as the old one, and isViewableAndVisible needs both', () => {
  // LV:196-201 VISIBLE (old value !visible), LV:216-221 VIEWABLE (old value !viewable), LV:227-229 viewable && visible
  const level = new Level('lv-1', 'Ground', 0, 12, 250);
  const heard = events(level);
  level.setVisible(true);
  level.setViewable(true);
  assert.deepEqual(heard, []);
  level.setVisible(false);
  assert.equal(level.isVisible(), false);
  assert.equal(level.isViewableAndVisible(), false);
  level.setViewable(false);
  assert.equal(level.isViewable(), false);
  assert.equal(level.isViewableAndVisible(), false);
  level.setVisible(true);
  assert.equal(level.isViewableAndVisible(), false);
  level.setViewable(true);
  assert.equal(level.isViewableAndVisible(), true);
  assert.deepEqual(heard, [['VISIBLE', true, false], ['VIEWABLE', true, false], ['VISIBLE', false, true], ['VIEWABLE', false, true]]);
});

test('Level.clone keeps the id and every field, and tells none of the original\'s listeners', () => {
  // LV:255-257: (Level)super.clone(); HO:313-322: a field copy whose propertyChangeSupport is null
  const level = new Level('lv-1', 'Ground', 10, 12, 250);
  const image = new BackgroundImage(new URLContent('test://plan.png'), 100, 0, 0, 100, 0, 0, 0);
  level.setBackgroundImage(image);
  level.setVisible(false);
  level.setElevationIndex(3);
  const heard = events(level);
  const clone = level.clone();
  assert.notEqual(clone, level);
  assert.ok(clone instanceof Level);
  assert.equal(clone.getId(), 'lv-1');
  assert.equal(clone.getName(), 'Ground');
  assert.equal(clone.getElevation(), 10);
  assert.equal(clone.getFloorThickness(), 12);
  assert.equal(clone.getHeight(), 250);
  assert.equal(clone.getBackgroundImage(), image);
  assert.equal(clone.isVisible(), false);
  assert.equal(clone.isViewable(), true);
  assert.equal(clone.getElevationIndex(), 3);
  clone.setName('Copy');
  assert.deepEqual(heard, []);
  assert.equal(level.getName(), 'Ground');
});

test('the float parameters of the constructors and the setters take the float of a double (Level.java:55-77, :121-166, defect 340)', () => {
  // LV:55 :68 float elevation, floorThickness, height; LV:121 :140 :159 setElevation, setFloorThickness, setHeight (float).
  // 94.4 as a float is 94.4000015258789 (OpenJDK 21)
  const f = Math.fround;
  assert.equal(f(94.4), 94.4000015258789);
  for (const level of [new Level('a', 94.4, 0.3, 1 / 3), new Level('id', 'a', 94.4, 0.3, 1 / 3)]) {
    assert.deepEqual([level.getElevation(), level.getFloorThickness(), level.getHeight()], [f(94.4), f(0.3), f(1 / 3)]);
  }
  const level = new Level('a', 1, 2, 3);
  const heard = events(level);
  for (const [setter, getter, value, name] of [['setElevation', 'getElevation', 94.4, 'ELEVATION'],
    ['setFloorThickness', 'getFloorThickness', 0.3, 'FLOOR_THICKNESS'], ['setHeight', 'getHeight', 1 / 3, 'HEIGHT']]) {
    heard.length = 0;
    level[setter](value);
    assert.equal(level[getter](), f(value), setter);
    assert.deepEqual(heard.map((event) => event[0]), [name], setter);
    assert.equal(heard[0][2], f(value), setter);
    level[setter](value); // the double rounds to the float held: no change
    level[setter](f(value));
    assert.equal(heard.length, 1, setter);
  }
});
