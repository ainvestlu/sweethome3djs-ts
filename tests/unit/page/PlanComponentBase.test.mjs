// The plan (sh3djs/src/ui/PlanComponent.ts, PlanInput.ts and what they use; page-code wave, plan 7, step 2) beside the base's class: every scene of plan-scenes.mjs gives the canvas the calls
// the base gave it, and every trace of plan-traces.mjs the same answers and the same calls of the controller.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import zlib from 'node:zlib';
import { planPage } from '../support/plan-page.mjs';
import { SCENES, sceneLines } from '../support/plan-scenes.mjs';

const page = planPage();
const base = new Map();
let lines = [];
for (const line of zlib.gunzipSync(fs.readFileSync(new URL('../fixtures/page/plan-component/base-output.txt.gz', import.meta.url))).toString().trimEnd().split('\n')) {
  if (line.startsWith('# ')) base.set(line.slice(2), lines = []);
  lines.push(line);
}

test('the fixture holds every scene, none empty', () => {
  assert.deepEqual([...base.keys()], SCENES.map(({ name }) => name));
  for (const [name, calls] of base) assert.ok(calls.length > 3, `${name}: ${calls.length} lines`);
});

for (const scene of SCENES) {
  test(`as at the base: ${scene.name}`, () => {
    const drawn = sceneLines(page, scene);
    const expected = base.get(scene.name);
    const at = drawn.findIndex((line, index) => line !== expected[index]);
    assert.equal(at, -1, `line ${at}: ${drawn[at]} where the base has ${expected[at]}`);
    assert.equal(drawn.length, expected.length);
  });
}
