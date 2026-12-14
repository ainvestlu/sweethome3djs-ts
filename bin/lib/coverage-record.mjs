// bin/lib/coverage-record.mjs: the unit-test coverage of the core, recorded per file and compared exactly (docs/TESTING.md).
//
// The record, tests/unit/core/coverage.json, maps each file of the projects (repo-relative path: sh3djs/src/core/**/*.ts, `types/`
// excluded, the converted page files and the bridges project's sh3djs/src/bridges/*.ts; every one listed) to {lines, branches, functions, setAside, emitted}: lines, branches and functions each {covered, total},
// what `npm test` measured (c8's .coverage/coverage-summary.json). Lines alone would not do: c8 counts comment-only and
// type-only lines as covered, so a file whose code never runs can still show a high line percentage; the function counts show
// it. setAside is {branches: {fieldDefault, dispatch, lazyStatic, overloadThrow}, lines, functions}: how many of the uncovered
// items are conversion leftovers (bin/lib/set-aside.mjs, from c8's .coverage/coverage-final.json and the .ts source), which
// give each file its refactoring stage (stageOf; docs/TESTING.md, "Refactoring a class: the three stages"). emitted is
// {superReturn, namespaceMerge}: how many uncovered branches are tsc's own ES5 output that no call can run (set-aside.mjs;
// refined 2026-11-25, Ruling H), recorded apart from the leftovers because no stage removes them. leftovers is
// {dispatchChain, lazyStatic, fieldDefault}: how many JSweet leftovers are still in the source, covered or not (a field-default
// guard that ran both ways apart; set-aside.mjs, refined 2026-11-25, Ruling U): stage 2 needs them removed, not only covered.
//
// Usage (run by npm test and `npm run coverage:record`, after c8 wrote the summary and coverage-final.json):
//   node bin/lib/coverage-record.mjs --check [<root>]   compare the summary under <root> with <root>'s record; exit 1 on any
//                                                       difference, above or below, naming the file and found vs recorded, and
//                                                       on any file of <root>'s sh3djs/strict-files.json below stage 2
//   node bin/lib/coverage-record.mjs --write [<root>] [--allow-drop]
//                                                       write the record from the summary (`npm run coverage:record`); lists every
//                                                       file whose covered count fell and exits 1 without writing, unless --allow-drop
// <root> defaults to the repo root. The set-aside counts need the Java shapes of the dispatchers (dispatchShapes of
// bin/lib/java-signatures.mjs), read from the git history of $RENDER_JAVA_GIT, default <root> (bin/check-build runs npm test
// in a copy without .git and points it at the repository).
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname, relative, sep, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import { uncoveredItems, KINDS, EMITTED_KINDS, LEFTOVER_KINDS } from './set-aside.mjs';
import { dispatchShapes } from './java-signatures.mjs';
import { coreFiles, logicFiles, projectFiles, readList } from './core-files.mjs';

export { coreFiles, logicFiles, projectFiles };

export const RECORD_PATH = 'tests/unit/core/coverage.json';
export const SUMMARY_PATH = '.coverage/coverage-summary.json';
export const FINAL_PATH = '.coverage/coverage-final.json';
export const METRICS = ['lines', 'branches', 'functions'];
const ENTRY_KEYS = [...METRICS, 'setAside', 'emitted', 'leftovers'];
const SET_ASIDE_KEYS = ['branches', 'lines', 'functions'];

/**
 * The record measured by a c8 json-summary under <root>: its absolute keys become repo-relative, sorted; each file keeps
 * lines, branches and functions as {covered, total}, and setAside from classifyUncovered on the file's entry of c8's
 * coverage-final.json (<finalCoverage>, same absolute keys), and emitted and leftovers from the same call, its source (<readSource>(absolute path)) and the Java shapes of its
 * dispatchers (<shapesOf>(repo-relative path), see classifyUncovered). Throws when a key is outside <root>, a metric is missing
 * or the file has no entry in <finalCoverage>.
 */
export function recordFromSummary(summary, root, finalCoverage, readSource = (file) => readFileSync(file, 'utf8'), shapesOf = null) {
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
    const fileCoverage = finalCoverage[key];
    if (typeof fileCoverage !== 'object' || fileCoverage === null) throw new Error(`coverage-final.json has no entry for ${rel}`);
    const aside = uncoveredItems(readSource(key), rel, fileCoverage, shapesOf);
    entry.setAside = { branches: aside.branches, lines: aside.lines, functions: aside.functions };
    entry.emitted = aside.emitted;
    entry.leftovers = aside.leftovers;
    record[rel] = entry;
  }
  return record;
}

const isCount = (n) => Number.isInteger(n) && n >= 0;
const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
const sameKeys = (v, keys) => Object.keys(v).sort().join(',') === [...keys].sort().join(',');

/** The set-aside count of <entry> for <metric>: the sum of the four kinds for branches. */
export function setAsideOf(entry, metric) {
  const a = entry.setAside[metric];
  return metric === 'branches' ? KINDS.reduce((sum, k) => sum + a[k], 0) : a;
}

