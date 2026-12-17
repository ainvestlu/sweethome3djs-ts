# The page-code wave, plan 5: the 3D scene graph, the model loaders and the 3D builders

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convert into strict TypeScript the page files that build the 3D scene, without the one that draws it:
- the scene graph, `scene3d.js`;
- the model loaders `ModelLoader.js`, `OBJLoader.js`, `Max3DSLoader.js` and `DAELoader.js`;
- `ModelManager.js`;
- the builders `Object3DBranch.js`, `Polyline3D.js`, `Label3D.js`, `DimensionLine3D.js`, `Ground3D.js`, `Room3D.js`, `Wall3D.js` and
  `HomePieceOfFurniture3D.js`.

Each is converted against its Java original, with the defects found fixed and numbered. A home must draw the same pixels before and
after.

**Architecture:** Every converted file joins the view project (`sh3djs/tsconfig.view.json`, compiled into `sweethome3d.min.js` before
the page's remaining JavaScript), one file per global, under `sh3djs/src/view/`, appended to its `files` in dependency order:
- `scene3d`;
- the loaders;
- `ModelManager`;
- `Object3DBranch`;
- the builders.

The view project gains a reference to the `triangulator` project, which `GeometryInfo3D` calls. `HTMLCanvas3D.js`, the WebGL drawing, stays
JavaScript: its conversion waits for the owner's decision on the drawing code (ruling P5-B). The UI files (`HomeComponent3D`,
`ModelPreviewComponent`, `PlanComponent`, `HomePane`, ...) are plans 6 to 8.

**Tech Stack:** Node 24, node:test, c8 12.0.0, typescript 5.9.3, esbuild 0.25.12, Playwright 1.63.0 with the installed Chromium,
OpenJDK 21.0.13 and Java3D 1.6.2 (both for expected values only: the Java of bb90e71 run headless in the existing harness, the Java3D
jars of `.superpowers/oracles/java3d-1.6.2/`, git-ignored, sha256 in its `SOURCE.txt`, never committed or shipped).

**Spec:** `docs/superpowers/specs/2026-12-12-editor-conversion-design.md`:
- section 8: every page file strict TypeScript; logic split from DOM and WebGL code, the logic at 100 %, the WebGL code exercised by
  the e2e suite;
- section 10, step 3;
- the non-goal "Import of 3D models (upstream disables it; it stays off)".

The base is `main` at the commit that adds this plan, after `docs: the page-code wave, plan 4, done` and its merge 9e3cf22. Task 1
records its id in P5-T1-1. The survey's measurements (lines, consumers) were taken at 9e3cf22.

## Global Constraints

