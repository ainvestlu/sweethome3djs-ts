// Unit tests of bin/lib/strict-check.mjs: the strict list of finished core files (docs/TYPING.md, "The strict list").
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { strictProblems, anyProblems, pageBanProblems, pageHtmlProblems, pageListProblems, projectProblems, idiomProblems, styleProblems, listProblems, historyProblems, LIST_PATH } from '../../bin/lib/strict-check.mjs';

const GOOD = 'sh3djs/src/core/model/Good.ts';
const BAD = 'sh3djs/src/core/model/Bad.ts';

function tree(files) {
  const root = mkdtempSync(join(tmpdir(), 'strict-check-'));
  const put = (rel, text) => { mkdirSync(dirname(join(root, rel)), { recursive: true }); writeFileSync(join(root, rel), text); };
  put('sh3djs/tsconfig.logic.json', JSON.stringify({ compilerOptions: { target: 'ES5', outFile: '.tsc-out/x.js', types: [] }, files: Object.keys(files).map((f) => f.slice('sh3djs/'.length)) }));
  for (const [rel, text] of Object.entries(files)) put(rel, text);
  return { root, put };
}

test('a listed file with an implicit any is one problem naming it; an unlisted file with errors is none', () => {
  const { root } = tree({ [GOOD]: 'var a: number = 1;\n', [BAD]: 'function f(x) { return x; }\n' });
  try {
    assert.deepEqual(strictProblems(root, [GOOD]), []);
    assert.deepEqual(strictProblems(root, []), []);
    const problems = strictProblems(root, [BAD]);
    assert.equal(problems.length, 1);
    assert.match(problems[0], /^sh3djs\/src\/core\/model\/Bad\.ts:1:12 TS7006 /);
  } finally { rmSync(root, { recursive: true }); }
});

test('listProblems: sorted, unique, every entry an existing core file', () => {
  const core = [GOOD, BAD];
  assert.deepEqual(listProblems([], core), []);
  assert.deepEqual(listProblems([BAD, GOOD], core), []);
  assert.match(listProblems([GOOD, BAD], core).join('\n'), /must be sorted/);
  assert.match(listProblems([BAD, BAD], core).join('\n'), /duplicate/);
  assert.match(listProblems(['sh3djs/src/core/model/Nope.ts'], core).join('\n'), /Nope\.ts is not a file of a project/);
  assert.match(listProblems('x', core).join('\n'), /must be an array/);
  assert.match(listProblems([3], core).join('\n'), /strings/);
});

test('historyProblems: a path of an earlier committed list missing now is a problem, unless the file left the core', () => {
  const dir = mkdtempSync(join(tmpdir(), 'strict-history-'));
  const git = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...args], { cwd: dir, encoding: 'utf8' }).trim();
  try {
    git('init', '-q');
    mkdirSync(join(dir, 'sh3djs'), { recursive: true });
    const commit = (list) => { writeFileSync(join(dir, LIST_PATH), JSON.stringify(list)); git('add', '.'); git('commit', '-q', '-m', 'list'); };
    commit([BAD]);
    commit([BAD, GOOD]);
    commit([GOOD]);
    const core = [BAD, GOOD];
    assert.deepEqual(historyProblems(dir, [GOOD], core), [`${LIST_PATH}: ${BAD} was on the list and is missing now (a file never leaves it)`]);
    assert.deepEqual(historyProblems(dir, [BAD, GOOD], core), []);
    assert.deepEqual(historyProblems(dir, [GOOD], [GOOD]), []); // Bad.ts no longer exists in the core
    const bare = mkdtempSync(join(tmpdir(), 'strict-nogit-'));
    try { assert.throws(() => historyProblems(bare, [GOOD], core), /history/); } finally { rmSync(bare, { recursive: true }); }
  } finally { rmSync(dir, { recursive: true }); }
});

test('historyProblems refuses a shallow clone, whose cut history would hide a file that left the list', () => {
  const dir = mkdtempSync(join(tmpdir(), 'strict-history-'));
  const shallow = mkdtempSync(join(tmpdir(), 'strict-shallow-'));
  const git = (cwd, ...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...args], { cwd, encoding: 'utf8', stdio: 'pipe' }).trim();
  try {
    git(dir, 'init', '-q');
    mkdirSync(join(dir, 'sh3djs'), { recursive: true });
    const commit = (list) => { writeFileSync(join(dir, LIST_PATH), JSON.stringify(list)); git(dir, 'add', '.'); git(dir, 'commit', '-q', '-m', 'list'); };
    commit([BAD, GOOD]);
    commit([GOOD]);
    git(shallow, 'clone', '-q', '--depth', '1', `file://${dir}`, '.');
    assert.deepEqual(historyProblems(dir, [GOOD], [BAD, GOOD]).length, 1); // the full history sees Bad.ts leave
    assert.throws(() => historyProblems(shallow, [GOOD], [BAD, GOOD]), /shallow clone/);
  } finally {
    rmSync(dir, { recursive: true });
    rmSync(shallow, { recursive: true });
  }
});

test('--check with sh3djs/strict-files.json malformed says so by name and exits 1, not a bare SyntaxError (item 32)', () => {
  const { root } = tree({ [GOOD]: 'var a: number = 1;\n' });
  try {
    writeFileSync(join(root, LIST_PATH), '["a",\n');
    const script = fileURLToPath(new URL('../../bin/lib/strict-check.mjs', import.meta.url));
    const r = spawnSync(process.execPath, [script, '--check', root], { encoding: 'utf8' });
    assert.equal(r.status, 1);
    assert.match(r.stderr, /^sh3djs\/strict-files\.json under .* is not valid JSON: /);
    assert.doesNotMatch(r.stderr, /\n\s+at /);
  } finally { rmSync(root, { recursive: true }); }
});

test('--check with sh3djs/strict-files.json missing says so by name and exits 1, not a bare ENOENT', () => {
  const { root } = tree({ [GOOD]: 'var a: number = 1;\n' });
  try {
    const script = fileURLToPath(new URL('../../bin/lib/strict-check.mjs', import.meta.url));
    const r = spawnSync(process.execPath, [script, '--check', root], { encoding: 'utf8' });
    assert.equal(r.status, 1);
    assert.match(r.stderr, /^sh3djs\/strict-files\.json is missing under /);
    assert.doesNotMatch(r.stderr, /ENOENT|\n\s+at /);
  } finally { rmSync(root, { recursive: true }); }
});

