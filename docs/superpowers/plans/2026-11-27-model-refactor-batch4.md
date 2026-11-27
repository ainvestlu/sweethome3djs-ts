# Step 1d, plan 4: the furniture families and `Home` (the last model files)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Take the last 10 model files (the catalogue furniture family, the home furniture family and `Home`) through cover →
remove leftovers → rewrite, close the model-side items plan 3 carried, and finish Step 1d: all 62 model files at stage 3.

**Architecture:** Same as plans 1 to 3. The dev tooling is Node-only and lives in `bin/lib/`. The core stays an ES5 global script built by `bin/build`.
Each class goes through its three stages in separate commits, and every commit passes every gate. A base class and its subclasses go
through stages 1 and 2 together, then stage 3 (spec, "Order").

**Tech Stack:** Node 24, node:test, c8 12.0.0, typescript 5.9.3 (compiler API), esbuild 0.25.12, Playwright 1.63.0, OpenJDK 21
(local, for expected values only).

**Spec:** `docs/superpowers/specs/2026-11-23-model-refactor-design.md` (binding: "The rule, changed", "Design", "Order", "Non-goals").
Plan 1's "Forms a refactored overload family may take" and its shared procedure of Tasks 5-10 apply unchanged. What plan 3 carried:
`docs/REFACTOR.md`, "Next plan (batch 4): carried from plan 3" (items 1-39; its Conventions paragraph is binding). Rulings in force:
`docs/REFACTOR.md`, "Rulings of plan 3" (U-1 to U-3, P3-A to P3-D, PR-1 to PR-9 and the unnumbered ones), "Rulings of plan 2".
Background: `docs/TESTING.md`, `docs/AUDIT.md`, `docs/TYPING.md`, `docs/FORK.md`, `CLAUDE.md`.

## Global Constraints

- **Repo and commits.** Repo `<repo>`, branch `main`. There is no remote: never push. Commit with
  `git -c user.name="AInvest" -c user.email="197125361+ainvestlu@users.noreply.github.com" commit`, and end the message with
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Gates before every commit:** `npm test`, `bin/build` (commit `sh3djs/dist/` with the sources), `bin/check-build`,
  `npm run e2e` (9 tests today, plus any added). Never run `npx playwright install`. No Docker. Never deploy `dev/`.
- **npm:** versions exact (`--save-exact`); no new dependency.
- **Expected values.** Expected values in unit tests come from the Java at bb90e71 (`git show bb90e71:sh3d/src/...`) or from upstream's JUnit, cited
  file:line, or are printed by OpenJDK 21 with the snippet cited. `@Replace` bodies are tested as written, citing the adapter. Tests
  never patch the core. Browser stubs live only in `tests/unit/support/browser-stubs.mjs`, named in the test that relies on them.
- **Records.** A core edit regenerates the inventory (`npm run audit:signatures`) and the coverage record (`npm run coverage:record`) in the
  same commit. The typing ratchet `sh3djs/typing-debt.json` equals the new counts in the same commit. A coverage drop needs
  `--allow-drop` with its reason in the commit message.
- **Escapes.** No `@ts-ignore`, `@ts-nocheck`, `@ts-expect-error`; no `any` in a stage-3 file.
- **Stage rule per file** (spec):
  - stage 1: lines 100 %, functions 100 %, and branches covered + set aside + emitted = total;
  - stage 2: 100 % of all three apart from emitted, nothing set aside, every `leftovers` count 0, every stage-1 test unchanged and passing;
  - stage 3: stage 2, no `any`, no strict error, and the file in `sh3djs/strict-files.json` (sorted, never leaving it).
  - U-1: a dead JSweet idiom is rewritten to what the Java does (stage 0 → 2 for a file whose only uncovered code is such idioms).
- **Behaviour unchanged except for the defects fixed.** Every kept Java shape stays callable, used or not. Golden round-trip files stay
  unchanged, and so does the `.sh3x` format. A collapsed overload renames its callers in `viewcontroller/`, `io/` and the hand-written JS
  (`sh3djs/src/*.js`: `DefaultFurnitureCatalog.js`, `ModelPreviewComponent.js`, `IncrementalHomeRecorder.js`, ...) in the same commit,
  a rename and nothing else, with no alias left.
