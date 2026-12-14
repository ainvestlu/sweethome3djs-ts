// bin/lib/bridge-names.mjs: the table and the scanner of the Java-style bridge names of `sh3djs/src/core.js` (`Float`, `JavaString`,
// `IllegalArgumentException`, `System.arraycopy`, ...) that the page-code wave's plan 3 renames to plain TypeScript names (ruling P3-A).
// The table is data: `BRIDGE_NAMES`. The scanner counts every code reference to an old name in the page, the core, the tests and the
// tools, so each family task can prove its names are gone and the last one can refuse a new one. It reads the syntax tree and asks the
// type checker whether an identifier is the global or a local of the same name (`var Float = 1`, a parameter, a test's own `Float`):
// comments, strings and templates are never code, a property name (`GeomPath2D.Float`) is not the global. A harness reference
// (`page.Float`, `const { Float } = loadCore()`) is code too: the test harness's global object holds the bridges.
// CLI: node bin/lib/bridge-names.mjs [--root <dir>] [--family errors|text|numbers|events|formats|all] [--check] [--collisions] [--strings]
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { javaNameFiles, areaOf, topLevelNames } from './java-names.mjs';

const ts = createRequire(import.meta.url)('typescript');
const ROOT = fileURLToPath(new URL('../..', import.meta.url));

const exceptions = ['IllegalArgument', 'IllegalState', 'UnsupportedOperation', 'NoSuchElement', 'IndexOutOfBounds', 'Arithmetic', 'NumberFormat',
  'EmptyStack', 'ConcurrentModification', 'ClassCast', 'Parse'];

/**
 * P3-A's table. `old` is what the code names today: a global (`Float`) or a member of one (`System.arraycopy`, with `member` set to its
 * last segment); `name` what it becomes (a moved member's `name` is the new `Namespace.member`, as is a function that becomes a member:
 * `parseJavaInteger` -> `Ints.parseInRange`). `family` is the task that converts it: errors, text (strings, characters, enums, the
 * runtime helpers, locale, ids, key strokes), numbers (the wrappers, the `Math` patches, the float paths), events (the hash map keys,
 * property change support and what it reads) or formats. `toLocaleStringUniversal` and `parseLocalizedNumber` keep their names and
 * become private to `DecimalFormat.ts`, so they are not in the table (ruling P3-T1-3).
 */
export const BRIDGE_NAMES = [
  { old: 'javaException', name: 'errorClass', family: 'errors' },
  ...exceptions.map((stem) => ({ old: `${stem}Exception`, name: `${stem}Error`, family: 'errors' })),
  { old: 'JavaString', name: 'Strings', family: 'text' },
  { old: 'characterDigit', name: 'Chars.digit', family: 'text' },
  { old: 'characterDigit.isDecimal', name: 'Chars.isDecimal', family: 'text', member: 'isDecimal' },
  { old: 'Enum', name: 'Enums', family: 'text' },
  { old: 'System.arraycopy', name: 'Arrays.arraycopy', family: 'text', member: 'arraycopy' },
  { old: 'System.identityHashCode', name: 'Objects.identityHashCode', family: 'text', member: 'identityHashCode' },
  { old: 'Locale', name: 'Locales', family: 'text' },
  { old: 'UUID', name: 'Uuids', family: 'text' },
  { old: 'KeyStroke', name: 'KeyStrokes', family: 'text' },
  { old: 'Float', name: 'Floats', family: 'numbers' },
  { old: 'Double', name: 'Doubles', family: 'numbers' },
  { old: 'Integer', name: 'Ints', family: 'numbers' },
  { old: 'Long', name: 'Longs', family: 'numbers' },
  { old: 'parseJavaInteger', name: 'Ints.parseInRange', family: 'numbers' },
  { old: 'Boolean.unbox', name: 'Booleans.unbox', family: 'numbers', member: 'unbox' },
  { old: 'Math.toDegrees', name: 'Angles.toDegrees', family: 'numbers', member: 'toDegrees' },
  { old: 'Math.toRadians', name: 'Angles.toRadians', family: 'numbers', member: 'toRadians' },
  { old: 'Math.roundToInt', name: 'Rounding.roundToInt', family: 'numbers', member: 'roundToInt' },
  { old: 'Math.roundToLong', name: 'Rounding.roundToLong', family: 'numbers', member: 'roundToLong' },
  { old: 'Math.roundToLongAsInt', name: 'Rounding.roundToLongAsInt', family: 'numbers', member: 'roundToLongAsInt' },
  { old: 'Math.signum', name: 'Math.sign', family: 'numbers', member: 'signum' },
  { old: 'Path2DFloat', name: 'FloatPaths', family: 'numbers' },
  { old: 'JavaHashMapKeys', name: 'HashMapKeys', family: 'events' },
  { old: 'JavaKeySet', name: 'HashMapKeySet', family: 'events' },
  { old: 'JavaKeyIterator', name: 'HashMapKeyIterator', family: 'events' },
];

