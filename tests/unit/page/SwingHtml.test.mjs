// SwingHtml (sh3djs/src/ui/SwingHtml.ts: Swing's <html> labels as nodes, with no DOM; the page-code wave, plan 6, Task 2, ruling P6-C), against
//  - Java: javax.swing.plaf.basic.BasicHTML.isHTMLString (OpenJDK 21: a label is HTML when it starts with "<html>", in any case, and not otherwise);
//  - the survey of the localization files, docs/REFACTOR.md, P6-T1-4 (the tags and attributes the 22 files use, and that `<style>` blocks occur in 57 labels, whose text is not shown);
//  - the base's own text of an HTML message, HomePane.showError (sh3djs/src/HomePane.js:2923): `message.replace(/\<\/?\w+(\s+\w+\=[\"\'][^\"\']+[\"\'])*\>/g, " ").replace(/\s+/g, " ")`.
// Ours, not the base's (rulings of Task 2, the report): `<style type="text/css">` blocks are dropped with their text (the base's alert shows the CSS).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCore } from '../support/core.mjs';

const { SwingHtml } = loadCore({ stubs: ['blob'] });
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const RESOURCES = path.join(ROOT, 'sh3djs', 'resources');

/** The nodes as plain data (the page's objects are of another realm). */
const parse = (label) => JSON.parse(JSON.stringify(SwingHtml.parse(label)));
const text = (value) => ({ kind: 'text', text: value });
const element = (kind, children = [], attributes = undefined) => (attributes === undefined ? { kind, children } : { kind, children, attributes });
const BREAK = { kind: 'break' };
/** The texts of a tree, in order. */
const texts = (nodes) => nodes.flatMap((node) => (node.kind === 'text' ? [node.text] : node.children === undefined ? [] : texts(node.children)));
/** Every element of a tree. */
const elements = (nodes) => nodes.flatMap((node) => (node.kind === 'text' || node.kind === 'break' ? [] : [node, ...elements(node.children)]));

test('a label without <html> is one text node, as it is', () => {
  assert.deepEqual(parse('a < b'), [text('a < b')]);
  assert.deepEqual(parse(''), [text('')]);
  // not at the start, not whole, or with a blank before it: Swing shows it as plain text
  for (const label of [' <html>a', 'x<html>a', '<htm>a', '<html a>a', '<b>a</b>']) assert.deepEqual(parse(label), [text(label)], label);
});

test('Swing labels keep their breaks and bold: the html wrapper is dropped', () => {
  assert.deepEqual(parse('<html>A<br>B <b>C</b></html>'), [text('A'), BREAK, text('B '), element('b', [text('C')])]);
  // the tags in any case; a self-closing break; the wrapper without its closing tag
  assert.deepEqual(parse('<HTML>A<BR/>B<Br />C'), [text('A'), BREAK, text('B'), BREAK, text('C')]);
  assert.deepEqual(parse('<html>'), []);
});

test('isHtml: BasicHTML.isHTMLString (the first six characters, in any case)', () => {
  assert.equal(SwingHtml.isHtml('<html>'), true);
  assert.equal(SwingHtml.isHtml('<HtMl>text'), true);
  assert.equal(SwingHtml.isHtml('<html'), false);
  assert.equal(SwingHtml.isHtml('html>text'), false);
  assert.equal(SwingHtml.isHtml('<htmx>text'), false);
});

test('entities are text: &lt;img&gt;, &amp;, &nbsp;, &#233; and &#xE9; decode to <img>, &, U+00A0, e acute and e acute', () => {
  assert.deepEqual(parse('<html>&lt;img&gt; &amp; &nbsp;&#233;&#xE9;&#XE9;</html>'), [text('<img> & \u00a0\u00e9\u00e9\u00e9')]);
  assert.deepEqual(parse('<html>&quot;a&apos;b&quot;</html>'), [text('"a\'b"')]);
  // decoded once: an entity of an entity stays an entity
  assert.deepEqual(parse('<html>&amp;lt;b&amp;gt;</html>'), [text('&lt;b&gt;')]);
  // a code point beyond the basic plane is two UTF-16 units
  assert.deepEqual(parse('<html>&#x1F600;&#128512;</html>'), [text('\u{1F600}\u{1F600}')]);
  // what is not an entity of a label stays as written: no semicolon, an unknown or inherited name, a null, a surrogate, a code point past Unicode, too many digits, no digits
  for (const written of ['&amp', '&bogus;', '&constructor;', '&toString;', '&#0;', '&#xD800;', '&#55296;', '&#x110000;', '&#9999999;', '&#12345678;', '&#x;', '&#;', '&#xZ1;', '&#12a;', '&;']) {
    assert.deepEqual(parse(`<html>${written}</html>`), [text(written)], written);
  }
});

