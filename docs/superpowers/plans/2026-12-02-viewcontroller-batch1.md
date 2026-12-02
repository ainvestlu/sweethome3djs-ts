# The viewcontroller wave, plan 1: the views, the photo and wizard families, the choice controllers, and Java's floats in the plan's model

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Take the first 30 of the 45 files of `sh3djs/src/core/viewcontroller/` through cover → remove leftovers → rewrite.
Close the carried items that belong to them (4, 5), and close item 23: Java's float at the model's float parameters that the
controllers reach.

**Architecture:** The same process as Step 1d and the io wave. Each class goes through its three stages in separate commits, and
every commit passes every gate. The core stays an ES5 global script built by `bin/build`. Behaviour changes only through numbered
defects that make the TypeScript do what the Java at bb90e71 does.

**Tech Stack:** Node 24, node:test, c8 12.0.0, typescript 5.9.3, esbuild 0.25.12, Playwright 1.63.0, OpenJDK 21 (local, for
expected values only).

**Spec:** `docs/superpowers/specs/2026-11-23-model-refactor-design.md`. It is binding for the process: "The rule, changed",
"Design", "Order" and "Gates". Its "After this wave" names `viewcontroller/` after `io/`.

What the io wave carried:
- `docs/REFACTOR.md`, "Next wave (viewcontroller): carried from the io wave": items 4, 5 and 23 here, the rest listed under V1-B;
- the rulings of plans 1-4 and of the io wave in `docs/REFACTOR.md`, T6-4 above all: a Java `float` parameter that a controller
  passes a double takes `Math.fround` at entry.

Background: `docs/TESTING.md` (the controller doubles in `tests/unit/support/controller-doubles.mjs`, the OpenJDK 21 harness),
`docs/AUDIT.md`, `docs/TYPING.md`, `docs/FORK.md`, `CLAUDE.md`.

## Global Constraints

- **Repo and commits.** Repo `<repo>`, branch `main`. There is no remote: never push.
  Commit with `git -c user.name="AInvest" -c user.email="197125361+ainvestlu@users.noreply.github.com" commit`. End each message with
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Gates before every commit:** `npm test`, `bin/build` (commit `sh3djs/dist/` with the sources), `bin/check-build`,
  `npm run e2e`.
  - Never run `npx playwright install`. No Docker. Never deploy `dev/`.
  - npm versions stay exact, and no dependency is added.
