// bin/lib/load-order.mjs: the load-order check of the application bundle (P1-T2). bin/lib/build-dist.mjs concatenates the compiled
// logic project and then the page JavaScript files into one classic script: a global that a part reads while the script loads must
// be defined by an earlier part. What is read at load is taken from the code, never from a list: every identifier read in the code
// that runs when the script loads, that is the top level and the body of a function called at once (tsc's ES5 class and namespace
// wrappers, whose static fields and `extends` run there), and not the bodies of other functions. So an `extends`
// (`}(Base))`), `Object.create(X.prototype)`, a top-level `new X()`, a static read (`ModelLoader.READING_MODEL`) and an alias (`var B = Base`)
// all count. Not counted: property names, declaration names, and the parameters and locals of a function called at once. A name
// defined in no part (the browser) is not judged; one defined by a later part and by none up to its own fails.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const ts = createRequire(import.meta.url)('typescript');

const unparen = (e) => {
  let x = e;
  while (ts.isParenthesizedExpression(x)) x = x.expression;
  return x;
};
const isFunctionValue = (n) => ts.isFunctionExpression(n) || ts.isArrowFunction(n);

/** Every name a function called at once declares for itself: its parameters, and the variables and functions of its body (not those of functions inside it). */
function localsOf(fn) {
  const names = new Set();
  const declare = (n) => {
    if (ts.isIdentifier(n)) names.add(n.text);
    else for (const e of n.elements) if (ts.isBindingElement(e)) declare(e.name);
  };
  fn.parameters.forEach((p) => declare(p.name));
  const walk = (n) => {
    if (ts.isVariableDeclaration(n)) declare(n.name);
    if (ts.isFunctionDeclaration(n)) {
      if (n.name) names.add(n.name.text);
      return;
    }
    if (ts.isFunctionLike(n)) return;
    ts.forEachChild(n, walk);
  };
  ts.forEachChild(fn.body, walk);
  return names;
}

/** True when the identifier is a name being declared or the name of a property, not a read of a variable. */
function isNameOnly(n) {
  const p = n.parent;
  if (ts.isPropertyAccessExpression(p) && p.name === n) return true;
  if ((ts.isPropertyAssignment(p) || ts.isMethodDeclaration(p) || ts.isPropertyDeclaration(p) || ts.isGetAccessor(p) || ts.isSetAccessor(p) || ts.isEnumMember(p)) && p.name === n) return true;
  if ((ts.isVariableDeclaration(p) || ts.isFunctionDeclaration(p) || ts.isFunctionExpression(p) || ts.isClassDeclaration(p) || ts.isParameter(p) || ts.isBindingElement(p)) && p.name === n) return true;
  return (ts.isLabeledStatement(p) || ts.isBreakOrContinueStatement(p)) && p.label === n;
}

