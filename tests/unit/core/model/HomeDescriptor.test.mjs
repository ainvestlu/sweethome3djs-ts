// Unit tests of the core's HomeDescriptor constructor (sh3djs/src/core/model/HomeDescriptor.ts).
// Expected values: HomeDescriptor.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/HomeDescriptor.java`), cited HD:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';

const { HomeDescriptor, URLContent } = loadCore();

test('HomeDescriptor(String, Content, Content) keeps the name, the content and the icon', () => {
  // HD:37-41 stores name, content and icon; getters HD:46, 53, 60
  const content = new URLContent('test://home.sh3d');
  const icon = new URLContent('test://home.png');
  const descriptor = new HomeDescriptor('My home', content, icon);
  assert.equal(descriptor.getName(), 'My home');
  assert.equal(descriptor.getContent(), content);
  assert.equal(descriptor.getIcon(), icon);
  const bare = new HomeDescriptor('Other', content, null);
  assert.equal(bare.getIcon(), null);
});

test('HomeDescriptor(String, Content, Content) keeps a null name and a null content', () => {
  // HD:37-41 stores whatever it is given
  const descriptor = new HomeDescriptor(null, null, null);
  assert.equal(descriptor.getName(), null); // HD:46
  assert.equal(descriptor.getContent(), null); // HD:53
  assert.equal(descriptor.getIcon(), null); // HD:60
});
