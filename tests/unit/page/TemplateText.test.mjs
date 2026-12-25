// TemplateText (sh3djs/src/ui/TemplateText.ts: the place holders of the page's templates, with no DOM; the page-code wave, plan 6, Task 2, ruling P6-C), against the base's own
// substitution, `JSComponent.substituteWithLocale` (sh3djs/src/toolkit.js:90-95: the regular expression /\@\{([a-zA-Z0-9_.]+)\}/g, the resource class up to the first point and the
// key after it), which the templates of the page keep using until Task 3 moves them here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const { TemplateText } = loadCore();

/** A lookup that records what it was asked and answers `<class|key>`. */
function recording() {
  const asked = [];
  return { asked, lookup: (resourceClass, key) => { asked.push([resourceClass, key]); return `<${resourceClass}|${key}>`; } };
}

test('substitute replaces every place holder with the lookup\'s text: the class is what precedes the first point, the key is the rest', () => {
  const { asked, lookup } = recording();
  assert.equal(TemplateText.substitute('@{A.b} x @{C.d.e}', lookup), '<A|b> x <C|d.e>');
  assert.deepEqual(asked, [['A', 'b'], ['C', 'd.e']]);
});

test('substitute gives a text without place holders back as it was, without asking', () => {
  const { asked, lookup } = recording();
  for (const text of ['', 'plain', '<b>@ {A.b}</b>', '@A.b', '{A.b}']) assert.equal(TemplateText.substitute(text, lookup), text);
  assert.deepEqual(asked, []);
});

test('a @{ that never closes, or that holds other characters, stays as written', () => {
  const { asked, lookup } = recording();
  assert.equal(TemplateText.substitute('a @{A.b and @{C.d', lookup), 'a @{A.b and @{C.d');
  assert.equal(TemplateText.substitute('@{A b.c} @{A-b.c} @{}', lookup), '@{A b.c} @{A-b.c} @{}');
  assert.deepEqual(asked, []);
  // the one that closes is replaced, the one before it that does not is not
  assert.equal(TemplateText.substitute('@{A.b @{C.d}', lookup), '@{A.b <C|d>');
});

test('a name with no point asks for an empty class and the whole name as the key, as the base does', () => {
  const { asked, lookup } = recording();
  assert.equal(TemplateText.substitute('@{name}', lookup), '<|name>');
  assert.deepEqual(asked, [['', 'name']]);
});

test('the lookup\'s text is put in as text: a $ pattern, markup or another place holder in it stays as it is, and it is not looked up again', () => {
  const asked = [];
  const answers = { 'A.b': '$& $1 <b>@{C.d}</b>', 'C.d': 'never' };
  const text = TemplateText.substitute('[@{A.b}][@{A.b}]', (resourceClass, key) => { asked.push(`${resourceClass}.${key}`); return answers[`${resourceClass}.${key}`]; });
  assert.equal(text, '[$& $1 <b>@{C.d}</b>][$& $1 <b>@{C.d}</b>]');
  assert.deepEqual(asked, ['A.b', 'A.b']);
});

// split: the pieces of a text whose place holders are replaced, a Swing label (an `<html>` value, javax.swing.plaf.basic.BasicHTML.isHTMLString) being a piece of its own. The base put
// the value of every place holder into `innerHTML`, so an `<html>` value was parsed as markup (the 19 localization files hold such values for the wizards' descriptions and a check box).
const pieces = (text, values) => JSON.parse(JSON.stringify(TemplateText.split(text, (resourceClass, key) => values[`${resourceClass}.${key}`])));

test('split gives a text with no label as one piece, the one substitute returns, and a text with no place holder as it was', () => {
  const values = { 'A.b': 'Bee', 'C.d.e': 'Dee' };
  const lookup = (resourceClass, key) => values[`${resourceClass}.${key}`];
  for (const text of ['@{A.b} x @{C.d.e}', 'plain', '', '@{A.b}', 'a @{A.b and @{C.d']) {
    assert.deepEqual(pieces(text, values), [{ text: TemplateText.substitute(text, lookup), label: false }]);
  }
});

test('split makes a piece of each value that is an HTML label, with the text before, between and after it', () => {
  const values = { 'A.label': '<html>one<br>two', 'A.plain': 'plain', 'A.other': '<HTML><b>x</b>' };
  assert.deepEqual(pieces('\n  @{A.label}\n', values), [{ text: '\n  ', label: false }, { text: '<html>one<br>two', label: true }, { text: '\n', label: false }]);
  // a label alone, or two of them side by side: no empty text between them
  assert.deepEqual(pieces('@{A.label}', values), [{ text: '<html>one<br>two', label: true }]);
  assert.deepEqual(pieces('@{A.label}@{A.other}', values), [{ text: '<html>one<br>two', label: true }, { text: '<HTML><b>x</b>', label: true }]);
  // the plain values join the text around them
  assert.deepEqual(pieces('a @{A.plain} b @{A.label} c @{A.plain}', values), [{ text: 'a plain b ', label: false }, { text: '<html>one<br>two', label: true }, { text: ' c plain', label: false }]);
  // a value that holds a tag but is not an <html> label is text, as Swing shows a label that does not start with <html>
  assert.deepEqual(pieces('@{A.t}', { 'A.t': '<b>x</b> <html>' }), [{ text: '<b>x</b> <html>', label: false }]);
});

test('split asks the lookup once per place holder, in the order of the text', () => {
  const { asked, lookup } = recording();
  TemplateText.split('@{A.b} @{C.d.e} @{A.b}', lookup);
  assert.deepEqual(asked, [['A', 'b'], ['C', 'd.e'], ['A', 'b']]);
});
