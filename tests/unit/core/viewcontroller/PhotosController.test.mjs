// Unit tests of the core's PhotosController (sh3djs/src/core/viewcontroller/PhotosController.ts).
// Expected values: PhotosController.java at bb90e71
// (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/PhotosController.java`), cited PSC:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore, pageArray, plain } from '../../support/core.mjs';
import { recorder, recordingView, recordingViewFactory, testPreferences } from '../../support/controller-doubles.mjs';

const page = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
const { PhotosController, Home, ObserverCamera, Camera } = page;
const preferences = testPreferences(page);
const PageTypeError = vm.runInContext('TypeError', page); // the page's TypeError (its own realm): Java's NullPointerException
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

test('PhotosController.displayView(View) displays the view the factory made (PSC:96-109)', () => {
  const view = recordingView();
  const factory = recordingViewFactory({ createPhotosView: () => view });
  const controller = new PhotosController(new Home(), preferences, null, factory, null);
  const parent = {};
  controller.displayView(parent);
  assert.deepEqual(view.calls, [['displayView', parent]]); // PSC:108
});

test('PhotosController fires CAMERAS and SELECTED_CAMERAS only for a list that is not equal to the one held (PSC:147-173)', () => {
  const home = new Home();
  const a = named('A');
  const b = named('B');
  const c = named('C');
  const controller = new PhotosController(home, preferences, null, recordingViewFactory(), null);
  const listener = recorder();
  controller.addPropertyChangeListener('CAMERAS', listener);
  controller.addPropertyChangeListener('SELECTED_CAMERAS', listener);
  home.setStoredCameras(pageArray(page, [a, b])); // PSC:130-133: the home's cameras, all selected
  assert.deepEqual(listener.events.map((event) => [event[0], plain(event[1]), plain(event[2])]),
    [['CAMERAS', [], [a, b]], ['SELECTED_CAMERAS', [], [a, b]]]); // PSC:150-152, 169-171
  home.setStoredCameras(pageArray(page, [a, b])); // an equal list: nothing (PSC:148, 167)
  assert.equal(listener.events.length, 2);
  home.setStoredCameras(pageArray(page, [a, c])); // same length, another camera
  assert.equal(listener.events.length, 4);
  home.setStoredCameras(pageArray(page, [a])); // another length
  assert.deepEqual(listener.events.slice(4).map((event) => [event[0], plain(event[1]), plain(event[2])]),
    [['CAMERAS', [a, c], [a]], ['SELECTED_CAMERAS', [a, c], [a]]]);
  assert.deepEqual(plain(controller.getCameras()), [a]);
  assert.notEqual(controller.getSelectedCameras(), home.getStoredCameras()); // PSC:169: a copy (new ArrayList)
});

test('PhotosController.setSelectedCameras(List) refuses a null list as Java throws a NullPointerException (PSC:166-168)', () => {
  const controller = new PhotosController(new Home(), preferences, null, recordingViewFactory(), null);
  assert.throws(() => controller.setSelectedCameras(null), (e) => e instanceof PageTypeError); // PSC:167: null.equals(...)
  assert.deepEqual(plain(controller.getSelectedCameras()), []);
});

test('PhotosController starts without a file format or a compression quality (PSC:53-54, 178-206)', () => {
  const controller = new PhotosController(new Home(), preferences, null, recordingViewFactory(), null);
  assert.equal(controller.getFileFormat(), null);
  assert.equal(controller.getFileCompressionQuality(), null);
  const listener = recorder();
  controller.addPropertyChangeListener('FILE_COMPRESSION_QUALITY', listener);
  controller.setFileCompressionQuality(0.5);
  controller.setFileCompressionQuality(null);
  assert.deepEqual(listener.events, [['FILE_COMPRESSION_QUALITY', null, 0.5], ['FILE_COMPRESSION_QUALITY', 0.5, null]]);
});

