// Unit tests of the core's ObjectProperty constructors (sh3djs/src/core/model/ObjectProperty.ts).
// Expected values: ObjectProperty.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/ObjectProperty.java`), cited OP:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';

const { ObjectProperty } = loadCore();
const { Type } = ObjectProperty;

test('ObjectProperty(String) has no type and is displayable, modifiable and exportable', () => {
  // OP:61-63: this(name, null) -> OP:65-67: this(name, null, type, true, true, true) -> OP:77-90
  const property = new ObjectProperty('Brand');
  assert.equal(property.getName(), 'Brand'); // OP:150
  // no displayed name was given: OP:185-193 derives it from the name, underscores to spaces, lower case, first letter upper case
  assert.equal(property.getDisplayedName(), 'Brand');
  assert.equal(new ObjectProperty('BRAND_NAME').getDisplayedName(), 'Brand name');
  assert.equal(property.getType(), null); // OP:157; OP:86 typeName = type != null ? ... : null
  assert.equal(property.isDisplayable(), true); // OP:164
  assert.equal(property.isModifiable(), true); // OP:171
  assert.equal(property.isExportable(), true); // OP:178
});

test('ObjectProperty(String, Type) keeps the type, derives the displayed name and has the three flags true', () => {
  // OP:65-67
  const property = new ObjectProperty('Price', Type.PRICE);
  assert.equal(property.getName(), 'Price');
  assert.equal(property.getType(), Type.PRICE);
  assert.equal(property.getDisplayedName(), 'Price'); // OP:185-193, derived from the name
  assert.deepEqual([property.isDisplayable(), property.isModifiable(), property.isExportable()], [true, true, true]);
});

test('ObjectProperty(String, Type, 3 booleans) passes true, true, true on whatever the booleans are', () => {
  // OP:69-75: the Java constructor takes displayable, modifiable and exportable but calls this(name, null, type, true, true, true):
  // the booleans are ignored. The conversion keeps that.
  const property = new ObjectProperty('Width', Type.LENGTH, false, false, false);
  assert.equal(property.getName(), 'Width');
  assert.equal(property.getType(), Type.LENGTH);
  assert.equal(property.getDisplayedName(), 'Width'); // OP:185-193, derived from the name
  assert.deepEqual([property.isDisplayable(), property.isModifiable(), property.isExportable()], [true, true, true]);
});

test('ObjectProperty(String, String, Type, 3 booleans) keeps the displayed name, the type and the three flags', () => {
  // OP:77-90 stores each value as given
  const property = new ObjectProperty('width', 'The width', Type.NUMBER, false, true, false);
  assert.equal(property.getName(), 'width');
  assert.equal(property.getDisplayedName(), 'The width');
  assert.equal(property.getType(), Type.NUMBER);
  assert.equal(property.isDisplayable(), false);
  assert.equal(property.isModifiable(), true);
  assert.equal(property.isExportable(), false);
});
