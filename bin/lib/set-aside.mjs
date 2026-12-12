// bin/lib/set-aside.mjs: the uncovered coverage items of a core file that are conversion leftovers, "set aside" by stage 1 of the
// refactoring rule (docs/TESTING.md, "Refactoring a class: the three stages").
//
// It reads the TypeScript syntax tree of a .ts file (the pinned `typescript` package, never regular expressions over lines) and
// finds four shapes JSweet emitted:
//   fieldDefault   the then-block of an `if` with no `else`, in a constructor, whose condition is `this.<id> === undefined` and
//                  whose block is exactly one statement `this.<id> = <expr>;` (the same <id>): JSweet's field initializers
//   dispatch       the condition of an `if` of an overload dispatch chain (`if` / `else if` ... `else throw new Error('invalid
//                  overload')`, as `dispatcherOf` of bin/lib/java-signatures.mjs recognises it), from the `if` keyword to the
//                  then-block, never into a branch body; and only the operands no Java call can reach (refined 2026-11-23:
//                  operands Java can reach are real): an operand that tests one parameter whose Java type is a primitive in
//                  every kept Java shape the branch stands for (`null` or another kind is then impossible in Java), or any
//                  operand of a branch that stands for no kept shape. The shapes come from the signature audit
//                  (`dispatchShapes` of bin/lib/java-signatures.mjs, private shapes included); an operand that names no
//                  single parameter, a branch the audit cannot place for sure, or a dispatcher it does not know is real;
//                  except (refined 2026-11-25, Ruling O) an operand of a branch the audit marks ambiguous, set aside when every
//                  kept shape that may reach that branch (the shapes placed there and the candidates the audit's doubt names
//                  for it) has a primitive at the tested parameter; one object, boxed, String or enum type there keeps it real;
//                  and a branch no kept shape is placed at keeps its operands real when the audit left a shape unplaced (a kind
//                  of its union argument reached no branch: `unplaced`, refined 2026-11-25, plan 2)
//   overloadThrow  that final `else throw ...`, from the end of the last then-block (where c8 starts its range) to the throw's end
//   lazyStatic     a lazy static initializer: a `static` method whose name ends in `_$LI$`, or a function of that name declared
//                  directly in a namespace (a Java interface's static, PieceOfFurniture.IDENTITY_ROTATION_$LI$): the method or
//                  function itself and its code, except the functions nested in it (a comparator's arrows survive the
//                  leftover's removal: they are real)
// An uncovered item of c8's file coverage (a branch location, a line, a function) is set aside with a kind when its whole range,
// leading and trailing white space ignored, lies inside one range of that kind (and, for dispatch, passes the test above);
// every other uncovered item is real.
//
// Apart from the four leftovers, it finds two branches of tsc's own ES5 output that no call can run (refined 2026-11-25, Ruling H:
// recorded apart, as `emitted`, and never removed by a refactoring stage, since tsc emits them for any such source):
//   superReturn    the `|| this` of `_this = _super.call(this, ...) || this`, which c8 maps right after a `super(...)` call
//                  statement of a constructor of a class with an `extends` clause: the range from the end of the call to the end
//                  of the statement (its `;`). The operand runs only when the superclass constructor returns nothing, never for
//                  `Error` (it returns a new Error) or for a derived TS class (its constructor ends `return _this;`)
//   namespaceMerge the `(X = {})` of `(function (X) {...})(X || (X = {}))`, which c8 maps to the closing `}` of a `namespace X`
//                  declaration (not ambient) at the top level of the file; for a namespace nested in a namespace (`X = Outer.X || (Outer.X = {})`)
//                  c8 maps it to the text from the end of X's name through the opening brace (item 41): the operand runs only when nothing named X exists yet, never for a class with a
//                  namespace of the same name, nor for HomeRecorder, whose function sh3djs/src/HomeRecorder.js defines first;
//                  a dotted `namespace a.b.c` is nested declarations: the closing brace for `a`, the text from the end of `b` to the dot and from
//                  the end of `c` through the opening brace for the inner ones (libraries wave, plan 1, Task 2)
// Only an uncovered branch counts as emitted (lines and functions are never there); one inside a leftover range keeps that kind.
//
// It also counts the leftovers still in the source, covered or not (refined 2026-11-25, Ruling U: stage 2 needs them gone, not
// only covered): dispatchChain, each JSweet dispatch chain (`dispatcherOf`); lazyStatic, each lazy static initializer, in either
// form; fieldDefault, each field-default guard except one that ran both ways (c8 reports a branch at exactly its then-block, with
// a count above 0: the then-block ran, and since v8 reports a block apart only when its count differs from the code around it,
// it was also skipped): the superclass case, real logic that stage 2 keeps. That proof needs code after the guard in tsc's output
// of its block (a statement, or the `return _this;` closing a derived class's constructor): for a guard last in its block, v8
// compares the then-block with the block itself, whose count includes the calls that threw before the guard, so a guard always
// taken by the calls that reached it looks the same as one run both ways, and it stays a leftover (refined 2026-11-25, plan 2).
import { createRequire } from 'node:module';
import { dispatcherOf } from './java-signatures.mjs';