/** The emitted count of <entry> for <metric>: the sum of the emitted kinds for branches, 0 for lines and functions. */
export function emittedOf(entry, metric) {
  return metric === 'branches' ? EMITTED_KINDS.reduce((sum, k) => sum + entry.emitted[k], 0) : 0;
}

/** The number of leftovers still in the source of <entry>: the sum of its leftovers counts. */
export function leftoversOf(entry) {
  return LEFTOVER_KINDS.reduce((sum, k) => sum + entry.leftovers[k], 0);
}

/**
 * The refactoring stage a valid record entry allows (docs/TESTING.md, "Refactoring a class: the three stages"): 2 when nothing
 * is set aside, no leftover is left in the source and lines, branches and functions are all at 100 %, the emitted branches apart;
 * 1 when, for each metric, covered + set aside + emitted = total and something is set aside or a leftover is still in the source
 * (covered, it sets nothing aside, yet stage 2 must remove it); 0 otherwise (stage 1 not reached).
 */
export function stageOf(entry) {
  const aside = METRICS.map((m) => setAsideOf(entry, m));
  const full = METRICS.every((m, i) => entry[m].covered + aside[i] + emittedOf(entry, m) === entry[m].total);
  if (!full) return 0;
  return aside.some((n) => n > 0) || leftoversOf(entry) > 0 ? 1 : 2;
}

/** Problems (strings) of an entry's setAside, given its validated covered/total counts. */
function setAsideProblems(k, entry) {
  const a = entry.setAside;
  const where = `${RECORD_PATH}: ${k} setAside`;
  if (!isObject(a) || !sameKeys(a, SET_ASIDE_KEYS)) return [`${where} must have exactly the keys ${SET_ASIDE_KEYS.join(', ')}`];
  if (!isObject(a.branches) || !sameKeys(a.branches, KINDS)) return [`${where}.branches must have exactly the keys ${KINDS.join(', ')}`];
  const problems = [];
  for (const kind of KINDS) {
    if (!isCount(a.branches[kind])) problems.push(`${where}.branches.${kind} must be a non-negative integer, it is ${JSON.stringify(a.branches[kind])}`);
  }
  for (const m of ['lines', 'functions']) {
    if (!isCount(a[m])) problems.push(`${where}.${m} must be a non-negative integer, it is ${JSON.stringify(a[m])}`);
  }
  if (problems.length) return problems;
  for (const m of METRICS) {
    const v = entry[m];
    if (!isObject(v) || !isCount(v.covered) || !isCount(v.total) || v.covered > v.total) continue;
    const n = setAsideOf(entry, m);
    if (v.covered + n > v.total) problems.push(`${where}: ${m} covered ${v.covered} + set aside ${n} is above total ${v.total}`);
  }
  return problems;
}

/** Problems (strings) of an entry's emitted counts, given its validated covered/total counts and setAside. */
function emittedProblems(k, entry) {
  const e = entry.emitted;
  const where = `${RECORD_PATH}: ${k} emitted`;
  if (!isObject(e) || !sameKeys(e, EMITTED_KINDS)) return [`${where} must have exactly the keys ${EMITTED_KINDS.join(', ')}`];
  const problems = [];
  for (const kind of EMITTED_KINDS) {
    if (!isCount(e[kind])) problems.push(`${where}.${kind} must be a non-negative integer, it is ${JSON.stringify(e[kind])}`);
  }
  if (problems.length) return problems;
  const v = entry.branches;
  if (!isObject(v) || !isCount(v.covered) || !isCount(v.total) || v.covered > v.total) return problems;
  if (setAsideProblems(k, entry).length) return problems;
  const aside = setAsideOf(entry, 'branches');
  const n = emittedOf(entry, 'branches');
  if (v.covered + aside + n > v.total) {
    problems.push(`${where}: branches covered ${v.covered} + set aside ${aside} + emitted ${n} is above total ${v.total}`);
  }
  return problems;
}

/** Problems (strings) of an entry's leftovers counts. */
function leftoversProblems(k, entry) {
  const v = entry.leftovers;
  const where = `${RECORD_PATH}: ${k} leftovers`;
  if (!isObject(v) || !sameKeys(v, LEFTOVER_KINDS)) return [`${where} must have exactly the keys ${LEFTOVER_KINDS.join(', ')}`];
  return LEFTOVER_KINDS.filter((kind) => !isCount(v[kind]))
    .map((kind) => `${where}.${kind} must be a non-negative integer, it is ${JSON.stringify(v[kind])}`);
}

/**
 * Problems (strings) of the record itself: an object keyed by exactly the core files (<files>), each exactly
 * {lines, branches, functions, setAside, emitted, leftovers}, the first three exactly {covered, total}, non-negative integers, covered <= total;
 * setAside exactly {branches: {fieldDefault, dispatch, lazyStatic, overloadThrow}, lines, functions}, non-negative integers,
 * covered + set aside <= total for each metric; emitted exactly {superReturn, namespaceMerge}, non-negative integers, branches
 * covered + set aside + emitted <= total; leftovers exactly {dispatchChain, lazyStatic, fieldDefault}, non-negative integers.
 */
