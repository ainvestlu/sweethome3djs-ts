# Step 1d, plan 1: refactor tooling and the small model classes

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build what the three-stage rule needs (the set-aside checker, the audit's understanding of refactored overloads,
the strict list, the golden round-trip oracle), then take the small model classes through cover → remove leftovers →
rewrite.

**Architecture:** Node-only dev tooling in `bin/lib/` beside `coverage-record.mjs` and `java-signatures.mjs`, using the
pinned `typescript` compiler API and c8's JSON report; the core stays ES5 global script built by `bin/build`. Each class
moves through its stages in separate commits, every commit passing every gate.

**Tech Stack:** Node 24, node:test, c8 12.0.0, typescript 5.9.3 (compiler API), esbuild 0.25.12, Playwright 1.63.0.

**Spec:** `docs/superpowers/specs/2026-11-23-model-refactor-design.md` (read it first; its "The rule, changed" section is
binding). Background: `docs/TESTING.md`, `docs/AUDIT.md`, `docs/TYPING.md`, `CLAUDE.md`.

## Global Constraints

- Repo `<repo>`, branch `main`, no remote, never push. Commit with
  `git -c user.name="AInvest" -c user.email="197125361+ainvestlu@users.noreply.github.com" commit`, message ending with
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Gates before every commit: `npm test`, `bin/build` (commit `sh3djs/dist/` with the sources), `bin/check-build`,
  `npm run e2e` (9 tests today, plus any added). Never `npx playwright install`. No Docker. Never deploy `dev/`.
- npm versions exact (`--save-exact`); no new dependency unless a task names it.
- Expected values in unit tests come from the Java at bb90e71 (`git show bb90e71:sh3d/src/...`) or upstream's JUnit, cited
  file:line; `@Replace` bodies are tested as written, citing the adapter. Tests never patch the core; browser stubs only in
  `tests/unit/support/browser-stubs.mjs`, named in the test that relies on them.
- A core edit regenerates the inventory (`npm run audit:signatures`) and the coverage record (`npm run coverage:record`)
  in the same commit; the typing ratchet `sh3djs/typing-debt.json` equals the new counts in the same commit.
- No `@ts-ignore`, `@ts-nocheck`, `@ts-expect-error`; no `any` in a finished (stage 3) file.
- Stage rule per file (spec): stage 1 = lines 100 %, functions 100 %, branches covered + set aside = total; stage 2 = 100 %
  of all three, nothing set aside, every stage-1 test unchanged and passing; stage 3 = still 100 % / 100 % / 100 %, no
  `any`, no strict error, file in the strict list.
- Behaviour unchanged: every kept Java shape stays callable (used or not); golden round-trip files unchanged; `.sh3x`
  format unchanged.
- The core targets ES5 (the hand-written JS calls constructors with `.call(this, …)`); the build stays non-strict.
- Defects found: failing test citing the Java, minimal fix, a line in `docs/FORK.md` "Defects fixed after the conversion"
  (continue its numbering). At most 15 in this plan; above that, stop and report.
- Keep every licence header and `@author` line.

## Forms a refactored overload family may take (stage 2; binding for Tasks 2 and 5-10)

1. **Telescoping** (each shorter Java shape delegates to a longer one with fixed defaults): one TypeScript signature with
   optional parameters carrying those defaults.
2. **Runtime-distinguishable** (shapes differ by arity or by an argument whose kind a `typeof`, `instanceof` or `== null`
   test tells apart): TypeScript overload signatures, one per kept Java shape in Java order, then an implementation whose
   body starts with an `if` / `else if` / `else` chain testing one parameter (or `arguments.length`), the last branch a plain
   `else` (no `throw`).
3. **Not distinguishable at run time** (for example a `float` and an enum, both numbers in TypeScript): separate methods.
   The Java name stays on the shape with the most live callers; each other shape is named `<javaName>With<ParamName>`
   after its first Java parameter whose type differs (`deriveStyleWithFontSize`). Constructors in this case get static
   factories named the same way (none expected in this plan).