test('anyProblems names a listed file with an explicit any, counted as the ratchet counts it (V3-T7-F1)', () => {
  const { root } = tree({ [GOOD]: 'var a: number = 1;\n', [BAD]: 'var a: any = 1;\nvar b = <any>a;\nvar c: Array<any> = [];\n// any in a comment\n' });
  try {
    assert.deepEqual(anyProblems(root, [GOOD]), []);
    assert.deepEqual(anyProblems(root, []), []);
    assert.deepEqual(anyProblems(root, [GOOD, BAD]), [`${BAD}: 3 any (a file of the strict list has none)`]);
  } finally { rmSync(root, { recursive: true }); }
});

test('--check fails on a listed file with an any that compiles under --strict', () => {
  const { root, put } = tree({ [BAD]: 'var a: any = 1;\n' });
  try {
    put(LIST_PATH, JSON.stringify([BAD]));
    const r = spawnSync('node', [join(dirname(fileURLToPath(import.meta.url)), '../../bin/lib/strict-check.mjs'), '--check', root], { encoding: 'utf8' });
    assert.equal(r.status, 1);
    assert.match(r.stderr, /Bad\.ts: 1 any/);
  } finally { rmSync(root, { recursive: true }); }
});

test('idiomProblems names each JSweet idiom of a listed file by line (V3-T7-F3, V3-FR-1: spaces optional, dotted markers, mangled fields, no plain one-word comment); plain code and an indexed loop are none', () => {
  const text = [
    'var ok = 1;',                                             // 1
    'for (let index = 0; index < a.length; index++) {}',       // 2: an indexed loop of our own is fine
    'var b = a.indexOf(x) >= 0 /* contains */;',               // 3
    'a.splice(0, 1 /* removeAll */);',                         // 4
    'var c = /* floatValue */d;',                              // 5
    'var e = f./* toArray */slice();',                         // 6
    'for (let index12 = 0; index12 < a.length; index12++) {}', // 7
    'var g = $java_lang_Object;',                              // 8
    '// a comment of several words /* not a marker */ is not a marker',  // 9
    'var h = 1; /* two words */',                              // 10
    'var i = a./*private*/b; var j = /* Enum.name */k;',       // 11: spaces optional; a dotted marker
    'var l = this.__com_eteks_sweethome3d_X_home;',            // 12: a mangled field
    'var m = 1; /* empty */ var n = /*empty*/ 2;',             // 13: a one-word comment of ours is no marker
    'var o = p /* erased method exists(java.lang.String) */;', // 14
    'for (let i = 0; i < a.length; i++) {{',                   // 15: doubled loop braces
    '};}',                                                     // 16
    '{ let array = xs; for (const x of array) { y(x); } }',    // 17: the for-each wrapper
    '((l1, l2) => l1.push.apply(l1, l2))(a, b);',              // 18: the addAll lambda
    'var q = new Number(r).valueOf();',                        // 19: a boxed number
    'if (item != null && item instanceof Wall) {}',            // 20: a dead null guard
    'if (a.b[i] != null && a.b[i] instanceof Wall) {}',        // 21: the same on an element
    'if (a.get() != null && a.get() instanceof Wall) {}',      // 22: the same on a call
    // legitimate code: another operand, a real array variable, a block of its own, a spread-free push
    'if (item != null && other instanceof Wall) {} var array = 1; xs.push(item); for (const x of xs) { { y(x); } }',  // 23
    'var s = [x].slice(0); f([this.a.get()].slice(0));',                // 24: an asList copy, twice
    'var t = (xs.slice(0)); var u = (this.a.get().slice(0));',          // 25: the parenthesised copy, twice
    // legitimate copies: of a name, a call or an element; an array literal of its own
    'var v = xs.slice(0); var w = a[i].slice(0); var z = f(x)[0].slice(0); var y = [x, 1]; var k = g(xs.slice(0));',  // 26
  ].join('\n') + '\n';
  const { root } = tree({ [GOOD]: 'var a: number = 1;\n', [BAD]: text });
  try {
    assert.deepEqual(idiomProblems(root, [GOOD]), []);
    assert.deepEqual(idiomProblems(root, []), []);
    assert.deepEqual(idiomProblems(root, [BAD]), [
      `${BAD}:3: JSweet method marker /* contains */`,
      `${BAD}:4: JSweet method marker /* removeAll */`,
      `${BAD}:5: JSweet method marker /* floatValue */`,
      `${BAD}:6: JSweet method marker /* toArray */`,
      `${BAD}:7: JSweet numbered loop index for (let index12`,
      `${BAD}:8: JSweet $java_ name`,
      `${BAD}:11: JSweet method marker /*private*/`,
      `${BAD}:11: JSweet method marker /* Enum.name */`,
      `${BAD}:12: JSweet mangled field __com_eteks_sweethome3d_X_home`,
      `${BAD}:14: JSweet method marker /* erased method exists(java.lang.String) */`,
      `${BAD}:15: JSweet doubled loop braces`,
      `${BAD}:16: JSweet doubled loop braces`,
      `${BAD}:17: JSweet for-each wrapper`,
      `${BAD}:18: JSweet addAll lambda`,
      `${BAD}:19: JSweet boxed number`,
      `${BAD}:20: JSweet dead null guard before instanceof`,
      `${BAD}:21: JSweet dead null guard before instanceof`,
      `${BAD}:22: JSweet dead null guard before instanceof`,
      `${BAD}:24: JSweet asList copy`,
      `${BAD}:24: JSweet asList copy`,
      `${BAD}:25: JSweet parenthesised copy`,
      `${BAD}:25: JSweet parenthesised copy`,
    ]);
  } finally { rmSync(root, { recursive: true }); }
});

