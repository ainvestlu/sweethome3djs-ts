// Font and FontMetrics (sh3djs/src/graphics2d/Font.ts and FontMetrics.ts, the graphics2d project: page-code wave, plan 3b, Task 5). They have no Java original (the JS edition's
// own classes, which stand for java.awt.Font and java.awt.FontMetrics): the reference is the JavaScript at the base (bd0730b, sh3djs/src/graphics2d.js, cited graphics2d.js:<line>),
// played on the harness's stubs 'document', 'getComputedStyle' and 'canvas' (tests/unit/support/browser-stubs.mjs; the cases "getComputedStyle of a hidden span..." and
// "a 2D canvas context..." of tests/unit/support/stub-fidelity-cases.cjs compare them with Chromium's answers). The scenarios of tests/unit/support/graphics2d-scenarios.mjs
// were run against the base once and their lines are tests/unit/fixtures/page/graphics2d/base-output.txt: FontMetrics (graphics2d.js:441-545: ascent, descent, height and the
// bounds of a text, from measureText's font box where the browser has one, else approximated from the size: 1.18 of it but for Times, Serif and Helvetica, 0.23 of that for the descent)
// and Font (:553-591: a descriptor as a CSS text or as an object, normalized by the browser's computed style, and toString).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadCore } from '../support/core.mjs';
import { SCENARIOS } from '../support/graphics2d-scenarios.mjs';

const BASE = [];
for (const line of readFileSync(new URL('../fixtures/page/graphics2d/base-output.txt', import.meta.url), 'utf8').split('\n')) {
  if (line !== '' && !line.startsWith('#')) {
    if (line.startsWith('S\t')) {
      const [, group, name] = line.split('\t');
      BASE.push({ group, name, lines: [] });
    } else {
      BASE[BASE.length - 1].lines.push(line);
    }
  }
}
const STUBS = ['document', 'getComputedStyle', 'canvas'];

for (const scenario of BASE.filter((entry) => entry.group === 'font')) {
  test(`the values of ${scenario.name} are the base's (graphics2d.js, base-output.txt)`, () => {
    const run = SCENARIOS.find((candidate) => candidate.name === scenario.name);
    assert.ok(run, scenario.name);
    assert.deepEqual(run.run(loadCore({ stubs: STUBS })), scenario.lines);
  });
}

test('the fixture of the base holds each scenario of the font group', () => {
  assert.deepEqual(BASE.filter((entry) => entry.group === 'font').map((entry) => entry.name), SCENARIOS.filter((scenario) => scenario.group === 'font').map((scenario) => scenario.name));
});

/** A page whose canvases record the texts their context measures (the canvas FontMetrics measures on is the next one made). */
function measuringPage() {
  const page = loadCore({ stubs: STUBS });
  const measured = [];
  const original = page.document.createElement;
  page.document.createElement = (name) => {
    const element = original(name);
    if (name === 'canvas') {
      const context = element.getContext('2d');
      const measure = context.measureText.bind(context);
      context.measureText = (text) => {
        measured.push([text, context.font]);
        return measure(text);
      };
    }
    return element;
  };
  return { page, measured };
}

test('FontMetrics measures "Llp" for the font and keeps the answer, but measures again after the bounds of a text, which leave it uncached (graphics2d.js:458-533)', () => {
  const { page, measured } = measuringPage();
  const metrics = new page.FontMetrics('10px Arial');
  assert.equal(metrics.getAscent(), 9);
  assert.equal(metrics.getDescent(), 2);
  assert.equal(metrics.getHeight(), 11);
  assert.deepEqual(measured, [['Llp', '10px Arial']]);
  const bounds = metrics.getStringBounds('abcd');
  assert.deepEqual([bounds.getX(), bounds.getY(), bounds.getWidth(), bounds.getHeight()], [0, -9, 24, 11]);
  assert.equal(metrics.getAscent(), 9);
  assert.deepEqual(measured.map((entry) => entry[0]), ['Llp', 'abcd', 'Llp']);
});

test('FontMetrics of a browser with no font box approximates the heights once and measures the width each time (graphics2d.js:513-532)', () => {
  const { page, measured } = measuringPage();
  const original = page.document.createElement;
  page.document.createElement = (name) => {
    const element = original(name);
    if (name === 'canvas') {
      const context = element.getContext('2d');
      const measure = context.measureText.bind(context);
      context.measureText = (text) => ({ width: measure(text).width });
    }
    return element;
  };
  const metrics = new page.FontMetrics('10px Times');
  assert.equal(metrics.getHeight(), 10);
  assert.equal(metrics.getDescent(), 2.3000000000000003);
  const wide = metrics.getStringBounds('abcdef');
  assert.equal(wide.getWidth(), 36);
  const narrow = metrics.getStringBounds('a');
  assert.deepEqual([narrow.getWidth(), narrow.getHeight()], [6, 10]);
  // measured through the first wrapper too: every compute measured the text
  assert.deepEqual(measured.map((entry) => entry[0]), ['Llp', 'abcdef', 'a']);
});

test('a canvas with no 2D context is a TypeError for FontMetrics, as for ImageTools (ruling P3b-T3-4)', () => {
  const page = loadCore({ stubs: STUBS });
  const original = page.document.createElement;
  page.document.createElement = (name) => (name === 'canvas' ? { getContext: () => null } : original(name));
  assert.throws(() => new page.FontMetrics('10px Arial').getAscent(), (error) => error.constructor.name === 'TypeError' && error.message === 'The canvas has no 2D context');
});

test('a Font keeps its size and family; the other parts of the normalized style are in toString only (graphics2d.js:553-591)', () => {
  const page = loadCore({ stubs: STUBS });
  const font = new page.Font('italic bold 10px Arial');
  assert.equal(font.size, '10px');
  assert.equal(font.family, 'Arial');
  assert.equal(font.toString(), '700 italic 10px Arial');
  assert.equal(Object.keys(font).sort().join(), 'family,size,style,weight');
});
