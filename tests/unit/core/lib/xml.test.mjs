// The XML reader (sh3djs/src/core/lib/xml: XmlReader, DefaultHandler, Attributes, SAXException; libraries wave, plan 1, Task 3).
//
// References (ruling L1-C): OpenJDK 21's namespace-unaware SAX parser, whose tags, attributes and text between tags (concatenated) for
// every document below are in tests/unit/fixtures/xml/events.txt, with the program that printed them; where Java and the reader differ
// by rule (the DOCTYPE, L1-D) or Java cannot be fed the input (a lone surrogate has no UTF-8 form), the test cites the rule or the
// XML 1.0 production instead. The documents are the homes of the golden round trip (tests/unit/core/golden), and the hand inputs of
// tests/unit/fixtures/xml/input (no .dae file is in the repository: ok-collada.xml is written in the shape of a COLLADA file).
// The test of Review Focus 2 through HomeRecorder.parseHomeXMLEntry is phase C (it needs the call site switched).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCore } from '../../support/core.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');
const FIXTURES = path.join(ROOT, 'tests', 'unit', 'fixtures', 'xml');
const page = loadCore();

/** The documents of events.txt: Map of path to the events Java reports, or 'REFUSED'. */
function readFixture() {
  const documents = new Map();
  let events = null;
  for (const line of fs.readFileSync(path.join(FIXTURES, 'events.txt'), 'utf8').split('\n')) {
    if (line.startsWith('# ') || line === '') {
      continue;
    }
    if (line.startsWith('=== ')) {
      events = [];
      documents.set(line.substring(4), events);
    } else if (line === 'REFUSED') {
      documents.set([...documents.keys()].pop(), 'REFUSED');
    } else {
      const tokens = line.substring(2).match(/"(?:[^"\\]|\\.)*"/g).map((token) => JSON.parse(token));
      events.push(line[0] === 'S' ? ['S', tokens[0], tokens.slice(1)] : [line[0], tokens[0]]);
    }
  }
  return documents;
}

/** The events XmlReader gives for the text, in the shape of events.txt (the text of a run between two tags concatenated). */
function readEvents(text) {
  const events = [];
  let characters = '';
  const flush = () => {
    if (characters !== '') {
      events.push(['T', characters]);
      characters = '';
    }
  };
  const handler = new page.DefaultHandler();
  handler.startElement = (uri, localName, qName, attributes) => {
    flush();
    const pairs = [];
    for (let i = 0; i < attributes.getLength(); i++) {
      pairs.push(attributes.getQName(i), attributes.getValue(i));
    }
    events.push(['S', qName, pairs]);
  };
  handler.endElement = (uri, localName, qName) => {
    flush();
    events.push(['E', qName]);
  };
  handler.characters = (ch, start, length) => {
    characters += ch.substring(start, start + length);
  };
  page.XmlReader.parse(text, handler);
  return events;
}

function refused(text) {
  assert.throws(() => page.XmlReader.parse(text, new page.DefaultHandler()), (ex) => ex instanceof page.SAXException);
}

for (const [file, expected] of readFixture()) {
  test(`${path.basename(file)}: the reader gives what OpenJDK 21's SAX parser gives (events.txt)`, () => {
    const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
    if (expected === 'REFUSED') {
      refused(text);
    } else {
      assert.deepEqual(readEvents(text).map((event) => JSON.parse(JSON.stringify(event))), expected);
    }
  });
}

test('a DOCTYPE is refused whatever it holds, before any entity is declared or fetched (rule L1-D; Java expands a DTD)', () => {
  const documents = [
    fs.readFileSync(path.join(FIXTURES, 'rule', 'doctype-internal-entity.xml'), 'utf8'),
    '<!DOCTYPE a SYSTEM "http://127.0.0.1:9/a.dtd"><a/>',
    '<!DOCTYPE a PUBLIC "-//x//y" "file:///etc/passwd"><a>&x;</a>',
    '<a/><!DOCTYPE a>',
    '<a><!DOCTYPE a></a>',
    '<a><!ENTITY e "x"></a>',
    '<!doctype a><a/>',
    '<!ELEMENT a ANY><a/>',
  ];
  for (const text of documents) {
    refused(text);
  }
  // before the root nothing at all is reported but the start of the document, and the message names the DOCTYPE
  const calls = [];
  const handler = new page.DefaultHandler();
  handler.startDocument = () => calls.push('startDocument');
  handler.startElement = () => calls.push('startElement');
  assert.throws(() => page.XmlReader.parse(documents[1], handler), (ex) => ex instanceof page.SAXException && /DOCTYPE is not allowed/.test(ex.message));
  assert.deepEqual(calls, ['startDocument']);
});

