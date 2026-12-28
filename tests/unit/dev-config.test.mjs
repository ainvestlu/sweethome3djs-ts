// Unit tests of bin/lib/dev-config.mjs and of bin/dev-serve's serving of the committed catalogue assets/polyhaven/ (the assets-in-repo brief, ruling AR-1; before it
// the catalogue came from `--assets <dir>`; the lighting plan, Task 5, ruling P-F21: the rewrite of the editor's configuration lives in bin/lib/dev-config.mjs, which
// dev-serve calls). By default dev-serve links the repository's assets/polyhaven into the run directory as assets/polyhaven (a symbolic link: the 297 MB are never
// copied, and the run directories of the e2e suite are in /tmp, a RAM disk) and the editor-config element of $RUN/index.html gains
// "furnitureCatalogs": ["assets/polyhaven/PolyHavenCatalog.json"], which page/main.js appends to the catalogues; `--no-polyhaven` serves and asks for nothing of it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, lstatSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { get as httpGet } from 'node:http';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { editorConfigOf, withFurnitureCatalogs } from '../../bin/lib/dev-config.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const TOOL = join(ROOT, 'bin', 'lib', 'dev-config.mjs');
const DEV_SERVE = join(ROOT, 'bin', 'dev-serve');
const PAGE = readFileSync(join(ROOT, 'page', 'index.html'), 'utf8');
const POLYHAVEN = 'assets/polyhaven/PolyHavenCatalog.json';

test('the dev page\'s configuration is read from its editor-config element: the mode "backend", no furniture catalogue of its own', () => {
  assert.deepEqual(editorConfigOf(PAGE), { mode: 'backend' });
});

test('withFurnitureCatalogs adds the catalogues to the configuration and changes nothing else of the page', () => {
  const rewritten = withFurnitureCatalogs(PAGE, [POLYHAVEN]);
  assert.deepEqual(editorConfigOf(rewritten), { mode: 'backend', furnitureCatalogs: [POLYHAVEN] });
  const start = PAGE.indexOf('<script type="application/json" id="editor-config">');
  const end = PAGE.indexOf('</script>', start);
  assert.equal(rewritten.slice(0, start), PAGE.slice(0, start));
  assert.equal(rewritten.slice(rewritten.indexOf('</script>', start)), PAGE.slice(end));
  // twice: the catalogues are added to those already there, once each
  assert.deepEqual(editorConfigOf(withFurnitureCatalogs(rewritten, [POLYHAVEN, 'x.json'])).furnitureCatalogs, [POLYHAVEN, 'x.json']);
});

test('withFurnitureCatalogs with no catalogue gives the page back unchanged', () => {
  assert.equal(withFurnitureCatalogs(PAGE, []), PAGE);
});

test('a page without the element, with two of them, or whose configuration is not a JSON object, is refused', () => {
  assert.throws(() => editorConfigOf('<html></html>'), /editor-config/);
  const element = '<script type="application/json" id="editor-config">{"mode": "backend"}</script>';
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
    const result = spawnSync(process.execPath, [TOOL, file, POLYHAVEN], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(editorConfigOf(readFileSync(file, 'utf8')).furnitureCatalogs, [POLYHAVEN]);
    assert.equal(spawnSync(process.execPath, [TOOL], { encoding: 'utf8' }).status, 2);
    assert.equal(spawnSync(process.execPath, [TOOL, join(dir, 'missing.html'), POLYHAVEN], { encoding: 'utf8' }).status, 1);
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

/** Runs bin/dev-serve with <args>, waits until it serves, calls <inspect>(run directory, port), then stops it (by its own pid). Resolves to the exit code when it did not serve (null when it did), its outputs and what <inspect> returned. */
async function devServe(dir, args, inspect) {
  const port = await freePort();
  const run = join(dir, 'render-dev-test');
  const child = spawn(DEV_SERVE, ['--port', String(port), ...args], { env: { ...process.env, RENDER_DEV_DIR: run } });
  let stdout = '';
  let stderr = '';
  child.stderr.on('data', (chunk) => { stderr += chunk; });
  return new Promise((resolve) => {
    let inspected;
    child.stdout.on('data', (chunk) => {
      stdout += chunk;
      if (stdout.includes('dev-serve: http://') && inspected === undefined) {
        inspected = Promise.resolve(inspect === undefined ? undefined : inspect(run, port)).finally(() => child.kill('SIGTERM'));
      }
    });
    child.on('exit', async (code) => resolve({ code: stdout.includes('dev-serve: http://') ? null : code, stdout, stderr, run, inspected: await inspected }));
  });
}

test('bin/dev-serve serves the committed catalogue by default: assets/polyhaven is a link to the repository\'s folder, no copy, and the page registers its catalogue', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'dev-serve-test-'));
  try {
    const served = await devServe(dir, []);
    assert.equal(served.code, null, served.stderr);
    assert.deepEqual(editorConfigOf(readFileSync(join(served.run, 'index.html'), 'utf8')), { mode: 'backend', furnitureCatalogs: [POLYHAVEN] });
    assert.ok(lstatSync(join(served.run, 'assets', 'polyhaven')).isSymbolicLink(), 'a link, not a copy');
    assert.equal(realpathSync(join(served.run, 'assets', 'polyhaven')), realpathSync(join(ROOT, 'assets', 'polyhaven')));
    assert.ok(existsSync(join(served.run, 'assets', 'polyhaven', 'PolyHavenCatalog.json')));
  } finally {
    rmSync(dir, { recursive: true, force: true, maxRetries: 20, retryDelay: 100 });
  }
});