- Every TypeScript member whose name, parameter list or form differs from JSweet's output carries a TSDoc tag per Java shape
  it implements: `@java <Java signature as the inventory writes it>` (for example `@java deriveStyle(float)`).
- The JSweet mangled methods (`deriveStyle$float`, …) go; callers are renamed in the same commit (a rename and nothing else).

## Review Focus

1. A hand-written JS caller (`sh3djs/src/*.js`) of a renamed or collapsed shape left on the old name throws only in the
   browser. Pinned by Task 2's test that a live JS call to a removed mangled name is reported as a defect, and by the audit
   reporting no live defect after every stage-2 commit.
2. A field initializer that replaces a guard overwrites a value a superclass constructor set through an overridable method.
   Pinned per class in Tasks 5-10: the stage-2 report states, for each class with a superclass, whether any superclass
   constructor calls an overridable method, and a test constructs each subclass and checks the fields the guards defaulted.
3. A JS subclass made with `X.call(this, …)` (`HomeRecorder`, `TexturesCatalog`) stops getting its fields once the
   constructor changes shape. Pinned in Tasks 5 and 10: a test builds a subclass the way the page does
   (`function S() { X.call(this); }`, `S.prototype = Object.create(X.prototype)`) and checks the inherited state.
4. `null` passed where Java takes an object (`new SelectionEvent(source, null)`, a `null` texture) stops being accepted
   once the dispatch tests go. Pinned per class: for each object parameter Java allows to be null, a test passes `null` and
   checks the Java result.
5. A home saved before the refactor no longer reads or writes the same. Pinned by Task 4's golden round trip, run by
   `npm test` after every commit.

---

### Task 1: The set-aside checker and the extended coverage record

**Files:**
- Create: `bin/lib/set-aside.mjs`, `tests/unit/set-aside.test.mjs`, `bin/lib/refactor-status.mjs`
- Modify: `.c8rc.json` (add the `json` reporter: `.coverage/coverage-final.json`), `bin/lib/coverage-record.mjs`,
  `tests/unit/coverage-record.test.mjs`, `tests/unit/core/coverage.json`, `package.json` (script
  `"refactor:status": "node bin/lib/refactor-status.mjs"`), `docs/TESTING.md`, `CLAUDE.md`

**Interfaces:**
- Produces: `classifyUncovered(sourceText: string, fileName: string, fileCoverage: IstanbulFileCoverage): SetAside` where
  `SetAside = { branches: { fieldDefault: number, dispatch: number, lazyStatic: number, overloadThrow: number },
  lines: number, functions: number, items: Array<{ metric: 'branch'|'line'|'function', kind: 'fieldDefault'|'dispatch'|
  'lazyStatic'|'overloadThrow', line: number, column: number }> }` (counts are of uncovered items only; `items` sorted by
  line, column). `IstanbulFileCoverage` is one entry of c8's `coverage-final.json` (`statementMap`, `s`, `fnMap`, `f`,
  `branchMap`, `b`), whose locations are in `.ts` coordinates (1-based lines, 0-based columns; clamp a column of -1 to 0).
- Record entry per file becomes `{ lines, branches, functions, setAside: { branches: {fieldDefault, dispatch, lazyStatic,
  overloadThrow}, lines, functions } }`; `recordFromSummary(summary, root, finalCoverage)` fills `setAside` from
  `classifyUncovered`.
- `stageOf(entry): 0|1|2` (0: below stage 1; 1: every metric covered + set aside = total, something set aside; 2: 100 % of
  all three, nothing set aside). Task 3 adds stage 3.

The four shapes (on the syntax tree of the `.ts` file; a coverage item is set aside only when its whole range lies inside):
- **fieldDefault:** the `thenStatement` of an `IfStatement` with no `else`, inside a `ConstructorDeclaration`, whose
  condition is `this.<id> === undefined` and whose then-block is exactly one statement `this.<id> = <expr>;` (same `<id>`).
