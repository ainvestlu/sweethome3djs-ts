// Unit tests of bin/lib/run-suites.mjs: how the unit suites are shared between the run without c8 (the tool suites) and the run under it (everything that may run the
// compiled core), and how the passed titles of the two runs are merged for the record check of the signature inventory.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mergeNames, splitSuites } from '../../bin/lib/run-suites.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

test('splitSuites: the *.test.mjs directly in the folder are the tool suites, every other one (in any folder below) is measured; helpers and other files are neither', () => {
  const root = mkdtempSync(join(tmpdir(), 'run-suites-'));
  try {
    const put = (rel) => { mkdirSync(dirname(join(root, 'tests/unit', rel)), { recursive: true }); writeFileSync(join(root, 'tests/unit', rel), ''); };
    for (const rel of ['b.test.mjs', 'a.test.mjs', 'a.mjs', 'core/x.test.mjs', 'core/deep/y.test.mjs', 'page/z.test.mjs', 'support/s.test.mjs', 'support/helper.mjs', 'fixtures/data.txt']) put(rel);
    assert.deepEqual(splitSuites(join(root, 'tests/unit'), root), {
      tools: ['tests/unit/a.test.mjs', 'tests/unit/b.test.mjs'],
      measured: ['tests/unit/core/deep/y.test.mjs', 'tests/unit/core/x.test.mjs', 'tests/unit/page/z.test.mjs', 'tests/unit/support/s.test.mjs'],
    });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('mergeNames: the digests of both runs, and per file the union of the passed titles, sorted, files sorted', () => {
  const merged = mergeNames([
    { testFiles: { 'tests/unit/a.test.mjs': 'x', 'tests/unit/core/c.test.mjs': 'y' }, passed: { 'tests/unit/core/c.test.mjs': ['two', 'one'] } },
    { testFiles: { 'tests/unit/a.test.mjs': 'x', 'tests/unit/core/c.test.mjs': 'y' }, passed: { 'tests/unit/a.test.mjs': ['zeta', 'alpha'], 'tests/unit/core/c.test.mjs': ['one', 'three'] } },
  ]);
  assert.deepEqual(merged, {
    testFiles: { 'tests/unit/a.test.mjs': 'x', 'tests/unit/core/c.test.mjs': 'y' },
    passed: { 'tests/unit/a.test.mjs': ['alpha', 'zeta'], 'tests/unit/core/c.test.mjs': ['one', 'three', 'two'] },
  });
  assert.deepEqual(Object.keys(merged.passed), ['tests/unit/a.test.mjs', 'tests/unit/core/c.test.mjs']);
});

test('the tool suites of the real tree run no compiled core: none of them imports a loader of the harness or a module that loads the page', () => {
  const tools = readdirSync(join(ROOT, 'tests/unit')).filter((file) => file.endsWith('.test.mjs'));
  assert.ok(tools.length >= 20, `${tools.length} tool suites`);
  for (const file of tools) {
    const text = readFileSync(join(ROOT, 'tests/unit', file), 'utf8');
    for (const [, names, from] of text.matchAll(/^import\s+(?:\{([^}]*)\}|\w+)\s+from\s+'(\.\/support\/[^']+)';/gm)) {
      assert.doesNotMatch(from, /browser-stubs|scene-dump|model-corpus|obj-cases|modelmanager|home-cases/, `${file} imports ${from}`);
      if (from === './support/core.mjs') {
        const imported = (names ?? '').split(',').map((name) => name.trim().split(/\s+as\s+/)[0]).filter((name) => name !== '');
        for (const name of imported) assert.ok(['TEST_BUILD', 'compiledOf', 'COMPILED_CORE'].includes(name), `${file} imports ${name} from the harness: a suite that runs the core belongs in a folder (docs/TESTING.md)`);
      }
    }
  }
});
