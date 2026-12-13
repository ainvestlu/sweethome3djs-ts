// bin/lib/load-order.mjs: the load-order check of the application bundle (P1-T2). bin/lib/build-dist.mjs concatenates the compiled
// logic project and then the page JavaScript files into one classic script: a global that a part uses while the script loads must
// be defined by an earlier part. What is used at load is read from the code, never from a list: the argument of a function called
// at once (tsc's ES5 output of `class A extends B` ends `}(B))`), and `Object.create(X.prototype)` (the JavaScript files' way to
// extend) outside any function body that is not itself called at once. A name defined in no part (core.js, the browser) is not
// checked; a name defined by a later part, and by none earlier, fails.
import { createRequire } from 'node:module';

const ts = createRequire(import.meta.url)('typescript');

/** The root identifier of `a`, `a.b` or `a.b.c` (null for any other expression). */
function rootName(e) {
  let x = e;
  while (ts.isPropertyAccessExpression(x)) x = x.expression;
  return ts.isIdentifier(x) ? x.text : null;
}

const isFunction = (n) => ts.isFunctionExpression(n) || ts.isArrowFunction(n);

/** The names a part defines at its top level (function, class and variable declarations) and the names it uses while it loads, each with its line. */
export function loadFacts(name, text) {
  const sf = ts.createSourceFile(name, text, ts.ScriptTarget.ES5, true, ts.ScriptKind.JS);
  const defined = new Set();
  for (const s of sf.statements) {
    if ((ts.isFunctionDeclaration(s) || ts.isClassDeclaration(s)) && s.name) defined.add(s.name.text);
    else if (ts.isVariableStatement(s)) for (const d of s.declarationList.declarations) if (ts.isIdentifier(d.name)) defined.add(d.name.text);
  }
  const used = [];
  const use = (e, node) => {
    const root = rootName(e);
    if (root !== null) used.push({ name: root, line: sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1 });
  };
  const unparen = (e) => {
    let x = e;
    while (ts.isParenthesizedExpression(x)) x = x.expression;
    return x;
  };
  const visit = (n) => {
    if (ts.isCallExpression(n)) {
      const callee = unparen(n.expression);
      if (isFunction(callee)) {
        for (const a of n.arguments) use(a, a);
        ts.forEachChild(callee.body, visit);
        n.arguments.forEach(visit);
        return;
      }
      if (ts.isPropertyAccessExpression(callee) && callee.expression.getText(sf) === 'Object' && callee.name.text === 'create' && n.arguments.length > 0) {
        const arg = unparen(n.arguments[0]);
        if (ts.isPropertyAccessExpression(arg) && arg.name.text === 'prototype') use(arg.expression, n);
      }
    } else if (ts.isFunctionDeclaration(n) || isFunction(n) || ts.isMethodDeclaration(n)) {
      return;
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return { defined, used };
}

/**
 * The problems of a bundle made of `parts` (`[{ name, text }]`, in load order): a global used at load by a part, defined by a later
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
