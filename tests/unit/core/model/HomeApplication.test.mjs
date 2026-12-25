// Unit tests of the core's HomeApplication (sh3djs/src/core/model/HomeApplication.ts): its constructor, homes, listeners and getHomeRecorder overloads.
// Expected values: HomeApplication.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/HomeApplication.java`), cited HA:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore, plain } from '../../support/core.mjs';

const page = loadCore();
const { HomeApplication, HomeRecorder, Home } = page;

const RECORDER = { name: 'recorder' };

// The abstract methods of HomeApplication.java (getHomeRecorder() HA:99, getUserPreferences() HA:115) are what a subclass writes;
// a JavaScript subclass writes the one getHomeRecorder for both shapes and hands the shape with a type to the inherited one
class TestApplication extends HomeApplication {
  getHomeRecorder(...args) { return args.length === 0 ? RECORDER : super.getHomeRecorder(...args); }
  getUserPreferences() { return { getNewWallHeight: () => 250 }; }
}

test('HomeApplication() (through a subclass) starts with no home', () => {
  // HA: the implicit constructor leaves the list of homes empty; getHomes HA:~148 returns an unmodifiable view of it
  const application = new TestApplication();
  assert.deepEqual(plain(application.getHomes()), []);
  assert.equal(application.getName(), 'Sweet Home 3D'); // HA:~160
  assert.equal(application.getVersion(), '');
  assert.equal(application.getId(), null);
  const home = new Home();
  application.addHome(home);
  assert.equal(application.getHomes().length, 1);
});

test('HomeApplication.getHomeRecorder() is the abstract method the subclass writes', () => {
  // HA:99: public abstract HomeRecorder getHomeRecorder()
  assert.equal(new TestApplication().getHomeRecorder(), RECORDER);
});

test('HomeApplication.getHomeRecorder(Type) returns the default recorder whatever the type', () => {
  // HA:108-110: return getHomeRecorder()
  const application = new TestApplication();
  assert.equal(application.getHomeRecorder(HomeRecorder.Type.COMPRESSED), RECORDER);
  assert.equal(application.getHomeRecorder(HomeRecorder.Type.DEFAULT), RECORDER);
});

// Stage 1 of the model refactor. Values marked "printed by OpenJDK 21" come from HomeApplication.java and CollectionChangeSupport.java
// (cited CS:<line>) of bb90e71 run verbatim with OpenJDK 21.0.13, with a stand-in Home and subclass.
const { CollectionEvent } = page;
const { ADD, DELETE } = CollectionEvent.Type;
const PageTypeError = vm.runInContext('TypeError', page); // the page's TypeError (its own realm)

test('HomeApplication.addHome and deleteHome tell the listeners each home at its index (HA:73-94)', () => {
  // HA:76 fireCollectionChanged(home, size - 1, ADD); HA:88-93 indexOf, then DELETE at that index, nothing for a home not held.
  // printed by OpenJDK 21: ADD 0 1 2, DELETE h2 at 1; then a null home ADD at 2, h1 again ADD at 3, [h1, h3, null, h1];
  // deleteHome(h1) removes the first one: DELETE at 0, [h3, null, h1]
  const application = new TestApplication();
  const events = [];
  application.addHomesListener((ev) => events.push([ev.getSource(), ev.getItem(), ev.getIndex(), ev.getType()]));
  const h1 = new Home();
  const h2 = new Home();
  const h3 = new Home();
  application.addHome(h1);
  application.addHome(h2);
  application.addHome(h3);
  const before = application.getHomes();
  application.deleteHome(h2);
  assert.deepEqual(events, [[application, h1, 0, ADD], [application, h2, 1, ADD], [application, h3, 2, ADD], [application, h2, 1, DELETE]]);
  assert.equal(before.length, 3); // HA:90: the list is copied first, so a list read before is not changed
  events.length = 0;
  application.deleteHome(h2); // HA:89: not held: nothing happens
  application.deleteHome(null);
  assert.deepEqual(events, []);
  application.addHome(null); // HA:73-77: Java's list keeps a null home
  application.addHome(h1);
  assert.deepEqual(events, [[application, null, 2, ADD], [application, h1, 3, ADD]]);
  assert.deepEqual(plain(application.getHomes()), [h1, h3, null, h1]);
  events.length = 0;
  application.deleteHome(h1);
  assert.deepEqual(events, [[application, h1, 0, DELETE]]);
  assert.deepEqual(plain(application.getHomes()), [h3, null, h1]);
});

