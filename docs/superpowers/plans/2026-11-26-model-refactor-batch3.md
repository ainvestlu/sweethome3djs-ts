# Step 1d, plan 3: zone-free camera time, plan 2's leftovers and the geometry classes

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Apply the user's three answers of 2026-11-26 (dead converted code is rewritten to what the Java does; camera time does not
depend on the browser's zone; no defect cap), finish what plan 2 left (`FurnitureCatalog`, `FurnitureCategory`, `HomeApplication`,
`ObjectProperty` and the findings past its cap), then take the geometry classes (`DimensionLine`, `Compass`, `HomeEnvironment`,
`Polyline`, `Room`, `Wall`) through cover → remove leftovers → rewrite.

**Architecture:** Same as plans 1 and 2: Node-only dev tooling in `bin/lib/`, the core stays ES5 global script built by `bin/build`,
each class moves through its three stages in separate commits, every commit passing every gate.

**Tech Stack:** Node 24, node:test, c8 12.0.0, typescript 5.9.3 (compiler API), esbuild 0.25.12, Playwright 1.63.0.

**Spec:** `docs/superpowers/specs/2026-11-23-model-refactor-design.md` (binding: "The rule, changed", "Design"). Plan 1's "Forms a
refactored overload family may take" and its shared procedure of Tasks 5-10 apply unchanged. What plan 2 carried:
`docs/REFACTOR.md`, "Next plan (batch 3): carried from plan 2" (its Conventions block is binding, as amended by U-1 to U-3 below).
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
- Behaviour unchanged except for the defects fixed: every kept Java shape stays callable (used or not); golden round-trip files
  unchanged; `.sh3x` format unchanged.
- Defects found: failing test citing the Java, minimal fix, a section in `docs/FORK.md` "Defects fixed after the conversion",
  numbered from 46, one number per mismatch (PF-9). **No cap** (U-3): every mismatch found is fixed in the task that finds it, unless
  it lies in a file of plan 4 (furniture, `Home`, controllers, io), where it goes under `docs/FORK.md` "Findings left unfixed" with
  the plan that will take it.
- Keep every licence header and `@author` line.
- **Conventions**: `docs/REFACTOR.md`, "Conventions block" of batch 3, binding for every task, with U-1 and U-2 replacing its lines
  "Dead JSweet idioms that block stage 1" and, for time zones, "Adapter choices and language limits".

## The user's answers (2026-11-26), binding

- **U-1, dead converted code.** No fifth set-aside kind. What a dead JSweet idiom was meant to do is what the Java does: a file whose
  only uncovered code is such an idiom goes from stage 0 to stage 2 (the PF-4 route, now the rule, not an exception), stage 2
  writing the Java's behaviour in its place. The stage-1 commit still lists each idiom with why no Java-legal call reaches it, and
  the review confirms each. `docs/TESTING.md`, "Refactoring a class: the three stages", says so; `docs/REFACTOR.md` drops the
  question.
- **U-2, time zones.** Camera time is a UI time (the sun for day or night) and must not depend on the browser's zone. PF-12 is
  reversed: where Java builds a calendar in a named zone (`Camera.java:108`, `:292-294`), the JS uses that zone, not the browser's.
  The mismatches become defects (Task 1). The compass's default zone stays `"UTC"` (the adapter's `TimeZone.getDefault()`,
  `Compass.ts:80`): Java's default is the machine's zone, which is the system dependence U-2 rules out; a line in `docs/FORK.md`
  says so.
- **U-3, no cap.** The user wants Step 1d finished: plans run to their end. Each defect still gets its own number, failing test and
  `docs/FORK.md` section; the e2e suite stays the net.

## Rulings made writing this plan (each can be undone)

- **P3-A, scope.** This plan: Task 1's time zones, the carried tooling and doc minors, plan 2's Task 9 files, `ObjectProperty`, and
  the 6 geometry files (about 7,400 lines with the carried ones). Plan 4: `CatalogPieceOfFurniture` and its 3 subclasses,
  `HomePieceOfFurniture` and its 4 subclasses, `Home`, and the leads of the carry list that live in controllers and io. Cost if
  wrong: a different split; nothing done here is lost.
