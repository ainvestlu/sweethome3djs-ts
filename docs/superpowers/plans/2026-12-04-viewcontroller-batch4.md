# The viewcontroller wave, plan 4: PlanController

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Take the last of the 45 files of `sh3djs/src/core/viewcontroller/`, `PlanController` (19 140 lines, the core's 727
remaining `any`), through cover, then remove leftovers, then rewrite, and close the carried items that belong to it:
- item 6's 22 arrows;
- items 10, 11, 24, 48, 59, 62 and 64 (its own doubles, its hit-test calls, its levels);
- item 38 for `PlanController`;
- the 12 `PlanController.Mode.*_$LI$()` calls of `HomeController.ts` (carried by plan 3's final review), renamed with `Mode`;
- item 49's verdict (V4-E).

With it the viewcontroller wave ends: every model, io and viewcontroller file at stage 3.

**Architecture:** The same process as plans 1-3. A file this size cannot take a stage in one task, so the stages are split by
region of the Java file (V4-B): six cover tasks, each taking one region of `PlanController.java` to 100 % of its lines and
functions with its defects fixed, then the stage-2 task and the stage-3 task over the whole file. Every commit passes every gate.
The core stays an ES5 global script built by `bin/build`. Behaviour changes only through numbered defects that make the
TypeScript do what the Java at bb90e71 does. The first task builds the scenario harness every later task plays its gestures on.

**Tech Stack:** Node 24, node:test, c8 12.0.0, typescript 5.9.3, esbuild 0.25.12, Playwright 1.63.0, and OpenJDK 21 (local,
used only for expected values).

**Spec:** `docs/superpowers/specs/2026-11-23-model-refactor-design.md`. It is binding for the process: "The rule, changed",
"Design", "Order" and "Gates".

What plan 3 carried is in `docs/REFACTOR.md`: "Next plan (viewcontroller plan 4): carried from plan 3", and "Rulings of
viewcontroller plan 3" (V3-A to V3-F, V3-E', every V3-T* and V3-FR ruling). The conventions those rulings set hold here, above
all:
- T6-4 and V1-T7-1: a Java `float` parameter takes `Math.fround` at entry. A float array keeps the caller's reference when every
  element is a float, and otherwise becomes a rounded copy (`Float.toFloatArray`, `Float.toFloatArray2D`).
- A Java `Float` setter takes `Math.fround`, then compares with `Object.is`. Where Java compares Floats with `Float.equals`, the
  core does not use `===`.
- Fresh boxes (defects 380, 384): a setter called by the controller's own code with a freshly computed box gets a private `fresh`
  parameter. Every task lists each setter-to-setter call of its region with a verdict.
- V1-T6-R1 / item 38: `add/removePropertyChangeListener(Property, ...)` given a null property throws Java's
  `NullPointerException` message.
- Scenario fixtures (V2-T6-3, V2-T7-1): a scenario file is played by a Java program in the fixture's `#` lines, calling bb90e71 by
  reflection under OpenJDK 21, and by a JS interpreter on the core; the two are compared line by line, the model's own events
  (`M` lines) included. Common code is in `tests/unit/support/scenario-common.mjs`.
- One bridge per helper (V3-C, V3-FR): `Float.unbox`, `Integer.unbox`, `Boolean.unbox`, `Double.compare`, `JavaString.trim`,
  `JavaHashMapKeys`, `JavaKeySet`, `Currency`, the interface-listing type guard, the exception bridges (Errors with `__classes`).
- V1-FR-3: `npm run e2e` runs on every commit that changes `sh3djs/dist` or page code.

Background: `docs/TESTING.md`, `docs/AUDIT.md`, `docs/TYPING.md`, `docs/FORK.md` and `CLAUDE.md`. For tests of the same shape, see
plan 3's tests (`tests/unit/core/viewcontroller/HomeController*.test.mjs`, `HomeFurnitureController*.test.mjs`, the fixtures under
`tests/unit/fixtures/home-controller/` and `home-furniture-controller/`) and the helpers in `tests/unit/support/`.

## Global Constraints

- **Repo and commits.**
  - The repo is `<repo>`, branch `main`. There is no remote: never push.
  - Commit with `git -c user.name="AInvest" -c user.email="197125361+ainvestlu@users.noreply.github.com" commit`, and end each message with exactly
    `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`, whatever the worker's own session attribution says (plan 3 left 18
    commits with another trailer).
  - Never amend.
  - Write each count in a commit message from measured numbers, after the run. Plan 3 left a dozen wrong counts in messages.
