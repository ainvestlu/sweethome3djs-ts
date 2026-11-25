# Step 1d, plan 2: carried tooling, `HomeObject` and the small and medium model classes

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Land the tooling plan 1 carried over, align the batch-1 files on one convention, then take the base class `HomeObject`,
the four furniture interfaces and the small and medium model classes through cover → remove leftovers → rewrite.

**Architecture:** Same as plan 1: Node-only dev tooling in `bin/lib/`, the core stays ES5 global script built by `bin/build`, each
class moves through its three stages in separate commits, every commit passing every gate.

**Tech Stack:** Node 24, node:test, c8 12.0.0, typescript 5.9.3 (compiler API), esbuild 0.25.12, Playwright 1.63.0.

**Spec:** `docs/superpowers/specs/2026-11-23-model-refactor-design.md` (binding: "The rule, changed", "Design"). Plan 1:
`docs/superpowers/plans/2026-11-23-model-refactor-batch1.md` (its "Forms a refactored overload family may take" and its shared
procedure of Tasks 5-10 apply here unchanged). What plan 1 carried: `docs/REFACTOR.md`, "Next plan (batch 2): carried from plan 1".
Background: `docs/TESTING.md`, `docs/AUDIT.md`, `docs/TYPING.md`, `docs/FORK.md`, `CLAUDE.md`.

## Global Constraints

- Repo `<repo>`, branch `main`, no remote, never push. Commit with
  `git -c user.name="AInvest" -c user.email="197125361+ainvestlu@users.noreply.github.com" commit`, message ending with
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Gates before every commit: `npm test`, `bin/build` (commit `sh3djs/dist/` with the sources), `bin/check-build`,
  `npm run e2e` (9 tests today, plus any added). Never `npx playwright install`. No Docker. Never deploy `dev/`.
- npm versions exact (`--save-exact`); no new dependency.
- Expected values in unit tests come from the Java at bb90e71 (`git show bb90e71:sh3d/src/...`) or upstream's JUnit, cited
  file:line; `@Replace` bodies are tested as written, citing the adapter. Tests never patch the core; browser stubs only in
  `tests/unit/support/browser-stubs.mjs`, named in the test that relies on them. A value may be confirmed by running the Java on a
  local JDK (Ruling L), cited "printed by OpenJDK 21"; no gate needs a JDK.
- A core edit regenerates the inventory (`npm run audit:signatures`) and the coverage record (`npm run coverage:record`) in the
  same commit; the typing ratchet `sh3djs/typing-debt.json` equals the new counts in the same commit.
- No `@ts-ignore`, `@ts-nocheck`, `@ts-expect-error`; no `any` in a stage-3 file.
- Stage rule per file (spec): stage 1 = lines 100 %, functions 100 %, branches covered + set aside + emitted = total; stage 2 =
  100 % of all three apart from emitted, nothing set aside, every `leftovers` count 0, every stage-1 test unchanged and passing;
  stage 3 = stage 2, no `any`, no strict error, file in `sh3djs/strict-files.json`.
- Behaviour unchanged: every kept Java shape stays callable (used or not); golden round-trip files unchanged; `.sh3x` format
  unchanged.
- Defects found: failing test citing the Java, minimal fix, a row in `docs/FORK.md` "Defects fixed after the conversion",
  numbered from 31. At most 15 in this plan (31-45). The 16th mismatch stops the plan: the task that found it stops at the last
  stage it completed, the mismatch goes to `docs/FORK.md` "Findings left unfixed", and execution moves to Task 10.
- Keep every licence header and `@author` line.
- **Conventions** (`docs/REFACTOR.md`, "Conventions block", binding for every task): Java exceptions, nullable parameters,
  test citations, shared bridges, form-3 names, as written there; fields as Task 2 rules them.

## Rulings made writing this plan (the user was away; each can be undone)

- **P2-A, scope.** This batch: the 4 furniture interfaces, `HomeObject`, `Level`, `Label`, `Camera`, `ObserverCamera`,
  `HomeTexture`, `HomeMaterial`, `BackgroundImage`, `HomePrint`, `ObjectProperty`, `FurnitureCatalog`, `FurnitureCategory`,
  `HomeApplication` (17 files, about 4,200 lines). Left for plan 3 (geometry: `Wall`, `Room`, `Polyline`, `DimensionLine`, `Compass`,
  `HomeEnvironment`) and plan 4 (`CatalogPieceOfFurniture` and its 3 subclasses, `HomePieceOfFurniture` and its 4 subclasses,
  `Home`). Cost if wrong: a different split later; nothing done here is lost.
