// Unit tests of bin/lib/set-aside.mjs: the checker that sets aside the uncovered coverage items of the four conversion leftovers
// and finds the two branches of tsc's ES5 output recorded apart as emitted (docs/TESTING.md, "Refactoring a class: the three stages"). Each shape gets a small TypeScript source and a hand-made c8 file
// coverage (the shape of one entry of .coverage/coverage-final.json) with the shape's range uncovered; each near miss is counted
// as real. The last test runs on a frozen copy of the real tree: tests/unit/fixtures/set-aside/Baseboard-197aa6d.ts is
// sh3djs/src/core/model/Baseboard.ts at 197aa6d, and Baseboard-197aa6d.coverage.json its entry of that tree's coverage-final.json
// (path made repo-relative), and Baseboard-197aa6d.shapes.json the Java shapes of its dispatcher branches as
// dispatchShapes (bin/lib/java-signatures.mjs) gives them, so the test does not move when the live file is refactored.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { classifyUncovered, uncoveredItems } from '../../bin/lib/set-aside.mjs';
import { fileReport } from '../../bin/lib/refactor-status.mjs';
import { buildInventory, dispatchShapesOf } from '../../bin/lib/java-signatures.mjs';

/** The c8 location of the <nth> occurrence of <snippet> in <src> (1-based lines, 0-based columns). */
function rangeOf(src, snippet, nth = 0) {
  let at = -1;
  for (let i = 0; i <= nth; i++) {
    at = src.indexOf(snippet, at + 1);
    if (at < 0) throw new Error(`fixture: ${JSON.stringify(snippet)} #${nth} not found`);
  }
  const pos = (offset) => {
    const before = src.slice(0, offset).split('\n');
    return { line: before.length, column: before[before.length - 1].length };
  };
  return { start: pos(at), end: pos(at + snippet.length) };
}

/** The c8 location of the whole line <line> (1-based), as c8 maps a line: from column 0 to its end. */
function lineRange(src, line) {
  return { start: { line, column: 0 }, end: { line, column: src.split('\n')[line - 1].length } };
}

/** A hand-made IstanbulFileCoverage: each argument a list of [location, count]. */
function coverage({ branches = [], statements = [], functions = [] }) {
  const out = { path: 'fixture.ts', statementMap: {}, s: {}, fnMap: {}, f: {}, branchMap: {}, b: {} };
  statements.forEach(([loc, n], i) => { out.statementMap[i] = loc; out.s[i] = n; });
  functions.forEach(([loc, n], i) => {
    out.fnMap[i] = { name: `f${i}`, decl: loc, loc, line: loc.start.line };
    out.f[i] = n;
  });
  branches.forEach(([loc, n], i) => {
    out.branchMap[i] = { type: 'branch', line: loc.start.line, loc, locations: [loc] };
    out.b[i] = [n];
  });
  return out;
}

/**
 * A <shapesOf> callback for classifyUncovered from a plain object, `{ '<Class>#<key>': { branches: { <n>: [[types]] },
 * ambiguous: [n] | 'all', candidates: { <n>: [[types]] }, unplaced?: true } }`, in the shape dispatchShapes gives for one file.
 */
function shapesOf(plain) {
  const map = new Map(Object.entries(plain).map(([k, v]) => [k, {
    branches: new Map(Object.entries(v.branches).map(([n, list]) => [Number(n), list])),
    ambiguous: v.ambiguous === 'all' ? 'all' : new Set(v.ambiguous || []),
    candidates: new Map(Object.entries(v.candidates || {}).map(([n, list]) => [Number(n), list])),
    ...(v.unplaced ? { unplaced: true } : {}),
  }]));
  return () => map;
}

const none = { fieldDefault: 0, dispatch: 0, lazyStatic: 0, overloadThrow: 0 };
const noneEmitted = { superReturn: 0, namespaceMerge: 0 };
const counts = (kinds = {}, lines = 0, functions = 0, emitted = {}) => ({ branches: { ...none, ...kinds }, lines, functions,
  emitted: { ...noneEmitted, ...emitted } });
const summary = (r) => ({ branches: r.branches, lines: r.lines, functions: r.functions, emitted: r.emitted });

const DISPATCH = `class A {
    x: number;
    public constructor(a?: any, b?: any) {
        if (((typeof a === 'number') || a === null) && b === undefined) {
            let __args = arguments;
            if (this.x === undefined) { this.x = 0; }
            this.x = a;
        } else if (((typeof a === 'string') || a === null) && ((typeof b === 'number') || b === null)) {
            let __args = arguments;
            this.x = b;
        } else throw new Error('invalid overload');
    }
}
`;

test('fieldDefault: the then-block of `if (this.x === undefined) { this.x = <expr>; }` in a constructor is set aside', () => {
  const src = `class A {
    x: number;
    y: string;
    constructor() {
        if (this.x === undefined) { this.x = 0; }
        {
            if (this.y === undefined) { this.y = null; }
        }
    }
}
`;
  const r = classifyUncovered(src, 'A.ts', coverage({ branches: [
    [rangeOf(src, '{ this.x = 0; }'), 0],
    [rangeOf(src, '{ this.y = null; }'), 0],
  ] }));
  assert.deepEqual(summary(r), counts({ fieldDefault: 2 }));
  assert.deepEqual(r.items, [
    { metric: 'branch', kind: 'fieldDefault', line: 5, column: 34 },
    { metric: 'branch', kind: 'fieldDefault', line: 7, column: 38 },
  ]);
});

test('fieldDefault: a line inside a multi-line then-block is set aside; the whole guard line is not', () => {
  const src = `class A {
    x: number;
    constructor() {
        if (this.x === undefined) {
            this.x = 0;
        }
        if (this.x === undefined) { this.x = 1; }
    }
}
`;
  const r = classifyUncovered(src, 'A.ts', coverage({ statements: [
    [lineRange(src, 5), 0],
    [lineRange(src, 6), 0],
    [lineRange(src, 7), 0],
  ] }));
  assert.deepEqual(summary(r), counts({}, 2));
  assert.deepEqual(r.items, [
    { metric: 'line', kind: 'fieldDefault', line: 5, column: 0 },
    { metric: 'line', kind: 'fieldDefault', line: 6, column: 0 },
  ]);
});