export const FAMILIES = ['errors', 'text', 'numbers', 'events', 'formats'];

const split = (e) => (e.member ? e.old.slice(0, e.old.length - e.member.length - 1) : e.old);
/** Whole globals by their old name. */
const WHOLE = new Map(BRIDGE_NAMES.filter((e) => !e.member).map((e) => [e.old, e]));
/** Member entries: object -> member -> entry (`System` -> `arraycopy`). */
const MEMBERS = new Map();
for (const e of BRIDGE_NAMES) if (e.member) MEMBERS.set(split(e), { ...(MEMBERS.get(split(e)) ?? {}), [e.member]: e });
/** Files that declare the bridges (they are the global, whatever declares a local of the same name elsewhere). */
const DECLARING = (p) => p === 'sh3djs/src/core.js' || p.startsWith('sh3djs/src/bridges/') || p.startsWith('sh3djs/src/core/types/') || p.startsWith('sh3djs/src/types/');
/** `bridgeNameFiles`: the files of `java-names.mjs` plus the bridges project (already below `sh3djs/src/`, listed so it stays in the set whatever java-names.mjs scans). */
export function bridgeNameFiles(root = ROOT) {
  const files = new Set(javaNameFiles(root));
  const bridges = javaNameFiles(root).filter((f) => f.startsWith('sh3djs/src/bridges/'));
  for (const f of bridges) files.add(f);
  return [...files].filter((f) => f !== 'bin/lib/bridge-names.mjs' && f !== 'tests/unit/bridge-names.test.mjs').sort();
}

const unwrap = (e) => { let x = e; while (ts.isParenthesizedExpression(x) || ts.isAwaitExpression(x) || ts.isNonNullExpression(x) || ts.isAsExpression(x)) x = x.expression; return x; };