test('a document that names an entity it does not declare is refused (Java: events.txt bad-unknown-entity, bad-html-entity; rule L1-D)', () => {
  refused('<a>&copy;</a>');
  refused('<a x="&e;"/>');
});

test("&apos; ' \" &amp; &lt; é ñ in attribute values and text read as written (Java: events.txt ok-entities; Review Focus 2, reader level)", () => {
  const events = readEvents(fs.readFileSync(path.join(FIXTURES, 'input', 'ok-entities.xml'), 'utf8'));
  const attributes = new Map();
  for (let i = 0; i < events[0][2].length; i += 2) {
    attributes.set(events[0][2][i], events[0][2][i + 1]);
  }
  assert.equal(attributes.get('a'), "it's");
  assert.equal(attributes.get('b'), 'say "hi"');
  assert.equal(attributes.get('c'), 'say "hi"');
  assert.equal(attributes.get('d'), "it's");
  assert.equal(attributes.get('e'), '&<>');
  assert.equal(attributes.get('f'), 'é ñ é ñ \u{1F600} A');
  assert.equal(attributes.get('i'), '&quot; &amp;');
  assert.equal(events[1][1], 'text \'x\' "y" & < > " \' é ñ é ñ \u{1F600} a>b ]] ]> &amp; &lt;');
});

test('the events and their arguments are the ones the handlers take today (jsXmlSaxParser: characters(string, 0, length))', () => {
  const calls = [];
  const handler = new page.DefaultHandler();
  handler.startDocument = () => calls.push(['startDocument']);
  handler.endDocument = () => calls.push(['endDocument']);
  handler.startElement = (uri, localName, qName, attributes) => calls.push(['start', uri, localName, qName, attributes.getLength()]);
  handler.endElement = (uri, localName, qName) => calls.push(['end', uri, localName, qName]);
  handler.characters = (ch, start, length) => calls.push(['characters', typeof ch, ch, start, length]);
  page.XmlReader.parse('<a>x<![CDATA[y]]>z<!-- c -->w<b/>v</a>', handler);
  assert.deepEqual(calls, [
    ['startDocument'],
    ['start', '', '', 'a', 0],
    ['characters', 'string', 'xyzw', 0, 4],
    ['start', '', '', 'b', 0],
    ['end', '', '', 'b'],
    ['characters', 'string', 'v', 0, 1],
    ['end', '', '', 'a'],
    ['endDocument'],
  ]);
});

test('nothing is reported after a malformed document starts to fail: endDocument is not called', () => {
  let ended = false;
  const handler = new page.DefaultHandler();
  handler.endDocument = () => {
    ended = true;
  };
  assert.throws(() => page.XmlReader.parse('<a><b></a>', handler), (ex) => ex instanceof page.SAXException);
  assert.equal(ended, false);
});

test("an exception a handler throws goes through the reader unchanged (Java's SAX parsers let a handler's SAXException out)", () => {
  const handler = new page.DefaultHandler();
  const thrown = new page.SAXException('from the handler');
  handler.startElement = (uri, localName, qName) => {
    if (qName === 'b') {
      throw thrown;
    }
  };
  assert.throws(() => page.XmlReader.parse('<a><b/></a>', handler), (ex) => ex === thrown);
});

test('SAXException is an Error with its message, its cause as exception (the vendored one has getException), and a working instanceof', () => {
  const cause = new Error('inner');
  const exception = new page.SAXException('outer', cause);
  assert.equal(exception instanceof page.SAXException, true);
  assert.equal(Object.prototype.toString.call(exception), '[object Error]');
  assert.equal(exception.message, 'outer');
  assert.equal(exception.exception, cause);
  assert.equal(new page.SAXException('alone').exception, undefined);
});

test('a refused document says where: line and column of the fault', () => {
  assert.throws(() => page.XmlReader.parse('<a>\n  <b>\n  </c>\n</a>', new page.DefaultHandler()),
    (ex) => ex instanceof page.SAXException && /^Line 3, column 3: The end tag <\/c> does not match the start tag <b>/.test(ex.message));
  assert.throws(() => page.XmlReader.parse('<a>\u0001</a>', new page.DefaultHandler()),
    (ex) => ex instanceof page.SAXException && /^Line 1, column 4: /.test(ex.message));
});

