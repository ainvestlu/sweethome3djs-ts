// What the tests of the light 3D builders (page-code wave, plan 5, Task 6) share: the page's staged cases, run once, and Java's lines for them.
import fs from 'node:fs';
import { parseDump, loadScenePage } from './scene-dump.mjs';
import { APPLICATION, JAVA_OUTPUT, PIECE_KINDS, readCases } from './scene-cases.mjs';
import { runStaged } from './builder-cases.mjs';
import { compareBoxCase, compareBuilderCase } from './builder-compare.mjs';
import { HOME_KINDS, runHomeCase } from './home-cases.mjs';
import { piecePage, runPieceCase } from './piece-cases.mjs';

/** Java's lines of every case of the fixture: `id.stage` to its lines. */
export const javaCases = parseDump(fs.readFileSync(JAVA_OUTPUT, 'utf8'));

/** The cases of a kind of the file: `{ id, kind, args }`. */
export const casesOf = (kind) => readCases().filter((c) => c.kind === kind);

/** The page's scenes for the cases of a kind: `id.stage` to its lines, each case on a page of its own. */
export async function pageCases(kind) {
  const out = new Map();
  for (const c of casesOf(kind)) {
    const pieces = PIECE_KINDS.includes(kind);
    for (const { id, text } of await (pieces ? runPieceCase : HOME_KINDS.includes(kind) ? runHomeCase : runStaged)(pieces ? piecePage(APPLICATION) : loadScenePage(APPLICATION), c)) {
      out.set(id, text.split('\n'));
    }
  }
  return out;
}

/**
 * The masks of the walls and rooms, each with the stages that need it (P5-T7-1, P5-T7-2); every other stage is compared exactly. `needlessMasks` finds one that is not needed any more.
 * SMOOTHED: the normals of a smoothed surface (a curved wall, a sloping ceiling) are the generator's own (carry item 99), compared within an angle.
 * FLOAT_NORMALS: the normals are Java's to the fifth decimal and the texture coordinates to the second.
 * SLIVERS: triangles with no area on one side only.
 * FLOAT_POSITIONS: the heights of a ceiling that slopes along a curved wall are Java's to the third decimal.
 */
const SMOOTHED = ['wl2.0', 'wl2.1', 'wl2.2', 'wl4.4', 'wl10.0', 'wl10.1', 'wl15.2', 'wl15.3', 'wl18.0', 'wl18.1', 'wl18.2', 'wl18.3', 'wl18.4',
  'rm2.1', 'rm2.2', 'rm2.5', 'rm16.1', 'rm17.0', 'rm17.1', 'rm17.2', 'rm17.3', 'rm17.4', 'rm17.5'];
const FLOAT_NORMALS = ['wl1.4', 'wl2.3', 'wl3.5', 'wl11.3', 'wl11.4', 'wl15.0', 'wl15.1'];
const SLIVERS = ['wl10.0', 'wl10.1', 'wl11.1', 'wl15.0', 'wl15.1'];
const FLOAT_POSITIONS = ['rm17.3', 'rm17.4'];

/**
 * The appearance attributes the comparison of the pieces leaves out, per stage and shape index, each pinned by `HomePieceOfFurniture3D.test.mjs`:
 * the specular colour of the window pane that Java restores with a shininess of 1/128 (P5-T8-1), and the ambient colour of a textured material, which the
 * model manager does not reset as Java's loader does (P5-T8-2). pc4.6 shows the back faces of a piece that is already built: Java flips its normals only when the model is loaded,
 * the page with the cull face (defect 839).
 */
const PIECE_EXEMPTIONS = Object.fromEntries([
  ...['pc4.1', 'pc4.2'].map((id) => [id, { 2: ['specular'] }]),
  ...['pc12.0', 'pc12.2', 'pc12.4', 'pc12.6'].map((id) => [id, { 1: ['ambient'] }]),
  ['pc4.6', { 0: ['backFaceNormalFlip'], 1: ['backFaceNormalFlip'], 2: ['backFaceNormalFlip'] }],
  // a colour on a shape whose material has no shininess: Java's default of 64 gives it a highlight, the page keeps the no highlight the shape is drawn with (P5-T8-12)
  ['pc15.6', { 1: ['specular', 'shininess'] }],
]);

/** The stages of the piece whose model cannot be read: a box in the page (the red one) and in Java (`compareBoxCase`: Java's `Box` is six strips, the page's one indexed array). */
export const PIECE_BOX_STAGES = ['pc14.0', 'pc14.1', 'pc14.3', 'pc14.4'];

/** The options of `compareBuilderCase` for a case `id.stage` of a kind: the masks it needs, and no other. */
export function optionsOf(kind, id) {
  return {
    // the cases of the pieces also print a shape's pickable flag and texture generation
    ...(PIECE_KINDS.includes(kind) && { pieces: true }),
    ...(PIECE_EXEMPTIONS[id] !== undefined && { exemptions: PIECE_EXEMPTIONS[id] }),
    // a room's floor and ceiling are a Group in Java (P5-T7-1)
    ...(kind === 'rooms' && { flattenGroups: true }),
    ...(SLIVERS.includes(id) && { slivers: 'ignored' }),
    ...(FLOAT_POSITIONS.includes(id) && { positions: 'float' }),
    ...(FLOAT_NORMALS.includes(id) && { normals: 'float' }),
    ...(SMOOTHED.includes(id) && { normals: 'angle' }),
    ...(kind === 'ground' && { quadShapes: [1] }),
    // dm1.7 is a line whose text's distance does not depend on its font
    ...(kind === 'dimension' && id !== 'dm1.7' && { ignoreLabelZ: true }),
    ...(id === 'dm3.0' && { adaptedLinesShape: 2 }),
    // the stroke of a curved join is Pisces's, Java's (OpenJDK 21) is Marlin's (ruling L2-C of the libraries wave, P5-T6-4)
    ...(id === 'pl2.0' && { strokeGeometry: 'tolerance' }),
  };
}

/** The differences, per case `id.stage` of a kind, between Java's scene and the page's (an empty list: they agree). */
export async function differences(kind) {
  const page = await pageCases(kind);
  const out = new Map();
  for (const [id, lines] of javaCases) {
    if (casesOf(kind).some((c) => id.startsWith(`${c.id}.`))) {
      out.set(id, PIECE_BOX_STAGES.includes(id) ? compareBoxCase(lines, page.get(id) ?? ['!missing']) : compareBuilderCase(lines, page.get(id) ?? ['!missing'], optionsOf(kind, id)));
    }
  }
  return out;
}

/** The masks of the stages of a kind that are not needed, as `id.stage option`: Java's scene and the page's agree without them too. */
export async function needlessMasks(kind) {
  const needless = [];
  for (const [id, lines] of await pageCases(kind)) {
    const masks = optionsOf(kind, id);
    for (const mask of Object.keys(masks).filter((option) => option !== 'pieces' && javaCases.has(id))) {
      if (compareBuilderCase(javaCases.get(id), lines, { ...masks, [mask]: undefined }).length === 0) {
        needless.push(`${id} ${mask}`);
      }
    }
  }
  return needless;
}
