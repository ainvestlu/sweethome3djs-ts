// Unit tests of BasicStroke and the Pisces stroker (Stroker, Dasher, Curve, Helpers) in our own TypeScript, sh3djs/src/core/lib/stroke/ (libraries
// wave, plan 2, Task 5). The expected values are what the old stroke script (the page's, before the switch) prints (ruling L2-C: OpenJDK 21 strokes with Marlin, so the reference of the
// stroke is the Pisces conversion the page runs today): tests/unit/fixtures/stroke/strokes.txt, whose "#" lines are the Node program that ran
// the old scripts in a vm context (docs/TESTING.md). Each data line is `<id> | <shape> | <stroke> => <result>`: this file reads the shape and the
// stroke back from the line, plays them on our TypeScript classes (loadCore(): the compiled core) and
// compares the result, which is the raw bits of each number (Float.floatToRawIntBits for the segments of createStrokedShape: the fixture prints the outline rounded to floats, which
// is why it could not tell a float container from a double one (defect 594); the hit tests at the end pin the precision; Double.doubleToRawLongBits for what the Stroker and the Dasher hand to their consumer). A NaN is printed as NaN. The notation
// of the shapes, the strokes and the results is described at the top of the program in the fixture.
//
// Not played, because nothing reaches them (ruling L2-T5-1): BasicStroke.equals and hashCode, RenderingEngine and PiscesRenderingEngine (their
// transform, normalisation and thin-line paths: createStrokedShape strokes with a null transform), TransformingPathConsumer2D, the Pisces Helpers
// and Curve members only those paths use, the Dasher's refusal of a negative phase (BasicStroke refuses it first), and the exceptions for an
// unsupported curve type.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { javaClassOf, loadCore } from '../../support/core.mjs';

const FIXTURE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'fixtures', 'stroke', 'strokes.txt');
const page = loadCore();
const { BasicStroke, Stroker, Dasher, StrokeCurve, GeneralPath, Ellipse2D, Line2D } = page;

const bits = new DataView(new ArrayBuffer(8));

/** Double.doubleToRawLongBits as 16 hex digits; a NaN is printed as NaN. */
function d(v) {
  if (Number.isNaN(v)) {
    return 'NaN';
  }
  bits.setFloat64(0, v);
  return bits.getBigUint64(0).toString(16).padStart(16, '0');
}

/** Float.floatToRawIntBits as 8 hex digits; a NaN is printed as NaN. */
function f(v) {
  if (Number.isNaN(v)) {
    return 'NaN';
  }
  bits.setFloat32(0, v);
  return bits.getUint32(0).toString(16).padStart(8, '0');
}

const sha = (text) => createHash('sha256').update(text, 'utf8').digest('hex').slice(0, 16);
const mask = (m) => m.replace(/-?[0-9]+(\.[0-9]+)?(E-?[0-9]+)?/g, '#');
const big = (parts) => {
  const text = parts.length === 0 ? 'empty' : parts.join(' | ');
  return text.length <= 400 ? text : `${parts.length} ${sha(text)}`;
};
const COUNTS = [2, 2, 4, 6, 0];
const SEG = ['M', 'L', 'Q', 'C', 'Z'];

/** The fixture: sections in order, each the list of its lines (the "#" lines are the program that printed it). */
function readFixture() {
  const sections = new Map();
  let cur = null;
  for (const line of fs.readFileSync(FIXTURE, 'utf8').split('\n')) {
    if (line.startsWith('#') || line === '') {
      continue;
    }
    if (line.startsWith('== ')) {
      cur = [];
      sections.set(line.slice(3), cur);
    } else {
      cur.push(line);
    }
  }
  return sections;
}