test('idiomProblems refuses typed @param and @return tags and @private tags (AP-T4, item 70); untyped tags, {@link} prose and @param names are none', () => {
  const text = [
    '/**',                                    // 1
    ' * Returns the home.',                   // 2
    ' * @param {string} name the name',       // 3: typed
    ' * @param {Map<string, number>} map',    // 4: typed, a type with its own braces and brackets
    ' * @param {{a: number}} box',            // 5: typed, nested braces
    ' * @return {Home} the home',              // 6: typed
    ' * @returns {number}',                    // 7: the plural, typed
    ' * @private',                             // 8
    ' */',                                     // 9
    '/** @private */',                         // 10: on one line
    '/**',                                     // 11
    ' * Untyped tags are the style.',           // 12
    ' * @param name the name',                 // 13
    ' * @param other',                          // 14
    ' * @return the home',                      // 15
    ' * @return {@link Home} or null',           // 16: {@link} is prose, not a type
    ' * @param {@link X} y',                      // 17: the same in a param tag
    ' * Say {@param x} or @private here: prose in a sentence is not a tag',  // 18
    ' * @author Emmanuel Puybaret',                 // 19: other tags are left alone
    ' * @since 4.0',                                // 20
    ' */',                                         // 21
    '/** @param {string} one-liner doc block */',  // 22: a tag right after the opening of a one-line block is a tag too
    'var x = 1; // @param {string} n, @private',   // 23: a line comment, not a doc tag
  ].join('\n') + '\n';
  const { root } = tree({ [GOOD]: '/**\n * @param name the name\n * @return the home\n */\nvar a: number = 1;\n', [BAD]: text });
  try {
    assert.deepEqual(idiomProblems(root, [GOOD]), []);
    assert.deepEqual(idiomProblems(root, [BAD]), [
      `${BAD}:3: typed @param tag`,
      `${BAD}:4: typed @param tag`,
      `${BAD}:5: typed @param tag`,
      `${BAD}:6: typed @return tag`,
      `${BAD}:7: typed @return tag`,
      `${BAD}:8: JSweet @private tag`,
      `${BAD}:10: JSweet @private tag`,
      `${BAD}:22: typed @param tag`,
    ]);
  } finally { rmSync(root, { recursive: true }); }
});

test('--check fails on a listed file with a typed @param tag or an @private tag that compiles under --strict', () => {
  for (const [text, message] of [['/**\n * @param {number} n\n */\nvar a = 1;\n', /Bad\.ts:2: typed @param tag/], ['/**\n * @return {number}\n */\nvar a = 1;\n', /Bad\.ts:2: typed @return tag/], ['/**\n * @private\n */\nvar a = 1;\n', /Bad\.ts:2: JSweet @private tag/]]) {
    const { root, put } = tree({ [BAD]: text });
    try {
      put(LIST_PATH, JSON.stringify([BAD]));
      const r = spawnSync('node', [join(dirname(fileURLToPath(import.meta.url)), '../../bin/lib/strict-check.mjs'), '--check', root], { encoding: 'utf8' });
      assert.equal(r.status, 1);
      assert.match(r.stderr, message);
    } finally { rmSync(root, { recursive: true }); }
  }
});

test('--check fails on a listed file with a JSweet idiom that compiles under --strict', () => {
  const { root, put } = tree({ [BAD]: 'var a = 1; /* contains */\n' });
  try {
    put(LIST_PATH, JSON.stringify([BAD]));
    const r = spawnSync('node', [join(dirname(fileURLToPath(import.meta.url)), '../../bin/lib/strict-check.mjs'), '--check', root], { encoding: 'utf8' });
    assert.equal(r.status, 1);
    assert.match(r.stderr, /Bad\.ts:1: JSweet method marker/);
  } finally { rmSync(root, { recursive: true }); }
});

test('idiomProblems refuses a java.*, javax.* or sun.* reference in the code of a listed file (P2-T5); a comment, a __class string and a member named java are none', () => {
  const text = [
    'var a = new java.awt.geom.Area();',                                  // 1: code
    '// java.awt.geom.Area in a comment',                                 // 2
    'class K { public static readonly __class: string = "java.awt.geom.Area"; }',  // 3: a Java identity
    'var b: javax.swing.undo.UndoManager;',                               // 4: a type
    'var c = { java: 1 }.java;',                                          // 5: a member
    'var d = typeof java;',                                               // 6: the global
    'var e = new java.awt.geom.Path2D();',                                // 7: renamed by P2-A
    'namespace java.awt.geom { }',                                        // 8: a wrapper
  ].join('\n') + '\n';
  const { root } = tree({ [GOOD]: 'var a = 1;\n', [BAD]: text });
  try {
    assert.deepEqual(idiomProblems(root, [GOOD]), []);
    assert.deepEqual(idiomProblems(root, [BAD]), [
      `${BAD}:1: java.* reference java.awt.geom.Area (the library classes are plain globals: write Area)`,
      `${BAD}:4: java.* reference javax.swing.undo.UndoManager (the library classes are plain globals: write UndoManager)`,
      `${BAD}:6: java.* reference java (the library classes are plain globals: write the class name)`,
      `${BAD}:7: java.* reference java.awt.geom.Path2D (the library classes are plain globals: write GeomPath2D)`,
      `${BAD}:8: java.* reference java.awt.geom (the library classes are plain globals: remove the namespace wrapper)`,
    ]);
  } finally { rmSync(root, { recursive: true }); }
});

test('idiomProblems refuses an old Java-style bridge name in the code of a listed file (P3-T6); a comment, a __classes string, GeomPath2D.Float and a local of the same name are none', () => {
  const text = [
    'var a = Float.toString(1);',                                          // 1: code
    '// Float.toString(1) in a comment',                                   // 2
    'var b = { __classes: ["java.lang.Float"] };',                         // 3: a Java identity
    'var c = new GeomPath2D.Float();',                                     // 4: a member of another class
    'function f(Float: number): number { return Float; }',                 // 5: a local of the same name
    'throw new IllegalArgumentException("x");',                            // 6: an exception
    'var d = System.arraycopy;',                                           // 7: a moved member
  ].join('\n') + '\n';
  const { root } = tree({ [GOOD]: 'var a = 1;\n', [BAD]: text });
  try {
    assert.deepEqual(idiomProblems(root, [GOOD]), []);
    assert.deepEqual(idiomProblems(root, [BAD]), [
      `${BAD}:1: old bridge name Float (write Floats)`,
      `${BAD}:6: old bridge name IllegalArgumentException (write IllegalArgumentError)`,
      `${BAD}:7: old bridge name System.arraycopy (write Arrays.arraycopy)`,
    ]);
  } finally { rmSync(root, { recursive: true }); }
});