test('HomeApplication.createHome() makes a home with the new wall height of the preferences (HA:54-56)', () => {
  // HA:55 new Home(getUserPreferences().getNewWallHeight()); printed by OpenJDK 21 for a height of 250: a home of wall height 250.0
  const home = new TestApplication().createHome();
  assert.ok(home instanceof Home);
  assert.equal(home.getWallHeight(), 250);
  // no preferences: getUserPreferences().getNewWallHeight() throws a NullPointerException (printed by OpenJDK 21), a TypeError here
  class NoPreferencesApplication extends TestApplication {
    getUserPreferences() { return null; }
  }
  assert.throws(() => new NoPreferencesApplication().createHome(), (e) => e instanceof PageTypeError);
});

// The homes listeners (HA:38-47): CollectionChangeSupport keeps them in a list (CS:47-57: add appends, remove(listener) removes its
// first occurrence and ignores a listener it does not hold; CS:75-87 calls each listener's collectionChanged). A Java listener is an
// object implementing CollectionListener; page code passes functions (SweetHome3DJSApplication.js:587, :840).
test('a homes listener function added twice is told twice, removed once is told once, and one never added is ignored (HA:38-47)', () => {
  const application = new TestApplication();
  let count = 0;
  const listener = () => count++;
  application.addHomesListener(listener);
  application.addHomesListener(listener);
  application.addHome(new Home());
  assert.equal(count, 2);
  application.removeHomesListener(listener);
  application.addHome(new Home());
  assert.equal(count, 3);
  application.removeHomesListener(listener);
  application.removeHomesListener(listener); // no longer held: ignored
  application.removeHomesListener(() => {}); // never added: ignored
  application.addHome(new Home());
  assert.equal(count, 3);
});

test('a homes listener object is told through its collectionChanged method (HA:38-40, CS:83-85)', () => {
  const application = new TestApplication();
  const events = [];
  const listener = { collectionChanged(ev) { events.push([this, ev.getType()]); } };
  application.addHomesListener(listener);
  const home = new Home();
  application.addHome(home);
  application.deleteHome(home);
  assert.deepEqual(events, [[listener, ADD], [listener, DELETE]]);
});

test('removing a homes listener object never added is ignored (HA:45-47, CS:55-57)', () => {
  // CS:56 remove(listener) takes out only an occurrence of that object: a listener function added before stays and is told
  const application = new TestApplication();
  let count = 0;
  application.addHomesListener(() => count++);
  application.removeHomesListener({ collectionChanged() {} });
  application.addHome(new Home());
  assert.equal(count, 1);
});

test('a null homes listener is kept and removed like any listener (HA:38-47, CS:47-57)', () => {
  // printed by OpenJDK 21: addHome with a null listener throws a NullPointerException after the home is added; once removed, none
  const application = new TestApplication();
  const home = new Home();
  application.addHomesListener(null);
  assert.throws(() => application.addHome(home), (e) => e instanceof PageTypeError);
  assert.deepEqual(plain(application.getHomes()), [home]);
  application.removeHomesListener(null);
  application.addHome(new Home());
  assert.equal(application.getHomes().length, 2);
});

// Review Focus 2: the page subclasses HomeApplication as sh3djs/src/SweetHome3DJSApplication.js:582-613 does,
// `HomeApplication.call(this)` then `SweetHome3DJSApplication.prototype = Object.create(HomeApplication.prototype)`; it adds its own
// homes listener in its constructor and writes getHomeRecorder, getUserPreferences, getVersion and createHome itself. The page files
// are loaded read-only. The page's listener makes a home controller for each added home, which needs the page's views (the DOM):
// each test's instance is given its own createHomeController, which makes a controller with no view.
const pageWithApplication = loadCore({ application: ['HomePane.js', 'FurnitureTablePanel.js',
  'SweetHome3DJSApplication.js'] });

function pageApplication() {
  // the application's constructor installs the document's listeners (DocumentListeners.install, Task 10): the page has no window or document to listen to here
  pageWithApplication.addEventListener = () => {};
  pageWithApplication.document = { addEventListener() {} };
  const application = new pageWithApplication.SweetHome3DJSApplication();
  application.createHomeController = () => ({ getView() {} });
  return application;
}

