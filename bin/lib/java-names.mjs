// bin/lib/java-names.mjs: the scanner of the `java`, `javax` and `sun` namespaces that the code still names (page-code wave, plan 2,
// P2-T1). The library classes of `sh3djs/src/core/lib/` become plain globals; this counts every code reference whose leftmost
// identifier is one of the three roots (property-access chains, qualified type names and `import X = ...` aliases), so each task
// can prove its family is gone and the last one can refuse a new one. Comments, string literals and template text are never code, so
// they are not found: the scanner reads the syntax tree (TypeScript's compiler API parses the JavaScript too), not the text.
// CLI: node bin/lib/java-names.mjs [--root <dir>] [--family geom|stroke|undo|all] [--check] [--collisions [--ruled]] [--strings]
import { createRequire } from 'node:module';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TS_NAMES } from './java-signatures.mjs';

const ts = createRequire(import.meta.url)('typescript');
const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const ROOTS = new Set(['java', 'javax', 'sun']);
/** The package that may follow each root. A variable that holds a Java type (`java.map`, `java.width`) is not a namespace: only these are. */
const PACKAGES = { java: ['awt', 'lang', 'math', 'util', 'io', 'text', 'net', 'nio', 'time', 'security', 'beans'], javax: ['swing', 'imageio', 'vecmath', 'xml'], sun: ['awt', 'java2d', 'misc', 'nio', 'security'] };

/** Folders whose files are not scanned: Java originals and fixtures hold Java names on purpose. */
const SKIPPED = ['tests/unit/fixtures/', 'tests/e2e/fixtures/', 'tests/unit/upstream-junit/'];

const walk = (dir, accept, out = []) => {
  for (const e of readdirSync(dir)) {
    if (e === 'node_modules' || e.startsWith('.')) continue;
    const full = join(dir, e);
    if (statSync(full).isDirectory()) walk(full, accept, out);
    else if (accept(e)) out.push(full);
  }
  return out;
};
const posix = (root, full) => relative(root, full).split(sep).join('/');

/** The scanned set, relative to `root` with `/`: the page's and the core's sources, the tests and the tools; never `sh3djs/dist/` or a fixture. */
export function javaNameFiles(root = ROOT) {
  const dirs = [['sh3djs/src', /\.(ts|js)$/], ['dev', /\.js$/], ['page', /\.js$/], ['tests', /\.(mjs|js|ts)$/], ['bin/lib', /\.mjs$/]];
  const out = [];
  for (const [dir, re] of dirs) {
    let full;
    try { full = join(root, dir); statSync(full); } catch { continue; }
    for (const f of walk(full, (n) => re.test(n))) out.push(posix(root, f));
  }
  return out.filter((f) => !SKIPPED.some((s) => f.startsWith(s))).sort();
}

/** Where a name's code lives: the area the counts are given by. */
export function areaOf(path) {
  if ((path.startsWith('sh3djs/src/core/types/') || path.startsWith('sh3djs/src/types/')) && path.endsWith('.d.ts')) return 'd.ts';
  if (path.startsWith('sh3djs/src/core/')) return 'core TS';
  if (path.startsWith('sh3djs/src/bridges/')) return 'bridges TS';
  if (path.startsWith('sh3djs/src/') || path.startsWith('dev/') || path.startsWith('page/')) return 'page JS'; // the page's .ts files (the .js ones of older commits too) and page/main.js
  if (path.startsWith('tests/')) return 'tests';
  return 'tools';
}

/** The family of a qualified name (the task that renames it): geom, stroke, undo, or other. */
export function familyOf(name) {
  const n = name + '.';
  // PathConsumer2D lives in lib/stroke/; the bare java.awt and sun.awt objects end with the stroke family (Shape and the geom classes are gone by then)
  if (n === 'java.awt.Stroke.' || n === 'java.awt.BasicStroke.' || n === 'sun.awt.geom.PathConsumer2D.' || n === 'java.awt.' || n === 'sun.awt.'
    || n.startsWith('sun.java2d.')) return 'stroke';
  if (n === 'java.awt.Shape.' || ['java.awt.geom.', 'sun.awt.geom.', 'java.lang.'].some((p) => n.startsWith(p))) return 'geom';
  if (['java.math.', 'javax.swing.'].some((p) => n.startsWith(p))) return 'undo';
  return 'other';
}

