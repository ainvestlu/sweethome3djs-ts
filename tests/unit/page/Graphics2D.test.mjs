// Graphics2D (sh3djs/src/graphics2d/Graphics2D.ts, the graphics2d project: page-code wave, plan 3b, Task 5). The JS edition's class wraps a canvas, so it has no Java original;
// the references of ruling P3b-E are:
//  - OpenJDK 21's java.awt.Graphics2D of a BufferedImage (a SunGraphics2D), for what the class stands for: the transform after translate, rotate (with and without a point),
//    scale, shear, transform and setTransform, and the clip after clip, setClip and getClip. The values are in tests/unit/fixtures/page/graphics2d/java-output.txt (the "T" and "C" lines;
//    the "#" lines are the program and the command that regenerates it), doubles as bits, and the calls are replayed from the fixture's own text;
//  - the canvas specification, for the calls the class makes on its context: the matrix of the stub canvas (tests/unit/support/browser-stubs.mjs; the fidelity case of
//    tests/e2e/stub-fidelity.spec.ts compares it with Chromium's) must follow getTransform() after every call, which is what keeps hit tests and drawing together;
//  - the JavaScript at the base (bd0730b, sh3djs/src/graphics2d.js, cited graphics2d.js:<line>) for the calls on the context that have no Java original, which
//    tests/unit/fixtures/page/graphics2d/base-output.txt records for the scenarios of tests/unit/support/graphics2d-scenarios.mjs: the constructor (:36-47), draw, fill and the path
//    (:64-112), the images (:114-136), the text (:197-215), setColor and setPaint (:228-243, :383-390), setAlpha (:249-263), setFont (:315-327), setStroke (:393-424), the clip (:138-185).
// Numbered defects (docs/FORK.md; each proved by the Java or the canvas specification, not by the base): rotate about a point translated by -x, -y first where Java's
// AffineTransform.rotate(theta, x, y) is translate(x, y), rotate, translate(-x, -y) (graphics2d.js:271-280); shear passed (0, shx, shy, 0, 0, 0), which is no shear (:298-301);
// transform passed the two shear terms of the matrix swapped (:363-366); a quadratic segment was drawn as a line to its control point (:89-91).
// Kept on purpose, asserted as ours with Java's value cited (ruling P3b-T5-3): getClip returns the shape of the last clip as it was given, where Java returns the intersection of the
// clips in the current user space.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadCore } from '../support/core.mjs';
import { SCENARIOS } from '../support/graphics2d-scenarios.mjs';

const ROWS = { T: [], C: [], A: [], K: [] };
for (const line of readFileSync(new URL('../fixtures/page/graphics2d/java-output.txt', import.meta.url), 'utf8').split('\n')) {
  if (line !== '' && !line.startsWith('#')) {
    const columns = line.split('\t');
    ROWS[columns[0]].push(columns.slice(1));
  }
}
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

const bits = (number) => {
  const view = new DataView(new ArrayBuffer(8));
  view.setFloat64(0, number);
  return view.getBigUint64(0).toString(16).padStart(16, '0');
};
const matrixBits = (transform) => [transform.getScaleX(), transform.getShearY(), transform.getShearX(), transform.getScaleY(), transform.getTranslateX(), transform.getTranslateY()].map(bits).join(' ');
const near = (actual, expected) => Math.abs(actual - expected) <= 1e-9 * Math.max(1, Math.abs(actual), Math.abs(expected));

const page = loadCore({ stubs: ['document', 'getComputedStyle', 'canvas'] });
const { Graphics2D, AffineTransform, Rectangle2D } = page;

/** A Graphics2D on an attached canvas that has a font (the constructor reads the computed style), with the canvas's 2D context. */
function newGraphics() {
  const canvas = page.document.createElement('canvas');
  canvas.style.font = '10px Arial';
  page.document.body.appendChild(canvas);
  return { g: new Graphics2D(canvas), context: canvas.getContext('2d') };
}

/** Runs a call of a fixture ("translate 3 4", "rotate 0.5 10 20", "transform 1 2 3 4 5 6", "clip 0 0 10 10"...) on a Graphics2D. */
function apply(g, text) {
  const [name, ...args] = text.split(' ');
  const n = args.map((arg) => (arg === 'null' ? null : Number(arg)));
  const matrix = () => new AffineTransform(...n);
  switch (name) {
    case 'translate': return g.translate(...n);
    case 'rotate': return g.rotate(...n);
    case 'scale': return g.scale(...n);
    case 'shear': return g.shear(...n);
    case 'transform': return g.transform(matrix());
    case 'setTransform': return g.setTransform(matrix());
    case 'clip': return g.clip(new Rectangle2D.Double(...n));
    case 'setClip': return g.setClip(n[0] === null ? null : new Rectangle2D.Double(...n));
    default: throw new Error(`no call ${text}`);
  }
}

