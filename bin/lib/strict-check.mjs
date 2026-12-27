// bin/lib/strict-check.mjs: the strict list of finished core and page files (docs/TYPING.md, "The strict list").
//
// sh3djs/strict-files.json lists, sorted, the core and page files that a stage 3 commit finished: each must compile with no
// `tsc --strict` error, and never leaves the list. The build itself compiles without the other strict checks
// (`alwaysStrict` alone is on, since no page file is JavaScript: each script starts with "use strict"): the strict pass is a separate --noEmit program per project of the table PROJECTS (core-files.mjs: its files and
// those of the projects it references, from sh3djs/tsconfig.<project>.json) with `types: []`, keeping only the diagnostics whose
// file is listed and its own.
//
// Usage:
//   node bin/lib/strict-check.mjs --check [<root>]    the list is well formed and the listed files have no strict error and no `any`
//                                                     (stage 3, docs/TYPING.md: the keyword count of bin/lib/count-any.mjs, as the ratchet counts it)
//                                                     and no `java.*`, `javax.*` or `sun.*` name in code (the library classes are plain globals; P2-T5)
//                                                     and none of JSweet's idioms (`/* word */` markers, `for(let index<n>`, `$java_`, doubled loop braces, the for-each wrapper, `push.apply`, `new Number(`, a null test before `instanceof`, typed `@param {`/`@return {` tags and `@private` tags, a class registration that is not `public static readonly` written in the class body; V3-T7-F3, V4-T9-F3, AP-T4, AP-T5)
//                                                     and, for the page .ts files (sh3djs/src/**/*.ts outside core/, P1-T2): every one is in exactly one project (sh3djs/tsconfig.*.json) and none holds
//                                                     a ban of the page: any, innerHTML, outerHTML, insertAdjacentHTML, `style=` in a string, setAttribute("style") and of an on* attribute, alert, confirm, prompt, eval, Function, a string timeout, document.write and writeln,
//                                                     DOMParser, createContextualFragment, setHTMLUnsafe, srcdoc, a write of .style (not `this.style`, a class's own field) or .style.cssText (P6-T1);
//                                                     and the page's page/*.html: no style, srcdoc or on* attribute, inline script (type="application/json" apart) or javascript: URL, templates included
//   node bin/lib/strict-check.mjs --history [<repo>]  every path of any committed version of the list is still listed (needs .git)
// Exit 0: fine; 1: problems, one per line; 2: usage.
import { createRequire } from 'node:module';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, dirname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { PROJECTS, coreFilesOnDisk, programFiles, projectFiles, pageFilesOnDisk, scriptFilesOnDisk, readList, LIST_PATH } from './core-files.mjs';
import { countAny } from './count-any.mjs';
import { referencesIn } from './java-names.mjs';
import { BRIDGE_NAMES, bridgeNameReferences } from './bridge-names.mjs';
import { TS_NAMES } from './java-signatures.mjs';

export { readList, LIST_PATH };

const ts = createRequire(import.meta.url)('typescript');

/** The list's own problems: an array of strings, sorted, unique, each an existing .ts file of a project (<core>: the files of projectFiles, repo-relative). */
export function listProblems(list, core) {
  if (!Array.isArray(list)) return [`${LIST_PATH}: must be an array of paths`];
  if (list.some((e) => typeof e !== 'string')) return [`${LIST_PATH}: entries must be strings`];
  const out = [];
  const known = new Set(core);
  list.forEach((e, i) => {
    if (!known.has(e)) out.push(`${LIST_PATH}: ${e} is not a file of a project`);
    if (i > 0 && list[i - 1] === e) out.push(`${LIST_PATH}: duplicate entry ${e}`);
  });
  const sorted = [...list].sort();
  if (list.some((e, i) => e !== sorted[i])) out.push(`${LIST_PATH}: entries must be sorted`);
  return out;
}

const PROJECT_CONFIG = /^tsconfig(\.[\w-]+)?\.json$/;

/**
 * The .ts files and the projects: a page file (`.ts` under `sh3djs/src`, subfolders included outside src/core/) or a core file on disk that no project lists is in no
 * project, so no gate would read it and no script would hold it; a `.ts` file, the core's too, listed twice (in a list, or in two projects) would be compiled twice: a file is in
 * one project, once (the declaration files, which every project lists first, are not code). A project is every `sh3djs/tsconfig*.json` with a `files` list.
 */
