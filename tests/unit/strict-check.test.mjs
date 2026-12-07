// Unit tests of bin/lib/strict-check.mjs: the strict list of finished core files (docs/TYPING.md, "The strict list").
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { strictProblems, anyProblems, idiomProblems, listProblems, historyProblems, LIST_PATH } from '../../bin/lib/strict-check.mjs';

const GOOD = 'sh3djs/src/core/model/Good.ts';
const BAD = 'sh3djs/src/core/model/Bad.ts';

function tree(files) {
  const root = mkdtempSync(join(tmpdir(), 'strict-check-'));
  const put = (rel, text) => { mkdirSync(dirname(join(root, rel)), { recursive: true }); writeFileSync(join(root, rel), text); };
  put('sh3djs/tsconfig.core.json', JSON.stringify({ compilerOptions: { target: 'ES5', outFile: '.tsc-out/x.js', types: [] }, files: Object.keys(files).map((f) => f.slice('sh3djs/'.length)) }));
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
  assert.match(listProblems(['sh3djs/src/core/model/Nope.ts'], core).join('\n'), /Nope\.ts is not a core file/);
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
    'for(let index12 = 0; index12 < a.length; index12++) {}',  // 7
    'var g = $java_lang_Object;',                              // 8
    '// a comment of several words /* not a marker */ is not a marker',  // 9
    'var h = 1; /* two words */',                              // 10
    'var i = a./*private*/b; var j = /* Enum.name */k;',       // 11: spaces optional; a dotted marker
    'var l = this.__com_eteks_sweethome3d_X_home;',            // 12: a mangled field
    'var m = 1; /* empty */ var n = /*empty*/ 2;',             // 13: a one-word comment of ours is no marker
    'var o = p /* erased method exists(java.lang.String) */;', // 14
    'for(let i = 0; i < a.length; i++) {{',                    // 15: doubled loop braces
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
      `${BAD}:7: JSweet numbered loop index for(let index12`,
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

test('--check fails on a listed file with a JSweet idiom that compiles under --strict', () => {
  const { root, put } = tree({ [BAD]: 'var a = 1; /* contains */\n' });
  try {
    put(LIST_PATH, JSON.stringify([BAD]));
    const r = spawnSync('node', [join(dirname(fileURLToPath(import.meta.url)), '../../bin/lib/strict-check.mjs'), '--check', root], { encoding: 'utf8' });
    assert.equal(r.status, 1);
    assert.match(r.stderr, /Bad\.ts:1: JSweet method marker/);
  } finally { rmSync(root, { recursive: true }); }
});
