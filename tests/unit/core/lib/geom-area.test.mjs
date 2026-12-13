// Unit tests of java.awt.geom.Area, in our own TypeScript, with the machinery under it (sun.awt.geom.AreaOp, Edge, CurveLink, ChainEnd and
// Crossings), sh3djs/src/core/lib/geom/ (libraries wave, plan 2, Task 4). The expected values are what OpenJDK 21 prints:
// tests/unit/fixtures/geom/area.txt, whose "#" lines are the Java program (docs/TESTING.md, "The OpenJDK 21 harness"). playAll() below plays
// the same program on the staged TypeScript classes (loadGeom(): the build of sh3djs/tsconfig.geom.json, ruling L2-A), section by section, and
// each test compares one section with the fixture's. The Java program is the reference, line by line: where this file and the Java disagree,
// the Java is right. Doubles are compared as their bits (Double.doubleToLongBits), floats as Float.floatToRawIntBits; a big result compares a
// SHA-256 prefix of its full text. What the classes are fed (the shapes as path specs, the transforms, the rectangles, the operation chains)
// is the fixture's own "inputs" section, so that the Java and this file cannot drift apart.
//
// The shapes are test-made java.awt.Shape objects whose path iterator walks a spec ("N:" the non-zero winding rule, "E:" the even-odd one,
// then M/L/Q/C/Z with their coordinates, a trailing f a float): Task 3's classes (Path2D, the curved shapes) are not on this branch.
//
// Not played, because nothing reaches them (ruling L2-T4-1): Area.isPolygonal, isRectangular, reset, equals and getBounds (the integer
// rectangle); getPathIterator(at, flatness), which needs Task 3's FlatteningPathIterator (ruling L2-T4-2); Crossings.NonZero, its
// accumulateLine/Quad/Cubic and findCrossings(PathIterator) (only Path2D-like callers use them); the debugging prints of Edge, AreaOp and
// Crossings; Area's contains(Point2D) and contains/intersects(Rectangle2D) are the Shape contract and are played.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import vm from 'node:vm';
import { loadGeom, loadOldGeom } from '../../support/geom.mjs';

const page = loadGeom();

const bits = new DataView(new ArrayBuffer(8));

/** Double.doubleToLongBits as the 16 hex digits Java's %016x prints (a NaN is always 7ff8000000000000). */
function d(v) {
  if (Number.isNaN(v)) {
    return '7ff8000000000000';
  }
  bits.setFloat64(0, v);
  return bits.getBigUint64(0).toString(16).padStart(16, '0');
}

/** Float.floatToRawIntBits as the 8 hex digits Java's %08x prints. */
function fl(v) {
  bits.setFloat32(0, v);
  return bits.getUint32(0).toString(16).padStart(8, '0');
}

/** The double bits (16 hex digits) back to the double. */
function fromBits(text) {
  bits.setBigUint64(0, BigInt(`0x${text}`));
  return bits.getFloat64(0);
}

/** Math.nextUp and Math.nextDown of a non-negative double. */
function nextUp(v) {
  if (v === 0) {
    return Number.MIN_VALUE;
  }
  bits.setFloat64(0, v);
  bits.setBigUint64(0, bits.getBigUint64(0) + 1n);
  return bits.getFloat64(0);
}

function nextDown(v) {
  bits.setFloat64(0, v);
  bits.setBigUint64(0, bits.getBigUint64(0) - 1n);
  return bits.getFloat64(0);
}

const hex = (...a) => a.flat().map(d).join(' ');
const sha = (text) => createHash('sha256').update(text, 'utf8').digest('hex').slice(0, 16);
const bit = (b) => (b ? '1' : '0');

/** The Java classes this program expects an exception to be one of: the one the exception lists is the one printed. */
const JAVA_EXCEPTIONS = ['java.util.NoSuchElementException', 'java.lang.InternalError', 'java.lang.NullPointerException'];

/** What a computation returns, or what it throws: `threw <class>: <message>` with every number replaced by # (Java and JavaScript print numbers differently). */
function safe(run) {
  try {
    return run();
  } catch (ex) {
    const named = ex.__classes ? JAVA_EXCEPTIONS.find((name) => ex.__classes.includes(name)) : undefined;
    return `threw ${named ?? ex.name}: ${String(ex.message).replace(/-?[0-9]+(\.[0-9]+)?(E-?[0-9]+)?/g, '#')}`;
  }
}

