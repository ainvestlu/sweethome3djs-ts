// bin/lib/run-suites.mjs: runs every unit suite of tests/unit once (`npm run test:suites`; `npm test` and `npm run coverage:record` run it, then check or write
// the coverage record). It is two `node --test` runs at the same time, because V8's coverage slows a run several times over (a test that parses Java or spawns
// the tools took 87 s under c8 and 15 s without), and only the compiled logic project is measured (.c8rc.json):
//   - the TOOL suites, `tests/unit/*.test.mjs` (the files directly in tests/unit/): they test the gate tools of bin/lib/ on scratch trees and run no compiled
//     core (no loadCore, no loadWorker), so they run without c8;
//   - every other suite (`tests/unit/<folder>/**/*.test.mjs`: core/, page/, support/), which run the compiled core, under c8.
// The record is the exact check of that: a tool suite that came to run the compiled core would lower a count, and `npm test` would fail naming the file.
// A suite that starts to run the compiled core therefore belongs in a folder, not directly in tests/unit/ (docs/TESTING.md, "Running the suites").
//
// The tool suites' spec output is printed after the others'; the passed titles of both runs are merged into .coverage/test-names.json (the record check of the
// signature inventory reads it, tests/unit/support/test-names-reporter.mjs). The exit code is 1 when either run failed.
//
// Usage: node bin/lib/run-suites.mjs
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const UNIT = join(ROOT, 'tests', 'unit');
const REPORTER = './tests/unit/support/test-names-reporter.mjs';

/** The suites of <unit> split as the header says: { tools: the *.test.mjs directly in it, measured: every other *.test.mjs under it }, repo-relative paths with '/', sorted. */
export function splitSuites(unit, root) {
  const tools = [];
  const measured = [];
  const walk = (dir, top) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path, false);
      else if (entry.name.endsWith('.test.mjs')) (top ? tools : measured).push(relative(root, path).split(sep).join('/'));
    }
  };
  walk(unit, true);
  return { tools: tools.sort(), measured: measured.sort() };
}

/** The merge of the reporters' JSON of the runs: the digests of the test files (the same in each) and the union of the passed titles per file. */
export function mergeNames(documents) {
  const testFiles = {};
  const passed = new Map();
  for (const document of documents) {
    Object.assign(testFiles, document.testFiles);
    for (const [file, titles] of Object.entries(document.passed)) passed.set(file, [...(passed.get(file) ?? []), ...titles]);
  }
  const out = Object.fromEntries([...passed].sort(([a], [b]) => (a < b ? -1 : 1)).map(([file, titles]) => [file, [...new Set(titles)].sort()]));
  return { testFiles, passed: out };
}

function run(command, args, options) {
  return new Promise((resolveRun) => {
    const child = spawn(command, args, options);
    child.on('exit', (code, signal) => resolveRun(code ?? (signal === null ? 1 : 128)));
  });
}

async function main() {
  const env = { ...process.env, TZ: 'UTC', LANG: 'C.UTF-8', LC_ALL: 'C.UTF-8' };
  rmSync(join(ROOT, '.coverage'), { recursive: true, force: true });
  const compiled = spawnSync(process.execPath, ['tests/unit/support/core.mjs'], { cwd: ROOT, env, stdio: 'inherit' });
  if (compiled.status !== 0) process.exit(compiled.status ?? 1);

  const { tools, measured } = splitSuites(UNIT, ROOT);
  const scratch = mkdtempSync(join(tmpdir(), 'run-suites-'));
  const toolsSpec = join(scratch, 'tools-spec.txt');
  const toolsNames = join(scratch, 'tools-names.json');
  const measuredNames = join(scratch, 'measured-names.json');
  try {
    // the measured run keeps the terminal; the tool run writes to files, printed after it
    const measuredRun = run(join(ROOT, 'node_modules', '.bin', 'c8'), [
      process.execPath, '--test', '--test-reporter=spec', '--test-reporter-destination=stdout', `--test-reporter=${REPORTER}`, `--test-reporter-destination=${measuredNames}`, ...measured,
    ], { cwd: ROOT, env, stdio: 'inherit' });
    const toolsRun = run(process.execPath, [
      '--test', '--test-concurrency=3', '--test-reporter=spec', `--test-reporter-destination=${toolsSpec}`, `--test-reporter=${REPORTER}`, `--test-reporter-destination=${toolsNames}`, ...tools,
    ], { cwd: ROOT, env, stdio: 'inherit' });
    const [measuredCode, toolsCode] = await Promise.all([measuredRun, toolsRun]);
    process.stdout.write(`\n# tool suites (tests/unit/*.test.mjs, run without c8)\n${readFileSync(toolsSpec, 'utf8')}`);
    mkdirSync(join(ROOT, '.coverage'), { recursive: true });
    const merged = mergeNames([measuredNames, toolsNames].map((file) => JSON.parse(readFileSync(file, 'utf8'))));
    writeFileSync(join(ROOT, '.coverage', 'test-names.json'), JSON.stringify(merged, null, 2) + '\n');
    if (measuredCode !== 0 || toolsCode !== 0) {
      console.error(`run-suites: the measured suites exited ${measuredCode}, the tool suites ${toolsCode}`);
      process.exitCode = 1;
    }
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
