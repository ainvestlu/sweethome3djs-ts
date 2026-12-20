// ThreeTextures (sh3djs/src/three/ThreeTextures.ts: the textures of the Three.js drawing; the plan "The 3D drawing on Three.js", Task 3, step 1), against the base's drawing,
// `git show 841d2e0e:sh3djs/src/HTMLCanvas3D.js` (cited HC3D:<line>): one texture for each `url` (prepareTexture, HC3D:931-962, the search by `image.url` at HC3D:934-939), a texture bound at once when
// the image has a width (HC3D:947-948) and waited for with a `load` listener when it has none (HC3D:949-956), repeat wrapping and the filters of a power-of-two image (bindTexture, HC3D:1007-1021; the
// resize to a power of two, HC3D:970-994, goes: WebGL 2 repeats a texture of any size), the image flipped (HC3D:1005), and isLoadingCompleted, which asks that every texture used be `bound` (HC3D:1420-1430).
// Numbered defect (docs/FORK.md): an image with no source is never bound, so the base's isLoadingCompleted stays false for ever (HC3D:949-956 waits for a `load` that never comes, HC3D:1420-1430): defect 846.
// Ours (rulings T3-T3-n, the report of the task): the texture is not premultiplied at upload (the material premultiplies, so a partly transparent texel is weighted once, as the base's shader did).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

/** A page with Three.js and the drawing's classes. */
const page = () => loadCore({ three: true });

/** An image the test controls: `width` 0 until `finish()`, with the `load` listeners it was given. */
function fakeImage({ url, src = 'data:image/png;base64,AAAA', width = 0 } = {}) {
  const image = {
    url, src, width, height: width, listeners: [],
    addEventListener(type, listener) { assert.equal(type, 'load'); this.listeners.push(listener); },
    removeEventListener(type, listener) { assert.equal(type, 'load'); this.listeners = this.listeners.filter((l) => l !== listener); },
    finish() { this.width = this.height = 4; for (const l of this.listeners.slice()) l(); },
  };
  return image;
}

/** The textures of a page, and the repaints they ask. */
function setup() {
  const p = page();
  const repaints = { count: 0 };
  const textures = new p.ThreeTextures(() => { repaints.count++; });
  return { p, textures, repaints };
}

const disposed = (texture) => {
  const state = { count: 0 };
  texture.addEventListener('dispose', () => { state.count++; });
  return state;
};

test('one texture for a url: two image objects with the same url give the same texture, an image without url is its own', () => {
  const { textures } = setup();
  const a = textures.acquire(fakeImage({ url: 'http://t/a.png', width: 4 }), undefined);
  const b = textures.acquire(fakeImage({ url: 'http://t/a.png', width: 4 }), undefined);
  const c = textures.acquire(fakeImage({ url: 'http://t/c.png', width: 4 }), undefined);
  assert.equal(a, b);
  assert.notEqual(a, c);
  const lonely = fakeImage({ width: 4 });
  assert.equal(textures.acquire(lonely, undefined), textures.acquire(lonely, undefined));
  assert.notEqual(textures.acquire(lonely, undefined), textures.acquire(fakeImage({ width: 4 }), undefined));
});

test('an image with no url and no src property (a canvas) is its own texture and counts as loaded', () => {
  const { textures } = setup();
  const canvas = { width: 8, height: 8, addEventListener() {}, removeEventListener() {} };
  const t = textures.acquire(canvas, undefined);
  assert.equal(textures.acquire(canvas, undefined), t);
  assert.ok(t.version > 0);
  const empty = { width: 0, height: 0, addEventListener() { assert.fail('nothing to wait for'); }, removeEventListener() {} };
  textures.acquire(empty, undefined);
  assert.equal(textures.isLoadingCompleted(), true);
});

test('a texture is repeated, flipped and filtered as the base binds it (HC3D:1005-1013), with no colour conversion', () => {
  const { p, textures } = setup();
  const t = textures.acquire(fakeImage({ url: 'u', width: 4 }), undefined);
  assert.equal(t.wrapS, p.Three.RepeatWrapping);
  assert.equal(t.wrapT, p.Three.RepeatWrapping);
  assert.equal(t.magFilter, p.Three.LinearFilter);
  assert.equal(t.minFilter, p.Three.LinearMipmapNearestFilter);
  assert.equal(t.flipY, true);
  assert.equal(t.colorSpace, p.Three.NoColorSpace);
  assert.equal(t.premultiplyAlpha, false);
  assert.equal(t.generateMipmaps, true);
  assert.equal(t.matrixAutoUpdate, false);
  assert.deepEqual(Array.from(t.matrix.elements), [1, 0, 0, 0, 1, 0, 0, 0, 1]);
});