test('an unknown tag keeps its text, never an element: the image of the example is the only element, with nothing but its src', () => {
  const nodes = parse('<html><img src=x onerror=alert(1)>t<script>u</script></html>');
  assert.deepEqual(texts(nodes), ['t', 'u']);
  assert.deepEqual(nodes, [element('img', [], { src: 'x' }), text('t'), text('u')]);
  assert.doesNotMatch(JSON.stringify(nodes), /onerror|script|alert/);
  // any other tag, and its attributes, are gone
  const other = parse('<html><blink onclick="x()">a</blink><marquee>b</marquee><iframe src="//x"></iframe><svg onload=x>c</svg><body bgcolor=red>d</body></html>');
  assert.deepEqual(other, [text('a'), text('b'), text('c'), text('d')]);
});

test('every tag of the localization files is an element of the allowlist, with its children', () => {
  const nodes = parse('<html><p><i>a</i><ul><li>b</li></ul><ol><li>c</li></ol></p><h1>d</h1><h2>e</h2><center>f</center><span>g</span><font>h</font><hr>'
    + '<table><tr><td>i</td></tr></table></html>');
  assert.deepEqual(nodes, [
    element('p', [element('i', [text('a')]), element('ul', [element('li', [text('b')])]), element('ol', [element('li', [text('c')])])]),
    element('h1', [text('d')]), element('h2', [text('e')]), element('center', [text('f')]), element('span', [text('g')]), element('font', [text('h')]), element('hr'),
    element('table', [element('tr', [element('td', [text('i')])])])]);
});

test('a <style> element is dropped with its text, also when it is not closed', () => {
  assert.deepEqual(parse('<html><style type="text/css">p { margin: 0px 0px 5px 0px;}</style><p>a</p></html>'), [element('p', [text('a')])]);
  assert.deepEqual(parse('<html>a<STYLE>b { c: d }</Style>e'), [text('a'), text('e')]);
  assert.deepEqual(parse('<html>a<style>b</style><style>c</style>d'), [text('a'), text('d')]);
  assert.deepEqual(parse('<html>a<style>b<br>c'), [text('a')]);
});

test('a closing tag ends the nearest open element of its tag and what is inside it; one that closes nothing is ignored', () => {
  assert.deepEqual(parse('<html><b><i>x</b>y</i></html>'), [element('b', [element('i', [text('x')])]), text('y')]);
  assert.deepEqual(parse('<html>a</b>b</h3></br></html>'), [text('a'), text('b')]);
  assert.deepEqual(parse('<html><b>a<b>b</b>c</b>d</html>'), [element('b', [text('a'), element('b', [text('b')]), text('c')]), text('d')]);
  // a void tag has no closing tag to wait for, and an unclosed element ends with the label
  assert.deepEqual(parse('<html><hr></hr><img src="a.png"></img><b>a'), [element('hr'), element('img', [], { src: 'a.png' }), element('b', [text('a')])]);
});

