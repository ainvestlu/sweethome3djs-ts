// The corpus of tests/unit/page/Triangulator.test.mjs (page-code wave, plan 3c, Task 3): polygons given to Triangulator the way
// GeometryInfo3D gives them (scene3d.ts: `new Triangulator().triangulate(vertices, vertexIndices, textureCoordinateIndices, normalIndices,
// stripCounts, ...)` for a POLYGON_ARRAY), and the text format shared with the Java side (tests/unit/fixtures/page/triangulator/java-output.txt
// holds the program that reads it).
//
// A case is one line of tab-separated fields:  id  kind  coordinates  indices  strips  [textureIndices  [normalIndices]]
// (a `-` for the strips is no strip counts at all: null) the coordinates being x y z of each vertex, space separated, each a float printed so that Java's Float.parseFloat reads the very float
// (`printFloat`); the indices, the strip counts and the optional texture and normal indices being space-separated integers.
//
// The random cases are made here, by a seeded generator that uses only + - * / and comparisons on doubles (no Math.sin, Math.pow ...: their
// last bit is not specified), so the same seed gives the same floats on every platform; the Java side checks the floats it read by a CRC32 of
// their bits, which the test recomputes (Java's value is in the fixture).
//
//   node tests/unit/support/triangulator-corpus.mjs inputs <out-file>                       writes hand, real and random cases (the Java program reads it)
//   node tests/unit/support/triangulator-corpus.mjs fixture <program> <java-out> <out-file> merges the Java program's printed lines into java-output.txt
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const FIXTURES = path.join(HERE, '..', 'fixtures', 'page', 'triangulator');
/** Parameters of the random corpus: the seed and the number of cases of each kind (changing one changes the fixture). */
export const RANDOM_SEED = 20261214;
export const RANDOM_COUNT = 6000;

const F32 = new Float32Array(1);
/** The float nearest to x. */
export function fround(x) {
  F32[0] = x;
  return F32[0];
}

/** The shortest decimal text that Float.parseFloat reads as the float x (x is a float; the text parses back, in JavaScript, to the same float). */
export function printFloat(x) {
  if (Number.isNaN(x)) return 'NaN';
  if (x === Infinity) return 'Infinity';
  if (x === -Infinity) throw new Error('no case has -Infinity');
  if (x === 0) return Object.is(x, -0) ? '-0.0' : '0.0';
  for (let digits = 1; digits <= 9; digits++) {
    const text = x.toPrecision(digits);
    if (fround(Number(text)) === x) return text;
  }
  throw new Error(`no decimal for ${x}`);
}

/** crc32 (java.util.zip.CRC32) of the bits of the floats, each as four big-endian bytes: what the Java program prints to prove it read the same floats. */
export function floatsCrc(coordinates) {
  const bytes = Buffer.alloc(coordinates.length * 4);
  coordinates.forEach((value, i) => bytes.writeFloatBE(value, i * 4));
  return zlib.crc32(bytes).toString(16);
}

/** A case as an object: {id, kind, coordinates: float[], indices, strips, texture, normals}. */
export function parseCase(line) {
  const [id, kind, coordinates, indices, strips, texture = '', normals = ''] = line.split('\t');
  const ints = (text) => (text === '' ? [] : text.split(' ').map(Number));
  return {
    id, kind,
    coordinates: coordinates === '' ? [] : coordinates.split(' ').map((text) => fround(Number(text))),
    indices: ints(indices), strips: strips === '-' ? null : ints(strips), texture: ints(texture), normals: ints(normals),
  };
}

export function formatCase(c) {
  const fields = [c.id, c.kind, c.coordinates.map(printFloat).join(' '), c.indices.join(' '), c.strips === null ? '-' : c.strips.join(' ')];
  if (c.texture.length > 0 || c.normals.length > 0) fields.push(c.texture.join(' '));
  if (c.normals.length > 0) fields.push(c.normals.join(' '));
  return fields.join('\t');
}

