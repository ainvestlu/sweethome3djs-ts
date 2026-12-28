// SurfaceRelief (sh3djs/src/three/SurfaceRelief.ts: the normal and roughness maps of the Poly Haven textures, on any surface), against
// docs/superpowers/specs/2026-12-27-realistic-materials-design.md (cited RM), which extends the lighting design's section 10 (the natural ground) to walls, floors
// and furniture. The maps are found by catalogue id beside the catalogue's own colour map, so a home read from its own zip keeps them (ruling T5-D of the lighting
// plan). Its images are loaded through the page's texture manager (SurfaceRelief.load), replaced here by a loader the test answers.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { loadCore } from '../support/core.mjs';

const page = loadCore({ three: true });
const { SurfaceRelief, CatalogTexture, URLContent, TextureManager, TexturesCatalog, TexturesCategory } = page;
const BASE = 'http://127.0.0.1:8295/lib/resources/textures/natural/';

/** A textures catalogue holding the catalogue textures [id, url] (a null url: a texture with no image). */
function catalogOf(...textures) {
  const catalog = new TexturesCatalog();
  for (const [id, url] of textures) {
    catalog.add(new TexturesCategory('Ground'), new CatalogTexture(id, id ?? 'none', url === null ? null : new URLContent(url), 200, 200, 'Poly Haven'));
  }
  return catalog;
}

/** A relief of <catalog> whose loads wait in `calls` until the test answers them; `told` holds the ids it said are loaded. */
function scripted(catalog, run) {
  const saved = SurfaceRelief.load;
  const calls = [];
  const told = [];
  SurfaceRelief.load = (url, done) => { calls.push({ url, done }); };
  try {
    run({ relief: new SurfaceRelief(catalog, (id) => told.push(id)), calls, told });
  } finally {
    SurfaceRelief.load = saved;
  }
}

const image = (url) => ({ url, width: 512, height: 512 });

test('RM 2: the maps of a Poly Haven texture are the files beside its colour map in the catalogue, <name>-normal and <name>-roughness', () => {
  const catalog = catalogOf(['polyhaven#gravel_floor', `${BASE}gravel.jpg`], ['polyhaven#oak', 'http://x/materials/oak.v2.jpg'], ['polyhaven#bare', 'bare.jpg'], ['ambientcg#Tiles107', 'tiles.jpg']);
  const urls = (id) => JSON.parse(JSON.stringify(SurfaceRelief.urlsOf(id, catalog)));
  assert.deepEqual(urls('polyhaven#gravel_floor'), { normal: `${BASE}gravel-normal.jpg`, roughness: `${BASE}gravel-roughness.jpg` });
  assert.deepEqual(urls('polyhaven#oak'), { normal: 'http://x/materials/oak.v2-normal.jpg', roughness: 'http://x/materials/oak.v2-roughness.jpg' });
  assert.deepEqual(urls('ambientcg#Tiles107'), { normal: 'tiles-normal.jpg', roughness: 'tiles-roughness.jpg' });
  assert.deepEqual(urls('polyhaven#bare'), { normal: 'bare-normal.jpg', roughness: 'bare-roughness.jpg' });
});

test('RM 2: no maps without a catalogue, for a texture of another library, for one the catalogue has not, or whose image is no URL or has no extension', () => {
  const catalog = catalogOf(['eTeks#grass', 'http://x/grass.jpg'], ['polyhaven#none', null], ['polyhaven#odd', 'http://x.org/odd'], [null, 'http://x/a.jpg']);
  assert.equal(SurfaceRelief.urlsOf('polyhaven#gravel_floor', null), null);
  for (const id of ['eTeks#grass', 'polyhaven#gravel_floor', 'polyhaven#none', 'polyhaven#odd']) assert.equal(SurfaceRelief.urlsOf(id, catalog), null, id);
});

