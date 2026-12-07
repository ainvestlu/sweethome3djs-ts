// Unit tests of the java.lang.Float bridge of the page, sh3djs/src/core.js ("Various classes of OpenJDK 8 translated to Javascript").
// Expected values: java.lang.Float.floatToIntBits(float), as core.js:26 says it translates it: "Returns a representation of the
// specified floating-point value according to the IEEE 754 floating-point "single format" bit layout": bit 31 the sign, bits 30-23
// the exponent, bits 22-0 the significand, read as a Java int (signed); "If the argument is NaN, the result is 0x7fc00000". The
// argument is a Java float: a JavaScript number is rounded to the nearest float first, as Java's (float) cast does.
// Float.toString and Float.parseFloat (the io wave, ruling P5-C): every expected value is printed by OpenJDK 21, by the program each
// fixture of tests/unit/fixtures/float/ holds in its "#" lines (run with the source launcher; docs/TESTING.md, "The OpenJDK 21
// harness"): float-to-string.txt holds 3000 floats as bits with Java's Float.toString of each (JDK 19 and later print the shortest
// decimal that reads back to the float, Raffaello Giulietti's algorithm), float-parse.txt 784 texts with what Java's Float.parseFloat
// gives, the float's bits or the exception's class and message (FloatingDecimal.readJavaFormatString and parseHexString).
// Float.equals (audit pass, Task 5 fix wave): equals.txt, one line per pair of boxed values with what OpenJDK 21's Float.equals, Double.equals and
// Objects.equals give.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { loadCore } from '../support/core.mjs';

const page = loadCore();
const { Float } = page;

/** The float of the 8 hex digits <code>hex</code> (Float.intBitsToFloat), and the bits of a float as 8 hex digits. */
function floatOfBits(hex) {
  const view = new DataView(new ArrayBuffer(4));
  view.setUint32(0, parseInt(hex, 16));
  return view.getFloat32(0);
}
function bitsOf(value) {
  const view = new DataView(new ArrayBuffer(4));
  view.setFloat32(0, value);
  return view.getUint32(0).toString(16).padStart(8, '0');
}
/** The data lines of a fixture of tests/unit/fixtures/float/: neither empty nor one of the "#" lines of the program printing them. */
const fixture = (name) => readFileSync(new URL(`../fixtures/float/${name}`, import.meta.url), 'utf8').split('\n')
  .filter((line) => line !== '' && !line.startsWith('#'));
/** [bits, Java's Float.toString] of each float of float-to-string.txt. */
const TO_STRING = fixture('float-to-string.txt').map((line) => line.split(' '));
/** [text (null for Java's null), Java's answer: 8 hex digits, or the exception's class and message] of float-parse.txt. */
const PARSE = fixture('float-parse.txt').map((line) => {
  const tab = line.indexOf('\t');
  const answer = line.slice(tab + 1);
  const colon = answer.indexOf(': ');
  return [JSON.parse(line.slice(0, tab)), colon < 0 ? answer : [answer.slice(0, colon), JSON.parse(answer.slice(colon + 2))]];
});

test('Float.floatToIntBits gives the single-format bits as a signed int (java.lang.Float.floatToIntBits)', () => {
  assert.equal(Float.floatToIntBits(0), 0);
  assert.equal(Float.floatToIntBits(1), 0x3f800000); // sign 0, exponent 127, significand 0
  assert.equal(Float.floatToIntBits(-1), 0xbf800000 | 0); // the sign bit makes a negative int: -1082130432
  assert.equal(Float.floatToIntBits(-0), 0x80000000 | 0); // -0 keeps its sign bit: -2147483648
  assert.equal(Float.floatToIntBits(0.1), 0x3dcccccd); // 0.1 rounded to the nearest float
  assert.equal(Float.floatToIntBits(Infinity), 0x7f800000);
  assert.equal(Float.floatToIntBits(-Infinity), 0xff800000 | 0);
  assert.equal(Float.floatToIntBits(1.4e-45), 1); // Float.MIN_VALUE, the smallest subnormal
  assert.equal(Float.floatToIntBits(3.4028235e38), 0x7f7fffff); // Float.MAX_VALUE
  // beyond the float range: (float) 1e39 is Infinity, (float) 1e-46 is 0
  assert.equal(Float.floatToIntBits(1e39), 0x7f800000);
  assert.equal(Float.floatToIntBits(1e-46), 0);
});

