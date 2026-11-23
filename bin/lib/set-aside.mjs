// bin/lib/set-aside.mjs: the uncovered coverage items of a core file that are conversion leftovers, "set aside" by stage 1 of the
// refactoring rule (docs/TESTING.md, "Refactoring a class: the three stages").
//
// It reads the TypeScript syntax tree of a .ts file (the pinned `typescript` package, never regular expressions over lines) and
// finds four shapes JSweet emitted:
//   fieldDefault   the then-block of an `if` with no `else`, in a constructor, whose condition is `this.<id> === undefined` and
//                  whose block is exactly one statement `this.<id> = <expr>;` (the same <id>): JSweet's field initializers
//   dispatch       the condition of an `if` of an overload dispatch chain (`if` / `else if` ... `else throw new Error('invalid
//                  overload')`, as `dispatcherOf` of bin/lib/java-signatures.mjs recognises it), from the `if` keyword to the
//                  then-block, never into a branch body
//   overloadThrow  that final `else throw ...`, from the end of the last then-block (where c8 starts its range) to the throw's end
//   lazyStatic     a `static` method whose name ends in `_$LI$` (a lazy static initializer): the whole method, so its body and
//                  the method itself as a function
// An uncovered item of c8's file coverage (a branch location, a line, a function) is set aside with a kind when its whole range,
// leading and trailing white space ignored, lies inside one range of that kind; every other uncovered item is real.
import { createRequire } from 'node:module';
import { dispatcherOf } from './java-signatures.mjs';

const ts = createRequire(import.meta.url)('typescript');

export const KINDS = ['fieldDefault', 'dispatch', 'lazyStatic', 'overloadThrow'];
const METRIC_ORDER = { branch: 0, line: 1, function: 2 };

/** `this.<id>` -> <id>, else null. */
function thisField(node) {
  return ts.isPropertyAccessExpression(node) && node.expression.kind === ts.SyntaxKind.ThisKeyword && ts.isIdentifier(node.name)
    ? node.name.text : null;
}

/** The nearest function-like node enclosing <node>, or null. */
function enclosingFunction(node) {
  for (let p = node.parent; p; p = p.parent) if (ts.isFunctionLike(p)) return p;
  return null;
}

/** True for `if (this.<id> === undefined) { this.<id> = <expr>; }` (no else) directly in a constructor. */
function isFieldDefault(node) {
  if (!ts.isIfStatement(node) || node.elseStatement) return false;
  const fn = enclosingFunction(node);
  if (!fn || !ts.isConstructorDeclaration(fn)) return false;
  const test = node.expression;
  if (!ts.isBinaryExpression(test) || test.operatorToken.kind !== ts.SyntaxKind.EqualsEqualsEqualsToken) return false;
  const id = thisField(test.left);
  if (!id || !ts.isIdentifier(test.right) || test.right.text !== 'undefined') return false;
  const block = node.thenStatement;
  if (!ts.isBlock(block) || block.statements.length !== 1) return false;
  const st = block.statements[0];
  return ts.isExpressionStatement(st) && ts.isBinaryExpression(st.expression)
    && st.expression.operatorToken.kind === ts.SyntaxKind.EqualsToken && thisField(st.expression.left) === id;
}

function isLazyStatic(node) {
  return ts.isMethodDeclaration(node) && ts.isIdentifier(node.name) && node.name.text.endsWith('_$LI$')
    && (ts.getCombinedModifierFlags(node) & ts.ModifierFlags.Static) !== 0;
}

