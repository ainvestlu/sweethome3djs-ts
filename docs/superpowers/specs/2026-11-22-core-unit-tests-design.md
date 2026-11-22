# Step 1c: unit tests on the core, first wave (and the two conversion bugs)

Status: draft for approval, 2026-11-22. Follows Step 1b (`2026-11-22-remove-java-design.md`, done at 8f39d73).

## Intent

The user: "unit test first ensures the copy is behaving correctly… the safe option that doesn't cut corners". The editor core
(`sh3djs/src/core/`, 112 TypeScript files, about 87,700 lines) was converted from Java by JSweet. It behaves like the old
build (Step 1b proved that), but the old build itself carries conversion defects: two are known (below), and the way they
arose means there are likely more. Before any refactoring, the core needs a unit-test net that (1) finds and fixes those
defects and (2) pins behaviour so later refactoring can be proven safe.

Node runs the tests on the developer's machine only, as it already runs the build and the checks. Nothing runs on a server:
users still get static JS, and the editor runs in their browser.

## Facts this design rests on (measured 2026-11-22)

- The compiled core runs in Node: in a `vm` context loaded with what the page loads before it (`lib/big.min.js`,
  `lib/jsXmlSaxParser.min.js`, `src/core.js`, `lib/vendor/geom.js`, `lib/vendor/swingundo.js`,
  `lib/vendor/batik-svgpathparser.js`), then the tsc output, `new Home()`, `new Wall(0,0,500,0,10,250)`, `home.addWall`,
  `new Room([[0,0],[500,0],[500,400],[0,400]])` give 1 wall, length 500, area 200000.
- **Bug 1 (an upstream JS-edition defect).** Java's `CatalogDoorOrWindow` has 15 public constructors. Upstream's JSweet
  adapter (`git show bb90e71:sh3djs/tools/JSweet/src/com/eteks/sweethome3d/jsweet/SweetHome3DJSweetAdapter.java`, lines
  214-272) **deliberately** erased most of them: every deprecated element, and all `CatalogDoorOrWindow` constructors except
  the 18-, 32-, 33- and 35-argument ones (plus explicit erase lists at lines 99-200 and `@Replace` bodies with JS-specific
  implementations). But the furniture import wizard (`ImportedFurnitureWizardController.ts:689`) still calls the erased
  20-argument constructor (name, icon, model, width, depth, height, elevation, movable, wallThickness, wallDistance, sashes,
  color, modelRotation, modelFlags, modelSize, creator, iconYaw, iconPitch, iconScale, proportional), so importing a door or
  window through the wizard always throws `invalid overload`: live code calling an erased signature.
- **Bug 2 (conversion defect).** Java `filter.split("\\s|\\p{Punct}|\\|")` (split on whitespace, any POSIX punctuation, a
  pipe) became `/\s|p\{Punct\}|\\|/` in `CatalogPieceOfFurniture.ts:2552` and `CatalogTexture.ts:353`: it splits on whitespace,
  the literal text `p{Punct}`, a backslash, and the empty string (so between every character). Catalogue search filters
  therefore match on single characters.
- The original Java sources are in this repo's history (`git show bb90e71:sh3d/src/...`): the reference for what each class
  must do.
- Upstream ships 28 JUnit files (about 9,000 lines) in `SweetHome3D-7.5-src.zip` `test/` (left out at import, sha256 in
  `docs/FORK.md`). Most drive Swing screens; the ones testing classes of our core without Swing (at least `HomeTest`,
  `PlanControllerTest`, parts of `HomeControllerTest`) can be ported.