- **Defects found.** Each gets a failing test citing the Java, a minimal fix and a section in `docs/FORK.md` "Defects fixed after the conversion",
  numbered from **105**, one number per mismatch (PF-9, PR-7's one-per-method). No cap (U-3). A mismatch in `viewcontroller/`,
  `io/` or page code goes under `docs/FORK.md` "Findings left unfixed" and into the Task 9 carry list, unfixed (spec non-goals).
- **Licence headers.** Keep every licence header and `@author` line.
- **Conventions.** `docs/REFACTOR.md` batch 4's Conventions paragraph:
  - the batch-3 Conventions block as amended by U-1 to U-3;
  - PR-4: caches are plain strong references;
  - PR-5: `Math.fround` where Java's float changes an integer, a boolean, a stored value or a value beyond P3-C's tolerance;
  - PR-7: short point rows;
  - PR-8: `move` sums stay doubles until the io wave;
  - PR-9: deserialization-only code is left out;
  - reuse the plan-3 bridges, never duplicate one.

## Rulings made writing this plan (each can be undone)

- **P4-A, one plan, nine tasks.** The user asked for plan 4 to be written and run. Splitting it into "furniture" and `Home` plans is not needed,
  because the families are ordered inside one plan (base before subclass, P2-B; a family's stages 1-2 together, spec "Order"). Cost if
  wrong: one long plan instead of two; nothing is done differently.
- **P4-B, items that need `io/`, `viewcontroller/` or page changes go to the next wave, not here** (spec non-goals; "After this
  wave": `io/` next). That covers:
  - carry item 2;
  - item 3 (floats saved with the exporter: `videoSpeed`, the `Room` and `Label` angles, PR-8's `move` sums);
  - item 5 (photo and video controllers);
  - item 6 (inline toRadians arrows), except `HomePieceOfFurniture`'s 2;
  - item 9 (exporter short rows);
  - item 13 (`AspectRatio` narrowing at controllers);
  - item 17 (`overload-shared` twins with `XMLWriter` / `FurnitureController`);
  - item 19 (`HomeFurnitureController`'s part);
  - items 20 and 22;
  - items 23 and 29 (page code, Steps 2 and 3);
  - item 39 (`PlanController`).

  Task 9 rewrites them as "Next wave (io, then viewcontroller): carried from Step 1d". Cost if wrong: these mismatches stay a wave longer;
  none has a live caller that shows it today (the carry list says so for each).
- **P4-C, the upstream cache items 10 and 11 stay as Java has them.** `Polyline`'s and `Wall`'s stale shapes are upstream's own behaviour,
  pinned by tests. The fork's rule is Java fidelity, so they close as "kept, by ruling", and nothing is fixed. Cost if wrong: a hit test
  after a thickness or cap change, or a neighbour's move, uses the old shape until the points change; the fix is the one each item names.
- **P4-D, the shared clone ruling (item 18, PF-6).**
  - `HomeObject.clone` makes `Object.create(Object.getPrototypeOf(this))`, so the prototype is the class's, not the original, and keeps the
    own-field copy.
  - A clone no longer reads through to a field its original gets later. This is a defect, numbered, with a test: Java's `clone` copies the fields
    and shares nothing afterwards.
  - It is done first (Task 1), so the furniture and `Home` clone sites are rewritten on it.
  - Cost if wrong: anything that relied on the read-through breaks. No caller is known to; the e2e suite is the net.
- **P4-E, the float witness pass (items 4 and 38) is model-only and bounded.**
  - For each item-4 site in a stage-3 class, the implementer searches for a witness with the OpenJDK 21 harness, as defects 96-104 were found.
    Each site gets at least 20 000 inputs near the decision edge.
  - A site with a witness, a boolean or an integer that differs, or a value beyond P3-C's tolerance, is a defect fixed with `Math.fround` (PR-5).
  - A site with no witness stays P3-C and is listed with the count searched.
  - Item 38 (`ObserverCamera`'s size) has its witness already.
  - The `geom.js` `*.Float` classes are page-library code and are not changed.
  - Cost if wrong: either rounding calls that were not needed, or a float site left in doubles that a later witness shows.
- **P4-F, the `Collator` bridge's PRIMARY strength (items 7, 27).**
  - `Collator.getInstance()` gains `setStrength(Collator.PRIMARY)` and `getCollationKey` as OpenJDK 21's root-locale collator compares them, tested
    against Java-printed orders.
  - `CatalogPieceOfFurniture.compareTo` and `CatalogTexture`'s filter both move to it. The filter's `{}` caches become `Map`s, which also closes item 27.
  - Cost if wrong: a furniture category's order differs from Java's for names with accents or case; the bridge's test pins Java's order.

## Review Focus

1. **A catalogue piece's every constructor arity.** The page builds every catalogue piece through `DefaultFurnitureCatalog.js` (4 constructor
   calls) and `ModelPreviewComponent.js` (1), with long positional overloads. A collapsed constructor that shifts one argument silently
   stores a wrong field (defect 57's kind). Pinned in Task 3: a test drives each arity the page uses, through the page file
   loaded read-only (PF-7) where it can, and checks every getter against Java.
2. **A home piece made from a catalogue piece copies every field, and its clone shares nothing.**
   - `new HomePieceOfFurniture(catalogPiece)` and the door/window, light, shelf and group forms copy each field, deep-copying the arrays
     (`modelRotation`, `sashes`, `lightSources`, `shelves`, `modelTransformations`), as Java does.
   - A clone's arrays and pieces are its own: mutating a clone's `getModelRotation()`, `getSashes()` or a group's child changes nothing in the original.
   - Pinned in Tasks 5 and 6 per class.
3. **A furniture group keeps its pieces in step.**
   - Moving, rotating, resizing, mirroring, setting the level, color or texture of a `HomeFurnitureGroup` changes its children exactly as
     Java does, including a nested group and a door or window inside a group.
   - Resizing with `isDeformable` false keeps the proportions.
   - Pinned in Task 6, with values printed by OpenJDK 21.
4. **`Home`'s events, in order.** Adding and deleting furniture (inside groups too), walls, rooms, levels, selection and stored cameras fires
   Java's collection and property events, in Java's order, with Java's indices. The selection drops deleted items, and deleting a level deletes
   its items. Pinned in Task 8.
5. **A saved home and a recorded home stay the same.**
   - The golden round trip passes for furniture, doors/windows (sashes, wall cut-out), lights (sources and their colors), shelves and groups.
   - A round-trip unit test through `HomeXMLExporter` / `HomeXMLHandler` covers the attributes the golden homes leave at defaults, per family.
   - For `IncrementalHomeRecorder` (item 12): each field a rewrite removes or renames, and each key-order change, is checked against the recorder.
     A test pins the set of keys the recorder sends for a new piece, door/window, light, shelf, group and `Home`, recorded before and after.
     A change is either kept as Java's field set (listed in `docs/FORK.md` for Step 2) or undone.
   - Pinned in each class task, with the recorder test added in Task 3 and extended per task.

---

### Task 1: Carried model minors, the clone ruling and the bridges

**Files:**
- Modify: `sh3djs/src/core/model/HomeObject.ts`, `sh3djs/src/core.js`, `sh3djs/src/core/types/sweethome3djs.d.ts`,
  `sh3djs/src/core/model/CollectionChangeSupport.ts`, `sh3djs/src/core/model/Transformation.ts`,
  `sh3djs/src/core/model/RecorderException.ts`, `sh3djs/src/core/model/HomeTexture.ts`, `sh3djs/src/core/model/BackgroundImage.ts`,
  `bin/lib/coverage-record.mjs`, `bin/lib/core-files.mjs`, `sh3djs/src/core/model/DimensionLine.ts`
- Test: the matching files in `tests/unit/core/`, `tests/unit/core/model/`, `tests/unit/`

**Interfaces:**
- **Produces:**
  - `HomeObject.clone()`, whose prototype is the class's (P4-D);
  - `Collections.binarySearch(list, key, comparator)`, the comparator form (item 14);
  - `Collator.getInstance()` with `setStrength(int)`, `Collator.PRIMARY`, `SECONDARY`, `TERTIARY` and `getCollationKey(string)` returning a
    key with `compareTo` (P4-F);
  - `PropertyChangeSupport.getPropertyChangeListeners([name])` returning the listeners, as Java (item 21).

- [ ] **Step 1: Failing tests, one per item:**
  - **P4-D:** a field set on the original after `clone()` is not read by the clone.
  - **Item 14:** the comparator form against `Collections.java`'s contract, printed by OpenJDK 21: found, not found (`-(insertion point) - 1`), equal keys.
  - **P4-F:** OpenJDK 21's root-locale collator orders a list of names with accents and case (`"é"`, `"E"`, `"e"`, `"Œ"`, `"ß"`) at PRIMARY and at TERTIARY.
  - **Item 21:** the listeners themselves, and the named form in registration order.
  - **Item 16:** `new EventObject(undefined)` keeps throwing as for null. A JS undefined has no Java counterpart, and the core treats it as
    null everywhere (`== null`). Write this in the bridge's comment and pin it with a test. No behaviour change, no defect.
  - **Item 24:** `CollectionChangeSupport` with an undefined listener, plus the linear scan replaced by a `Map`; no behaviour change.
  - **Item 28:** `Transformation.getMatrix` with a short row throws Java's AIOOBE (PR-7, a defect).
  - **Item 15:** `RecorderException`'s `cause` typed to what the bridges are.
  - **Item 25:** `HomeTexture.contentHashCode`'s fallback is either reached by a Java-legal call (then a test), or written as what the Java does (U-1).
  - **Item 26:** the three test and doc lines.
  - **Items 31-34:** a plain message naming the file for a missing `coverage.json` and for a malformed strict list; `closeTo` with an absolute floor;
    `DimensionLine`'s constructor parameter names.
- [ ] **Step 2:** run the tests and see them fail.
- [ ] **Step 3:** implement each item. Every stage-3 file stays at stage 3 and 100 %.
- [ ] **Step 4:** add a FORK section per defect (from 105), and mark each item done in `docs/REFACTOR.md`'s batch-4 list.
- [ ] **Step 5:** run the gates. Commit one commit per item or per file.

### Task 2: Float witness pass on the stage-3 geometry classes (P4-E)

**Files:** `sh3djs/src/core/model/ObserverCamera.ts`, `Wall.ts`, `Polyline.ts`, `DimensionLine.ts`, `Compass.ts`, `Room.ts`, their tests,
`docs/FORK.md`, `docs/REFACTOR.md`

- [ ] **Item 38 first:** a failing test with the carried witness (camera (50,20), 170 high, yaw 0, pitch 0, field of view 1, point
  `(50, 9.460422f)`, margin `0.82529265f`: Java true). Then `ObserverCamera.getWidth` / `getDepth` / `getHeight` compute in floats as
  `ObserverCamera.java:175-197` does. Sweep 20 000 points again; zero differences is the expected result.
- [ ] **Each other site of carry item 4:** search with the OpenJDK 21 harness (`docs/TESTING.md` says where it lives; write it down if it does not).
  A witness gets a failing test, a defect and the fix. No witness means a line in `docs/FORK.md` "Findings left unfixed" with the search size.
- [ ] Run the gates, then commit per class.

### Task 3: Catalogue furniture family, stages 1 and 2

**Files:** `sh3djs/src/core/model/CatalogPieceOfFurniture.ts`, `CatalogDoorOrWindow.ts`, `CatalogLight.ts`, `CatalogShelfUnit.ts`, their
tests; callers in `sh3djs/src/DefaultFurnitureCatalog.js`, `ModelPreviewComponent.js`, `viewcontroller/`, `io/` for renames only.

**Interfaces:** consumes the P4-F `Collator` bridge (Task 1).

- [ ] **Stage 1, all four files:** cover them as far as any Java-legal call reaches.
  - Review Focus 1: every constructor arity the page and `io/HomeXMLHandler` use, with each getter checked against Java.
  - Start the recorder-keys test of Review Focus 5.
  - Commit the tests apart from the fixes.
- [ ] **Defects:**
  - Item 7: `compareTo` at PRIMARY through the bridge.
  - Item 27: the filter cache becomes a `Map`.
  - Item 19, `CatalogPieceOfFurniture.ts:2422`, `:2444`, `:2458`: a null property name reads null, as `HashMap.get(null)` does.
  - Every "Findings left unfixed" item of these files.
  - Each one is numbered, with its test.
- [ ] **Stage 2, all four together:** no leftovers, 100 / 100 / 100. Every stage-1 test is unchanged. Callers are renamed in the same commit.
  Update the `docs/REFACTOR.md` rows.

### Task 4: Catalogue furniture family, stage 3

- [ ] Rewrite the four files strict: no `any`, no strict error. Add them to `sh3djs/strict-files.json` and lower the typing ratchet.
  A merge between base and subclass is allowed only with every touched file at 100 / 100 / 100 (spec).
  Review Focus 5: run the round-trip unit test for catalogue-made pieces and the recorder keys. Update the REFACTOR rows.

### Task 5: Home furniture family, stage 1

**Files:** `sh3djs/src/core/model/HomePieceOfFurniture.ts`, `HomeDoorOrWindow.ts`, `HomeLight.ts`, `HomeShelfUnit.ts`,
`HomeFurnitureGroup.ts`, their tests.

- [ ] **Cover all five files:**
  - Review Focus 2: copies from the catalogue and clones, per class.
  - Review Focus 3: group operations, with values printed by OpenJDK 21.
  - Review Focus 5: the round trip and recorder keys per class.
- [ ] **Defects found, each numbered with its test:**
  - Item 36: `HomePieceOfFurniture`'s margin square in floats, as defect 97.
  - Item 37: `isAtLevel` / `isTopAtLevel` under PR-5; search for a witness, as defects 91, 99 and 104 were found.
  - Every "Findings left unfixed" item of these files.
  - PR-7 where these classes read point rows.
- [ ] Run the gates, and commit the tests and the fixes as separate commits.

### Task 6: Home furniture family, stage 2

- [ ] **No leftovers, 100 / 100 / 100 in all five files.** Every stage-1 test is unchanged.
  - `HomePieceOfFurniture`'s 2 inline toRadians/toDegrees arrows move to the bridge (item 6's part).
  - The clone sites are rewritten on P4-D.
  - Callers are renamed in the same commit.
  - Update the REFACTOR rows.

### Task 7: Home furniture family, stage 3

- [ ] Rewrite the five files strict, add them to the strict list and lower the ratchet. Every Review Focus 2 and 3 test still passes. Update the REFACTOR
  rows.

### Task 8: `Home`

**Files:** `sh3djs/src/core/model/Home.ts`, `tests/unit/core/model/Home.test.mjs`; callers for renames only.

**Interfaces:** consumes the comparator `Collections.binarySearch` (Task 1).

- [ ] **Stage 1:**
  - Review Focus 4: events in order, selection, level deletion.
  - Review Focus 5: the recorder keys of a `Home`.
  - Item 8, the two `setFurnitureAdditionalProperties` mismatches, as defects.
  - Item 19, `Home.ts:2017`'s null key.
  - Item 14: the comparator helper `Home.ts:850` moves to the bridge.
- [ ] **Stage 2:** no leftovers, 100 / 100 / 100, stage-1 tests unchanged.
- [ ] **Stage 3:** strict, on the strict list, ratchet lowered. `npm run refactor:status`: 62 of 62 at stage 3.

### Task 9: Close the plan and Step 1d

- [ ] `npm run refactor:status`: every model file reads 3.
- [ ] `docs/REFACTOR.md`:
  - the final numbers;
  - "Rulings of plan 4" (P4-A to P4-F and every ruling made while executing, each with its cost);
  - each batch-4 item marked closed where it was closed;
  - the open ones rewritten as "Next wave (io, then viewcontroller): carried from Step 1d", by file.
- [ ] `docs/FORK.md` index of defects 105 onward. `docs/TYPING.md` numbers. The `CLAUDE.md` status line: Step 1d done.
- [ ] Run all gates on a clean tree. Commit `docs: step 1d done (plan 4)`.
