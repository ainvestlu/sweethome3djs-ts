# The viewcontroller wave, plan 3: the furniture controllers, the home controllers, and the model floats they reach

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Take four more of the 45 files of `sh3djs/src/core/viewcontroller/` through cover, then remove leftovers, then rewrite:
`HomeController3D`, `FurnitureController`, `HomeFurnitureController` and `HomeController`. These are the files the user's
direction gives plan 3; `PlanController` alone is plan 4. Close the carried items that belong to them:
- item 6's three arrows of these files;
- items 7, 8, 9 and 30;
- item 38 for `HomeFurnitureController`;
- item 41's checker, together with the two nested namespaces of `HomeController3D`;
- item 42's plan-3 classes, with items 31 and 37's `LightSource` and `BoxBounds`;
- item 46's `HomeFurnitureController` line, and its bridge;
- item 20's `*Property` half;
- the merge of the float-array copies (V2-F), the unboxing helper (item 54) and the scenario printers (item 58);
- the test debts plan 2 left on its own files (items 50, 51, 55 and 56).

**Architecture:** The same process as plans 1 and 2. Each class goes through its three stages in separate commits, and every
commit passes every gate. The core stays an ES5 global script built by `bin/build`. Behaviour changes only through numbered
defects that make the TypeScript do what the Java at bb90e71 does. The tooling (item 41's checker and item 20's audit rule) and
the shared bridges come first. Then the model classes these controllers reach are rounded, so that the controllers' tests see
Java's floats from the start. The controllers go last, smallest first.

**Tech Stack:** Node 24, node:test, c8 12.0.0, typescript 5.9.3, esbuild 0.25.12, Playwright 1.63.0, and OpenJDK 21 (local,
used only for expected values).

**Spec:** `docs/superpowers/specs/2026-11-23-model-refactor-design.md`. It is binding for the process: "The rule, changed",
"Design", "Order" and "Gates".

What plan 2 carried is in `docs/REFACTOR.md`: "Next plan (viewcontroller plan 3): carried from plan 2", and "Rulings of
viewcontroller plan 2" (V2-A to V2-F, every V2-T* and V2-CTRL ruling). The conventions those rulings set hold here, above all:
- T6-4 and V1-T7-1: a Java `float` parameter takes `Math.fround` at entry. A float array keeps the caller's reference when every
  element is a float, and otherwise becomes a rounded copy.
- A Java `Float` setter takes `Math.fround`, then compares with `Object.is` (defects 304, 311, 316, 381).
- Where Java compares Floats with `Float.equals`, the core does not use `===` (defect 382).
- V1-T6-R1: `add/removePropertyChangeListener(Property, ...)` given a null property throws Java's `NullPointerException` message.
- A Java `List` or array property that is compared before firing uses defect 296's `Arrays.equals` check.
- **Fresh boxes (defects 380, 384).** A Java setter compares boxes with `!=`, which compares references. When the controller's own
  code passes a freshly computed box (a `(float)` cast, a sum, `Float.valueOf` of a computation) to another of its setters, Java
  runs that setter's body even for an equal value. The core gives that setter a private `fresh` parameter and tests
  `(fresh && value != null) || !Object.is(old, value)`. A setter called by an external JS caller compares by value (V1-T6-1,
  V2-T4-1, V2-T5-1, V2-T6-2). Every task lists each setter-to-setter call of its files with a verdict.
- **Scenario fixtures (V2-T6-3, V2-T7-1).** A scenario file is played by two interpreters: a Java program in the fixture's `#`
  lines, calling bb90e71 by reflection under OpenJDK 21, and a JS interpreter on the core. The two are compared line by line. A
  task may reuse `tests/unit/support/wall-scenarios.mjs` / `room-scenarios.mjs`, or generalise them into one interpreter.
- V1-FR-3: `npm run e2e` runs on every commit that changes `sh3djs/dist` or page code.

Background: `docs/TESTING.md`, `docs/AUDIT.md`, `docs/TYPING.md`, `docs/FORK.md` and `CLAUDE.md`. For tests of the same shape,
see plan 2's tests (`tests/unit/core/WallController.test.mjs`, `RoomController.test.mjs`, the fixtures under
`tests/unit/fixtures/wall-controller/` and `room-controller/`) and the helpers in `tests/unit/support/`.

## Global Constraints

