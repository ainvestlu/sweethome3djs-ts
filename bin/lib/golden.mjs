// bin/lib/golden.mjs: writes the golden round-trip files of tests/unit/core/golden/ from the current tree (docs/TESTING.md,
// "The golden round trip"). For each case of homes.mjs (the homes, then the e2e fixture read and written again) it writes
// <name>.xml, the XML HomeXMLExporter writes, and <name>.reread.xml, that XML read back by HomeXMLHandler and written again, only
// where it differs from <name>.xml (a reread file that no longer differs is removed). The fixture source and the <name>.pre-floats.xml
// copies (the files before ruling P5-C's float writing, read by roundtrip.test.mjs) are left as they are.
//
//   npm run golden:write                                  write the files that do not exist yet; refuses (exit 1, nothing written)
//                                                         when a file would change or be removed
//   npm run golden:write -- --replace "<defect number>"   also replace and remove files: only in the commit that fixes that defect,
//                                                         a number the working tree's docs/FORK.md adds to the index of "Defects
//                                                         fixed after the conversion" (in that index, not in HEAD's)
//
// It prints each file it writes or removes ("new", "changed", "removed"), or that none changed. The golden files are an
// equivalence oracle of today's behaviour, not Java expected values: they change only with a defect fix recorded in docs/FORK.md.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const FORK = path.join(ROOT, 'docs', 'FORK.md');
const DEFECTS_SECTION = '## Defects fixed after the conversion';

/** The defect numbers of the index table of docs/FORK.md's "Defects fixed after the conversion" (its first table), as strings. */
export function defectNumbers(forkText) {
  const numbers = new Set();
  const start = forkText.indexOf(`${DEFECTS_SECTION}\n`);
  if (start < 0) {
    return numbers;
  }
  const section = forkText.slice(start).split('\n').slice(1);
  const end = section.findIndex((line) => line.startsWith('## '));
  const lines = end < 0 ? section : section.slice(0, end);
  const first = lines.findIndex((line) => line.startsWith('|'));
  for (const line of first < 0 ? [] : lines.slice(first)) {
    if (!line.startsWith('|')) {
      break;
    }
    const cell = line.split('|')[1].trim();
    const range = cell.match(/^(\d+)(?:-(\d+))?$/);
    if (range) {
      for (let n = Number(range[1]); n <= Number(range[2] ?? range[1]); n++) {
        numbers.add(String(n));
      }
    }
  }
  return numbers;
}

/**
 * The changes writing `files` ([{ file, content }]) would make to a folder whose golden files are `existing` (Map file → content):
 * [{ file, change: 'new' | 'changed' | 'removed' }], the written files in their order, then the removed ones; unchanged files left out.
 */
export function goldenChanges(existing, files) {
  const changes = [];
  for (const { file, content } of files) {
    if (!existing.has(file)) {
      changes.push({ file, change: 'new' });
    } else if (existing.get(file) !== content) {
      changes.push({ file, change: 'changed' });
    }
  }
  const written = new Set(files.map(({ file }) => file));
  for (const file of existing.keys()) {
    if (!written.has(file)) {
      changes.push({ file, change: 'removed' });
    }
  }
  return changes;
}

/**
 * Why the changes cannot be written: replacing or removing a file needs --replace with a defect number that the commit being made
 * adds to docs/FORK.md's index: in `defects.working` (the working tree's index) and not in `defects.committed` (HEAD's).
 */
export function writeProblems(changes, replace, defects) {
  if (replace !== undefined) {
    if (!defects.working.has(replace)) {
      return [`golden: --replace ${replace} is not a defect number of the index of docs/FORK.md, "Defects fixed after the conversion"`];
    }
    return defects.committed.has(replace)
      ? [`golden: --replace ${replace} is a defect already committed in docs/FORK.md (HEAD): only the commit that fixes a defect changes the golden files`]
      : [];
  }
  return changes.filter(({ change }) => change !== 'new').map(({ file, change }) =>
    `golden: refusing to ${change === 'changed' ? 'change' : 'remove'} ${file} without --replace "<docs/FORK.md defect number>"`);
}

/** docs/FORK.md as committed in HEAD of the repository at `root`, or null when it cannot be read (no repository, no such file). */
export function committedFork(root) {
  const git = spawnSync('git', ['show', 'HEAD:./docs/FORK.md'], { cwd: root, encoding: 'utf8' });
  return git.error || git.status !== 0 ? null : git.stdout;
}

/** The golden files of the current tree: [{ file, content }] (<name>.xml, then <name>.reread.xml where it differs). */
export async function goldenFiles() {
  const { compileCore } = await import('../../tests/unit/support/core.mjs');
  const { loadGoldenPage, goldenCases, exportHomeXml, readHomeXml } = await import('../../tests/unit/core/golden/homes.mjs');
  compileCore();
  const page = loadGoldenPage();
  const files = [];
  for (const { name, xml } of goldenCases(page)) {
    files.push({ file: `${name}.xml`, content: xml });
    const again = exportHomeXml(page, readHomeXml(page, xml));
    if (again !== xml) {
      files.push({ file: `${name}.reread.xml`, content: again });
    }
  }
  return files;
}

async function main(argv) {
  // The zone of npm test (package.json, test:suites); Node applies a TZ set at run time, before the first date is made
  process.env.TZ = 'UTC';
  const index = argv.indexOf('--replace');
  const replace = index < 0 ? undefined : argv[index + 1] ?? '';
  const unknown = argv.filter((_, i) => !(i === index || (index >= 0 && i === index + 1)));
  if (unknown.length > 0) {
    console.error(`golden: unknown arguments ${unknown.join(' ')} (usage: node bin/lib/golden.mjs [--replace "<defect number>"])`);
    return 1;
  }
  const { FIXTURE, GOLDEN_DIR } = await import('../../tests/unit/core/golden/homes.mjs');
  const files = await goldenFiles();
  // the fixture source and the pre-floats copies (the golden files as they stood before the io wave's Task 5, ruling P5-C) are inputs
  const existing = new Map(fs.readdirSync(GOLDEN_DIR)
    .filter((file) => file.endsWith('.xml') && file !== FIXTURE.source && !file.endsWith('.pre-floats.xml'))
    .map((file) => [file, fs.readFileSync(path.join(GOLDEN_DIR, file), 'utf8')]));
  const changes = goldenChanges(existing, files);
  const committed = committedFork(ROOT);
  if (replace !== undefined && committed === null) {
    console.error('golden: cannot read docs/FORK.md of HEAD (git show HEAD:docs/FORK.md): --replace needs the repository');
    return 1;
  }
  const problems = writeProblems(changes, replace,
    { working: defectNumbers(fs.readFileSync(FORK, 'utf8')), committed: defectNumbers(committed ?? '') });
  if (problems.length > 0) {
    problems.forEach((problem) => console.error(problem));
    console.error('golden: nothing written');
    return 1;
  }
  const contents = new Map(files.map(({ file, content }) => [file, content]));
  for (const { file, change } of changes) {
    const target = path.join(GOLDEN_DIR, file);
    if (change === 'removed') {
      fs.rmSync(target);
    } else {
      fs.writeFileSync(target, contents.get(file));
    }
    console.log(`golden: ${change} ${path.relative(ROOT, target)}`);
  }
  if (changes.length === 0) {
    console.log('golden: no file changed');
  }
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = await main(process.argv.slice(2));
}
