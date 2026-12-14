# The page-code wave, plan 3: the bridges in TypeScript, their plain names, and `LengthUnit`

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn `sh3djs/src/core.js` (3 966 lines, the Java bridges `core.min.js` ships) into strict TypeScript files of a new
bridges project, renaming its Java-style helpers to plain TypeScript names across the core, the page, the tests and the tools; then
convert its first page consumer, `LengthUnit`, fixing the float and rounding items the core waves carried for it (43, 61, 72, 73).

**Architecture:** `core.min.js` gets its own project (ruling P1-F, carry item 77): `sh3djs/tsconfig.bridges.json` compiles
`sh3djs/src/bridges/*.ts` into the script that loads first; `tsconfig.logic.json` references it, and the bridges' declarations leave
`types/sweethome3djs.d.ts` as each family converts. The bridges move family by family, leaves first; while `core.js` still holds the
later families, `core.min.js` is the compiled bridges followed by what is left of `core.js`, as `sweethome3d.min.js` is the logic
project followed by the page JavaScript. Each family task converts and renames together, complete across every consumer, so every gate
passes after each merge: `tsc` proves the TypeScript references, the scanner of Task 1 the JavaScript and the tests, and a renamed
global no longer exists, so a missed reference throws a `ReferenceError`.

**Tech Stack:** Node 24, node:test, c8 12.0.0, typescript 5.9.3 (compiler API and language service), esbuild 0.25.12, Playwright
1.63.0, PHP (dev harness only), OpenJDK 21.0.13 (expected values only).

**Spec:** `docs/superpowers/specs/2026-12-12-editor-conversion-design.md`, section 8 and its dated note of 2026-12-13 (the user's
decision: the wave renames the Java names, the `java.lang`-style helpers of `core.js` and the Java-style names the page calls, to
plain TypeScript names; the Java-pinned tests keep naming the Java class they are checked against). Survey (measured at 2ee1153, not
tracked): `.superpowers/sdd/page-code-survey/survey.md`, sections 3.3-3.4, 5.2 and 6; its counts are repeated where a task needs them.
Base: `main` after plan 2's close commit (`docs: the page-code wave, plan 2, done`).

