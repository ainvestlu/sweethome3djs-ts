// The DOM the page's template components read, over the 'template' stub of browser-stubs.mjs: classList, querySelector(All), parentElement, listeners (dispatch, click), focus, style,
// contains and insertBefore. The one copy: JSDialog.test.mjs and BackendBanner.test.mjs use it. `installTemplateDom(page)` adds them to
// the page's elements once and returns `{ tokens }`, the class names of an element.

export function installTemplateDom(page) {
  // ---- the stub's missing parts
  const sample = page.document.createElement('div');
  const ElementPrototype = Object.getPrototypeOf(sample);
  const tokens = (element) => element.className.split(' ').filter((token) => token !== '');
  Object.defineProperties(ElementPrototype, {
    classList: { get() {
      const element = this;
      return {
        add: (...names) => { for (const name of names) if (!tokens(element).includes(name)) element.className = [...tokens(element), name].join(' '); },
        remove: (name) => { element.className = tokens(element).filter((token) => token !== name).join(' '); },
        contains: (name) => tokens(element).includes(name),
        toggle: (name, force) => { const on = force === undefined ? !tokens(element).includes(name) : force; element.className = [...tokens(element).filter((token) => token !== name), ...(on ? [name] : [])].join(' '); return on; },
      };
    } },
    parentElement: { get() { return this.parentNode !== null && this.parentNode.nodeType === 1 ? this.parentNode : null; } },
    style: { get() { return this.styleValues ?? (this.styleValues = {}); } },
  });
  /** Whether `element` matches one compound selector: a tag, classes, #id, [attribute='value'] and :not(.class). */
  function matches(element, compound) {
    let rest = compound;
    const tag = /^[a-z][a-z0-9]*/.exec(rest);
    if (tag !== null) {
      if (element.tagName.toLowerCase() !== tag[0]) return false;
      rest = rest.slice(tag[0].length);
    }
    for (const part of rest.match(/\.[\w-]+|#[\w-]+|\[[\w-]+(?:='[^']*')?\]|:not\(\.[\w-]+\)/g) ?? []) {
      if (part[0] === '.') { if (!tokens(element).includes(part.slice(1))) return false; }
      else if (part[0] === '#') { if (element.getAttribute('id') !== part.slice(1)) return false; }
      else if (part[0] === '[') {
        const [, name, value] = /^\[([\w-]+)(?:='([^']*)')?\]$/.exec(part);
        if (value === undefined ? !element.hasAttribute(name) : element.getAttribute(name) !== value) return false;
      } else if (tokens(element).includes(part.slice(6, -1))) return false;
    }
    return true;
  }
  function select(root, selector) {
    // descendant steps, and `a > b` (b a child of a)
    const steps = [];
    let direct = false;
    for (const word of selector.split(' ')) {
      if (word === '>') direct = true;
      else { steps.push({ compound: word, direct }); direct = false; }
    }
    const found = [];
    const walk = (node, depth, child) => {
      for (const one of node.childNodes) {
        if (one.nodeType !== 1) continue;
        let next = depth;
        let nextChild = false;
        if ((child || !steps[depth].direct) && matches(one, steps[depth].compound)) {
          if (depth === steps.length - 1) found.push(one); else { next = depth + 1; nextChild = true; }
        }
        walk(one, next, nextChild);
      }
    };
    walk(root, 0, true);
    return found;
  }
  Object.assign(ElementPrototype, {
    querySelector(selector) {
      // `:scope > <compound>`: a child of this element
      if (selector.startsWith(':scope > ')) return this.childNodes.find((child) => child.nodeType === 1 && matches(child, selector.slice(9))) ?? null;
      return select(this, selector)[0] ?? null;
    },
    querySelectorAll(selector) { return Object.assign(new page.NodeList(), select(this, selector)); },
    addEventListener(type, listener) { (this.listenersOf ??= new Map()).set(type, [...(this.listenersOf.get(type) ?? []), listener]); },
    removeEventListener(type, listener) { this.listenersOf?.set(type, (this.listenersOf.get(type) ?? []).filter((one) => one !== listener)); },
    dispatch(type, event = {}) { for (const listener of this.listenersOf?.get(type) ?? []) listener.call(this, event); },
    click() { this.dispatch('click'); },
    insertBefore(child, reference) {
      child.parentNode?.removeChild(child);
      const index = this.childNodes.indexOf(reference);
      child.parentNode = this;
      this.childNodes.splice(index < 0 ? this.childNodes.length : index, 0, child);
      return child;
    },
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
  page.HTMLSelectElement = kindOf('SELECT');
  page.document.body = page.document.createElement('body');
  return { tokens };
}
