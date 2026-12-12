// Unit tests of java.math.BigDecimal and RoundingMode, our own TypeScript (sh3djs/src/core/lib/decimal/, libraries wave, plan 1, Task 6,
// phase B). Every expected value is printed by OpenJDK 21 from the program in the "#" lines of the fixture it is read from (run with the
// source launcher; docs/TESTING.md, "The OpenJDK 21 harness"):
//   decimal-parse.txt (tests/unit/fixtures/java-parse/): 420 texts, new BigDecimal(text): the unscaled value and scale, or the exception
//   decimal-ops.txt: add, subtract, multiply, divide, compareTo and equals on a grid of 35 values (plus the int limits of the scale)
//   decimal-scale.txt: setScale(n, HALF_UP) of 42 values for the scales -4 to 8
//   decimal-text.txt: toString and doubleValue of 67 values (1E+3, 1.5E-7, zero with a scale, ...)
//   decimal-vat.txt: the prices' arithmetic of HomePieceOfFurniture, HomeFurnitureGroup, HomeFurnitureController and HomeFurniturePanel
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { loadCore } from '../../support/core.mjs';

const page = loadCore();
const { BigDecimal, RoundingMode } = page.java.math;
const { NumberFormatException, ArithmeticException } = page;

/** The data lines of a fixture, split at tabs. */
const lines = (path) => readFileSync(new URL(path, import.meta.url), 'utf8').split('\n')
  .filter((line) => line !== '' && !line.startsWith('#')).map((line) => line.split('\t'));
const PARSE = lines('../../fixtures/java-parse/decimal-parse.txt');
const OPS = lines('../../fixtures/decimal/decimal-ops.txt');
const SCALE = lines('../../fixtures/decimal/decimal-scale.txt');
const TEXT = lines('../../fixtures/decimal/decimal-text.txt');
const VAT = lines('../../fixtures/decimal/decimal-vat.txt');

/** A Java class and message as the fixtures print them: the class, a space, the message. */
const classAndMessage = (text) => {
  const space = text.indexOf(' ');
  return [text.slice(0, space), text.slice(space + 1)];
};
/** "unscaled scale toString" of a BigDecimal, as the fixtures print them. */
const show = (value) => [String(value.unscaledValue()), String(value.scale()), value.toString()].join('\t');
/** What the operation gives as the fixtures print it, or "!class message" of its exception. */
const outcome = (operation) => {
  try {
    const result = operation();
    return result instanceof BigDecimal ? show(result) : String(result);
  } catch (ex) {
    assert.ok(ex instanceof ArithmeticException || ex instanceof NumberFormatException, String(ex));
    return `!${ex.__classes[1]} ${ex.message}`;
  }
};

test('new BigDecimal(text) gives the unscaled value and scale of Java, or its exception (decimal-parse.txt, OpenJDK 21)', () => {
  assert.equal(PARSE.length, 420);
  for (const [json, unscaledOrError, scaleOrCause] of PARSE) {
    const text = JSON.parse(json);
    if (unscaledOrError.startsWith('!')) {
      assert.throws(() => new BigDecimal(text), (ex) => {
        const [javaClass, message] = classAndMessage(unscaledOrError.slice(1));
        assert.ok(ex instanceof NumberFormatException, json);
        assert.equal(ex.__classes[1], javaClass, json);
        // a null message is the Error's empty one
        assert.equal(ex.message, message === 'null' ? '' : JSON.parse(message), json);
        if (scaleOrCause === undefined) {
          assert.equal(ex.cause, undefined, json);
        } else {
          // the ArrayIndexOutOfBoundsException of Java's read past the end of the text's char[]
          const [causeClass, causeMessage] = classAndMessage(scaleOrCause);
          assert.equal(ex.cause.__classes[1], causeClass, json);
          assert.equal(ex.cause.message, JSON.parse(causeMessage), json);
        }
        return true;
      });
    } else {
      const value = new BigDecimal(text);
      assert.equal(String(value.unscaledValue()), unscaledOrError, json);
      assert.equal(String(value.scale()), scaleOrCause, json);
    }
  }
});

test('new BigDecimal(unscaledValue, scale) holds that value and scale', () => {
  const value = new BigDecimal(BigInt(-12345), 3);
  assert.equal(value.unscaledValue(), BigInt(-12345));
  assert.equal(value.scale(), 3);
  assert.equal(value.toString(), '-12.345');
  assert.equal(new BigDecimal(BigInt(7), -2).toString(), '7E+2');
});

test('add, subtract, multiply, divide, compareTo and equals give Java\'s result, scale included (decimal-ops.txt, OpenJDK 21)', () => {
  assert.equal(OPS.length, 8506);
  for (const [operation, left, right, ...expected] of OPS) {
    const want = expected.join('\t');
    const run = () => {
      const a = new BigDecimal(left);
      const b = new BigDecimal(right);
      return operation === 'compareTo' ? a.compareTo(b) : operation === 'equals' ? a.equals(b) : a[operation](b);
    };
    assert.equal(outcome(run), want, `${operation} ${left} ${right}`);
  }
});

