// Unit tests of the core's runtime floor, docs/TYPING.md, "Known limits of the declarations": the core's syntax is ES5, so every
// browser parses it, and a built-in of a later edition that the core needs is reached at its first call, never when the script loads
// (the final review of plan 4, M4; the final review of the io wave, I1: sh3djs/src/core.js had come to call BigInt and to hold a
// \p{Nd} regular expression literal at load). Two checks:
// - the shipped and the tested core hold no regular expression literal an ES5 engine cannot parse: every literal's flags are among
//   g, i and m (ES5), and none holds a Unicode property escape (\p{...}, ES2018). A RegExp built with new RegExp(...) is reached only
//   when the code runs; a literal is compiled with the script. The literals are found by the TypeScript parser (the dev dependency
//   that compiles the core), so a "/" in a string or a comment is not taken for one;
// - the page's scripts load in a global object without BigInt (ES2020), or whose RegExp refuses a property escape (an engine before
//   ES2018; V8 cannot be made to refuse one in a literal, which the first check covers), and the first call that needs the missing
//   built-in throws the engine's own error, ReferenceError or SyntaxError.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import ts from 'typescript';
import { COMPILED_CORE, compiledOf, loadCore } from '../support/core.mjs';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));

/** The regular expression literals of the script at <code>file</code> (relative to the repo root), each [line, its text]. */
function regularExpressionLiterals(file) {
  const path = file.startsWith('/') ? file : ROOT + file;
  const source = ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.ES5, true, ts.ScriptKind.JS);
  assert.deepEqual(source.parseDiagnostics.map((diagnostic) => ts.flattenDiagnosticMessageText(diagnostic.messageText, ' ')), [],
    `${file} parses`);
  const literals = [];
  const visit = (node) => {
    if (node.kind === ts.SyntaxKind.RegularExpressionLiteral) {
      literals.push([source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1, node.text]);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return literals;
}

test('the core holds no regular expression literal an ES5 engine cannot parse: flags g, i, m only, no \\p{...} (TYPING.md)', () => {
  // [script, whether it holds a literal at all]: the zip library holds none, it needs only the bytes it is given
  const scripts = [['sh3djs/dist/lib/core.min.js', true], ['sh3djs/dist/lib/zip.min.js', false], [compiledOf('bridges'), true], [compiledOf('zip'), false], [COMPILED_CORE, true]];
  for (const [file, holdsLiterals] of scripts) {
    const literals = regularExpressionLiterals(file);
    if (holdsLiterals) assert.ok(literals.length > 0, `${file}: its literals are found`);
    const beyondES5 = literals.filter(([, text]) => !/\/[gim]*$/.test(text) || /\\[pP]\{/.test(text));
    assert.deepEqual(beyondES5, [], `${file}: literals beyond ES5`);
  }
  // the check itself sees what it must refuse
  assert.ok(!/\/[gim]*$/.test('/^\\p{Nd}$/u') && /\\[pP]\{/.test('/^\\p{Nd}$/u'));
});

test('without BigInt (ES2020) the core loads, and Float.toString of a float its fast path declines, Float.parseFloat, the Integer parses of more than nine digits and the Long parses fail at their first call', () => {
  const page = loadCore({ prepare: (context) => vm.runInContext('delete globalThis.BigInt', context) });
  assert.equal(vm.runInContext('typeof BigInt', page), 'undefined');
  // every script of the page loaded, the zip library's (zip.min.js) included
  assert.equal(vm.runInContext('typeof ZipArchive + typeof ZipWriter', page), 'functionfunction');
  const { Floats, Ints, Longs } = page;
  // 2 has a significand that is a power of two: its decimal comes from the exact arithmetic, on BigInts
  for (const call of [() => Floats.toString(2), () => Floats.parseFloat('1.5'), () => Ints.parseInt('1234567890'), () => Ints.parseInt('ff', 16), () => Ints.parseInt(''),
    () => Longs.parseLong('12')]) {
    assert.throws(call, (ex) => ex.name === 'ReferenceError' && ex.message === 'BigInt is not defined');
  }
  // an int of up to nine digits is read with plain numbers (P5-T5c-1), so it needs no BigInt
  assert.deepEqual([Ints.parseInt('12'), Ints.parseInt('-007'), Ints.parseInt('+999999999')], [12, -7, 999999999]);
  // what needs no BigInt works, the text of an ordinary float included (the browser's number printing answers it)
  assert.deepEqual([Floats.compare(1, 2), Floats.floatToIntBits(1), Floats.toString(1.5), Floats.toString(3.1415927)], [-1, 0x3f800000, '1.5', '3.1415927']);
});

test('without BigInt (ES2020) DecimalFormat prints every number but one whose digits end on a tie of its last fraction, which fails at its first call (P3-T6)', () => {
  const page = loadCore({ prepare: (context) => vm.runInContext('delete globalThis.BigInt', context) });
  page.navigator = { language: 'en' };
  const format = new page.DecimalFormat('0.##');
  // no rounding, or digits beyond the last fraction that decide without the exact value: no BigInt
  assert.deepEqual([1.5, 2.25, 3.1415927, 0.126, 0.124, -7].map((x) => format.format(x)), ['1.5', '2.25', '3.14', '0.13', '0.12', '-7']);
  // 0.125 ends on the 5 of its tie: the exact value of the double decides, on BigInts
  assert.throws(() => format.format(0.125), (ex) => ex.name === 'ReferenceError' && ex.message === 'BigInt is not defined');
});

test('with a RegExp that refuses \\p{...} (before ES2018) the core loads, and a digit of another script fails at its first read', () => {
  const page = loadCore({
    prepare: (context) => vm.runInContext(`(function () {
      var NativeRegExp = RegExp;
      var OlderRegExp = function RegExp(pattern, flags) {
        if (/\\\\[pP]\\{/.test(String(pattern))) {
          throw new SyntaxError('Invalid regular expression: /' + pattern + '/: Invalid escape');
        }
        return new NativeRegExp(pattern, flags);
      };
      OlderRegExp.prototype = NativeRegExp.prototype;
      globalThis.RegExp = OlderRegExp;
    })()`, context),
  });
  assert.throws(() => vm.runInContext('new RegExp("^\\\\p{Nd}$", "u")', page), { name: 'SyntaxError' });
  assert.equal(vm.runInContext('typeof ZipArchive + typeof ZipWriter', page), 'functionfunction');
  const { Ints } = page;
  const { BigDecimal } = page;
  // ASCII digits are read before the Unicode test
  assert.equal(Ints.parseInt('12'), 12);
  for (const call of [() => Ints.parseInt('٣'), () => new BigDecimal('1')]) {
    assert.throws(call, (ex) => ex.name === 'SyntaxError' && /Invalid escape/.test(ex.message));
  }
});
