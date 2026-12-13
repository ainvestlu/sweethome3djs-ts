// bin/lib/java-names.mjs: the scanner of the `java`, `javax` and `sun` namespaces that the code still names (page-code wave, plan 2,
// P2-T1). The library classes of `sh3djs/src/core/lib/` become plain globals; this counts every code reference whose leftmost
// identifier is one of the three roots (property-access chains, qualified type names and `import X = ...` aliases), so each task
// can prove its family is gone and the last one can refuse a new one. Comments, string literals and template text are never code, so
// they are not found: the scanner reads the syntax tree (TypeScript's compiler API parses the JavaScript too), not the text.
// CLI: node bin/lib/java-names.mjs [--root <dir>] [--family geom|stroke|undo|all] [--check] [--collisions]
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
  const dirs = [['sh3djs/src', /\.(ts|js)$/], ['tests', /\.(mjs|js|ts)$/], ['bin/lib', /\.mjs$/]];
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
  if (path.startsWith('sh3djs/src/core/types/') && path.endsWith('.d.ts')) return 'd.ts';
  if (path === 'sh3djs/src/core.js') return 'core.js';
  if (path.startsWith('sh3djs/src/core/')) return 'core TS';
  if (path.startsWith('sh3djs/src/')) return 'page JS';
  if (path.startsWith('tests/')) return 'tests';
  return 'tools';
}

/** The family of a qualified name (the task that renames it): geom, stroke, undo, or other. */
export function familyOf(name) {
  const n = name + '.';
  if (n === 'java.awt.Shape.' || ['java.awt.geom.', 'sun.awt.geom.', 'java.lang.'].some((p) => n.startsWith(p))) return 'geom';
  if (n === 'java.awt.Stroke.' || n === 'java.awt.BasicStroke.' || n.startsWith('sun.java2d.pisces.')) return 'stroke';
  if (['java.math.', 'javax.swing.'].some((p) => n.startsWith(p))) return 'undo';
  return 'other';
}

/** The chain cut at the declaration: after the first segment that starts with a capital (`java.awt.geom.Area`, not `.Area.SEG_CLOSE`). */
const isPackage = (segments) => segments.length > 1 && PACKAGES[segments[0]].includes(segments[1]);
const cut = (segments) => {
  const i = segments.findIndex((s) => /^[A-Z]/.test(s));
  return (i < 0 ? segments : segments.slice(0, i + 1)).join('.');
};

/** The references of one source text: `{ line, name }` for each outermost chain whose leftmost identifier is `java`, `javax` or `sun`. */
export function referencesIn(path, text) {
  const kind = path.endsWith('.ts') ? ts.ScriptKind.TS : ts.ScriptKind.JS;
  const sf = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, kind);
  const found = [];
  const visit = (n) => {
    let segments = null;
    if (ts.isPropertyAccessExpression(n) && !(ts.isPropertyAccessExpression(n.parent) && n.parent.expression === n)) {
      const rev = [];
      let x = n;
      while (ts.isPropertyAccessExpression(x)) { rev.push(x.name.text); x = x.expression; }
      if (ts.isIdentifier(x) && ROOTS.has(x.text)) segments = [x.text, ...rev.reverse()];
    } else if (ts.isQualifiedName(n) && !(ts.isQualifiedName(n.parent) && n.parent.left === n)) {
      const rev = [];
      let x = n;
      while (ts.isQualifiedName(x)) { rev.push(x.right.text); x = x.left; }
      if (ts.isIdentifier(x) && ROOTS.has(x.text)) segments = [x.text, ...rev.reverse()];
    }
    if (segments && isPackage(segments)) found.push({ line: sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1, name: cut(segments) });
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
function topLevelNames(path, text) {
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

/**
 * The flattened names (the last segment of each `TS_NAMES` value) that something else already declares: the core's and the page's
 * top-level names, the TypeScript browser libs (`lib.dom.d.ts`, `lib.webworker.d.ts`, `lib.es5.d.ts`), a browser global that no lib
 * declares (`InternalError`) and another flattened name (two Java classes with one simple name). `[{ name, where }]`, sorted by name.
 */
export function flattenedNameCollisions(root = ROOT) {
  const leaf = (q) => q.slice(q.lastIndexOf('.') + 1);
  const flattened = Object.values(TS_NAMES).map(leaf);
  const where = new Map();
  const add = (name, why) => where.set(name, [...(where.get(name) ?? []), why]);
  for (const name of new Set(flattened)) if (flattened.filter((f) => f === name).length > 1) add(name, 'another flattened name');
  for (const f of javaNameFiles(root)) {
    if (!f.startsWith('sh3djs/src/') || FLATTENED_DIRS.some((d) => f.startsWith(d))) continue;
    for (const n of topLevelNames(f, readFileSync(join(root, f), 'utf8'))) if (flattened.includes(n)) add(n, f);
  }
  const libDir = join(root, 'node_modules/typescript/lib');
  for (const lib of ['lib.dom.d.ts', 'lib.webworker.d.ts', 'lib.es5.d.ts']) {
    for (const n of topLevelNames(lib, readFileSync(join(libDir, lib), 'utf8'))) if (flattened.includes(n)) add(n, lib);
  }
  for (const n of UNDECLARED_BROWSER_GLOBALS) if (flattened.includes(n)) add(n, 'a browser global');
  return [...where].map(([name, w]) => ({ name, where: w })).sort((a, b) => (a.name < b.name ? -1 : 1));
}

/** The report of a run: the lines and the counts per family and per area. */
export function report(refs, family = 'all') {
  const kept = refs.filter((r) => family === 'all' || familyOf(r.name) === family);
  const lines = kept.map((r) => `${r.path}:${r.line}: ${r.name}`);
  const count = (key) => {
    const m = new Map();
    for (const r of kept) m.set(key(r), (m.get(key(r)) ?? 0) + 1);
    return [...m].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([k, n]) => `${k}: ${n}`);
  };
  return { kept, lines, byFamily: count((r) => familyOf(r.name)), byArea: count((r) => areaOf(r.path)) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);
  const root = opt('--root') ?? ROOT;
  if (args.includes('--collisions')) {
    for (const c of flattenedNameCollisions(root)) console.log(`${c.name}: ${c.where.join(', ')}`);
  } else {
    const family = opt('--family') ?? 'all';
    if (!['geom', 'stroke', 'undo', 'all'].includes(family)) { console.error('--family is geom, stroke, undo or all'); process.exit(2); }
    const r = report(javaNameReferences(root, javaNameFiles(root)), family);
    for (const l of r.lines) console.log(l);
    console.log(`\nby family: ${r.byFamily.join(', ') || 'none'}\nby area: ${r.byArea.join(', ') || 'none'}\ntotal: ${r.kept.length}`);
    if (args.includes('--check') && r.kept.length) process.exit(1);
  }
}
