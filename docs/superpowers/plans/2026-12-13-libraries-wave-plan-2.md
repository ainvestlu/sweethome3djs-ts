# The libraries wave, plan 2: `java.awt.geom` and the stroke in our own TypeScript

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the last two vendored scripts of the page, `sh3djs/lib/vendor/geom.js` (j4ts-awtgeom, the JSweet conversion of
OpenJDK 8's `java.awt.geom` and `sun.awt.geom`) and `sh3djs/lib/stroke.min.js` (the JSweet conversion of OpenJDK 8's `BasicStroke`
and Pisces stroker), with our own strict TypeScript, so that no vendored library is left. Carry item 66 and the svgpath arc carry
(L1-T8-2) close.

**Architecture:** Two folders of `sh3djs/src/core/lib/`, `geom/` (namespaces `java.awt`, `java.awt.geom`, `sun.awt.geom`, as Java's)
and `stroke/` (`java.awt.BasicStroke` and the Pisces classes under `sun.java2d.pisces`), ported from the OpenJDK sources (21 for geom,
8 for Pisces, which OpenJDK 21 no longer has). The names are the ones the core and the page call today, so call sites barely change.
Because the classes carry the same global names as `geom.js`, they cannot sit in the core's compile beside it: until the switch
(Task 6) they are **staged**, compiled alone by `sh3djs/tsconfig.geom.json` and tested in a vm context without `geom.js`, under every
core gate (strict list, exact coverage record at 100/100/100, no `any`, the strict check). Task 6 moves them into
`tsconfig.core.json`, removes both vendored files and their declarations, and the core's 4272 tests, written against Java's values,
then run on our classes.

**Tech Stack:** Node 24, node:test, c8 12.0.0, typescript 5.9.3, esbuild 0.25.12, Playwright 1.63.0, OpenJDK 21.0.13 (local,
expected values only; `docs/TESTING.md`, "The OpenJDK 21 harness").

**Spec:** `docs/superpowers/specs/2026-12-12-editor-conversion-design.md`, section 8 (the libraries table: `stroke.min.js` and
`vendor/geom.js`) and section 10 (item 2). Plan 1 (`docs/superpowers/plans/2026-12-12-libraries-wave-plan-1.md`) and its rulings
(`docs/REFACTOR.md`, "Rulings of the libraries wave, plan 1") hold unless a ruling below says otherwise.

## Global Constraints

- **Repo and commits.** `<repo>`, branch `main`, no remote: never push, never amend. Commit with
  `git -c user.name="AInvest" -c user.email="197125361+ainvestlu@users.noreply.github.com" commit`, each message ending with exactly
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Counts in messages are measured, after the run.
- **Gates before every commit:** `timeout 1500 npm test`; `bin/build` then `bin/check-build`; `node bin/lib/strict-check.mjs --check`;
  `timeout 900 npm run e2e` when `sh3djs/dist` or page code changes (Task 6 on, main only); `npm run audit:signatures` and
  `npm run coverage:record` with every core edit; `--allow-drop` only with its measured reason. Never commit on a failing gate. No
  Docker, never `npx playwright install`, never deploy `dev/`, no new dependency.
- **Sources.** geom: the files of `src/java.desktop/share/classes/java/awt/geom/`, `java/awt/Shape.java` and `sun/awt/geom/` at the
  jdk21u tag `jdk-21.0.13.1-ga` (`https://raw.githubusercontent.com/openjdk/jdk21u/jdk-21.0.13.1-ga/...`), the release installed here.
  Stroke: `java/awt/BasicStroke.java`, `sun/java2d/pisces/*.java` (the stroking part) and `sun/awt/geom/PathConsumer2D.java` at the jdk8u
  tag `jdk8u492-ga` (`https://raw.githubusercontent.com/openjdk/jdk8u/jdk8u492-ga/jdk/src/share/classes/...`). Fetched into scratch,
  never committed; each fixture's header names the tag and the sha256 of every source file it ported. Every ported file keeps
  Oracle's copyright and GPLv2-with-Classpath-exception header, then one line saying it is our TypeScript port.
- **Expected values** never from what our TypeScript returns. geom: OpenJDK 21's own `java.awt.geom` (a program in the fixture's `#`
  lines, `java Probe.java`, `TZ=UTC`, `-Djava.awt.headless=true`), coordinates printed exactly (`Double.doubleToRawLongBits` /
  `Float.floatToRawIntBits`). Stroke: `stroke.min.js` itself, run once by a Node program kept in the fixture's `#` lines (ruling L2-C).