- **P2-B, `HomeObject` before its subclasses.** The spec moves a base class and its subclasses through stages 1 and 2 together.
  `HomeObject` has 10 subclasses, which would make it the whole model at once. Read as: a subclass never goes ahead of its base,
  and code is merged into `HomeObject` from a subclass only when every file the commit touches is at stage 2 or later (the spec's
  merge rule, unchanged). `HomeObject` goes through all three stages alone (Task 4); `Level`, `Label`, `Camera` follow. Cost if
  wrong: a later merge reopens `HomeObject`, which stays at 100 % throughout.
- **P2-C, the 16th defect stops the plan** (constraint above), rather than running past the cap. Cost: a short batch.
- **P2-D, executed without the user's review of this plan:** the user asked for work that needs no input while away.
- **P2-E, `overload-shared` boxed and `*Property` twins** stay carried: nothing in this batch meets them (they come with
  `XMLWriter` and `FurnitureController`).
- **P2-F, caches:** no file of this batch has a static `getInstance` cache (`ObserverCamera`'s shape caches are plain instance
  fields, real logic). The `WeakRef`-or-drop ruling stays carried to the batch that meets one.

## Review Focus

1. A change to `HomeObject` (id creation, `duplicate`, `clone`, properties) breaks one of its 10 subclasses, 7 of which are not
   in this batch. Pinned in Task 4: a test builds each subclass with its shortest Java constructor and checks the id prefix
   (`HomeObject.createId`, Java), and that `duplicate()` gives a new id with the same prefix and the same properties while `clone()`
   keeps the id; plus the golden round trip.
2. A page subclass made with `X.call(this)` loses its state: `FurnitureCatalog` (`sh3djs/src/DefaultFurnitureCatalog.js:30`) and
   `HomeApplication` (`sh3djs/src/SweetHome3DJSApplication.js:583`). Pinned in Task 9: a test builds each subclass the way the page
   does and checks the inherited state and listener behaviour.
3. A listener given as an object (page code) or as a function, added twice, removed once, or never added, behaves differently
   once the JSweet `funcInst` wrappers go. Pinned by Task 2's shared helper tests, and per class in Tasks 4 and 9 (`HomeObject`
   property listeners with and without a property name, `FurnitureCatalog`, `HomeApplication`).
4. `null` where Java takes an object (`new HomeTexture(null)`, `new BackgroundImage(null, …)`, a `null` property value) stops
   being accepted once the dispatch tests go. Pinned per class: each object parameter Java lets be null gets a test passing `null`
   and checking the Java result.
5. A home saved before the refactor no longer reads or writes the same (`HomeTexture`, `Camera`, `Level`, `Label`,
   `BackgroundImage`, `HomePrint` are all written by the exporter). Pinned by the golden round trip, run by `npm test`.

---

### Task 1: The carried tooling

**Files:**
- Modify: `bin/lib/java-signatures.mjs`, `tests/unit/java-signatures.test.mjs`, `bin/lib/set-aside.mjs`,
  `tests/unit/set-aside.test.mjs`, `bin/lib/coverage-record.mjs`, `tests/unit/coverage-record.test.mjs`, `docs/AUDIT.md`,
  `docs/TESTING.md`, `docs/REFACTOR.md`

**Interfaces:**
- Produces: audit defect kind `form2-without-chain`; `coverage-record --check` problem `<file>: on the strict list but at stage <n>`.

