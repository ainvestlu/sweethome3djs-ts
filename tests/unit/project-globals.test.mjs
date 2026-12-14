// Unit test of the compiled projects (page-code wave, plan 3b, ruling P3b-B): a project's script defines, at its top level, exactly the
// globals its files declare, plus the helpers tsc emits (`__extends`, ...). The page's scripts share one global scope, so a name a project
// defines that no file of it declares (a file moved to another project, a stray top-level `var`) would be a silent collision or a gap.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROJECTS, projectFiles } from '../../bin/lib/core-files.mjs';
import { loadFacts } from '../../bin/lib/load-order.mjs';
import { TEST_BUILD } from './support/core.mjs';

const ts = createRequire(import.meta.url)('typescript');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');

/** The helpers tsc writes at the top of a script that needs them, once per script (the ES5 target, no `importHelpers`). */
const TSC_HELPERS = ['__extends', '__assign', '__spreadArray', '__values', '__read', '__generator', '__awaiter', '__rest', '__decorate', '__param', '__metadata'];

/** The names a TypeScript source declares at its top level that a script defines: classes, functions, variables, enums and namespaces holding values (not types, not `declare`). */
function declaredGlobals(text) {
  const sf = ts.createSourceFile('x.ts', text, ts.ScriptTarget.ES5, true, ts.ScriptKind.TS);
  const names = new Set();
  const ambient = (node) => (ts.getCombinedModifierFlags(node) & ts.ModifierFlags.Ambient) !== 0;
  const holdsValues = (module) => module.body !== undefined && (ts.isModuleBlock(module.body)
    ? module.body.statements.some((s) => !ts.isInterfaceDeclaration(s) && !ts.isTypeAliasDeclaration(s) && !(ts.isModuleDeclaration(s) && !holdsValues(s)))
    : true);
  for (const s of sf.statements) {
    if (ambient(s)) continue;
    if ((ts.isClassDeclaration(s) || ts.isFunctionDeclaration(s)) && s.name) names.add(s.name.text);
    else if (ts.isEnumDeclaration(s) && !(ts.getCombinedModifierFlags(s) & ts.ModifierFlags.Const)) names.add(s.name.text);
    else if (ts.isModuleDeclaration(s) && ts.isIdentifier(s.name) && holdsValues(s)) names.add(s.name.text);
    else if (ts.isVariableStatement(s)) for (const d of s.declarationList.declarations) if (ts.isIdentifier(d.name)) names.add(d.name.text);
  }
  return names;
}

test('declaredGlobals: classes, functions, variables, enums and namespaces with values count; interfaces, types, declarations and type-only namespaces do not', () => {
  const text = 'class A {}\nfunction f(): void {}\nvar v = 1, w = 2;\nconst c = 3;\nenum E { X }\nconst enum K { Y }\nnamespace N { export const z = 1; }\nnamespace T { export interface I {} }\n'
    + 'interface J {}\ntype U = number;\ndeclare var D: number;\ndeclare function g(): void;\nabstract class B {}\n';
  assert.deepEqual([...declaredGlobals(text)].sort(), ['A', 'B', 'E', 'N', 'c', 'f', 'v', 'w']);
});

for (const project of PROJECTS) {
  test(`the compiled ${project.name} project (${project.outFile}) defines exactly the top-level declarations of its files, plus the helpers tsc emits`, () => {
    const expected = new Set();
    for (const { project: name, path } of projectFiles(ROOT)) {
      if (name === project.name) for (const n of declaredGlobals(readFileSync(join(ROOT, path), 'utf8'))) expected.add(n);
    }
    const { defined } = loadFacts(project.outFile, readFileSync(join(TEST_BUILD, project.outFile), 'utf8'));
    const extra = [...defined].filter((n) => !expected.has(n));
    assert.deepEqual(extra.filter((n) => !TSC_HELPERS.includes(n)), [], 'defined by the script and declared by no file of the project');
    assert.deepEqual([...expected].filter((n) => !defined.has(n)), [], 'declared by a file of the project and not defined by the script');
    assert.ok(expected.size > 0);
  });
}

test('the scripts of the projects define no name in common but the helpers: they share the page\'s one global scope', () => {
  const seen = new Map();
  for (const project of PROJECTS) {
    const { defined } = loadFacts(project.outFile, readFileSync(join(TEST_BUILD, project.outFile), 'utf8'));
    for (const n of defined) {
      if (TSC_HELPERS.includes(n)) continue;
      assert.ok(!seen.has(n), `${n} is defined by ${seen.get(n)} and ${project.name}`);
      seen.set(n, project.name);
    }
  }
});
