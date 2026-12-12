// Unit tests of what the page's incremental recorder sends for the properties of a home object: the hand-written
// sh3djs/src/IncrementalHomeRecorder.js (upstream's, shipped in sweethome3d.min.js: bin/lib/build-dist.mjs, APPLICATION_SOURCES;
// used by SweetHome3DJSApplication.js:624), loaded read-only after the core and tested as written, cited IHR:<line>. Its
// substituteIdentifiableObjects (IHR:655-741) turns each new object into a JSON-ready copy and writes a content's class (`_type`)
// only when the content's parent is a map, `parent.constructor === Object` (IHR:715-720): HomeObject's properties must stay such a
// map, or a content property goes out without its type and the server cannot rebuild it in its Map<String, Object>
// (HomeObject.java:46). Here because the recorder is page code (as DefaultUserPreferences.test.mjs tests UserPreferences.js),
// while the expectation is about HomeObject's map (docs/FORK.md, defect 32).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

// HomePane.js and FurnitureTablePanel.js only for the constants of DEFAULT_TRACKED_HOME_PROPERTIES, read when the file loads (IHR:70-76)
const page = loadCore({ application: ['HomePane.js', 'FurnitureTablePanel.js', 'IncrementalHomeRecorder.js'] });
const { IncrementalHomeRecorder, Label, URLContent } = page;

/** The JSON-ready copies the recorder makes of a new home object (IHR:557-565 calls it so for each edit), as plain JSON. */
function recorded(homeObject) {
  const home = { editionId: 'edition' };
  // the recorder's own methods with only the state they read (its constructor needs the application and its configuration)
  const recorder = Object.create(IncrementalHomeRecorder.prototype);
  recorder.homeData = { edition: { existingHomeObjects: {} } };
  const newObjects = {};
  const newObjectList = [];
  const id = recorder.substituteIdentifiableObjects(home, homeObject, undefined, newObjects, newObjectList, [], [], []);
  assert.equal(id, homeObject.getId()); // IHR:735-736: a new object is replaced by its id
  return JSON.parse(JSON.stringify(newObjectList));
}

test('a content property of a home object goes out with its class, as an element of a map (IHR:715-720)', () => {
  const label = new Label('label-1', 'text', 1, 2);
  label.setProperty('img', new URLContent('http://x/y.png'));
  label.setProperty('color', 'red');
  const [copy] = recorded(label);
  assert.equal(copy._type, 'com.eteks.sweethome3d.model.Label');
  assert.deepEqual(copy.properties, {
    img: { _type: 'com.eteks.sweethome3d.tools.URLContent', url: 'http://x/y.png' },
    color: 'red',
  });
  // the same for the properties of a clone (HomeObject.clone copies the map)
  const [cloneCopy] = recorded(label.clone());
  assert.deepEqual(cloneCopy.properties.img, { _type: 'com.eteks.sweethome3d.tools.URLContent', url: 'http://x/y.png' });
});

test('the property named null goes out as the field nullNamedProperty, and only when there is one (docs/FORK.md, defect 32)', () => {
  // IHR:722-734 copies every own field but the transient ones; an undefined field is left out of the JSON
  const label = new Label('label-2', 'text', 1, 2);
  label.setProperty('k', 'v');
  const [copy] = recorded(label);
  assert.deepEqual(copy.properties, { k: 'v' });
  assert.equal('nullNamedProperty' in copy, false);
  label.setProperty(null, 'n');
  const [named] = recorded(label);
  assert.equal(named.nullNamedProperty, 'n');
  assert.deepEqual(named.properties, { k: 'v' });
});

test('a price goes out as its BigDecimal text, scale kept, with its class (IHR:662-664, L1-T6)', () => {
  const recorder = Object.create(IncrementalHomeRecorder.prototype);
  const { BigDecimal } = page.java.math;
  for (const text of ['10.50', '1E+3', '0.196']) {
    const copy = recorder.substituteIdentifiableObjects({}, new BigDecimal(text), undefined, {}, [], [], [], []);
    assert.deepEqual([copy.value, copy._type], [text, 'java.math.BigDecimal']);
  }
});

test('the furniture table shows a price as the double of its BigDecimal (FurnitureTablePanel.js bigToNumber, L1-T6)', () => {
  const { BigDecimal } = page.java.math;
  const bigToNumber = page.FurnitureTablePanel.prototype.bigToNumber;
  assert.equal(bigToNumber(new BigDecimal('12.50')), 12.5);
  assert.equal(bigToNumber(new BigDecimal('1E+3')), 1000);
  assert.equal(bigToNumber(null), null);
});
