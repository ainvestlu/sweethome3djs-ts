// HTMLCanvas3D (sh3djs/src/three/HTMLCanvas3D.ts: the 3D view's canvas, drawn by Three.js on WebGL 2; the plan "The 3D drawing on Three.js", Task 4, steps 1 to 3), against the base's drawing,
// `git show 841d2e0e:sh3djs/src/HTMLCanvas3D.js` (cited HC3D:<line>; the file is kept as the class BaseHTMLCanvas3D, tests/unit/fixtures/BaseHTMLCanvas3D.js, which gives the base's own matrices here):
// the constructor and its context (HC3D:31-47), the size of the viewport (345-377), the scene and its progress (381-414), `repaint` (1373-1390), the two passes of `drawScene` (1050-1182: the clear colour of
// the canvas's CSS background, the background drawn with the planes 0.001 and 1 from the centre, the depth cleared, the scene, the transparent shapes from the farthest to the closest by the centre of their
// bounds, 1139-1158), `getVirtualWorldToImageTransform` (1396-1410), `getImage` (1438-1458), `clear` (1466-1495) and `getClosestShapeAt` (1542-1626).
// There is no WebGL in Node: the renderer is a recording one (HTMLCanvas3D.createRenderer, the seam of the class), the canvas and its context are fakes. What Three.js does with the real context is the e2e suite's
// (tests/e2e/scene-pixels.spec.ts, scene-picking.spec.ts, scene-context.spec.ts, model-canvases.spec.ts).
// Ours (rulings T3-T4-n, the report of the task): the pick draws the picture of the whole canvas once and keeps it until the view changes, as the base does (Task 5, step 1: a pick that drew at each mouse move was
// 40 to 1000 times slower than the base's); a renderer deletes the objects its state made (Task 5, step 1); `clear()` leaves no renderer until something draws again, because the base's `clear()` left the instance
// usable (ModelPreviewComponent.js:544 sets a scene again after it).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { loadCore } from '../support/core.mjs';

const BASE_FIXTURE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'fixtures', 'BaseHTMLCanvas3D.js');