- **Defects:** a failing test citing the reference, then the fix, then a `docs/FORK.md` section and index row (numeric order);
  numbering from **593**; tag `(L2-Tn, defect N)`. A behaviour of the editor that the new library changes is a defect when the
  reference says the old one was wrong (ruling L2-E says how they are found).
- **Stage 3 from birth:** every new file is on `sh3djs/strict-files.json` in the commit that creates it, in the coverage record at
  100/100/100 (apart from emitted), no `any`, no JSweet idiom, one style (the audit pass's: a return type on every method, `T[]`,
  double quotes, no typed JSDoc tags, members private or protected as Java's).
- **Only what is reached** (L1-X4): a class or member is written only if the core, the page code (`sh3djs/src/*.js`) or another written
  member reaches it. Each task's report lists the Java members it left out.
- **Page code** (`sh3djs/src/*.js`) is edited only at call sites the switch needs; its conversion is the next wave.
- **Rulings** named `L2-T<task>-<n>`, each with its cost if wrong, under the column-0 heading Task 1 creates in `docs/REFACTOR.md`
  (insert before the column-0 `## Next: carried from the viewcontroller wave`; `grep -c '^## Next: carried from the viewcontroller wave'
  docs/REFACTOR.md` must print 1 after every docs edit). The user's standing preference: the cleanest code, no dead code.
- **Workers:** implementers on sonnet, reviewers on opus. Tasks 3, 4 and 5 run in worktrees under the scratchpad (node_modules
  symlinked, L1-X3), merged into `main` one at a time; e2e on `main` only. Never a poll loop `while pgrep -f "<x>"`; every long
  command under `timeout`.

## Rulings made writing this plan (each can be undone)

- **L2-A, staging.** The new classes share `geom.js`'s global names, so they cannot join the core's compile until `geom.js` leaves.
  Until Task 6, `sh3djs/tsconfig.geom.json` compiles `src/core/lib/geom/` and `src/core/lib/stroke/` alone (with `src/core.js`'s
  bridges loaded first, as the page does) and `tests/unit/support/geom.mjs` loads that build in a fresh vm context; c8, the coverage
  record and the strict check include it. Task 6 removes the staging. Cost if wrong: a staged class compiles alone but not in the core;
  Task 6 fixes it.
- **L2-B, the reference for geom is OpenJDK 21**, as the spec says, including where OpenJDK 21 differs from the OpenJDK 8 that
  `geom.js` converts (for example `Path2D.getBounds2D`, tight around curves since JDK 19). Each such difference the editor reaches is a
  defect. Cost: a bound or a hit test that changes, as desktop Sweet Home 3D on a recent Java already shows it.
- **L2-C, the reference for the stroke is `stroke.min.js`.** OpenJDK 21 strokes with Marlin, whose outlines differ from Pisces (measured
  2026-12-13: `-Dsun.java2d.renderer=…PiscesRenderingEngine` still gives Marlin on 21.0.13), and no JDK 8 runs here. The port follows
  OpenJDK 8's Pisces source and must give `stroke.min.js`'s segments to the bit (its double arithmetic, as the page draws today). The
  spec's "checked against OpenJDK 21" is replaced by this. Cost: outlines stay Pisces's, not Marlin's; a Marlin port would be its own
  work.
- **L2-D, names and overloads.** Java's names (`java.awt.geom.Area`, `Rectangle2D.Float`, `PathIterator.SEG_CUBICTO`,
  `BasicStroke.CAP_ROUND`…). Java's overloads the callers use are kept as one TypeScript method with overload signatures and a dispatch on
  the argument count and type (`contains(x, y)`, `contains(point)`, `contains(x, y, w, h)`, `contains(rect)`), never JSweet's mangled
  names; the page's one mangled call (`transform$double_A$int$double_A$int$int`) is renamed at the switch. Float subclasses round with
  `Math.fround` where Java stores a `float`.
