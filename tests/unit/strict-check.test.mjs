// Unit tests of bin/lib/strict-check.mjs: the strict list of finished core files (docs/TYPING.md, "The strict list").
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { strictProblems, anyProblems, idiomProblems, styleProblems, listProblems, historyProblems, workerProblems, LIST_PATH } from '../../bin/lib/strict-check.mjs';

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
  assert.match(listProblems(['sh3djs/src/core/model/Nope.ts'], core).join('\n'), /Nope\.ts is not a file of the logic project/);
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

test('workerProblems: the worker config lists the core\'s zip files, the same ones in the same order; none without a worker config', () => {
  const zip = ['src/core/lib/zip/A.ts', 'src/core/lib/zip/B.ts'];
  const { root, put } = tree({});
  const config = (files) => JSON.stringify({ compilerOptions: {}, files });
  try {
    put('sh3djs/tsconfig.logic.json', config(['src/core/lib/undo/U.ts', ...zip, 'src/core/model/M.ts']));
    assert.deepEqual(workerProblems(root), []);
    put('sh3djs/tsconfig.worker.json', config(zip));
    assert.deepEqual(workerProblems(root), []);
    put('sh3djs/tsconfig.worker.json', config(['src/core/lib/zip/A.ts']));
    assert.match(workerProblems(root).join('\n'), /tsconfig\.worker\.json: its zip files \(src\/core\/lib\/zip\/A\.ts\) are not the core's/);
    put('sh3djs/tsconfig.worker.json', config([...zip].reverse()));
    assert.equal(workerProblems(root).length, 1);
    put('sh3djs/tsconfig.worker.json', config([...zip, 'src/core/lib/zip/C.ts']));
    assert.equal(workerProblems(root).length, 1);
  } finally { rmSync(root, { recursive: true }); }
  // the repository's own two lists agree
  assert.deepEqual(workerProblems(join(dirname(fileURLToPath(import.meta.url)), '../..')), []);
});