/** The shape of a spec, built on our classes. */
function shapeOf(spec) {
  const tok = spec.split(' ');
  if (tok[0] === 'ELLIPSE') {
    return new Ellipse2D.Float(...tok.slice(1).map(Number));
  }
  if (tok[0] === 'LINE') {
    return new Line2D.Float(...tok.slice(1).map(Number));
  }
  const p = new GeneralPath();
  for (let k = 0; k < tok.length; ) {
    const op = tok[k++];
    const n = { M: 2, L: 2, Q: 4, C: 6, Z: 0 }[op];
    const c = tok.slice(k, k + n).map(Number);
    k += n;
    ({ M: () => p.moveTo(...c), L: () => p.lineTo(...c), Q: () => p.quadTo(...c), C: () => p.curveTo(...c), Z: () => p.closePath() })[op]();
  }
  return p;
}

/** The arguments of a stroke spec, in the constructor's order. */
function argsOf(spec) {
  return spec.split(' ').map((kv) => {
    const [key, value] = kv.split('=');
    return key === 'dash' ? (value === '-' ? null : value.split(',').map(Number)) : Number(value);
  });
}

function segments(shape) {
  const it = shape.getPathIterator(null);
  const parts = [];
  while (!it.isDone()) {
    const c = new Float32Array(6);
    const t = it.currentSegment(c);
    parts.push([SEG[t], ...Array.from(c).slice(0, COUNTS[t]).map(f)].join(' '));
    it.next();
  }
  return parts;
}

const attempt = (compute) => {
  try {
    return compute();
  } catch (ex) {
    return `threw ${javaClassOf(ex)}: ${mask(String(ex.message))}`;
  }
};

function shapeResult(shape, stroke) {
  return attempt(() => big(segments(new BasicStroke(...argsOf(stroke)).createStrokedShape(shapeOf(shape)))));
}

function pipelineResult(shape, stroke) {
  const [w, cap = 2, join = 0, miter = 10, dash = null, phase = 0] = argsOf(stroke);
  const parts = [];
  const rec = (name) => (...v) => parts.push([name, ...v.map(d)].join(' '));
  const consumer = {
    moveTo: rec('M'), lineTo: rec('L'), quadTo: rec('Q'), curveTo: rec('C'), closePath: () => parts.push('Z'), pathDone: () => parts.push('done')
  };
  return attempt(() => {
    let chain = new Stroker(consumer, w, cap, join, miter);
    if (dash !== null) {
      chain = new Dasher(chain, dash, phase);
    }
    const it = shapeOf(shape).getPathIterator(null);
    const c = [0, 0, 0, 0, 0, 0];
    while (!it.isDone()) {
      const t = it.currentSegment(c);
      ({ 0: () => chain.moveTo(c[0], c[1]), 1: () => chain.lineTo(c[0], c[1]), 2: () => chain.quadTo(c[0], c[1], c[2], c[3]),
        3: () => chain.curveTo(c[0], c[1], c[2], c[3], c[4], c[5]), 4: () => chain.closePath() })[t]();
      it.next();
    }
    chain.pathDone();
    return big(parts);
  });
}

/** The Stroker and the Dasher fed by hand with the calls of an op list, even those a path iterator never makes (a second closePath in a row). */
function directResult(ops, stroke) {
  const [w, cap = 2, join = 0, miter = 10, dash = null, phase = 0] = argsOf(stroke);
  const parts = [];
  const rec = (name) => (...v) => parts.push([name, ...v.map(d)].join(' '));
  const consumer = {
    moveTo: rec('M'), lineTo: rec('L'), quadTo: rec('Q'), curveTo: rec('C'), closePath: () => parts.push('Z'), pathDone: () => parts.push('done')
  };
  return attempt(() => {
    let chain = new Stroker(consumer, w, cap, join, miter);
    if (dash !== null) {
      chain = new Dasher(chain, dash, phase);
    }
    const tok = ops.split(' ');
    for (let k = 0; k < tok.length; ) {
      const op = tok[k++];
      const n = { M: 2, L: 2, Q: 4, C: 6, Z: 0 }[op];
      const c = tok.slice(k, k + n).map(Number);
      k += n;
      ({ M: () => chain.moveTo(...c), L: () => chain.lineTo(...c), Q: () => chain.quadTo(...c), C: () => chain.curveTo(...c), Z: () => chain.closePath() })[op]();
    }
    chain.pathDone();
    return big(parts);
  });
}