- **Gates before every commit:**
  - `npm test`, `bin/build` (commit `sh3djs/dist/` with the sources) and `bin/check-build`. Never commit on a failing gate.
  - `npm run e2e` on every commit that changes `sh3djs/dist` or page code (V1-FR-3), and once at the end of each task.
  - Never run `npx playwright install`. No Docker. Never deploy `dev/`. npm versions stay exact, and no dependency is added.
- **Expected values.**
  - They come from the Java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/...`), from upstream's JUnit, or from
    output printed by OpenJDK 21 under `TZ=UTC`, with the program in the fixture's `#` lines — never kept only in scratch.
  - Never commit a `.java` file outside `upstream-junit`.
  - Each value is cited as file:line. Never take one from what the TypeScript returns today, and never compute one with the code
    under test.
- **Claims.** Before a ruling, a FORK section, a test title or a comment states what Java does, on an edge or not ("no witness",
  "Java throws", "unreachable"), run it on OpenJDK 21 near the edge values and keep the program in a fixture. Plan 3 lost five fix
  rounds to claims made without a run.
- **Records.**
  - A core edit regenerates the inventory (`npm run audit:signatures`) and the coverage record (`npm run coverage:record`) in the
    same commit.
  - The typing ratchet (`sh3djs/typing-debt.json`) stays exact, and each commit lowers it by what it removes.
  - A coverage drop needs `--allow-drop`, with its measured reason in the commit message.
- **Forbidden:** `@ts-ignore`, `@ts-nocheck` and `@ts-expect-error`; any `any` or JSweet idiom in a strict-listed file (the
  strict-check gate refuses both); a cast on a reachable null path at stage 3 (`docs/TESTING.md:160-162`: an explicit throw with
  OpenJDK's exact message, the scenario on the `exactMessages` allow-list); a dead fallback no reader produces.
- **Stage rule per file** (spec), applied to the whole of `PlanController.ts` (V4-B):
  - Stage 1: lines and functions at 100 %, and branches covered + set aside + emitted = total.
  - Stage 2: 100 / 100 / 100 apart from emitted, nothing set aside, no leftovers, and every stage-1 test unchanged.
  - Stage 3: stage 2, plus no `any`, no strict error, and the file in `sh3djs/strict-files.json` (sorted).
  - U-1 applies: dead JSweet idioms are rewritten to what the Java does.
- **Behaviour unchanged except for the defects fixed.**
  - Every kept Java call shape stays callable.
  - A collapsed overload or a renamed member renames its callers in the same commit, with no alias left. Callers live in
    `viewcontroller/`, `model/`, `io/` and the hand-written JS (`sh3djs/src/*.js`, `PlanComponent.js`, `JSViewFactory` and the
    page views included): grep them.
  - `@Replace` methods are tested as written, citing the adapter.
  - The golden round trip stays byte-identical.
- **Defects.**
  - Each defect gets a failing test citing the Java, then a minimal fix, then a section and an index row in `docs/FORK.md` (rows in
    numeric order). The row's `git log --grep "(V4-Tn, defect N)"` command must find exactly that defect's commits.
  - Numbering starts at **450** (plan 3 ended at 449), one per mismatch and class, with no cap. One Java idiom spread over one
    class's methods shares a number.
  - Every reachable mismatch is fixed (V4-D): in `PlanController` and in any model file its paths reach. Only page code and vendored
    code are carried, as a numbered item in `docs/REFACTOR.md` with the divergence asserted by a test.
- **Rulings.** Rulings made while executing are named `V4-T<task>-<n>` (and `V4-T<task>-N` for "no other mismatch"), fix-round ones
  `V4-T<task>-F<n>`, each with its cost if wrong. The user's standing preference for every ruling: the cleanest code — one style
  across the core, dead JSweet arms removed, no duplicated bridge.
- **Workers.** No subagents. Scratch outside the repo. No poll loop whose `pgrep -f` pattern is in its own command line. A commit
  or a test run at least every 20 minutes.
- **Licence headers.** Keep every licence header and `@author` line.

## Rulings made writing this plan (each can be undone)

- **V4-A, the file set is `PlanController` alone,** as the user's direction gives plan 4 (plan 3's V3-A). Cost if wrong: none.
- **V4-B, the stages split by region of the Java file.** `PlanController.java` is 15 907 lines: about 70 public and package
  methods with their 50 undoable edits (`:1-8641`), the magnetism helpers (`:8642-9246`) and 50 controller states
  (`:9247-15907`). One task per stage would hand a reviewer a diff no one can read. Tasks 2-7 each cover one region (its Java
  lines, the matching TypeScript, its nested classes) to 100 % of lines and functions, with its defects; the coverage record
  rises exactly with each commit. The file reaches stage 1 at the end of Task 7, which checks it. Tasks 8 and 9 then take the whole
  file through stages 2 and 3, in commits by region, each keeping 100 / 100 / 100. Cost: a stage-1 test written early may need its
  title adjusted when a later region's defect changes what it prints; the rule "every stage-1 test unchanged" applies from the end
  of Task 7.