/** The cases of a committed file of the fixtures folder (hand-cases.txt, real-cases.txt). */
export function readCases(name) {
  return fs.readFileSync(path.join(FIXTURES, name), 'utf8').split('\n').filter((line) => line !== '' && !line.startsWith('#')).map(parseCase);
}

// ---- the seeded generator ----

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TWO_PI = 6.283185307179586;
/** [cos x, sin x] by Taylor series after reducing x to [-pi, pi]: + - * / only, so it is the same on every platform. */
function cosSin(x) {
  let r = x - TWO_PI * Math.floor(x / TWO_PI);
  if (r > TWO_PI / 2) r -= TWO_PI;
  let cos = 1;
  let sin = r;
  let termCos = 1;
  let termSin = r;
  for (let k = 1; k <= 18; k++) {
    termCos *= -r * r / ((2 * k - 1) * (2 * k));
    termSin *= -r * r / ((2 * k) * (2 * k + 1));
    cos += termCos;
    sin += termSin;
  }
  return [cos, sin];
}

const SCALES = [1e-3, 1e-2, 1e-1, 1, 10, 100, 1e3, 1e4, 1e5, 1e6];

/**
 * The random cases: `count` of them from `seed`, as objects (see parseCase). Kinds, in rotation of weights: star, spiral, comb, blob (random radii:
 * simple), walk (random points: self-intersecting), rectilinear (rooms with collinear points), sliver (near-degenerate: collinear points,
 * duplicates, zero area), pinch (self-touching: a vertex index used twice, a vertex on an edge), tilted (a plane in 3D with noise), multi (2 to 6
 * strips in one call, some of them degenerate). Sizes 3 to 200 points, scales 1e-3 to 1e6.
 */