/** The fixture: the lines after each "== name" line, the "#" lines (the Java program) left out. */
function fixtureSections() {
  const sections = new Map();
  let current = null;
  for (const line of fs.readFileSync(new URL('../../fixtures/geom/area.txt', import.meta.url), 'utf8').split('\n')) {
    if (line.startsWith('#') || line === '') {
      continue;
    }
    if (line.startsWith('== ')) {
      current = [];
      sections.set(line.slice(3), current);
    } else {
      current.push(line);
    }
  }
  return sections;
}

const fixture = fixtureSections();

/** What the Java program fed Area: the shapes (name and spec), the key and tested names, the transforms, the rectangles and the chains. */
function inputs() {
  const result = { shapes: [], nonfinite: [], key: [], tested: [], xforms: [], rects: [], chains: [] };
  for (const line of fixture.get('inputs')) {
    const space = line.indexOf(' ');
    const kind = line.slice(0, space);
    const rest = line.slice(space + 1);
    if (kind === 'shape') {
      const at = rest.indexOf(' ');
      (rest.startsWith('nan') || rest.startsWith('inf') || rest.startsWith('ninf') ? result.nonfinite : result.shapes).push([rest.slice(0, at), rest.slice(at + 1)]);
    } else if (kind === 'key') {
      result.key = rest.split(' ');
    } else if (kind === 'tested') {
      result.tested = rest.split(' ');
    } else if (kind === 'xform') {
      result.xforms.push(rest);
    } else if (kind === 'rect') {
      result.rects.push(rest.split(' ').map(fromBits));
    } else {
      result.chains.push(rest);
    }
  }
  return result;
}

const input = inputs();

/** The numbers of a spec: a trailing f is a float. */
function num(token) {
  return token.endsWith('f') ? Math.fround(Number(token.slice(0, -1))) : Number(token);
}

/**
 * Plays the Java program of the fixture on the classes of one library: the new one (loadGeom) or, for ruling L2-E's record, the old one
 * (loadOldGeom, `old` true). Every printed line goes through safe(): a throw while computing it becomes the line `threw <class>: <message>`,
 * so that one missing member of the old library costs one line, not a section.
 */