/** The family of the `lib/` folder that holds a file (`decimal` belongs to the undo family's task), or null for a file outside `lib/`. */
const folderFamily = (path) => {
  const folder = /^sh3djs\/src\/core\/lib\/(\w+)\//.exec(path);
  return folder ? ({ geom: 'geom', stroke: 'stroke', undo: 'undo', decimal: 'undo' }[folder[1]] ?? null) : null;
};

/** The family of a reference: by its name, except a namespace declaration, which belongs to the family of the `lib/` folder that holds the file (`namespace sun.awt.geom` is in both geom and stroke). */
export function refFamily(r) {
  if (r.kind !== 'namespace') return familyOf(r.name);
  return folderFamily(r.path) ?? familyOf(r.name);
}

/** The chain cut at the declaration: after the first segment that starts with a capital (`java.awt.geom.Area`, not `.Area.SEG_CLOSE`). */
const cut = (segments) => {
  const i = segments.findIndex((s) => /^[A-Z]/.test(s));
  return (i < 0 ? segments : segments.slice(0, i + 1)).join('.');
};

const GLOBAL_OBJECTS = new Set(['window', 'globalThis', 'self']);
/** An identifier that only names a property or a member (`x.java`, `{ java: 1 }`, `java() {}`), never a variable. */
const isMemberName = (n) => {
  const p = n.parent;
  if (ts.isPropertyAccessExpression(p) || ts.isPropertyAssignment(p) || ts.isMethodDeclaration(p) || ts.isPropertyDeclaration(p) || ts.isPropertySignature(p)
    || ts.isMethodSignature(p) || ts.isEnumMember(p) || ts.isGetAccessor(p) || ts.isSetAccessor(p)) return p.name === n;
  if (ts.isQualifiedName(p)) return p.right === n;
  return ts.isBindingElement(p) && p.propertyName === n;
};

const isRoot = (segments, i) => ROOTS.has(segments[i]) && i + 1 < segments.length && PACKAGES[segments[i]].includes(segments[i + 1]);

/**
 * The references of one source text: `{ line, name, kind }`. `kind` is `use` for a chain with a root (`java`, `javax`, `sun`) followed by a
 * package, wherever it stands in the chain (`java.awt.geom.Area`, `page.java.awt.geom.Area`, `lib.sun.awt.geom.X`), and `namespace` for a
 * `namespace java.awt.geom {` declaration (the outermost one, with a lone nested namespace added to its name), and `bare` for the root itself
 * used as a name in the core and the page (`typeof java`, `java["awt"]`, `const java = ...`, `window.java`, `globalThis.java`): the global no longer exists, so any such use is a
 * ReferenceError or a stale local (P2-T1-3). A root used as a property name (`lib.java`, `{ java: 1 }`) and a root followed by a package (a `use`) are not `bare`.
 */