export function projectProblems(root) {
  const dir = join(root, 'sh3djs');
  const count = new Map();
  for (const name of readdirSync(dir).filter((n) => PROJECT_CONFIG.test(n)).sort()) {
    const config = JSON.parse(readFileSync(join(dir, name), 'utf8'));
    for (const f of config.files ?? []) {
      if (!f.endsWith('.ts') || f.endsWith('.d.ts')) continue;
      const path = `sh3djs/${f}`;
      count.set(path, [...(count.get(path) ?? []), name]);
    }
  }
  const out = [];
  for (const f of scriptFilesOnDisk(root)) out.push(`${f}: a JavaScript file (the sources are TypeScript only)`);
  for (const f of coreFilesOnDisk(root)) {
    if (!count.has(f)) out.push(`${f}: a core .ts file that is in no project (list it in a sh3djs/tsconfig.<project>.json: a project's files are its config's, not a folder's)`);
  }
  for (const f of pageFilesOnDisk(root)) {
    if (!count.has(f)) out.push(`${f}: a page .ts file that is in no project (list it in sh3djs/tsconfig.${f.startsWith('sh3djs/src/bridges/') ? 'bridges' : 'logic'}.json)`);
  }
  for (const [f, names] of count) {
    if (names.length > 1) out.push(`${f}: listed ${names.length} times (${names.join(', ')}): a file is in one project, once`);
  }
  return out;
}

/** The page .ts files of a project (the bridges included) that are not on the strict list: a converted page file is strict from its birth (docs/TYPING.md). */
export function pageListProblems(list, files) {
  const listed = new Set(list);
  return files.filter((f) => f.startsWith('sh3djs/src/') && !f.startsWith('sh3djs/src/core/') && !listed.has(f))
    .map((f) => `${f}: a page .ts file of a project that is not on ${LIST_PATH} (it is strict from its birth)`);
}

