// bin/lib/run-e2e.mjs: `npm run e2e`. Runs the Playwright suite of tests/e2e/ in E2E_SHARDS processes at the same time (tests/e2e/support/constants.ts), each running a share of
// the spec FILES (partitionSpecs: the longest first, each onto the shard with the least time so far; a file's tests still run one after the other, in the order they are
// written, in one browser process), on its own dev server (bin/dev-serve on port E2E_FIRST_PORT + i) and its own run directory (RENDER_E2E_SHARD, playwright.config.ts). Every spec file runs once,
// in exactly one shard; nothing is retried or skipped. Nothing is shared between the shards but the machine: no file, no port, no browser profile.
//
// The ports are tried first of all (a busy one stops the run naming it, before anything is started). Each shard's output is printed, under its own header, when it ends.
// The exit code is 0 when every shard passed, else 1.
//
// With arguments (`npm run e2e -- tests/e2e/smoke.spec.ts -g "undo"`, `--headed`, `--list`, ...) the suite is NOT split: one `playwright test` runs with them, on the first
// port, as before.
//
// Usage: node bin/lib/run-e2e.mjs [<playwright test arguments>]
import { spawn } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { createServer } from 'node:net';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
// the same two numbers as tests/e2e/support/constants.ts (a .ts file, which Node cannot import here): the unit test of this file compares them
export const E2E_FIRST_PORT = 8320;
export const E2E_SHARDS = 4;

// What a spec file takes, in seconds on a quiet machine (measured 2026-12-20; high-dpi.spec.ts and computer-files.spec.ts 2026-12-21), only to share the files out evenly; a file that is not here counts as DEFAULT_SECONDS.
// A wrong figure makes the run less even, never wrong.
export const SPEC_SECONDS = {
  'smoke.spec.ts': 17, 'scene-pixels.spec.ts': 12, 'plan-pixels.spec.ts': 15, 'scene-picking.spec.ts': 12, 'scene-context.spec.ts': 6, 'scene-repaint.spec.ts': 6, 'model-canvases.spec.ts': 8,
  'computer-files.spec.ts': 31, 'dxf-export.spec.ts': 10, 'home-files.spec.ts': 13, 'home-files-recent.spec.ts': 10, 'high-dpi.spec.ts': 14, 'pick-ground.spec.ts': 4, 'back-faces.spec.ts': 3, 'baseline.spec.ts': 3, 'backend-contract.spec.ts': 2, 'backend-editor.spec.ts': 16, 'backend-save-error.spec.ts': 5, 'backend-session.spec.ts': 14, 'backend-lock.spec.ts': 5, 'backend-recovery.spec.ts': 8, 'backend-closed-tab.spec.ts': 8, 'backend-bare-model.spec.ts': 4, 'backend-resource-base.spec.ts': 8, 'backend-stale.spec.ts': 12, 'backend-copy.spec.ts': 9, 'backend-pull.spec.ts': 15, 'backend-banner.spec.ts': 16, 'backend-exit.spec.ts': 5, 'backend-language.spec.ts': 5, 'design-names.spec.ts': 11, 'csp-guard.spec.ts': 4, 'stub-fidelity.spec.ts': 1, 'sky.spec.ts': 10, 'lights.spec.ts': 47, 'floor-shadow.spec.ts': 10, 'floor-shadow-window.spec.ts': 18, 'sun-overhang.spec.ts': 13, 'sun-overhang-box.spec.ts': 14, 'shadow-lines.spec.ts': 19, 'sun-readout.spec.ts': 14,
  'lighting-bar.spec.ts': 64, 'lighting-drag.spec.ts': 19, 'garden.spec.ts': 13, 'materials.spec.ts': 10, 'catalog-tabs.spec.ts': 6, 'container-walls.spec.ts': 20, 'vegetation.spec.ts': 32, 'import-furniture.spec.ts': 19, 'import-furniture-catalog.spec.ts': 11, 'import-furniture-kept.spec.ts': 14,
  'import-furniture-once.spec.ts': 11, 'ui-toolbar.spec.ts': 7, 'combo-box.spec.ts': 5, 'spinner-invalid.spec.ts': 6, 'image-resizing-dialog.spec.ts': 6, 'ui-menus.spec.ts': 8, 'ui-dialogs-edit.spec.ts': 15, 'ui-dialogs-edit-2.spec.ts': 16, 'ui-dialogs-edit-3.spec.ts': 12, 'ui-dialogs-edit-4.spec.ts': 14, 'ui-dialogs-edit-5.spec.ts': 11, 'ui-dialogs-edit-6.spec.ts': 14, 'ui-dialogs-home.spec.ts': 13, 'ui-dialogs-home-2.spec.ts': 13, 'ui-dialogs-home-3.spec.ts': 15, 'ui-dialogs-home-4.spec.ts': 13, 'ui-dialogs-home-5.spec.ts': 16, 'ui-dialogs-home-6.spec.ts': 11, 'hostile-names.spec.ts': 10, 'hostile-texture-names.spec.ts': 6, 'hostile-furniture-currency.spec.ts': 6, 'texture-recents.spec.ts': 6, 'ui-wizards.spec.ts': 15, 'ui-wizards-2.spec.ts': 14, 'ui-look.spec.ts': 15, 'ui-look-2.spec.ts': 14, 'ui-menubar.spec.ts': 14, 'ui-menubar-2.spec.ts': 19, 'ui-menubar-3.spec.ts': 17, 'ui-menubar-4.spec.ts': 19, 'ui-menubar-5.spec.ts': 19, 'ui-menubar-6.spec.ts': 13, 'ui-menubar-7.spec.ts': 11, 'ui-menubar-8.spec.ts': 19, 'ui-menubar-10.spec.ts': 11, 'ui-menubar-11.spec.ts': 5, 'ui-menubar-12.spec.ts': 15, 'ui-menubar-13.spec.ts': 15, 'ui-menubar-14.spec.ts': 14,
};
const DEFAULT_SECONDS = 5;