export function recordProblems(record, files) {
  if (typeof record !== 'object' || record === null || Array.isArray(record)) {
    return [`${RECORD_PATH} must be an object keyed by core file`];
  }
  const problems = [];
  const keys = Object.keys(record);
  for (const f of files) if (!(f in record)) problems.push(`${RECORD_PATH}: missing ${f}`);
  for (const k of keys) if (!files.includes(k)) problems.push(`${RECORD_PATH}: ${k} is not a file of a project`);
  if (keys.join('\n') !== [...keys].sort().join('\n')) problems.push(`${RECORD_PATH}: keys must be sorted`);
  for (const k of keys) {
    const entry = record[k];
    if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) {
      problems.push(`${RECORD_PATH}: ${k} must be an object with exactly ${ENTRY_KEYS.join(', ')}`);
      continue;
    }
    if (!sameKeys(entry, ENTRY_KEYS)) {
      problems.push(`${RECORD_PATH}: ${k} must have exactly the keys ${ENTRY_KEYS.join(', ')}`);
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
    if ('setAside' in entry) problems.push(...setAsideProblems(k, entry));
    if ('emitted' in entry && 'setAside' in entry) problems.push(...emittedProblems(k, entry));
    if ('leftovers' in entry) problems.push(...leftoversProblems(k, entry));
  }
  return problems;
}

/**
 * A shapesOf callback for classifyUncovered over the tree <root>: dispatchShapes, computed once, when a file first needs it,
 * with the Java from the history of <git>.
 */
export function treeShapes(root, git = root) {
  let all = null;
  return (rel) => {
    if (all === null) all = dispatchShapes({ tree: root, git });
    return all.get(rel) || null;
  };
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
    const counts = (e) => [...KINDS.map((kind) => [`setAside.branches.${kind}`, e.setAside.branches[kind]]),
      ['setAside.lines', e.setAside.lines], ['setAside.functions', e.setAside.functions],
      ...EMITTED_KINDS.map((kind) => [`emitted.${kind}`, e.emitted[kind]]),
      ...LEFTOVER_KINDS.map((kind) => [`leftovers.${kind}`, e.leftovers[kind]])];
    const was = new Map(counts(recorded[f]));
    for (const [name, n] of counts(found[f])) {
      if (n !== was.get(name)) problems.push(`${f} ${name}: found ${n}, the record ${was.get(name)}`);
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

/**
 * The files of the strict list <strict> (sh3djs/strict-files.json) whose entry of <record> is below stage 2: a file goes on the
 * list in the stage 3 commit and never leaves it, so it must stay at stage 2 or above (docs/TESTING.md, "Refactoring a class: the
 * three stages"); a listed file the record does not hold is left to the other checks.
 */
export function strictStageProblems(record, strict) {
  return strict.filter((f) => f in record && stageOf(record[f]) < 2)
    .map((f) => `${f}: on the strict list but at stage ${stageOf(record[f])}`);
}

/** Everything `--check` verifies: the record's validity, then the comparison, then the stage of each file of the strict list <strict>. */
export function checkProblems(found, recorded, files, strict = []) {
  const bad = recordProblems(recorded, files);
  if (bad.length) return bad;
  return [...compareProblems(found, recorded), ...strictStageProblems(found, strict)];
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
  const found = recordFromSummary(readJson(join(root, SUMMARY_PATH)), root, readJson(join(root, FINAL_PATH)), undefined,
    treeShapes(root, process.env.RENDER_JAVA_GIT || root));
  const files = projectFiles(root).map((p) => p.path);
  const measured = [];
  for (const f of files) if (!(f in found)) measured.push(`${f}: not measured by this run`);
  for (const f of Object.keys(found)) if (!files.includes(f)) measured.push(`${f}: measured but not a file of a project`);
  if (measured.length) {
    for (const p of measured) console.error(`coverage record: ${p}`);
    console.error('coverage record: the run must measure every file of the bridges and logic projects and nothing else');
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
    let strict;
    try { strict = readList(root); } catch (e) {
      console.error(`coverage record: ${e.message}`);
      process.exit(1);
    }
    let recorded;
    try { recorded = readJson(join(root, RECORD_PATH)); } catch (e) {
      if (e.code !== 'ENOENT') throw e;
      console.error(`coverage record: ${RECORD_PATH} is missing under ${root}: run \`npm run coverage:record\` and commit it (docs/TESTING.md)`);
      process.exit(1);
    }
    const problems = checkProblems(found, recorded, files, strict);
    if (problems.length) {
      for (const p of problems) console.error(`coverage record: ${p}`);
      console.error('coverage record: the run must equal tests/unit/core/coverage.json exactly; after adding or changing tests run `npm run coverage:record` and commit the file (docs/TESTING.md)');
      process.exit(1);
    }
    console.log(`coverage record: ${files.length} files match ${RECORD_PATH}`);
  }
}