/** The pixel storage parameters of WebGL 2 (WebGL 2.0, 5.14.11 and 3.7.17 of OpenGL ES 3.0's pixelStorei). */
const PIXEL_STORAGE = ['UNPACK_FLIP_Y_WEBGL', 'UNPACK_PREMULTIPLY_ALPHA_WEBGL', 'UNPACK_COLORSPACE_CONVERSION_WEBGL', 'UNPACK_ALIGNMENT', 'UNPACK_ROW_LENGTH', 'UNPACK_IMAGE_HEIGHT',
  'UNPACK_SKIP_PIXELS', 'UNPACK_SKIP_ROWS', 'UNPACK_SKIP_IMAGES', 'PACK_ALIGNMENT', 'PACK_ROW_LENGTH', 'PACK_SKIP_PIXELS', 'PACK_SKIP_ROWS'];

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
    // the pixel storage of the context: its parameters are named by their WebGL constant's name, and what is set is recorded
    this.pixelStore = [];
    for (const name of PIXEL_STORAGE) this.gl[name] = name;
    this.gl.BROWSER_DEFAULT_WEBGL = 'BROWSER_DEFAULT_WEBGL';
    this.gl.pixelStorei = (name, value) => { this.pixelStore.push([name, value]); };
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
    autoClear: true, outputColorSpace: 'srgb', toneMapping: 0, toneMappingExposure: 1, maxAnisotropy: 16, capabilities: { maxTextures: 16, maxVaryings: 30, getMaxAnisotropy: () => renderer.maxAnisotropy }, opaqueSort: null, transparentSort: null, pixel: [255, 255, 255, 255], disposed: 0, calls: record,
    shadowMap: { enabled: false, autoUpdate: true, needsUpdate: false }, info: { programs: null, memory: { textures: 0 }, autoReset: true, render: { calls: 0, triangles: 0 }, resets: 0, reset() { this.resets++; } },
    setPixelRatio(ratio) { record.push(['setPixelRatio', ratio]); },
    setSize(width, height, updateStyle) { record.push(['setSize', width, height, updateStyle]); },
    // a colour is recorded as the sRGB values it was made from (the renderer converts it to the output's, which is sRGB)
    setClearColor(color, alpha) { const out = {}; if (color.isColor) color.getRGB(out, page.Three.SRGBColorSpace); record.push(['setClearColor', color.isColor ? [out.r, out.g, out.b] : color, alpha]); },
    clear(color, depth, stencil) { record.push(['clear', color, depth, stencil]); },
    clearDepth() { record.push(['clearDepth']); },
    render(scene, camera) {
      const materials = [];
      // what the real renderer does before it draws an object: the object's onBeforeRender (the pick sets its colour there), then the material is read
      scene.traverse((o) => {
        if (!(o.isMesh || o.isLineSegments)) return;
        if (o.visible) o.onBeforeRender(renderer, scene, camera, o.geometry, o.material, null);
        // the realistic sky's shader has no colour
        const colour = o.material.isShaderMaterial ? (o.material.uniforms.color !== undefined ? o.material.uniforms.color.value : null) : o.material.color;
        materials.push({ type: o.material.type, color: colour !== null ? colour.getHex(page.Three.LinearSRGBColorSpace) : null, side: o.material.side, transparent: o.material.transparent, visible: o.material.visible, shown: o.visible, material: o.material, offset: o.material.polygonOffset ? [o.material.polygonOffsetFactor, o.material.polygonOffsetUnits] : null });
      });
      record.push(['render', scene, Array.from(camera.projectionMatrix.elements), Array.from(camera.matrixWorld.elements), Array.from(camera.matrixWorldInverse.elements), materials]);
    },
    setRenderTarget(target) { record.push(['setRenderTarget', target]); },
    // a read fills the buffer as the GPU does: the row 0 is the bottom one; `pixelAt(column, row)` answers a pixel by place, else every pixel is `pixel`
    readRenderTargetPixels(target, x, y, width, height, buffer) {
      record.push(['read', target, x, y, width, height]);
      for (let i = 0; i < width * height; i++) buffer.set(renderer.pixelAt ? renderer.pixelAt(x + (i % width), y + Math.floor(i / width)) : renderer.pixel, i * 4);
    },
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
  const env = { image: { width: 0 }, ratio: options.ratio === undefined ? 1 : options.ratio, queries: [] };
  let canvas = null;
  const page = loadCore({
    three: true,
    prepare: (context) => {
      context.HTMLCanvasElement = FakeCanvas;
      context.requestAnimationFrame = (callback) => { frames.push(callback); return frames.length; };
      context.setTimeout = (callback, delay) => { assert.equal(delay, 0); timers.push(callback); return timers.length; };
      context.getComputedStyle = (element) => ({ backgroundColor: element.computed });
      context.Image = class { constructor() { this.listeners = []; this.width = env.image.width; } addEventListener(type, l) { this.listeners.push([type, l]); } removeEventListener(type, l) { this.listeners = this.listeners.filter(([t, x]) => t !== type || x !== l); } };
      // the screen: its device pixel ratio and the media queries on its resolution, which the test fires by hand
      context.window = {
        get devicePixelRatio() { return env.ratio; },
        matchMedia(media) {
          const query = { media, listeners: [], addEventListener(type, l) { assert.equal(type, 'change'); this.listeners.push(l); }, removeEventListener(type, l) { assert.equal(type, 'change'); this.listeners = this.listeners.filter((x) => x !== l); }, fire() { this.listeners.slice().forEach((l) => l({ matches: false, media })); } };
          env.queries.push(query);
          return query;
        },
      };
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
  assert.equal(last().outputColorSpace, page.Three.SRGBColorSpace, 'Task 6, step 3: sRGB in, sRGB out');
  assert.equal(last().toneMapping, page.Three.NeutralToneMapping);
  assert.equal(last().toneMappingExposure, 1.4, 'the exposure of the drawing (the report says how it was chosen)');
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

test('Task 6, step 1: the textures of a view are filtered anisotropically at the renderer\'s best up to 16, and at 1 when the extension is missing (the renderer says 0)', () => {
  const { page, last } = setup();
  const view = new page.HTMLCanvas3D('view');
  const image = (url) => ({ url, src: 'data:,', width: 4, height: 4, addEventListener() {}, removeEventListener() {} });
  const levels = [[32, 16], [16, 16], [8, 8], [0, 1]];
  for (const [max, expected] of levels) {
    last().maxAnisotropy = max;
    assert.equal(view.textures.acquire(image('u' + max), undefined).anisotropy, expected, `renderer ${max}`);
  }
  view.clear();
  const again = new page.HTMLCanvas3D('view');
  last().maxAnisotropy = 4;
  assert.equal(again.textures.acquire(image('w'), undefined).anisotropy, 4, 'the renderer of the view that asks');
});

test('the real renderer is Three.js\'s, made on the canvas and its context, which keeps the browser\'s default attributes', () => {
  const { page, canvas } = setup({ realFactory: true });
  const made = [];
  // the page's `Three` is a namespace of getters: the view reads it again at each use, so a copy with the fake class replaces it
  page.Three = Object.assign(Object.create(null), page.Three, { WebGLRenderer: function (parameters) { made.push(parameters); return { autoClear: true, info: { autoReset: true }, setSize() {}, setOpaqueSort() {}, setTransparentSort() {}, dispose() {} }; } });
  const view = new page.HTMLCanvas3D('view');
  assert.equal(made.length, 1);
  assert.deepEqual(Object.keys(made[0]).sort(), ['canvas', 'context']);
  assert.equal(made[0].canvas, canvas);
  assert.equal(made[0].context, canvas.gl);
  assert.equal(canvas.requested.length, 1);
  assert.ok(view);
});

test('what a renderer makes in its state when it is made (the empty textures, the frame buffers) is deleted when the renderer is disposed, and nothing else of the context: each view, each icon and each clear() made one and left them (graphics memory kept by a closed home)', () => {
  const env = setup({ realFactory: true });
  const { page, canvas } = env;
  const gl = canvas.gl;
  let counter = 0;
  const live = new Set();
  gl.createTexture = function () { assert.equal(this, gl); const t = { texture: ++counter }; live.add(t); return t; };
  gl.createFramebuffer = function () { assert.equal(this, gl); const f = { frameBuffer: ++counter }; live.add(f); return f; };
  gl.deleteTexture = (t) => { assert.ok(live.delete(t), 'a texture of the state'); };
  gl.deleteFramebuffer = (f) => { assert.ok(live.delete(f), 'a frame buffer of the state'); };
  const originals = [gl.createTexture, gl.createFramebuffer];
  const renderers = [];
  page.Three = Object.assign(Object.create(null), page.Three, {
    WebGLRenderer: function () {
      const renderer = { autoClear: true, disposed: 0, info: { programs: null, memory: { textures: 0 }, autoReset: true, render: { calls: 0, triangles: 0 }, resets: 0, reset() { this.resets++; } }, setPixelRatio() {}, setSize() {}, setClearColor() {}, clear() {}, clearDepth() {}, render() {}, setOpaqueSort() {}, setTransparentSort() {}, dispose() { this.disposed++; assert.equal(this, renderer); } };
      // what the state of Three.js makes: four textures and three frame buffers
      for (let i = 0; i < 4; i++) gl.createTexture();
      for (let i = 0; i < 3; i++) gl.createFramebuffer();
      renderers.push(renderer);
      return renderer;
    },
  });
  const view = new page.HTMLCanvas3D('view');
  assert.deepEqual([gl.createTexture, gl.createFramebuffer], originals, 'the context\'s own functions are back');
  assert.equal(live.size, 7);
  gl.createTexture(); // a texture of the scene, made later: not the renderer's
  assert.equal(live.size, 8);
  view.clear();
  assert.equal(renderers[0].disposed, 1, 'Three.js\'s own dispose runs');
  assert.equal(renderers.length, 1, 'no renderer is made for a view that nobody uses again');
  assert.equal(live.size, 1, 'the seven of the renderer are deleted, the later texture stays');
  view.clear();
  assert.equal(renderers[0].disposed, 1, 'a renderer is disposed once');
  // the first thing that draws makes a renderer again, and the next clear() deletes its seven too
  view.setScene(sceneKit(page).branch());
  env.runTimers();
  assert.equal(renderers.length, 2);
  assert.equal(live.size, 8);
  view.clear();
  assert.equal(live.size, 1);
  renderers[1].dispose();
  assert.equal(live.size, 1, 'a second dispose of an already disposed renderer deletes nothing more');
});

test('Task 6 (the speed bench, 50 openings and closings): a renderer disposed deletes the programs it still holds, before Three.js\'s own dispose, which deletes none: those of materials nobody disposes (the depth material of the shadow maps, kept for the renderer\'s life) were left on the graphics card by each closed home and each clear()', () => {
  const env = setup({ realFactory: true });
  const { page } = env;
  const order = [];
  const program = (name) => ({ destroyed: 0, destroy() { this.destroyed++; order.push(name); } });
  const renderers = [];
  page.Three = Object.assign(Object.create(null), page.Three, {
    WebGLRenderer: function () {
      const renderer = { autoClear: true, info: { programs: [program('depth'), program('scene')], memory: { textures: 0 }, autoReset: true, render: { calls: 0, triangles: 0 }, resets: 0, reset() { this.resets++; } }, setPixelRatio() {}, setSize() {}, setClearColor() {}, clear() {}, clearDepth() {},
        render() {}, setOpaqueSort() {}, setTransparentSort() {}, dispose() { order.push('dispose'); } };
      renderers.push(renderer);
      return renderer;
    },
  });
  const view = new page.HTMLCanvas3D('view');
  const programs = renderers[0].info.programs.slice();
  view.clear();
  assert.deepEqual(programs.map((p) => p.destroyed), [1, 1]);
  assert.deepEqual(order, ['depth', 'scene', 'dispose']);
  assert.equal(renderers[0].info.programs.length, 0, 'the renderer\'s list emptied');
  view.clear();
  assert.deepEqual(programs.map((p) => p.destroyed), [1, 1], 'once');
});

test('final review A, I1: a renderer is made on a context whose pixel storage is put back to WebGL\'s defaults first, as Three.js\'s WebGLState.reset() sets it: the context of a canvas outlives its renderers, and a new renderer\'s empty 3D textures are refused while the last texture upload left it flipped or premultiplied', () => {
  const env = setup({ realFactory: true });
  const { page, canvas } = env;
  const gl = canvas.gl;
  const order = [];
  const madeRenderers = [];
  gl.pixelStorei = (name, value) => { order.push(['pixelStorei', name, value]); };
  page.Three = Object.assign(Object.create(null), page.Three, { WebGLRenderer: function () { order.push(['renderer']); const made = { autoClear: true, info: { programs: null, memory: { textures: 0 }, autoReset: true, render: { calls: 0, triangles: 0 }, resets: 0, reset() { this.resets++; } }, setPixelRatio() {}, setSize() {}, setClearColor() {}, clear() {}, clearDepth() {}, render() {}, setOpaqueSort() {}, setTransparentSort() {}, dispose() {} }; madeRenderers.push(made); return made; } });
  const view = new page.HTMLCanvas3D('view');
  const expected = [['UNPACK_FLIP_Y_WEBGL', false], ['UNPACK_PREMULTIPLY_ALPHA_WEBGL', false], ['UNPACK_COLORSPACE_CONVERSION_WEBGL', 'BROWSER_DEFAULT_WEBGL'], ['UNPACK_ALIGNMENT', 4],
    ['UNPACK_ROW_LENGTH', 0], ['UNPACK_IMAGE_HEIGHT', 0], ['UNPACK_SKIP_PIXELS', 0], ['UNPACK_SKIP_ROWS', 0], ['UNPACK_SKIP_IMAGES', 0], ['PACK_ALIGNMENT', 4], ['PACK_ROW_LENGTH', 0],
    ['PACK_SKIP_PIXELS', 0], ['PACK_SKIP_ROWS', 0]];
  assert.deepEqual(order, [...expected.map(([n, v]) => ['pixelStorei', n, v]), ['renderer']]);
  assert.equal(madeRenderers[0].info.autoReset, false, 'ruling V7: the renderer\'s count is reset by the frame (drawScene), not by each render');
  assert.deepEqual(expected.map(([n]) => n).sort(), PIXEL_STORAGE.slice().sort(), 'every parameter of the pixel storage');
  // a new home: the renderer goes, and the one made again starts from the defaults too
  order.length = 0;
  view.clear();
  view.setScene(sceneKit(page).branch());
  env.runTimers();
  assert.deepEqual(order, [...expected.map(([n, v]) => ['pixelStorei', n, v]), ['renderer']]);
});

test('final review B, minor 2 and Task 5 minor: the state Three.js makes again when the browser gives a lost context back is noted too (the old one went with the lost context: dropped, not deleted), and the functions of the context\'s class are not left as own properties', () => {
  const env = setup({ realFactory: true });
  const { page, canvas } = env;
  let counter = 0;
  const live = new Set();
  const deleted = [];
  // a context whose functions are its class's, as a browser's are
  class Context {
    createTexture() { const t = { texture: ++counter }; live.add(t); return t; }
    createFramebuffer() { const f = { frameBuffer: ++counter }; live.add(f); return f; }
    deleteTexture(t) { deleted.push(t); assert.ok(live.delete(t), 'a texture of the state'); }
    deleteFramebuffer(f) { deleted.push(f); assert.ok(live.delete(f), 'a frame buffer of the state'); }
  }
  const gl = Object.assign(new Context(), canvas.gl);
  canvas.gl = gl;
  const fire = (type) => canvas.listeners.filter(([t]) => t === type).map(([, l]) => l).forEach((l) => l());
  page.Three = Object.assign(Object.create(null), page.Three, {
    WebGLRenderer: function () {
      const renderer = { autoClear: true, info: { programs: null, memory: { textures: 0 }, autoReset: true, render: { calls: 0, triangles: 0 }, resets: 0, reset() { this.resets++; } }, setPixelRatio() {}, setSize() {}, setClearColor() {}, clear() {}, clearDepth() {}, render() {}, setOpaqueSort() {}, setTransparentSort() {}, dispose() { canvas.removeEventListener('webglcontextrestored', initState); } };
      // what Three.js's state makes, at the constructor and again in its own listener of a restored context (WebGLRenderer.js:406, 1127-1139: initGLContext)
      const initState = () => { gl.createTexture(); gl.createTexture(); gl.createFramebuffer(); };
      initState();
      canvas.addEventListener('webglcontextrestored', initState);
      return renderer;
    },
  });
  const view = new page.HTMLCanvas3D('view');
  assert.deepEqual(Object.keys(gl).filter((k) => k.startsWith('create')), [], 'the class\'s functions are the context\'s again, no own property left');
  assert.equal(live.size, 3);
  // the context is lost: what it held goes with it; given back, Three.js makes its state again
  const lost = [...live];
  live.clear();
  fire('webglcontextrestored');
  assert.equal(live.size, 3, 'the state made again');
  assert.deepEqual(Object.keys(gl).filter((k) => k.startsWith('create')), [], 'put back after the restore');
  gl.createTexture(); // a texture of the scene, uploaded again later: not the renderer's
  view.clear();
  assert.equal(live.size, 1, 'the state made after the restore is deleted, the later texture stays');
  assert.ok(deleted.every((o) => !lost.includes(o)), 'nothing of the lost context is deleted on the new one');
  assert.equal(canvas.listeners.filter(([t]) => t === 'webglcontextrestored').length, 0, 'the renderer\'s listeners go with it');
});

test('final review A, M3: from the loss of the context to the renderer\'s dispose, an object made on the context before the loss is not deleted on the context given back (the browser warns "INVALID_OPERATION: delete: object does not belong to this context" for each, 93 on a restore of the owner\'s home), one made after it is; afterwards the delete functions are the context\'s own again', () => {
  const env = setup({ realFactory: true });
  const { page, canvas } = env;
  const KINDS = ['Buffer', 'Framebuffer', 'Program', 'Renderbuffer', 'Shader', 'Texture', 'VertexArray'];
  let generation = 1;
  const deleted = [];
  // a context whose functions are its class's, as a browser's are: an object of a lost context is not one of the context any more (isBuffer, ... answer false)
  class Context {}
  for (const kind of KINDS) {
    Context.prototype['create' + kind] = function () { return { kind, generation }; };
    Context.prototype['delete' + kind] = function (object) { assert.equal(this, gl); deleted.push(object); };
    Context.prototype['is' + kind] = function (object) { assert.equal(this, gl); return object.kind === kind && object.generation === generation; };
  }
  const gl = Object.assign(new Context(), canvas.gl);
  // one function the context holds as its own (a page's wrapper): it is put back, not deleted
  const ownDeleteShader = function (object) { deleted.push(object); };
  gl.deleteShader = ownDeleteShader;
  canvas.gl = gl;
  const fire = (type) => canvas.listeners.filter(([t]) => t === type).map(([, l]) => l).forEach((l) => l());
  page.Three = Object.assign(Object.create(null), page.Three, {
    WebGLRenderer: function () { return { autoClear: true, info: { programs: null, memory: { textures: 0 }, autoReset: true, render: { calls: 0, triangles: 0 }, resets: 0, reset() { this.resets++; } }, setPixelRatio() {}, setSize() {}, setClearColor() {}, clear() {}, clearDepth() {}, render() {}, setOpaqueSort() {}, setTransparentSort() {}, dispose() {} }; },
  });
  const view = new page.HTMLCanvas3D('view');
  const before = KINDS.map((kind) => gl['create' + kind]());
  // before any loss the context's delete functions are untouched
  assert.deepEqual(Object.keys(gl).filter((k) => k.startsWith('delete')), ['deleteShader']);
  gl.deleteTexture(before[5]);
  assert.deepEqual(deleted, [before[5]]);
  deleted.length = 0;
  // lost, then given back: the objects of before belong to no context
  fire('webglcontextlost');
  generation++;
  fire('webglcontextrestored');
  const after = KINDS.map((kind) => gl['create' + kind]());
  KINDS.forEach((kind, i) => gl['delete' + kind](before[i]));
  assert.deepEqual(deleted, [], 'nothing of the lost context is deleted');
  KINDS.forEach((kind, i) => gl['delete' + kind](after[i]));
  gl.deleteBuffer(null);
  assert.deepEqual(deleted, [...after, null], 'what was made after the restore is deleted, by the context\'s own functions (null passed on, as WebGL takes it)');
  // a second loss guards once
  fire('webglcontextlost');
  view.clear();
  assert.deepEqual(Object.keys(gl).filter((k) => k.startsWith('delete')), ['deleteShader'], 'the class\'s functions are the context\'s again, no own property left');
  assert.equal(gl.deleteShader, ownDeleteShader, 'the context\'s own function put back');
  assert.equal(canvas.listeners.filter(([t]) => t === 'webglcontextlost').length, 0, 'the renderer\'s listener goes with it');
});

test('the renderer is made again when it throws: the context\'s functions are put back', () => {
  const { page, canvas } = setup({ realFactory: true });
  const gl = canvas.gl;
  gl.createTexture = () => ({});
  gl.createFramebuffer = () => ({});
  const originals = [gl.createTexture, gl.createFramebuffer];
  page.Three = Object.assign(Object.create(null), page.Three, { WebGLRenderer: function () { throw new Error('no renderer'); } });
  assert.throws(() => new page.HTMLCanvas3D('view'), /no renderer/);
  assert.deepEqual([gl.createTexture, gl.createFramebuffer], originals);
  assert.deepEqual(canvas.listeners.filter(([t]) => t === 'webglcontextlost' || t === 'webglcontextrestored'), [], 'no listener of the renderer left');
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

/** The rows and columns Three.js's setSize(width, height) gives the canvas, and those of its viewport (three.module.js: the canvas is floored, the viewport rounded). */
const drawn = (record, ratio) => {
  const [, width, height] = record.filter((c) => c[0] === 'setSize').at(-1);
  return { canvas: [width, height].map((size) => Math.floor(size * ratio)), viewport: [width, height].map((size) => Math.round(size * ratio)) };
};

for (const ratio of [1, 1.1, 1.25, 1.5, 1.75, 2]) {
  test(`item 117: at ratio ${ratio} the canvas has the pixels of its box on the screen, rounded once, and the viewport covers exactly them`, () => {
    const env = setup({ ratio });
    const view = new env.page.HTMLCanvas3D('view');
    for (const [width, height] of [[400.6, 383.4], [401.5, 300.5], [383, 767], [1023.2, 611.9], ...Array.from({ length: 200 }, (_, index) => [300 + index, 500.3 + index])]) {
      env.canvas.resize(width, height);
      view.updateViewportSize();
      const pixels = [Math.round(width * ratio), Math.round(height * ratio)];
      assert.deepEqual(drawn(env.record, ratio), { canvas: pixels, viewport: pixels }, `${width} x ${height}`);
    }
  });
}

// --- Task 6, step 2: the drawing at the screen's device pixel ratio (up to 2) --------------------------------------------------------------------------------------------------

/** The names of the screen's queries the view listens to, by their resolution. */
const watched = (env) => env.queries.filter((q) => q.listeners.length > 0).map((q) => q.media);

for (const [ratio, expected] of [[1, 1], [1.5, 1.5], [2, 2], [3, 2], [4, 2]]) {
  test(`ratio ${ratio}: the canvas is drawn at ${expected} device pixels for a CSS pixel (the renderer's pixel ratio is set before its size, which stays the CSS size), and the viewport that maps the CSS pixels stays the CSS size`, () => {
    const env = setup({ ratio });
    const view = new env.page.HTMLCanvas3D('view');
    const calls = env.record.filter((c) => c[0] === 'setPixelRatio' || c[0] === 'setSize');
    assert.deepEqual(calls, expected === 1 ? [['setSize', 400, 300, false]] : [['setPixelRatio', expected], ['setSize', 400, 300, false]]);
    near(view.getVirtualWorldToImageTransform(env.page.mat4.create()), baseTransform(env.page, view, { viewportWidth: 400, viewportHeight: 300 }), 'the projection is the CSS size\'s');
  });
}

test('a canvas with no size on the page (a plan icon\'s, offscreen or hidden) is drawn at the size it has, whatever the ratio of the screen: getImage and the icons keep the pixel size they are asked for', () => {
  const env = setup({ ratio: 2 });
  env.canvas.resize(0, 0);
  env.canvas.width = 128;
  env.canvas.height = 128;
  const view = new env.page.HTMLCanvas3D(env.canvas, true);
  assert.deepEqual(env.record.filter((c) => c[0] === 'setPixelRatio' || c[0] === 'setSize'), [['setSize', 128, 128, false]]);
  // the canvas gets its place on the page: the ratio is then the screen's
  env.canvas.resize(400, 300);
  view.updateViewportSize();
  assert.deepEqual(env.record.filter((c) => c[0] === 'setPixelRatio' || c[0] === 'setSize').slice(1), [['setPixelRatio', 2], ['setSize', 400, 300, false]]);
  // and hidden again: the canvas's own size, at ratio 1
  env.canvas.resize(0, 0);
  env.record.length = 0;
  view.updateViewportSize();
  assert.deepEqual(env.record, [['setPixelRatio', 1], ['setSize', 128, 128, false]]);
  assert.equal(view.getImage().src, env.canvas.dataUrl);
});

test('a change of the screen\'s ratio (the window moved to another screen) is taken at the next draw, before the frame clears the canvas, and asks no frame of its own', () => {
  const env = setup();
  const view = new env.page.HTMLCanvas3D('view');
  env.runFrames();
  env.ratio = 2;
  env.record.length = 0;
  view.repaint();
  env.runFrames();
  assert.deepEqual(names(env.record), ['setPixelRatio', 'setSize', 'setClearColor', 'clear']);
  assert.deepEqual(env.record.slice(0, 2), [['setPixelRatio', 2], ['setSize', 400, 300, false]]);
  assert.equal(env.runFrames(), 0, 'one frame');
  env.record.length = 0;
  view.repaint();
  env.runFrames();
  assert.deepEqual(names(env.record), ['setClearColor', 'clear'], 'the same ratio: nothing to set');
  // a canvas with no size keeps its ratio of 1 whatever the screen says
  env.canvas.resize(0, 0);
  env.canvas.width = 64;
  env.canvas.height = 64;
  view.updateViewportSize();
  env.ratio = 1.5;
  env.record.length = 0;
  view.repaint();
  env.runFrames();
  assert.deepEqual(names(env.record), ['setClearColor', 'clear']);
});

test('a media query on the screen\'s resolution repaints the view when the ratio changes, and is made again for the new ratio; clear() stops listening', () => {
  const env = setup({ ratio: 2 });
  const view = new env.page.HTMLCanvas3D('view');
  assert.deepEqual(watched(env), ['(resolution: 2dppx)']);
  env.runFrames();
  env.ratio = 1;
  env.record.length = 0;
  env.queries[0].fire();
  assert.deepEqual(env.record.slice(0, 2), [['setPixelRatio', 1], ['setSize', 400, 300, false]], 'the size is taken at once');
  assert.equal(env.runFrames(), 1, 'and a frame is asked');
  assert.deepEqual(watched(env), ['(resolution: 1dppx)'], 'the old query is let go, a new one watches the new resolution');
  env.ratio = 2;
  env.queries[1].fire();
  assert.deepEqual(watched(env), ['(resolution: 2dppx)']);
  view.clear();
  assert.deepEqual(watched(env), [], 'a cleared view listens to nothing');
  view.setScene(sceneKit(env.page).branch());
  assert.deepEqual(watched(env), ['(resolution: 2dppx)'], 'and again with a scene');
  view.setScene(sceneKit(env.page).branch());
  assert.equal(env.queries.filter((q) => q.listeners.length > 0).length, 1, 'one listener whatever the scenes');
});

test('the pick of a view at ratio 2 draws a picture of the canvas\'s device pixels and reads the pixel under a point given in CSS pixels, half a CSS pixel being a device pixel', () => {
  const env = setup({ ratio: 2 });
  const kit = sceneKit(env.page);
  const view = new env.page.HTMLCanvas3D('view');
  env.canvas.width = 800;
  env.canvas.height = 600;
  view.setScene(kit.branch(kit.shape(new kit.Appearance3D(), kit.triangles()), kit.shape(new kit.Appearance3D(), kit.triangles())));
  env.runTimers();
  const colour = (number) => [(number >>> 16) & 255, (number >>> 8) & 255, number & 255, 255];
  // the numbers 0 and 1 are the two shapes: the first covers the device columns up to 200, the second from 201 on
  env.last().pixelAt = (column) => colour(column <= 200 ? 0 : 1);
  const [first, second] = [view.getClosestShapeAt(10 + 100.25, 20 + 5), view.getClosestShapeAt(10 + 100.75, 20 + 5)];
  assert.notEqual(first, null);
  assert.notEqual(second, null);
  assert.notEqual(first, second, 'the two device pixels of one CSS pixel are told apart');
  const read = env.record.filter((c) => c[0] === 'read');
  assert.equal(read.length, 1, 'one picture');
  assert.deepEqual(read[0].slice(2), [0, 0, 800, 600]);
  assert.equal(read[0][1].width, 800);
  const render = env.record.filter((c) => c[0] === 'render').pop();
  near(render[2], baseTransform(env.page, view, {}, 400 / 300), 'the picture has the aspect of the view, whatever its pixels');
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
    return [Array.from(record[0][1]).map((v) => Math.round(v * 1e4) / 1e4), record[0][2]];
  };
  const q = (colour, alpha) => [colour.map((v) => Math.round(v * 1e4) / 1e4), alpha];
  assert.deepEqual(cleared('rgb(204, 102, 0)'), q([204 / 256, 102 / 256, 0], 1));
  assert.deepEqual(cleared('rgba(0, 0, 0, 0)'), q([0, 0, 0], 0));
  assert.deepEqual(cleared('rgba(255, 0, 128, 0.5)'), q([255 / 256, 0, 128 / 256], 0.5));
  assert.deepEqual(cleared('', 'rgba(0, 0, 0, 0)'), q([0, 0, 0], 0), 'a detached canvas has no computed style: the style it was given');
  assert.deepEqual(cleared('', ''), q([0, 0, 0], 1), 'nothing: opaque black');
  assert.deepEqual(cleared('rgb(1 2 3 / 0.25)'), q([1 / 256, 2 / 256, 3 / 256], 0.25), 'the space separated form');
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

test('vegetation fix wave, C1 (ruling FW-1): a transparent object that is not one of the scene\'s (the vegetation\'s instanced meshes, added by the lighting) is ordered by the centre of its bounding sphere, an instanced mesh\'s over its instances, and the sort never throws', () => {
  const { page, last, runFrames, runTimers } = setup();
  const kit = sceneKit(page);
  const { Three } = page;
  const view = new page.HTMLCanvas3D('view');
  const appearance = new kit.Appearance3D();
  appearance.setTransparency(0.5);
  view.setScene(kit.branch(kit.moved(0, 0, -20, kit.shape(appearance, kit.triangles()))));
  runFrames();
  runTimers();
  let pane = null;
  view.threeScene.scene.traverse((o) => { if (o.isMesh) pane = o; });
  // an instanced mesh of one unit triangle, its two instances at z = -9 and -11: the centre of its sphere is at z = -10, nearer than the pane at -20
  const triangle = () => {
    const made = new Three.BufferGeometry();
    made.setAttribute('position', new Three.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]), 3));
    return made;
  };
  const geometry = triangle();
  const near = new Three.InstancedMesh(geometry, new Three.MeshStandardMaterial({ transparent: true }), 2);
  near.setMatrixAt(0, new Three.Matrix4().makeTranslation(0, 0, -9));
  near.setMatrixAt(1, new Three.Matrix4().makeTranslation(0, 0, -11));
  near.computeBoundingSphere();
  // a plain mesh with no bounding sphere yet, moved to z = -30 by its own matrix: farther than the pane
  const far = new Three.Mesh(triangle(), new Three.MeshStandardMaterial({ transparent: true }));
  assert.equal(far.geometry.boundingSphere, null);
  far.position.set(0, 0, -30);
  far.updateMatrixWorld(true);
  view.viewInverse = page.mat4.create();
  view.zOrders = {};
  const items = [{ id: 1, object: near }, { id: 2, object: pane }, { id: 3, object: far }];
  const sorted = items.slice().sort(last().transparentSort).map((item) => item.id);
  assert.deepEqual(sorted, [3, 2, 1], 'from the farthest: the plain mesh at -30, the pane at -20, the instances around -10');
  assert.ok(Math.abs(view.zOrderOf(near) - -10) < 1e-6, `the instances' centre: ${view.zOrderOf(near)}`);
  assert.ok(Math.abs(view.zOrderOf(far) - -30) < 1e-6, `the plain mesh's own sphere (computed when it has none), moved: ${view.zOrderOf(far)}`);
  // again in another frame: the spheres computed are kept and read
  view.zOrders = {};
  assert.equal(view.zOrderOf(far), -30);
  // an instanced mesh whose sphere was never computed gets it computed
  const fresh = new Three.InstancedMesh(geometry, new Three.MeshStandardMaterial({ transparent: true }), 1);
  fresh.setMatrixAt(0, new Three.Matrix4().makeTranslation(0, 0, -7));
  assert.equal(fresh.boundingSphere, null);
  assert.ok(Math.abs(view.zOrderOf(fresh) - -7) < 1e-6, `${view.zOrderOf(fresh)}`);
  // an object with no geometry at all is ordered by its origin
  const empty = new Three.Group();
  empty.position.set(0, 0, -5);
  empty.updateMatrixWorld(true);
  assert.equal(view.zOrderOf(empty), -5);
});

test('vegetation fix wave, C1 (ruling FW-1): a frame that throws clears the repaint flag, so the next repaint asks a frame again (one bad frame never stops the view for good); getImage too', () => {
  const { page, canvas, last, runFrames, frames } = setup();
  const view = new page.HTMLCanvas3D('view');
  runFrames();
  const original = last().clear;
  let throwing = true;
  // the first bad frame: the drawing throws (as the transparent sort did on an object of no shape)
  last().clear = (...args) => { if (throwing) throw new Error('a bad frame'); return original(...args); };
  view.repaint();
  assert.equal(frames.length, 1);
  assert.throws(() => runFrames(), /a bad frame/);
  view.repaint();
  assert.equal(frames.length, 1, 'the repaint after the bad frame asks a frame');
  throwing = false;
  assert.equal(runFrames(), 1);
  // the offscreen path: getImage draws the pending frame; a throw there leaves it to be drawn again by the next image
  last().clear = original;
  const offscreen = new page.HTMLCanvas3D(canvas, true);
  const own = last().clear;
  last().clear = () => { throw new Error('a bad frame'); };
  offscreen.repaint();
  assert.throws(() => offscreen.getImage(), /a bad frame/);
  assert.equal(offscreen.canvasNeededRepaint, false, 'the flag is cleared even though the frame threw');
  last().clear = own;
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

test('a pick draws the visible pickable objects, each in the flat colour of its number, into a target of the canvas\'s size, reads it and gives the shape of that number at the pixel (HC3D:1542-1626)', () => {
  const { page, view, nodes, record, last } = pickingView();
  last().pixel = [0, 0, 2, 255];
  const picked = view.getClosestShapeAt(10 + 200, 20 + 150);
  assert.equal(picked, nodes[3], 'colour 2 is the third visible pickable one (the unpickable and the invisible are not numbered): the shape drawn on both sides');
  assert.deepEqual(names(record), ['setRenderTarget', 'setClearColor', 'clear', 'render', 'read', 'setRenderTarget']);
  const target = record[0][1];
  assert.equal(target.width, 400);
  assert.equal(target.height, 300);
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
  assert.deepEqual(record[4].slice(2), [0, 0, 400, 300], 'the whole picture is read once');
  assert.equal(record[5][1], null);
  assert.equal(target.isWebGLRenderTarget, true);
  assert.equal(page.Three.WebGLRenderTarget, target.constructor);
});

test('defect 848: the ground is drawn in a pick with a depth bias, with a flat material of its own, so that it never hides a floor', () => {
  const { page, view, record, last } = pickingView();
  const meshes = [];
  view.threeScene.scene.traverse((o) => { if (o.isMesh || o.isLineSegments) meshes.push(o); });
  meshes[0].material = meshes[0].material.clone();
  meshes[0].material.polygonOffset = true;
  meshes[0].material.polygonOffsetFactor = page.ThreeMaterials.DEPTH_BIAS_FACTOR;
  meshes[0].material.polygonOffsetUnits = page.ThreeMaterials.DEPTH_BIAS_UNITS;
  last().pixel = [255, 255, 255, 255];
  view.getClosestShapeAt(60, 60);
  const flat = record.find((c) => c[0] === 'render')[5];
  const bias = [page.ThreeMaterials.PICK_BIAS_FACTOR, page.ThreeMaterials.PICK_BIAS_UNITS];
  assert.deepEqual(flat.map((m) => m.offset), [bias, null, null, null, null, null]);
  assert.notEqual(flat[0].material, flat[3].material);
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
  env.last().pixelAt = (column, row) => (column === 51 && row === 300 - 1 - 41 ? [0, 0, 7, 255] : [255, 255, 255, 255]);
  view.repaint();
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

test('the pick leaves the materials of the objects as they were, the target is disposed, and white is nothing (HC3D:1542-1626)', () => {
  const { view, record, last, page } = pickingView();
  const meshes = [];
  view.threeScene.scene.traverse((o) => { if (o.isMesh || o.isLineSegments) meshes.push(o); });
  const materials = meshes.map((m) => m.material);
  const targets = [];
  const dispose = page.Three.WebGLRenderTarget.prototype.dispose;
  page.Three.WebGLRenderTarget.prototype.dispose = function () { targets.push(this); return dispose.call(this); };
  last().pixel = [255, 255, 255, 255];
  assert.equal(view.getClosestShapeAt(60, 60), null);
  page.Three.WebGLRenderTarget.prototype.dispose = dispose;
  assert.equal(record.filter((c) => c[0] === 'render').length, 1);
  assert.equal(targets.length, 1, 'the target is disposed as soon as it is read: a pick keeps no graphics memory');
  assert.equal(targets[0], record.find((c) => c[0] === 'read')[1]);
  meshes.forEach((m, i) => assert.equal(m.material, materials[i]));
  // a number beyond the objects that were drawn is nothing too
  last().pixel = [0, 9, 9, 255];
  view.repaint();
  assert.equal(view.getClosestShapeAt(60, 60), null);
});

test('the base keeps the picture of a pick until the view is drawn again: the picks of a mouse that moves over a view that does not change draw once, and each change asks for a new one (HC3D:1569-1605)', () => {
  const { view, record, last, runFrames, runTimers, page } = pickingView();
  const draws = () => record.filter((c) => c[0] === 'read').length;
  last().pixelAt = (column, row) => [0, column % 4, row % 4, 255];
  const first = view.getClosestShapeAt(10 + 5, 20 + 5);
  const second = view.getClosestShapeAt(10 + 6, 20 + 5);
  const third = view.getClosestShapeAt(10 + 7, 20 + 6);
  assert.equal(draws(), 1, 'three picks, one picture');
  assert.equal(first, null, 'colour (column 5, row 294) is beyond the six objects');
  assert.equal(second, null);
  assert.equal(third, null);
  // the picture follows every kind of change: a repaint asked (a camera, an edit, a size), a new scene, a clear
  view.repaint();
  view.getClosestShapeAt(60, 60);
  assert.equal(draws(), 2, 'a repaint asked: a new picture');
  runFrames();
  view.getClosestShapeAt(60, 60);
  assert.equal(draws(), 2, 'the frame that answers it does not change the picture');
  const kit = sceneKit(page);
  view.setScene(kit.branch(kit.shape(new kit.Appearance3D(), kit.triangles())));
  runTimers();
  view.getClosestShapeAt(60, 60);
  assert.equal(draws(), 3, 'a new scene: a new picture');
  view.clear();
  view.getClosestShapeAt(60, 60);
  assert.equal(draws(), 3, 'a cleared view has no scene: null, nothing drawn, and the picture is dropped');
  assert.equal(view.pickImage, null);
});

test('a pick at a pixel reads that pixel of the picture: the first row of the buffer is the bottom of the canvas, the canvas is 400 x 300 and the point is a fraction of its bounds (HC3D:1604-1618)', () => {
  const { view, last, nodes } = pickingView();
  const colour = (number) => [(number >>> 16) & 255, (number >>> 8) & 255, number & 255, 255];
  // the numbers 0 to 3 are the visible pickable shapes: nodes 0, 1, 3 and 4
  last().pixelAt = (column, row) => colour(column === 3 && row === 300 - 1 - 2 ? 2 : column === 399 && row === 0 ? 3 : column === 0 && row === 299 ? 1 : 0xFFFFFF);
  assert.equal(view.getClosestShapeAt(10 + 3.5, 20 + 2.5), nodes[3], 'pixel 3,2 from the top is the number 2');
  assert.equal(view.getClosestShapeAt(10 + 399.9, 20 + 299.9), nodes[4], 'the last pixel: the number 3');
  assert.equal(view.getClosestShapeAt(10, 20), nodes[1], 'the first pixel: the number 1 (row 299 of the buffer is the top)');
  assert.equal(view.getClosestShapeAt(10 + 4.5, 20 + 2.5), null, 'the next one is white');
  assert.equal(view.getClosestShapeAt(10 + 3.5, 20 + 3.5), null, 'and the one under');
});

/** Applies a column-major 4 x 4 matrix to a point and divides by w. */
const project = (m, [x, y, z]) => {
  const w = m[3] * x + m[7] * y + m[11] * z + m[15];
  return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w];
};

for (const [policy, label] of [[1, 'perspective'], [0, 'parallel']]) {
  test(`${label}: the pick draws the picture with the projection of the scene, the aspect of the canvas, and the camera of the view platform (HC3D:1565-1585)`, () => {
    const { page, view, record, last } = pickingView();
    view.setProjectionPolicy(policy);
    view.setFrontClipDistance(1);
    view.setBackClipDistance(500);
    last().pixel = [255, 255, 255, 255];
    const full = baseTransform(page, view, { frontClipDistance: 1, backClipDistance: 500, projectionPolicy: policy }, 400 / 300);
    view.getClosestShapeAt(60, 60);
    const drawn = record.find((c) => c[0] === 'render');
    near(drawn[2], full, 'the whole projection, not cropped');
    near(drawn[3], Array.from(view.getViewPlatformTransform(new Float32Array(16))), 'the view platform');
    assert.ok(project(drawn[2], [0, 0, -5]).every((v) => Math.abs(v) < 1e-5));
  });
}

test('a pick after the canvas was resized uses the new size: the point is a fraction of the bounds, the pixel a fraction of the canvas, and a picture of another size is made again (HC3D:1604-1618)', () => {
  const { canvas, view, record, last } = pickingView();
  last().pixelAt = (column, row) => (column === 100 && row === 300 - 1 - 75 ? [0, 0, 1, 255] : [255, 255, 255, 255]);
  assert.notEqual(view.getClosestShapeAt(10 + 100.5, 20 + 75.5), null);
  // the window grew: the bounds are 800 x 600 and the canvas still 400 x 300 (the viewport update comes with the browser's resize event): the same pixel of the same canvas
  canvas.resize(800, 600);
  record.length = 0;
  assert.notEqual(view.getClosestShapeAt(10 + 201, 20 + 151), null);
  assert.deepEqual(names(record), [], 'the picture of the canvas is still good');
  // then the canvas takes the size: the pick is at the point of the new picture
  canvas.width = 800;
  canvas.height = 600;
  last().pixelAt = (column, row) => (column === 200 && row === 600 - 1 - 150 ? [0, 0, 1, 255] : [255, 255, 255, 255]);
  assert.notEqual(view.getClosestShapeAt(10 + 200.5, 20 + 150.5), null);
  const read = record.find((c) => c[0] === 'read');
  assert.deepEqual(read.slice(2), [0, 0, 800, 600], 'a picture of the new size');
  assert.equal(read[1].width, 800);
});

test('a pick of a point on the last row and column of a canvas whose bounds are not its size stays on the canvas', () => {
  const { canvas, view, last, nodes } = pickingView();
  canvas.resize(399.5, 299.5);
  last().pixelAt = (column, row) => (column === 399 && row === 0 ? [0, 0, 1, 255] : [255, 255, 255, 255]);
  assert.equal(view.getClosestShapeAt(10 + 399.4, 20 + 299.4), nodes[1]);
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
  assert.equal(view.pickImage, null, 'no picture is kept: the next pick tries again');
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

test('clear() releases the scene, its materials and its textures and the renderer, blanks the canvas, leaves the view usable (a scene can be set again, HC3D:1466-1495, ModelPreviewComponent.js:544) and the canvas usable by a new view', () => {
  const { page, canvas, view, record, renderers, runFrames, runTimers, kit } = pickingView();
  const meshes = [];
  view.threeScene.scene.traverse((o) => { if (o.isMesh || o.isLineSegments) meshes.push(o); });
  const disposed = new Set();
  const distinct = new Set(meshes.map((m) => m.material));
  distinct.forEach((material) => material.addEventListener('dispose', () => disposed.add(material)));
  runFrames();
  const first = renderers[renderers.length - 1];
  view.repaint();
  record.length = 0;
  view.clear();
  assert.deepEqual(names(record), ['setClearColor', 'clear', 'dispose'], 'the canvas is blanked with the renderer that goes');
  assert.equal(first.disposed, 1);
  assert.equal(renderers.length, 1, 'no renderer is made until something draws');
  assert.equal(disposed.size, distinct.size, 'every material was disposed');
  assert.equal(view.getScene(), null);
  assert.equal(view.threeScene.scene.children.length, 0);
  assert.equal(view.getClosestShapeAt(60, 60), null, 'no scene: no pick');
  record.length = 0;
  runFrames();
  assert.deepEqual(names(record), [], 'a frame that was asked for before the clear() draws nothing: the canvas is blank');
  assert.equal(renderers.length, 1);
  view.clear();
  assert.equal(first.disposed, 1, 'a second clear() has no renderer to dispose');
  view.setScene(kit.branch(kit.shape(new kit.Appearance3D(), kit.triangles())));
  record.length = 0;
  runTimers();
  assert.equal(renderers.length, 2, 'a renderer again, for the scene');
  const newer = renderers[1];
  assert.equal(newer.autoClear, false);
  assert.equal(typeof newer.opaqueSort, 'function');
  assert.deepEqual(names(record), ['setPixelRatio', 'setSize', 'setClearColor', 'clear', 'render', 'clearDepth', 'render']);
  assert.deepEqual(record[0], ['setPixelRatio', 1], 'the ratio of the screen, as the first renderer had it');
  // a new view on the same canvas
  const again = new page.HTMLCanvas3D(canvas);
  assert.equal(again.getHTMLElement(), canvas);
  assert.deepEqual(canvas.requested.slice(-1), ['webgl2']);
  assert.deepEqual(record.filter((c) => c[0] === 'setSize').slice(-1), [['setSize', 400, 300, false]]);
});

test('the renderer a cleared view makes again has the size of the viewport', () => {
  const { page, canvas, record, runTimers } = setup();
  canvas.resize(300, 100);
  const view = new page.HTMLCanvas3D('view');
  view.clear();
  const kit = sceneKit(page);
  view.setScene(kit.branch());
  record.length = 0;
  runTimers();
  assert.deepEqual(record.filter((c) => c[0] === 'setSize'), [['setSize', 300, 100, false]]);
  view.clear();
  canvas.resize(300.9, 100.9);
  view.updateViewportSize();
  assert.deepEqual(record.filter((c) => c[0] === 'setSize').slice(1), [], 'a view with no renderer sets none');
  view.setScene(kit.branch());
  record.length = 0;
  runTimers();
  assert.deepEqual(record.filter((c) => c[0] === 'setSize'), [['setSize', 301, 101, false]], 'the pixels of the box, as updateViewportSize gives them (item 117)');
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
  const image = { url: 'http://t/a.png', src: 'http://t/a.png', width: 0, height: 0, addEventListener: (t, l) => { if (t === 'load') listeners.push(l); }, removeEventListener() {}, finish() { this.width = this.height = 4; listeners.forEach((l) => l()); } };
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

// --- The lighting (the lighting plan, Task 2, step 4: setLighting, the sky pass, the ratio at Low, Auto's level, getRenderInfo; rulings P-F5, P-F7, P-F8, P-F9) ----------

/** A lit view: a home at noon in Madrid, its lighting (settings `settings`, no storage), environment maps from a recording generator, a scene with a lit shape and a background whose upper half is named the sky. */
function litView(options = {}) {
  const env = setup(options);
  const { page, canvas } = env;
  canvas.gl.getExtension = (name) => (name === 'WEBGL_debug_renderer_info' && options.debugName !== undefined ? { UNMASKED_RENDERER_WEBGL: 'UNMASKED_RENDERER_WEBGL' } : null);
  canvas.gl.RENDERER = 'RENDERER';
  canvas.gl.MAX_TEXTURE_SIZE = 'MAX_TEXTURE_SIZE';
  const parameters = { DEPTH_BITS: 24, UNMASKED_RENDERER_WEBGL: options.debugName, RENDERER: options.maskedName === undefined ? 'WebKit WebGL' : options.maskedName, MAX_TEXTURE_SIZE: options.maxTextureSize === undefined ? 16384 : options.maxTextureSize };
  canvas.gl.getParameter = (name) => parameters[name];
  page.navigator = { hardwareConcurrency: options.cores === undefined ? 4 : options.cores };
  // a clock a second further at each reading: the environment map is never held back by its throttle (whose timer this page's setTimeout refuses)
  let clock = 0;
  page.HomeLighting.now = () => { clock += 1000; return clock; };
  // the vegetation's throttle likewise never holds a layout back (its timer would be this page's setTimeout, which refuses a delay)
  page.HomeVegetation.now = () => { clock += 1000; return clock; };
  const generators = [];
  page.ThreeSky.createGenerator = (renderer) => {
    const generator = { renderer, made: 0, fromScene() { generator.made++; return { texture: new page.Three.Texture(), dispose() {} }; }, dispose() {} };
    generators.push(generator);
    return generator;
  };
  const home = new page.Home();
  home.getCompass().setLatitude(Math.fround(40.4168 * Math.PI / 180));
  home.getCompass().setLongitude(Math.fround(-3.7038 * Math.PI / 180));
  home.getCompass().setTimeZone('Europe/Madrid');
  home.getCamera().setTime(Date.UTC(2026, 5, 21, 12));
  const lighting = new page.HomeLighting(home, options.storage === undefined ? null : options.storage);
  if (options.settings !== undefined) lighting.applySettings(options.settings);
  const kit = sceneKit(page);
  const sky = kit.shape(new kit.Appearance3D(), kit.triangles());
  sky.setName(page.ThreeScene.SKY_NAME);
  const ground = kit.shape(new kit.Appearance3D(), kit.triangles());
  const backgroundGroup = new kit.Group3D();
  backgroundGroup.addChild(sky);
  backgroundGroup.addChild(ground);
  const scene = kit.branch(kit.shape(new kit.Appearance3D(), kit.triangles()), new kit.DirectionalLight3D([1, 1, 1], [0, -1, 0]), new kit.Background3D(backgroundGroup));
  const view = new page.HTMLCanvas3D('view');
  return Object.assign(env, { view, lighting, home, generators, scene, sky, kit });
}

test('setLighting: physical materials, none of the graph\'s lights, the lighting configured on the view\'s scenes; a frame draws the realistic sky, then the background with its sky hidden (ruling P-F5), then the scene', () => {
  const { page, view, lighting, scene, record, runFrames, runTimers, last } = litView();
  view.setLighting(lighting);
  view.setScene(scene);
  runFrames();
  record.length = 0;
  runTimers();
  const renders = record.filter((call) => call[0] === 'render');
  assert.equal(renders.length, 3);
  assert.equal(renders[0][1], lighting.getSkyScene());
  const [, background, , , , backgroundMaterials] = renders[1];
  assert.equal(background.children.some((o) => o.isDirectionalLight), true, 'the lighting\'s copy in the background');
  assert.deepEqual(backgroundMaterials.map((m) => m.shown), [false, true], 'the background\'s sky hidden, its ground drawn');
  assert.ok(backgroundMaterials[1].material instanceof page.Three.MeshStandardMaterial);
  const sceneMaterials = renders[2][5];
  assert.ok(sceneMaterials[0].material instanceof page.Three.MeshStandardMaterial, 'physical');
  assert.equal(objectsOf(renders[2][1], (o) => o.isDirectionalLight).length, 1, 'the lighting\'s light alone');
  assert.equal(last().toneMapping, page.Three.NeutralToneMapping);
  close(last().toneMappingExposure, lighting.getExposure(), 'the exposure of the sky model');
  assert.notEqual(renders[2][1].environment, null);
  // after the frame the background's sky is shown again (a plain sky draws it)
  record.length = 0;
  lighting.applySettings({ quality: 'auto', toneMapping: 'neutral', sky: 'plain' });
  view.repaint();
  runFrames();
  const plain = record.filter((call) => call[0] === 'render');
  assert.equal(plain.length, 2, 'no sky pass');
  assert.deepEqual(plain[0][5].map((m) => m.shown), [true, true]);
});

const close = (actual, expected, message) => assert.ok(Math.abs(actual - expected) < 1e-9, `${message}: ${actual} != ${expected}`);

test('the lighting asks the renderer before the frame clears the canvas, with the view\'s renderer and camera', () => {
  const { view, lighting, scene, record, runFrames, runTimers, last } = litView();
  const calls = [];
  const beforeRender = lighting.beforeRender.bind(lighting);
  lighting.beforeRender = (renderer, camera) => { calls.push([renderer, camera, record.length]); beforeRender(renderer, camera); };
  view.setLighting(lighting);
  view.setScene(scene);
  runFrames();
  record.length = 0;
  calls.length = 0;
  runTimers();
  assert.equal(calls.length, 1);
  assert.equal(calls[0][0], last());
  assert.equal(calls[0][1], view.camera);
  assert.equal(calls[0][2], 0, 'before the clear');
});

test('S8: the pixel ratio is 1 at Low and the screen\'s (up to 2) at Medium and High, taken at the next frame when the quality changes', () => {
  const { view, lighting, scene, record, runFrames, runTimers } = litView({ ratio: 2, settings: { quality: 'low', toneMapping: 'neutral', sky: 'realistic' } });
  view.setLighting(lighting);
  assert.deepEqual(record.filter((c) => c[0] === 'setPixelRatio').map((c) => c[1]), [2, 1], 'the screen\'s, then Low\'s');
  view.setScene(scene);
  runFrames();
  runTimers();
  record.length = 0;
  lighting.applySettings({ quality: 'medium', toneMapping: 'neutral', sky: 'realistic' });
  view.repaint();
  runFrames();
  assert.deepEqual(record.filter((c) => c[0] === 'setPixelRatio').map((c) => c[1]), [2]);
  record.length = 0;
  view.setLighting(null);
  assert.deepEqual(record.filter((c) => c[0] === 'setPixelRatio').map((c) => c[1]), [], 'no lighting: the screen\'s, unchanged');
});

test('S8, ruling P-F7: setLighting tells the lighting the level of Auto of this graphics card: the unmasked renderer name, else the masked one, the cores and the largest texture', () => {
  const cases = [
    [{ debugName: 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)))', cores: 16 }, 'medium'],
    [{ debugName: 'NVIDIA GeForce RTX', cores: 8, maxTextureSize: 16384 }, 'high'],
    [{ debugName: 'NVIDIA GeForce RTX', cores: 8, maxTextureSize: 8192 }, 'medium'],
    [{ maskedName: 'llvmpipe (LLVM 15.0.6, 256 bits)', cores: 8 }, 'medium'],
    [{ maskedName: 42, cores: 8, maxTextureSize: 'no' }, 'medium'],
  ];
  for (const [options, level] of cases) {
    const { view, lighting } = litView(options);
    view.setLighting(lighting);
    assert.equal(lighting.getQuality(), level, JSON.stringify(options));
  }
  // no navigator: one core
  const { page, view, lighting } = litView({ debugName: 'NVIDIA', maxTextureSize: 16384 });
  delete page.navigator;
  view.setLighting(lighting);
  assert.equal(lighting.getQuality(), 'medium');
});

test('ruling P-F8, V-L-W: getRenderInfo gives the programs the renderer compiled, the shadow maps drawn again, the environment maps made, the textures it holds and the calls and triangles of the last whole frame (the renderer\'s count off and reset at the start of each frame); without a lighting no map and no vegetation', () => {
  const { view, lighting, scene, runFrames, runTimers, last } = litView();
  assert.deepEqual({ ...view.getRenderInfo() }, { programs: 0, shadowUpdates: 0, environmentMaps: 0, textures: 0, calls: 0, triangles: 0, vegetation: null });
  view.setLighting(lighting);
  view.setScene(scene);
  const resets = last().info.resets;
  runFrames();
  runTimers();
  assert.ok(last().info.resets > resets, 'a frame resets the count once at its start');
  const framesResets = last().info.resets;
  last().info.programs = [{}, {}, {}];
  last().info.memory.textures = 7;
  last().info.render.calls = 11;
  last().info.render.triangles = 2468;
  // Medium (Auto's level of this card) has shadow maps (Task 3): drawn at the first frame and again after the context came back
  assert.equal(last().shadowMap.enabled, true);
  lighting.contextRestored();
  view.repaint();
  runFrames();
  assert.ok(last().info.resets > framesResets);
  const info = { ...view.getRenderInfo() };
  assert.deepEqual(info.vegetation, lighting.getVegetation().getInfo());
  assert.deepEqual({ ...info, vegetation: null }, { programs: 3, shadowUpdates: 2, environmentMaps: 2, textures: 7, calls: 11, triangles: 2468, vegetation: null });
});

test('ruling P-F9: the browser giving the context back tells the lighting, which makes its environment map again at the next frame', () => {
  const { canvas, view, lighting, scene, runFrames, runTimers, generators } = litView();
  view.setLighting(lighting);
  view.setScene(scene);
  runFrames();
  runTimers();
  assert.equal(generators.length, 1);
  let told = 0;
  const contextRestored = lighting.contextRestored.bind(lighting);
  lighting.contextRestored = () => { told++; contextRestored(); };
  canvas.listeners.filter(([type]) => type === 'webglcontextrestored').forEach(([, l]) => l());
  assert.equal(told, 1);
  assert.equal(runFrames(), 1);
  assert.equal(generators.length, 2, 'made again');
});

test('setLighting(null) and clear() give the view its own lighting back: materials of today, the graph\'s lights, the tone mapping at the view\'s exposure', () => {
  const { page, view, lighting, scene, record, runFrames, runTimers, last, kit } = litView();
  view.setLighting(lighting);
  view.setScene(scene);
  runFrames();
  runTimers();
  view.setLighting(null);
  close(last().toneMappingExposure, 1.4, 'the view\'s exposure');
  view.setScene(kit.branch(kit.shape(new kit.Appearance3D(), kit.triangles()), new kit.DirectionalLight3D([1, 1, 1], [0, -1, 0])));
  runFrames();
  record.length = 0;
  runTimers();
  let renders = record.filter((call) => call[0] === 'render');
  assert.ok(!(renders[1][5][0].material instanceof page.Three.MeshStandardMaterial), 'today\'s material');
  assert.equal(objectsOf(renders[1][1], (o) => o.isDirectionalLight).length, 1, 'the graph\'s light alone: the lighting\'s taken out');
  assert.equal(renders[1][1].fog, null);
  // clear(): the same, for a lit view
  view.setLighting(lighting);
  lighting.dispose();
  view.clear();
  view.setScene(kit.branch(kit.shape(new kit.Appearance3D(), kit.triangles()), new kit.DirectionalLight3D([1, 1, 1], [0, -1, 0])));
  runFrames();
  record.length = 0;
  runTimers();
  renders = record.filter((call) => call[0] === 'render');
  assert.equal(renders.length, 2, 'no sky pass');
  assert.ok(!(renders[1][5][0].material instanceof page.Three.MeshStandardMaterial));
  assert.equal(objectsOf(renders[1][1], (o) => o.isDirectionalLight).length, 1, 'the graph\'s light alone');
  // another lighting takes the first one's place
  const second = new page.HomeLighting(new page.Home(), null);
  view.setLighting(lighting);
  view.setLighting(second);
  const lights = objectsOf(renders[1][1], (o) => o.isDirectionalLight);
  assert.equal(lights.length, 2, 'the graph\'s light, built before, and the second lighting\'s');
  assert.ok(lights.includes(second.sun) && !lights.includes(lighting.sun), 'the first one\'s taken out');
});

const objectsOf = (root, predicate) => { const found = []; root.traverse((o) => { if (predicate(o)) found.push(o); }); return found; };

// --- Task 3 of the lighting plan: Auto measured by the frames (S8), the camera of the frame given to the lighting, no shadow maps without a lighting -------------------

/** A storage that keeps strings, as localStorage does. */
const keeping = () => { const map = new Map(); return { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, map }; };

/** Runs the frames and timers the view asks until it asks none (at most `limit` rounds); returns the frames run. */
const settle = (env, limit = 100) => { let frames = 0; for (let i = 0; i < limit; i++) { const run = env.runFrames() + env.runTimers(); frames += run; if (run === 0) return frames; } throw new Error('the view never settles'); };

test('S8: with Auto, from the first complete frame 12 frames are drawn in a row; a median interval above 34 ms steps High down to Medium, the floor of Auto (never Low, owner\'s decision 2026-12-23): 40 ms frames from High give Medium, kept for the renderer\'s name', () => {
  const storage = keeping();
  const env = litView({ debugName: 'NVIDIA GeForce RTX', cores: 8, maxTextureSize: 16384, storage });
  const { page, view, lighting, scene } = env;
  const saved = page.HTMLCanvas3D.now;
  let clock = 0;
  page.HTMLCanvas3D.now = () => { clock += 40; return clock; };
  try {
    assert.equal(page.HTMLCanvas3D.PROBE_FRAMES, 12);
    assert.equal(page.HTMLCanvas3D.PROBE_LIMIT, 34);
    view.setLighting(lighting);
    assert.equal(lighting.getQuality(), 'high', 'the card\'s level before the measure');
    const levels = [];
    lighting.addChangeListener(() => levels.push(lighting.getQuality()));
    view.setScene(scene);
    const frames = settle(env);
    assert.deepEqual(levels.filter((level, i) => level !== levels[i - 1]), ['medium']);
    assert.equal(lighting.getQuality(), 'medium');
    assert.ok(frames >= 13, `${frames} frames`);
    assert.equal(storage.map.get('sweethome3d.lighting.auto.NVIDIA GeForce RTX'), 'medium');
    // measured once: later frames are not measured
    const before = clock;
    view.repaint();
    settle(env);
    assert.equal(clock, before);
  } finally {
    page.HTMLCanvas3D.now = saved;
  }
});

test('S8: 20 ms frames keep High (kept); a kept level is read before the measure, which is then not made; a quality chosen by hand is not measured', () => {
  const storage = keeping();
  const fast = litView({ debugName: 'GPU', cores: 8, maxTextureSize: 16384, storage });
  const saved = fast.page.HTMLCanvas3D.now;
  let clock = 0;
  let readings = 0;
  fast.page.HTMLCanvas3D.now = () => { readings++; clock += 20; return clock; };
  try {
    fast.view.setLighting(fast.lighting);
    fast.view.setScene(fast.scene);
    settle(fast);
    assert.equal(fast.lighting.getQuality(), 'high');
    assert.equal(readings, 13, 'one measure of 12 intervals');
    assert.equal(storage.map.get('sweethome3d.lighting.auto.GPU'), 'high');
  } finally {
    fast.page.HTMLCanvas3D.now = saved;
  }
  // a second page on the same card: the kept level, no measure
  storage.map.set('sweethome3d.lighting.auto.GPU', 'medium');
  const kept = litView({ debugName: 'GPU', cores: 8, maxTextureSize: 16384, storage });
  readings = 0;
  kept.page.HTMLCanvas3D.now = () => { readings++; return 0; };
  kept.view.setLighting(kept.lighting);
  assert.equal(kept.lighting.getQuality(), 'medium');
  kept.view.setScene(kept.scene);
  const keptFrames = settle(kept);
  assert.ok(keptFrames <= 2, `the frames of the scene alone: ${keptFrames}`);
  assert.equal(readings, 0);
  // High chosen by hand: no measure
  const chosen = litView({ debugName: 'Other', storage: keeping(), settings: { quality: 'high', toneMapping: 'neutral', sky: 'realistic' } });
  readings = 0;
  chosen.page.HTMLCanvas3D.now = () => { readings++; return 0; };
  chosen.view.setLighting(chosen.lighting);
  chosen.view.setScene(chosen.scene);
  assert.equal(settle(chosen), keptFrames);
  assert.equal(readings, 0);
  // no scene, no measure
  const empty = litView({ debugName: 'Other', storage: keeping() });
  readings = 0;
  empty.page.HTMLCanvas3D.now = () => { readings++; return 0; };
  empty.view.setLighting(empty.lighting);
  settle(empty);
  assert.equal(readings, 0);
});

test('ruling T4-A (lighting plan, Task 4): Auto chosen again in the menu clears the level kept for this renderer and measures it again from the card\'s level (a Low kept by an older page is read as Medium, the floor of Auto, and Auto chosen again measures from the card\'s level)', () => {
  const storage = keeping();
  storage.map.set('sweethome3d.lighting.auto.GPU', 'low');
  const env = litView({ debugName: 'GPU', cores: 8, maxTextureSize: 16384, storage });
  const { page, view, lighting, scene } = env;
  const saved = page.HTMLCanvas3D.now;
  let clock = 0;
  let readings = 0;
  page.HTMLCanvas3D.now = () => { readings++; clock += 20; return clock; };
  try {
    view.setLighting(lighting);
    view.setScene(scene);
    settle(env);
    assert.equal(lighting.getQuality(), 'medium', 'the Low kept reads as Medium');
    assert.equal(readings, 0, 'not measured');
    lighting.applySettings({ quality: 'medium', toneMapping: 'neutral', sky: 'realistic' });
    settle(env);
    assert.equal(readings, 0, 'a manual quality is not measured');
    assert.equal(storage.map.get('sweethome3d.lighting.auto.GPU'), 'low', 'and keeps the level of Auto');
    lighting.applySettings({ quality: 'auto', toneMapping: 'neutral', sky: 'realistic' });
    view.repaint();
    settle(env);
    assert.equal(readings, 13, 'one measure of 12 intervals');
    assert.equal(lighting.getQuality(), 'high', 'from the card\'s level, 20 ms frames keep it');
    assert.equal(storage.map.get('sweethome3d.lighting.auto.GPU'), 'high', 'the new level kept');
  } finally {
    page.HTMLCanvas3D.now = saved;
  }
});

test('S8: the measure waits for the first complete frame: while textures load, frames are not measured', () => {
  const env = litView({ debugName: 'GPU', cores: 8, maxTextureSize: 16384, storage: keeping() });
  let readings = 0;
  env.page.HTMLCanvas3D.now = () => { readings++; return readings * 50; };
  let complete = false;
  env.view.isLoadingCompleted = () => complete;
  env.view.setLighting(env.lighting);
  env.view.setScene(env.scene);
  settle(env);
  assert.equal(readings, 0, 'loading');
  complete = true;
  env.view.repaint();
  settle(env);
  assert.equal(readings, 13);
  assert.equal(env.lighting.getQuality(), 'medium');
});

test('Auto never goes below Medium: slow frames on a software renderer (SwiftShader, 16 cores) start at Medium, are not measured and keep Medium; a card that starts Medium is not measured either', () => {
  for (const options of [{ debugName: 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)))', cores: 16, maxTextureSize: 16384 }, { debugName: 'Intel Iris', cores: 4, maxTextureSize: 16384 }]) {
    const storage = keeping();
    const env = litView({ ...options, storage });
    let readings = 0;
    env.page.HTMLCanvas3D.now = () => { readings += 1; return readings * 500; };
    env.view.setLighting(env.lighting);
    env.view.setScene(env.scene);
    settle(env);
    assert.equal(env.lighting.getQuality(), 'medium', options.debugName);
    assert.equal(readings, 0, `${options.debugName}: not measured`);
    assert.equal(storage.map.size, 0, 'nothing kept');
  }
});

test('lighting plan Task 3: the lighting is given the camera of the frame being drawn (the lamps nearest to it), not the one of the frame before; setLighting(null) turns the shadow maps off', () => {
  const { view, lighting, scene, runFrames, runTimers, last } = litView();
  const seen = [];
  const beforeRender = lighting.beforeRender.bind(lighting);
  lighting.beforeRender = (renderer, camera) => { seen.push(camera.matrixWorldInverse.elements.slice()); beforeRender(renderer, camera); };
  view.setLighting(lighting);
  view.setScene(scene);
  runFrames();
  runTimers();
  const drawn = view.camera.matrixWorldInverse.elements.slice();
  assert.deepEqual(seen[seen.length - 1], drawn);
  // the view moves: the next frame's lighting has the new camera
  const transform = view.viewPlatformTransform.slice();
  transform[12] += 100;
  view.viewPlatformTransform.set(transform);
  view.repaint();
  runFrames();
  assert.deepEqual(seen[seen.length - 1], view.camera.matrixWorldInverse.elements.slice());
  assert.notDeepEqual(seen[seen.length - 1], drawn);
  assert.equal(last().shadowMap.enabled, true);
  view.setLighting(null);
  assert.equal(last().shadowMap.enabled, false);
});

test('S8: the clock of the measure is the real one unless a test replaces it', () => {
  const { page } = litView();
  assert.ok(Math.abs(page.HTMLCanvas3D.now() - Date.now()) < 1000);
});
