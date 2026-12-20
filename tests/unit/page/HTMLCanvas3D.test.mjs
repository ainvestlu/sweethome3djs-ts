// HTMLCanvas3D (sh3djs/src/three/HTMLCanvas3D.ts: the 3D view's canvas, drawn by Three.js on WebGL 2; the plan "The 3D drawing on Three.js", Task 4, steps 1 to 3), against the base's drawing,
// `git show 841d2e0e:sh3djs/src/HTMLCanvas3D.js` (cited HC3D:<line>; the file is kept as the class BaseHTMLCanvas3D, tests/unit/fixtures/BaseHTMLCanvas3D.js, which gives the base's own matrices here):
// the constructor and its context (HC3D:31-47), the size of the viewport (345-377), the scene and its progress (381-414), `repaint` (1373-1390), the two passes of `drawScene` (1050-1182: the clear colour of
// the canvas's CSS background, the background drawn with the planes 0.001 and 1 from the centre, the depth cleared, the scene, the transparent shapes from the farthest to the closest by the centre of their
// bounds, 1139-1158), `getVirtualWorldToImageTransform` (1396-1410), `getImage` (1438-1458), `clear` (1466-1495) and `getClosestShapeAt` (1542-1626).
// There is no WebGL in Node: the renderer is a recording one (HTMLCanvas3D.createRenderer, the seam of the class), the canvas and its context are fakes. What Three.js does with the real context is the e2e suite's
// (tests/e2e/scene-pixels.spec.ts, scene-picking.spec.ts, scene-context.spec.ts, model-canvases.spec.ts).
// Ours (rulings T3-T4-n, the report of the task): the pick crops the projection by hand instead of `camera.setViewOffset` (which computes the matrix from fov, near and far and cannot hold the base's orthographic
// projection); `clear()` makes the renderer again, because the base's `clear()` left the instance usable (ModelPreviewComponent.js:544 sets a scene again after it).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { loadCore } from '../support/core.mjs';

const BASE_FIXTURE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'fixtures', 'BaseHTMLCanvas3D.js');

/** The fakes of a page: a canvas (its sizes, its listeners, its computed style), a WebGL 2 context, the frames and timers the test runs by hand. */
class FakeCanvas {
  constructor(page, { width = 400, height = 300, bounds = { left: 10, top: 20, width: 400, height: 300 } } = {}) {
    this.width = width;
    this.height = height;
    this.bounds = { ...bounds, right: bounds.left + bounds.width, bottom: bounds.top + bounds.height };
    this.style = { backgroundColor: '' };
    this.computed = '';
    this.requested = [];
    this.listeners = [];
    this.contextLost = false;
    this.gl = { DEPTH_BITS: 'DEPTH_BITS', getParameter: (name) => (name === 'DEPTH_BITS' ? 24 : 'other'), isContextLost: () => this.contextLost };
    this.available = true;
    this.page = page;
    this.dataUrl = 'data:image/png;base64,AAAA';
    this.dataUrls = 0;
  }
  getContext(type) { this.requested.push(type); return type === 'webgl2' && this.available ? this.gl : null; }
  getBoundingClientRect() { return this.bounds; }
  addEventListener(type, listener) { this.listeners.push([type, listener]); }
  removeEventListener(type, listener) { this.listeners = this.listeners.filter(([t, l]) => t !== type || l !== listener); }
  toDataURL() { this.dataUrls++; return this.dataUrl; }
  resize(width, height) { this.bounds = { ...this.bounds, width, height, right: this.bounds.left + width, bottom: this.bounds.top + height }; }
}

/** A renderer that records what it is told, in `calls` (a snapshot of the cameras and of the materials of the scene at each `render`), and answers a read of pixels with `pixel`. */
function recordingRenderer(page, record) {
  const renderer = {
    autoClear: true, outputColorSpace: 'srgb', opaqueSort: null, transparentSort: null, pixel: [255, 255, 255, 255], disposed: 0, calls: record,
    setSize(width, height, updateStyle) { record.push(['setSize', width, height, updateStyle]); },
    setClearColor(color, alpha) { record.push(['setClearColor', color.isColor ? [color.r, color.g, color.b] : color, alpha]); },
    clear(color, depth, stencil) { record.push(['clear', color, depth, stencil]); },
    clearDepth() { record.push(['clearDepth']); },
    render(scene, camera) {
      const materials = [];
      // what the real renderer does before it draws an object: the object's onBeforeRender (the pick sets its colour there), then the material is read
      scene.traverse((o) => {
        if (!(o.isMesh || o.isLineSegments)) return;
        if (o.visible) o.onBeforeRender(renderer, scene, camera, o.geometry, o.material, null);
        const colour = o.material.isShaderMaterial ? o.material.uniforms.color.value : o.material.color;
        materials.push({ type: o.material.type, color: colour.getHex(page.Three.LinearSRGBColorSpace), side: o.material.side, transparent: o.material.transparent, visible: o.material.visible, shown: o.visible, material: o.material });
      });
      record.push(['render', scene, Array.from(camera.projectionMatrix.elements), Array.from(camera.matrixWorld.elements), Array.from(camera.matrixWorldInverse.elements), materials]);
    },
    setRenderTarget(target) { record.push(['setRenderTarget', target]); },
    readRenderTargetPixels(target, x, y, width, height, buffer) { record.push(['read', target, x, y, width, height]); buffer.set(renderer.pixel); },
    setOpaqueSort(sort) { renderer.opaqueSort = sort; },
    setTransparentSort(sort) { renderer.transparentSort = sort; },
    dispose() { renderer.disposed++; record.push(['dispose']); },
  };
  return renderer;
}

