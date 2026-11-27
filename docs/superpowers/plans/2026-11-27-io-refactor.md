# The io wave: XMLWriter, the exporters and HomeXMLHandler through the three stages

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Take the 4 files of `sh3djs/src/core/io/` through cover → remove leftovers → rewrite, and close the `io/` items of
`docs/REFACTOR.md` "Next wave (io, then viewcontroller): carried from Step 1d". The main one is item 1: the floats every saved home
writes, as Java writes them.

**Architecture:** Same process as Step 1d (plans 1-4): each class goes through its three stages in separate commits, and every
commit passes every gate. The core stays an ES5 global script built by `bin/build`. The `.sh3x` text a home writes may change
only through numbered defects that make it equal to what Java writes (P5-C).

**Tech Stack:** Node 24, node:test, c8 12.0.0, typescript 5.9.3, esbuild 0.25.12, Playwright 1.63.0, OpenJDK 21 (local, for
expected values only).

**Spec:** `docs/superpowers/specs/2026-11-23-model-refactor-design.md`. It is binding for the process ("The rule, changed",
"Design", "Order", "Gates"). Its section "After this wave" names `io/` next. What Step 1d carried:
- `docs/REFACTOR.md`, "Next wave (io, then viewcontroller): carried from Step 1d", items 1-3 (`io/`), with its Conventions paragraph;
- the rulings of plans 1-4 in `docs/REFACTOR.md`.

Background: `docs/TESTING.md` (the golden round trip, the OpenJDK 21 harness), `docs/AUDIT.md`, `docs/TYPING.md`, `docs/FORK.md`,
`CLAUDE.md`.

## Global Constraints

- **Repo and commits.** Repo `<repo>`, branch `main`. There is no remote: never push.
  Commit with `git -c user.name="AInvest" -c user.email="197125361+ainvestlu@users.noreply.github.com" commit`. End each message with
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Gates before every commit:** `npm test`, `bin/build` (commit `sh3djs/dist/` with the sources), `bin/check-build`,
  `npm run e2e`. Never run `npx playwright install`. No Docker. Never deploy `dev/`. npm versions exact; no new dependency.
- **Expected values.** They come from the Java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/io/...`), from
  upstream's JUnit, or printed by OpenJDK 21, cited. Never from what the TypeScript returns today.
- **Records.** A core edit regenerates the inventory and the coverage record in the same commit. The typing ratchet stays exact.
  A coverage drop needs `--allow-drop` with its reason in the commit.
- **Forbidden:** `@ts-ignore`, `@ts-nocheck`, `@ts-expect-error`; any `any` in a stage-3 file.
- **Stage rule per file** (spec):
  - stage 1 = lines and functions 100 %, branches covered + set aside + emitted = total;
  - stage 2 = 100 / 100 / 100 apart from emitted, nothing set aside, leftovers 0, every stage-1 test unchanged;
  - stage 3 = stage 2, no `any`, no strict error, the file in `sh3djs/strict-files.json`.

  U-1 applies: dead JSweet idioms are rewritten to what the Java does.
- **Behaviour unchanged except for the defects fixed.** Every kept Java call shape stays callable. A collapsed overload renames its
  callers in `viewcontroller/`, `model/` and the hand-written JS in the same commit, with no alias left.
  - The golden round trip (`tests/unit/core/golden/`) stays byte-identical, except in the commits of Task 5 (P5-C).
  - Reading any golden or older home keeps giving the same model.
- **Defects.** Each gets a failing test citing the Java, a minimal fix, and a section plus an index row in `docs/FORK.md`. They are
  numbered from **220**, one per mismatch, with no cap.
  - A mismatch found in `viewcontroller/` or page code goes to the carry list, unfixed.
  - A mismatch found in a `model/` file (all at stage 3) is fixed if this plan's items reach it (item 1), else carried.
- **Conventions.** Plans 1-4's conventions hold:
  - PR-4, PR-5, PR-7, PR-8 (superseded by item 1 here), PR-9;
  - P4-D, PF4-4, PF4-5, PF4-6, PF4-7;
  - reuse the core.js bridges, never duplicate one.
- **Licence headers.** Keep every licence header and `@author` line.

## Rulings made writing this plan (each can be undone)

- **P5-A, the io wave follows the Step 1d spec.** The spec's three stages, gates and process apply to `io/`, as its "After this
  wave" names it. `viewcontroller/` waits for the user's demo (spec). This plan stops after `io/`.
  Cost if wrong: none; the process is the same one.
- **P5-B, the stage tooling covers `io/`.** `npm run refactor:status` lists `io/` files beside the model files, so stage 3 is
  checked the same way. Cost: a small change to `bin/lib/refactor-status.mjs` and its test.
- **P5-C, a saved home writes Java's floats.** Java stores these values as `float` and writes them with `Float.toString`, so a home
  saved by the desktop editor reads `yaw='3.1415927'`. The web core stores doubles and writes `3.141592653589793`. Item 1 makes the
  core store and write what Java does:
  - the model setters and sums item 1 lists take `Math.fround` (PR-5, which PR-8 deferred to here);
  - `XMLWriter.writeFloatAttribute` and `HomeXMLExporter.floatToString` write through a `Float.toString` bridge that prints what
    OpenJDK 21 prints;
  - `HomeXMLHandler` reads float attributes as `Float.parseFloat` does.

  The golden files change in those commits only. Each commit lists every changed attribute and its defect. A test reads each old
  golden file and checks that every value it gives equals Java's float of the old text.
  This is a written-value change, not a format change: the schema and the attributes stay the same.
  Cost if wrong: saved homes differ in the last digits from before. Task 5's commits are separate and can be reverted as a block.
- **P5-D, the `Path2DFloat` helper for a turned float path.** `HomeFurnitureGroup` needs `createTransformedShape` of a float path
  (item 1, from plan 4's final review M2). It goes beside `rectangle`, `ellipse` and `spanningRectangle`. Reuse
  `Path2DFloat.transformed` if it already does it. Cost: none.

## Review Focus

1. **A home saved by desktop Sweet Home 3D 7.5 reads, and writes back, Java's values.** Pinned in Task 5: a hand-written `Home.xml`
   with Java's float texts (`3.1415927`, `0.6666667`, `1.0E-5`, `1.0E7`, `-0.0`, `NaN` where Java allows it) reads into the model.
   It must write back the same texts, and the model must hold `Math.fround` of each.
2. **Malformed or unexpected XML behaves as Java's handler does.** That covers an unknown element or attribute, a missing required
   attribute, a reference to an unknown id, an element out of order, and a duplicate id. Pinned in Task 4, each against OpenJDK 21
   running `HomeXMLHandler` on the same text: the same exception class and message, or the same model.
3. **Text escaping.** Names, descriptions and properties holding `& < > ' "`, control characters, non-BMP characters and a
   lone surrogate are written as Java's `XMLWriter` writes them. Java escapes `& < ' "` but not `>`. Pinned in Task 2.
