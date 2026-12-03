// Unit tests of the core's TextStyle (sh3djs/src/core/model/TextStyle.ts): the deriveStyle shapes (the signature audit's defect 5,
// docs/AUDIT.md), the constructors, the cache of styles, deriveBoldStyle and deriveItalicStyle, equals and hashCode.
// Expected values: TextStyle.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/TextStyle.java`),
// cited TJ:<line>. The titles of the first five tests, written before that prefix was settled, cite the same file as TS:<line>;
// they are kept, since the signature audit's record names its tests by title (docs/TESTING.md, "Citations").
//
// deriveStyle has three Java shapes, (String) at TJ:152, (float) at TJ:164 and (Alignment) at TJ:175. TextStyle.Alignment is a
// number in the JS edition (LEFT 0, CENTER 1, RIGHT 2), so a size and an alignment cannot be told apart at run time: since the
// model refactor's stage 2 each shape has its own method, deriveStyle(String), deriveStyleWithFontSize(float) and
// deriveStyleWithAlignment(Alignment) (the plan's form 3); the tests written for the former dispatcher and its mangled
// deriveStyle$float call them by these names (ruling C: same arguments, assertions and titles).
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore } from '../../support/core.mjs';

const page = loadCore();
const { TextStyle } = page;
const { LEFT, CENTER, RIGHT } = TextStyle.Alignment;

/** The values a TextStyle exposes (TJ:115-146). */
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
  // new TextStyle(18): TJ:47-61, no font name, not bold nor italic, centered
  const style = new TextStyle(18);
  assert.deepEqual(fields(style.deriveStyleWithFontSize(12)), { fontName: null, fontSize: 12, bold: false, italic: false, alignment: CENTER });
  const left = new TextStyle('Arial', 24, true, false, LEFT);
  assert.deepEqual(fields(left.deriveStyleWithFontSize(10.5)), { fontName: 'Arial', fontSize: 10.5, bold: true, italic: false, alignment: LEFT });
  assert.deepEqual(fields(left.deriveStyleWithFontSize(36)), { fontName: 'Arial', fontSize: 36, bold: true, italic: false, alignment: LEFT });
});

test('deriveStyle(float) of the same size returns the style itself (TS:165-166)', () => {
  const style = new TextStyle(18);
  assert.equal(style.deriveStyleWithFontSize(18), style);
});

test('deriveStyle(Alignment) changes the alignment and keeps the size (TS:175-180)', () => {
  const style = new TextStyle('Arial', 18, false, true);
  assert.deepEqual(fields(style.deriveStyleWithAlignment(LEFT)), { fontName: 'Arial', fontSize: 18, bold: false, italic: true, alignment: LEFT });
  assert.deepEqual(fields(style.deriveStyleWithAlignment(RIGHT)), { fontName: 'Arial', fontSize: 18, bold: false, italic: true, alignment: RIGHT });
  // TJ:176-177: the same alignment returns the style itself
  assert.equal(style.deriveStyleWithAlignment(CENTER), style);
});

test('deriveStyle(String) changes the font name (TS:152-158)', () => {
  const style = new TextStyle(18);
  assert.deepEqual(fields(style.deriveStyle('Courier')), { fontName: 'Courier', fontSize: 18, bold: false, italic: false, alignment: CENTER });
  assert.equal(style.deriveStyle(null), style);
});

test('deriveStyle$float takes any size, 0, 1 and 2 included (TS:164-169)', () => {
  const style = new TextStyle(18);
  for (const size of [0, 1, 2]) {
    assert.deepEqual(fields(style.deriveStyleWithFontSize(size)), { fontName: null, fontSize: size, bold: false, italic: false, alignment: CENTER });
  }
});

// The constructors, each built and then read back (TJ:<line>, as above).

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
  // TJ:237 calls this.alignment.hashCode(): a null alignment throws a NullPointerException in Java, a TypeError of the page here
  // (the page's own TypeError, of its realm: page.TypeError is undefined)
  assert.throws(() => new TextStyle('Arial', 12, false, false, null).hashCode(), (e) => e instanceof vm.runInContext('TypeError', page));
});

// The cache of styles (TJ:45, a list of WeakReference<TextStyle>; in the JS edition the styles themselves, held strongly):
// TextStyle.textStylesCache, read by these tests. Each test uses its own font names so that the styles of other tests never match.