export function randomCases(seed = RANDOM_SEED, count = RANDOM_COUNT) {
  const rand = mulberry32(seed);
  const int = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
  const pick = (list) => list[int(0, list.length - 1)];
  const size = () => {
    const u = rand();
    return u < 0.55 ? int(3, 12) : u < 0.85 ? int(13, 40) : u < 0.97 ? int(41, 100) : int(101, 200);
  };
  const circle = (n, radius) => {
    const points = [];
    for (let i = 0; i < n; i++) {
      const [c, s] = cosSin(TWO_PI * i / n);
      points.push([radius(i) * c, radius(i) * s]);
    }
    return points;
  };
  const shapes = {
    star: (n) => { const a = 0.2 + rand(); return circle(n, (i) => (i % 2 ? a : 1)); },
    spiral: (n) => {
      const half = Math.max(2, Math.floor(n / 2));
      const out = [];
      const back = [];
      for (let i = 0; i < half; i++) {
        const [c, s] = cosSin(0.7 * i);
        out.push([(1 + i) * c, (1 + i) * s]);
        back.push([(1.3 + i) * c, (1.3 + i) * s]);
      }
      return out.concat(back.reverse());
    },
    comb: (n) => {
      const teeth = Math.max(1, Math.floor((n - 2) / 4));
      const h = 1 + rand() * 3;
      const points = [[0, 0]];
      for (let i = 0; i < teeth; i++) points.push([2 * i + 1, 0], [2 * i + 1, h], [2 * i + 2, h], [2 * i + 2, 0]);
      points.push([2 * teeth + 1, 0], [2 * teeth + 1, -1], [0, -1]);
      return points;
    },
    blob: (n) => circle(n, () => 0.3 + rand()),
    walk: (n) => Array.from({ length: n }, () => [rand() * 2 - 1, rand() * 2 - 1]),
    rectilinear: (n) => {
      const steps = Math.max(1, Math.floor(n / 4));
      const points = [];
      let x = 0;
      for (let i = 0; i < steps; i++) { points.push([x, 0]); if (rand() < 0.5) points.push([x + 0.5, 0]); x += 1; }
      points.push([x, 0]);
      let y = 0;
      for (let i = 0; i < steps; i++) { y += 1; points.push([x, y]); if (rand() < 0.5) points.push([x, y + 0.5]); }
      const top = y + 1;
      for (let i = steps; i >= 0; i--) points.push([i, top + ((i * 7) % 3 === 0 ? 1 : 0)]);
      points.push([0, top / 2]);
      return points;
    },
    sliver: (n) => {
      const points = [];
      const tilt = pick([0, 0, 1e-4, 1e-6, 1e-9]);
      for (let i = 0; i < n; i++) {
        const t = i / Math.max(1, n - 1);
        const dup = i > 0 && rand() < 0.15;
        points.push(dup ? points[i - 1].slice() : [t, (rand() - 0.5) * tilt]);
      }
      return points;
    },
    pinch: (n) => {
      const points = circle(Math.max(4, n), () => 0.5 + rand() * 0.5);
      if (rand() < 0.5) points.splice(int(1, points.length - 1), 0, points[int(0, points.length - 1)].slice());
      return points;
    },
  };
  const kinds = [['star', 10], ['spiral', 5], ['comb', 6], ['blob', 18], ['walk', 9], ['rectilinear', 8], ['sliver', 10], ['pinch', 8], ['tilted', 14], ['multi', 12]];
  const totalWeight = kinds.reduce((sum, [, w]) => sum + w, 0);
  const planeOf = (points, mode, scale, offset) => {
    const noise = mode === 'tilted' ? pick([0, 0, 1e-3, 1e-1]) : 0;
    const [ca, sa] = cosSin(rand() * TWO_PI);
    const [cb, sb] = cosSin(rand() * TWO_PI);
    return points.map(([u, v]) => {
      const w = noise * (rand() - 0.5);
      let p;
      if (mode === 'xy') p = [u, v, 0];
      else if (mode === 'xz') p = [u, 0, v];
      else if (mode === 'yz') p = [0, u, v];
      else {
        // a rotation about x by a then about y by b
        const y1 = v * ca - w * sa;
        const z1 = v * sa + w * ca;
        p = [u * cb + z1 * sb, y1, -u * sb + z1 * cb];
      }
      return p.map((c, i) => fround(c * scale + offset[i]));
    });
  };
  const flip = (points) => (rand() < 0.5 ? points : points.slice().reverse());
  const cases = [];
  for (let k = 0; k < count; k++) {
    let u = rand() * totalWeight;
    let kind = kinds[kinds.length - 1][0];
    for (const [name, weight] of kinds) {
      if (u < weight) { kind = name; break; }
      u -= weight;
    }
    const scale = pick(SCALES);
    const offset = rand() < 0.5 ? [0, 0, 0] : [0, 1, 2].map(() => fround((rand() - 0.5) * scale * pick([1, 10, 1000])));
    const mode = kind === 'tilted' ? 'tilted' : pick(['xy', 'xz', 'yz', 'xz']);
    const stripCount = kind === 'multi' ? int(2, 6) : 1;
    const vertices = [];
    const indices = [];
    const strips = [];
    for (let s = 0; s < stripCount; s++) {
      const shape = kind === 'multi' ? pick(['star', 'blob', 'walk', 'sliver', 'pinch', 'comb', 'rectilinear']) : kind === 'tilted' ? pick(['star', 'blob', 'walk', 'comb']) : kind;
      const n = kind === 'multi' ? int(3, 25) : size();
      let points = flip(shapes[shape](n));
      if (kind === 'multi' && s > 0) points = points.map(([x, y]) => [x + s * 3, y]);
      const placed = planeOf(points, mode, scale, offset);
      const first = vertices.length;
      for (const p of placed) vertices.push(p);
      // a pinch repeats a vertex index instead of a copy, half of the time
      const strip = placed.map((p, i) => first + i);
      if (shape === 'pinch' && rand() < 0.5 && strip.length > 4) strip[int(2, strip.length - 1)] = strip[0];
      for (const index of strip) indices.push(index);
      strips.push(strip.length);
    }
    cases.push({ id: `r${k}`, kind, coordinates: vertices.flat(), indices, strips, texture: [], normals: [] });
  }
  return cases;
}