- [ ] **Step 1: Failing tests**, one per item:
  - `java-signatures`: a function with overload signatures whose body holds no recognised form-2 chain → one
    `form2-without-chain` defect naming it; a fixture of an untagged form-1 METHOD collapse (optional parameters, no `@java`)
    mapping each Java shape and matching calls of each arity; a subclass constructor tagged `@java` with a superclass shape →
    a `tagNameProblem` diagnostic (static against instance, and a shape of another class); a slot whose `ambiguous` is `'all'`
    met by a later shape naming branches → stays `'all'`, no throw (`java-signatures.mjs:2001-2006`).
  - `set-aside`: `javaUnreachable` (`set-aside.mjs:202`) with a union member counted as reaching no branch → the operand is real,
    not set aside (guard `kept.length === 0` so it applies only when the audit maps no kept shape at all, not when a defect member
    emptied the list); `ranBothWays` (memory note a): a field-default guard that is a constructor's last statement, after a
    statement that throws on some calls, run both ways by tests (v8 reports the then-block alone with a count above 0) → not
    counted as a leftover.
  - `coverage-record`: a file on `sh3djs/strict-files.json` whose entry is below stage 2 → a `--check` problem.
- [ ] **Step 2:** the new tests fail; run `node --test tests/unit/java-signatures.test.mjs tests/unit/set-aside.test.mjs tests/unit/coverage-record.test.mjs`.
- [ ] **Step 3:** Implement. On today's tree `npm run audit:signatures` leaves `tests/unit/core/java-signatures.json`
  byte-identical unless a new defect is real (then report it; do not hide it), and `npm run coverage:record` changes no count.
- [ ] **Step 4:** Docs: `docs/AUDIT.md` (the new defect kind), `docs/TESTING.md` (the strict-list check). In `docs/REFACTOR.md`
  "Next plan (batch 2)": delete the stale bullet "Spec reading to confirm (Ruling U wording)" (Ruling V settled it), and mark each
  item this task lands as done in plan 2.
- [ ] **Step 5:** Gates, commit `feat(tooling): items carried from plan 1 (audit, checker, strict-list stage gate)`.

### Task 2: One convention for the finished files, and the listener-object helper

**Files:**
- Modify: the 29 stage-3 files of `sh3djs/src/core/model/` as needed, `CollectionChangeSupport.ts`, `CollectionListener.ts`,
  `TexturesCatalog.ts`, their tests, `docs/TESTING.md` (section "Refactoring a class: the three stages", conventions),
  `docs/REFACTOR.md`

**Interfaces:**
- Produces:
  - `interface CollectionListenerObject<T> { collectionChanged(ev: CollectionEvent<T>): void; }` (in `CollectionListener.ts`).
  - `CollectionChangeSupport<T>.addCollectionListener(listener: CollectionListener<T> | CollectionListenerObject<T> | null): void`
    and `removeCollectionListener(same)`: a listener object is held through one wrapper function per object, counted per
    addition, as `TexturesCatalog` does today (defect 28); a null listener is kept as today. `TexturesCatalog` drops its own
    registry and delegates. Tasks 4 and 9 use these for `FurnitureCatalog`, `HomeApplication`.

Field convention (ruling Minor 11): declared fields, no TS parameter properties; a field whose first value depends on no
constructor parameter gets a field initializer; a field set from a constructor parameter is assigned in the constructor.
`__interfaces` keeps `CatalogTexture`'s form: declared in the class (`public static __interfaces: string[];`, so strict accepts the
assignment) and assigned below it, the only form the audit and the core's interface checks read; no audit change.

- [ ] **Step 1:** Failing tests in `tests/unit/core/model/CollectionChangeSupport.test.mjs`: an object listener added twice and
  removed once is still notified once per event; removed twice, not at all; an object never added, removed → ignored; a function
  and an object mixed keep the order of addition; a null listener throws at the next event with the current message. Every
  existing `TexturesCatalog` test stays unchanged and passes.
- [ ] **Step 2:** they fail. **Step 3:** implement the helper; `TexturesCatalog` delegates to it.
- [ ] **Step 4:** align the 29 files on the field convention (no behaviour change: the coverage record and golden files do not
  move; the stage-1 tests are unchanged). `docs/TESTING.md` states the convention; `docs/REFACTOR.md` marks Minor 11 and the
  listener-registry item done.
- [ ] **Step 5:** Regenerate the inventory and record, `bin/build`, gates, commit
  `refactor(core): one field convention and a shared listener-object registry`.

### Tasks 3-10: classes through the three stages

Each follows plan 1's shared procedure ("Tasks 5-10: classes through the three stages", stage 1 tests → stage 2 leftovers →
stage 3 rewrite, three commits or more), with Review Focus tests where they apply and `docs/REFACTOR.md` rows updated per stage.