/** A page with the fakes, and what the test needs to run its frames and timers. */
function setup(options = {}) {
  const frames = [];
  const timers = [];
  const renderers = [];
  const env = { image: { width: 0 } };
  let canvas = null;
  const page = loadCore({
    three: true,
    prepare: (context) => {
      context.HTMLCanvasElement = FakeCanvas;
      context.requestAnimationFrame = (callback) => { frames.push(callback); return frames.length; };
      context.setTimeout = (callback, delay) => { assert.equal(delay, 0); timers.push(callback); return timers.length; };
      context.getComputedStyle = (element) => ({ backgroundColor: element.computed });
      context.Image = class { constructor() { this.listeners = []; this.width = env.image.width; } addEventListener(type, l) { this.listeners.push([type, l]); } removeEventListener(type, l) { this.listeners = this.listeners.filter(([t, x]) => t !== type || x !== l); } };
      context.document = { getElementById: (id) => (id === 'view' ? canvas : null) };
    },
  });
  vm.runInContext(fs.readFileSync(BASE_FIXTURE, 'utf8'), page, { filename: BASE_FIXTURE });
  canvas = new FakeCanvas(page, options);
  const record = [];
  const realFactory = page.HTMLCanvas3D.createRenderer;
  if (options.realFactory !== true) page.HTMLCanvas3D.createRenderer = (c, gl) => {
    assert.equal(c, canvas);
    assert.equal(gl, canvas.gl);
    const renderer = recordingRenderer(page, record);
    renderers.push(renderer);
    return renderer;
  };
  const runFrames = () => { const run = frames.splice(0); run.forEach((f) => f()); return run.length; };
  const runTimers = () => { const run = timers.splice(0); run.forEach((f) => f()); return run.length; };
  return Object.assign(env, { page, canvas, record, renderers, frames, timers, runFrames, runTimers, realFactory, last: () => renderers[renderers.length - 1] });
}

const names = (record) => record.map((call) => call[0]);
const near = (actual, expected, message = '') => {
  assert.equal(actual.length, expected.length, message);
  actual.forEach((v, i) => assert.ok(Math.abs(v - expected[i]) < 1e-5, `${message}: ${Array.from(actual)} != ${Array.from(expected)}`));
};
const VERTICES = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0]];
const NORMALS = [[0, 0, 1], [0, 1, 0]];

/** A scene of the page: lights, shapes, as the helpers say. */
function sceneKit(page) {
  const { Appearance3D, IndexedTriangleArray3D, IndexedLineArray3D, Shape3D, BranchGroup3D, TransformGroup3D, Group3D, Background3D, AmbientLight3D, DirectionalLight3D } = page;
  const triangles = (vertices = VERTICES) => new IndexedTriangleArray3D(vertices, [0, 1, 2], undefined, undefined, NORMALS, [0, 0, 0]);
  const lines = () => new IndexedLineArray3D(VERTICES, [0, 1]);
  const shape = (appearance = new Appearance3D(), ...geometries) => { const node = new Shape3D(null, appearance); geometries.forEach((g) => node.addGeometry(g)); return node; };
  const branch = (...children) => { const group = new BranchGroup3D(); children.forEach((c) => group.addChild(c)); return group; };
  const moved = (x, y, z, ...children) => { const group = new TransformGroup3D([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]); children.forEach((c) => group.addChild(c)); return group; };
  return { Appearance3D, Shape3D, Group3D, Background3D, AmbientLight3D, DirectionalLight3D, triangles, lines, shape, branch, moved };
}

const identity = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const baseTransform = (page, canvas3D, fields, aspect) => {
  const base = Object.create(page.BaseHTMLCanvas3D.prototype);
  Object.assign(base, { fieldOfView: canvas3D.fieldOfView, viewportWidth: 400, viewportHeight: 300, projectionPolicy: 1, frontClipDistance: 0.1, backClipDistance: 100 }, fields);
  return Array.from(base.getVirtualWorldToImageTransform(page.mat4.create(), aspect));
};

// --- The constructor ------------------------------------------------------------------------------------------------------------------------------------------------------------

test('the canvas is found by its id or given; the context asked is WebGL 2 alone, and without it the constructor throws "No WebGL" (HC3D:36-47)', () => {
  const { page, canvas, record, last } = setup();
  const view = new page.HTMLCanvas3D('view');
  assert.equal(view.getHTMLElement(), canvas);
  assert.deepEqual(canvas.requested, ['webgl2']);
  assert.equal(last().autoClear, false, 'the passes clear by hand');
  assert.equal(last().outputColorSpace, page.Three.LinearSRGBColorSpace, 'no conversion of the colours');
  assert.equal(typeof last().opaqueSort, 'function');
  assert.equal(typeof last().transparentSort, 'function');
  assert.deepEqual(record.filter((c) => c[0] === 'setSize'), [['setSize', 400, 300, false]]);
  assert.equal(new page.HTMLCanvas3D(canvas, true).getHTMLElement(), canvas);
  canvas.available = false;
  assert.throws(() => new page.HTMLCanvas3D(canvas), (error) => error === 'No WebGL');
  canvas.available = true;
  assert.throws(() => new page.HTMLCanvas3D('nothing'), /No canvas/);
  assert.equal(view.getDepthBits(), 24);
  canvas.gl.getParameter = () => 'not a number';
  assert.equal(view.getDepthBits(), 0);
  assert.equal(page.HTMLCanvas3D.PARALLEL_PROJECTION, 0);
  assert.equal(page.HTMLCanvas3D.PERSPECTIVE_PROJECTION, 1);
});

test('the real renderer is Three.js\'s, made on the canvas and its context, which keeps the browser\'s default attributes', () => {
  const { page, canvas } = setup({ realFactory: true });
  const made = [];
  // the page's `Three` is a namespace of getters: the view reads it again at each use, so a copy with the fake class replaces it
  page.Three = Object.assign(Object.create(null), page.Three, { WebGLRenderer: function (parameters) { made.push(parameters); return { autoClear: true, setSize() {}, setOpaqueSort() {}, setTransparentSort() {} }; } });
  const view = new page.HTMLCanvas3D('view');
  assert.equal(made.length, 1);
  assert.deepEqual(Object.keys(made[0]).sort(), ['canvas', 'context']);
  assert.equal(made[0].canvas, canvas);
  assert.equal(made[0].context, canvas.gl);
  assert.equal(canvas.requested.length, 1);
  assert.ok(view);
});

// --- The viewport --------------------------------------------------------------------------------------------------------------------------------------------------------------

