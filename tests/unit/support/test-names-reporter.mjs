// tests/unit/support/test-names-reporter.mjs: a node:test reporter that writes the titles of the tests a run passed, per file,
// as JSON (npm run test:suites writes it to .coverage/test-names.json, git-ignored, deleted before each run). The record check of the
// signature inventory (node bin/lib/java-signatures.mjs --check-record, docs/AUDIT.md) reads it: a test reference
// {"file", "test"} is valid only when the run passed a test of that exact title in that file, so a renamed, removed, skipped
// or failing test is caught. Keys are repo-relative paths with '/'; a subtest is "parent > child"; skipped and todo tests
// are left out. With them, the sha256 of every .mjs under tests/unit/ when the run starts (`testFiles`), so that the check can
// refuse the titles of an older run. Its output is {"testFiles": {...}, "passed": {...}}: npm run test:suites sends it to
// .coverage/test-names.json (--test-reporter-destination), next to the spec reporter on stdout.
import { dirname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { testFileDigests } from '../../../bin/lib/test-files.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

/** The reporter for the tree at <root>: titles relative to it, digests of its test files (bin/lib/test-files.mjs). */
export function createTestNamesReporter(root) {
  return async function* testNamesReporter(source) {
    // the test files of this run, read when it starts (before the suites load them): the record check refuses these titles
    // once a test file differs, even one edited while the run was going on
    const testFiles = Object.fromEntries(testFileDigests(root));
    const passed = new Map();
    const stacks = new Map();
    for await (const event of source) {
      const data = event.data;
      if (!data || !data.file) continue;
      const file = relative(root, data.file).split(sep).join('/');
      if (event.type === 'test:start') {
        const stack = stacks.get(file) || [];
        stack.length = data.nesting;
        stack.push(data.name);
        stacks.set(file, stack);
      } else if (event.type === 'test:pass' && !data.skip && !data.todo && (!data.details || data.details.type !== 'suite')) {
        const stack = (stacks.get(file) || []).slice(0, data.nesting);
        if (!passed.has(file)) passed.set(file, new Set());
        passed.get(file).add([...stack, data.name].join(' > '));
      }
    }
    const out = Object.fromEntries([...passed].sort(([a], [b]) => (a < b ? -1 : 1)).map(([file, titles]) => [file, [...titles].sort()]));
    yield JSON.stringify({ testFiles, passed: out }, null, 2) + '\n';
  };
}

export default createTestNamesReporter(ROOT);
