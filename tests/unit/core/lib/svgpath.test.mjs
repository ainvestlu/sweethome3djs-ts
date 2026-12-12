// Unit tests of SvgPathParser (sh3djs/src/core/lib/svgpath/SvgPathParser.ts), our own parser of the SVG paths of the cut-out shapes of doors, windows
// and staircases. Expected values: Batik's PathParser and AWTPathProducer, from the j4ts jar of bb90e71 (the compiled classes the vendored
// batik-svgpathparser.js converts), run on OpenJDK 21 by the program the "#" lines of tests/unit/fixtures/svgpath/paths.txt hold (ruling L1-C): for
// each text, the segments of the shape's path iterator with each coordinate's Float.floatToRawIntBits ("nan" for any NaN), or the class of what
// Batik threw. Each line of a section is one case; a failing case names its text.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadCore, pageArray, pageErrorClass, plain } from '../../support/core.mjs';

const page = loadCore();
const { SvgPathParser, SvgPathParseException } = page;

const view = new DataView(new ArrayBuffer(4));
/** A float as Float.floatToRawIntBits prints it in the fixture (8 hex digits), or "nan". */
function bits(value) {
  if (Number.isNaN(value)) return 'nan';
  view.setFloat32(0, value);
  return view.getUint32(0).toString(16).padStart(8, '0');
}

/** The fixture's sections: [name, [[text, Java's answer]...]...], in order. */
function readFixture() {
  const sections = new Map();
  let section = null;
  for (const line of readFileSync(new URL('../../fixtures/svgpath/paths.txt', import.meta.url), 'utf8').split('\n')) {
    if (line === '' || line.startsWith('#')) continue;
    if (line.startsWith('@ ')) {
      section = [];
      sections.set(line.slice(2), section);
    } else {
      const tab = line.indexOf('\t');
      section.push([JSON.parse(line.slice(0, tab)), line.slice(tab + 1)]);
    }
  }
  return sections;
}
const fixture = readFixture();

/** What the probe prints for the parse of <code>text</code>: "OK W<rule> <segments>", or "ERR <class>" (every error is an SvgPathParseException here). */
function printed(text) {
  let path;
  try {
    path = SvgPathParser.parse(text);
  } catch (e) {
    assert.ok(e instanceof SvgPathParseException, `${JSON.stringify(text)} threw ${e}`);
    return 'ERR';
  }
  const iterator = path.getPathIterator(null);
  const result = [`OK W${iterator.getWindingRule()}`];
  for (; !iterator.isDone(); iterator.next()) {
    const coordinates = pageArray(page, [0, 0, 0, 0, 0, 0]);
    const type = iterator.currentSegment(coordinates);
    result.push(`${'MLQCZ'[type]}:${plain(coordinates).slice(0, [2, 2, 4, 6, 0][type]).map(bits).join(',')}`);
  }
  return result.join(' ');
}

/** The cases of a section that differ from Batik's answer: [text, expected, actual]. */
function differences(name) {
  const out = [];
  for (const [text, java] of fixture.get(name)) {
    const expected = java.startsWith('ERR') ? 'ERR' : java;
    const actual = printed(text);
    if (actual !== expected) out.push([text, expected, actual]);
  }
  return out;
}

test('the sections of the fixture are the catalogue, the hand cases, the numbers and the random paths', () => {
  assert.deepEqual([...fixture.keys()], ['catalogue', 'hand', 'numbers', 'random']);
  assert.deepEqual([...fixture.values()].map((cases) => cases.length), [7, 271, 700, 1500]);
});

test('every cut-out shape of sh3djs/resources is in the fixture', () => {
  const resource = readFileSync(new URL('../../../../sh3djs/resources/DefaultFurnitureCatalog.json', import.meta.url), 'utf8');
  const shapes = [...resource.matchAll(/"[A-Za-z]*(?:CutOutShape|Shape)[^"]*"\s*:\s*"([^"]*)"/g)].map((match) => match[1]);
  assert.ok(shapes.length > 0);
  const catalogue = fixture.get('catalogue').map(([text]) => text);
  for (const shape of shapes) {
    assert.ok(catalogue.includes(shape), `${shape} is not in the fixture`);
  }
  assert.equal(new Set(shapes).size, catalogue.length);
});

test('SvgPathParser.parse of the catalogue\'s shapes is Batik\'s path, bit for bit (moves, lines, closes and the curves of its arcs)', () => {
  assert.deepEqual(differences('catalogue'), []);
});

test('SvgPathParser.parse of every command, absolute and relative, repeated, with its separators, arcs and malformed texts is Batik\'s answer', () => {
  assert.deepEqual(differences('hand'), []);
});

test('SvgPathParser.parse reads the numbers as Batik\'s NumberParser does: nine digits, three of exponent, .5.5, 1e-3, signs, no digits and the floats at the ends', () => {
  assert.deepEqual(differences('numbers'), []);
});

test('SvgPathParser.parse of 1500 seeded random paths (every command, flags, zero radii, big numbers) is Batik\'s path, bit for bit', () => {
  assert.deepEqual(differences('random'), []);
});

test('the winding rule of the path is even-odd, the 0 of Batik\'s producer (not non-zero)', () => {
  assert.equal(SvgPathParser.parse('M 0 0 L 1 1').getWindingRule(), 0);
  assert.equal(SvgPathParser.parse('').getWindingRule(), 0);
});

test('a text with no command is an empty path, as for Batik', () => {
  assert.equal(printed(''), 'OK W0');
  assert.equal(printed(' \t\r\n'), 'OK W0');
});

test('SvgPathParseException is an Error with its message and its own prototype', () => {
  const e = new SvgPathParseException('bad path');
  assert.ok(e instanceof pageErrorClass(page));
  assert.ok(e instanceof SvgPathParseException);
  assert.equal(e.message, 'bad path');
});

test('a malformed path throws an SvgPathParseException that says where: Batik\'s ParseException, and its NullPointerException and IllegalPathStateException', () => {
  const message = (text) => {
    try {
      SvgPathParser.parse(text);
    } catch (e) {
      return e instanceof SvgPathParseException ? e.message : `not an SvgPathParseException: ${e}`;
    }
    return 'no error';
  };
  // ParseException: character.unexpected, end of the text where a number is expected
  assert.equal(message('M 1 2 X'), 'Unexpected character U+0058 at character 6');
  assert.equal(message('M 1 2 L 3'), 'Unexpected end of the path at character 9');
  assert.equal(message('M 1 2 A 5 5 0 2 0 9 2'), 'Unexpected character U+0032 at character 14');
  // a path that draws or closes before a move to: Java's IllegalPathStateException, and a NullPointerException in the producer
  assert.match(message('L 1 1'), /draws before it starts/);
  assert.match(message('z'), /closes before it starts/);
});
