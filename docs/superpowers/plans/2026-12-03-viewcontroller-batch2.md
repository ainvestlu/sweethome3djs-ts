# The viewcontroller wave, plan 2: the 3D attributes, level and preference controllers, the drawn-shape controllers, and the model floats they reach

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Take the next 10 of the 45 files of `sh3djs/src/core/viewcontroller/` through cover → remove leftovers → rewrite, as ruling
V1-B ordered: `CompassController`, `ObserverCameraController`, `Home3DAttributesController`, `LevelController`,
`UserPreferencesController`, `PolylineController`, `LabelController`, `DimensionLineController`, `WallController` and
`RoomController`. Close the carried items that belong to them (6 for these files, 14, 27, 38 for these files, and the part of
items 37 and 42 these controllers reach).

**Architecture:** The same process as plan 1 and the io wave. Each class goes through its three stages in separate commits, and
every commit passes every gate. The core stays an ES5 global script built by `bin/build`. Behaviour changes only through numbered
defects that make the TypeScript do what the Java at bb90e71 does. The model classes these controllers reach are rounded first
(Task 2), so the controllers' tests see Java's floats from the start.

**Tech Stack:** Node 24, node:test, c8 12.0.0, typescript 5.9.3, esbuild 0.25.12, Playwright 1.63.0, OpenJDK 21 (local, for
expected values only).

**Spec:** `docs/superpowers/specs/2026-11-23-model-refactor-design.md`. It is binding for the process: "The rule, changed",
"Design", "Order" and "Gates".

What plan 1 carried: `docs/REFACTOR.md`, "Next plan (viewcontroller plan 2): carried from plan 1", and "Rulings of viewcontroller
plan 1" (V1-A to V1-G, every V1-T* ruling, V1-FR-1 to V1-FR-3). The conventions they set hold here, above all:
- T6-4 and V1-T7-1: a Java `float` parameter takes `Math.fround` at entry; a float array keeps the caller's reference when every
  element is a float, else a rounded copy;
- a Java `Float` setter takes `Math.fround`, then compares with `Object.is` (defects 304, 311, 316);
- V1-T6-R1: `add/removePropertyChangeListener(Property, ...)` given a null property throws Java's `NullPointerException` message;
- a Java `List` or array property compared before firing uses defect 296's `Arrays.equals` check;
- V1-FR-3: `npm run e2e` runs on every commit that changes `sh3djs/dist` or page code.

Background: `docs/TESTING.md`, `docs/AUDIT.md`, `docs/TYPING.md`, `docs/FORK.md`, `CLAUDE.md`, and plan 1's tests of the same shape
(`tests/unit/core/BaseboardChoiceController.test.mjs`, `AbstractPhotoController.test.mjs`, the OpenJDK 21 fixtures under
`tests/unit/fixtures/`).

## Global Constraints

- **Repo and commits.** Repo `<repo>`, branch `main`. There is no remote: never push.
  Commit with `git -c user.name="AInvest" -c user.email="197125361+ainvestlu@users.noreply.github.com" commit`. End each message with
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Gates before every commit:** `npm test`, `bin/build` (commit `sh3djs/dist/` with the sources), `bin/check-build`; `npm run e2e`
  on every commit that changes `sh3djs/dist` or page code (V1-FR-3), and once at each task's end.
  - Never run `npx playwright install`. No Docker. Never deploy `dev/`.
  - npm versions stay exact, and no dependency is added.
