// Unit tests of the core's XMLWriter (sh3djs/src/core/io/XMLWriter.ts) against the Java it was converted from.
// Expected values: XMLWriter.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/io/XMLWriter.java`), cited XW:<line>.
// The constructor is @Replace'd by upstream's JS edition (adapter SweetHome3DJSweetAdapter.java:309-313, `this.out = out; this.out.write(
// "<?xml version='1.0'?>\n")`): it takes the page's StringWriter (core.js) instead of an OutputStream.
//
// A JS number cannot say whether it stands for a Java int, long or float, so the overloaded names reach one branch per argument
// count (the audit lists them: writeLongAttribute(String,long) reaches the Long variant, writeFloatAttribute(String,float) the
// Float one); the values below are the ones both Java overloads write the same way. Both write Float.toString of the float, a whole
// value "5.0": upstream's edition wrote the JS number's own text ("5", "0.30000000447034836"), which defect 251 replaced by the
// Float.toString bridge of src/core.js (the io wave's Task 5, ruling P5-C).
//
// The values "printed by OpenJDK 21" come from XMLWriter.java at bb90e71 compiled with -g and run by a probe whose subclass of
// XMLWriter swaps FilterWriter's protected `out` for a java.io.StringWriter, as the adapter's constructor writes to the page's
// StringWriter: the probe prints the characters XMLWriter writes (a character outside printable ASCII as \uXXXX, as the strings below
// write it) or the exception's class and message, then what was written before it. In Java those characters then go through the
// UTF-8 OutputStreamWriter of the constructor (XW:42), which writes a lone surrogate as '?' (bytes printed: `F0 9F 98 80 7C 3F 7C 3F`
// for "\uD83D\uDE00|\uD800|\uDC00"); in the JS edition the page encodes the StringWriter's text when it zips it (HomeRecorder.js), so
// that step is not XMLWriter's.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore, pageArray } from '../../support/core.mjs';

const page = loadCore({ application: ['CoreTools.js'] });
const { XMLWriter, StringWriter, IndexOutOfBoundsException } = page;
const { BigDecimal } = page.java.math;
const PageTypeError = vm.runInContext('TypeError', page); // the page's TypeError (its own realm)

const HEADER = "<?xml version='1.0'?>\n";

/** A writer with an open element <e>, and what it has written so far. */
function open() {
  const out = new StringWriter();
  const writer = new XMLWriter(out);
  writer.writeStartElement('e');
  return { out, writer };
}

test('XMLWriter(OutputStream) writes the XML declaration to its output (XW:41-44, adapter @Replace)', () => {
  const out = new StringWriter();
  const writer = new XMLWriter(out);
  assert.equal(out.toString(), HEADER);
  assert.equal(writer.out, out);
});

test('writeAttribute(String, String) writes the attribute in single quotes with the entities replaced (XW:93-95, 217-219)', () => {
  const { out, writer } = open();
  writer.writeAttribute('a', "x&y<z'w\"v\nu");
  // XW:217-219: & < ' " and the line feed
  assert.equal(out.toString(), `${HEADER}<e a='x&amp;y&lt;z&apos;w&quot;v&#10;u'`);
});

test('writeAttribute(String, String, String) skips a value equal to the default (XW:101-107)', () => {
  const { out, writer } = open();
  writer.writeAttribute('same', 'x', 'x');
  writer.writeAttribute('differs', 'x', 'y');
  writer.writeAttribute('nulls', null, null); // XW:102: (value != null || value != defaultValue) is false for two nulls
  writer.writeAttribute('vsnull', 'x', null); // XW:103: !value.equals(null)
  assert.equal(out.toString(), `${HEADER}<e differs='x' vsnull='x'`);
});

test('writeIntegerAttribute(String, int) writes the value (XW:112-114)', () => {
  const { out, writer } = open();
  writer.writeIntegerAttribute('a', 0);
  writer.writeIntegerAttribute('b', -12);
  assert.equal(out.toString(), `${HEADER}<e a='0' b='-12'`);
});

test('writeIntegerAttribute(String, int, int) skips the default value (XW:120-124)', () => {
  const { out, writer } = open();
  writer.writeIntegerAttribute('same', 5, 5);
  writer.writeIntegerAttribute('differs', 6, 5);
  assert.equal(out.toString(), `${HEADER}<e differs='6'`);
});

