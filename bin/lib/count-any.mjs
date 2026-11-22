// bin/lib/count-any.mjs: the typing debt of the core, measured and ratcheted (docs/TYPING.md).
//
// Counts, with the TypeScript compiler API of the repo's own `typescript` (so comments, strings, identifiers such as
// `company` or `anyway`, `as any`, `<any>`, `any[]` and `any` as a type argument are handled exactly):
//   - `any` type keywords, and
//   - the suppression directives `@ts-expect-error`, `@ts-ignore` and `@ts-nocheck` written in comments,
// over sh3djs/src/core/**/*.ts, excluding sh3djs/src/core/types/ (declaration files).
//
// Usage:
//   node bin/lib/count-any.mjs [<root>]            print the measured counts as JSON ({any, tsExpectError, tsIgnore, tsNoCheck})
//   node bin/lib/count-any.mjs --check [<root>]    compare them with <root>/sh3djs/typing-debt.json; exit 1 when any or
//                                                  @ts-expect-error differs from its recorded number (above or below), or any @ts-ignore / @ts-nocheck exists
// <root> defaults to the repo root.
import { createRequire } from 'node:module';
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ts = createRequire(import.meta.url)('typescript');

const DIRECTIVE = /(?:^|\n)[ \t]*(?:\/\/\/?|\/\*+|\*)?[ \t]*@ts-(expect-error|ignore|nocheck)\b/;

function parse(text) {
  return ts.createSourceFile('x.ts', text, ts.ScriptTarget.ES5, true, ts.ScriptKind.TS);
}

/** Number of `any` type keywords in the TypeScript source text. */
export function countAny(text) {
  let n = 0;
  (function walk(node) {
    if (node.kind === ts.SyntaxKind.AnyKeyword) n++;
    ts.forEachChild(node, walk);
  })(parse(text));
  return n;
}

/** Directives written in the comments of the source text: {tsExpectError, tsIgnore, tsNoCheck}. */
export function countDirectives(text) {
  const counts = { tsExpectError: 0, tsIgnore: 0, tsNoCheck: 0 };
  const seen = new Set();
  const take = (ranges) => {
    for (const r of ranges ?? []) {
      if (seen.has(r.pos)) continue;
      seen.add(r.pos);
      const m = DIRECTIVE.exec(text.slice(r.pos, r.end));
      if (!m) continue;
      if (m[1] === 'expect-error') counts.tsExpectError++;
      else if (m[1] === 'ignore') counts.tsIgnore++;
      else counts.tsNoCheck++;
    }
  };
  (function walk(node) {
    // every token (children included) carries its own leading and trailing trivia
    take(ts.getLeadingCommentRanges(text, node.getFullStart()));
    take(ts.getTrailingCommentRanges(text, node.end));
    for (const child of node.getChildren()) walk(child);
  })(parse(text));
  return counts;
}

function coreFiles(dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name !== 'types') out.push(...coreFiles(p));
    } else if (e.name.endsWith('.ts') && !e.name.endsWith('.d.ts')) out.push(p);
  }
  return out.sort();
}

/** Measure the core under <root>: totals and the per-file lines naming the directives. */
export function measure(root) {
  const total = { any: 0, tsExpectError: 0, tsIgnore: 0, tsNoCheck: 0 };
  const where = [];
  for (const f of coreFiles(join(root, 'sh3djs/src/core'))) {
    const text = readFileSync(f, 'latin1');
    const d = countDirectives(text);
    total.any += countAny(text);
    total.tsExpectError += d.tsExpectError;
    total.tsIgnore += d.tsIgnore;
    total.tsNoCheck += d.tsNoCheck;
    if (d.tsIgnore || d.tsNoCheck) where.push(relative(root, f));
  }
  return { total, where };
}

/** Problems (strings) of the record itself: it must be exactly {any, tsExpectError}, each a non-negative integer. */
export function recordProblems(recorded) {
  if (typeof recorded !== 'object' || recorded === null || Array.isArray(recorded)) {
    return ['sh3djs/typing-debt.json must be an object with exactly the keys "any" and "tsExpectError"'];
  }
  const problems = [];
  const keys = Object.keys(recorded).sort();
  if (keys.join(',') !== 'any,tsExpectError') {
    problems.push(`sh3djs/typing-debt.json must have exactly the keys "any" and "tsExpectError", it has: ${keys.length ? keys.join(', ') : '(none)'}`);
  }
  for (const k of ['any', 'tsExpectError']) {
    if (k in recorded && !(Number.isInteger(recorded[k]) && recorded[k] >= 0)) {
      problems.push(`sh3djs/typing-debt.json: "${k}" must be a non-negative integer, it is ${JSON.stringify(recorded[k])}`);
    }
  }
  return problems;
}

/** Problems (strings) of the measured counts against the recorded ones; empty = the ratchet holds. */
export function ratchetProblems(total, recorded, where = []) {
  const bad = recordProblems(recorded);
  if (bad.length) return bad;
  const problems = [];
  const exact = (label, found, allowed) => {
    if (found > allowed) problems.push(`${label}: found ${found}, allowed ${allowed}`);
    else if (found < allowed) problems.push(`${label}: found ${found}, below the record ${allowed}: lower sh3djs/typing-debt.json to ${found} in the same commit`);
  };
  exact('any', total.any, recorded.any);
  exact('@ts-expect-error', total.tsExpectError, recorded.tsExpectError);
  if (total.tsIgnore > 0) problems.push(`@ts-ignore: found ${total.tsIgnore}, allowed 0 (${where.join(', ')})`);
  if (total.tsNoCheck > 0) problems.push(`@ts-nocheck: found ${total.tsNoCheck}, allowed 0 (${where.join(', ')})`);
  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const check = args[0] === '--check';
  const root = args.filter((a) => a !== '--check')[0] ?? join(dirname(fileURLToPath(import.meta.url)), '../..');
  const { total, where } = measure(root);
  if (!check) {
    console.log(JSON.stringify(total));
  } else {
    const recorded = JSON.parse(readFileSync(join(root, 'sh3djs/typing-debt.json'), 'utf8'));
    const problems = ratchetProblems(total, recorded, where);
    if (problems.length) {
      for (const p of problems) console.error(`typing ratchet: ${p}`);
      console.error('typing ratchet: the counts must equal sh3djs/typing-debt.json: never gain an `any` or directive, and lower the record in the commit that removes some (docs/TYPING.md)');
      process.exit(1);
    }
    console.log(`typing ratchet: any ${total.any}/${recorded.any}, @ts-expect-error ${total.tsExpectError}/${recorded.tsExpectError}, @ts-ignore ${total.tsIgnore}, @ts-nocheck ${total.tsNoCheck}`);
  }
}
