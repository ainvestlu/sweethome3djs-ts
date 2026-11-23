// Unit tests of the core's PhotosController (sh3djs/src/core/viewcontroller/PhotosController.ts).
// Expected values: PhotosController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/PhotosController.java`), cited PSC:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray, plain } from '../../support/core.mjs';
import { recorder, recordingViewFactory, testPreferences } from '../../support/controller-doubles.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { PhotosController, Home, ObserverCamera, Camera } = page;
const preferences = testPreferences(page);
const camera = (name) => new Camera(`id-${name}`, 0, 0, 100, 0, 0, 1);
const named = (name) => {
  const c = camera(name);
  c.setName(name);
  return c;
};

test('PhotosController(Home, UserPreferences, View, ViewFactory, ContentManager) selects all the stored cameras and follows STORED_CAMERAS (PSC:56-69, 128-135)', () => {
  const home = new Home();
  const a = named('A');
  home.setStoredCameras(pageArray(page, [a]));
  const factory = recordingViewFactory();
  const controller = new PhotosController(home, preferences, null, factory, null);
  assert.deepEqual(plain(controller.getCameras()), [a]); // PSC:132
  assert.deepEqual(plain(controller.getSelectedCameras()), [a]); // PSC:133
  const b = named('B');
  home.setStoredCameras(pageArray(page, [a, b])); // PSC:67: the home's STORED_CAMERAS listener updates the controller
  assert.deepEqual(plain(controller.getCameras()), [a, b]);
  assert.deepEqual(plain(controller.getSelectedCameras()), [a, b]);
  // no stored camera: empty lists (PSC:64-65)
  const empty = new PhotosController(new Home(), preferences, null, factory, null);
  assert.deepEqual(plain(empty.getCameras()), []);
  assert.deepEqual(plain(empty.getSelectedCameras()), []);
  // the dialog view is made once (PSC:96-102)
  controller.getView();
  controller.getView();
  assert.deepEqual(factory.calls, [['createPhotosView', home, preferences, controller]]);
});

test('PhotosController.HomeStoredCamerasChangeListener(PhotosController) updates the controller when the stored cameras change (PSC:75-91)', () => {
  const home = new Home();
  const controller = new PhotosController(home, preferences, null, recordingViewFactory(), null);
  const listener = new PhotosController.HomeStoredCamerasChangeListener(controller);
  const a = named('A');
  // the controller's own STORED_CAMERAS listener also runs on this change; the selection is then emptied and the listener class run alone
  home.setStoredCameras(pageArray(page, [a]));
  controller.setSelectedCameras(pageArray(page, []));
  listener.propertyChange({ getSource: () => home });
  assert.deepEqual(plain(controller.getSelectedCameras()), [a]); // PSC:88: updateProperties selects all of them again
});

test('PhotosController.setSelectedCameras(List), setFileFormat(String) and setFileCompressionQuality(Float) fire a property each on a change (PSC:114-210)', () => {
  const home = new Home();
  const a = named('A');
  const b = named('B');
  home.setStoredCameras(pageArray(page, [a, b]));
  const controller = new PhotosController(home, preferences, null, recordingViewFactory(), null);
  const listener = recorder();
  for (const name of ['SELECTED_CAMERAS', 'FILE_FORMAT', 'FILE_COMPRESSION_QUALITY']) {
    controller.addPropertyChangeListener(name, listener); // PSC:114-116
  }
  controller.setSelectedCameras(pageArray(page, [b])); // PSC:166-173
  controller.setSelectedCameras(pageArray(page, [b])); // an equal list: nothing (PSC:167)
  controller.setFileFormat('PNG');
  controller.setFileFormat('PNG');
  controller.setFileCompressionQuality(0.5);
  assert.deepEqual(listener.events.map((event) => event[0]), ['SELECTED_CAMERAS', 'FILE_FORMAT', 'FILE_COMPRESSION_QUALITY']);
  assert.deepEqual(plain(controller.getSelectedCameras()), [b]);
  assert.equal(controller.getFileFormat(), 'PNG');
  assert.equal(controller.getFileCompressionQuality(), 0.5);
  controller.removePropertyChangeListener('FILE_FORMAT', listener); // PSC:121-123
  controller.setFileFormat('JPEG');
  assert.equal(listener.events.length, 3);
});
