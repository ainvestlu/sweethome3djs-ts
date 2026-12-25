// ModelPreviewComponent (sh3djs/src/ui/ModelPreviewComponent.ts; the page-code wave, plan 6, Task 12) against the base's ModelPreviewComponent.js (git show 78d70cf7:sh3djs/src/ModelPreviewComponent.js,
// cited MPC:<line>), which tests/unit/fixtures/BaseModelPreviewComponent.js keeps as the oracle (renamed BaseModelPreviewComponent, otherwise not edited). Each scenario is run on both classes,
// each with its own canvas (a double that records what it is asked) and its own scene, over the real scene graph, model manager and piece of furniture (the model manager is told what to answer
// and when); the two traces, which hold the view's angles and scale, every matrix the canvas was given, the previewed piece's position, size and transformations, the picked material and
// the errors thrown, must be equal. What the model decides is ModelPreviewModel.test.mjs's. The e2e suites draw the same component in Chromium (model-canvases, import-furniture, ui-wizards-2).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { loadCore } from '../support/core.mjs';

const FIXTURE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'fixtures', 'BaseModelPreviewComponent.js');

/** An event target the page's code adds listeners to, and the test fires events at. */
function emitter() {
  const listeners = new Map();
  return {
    listeners,
    addEventListener(type, listener) { listeners.set(type, [...(listeners.get(type) ?? []), listener]); },
    removeEventListener(type, listener) { listeners.set(type, (listeners.get(type) ?? []).filter((l) => l !== listener)); },
    fire(type, event) { for (const listener of [...(listeners.get(type) ?? [])]) listener(event); },
    count() { return [...listeners.values()].reduce((sum, list) => sum + list.length, 0); },
  };
}

/** A page with the scene graph, the model manager and the piece of furniture, the base class beside the new one, and the doubles of the browser. */
function makePage() {
  const page = loadCore({ stubs: ['asyncXMLHttpRequest', 'document', 'canvas', 'getComputedStyle', 'blob', 'setTimeout', 'clock'] });
  new vm.Script(fs.readFileSync(FIXTURE, 'utf8'), { filename: FIXTURE }).runInContext(page);
  const state = { ie: false, frames: [] };
  // window is the page's global object: its listeners and the pointer event class the code looks for
  const windowEvents = emitter();
  page.addEventListener = windowEvents.addEventListener;
  page.removeEventListener = windowEvents.removeEventListener;
  const documentEvents = emitter();
  Object.assign(page.document, { addEventListener: documentEvents.addEventListener, removeEventListener: documentEvents.removeEventListener, visibilityState: 'visible' });
  page.requestAnimationFrame = (callback) => state.frames.push(callback);
  page.OperatingSystem.isInternetExplorerOrLegacyEdge = () => state.ie;
  const { mat4, vec3 } = page;

  class FakeCanvas3D {
    constructor(canvasId) {
      this.canvasId = canvasId;
      this.element = Object.assign(emitter(), { getBoundingClientRect: () => ({ left: 10, top: 20, width: 200, height: 100 }) });
      this.log = [];
      this.scene = null;
      this.platform = mat4.create();
      this.completed = true;
      this.shape = null;
    }
    getHTMLElement() { return this.element; }
    setViewPlatformTransform(transform) { this.platform = Float32Array.from(transform); this.log.push(['platform', Array.from(transform, (v) => Math.round(v * 1e6) / 1e6)]); }
    getViewPlatformTransform(out) { out.set(this.platform); return out; }
    getVirtualWorldToImageTransform(out) { mat4.perspective(out, Math.PI / 4, 2, 0.1, 100); return out; }
    clear() { this.scene = null; this.log.push(['clear']); }
    setScene(scene, onprogression) { this.scene = scene; this.log.push(['scene', typeof onprogression]); }
    getScene() { return this.scene; }
    updateViewportSize() { this.log.push(['viewport']); }
    repaint() { this.log.push(['repaint']); }
    getImage() { return { src: 'data:image/png;base64,AAAA' }; }
    isLoadingCompleted() { return this.completed; }
    setProjectionPolicy(policy) { this.log.push(['projection', policy]); }
    getClosestShapeAt(x, y) { this.log.push(['pick', x, y]); return this.shape; }
  }
  FakeCanvas3D.PARALLEL_PROJECTION = 0;
  FakeCanvas3D.PERSPECTIVE_PROJECTION = 1;
  page.HTMLCanvas3D = FakeCanvas3D;

  // The model manager answers the observers it is given, at once, or when the test says (hold), with a model root the test made
  const manager = page.ModelManager.getInstance();
  const loads = [];
  const models = { hold: false, tag: true, root: () => new page.Group3D() };
  manager.loadModel = (content, a, b) => {
    const observer = typeof a === 'object' ? a : b;
    loads.push({ content, observer });
    if (!models.hold) {
      const root = models.root(content);
      if (models.tag) root.setUserData(content);
      observer.modelUpdated(root);
    }
  };
  return { page, state, windowEvents, documentEvents, loads, models };
}

const Rig = makePage();
const { page } = Rig;
const { mat4, vec3 } = page;
const url = (name) => new page.URLContent(`http://models/${name}.obj`);

