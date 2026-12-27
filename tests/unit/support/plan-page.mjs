// The plan view (sh3djs/src/ui/PlanComponent.ts; page-code wave, plan 7, step 2) made in the unit tests' page: a home on a container of the 'template' stub, its canvas the recording one
// of the 'canvas' stub. `planPage()` gives the page (timers, frames and intervals are run by the test: `page.runTimers()`, `page.runFrames()`), `planOf(page, options)` a home, its
// controller and the view, and `drawing(plan)` the calls of one drawing as lines: what PlanComponentBase.test.mjs compares with the calls of the base's class
// (tests/unit/fixtures/page/plan-component/base-output.txt.gz).
import vm from 'node:vm';
import { loadCore, pageArray } from './core.mjs';
import { recordingView, recordingViewFactory, contentManager } from './controller-doubles.mjs';
import { installUiDom } from './ui-dom.mjs';
import { javaDefaultPreferences } from './test-preferences.mjs';

export function planPage({ stubs = [] } = {}) {
  const page = loadCore({ stubs: ['document', 'getComputedStyle', 'canvas', 'blob', 'template', 'navigator', 'localStorage', ...stubs] });
  installUiDom(page);
  const timers = new Map();
  let next = 1;
  Object.assign(page, {
    intervals: new Map(),
    frames: [],
    setTimeout: (callback, delay = 0, ...args) => { timers.set(next, { callback: () => callback(...args), delay }); return next++; },
    clearTimeout: (handle) => { timers.delete(handle); },
    setInterval: (callback) => { page.intervals.set(next, callback); return next++; },
    clearInterval: (handle) => { page.intervals.delete(handle); },
    requestAnimationFrame: (callback) => page.frames.push(callback),
    /** Runs the timers whose delay is at most `longest` ms, those they set included. */
    runTimers: (longest = 0) => {
      for (let due = [...timers].filter(([, timer]) => timer.delay <= longest); due.length > 0; due = [...timers].filter(([, timer]) => timer.delay <= longest)) {
        for (const [handle, timer] of due) if (timers.delete(handle)) timer.callback();
      }
    },
    runFrames: () => { for (const callback of page.frames.splice(0)) callback(); },
    timers,
    pageArray: (values) => pageArray(page, values),
    testPatterns: new page.DefaultUserPreferences(false, 'en').getPatternsCatalog(),
  });
  page.Uint8ClampedArray ??= Uint8ClampedArray;
  page.now = 1_000_000;
  vm.runInContext('Date', page).now = () => page.now;
  page.WheelEvent = class WheelEvent extends page.Event {};
  page.TouchEvent = class TouchEvent extends page.Event {};
  page.PointerEvent = class PointerEvent extends page.MouseEvent {};
  page.dispatchEvent = (event) => { for (const listener of page.windowListeners(event.type)) listener(event); };
  // a canvas is an element of the tree that draws with the recording canvas of the 'canvas' stub
  const createElement = page.document.createElement;
  page.document.createElement = (name) => {
    if (name !== 'canvas') return createElement(name);
    const drawn = createElement('canvas');
    const element = createElement('plan-canvas');
    Object.defineProperties(element, {
      tagName: { value: 'CANVAS' },
      width: { get: () => drawn.width, set: (width) => { drawn.width = Math.trunc(width); } },
      height: { get: () => drawn.height, set: (height) => { drawn.height = Math.trunc(height); } },
      pixels: { get: () => drawn.pixels },
      getContext: { value: (kind) => {
        if (kind !== '2d') return page.webGL ? {} : null;
        const context = drawn.getContext(kind);
        // a pattern's picture has the pixels the scene gives it, the first of them repeated
        if (page.patternPixels !== null) context.getImageData = (x, y, width, height) => ({ width, height, data: page.Uint8ClampedArray.from({ length: width * height * 4 }, (_, index) => page.patternPixels[index % page.patternPixels.length]) });
        // the pixels of a new image are transparent black; writing them back is recorded with their size
        context.createImageData ??= (width, height) => ({ width, height, data: new page.Uint8ClampedArray(width * height * 4) });
        context.putImageData ??= (image, x, y) => { context.calls.push(['putImageData', [image.width, image.height, ...image.data], x, y]); };
        return context;
      } },
      toDataURL: { value: (...args) => drawn.toDataURL(...args) },
    });
    return element;
  };
  // the style of an element: its own, the colour and the font of its nearest ancestor that has one; a transparent background and no position without one
  page.getComputedStyle = (element, pseudo) => {
    if (pseudo === '::selection') return { backgroundColor: page.selectionColor ?? 'rgb(0, 66, 224)' };
    const inherited = (name, fallback) => {
      for (let up = element; up !== null && up !== undefined; up = up.parentNode) if ((up.style?.[name] ?? '') !== '') return up.style[name];
      return fallback;
    };
    const color = (value) => { const hex = /^#(..)(..)(..)$/.exec(value); return hex === null ? value : `rgb(${hex.slice(1).map((part) => parseInt(part, 16)).join(', ')})`; };
    const font = inherited('font', '12px Arial');
    const [, style = 'normal', weight = '400', size, family] = /^(?:(normal|italic) )?(?:(\d+|bold) )?(\S+) (.*)$/.exec(font);
    return { color: color(inherited('color', '#000000')), backgroundColor: color(element.style.backgroundColor ?? 'rgba(0, 0, 0, 0)'), font, fontStyle: style, fontWeight: weight, fontSize: size,
      fontFamily: family, position: element.style.position ?? 'static', display: element.style.display ?? 'block' };
  };
  page.HTMLCanvasElement = class { static [Symbol.hasInstance](value) { return value !== null && typeof value === 'object' && value.tagName === 'CANVAS'; } };
  page.document.getElementById = (id) => page.document.body.querySelector(`#${id}`);
  // an element that has not scrolled is at 0, as in the browser
  Object.assign(Object.getPrototypeOf(createElement('div')), { scrollLeft: 0, scrollTop: 0 });
  // every texture is read at once: a picture of 16 by 8 pixels that says its address; the addresses `page.unreadable` matches can't be read, those `page.unread` matches are never answered
  const picture = (src) => Object.assign(page.document.createElement('img'), { src, width: 16, height: 8, naturalWidth: 16, naturalHeight: 8 });
  page.TextureManager.getInstance().loadTexture = (content, synchronous, observer) => {
    const url = content.getURL();
    if (page.unread !== null && page.unread.test(url)) return;
    if (page.unreadable !== null && page.unreadable.test(url)) (observer ?? synchronous).textureError(new Error(url));
    else (observer ?? synchronous).textureUpdated(picture(url));
  };
  // the images of two pixels shown for a picture being read or unreadable have a size, as in the browser
  for (const image of [page.TextureManager.getInstance().getWaitImage(), page.TextureManager.getInstance().getErrorImage()]) Object.assign(image, { width: 2, height: 2, naturalWidth: 2, naturalHeight: 2 });
  page.resetReading = () => Object.assign(page, { unread: null, unreadable: null, patternPixels: null });
  page.resetReading();
  return page;
}

/** A home in English preferences shown by the plan in an element of `width` by `height` pixels: a DIV the plan scrolls in, or a CANVAS. */
export function planOf(page, { home = new page.Home(), width = 600, height = 400, element = 'div', controlled = true, scale = 0.5 } = {}) {
  const preferences = javaDefaultPreferences(page);
  const container = page.document.createElement(element);
  container.setAttribute('id', 'home-plan');
  Object.assign(container.style, { color: '#101112', backgroundColor: '#fafbfc', font: '12px Arial', overflow: 'auto' });
  const rect = { left: 20, top: 30, width, height };
  page.measure(container, { clientWidth: width, clientHeight: height, rect });
  page.document.body.appendChild(container);
  let view = null;
  const factory = recordingViewFactory({ createPlanView: (givenHome, givenPreferences, controller) => {
    view = new page.PlanComponent('home-plan', givenHome, givenPreferences, controlled ? controller : null);
    return view;
  } });
  const controller = new page.PlanController(home, preferences, factory, contentManager(), new page.UndoableEditSupport());
  controller.getView();
  for (const part of [view.canvas, view.scrollPane]) if (part !== null && part !== undefined) page.measure(part, { clientWidth: width, clientHeight: height, rect });
  page.runTimers();
  page.runFrames();
  view.setScale(scale);
  page.runFrames();
  return { page, home, preferences, controller, view, container, context: view.canvas.getContext('2d') };
}

const show = (value) => {
  if (typeof value === 'number') return String(Math.round(value * 1e6) / 1e6 + 0);
  if (typeof value === 'string') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(show).join(',')}]`;
  if (value === null || typeof value !== 'object') return String(value);
  if (value.pattern === true) return '<pattern>';
  if (value.tagName === 'CANVAS') return `<canvas ${value.width}x${value.height}>`;
  if (value.tagName === 'IMG') return `<img ${value.src}>`;
  return `<${Object.keys(value).sort().join(',')}>`;
};

/** Calls as lines. The pictures drawn from a canvas are numbered in their order here: the stub's own numbers count every picture made since the page's start. */
export function callLines(calls) {
  const made = [];
  const number = (line) => line.replace(/data:image\/png;base64,\d+/g, (url) => { if (!made.includes(url)) made.push(url); return `picture ${made.indexOf(url) + 1}`; });
  return calls.map((call) => number(call.map((part, index) => (index === 0 ? part : show(part))).join(' ')));
}

/** Draws the plan again and returns the calls its context received. */
export function drawing({ page, view, context }) {
  page.runTimers();
  page.runFrames();
  const from = context.calls.length;
  view.repaint();
  page.runFrames();
  return callLines(context.calls.slice(from));
}

/** What the base's class reads of the browser and the plan does not any more: `innerHTML` for the few tags the base writes, `document.createEvent` and `children.item`. */
export function installBaseDom(page) {
  const ElementPrototype = Object.getPrototypeOf(page.document.createElement('div'));
  Object.defineProperties(ElementPrototype, {
    innerHTML: { set(html) {
      this.childNodes.splice(0);
      let parent = this;
      for (const [, end, tag, attributes, closed, text] of html.matchAll(/<(\/?)(\w+)([^>]*?)(\/?)>|([^<]+)/g)) {
        if (text !== undefined) parent.appendChild(page.document.createTextNode(text.replace('&#x21EA;', '\u21EA')));
        else if (end === '/') parent = parent.parentNode;
        else {
          const element = page.document.createElement(tag);
          for (const [, name, , value] of attributes.matchAll(/([\w-]+)=(["'])(.*?)\2/g)) {
            if (name === 'class') element.className = value; else if (name === 'src') element.src = value; else element.setAttribute(name, value);
          }
          parent.appendChild(element);
          if (closed === '' && tag !== 'br') parent = element;
        }
      }
    } },
    children: { get() { const elements = this.childNodes.filter((node) => node.nodeType === 1); return Object.assign(elements, { item: (index) => elements[index] }); } },
  });
  Object.getPrototypeOf(ElementPrototype).hasChildNodes = function hasChildNodes() { return this.childNodes.length > 0; };
  const { getElementsByTagName } = page.document;
  page.document.getElementsByTagName = (name) => (name === 'body' ? [page.document.body] : getElementsByTagName(name));
  page.document.createEvent = () => Object.assign(new page.Event(''), { initEvent(type) { this.type = type; } });
}

/**
 * Stands in for what draws the icons seen from top: the model reader, the maker of 3D objects and the 3D canvas, whose calls are lines of `lines`. The canvas answers that its textures are read
 * once `iconPage.loaded` is true; `iconPage.error` is a model that can't be read.
 */
export function installIcons(plan, lines) {
  const { page, view } = plan;
  const state = { loaded: true, error: false, node: () => new page.BranchGroup3D() };
  const short = (values) => Array.from(values, (value) => String(Math.round(value * 1e4) / 1e4 + 0)).join(',');
  const { getInstance } = page.ModelManager;
  const canvasClass = page.HTMLCanvas3D;
  page.ModelManager.getInstance = () => ({
    loadModel: (content, synchronous, observer) => { lines.push(`loadModel ${content.getURL()} ${synchronous}`); if (state.error) observer.modelError(new Error('model')); else observer.modelUpdated(null); },
    getBounds: (node, transform) => { lines.push(`getBounds ${short(transform)}`); return new page.BoundingBox3D(page.vec3.fromValues(-1, -2, -3), page.vec3.fromValues(4, 5, 6)); },
  });
  view.object3dFactory = { createObject3D: (home, piece, wait) => {
    lines.push(`createObject3D ${piece.getName()} ${[piece.getX(), piece.getY(), piece.getElevation(), piece.getAngle(), piece.getPitch(), piece.getRoll(), piece.getWidthInPlan(), piece.getDepthInPlan(), piece.getHeightInPlan(),
      piece.isModelMirrored(), piece.getLevel()].map((value) => (typeof value === 'number' ? short([value]) : String(value))).join(' ')} ${typeof wait}`);
    const node = state.node();
    if (typeof wait === 'function') wait(node);
    return node;
  } };
  let pictures = 0;
  page.HTMLCanvas3D = class {
    static PARALLEL_PROJECTION = 'parallel';
    constructor(canvas) { this.size = canvas.width; lines.push(`canvas3D ${canvas.width} ${canvas.height}`); }
    setViewPlatformTransform(transform) { lines.push(`platform ${short(transform)}`); }
    setProjectionPolicy(policy) { lines.push(`projection ${policy}`); }
    setFrontClipDistance(distance) { lines.push(`front ${distance}`); }
    setBackClipDistance(distance) { lines.push(`back ${distance}`); }
    setScene(scene) { this.scene = scene; lines.push(`scene ${scene.getChildren().map((child) => child.constructor.name).join(' ')}`); }
    getScene() { return this.scene; }
    isLoadingCompleted() { return state.loaded; }
    clear() { lines.push(`clear ${this.size}`); }
    getImage(observer) {
      const model = this.scene.getChildren().slice(4);
      const transform = page.mat4.create();
      if (model.length > 0) model[0].getChild(0).getTransform(transform);
      lines.push(`image ${this.size} models ${model.length} ${short(transform)}`);
      const image = Object.assign(page.document.createElement('img'), { src: `icon ${++pictures}`, width: 128, height: 128, naturalWidth: 128, naturalHeight: 128 });
      if (observer !== undefined) observer(image);
      return image;
    }
  };
  state.restore = () => { page.ModelManager.getInstance = getInstance; page.HTMLCanvas3D = canvasClass; };
  return state;
}
