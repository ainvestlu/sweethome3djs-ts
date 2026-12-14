// bin/lib/refactor-status.mjs: the refactoring stage of each model, io (ruling P5-B) and viewcontroller (V1-C) file, from the
// coverage record (docs/TESTING.md, "Refactoring a class: the three stages").
//
// Usage (npm run refactor:status [-- --file <path>]):
//   node bin/lib/refactor-status.mjs                 for each sh3djs/src/core/model/*.ts, then each io/*.ts, then each viewcontroller/*.ts, then each page file sh3djs/src/*.ts (the converted page logic of the page-code wave), of
//                                                    tests/unit/core/coverage.json, its stage (stageOf) and, per metric,
//                                                    covered/total and the set-aside count, then the emitted branches (tsc's ES5
//                                                    output no call runs, recorded apart) and the leftovers still in the source
//                                                    (covered or not: stage 2 removes them); a summary line per directory
//   (stage 3 = stage 2 and listed in sh3djs/strict-files.json)
//   node bin/lib/refactor-status.mjs --file <path>   the set-aside and emitted items of that core file (`line:column kind metric`),
//                                                    the leftovers still in its source (`line:column leftover kind`),
//                                                    then its real uncovered items (`line:column real metric`: what stage 1 must
//                                                    still cover; lines, branches and functions neither set aside nor emitted), classified
//                                                    from the last run's .coverage/coverage-final.json (run `npm test` first)
//                                                    and the Java shapes of the dispatchers (a few seconds: the audit runs)
// Exit 0; 2 on a usage error or a missing input.
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { RECORD_PATH, FINAL_PATH, METRICS, stageOf, setAsideOf, emittedOf, leftoversOf, treeShapes } from './coverage-record.mjs';
import { readList } from './strict-check.mjs';
import { uncoveredItems, KINDS, EMITTED_KINDS, LEFTOVER_KINDS } from './set-aside.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
function fail(message) {
  console.error(`refactor-status: ${message}`);
  process.exit(2);
}

/** The directories whose files the three stages take, each with the name its summary line gives (ruling P5-B: io beside model; V1-C: viewcontroller; P1-X1: the page files of sh3djs/src/ and its subfolders, core/ and bridges/ apart; P3-T2: the bridges project). */
export const STAGED_DIRECTORIES = [['sh3djs/src/core/model/', 'model'], ['sh3djs/src/core/io/', 'io'],
  ['sh3djs/src/core/viewcontroller/', 'viewcontroller'], ['sh3djs/src/bridges/', 'bridges'], ['sh3djs/src/', 'page']];

/**
 * The lines the stage table prints for <record> (the coverage record) and <strictPaths> (the paths of sh3djs/strict-files.json):
 * for each directory of STAGED_DIRECTORIES, a header, one line per file of the directory itself, or for `page` also of its subfolders (in the record's order) and a
 * summary line with the count of each stage, the set-aside branches, the emitted branches and the leftovers; an empty line
 * between two directories.
 */
