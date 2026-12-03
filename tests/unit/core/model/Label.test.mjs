// Unit tests of the core's Label (sh3djs/src/core/model/Label.ts): its two constructors, the setters and their events, the angles,
// the level methods, the Selectable methods and clone.
// Expected values: Label.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/Label.java`), cited LB:<line>, and
// its superclass HomeObject.java at bb90e71, cited HO:<line>; Rectangle2D is java.awt.geom.Rectangle2D (contains(x, y): x0 <= x < x0 +
// width, the same for y). The values marked "printed by OpenJDK 21" were checked by running Label.java of bb90e71 (Ruling L).
// Label's angle and pitch are Java floats: the JS edition computes in doubles, so they are compared rounded to a float (Math.fround).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, plain } from '../../support/core.mjs';

const page = loadCore();
const { Label, Level, TextStyle, IllegalArgumentException } = page;

/** The events a listener added to <code>label</code> hears, as [name, old value, new value]. */
function events(label) {
  const heard = [];
  label.addPropertyChangeListener((event) => heard.push([event.getPropertyName(), event.getOldValue(), event.getNewValue()]));
  return heard;
}

test('Label(String, float, float) keeps the text and the position and makes the id', () => {
  // LB:54-56: this(createId("label"), text, x, y); LB:62-67 stores text, x, y; the other fields (LB:43-49) are never set
  const label = new Label('Kitchen', 10, 20);
  assert.equal(label.getText(), 'Kitchen'); // LB:72
  assert.equal(label.getX(), 10); // LB:92
  assert.equal(label.getY(), 20); // LB:111
  assert.equal(label.getStyle(), null); // LB:165
  assert.equal(label.getColor(), null); // LB:185
  assert.equal(label.getOutlineColor(), null); // LB:206
  assert.equal(label.getAngle(), 0); // LB:227
  assert.equal(label.getPitch(), null); // LB:252
  assert.equal(label.getElevation(), 0); // LB:145
  assert.equal(label.getLevel(), null); // LB:279
  assert.match(label.getId(), /^label-/);
});

test('Label(String, String, float, float) keeps the id first, then the text and the position', () => {
  // LB:62-67
  const label = new Label('l-1', 'Bedroom', 10, 20);
  assert.equal(label.getId(), 'l-1');
  assert.equal(label.getText(), 'Bedroom');
  assert.equal(label.getX(), 10);
  assert.equal(label.getY(), 20);
});

test('Label(String, String, float, float) leaves the other fields at their Java defaults', () => {
  // LB:62-67 sets text, x, y only: style, color, outlineColor, pitch and level stay null, angle and elevation 0 (LB:43-49)
  const label = new Label('l-1', 'Bedroom', 10, 20);
  assert.equal(label.getStyle(), null);
  assert.equal(label.getColor(), null);
  assert.equal(label.getOutlineColor(), null);
  assert.equal(label.getAngle(), 0);
  assert.equal(label.getPitch(), null);
  assert.equal(label.getElevation(), 0);
  assert.equal(label.getLevel(), null);
  assert.equal(label.getGroundElevation(), 0);
});

test('Label keeps a null text and refuses a null id', () => {
  // LB:64 stores the text as given; LB:55 / LB:63 super(id); HO:70-72 throws IllegalArgumentException("ID must exist") for a null id
  assert.equal(new Label(null, 1, 2).getText(), null);
  const label = new Label('l-1', null, 1, 2);
  assert.equal(label.getId(), 'l-1');
  assert.equal(label.getText(), null);
  assert.throws(() => new Label(null, 'text', 1, 2), (e) => e instanceof IllegalArgumentException && e.message === 'ID must exist');
});