test('<p>, <li>, <td> and <tr> that are not closed end the one before them, as Swing\'s HTML reads them, but never one of an outer list or table', () => {
  assert.deepEqual(parse('<html><p>a<p>b</html>'), [element('p', [text('a')]), element('p', [text('b')])]);
  assert.deepEqual(parse('<html><ul><li>a<li>b</ul></html>'), [element('ul', [element('li', [text('a')]), element('li', [text('b')])])]);
  assert.deepEqual(parse('<html><table><tr><td>a<td>b<tr><td>c</table></html>'), [element('table', [
    element('tr', [element('td', [text('a')]), element('td', [text('b')])]), element('tr', [element('td', [text('c')])])])]);
  // a list inside an item has its own items, a paragraph inside a cell its own paragraphs
  assert.deepEqual(parse('<html><ul><li>a<ul><li>b</ul><li>c</ul></html>'), [element('ul', [
    element('li', [text('a'), element('ul', [element('li', [text('b')])])]), element('li', [text('c')])])]);
  assert.deepEqual(parse('<html><p>a<table><tr><td><p>b</td></tr></table><p>c</html>'), [
    element('p', [text('a'), element('table', [element('tr', [element('td', [element('p', [text('b')])])])])]), element('p', [text('c')])]);
});

test('a < that starts no tag is text, and so is a tag cut short', () => {
  assert.deepEqual(parse('<html>a < b <3 <br</html>'), [text('a < b <3 <br')]);
  assert.deepEqual(parse('<html>1 > 0 <b>x</b></html>'), [text('1 > 0 '), element('b', [text('x')])]);
  assert.deepEqual(parse('<html>a <b class="x</html>'), [text('a <b class="x')]);
});

test('attributes: only those of the survey stay, and each only when its value is safe', () => {
  assert.deepEqual(parse('<html><font size="-2" face="sans-serif" color=red style="x:y" onclick=a()>t</font></html>'), [element('font', [text('t')], { size: '-2', face: 'sans-serif' })]);
  assert.deepEqual(parse('<html><font size="+9">a</font><font size=\'2\'>b</font><font face="a;b">c</font></html>'), [
    element('font', [text('a')]), element('font', [text('b')], { size: '2' }), element('font', [text('c')])]);
  assert.deepEqual(parse('<html><p class="releaseDateAndSize about-support">a</p><p class="x y!">b</p><p class="">c</p><span class="about-title">d</span></html>'), [
    element('p', [text('a')], { class: 'releaseDateAndSize about-support' }), element('p', [text('b')]), element('p', [text('c')]), element('span', [text('d')], { class: 'about-title' })]);
  assert.deepEqual(parse('<html><table><tr><td valign="top" align="right">a</td><td valign=middle rowspan=2 colspan="3">b</td><td valign="up" align="x" rowspan="0" colspan="1000">c</td></tr></table></html>'), [
    element('table', [element('tr', [element('td', [text('a')], { valign: 'top', align: 'right' }), element('td', [text('b')], { valign: 'middle', rowspan: '2', colspan: '3' }),
      element('td', [text('c')])])])]);
  // an attribute on a tag that does not take it is dropped (the list is per tag)
  assert.deepEqual(parse('<html><b colspan="2" href="http://a" size="1" src="a.png" valign="top" align="left">a</b></html>'), [element('b', [text('a')])]);
});

test('an attribute with no value (<td nowrap colspan>, a bare class) reads as an empty value, which no rule accepts', () => {
  assert.deepEqual(parse('<html><table><tr><td nowrap colspan class valign=top>a</td></tr></table></html>'), [
    element('table', [element('tr', [element('td', [text('a')], { valign: 'top' })])])]);
});

test('a link keeps its href only when it is http: or https:; the entities of its value are decoded', () => {
  assert.deepEqual(parse('<html><a href="https://www.sweethome3d.com/?a=1&amp;b=2" target="_blank">x</a><a href="http://a.test/">y</a><a HREF=HTTP://A.TEST>z</a></html>'), [
    element('a', [text('x')], { href: 'https://www.sweethome3d.com/?a=1&b=2' }), element('a', [text('y')], { href: 'http://a.test/' }), element('a', [text('z')], { href: 'HTTP://A.TEST' })]);
  for (const href of ['javascript:alert(1)', ' javascript:alert(1)', 'data:text/html,x', '//a.test/', '/a', '%1$s', 'https:', 'https://a b', 'ftp://a.test/', 'jav&#x61;script:alert(1)', '']) {
    assert.deepEqual(parse(`<html><a href="${href}">x</a></html>`), [element('a', [text('x')])], href);
  }
});

