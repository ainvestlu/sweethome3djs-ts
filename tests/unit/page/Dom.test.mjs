// Dom (sh3djs/src/ui/Dom.ts: elements built with no HTML text, and Swing's <html> labels built from SwingHtml's nodes; the page-code wave, plan 6, Task 2, ruling P6-C). The DOM is the
// 'template' stub of tests/unit/support/browser-stubs.mjs (its behaviour is compared with Chromium's by tests/unit/support/stub-fidelity-cases.cjs); the browser's own rendering of a label
// is checked by the e2e suite from Task 3 on, where the first dialogs use it. Expected values: the survey of the localization files (docs/REFACTOR.md, P6-T1-4) for what a label may hold
// and the ruling's words for what the page keeps of it ("an unknown tag keeps its text and loses its tag", a link opens in a new tab with rel noopener noreferrer, an image only on the page's origin).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const page = loadCore({ stubs: ['document', 'blob', 'template'] });
const { Dom } = page;

/** A node as plain data: an element as [tag, attributes, children], a text node as its text. */
const describe = (node) => (node.nodeType === 3 ? node.nodeValue : [node.tagName.toLowerCase(), Object.fromEntries(node.attributeValues), [...node.childNodes].map(describe)]);
const label = (text) => {
  const parent = page.document.createElement('div');
  Dom.swingLabel(parent, text);
  return [...parent.childNodes].map(describe);
};

test('element makes an element of the tag, with no properties and no children when none are given', () => {
  const made = Dom.element('div');
  assert.equal(made.tagName, 'DIV');
  assert.equal(made.ownerDocument, page.document);
  assert.deepEqual(describe(made), ['div', {}, []]);
  assert.deepEqual(describe(Dom.element('p', {}, [])), ['p', {}, []]);
});

test('element sets className, id, title and tabIndex as properties and the others as attributes (data-name, aria-label, for, role, name, type, value, disabled, checked)', () => {
  const made = Dom.element('input', { className: 'a b', id: 'i', title: 't', tabIndex: 0, name: 'n', dataName: 'd', type: 'checkbox', value: 'v', htmlFor: 'f', role: 'switch', ariaLabel: 'l',
    disabled: true, checked: true });
  assert.equal(made.className, 'a b');
  assert.equal(made.id, 'i');
  assert.equal(made.title, 't');
  assert.equal(made.tabIndex, 0);
  assert.deepEqual(Object.fromEntries(made.attributeValues), { class: 'a b', id: 'i', title: 't', tabindex: '0', name: 'n', 'data-name': 'd', type: 'checkbox', value: 'v', for: 'f', role: 'switch',
    'aria-label': 'l', disabled: '', checked: '' });
  // a flag that is false, and a property that is not given, set nothing
  assert.deepEqual(Object.fromEntries(Dom.element('input', { disabled: false, checked: false }).attributeValues), {});
  assert.deepEqual(Object.fromEntries(Dom.element('input', { value: '' }).attributeValues), { value: '' });
});

test('a string child is a text node, never markup: a name that holds a tag stays text; a node child is appended as it is', () => {
  const name = '<img src=x onerror=alert(1)>';
  const bold = Dom.element('b', {}, ['x']);
  const made = Dom.element('li', {}, [name, bold, '', Dom.element('hr')]);
  assert.deepEqual(made.childNodes.map(describe), [name, ['b', {}, ['x']], '', ['hr', {}, []]]);
  assert.equal(made.firstChild.nodeType, 3);
  assert.equal(bold.parentNode, made);
});

test('clear removes every child, text nodes and elements', () => {
  const made = Dom.element('div', {}, ['a', Dom.element('b'), 'c']);
  Dom.clear(made);
  assert.equal(made.firstChild, null);
  assert.equal(made.textContent, '');
  Dom.clear(made);
  assert.equal(made.childNodes.length, 0);
});