/** The references of `files` (relative to `root`): `{ path, line, old, kind }`; `family` keeps one family (`all` or absent: every one). */
export function bridgeNameReferences(root, files, family = 'all') {
  const abs = files.map((f) => resolve(root, f));
  const program = ts.createProgram(abs, { allowJs: true, checkJs: false, noLib: true, noResolve: true, types: [], skipLibCheck: true,
    target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext });
  const checker = program.getTypeChecker();
  const rel = (sf) => resolve(sf.fileName).slice(resolve(root).length + 1).split('\\').join('/');
  const out = [];
  for (const path of files) {
    const sf = program.getSourceFile(resolve(root, path));
    if (!sf) continue;
    const add = (n, entry, kind) => {
      if (family === 'all' || entry.family === family) out.push({ path, line: sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1, old: entry.old, kind });
    };
    const symbolOf = (id) => {
      const p = id.parent;
      return p && ts.isShorthandPropertyAssignment(p) && p.name === id ? checker.getShorthandAssignmentValueSymbol(p) : checker.getSymbolAtLocation(id);
    };
    /** An identifier that names the global: nothing declares it, or a declaring file does; a declaration of the same name elsewhere is a local. */
    const isGlobal = (id) => {
      const sym = symbolOf(id);
      if (!sym || !sym.declarations || sym.declarations.length === 0) return true;
      return sym.declarations.some((d) => DECLARING(rel(d.getSourceFile())));
    };
    const harnessCache = new Map();
    /** An expression that is the test harness's global object: `page` (a parameter or unresolved), a `loadCore(...)` call or a binding initialised from one. */
    const isHarness = (e, depth = 0) => {
      const x = unwrap(e);
      if (ts.isCallExpression(x)) return ts.isIdentifier(x.expression) && x.expression.text === 'loadCore';
      if (!ts.isIdentifier(x) || depth > 3) return false;
      const sym = checker.getSymbolAtLocation(x);
      if (!sym || !sym.declarations || sym.declarations.length === 0) return x.text === 'page';
      if (harnessCache.has(sym)) return harnessCache.get(sym);
      const r = sym.declarations.some((d) => (ts.isParameter(d) && ts.isIdentifier(d.name) && d.name.text === 'page')
        || (ts.isVariableDeclaration(d) && ts.isIdentifier(d.name) && d.initializer !== undefined && isHarness(d.initializer, depth + 1)));
      harnessCache.set(sym, r);
      return r;
    };
    /** A local that holds a bridge taken from the harness (`const { Float } = page`, `const F = page.Float`): its uses name the bridge too. */
    const harnessAlias = (id) => {
      if (ts.isVariableDeclaration(id.parent) && id.parent.name === id) return undefined; // the alias's own declaration: its initialiser is the harness reference
      const sym = checker.getSymbolAtLocation(id);
      if (!sym || !sym.declarations) return undefined;
      for (const d of sym.declarations) {
        if (ts.isBindingElement(d) && ts.isObjectBindingPattern(d.parent) && ts.isVariableDeclaration(d.parent.parent) && d.parent.parent.initializer
          && isHarness(d.parent.parent.initializer)) {
          const key = d.propertyName ? (ts.isIdentifier(d.propertyName) || ts.isStringLiteralLike(d.propertyName) ? d.propertyName.text : null) : d.name.text;
          if (key !== null && WHOLE.has(key)) return WHOLE.get(key);
        }
        if (ts.isVariableDeclaration(d) && d.initializer) {
          const x = unwrap(d.initializer);
          const key = ts.isPropertyAccessExpression(x) ? x.name.text : (ts.isElementAccessExpression(x) && ts.isStringLiteralLike(x.argumentExpression) ? x.argumentExpression.text : null);
          if (key !== null && WHOLE.has(key) && (ts.isPropertyAccessExpression(x) || ts.isElementAccessExpression(x)) && isHarness(x.expression)) return WHOLE.get(key);
        }
      }
      return undefined;
    };
    const inDeclaringFile = DECLARING(path);
    const visit = (n) => {
      const p = n.parent;
      // the harness: `page.Float`, `page["Float"]`, `page.System.arraycopy`
      if ((ts.isPropertyAccessExpression(n) || ts.isElementAccessExpression(n)) && isHarness(n.expression)) {
        const key = ts.isPropertyAccessExpression(n) ? n.name.text : (n.argumentExpression && ts.isStringLiteralLike(n.argumentExpression) ? n.argumentExpression.text : null);
        if (key !== null) {
          const member = p && ts.isPropertyAccessExpression(p) && p.expression === n ? MEMBERS.get(key)?.[p.name.text] : undefined;
          if (member) add(n, member, 'harness');
          else if (WHOLE.has(key)) add(n, WHOLE.get(key), 'harness');
        }
      }
      // `const { Float } = loadCore()`, `const { Float: F } = page`
      if (ts.isBindingElement(n) && ts.isObjectBindingPattern(n.parent) && ts.isVariableDeclaration(n.parent.parent) && n.parent.parent.initializer
        && isHarness(n.parent.parent.initializer)) {
        const key = n.propertyName ? (ts.isIdentifier(n.propertyName) || ts.isStringLiteralLike(n.propertyName) ? n.propertyName.text : null) : (ts.isIdentifier(n.name) ? n.name.text : null);
        if (key !== null && WHOLE.has(key)) add(n, WHOLE.get(key), 'harness');
      }
      if (ts.isIdentifier(n)) {
        const isName = (ts.isPropertyAccessExpression(p) && p.name === n) || (ts.isQualifiedName(p) && p.right === n)
          || ((ts.isPropertyAssignment(p) || ts.isMethodDeclaration(p) || ts.isPropertyDeclaration(p) || ts.isPropertySignature(p) || ts.isMethodSignature(p)
            || ts.isEnumMember(p) || ts.isGetAccessor(p) || ts.isSetAccessor(p) || ts.isPropertyAssignment(p)) && p.name === n)
          || (ts.isBindingElement(p) && (p.propertyName === n || (ts.isObjectBindingPattern(p.parent) && ts.isVariableDeclaration(p.parent.parent) && p.parent.parent.initializer !== undefined && isHarness(p.parent.parent.initializer))))
          || ts.isImportSpecifier(p) || ts.isExportSpecifier(p) || ts.isLabeledStatement(p) || ts.isJsxAttribute(p);
        const alias = isName ? undefined : harnessAlias(n);
        if (alias) add(n, alias, 'harness');
        else if (!isName && (WHOLE.has(n.text) || MEMBERS.has(n.text)) && isGlobal(n)) {
          const accessed = p && ts.isPropertyAccessExpression(p) && p.expression === n ? MEMBERS.get(n.text)?.[p.name.text] : undefined;
          const declName = (ts.isFunctionDeclaration(p) || ts.isClassDeclaration(p) || ts.isVariableDeclaration(p) || ts.isModuleDeclaration(p) || ts.isInterfaceDeclaration(p)
            || ts.isTypeAliasDeclaration(p) || ts.isEnumDeclaration(p)) && p.name === n;
          if (accessed) add(n, accessed, inDeclaringFile && ts.isBinaryExpression(p.parent) && p.parent.left === p ? 'declaration' : 'use');
          else if (WHOLE.has(n.text)) add(n, WHOLE.get(n.text), declName && inDeclaringFile ? 'declaration' : 'use');
        }
      }
      // a member declared where the global is: `interface Math { signum(...) }`, `declare namespace System { function arraycopy }`, `interface BooleanConstructor { unbox }`
      if (inDeclaringFile && (ts.isMethodSignature(n) || ts.isPropertySignature(n) || ts.isFunctionDeclaration(n) || ts.isMethodDeclaration(n)) && n.name && ts.isIdentifier(n.name)
        && p && (ts.isInterfaceDeclaration(p) || ts.isModuleBlock(p) || ts.isClassDeclaration(p))) {
        const owner = ts.isModuleBlock(p) ? p.parent.name : p.name;
        if (owner && ts.isIdentifier(owner)) {
          const m = MEMBERS.get(owner.text.replace(/Constructor$/, ''))?.[n.name.text];
          if (m) add(n.name, m, 'declaration');
        }
      }
      ts.forEachChild(n, visit);
    };
    visit(sf);
  }
  return out;
}