/** The spec files (names) shared out among <shards> lists: the longest first, each onto the list with the least time so far (ties: the first). Every file is in exactly one list. */
export function partitionSpecs(files, seconds, shards) {
  const lists = Array.from({ length: shards }, () => ({ total: 0, files: [] }));
  const weight = (file) => seconds[file] ?? DEFAULT_SECONDS;
  for (const file of [...files].sort((a, b) => weight(b) - weight(a) || (a < b ? -1 : 1))) {
    const list = lists.reduce((least, next) => (next.total < least.total ? next : least));
    list.files.push(file);
    list.total += weight(file);
  }
  return lists.map((list) => list.files.sort());
}

/** Resolves to the ports of <ports> something already listens on (or cannot be bound), in order. */
export async function busyPorts(ports) {
  const busy = [];
  for (const port of ports) {
    const free = await new Promise((resolveFree) => {
      const server = createServer();
      server.once('error', () => resolveFree(false));
      server.listen(port, '127.0.0.1', () => server.close(() => resolveFree(true)));
    });
    if (!free) busy.push(port);
  }
  return busy;
}

function run(args, env, capture) {
  return new Promise((resolveRun) => {
    const child = spawn(join(ROOT, 'node_modules', '.bin', 'playwright'), ['test', ...args], { cwd: ROOT, env: { ...process.env, ...env }, stdio: capture ? ['ignore', 'pipe', 'pipe'] : 'inherit' });
    const chunks = [];
    if (capture) {
      child.stdout.on('data', (chunk) => chunks.push(chunk));
      child.stderr.on('data', (chunk) => chunks.push(chunk));
    }
    child.on('exit', (code, signal) => resolveRun({ code: code ?? (signal === null ? 1 : 128), output: Buffer.concat(chunks).toString('utf8') }));
  });
}

async function main() {
  const args = process.argv.slice(2);
  const sharded = args.length === 0;
  const ports = sharded ? Array.from({ length: E2E_SHARDS }, (_, i) => E2E_FIRST_PORT + i) : [E2E_FIRST_PORT];
  const busy = await busyPorts(ports);
  if (busy.length > 0) {
    console.error(`e2e: port ${busy.join(', ')} is busy: the suite starts its own servers and never reuses a running one (docs/TESTING.md, "The e2e suite")`);
    process.exit(1);
  }
  if (!sharded) {
    const { code } = await run(args, { RENDER_E2E_PORT: String(E2E_FIRST_PORT) }, false);
    process.exit(code);
  }
  const specs = readdirSync(join(ROOT, 'tests', 'e2e')).filter((file) => file.endsWith('.spec.ts'));
  const lists = partitionSpecs(specs, SPEC_SECONDS, E2E_SHARDS).map((files) => files.map((file) => `tests/e2e/${file}`));
  const results = await Promise.all(ports.map((port, i) => (lists[i].length === 0
    ? Promise.resolve({ code: 0, output: '(no spec file)\n' })
    : run(lists[i], { RENDER_E2E_PORT: String(port), RENDER_E2E_SHARD: String(i) }, true))));
  results.forEach(({ output }, i) => process.stdout.write(`\n===== e2e shard ${i + 1} of ${E2E_SHARDS} (port ${ports[i]}): ${lists[i].join(' ')} =====\n${output}`));
  const failed = results.map(({ code }, i) => (code === 0 ? null : i + 1)).filter((i) => i !== null);
  if (failed.length > 0) {
    console.error(`e2e: shard ${failed.join(', ')} failed (traces and reports: tests/e2e/.artifacts/results-<n>/, report-<n>/)`);
    process.exit(1);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
