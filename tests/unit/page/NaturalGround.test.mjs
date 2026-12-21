// NaturalGround (sh3djs/src/three/NaturalGround.ts: the relief of the natural ground textures; the lighting plan, Task 5), against the lighting design,
// docs/superpowers/specs/2026-12-21-lighting-design.md, section 10 (cited S10): "normal and roughness maps at 512 px, used only by the ground when its texture's
// catalogue id is one of these (the ground then gets normalMap and roughnessMap)", the five textures Grass (leafy_grass), Gravel (gravel_floor), Soil (dry_ground_01),
// Paving (square_concrete_pavers) and Decking (wood_floor_deck), and the controller's rulings P-F22 (NATURAL_GROUND holds file names) and T5-D, which amends it
// (resolved against the folder of the colour map of the same id in the loaded textures catalogue; the colour map's own URL without the id there). Its images
// are loaded through the page's texture manager (NaturalGround.load), replaced here by a loader the test answers.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const page = loadCore({ three: true });
const { NaturalGround, HomeLighting, HomeTexture, CatalogTexture, URLContent, TextureManager } = page;
const BASE = 'http://127.0.0.1:8295/lib/resources/textures/natural/';

/** A ground texture of the catalogue id <id> whose colour map is at <url>. */
const textureOf = (id, url) => new HomeTexture(new CatalogTexture(id, 'Ground', url === null ? null : new URLContent(url), 200, 200, 'Poly Haven'));

/** Replaces NaturalGround.load by a loader whose calls wait in `calls` ({url, done}) until the test answers them; `restore` puts the page's back. */
function scriptedLoader() {
  const saved = NaturalGround.load;
  const calls = [];
  NaturalGround.load = (url, done) => { calls.push({ url, done }); };
  return { calls, restore: () => { NaturalGround.load = saved; } };
}

const image = (url) => ({ url, width: 512, height: 512 });

test('S10, ruling P-F22: the maps of the five natural textures by catalogue id, as file names beside their colour map; HomeLighting knows the same table', () => {
  assert.deepEqual(JSON.parse(JSON.stringify(NaturalGround.NATURAL_GROUND)), {
    'polyhaven#leafy_grass': { normal: 'grass-normal.jpg', roughness: 'grass-roughness.jpg' },
    'polyhaven#gravel_floor': { normal: 'gravel-normal.jpg', roughness: 'gravel-roughness.jpg' },
    'polyhaven#dry_ground_01': { normal: 'soil-normal.jpg', roughness: 'soil-roughness.jpg' },
    'polyhaven#square_concrete_pavers': { normal: 'paving-normal.jpg', roughness: 'paving-roughness.jpg' },
    'polyhaven#wood_floor_deck': { normal: 'decking-normal.jpg', roughness: 'decking-roughness.jpg' },
  });
  assert.equal(HomeLighting.NATURAL_GROUND, NaturalGround.NATURAL_GROUND);
});

test('rulings P-F22 and T5-D: without a catalogue the file names are resolved against the colour map\'s own URL: its folder, a zip entry\'s folder, or nothing for a URL without one', () => {
  const urls = (texture) => JSON.parse(JSON.stringify(NaturalGround.urlsOf(texture)));
  assert.deepEqual(urls(textureOf('polyhaven#leafy_grass', `${BASE}grass.jpg`)),
    { color: `${BASE}grass.jpg`, normal: `${BASE}grass-normal.jpg`, roughness: `${BASE}grass-roughness.jpg` });
  assert.deepEqual(urls(textureOf('polyhaven#wood_floor_deck', 'jar:blob:http://x/1!/3')),
    { color: 'jar:blob:http://x/1!/3', normal: 'jar:blob:http://x/1!/decking-normal.jpg', roughness: 'jar:blob:http://x/1!/decking-roughness.jpg' });
  assert.deepEqual(urls(textureOf('polyhaven#gravel_floor', 'gravel.jpg')), { color: 'gravel.jpg', normal: 'gravel-normal.jpg', roughness: 'gravel-roughness.jpg' });
});

test('S10: no maps for no texture, for a texture of another catalogue id (the default catalogue\'s Grass), without an id, or without a URL', () => {
  assert.equal(NaturalGround.urlsOf(null), null);
  assert.equal(NaturalGround.urlsOf(textureOf('eTeks#grass', `${BASE}../grass.jpg`)), null);
  assert.equal(NaturalGround.urlsOf(textureOf(null, `${BASE}grass.jpg`)), null);
  assert.equal(NaturalGround.urlsOf(textureOf('polyhaven#leafy_grass', null)), null);
  // an image that is a content of the page but no URL content (a test double of Content)
  const texture = textureOf('polyhaven#leafy_grass', `${BASE}grass.jpg`);
  texture.getImage = () => ({ openStream() {} });
  assert.equal(NaturalGround.urlsOf(texture), null);
});

