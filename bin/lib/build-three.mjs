// bin/lib/build-three.mjs: builds dist/lib/three.min.js, the page script that defines the global `Three` (docs/REFACTOR.md, the Three.js drawing).
// The source is sh3djs/src/three/three-entry.mjs (the classes of three 0.187.0 the drawing uses, no addon); esbuild bundles it as one IIFE
// (--global-name=Three, --minify, no legal comments: the header below carries the notice), so the bytes depend on the package version and esbuild's only.
//
// Usage: node bin/lib/build-three.mjs <out file>
// build-dist.mjs imports `threeScript()`.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const ESBUILD = path.join(ROOT, 'node_modules', '.bin', 'esbuild');
const ENTRY = path.join(ROOT, 'sh3djs', 'src', 'three', 'three-entry.mjs');

/** The MIT notice of three.js, from the package's own LICENSE (ASCII: the copyright sign is written out). */
function header() {
  const version = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules', 'three', 'package.json'), 'utf8')).version;
  const licence = fs.readFileSync(path.join(ROOT, 'node_modules', 'three', 'LICENSE'), 'utf8').trimEnd().replaceAll('\u00a9', '(c)');
  const body = licence.split('\n').map((line) => (line === '' ? ' *' : ` * ${line}`)).join('\n');
  return `/*\n * three.min.js  three.js ${version}, the classes of sh3djs/src/three/three-entry.mjs\n *\n${body}\n */\n`;
}

/** The bytes of three.min.js. */
export function threeScript() {
  const run = spawnSync(ESBUILD, [ENTRY, '--bundle', '--minify', '--format=iife', '--global-name=Three', '--legal-comments=none', '--charset=ascii',
    '--log-level=warning'], { stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 64 * 1024 * 1024 });
  if (run.error || run.status !== 0) {
    throw new Error(`esbuild failed on the Three.js entry (${run.error ? run.error.message : `exit ${run.status}`})`);
  }
  return Buffer.concat([Buffer.from(header(), 'latin1'), run.stdout]);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.length !== 3) {
    console.error('usage: node bin/lib/build-three.mjs <out file>');
    process.exit(2);
  }
  fs.writeFileSync(process.argv[2], threeScript());
}