test('--check fails on a listed file that names java.awt.geom.Area in code', () => {
  const { root, put } = tree({ [BAD]: 'declare var java: any;\nvar a = 1;\nvar b = java.awt.geom.Area;\n' });
  try {
    put(LIST_PATH, JSON.stringify([BAD]));
    const r = spawnSync('node', [join(dirname(fileURLToPath(import.meta.url)), '../../bin/lib/strict-check.mjs'), '--check', root], { encoding: 'utf8' });
    assert.equal(r.status, 1);
    assert.match(r.stderr, /Bad\.ts:3: java\.\* reference java\.awt\.geom\.Area/);
  } finally { rmSync(root, { recursive: true }); }
});

test('idiomProblems refuses the class registrations that are not `public static readonly` and written in the class body (AP-T5, batch 2); the good forms are none', () => {
  const good = [
    'class A {',
    '    public static readonly __class: string = "x.A";',
    '    public static readonly __interfaces: string[] = ["x.I", "x.J"];',
    '}',
    'class B { public static readonly __class: string = "x.B"; }',     // no interface, no list
    'var c = a.constructor["__interfaces"];',                          // a read is code, not a registration
  ].join('\n') + '\n';
  const bad = [
    'class A {',                                                       // 1
    '    public static __class: string = "x.A";',                      // 2: writable
    '    public static __interfaces: string[];',                       // 3: writable, set below the class
    '    public static readonly __interfaces: string[] = [];',         // 4: empty
    '}',                                                                // 5
    'A["__interfaces"] = ["x.I"];',                                    // 6: bracket assignment
  ].join('\n') + '\n';
  const { root } = tree({ [GOOD]: good, [BAD]: bad });
  try {
    assert.deepEqual(idiomProblems(root, [GOOD]), []);
    assert.deepEqual(idiomProblems(root, [BAD]), [
      `${BAD}:2: static field without readonly`,
      `${BAD}:3: static field without readonly`,
      `${BAD}:4: empty __interfaces`,
      `${BAD}:6: bracket __interfaces assignment`,
    ]);
  } finally { rmSync(root, { recursive: true }); }
});

const STYLE_BAD = [
  'class A {',                                                       // 1
  '    m() { }',                                                     // 2: no return type
  '    n(): void { }',                                               // 3: good
  '    p(a: Array<number>): number[] { return a; }',                 // 4: Array<T>
  '    q(): void {',                                                 // 5
  '        const a: number = this.r();',                             // 6: the initializer is a number already
  '        const b: number | null = this.r();',                      // 7: widens: kept
  '        const c: string = "x";',                                  // 8: a const keeps the literal "x", the annotation widens: kept
  '        let d: number = 3;',                                      // 9: a let widens the literal to number: redundant
  '        const e: Map<string, number> = new Map();',               // 10: new Map() is Map<any, any> alone: kept
  '        const f: number[] = [];',                                 // 11: never[] alone: kept
  '        const g: (x: number) => number = (x) => x;',              // 12: x would be an implicit any alone: kept
  '        const h: A = new A();',                                   // 13: redundant
  '        for (let i: number = 0; i < 2; i++) { }',                 // 14: redundant
  '    }',                                                           // 15
  '    r(): number { return 1; }',                                   // 16
  '}',
].join('\n') + '\n';
const STYLE_GOOD = STYLE_BAD.split('\n').filter((l, i) => ![1, 3, 5, 8, 12, 13].includes(i)).join('\n');

test('styleProblems refuses a method without a return type, Array<T> and a local annotation the initializer already has (AP-T5, batch 2); the good forms are none, and PlanController.ts is judged like every file (AP-T5, batch 3)', () => {
  const PLAN = 'sh3djs/src/core/viewcontroller/PlanController.ts';
  const { root } = tree({ [GOOD]: STYLE_GOOD, [BAD]: STYLE_BAD, [PLAN]: STYLE_BAD });
  try {
    assert.deepEqual(styleProblems(root, [BAD]), [
      `${BAD}:2: method without a return type`,
      `${BAD}:4: Array<T> type`,
      `${BAD}:6: local annotation the initializer already has`,
      `${BAD}:9: local annotation the initializer already has`,
      `${BAD}:13: local annotation the initializer already has`,
      `${BAD}:14: local annotation the initializer already has`,
    ]);
    assert.deepEqual(styleProblems(root, [GOOD]), []);
    assert.deepEqual(styleProblems(root, [PLAN]), styleProblems(root, [BAD]).map((p) => p.replace(BAD, PLAN)));
    assert.deepEqual(styleProblems(root, []), []);
  } finally { rmSync(root, { recursive: true }); }
});

test('styleProblems refuses the expression forms the core does not use (AP-T5, batch 2): a negated equality, a strict null test, a loose length test, a function called at once, a one-return block, a single-quoted string, a truthiness test of a nullable, a parameter property; the good forms are none', () => {
  const bad = [
    'class A {',                                                              // 1
    '    constructor(private readonly p: number) { }',                         // 2: parameter property
    '    m(a: string | null, b: string[], c: A | undefined): void {',          // 3
    '        if (!(a === "x")) { }',                                           // 4: negated equality
    '        if (a === null) { }',                                             // 5: strict null
    '        if (a !== null) { }',                                             // 6: strict null
    '        if (b.length == 0) { }',                                          // 7: loose length
    '        const f = (() => 1)();',                                          // 8: function called at once
    '        const g = () => { return 1; };',                                  // 9: one-return block
    "        const h = 'text';",                                               // 10: single quotes
    '        if (a) { }',                                                      // 11: truthiness of a nullable string
    '        const i = c ? 1 : 2;',                                            // 12: truthiness of a nullable object
    '        if (!a || c) { }',                                                // 13: both operands (one line, one report)
    '    }',                                                                   // 14
    '}',
  ].join('\n') + '\n';
  const good = [
    'class A {',
    '    private readonly p: number = 1;',
    '    m(a: string | null, b: string[], c: A | undefined, n: number, t: boolean): void {',
    '        if (a !== "x") { }',
    '        if (a == null) { }',
    '        if (a != null && c !== undefined) { }',
    '        if (b.length === 0 || b.length !== 1) { }',
    '        const g = () => 1;',
    '        const h = "text";',
    '        const q = \'say "hi"\';',                                         // a string that holds a double quote keeps single quotes
    '        if (n) { }',                                                      // a plain number is not a nullable
    '        if (!t) { }',
    '    }',
    '}',
  ].join('\n') + '\n';
  const { root } = tree({ [GOOD]: good, [BAD]: bad });
  try {
    assert.deepEqual(styleProblems(root, [GOOD]), []);
    assert.deepEqual(styleProblems(root, [BAD]), [
      `${BAD}:2: TypeScript parameter property`,
      `${BAD}:4: negated equality`,
      `${BAD}:5: strict null comparison`,
      `${BAD}:6: strict null comparison`,
      `${BAD}:7: loose length test`,
      `${BAD}:8: function called at once`,
      `${BAD}:9: arrow function with a block of one return`,
      `${BAD}:10: single-quoted string`,
      `${BAD}:11: truthiness test of a value that can be null`,
      `${BAD}:12: truthiness test of a value that can be null`,
      `${BAD}:13: truthiness test of a value that can be null`,
    ]);
  } finally { rmSync(root, { recursive: true }); }
});