test('Label.setText fires TEXT when the text changes, null included, and nothing for an equal text', () => {
  // LB:80-87: text != this.text && (text == null || !text.equals(this.text))
  const label = new Label('l-1', 'Kitchen', 1, 2);
  const heard = events(label);
  label.setText('Kitchen');
  label.setText(['Kit', 'chen'].join(''));
  assert.deepEqual(heard, []);
  label.setText('Hall');
  label.setText(null);
  label.setText(null);
  label.setText('Kitchen');
  assert.deepEqual(heard, [['TEXT', 'Kitchen', 'Hall'], ['TEXT', 'Hall', null], ['TEXT', null, 'Kitchen']]);
});

test('Label.setX, setY and setElevation fire their property when the value changes', () => {
  // LB:100-106 X, LB:119-125 Y, LB:154-160 ELEVATION
  const label = new Label('l-1', 'Kitchen', 1, 2);
  const heard = events(label);
  label.setX(1);
  label.setY(2);
  label.setElevation(0);
  assert.deepEqual(heard, []);
  label.setX(5);
  label.setY(6);
  label.setElevation(80);
  assert.deepEqual(heard, [['X', 1, 5], ['Y', 2, 6], ['ELEVATION', 0, 80]]);
  assert.equal(label.getX(), 5);
  assert.equal(label.getY(), 6);
  assert.equal(label.getElevation(), 80);
});

test('Label.setStyle, setColor, setOutlineColor and setLevel fire their property when the value is another one, null included', () => {
  // LB:173-179 STYLE, LB:194-200 COLOR, LB:215-221 OUTLINE_COLOR, LB:288-294 LEVEL; a color is an Integer (LB:44-45)
  const label = new Label('l-1', 'Kitchen', 1, 2);
  const style = new TextStyle(18);
  const level = new Level('lv-1', 'Ground', 0, 12, 250);
  const heard = events(label);
  label.setStyle(null);
  label.setColor(null);
  label.setOutlineColor(null);
  label.setLevel(null);
  assert.deepEqual(heard, []);
  label.setStyle(style);
  label.setStyle(style);
  label.setColor(0xFF0000);
  // LB:195 `color != this.color` compares two Integer objects, which differ for 0xFF0000 (outside the Integer cache), so Java calls
  // firePropertyChange, and java.beans.PropertyChangeSupport fires no event for an equal value (docs/FORK.md, defect 35): one COLOR
  label.setColor(0xFF0000);
  label.setOutlineColor(0x00FF00);
  label.setLevel(level);
  label.setLevel(level);
  assert.equal(label.getStyle(), style);
  assert.equal(label.getColor(), 0xFF0000);
  assert.equal(label.getOutlineColor(), 0x00FF00);
  assert.equal(label.getLevel(), level);
  label.setStyle(null);
  label.setColor(null);
  label.setOutlineColor(null);
  label.setLevel(null);
  assert.deepEqual(heard, [
    ['STYLE', null, style], ['COLOR', null, 0xFF0000], ['OUTLINE_COLOR', null, 0x00FF00], ['LEVEL', null, level],
    ['STYLE', style, null], ['COLOR', 0xFF0000, null], ['OUTLINE_COLOR', 0x00FF00, null], ['LEVEL', level, null]]);
});

test('Label.setAngle keeps the angle between 0 and 2 PI and fires ANGLE when it changes', () => {
  // LB:236-244: angle = (float)((angle % TWICE_PI + TWICE_PI) % TWICE_PI), TWICE_PI = 2 * Math.PI (LB:32); printed by OpenJDK 21
  const label = new Label('l-1', 'Kitchen', 1, 2);
  const heard = events(label);
  const angles = [[-1, 5.2831855], [7, 0.7168147], [Math.fround(-Math.PI / 2), 4.712389], [100, 5.7522206],
    [Math.fround(2 * Math.PI), 1.7484555E-7]];
  for (const [angle, expected] of angles) {
    label.setAngle(angle);
    assert.equal(Math.fround(label.getAngle()), Math.fround(expected), `setAngle(${angle})`);
  }
  assert.deepEqual(heard.map(([name]) => name), ['ANGLE', 'ANGLE', 'ANGLE', 'ANGLE', 'ANGLE']);
  assert.equal(heard[0][1], 0);
  assert.equal(Math.fround(heard[0][2]), Math.fround(5.2831855));
  label.setAngle(0);
  label.setAngle(-0); // (-0 % TWICE_PI + TWICE_PI) % TWICE_PI is 0: printed by OpenJDK 21
  label.setAngle(0);
  assert.equal(heard.length, 6);
  assert.ok(Object.is(label.getAngle(), 0));
});