test('fieldDefault near misses are real: a guard with an else, in a method, assigning another field, with two statements', () => {
  const src = `class A {
    x: number;
    y: number;
    constructor() {
        if (this.x === undefined) { this.x = 0; } else { this.x = 1; }
        if (this.x === undefined) { this.y = 0; }
        if (this.y === undefined) { this.y = 0; this.x = 0; }
        if (this.y == undefined) { this.y = 0; }
        if (that.y === undefined) { that.y = 0; }
        if (this.y === undefined) { this.y += 0; }
        if (this.y === undefined) this.y = 0;
    }
    m() {
        if (this.x === undefined) { this.x = 0; }
    }
}
`;
  const r = classifyUncovered(src, 'A.ts', coverage({ branches: [
    [rangeOf(src, '{ this.x = 0; }'), 0],
    [rangeOf(src, '{ this.y = 0; }'), 0],
    [rangeOf(src, '{ this.y = 0; this.x = 0; }'), 0],
    [rangeOf(src, '{ this.y = 0; }', 1), 0],
    [rangeOf(src, '{ that.y = 0; }'), 0],
    [rangeOf(src, '{ this.y += 0; }'), 0],
    [rangeOf(src, 'this.y = 0;', 3), 0], // a then-statement that is not a block
    [rangeOf(src, '{ this.x = 0; }', 1), 0],
  ] }));
  assert.deepEqual(summary(r), counts());
  assert.deepEqual(r.items, []);
});

// the Java shapes of DISPATCH: A(float) at branch 1, A(String, int) at branch 2
const DISPATCH_SHAPES = { 'A#constructor': { branches: { 1: [['float']], 2: [['java.lang.String', 'int']] } } };
const DISPATCH_OPERANDS = () => coverage({ branches: [
  [rangeOf(DISPATCH, ' || a === null'), 0],
  [rangeOf(DISPATCH, ' || a === null', 1), 0],
  [rangeOf(DISPATCH, ' || b === null'), 0],
  [rangeOf(DISPATCH, ' b === undefined'), 3],
] });

test('dispatch: an uncovered operand testing a parameter that is a Java primitive in the branch\'s shapes is set aside; a String one is real', () => {
  const r = classifyUncovered(DISPATCH, 'A.ts', DISPATCH_OPERANDS(), shapesOf(DISPATCH_SHAPES));
  // `|| a === null` of branch 1 (Java float: null impossible) and `|| b === null` of branch 2 (Java int) are set aside;
  // `|| a === null` of branch 2 is a null String, which Java can pass: real
  assert.deepEqual(summary(r), counts({ dispatch: 2 }));
  assert.deepEqual(r.items.map((i) => `${i.line}:${i.column} ${i.kind} ${i.metric}`), [
    '4:36 dispatch branch',
    '8:86 dispatch branch',
  ]);
  // a boxed Java type (Integer) is not a primitive: null is a Java value
  const boxed = classifyUncovered(DISPATCH, 'A.ts', DISPATCH_OPERANDS(),
    shapesOf({ 'A#constructor': { branches: { 1: [['java.lang.Float']], 2: [['java.lang.String', 'java.lang.Integer']] } } }));
  assert.deepEqual(summary(boxed), counts());
  // a branch two shapes reach: set aside only when the parameter is primitive in both
  const two = classifyUncovered(DISPATCH, 'A.ts', DISPATCH_OPERANDS(),
    shapesOf({ 'A#constructor': { branches: { 1: [['float'], ['java.lang.Float']], 2: [['java.lang.String', 'int'], ['java.lang.String', 'long']] } } }));
  assert.deepEqual(two.items.map((i) => `${i.line}:${i.column}`), ['8:86']);
});

test('dispatch: every operand of a branch that stands for no kept Java shape is set aside', () => {
  const r = classifyUncovered(DISPATCH, 'A.ts', DISPATCH_OPERANDS(), shapesOf({ 'A#constructor': { branches: { 1: [['float']] } } }));
  assert.deepEqual(r.items.map((i) => `${i.line}:${i.column} ${i.kind} ${i.metric}`), [
    '4:36 dispatch branch',
    '8:43 dispatch branch',
    '8:86 dispatch branch',
  ]);
});

test('dispatch: a branch no kept shape is placed at keeps its operands real when a union member of a shape reached no branch', () => {
  // the audit's union wrapper (dispatch, bin/lib/java-signatures.mjs) counts a member whose kind no branch takes as reaching no
  // branch and marks the slot `unplaced`: that member is a Java call the audit did not place, so an empty branch proves nothing
  const r = uncoveredItems(DISPATCH, 'A.ts', DISPATCH_OPERANDS(),
    shapesOf({ 'A#constructor': { branches: { 1: [['float']] }, unplaced: true } }));
  // branch 1's `|| a === null` still tests a float (primitive in its one shape): set aside; branch 2's operands are real
  assert.deepEqual(r.items.map((i) => `${i.line}:${i.column} ${i.kind} ${i.metric}`), ['4:36 dispatch branch']);
  assert.deepEqual(r.real.filter((i) => i.metric === 'branch').map((i) => `${i.line}:${i.column}`), ['8:43', '8:86']);
});

test('dispatch: an operand of an ambiguous branch is set aside when every shape that may reach it is primitive there (Ruling O)', () => {
  // branch 1 ambiguous: A(float) may reach it (a candidate of the audit's doubt), and nothing else; branch 2 holds A(String, int)
  const r = classifyUncovered(DISPATCH, 'A.ts', DISPATCH_OPERANDS(),
    shapesOf({ 'A#constructor': { ...DISPATCH_SHAPES['A#constructor'], branches: { 2: [['java.lang.String', 'int']] }, ambiguous: [1],
      candidates: { 1: [['float']] } } }));
  assert.deepEqual(r.items.map((i) => `${i.line}:${i.column} ${i.kind} ${i.metric}`), [
    '4:36 dispatch branch',
    '8:86 dispatch branch',
  ]);
  // the shapes placed at the branch count with the candidates: a float placed there and a float candidate, still set aside
  const both = classifyUncovered(DISPATCH, 'A.ts', DISPATCH_OPERANDS(),
    shapesOf({ 'A#constructor': { ...DISPATCH_SHAPES['A#constructor'], ambiguous: [1], candidates: { 1: [['long']] } } }));
  assert.deepEqual(both.items.map((i) => `${i.line}:${i.column}`), ['4:36', '8:86']);
});

test('dispatch near misses of Ruling O are real: a candidate or a placed shape with an object, boxed, String or enum type there', () => {
  for (const type of ['p.B', 'java.lang.Float', 'java.lang.String', 'p.A.Kind']) {
    // a candidate of another type
    const candidate = classifyUncovered(DISPATCH, 'A.ts', DISPATCH_OPERANDS(),
      shapesOf({ 'A#constructor': { branches: { 2: [['java.lang.String', 'int']] }, ambiguous: [1], candidates: { 1: [['float'], [type]] } } }));
    assert.deepEqual(candidate.items.map((i) => `${i.line}:${i.column}`), ['8:86'], type);
    // a shape placed at the branch of another type, with a float candidate
    const placed = classifyUncovered(DISPATCH, 'A.ts', DISPATCH_OPERANDS(),
      shapesOf({ 'A#constructor': { branches: { 1: [[type]], 2: [['java.lang.String', 'int']] }, ambiguous: [1], candidates: { 1: [['float']] } } }));
    assert.deepEqual(placed.items.map((i) => `${i.line}:${i.column}`), ['8:86'], type);
  }
});

