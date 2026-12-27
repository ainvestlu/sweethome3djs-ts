// The home pane (sh3djs/src/ui/HomePane.ts; page-code wave, plan 7, step 4) made in the unit tests' page: the elements of page/index.html it reads, the real controllers of a home and four views that
// write their calls in `page.lines`. The texts are the English ones of sh3djs/resources/localization.json, so the accelerators and the icons are the editor's. `homePanePage()` gives the page,
// `homePaneOf(page, options)` a home, its controllers and the pane; `tree(element)` an element as lines.
import fs from 'node:fs';
import { planPage } from './plan-page.mjs';
import { recordingViewFactory, contentManager } from './controller-doubles.mjs';
import { javaDefaultPreferences } from './test-preferences.mjs';

const TEXTS = JSON.parse(fs.readFileSync(new URL('../../../sh3djs/resources/localization.json', import.meta.url), 'utf8'));

const short = (value) => (typeof value === 'number' ? String(Math.round(value * 1e4) / 1e4 + 0) : String(value));

/** The style of an element with the custom properties the pane gives its container. */
class Style {
  setProperty(name, value) { this[name] = value; }
  removeProperty(name) { delete this[name]; }
  getPropertyValue(name) { return this[name] ?? ''; }
}

export function homePanePage() {
  const page = planPage();
  const prototype = Object.getPrototypeOf(page.document.createElement('div'));
  const { removeAttribute } = prototype;
  prototype.removeAttribute = function remove(name) { if (name === 'style') this.styleValues = new Style(); removeAttribute.call(this, name); };
  const measured = (name) => ({ get() { return this.measures?.[name] ?? 0; } });
  Object.defineProperties(prototype, {
    offsetLeft: measured('offsetLeft'), offsetTop: measured('offsetTop'), offsetWidth: measured('offsetWidth'), offsetHeight: measured('offsetHeight'),
    offsetParent: { get() { return this.measures?.offsetParent ?? this.parentNode; } },
  });
  const { getComputedStyle } = page;
  Object.assign(page, {
    lines: [],
    say: (line) => { page.lines.push(line); },
    coarse: false,
    matchMedia: (query) => ({ matches: query === '(hover: none), (pointer: coarse)' && page.coarse }),
    getComputedStyle: (element, pseudo) => ({ ...getComputedStyle(element, pseudo), left: element.style.left || '0px', top: element.style.top || '0px', paddingLeft: '4px', paddingRight: '6px',
      columnGap: page.columnGap, width: `${element.clientWidth}px`, height: `${element.clientHeight}px` }),
    columnGap: '2px',
  });
  page.document.documentElement = page.document.createElement('html');
  const listeners = new Map();
  page.document.addEventListener = (type, listener) => { listeners.set(type, [...(listeners.get(type) ?? []), listener]); };
  page.document.removeEventListener = (type, listener) => { listeners.set(type, (listeners.get(type) ?? []).filter((one) => one !== listener)); };
  page.documentListeners = (type) => listeners.get(type) ?? [];
  return page;
}

const STYLED = ['display', 'left', 'top', 'width', 'height', 'visibility', 'maxHeight', 'backgroundImage', 'backgroundPosition', 'backgroundRepeat', 'opacity', 'zIndex', 'position'];

/** An element and what is under it, one line each: its tag, its attributes, what it was given of style and state, its text. */
export function tree(element, depth = 0) {
  if (element.nodeType !== 1) return [`${' '.repeat(depth)}"${element.textContent}"`];
  const attributes = [...element.attributeValues].filter(([, value]) => value !== '').sort(([a], [b]) => (a < b ? -1 : 1)).map(([name, value]) => `${name}=${JSON.stringify(value)}`);
  const style = STYLED.filter((name) => (element.style[name] ?? '') !== '').map((name) => `${name}: ${element.style[name]}`);
  const state = ['value', 'src'].filter((name) => (element[name] ?? '') !== '' && !element.hasAttribute(name)).map((name) => `${name}=${element[name]}`);
  if (element.disabled) state.push('disabled');
  if (element.selected) state.push('selected');
  const lines = [[' '.repeat(depth) + element.tagName.toLowerCase(), ...attributes, ...(style.length === 0 ? [] : [`{${style.join('; ')}}`]), ...state].join(' ')];
  for (const child of element.childNodes) lines.push(...tree(child, depth + 1));
  return lines;
}

