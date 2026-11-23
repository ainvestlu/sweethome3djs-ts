// bin/lib/coverage-record.mjs: the unit-test coverage of the core, recorded per file and compared exactly (docs/TESTING.md).
//
// The record, tests/unit/core/coverage.json, maps each core file (repo-relative path, sh3djs/src/core/**/*.ts, `types/`
// excluded, every one listed) to {lines, branches, functions}, each {covered, total}: what `npm test` measured (c8's
// .coverage/coverage-summary.json). Lines alone would not do: c8 counts comment-only and type-only lines as covered, so a
// file whose code never runs can still show a high line percentage; the function counts show it.
//
// Usage (run by npm test and `npm run coverage:record`, after c8 wrote the summary):
//   node bin/lib/coverage-record.mjs --check [<root>]   compare the summary under <root> with <root>'s record; exit 1 on any
//                                                       difference, above or below, naming the file and found vs recorded
//   node bin/lib/coverage-record.mjs --write [<root>] [--allow-drop]
//                                                       write the record from the summary (`npm run coverage:record`); lists every
//                                                       file whose covered count fell and exits 1 without writing, unless --allow-drop
// <root> defaults to the repo root.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname, relative, sep, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';

export const RECORD_PATH = 'tests/unit/core/coverage.json';
export const SUMMARY_PATH = '.coverage/coverage-summary.json';
export const METRICS = ['lines', 'branches', 'functions'];

/** The core's .ts files under <root>, repo-relative with '/', sorted; the declaration files of types/ are not core code. */
export function coreFiles(root) {
  const out = [];
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) {
        if (e.name !== 'types') walk(p);
      } else if (e.name.endsWith('.ts') && !e.name.endsWith('.d.ts')) {
        out.push(relative(root, p).split(sep).join('/'));
      }
    }
  };
  walk(join(root, 'sh3djs/src/core'));
  return out.sort();
}

/**
 * The record measured by a c8 json-summary under <root>: its absolute keys become repo-relative, sorted; each file keeps
 * lines, branches and functions as {covered, total}. Throws when a key is outside <root> or a metric is missing.
 */
export function recordFromSummary(summary, root) {
  const record = {};
  for (const key of Object.keys(summary).sort()) {
    if (key === 'total') continue;
    const rel = relative(root, key).split(sep).join('/');
    if (rel.startsWith('..') || isAbsolute(rel)) throw new Error(`coverage summary names a file outside ${root}: ${key}`);
    const entry = {};
    for (const m of METRICS) {
      const v = summary[key][m];
      if (typeof v !== 'object' || v === null) throw new Error(`coverage summary: ${rel} has no "${m}"`);
      entry[m] = { covered: v.covered, total: v.total };
    }
    record[rel] = entry;
  }
  return record;
}

const isCount = (n) => Number.isInteger(n) && n >= 0;

/**
 * Problems (strings) of the record itself: an object keyed by exactly the core files (<files>), each exactly
 * {lines, branches, functions}, each exactly {covered, total}, non-negative integers, covered <= total.
 */
export function recordProblems(record, files) {
  if (typeof record !== 'object' || record === null || Array.isArray(record)) {
    return [`${RECORD_PATH} must be an object keyed by core file`];
  }
  const problems = [];
  const keys = Object.keys(record);
  for (const f of files) if (!(f in record)) problems.push(`${RECORD_PATH}: missing ${f}`);
  for (const k of keys) if (!files.includes(k)) problems.push(`${RECORD_PATH}: ${k} is not a core file`);
  if (keys.join('\n') !== [...keys].sort().join('\n')) problems.push(`${RECORD_PATH}: keys must be sorted`);
  for (const k of keys) {
    const entry = record[k];
    if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) {
      problems.push(`${RECORD_PATH}: ${k} must be an object with exactly ${METRICS.join(', ')}`);
      continue;
    }
    if (Object.keys(entry).sort().join(',') !== [...METRICS].sort().join(',')) {
      problems.push(`${RECORD_PATH}: ${k} must have exactly the keys ${METRICS.join(', ')}`);
    }
    for (const m of METRICS) {
      const v = entry[m];
      if (typeof v !== 'object' || v === null || Array.isArray(v) || Object.keys(v).sort().join(',') !== 'covered,total') {
        if (m in entry) problems.push(`${RECORD_PATH}: ${k} ${m} must have exactly the keys covered, total`);
        continue;
      }
      if (!isCount(v.covered) || !isCount(v.total)) {
        problems.push(`${RECORD_PATH}: ${k} ${m} must be non-negative integers, it is ${JSON.stringify(v)}`);
      } else if (v.covered > v.total) {
        problems.push(`${RECORD_PATH}: ${k} ${m} covered ${v.covered} is above total ${v.total}`);
      }
    }
  }
  return problems;
}

