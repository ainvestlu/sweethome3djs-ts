// Unit tests of the core's ObjectProperty constructors (sh3djs/src/core/model/ObjectProperty.ts).
// Expected values: ObjectProperty.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/ObjectProperty.java`), cited OP:<line>.
// The values marked "printed by OpenJDK 21" were checked by running ObjectProperty.java of bb90e71 (Ruling L).
// DefaultFurnitureCatalog.java at bb90e71 (sh3d/src/com/eteks/sweethome3d/io/), cited DFC:<line>, for the page's catalog reader
// sh3djs/src/DefaultFurnitureCatalog.js, loaded read-only (PF-7).
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore, pageArray } from '../../support/core.mjs';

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

test('fromDescription(String) refuses a type that is no constant name of Type (defect 43)', () => {
  // OP:130: Type.valueOf(attributes[0]) throws IllegalArgumentException for any other text, the names of the
  // prototype's members and the ordinals included; printed by OpenJDK 21
  for (const type of ['FOO', 'price', '0', '9', 'toString', 'constructor', '__proto__', 'hasOwnProperty', 'valueOf', 'PRICE,']) {
    assert.throws(() => ObjectProperty.fromDescription('a:' + type), (e) => e instanceof IllegalArgumentException
      && e.message === 'No enum constant com.eteks.sweethome3d.model.ObjectProperty.Type.' + type, type);
  }
  // nothing after the colon: split(" ") of "" gives [""] (OP:128-129), and valueOf("") throws
  for (const description of ['a:', 'a: ', 'a:   ']) {
    assert.throws(() => ObjectProperty.fromDescription(description), (e) => e instanceof IllegalArgumentException
      && e.message === 'No enum constant com.eteks.sweethome3d.model.ObjectProperty.Type.', JSON.stringify(description));
  }
});

test('fromDescription(String) trims as java.lang.String.trim does: the characters up to U+0020, and only those (defect 44)', () => {
  // OP:119 and OP:128 call String.trim(), which removes the characters <= ' ' at both ends; printed by OpenJDK 21
  const read = (description) => {
    const property = ObjectProperty.fromDescription(description);
    return [property.getName(), property.getDisplayedName(), property.getType()];
  };
  assert.deepEqual(read('\u0001name\u0002:PRICE'), ['name', 'Name', Type.PRICE]);
  assert.deepEqual(read('name: \u0001PRICE'), ['name', 'Name', Type.PRICE]);
  assert.deepEqual(read('name:PRICE\u001f'), ['name', 'Name', Type.PRICE]);
  assert.deepEqual(read('\u0000a\u0000:\u0000STRING\u0000'), ['a', 'A', Type.STRING]);
  assert.deepEqual(read('\tname\n'), ['name', 'Name', null]);
  // other white space stays
  assert.deepEqual(read('\u00a0name:PRICE'), ['\u00a0name', '\u00a0name', Type.PRICE]);
  assert.deepEqual(read('name\u00a0:PRICE'), ['name\u00a0', 'Name\u00a0', Type.PRICE]);
  assert.deepEqual(read('\u2003name:PRICE'), ['\u2003name', '\u2003name', Type.PRICE]);
  assert.deepEqual(read('\ufeffname'), ['\ufeffname', '\ufeffname', null]);
  assert.deepEqual(read('\u3000x'), ['\u3000x', '\u3000x', null]);
  assert.deepEqual(read('name:PRICE \u00a0'), ['name', 'Name', Type.PRICE]); // the word "\u00a0" is no attribute
});

test('fromDescription(String) refuses an attribute with nothing after its "=" (defect 45)', () => {
  // OP:133, 135, 137: substring(prefix.length() + 1) on a word of prefix.length() characters throws
  // StringIndexOutOfBoundsException (java.lang.String.substring(int)); printed by OpenJDK 21
  const outOfBounds = (message) => (e) => e.message === message
    && e.__classes.includes('java.lang.StringIndexOutOfBoundsException') && e.__classes.includes('java.lang.IndexOutOfBoundsException');
  assert.throws(() => ObjectProperty.fromDescription('a:PRICE displayable='), outOfBounds('Range [13, 12) out of bounds for length 12'));
  assert.throws(() => ObjectProperty.fromDescription('a:PRICE modifiable='), outOfBounds('Range [12, 11) out of bounds for length 11'));
  assert.throws(() => ObjectProperty.fromDescription('a:PRICE exportable='), outOfBounds('Range [12, 11) out of bounds for length 11'));
  // one character after the "=": substring at the end, the empty string, not "true"
  const flags = (property) => [property.isDisplayable(), property.isModifiable(), property.isExportable()];
  assert.deepEqual(flags(ObjectProperty.fromDescription('a:PRICE displayable=x')), [false, true, true]);
  assert.deepEqual(flags(ObjectProperty.fromDescription('a:PRICE modifiable=x')), [true, false, true]);
  assert.deepEqual(flags(ObjectProperty.fromDescription('a:PRICE exportable=x')), [true, true, false]);
  // displayedName= takes no substring of the word (OP:139): an empty displayed name
  assert.equal(ObjectProperty.fromDescription('a:PRICE displayedName=').getDisplayedName(), '');
});