/** The ranges of the four shapes in <sf>, as {kind, start, end} source offsets (end exclusive). */
export function shapeRanges(sf) {
  const ranges = [];
  const visit = (node) => {
    if (isFieldDefault(node)) {
      ranges.push({ kind: 'fieldDefault', start: node.thenStatement.getStart(sf), end: node.thenStatement.end });
    }
    if (isLazyStatic(node)) ranges.push({ kind: 'lazyStatic', start: node.getStart(sf), end: node.end });
    if (ts.isFunctionLike(node) && node.body && ts.isBlock(node.body)) {
      const branches = dispatcherOf(node.body);
      if (branches) {
        for (const { test } of branches) {
          const ifStatement = test.parent;
          ranges.push({ kind: 'dispatch', start: ifStatement.getStart(sf), end: ifStatement.thenStatement.getStart(sf) });
        }
        const last = branches[branches.length - 1].test.parent;
        ranges.push({ kind: 'overloadThrow', start: last.thenStatement.end, end: last.elseStatement.end });
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return ranges;
}

/**
 * The set-aside items of one file: <sourceText> is the .ts file, <fileCoverage> its entry of c8's coverage-final.json (locations
 * in .ts coordinates: 1-based lines, 0-based columns, a column of -1 read as 0). Counts are of uncovered items only:
 * `branches` per kind, `lines` and `functions` in all; `items` lists each one ({metric, kind, line, column}), sorted by line,
 * column (then branch, line, function).
 */
export function classifyUncovered(sourceText, fileName, fileCoverage) {
  const sf = ts.createSourceFile(fileName, sourceText, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const ranges = shapeRanges(sf);
  const starts = sf.getLineStarts();
  const offset = ({ line, column }) => {
    const i = Math.min(Math.max(line - 1, 0), starts.length - 1);
    let lineEnd = i + 1 < starts.length ? starts[i + 1] : sourceText.length;
    while (lineEnd > starts[i] && (sourceText[lineEnd - 1] === '\n' || sourceText[lineEnd - 1] === '\r')) lineEnd--;
    return Math.min(starts[i] + Math.max(column, 0), lineEnd);
  };
  /** The kind of the shape range that holds <loc> whole (white space at its ends ignored), or null. */
  const kindOf = (loc) => {
    let a = offset(loc.start);
    let b = offset(loc.end);
    while (a < b && /\s/.test(sourceText[a])) a++;
    while (b > a && /\s/.test(sourceText[b - 1])) b--;
    const hit = ranges.find((r) => r.start <= a && b <= r.end);
    return hit ? hit.kind : null;
  };
  const result = { branches: Object.fromEntries(KINDS.map((k) => [k, 0])), lines: 0, functions: 0, items: [] };
  const add = (metric, kind, loc) => {
    if (metric === 'branch') result.branches[kind]++;
    else if (metric === 'line') result.lines++;
    else result.functions++;
    result.items.push({ metric, kind, line: loc.start.line, column: Math.max(loc.start.column, 0) });
  };

  for (const [id, branch] of Object.entries(fileCoverage.branchMap)) {
    branch.locations.forEach((loc, i) => {
      if (fileCoverage.b[id][i] !== 0) return;
      const kind = kindOf(loc);
      if (kind) add('branch', kind, loc);
    });
  }
  // a line, as c8 counts it (istanbul's line coverage): the statements starting on it, uncovered when none of them ran
  const lines = new Map();
  for (const [id, loc] of Object.entries(fileCoverage.statementMap)) {
    const line = loc.start.line;
    if (!lines.has(line)) lines.set(line, []);
    lines.get(line).push({ loc, count: fileCoverage.s[id] });
  }
  for (const statements of lines.values()) {
    if (statements.some((st) => st.count !== 0)) continue;
    const kinds = statements.map((st) => kindOf(st.loc));
    if (kinds[0] && kinds.every((k) => k === kinds[0])) {
      const first = statements.reduce((m, st) => (st.loc.start.column < m.loc.start.column ? st : m));
      add('line', kinds[0], first.loc);
    }
  }
  for (const [id, fn] of Object.entries(fileCoverage.fnMap)) {
    if (fileCoverage.f[id] !== 0) continue;
    const kind = kindOf(fn.loc);
    if (kind) add('function', kind, fn.loc);
  }
  result.items.sort((x, y) => x.line - y.line || x.column - y.column || METRIC_ORDER[x.metric] - METRIC_ORDER[y.metric]);
  return result;
}