/** The two implementations, as functions that make a component for a canvas. */
const IMPLEMENTATIONS = {
  base: (id, pitch, transformations) => new page.BaseModelPreviewComponent(id, pitch, transformations),
  fork: (id, pitch, transformations) => (transformations === undefined ? new page.ModelPreviewComponent(id, pitch) : new page.ModelPreviewComponent(id, pitch, transformations)),
};

const round = (v) => (typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v);
const rowsOf = (list) => (list == null ? null : Array.from(list, (t) => [t.getName(), JSON.parse(JSON.stringify(t.getMatrix()))]));

/** What a component shows and the canvas was asked, as plain data. */
function dump(component) {
  const piece = component.previewedPiece;
  return {
    view: [component.getViewYaw(), component.getViewPitch(), component.getViewScale()].map(round),
    picked: component.getPickedMaterial() === null ? null : component.getPickedMaterial().getName(),
    piece: piece == null ? null : [piece.getX(), piece.getY(), piece.getElevation(), piece.getWidth(), piece.getDepth(), piece.getHeight()].map(round),
    transformations: rowsOf(piece == null ? null : piece.getModelTransformations()),
    log: component.canvas3D.log.splice(0),
  };
}

/** Runs `scenario(make)` once for each implementation and returns the two traces; `make(options)` makes a component on a new canvas. */
function both(scenario) {
  const traces = {};
  for (const [name, create] of Object.entries(IMPLEMENTATIONS)) {
    Rig.loads.length = 0;
    Rig.state.frames.length = 0;
    page.timers.length = 0;
    Rig.state.ie = false;
    Rig.models.tag = true;
    delete page.PointerEvent;
    page.clock.now = 1000;
    page.document.visibilityState = 'visible';
    traces[name] = scenario((pitch = true, transformations = undefined) => create(`canvas-${name}`, pitch, transformations));
  }
  assert.deepEqual(traces.fork, traces.base);
  return traces.fork;
}

const tryOrName = (call) => {
  try {
    return call();
  } catch (ex) {
    return `threw ${ex.name}`;
  }
};

// ---- the scene a model is made of: a frame, and a door on a hinge (or a drawer on a rail, or a ball), each a transform group named as the model manager names them

const GROUP_NAME = {
  hinge: () => `${page.ModelManager.HINGE_PREFIX}door${page.ModelManager.DEFORMABLE_TRANSFORM_GROUP_SUFFIX}`,
  rail: () => `${page.ModelManager.RAIL_PREFIX}drawer${page.ModelManager.DEFORMABLE_TRANSFORM_GROUP_SUFFIX}`,
  ball: () => `${page.ModelManager.BALL_PREFIX}head${page.ModelManager.DEFORMABLE_TRANSFORM_GROUP_SUFFIX}`,
};

/**
 * A model root with a frame (a box, 100 wide) and, after it, a transform group named for `kind` that holds a box (the door), at a place of its own. `extra` gives more
 * children. The shapes made are in `parts`.
 */
function modelRoot(kind, parts = {}, extra = () => {}) {
  const shape = (name, width, height, depth, material) => {
    const appearance = new page.Appearance3D(name);
    if (material) appearance.setDiffuseColor(vec3.fromValues(0.5, 0.5, 0.5));
    return new page.Box3D(width, height, depth, appearance);
  };
  return () => {
    const root = new page.Group3D();
    parts.frame = shape('frame', 100, 100, 20, true);
    root.addChild(parts.frame);
    if (kind !== null) {
      const moved = mat4.create();
      mat4.translate(moved, moved, vec3.fromValues(10, 0, 0));
      parts.group = new page.TransformGroup3D(moved);
      parts.group.setName(GROUP_NAME[kind]());
      parts.door = shape('door', 40, 80, 5, false);
      parts.group.addChild(parts.door);
      root.addChild(parts.group);
    }
    extra(root, parts);
    return root;
  };
}

/** Shows a model of `kind` in a preview that can transform it, and returns what the scenario needs. */
function preview(make, kind, { transformations = true, pitch = true } = {}) {
  const parts = {};
  Rig.models.root = modelRoot(kind, parts);
  const component = make(pitch, transformations);
  component.setModel(url('piece'), 0, [[1, 0, 0], [0, 1, 0], [0, 0, 1]], 100, 20, 100);
  return { component, parts };
}

const press = (component, x, y, extra = {}) => component.canvas3D.element.fire('mousedown', { clientX: x, clientY: y, stopPropagation() {}, ...extra });
const move = (x, y, extra = {}) => Rig.windowEvents.fire('mousemove', { clientX: x, clientY: y, altKey: false, ...extra });
const release = () => Rig.windowEvents.fire('mouseup', {});

test('a preview shows its model at the origin in a box as wide as the canvas, and its piece is the model\'s', () => {
  const trace = both((make) => {
    Rig.models.root = modelRoot('hinge');
    const component = make(false);
    const first = dump(component);
    component.setModel(url('a'), true, [[1, 0, 0], [0, 1, 0], [0, 0, 1]], 100, 20, 100);
    const shown = dump(component);
    const node = component.getModelNode();
    return { first, shown, node: node.constructor.name, x: component.getModelX(), y: component.getModelY(), elevation: component.getModelElevation(),
      size: [component.getModelWidth(), component.getModelDepth(), component.getModelHeight()], flags: component.previewedPiece.getModelFlags() };
  });
  assert.equal(trace.shown.log.filter(([kind]) => kind === 'scene').length, 1);
  assert.deepEqual(trace.shown.piece, [0, 0, -50, 100, 20, 100]);
  assert.equal(trace.flags, page.PieceOfFurniture.SHOW_BACK_FACE, 'a flag given as a boolean is the back face flag');
  assert.deepEqual([trace.x, trace.y, trace.elevation], [0, 0, -50]);
});