test('writeLongAttribute(String, long) writes the value, zero included (XW:130-132)', () => {
  const { out, writer } = open();
  writer.writeLongAttribute('a', 0);
  writer.writeLongAttribute('b', 1234567890123);
  assert.equal(out.toString(), `${HEADER}<e a='0' b='1234567890123'`);
});

test('writeLongAttribute(String, Long) writes the value and skips null (XW:138-142)', () => {
  const { out, writer } = open();
  writer.writeLongAttribute('none', null);
  writer.writeLongAttribute('some', 42);
  assert.equal(out.toString(), `${HEADER}<e some='42'`);
});

test('writeFloatAttribute(String, float) writes the value (XW:148-150)', () => {
  const { out, writer } = open();
  writer.writeFloatAttribute('a', 12.5);
  writer.writeFloatAttribute('b', -0.25);
  assert.equal(out.toString(), `${HEADER}<e a='12.5' b='-0.25'`);
});

test('writeFloatAttribute(String, float, float) skips the default value (XW:156-160)', () => {
  const { out, writer } = open();
  writer.writeFloatAttribute('same', 1.5, 1.5);
  writer.writeFloatAttribute('differs', 2.5, 1.5);
  assert.equal(out.toString(), `${HEADER}<e differs='2.5'`);
});

test('writeFloatAttribute(String, Float) writes the value and skips null (XW:166-170)', () => {
  const { out, writer } = open();
  writer.writeFloatAttribute('none', null);
  writer.writeFloatAttribute('some', 7.75);
  assert.equal(out.toString(), `${HEADER}<e some='7.75'`);
});

test('writeFloatAttribute writes Float.toString of the float nearest the value, and compares floats to the default (XW:148-170, defect 251)', () => {
  // Java's parameters are floats: a caller's double is rounded to the nearest float, then String.valueOf(float) (XW:149) or
  // Float.toString (XW:168) writes it; XW:157 compares the two floats. Printed by OpenJDK 21: writeFloatAttribute("whole", 5f),
  // ("tenth", (float)0.1), ("pi", (float)Math.PI), ("small", (float)1E-5), ("large", (float)1E7), ("negativeZero", -0f), ("nan",
  // Float.NaN), ("infinity", Float.NEGATIVE_INFINITY), ("third", (float)(2400.0 / 3600)), ("speed", (float)(2400.0 / 3600),
  // 2400f / 3600), ("zero", -0f, 0f), ("nanDefault", Float.NaN, Float.NaN), ("wholeDefault", 250f, 240f), ("boxed",
  // Float.valueOf(5f)), ("boxedTenth", Float.valueOf((float)0.1)), then writeEndElement:
  // <e whole='5.0' tenth='0.1' pi='3.1415927' small='1.0E-5' large='1.0E7' negativeZero='-0.0' nan='NaN' infinity='-Infinity'
  // third='0.6666667' nanDefault='NaN' wholeDefault='250.0' boxed='5.0' boxedTenth='0.1'/>
  const { out, writer } = open();
  writer.writeFloatAttribute('whole', 5);
  writer.writeFloatAttribute('tenth', 0.1);
  writer.writeFloatAttribute('pi', Math.PI);
  writer.writeFloatAttribute('small', 1E-5);
  writer.writeFloatAttribute('large', 1E7);
  writer.writeFloatAttribute('negativeZero', -0);
  writer.writeFloatAttribute('nan', NaN);
  writer.writeFloatAttribute('infinity', -Infinity);
  writer.writeFloatAttribute('third', 2400 / 3600);
  writer.writeFloatAttribute('speed', 2400 / 3600, Math.fround(2400 / 3600));
  writer.writeFloatAttribute('zero', -0, 0);
  writer.writeFloatAttribute('nanDefault', NaN, NaN);
  writer.writeFloatAttribute('wholeDefault', 250, 240);
  writer.writeFloatAttribute('boxed', 5);
  writer.writeFloatAttribute('boxedTenth', Math.fround(0.1));
  writer.writeEndElement();
  assert.equal(out.toString(), `${HEADER}<e whole='5.0' tenth='0.1' pi='3.1415927' small='1.0E-5' large='1.0E7' negativeZero='-0.0'`
    + " nan='NaN' infinity='-Infinity' third='0.6666667' nanDefault='NaN' wholeDefault='250.0' boxed='5.0' boxedTenth='0.1'/>");
});