- **P3-B, the zone bridge.** Java's `TimeZone` / `GregorianCalendar` for a named zone is reproduced by one bridge in
  `sh3djs/src/core.js` built on `Intl.DateTimeFormat` (the browser's ICU zone data: no dependency), declared in
  `sh3djs/src/core/types/sweethome3djs.d.ts`, tested against values printed by OpenJDK 21. Java's zone data and ICU's may differ
  for historical dates: the tests use dates from 2000 on, and `docs/FORK.md` notes the limit. Cost if wrong: a zone where ICU and
  the JDK disagree gives another offset.
- **P3-C, floats.** The core computes in doubles where Java uses `float` (plan 1's convention, the `Label.toPositiveAngle` and
  `BackgroundImage` notes of the carry list). A geometry test compares a Java `float` result with a tolerance stated in the test
  (`1E-5` relative unless a reason is written), except where the value goes through `Float.floatToIntBits` (hash codes), which must
  be exact. Cost if wrong: a float rounding the JS does not reproduce, which no saved home shows (the exporter writes floats as the
  shortest round trip of the double, golden files unchanged).
- **P3-D, `Wall` last.** `Wall` is the largest file and its joins (`wallAtStart`, `wallAtEnd`, `clone(List)`, `duplicate`) touch
  the plan component; it goes last so the patterns of `Polyline` and `Room` are settled. Cost: none.

## Review Focus

1. A camera time, a saved home or a converted time depends on the browser's zone. Pinned in Task 1: the same tests run with the
   process zone set to a non-UTC zone at run time (`process.env.TZ`, which Node honours when assigned) and give Java's values;
   `convertTimeToTimeZone` across a DST gap and a DST overlap of `Europe/Madrid`, an unknown zone id (Java: GMT) and a custom
   `GMT+02:00` id equal Java's.
2. A page subclass made with `X.call(this)` loses its state: `FurnitureCatalog` (`sh3djs/src/DefaultFurnitureCatalog.js:30`) and
   `HomeApplication` (`sh3djs/src/SweetHome3DJSApplication.js:583`). Pinned in Task 3: a test builds each one so and checks the
   inherited state and the listeners (added twice, removed once, never added).
3. Points arrays leak: `getPoints()` of `Polyline`, `Room`, `Wall`, `Compass`, `DimensionLine` returns a copy in Java, and
   `setPoints` copies its argument; a caller mutating either changes the model in the JS. Pinned per class: a test mutates the
   returned and the given arrays and checks the model is unchanged (Java).
4. Wall joins break on copy: `Wall.clone(List)` and `Wall.duplicate(List)` (Java) keep the joins between the copied walls and drop
   those to walls outside the list; a wall joined to itself, or at both ends to the same wall. Pinned in Task 10.
5. A home saved before the refactor no longer reads or writes the same (every class of this plan is written by the exporter).
   Pinned by the golden round trip, run by `npm test`; a geometry class whose exporter attributes the golden homes do not exercise
   (a polyline's arrow styles, a room's ceiling flat, a wall's arc extent and height at end, a dimension line's elevation) gets a
   round-trip unit test through `HomeXMLExporter` and `HomeXMLHandler` in its task.

---

### Task 1: Zone-free camera time

**Files:**
- Modify: `sh3djs/src/core.js` (the zone bridge), `sh3djs/src/core/types/sweethome3djs.d.ts`, `sh3djs/src/core/model/Camera.ts`,
  `tests/unit/core/model/Camera.test.mjs`, a bridge test (`tests/unit/core/` beside the other core.js bridge tests),
  `docs/FORK.md`, `docs/TESTING.md`, `docs/REFACTOR.md`

**Interfaces:**
- Produces: a core.js bridge with, at least, the epoch milliseconds of a wall time (year, month 0-11, day, hour, minute, second,
  millisecond) in a zone id, resolved as Java's lenient `GregorianCalendar` resolves it (a time in a DST gap moves forward by the
  gap; a time in an overlap is the first instant, or whichever OpenJDK 21 prints); an unknown id is GMT and a `GMT±hh[:mm]` custom
  id is its fixed offset, as `TimeZone.getTimeZone(String)`. Name and shape are the implementer's, following the bridges beside it.

- [ ] **Step 1: Failing tests.** Bridge tests against values printed by OpenJDK 21 (cite the Java snippet in the test): a summer
  and a winter time of `Europe/Madrid`, the March gap and the October overlap of 2026, `America/New_York`, `Asia/Kolkata`
  (half-hour offset), `Pacific/Chatham` (45 minutes), an unknown id, `GMT+02:00`. `Camera` tests: `midday()` through a new camera,
  with the `clock` stub at an instant where the UTC date and the browser zone's date differ, is noon UTC of the UTC date
  (`Camera.java:107-114`); `convertTimeToTimeZone(utcTime, zone)` equals Java for the cases above. Each runs twice, with
  `process.env.TZ` set to `UTC` and to `Pacific/Kiritimati` (UTC+14) at run time, restored after.
- [ ] **Step 2:** they fail (the browser-zone code). **Step 3:** implement the bridge and use it in `Camera.midday` and
  `convertTimeToTimeZone`; their TSDoc no longer cites the adapter. `Camera.ts` stays at stage 3 and 100 %.
- [ ] **Step 4:** `docs/FORK.md`: a defect section per mismatch (from 46), and the `Camera.ts` item leaves "Findings left
  unfixed"; a line on the compass's default zone (U-2) and the zone-data limit (P3-B). `docs/TESTING.md`: U-1's rule in
  "Refactoring a class: the three stages". `docs/REFACTOR.md`: a "Rulings of plan 3" section with U-1 to U-3 and P3-A to P3-D,
  PF-4 and PF-12 marked as replaced by U-1 and U-2, the "For the user" questions answered.
- [ ] **Step 5:** gates, commit(s) `fix(core): camera time in its zone, not the browser's (defects 46-…)`.

### Task 2: Carried tooling and doc minors

