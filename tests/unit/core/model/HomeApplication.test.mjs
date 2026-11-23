// Unit tests of the core's HomeApplication constructor and getHomeRecorder overloads (sh3djs/src/core/model/HomeApplication.ts).
// Expected values: HomeApplication.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/HomeApplication.java`), cited HA:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, plain } from '../../support/core.mjs';

const page = loadCore();
const { HomeApplication, HomeRecorder, Home } = page;

const RECORDER = { name: 'recorder' };

// The abstract methods of HomeApplication.java (getHomeRecorder() HA:99, getUserPreferences() HA:115) are what a subclass writes
class TestApplication extends HomeApplication {
  getHomeRecorder$() { return RECORDER; }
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