test('every public constructor adds the new style to the cache, the private one only when asked (TJ:47-82)', () => {
  const cache = TextStyle.textStylesCache;
  const added = (build) => {
    const before = cache.length;
    const style = build();
    return cache.length === before + 1 && cache[before] === style;
  };
  // TJ:47-69: each public constructor ends in this(..., true), and TJ:79-80 adds the style
  assert.equal(added(() => new TextStyle(31)), true);
  assert.equal(added(() => new TextStyle(31, true, false)), true);
  assert.equal(added(() => new TextStyle('Cache 1', 31, false, true)), true);
  assert.equal(added(() => new TextStyle('Cache 1', 31, false, true, RIGHT)), true);
  // the private TextStyle(String, float, boolean, boolean, Alignment, boolean) adds it only when cached is true (TJ:79)
  assert.equal(added(() => new TextStyle('Cache 1', 32, true, true, LEFT, true)), true);
  const before = cache.length;
  const uncached = new TextStyle('Cache 1', 33, true, true, LEFT, false);
  assert.equal(cache.length, before);
  assert.deepEqual(fields(uncached), { fontName: 'Cache 1', fontSize: 33, bold: true, italic: true, alignment: LEFT });
});

test('a derived style is a new instance, added to the cache only when no equal style is there (TJ:98-110)', () => {
  const cache = TextStyle.textStylesCache;
  const style = new TextStyle('Cache 2', 20, false, false, LEFT);
  // no equal style in the cache: TJ:108 adds the new one
  let before = cache.length;
  const derived = style.deriveBoldStyle(true);
  assert.equal(cache.length, before + 1);
  assert.equal(cache[before], derived);
  // an equal style in the cache: TJ:104-105 returns the new instance (not the cached one) and adds nothing
  before = cache.length;
  const again = style.deriveBoldStyle(true);
  assert.equal(cache.length, before);
  assert.notEqual(again, derived);
  assert.equal(again.equals(derived), true);
  // a style equal to one made by a public constructor is found too
  const made = new TextStyle('Cache 2', 22, false, false, LEFT);
  before = cache.length;
  const sized = style.deriveStyleWithFontSize(22);
  assert.equal(cache.length, before);
  assert.notEqual(sized, made);
  assert.equal(sized.equals(made), true);
});

test('deriveBoldStyle and deriveItalicStyle change only that style, or return the style itself (TJ:186-203)', () => {
  const style = new TextStyle('Derive 1', 15, false, true, RIGHT);
  // TJ:187-188 and TJ:198-199: the same value returns the style itself
  assert.equal(style.deriveBoldStyle(false), style);
  assert.equal(style.deriveItalicStyle(true), style);
  // TJ:190 and TJ:201: the other values kept
  assert.deepEqual(fields(style.deriveBoldStyle(true)), { fontName: 'Derive 1', fontSize: 15, bold: true, italic: true, alignment: RIGHT });
  assert.deepEqual(fields(style.deriveItalicStyle(false)), { fontName: 'Derive 1', fontSize: 15, bold: false, italic: false, alignment: RIGHT });
});

test('equals(Object) compares the name, the size, bold, italic and the alignment (TJ:209-220)', () => {
  const style = new TextStyle('Equals 1', 18, true, false, LEFT);
  assert.equal(style.equals(style), true);
  assert.equal(style.equals(new TextStyle('Equals 1', 18, true, false, LEFT)), true);
  // TJ:210: null and other kinds of objects are not TextStyle instances
  assert.equal(style.equals(null), false);
  assert.equal(style.equals('Equals 1'), false);
  assert.equal(style.equals(18), false);
  // TJ:212-217: each value counts
  assert.equal(style.equals(new TextStyle('Equals 2', 18, true, false, LEFT)), false);
  assert.equal(style.equals(new TextStyle('Equals 1', 19, true, false, LEFT)), false);
  assert.equal(style.equals(new TextStyle('Equals 1', 18, false, false, LEFT)), false);
  assert.equal(style.equals(new TextStyle('Equals 1', 18, true, true, LEFT)), false);
  assert.equal(style.equals(new TextStyle('Equals 1', 18, true, false, CENTER)), false);
  // TJ:212-213: two null names are equal, a null name and a name are not, both ways ("Equals 1".equals(null) is false)
  assert.equal(new TextStyle(18).equals(new TextStyle(null, 18, false, false)), true);
  assert.equal(new TextStyle(18).equals(new TextStyle('Equals 1', 18, false, false)), false);
  assert.equal(new TextStyle('Equals 1', 18, false, false).equals(new TextStyle(18)), false);
  // TJ:214: float ==, so a NaN size is equal to nothing, itself included, and -0 equals 0 (printed by TextStyle.java at bb90e71
  // compiled and run with OpenJDK 21: false, true)
  const nan = new TextStyle(NaN);
  assert.equal(nan.equals(nan), false);
  assert.equal(new TextStyle(-0).equals(new TextStyle(0)), true);
});