test('idiomProblems refuses the typed tags in every spelling, the JSweet type tags, a keyword glued to its parenthesis and JSweet\'s equals test (AP-T5, batch 2); PlanController.ts is judged like every file', () => {
  const text = [
    '/**',                                          // 1
    ' * @param{string} a',                           // 2: typed, no space
    ' * @param b {string}',                          // 3: typed after the name
    ' * @return{number}',                            // 4: typed, no space
    ' * @param c the name',                           // 5: fine
    ' * @class',                                      // 6
    ' * @extends Base',                                // 7
    ' * @enum',                                          // 8
    ' * @property {Kind} NAME',                           // 9
    ' * @type {number}',                                   // 10
    ' */',                                                  // 11
    'for(let i = 0; i < 2; i++) { }',                        // 12
    'if (a) { } else if(b) { }',                              // 13: the second
    'switch(a) { }',                                           // 14
    'try { } catch(e) { }',                                     // 15
    'x.format(a);  // before(this) is not a keyword',            // 16: not a keyword, a method
    'if (a !== b && (a == null || !(a === b))) { }',               // 17: JSweet equals test
    '// the plain forms: for (, if (, switch (, catch (',            // 18
  ].join('\n') + '\n';
  const PLAN = 'sh3djs/src/core/viewcontroller/PlanController.ts';
  const { root } = tree({ [BAD]: text, [PLAN]: text });
  try {
    assert.deepEqual(idiomProblems(root, [BAD]), [
      `${BAD}:2: typed @param tag`,
      `${BAD}:3: typed @param tag`,
      `${BAD}:4: typed @return tag`,
      `${BAD}:6: JSweet type tag`,
      `${BAD}:7: JSweet type tag`,
      `${BAD}:8: JSweet type tag`,
      `${BAD}:9: JSweet type tag`,
      `${BAD}:10: JSweet type tag`,
      `${BAD}:12: keyword without a space before its parenthesis`,
      `${BAD}:13: keyword without a space before its parenthesis`,
      `${BAD}:14: keyword without a space before its parenthesis`,
      `${BAD}:15: keyword without a space before its parenthesis`,
      `${BAD}:17: JSweet equals test`,
    ]);
    // PlanController.ts is judged like every file (AP-T5, batch 3)
    assert.deepEqual(idiomProblems(root, [PLAN]), idiomProblems(root, [BAD]).map((p) => p.replace(BAD, PLAN)));
  } finally { rmSync(root, { recursive: true }); }
});

test('idiomProblems refuses trailing whitespace and blank lines at the end of a file (AP-T5, batch 2)', () => {
  const { root } = tree({ [GOOD]: '/**\n *\n */\nvar a = 1;\n', [BAD]: '/**\n * \n */\nvar a = 1; \n\n' });
  try {
    assert.deepEqual(idiomProblems(root, [GOOD]), []);
    assert.deepEqual(idiomProblems(root, [BAD]), [`${BAD}:5: trailing blank lines`, `${BAD}:2: trailing whitespace`, `${BAD}:4: trailing whitespace`]);
  } finally { rmSync(root, { recursive: true }); }
});

test('a .ts listed by two configs is refused, a core file too (the zip library was the one exception: its worker list is gone); es-floor.d.ts listed by every project is accepted (P3b-B)', () => {
  const ZIP = 'sh3djs/src/core/lib/zip/Crc32.ts';
  const FLOOR = 'sh3djs/src/types/es-floor.d.ts';
  const { root, put } = tree({ [ZIP]: 'var crc: number = 1;\n', [GOOD]: 'var b: number = 1;\n', [FLOOR]: 'interface Floor { n: number; }\n' });
  try {
    put('sh3djs/tsconfig.logic.json', JSON.stringify({ files: ['src/types/es-floor.d.ts', 'src/core/model/Good.ts'] }));
    put('sh3djs/tsconfig.zip.json', JSON.stringify({ files: ['src/types/es-floor.d.ts', 'src/core/lib/zip/Crc32.ts'] }));
    assert.deepEqual(projectProblems(root), []);
    // a core file no config lists is in no project (a project's files are its config's, not a folder's); a declaration file of types/ is not code
    put('sh3djs/src/core/lib/zip/Unlisted.ts', 'var u: number = 1;\n');
    put('sh3djs/src/core/types/x.ts', 'var t: number = 1;\n');
    assert.deepEqual(projectProblems(root), ['sh3djs/src/core/lib/zip/Unlisted.ts: a core .ts file that is in no project (list it in a sh3djs/tsconfig.<project>.json: a project\'s files are its config\'s, not a folder\'s)']);
    rmSync(join(root, 'sh3djs/src/core/lib/zip/Unlisted.ts'));
    rmSync(join(root, 'sh3djs/src/core/types'), { recursive: true });
    put('sh3djs/tsconfig.logic.json', JSON.stringify({ files: ['src/types/es-floor.d.ts', 'src/core/lib/zip/Crc32.ts', 'src/core/model/Good.ts'] }));
    assert.deepEqual(projectProblems(root), [`${ZIP}: listed 2 times (tsconfig.logic.json, tsconfig.zip.json): a file is in one project, once`]);
  } finally { rmSync(root, { recursive: true }); }
});