/** The radius of curvature stubbed by the case's id: the same functions the fixture's program gave the old library. */
const ROC_STUBS = { 'exact-root': (t) => 2 * t, 'exact-root-later': (t) => 4 * t * t * t - 3 * t, 'no-root-exact': (t) => 3 * t,
  'negative-infinity': (t) => (t < 0.5 ? -Infinity : 2 * t), 'positive-infinity': (t) => (t < 0.5 ? Infinity : 2 * t) };

/** Curve's false position search with a stubbed radius of curvature, which no real curve brings to an exact zero. */
function curveResult(args, stroke, id) {
  const [x0, x1, x] = args.split(' ').map(Number);
  return attempt(() => {
    const c = new StrokeCurve();
    c.ROCsq = ROC_STUBS[id];
    return d(c.falsePositionROCsqMinusX(x0, x1, x, 1e-4));
  });
}

function ctorResult(spec) {
  return attempt(() => {
    const s = new BasicStroke(...argsOf(spec));
    const dash = s.getDashArray();
    return `ok ${d(s.getLineWidth())} ${s.getEndCap()} ${s.getLineJoin()} ${d(s.getMiterLimit())} ${dash === null ? '-' : dash.map(d).join(',')} ${d(s.getDashPhase())}`;
  });
}

/** Plays a section of `<id> | <shape> | <stroke> => <result>` lines on one of the functions above and compares each line. */
function playCases(name, play) {
  test(name, () => {
    const lines = readFixture().get(name);
    assert.ok(lines && lines.length > 0, `the fixture has no section ${name}`);
    const wrong = [];
    for (const line of lines) {
      const [left, expected] = line.split(' => ');
      const fields = left.split(' | ');
      const actual = play(...fields.slice(1), fields[0]);
      if (actual !== expected) {
        wrong.push(`${left}\n  expected ${expected}\n  actual   ${actual}`);
      }
    }
    assert.equal(wrong.length, 0, `${wrong.length} of ${lines.length} lines differ; the first:\n${wrong.slice(0, 3).join('\n')}`);
  });
}

for (const name of ['joins-caps', 'widths', 'shapes', 'miter', 'dashes', 'editor', 'boundary', 'rare', 'random', 'random2']) {
  playCases(`shape-${name}`, shapeResult);
  playCases(`pipeline-${name}`, pipelineResult);
}
playCases('pipeline-direct', directResult);
playCases('ctor', ctorResult);
playCases('curve-false-position', curveResult);

test('ctor-dash-copy: the constructor and getDashArray copy the dash array', () => {
  const lines = readFixture().get('ctor-dash-copy');
  const dash = [3, 1];
  const s = new BasicStroke(1, 0, 0, 10, dash, 0);
  dash[0] = 99;
  const got = s.getDashArray();
  got[1] = 77;
  assert.equal(`constructor copies, getDashArray copies => ${s.getDashArray().map(d).join(',')} ${s.getDashArray() === s.getDashArray()}`, lines[0]);
  assert.equal(`no dash => ${new BasicStroke(2).getDashArray()}`, lines[1]);
});

test('constants: the cap and join values', () => {
  const [line] = readFixture().get('constants');
  assert.equal(`CAP_BUTT, CAP_ROUND, CAP_SQUARE, JOIN_MITER, JOIN_ROUND, JOIN_BEVEL => ${[BasicStroke.CAP_BUTT, BasicStroke.CAP_ROUND, BasicStroke.CAP_SQUARE,
    BasicStroke.JOIN_MITER, BasicStroke.JOIN_ROUND, BasicStroke.JOIN_BEVEL].join(' ')}`, line);
});