// A dispatcher whose branches a shape may reach several at a time (Ruling O, fix round 1): Multi.put(Object) may be taken by
// branches 1 and 2 (an Object may be a string or a number) before its own branch 3; Multi.set(float) by the guarded enum branches
// 1 and 2 before its own branch 3. The shapes come from the audit itself (dispatchShapesOf on the Java and TS fixtures).
const MODEL_DIR = 'sh3d/src/com/eteks/sweethome3d/model/';
const MULTI = `package com.eteks.sweethome3d.model;

public class Multi {
  public void put(String text) {
  }

  public void put(float size) {
  }

  public void put(Object value) {
  }

  public void set(float size) {
  }

  public void set(Kind kind) {
  }

  public void set(Mode mode) {
  }

  public enum Kind { A, B }

  public enum Mode { X, Y, Z }
}
`;
const TS_MULTI = `class Multi {
    public put(value?: any) {
        if (((typeof value === 'string') || value === null)) {
            return <any>this.put$java_lang_String(value);
        } else if (((typeof value === 'number') || value === null)) {
            return <any>this.put$float(value);
        } else if (((value != null) || value === null)) {
            return <any>this.put$java_lang_Object(value);
        } else throw new Error('invalid overload');
    }

    public put$java_lang_String(text: string) {
    }

    public put$float(size: number) {
    }

    public put$java_lang_Object(value: any) {
    }

    public set(size?: any) {
        if (((typeof size === 'number' && Multi.Kind[size] !== undefined) || size === null)) {
            return <any>this.set$com_eteks_sweethome3d_model_Multi_Kind(size);
        } else if (((typeof size === 'number' && Multi.Mode[size] !== undefined) || size === null)) {
            return <any>this.set$com_eteks_sweethome3d_model_Multi_Mode(size);
        } else if (((typeof size === 'number') || size === null)) {
            return <any>this.set$float(size);
        } else throw new Error('invalid overload');
    }

    public set$float(size: number) {
    }

    public set$com_eteks_sweethome3d_model_Multi_Kind(kind: Multi.Kind) {
    }

    public set$com_eteks_sweethome3d_model_Multi_Mode(mode: Multi.Mode) {
    }
}
Multi["__class"] = "com.eteks.sweethome3d.model.Multi";

namespace Multi {
    export enum Kind {
        A, B
    }

    export enum Mode {
        X, Y, Z
    }
}
`;

test('dispatch: every branch a shape may reach is one of its candidates, a later one included (Ruling O)', () => {
  const inventory = buildInventory({ java: [{ path: MODEL_DIR + 'Multi.java', text: MULTI }], adapters: [] });
  const shapes = dispatchShapesOf({ inventory, ts: [{ path: 'sh3djs/src/core/model/Multi.ts', text: TS_MULTI }], js: [] })
    .get('sh3djs/src/core/model/Multi.ts');
  const plain = (slot) => ({ ambiguous: [...slot.ambiguous], candidates: Object.fromEntries(slot.candidates) });
  // put(Object) is a candidate of branch 2 too, not only of the first branch that may take it and of its own
  assert.deepEqual(plain(shapes.get('Multi#put')), { ambiguous: [1, 2, 3],
    candidates: { 1: [['java.lang.Object']], 2: [['java.lang.Object']], 3: [['java.lang.Object']] } });
  assert.deepEqual(plain(shapes.get('Multi#set')), { ambiguous: [1, 2, 3], candidates: {
    1: [['float'], ['com.eteks.sweethome3d.model.Multi.Mode']], 2: [['float'], ['com.eteks.sweethome3d.model.Multi.Mode']], 3: [['float']] } });
  const operands = coverage({ branches: [
    [rangeOf(TS_MULTI, ' || value === null', 1), 0], // put, branch 2 (put(float)): an Object, null included, may reach it
    [rangeOf(TS_MULTI, ' || size === null', 2), 0], // set, branch 3: only set(float) may reach it
  ] });
  const r = classifyUncovered(TS_MULTI, 'Multi.ts', operands, () => shapes);
  // the near miss stays real (the object-typed candidate); only the operand every candidate of which is primitive is set aside
  assert.deepEqual(r.items.map((i) => `${i.line}:${i.column} ${i.kind}`), [`${rangeOf(TS_MULTI, ' || size === null', 2).start.line}:${rangeOf(TS_MULTI, ' || size === null', 2).start.column} dispatch`]);
});

// A subclass dispatcher that hands its number branch to Multi.set (Ruling O, fix round 2): a doubt inside the superclass's
// dispatcher is about the superclass's branches; for MultiSub.set it names the subclass branch that took the arguments.
const MULTI_SUB = `package com.eteks.sweethome3d.model;

public class MultiSub extends Multi {
  public void set(String name) {
  }
}
`;
const TS_MULTI_SUB = `class MultiSub extends Multi {
    public set$java_lang_String(name: string) {
    }

    public set(size?: any) {
        if (((typeof size === 'string') || size === null)) {
            return <any>this.set$java_lang_String(size);
        } else if (((typeof size === 'number') || size === null)) {
            super.set(size);
        } else throw new Error('invalid overload');
    }
}
MultiSub["__class"] = "com.eteks.sweethome3d.model.MultiSub";
`;

test('dispatch: a doubt in a superclass dispatcher names the subclass branch that handed the arguments over (Ruling O)', () => {
  const inventory = buildInventory({ java: [{ path: MODEL_DIR + 'Multi.java', text: MULTI }, { path: MODEL_DIR + 'MultiSub.java', text: MULTI_SUB }], adapters: [] });
  const shapes = dispatchShapesOf({ inventory, ts: [{ path: 'sh3djs/src/core/model/Multi.ts', text: TS_MULTI },
    { path: 'sh3djs/src/core/model/MultiSub.ts', text: TS_MULTI_SUB }], js: [] });
  const slot = shapes.get('sh3djs/src/core/model/MultiSub.ts').get('MultiSub#set');
  // set(String) at branch 1; set(Kind) certainly through branch 2 into Multi's branch 1; set(float) and set(Mode) through branch 2
  // into Multi's doubtful branches: candidates of MultiSub's branch 2, never of MultiSub's branch 1 or a branch 3 it lacks
  assert.deepEqual(Object.fromEntries(slot.branches), { 1: [['java.lang.String']], 2: [['com.eteks.sweethome3d.model.Multi.Kind']] });
  assert.deepEqual([...slot.ambiguous], [2]);
  assert.deepEqual(Object.fromEntries(slot.candidates), { 2: [['float'], ['com.eteks.sweethome3d.model.Multi.Mode']] });
});