test('the viewport follows the canvas\'s bounds, the canvas\'s own size when they are empty (offscreen or hidden), and a repaint is asked when a visible canvas changed size (HC3D:345-377)', () => {
  const { page, canvas, record, runFrames } = setup();
  const view = new page.HTMLCanvas3D('view');
  assert.equal(runFrames(), 1, 'the constructor asked a frame');
  record.length = 0;
  view.updateViewportSize();
  assert.deepEqual(record, [], 'same size: nothing');
  canvas.resize(500, 250);
  view.updateViewportSize();
  assert.deepEqual(record, [['setSize', 500, 250, false]]);
  assert.equal(runFrames(), 1);
  canvas.resize(0, 0);
  canvas.width = 320;
  canvas.height = 240;
  record.length = 0;
  view.updateViewportSize();
  assert.deepEqual(record, [['setSize', 320, 240, false]]);
  assert.equal(runFrames(), 0, 'a canvas with no size asks no frame');
  near(view.getVirtualWorldToImageTransform(page.mat4.create()), baseTransform(page, view, { viewportWidth: 320, viewportHeight: 240 }));
});

test('fix round 1, finding 2: a canvas whose bounds are fractional gets the size the browser gives the canvas, truncated, not the rounded one (HC3D:366-367, 1051): Three.js\'s setSize floors the canvas but rounds the viewport', () => {
  const { canvas, record, page } = setup();
  const view = new page.HTMLCanvas3D('view');
  record.length = 0;
  canvas.resize(400.6, 300.7);
  view.updateViewportSize();
  assert.deepEqual(record, [['setSize', 400, 300, false]]);
  record.length = 0;
  canvas.resize(401.5, 300.5);
  view.updateViewportSize();
  assert.deepEqual(record, [['setSize', 401, 300, false]]);
});

// --- Repaints and frames ----------------------------------------------------------------------------------------------------------------------------------------------------

test('a frame for any number of repaints, none offscreen (HC3D:1373-1390), and one setter that changes nothing asks nothing', () => {
  const { page, canvas, record, runFrames, frames } = setup();
  const view = new page.HTMLCanvas3D('view');
  runFrames();
  record.length = 0;
  view.repaint();
  view.repaint();
  view.setFieldOfView(1);
  view.setFrontClipDistance(1);
  view.setBackClipDistance(10);
  assert.equal(frames.length, 1);
  assert.equal(runFrames(), 1);
  assert.deepEqual(names(record), ['setClearColor', 'clear']);
  view.setFieldOfView(1);
  view.setFrontClipDistance(1);
  view.setBackClipDistance(10);
  assert.equal(frames.length, 0);
  view.repaint();
  assert.equal(runFrames(), 1, 'a new frame after the drawn one');
  const view2 = new page.HTMLCanvas3D(canvas, true);
  view2.repaint();
  view2.repaint();
  assert.equal(frames.length, 0, 'an offscreen view asks none, though its viewport was set and repaint was asked twice');
});

test('the camera of the view is the one the view platform gives: the setter keeps the transformation it was given and repaints when it is another one (HC3D:326-340)', () => {
  const { page, runFrames } = setup();
  const view = new page.HTMLCanvas3D('view');
  runFrames();
  near(view.getViewPlatformTransform(new Float32Array(16)), identity());
  const t = Float32Array.of(0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, 0, 5, 6, 7, 1);
  view.setViewPlatformTransform(t);
  assert.equal(runFrames(), 1);
  view.setViewPlatformTransform(t);
  assert.equal(runFrames(), 0);
  const out = new Float32Array(16);
  assert.equal(view.getViewPlatformTransform(out), out);
  near(out, Array.from(t));
  t[12] = 9;
  view.setViewPlatformTransform(t);
  assert.equal(runFrames(), 0, 'the same array again, even changed: the base compared the references');
  near(view.getViewPlatformTransform(out), Array.from(t));
});

// --- The two passes ----------------------------------------------------------------------------------------------------------------------------------------------------------------

test('a frame without scene clears colour and depth to the background of the canvas: its computed CSS colour, else its style, divided by 256 as the base did, alpha as it is (HC3D:1050-1060)', () => {
  const { page, canvas, record, runFrames } = setup();
  const view = new page.HTMLCanvas3D('view');
  runFrames();
  const cleared = (computed, style = '') => {
    canvas.computed = computed;
    canvas.style.backgroundColor = style;
    record.length = 0;
    view.repaint();
    runFrames();
    assert.deepEqual(names(record), ['setClearColor', 'clear']);
    assert.deepEqual(record[1], ['clear', true, true, false]);
    return [Array.from(record[0][1]), record[0][2]];
  };
  assert.deepEqual(cleared('rgb(204, 102, 0)'), [[204 / 256, 102 / 256, 0], 1]);
  assert.deepEqual(cleared('rgba(0, 0, 0, 0)'), [[0, 0, 0], 0]);
  assert.deepEqual(cleared('rgba(255, 0, 128, 0.5)'), [[255 / 256, 0, 128 / 256], 0.5]);
  assert.deepEqual(cleared('', 'rgba(0, 0, 0, 0)'), [[0, 0, 0], 0], 'a detached canvas has no computed style: the style it was given');
  assert.deepEqual(cleared('', ''), [[0, 0, 0], 1], 'nothing: opaque black');
  assert.deepEqual(cleared('rgb(1 2 3 / 0.25)'), [[1 / 256, 2 / 256, 3 / 256], 0.25], 'the space separated form');
});

for (const [policy, label] of [[1, 'perspective'], [0, 'parallel']]) {
  test(`${label}: the background is drawn first with the planes 0.001 and 1 from the centre of the view, the depth is cleared, then the scene with the base's projection (HC3D:1100-1140)`, () => {
    const { page, record, runFrames, runTimers } = setup();
    const kit = sceneKit(page);
    const view = new page.HTMLCanvas3D('view');
    const turned = Float32Array.of(0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, 0, 30, 40, 50, 1);
    view.setViewPlatformTransform(turned);
    view.setProjectionPolicy(policy);
    view.setFieldOfView(1.2);
    view.setFrontClipDistance(5);
    view.setBackClipDistance(500);
    view.setScene(kit.branch(kit.shape(new kit.Appearance3D(), kit.triangles()), new kit.Background3D(kit.branch(kit.shape(new kit.Appearance3D(), kit.triangles())))));
    runFrames();
    record.length = 0;
    runTimers();
    assert.deepEqual(names(record), ['setClearColor', 'clear', 'render', 'clearDepth', 'render']);
    const [, backgroundScene, backgroundProjection, backgroundView, backgroundInverse] = record[2];
    const [, scene, sceneProjection, sceneView, sceneInverse] = record[4];
    assert.equal(backgroundScene, view.threeScene.background);
    assert.equal(scene, view.threeScene.scene);
    // the planes of the background are the base's 0.001 and 1: the matrices of the base's own method with those planes
    near(backgroundProjection, baseTransform(page, view, { frontClipDistance: 0.001, backClipDistance: 1, viewportWidth: 400, viewportHeight: 300, projectionPolicy: policy }), 'background projection');
    near(sceneProjection, baseTransform(page, view, { frontClipDistance: 5, backClipDistance: 500, projectionPolicy: policy }), 'scene projection');
    near(backgroundView, [0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 0, 1], 'background view: the rotation, no translation');
    near(sceneView, Array.from(turned), 'scene view');
    const inverse = page.mat4.invert(page.mat4.create(), turned);
    near(sceneInverse, Array.from(inverse), 'scene view inverse');
    const noTranslation = page.mat4.clone(turned);
    noTranslation[12] = noTranslation[13] = noTranslation[14] = 0;
    near(backgroundInverse, Array.from(page.mat4.invert(page.mat4.create(), noTranslation)), 'background view inverse');
  });
}

