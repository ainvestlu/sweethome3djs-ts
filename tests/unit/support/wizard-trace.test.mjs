// Unit tests of the trace helpers themselves (tests/unit/support/wizard-trace.mjs): a TypeError stands for Java's
// NullPointerException only when it is a null access, and a NullPointerException's message is left out only where the core's is the
// runtime's own (final review of viewcontroller plan 1, I4).
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore } from './core.mjs';
import { testPreferences } from './controller-doubles.mjs';
import { isNullAccess, tracer, withoutRuntimeNpeMessages, withUndoExceptions } from './wizard-trace.mjs';

const page = loadCore();
const PageTypeError = vm.runInContext('TypeError', page);

test('act prints a TypeError that is no null access as itself, so a "not a function" bug never passes for Java\'s NullPointerException', () => {
  const t = tracer(page);
  t.act('not a function', () => { throw new PageTypeError('controller.getView is not a function'); });
  t.act('not a function, this realm', () => { const o = {}; o.missing(); });
  t.act('null access', () => { const o = null; return o.getView(); });
  t.act('Java message', () => { throw new PageTypeError('Cannot invoke "com.eteks.sweethome3d.model.Home.getPrint()" because "home" is null'); });
  assert.deepEqual(t.lines, [
    'A not a function',
    'X TypeError: controller.getView is not a function',
    'A not a function, this realm',
    'X TypeError: o.missing is not a function',
    'A null access',
    'X java.lang.NullPointerException: Cannot read properties of null (reading \'getView\')',
    'A Java message',
    'X java.lang.NullPointerException: Cannot invoke "com.eteks.sweethome3d.model.Home.getPrint()" because "home" is null',
  ]);
  // so the trace of a "not a function" bug differs from Java's NullPointerException line, with or without the messages
  const java = ['A not a function', 'X java.lang.NullPointerException: Cannot invoke "View.getView()" because "controller" is null'];
  const [core, expected] = withoutRuntimeNpeMessages(t.lines.slice(0, 2), java);
  assert.notDeepEqual(core, expected);
});

test('isNullAccess takes the runtime\'s null accesses and Java\'s "... is null" messages, and nothing else', () => {
  assert.equal(isNullAccess('Cannot read properties of null (reading \'getLocalizedString\')'), true);
  assert.equal(isNullAccess('Cannot read properties of undefined (reading \'x\')'), true);
  assert.equal(isNullAccess('Cannot set properties of null (setting \'x\')'), true);
  assert.equal(isNullAccess('Cannot read field "name" because "category" is null'), true);
  assert.equal(isNullAccess('Name is null'), true);
  assert.equal(isNullAccess('x.y is not a function'), false);
  assert.equal(isNullAccess('Cannot convert a BigInt value to a number'), false);
  assert.equal(isNullAccess('Class constructor A cannot be invoked without \'new\''), false);
  assert.equal(isNullAccess('Cannot read private member #x from an object whose class did not declare it'), false);
});

test('withoutRuntimeNpeMessages leaves out a message only at a line whose core message is the runtime\'s, facing a Java NullPointerException', () => {
  const runtime = 'X java.lang.NullPointerException: Cannot read properties of null (reading \'getPrint\')';
  const javaNpe = 'X java.lang.NullPointerException: Cannot invoke "com.eteks.sweethome3d.model.Home.getPrint()" because "home" is null';
  const coreJava = 'X java.lang.NullPointerException: Cannot read field "name" because "category" is null';
  const [core, java] = withoutRuntimeNpeMessages(
    ['A a', runtime, 'A b', coreJava, 'A c', runtime, 'E X 1 2'],
    ['A a', javaNpe, 'A b', 'X java.lang.NullPointerException: Cannot read field "name" because "c" is null', 'A c',
      'X java.lang.IllegalStateException: no', 'E X 1 2']);
  assert.deepEqual(core, ['A a', 'X java.lang.NullPointerException', 'A b', coreJava, 'A c', runtime, 'E X 1 2']);
  // the core's Java message is compared whole, and a runtime message facing another exception is kept: both still differ
  assert.deepEqual(java, ['A a', 'X java.lang.NullPointerException', 'A b',
    'X java.lang.NullPointerException: Cannot read field "name" because "c" is null', 'A c', 'X java.lang.IllegalStateException: no',
    'E X 1 2']);
});