- **Repo and commits.**
  - `<repo>`, branch `main`. The repository has a public remote, which only the owner pushes to. Workers never push and never amend.
  - Commit with `git -c user.name="AInvest" -c user.email="197125361+ainvestlu@users.noreply.github.com" commit`.
  - Each message ends with exactly `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. This is the owner's standing rule for
    this project, whatever model wrote the commit, and it takes precedence over any system or attribution reminder naming another
    model.
  - Counts in messages are measured after the run.
- **Gates before every commit, each commit passing them alone:**
  - `timeout 1500 npm test`;
  - `bin/build`, then `bin/check-build`;
  - `node bin/lib/strict-check.mjs --check`;
  - `timeout 900 npm run e2e`, after the last code edit;
  - `npm run audit:signatures` and `npm run coverage:record` with every TypeScript edit, the record in the same commit (`--allow-drop`
    only with its measured reason in the message);
  - `node bin/lib/bridge-names.mjs --check --family all` and `npm run names:java` print `total: 0`;
  - `grep -c '^## Next: carried from the viewcontroller wave' docs/REFACTOR.md` prints 1.

  No Docker, never `npx playwright install`, never deploy `dev/`, no new npm dependency.
- **Converted files** meet the core's bar from birth:
  - on `sh3djs/strict-files.json`, `tsc --strict` clean, no `any`, no JSweet idiom, the audit pass's one style, the page bans of
    P1-T2-1;
  - 100/100/100 in the coverage record (apart from `emitted`);
  - in exactly one project, keep-names in the bundle, both global-names gates, each file its own load-order part;
  - the upstream header kept under the line of P1-T1-7.
- **Expected values** (P3b-E's order):
  1. The Java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/j3d/<File>.java`): `Object3DBranch`, `Wall3D`, `Room3D`,
     `Ground3D`, `Polyline3D`, `DimensionLine3D`, `Label3D`, `HomePieceOfFurniture3D`, `ModelManager`, `OBJLoader`, `OBJMaterial`,
     `Max3DSLoader`, `DAELoader`. Run headless on OpenJDK 21 with the Java3D 1.6.2 jars, cited file:line, the values printed as
     fixtures with their `#` program lines.
  2. Java3D 1.6.2 for a class `scene3d.js` stands for (`GeometryInfo`, `NormalGenerator`, `BoundingBox`, `Transform3D`).
  3. Where neither exists (the async loading API, the scene graph's JavaScript-only members, what `HTMLCanvas3D` reads), the base
     JavaScript, cited by line.

  Never from what the TypeScript returns. Floats: where Java computes in `float`, the TypeScript rounds with `Math.fround` at the same
  places, as the core does.
- **Names:** P3-A's rules and the owner's decision (2026-12-13). Java-style names become plain TypeScript names, and the Java-pinned
  tests keep naming the Java class they are checked against. Members a string reaches are kept or replaced by a typed table, ruled per
  task.
- **Page JavaScript not yet converted** is edited only to rename references and to delete a `// Requires <file>` line. That includes
  `HTMLCanvas3D.js`, `HomeComponent3D.js` and `ModelPreviewComponent.js`, which read the converted names.
- **Upstream text** (licences, catalogues, models, `sh3djs/resources/`) is never edited.
- **Behaviour does not change except by a numbered defect.** Each defect has:
  - a test that fails at the base for the defect's own reason, citing the reference;
  - the fix;
  - a `docs/FORK.md` section and index row, whose `git log --grep` finds the commit that carries the tag;
  - a number from **737** and the tag `(P5-Tn, defect N)`.

  A defect's page effect is described as it is ("latent" if no page path reaches it). Plan 4's reviews found ten behaviour changes
  with no number: every difference from the base is either numbered or restored to the base's behaviour.
- **Pixels:** a home drawn by the 3D view after a task is byte-identical to the same home drawn at the base (Task 1's e2e), except
  where a numbered defect changes it, and then the new image is committed with the defect.
- **Rulings** are named `P5-T<task>-<n>`, each with its cost if wrong.
  - They go under the column-0 heading `## The page-code wave, plan 5`, which Task 1 creates in `docs/REFACTOR.md` after plan 4's
    section and before `## Next: carried from the viewcontroller wave`.
  - Inherited: P1-A to P4-G and their task rulings.
  - The owner's standing preference: the cleanest code, no dead code (P3b-H).
- **Workers:**
  - Implementers run on sonnet, reviewers on opus.
  - Each task runs in a worktree under the scratchpad (node_modules symlinked) and is merged into `main` one at a time.
  - e2e runs on 127.0.0.1:8295. If it is busy, run the other gates and retry; never kill another process. 127.0.0.1:8080 and :8317
    are the owner's.
  - Every command runs in the foreground under `timeout`: no Monitor, no background shell, no `sleep` or wait loop, no process left
    behind.
  - The system temp folder is RAM-backed: keep scratch small.

## Rulings made writing this plan (each can be undone)

- **P5-A, the project.** Every file of this plan joins the view project, under `sh3djs/src/view/`, in the order of the Architecture.
  - The view project gains `triangulator` in its references (in the config and in `PROJECTS`).
  - `GeometryInfo3D` calls the `Triangulator` that `triangulator.min.js` defines; the page already loads that script before
    `sweethome3d.min.js`. Task 2 measures and states the order.
  - The builders read `TextureManager`, already in the view project. `ModelManager` reads the logic project's URL contents and
    `ContentDigestManager`.

  Cost: a config line and a table row.
- **P5-B, `scene3d.js` is converted, `HTMLCanvas3D.js` waits.**
  - The scene graph is what the builders and the loaders make, whatever draws it: only the drawing (`HTMLCanvas3D.js`, WebGL 1)
    is open to the owner's decision on the drawing code. The builders, the loaders and the scene graph stay in any answer.
  - So `HTMLCanvas3D.js` stays JavaScript, reading the converted names, and its conversion waits for the owner's decision.

  Cost if wrong: if the owner later wants the builders to make another library's objects directly, `scene3d.ts` (about 1 700 lines) is
  replaced.
- **P5-C, the Java3D oracle.**
  - The builders and loaders are checked against Java's own classes, run headless with Java3D 1.6.2 as plan 3c ran `Triangulator`.
  - A Java program (in the existing harness, committed beside the others) builds each fixture's scene with the Java class and prints
    the scene through one dump format, which the TypeScript side prints too. The format covers:
    - the shapes in order;
    - per geometry: kind, vertex count, the coordinates, normals and texture coordinates as `Float.toString`, the indices;
    - per appearance: the texture image's name and the material.
  - Java3D's own geometry compaction may order the data differently from `scene3d`: the dump then compares triangles as sets, ruled
    in Task 1 with the measured case.

  Cost: a harness program and its fixtures.
- **P5-D, the pixels.** Task 1 commits an e2e spec that draws fixture homes in the 3D view and compares the canvas's pixels byte for
  byte with PNGs drawn at the base and committed. The fixtures include:
  - the bb90e71 fixture home of the baseline spec;
  - a built home with walls, a door and a window cut in them, rooms with floor and ceiling, a textured floor, a polyline, a dimension
    line, a label, the ground and furniture of the default catalogue;
  - a mirrored, rotated and resized piece.

  The images use the aerial view and the virtual visitor, at a fixed size. Plan 3c's final review found 16 such images
  byte-identical base against close on this machine's Chromium. If two runs at the base differ, Task 1 rules the measured tolerance
  instead.

  Cost: committed PNGs (kept small: 400×300).
- **P5-E, the loaders' corpus.**
  - Every model of the default furniture catalogue (`sh3djs/resources/`) is loaded by the base and after each loader task. Their
    scenes must dump equal, but for numbered defects.
  - A small corpus of hand-written OBJ/MTL, 3DS and DAE files covers what the catalogue lacks: groups, smoothing, missing material,
    missing texture, bad numbers, an empty file, a truncated binary chunk, a DAE with an external reference, nested transforms. It is
    committed under `tests/unit/fixtures/page/models/`, each file a few KB.
  - Model import stays off (spec, non-goals), but a home opened from a file can hold a 3DS or DAE model, so all three loaders are
    reachable.

  Cost: a corpus.
- **P5-F, carried items** (`docs/REFACTOR.md`, "Next: carried from the viewcontroller wave"). Task 1's survey lists the open items
  that name a file of this plan. Each is fixed by the task of its file or closed by a ruling there. Survey items 15-19, 25, 28, 29,
  33, 34, 40, 43, 60, 61 and 72-74 first.

  Cost: none.

## Review Focus

1. **Homes drawn the same.** A home opened after the conversion draws the same pixels as at the base: walls with their door and
   window holes, rooms' floors and ceilings with textures, the ground, furniture models, mirrored and rotated pieces, in the aerial
   and the visitor views (P5-D, every task). A failed model load shows the piece's box, as at the base, and never blanks the view or
   hangs.
2. **Every catalogue model loads.** Every model of the default catalogue loads to the same scene as at the base (P5-E). A broken
   model reports `modelError` once and does not hang the loading queue. Two pieces sharing one model share its loading.
3. **Models from home files.** A home file holding an OBJ with its MTL and textures in a subfolder, a 3DS or a DAE model opens and
   draws as at the base. A truncated or malformed model file is an error, never an endless wait or a thrown exception in a callback.
4. **Edits in the 3D view.** Moving, resizing, rotating, mirroring a piece, changing a wall's height, thickness or arc, a room's
   floor texture, and switching levels update the 3D scene as at the base. The builders' `update` methods are tested through their
   model listeners, not only at construction.
5. **Script order and globals.** The new view files are each a load-order part, the view project reads `Triangulator` across
   projects, and the smoke probe lists the globals added and removed. `HTMLCanvas3D.js`, `HomeComponent3D.js` and
   `ModelPreviewComponent.js` still find every name they read at load.

---

### Task 1: pre-flight, the oracle harness and the pixel e2e

**Files:**
- `docs/REFACTOR.md`: the section, P5-T1-1 recording the base, and the carry-item survey (P5-F).
- The Java3D dump program and its runner, in the existing harness's place. Read how plan 3c's `Triangulator` oracle is run
  (`docs/TESTING.md`, "Expected values").
- The TypeScript side of the dump: `tests/unit/support/scene-dump.mjs`, which prints a `scene3d` graph in P5-C's format.
- `tests/e2e/scene-pixels.spec.ts` and its base PNGs under `tests/e2e/fixtures/scene-pixels/`.
- The loader corpus under `tests/unit/fixtures/page/models/` (P5-E).

- [x] **Step 1:** The survey: the carry items naming a file of this plan; the base's coverage of each file under the unit harness, by
  running the files' functions through `loadCore({ application: [...] })`. Record both.
- [x] **Step 2:** The dump on both sides. Pin the format with one Java-printed fixture: a `Box` with known coordinates, and a wall of
  one `Wall3D`.
- [x] **Step 3:** The pixel spec at the base, run twice. Commit the PNGs only if the two runs are byte-identical; otherwise rule the
  tolerance (P5-D).
- [x] **Step 4:** Every gate. Commit `test: the 3D oracle, the scene dump and the pixel e2e plan 5 needs (P5-T1)`.

### Task 2: `scene3d`

**Files:** create `sh3djs/src/view/scene3d.ts` and delete `scene3d.js`. Also change the view project's `files` and references,
`PROJECTS`, `APPLICATION_SOURCES` and the load-order check. Tests go in `tests/unit/page/scene3d.test.mjs`. Then FORK, the record
and the strict list.

**What to know:**
- It declares 19 globals (`Node3D`, `Shape3D`, `Background3D`, `Light3D`, `AmbientLight3D`, `DirectionalLight3D`, `Group3D`,
  `BranchGroup3D`, `SharedGroup3D`, `Link3D`, `TransformGroup3D`, `Appearance3D`, `IndexedGeometryArray3D`, `IndexedLineArray3D`,
  `IndexedTriangleArray3D`, `BoundingBox3D`, `Box3D`, `GeometryInfo3D`, `IncorrectFormat3DException`). Check the full list against
  the file.
- `HTMLCanvas3D.js` reads their fields directly (the WebGL buffers it caches on geometries, the listeners it adds to nodes). Those
  fields stay readable under their names: rule which members are public for it, and list them.

- [x] **Step 1:** Expected values. Java3D 1.6.2 for `GeometryInfo3D` (triangulation through `Triangulator`, normal generation with
  the crease angle, `BoundingBox3D`'s combine and transform); the base for the listeners, the clone of a shared group and
  `Appearance3D`'s change notifications.
- [x] **Step 2:** The defects, each failing first; the conversion; every gate, with the pixel e2e unchanged; commit(s) tagged
  `(P5-T2, defect N)`.

### Task 3: `ModelLoader` and `OBJLoader`

**Files:** create `sh3djs/src/view/ModelLoader.ts` and `OBJLoader.ts`, and delete the `.js` files. Tests go in
`tests/unit/page/OBJLoader.test.mjs`. The corpus is P5-E's.

- [x] **Step 1:** Expected values: `OBJLoader.java` and `OBJMaterial.java` on the corpus and the catalogue's OBJ models, through the
  dump. The base gives the async API: `load(url, synchronous, loadingObserver)`, the zip entries a model's MTL and textures are read
  from, and the progress notifications.
- [x] **Step 2:** The defects, each failing first: a number that does not parse, a face index out of range, a missing MTL or texture,
  an empty file. The conversion; every gate; commit(s) tagged `(P5-T3, defect N)`.

### Task 4: `Max3DSLoader` and `DAELoader`

**Files:** create `sh3djs/src/view/Max3DSLoader.ts` and `DAELoader.ts`, and delete the `.js` files. Tests go in
`tests/unit/page/Max3DSLoader.test.mjs` and `DAELoader.test.mjs`. `DAELoader` reads XML through the libraries wave's SAX parser,
which refuses any DOCTYPE.

- [x] **Step 1:** Expected values: `Max3DSLoader.java` and `DAELoader.java` on the corpus, through the dump.
- [x] **Step 2:** The defects, each failing first: a truncated chunk, a chunk length past the end, an unknown chunk, a DAE `<instance_*>`
  that names a missing id, a cycle of node instances. The conversion; every gate; commit(s) tagged `(P5-T4, defect N)`.

### Task 5: `ModelManager`

**Files:** create `sh3djs/src/view/ModelManager.ts` and delete the `.js`. Tests go in `tests/unit/page/ModelManager.test.mjs`. Then
FORK, the record and the strict list.

**What to know:** the singleton's loading queue and its cache by content are what Review Focus 2 tests: two loads of one model share
one load, and a failure is told once to every waiter. It also covers the model's size and rotation (`getNormalizedTransform`,
`getBounds`), the area of a model seen from above (`getAreaOnFloor`, used by the plan's outlines), the material names
(`getMaterials`), and the special shapes (`isDeformed`, `getFrontArea`).

- [x] **Step 1:** Expected values: `ModelManager.java` for the bounds, the normalized transform, the area on the floor and the
  materials, on the catalogue's models and the corpus, printed by the oracle. The base for the queue and the cache.
- [x] **Step 2:** The defects, each failing first; the conversion; every gate; commit(s) tagged `(P5-T5, defect N)`.

### Task 6: `Object3DBranch` and the light builders

**Files:** create `sh3djs/src/view/Object3DBranch.ts`, `Polyline3D.ts`, `Label3D.ts`, `DimensionLine3D.ts` and `Ground3D.ts`, and
delete the `.js` files. Tests go in `tests/unit/page/` (one file per class).

- [x] **Step 1:** Expected values: the Java of each class on fixture homes, through the dump, at construction and after each model
  change its listeners follow (a polyline's points, a label's text and style, a dimension line's offset, the ground's color and
  texture with rooms cut out of it).
- [x] **Step 2:** The defects, each failing first; the conversion; every gate with the pixel e2e unchanged; commit(s) tagged
  `(P5-T6, defect N)`.

### Task 7: `Room3D` and `Wall3D`

**Files:** create `sh3djs/src/view/Room3D.ts` and `Wall3D.ts`, and delete the `.js` files. Tests go in
`tests/unit/page/Room3D.test.mjs` and `Wall3D.test.mjs`.

**What to know:** `Wall3D` cuts the doors and windows out of the wall's sides (their outline, its front area from `ModelManager`,
`wallCutOutOnBothSides`, `wallDistance`). It also builds arcs, sloping heights and baseboards. `Room3D` builds floor and ceiling over
the levels, with the stairs cut out. These are Review Focus 1 and 4.

- [x] **Step 1:** Expected values: `Wall3D.java` and `Room3D.java` on fixture homes, through the dump. The fixtures cover:
  - a straight wall, an arc wall, a sloping wall;
  - walls joined at both ends;
  - a door and a window, rotated, at a wall's end and across two walls;
  - a baseboard;
  - a room on two levels with a staircase cut out;
  - each update after a model change.
- [x] **Step 2:** The defects, each failing first; the conversion; every gate with the pixel e2e unchanged; commit(s) tagged
  `(P5-T7, defect N)`.

### Task 8: `HomePieceOfFurniture3D`

**Files:** create `sh3djs/src/view/HomePieceOfFurniture3D.ts` and delete the `.js`. Tests go in
`tests/unit/page/HomePieceOfFurniture3D.test.mjs`.

- [x] **Step 1:** Expected values: `HomePieceOfFurniture3D.java` through the dump on these pieces:
  - a piece of the catalogue, moved, resized, rotated on its three axes, mirrored;
  - a piece with changed materials or color or texture;
  - a light, a door or window, a group, a hidden piece;
  - a piece whose model failed to load (the box).

  Plus each update after a model change.
- [x] **Step 2:** The defects, each failing first; the conversion; every gate with the pixel e2e unchanged; commit(s) tagged
  `(P5-T8, defect N)`.

### Task 9: close, final review and its fix wave

**Files:**
- `docs/REFACTOR.md`: the closing account, measured; the carry items updated; `HTMLCanvas3D.js` listed with the owner's question
  (P5-B).
- `docs/TESTING.md` (the Java3D dump oracle, the pixel e2e), `docs/TYPING.md`, `docs/FORK.md`.
- `docs/PAGE-WAVE.md`, regenerated by `bin/lib/measure-page.mjs`.
- `CLAUDE.md` (Status) and `README.md`.

- [x] **Step 1:** An independent review of the whole plan's diff on opus, with the Review Focus:
  - draw the pixel fixtures and a few more homes at the base and at the close in Chromium, and compare;
  - load every catalogue model and the corpus at the base and at the close, and compare the dumps;
  - edit a piece, a wall and a room in the 3D view at both, and compare.
- [x] **Step 2:** One fix wave, then a re-review of the fixes.
- [x] **Step 3:** The docs, with figures measured after the last fix. Every gate. Commit `docs: the page-code wave, plan 5, done`.
