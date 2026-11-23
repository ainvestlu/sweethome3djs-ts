// Tests of bin/lib/golden.mjs, the writer of the golden round-trip files (docs/TESTING.md, "The golden round trip"): which files
// change, and when it refuses to replace one (only with a defect number the commit being made adds to docs/FORK.md).
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { committedFork, defectNumbers, goldenChanges, writeProblems } from '../../bin/lib/golden.mjs';

const FORK = `# Fork record

## Defects fixed after the conversion

| # | Fix | Commit |
|---|---|---|
| (bug 2) | Catalogue search | b4a143a |
| 1 | The comparator | 479ebf4 |
| 4-6 | Three constructors | 64b4dc9 |
| 15 | getAutoCompletionStrings | 44ea1a8 |

**Findings left unfixed**
| 16 | not in the index: another table | x |

## Upstream JUnit tests

| 17 | another section | y |
`;

test('defectNumbers reads the numbers of the index of "Defects fixed after the conversion", ranges expanded', () => {
  assert.deepEqual([...defectNumbers(FORK)].sort((a, b) => a - b), ['1', '4', '5', '6', '15']);
  assert.deepEqual([...defectNumbers('# no such section\n')], []);
});

test('goldenChanges lists new, changed and removed files, and leaves out the unchanged ones', () => {
  const existing = new Map([['a.xml', 'A'], ['b.xml', 'B'], ['b.reread.xml', 'B2']]);
  const files = [{ file: 'a.xml', content: 'A' }, { file: 'b.xml', content: 'B!' }, { file: 'c.xml', content: 'C' }];
  assert.deepEqual(goldenChanges(existing, files), [
    { file: 'b.xml', change: 'changed' },
    { file: 'c.xml', change: 'new' },
    { file: 'b.reread.xml', change: 'removed' },
  ]);
  assert.deepEqual(goldenChanges(new Map([['a.xml', 'A']]), [{ file: 'a.xml', content: 'A' }]), []);
});

test('writeProblems refuses to replace or remove a file without --replace, and accepts new files', () => {
  const defects = { working: new Set(['1', '16']), committed: new Set(['1']) };
  assert.deepEqual(writeProblems([{ file: 'c.xml', change: 'new' }], undefined, defects), []);
  assert.deepEqual(writeProblems([{ file: 'b.xml', change: 'changed' }, { file: 'r.reread.xml', change: 'removed' }], undefined, defects), [
    'golden: refusing to change b.xml without --replace "<docs/FORK.md defect number>"',
    'golden: refusing to remove r.reread.xml without --replace "<docs/FORK.md defect number>"',
  ]);
});

test('writeProblems accepts --replace only with a defect number the commit being made adds to the docs/FORK.md index', () => {
  const changes = [{ file: 'b.xml', change: 'changed' }];
  const defects = { working: new Set(['1', '16']), committed: new Set(['1']) };
  assert.deepEqual(writeProblems(changes, '16', defects), []);
  assert.deepEqual(writeProblems(changes, '1', defects),
    ['golden: --replace 1 is a defect already committed in docs/FORK.md (HEAD): only the commit that fixes a defect changes the golden files']);
  assert.deepEqual(writeProblems(changes, '17', defects),
    ['golden: --replace 17 is not a defect number of the index of docs/FORK.md, "Defects fixed after the conversion"']);
  assert.deepEqual(writeProblems(changes, '', defects),
    ['golden: --replace  is not a defect number of the index of docs/FORK.md, "Defects fixed after the conversion"']);
});

test('committedFork reads docs/FORK.md of HEAD, not of the working tree, and null outside a repository', () => {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'golden-fork-'));
  try {
    const git = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...args], { cwd: repo });
    assert.equal(committedFork(repo), null);
    git('init', '-q');
    fs.mkdirSync(path.join(repo, 'docs'));
    fs.writeFileSync(path.join(repo, 'docs', 'FORK.md'), 'committed\n');
    git('add', '.');
    git('commit', '-q', '-m', 'x');
    fs.writeFileSync(path.join(repo, 'docs', 'FORK.md'), 'working\n');
    assert.equal(committedFork(repo), 'committed\n');
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
  }
});
