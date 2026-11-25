// Unit tests of the core's TextStyle.deriveStyle (sh3djs/src/core/model/TextStyle.ts), the signature audit's defect 5
// (docs/AUDIT.md). Expected values: TextStyle.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/TextStyle.java`),
// cited TS:<line>.
//
// deriveStyle has three Java shapes, (String) at TS:152, (float) at TS:164 and (Alignment) at TS:175. TextStyle.Alignment is a
// JSweet enum, a number in the JS edition (LEFT 0, CENTER 1, RIGHT 2), so the dispatcher can tell a size from an alignment only by
// the value: a number that is one of the enum's values is an alignment, any other number a size (TextStyle.ts, deriveStyle).
// A size of 0, 1 or 2 cannot go through the dispatcher; the core and upstream's JS call deriveStyle$float directly
// (PlanComponent.js: "Call directly the overloaded deriveStyle method that takes a float parameter").
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';

const page = loadCore();
const { TextStyle } = page;
const { LEFT, CENTER, RIGHT } = TextStyle.Alignment;

/** The values a TextStyle exposes (TS:115-146). */
function fields(style) {
  return {
    fontName: style.getFontName(),
    fontSize: style.getFontSize(),
    bold: style.isBold(),
    italic: style.isItalic(),
    alignment: style.getAlignment(),
  };
}

test('deriveStyle(float) changes the size and keeps the alignment (TS:164-169)', () => {
  // new TextStyle(18): TS:47-61, no font name, not bold nor italic, centered
  const style = new TextStyle(18);
  assert.deepEqual(fields(style.deriveStyle(12)), { fontName: null, fontSize: 12, bold: false, italic: false, alignment: CENTER });
  const left = new TextStyle('Arial', 24, true, false, LEFT);
  assert.deepEqual(fields(left.deriveStyle(10.5)), { fontName: 'Arial', fontSize: 10.5, bold: true, italic: false, alignment: LEFT });
  assert.deepEqual(fields(left.deriveStyle(36)), { fontName: 'Arial', fontSize: 36, bold: true, italic: false, alignment: LEFT });
});

test('deriveStyle(float) of the same size returns the style itself (TS:165-166)', () => {
  const style = new TextStyle(18);
  assert.equal(style.deriveStyle(18), style);
});

test('deriveStyle(Alignment) changes the alignment and keeps the size (TS:175-180)', () => {
  const style = new TextStyle('Arial', 18, false, true);
  assert.deepEqual(fields(style.deriveStyle(LEFT)), { fontName: 'Arial', fontSize: 18, bold: false, italic: true, alignment: LEFT });
  assert.deepEqual(fields(style.deriveStyle(RIGHT)), { fontName: 'Arial', fontSize: 18, bold: false, italic: true, alignment: RIGHT });
  // TS:176-177: the same alignment returns the style itself
  assert.equal(style.deriveStyle(CENTER), style);
});

test('deriveStyle(String) changes the font name (TS:152-158)', () => {
  const style = new TextStyle(18);
  assert.deepEqual(fields(style.deriveStyle('Courier')), { fontName: 'Courier', fontSize: 18, bold: false, italic: false, alignment: CENTER });
  assert.equal(style.deriveStyle(null), style);
});

test('deriveStyle$float takes any size, 0, 1 and 2 included (TS:164-169)', () => {
  const style = new TextStyle(18);
  for (const size of [0, 1, 2]) {
    assert.deepEqual(fields(style.deriveStyle$float(size)), { fontName: null, fontSize: size, bold: false, italic: false, alignment: CENTER });
  }
});

// The constructors, each built and then read back. TextStyle.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/TextStyle.java`),
// cited TJ:<line>.

test('TextStyle(float) is a plain centered style of that size', () => {
  // TJ:47-49: this(fontSize, false, false) -> TJ:51-53: this(null, fontSize, ...) -> TJ:59-61: Alignment.CENTER
  assert.deepEqual(fields(new TextStyle(18)), { fontName: null, fontSize: 18, bold: false, italic: false, alignment: CENTER });
  assert.equal(new TextStyle(12.5).getFontSize(), 12.5);
});

test('TextStyle(float, boolean, boolean) keeps the size, bold and italic, without font name and centered', () => {
  // TJ:51-53: this(null, fontSize, bold, italic)
  assert.deepEqual(fields(new TextStyle(18, true, false)), { fontName: null, fontSize: 18, bold: true, italic: false, alignment: CENTER });
  assert.deepEqual(fields(new TextStyle(24, false, true)), { fontName: null, fontSize: 24, bold: false, italic: true, alignment: CENTER });
  assert.deepEqual(fields(new TextStyle(10, true, true)), { fontName: null, fontSize: 10, bold: true, italic: true, alignment: CENTER });
});