const ts = createRequire(import.meta.url)('typescript');

export const KINDS = ['fieldDefault', 'dispatch', 'lazyStatic', 'overloadThrow'];
export const EMITTED_KINDS = ['superReturn', 'namespaceMerge'];
export const LEFTOVER_KINDS = ['dispatchChain', 'lazyStatic', 'fieldDefault'];
const METRIC_ORDER = { branch: 0, line: 1, function: 2 };
const JAVA_PRIMITIVES = new Set(['byte', 'short', 'int', 'long', 'float', 'double', 'boolean', 'char']);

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

/**
 * True when code follows the field-default guard <node> in tsc's output of its block: a statement after it, or tsc's
 * `return _this;` when the block is the body of a constructor of a class with an `extends` clause. v8 then has a continuation
 * range after the guard, counting the calls that reached it, against which it reports the then-block; without one it compares
 * the then-block with the block itself, whose count includes the calls that threw before the guard.
 */
function followedInOutput(node) {
  const block = node.parent;
  if (!block || !ts.isBlock(block)) return false;
  if (block.statements.indexOf(node) < block.statements.length - 1) return true;
  const fn = block.parent;
  return !!fn && ts.isConstructorDeclaration(fn) && fn.body === block
    && (fn.parent.heritageClauses || []).some((h) => h.token === ts.SyntaxKind.ExtendsKeyword);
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

/** `Outer.Inner` for a class in namespaces, as the signature audit names TS classes (its tsQualifiedName). */
function tsClassName(node) {
  const names = [node.name.text];
  for (let p = node.parent; p; p = p.parent) if (ts.isModuleDeclaration(p)) names.unshift(p.name.text);
  return names.join('.');
}

/** The key the signature audit gives a dispatcher: `<TS class>#constructor`, `#<name>` or `#static:<name>`; null otherwise. */
function dispatcherKey(fn) {
  const owner = fn.parent;
  if (!owner || !(ts.isClassDeclaration(owner) || ts.isClassExpression(owner)) || !owner.name) return null;
  if (ts.isConstructorDeclaration(fn)) return `${tsClassName(owner)}#constructor`;
  if (ts.isMethodDeclaration(fn) && ts.isIdentifier(fn.name)) {
    const isStatic = (ts.getCombinedModifierFlags(fn) & ts.ModifierFlags.Static) !== 0;
    return `${tsClassName(owner)}#${isStatic ? 'static:' : ''}${fn.name.text}`;
  }
  return null;
}

/**
 * True for a lazy static initializer, in either form JSweet emits: a `static` method of a class whose name ends in `_$LI$`, or a
 * function declaration of that name directly in a namespace block (a static of a Java interface, emitted in the namespace that
 * merges with the TS interface: `export function IDENTITY_ROTATION_$LI$()` of PieceOfFurniture.ts).
 */
function isLazyStatic(node) {
  if (ts.isFunctionDeclaration(node)) {
    return !!node.name && node.name.text.endsWith('_$LI$') && !!node.body && ts.isModuleBlock(node.parent);
  }
  return ts.isMethodDeclaration(node) && ts.isIdentifier(node.name) && node.name.text.endsWith('_$LI$')
    && (ts.getCombinedModifierFlags(node) & ts.ModifierFlags.Static) !== 0;
}

/**
 * The ranges of the four shapes in <sf>, as {kind, start, end} source offsets (end exclusive); a lazyStatic range has
 * `holes` (its nested functions), a dispatch range its condition (`test`), `dispatcher` ({key, params}) and 1-based `branch`;
 * a fieldDefault, lazyStatic and overloadThrow range has `at`, the offset of the shape as a leftover (its `if`, the initializer,
 * the first `if` of the chain); a fieldDefault range also `followed` (followedInOutput).
 */
export function shapeRanges(sf) {
  const ranges = [];
  const visit = (node) => {
    if (isFieldDefault(node)) {
      ranges.push({ kind: 'fieldDefault', start: node.thenStatement.getStart(sf), end: node.thenStatement.end, at: node.getStart(sf),
        followed: followedInOutput(node) });
    }
    if (isLazyStatic(node)) {
      const holes = [];
      const nested = (n) => {
        if (ts.isFunctionLike(n)) holes.push({ start: n.getStart(sf), end: n.end });
        else ts.forEachChild(n, nested);
      };
      ts.forEachChild(node, nested);
      ranges.push({ kind: 'lazyStatic', start: node.getStart(sf), end: node.end, holes, at: node.getStart(sf) });
    }
    if (ts.isFunctionLike(node) && node.body && ts.isBlock(node.body)) {
      const branches = dispatcherOf(node.body);
      if (branches) {
        const dispatcher = { key: dispatcherKey(node), params: node.parameters.map((p) => (ts.isIdentifier(p.name) ? p.name.text : null)) };
        branches.forEach(({ test }, i) => {
          const ifStatement = test.parent;
          ranges.push({ kind: 'dispatch', start: ifStatement.getStart(sf), end: ifStatement.thenStatement.getStart(sf), test,
            dispatcher, branch: i + 1 });
        });
        const last = branches[branches.length - 1].test.parent;
        ranges.push({ kind: 'overloadThrow', start: last.thenStatement.end, end: last.elseStatement.end,
          at: branches[0].test.parent.getStart(sf) });
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return ranges;
}

/** True when <node> is in an ambient context (`declare namespace`, or inside one): tsc emits nothing for it. */
function isAmbient(node) {
  for (let p = node; p; p = p.parent) {
    if (ts.canHaveModifiers(p) && (ts.getCombinedModifierFlags(p) & ts.ModifierFlags.Ambient) !== 0) return true;
  }
  return false;
}

/**
 * The ranges of the two tsc emit branches in <sf> (see the header), as {kind, start, end} source offsets (end exclusive): for a
 * `super(...);` statement directly in a constructor of a class with an `extends` clause, the text after the call (its `;`);
 * for a non-ambient `namespace X { ... }`, its closing brace, or, when it is nested in a namespace, the text from the end of its name
 * through its opening brace.
 */
export function emittedRanges(sf) {
  const ranges = [];
  const visit = (node) => {
    if (ts.isExpressionStatement(node) && ts.isCallExpression(node.expression)
      && node.expression.expression.kind === ts.SyntaxKind.SuperKeyword && node.expression.end < node.end) {
      const fn = enclosingFunction(node);
      const owner = fn && ts.isConstructorDeclaration(fn) ? fn.parent : null;
      const extended = owner && (owner.heritageClauses || []).some((h) => h.token === ts.SyntaxKind.ExtendsKeyword);
      if (extended) ranges.push({ kind: 'superReturn', start: node.expression.end, end: node.end });
    }
    // `namespace javax.swing.undo {` is three declarations, each inside the one before it: the last holds the block. Its closing brace is where
    // c8 maps the outermost `javax || (javax = {})`; each inner one has its `X = Outer.X || (Outer.X = {})` after its name, through the next
    // name's start (the dot) or the opening brace
    if (ts.isModuleDeclaration(node) && ts.isIdentifier(node.name) && node.body && ts.isModuleDeclaration(node.parent)
      && !isAmbient(node)) {
      const next = ts.isModuleBlock(node.body) ? node.body.getStart(sf) + 1 : node.body.name.getStart(sf);
      ranges.push({ kind: 'namespaceMerge', start: node.name.end, end: next });
    }
    if (ts.isModuleDeclaration(node) && ts.isIdentifier(node.name) && node.body && ts.isModuleBlock(node.body) && !isAmbient(node)) {
      if (ts.isModuleBlock(node.parent)) {
        // nested in a namespace: tsc emits `(function (X) {...})(X = Outer.X || (Outer.X = {}))`, and c8 maps the `||` to the text from
        // the end of the name through the opening brace (` {`), not to the closing brace (checked on HomeController3D.ts:1522, :1732)
        ranges.push({ kind: 'namespaceMerge', start: node.name.end, end: node.body.getStart(sf) + 1 });
      } else {
        ranges.push({ kind: 'namespaceMerge', start: node.body.end - 1, end: node.body.end });
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return ranges;
}

/**
 * True when no Java call reaches the operand at [a, b) of a dispatch range: see the header. <shapes> is the file's map of
 * dispatchShapes (or null: nothing is known, every operand is real).
 */
function javaUnreachable(range, a, b, shapes) {
  const slot = shapes && range.dispatcher.key ? shapes.get(range.dispatcher.key) : null;
  if (!slot || slot.ambiguous === 'all') return false;
  let kept = slot.branches.get(range.branch) || [];
  if (slot.ambiguous.has(range.branch)) {
    // an ambiguous branch: the shapes placed there and the candidates the audit's doubt names for it may reach it (Ruling O);
    // without a candidate the doubt names nothing to test against, and the operand is real
    const candidates = (slot.candidates && slot.candidates.get(range.branch)) || [];
    if (candidates.length === 0) return false;
    kept = [...kept, ...candidates];
  } else if (kept.length === 0) {
    // a branch no kept shape is placed at stands for none only when the audit placed every shape: one whose union argument has a
    // kind that reached no branch (`unplaced`, placeShape of bin/lib/java-signatures.mjs) may reach it, and the operand is real
    return !slot.unplaced;
  }
  const mentioned = new Set();
  const visit = (n) => {
    if (n.end <= a || n.getStart() >= b) return;
    if (ts.isIdentifier(n) && n.getStart() >= a && n.end <= b && range.dispatcher.params.includes(n.text)
      && !(ts.isPropertyAccessExpression(n.parent) && n.parent.name === n)) mentioned.add(n.text);
    ts.forEachChild(n, visit);
  };
  visit(range.test);
  if (mentioned.size !== 1) return false;
  const at = range.dispatcher.params.indexOf([...mentioned][0]);
  return kept.every((types) => at < types.length && JAVA_PRIMITIVES.has(types[at]));
}

/**
 * The set-aside items of one file: <sourceText> is the .ts file, <fileCoverage> its entry of c8's coverage-final.json (locations
 * in .ts coordinates: 1-based lines, 0-based columns, a column of -1 read as 0), <shapesOf>(fileName) the file's map of
 * `dispatchShapes` (bin/lib/java-signatures.mjs), asked only when an uncovered item lies in a dispatch condition; without it,
 * every such item is real. Counts are of uncovered items only: `branches` per kind, `lines` and `functions` in all, `emitted` per
 * emitted kind (branches); `items` lists each one ({metric, kind, line, column}), sorted by line, column (then branch, line,
 * function).
 */
export function classifyUncovered(sourceText, fileName, fileCoverage, shapesOf = null) {
  const { real, leftovers, leftoverItems, ...result } = uncoveredItems(sourceText, fileName, fileCoverage, shapesOf);
  return result;
}

/**
 * classifyUncovered's result plus `real`: the uncovered items that are neither set aside nor emitted ({metric, line, column},
 * sorted like `items`), what stage 1 must still cover (`npm run refactor:status -- --file <path>` lists both). A line is real when
 * every statement starting on it is uncovered and the line is not set aside. Plus `leftovers`: per LEFTOVER_KINDS, the leftovers
 * still in the source whether covered or not (see the header), which bar stage 2; and `leftoverItems`, each of them
 * ({kind, line, column}, sorted).
 */
export function uncoveredItems(sourceText, fileName, fileCoverage, shapesOf = null) {
  const sf = ts.createSourceFile(fileName, sourceText, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const ranges = shapeRanges(sf);
  let shapes; // the file's dispatch shapes, asked for once, when first needed
  const starts = sf.getLineStarts();
  const offset = ({ line, column }) => {
    const i = Math.min(Math.max(line - 1, 0), starts.length - 1);
    let lineEnd = i + 1 < starts.length ? starts[i + 1] : sourceText.length;
    while (lineEnd > starts[i] && (sourceText[lineEnd - 1] === '\n' || sourceText[lineEnd - 1] === '\r')) lineEnd--;
    return Math.min(starts[i] + Math.max(column, 0), lineEnd);
  };
  const trimmed = (loc) => {
    let a = offset(loc.start);
    let b = offset(loc.end);
    while (a < b && /\s/.test(sourceText[a])) a++;
    while (b > a && /\s/.test(sourceText[b - 1])) b--;
    return [a, b];
  };
  /** The kind of the shape range that holds <loc> whole (white space at its ends ignored), or null. */
  const kindOf = (loc) => {
    const [a, b] = trimmed(loc);
    const inside = (r) => r.start <= a && b <= r.end;
    const hit = ranges.find((r) => inside(r) && !(r.holes || []).some(inside));
    if (!hit) return null;
    if (hit.kind === 'dispatch') {
      if (shapes === undefined) shapes = shapesOf ? shapesOf(fileName) : null;
      if (!javaUnreachable(hit, a, b, shapes)) return null;
    }
    return hit.kind;
  };
  let emitted; // the file's emitted ranges, found once, when first needed
  /** The emitted kind whose range holds the branch location <loc> whole (white space at its ends ignored), or null. */
  const emittedOf = (loc) => {
    if (emitted === undefined) emitted = emittedRanges(sf);
    const [a, b] = trimmed(loc);
    const hit = emitted.find((r) => a < b && r.start <= a && b <= r.end);
    return hit ? hit.kind : null;
  };
  const result = { branches: Object.fromEntries(KINDS.map((k) => [k, 0])), lines: 0, functions: 0,
    emitted: Object.fromEntries(EMITTED_KINDS.map((k) => [k, 0])), leftovers: Object.fromEntries(LEFTOVER_KINDS.map((k) => [k, 0])),
    items: [], real: [], leftoverItems: [] };
  // the leftovers still in the source, covered or not: each JSweet dispatch chain, each lazy static, and each field-default guard
  // not shown to run both ways. c8 reports a then-block apart only when its count differs from the code around it, so a branch
  // at exactly the then-block with a count above 0 means the guard was both taken and skipped (a superclass constructor set the
  // field first): real logic, which stage 2 may keep (docs/TESTING.md)
  // (refined 2026-11-25, plan 2: only for a guard code follows in tsc's output, followedInOutput; the then-block of a guard last in
  // its block is compared with the block's own count, which includes the calls that threw before the guard)
  const ranBothWays = (r) => r.followed && Object.entries(fileCoverage.branchMap).some(([id, branch]) => branch.locations.some((loc, i) => {
    const [a, b] = trimmed(loc);
    return a === r.start && b === r.end && fileCoverage.b[id][i] > 0;
  }));
  for (const r of ranges) {
    const kind = r.kind === 'overloadThrow' ? 'dispatchChain' : r.kind;
    if (!LEFTOVER_KINDS.includes(kind) || (kind === 'fieldDefault' && ranBothWays(r))) continue;
    result.leftovers[kind]++;
    const { line, character } = sf.getLineAndCharacterOfPosition(r.at);
    result.leftoverItems.push({ kind, line: line + 1, column: character });
  }
  result.leftoverItems.sort((x, y) => x.line - y.line || x.column - y.column);
  const addReal = (metric, loc) => result.real.push({ metric, line: loc.start.line, column: Math.max(loc.start.column, 0) });
  const add = (metric, kind, loc) => {
    if (EMITTED_KINDS.includes(kind)) result.emitted[kind]++;
    else if (metric === 'branch') result.branches[kind]++;
    else if (metric === 'line') result.lines++;
    else result.functions++;
    result.items.push({ metric, kind, line: loc.start.line, column: Math.max(loc.start.column, 0) });
  };

  for (const [id, branch] of Object.entries(fileCoverage.branchMap)) {
    branch.locations.forEach((loc, i) => {
      if (fileCoverage.b[id][i] !== 0) return;
      const kind = kindOf(loc) || emittedOf(loc);
      if (kind) add('branch', kind, loc);
      else addReal('branch', loc);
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
    const first = statements.reduce((m, st) => (st.loc.start.column < m.loc.start.column ? st : m));
    if (kinds[0] && kinds.every((k) => k === kinds[0])) add('line', kinds[0], first.loc);
    else addReal('line', first.loc);
  }
  for (const [id, fn] of Object.entries(fileCoverage.fnMap)) {
    if (fileCoverage.f[id] !== 0) continue;
    const kind = kindOf(fn.loc);
    if (kind) add('function', kind, fn.loc);
    else addReal('function', fn.loc);
  }
  const order = (x, y) => x.line - y.line || x.column - y.column || METRIC_ORDER[x.metric] - METRIC_ORDER[y.metric];
  result.items.sort(order);
  result.real.sort(order);
  return result;
}
