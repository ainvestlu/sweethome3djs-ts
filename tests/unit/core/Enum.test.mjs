// Unit tests of the java.lang.Enum bridge of the page, sh3djs/src/bridges/Enums.ts (Enums.valueOf on a TypeScript numeric enum).
// Expected values: java.lang.Enum.valueOf(Class, String) ("Returns the enum constant of the specified enum class with the specified
// name. The name must match exactly an identifier used to declare an enum constant"; IllegalArgumentException "No enum constant
// <canonical name>.<name>" for any other name, NullPointerException "Name is null" for null), printed by OpenJDK 21.0.13 on the
// enums ObjectProperty.Type, AspectRatio and TextStyle.Alignment of bb90e71 (`Enum.valueOf(ObjectProperty.Type.class, "PRICE")`...).
// A TypeScript numeric enum holds each constant under its name (its ordinal, a number) and the reverse entry under the ordinal
// (`Type["5"]` is "PRICE"); a namespace merged with it adds its own members (`AspectRatio.__class`).
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore } from '../support/core.mjs';

const page = loadCore();
const { Enums, ObjectProperty, AspectRatio, TextStyle, IllegalArgumentError } = page;
const PageTypeError = vm.runInContext('TypeError', page); // the page's TypeError (its own realm)
const TYPE = 'com.eteks.sweethome3d.model.ObjectProperty.Type';
const noConstant = (message) => (e) => e instanceof IllegalArgumentError && e.message === message;

test('Enum.valueOf returns the constant of the given name (java.lang.Enum.valueOf)', () => {
  // printed by OpenJDK 21: ANY ordinal 0, PRICE 5, CONTENT 9; FREE_RATIO 0, RATIO_4_3 2, SQUARE_RATIO 7; LEFT 0, CENTER 1, RIGHT 2
  assert.equal(Enums.valueOf(ObjectProperty.Type, TYPE, 'ANY'), ObjectProperty.Type.ANY);
  assert.equal(Enums.valueOf(ObjectProperty.Type, TYPE, 'PRICE'), 5);
  assert.equal(Enums.valueOf(ObjectProperty.Type, TYPE, 'CONTENT'), 9);
  assert.equal(Enums.valueOf(AspectRatio, 'com.eteks.sweethome3d.model.AspectRatio', 'FREE_RATIO'), 0);
  assert.equal(Enums.valueOf(AspectRatio, 'com.eteks.sweethome3d.model.AspectRatio', 'RATIO_4_3'), 2);
  assert.equal(Enums.valueOf(AspectRatio, 'com.eteks.sweethome3d.model.AspectRatio', 'SQUARE_RATIO'), 7);
  for (const [name, ordinal] of [['LEFT', 0], ['CENTER', 1], ['RIGHT', 2]]) {
    assert.equal(Enums.valueOf(TextStyle.Alignment, 'com.eteks.sweethome3d.model.TextStyle.Alignment', name), ordinal);
  }
});

test('Enum.valueOf throws IllegalArgumentException for any other name (java.lang.Enum.valueOf)', () => {
  // printed by OpenJDK 21: case counts; an ordinal, a member of Object.prototype or of the enum's namespace is no constant
  for (const name of ['price', 'Price', '0', '9', '', ' PRICE', 'toString', 'constructor', '__proto__', 'hasOwnProperty', 'valueOf']) {
    assert.throws(() => Enums.valueOf(ObjectProperty.Type, TYPE, name), noConstant('No enum constant ' + TYPE + '.' + name), name);
  }
  for (const name of ['__class', '_$wrappers', '7', 'ratio_4_3']) {
    assert.throws(() => Enums.valueOf(AspectRatio, 'com.eteks.sweethome3d.model.AspectRatio', name),
      noConstant('No enum constant com.eteks.sweethome3d.model.AspectRatio.' + name), name);
  }
  for (const name of ['1', 'Alignment']) {
    assert.throws(() => Enums.valueOf(TextStyle.Alignment, 'com.eteks.sweethome3d.model.TextStyle.Alignment', name),
      noConstant('No enum constant com.eteks.sweethome3d.model.TextStyle.Alignment.' + name), name);
  }
});

test('Enum.valueOf throws a NullPointerException for a null name (java.lang.Enum.valueOf)', () => {
  // printed by OpenJDK 21: java.lang.NullPointerException: Name is null, for ObjectProperty.Type and AspectRatio
  assert.throws(() => Enums.valueOf(ObjectProperty.Type, TYPE, null), (e) => e instanceof PageTypeError && e.message === 'Name is null');
  assert.throws(() => Enums.valueOf(AspectRatio, 'com.eteks.sweethome3d.model.AspectRatio', null),
    (e) => e instanceof PageTypeError && e.message === 'Name is null');
});
