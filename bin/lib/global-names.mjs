// bin/lib/global-names.mjs: the top-level names of the shipped scripts. The page's scripts (and the worker's) share one global scope, so a name two of them
// declare is one binding: the second script silently replaces the first's. esbuild --keep-names (defect 628) adds a pair of one-letter helpers to the top
// of each compiled script, chosen for that file alone, which the script calls after it has loaded; a rebuild could give two scripts the same letter.
// build-dist.mjs refuses such a collision (`sharedNameProblems`), and tests/unit/global-names.test.mjs reads the shipped scripts.
import { createRequire } from 'node:module';

const ts = createRequire(import.meta.url)('typescript');

/** The helpers tsc writes at the top of every compiled script that needs them (the ES5 target): one definition each, the same text in every script. */
export const SHARED_HELPERS = ['__extends', '__assign', '__spreadArray', '__values', '__read', '__generator', '__awaiter', '__rest', '__decorate', '__param', '__metadata'];

/** The names a script declares at its top level: `var`, `let`, `const`, function and class declarations (a comma chain included). */
export function topLevelNames(text) {
  const sf = ts.createSourceFile('script.js', text, ts.ScriptTarget.ES2020, true, ts.ScriptKind.JS);
  const names = [];
  for (const s of sf.statements) {
    if (ts.isVariableStatement(s)) {
      for (const d of s.declarationList.declarations) if (ts.isIdentifier(d.name)) names.push(d.name.text);
    } else if ((ts.isFunctionDeclaration(s) || ts.isClassDeclaration(s)) && s.name) {
      names.push(s.name.text);
    }
  }
  return names;
}

/**
 * The problems of scripts that share one global scope: a name declared at the top level of two of them, unless it is one of `allowed` (the helpers of tsc, whose
 * definitions are the same everywhere). `scripts` is a list of `{ name, text }`, in load order.
 */
export function sharedNameProblems(scripts, scope, allowed = SHARED_HELPERS) {
  const seen = new Map();
  const problems = [];
  for (const { name, text } of scripts) {
    for (const declared of new Set(topLevelNames(text))) {
      if (allowed.includes(declared)) continue;
      if (seen.has(declared)) {
        problems.push(`${scope}: ${name} declares the top-level name \`${declared}\`, which ${seen.get(declared)} declares too (one global scope: the later script replaces the earlier one's)`);
      } else {
        seen.set(declared, name);
      }
    }
  }
  return problems;
}