test('Float.floatToIntBits collapses every NaN to 0x7fc00000 (java.lang.Float.floatToIntBits)', () => {
  assert.equal(Float.floatToIntBits(NaN), 0x7fc00000);
  // a NaN carrying another payload (the float of bits 0x7f800001, Float.intBitsToFloat in Java)
  const otherNaN = new Float32Array(new Int32Array([0x7f800001]).buffer)[0];
  assert.ok(Number.isNaN(otherNaN));
  assert.equal(Float.floatToIntBits(otherNaN), 0x7fc00000);
  assert.equal(Float.floatToIntBits(-NaN), 0x7fc00000);
});

test('Float.compare orders floats as Java: -1, 0 or 1, -0 before 0, NaN after everything and equal to itself (java.lang.Float.compare)', () => {
  // printed by OpenJDK 21: Float.compare of each pair
  assert.deepEqual([Float.compare(1, 2), Float.compare(2, 1), Float.compare(1, 1), Float.compare(45, 10)], [-1, 1, 0, 1]);
  assert.deepEqual([Float.compare(0, -0), Float.compare(-0, 0)], [1, -1]);
  assert.deepEqual([Float.compare(NaN, 1), Float.compare(1, NaN), Float.compare(NaN, NaN), Float.compare(Infinity, NaN)], [1, -1, 0, -1]);
  assert.equal(Float.compare(-Infinity, -3.4028235e38), -1);
  // the arguments are Java floats: two numbers of the same float are equal, (float) 0.1 and (float) 0.1000000001
  assert.equal(Float.compare(0.1, 0.1000000001), 0);
});

test('Float.toString prints what OpenJDK 21 prints for 3000 floats: every exponent, the boundaries, subnormals, zeros, NaN and infinities', () => {
  // float-to-string.txt: the zeros, NaNs, infinities, Float.MIN_VALUE, MIN_NORMAL and MAX_VALUE with their neighbours, the 64
  // smallest subnormals, each power of ten from 1e-45 to 1e38 and each power of two with their neighbours (the 1.0E-3 and 1.0E7
  // notation boundaries among them), four random floats per exponent, then random bit patterns
  assert.equal(TO_STRING.length, 3000);
  const differing = TO_STRING.filter(([bits, java]) => Float.toString(floatOfBits(bits)) !== java)
    .map(([bits, java]) => `${bits}: ${Float.toString(floatOfBits(bits))} instead of ${java}`);
  assert.deepEqual(differing, []);
});

test('Float.toString uses plain notation from 1.0E-3 up to 1.0E7 and computerized scientific notation outside (java.lang.Float.toString)', () => {
  // printed by OpenJDK 21 (float-to-string.txt among them): Float.toString(1f), (0.5f), (3.1415927f), (1.0E-5f), (1.0E7f), (-0f),
  // (Float.NaN), (Float.POSITIVE_INFINITY), (0.001f), (9999999f), (1.4E-45f), (Float.MAX_VALUE), (100f), (-273.15f)
  assert.deepEqual([1, 0.5, 3.1415927, 1.0E-5, 1.0E7, -0, NaN, Infinity, -Infinity, 0, 0.001, 9999999, 1.4E-45, 3.4028235E38, 100, -273.15]
    .map(Float.toString), ['1.0', '0.5', '3.1415927', '1.0E-5', '1.0E7', '-0.0', 'NaN', 'Infinity', '-Infinity', '0.0', '0.001',
    '9999999.0', '1.4E-45', '3.4028235E38', '100.0', '-273.15']);
  // the argument is a Java float: Float.toString((float) Math.PI), ((float) 0.1), ((float) (2400.0 / 3600)), ((float) 1e39) and
  // ((float) -1e-46), printed by OpenJDK 21
  assert.deepEqual([Math.PI, 0.1, 2400 / 3600, 1e39, -1e-46].map(Float.toString), ['3.1415927', '0.1', '0.6666667', 'Infinity', '-0.0']);
});