test('the background pass of a perspective view uses the vertical field of view of the viewport as the base computed it (HC3D:1100-1106), ortho is -1 to 1 whatever the aspect', () => {
  const { page, record, runFrames, runTimers } = setup({ width: 200, height: 100, bounds: { left: 0, top: 0, width: 200, height: 100 } });
  const kit = sceneKit(page);
  const view = new page.HTMLCanvas3D('view');
  view.setScene(kit.branch(kit.shape(new kit.Appearance3D(), kit.triangles())));
  runFrames();
  record.length = 0;
  runTimers();
  const expected = page.mat4.perspective(page.mat4.create(), 2 * Math.atan(100 / 200 * Math.tan(view.fieldOfView / 2)), 2, 0.001, 1.0);
  near(record[2][2], Array.from(expected));
  view.setProjectionPolicy(0);
  record.length = 0;
  view.repaint();
  runFrames();
  near(record[2][2], Array.from(page.mat4.ortho(page.mat4.create(), -1, 1, -1, 1, 0.001, 1)));
});

test('a view platform that cannot be inverted draws the background colour and nothing else', () => {
  const { page, record, runFrames, runTimers } = setup();
  const kit = sceneKit(page);
  const view = new page.HTMLCanvas3D('view');
  view.setScene(kit.branch(kit.shape(new kit.Appearance3D(), kit.triangles())));
  view.setViewPlatformTransform(new Float32Array(16));
  runFrames();
  record.length = 0;
  runTimers();
  assert.deepEqual(names(record), ['setClearColor', 'clear']);
});

test('a view platform that cannot be inverted once its translation is dropped has no background pass, and the scene is drawn as it is (the base\'s mat4.invert of the background transform, HC3D:1117-1124)', () => {
  const { page, record, runFrames, runTimers } = setup();
  const kit = sceneKit(page);
  const view = new page.HTMLCanvas3D('view');
  view.setScene(kit.branch(kit.shape(new kit.Appearance3D(), kit.triangles())));
  runFrames();
  // a permutation of the axes with the first row carried by the translation: invertible as it is, singular without its translation
  view.setViewPlatformTransform(Float32Array.of(0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0));
  record.length = 0;
  runTimers();
  assert.deepEqual(names(record), ['setClearColor', 'clear', 'clearDepth', 'render']);
  assert.equal(record[3][1], view.threeScene.scene);
});

// --- setScene --------------------------------------------------------------------------------------------------------------------------------------------------------------------

test('setScene builds the objects, tells the progress, and draws after a timer of 0 ms (HC3D:381-414); the scene is given back by getScene', () => {
  const { page, record, runFrames, runTimers, timers } = setup();
  const kit = sceneKit(page);
  const view = new page.HTMLCanvas3D('view');
  runFrames();
  record.length = 0;
  assert.equal(view.getScene(), null);
  const progress = [];
  const root = kit.branch(kit.shape(new kit.Appearance3D(), kit.triangles()));
  view.setScene(root, (part, info, percentage) => progress.push([part, info, percentage]));
  assert.equal(view.getScene(), root);
  assert.equal(timers.length, 1);
  assert.deepEqual(names(record), [], 'nothing is drawn yet');
  const before = progress.length;
  runTimers();
  assert.deepEqual(progress[progress.length - 1], [page.ModelLoader.BINDING_MODEL, '', 1]);
  assert.equal(progress.length, before + 1);
  assert.deepEqual(names(record), ['setClearColor', 'clear', 'render', 'clearDepth', 'render']);
  view.setScene(root);
  runTimers();
  assert.equal(view.threeScene.scene.children.length > 0, true);
});

test('an offscreen view tells the progress at once and draws nothing until an image is asked for; one image draws the pending frame only once (HC3D:396-402, 1438-1445)', () => {
  const { page, canvas, record, frames, timers } = setup();
  const kit = sceneKit(page);
  const view = new page.HTMLCanvas3D(canvas, true);
  record.length = 0;
  const progress = [];
  view.setScene(kit.branch(kit.shape(new kit.Appearance3D(), kit.triangles())), (part, info, percentage) => progress.push(percentage));
  assert.equal(progress[progress.length - 1], 1);
  assert.equal(timers.length, 0);
  assert.equal(frames.length, 0);
  assert.deepEqual(names(record), []);
  view.setScene(kit.branch(kit.shape(new kit.Appearance3D(), kit.triangles())));
  const first = view.getImage();
  assert.equal(first.src, canvas.dataUrl);
  assert.deepEqual(names(record), ['setClearColor', 'clear', 'render', 'clearDepth', 'render']);
  record.length = 0;
  view.getImage();
  assert.deepEqual(names(record), [], 'nothing changed: the canvas as it is');
  view.repaint();
  view.getImage();
  assert.equal(names(record).filter((n) => n === 'clear').length, 1);
});

// --- Transparent surfaces, in the base's order -------------------------------------------------------------------------------------------------------------------------------------