/** The plain names that something else already declares: the core's and the page's top-level names, the browser libs and Firefox's own globals. `[{ name, where }]`. */
export function bridgeNameCollisions(root = ROOT) {
  const plain = new Set();
  for (const e of BRIDGE_NAMES) plain.add(e.name.split('.')[0]);
  const reused = new Set(['Arrays', 'Objects', 'Math']); // existing bridge or built-in namespaces the members move into: not new names
  for (const n of reused) plain.delete(n);
  const where = new Map();
  const add = (name, why) => where.set(name, [...(where.get(name) ?? []), why]);
  for (const f of bridgeNameFiles(root)) {
    if (!f.startsWith('sh3djs/src/') && !f.startsWith('dev/')) continue;
    const text = readFileSync(join(root, f), 'utf8');
    for (const n of topLevelNames(f, text)) if (plain.has(n)) add(n, f);
  }
  const libDir = join(root, 'node_modules/typescript/lib');
  for (const lib of ['lib.dom.d.ts', 'lib.webworker.d.ts', 'lib.es5.d.ts', 'lib.es2015.core.d.ts', 'lib.es2015.collection.d.ts', 'lib.es2015.symbol.d.ts']) {
    for (const n of topLevelNames(lib, readFileSync(join(libDir, lib), 'utf8'))) if (plain.has(n)) add(n, lib);
  }
  return [...where].map(([name, w]) => ({ name, where: w })).sort((a, b) => (a.name < b.name ? -1 : 1));
}