test('dispatch near misses are real: no shapes known, a dispatcher or branch the audit cannot place, an operand of two parameters', () => {
  assert.deepEqual(summary(classifyUncovered(DISPATCH, 'A.ts', DISPATCH_OPERANDS())), counts());
  assert.deepEqual(summary(classifyUncovered(DISPATCH, 'A.ts', DISPATCH_OPERANDS(), shapesOf({}))), counts());
  assert.deepEqual(summary(classifyUncovered(DISPATCH, 'A.ts', DISPATCH_OPERANDS(),
    shapesOf({ 'A#constructor': { ...DISPATCH_SHAPES['A#constructor'], ambiguous: 'all' } }))), counts());
  const one = classifyUncovered(DISPATCH, 'A.ts', DISPATCH_OPERANDS(),
    shapesOf({ 'A#constructor': { ...DISPATCH_SHAPES['A#constructor'], ambiguous: [1] } }));
  assert.deepEqual(one.items.map((i) => `${i.line}:${i.column}`), ['8:86']);
  const src = `class A {
    public constructor(a?: any, b?: any) {
        if (((typeof a === 'number') || a === b)) {
            let __args = arguments;
        } else throw new Error('invalid overload');
    }
}
`;
  const r = classifyUncovered(src, 'A.ts', coverage({ branches: [[rangeOf(src, ' || a === b'), 0]] }),
    shapesOf({ 'A#constructor': { branches: { 1: [['float', 'float']] } } }));
  assert.deepEqual(summary(r), counts());
});

test('dispatch: the instanceof operand of an object parameter is real (Java passes a non-null object)', () => {
  const src = `class A {
    public constructor(t?: any, n?: any) {
        if (((t != null && t instanceof <any>B) || t === null) && ((typeof n === 'number') || n === null)) {
            let __args = arguments;
        } else throw new Error('invalid overload');
    }
}
`;
  const r = classifyUncovered(src, 'A.ts', coverage({ branches: [
    [rangeOf(src, ' && t instanceof <any>B'), 0],
    [rangeOf(src, ' || t === null'), 0],
    [rangeOf(src, ' || n === null'), 0],
  ] }), shapesOf({ 'A#constructor': { branches: { 1: [['p.B', 'float']] } } }));
  assert.deepEqual(r.items.map((i) => `${i.line}:${i.column} ${i.kind} ${i.metric}`), ['3:90 dispatch branch']);
});

test('overloadThrow: the final `else throw`, whose range c8 starts at the closing brace before `else`', () => {
  const r = classifyUncovered(DISPATCH, 'A.ts', coverage({ branches: [
    [{ start: { line: 11, column: 9 }, end: { line: 11, column: 51 } }, 0],
  ] }), shapesOf(DISPATCH_SHAPES));
  assert.deepEqual(summary(r), counts({ overloadThrow: 1 }));
  assert.deepEqual(r.items, [{ metric: 'branch', kind: 'overloadThrow', line: 11, column: 9 }]);
});

test('dispatch near misses are real: a range reaching into a branch body, a statement of a branch body, a chain ending in another throw', () => {
  const intoBody = classifyUncovered(DISPATCH, 'A.ts', coverage({ branches: [
    [{ start: rangeOf(DISPATCH, ' || a === null').start, end: rangeOf(DISPATCH, 'let __args').end }, 0],
    [{ start: { line: 7, column: 9 }, end: { line: 11, column: 51 } }, 0], // the else of the first if: the second branch's body
    [rangeOf(DISPATCH, 'this.x = b;'), 0],
  ], statements: [[lineRange(DISPATCH, 10), 0]] }), shapesOf({ 'A#constructor': { branches: {} } }));
  assert.deepEqual(summary(intoBody), counts());
  const other = DISPATCH.replace('invalid overload', 'other');
  const r = classifyUncovered(other, 'A.ts', coverage({ branches: [
    [rangeOf(other, ' || a === null'), 0],
    [{ start: { line: 11, column: 9 }, end: { line: 11, column: 40 } }, 0],
  ] }), shapesOf({ 'A#constructor': { branches: {} } }));
  assert.deepEqual(summary(r), counts());
  assert.equal(r.items.length, 0);
});

test('dispatch: a chain in a method is recognised as in a constructor', () => {
  const src = `class A {
    public m(a?: any): any {
        if (((typeof a === 'number') || a === null)) {
            return 1;
        } else if (a === undefined) {
            return 2;
        } else throw new Error('invalid overload');
    }
}
`;
  const r = classifyUncovered(src, 'A.ts', coverage({ branches: [
    [rangeOf(src, ' || a === null'), 0],
    [{ start: { line: 7, column: 9 }, end: { line: 7, column: 51 } }, 0],
  ] }), shapesOf({ 'A#m': { branches: { 1: [['int']], 2: [[]] } } }));
  assert.deepEqual(summary(r), counts({ dispatch: 1, overloadThrow: 1 }));
  // the key of a static method is `static:<name>`: an instance key does not apply to it
  const statik = src.replace('public m(', 'public static m(');
  assert.deepEqual(summary(classifyUncovered(statik, 'A.ts', coverage({ branches: [[rangeOf(statik, ' || a === null'), 0]] }),
    shapesOf({ 'A#m': { branches: { 1: [['int']] } } }))), counts());
  assert.deepEqual(summary(classifyUncovered(statik, 'A.ts', coverage({ branches: [[rangeOf(statik, ' || a === null'), 0]] }),
    shapesOf({ 'A#static:m': { branches: { 1: [['int']] } } }))), counts({ dispatch: 1 }));
});

test('lazyStatic: the body of a static `x_$LI$` method and the method itself, as branches, lines and functions', () => {
  const src = `class A {
    static cache: Array<A>; public static cache_$LI$(): Array<A> { if (A.cache == null) { A.cache = []; }  return A.cache; }

    static other: number;
    public static other_$LI$(): number {
        if (A.other == null) {
            A.other = 1;
        }
        return A.other;
    }
}
`;
  const one = rangeOf(src, 'public static cache_$LI$(): Array<A> { if (A.cache == null) { A.cache = []; }  return A.cache; }');
  const two = { start: rangeOf(src, 'public static other_$LI$').start, end: { line: 10, column: 5 } };
  const r = classifyUncovered(src, 'A.ts', coverage({
    branches: [[one, 0], [rangeOf(src, '{ A.cache = []; }'), 0], [two, 0]],
    functions: [[one, 0], [two, 0]],
    statements: [5, 6, 7, 8, 9, 10].map((l) => [lineRange(src, l), 0]).concat([[lineRange(src, 2), 0]]),
  }));
  // line 2 also holds the field declaration `static cache: Array<A>;`, outside the method: it stays real
  assert.deepEqual(summary(r), counts({ lazyStatic: 3 }, 6, 2));
  assert.equal(r.items.filter((i) => i.line === 2 && i.metric === 'line').length, 0);
  assert.deepEqual(r.items.slice(0, 3), [
    { metric: 'branch', kind: 'lazyStatic', line: 2, column: 28 },
    { metric: 'function', kind: 'lazyStatic', line: 2, column: 28 },
    { metric: 'branch', kind: 'lazyStatic', line: 2, column: 88 },
  ]);
});