test('the opaque objects are drawn in the order of the scene and the transparent ones from the farthest to the closest by the centre of their shape\'s bounds, from both sides (HC3D:1139-1160)', () => {
  const { page, last, runFrames, runTimers } = setup();
  const kit = sceneKit(page);
  const pane = (x, z) => {
    const appearance = new kit.Appearance3D();
    appearance.setTransparency(0.5);
    // three panes in line, at their depth z along the line of sight, each a shape of its own bounds
    return kit.moved(x, 0, z, kit.shape(appearance, kit.triangles()));
  };
  const view = new page.HTMLCanvas3D('view');
  const opaque = kit.shape(new kit.Appearance3D(), kit.triangles());
  const near1 = pane(0, -10);
  const middle = pane(0, -20);
  const far1 = pane(0, -30);
  // scene order: the middle, the far and the near pane; two opaque shapes around them
  view.setScene(kit.branch(opaque, middle, far1, near1, kit.shape(new kit.Appearance3D(), kit.triangles())));
  runFrames();
  runTimers();
  const meshes = [];
  view.threeScene.scene.traverse((o) => { if (o.isMesh) meshes.push(o); });
  const items = meshes.map((object) => ({ id: object.id, object }));
  const order = (sorted) => sorted.map((item) => meshes.indexOf(item.object));
  // the view looks down -z from the origin: the farthest has the smallest z in the eye space
  view.viewInverse = page.mat4.create();
  view.zOrders = {};
  assert.deepEqual(order(items.filter((i) => [1, 2, 3].includes(meshes.indexOf(i.object))).sort(last().transparentSort)), [2, 1, 3], 'from the front: the far pane first');
  // from the other side: the view turned to look down +z from z = -40
  const turnedAround = Float32Array.of(-1, 0, 0, 0, 0, 1, 0, 0, 0, 0, -1, 0, 0, 0, -40, 1);
  view.viewInverse = page.mat4.invert(page.mat4.create(), turnedAround);
  view.zOrders = {};
  assert.deepEqual(order(items.filter((i) => [1, 2, 3].includes(meshes.indexOf(i.object))).sort(last().transparentSort)), [3, 1, 2], 'from behind: the pane that is now the far one first');
  // the opaque ones keep the order of the scene whatever their depth
  assert.deepEqual(order(items.slice().reverse().sort(last().opaqueSort)), [0, 1, 2, 3, 4]);
  // two objects with the same depth (the geometries of one shape) keep the order of the scene
  const same = [items[2], items[2]];
  assert.equal(last().transparentSort(same[0], same[1]), 0);
  assert.ok(last().transparentSort({ id: 5, object: meshes[2] }, { id: 9, object: meshes[2] }) < 0);
});

test('the transparent order of a frame is computed with the view of that frame, once for each object', () => {
  const { page, last, runFrames, runTimers, record } = setup();
  const kit = sceneKit(page);
  const view = new page.HTMLCanvas3D('view');
  const appearance = new kit.Appearance3D();
  appearance.setTransparency(0.5);
  const one = kit.moved(0, 0, -10, kit.shape(appearance, kit.triangles()));
  const two = kit.moved(0, 0, -20, kit.shape(appearance, kit.triangles()));
  view.setScene(kit.branch(one, two));
  runFrames();
  runTimers();
  const meshes = [];
  view.threeScene.scene.traverse((o) => { if (o.isMesh) meshes.push(o); });
  // a render of the recording renderer calls the sort of the frame being drawn, as Three.js's does: the order follows the view platform of that frame
  const sortAtFrame = (transform) => {
    view.setViewPlatformTransform(transform);
    const original = last().render;
    let result = null;
    last().render = (scene, camera) => {
      original(scene, camera);
      if (scene === view.threeScene.scene) {
        result = meshes.map((object) => ({ id: object.id, object })).sort(last().transparentSort).map((item) => meshes.indexOf(item.object));
      }
    };
    view.repaint();
    runFrames();
    last().render = original;
    return result;
  };
  assert.deepEqual(sortAtFrame(Float32Array.of(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1)), [1, 0]);
  assert.deepEqual(sortAtFrame(Float32Array.of(-1, 0, 0, 0, 0, 1, 0, 0, 0, 0, -1, 0, 0, 0, -40, 1)), [0, 1]);
  assert.ok(record.length > 0);
});

// --- Picking ---------------------------------------------------------------------------------------------------------------------------------------------------------------------

/** A view of three shapes (a mesh, a line, a mesh drawn on both sides) with the pixel the recording renderer will answer. */
function pickingView({ hidden = false } = {}) {
  const env = setup();
  const kit = sceneKit(env.page);
  const view = new env.page.HTMLCanvas3D('view');
  env.runFrames();
  const unpickable = kit.shape(new kit.Appearance3D(), kit.triangles());
  unpickable.setPickable(false);
  const both = new kit.Appearance3D();
  both.setCullFace(env.page.Appearance3D.CULL_NONE);
  const front = new kit.Appearance3D();
  front.setCullFace(env.page.Appearance3D.CULL_FRONT);
  const invisible = new kit.Appearance3D();
  invisible.setVisible(false);
  const nodes = [kit.shape(new kit.Appearance3D(), kit.triangles()), kit.shape(new kit.Appearance3D(), kit.lines()), unpickable, kit.shape(both, kit.triangles()), kit.shape(front, kit.triangles()),
    kit.shape(invisible, kit.triangles())];
  view.setScene(kit.branch(...nodes));
  env.runTimers();
  env.record.length = 0;
  return { ...env, kit, view, nodes, hidden };
}
const colorOf = (index) => ((index >>> 16) & 0xFF) * 65536 + ((index >>> 8) & 0xFF) * 256 + (index & 0xFF);

test('a pick draws the visible pickable objects, each in the flat colour of its number, into a target of one pixel, reads it and gives the shape of that number (HC3D:1542-1626)', () => {
  const { page, view, nodes, record, last } = pickingView();
  last().pixel = [0, 0, 2, 255];
  const picked = view.getClosestShapeAt(10 + 200, 20 + 150);
  assert.equal(picked, nodes[3], 'colour 2 is the third visible pickable one (the unpickable and the invisible are not numbered): the shape drawn on both sides');
  assert.deepEqual(names(record), ['setRenderTarget', 'setClearColor', 'clear', 'render', 'read', 'setRenderTarget']);
  const target = record[0][1];
  assert.equal(target.width, 1);
  assert.equal(target.height, 1);
  assert.equal(target.depthBuffer, true);
  assert.deepEqual(record[1], ['setClearColor', 0xFFFFFF, 1]);
  assert.deepEqual(record[2], ['clear', true, true, false]);
  assert.equal(record[3][1], view.threeScene.scene, 'the scene, not the background');
  const flat = record[3][5];
  assert.equal(flat.length, 6);
  const visible = [0, 1, 3, 4];
  visible.forEach((nodeIndex, index) => {
    const material = flat[nodeIndex];
    assert.equal(material.color, colorOf(index), `object ${nodeIndex} has the colour of its number`);
    assert.equal(material.transparent, false);
    assert.equal(material.visible, true);
  });
  assert.equal(flat[0].type, 'ShaderMaterial');
  assert.equal(flat[1].type, 'ShaderMaterial', 'a line is drawn with the same flat shader: the primitive is the geometry\'s');
  assert.equal(record[4][1], target);
  assert.deepEqual(record[4].slice(2), [0, 0, 1, 1]);
  assert.equal(record[5][1], null);
  assert.equal(target.isWebGLRenderTarget, true);
  assert.equal(page.Three.WebGLRenderTarget, target.constructor);
});

