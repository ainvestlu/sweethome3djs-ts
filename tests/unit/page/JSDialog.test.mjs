// JSComponent and JSDialog (sh3djs/src/ui/JSComponent.ts and JSDialog.ts: the root classes of the page's components and dialogs, built from page <template> elements; the page-code wave,
// plan 6, Task 3, rulings P6-B and P6-C), against the base's toolkit.js (the former classes: the member names, the "name" then "data-name" lookup, the listeners released at dispose, the
// dialog skeleton, the 500 ms close and the 100 ms display) and the ruling's words (a template string or an element without useElementAsRootHTMLElement is refused). The DOM is the 'template'
// stub of tests/unit/support/browser-stubs.mjs, to which this file adds what the two classes read and the stub has not: classList, querySelector(All), parentElement, listeners, click, focus,
// style and contains. The e2e suites (ui-dialogs-*, ui-wizards*) run the classes in Chromium.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const page = loadCore({ stubs: ['document', 'blob', 'template', 'navigator', 'setTimeout'] });
const { JSComponent, JSDialog, UserPreferences, Locales, PropertyChangeSupport } = page;

// ---- the stub's missing parts
const sample = page.document.createElement('div');
const ElementPrototype = Object.getPrototypeOf(sample);
const tokens = (element) => element.className.split(' ').filter((token) => token !== '');
Object.defineProperties(ElementPrototype, {
  classList: { get() {
    const element = this;
    return {
      add: (name) => { if (!tokens(element).includes(name)) element.className = [...tokens(element), name].join(' '); },
      remove: (name) => { element.className = tokens(element).filter((token) => token !== name).join(' '); },
      contains: (name) => tokens(element).includes(name),
    };
  } },
  parentElement: { get() { return this.parentNode !== null && this.parentNode.nodeType === 1 ? this.parentNode : null; } },
  style: { get() { return this.styleValues ?? (this.styleValues = {}); } },
});
/** Whether `element` matches one compound selector: a tag, classes, [attribute='value'] and :not(.class). */
function matches(element, compound) {
  let rest = compound;
  const tag = /^[a-z]+/.exec(rest);
  if (tag !== null) {
    if (element.tagName.toLowerCase() !== tag[0]) return false;
    rest = rest.slice(tag[0].length);
  }
  for (const part of rest.match(/\.[\w-]+|\[[\w-]+='[^']*'\]|:not\(\.[\w-]+\)/g) ?? []) {
    if (part[0] === '.') { if (!tokens(element).includes(part.slice(1))) return false; }
    else if (part[0] === '[') {
      const [, name, value] = /^\[([\w-]+)='([^']*)'\]$/.exec(part);
      if (element.getAttribute(name) !== value) return false;
    } else if (tokens(element).includes(part.slice(6, -1))) return false;
  }
  return true;
}
function select(root, selector) {
  const steps = selector.split(' ');
  const found = [];
  const walk = (node, depth) => {
    for (const child of node.childNodes) {
      if (child.nodeType !== 1) continue;
      let next = depth;
      if (matches(child, steps[depth])) {
        if (depth === steps.length - 1) found.push(child); else next = depth + 1;
      }
      walk(child, next);
    }
  };
  walk(root, 0);
  return found;
}
Object.assign(ElementPrototype, {
  querySelector(selector) { return select(this, selector)[0] ?? null; },
  querySelectorAll(selector) { return Object.assign(new page.NodeList(), select(this, selector)); },
  addEventListener(type, listener) { (this.listenersOf ??= new Map()).set(type, [...(this.listenersOf.get(type) ?? []), listener]); },
  removeEventListener(type, listener) { this.listenersOf?.set(type, (this.listenersOf.get(type) ?? []).filter((one) => one !== listener)); },
  dispatch(type, event = {}) { for (const listener of this.listenersOf?.get(type) ?? []) listener(event); },
  click() { this.dispatch('click'); },
  focus() { page.focused.push(this); },
  contains(node) { for (let up = node; up !== null; up = up.parentNode) if (up === this) return true; return false; },
});
page.focused = [];
page.NodeList = class NodeList extends Array { static get [Symbol.species]() { return Array; } };
page.HTMLCollection = class HTMLCollection extends Array {};
page.HTMLTemplateElement = Object.getPrototypeOf(page.document.createElement('template')).constructor;
const kindOf = (tag) => class { static [Symbol.hasInstance](value) { return value !== null && typeof value === 'object' && value.tagName === tag; } };
page.HTMLTextAreaElement = kindOf('TEXTAREA');
page.HTMLButtonElement = kindOf('BUTTON');
page.document.body = page.document.createElement('body');