export function referencesIn(path, text) {
  const kind = path.endsWith('.ts') ? ts.ScriptKind.TS : ts.ScriptKind.JS;
  const sf = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, kind);
  const found = [];
  // a `bare` root is judged in the code that ran with the namespaces (the core and the page); a test or a tool may name a local `java` (the Java value it compares with)
  const inCode = !['tests', 'tools'].includes(areaOf(path));
  const add = (n, name, k) => found.push({ line: sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1, name, kind: k });
  const visit = (n) => {
    const names = [];
    if (ts.isPropertyAccessExpression(n) && !(ts.isPropertyAccessExpression(n.parent) && n.parent.expression === n)) {
      let x = n;
      while (ts.isPropertyAccessExpression(x)) { names.push(x.name.text); x = x.expression; }
      if (ts.isIdentifier(x)) names.push(x.text);
    } else if (ts.isQualifiedName(n) && !(ts.isQualifiedName(n.parent) && n.parent.left === n)) {
      let x = n;
      while (ts.isQualifiedName(x)) { names.push(x.right.text); x = x.left; }
      if (ts.isIdentifier(x)) names.push(x.text);
    }
    if (names.length) {
      const segments = names.reverse();
      const i = segments.findIndex((_, k) => isRoot(segments, k));
      if (i >= 0) add(n, cut(segments.slice(i)), 'use');
    }
    if (ts.isModuleDeclaration(n) && ts.isIdentifier(n.name) && ROOTS.has(n.name.text) && !(ts.isModuleBlock(n.parent) || ts.isModuleDeclaration(n.parent))) {
      const parts = [n.name.text];
      let m = n;
      for (;;) {
        const b = m.body;
        if (b && ts.isModuleDeclaration(b)) { parts.push(b.name.text); m = b; }
        else if (b && ts.isModuleBlock(b) && b.statements.length === 1 && ts.isModuleDeclaration(b.statements[0])) { parts.push(b.statements[0].name.text); m = b.statements[0]; }
        else break;
      }
      add(n, parts.join('.'), 'namespace');
    }
    // a root alone: a variable or a global object's member (a chain with a package after it is the `use` above; a namespace name is the `namespace`)
    const followedByPackage = (id) => {
      const p = id.parent;
      if (ts.isPropertyAccessExpression(p) && p.expression === id) return PACKAGES[id.text].includes(p.name.text);
      return ts.isQualifiedName(p) && p.left === id && PACKAGES[id.text].includes(p.right.text);
    };
    if (inCode && ts.isIdentifier(n) && ROOTS.has(n.text) && !isMemberName(n) && !ts.isModuleDeclaration(n.parent) && !followedByPackage(n)) add(n, n.text, 'bare');
    if (inCode && ts.isPropertyAccessExpression(n) && ROOTS.has(n.name.text) && ts.isIdentifier(n.expression) && GLOBAL_OBJECTS.has(n.expression.text)
      && !followedByPackage(n.name) && !(ts.isPropertyAccessExpression(n.parent) && n.parent.expression === n && PACKAGES[n.name.text].includes(n.parent.name.text))) add(n, n.name.text, 'bare');
    if (inCode && ts.isElementAccessExpression(n) && ts.isIdentifier(n.expression) && GLOBAL_OBJECTS.has(n.expression.text)
      && ts.isStringLiteralLike(n.argumentExpression) && ROOTS.has(n.argumentExpression.text)) add(n, n.argumentExpression.text, 'bare');
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return found;
}

/** Every code reference of `files` (relative to `root`): `{ path, line, name }`. */
export function javaNameReferences(root, files) {
  const out = [];
  for (const path of files) for (const r of referencesIn(path, readFileSync(join(root, path), 'utf8'))) out.push({ path, ...r });
  return out;
}

/** The names a source file declares at its top level (functions, classes, enums, interfaces, types, variables, namespaces, `declare` ones too). */
export function topLevelNames(path, text) {
  const sf = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, false, path.endsWith('.ts') ? ts.ScriptKind.TS : ts.ScriptKind.JS);
  const names = new Set();
  for (const s of sf.statements) {
    if (ts.isVariableStatement(s)) for (const d of s.declarationList.declarations) { if (ts.isIdentifier(d.name)) names.add(d.name.text); }
    else if (s.name && ts.isIdentifier(s.name)) names.add(s.name.text);
  }
  return names;
}

/** Browser globals that no TypeScript lib declares. */
const UNDECLARED_BROWSER_GLOBALS = ['InternalError'];
/** The families of `lib/` that the plan flattens: their sources declare the names themselves, so they are not "the core's". */
const FLATTENED_DIRS = ['geom', 'stroke', 'undo', 'decimal'].map((d) => `sh3djs/src/core/lib/${d}/`);
/** The names ruling P2-A gives the library types (`TS_NAMES` takes them as each task renames its family). */
export const RULED_NAMES = { 'java.awt.geom.Path2D': 'GeomPath2D', 'sun.awt.geom.Curve': 'AreaCurve', 'sun.java2d.pisces.Curve': 'StrokeCurve',
  'java.lang.InternalError': 'GeomInternalError', 'sun.java2d.pisces.Helpers': 'StrokeHelpers' };