test('Label.setPitch keeps a pitch between 0 and 2 PI, keeps null, and fires PITCH when it changes', () => {
  // LB:262-273: a non-null pitch becomes (float)((pitch % TWICE_PI + TWICE_PI) % TWICE_PI); printed by OpenJDK 21
  const label = new Label('l-1', 'Kitchen', 1, 2);
  const heard = events(label);
  label.setPitch(null);
  assert.deepEqual(heard, []);
  label.setPitch(-1);
  assert.equal(Math.fround(label.getPitch()), Math.fround(5.2831855));
  label.setPitch(7);
  assert.equal(Math.fround(label.getPitch()), Math.fround(0.7168147));
  label.setPitch(0);
  label.setPitch(0);
  assert.equal(label.getPitch(), 0);
  label.setPitch(null);
  label.setPitch(null);
  assert.equal(label.getPitch(), null);
  assert.deepEqual(heard.map(([name, oldValue, newValue]) => [name, oldValue === null ? null : Math.fround(oldValue),
    newValue === null ? null : Math.fround(newValue)]), [
    ['PITCH', null, Math.fround(5.2831855)], ['PITCH', Math.fround(5.2831855), Math.fround(0.7168147)],
    ['PITCH', Math.fround(0.7168147), 0], ['PITCH', 0, null]]);
});

test('Label.setAngle and setPitch store the float Java casts the angle to (LB:238, 265, defects 260 and 261)', () => {
  // LB:238, 265: (float)((angle % TWICE_PI + TWICE_PI) % TWICE_PI). Printed by OpenJDK 21: setAngle(-1.5f) then setAngle(4.7831855f),
  // setPitch(7.5f) then setPitch(1.2168146f): angle 4.7831855, pitch 1.2168146, the events [ANGLE 0.0 -> 4.7831855, PITCH null ->
  // 1.2168146] (the same float again is silent)
  const label = new Label('l-1', 'Kitchen', 1, 2);
  const heard = events(label);
  label.setAngle(-1.5);
  label.setAngle(Math.fround(4.7831855));
  label.setPitch(7.5);
  label.setPitch(Math.fround(1.2168146));
  assert.equal(label.getAngle(), Math.fround(4.7831855));
  assert.equal(label.getPitch(), Math.fround(1.2168146));
  assert.deepEqual(heard.map(([name, oldValue, newValue]) => [name, oldValue, newValue]),
    [['ANGLE', 0, Math.fround(4.7831855)], ['PITCH', null, Math.fround(1.2168146)]]);
});

test('Label.getGroundElevation adds the elevation of its level to its own', () => {
  // LB:132-138; printed by OpenJDK 21
  const label = new Label('l-1', 'Kitchen', 10, 20);
  label.setElevation(100);
  assert.equal(label.getGroundElevation(), 100);
  label.setLevel(new Level('lv-1', 'Ground', 0, 12, 250));
  assert.equal(label.getGroundElevation(), 100);
  label.setElevation(251);
  label.setLevel(new Level('lv-2', 'Up', 250, 12, 250));
  assert.equal(label.getGroundElevation(), 501);
});

