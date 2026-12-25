// ThreeTextures (sh3djs/src/three/ThreeTextures.ts: the textures of the Three.js drawing; the plan "The 3D drawing on Three.js", Task 3, step 1), against the base's drawing,
// `git show 841d2e0e:sh3djs/src/HTMLCanvas3D.js` (cited HC3D:<line>): one texture for each `url` (prepareTexture, HC3D:931-962, the search by `image.url` at HC3D:934-939), a texture bound at once when
// the image has a width (HC3D:944-945) and waited for with a `load` listener when it has none (HC3D:946-954), repeat wrapping and the filters of a power-of-two image (bindTexture, HC3D:1006-1024; the
// resize to a power of two, HC3D:970-994, goes: WebGL 2 repeats a texture of any size), the image flipped (HC3D:1008), and isLoadingCompleted, which asks that every texture used be `bound` (HC3D:1412-1431).
// Defect 846 (an image with no source counts as loaded) was withdrawn in the fix round 1: no page path leaves an image with no source (ModelLoader gives it one at once), and the base waits for its load too.
// Ours (rulings T3-T3-n, the report of the task): the texture is not premultiplied at upload (the material premultiplies, so a partly transparent texel is weighted once, as the base's shader did).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

/** A page with Three.js and the drawing's classes. */
const page = () => loadCore({ three: true });

/** An image the test controls: `width` 0 until `finish()` (or for ever when `fail()` ends it), with the `load` and `error` listeners it was given. */
function fakeImage({ url, src = 'data:image/png;base64,AAAA', width = 0 } = {}) {
  const image = {
    url, src, width, height: width, listeners: [], errorListeners: [],
    addEventListener(type, listener) { assert.ok(type === 'load' || type === 'error', type); (type === 'load' ? this.listeners : this.errorListeners).push(listener); },
    removeEventListener(type, listener) {
      assert.ok(type === 'load' || type === 'error', type);
      if (type === 'load') this.listeners = this.listeners.filter((l) => l !== listener);
      else this.errorListeners = this.errorListeners.filter((l) => l !== listener);
    },
    finish() { this.width = this.height = 4; for (const l of this.listeners.slice()) l(); },
    // a decode that failed: the browser sends `error` and the image keeps no pixels
    fail() { for (const l of this.errorListeners.slice()) l(); },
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
  assert.equal(textures.isLoadingCompleted(), true);
});

test('a texture is repeated and flipped as the base binds it (HC3D:1008-1018), filtered with trilinear mipmaps (Task 6, step 1: the owner\'s look decision, the base used the nearest mipmap)', () => {
  const { p, textures } = setup();
  const t = textures.acquire(fakeImage({ url: 'u', width: 4 }), undefined);
  assert.equal(t.wrapS, p.Three.RepeatWrapping);
  assert.equal(t.wrapT, p.Three.RepeatWrapping);
  assert.equal(t.magFilter, p.Three.LinearFilter);
  assert.equal(t.minFilter, p.Three.LinearMipmapLinearFilter);
  assert.equal(t.flipY, true);
  assert.equal(t.colorSpace, p.Three.SRGBColorSpace, 'Task 6, step 3: the image is sRGB, converted to linear when it is read');
  assert.equal(t.premultiplyAlpha, false);
  assert.equal(t.generateMipmaps, true);
  assert.equal(t.matrixAutoUpdate, false);
  assert.deepEqual(Array.from(t.matrix.elements), [1, 0, 0, 0, 1, 0, 0, 0, 1]);
});

