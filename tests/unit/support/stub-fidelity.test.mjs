// The unit side of the stub-fidelity cases (page-code wave, plan 3b, ruling P3b-F): each case of stub-fidelity-cases.cjs runs in the harness's page, where the
// stubs of browser-stubs.mjs answer, and must give what Chromium gives (tests/e2e/stub-fidelity.spec.ts runs the same function in the started editor).
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { loadCore } from './core.mjs';

const { ORIGIN, CASES } = createRequire(import.meta.url)('./stub-fidelity-cases.cjs');

for (const fidelityCase of CASES) {
  test(`the stub of: ${fidelityCase.name}`, async () => {
    const page = loadCore({ stubs: fidelityCase.stubs });
    for (const [path, text] of Object.entries(fidelityCase.serve)) {
      page.xhr.files.set(`${ORIGIN}${path}`, Buffer.from(text));
    }
    const answered = vm.runInContext(`(${fidelityCase.run.toString()})`, page)(ORIGIN);
    // an asynchronous case waits for the requests the test delivers
    if (page.xhr !== undefined) {
      page.xhr.flush();
    }
    assert.deepEqual(JSON.parse(JSON.stringify(await answered)), fidelityCase.expected);
  });
}