test('an image keeps its src as written (its caller checks the origin); the first of two attributes of a name wins, and the value is read quoted, single quoted or bare', () => {
  assert.deepEqual(parse('<html><img src="%s"><img src=\'a b.png\' src="c.png"><img src="a.png" src=b.png><img><img src=""></html>'), [
    element('img', [], { src: '%s' }), element('img'), element('img', [], { src: 'a.png' }), element('img'), element('img')]);
});

test('toPlainText: a label that is not HTML comes back as it is; an HTML one gives its text, a space for each tag, white space as one space', () => {
  assert.equal(SwingHtml.toPlainText('  a   <b>  b '), '  a   <b>  b ');
  assert.equal(SwingHtml.toPlainText('<html>A<br>B <b>C</b></html>'), ' A B C ');
  assert.equal(SwingHtml.toPlainText('<html>a\n\t b&nbsp;&amp;&lt;c</html>'), ' a b &<c ');
  // a style block is not text, and a tag in it counts as one
  assert.equal(SwingHtml.toPlainText('<html><style type="text/css">p { margin: 0; }</style>a<style>x</style> b</html>'), ' a b ');
  assert.equal(SwingHtml.toPlainText('<html>a<style>b<style>c</style>d</html>'), ' a d ');
});

test('classNameOf: the label\'s class, then the class of a font size -2 or -1 and of the face sans-serif; null with none', () => {
  assert.equal(SwingHtml.classNameOf({}), null);
  assert.equal(SwingHtml.classNameOf({ size: '-2' }), 'swing-font-minus-2');
  assert.equal(SwingHtml.classNameOf({ size: '-1' }), 'swing-font-minus-1');
  assert.equal(SwingHtml.classNameOf({ size: '2', face: 'serif', align: 'left' }), null);
  assert.equal(SwingHtml.classNameOf({ size: 'constructor' }), null);
  assert.equal(SwingHtml.classNameOf({ face: 'sans-serif' }), 'swing-font-sans-serif');
  assert.equal(SwingHtml.classNameOf({ class: 'about-title', size: '-2', face: 'sans-serif' }), 'about-title swing-font-minus-2 swing-font-sans-serif');
});

test('isOnOrigin: an address read against the base is on its origin or not; one that cannot be read is not', () => {
  const base = 'http://127.0.0.1:8295/index.html';
  for (const url of ['lib/a.png', '/lib/a.png', '../a.png', 'http://127.0.0.1:8295/b.png']) assert.equal(SwingHtml.isOnOrigin(url, base), true, url);
  for (const url of ['https://elsewhere.test/a.png', '//elsewhere.test/a.png', 'http://127.0.0.1:8296/a.png', 'data:image/png;base64,AAAA', 'javascript:alert(1)', 'http://']) assert.equal(SwingHtml.isOnOrigin(url, base), false, url);
  assert.equal(SwingHtml.isOnOrigin('a.png', 'not a base'), false);
});