test('RM 3: the maps of an id load once, both: null until both are there, then always the same maps, and the id told once', () => {
  scripted(catalogOf(['polyhaven#leafy_grass', `${BASE}grass.jpg`], ['polyhaven#gravel_floor', `${BASE}gravel.jpg`]), ({ relief, calls, told }) => {
    assert.equal(relief.mapsOf('polyhaven#leafy_grass'), null);
    assert.equal(relief.mapsOf('polyhaven#leafy_grass'), null, 'asked again while it loads');
    assert.deepEqual(calls.map((call) => call.url), [`${BASE}grass-normal.jpg`, `${BASE}grass-roughness.jpg`]);
    const [normal, roughness] = calls.map((call) => image(call.url));
    calls[1].done(roughness);
    assert.equal(relief.mapsOf('polyhaven#leafy_grass'), null, 'one of the two is there');
    assert.deepEqual(told, []);
    calls[0].done(normal);
    assert.deepEqual(told, ['polyhaven#leafy_grass']);
    const maps = relief.mapsOf('polyhaven#leafy_grass');
    assert.ok(maps.normal === normal && maps.roughness === roughness);
    assert.ok(relief.mapsOf('polyhaven#leafy_grass') === maps);
    relief.mapsOf('polyhaven#gravel_floor');
    assert.equal(calls.length, 4);
  });
});

test('RM 3: a map that cannot be loaded leaves the texture without maps for good, untold; an id without maps is searched once', () => {
  const catalog = catalogOf(['polyhaven#leafy_grass', `${BASE}grass.jpg`]);
  let searched = 0;
  const getCategories = catalog.getCategories.bind(catalog);
  catalog.getCategories = () => { searched++; return getCategories(); };
  scripted(catalog, ({ relief, calls, told }) => {
    relief.mapsOf('polyhaven#leafy_grass');
    calls[0].done(null);
    calls[1].done(image('x'));
    assert.equal(relief.mapsOf('polyhaven#leafy_grass'), null);
    assert.deepEqual([told, calls.length, searched], [[], 2, 1]);
    assert.equal(relief.mapsOf('polyhaven#unknown'), null);
    assert.equal(relief.mapsOf('polyhaven#unknown'), null);
    assert.equal(searched, 2);
  });
});

test('the page\'s loader asks the texture manager for the URL\'s image: the image it gives, or null on an error', () => {
  const saved = TextureManager.getInstance;
  const asked = [];
  TextureManager.getInstance = () => ({ loadTexture: (content, observer) => { asked.push({ url: content.getURL(), observer }); } });
  try {
    const results = [];
    SurfaceRelief.load(`${BASE}grass-normal.jpg`, (result) => results.push(result));
    SurfaceRelief.load(`${BASE}soil-normal.jpg`, (result) => results.push(result));
    assert.deepEqual(asked.map((a) => a.url), [`${BASE}grass-normal.jpg`, `${BASE}soil-normal.jpg`]);
    const loaded = image(`${BASE}grass-normal.jpg`);
    asked[0].observer.textureUpdated(loaded);
    asked[1].observer.textureError('404');
    assert.deepEqual(results, [loaded, null]);
  } finally {
    TextureManager.getInstance = saved;
  }
});

test('RM 1: every texture of the shipped Poly Haven and ambientCG catalogues has its colour map and its two maps, and its name and category in Spanish, French and German', () => {
  const resources = new URL('../../../sh3djs/resources/', import.meta.url);
  const read = (name) => JSON.parse(readFileSync(new URL(name, resources), 'utf8'));
  for (const [name, count] of [['NaturalTexturesCatalog', 5], ['MaterialTexturesCatalog', 95]]) {
    const catalog = read(`${name}.json`);
    const ids = Object.keys(catalog).filter((key) => key.startsWith('id#'));
    assert.equal(ids.length, count);
    assert.equal(new Set(ids.map((key) => catalog[key])).size, count, 'every id once');
    for (const key of ids) {
      const n = key.slice(3);
      const colour = catalog[`image#${n}`].replace('lib/resources/', '');
      for (const file of [colour, colour.replace('.jpg', '-normal.jpg'), colour.replace('.jpg', '-roughness.jpg')]) {
        assert.ok(existsSync(new URL(file, resources)), file);
      }
      assert.ok(/^(polyhaven|ambientcg)#/.test(catalog[key]) && Number(catalog[`width#${n}`]) > 0 && Number(catalog[`height#${n}`]) > 0, catalog[key]);
      for (const language of ['es', 'fr', 'de']) {
        const translated = read(`${name}_${language}.json`);
        assert.ok(translated[`name#${n}`] && translated[`category#${n}`], `${catalog[key]} in ${language}`);
      }
    }
  }
});
