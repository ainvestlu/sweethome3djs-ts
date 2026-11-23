// Unit tests of the core's Label constructors (sh3djs/src/core/model/Label.ts).
// Expected values: Label.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/Label.java`), cited LB:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';

const { Label } = loadCore();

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