// ---- helpers
Locales.setDefault('en');
class StringPreferences extends UserPreferences {
  getLocalizedString(resourceClass, resourceKey) {
    return `${resourceClass}.${resourceKey}`;
  }
}
const preferences = new StringPreferences();
const element = (tag, attributes = {}, children = []) => {
  const made = page.document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) made.setAttribute(name, value);
  for (const child of children) made.appendChild(typeof child === 'string' ? page.document.createTextNode(child) : child);
  return made;
};
const templateOf = (...children) => {
  const template = page.document.createElement('template');
  for (const child of children) template.content.appendChild(child);
  return template;
};
const runTimers = () => {
  const due = page.timers.splice(0);
  for (const [callback] of due) callback();
  return due.map(([, delay]) => delay);
};
const dialogOf = (behavior = {}, template = null, title = null) => new JSDialog(preferences, title, template, behavior);
const closeAll = () => {
  for (const dialog of page.opened ?? []) dialog.close();
  runTimers();
};

// ---- JSComponent
test('a component with no template has an empty div; a template gives its localized content; an element is the root only when asked, and any other is refused', () => {
  assert.equal(new JSComponent(preferences, null).getHTMLElement().tagName, 'DIV');
  assert.equal(new JSComponent(preferences, null).getHTMLElement().firstChild, null);
  const component = new JSComponent(preferences, templateOf(element('p', {}, ['@{A.b}'])));
  assert.equal(component.getHTMLElement().firstChild.firstChild.nodeValue, 'A.b');
  assert.equal(component.getUserPreferences(), preferences);
  const root = element('section');
  assert.equal(new JSComponent(preferences, root, true).getHTMLElement(), root);
  assert.throws(() => new JSComponent(preferences, root), page.IllegalArgumentError);
  assert.throws(() => new JSComponent(preferences, root, false), page.IllegalArgumentError);
});

test('isElementContained: the element itself or a descendant; a null on either side is false', () => {
  const inner = element('i');
  const outer = element('div', {}, [element('b', {}, [inner])]);
  assert.equal(JSComponent.isElementContained(inner, outer), true);
  assert.equal(JSComponent.isElementContained(outer, outer), true);
  assert.equal(JSComponent.isElementContained(outer, inner), false);
  assert.equal(JSComponent.isElementContained(null, outer), false);
  assert.equal(JSComponent.isElementContained(inner, null), false);
});

test('substituteWithLocale and getLocalizedLabelText give the localized text', () => {
  assert.equal(JSComponent.substituteWithLocale(preferences, 'x @{A.b} y'), 'x A.b y');
  assert.equal(new JSComponent(preferences, null).getLocalizedLabelText('A', 'b'), 'A.b');
});

test('getElement looks for the name, then the data-name; findElement(s) are the selectors', () => {
  const root = element('div', {}, [element('input', { name: 'n' }), element('span', { 'data-name': 'd' }), element('span', { name: 'both', 'data-name': 'other' })]);
  const component = new JSComponent(preferences, root, true);
  assert.equal(component.getElement('n').tagName, 'INPUT');
  assert.equal(component.getElement('d').tagName, 'SPAN');
  assert.equal(component.getElement('both').getAttribute('data-name'), 'other');
  assert.equal(component.getElement('missing'), null);
  assert.equal(component.findElement('input').getAttribute('name'), 'n');
  assert.equal(component.findElements('span').length, 2);
});