test('a null alignment is kept, compared and derived as Java does (TJ:67-82, 175-181, 209-220)', () => {
  // TJ:67-69: the 5-argument constructor takes any Alignment, null included, and TJ:77 stores it
  const unaligned = new TextStyle('Null 1', 12, false, false, null);
  assert.deepEqual(fields(unaligned), { fontName: 'Null 1', fontSize: 12, bold: false, italic: false, alignment: null });
  // TJ:217: null == null
  assert.equal(unaligned.equals(new TextStyle('Null 1', 12, false, false, null)), true);
  assert.equal(unaligned.equals(new TextStyle('Null 1', 12, false, false)), false);
  // TJ:176-177: deriveStyle((Alignment) null) of a style without alignment returns it; TJ:179: of a centered style, a style
  // without alignment; the other derivations keep the null alignment (TJ:157, 168, 190, 201). Printed by TextStyle.java at bb90e71
  // compiled and run with OpenJDK 21: true, null, LEFT, null.
  assert.equal(unaligned.deriveStyleWithAlignment(null), unaligned);
  assert.equal(new TextStyle('Null 1', 12, false, false).deriveStyleWithAlignment(null).getAlignment(), null);
  assert.equal(unaligned.deriveStyleWithAlignment(LEFT).getAlignment(), LEFT);
  assert.equal(unaligned.deriveBoldStyle(true).getAlignment(), null);
  assert.equal(unaligned.deriveItalicStyle(true).getAlignment(), null);
  assert.equal(unaligned.deriveStyle('Null 2').getAlignment(), null);
  assert.equal(unaligned.deriveStyleWithFontSize(14).getAlignment(), null);
});

test('a null font name is kept by the private constructor and given by deriveStyle((String) null) (TJ:71-82, 152-159)', () => {
  // TJ:71-73: the private constructor stores a null name
  assert.deepEqual(fields(new TextStyle(null, 11, true, false, RIGHT, false)), { fontName: null, fontSize: 11, bold: true, italic: false, alignment: RIGHT });
  // TJ:153-154: a named style derived with a null name is not itself (null == "Null 3" is false, and the null test stops TJ:154),
  // so TJ:157 gives the same style without a name
  const named = new TextStyle('Null 3', 13, false, true, LEFT);
  assert.deepEqual(fields(named.deriveStyle(null)), { fontName: null, fontSize: 13, bold: false, italic: true, alignment: LEFT });
  // TJ:153: the same name, another String instance, is equal by equals: the style itself
  assert.equal(named.deriveStyle(['Null', '3'].join(' ')), named);
});

test('the font size of the constructors and of deriveStyle(float) is the float of a double (TextStyle.java:47-67, :164, defect 341)', () => {
  // TJ:47 :51 :59 :67 float fontSize, TJ:164 deriveStyle(float fontSize), compared with == on floats at TJ:165.
  // 94.4 as a float is 94.4000015258789 (OpenJDK 21)
  const f = Math.fround;
  assert.equal(f(94.4), 94.4000015258789);
  for (const style of [new TextStyle(94.4), new TextStyle(94.4, true, false), new TextStyle('Serif', 94.4, true, false),
    new TextStyle('Serif', 94.4, true, false, TextStyle.Alignment.LEFT)]) {
    assert.equal(style.getFontSize(), f(94.4));
  }
  assert.ok(new TextStyle(0.3).equals(new TextStyle(f(0.3))));
  assert.equal(new TextStyle(1 / 3).hashCode(), new TextStyle(f(1 / 3)).hashCode());
  const base = new TextStyle('Serif', 24, false, false);
  const derived = base.deriveStyleWithFontSize(94.4);
  assert.equal(derived.getFontSize(), f(94.4));
  // the double rounds to the size held, and so does its float: Java returns this style itself
  assert.equal(derived.deriveStyleWithFontSize(94.4), derived);
  assert.equal(derived.deriveStyleWithFontSize(f(94.4)), derived);
  assert.equal(base.deriveStyleWithFontSize(24 + 2 ** -30), base);
});
