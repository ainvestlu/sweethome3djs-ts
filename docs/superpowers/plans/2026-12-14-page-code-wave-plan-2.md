# The page-code wave, plan 2: the `java.*` names become plain TypeScript names

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove the `java`, `javax` and `sun` namespaces from the code: the 59 library files of `sh3djs/src/core/lib/` declare
their classes, interfaces and enums as plain global names (`Area`, `BigDecimal`, `UndoManager`), and every reference in the core,
its declaration file, `core.js`, the page JavaScript, the tests and the tools uses those names; then a gate refuses a new one.

**Architecture:** The libraries keep their files, folders and code; only the namespace wrapper goes, as for `xml/`, `zip/`, `vecmath/`
and `svgpath/` already. One family of names per task, each task complete across every consumer (core TS, `types/sweethome3djs.d.ts`,
`core.js`, the page `.js`, the tests, `bin/lib/`), so every gate passes after each merge. The core is typed: `tsc` proves its
references complete. The page JavaScript is not: a committed scanner (Task 1) counts the code references (comments and strings
excluded) and must find none for the renamed family, and once all families are done the global `java` no longer exists, so a missed
reference throws a `ReferenceError` instead of returning a wrong value.

**Tech Stack:** Node 24, node:test, c8 12.0.0, typescript 5.9.3 (its compiler API parses the JavaScript too), esbuild 0.25.12,
Playwright 1.63.0, PHP (dev harness only).

**Spec:** `docs/superpowers/specs/2026-12-12-editor-conversion-design.md`, section 8 and its dated note of 2026-12-13 (the user's
decision: the page-code wave renames the Java names, the `java.*` namespaces and the Java-style names the page calls, to plain
TypeScript names; the Java-pinned tests keep naming the Java class they are checked against). Survey (measured at 2ee1153):
`.superpowers/sdd/page-code-survey/survey.md` is not tracked; its counts are repeated here where a task needs them. This plan does
the namespaces only; the `core.js` bridge helpers (`Float`, `Objects`, `JavaString`, the exceptions, …) and the page's own
Java-named classes (`Graphics2D`, `Font`, `KeyStroke`, `DecimalFormat`, …) are renamed by the plans that convert their files (P3 and
later), where the compiler checks them.

## Global Constraints

- **Repo and commits.** `<repo>`, branch `main`, no remote: never push, never amend. Commit with
  `git -c user.name="AInvest" -c user.email="197125361+ainvestlu@users.noreply.github.com" commit`, each message ending with exactly
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Counts in messages are measured, after the run.
- **Gates before every commit:** `timeout 1500 npm test`; `bin/build` then `bin/check-build`; `node bin/lib/strict-check.mjs --check`;
  `timeout 900 npm run e2e` when `sh3djs/dist`, `dev/` or page code changes; `npm run audit:signatures` and `npm run coverage:record`
  with every core or page-TS edit (the record in the same commit as the test change); `--allow-drop` only with its measured reason;
  `grep -c '^## Next: carried from the viewcontroller wave' docs/REFACTOR.md` prints 1.
  No Docker, never `npx playwright install`, never deploy `dev/`, no new dependency.
- **Java identities stay Java.** Every `__class`, `__interfaces` and `__classes` string (`"javax.swing.undo.UndoableEdit"` 92×,
  `"java.awt.geom.PathIterator"`, …), every `implementsInterface(…, "java…")` test, every expected Java class name and `#` Java program
  in a test or fixture, the Java side of `java-signatures` and its JSON, and the one wire tag `"java.math.BigDecimal"`
  (`IncrementalHomeRecorder.js`, deleted in P5) keep their Java text: they name the Java class, not our code.