test('S10: the maps of a natural ground load once, both: null until both are there, then the maps with the colour map\'s URL, and `loaded` told once', () => {
  const loader = scriptedLoader();
  try {
    const ground = new NaturalGround();
    const told = { count: 0 };
    const loaded = () => { told.count++; };
    const texture = textureOf('polyhaven#leafy_grass', `${BASE}grass.jpg`);
    assert.equal(ground.mapsOf(texture, loaded), null);
    assert.deepEqual(loader.calls.map((call) => call.url), [`${BASE}grass-normal.jpg`, `${BASE}grass-roughness.jpg`]);
    // asked again while loading: no second load
    assert.equal(ground.mapsOf(textureOf('polyhaven#leafy_grass', `${BASE}grass.jpg`), loaded), null);
    assert.equal(loader.calls.length, 2);
    const normal = image(`${BASE}grass-normal.jpg`);
    const roughness = image(`${BASE}grass-roughness.jpg`);
    loader.calls[1].done(roughness);
    assert.equal(ground.mapsOf(texture, loaded), null, 'one of the two is there');
    assert.equal(told.count, 0);
    loader.calls[0].done(normal);
    assert.equal(told.count, 1);
    const maps = ground.mapsOf(texture, loaded);
    assert.equal(maps.color, `${BASE}grass.jpg`);
    assert.equal(maps.normal, normal);
    assert.equal(maps.roughness, roughness);
    assert.equal(ground.mapsOf(texture, loaded), maps, 'the same object each time');
    assert.equal(loader.calls.length, 2);
    // another natural texture loads its own; the first stays known
    assert.equal(ground.mapsOf(textureOf('polyhaven#gravel_floor', `${BASE}gravel.jpg`), loaded), null);
    assert.equal(loader.calls.length, 4);
    assert.equal(ground.mapsOf(texture, loaded), maps);
    // no natural texture: no maps, nothing loaded
    assert.equal(ground.mapsOf(null, loaded), null);
    assert.equal(ground.mapsOf(textureOf('eTeks#grass', `${BASE}../grass.jpg`), loaded), null);
    assert.equal(loader.calls.length, 4);
  } finally {
    loader.restore();
  }
});

test('S10: a map that cannot be loaded (a home whose textures are in its own zip, a server without the files) leaves that ground without maps for good, untold', () => {
  const loader = scriptedLoader();
  try {
    const ground = new NaturalGround();
    const told = { count: 0 };
    const texture = textureOf('polyhaven#leafy_grass', 'jar:blob:http://x/1!/3');
    assert.equal(ground.mapsOf(texture, () => { told.count++; }), null);
    loader.calls[0].done(null);
    loader.calls[1].done(image('x'));
    assert.equal(ground.mapsOf(texture, () => { told.count++; }), null);
    assert.equal(told.count, 0);
    assert.equal(loader.calls.length, 2, 'not asked again');
  } finally {
    loader.restore();
  }
});

test('the page\'s loader asks the texture manager for the URL\'s image: the image it gives, or null on an error', () => {
  const saved = TextureManager.getInstance;
  const asked = [];
  TextureManager.getInstance = () => ({ loadTexture: (content, observer) => { asked.push({ url: content.getURL(), observer }); } });
  try {
    const results = [];
    NaturalGround.load(`${BASE}grass-normal.jpg`, (result) => results.push(result));
    NaturalGround.load(`${BASE}soil-normal.jpg`, (result) => results.push(result));
    assert.deepEqual(asked.map((a) => a.url), [`${BASE}grass-normal.jpg`, `${BASE}soil-normal.jpg`]);
    const loadedImage = image(`${BASE}grass-normal.jpg`);
    asked[0].observer.textureUpdated(loadedImage);
    asked[1].observer.textureError('404');
    assert.deepEqual(results, [loadedImage, null]);
  } finally {
    TextureManager.getInstance = saved;
  }
});

// Ruling T5-D (amends P-F22): the maps are found by catalogue id. Their folder is the folder of the colour map of that id in the loaded textures catalogue (the
// shipped natural folder); the ground texture's own image URL is the fallback only when the catalogue does not hold the id. A home saved with its contents keeps
// its textures as entries of its own zip, where the maps are not.
const { TexturesCatalog, TexturesCategory } = page;