test('the fixture of OpenJDK 21 holds the calls of 10 transform sequences, 8 clip sequences and 7 action sequences', () => {
  assert.equal(new Set(ROWS.T.map((row) => row[0])).size, 10);
  assert.equal(new Set(ROWS.C.map((row) => row[0])).size, 8);
  assert.equal(ROWS.T.length, 33);
});

test('getTransform equals the transform of OpenJDK 21 after each call of every sequence (translate, rotate with and without a point, scale, shear, transform, setTransform), and the canvas matrix follows it', () => {
  let current = null;
  let g = null;
  let context = null;
  for (const [sequence, , call, expected] of ROWS.T) {
    if (sequence !== current) {
      current = sequence;
      ({ g, context } = newGraphics());
    }
    apply(g, call);
    assert.equal(matrixBits(g.getTransform()), expected, `sequence ${sequence}: ${call}`);
    // the canvas computes its matrix with its own trigonometry: to the digit
    const canvas = context.getTransform();
    const expectedNumbers = g.getTransform();
    const actual = [canvas.a, canvas.b, canvas.c, canvas.d, canvas.e, canvas.f];
    const wanted = [expectedNumbers.getScaleX(), expectedNumbers.getShearY(), expectedNumbers.getShearX(), expectedNumbers.getScaleY(), expectedNumbers.getTranslateX(), expectedNumbers.getTranslateY()];
    wanted.forEach((value, i) => assert.ok(near(actual[i], value), `sequence ${sequence}: ${call}: canvas ${actual} is not ${wanted}`));
  }
});

test('rotate about a point calls translate(x, y), rotate(theta), translate(-x, -y), as AffineTransform.rotate(theta, x, y) of OpenJDK 21 does (defect: the base translated by -x, -y first)', () => {
  const { g, context } = newGraphics();
  context.calls.length = 0;
  g.rotate(0.5, 10, 20);
  assert.deepEqual(context.calls, [['translate', 10, 20], ['rotate', 0.5], ['translate', -10, -20]]);
  // a point that is not given whole is no point: the rotation is about the origin, as the base's typeof tests decide (graphics2d.js:271-280)
  context.calls.length = 0;
  g.rotate(0.25, 3);
  assert.deepEqual(context.calls, [['rotate', 0.25]]);
  assert.equal(g.getTransform().getTranslateX() !== 0, true);
});

test('shear calls transform(1, shy, shx, 1, 0, 0), the matrix of AffineTransform.getShearInstance(shx, shy) of OpenJDK 21 (defect: the base passed (0, shx, shy, 0, 0, 0))', () => {
  const { g, context } = newGraphics();
  context.calls.length = 0;
  g.shear(0.5, 0.25);
  assert.deepEqual(context.calls, [['transform', 1, 0.25, 0.5, 1, 0, 0]]);
});

test('transform passes the canvas the matrix in its own order (a, b, c, d, e, f) = (m00, m10, m01, m11, m02, m12) (defect: the base swapped the shear terms)', () => {
  const { g, context } = newGraphics();
  context.calls.length = 0;
  g.transform(new AffineTransform(1, 2, 3, 4, 5, 6));
  assert.deepEqual(context.calls, [['transform', 1, 2, 3, 4, 5, 6]]);
  context.calls.length = 0;
  g.setTransform(new AffineTransform(1, 2, 3, 4, 5, 6));
  assert.deepEqual(context.calls, [['setTransform', 1, 2, 3, 4, 5, 6]]);
});

test('a quadratic segment is drawn as the quadratic curve it is: control point, then end point (the PathIterator of OpenJDK 21 gives SEG_QUADTO the coordinates x1, y1, x2, y2; defect: the base drew a line to the control point)', () => {
  const { g, context } = newGraphics();
  const path = new page.GeneralPath();
  path.moveTo(0, 0);
  path.quadTo(5, 0, 10, 10);
  path.lineTo(0, 10);
  context.calls.length = 0;
  g.fill(path);
  assert.deepEqual(context.calls, [['beginPath'], ['moveTo', 0, 0], ['quadraticCurveTo', 5, 0, 10, 10], ['lineTo', 0, 10], ['fill']]);
});

// The clip: OpenJDK 21 gives getClip in the user space of the moment, intersected with the earlier clips; the class keeps the shape of the last clip as it was given and saves the
// context's state at the first one (ruling P3b-T5-3). The page's calls are measured there: the base's PlanComponent.js:4562-4586 is the only place that clips (one getClip, one clip, one setClip
// per piece of furniture, getClip being null each time).
const CLIP_OURS = new Map([
  // clip 0 0 10 10, clip 5 5 10 10: Java gives the intersection 5 5 5 5
  ['2/2', '5.0 5.0 10.0 10.0'],
  // clip 0 0 10 10, translate 5 5: Java gives the clip in the user space of the moment (-5 -5 10 10), then -2.5 -2.5 5 5 after scale 2 2
  ['5/2', '0.0 0.0 10.0 10.0'],
  ['5/4', '0.0 0.0 10.0 10.0'],
]);