test('the short form of setModel shows the model at its own size, with the callbacks it is given', () => {
  const trace = both((make) => {
    const errors = [];
    const progress = [];
    Rig.models.root = modelRoot('hinge');
    Rig.models.hold = true;
    const component = make(true);
    component.setModel(url('b'), [[1, 0, 0], [0, 1, 0], [0, 0, 1]], (error) => errors.push(String(error)), (...args) => progress.push(args));
    const { observer } = Rig.loads[0];
    observer.progression('reading', 'b.obj', 0.5);
    observer.modelError('broken');
    Rig.models.hold = false;
    observer.modelUpdated(Rig.models.root(url('b')));
    const shown = dump(component);
    // without callbacks and rotation, and for no model
    component.setModel(url('c'));
    const bare = dump(component);
    component.setModel(null);
    return { errors, progress, shown, bare, none: dump(component) };
  });
  assert.deepEqual(trace.errors, ['broken']);
  assert.deepEqual(trace.progress, [['reading', 'b.obj', 0.5]]);
  assert.equal(trace.none.piece, null);
  // the model's own size: the frame is a box of 100 (a half side: 200 wide, 200 high and 40 deep) and the door lies inside it
  assert.deepEqual(trace.shown.piece, [0, 0, -100, 200, 40, 200]);
});

test('what a model that is no more the one shown says is not told: its update, its error and its progress are ignored', () => {
  const trace = both((make) => {
    const told = [];
    Rig.models.hold = true;
    const component = make(true);
    component.setModel(url('first'), 0, null, 10, 10, 10, (e) => told.push(['error', e]), (...a) => told.push(['progress', ...a]));
    const old = Rig.loads[0].observer;
    component.setModel(url('second'), 0, null, 10, 10, 10, (e) => told.push(['error2', e]));
    const current = Rig.loads[1].observer;
    old.modelUpdated(new page.Group3D());
    old.modelError('late');
    old.progression('a', 'b', 1);
    const afterOld = dump(component);
    current.progression('a', 'b', 1);
    current.modelError('now');
    // a model that fails with nobody to tell
    component.setModel(url('third'), 0, null, 10, 10, 10);
    Rig.loads[2].observer.modelError('nobody');
    Rig.loads[2].observer.progression('a', 'b', 1);
    return { told, afterOld };
  });
  assert.deepEqual(trace.told, [['error2', 'now']]);
  assert.equal(trace.afterOld.piece, null);
  Rig.models.hold = false;
});

test('the setters change the previewed piece and its 3D piece once the model is read, and do nothing before', () => {
  const trace = both((make) => {
    const component = make(true);
    // before the model: nothing to change, the reads throw
    component.setModelColor(0xff0000);
    component.setModelFlags(page.PieceOfFurniture.SHOW_BACK_FACE);
    component.setModelMaterials([]);
    component.setModelTransformations([]);
    component.setPresetModelTransformations(null);
    component.resetModelTransformations();
    const before = { reads: [tryOrName(() => component.getModelX()), tryOrName(() => component.getModelY()), tryOrName(() => component.getModelElevation()),
      tryOrName(() => component.getModelWidth()), tryOrName(() => component.getModelDepth()), tryOrName(() => component.getModelHeight())],
      transformations: component.getModelTransformations(), node: tryOrName(() => component.getModelNode()) };
    Rig.models.root = modelRoot('hinge');
    component.setModel(url('piece'), 0, [[1, 0, 0], [0, 1, 0], [0, 0, 1]], 100, 20, 100);
    const piece = component.previewedPiece;
    component.setModelColor(0x00ff00);
    const colour = piece.getColor();
    component.setModelFlags(page.PieceOfFurniture.HIDE_EDGE_COLOR_MATERIAL);
    const flags = piece.getModelFlags();
    component.setModelRotationAndSize([[0, 0, 1], [0, 1, 0], [-1, 0, 0]], 50, 40, 30);
    const turned = dump(component);
    const material = new page.HomeMaterial('frame', 0xffff0000, null, null, null);
    component.setModelMaterials([material]);
    const materials = piece.getModelMaterials() === null ? null : piece.getModelMaterials().length;
    const matrix = page.Transformation && new page.Transformation(`${page.ModelManager.HINGE_PREFIX}door`, [[1, 0, 0, 5], [0, 1, 0, 0], [0, 0, 1, 0]]);
    component.setModelTransformations([matrix]);
    const transformed = dump(component);
    return { before, colour, flags, turned, materials, transformed, colourKept: tryOrName(() => { component.setModel(url('again'), 0, null, 10, 10, 10); return component.previewedPiece.getColor(); }) };
  });
  assert.equal(trace.colour, 0x00ff00);
  assert.equal(trace.flags, page.PieceOfFurniture.HIDE_EDGE_COLOR_MATERIAL);
  assert.deepEqual(trace.turned.piece.slice(3), [50, 40, 30]);
  assert.equal(trace.turned.piece[2], -15, 'the piece sits on the floor of its box');
  assert.equal(trace.materials, 1);
  assert.deepEqual(trace.before.reads, Array(6).fill('threw TypeError'));
  assert.equal(trace.colourKept, 0x00ff00, 'the colour is kept for the models shown next');
});