/** The page's bans (P1-T2), as `path:line: <label>`, over the page .ts files of `files` (repo-relative; the core has its own idiom table). */
export function pageBanProblems(root, files) {
  const out = [];
  const HTML_SETTERS = new Set(['innerHTML', 'outerHTML', 'insertAdjacentHTML']);
  const DIALOGS = new Set(['alert', 'confirm', 'prompt']);
  for (const f of files) {
    if (!f.startsWith('sh3djs/src/') || f.startsWith('sh3djs/src/core/')) continue;
    const sf = ts.createSourceFile(f, readFileSync(join(root, f), 'utf8'), ts.ScriptTarget.ES5, true, ts.ScriptKind.TS);
    const add = (node, label) => out.push(`${f}:${sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1}: ${label}`);
    const strip = (e) => {
      let x = e;
      while (ts.isParenthesizedExpression(x) || ts.isAsExpression(x) || ts.isNonNullExpression(x) || ts.isTypeAssertionExpression(x)) x = x.expression;
      return x;
    };
    const GLOBALS = ['window', 'globalThis', 'self'];
    // the name a call is made to: `name(...)`, `window.name(...)`, `window["name"](...)`, `(window as Window).name(...)`
    const calleeName = (n) => {
      const callee = strip(n.expression);
      if (ts.isIdentifier(callee)) return callee.text;
      const recv = ts.isPropertyAccessExpression(callee) || ts.isElementAccessExpression(callee) ? strip(callee.expression) : null;
      if (recv === null || !ts.isIdentifier(recv) || !GLOBALS.includes(recv.text)) return null;
      if (ts.isPropertyAccessExpression(callee)) return callee.name.text;
      return ts.isStringLiteralLike(callee.argumentExpression) ? callee.argumentExpression.text : null;
    };
    const keyName = (name) => (ts.isIdentifier(name) || ts.isStringLiteralLike(name) ? name.text : null);
    const visit = (n) => {
      if (n.kind === ts.SyntaxKind.AnyKeyword) add(n, 'any (a page file has none from its birth: type it, or declare unknown and narrow)');
      if (ts.isPropertyAccessExpression(n) && HTML_SETTERS.has(n.name.text)) add(n, `${n.name.text} (build nodes with createElement and textContent)`);
      if (ts.isElementAccessExpression(n) && ts.isStringLiteralLike(n.argumentExpression) && HTML_SETTERS.has(n.argumentExpression.text)) add(n, `${n.argumentExpression.text} (build nodes with createElement and textContent)`);
      // an object literal key or shorthand: Object.assign(element, { innerHTML: html })
      if ((ts.isPropertyAssignment(n) || ts.isShorthandPropertyAssignment(n)) && HTML_SETTERS.has(keyName(n.name))) add(n, `${keyName(n.name)} as an object key (build nodes with createElement and textContent)`);
      if (ts.isStringLiteralLike(n) || ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n)) {
        if (/\bstyle\s*=/i.test(n.text)) add(n, 'style= in a string (a style attribute breaks the page\'s Content-Security-Policy: use a CSS class)');
      }
      if (ts.isCallExpression(n)) {
        const called = calleeName(n);
        if (called !== null && DIALOGS.has(called)) add(n, `${called}() (the page has its own dialogs)`);
        if (called === 'eval') add(n, 'eval()');
        if (called === 'Function') add(n, 'Function()');
        if ((called === 'setTimeout' || called === 'setInterval') && n.arguments.length > 0 && ts.isStringLiteralLike(strip(n.arguments[0]))) add(n, `${called}() of a string (it is eval)`);
        const callee = strip(n.expression);
        if (ts.isPropertyAccessExpression(callee) && callee.expression.getText(sf) === 'document' && (callee.name.text === 'write' || callee.name.text === 'writeln')) add(n, `document.${callee.name.text}()`);
        if (ts.isPropertyAccessExpression(callee) && callee.name.text === 'setAttribute' && n.arguments.length > 0 && ts.isStringLiteralLike(n.arguments[0])) {
          const attribute = n.arguments[0].text.toLowerCase();
          if (attribute === 'style') add(n, 'setAttribute("style") (use a CSS class)');
          else if (attribute === 'srcdoc') add(n, 'setAttribute("srcdoc") (it is HTML text a frame parses)');
          else if (attribute.startsWith('on')) add(n, `setAttribute("${attribute}") (an inline handler: use addEventListener)`);
        }
      }
      if (ts.isNewExpression(n) && ts.isIdentifier(strip(n.expression)) && strip(n.expression).text === 'Function') add(n, 'new Function()');
      if (ts.isNewExpression(n) && ts.isIdentifier(strip(n.expression)) && strip(n.expression).text === 'DOMParser') add(n, 'DOMParser (no HTML text is parsed: clone a <template>)');
      if (ts.isCallExpression(n)) {
        const callee = strip(n.expression);
        const method = ts.isPropertyAccessExpression(callee) ? callee.name.text : ts.isElementAccessExpression(callee) && ts.isStringLiteralLike(callee.argumentExpression) ? callee.argumentExpression.text : null;
        if (method === 'createContextualFragment' || method === 'setHTMLUnsafe') add(n, `${method}() (no HTML text is parsed: clone a <template>)`);
      }
      if (ts.isBinaryExpression(n) && n.operatorToken.kind >= ts.SyntaxKind.FirstAssignment && n.operatorToken.kind <= ts.SyntaxKind.LastAssignment) {
        const target = strip(n.left);
        const member = (x) => (ts.isPropertyAccessExpression(x) ? x.name.text : ts.isElementAccessExpression(x) && ts.isStringLiteralLike(x.argumentExpression) ? x.argumentExpression.text : null);
        const of = (x) => (ts.isPropertyAccessExpression(x) || ts.isElementAccessExpression(x) ? strip(x.expression) : null);
        const name = member(target);
        if (name === 'srcdoc') add(n, 'srcdoc (it is HTML text a frame parses)');
        else if (name === 'style' && !(ts.isPropertyAccessExpression(target) && target.expression.kind === ts.SyntaxKind.ThisKeyword)) add(n, 'a write of .style (it is a style string: set element.style.<property>, or use a CSS class)');
        else if (name === 'cssText' && of(target) !== null && member(of(target)) === 'style') add(n, 'a write of .style.cssText (it is a style string: set element.style.<property>, or use a CSS class)');
      }
      ts.forEachChild(n, visit);
    };
    visit(sf);
  }
  return out;
}

/**
 * The `tsc --strict` errors of the listed files (repo-relative paths), as `path:line:col TSxxxx message`: for each project of the table
 * (PROJECTS), the program of its files and those of the projects it references (`programFiles`), strict, no emit, `types: []`, with the
 * project's own options; only the diagnostics of the files the project lists, and of the listed files, are kept.
 */
