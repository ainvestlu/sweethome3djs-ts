// The 3D view (sh3djs/src/ui/HomeComponent3D.ts; page-code wave, plan 7, step 3) made in the unit tests' page: a home on a canvas of the page's body, with stand-ins that write their calls in
// `page.lines` for what the view drives and other tests cover (the 3D canvas, the lighting, its bar, the models, the ground and the makers of the home's objects). `view3DPage()` gives the page,
// `view3DOf(page, options)` a home, its controller and the view; the test runs the timers and the frames (`page.runTimers()`, `page.frame(ms)`).
import { planPage } from './plan-page.mjs';
import { recordingViewFactory, contentManager } from './controller-doubles.mjs';
import { javaDefaultPreferences } from './test-preferences.mjs';

export const short = (value) => {
  if (typeof value === 'number') return String(Math.round(value * 1e4) / 1e4 + 0);
  if (value === null || value === undefined || typeof value !== 'object') return String(value);
  if (typeof value.length === 'number') return `[${Array.from(value, short).join(',')}]`;
  return `<${value.constructor.name}>`;
};

export function view3DPage() {
  const page = planPage();
  const say = (line) => page.lines.push(line);
  Object.assign(page, {
    lines: [],
    depthBits: 24,
    pickedNode: null,
    textures: [],
    modelError: false,
    pageXOffset: 3,
    pageYOffset: 4,
    /** Runs the frames asked for, `ms` later. */
    frame: (ms) => { page.now += ms; page.runFrames(); },
  });
  page.localStorage = {};
  const { mat4 } = page;
  page.HTMLCanvas3D = class {
    constructor(id) { this.canvas = page.document.getElementById(id); this.platform = mat4.create(); }
    getHTMLElement() { return this.canvas; }
    getDepthBits() { return page.depthBits; }
    setFieldOfView(angle) { say(`fieldOfView ${short(angle)}`); }
    setFrontClipDistance(distance) { say(`front ${short(distance)}`); }
    setBackClipDistance(distance) { say(`back ${short(distance)}`); }
    setViewPlatformTransform(transform) { this.platform = transform; say(`platform ${short(transform)}`); }
    getViewPlatformTransform(transform) { return mat4.copy(transform, this.platform); }
    getVirtualWorldToImageTransform(transform) { return mat4.perspective(transform, 1.1, 1.5, 2.5, 10000); }
    updateViewportSize() { say('updateViewportSize'); }
    setLighting(lighting) { say(`setLighting ${short(lighting)}`); }
    setScene(scene) { this.scene = scene; say('setScene'); }
    getScene() { return this.scene; }
    getClosestShapeAt(x, y) { say(`pick ${short(x)} ${short(y)}`); return page.pickedNode; }
    repaint() { say('repaint'); }
    clear() { say('clear'); }
  };
  page.HomeLighting = class {
    constructor(home, storage, textures, furniture, language) {
      this.listeners = [];
      say(`lighting ${storage === null ? 'no storage' : 'storage'} ${short(textures)} ${short(furniture)} ${language}`);
    }
    addChangeListener(listener) { this.listeners.push(listener); }
    removeChangeListener(listener) { this.listeners.splice(this.listeners.indexOf(listener), 1); say(`lighting listeners ${this.listeners.length}`); }
    dispose() { say('lighting disposed'); }
  };
  page.LightingBar = class {
    setViewHeight() {}
    constructor(home, lighting, container, language) { say(`bar in ${container.tagName} ${language}`); }
    dispose() { say('bar disposed'); }
  };
  const texture = (url) => ({ url });
  const errorImage = texture('error');
  const manager = page.TextureManager.getInstance();
  manager.getErrorImage = () => errorImage;
  manager.loadTexture = (content, ...rest) => {
    const observer = rest[rest.length - 1];
    page.textures.push({ url: content.getURL(), loaded: () => observer.textureUpdated(texture(content.getURL())), failed: () => observer.textureError(new Error('texture')) });
  };
  page.loadTextures = () => { for (const one of page.textures.splice(0)) one.loaded(); };
  const models = page.ModelManager.getInstance();
  Object.assign(models, {
    loadModel: (content, wait, observer) => { say(`loadModel ${content.getURL()} ${wait}`); if (page.modelError) observer.modelError(new Error('model')); else observer.modelUpdated(new page.BranchGroup3D()); },
    unloadModel: (content, dispose) => { say(`unloadModel ${content.getURL()} ${dispose}`); },
    disposeGeometries: (node) => { say(`disposeGeometries ${short(node)}`); },
  });
  page.Ground3D = class extends page.Object3DBranch {
    constructor(home, ...rest) { super(); say(`ground ${rest.map(short).join(' ')}`); }
    update() { say('ground updated'); }
  };
  return page;
}

const nameOf = (item) => {
  if (item.getName !== undefined && item.getName() !== null) return item.getName();
  if (item.getText !== undefined) return JSON.stringify(item.getText());
  if (item.getXStart !== undefined) return `${item.constructor.name} ${[item.getXStart(), item.getYStart(), item.getXEnd(), item.getYEnd()].map(short).join(' ')}`;
  return `${item.constructor.name} ${short(item.getPoints()[0])}`;
};

/** A factory whose objects say when they are made and updated. */
export function sayingFactory(page) {
  return { createObject3D: (home, item, wait) => {
    page.lines.push(`create ${nameOf(item)}${wait === false ? '' : ` ${wait}`}`);
    const made = new page.Object3DBranch(item);
    made.update = () => { page.lines.push(`update ${nameOf(item)}`); };
    return made;
  } };
}

/** Preferences without a text for the navigation panel, as every language of the editor: asking for it throws (the test preferences answer a key with itself). */
function viewPreferences(page) {
  const preferences = javaDefaultPreferences(page);
  const { getLocalizedString } = preferences;
  preferences.getLocalizedString = function text(owner, key, ...parameters) {
    if (key === 'navigationPanel.innerHTML') throw new page.IllegalArgumentError(`Unknown key ${key}`);
    return getLocalizedString.call(this, owner, key, ...parameters);
  };
  return preferences;
}

/** The view of `home` on a canvas of `rect`, in the page's body; `controlled` false gives it no controller. */
export function view3DOf(page, { home = new page.Home(), rect = { left: 20, top: 30, width: 600, height: 400 }, factory = sayingFactory(page), preferences = viewPreferences(page), zIndex = null } = {}) {
  const holder = page.document.createElement('div');
  if (zIndex !== null) holder.style.zIndex = zIndex;
  const canvas = page.document.createElement('canvas');
  canvas.setAttribute('id', 'home-3D-view');
  page.measure(canvas, { clientWidth: rect.width, clientHeight: rect.height, rect });
  holder.appendChild(canvas);
  page.document.body.appendChild(holder);
  let view = null;
  const controller = new page.HomeController3D(home, preferences, recordingViewFactory({ createView3D: (givenHome, givenPreferences, given) => {
    view = new page.HomeComponent3D('home-3D-view', givenHome, givenPreferences, factory, given);
    return view;
  } }), contentManager(), new page.UndoableEditSupport());
  controller.getView();
  return { page, home, preferences, controller, view, canvas, holder };
}