/** Problems (strings) of the measured record against the recorded one; empty = identical. Both must be valid records. */
export function compareProblems(found, recorded) {
  const problems = [];
  for (const f of Object.keys(found).sort()) {
    if (!(f in recorded)) continue;
    for (const m of METRICS) {
      const a = found[f][m];
      const b = recorded[f][m];
      if (a.covered === b.covered && a.total === b.total) continue;
      const side = a.covered > b.covered ? 'above' : a.covered < b.covered ? 'below' : 'different total than';
      problems.push(`${f} ${m}: found ${a.covered}/${a.total}, ${side} the record ${b.covered}/${b.total}`);
    }
  }
  for (const f of Object.keys(found).sort()) if (!(f in recorded)) problems.push(`${f}: measured but not in the record`);
  for (const f of Object.keys(recorded).sort()) if (!(f in found)) problems.push(`${f}: in the record but not measured`);
  return problems;
}

/**
 * The files whose covered count fell (lines, branches or functions) from <recorded> to <found>, as strings; a rise, a changed
 * total with no fall, and a file new to the record are not drops. `--write` refuses any (docs/TESTING.md, "Coverage drops").
 */
export function dropProblems(found, recorded) {
  const problems = [];
  for (const f of Object.keys(found).sort()) {
    if (!(f in recorded)) continue;
    for (const m of METRICS) {
      const a = found[f][m];
      const b = recorded[f][m];
      if (a.covered < b.covered) problems.push(`${f} ${m}: covered ${a.covered} of ${a.total}, was ${b.covered} of ${b.total}`);
    }
  }
  return problems;
}

/** Everything `--check` verifies: the record's validity, then the comparison. */
export function checkProblems(found, recorded, files) {
  const bad = recordProblems(recorded, files);
  if (bad.length) return bad;
  return compareProblems(found, recorded);
}

function readJson(file) {
  return JSON.parse(readFileSync(file, 'utf8'));
}

if (process.argv[1] && process.argv[1] === fileURLToPath(import.meta.url)) {
  const allowDrop = process.argv.includes('--allow-drop');
  const args = process.argv.slice(2).filter((a) => a !== '--allow-drop');
  const mode = args[0];
  if (mode !== '--check' && mode !== '--write') {
    console.error('usage: node bin/lib/coverage-record.mjs --check|--write [<root>]');
    process.exit(2);
  }
  const root = args[1] ?? join(dirname(fileURLToPath(import.meta.url)), '../..');
  const found = recordFromSummary(readJson(join(root, SUMMARY_PATH)), root);
  const files = coreFiles(root);
  const measured = [];
  for (const f of files) if (!(f in found)) measured.push(`${f}: not measured by this run`);
  for (const f of Object.keys(found)) if (!files.includes(f)) measured.push(`${f}: measured but not a core file`);
  if (measured.length) {
    for (const p of measured) console.error(`coverage record: ${p}`);
    console.error('coverage record: the run must measure every core file and nothing else');
    process.exit(1);
  }
  if (mode === '--write') {
    let previous = null;
    try { previous = readJson(join(root, RECORD_PATH)); } catch (e) { if (e.code !== 'ENOENT') throw e; }
    const drops = previous ? dropProblems(found, previous) : [];
    if (drops.length) {
      for (const d of drops) console.error(`coverage record: DROP ${d}`);
      if (!allowDrop) {
        console.error('coverage record: coverage fell, so the record is not written; restore the tests, or pass --allow-drop and state the reason in the commit (docs/TESTING.md)');
        process.exit(1);
      }
    }
    writeFileSync(join(root, RECORD_PATH), `${JSON.stringify(found, null, 2)}\n`);
    console.log(`coverage record: ${RECORD_PATH} written (${files.length} files)`);
  } else {
    const problems = checkProblems(found, readJson(join(root, RECORD_PATH)), files);
    if (problems.length) {
      for (const p of problems) console.error(`coverage record: ${p}`);
      console.error('coverage record: the run must equal tests/unit/core/coverage.json exactly; after adding or changing tests run `npm run coverage:record` and commit the file (docs/TESTING.md)');
      process.exit(1);
    }
    console.log(`coverage record: ${files.length} files match ${RECORD_PATH}`);
  }
}