test('Float.parseFloat gives what OpenJDK 21 gives for 784 texts: Java\'s grammar, its rounding to the nearest float, its exceptions', () => {
  // float-parse.txt: decimal and hexadecimal texts with signs, suffixes f F d D, spaces and control characters trimmed, NaN and
  // Infinity, exponents beyond int, under- and overflow, 1200 digits; refused texts; 200 floats' exact midpoints and a 1e-30
  // relative step above and below each
  assert.equal(PARSE.length, 784);
  const pageTypeError = vm.runInContext('TypeError', page);
  const differing = [];
  for (const [text, java] of PARSE) {
    let answer;
    try {
      answer = bitsOf(Float.parseFloat(text));
      // Java's Float.floatToRawIntBits of its NaN: 7fc00000
      if (Number.isNaN(Float.parseFloat(text))) answer = '7fc00000';
    } catch (exception) {
      const javaClass = exception instanceof pageTypeError ? 'java.lang.NullPointerException'
        : exception instanceof page.NumberFormatException ? exception.__classes[1] : String(exception);
      answer = [javaClass, exception.message];
    }
    if (JSON.stringify(answer) !== JSON.stringify(java)) differing.push(`${JSON.stringify(text)}: ${JSON.stringify(answer)} instead of ${JSON.stringify(java)}`);
  }
  assert.deepEqual(differing, []);
});

test('Float.parseFloat rounds the decimal itself to the nearest float, where rounding it to a double first would not', () => {
  // The last 600 texts of float-parse.txt (before Java's null): for each of 200 floats, the midpoint with the next float up, then
  // the midpoint a 1e-30 relative step above and below. Math.fround(Number(text)) rounds a stepped text to the double of the
  // midpoint first, then the midpoint to the even float: for the step towards the odd float it gives the even one, 200 texts. Java's
  // FloatingDecimal rounds the decimal once (printed by OpenJDK 21: Float.parseFloat of each, float-parse.txt)
  const hard = PARSE.slice(-601, -1);
  assert.equal(hard.length, 600);
  const doubleRounded = hard.filter(([text, java]) => bitsOf(Math.fround(Number(text))) !== java);
  assert.equal(doubleRounded.length, 200);
  assert.deepEqual(doubleRounded.filter(([text, java]) => bitsOf(Float.parseFloat(text)) !== java), []);
  // the first of them: the midpoint of the subnormals 0x004a9de3 and 0x004a9de4 (6.852466...E-39), less its 1e-30 step, is
  // 0x004a9de3 for Java; through the double of the midpoint it would be the even 0x004a9de4
  const [text, java] = hard[2];
  assert.ok(text.startsWith('6.85246649897012659904245979370104212345847267104926635316'));
  assert.deepEqual([java, bitsOf(Float.parseFloat(text)), bitsOf(Math.fround(Number(text)))], ['004a9de3', '004a9de3', '004a9de4']);
});

test('Float.parseFloat reads back every float Float.toString prints, to the bit (the shortest decimal reads back to the float)', () => {
  const differing = TO_STRING.filter(([bits, java]) => !Number.isNaN(floatOfBits(bits)) && bitsOf(Float.parseFloat(java)) !== bits);
  assert.deepEqual(differing, []);
});

test('Float.parseFloat refuses as Java does: NumberFormatException with Java\'s message, a null text Java\'s NullPointerException', () => {
  // printed by OpenJDK 21: Float.parseFloat("") throws NumberFormatException("empty String"), (" 1.0.0 ") "multiple points",
  // (" 1e ") "For input string: \"1e\"" (the text trimmed), ("0x1") "For input string: \"0x1\"", (null) NullPointerException
  // 'Cannot invoke "String.trim()" because "in" is null'
  const refused = (text) => {
    try {
      Float.parseFloat(text);
    } catch (exception) {
      return [exception instanceof page.NumberFormatException, Array.from(exception.__classes), exception.message];
    }
    return null;
  };
  const classes = ['java.lang.Throwable', 'java.lang.NumberFormatException', 'java.lang.IllegalArgumentException', 'java.lang.Object',
    'java.lang.RuntimeException', 'java.lang.Exception'];
  assert.deepEqual(refused(''), [true, classes, 'empty String']);
  assert.deepEqual(refused(' 1.0.0 '), [true, classes, 'multiple points']);
  assert.deepEqual(refused(' 1e '), [true, classes, 'For input string: "1e"']);
  assert.deepEqual(refused('0x1'), [true, classes, 'For input string: "0x1"']);
  assert.throws(() => Float.parseFloat(null), (exception) => exception instanceof vm.runInContext('TypeError', page)
    && exception.message === 'Cannot invoke "String.trim()" because "in" is null');
});