- **L2-E, finding the defects.** Every staged fixture case is also played on `geom.js` (or `stroke.min.js`) loaded alone, by the same
  test file in a separate `describe` that only *records* (into the task report, not into an assertion) where the old library differs
  from the reference. Task 6 turns each difference the core or the page reaches into a numbered defect with its failing core-level test.
- **L2-F, exceptions.** Our iterators throw the core's `NoSuchElementException` (`src/core.js`, `javaException`), closing item 66; the
  geom exception (`IllegalPathStateException`; `NoninvertibleTransformException` is not ported, L2-X4) and `InternalError` are made by `javaException` with
  Java's class names, so `instanceof` and the class-name checks the core uses agree.
- **L2-G, licences.** `THIRDPARTY-LICENSE-OPEN-JDK.TXT` covers the port and stays; `docs/FORK.md` records that `geom.js` and
  `stroke.min.js` no longer ship and that `lib/geom/` and `lib/stroke/` are ports of OpenJDK 21 and 8 under GPLv2 with the Classpath
  exception.

## Review Focus

1. **Rooms and walls built from areas with shared or collinear edges, tiny slivers and holes** (a room drawn against a wall, a wall
   joined at a sharp angle) must give OpenJDK 21's `Area` outlines and `isSingular`/`isRectangular`/`isEmpty` answers, not a dropped
   edge or an infinite loop. Task 4 pins degenerate inputs from the core's own uses.
2. **A click exactly on an edge or a corner** (`contains` and `intersects` of `Rectangle2D`, `Path2D`, `Area`, `Line2D.ptSegDist`) must
   answer as Java does on the boundary. Tasks 1, 3 and 4 pin boundary points.
3. **Doors' swing arcs** (`Arc2D` with negative or above-360 extents, zero radius, each closure type) must iterate as Java's. Task 3 pins
   them, and Task 6 makes `SvgPathParser` call our `Arc2D`.
4. **Thick and dashed polylines** with very short or zero-length segments, sharp angles past the miter limit, closed paths and
   a dash phase beyond the pattern must stroke to `stroke.min.js`'s segments. Task 5 pins each.
5. **A non-invertible transform**: nothing in the core, the page or the ported sources inverts a transform (`createInverse`, `invert`,
   `inverseTransform`), so `NoninvertibleTransformException` is not ported (L2-X4, `docs/REFACTOR.md`, L2-T1-6). Task 6 greps the page's
   member calls against the classes and lists any that is missing.

---

### Task 1: The staging, the plan's place in the docs, and the base classes

**Files:**
- Create in `sh3djs/src/core/lib/geom/`: `Shape.ts` (`java.awt.Shape`), `PathIterator.ts`, `Point2D.ts`,
  `IllegalPathStateException.ts`, `AffineTransform.ts` (without `createTransformedShape`, which
  Task 3 adds), `RectangularShape.ts`, `Rectangle2D.ts`, `RectIterator.ts`, `Line2D.ts`, `LineIterator.ts`
- Create: `sh3djs/tsconfig.geom.json`, `tests/unit/support/geom.mjs`, `tests/unit/core/lib/geom-base.test.mjs`,
  `tests/unit/fixtures/geom/base.txt`