// The files' labels: the tree is made of the allowlist alone, and the text is HomePane.showError's.
const FILES = fs.readdirSync(RESOURCES).filter((name) => /^localization.*\.json$/.test(name));
const HOME_PANE_SHOW_ERROR = (message) => message.replace(/\<\/?\w+(\s+\w+\=[\"\'][^\"\']+[\"\'])*\>/g, ' ').replace(/\s+/g, ' ');
/** What the base's expression does to a label once the one thing this class does differently is removed: the CSS blocks (their two tags stay, as spaces). */
const BASE_TEXT = (label) => HOME_PANE_SHOW_ERROR(label.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '  '));
const labels = FILES.flatMap((name) => Object.entries(JSON.parse(fs.readFileSync(path.join(RESOURCES, name), 'utf8')))
  .filter(([, value]) => typeof value === 'string' && value.includes('<html>')).map(([key, value]) => ({ name, key, value })));

test('the 22 localization files hold 1083 labels with <html> (the survey\'s count)', () => {
  assert.equal(FILES.length, 22);
  assert.equal(labels.length, 1083);
});

test('every label of the localization files parses: toPlainText equals the base\'s HomePane.showError text for every value', () => {
  for (const { name, key, value } of labels) assert.equal(SwingHtml.toPlainText(value), BASE_TEXT(value), `${name} ${key}`);
  // and the exception is what it is: the base's text differs on exactly the labels with a style block (57 of them), which it shows as CSS text
  const differing = labels.filter(({ value }) => SwingHtml.toPlainText(value) !== HOME_PANE_SHOW_ERROR(value));
  assert.equal(differing.length, 57);
  assert.deepEqual(differing.filter(({ value }) => !/<style\b/i.test(value)), []);
  assert.equal(labels.filter(({ value }) => /<style\b/i.test(value)).length, 57);
});

// Some values are HTML fragments with no <html> (the about box, the update messages): HomePane puts <html> before them, so they are read the same way here.
const markup = FILES.flatMap((name) => Object.entries(JSON.parse(fs.readFileSync(path.join(RESOURCES, name), 'utf8')))
  .filter(([, value]) => typeof value === 'string' && /<[a-z]/i.test(value)).map(([key, value]) => ({ name, key, value: value.startsWith('<html>') ? value : `<html>${value}` })));

test('every label of the localization files is built of the allowlist alone: no other tag, no on* or style attribute, a link only to http: or https:', () => {
  const allowed = ['b', 'i', 'p', 'ul', 'ol', 'li', 'h1', 'h2', 'center', 'hr', 'table', 'tr', 'td', 'span', 'font', 'a', 'img'];
  const kept = new Set(['class', 'colspan', 'rowspan', 'valign', 'align', 'href', 'src', 'size', 'face']);
  const seen = new Set();
  for (const { name, key, value } of markup) {
    const nodes = parse(value);
    for (const node of elements(nodes)) {
      seen.add(node.kind);
      assert.ok(allowed.includes(node.kind), `${name} ${key}: ${node.kind}`);
      for (const [attribute, attributeValue] of Object.entries(node.attributes ?? {})) {
        assert.ok(kept.has(attribute), `${name} ${key}: ${attribute}`);
        if (attribute === 'href') assert.match(attributeValue, /^https?:\/\//, `${name} ${key}`);
      }
    }
    assert.doesNotMatch(texts(nodes).join(''), /<\/?(?:html|style|b|i|p|font)\b/i, `${name} ${key}`);
    assert.doesNotMatch(JSON.stringify(nodes), /text\/css|margin/, `${name} ${key}`);
  }
  // every tag the survey found is used by some label (br and html are not elements)
  assert.deepEqual([...seen].sort(), [...allowed].sort());
});

test('escape writes & < > as entities and nothing else, and parse reads them back as the text it was (a name that holds a tag stays text in a label)', () => {
  assert.equal(SwingHtml.escape('a & b <img src=x onerror=1> "q" \'s\''), 'a &amp; b &lt;img src=x onerror=1&gt; "q" \'s\'');
  assert.equal(SwingHtml.escape(''), '');
  const name = '<img src=x onerror=window.__pwned=1> & <b>';
  assert.deepEqual(parse(`<html><b>${SwingHtml.escape(name)}</b>`), [element('b', [text(name)])]);
});

test('format gives an HTML label its parameters escaped, and any other label as they are', () => {
  const seen = [];
  const make = (pattern) => (parameters) => {
    seen.push(parameters);
    return pattern.replace('%s', parameters[0]);
  };
  // an HTML label: the second call, with the escaped parameters, makes the label
  assert.equal(SwingHtml.format(make('<html>save "%s"?'), ['<i>&']), '<html>save "&lt;i&gt;&amp;"?');
  assert.deepEqual(seen, [['<i>&'], ['&lt;i&gt;&amp;']]);
  // not HTML: the first call is the label, the formatter is not asked again
  seen.length = 0;
  assert.equal(SwingHtml.format(make('save "%s"?'), ['<i>&']), 'save "<i>&"?');
  assert.deepEqual(seen, [['<i>&']]);
});