### Task 3: The furniture interfaces

Files: `PieceOfFurniture.ts` (stage 1), `DoorOrWindow.ts`, `Light.ts`, `ShelfUnit.ts` (stage 2).
- `PieceOfFurniture`'s namespace lazy static `IDENTITY_ROTATION_$LI$` goes (a plain namespace constant if the files' order allows,
  else hand-written lazy logic without the `_$LI$` name); its readers in lower-stage files are renamed in the same commit, a rename
  and nothing else.
- Interfaces get real types only; a type that would force a change in an implementer of a later batch stays as it is, noted in
  the report.

### Task 4: `HomeObject`

- Alone through all three stages (P2-B). Review Focus 1 tests (all 10 subclasses, including those of later batches: they are built,
  not edited).
- `addPropertyChangeListener(listener)` / `(String, listener)` and `removePropertyChangeListener` likewise: form 2 on arity;
  the `propertyChangeSupport` drop when its last listener goes is real logic (Java). Review Focus 3 tests.
- The `(m,k) => m[k]===undefined?null:m[k]` map idioms become a typed map read; `getPropertyNames`, `isContentProperty`,
  `setProperty(name, value)` with `String` and `Content` values and `null`, the `IllegalArgumentException` for another kind
  (Java) all covered in stage 1.

### Task 5: `Level` and `Label`

- `Label.TWICE_PI_$LI$` becomes a plain static constant (`2 * Math.PI` needs nothing).
- Both are written by the exporter: golden round trip unchanged.

### Task 6: `Camera` and `ObserverCamera`

- Family: stages 1 and 2 together, then 3. `ObserverCamera`'s `shapeCache` / `rectangleShapeCache` are real (reset on every
  change; Java): a test checks a changed camera returns a new shape.
- Review Focus 2 of plan 1 for `ObserverCamera`: state whether `Camera`'s constructors call an overridable method before a guard
  becomes an initializer.

### Task 7: `HomeTexture` and `HomeMaterial`

- `HomeTexture`'s constructor shapes differ by kind at the same position (`float` and `boolean` at the 3rd and 4th parameters):
  form 2 on `typeof` of that argument, or form 1 where Java telescopes.
- Check `HomeTexture.hashCode` against Java; then the carried Baseboard test: a `Baseboard` hash with a real `HomeTexture` equals
  Java's (`docs/REFACTOR.md` carry list).
- `HomeMaterial` holds a `HomeTexture`: stage 3 of both in the same commit or `HomeTexture` first.

### Task 8: `BackgroundImage`, `HomePrint`, `ObjectProperty`

- `BackgroundImage`'s two constructors (with and without `visible`): form 1. A `null` image: Review Focus 4.
- `HomePrint`'s `PaperOrientation` enum and nullable `Float`/`Boolean` fields: null stays a value (Java boxed types).
- `ObjectProperty.fromDescription` (`docs/FORK.md`, "Findings left unfixed"): an unknown type must throw
  `IllegalArgumentException` as `ObjectProperty.java:130` does; a defect of this plan, and its row leaves "Findings left unfixed".

### Task 9: `FurnitureCatalog`, `FurnitureCategory`, `HomeApplication`

- The listener wrappers use Task 2's helper. Review Focus 2 and 3 tests (`DefaultFurnitureCatalog.js`,
  `SweetHome3DJSApplication.js`).
- `FurnitureCategory.ts:89` and `FurnitureCatalog.ts:80` hold the `(List, Object)` binary-search helper: use
  `Collections.binarySearch` from `sh3djs/src/core.js` (the shared bridge).

### Task 10: Close the plan

- [ ] `npm run refactor:status`: every file of Tasks 3-9 reads 3, or the stage it stopped at under P2-C with the reason in its
  report.
- [ ] `docs/REFACTOR.md`: numbers final, the carry list rewritten as "Next plan (batch 3): carried from plan 2" (what is still open,
  plus anything this plan found); `CLAUDE.md` status line ("plan 2 done", files at stage 3); `docs/FORK.md` index of defects
  31 onwards; `docs/TYPING.md` numbers.
- [ ] All gates on a clean tree; commit `docs: step 1d plan 2 done`.