- Modify: `.c8rc.json` (include the staged build), `bin/lib/strict-check.mjs` and `bin/lib/coverage-record.mjs` (the staged files
  are checked and recorded like the core's; a file in both configs is refused), `bin/check-build` if it needs the staged build,
  `sh3djs/strict-files.json`, `tests/unit/core/coverage.json`, `docs/TESTING.md` ("Libraries": the staging and how it ends),
  `docs/REFACTOR.md` (a column-0 section "## The libraries wave, plan 2" with "### Rulings of the libraries wave, plan 2", holding
  L2-A to L2-G, inserted before "## Next: carried from the viewcontroller wave")

**Interfaces:**
- Produces: `loadGeom(): object` in `tests/unit/support/geom.mjs`, a fresh global object with `src/core.js` and the staged build
  loaded (and `loadOldGeom(): object`, with `src/core.js`, `lib/vendor/geom.js` and `lib/stroke.min.js`, for L2-E's records); the
  classes above with Java's public members that are reached; `PathIterator.SEG_*` and `WIND_*`.

- [ ] **Step 1: The staging.** Write `tsconfig.geom.json` and `loadGeom`; prove with a one-class test that c8 reports the staged file,
  that `npm run coverage:record` records it, and that `strict-check --check` sees it.
- [ ] **Step 2: Fixture** `base.txt` from OpenJDK 21: for each class, its reached members on ordinary, boundary and degenerate inputs
  (a point on a rectangle's edge and corner, an empty rectangle, `outcode`, `intersectsLine` through a corner, `Line2D.relativeCCW` and
  `ptSegDist` at the ends, `AffineTransform` compositions, `Float` values that round). Members nothing reaches are not ported (L2-X4: no `getType`, `isIdentity`, `createInverse`, `invert`,
  `inverseTransform`, `equals` on `AffineTransform`; no `Rectangle2D.intersect`/`union`/`createIntersection`/`createUnion`/`intersectsLine(Line2D)`;
  no `setFrameFromDiagonal`; no `Line2D.linesIntersect`/`intersectsLine`/`getP1`/`getP2`; no instance `Point2D.distance`/`distanceSq`).
- [ ] **Step 3: Failing tests** in `geom-base.test.mjs`, one per fixture section, bit-exact, plus L2-E's recording `describe`.
- [ ] **Step 4: Run** `node --test tests/unit/core/lib/geom-base.test.mjs`. Expected: FAIL.
- [ ] **Step 5: Implement** the classes from the OpenJDK 21 sources.
- [ ] **Step 6: Run** every gate (no e2e: `sh3djs/dist` does not change). Expected: pass; the record lists the new files at 100/100/100.
- [ ] **Step 7: Commit** `feat(core): java.awt.geom staged; the base classes in our own TypeScript (L2-T1)`.

### Task 2: `sun.awt.geom.Curve` and its orders

**Files:**
- Create in `sh3djs/src/core/lib/geom/`: `Curve.ts`, `Order0.ts`, `Order1.ts`, `Order2.ts`, `Order3.ts` (namespace `sun.awt.geom`)
- Create: `tests/unit/core/lib/geom-curve.test.mjs`, `tests/unit/fixtures/geom/curve.txt`
- Modify: `sh3djs/tsconfig.geom.json`, `sh3djs/strict-files.json`, `tests/unit/core/coverage.json`

**Interfaces:**
- Consumes: Task 1's classes.
- Produces: `Curve`'s statics (`insertMove`, `insertLine`, `insertQuad`, `insertCubic`, `pointCrossingsForPath`/`Line`/`Quad`/`Cubic`,
  `rectCrossingsForPath`/`Line`/`Quad`/`Cubic`, `RECT_INTERSECTS`, `accumulateExtremaBoundsForQuad`/`Cubic`, `round`, `orderof`,
  `prev`, `next`…) and its instance members, the curve list a `java.util.Vector` maps to (`Curve[]`), `Order0`-`Order3`.

- [ ] **Step 1: Fixture** from OpenJDK 21: Java's `sun.awt.geom` is not exported, so the program reaches it with
  `--add-exports java.desktop/sun.awt.geom=ALL-UNNAMED`. It prints the statics on lines, quads and cubics through and beside the
  test point and rectangle (tangent, vertical, horizontal, monotone splits), and each order's members (`XforY`, `TforY`, `getSubCurve`,
  `compareTo`, `getReversedCurve`, the splits `Order2.insert`/`Order3.insert` make).
