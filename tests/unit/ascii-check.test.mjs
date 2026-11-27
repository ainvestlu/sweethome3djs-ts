// Unit tests of bin/lib/ascii-check.mjs: the ASCII check bin/check-build runs on sh3djs/dist/lib/core.min.js (final review of plan 4,
// finding M3: the check had no test). A reported line is cut to 200 characters, its number and colon included.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { nonAsciiLines } from '../../bin/lib/ascii-check.mjs';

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