**Files:** `bin/lib/coverage-record.mjs`, `bin/lib/strict-check.mjs`, `tests/unit/set-aside.test.mjs`, their tests,
`docs/TESTING.md`, `docs/REFACTOR.md`

- [ ] `coverage-record --check` with `sh3djs/strict-files.json` missing: a plain message naming the file, not a bare `ENOENT`
  (failing test first).
- [ ] The import cycle `coverage-record.mjs:30` ↔ `strict-check.mjs:17`: the shared helpers move to one module both import; no
  behaviour change.
- [ ] `tests/unit/set-aside.test.mjs:608`, the `ranBothWays` fixture's closing-brace range at column -1: checked against the c8
  output that test cites (`:567`) and corrected if wrong.
- [ ] The union wrapper's `unplaced` producer: one end-to-end test from a dispatched call (`bin/lib/java-signatures.mjs:1766-1769`).
- [ ] `docs/TESTING.md`, the golden round trip: the two shelf forms (`HomeXMLExporter.java:507`, `:515`) and the `shelfUnit`
  attribute.
- [ ] `docs/REFACTOR.md`: each item marked done. Gates, commit `chore(tooling): items carried from plan 2`.

### Tasks 3-10: classes through the three stages

Each follows plan 1's shared procedure (stage 1 tests → stage 2 leftovers → stage 3 rewrite, three commits or more; U-1 for dead
idioms), with Review Focus tests where they apply, `docs/REFACTOR.md` rows updated per stage, and every "Findings left unfixed" item
of the file fixed as a defect.

### Task 3: `FurnitureCatalog`, `FurnitureCategory`, `HomeApplication`

- Plan 2's Task 9 as written (`docs/REFACTOR.md`, batch 3, Scope): the listener wrappers through `CollectionChangeSupport`'s
  listener-object registry; Review Focus 2 tests; the `(List, Object)` inline binary search of `FurnitureCategory.ts:89` and
  `FurnitureCatalog.ts:80` becomes `Collections.binarySearch` of `sh3djs/src/core.js`.

### Task 4: `ObjectProperty`

- Stages 2 and 3 (stage-1 tests of dcde49a unchanged). The three findings past plan 2's cap (`getDisplayedName` with
  `Character.toUpperCase(char)` and with an empty name, `equals` with a null name) become defects with failing tests.
- `trim` and `substring` become `private`; the constant lookup of defect 43 and `HomeXMLHandler.enumValueOf`
  (`HomeXMLHandler.ts:421`) share one bridge (Ruling N: a JDK idiom found in two files becomes a bridge, its own commit first);
  `ObjectProperty.test.mjs:145` writes its invisible characters as `\u` escapes (a header-or-literal change, no assertion changes).

### Task 5: `DimensionLine`

- Review Focus 3 (`getPoints`), 5 (elevation, pitch, offsets round trip). Its `TextStyle` and the length's `float` maths: P3-C.

### Task 6: `Compass`

- The `timeZoneGeographicPoints` table (`Compass.ts:400` onwards) is a lazily built static: real logic or a plain constant, as the
  Java's `SoftReference` cache reads (P2-F's cache ruling: a `WeakRef`, or a plain constant if nothing ever clears it in JS; rule it
  here for every static cache of this plan and record it). `dateCache` and the sun fields upstream kept without their methods: what
  the Java uses them for, and whether any JS reads them, in the report; dead fields go at stage 2 (U-1).
- Review Focus 1 (`setTimeZone` with an unknown id: Java's `TimeZone.getTimeZone` gives GMT while the method stores the id it was
  given; test what Java prints), 3, 5.

### Task 7: `HomeEnvironment`

- Its enums and colour/texture fields, the `HomeTexture` holders; `clone` of its `HomeTexture`s (Java deep or shallow, test which).
  Review Focus 5 (every environment attribute of the exporter round trips).

### Task 8: `Polyline`

- Cap and join style enums, arrow styles, `getPoints` / `setPoints` / `addPoint` / `removePoint` (Review Focus 3), the shape cache
  (real: reset on every change, as `ObserverCamera`'s), `isClosedPath`. Review Focus 5.

### Task 9: `Room`

- Points (Review Focus 3), `getArea` and `isSingular` through `java.awt.geom.Area` (bridge unchanged), `getPointIndexAt`,
  `isClockwise`, ceiling and floor fields, `HomeTexture` holders. Review Focus 5.

### Task 10: `Wall`

- Joins (Review Focus 4), `getPoints` with arcs and joined walls, `isAtLevel`, `getHeightAtEnd`, the static `clone(List)` /
  `duplicate(List)`, the baseboards (`Baseboard` is at stage 3). Review Focus 3, 5.

### Task 11: Close the plan

- [ ] `npm run refactor:status`: every file of Tasks 3-10 reads 3.
- [ ] `docs/REFACTOR.md`: numbers final, the carry list rewritten as "Next plan (batch 4): carried from plan 3" (furniture and
  `Home`, the leads still open, anything this plan found); `CLAUDE.md` status line; `docs/FORK.md` index of defects 46 onwards;
  `docs/TYPING.md` numbers.
- [ ] All gates on a clean tree; commit `docs: step 1d plan 3 done`.
