// Unit tests of javax.swing.undo and javax.swing.event.UndoableEdit* in our own TypeScript, sh3djs/src/core/lib/undo/ (libraries wave,
// plan 1, Task 2). The expected values are what OpenJDK 21 prints: tests/unit/fixtures/undo/undo.txt, whose "#" lines are the Java
// program (docs/TESTING.md, "The OpenJDK 21 harness"). playAll() below plays the same program on the TypeScript classes, section by
// section, and each test compares one section with the fixture's. The Java program is the reference, line by line: where this file
// and the Java disagree, the Java is right.
//
// Not played, because the core reaches none of them: UndoManager's end (it is never ended), getLimit, setLimit (the limit is 100), discardAllEdits, undoOrRedo, canUndoOrRedo and
// getUndoOrRedoPresentationName, UndoableEditSupport's getUpdateLevel, toString, StateEdit and StateEditable.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadCore, pageErrorClass } from '../../support/core.mjs';

const page = loadCore();
const { AbstractUndoableEdit, CompoundEdit, UndoManager, UndoableEditSupport, CannotUndoException, CannotRedoException } = page;
const { UndoableEditEvent } = page;
const pageError = pageErrorClass(page);

/** The sections of the fixture: the lines after each "== name" line, the "#" lines (the Java program) left out. */
function fixtureSections() {
  const sections = new Map();
  let current = null;
  for (const line of fs.readFileSync(new URL('../../fixtures/undo/undo.txt', import.meta.url), 'utf8').split('\n')) {
    if (line.startsWith('#') || line === '') {
      continue;
    }
    if (line.startsWith('== ')) {
      current = [];
      sections.set(line.slice(3), current);
    } else {
      current.push(line);
    }
  }
  return sections;
}

/**
 * The Java name of an exception the core throws, which must be a real CannotUndoException or CannotRedoException of the core (an
 * `instanceof` of the class: tsc's ES5 `extends Error` would otherwise give a bare Error) and a RuntimeException.
 */
function javaName(ex) {
  const classes = Array.from(ex.__classes);
  assert.ok(classes.includes('java.lang.RuntimeException'), 'the exception is a RuntimeException');
  const expected = { 'javax.swing.undo.CannotUndoException': CannotUndoException, 'javax.swing.undo.CannotRedoException': CannotRedoException };
  assert.ok(ex instanceof expected[classes[1]], `${classes[1]} is an instance of its class`);
  assert.equal(ex.constructor, expected[classes[1]]);
  return classes[1];
}