test('Label.isAtLevel is true at its own level, at a level of the same elevation with a greater index, or one its elevation reaches', () => {
  // LB:302-315; printed by OpenJDK 21
  const ground = new Level('g', 'Ground', 0, 12, 250);
  ground.setElevationIndex(0);
  const ground2 = new Level('g2', 'Ground 2', 0, 12, 250);
  ground2.setElevationIndex(1);
  const up = new Level('up', 'Up', 250, 12, 250);
  const label = new Label('l-1', 'Kitchen', 10, 20);
  assert.equal(label.isAtLevel(null), true); // this.level == level, both null
  assert.equal(label.isAtLevel(ground), false); // no level: false
  label.setLevel(ground);
  label.setElevation(100);
  assert.equal(label.isAtLevel(ground), true);
  assert.equal(label.isAtLevel(ground2), true); // same elevation, 0 < 1
  assert.equal(label.isAtLevel(up), false); // 0 + 100 > 250 is false
  assert.equal(label.isAtLevel(null), false);
  label.setElevation(250);
  assert.equal(label.isAtLevel(up), false); // 0 + 250 > 250 is false
  label.setElevation(251);
  assert.equal(label.isAtLevel(up), true);
  label.setLevel(ground2);
  assert.equal(label.isAtLevel(ground), false); // same elevation, 1 < 0 is false
  label.setLevel(up);
  assert.equal(label.isAtLevel(ground), false); // 250 < 0 is false
});

test('Label.getPoints returns its point', () => {
  // LB:321-323
  const label = new Label('l-1', 'Kitchen', 10, 20);
  assert.deepEqual(plain(label.getPoints()), [[10, 20]]);
  assert.notEqual(label.getPoints(), label.getPoints());
});

test('Label.intersectsRectangle is true when its point is in the rectangle, the far sides excluded', () => {
  // LB:330-335: Rectangle2D.Float(x0, y0, 0, 0), add(x1, y1), contains(x, y); printed by OpenJDK 21
  const label = new Label('l-1', 'Kitchen', 10, 20);
  assert.equal(label.intersectsRectangle(0, 0, 10, 30), false);
  assert.equal(label.intersectsRectangle(10, 20, 30, 40), true);
  assert.equal(label.intersectsRectangle(30, 40, 0, 0), true);
  assert.equal(label.intersectsRectangle(10, 20, 10, 20), false);
  assert.equal(label.intersectsRectangle(0, 0, 30, 20), false);
  assert.equal(label.intersectsRectangle(11, 0, 30, 40), false);
});

test('Label.containsPoint is true within the margin on both axes', () => {
  // LB:341-343: Math.abs(x - this.x) <= margin && Math.abs(y - this.y) <= margin; printed by OpenJDK 21
  const label = new Label('l-1', 'Kitchen', 10, 20);
  assert.equal(label.containsPoint(12, 18, 2), true);
  assert.equal(label.containsPoint(12.5, 20, 2), false);
  assert.equal(label.containsPoint(10, 20, 0), true);
  assert.equal(label.containsPoint(10, 23, 2), false);
});

test('Label.move moves its point and fires X then Y', () => {
  // LB:348-351: setX(getX() + dx); setY(getY() + dy)
  const label = new Label('l-1', 'Kitchen', 10, 20);
  const heard = events(label);
  label.move(5, -5);
  assert.equal(label.getX(), 15);
  assert.equal(label.getY(), 15);
  label.move(0, 0);
  assert.deepEqual(heard, [['X', 10, 15], ['Y', 20, 15]]);
});

test('Label.clone keeps the id and every field but the level, and tells none of the original\'s listeners', () => {
  // LB:357-361: (Label)super.clone(), then clone.level = null; HO:313-322: a field copy whose propertyChangeSupport is null
  const label = new Label('l-1', 'Kitchen', 10, 20);
  const style = new TextStyle(18);
  const level = new Level('lv-1', 'Ground', 0, 12, 250);
  label.setStyle(style);
  label.setColor(0xFF0000);
  label.setOutlineColor(0x0000FF);
  label.setAngle(1);
  label.setPitch(0.5);
  label.setElevation(30);
  label.setLevel(level);
  const heard = events(label);
  const clone = label.clone();
  assert.notEqual(clone, label);
  assert.ok(clone instanceof Label);
  assert.equal(clone.getId(), 'l-1');
  assert.equal(clone.getText(), 'Kitchen');
  assert.equal(clone.getX(), 10);
  assert.equal(clone.getY(), 20);
  assert.equal(clone.getStyle(), style);
  assert.equal(clone.getColor(), 0xFF0000);
  assert.equal(clone.getOutlineColor(), 0x0000FF);
  assert.equal(clone.getAngle(), 1);
  assert.equal(clone.getPitch(), 0.5);
  assert.equal(clone.getElevation(), 30);
  assert.equal(clone.getLevel(), null);
  assert.equal(label.getLevel(), level);
  clone.setText('Copy');
  assert.deepEqual(heard, []);
  assert.equal(label.getText(), 'Kitchen');
});