test('swingLabel builds the nodes of a label, appended to what the parent holds: text, line breaks and bold', () => {
  assert.deepEqual(label('<html>A<br>B <b>C</b></html>'), ['A', ['br', {}, []], 'B ', ['b', {}, ['C']]]);
  const parent = Dom.element('div', {}, ['before']);
  Dom.swingLabel(parent, '<html><i>x</i>');
  assert.deepEqual(parent.childNodes.map(describe), ['before', ['i', {}, ['x']]]);
  Dom.swingLabel(parent, '');
  assert.deepEqual(parent.childNodes.map(describe), ['before', ['i', {}, ['x']], '']);
});

test('a label that is not HTML is one text node, whatever it holds', () => {
  assert.deepEqual(label('a <b>b</b> & c'), ['a <b>b</b> & c']);
  assert.deepEqual(label('<img src=x onerror=alert(1)>'), ['<img src=x onerror=alert(1)>']);
});

test('markup in a label never becomes an element: an unknown tag keeps its text, a script is text, an attribute that is not kept is gone', () => {
  assert.deepEqual(label('<html><script>alert(1)</script><iframe src="//x">y</iframe><b onclick="x()" style="color:red">z</b><img src=x onerror=alert(1)></html>'), [
    'alert(1)', 'y', ['b', {}, ['z']], ['img', { src: 'x' }, []]]);
});

test('a link opens in a new tab, with rel noopener noreferrer, and keeps only an http: or https: address', () => {
  assert.deepEqual(label('<html><a href="https://www.sweethome3d.com/">x</a><a href="javascript:alert(1)">y</a></html>'), [
    ['a', { href: 'https://www.sweethome3d.com/', target: '_blank', rel: 'noopener noreferrer' }, ['x']], ['a', {}, ['y']]]);
});

test('an image keeps its src only on the page\'s own origin: a path, a relative address and the page\'s own absolute address stay; another host, data:, javascript: and an unreadable address do not', () => {
  const own = page.document.baseURI;
  const kept = (src) => label(`<html><img src="${src}"></html>`)[0][1];
  for (const src of ['lib/resources/wall.png', '/lib/a.png', '../a.png', `${own}b.png`]) assert.deepEqual(kept(src), { src }, src);
  for (const src of ['https://elsewhere.test/a.png', '//elsewhere.test/a.png', 'data:image/png;base64,AAAA', 'javascript:alert(1)', 'blob:http://elsewhere.test/x', 'http://']) assert.deepEqual(kept(src), {}, src);
  assert.deepEqual(label('<html><img></html>'), [['img', {}, []]]);
});

test('a font\'s size and face become classes of the stylesheet, never a style: size -2 and -1 and the face sans-serif; the label\'s own class stays with them', () => {
  assert.deepEqual(label('<html><font size="-2">a</font><font size="-1">b</font><font size="2">c</font><font face="sans-serif" size="-2" class="about-title">d</font><font face="serif">e</font></html>'), [
    ['font', { class: 'swing-font-minus-2' }, ['a']], ['font', { class: 'swing-font-minus-1' }, ['b']], ['font', {}, ['c']],
    ['font', { class: 'about-title swing-font-minus-2 swing-font-sans-serif' }, ['d']], ['font', {}, ['e']]]);
});

test('the attributes of a table and the class of a paragraph are set as they were read, and the tree keeps its nesting', () => {
  assert.deepEqual(label('<html><p class="downloadPage">a</p><table><tr><td valign="top" align="right" rowspan="2" colspan="3">b</td></tr></table></html>'), [
    ['p', { class: 'downloadPage' }, ['a']], ['table', {}, [['tr', {}, [['td', { valign: 'top', align: 'right', rowspan: '2', colspan: '3' }, ['b']]]]]]]);
});

test('the text of a name is set as text whatever the name holds, and a name with entities is not decoded twice', () => {
  const parent = Dom.element('span');
  Dom.swingLabel(parent, '&lt;b&gt;');
  assert.deepEqual(parent.childNodes.map(describe), ['&lt;b&gt;']);
  const named = Dom.element('span', {}, ['&lt;b&gt;']);
  assert.deepEqual(named.childNodes.map(describe), ['&lt;b&gt;']);
});