test('attachChildComponent appends the child component\'s element; an unknown name is refused', () => {
  const parent = new JSComponent(preferences, element('div', {}, [element('div', { 'data-name': 'slot' })]), true);
  const child = new JSComponent(preferences, null);
  parent.attachChildComponent('slot', child);
  assert.equal(child.getHTMLElement().parentNode, parent.getElement('slot'));
  assert.throws(() => parent.attachChildComponent('nowhere', child), page.IllegalArgumentError);
});

test('registerEventListener takes one target, an array, a node list or a collection, nothing for null; dispose takes every listener back', () => {
  const [a, b, c, d] = ['a', 'b', 'c', 'd'].map((tag) => element(tag));
  const component = new JSComponent(preferences, null);
  const heard = [];
  const listener = (ev) => heard.push(ev.name);
  component.registerEventListener(null, 'click', listener);
  component.registerEventListener(undefined, 'click', listener);
  component.registerEventListener(a, 'click', listener);
  component.registerEventListener([b], 'click', listener);
  component.registerEventListener(Object.assign(new page.NodeList(), [c]), 'click', listener);
  component.registerEventListener(Object.assign(new page.HTMLCollection(), [d]), 'click', listener);
  for (const target of [a, b, c, d]) target.dispatch('click', { name: target.tagName });
  assert.deepEqual(heard, ['A', 'B', 'C', 'D']);
  const changes = [];
  const source = new PropertyChangeSupport({});
  component.registerPropertyChangeListener(source, 'P', () => changes.push('changed'));
  source.firePropertyChange('P', 1, 2);
  component.dispose();
  for (const target of [a, b, c, d]) target.dispatch('click', { name: 'late' });
  source.firePropertyChange('P', 2, 3);
  assert.deepEqual(heard, ['A', 'B', 'C', 'D']);
  assert.deepEqual(changes, ['changed']);
});

test('createOptionElement: value and text, selected only when given', () => {
  const plain = JSComponent.createOptionElement('v', 't');
  assert.deepEqual([plain.tagName, plain.value, plain.textContent, plain.selected], ['OPTION', 'v', 't', undefined]);
  assert.equal(JSComponent.createOptionElement('v', '<b>t</b>', true).selected, true);
  assert.equal(JSComponent.createOptionElement('v', '<b>t</b>', false).textContent, '<b>t</b>');
});

// ---- JSDialog
test('a dialog is the skeleton: title bar with its close button, body, buttons; it is in the page, its title is text, its size a class', () => {
  const dialog = dialogOf({ size: 'small' }, templateOf(element('p', {}, ['body'])), '@{A.title}');
  const root = dialog.getHTMLElement();
  assert.equal(root.parentNode, page.document.body);
  assert.deepEqual(tokens(root).sort(), ['buttons-1', 'dialog-container', 'small']);
  assert.equal(dialog.findElement('.dialog-top .title').textContent, 'A.title');
  assert.equal(dialog.getCloseButton().textContent, '\u00d7');
  assert.equal(dialog.findElement('.dialog-body').textContent, 'body');
  assert.equal(dialog.findElements('button').length, 1);
  assert.equal(dialog.getInput('x'), null);
  const hostile = dialogOf({}, null, '<img src=x onerror=1>');
  assert.equal(hostile.findElement('.title').textContent, '<img src=x onerror=1>');
  assert.equal(hostile.findElement('img'), null);
  assert.deepEqual(tokens(hostile.getHTMLElement()).sort(), ['buttons-1', 'dialog-container']);
  closeAll();
});

