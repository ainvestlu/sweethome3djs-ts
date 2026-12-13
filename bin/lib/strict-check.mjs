// bin/lib/strict-check.mjs: the strict list of finished core files (docs/TYPING.md, "The strict list").
//
// sh3djs/strict-files.json lists, sorted, the core files that a stage 3 commit finished: each must compile with no
// `tsc --strict` error, and never leaves the list. The build itself stays non-strict (`alwaysStrict` would add "use strict" to
// the single concatenated output): the strict pass is a separate --noEmit program over sh3djs/tsconfig.core.json's files with
// `types: []`, keeping only the diagnostics whose file is listed.
//
// Usage:
//   node bin/lib/strict-check.mjs --check [<root>]    the list is well formed and the listed files have no strict error and no `any`
//                                                     (stage 3, docs/TYPING.md: the keyword count of bin/lib/count-any.mjs, as the ratchet counts it)
//                                                     and none of JSweet's idioms (`/* word */` markers, `for(let index<n>`, `$java_`, doubled loop braces, the for-each wrapper, `push.apply`, `new Number(`, a null test before `instanceof`, typed `@param {`/`@return {` tags and `@private` tags, a class registration that is not `public static readonly` written in the class body; V3-T7-F3, V4-T9-F3, AP-T4, AP-T5)
//   node bin/lib/strict-check.mjs --history [<repo>]  every path of any committed version of the list is still listed (needs .git)
// Exit 0: fine; 1: problems, one per line; 2: usage.
import { createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { join, dirname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { coreFiles, readList, LIST_PATH } from './core-files.mjs';
import { countAny } from './count-any.mjs';

export { readList, LIST_PATH };

const ts = createRequire(import.meta.url)('typescript');

const CONFIG = 'sh3djs/tsconfig.core.json';
const GEOM_CONFIG = 'sh3djs/tsconfig.geom.json';

/** The list's own problems: an array of strings, sorted, unique, each an existing core .ts file (<coreFiles>, repo-relative). */
export function listProblems(list, core) {
  if (!Array.isArray(list)) return [`${LIST_PATH}: must be an array of paths`];
  if (list.some((e) => typeof e !== 'string')) return [`${LIST_PATH}: entries must be strings`];
  const out = [];
  const known = new Set(core);
  list.forEach((e, i) => {
    if (!known.has(e)) out.push(`${LIST_PATH}: ${e} is not a core file`);
    if (i > 0 && list[i - 1] === e) out.push(`${LIST_PATH}: duplicate entry ${e}`);
  });
  const sorted = [...list].sort();
  if (list.some((e, i) => e !== sorted[i])) out.push(`${LIST_PATH}: entries must be sorted`);
  return out;
}

const WORKER_CONFIG = 'sh3djs/tsconfig.worker.json';
const ZIP_DIR = 'src/core/lib/zip/';

/**
 * The problems of the recorder worker's zip build: <root>/sh3djs/tsconfig.worker.json compiles the zip library alone into
 * dist/lib/zip.min.js, so its file list must be the core's own zip files (tsconfig.core.json, `src/core/lib/zip/`), the same ones in
 * the same order; a file added to one list and not to the other would leave the worker without it. None without a worker config.
 */
export function workerProblems(root) {
  const worker = join(root, WORKER_CONFIG);
  if (!existsSync(worker)) return [];
  const files = (path) => JSON.parse(readFileSync(path, 'utf8')).files.filter((f) => f.startsWith(ZIP_DIR));
  const core = files(join(root, CONFIG));
  const listed = files(worker);
  return JSON.stringify(core) === JSON.stringify(listed) ? [] : [`${WORKER_CONFIG}: its zip files (${listed.join(', ')}) are not the core's (${core.join(', ')}) in ${CONFIG}`];
}

/**
 * The problems of the staged geom build: <root>/sh3djs/tsconfig.geom.json compiles the new java.awt.geom classes beside the vendored geom.js
 * that the core's program still declares, so a file may be in one config or the other, never both (Task 6 moves them from the staged
 * config into the core's). None without a staged config.
 */
export function stagedProblems(root) {
  const staged = join(root, GEOM_CONFIG);
  if (!existsSync(staged)) return [];
  const files = (path) => JSON.parse(readFileSync(path, 'utf8')).files;
  const core = new Set(files(join(root, CONFIG)));
  return files(staged).filter((f) => core.has(f)).map((f) => `${GEOM_CONFIG}: ${f} is also in ${CONFIG} (a file is staged or in the core, not both)`);
}

/**
 * The `tsc --strict` errors of the listed files (repo-relative paths), as `path:line:col TSxxxx message`: the program of
 * <root>/sh3djs/tsconfig.core.json's files, strict, no emit, `types: []`; diagnostics of unlisted files are dropped.
 */
export function strictProblems(root, files) {
  if (files.length === 0) return [];
  const listed = new Set(files.map((f) => resolve(root, f)));
  const out = [];
  for (const program of strictPrograms(root)) {
    for (const sf of program.getSourceFiles()) {
      if (!listed.has(resolve(sf.fileName))) continue;
      for (const d of [...program.getSyntacticDiagnostics(sf), ...program.getSemanticDiagnostics(sf)]) {
        const { line, character } = sf.getLineAndCharacterOfPosition(d.start ?? 0);
        const rel = relative(root, sf.fileName).split(sep).join('/');
        out.push(`${rel}:${line + 1}:${character + 1} TS${d.code} ${ts.flattenDiagnosticMessageText(d.messageText, ' ')}`);
      }
    }
  }
  return out;
}

/** The program of the files of <root>/<config>, strict, no emit, `types: []`. */
function strictProgram(root, config) {
  const configPath = join(root, config);
  const read = ts.readConfigFile(configPath, ts.sys.readFile);
  if (read.error) throw new Error(ts.flattenDiagnosticMessageText(read.error.messageText, '\n'));
  const parsed = ts.parseJsonConfigFileContent(read.config, ts.sys, dirname(configPath));
  const options = { ...parsed.options, strict: true, noEmit: true, types: [] };
  return ts.createProgram({ rootNames: parsed.fileNames, options });
}

/**
 * The strict programs of <root>: the core's (tsconfig.core.json) and, while the java.awt.geom classes are staged, the staged build's
 * (tsconfig.geom.json). They are separate programs because the staged classes carry the global names of the vendored geom.js that the
 * core's program still declares (docs/TESTING.md, "Libraries"; libraries wave plan 2, ruling L2-A); a listed file is checked in the
 * program that compiles it.
 */
function strictPrograms(root) {
  return [CONFIG, ...(existsSync(join(root, GEOM_CONFIG)) ? [GEOM_CONFIG] : [])].map((config) => strictProgram(root, config));
}

/**
 * The style of the listed files that only the compiler can judge (AP-T5, batch 2), as `path:line: <label>`, over the same program
 * as strictProblems: a method or function with a body and no return type (`: void` included: the signature says what a call gives);
 * `Array<T>` where `T[]` is the form (a union is `(A | B)[]`); a local declared `const x: T = <expression>` whose initializer already
 * has the type `T` the checker would infer for `const x = <expression>` (a `let` widens a literal, a `const` keeps it); an annotation
 * that widens or narrows is kept; a truthiness test of a value that can be null; `!(a === b)`; `=== null` and `!== null`; a loose test of
 * `length`; a function called at once; an arrow function whose block is one return; a single-quoted string that holds no double quote;
 * a TypeScript parameter property.
 */
export function styleProblems(root, files) {
  if (files.length === 0) return [];
  return [...new Set(strictPrograms(root).flatMap((program) => programStyleProblems(root, program, files)))];
}

/** The style problems of the listed files that <program> compiles, as styleProblems reports them. */
function programStyleProblems(root, program, files) {
  const checker = program.getTypeChecker();
  const listed = new Set(files.map((f) => resolve(root, f)));
  const out = [];
  for (const sf of program.getSourceFiles()) {
    if (!listed.has(resolve(sf.fileName))) continue;
    const rel = relative(root, sf.fileName).split(sep).join('/');
    const add = (node, label) => out.push(`${rel}:${sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1}: ${label}`);
    // a value that can be null or undefined, tested by truthiness (`if (x)`, `!x`, `x ? a : b`, an operand of && or || in one): `!= null` says what is meant
    const nullableTested = (e) => {
      let x = e;
      while (ts.isParenthesizedExpression(x)) x = x.expression;
      if (ts.isBinaryExpression(x) && (x.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken || x.operatorToken.kind === ts.SyntaxKind.BarBarToken)) {
        nullableTested(x.left);
        nullableTested(x.right);
      } else if (ts.isPrefixUnaryExpression(x) && x.operator === ts.SyntaxKind.ExclamationToken) {
        nullableTested(x.operand);
      } else if (!ts.isBinaryExpression(x)) {
        const t = checker.getTypeAtLocation(x);
        const parts = t.isUnion() ? t.types : [t];
        const nullish = (p) => p.flags & (ts.TypeFlags.Null | ts.TypeFlags.Undefined | ts.TypeFlags.Void);
        if (parts.some(nullish) && parts.some((p) => !nullish(p))) add(x, 'truthiness test of a value that can be null');
      }
    };
    const visit = (n) => {
      if (ts.isIfStatement(n) || ts.isWhileStatement(n) || ts.isDoStatement(n)) nullableTested(n.expression);
      if (ts.isForStatement(n) && n.condition) nullableTested(n.condition);
      if (ts.isConditionalExpression(n)) nullableTested(n.condition);
      if (ts.isPrefixUnaryExpression(n) && n.operator === ts.SyntaxKind.ExclamationToken) nullableTested(n.operand);
      const K = ts.SyntaxKind;
      // `!(a === b)` is `a !== b`
      if (ts.isPrefixUnaryExpression(n) && n.operator === K.ExclamationToken && ts.isParenthesizedExpression(n.operand)
          && ts.isBinaryExpression(n.operand.expression)
          && [K.EqualsEqualsEqualsToken, K.ExclamationEqualsEqualsToken, K.EqualsEqualsToken, K.ExclamationEqualsToken].includes(n.operand.expression.operatorToken.kind)) add(n, 'negated equality');
      // null is tested loosely, `x == null` (undefined counts as absent too); `=== undefined` and `typeof` stay where undefined is told apart
      if (ts.isBinaryExpression(n) && [K.EqualsEqualsEqualsToken, K.ExclamationEqualsEqualsToken].includes(n.operatorToken.kind)
          && (n.left.kind === K.NullKeyword || n.right.kind === K.NullKeyword)) add(n, 'strict null comparison');
      // an array's emptiness is `length === 0` or `length !== 0`
      if (ts.isBinaryExpression(n) && [K.EqualsEqualsToken, K.ExclamationEqualsToken].includes(n.operatorToken.kind)
          && ts.isPropertyAccessExpression(n.left) && n.left.name.text === 'length' && ts.isNumericLiteral(n.right)) add(n, 'loose length test');
      // JSweet's expansion of a lambda called at once; a block with one return is an expression
      if (ts.isCallExpression(n) && ts.isParenthesizedExpression(n.expression)
          && (ts.isArrowFunction(n.expression.expression) || ts.isFunctionExpression(n.expression.expression))) add(n, 'function called at once');
      if (ts.isArrowFunction(n) && ts.isBlock(n.body) && n.body.statements.length === 1 && ts.isReturnStatement(n.body.statements[0])
          && n.body.statements[0].expression) add(n, 'arrow function with a block of one return');
      // double quotes, except a string that holds one
      if (ts.isStringLiteral(n) && n.getText(sf)[0] === "'" && !n.getText(sf).includes('"')) add(n, 'single-quoted string');
      if (ts.isMethodDeclaration(n) && n.body && !n.type) add(n, 'method without a return type');
      if (ts.isFunctionDeclaration(n) && n.body && !n.type) add(n, 'method without a return type');
      if (ts.isParameter(n) && n.modifiers && n.modifiers.length && ts.isConstructorDeclaration(n.parent)) add(n, 'TypeScript parameter property');
      if (ts.isTypeReferenceNode(n) && n.typeName.getText(sf) === 'Array' && n.typeArguments && n.typeArguments.length === 1) add(n, 'Array<T> type');
      if (ts.isVariableDeclaration(n) && n.type && n.initializer && ts.isIdentifier(n.name) && ts.isVariableDeclarationList(n.parent)
          && !ts.isForOfStatement(n.parent.parent) && !ts.isForInStatement(n.parent.parent)) {
        const init = checker.getTypeAtLocation(n.initializer);
        const inferred = n.parent.flags & ts.NodeFlags.Const ? init : checker.getWidenedType(checker.getBaseTypeOfLiteralType(init));
        // an initializer that takes its type from the annotation (`new Map()` is a Map<any, any> alone, `(x) => ...` has an implicit any,
        // `[]` is never[], a generic call infers from the expected type) is not the same type once the annotation is gone
        let init0 = n.initializer;
        while (ts.isParenthesizedExpression(init0) || ts.isAsExpression(init0)) init0 = init0.expression;
        const madeType = checker.getTypeAtLocation(init0);
        const generic = (ts.isCallExpression(init0) || ts.isNewExpression(init0)) && !init0.typeArguments
          && ((checker.getResolvedSignature(init0)?.declaration?.typeParameters?.length ?? 0) > 0
            || (madeType.target?.typeParameters?.length ?? 0) > 0);
        const takesContext = generic || ts.isArrowFunction(init0) || ts.isFunctionExpression(init0) || ts.isObjectLiteralExpression(init0)
          || ts.isArrayLiteralExpression(init0);
        if (!takesContext && checker.getTypeFromTypeNode(n.type) === inferred) add(n, 'local annotation the initializer already has');
      }
      ts.forEachChild(n, visit);
    };
    visit(sf);
  }
  return out;
}

/**
 * The listed files (repo-relative paths) that hold an `any` type keyword, as `path: N any ...`: stage 3 allows none (V3-T7-F1: the
 * strict check alone cannot see an explicit `any`, which compiles under `--strict`).
 */
export function anyProblems(root, files) {
  const out = [];
  for (const f of files) {
    const n = countAny(readFileSync(join(root, f), 'utf8'));
    if (n > 0) out.push(`${f}: ${n} any (a file of the strict list has none)`);
  }
  return out;
}

// The words JSweet writes between the stars of a marker comment (V3-FR-1): the Java method it erased (get, asList), the access it
// kept (private), the enum's Enum.name. Harvested from the converted HomeController, HomeController3D, FurnitureController,
// HomeFurnitureController (at cc04a91) and PlanController, the file of the next plan. A listed word only: a one-word comment of
// ours (a comment saying empty) is not a marker.
const JSWEET_MARKER_WORDS = ['get', 'size', 'private', 'asList', 'add', 'name', 'toArray', 'isEmpty', 'floatValue', 'remove', 'contains',
  'toDegrees', 'equals', 'put', 'signum', 'addAll', 'parseFloat', 'toRadians', 'entrySet', 'emptyList', 'currentTimeMillis', 'clone',
  'booleanValue', 'Enum.name', 'sort', 'compare', 'valueOf', 'deepEquals', 'values', 'unmodifiableList', 'startsWith', 'removeAll',
  'lastKey', 'keySet', 'isInfinite', 'doubleValue', 'intValue', 'longValue', 'disjoint', 'containsAll', 'singletonMap', 'setScale',
  'set', 'reverse', 'iterator', 'getDefaultFractionDigits', 'emptyMap', 'clear'];

/** The JSweet idioms a finished file no longer holds (V3-T7-F3), each a [pattern, label]. `<any>` and `getSubList<any>` are `any`s: anyProblems counts them. */
const IDIOMS = [
  // `/* contains */`, `/*private*/`, `/* Enum.name */`, `/* erased method exists(java.lang.String) */`: JSweet's own words, spaces optional
  [new RegExp(`/\\* ?(?:${JSWEET_MARKER_WORDS.map((w) => w.replace('.', '\\.')).join('|')}|erased method [^*]*?) ?\\*/`, 'g'), 'JSweet method marker', (m) => m],
  [/__com_eteks_\w+/g, 'JSweet mangled field', (m) => m],            // `__com_eteks_sweethome3d_viewcontroller_PlanController_home`
  [/for ?\(let index\d+/g, 'JSweet numbered loop index', (m) => m],  // `for(let index1 =`: JSweet numbers the nested ones; a plain `index` loop is ours
  [/\$java_/g, 'JSweet $java_ name', () => ''],
  // the shells JSweet writes around a loop and its lambdas (V4-T9-F3, from plan 4's last file; no other file of the core held one)
  [/\{\{\s*$|^\s*\};\}/g, 'JSweet doubled loop braces', () => ''],                  // `for (...) {{` ... `};}`
  [/\blet array\d* = /g, 'JSweet for-each wrapper', () => ''],                         // `{ let array = xs; for (const x of array) { { ... } } }`: write `for (const x of xs) { ... }`
  [/push\.apply/g, 'JSweet addAll lambda', () => ''],                                  // `((l1, l2) => l1.push.apply(l1, l2))(a, b)`: a for-of that pushes
  // Arrays.asList(x) is a fresh list: JSweet writes it `[x].slice(0)` and Java's ArrayList copy `(xs.slice(0))`; write `[x]` and `xs.slice(0)` (V4-FR-1, I2).
  // An element's copy (`a[i].slice(0)`, `f(x)[0].slice(0)`) is code, not an array literal: the bracket must not follow a name, a call or an index.
  [/(?<![\w$)\]])\[[^\[\]\n]*\]\.slice\(0\)/g, 'JSweet asList copy', () => ''],
  [/= \([^()\n]*(?:\([^()\n]*\)[^()\n]*)*\.slice\(0\)\);/g, 'JSweet parenthesised copy', () => ''],
  [/\bnew Number\(/g, 'JSweet boxed number', () => ''],                                // `new Number(x).valueOf()`: x
  [/([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*|\[[\w$.]+\]|\(\))*) != null && \1 instanceof /g, 'JSweet dead null guard before instanceof', () => ''],  // Java's instanceof is false for null
  // JSweet's JSDoc (AP-T4, item 70): the controllers' style has the types in the signature only. `{@link X}` is prose, not a type.
  [/(?:^\s*\*|\/\*\*)\s*@param\s*(?:[\w$]+\s+)?\{(?!@)/g, 'typed @param tag', () => ''],                          // ` * @param {string} name`: ` * @param name the prose`, or no line
  [/(?:^\s*\*|\/\*\*)\s*@returns?\s*\{(?!@)/g, 'typed @return tag', () => ''],                      // ` * @return {Home} the home`: ` * @return the home`, or no line
  // `@param{T}`, `@param x {T}` and `@return{T}` are typed tags too (AP-T5, batch 2). The class, its parent and its enum constants are in the
  // declaration: `@class`, `@extends`, `@enum`, `@property {T} NAME` and `@type {T}` carry nothing it does not.
  [/(?:^\s*\*|\/\*\*)\s*@(?:class|extends|enum|property|type|typedef)\b/g, 'JSweet type tag', () => ''],
  [/(?:^\s*\*|\/\*\*)\s*@private\b/g, 'JSweet @private tag', () => ''],                  // the keyword `private` says it; a member private in Java but public here keeps a "private in Java" note
  // `for (`, `if (`, `switch (`, `catch (`, `while (`: a space after the keyword
  [/(?<![\w.$])(?:for|if|switch|catch|while)\(/g, 'keyword without a space before its parenthesis', () => ''],
  // JSweet's `!x.equals(y)` before the style pass of the model: the test of two strings or numbers is `a !== b`
  [/\b(\w+(?:\.\w+)*) !== (\w+(?:\.\w+)*) && \(\1 == null \|\| !\(\1 === \2\)\)/g, 'JSweet equals test', () => ''],
  [/[ \t]+$/g, 'trailing whitespace', () => ''],                            // an empty doc line is ` *`
  // The class registrations (AP-T5, batch 2): `public static readonly __class` and `__interfaces`, the list written in the class body
  // (bin/lib/java-signatures.mjs reads only that form), none for a class that implements nothing.
  [/^\w+\["__interfaces"\]\s*=/g, 'bracket __interfaces assignment', () => ''],                  // `Wall["__interfaces"] = [...]` after the class: the audit does not read it
  [/^\s*(?:(?:public|private|protected) )?static (?!readonly\b)\w+\s*[:=]/g, 'static field without readonly', () => ''],       // `public static readonly __class: string = "..."`; a Java constant is `static readonly` (a method has `(` after its name)
  [/__interfaces: string\[\] = \[\];/g, 'empty __interfaces', () => ''],                           // a class that implements no interface has no list
];

/** The JSweet idioms of the listed files (repo-relative paths), as `path:line: <label> <text>`; none in a finished file. */
export function idiomProblems(root, files) {
  const out = [];
  for (const f of files) {
    const text = readFileSync(join(root, f), 'utf8');
    if (/\n\n$/.test(text)) out.push(`${f}:${text.split('\n').length - 1}: trailing blank lines`);
    text.split('\n').forEach((line, i) => {
      for (const [re, label, show] of IDIOMS) {
        for (const m of line.matchAll(re)) out.push(`${f}:${i + 1}: ${label}${show(m[0]) ? ' ' + show(m[0]) : ''}`);
      }
    });
  }
  return out;
}

/**
 * Every path of any committed version of the list under git repository <repo> must be in <list>, unless it is no longer in
 * <core> (the file was deleted). Throws when the history cannot be read (no repository) or is cut (a shallow clone, whose
 * `git log` ends at the cut without an error, so a file that left the list before it would pass): never skipped silently.
 */
export function historyProblems(repo, list, core) {
  const run = (args) => execFileSync('git', args, { cwd: repo, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] });
  let revs;
  try {
    if (run(['rev-parse', '--is-shallow-repository']).trim() === 'true') {
      throw Object.assign(new Error(`${repo} is a shallow clone: its history is cut; run \`git fetch --unshallow\` first`), { shallow: true });
    }
    revs = run(['log', '--format=%H', 'HEAD', '--', LIST_PATH]).split('\n').filter(Boolean);
  } catch (e) {
    if (e.shallow) throw e;
    throw new Error(`the strict list history cannot be read from ${repo} (git log -- ${LIST_PATH}): ${String(e.stderr || e.message).trim()}`);
  }
  const ever = new Set();
  for (const rev of revs) for (const p of JSON.parse(run(['show', `${rev}:${LIST_PATH}`]))) ever.add(p);
  const now = new Set(list);
  const known = new Set(core);
  return [...ever].sort().filter((p) => !now.has(p) && known.has(p))
    .map((p) => `${LIST_PATH}: ${p} was on the list and is missing now (a file never leaves it)`);
}

function main(argv) {
  const mode = argv[0];
  if ((mode !== '--check' && mode !== '--history') || argv.length > 2) {
    console.error('usage: node bin/lib/strict-check.mjs --check [<root>] | --history [<repo>]');
    return 2;
  }
  const root = resolve(argv[1] ?? join(dirname(fileURLToPath(import.meta.url)), '../..'));
  const core = coreFiles(root);
  let list;
  try { list = readList(root); } catch (e) {
    console.error(e.message);
    return 1;
  }
  let problems;
  if (mode === '--check') {
    problems = listProblems(list, core);
    if (problems.length === 0) problems = [...strictProblems(root, list), ...anyProblems(root, list), ...idiomProblems(root, list), ...styleProblems(root, list), ...workerProblems(root), ...stagedProblems(root)];
  } else {
    if (!existsSync(join(root, '.git'))) throw new Error(`${root} has no .git`);
    problems = historyProblems(root, list, core);
  }
  for (const p of problems) console.error(p);
  return problems.length === 0 ? 0 : 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