test('write(int) writes the character as the text of the element, closing the start tag (XW:224-226, 205-212)', () => {
  const { out, writer } = open();
  writer.write(60); // '<': replaced by its entity (XW:211, 217-219)
  writer.write(65);
  writer.writeEndElement();
  // XW:205-211: the start tag is closed once, an element with text has no indentation before its end tag
  assert.equal(out.toString(), `${HEADER}<e>&lt;A</e>`);
});

test('write(char[], int, int) writes length characters from the offset (XW:231-233)', () => {
  const { out, writer } = open();
  writer.write(pageArray(page, ['a', '&', 'c', 'd']), 1, 2);
  writer.writeEndElement();
  assert.equal(out.toString(), `${HEADER}<e>&amp;c</e>`);
});

test('write(String, int, int) writes length characters from the offset (XW:238-240)', () => {
  const { out, writer } = open();
  writer.write('hello world', 6, 5);
  writer.writeEndElement();
  assert.equal(out.toString(), `${HEADER}<e>world</e>`);
});

// Review Focus 3: every kind of character a name, a description or a property may hold
const ALL = 'a&b<c>d\'e"f\ng\rh\ti\u0001j\u001Fk\u007Fl mñn€o😀p\uD800q\uDC00r￾s';
// XW:218: & < ' " and the line feed replaced; > , the carriage return, the tab, DEL and a non-BMP character (a surrogate pair) written as
// they are. The characters XML 1.0 refuses (U+0001, a lone surrogate, U+FFFE) are written as U+FFFD, where Java writes them raw:
// defect 587 (ruling F-A1), the amendment of this expected value
const ALL_ESCAPED = 'a&amp;b&lt;c>d&apos;e&quot;f&#10;g\rh\ti\uFFFDj\uFFFDk\u007Fl\u00A0mñn€o😀p\uFFFDq\uFFFDr\uFFFDs';

test('writeAttribute(String, String) escapes & < \' " and the line feed only, any other character XML 1.0 allows written as it is (XW:93-95, 217-219)', () => {
  const { out, writer } = open();
  writer.writeAttribute('name', ALL);
  // printed by OpenJDK 21: <e name='a&amp;b&lt;c>d&apos;e&quot;f&#10;g\u000Dh\u0009i\u0001j\u001Fk\u007Fl mñn€o😀p\uD800q\uDC00r￾s'
  assert.equal(out.toString(), `${HEADER}<e name='${ALL_ESCAPED}'`);
});

test('writeText(String) escapes the text as an attribute value is escaped (XW:205-212, 217-219)', () => {
  const { out, writer } = open();
  writer.writeText(ALL);
  writer.writeEndElement();
  // printed by OpenJDK 21: <e>a&amp;b&lt;c>d&apos;e&quot;f&#10;g\u000Dh ... r￾s</e>, the same escaping as the attribute
  assert.equal(out.toString(), `${HEADER}<e>${ALL_ESCAPED}</e>`);
});

test('writeAttribute(String, String, String) compares the value itself with the default, before escaping it (XW:101-107)', () => {
  const { out, writer } = open();
  writer.writeAttribute('n', ALL, ALL);
  writer.writeAttribute('m', ALL, 'x');
  // printed by OpenJDK 21: <e m='a&amp;b&lt;c>d&apos;e ... r￾s'
  assert.equal(out.toString(), `${HEADER}<e m='${ALL_ESCAPED}'`);
});

test('writeAttribute(String, String) and writeText(String) of a null text throw NullPointerException (XW:93-95, 205-212, 218)', () => {
  const attribute = open();
  // printed by OpenJDK 21: java.lang.NullPointerException: Cannot invoke "String.replace(java.lang.CharSequence,
  // java.lang.CharSequence)" because "s" is null; written: <e
  assert.throws(() => attribute.writer.writeAttribute('n', null), PageTypeError);
  assert.equal(attribute.out.toString(), `${HEADER}<e`);
  const text = open();
  // printed by OpenJDK 21: the same exception; written: <e> (XW:206-210 close the start tag first)
  assert.throws(() => text.writer.writeText(null), PageTypeError);
  assert.equal(text.out.toString(), `${HEADER}<e>`);
});

