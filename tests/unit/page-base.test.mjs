// The page (page/main.js) finds its scripts' catalogues and textures from the document's base, not from its own address: a host may serve the page at
// /render/disenos/5 with a <base> that names the folder of the editor's files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

/** Runs page/main.js at <code>href</code> with the base <code>baseURI</code>; returns the configuration it gives the application. */
function configurationOf(href, baseURI) {
  let configuration = null;
  const context = {
    window: { location: { href }, addEventListener() {} },
    document: { baseURI, getElementById: () => ({ textContent: '{"mode": "local-file", "furnitureCatalogs": ["more/Catalog.json"]}' }), addEventListener() {} },
    setTimeout() {},
    SweetHome3DJSApplication: function (given) { configuration = given; },
  };
  vm.runInNewContext(readFileSync(new URL('../../page/main.js', import.meta.url), 'utf8'), context);
  return configuration;
}

test('the files of the page come from the document\'s base', () => {
  const { furnitureCatalogURLs, furnitureResourcesURLBase, texturesCatalogURLs, texturesResourcesURLBase } = configurationOf('https://host application.test/render/disenos/5?x=a/b', 'https://host application.test/editor/');
  assert.deepEqual([...furnitureCatalogURLs], ['lib/resources/DefaultFurnitureCatalog.json', 'lib/resources/GardenCatalog.json', 'more/Catalog.json'].map((f) => `https://host application.test/editor/${f}`));
  assert.deepEqual([...texturesCatalogURLs], ['lib/resources/DefaultTexturesCatalog.json', 'lib/resources/NaturalTexturesCatalog.json'].map((f) => `https://host application.test/editor/${f}`));
  assert.equal(furnitureResourcesURLBase, 'https://host application.test/editor/');
  assert.equal(texturesResourcesURLBase, 'https://host application.test/editor/');
});

test('a page with no base finds them beside itself', () => {
  assert.equal(configurationOf('http://127.0.0.1:8295/?design=2', 'http://127.0.0.1:8295/?design=2').furnitureResourcesURLBase, 'http://127.0.0.1:8295/');
});