test('the strict walk reads the zip project\'s files in a program of their own, once: a strict error of a zip file is one problem naming it (P3b-B)', () => {
  const ZIP = 'sh3djs/src/core/lib/zip/Crc32.ts';
  const { root, put } = tree({ [ZIP]: 'function f(x) { return x; }\n', [GOOD]: 'var b: number = 1;\n' });
  try {
    put('sh3djs/tsconfig.logic.json', JSON.stringify({ compilerOptions: { target: 'ES5', types: [] }, files: ['src/core/model/Good.ts'] }));
    put('sh3djs/tsconfig.zip.json', JSON.stringify({ compilerOptions: { target: 'ES5', types: [] }, files: ['src/core/lib/zip/Crc32.ts'] }));
    const problems = strictProblems(root, [GOOD, ZIP]);
    assert.equal(problems.length, 1);
    assert.match(problems[0], /^sh3djs\/src\/core\/lib\/zip\/Crc32\.ts:1:12 TS7006 /);
    assert.deepEqual(strictProblems(root, [GOOD]), []);
  } finally { rmSync(root, { recursive: true }); }
});

test('idiomProblems refuses a cast that declares Object.setPrototypeOf, which es-floor.d.ts declares (item 82, P3b-J); the plain call is none', () => {
  const { root, put } = tree({ [GOOD]: 'var a: number = 1;\n' });
  try {
    assert.deepEqual(idiomProblems(root, [GOOD]), []);
    put(GOOD, 'class E extends Error {\n    public constructor() {\n        super();\n        Object.setPrototypeOf(this, new.target.prototype);\n    }\n}\n');
    assert.deepEqual(idiomProblems(root, [GOOD]), []);
    put(GOOD, 'class E extends Error {\n    public constructor() {\n        super();\n        (Object as unknown as { setPrototypeOf(target: object, prototype: object): object }).setPrototypeOf(this, new.target.prototype);\n    }\n}\n');
    assert.deepEqual(idiomProblems(root, [GOOD]), [`${GOOD}:4: cast declaring Object.setPrototypeOf (es-floor.d.ts declares it)`]);
  } finally { rmSync(root, { recursive: true }); }
});

// --- the page .ts files (P1-T2) ---

const PAGE = 'sh3djs/src/Page.ts';
const SCRIPT = fileURLToPath(new URL('../../bin/lib/strict-check.mjs', import.meta.url));

test('pageBanProblems: each ban of a page .ts file is one problem with its file and line; a clean page file, a core file and a string without style= are none (P1-T2)', () => {
  const bans = {
    'var a: any = 1;': /^sh3djs\/src\/Page\.ts:2: any /,
    'document.body.innerHTML = "";': /:2: innerHTML /,
    'var h = document.body.outerHTML;': /:2: outerHTML /,
    'document.body.insertAdjacentHTML("beforeend", "");': /:2: insertAdjacentHTML /,
    'document.body["innerHTML"] = "";': /:2: innerHTML /,
    'var s = "<td style=\'x\'>";': /:2: style= in a string/,
    'var s = `<td STYLE = "x">${1}`;': /:2: style= in a string/,
    'var s = `${1}<td style="x"></td>`;': /:2: style= in a string/,
    'document.body.setAttribute("style", "x");': /:2: setAttribute\("style"\)/,
    'alert("x");': /:2: alert\(\)/,
    'window.confirm("x");': /:2: confirm\(\)/,
    'prompt("x");': /:2: prompt\(\)/,
    'eval("1");': /:2: eval\(\)/,
    'new Function("return 1");': /:2: new Function\(\)/,
    'Function("return 1")();': /:2: Function\(\)/,
    'Object.assign(el, { innerHTML: html });': /:2: innerHTML as an object key/,
    'Object.assign(el, { "outerHTML": html });': /:2: outerHTML as an object key/,
    'Object.assign(el, { insertAdjacentHTML });': /:2: insertAdjacentHTML as an object key/,
    'globalThis["alert"]("x");': /:2: alert\(\)/,
    '(window as Window).confirm("x");': /:2: confirm\(\)/,
    'setTimeout("go()", 10);': /:2: setTimeout\(\) of a string/,
    'document.write("x");': /:2: document\.write\(\)/,
    'el.setAttribute("onclick", "go()");': /:2: setAttribute\("onclick"\)/,
  };
  for (const [code, expected] of Object.entries(bans)) {
    const { root } = tree({ [PAGE]: `var ok = 1;\n${code}\n` });
    try {
      const problems = pageBanProblems(root, [PAGE]);
      assert.equal(problems.length, 1, code);
      assert.match(problems[0], expected, code);
    } finally { rmSync(root, { recursive: true }); }
  }
  const clean = 'var s = "style is a word";\nvar t = `a ${1} style`;\nelement.setAttribute("class", "x");\nelement.textContent = "x";\nvar c = new Date();\nfoo.alert(1);\nsetTimeout(() => 1, 1);\nel.setAttribute(name, \'y\');\nvar o = { innerText: 1 };\nvar u: unknown = 1;\n';
  const { root } = tree({ [PAGE]: clean, [GOOD]: 'var a: any = 1;\nelement.innerHTML = "";\n' });
  try {
    assert.deepEqual(pageBanProblems(root, [PAGE]), []);
    assert.deepEqual(pageBanProblems(root, [GOOD]), []); // the core has its own idiom table
  } finally { rmSync(root, { recursive: true }); }
});

test('pageBanProblems refuses the HTML parsers and style writes (P6-T1)', () => {
  const bans = {
    'var p = new DOMParser();': /:2: DOMParser /,
    'var f = range.createContextualFragment(s);': /:2: createContextualFragment\(\) /,
    'el.setHTMLUnsafe(s);': /:2: setHTMLUnsafe\(\) /,
    'frame.srcdoc = s;': /:2: srcdoc /,
    'el.style = "x";': /:2: a write of \.style /,
    'el.style.cssText = "x";': /:2: a write of \.style\.cssText /,
    'document.writeln(s);': /:2: document\.writeln\(\)/,
    'frame.setAttribute("srcdoc", s);': /:2: setAttribute\("srcdoc"\)/,
  };
  for (const [code, expected] of Object.entries(bans)) {
    const { root } = tree({ [PAGE]: `var ok = 1;\n${code}\n` });
    try {
      const problems = pageBanProblems(root, [PAGE]);
      assert.equal(problems.length, 1, code);
      assert.match(problems[0], expected, code);
    } finally { rmSync(root, { recursive: true }); }
  }
  const { root } = tree({ [PAGE]: 'el.style.display = "none";\nel.style.setProperty("--x", v);\nvar s = el.style;\nvar c = el.style.cssText;\nthis.style = 1;\n' });
  try { assert.deepEqual(pageBanProblems(root, [PAGE]), []); } finally { rmSync(root, { recursive: true }); }
});