test('bin/dev-serve --no-polyhaven: the page is the dev page as it is and nothing of the catalogue is served', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'dev-serve-test-'));
  try {
    const plain = await devServe(dir, ['--no-polyhaven']);
    assert.equal(plain.code, null, plain.stderr);
    assert.equal(readFileSync(join(plain.run, 'index.html'), 'utf8'), PAGE);
    assert.ok(!existsSync(join(plain.run, 'assets')), 'nothing of the catalogue is served with --no-polyhaven');
  } finally {
    rmSync(dir, { recursive: true, force: true, maxRetries: 20, retryDelay: 100 });
  }
});

test('bin/dev-serve: the linked catalogue is served over HTTP (the catalogue, a model, an icon), nothing outside the folder is reachable through it, and the foreign-host guard applies to it', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'dev-serve-test-'));
  try {
    const { code, stderr, inspected } = await devServe(dir, [], async (run, port) => {
      const get = (path, headers = {}) => new Promise((resolve, reject) => {
        const request = httpGet({ host: '127.0.0.1', port, path, headers }, (response) => {
          const chunks = [];
          response.on('data', (chunk) => chunks.push(chunk));
          response.on('end', () => resolve({ status: response.statusCode, body: Buffer.concat(chunks) }));
        });
        request.on('error', reject);
      });
      // the server prints its line just before it listens: ask again until it answers
      let first;
      for (let attempt = 0; first === undefined; attempt++) {
        try {
          first = await get('/assets/polyhaven/PolyHavenCatalog.json');
        } catch (error) {
          if (attempt >= 50) throw error;
          await new Promise((resolve) => setTimeout(resolve, 100));
        }
      }
      return {
        catalogue: first,
        model: await get('/assets/polyhaven/models/shrub_01.zip'),
        icon: await get('/assets/polyhaven/icons/shrub_01.png'),
        missing: await get('/assets/polyhaven/models/no_such_piece.zip'),
        up: await get('/assets/polyhaven/../../package.json'),
        upEncoded: await get('/assets/polyhaven/%2e%2e/%2e%2e/package.json'),
        reenter: await get(`/assets/polyhaven/../../../${basename(ROOT)}/assets/polyhaven/icons/shrub_01.png`),
        reenterEncoded: await get(`/assets/polyhaven/%2E%2E/%2E%2E/%2E%2E/${basename(ROOT)}/assets/polyhaven/icons/shrub_01.png`),
        dot: await get('/assets/polyhaven/./icons/shrub_01.png'),
        dotEncoded: await get('/assets/polyhaven/%2e/icons/shrub_01.png'),
        lead1: await get(`/./assets/polyhaven/../../../${basename(run)}/editor.css`),
        lead2: await get(`/lib/../assets/polyhaven/../../../${basename(run)}/main.js`),
        lead3: await get(`/./assets/polyhaven/../../../${basename(run)}/listHomes.php`),
        mid: await get('/assets/./polyhaven/icons/shrub_01.png'),
        plain: await get('/lib/../index.html'),
        climb1: await get(`/./assets/polyhaven/${'../'.repeat(40)}${realpathSync(run).slice(1)}/editor.css`),
        climb2: await get(`/lib/../assets/polyhaven/${'../'.repeat(40)}${realpathSync(run).slice(1)}/main.js`),
        climb3: await get(`/assets/polyhaven/${'../'.repeat(40)}${realpathSync(run).slice(1)}/index.html`),
        foreign: await get('/assets/polyhaven/PolyHavenCatalog.json', { Host: 'evil.example:80' }),
        cross: await get('/assets/polyhaven/PolyHavenCatalog.json', { 'Sec-Fetch-Site': 'cross-site' }),
      };
    });
    assert.equal(code, null, stderr);
    assert.equal(inspected.catalogue.status, 200);
    assert.deepEqual(inspected.catalogue.body, readFileSync(join(ROOT, 'assets', 'polyhaven', 'PolyHavenCatalog.json')));
    assert.equal(inspected.model.status, 200);
    assert.deepEqual(inspected.model.body, readFileSync(join(ROOT, 'assets', 'polyhaven', 'models', 'shrub_01.zip')));
    assert.equal(inspected.icon.status, 200);
    assert.equal(inspected.missing.status, 404);
    for (const name of ['up', 'upEncoded', 'reenter', 'reenterEncoded', 'dot', 'dotEncoded', 'lead1', 'lead2', 'lead3', 'mid', 'plain', 'climb1', 'climb2', 'climb3']) {
      assert.equal(inspected[name].status, 404, `${name}: a "." or ".." segment anywhere in the path is refused (the router must judge the file php -S serves)`);
    }
    assert.equal(inspected.foreign.status, 403);
    assert.equal(inspected.cross.status, 403);
  } finally {
    rmSync(dir, { recursive: true, force: true, maxRetries: 20, retryDelay: 100 });
  }
});

test('bin/dev-serve: --assets is gone (exit 2): the catalogue comes from the repository', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'dev-serve-test-'));
  try {
    const gone = await devServe(dir, ['--assets', dir]);
    assert.equal(gone.code, 2);
    assert.match(gone.stderr, /--assets/);
  } finally {
    rmSync(dir, { recursive: true, force: true, maxRetries: 20, retryDelay: 100 });
  }
});
