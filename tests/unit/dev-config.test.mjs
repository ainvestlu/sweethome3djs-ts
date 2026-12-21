// Unit tests of bin/lib/dev-config.mjs and of `bin/dev-serve --assets <dir>` (the lighting plan, Task 5; the lighting design, section 10: "bin/dev-serve --assets
// <dir> serves it under assets/ and registers the catalogue. Without --assets nothing of it is served or asked for"; ruling P-F21: the rewrite of the editor's
// configuration lives in bin/lib/dev-config.mjs, which dev-serve calls). With --assets, dev-serve copies <dir>/vegetation into $RUN/assets/vegetation and the
// editor-config element of $RUN/index.html gains "furnitureCatalogs": ["assets/vegetation/VegetationCatalog.json"], which dev/main.js appends to the catalogues.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { editorConfigOf, withFurnitureCatalogs } from '../../bin/lib/dev-config.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const TOOL = join(ROOT, 'bin', 'lib', 'dev-config.mjs');
const DEV_SERVE = join(ROOT, 'bin', 'dev-serve');
const PAGE = readFileSync(join(ROOT, 'dev', 'index.html'), 'utf8');
const VEGETATION = 'assets/vegetation/VegetationCatalog.json';

test('the dev page\'s configuration is read from its editor-config element: the mode "server", no furniture catalogue of its own', () => {
  assert.deepEqual(editorConfigOf(PAGE), { mode: 'server' });
});

test('withFurnitureCatalogs adds the catalogues to the configuration and changes nothing else of the page', () => {
  const rewritten = withFurnitureCatalogs(PAGE, [VEGETATION]);
  assert.deepEqual(editorConfigOf(rewritten), { mode: 'server', furnitureCatalogs: [VEGETATION] });
  const start = PAGE.indexOf('<script type="application/json" id="editor-config">');
  const end = PAGE.indexOf('</script>', start);
  assert.equal(rewritten.slice(0, start), PAGE.slice(0, start));
  assert.equal(rewritten.slice(rewritten.indexOf('</script>', start)), PAGE.slice(end));
  // twice: the catalogues are added to those already there, once each
  assert.deepEqual(editorConfigOf(withFurnitureCatalogs(rewritten, [VEGETATION, 'x.json'])).furnitureCatalogs, [VEGETATION, 'x.json']);
});

test('withFurnitureCatalogs with no catalogue gives the page back unchanged', () => {
  assert.equal(withFurnitureCatalogs(PAGE, []), PAGE);
});

test('a page without the element, with two of them, or whose configuration is not a JSON object, is refused', () => {
  assert.throws(() => editorConfigOf('<html></html>'), /editor-config/);
  const element = '<script type="application/json" id="editor-config">{"mode": "server"}</script>';
  assert.throws(() => editorConfigOf(element + element), /editor-config/);
  assert.throws(() => editorConfigOf('<script type="application/json" id="editor-config">[1]</script>'), /editor-config/);
  assert.throws(() => editorConfigOf('<script type="application/json" id="editor-config">{"mode": </script>'));
  // a catalogue path that would close the element is refused
  assert.throws(() => withFurnitureCatalogs(PAGE, ['</script><script>alert(1)</script>']), /catalogue/);
});

test('the command line rewrites the page file in place, and refuses bad arguments (exit 2)', () => {
  const dir = mkdtempSync(join(tmpdir(), 'dev-config-test-'));
  try {
    const file = join(dir, 'index.html');
    writeFileSync(file, PAGE);
    const result = spawnSync(process.execPath, [TOOL, file, VEGETATION], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(editorConfigOf(readFileSync(file, 'utf8')).furnitureCatalogs, [VEGETATION]);
    assert.equal(spawnSync(process.execPath, [TOOL], { encoding: 'utf8' }).status, 2);
    assert.equal(spawnSync(process.execPath, [TOOL, join(dir, 'missing.html'), VEGETATION], { encoding: 'utf8' }).status, 1);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

/** The first port of 8330-8340 (the probe ports of the e2e rules) nothing listens on. */
async function freePort() {
  for (let port = 8330; port <= 8340; port++) {
    const free = await new Promise((resolve) => {
      const server = createServer();
      server.once('error', () => resolve(false));
      server.listen(port, '127.0.0.1', () => server.close(() => resolve(true)));
    });
    if (free) return port;
  }
  throw new Error('no free port in 8330-8340');
}

/** Runs bin/dev-serve with <args> in a run directory under <dir> until it says it serves (then stops it); resolves to its exit code (null when it served) and its outputs. */
async function devServe(dir, args) {
  const port = await freePort();
  const child = spawn(DEV_SERVE, ['--port', String(port), ...args], { env: { ...process.env, RENDER_DEV_DIR: join(dir, 'render-dev-test') } });
  let stdout = '';
  let stderr = '';
  child.stderr.on('data', (chunk) => { stderr += chunk; });
  return new Promise((resolve) => {
    child.stdout.on('data', (chunk) => {
      stdout += chunk;
      if (stdout.includes('dev-serve: http://')) child.kill('SIGTERM');
    });
    child.on('exit', (code) => resolve({ code: stdout.includes('dev-serve: http://') ? null : code, stdout, stderr, run: join(dir, 'render-dev-test') }));
  });
}

test('bin/dev-serve --assets <dir>: the vegetation folder is served under assets/ and the page registers its catalogue; without it the page is the dev page as it is', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'dev-serve-test-'));
  try {
    const assets = join(dir, 'assets');
    mkdirSync(join(assets, 'vegetation', 'models'), { recursive: true });
    writeFileSync(join(assets, 'vegetation', 'VegetationCatalog.json'), '{"id": "test"}');
    writeFileSync(join(assets, 'vegetation', 'models', 'a.zip'), 'zip');
    const served = await devServe(dir, ['--assets', assets]);
    assert.equal(served.code, null, served.stderr);
    assert.deepEqual(editorConfigOf(readFileSync(join(served.run, 'index.html'), 'utf8')), { mode: 'server', furnitureCatalogs: [VEGETATION] });
    assert.equal(readFileSync(join(served.run, 'assets', 'vegetation', 'VegetationCatalog.json'), 'utf8'), '{"id": "test"}');
    assert.equal(readFileSync(join(served.run, 'assets', 'vegetation', 'models', 'a.zip'), 'utf8'), 'zip');

    const plain = await devServe(dir, []);
    assert.equal(plain.code, null, plain.stderr);
    assert.equal(readFileSync(join(plain.run, 'index.html'), 'utf8'), PAGE);
    assert.ok(!existsSync(join(plain.run, 'assets')), 'nothing of the assets is served without --assets');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('bin/dev-serve --assets: a folder without vegetation/, or no folder named, stops it (exit 2) before anything is served', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'dev-serve-test-'));
  try {
    const empty = join(dir, 'empty');
    mkdirSync(empty);
    const missing = await devServe(dir, ['--assets', empty]);
    assert.equal(missing.code, 2);
    assert.match(missing.stderr, /vegetation/);
    const bare = await devServe(dir, ['--assets']);
    assert.equal(bare.code, 2);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