test('pageHtmlProblems refuses inline code in a page (P6-T1)', () => {
  const bans = {
    '<p style="color: red">x</p>': /page\/page\.html:2: style attribute/,
    '<button onclick="go()">x</button>': /page\/page\.html:2: onclick attribute/,
    '<script>go();</script>': /page\/page\.html:2: inline <script>/,
    '<iframe srcdoc="<script>go()</script>"></iframe>': /page\/page\.html:2: srcdoc attribute/,
    '<template id="t"><iframe SRCDOC=x></iframe></template>': /page\/page\.html:2: srcdoc attribute/,
    '<a href="javascript:go()">x</a>': /page\/page\.html:2: javascript: URL/,
    '<template id="t"><p STYLE=\'x\'></p></template>': /page\/page\.html:2: style attribute/,
    '<template id="t"><i onmouseover=go()></i></template>': /page\/page\.html:2: onmouseover attribute/,
    '<template id="t"><script>go();</script></template>': /page\/page\.html:2: inline <script>/,
    '<template id="t"><a href=" JavaScript:go()">x</a></template>': /page\/page\.html:2: javascript: URL/,
  };
  for (const [code, expected] of Object.entries(bans)) {
    const { root } = tree({ 'page/page.html': `<p>ok</p>\n${code}\n` });
    try {
      const problems = pageHtmlProblems(root);
      assert.equal(problems.length, 1, code);
      assert.match(problems[0], expected, code);
    } finally { rmSync(root, { recursive: true }); }
  }
  const clean = '<!-- <p style="x"> -->\n<script type="application/json" id="c">{"a": "<p style=1>"}</script>\n<script src="main.js"></script>\n<p class="a" data-style="x">onclick= style=</p>\n<a href="#x">javascript</a>\n';
  const { root } = tree({ 'page/page.html': clean, 'page/notes.txt': '<p style="x">' });
  try { assert.deepEqual(pageHtmlProblems(root), []); } finally { rmSync(root, { recursive: true }); }
  const real = fileURLToPath(new URL('../..', import.meta.url));
  assert.deepEqual(pageHtmlProblems(real), []); // page/index.html
});

test('--check, spawned, fails on an inline style in page/*.html, naming the file and the line (P6-T1)', () => {
  const { root, put } = tree({ [GOOD]: 'var g = 1;\n' });
  try {
    put(LIST_PATH, JSON.stringify([]));
    put('page/page.html', '<p>ok</p>\n<p style="x">no</p>\n');
    const r = spawnSync(process.execPath, [SCRIPT, '--check', root], { encoding: 'utf8' });
    assert.equal(r.status, 1);
    assert.match(r.stderr, /^page\/page\.html:2: style attribute/m);
  } finally { rmSync(root, { recursive: true }); }
});

test('--check, spawned, fails on a page .ts file with an any, an innerHTML, a style string and an alert, naming the file and the line, and on one not on the strict list (P1-T2)', () => {
  const { root, put } = tree({ [PAGE]: 'var a = 1;\n', [GOOD]: 'var g = 1;\n' });
  try {
    put(LIST_PATH, JSON.stringify([PAGE]));
    const run = () => spawnSync(process.execPath, [SCRIPT, '--check', root], { encoding: 'utf8' });
    for (const [code, expected] of [['var x: any = 1;', /:3: any /], ['document.body.innerHTML = "";', /:3: innerHTML /],
      ['var s = "<b style=\'x\'>";', /:3: style= in a string/], ['alert("x");', /:3: alert\(\)/]]) {
      put(PAGE, `var a = 1;\nvar el = document.body;\n${code}\n`);
      const r = run();
      assert.equal(r.status, 1, code);
      assert.match(r.stderr, expected, code);
      assert.match(r.stderr, /^sh3djs\/src\/Page\.ts:3: /m, code);
    }
    put(PAGE, 'var a = 1;\n');
    put(LIST_PATH, '[]');
    const r = run();
    assert.equal(r.status, 1);
    assert.match(r.stderr, /Page\.ts: a page \.ts file of a project that is not on sh3djs\/strict-files\.json/);
    put(LIST_PATH, JSON.stringify([PAGE]));
    assert.equal(run().status, 0);
  } finally { rmSync(root, { recursive: true }); }
});

test('pageListProblems: a page file of the project off the strict list is one problem; core files are not its business', () => {
  assert.deepEqual(pageListProblems([PAGE], [PAGE, GOOD]), []);
  assert.deepEqual(pageListProblems([], [GOOD]), []);
  assert.deepEqual(pageListProblems([], [PAGE]), [`${PAGE}: a page .ts file of a project that is not on ${LIST_PATH} (it is strict from its birth)`]);
});

test('projectProblems: a page .ts file in no project and one listed twice (in a list or in two projects) are problems; declaration files and one listing are none; a core file counts as a page file does (P1-T2, P3b-B)', () => {
  const { root, put } = tree({ [PAGE]: 'var a = 1;\n', [GOOD]: 'var b = 1;\n' });
  try {
    assert.deepEqual(projectProblems(root), []);
    put('sh3djs/src/Lonely.ts', 'var c = 1;\n');
    put('sh3djs/src/page.d.ts', 'declare var d: number;\n');
    put('sh3djs/src/view/Deep.ts', 'var e = 1;\n');
    assert.deepEqual(projectProblems(root), ['sh3djs/src/Lonely.ts: a page .ts file that is in no project (list it in sh3djs/tsconfig.logic.json)',
      'sh3djs/src/view/Deep.ts: a page .ts file that is in no project (list it in sh3djs/tsconfig.logic.json)']);
    rmSync(join(root, 'sh3djs/src/view'), { recursive: true });
    put('sh3djs/tsconfig.logic.json', JSON.stringify({ files: ['src/core/model/Good.ts', 'src/Page.ts', 'src/Lonely.ts', 'src/Page.ts', 'src/page.d.ts'] }));
    assert.deepEqual(projectProblems(root), ['sh3djs/src/Page.ts: listed 2 times (tsconfig.logic.json, tsconfig.logic.json): a file is in one project, once']);
    put('sh3djs/tsconfig.logic.json', JSON.stringify({ files: ['src/core/model/Good.ts', 'src/Page.ts', 'src/Lonely.ts'] }));
    put('sh3djs/tsconfig.view.json', JSON.stringify({ files: ['src/Page.ts', 'src/core/model/Good.ts'] }));
    // a core file listed by two configs is refused as a page file is (it was the zip library's exception until plan 3b)
    assert.deepEqual(projectProblems(root), ['sh3djs/src/core/model/Good.ts: listed 2 times (tsconfig.logic.json, tsconfig.view.json): a file is in one project, once',
      'sh3djs/src/Page.ts: listed 2 times (tsconfig.logic.json, tsconfig.view.json): a file is in one project, once']);
  } finally { rmSync(root, { recursive: true }); }
});