test('Attributes: length, names and values by index, values by name, null for a name it has not (org.xml.sax.Attributes)', () => {
  let attributes = null;
  const handler = new page.DefaultHandler();
  handler.startElement = (uri, localName, qName, given) => {
    attributes = given;
  };
  page.XmlReader.parse('<a b="1" c="2" __proto__="3" constructor="4"/>', handler);
  assert.equal(attributes.getLength(), 4);
  assert.equal(attributes.getQName(1), 'c');
  assert.equal(attributes.getValue(1), '2');
  assert.equal(attributes.getValue('b'), '1');
  assert.equal(attributes.getValue('__proto__'), '3');
  assert.equal(attributes.getValue('constructor'), '4');
  assert.equal(attributes.getValue('toString'), null);
  assert.equal(attributes.getValue('d'), null);
  assert.equal(attributes.has('c'), true);
  assert.equal(attributes.has('d'), false);
  for (const index of [-1, 4, 1.5, NaN]) {
    assert.throws(() => attributes.getQName(index), (ex) => ex.name === 'RangeError');
    assert.throws(() => attributes.getValue(index), (ex) => ex.name === 'RangeError');
  }
});

test('the names of XML 1.0 (fifth edition, production [4]): ranges accepted and refused, astral planes as surrogate pairs', () => {
  // Java's parser (XML 1.0 fourth edition tables) refuses some of these (events.txt does not hold them); the fifth edition is what browsers read
  const start = [0x3A, 0x41, 0x5A, 0x5F, 0x61, 0x7A, 0xC0, 0xD6, 0xD8, 0xF6, 0xF8, 0x2FF, 0x370, 0x37D, 0x37F, 0x1FFF, 0x200C, 0x200D,
    0x2070, 0x218F, 0x2C00, 0x2FEF, 0x3001, 0xD7FF, 0xF900, 0xFDCF, 0xFDF0, 0xFFFD, 0x10000, 0xEFFFF];
  const notStart = [0xD7, 0xF7, 0x300, 0x36F, 0x37E, 0x2000, 0x200B, 0x200E, 0x203F, 0x2190, 0x2FF0, 0xFDD0, 0xB7, 0x2D, 0x2E, 0x30, 0xF0000, 0x10FFFF];
  for (const code of start) {
    assert.doesNotThrow(() => readEvents(`<${String.fromCodePoint(code)}/>`), `U+${code.toString(16)} starts a name`);
    assert.doesNotThrow(() => readEvents(`<a${String.fromCodePoint(code)}/>`), `U+${code.toString(16)} continues a name`);
  }
  for (const code of notStart) {
    refused(`<${String.fromCodePoint(code)}/>`);
  }
  for (const code of [0x2D, 0x2E, 0x30, 0x39, 0xB7, 0x300, 0x36F, 0x203F, 0x2040]) {
    assert.doesNotThrow(() => readEvents(`<a${String.fromCodePoint(code)}/>`), `U+${code.toString(16)} continues a name`);
  }
  for (const code of [0x7E, 0x2F, 0xD7, 0x37E, 0x2041, 0xF0000]) {
    refused(`<a${String.fromCodePoint(code)}/>`);
  }
});

test('the characters of XML 1.0 (production [2]): a lone surrogate, U+FFFE, U+FFFF and C0 controls are refused, astral characters read', () => {
  // Java cannot be fed a lone surrogate (it has no UTF-8 form), so this cites the production, as the fixtures bad-control-character and
  // bad-noncharacter-fffe cite Java for the others
  for (const bad of ['\uD800', '\uDC00', 'a\uD800b', '\uDBFF', '\uD800\uD800', '\uDC00\uDC00', '￿', '\u0000', '\u0008', '\u000B', '\u000C', '\u000E', '\u001F']) {
    refused(`<a>${bad}</a>`);
    refused(`<a x="${bad}"/>`);
    refused(`<a><!--${bad}--></a>`);
  }
  assert.deepEqual(readEvents('<a x="\u{10000}\u{10FFFF}">\u{1F600}\u{10FFFF}</a>'), [['S', 'a', ['x', '\u{10000}\u{10FFFF}']], ['T', '\u{1F600}\u{10FFFF}'], ['E', 'a']]);
});