/** The names a part defines at its top level (function, class and variable declarations) and the globals it reads while loading, each with its line. */
export function loadFacts(name, text) {
  const sf = ts.createSourceFile(name, text, ts.ScriptTarget.ES5, true, ts.ScriptKind.JS);
  const defined = new Set();
  for (const s of sf.statements) {
    if ((ts.isFunctionDeclaration(s) || ts.isClassDeclaration(s)) && s.name) defined.add(s.name.text);
    else if (ts.isVariableStatement(s)) for (const d of s.declarationList.declarations) if (ts.isIdentifier(d.name)) defined.add(d.name.text);
  }
  const used = [];
  const scopes = [];
  const visit = (n) => {
    if (ts.isIdentifier(n)) {
      if (!isNameOnly(n) && !scopes.some((sc) => sc.has(n.text))) used.push({ name: n.text, line: sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1 });
      return;
    }
    if (ts.isCallExpression(n)) {
      const callee = unparen(n.expression);
      if (isFunctionValue(callee)) {
        // the wrapper runs at load: its body is load-time code with its own locals; the arguments are read in the enclosing scope
        scopes.push(localsOf(callee));
        visit(callee.body);
        scopes.pop();
        n.arguments.forEach(visit);
        return;
      }
    } else if (ts.isFunctionLike(n)) {
      return;
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return { defined, used };
}

/**
 * The problems of a bundle made of `parts` (`[{ name, text }]`, in load order): a global read at load by a part, defined by a later
 * part and by none up to its own, as `<name>:<line>: <used> is used while loading but <part> defines it later`.
 */
export function loadOrderProblems(parts) {
  const facts = parts.map((p) => ({ name: p.name, ...loadFacts(p.name, p.text) }));
  const out = [];
  facts.forEach((f, i) => {
    for (const u of f.used) {
      if (f.defined.has(u.name) || facts.slice(0, i).some((e) => e.defined.has(u.name))) continue;
      const later = facts.slice(i + 1).find((e) => e.defined.has(u.name));
      if (later) out.push(`${f.name}:${u.line}: ${u.name} is used while loading but ${later.name} defines it later in the bundle`);
    }
  });
  return out;
}

/**
 * The problems of a chain of scripts that runs apart from the rest of the page (the recorder's web worker: `importScripts` of the zip library
 * and of recorderworker.min.js, with no core.min.js, P3b-G): a global a part of `parts` (the chain, in load order) reads while loading, that
 * no part of the chain defines (one defined by a later part is loadOrderProblems's to report) and a part of `absent` (every other part of the page)
 * defines, is missing in that context,
 * as `<name>:<line>: <used> is used while loading but <part> defines it and <chain> does not load it`.
 */
export function chainProblems(parts, absent, chain) {
  const facts = parts.map((p) => ({ name: p.name, ...loadFacts(p.name, p.text) }));
  const others = absent.map((p) => ({ name: p.name, ...loadFacts(p.name, p.text) }));
  const out = [];
  for (const f of facts) {
    for (const u of f.used) {
      if (facts.some((e) => e.defined.has(u.name))) continue;
      const elsewhere = others.find((e) => e.defined.has(u.name));
      if (elsewhere) out.push(`${f.name}:${u.line}: ${u.name} is used while loading but ${elsewhere.name} defines it and ${chain} does not load it`);
    }
  }
  return out;
}

/**
 * The files of a TypeScript project of global scripts as load-order parts, one per file (carry item 78): each is transpiled alone (ES5, no
 * module, as tsc compiles it), so that a file reading at load a global that a file listed later defines is found naming both. `files` are
 * repo-relative paths under `root`, in the project's order; the parts are named by those paths.
 */
export function transpiledParts(root, files) {
  return files.map((name) => ({
    name,
    text: ts.transpileModule(readFileSync(join(root, name), 'utf8'), { compilerOptions: { target: ts.ScriptTarget.ES5, module: ts.ModuleKind.None, newLine: ts.NewLineKind.LineFeed } }).outputText,
  }));
}

/**
 * The files of a project whose place in the compiled script (tsc's `outFile`) is not the place the project lists it: tsc writes the files in
 * its program's order, which is the config's `files` order except that a `/// <reference>` or an import is read first. The parts of the
 * load-order check are the project's `files` in that order, so a file with such a directive is a problem (`files` are repo-relative paths
 * under `root`): `<file>: <directive> would make tsc write it in another place than the project's list, which the load-order check follows`.
 */
export function listedOrderProblems(root, files) {
  const out = [];
  for (const name of files) {
    const info = ts.preProcessFile(readFileSync(join(root, name), 'utf8'), true, true);
    const directives = [...info.referencedFiles, ...info.typeReferenceDirectives, ...info.libReferenceDirectives, ...info.importedFiles].map((d) => d.fileName);
    if (directives.length > 0) out.push(`${name}: ${directives[0]} would make tsc write it in another place than the project's list, which the load-order check follows`);
  }
  return out;
}

/** The `src` of every `<script src="...">` of a page, in the order the page loads them (a script without a `src` is not listed). */
export function pageScripts(html) {
  const out = [];
  for (const m of html.matchAll(/<script\b[^>]*>/gi)) {
    const src = /\ssrc\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(m[0]);
    if (src) out.push(src[1] ?? src[2]);
  }
  return out;
}