- **Comments:** a comment that cites the Java source a line was ported from (`Adapted from java.awt.geom.Area.add (OpenJDK 21)`)
  keeps the Java name; a comment that names our class or file uses the new name (the upstream `// Requires … geom.js / stroke.js`
  headers of `Polyline3D.js:23-24` and `Object3DBranch.js:23` name today's globals or go).
- **Page JavaScript** is edited only to rename references; no other change to an unconverted page file.
- **Upstream text** (licences, catalogues, `localization.json`, `sh3djs/resources/`) is never edited.
- **Behaviour does not change:** every unit test, the 17 e2e tests and the `java-signatures` record check pass unchanged apart from
  the TS names; `sh3djs/dist` changes only by the names (and the files renamed by P2-A). A behaviour change found on the way is a
  defect: a failing test citing the reference, the fix, a `docs/FORK.md` section and index row; numbering from **603**; tag
  `(P2-Tn, defect N)`.
- **Rulings** named `P2-T<task>-<n>`, each with its cost if wrong, under the column-0 heading `## The page-code wave, plan 2` that Task 1
  creates in `docs/REFACTOR.md` (inserted before `## Next: carried from the viewcontroller wave`). The user's standing preference: the
  cleanest code, no dead code.
- **Workers:** implementers on sonnet, reviewers on opus; each task in a worktree under the scratchpad (node_modules symlinked), merged
  into `main` one at a time; e2e port 127.0.0.1:8295 (if busy, wait; never kill another process). /tmp is RAM-backed: keep scratch
  small. Every long command under `timeout`; never a `while pgrep -f` loop. A rewriting script used for a rename lives in scratch, not
  in the repo: the scanner and the gates are the proof.

## Rulings made writing this plan (each can be undone)

- **P2-A, the names.** Each declaration keeps its Java simple name as a global, except the three that collide (measured against the
  core's globals, the page's, `lib.dom.d.ts`, `lib.es5.d.ts`, `lib.webworker.d.ts` and the browsers' own globals):
  `java.awt.geom.Path2D` → `GeomPath2D` (the DOM's canvas `Path2D`), `sun.awt.geom.Curve` → `AreaCurve` and
  `sun.java2d.pisces.Curve` → `StrokeCurve` (the same simple name twice), `java.lang.InternalError` → `GeomInternalError` (Firefox's
  own `InternalError` global). Their files are renamed to match (`geom/GeomPath2D.ts`, `geom/AreaCurve.ts`, `stroke/StrokeCurve.ts`,
  `geom/GeomInternalError.ts`). `sun.java2d.pisces`'s free functions (`within`, `subdivide`, …) are not flattened into the global
  scope: they become `namespace StrokeHelpers` (like `Utf8` and `HuffmanCodes`). Nested Java classes stay nested
  (`Rectangle2D.Double`, `GeomPath2D.Float`, `PathIterator.SEG_CLOSE`). Cost if wrong: a second rename of one name, typed.
- **P2-B, Java identities stay** (Global Constraints): the `__class` strings keep the Java qualified names because they are what
  `implementsInterface`, the saved files and the Java-pinned tests compare. `java-signatures.mjs` gets an explicit Java → TS name table
  instead of assuming the two are equal (`:1214`, `:1604-1606`). Cost: none; the table is the documented mapping.
- **P2-C, one family per task** (Tasks 2-4), the gate last (Task 5): `java.awt` spans geometry (`Shape`) and stroke (`Stroke`,
  `BasicStroke`), so the `java.awt` object exists with fewer members between Tasks 2 and 3; the global `java` disappears with the last
  family. Cost: none.
- **P2-D, the order of the plans.** The rename comes before any page file is converted (option A of the survey): every later file is
  written once with the final names, and the idiom gate refuses `java.`/`javax.`/`sun.` from the first converted file. Cost if wrong:
  none found; the alternatives touch each converted file twice or keep both names for the whole wave.

## Review Focus

1. A page reference the replacement missed, in a path no test runs (most of the page's 2 934 functions; Task 5 of plan 1 measured 37 %
   reached by e2e): the scanner finds 0 code references in every page `.js`, and after Task 4 `typeof java`, `typeof javax` and
   `typeof sun` are `"undefined"` in the unit harness and in the e2e page (a test each).
2. A new global that shadows or is shadowed by a browser global: the DOM's `Path2D` is still the canvas class in the e2e page and
   `GeomPath2D` is ours (a test); `tsc` with `lib.dom` proves the logic project; the scanner's collision check (Task 1) lists every
   flattened name against the browser libs.
3. A home saved before the rename opens, edits and saves as before (the baseline e2e test "opens a home saved before the conversion"),
   and an undoable edit still answers `implementsInterface(edit, "javax.swing.undo.UndoableEdit")` (a unit test).
4. The other bundles: `graphics2d.min.js` and `core.min.js` reference the geometry names today; the plan's e2e tests draw the plan
   (graphics2d) and export a home (the recorder worker), and the scanner covers `core.js`, `graphics2d.js` and the worker's sources.
5. `java-signatures`: after each task `npm run audit:signatures` reports 0 live defects and `bin/check-build`'s `--check-record --git`
   passes; the JSON's Java side is unchanged and only TS names move.

---

### Task 1: the name scanner, the signatures name table, the plan-2 ruling heading

**Files:**
- Create: `bin/lib/java-names.mjs` (the scanner), `tests/unit/java-names.test.mjs`
- Modify: `bin/lib/java-signatures.mjs` (explicit Java → TS name table), `tests/unit/java-signatures.test.mjs`, `docs/REFACTOR.md`
  (heading `## The page-code wave, plan 2` and this plan's rulings P2-A to P2-D), `package.json` (script `names:java`)

**Interfaces:**
- Produces: `javaNameReferences(root: string, files: string[]): { path: string, line: number, name: string }[]` (every code reference
  whose leftmost identifier is `java`, `javax` or `sun`: property-access chains and `import X = …` aliases; comments, string and
  template literals excluded; `name` is the qualified name cut at the declaration, e.g. `java.awt.geom.Area`); `javaNameFiles(root)`
  (the scanned set: `sh3djs/src/**/*.{ts,js}` with `sh3djs/src/core/types/*.d.ts`, `tests/**/*.{mjs,js,ts}` and `bin/lib/*.mjs`, minus
  `sh3djs/dist/` and fixtures); CLI `node bin/lib/java-names.mjs [--family geom|stroke|undo|all] [--check]` prints `path:line: name`
  and a count per family and per area (core TS, d.ts, core.js, page JS, tests, tools); `--check` exits 1 on any reference of the family.
  Families: `geom` = `java.awt.geom.*`, `java.awt.Shape`, `sun.awt.geom.*`, `java.lang.*`; `stroke` = `java.awt.Stroke`,
  `java.awt.BasicStroke`, `sun.java2d.pisces.*`; `undo` = `java.math.*`, `javax.swing.*`.
- Produces: `flattenedNameCollisions(root)` returning the flattened names that are already declared by the core, the page, or the
  TypeScript browser libs (`lib.dom.d.ts`, `lib.webworker.d.ts`, `lib.es5.d.ts`), plus `InternalError` (a Firefox global the libs do
  not declare); the CLI prints them with `--collisions`.
- Produces: in `java-signatures.mjs` one exported table `TS_NAMES` (Java qualified name → TS name), identity for every library type
  today; the two places that assume Java name = TS name read it.

- [ ] **Step 1: Write the failing tests** in `tests/unit/java-names.test.mjs`: on small source snippets written to a scratch folder,
  `java.awt.geom.Area` in code is found once with its line; the same text in a `//` comment, a `/* */` comment, a string and a template
  literal is not; `import Area = java.awt.geom.Area;` is found; `foo.java.awt` (not leftmost) is not; a `.ts` and a `.js` file both
  parse; `--family stroke` keeps only `java.awt.BasicStroke` and `sun.java2d.pisces.Dasher` of a mixed snippet; `--check` exits 1 then 0
  after the snippet is fixed; `flattenedNameCollisions` reports exactly `Path2D`, `Curve` and `InternalError` on today's tree. In
  `tests/unit/java-signatures.test.mjs`: `TS_NAMES` maps `java.math.BigDecimal` and `javax.swing.undo.AbstractUndoableEdit`, and the
  two call sites use it (a test that a changed table entry changes the resolved class).
- [ ] **Step 2: Run them** (`node --test tests/unit/java-names.test.mjs tests/unit/java-signatures.test.mjs`): they fail.
- [ ] **Step 3: Implement** with the TypeScript compiler API (`ts.createSourceFile`, `ScriptKind.TS`/`JS`): walk
  `PropertyAccessExpression`, `QualifiedName` (types) and `ImportEqualsDeclaration`, keep the outermost chain whose leftmost identifier
  is one of the three roots and that is not itself the name of a property. Read the browser libs from `node_modules/typescript/lib/`.
- [ ] **Step 4: Run them**: they pass. Run the CLI over the tree and record in `docs/REFACTOR.md` under the plan-2 heading (ruling
  P2-T1-1) the measured counts per family and area (the survey measured 564 in core TS, 11 in the d.ts, 10 in `core.js`, 410 in the
  page, ~70 in tests); a difference from the survey is explained there.
- [ ] **Step 5: Measure the signatures risk on a scratch copy:** rename one class (`java.math.BigDecimal` → `BigDecimal`) in a scratch
  copy of the tree with `TS_NAMES` updated, run `npm run audit:signatures` and `bin/check-build`'s record check there, and record in
  ruling P2-T1-2 what changed in `tests/unit/core/java-signatures.json` (expected: only TS-side names) and whether `--check-record --git`
  accepts it. Delete the scratch copy. If the history check refuses a renamed TS name, fix the check here (a test) so Tasks 2-4 pass.
- [ ] **Step 6:** every gate; `npm run audit:signatures` output unchanged in the tree.
- [ ] **Step 7: Commit** `tools: java-names, the scanner of the java.* references; java-signatures reads its TS names from a table (P2-T1)`.

### Task 2: the geometry family (`java.awt.geom`, `java.awt.Shape`, `sun.awt.geom`, `java.lang`)

**Files:** the 33 files of `sh3djs/src/core/lib/geom/` (4 renamed per P2-A: `Path2D.ts` → `GeomPath2D.ts`, `Curve.ts` → `AreaCurve.ts`,
`InternalError.ts` → `GeomInternalError.ts`); every core TS file, `types/sweethome3djs.d.ts`, `core.js`, page `.js` file, test and
tool that references the family (the scanner lists them); `sh3djs/tsconfig.logic.json` and `bin/lib/core-files.mjs` if they list
paths; `tests/unit/core/coverage.json`, `sh3djs/strict-files.json`, the signature inventory (regenerated); `sh3djs/dist/`.

**Interfaces:**
- Consumes: `node bin/lib/java-names.mjs --family geom --check`, `TS_NAMES` (Task 1).
- Produces: the globals `AffineTransform`, `Arc2D`, `ArcIterator`, `Area`, `AreaIterator`, `CubicCurve2D`, `CubicIterator`,
  `Ellipse2D`, `EllipseIterator`, `FlatteningPathIterator`, `GeneralPath`, `IllegalPathStateException`, `Line2D`, `LineIterator`,
  `GeomPath2D`, `PathIterator` (with `PathCoordinates`), `Point2D`, `QuadCurve2D`, `RectIterator`, `Rectangle2D`, `RectangularShape`,
  `Shape`, `AreaOp`, `ChainEnd`, `Crossings`, `AreaCurve`, `CurveLink`, `Edge`, `Order0`-`Order3`, `GeomInternalError`; nested
  classes unchanged (`Rectangle2D.Double`, `GeomPath2D.Float`, `Point2D.Float`, …).

- [ ] **Step 1: Write the failing tests:** in the unit suite of the geometry library (`tests/unit/core/lib/geom-*.test.mjs`,
  read through the harness), a test that the harness's global object has `Area`, `GeomPath2D`, `AreaCurve`, `GeomInternalError` and no
  `java.awt.geom` / `sun.awt.geom` member; a test that `new GeneralPath(GeomPath2D.WIND_NON_ZERO, 4)` builds the same path as before
  (its `PathIterator` segments, values from the existing test of that constructor); the e2e smoke spec asserts `window.Path2D` is the
  canvas `Path2D` (`new window.Path2D("M0 0")` works) and `window.GeomPath2D` is a different function.
- [ ] **Step 2: Run them**: they fail.
- [ ] **Step 3: Rename** (a scratch rewriting script; tsc for the core, the scanner for the rest): drop the namespace wrapper of each
  file, rename the four files and their declarations per P2-A, replace every qualified reference and drop the `import X = java…`
  aliases that become identities; `TS_NAMES` maps each Java name to its new name; the comments per the Global Constraints.
- [ ] **Step 4: Run** `node bin/lib/java-names.mjs --family geom --check` (exit 0), the tests (pass), then every gate, with
  `npm run audit:signatures` and `npm run coverage:record` (keys of the renamed files move; their numbers do not) and the strict list's
  renamed keys (the history check accepts a listed file that no longer exists).
- [ ] **Step 5: Commit** `core, page: the geometry library's names are plain globals (P2-T2)`.

### Task 3: the stroke family (`java.awt.Stroke`, `java.awt.BasicStroke`, `sun.java2d.pisces`)

**Files:** the 7 files of `sh3djs/src/core/lib/stroke/` (`Curve.ts` → `StrokeCurve.ts`; `Helpers.ts`'s functions in
`namespace StrokeHelpers`); every consumer the scanner lists (the page has 83 `java.awt.BasicStroke` references, the tests 17);
the record, the strict list, the inventory, `sh3djs/dist/`.

**Interfaces:**
- Consumes: `--family stroke --check`, `TS_NAMES`.
- Produces: the globals `Stroke`, `BasicStroke` (its constants `BasicStroke.CAP_BUTT`, `JOIN_MITER`, … unchanged), `Dasher`,
  `Stroker`, `StrokeCurve`, `PathConsumer2D`, `StrokeHelpers`; after this task `java.awt` holds nothing and does not exist.

- [ ] **Step 1: Write the failing tests:** the harness's global object has `BasicStroke`, `StrokeCurve`, `StrokeHelpers.subdivide`
  and no `java.awt` and no `sun.java2d`; a stroked shape of the existing stroke fixtures is identical before and after (the fixture tests
  already pin it: run them, they must not change).
- [ ] **Step 2: Run them**: they fail.
- [ ] **Step 3: Rename** as in Task 2.
- [ ] **Step 4: Run** `--family stroke --check` (exit 0), the tests, every gate, `audit:signatures`, `coverage:record`.
- [ ] **Step 5: Commit** `core, page: the stroke library's names are plain globals (P2-T3)`.

### Task 4: decimals and undo (`java.math`, `javax.swing.undo`, `javax.swing.event`)

**Files:** `sh3djs/src/core/lib/decimal/` (2), `sh3djs/src/core/lib/undo/` (9); every consumer the scanner lists (core TS:
`UndoableEditSupport` 43, `BigDecimal` 78; page `BigDecimal` 10; tests 14 and the `swing.undo` suites); the record, the strict list,
the inventory, `sh3djs/dist/`.

**Interfaces:**
- Consumes: `--family undo --check`, `TS_NAMES`.
- Produces: the globals `BigDecimal`, `RoundingMode`, `AbstractUndoableEdit`, `CannotRedoException`, `CannotUndoException`,
  `CompoundEdit`, `UndoManager`, `UndoableEdit`, `UndoableEditSupport`, `UndoableEditEvent`, `UndoableEditListener`; after this task
  the globals `java`, `javax` and `sun` do not exist.

- [ ] **Step 1: Write the failing tests:** in the harness, `typeof java`, `typeof javax`, `typeof sun` are `"undefined"` and the eleven
  names are functions or enums; an edit made by a controller (`HomeController`'s undo support) still answers
  `implementsInterface(edit, "javax.swing.undo.UndoableEdit")` and is undone by `UndoManager`; in the e2e smoke spec, the same three
  `typeof` checks in the editor's page after it has started.
- [ ] **Step 2: Run them**: they fail.
- [ ] **Step 3: Rename** as in Task 2; `BigDecimal`'s wire tag string in `IncrementalHomeRecorder.js` stays (Global Constraints).
- [ ] **Step 4: Run** `node bin/lib/java-names.mjs --family all --check` (exit 0), the tests, every gate, `audit:signatures`,
  `coverage:record`.
- [ ] **Step 5: Commit** `core, page: the decimal and undo libraries' names are plain globals; no java, javax or sun global (P2-T4)`.

### Task 5: the gates refuse a new `java.*` reference; the docs

**Files:** `bin/check-build` (runs `node bin/lib/java-names.mjs --family all --check` on its copy), `bin/lib/strict-check.mjs` (the
idiom table refuses a `java.`/`javax.`/`sun.` code reference in a listed file, read through `javaNameReferences`),
`tests/unit/strict-check.test.mjs`, the check-build test if one covers its steps; `docs/REFACTOR.md`, `docs/TESTING.md`,
`docs/TYPING.md`, `docs/AUDIT.md`, `docs/FORK.md`, `docs/FEATURES.md`, `docs/FEASIBILITY.md`, `docs/PAGE-WAVE.md` (regenerated with
`node bin/lib/measure-page.mjs all`).

- [ ] **Step 1: Write the failing tests:** `strict-check` reports `java.awt.geom.Area` in code of a listed scratch file as an idiom and
  does not report it in a comment or a `__class` string; `check-build` fails on a scratch copy holding one page reference
  `java.awt.geom.Area` (or, if check-build has no test harness, a test of the function it calls).
- [ ] **Step 2: Run them**: they fail; implement; they pass.
- [ ] **Step 3: Docs:** every mention that names our code uses the new names (the survey counted `java.awt.geom` 30 mentions in 9
  docs, `javax.swing.undo` 22 in 4, `java.math.BigDecimal` 17 in 6, `sun.awt` 14 in 3); a mention that names the Java class (a port's
  origin, a test's reference, a dated ruling's history) keeps it. Dated rulings and defect entries are history: they are not rewritten.
- [ ] **Step 4:** every gate.
- [ ] **Step 5: Commit** `tools, docs: the gates refuse a java.* reference; the docs name the plain globals (P2-T5)`.

### Task 6: close, final review and its fix wave

**Files:** `docs/REFACTOR.md` (the plan's closing account with measured numbers; the carry list: what P3 inherits), `CLAUDE.md`
(Status: one sentence for plan 2), `README.md` (status line; the opening work-in-progress note stays).

- [ ] **Step 1:** An independent review of the whole plan's diff (opus), with this plan, the spec and the Review Focus.
- [ ] **Step 2:** One fix wave, then a re-review of the fixes.
- [ ] **Step 3:** The docs above, figures measured after the last fix. Every gate.
- [ ] **Step 4: Commit** `docs: the page-code wave, plan 2, done`.