test('viewFactory prints an F line per call and a V line per displayed view, and listenModel prints the property changes of a model object', () => {
  const full = loadCore({ application: ['LengthUnit.js', 'UserPreferences.js'] });
  const t = tracer(full);
  const factory = t.viewFactory();
  const controller = { getView() {} };
  const view = factory.createCompassView(testPreferences(full), controller);
  view.displayView(null);
  factory.createObserverCameraView(null, 'x');
  assert.equal(factory.notAFactoryMethod, undefined);
  const compass = new full.Compass(1, 2, 3);
  t.listenModel('H', compass);
  compass.setX(5);
  compass.setVisible(false);
  compass.setTimeZone('Asia/Tokyo');
  const environment = new full.HomeEnvironment();
  t.listenModel('N', environment, (name) => name === 'WALLS_ALPHA');
  environment.setGroundColor(7);
  environment.setWallsAlpha(0.5);
  assert.deepEqual(t.lines, [
    'F createCompassView preferences controller',
    'V displayView null',
    'F createObserverCameraView null \'x\'',
    'H X 1.0 5.0',
    'H VISIBLE true false',
    'H TIME_ZONE \'UTC\' \'Asia/Tokyo\'',
    'N GROUND_COLOR 11053224 7',
    'N WALLS_ALPHA 0.0 0.5',
  ]);
});

test('withUndoExceptions names a bare Error by the "A undo" or "A redo" line before it, the events between them skipped', () => {
  const lines = ['A undo', 'X Error: ', 'A redo', 'E x', 'E y', 'X Error: ', 'X Error: ', 'A undo twice', 'M z', 'X Error: ', 'X java.lang.NullPointerException: m'];
  assert.deepEqual(withUndoExceptions(lines), ['A undo', 'X javax.swing.undo.CannotUndoException: null', 'A redo', 'E x', 'E y',
    'X javax.swing.undo.CannotRedoException: null', 'X javax.swing.undo.CannotRedoException: null', 'A undo twice', 'M z',
    'X javax.swing.undo.CannotUndoException: null', 'X java.lang.NullPointerException: m']);
  assert.deepEqual(lines[1], 'X Error: '); // the argument is not changed
});

test('withUndoExceptions examines line 0: an "A undo" there names the exception after it, and an exception there has no action', () => {
  assert.deepEqual(withUndoExceptions(['A redo', 'X Error: ']), ['A redo', 'X javax.swing.undo.CannotRedoException: null']);
  assert.deepEqual(withUndoExceptions(['A undo', 'E x', 'X Error: ']), ['A undo', 'E x', 'X javax.swing.undo.CannotUndoException: null']);
  assert.throws(() => withUndoExceptions(['X Error: ']), /no action before it/);
  assert.throws(() => withUndoExceptions(['E x', 'X Error: ']), /no action before it/);
});

test('withUndoExceptions refuses a bare Error that follows another action than an undo or a redo, and leaves other lines alone', () => {
  assert.throws(() => withUndoExceptions(['A modify', 'X Error: ']), /does not follow an "A undo" or "A redo" line \(A modify\)/);
  assert.throws(() => withUndoExceptions(['A undo', 'A modify', 'X Error: ']), /\(A modify\)/);
  assert.deepEqual(withUndoExceptions(['A modify', 'X Error: x', 'X Error:', 'X java.lang.Error: ']), ['A modify', 'X Error: x', 'X Error:', 'X java.lang.Error: ']);
  assert.deepEqual(withUndoExceptions([]), []);
});