4. **References across elements resolve as Java resolves them, in any element order.** This covers walls joined at both ends,
   rooms and furniture on levels, nested groups, a door bound to a wall, and the stored cameras. Pinned in Task 4: round trips of
   homes whose elements are reordered.
5. **Content names.** Every texture, model, icon and background image keeps its saved name between export and read. Item 3:
   a property named null is written and read as Java does. Pinned in Tasks 3-4.

---

### Task 1: Tooling and bridges

**Files:** `bin/lib/refactor-status.mjs` and its test; `sh3djs/src/core.js`, `sh3djs/src/core/types/sweethome3djs.d.ts`;
`tests/unit/core/Float.test.mjs`, `tests/unit/core/Path2DFloat.test.mjs`; `docs/TESTING.md`.

**Interfaces, produces:**
- `Float.toString(value: number): string`, Java's `Float.toString` of `Math.fround(value)`. It prints the shortest decimal that
  reads back to the same float, in Java's notation:
  - `1.0`, `0.5`, `3.1415927`;
  - `1.0E-5` below 1e-3 and `1.0E7` from 1e7 up;
  - `-0.0`, `NaN`, `Infinity`.
- `Float.parseFloat(text: string): number`: Java's parse (`Math.fround` of the decimal, Java's accepted syntax, and
  `NumberFormatException` with Java's message otherwise).
- P5-D's helper, if `Path2DFloat.transformed` does not already turn a float path as `Path2D.Float.createTransformedShape` does.

- [ ] **Step 1:** P5-B. `refactor:status` lists `sh3djs/src/core/io/*.ts` too, with a test. Today the 4 io files read stage 0.
- [ ] **Step 2: failing tests, against values printed by OpenJDK 21.** Cite the snippet. Cover:
  - `Float.toString` of at least 2 000 floats: random bits across all exponents, the decade boundaries `1.0E-3` and `1.0E7`,
    `Float.MIN_VALUE`, `Float.MAX_VALUE`, subnormals, ±0, `NaN` and ±Infinity;
  - `Float.parseFloat` of the strings Java accepts (with `f`/`d` suffixes, hex floats, leading and trailing spaces) and of a few it
    refuses;
  - P5-D's helper on a turned rectangle and on a turned ellipse.
- [ ] **Step 3:** implement, run the gates, and commit per bridge. `docs/TESTING.md` says where the OpenJDK 21 harness lives and how
  to rebuild it, if plan 4 did not already.

### Task 2: `XMLWriter`, all three stages

**Files:** `sh3djs/src/core/io/XMLWriter.ts`, `tests/unit/core/io/XMLWriter.test.mjs`, callers for renames only.

- [ ] **Stage 1:** cover the file, with Review Focus 3's escaping tests printed by OpenJDK 21.
- [ ] **Defects:** each mismatch with Java's `XMLWriter.java` at bb90e71. `writeFloatAttribute` keeps today's text in this task;
  Task 5 changes it.
- [ ] **Stage 2, then stage 3.** The collapsed `writeAttribute$…` / `writeFloatAttribute$…` overloads rename their callers.