test('writeAttribute(String, String, String) of a null value and another default throws NullPointerException (XW:101-107)', () => {
  const { out, writer } = open();
  // printed by OpenJDK 21: java.lang.NullPointerException: Cannot invoke "String.equals(Object)" because "value" is null;
  // written: <e (XW:103: value.equals of a null value)
  assert.throws(() => writer.writeAttribute('n', null, 'x'), PageTypeError);
  assert.equal(out.toString(), `${HEADER}<e`);
});

test('write*Attribute of a null name write the name null (XW:93-200)', () => {
  const { out, writer } = open();
  writer.writeAttribute(null, 'v');
  writer.writeAttribute(null, 'v', 'w');
  writer.writeIntegerAttribute(null, 3);
  writer.writeIntegerAttribute(null, 3, 4);
  writer.writeLongAttribute(null, 5);
  writer.writeLongAttribute(null, 6);
  writer.writeFloatAttribute(null, 1.5);
  writer.writeFloatAttribute(null, 2.5, 0);
  writer.writeFloatAttribute(null, 3.5);
  writer.writeBigDecimalAttribute(null, new BigDecimal('7.5'));
  writer.writeBooleanAttribute(null, true, false);
  writer.writeColorAttribute(null, 0x12AB);
  // printed by OpenJDK 21 (writeLongAttribute(null, 5L), (null, Long.valueOf(6)), writeFloatAttribute(null, 1.5f), (null, 2.5f, 0f),
  // (null, Float.valueOf(3.5f)), new BigDecimal("7.5")): " " + null + "='" is "null='" (XW:94)
  assert.equal(out.toString(), `${HEADER}<e null='v' null='v' null='3' null='3' null='5' null='6' null='1.5' null='2.5' null='3.5' null='7.5' null='true' null='000012AB'`);
});

test('writeStartElement and writeEndElement nest the elements, indented two spaces a level, an empty one closed by /> (XW:49-77, 82-87)', () => {
  const out = new StringWriter();
  const writer = new XMLWriter(out);
  writer.writeStartElement('a');
  writer.writeAttribute('x', '1');
  writer.writeStartElement('b');
  writer.writeStartElement('c');
  writer.writeEndElement();
  writer.writeEndElement();
  writer.writeStartElement('d');
  writer.writeText('t');
  writer.writeEndElement();
  writer.writeEndElement();
  writer.writeStartElement('z'); // a second root: no element open, no indentation (XW:50)
  writer.writeEndElement();
  // printed by OpenJDK 21
  assert.equal(out.toString(), `${HEADER}<a x='1'>\n  <b>\n    <c/>\n  </b>\n  <d>t</d>\n</a><z/>`);
});

test('writeText(String) closes the start tag once; a child after the text is indented, and so is the end tag after it (XW:49-77, 205-212)', () => {
  const { out, writer } = open();
  writer.writeText('a');
  writer.writeText('b');
  writer.writeStartElement('f');
  writer.writeEndElement();
  writer.writeEndElement();
  // printed by OpenJDK 21
  assert.equal(out.toString(), `${HEADER}<e>ab\n  <f/>\n</e>`);
});

test('writeStartElement(String) of a null element writes the element null (XW:49-59, 65-77)', () => {
  const out = new StringWriter();
  const writer = new XMLWriter(out);
  writer.writeStartElement(null);
  writer.writeEndElement();
  // printed by OpenJDK 21: "<" + null (XW:55), then the popped null element closed (XW:68)
  assert.equal(out.toString(), `${HEADER}<null/>`);
});

test('writeText(String) and write(int) with no element open write the text alone (XW:205-212, 224-226)', () => {
  const out = new StringWriter();
  const writer = new XMLWriter(out);
  writer.writeText('t&');
  writer.write(60);
  // printed by OpenJDK 21
  assert.equal(out.toString(), `${HEADER}t&amp;&lt;`);
});