/** English preferences whose texts are the editor's; a key without a text throws, as in the page. */
export function editorPreferences(page) {
  const preferences = javaDefaultPreferences(page);
  preferences.getLocalizedString = (owner, key, ...parameters) => {
    const family = typeof owner === 'string' ? owner : (owner.__class ?? owner.name).split('.').pop();
    const text = TEXTS[`${family}.${key}`];
    if (text === undefined) throw new page.IllegalArgumentError(`Unknown key ${family}.${key}`);
    const values = parameters.flat().filter((value) => value !== undefined && value !== null);
    return values.length === 0 ? text : page.CoreTools.format(text, ...values);
  };
  return preferences;
}

/** Where the elements are, in a window of 1000 by 700: the column at the left (300 px), the plan above the 3D view. */
export const LAYOUT = {
  'home-pane-toolbar': { offsetTop: 0, offsetHeight: 30 },
  'catalog-furniture-pane': { left: 0, top: 30, width: 300, height: 670 },
  'plan-3D-view-pane': { left: 304, top: 30, width: 696, height: 670 },
  'furniture-plan-splitter': { left: 300, top: 30, width: 4, height: 670 },
  'plan-3D-view-splitter': { left: 304, top: 380, width: 696, height: 4 },
  'catalog-furniture-splitter': { left: 0, top: 380, width: 300, height: 4 },
  'home-plan': { left: 304, top: 30, width: 696, height: 350 },
  'home-3D-view': { left: 304, top: 384, width: 696, height: 316 },
  'furniture-catalog': { left: 0, top: 30, width: 300, height: 350 },
  'furniture-view': { left: 0, top: 384, width: 300, height: 316 },
};

/** The elements of page/index.html, the ones of `without` left out. */
function markup(page, { toolBar = 'toolbar new-home open save save-as computer-files', without = [], layout = {} }) {
  const { body } = page.document;
  const make = (parent, tag, id, className) => {
    if (without.includes(id)) return null;
    const element = page.document.createElement(tag);
    element.setAttribute('id', id);
    if (className !== undefined) element.className = className;
    element.styleValues = new Style();
    const place = { ...LAYOUT[id], ...layout[id] };
    page.measure(element, { clientWidth: place.width ?? 0, clientHeight: place.height ?? 0, offsetWidth: place.width ?? 0, offsetHeight: place.height ?? 0, offsetLeft: place.left ?? 0, offsetTop: place.top ?? 0,
      rect: { left: 0, top: 0, width: 0, height: 0, ...place }, ...place });
    parent.appendChild(element);
    return element;
  };
  const pane = make(body, 'div', 'home-pane');
  page.measure(pane, { clientWidth: 1000, clientHeight: 700, offsetParent: body });
  make(pane, 'div', 'home-pane-menubar');
  make(pane, 'div', 'application-menu-toolbar', 'toolbar');
  const bar = make(pane, 'div', 'home-pane-toolbar', toolBar);
  bar.appendChild(page.document.createElement('i'));
  const column = make(pane, 'div', 'catalog-furniture-pane');
  const catalog = make(column, 'div', 'furniture-catalog');
  make(column, 'div', 'catalog-furniture-splitter', 'pane-splitter');
  make(column, 'div', 'furniture-view');
  make(pane, 'div', 'furniture-plan-splitter', 'pane-splitter');
  const right = make(pane, 'div', 'plan-3D-view-pane');
  make(make(right, 'div', 'home-plan'), 'select', 'level-selector');
  make(right, 'div', 'plan-3D-view-splitter', 'pane-splitter');
  make(right, 'canvas', 'home-3D-view');
  for (const [index, className] of ['furniture', 'furniture selected'].entries()) {
    const piece = page.document.createElement('div');
    piece.className = className;
    const icon = page.document.createElement('img');
    icon.className = 'furniture-icon';
    icon.src = `icon${index}.png`;
    page.measure(icon, { clientWidth: 48, clientHeight: 40 });
    piece.appendChild(icon);
    catalog.appendChild(piece);
  }
  for (const [id, parts] of [['about-dialog-template', [['img', 'about-icon'], ['div', 'about-message']]], ['confirm-delete-cameras-dialog-template', [['div', 'message']]],
    ['delete-cameras-dialog-template', [['div', 'cameras']]]]) {
    const template = page.document.createElement('template');
    template.setAttribute('id', id);
    for (const [tag, name] of parts) { const part = page.document.createElement(tag); part.setAttribute('data-name', name); template.content.appendChild(part); }
    body.appendChild(template);
  }
  return pane;
}