- **V4-C, one gesture harness (Task 1).** `PlanController` is driven by `pressMouse`, `moveMouse`, `releaseMouse`, `escape`,
  `toggleMagnetism`, `setAlignmentActivated`, `setDuplicationActivated`, `setEditionActivated`, `zoom`, `setMode` and the typed
  lengths of the edition states. Both interpreters drive it through those calls only, with the same `PlanView` answers on both
  sides: in Java a `java.lang.reflect.Proxy` of `PlanView` (and of the other views the controller asks its `ViewFactory` for), in
  JS a stub with the same answers (pixel length, text bounds, the indicator and alignment calls recorded as `V` lines). A scenario
  prints the model's events (`M`), the controller's (`C`), the view calls (`V`), the undo and redo presentation names and the
  final state of every touched item. Cost: one harness to build before any region; the stub view's answers are fixed, so a
  divergence that depends on a real font's bounds is out of reach (page code).
- **V4-D, every reachable mismatch is fixed** (plan 3's V3-T6-F1 as this plan's rule): in `PlanController` and in each model file
  its paths reach (items 24 and 64: the furniture hit-test queries and the model arithmetic `PlanController` drives). Page code and
  vendored code are carried. Cost: model edits in a controller plan, each its own defect.
- **V4-E, item 49 (V8 against Java's `Math.cos` / `Math.sin`).** Java's `Math.sin` and `Math.cos` are allowed one ulp of error and
  are platform intrinsics; `StrictMath` is fdlibm. Task 1 measures whether V8's `Math.sin`, `cos`, `tan`, `atan2`, `sqrt`, `hypot`
  and `pow` equal OpenJDK 21's `StrictMath` and `Math` on this machine over a sweep (angles near multiples of pi/2, the plan's
  typical magnitudes). If V8 equals `StrictMath` and `Math` differs from it only where the platform intrinsic does, item 49 closes
  as "not reproducible by a JS edition, Java's own result is platform-dependent", recorded with the sweep. If V8 differs from both,
  a strict bridge is a defect of its own in Task 1. Cost: the sweep.
- **V4-F, item 6's 22 arrows at stage 2 (V2-D, V3-F).** Each gets a defect number only with an OpenJDK witness found by a sweep kept
  in a fixture; otherwise the arrows move to the `Math.toRadians` / `Math.toDegrees` bridge as dead idioms, the sweep recorded.
- **V4-G, the `Mode` statics (item: the 12 `_$LI$()` calls).** The lazy-static leftovers of `PlanController.Mode` (7 lazy statics)
  go at stage 2 with every caller renamed in the same commit: `HomeController.ts` (12 calls), `PlanComponent.js` and the other page
  code (grep). Cost: one commit across files.

## Review Focus

1. **Drawing with the mouse and with typed lengths.** Walls, rooms, polylines and dimension lines drawn by clicks, by double click,
   and by typed length and angle in the edition states, with magnetism on, off and toggled by the modifier, end at Java's floats;
   a wall drawn from the end of another joins it as Java's does. Pinned in Tasks 6 and 7.
2. **Moving, rotating and resizing a selection.** Moved by the mouse and by the arrow keys (`moveSelection`), duplicated with the
   modifier, rotated, elevated, resized by its indicators, with magnetism and alignment: every touched item equals Java's, floats
   included, and undo then redo restores it with the same events in Java's order. Pinned in Tasks 4, 5 and 6.
3. **Escape in the middle of a gesture** restores the home exactly (items, selection, levels), and leaves no undoable edit. Pinned in
   every state task (5-7), one scenario per state that changes the home.
4. **Levels and the base plan.** Items at another level are not selected, picked or moved; levels added, added at the same
   elevation and deleted (item 59) with undo and redo; a locked base plan keeps its items out of reach of selection and moves, and
   lock and unlock undo as Java's. Pinned in Tasks 2 and 3.
