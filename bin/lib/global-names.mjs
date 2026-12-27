// bin/lib/global-names.mjs: the top-level names of the shipped scripts. The page's scripts (and the worker's) share one global scope, so a name two of them
// declare is one binding: the second script silently replaces the first's. esbuild --keep-names (defect 628) adds a pair of one-letter helpers to the top
// of each compiled script, chosen for that file alone, which the script calls after it has loaded; a rebuild could give two scripts the same letter.
// build-dist.mjs refuses such a collision (`sharedNameProblems`), and a script that reads or writes one of those helpers' names as an undeclared global
// (an implicit global: `i = 0` with no `var`), which would replace the helper and make every later call into its script throw (`implicitGlobalProblems`,
// ruling P3b-T8-2); tests/unit/global-names.test.mjs reads the shipped scripts.
import { createRequire } from 'node:module';

const ts = createRequire(import.meta.url)('typescript');

/** The helper tsc writes at the top of every compiled script that needs it (the ES5 target): one definition each, the same text in every script. No other helper occurs in the shipped scripts. */
export const SHARED_HELPERS = ['__extends'];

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

/** The two names esbuild --keep-names gives the helpers it writes at the top of a script (`var X=Object.defineProperty;var Y=(`), or [] when the script has none. */
export function keepNamesHelpers(text) {
  const m = /^(?:"use strict";)?var ([\w$]+)=Object\.defineProperty;var ([\w$]+)=\(/m.exec(text);
  return m ? [m[1], m[2]] : [];
}

const bindingNames = (name, into) => {
  if (ts.isIdentifier(name)) into.add(name.text);
  else for (const e of name.elements) if (ts.isBindingElement(e)) bindingNames(e.name, into);
  return into;
};

/** The names declared directly among `statements` with block scope: let, const, class and function declarations (var is `hoistedNames`'s). */
function lexicalNames(statements) {
  const names = new Set();
  for (const s of statements) {
    if (ts.isVariableStatement(s) && (s.declarationList.flags & ts.NodeFlags.BlockScoped) !== 0) {
      for (const d of s.declarationList.declarations) bindingNames(d.name, names);
    } else if ((ts.isFunctionDeclaration(s) || ts.isClassDeclaration(s)) && s.name) {
      names.add(s.name.text);
    }
  }
  return names;
}

/** The `var` names under `node`, not those inside a function inside it (var hoists to its function). */
function hoistedNames(node, names = new Set()) {
  ts.forEachChild(node, (c) => {
    if (ts.isVariableDeclarationList(c) && (c.flags & ts.NodeFlags.BlockScoped) === 0) for (const d of c.declarations) bindingNames(d.name, names);
    if (!ts.isFunctionLike(c)) hoistedNames(c, names);
  });
  return names;
}

/** The names a node declares for what is inside it, or null when it opens no scope. */
function scopeNames(n) {
  if (ts.isSourceFile(n)) return new Set([...hoistedNames(n), ...lexicalNames(n.statements)]);
  if (ts.isFunctionLike(n)) {
    const names = new Set();
    for (const p of n.parameters) bindingNames(p.name, names);
    if (ts.isFunctionExpression(n) && n.name) names.add(n.name.text);
    if (n.body && ts.isBlock(n.body)) {
      hoistedNames(n.body, names);
      for (const l of lexicalNames(n.body.statements)) names.add(l);
    }
    return names;
  }
  if (ts.isBlock(n)) return lexicalNames(n.statements);
  if (ts.isCaseBlock(n)) return lexicalNames(n.clauses.flatMap((c) => [...c.statements]));
  if ((ts.isForStatement(n) || ts.isForInStatement(n) || ts.isForOfStatement(n)) && n.initializer && ts.isVariableDeclarationList(n.initializer)) {
    return (n.initializer.flags & ts.NodeFlags.BlockScoped) !== 0 ? new Set(n.initializer.declarations.flatMap((d) => [...bindingNames(d.name, new Set())])) : null;
  }
  if (ts.isCatchClause(n)) return n.variableDeclaration ? bindingNames(n.variableDeclaration.name, new Set()) : null;
  if (ts.isClassExpression(n) && n.name) return new Set([n.name.text]);
  return null;
}

/** True when the identifier is a variable being read or written, not a declaration, a property name or a label. */
function isVariableUse(n) {
  const p = n.parent;
  if (ts.isPropertyAccessExpression(p) && p.name === n) return false;
  if ((ts.isPropertyAssignment(p) || ts.isMethodDeclaration(p) || ts.isPropertyDeclaration(p) || ts.isGetAccessor(p) || ts.isSetAccessor(p) || ts.isEnumMember(p)) && p.name === n) return false;
  if ((ts.isVariableDeclaration(p) || ts.isFunctionDeclaration(p) || ts.isFunctionExpression(p) || ts.isClassDeclaration(p) || ts.isClassExpression(p) || ts.isParameter(p)) && p.name === n) return false;
  if (ts.isBindingElement(p) && (p.name === n || p.propertyName === n)) return false;
  if ((ts.isLabeledStatement(p) || ts.isBreakOrContinueStatement(p)) && p.label === n) return false;
  return !ts.isMetaProperty(p);
}

/** The names a script reads or writes as an undeclared identifier: not declared at its top level, nor by any function, block, loop or catch around the use. */
export function freeIdentifiers(text) {
  const free = new Set();
  const visit = (n, scopes) => {
    const names = scopeNames(n);
    const inner = names === null ? scopes : [...scopes, names];
    if (ts.isIdentifier(n) && isVariableUse(n) && n.text !== 'arguments' && !inner.some((s) => s.has(n.text))) free.add(n.text);
    ts.forEachChild(n, (c) => visit(c, inner));
  };
  visit(ts.createSourceFile('script.js', text, ts.ScriptTarget.ES2020, true, ts.ScriptKind.JS), []);
  return free;
}

/**
 * The problems of scripts that share one global scope: a script that reads or writes, as an undeclared identifier (an implicit global, `i = 0` without `var`), a
 * name that another of them gave a --keep-names helper. A script that has no `var` of its own for it would bind to the helper (load order aside, the assignment
 * replaces it), and every later call into the helper's script would throw. `scripts` is a list of `{ name, text }`.
 */
export function implicitGlobalProblems(scripts, scope) {
  const problems = [];
  for (const reader of scripts) {
    const free = freeIdentifiers(reader.text);
    for (const owner of scripts) {
      if (owner === reader) continue;
      for (const helper of keepNamesHelpers(owner.text)) {
        if (free.has(helper)) {
          problems.push(`${scope}: ${reader.name} reads or writes \`${helper}\` without declaring it, which is a helper of ${owner.name} (esbuild --keep-names names it for that script alone: an implicit global of that name replaces it)`);
        }
      }
    }
  }
  return problems;
}