/** A string that reads as code naming a bridge name in a code position (`new IllegalArgumentException(`, `Float.toString(`), not a prose title (`"Float.toString prints ..."`). */
const CODE_BEFORE = '(?:\\bnew |\\binstanceof |\\breturn |[=;{(,]\\s*|^\\s*|\\n\\s*)';
const mentionRegexes = BRIDGE_NAMES.map((e) => ({ e, re: new RegExp(`${CODE_BEFORE}${e.old.replace('.', '\\.')}(?![\\w$])`) }));
/** A title or a sentence (two plain words in a row) is not code; a lone name (`constructor.name === 'IllegalArgumentException'`) is kept: it names a function that gets renamed. */
const PROSE = /(^|[\s(])[a-z]{2,} [a-z]{2,}([\s,.]|$)/;

/** The string and template literals of the tests and tools that hold a bridge name in a code position: code held in a string (a child process's script, a `vm` source). `[{ path, line, text }]`. */
export function bridgeStringMentions(root, files) {
  const out = [];
  for (const path of files) {
    if (areaOf(path) !== 'tests' && areaOf(path) !== 'tools') continue;
    const sf = ts.createSourceFile(path, readFileSync(join(root, path), 'utf8'), ts.ScriptTarget.Latest, true, path.endsWith('.ts') ? ts.ScriptKind.TS : ts.ScriptKind.JS);
    const visit = (n) => {
      if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) || ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n)) {
        if (!PROSE.test(n.text) && mentionRegexes.some(({ re }) => re.test(n.text))) {
          out.push({ path, line: sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1, text: n.text.replace(/\s+/g, ' ').trim().slice(0, 70) });
        }
      }
      ts.forEachChild(n, visit);
    };
    visit(sf);
  }
  return out;
}

/** The report of a run: the lines and the counts per name, family, area and kind. */
export function report(refs) {
  const familyOfOld = new Map(BRIDGE_NAMES.map((e) => [e.old, e.family]));
  const lines = refs.map((r) => `${r.path}:${r.line}: ${r.old}${r.kind === 'use' ? '' : ` (${r.kind})`}`);
  const count = (key) => {
    const m = new Map();
    for (const r of refs) m.set(key(r), (m.get(key(r)) ?? 0) + 1);
    return [...m].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([k, n]) => `${k}: ${n}`);
  };
  return { lines, byName: count((r) => r.old), byFamily: count((r) => familyOfOld.get(r.old)), byArea: count((r) => areaOf(r.path)), byKind: count((r) => r.kind) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);
  const root = opt('--root') ?? ROOT;
  if (args.includes('--collisions')) {
    for (const c of bridgeNameCollisions(root)) console.log(`${c.name}: ${c.where.join(', ')}`);
  } else if (args.includes('--strings')) {
    for (const m of bridgeStringMentions(root, bridgeNameFiles(root))) console.log(`${m.path}:${m.line}: ${m.text}`);
  } else {
    const family = opt('--family') ?? 'all';
    if (family !== 'all' && !FAMILIES.includes(family)) { console.error(`--family is ${FAMILIES.join(', ')} or all`); process.exit(2); }
    const refs = bridgeNameReferences(root, bridgeNameFiles(root), family);
    const r = report(refs);
    for (const l of r.lines) console.log(l);
    console.log(`\nby name: ${r.byName.join(', ') || 'none'}\nby family: ${r.byFamily.join(', ') || 'none'}\nby area: ${r.byArea.join(', ') || 'none'}\nby kind: ${r.byKind.join(', ') || 'none'}\ntotal: ${refs.length}`);
    console.log(`string mentions in tests and tools (not code, not checked; list them with --strings): ${bridgeStringMentions(root, bridgeNameFiles(root)).length}`);
    if (args.includes('--check') && refs.length) process.exit(1);
  }
}
