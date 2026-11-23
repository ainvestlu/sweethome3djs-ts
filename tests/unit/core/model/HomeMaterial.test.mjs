// Unit tests of the core's HomeMaterial constructors (sh3djs/src/core/model/HomeMaterial.ts).
// Expected values: HomeMaterial.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/HomeMaterial.java`), cited HM:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';

const { HomeMaterial, HomeTexture, CatalogTexture, URLContent } = loadCore();
const texture = new HomeTexture(new CatalogTexture('t', 'Wood', new URLContent('test://wood.png'), 30, 40, null));

test('HomeMaterial(String, Integer, HomeTexture, Float) has no key', () => {
  // HM:42-44: this(name, null, color, texture, shininess); HM:50-56 stores them; getters HM:63, 74, 83, 92, 101
  const material = new HomeMaterial('Frame', 0xFF112233, texture, 0.5);
  assert.equal(material.getName(), 'Frame');
  assert.equal(material.getKey(), null);
  assert.equal(material.getColor(), 0xFF112233);
  assert.equal(material.getTexture(), texture);
  assert.equal(material.getShininess(), 0.5);
  const empty = new HomeMaterial('Bare', null, null, null);
  assert.equal(empty.getColor(), null);
  assert.equal(empty.getTexture(), null);
  assert.equal(empty.getShininess(), null);
});

test('HomeMaterial(String, String, Integer, HomeTexture, Float) keeps the key', () => {
  // HM:50-56
  const material = new HomeMaterial('Frame', 'frame-key', 0xFF112233, texture, 0.5);
  assert.equal(material.getName(), 'Frame');
  assert.equal(material.getKey(), 'frame-key');
  assert.equal(material.getColor(), 0xFF112233);
  assert.equal(material.getTexture(), texture);
  assert.equal(material.getShininess(), 0.5);
});