test('writeBigDecimalAttribute(String, BigDecimal) writes the value and skips null (XW:176-180)', () => {
  const { out, writer } = open();
  for (const value of ['12.5', '0.000001', '100', '-0', '-3.25']) {
    writer.writeBigDecimalAttribute('v', new BigDecimal(value));
  }
  writer.writeBigDecimalAttribute('none', null);
  // printed by OpenJDK 21 for new BigDecimal(<the same text>): BigDecimal.toString, plain from 10^-6 (XW:178); a BigDecimal has no
  // negative zero
  assert.equal(out.toString(), `${HEADER}<e v='12.5' v='0.000001' v='100' v='0' v='-3.25'`);
});

test('writeColorAttribute(String, Integer) writes eight upper case hexadecimal digits, a negative int as its two\'s complement, and skips null (XW:196-200)', () => {
  const { out, writer } = open();
  for (const color of [0, 0xFF, -1, -16777216, -2130771713, 2147483647, -2147483648]) {
    writer.writeColorAttribute('c', color);
  }
  writer.writeColorAttribute('none', null);
  // printed by OpenJDK 21 (the ints 0, 0xFF, -1, 0xFF000000, 0x80FF00FF, Integer.MAX_VALUE, Integer.MIN_VALUE): String.format("%08X")
  assert.equal(out.toString(), `${HEADER}<e c='00000000' c='000000FF' c='FFFFFFFF' c='FF000000' c='80FF00FF' c='7FFFFFFF' c='80000000'`);
});

test('writeBooleanAttribute(String, boolean, boolean) writes the value unless it is the default (XW:186-190)', () => {
  const { out, writer } = open();
  writer.writeBooleanAttribute('a', true, true);
  writer.writeBooleanAttribute('b', true, false);
  writer.writeBooleanAttribute('c', false, true);
  writer.writeBooleanAttribute('d', false, false);
  // printed by OpenJDK 21
  assert.equal(out.toString(), `${HEADER}<e b='true' c='false'`);
});

test('writeIntegerAttribute and writeLongAttribute write the extreme values (XW:112-142)', () => {
  const { out, writer } = open();
  writer.writeIntegerAttribute('a', -2147483648);
  writer.writeIntegerAttribute('b', 2147483647, 0);
  writer.writeIntegerAttribute('c', 0, 0);
  writer.writeLongAttribute('d', -9007199254740991);
  writer.writeLongAttribute('e', 9007199254740991);
  // printed by OpenJDK 21 (Integer.MIN_VALUE, (MAX_VALUE, 0), (-0, 0), -9007199254740991L, Long.valueOf(9007199254740991L))
  assert.equal(out.toString(), `${HEADER}<e a='-2147483648' b='2147483647' d='-9007199254740991' e='9007199254740991'`);
});

test('write(int) writes the char of the int\'s low 16 bits, a lone surrogate as U+FFFD (XW:224-226, defect 587)', () => {
  const { out, writer } = open();
  writer.write(0x10041);
  writer.write(-1);
  writer.write(38);
  writer.write(0xD83D);
  writer.write(0xDE00);
  writer.writeEndElement();
  // printed by OpenJDK 21: (char)c (XW:225), `A\uFFFF&amp;\uD83D\uDE00`; defect 587 writes U+FFFD for U+FFFF and for each half of the
  // pair, which two write(int) calls hand over one at a time (a pair in one text, writeText, stays a pair)
  assert.equal(out.toString(), `${HEADER}<e>A\uFFFD&amp;\uFFFD\uFFFD</e>`);
});

test('write(char[], int, int) and write(String, int, int) write the whole text, or nothing at the end (XW:231-240)', () => {
  const { out, writer } = open();
  const chars = pageArray(page, ['a', '&', 'c', 'd']);
  writer.write(chars, 0, 4);
  writer.write(chars, 4, 0);
  writer.write(chars, 0, 0);
  writer.write('hello world', 0, 11);
  writer.write('hello world', 11, 0);
  writer.write('hello world', 0, 0);
  writer.writeEndElement();
  // printed by OpenJDK 21: a&amp;cd, then nothing for each empty range (the start tag closed by the first, XW:206-210)
  assert.equal(out.toString(), `${HEADER}<e>a&amp;cdhello world</e>`);
});