- [ ] **Step 2: Failing tests**, bit-exact, with L2-E's record.
- [ ] **Step 3: Run** `node --test tests/unit/core/lib/geom-curve.test.mjs`. Expected: FAIL.
- [ ] **Step 4: Implement** from the OpenJDK 21 sources.
- [ ] **Step 5: Run** every gate (no e2e).
- [ ] **Step 6: Commit** `feat(core): sun.awt.geom.Curve and its orders in our own TypeScript (L2-T2)`.

### Task 3: `Path2D`, `GeneralPath` and the curved shapes (worktree, in parallel with Task 4)

**Files:**
- Create in `sh3djs/src/core/lib/geom/`: `Path2D.ts` (with `Path2D.Float`, `Path2D.Double` and their iterators), `GeneralPath.ts`,
  `FlatteningPathIterator.ts`, `QuadCurve2D.ts`, `QuadIterator.ts`, `CubicCurve2D.ts`, `CubicIterator.ts`, `Ellipse2D.ts`,
  `EllipseIterator.ts`, `RoundRectangle2D.ts`, `RoundRectIterator.ts`, `Arc2D.ts`, `ArcIterator.ts`
- Create: `tests/unit/core/lib/geom-shapes.test.mjs`, `tests/unit/fixtures/geom/shapes.txt`
- Modify: `AffineTransform.ts` (`createTransformedShape`), `sh3djs/tsconfig.geom.json`, the strict list, the record

**Interfaces:**
- Consumes: Tasks 1 and 2.
- Produces: the classes above with their reached members; `new java.awt.geom.Path2D.Float(shape?, transform?)`, `moveTo`, `lineTo`,
  `quadTo`, `curveTo`, `closePath`, `append(shape | iterator, connect)`, `transform`, `createTransformedShape`, `getBounds2D` (OpenJDK
  21's, L2-B), `contains`/`intersects` (all overloads reached), `getPathIterator(at, flatness?)`, `getCurrentPoint`, `getWindingRule`,
  `setWindingRule`, `reset`, `clone`; `Arc2D.OPEN`/`CHORD`/`PIE`.

- [ ] **Step 1: Fixture** from OpenJDK 21: each shape's iterator (transformed and not, flattened), bounds, contains and intersects on
  edges and corners, paths with several subpaths, an `append` with `connect` true and false, the winding rules, arcs with negative,
  zero and above-360 extents in each closure type, zero-size ellipses and round rectangles, a `Path2D` built from every other shape.
- [ ] **Step 2: Failing tests**, bit-exact, with L2-E's record.
- [ ] **Step 3: Run** `node --test tests/unit/core/lib/geom-shapes.test.mjs`. Expected: FAIL.
- [ ] **Step 4: Implement** from the OpenJDK 21 sources.
- [ ] **Step 5: Run** every gate (no e2e).
- [ ] **Step 6: Commit** `feat(core): Path2D and the curved shapes in our own TypeScript (L2-T3)`.

### Task 4: `Area` and its machinery (worktree, in parallel with Task 3)

**Files:**
- Create in `sh3djs/src/core/lib/geom/`: `Edge.ts`, `CurveLink.ts`, `ChainEnd.ts`, `Crossings.ts` (with `EvenOdd` and `NonZero`),
  `AreaOp.ts` (with `CAGOp`, `AddOp`, `SubOp`, `IntOp`, `XorOp`, `NZWindOp`, `EOWindOp`), `Area.ts`, `AreaIterator.ts`
- Create: `tests/unit/core/lib/geom-area.test.mjs`, `tests/unit/fixtures/geom/area.txt`
- Modify: `sh3djs/tsconfig.geom.json`, the strict list, the record

**Interfaces:**
- Consumes: Tasks 1 and 2. Shapes for the tests come from Task 1's classes and from plain test-made `PathIterator`s (Task 3's classes
  are not on this branch).