- **Repo and commits.**
  - The repo is `<repo>`, branch `main`. There is no remote: never push.
  - Commit with `git -c user.name="AInvest" -c user.email="197125361+ainvestlu@users.noreply.github.com" commit`, and end each message with
    `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Never amend.
  - Write each count in a commit message (an `--allow-drop` reason, a breakdown of lines and branches) from measured numbers,
    after the run. Plans 1 and 2 left wrong counts in commit messages that could not be corrected.
- **Gates before every commit:**
  - `npm test`, `bin/build` (commit `sh3djs/dist/` with the sources) and `bin/check-build`.
  - `npm run e2e` on every commit that changes `sh3djs/dist` or page code (V1-FR-3), and once at the end of each task.
  - Never run `npx playwright install`. No Docker. Never deploy `dev/`. npm versions stay exact, and no dependency is added.
- **Expected values.**
  - They come from the Java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/...`), from upstream's JUnit, or from
    output printed by OpenJDK 21 under `TZ=UTC`, with the program in the fixture's `#` lines.
  - Never commit a `.java` file outside `upstream-junit`.
  - Each value is cited as file:line. Never take one from what the TypeScript returns today.
- **Claims.** Before a ruling, a FORK section, a test title or a comment states what Java or another class does or has, check it
  against bb90e71 and against the core or page code, and cite file:line. Plan 2's Tasks 6 and 7 each lost a fix round to a false
  claim.
- **Records.**
  - A core edit regenerates the inventory (`npm run audit:signatures`) and the coverage record (`npm run coverage:record`) in the
    same commit.
  - The typing ratchet (`sh3djs/typing-debt.json`) stays exact, and each commit lowers it by what it removes.
  - A coverage drop needs `--allow-drop`, with its reason (lines and branches) in the commit message.
- **Forbidden:** `@ts-ignore`, `@ts-nocheck` and `@ts-expect-error`, and any `any` in a stage-3 file.
- **Stage rule per file** (spec):
  - Stage 1: lines and functions at 100 %, and branches covered + set aside + emitted = total.
  - Stage 2: 100 / 100 / 100 apart from emitted, nothing set aside, no leftovers, and every stage-1 test unchanged.
  - Stage 3: stage 2, plus no `any`, no strict error, and the file in `sh3djs/strict-files.json` (sorted).
  - U-1 applies: dead JSweet idioms are rewritten to what the Java does.
  - `docs/TESTING.md:224-230` lets a file go from stage 0 straight to stage 2 when its only uncovered code is a dead JSweet idiom.
- **Behaviour unchanged except for the defects fixed.**
  - Every kept Java call shape stays callable.
  - A collapsed overload renames its callers in the same commit, with no alias left. Callers live in `viewcontroller/`, `model/`,
    `io/` and the hand-written JS (`sh3djs/src/*.js`, `JSViewFactory` and the page views included).
  - `@Replace` methods are tested as written, citing the adapter.
  - The golden round trip stays byte-identical.
- **Defects.**
  - Each defect gets a failing test citing the Java, then a minimal fix, then a section and an index row in `docs/FORK.md` (rows in
    numeric order). The row's `git log --grep "(V3-Tn, defect N)"` command must find exactly that defect's commits.
  - Numbering starts at **397** (plan 2 ended at 396), one per mismatch and class, with no cap. One Java idiom spread over one
    class's methods shares a number.
  - A mismatch found in `PlanController` or in page code goes to the carry list, unfixed. A mismatch in a model file is fixed when
    Task 3 or item 42's rule reaches it, and carried otherwise.
- **Rulings.** Rulings made while executing are named `V3-T<task>-<n>` (and `V3-T<task>-N` for "no other mismatch"), each with its
  cost if wrong.
- **Conventions.** The conventions of plans 1-4, the io wave and viewcontroller plans 1 and 2 hold.
  - Reuse the `core.js` bridges and never duplicate one: `Math.toRadians` / `Math.toDegrees`, `Math.roundToInt`, `Arrays.equals` /
    `deepEquals`, `Float.toString` / `parseFloat`, `Path2DFloat`, the exception bridges, and Task 2's new ones.
- **Licence headers.** Keep every licence header and `@author` line.

## Rulings made writing this plan (each can be undone)

- **V3-A, the file set is the user's plan 3.** The four files, smallest first:
  - `HomeController3D` (1819 lines, 74 `any`);
  - `FurnitureController` (2469, 168);
  - `HomeFurnitureController` (2802, 74);
  - `HomeController` (2821, 158).

  `HomeController` comes last because it builds the other controllers. Cost if wrong: the task boundaries move, nothing else.