test('Label.isAtLevel adds its level elevation and its elevation in floats as Java does (defect 104)', () => {
  // LB:302-315: labelLevelElevation + this.elevation > levelElevation, a float sum (as Wall.java:723, defect 91). Printed by OpenJDK 21:
  // a label at elevation 250.3f on a level at 10.1f is not at a level at 10.1f + 250.3f (260.4f, the float sum; in doubles
  // 260.40000343...), and is at a level at 260.39f
  const lower = new Level('a', Math.fround(10.1), 12, 250);
  const upper = new Level('b', Math.fround(Math.fround(10.1) + Math.fround(250.3)), 12, 250);
  const label = new Label('t', 0, 0);
  label.setElevation(Math.fround(250.3));
  label.setLevel(lower);
  assert.equal(label.isAtLevel(upper), false);
  assert.equal(label.isAtLevel(new Level('c', Math.fround(260.39), 12, 250)), true);
});

test('Label.containsPoint subtracts in floats, as Java (defect 141)', () => {
  // LB:341-343: Math.abs(x - this.x) <= margin && Math.abs(y - this.y) <= margin, float differences. Printed by OpenJDK 21: the label at
  // (-2.9847293f, 422.81772f) contains (0.15209916f, 422.81772f) with a margin of 3.1368284f (x - this.x is the float 3.1368284)
  const label = new Label('t', Math.fround(-2.9847293), Math.fround(422.81772));
  assert.equal(label.containsPoint(Math.fround(0.15209916), Math.fround(422.81772), Math.fround(3.1368284)), true);
});

test('Label.intersectsRectangle tests the rectangle Java stores in floats (defect 214)', () => {
  // LB:330-335: new Rectangle2D.Float(x0, y0, 0, 0) then add(x1, y1), which stores (float) of the corner, the width and the height.
  // Printed by OpenJDK 21: Rectangle2D.Float(-1000, 2, 0, 0).add(1.0E-5f, 3) stores the width (float)(1.0E-5 + 1000) = 1000.0, so its
  // right side is at 0.0, left of the label's point at 5.0E-6. The corner 1.0E-4f gives the width 1000.0001 and a right side past it
  const label = new Label('t', Math.fround(5.0E-6), 2.5);
  assert.deepEqual([label.intersectsRectangle(-1000, 2, Math.fround(1.0E-5), 3),
    label.intersectsRectangle(-1000, 2, Math.fround(1.0E-4), 3)],
    [false, true]);
});

test('Label.getGroundElevation adds the level\'s elevation in floats, as Java does (defect 218)', () => {
  // LB:132-138: this.elevation + this.level.getElevation(), a float sum (an overflow, as defect 166 of HomePieceOfFurniture). Printed
  // by OpenJDK 21: a label 3.0E38 above a level at 3.0E38 has a ground elevation of Infinity
  const label = new Label('t', 0, 0);
  label.setElevation(Math.fround(3.0E38));
  label.setLevel(new Level('l', Math.fround(3.0E38), 12, 250));
  assert.equal(label.getGroundElevation(), Infinity);
});