- Produces: `new java.awt.geom.Area(shape?)`, `add`, `subtract`, `intersect`, `exclusiveOr`, `reset`, `isEmpty`, `isPolygonal`,
  `isRectangular`, `isSingular`, `getBounds2D`, `transform`, `createTransformedArea`, `equals`, `contains`/`intersects` (the reached
  overloads), `getPathIterator(at, flatness?)`, `clone`; `Area(shape)` reads any `java.awt.Shape` through its `getPathIterator(null)`.

- [ ] **Step 1: Fixture** from OpenJDK 21: the four operations on rectangles and polygons sharing edges, collinear edges, touching
  corners, nested holes, slivers a float wide, self-intersecting polygons under both winding rules, quads and cubics, empty operands;
  the outline segments, `isRectangular`/`isSingular`/`isPolygonal`/`isEmpty`, bounds and hit tests. Take inputs from the core's own
  uses (`Room`, `Wall`, `PlanController`'s area code) as well as hand cases.
- [ ] **Step 2: Failing tests**, bit-exact, with L2-E's record.
- [ ] **Step 3: Run** `node --test tests/unit/core/lib/geom-area.test.mjs`. Expected: FAIL.
- [ ] **Step 4: Implement** from the OpenJDK 21 sources.
- [ ] **Step 5: Run** every gate (no e2e).
- [ ] **Step 6: Commit** `feat(core): java.awt.geom.Area in our own TypeScript (L2-T4)`.

### Task 5: `BasicStroke` and the Pisces stroker (worktree, after Task 3 is merged; may overlap Task 4)

**Files:**
- Create in `sh3djs/src/core/lib/stroke/`: `Stroke.ts` (`java.awt.Stroke`), `BasicStroke.ts`, `PathConsumer2D.ts`, and the Pisces
  classes the stroking reaches (`Stroker.ts`, `Dasher.ts`, `Curve.ts`, `Helpers.ts`, `TransformingPathConsumer2D.ts`… under
  `sun.java2d.pisces`)
- Create: `tests/unit/core/lib/stroke.test.mjs`, `tests/unit/fixtures/stroke/strokes.txt`
- Modify: `sh3djs/tsconfig.geom.json`, the strict list, the record

**Interfaces:**
- Consumes: Tasks 1 to 3 (`Path2D.Float` is the stroked shape).
- Produces: `new java.awt.BasicStroke(width?, cap?, join?, miterLimit?, dash?, dashPhase?)` with Java's argument checks and messages,
  `CAP_BUTT`/`CAP_ROUND`/`CAP_SQUARE`, `JOIN_MITER`/`JOIN_ROUND`/`JOIN_BEVEL`, `createStrokedShape(shape): java.awt.Shape`,
  `getLineWidth`, `getEndCap`, `getLineJoin`, `getMiterLimit`, `getDashArray`, `getDashPhase`, `equals`, `hashCode`.

- [ ] **Step 1: Fixture** (L2-C): a Node program in the fixture's `#` lines loads `src/core.js`, `lib/vendor/geom.js` and
  `lib/stroke.min.js` in a vm context and prints, exactly, the segments `createStrokedShape` gives for every cap and join, miter limits
  around the angle, dashes with phases beyond the pattern, zero-length and very short segments, closed and open paths, quads and cubics,
  the core's and the page's own strokes (`Polyline`'s, `PlanComponent`'s, `graphics2d.js`'s), and the constructor's refusals.
- [ ] **Step 2: Failing tests**, bit-exact.
- [ ] **Step 3: Run** `node --test tests/unit/core/lib/stroke.test.mjs`. Expected: FAIL.
- [ ] **Step 4: Implement** from OpenJDK 8's sources.
- [ ] **Step 5: Run** every gate (no e2e).
- [ ] **Step 6: Commit** `feat(core): BasicStroke and the Pisces stroker in our own TypeScript (L2-T5)`.

### Task 6: The switch: `geom.js` and `stroke.min.js` removed

**Files:**
- Modify: `sh3djs/tsconfig.core.json` (the geom and stroke files first, before `types/`), `sh3djs/src/core/types/sweethome3djs.d.ts`
  (its `BasicStroke` declaration goes), the core's call sites whose types change, `sh3djs/src/*.js` call sites (the mangled
  `transform$double_A$int$double_A$int$int`, any member we did not write), `sh3djs/src/core/lib/svgpath/SvgPathParser.ts` (its
  `ArcIterator` port, rotation and append go: it calls our `Arc2D`, L1-T8-2), `dev/index.html`, `bin/lib/build-dist.mjs`,
  `tests/unit/support/core.mjs` (`SOURCES`), the geom and stroke tests (they load the core), `.c8rc.json`, `bin/lib/strict-check.mjs`,
  `bin/lib/coverage-record.mjs`, `docs/TESTING.md`, `docs/FORK.md` (defects from 593; "Our own libraries"; the vendored-files table)
- Delete: `sh3djs/lib/vendor/geom.js`, `sh3djs/lib/stroke.min.js`, `sh3djs/src/core/types/j4ts-awtgeom.d.ts`,
  `sh3djs/dist/lib/geom.min.js`, `sh3djs/dist/lib/stroke.min.js`, `sh3djs/tsconfig.geom.json`, `tests/unit/support/geom.mjs`

**Interfaces:**
- Consumes: Tasks 1 to 5; the L2-E records of their reports.
- Produces: a page and a core with no vendored script.

- [ ] **Step 1:** Merge Tasks 3, 4 and 5 (each already merged when its review closed; check `git log`).
- [ ] **Step 2: Defects.** For each L2-E difference the core or the page reaches, a failing core-level test citing the reference
  (written while `geom.js` still loads, so it fails), numbered from 593.
- [ ] **Step 3: The switch** as listed above; every page member the page code calls on a geom or stroke object exists (grep the page's
  member calls against the classes; list them in the report).
- [ ] **Step 4: Run** every gate, e2e included. Expected: pass, the Step 2 tests now pass, `grep -rl 'geom.min.js\|stroke.min.js'
  sh3djs/dist dev bin tests` prints nothing.
- [ ] **Step 5: Commit(s)** `feat(core): java.awt.geom and the stroke are ours; geom.js and stroke.min.js removed (L2-T6, defects …)`,
  one commit per defect where the fixes separate (L1-X6).

### Task 7: Close, final review and its fix wave

**Files:**
- Modify: `docs/REFACTOR.md` (the plan's closing account; the carry list: no vendored library left, item 66 and L1-T8-2 closed, next
  the page-code wave), `docs/FORK.md`, `docs/TESTING.md`, `docs/TYPING.md`, `docs/INSTALL.md` (the dist's file list),
  `docs/FEASIBILITY.md`, `CLAUDE.md` (Status), the memory note.

- [ ] **Step 1:** An independent review of the whole plan's diff (opus, in slices), with this plan, the spec and the Review Focus.
- [ ] **Step 2:** One fix wave for what it finds (defects numbered on), then a re-review of the fixes.
- [ ] **Step 3:** The docs above, figures measured after the last fix. Every gate.
- [ ] **Step 4: Commit** `docs: the libraries wave, plan 2, done`.