test('a clone for each texture transformation: the same transformation gives the same texture, another one a clone that shares the image, with the matrix of the transformation', () => {
  const { textures } = setup();
  const image = fakeImage({ url: 'u', width: 4 });
  const plain = textures.acquire(image, undefined);
  const rotated = textures.acquire(image, [0, 1, 0, -1, 0, 0, 0.5, 0.25, 1]);
  assert.notEqual(plain, rotated);
  assert.equal(rotated.source, plain.source);
  assert.equal(rotated.image, image);
  assert.deepEqual(Array.from(rotated.matrix.elements), [0, 1, 0, -1, 0, 0, 0.5, 0.25, 1]);
  assert.equal(textures.acquire(image, [0, 1, 0, -1, 0, 0, 0.5, 0.25, 1]), rotated);
  assert.notEqual(textures.acquire(image, [0, 1, 0, -1, 0, 0, 0.5, 0.25, 2]), rotated);
  assert.equal(textures.acquire(image, undefined), plain);
  assert.equal(rotated.wrapS, plain.wrapS);
  assert.equal(rotated.flipY, true);
  // the matrix of the first transformation is the one asked, even when it is the first texture of the image
  const other = fakeImage({ url: 'v', width: 4 });
  assert.deepEqual(Array.from(textures.acquire(other, [2, 0, 0, 0, 3, 0, 0, 0, 1]).matrix.elements), [2, 0, 0, 0, 3, 0, 0, 0, 1]);
});

test('an image that is loaded is uploaded at once and asks no repaint', () => {
  const { textures, repaints } = setup();
  const t = textures.acquire(fakeImage({ url: 'u', width: 4 }), undefined);
  assert.ok(t.version > 0);
  assert.equal(textures.isLoadingCompleted(), true);
  assert.equal(repaints.count, 0);
});

test('an image still loading keeps isLoadingCompleted() false, then its textures are uploaded and one repaint is asked (HC3D:949-956)', () => {
  const { textures, repaints } = setup();
  const image = fakeImage({ url: 'u' });
  const plain = textures.acquire(image, undefined);
  const moved = textures.acquire(image, [1, 0, 0, 0, 1, 0, 1, 0, 1]);
  assert.equal(textures.isLoadingCompleted(), false);
  assert.equal(plain.version, 0);
  assert.equal(moved.version, 0);
  assert.equal(image.listeners.length, 1);
  image.finish();
  assert.equal(textures.isLoadingCompleted(), true);
  assert.ok(plain.version > 0);
  assert.ok(moved.version > 0);
  assert.equal(repaints.count, 1);
  assert.equal(image.listeners.length, 0);
});

test('defect 846: an image with no source counts as loaded, where the base waited for ever (HC3D:949-956, 1420-1430)', () => {
  const { textures, repaints } = setup();
  const image = fakeImage({ url: 'u', src: '' });
  const t = textures.acquire(image, undefined);
  assert.equal(textures.isLoadingCompleted(), true);
  assert.equal(image.listeners.length, 0);
  assert.equal(t.version, 0);
  assert.equal(repaints.count, 0);
});

test('release: a texture is disposed at its last use, the image is forgotten with its last texture, and a release of an unknown texture does nothing', () => {
  const { p, textures } = setup();
  const image = fakeImage({ url: 'u', width: 4 });
  const plain = textures.acquire(image, undefined);
  const again = textures.acquire(image, undefined);
  const rotated = textures.acquire(image, [0, 1, 0, -1, 0, 0, 0, 0, 1]);
  const plainDisposed = disposed(plain);
  const rotatedDisposed = disposed(rotated);
  textures.release(plain);
  assert.equal(plainDisposed.count, 0);
  textures.release(again);
  assert.equal(plainDisposed.count, 1);
  assert.equal(rotatedDisposed.count, 0);
  textures.release(new p.Three.Texture());
  textures.release(rotated);
  assert.equal(rotatedDisposed.count, 1);
  // the image is forgotten: acquiring it again makes a new texture
  const fresh = textures.acquire(image, undefined);
  assert.notEqual(fresh, plain);
});

test('releasing the last texture of an image that is loading stops waiting for it: no listener left, loading completed, no repaint when it comes', () => {
  const { textures, repaints } = setup();
  const image = fakeImage({ url: 'u' });
  const t = textures.acquire(image, undefined);
  assert.equal(textures.isLoadingCompleted(), false);
  textures.release(t);
  assert.equal(image.listeners.length, 0);
  assert.equal(textures.isLoadingCompleted(), true);
  image.finish();
  assert.equal(repaints.count, 0);
});

test('dispose() disposes every texture, leaves no listener on an image and no image loading, and asks no repaint afterwards', () => {
  const { textures, repaints } = setup();
  const loading = fakeImage({ url: 'a' });
  const loaded = fakeImage({ url: 'b', width: 4 });
  const t1 = textures.acquire(loading, undefined);
  const t2 = textures.acquire(loaded, undefined);
  const t3 = textures.acquire(loaded, [0, 1, 0, -1, 0, 0, 0, 0, 1]);
  const states = [disposed(t1), disposed(t2), disposed(t3)];
  textures.dispose();
  assert.deepEqual(states.map((s) => s.count), [1, 1, 1]);
  assert.equal(loading.listeners.length, 0);
  assert.equal(textures.isLoadingCompleted(), true);
  loading.finish();
  assert.equal(repaints.count, 0);
  textures.dispose();
});