// Float.toFloatArray, Float.toFloatArray2D and Float.unbox (viewcontroller plan 3, ruling V3-C, item 46 and 54): the shared bridges of the
// private copies of Room, Polyline, PolylineController, ModelMaterialsController, ImportedFurnitureWizardController (the float arrays)
// and of the nine unboxing sites. Java semantics: a float [] parameter holds floats; JavaScript's numbers are rounded by Math.fround
// (the (float) cast), the caller's array being kept when nothing changes (V1-T7-1). Messages: OpenJDK 21's helpful NPE text.
const PageTypeErrorF = vm.runInContext('TypeError', page);
const plain = (value) => JSON.parse(JSON.stringify(value));

test('Float.toFloatArray keeps the caller\'s array when every element is a float, -0 and NaN included', () => {
  const floats = [0.5, -0, NaN, Math.fround(0.1), Infinity];
  assert.equal(Float.toFloatArray(floats), floats);
  const empty = [];
  assert.equal(Float.toFloatArray(empty), empty);
});

test('Float.toFloatArray returns a copy of the rounded elements when one is not a float, leaving the caller\'s array as it was', () => {
  const values = [0.5, 0.1, NaN, -0];
  const result = Float.toFloatArray(values);
  assert.notEqual(result, values);
  assert.equal(result[1], Math.fround(0.1));
  assert.ok(Object.is(result[2], NaN) && Object.is(result[3], -0) && result[0] === 0.5);
  assert.equal(values[1], 0.1);
  // a double above the float range rounds to Infinity, one below the smallest float to 0
  assert.deepEqual(Array.from(Float.toFloatArray([1e40, 1e-50])), [Infinity, 0]);
  assert.throws(() => Float.toFloatArray(null), (e) => e instanceof PageTypeErrorF);
});

test('Float.toFloatArray2D keeps the caller\'s array when every element is a float, else copies the rows rounded', () => {
  const floats = [[0.5, -0], [NaN, Math.fround(0.1)]];
  assert.equal(Float.toFloatArray2D(floats), floats);
  const values = [[0.5, 1], [0.1, 2]];
  const result = Float.toFloatArray2D(values);
  assert.notEqual(result, values);
  assert.notEqual(result[0], values[0]);
  assert.deepEqual(plain(result), [[0.5, 1], [Math.fround(0.1), 2]]);
  assert.equal(values[1][0], 0.1);
  assert.equal(Float.toFloatArray2D([]).length, 0);
  assert.throws(() => Float.toFloatArray2D(null), (e) => e instanceof PageTypeErrorF);
});

test('Float.unbox and Integer.unbox return a value and throw Java\'s unboxing NullPointerException for null (OpenJDK 21 message)', () => {
  assert.equal(Float.unbox(1.5, '"this.x"'), 1.5);
  assert.ok(Object.is(Float.unbox(-0, '"this.x"'), -0));
  assert.equal(page.Integer.unbox(7, '"c"'), 7);
  // printed by OpenJDK 21 for a null Float field `x` and a null Integer returned by a method m()
  assert.throws(() => Float.unbox(null, '"this.x"'), (e) => e instanceof PageTypeErrorF
    && e.message === 'Cannot invoke "java.lang.Float.floatValue()" because "this.x" is null');
  assert.throws(() => Float.unbox(undefined, 'the return value of "A.m()"'), (e) => e.message
    === 'Cannot invoke "java.lang.Float.floatValue()" because the return value of "A.m()" is null');
  assert.throws(() => page.Integer.unbox(null, 'the return value of "A.m()"'), (e) => e instanceof PageTypeErrorF
    && e.message === 'Cannot invoke "java.lang.Integer.intValue()" because the return value of "A.m()" is null');
});