/**
 * What the library files declare once their namespace wrappers are gone: `[{ file, qualified, name }]`, one per declaration directly in a
 * namespace block (a class, interface, enum, function or variable: the private ones too, which become global), and one per namespace
 * `TS_NAMES` lists (`sun.java2d.pisces.Helpers`, whose members stay inside it). A top-level declaration that `names` maps to from a Java name takes that Java name.
 */
export function libraryDeclarations(root, names) {
  const out = new Map();
  // a family whose wrappers are gone declares its classes at the top level of its files: the qualified name is the Java one the table maps to,
  // looked up among the entries of the file's own family (two families may map to one TS name: that is a collision, not one declaration)
  const javaOfFamily = (family) => new Map(Object.entries(names).filter(([java]) => familyOf(java) === family).map(([java, name]) => [name, java]));
  for (const f of javaNameFiles(root)) {
    if (!FLATTENED_DIRS.some((d) => f.startsWith(d))) continue;
    const javaOf = javaOfFamily(folderFamily(f));
    const seen = new Set(); // one file declares a name once (a class and its merged namespace); two files declaring it are two declarations
    const sf = ts.createSourceFile(f, readFileSync(join(root, f), 'utf8'), ts.ScriptTarget.Latest, false, ts.ScriptKind.TS);
    const declare = (name, path) => { const q = path.length === 0 && javaOf.has(name) && javaOf.get(name) !== name ? javaOf.get(name) : [...path, name].join('.'); if (!seen.has(q)) { seen.add(q); out.set(f + ' ' + q, { file: f, qualified: q, name }); } };
    const walkBlock = (statements, path) => {
      for (const st of statements) {
        if (ts.isModuleDeclaration(st)) walkModule(st, path);
        else if (ts.isImportEqualsDeclaration(st)) continue; // an alias of another namespace's class: it goes with the wrapper
        else if (ts.isVariableStatement(st)) { for (const d of st.declarationList.declarations) if (ts.isIdentifier(d.name)) declare(d.name.text, path); }
        else if (st.name && ts.isIdentifier(st.name)) declare(st.name.text, path);
      }
    };
    const walkModule = (m, path) => {
      const q = [...path, m.name.text];
      if (Object.hasOwn(names, q.join('.')) || (path.length === 0 && !ROOTS.has(m.name.text))) { declare(m.name.text, path); return; } // a namespace that is not a wrapper keeps its members inside it
      if (m.body && ts.isModuleDeclaration(m.body)) walkModule(m.body, q);
      else if (m.body) walkBlock(m.body.statements, q);
    };
    walkBlock(sf.statements, []);
  }
  return [...out.values()];
}

/**
 * The flattened names that something else already declares: the name of every library declaration after its wrapper is gone (the last
 * segment of its `names` entry, else its own name: the private members of a namespace become global too), against the core's and the
 * page's top-level names, the TypeScript browser libs (`lib.dom.d.ts`, `lib.webworker.d.ts`, `lib.es5.d.ts`), a browser global that no lib
 * declares (`InternalError`) and another flattened name (two declarations with one name). `[{ name, where }]`, sorted by name.
 */
export function flattenedNameCollisions(root = ROOT, names = TS_NAMES) {
  const leaf = (q) => q.slice(q.lastIndexOf('.') + 1);
  const declared = libraryDeclarations(root, names).map((d) => ({ ...d, flat: Object.hasOwn(names, d.qualified) ? leaf(names[d.qualified]) : d.name }));
  const flattened = new Set(declared.map((d) => d.flat));
  const where = new Map();
  const add = (name, why) => where.set(name, [...(where.get(name) ?? []), why]);
  for (const name of flattened) if (declared.filter((d) => d.flat === name).length > 1) add(name, 'another flattened name');
  for (const f of javaNameFiles(root)) {
    if (!f.startsWith('sh3djs/src/') || FLATTENED_DIRS.some((d) => f.startsWith(d))) continue;
    for (const n of topLevelNames(f, readFileSync(join(root, f), 'utf8'))) if (flattened.has(n)) add(n, f);
  }
  const libDir = join(root, 'node_modules/typescript/lib');
  for (const lib of ['lib.dom.d.ts', 'lib.webworker.d.ts', 'lib.es5.d.ts']) {
    for (const n of topLevelNames(lib, readFileSync(join(libDir, lib), 'utf8'))) if (flattened.has(n)) add(n, lib);
  }
  for (const n of UNDECLARED_BROWSER_GLOBALS) if (flattened.has(n)) add(n, 'a browser global');
  return [...where].map(([name, w]) => ({ name, where: w })).sort((a, b) => (a.name < b.name ? -1 : 1));
}