test('lazyStatic near misses are real: a method named x_$LI$ that is not static, a static method with another name', () => {
  const src = `class A {
    public cache_$LI$(): number { if (this.c == null) { this.c = 1; }  return this.c; }
    public static cache_LI(): number { if (A.c == null) { A.c = 1; }  return A.c; }
}
`;
  const r = classifyUncovered(src, 'A.ts', coverage({
    branches: [[rangeOf(src, '{ this.c = 1; }'), 0], [rangeOf(src, '{ A.c = 1; }'), 0]],
    functions: [[rangeOf(src, 'public cache_$LI$(): number { if (this.c == null) { this.c = 1; }  return this.c; }'), 0]],
  }));
  assert.deepEqual(summary(r), counts());
});

test('lazyStatic: a function `x_$LI$` declared in a namespace (a Java interface\'s static, as PieceOfFurniture.ts) is set aside', () => {
  const src = `interface P {}
namespace P {
    export let ROT: number[][]; export function ROT_$LI$(): number[][] { if (P.ROT == null) { P.ROT = [[1]]; }  return P.ROT; };
}
`;
  const fn = rangeOf(src, 'export function ROT_$LI$(): number[][] { if (P.ROT == null) { P.ROT = [[1]]; }  return P.ROT; }');
  const r = uncoveredItems(src, 'P.ts', coverage({ branches: [[rangeOf(src, '{ P.ROT = [[1]]; }'), 0]], functions: [[fn, 0]] }));
  assert.deepEqual(summary(r), counts({ lazyStatic: 1 }, 0, 1));
  assert.deepEqual(r.leftovers, { dispatchChain: 0, lazyStatic: 1, fieldDefault: 0 });
});

test('lazyStatic near misses are real: a function `x_$LI$` outside a namespace, or nested in a function of one', () => {
  const src = `function TOP_$LI$(): number { if (c == null) { c = 1; }  return c; }
namespace P {
    export function outer(): number { function IN_$LI$(): number { if (d == null) { d = 1; }  return d; } return IN_$LI$(); }
}
`;
  const r = uncoveredItems(src, 'P.ts', coverage({
    branches: [[rangeOf(src, '{ c = 1; }'), 0], [rangeOf(src, '{ d = 1; }'), 0]],
    functions: [[rangeOf(src, 'function IN_$LI$(): number { if (d == null) { d = 1; }  return d; }'), 0]],
  }));
  assert.deepEqual(summary(r), counts());
  assert.deepEqual(r.leftovers, { dispatchChain: 0, lazyStatic: 0, fieldDefault: 0 });
});

test('leftovers: every JSweet chain, lazy static and field-default guard still in the source, covered or not, but a guard that ran both ways', () => {
  const src = `class A extends B {
    x: number; y: number; z: number;
    static S: number; public static S_$LI$(): number { if (A.S == null) { A.S = 1; }  return A.S; }
    public constructor(a?: any) {
        super();
        if (this.x === undefined) { this.x = 0; }
        if (this.y === undefined) { this.y = 0; }
        if (this.z === undefined) { this.z = 0; }
        if (typeof a === 'number') {
            this.x = a;
        } else if (a === undefined) {
            this.x = 1;
        } else throw new Error('invalid overload');
    }
}
`;
  // x: its then-block never ran (0, set aside); y: c8 has no branch there (always taken, as v8 reports it); z: a branch at exactly
  // its then-block with a count of 2 (taken and skipped: the superclass case); everything else covered
  const r = uncoveredItems(src, 'A.ts', coverage({ branches: [[rangeOf(src, '{ this.x = 0; }'), 0], [rangeOf(src, '{ this.z = 0; }'), 2]] }));
  assert.deepEqual(summary(r), counts({ fieldDefault: 1 }));
  assert.deepEqual(r.leftovers, { dispatchChain: 1, lazyStatic: 1, fieldDefault: 2 });
  assert.deepEqual(r.leftoverItems, [
    { kind: 'lazyStatic', line: 3, column: 22 },
    { kind: 'fieldDefault', line: 6, column: 8 },
    { kind: 'fieldDefault', line: 7, column: 8 },
    { kind: 'dispatchChain', line: 9, column: 8 },
  ]);
  // a branch inside the then-block, not at it, proves nothing
  const inner = uncoveredItems(src, 'A.ts', coverage({ branches: [[rangeOf(src, 'this.z = 0;'), 2]] }));
  assert.equal(inner.leftovers.fieldDefault, 3);
  // a hand-written chain (form 2: a plain `else`) is not a leftover
  const form2 = src.replace("} else throw new Error('invalid overload');", '} else { this.x = 2; }');
  assert.equal(uncoveredItems(form2, 'A.ts', coverage({})).leftovers.dispatchChain, 0);
});

// A field-default guard that is the last statement of its block, after a statement that throws on some calls (Check.check):
// v8 compares the then-block's count with the code around it, and with nothing after the guard in its block, that is the count
// of the block itself, calls that threw before the guard included. Measured with c8 12.0.0 on tsc 5.9.3's ES5 output (2026-11-25):
// a constructor of a derived class ends in tsc's `return _this;`, mapped to its closing brace, so a continuation range follows
// the guard there and the then-block is reported apart only when its count differs from that continuation's.
const LAST_GUARD = `class A extends P {
    x: number;
    public constructor(n: number) {
        super();
        this.a = Check.check(n);
        if (this.x === undefined) { this.x = 0; }
    }
}
class B {
    x: number;
    public constructor(n: number) {
        this.a = Check.check(n);
        if (this.x === undefined) { this.x = 0; }
    }
}
class C extends P {
    x: number;
    public constructor(n?: any) {
        super();
        if (typeof n === 'number') {
            this.a = Check.check(n);
            if (this.x === undefined) { this.x = 0; }
        } else throw new Error('invalid overload');
    }
}
class D {
    x: number;
    public constructor(n: number) {
        this.a = Check.check(n);
        if (this.x === undefined) { this.x = 0; }
        this.a = 2;
    }
}
`;