// Defect 593 (ruling L2-T5-11): the script and OpenJDK 8's Pisces never return from a dashed line with a NaN or infinite length, or from a NaN, infinite
// or huge phase; a home file can hold all three (Float.parseFloat reads NaN and Infinity; Polyline3D strokes every dashed polyline). Ours returns.
// Each case runs in a child process under a timeout, so a regression fails the test instead of freezing the suite; what is asserted is that it
// terminates with a path of a sane size (the bits are not asserted: no old library can print them).
const CORE_MJS = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'support', 'core.mjs');
const TERMINATION_CASES = [
  ['a NaN point of a dashed line', "p.lineTo(NaN, 3); p.lineTo(4, 4); s = new BasicStroke(1, 0, 0, 10, [2, 2], 0);"],
  ['an infinite point of a dashed line', "p.lineTo(Infinity, 3); s = new BasicStroke(1, 0, 0, 10, [2, 2], 0);"],
  ['a phase of 1e17', "p.lineTo(4, 0); s = new BasicStroke(1, 0, 0, 10, [2, 2], 1e17);"],
  ['an infinite phase', "p.lineTo(4, 0); s = new BasicStroke(1, 0, 0, 10, [2, 2], Infinity);"],
  ['a NaN phase', "p.lineTo(4, 0); s = new BasicStroke(1, 0, 0, 10, [2, 2], NaN);"],
  ['a huge finite line with a tiny dash', "p.lineTo(1e30, 0); s = new BasicStroke(1, 0, 0, 10, [1e-3, 1e-3], 0);"],
  ['a huge finite quadratic with a tiny dash', "p.quadTo(1e30, 0, 2e30, 1); s = new BasicStroke(1, 0, 0, 10, [1e-3, 1e-3], 0);"],
  ['a huge finite cubic with a tiny dash', "p.curveTo(1e30, 0, 2e30, 1, 3e30, 0); s = new BasicStroke(1, 0, 0, 10, [1e-3, 1e-3], 0);"],
  ['the dashes of a polyline as ShapeTools builds them, on an infinite phase', "p.lineTo(40, 0); const k = Math.fround(0.3); const dash = [Math.fround(1) * k, Math.fround(3) * k]; s = new BasicStroke(k, 2, 1, 10, dash, Infinity * (dash[0] + dash[1]));"]
];

test('a dashed stroke returns on a NaN or infinite length, a NaN, infinite or huge phase and a huge curve (defect 593, L2-T5-11)', () => {
  for (const [what, setup] of TERMINATION_CASES) {
    const script = `import { loadCore } from ${JSON.stringify(CORE_MJS)};
      const { BasicStroke, GeneralPath } = loadCore();
      const p = new GeneralPath(); p.moveTo(0, 0); let s;
      ${setup}
      const shape = s.createStrokedShape(p);
      let n = 0; for (const it = shape.getPathIterator(null); !it.isDone(); it.next()) n++;
      console.log('segments ' + n);`;
    const run = spawnSync(process.execPath, ['--input-type=module', '-e', script], { timeout: 30000, encoding: 'utf8' });
    assert.equal(run.status, 0, `${what}: ${run.error ? run.error.message : run.stderr}`);
    const n = Number(/segments (\d+)/.exec(run.stdout)[1]);
    assert.ok(n > 0 && n < 1000, `${what}: ${n} segments`);
  }
});

test('a dashed curve with a NaN or infinite control point throws a TypeError, as the script does (ruling L2-T5-11)', () => {
  for (const bad of ['NaN', 'Infinity']) {
    const p = new GeneralPath();
    p.moveTo(0, 0);
    p.curveTo(Number(bad), 1, 2, 3, 4, 5);
    const stroke = new BasicStroke(1, 0, 0, 10, [2, 2], 0);
    assert.throws(() => stroke.createStrokedShape(p), (ex) => javaClassOf(ex) === "TypeError" || ex.name === "TypeError", bad);
  }
});