- **dispatch:** the condition of an `IfStatement` of a dispatch chain (`if` / `else if` … ending in `else throw new
  Error('invalid overload')`, the shape `dispatcherOf` in `bin/lib/java-signatures.mjs` recognises; reuse it, export it),
  never a range that reaches into a branch body.
- **overloadThrow:** that final `else throw …` (c8 reports its range from the closing `}` before `else`).
- **lazyStatic:** the body of a `static` method whose name ends in `_$LI$`, and that method itself as a function.
- Lines and functions: an uncovered statement or function inside one of the four ranges is set aside with that kind;
  nothing else is.

- [ ] **Step 1: Write the failing tests** in `tests/unit/set-aside.test.mjs`: per shape, a small TypeScript source and a
  hand-made `IstanbulFileCoverage` with the shape's range uncovered → counted with that kind; near misses counted as real
  (not set aside): a guard with an `else`; a guard in a method, not a constructor; a guard assigning a different field; a
  guard whose then-block has two statements; an `if` chain ending in `throw new Error('other')`; a range covering a
  dispatch branch's body; a non-static `x_$LI$`; an uncovered statement outside all shapes. Plus one test on the real tree:
  `classifyUncovered` on `sh3djs/src/core/model/Baseboard.ts` with this run's coverage sets aside the four guard branches
  of lines 73-76, the dispatch operands of lines 41 and 54 and the throw of line 77, and keeps lines 51, 92 and 94 and
  `hashCode` as real.
- [ ] **Step 2:** `node --test tests/unit/set-aside.test.mjs` fails (module missing).
- [ ] **Step 3:** Implement `bin/lib/set-aside.mjs`; extend `coverage-record.mjs` (`recordProblems` validates `setAside`
  exactly: keys, non-negative integers, set-aside + covered ≤ total per metric; `compareProblems` compares it; `--write`
  writes it); `dropProblems` unchanged (it compares covered counts). Update `tests/unit/coverage-record.test.mjs` for the
  new key (a malformed or missing `setAside` fails).
- [ ] **Step 4:** `bin/lib/refactor-status.mjs`: reads the record; prints, for each `sh3djs/src/core/model/*.ts`, its stage
  and the per-metric numbers; `--file <path>` lists that file's set-aside items (`line:column kind metric`). Exit 0.
- [ ] **Step 5:** `npm run coverage:record`, `npm test`; check that the model totals of set-aside branches are in the
  region measured for the spec (fieldDefault ≈ 2,196, dispatch ≈ 689, lazyStatic ≈ 105, overloadThrow ≈ 47 over
  `model/`); report the exact numbers and explain any large gap before going on.
