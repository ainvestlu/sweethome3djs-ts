// Unit tests of the java.math.BigDecimal(String) bridge of the page, sh3djs/src/core.js (the io wave, Task 4: HomeXMLHandler reads a
// piece's price and value added tax percentage with it). The JS edition holds Java's BigDecimal as a Big (big.js; the converter's
// type mapping), which keeps no scale (docs/FORK.md, "Findings left unfixed"): the bridge reads a text as Java does and gives its value.
// Every expected value is printed by OpenJDK 21, by the program tests/unit/fixtures/java-parse/decimal-parse.txt holds in its "#"
// lines (run with the source launcher; docs/TESTING.md, "The OpenJDK 21 harness"): 420 texts, each with the unscaled value and scale
// of new BigDecimal(text), or the exception's class and message and its cause's.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadCore } from '../support/core.mjs';

const page = loadCore();
const { BigDecimal, Big, NumberFormatException } = page;

const PARSE = readFileSync(new URL('../fixtures/java-parse/decimal-parse.txt', import.meta.url), 'utf8').split('\n')
  .filter((line) => line !== '' && !line.startsWith('#')).map((line) => line.split('\t'));
/** A Java class and message as the fixture prints them: the class, a space, the message as a JSON string (null for none). */
const classAndMessage = (text) => {
  const space = text.indexOf(' ');
  return [text.slice(0, space), JSON.parse(text.slice(space + 1))];
};

test('BigDecimal.parse(text) gives the value of new BigDecimal(text), or its exception (decimal-parse.txt, OpenJDK 21)', () => {
  assert.equal(PARSE.length, 420);
  for (const [json, unscaledOrError, scaleOrCause] of PARSE) {
    const text = JSON.parse(json);
    if (unscaledOrError.startsWith('!')) {
      assert.throws(() => BigDecimal.parse(text), (ex) => {
        const [javaClass, message] = classAndMessage(unscaledOrError.slice(1));
        assert.ok(ex instanceof NumberFormatException, json);
        assert.equal(ex.__classes[1], javaClass, json);
        // a null message is the Error's empty one
        assert.equal(ex.message, message === null ? '' : message, json);
        if (scaleOrCause === undefined) {
          assert.equal(ex.cause, undefined, json);
        } else {
          // the ArrayIndexOutOfBoundsException of Java's read past the end of the text's char[]
          const [causeClass, causeMessage] = classAndMessage(scaleOrCause);
          assert.equal(ex.cause.__classes[1], causeClass, json);
          assert.equal(ex.cause.message, causeMessage, json);
        }
        return true;
      });
    } else {
      const value = BigDecimal.parse(text);
      assert.ok(value instanceof Big, json);
      // the value unscaled * 10^-scale; zero has no sign, as in Java
      assert.ok(value.eq(new Big(`${unscaledOrError}e${-Number(scaleOrCause)}`)), `${json}: ${value}`);
      assert.ok(value.s > 0 || value.c[0] !== 0, json);
    }
  }
});

test('BigDecimal.parse reads what Big.js refuses: a leading +, the digits of other scripts, a point at the end', () => {
  assert.equal(BigDecimal.parse('+12.5').toString(), '12.5');
  assert.equal(BigDecimal.parse('١٢.٥').toString(), '12.5');
  assert.equal(BigDecimal.parse('12.').toString(), '12');
  assert.equal(BigDecimal.parse('-0').s, 1);
  assert.throws(() => new Big('+12.5'));
});