test('Task 6, step 1: a texture asks for the anisotropy the view gives (one by default), a clone too, and the value is read when the texture is made', () => {
  const p = page();
  assert.equal(new p.ThreeTextures(() => {}).acquire(fakeImage({ url: 'u', width: 4 }), undefined).anisotropy, 1, 'one without a source');
  let level = 16;
  const textures = new p.ThreeTextures(() => {}, () => level);
  const image = fakeImage({ url: 'u', width: 4 });
  const plain = textures.acquire(image, undefined);
  const clone = textures.acquire(image, [0, 1, 0, -1, 0, 0, 0.5, 0.25, 1]);
  assert.equal(plain.anisotropy, 16);
  assert.equal(clone.anisotropy, 16);
  level = 4;
  assert.equal(textures.acquire(fakeImage({ url: 'other', width: 4 }), undefined).anisotropy, 4);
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

test('an image still loading keeps isLoadingCompleted() false, then its textures are uploaded and one repaint is asked (HC3D:946-954)', () => {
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

test('an image with no source yet is waited for like any image: a src set after the texture was made is uploaded when it loads, as the base did (HC3D:944-954; ModelLoader sets the image, then its src)', () => {
  const { textures, repaints } = setup();
  const image = fakeImage({ url: 'u', src: '' });
  const t = textures.acquire(image, undefined);
  assert.equal(textures.isLoadingCompleted(), false);
  assert.equal(image.listeners.length, 1);
  assert.equal(t.version, 0);
  assert.equal(textures.isReady(t), false);
  image.src = 'data:image/png;base64,AAAA';
  image.finish();
  assert.ok(t.version > 0);
  assert.equal(textures.isReady(t), true);
  assert.equal(textures.isLoadingCompleted(), true);
  assert.equal(repaints.count, 1);
});

test('a texture without a transformation has the identity matrix, whatever the use that was made before it (the base used the identity, HC3D:1295-1297)', () => {
  const { textures } = setup();
  const image = fakeImage({ url: 'u', width: 4 });
  const rotated = [0, 1, 0, -1, 0, 0, 0, 0, 1];
  const a = textures.acquire(image, rotated);
  const b = textures.acquire(image, undefined);
  assert.notEqual(a, b);
  assert.deepEqual(Array.from(a.matrix.elements), rotated);
  assert.deepEqual(Array.from(b.matrix.elements), [1, 0, 0, 0, 1, 0, 0, 0, 1]);
  // and the other way round
  const other = fakeImage({ url: 'v', width: 4 });
  const plain = textures.acquire(other, undefined);
  const moved = textures.acquire(other, rotated);
  assert.deepEqual(Array.from(plain.matrix.elements), [1, 0, 0, 0, 1, 0, 0, 0, 1]);
  assert.deepEqual(Array.from(moved.matrix.elements), rotated);
});

test('isReady tells whether the image of a texture is there; the load listener is told with each texture before the repaint', () => {
  const { textures, repaints } = setup();
  const told = [];
  textures.setLoadListener((texture) => told.push([texture, repaints.count]));
  const image = fakeImage({ url: 'u' });
  const a = textures.acquire(image, undefined);
  const b = textures.acquire(image, [1, 0, 0, 0, 1, 0, 1, 0, 1]);
  assert.deepEqual([textures.isReady(a), textures.isReady(b)], [false, false]);
  image.finish();
  assert.deepEqual(told, [[a, 0], [b, 0]]);
  assert.deepEqual([textures.isReady(a), textures.isReady(b)], [true, true]);
  assert.equal(repaints.count, 1);
  const loaded = textures.acquire(fakeImage({ url: 'w', width: 4 }), undefined);
  assert.equal(textures.isReady(loaded), true);
  assert.equal(textures.isReady(new (page().Three.Texture)()), true, 'a texture that is not ours has nothing to wait for');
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

test('an image that fails to decode ends the wait: loading completed, no listener left, no repaint, and a late load does nothing (defect 867; carried item 110)', () => {
  // base: ThreeTextures waited for `load` alone (HC3D:946-954 of the drawing it replaced did too), so an `error` left isLoadingCompleted() false for ever
  const { textures, repaints } = setup();
  const image = fakeImage({ url: 'broken' });
  const other = fakeImage({ url: 'slow' });
  const t = textures.acquire(image, undefined);
  textures.acquire(other, undefined);
  assert.equal(textures.isLoadingCompleted(), false);
  image.fail();
  assert.equal(textures.isLoadingCompleted(), false, 'the other image is still loading');
  assert.equal(image.listeners.length + image.errorListeners.length, 0);
  // a late load of the same image (it is not a real event, the listener is gone): nothing changes, no repaint is asked, the texture stays unuploaded
  image.finish();
  assert.equal(repaints.count, 0);
  assert.equal(t.version, 0);
  assert.equal(textures.isReady(t), false, 'a failed image has no texture to show');
  other.fail();
  assert.equal(textures.isLoadingCompleted(), true);
  assert.equal(repaints.count, 0);
  // the texture of the failed image is still there and still released as any: nothing is waited for twice
  textures.release(t);
  assert.equal(textures.isLoadingCompleted(), true);
});

test('an image that loads removes its error listener, and one that is released while loading leaves neither listener', () => {
  const { textures } = setup();
  const loaded = fakeImage({ url: 'a' });
  textures.acquire(loaded, undefined);
  loaded.finish();
  assert.equal(loaded.errorListeners.length, 0);
  const released = fakeImage({ url: 'b' });
  textures.release(textures.acquire(released, undefined));
  assert.equal(released.listeners.length + released.errorListeners.length, 0);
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

// --- Cutouts (the lighting plan, Task 2, step 2; the lighting design, docs/superpowers/specs/2026-12-21-lighting-design.md, section 5.2, ruling L-R; ruling P-F24) -------

/**
 * A page whose document makes the 64 x 64 canvases the measure draws into: drawing an image gives the canvas the alpha values of `image.alphaAt(x, y)` (0 to 255) at each
 * pixel of the copy; `drawThrows` stands for a canvas the browser refuses to read (an image of another origin), `noContext` for a canvas with no 2D context.
 */
function cutoutPage() {
  const made = [];
  const p = loadCore({
    three: true,
    prepare: (context) => {
      context.document = {
        createElement(name) {
          assert.equal(name, 'canvas');
          const canvas = {
            width: 0, height: 0, drawn: [],
            getContext(type) {
              assert.equal(type, '2d');
              if (canvas.noContext) return null;
              return {
                drawImage(image, x, y, width, height) { canvas.drawn.push([image, x, y, width, height]); if (image.drawThrows) throw new Error('SecurityError'); canvas.image = image; },
                getImageData(x, y, width, height) {
                  assert.deepEqual([x, y, width, height, canvas.width, canvas.height], [0, 0, 64, 64, 64, 64]);
                  const data = new Uint8ClampedArray(width * height * 4);
                  for (let i = 0; i < width * height; i++) data[i * 4 + 3] = canvas.image.alphaAt(i % width, Math.floor(i / width));
                  return { data };
                },
              };
            },
          };
          canvas.noContext = made.noContext === true;
          made.push(canvas);
          return canvas;
        },
      };
    },
  });
  const textures = new p.ThreeTextures(() => {});
  return { p, textures, made };
}
const alphaImage = (alphaAt, { transparent = true, width = 4 } = {}) => ({ ...fakeImage({ url: `u${Math.random()}`, width }), transparent, alphaAt });

test('a cutout: an image marked transparent whose 64 x 64 copy has half its alpha values 0 and half 255; measured once for the image, whatever its textures', () => {
  const { textures, made } = cutoutPage();
  const image = alphaImage((x) => (x < 32 ? 0 : 255));
  const texture = textures.acquire(image, undefined);
  assert.equal(textures.isCutout(texture), true);
  assert.equal(made.length, 1);
  assert.deepEqual(made[0].drawn.map(([drawn, ...rest]) => [drawn === image, ...rest]), [[true, 0, 0, 64, 64]]);
  const clone = textures.acquire(image, [2, 0, 0, 0, 2, 0, 0, 0, 1]);
  assert.notEqual(clone, texture);
  assert.equal(textures.isCutout(clone), true);
  assert.equal(textures.isCutout(texture), true);
  assert.equal(made.length, 1, 'measured once');
});

test('not a cutout: a gradient alpha, an opaque image (ruling P-F24: not marked transparent, so not measured), an image still loading, an unknown texture', () => {
  const { textures, made } = cutoutPage();
  const gradient = alphaImage((x) => x * 4);
  assert.equal(textures.isCutout(textures.acquire(gradient, undefined)), false);
  assert.equal(made.length, 1);
  // an opaque image: every alpha 255, which is binary; the texture manager did not mark it transparent: not measured, not a cutout
  const opaque = alphaImage(() => 255, { transparent: false });
  assert.equal(textures.isCutout(textures.acquire(opaque, undefined)), false);
  const unmarked = { ...fakeImage({ url: 'v', width: 4 }), alphaAt: () => 0 };
  assert.equal(textures.isCutout(textures.acquire(unmarked, undefined)), false);
  assert.equal(made.length, 1, 'the opaque images were not measured');
  // loading: not measured until it is there
  const loading = alphaImage((x) => (x < 32 ? 0 : 255), { width: 0 });
  const later = textures.acquire(loading, undefined);
  assert.equal(textures.isCutout(later), false);
  assert.equal(made.length, 1);
  loading.finish();
  assert.equal(textures.isCutout(later), true);
  assert.equal(made.length, 2);
  const other = cutoutPage();
  assert.equal(textures.isCutout(new other.p.Three.Texture()), false);
});

test('the 95 % threshold: alpha values below 0.1 or above 0.9 count; 95 % of them is a cutout, fewer is not', () => {
  const { textures } = cutoutPage();
  // 4096 pixels: 3892 binary is 95.02 %, 3891 is 94.99 %
  const mostly = (binary, middle) => alphaImage((x, y) => (y * 64 + x < binary ? (x % 2 === 0 ? 25 : 230) : middle));
  assert.equal(textures.isCutout(textures.acquire(mostly(3892, 128), undefined)), true);
  assert.equal(textures.isCutout(textures.acquire(mostly(3891, 128), undefined)), false);
  // 26 and 229 are not below 0.1 nor above 0.9
  assert.equal(textures.isCutout(textures.acquire(mostly(0, 26), undefined)), false);
  assert.equal(textures.isCutout(textures.acquire(mostly(0, 229), undefined)), false);
});

test('a copy the browser refuses to read (another origin) and a canvas with no 2D context are not cutouts', () => {
  const { textures, made } = cutoutPage();
  const tainted = { ...alphaImage(() => 0), drawThrows: true };
  assert.equal(textures.isCutout(textures.acquire(tainted, undefined)), false);
  made.noContext = true;
  assert.equal(textures.isCutout(textures.acquire(alphaImage(() => 0), undefined)), false);
  assert.equal(made.length, 2);
});

test('the lighting plan, Task 5 (S10, the natural ground\'s relief): a texture acquired as data (a normal or a roughness map) is linear, its own texture beside the sRGB one of the same image and transformation, released as any', () => {
  const { p, textures } = setup();
  const image = fakeImage({ url: 'normal.jpg', width: 4 });
  const transform = [2, 0, 0, 0, 2, 0, 0, 0, 1];
  const colour = textures.acquire(image, transform);
  const data = textures.acquire(image, transform, true);
  assert.notEqual(data, colour);
  assert.equal(colour.colorSpace, p.Three.SRGBColorSpace);
  assert.equal(data.colorSpace, p.Three.NoColorSpace);
  assert.deepEqual([...data.matrix.elements], transform);
  assert.equal(textures.acquire(image, transform, true), data, 'the same use again');
  assert.equal(textures.acquire(image, transform, false), colour);
  const gone = disposed(data);
  textures.release(data);
  textures.release(data);
  assert.equal(gone.count, 1);
  assert.equal(textures.acquire(image, transform), colour, 'the sRGB texture stays');
});

test('an image that already failed when its scene asks for it (the model cache hands one image to every later scene) is ended at once, with no texture and no listener', () => {
  // the browser's own state of a decode that failed is `complete` with no pixels; an image with no source yet is `complete` too and is still waited for
  const { textures, repaints } = setup();
  const failed = Object.assign(fakeImage({ url: 'cached' }), { complete: true, naturalWidth: 0 });
  const t = textures.acquire(failed, undefined);
  assert.equal(textures.isLoadingCompleted(), true);
  assert.equal(failed.listeners.length + failed.errorListeners.length, 0);
  assert.equal(textures.isReady(t), false);
  const second = new (page().ThreeTextures)(() => { repaints.count++; });
  second.acquire(Object.assign(fakeImage({ url: 'cached' }), { complete: true, naturalWidth: 0 }), undefined);
  assert.equal(second.isLoadingCompleted(), true, 'the next canvas of the same model does not wait either');
  const unset = Object.assign(fakeImage({ url: 'later', src: '' }), { complete: true, naturalWidth: 0 });
  textures.acquire(unset, undefined);
  assert.equal(textures.isLoadingCompleted(), false, 'an image with no source yet is still being waited for');
  const decoding = Object.assign(fakeImage({ url: 'busy' }), { complete: false, naturalWidth: 0 });
  second.acquire(decoding, undefined);
  assert.equal(second.isLoadingCompleted(), false);
  assert.equal(repaints.count, 0);
});