test('Boolean.unbox returns a value and throws Java\'s unboxing NullPointerException for null (OpenJDK 21 message)', () => {
  const PageBoolean = vm.runInContext('Boolean', page);
  assert.equal(PageBoolean.unbox(true, '"this.b"'), true);
  assert.equal(PageBoolean.unbox(false, '"this.b"'), false);
  // the message is printed by OpenJDK 21 in tests/unit/fixtures/home-furniture-controller/java-output.txt:3127 (the return value of
  // HomeFurnitureController.getModelMirrored()); a field is named as `"this.b"`, as Float.unbox's `"this.x"`
  assert.throws(() => PageBoolean.unbox(null, 'the return value of "A.m()"'), (e) => e instanceof PageTypeErrorF
    && e.message === 'Cannot invoke "java.lang.Boolean.booleanValue()" because the return value of "A.m()" is null');
  assert.throws(() => PageBoolean.unbox(undefined, '"this.b"'), (e) => e.message
    === 'Cannot invoke "java.lang.Boolean.booleanValue()" because "this.b" is null');
});

/** The lines of equals.txt that start with <code>kind</code>, split: F (two floats' bits), D (two doubles' bits), O (two objects by name). */
const EQUALS = (kind) => fixture('equals.txt').filter((line) => line.startsWith(`${kind} `)).map((line) => line.split(' ').slice(1));
const doubleOfBits = (hex) => {
  const view = new DataView(new ArrayBuffer(8));
  view.setBigUint64(0, BigInt(`0x${hex}`));
  return view.getFloat64(0);
};

test('Float.equals compares two boxed floats as Java\'s Float.equals does, for the 100 pairs OpenJDK 21 printed: NaN equals NaN, 0 and -0 differ', () => {
  const pairs = EQUALS('F');
  assert.equal(pairs.length, 100);
  const differing = pairs.filter(([a, b, java]) => Float.equals(floatOfBits(a), floatOfBits(b)) !== (java === '1')).map(([a, b, java]) => `${a} ${b}: ${java}`);
  assert.deepEqual(differing, []);
  // the two cases that tell it from === and Object.is(x, y) || x == y
  assert.equal(Float.equals(NaN, NaN), true);
  assert.equal(Float.equals(0, -0), false);
});

test('Float.equals compares two boxed doubles as Java\'s Double.equals does, for the 121 pairs OpenJDK 21 printed (a double is not rounded)', () => {
  const pairs = EQUALS('D');
  assert.equal(pairs.length, 121);
  const differing = pairs.filter(([a, b, java]) => Float.equals(doubleOfBits(a), doubleOfBits(b)) !== (java === '1')).map(([a, b, java]) => `${a} ${b}: ${java}`);
  assert.deepEqual(differing, []);
  assert.equal(Float.equals(0.1, 0.1000000001), false);
});

test('Float.equals is true for two nulls, false for a null and a number either way (java.util.Objects.equals of two Floats, printed by OpenJDK 21: the O lines null/null 1)', () => {
  assert.equal(EQUALS('O').find(([a, b]) => a === 'null' && b === 'null')[2], '1');
  assert.equal(Float.equals(null, null), true);
  assert.equal(Float.equals(null, 0), false);
  assert.equal(Float.equals(0, null), false);
});

test('Float.copyOf and Float.copyOf2D copy to new arrays of the floats of the elements, -0 and NaN kept (Java\'s float [] and float [][] copies)', () => {
  const floats = ([1.5, -0, NaN]);
  const copy = Float.copyOf(floats);
  assert.notEqual(copy, floats);
  assert.deepEqual([copy[0], Object.is(copy[1], -0), Number.isNaN(copy[2])], [1.5, true, true]);
  // a double that is not a float becomes its float; the source is left alone
  const doubles = ([0.1, 1 / 3]);
  assert.deepEqual(Array.from(Float.copyOf(doubles)), [Math.fround(0.1), Math.fround(1 / 3)]);
  assert.deepEqual(Array.from(doubles), [0.1, 1 / 3]);
  const rows = [[0.1, 2], []];
  const rowsCopy = Float.copyOf2D(rows);
  assert.notEqual(rowsCopy, rows);
  assert.notEqual(rowsCopy[0], rows[0]);
  assert.deepEqual([Array.from(rowsCopy[0]), rowsCopy[1].length], [[Math.fround(0.1), 2], 0]);
  assert.equal(rows[0][0], 0.1);
  assert.throws(() => Float.copyOf(null), (e) => e instanceof PageTypeErrorF);
  assert.throws(() => Float.copyOf2D(null), (e) => e instanceof PageTypeErrorF);
});
