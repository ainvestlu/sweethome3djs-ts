// bin/lib/compile-projects.mjs: compiles the TypeScript projects of sh3djs/ (page-code wave, plan 3, ruling P3-B): the bridges project
// (sh3djs/tsconfig.bridges.json, the script core.min.js starts with) and the logic project (sh3djs/tsconfig.logic.json, the core and the
// converted page files), which references the bridges project and reads its declarations. tsc writes each into <out dir> through a scratch
// config that extends the committed one with its own outFile and, for the logic project, its reference rewritten to the scratch bridges
// config, so that nothing is written in the repo: `<out dir>/Bridges.js` (with `Bridges.d.ts`) and `<out dir>/SweetHome3D.js`. Used by
// bin/build, the unit-test harness (with source maps) and bin/lib/measure-page.mjs.
//
// Usage: node bin/lib/compile-projects.mjs [--strict] <out dir>
// `--strict` compiles the logic project with `tsc --strict` (the strict count of docs/TYPING.md: pipe the output to `grep -c 'error TS'`).
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

/**
 * Compiles the bridges project, then the logic project, into `outDir` (created); returns `{ bridges, logic }`, the two scripts' paths.
 * `sourceMap` adds a source map to each (the harness's coverage), `strict` runs the logic project under `--strict`. Throws when tsc fails (its diagnostics are on stderr).
 */
export function compileProjects(outDir, { sourceMap = false, strict = false, root = ROOT } = {}) {
  mkdirSync(outDir, { recursive: true });
  const bridges = join(outDir, 'Bridges.js');
  const logic = join(outDir, 'SweetHome3D.js');
  const bridgesConfig = join(outDir, 'tsconfig.bridges.json');
  const logicConfig = join(outDir, 'tsconfig.logic.json');
  const options = (outFile) => ({ outFile, ...(sourceMap ? { sourceMap: true } : {}) });
  writeFileSync(bridgesConfig, JSON.stringify({ extends: join(root, 'sh3djs/tsconfig.bridges.json'), compilerOptions: options(bridges) }));
  writeFileSync(logicConfig, JSON.stringify({ extends: join(root, 'sh3djs/tsconfig.logic.json'), compilerOptions: options(logic), references: [{ path: bridgesConfig }] }));
  for (const config of [bridgesConfig, logicConfig]) {
    const tsc = spawnSync(join(root, 'node_modules/.bin/tsc'), ['-p', config, ...(strict && config === logicConfig ? ['--strict'] : [])], { stdio: 'inherit' });
    if (tsc.error || tsc.status !== 0) throw new Error(`tsc failed on ${config} (${tsc.error ? tsc.error.message : `exit ${tsc.status}`})`);
  }
  return { bridges, logic };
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