test('write(char[], int, int) and write(String, int, int) of null throw NullPointerException and write nothing (XW:231-240)', () => {
  const { out, writer } = open();
  // printed by OpenJDK 21: write((char[])null, 0, 0) throws java.lang.NullPointerException: Cannot read the array length because
  // "value" is null, write((String)null, 0, 0) Cannot invoke "String.substring(int, int)" because "str" is null; written: <e for
  // both. A JS null has no type: both are this one call, which reads the length of the null in the JS runtime, so the page's
  // TypeError carries V8's own message, not Java's (a runtime limit, like the message of getId's NullPointerException). The
  // message is matched by /null/, not by its full text, which differs between Node versions (ruling T7-1)
  assert.throws(() => writer.write(null, 0, 0), (e) => e instanceof PageTypeError && /null/.test(e.message));
  assert.equal(out.toString(), `${HEADER}<e`);
});

test('writeEndElement() with no element open throws EmptyStackException and writes nothing (XW:65-66) (defect 220)', () => {
  // XW:66: Stack.pop of an empty stack throws java.util.EmptyStackException, whose message is null (printed by OpenJDK 21:
  // "java.util.EmptyStackException: null", the declaration alone written; after <a/>, "<a/>" and nothing more)
  const emptyStack = (e) => e instanceof page.EmptyStackException && e.message === ''
    && JSON.stringify(Array.from(e.__classes)) === JSON.stringify(['java.lang.Throwable', 'java.util.EmptyStackException',
      'java.lang.Object', 'java.lang.RuntimeException', 'java.lang.Exception']);
  const out = new StringWriter();
  const writer = new XMLWriter(out);
  assert.throws(() => writer.writeEndElement(), emptyStack);
  assert.equal(out.toString(), HEADER);
  writer.writeStartElement('a');
  writer.writeEndElement();
  assert.throws(() => writer.writeEndElement(), emptyStack);
  assert.equal(out.toString(), `${HEADER}<a/>`);
});

/** Java's StringIndexOutOfBoundsException of the given message, as the core makes it (docs/TESTING.md, "Java exceptions in the core"). */
const stringIndexOutOfBounds = (message) => (e) => e instanceof IndexOutOfBoundsException && e.message === message
  && JSON.stringify(Array.from(e.__classes)) === JSON.stringify(['java.lang.Throwable', 'java.lang.StringIndexOutOfBoundsException',
    'java.lang.IndexOutOfBoundsException', 'java.lang.Object', 'java.lang.RuntimeException', 'java.lang.Exception']);

test('write(char[], int, int) of a range outside the array throws StringIndexOutOfBoundsException and writes nothing (XW:231-233) (defect 221)', () => {
  // XW:232: new String(char[], int, int) checks the range first (Preconditions.checkFromIndexSize); printed by OpenJDK 21, each
  // time with the start tag still open (written: <e)
  const cases = [[1, 5, 'Range [1, 1 + 5) out of bounds for length 4'], [-1, 2, 'Range [-1, -1 + 2) out of bounds for length 4'],
    [5, 0, 'Range [5, 5 + 0) out of bounds for length 4'], [2, -1, 'Range [2, 2 + -1) out of bounds for length 4']];
  for (const [offset, length, message] of cases) {
    const { out, writer } = open();
    assert.throws(() => writer.write(pageArray(page, ['a', '&', 'c', 'd']), offset, length), stringIndexOutOfBounds(message));
    assert.equal(out.toString(), `${HEADER}<e`);
  }
  // within the range: printed by OpenJDK 21, &amp;c for (1, 2)
  const { out, writer } = open();
  writer.write(pageArray(page, ['a', '&', 'c', 'd']), 1, 2);
  assert.equal(out.toString(), `${HEADER}<e>&amp;c`);
});