/** The segments createStrokedShape gives for a straight line of the given length (our own output, compared with itself: no old library can print these). */
function dashedLine(length, dash, phase) {
  const p = new GeneralPath();
  p.moveTo(0, 0);
  p.lineTo(length, 0);
  return segments(new BasicStroke(1, 0, 0, 10, dash, phase).createStrokedShape(p)).join('\n');
}

test('a long pattern with a phase just below the limit returns at once: the whole turns are taken off first, as Marlin does (defect 593)', () => {
  const dash = [];
  for (let i = 0; i < 240; i++) {
    dash.push(1 + (i % 3));
  }
  const cycle = dash.reduce((a, b) => a + b, 0);
  const started = Date.now();
  const phase = 15900000 * cycle + 5;
  const walked = dashedLine(4, dash, phase);
  assert.ok(Date.now() - started < 3000, `${Date.now() - started} ms: the constructor walks the pattern one dash at a time (14 s for 240 entries)`);
  assert.equal(walked, dashedLine(4, dash, 5), 'the whole turns change nothing but the time (an even number of turns of an even pattern)');
});

test('the limit of the phase is Marlin\'s 16 000 000 turns: a phase of 16 000 001.33 turns starts the pattern at 0, one of 15 999 998.67 walks to its remainder (defect 593)', () => {
  // [1, 2] has a cycle of 3: 48000004 / 3 = 16 000 001.33 turns, 47999996 / 3 = 15 999 998.67 turns (remainder 2)
  assert.equal(dashedLine(10, [1, 2], 48000004), dashedLine(10, [1, 2], 0));
  assert.equal(dashedLine(10, [1, 2], 47999996), dashedLine(10, [1, 2], 2));
  assert.notEqual(dashedLine(10, [1, 2], 2), dashedLine(10, [1, 2], 0));
});

test('a segment or a curve of exactly 16 000 000 turns of the pattern is given as one piece; the limit is exclusive (defect 593)', () => {
  for (const setup of ['p.lineTo(32000000, 0);', 'p.quadTo(16000000, 0, 32000000, 0);']) {
    const script = `import { loadCore } from ${JSON.stringify(CORE_MJS)};
      const { BasicStroke, GeneralPath } = loadCore();
      const p = new GeneralPath(); p.moveTo(0, 0); ${setup}
      const shape = new BasicStroke(1, 0, 0, 10, [1, 1], 0).createStrokedShape(p);
      let n = 0; for (const it = shape.getPathIterator(null); !it.isDone(); it.next()) n++;
      console.log('segments ' + n);`;
    const run = spawnSync(process.execPath, ['--input-type=module', '-e', script], { timeout: 30000, encoding: 'utf8' });
    assert.equal(run.status, 0, `${setup} ${run.error ? run.error.message : run.stderr}`);
    assert.ok(Number(/segments (\d+)/.exec(run.stdout)[1]) < 100, setup);
  }
});

test('the phase guard resets at exactly 16 000 000 turns even where the product of the turns and the cycle is not the phase (defect 593)', () => {
  // 519042606.6960208 / 32.4401629185013 is exactly 16e6 in doubles, but 16e6 * 32.4401629185013 is not that phase: a `<=` in the guard would take
  // the 16e6 turns off and leave a phase of -5.96e-8, which the Stroker would be handed as a first dash of a different length
  const stroke = (phase) => directResult('M 0 0 L 100 0', `w=1 cap=0 join=0 miter=10 dash=32.4401629185013 phase=${phase}`);
  assert.equal(stroke('519042606.6960208'), stroke('0'));
});

