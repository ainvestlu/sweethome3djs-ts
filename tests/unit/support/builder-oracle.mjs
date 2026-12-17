// What the tests of the light 3D builders (page-code wave, plan 5, Task 6) share: the page's staged cases, run once, and Java's lines for them.
import fs from 'node:fs';
import { parseDump, loadScenePage } from './scene-dump.mjs';
import { APPLICATION, JAVA_OUTPUT, readCases } from './scene-cases.mjs';
import { runStaged } from './builder-cases.mjs';
import { compareBuilderCase } from './builder-compare.mjs';
import { HOME_KINDS, runHomeCase } from './home-cases.mjs';

/** Java's lines of every case of the fixture: `id.stage` to its lines. */
export const javaCases = parseDump(fs.readFileSync(JAVA_OUTPUT, 'utf8'));

/** The cases of a kind of the file: `{ id, kind, args }`. */
export const casesOf = (kind) => readCases().filter((c) => c.kind === kind);

/** The page's scenes for the cases of a kind: `id.stage` to its lines, each case on a page of its own. */
export async function pageCases(kind) {
  const out = new Map();
  for (const c of casesOf(kind)) {
    for (const { id, text } of await (HOME_KINDS.includes(kind) ? runHomeCase : runStaged)(loadScenePage(APPLICATION), c)) {
      out.set(id, text.split('\n'));
    }
  }
  return out;
}

/** The stages of the wall and room cases whose normals are those of a smoothed surface (a curved wall, a sloping ceiling): the other stages' normals are Java's to the fifth decimal. */
const SMOOTHED = ['wl2.0', 'wl2.1', 'wl2.2', 'wl4.4', 'wl10.0', 'wl10.1', 'wl15.2', 'wl15.3', 'wl18.0', 'wl18.1', 'wl18.2', 'wl18.3', 'wl18.4',
  'rm2.1', 'rm2.2', 'rm2.5', 'rm16.1', 'rm17.0', 'rm17.1', 'rm17.2', 'rm17.3', 'rm17.4', 'rm17.5'];

/** The options of `compareBuilderCase` for a case `id.stage` of a kind. */
export function optionsOf(kind, id) {
  if (HOME_KINDS.includes(kind)) {
    return {
      // a room's floor and ceiling are a Group in Java (P5-T7-1), and a sliver has no area (P5-T7-1)
      flattenGroups: kind === 'rooms',
      slivers: 'ignored',
      // an attribute one side leaves unset is compared as its Java3D default (P5-T7-9)
      unsetDefaults: true,
      // the normals are Java's to the fifth decimal (P5-T7-1), but where a curved wall's or a sloping ceiling's smoothing is the generator's (carry item 99)
      positions: id.startsWith('rm17.') ? 'float' : 'exact',
      normals: SMOOTHED.includes(id) ? 'angle' : 'float',
    };
  }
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