test('what is not pickable is not drawn by a pick, so the pick goes through it as through the panes of glass of the base (HC3D:1587-1590), and is drawn again after it', () => {
  const { view, record, last } = pickingView();
  const meshes = [];
  view.threeScene.scene.traverse((o) => { if (o.isMesh || o.isLineSegments) meshes.push(o); });
  last().pixel = [255, 255, 255, 255];
  view.getClosestShapeAt(60, 60);
  const flat = record.find((c) => c[0] === 'render')[5];
  // the objects are the six shapes in order: the third is not pickable, the sixth is invisible
  assert.deepEqual(flat.map((m) => m.shown), [true, true, false, true, true, false]);
  assert.deepEqual(meshes.map((m) => m.visible), [true, true, true, true, true, false], 'the unpickable one is shown again; the invisible one stays as it was');
});

test('fix round 1, finding 3: a pick over many objects makes no material per object (three flat ones at most, kept for the next pick, disposed at clear()) and walks the scene once, and the answers are the objects\'', () => {
  const env = setup();
  const kit = sceneKit(env.page);
  const view = new env.page.HTMLCanvas3D('view');
  env.runFrames();
  const nodes = [];
  for (let i = 0; i < 300; i++) {
    const appearance = new kit.Appearance3D();
    if (i % 3 === 1) appearance.setCullFace(env.page.Appearance3D.CULL_NONE);
    nodes.push(kit.shape(appearance, i % 5 === 4 ? kit.lines() : kit.triangles()));
  }
  view.setScene(kit.branch(...nodes));
  env.runTimers();
  const made = [];
  const patched = {};
  for (const name of ['ShaderMaterial', 'MeshBasicMaterial', 'LineBasicMaterial']) {
    const Original = env.page.Three[name];
    patched[name] = class extends Original { constructor(...args) { super(...args); made.push(this); } };
  }
  env.page.Three = Object.assign(Object.create(null), env.page.Three, patched);
  let disposals = 0;
  env.last().pixel = [0, 1, 43, 255];
  assert.equal(view.getClosestShapeAt(60, 60), nodes[299], 'the number 299 is the last object');
  const afterFirst = made.length;
  made.forEach((m) => m.addEventListener('dispose', () => { disposals++; }));
  assert.ok(afterFirst >= 1 && afterFirst <= 3, `${afterFirst} materials made for 300 objects`);
  env.last().pixel = [0, 0, 7, 255];
  assert.equal(view.getClosestShapeAt(61, 61), nodes[7]);
  assert.equal(made.length, afterFirst, 'the second pick makes none');
  assert.equal(disposals, 0, 'and nothing is disposed between picks');
  view.clear();
  assert.equal(disposals, afterFirst, 'clear() disposes them');
  // one traversal of the scene for the hiding, not one per object: the objects are visited a fixed number of times whatever their number
  const visits = { count: 0 };
  const scene = view.threeScene.scene;
  const traverse = scene.traverse;
  scene.traverse = function (callback) { return traverse.call(this, (o) => { visits.count++; callback(o); }); };
  view.setScene(kit.branch(...nodes.slice(0, 5).map((n) => kit.shape(new kit.Appearance3D(), kit.triangles()))));
  env.runTimers();
  visits.count = 0;
  view.getClosestShapeAt(60, 60);
  const small = visits.count;
  view.setScene(kit.branch(...nodes.slice(0, 5).concat(Array.from({ length: 95 }, () => kit.shape(new kit.Appearance3D(), kit.triangles())))));
  env.runTimers();
  visits.count = 0;
  view.getClosestShapeAt(60, 60);
  assert.ok(visits.count <= small * 25, `visits ${visits.count} against ${small} for 20 times the objects`);
});

test('the pick leaves the materials of the objects as they were, the target is disposed, nothing is kept between two picks, and white is nothing (HC3D:1542-1626)', () => {
  const { view, record, last, page } = pickingView();
  const meshes = [];
  view.threeScene.scene.traverse((o) => { if (o.isMesh || o.isLineSegments) meshes.push(o); });
  const materials = meshes.map((m) => m.material);
  const targets = [];
  const dispose = page.Three.WebGLRenderTarget.prototype.dispose;
  page.Three.WebGLRenderTarget.prototype.dispose = function () { targets.push(this); return dispose.call(this); };
  last().pixel = [255, 255, 255, 255];
  assert.equal(view.getClosestShapeAt(60, 60), null);
  assert.equal(view.getClosestShapeAt(61, 61), null);
  page.Three.WebGLRenderTarget.prototype.dispose = dispose;
  assert.equal(record.filter((c) => c[0] === 'render').length, 2, 'one draw per pick');
  assert.equal(targets.length, 2, 'one target per pick, each disposed');
  assert.notEqual(targets[0], targets[1]);
  meshes.forEach((m, i) => assert.equal(m.material, materials[i]));
  // a number beyond the objects that were drawn is nothing too
  last().pixel = [0, 9, 9, 255];
  assert.equal(view.getClosestShapeAt(60, 60), null);
});

test('the flat material has the side of the material it stands for, so the pick sees the faces the base drew (HC3D:1184-1209, 1542-1626)', () => {
  const { page, view, record, last } = pickingView();
  last().pixel = [255, 255, 255, 255];
  view.getClosestShapeAt(60, 60);
  const sides = record.find((c) => c[0] === 'render')[5].map((m) => m.side);
  // the default culls the back faces (FrontSide); CULL_NONE is a doubled geometry seen from the front; CULL_FRONT draws the back faces (BackSide); a line has no side
  assert.deepEqual(sides, [0, 1, 2, 3, 4, 5].map((i) => (i === 4 ? page.Three.BackSide : page.Three.FrontSide)));
});