export function strictProblems(root, files) {
  const out = [];
  forProjects(root, files, (program, sf) => {
    for (const d of [...program.getSyntacticDiagnostics(sf), ...program.getSemanticDiagnostics(sf)]) {
      const { line, character } = sf.getLineAndCharacterOfPosition(d.start ?? 0);
      out.push(`${relative(root, sf.fileName).split(sep).join('/')}:${line + 1}:${character + 1} TS${d.code} ${ts.flattenDiagnosticMessageText(d.messageText, ' ')}`);
    }
  });
  return out;
}

/** The program of a project of the table: its files and those of the projects it references, its config's options, strict, no emit, `types: []`. */
function strictProgram(root, project) {
  const configPath = join(root, project.config);
  const read = ts.readConfigFile(configPath, ts.sys.readFile);
  if (read.error) throw new Error(ts.flattenDiagnosticMessageText(read.error.messageText, '\n'));
  const parsed = ts.parseJsonConfigFileContent(read.config, ts.sys, dirname(configPath));
  const options = { ...parsed.options, strict: true, noEmit: true, types: [], composite: false, declaration: false };
  return ts.createProgram({ rootNames: programFiles(root, project.name).map((f) => join(root, f)), options });
}

/**
 * Calls `visit(program, sourceFile)` for each file of `files` (repo-relative) that a project of the table lists, with the program of that project
 * (strictProgram); a project with no listed file builds no program, and a file is visited once, by its own project.
 */
function forProjects(root, files, visit) {
  const wanted = new Set(files.map((f) => resolve(root, f)));
  for (const project of PROJECTS) {
    const own = new Set(projectFiles(root).filter((p) => p.project === project.name).map((p) => resolve(root, p.path)));
    if (![...own].some((f) => wanted.has(f))) continue;
    const program = strictProgram(root, project);
    for (const sf of program.getSourceFiles()) {
      if (own.has(resolve(sf.fileName)) && wanted.has(resolve(sf.fileName))) visit(program, sf);
    }
  }
}

/**
 * The style of the listed files that only the compiler can judge (AP-T5, batch 2), as `path:line: <label>`, over the same programs
 * as strictProblems: a method or function with a body and no return type (`: void` included: the signature says what a call gives);
 * `Array<T>` where `T[]` is the form (a union is `(A | B)[]`); a local declared `const x: T = <expression>` whose initializer already
 * has the type `T` the checker would infer for `const x = <expression>` (a `let` widens a literal, a `const` keeps it); an annotation
 * that widens or narrows is kept; a truthiness test of a value that can be null; `!(a === b)`; `=== null` and `!== null`; a loose test of
 * `length`; a function called at once; an arrow function whose block is one return; a single-quoted string that holds no double quote;
 * a TypeScript parameter property.
 */