- **V3-B, tooling first (items 41 and 20).**
  - Item 41's checker (`bin/lib/set-aside.mjs`) learns the `X || (X = {})` of a namespace nested in a namespace, with a test,
    before `HomeController3D`'s stage 1.
  - Item 20's `*Property` half (`bin/lib/java-signatures.mjs`) settles how a `*Property` twin shares an overload signature, before
    `FurnitureController`'s form-2 families. Its ruling is recorded in `docs/AUDIT.md`.

  Cost: none for the files already at stage 3. `refactor:status` is re-run over them.
- **V3-C, one bridge per helper (V2-F, item 46).** Task 2 merges the private copies into bridges in `core.js`.
  - Float arrays: `Room.floatPoints`, `Polyline`'s `floatPoints` and `floatArray`, `PolylineController.floatArray`, and
    `ModelMaterialsController` and `ImportedFurnitureWizardController`'s `floatRotation` become `Float.toFloatArray(values)` and
    `Float.toFloatArray2D(values)`, with V1-T7-1's semantics: the caller's array when every element is already a float, otherwise a
    rounded copy. A caller whose Java copies keeps its own copy step. If a copy's semantics differ, Task 2 says so and keeps that
    copy.
  - Trim: `LabelController.javaTrim` and `Home.ts:1848`'s copy of the `[\x00-\x20]` expression become `JavaString.trim(value)`.
  - Unboxing: `LabelController.unboxed` and `DimensionLineController.unboxed` (with the inline unboxing NPE messages the plan-2
    final review listed, M11) become one bridge that throws Java's unboxing `NullPointerException`.
  - The test side: the printers shared by `wall-scenarios.mjs` and `room-scenarios.mjs` move into one support module, which the
    plan-3 interpreters reuse.
  - Plan 2's final review recommended doing all of these before the four controllers copy them again (its carry items from 50
    name them: 46, 54 and 58).

  Behaviour is unchanged, and each touched file keeps its stage. Cost: one commit across stage-3 files.