test('character references: the boundaries of production [2] (Java: events.txt bad-reference-*; the accepted ones read as written)', () => {
  assert.deepEqual(readEvents('<a>&#9;&#10;&#13;&#32;&#xD7FF;&#xE000;&#xFFFD;&#x10000;&#x10FFFF;&#X41;</a>'.replace('&#X41;', ''))[1],
    ['T', '\t\n\r ퟿�\u{10000}\u{10FFFF}']);
  for (const reference of ['&#8;', '&#11;', '&#12;', '&#14;', '&#xD800;', '&#xDFFF;', '&#xFFFE;', '&#xFFFF;', '&#x110000;', '&#123456789;', '&#x123456789;', '&#X41;', '&#-1;', '&#+1;', '&#1 ;', '&#x4g;']) {
    refused(`<a>${reference}</a>`);
  }
});

test('leading zeros in a character reference are read as OpenJDK 21 reads them (events.txt ok-reference-leading-zeros), and stay bounded', () => {
  assert.deepEqual(readEvents('<a>&#0000000065;&#x000000000041;</a>')[1], ['T', 'AA']);
  refused(`<a>&#${'0'.repeat(100000)}a;</a>`);
  refused(`<a>&#${'0'.repeat(100000)};</a>`);
  refused(`<a>&#x${'0'.repeat(100000)}1100000;</a>`);
  refused('<a>&#x0000000000110000;</a>');
});

test('a byte order mark at the start is not part of the document, and one elsewhere is a character (Java: events.txt ok-bom)', () => {
  assert.deepEqual(readEvents('﻿<a>﻿</a>'), [['S', 'a', []], ['T', '﻿'], ['E', 'a']]);
  refused(' ﻿<a/>');
});

test('line ends are normalised before reading, a reference to a carriage return is kept (Java: events.txt ok-whitespace)', () => {
  assert.deepEqual(readEvents('<a x="1\r\n2\r3">p\r\nq\rr&#13;s</a>'), [['S', 'a', ['x', '1 2 3']], ['T', 'p\nq\nr\rs'], ['E', 'a']]);
});

test('the XML declaration: only at the very start, with a version first (Java: events.txt bad-late-declaration, bad-declaration-*)', () => {
  assert.equal(readEvents('<?xml version="1.1" encoding="ISO-8859-1" standalone="no"?><a/>').length, 2);
  assert.equal(readEvents("<?xml  version = '1.0'\n?><a/>").length, 2);
  for (const declaration of ['<?xml version="2.0"?>', '<?xml version="1.0" standalone="maybe"?>', '<?xml version="1.0" encoding="9x"?>', '<?xml?>', '<?xml ?>',
    '<?xml version="1.0" encoding="UTF-8" version="1.0"?>', '<?xml version="1.0"', '<?XML version="1.0"?>']) {
    refused(`${declaration}<a/>`);
  }
  // a processing instruction whose target merely starts with xml is one
  assert.equal(readEvents('<?xml-stylesheet href="a"?><a/>').length, 2);
});

test('whitespace and comments around the root, and nothing else (Java: events.txt ok-markup, bad-text-*, bad-two-roots)', () => {
  assert.equal(readEvents(' \n\t<!-- a --><?p q?>\n<a/>\n<!-- b --><?p?> \n').length, 2);
  refused('<a/>\u0000');
  refused('<a/> x');
  refused('<!-- only a comment -->');
  refused('</a>');
  refused('<a');
  refused('<');
  refused('<a/><a/>');
});

test('markup the reader does not know is refused: a declaration or a bare < in content', () => {
  refused('<a><!x></a>');
  refused('<a><</a>');
  refused('<a><1/></a>');
  refused('<a><![CDATA]]></a>');
  refused('<a><![CDATA[x]></a>');
});

test('comments: -- may only end one, and the shortest comments are fine (Java: events.txt bad-double-dash-comment, bad-triple-dash-comment)', () => {
  assert.equal(readEvents('<a><!----><!-- - --><!--a-b--></a>').length, 2);
  refused('<a><!---></a>');
  refused('<a><!-- a --- b --></a>');
});

test('processing instructions: a target, then a space and data, or nothing (Java: events.txt ok-markup, bad-pi-no-space, bad-xml-pi-target)', () => {
  assert.equal(readEvents('<a><?t?><?t d?><?t   d ? > e?></a>').length, 2);
  refused('<a><?t?d?></a>');
  refused('<a><?xml d?></a>');
  refused('<a><?Xml d?></a>');
  refused('<a><? d?></a>');
});