test('write(String, int, int) of a range outside the string throws StringIndexOutOfBoundsException and writes nothing (XW:238-240) (defect 222)', () => {
  // XW:239: String.substring(offset, offset + length) checks the range first (Preconditions.checkFromToIndex), the end an int
  // sum; printed by OpenJDK 21, each time with the start tag still open (written: <e)
  const cases = [[6, 10, 'Range [6, 16) out of bounds for length 11'], [-1, 2, 'Range [-1, 1) out of bounds for length 11'],
    [12, 0, 'Range [12, 12) out of bounds for length 11'], [2, -1, 'Range [2, 1) out of bounds for length 11'],
    [3, -3, 'Range [3, 0) out of bounds for length 11'], [1, 2147483647, 'Range [1, -2147483648) out of bounds for length 11']];
  for (const [offset, length, message] of cases) {
    const { out, writer } = open();
    assert.throws(() => writer.write('hello world', offset, length), stringIndexOutOfBounds(message));
    assert.equal(out.toString(), `${HEADER}<e`);
  }
});

test('writeBigDecimalAttribute(String, BigDecimal) writes an exponent as BigDecimal.toString does (XW:176-180) (defect 223)', () => {
  const { out, writer } = open();
  for (const value of ['1.5e-7', '1e-7', '-1.5e-7', '1.23456789e-10', '0.0000001', '1500000000000000000000', '1000000000000000000000',
    '123456789012345678901234567890']) {
    writer.writeBigDecimalAttribute('v', new BigDecimal(value));
  }
  // printed by OpenJDK 21 for new BigDecimal(<the same text>): below 10^-6 (an adjusted exponent under -6) the digits, "E" and the
  // exponent; from 10^21 up plain digits, those texts giving a BigDecimal of scale 0. A Big holds no scale (docs/FORK.md, "Findings
  // left unfixed"): Java writes new BigDecimal("1e21") as 1E+21, its scale -21, where the core writes every value as its smallest
  // scale that is not negative would
  assert.equal(out.toString(), `${HEADER}<e v='1.5E-7' v='1E-7' v='-1.5E-7' v='1.23456789E-10' v='1E-7' v='1500000000000000000000' v='1000000000000000000000' v='123456789012345678901234567890'`);
});

test('the NullPointerExceptions of a null text and of a null value against a default carry Java\'s messages (XW:103, 218)', () => {
  // printed by OpenJDK 21 (XMLWriter.java compiled with -g, as docs/TESTING.md names a parameter): the messages of the tests above
  const replace = 'Cannot invoke "String.replace(java.lang.CharSequence, java.lang.CharSequence)" because "s" is null';
  const npe = (message) => (e) => e instanceof PageTypeError && e.message === message;
  assert.throws(() => open().writer.writeAttribute('n', null), npe(replace));
  assert.throws(() => open().writer.writeText(null), npe(replace));
  assert.throws(() => open().writer.writeAttribute('n', null, 'x'), npe('Cannot invoke "String.equals(Object)" because "value" is null'));
});

test('a character XML 1.0 refuses is written as U+FFFD, tab and carriage return keep their bytes (defect 587, ruling F-A1)', () => {
  // XML 1.0 section 2.2 (Char ::= #x9 | #xA | #xD | [#x20-#xD7FF] | [#xE000-#xFFFD] | [#x10000-#x10FFFF]); XW:217-219 writes the raw
  // character, which XmlReader (and OpenJDK 21's parser: "An invalid XML character (Unicode: 0xb) was found") refuses
  for (const [text, written] of [['a\u000Bb', 'a\uFFFDb'], ['a\fb', 'a\uFFFDb'], ['\u0000\u0001\u0008\u000E\u001F', '\uFFFD\uFFFD\uFFFD\uFFFD\uFFFD'],
    ['x\uFFFEy\uFFFF', 'x\uFFFDy\uFFFD'], ['\uD800|\uDC00|\uD83D', '\uFFFD|\uFFFD|\uFFFD'], ['😀', '😀'],
    ['\uDE00\uD83D', '\uFFFD\uFFFD'], ['a\tb\rc', 'a\tb\rc']]) {
    const { out, writer } = open();
    writer.writeText(text);
    assert.equal(out.toString(), `${HEADER}<e>${written}`);
  }
  const { out, writer } = open();
  writer.writeAttribute('a', 'x\u000By');
  assert.equal(out.toString(), `${HEADER}<e a='x\uFFFDy'`);
});
