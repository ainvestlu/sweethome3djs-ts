# Core Unit Tests, First Wave (Step 1c) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A Node unit-test harness over the compiled TypeScript core with per-`.ts` coverage and an exact coverage record; the two known defects fixed test-first; a signature audit (constructors, overloaded methods, live calls to erased shapes) with every defect fixed; upstream's portable JUnit tests ported.

**Architecture:** tsc compiles the core with source maps into a git-ignored folder; a loader runs the page's pre-core libraries and the core in page order inside Node; node:test suites per class; c8 maps coverage back to `sh3djs/src/core/**/*.ts`; a committed record (covered/total counts per file) is checked exactly. A generator reads the Java sources and upstream's JSweet adapter from git history (bb90e71) to build the signature inventory and match live call sites.

**Tech Stack:** Node 24, node:test, c8 (exact pin), TypeScript 5.9.3 (repo pin), a Java parser npm package (exact pin) if the generator needs one, Playwright 1.63.0 for any e2e addition.

**Spec:** `docs/superpowers/specs/2026-11-22-core-unit-tests-design.md` (read it: facts, the audit rule, the option-2 scope, anti-goals).

## Global Constraints

- Repo `<repo>`, branch `main`, no remote: never push.
- Commit identity: `git -c user.name="AInvest" -c user.email="197125361+ainvestlu@users.noreply.github.com" commit ...`, message ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- npm versions exact (`--save-exact`). Never `npx playwright install`. No Docker.
- Gates after every task: `npm ci`, `npm test`, `bin/build`, `bin/check-build`, `npm run e2e` (9 + any added). No retries, skips, sleeps or `any` in tests.
- **Expected values come from the Java source at bb90e71 (`git show bb90e71:sh3d/src/...`, cite file:line in the test) or from upstream's JUnit tests — never only from what today's TypeScript returns.** Exception: `@Replace` methods (upstream's deliberate JS bodies, adapter at `git show bb90e71:sh3djs/tools/JSweet/src/com/eteks/sweethome3d/jsweet/SweetHome3DJSweetAdapter.java`) are tested as written, citing the adapter.
- The harness loads exactly the page's pre-core files in `dev/index.html` order (`lib/big.min.js`, `lib/jsXmlSaxParser.min.js`, `src/core.js`, `lib/vendor/geom.js`, `lib/vendor/swingundo.js`, `lib/vendor/batik-svgpathparser.js`), then the core; any extra hand-written JS in page order; browser-API stubs minimal, in one file, named by the tests using them.
- No refactoring of the core beyond the minimal fix of a defect a failing test proves. Every core edit: `bin/build` + committed `sh3djs/dist`, and `sh3djs/typing-debt.json` updated in the same commit if the `any`/`@ts-expect-error` counts move (the check is exact).
- The coverage record is exact and validated (keys, integers); regenerated only by `npm run coverage:record`.
- Each fixed defect gets a line in `docs/FORK.md` ("Defects fixed after the conversion"); the Known limits in `docs/FEATURES.md` lose the fixed bugs.
- Tests run deterministic: fixed `TZ=UTC` and locale for the test process (set in the npm script), no network, no real time dependence.

## Review Focus

1. A characterization test that copies today's TypeScript output instead of the Java logic → every expected value cites its Java line or upstream test (all tasks; reviewers check).
2. Coverage record flakiness (numbers moving between identical runs) → Task 2 runs the record twice and requires identical output.
3. Search filter with non-ASCII text (`silla ñandú`, `casa-Árbol`): POSIX `\p{Punct}` is ASCII-only, accented letters must not split → Task 3 test.
4. The wizard fix producing a piece whose fields differ from the Java 20-argument constructor's defaults (e.g. sash list, door-or-window flags, staircase cut-out) → Task 4 asserts every field the Java chain sets.
5. Harness load order diverging from the page (a test passing on code the browser never runs) → Task 1 derives the file list from `dev/index.html` and fails if it changes.

---

### Task 1: Harness, c8 coverage proof, first model suite

**Files:**
- Create: `tests/unit/support/core.mjs` (compile with source maps into a git-ignored folder, e.g. `.test-build/`; load libs + core; export a function returning the context/globals)
- Create: `tests/unit/support/browser-stubs.mjs` (empty or minimal; documented)
- Create: `tests/unit/core/model/Wall.test.mjs`, `tests/unit/core/model/Room.test.mjs`, `tests/unit/core/model/Home.test.mjs`
- Modify: `package.json` (c8 exact devDependency; `test` runs the existing unit tests and the core suites under c8 with `TZ=UTC`), `.gitignore`

**Interfaces:**
- Produces: `loadCore(): { [name: string]: unknown }` (or equivalent) used by every later suite; the c8 run producing per-`.ts` coverage (json-summary or lcov) in a git-ignored folder, consumed by Task 2.

- [ ] **Step 1:** Write `Wall.test.mjs` first (RED: loader missing): `new Wall(0,0,500,0,10,250)` → `getLength()` 500, `getXStart/YStart/XEnd/YEnd`, `getThickness()` 10, `getHeight()` 250; `getPoints()` gives the 4 corners of a 500×10 band centred on y=0 (values from `Wall.java` at bb90e71, cite lines); `containsPoint` inside/outside; `clone()` independent.
- [ ] **Step 2:** Implement the loader (file list parsed from `dev/index.html`'s script tags up to `sweethome3d.min.js`, mapped to their source paths; fail with a clear message if a listed file has no known source). GREEN.
- [ ] **Step 3:** `Room.test.mjs` (area, `containsPoint`, `isClockwise`, points copy semantics) and `Home.test.mjs` (add/delete walls, rooms, furniture; listeners fire with the Java event types; `getSelectableViewableItems`), expectations from the Java.
- [ ] **Step 4: Coverage proof.** `npm test` → c8 reports `sh3djs/src/core/model/Wall.ts` (not the compiled file) with plausible line/branch numbers; paste the Wall.ts line from the report into the task report. If c8 cannot map vm-loaded code, try loading via a temporary on-disk script with `sourceMappingURL`; if still impossible, report BLOCKED.
- [ ] **Step 5:** Gates; commit `test(core): node harness with per-ts coverage; first model suites`.

### Task 2: Coverage record and its exact check; docs

**Files:**
- Create: `bin/lib/coverage-record.mjs` (writes/validates/compares `tests/unit/core/coverage.json`: per core `.ts` file `{ lines: {covered,total}, branches: {covered,total} }`, every core file listed)
- Create: `tests/unit/coverage-record.test.mjs`, `docs/TESTING.md`
- Modify: `package.json` (`coverage:record`; `npm test` fails when the run differs from the record), `bin/check-build` (runs the check on the copy, like the typing ratchet, or calls `npm test` — state which), `CLAUDE.md` (rules: expected values from Java; record exact; a class is refactored only at 100 % lines and branches; `npm test` gate), `README.md`/`docs/INSTALL.md` gate lists

- [ ] **Step 1:** Unit tests (RED): record validation refuses missing/extra keys, non-integers, negatives, covered > total, a core file missing from the record; comparison reports files above and below the record with found vs recorded.
- [ ] **Step 2:** Implement; `npm run coverage:record`; GREEN.
- [ ] **Step 3: Determinism:** run `npm run coverage:record` twice from a clean state → identical file (`cmp`); paste evidence.
- [ ] **Step 4:** Prove the check fails when a test is removed (scratch copy) and when the record is edited by hand; passes otherwise.
- [ ] **Step 5:** `docs/TESTING.md`: run, add a suite, update the record, the Java-expectation rule, the 100 % rule. Gates; commit `test(core): exact per-file coverage record`.

### Task 3: Bug 2 — catalogue search punctuation

**Files:**
- Create: `tests/unit/core/model/CatalogPieceOfFurniture.test.mjs`, `tests/unit/core/model/CatalogTexture.test.mjs`
- Modify: `sh3djs/src/core/model/CatalogPieceOfFurniture.ts:2552`, `sh3djs/src/core/model/CatalogTexture.ts:353`, `sh3djs/dist/**`, `tests/unit/core/coverage.json`, `docs/FORK.md`, `docs/FEATURES.md`

- [ ] **Step 1 (RED):** through `matchesFilter` (or the public method that uses the split; cite `CatalogPieceOfFurniture.java:1277`): filters `"chair,red"`, `"chair-red"`, `"chair red"`, `"chair|red"` give criteria `chair` and `red` (a piece named "Red chair" matches, "Blue chair" does not); `"c"` alone is not split into letters; `"silla ñandú"` and `"casa-Árbol"` keep `ñ`/`í` inside words. Same for `CatalogTexture`.
- [ ] **Step 2:** Replace both regexes with the JS equivalent of Java `\s|\p{Punct}|\|` (POSIX punct = the 32 ASCII characters ``!"#$%&'()*+,-./:;<=>?@[\]^_`{|}~``); GREEN.
- [ ] **Step 3:** `bin/build`, `npm run coverage:record`, docs lines; gates; commit `fix(core): catalogue search splits on punctuation as the Java did`.

### Task 4: Bug 1 — door/window import through the wizard

**Files:**
- Create: `tests/unit/core/viewcontroller/ImportedFurnitureWizardController.test.mjs`, `tests/unit/core/model/CatalogDoorOrWindow.test.mjs`
- Modify: `sh3djs/src/core/viewcontroller/ImportedFurnitureWizardController.ts:689` and/or `sh3djs/src/core/model/CatalogDoorOrWindow.ts`, `sh3djs/dist/**`, coverage record, `sh3djs/typing-debt.json` if counts move, `docs/FORK.md`, `docs/FEATURES.md`

- [ ] **Step 1 (RED):** drive the wizard controller to its finish with a door-or-window model (minimal test preferences/view factory/content stubs) → today `invalid overload`. Assert the resulting `CatalogDoorOrWindow` has every field the Java 20-argument constructor's delegation chain sets (`CatalogDoorOrWindow.java` at bb90e71 around lines 637-760: wallThickness 1, wallDistance 0, empty sashes, color, modelRotation, modelFlags, modelSize, creator, icon yaw/pitch/scale, proportional, and the chain's defaults: id, description, information, tags, creation date, grade, price, VAT, currency, wallCutOutOnBothSides, widthDepthDeformable, cutOutShape, doorOrWindow flags…).
- [ ] **Step 2:** Smallest fix (call a kept shape with the Java defaults, or restore that one shape); say why in FORK.md. GREEN.
- [ ] **Step 3:** One test per kept `CatalogDoorOrWindow` constructor shape (18/32/33/35 arguments) against the Java.
- [ ] **Step 4:** Build, record, docs; gates; commit `fix(core): importing a door or window through the wizard no longer throws`.

### Task 5: Signature inventory and call-site audit (checkpoint)

**Files:**
- Create: `bin/lib/java-signatures.mjs` (generator), `tests/unit/core/java-signatures.json`, `tests/unit/java-signatures.test.mjs`, `docs/AUDIT.md` (findings)
- Modify: `package.json` (exact-pinned parser dependency if used; `audit:signatures` script)

**Interfaces:**
- Produces: `java-signatures.json`: per core class, each public/protected constructor and method with parameter types, `kept | erased(<adapter rule>) | replaced`, `scope: wave1 | later` (wave1 = constructors + every shape of a name overloaded in the class or across its hierarchy), and `tests: []` / `exempt: <reason>` slots that Tasks 6–7 fill. Plus the call-site report: every call in `sh3djs/src/core/**` and `sh3djs/src/*.js` to a constructor or overloaded method, matched to a kept shape or listed as a defect.

- [ ] **Step 1:** Unit tests for the generator on small Java fixtures (overloads, inner classes, a subclass overload, a deprecated member, an adapter-erased constructor) — RED, then implement — GREEN.
- [ ] **Step 2:** Generate from bb90e71; commit the JSON; regenerating gives the same file.
- [ ] **Step 3:** Call-site matching (argument count, and types where the dispatcher tests types); the wizard call must appear as fixed (Task 4) — prove the matcher would have flagged it by running it on the ad1033b-era source of that file.
- [ ] **Step 4:** `docs/AUDIT.md`: counts (classes, wave1 entries, exempt, later), and the defect list with file:line and the failing shape. **Checkpoint: more than 15 defects → commit the inventory and report, stop the plan (status BLOCKED to the controller) so the list goes to the user.**
- [ ] **Step 5:** Gates; commit `test(core): Java signature inventory and call-site audit`.

### Task 6: Fix the audit's defects (up to 15)

**Files:** per defect: a failing test in the class's suite, the minimal core fix, `sh3djs/dist/**`, coverage record, typing-debt if moved, `docs/FORK.md`, `docs/AUDIT.md` (defect → fixed, commit).

- [ ] For each defect in `docs/AUDIT.md`: RED test citing the Java → minimal fix → GREEN → mark it fixed. One commit per defect or per small group, message `fix(core): <what> (audit)`. If the list is empty, record "no defects beyond bug 1" in AUDIT.md and skip.

### Task 7: Tests for every wave-1 entry; the inventory check

**Files:**
- Create/extend: `tests/unit/core/{model,viewcontroller,io}/*.test.mjs`
- Modify: `tests/unit/core/java-signatures.json` (each wave1 entry: test file + test name, or `exempt` with the adapter rule), `bin/lib/java-signatures.mjs` (a `--check` mode: fails when a wave1 entry has neither a test reference that exists nor an exemption), `npm test` runs that check, coverage record

- [ ] **Step 1:** Implement `--check` with unit tests (entry with neither → fails; referenced test name missing from the file → fails).
- [ ] **Step 2:** Write the tests, package by package (model, then viewcontroller, then io), expectations from the Java; table-driven where shapes only differ by defaults. Commit per package (`test(core): wave-1 signatures of <package>`), record updated each time.
- [ ] **Step 3:** `npm test` with the check green; `docs/AUDIT.md` totals updated.

### Task 8: Port upstream's portable JUnit tests

**Files:**
- Create: `tests/unit/upstream-junit/*.java` (originals of the ported files only, from `SweetHome3D-7.5-src.zip` downloaded once and checked against sha256 `735ce7c7b7291873432397b97ac341ef60499c1a47a108d64212c1ab91712c6d`), `tests/unit/core/upstream/*.test.mjs` (ports, header naming the upstream file, GPL notice kept), `tests/unit/support/test-preferences.mjs` (test `UserPreferences` copying Java `DefaultUserPreferences` values the scenarios use; test catalogue with the pieces they use, e.g. "Box" with Java's dimensions)
- Modify: `docs/FORK.md` (ported vs not ported, with reasons), coverage record

- [ ] **Step 1:** Classify all 28 upstream test files: portable (the classes under test are in the core and no Swing/Java3D is needed for the scenario) or not, with the reason; at least `HomeTest`, `PlanControllerTest` and the non-Swing parts of `HomeControllerTest` are expected to be portable.
- [ ] **Step 2:** Port each portable file scenario by scenario with upstream's expected values. A port that fails reveals a defect: RED stays, fix minimally (as Task 6, FORK.md line), GREEN.
- [ ] **Step 3:** The JS `DefaultUserPreferences` (`sh3djs/src/UserPreferences.js`, loaded in page order) gets its own suite `tests/unit/core/DefaultUserPreferences.test.mjs` behind minimal XHR/`localStorage` stubs (in `browser-stubs.mjs`): default unit, language, magnetism, catalogue loading from `sh3djs/resources/`, write/read of preferences; expectations from `UserPreferences.js` and the JSON resources it reads (JS-only code: no Java counterpart).
- [ ] **Step 4:** Record updated; gates; commit `test(core): ported upstream JUnit tests; JS default preferences`.