/** A textures catalogue holding the catalogue textures [id, url]. */
function catalogOf(...textures) {
  const catalog = new TexturesCatalog();
  for (const [id, url] of textures) {
    catalog.add(new TexturesCategory('Ground'), new CatalogTexture(id, id, new URLContent(url), 200, 200, 'Poly Haven'));
  }
  return catalog;
}

test('ruling T5-D: a colour map that is an entry of the home\'s own zip takes its maps from the folder of the catalogue\'s texture of the same id; the colour stays the home\'s', () => {
  const catalog = catalogOf(['polyhaven#gravel_floor', `${BASE}gravel.jpg`], ['polyhaven#leafy_grass', `${BASE}grass.jpg`]);
  const zipped = 'jar:http://127.0.0.1:8295/data/Home.sh3x!/3';
  assert.deepEqual(JSON.parse(JSON.stringify(NaturalGround.urlsOf(textureOf('polyhaven#leafy_grass', zipped), catalog))),
    { color: zipped, normal: `${BASE}grass-normal.jpg`, roughness: `${BASE}grass-roughness.jpg` });
  // the catalogue's own texture: the same folder
  assert.deepEqual(JSON.parse(JSON.stringify(NaturalGround.urlsOf(textureOf('polyhaven#gravel_floor', `${BASE}gravel.jpg`), catalog))),
    { color: `${BASE}gravel.jpg`, normal: `${BASE}gravel-normal.jpg`, roughness: `${BASE}gravel-roughness.jpg` });
});

test('ruling T5-D: without the id in the catalogue (or without a catalogue, or a catalogue image that is no URL), the folder is the colour map\'s own', () => {
  const zipped = 'jar:blob:http://x/1!/3';
  const own = { color: zipped, normal: 'jar:blob:http://x/1!/grass-normal.jpg', roughness: 'jar:blob:http://x/1!/grass-roughness.jpg' };
  const urls = (catalog) => JSON.parse(JSON.stringify(NaturalGround.urlsOf(textureOf('polyhaven#leafy_grass', zipped), catalog)));
  assert.deepEqual(urls(catalogOf(['polyhaven#gravel_floor', `${BASE}gravel.jpg`])), own);
  assert.deepEqual(urls(null), own);
  const odd = catalogOf(['polyhaven#leafy_grass', `${BASE}grass.jpg`]);
  odd.getCategories()[0].getTextures()[0].getImage = () => ({ openStream() {} });
  assert.deepEqual(urls(odd), own);
});

test('ruling T5-D: a NaturalGround made with the catalogue loads the catalogue\'s maps for a ground read from a home\'s zip', () => {
  const loader = scriptedLoader();
  try {
    const ground = new NaturalGround(catalogOf(['polyhaven#leafy_grass', `${BASE}grass.jpg`]));
    assert.equal(ground.mapsOf(textureOf('polyhaven#leafy_grass', 'jar:http://x/Home.sh3x!/3'), () => {}), null);
    assert.deepEqual(loader.calls.map((c) => c.url), [`${BASE}grass-normal.jpg`, `${BASE}grass-roughness.jpg`]);
  } finally {
    loader.restore();
  }
});

test('Task 6 (the speed bench): the catalogue is searched once per colour map, at the first mapsOf call, not at every frame; the maps then stay those of that call (they loaded once)', () => {
  const loader = scriptedLoader();
  try {
    const catalog = catalogOf(['polyhaven#leafy_grass', `${BASE}grass.jpg`]);
    let searched = 0;
    const getCategories = catalog.getCategories.bind(catalog);
    catalog.getCategories = () => { searched++; return getCategories(); };
    const ground = new NaturalGround(catalog);
    const zipped = textureOf('polyhaven#leafy_grass', 'jar:http://x/Home.sh3x!/3');
    assert.equal(ground.mapsOf(zipped, () => {}), null);
    assert.equal(searched, 1, 'the first call searches the catalogue');
    loader.calls.forEach((call) => call.done(image(call.url)));
    for (let frame = 0; frame < 5; frame++) {
      assert.equal(ground.mapsOf(zipped, () => {}).normal.url, `${BASE}grass-normal.jpg`);
      // the same colour map in another texture object (the home read again): its maps, no search either
      assert.equal(ground.mapsOf(textureOf('polyhaven#leafy_grass', 'jar:http://x/Home.sh3x!/3'), () => {}).roughness.url, `${BASE}grass-roughness.jpg`);
    }
    assert.equal(searched, 1, 'the next calls do not');
    assert.equal(loader.calls.length, 2, 'loaded once');
  } finally {
    loader.restore();
  }
});
