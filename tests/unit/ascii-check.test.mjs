// Unit tests of bin/lib/ascii-check.mjs: the ASCII check bin/check-build runs on sh3djs/dist/lib/core.min.js (final review of plan 4,
// finding M3: the check had no test). A reported line is cut to 200 characters, its number and colon included.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ASCII_BUNDLES, nonAsciiLines } from '../../bin/lib/ascii-check.mjs';

const SCRIPT = fileURLToPath(new URL('../../bin/lib/ascii-check.mjs', import.meta.url));

test('nonAsciiLines finds each line holding a byte above 0x7F, numbered from 1, and none in ASCII text', () => {
  assert.deepEqual(nonAsciiLines(Buffer.from('var a = "x";\nvar b = /[\\u00e0-\\u00ff]/;\n\x7f\n', 'latin1')), []);
  assert.deepEqual(nonAsciiLines(Buffer.from('')), []);
  assert.deepEqual(nonAsciiLines(Buffer.from('ok\nvar r = /[à-ÿ]/;\nok\nné', 'utf8')), [[2, 'var r = /[à-ÿ]/;'], [4, 'né']]);
  assert.deepEqual(nonAsciiLines(Buffer.from([0x61, 0x80, 0x0a, 0x0a, 0xff])), [[1, 'a\ufffd'], [3, '\ufffd']]);
});

test('ascii-check exits 0 for an ASCII file, 1 with the lines on stderr for a non-ASCII byte, 2 for a file it cannot read', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ascii-check-'));
  try {
    writeFileSync(join(dir, 'ascii.js'), 'var a = "\\u00e9";\n');
    writeFileSync(join(dir, 'latin.js'), `var a = 1;\nvar b = "é${'x'.repeat(300)}";\n`);
    const run = (name) => spawnSync(process.execPath, [SCRIPT, join(dir, name)], { encoding: 'utf8' });
    const ascii = run('ascii.js');
    assert.deepEqual([ascii.status, ascii.stderr], [0, '']);
    const latin = run('latin.js');
    assert.equal(latin.status, 1);
    assert.equal(latin.stderr, `2:var b = "é${'x'.repeat(188)}\n`);
    const missing = run('missing.js');
    assert.equal(missing.status, 2);
    assert.match(missing.stderr, /^ascii-check: cannot read .*missing\.js: ENOENT/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('--bundles checks every bundle of ASCII_BUNDLES in a dist/lib folder and names the bundle of each line: the committed ones pass, one non-ASCII byte in any of them fails, an unreadable one exits 2 (P3b-I)', () => {
  assert.deepEqual(ASCII_BUNDLES, ['core.min.js', 'zip.min.js', 'recorderworker.min.js', 'graphics2d.min.js', 'triangulator.min.js', 'three.min.js']);
  const dist = fileURLToPath(new URL('../../sh3djs/dist/lib', import.meta.url));
  const dir = mkdtempSync(join(tmpdir(), 'ascii-bundles-'));
  try {
    for (const name of ASCII_BUNDLES) cpSync(join(dist, name), join(dir, name));
    const run = () => spawnSync(process.execPath, [SCRIPT, '--bundles', dir], { encoding: 'utf8' });
    assert.deepEqual([run().status, run().stderr], [0, '']);
    // bin/check-build runs exactly this, on the fresh build's dist/lib
    assert.ok(readFileSync(fileURLToPath(new URL('../../bin/check-build', import.meta.url)), 'utf8').includes('node "$COPY/bin/lib/ascii-check.mjs" --bundles "$COPY/sh3djs/dist/lib"'));
    // sweethome3d.min.js is not in the list: the compiled logic project and JSViewFactory.js hold raw accented letters
    assert.ok(!ASCII_BUNDLES.includes('sweethome3d.min.js'));
    // one byte above 0x7F, planted in each bundle in turn, fails the run and names that bundle and line
    for (const name of ASCII_BUNDLES) {
      const original = readFileSync(join(dir, name));
      writeFileSync(join(dir, name), Buffer.concat([original, Buffer.from('var planted = "\u00e9";\n', 'utf8')]));
      const planted = run();
      assert.equal(planted.status, 1, name);
      assert.match(planted.stderr, new RegExp(`^${name.replace(/\./g, '\\.')}:\\d+:var planted = "\u00e9";\n$`), name);
      writeFileSync(join(dir, name), original);
    }
    rmSync(join(dir, 'graphics2d.min.js'));
    const missing = run();
    assert.equal(missing.status, 2);
    assert.match(missing.stderr, /^ascii-check: cannot read .*graphics2d\.min\.js: ENOENT/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
