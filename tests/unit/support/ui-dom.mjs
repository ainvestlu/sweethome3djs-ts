// What the page's menus, combo boxes and wizards read of the DOM over the stub of template-dom.mjs, which they add: element kinds (`instanceof`), events (mouse, keyboard, drag),
// the window's size, an element's measures (`measure(element, {...})`), `children`, `dispatchEvent`, the active element and `Image`. `fire(target, type, init)` runs the listeners
// of `target` with an event of the kind the page checks (`currentTarget` and `target` are the element); the event records `preventDefault`, `stopPropagation` and
// `stopImmediatePropagation` in `defaultPrevented`, `stopped` and `stoppedNow`.
import { installTemplateDom } from './template-dom.mjs';

export function installUiDom(page) {
  const { tokens } = installTemplateDom(page);
  const ElementPrototype = Object.getPrototypeOf(page.document.createElement('div'));
  const isElement = (value) => value !== null && typeof value === 'object' && value.nodeType === 1;
  const kindOf = (test) => class { static [Symbol.hasInstance](value) { return isElement(value) && test(value); } };
  page.Element = kindOf(() => true);
  page.HTMLElement = kindOf(() => true);
  page.HTMLImageElement = kindOf((value) => value.tagName === 'IMG');
  page.Node = kindOf(() => true);
  class Event {
    constructor(type, init = {}) {
      Object.assign(this, { type, defaultPrevented: false, stopped: false, stoppedNow: false, target: null, currentTarget: null }, init);
    }

    preventDefault() { this.defaultPrevented = true; }
    stopPropagation() { this.stopped = true; }
    stopImmediatePropagation() { this.stoppedNow = true; }
  }
  page.Event = Event;
  page.MouseEvent = class MouseEvent extends Event {};
  page.KeyboardEvent = class KeyboardEvent extends Event {};
  page.DragEvent = class DragEvent extends Event {};
  page.window = page;
  page.innerWidth = 1000;
  page.innerHeight = 700;
  const windowListeners = new Map();
  page.addEventListener = (type, listener) => windowListeners.set(type, [...(windowListeners.get(type) ?? []), listener]);
  page.removeEventListener = (type, listener) => windowListeners.set(type, (windowListeners.get(type) ?? []).filter((one) => one !== listener));
  page.windowListeners = (type) => windowListeners.get(type) ?? [];
  page.document.activeElement = null;
  Object.defineProperties(ElementPrototype, {
    children: { configurable: true, get() { return this.childNodes.filter(isElement); } },
    clientWidth: { get() { return this.measures?.clientWidth ?? 0; } },
    clientHeight: { get() { return this.measures?.clientHeight ?? 0; } },
  });
  Object.assign(ElementPrototype, {
    getBoundingClientRect() { return this.measures?.rect ?? { left: 0, top: 0, width: 0, height: 0 }; },
    dispatchEvent(event) { event.target = this; this.dispatch(event.type, event); },
    focus() { page.focused.push(this); page.document.activeElement = this; },
  });
  /** Sets what an element answers for its client size and its bounding rectangle. */
  page.measure = (element, measures) => { element.measures = measures; };
  /** Runs the listeners of `target` for an event of `type` of the kind `kind` ('Mouse', 'Keyboard', 'Drag' or ''), returning the event. */
  page.fire = (target, type, init = {}, kind = 'Mouse') => {
    const event = new page[`${kind}Event`](type, { target, currentTarget: target, ...init });
    target.dispatch(type, event);
    return event;
  };
  page.Image = function Image() { return page.document.createElement('img'); };
  return { tokens };
}