- **Expected values.** They come from the Java at bb90e71
  (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/viewcontroller/...`), from upstream's JUnit, or are printed by OpenJDK 21. Each
  is cited as file:line. Never take them from what the TypeScript returns today. The existing tests' citation style (`CC:104`)
  holds.
- **Records.** A core edit regenerates the inventory (`npm run audit:signatures`) and the coverage record
  (`npm run coverage:record`) in the same commit.
  - The typing ratchet (`sh3djs/typing-debt.json`, 1840 `any` at the start) stays exact, and each commit lowers it by what it
    removes.
  - A coverage drop needs `--allow-drop`, with its reason in the commit.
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
- **Defects.** Each gets a failing test citing the Java, a minimal fix, and a section plus an index row in `docs/FORK.md`.
  - They are numbered from **291**, one per mismatch, with no cap. One Java idiom spread over one class's methods may share a
    number, as defect 290 did.
  - A mismatch found in a `viewcontroller/` file of a later plan, or in page code, goes to the carry list, unfixed.
  - A mismatch found in a `model/` or `io/` file (all at stage 3) is fixed when item 23 reaches it, and carried otherwise.
- **Conventions.** The conventions of plans 1-4 and of the io wave hold:
  - PR-4, PR-5, PR-7, PR-9;
  - P4-D, PF4-4, PF4-5, PF4-6, PF4-7;
  - P5-C, T5-1 as amended by T6-4, T6-2, T6-6;
  - reuse the `core.js` bridges and never duplicate one (`Math.toRadians` / `Math.toDegrees`, `Float.toString`, `Path2DFloat`,
    the exception bridges).
- **Licence headers.** Keep every licence header and `@author` line.

## Rulings made writing this plan (each can be undone)

- **V1-A, the wave starts now.** The user asked on 2026-12-02. The spec's "After this wave" put `viewcontroller/` after the user's
  demo, and this request overrides that. Cost if wrong: none to the process. The user's demo may reorder the later plans.
- **V1-B, the wave is four plans, by family, small families first** (spec "Order"):
  1. **This plan:**
     - the views and interfaces, and `LocalizedUndoableEdit`;
     - the photo and video family;
     - the wizard family;
     - the choice and catalogue controllers;
     - item 23 in the model.
  2. **Plan 2:**
     - `CompassController`, `ObserverCameraController` and `Home3DAttributesController`;
     - `LevelController` and `UserPreferencesController`;
     - `PolylineController`, `LabelController` and `DimensionLineController`;
     - `WallController` and `RoomController`;
     - items 6 for those files, 23's controller witnesses and 14.
  3. **Plan 3:**
     - `FurnitureController` and `HomeFurnitureController`;
     - `HomeController` and `HomeController3D`;
     - items 6, 7, 8, 9 and 20's `*Property` half.
  4. **Plan 4:** `PlanController` (19 142 lines, perhaps two plans), with items 6, 10, 11 and 24.

  The other carried items stay carried: page code, bridges, the dev harness, items 21 and 25. Cost if wrong: the batch boundaries
  move, and nothing else does.
- **V1-C, the stage tooling covers `viewcontroller/`.** `npm run refactor:status` lists its files as a third directory, after
  `model/` and `io/`, as P5-B did for `io/`. Cost: a small change to `bin/lib/refactor-status.mjs` and its test.
- **V1-D, `LocalizedUndoableEdit` goes alone, first.** Its subclasses are inner classes of almost every controller, in every plan.
  The spec's "a base class and its subclasses together" would drag the whole folder into one batch. Each inner edit class goes
  with its own controller file, against a base already at stage 3. Cost: a merge into the base is not possible later. A later
  change to the base must stay strict-clean, which the strict list enforces anyway.
- **V1-E, the view interfaces type what the page implements.**
  - The interfaces are `View`, `DialogView`, `HelpView`, `ThreadedTaskView`, `TextureChoiceView`, `FurnitureView`,
    `ImportedFurnitureWizardStepsView`, `View3D`, `ExportableView`, `TransferableView`, `PlanView`, `HomeView`, `ViewFactory`,
    `ContentManager`, `Object3DFactory` and `Controller`.
  - Page code implements them: `JSViewFactory` and the page views. Stage 3 types each method with the core interfaces it takes
    and returns.
  - Page JS changes only for renames.

  Cost: a type that disagrees with the page object shows only at run time, so `npm run e2e` is the check.
- **V1-F, the wizard family goes whole.** It is `WizardController` with `BackgroundImageWizardController`,
  `ImportedTextureWizardController` and `ImportedFurnitureWizardController`. They take stages 1 and 2 together, then stage 3
  (spec "Order"). That is why `ImportedFurnitureWizardController` (1710 lines, 185 field-default branches set aside) is in this
  plan. The photo family goes the same way: `AbstractPhotoController` with `PhotoController` and `PhotosController`.
  `VideoController` goes beside them because it shares items 4 and 5. Cost: none.
- **V1-G, item 23 is model work and is done here, before the controllers that reach it.** Following T6-4, `Math.fround` goes at
  entry of each Java `float` parameter of these classes' public mutators and constructors:
  - `Wall`, `Room`, `Label`, `Polyline`, `DimensionLine`, `Compass`, `Camera` and `ObserverCamera`;
  - the catalogue classes `CatalogPieceOfFurniture`, `CatalogDoorOrWindow`, `CatalogLight`, `CatalogShelfUnit` and `Sash`, at
    their Java `float` constructor parameters. Page code (`DefaultFurnitureCatalog.js`) passes them `parseFloat` doubles.

  Rounding at the parameter covers every caller, today's and the later plans' controllers alike. Item 24 (hit-test queries) needs
  `PlanController`'s witness search and stays with plan 4. Cost: a method is rounded that no caller reaches, as with T6-4.

## Review Focus

1. **Undo and redo restore the model exactly.**
   - Each batch-1 controller's edit, undone then redone, leaves every touched property equal to Java's, floats included.
   - It fires the same property changes, in Java's order.
   - Pinned in Tasks 3-6: one undo/redo test per edit class, against OpenJDK 21 where the order or the values are not plain from
     the source.
2. **A wizard driven back and forth keeps Java's state.**
   - Back after Next, Next after a changed choice, and Cancel at each step leave the same step, the same values and the same
     enabled buttons as Java.
   - Finish creates exactly one undoable edit.
   - Pinned in Task 4, for each of the three wizards.
3. **A content that cannot be read.** The checks are:
   - an image, texture or model whose `Content` fails or is not an image or model;
   - an image of zero size.

   Each leaves the wizard where Java leaves it, with Java's message key and no edit. Pinned in Task 4.
4. **Sizes in the user's unit, and ratios with odd sizes.**
   - Photo and video sizes under each `AspectRatio`, with odd widths (item 4: a width of 18 with `RATIO_24_10` gives 7, as Java's
     float division does).
   - The background image's scale distance and origin under inch and millimetre preferences.
   - Pinned in Tasks 3 and 4.
5. **A catalogue piece and a drawn shape hold Java's floats.**
   - A piece read from the catalogue with a size that is not a float (`94.4`) holds `Math.fround(94.4)`.
   - `setWidth(piece.getWidth())` on its home copy fires nothing, as in Java.
   - A wall, room point, label, polyline, dimension line, compass or camera given a double through its Java `float` parameters
     holds the float.
   - Pinned in Task 7.

---

### Task 1: The stage tooling covers `viewcontroller/` (V1-C)

**Files:** `bin/lib/refactor-status.mjs`; its test; `docs/TESTING.md`, "Refactoring a class: the three stages".

**Interfaces, produces:** `STAGED_DIRECTORIES` gains `['sh3djs/src/core/viewcontroller/', 'viewcontroller']`. `npm run refactor:status`
prints a third table and summary line, and `--file` accepts a viewcontroller file.

- [ ] **Step 1:** a failing test: `statusLines` on a record holding a viewcontroller file prints its row under a `viewcontroller`
  summary. Then implement it.
- [ ] **Step 2:** run the gates. `npm run refactor:status` shows the 45 files, every one at stage 0 or 1, with today's numbers.
  Commit.

### Task 2: `LocalizedUndoableEdit` and the views, all three stages (V1-D, V1-E)

**Files:**
- `sh3djs/src/core/viewcontroller/`: `LocalizedUndoableEdit`, `Controller`, `View`, `DialogView`, `HelpView`, `ThreadedTaskView`,
  `TextureChoiceView`, `FurnitureView`, `ImportedFurnitureWizardStepsView`, `View3D`, `ExportableView`, `TransferableView`,
  `PlanView`, `HomeView`, `ViewFactory`, `ContentManager` and `Object3DFactory`;
- their tests;
- callers, for renames only;
- `sh3djs/src/core/types/sweethome3djs.d.ts`, when the page's declarations need it.

- [ ] **Stage 1, stage 2, stage 3, in that order.** Most of these files are already at 100 % lines. `HomeView`'s branch (5/6) and
  each enum's or constant's value need tests against the Java: the `HomeView.ActionType` and `PlanView`/`View` enums, in Java's
  order and with Java's names, and the `ExportableView.FormatType` and `TransferableView.DataType` constants.
- [ ] Stage 3 types `ViewFactory`'s 32 `any`: each `create*View` takes its controller class and returns its core view interface.
  Do the same for `PlanView`, `HomeView` and `Object3DFactory`. Lower the ratchet.

### Task 3: The photo and video family (V1-F, items 4 and 5)

**Files:**
- `AbstractPhotoController`, `PhotoController`, `PhotosController`, `VideoController` and their tests;
- `sh3djs/src/core/model/AspectRatio.ts` and `HomeEnvironment.ts`, for item 5's narrowing only;
- `docs/FORK.md`.

- [ ] **Stage 1, the four files:** cover them, with Review Focus 1 (each environment edit undone and redone) and Review Focus 4.
- [ ] **Defects:**
  - item 4: the six double divisions where Java divides in floats (`VideoController` 3 sites, `AbstractPhotoController` 3 sites,
    found by searching for "defect 63's mismatch"). Expected values come from OpenJDK 21 over every `AspectRatio` and widths 1 to
    5000. Number them as one Java idiom per class.
  - every other mismatch found, each numbered.
- [ ] **Stage 2:** the photo family together, then `VideoController`.
- [ ] **Stage 3, the four files.** Item 5: narrow `AspectRatio.getValue(): number | null` at those division sites, and remove
  `HomeEnvironment.getVideoHeight`'s cast (PR-6). The model files stay at stage 3 and keep 100 / 100 / 100.

### Task 4: The wizard family, stages 1 and 2 (V1-F)

**Files:** `WizardController`, `BackgroundImageWizardController`, `ImportedTextureWizardController`,
`ImportedFurnitureWizardController`, their tests, and `docs/FORK.md`.

- [ ] **Stage 1, the four files:**
  - every step state's `enter`, `exit`, `goBackToPreviousStep` and `goToNextStep`, and every property's setter and its change
    event, against the Java;
  - Review Focus 2, 3 and 4 (the background image under inch and millimetre preferences);
  - the branches set aside (230 field defaults, 6 dispatch, 5 overload throws today) only by the checker, never by hand.
- [ ] **Defects:** each mismatch, numbered, with its test.
- [ ] **Stage 2, the four files together:** no leftovers, 100 / 100 / 100, every stage-1 test unchanged. Commit per file where the
  gates allow it, base first.

### Task 5: The wizard family, stage 3

- [ ] The four files are rewritten strict, with no `any` (about 160 among them) and no strict error. Each is added to
  `sh3djs/strict-files.json` in its own stage-3 commit, base first, and the ratchet is lowered.
- [ ] Coverage stays 100 / 100 / 100 before and after every commit.
- [ ] Use plan 4's typing patterns for the constructor and overload families: tuple overloads, which the audit reads.

### Task 6: The choice and catalogue controllers, all three stages

**Files:** `TextureChoiceController`, `BaseboardChoiceController`, `ModelMaterialsController`, `FurnitureCatalogController`,
`PageSetupController`, their tests, and `docs/FORK.md`.

- [ ] **Stage 1, each file:**
  - a null texture, baseboard or material, and a texture the catalogue no longer holds;
  - catalogue selection and search filtering in Java's order (`FurnitureCatalogController`'s `AddedFurnitureSelector` and its
    listeners);
  - Review Focus 1 for `PageSetupController`'s `HomePrintModificationUndoableEdit`.
- [ ] **Defects:** each mismatch, numbered, with its test.
- [ ] **Stage 2, then stage 3, file by file.** Each file has its own commits.

### Task 7: Java's floats at the model's float parameters (item 23, V1-G)

**Files:**
- `sh3djs/src/core/model/`: `Wall`, `Room`, `Label`, `Polyline`, `DimensionLine`, `Compass`, `Camera`, `ObserverCamera`,
  `CatalogPieceOfFurniture`, `CatalogDoorOrWindow`, `CatalogLight`, `CatalogShelfUnit` and `Sash`;
- their tests;
- `docs/FORK.md`.

- [ ] **Step 1, failing tests.** For each class, every Java `float` parameter of a public constructor and mutator gets a double
  that is not a float (`0.3`, `94.4`, `1/3`, `1e-7`), and the test asserts:
  - the stored value is `Math.fround` of it;
  - a setter given the stored float's double twin fires no change, as Java does.

  Review Focus 5's catalogue case:
  - the 35 non-float sizes of the bundled `DefaultFurnitureCatalog.json`, read through page code `DefaultFurnitureCatalog.js`, hold
    their floats;
  - `setWidth(piece.getWidth())` on the home copy fires nothing.
- [ ] **Step 2:** `Math.fround` at entry of each such parameter, which is defect 290's idiom. Number one defect per class. Every
  model file stays at stage 3 with 100 / 100 / 100. The golden round trip stays byte-identical: the writer already rounds.
- [ ] **Step 3:** run the gates and commit, one commit per class.

### Task 8: Close plan 1

- [ ] `npm run refactor:status` reads 3 for every model and io file, and for the 30 viewcontroller files of this plan.
- [ ] `docs/REFACTOR.md`:
  - a section "The viewcontroller wave, plan 1", with each file's row (lines and `any` at the start and now, stage), the final
    numbers, and "Rulings of viewcontroller plan 1": V1-A to V1-G and every ruling made while executing, each with its cost if
    wrong;
  - items 4, 5 and 23 marked closed;
  - the rest kept as "Next plan (viewcontroller plan 2): carried from plan 1", with anything new this plan found.
- [ ] `docs/FORK.md`: the index rows from 291. `docs/TYPING.md`: the numbers. `CLAUDE.md` Status: viewcontroller plan 1 done.
- [ ] Run all gates on a clean tree, then commit `docs: viewcontroller plan 1 done`.