5. **Magnetised furniture.** A piece dragged against a wall, beside another piece, into a shelf box or onto another piece's top takes
   Java's position, angle, elevation and depth (the `adjustPieceOfFurniture*` methods), in floats. Pinned in Task 3.

---

### Task 1: The gesture harness and item 49 (V4-C, V4-E)

**Files:** `tests/unit/support/plan-scenarios.mjs` (the JS interpreter), `tests/unit/fixtures/plan-controller/` (scenarios, the
Java program in `#` lines, its output), `tests/unit/core/viewcontroller/PlanControllerScenarios.test.mjs`; for V4-E a fixture and
a test of the sweep; `docs/TESTING.md`; `docs/REFACTOR.md` item 49.

- [ ] The harness, both interpreters, with the `PlanView` answers of V4-C. It refuses ids that collide with its own names (plan 3's
  `c` collision), and compares exact exception messages for the scenarios on its `exactMessages` list.
- [ ] Ten scenarios the core already matches (a wall drawn by two clicks and a double click, a room by points, a selection moved,
  undo and redo of each), as the smoke test of both sides.
- [ ] V4-E's sweep and its verdict on item 49.
- [ ] Plan 3's three residual minors (ruling V3-FR-6), in one commit: restore `BaseboardChoiceController.ts:188`'s `@return` line
  (mangled by plan 3's fix wave; the original is in `git show 7dc75d8:sh3djs/src/core/viewcontroller/BaseboardChoiceController.ts`);
  the plan-3 table's "Lines now" in `docs/REFACTOR.md` measured again with `wc -l`; the three `as` casts at
  `FurnitureController.ts:442`, `:444`, `:446` made redundant by `Objects.implementsInterface` removed.
  Item 70's text gains `io/`'s 24 `@private` tags and its closing condition (plan 3's final re-review): when the audit pass has
  removed the typed tags, the idiom gate also refuses typed `@param {` / `@return {` tags and `@private` in strict-listed files.
- [ ] Run the gates; commit. No core change in this task unless V4-E finds a defect.

### Task 2: Stage 1, the controller's own methods (`PlanController.java:1-2440`)

**Files:** `PlanController.ts` (the matching region), its tests, `docs/FORK.md`.

- [ ] Cover: the modes and `setMode`, the mouse and keyboard entry points, `deleteSelection`, `escape`, `moveSelection`,
  `toggleMagnetism`, the activation flags, lock and unlock of the base plan (with their edits), the item predicates (`isItem*`),
  the flips (with their edit and the name and text flips), joining walls, reversing a wall's direction, splitting a wall, the text
  style edits (bold, italic, size factor), the scale, `selectAll`, `selectAllAtAllLevels`, the detectable rooms and walls.
- [ ] Review Focus 4 (the base plan) and item 38 for `PlanController`.
- [ ] **Defects:** every mismatch of the region; the setter-to-setter list.

### Task 3: Stage 1, model listeners, magnetised furniture and levels (`:2440-4604`)

**Files:** `PlanController.ts`, its tests, model files the region reaches (V4-D), `docs/FORK.md`.

- [ ] Cover: the model listeners and the area caches, the dragged catalogue items (`startDraggedItems`, `stopDraggedItems`), the
  `adjustPieceOfFurniture*` family (on a wall, side by side, in a shelf box, the elevation), `getReferenceWall`, `getClosestPath`,
  the dimension lines along a wall and between points, `computeIntersection`, the levels (`addLevel`, `addLevelAtSameElevation`,
  `setSelectedLevel`, `deleteSelectedLevel`, their edits, `moveHomeItemsToLevel`).
- [ ] Review Focus 4 (levels, item 59) and 5.
- [ ] **Defects:** item 10 (both margin squares, `PlanController.java:2715-2716`, `:3651`), item 11's `:3100` half, item 48, item 62's
  `:2536-2538` half; every other mismatch; the setter-to-setter list.

### Task 4: Stage 1, the item edits (`:4605-8641`)

**Files:** `PlanController.ts`, its tests, model files the region reaches, `docs/FORK.md`.

- [ ] Cover: the room point edits, the deletion, addition and creation of items with their edits, moving and duplicating items, and
  every resize, rotation, offset and elevation edit of walls, rooms, furniture, lights, dimension lines, polylines, labels and the
  compass (undo and redo of each).
- [ ] Review Focus 2 for each edit class, with the model's own events in Java's order.
- [ ] **Defects:** every mismatch of the region; the setter-to-setter list.

### Task 5: Stage 1, magnetism and the selection states (`:8642-10332`)

**Files:** `PlanController.ts`, its tests, model files the region reaches, `docs/FORK.md`.

- [ ] Cover: `ResizedPieceOfFurniture`, the points with angle magnetism (wall and room), the point magnetised to the closest wall or
  room point, `ControllerState` and its decorator, the mode-change state, the selection, selection-move, rectangle-selection,
  panning and drag-and-drop states.
- [ ] Review Focus 2 and 3.
- [ ] **Defects:** item 24 (settled for every hit-test query the controller calls, wherever its call sits, with the witness search
  of defects 110-141), item 62's `:8738-8739` half, item 64 (its causes found); every other mismatch; the setter-to-setter list.

### Task 6: Stage 1, the wall, furniture and camera states (`:10333-12692`)

**Files:** `PlanController.ts`, its tests, model files the region reaches, `docs/FORK.md`.

- [ ] Cover: the wall creation, drawing, resize and arc-extent states (typed lengths, angles and thickness included); the piece's
  rotation, pitch, roll, elevation, height, resize, light power, name offset and name rotation states; the camera yaw, pitch and
  elevation states.
- [ ] Review Focus 1, 2 and 3.
- [ ] **Defects:** item 11's `:11299` half; every other mismatch of the region; the setter-to-setter list.

### Task 7: Stage 1, the dimension line, room, polyline, label and compass states (`:12693-15907`); the file at stage 1

**Files:** `PlanController.ts`, its tests, model files the region reaches, `docs/FORK.md`.

- [ ] Cover: the dimension line creation, drawing, resize, offset, pitch, height and elevation states; the room creation, drawing,
  resize, name and area offset and rotation states; the polyline creation, drawing and resize states; the label creation,
  rotation and elevation states; the compass rotation and resize states.
- [ ] Review Focus 1 and 3.
- [ ] **Defects:** every mismatch of the region; the setter-to-setter list.
- [ ] `npm run refactor:status --file PlanController.ts` reads stage 1 for the whole file: lines and functions at 100 %, branches
  covered + set aside + emitted = total. Anything left uncovered in Tasks 2-6's regions is covered here.

### Task 8: Stage 2 (V4-F, V4-G)

**Files:** `PlanController.ts`, `HomeController.ts` and the page code that names `Mode`'s statics, `docs/FORK.md`,
`docs/REFACTOR.md` item 6.

- [ ] Remove every leftover the coverage record counts (field defaults, dispatch chains, lazy statics) and every dead JSweet idiom,
  in commits by region, each at 100 / 100 / 100 apart from emitted, nothing set aside, every stage-1 test unchanged.
- [ ] V4-F: the 22 arrows, with the witness sweep in a fixture.
- [ ] V4-G: `Mode`'s statics and their callers in one commit.

### Task 9: Stage 3

**Files:** `PlanController.ts`, `sh3djs/typing-debt.json`, `sh3djs/strict-files.json`, `docs/FORK.md`.

- [ ] Remove the 727 `any`, in commits by region, the ratchet lowered by each; the strict errors of the file to 0; no cast on a
  reachable null path (explicit throws with OpenJDK's messages, on `exactMessages`); the twin families in AUDIT.md's form 1.
- [ ] The file on the strict list (sorted); `strict-check --check` passes (no `any`, no JSweet idiom).

### Task 10: Close plan 4 and the viewcontroller wave

- [ ] `npm run refactor:status` reads 3 for every model, io and viewcontroller file (45 of 45).
- [ ] `docs/REFACTOR.md`:
  - a section "The viewcontroller wave, plan 4", with the file's row (lines and `any` at the start and now, stage) and the final
    numbers, and a closing paragraph for the wave;
  - "Rulings of viewcontroller plan 4": V4-A to V4-G and every ruling made while executing, each with its cost if wrong;
  - the items closed and narrowed;
  - the rest kept as "Next: carried from the viewcontroller wave", with anything new.
- [ ] `docs/FORK.md`: the index rows of plan 4, each `git log --grep` command checked. `docs/TYPING.md`: the numbers. `CLAUDE.md`
  Status: the viewcontroller wave done.
- [ ] Measure every number from the tree or git, not from a report.
- [ ] Run all gates on a clean tree, then commit `docs: viewcontroller plan 4 done`.