- A rough count of the Java core: about 45 classes with several constructors and a few hundred overloaded method names (the
  exact list is the audit's first output).

## Goals

1. A unit-test harness: `npm test` runs node:test suites against the compiled core, with coverage measured per core `.ts`
   file (through source maps).
2. Bugs 1 and 2 fixed, each by a failing test first.
3. A signature audit with one rule for every class: **every call made by live code (the core and the hand-written JS) must
   reach a constructor or method shape that exists in the TypeScript and behaves as the Java did; a call that does not is a
   defect and is fixed in this step. A Java signature that upstream erased and nothing calls is not a defect** (listed as
   exempt with the adapter rule that erased it). In this wave (user's choice, 2026-11-22, "option 2"), every kept
   **constructor** and every kept shape of an **overloaded** method (including overloads split across a class and its
   subclasses) is tested against the Java behaviour; the other members are tested class by class later, under the coverage
   ratchet and the 100 %-before-refactoring rule.
4. Upstream's portable JUnit tests ported.
5. A per-file coverage record that can only move up: the check fails when a file's coverage differs from the record (like the
   `any` ratchet), and a file may be refactored only once fully covered.

## Non-goals

- No refactoring (merging classes, removing overload dispatch, removing `any`s), except the minimal fixes of the defects the
  tests find.
- No unit tests for the hand-written view JS (`sh3djs/src/*.js`: plan drawing, 3D, dialogs); the e2e suite covers them.
- No 100 % coverage target in this wave: the record starts at whatever this wave reaches and only rises.
- No host backend, no deploy.

## Anti-goals

- A test that asserts what the TypeScript does today without checking it against the Java (a characterization test that
  enshrines a conversion defect). Expected values come from the Java source's logic, or from upstream's JUnit tests.
- A harness that loads code the page does not load, or in another order, so tests pass on something the browser never runs.
- Coverage that can silently drop, or a record file that can be loosened (malformed values must fail, as with
  `typing-debt.json`).

## Approaches (chosen by the user: A)

- **A. Node harness (chosen).** Load the compiled core and the same libraries in Node; node:test; fast; coverage per `.ts`
  file. Screens and 3D stay with Playwright.
- B. Unit tests inside the browser via Playwright: closest to reality, slow, per-file coverage harder.
- C. Convert the core to ES modules first, then import it in tests: refactors before there is a net (rejected).

## Design

### Harness
- `tests/unit/support/core.mjs` (name the builder's call): builds or reuses the core with source maps (tsc with `sourceMap`
  into a scratch or git-ignored folder, never into the repo's tracked files), loads the same pre-core libraries in the same
  order as `dev/index.html`, then the core, and exposes the globals to tests. Hand-written JS the core calls (for example
  `UserPreferences.js`) is loaded when a test needs it, in page order; any browser API stub it needs is minimal, listed in one
  file, and named in the test that relies on it.
- Coverage: per core `.ts` file, lines/branches/functions, through the source maps, with `c8` (exact-pinned npm dev
  dependency): the builder check found that Node 24's built-in test coverage reports a vm-loaded script as the compiled file,
  not its `.ts` sources, even with `--enable-source-maps`. The first task proves c8 reports
  `sh3djs/src/core/model/Wall.ts` with plausible numbers before any other test is written.
- Suites: `tests/unit/core/<package>/<Class>.test.mjs`, one per class under test. `npm test` runs them with the existing unit
  tests; `bin/check-build` (or a new `bin/check-coverage` it calls) enforces the coverage record.

### Bug fixes
- Bug 1: the wizard's door/window import works and produces the piece the Java 20-argument constructor produced (its
  delegation chain's defaults included), either by calling a kept shape with those defaults or by restoring that one shape
  (the builder picks the smaller change and says why). A controller-level test fails before the fix; the kept
  `CatalogDoorOrWindow` shapes each get a test.
- Bug 2: both `split` calls use a JavaScript equivalent of the Java pattern (whitespace, the 32 ASCII punctuation characters of
  POSIX `\p{Punct}`, pipe); tests show `"chair,red"`, `"chair-red"`, `"chair red"` give the criteria `chair` and `red`, and that
  a single letter is no longer a criterion.

### Signature audit
- **Inventory.** From the Java sources and upstream's adapter at bb90e71 (a generator in `bin/lib/` reading `git show`, using
  a Java parser available as an exact-pinned npm dev dependency, or a careful extractor; no Java tooling), list for each class
  of the core its public/protected constructors and methods, which the adapter kept, erased (and by which rule) or replaced
  (`@Replace`). Overloads split between a class and its subclasses are included (the generator knows the hierarchy). Committed
  as `tests/unit/core/java-signatures.json`, regenerable and compared.
- **Call sites.** Every call in the core and in `sh3djs/src/*.js` to a constructor or an overloaded method is matched to a kept
  shape (by argument count and, where the dispatch tests types, argument types). An unmatched call is a defect (bug 1 is one).
- **Expected behaviour.** The Java method's logic, except for `@Replace` methods, whose JS body is upstream's deliberate
  implementation and is the expected behaviour (tested as written, with a note citing the adapter).
- **Each kept constructor and each kept shape of an overloaded method** is called by at least one test; each erased, uncalled
  one is listed as exempt with its rule; a check fails when such an entry has neither. Other members are in the inventory
  (marked "later") but not checked in this wave.
- **Each defect:** failing test, minimal fix (call a kept shape with the Java defaults, or restore the shape), a line in
  `docs/FORK.md` ("defects fixed after the conversion").
- **Checkpoint.** If the audit finds more than 15 defects, the work stops after the inventory and the list goes to the user
  before fixing; up to 15 are fixed in this step.

### Ported upstream tests
- Source: one download of `SweetHome3D-7.5-src.zip` from SourceForge, checked against the sha256 in `docs/FORK.md`; the
  original JUnit files of the tests that are ported are committed for reference under `tests/unit/upstream-junit/` (GPL notice
  kept), the zip is not.
- Each portable JUnit test becomes a node:test file with the same scenarios and expected values; a header line names the
  upstream file and the GPL notice is kept. Non-portable ones are listed in `docs/FORK.md` with the reason (Swing, Java3D, …).
- Preferences and catalogue: ported tests use a test `UserPreferences` subclass whose values copy Java's
  `DefaultUserPreferences` where the scenario depends on them, and a test catalogue holding the pieces the scenario uses (for
  example Java's "Box", same dimensions), so the expected values stay upstream's. The JS `DefaultUserPreferences`
  (`UserPreferences.js`, XHR and `localStorage`) gets its own suite behind minimal stubs.

### Coverage record
- A committed record (for example `tests/unit/core/coverage.json`): per core file, covered and total counts of lines and
  branches **from the whole run** (loading the core already covers class definitions, and one suite touches many classes, so
  per-suite attribution would be fiction). Exact keys and integer values validated like `typing-debt.json`. The check fails when
  any file differs from the record in either direction; `npm run coverage:record` regenerates it, so a commit that adds tests
  updates the record and the diff shows every file that moved, a drop included, to the reviewer.
- `docs/TESTING.md`: how to run, how to add a suite, how to update the record, and the rule "a class is refactored only at
  100 % line and branch coverage". The CLAUDE.md rules gain that line.

## Gates

`npm ci`, `npm test` (unit + core suites + coverage record), `bin/build`, `bin/check-build`, `npm run e2e` (9, plus any new
e2e test).

## Calls made by Claude (for the user to check)

1. Expected values come from the Java source (in git history) or upstream's tests, never from today's TypeScript output alone.
2. One audit rule for every class: a live call that reaches no kept shape is a defect; an erased signature nothing calls is
   exempt; `@Replace` bodies are upstream's intended JS behaviour. Above 15 defects the work stops for your review.
6. Ported upstream tests use test preferences and a test catalogue copying Java's defaults, so their expected values stay
   upstream's; the originals of the ported JUnit files are committed for reference.
7. Coverage is recorded from the whole run as covered/total counts, regenerated by a command; the diff shows every move.
3. No coverage target in this wave; the record only rises, and 100 % is the bar for refactoring a class.
4. View JS stays covered by e2e only.
5. The coverage record is exact (like the `any` ratchet), so a test that stops covering lines fails the check.

## After this wave

More suites class by class (PlanController's states first, as it is the biggest and most refactor-prone), then refactoring
waves on fully covered classes; Step 2's study whenever the user wants it.