test('a preview whose scene is not the one the model made throws the TypeErrors the base threw', () => {
  const trace = both((make) => {
    const component = make(true);
    Rig.models.root = modelRoot('hinge');
    component.setModel(url('piece'), 0, null, 100, 20, 100);
    const errors = {};
    // the canvas cleared: no scene (the piece stays)
    component.clear();
    errors.noScene = [tryOrName(() => component.getModelNode()), tryOrName(() => component.setModelColor(1)), tryOrName(() => component.setModelRotationAndSize([[1, 0, 0], [0, 1, 0], [0, 0, 1]], 1, 1, 1))];
    // a scene of one transform group with nothing in it
    const scene = new page.BranchGroup3D();
    scene.addChild(new page.TransformGroup3D(mat4.create()));
    component.canvas3D.scene = scene;
    errors.empty = [component.getModelNode(), tryOrName(() => component.setModelColor(2))];
    // a scene whose first child is not a transform group
    const plain = new page.BranchGroup3D();
    plain.addChild(new page.Group3D());
    component.canvas3D.scene = plain;
    errors.plain = [tryOrName(() => component.getModelNode()), tryOrName(() => component.setModelRotationAndSize([[1, 0, 0], [0, 1, 0], [0, 0, 1]], 1, 1, 1))];
    // a node that is not the 3D piece
    const odd = new page.BranchGroup3D();
    const holder = new page.TransformGroup3D(mat4.create());
    holder.addChild(new page.Group3D());
    odd.addChild(holder);
    component.canvas3D.scene = odd;
    errors.odd = [tryOrName(() => component.setModelColor(3)), tryOrName(() => component.setModelFlags(1)), tryOrName(() => component.setModelMaterials(null)), tryOrName(() => component.setModelTransformations(null))];
    return errors;
  });
  assert.deepEqual(trace.noScene, ['threw TypeError', 'threw TypeError', 'threw TypeError']);
  assert.equal(trace.empty[0], null);
  assert.equal(trace.empty[1], 'threw TypeError');
});

test('the preview of a model that moves its parts: transformations are set on the deformable groups, the piece follows the bounds, and a reset puts them back', () => {
  const trace = both((make) => {
    const { component, parts } = preview(make, 'hinge');
    const hingeName = `${page.ModelManager.HINGE_PREFIX}door`;
    const read = () => { const m = new Float32Array(16); parts.group.getTransform(m); return Array.from(m, round); };
    const start = [dump(component), read()];
    const shift = new page.Transformation(hingeName, [[1, 0, 0, 3], [0, 1, 0, 0], [0, 0, 1, 0]]);
    const other = new page.Transformation('other', [[1, 0, 0, 9], [0, 1, 0, 0], [0, 0, 1, 0]]);
    component.setPresetModelTransformations([other, shift]);
    const preset = [dump(component), read(), rowsOf(component.getModelTransformations())];
    component.resetModelTransformations();
    return { start, preset, reset: [dump(component), read(), component.getModelTransformations()] };
  });
  assert.notDeepEqual(trace.preset[1], trace.start[1], 'the hinge group takes the transformation of its name');
  assert.deepEqual(trace.reset[1], trace.start[1]);
});

test('the view: its angles and scale are the component\'s, each change gives the canvas a new view platform, and a model sets the default one', () => {
  const trace = both((make) => {
    const component = make(true);
    const steps = [dump(component)];
    component.setViewYaw(1);
    component.setViewPitch(-0.5);
    component.setViewScale(0.8);
    steps.push(dump(component));
    Rig.models.root = modelRoot(null);
    component.setModel(url('piece'), 0, null, 10, 10, 10);
    steps.push(dump(component));
    component.setParallelProjection(true);
    component.setParallelProjection(false);
    steps.push(dump(component));
    return { steps, viewport: component.getSnapshotNow(), after: dump(component), html: component.getHTMLElement() === component.canvas3D.element };
  });
  assert.deepEqual(trace.steps[1].view, [1, -0.5, 0.8]);
  assert.deepEqual(trace.steps[3].log, [['projection', 0], ['projection', 1]]);
  assert.equal(trace.viewport, 'data:image/png;base64,AAAA');
  assert.deepEqual(trace.after.log, [['viewport'], ['repaint']]);
  assert.equal(trace.html, true);
});

test('a snapshot waits for the textures and is taken after 5 seconds at most', () => {
  const trace = both((make) => {
    const component = make(false);
    const pictures = [];
    component.getSnapshot((picture) => pictures.push(['ready', picture]));
    component.canvas3D.completed = false;
    component.getSnapshot((picture) => pictures.push(['waited', picture, page.clock.now]));
    const first = page.timers.length;
    // the textures are still loading after 4.95 s: another look in 50 ms; the wait is over at 5 s
    page.clock.now += 4950;
    const [callback, delay] = page.timers.splice(0)[0];
    callback();
    const second = [page.timers.length, page.timers[0] && page.timers[0][1]];
    page.clock.now += 50;
    page.timers.splice(0)[0][0]();
    return { pictures, first, delay, second, left: page.timers.length };
  });
  assert.deepEqual(trace.pictures.map(([kind]) => kind), ['ready', 'waited']);
  assert.equal(trace.pictures[1][2], 6000);
  assert.equal(trace.delay, 50);
  assert.equal(trace.left, 0);
});