test('leftovers: a field-default guard last in a derived constructor, after a statement that throws, run both ways, is not a leftover', () => {
  // A: 3 calls, one throws in Check.check, one finds x set by P, one takes the guard: c8 gives the then-block 1 and the
  // continuation at the constructor's closing brace (tsc's `return _this;`) 2
  const closing = { start: { line: 7, column: -1 }, end: { line: 7, column: 5 } };
  const r = uncoveredItems(LAST_GUARD, 'A.ts', coverage({ branches: [[rangeOf(LAST_GUARD, '{ this.x = 0; }'), 1], [closing, 2],
    [rangeOf(LAST_GUARD, '{ this.x = 0; }', 1), 0], [rangeOf(LAST_GUARD, '{ this.x = 0; }', 2), 0], [rangeOf(LAST_GUARD, '{ this.x = 0; }', 3), 0]] }));
  assert.deepEqual(r.leftoverItems.filter((i) => i.kind === 'fieldDefault').map((i) => i.line), [13, 22, 30]);
  // always taken there instead (one call throws, two take it): the then-block and the continuation both count 2, and v8 reports
  // them as one range, from the then-block to the closing brace: not at the then-block, a leftover
  const taken = uncoveredItems(LAST_GUARD, 'A.ts', coverage({ branches: [[{ start: rangeOf(LAST_GUARD, '{ this.x = 0; }').start, end: closing.end }, 2]] }));
  assert.deepEqual(taken.leftoverItems.filter((i) => i.kind === 'fieldDefault').map((i) => i.line), [6, 13, 22, 30]);
});

test('leftovers: a then-block alone with a count above 0 proves nothing for a guard last in its block (no continuation after it)', () => {
  // B, not derived (nothing follows the guard in tsc's output): one call throws, two take the guard; c8 reports the then-block
  // alone with 2 against the constructor's 3, as it would for a guard run both ways: a leftover
  const b = uncoveredItems(LAST_GUARD, 'A.ts', coverage({ branches: [[rangeOf(LAST_GUARD, '{ this.x = 0; }', 1), 2]] }));
  assert.ok(b.leftoverItems.some((i) => i.kind === 'fieldDefault' && i.line === 13), JSON.stringify(b.leftoverItems));
  // C, derived, but the guard is last in a dispatcher branch: v8 compares it with the branch, which counts the calls that threw
  const c = uncoveredItems(LAST_GUARD, 'A.ts', coverage({ branches: [[rangeOf(LAST_GUARD, '{ this.x = 0; }', 2), 2]] }));
  assert.ok(c.leftoverItems.some((i) => i.kind === 'fieldDefault' && i.line === 22), JSON.stringify(c.leftoverItems));
  // D, not derived, a statement after the guard: its continuation range separates the calls that threw, so a then-block alone
  // with a count above 0 ran both ways (always taken, v8 merges the then-block with the continuation, as for A)
  const d = uncoveredItems(LAST_GUARD, 'A.ts', coverage({ branches: [[rangeOf(LAST_GUARD, '{ this.x = 0; }', 3), 1]] }));
  assert.ok(!d.leftoverItems.some((i) => i.kind === 'fieldDefault' && i.line === 30), JSON.stringify(d.leftoverItems));
});

test('lazyStatic near miss: a function nested in a lazy static initializer (a comparator\'s arrow) is real, with its branches and lines', () => {
  const src = `class A {
    static C: any; public static C_$LI$(): any { if (A.C == null) { A.C = { compare: (a, b) => a - b, equals: (a, b) => { return a === b ? true : false; } }; }  return A.C; }
}
`;
  const equals = rangeOf(src, '(a, b) => { return a === b ? true : false; }');
  const r = classifyUncovered(src, 'A.ts', coverage({
    branches: [[equals, 0], [rangeOf(src, ' true'), 0], [rangeOf(src, '{ A.C = {'), 4]],
    functions: [[equals, 0], [rangeOf(src, '(a, b) => a - b'), 0]],
  }));
  assert.deepEqual(summary(r), counts());
  // the initializer's own `== null` guard stays set aside, though the arrows lie in it
  const guard = rangeOf(src, '{ A.C = { compare: (a, b) => a - b, equals: (a, b) => { return a === b ? true : false; } }; }');
  const g = classifyUncovered(src, 'A.ts', coverage({ branches: [[guard, 0]] }));
  assert.deepEqual(summary(g), counts({ lazyStatic: 1 }));
});

test('an uncovered statement, branch or function outside the four shapes is real; covered items are never counted', () => {
  const src = `class A {
    x: number;
    constructor() {
        if (this.x === undefined) { this.x = 0; }
        if (this.x > 1) { this.x = 2; }
    }
    f() { return 1; }
}
`;
  const r = classifyUncovered(src, 'A.ts', coverage({
    branches: [[rangeOf(src, '{ this.x = 2; }'), 0], [rangeOf(src, '{ this.x = 0; }'), 4]],
    functions: [[rangeOf(src, 'f() { return 1; }'), 0]],
    statements: [[lineRange(src, 5), 0], [lineRange(src, 7), 0], [lineRange(src, 4), 2]],
  }));
  assert.deepEqual(r, { ...counts(), items: [] });
});

test('a column of -1 is read as 0; a line is uncovered only when every statement starting on it is', () => {
  const src = `class A {
    x: number;
    constructor() {
        if (this.x === undefined) {
            this.x = 0;
        }
    }
}
`;
  const r = classifyUncovered(src, 'A.ts', coverage({
    branches: [[{ start: { line: 5, column: -1 }, end: { line: 5, column: 23 } }, 0]],
    statements: [[lineRange(src, 5), 0], [{ start: { line: 5, column: 12 }, end: { line: 5, column: 23 } }, 1]],
  }));
  // the branch starts at column -1 of line 5, read as 0: inside the multi-line then-block
  assert.deepEqual(summary(r), counts({ fieldDefault: 1 }));
  assert.deepEqual(r.items, [{ metric: 'branch', kind: 'fieldDefault', line: 5, column: 0 }]);
});

const EMITTED = `class B extends Error {
    constructor(m?: string) {
        if (m === undefined) {
            super();
        } else {
            super(m);
        }
    }
}
namespace B {
    export enum Type { ONE, TWO }
}
`;

test('superReturn: the `;` after a `super(...)` statement of a derived class constructor, where c8 maps `|| this`, is emitted', () => {
  const r = classifyUncovered(EMITTED, 'B.ts', coverage({ branches: [
    [rangeOf(EMITTED, ';', 0), 0],
    [rangeOf(EMITTED, ';', 1), 0],
  ] }));
  assert.deepEqual(summary(r), counts({}, 0, 0, { superReturn: 2 }));
  assert.deepEqual(r.items, [
    { metric: 'branch', kind: 'superReturn', line: 4, column: 19 },
    { metric: 'branch', kind: 'superReturn', line: 6, column: 20 },
  ]);
});

test('namespaceMerge: the closing brace of a top-level namespace, where c8 maps `(X = {})`, is emitted', () => {
  const src = `${EMITTED}namespace C {
    export const y = 1;
}
`;
  const r = classifyUncovered(src, 'B.ts', coverage({ branches: [[lineRange(src, 15), 0]] }));
  assert.deepEqual(summary(r), counts({}, 0, 0, { namespaceMerge: 1 }));
  assert.deepEqual(r.items.map((i) => `${i.line}:${i.column} ${i.kind}`), ['15:0 namespaceMerge']);
});