test('the pick of a point outside the canvas, of a view with no scene and of a lost context is null without a draw (HC3D:1604-1625)', () => {
  const { canvas, view, record, last, page } = pickingView();
  last().pixel = [0, 0, 0, 255];
  assert.equal(view.getClosestShapeAt(9, 50), null);
  assert.equal(view.getClosestShapeAt(50, 19), null);
  assert.equal(view.getClosestShapeAt(410, 50), null);
  assert.equal(view.getClosestShapeAt(50, 320), null);
  canvas.contextLost = true;
  assert.equal(view.getClosestShapeAt(50, 50), null);
  canvas.contextLost = false;
  assert.deepEqual(names(record), [], 'nothing was drawn');
  const empty = new page.HTMLCanvas3D(canvas, true);
  record.length = 0;
  assert.equal(empty.getClosestShapeAt(50, 50), null);
  assert.deepEqual(names(record), []);
  assert.ok(view.getClosestShapeAt(50, 50) !== undefined);
});

test('a pick of a view that cannot be inverted draws nothing and reads white', () => {
  const { view, record, last } = pickingView();
  last().pixel = [0, 0, 0, 255];
  view.setViewPlatformTransform(new Float32Array(16));
  record.length = 0;
  assert.equal(view.getClosestShapeAt(60, 60), null);
  assert.deepEqual(names(record), ['setRenderTarget'], 'only the target set back to the canvas');
});

/** Applies a column-major 4 x 4 matrix to a point and divides by w. */
const project = (m, [x, y, z]) => {
  const w = m[3] * x + m[7] * y + m[11] * z + m[15];
  return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w];
};

for (const [policy, label] of [[1, 'perspective'], [0, 'parallel']]) {
  test(`${label}: the projection of a pick is the scene's, cropped to the pixel under the point: the pixel's centre is the centre of the target, its neighbours are outside it (HC3D:1565-1585), at the corners and edges too`, () => {
    const { page, view, record, last } = pickingView();
    view.setProjectionPolicy(policy);
    view.setFrontClipDistance(1);
    view.setBackClipDistance(500);
    last().pixel = [255, 255, 255, 255];
    const full = baseTransform(page, view, { frontClipDistance: 1, backClipDistance: 500, projectionPolicy: policy }, 400 / 300);
    for (const [px, py] of [[0, 0], [399, 0], [0, 299], [399, 299], [200, 150], [37, 211]]) {
      record.length = 0;
      view.getClosestShapeAt(10 + px + 0.25, 20 + py + 0.75);
      const cropped = record.find((c) => c[0] === 'render')[2];
      const centerNdc = [(2 * (px + 0.5)) / 400 - 1, 1 - (2 * (py + 0.5)) / 300];
      // the world point on the ray through the pixel's centre, at z = -5 (the perspective divide gives the pixel's ndc there)
      const z = -5;
      const point = policy === 1 ? [centerNdc[0] * -z / full[0], centerNdc[1] * -z / full[5], z] : [centerNdc[0] / full[0], centerNdc[1] / full[5], z];
      near(project(cropped, point), [0, 0], `pixel ${px},${py}: its centre is the centre of the target`);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const neighbour = project(full, point).map((v, i) => v + (i === 0 ? dx * 2 / 400 : -dy * 2 / 300));
        const nearPoint = policy === 1 ? [neighbour[0] * -z / full[0], neighbour[1] * -z / full[5], z] : [neighbour[0] / full[0], neighbour[1] / full[5], z];
        const [cx, cy] = project(cropped, nearPoint);
        assert.ok(Math.abs(cx) >= 1 - 1e-5 || Math.abs(cy) >= 1 - 1e-5, `pixel ${px},${py}: the neighbour ${dx},${dy} is outside the target`);
      }
    }
  });
}

test('a pick after the canvas was resized uses the new size, even before the viewport was updated: the point is a fraction of the bounds, the pixel a fraction of the canvas (HC3D:1604-1618)', () => {
  const { page, canvas, view, record, last } = pickingView();
  last().pixel = [255, 255, 255, 255];
  view.getClosestShapeAt(10 + 100, 20 + 75);
  const first = record.find((c) => c[0] === 'render')[2];
  // the window grew: the bounds are 800 x 600 and the canvas still 400 x 300 (the viewport update comes with the browser's resize event)
  canvas.resize(800, 600);
  record.length = 0;
  view.getClosestShapeAt(10 + 200, 20 + 150);
  const second = record.find((c) => c[0] === 'render')[2];
  near(second, first, 'the same pixel of the same canvas: the same crop');
  // then the viewport is updated: the canvas is 800 x 600 and the aspect and the pixel follow
  view.updateViewportSize();
  canvas.width = 800;
  canvas.height = 600;
  record.length = 0;
  view.getClosestShapeAt(10 + 200, 20 + 150);
  assert.ok(record.some((c) => c[0] === 'render'));
  const third = record.find((c) => c[0] === 'render')[2];
  const full = baseTransform(page, view, { viewportWidth: 800, viewportHeight: 600 }, 800 / 600);
  const centerNdc = [(2 * 200.5) / 800 - 1, 1 - (2 * 150.5) / 600];
  const point = [centerNdc[0] * 5 / full[0], centerNdc[1] * 5 / full[5], -5];
  near(project(third, point), [0, 0], 'pixel 200,150 of the 800 x 600 canvas');
});

test('picks of a point on the last row and column of a canvas whose bounds are not its size stay on the canvas', () => {
  const { page, canvas, view, record, last } = pickingView();
  last().pixel = [255, 255, 255, 255];
  canvas.resize(399.5, 299.5);
  view.getClosestShapeAt(10 + 399.4, 20 + 299.4);
  const cropped = record.find((c) => c[0] === 'render')[2];
  const full = baseTransform(page, view, {}, 400 / 300);
  const point = [(2 * 399.5 / 400 - 1) * 5 / full[0], (1 - 2 * 299.5 / 300) * 5 / full[5], -5];
  near(project(cropped, point), [0, 0]);
});

// --- Images, release, lost context ---------------------------------------------------------------------------------------------------------------------------------------------

