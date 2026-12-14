// bin/lib/compile-projects.mjs: compiles the TypeScript projects of sh3djs/ (the table PROJECTS of core-files.mjs; page-code wave, plans 3
// and 3b, rulings P3-B and P3b-B): the bridges project (the script core.min.js starts with), the zip library (zip.min.js, which the page and the
// recorder's worker both load) and the logic project (the core and the converted page files), which references the bridges project and reads its
// declarations. tsc writes each into <out dir> through a scratch config that extends the committed one with its own outFile and its references
// rewritten to the scratch configs, so that nothing is written in the repo: `<out dir>/Bridges.js` (with `Bridges.d.ts`), `Zip.js` and
// `SweetHome3D.js` (the table's outFile of each). Used by bin/build, the unit-test harness (with source maps) and bin/lib/measure-page.mjs.
//
// Usage: node bin/lib/compile-projects.mjs [--strict] <out dir>
// `--strict` compiles every project with `tsc --strict` (the strict count of docs/TYPING.md: pipe the output to `grep -c 'error TS'`).
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROJECTS } from './core-files.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

/**
 * Compiles every project of the table, in build order, into `outDir` (created); returns `{ <project name>: <compiled script's path> }`.
 * `sourceMap` adds a source map to each (the harness's coverage), `strict` runs every project under `--strict`. Throws when tsc fails (its
 * diagnostics are on stderr).
 */
export function compileProjects(outDir, { sourceMap = false, strict = false, root = ROOT } = {}) {
  mkdirSync(outDir, { recursive: true });
  const scratchConfig = (project) => join(outDir, `tsconfig.${project.name}.json`);
  const compiled = {};
  for (const project of PROJECTS) {
    compiled[project.name] = join(outDir, project.outFile);
    const references = project.references.map((name) => ({ path: scratchConfig(PROJECTS.find((p) => p.name === name)) }));
    writeFileSync(scratchConfig(project), JSON.stringify({
      extends: join(root, project.config),
      compilerOptions: { outFile: compiled[project.name], ...(sourceMap ? { sourceMap: true } : {}) },
      ...(references.length > 0 ? { references } : {}),
    }));
    const tsc = spawnSync(join(root, 'node_modules/.bin/tsc'), ['-p', scratchConfig(project), ...(strict ? ['--strict'] : [])], { stdio: 'inherit' });
    if (tsc.error || tsc.status !== 0) throw new Error(`tsc failed on ${scratchConfig(project)} (${tsc.error ? tsc.error.message : `exit ${tsc.status}`})`);
  }
  return compiled;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const strict = args[0] === '--strict';
  if (args.length !== (strict ? 2 : 1)) {
    console.error('usage: node bin/lib/compile-projects.mjs [--strict] <out dir>');
    process.exit(2);
  }
  try {
    compileProjects(resolve(args[args.length - 1]), { strict });
  } catch (e) {
    console.error(`compile-projects: ${e.message}`);
    process.exit(1);
  }
}