test('setScale(n, HALF_UP) rounds half away from zero, or appends zeros (decimal-scale.txt, OpenJDK 21)', () => {
  assert.equal(SCALE.length, 546);
  for (const [text, newScale, ...expected] of SCALE) {
    const value = new BigDecimal(text).setScale(Number(newScale), RoundingMode.HALF_UP);
    assert.equal(show(value), expected.join('\t'), `${text} ${newScale}`);
  }
});

test('setScale to the same scale returns the same object', () => {
  const value = new BigDecimal('12.50');
  assert.equal(value.setScale(2, RoundingMode.HALF_UP), value);
});

test('toString and doubleValue are Java\'s: scientific form, zero with a scale, the nearest double (decimal-text.txt, OpenJDK 21)', () => {
  assert.equal(TEXT.length, 67);
  for (const [text, unscaled, scale, string, bits] of TEXT) {
    const value = new BigDecimal(text);
    assert.equal(String(value.unscaledValue()), unscaled, text);
    assert.equal(String(value.scale()), scale, text);
    assert.equal(value.toString(), string, text);
    const double = new DataView(new ArrayBuffer(8));
    double.setFloat64(0, value.doubleValue());
    assert.equal(double.getBigUint64(0).toString(16).padStart(16, '0'), bits, text);
  }
});

test('equals is false for what is not a BigDecimal', () => {
  const value = new BigDecimal('1');
  assert.equal(value.equals(null), false);
  assert.equal(value.equals(undefined), false);
  assert.equal(value.equals(1), false);
  assert.equal(value.equals('1'), false);
});

test('the VAT of a piece, a group\'s price, a price in its currency, the percentage spinner and the XML text are Java\'s (decimal-vat.txt, OpenJDK 21)', () => {
  assert.equal(VAT.length, 298);
  const hundred = new BigDecimal('100');
  for (const [kind, ...fields] of VAT) {
    if (kind === 'V') {
      // HomePieceOfFurniture.getValueAddedTax() (HPF:1262-1263) and getPriceValueAddedTaxIncluded() (HPF:1274)
      const [price, rate, ...expected] = fields;
      const p = new BigDecimal(price);
      const tax = p.multiply(new BigDecimal(rate)).setScale(p.scale(), RoundingMode.HALF_UP);
      assert.equal(`${show(tax)}\t${show(p.add(tax))}`, expected.join('\t'), `V ${price} ${rate}`);
    } else if (kind === 'G') {
      // HomeFurnitureGroup.getPrice() (HFG:737-750): the prices added one after the other
      const [prices, ...expected] = fields;
      const sum = prices.split(' ').map((price) => new BigDecimal(price)).reduce((total, price) => total.add(price));
      assert.equal(show(sum), expected.join('\t'), `G ${prices}`);
    } else if (kind === 'C') {
      // HomeFurnitureController (HFC:1988): the scale of the price follows the fraction digits of the currency
      const [price, digits, ...expected] = fields;
      assert.equal(show(new BigDecimal(price).setScale(Number(digits), RoundingMode.HALF_UP)), expected.join('\t'), `C ${price} ${digits}`);
    } else if (kind === 'S') {
      // HomeFurniturePanel (HFP:333): the percentage spinner shows the percentage times 100
      const [rate, ...expected] = fields;
      assert.equal(show(new BigDecimal(rate).multiply(hundred)), expected.join('\t'), `S ${rate}`);
    } else {
      // HomeFurniturePanel (HFP:344): a typed percentage divided by 100, exact
      assert.equal(kind, 'D');
      const [rate, ...expected] = fields;
      assert.equal(outcome(() => new BigDecimal(rate).divide(hundred)), expected.join('\t'), `D ${rate}`);
    }
  }
});

test('BigDecimal and RoundingMode are java.math\'s: their names, and an ArithmeticException with Java\'s class list', () => {
  assert.equal(BigDecimal.__class, 'java.math.BigDecimal');
  assert.equal(RoundingMode[RoundingMode.HALF_UP], 'HALF_UP');
  assert.throws(() => new BigDecimal('1').divide(new BigDecimal('0')), (ex) => {
    assert.ok(ex instanceof ArithmeticException);
    assert.deepEqual(Array.from(ex.__classes), ['java.lang.Throwable', 'java.lang.ArithmeticException', 'java.lang.Object', 'java.lang.RuntimeException', 'java.lang.Exception']);
    assert.equal(ex.message, 'Division by zero');
    return true;
  });
});

test('without BigInt (ES2020) the core loads, and a BigDecimal fails at its first use (TYPING.md: the runtime floor)', () => {
  const old = loadCore({ prepare: (context) => vm.runInContext('delete globalThis.BigInt', context) });
  assert.equal(vm.runInContext('typeof BigInt', old), 'undefined');
  assert.throws(() => new old.java.math.BigDecimal('1'), (ex) => ex.name === 'ReferenceError' && ex.message === 'BigInt is not defined');
});