function playAll(lib, old) {
  const { Area, AffineTransform, Line2D, PathIterator, Point2D, Rectangle2D } = lib.java.awt.geom;
  // a Java float[]: a Float32Array of the library's realm; the old library has none, and its iterator tells a float[] by the name JSweet gives
  // that overload, over a plain array
  const Float32 = vm.runInContext('Float32Array', lib);
  const floats = () => (old ? new Array(6).fill(0) : new Float32(6));
  const floatSegment = (it, c) => (old ? it.currentSegment$float_A(c) : it.currentSegment(c));
  const out = new Map();
  let cur = [];
  const section = (name) => {
    cur = [];
    out.set(name, cur);
  };
  const p = (line) => {
    cur.push(safe(line));
  };

  class TestPath {
    constructor(spec, rule) {
      this.rule = rule;
      this.types = [];
      this.coords = [];
      this.index = 0;
      const body = spec.trim();
      const tokens = body === '' ? [] : body.split(/ +/);
      let k = 0;
      while (k < tokens.length) {
        const t = tokens[k++];
        const n = t === 'M' || t === 'L' ? 2 : t === 'Q' ? 4 : t === 'C' ? 6 : 0;
        const c = [];
        for (let j = 0; j < n; j++) {
          c.push(num(tokens[k++]));
        }
        this.types.push(t === 'M' ? PathIterator.SEG_MOVETO : t === 'L' ? PathIterator.SEG_LINETO : t === 'Q' ? PathIterator.SEG_QUADTO
          : t === 'C' ? PathIterator.SEG_CUBICTO : PathIterator.SEG_CLOSE);
        this.coords.push(c);
      }
    }

    getWindingRule() {
      return this.rule;
    }

    isDone() {
      return this.index >= this.types.length;
    }

    next() {
      this.index++;
    }

    // geom.js calls the overload of a double[] by the name JSweet gives it
    currentSegment$double_A(c) {
      return this.currentSegment(c);
    }

    currentSegment(c) {
      const s = this.coords[this.index];
      for (let j = 0; j < s.length; j++) {
        c[j] = s[j];
      }
      return this.types[this.index];
    }
  }
  TestPath.__interfaces = ['java.awt.geom.PathIterator'];

  /** A Shape that is only a path: Area reads it through getPathIterator(null). */
  class TestShape {
    constructor(full) {
      this.rule = full.startsWith('E:') ? PathIterator.WIND_EVEN_ODD : PathIterator.WIND_NON_ZERO;
      this.spec = full.slice(2);
    }

    getPathIterator() {
      return new TestPath(this.spec, this.rule);
    }

    // geom.js calls the overload of a transform by the name JSweet gives it
    getPathIterator$java_awt_geom_AffineTransform() {
      return this.getPathIterator();
    }
  }
  TestShape.__interfaces = ['java.awt.Shape'];

  const area = (spec) => new Area(new TestShape(spec));
  const specOf = (name) => (input.shapes.find((s) => s[0] === name) ?? input.nonfinite.find((s) => s[0] === name))[1];
  const byName = (name) => area(specOf(name));
  const OPS = ['+', '-', '&', '^'];
  const applyTo = (a, op, b) => {
    if (op === '+') {
      a.add(b);
    } else if (op === '-') {
      a.subtract(b);
    } else if (op === '&') {
      a.intersect(b);
    } else {
      a.exclusiveOr(b);
    }
  };
  const apply = (op, a, b) => {
    const r = new Area(a);
    applyTo(r, op, b);
    return r;
  };
  const segmentPoints = (t) => (t === 0 || t === 1 ? 1 : t === 2 ? 2 : t === 3 ? 3 : 0);

  const desc = (a) => {
    let s = `${a.isEmpty() ? 'E' : '-'}${a.isSingular() ? 'S' : '-'}`;
    const b = a.getBounds2D();
    s += ` ${hex(b.getX(), b.getY(), b.getWidth(), b.getHeight())}`;
    const it = a.getPathIterator(null);
    s += ` w${it.getWindingRule()}`;
    const c = new Array(6).fill(0);
    while (!it.isDone()) {
      const t = it.currentSegment(c);
      s += ` | ${t}`;
      for (let i = 0; i < 2 * segmentPoints(t); i++) {
        s += ` ${d(c[i])}`;
      }
      it.next();
    }
    return s;
  };

  let seed = 0;
  const rnd = (n) => {
    seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff;
    return (seed >> 16) % n;
  };
  const randomSpec = (kind) => {
    let s = rnd(2) === 0 ? 'N:' : 'E:';
    const subs = 1 + rnd(2);
    for (let u = 0; u < subs; u++) {
      const n = 3 + rnd(5);
      for (let i = 0; i < n; i++) {
        let seg = i === 0 ? 'M' : 'L';
        if (kind === 2 && i > 0 && rnd(3) === 0) {
          seg = rnd(2) === 0 ? 'Q' : 'C';
        }
        s += seg;
        const pts = seg === 'Q' ? 2 : seg === 'C' ? 3 : 1;
        for (let k = 0; k < pts; k++) {
          const x = kind === 1 ? Math.fround(rnd(1000) * 0.0137) : rnd(7);
          const y = kind === 1 ? Math.fround(rnd(1000) * 0.0091) : rnd(7);
          s += ` ${x} ${y}`;
        }
        s += ' ';
      }
      s += 'Z ';
    }
    return s.trim();
  };

  const xform = (spec) => {
    const at = new AffineTransform();
    for (const call of spec.split(';')) {
      const t = call.trim().split(/ +/);
      const v = t.slice(1).map(Number);
      if (t[0] === 'T') {
        at.translate(v[0], v[1]);
      } else if (t[0] === 'S') {
        at.scale(v[0], v[1]);
      } else if (t[0] === 'R') {
        at.rotate(v[0]);
      } else if (t[0] === 'C') {
        at.rotate(v[0], v[1], v[2]);
      } else if (t[0] === 'H') {
        at.shear(v[0], v[1]);
      }
    }
    return at;
  };

  const bigSpec = (n, shift) => {
    let s = 'E:';
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const x = 3 * i + shift;
        const y = 3 * j + shift;
        s += `M ${x} ${y} L ${x + 2} ${y} L ${x + 2} ${y + 2} L ${x} ${y + 2} Z `;
      }
    }
    return s.trim();
  };

  section('inputs');
  for (const s of input.shapes) {
    p(() => `shape ${s[0]} ${s[1]}`);
  }
  for (const s of input.nonfinite) {
    p(() => `shape ${s[0]} ${s[1]}`);
  }
  p(() => `key ${input.key.join(' ')}`);
  p(() => `tested ${input.tested.join(' ')}`);
  for (const x of input.xforms) {
    p(() => `xform ${x}`);
  }
  for (const r of input.rects) {
    p(() => `rect ${hex(r)}`);
  }
  for (const c of input.chains) {
    p(() => `chain ${c}`);
  }

  section('build');
  for (const s of input.shapes) {
    p(() => `${s[0]} ${desc(area(s[1]))}`);
  }
  p(() => `rect.double ${desc(new Area(new Rectangle2D.Double(1.5, 2.5, 3, 4)))}`);
  p(() => `rect.float ${desc(new Area(new Rectangle2D.Float(Math.fround(0.1), Math.fround(0.2), Math.fround(3.3), Math.fround(4.4))))}`);
  p(() => `rect.negative ${desc(new Area(new Rectangle2D.Double(1, 1, -2, 3)))}`);
  p(() => `rect.zero ${desc(new Area(new Rectangle2D.Double(1, 1, 0, 0)))}`);
  p(() => `line2d ${desc(new Area(new Line2D.Double(0, 0, 4, 4)))}`);
  p(() => `none ${desc(new Area())}`);
  p(() => `copy ${desc(new Area(byName('circle')))}`);
  p(() => `clone ${desc(byName('pentaN').clone())}`);

  section('build-nonfinite');
  for (const s of input.nonfinite) {
    p(() => `${s[0]} ${desc(area(s[1]))}`);
  }

  section('ops-full');
  for (const a of input.key) {
    for (const b of input.key) {
      for (const op of OPS) {
        p(() => {
          const x = byName(a);
          const y = byName(b);
          const before = desc(x);
          const yd = desc(y);
          const r = apply(op, x, y);
          return `${a} ${op} ${b} ${desc(r)} ; ${desc(x) === before ? '=' : '!'}${desc(y) === yd ? '=' : '!'}`;
        });
      }
    }
  }

  section('ops-all');
  for (const a of input.shapes) {
    for (const b of input.shapes) {
      let s = `${a[0]} ${b[0]}`;
      for (const op of OPS) {
        s += ` ${sha(safe(() => desc(apply(op, area(a[1]), area(b[1])))))}`;
      }
      p(() => s);
    }
  }

  section('ops-inplace');
  for (const a of input.shapes) {
    for (const op of OPS) {
      p(() => {
        const x = area(a[1]);
        desc(x);
        applyTo(x, op, x);
        return `${a[0]} ${op} itself ${desc(x)}`;
      });
    }
  }

  section('chain');
  for (const chain of input.chains) {
    const t = chain.split(' ');
    p(() => {
      const r = byName(t[0]);
      let s = desc(r);
      for (let i = 1; i < t.length; i++) {
        applyTo(r, t[i][0], byName(t[i].slice(1)));
        s += ` ;; ${desc(r)}`;
      }
      return `${chain} ${s}`;
    });
  }

  const fuzz = (name, seedValue, count, kind) => {
    section(name);
    seed = seedValue;
    for (let i = 0; i < count; i++) {
      const sa = randomSpec(kind);
      const sb = randomSpec(kind);
      let s = String(i);
      for (const op of OPS) {
        s += ` ${sha(safe(() => desc(apply(op, area(sa), area(sb)))))}`;
      }
      p(() => s);
    }
  };
  fuzz('fuzz-int', 12345, 300, 0);
  fuzz('fuzz-float', 777, 200, 1);
  fuzz('fuzz-curves', 4242, 150, 2);

  section('big');
  {
    const s1 = bigSpec(36, 0);
    const s2 = bigSpec(36, 1.5);
    p(() => `build ${sha(safe(() => desc(area(s1))))}`);
    for (const op of OPS) {
      p(() => `${op} ${sha(safe(() => desc(apply(op, area(s1), area(s2)))))}`);
    }
  }

  section('nonfinite-ops');
  for (const a of input.nonfinite) {
    for (const b of ['sq', 'circle', 'empty']) {
      for (const op of OPS) {
        p(() => `${a[0]} ${op} ${b} ${safe(() => desc(apply(op, area(a[1]), byName(b))))}`);
        p(() => `${b} ${op} ${a[0]} ${safe(() => desc(apply(op, byName(b), area(a[1]))))}`);
      }
    }
  }

  section('sharing');
  p(() => {
    const a = byName('sq');
    const b = new Area(a);
    b.add(byName('sqedge'));
    return `copy-add ${desc(a)} ;; ${desc(b)}`;
  });
  p(() => {
    const c = new Area();
    c.add(byName('sq'));
    return `empty-add ${desc(c)} ;; ${desc(new Area())}`;
  });
  p(() => {
    const e = new Area();
    e.subtract(byName('sq'));
    e.add(byName('sqin'));
    return `empty-sub ${desc(e)} ;; ${desc(new Area())}`;
  });
  p(() => {
    const f = byName('circle');
    const g = f.clone();
    g.transform(AffineTransform.getScaleInstance(2, 2));
    return `clone-transform ${desc(f)} ;; ${desc(g)}`;
  });
  p(() => {
    const h = byName('tri');
    const i = new Area(h);
    h.subtract(byName('sqin'));
    return `copy-then-original ${desc(h)} ;; ${desc(i)}`;
  });

  section('contains-points');
  {
    const xs = [-1, 0, 0.5, 1, 2, 3, 4, 5, 6, 8, 12];
    const names = [...input.tested, 'A:sq+sqedge', 'A:frameH-sqmid', 'A:circle&circle2', 'A:pentaN^sq', 'A:wallB+wallA'];
    const build = (name) => {
      if (!name.startsWith('A:')) {
        return byName(name);
      }
      const t = name.slice(2).split(/(?=[-+&^])/);
      let a = byName(t[0]);
      for (let i = 1; i < t.length; i++) {
        a = apply(t[i][0], a, byName(t[i].slice(1)));
      }
      return a;
    };
    for (const name of names) {
      p(() => {
        const a = build(name);
        let xy = '';
        for (const y of xs) {
          for (const x of xs) {
            xy += bit(a.contains(x, y));
          }
        }
        return `${name} xy ${xy}`;
      });
      p(() => {
        const a = build(name);
        let pt = '';
        for (const y of xs) {
          for (const x of xs) {
            pt += bit(a.contains(new Point2D.Double(x, y)));
          }
        }
        return `${name} point ${pt}`;
      });
      p(() => {
        const a = build(name);
        const edge = [[NaN, 1], [1, NaN], [Infinity, 1], [1, -Infinity], [0, 0], [4, 4], [-0.0, 2], [nextUp(4), 2], [nextDown(4), 2], [2, nextDown(4)],
          [2, nextUp(0)]];
        return `${name} edge ${edge.map((q) => bit(a.contains(q[0], q[1]))).join('')}`;
      });
      const rects = (label, test) => p(() => {
        const a = build(name);
        return `${name} ${label} ${input.rects.map((r) => bit(test(a, r))).join('')}`;
      });
      rects('rect-contains', (a, r) => a.contains(r[0], r[1], r[2], r[3]));
      rects('rect-intersects', (a, r) => a.intersects(r[0], r[1], r[2], r[3]));
      rects('rect2d-contains', (a, r) => a.contains(new Rectangle2D.Double(r[0], r[1], r[2], r[3])));
      rects('rect2d-intersects', (a, r) => a.intersects(new Rectangle2D.Double(r[0], r[1], r[2], r[3])));
    }
  }

  section('contains-grid');
  for (const name of input.tested) {
    p(() => {
      const a = byName(name);
      let s = '';
      let r = '';
      for (let j = -2; j <= 26; j++) {
        for (let i = -2; i <= 26; i++) {
          s += bit(a.contains(i * 0.25, j * 0.25));
        }
      }
      for (let j = -2; j <= 12; j++) {
        for (let i = -2; i <= 12; i++) {
          r += bit(a.contains(i * 0.5, j * 0.5, 0.5, 0.5)) + bit(a.intersects(i * 0.5, j * 0.5, 0.5, 0.5));
        }
      }
      return `${name} ${sha(s)} ${sha(r)}`;
    });
  }

  section('fuzz-contains');
  seed = 99;
  for (let i = 0; i < 240; i++) {
    const spec = randomSpec(i % 3);
    let s = `${i} `;
    const rects = [];
    for (let k = 0; k < 16; k++) {
      rects.push([rnd(13) * 0.5, rnd(13) * 0.5, rnd(9) * 0.5, rnd(9) * 0.5]);
    }
    p(() => {
      const a = area(spec);
      for (const [x, y, w, h] of rects) {
        s += bit(a.contains(x, y, w, h)) + bit(a.intersects(x, y, w, h)) + bit(a.contains(x, y));
      }
      return s;
    });
  }

  section('nonfinite-contains');
  for (const a of input.nonfinite) {
    p(() => {
      const shape = area(a[1]);
      let s = '';
      for (const r of input.rects) {
        s += bit(shape.contains(r[0], r[1], r[2], r[3])) + bit(shape.intersects(r[0], r[1], r[2], r[3])) + bit(shape.contains(r[0], r[1]));
      }
      return `${a[0]} ${s}`;
    });
  }

  section('crossings-record');
  seed = 31;
  for (let i = 0; i < 600; i++) {
    const records = [];
    const n = 1 + rnd(7);
    for (let k = 0; k < n; k++) {
      records.push([rnd(9) * 0.5, rnd(9) * 0.5]);
    }
    p(() => {
      const c = new lib.sun.awt.geom.Crossings.EvenOdd(0, 0, 1, 1);
      let s = `${i} `;
      for (const [y0, y1] of records) {
        c.record(y0, y1, 1);
        s += `${hex(y0, y1)} > `;
      }
      return `${s}${c.limit} ${hex(c.yranges.slice(0, c.limit))}`.trimEnd();
    });
  }

  section('bounds');
  for (const s of input.shapes) {
    p(() => {
      const a = area(s[1]);
      const b1 = a.getBounds2D();
      const b2 = a.getBounds2D();
      b1.setRect(100, 100, 1, 1);
      const b3 = a.getBounds2D();
      return `${s[0]} ${hex(b2.getX(), b2.getY(), b2.getWidth(), b2.getHeight())} ; ${b3 !== b2 ? 'copy' : 'same'} `
        + `${hex(b3.getX(), b3.getY(), b3.getWidth(), b3.getHeight())}`;
    });
  }

  section('transform');
  for (const name of input.tested) {
    for (const x of input.xforms) {
      p(() => {
        const a = byName(name);
        const before = desc(a);
        const t = a.createTransformedArea(xform(x));
        const mid = desc(a) === before ? '=' : '!';
        const u = byName(name);
        desc(u);
        u.transform(xform(x));
        return `${name} | ${x} | ${desc(t)} ; ${mid} ${desc(u) === desc(t) ? 'same' : 'differs'}`;
      });
    }
  }

  section('iterator');
  for (const name of input.tested) {
    for (const x of ['', 'T 1.5 -2', 'S 2 3', 'R 0.5235987755982988']) {
      p(() => {
        const a = byName(name);
        const at = x === '' ? null : xform(x);
        const it = a.getPathIterator(at);
        const c = floats();
        let s = `w${it.getWindingRule()}`;
        while (!it.isDone()) {
          const t = floatSegment(it, c);
          s += ` | ${t}`;
          for (let i = 0; i < 2 * segmentPoints(t); i++) {
            s += ` ${fl(c[i])}`;
          }
          it.next();
        }
        return `${name} | ${x} | ${s}`;
      });
    }
  }
  for (const name of input.tested) {
    p(() => {
      const it = byName(name).getPathIterator(null);
      while (!it.isDone()) {
        it.next();
      }
      let s = 'done';
      s += ` ${safe(() => {
        it.currentSegment(new Array(6).fill(0));
        return 'noexc';
      })}`.replace(/ threw ([^:]*): /, ' $1: ');
      s += ` ${safe(() => {
        floatSegment(it, floats());
        return 'noexc';
      })}`.replace(/ threw ([^:]*): /, ' $1: ');
      it.next();
      it.next();
      return `${name} | past the end | ${s} ${it.isDone()}`;
    });
    p(() => {
      const it = byName(name).getPathIterator(AffineTransform.getTranslateInstance(1, 1));
      const c = new Array(6).fill(0);
      const e = new Array(6).fill(0);
      if (it.isDone()) {
        return `${name} | twice | done`;
      }
      const t1 = it.currentSegment(c);
      const t2 = it.currentSegment(e);
      return `${name} | twice | ${t1} ${t2} ${hex(c)} ${hex(e)}`;
    });
  }

  return out;
}

