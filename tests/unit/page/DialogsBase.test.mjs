// The dialogs and the wizards of the view factory (sh3djs/src/ui/JSViewFactory.ts and the classes it makes; page-code wave, plan 7, step 5) beside the base's factory: every scene of
// dialog-scenes.mjs gives the base's lines (base-output.txt.gz) with the differences of corrections.diff, each reviewed and told in docs/FORK.md, and no other.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import zlib from 'node:zlib';
import { SCENES, dialogLines, plain } from '../support/dialog-scenes.mjs';
import { dialogPage } from '../support/dialog-page.mjs';

const fixture = (name) => fs.readFileSync(new URL(`../fixtures/page/dialogs/${name}`, import.meta.url));

/** The lines `diff -U0` says `lines` become; a hunk whose lines are not there is an error of the fixtures. */
function corrected(lines, diff) {
  const made = [];
  let at = 0;
  for (const line of diff.slice(2)) {
    const hunk = /^@@ -(\d+)(?:,(\d+))? /.exec(line);
    if (hunk !== null) {
      const first = Number(hunk[1]) - (hunk[2] === '0' ? 0 : 1);
      made.push(...lines.slice(at, first));
      at = first;
    } else if (line.startsWith('-')) assert.equal(lines[at++], line.slice(1), 'corrections.diff is not of this base');
    else made.push(line.slice(1));
  }
  return [...made, ...lines.slice(at)];
}

const lines = (bytes) => bytes.toString().replace(/\n$/, '').split('\n');
const expected = new Map();
let told = [];
for (const line of corrected(lines(zlib.gunzipSync(fixture('base-output.txt.gz'))), lines(fixture('corrections.diff')))) {
  if (line.startsWith('# ')) expected.set(line.slice(2), told = []);
  told.push(line);
}

test('the fixture holds every scene', () => {
  assert.deepEqual([...expected.keys()], SCENES.map(({ name }) => name));
});

const page = dialogPage();
for (const scene of SCENES) {
  test(`as at the base, but for the corrections: ${scene.name}`, () => {
    const now = dialogLines(page, scene).map(plain);
    const then = expected.get(scene.name);
    const at = Array.from({ length: Math.max(now.length, then.length) }).findIndex((_, index) => now[index] !== then[index]);
    assert.equal(at, -1, `line ${at}: ${now[at]} where ${then[at]} was expected`);
  });
}