test('PhotosController.HomeStoredCamerasChangeListener removes itself from the home when its controller is gone (PSC:84-91)', () => {
  const controller = new PhotosController(new Home(), preferences, null, recordingViewFactory(), null);
  const listener = new PhotosController.HomeStoredCamerasChangeListener(controller);
  listener.photosController = null; // Java's WeakReference cleared by the garbage collector: PSC:83
  const removed = [];
  listener.propertyChange({ getSource: () => ({ removePropertyChangeListener: (...args) => removed.push(args) }) });
  assert.deepEqual(removed, [['STORED_CAMERAS', listener]]); // PSC:86
});

test('PhotosController.setFileCompressionQuality(Float) takes the float of the quality it is given, which it holds and fires (defect 297)', () => {
  const controller = new PhotosController(new Home(), preferences, null, recordingViewFactory(), null);
  const listener = recorder();
  controller.addPropertyChangeListener('FILE_COMPRESSION_QUALITY', listener);
  controller.setFileCompressionQuality(0.5);
  controller.setFileCompressionQuality(0.8);
  // PSC:204-210, a Float parameter. Printed by OpenJDK 21 (the bb90e71 controller, setFileCompressionQuality(0.8f)): the event
  // FILE_COMPRESSION_QUALITY 0.5 -> 0.800000011920929, and getFileCompressionQuality() 0.800000011920929
  assert.equal(controller.getFileCompressionQuality(), Math.fround(0.8)); // PSC:206, 198
  assert.deepEqual(listener.events, [['FILE_COMPRESSION_QUALITY', null, 0.5], ['FILE_COMPRESSION_QUALITY', 0.5, Math.fround(0.8)]]); // PSC:208
  controller.setFileCompressionQuality(Math.fround(0.8)); // the float held, given as it is: java.beans fires nothing for an equal Float
  controller.setFileCompressionQuality(0.8);
  assert.equal(listener.events.length, 2);
  controller.setFileCompressionQuality(null); // a null Float stays null (PSC:205)
  assert.equal(controller.getFileCompressionQuality(), null);
});

test('PhotosController.setFileCompressionQuality(Float) compares its Float objects by reference, so 0 and -0 replace each other and fire (defect 311)', () => {
  const controller = new PhotosController(new Home(), preferences, null, recordingViewFactory(), null);
  const listener = recorder();
  controller.addPropertyChangeListener('FILE_COMPRESSION_QUALITY', listener);
  // PSC:205: `fileCompressionQuality != this.fileCompressionQuality` compares two Float objects, and java.beans fires unless
  // Float.equals holds, which tells 0.0 from -0.0 and takes NaN as equal. Printed by OpenJDK 21 (the bb90e71 controller, 0f, -0f, 0f,
  // NaN, NaN): E null -> 0.0, E 0.0 -> -0.0 (held -0.0), E -0.0 -> 0.0, E 0.0 -> NaN, and nothing for the second NaN
  const show = (v) => (Object.is(v, -0) ? '-0' : v);
  controller.setFileCompressionQuality(0);
  controller.setFileCompressionQuality(-0);
  assert.equal(show(controller.getFileCompressionQuality()), '-0');
  controller.setFileCompressionQuality(0);
  controller.setFileCompressionQuality(NaN);
  controller.setFileCompressionQuality(NaN);
  assert.deepEqual(listener.events.map(([name, from, to]) => [name, show(from), show(to)]),
    [['FILE_COMPRESSION_QUALITY', null, 0], ['FILE_COMPRESSION_QUALITY', 0, '-0'], ['FILE_COMPRESSION_QUALITY', '-0', 0],
      ['FILE_COMPRESSION_QUALITY', 0, NaN]]);
});

test('PhotosController.setSelectedCameras(List) throws Java\'s NullPointerException message for a null list (defect 298)', () => {
  const controller = new PhotosController(new Home(), preferences, null, recordingViewFactory(), null);
  // PSC:167: selectedCameras.equals(...); printed by OpenJDK 21 on bb90e71 compiled with -g (docs/TESTING.md): the parameter's name
  assert.throws(() => controller.setSelectedCameras(null),
    (e) => e instanceof PageTypeError && e.message === 'Cannot invoke "java.util.List.equals(Object)" because "selectedCameras" is null');
});
