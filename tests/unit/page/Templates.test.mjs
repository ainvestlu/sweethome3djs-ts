// Templates (sh3djs/src/ui/Templates.ts: the page's dialog skeletons, cloned and localized; the page-code wave, plan 6, Task 2, ruling P6-C), against the base's own place holders,
// `JSComponent.substituteWithLocale` (sh3djs/src/toolkit.js:90-95: `@{Class.key}` replaced by `ResourceAction.getLocalizedLabelText(preferences, class, key)`), and the ruling's words: the text
// nodes and the attributes title, placeholder, aria-label and value are localized, as plain text; the template is cloned, never parsed. The DOM is the 'template' stub of
// tests/unit/support/browser-stubs.mjs, whose behaviour tests/unit/support/stub-fidelity-cases.cjs compares with Chromium's.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const page = loadCore({ stubs: ['document', 'blob', 'template'] });
const { Templates, UserPreferences, Locales } = page;

/** Preferences whose localized strings are the given ones (`Class.key`); `asked` lists the (class, key) of every request. */
function preferencesOf(strings) {
  Locales.setDefault('en');
  const asked = [];
  class StringPreferences extends UserPreferences {
    getLocalizedString(resourceClass, resourceKey) {
      asked.push(`${resourceClass}.${resourceKey}`);
      return strings[`${resourceClass}.${resourceKey}`];
    }
  }
  return { preferences: new StringPreferences(), asked };
}

const element = (tag, attributes = {}, children = []) => {
  const made = page.document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) made.setAttribute(name, value);
  for (const child of children) made.appendChild(typeof child === 'string' ? page.document.createTextNode(child) : child);
  return made;
};
/** A node as plain data: an element as [tag, attributes, children], a text node as its text. */
const describe = (node) => (node.nodeType === 3 ? node.nodeValue : [node.tagName.toLowerCase(), Object.fromEntries(node.attributeValues), [...node.childNodes].map(describe)]);
const templateOf = (...children) => {
  const template = page.document.createElement('template');
  for (const child of children) template.content.appendChild(child);
  return template;
};

test('instantiate localizes text and the four attributes: title, placeholder, aria-label and value; no other attribute', () => {
  const { preferences, asked } = preferencesOf({ 'A.hello': 'Hello', 'A.tip': 'A tip', 'A.hint': 'Type here', 'A.label': 'Label', 'A.go': 'Go', 'B.c.d': 'deep key' });
  const template = templateOf(element('div', { title: '@{A.tip}' }, [
    '@{A.hello}, @{B.c.d}!', element('input', { placeholder: '@{A.hint}', 'aria-label': '@{A.label}', value: '@{A.go}', 'data-name': '@{A.hello}', class: '@{A.hello}' }),
    element('span', {}, ['plain', element('b', {}, ['@{A.hello}'])])]));
  const fragment = Templates.instantiate(template, preferences);
  assert.equal(fragment.nodeType, 11);
  assert.deepEqual(describe(fragment.firstChild), ['div', { title: 'A tip' }, ['Hello, deep key!',
    ['input', { placeholder: 'Type here', 'aria-label': 'Label', value: 'Go', 'data-name': '@{A.hello}', class: '@{A.hello}' }, []],
    ['span', {}, ['plain', ['b', {}, ['Hello']]]]]]);
  // asked once per place holder, in the order of the template: the texts of the div, then its attributes' children
  assert.deepEqual(asked, ['A.tip', 'A.hello', 'B.c.d', 'A.hint', 'A.label', 'A.go', 'A.hello']);
});

test('the template is cloned, never changed: it can be instantiated again, and the copies are independent', () => {
  const { preferences } = preferencesOf({ 'A.hello': 'Hello' });
  const template = templateOf(element('p', { title: '@{A.hello}' }, ['@{A.hello}']));
  const first = Templates.instantiate(template, preferences);
  const second = Templates.instantiate(template, preferences);
  assert.notEqual(first.firstChild, second.firstChild);
  assert.equal(first.ownerDocument, page.document);
  first.firstChild.setAttribute('title', 'changed');
  assert.deepEqual(describe(second.firstChild), ['p', { title: 'Hello' }, ['Hello']]);
  assert.deepEqual(describe(template.content.firstChild), ['p', { title: '@{A.hello}' }, ['@{A.hello}']]);
});