test('namespaceMerge: a namespace nested in a namespace has its `X = Outer.X || (Outer.X = {})` after its name, not at its closing brace (item 41)', () => {
  const src = `${EMITTED}namespace C {
    export namespace D {
        export namespace E2 {
            export const x = 1;
        }
    }
}
`;
  // c8's location of the nested branches: the name's end through the opening brace, two columns wide (HomeController3D.ts:1522:35-37)
  const afterName = (line, column) => ({ start: { line, column }, end: { line, column: column + 2 } });
  const r = classifyUncovered(src, 'B.ts', coverage({ branches: [
    [afterName(14, 22), 0],
    [afterName(15, 27), 0],
    [lineRange(src, 19), 0],
  ] }));
  assert.deepEqual(summary(r), counts({}, 0, 0, { namespaceMerge: 3 }));
  assert.deepEqual(r.items.map((i) => `${i.line}:${i.column} ${i.kind}`), ['14:22 namespaceMerge', '15:27 namespaceMerge', '19:0 namespaceMerge']);
});

test('namespaceMerge: a dotted namespace `a.b.c` has the dot after `b` (the middle name), ` {` after `c` and the closing brace as emitted (libraries wave, plan 1, Task 2)', () => {
  const src = `${EMITTED}namespace P.Q.R {
    export const x = 1;
}
`;
  const at = (line, column, width) => ({ start: { line, column }, end: { line, column: column + width } });
  // `namespace P.Q.R {` on line 13: P at column 10, a dot at 11 (nothing maps there: `P` is the closing brace), Q at 12, a dot at 13, R at 14, ` {` at 15
  const r = classifyUncovered(src, 'B.ts', coverage({ branches: [[at(13, 13, 1), 0], [at(13, 15, 2), 0], [lineRange(src, 15), 0]] }));
  assert.deepEqual(summary(r), counts({}, 0, 0, { namespaceMerge: 3 }));
  assert.deepEqual(r.items.map((i) => `${i.line}:${i.column} ${i.kind}`),
    ['13:13 namespaceMerge', '13:15 namespaceMerge', '15:0 namespaceMerge']);
});

test('namespaceMerge: a dotted namespace nested in a namespace has every name\'s merge after the name, and the closing brace of the dotted one is not emitted (libraries wave, plan 1, Task 2)', () => {
  const src = `${EMITTED}namespace A {
    export namespace B.C {
        export const x = 1;
    }
}
`;
  const at = (line, column, width) => ({ start: { line, column }, end: { line, column: column + width } });
  // `    export namespace B.C {` on line 14: B at column 21, a dot at 22, C at 23, ` {` at 24; the block's closing brace (16:4) maps nothing
  const r = classifyUncovered(src, 'B.ts', coverage({ branches: [[at(14, 22, 1), 0], [at(14, 24, 2), 0], [at(16, 4, 1), 0], [lineRange(src, 17), 0]] }));
  assert.deepEqual(summary(r), counts({}, 0, 0, { namespaceMerge: 3 }));
  assert.deepEqual(r.items.map((i) => `${i.line}:${i.column} ${i.kind}`), ['14:22 namespaceMerge', '14:24 namespaceMerge', '17:0 namespaceMerge']);
});

test('namespaceMerge: a real branch inside the block of a dotted namespace stays real', () => {
  const src = `${EMITTED}namespace P.Q.R {
    export function f(x: number): number {
        if (x > 0) {
            return 1;
        }
        return 2;
    }
}
`;
  const r = classifyUncovered(src, 'B.ts', coverage({ branches: [[{ start: { line: 15, column: 21 }, end: { line: 17, column: 9 } }, 0]] }));
  assert.deepEqual(r, { ...counts(), items: [] });
});

test('namespaceMerge: the closing brace of a nested namespace is not emitted (nothing maps there) and stays real', () => {
  const src = `${EMITTED}namespace C {
    export namespace D {
        export const x = 1;
    }
}
`;
  const r = classifyUncovered(src, 'B.ts', coverage({ branches: [[{ start: { line: 16, column: 4 }, end: { line: 16, column: 5 } }, 0]] }));
  assert.deepEqual(r, { ...counts(), items: [] });
});

test('emitted near misses are real: a super property call, a super call of a class without extends or not as a statement, a range wider than the `;`, braces of a class, a function, a declared namespace or a namespace\'s opening brace', () => {
  const src = `class E extends Error {
    constructor() {
        super();
        super.toString();
        const f = () => super.toString();
        (super());
    }
    m() {
        return super.toString();
    }
}
class F {
    constructor() {
        super();
    }
}
function g() {
    return 1;
}
declare namespace H {
    const y: number;
}
namespace I {
    export const z = 1;
}
`;
  const r = classifyUncovered(src, 'E.ts', coverage({ branches: [
    [rangeOf(src, ';', 1), 0], // super.toString();
    [rangeOf(src, ';', 2), 0], // the arrow's statement
    [rangeOf(src, ';', 3), 0], // (super()); a parenthesized call
    [rangeOf(src, ';', 4), 0], // return super.toString();
    [rangeOf(src, 'super();', 1), 0], // class F has no extends clause
    [rangeOf(src, 'super();', 0), 0], // the whole statement, not only after the call
    [lineRange(src, 11), 0], // class E's }
    [lineRange(src, 19), 0], // function g's }
    [lineRange(src, 22), 0], // declare namespace H's }
    [rangeOf(src, '{\n    export const z'), 0], // namespace I's {
  ] }));
  assert.deepEqual(r, { ...counts(), items: [] });
});

test('emitted: a covered branch at those places is never counted', () => {
  const r = classifyUncovered(EMITTED, 'B.ts', coverage({ branches: [
    [rangeOf(EMITTED, ';', 0), 3],
    [lineRange(EMITTED, 12), 1],
  ] }));
  assert.deepEqual(r, { ...counts(), items: [] });
});