### Task 3: `ObjectXMLExporter` and `HomeXMLExporter`, stages 1 and 2

**Files:** `sh3djs/src/core/io/ObjectXMLExporter.ts`, `HomeXMLExporter.ts`, their tests; callers for renames only.

- [ ] **Stage 1, both files** (a base class and its subclass go together, spec "Order"):
  - each nested piece exporter (furniture, door or window, light, shelf, group), every attribute against Java;
  - Review Focus 5.
- [ ] **Defects:**
  - item 2: a point of one coordinate throws Java's `ArrayIndexOutOfBoundsException` at `HomeXMLExporter.java:665-669` and
    `:712-716` (PR-7);
  - item 3, exporter part: a null property name is sorted and written as Java does, which means Java's sort throws
    `NullPointerException`;
  - every FORK "Findings left unfixed" item of these files.

  Each one is numbered and has its test.
- [ ] **Stage 2:** no leftovers, 100 / 100 / 100, every stage-1 test unchanged, golden round trip unchanged.

### Task 4: `HomeXMLHandler`, stages 1 and 2

**Files:** `sh3djs/src/core/io/HomeXMLHandler.ts`, `tests/unit/core/io/HomeXMLHandler.test.mjs`; callers for renames only.

- [ ] **Stage 1:** cover the file. Add Review Focus 2's malformed inputs and Review Focus 4's reordered homes, with OpenJDK 21 running
  `HomeXMLHandler.java` on the same text. Commit the harness's expected outputs inside the tests.
- [ ] **Defects:**
  - item 3, handler part: a `<property>` without a name;
  - every mismatch found, each numbered and with its test.

  Float parsing stays as today in this task; Task 5 changes it.
- [ ] **Stage 2:** no leftovers, 100 / 100 / 100, every stage-1 test unchanged, golden round trip unchanged.

### Task 5: Java's floats in a saved home (item 1, P5-C)

**Files:**
- `sh3djs/src/core/io/XMLWriter.ts`, `HomeXMLExporter.ts`, `HomeXMLHandler.ts`;
- the model files item 1 names (`HomeEnvironment`, `Room`, `Label`, `HomePieceOfFurniture`, `HomeFurnitureGroup`, `Home`, and the
  `move` of `Polyline`, `Label`, `DimensionLine`, `Room`, `Wall`);
- their tests;
- `tests/unit/core/golden/*.xml`;
- `docs/FORK.md`, `docs/TESTING.md`.

- [ ] **Step 1: failing tests, one per item-1 sub-bullet,** with Java's values printed by OpenJDK 21:
  - the default `videoSpeed`;
  - `Room` and `Label` angles;
  - `HomePieceOfFurniture`'s angle, name angle, pitch, roll and `scale`;
  - `HomeFurnitureGroup`'s stored sums and `updateLocationAndSize` values (through P5-D);
  - `Home`'s default cameras;
  - each class's `move`.

  Add Review Focus 1's desktop-home test.
- [ ] **Step 2:** each fix is `Math.fround` exactly where Java stores a float, plus `Float.toString` / `Float.parseFloat` in the
  writer, the exporter's `floatToString` and the handler. A defect number per method (or per item-1 sub-bullet when one Java idiom
  spans a class's setters, as defects 67-71 did). Every model file stays at stage 3, 100 / 100 / 100.
- [ ] **Step 3:** regenerate the golden files in the same commits.
  - Each commit message lists the changed attributes per golden file, with their defect.
  - A test reads each golden file as it stood before (kept as `golden/<name>.pre-floats.xml`) and checks the model holds Java's
    float of every old value.
  - `docs/TESTING.md`, "The golden round trip", says why the files changed (P5-C).
- [ ] **Step 4:** run the gates, including the e2e export test. Commit one commit per sub-bullet group, so the task can be reverted
  as a block.

### Task 6: Stage 3 of the three remaining io files

- [ ] `ObjectXMLExporter`, `HomeXMLExporter` and `HomeXMLHandler` rewritten strict:
  - no `any`, no strict error;
  - added to `sh3djs/strict-files.json`;
  - the ratchet lowered;
  - 100 / 100 / 100 before and after every commit;
  - the golden round trip byte-identical to Task 5's files.
- [ ] Use the typing patterns of plan 4 for constructor and overload families (tuple overloads read by the audit).

### Task 7: Close the wave

- [ ] `npm run refactor:status`: every model and io file reads 3.
- [ ] `docs/REFACTOR.md`:
  - a section "The io wave" with the rows, the final numbers, and "Rulings of the io wave" (P5-A to P5-D and every ruling made while
    executing, each with what it costs if wrong);
  - items 1-3 of the next-wave list marked closed;
  - the rest kept as "Next wave (viewcontroller): carried from the io wave", with anything new this plan found.
- [ ] `docs/FORK.md`: the index rows from 220. `docs/TYPING.md`: the numbers. `CLAUDE.md` Status: the io wave is done.
- [ ] Run all gates on a clean tree. Commit `docs: the io wave done`.
