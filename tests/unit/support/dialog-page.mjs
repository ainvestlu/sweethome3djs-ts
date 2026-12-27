// The dialogs and wizard panels of the view factory (page-code wave, plan 7, step 5) made in the unit tests' page: the templates of page/index.html, read as they are, on the page of
// home-pane-page.mjs, whose elements get here what a form reads of the DOM (`value`, `checked` with the groups of radio buttons, `select`, `parentElement`, `innerHTML` for the base).
// `dialogPage()` gives the page and `formLines(element)` an element as lines with the state of its controls.
import fs from 'node:fs';
import { homePanePage, tree } from './home-pane-page.mjs';

const INDEX = new URL('../../../page/index.html', import.meta.url);
const VOID = new Set(['input', 'img', 'br', 'hr']);
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: '\u00a0' };
const text = (raw) => raw.replace(/&(\w+);/g, (whole, name) => ENTITIES[name] ?? whole);

/** Puts what `html` says under `parent`: tags, attributes and texts, the only things the page's templates and the texts hold. */
export function readHtml(page, parent, html) {
  const open = [parent];
  for (const [, comment, end, tag, attributes, words] of html.matchAll(/(<!--[\s\S]*?-->)|<(\/?)([\w-]+)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'>]+))?)*)\s*\/?>|([^<]+)/g)) {
    if (comment !== undefined) continue;
    if (words !== undefined) { open.at(-1).appendChild(page.document.createTextNode(text(words))); continue; }
    if (end === '/') { while (open.length > 1 && open.pop().tagName !== tag.toUpperCase()); continue; }
    const element = page.document.createElement(tag);
    for (const [, name, double, single, bare] of attributes.matchAll(/([^\s=>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) element.setAttribute(name, text(double ?? single ?? bare ?? ''));
    open.at(-1).appendChild(element);
    if (!VOID.has(tag.toLowerCase())) open.push(element);
  }
}

/** What a form reads of its elements. */
function installForms(page) {
  const prototype = Object.getPrototypeOf(page.document.createElement('div'));
  const own = (name) => `own ${name}`;
  const reflected = (name) => ({ configurable: true, get() { return this.getAttribute(name) ?? ''; }, set(value) { this.setAttribute(name, value); } });
  const flag = (name) => ({ configurable: true, get() { return this[own(name)] ?? this.hasAttribute(name); }, set(value) { this[own(name)] = Boolean(value); } });
  const options = (select) => select.querySelectorAll('option');
  Object.defineProperties(prototype, {
    name: reflected('name'),
    disabled: flag('disabled'),
    hidden: flag('hidden'),
    checked: { configurable: true, get() { return this[own('checked')] ?? this.hasAttribute('checked'); }, set(value) {
      if (value && this.getAttribute('type') === 'radio') {
        let root = this;
        while (root.parentNode !== null) root = root.parentNode;
        for (const other of root.querySelectorAll('input')) if (other !== this && other.name === this.name && other.getAttribute('type') === 'radio') other[own('checked')] = false;
      }
      this[own('checked')] = Boolean(value);
    } },
    selectedIndex: { configurable: true, get() { return this[own('index')] ?? (options(this).length > 0 ? 0 : -1); }, set(index) { this[own('index')] = index; } },
    selected: { configurable: true, get() { const select = this.parentNode; return select !== null && select.tagName === 'SELECT' && options(select)[select.selectedIndex] === this; }, set(value) {
      if (value) this.parentNode === null ? this[own('selected')] = true : this.parentNode.selectedIndex = options(this.parentNode).indexOf(this);
    } },
    childElementCount: { configurable: true, get() { return this.childNodes.filter((one) => one.nodeType === 1).length; } },
    options: { configurable: true, get() { return options(this); } },
    value: { configurable: true, get() {
      if (this.tagName === 'SELECT') return options(this)[this.selectedIndex]?.value ?? '';
      if (this.tagName === 'OPTION') return this[own('value')] ?? this.getAttribute('value') ?? this.textContent;
      return this[own('value')] ?? this.getAttribute('value') ?? '';
    }, set(value) {
      if (this.tagName === 'SELECT') this[own('index')] = Array.from(options(this), (option) => option.value).indexOf(String(value));
      else this[own('value')] = value === null ? '' : String(value);
    } },
  });
  const sibling = (step) => ({ configurable: true, get() { const all = this.parentNode === null ? [] : this.parentNode.childNodes.filter((one) => one.nodeType === 1); return all[all.indexOf(this) + step] ?? null; } });
  Object.defineProperties(prototype, { previousElementSibling: sibling(-1), nextElementSibling: sibling(1) });
  // `data-` attributes by their name in one word, and the canvas of a template drawn as any canvas of the page once it is in the document
  Object.defineProperty(prototype, 'dataset', { configurable: true, get() {
    return new Proxy(this, { get: (element, name) => element.getAttribute(`data-${name}`) ?? undefined, set: (element, name, value) => { element.setAttribute(`data-${name}`, value); return true; } });
  } });
  const { shallowCopy } = prototype;
  prototype.shallowCopy = function copied(document) {
    if (this.tagName !== 'CANVAS' || document !== page.document) return shallowCopy.call(this, document);
    const canvas = page.document.createElement('canvas');
    for (const [name, value] of this.attributeValues) canvas.setAttribute(name, value);
    canvas.width = Number(this.getAttribute('width') ?? 300);
    canvas.height = Number(this.getAttribute('height') ?? 150);
    return canvas;
  };
  // an option chosen before it is in its list is the one chosen once there
  const { appendChild } = prototype;
  prototype.appendChild = function append(child) {
    const added = appendChild.call(this, child);
    if (this.tagName === 'SELECT' && child[own('selected')]) this.selectedIndex = options(this).indexOf(child);
    return added;
  };
  prototype.insertAdjacentElement = function beside(where, element) { return where === 'afterend' ? this.parentNode.insertBefore(element, this.parentNode.childNodes[this.parentNode.childNodes.indexOf(this) + 1]) : this.parentNode.insertBefore(element, this); };
  prototype.replaceChild = function replaceChild(child, old) { this.insertBefore(child, old); return this.removeChild(old); };
  prototype.item = function item(index) { return options(this)[index] ?? null; };
  prototype.select = function select() { page.say(`text of ${this.name} selected`); };
  page.HTMLInputElement = class { static [Symbol.hasInstance](value) { return value !== null && typeof value === 'object' && value.tagName === 'INPUT'; } };
  page.HTMLOptionElement = class { static [Symbol.hasInstance](value) { return value !== null && typeof value === 'object' && value.tagName === 'OPTION'; } };
}

/** The page, its templates in the document; `base` also gives it what the base's factory alone reads of the DOM. */
export function dialogPage({ base = false } = {}) {
  const page = homePanePage();
  installForms(page);
  if (base) {
    page.document.createEvent = () => Object.assign(new page.Event(''), { initEvent(type) { this.type = type; } });
    const prototype = Object.getPrototypeOf(page.document.createElement('div'));
    Object.defineProperty(prototype, 'innerHTML', { configurable: true, get() { return this.textContent; }, set(html) {
      for (const child of [...this.childNodes]) this.removeChild(child);
      readHtml(page, this, html);
    } });
  }
  for (const [, id, html] of fs.readFileSync(INDEX, 'utf8').matchAll(/<template id="([^"]+)">([\s\S]*?)<\/template>/g)) {
    const template = page.document.createElement('template');
    template.setAttribute('id', id);
    readHtml(page, template.content, html);
    page.document.body.appendChild(template);
  }
  page.models = [];
  page.ModelManager.getInstance().loadModel = (content, synchronous, observer) => { page.say(`model ${content.getURL()} asked`); page.models.push({ content, observer: observer ?? synchronous }); };
  page.alert = (message) => page.say(`alert ${message}`);
  page.open = (url, target) => page.say(`open ${url} ${target}`);
  page.console = { ...page.console, warn: (...words) => page.say(`warn ${words.join(' ')}`), error: (...words) => page.say(`error ${words.join(' ')}`) };
  return page;
}

const page0 = (select, count) => select.ownerDocument.createTextNode(`${count} options`);

/** An element as `tree` says it, each control with its state. */
export function formLines(element) {
  const controls = [];
  const walk = (one) => {
    if (one.nodeType !== 1) return;
    if (/^(INPUT|SELECT|BUTTON|TEXTAREA)$/.test(one.tagName)) controls.push(one);
    one.childNodes.forEach(walk);
  };
  walk(element);
  const place = (one) => { const names = []; for (let up = one; up !== null && up !== element && names.length < 4; up = up.parentNode) names.unshift(up.getAttribute('name') ?? up.getAttribute('data-name') ?? up.className.split(' ')[0] ?? ''); return names.filter((name) => name !== '').join('/'); };
  // a list of more than 30 options is told by its number
  const long = controls.filter((one) => one.tagName === 'SELECT' && one.options.length > 30).map((one) => { const kept = [...one.childNodes]; one.childNodes.splice(0, kept.length, page0(one, kept.length)); return () => one.childNodes.splice(0, 1, ...kept); });
  const shown = tree(element);
  for (const back of long) back();
  return [...shown.filter((line) => line.trim() !== '""' && !/^\s*"\s*"$/.test(line)), ...controls.map((one, index) => `control ${index} ${one.tagName.toLowerCase()} ${place(one)}: ${one.getAttribute('type') === 'checkbox' || one.getAttribute('type') === 'radio' ? `${one.value} ${one.checked ? 'on' : 'off'}`
    : JSON.stringify(one.tagName === 'BUTTON' ? one.textContent : one.value)}${one.disabled ? ' disabled' : ''}`)];
}
