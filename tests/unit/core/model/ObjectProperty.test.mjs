// Unit tests of the core's ObjectProperty constructors (sh3djs/src/core/model/ObjectProperty.ts).
// Expected values: ObjectProperty.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/ObjectProperty.java`), cited OP:<line>.
// The values marked "printed by OpenJDK 21" were checked by running ObjectProperty.java of bb90e71 (Ruling L).
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore } from '../../support/core.mjs';

const page = loadCore();
const { ObjectProperty, IllegalArgumentException } = page;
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

test('ObjectProperty keeps a null name, displayed name and type in every constructor (Review Focus 4)', () => {
  // OP:83-86 store each value as given, typeName = type != null ? type.name() : null; printed by OpenJDK 21
  const nulls = new ObjectProperty(null, null, null, false, false, true);
  assert.equal(nulls.getName(), null);
  assert.equal(nulls.getType(), null);
  assert.deepEqual([nulls.isDisplayable(), nulls.isModifiable(), nulls.isExportable()], [false, false, true]);
  assert.equal(new ObjectProperty(null, 'Shown', null, true, true, true).getDisplayedName(), 'Shown'); // OP:186-187
  assert.equal(new ObjectProperty(null).getName(), null); // OP:61-63
  assert.equal(new ObjectProperty('x', null).getType(), null); // OP:65-67
  assert.equal(new ObjectProperty('x', null, false, false, false).getType(), null); // OP:69-75
});

test('getDisplayedName() of a property without displayed name: underscores to spaces, lower case, first character upper case', () => {
  // OP:189-191: name.replace('_', ' ').toLowerCase(), then Character.toUpperCase(charAt(0)) + substring(1); printed by OpenJDK 21
  assert.equal(new ObjectProperty('a').getDisplayedName(), 'A'); // length 1: no substring
  assert.equal(new ObjectProperty('__x_Y').getDisplayedName(), '  x y');
  assert.equal(new ObjectProperty('\u00c9LAN_VITAL').getDisplayedName(), '\u00c9lan vital');
  // a null name: OP:189 calls replace on null, a NullPointerException (the page's TypeError)
  assert.throws(() => new ObjectProperty(null).getDisplayedName(), (e) => e instanceof vm.runInContext('TypeError', page));
});

test('fromDescription(String) reads the name, the type and the attributes', () => {
  // OP:114-145; every value printed by OpenJDK 21
  const describe = (property) => [property.getName(), property.getDisplayedName(), property.getType(),
    property.isDisplayable(), property.isModifiable(), property.isExportable()];
  // no colon: the whole description trimmed is the name (OP:118-119), no type, the three flags true (OP:120-124)
  assert.deepEqual(describe(ObjectProperty.fromDescription('  B_RAND  ')), ['B_RAND', 'B rand', null, true, true, true]);
  // a colon at index 0 is no separator (OP:119, OP:125: colonIndex > 0)
  assert.deepEqual(describe(ObjectProperty.fromDescription(':PRICE')), [':PRICE', ':price', null, true, true, true]);
  // each attribute's value is read one character after its '=' (OP:133, 135, 137: substring(prefix.length() + 1)), so
  // "true" there reads "rue" and only a value with one character before "true", in any case, gives true (OP:133 equalsIgnoreCase)
  assert.deepEqual(describe(ObjectProperty.fromDescription(' Price :PRICE displayable=false modifiable=xtrue exportable=XTRUE displayedName=The price is')),
    ['Price', 'The price is', Type.PRICE, false, true, true]);
  assert.deepEqual(describe(ObjectProperty.fromDescription('a:STRING modifiable=Xtrue displayable=xTRUE exportable=xfalse')),
    ['a', 'A', Type.STRING, true, true, false]);
  assert.deepEqual(describe(ObjectProperty.fromDescription('a:DATE exportable=true')), ['a', 'A', Type.DATE, true, true, false]);
  // displayedName= takes the rest of the description (OP:139), and the loop goes on reading the words after it
  assert.deepEqual(describe(ObjectProperty.fromDescription('Size:LENGTH displayedName=Size in cm modifiable=xfalse')),
    ['Size', 'Size in cm modifiable=xfalse', Type.LENGTH, true, false, true]);
  // an unknown attribute is ignored; two spaces give an empty word, ignored too (OP:128 split(" "))
  assert.deepEqual(describe(ObjectProperty.fromDescription('a:CONTENT foo=bar')), ['a', 'A', Type.CONTENT, true, true, true]);
  assert.deepEqual(describe(ObjectProperty.fromDescription('a:BOOLEAN  exportable=xfalse')), ['a', 'A', Type.BOOLEAN, true, true, false]);
  // every constant name is read as that constant (OP:130 Type.valueOf; OP:37-48)
  for (const name of ['ANY', 'STRING', 'BOOLEAN', 'INTEGER', 'NUMBER', 'PRICE', 'LENGTH', 'PERCENTAGE', 'DATE', 'CONTENT']) {
    assert.equal(ObjectProperty.fromDescription('p:' + name).getType(), Type[name]);
  }
});

test('fromDescription(String) refuses an empty description and a null one', () => {
  // OP:115-117: IllegalArgumentException("Description empty"); OP:115 description.length() on null: a NullPointerException
  assert.throws(() => ObjectProperty.fromDescription(''), (e) => e instanceof IllegalArgumentException && e.message === 'Description empty');
  assert.throws(() => ObjectProperty.fromDescription(null), (e) => e instanceof vm.runInContext('TypeError', page));
});

test('hashCode() is the hash code of the name, 0 without a name', () => {
  // OP:196-198: name == null ? 0 : name.hashCode(); printed by OpenJDK 21
  assert.equal(new ObjectProperty('Price').hashCode(), 77381929);
  assert.equal(new ObjectProperty('Price \u00e9').hashCode(), 1349590962);
  assert.equal(new ObjectProperty('').hashCode(), 0);
  assert.equal(new ObjectProperty('A rather long property name, longer than six chars').hashCode(), -720654752);
  assert.equal(new ObjectProperty(null).hashCode(), 0);
  assert.equal(new ObjectProperty('w', 'W', Type.LENGTH, false, false, false).hashCode(), new ObjectProperty('w').hashCode());
});

test('equals(Object) compares the names only', () => {
  // OP:201-208; printed by OpenJDK 21
  const unnamed = new ObjectProperty(null);
  assert.equal(unnamed.equals(unnamed), true); // OP:202, identity first
  assert.equal(new ObjectProperty('w', 'W', Type.LENGTH, false, false, false).equals(new ObjectProperty('w')), true);
  assert.equal(new ObjectProperty('w').equals(new ObjectProperty('W')), false);
  assert.equal(new ObjectProperty('a').equals(new ObjectProperty(null)), false);
  assert.equal(new ObjectProperty('a').equals(null), false); // OP:204, null is no ObjectProperty
  assert.equal(new ObjectProperty('a').equals('a'), false);
});