/** The views of the four panes: their element, and what the pane asks them, said. */
function paneViews(page) {
  const at = (id) => page.document.getElementById(id);
  const view = (name, id, more, prototype = Object.prototype) => Object.assign(Object.create(prototype), { getHTMLElement: () => at(id), dispose: () => page.say(`${name} disposed`), ...more });
  const revalidate = (name) => () => page.say(`${name} revalidated`);
  const quiet = (target) => new Proxy(target, { get: (object, name) => (name in object || typeof name !== 'string' ? object[name] : () => undefined) });
  return {
    catalog: quiet(view('catalogue', 'furniture-catalog', {})),
    furniture: quiet(view('furniture', 'furniture-view', {})),
    plan: quiet(view('plan', 'home-plan', { revalidate: revalidate('plan'), scrollPane: at('home-plan'), setCursor: (cursor) => page.say(`plan cursor ${cursor}`),
      convertXPixelToModel: (x) => x * 2 - 50, convertYPixelToModel: (y) => y * 2 - 60, isFormattedTextEditor: () => false, getHorizontalRuler: () => null, getVerticalRuler: () => null,
      canImportDraggedItems: () => true, getPieceOfFurnitureSizeInPlan: () => null, isFurnitureSizeInPlanSupported: () => false, getPrintPreferredScale: () => 1, getScale: () => page.planScale ?? 0.5 })),
    view3D: view('3D view', 'home-3D-view', { revalidate: revalidate('3D view'), getClosestSelectableItemAt: (x, y) => { page.say(`pick ${short(x)} ${short(y)}`); return page.picked ?? null; },
      getVirtualWorldPointAt: (x, y, elevation) => { page.say(`point at ${short(x)} ${short(y)} ${short(elevation)}`); return page.floor(x, y, elevation); } }, page.HomeComponent3D.prototype),
  };
}

/** A home in the pane. `present` names the views that exist; `make(page, home, preferences, controller)` makes the pane. */
export function homePaneOf(page, { home = new page.Home(), preferences = editorPreferences(page), computer = true, prepare = () => {}, ...rest } = {}) {
  const container = markup(page, rest);
  const views = paneViews(page);
  let pane = null;
  const factory = recordingViewFactory({
    createFurnitureCatalogView: () => views.catalog, createFurnitureView: () => views.furniture, createPlanView: () => views.plan, createView3D: () => views.view3D,
    createHomeView: (givenHome, givenPreferences, controller) => { pane = new page.HomePane('home-pane', givenHome, givenPreferences, controller); return pane; },
  });
  const controller = new page.HomeController(home, preferences, factory, contentManager());
  controller.getVersion = () => '7.5';
  if (computer) Object.assign(controller, { openFromComputer: () => page.say('openFromComputer()'), saveToComputer: () => page.say('saveToComputer()') });
  prepare({ page, home, preferences, controller, views, container });
  controller.getView();
  return { page, home, preferences, controller, views, container, pane };
}

const nameOf = (page, value) => {
  if (value === null || value === undefined || typeof value !== 'object') return typeof value === 'number' ? short(value) : String(value);
  if (Array.isArray(value) || typeof value.length === 'number') return `[${Array.from(value, (one) => nameOf(page, one)).join(', ')}]`;
  if (value.getHTMLElement !== undefined) return `<${value.getHTMLElement().id}>`;
  if (value.getName !== undefined) return `${value.constructor.name} ${value.getName()}`;
  if (value.name !== undefined) return value.name;
  return `<${value.constructor.name}>`;
};

/** Says each call of the methods `names` of `target`; `through` runs them too. */
export function spy(page, target, names, through = false) {
  for (const name of names) {
    const method = target[name];
    target[name] = (...args) => { page.say(`${name}(${args.map((one) => nameOf(page, one)).join(', ')})`); return through ? method.apply(target, args) : undefined; };
  }
}