- **V3-D, the model floats these controllers reach come second (item 42's rule; items 31, 37, 47).** Task 3 rounds, one defect per
  class:
  - `Transformation`, `HomeShelfUnit.setShelfElevations`, `HomePieceOfFurniture.setModelRotation`, `HomeTexture`,
    `HomeMaterial`, `HomePrint`, `BackgroundImage`, `LightSource` and `BoxBounds`;
  - `Home(float wallHeight)` (item 47; `HomeController.java:2002` builds it);
  - `CatalogTexture`, if one of the four controllers reaches it;
  - any other class these four controllers reach whose float parameters still store doubles.

  `AspectRatio` (item 28) stays with the photo controllers' uses, and `Home.addLevel`'s int wrap (item 44) stays carried unless
  `HomeController` reaches it. Cost: a class rounded a plan early or late.
- **V3-E, item 30 drops the cleared-reference arm (PR-4, V1-T6-2).** In `HomeController` (`HomeController.java:519`, `:543`,
  `:567`, `:610`) and `HomeController3D` (`:1365`), the listener's `WeakReference` is a plain field. Its "referent cleared" branch
  is dead in the JS edition, so it goes at stage 2 as a dead idiom, as `FurnitureCatalogController` did. The photo family keeps
  its arm and its hand-cleared tests: it is listed under "Kept by a ruling". Cost: two styles in the core, and a listener that
  never removes itself (the JS edition has no garbage-collected referent to clear).
- **V3-F, item 6 per file at stage 2 (V2-D).** The arrows are `HomeController3D` 1 and `HomeFurnitureController` 2. Each gets a
  defect number only with an OpenJDK witness. Otherwise the arrows move to the bridge at stage 2 as dead idioms (V2-T3-1,
  V2-T6-1), with the witness search recorded.

## Review Focus

1. **Undo and redo restore the model exactly.**
   - Each furniture edit — modify (sizes, elevation, angle, colour and texture, materials, model mirrored, visible, light power,
     doors and windows), add, delete, cut, paste, duplicate, group, ungroup, align, distribute, move to level, reset elevation —
     undone then redone, leaves every touched property equal to Java's, floats included.
   - It fires the same property changes in Java's order, the model's own events included (the `M` lines of plan 2's
     scenario fixtures, which plan 2's environment and level fixtures lacked).
   - Pinned in Tasks 5-7, one undo/redo scenario per edit class.
2. **A selection of pieces with different values.**
   - `HomeFurnitureController` opened on pieces whose values differ (doors and windows mixed with lights, groups, a piece that is
     not resizable or not texturable) shows null or the disabled state Java shows.
   - Applying it without touching a field leaves each piece's own value; a field set applies to all, groups' children included.
   - Pinned in Task 6 against the Java's `update*` methods.
3. **Values typed in the user's unit.**
   - Width, depth, height and elevation set under centimetre, inch and millimetre reach the pieces as Java's floats.
   - Proportional resizing keeps Java's float ratio.
   - Pinned in Task 6 with one inch case per length.
4. **Angles in degrees.** A piece's angle, roll and pitch set in degrees, and the 3D view's camera yaw and pitch, hold Java's
   radians to the ulp. Pinned in Tasks 4 and 6, with V3-F's witness search.
5. **Listeners live as long as Java's.**
   - A home closed or a controller replaced stops receiving events where Java's listener is removed (item 8's texture listener,
     item 30's weak listeners).
   - A camera stored, recalled and deleted fires Java's events.
   - Pinned in Tasks 4 and 7.

---

### Task 1: The tooling (V3-B; items 41 and 20)

**Files:** `bin/lib/set-aside.mjs` and its test; `bin/lib/java-signatures.mjs` and its test; `docs/AUDIT.md`; `docs/TESTING.md`;
`docs/REFACTOR.md` items 20 and 41.

- [ ] Item 41:
  - A failing test: a namespace nested in a namespace whose `X || (X = {})` branch must be classed `emitted`.
  - Teach the checker that branch's position: it sits after the nested namespace's name, not at the closing brace.
  - `npm run refactor:status --file HomeController3D.ts` no longer lists `1522:35` and `1732:40` as real branches.
  - Re-run `refactor:status` over every file. Each file at stage 3 stays at stage 3, and the coverage record's `emitted` counts
    change only where a nested namespace exists.
- [ ] Item 20's `*Property` half:
  - Settle in `docs/AUDIT.md` how a `*Property` twin (`FurnitureController`'s families) maps onto a form-2 overload signature,
    with a test of the audit on a fixture class.
  - The inventory of the files already at stage 3 is unchanged.
- [ ] Run the gates; commit.

### Task 2: The shared bridges (V3-C; part of item 46)

**Files:** `sh3djs/src/core.js` and its tests; the callers named in V3-C; `tests/unit/support/` (the shared scenario printer, a test
of `withUndoExceptions`); the plan-2 tests named by items 50, 55 and 56; `docs/FORK.md` (no defect unless a copy was wrong);
`docs/REFACTOR.md` items 46, 50, 51, 54, 55, 56 and 58.

- [ ] Tests of `Float.toFloatArray`, `Float.toFloatArray2D` and `JavaString.trim`:
  - the kept reference, the rounded copy, `NaN`, `-0` and `null`;
  - for trim: U+0000-U+0020 removed, U+00A0, U+2003 and U+FEFF kept, an all-space string, and the empty string.
- [ ] Replace each private copy with the bridge. Every caller's existing tests pass unchanged, and each file keeps its stage at
  100 / 100 / 100.
- [ ] The test debts. Each new test must go red when the line it pins is reverted; record that check in the report.
  - Item 50: pin `getVideoHeight`'s two inner `Math.fround` with an OpenJDK witness (width > 2^24, an odd ratio). The line is
    `HomeEnvironment.ts:463`.
  - Item 51: a test of its own for `withUndoExceptions`, its `lines[0]` included.
  - Item 55: one scenario per `fresh` flag of `WallController` and `DimensionLineController`, each red alone.
  - Item 56: two distinct but equal textures on two selected walls, so `patternEquals`'s `equals` branch is pinned.
  - Item 58: the shared printer of `wall-scenarios.mjs` and `room-scenarios.mjs`.
- [ ] Run the gates; commit.

### Task 3: The model floats the plan's controllers reach (V3-D; items 31, 37, 42, 47)

**Files:** the model classes of V3-D, their tests, `docs/FORK.md`, and `docs/REFACTOR.md` items 31, 37, 42 and 47.

- [ ] For each class, every Java `float` / `Float` / float-array parameter of a public constructor and mutator gets a double that
  is not a float (`0.3`, `94.4`, `1/3`, `1e-7`). The test asserts that the stored value is `Math.fround` of it, and that a setter
  given the stored float's double twin fires nothing.
- [ ] Arrays follow V1-T7-1 through Task 2's bridges. `Transformation` keeps the matrix it is given only when every element is a
  float.
- [ ] Apply `Math.fround` at entry, one defect per class, one commit per class. Each model file stays at stage 3 with
  100 / 100 / 100, and the golden round trip stays byte-identical.
- [ ] Mark items 31, 37 and 47 closed and narrow item 42.

### Task 4: `HomeController3D`, all three stages

**Files:** `HomeController3D`, its tests, `docs/FORK.md`.

- [ ] **Stage 1:**
  - The top camera and observer camera states: move, rotate (yaw and pitch), zoom, elevation, and the limits Java clamps to, in
    floats.
  - The aerial view centred on the selection, the stored cameras (store, go to, delete) and the view's refresh on home changes.
  - Review Focus 4 and 5.
  - Item 41's nested namespaces are classed `emitted` by Task 1's checker.
- [ ] **Defects:** item 6 (V3-F); every other mismatch; the setter-to-setter list.
- [ ] Item 30 (V3-E) at stage 2. **Stage 2, then stage 3.**

### Task 5: `FurnitureController`, all three stages (item 9; item 20's families)

**Files:** `FurnitureController`, its tests, `docs/FORK.md`.

- [ ] **Stage 1:**
  - Add, delete, select, sort (item 9: a null property name throws Java's `NullPointerException`), column visibility, group,
    ungroup, align, distribute, move to level, reset elevation, toggle visibility.
  - Review Focus 1 for each edit class, with the furniture's own events in Java's order.
- [ ] **Defects:** item 9; every other mismatch; the setter-to-setter list.
- [ ] **Stage 2, then stage 3:** the `*Property` families as form 2, per Task 1's rule.

### Task 6: `HomeFurnitureController`, all three stages (items 7, 38, 46)

**Files:** `HomeFurnitureController`, its tests, `docs/FORK.md`.

- [ ] **Stage 1:**
  - Review Focus 1, 2, 3 and 4.
  - Every property's setter and event against the Java: sizes with proportional resize, elevation, angle, roll and pitch, mirror,
    paint (colour, texture, materials, shininess), light power, doors and windows, the model transformations.
  - Item 38.
- [ ] **Defects:**
  - item 7: `ModifiedPieceOfFurniture` captures named fields, not a `{}` read with prototype lookup;
  - item 38;
  - item 46's `:783` through `JavaString.trim`;
  - item 42's `Transformation` built from `Float.parseFloat` (`HomeFurnitureController.ts:790`);
  - item 6 (V3-F);
  - every other mismatch;
  - the setter-to-setter list.
- [ ] **Stage 2, then stage 3.**

### Task 7: `HomeController`, all three stages (items 8, 30)

**Files:** `HomeController`, its tests, `docs/FORK.md`.

- [ ] **Stage 1:**
  - The actions Java's `HomeController` drives that the core keeps (the `@Replace` adapter methods tested as written, citing the
    adapter): undo and redo, cut, copy and paste, add from the catalogue, import, the page setup and print, the stored cameras,
    the levels' add and delete, the view's enabled actions after each selection and focus.
  - Review Focus 1 and 5.
- [ ] **Defects:**
  - item 8: the texture listener added at `:562` is removed at `:2489`, the same function given back;
  - item 42's `HomePrint` and `BackgroundImage` uses, as rounded by Task 3;
  - every other mismatch;
  - the setter-to-setter list.

  The photo and video stubs (item 15) stay page code.
- [ ] Item 30 (V3-E) at stage 2. **Stage 2, then stage 3.**

### Task 8: Close plan 3

- [ ] `npm run refactor:status` reads 3 for every model and io file, and for the 44 viewcontroller files of plans 1-3.
- [ ] `docs/REFACTOR.md`:
  - a section "The viewcontroller wave, plan 3", with each file's row (lines and `any` at the start and now, stage) and the final
    numbers;
  - "Rulings of viewcontroller plan 3": V3-A to V3-F and every ruling made while executing, each with its cost if wrong;
  - the items closed and narrowed;
  - the rest kept as "Next plan (viewcontroller plan 4): carried from plan 3", with anything new.
- [ ] `docs/FORK.md`: the index rows of plan 3, each `git log --grep` command checked. `docs/TYPING.md`: the numbers. `CLAUDE.md`
  Status: viewcontroller plan 3 done.
- [ ] Measure every number from the tree or git, not from a report.
- [ ] Run all gates on a clean tree, then commit `docs: viewcontroller plan 3 done`.
