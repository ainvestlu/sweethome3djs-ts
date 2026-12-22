# Generated vegetation around the house

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Around a home, the 3D view draws grass tufts, flowers, bushes and trees that nobody placed, from a per-home setting (off, sparse,
normal, dense) and a seed, so the same home shows the same garden each time: a decoration of the view, instanced, lit and shadowed, never
picked, never furniture; trees and bushes of the asset folder at High when it is served.

**Architecture:** Three new files in the `three` project. `VegetationLayout` (pure: the setting read from and written to a home property, and
the placements, from a hashed world grid and the home's footprint, ground and compass), `VegetationModels` (the geometries made in code) and
`HomeVegetation` (the instanced meshes of one home's view, owned by `HomeLighting`, which adds them to its scene, fits the sun's shadow to them
and tells them the scene's changes). The bar's settings menu gains a "Vegetation" group. Nothing in the core, the plan or the furniture
changes.

**Tech Stack:** Three.js 0.187.0 (no addon; `InstancedMesh` added to the entry), TypeScript 5.9.3 (target ES5, strict), esbuild 0.25.12,
node:test, c8 12.0.0, Playwright 1.63.0 with the installed Chromium.

**Spec:** `docs/superpowers/specs/2026-12-22-vegetation-design.md` (committed with this plan; sections cited as §n, the lighting design's as L§n).
Every number below comes from it.

**Branch:** `vegetation`, off `main` once the branch `lighting` is merged into it.

## Rulings made before the start

The spec's V-A to V-O (§8) bind here. The plan adds:

- **V-P, defects are numbered from the first free number of `docs/FORK.md`** (852 if nothing was added after the lighting). The page is never
  worse than before; a difference is a numbered fix, kept, or listed "For the owner".
- **V-Q, no recorded picture changes.** Every spec that records or compares pictures of the home's view turns the vegetation off
  (`noVegetation`); a recorded picture that changes anyway is a bug of this step, not a re-record. Garden pictures are taken by eye for the
  task report.
- **V-R, one final review, not two** (the step is small): one reviewer in the browser and in the code, one fix wave, one re-review.
- **V-S, test-only seams as the lighting's:** `HomeVegetation.now` (the clock of the 300 ms throttle) and `HomeVegetation.loadModel` (the
  asset models' loader) are namespace `export let`s replaced by the unit tests, as `HomeLighting.now` and `NaturalGround.load` are.

## Global Constraints

- Every gate of a commit, `docs/TESTING.md`, "The gates of a commit", in order: `bin/build`, `bin/check-build --write-record` (every task
  changes tests), `npm run e2e` (4 processes, ports 8320-8323). No core file changes, so no `npm run audit:signatures`. Never port 8080 or
  8317; never `npx playwright install`.
- New files: `tsc --strict` clean, no `any`, on `sh3djs/strict-files.json` (sorted), in `sh3djs/tsconfig.three.json` in load order
  (`VegetationLayout.ts` and `VegetationModels.ts` after `SkyModel.ts`, `HomeVegetation.ts` after `ShadowRegion.ts` and before
  `HomeLighting.ts`), 100 % lines and functions in the coverage record (an emitted namespace branch apart, as the others). Target ES5:
  records and arrays, not `Map`. No `@ts-ignore`, no `@ts-nocheck`, no inline script or style, no `innerHTML`; the dev page's
  Content-Security-Policy does not change.
- No new npm dependency. New Three.js names go into `sh3djs/src/three/three-entry.mjs` and `sh3djs/src/types/three-global.d.ts`
  (`InstancedMesh`); nothing from `three/addons`.
- Pictures and probes at Madrid (40.4168, -3.7038, `Europe/Madrid`, north 0), 2026-06-21 12:00 unless a test says otherwise (`setSkyClock`).
- The e2e time added stays under 40 s in all (`SPEC_SECONDS` in `bin/lib/run-e2e.mjs` gets each new spec's measured time).
- Commits with the commit identity `CLAUDE.md` gives, each message
  ending with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`, never amended, never pushed by a worker. No private name, company
  or path in a tracked file (the asset folder is a parameter, never written).
- The speed bench runs once, in Task 3.

## Review Focus

1. **The bioclimatic check** (§3.5): at 49.6° N, a home with a south window under an overhang, noon on 21 June and 21 December, vegetation
   dense: no generated tree shades the south façade; the overhang's shadow on the window reads as with the vegetation off. (Task 2, step 6)
2. **An edit does not reshuffle the garden** (V-D): adding a wall at the edge of a house moves only the plants within its margins; dragging
   a sofa inside the house makes no new meshes. (Tasks 1 and 2)
3. **Picking through plants** (V-J): a click on a tuft or a bush in front of the ground selects nothing new and a pick there answers the
   ground; a piece behind a tree is still picked. (Task 2, step 6)
4. **The shadow map after changes** (V-I): a piece moved next to a tree at Medium leaves the tree's shadow whole (the part drawing draws the
   tree); turning the vegetation off removes every plant shadow at the next frame. (Task 2)
5. **Old homes and Java's homes** (V-B, V-C): the home saved by bb90e71 opens with no plants and is not marked modified; a home saved with
   the plants and opened again shows the same placements. (Task 2, step 6)

## Files

| File | Holds |
|---|---|
| `sh3djs/src/three/VegetationLayout.ts` | the setting (`read`, `write`, `format`, `newSeed`), the hash, the input of a home (`inputOf`), the placements (`plan`) (§2, §3) |
| `sh3djs/src/three/VegetationModels.ts` | the six geometries made in code and their vertex colours (§4.1) |
| `sh3djs/src/three/HomeVegetation.ts` | the instanced meshes of one view, their updates, shadows, fit bounds, the asset models (§4.2, §5) |
| `sh3djs/src/three/HomeLighting.ts`, `ThreeMaterials.ts`, `HTMLCanvas3D.ts` | the hooks: the group in the scene, the fit, `ShadowRegion`, `ThreeMaterials#outdoor`, `getRenderInfo` |
| `sh3djs/src/three/LightingBar.ts`, `LightingBarModel.ts`, `sh3djs/lib/lighting-bar.css` | the "Vegetation" group and "New layout" (§2) |
| `sh3djs/src/SweetHome3DJSApplication.js`, `sh3djs/src/HomeComponent3D.js` | the new home's setting; the furniture catalogue given to the lighting |
| `tests/unit/page/VegetationLayout.test.mjs`, `VegetationModels.test.mjs`, `HomeVegetation.test.mjs` (+ the suites of the modified files) | unit tests |
| `tests/e2e/vegetation.spec.ts`, `tests/e2e/fixtures/vegetation/VegetationCatalog.json`, `tests/e2e/support/scene-page.ts` | e2e, `noVegetation` |

---

### Task 1: The setting and where the plants grow (pure)

**Files:** Create `sh3djs/src/three/VegetationLayout.ts`, `sh3djs/src/three/VegetationModels.ts`, `tests/unit/page/VegetationLayout.test.mjs`,
`tests/unit/page/VegetationModels.test.mjs`. Modify `sh3djs/src/SweetHome3DJSApplication.js` (`createHome`), `tests/unit/page/NewHome.test.mjs`,
`sh3djs/tsconfig.three.json`, `sh3djs/strict-files.json`, `tests/unit/core/coverage.json`.

**Interfaces — Produces:**

```ts
namespace VegetationLayout {
  const PROPERTY: string;                                    // "sweethome3djs-ts.vegetation"
  type Density = "off" | "sparse" | "normal" | "dense";
  type Kind = "tuft" | "flower" | "bush" | "tree";
  type Ground = "green" | "bare" | "hard";
  type Quality = "low" | "medium" | "high";
  interface Setting { density: Density; seed: number | null }          // seed null: none yet
  interface Placement { kind: Kind; x: number; y: number; height: number; angle: number; variant: number; tint: number; patch: number }
  // patch: the patch node's hash for a flower (its colour, §4.1), 0 for the other kinds
  interface Input { built: number[][][]; ground: Ground; equator: number[] }   // plan cm; equator a unit plan vector (§3.5)
  function read(home: Home): Setting;                        // a bad or missing value -> {density: "off", seed: null}
  function format(setting: Setting): string | null;          // "<density> <seed>"; null when seed is null
  function write(home: Home, setting: Setting): void;        // setProperty(PROPERTY, format(setting)); does not mark the home modified
  function newSeed(random: () => number): number;            // 1 + floor(random() * 2147483646)
  function hash(seed: number, kind: number, n: number, i: number, j: number): number;   // [0, 1), §3.3
  function patchValue(seed: number, x: number, y: number): number;                     // §3.2, 600 cm value noise, smoothstep
  function groundOf(environment: HomeEnvironment): Ground;   // §3.4
  function equatorOf(compass: Compass): number[];            // (-sin n, cos n), negated for a latitude < 0
  function inputOf(home: Home): Input;                       // every wall, room and piece on every level, shown or hidden (§3.1)
  function plan(input: Input, seed: number, density: Density, quality: Quality): Placement[];  // by kind (tuft, flower, bush, tree), each nearest first
  const KINDS: Record<Kind, {cell: number; probability: number; margin: number; extent: number; minHeight: number; maxHeight: number;
    caps: Record<Quality, number>}>;                         // §3.2's table; a tree's margin is 2 x its height (margin field 0, the rule in plan)
  const DENSITY: Record<Density, number>;                    // off 0, sparse 0.5, normal 1, dense 1.5
  const FADE: number;                                        // 500
  const PATCH_CELL: number;                                  // 600
  const PATCH_THRESHOLD: number;                             // 0.6
  const CONIFER_BELOW: number;                               // 0.3
  const ORDER_JITTER: number;                                // 300
  const INDEX_CELL: number;                                  // 500
}
namespace VegetationModels {
  type Name = "tuft" | "flowerStems" | "flowerHeads" | "bush" | "broadleaf" | "conifer";
  function geometry(name: Name): ThreeTypes.BufferGeometry;  // made once and kept; position, normal, color (linear RGB); unit height, base at the origin
  const TRIANGLES: Record<Name, number>;                     // 35, 15, 25, 320, 334, 78
  const HEAD_COLORS: number[];                               // 0xF5F1E6, 0xF2C94C, 0xA77BD8, 0xD9534F
  function tintOf(tint: number): number;                     // 0.85 + 0.3 * tint
  function dispose(): void;                                  // the kept geometries freed (tests, and the last view closed)
}
```

- [ ] **Step 1: Failing tests, the setting** (`VegetationLayout.test.mjs`, a home built in Node as `HomeLighting.test.mjs` builds one):
  `read` of a missing property, `""`, `"normal"`, `"normal 0"`, `"normal 012"`, `"normal 2147483648"`, `"Normal 5"`, `"normal 5 "` is
  `{off, null}`; of `"dense 2147483647"` and `"off 7"` their values; `format({normal, 42})` is `"normal 42"`, with `seed: null` it is `null`;
  `write` then `read` gives the setting back and the home is not modified; `newSeed(() => 0)` is 1 and `newSeed(() => 0.9999999999)` is
  2147483646 (2147483647 at most for any value below 1).
- [ ] **Step 2: Failing tests, the layout.** In Node, with `Input`s written in the test and with `inputOf` on homes built in Node:
  - `hash` is in [0, 1), the same for the same arguments, and differs when any one argument changes (100 random tuples, no two equal);
    `patchValue` equals the hash of the node at a grid node and is between the four node values inside a cell.
  - Determinism: `plan` twice on the same input gives equal arrays; another seed gives another array.
  - Exclusions, on a house of 4 walls (1000 × 800) with a room and two pieces inside and a piece 300 cm outside: for every placement, its
    distance to each built polygon is at least its margin (25, 50, 150, 2 × height) and it is outside every polygon; its distance to B is at
    most 1 800 (tufts, flowers) or 1 400 (bushes, trees).
  - Ground: `groundOf` gives green for `polyhaven#leafy_grass` and `eTeks#grass`, for no texture and colour 0x40A040; bare for
    `polyhaven#dry_ground_01` and for no texture and 0xA8553F; hard for `polyhaven#gravel_floor`, `polyhaven#square_concrete_pavers` and a
    texture with no catalogue id. `plan` on green has the four kinds, on bare only bushes and trees, on hard nothing.
  - The equator quarter: north 0, latitude 40°: no tree whose direction from B's centre is within 45° of +y; with latitude -33° none within
    45° of -y; with north π/2 none within 45° of (-1, 0); there are trees in the other three quarters.
  - Caps and density: at each quality the count of each kind is at most its cap × density factor (rounded down); a home large enough to reach
    the caps (40 × 30 m) reaches them at Low; Low's placements are the first ones of Medium's, Medium's the first of High's (same kind, same
    order); `off` gives none; sparse has at most half of normal's tufts plus 1 on a home that reaches no cap.
  - Fade: the formula alone (an exported helper or a placement check): no tuft beyond 1 800 from B; on a 2 000 × 2 000 cm empty-area sample,
    the tufts per m² between 1 300 and 1 800 are under 0.7 times those between 300 and 800 (deterministic for the test's seed).
  - Stability (Review Focus 2): sparse density, a house that reaches no cap: adding a 200 cm wall touching the house's corner (B unchanged
    in that test: the wall inside B's corner area) leaves every placement farther than the largest margin from the new wall exactly as it
    was, and removes only placements within its margins.
  - Empty home: B is the point (0, 0); there are placements around it; no tree within 800 cm of the origin.
  - `inputOf`: a wall, a room and a piece on a hidden level and a hidden piece are in `built`; a door and a group are; a basement room is.
  - Order: within a kind, each placement's key (distance to B + 300 × (u7 − 0.5)) is not below the previous one's.
- [ ] **Step 3: Failing tests, the models** (`VegetationModels.test.mjs`): each geometry has `TRIANGLES[name]` triangles, positions with
  y from 0 to 1 (max within 0.001 of 1, min 0), the half-widths of §4.1 at most (tuft 0.35, bush 0.6, broadleaf canopy 0.36, conifer 0.32), unit
  normals, a `color` attribute in [0, 1]; tuft and stem normals have y ≥ 0.5; the same geometry object twice; two calls of a fresh module give
  equal arrays (no seed, no `Math.random`); `tintOf(0)` 0.85, `tintOf(1)` 1.15; `dispose` frees them and the next call makes them again.
- [ ] **Step 4: Implement both files** from §2, §3 and §4.1: the hash exactly as §3.3; the candidates per kind over the cells meeting B widened
  by the extent; the spatial index of §6 (cells of `INDEX_CELL`, each polygon's box widened by its kind's largest margin: 1 300 for trees);
  point-in-polygon and point-to-segment distances in doubles; the order key and the caps last. A conifer is a tree with variant under 0.3
  (the drawing reads it; `plan` returns kind "tree").
- [ ] **Step 5: The new home.** `NewHome.test.mjs`: a home made by `createHome` has `read(home)` = `{normal, s}` with 1 ≤ s ≤ 2147483647 and
  is not modified. `createHome`: `VegetationLayout.write(home, {density: "normal", seed: VegetationLayout.newSeed(Math.random)})`.
- [ ] **Step 6:** All gates (`bin/build`, `bin/check-build --write-record`, `npm run e2e`: nothing draws the plants yet, so the suite is
  unchanged). Commit `feat: the vegetation setting of a home and where its plants grow, deterministic from its seed`.

### Task 2: The plants in the 3D view

**Files:** Create `sh3djs/src/three/HomeVegetation.ts`, `tests/unit/page/HomeVegetation.test.mjs`, `tests/e2e/vegetation.spec.ts`. Modify
`HomeLighting.ts`, `ThreeMaterials.ts`, `HTMLCanvas3D.ts`, `LightingBar.ts`, `LightingBarModel.ts`, `sh3djs/lib/lighting-bar.css` (only if the
group needs a rule), `three-entry.mjs`, `three-global.d.ts`, `sh3djs/src/HomeComponent3D.js`, their suites, `tests/e2e/support/scene-page.ts`,
the specs of V-Q, `bin/lib/run-e2e.mjs` (`SPEC_SECONDS`), `tsconfig.three.json`, `strict-files.json`, the coverage record.

**Interfaces — Consumes:** Task 1. **Produces:**

```ts
class HomeVegetation {
  constructor(home: Home, furnitureCatalog: FurnitureCatalog | null);
  readonly group: ThreeTypes.Group;                          // added to the view's scene by HomeLighting.configure
  setMaterials(materials: ThreeMaterials, repaint: () => void): void;   // the view's materials (outdoor patch, asset meshes) and its repaint
  footprintChanged(): void;                                  // HomeLighting's scene changes and level changes (§5, V-K)
  update(quality: VegetationLayout.Quality, shadows: boolean): boolean;   // each frame, before the shadows; true when the meshes were made again
  getCasterBounds(): number[] | null;                        // [minX, minY, minZ, maxX, maxY, maxZ] (scene) of the drawn bushes and trees, null for none
  getInfo(): HomeVegetation.Info;                            // {tufts, flowers, bushes, trees, models: "procedural" | "assets", layouts, rebuilds, layoutMs}
  dispose(): void;                                           // listeners removed, meshes, materials and instance buffers freed
}
namespace HomeVegetation {
  const THROTTLE: number;                                    // 300 ms
  let now: () => number;                                     // V-S
  let loadModel: (piece: CatalogPieceOfFurniture, done: (model: Node3D | null) => void) => void;   // V-S; Task 3 uses it
}
// ThreeMaterials: outdoor(material: ThreeTypes.MeshStandardMaterial): ThreeTypes.MeshStandardMaterial   (the room-tag patch, tag outdoors, not covered)
// HomeLighting: constructor(home, storage, texturesCatalog = null, furnitureCatalog = null); getVegetation(): HomeVegetation
// HTMLCanvas3D.RenderInfo: + calls: number; triangles: number; vegetation: HomeVegetation.Info | null
// LightingBarModel: vegetationMenuOf(language: string): {label: string; options: {value: VegetationLayout.Density; label: string}[]; newLayout: string}
// scene-page.ts: noVegetation(page: Page): Promise<void>   (sets the property to null on the page's home)
```

- [ ] **Step 1: Failing tests, `HomeVegetation`** (Node, a home built in Node, the recording renderer of `HomeLighting.test.mjs`, an injected
  clock):
  - With `normal` on a green ground: the group holds one `InstancedMesh` per geometry of §5 that has instances, each `count` equal to its
    placements (flower stems and heads the same count), instance matrices T(x, 0, y) · Ry(−angle) · S(height) of `plan`'s placements (a few
    checked exactly), instance colours `tintOf(tint)` (flower heads the patch colour `HEAD_COLORS[floor(patch × 4)]`, linear); conifers are
    the trees of variant < 0.3; `getInfo()` counts them.
  - Materials: `MeshStandardMaterial`, `vertexColors` true, roughness 0.9, metalness 0, tufts and flowers `DoubleSide`, the others `FrontSide`,
    `customProgramCacheKey()` "standard-room-tag" and the outdoors tag in their `roomTags` (through `outdoor`).
  - Shadows: `update(q, true)`: bushes and trees `castShadow`, every mesh `receiveShadow`, tufts and flowers never cast; `update(q, false)`
    nothing casts or receives; the casting meshes have layer `ShadowRegion.LAYER` enabled and layer 0 too.
  - `getCasterBounds()` holds every bush and tree (each its height and its width: 1.2 × height for bushes, 0.72 × height broadleaf, 0.64 ×
    height conifer); null with the plants off or on a hard ground.
  - Updates (V-K): a change of the property is drawn at the next `update`; of the quality too; `footprintChanged`, a ground texture or colour
    change, a compass north or latitude change: the layout is computed at most once per 300 ms of the clock and once 300 ms after the last
    change (the repaint asked then); an unchanged layout makes nothing again (`rebuilds` unchanged, the same mesh objects); `update` returns
    true exactly when the meshes were made again.
  - `off`: the group is empty and every instance buffer of the previous meshes disposed; `dispose` removes every listener (the home, its
    environment, its compass) and frees geometries kept by no other view.
- [ ] **Step 2: Failing tests, the hooks.**
  - `ThreeMaterials#outdoor`: the patch of `withRoomTag` with tags (-1, -3, -3, -3) and `roomCovered` 0; the same `customProgramCacheKey`.
  - `HomeLighting`: `configure` adds `getVegetation().group` to the scene and `release` takes it out; `beforeRender` calls `update(level,
    level !== "low")`; a `true` answer calls `ShadowRegion#forget`, sets the shadows dirty and drops the fit; `fitOf` includes
    `getCasterBounds()` (a tree 1 200 cm from a 1 000 × 800 house: the fit's radius grows to hold it; with the plants off the fit is the
    lighting's, equal to before); `sceneChanged` and the level listener call `footprintChanged`; `dispose` disposes the vegetation.
  - `HTMLCanvas3D.getRenderInfo()`: `calls` and `triangles` of the whole last frame (`renderer.info.autoReset` false, `info.reset()` at the
    start of each frame), `vegetation` the lighting's `getInfo()` (null without a lighting).
  - `LightingBarModel.vegetationMenuOf` in en, es, fr (§2's labels; another language English); `LightingBar` (the fake document of T4-D): a
    fourth fieldset with the four radios and a "New layout" button; choosing Dense writes `dense <seed>` and marks the home modified; None
    writes `off <seed>` and disables the button; New layout writes a new seed with the density kept; a home with no seed turned on gets one;
    a property change from elsewhere checks the right radio; `dispose` removes the property listener.
- [ ] **Step 3: Implement** `HomeVegetation` (§5; the geometries of Task 1 shared, one `MeshStandardMaterial` per side, made through
  `materials.outdoor`, kept until `dispose`; the group's world matrices updated after each build; the listeners: the property on the home,
  `GROUND_TEXTURE` and `GROUND_COLOR` on the environment, `NORTH_DIRECTION` and `LATITUDE` on the compass), the hooks, the menu.
  `HomeComponent3D.js` passes `this.preferences.getFurnitureCatalog()` (or null) as the lighting's fourth argument. `three-entry.mjs` and
  `three-global.d.ts`: `InstancedMesh`.
- [ ] **Step 4: The specs of V-Q.** `scene-page.ts`: `noVegetation(page)` sets `VegetationLayout.PROPERTY` to null on the page's home and
  waits one frame; `openEditor` calls it after `plainGround`. The specs that load the page themselves and probe the home's view call it after
  load: `back-faces`, `scene-repaint`, `garden`, `lighting-bar`, `lighting-drag`. `smoke`, `baseline`, `csp-guard`, `computer-files`,
  `home-files` and `stub-fidelity` keep the default (the suite runs with plants drawn: their guards see no console error and no CSP report).
  Run `npm run e2e`: every recorded picture unchanged (V-Q).
- [ ] **Step 5: Failing e2e, `vegetation.spec.ts`** (quality Low unless said; `setSkyClock(page, "2026-06-21T12:00")`):
  - (a) The menu: a new home's `getRenderInfo().vegetation` has tufts, flowers, bushes and trees above 0 at Low and within Low's caps; the
    gear, None: all four 0 at the next frame and the home modified; Dense: more tufts than normal; New layout: the property's seed changes and
    the first tuft's place with it; the radios follow a reopened home.
  - (b) Saved and opened (Review Focus 5): Save to computer and Open from computer as `lighting-bar.spec.ts` does: the property and the first
    placement of each kind are the same; the home of `tests/e2e/fixtures/home-bb90e71` opens with all four counts 0, not modified.
  - (c) Picking (Review Focus 3): an aerial camera over a bush of the layout (its place read from `VegetationLayout.plan` in the page) and a
    box piece placed 100 cm behind a tree, seen through it: `getClosestShapeAt` at the bush's pixel answers the ground's shape, at the tree's
    pixel over the box answers the box's shape; a click on the bush leaves the selection empty.
  - (d) Shadows and speed, Medium: a tree's shadow (its foot + `Astronomy.sunDirection`'s horizontal opposite × its height / 2) is at least
    30 % darker than the ground 300 cm aside of it; at Low the two are within 5 %; with the plants on, `calls` minus the same frame's with
    them off is at most 6 at Low and at most 9 at Medium; 10 camera moves leave `programs` unchanged; `moving a piece next to the tree` leaves
    the tree's shadow pixel within 2 levels (Review Focus 4); the large home of `tests/e2e/support/large-home.ts` gets its layout in under
    1 000 ms (`layoutMs`, the time reported).
  - (e) The bioclimatic home (Review Focus 1): 49.6° N, a 600 × 400 house with a 120 × 150 south window under a 60 cm overhang, Dense,
    Medium: at noon on 21 June and 21 December the window's pixels equal those with the vegetation off within 2 levels on 99.5 %; no tree in
    the south quarter (`plan`).
  Implement until green; the spec's measured time into `SPEC_SECONDS` (target under 30 s).
- [ ] **Step 6: By eye.** Serve the branch's build (any free port but 8080 and 8317), a new home with a 10 × 8 m house: noon and 19:00, Low,
  Medium, High, aerial and visitor: pictures in the task report (not fixtures, V-M). Then all gates. Commit `feat: generated vegetation
  around the house in the 3D view, instanced, shadowed, never picked, set on the bar`.

### Task 3: Asset trees and bushes at High; speed; review; documents

**Files:** Modify `HomeVegetation.ts` and its suite; create `tests/e2e/fixtures/vegetation/VegetationCatalog.json`; modify
`tests/e2e/vegetation.spec.ts`, the coverage record. Documents in step 5.

**Interfaces — Consumes:** Task 2. **Produces:** `HomeVegetation.assetPieces(catalog: FurnitureCatalog): {trees: CatalogPieceOfFurniture[];
bushes: CatalogPieceOfFurniture[]}` (§4.2's rules, sorted by id).

- [ ] **Step 1: Failing tests** (Node, stub catalogue, `HomeVegetation.loadModel` replaced, V-S): `assetPieces` keeps a `polyhaven#` tree of
  height 500 and leaves out one of 200 and a tree of another id prefix; keeps a `polyhaven#` bush 120 × 80 and leaves out one 400 × 80 and
  one 200 × 90 (wider than twice its depth); nothing is loaded at Low or Medium or with the plants off; at High each chosen model is loaded
  once; until all of a kind are loaded the kind is procedural (`models` "procedural"); then each mesh of a model becomes an instanced mesh
  whose instances are the placements of `floor(variant × count)` = that model, matrix T(x, 0, y) · Ry(−angle) · S(height / piece height) ·
  the piece's normalized transform (`ModelManager.getPieceOfFurnitureNormalizedModelTransformation` of a piece of the catalogue piece at
  0, 0) · the mesh's world matrix in the model's own `ThreeScene` (built from the normalized model group as `HomePieceOfFurniture3D` builds
  it, with the view's materials); each frame the instanced mesh takes its source mesh's current geometry and material (a texture loaded later
  swaps the pooled material); the model's meshes cast from both sides (`setFurniture`); a model that fails is left out, none left gives the
  procedural kind; a catalogue read after the view (the furniture listener) is used once it holds the pieces; `dispose` frees the model
  scenes.
- [ ] **Step 2: Implement** §4.2. e2e (f): the page routed (Playwright `page.route`) so the editor-config of `/` lists
  `assets/vegetation/VegetationCatalog.json` and that file is the fixture (two pieces on the committed hedge model:
  `lib/resources/garden/hedge.zip!/hedge.obj`, `polyhaven#fake_tree` "Trees" 100 × 100 × 500, `polyhaven#fake_bush` "Shrubs and hedges"
  100 × 60 × 120): at High `models` is "assets" once loaded and the instanced meshes of the hedge's meshes are in the scene; at Medium
  "procedural"; no request to `assets/` at Medium. All gates. Commit `feat: trees and bushes of the asset folder in the generated vegetation at High`.
- [ ] **Step 3: Bench** (`docs/TESTING.md`, "The speed bench"; `bin/lib/measure-page.mjs`): the large home with 20 lamps, Madrid 21 June
  10:00, vegetation `normal` against off on the same build, three runs each alternating, llvmpipe and SwiftShader: a frame in both views at
  Low, Medium, High; moving a piece; editing a wall; the layout's time; 50 openings and closings with the plants on (no WebGL object left).
  §6's budgets (llvmpipe judges: Low ≤ 1.15, Medium ≤ 1.25); above one, lower that quality's caps (tufts first, then flowers), each change
  its own commit with its numbers, and the spec's table amended in the same commit. High reported, with the asset models when an asset folder
  is at hand (its path a parameter, never written).
- [ ] **Step 4: Final review** (V-R): one reviewer, in the browser (real mouse; the Review Focus; day, golden hour, night; each quality; the
  owner's era home opened from the computer, turned on) and in the code and records; one fix wave; one re-review.
- [ ] **Step 5: Documents:** `docs/REFACTOR.md` ("Vegetation": the account, rulings V-A to V-S and the task rulings, the figures, the bench,
  "For the owner"), `docs/FORK.md` (any defect), `docs/TESTING.md` (the three suites and `vegetation.spec.ts`), `docs/FEATURES.md` (the
  setting, the menu), `docs/PAGE-WAVE.md` regenerated, `CLAUDE.md` (Status), `README.md`. Commit `docs: vegetation, done`.

## For the owner

1. **On by default for new homes** (V-C): every new home has a normal garden; old homes have none until you turn it on (gear, Vegetation).
2. **The house's shadows are a little softer with plants** (V-I): the sun's map holds the trees too, about 2.7 cm a texel at Medium instead of
   0.7 for a 10 × 8 m house (1.3 instead of 0.36 at High). Say "house only" and the trees farther out cast no shadow instead.
3. **No tree on the sunny side** (V-F): the quarter facing the equator is kept clear and trees stand at twice their height from the house,
   so the overhang check is never spoiled. Say so if you want trees there.
4. **The asset folder's trees only at High** (V-G); Low and Medium draw the trees made in code. One constant opens Medium.
5. **What grows on which ground** (§3.4): grass grows on Grass (and a green plain colour), only bushes and trees on soil and on the old
   default colour, nothing on gravel, paving, decking or stone. Rooms stay as drawn: a garden drawn as a room gets no generated plants.
6. **The numbers** (§3.2: cells, densities, sizes, caps, the 18 m reach) are a first setting: "denser grass", "bigger trees", "farther out"
   each change one table.
7. **The plants are not furniture** (V-A): one tree cannot be moved or deleted; "New layout" reshuffles all. A "plant them as furniture"
   command is about a day.
8. **No wind** (V-G): the view draws only on change; moving grass would draw every frame.