test('the rotation animation turns the view by a frame\'s time, once started, until it is stopped', () => {
  const trace = both((make) => {
    const component = make(true);
    component.startRotationAnimation();
    component.startRotationAnimation(10);
    const frames = Rig.state.frames;
    const steps = [frames.length, dump(component).view];
    page.clock.now += 6000;
    frames.splice(0)[0]();
    steps.push(dump(component).view);
    page.clock.now += 6000;
    frames.splice(0)[0]();
    steps.push(dump(component).view);
    component.stopRotationAnimation();
    page.clock.now += 6000;
    const last = frames.splice(0)[0];
    last();
    steps.push(dump(component).view, frames.length);
    component.startRotationAnimation(5);
    steps.push(frames.length);
    return steps;
  });
  // at 10 rounds a minute 6 s are one turn: the yaw comes back to where it was (the step is taken modulo a turn)
  assert.equal(trace[0], 1);
  assert.equal(trace[trace.length - 2], 0, 'a stopped animation asks no frame');
  assert.equal(trace[trace.length - 1], 1);
});

test('a preview that cannot be turned adds no listener, and one that can adds them to its canvas, the window and the document, and removes those of the window and the document when it is disposed', () => {
  const trace = both((make) => {
    const at = () => [Rig.windowEvents.count(), Rig.documentEvents.count()];
    const [windowBase, documentBase] = at();
    const plain = make(false);
    const none = [plain.canvas3D.element.count(), Rig.windowEvents.count() - windowBase, Rig.documentEvents.count() - documentBase];
    plain.dispose();
    const active = make(true);
    const added = [active.canvas3D.element.count(), Rig.windowEvents.count() - windowBase, Rig.documentEvents.count() - documentBase];
    active.dispose();
    const removed = [Rig.windowEvents.count() - windowBase, Rig.documentEvents.count() - documentBase];
    Rig.state.ie = true;
    page.PointerEvent = function PointerEvent() {};
    const explorer = make(true);
    const ie = [explorer.canvas3D.element.count(), Rig.windowEvents.count() - windowBase, Rig.documentEvents.count() - documentBase, [...explorer.canvas3D.element.listeners.keys()].sort()];
    explorer.dispose();
    const ieRemoved = [Rig.windowEvents.count() - windowBase, Rig.documentEvents.count() - documentBase];
    // Internet Explorer without pointer events keeps the mouse and touch listeners
    delete page.PointerEvent;
    const noPointer = make(true);
    const mouse = [...noPointer.canvas3D.element.listeners.keys()].sort();
    noPointer.dispose();
    return { none, added, removed, ie, ieRemoved, mouse };
  });
  assert.deepEqual(trace.none, [0, 0, 0]);
  assert.deepEqual(trace.added, [6, 2, 1]);
  assert.deepEqual(trace.removed, [0, 0]);
  assert.deepEqual(trace.ie[3], ['DOMMouseScroll', 'mousedown', 'mousewheel', 'pointerdown']);
  assert.deepEqual(trace.ieRemoved, [0, 0]);
});

test('a mouse turns the view of the model, an alt drag and a wheel zoom it, a press picks the material under the pointer and a release ends the drag', () => {
  const trace = both((make) => {
    const parts = {};
    Rig.models.root = modelRoot('hinge', parts);
    const component = make(true);
    component.setModel(url('piece'), 0, null, 100, 20, 100);
    component.startRotationAnimation();
    const steps = [];
    component.canvas3D.shape = parts.frame;
    // a move with no press does nothing; a press stops the animation and picks the frame's material (the base reads the canvas at the pointer less the canvas's corner)
    move(60, 70);
    steps.push(dump(component));
    press(component, 60, 70);
    steps.push(dump(component));
    // the frame that was waiting turns nothing and asks no other
    Rig.state.frames.splice(0).forEach((frame) => frame());
    steps.push(Rig.state.frames.length);
    move(80, 90);
    steps.push(dump(component));
    // an alt drag zooms; a drag up to the limit stops the pitch at 0 and never wraps the yaw
    move(80, 130, { altKey: true });
    steps.push(dump(component));
    move(80, -1000);
    steps.push(dump(component));
    release();
    move(500, 500);
    steps.push(dump(component));
    // a press on nothing
    component.canvas3D.shape = null;
    press(component, 12, 22);
    steps.push(dump(component));
    release();
    // the wheel, in the two forms of the browsers
    component.canvas3D.element.fire('mousewheel', { deltaY: 40, wheelDelta: undefined, preventDefault() {} });
    steps.push(dump(component).view);
    component.canvas3D.element.fire('mousewheel', { deltaY: undefined, wheelDelta: 120, preventDefault() {} });
    steps.push(dump(component).view);
    component.canvas3D.element.fire('DOMMouseScroll', { detail: -3, preventDefault() {} });
    steps.push(dump(component).view);
    return steps;
  });
  assert.equal(trace[0].view[0], Math.round(Math.PI / 8 * 1e6) / 1e6, 'a move with no press does nothing');
  assert.equal(trace[1].picked, 'frame');
  assert.equal(trace[2], 0, 'the press stopped the animation, which asks no more frame');
  assert.ok(trace[3].view[0] < Math.PI / 8 - 0.3, 'the yaw goes down by 0.02 for each pixel to the right');
  assert.equal(trace[5].view[1], 0, 'the pitch of a model that cannot be deformed stops at 0');
  assert.equal(trace[7].picked, null);
});

