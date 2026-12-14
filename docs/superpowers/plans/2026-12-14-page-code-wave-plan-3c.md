# The page-code wave, plan 3c: `Triangulator`, checked against Java3D 1.6.2

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convert `sh3djs/src/Triangulator.js` (2 054 lines, 99 functions; upstream's port of Java3D's
`com.sun.j3d.utils.geometry.Triangulator`) into strict TypeScript in a project of its own that ships as `triangulator.min.js`, with
its outputs pinned to Java3D 1.6.2's and every difference fixed as a numbered defect or kept by a ruling; and close the four leftovers
of plan 3b and item 78 (the logic project's load-order check per file).

**Architecture:** A seventh project, `triangulator` (`sh3djs/tsconfig.triangulator.json`, `sh3djs/src/triangulator/`), joins the table of
`bin/lib/core-files.mjs`; it references nothing (the file reads no other global) and is compiled into `triangulator.min.js` with the
licence header of `Triangulator.js` (41 lines) kept byte for byte. The oracle is Java3D 1.6.2's `Triangulator`, run headless under
OpenJDK 21 through `GeometryInfo` (`POLYGON_ARRAY`, strip counts, no contour counts, as `scene3d.js:1627` calls ours). A corpus of
polygons is printed once by both sides and committed; the tests run on the JavaScript first (Task 3: the divergences asserted as ours),
then the conversion (Task 4) moves each divergence to Java's value as a numbered defect. The 3D renderer decision (the Three.js spike,
the owner's to take) does not touch this plan: the geometry builders and the loaders call `GeometryInfo3D`, which calls
`Triangulator`, whichever renderer draws the result.

**Tech Stack:** Node 24, node:test, c8 12.0.0, typescript 5.9.3 (compiler API), esbuild 0.25.12, Playwright 1.63.0, OpenJDK 21.0.13
(expected values only), Java3D 1.6.2 `j3dcore.jar`, `j3dutils.jar`, `vecmath.jar` (expected values only; git-ignored under
`.superpowers/oracles/java3d-1.6.2/`, sha256 in its `SOURCE.txt`; never committed, never shipped).

**Spec:** `docs/superpowers/specs/2026-12-12-editor-conversion-design.md`, section 8 and its dated note of 2026-12-13. Base: `main` at
the commit that adds this plan (after plan 3b's close, `docs: the page-code wave, plan 3b, done`); Task 1 records its id in ruling
P3c-T1-1. Measurements of the page files: `docs/PAGE-WAVE.md` (`Triangulator.js`: 61 of 99 functions reached by e2e, 53 % of lines).

## Global Constraints

- **Repo and commits.** `<repo>`, branch `main`; the repository has a public remote, which only the owner pushes to: workers never
  push, never amend. Commit with `git -c user.name="AInvest" -c user.email="197125361+ainvestlu@users.noreply.github.com" commit`,
  each message ending with exactly `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` (the owner's standing rule for this
  project). Counts in messages are measured, after the run.
- **Gates before every commit, each commit passing them alone:** `timeout 1500 npm test`; `bin/build` then `bin/check-build`;
  `node bin/lib/strict-check.mjs --check`; `timeout 900 npm run e2e` after the last code edit (every task changes `sh3djs/dist` or a
  build tool); `npm run audit:signatures` and `npm run coverage:record` with every TypeScript edit, the record in the same commit;
  `--allow-drop` only with its measured reason in the message of the commit that records it; `node bin/lib/bridge-names.mjs --check
  --family all` and `npm run names:java` print `total: 0`; `grep -c '^## Next: carried from the viewcontroller wave' docs/REFACTOR.md`
  prints 1. No Docker, never `npx playwright install`, never deploy `dev/`, no new npm dependency.
- **Converted files** meet the core's bar from birth: on `sh3djs/strict-files.json`, `tsc --strict` clean, no `any`, no JSweet idiom,
  the audit pass's one style, the page bans of P1-T2-1, 100/100/100 in the coverage record (apart from `emitted`), in exactly one project,
  keep-names in the bundle, the global-names gates (declarations and implicit globals) passing. The upstream header stays under the line
  of P1-T1-7 (`Converted from Sweet Home 3D JS 7.5.2's Triangulator.js on <date>, modified for sweethome3djs-ts (docs/FORK.md);
  upstream's header follows.`).
- **Expected values** (ruling P3c-E): Java3D 1.6.2's `Triangulator` through `GeometryInfo`, printed by an uncommitted harness under
  OpenJDK 21 and committed as a fixture with its `#` program lines; for a value Java3D's public API cannot show (an internal helper's
  result), the bytecode of `j3dutils.jar` read with `javap -c -p` (cited as `j3dutils.jar <class>.<method>`), then the base's
  `Triangulator.js` cited by line. Never from what the TypeScript returns.
- **Page JavaScript not yet converted** is edited only to rename references and to delete a `// Requires Triangulator.js` line.
- **Upstream text** (licences, catalogues, `localization*.json`, `sh3djs/resources/`) is never edited.
- **Behaviour does not change** except by a numbered defect: a failing test citing the reference, the fix, a `docs/FORK.md` section and
  index row; numbering from **645** (644 is the highest used); tag `(P3c-Tn, defect N)`. A defect's effect in the page is described as it
  is: if no page path reaches it today, it is latent.
- **Rulings** named `P3c-T<task>-<n>`, each with its cost if wrong, under the column-0 heading `## The page-code wave, plan 3c` that Task 1
  creates in `docs/REFACTOR.md` (after plan 3b's section, before `## Next: carried from the viewcontroller wave`). Inherited: P1-A to
  P1-F, P2-A to P2-D, P3-A to P3-J, P3b-A to P3b-J. The owner's standing preference: the cleanest code, no dead code (P3b-H: a brief
  listing a member is not a caller).
- **Workers:** implementers on sonnet, reviewers on opus; each task in a worktree under the scratchpad (node_modules symlinked), merged
  into `main` one at a time; e2e on 127.0.0.1:8295 (if busy, run other gates and retry; never kill another process; the server on
  127.0.0.1:8080 is the owner's). Every command in the foreground under `timeout`: no Monitor, no background shell, no `sleep` or wait
  loop; no process left behind. The system temp folder is RAM-backed: keep scratch small.

## Rulings made writing this plan (each can be undone)

- **P3c-A, the name.** `Triangulator` keeps its name (P3-A rule 2: a class whose instances the code holds; Java3D's own name, not a
  Java-style one). Its nested classes (`ListNode`, `Triangle`, `BoundingBox`, `HeapNode`, `Distance`, `PointNode`) stay nested in the
  namespace merged with the class. `Triangulator.ZERO` stays. Cost if wrong: a later rename, compiler-checked.
- **P3c-B, the project.** `triangulator`: `tsconfig.triangulator.json` shaped as `tsconfig.graphics2d.json` (`composite`, `declaration`,
  `strict`, ES5, `types: []`, `es-floor.d.ts` first), files `src/triangulator/*.ts`, script `triangulator.min.js`, no references (the
  file reads no other global: measured at the base, `Triangulator.js` reads only `Math`, `Array` and its own names). The page keeps
  loading `lib/triangulator.min.js` where it does today (`dev/index.html:32`). One file, `Triangulator.ts`, unless the converted class
  passes 2 000 lines; then one file per Java3D helper class the JS port folded in (`EarClip`, `Bridge`, `Clean`, `Degenerate`,
  `Desperate`, `Heap`, `NoHash`, `Orientation`, `Project`, `Simple`, ...), each a namespace part of `Triangulator`, ruled in Task 4.
  Cost: none (a project is a config and one table row).
- **P3c-C, the harness of the oracle.** The Java side calls `new GeometryInfo(GeometryInfo.POLYGON_ARRAY)`, `setCoordinates(float[])`,
  `setCoordinateIndices(int[])`, `setStripCounts(int[])` (and the texture coordinate and normal indices where a corpus case has them),
  then `new Triangulator().triangulate(gi)` and prints `getCoordinateIndices()` (and the texture and normal indices). Java3D works in
  floats (`Point3f`, `Point2f`); the corpus gives both sides the same float values (each coordinate a `Math.fround` value printed with
  Java's `Float.toString`), so a difference is the triangulator's, not the input's. If `GeometryInfo` reorders or compacts the
  indices before the triangulator sees them, the harness maps them back to the caller's numbering and the ruling says how. Cost if
  wrong: a difference that is GeometryInfo's, not the triangulator's, read as a defect; the review re-runs the harness.
- **P3c-D, the corpus.** Hand cases (a triangle, a convex and a concave polygon, a polygon with collinear and duplicate points, a
  self-intersecting one, a non-planar one, a vertical one, several strips in one call, a strip of fewer than 3 points, the polygons of
  the room floors and ceilings of every home under `tests/e2e/fixtures/`, and the polygons the OBJ and DAE loaders pass for the default
  catalogue's models that use `POLYGON_ARRAY`), then random cases from a seeded generator (star, spiral, comb, near-degenerate and
  self-touching polygons, 3 to 200 points, coordinates from 1e-3 to 1e6): at least 5 000 random cases, more if they still reach new
  branches. Both sides print the same lines; the fixture is committed. Cost if wrong: a branch reached by neither corpus nor e2e is
  found by the coverage gate at 100 %, which then needs a case, not a ruling.
- **P3c-E, the oracles** (as the Global Constraints say). A difference between the base's JavaScript and Java3D found by the corpus is a
  divergence asserted as ours in Task 3 and a numbered defect in Task 4, unless the JavaScript's value is the one the page needs (a
  ruling with its cost, then asserted as ours with Java3D's value cited). Cost if wrong: a page rendering that changes; the e2e baseline
  and the review's pixel compare of the 3D view at the base and at the close bound it.
- **P3c-F, the parked leftovers of plan 3b (ruling P3b-X13).** Task 1 fixes them: `bin/lib/build-dist.mjs:252` leaves `main.js` out of the
  declaration check (a top-level function named like a keep-names helper there would pass); `AbstractAction.ts:66-69` names the removed
  `LARGE_ICON_KEY`; FORK's row 644 says every other notification is tested (`zipReady` is not: test it, or narrow the text);
  P3b-T7-11's 2 081 998 bytes (7af37e1's file is 2 081 908: re-measure and correct). Cost: none.
- **P3c-G, item 78.** The logic project's files become parts of the load-order check, one each (`transpiledParts`, as the six other
  projects), so a namespace reading at load a namespace listed later fails the build with both file names. Today's order must pass; a
  false positive of the checker (item 77 (d)'s list) is fixed in the checker. Cost: build time, measured in Task 2.

## Review Focus

1. **The 3D view of a saved home.** Every room's floor and ceiling and every polygon of an imported model goes through `Triangulator`:
   after Task 4, the e2e baseline opens the fixture homes unchanged, and the close compares the 3D view's pixels at the base and at the
   close in Chromium (the plan's only visible risk). A difference there is a numbered defect's or a regression.
2. **Degenerate input.** Collinear, duplicate, self-intersecting and near-zero-area polygons take the `Degenerate`, `Desperate` and
   `letsHope` paths; the corpus reaches each, and the TypeScript returns Java3D's triangles there, or the ruling that keeps ours says why.
3. **Floats.** Java3D's points are `Point2f`/`Point3f`; the JS port computes in doubles. Each place where the double result differs
   from Java's float result on the corpus is a defect (`Math.fround` where Java stores a float), not a tolerance in the test.
4. **Termination.** A polygon that makes the port loop or recurse without end in the JavaScript (none known) must end in the
   TypeScript as Java3D's does; the corpus run has a per-case time limit and reports a case that hits it.
5. **Bundle and globals.** `triangulator.min.js` keeps its licence header byte for byte, defines `Triangulator` only (plus the tsc
   helpers it needs), keeps class names (keep-names), and passes both global-names gates.

---

### Task 1: plan 3b's leftovers and the section

**Files:** `bin/lib/build-dist.mjs`, `tests/unit/global-names.test.mjs` (a planted `function c(){}` in `main.js` refused);
`sh3djs/src/graphics2d/AbstractAction.ts` (the doc comment); `tests/unit/page/ZIPTools.test.mjs` (a `zipReady` case) or FORK's row
644 narrowed; `docs/REFACTOR.md` (P3b-T7-11's figure; the new column-0 section `## The page-code wave, plan 3c` after plan 3b's,
with P3c-T1-1 recording the base commit); `docs/FORK.md`.

- [ ] **Step 1:** The planted case first (fails), then `main.js` in the declaration check (passes); today's tree passes.
- [ ] **Step 2:** The three text fixes, each against its measured value.
- [ ] **Step 3:** Every gate; commit `build, docs: plan 3b's leftovers (P3c-T1)`.

### Task 2: the logic project in the load-order check (item 78)

**Files:** `bin/lib/build-dist.mjs` (`lib/sweethome3d.min.js`'s parts: the logic project's files one part each, then the view
project's, then the page files), `bin/lib/load-order.mjs` if a false positive appears, `tests/unit/load-order.test.mjs` (a planted
logic file that reads at load a namespace listed after it: refused, both names in the message); `docs/REFACTOR.md` (item 78 closed).

- [ ] **Step 1:** The planted case (fails at the base), then the parts (passes); today's order passes; build time before and after
  measured and stated in P3c-T2-n.
- [ ] **Step 2:** Every gate; commit `build: each file of the logic project is a part of the load-order check (P3c-T2)`.

### Task 3: the Java3D oracle and the corpus, on the JavaScript

**Files:** create `tests/unit/page/Triangulator.test.mjs`, `tests/unit/fixtures/page/triangulator/` (the corpus generator's seed and
parameters, `java-output.txt` with its `#` program lines, the hand cases); modify `tests/unit/support/core.mjs` only if the harness
needs `Triangulator.js` loaded alone; `docs/TESTING.md` ("Expected values": the Java3D oracle, its jar hashes, how to re-print).

**Interfaces:** Produces the test file Task 4 keeps unchanged but for divergences that become defects: `new Triangulator().triangulate(
vertices, vertexIndices, textureCoordinateIndices, normalIndices, stripCounts, outCoordinateIndices, outTextureIndices,
outNormalIndices)` (`Triangulator.js:96-97`) compared with Java3D's printed indices, case by case.

- [ ] **Step 1:** The uncommitted Java harness (P3c-C) and the corpus (P3c-D); print Java3D's output once; commit the fixture.
- [ ] **Step 2:** The test: each case equal to Java3D's, except the divergences, each asserted as ours with Java3D's value cited and
  listed in one table of the test (title, case, both values); a case over the time limit fails.
- [ ] **Step 3:** Coverage of `Triangulator.js` by the unit run (c8 over the loaded script, not recorded yet): every function and branch
  the corpus does not reach is listed in P3c-T3-n with why; add cases until only branches no input reaches remain, and say for each
  why (the proof Task 4 needs to remove it).
- [ ] **Step 4:** Every gate; commit `test(page): Triangulator against Java3D 1.6.2 (P3c-T3)`.

### Task 4: `Triangulator` is TypeScript

**Files:** create `sh3djs/tsconfig.triangulator.json`, `sh3djs/src/triangulator/Triangulator.ts` (or the parts of P3c-B); delete
`sh3djs/src/Triangulator.js`; modify the table (`bin/lib/core-files.mjs`), `bin/lib/build-dist.mjs` (`triangulator.min.js` from the
compiled project, its header from `Triangulator.ts`, its load-order parts), `tests/unit/support/core.mjs`, `.c8rc.json` if needed,
`scene3d.js`/`OBJLoader.js`/`DAELoader.js` only to delete their `// Requires Triangulator.js` lines (`scene3d.js:22`,
`OBJLoader.js:24`, `DAELoader.js:24`), the strict list, the record, `sh3djs/dist/`; `docs/FORK.md`; `docs/REFACTOR.md` (item 77: only
`HomeRecorder` left).

**Interfaces:** Consumes Task 3's test. Produces `class Triangulator` with `triangulate(...)` as today (P3c-A); a declaration other
projects may reference later (`scene3d.js` is converted in P4).

- [ ] **Step 1:** Each divergence of Task 3 is a numbered defect: its test flipped to Java3D's value (fails on the base), the fix in the
  TypeScript, the FORK section (latent or not, with the page path that reaches it) and row.
- [ ] **Step 2:** The conversion: strict, 100/100/100; the branches Task 3 proved unreachable removed (P3b-H), each listed; every
  other behaviour equal to the base (the corpus and the hand tests unchanged).
- [ ] **Step 3:** The built bundle: header byte for byte, `constructor.name` of `Triangulator` and its nested classes in the built dist,
  both global-names gates, the load-order parts; e2e (the baseline opens the fixture homes).
- [ ] **Step 4:** Every gate; commit `page: Triangulator is TypeScript (P3c-T4, defects N-M)` (and one commit per defect before it if
  that keeps each commit passing the gates alone).

### Task 5: close, final review and its fix wave

**Files:** `docs/REFACTOR.md` (the plan's closing account, measured; the carry list: 77 and 78 updated), `docs/TESTING.md`,
`docs/TYPING.md` (the seventh project), `docs/FORK.md`, `docs/PAGE-WAVE.md` (regenerated), `CLAUDE.md` (Status: one sentence for plan 3c),
`README.md` (status line).

- [ ] **Step 1:** An independent review of the whole plan's diff on opus, with this plan, the spec and the Review Focus; it compares the
  3D view of the fixture homes in Chromium at the base and at the close (pixels), and re-runs the Java harness on a sample of the corpus.
- [ ] **Step 2:** One fix wave, then a re-review of the fixes.
- [ ] **Step 3:** The docs, figures measured after the last fix (tests, record, strict list, e2e, `sh3djs/dist` files and bytes per
  bundle, page `.js` files and lines left). Every gate.
- [ ] **Step 4: Commit** `docs: the page-code wave, plan 3c, done`.