const played = playAll(page, false);

test('the fixture and the played program have the same sections', () => {
  assert.deepEqual([...played.keys()], [...fixture.keys()]);
});

for (const [name, lines] of fixture) {
  test(`java.awt.geom.Area ${name}`, () => {
    const mine = played.get(name);
    assert.equal(mine.length, lines.length, `${name}: ${mine.length} lines played, ${lines.length} in the fixture`);
    for (let k = 0; k < lines.length; k++) {
      assert.equal(mine[k], lines[k], `${name} line ${k + 1}`);
    }
  });
}

// L2-E: where the vendored geom.js (the library the page loads today) and OpenJDK 21 differ, recorded section by section by playing every
// line of the fixture on the old library. Nothing here fails: the record is the test's diagnostic (the differing lines, Java then geom.js).
test('L2-E: the old library played on every section of the fixture (a record, never a failure)', (t) => {
  const old = loadOldGeom();
  old.console = { info() {}, error() {}, log() {}, warn() {} };
  // geom.js tells a double[] by `instanceof Array` of its own realm, so the arrays made here (another realm) are refused as an invalid
  // overload: in its realm an Array is whatever Array.isArray says, which is the harness's change, not the library's
  vm.runInContext('Object.defineProperty(Array, Symbol.hasInstance, { value: function (x) { return Array.isArray(x); } })', old);
  const oldPlayed = playAll(old, true);
  let total = 0;
  let different = 0;
  const rows = [];
  for (const [name, lines] of fixture) {
    const theirs = oldPlayed.get(name);
    const diffs = [];
    lines.forEach((line, k) => {
      if (theirs[k] !== line) {
        diffs.push(k);
        rows.push(`${name} line ${k + 1}\n  java: ${line.slice(0, 600)}\n  old : ${String(theirs[k]).slice(0, 600)}`);
      }
    });
    total += lines.length;
    different += diffs.length;
    const first = diffs.slice(0, 3).map((k) => `    line ${k + 1}\n      java: ${lines[k].slice(0, 220)}\n      old : ${String(theirs[k]).slice(0, 220)}`);
    t.diagnostic(`L2-E ${name}: ${diffs.length} of ${lines.length} lines differ${first.length > 0 ? `\n${first.join('\n')}` : ''}`);
  }
  t.diagnostic(`L2-E total: ${different} of ${total} lines differ`);
  if (process.env.L2E_OUT) {
    fs.writeFileSync(process.env.L2E_OUT, `${rows.join('\n')}\n\ntotal: ${different} of ${total} lines differ\n`);
  }
});