test('a visible document keeps the animation, a hidden one stops it', () => {
  const trace = both((make) => {
    const component = make(true);
    component.startRotationAnimation();
    Rig.documentEvents.fire('visibilitychange', {});
    const visible = Rig.state.frames.length;
    page.document.visibilityState = 'hidden';
    Rig.documentEvents.fire('visibilitychange', {});
    page.clock.now += 100;
    const frame = Rig.state.frames.splice(0)[0];
    frame();
    const hidden = Rig.state.frames.length;
    component.dispose();
    return { visible, hidden };
  });
  assert.deepEqual(trace, { visible: 1, hidden: 0 });
});

test('a finger turns the view, two fingers zoom it, and a lifted finger ends the drag', () => {
  const trace = both((make) => {
    const parts = {};
    Rig.models.root = modelRoot('hinge', parts);
    const component = make(true);
    component.setModel(url('piece'), 0, null, 100, 20, 100);
    component.canvas3D.shape = parts.frame;
    const element = component.canvas3D.element;
    const touch = (x, y) => ({ clientX: x, clientY: y });
    const event = (...touches) => ({ targetTouches: touches, prevented: 0, preventDefault() { this.prevented++; } });
    const steps = [];
    const one = event(touch(50, 60));
    element.fire('touchstart', one);
    steps.push(dump(component), one.prevented);
    element.fire('touchmove', event(touch(70, 80)));
    steps.push(dump(component));
    element.fire('touchend', event());
    // two fingers 100 apart that come to 50 apart
    element.fire('touchstart', event(touch(0, 0), touch(100, 0)));
    element.fire('touchmove', event(touch(0, 0), touch(50, 0)));
    steps.push(dump(component).view[2]);
    element.fire('touchmove', event(touch(0, 0), touch(400, 0)));
    steps.push(dump(component).view[2]);
    // three fingers do nothing
    element.fire('touchstart', event(touch(0, 0), touch(1, 1), touch(2, 2)));
    element.fire('touchmove', event(touch(0, 0), touch(1, 1), touch(2, 2)));
    steps.push(dump(component).view);
    // a finger moves with no press: it drags (the base does not check), a mouse drag after the end of touch does not
    element.fire('touchend', event());
    return steps;
  });
  assert.equal(trace[1], 1, 'the touch default is prevented');
  assert.equal(trace[0].picked, 'frame');
  assert.equal(trace[3], 1.3, 'two fingers coming together (100 to 50 apart) double the scale, to the limit');
  assert.equal(trace[4], 0.5, 'then apart (50 to 400) divide it by 8, to the other limit');
});

test('pointer events (Internet Explorer and the legacy Edge) drive the same actions: a mouse pointer as a mouse, pointers of touch as the fingers', () => {
  const trace = both((make) => {
    Rig.state.ie = true;
    page.PointerEvent = function PointerEvent() {};
    const parts = {};
    Rig.models.root = modelRoot('hinge', parts);
    const component = make(true);
    component.setModel(url('piece'), 0, null, 100, 20, 100);
    component.canvas3D.shape = parts.frame;
    const element = component.canvas3D.element;
    const pointer = (type, id, x, y, extra = {}) => ({ pointerType: type, pointerId: id, clientX: x, clientY: y, altKey: false, prevented: 0, stopPropagation() {}, preventDefault() { this.prevented++; }, ...extra });
    const steps = [];
    // a mouse: pressed, moved, released
    element.fire('pointerdown', pointer('mouse', 1, 50, 60));
    element.fire('mousedown', pointer('mouse', 1, 50, 60));
    Rig.windowEvents.fire('pointermove', pointer('mouse', 1, 70, 80));
    steps.push(dump(component));
    Rig.windowEvents.fire('pointerup', pointer('mouse', 1, 70, 80));
    Rig.windowEvents.fire('pointermove', pointer('mouse', 1, 90, 100));
    steps.push(dump(component).view);
    // a touch: one finger turns, a second finger comes (the fingers are listed by pointer), and ends one after the other
    element.fire('pointerdown', pointer('touch', 7, 50, 60));
    Rig.windowEvents.fire('pointermove', pointer('touch', 7, 60, 70));
    steps.push(dump(component).view);
    element.fire('pointerdown', pointer('touch', 3, 150, 60));
    Rig.windowEvents.fire('pointermove', pointer('touch', 3, 250, 60));
    steps.push(dump(component).view);
    Rig.windowEvents.fire('pointerup', pointer('touch', 3, 250, 60));
    Rig.windowEvents.fire('pointerup', pointer('touch', 7, 60, 70));
    Rig.windowEvents.fire('pointermove', pointer('touch', 7, 70, 80));
    steps.push(dump(component).view);
    component.dispose();
    return steps;
  });
  assert.equal(trace[0].view[0] < Math.PI / 8, true);
  assert.equal(trace[1].length, 3);
});