- **Expected values.** They come from the Java at bb90e71
  (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/...`), from upstream's JUnit, or are printed by OpenJDK 21 (the
  program in the fixture's `#` lines; never commit a `.java` file outside `upstream-junit`). Each is cited as file:line. Never take
  them from what the TypeScript returns today.
- **Records.** A core edit regenerates the inventory (`npm run audit:signatures`) and the coverage record
  (`npm run coverage:record`) in the same commit.
  - The typing ratchet (`sh3djs/typing-debt.json`, its value at this plan's commit) stays exact, and each commit lowers it by what
    it removes.
  - A coverage drop needs `--allow-drop`, with its reason (lines and branches) in the commit.
- **Forbidden:** `@ts-ignore`, `@ts-nocheck`, `@ts-expect-error`; any `any` in a stage-3 file.
- **Stage rule per file** (spec):
  - stage 1: lines and functions at 100 %, and branches covered + set aside + emitted = total;
  - stage 2: 100 / 100 / 100 apart from emitted, nothing set aside, no leftovers, every stage-1 test unchanged;
  - stage 3: stage 2, plus no `any`, no strict error, and the file in `sh3djs/strict-files.json` (sorted).

  U-1 applies: dead JSweet idioms are rewritten to what the Java does.
- **Behaviour unchanged except for the defects fixed.**
  - Every kept Java call shape stays callable.
  - A collapsed overload renames its callers in the same commit, with no alias left. Callers live in `viewcontroller/`, `model/`,
    `io/` and the hand-written JS (`sh3djs/src/*.js`, `JSViewFactory` and the page views included).
  - The golden round trip stays byte-identical.
- **Defects.** Each gets a failing test citing the Java, a minimal fix, and a section plus an index row in `docs/FORK.md` whose
  `git log --grep` command finds exactly its commits.
  - They are numbered from **340**, one per mismatch and class, with no cap. One Java idiom spread over one class's methods
    shares a number, as defect 290 did.
  - A mismatch found in a `viewcontroller/` file of a later plan, or in page code other than item 14's, goes to the carry list,
    unfixed. A mismatch in a model file is fixed when Task 2 or item 42's rule reaches it, and carried otherwise.
- **Rulings.** Rulings made while executing are named `V2-T<task>-<n>`, each with its cost if wrong.
- **Conventions.** The conventions of plans 1-4, the io wave and viewcontroller plan 1 hold (listed above and in `docs/REFACTOR.md`).
  Reuse the `core.js` bridges and never duplicate one (`Math.toRadians` / `Math.toDegrees`, `Math.roundToInt`, `Arrays.equals`,
  `Float.toString`, `Path2DFloat`, the exception bridges).
- **Licence headers.** Keep every licence header and `@author` line.

## Rulings made writing this plan (each can be undone)

- **V2-A, the file set is V1-B's plan 2.** The ten controllers above, small families first: the 3D attributes controllers, then
  level and preferences, then the three shape controllers whose dialogs share a pattern, then `WallController` and
  `RoomController` alone. Cost if wrong: the task boundaries move, nothing else.
- **V2-B, the model floats these controllers reach come first (item 42's rule, V1-FR-1; items 27 and 37).** Task 2 rounds the
  classes item 42 gives plan 2: `Level`, `TextStyle`, `Baseboard` and `HomeEnvironment` (with item 27's saturation and null
  message), one defect per class, and any other class Task 2 finds that these ten controllers reach. Item 42's plan-3 classes
  (`Transformation`, `HomeShelfUnit`, `HomePieceOfFurniture.setModelRotation`, `HomeTexture`, `HomeMaterial`, `HomePrint`,
  `BackgroundImage`, `LightSource`, `BoxBounds`) and `AspectRatio` (item 28) stay carried. Cost if wrong: one class rounded a plan
  early or late.
- **V2-C, item 14 is fixed here though it is page code.** V1-B put it in this plan: `UserPreferencesController` drives those page
  setters (`UserPreferences.js:309`, `:1020`, `:1500`), and its tests need Java's behaviour from them. Each gets a defect number and a
  test in the page tests. Other page code stays carried. Cost: a page edit before Step 2, which Step 2 reviews anyway.
- **V2-D, item 6 to the bridge at each file's stage 2.** The JSweet arrows `x * Math.PI / 180` and `x * 180 / Math.PI` in
  `CompassController` (6) and `ObserverCameraController` (6) and `WallController` (4) become `Math.toRadians` / `Math.toDegrees`
  (defects 59 and 60's bridge), one defect per class, with a value where the arrow and Java differ by one ulp.
- **V2-E, item 38 per class.** Each of the ten controllers' `add/removePropertyChangeListener(Property, ...)` takes V1-T6-R1's null
  check, one defect per class, at the class's stage 1.
- **V2-F, the shared trace helper first.** The `trace` helper copied across the controller tests (plan 1's deferred minor) moves into
  `tests/unit/support/controller-doubles.mjs` (Task 1) before ten more test files would copy it. The checker of item 41 and the
  weak-reference ruling of item 30 belong to plan 3 (V1-FR, I3): none of this plan's files has a nested namespace or a
  `WeakReference` listener. The four private copies of the float-array rounding (`Room`, `Polyline`, `ModelMaterialsController`,
  `ImportedFurnitureWizardController`) stay until plan 3, whose `Transformation`, `HomeShelfUnit` and `setModelRotation` would add
  more: plan 3 merges them into one bridge. A copy this plan needs reuses `Polyline`'s shape. Cost: one more private copy at most.

## Review Focus

1. **Undo and redo restore the model exactly.** Each modify edit of the ten controllers (walls, rooms, polylines, labels,
   dimension lines, levels, compass, observer camera, 3D attributes), undone then redone, leaves every touched property equal to
   Java's, floats included, and fires the same property changes in Java's order. Pinned in Tasks 3-7: one undo/redo test per edit
   class, against OpenJDK 21 where the order or values are not plain from the source.
2. **A selection of items with different values.** A dialog opened on two walls (rooms, labels, ...) whose values differ shows null
   for that field; applying it without touching the field leaves each item's own value; a field set applies to all. Pinned per
   controller in Tasks 5-7, against the Java's `update*` methods.
3. **Values typed in the user's unit.** Lengths set through the controllers under centimetre, inch and millimetre preferences reach
   the model as Java's floats (`Math.fround` of the converted value where Java converts in floats). Pinned in Tasks 3-7 with one
   inch case per controller that takes lengths.
4. **Angles in degrees.** The compass's north direction, latitude and longitude, the observer camera's field of view and the wall
   arc extent, set in degrees, hold Java's radians to the ulp (item 6). Pinned in Tasks 3 and 6 with values where the JSweet arrow
   and `Math.toRadians` differ.
5. **Levels in order.** Adding, modifying and deleting levels (elevation, height, floor thickness, elevation index, viewable)
   keeps the home's levels in Java's order and the selected level where Java leaves it, with Java's events. Pinned in Task 4.

---

### Task 1: The shared trace helper (V2-F)

**Files:** `tests/unit/support/controller-doubles.mjs`; the plan-1 controller tests that copy `trace`; `docs/TESTING.md`.

- [ ] Move the copied `trace` helper into `controller-doubles.mjs` with its own test, and make plan 1's controller tests import it.
  No expectation changes. Run the gates; commit.

### Task 2: The model floats the plan's controllers reach (V2-B; items 27, 37, part of 42)

**Files:** `sh3djs/src/core/model/`: `Level`, `TextStyle`, `Baseboard`, `HomeEnvironment` (and any other model class these ten
controllers reach whose float parameters still store doubles); their tests; `docs/FORK.md`; `docs/REFACTOR.md` items 27, 37, 42.

- [ ] For each class, every Java `float` / `Float` / float-array parameter of a public constructor and mutator (including
  `TextStyle.deriveStyle(float)` and the like) gets a double that is not a float (`0.3`, `94.4`, `1/3`, `1e-7`), and the test
  asserts the stored value is `Math.fround` of it and that a setter given the stored float's double twin fires nothing. Moves and
  sums use a double-rounding witness (`x = 1 + 2**-23`, `d = 2**-24 - 2**-50`), as plan 1's Task 7 did, so a removed rounding
  turns the test red.
- [ ] `HomeEnvironment` (item 27): `getVideoHeight` saturates through `Math.roundToInt`, `setVideoSpeed` and the other float
  setters round, `setVideoAspectRatio(null)` throws OpenJDK 21's message.
- [ ] `Math.fround` at entry, one defect per class, one commit per class; each model file stays at stage 3 with 100 / 100 / 100;
  the golden round trip stays byte-identical. Mark item 27 closed, and narrow items 37 (`Baseboard` done) and 42 in
  `docs/REFACTOR.md`.

### Task 3: `CompassController`, `ObserverCameraController` and `Home3DAttributesController`, all three stages

**Files:** the three controllers, their tests, `docs/FORK.md`.

- [ ] **Stage 1, each file:** every property's setter and event against the Java, the modify edit with Review Focus 1, Review
  Focus 4 (degrees), item 38's null property (V2-E), and the dialog values given as doubles reaching the model as floats.
- [ ] **Defects:** item 6 (V2-D) for `CompassController` and `ObserverCameraController`; item 38 per class; every other mismatch.
- [ ] **Stage 2, then stage 3, file by file,** each with its own commits; lower the ratchet.

### Task 4: `LevelController` and `UserPreferencesController`, all three stages (item 14)

**Files:** the two controllers, their tests, `sh3djs/src/UserPreferences.js` for item 14 only, its page test, `docs/FORK.md`.

- [ ] **Stage 1:** Review Focus 5 for `LevelController` (add, modify, delete, elevation index, viewable; undo and redo); every
  preference `UserPreferencesController` sets, under each unit, and `modifyUserPreferences` writing them back in Java's order.
- [ ] **Item 14 (V2-C):** `setSupportedLanguages` fires `LANGUAGE` with the language Java fires; `setAutoCompletionStrings` compares
  the lists as Java does (`Arrays.equals` semantics, defect 296); `RecordedUserPreferences` takes the `rulersVisible` default Java
  takes. One defect each, tests citing `UserPreferences.java`.
- [ ] **Defects:** item 38 per class; every other mismatch. **Stage 2, then stage 3, file by file.**

### Task 5: `PolylineController`, `LabelController` and `DimensionLineController`, all three stages

**Files:** the three controllers (with their inner edit classes), their tests, `docs/FORK.md`.

- [ ] **Stage 1, each file:** Review Focus 1, 2 and 3; the text style and colour fields; item 38.
- [ ] **Defects:** item 38 per class; every other mismatch. **Stage 2, then stage 3, file by file.**

### Task 6: `WallController`, all three stages

**Files:** `WallController`, its tests, `docs/FORK.md`.

- [ ] **Stage 1:** Review Focus 1, 2, 3 and 4 (arc extent in degrees); the left and right side paint (colour, texture, matt or
  shiny, baseboards through `BaseboardChoiceController`); the wall shape (rectangular, sloping) and height at end; item 38.
- [ ] **Defects:** item 6 (V2-D); item 38; every other mismatch. **Stage 2, then stage 3.**

### Task 7: `RoomController`, all three stages

**Files:** `RoomController`, its tests, `docs/FORK.md`.

- [ ] **Stage 1:** Review Focus 1, 2 and 3; floor and ceiling paint and visibility, the split surrounding walls' sides and their
  baseboards, area visibility; item 38.
- [ ] **Defects:** item 38; every other mismatch. **Stage 2, then stage 3.**

### Task 8: Close plan 2

- [ ] `npm run refactor:status` reads 3 for every model and io file and for the 40 viewcontroller files of plans 1 and 2.
- [ ] `docs/REFACTOR.md`: a section "The viewcontroller wave, plan 2", with each file's row (lines and `any` at the start and now,
  stage), the final numbers, and "Rulings of viewcontroller plan 2": V2-A to V2-F and every ruling made while executing, each with
  its cost if wrong; items 6 (these files), 14, 27 and 38 (these files) marked closed, 37 and 42 narrowed; the rest kept as "Next plan
  (viewcontroller plan 3): carried from plan 2", with anything new.
- [ ] `docs/FORK.md`: the index rows from 340, each `git log --grep` command checked. `docs/TYPING.md`: the numbers. `CLAUDE.md`
  Status: viewcontroller plan 2 done.
- [ ] Run all gates on a clean tree, then commit `docs: viewcontroller plan 2 done`.