/** The report of a run: the lines and the counts per family, per area and per kind. */
export function report(refs, family = 'all') {
  const kept = refs.filter((r) => family === 'all' || refFamily(r) === family);
  const lines = kept.map((r) => `${r.path}:${r.line}: ${r.name}${r.kind === 'namespace' ? ' (namespace declaration)' : ''}`);
  const count = (key) => {
    const m = new Map();
    for (const r of kept) m.set(key(r), (m.get(key(r)) ?? 0) + 1);
    return [...m].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([k, n]) => `${k}: ${n}`);
  };
  return { kept, lines, byFamily: count(refFamily), byArea: count((r) => areaOf(r.path)), byKind: count((r) => r.kind) };
}

/** A string literal that names a qualified Java class and nothing else (`"javax.swing.undo.UndoableEdit"`): a Java identity, not code. */
const JAVA_IDENTITY = /^(java|javax|sun)(\.[a-z0-9]+)+\.[A-Z]\w*(\.\w+)?$/;
/** A mention that reads as code: after `new`, `instanceof`, `return`, `=`, `;`, `{`, `(` at the start of a line, or at the start of the string (not a prose citation such as `(java.util.Arrays.equals)`). */
const MENTION = /(\bnew |\binstanceof |\breturn |[=;{]\s*|^\s*|\n\s*)(java|javax|sun)\.[a-z0-9]+\./;

/**
 * The string and template literals of `files` that hold a Java package name in a code position (`new java.awt.BasicStroke()`, `x = java.math.`) and are not a lone
 * qualified class name: code held in a string (a child process's script, a `new Function` body). They are
 * not code references, so `--check` does not fail on them, but each one is a place a rename has to read: `[{ path, line, text }]`.
 */
export function javaStringMentions(root, files) {
  const out = [];
  for (const path of files) {
    if ((areaOf(path) !== 'tests' && areaOf(path) !== 'tools') || path.endsWith('java-names.mjs') || path.endsWith('java-names.test.mjs')) continue;
    const sf = ts.createSourceFile(path, readFileSync(join(root, path), 'utf8'), ts.ScriptTarget.Latest, true, path.endsWith('.ts') ? ts.ScriptKind.TS : ts.ScriptKind.JS);
    const visit = (n) => {
      if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) || ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n)) {
        if (MENTION.test(n.text) && !JAVA_IDENTITY.test(n.text)) {
          out.push({ path, line: sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1, text: n.text.replace(/\s+/g, ' ').trim().slice(0, 70) });
        }
      }
      ts.forEachChild(n, visit);
    };
    visit(sf);
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);
  const root = opt('--root') ?? ROOT;
  if (args.includes('--collisions')) {
    const ruled = args.includes('--ruled');
    for (const c of flattenedNameCollisions(root, ruled ? { ...TS_NAMES, ...RULED_NAMES } : TS_NAMES)) console.log(`${c.name}: ${c.where.join(', ')}`);
  } else if (args.includes('--strings')) {
    for (const m of javaStringMentions(root, javaNameFiles(root))) console.log(`${m.path}:${m.line}: ${m.text}`);
  } else {
    const family = opt('--family') ?? 'all';
    if (!['geom', 'stroke', 'undo', 'all'].includes(family)) { console.error('--family is geom, stroke, undo or all'); process.exit(2); }
    const files = javaNameFiles(root);
    const r = report(javaNameReferences(root, files), family);
    for (const l of r.lines) console.log(l);
    console.log(`\nby family: ${r.byFamily.join(', ') || 'none'}\nby area: ${r.byArea.join(', ') || 'none'}\nby kind: ${r.byKind.join(', ') || 'none'}\ntotal: ${r.kept.length}`);
    console.log(`string mentions in tests and tools (not code, not checked; list them with --strings): ${javaStringMentions(root, files).length}`);
    if (args.includes('--check') && r.kept.length) process.exit(1);
  }
}