test('getDisplayedName() upper-cases the first character as java.lang.Character.toUpperCase(char) does: one character (defect 54)', () => {
  // OP:190: Character.toUpperCase(displayedName.charAt(0)), the simple case mapping of one UTF-16 code unit, never several
  // characters; printed by OpenJDK 21
  const expected = [
    ['\u00dfeta', '\u00dfeta'], // ß has no one-character upper case: unchanged (String.toUpperCase gives "SS")
    ['\u0149a', '\u0149a'], ['\ufb01ne', '\ufb01ne'], // likewise ŉ and the ligature fi
    ['\u1fb3x', '\u1fbcx'], ['\u1fc3', '\u1fcc'], ['\u1ff3', '\u1ffc'], // a Greek letter with ypogegrammeni: its titlecase letter
    ['\u1f80', '\u1f88'], ['\u1f88', '\u1f88'], ['\u1f97', '\u1f9f'], ['\u1fa7', '\u1faf'],
    ['\u0345', '\u0399'], ['\u00e9', '\u00c9'], ['\u00ff', '\u0178'], ['\u01c6x', '\u01c4x'], ['\u01c5', '\u01c4'],
    ['\u0131', 'I'], ['\u0130x', 'I\u0307x'], ['SS', 'Ss'],
    ['\ud801\udc28x', '\ud801\udc28x'], // charAt(0) is a high surrogate: unchanged
  ];
  for (const [name, displayedName] of expected) {
    assert.equal(new ObjectProperty(name).getDisplayedName(), displayedName, JSON.stringify(name));
  }
});

test('getDisplayedName() of an empty name throws StringIndexOutOfBoundsException (defect 55)', () => {
  // OP:190: "".charAt(0) throws StringIndexOutOfBoundsException (java.lang.String.charAt); printed by OpenJDK 21, also for the
  // empty names fromDescription reads from " " and " :PRICE" (OP:119)
  const outOfBounds = (e) => e.message === 'Index 0 out of bounds for length 0'
    && e.__classes.includes('java.lang.StringIndexOutOfBoundsException') && e.__classes.includes('java.lang.IndexOutOfBoundsException');
  assert.throws(() => new ObjectProperty('').getDisplayedName(), outOfBounds);
  assert.throws(() => ObjectProperty.fromDescription(' ').getDisplayedName(), outOfBounds);
  assert.throws(() => ObjectProperty.fromDescription(' :PRICE').getDisplayedName(), outOfBounds);
});

test('equals(Object) of a property without name throws a NullPointerException for another property (defect 56)', () => {
  // OP:205: this.name.equals(...) on a null name; printed by OpenJDK 21
  const PageTypeError = vm.runInContext('TypeError', page);
  const npe = (e) => e instanceof PageTypeError && e.message === 'Cannot invoke "String.equals(Object)" because "this.name" is null';
  assert.throws(() => new ObjectProperty(null).equals(new ObjectProperty('a')), npe);
  assert.throws(() => new ObjectProperty(null).equals(new ObjectProperty(null)), npe);
  // OP:202-204: identity first, and null or another class is no ObjectProperty
  const unnamed = new ObjectProperty(null);
  assert.equal(unnamed.equals(unnamed), true);
  assert.equal(unnamed.equals(null), false);
  assert.equal(unnamed.equals('a'), false);
});

test('DefaultFurnitureCatalog reads an additional property type as Type.valueOf does, else no type (DFC:718-727) (defect 57)', () => {
  // DFC:718-727: type = ObjectProperty.Type.valueOf(key.substring(colonIndex + 1)), an IllegalArgumentException ignored (type
  // null), then new ObjectProperty(propertyName, type). Type.valueOf takes the name of a constant only (OP:130, java.lang.Enum.valueOf;
  // printed by OpenJDK 21: tests/unit/core/Enum.test.mjs)
  const catalogPage = loadCore({ application: ['CoreTools.js', 'DefaultFurnitureCatalog.js'] });
  const catalog = new catalogPage.DefaultFurnitureCatalog(pageArray(catalogPage, []), 'test://furniture/');
  const resource = pageArray(catalogPage, [{
    'id#1': 'p', 'cost#1:PRICE': '10', 'size#1:LENGTH': '1', 'zero#1:0': 'a', 'nine#1:9': 'b', 'lower#1:price': 'c',
    'method#1:toString': 'd', 'ctor#1:constructor': 'e', 'empty#1:': 'f', 'none#1': 'g',
  }]);
  const properties = catalog.getCatalogAdditionalProperties(resource)['1'];
  const types = Object.fromEntries(Object.keys(properties).map((key) => [properties[key].getName(), properties[key].getType()]));
  assert.deepEqual(types, {
    cost: Type.PRICE, size: Type.LENGTH, zero: null, nine: null, lower: null, method: null, ctor: null, empty: null, none: null,
  });
});

test('getDisplayedName() of a property without name nor displayed name throws Java\'s NullPointerException', () => {
  // OP:189: this.name.replace('_', ' ') on a null name; printed by OpenJDK 21
  const PageTypeError = vm.runInContext('TypeError', page);
  assert.throws(() => new ObjectProperty(null).getDisplayedName(), (e) => e instanceof PageTypeError
    && e.message === 'Cannot invoke "String.replace(char, char)" because "this.name" is null');
});