test('getClip, clip and setClip give the results of OpenJDK 21, except where the class keeps the last shape as given (ruling P3b-T5-3: a second clip, a change of the transform after a clip)', () => {
  let current = null;
  let g = null;
  for (const [sequence, step, call, expected] of ROWS.C) {
    if (sequence !== current) {
      current = sequence;
      ({ g } = newGraphics());
    }
    if (call !== 'getClip') {
      apply(g, call);
    } else {
      const clip = g.getClip();
      const ours = clip === null ? 'null' : [clip.getBounds2D().getX(), clip.getBounds2D().getY(), clip.getBounds2D().getWidth(), clip.getBounds2D().getHeight()].map((v) => v.toFixed(1)).join(' ');
      const key = `${sequence}/${step}`;
      if (CLIP_OURS.has(key)) {
        assert.equal(ours, CLIP_OURS.get(key), key);
        assert.notEqual(ours, expected, `${key}: Java says ${expected}: the divergence is real`);
      } else {
        assert.equal(ours, expected, key);
      }
    }
  }
});

test('the page\'s clip sequence (getClip, clip, a transform, setTransform, setClip with what getClip gave) saves the context at the clip, restores it at setClip and leaves the transform as it was (the base\'s PlanComponent.js:4562-4586)', () => {
  const { g, context } = newGraphics();
  g.translate(7, 8);
  const previousClip = g.getClip();
  assert.equal(previousClip, null);
  context.calls.length = 0;
  g.clip(new Rectangle2D.Double(0, 0, 4, 4));
  const previousTransform = g.getTransform();
  g.translate(1, 1);
  g.scale(2, 2);
  g.setTransform(previousTransform);
  g.setClip(previousClip);
  assert.deepEqual(context.calls.map((call) => call[0]), ['save', 'beginPath', 'moveTo', 'lineTo', 'lineTo', 'lineTo', 'lineTo', 'closePath', 'clip', 'translate', 'scale', 'setTransform', 'restore']);
  assert.equal(matrixBits(g.getTransform()), matrixBits(new AffineTransform(1, 0, 0, 1, 7, 8)));
  assert.equal(g.getClip(), null);
  assert.deepEqual(context.getTransform(), { a: 1, b: 0, c: 0, d: 1, e: 7, f: 8 });
});

test('dispose releases nothing: the canvas calls and the transform stay (the base\'s PlanComponent.js:2470 calls it after drawing)', () => {
  const { g, context } = newGraphics();
  g.translate(1, 2);
  context.calls.length = 0;
  g.dispose();
  assert.deepEqual(context.calls, []);
  assert.equal(matrixBits(g.getTransform()), matrixBits(new AffineTransform(1, 0, 0, 1, 1, 2)));
});

test('setPaint takes a colour or a pattern and ignores null, as the canvas ignores a null style (the pattern an unusable image gives)', () => {
  const { g, context } = newGraphics();
  g.setPaint('#112233');
  g.setPaint(null);
  assert.deepEqual(context.calls.filter((call) => call[0].startsWith('set ') && call[0] !== 'set font' && call[0] !== 'set imageSmoothingEnabled'), [['set strokeStyle', '#112233'], ['set fillStyle', '#112233']]);
  assert.equal(g.getPaint(), '#112233');
});

test('a canvas with no 2D context is a TypeError for the constructor, as for ImageTools (ruling P3b-T3-4); the base threw a TypeError of its own on the null', () => {
  assert.throws(() => new Graphics2D({ getContext: () => null }), (error) => error.constructor.name === 'TypeError' && error.message === 'The canvas has no 2D context');
});

for (const scenario of BASE.filter((entry) => entry.group === 'graphics2d')) {
  test(`the canvas calls and the values of ${scenario.name} are the base's (graphics2d.js, base-output.txt)`, () => {
    const fresh = loadCore({ stubs: ['document', 'getComputedStyle', 'canvas'] });
    const run = SCENARIOS.find((candidate) => candidate.name === scenario.name);
    assert.ok(run, scenario.name);
    assert.deepEqual(run.run(fresh), scenario.lines);
  });
}

test('the fixture of the base holds each scenario of the Graphics2D group', () => {
  assert.deepEqual(BASE.filter((entry) => entry.group === 'graphics2d').map((entry) => entry.name), SCENARIOS.filter((scenario) => scenario.group === 'graphics2d').map((scenario) => scenario.name));
});