test('getImage gives the image of the canvas and calls the observer once the image loads, or at once when it already has a size (HC3D:1438-1458)', () => {
  const env = pickingView();
  const { page, canvas, record } = env;
  const view = new page.HTMLCanvas3D(canvas, true);
  record.length = 0;
  const seen = [];
  const image = view.getImage((i) => seen.push(i));
  assert.equal(image.crossOrigin, 'anonymous');
  assert.equal(image.src, canvas.dataUrl);
  assert.equal(seen.length, 0);
  assert.deepEqual(image.listeners.map(([type]) => type), ['load']);
  image.listeners[0][1]();
  assert.deepEqual(seen, [image]);
  assert.equal(image.listeners.length, 0, 'the listener removes itself');
  env.image.width = 4;
  const decoded = [];
  const known = view.getImage((i) => decoded.push(i));
  assert.deepEqual(decoded, [known]);
  assert.ok(view.getImage(), 'no observer: just the image');
});

test('the browser giving the context back after losing it asks one frame (Review Focus 5), and the listener goes with clear()', () => {
  const { page, canvas, view, runFrames, record } = pickingView();
  runFrames();
  assert.deepEqual(canvas.listeners.map(([type]) => type), ['webglcontextrestored']);
  record.length = 0;
  canvas.listeners[0][1]();
  canvas.listeners[0][1]();
  assert.equal(runFrames(), 1, 'one frame for the restored context');
  assert.equal(names(record).filter((n) => n === 'clear').length, 1);
  view.clear();
  assert.deepEqual(canvas.listeners.map(([type]) => type), [], 'no listener after clear()');
  runFrames();
  view.setScene(sceneKit(page).branch());
  assert.deepEqual(canvas.listeners.map(([type]) => type), ['webglcontextrestored'], 'a scene set again listens again, once');
  view.setScene(sceneKit(page).branch());
  assert.equal(canvas.listeners.length, 1);
});

test('clear() releases the scene, its materials and its textures and the renderer, leaves the view usable (a scene can be set again, HC3D:1466-1495, ModelPreviewComponent.js:544) and the canvas usable by a new view', () => {
  const { page, canvas, view, record, renderers, runFrames, runTimers, kit } = pickingView();
  const meshes = [];
  view.threeScene.scene.traverse((o) => { if (o.isMesh || o.isLineSegments) meshes.push(o); });
  const disposed = new Set();
  meshes.forEach((m) => m.material.addEventListener('dispose', () => disposed.add(m.material)));
  runFrames();
  const first = renderers[renderers.length - 1];
  view.clear();
  assert.equal(first.disposed, 1);
  assert.equal(renderers.length, 2, 'a renderer again');
  assert.equal(disposed.size, meshes.length, 'every material was disposed');
  assert.equal(view.getScene(), null);
  assert.equal(view.threeScene.scene.children.length, 0);
  assert.equal(view.getClosestShapeAt(60, 60), null, 'no scene: no pick');
  record.length = 0;
  runFrames();
  assert.deepEqual(names(record), ['setClearColor', 'clear'], 'the next frame is the blank one');
  const newer = renderers[renderers.length - 1];
  assert.equal(newer.autoClear, false);
  assert.equal(typeof newer.opaqueSort, 'function');
  assert.ok(record.length > 0);
  view.setScene(kit.branch(kit.shape(new kit.Appearance3D(), kit.triangles())));
  record.length = 0;
  runTimers();
  assert.deepEqual(names(record), ['setClearColor', 'clear', 'render', 'clearDepth', 'render']);
  // a new view on the same canvas
  const again = new page.HTMLCanvas3D(canvas);
  assert.equal(again.getHTMLElement(), canvas);
  assert.deepEqual(canvas.requested.slice(-1), ['webgl2']);
  assert.deepEqual(record.filter((c) => c[0] === 'setSize').slice(-1), [['setSize', 400, 300, false]]);
});

test('clear() keeps the size of the viewport for the renderer it makes', () => {
  const { page, canvas, record } = setup();
  canvas.resize(300, 100);
  const view = new page.HTMLCanvas3D('view');
  record.length = 0;
  view.clear();
  assert.deepEqual(record.filter((c) => c[0] === 'setSize'), [['setSize', 300, 100, false]]);
  canvas.resize(300.9, 100.9);
  view.updateViewportSize();
  record.length = 0;
  view.clear();
  assert.deepEqual(record.filter((c) => c[0] === 'setSize'), [['setSize', 300, 100, false]], 'the truncated size, as updateViewportSize gives it');
});

test('isLoadingCompleted is the textures\' (HC3D:1412-1430): true with none, false while an image of the scene loads', () => {
  const { page, runTimers, runFrames } = setup();
  const kit = sceneKit(page);
  const view = new page.HTMLCanvas3D('view');
  assert.equal(view.isLoadingCompleted(), true);
  const appearance = new kit.Appearance3D();
  const listeners = [];
  appearance.setTextureImage({ url: 'http://t/a.png', src: 'http://t/a.png', width: 0, height: 0, addEventListener: (t, l) => listeners.push(l), removeEventListener() {} });
  view.setScene(kit.branch(kit.shape(appearance, kit.triangles())));
  runTimers();
  runFrames();
  assert.equal(view.isLoadingCompleted(), false);
});

test('a change of a node of the scene, or an image that finished loading, asks one frame (HC3D:561-619, 947-956): the scene and the textures are given the view\'s repaint', () => {
  const { page, runTimers, runFrames, frames } = setup();
  const kit = sceneKit(page);
  const view = new page.HTMLCanvas3D('view');
  const appearance = new kit.Appearance3D();
  const listeners = [];
  const image = { url: 'http://t/a.png', src: 'http://t/a.png', width: 0, height: 0, addEventListener: (t, l) => listeners.push(l), removeEventListener() {}, finish() { this.width = this.height = 4; listeners.forEach((l) => l()); } };
  appearance.setTextureImage(image);
  view.setScene(kit.branch(kit.shape(appearance, kit.triangles())));
  runTimers();
  runFrames();
  appearance.setTransparency(0.5);
  appearance.setTransparency(0.25);
  assert.equal(frames.length, 1, 'one frame for two changes');
  runFrames();
  image.finish();
  assert.equal(frames.length, 1, 'one frame when the image is there');
  assert.equal(view.isLoadingCompleted(), true);
});