test('a localized text is put in as text: markup in it is never an element or an attribute', () => {
  const hostile = '<img src=x onerror=alert(1)>"\' & <b>';
  const { preferences } = preferencesOf({ 'A.name': hostile });
  const fragment = Templates.instantiate(templateOf(element('p', { title: 'x @{A.name}', value: '@{A.name}' }, ['@{A.name}', element('i', {}, ['@{A.name}'])])), preferences);
  const [paragraph] = [fragment.firstChild];
  assert.equal(paragraph.getAttribute('title'), `x ${hostile}`);
  assert.equal(paragraph.getAttribute('value'), hostile);
  assert.equal(paragraph.childNodes.length, 2);
  assert.equal(paragraph.firstChild.nodeType, 3);
  assert.equal(paragraph.firstChild.nodeValue, hostile);
  assert.equal(paragraph.lastChild.firstChild.nodeValue, hostile);
  assert.equal(paragraph.attributeValues.size, 2);
});

test('a text with no place holder, a place holder that does not close and an empty text stay as written, without asking the preferences', () => {
  const { preferences, asked } = preferencesOf({});
  const template = templateOf(element('div', { title: '@{A.b', placeholder: '' }, ['plain', element('b', {}, ['@{A b}']), element('span'), '']));
  assert.deepEqual(describe(Templates.instantiate(template, preferences).firstChild), ['div', { title: '@{A.b', placeholder: '' }, ['plain', ['b', {}, ['@{A b}']], ['span', {}, []], '']]);
  assert.deepEqual(asked, []);
});

test('a template inside a template is not localized: it has its own contents, instantiated on their own', () => {
  const { preferences, asked } = preferencesOf({ 'A.hello': 'Hello' });
  const inner = templateOf(element('b', { title: '@{A.hello}' }, ['@{A.hello}']));
  const fragment = Templates.instantiate(templateOf(element('div', {}, ['@{A.hello}', inner])), preferences);
  const clone = fragment.firstChild.lastChild;
  assert.equal(clone.tagName, 'TEMPLATE');
  assert.notEqual(clone.content, inner.content);
  assert.deepEqual(describe(clone.content.firstChild), ['b', { title: '@{A.hello}' }, ['@{A.hello}']]);
  assert.deepEqual(asked, ['A.hello']);
  assert.deepEqual(describe(Templates.instantiate(clone, preferences).firstChild), ['b', { title: 'Hello' }, ['Hello']]);
});

test('an empty template gives an empty fragment', () => {
  const { preferences } = preferencesOf({});
  const fragment = Templates.instantiate(templateOf(), preferences);
  assert.equal(fragment.firstChild, null);
  assert.equal(fragment.nodeType, 11);
});

test('a place holder whose text is a Swing <html> label becomes the label\'s nodes, in its place among the text around it; a plain one stays text (base: innerHTML parsed every value)', () => {
  const { preferences } = preferencesOf({ 'A.label': '<html>one<br><b>two</b>', 'A.plain': '<b>not markup</b>', 'A.tip': '<html>tip<br>text' });
  const template = templateOf(element('div', { title: '@{A.tip}' }, ['before @{A.label} after', element('i', {}, ['@{A.label}']), '@{A.plain}']));
  const [div] = [Templates.instantiate(template, preferences).firstChild];
  // an attribute is always plain text, as in the base
  assert.equal(div.getAttribute('title'), '<html>tip<br>text');
  assert.deepEqual(div.childNodes.map(describe), ['before ', 'one', ['br', {}, []], ['b', {}, ['two']], ' after', ['i', {}, ['one', ['br', {}, []], ['b', {}, ['two']]]], '<b>not markup</b>']);
});

test('a label with nothing in it leaves an empty text node, and what follows it is still localized', () => {
  const { preferences } = preferencesOf({ 'A.empty': '<html>', 'A.next': 'Next' });
  const template = templateOf(element('div', {}, ['@{A.empty}', element('i', {}, ['@{A.next}'])]));
  const div = Templates.instantiate(template, preferences).firstChild;
  assert.deepEqual([...div.childNodes].map(describe), ['', ['i', {}, ['Next']]]);
});

test('named finds the template of the page by its id, and refuses a missing id or an element that is no template', () => {
  const template = page.document.createElement('template');
  const div = page.document.createElement('div');
  page.HTMLTemplateElement = Object.getPrototypeOf(template).constructor;
  page.document.getElementById = (id) => ({ wizard: template, other: div })[id] ?? null;
  assert.equal(Templates.named('wizard'), template);
  assert.throws(() => Templates.named('other'), /The page has no template other/);
  assert.throws(() => Templates.named('missing'), /The page has no template missing/);
});