test('projectProblems: a JavaScript file under sh3djs/src is a problem, in whatever folder; the repo has none (page-code wave, plan 7, step 6)', () => {
  const { root } = tree({ 'sh3djs/src/ui/Old.js': 'var a = 1;\n', 'sh3djs/src/core/Old.mjs': 'export {};\n', 'sh3djs/src/three/three-entry.mjs': "export { Mesh } from 'three';\n" });
  const about = (dir) => projectProblems(dir).filter((problem) => /JavaScript/.test(problem));
  assert.deepEqual(about(root), ['sh3djs/src/core/Old.mjs: a JavaScript file (the sources are TypeScript only)', 'sh3djs/src/ui/Old.js: a JavaScript file (the sources are TypeScript only)']);
  assert.deepEqual(about(new URL('../..', import.meta.url).pathname), []);
});

test('--check refuses a page .ts file that no project lists, the way main wires projectProblems (P1-T2)', () => {
  const { root, put } = tree({ [PAGE]: 'var a = 1;\n', [GOOD]: 'var g = 1;\n' });
  try {
    put(LIST_PATH, JSON.stringify([PAGE]));
    put('sh3djs/src/Lonely.ts', 'var c = 1;\n');
    const r = spawnSync(process.execPath, [SCRIPT, '--check', root], { encoding: 'utf8' });
    assert.equal(r.status, 1);
    assert.match(r.stderr, /Lonely\.ts: a page \.ts file that is in no project/);
  } finally { rmSync(root, { recursive: true }); }
});

test('--history, run as main runs it, knows the page files of the logic project and every sh3djs/src/*.ts on disk: a page file that left the strict list fails, one deleted does not (P1-T2, review N2)', () => {
  const dir = mkdtempSync(join(tmpdir(), 'strict-history-main-'));
  const git = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...args], { cwd: dir, encoding: 'utf8', stdio: 'pipe' }).trim();
  const run = () => spawnSync(process.execPath, [SCRIPT, '--history', dir], { encoding: 'utf8' });
  try {
    git('init', '-q');
    mkdirSync(join(dir, 'sh3djs/src/core'), { recursive: true });
    writeFileSync(join(dir, 'sh3djs/tsconfig.logic.json'), JSON.stringify({ files: ['src/Page.ts'] }));
    writeFileSync(join(dir, 'sh3djs/src/Page.ts'), 'var a = 1;\n');
    const commit = (list) => { writeFileSync(join(dir, LIST_PATH), JSON.stringify(list)); git('add', '.'); git('commit', '-q', '-m', 'list'); };
    commit([PAGE]);
    assert.equal(run().status, 0);
    commit([]);
    let r = run();
    assert.equal(r.status, 1);
    assert.match(r.stderr, /sh3djs\/src\/Page\.ts was on the list and is missing now/);
    // the file leaves the project but stays on disk: still known, still refused
    writeFileSync(join(dir, 'sh3djs/tsconfig.logic.json'), JSON.stringify({ files: [] }));
    r = run();
    assert.equal(r.status, 1);
    assert.match(r.stderr, /sh3djs\/src\/Page\.ts was on the list and is missing now/);
    // deleted from disk and from the project: it may leave
    rmSync(join(dir, 'sh3djs/src/Page.ts'));
    assert.equal(run().status, 0);
  } finally { rmSync(dir, { recursive: true }); }
});

test('the bridges project is a project like the logic one: its file in no project or off the strict list is refused, the floor declarations may be listed by both projects, a .ts file by both is refused (P3-B)', () => {
  const BRIDGE = 'sh3djs/src/bridges/Errors.ts';
  const { root, put } = tree({ [PAGE]: 'var a = 1;\n', [GOOD]: 'var b = 1;\n', [BRIDGE]: 'var e = 1;\n', 'sh3djs/src/types/es-floor.d.ts': 'interface Floor { n: number; }\n' });
  try {
    put('sh3djs/tsconfig.logic.json', JSON.stringify({ files: ['src/Page.ts', 'src/core/model/Good.ts'] }));
    assert.deepEqual(projectProblems(root), [`${BRIDGE}: a page .ts file that is in no project (list it in sh3djs/tsconfig.bridges.json)`]);
    put('sh3djs/tsconfig.logic.json', JSON.stringify({ files: ['src/types/es-floor.d.ts', 'src/Page.ts', 'src/core/model/Good.ts'], references: [{ path: 'tsconfig.bridges.json' }] }));
    put('sh3djs/tsconfig.bridges.json', JSON.stringify({ files: ['src/types/es-floor.d.ts', 'src/bridges/Errors.ts'] }));
    assert.deepEqual(projectProblems(root), []);
    assert.deepEqual(pageListProblems([PAGE], [PAGE, BRIDGE]), [`${BRIDGE}: a page .ts file of a project that is not on ${LIST_PATH} (it is strict from its birth)`]);
    put('sh3djs/tsconfig.bridges.json', JSON.stringify({ files: ['src/types/es-floor.d.ts', 'src/bridges/Errors.ts', 'src/Page.ts'] }));
    assert.deepEqual(projectProblems(root), ['sh3djs/src/Page.ts: listed 2 times (tsconfig.bridges.json, tsconfig.logic.json): a file is in one project, once']);
  } finally { rmSync(root, { recursive: true }); }
});