// ---- the fixtures ----

const DIGEST_CHARS = 16;
/** sha256 (first 16 hex digits) of a printed result: how the random cases' results are kept in the fixture. */
export function digest(text) {
  return crypto.createHash('sha256').update(text).digest('hex').slice(0, DIGEST_CHARS);
}

/**
 * The Java side's answers (java-output.txt): a Map from each case id to {crc, result, out}; `result` is the printed result (the indices, then
 * `\tT:` and `\tN:` parts), or `=<digest>` (a random case that agrees with the JavaScript at the base: only its digest is kept), `out` what Java3D
 * printed on System.out (escaped as the program prints it), or ''.
 */
export function readJavaOutput() {
  const answers = new Map();
  for (const line of fs.readFileSync(path.join(FIXTURES, 'java-output.txt'), 'utf8').split('\n')) {
    if (line === '' || line.startsWith('#')) continue;
    const [id, crc, ...fields] = line.split('\t');
    const out = fields.find((field) => field.startsWith('OUT:'));
    answers.set(id, { crc, result: fields.filter((field) => !field.startsWith('OUT:')).join('\t'), out: out === undefined ? '' : out.slice(4) });
  }
  return answers;
}

/** The divergences (js-divergences.txt): a Map from case id to {cause, result}: the JavaScript's value at the base where it differs from Java3D's. */
export function readDivergences() {
  const divergences = new Map();
  for (const line of fs.readFileSync(path.join(FIXTURES, 'js-divergences.txt'), 'utf8').split('\n')) {
    if (line === '' || line.startsWith('#')) continue;
    const [id, cause, ...result] = line.split('\t');
    divergences.set(id, { cause, result: result.join('\t') });
  }
  return divergences;
}

/** Every case, in the order the fixture lists them: hand, real, random. */
export function allCases() {
  return [...readCases('hand-cases.txt'), ...readCases('real-cases.txt'), ...randomCases()];
}

/** The text of java-output.txt: the program (as `#` lines), then one line per case; a random case keeps its full result only when js-divergences.txt lists it. */
export function fixtureText(program, javaFull, cases, divergences) {
  const lines = [...program.replace(/\n$/, '').split('\n').map((line) => (line === '' ? '#' : `# ${line}`))];
  const answers = new Map(javaFull.split('\n').filter((line) => line !== '').map((line) => [line.split('\t', 1)[0], line]));
  for (const c of cases) {
    const line = answers.get(c.id);
    if (line === undefined) throw new Error(`no answer for ${c.id}`);
    const [id, crc, ...fields] = line.split('\t');
    if (fields.some((field) => field.startsWith('REMAPPED:')) || fields[0].startsWith('!TIMEOUT')) throw new Error(`${c.id}: ${fields.join(' ')}`);
    const out = fields.filter((field) => field.startsWith('OUT:'));
    const result = fields.filter((field) => !field.startsWith('OUT:')).join('\t');
    const keep = c.id.startsWith('r') && /^r\d+$/.test(c.id) && !divergences.has(c.id) ? `=${digest(result)}` : result;
    lines.push([id, crc, keep, ...out].join('\t'));
  }
  return `${lines.join('\n')}\n`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [command, ...args] = process.argv.slice(2);
  if (command === 'inputs' && args.length === 1) {
    fs.writeFileSync(args[0], `${allCases().map(formatCase).join('\n')}\n`);
  } else if (command === 'fixture' && args.length === 3) {
    const [programFile, javaFull, out] = args;
    fs.writeFileSync(out, fixtureText(fs.readFileSync(programFile, 'utf8'), fs.readFileSync(javaFull, 'utf8'), allCases(), readDivergences()));
  } else {
    throw new Error('usage: triangulator-corpus.mjs inputs <out-file> | fixture <Probe.java> <java-full-output> <out-file>');
  }
}
