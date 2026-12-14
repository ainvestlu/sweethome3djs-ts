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
    for (const [path, size] of Object.entries(fidelityCase.images ?? {})) {
      page.imageFiles.set(`${ORIGIN}${path}`, size);
    }
    for (const [path, answer] of Object.entries(fidelityCase.answers ?? {})) {
      page.xhr.answers.set(`${ORIGIN}${path}`, answer);
    }
    const answered = vm.runInContext(`(${fidelityCase.run.toString()})`, page)(ORIGIN);
    // an asynchronous case waits for the requests and events the test delivers: they are delivered until the case has answered, as the browser's come by themselves
    let settled = false;
    const result = Promise.resolve(answered).then((value) => { settled = true; return value; });
    // bounded: a case whose promise never settles (a stub that drops an event) fails with its name instead of looping for ever
    for (let round = 0; !settled; round++) {
      assert.ok(round < 1000, `the case "${fidelityCase.name}" did not settle in 1000 rounds`);
      page.xhr?.flush();
      page.indexedDB?.flush();
      await new Promise((resolve) => setImmediate(resolve));
    }
    assert.deepEqual(JSON.parse(JSON.stringify(await result)), fidelityCase.expected);
  });
}