test('TextStyle(String, float, boolean, boolean) keeps the font name, the size, bold and italic, centered', () => {
  // TJ:59-61: this(fontName, fontSize, bold, italic, Alignment.CENTER)
  assert.deepEqual(fields(new TextStyle('Arial', 18, true, false)), { fontName: 'Arial', fontSize: 18, bold: true, italic: false, alignment: CENTER });
  assert.deepEqual(fields(new TextStyle(null, 18, false, true)), { fontName: null, fontSize: 18, bold: false, italic: true, alignment: CENTER });
});

test('TextStyle(String, float, boolean, boolean, Alignment) keeps every value', () => {
  // TJ:67-69 and the private constructor TJ:71-80 store each value
  assert.deepEqual(fields(new TextStyle('Courier', 14, false, true, RIGHT)), { fontName: 'Courier', fontSize: 14, bold: false, italic: true, alignment: RIGHT });
  assert.deepEqual(fields(new TextStyle('Courier', 14, true, true, LEFT)), { fontName: 'Courier', fontSize: 14, bold: true, italic: true, alignment: LEFT });
  assert.deepEqual(fields(new TextStyle(null, 9, false, false, CENTER)), { fontName: null, fontSize: 9, bold: false, italic: false, alignment: CENTER });
});

test('hashCode() is the int of TJ:226-239 and throws for a null alignment (defect 23)', () => {
  // TJ:227-237: Float.floatToIntBits(fontSize), plus fontName.hashCode() when there is a name, plus 1 if bold, plus 1 if italic, plus
  // alignment.hashCode(), in Java's int arithmetic (every sum wraps at 32 bits). Alignment.hashCode() is java.lang.Enum's, the identity
  // hash of Object, which Java leaves unspecified (it differs from run to run), so each style is compared with the style of size 0
  // without name, bold or italic of the same alignment (floatToIntBits(0f) is 0): their difference, wrapped to an int, is the rest of
  // TJ:227-236, which Java fixes. Expected values: printed by TextStyle.java at bb90e71 compiled and run with OpenJDK 21 (the same
  // differences for LEFT, CENTER and RIGHT).
  const isInt = (value) => Number.isInteger(value) && value >= -(2 ** 31) && value < 2 ** 31;
  for (const alignment of [LEFT, CENTER, RIGHT]) {
    const base = new TextStyle(null, 0, false, false, alignment).hashCode();
    assert.ok(isInt(base));
    const rest = (fontName, fontSize, bold, italic) => {
      const hashCode = new TextStyle(fontName, fontSize, bold, italic, alignment).hashCode();
      assert.ok(isInt(hashCode), `${hashCode} is not a Java int`);
      return (hashCode - base) | 0;
    };
    assert.equal(rest(null, 18, false, false), 1099956224); // floatToIntBits(18f)
    assert.equal(rest(null, -1, false, false), -1082130432); // the sign bit makes a negative int
    assert.equal(rest('Arial', 18, true, true), 1163485285);
    assert.equal(rest('Arial', 18, true, false), 1163485284);
    assert.equal(rest('Courier', 12.5, false, true), -577137138);
    assert.equal(rest('Times New Roman', 24, false, false), 1602865859);
    assert.equal(rest('Casa ñ', 10, false, false), -1191096035);
    assert.equal(rest('zzzzzzzz', 1e30, true, false), -9351221);
    assert.equal(rest('Times New Roman', 1e30, false, true), -1894531698); // the sum wraps past 2^31 - 1
    assert.equal(rest('zzzzzzzz', -1, false, false), 1302813952); // the sum wraps below -2^31
    assert.equal(rest(null, NaN, false, false), 2143289344); // 0x7fc00000
    assert.equal(rest(null, -0, false, false), -2147483648); // -0 keeps its sign bit
    assert.equal(rest('', 18, false, false), 1099956224); // "".hashCode() is 0
    // equal styles hash equal (Object.hashCode's contract, TJ:209-220 and TJ:226-239)
    assert.equal(new TextStyle('Arial', 18, true, false, alignment).hashCode(), new TextStyle('Arial', 18, true, false, alignment).hashCode());
  }
  // TJ:237 calls this.alignment.hashCode(): a null alignment throws a NullPointerException in Java
  assert.throws(() => new TextStyle('Arial', 12, false, false, null).hashCode(), page.TypeError);
});
