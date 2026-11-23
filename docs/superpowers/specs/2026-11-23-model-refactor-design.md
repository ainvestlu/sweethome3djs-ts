# Step 1d: refactor the model package, class by class

Status: draft for approval, 2026-11-23. Follows Step 1c (`2026-11-22-core-unit-tests-design.md`, done at 197aa6d).

## Intent

The user believes the converted core is redundant and wants code they can own and change ("the 81000 lines … can be
refactorized a lot"). They chose (2026-11-23, option A) to go **class by class, the model package first**: cover a class
fully, then rewrite it cleanly. The model (`sh3djs/src/core/model/`, 62 files, 24,526 coverable lines) is what the
controllers, the catalogue importers of Step 3 and the host backend of Step 2 build on, and its tests are the cheapest.
`viewcontroller/` (PlanController first among them) and `io/` come in later waves, after the user's demo shows which tools a
user needs. Feature cuts still wait for that demo.

## Facts this design rests on (measured 2026-11-23 on 197aa6d)

- Of the core's 74,800 lines, about 22,000 are comment lines (mostly Java documentation) and 6,900 blank.
- Only 6 core files are at 100 % lines/branches/functions, about 600 lines in all. Whole core: lines 84 %, branches 59 %,
  functions 72 %.
- **Most untested model branches are conversion leftovers.** Of the 3,468 untested branches in `model/`:
  - 2,196 are field-default guards at the top of constructor branches, `if (this.x === undefined) { this.x = 0; }`
    (JSweet emits them instead of field initializers);
  - 689 are operands of the overload-dispatch conditions (`(typeof a === 'number') || a === null`, `__interfaces` checks):
    covering them needs arguments Java cannot pass (`null` for a `float`);
  - 105 are lazy static initializers (`_$LI$`), 47 the `throw new Error('invalid overload')` ends;
  - about 430 are real logic (caches, comparisons, edge cases).
  So the Step 1c rule "a class is refactored only at 100 % of lines, branches and functions" is unreachable as written for any
  class with constructors.
- The hand-written JS subclasses some model classes with `X.call(this, …)` (`HomeRecorder`, `FurnitureCatalog`,
  `TexturesCatalog`, `HomeApplication`), and calls many model constructors and methods positionally. The signature audit
  (`tests/unit/core/java-signatures.json`, `docs/AUDIT.md`) lists every such call site. The core stays ES5 global script
  until the hand-written JS stops using `.call`.
- The `.sh3x` file format (`io/HomeXMLExporter.ts`, `io/HomeXMLHandler.ts`) reads and writes the model through its public
  getters and setters.

## The rule, changed (approved by the user, 2026-11-23)

Per class, three stages, each a separate commit (or commits) that passes every gate:

1. **Cover.** Tests bring the file to 100 % of lines, 100 % of functions and 100 % of its *real* branches. Expected values
   come from the Java at bb90e71, cited, as in Step 1c. Branches of the four leftover kinds above are **set aside** by a
   mechanical checker (below), never by hand; every set-aside branch is listed, and the record stores the counts. A line or
   function that lies entirely inside one of the four shapes (for example a guard's assignment reachable only through a
   dispatch condition Java cannot satisfy) is set aside the same way; nothing outside the four shapes is.
2. **Remove the leftovers.** The four kinds are removed from the file (below). After this stage the file is at 100 % of
   lines, branches and functions with **nothing set aside**, and every test from stage 1 passes unchanged.
3. **Refactor.** Only now: the clean rewrite (below), with the file at 100 % / 100 % / 100 % before and after every commit.

In all three stages, "100 % of branches" leaves out the **emitted** branches: two branches of tsc's own ES5 output that no call can
run, recorded apart from the leftovers because no stage can remove them (the checker, below). Refined 2026-11-25: tsc ES5 emit
branches recorded apart, Ruling H.

`CLAUDE.md` and `docs/TESTING.md` state the changed rule in these words.

## Goals

1. The checker and the extended coverage record (set-aside counts per file, exact like the rest of the record).
2. Every model file through the three stages.
3. Behaviour unchanged: every call shape in the signature audit that live code uses stays callable with the same arguments
   and gives the same result; `.sh3x` files read and written byte-for-byte as before; the editor behaves as before (e2e).
4. A finished file has no `any` and no `tsc --strict` error, and the typing ratchet drops by what each commit removes.
5. A per-file record of the work (`docs/REFACTOR.md`): lines before and after, `any`s before and after, stage reached.

## Non-goals

- `viewcontroller/` and `io/` (later waves; `io/` may get changes only where a model signature it calls changes, and then
  only that call).
- No feature cuts, no file-format change, no change visible to a user.
- No ES modules, no native `class` output (blocked by `.call` in the hand-written JS).
- No rewrite of the hand-written JS beyond the call sites a model change requires.
- No removal of the `__class` / `__interfaces` markers: the hand-written JS (`URLContent.js`, `UserPreferences.js`, …) and the
  core's interface checks read them. A later wave replaces them together.

## Anti-goals

- A set-aside branch that is real logic. The checker matches exact syntactic shapes only, is unit-tested on examples of
  each shape and of near misses, and anything it does not match counts as real.
- A test written against today's TypeScript output instead of the Java.
- A refactor commit that lowers coverage, loosens a record, or changes behaviour "because it looked like a bug" (a defect
  found goes through the Step 1c process: failing test citing the Java, minimal fix, a line in `docs/FORK.md`).
- Hidden exemptions: no `@ts-expect-error`, `@ts-ignore`, `@ts-nocheck`, no `any` in a finished file.

## Approaches (chosen by the user: A)

- **A. Class by class, model first (chosen).** Each class covered, cleaned and rewritten before the next; slow, every step
  proven by tests.
- B. Remove the conversion leftovers across the whole core at once, proven by a compiler-output comparison as in Step 1b:
  fast shrink, but breaks the "tests first" rule for most classes (rejected).

## Design

### The checker (stage 1)
- In `bin/lib/` (beside `coverage-record.mjs`), from the c8 JSON report mapped to the `.ts` sources, it classifies each
  uncovered branch: **field-default guard** (an `if (this.<name> === undefined) { this.<name> = <expr>; }` statement inside a
  constructor), **dispatch operand** (an operand of the condition of an `if`/`else if` in a constructor or method whose
  chain ends in `throw new Error('invalid overload')`, and only one no Java call can reach: it tests a parameter whose Java
  type, in the kept Java shape that dispatch branch stands for, is a primitive (so `null` or another kind for it is impossible
  in Java), or the branch stands for no kept shape at all; every other operand, `null` for a `String`/object/boxed parameter or
  the `instanceof` operand of a non-null object, is real and stage 1 covers it with a Java-legal call; the branch-to-shape
  mapping and the Java types come from the signature audit, and an operand naming no single parameter, or a mapping that is
  ambiguous, is real (refined 2026-11-23: operands Java can reach are real); except that an operand of a branch the audit marks
  ambiguous is set aside when every kept shape that may reach that branch (the shapes placed there and the candidates the
  audit's doubt names for it) has a primitive type at the parameter it tests, and stays real when any of them has an object,
  boxed, String or enum type there (refined 2026-11-25, Ruling O)), **lazy static** (the body of a
  `static <name>_$LI$()` initializer, not the functions nested in it),
  **overload throw** (that `throw`). It works on the TypeScript syntax tree (the `typescript` package already pinned), not on
  regular expressions over lines.
- Apart from those four, it finds two **emitted** branches, tsc's ES5 output, which no call can run and no refactoring removes
  (refined 2026-11-25: tsc ES5 emit branches recorded apart, Ruling H): **superReturn**, the `|| this` of
  `_this = _super.call(this, …) || this`, which c8 maps to the text right after a `super(...)` call statement in a constructor of a
  class with an `extends` clause (its `;`), never run when the superclass is `Error` or a derived TS class (both return an
  object); **namespaceMerge**, the `(X = {})` of `(function (X) {…})(X || (X = {}))`, which c8 maps to the closing `}` of a
  (non-ambient) `namespace X`, never run when `X` already exists (a class with a namespace of the same name, or `HomeRecorder`,
  defined first by `HomeRecorder.js`). Only an uncovered branch whose whole range lies there counts; anything else stays real.
- The coverage record gains, per file, `setAside: {fieldDefault, dispatch, lazyStatic, overloadThrow}` and
  `emitted: {superReturn, namespaceMerge}` (integers, exact, validated like the other values). `npm test` fails when any count
  differs from the run. `npm run coverage:record` writes them. A file is at stage 1 when lines and functions are 100 % (set-aside
  lines and functions counted) and `branches.covered + sum(setAside) + sum(emitted) = branches.total`, with something set aside;
  at stage 2 (and 3) when every `setAside` count is 0 and `branches.covered + sum(emitted) = branches.total`;
  `npm run refactor:status` (or a line in the record check) prints each model file's stage and its emitted count.
- The checker also counts the leftovers still in the source, covered or not, recorded per file as
  `leftovers: {dispatchChain, lazyStatic, fieldDefault}`: each JSweet dispatch chain, each lazy static (a `static x_$LI$()`
  method, or an `x_$LI$()` function declared in a namespace, the form of a Java interface's static), each field-default guard
  except one a test made run both ways (c8 reports a branch at exactly its then-block, with a count above 0). Stage 2 (and 3) also
  needs every `leftovers` count at 0: "removed" is checked on the source, never inferred from coverage, since a leftover covered
  on both sides sets nothing aside. A field-default guard may stay only in the superclass case below, and only when a test runs
  it both ways. A file whose counts are complete but that still holds a leftover is at stage 1. (Refined 2026-11-25, Ruling U.)
- Tests of the checker: one fixture per shape and per near miss (a guard with an `else`, a guard outside a constructor, a
  dispatch chain without the throw, a `super.m()` call, a `super()` of a class without `extends`, the `}` of a class or a
  function, …).

### Behaviour oracle (built in the first plan, before any stage 2)
- The unit tests (expected values from the Java) prove each class against Java. Refactoring additionally needs proof of
  "same as before", which is a different question, so it gets a different oracle: **golden round-trip files**. A Node test
  builds a set of homes that use every model type and property the exporter writes (plus the e2e fixture
  `Casa Fixture ñ.sh3x`), writes each with `HomeXMLExporter`, and compares the bytes with committed golden files; it then
  reads each golden file back and compares the written bytes again.
- The golden files are generated once from the tree at the start of this step (197aa6d's behaviour) and labelled in
  `docs/TESTING.md` as an equivalence oracle, not as Java expected values (the Step 1c anti-goal is about the latter). They
  change only in a commit that fixes a defect by the Step 1c process, which says so in `docs/FORK.md`.
- The e2e suite is not widened in this step beyond tests a plan needs for a hand-written JS call site it edits.

### Removing the leftovers (stage 2)
- **Field defaults:** a guard becomes a field initializer or a plain assignment, except where a superclass constructor can
  already have set the field (a superclass constructor calling an overridable method): then the guard is real logic, stays,
  and is covered by a test. The builder states, per class, which case applies.
- **Overload dispatch:** a telescoping family (shorter shapes delegate to longer ones with Java defaults) becomes one
  signature with optional parameters and those defaults; shapes that differ by argument type at the same position keep a
  hand-written dispatch on the one distinguishing argument (real logic, tested). Every kept shape stays callable, used or not:
  removing public API is a feature-cut decision, which waits for the user's demo, so no test of stage 1 is deleted. The audit
  inventory is regenerated in the same commit and must still report no live defect; the first plan teaches
  `bin/lib/java-signatures.mjs` to map several Java shapes onto one TypeScript function with optional parameters.
- **Mangled names** (`deriveStyle$float`, `…$int`): when an overload family collapses, its callers in `viewcontroller/`,
  `io/` and the hand-written JS are edited to the new name in the same commit, a rename and nothing else; the audit lists
  every such caller, so none is missed. No alias is kept (an alias would be a new leftover). `docs/TESTING.md`'s advice to
  call `deriveStyle$float` is updated when `TextStyle` goes through stage 2.
- **Lazy statics:** become plain static initializers where the files' order in `tsconfig.core.json` guarantees the
  dependencies exist; otherwise the lazy initialization stays as real, hand-written logic, without the `_$LI$` name (which the
  checker counts as a leftover, Ruling U), and its branches are covered. `zz-static-init.ts` loses the calls that go.
- **Overload throws:** go with their dispatch chains.

### The rewrite (stage 3)
What "clean" means for a model file, in this order:
- types: every `any` replaced by the real type (or `unknown` and a narrowing where the value really is open); the file
  compiles under `--strict` with no error;
- JSweet idioms replaced by plain TypeScript (`/* clone */x.slice(0)`-style comments, `__args` copies, the `Date` setter
  lambdas, explicit `Object.keys(...).length` "size" calls);
- duplicated code inside the class or between a class and its subclasses (for example the left/right side accessors of
  `Wall`, the copies in `HomePieceOfFurniture` and `HomeFurnitureGroup`) merged;
- documentation kept where it states behaviour, as TSDoc, shortened where it restates the code; every licence header and
  `@author` line kept.
The public API stays as the audit records it (goal 3). A change of a signature used by `io/`, `viewcontroller/` or the
hand-written JS updates those call sites in the same commit, and e2e passes. Code shared between a class and its subclasses
is merged only when every file the commit touches is at stage 2 or later (100 % / 100 % / 100 %, nothing set aside); a
commit never edits logic in a file below that, apart from the renames above.

### Order
Batches by family, small families first: a base class and its subclasses go through stages 1 and 2 together, then stage 3
(so merges between them are allowed, above). Within a batch, base classes first (the order of `tsconfig.core.json`'s `files`,
which interleaves `model/` with `viewcontroller/`, so the plan lists the batch's files explicitly). One plan per batch. The first plan builds the checker and takes the small leaf
classes (exceptions, events, listeners, catalogues, `TextStyle`, `Baseboard`, …) through all three stages to prove the
process. The large classes (`Wall`, `Room`, `HomePieceOfFurniture` and its family, `Home`) follow in later batches;
`CatalogPieceOfFurniture` (887 untested branches, almost all dispatch and guards) is a good test of stage 2.

### Typing ratchet
`sh3djs/typing-debt.json` already fails on any change in either direction; each commit lowers it by what it removes.
Added: a list of finished files in which `tsc --strict` must report no error (checked by `bin/check-build` with a separate
`--noEmit --strict` pass over the core, keeping only those files' diagnostics; the build itself stays non-strict, since
`alwaysStrict` would add `"use strict"` to the concatenated output and change behaviour); a file joins the list in its stage 3
commit and never leaves it.

## Gates

`npm ci`, `npm test` (record including set-aside counts), `bin/build`, `bin/check-build` (ratchet, strict list, audit
`--check` and `--check-record --git`), `npm run e2e`.

## Calls made by Claude (for the user to check)

1. The checker works on the syntax tree and its four shapes are exact; anything else counts as real logic.
2. A field guard that a superclass constructor can make reachable stays as real logic.
3. Every kept call shape stays callable, used or not (removing API is a feature cut, after the demo); collapsed overloads
   rename their callers, with no alias left.
8. "Same as before" is proven by golden round-trip `.sh3x` files generated from today's tree, labelled as an equivalence
   oracle, beside the Java-based unit tests.
9. Lines and functions entirely inside the four leftover shapes are set aside like branches; nothing else is.
10. A base class and its subclasses move through the stages together; a cross-file merge needs every touched file at
    100 % / 100 % / 100 %.
11. The strict check is a separate no-emit pass; the build stays non-strict.
4. The `__class` / `__interfaces` markers stay in this wave.
5. A finished file must have no `any` and no strict error, with no exemption mechanism.
6. One plan per batch; the first plan is the checker plus the small leaf classes.
7. Defects found while covering are fixed with the Step 1c process; the 15-defect cap applies per plan, above it the work
   stops for review.

## After this wave

`io/` (small, 4 files), then `viewcontroller/` after the user's demo, then the markers and ES modules together with the
hand-written JS. Step 2's study can start at any time.