**Scope.** The survey's P3 (core.js, Triangulator, LengthUnit, URLContent + CoreTools, graphics2d, ResourceAction, TextureManager:
about 10 400 lines, three new projects) does not fit one plan of 6-10 tasks: `core.js` alone is five conversion tasks, because its
renames reach 1 963 references in five areas. This plan takes `core.js` and `LengthUnit`; **P3b** takes `Triangulator`
(`triangulator.min.js`, its own project; it needs the oracle decision of survey risk R5, as Java3D is absent), `URLContent`
(`recorderworker.min.js`, the worker project shared with the page, item 77a), `CoreTools` (its cycle with `URLContent`), `graphics2d`
(`graphics2d.min.js`, the first view-type project, ruling P1-B), `ResourceAction` (extends `graphics2d`'s `AbstractAction`) and
`TextureManager`. Ruling P3-J.

## Global Constraints

- **Repo and commits.** `<repo>`, branch `main`, no remote: never push, never amend. Commit with
  `git -c user.name="AInvest" -c user.email="197125361+ainvestlu@users.noreply.github.com" commit`, each message ending with exactly
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Counts in messages are measured, after the run.
- **Gates before every commit:** `timeout 1500 npm test`; `bin/build` then `bin/check-build`; `node bin/lib/strict-check.mjs --check`;
  `timeout 900 npm run e2e` when `sh3djs/dist`, `dev/` or page code changes (every task but Task 1); `npm run audit:signatures` and
  `npm run coverage:record` with every core, bridge or page-TS edit (the record in the same commit as the test change); `--allow-drop`
  only with its measured reason; `grep -c '^## Next: carried from the viewcontroller wave' docs/REFACTOR.md` prints 1.
  No Docker, never `npx playwright install`, never deploy `dev/`, no new dependency.
- **Converted files** (bridges and page) meet the core's bar from birth: on `sh3djs/strict-files.json`, `tsc --strict` clean, no `any`,
  no JSweet idiom, the audit pass's one style, the page bans of P1-T2-1, and 100/100/100 in the coverage record (apart from `emitted`).
  Each keeps its upstream header under the line of P1-T1-7 (`Converted from Sweet Home 3D JS 7.5.2's core.js on <date>, ...`).
- **Expected values** come from the JDK class a bridge stands for (`java.lang.Float`, `java.text.DecimalFormat`, ...) printed by
  OpenJDK 21, or from the Java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/LengthUnit.java`), cited as
  `docs/TESTING.md` "Expected values" says; never from what our code returns. Fixtures are printed once by the uncommitted OpenJDK
  harness and committed with their `#` program lines.
- **Java identities stay Java** (P2-B): every `__class`, `__interfaces` and `__classes` string (the bridges' own:
  `"java.lang.IllegalArgumentException"`, ...), every expected Java class name in a test, every `#` Java program, every `@java` line,
  and every test's file name and title that names the Java class it pins (`Float.test.mjs`, "Float.toString prints ...") keep their
  Java text. A comment citing the Java source keeps the Java name; a comment naming our code uses the new name.
- **Page JavaScript not yet converted** is edited only to rename references (and Task 7's `application` lists).
- **Upstream text** (licences, catalogues, `localization*.json`, `sh3djs/resources/`) is never edited.
- **Behaviour does not change** except by a numbered defect: a failing test citing the reference, the fix, a `docs/FORK.md` section and
  index row; numbering from **603** (602 is the highest used); tag `(P3-Tn, defect N)`.
- **Rulings** named `P3-T<task>-<n>`, each with its cost if wrong, under the column-0 heading `## The page-code wave, plan 3` that
  Task 1 creates in `docs/REFACTOR.md` (inserted before `## Next: carried from the viewcontroller wave`). Inherited: P1-A to P1-F (global
  scripts, ES5, `outFile`; no `"use strict"` emit; each page file converts into the bundle it ships in), P2-A to P2-D. The user's
  standing preference: the cleanest code, no dead code.
- **Workers:** implementers on sonnet, reviewers on opus; each task in a worktree under the scratchpad (node_modules symlinked), merged
  into `main` one at a time; e2e port 127.0.0.1:8295 (if busy, wait; never kill another process). /tmp is RAM-backed: keep scratch
  small. Every long command under `timeout`; never a `while pgrep -f` loop. A rewriting script used for a rename lives in scratch.

## Rulings made writing this plan (each can be undone)

- **P3-A, the names.** Four rules, applied mechanically; the table below is their whole result (Task 1 commits it as data).
  1. A namespace of static helpers is named by the plural of what it works on, the convention `Arrays`, `Objects` and `Collections`
     already follow (they keep their names). Java's wrapper names (`Float`, `Integer`) name a type with instances that does not exist here.
  2. A class whose instances the code holds keeps its Java simple name, as P2-A did for the libraries (`DecimalFormat`, `TimeZone`,
     `StringBuilder`, `PropertyChangeSupport`, `Collator`, `Currency`), except: an exception class takes JavaScript's `Error` suffix
     (they are `Error`s), and a name carrying `Java` drops it.
  3. A patch of a browser built-in becomes a namespace of rule 1, or the built-in itself where it gives the same results.
  4. Members keep their names (they name the Java method whose semantics they keep), except where a member moves namespace.

  | Today | Plain name | Today | Plain name |
  |---|---|---|---|
  | `javaException(...)` | `errorClass(...)` | `Float` | `Floats` |
  | `IllegalArgumentException` and the other 10 bridged exceptions (`IllegalState`, `UnsupportedOperation`, `NoSuchElement`, `IndexOutOfBounds`, `Arithmetic`, `NumberFormat`, `EmptyStack`, `ConcurrentModification`, `ClassCast`, `Parse`) | the same stem + `Error` (`IllegalArgumentError`, ..., `ParseError`) | `Double`, `Integer`, `Long` | `Doubles`, `Ints`, `Longs` |
  | `JavaString` | `Strings` | `parseJavaInteger(t, r, min, max)` | `Ints.parseInRange(t, r, min, max)` |
  | `characterDigit(c, r)`, `characterDigit.isDecimal(c)` | `Chars.digit(c, r)`, `Chars.isDecimal(c)` | `Boolean.unbox` | `Booleans.unbox` |
  | `Enum` | `Enums` | `Math.toDegrees`, `Math.toRadians` | `Angles.toDegrees`, `Angles.toRadians` |
  | `System.arraycopy` | `Arrays.arraycopy` | `Math.roundToInt`, `roundToLong`, `roundToLongAsInt` | `Rounding.roundToInt`, ... |
  | `System.identityHashCode` | `Objects.identityHashCode` | `Math.signum` | `Math.sign` (ES2015; same result for ±0, NaN, ±∞) |
  | `Locale`, `UUID`, `KeyStroke` | `Locales`, `Uuids`, `KeyStrokes` | `Path2DFloat` | `FloatPaths` (P3-E) |
  | `JavaHashMapKeys`, `JavaKeySet`, `JavaKeyIterator` | `HashMapKeys`, `HashMapKeySet`, `HashMapKeyIterator` | `toLocaleStringUniversal`, `parseLocalizedNumber` | not global: private to `DecimalFormat.ts` |

  Kept, converted: `Objects`, `Arrays`, `Collections`, `StringBuilder`, `StringWriter`, `Currency`, `EventObject`,
  `PropertyChangeEvent`, `PropertyChangeListenerProxy`, `PropertyChangeSupport`, `TimeZone`, `Collator`, `Format`, `ParsePosition`,
  `NumberFormat`, `DecimalFormat`, `IntegerFormat`, `CurrencyFormat`. Plan 2's text listed `Objects`, `DecimalFormat` and the page's
  `Graphics2D`/`Font` among names to rename; rules 1 and 2 keep them. Cost if wrong: a second rename, compiler-checked once the files
  are TypeScript (the expensive half of any rename, the untyped page, shrinks with every plan). The library ports keep P2-A's names and
  the core's own exceptions (`RecorderException`, `IllegalHomonymException`) are Sweet Home 3D's, so two suffixes coexist:
  `IllegalArgumentError` beside `CannotUndoException`; cost: none at run time.
- **P3-B, the bridges project.** `sh3djs/tsconfig.bridges.json` (`composite`, `declaration`, target ES5, `types: []`, no strict emit, as
  the logic project) lists `sh3djs/src/bridges/*.ts` in load order; `tsconfig.logic.json` gets `references` to it. One file per global
  of the table, named after it, except the exceptions, which share `bridges/Errors.ts` with `errorClass` (each is one statement). Until
  Task 6 deletes `core.js`, `core.min.js` = compiled bridges + `core.js`; `bin/build` and the harness compile through scratch configs that
  extend the committed ones (outFile and reference rewritten into the scratch), so nothing is written in the repo. `core.min.js` stays
  the first script, pure ASCII, and its licence header keeps its bytes (taken from `Errors.ts`'s kept upstream header, the added line
  skipped). DOM-reading bridges (`Locales`, `Uuids`, `KeyStrokes`) stay in it and are unit-tested under the harness's stubs: no view
  project for `core.min.js`. Cost if wrong: a later fold of `core.min.js` into `sweethome3d.min.js` moves files, not code.
- **P3-C, leaves first.** A bridge file reads only bridges converted before it and built-ins: the bridges project cannot list
  `sweethome3djs.d.ts`, which declares core types. Families, one task each: errors → text and runtime → numbers → maps, events, time
  and collation → formats (measured dependencies of `core.js`: `Float` reads `JavaString.trim` and `characterDigit`;
  `PropertyChangeSupport` reads `JavaHashMapKeys`; the formats read `ParsePosition`, `Locale`, `Currency`). Cost: none found.
- **P3-D, how a rename is made and proven.** TypeScript (core, bridges, `ShapeTools.ts`) by the language service's
  `findRenameLocations` over both projects, then `tsc`; the page JavaScript and the tests by the scanner's list (Task 1); `bin/lib/` and
  `tests/` code by the same list. After each family, every old global is absent from the harness's global object and from the started
  editor (`Reflect.get(page, "Float") === undefined`). The survey measured 745 references in core TS, 53 in the d.ts, 479 inside
  `core.js`, 128 in page JS and 558 in tests. Cost if wrong: a reference in a string of code (a child-process script of a test) is not
  code to the scanner; its `--strings` list is the worklist.
- **P3-E, `Path2DFloat` → `FloatPaths` moves to the logic project** (`sh3djs/src/core/lib/geom/FloatPaths.ts`, after `GeneralPath`): it
  builds `GeneralPath`s and reads `PathIterator` (logic), the only `core.js` code that reads the logic project, and the bridges project
  cannot reference the logic project (a cycle). It runs at call time only, so it may load after `core.min.js`. Cost: none.
- **P3-F, tests.** The bridges' suites stay in `tests/unit/core/` under the Java class they pin (`Float.test.mjs`, user decision); a
  new suite is named the same way; their code uses the new names. `LengthUnit`'s suite is `tests/unit/page/LengthUnit.test.mjs`.
  Cost: `tests/unit/core/` holds core and bridge suites, as today.
- **P3-G, carried items.** Item 18 (the `Collator` is ICU, not Java's `RuleBasedCollator`) stays carried: a port of Java's collation
  engine and its locale tables is a library port of the libraries waves' size, not a conversion; Task 5 converts the ICU bridge as it is
  (P4-F). Item 25 (speed of `Float.toString`) is Task 4's: an exact fast path, speed measured and recorded, not gated. Items 43, 61,
  72 and 73 are Tasks 6-7's. Item 78 (each `files` entry its own load-order part) is Task 2's: the bridges project is the first page
  project whose namespaces read one another at load. Cost if wrong (18): 52 of the 436 bundled category sorts differ, as today.
- **P3-H, the ES floor declarations.** `Map`, `WeakMap`, `Math.fround`, `Object.assign`, `BigInt` and the other ES2015+ members the code
  reads move from `sweethome3djs.d.ts` to `sh3djs/src/types/es-floor.d.ts`, listed by both projects (the one file two projects may
  list: a declaration file), declaring only what the code reads (AP-T5-17). The bridges' patches of built-ins (`Math.*`,
  `Boolean.unbox`) go by rule 3; `docs/TYPING.md` "Known limits" lists the floor per file. Cost: none.
- **P3-I, `LengthUnit` is an abstract class with seven `static readonly` instances** (Java's enum with constant bodies), keeping every
  member the core and the page call (measured in Task 7); its format classes are not globals (nested, as P2-T3-2 did) unless a page
  file or test reads them. Cost if wrong: a page read of a format class becomes a `ReferenceError` (the scanner of Task 7 lists them).
- **P3-J, scope** (above): P3b takes the other bundles' leaves. Cost: none; P3b starts from this plan's bridges with their final names.

## Review Focus

1. A renamed bridge missed on a path no test runs (the page's 128 references; e2e reaches 37 % of page functions): the scanner finds 0
   per family, and after each family the old names are absent in the harness and in the started editor (a unit test and the e2e probe
   of `smoke.spec.ts`, extended in each family task).
2. A name that only looks like a bridge: `GeomPath2D.Float`, `Point2D.Float`, `Rectangle2D.Float`/`.Double`, `Float32Array`, a test's
   local `Float`, a `"Float"` in a title: never renamed (scanner tests in Task 1; `tsc` for the core).
3. `core.min.js` during the transition: compiled bridges first, then the rest of `core.js`, which reads them at load
   (`var X = javaException(...)` until Task 2, the `Object.create(X.prototype)` chains): the load-order check per file (item 78, Task 2),
   `runtime-floor.test.mjs` (the scripts load without `BigInt` and `\p{}`), e2e start; the header bytes and ASCII (`check-build`).
4. Saved homes: every float the exporter writes through the fast path equals Java's (Task 4's 20 000-float fixture and the golden round
   trip, byte for byte); the baseline e2e "opens a home saved before the conversion".
5. Numbers the user sees: Java's half-even on the double's exact value (Task 6) changes formatted lengths and areas at ties: the
   plan-controller divergences of items 72-73 become scenarios against `java-output.txt`, and every e2e test that reads a formatted
   value passes unchanged or cites Java's value (Task 6, Step 1).

---

### Task 1: the bridge-name table, its scanner, the plan-3 rulings

**Files:**
- Create: `bin/lib/bridge-names.mjs`, `tests/unit/bridge-names.test.mjs`
- Modify: `package.json` (script `names:bridges`), `docs/REFACTOR.md` (heading `## The page-code wave, plan 3`, rulings P3-A to P3-J)

**Interfaces:**
- Produces: `BRIDGE_NAMES: { old: string, name: string, family: 'errors'|'text'|'numbers'|'events'|'formats', member?: string }[]` (P3-A's
  table: a moved member as `old: 'System.arraycopy', name: 'Arrays.arraycopy'`); `bridgeNameReferences(root, files, family?)` returning
  `{ path, line, old, kind: 'use'|'harness'|'declaration' }[]`: an identifier that names the global (not a property name, not a
  declaration or binding of a local, not shadowed), a member access or destructuring of a harness object (a binding initialised from
  `loadCore(...)` or a parameter named `page`, measured), and `X.member` for a moved member; comments, strings and templates are not code.
  `bridgeNameFiles(root)`: the scanned set of `java-names.mjs` plus `sh3djs/src/bridges/`. `bridgeNameCollisions(root)`: the plain names
  already declared by the core, the page, `lib.dom.d.ts`, `lib.webworker.d.ts`, `lib.es5.d.ts`, or Firefox's own globals.
  CLI `node bin/lib/bridge-names.mjs [--family <f>|all] [--check] [--collisions] [--strings]`.

- [ ] **Step 1: Write the failing tests** on snippets in a scratch folder: `Float.toString(x)` and `new IllegalArgumentException("m")`
  found with their lines; `GeomPath2D.Float`, `new Point2D.Float()`, `Float32Array`, `var Float = 1; Float + 1` (shadowed), a
  `// Float` comment, `"Float"` and a template are not; `page.Float.toString` and `const { Float } = loadCore()` are (`harness`);
  `System.arraycopy` is found as `System.arraycopy` and `Math.signum` as `Math.signum`; `--family numbers --check` exits 1, then 0 once
  fixed; `bridgeNameCollisions` reports none of the plain names on today's tree (if one collides, rule a replacement here, P3-T1-n).
- [ ] **Step 2: Run** `node --test tests/unit/bridge-names.test.mjs`: fail. **Step 3: Implement** with the compiler API (a program over
  each file, `checker.getSymbolAtLocation` to tell a global from a local) and the browser libs from `node_modules/typescript/lib/`.
- [ ] **Step 4: Run** the tests (pass) and the CLI over the tree; record in ruling P3-T1-1 the counts per name, family and area (core
  TS, d.ts, `core.js`, page JS, tests, tools) against the survey's 745 / 53 / 479 / 128 / 558, explaining any difference, and the
  `--strings` list.
- [ ] **Step 5:** every gate. **Commit** `tools: bridge-names, the table and scanner of the core.js bridge names (P3-T1)`.

### Task 2: the bridges project and the errors family

**Files:** Create `sh3djs/tsconfig.bridges.json`, `sh3djs/src/bridges/Errors.ts`, `sh3djs/src/types/es-floor.d.ts`. Modify
`sh3djs/src/core.js` (lines 43-170 leave), `sh3djs/tsconfig.logic.json` (`references`, the floor file), `types/sweethome3djs.d.ts`
(the exceptions, `javaException` and the floor leave), `bin/build`, `bin/lib/build-dist.mjs` (`core.min.js` and its `BUNDLE_PARTS`),
`bin/lib/load-order.mjs` (item 78), `bin/lib/core-files.mjs`, `bin/lib/strict-check.mjs`, `bin/lib/coverage-record.mjs`,
`bin/lib/count-any.mjs`, `bin/lib/refactor-status.mjs`, `bin/lib/java-signatures.mjs` (`FOREIGN_SUPERCLASSES`, its program),
`bin/lib/measure-page.mjs`, `tests/unit/support/core.mjs` (`SOURCES`), `.c8rc.json`, `tests/unit/core/runtime-floor.test.mjs`, the
tool tests, every consumer the scanner lists for `errors`, the record, the strict list, the inventory, `sh3djs/dist/`.

**Interfaces:**
- Consumes: `bridgeNameReferences`, `BRIDGE_NAMES` (Task 1).
- Produces: `projectFiles(root): { project: 'bridges'|'logic', path: string }[]` (`core-files.mjs`; `logicFiles` stays for its callers),
  `programFiles(root, project)` (the project's files after those of the projects it references, for every tool that builds a program);
  `errorClass(name: string, javaClass: string, superclasses: string[], init?: (error: BridgedError, ...args: unknown[]) => void):
  BridgedErrorConstructor`, `interface BridgedError extends Error { __classes: string[] }`, and the 11 `*Error` globals, each usable in
  `instanceof` and as a type; the harness's `loadCore()` runs the compiled bridges then `core.js` for `lib/core.min.js`.

- [ ] **Step 1: Write the failing tests:** in `tests/unit/core/ExceptionBridges.test.mjs` (names updated) a test that `errorClass` and
  the 11 `*Error` globals exist and `Reflect.get(page, "javaException")`, `Reflect.get(page, "IllegalArgumentException")` are
  undefined, and `new page.IllegalArgumentError("m")` is an `Error` whose `__classes[0]` is `"java.lang.IllegalArgumentException"`;
  `load-order.test.mjs`: two bridges files where the first reads the second's namespace at load fails naming both (item 78), and
  `core.min.js`'s parts are the compiled bridges then `src/core.js`; `strict-check.test.mjs`: a bridges file off the strict list or in no
  project is refused, `es-floor.d.ts` listed by both projects is accepted and a `.ts` listed by both is refused; a build-dist test on a scratch copy: `core.min.js`'s licence header bytes equal those at the plan's base;
  `coverage-record.test.mjs`: the record holds `sh3djs/src/bridges/Errors.ts`; the e2e probe of `smoke.spec.ts`: `javaException` and
  `IllegalArgumentException` absent, `IllegalArgumentError` a function, in the started editor.
- [ ] **Step 2: Run them**: they fail.
- [ ] **Step 3: Implement** the project and the gates per P3-B and P3-H; `Errors.ts` per P3-A; the rename per P3-D; `TS_NAMES`
  gains `java.lang.IllegalArgumentException` → `IllegalArgumentError` and `FOREIGN_SUPERCLASSES` reads it.
- [ ] **Step 4: Run** `node bin/lib/bridge-names.mjs --family errors --check` (exit 0), the tests, every gate; `Errors.ts` at 100/100/100,
  on the strict list; `npm run audit:signatures` changes TS names only (P3-T2-n states what moved).
- [ ] **Step 5: Commit** `bridges, core, page: core.min.js is built from TypeScript; the exceptions are plain Error classes (P3-T2)`.

### Task 3: the text and runtime family

**Files:** `sh3djs/src/bridges/` `Objects.ts`, `Arrays.ts`, `Collections.ts`, `Enums.ts`, `Strings.ts`, `Chars.ts`, `Booleans.ts`,
`StringBuilder.ts`, `StringWriter.ts`, `Locales.ts`, `Uuids.ts`, `KeyStrokes.ts` (from `core.js` 171-452, 596-838, 1368-1458's
`characterDigit` and `Boolean.unbox`, 3153-3181, 3674-3734, 3834-3966); `tsconfig.bridges.json`; the d.ts; every consumer the scanner
lists for `text`; the record, the strict list, `sh3djs/dist/`.

**Interfaces:**
- Produces: the globals of the `text` family (P3-A) with their members unchanged; `Arrays.arraycopy(src, srcOff, dst, dstOff, size):
  void`, `Objects.identityHashCode(value: object): number`, `Chars.digit(c: string, radix: number): number`,
  `Chars.isDecimal(c: string): boolean` (lazy `\p{Nd}` RegExp, as today), `Booleans.unbox(value: boolean | null, because: string): boolean`.
  After this task `System`, `JavaString`, `Enum`, `characterDigit`, `Locale`, `UUID`, `KeyStroke` and `Boolean.unbox` do not exist.

- [ ] **Step 1: Write the failing tests:** the suites of these bridges (`System.test.mjs`, `Objects.test.mjs`, `Arrays.test.mjs`,
  `Collections.test.mjs`, `Enum.test.mjs`, `JavaString.test.mjs`, `StringBuilder.test.mjs`) use the new names and assert the old ones
  absent, and so does the e2e probe of `smoke.spec.ts`; new tests bring each file to 100/100/100: `Locales.getDefault()` under stubs (`navigator.language` `"pt-BR"` → `"pt_BR"`,
  `"fr"` → `"fr"`, none → `null`, after `setDefault("es")` → `"es"`); `Uuids.randomUUID()` matches the version-4 pattern with and without
  `crypto.randomUUID`; `KeyStrokes.getKeyStrokeForEvent` of stubbed `keydown`/`keyup`/`keypress` events gives the text Java's
  `KeyStroke.toString()` prints for the same key and modifiers (OpenJDK 21, `tests/unit/fixtures/keystroke/java-output.txt`).
- [ ] **Step 2: Run them**: they fail. **Step 3: Convert and rename** per P3-A, P3-C and P3-D.
- [ ] **Step 4: Run** `--family text --check` (exit 0), the tests, every gate.
- [ ] **Step 5: Commit** `bridges, core, page: the text and runtime helpers are TypeScript with plain names (P3-T3)`.

### Task 4: the numbers family, and `Float.toString`'s speed (item 25)

**Files:** `sh3djs/src/bridges/` `Floats.ts`, `Doubles.ts`, `Ints.ts`, `Longs.ts`, `Currency.ts`, `Rounding.ts`, `Angles.ts` (from
`core.js` 838-1538 and 3734-3834); `sh3djs/src/core/lib/geom/FloatPaths.ts` (from 1538-1709, P3-E; `tsconfig.logic.json` after
`GeneralPath.ts`); `tests/unit/fixtures/float/to-string.txt` (new); every consumer the scanner lists for `numbers` (the page has 11
`Path2DFloat` references); the record, the strict list, `sh3djs/dist/`.

**Interfaces:**
- Produces: `Floats`, `Doubles`, `Ints` (with `parseInRange`), `Longs`, `Currency`, `Rounding`, `Angles`, `FloatPaths`, members
  unchanged; `Math.signum` call sites call `Math.sign`. After this task `Float`, `Double`, `Integer`, `Long`, `parseJavaInteger`,
  `Path2DFloat` and the `Math` additions do not exist.

- [ ] **Step 1: Write the failing tests:** the suites (`Float`, `Double`, `Integer`, `Currency`, `Math`, `Path2DFloat`, `LibmSweep`,
  `DecimalCallSites` where they name a bridge) use the new names and assert the old ones absent (`Reflect.get(page.Math, "toDegrees")`
  too; the e2e probe likewise); `Math.sign` gives Java's `Math.signum` for `-0`, `0`, `NaN`, `±Infinity`, `±1.4e-45` and `±3.4028235e38` (OpenJDK 21);
  `Floats.toString` equals every line of `tests/unit/fixtures/float/to-string.txt`, 20 000 floats printed by OpenJDK 21 (`bits → text`):
  every power of two from 2^-149 to 2^127, the floats one ulp either side of 10^-3 and 10^7, floats whose exact value is a midpoint of
  two shortest decimals (found by a search, its program in the `#` lines), and seeded random bit patterns.
- [ ] **Step 2: Run them**: they fail.
- [ ] **Step 3: Convert and rename**; `FloatPaths` per P3-E. Then the fast path of `Floats.toString`, keeping today's exact path for
  what it declines:

  ```
  if value's significand is a power of two → exact path (its rounding interval is asymmetric: a farther decimal may be shorter)
  for p = 2..9:                      (p starts at 2: Java takes the closest decimal of one or two digits when one digit is enough,
                                      and every one-digit decimal is a two-digit one)
    d = value.toPrecision(p); D = Number(d)
    if D is the midpoint between value and a neighbouring float → exact path   (Number then fround would round twice)
    if value.toPrecision(p + 1) ends in "5" and Number(value.toPrecision(p + 1)) === value → exact path   (a tie at p digits)
    if Math.fround(D) === value → d's digits, trailing zeros dropped, into Java's layout (the existing formatter); stop
  ```
  Declining is always safe (the exact path is today's code); each test above runs both paths' answer for the same float.
- [ ] **Step 4: Run** `--family numbers --check`, the tests, every gate (the golden round trip byte for byte). Measure, before and after,
  the golden `furniture.xml` export (the carry list: 1.3 ms, 0.25 ms before Java's floats) and record it in P3-T4-n (item 25 closes if
  the export is within 2× of 0.25 ms, else stays carried with the number).
- [ ] **Step 5: Commit** `bridges, core, page: the number helpers are TypeScript with plain names; a fast Float.toString (P3-T4)`.

### Task 5: maps, events, time and collation

**Files:** `sh3djs/src/bridges/` `HashMapKeys.ts`, `HashMapKeySet.ts`, `EventObject.ts`, `PropertyChangeEvent.ts`,
`PropertyChangeListenerProxy.ts`, `PropertyChangeSupport.ts`, `TimeZone.ts`, `Collator.ts` (from `core.js` 452-596 and 1709-3153; their d.ts declarations leave); every
consumer the scanner lists for `events`; the record, the strict list, `sh3djs/dist/`.

**Interfaces:**
- Produces: `HashMapKeys`, `HashMapKeySet`, `interface HashMapKeyIterator`, and the kept classes, members unchanged; after this task
  `JavaHashMapKeys` and `JavaKeySet` do not exist.

- [ ] **Step 1: Write the failing tests:** `JavaHashMapKeys.test.mjs` (the 2 300 key-order sequences), `PropertyChangeSupport`,
  `EventObject`, `TimeZone` (in both zones of `testInZones`) and `Collator` suites use the new names, assert the old ones absent (the
  e2e probe likewise), and
  bring each file to 100/100/100 with values printed by OpenJDK 21; `Collator`'s item-18 differences stay asserted as they are (P3-G).
- [ ] **Step 2: Run them**: they fail. **Step 3: Convert and rename.**
- [ ] **Step 4: Run** `--family events --check`, the tests, every gate.
- [ ] **Step 5: Commit** `bridges, core, page: maps, events, time zones and collation are TypeScript (P3-T5)`.

### Task 6: the formats family; `core.js` is gone; Java's half-even (items 72, 73a); the gate

**Files:** `sh3djs/src/bridges/` `Format.ts`, `ParsePosition.ts`, `NumberFormat.ts`, `DecimalFormat.ts`, `IntegerFormat.ts`,
`CurrencyFormat.ts` (from `core.js` 3181-3674; the last bridge declarations leave the d.ts); delete `sh3djs/src/core.js`; `bin/lib/build-dist.mjs`, `tests/unit/support/core.mjs` (`core.min.js` = the compiled
bridges alone); `bin/check-build` (runs `bridge-names --check --family all` on its copy); `bin/lib/strict-check.mjs` (the idiom table
refuses an old bridge name in a listed file, read through `bridgeNameReferences`); `tests/unit/fixtures/decimal-format/java-output.txt`
(new); `tests/unit/fixtures/plan-controller/{divergences,java-divergences,scenarios}.txt` and the test's `DIVERGENCES`; the record, the
strict list, `sh3djs/dist/`.

**Interfaces:**
- Consumes: `Floats`' exact digits (Task 4) for the exact decimal value of a double.
- Produces: the six classes, members unchanged; `DecimalFormat.prototype.format` rounds the double's exact value half even, as
  `java.text.DecimalFormat` does by default.

- [ ] **Step 1: Write the failing tests:** `DecimalFormat` against `tests/unit/fixtures/decimal-format/java-output.txt` (OpenJDK 21:
  each pattern the code builds, measured by a grep of `new DecimalFormat(` and the format classes, × doubles at exact ties and either
  side of them (51.235 → `51.23`, 100.25 → `100.2`, 0.125, 2.5, 1e-7, large values, NaN, ±∞), × Locale `en`, `fr`, `de`): items 72 and
  73(a) fail today; the two plan-controller divergences of items 72-73(a) move to `scenarios.txt` and pass against `java-output.txt`;
  `strict-check`: `Float.toString(x)` in code of a listed scratch file is refused, a comment, a `__classes` string and `GeomPath2D.Float`
  are not; `check-build` (or the function it calls) fails on a scratch copy holding `JavaString.trim(s)` in a page file. Every e2e test
  that reads a formatted length or area is listed in P3-T6-n with its value; one that changes takes Java's value, cited.
- [ ] **Step 2: Run them**: they fail. **Step 3: Convert**; the rounding as a defect (603 onwards, one per item); delete `core.js`.
- [ ] **Step 4: Run** `node bin/lib/bridge-names.mjs --check --family all` (0), the tests, every gate.
- [ ] **Step 5: Commit** `bridges, tools: the formats are TypeScript and round half even as Java's; core.js is gone; the gates refuse an
  old bridge name (P3-T6, defects N-M)`.

### Task 7: `LengthUnit.ts` (items 43, 61, 73b, 73c)

**Files:** Create `sh3djs/src/LengthUnit.ts`, `tests/unit/page/LengthUnit.test.mjs`,
`tests/unit/fixtures/page/length-unit/java-output.txt`. Delete `sh3djs/src/LengthUnit.js`. Modify `sh3djs/tsconfig.logic.json` (after
`src/ShapeTools.ts`), `bin/lib/build-dist.mjs` (`APPLICATION_SOURCES`), `types/sweethome3djs.d.ts` (`LengthUnit`, `LengthFormat` leave),
the test files whose `loadCore({ application })` lists `LengthUnit.js` (53 today), the fixtures whose divergences these items asserted
(`home-controller`, `level-preferences-controllers`, `plan-controller`); the record, the strict list, the inventory, `sh3djs/dist/`.

**Interfaces:**
- Consumes: `DecimalFormat`, `Format`, `ParsePosition`, `Floats` (Tasks 4, 6).
- Produces: `abstract class LengthUnit` (P3-I) with `MILLIMETER`, `CENTIMETER`, `METER`, `INCH`, `INCH_FRACTION`, `INCH_DECIMALS`,
  `FOOT_DECIMALS` and the statics `inchToCentimeter`, `footToCentimeter`, `centimeterToInch`, `centimeterToFoot` with Java's float
  products (`length * 2.54f`), and every instance member the core and the page call (Step 1 lists them).

- [ ] **Step 1: Write the failing tests** against `java-output.txt`, printed by OpenJDK 21 from `LengthUnit.java` at bb90e71, cited
  `LU:<line>`: for each unit at Locale `en`, `fr`, `de`, the length format, the format with unit and the area format of a fixed list of
  lengths (ties included), the parse of typed texts (fractions and feet-inches included), `unitToCentimeter`/`centimeterToUnit`, the
  minimum, maximum and maximum elevation, and `getMagnetizedLength` over lengths and deltas. Today's failures, each a defect:
  `INCH.getMaximumLength()` is `99974.41` (item 43, 73c), `INCH.unitToCentimeter(3.5)` is `8.889999` and
  `FOOT_DECIMALS.unitToCentimeter(118.125)` is `3600.4502` (item 43), a new piece's height 30.33 under magnetism is `30.300001`
  (item 61), NaN formats as Java prints it (73b). The divergences "magnetism rounds the height of a new piece with Java's floats",
  "UPC clamps" and "a typed wall length beyond the maximum in inches" become scenarios. The e2e test of item 74 passes unchanged (P7's).
- [ ] **Step 2: Run them**: they fail.
- [ ] **Step 3: Convert** per P3-I; `Math.fround` at each float step of the Java (item 39's idiom); each fix its own defect commit or
  one commit listing them; drop `LengthUnit.js` from `APPLICATION_SOURCES` and the tests' `application` lists.
- [ ] **Step 4: Run** the tests, every gate; `LengthUnit.ts` at 100/100/100 and on the strict list.
- [ ] **Step 5: Commit** `page: LengthUnit is TypeScript, with Java's floats and formats (P3-T7, defects N-M)`.

### Task 8: close, final review and its fix wave

**Files:** `docs/REFACTOR.md` (the plan's closing account, measured; the carry list: items 25, 43, 61, 72, 73, 78 closed or updated,
item 18 carried, item 77 narrowed to P3b's bundles, P3b's scope), `docs/TESTING.md`, `docs/TYPING.md` (the floor per file, the strict
list's projects), `docs/AUDIT.md`, `docs/FORK.md`, `docs/FEATURES.md`, `docs/PAGE-WAVE.md` (regenerated), `CLAUDE.md` (Status: one
sentence for plan 3), `README.md` (status line).

- [ ] **Step 1:** An independent review of the whole plan's diff (opus), with this plan, the spec and the Review Focus.
- [ ] **Step 2:** One fix wave, then a re-review of the fixes.
- [ ] **Step 3:** The docs: current-state text names the plain names (the survey counted 338 mentions of bridge names); dated rulings
  and defect entries are history and keep theirs. Figures measured after the last fix. Every gate.
- [ ] **Step 4: Commit** `docs: the page-code wave, plan 3, done`.