- [ ] **Step 6:** Docs: `docs/TESTING.md` gets a section "Refactoring a class: the three stages" (the rule in the spec's
  words, the four shapes, `npm run refactor:status`, the record's `setAside`); `CLAUDE.md` replaces the 100 %-before-
  refactoring sentence with the three-stage rule and points to that section.
- [ ] **Step 7:** Gates, then commit `feat(refactor): set-aside checker and stage status in the coverage record`.

### Task 2: The audit understands refactored overload families

**Files:**
- Modify: `bin/lib/java-signatures.mjs`, `tests/unit/java-signatures.test.mjs`, `docs/AUDIT.md`

**Interfaces:**
- Consumes: the three forms and the `@java` tag (section above).
- Produces: the inventory maps each kept Java shape onto (a) a JSweet dispatcher branch as today, (b) a plain signature
  whose required/optional parameter counts admit the Java arity and whose declared parameter types accept the Java types,
  (c) a TypeScript overload signature whose parameter types match, or (d) a member carrying `@java <that shape>`; `@java`
  wins when present, and a `@java` naming a shape the inventory does not have is a diagnostic that fails `--check`. Call
  sites resolve the same way: TypeScript calls through the checker's resolved signature, JS calls through the existing
  evaluator run on the form-2 `if`/`else` chain (recognised as a dispatcher only in a function that has overload signatures)
  or against the plain signature's arity. A call to a member that no longer exists (a removed mangled name) is a `call`
  defect.

- [ ] **Step 1: Write the failing tests** with fixture TypeScript/JS pairs in `tests/unit/java-signatures.test.mjs`: a
  telescoping family collapsed to optional parameters (each Java shape `tested`-mappable, calls of 1, 2, 3 arguments
  matched, a call with too many arguments a defect); a form-2 family with overload signatures (calls matched by type and by
  arity; a JS call with an argument kind no branch takes a defect); a form-3 split with `@java` tags (each Java shape mapped
  to its named method); a `@java` tag naming an unknown shape (diagnostic); a JS call to `x.deriveStyle$float(…)` after the
  method is gone (live defect).
- [ ] **Step 2:** the new tests fail.
- [ ] **Step 3:** Implement. On today's tree `npm run audit:signatures` must leave `tests/unit/core/java-signatures.json`
  byte-identical (nothing is refactored yet); `node bin/lib/java-signatures.mjs --check` passes.
- [ ] **Step 4:** `docs/AUDIT.md`: the three forms, `@java`, how calls resolve against each.
- [ ] **Step 5:** Gates, then commit `feat(audit): map Java shapes onto refactored overload families`.

### Task 3: The strict list

**Files:**
- Create: `bin/lib/strict-check.mjs`, `tests/unit/strict-check.test.mjs`, `sh3djs/strict-files.json` (`[]`)
- Modify: `bin/check-build` (run `--check` on the copy and `--history` against the repo, like the allowlist check),
  `bin/lib/refactor-status.mjs` (stage 3 = stage 2 and in the list), `docs/TYPING.md`

**Interfaces:**
- Produces: `strictProblems(root, files: string[]): string[]` (a separate `--noEmit --strict` program over
  `sh3djs/tsconfig.core.json`'s files with `types: []`, keeping only diagnostics whose file is listed; each one a problem
  `path:line:col TSxxxx message`); `listProblems(list, coreFiles)` (sorted, unique, every entry an existing core `.ts` file);
  `historyProblems(repo, list)` (every path in any committed version of the list is still in it, unless the file was
  deleted from the core).

- [ ] **Step 1: Failing tests:** a fixture tree with one listed file holding an implicit `any` → one problem naming it; an
  unlisted file with errors → none; an unsorted or unknown entry → a list problem; a path present in an earlier committed
  list and missing now → a history problem (use a temporary git repo in the test).
- [ ] **Step 2:** they fail.
- [ ] **Step 3:** Implement; wire into `bin/check-build` after the typing ratchet; `npm run refactor:status` shows stage 3.
- [ ] **Step 4:** `docs/TYPING.md`: the strict list, how a file joins it (its stage 3 commit), that it never leaves.
- [ ] **Step 5:** Gates, then commit `feat(typing): strict list of finished core files`.

### Task 4: The golden round-trip oracle

**Files:**
- Create: `tests/unit/core/golden/homes.mjs` (builds the homes), `tests/unit/core/golden/roundtrip.test.mjs`,
  `tests/unit/core/golden/*.xml`, `bin/lib/golden.mjs` (writes the golden files), the e2e fixture's `Home.xml` extracted to
  `tests/unit/core/golden/casa-fixture.home.xml`
- Modify: `package.json` (script `"golden:write": "node bin/lib/golden.mjs"`), `docs/TESTING.md`

**Interfaces:**
- Produces: `buildGoldenHomes(page): Array<{ name: string, home: Home }>`; `exportHomeXml(page, home): string` (the
  `HomeXMLExporter().writeElement` output, as in `tests/unit/core/io/HomeXMLExporter.test.mjs`); `readHomeXml(page, xml):
  Home` (as `tests/unit/core/io/HomeXMLHandler.test.mjs` parses).

- [ ] **Step 1:** `homes.mjs`: a handful of homes that together contain every element the Java `HomeXMLExporter` writes,
  listed in the test as a constant with HXE (bb90e71) citations, each element with its optional attributes set to
  non-default values where the model allows (levels, walls with both sides' textures and baseboards, rooms, polylines,
  dimension lines, labels with styles, furniture of each kind including a group, door/window with sashes, light with light
  sources, shelf unit, compass, cameras and stored cameras, environment, print, background image, properties). Ids are
  given explicitly where a constructor takes one; the rest come from a seeded `crypto.randomUUID` stub (a browser API, in
  `browser-stubs.mjs`, named in the test); camera times are set explicitly.
- [ ] **Step 2:** `roundtrip.test.mjs`: for each home and for the fixture, export and compare with
  `golden/<name>.xml` byte for byte; read the golden file back and export again: equal to `golden/<name>.reread.xml`, which
  is committed only where the re-export differs from the original (otherwise the test compares with `<name>.xml`); a test
  asserts that every element name of the constant appears in some golden file. Run: fails (no golden files).
- [ ] **Step 3:** `bin/lib/golden.mjs` writes the files from the current tree; it refuses to replace an existing file unless
  given `--replace "<docs/FORK.md defect number>"`, and prints which files changed.
- [ ] **Step 4:** `npm run golden:write`, `npm test` passes, `npm run coverage:record` (the new test raises coverage).
- [ ] **Step 5:** `docs/TESTING.md` section "The golden round trip": an equivalence oracle generated at the start of Step
  1d, not Java expected values; files change only with a defect fix recorded in `docs/FORK.md`.
- [ ] **Step 6:** Gates, then commit `test(core): golden round-trip oracle of the .sh3x format`.

### Tasks 5-10: classes through the three stages (the shared procedure)

Every class task follows these steps for its files. The task text lists the files and what is particular to them.

- [ ] **Stage 1, tests:** `npm run refactor:status -- --file <path>` lists the real uncovered items; add tests in
  `tests/unit/core/model/<Class>.test.mjs` until each file is stage 1, expected values from the Java, cited. Include the
  Review Focus tests 2-4 where they apply. `npm run coverage:record`, gates, commit `test(core): <classes> to stage 1`.
- [ ] **Stage 2, leftovers:** remove the four shapes (spec "Removing the leftovers"; overload families in the forms above,
  with `@java` tags); rename callers of removed mangled names in `sh3djs/src/core/**` and `sh3djs/src/*.js`; stage-1 tests
  unchanged. `npm run audit:signatures`, `npm run coverage:record`, update `sh3djs/typing-debt.json`, `bin/build`, gates
  (the files at stage 2, audit with no live defect, golden unchanged), commit `refactor(core): <classes> stage 2, conversion
  leftovers removed`. The report states per class which guards became initializers and why that is safe (Review Focus 2).
- [ ] **Stage 3, rewrite:** the spec's "The rewrite": no `any`, strict-clean, plain TypeScript, duplicates merged, TSDoc
  kept and shortened; add the files to `sh3djs/strict-files.json`. Same regeneration and gates (stage 3), commit
  `refactor(core): <classes> rewritten`. Note in `docs/REFACTOR.md` (Task 5 creates it: one row per model file, columns
  file, lines and `any` at 197aa6d, lines and `any` now, stage) the new numbers.

### Task 5: Recorder exceptions and `HomeRecorder`

Files: `RecorderException`, `DamagedHomeRecorderException`, `InterruptedRecorderException`,
`NotEnoughSpaceRecorderException`, `IllegalHomonymException`, `HomeRecorder` (all `sh3djs/src/core/model/`).
- Keep the `Object.setPrototypeOf` after `super()` and the kept cause (Step 1c fix; ES5 `extends Error`).
- `HomeRecorder` is subclassed by the page with `.call(this)` (`IncrementalHomeRecorder.js`, `DirectHomeRecorder.js`):
  Review Focus 3 test.
- Creates `docs/REFACTOR.md` (all 62 model files, baseline numbers from 197aa6d: `git show 197aa6d:<path> | wc -l` and the
  `any` count rule of `bin/lib/count-any.mjs`).

### Task 6: Events and listeners

Files: `SelectionEvent`, `SelectionListener`, `CollectionEvent`, `CollectionListener`, `CollectionChangeSupport`.
- `CollectionEvent(Object,Object,Type)` / `(Object,Object,int,Type)` and `fireCollectionChanged(Object,Type)` /
  `(Object,int,Type)`: the enum and the `int` are both numbers, so form 2 on `arguments.length` (or the trailing parameter
  being `undefined`), not on `typeof`.
- `SelectionEvent(Object,List)` / `(Object,List,List)`: telescoping (form 1) if the Java delegates with a default, else form 2
  on arity.

### Task 7: Small value classes and interfaces

Files: `AspectRatio`, `Transformation`, `BoxBounds`, `Sash`, `HomeDescriptor`, `LightSource`, `Content`, `Selectable`,
`Elevatable`, `Library`, `CatalogItem`, `TextureImage`.
- `AspectRatio` is a JSweet enum with a wrapper class (`AspectRatio["_$wrappers"]`, read by `HomeEnvironment`,
  `VideoController`, `AbstractPhotoController` since Step 1c): its wrapper's `name()`, `ordinal()`, `compareTo` are Java
  enum API, tested against Java enum semantics; the wrapper mechanism itself stays (its readers are outside this batch).
- Interfaces get real types only (their implementers are other classes, later batches); a type that would force an
  implementer change in another batch's file stays as it is, noted in the report.

### Task 8: `TextStyle`

- `deriveStyle(String)` / `(float)` / `(TextStyle.Alignment)`: float and enum are both numbers, so form 3:
  `deriveStyle(fontName)` keeps the Java name (live callers: `DimensionLine3D.js`, `LabelController`),
  `deriveStyleWithFontSize`, `deriveStyleWithAlignment`. Rename the callers in `LabelController.ts`,
  `DimensionLineController.ts`, `PlanComponent.js` (and its comment at line 3383) and any other the audit lists; update
  `docs/TESTING.md`'s advice that page code must call `deriveStyle$float`.
- Constructors `TextStyle(float)`, `(float,boolean,boolean)`, `(String,float,boolean,boolean)`,
  `(String,float,boolean,boolean,Alignment)` and the private cached variant: form 2 on `typeof` of the first argument.
- The `textStylesCache` lazy static and its `getInstance`-style use: plain static initializer if `tsconfig.core.json`'s order
  allows (spec).

### Task 9: `Baseboard`

- The `cached` flag and `baseboardsCache` (lines 51, 92-96) and `hashCode` are real logic: covered in stage 1.
- `Baseboard(float,float,Integer,HomeTexture)` and the private cached shape: form 1 or 2 by what the Java does.

### Task 10: The texture catalogue

Files: `PatternsCatalog`, `TexturesCatalog`, `TexturesCategory`, `CatalogTexture`.
- `PatternsCatalog.getPattern(int)` / `getPattern(String)`: form 2 on `typeof`.
- `CatalogTexture`'s four shapes differ at the second argument (`Content` vs `String`): form 2 on that argument; keep the
  Step 1c search fix (the punctuation regex and `getCollationKey` comparator) as it is.
- `TexturesCatalog` is subclassed by the page with `.call(this)` (`DefaultTexturesCatalog.js`): Review Focus 3 test.

### Task 11: Close the plan

- [ ] `docs/REFACTOR.md` numbers final for this batch; `CLAUDE.md` status line ("Step 1d in progress: plan 1 done");
  `docs/FORK.md` defect index if any were fixed.
- [ ] All gates on a clean tree; commit `docs: step 1d plan 1 done`.
