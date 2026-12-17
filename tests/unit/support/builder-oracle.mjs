// What the tests of the light 3D builders (page-code wave, plan 5, Task 6) share: the page's staged cases, run once, and Java's lines for them.
import fs from 'node:fs';
import { parseDump, loadScenePage } from './scene-dump.mjs';
import { APPLICATION, JAVA_OUTPUT, readCases } from './scene-cases.mjs';
import { runStaged } from './builder-cases.mjs';
import { compareBuilderCase } from './builder-compare.mjs';

/** Java's lines of every case of the fixture: `id.stage` to its lines. */
export const javaCases = parseDump(fs.readFileSync(JAVA_OUTPUT, 'utf8'));

/** The cases of a kind of the file: `{ id, kind, args }`. */
export const casesOf = (kind) => readCases().filter((c) => c.kind === kind);

/** The page's scenes for the cases of a kind: `id.stage` to its lines, each case on a page of its own. */
export async function pageCases(kind) {
  const out = new Map();
  for (const c of casesOf(kind)) {
    for (const { id, text } of await runStaged(loadScenePage(APPLICATION), c)) {
      out.set(id, text.split('\n'));
    }
  }
  return out;
}

/** The options of `compareBuilderCase` for a case `id.stage` of a kind. */
export function optionsOf(kind, id) {
  return {
    quadShapes: kind === 'ground' ? [1] : [],
    ignoreLabelZ: kind === 'dimension',
    adaptedLinesShape: id === 'dm3.0' ? 2 : -1,
    // the stroke of a curved join is Pisces's, Java's (OpenJDK 21) is Marlin's (ruling L2-C of the libraries wave, P5-T6-4)
    strokeGeometry: id === 'pl2.0' ? 'tolerance' : true,
  };
}

/** The differences, per case `id.stage` of a kind, between Java's scene and the page's (an empty list: they agree). */
export async function differences(kind) {
  const page = await pageCases(kind);
  const out = new Map();
  for (const [id, lines] of javaCases) {
    if (casesOf(kind).some((c) => id.startsWith(`${c.id}.`))) {
      out.set(id, compareBuilderCase(lines, page.get(id) ?? ['!missing'], optionsOf(kind, id)));
    }
  }
  return out;
}
