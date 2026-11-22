// bin/lib/test-files.mjs: the digests of the unit-test files (every .mjs under tests/unit/, suites and their support files),
// shared by the node:test reporter that records them with the titles a run passed (tests/unit/support/test-names-reporter.mjs)
// and by the record check of the signature inventory (bin/lib/java-signatures.mjs --check-record), which refuses the titles of
// a run made on other test files than the tree's (docs/AUDIT.md, "The record check").
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

export const TEST_DIR = 'tests/unit';

/** Map of repo-relative path (with '/') -> sha256 hex of every .mjs file under <root>/tests/unit, sorted by path. */
export function testFileDigests(root) {
  const out = [];
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith('.mjs')) out.push([relative(root, p).split(sep).join('/'), createHash('sha256').update(readFileSync(p)).digest('hex')]);
    }
  };
  if (existsSync(join(root, TEST_DIR))) walk(join(root, TEST_DIR));
  return new Map(out.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
}