test('Area.getPathIterator(at, flatness) flattens its outline through FlatteningPathIterator (Task 3\'s class: a stand-in here, until it joins the staged build)', () => {
  const lib = loadGeom();
  const calls = [];
  lib.java.awt.geom.FlatteningPathIterator = class {
    constructor(source, flatness) {
      calls.push([source, flatness]);
    }
  };
  const { Area, Rectangle2D } = lib.java.awt.geom;
  const area = new Area(new Rectangle2D.Double(0, 0, 2, 2));
  const flat = area.getPathIterator(null, 0.25);
  assert.equal(calls.length, 1);
  assert.equal(calls[0][1], 0.25);
  assert.equal(calls[0][0].constructor.__class, 'java.awt.geom.AreaIterator');
  assert.ok(flat instanceof lib.java.awt.geom.FlatteningPathIterator);
  assert.equal(calls[0][0].constructor, area.getPathIterator(null).constructor);
});

// L2-T4-3: the one throw no input reaches (AreaOp.java:304, "backstepping to <yrange[1]> from <yrange[0]>"): a comparison that answers a
// range that ends before it starts. Real curves never do (a 20000-input fuzz and the sections above never throw); a stand-in comparison
// plays the line, and the text is the Java source's own.
test('AreaOp throws InternalError "backstepping to … from …" when a comparison of two edges yields an empty range', () => {
  const lib = loadGeom();
  const { Area, Rectangle2D } = lib.java.awt.geom;
  const a = new Area(new Rectangle2D.Double(0, 0, 4, 4));
  const b = new Area(new Rectangle2D.Double(2, 2, 4, 4));
  const order1 = lib.sun.awt.geom.Order1.prototype;
  order1.compareTo = (other, yrange) => {
    yrange[0] = 2;
    yrange[1] = 1;
    return 0;
  };
  assert.throws(() => a.add(b), (e) => e.__classes.includes('java.lang.InternalError') && e.message === 'backstepping to 1 from 2');
});