test('the real tree (Baseboard.ts at 197aa6d): guards, dispatch operands and the throw are set aside, the cache and hashCode stay real', () => {
  const dir = new URL('./fixtures/set-aside/', import.meta.url);
  const src = readFileSync(new URL('Baseboard-197aa6d.ts', dir), 'utf8');
  const cov = JSON.parse(readFileSync(new URL('Baseboard-197aa6d.coverage.json', dir), 'utf8'));
  const shapes = JSON.parse(readFileSync(new URL('Baseboard-197aa6d.shapes.json', dir), 'utf8'));
  // branch 1: the private Baseboard(float, float, Integer, HomeTexture, boolean); branch 2: the public 4-parameter one
  assert.deepEqual(shapes['Baseboard#constructor'].branches, {
    1: [['float', 'float', 'java.lang.Integer', 'com.eteks.sweethome3d.model.HomeTexture', 'boolean']],
    2: [['float', 'float', 'java.lang.Integer', 'com.eteks.sweethome3d.model.HomeTexture']],
  });
  const r = classifyUncovered(src, 'Baseboard.ts', cov, shapesOf(shapes));
  assert.deepEqual(summary(r), counts({ fieldDefault: 4, dispatch: 4, overloadThrow: 1 }));
  // set aside: `|| thickness === null` and `|| height === null` (Java float); real: `&& texture instanceof HomeTexture` at
  // 41:192 and 54:199 (Java passes a non-null HomeTexture)
  assert.deepEqual(r.items.map((i) => `${i.line}:${i.column} ${i.kind} ${i.metric}`), [
    '41:44 dispatch branch',
    '41:100 dispatch branch',
    '54:51 dispatch branch',
    '54:107 dispatch branch',
    '73:46 fieldDefault branch',
    '74:43 fieldDefault branch',
    '75:42 fieldDefault branch',
    '76:44 fieldDefault branch',
    '77:9 overloadThrow branch',
  ]);
  // what stays real: the texture operands (41, 54), `if (cached)` (51), the cache lookup (92, 94), the operands of equals'
  // return (142), hashCode (151)
  assert.equal(Object.values(cov.b).flat().filter((n) => n === 0).length, 17); // 9 set aside, 8 real
  assert.equal(r.items.some((i) => [51, 92, 94, 142, 151].includes(i.line) || i.column === 192 || i.column === 199), false);
  assert.equal(Object.values(cov.f).filter((n) => n === 0).length, 1); // hashCode, not set aside (functions: 0)
});

test('uncoveredItems: the uncovered items neither set aside nor emitted are real, by metric, sorted; classifyUncovered leaves them out', () => {
  const src = `class A extends Error {
    x: number;
    constructor() {
        super();
        if (this.x === undefined) {
            this.x = 0;
        }
        if (this.x > 1) { this.x = 2; } this.x = 3;
        this.x = 4;
    }
    f() { return 1; }
    g() { return 2; }
}
`;
  const cov = coverage({
    branches: [[rangeOf(src, ';', 1), 0], [rangeOf(src, '{ this.x = 2; }'), 0], [rangeOf(src, '{\n            this.x = 0;\n        }'), 0],
      [rangeOf(src, 'if (this.x > 1)'), 3]],
    statements: [[lineRange(src, 6), 0], [rangeOf(src, 'this.x = 2;'), 0], [rangeOf(src, 'this.x = 3;'), 1], [lineRange(src, 9), 0],
      [rangeOf(src, 'return 1;'), 0], [rangeOf(src, 'return 2;'), 2]],
    functions: [[rangeOf(src, 'f() { return 1; }'), 0], [rangeOf(src, 'g() { return 2; }'), 4]],
  });
  const r = uncoveredItems(src, 'A.ts', cov);
  assert.deepEqual(r.real, [
    { metric: 'branch', line: 8, column: 24 }, // { this.x = 2; }
    { metric: 'line', line: 9, column: 0 }, // this.x = 4; (line 8 has a covered statement, line 6 is a guard's: not real)
    { metric: 'function', line: 11, column: 4 }, // f
    { metric: 'line', line: 11, column: 10 }, // return 1;
  ]);
  assert.deepEqual(r.items.map((i) => `${i.line}:${i.column} ${i.kind} ${i.metric}`),
    ['4:15 superReturn branch', '5:34 fieldDefault branch', '6:0 fieldDefault line']);
  const { real, leftovers, leftoverItems, ...rest } = r;
  assert.deepEqual(classifyUncovered(src, 'A.ts', cov), rest);
});

test('uncoveredItems on the real tree (Baseboard.ts at 197aa6d): the 8 real branches, the 14 real lines and hashCode', () => {
  const dir = new URL('./fixtures/set-aside/', import.meta.url);
  const src = readFileSync(new URL('Baseboard-197aa6d.ts', dir), 'utf8');
  const cov = JSON.parse(readFileSync(new URL('Baseboard-197aa6d.coverage.json', dir), 'utf8'));
  const shapes = JSON.parse(readFileSync(new URL('Baseboard-197aa6d.shapes.json', dir), 'utf8'));
  const r = uncoveredItems(src, 'Baseboard.ts', cov, shapesOf(shapes));
  assert.deepEqual(r.real.filter((i) => i.metric === 'branch').map((i) => `${i.line}:${i.column}`),
    ['41:192', '51:23', '54:199', '92:40', '94:57', '142:57', '142:93', '142:192']);
  assert.deepEqual(r.real.filter((i) => i.metric === 'line').map((i) => i.line), [52, 53, 93, 95, 96, 152, 153, 154, 155, 156, 157, 158, 159, 160]);
  assert.deepEqual(r.real.filter((i) => i.metric === 'function').map((i) => `${i.line}:${i.column}`), ['151:4']);
  // the branches add up to c8's count: 17 uncovered = 9 set aside + 8 real
  assert.equal(r.items.length + r.real.filter((i) => i.metric === 'branch').length, 17);
});

test('refactor-status --file prints the set-aside and emitted items, then the real ones, then the leftovers in the source, then the counts', () => {
  const src = 'class A extends Error {\n    constructor() {\n        super();\n    }\n    f() { return 1; }\n}\n';
  const cov = coverage({
    branches: [[rangeOf(src, ';', 0), 0]],
    statements: [[rangeOf(src, 'return 1;'), 0]],
    functions: [[rangeOf(src, 'f() { return 1; }'), 0]],
  });
  assert.deepEqual(fileReport(src, 'sh3djs/src/core/model/A.ts', cov), [
    '3:15 superReturn branch',
    '5:4 real function',
    '5:10 real line',
    'sh3djs/src/core/model/A.ts: 0 set aside (branches: fieldDefault 0, dispatch 0, lazyStatic 0, overloadThrow 0; lines 0; '
      + 'functions 0); 1 emitted (superReturn 1, namespaceMerge 0); 2 real (branches 0, lines 1, functions 1); '
      + '0 leftovers in the source (dispatchChain 0, lazyStatic 0, fieldDefault 0)',
  ]);
  // a leftover still in the source is listed, covered or not (here a lazy static covered on both sides)
  const lazy = 'interface P {}\nnamespace P {\n    export let R: number; export function R_$LI$(): number { if (P.R == null) { P.R = 1; }  return P.R; };\n}\n';
  assert.deepEqual(fileReport(lazy, 'sh3djs/src/core/model/P.ts', coverage({})).slice(-2), [
    '3:26 leftover lazyStatic',
    'sh3djs/src/core/model/P.ts: 0 set aside (branches: fieldDefault 0, dispatch 0, lazyStatic 0, overloadThrow 0; lines 0; '
      + 'functions 0); 0 emitted (superReturn 0, namespaceMerge 0); 0 real (branches 0, lines 0, functions 0); '
      + '1 leftovers in the source (dispatchChain 0, lazyStatic 1, fieldDefault 0)',
  ]);
});