test('attributes: separated by whitespace, quoted, unique, with no < in a value (Java: events.txt bad-attributes-not-separated and the others)', () => {
  assert.deepEqual(readEvents("<a b='1' c=\"2\"\td =\n'3'/>")[0], ['S', 'a', ['b', '1', 'c', '2', 'd', '3']]);
  for (const tag of ['<a b="1"c="2"/>', '<a b="1" b="2"/>', '<a b/>', '<a b=/>', '<a b="1/>', "<a b='1\"/>", '<a b="<"/>', '<a =""/>', '<a b="1" =/>', '<a b=1/>', '<a b="1"',
    '<a b="1" /', '<a b="1" c', '<a b="1" c=', '<a b="1" c="2" ', '<a b="&"/>', '<a b="&x"/>']) {
    refused(tag);
  }
});

test('a tab, a line feed and a line end in a value read as spaces, their references as themselves (Java: events.txt ok-whitespace)', () => {
  assert.deepEqual(readEvents('<a x="\t\n\r\n\r&#9;&#10;&#13;"/>')[0], ['S', 'a', ['x', '    \t\n\r']]);
});

test('end tags: the name of the innermost open element, then optional whitespace and > (Java: events.txt bad-mismatched, bad-end-tag-attribute)', () => {
  assert.equal(readEvents('<a><b></b ></a\n>').length, 4);
  for (const text of ['<a></a x>', '<a></ a>', '<a></a', '<a><b></a>', '<a></b>', '<a></a></a>', '<a/></a>']) {
    refused(text);
  }
});

test('text: ]]> is refused, ]] and ] are not; a & without its ; is refused (Java: events.txt bad-cdata-end-in-text, bad-bare-ampersand, ok-entities)', () => {
  assert.deepEqual(readEvents('<a>]] ] ]&gt;]</a>')[1], ['T', ']] ] ]>]']);
  refused('<a>]]></a>');
  refused('<a>x]]>y</a>');
  refused('<a>a &amp b</a>');
  refused('<a>&;</a>');
  refused('<a>&&amp;;</a>');
  assert.deepEqual(readEvents('<a><![CDATA[]]>]]&gt;</a>')[1], ['T', ']]>']);
});

test('a deep document is read with no recursion and a wide one with no quadratic step', () => {
  const depth = 200000;
  let starts = 0;
  let ends = 0;
  const handler = new page.DefaultHandler();
  handler.startElement = () => {
    starts++;
  };
  handler.endElement = () => {
    ends++;
  };
  page.XmlReader.parse('<a>'.repeat(depth) + '</a>'.repeat(depth), handler);
  assert.deepEqual([starts, ends], [depth, depth]);
  // 100 000 attributes of one tag, and 200 000 references in one text, each unique-checked or expanded once
  let attributes = '';
  for (let i = 0; i < 100000; i++) {
    attributes += ` a${i}="${i}"`;
  }
  let length = 0;
  const wide = new page.DefaultHandler();
  wide.startElement = (uri, localName, qName, given) => {
    length = given.getLength();
  };
  page.XmlReader.parse(`<a${attributes}/>`, wide);
  assert.equal(length, 100000);
  assert.equal(readEvents(`<a>${'&amp;'.repeat(200000)}</a>`)[1][1].length, 200000);
});

test('hostile text fails at once: many & with no ;, many <!--, many <?, one huge unclosed value', () => {
  refused(`<a>${'&'.repeat(1000000)}</a>`);
  refused(`<a>${'<!--'.repeat(250000)}</a>`);
  refused(`<a>${'<?p '.repeat(250000)}</a>`);
  refused(`<a b="${'x'.repeat(1000000)}`);
  refused(`<a>${'<![CDATA['.repeat(100000)}</a>`);
  refused(`<a>${'-'.repeat(1000000)}</a>`.replace('<a>', '<a><!--'));
});

test("DefaultHandler: every event does nothing, and answers the events SAXParser of jsXmlSaxParser sends until phase C removes it", () => {
  const handler = new page.DefaultHandler();
  const events = ['startDocument', 'endDocument', 'startElement', 'endElement', 'characters', 'setDocumentLocator', 'ignorableWhitespace',
    'startPrefixMapping', 'endPrefixMapping', 'processingInstruction', 'skippedEntity', 'comment', 'startCDATA', 'endCDATA', 'startEntity',
    'endEntity', 'startCharacterReference', 'startDTD', 'endDTD', 'warning', 'error', 'fatalError'];
  for (const event of events) {
    assert.equal(handler[event](), undefined, event);
  }
});