test('with an applier the buttons are OK and Cancel (OK default); without it one Close button, the default; macOS marks the buttons panel', () => {
  const applied = [];
  const withApplier = dialogOf({ applier: (dialog) => applied.push(dialog) });
  assert.deepEqual(withApplier.findElements('button').map((button) => button.textContent), ['OptionPane.okButton.textAndMnemonic', 'OptionPane.cancelButton.textAndMnemonic']);
  assert.equal(withApplier.findElement('.default-capable').textContent, 'OptionPane.okButton.textAndMnemonic');
  assert.ok(tokens(withApplier.getHTMLElement()).includes('buttons-2'));
  assert.ok(!tokens(withApplier.findElement('.dialog-buttons')).includes('mac'));
  const withoutApplier = dialogOf();
  assert.deepEqual(withoutApplier.findElements('button').map((button) => button.textContent), ['InternalFrameTitlePane.closeButtonAccessibleName']);
  assert.equal(withoutApplier.findElement('.default-capable').className, 'dialog-cancel-button default-capable');
  page.navigator.platform = 'MacIntel';
  const mac = dialogOf();
  page.navigator.platform = 'Linux x86_64';
  assert.ok(tokens(mac.findElement('.dialog-buttons')).includes('mac'));
  // OK applies then closes; Cancel and the close button only close
  withApplier.findElement('.dialog-ok-button').click();
  assert.deepEqual(applied, [withApplier]);
  assert.ok(tokens(withApplier.getHTMLElement()).includes('closing'));
  const other = dialogOf({ applier: () => assert.fail('cancel applies nothing') });
  other.findElement('.dialog-cancel-button').click();
  assert.ok(tokens(other.getHTMLElement()).includes('closing'));
  const third = dialogOf({ applier: () => assert.fail('the close button applies nothing') });
  third.getCloseButton().click();
  assert.ok(tokens(third.getHTMLElement()).includes('closing'));
  const bare = dialogOf();
  bare.validate();
  assert.ok(tokens(bare.getHTMLElement()).includes('closing'));
  // a mouse press in a dialog goes no further
  let stopped = 0;
  third.getHTMLElement().dispatch('mousedown', { stopPropagation: () => stopped++ });
  assert.equal(stopped, 1);
  closeAll();
});

test('close fades 500 ms, then disposes (listeners, the disposer), leaves the page and the list; a template without a panel of buttons is refused', () => {
  const disposed = [];
  const dialog = dialogOf({ disposer: (one) => disposed.push(one) });
  const root = dialog.getHTMLElement();
  root.classList.add('visible');
  dialog.close();
  assert.deepEqual(page.timers.map(([, delay]) => delay), [500]);
  assert.equal(root.parentNode, page.document.body);
  assert.deepEqual(runTimers(), [500]);
  assert.equal(root.parentNode, null);
  assert.ok(!tokens(root).includes('visible'));
  assert.deepEqual(disposed, [dialog]);
  // closed twice (the second timer finds nothing left to take away)
  dialog.close();
  dialog.close();
  runTimers();
  assert.deepEqual(disposed, [dialog, dialog, dialog]);
  class Skeleton extends JSDialog {
    createContainer() {
      return element('div');
    }
  }
  assert.throws(() => new Skeleton(preferences, null, null, {}), page.IllegalStateError);
  JSDialog.getTopMostDialog();
});