export function statusLines(record, strictPaths) {
  const strict = new Set(strictPaths);
  const cell = 18;
  const lines = [];
  for (const [directory, name] of STAGED_DIRECTORIES) {
    const files = Object.keys(record).filter((f) => f.startsWith(directory) && f.endsWith('.ts') && (name === 'page' ? !f.startsWith('sh3djs/src/core/') && !f.startsWith('sh3djs/src/bridges/') : !f.slice(directory.length).includes('/')));
    const stages = [0, 0, 0, 0];
    const width = Math.max(...files.map((f) => f.length - directory.length));
    if (lines.length > 0) lines.push('');
    lines.push(`${'file'.padEnd(width)}  stage  ${METRICS.map((m) => m.padEnd(cell)).join('')}emitted  leftovers  (covered/total +set aside)`);
    for (const f of files) {
      const entry = record[f];
      // stage 3: stage 2 and on the strict list (sh3djs/strict-files.json; stageOf itself stays 0-2)
      const stage = stageOf(entry) === 2 && strict.has(f) ? 3 : stageOf(entry);
      stages[stage]++;
      const cells = METRICS.map((m) => `${entry[m].covered}/${entry[m].total} +${setAsideOf(entry, m)}`);
      lines.push(`${f.slice(directory.length).padEnd(width)}  ${String(stage).padEnd(5)}  ${cells.map((c) => c.padEnd(cell)).join('')}`
        + `${String(emittedOf(entry, 'branches')).padEnd(9)}${leftoversOf(entry)}`);
    }
    const kinds = Object.fromEntries(KINDS.map((k) => [k, files.reduce((n, f) => n + record[f].setAside.branches[k], 0)]));
    const emitted = Object.fromEntries(EMITTED_KINDS.map((k) => [k, files.reduce((n, f) => n + record[f].emitted[k], 0)]));
    const leftovers = Object.fromEntries(LEFTOVER_KINDS.map((k) => [k, files.reduce((n, f) => n + record[f].leftovers[k], 0)]));
    lines.push(`${files.length} ${name} files: stage 0 ${stages[0]}, stage 1 ${stages[1]}, stage 2 ${stages[2]}, stage 3 ${stages[3]}; `
      + 'set-aside branches: ' + KINDS.map((k) => `${k} ${kinds[k]}`).join(', ')
      + '; emitted branches: ' + EMITTED_KINDS.map((k) => `${k} ${emitted[k]}`).join(', ')
      + '; leftovers in the source: ' + LEFTOVER_KINDS.map((k) => `${k} ${leftovers[k]}`).join(', '));
  }
  return lines;
}

function status() {
  const record = JSON.parse(readFileSync(join(ROOT, RECORD_PATH), 'utf8'));
  for (const line of statusLines(record, readList(ROOT))) console.log(line);
}

function items(path) {
  const abs = resolve(ROOT, path);
  const rel = relative(ROOT, abs).split(sep).join('/');
  const finalPath = join(ROOT, FINAL_PATH);
  if (!existsSync(finalPath)) fail(`${FINAL_PATH} is missing: run npm test first`);
  const final = JSON.parse(readFileSync(finalPath, 'utf8'));
  const fileCoverage = final[abs];
  if (!fileCoverage) fail(`${rel} is not measured by the last run (${FINAL_PATH})`);
  for (const line of fileReport(readFileSync(abs, 'utf8'), rel, fileCoverage, treeShapes(ROOT))) console.log(line);
}

/**
 * The lines `--file` prints for one core file (<sourceText>, its repo-relative path <rel>, its entry of coverage-final.json and the
 * shapesOf callback of classifyUncovered): each set-aside or emitted item `line:column kind metric`, then each real uncovered item
 * `line:column real metric`, then each leftover still in the source `line:column leftover kind`, then a summary line with the counts.
 */
export function fileReport(sourceText, rel, fileCoverage, shapesOf = null) {
  const result = uncoveredItems(sourceText, rel, fileCoverage, shapesOf);
  const emitted = EMITTED_KINDS.reduce((n, k) => n + result.emitted[k], 0);
  const realCount = (metric) => result.real.filter((i) => i.metric === metric).length;
  return [
    ...result.items.map((i) => `${i.line}:${i.column} ${i.kind} ${i.metric}`),
    ...result.real.map((i) => `${i.line}:${i.column} real ${i.metric}`),
    ...result.leftoverItems.map((i) => `${i.line}:${i.column} leftover ${i.kind}`),
    `${rel}: ${result.items.length - emitted} set aside (branches: ${KINDS.map((k) => `${k} ${result.branches[k]}`).join(', ')}; `
      + `lines ${result.lines}; functions ${result.functions}); ${emitted} emitted (${EMITTED_KINDS.map((k) => `${k} ${result.emitted[k]}`).join(', ')}); `
      + `${result.real.length} real (branches ${realCount('branch')}, lines ${realCount('line')}, functions ${realCount('function')}); `
      + `${result.leftoverItems.length} leftovers in the source (${LEFTOVER_KINDS.map((k) => `${k} ${result.leftovers[k]}`).join(', ')})`,
  ];
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length === 0) status();
  else if (args[0] === '--file' && args.length === 2) items(args[1]);
  else fail('usage: node bin/lib/refactor-status.mjs [--file <path>]');
}