test('Label.move stores the float sums Java stores (LB:348-351, defect 280)', () => {
  // LB:349-350: setX(getX() + dx), setY(getY() + dy), float sums. Printed by OpenJDK 21: new Label("t", 0.1f, 0.7f) moved by
  // (0.2f, 0.1f) is at (0.3, 0.8) (the double sums: 0.30000000447034836, 0.7999999895691872)
  const f = Math.fround;
  const label = new Label('t', f(0.1), f(0.7));
  label.move(f(0.2), f(0.1));
  assert.deepEqual([label.getX(), label.getY()], [f(0.3), f(0.8)]);
});

test('the float parameters of the constructors, the setters and move take the float of a double (Label.java:54-67, defect 327)', () => {
  // Label.java:54, :62 float x, y of the constructors, :100 :119 :154 setX, setY, setElevation (float), :236 setAngle (float) and :262
  // setPitch (Float), both cast (float)((a % TWICE_PI + TWICE_PI) % TWICE_PI) of the float given, :348 move(float, float).
  // 94.4 as a float is 94.4000015258789 (OpenJDK 21)
  const f = Math.fround;
  assert.equal(f(94.4), 94.4000015258789);
  const three = new Label('t', 94.4, 0.3);
  assert.deepEqual([three.getX(), three.getY()], [f(94.4), f(0.3)]);
  const four = new Label('id', 't', 94.4, 0.3);
  assert.deepEqual([four.getX(), four.getY()], [f(94.4), f(0.3)]);
  const label = new Label('t', 1, 2);
  const heard = events(label);
  for (const [setter, getter, value, name] of [['setX', 'getX', 94.4, 'X'], ['setY', 'getY', 0.3, 'Y'],
    ['setElevation', 'getElevation', 1 / 3, 'ELEVATION']]) {
    heard.length = 0;
    label[setter](value);
    assert.equal(label[getter](), f(value), setter);
    assert.deepEqual(heard.map((event) => event[0]), [name], setter);
    label[setter](value); // the double rounds to the float held: no change
    label[setter](f(value));
    assert.equal(heard.length, 1, setter);
  }
  // a double whose own remainder rounds to 1.7787328958511353 and its float's to 1.7787331342697144
  const TWO_PI = 2 * Math.PI;
  const double = -4.504452426494288;
  const expected = f((f(double) % TWO_PI + TWO_PI) % TWO_PI);
  assert.equal(expected, 1.7787331342697144);
  heard.length = 0;
  label.setAngle(double);
  label.setPitch(double);
  assert.deepEqual([label.getAngle(), label.getPitch()], [expected, expected]);
  label.setAngle(f(double)); // the float itself: the same angle, no change
  label.setPitch(f(double));
  assert.deepEqual(heard.map((event) => event[0]), ['ANGLE', 'PITCH']);
  label.setPitch(null); // a null Float stays null
  assert.equal(label.getPitch(), null);

  const moved = new Label('t', f(0.1), f(0.2));
  moved.move(0.2, 0.7);
  assert.deepEqual([moved.getX(), moved.getY()], [f(f(0.1) + f(0.2)), f(f(0.2) + f(0.7))]);
});

test('move takes the float of dx and dy before it adds: a double that is not a float moves as its float (Label.java:348, defect 327)', () => {
  // Label.java:348: float dx, dy added to float coordinates. Double-rounding witness: x = 1 + 2^-23, dx = 2^-24 - 2^-50, whose float is
  // 2^-24: Java's float sum x + 2^-24 is a tie that rounds to even, 1.000000238418579; the double sum x + dx rounds to 1.0000001192092896
  const x = 1 + 2 ** -23;
  const d = 2 ** -24 - 2 ** -50;
  assert.equal(Math.fround(x + Math.fround(d)), 1.000000238418579);
  assert.equal(Math.fround(x + d), 1.0000001192092896);
  const label = new Label('t', x, x);
  label.move(d, 0);
  assert.deepEqual([label.getX(), label.getY()], [1.000000238418579, x]);
  label.move(0, d);
  assert.equal(label.getY(), 1.000000238418579);
});