// ---- a hinge, a rail and a ball dragged

/** Presses on `part` of a preview that can transform its model, then moves the pointer along `path` (and an alt move), and returns what each step left. */
function drag(kind, partName, path, { arrange = () => {}, order = 'frame-first' } = {}) {
  return both((make) => {
    const parts = {};
    Rig.models.root = modelRoot(kind, parts, (root) => {
      if (order === 'skip') {
        // a transform group before the hinge's: the pivot is the node before both
        const other = new page.TransformGroup3D(mat4.create());
        other.addChild(new page.Box3D(5, 5, 5, new page.Appearance3D('other')));
        root.addChild(other);
      }
    });
    const component = make(true, true);
    component.setModel(url('piece'), 0, null, 100, 20, 100);
    if (order === 'first') {
      // the group is the first child of its parent: it has no pivot node
      const group = parts.group;
      const parent = group.getParent();
      parent.removeChild(group);
      parent.insertChild(group, 0);
    }
    if (order === 'skip') {
      // the transform groups, the other and the hinge, in this order, after the frame
      const group = parts.group;
      const parent = group.getParent();
      parent.removeChild(group);
      parent.addChild(group);
    }
    arrange(component, parts);
    component.canvas3D.shape = parts[partName];
    const read = () => { const m = new Float32Array(16); parts.group.getTransform(m); return Array.from(m, round); };
    const steps = [];
    steps.push(tryOrName(() => press(component, 60, 70)), dump(component), read());
    for (const [x, y, extra] of path) {
      steps.push(tryOrName(() => move(x, y, extra)), dump(component), read());
    }
    release();
    return steps;
  });
}

const PATH = [[80, 90], [30, 20], [90, 100, { altKey: true }], [95, 40]];

test('a hinge turns around its pivot when it is dragged: the group, the piece\'s size and its transformations follow the pointer', () => {
  const steps = drag('hinge', 'door', PATH);
  // the transformation of the hinge's group is in the piece's list, by its name without the suffix
  const last = steps[steps.length - 2];
  assert.deepEqual(last.transformations.map(([name]) => name), [`${page.ModelManager.HINGE_PREFIX}door`]);
  assert.equal(steps[0], undefined, 'a press on the door raises nothing');
  assert.notDeepEqual(steps[2], steps[steps.length - 1], 'the door moved');
});

test('a rail slides along its largest dimension when it is dragged', () => {
  const steps = drag('rail', 'door', PATH);
  assert.deepEqual(steps[steps.length - 2].transformations.map(([name]) => name), [`${page.ModelManager.RAIL_PREFIX}drawer`]);
});

test('a ball (any other deformable group) turns in the plane of the screen when it is dragged, as the view is turned', () => {
  const steps = drag('ball', 'door', PATH);
  assert.deepEqual(steps[steps.length - 2].transformations.map(([name]) => name), [`${page.ModelManager.BALL_PREFIX}head`]);
});

test('every way the model is turned at the screen reaches the right axis: the drag after a view turned about each axis', () => {
  const turns = [[0, 0], [Math.PI / 2, 0], [-Math.PI / 2, -0.4], [Math.PI, -0.7], [2, -0.2]];
  for (const kind of ['hinge', 'rail']) {
    for (const [yaw, pitch] of turns) {
      for (const [width, height, depth] of [[40, 80, 5], [80, 40, 5], [5, 40, 80], [40, 40, 40]]) {
        const steps = both((make) => {
          const parts = {};
          Rig.models.root = () => {
            const root = modelRoot(kind, parts)();
            // the door of the size this case wants (a box is described by its half sides)
            parts.group.removeChild(parts.door);
            parts.door = new page.Box3D(width, height, depth, new page.Appearance3D('door'));
            parts.group.addChild(parts.door);
            return root;
          };
          const component = make(true, true);
          component.setModel(url('piece'), 0, null, 100, 20, 100);
          component.setViewYaw(yaw);
          component.setViewPitch(pitch);
          component.canvas3D.shape = parts.door;
          press(component, 60, 70);
          move(70, 90);
          move(40, 95);
          release();
          return dump(component);
        });
        assert.ok(steps.transformations.length === 1, `${kind} ${yaw} ${pitch} ${width}x${height}x${depth}`);
      }
    }
  }
});

test('a drag of a part whose group has no pivot node before it, or only transform groups, or a pivot of no name, moves nothing or throws as the base did', () => {
  const first = drag('hinge', 'door', PATH, { order: 'first' });
  assert.equal(first[first.length - 2].transformations, null, 'with no pivot node the drag turns the view of the model instead');
  const skipping = drag('hinge', 'door', PATH, { order: 'skip' });
  assert.equal(skipping[skipping.length - 2].transformations.length, 1, 'transform groups before the hinge are skipped to find the pivot node');
  // a part picked under the model's own transform group, which has no name
  const frame = drag('hinge', 'frame', PATH);
  assert.ok(frame.length > 0);
});