test('displayView shows after 100 ms and focuses the first input not marked not-focusable-at-opening; the last shown is the top most, and closing gives the top back', () => {
  const body = () => templateOf(element('input', { class: 'not-focusable-at-opening' }), element('input', { name: 'first' }));
  const first = dialogOf({}, body());
  const second = dialogOf({}, body());
  assert.equal(first.isDisplayed(), false);
  assert.equal(JSDialog.getTopMostDialog(), null);
  first.displayView();
  assert.equal(first.getHTMLElement().style.display, 'block');
  assert.equal(first.isDisplayed(), false);
  page.focused.length = 0;
  assert.deepEqual(runTimers(), [100]);
  assert.equal(first.isDisplayed(), true);
  assert.deepEqual(page.focused.map((input) => input.getAttribute('name')), ['first']);
  second.displayView();
  runTimers();
  assert.equal(JSDialog.getTopMostDialog(), second);
  JSDialog.closeTopMostDialog();
  assert.ok(tokens(second.getHTMLElement()).includes('closing'));
  runTimers();
  assert.equal(JSDialog.getTopMostDialog(), first);
  // a dialog taken out of the page is not on top
  page.document.body.removeChild(first.getHTMLElement());
  assert.equal(JSDialog.getTopMostDialog(), null);
  JSDialog.closeTopMostDialog();
  // a dialog whose only input is not focusable at opening takes no focus
  const none = dialogOf({}, templateOf(element('input', { class: 'not-focusable-at-opening' })));
  page.focused.length = 0;
  none.displayView();
  runTimers();
  assert.deepEqual(page.focused, []);
  closeAll();
});

test('Enter clicks the top dialog\'s default button once: not from a text area, not while closing; a button target is cancelled', () => {
  const clicks = [];
  const dialog = dialogOf({ applier: () => clicks.push('ok') }, templateOf(element('textarea'), element('input')));
  dialog.displayView();
  runTimers();
  const press = (target) => {
    const ev = { target, prevented: 0, preventDefault() { this.prevented++; } };
    JSDialog.pressEnter(ev);
    return ev.prevented;
  };
  assert.equal(press(dialog.findElement('input')), 0);
  assert.deepEqual(clicks, ['ok']);
  assert.equal(press(dialog.findElement('textarea')), 0);
  assert.deepEqual(clicks, ['ok']);
  const closing = dialogOf({ applier: () => clicks.push('closing') });
  closing.displayView();
  runTimers();
  closing.getHTMLElement().classList.add('closing');
  assert.equal(press(dialog.findElement('input')), 0);
  assert.deepEqual(clicks, ['ok']);
  closeAll();
  // no dialog displayed: nothing happens
  assert.equal(press(sample), 0);
  // a button target is cancelled (the browser's own activation would click it a second time), and the default button answers once
  const withButton = dialogOf({ applier: () => clicks.push('button') });
  withButton.displayView();
  runTimers();
  assert.equal(press(withButton.findElement('.dialog-cancel-button')), 1);
  assert.equal(clicks.filter((one) => one === 'button').length, 1);
  // a dialog with nothing default-capable: nothing to click
  class Plain extends JSDialog {
    appendButtons() {}
  }
  const plain = new Plain(preferences, null, null, {});
  plain.displayView();
  runTimers();
  assert.equal(press(sample), 0);
  closeAll();
});

test('setMessage shows a label as Swing does, never as markup; a dialog without a body shows nothing', () => {
  const dialog = dialogOf();
  dialog.setMessage('<html>one<br><b>two</b> <img src=x onerror=1>');
  const body = dialog.findElement('.dialog-body');
  assert.equal(body.textContent, 'onetwo ');
  // an image of the page's own origin stays, with its source alone
  assert.deepEqual([...dialog.findElement('img').attributeValues.keys()], ['src']);
  dialog.setMessage('<b>plain</b>');
  assert.ok(body.textContent.endsWith('<b>plain</b>'));
  class Bodyless extends JSDialog {
    createContainer() {
      return element('div', {}, [element('div', { class: 'dialog-buttons' })]);
    }
  }
  new Bodyless(preferences, null, null, {}).setMessage('text');
  // a dialog without a title element takes no title
  const bodyless = new Bodyless(preferences, 'title', null, {});
  assert.equal(bodyless.findElement('.title'), null);
  closeAll();
});

test('setTitle(null) empties the title, as the base did (a wizard\'s title can be null)', () => {
  const dialog = dialogOf({}, null, 'Title');
  assert.equal(dialog.findElement('.title').textContent, 'Title');
  dialog.setTitle(null);
  assert.equal(dialog.findElement('.title').textContent, '');
  closeAll();
});