// Defect 594: the outline BasicStroke.createStrokedShape returns is a Path2D.Double, as OpenJDK 21's DMarlinRenderingEngine builds it
// (RenderingEngine.createStrokedShape -> DMarlinRenderingEngine.createStrokedShape: `new Path2D.Double(Path2D.WIND_NON_ZERO)`). The old
// stroke script kept doubles; our first port stored floats, which moved the edge up to an ulp and flipped a hit test whose rectangle corner
// lies within that of the edge. Each row is [point count, [the points, thickness, then the rectangle's x0, y0, x1, y1, all as float bits],
// intersects], printed by OpenJDK 21 running `new BasicStroke(thickness).createStrokedShape(path).intersects(rectangle)` on a path of
// lines (a Rectangle2D.Float from the first corner grown to the second).
const OUTLINE_HITS = [
  [2, [-1061601766, -1049216447, -1035103364, 1112740832, 1077936128, -1036185285, 1110416768, -1032662670, 1107460996], 1],
  [2, [-1034538148, -1038131000, 1101923034, 1116817436, 1086267648, -1035125494, -1040643943, -1031681467, -1044530904], 1],
  [3, [1110093684, 1110265204, 1107673500, -1063329860, -1031522306, -1031455861, 1077936128, -1040392834, -1036251650, -1043481880, -1033137289], 1],
  [3, [-1055744159, -1033168894, 1109244174, 1115605974, 1117310539, 1112280208, 1073873254, 1110929553, 1114746156, 1109285337, 1111499941], 1],
  [2, [-1028263213, 1103914020, 1120365260, -1036706085, 1093424506, 1120287264, -1038270035, 1121167744, -1042180535], 0],
  [2, [-1031095494, -1056173006, -1028634906, -1051762319, 1088567932, -1028277920, -1048065889, -1026622776, -1047774770], 0],
  [3, [1100553310, 1118774291, -1036215207, 1092798862, 1084909545, 1117171942, 1093806978, 1067533169, 1117673811, -1053749693, 1118966970], 0],
  [3, [1108048818, -1027725950, -1035739015, 1115843952, 1101755784, 1076924900, 1071403188, -1041714362, 1111681062, -1045731527, 1114809491], 0],
];

test('defect 594: a stroked outline keeps doubles, so a rectangle at its edge hits as in Java', () => {
  const view = new DataView(new ArrayBuffer(4));
  const float = (bits) => { view.setInt32(0, bits); return view.getFloat32(0); };
  for (const [n, bits, expected] of OUTLINE_HITS) {
    const path = new page.GeneralPath();
    for (let k = 0; k < n; k++) {
      const x = float(bits[2 * k]);
      const y = float(bits[2 * k + 1]);
      if (k === 0) path.moveTo(x, y); else path.lineTo(x, y);
    }
    const [thickness, x0, y0, x1, y1] = bits.slice(2 * n).map(float);
    const outline = new page.BasicStroke(thickness).createStrokedShape(path);
    assert.ok(outline instanceof page.GeomPath2D.Double);
    const rectangle = new page.Rectangle2D.Float(x0, y0, 0, 0);
    rectangle.add(x1, y1);
    assert.equal(outline.intersects(rectangle), expected === 1);
  }
});

test('the stroke library is plain globals: no java.awt, no sun.java2d (page-code wave, plan 2, P2-A)', () => {
  assert.equal(typeof BasicStroke, 'function');
  assert.equal(typeof StrokeCurve, 'function');
  assert.equal(typeof page.Stroke, 'undefined', 'Stroke is an interface: nothing is emitted');
  assert.equal(typeof page.StrokeHelpers.subdivide, 'function');
  // the private nested classes are not page globals: they are BasicStroke.Path2DConsumer, Dasher.LengthIterator and Stroker.PolyStack
  for (const name of ['Path2DConsumer', 'LengthIterator', 'PolyStack']) {
    assert.equal(typeof page[name], 'undefined');
  }
  const member = (object, ...names) => names.reduce((x, n) => (x === undefined || x === null ? undefined : Reflect.get(x, n)), object);
  assert.equal(member(page, 'java', 'awt'), undefined);
  assert.equal(member(page, 'sun', 'java2d'), undefined);
  assert.equal(member(page, 'sun', 'awt'), undefined);
  assert.equal(typeof Reflect.get(page, 'Curve'), 'undefined', 'the simple name Curve is neither the stroker\'s nor the area\'s');
});