function playAll() {
  const lines = [];
  const sections = new Map();
  const p = (line) => lines.push(line);
  const section = (name) => {
    p(`== ${name}`);
    sections.set(name, lines.length);
  };
  // whether the edits print what is done to them; what is done is always kept in trail
  let loud = true;
  let trail = [];
  const a = (line) => {
    trail.push(line);
    if (loud) {
      p(line);
    }
  };
  const drain = () => {
    const s = trail.length === 0 ? 'none' : `${trail.length} first=${trail[0]} last=${trail[trail.length - 1]}`;
    trail = [];
    return s;
  };
  const label = (e) => (e instanceof E ? e.name : e.constructor.__class);
  const names = (e) => `name=[${e.getPresentationName()}] undo=[${e.getUndoPresentationName()}] redo=[${e.getRedoPresentationName()}]`;
  const flags = (e) => `canUndo=${e.canUndo()} canRedo=${e.canRedo()} significant=${e.isSignificant()}`;
  const thrown = (run) => {
    try {
      run();
      return 'nothing';
    } catch (ex) {
      return `${javaName(ex)}: ${ex.message}`;
    }
  };

  // an edit that traces what is done to it; absorbs: addEdit answers it; replaces: replaceEdit answers it
  class E extends AbstractUndoableEdit {
    constructor(name, significant = true, absorbs = false, replaces = false) {
      super();
      this.name = name;
      this.significant = significant;
      this.absorbs = absorbs;
      this.replaces = replaces;
    }
    undo() { super.undo(); a(`undo ${this.name}`); }
    redo() { super.redo(); a(`redo ${this.name}`); }
    die() { super.die(); a(`die ${this.name}`); }
    addEdit(e) { if (loud) p(`addEdit ${this.name} <- ${label(e)}`); return this.absorbs; }
    replaceEdit(e) { if (loud) p(`replaceEdit ${this.name} <- ${label(e)}`); return this.replaces; }
    isSignificant() { return this.significant; }
    getPresentationName() { return this.name; }
  }
  // an UndoManager that shows its protected editToBeUndone and editToBeRedone
  class M extends UndoManager {
    toUndo() { return this.editToBeUndone(); }
    toRedo() { return this.editToBeRedone(); }
  }

  section('names');
  loud = false;
  p(`abstract ${names(new AbstractUndoableEdit())}`);
  p(`empty ${names(new E(''))}`);
  p(`named ${names(new E('wall'))}`);
  p(`compound-empty ${names(new CompoundEdit())}`);
  const named = new CompoundEdit();
  named.addEdit(new E('first'));
  named.addEdit(new E('last'));
  p(`compound-last ${names(named)}`);
  const unnamed = new CompoundEdit();
  unnamed.addEdit(new E(''));
  p(`compound-unnamed ${names(unnamed)}`);
  const emptyManager = new UndoManager();
  p(`manager-empty ${names(emptyManager)} ${flags(emptyManager)}`);
  const nameManager = new UndoManager();
  nameManager.addEdit(new E('move'));
  nameManager.addEdit(new E(''));
  p(`manager-last ${names(nameManager)} ${flags(nameManager)}`);
  nameManager.undo();
  p(`manager-undone ${names(nameManager)} ${flags(nameManager)}`);
  nameManager.undo();
  p(`manager-all-undone ${names(nameManager)} ${flags(nameManager)}`);

  loud = true;
  section('second undo and redo');
  const once = new E('once');
  p(`fresh ${flags(once)}`);
  once.undo();
  p(`undone ${flags(once)}`);
  p(`second undo: ${thrown(() => once.undo())}`);
  once.redo();
  p(`redone ${flags(once)}`);
  p(`second redo: ${thrown(() => once.redo())}`);
  once.undo();
  once.die();
  p(`dead ${flags(once)}`);
  p(`undo dead: ${thrown(() => once.undo())}`);
  p(`redo dead: ${thrown(() => once.redo())}`);
  p(`exception classes: ${new CannotUndoException() instanceof pageError} ${new CannotRedoException() instanceof pageError}`);
  const empty = new UndoManager();
  p(`manager undo: ${thrown(() => empty.undo())}`);
  p(`manager redo: ${thrown(() => empty.redo())}`);

  section('limit');
  loud = false;
  drain();
  const big = new M();
  for (let i = 0; i < 105; i++) {
    big.addEdit(new E(`e${i}`));
  }
  p(`died while adding ${drain()}`);
  let undone = 0;
  while (big.canUndo()) {
    big.undo();
    undone++;
  }
  p(`undone ${undone} ${drain()} ${flags(big)}`);
  let redone = 0;
  while (big.canRedo()) {
    big.redo();
    redone++;
  }
  p(`redone ${redone} ${drain()}`);
  loud = true;
  const to = new M();
  for (let i = 0; i < 4; i++) {
    to.addEdit(new E(`t${i}`));
  }
  to.undo();
  to.undo();
  p(`undo twice ${names(to)}`);
  to.redo();
  p(`redo once ${names(to)}`);
  to.addEdit(new E('t4'));
  p(`after new edit ${flags(to)} redoable ${to.canRedo()}`);
  const insignificant = new M();
  insignificant.addEdit(new E('sig'));
  insignificant.addEdit(new E('hidden', false, false, false));
  p(`insignificant: next undo ${insignificant.toUndo().getPresentationName()} ${names(insignificant)}`);
  insignificant.undo();
  p(`insignificant undone: next redo ${insignificant.toRedo().getPresentationName()} ${names(insignificant)}`);

  section('compound');
  const c = new CompoundEdit();
  p(`new ${flags(c)} inProgress=${c.isInProgress()}`);
  p(`addEdit a ${c.addEdit(new E('a'))}`);
  p(`addEdit b ${c.addEdit(new E('b'))}`);
  p(`addEdit c ${c.addEdit(new E('c'))}`);
  p(`while in progress: undo ${thrown(() => c.undo())}`);
  c.end();
  p(`ended ${flags(c)} inProgress=${c.isInProgress()}`);
  p(`addEdit after end ${c.addEdit(new E('late'))}`);
  c.undo();
  p(`undone ${flags(c)}`);
  c.redo();
  p(`redone ${flags(c)}`);
  c.undo();
  c.die();
  p(`dead ${flags(c)}`);
  const quiet = new CompoundEdit();
  quiet.addEdit(new E('q1', false, false, false));
  quiet.addEdit(new E('q2', false, false, false));
  p(`quiet ${flags(quiet)}`);
  quiet.addEdit(new E('q3'));
  p(`quiet then significant ${flags(quiet)}`);
  p(`empty compound significant ${new CompoundEdit().isSignificant()}`);

  section('addEdit and replaceEdit');
  const order = new CompoundEdit();
  p(`first -> ${order.addEdit(new E('x1', true, false, false))}`);
  p(`absorbed -> ${order.addEdit(new E('x2', true, true, false))}`);
  p(`replacing -> ${order.addEdit(new E('x3', true, false, true))}`);
  p(`neither -> ${order.addEdit(new E('x4', true, false, false))}`);
  order.end();
  order.undo();
  order.redo();
  const replacing = new CompoundEdit();
  replacing.addEdit(new E('r1'));
  replacing.addEdit(new E('r2', true, false, true));
  replacing.end();
  replacing.undo();
  const viaManager = new M();
  p(`manager first -> ${viaManager.addEdit(new E('m1', true, false, false))}`);
  p(`manager absorbed -> ${viaManager.addEdit(new E('m2', true, true, false))}`);
  p(`manager replacing -> ${viaManager.addEdit(new E('m3', true, false, true))}`);
  viaManager.undo();
  p(`manager ${flags(viaManager)}`);
  viaManager.undo();
  const afterUndo = new M();
  afterUndo.addEdit(new E('n1'));
  afterUndo.addEdit(new E('n2'));
  afterUndo.undo();
  p('addEdit after undo');
  afterUndo.addEdit(new E('n3'));
  p(`afterUndo ${flags(afterUndo)}`);
  p(`plain addEdit ${new AbstractUndoableEdit().addEdit(new E('p'))} replaceEdit ${new AbstractUndoableEdit().replaceEdit(new E('p'))}`);

  section('support');
  const source = {};
  const own = new UndoableEditSupport();
  const first = { undoableEditHappened: (ev) => { p(`first: source is support ${ev.getSource() === own}`); } };
  const second = { undoableEditHappened: (ev) => p(`second got ${label(ev.getEdit())}`) };
  own.addUndoableEditListener(first);
  own.addUndoableEditListener(second);
  p(`listeners ${own.getUndoableEditListeners().length}`);
  own.postEdit(new E('p1'));
  p('beginUpdate');
  own.beginUpdate();
  own.beginUpdate();
  own.postEdit(new E('p2'));
  own.postEdit(new E('p3'));
  own.endUpdate();
  p('inner endUpdate');
  own.endUpdate();
  p('outer endUpdate');
  own.removeUndoableEditListener(first);
  p(`listeners ${own.getUndoableEditListeners().length}`);
  own.postEdit(new E('p4'));
  p('second update');
  own.beginUpdate();
  own.postEdit(new E('p5'));
  own.endUpdate();
  const external = new UndoableEditSupport(source);
  external.addUndoableEditListener({ undoableEditHappened: (ev) => p(`external: source is the object ${ev.getSource() === source}`) });
  external.postEdit(new E('p6'));
  const mutating = new UndoableEditSupport();
  const added = { undoableEditHappened: (ev) => p(`late listener got ${label(ev.getEdit())}`) };
  mutating.addUndoableEditListener({
    undoableEditHappened: (ev) => {
      p(`mutating got ${label(ev.getEdit())}`);
      mutating.addUndoableEditListener(added);
    },
  });
  mutating.postEdit(new E('p7'));
  p(`listeners after ${mutating.getUndoableEditListeners().length}`);
  mutating.postEdit(new E('p8'));
  class Nested extends UndoableEditSupport {
    createCompoundEdit() {
      p('createCompoundEdit');
      return super.createCompoundEdit();
    }
  }
  const nested = new Nested();
  nested.addUndoableEditListener({
    undoableEditHappened: (ev) => p(`nested got a compound ${ev.getEdit() instanceof CompoundEdit} inProgress=${ev.getEdit().isInProgress()}`),
  });
  nested.beginUpdate();
  nested.beginUpdate();
  nested.endUpdate();
  nested.endUpdate();
  nested.beginUpdate();
  nested.endUpdate();

  section('manager as listener');
  const listening = new UndoManager();
  const feed = new UndoableEditSupport();
  feed.addUndoableEditListener(listening);
  feed.beginUpdate();
  feed.postEdit(new E('l1'));
  feed.postEdit(new E('l2'));
  feed.endUpdate();
  feed.postEdit(new E('l3'));
  p(`manager ${names(listening)} ${flags(listening)}`);
  listening.undo();
  listening.undo();
  p(`manager ${names(listening)} ${flags(listening)}`);
  listening.redo();
  listening.redo();
  const ev = new UndoableEditEvent(source, new E('ev'));
  p(`event source is the object ${ev.getSource() === source} edit ${ev.getEdit().name}`);

  // cut the lines into the sections
  const starts = Array.from(sections.entries());
  return new Map(starts.map(([name, from], i) => [name, lines.slice(from, i + 1 < starts.length ? starts[i + 1][1] - 1 : lines.length)]));
}