test('SweetHome3DJSApplication, made with HomeApplication.call(this), gets the application\'s state and methods (SweetHome3DJSApplication.js:582-613)', () => {
  const application = pageApplication();
  const other = pageApplication();
  assert.ok(application instanceof pageWithApplication.HomeApplication);
  assert.deepEqual(plain(application.getHomes()), []); // HA:31
  assert.equal(application.getName(), 'Sweet Home 3D'); // HA:121-123, inherited
  assert.equal(application.getId(), null); // HA:139-141, inherited
  assert.equal(application.getVersion(), '7.5.2'); // the page's own
  const sources = [];
  const controllersWhenTold = [];
  application.addHomesListener((ev) => {
    sources.push([ev.getSource(), ev.getIndex(), ev.getType()]);
    controllersWhenTold.push(application.homeControllers.length);
  });
  const home = new pageWithApplication.Home();
  // the page's own listener, added by its constructor (SweetHome3DJSApplication.js:587), is told first: listeners are told in the
  // order added (CS:81-85), so it has made the home's controller when the test's listener is told
  application.addHome(home);
  assert.deepEqual(sources, [[application, 0, pageWithApplication.CollectionEvent.Type.ADD]]);
  assert.deepEqual(controllersWhenTold, [1]);
  assert.equal(application.homeControllers.length, 1);
  assert.equal(other.getHomes().length, 0); // each instance has its own list and listeners
  assert.equal(other.homeControllers.length, 0);
  application.deleteHome(home);
  assert.deepEqual(sources[1], [application, 0, pageWithApplication.CollectionEvent.Type.DELETE]);
  assert.equal(application.homeControllers.length, 0);
  assert.deepEqual(plain(application.getHomes()), []);
});

test('SweetHome3DJSApplication keeps its homes listener functions as HomeApplication does: added twice, removed once, never added (HA:38-47)', () => {
  const application = pageApplication();
  const other = pageApplication();
  let count = 0;
  const listener = () => count++;
  application.addHomesListener(listener);
  application.addHomesListener(listener);
  application.addHome(new pageWithApplication.Home());
  assert.equal(count, 2);
  application.removeHomesListener(listener);
  application.addHome(new pageWithApplication.Home());
  assert.equal(count, 3);
  application.removeHomesListener(() => {}); // never added: ignored
  application.addHome(new pageWithApplication.Home());
  assert.equal(count, 4);
  other.addHome(new pageWithApplication.Home()); // another instance's listeners
  assert.equal(count, 4);
  assert.equal(application.homeControllers.length, 3); // the page's own listener is still there
});

// Defects found by the stage-1 tests (docs/FORK.md, "Defects fixed after the conversion"), values printed by OpenJDK 21
test('a homes listener object added twice and removed once is still told once of each change, and removing it stops it (HA:38-47) (defect 49)', () => {
  // CS:48 add appends the object, CS:56 remove(listener) takes out its first occurrence (printed by OpenJDK 21: 2, 3, 3)
  const application = new TestApplication();
  let count = 0;
  const listener = { collectionChanged() { count++; } };
  application.addHomesListener(listener);
  application.addHomesListener(listener);
  application.addHome(new Home());
  assert.equal(count, 2);
  application.removeHomesListener(listener);
  application.addHome(new Home());
  assert.equal(count, 3);
  application.removeHomesListener(listener);
  application.removeHomesListener(listener); // no longer held: ignored
  application.addHome(new Home());
  assert.equal(count, 3);
});

test('SweetHome3DJSApplication keeps its homes listener objects as HomeApplication does: added twice, removed once, never added (HA:38-47) (defect 49)', () => {
  // Review Focus 2 with listener objects (SweetHome3DJSApplication.js:582-613, HomeApplication.call(this))
  const application = pageApplication();
  const other = pageApplication();
  let count = 0;
  const listener = { collectionChanged() { count++; } };
  application.addHomesListener(listener);
  application.addHomesListener(listener);
  application.addHome(new pageWithApplication.Home());
  assert.equal(count, 2);
  application.removeHomesListener(listener);
  application.removeHomesListener({ collectionChanged() {} }); // never added: ignored
  application.addHome(new pageWithApplication.Home());
  assert.equal(count, 3);
  other.removeHomesListener(listener); // never added to the other instance: ignored there, kept here
  application.addHome(new pageWithApplication.Home());
  assert.equal(count, 4);
  application.removeHomesListener(listener);
  application.addHome(new pageWithApplication.Home());
  assert.equal(count, 4);
  assert.equal(application.homeControllers.length, 4); // the page's own listener is still there
});

test('HomeApplication.getHomeRecorder() throws for a subclass that does not write it (HA:99)', () => {
  // HA:99 is abstract: Java's compiler refuses a concrete subclass without it (at run time the JVM would throw AbstractMethodError);
  // in JavaScript the inherited method throws, for either shape (HA:108-110 calls getHomeRecorder())
  class NoRecorderApplication extends HomeApplication {
    getUserPreferences() { return null; }
  }
  const PageError = vm.runInContext('Error', page);
  const abstract = (e) => e instanceof PageError && e.message.startsWith('HomeApplication.getHomeRecorder() is abstract');
  assert.throws(() => new NoRecorderApplication().getHomeRecorder(), abstract);
  assert.throws(() => new NoRecorderApplication().getHomeRecorder(HomeRecorder.Type.DEFAULT), abstract);
});
