// ImageTools (sh3djs/src/recorder/ImageTools.ts, the recorder project: page-code wave, plan 3b, Task 3). It has no Java original; its reference is the JavaScript at the base
// (`git show e34f276:sh3djs/src/CoreTools.js`, cited CoreTools.js:<line>), upstream's file but for the renames of the waves (ruling P3b-E (3)): isImageWithAlpha (:501-509), the private
// isCanvasWithAlpha it called (:516-527; inlined: nothing else called it) and resize (:536-549). The browser plays through the 'document', 'canvas' stubs of
// tests/unit/support/browser-stubs.mjs, whose fidelity to Chromium is checked by the case "a canvas and an Image" of tests/unit/support/stub-fidelity-cases.cjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, loadWorker } from '../support/core.mjs';

const page = loadCore({ stubs: ['document', 'canvas'] });
const { ImageTools } = page;

/** A loaded Image drawn by `paint(context)` on a canvas of the given size. */
async function picture(width, height, paint) {
  const canvas = page.document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext('2d'));
  const image = new page.Image();
  await new Promise((resolve) => {
    image.addEventListener('load', resolve);
    image.src = canvas.toDataURL();
  });
  return image;
}
const solid = (width, height, color) => picture(width, height, (context) => {
  context.fillStyle = color;
  context.fillRect(0, 0, width, height);
});

/** Records the canvases ImageTools creates and what it draws on them, for the duration of `action`. */
async function watching(action) {
  const original = page.document.createElement;
  const canvases = [];
  page.document.createElement = (name) => {
    const canvas = original(name);
    const context = canvas.getContext('2d');
    const draw = context.drawImage.bind(context);
    canvas.drawn = [];
    context.drawImage = (...args) => {
      canvas.drawn.push(args);
      draw(...args);
    };
    canvases.push(canvas);
    return canvas;
  };
  try {
    return { result: await action(), canvases };
  } finally {
    page.document.createElement = original;
  }
}

test('isImageWithAlpha draws the image on a canvas of its size and tells whether one pixel is not opaque (CoreTools.js:501-527)', async () => {
  const opaque = await solid(4, 3, '#ff0000');
  const { result, canvases } = await watching(() => ImageTools.isImageWithAlpha(opaque));
  assert.equal(result, false);
  assert.equal(canvases.length, 1);
  assert.deepEqual([canvases[0].width, canvases[0].height], [4, 3]);
  assert.deepEqual(canvases[0].drawn, [[opaque, 0, 0, 4, 3]]);
  assert.equal(ImageTools.isImageWithAlpha(await solid(4, 3, 'rgba(255, 0, 0, 0.5)')), true);
  assert.equal(ImageTools.isImageWithAlpha(await solid(4, 3, 'rgba(0, 0, 0, 0)')), true);
});

test('isImageWithAlpha finds a single pixel that is not opaque, wherever it is, and counts any alpha below 255 (CoreTools.js:519-526)', async () => {
  for (const [x, y] of [[0, 0], [2, 1], [3, 2]]) {
    const image = await picture(4, 3, (context) => {
      context.fillStyle = '#00ff00';
      context.fillRect(0, 0, 4, 3);
      context.fillStyle = 'rgba(0, 255, 0, 0.996)';
      context.fillRect(x, y, 1, 1);
    });
    assert.equal(ImageTools.isImageWithAlpha(image), true, `${x},${y}`);
  }
  // an image with no pixel has none that is not opaque
  assert.equal(ImageTools.isImageWithAlpha(await solid(0, 0, '#ff0000')), false);
});

test('isImageWithAlpha throws a TypeError when the canvas has no 2D context, as the base did using the null (ruling P3b-T3-4; CoreTools.js:503)', async () => {
  const image = await solid(2, 2, '#ff0000');
  const original = page.document.createElement;
  page.document.createElement = () => ({ getContext: () => null });
  try {
    assert.throws(() => ImageTools.isImageWithAlpha(image), (ex) => ex.name === 'TypeError' && ex.message === 'The canvas has no 2D context');
    assert.throws(() => ImageTools.resize(image, 2, 2, () => assert.fail('no resized image')), (ex) => ex.name === 'TypeError');
  } finally {
    page.document.createElement = original;
  }
});

test('resize draws the image on a canvas of the target size and hands the image of the canvas, loaded, to onsuccess, once, after the load (CoreTools.js:536-549)', async () => {
  const source = await solid(4, 4, 'rgba(255, 0, 0, 0.5)');
  const calls = [];
  const { result, canvases } = await watching(() => new Promise((resolve) => {
    ImageTools.resize(source, 2, 3, (image) => {
      calls.push(image);
      resolve(image);
    });
    // not before the image of the canvas is loaded
    assert.deepEqual(calls, []);
  }));
  assert.equal(calls.length, 1);
  assert.equal(result, calls[0]);
  assert.deepEqual([canvases.length, canvases[0].width, canvases[0].height], [1, 2, 3]);
  assert.deepEqual(canvases[0].drawn, [[source, 0, 0, 2, 3]]);
  assert.deepEqual([result.width, result.height], [2, 3]);
  assert.match(result.src, /^data:image\/png;base64,/);
  // the alpha of the source is kept by a PNG
  assert.equal(ImageTools.isImageWithAlpha(result), true);
});

test('resize encodes the canvas in the given type, PNG when there is none or it is empty; a JPEG has no alpha (CoreTools.js:546-548)', async () => {
  const source = await solid(4, 4, 'rgba(255, 0, 0, 0.5)');
  const resized = (type) => new Promise((resolve) => ImageTools.resize(source, 2, 2, resolve, type));
  assert.match((await resized(undefined)).src, /^data:image\/png;/);
  assert.match((await resized('')).src, /^data:image\/png;/);
  assert.match((await resized('image/png')).src, /^data:image\/png;/);
  assert.match((await resized('image/webp')).src, /^data:image\/webp;/);
  const jpeg = await resized('image/jpeg');
  assert.match(jpeg.src, /^data:image\/jpeg;/);
  assert.equal(ImageTools.isImageWithAlpha(jpeg), false);
  // a type the browser cannot encode gives PNG
  assert.match((await resized('image/bogus')).src, /^data:image\/png;/);
});

test('ImageTools is a global of the recorder worker too (P3b-C)', () => {
  assert.equal(typeof loadWorker().ImageTools.resize, 'function');
});