const played = playAll();
const java = fixtureSections();

test('the sections played are the sections of the fixture, in order', () => {
  assert.deepEqual(Array.from(played.keys()), Array.from(java.keys()));
});

for (const [name, lines] of java) {
  test(`undo fixture, section "${name}": the classes print what OpenJDK 21 prints (tests/unit/fixtures/undo/undo.txt)`, () => {
    assert.deepEqual(played.get(name), lines);
  });
}

test('the undo library is plain globals: no javax, java or sun (page-code wave, plan 2, P2-A)', () => {
  for (const name of ['java', 'javax', 'sun']) {
    assert.equal(typeof Reflect.get(page, name), 'undefined', name);
  }
  for (const name of ['AbstractUndoableEdit', 'CannotRedoException', 'CannotUndoException', 'CompoundEdit', 'UndoManager', 'UndoableEditSupport', 'UndoableEditEvent']) {
    assert.equal(typeof Reflect.get(page, name), 'function', name);
  }
  // UndoableEdit and UndoableEditListener are interfaces: nothing is emitted
  assert.equal(typeof Reflect.get(page, 'UndoableEdit'), 'undefined');
  assert.equal(typeof Reflect.get(page, 'UndoableEditListener'), 'undefined');
});

test('every undoable edit class of the page answers implementsInterface(edit, "javax.swing.undo.UndoableEdit") through AbstractUndoableEdit (the Java identity, P2-T4 review)', () => {
  const isEdit = (value) => typeof value === 'function' && value.prototype instanceof AbstractUndoableEdit;
  // the edits are mostly classes nested in a controller or a model class (`CompassController.CompassUndoableEdit`): look one level down too
  const edits = [];
  for (const name of Object.keys(page)) {
    const value = Reflect.get(page, name);
    if (isEdit(value)) edits.push([name, value]);
    if (typeof value === 'function') {
      for (const inner of Object.getOwnPropertyNames(value)) {
        const nested = Object.getOwnPropertyDescriptor(value, inner)?.value;
        if (isEdit(nested)) edits.push([`${name}.${inner}`, nested]);
      }
    }
  }
  assert.equal(edits.length, 91);
  for (const [name, edit] of edits) {
    assert.equal(page.Objects.implementsInterface(Object.create(edit.prototype), 'javax.swing.undo.UndoableEdit'), true, name);
  }
  assert.equal(page.Objects.implementsInterface(Object.create(AbstractUndoableEdit.prototype), 'javax.swing.undo.UndoableEdit'), true);
  assert.equal(page.Objects.implementsInterface({}, 'javax.swing.undo.UndoableEdit'), false);
});
