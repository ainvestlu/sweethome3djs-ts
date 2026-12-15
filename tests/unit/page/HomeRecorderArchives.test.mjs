// A saved home is the archive the base saved (page-code wave, plan 4, Task 6, review I-1): the same homes are saved at head, through the page path and through the worker path, and
// compared byte for byte with the archives the JavaScript HomeRecorder at 9966dba wrote with the clock frozen (tests/unit/fixtures/page/home-recorder/; how to make them again:
// tests/unit/support/home-recorder-archives.mjs). Bytes include the entry names, their order, each entry's compression method and level, the times and the contents.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { loadCore, compiledOf } from '../support/core.mjs';
import { zipOf } from '../support/zip-builder.mjs';
import { catalogPiece } from '../core/golden/homes.mjs';
import { ARCHIVE_CASES, STUBS, framePage, homeOfCase, saveBytes, serveObjectUrls } from '../support/home-recorder-archives.mjs';

const fixture = (name) => fs.readFileSync(fileURLToPath(new URL(`../fixtures/page/home-recorder/${name}.zip`, import.meta.url)));
const kit = { catalogPiece, zipOf, javaHome: fs.readFileSync(fileURLToPath(new URL('../fixtures/zip/home-file-recorder/home.sh3d', import.meta.url))) };
const RECORDER_SCRIPT = compiledOf('recorder');


function entriesOf(page, bytes) {
  const copy = new (vm.runInContext('Uint8Array', page))(bytes.length);
  copy.set(bytes);
  return Array.from(page.ZipArchive.read(copy).entries(/.*/), (entry) => entry.name);
}

for (const archiveCase of ARCHIVE_CASES) {
  test(`the home "${archiveCase.name}" is saved as the base saved it, byte for byte`, async () => {
    const page = framePage(loadCore);
    const expected = fixture(archiveCase.name);
    const saved = await saveBytes(page, await homeOfCase(page, kit, archiveCase), archiveCase.configuration);
    assert.deepEqual(entriesOf(page, saved), entriesOf(page, expected), 'the entries and their order');
    assert.ok(saved.equals(expected), `${saved.length} bytes against the base's ${expected.length}`);
  });

  if (archiveCase.worker) {
    test(`the home "${archiveCase.name}" is saved by the worker as the base saved it, byte for byte`, async () => {
      const page = loadCore({ stubs: [...STUBS, 'worker'] });
      page.Locales.setDefault('en');
      page.clock.now = Date.UTC(2026, 11, 15, 10, 0, 0);
      serveObjectUrls(page);
      page.workers.scripts.set('zip.min.js', fs.readFileSync(compiledOf('zip'), 'utf8'));
      page.workers.scripts.set(RECORDER_SCRIPT, fs.readFileSync(RECORDER_SCRIPT, 'utf8'));
      page.workers.setup = (scope) => {
        scope.URL = page.URL;
        scope.XMLHttpRequest = page.XMLHttpRequest;
        scope.btoa = page.btoa;
        scope.indexedDB = null;
        // the worker's clock is the page's, frozen
        scope.Date = page.Date;
      };
      page.document.getElementById = (id) => (id === 'recorder-worker' ? { src: RECORDER_SCRIPT } : null);
      const expected = fixture(archiveCase.name);
      const saved = await saveBytes(page, await homeOfCase(page, kit, archiveCase), { ...archiveCase.configuration, writeHomeWithWorker: true });
      assert.equal(page.workers.created.length, 1, 'the save went through the worker');
      assert.deepEqual(entriesOf(page, saved), entriesOf(page, expected), 'the entries and their order');
      assert.ok(saved.equals(expected), `${saved.length} bytes against the base's ${expected.length}`);
    });
  }
}