test('a drag that cannot find the model\'s root, its transforms or a name throws the errors the base threw', () => {
  const trace = both((make) => {
    const parts = {};
    // the content is on no group of the model: the model root is not found
    Rig.models.tag = false;
    Rig.models.root = modelRoot('hinge', parts);
    const component = make(true, true);
    component.setModel(url('piece'), 0, null, 100, 20, 100);
    component.canvas3D.shape = parts.door;
    // no node above the door holds the content: the model root is not found
    for (let node = parts.door; node != null; node = node.getParent()) node.setUserData(null);
    const errors = [tryOrName(() => press(component, 60, 70))];
    // the content is on the scene, above the model's node: the transform between them cannot be made
    component.canvas3D.scene.setUserData(url('scene'));
    errors.push(tryOrName(() => press(component, 60, 70)));
    component.canvas3D.scene.setUserData(null);
    // a shape under a transform group that is the scene itself: no group above it
    const rootGroup = new page.TransformGroup3D(mat4.create());
    const modelGroup = new page.TransformGroup3D(mat4.create());
    modelGroup.addChild(new page.Group3D());
    rootGroup.addChild(modelGroup);
    const loose = new page.Box3D(1, 1, 1, new page.Appearance3D('loose'));
    rootGroup.addChild(loose);
    component.canvas3D.scene = rootGroup;
    component.canvas3D.shape = loose;
    errors.push(tryOrName(() => press(component, 60, 70)));
    // a transform group with no name, after a node that could be its pivot
    const unnamed = new page.TransformGroup3D(mat4.create());
    const inside = new page.Box3D(1, 1, 1, new page.Appearance3D('inside'));
    unnamed.addChild(inside);
    const holder = new page.Group3D();
    holder.addChild(new page.Box3D(1, 1, 1, new page.Appearance3D('before')));
    holder.addChild(unnamed);
    const scene = new page.BranchGroup3D();
    const modelTransform = new page.TransformGroup3D(mat4.create());
    modelTransform.addChild(holder);
    scene.addChild(modelTransform);
    component.canvas3D.scene = scene;
    component.canvas3D.shape = inside;
    errors.push(tryOrName(() => press(component, 60, 70)));
    return errors;
  });
  assert.deepEqual(trace, ['threw TypeError', 'threw Error', 'threw TypeError', 'threw TypeError']);
});

test('a scene whose model group is empty while a piece is shown carries on when its transformations are preset or reset, as the base did (the bounds of no node are those of an empty group)', () => {
  const trace = both((make) => {
    Rig.models.root = modelRoot('hinge');
    const component = make(true);
    component.setModel(url('piece'), 0, null, 100, 20, 100);
    const empty = new page.BranchGroup3D();
    empty.addChild(new page.TransformGroup3D(mat4.create()));
    component.canvas3D.scene = empty;
    const before = dump(component);
    const hinge = new page.Transformation(`${page.ModelManager.HINGE_PREFIX}door`, [[1, 0, 0, 3], [0, 1, 0, 0], [0, 0, 1, 0]]);
    return [before, tryOrName(() => component.setPresetModelTransformations([hinge])), dump(component), tryOrName(() => component.resetModelTransformations()), dump(component)];
  });
  assert.equal(trace[1], undefined);
  assert.equal(trace[3], undefined);
});

test('a hinge whose matrix to the model has no inverse: the press goes on and each move throws a TypeError, as in the base (the matrix back to the origin was null)', () => {
  const trace = both((make) => {
    const parts = {};
    Rig.models.root = () => {
      const root = new page.TransformGroup3D(Float32Array.of(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1));
      const inner = modelRoot('hinge', parts)();
      inner.getChildren().slice().forEach((child) => { inner.removeChild(child); root.addChild(child); });
      return root;
    };
    const component = make(true, true);
    component.setModel(url('piece'), 0, null, 100, 20, 100);
    component.canvas3D.shape = parts.door;
    const steps = [tryOrName(() => press(component, 60, 70))];
    steps.push(tryOrName(() => move(80, 90)), tryOrName(() => move(30, 20)), dump(component).view);
    release();
    return steps;
  });
  assert.deepEqual(trace.slice(0, 3), [undefined, 'threw TypeError', 'threw TypeError']);
});

test('a press that finds no model node does not pick, a shape with no material picks none, and a move of a model with no node is only remembered', () => {
  const trace = both((make) => {
    const parts = {};
    Rig.models.root = modelRoot('hinge', parts);
    const component = make(true, true);
    component.setModel(url('piece'), 0, null, 100, 20, 100);
    const steps = [];
    // a shape with no material
    component.canvas3D.shape = parts.door;
    parts.door.getAppearance().setName(null);
    press(component, 60, 70);
    steps.push(dump(component).picked);
    // a scene with a group of the model but nothing in it
    const empty = new page.BranchGroup3D();
    empty.addChild(new page.TransformGroup3D(mat4.create()));
    component.canvas3D.scene = empty;
    component.canvas3D.shape = parts.door;
    press(component, 60, 70);
    steps.push(dump(component).view);
    return steps;
  });
  assert.equal(trace[0], null);
});

test('a flag given as false shows no back face', () => {
  const trace = both((make) => {
    Rig.models.root = modelRoot(null);
    const component = make(false);
    component.setModel(url('flag'), false, null, 10, 10, 10);
    return component.previewedPiece.getModelFlags();
  });
  assert.equal(trace, 0);
});