export function styleProblems(root, files) {
  const out = [];
  forProjects(root, files, (program, sf) => {
    const checker = program.getTypeChecker();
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
  });
  return [...new Set(out)];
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
  [/__interfaces: string\[\] = \[\];/g, 'empty __interfaces', () => ''],                                                                    // a class that implements no interface has no list
  // `(Object as unknown as { setPrototypeOf(...) })`: src/types/es-floor.d.ts declares Object.setPrototypeOf, so the call is plain (item 82, P3b-J)
  [/as unknown as \{ setPrototypeOf/g, 'cast declaring Object.setPrototypeOf (es-floor.d.ts declares it)', () => ''],
];

/** The JSweet idioms of the listed files (repo-relative paths), as `path:line: <label> <text>`; none in a finished file. Then each `java.*`, `javax.*` or `sun.*` code reference (P2-T5), in the order of the tree. */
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
    // the library classes are plain globals (page-code wave, plan 2): a java.*, javax.* or sun.* name in code is refused. Read from the syntax
    // tree, so a comment and a `__class` string (a Java identity) are not code.
    for (const r of referencesIn(f, text)) {
      // the plain name is the Java simple name, except where P2-A renamed it (`java.awt.geom.Path2D` is `GeomPath2D`)
      const plain = r.kind === 'namespace' ? 'remove the namespace wrapper' : r.name.includes('.') ? `write ${TS_NAMES[r.name] ?? r.name.slice(r.name.lastIndexOf('.') + 1)}` : 'write the class name';
      out.push(`${f}:${r.line}: java.* reference ${r.name} (the library classes are plain globals: ${plain})`);
    }
  }
  // the Java-style bridge names have plain names (page-code wave, plan 3, ruling P3-A): an old name in code is refused, read from the syntax tree
  // and the type checker, so a comment, a `__classes` string, `GeomPath2D.Float` and a local of the same name are not references
  for (const r of bridgeNameReferences(root, files)) {
    out.push(`${r.path}:${r.line}: old bridge name ${r.old} (write ${BRIDGE_NAMES.find((e) => e.old === r.old).name})`);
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

/** The page's HTML files (`page/*.html`): no inline code of any kind, templates included (P6-T1; the page's policy allows only `'self'` scripts and styles). As `path:line: <label>`. */
export function pageHtmlProblems(root) {
  const dir = join(root, 'page');
  const out = [];
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir).filter((n) => n.endsWith('.html')).sort()) {
    const text = readFileSync(join(dir, name), 'utf8');
    const lineOf = (pos) => text.slice(0, pos).split('\n').length;
    const add = (pos, label) => out.push(`page/${name}:${lineOf(pos)}: ${label}`);
    // tags and comments, in order; a script's or style's body is skipped as text
    const TAG = /<!--[\s\S]*?-->|<([a-zA-Z][\w:-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g;
    const ATTR = /([^\s"'<>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
    let m;
    while ((m = TAG.exec(text)) !== null) {
      if (m[1] === undefined) continue;
      const tag = m[1].toLowerCase();
      const attrs = [...m[2].matchAll(ATTR)].map((a) => ({ name: a[1].toLowerCase(), value: a[2] ?? a[3] ?? a[4] ?? '' }));
      for (const a of attrs) {
        if (a.name === 'style') add(m.index, 'style attribute (use a CSS class)');
        else if (a.name === 'srcdoc') add(m.index, 'srcdoc attribute (it is HTML text a frame parses)');
        else if (a.name.startsWith('on')) add(m.index, `${a.name} attribute (an inline handler: use addEventListener)`);
        // eslint-disable-next-line no-control-regex
        if (/^[\s\u0000-\u001f]*javascript:/i.test(a.value) && a.name !== 'value') add(m.index, `javascript: URL in ${a.name}`);
      }
      if (tag === 'script' || tag === 'style') {
        const end = text.toLowerCase().indexOf(`</${tag}`, TAG.lastIndex);
        if (tag === 'script') {
          const src = attrs.some((a) => a.name === 'src');
          const type = attrs.find((a) => a.name === 'type');
          if (!src && !(type !== undefined && type.value.trim().toLowerCase() === 'application/json')) add(m.index, 'inline <script> (use a file or type="application/json")');
        } else add(m.index, 'inline <style> (use a stylesheet file)');
        TAG.lastIndex = end === -1 ? text.length : end;
      }
    }
  }
  return out;
}

function main(argv) {
  const mode = argv[0];
  if ((mode !== '--check' && mode !== '--history') || argv.length > 2) {
    console.error('usage: node bin/lib/strict-check.mjs --check [<root>] | --history [<repo>]');
    return 2;
  }
  const root = resolve(argv[1] ?? join(dirname(fileURLToPath(import.meta.url)), '../..'));
  const core = projectFiles(root).map((p) => p.path);
  let list;
  try { list = readList(root); } catch (e) {
    console.error(e.message);
    return 1;
  }
  let problems;
  if (mode === '--check') {
    const page = [...core, ...pageFilesOnDisk(root)].filter((f) => f.startsWith('sh3djs/src/') && !f.startsWith('sh3djs/src/core/'));
    problems = [...projectProblems(root), ...pageBanProblems(root, [...new Set(page)].sort()), ...pageHtmlProblems(root), ...pageListProblems(list, core), ...listProblems(list, core)];
    if (problems.length === 0) problems = [...strictProblems(root, list), ...anyProblems(root, list), ...idiomProblems(root, list), ...styleProblems(root, list)];
  } else {
    if (!existsSync(join(root, '.git'))) throw new Error(`${root} has no .git`);
    // a page file that leaves the config but stays on disk is still known: it may not leave the strict list unseen
    problems = historyProblems(root, list, [...core, ...pageFilesOnDisk(root)]);
  }
  for (const p of problems) console.error(p);
  return problems.length === 0 ? 0 : 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
