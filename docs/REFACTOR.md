# Step 1d: the model refactor, file by file

Spec: `docs/superpowers/specs/2026-11-23-model-refactor-design.md`. One row per file of `sh3djs/src/core/model/`: its lines and its
`any` count at 197aa6d (the start of Step 1d) and now, and the stage it has reached (`npm run refactor:status`; docs/TESTING.md,
"Refactoring a class: the three stages": 0 not yet covered, 1 covered with the leftovers set aside or still in the source, 2
leftovers removed from the source, 3 rewritten and on the strict list `sh3djs/strict-files.json`). `PieceOfFurniture.ts` read 1
from 2026-11-25 (Ruling U) until plan 2, Task 3: covered, but its namespace held the lazy static `IDENTITY_ROTATION_$LI$`, now a plain
namespace constant (defect 31). Lines are `wc -l` (`git show 197aa6d:<path> | wc -l` for the
baseline); `any` is the count of `bin/lib/count-any.mjs` (`any` type keywords, read from the syntax tree). Each stage commit of a
class updates its rows and the total.

At the end of plan 4 (2026-11-27, the commit `docs: step 1d done (plan 4)`), Step 1d is done: all 62 files at stage 3 (52
after plan 3; plan 4 added `CatalogPieceOfFurniture`, `CatalogDoorOrWindow`, `CatalogLight`, `CatalogShelfUnit`,
`HomePieceOfFurniture`, `HomeDoorOrWindow`, `HomeFurnitureGroup`, `HomeLight`, `HomeShelfUnit` and `Home`), none set aside and no
leftover in the source; the model holds 17641 lines and 0 `any` (21098 and 1084 after plan 3), the whole core 2244 `any` (3328
after plan 3) and 5288 `tsc --strict` errors (7398 after plan 3; `docs/TYPING.md`). Plan 4 fixed defects 105-209, Step 1d
defects 16-209 (`docs/FORK.md`). Its rulings are in "Rulings of plan 4" below; what it leaves, in "Next: carried from the viewcontroller wave"
(first written as "Next wave (io, then viewcontroller)"). The fix round of plan 4's final review (2026-11-27, the commits after that one, up to
`docs: final review fix round of plan 4`) fixed defects 210-219 (Step 1d: 16-219), closed next-wave item 22 and left every file at
stage 3; the model then holds 17639 lines (`Label.ts` and `Polyline.ts` one more each, `HomeObject.ts` four fewer), the core still
2244 `any` and 5288 `tsc --strict` errors. The table below is the state after that fix round.

At the end of plan 3 (2026-11-26, the commit `docs: step 1d plan 3 done`; no defect cap, the user's answer U-3): 52 of the 62
files at stage 3 (29 after plan 1, 42 after plan 2; plan 3 added `FurnitureCatalog`, `FurnitureCategory`, `HomeApplication`,
`ObjectProperty`, `DimensionLine`, `Compass`, `HomeEnvironment`, `Polyline`, `Room`, `Wall`), 10 at stage 0 (the furniture classes
and `Home`, plan 4's), none at 1 or 2; the model holds 21098 lines and 1084 `any` (23073 and 1358 after plan 2, 24027 and 1573
after plan 1), the whole core 3328 `any` (3605 after plan 2; `docs/TYPING.md`). Plan 3 fixed defects 46-104 (`docs/FORK.md`; 98-104 in the fix round of its final review).

| File | Lines 197aa6d | `any` 197aa6d | Lines at close | `any` now | Stage |
|---|---:|---:|---:|---:|---:|
| `AspectRatio.ts` | 60 | 1 | 80 | 0 | 3 |
| `BackgroundImage.ts` | 212 | 10 | 127 | 0 | 3 |
| `Baseboard.ts` | 164 | 16 | 128 | 0 | 3 |
| `BoxBounds.ts` | 132 | 2 | 99 | 0 | 3 |
| `Camera.ts` | 505 | 30 | 324 | 0 | 3 |
| `CatalogDoorOrWindow.ts` | 459 | 162 | 364 | 0 | 3 |
| `CatalogItem.ts` | 44 | 0 | 33 | 0 | 3 |
| `CatalogLight.ts` | 256 | 148 | 225 | 0 | 3 |
| `CatalogPieceOfFurniture.ts` | 2663 | 369 | 981 | 0 | 3 |
| `CatalogShelfUnit.ts` | 101 | 2 | 110 | 0 | 3 |
| `CatalogTexture.ts` | 425 | 39 | 272 | 0 | 3 |
| `CollectionChangeSupport.ts` | 87 | 9 | 142 | 0 | 3 |
| `CollectionEvent.ts` | 108 | 6 | 91 | 0 | 3 |
| `CollectionListener.ts` | 33 | 0 | 38 | 0 | 3 |
| `Compass.ts` | 1084 | 14 | 989 | 0 | 3 |
| `Content.ts` | 26 | 0 | 26 | 0 | 3 |
| `DamagedHomeRecorderException.ts` | 74 | 5 | 55 | 0 | 3 |
| `DimensionLine.ts` | 831 | 30 | 617 | 0 | 3 |
| `DoorOrWindow.ts` | 70 | 0 | 53 | 0 | 3 |
| `Elevatable.ts` | 39 | 0 | 30 | 0 | 3 |
| `FurnitureCatalog.ts` | 148 | 7 | 130 | 0 | 3 |
| `FurnitureCategory.ts` | 139 | 8 | 111 | 0 | 3 |
| `Home.ts` | 2425 | 226 | 1956 | 0 | 3 |
| `HomeApplication.ts` | 154 | 12 | 117 | 0 | 3 |
| `HomeDescriptor.ts` | 70 | 0 | 59 | 0 | 3 |
| `HomeDoorOrWindow.ts` | 528 | 14 | 441 | 0 | 3 |
| `HomeEnvironment.ts` | 995 | 44 | 560 | 0 | 3 |
| `HomeFurnitureGroup.ts` | 1488 | 35 | 1181 | 0 | 3 |
| `HomeLight.ts` | 196 | 17 | 206 | 0 | 3 |
| `HomeMaterial.ts` | 162 | 23 | 132 | 0 | 3 |
| `HomeObject.ts` | 233 | 30 | 321 | 0 | 3 |
| `HomePieceOfFurniture.ts` | 2690 | 96 | 1820 | 0 | 3 |
| `HomePrint.ts` | 285 | 19 | 181 | 0 | 3 |
| `HomeRecorder.ts` | 51 | 0 | 37 | 0 | 3 |
| `HomeShelfUnit.ts` | 150 | 15 | 172 | 0 | 3 |
| `HomeTexture.ts` | 637 | 66 | 260 | 0 | 3 |
| `IllegalHomonymException.ts` | 45 | 1 | 39 | 0 | 3 |
| `InterruptedRecorderException.ts` | 43 | 1 | 36 | 0 | 3 |
| `Label.ts` | 415 | 9 | 308 | 0 | 3 |
| `Level.ts` | 286 | 11 | 211 | 0 | 3 |
| `Library.ts` | 74 | 0 | 48 | 0 | 3 |
| `Light.ts` | 39 | 0 | 33 | 0 | 3 |
| `LightSource.ts` | 120 | 6 | 75 | 0 | 3 |
| `NotEnoughSpaceRecorderException.ts` | 49 | 1 | 38 | 0 | 3 |
| `ObjectProperty.ts` | 310 | 29 | 293 | 0 | 3 |
| `ObserverCamera.ts` | 322 | 16 | 264 | 0 | 3 |
| `PatternsCatalog.ts` | 82 | 4 | 72 | 0 | 3 |
| `PieceOfFurniture.ts` | 261 | 0 | 154 | 0 | 3 |
| `Polyline.ts` | 1125 | 70 | 852 | 0 | 3 |
| `RecorderException.ts` | 50 | 3 | 55 | 0 | 3 |
| `Room.ts` | 995 | 13 | 776 | 0 | 3 |
| `Sash.ts` | 98 | 0 | 76 | 0 | 3 |
| `Selectable.ts` | 67 | 0 | 42 | 0 | 3 |
| `SelectionEvent.ts` | 77 | 9 | 65 | 0 | 3 |
| `SelectionListener.ts` | 32 | 0 | 27 | 0 | 3 |
| `ShelfUnit.ts` | 38 | 0 | 30 | 0 | 3 |
| `TextStyle.ts` | 390 | 29 | 212 | 0 | 3 |
| `TextureImage.ts` | 56 | 0 | 39 | 0 | 3 |
| `TexturesCatalog.ts` | 121 | 7 | 113 | 0 | 3 |
| `TexturesCategory.ts` | 139 | 8 | 108 | 0 | 3 |
| `Transformation.ts` | 87 | 4 | 126 | 0 | 3 |
| `Wall.ts` | 1580 | 48 | 1079 | 0 | 3 |
| **62 files** | 24625 | 1724 | 17639 | 0 | |

("Lines at close" is `wc -l` at the close of plan 4's fix round, c876408, 2026-11-27; it is not today's count: the files hold 17213 lines in all when measured on 2026-12-08, after the viewcontroller wave and the audit pass edited them.)

## Rulings of plan 4

Plan 4 (`docs/superpowers/plans/2026-11-27-model-refactor-batch4.md`) ran under the user's answers U-1 to U-3 and the rulings of plans
2 and 3. Its own rulings are those made writing it (P4-A to P4-F, summarised from the plan's "Rulings made writing this plan") and
those of its controller while it ran (PF4-1 to PF4-7 and the unnumbered ones after them, from the controller's ledger, which is not
committed: this section is their record). Each line: what was decided; why; the cost if it was wrong. Each can be undone.

- **P4-A**, one plan, nine tasks: the catalogue furniture family, the home furniture family and `Home` in one plan, the families
  ordered inside it (base before subclass, P2-B; a family's stages 1 and 2 together, spec "Order"); why: the user asked for plan 4 to
  be written and run, and a split into "furniture" and `Home` plans was not needed; cost: one long plan instead of two, nothing done
  differently.
- **P4-B**, the next wave: the carried items that need `io/`, `viewcontroller/` or page changes wait for the next wave (spec,
  non-goals and "After this wave": `io/` next): items 2, 3 (`videoSpeed`, the `Room` and `Label` angles, PR-8's `move` sums), 5, 6
  (except `HomePieceOfFurniture`'s 2), 9, 13, 17, 19 (`HomeFurnitureController`'s part), 20, 22, 23, 29 and 39 of the batch-4 list
  below; why: the model refactor changes no controller, io or page file beyond PF4-4; cost: these mismatches stay a wave longer, and
  none has a live caller that shows it today. They are rewritten in "Next: carried from the viewcontroller wave" below.
- **P4-C**, the upstream caches (items 10 and 11) stay as Java has them: `Polyline`'s stale path and shape and `Wall`'s one shape for
  both outlines are upstream's own behaviour, pinned by tests; why: the fork's rule is Java fidelity; cost: a hit test after a
  thickness or cap change, or after a neighbour's move, uses the old shape until the points change; the fix is the one each item
  names.
- **P4-D**, the shared clone ruling (item 18, PF-6): `HomeObject.clone` makes `Object.create(Object.getPrototypeOf(this))` and copies
  the own fields, so a clone no longer reads through to a field its original gets later (defect 105); done first (Task 1), and the
  furniture and `Home` clone sites rewritten on it (Tasks 6 and 8); why: Java's `clone` copies the fields and shares nothing
  afterwards; cost: anything that relied on the read-through breaks (no caller is known to; the e2e suite is the net).
- **P4-E**, the float witness pass (items 4 and 38) is model-only and bounded: each item-4 site of a stage-3 class gets at least 20 000
  inputs near its decision edge through the OpenJDK 21 harness (`docs/TESTING.md`); a site with a witness (a boolean or an integer
  that differs, or a value beyond P3-C's tolerance) is a defect fixed with `Math.fround` (PR-5), a site without one stays P3-C and is
  listed with the count searched; `geom.js`'s `*.Float` classes are page-library code and unchanged; why: defects 96-104 were found
  so; cost: either rounding calls that were not needed, or a float site left in doubles that a later witness shows. Every site had a
  witness (defects 110-141). The final review found a shared site outside item 4's list, the rectangle of every
  `intersectsRectangle` (defects 210-217), and the ground elevation sum of `Label` and `Polyline` that defect 166 had fixed in
  `HomePieceOfFurniture` only (defects 218 and 219): see "The final review's fix round" below.
- **P4-F**, the `Collator` bridge's PRIMARY strength (items 7 and 27): `Collator.getInstance()` gains `setStrength(Collator.PRIMARY)`
  and `getCollationKey`, as OpenJDK 21's root-locale collator compares them, tested against Java-printed orders;
  `CatalogPieceOfFurniture.compareTo` and `CatalogTexture`'s filter move to it, and the filters' `{}` caches become `Map`s; why: one
  bridge for Java's collator; cost: a furniture category's order differs from Java's for names with accents or case (the bridge's
  test pins Java's order). Its limit is PF4-5.
- **PF4-1** (pre-flight): Task 1 moves `CatalogTexture`, a stage-3 file, to the PRIMARY bridge and its `{}` filter cache to a `Map`
  (defect 107); why: P4-F names it and no other task touches a stage-3 file there; cost: one more file in Task 1.
- **PF4-2** (pre-flight): the recorder-keys test of Review Focus 5 is `tests/unit/core/recorder-keys.test.mjs`, one test per class,
  each task adding its classes; why: one shared place; cost: none.
- **PF4-3** (pre-flight): item 26 fixes the tests of finished files (`PieceOfFurniture.test.mjs:24`, `Label.test.mjs:112`) only by
  adding assertions or comments, never by deleting or weakening one; why: a stage-1 test stays unchanged; cost: none.
- **PF4-4** (pre-flight): page code changes only for the renames of collapsed overloads and for a behaviour change the task's own
  model change would otherwise cause (defect 57's precedent); every other page mismatch is carried; why: the spec's non-goals; cost:
  page mismatches wait for the next wave (Task 3's two findings in `DefaultFurnitureCatalog.js`).
- **PF4-5** (Task 1): the `Collator` bridge stays on ICU (`Intl.Collator`). Where Java's `RuleBasedCollator` differs (`ß` and `Œ`
  expansions at SECONDARY, spaces and hyphens ignorable at PRIMARY, 52 of the 436 bundled category sorts) it is a limit of the
  language runtime, like the Unicode-version ruling (PF-14), listed in `docs/FORK.md`, "Findings left unfixed", and carried, not
  ported; why: porting Java's collation rules table is a project of its own, and the order before Task 1 was already ICU's, so no
  answer changed; cost: 52 category orders differ from desktop Sweet Home 3D (`"Table ronde"` before `"Tableau"`); the fix is a port
  of Java's default rules or a pre-pass for its ignorables.
- **PF4-6** (Task 5): where `geom.js`'s double arithmetic (`RectIterator`, `GeneralPath`) changes a hit-test answer against Java (a
  boolean witness, PR-5), the model builds its outline at the call site from Java's float values, through the bridge `Path2DFloat` of
  `sh3djs/src/core.js`; a model-side fix, numbered, `geom.js` unchanged (P4-E). Applied in Task 5's fix rounds to
  `HomePieceOfFurniture` (1632 of 60 000 `intersectsRectangle` answers differed; 300 000 agree after the fix), to `ObserverCamera`'s
  residual, and to every stage-3 class with a witness, `Compass` and `DimensionLine` (defects 168 and 170-174), and in the final
  review's fix round to the query rectangle of the eight `intersectsRectangle` methods (`Path2DFloat.spanningRectangle`, defects
  210-217); why: U-3 and PR-5, with the fix out of page-library code; cost: a few more `Math.fround`'ed outlines.
- **PF4-7** (Task 5): Tasks 6 and 7 may drop JSweet's mangled field names (`HomeFurnitureGroup`'s and any other class's); each
  recorder-key change is listed under item 12 and in `docs/FORK.md`, "Recorder keys renamed for Step 2", and the recorder-keys test
  keeps the old names in a comment. Used once: `HomeFurnitureGroup`'s six fields became `groupResizable` ... `groupCurrency` (Task 7);
  why: no reader of the records exists yet (Step 2 is unbuilt), and the names are conversion artefacts; cost: Step 2 reads the new key
  names.

The controller's rulings without a number, in task order (same form):
- *Only `core.min.js` is checked for ASCII* (Task 1 review): a non-ASCII character in `core.min.js` is a loading risk and was removed;
  `sweethome3d.min.js` keeps upstream's raw accented regexes (`CoreTools.js`, as imported); why: upstream's file loads as it always
  did; cost: none.
- *Overflow and underflow witnesses* (Task 2): defects 123, 134-136 and 139 count under PR-5, as defect 86's `Infinity` did; why: PR-5
  lists overflow as a discrete result, and the precedent stands; cost: five rounding sites that differ only for extreme coordinates.
- *Sites beyond item 4* (Task 2): float differences found in the same classes beyond item 4's list, and in `Label` (defect 141), are
  fixed where they are found; why: U-3, every mismatch found is fixed where it is found; cost: a larger task diff.
- *Message-only NullPointerException changes* (Task 4): a null tag or null sashes that now give the runtime's `TypeError` with another
  message at the same point are not numbered defects; why: the same `TypeError` at the same point, no side effect moved, as
  `docs/TESTING.md`, "Java exceptions in the core", prescribes and e8eb61a and 5cb7f5b did; cost: none.
- *`CatalogPieceOfFurniture.isContent`'s typed view* (Task 4 review): its typed view of `value.constructor` is accepted as a
  documented structural view, like `HomeObject.isContent`'s; why: the class's `__interfaces` JSweet writes is the only runtime trace
  of Java's `instanceof Content`; cost: one unchecked runtime-shape claim.
- *An assertion for a stage-1 helper* (Task 4 review): it moves to a test of its own; PF4-3 is not extended; why: stage-1 tests stay
  untouched; cost: none.
- *`getValueAddedTax`'s scale* (Task 5): it keeps the adapter's Big.js scale 2, tested as written (the `@Replace` rule of
  `docs/TESTING.md`, "Expected values") and listed in `docs/FORK.md`; why: Big.js keeps no scale, and the adapter writes `scale()` as 2;
  cost: none beyond upstream's adapter (the tax of a price whose scale is not 2 is rounded otherwise: `1.96` where Java gives `2` for
  `10` and `0.196`).
- *An explicit trailing `undefined`* (Task 6 review): `new HomeDoorOrWindow(piece, undefined)` (and the same call of the piece, light
  and shelf unit) now takes the two-argument shape and throws, where stage 0 took the one-argument shape; noted, no change; why: Java
  cannot make that call, its arity is fixed at compile time; cost: a JS caller passing an explicit `undefined` gets a `TypeError`.
- *`isTopAtLevel`'s level* (Task 7 review): it takes the level `isAtLevel` read, where Java's private `isTopAtLevel` reads
  `this.level` again; accepted; why: the two differ only if a `Level` getter changes the piece's level, which no call can; cost: none
  reachable.
- *Serialization-only helpers* (Task 8): PR-9 extends to the helpers only Java's `writeObject` uses; why: serialization-only code,
  which the JS edition never runs; cost: those helpers are gone.
- *`Home(Home)` is public* (Task 8): TypeScript requires every overload of a constructor to have one visibility, and Java's copy
  constructor is narrower; its TSDoc says so; cost: one wider API member.
- *`getPieceOfFurnitureGroup`'s null piece* (Task 8 review): fixed in Task 8 as defect 209 under U-3, since the task owns the file;
  cost: one more defect number.
- *Names in NullPointerException messages* (Task 8 review): one rule. A parameter is named as defect 53 did; a synthetic local, which
  javac never names, keeps the `<localN>` OpenJDK 21 prints; a real source local is checked by compiling with `-g` (`docs/TESTING.md`,
  "The OpenJDK 21 harness"); why: one rule for every message (defects 184, 196, 206, 209); cost: a message differs from what a JDK
  run without `-g` prints.
- *The dev harness's PHP warnings* (Task 8 review): carried (batch-4 item 41), not fixed in a model task; why: dev harness, not
  shipped, no test outcome depends on them; cost: noise in the e2e log.

The final review's fix round (2026-11-27; findings in the controller's scratch, not committed). Its controller's rulings, in the
same form:
- *One bridge for Java's float rectangle* (I1): `Path2DFloat` gains `spanningRectangle(x0, y0, x1, y1)`, geom.js's
  `Rectangle2D.Float` holding the four floats `new Rectangle2D.Float(x0, y0, 0, 0)` and `add(x1, y1)` store (the corners rounded
  first, as Java's parameters are floats), tested against OpenJDK 21; all eight `intersectsRectangle` use it, one defect per method
  with a witness (every one had one: 210-217), and a site without a witness after 20 000 inputs would have used it unnumbered; why:
  one shared way, no duplicate (PF4-6); cost: none beyond the eight call sites.
- *The ground elevation sums* (I2): `Label` and `Polyline` take `Math.fround` as defect 166 did (defects 218, 219); why: the same Java
  line, PR-5's overflow; cost: none reachable.
- *Message names* (M1): the three messages written before the Task 8 rule follow it (a message-only change, unnumbered, Task 4's
  ruling); *the clone copy* (M5): `HomeObject.clone` copies with `Object.assign`, as the other clones do; *the ASCII check* (M3):
  a module with a unit test, `bin/lib/ascii-check.mjs`; *the runtime floor* (M4): listed once, `docs/TYPING.md`, "Known limits of the
  declarations"; why: the review's minors, each cheap; cost: none.
- *An alias of an alias* (next-wave item 21) stays carried; why: it fails safe and no core file writes one; cost: none until one is
  written.

## The io wave

The wave that followed Step 1d (2026-11-30 to 2026-12-01; plan `docs/superpowers/plans/2026-11-27-io-refactor.md`, process of the Step 1d
spec): the four files of `sh3djs/src/core/io/` taken through the three stages, and the floats a home saves made Java's (item 1 of
the old next-wave list). Seven tasks: 1, the tooling (`npm run refactor:status` lists the `io/` files beside the model files, the
`Float.toString` and `Float.parseFloat` bridges, the `Path2DFloat` helper for a turned float path, the `NumberFormatException`
bridge); 2, `XMLWriter`; 3, `ObjectXMLExporter` and `HomeXMLExporter` to stage 2; 4, `HomeXMLHandler` to stage 2; 5, Java's floats in
the model and the io; 6, the strict rewrites of the exporter and the handler; 7, these documents. Every file is at stage 3 and on
the strict list (`npm run refactor:status`: 62 model files and 4 io files, all 3; none set aside, no leftover in the source).

| File | Lines 3f253bf | `any` 3f253bf | Lines at close | `any` now | Stage |
|---|---:|---:|---:|---:|---:|
| `HomeXMLExporter.ts` | 1572 | 260 | 1207 | 0 | 3 |
| `HomeXMLHandler.ts` | 1966 | 113 | 2023 | 0 | 3 |
| `ObjectXMLExporter.ts` | 73 | 3 | 68 | 0 | 3 |
| `XMLWriter.ts` | 284 | 28 | 283 | 0 | 3 |
| **4 files** | 3895 | 404 | 3581 | 0 | |

("Lines at close" is `wc -l` at the close of the io wave, 7988d8d, 2026-12-01: `HomeXMLExporter` 1207, `HomeXMLHandler` 2023, `ObjectXMLExporter` 68, `XMLWriter` 283. Measured on 2026-12-08 the four files hold 1203, 1863, 67 and 283 lines, 3416 in all, after the viewcontroller wave and the audit pass.)

Final numbers (2026-12-01): defects 220-290 fixed (71; 16-290 with Step 1d; `docs/FORK.md`); the whole core 1840 `any` (2244 at the
wave's start; 0 in the model and in `io/`) and 5113 `tsc --strict` errors (5288; `docs/TYPING.md`); 1814 unit tests; the golden
files unchanged but for the float texts of Task 5, each listed with its defect and checked against Java's float of the old text
(`golden/*.pre-floats.xml`). Task 5's cost, measured: saving about 5 times slower, opening about 1.35 times (next-wave item 25).
The core's runtime floor rose from ES2018 to ES2020: `Float.toString`, `Float.parseFloat` and the `Integer` and `Long` parses call
`BigInt`, at their first call, not when the script loads (`docs/TYPING.md`, "Known limits of the declarations"; the final review's I1
made it lazy again, with the `\p{Nd}` RegExp of `core.js`).

### Rulings of the io wave

Those made writing the plan (P5-A to P5-D, from its "Rulings made writing this plan"), those made before it ran (PF5-1) and those of
its controller while it ran (T3-1 to T7-1). Each line: what was decided; why; the cost if it was wrong. Each can be undone.

- **P5-A**, the io wave follows the Step 1d spec: its stages, gates and process apply to `io/`; `viewcontroller/` waits for the user's
  demo and this plan stops after `io/`. Why: the spec's "After this wave". Cost: none, the process is the same one.
- **P5-B**, the stage tooling covers `io/`: `npm run refactor:status` lists the io files beside the model files, so stage 3 is checked
  the same way. Why: one measure for both folders. Cost: a small change to `bin/lib/refactor-status.mjs` and its test.
- **P5-C**, a saved home writes Java's floats: the model setters and sums take `Math.fround` where Java stores a float,
  `XMLWriter.writeFloatAttribute` and `HomeXMLExporter.floatToString` write `Float.toString` (`3.1415927`, `1.0E-5`), and
  `HomeXMLHandler` reads float attributes as `Float.parseFloat` does. Why: a home saved by the desktop editor must read, and write
  back, its own texts. It is a change of the written values, not of the format or the schema. Cost: saved homes differ in the last
  digits from before; Task 5's commits are separate and revert as a block.
- **P5-D**, the `Path2DFloat` helper for a turned float path (`createTransformedShape`, beside `rectangle`, `ellipse` and
  `spanningRectangle`): `HomeFurnitureGroup` needs it. Why: the group's piece outlines are `Path2D.Float`s turned by Java and rounded
  to floats at every point. Cost: none.
- **PF5-1**, the existing `tests/unit/core/io/*.test.mjs` files are the stage-1 test homes, and the golden copies from before the
  floats are named `golden/<name>.pre-floats.xml`. Cost: none.
- **T3-1**, the audit change of Task 3 (`bin/lib/java-signatures.mjs` recognises the bridge methods javac makes for a generic
  override, so the removed dispatchers do not flag a false `inherited-unreachable`) is in scope: the stage-2 removal needed it, and it
  has a test written first. Cost: a real `inherited-unreachable` shape hidden; the task's review checked it masks none.
- **T3-2**, Java's `ClassCastException` on a raw-typed call of an exporter's override is not reproduced (the wrong-class object goes
  into the typed override); it stays in `docs/FORK.md`, "Findings left unfixed". Why: the TypeScript types guard typed callers. Cost:
  a raw JavaScript caller gets another error.
- **T3-3**, `HomeXMLExporter.getId`'s message names the JavaScript constructor (`String`) for a value outside the core, not
  `java.lang.String`: a runtime limit with a test, not a numbered defect. Cost: one message text.
- **T4-1**, in stage 2 the handler's float `catch (NumberFormatException)` blocks were removed (JavaScript's `parseFloat` never throws,
  so they were unreachable); Task 5 restored each with Java's message when it switched to `Float.parseFloat` (each site carried a
  comment). Cost: a site forgotten; the review of Task 5 checked each against the comments.
- **T4-2**, Java's expected outputs for the handler live in fixture files (`tests/unit/fixtures/home-xml-handler/cases.txt` and
  `java-output.txt`, the probe as `#` lines), as `docs/TESTING.md` describes. Cost: fixture upkeep only.
- **T4-3**, new bridges in `sh3djs/src/core.js` outside the task's file list (`Integer.parseInt`, `Long.parseLong` and
  `parseLongToInt`, `BigDecimal.parse`, `JavaString.split`, `ClassCastException`): the handler's Java calls them, and each is tested
  against OpenJDK 21 fixtures (`tests/unit/fixtures/java-parse/`). Cost: a bridge bug reaches every later caller.
- **T4-4**, defect 234 is one number for the catch-all against `catch (IllegalArgumentException)` pattern that recurs in four
  methods (reachable only through a `resolveObject` override); defects 229 and 233 stay separate. Cost: one row covers four sites.
- **T4-5**, the handler fixture compared numbers to 6 significant digits while the model still held doubles; Task 5 compared them
  exactly once floats were Java's. Cost: a 7th-digit mismatch hidden until then.
- **T4-6**, defect 250 (a `NumberFormatException` is no longer swallowed by the handler's `IllegalArgumentException` catches: in Java
  it is a subclass, in the JS edition its bridge is not an instance of the other, so the helper checks `__classes`,
  `docs/TESTING.md`) was numbered beyond the review's list because it is the same family and was confirmed against OpenJDK 21; the two `--allow-drop` records of `Polyline.ts`
  (a V8 block merge, emitted branch only) were accepted with their reasons in the commit. Cost: a real `Polyline` coverage loss
  hidden as a merge; Task 5's review looked again (T5-5).
- **T5-1**, a setter's parameter is not rounded; `Math.fround` goes only where Java stores or casts a result (the earlier defects'
  convention), and the writer and `floatToString` round their inputs, so saved homes are exact. Cost, as amended after its review:
  a caller that passes a non-float double can leave a model one ulp off Java in memory, and a setter that compares its argument
  before storing differs from Java (`HomeFurnitureGroup.setAngle(0.3)` on a group at the float `0.3` turned its pieces and fired three
  events where Java does nothing, reachable from `HomeFurnitureController`); ruling T6-4 changed the convention for those.
- **T5-2**, Task 5's first commit holds the io switch with the `Room` and `Label` angles, because the round-trip test needs both; the
  seven commits revert as a block. Cost: none beyond that block.
- **T5-3**, the moves of `HomePieceOfFurniture`, `Compass` and `ObserverCamera` were fixed beyond item 1's list (defects 284-286), by
  the same idiom. Cost: none.
- **T5-4**, a furniture group's bounds follow OpenJDK 21 (`Rectangle2D.Double`), not the `Rectangle2D.Float` the old item said (defect
  268). Java wins. Cost: none.
- **T5-5**, two more `--allow-drop` records of `Polyline.ts` (a V8 block merge, only an emitted branch left): accepted, and looked at
  again by the final review because they recur. Cost: a real coverage loss hidden.
- **T5-6**, the filter of `golden.mjs` that keeps `*.pre-floats.xml` has no unit test (a break fails `bin/check-build` anyway).
  Cost: none known.
- **T5-7**, prices and VAT are compared numerically in the handler fixture: Big.js keeps no scale (the existing `getValueAddedTax`
  finding in `docs/FORK.md`). Cost: a scale difference is not seen there. Superseded by L1-T6 (defects 580 and 581): `java.math.BigDecimal`
  keeps the scale, the fixture compares the text as Java writes it.
- **T5-8**, the slowdown after Java's floats (saving about 5 times, opening about 1.35 times) is accepted for interactive saves.
  Cost: the page's auto-recovery (`AutoRecoveryManager`, on in `dev/index.html`) already saves each modified home periodically through
  the same exporter, so each of those saves pays it too: about 7 µs per float written, the golden `furniture.xml` exported in 1.3 ms
  instead of 0.25 ms; next-wave item 25.
- **T6-1**, making the files strict did not move the audit's inventory counts: the audit compiles without `strictNullChecks`, so a
  `number | null` argument still resolves to the primitive overload; no tool change, a note in `docs/AUDIT.md`. Cost: none at run time.
- **T6-2**, `XMLWriter`'s two-argument `writeAttribute` and `writeText` take `string | null` (a type change only; `replaceByEntities`
  throws Java's `NullPointerException`) rather than twelve explicit null checks. Cost: a null caller gets the runtime's TypeError.
- **T6-3**, type-only changes outside the task's file list: the material names of `Light`, `CatalogLight` and `HomeLight` are
  `Array<string | null>`, and the declaration of `DefaultUserPreferences` takes a nullable second parameter, because they type what the
  handler stores. Cost: none.
- **T6-4**, a Java `float` parameter that a reachable controller passes a double takes `Math.fround` at entry: defect 287 for the
  group's setters, defect 290 for `scale`, the sizes, positions, angles, name offsets, shininess, wall values, power and `move` of
  `HomePieceOfFurniture`, `HomeDoorOrWindow`, `HomeLight` and `HomeFurnitureGroup` (`scale(1.3)` had differed from Java on 10 of 31
  fixture lines, reachable from `HomeFurnitureController` and `PlanController`). This amends T5-1's convention. Cost: a method
  rounded that no caller reaches.
- **T6-5**, message-only changes stay unnumbered (the exporter's enum getters, the `CUSTOMIZED` polyline `NullPointerException`, the
  handler's `NullPointerException`s on a null home, the naming of the `ClassCastException`), as in plan 4's Task 4. Cost: a message
  that differs from Java's goes unrecorded in `docs/FORK.md`.
- **T6-6**, the members of `HomeXMLExporter` that its inner exporter classes call have no TypeScript modifier, because a namespace
  class cannot reach a `protected` or `private` one; a TSDoc note says so. Cost: wider visibility than Java's.
- **T6-7**, `Wall`, `Room`, `Label`, `Polyline`, `DimensionLine`, `Compass` and the cameras still store the doubles controllers hand
  them: seven model files outside the io wave. Carried as next-wave item 23. Cost: a plan-drawn shape can be one ulp off Java until
  then; saved files stay exact.
- **T7-1**, the `XMLWriter.write(null, 0, 0)` test checks the page's `TypeError` and matches its message by `/null/`, not by its
  full text (V8's wording differs between Node versions); Java's `NullPointerException` message is not reproduced, a runtime limit
  as T3-3's. Cost: a null passed to `XMLWriter.write` raises V8's TypeError wording, not Java's message.


## The viewcontroller wave, plan 1

The first of four plans over `sh3djs/src/core/viewcontroller/` (2026-12-02 to 2026-12-03; plan
`docs/superpowers/plans/2026-12-02-viewcontroller-batch1.md`, process of the Step 1d spec): the views and interfaces,
`LocalizedUndoableEdit`, the photo and video family, the wizard family, the choice and catalogue controllers, and item 23 (Java's
floats at the model's float parameters). Eight tasks: 1, the tooling (`npm run refactor:status` lists the `viewcontroller/` files as a
third table, V1-C); 2, `LocalizedUndoableEdit` and the 16 view and interface files, all three stages; 3, the photo and video family
(defects 291-302); 4, the wizard family to stage 2 (303-311); 5, the wizard family to stage 3 (312-314); 6, the choice and catalogue
controllers (315-324); 7, item 23 in the model (325-337); 8, these documents. Thirty files are at stage 3 and on the strict list
(`npm run refactor:status`: 62 model files, 4 io files and 30 of the 45 viewcontroller files at 3; the other 15 are plans 2-4's, at
stage 0).

| File | Lines a651d6d | `any` a651d6d | Lines at close | `any` now | Stage |
|---|---:|---:|---:|---:|---:|
| `AbstractPhotoController.ts` | 342 | 6 | 322 | 0 | 3 |
| `BackgroundImageWizardController.ts` | 585 | 15 | 403 | 0 | 3 |
| `BaseboardChoiceController.ts` | 297 | 6 | 231 | 0 | 3 |
| `ContentManager.ts` | 79 | 0 | 79 | 0 | 3 |
| `Controller.ts` | 28 | 0 | 28 | 0 | 3 |
| `DialogView.ts` | 32 | 0 | 32 | 0 | 3 |
| `ExportableView.ts` | 68 | 0 | 68 | 0 | 3 |
| `FurnitureCatalogController.ts` | 340 | 27 | 265 | 0 | 3 |
| `FurnitureView.ts` | 57 | 0 | 57 | 0 | 3 |
| `HelpView.ts` | 31 | 0 | 31 | 0 | 3 |
| `HomeView.ts` | 500 | 1 | 500 | 0 | 3 |
| `ImportedFurnitureWizardController.ts` | 1710 | 97 | 962 | 0 | 3 |
| `ImportedFurnitureWizardStepsView.ts` | 32 | 0 | 32 | 0 | 3 |
| `ImportedTextureWizardController.ts` | 676 | 40 | 412 | 0 | 3 |
| `LocalizedUndoableEdit.ts` | 59 | 4 | 58 | 0 | 3 |
| `ModelMaterialsController.ts` | 300 | 4 | 217 | 0 | 3 |
| `Object3DFactory.ts` | 37 | 6 | 45 | 0 | 3 |
| `PageSetupController.ts` | 189 | 5 | 148 | 0 | 3 |
| `PhotoController.ts` | 237 | 4 | 214 | 0 | 3 |
| `PhotosController.ts` | 214 | 9 | 175 | 0 | 3 |
| `PlanView.ts` | 261 | 5 | 261 | 0 | 3 |
| `TextureChoiceController.ts` | 295 | 29 | 233 | 0 | 3 |
| `TextureChoiceView.ts` | 33 | 0 | 33 | 0 | 3 |
| `ThreadedTaskView.ts` | 40 | 0 | 40 | 0 | 3 |
| `TransferableView.ts` | 77 | 2 | 77 | 0 | 3 |
| `VideoController.ts` | 430 | 7 | 372 | 0 | 3 |
| `View.ts` | 41 | 0 | 41 | 0 | 3 |
| `View3D.ts` | 53 | 0 | 53 | 0 | 3 |
| `ViewFactory.ts` | 277 | 31 | 277 | 0 | 3 |
| `WizardController.ts` | 421 | 6 | 349 | 0 | 3 |
| **30 files** | 7741 | 304 | 6015 | 0 | |

(Lines are `wc -l` of the file at a651d6d, the plan's commit, and at the plan's close: closing figures, not today's counts, which later waves changed; `any` is the count of `bin/lib/count-any.mjs`.)

Final numbers (2026-12-03): defects 291-337 fixed (47; 16-337 with Step 1d and the io wave; `docs/FORK.md`); the whole core 1536 `any`
(1840 at the wave's start; 0 in the model, in `io/` and in the 30 files above, 1536 in the 15 files of plans 2-4) and 3890
`tsc --strict` errors (5113; `docs/TYPING.md`); the strict list 96 files (66 at a651d6d); items 4, 5 and 23 closed, 32 and 36 resolved
(`## Next: carried from the viewcontroller wave` below); 1951 unit tests (1814 at the io wave's close). Item 23 changed what the model stores: a constructor or mutator given a double now
holds its float, so a catalogue piece of size `94.4` holds `Math.fround(94.4)`.

The final review's fix round (2026-12-03; its findings I1-I5 and M1-M7): defects 338 and 339 (the two controllers' `setModelRotation`,
ruling V1-FR-2; 16-339 fixed in all), the trace helper's `TypeError` taken for a `NullPointerException` only for a null access (I4,
`docs/TESTING.md`), item 42 (the model's float parameters left, ruling V1-FR-1), items 30, 36, 39 and 41 corrected, the e2e ruling
V1-FR-3 and the `docs/FORK.md` index rows' commands; the core still 1536 `any`, 96 files on the strict list, 1956 unit tests.

### Rulings of viewcontroller plan 1

Those made writing the plan (V1-A to V1-G, summarised from its "Rulings made writing this plan"), and those of its controller and
implementers while it ran, all written here with the prefix `V1-` (the io wave's T3-2, T5-1 and T6-4 are already cited by the plan's
constraints, so the plan's own ids could not reuse them): V1-ID, V1-T1-1, V1-T2-1, V1-T4-1 to V1-T4-8, V1-T5-1 to V1-T5-10, V1-T6-1 to
V1-T6-5 with V1-T6-R1 and V1-T6-R1b, V1-T7-1 to V1-T7-3 with V1-T7-R1 and V1-T7-R2, and the final review's V1-FR-1 to V1-FR-3. Each
line: what was decided; why; the cost if it was wrong.
Each can be undone. Where `docs/FORK.md` states the ruling at its defect, this section cites it.

- **V1-A**, the wave starts now: the user asked on 2026-12-02, and that overrides the spec's "After this wave" (viewcontroller after
  the user's demo). Cost: none to the process; the user's demo may reorder the later plans.
- **V1-B**, the wave is four plans, by family, small families first: 1 this plan; 2 `CompassController`, `ObserverCameraController`,
  `Home3DAttributesController`, `LevelController`, `UserPreferencesController`, `PolylineController`, `LabelController`,
  `DimensionLineController`, `WallController`, `RoomController`; 3 `FurnitureController`, `HomeFurnitureController`, `HomeController`,
  `HomeController3D`; 4 `PlanController` (19 142 lines, perhaps two plans). Why: the families share their inner edit classes and
  carried items. Cost: the batch boundaries move, nothing else does.
- **V1-C**, the stage tooling covers `viewcontroller/`: `refactor:status` lists the folder as a third table, as P5-B did for `io/`
  (`bin/lib/refactor-status.mjs`, its test, `docs/TESTING.md`). Cost: a small change to the tool and its test.
- **V1-D**, `LocalizedUndoableEdit` goes alone and first: its subclasses are inner classes of almost every controller, in every plan,
  so the spec's "a base class and its subclasses together" would drag the folder into one batch. Each inner edit class goes with its
  own controller, against a base already at stage 3. Cost: a merge into the base is not possible later; a later change to it must stay
  strict-clean, which the strict list enforces. Its `__class` and `__interfaces` statics are not `readonly`, because the inner edit
  classes of `Polyline`, `Room` and `WallController` assign their own: a later controller task must keep this.
- **V1-E**, the view interfaces type what the page implements (`View`, `DialogView`, `HelpView`, `ThreadedTaskView`,
  `TextureChoiceView`, `FurnitureView`, `ImportedFurnitureWizardStepsView`, `View3D`, `ExportableView`, `TransferableView`, `PlanView`,
  `HomeView`, `ViewFactory`, `ContentManager`, `Object3DFactory`, `Controller`); `JSViewFactory` and the page views implement them, and
  page JS changes only for renames. Cost: a type that disagrees with a page object shows only at run time, so `npm run e2e` is the check
  (it passed at each task's gates; no page file needed a rename).
- **V1-F**, the wizard family goes whole (`WizardController` with its three subclasses, stages 1 and 2 together, then 3, which is why
  `ImportedFurnitureWizardController` is here), and so does the photo family (`AbstractPhotoController`, `PhotoController`,
  `PhotosController`), with `VideoController` beside it for items 4 and 5. Cost: none.
- **V1-G**, item 23 is model work done here, before the controllers that reach it: `Math.fround` at entry of each Java `float`
  parameter of the public mutators and constructors of `Wall`, `Room`, `Label`, `Polyline`, `DimensionLine`, `Compass`, `Camera`,
  `ObserverCamera`, `CatalogPieceOfFurniture`, `CatalogDoorOrWindow`, `CatalogLight`, `CatalogShelfUnit` and `Sash` (T6-4's convention).
  Item 24 (hit-test queries) stays with plan 4. Cost: a method rounded that no caller reaches, as with T6-4.
- **V1-ID**, the rulings made while the plan ran carry the prefix `V1-` in the documents (a controller's ruling `T2-1` is `V1-T2-1`).
  Cost: none (names only).
- **V1-T1-1**, 14 viewcontroller files already read stage 2 when Task 1 ran (the interface files, at 100 / 100 / 100 with no leftovers),
  not the "stage 0 or 1" the plan expected: the coverage record is the truth. Cost: none.
- **V1-T2-1**, stage 2 of `ExportableView.FormatType` and `TransferableView.DataType` replaced their lazy statics with plain constants,
  so two stage-1 tests changed their call form (`SVG_$LI$()` to `SVG`) with their assertions unchanged, as plan 4's lazy-static
  removals did. Cost: none.
- **V1-T4-1**, carry 32 (`PhotosController.setFileCompressionQuality` with 0 and -0) is in a file of this plan, so the constraints'
  "later plan: carry" rule does not apply: it is fixed (defect 311, the fix round of Task 4). Cost: one small extra defect commit.
- **V1-T4-2**, Review Focus 3's message keys (`imageChoiceError`, `imageChoiceFormatError`, the zero-size image) are raised by Java's
  Swing panels, not by the controllers: Task 4 pins the controller half (a null image or model keeps Next disabled, no edit); the page
  half is carried as items 33 and 34 (page code). Cost: the page views' messages stay unpinned until Step 3's interface work.
- **V1-T4-3**, the furniture wizard's private 8-argument constructor stays: it mirrors Java's private constructor
  (`ImportedFurnitureWizardController.java:158`); the texture wizard dropped its twin (`:92`). Cost: one internal shape (see V1-T5-3).
- **V1-T4-4 to V1-T4-8**, the implementer's rulings of Task 4, whose report numbered them T4-1 to T4-6 (a clash with the controller's
  V1-T4-1 to V1-T4-3 above; mapping: report T4-1 is V1-T4-4, T4-2 is V1-T4-5, T4-3 is V1-T4-6, T4-5 is V1-T4-7, T4-6 is V1-T4-8, and the
  report's T4-4, the furniture wizard's private 8-argument constructor, is V1-T4-3):
  - **V1-T4-4**, defects are grouped one commit per class (each with its own test, section and index row), not one per defect. Cost: the
    RED of one defect is shown in the report and `docs/FORK.md`, not by a commit of its own.
  - **V1-T4-5**, null constructor arguments whose only Java effect is a `NullPointerException` are pinned as a `TypeError` with the message
    not compared (`docs/TESTING.md`: non-null typed parameters); defect 305 compares the message, since the TypeScript type admits null
    there. Cost: a message difference stays unpinned.
  - **V1-T4-6**, the dead idioms of ruling U-1 include the dispatcher's private-constructor branch of `ImportedTextureWizardController`
    (5 arguments), the inlined `x == null ?` ternaries on a branch constant, and the nested-namespace `X || (X = {})` (an emitted form the
    checker's `namespaceMerge` kind does not see; item 41). Cost: if the checker is extended instead, those branches move from
    leftovers to emitted, a tooling change.
  - **V1-T4-7**, Java's own unreachable `if (this.propertyChangeSupport != null)` of `setName`, `setCreator` and `setStaircaseCutOutShape`
    is kept as written (c8 does not report its false side). Cost: none.
  - **V1-T4-8**, `ImportedFurnitureWizardController`'s `setWidth(float)` and private `setWidth(float, boolean)` became one telescoping
    method with a default `false`. Cost: the private flag is callable from outside.
- **V1-T5-1**, `WizardController<P, S>` carries type parameters (`P` the property names a subclass adds, `S` its step-state class)
  instead of the photo family's `AnyProperty` union, so each controller accepts only its own names and the base's. Cost: a consumer
  typed with the bare `WizardController` sees only the base's names; method bivariance still lets every subclass be passed.
- **V1-T5-2**, the subclasses' `getStepState()` overrides with a cast are dropped, and `S` types the result: Java's
  `ClassCastException` for a foreign step state is not reproduced (the io wave's T3-2 precedent; `docs/FORK.md`, "Findings left
  unfixed"). Cost: a JS subclass handing a foreign state gets it back with no exception.
- **V1-T5-3**, the furniture wizard's private 8-argument shape stays a tagged overload signature (one JS-only shape to cover); the
  texture wizard is not realigned with Java's private 5-argument shape (no caller reaches it). Cost: the two wizards are asymmetric.
- **V1-T5-4**, one protected `preferences` and `viewFactory` in `WizardController`: the subclasses' mangled copies are gone, Java's
  always held the same values. Cost: none visible.
- **V1-T5-5**, the Java protected or private members the nested classes reach are public (`setStepState`, `getStepState`,
  `getStepsView`, `setStep`, the step-state getters, `proportionalWidth/Depth/Height`, the step state's listener methods), with a doc
  note, as Task 3 did for the photo family and T6-6 for the exporter. Cost: a wider API.
- **V1-T5-6**, nullability follows `docs/TESTING.md`: `preferences`, `viewFactory` and `BackgroundImageWizardController`'s `undoSupport`
  are non-null; `contentManager`, the furniture wizard's `home`, `furnitureController` and `undoSupport`, and the texture and model names are
  nullable. Cost: a JS caller passing null where the type says non-null gets the runtime's TypeError.
- **V1-T5-7**, defect 313's check lives in `ImportedTextureWizardController` (it copies the two messages `TexturesCatalog.add` throws);
  the model's non-null parameter is not widened. Cost: if `TexturesCatalog.add` changes where it first reads the category, the
  controller's message must follow.
- **V1-T5-8**, the step-state listener's unreachable null path throws Java's `this.this$0.stepState` message through the helper of
  defect 312; no Java call reaches it. Cost: none.
- **V1-T5-9**, `ImportedFurnitureWizardController`'s piece guard is tested at four arguments only (stage 2 tested `instanceof` at any
  arity; no Java shape of another arity has a piece first). Cost: none for Java-legal calls.
- **V1-T5-10**, the furniture wizard's attributes step has one `ratio(ev)` helper for the three listeners' `(Float)new / (Float)old`
  float quotient. Cost: none; the same arithmetic.
- **V1-T6-1**, `BaseboardChoiceController.setColor(Integer)` compares by value: Java compares two `Integer` objects by reference, a JS
  number carries no identity, and the value reading was already in place (`docs/FORK.md`, defect 316). Cost: a colour from a fresh
  box outside -128..127, equal in value to the held one, after another paint: Java's reference compare sets `COLORED` again, the core's
  value compare does not, for no caller.
- **V1-T6-2**, PR-4's rule (a weak reference is a strong one in the JS edition, its cleared-reference branch removed) extends to the two
  listeners of `FurnitureCatalogController`; the photo family kept the arm and a test that writes null into the field until plan 3 (V3-E', V3-T7-8: it went too; item 30).
  Cost: a listener that never removes itself if the core ever holds a controller weakly (no behaviour today); item 30 closes for these
  two.
- **V1-T6-3**, `getSelectedFurniture()` returns a copy where Java returns `Collections.unmodifiableList` (the JS edition's design).
  Cost: a caller that adds to it gets no exception.
- **V1-T6-4**, a Java package-private member that another class of the core calls is a public TypeScript member
  (`ModelMaterialsController.setModelSize`, `setModelRotation`, `setModelTransformations`, `setBackFaceShown`,
  `FurnitureCatalogController.deselectPieceOfFurniture` and `catalogView`). Cost: a wider surface than Java's; no behaviour.
- **V1-T6-5**, a Java `null` whose only effect is a `NullPointerException` is tested by its class (`npe()` of
  `tests/unit/support/wizard-trace.mjs`, since the final review's fix round `withoutRuntimeNpeMessages`, line by line and only for the
  runtime's null-access wording, I4) where the parameter is typed non-null; where nothing would throw (a null property, a null
  image) the null is checked and Java's message thrown and compared exactly. Cost: a message that differs in a corner case.
- **V1-T6-R1**, `add/removePropertyChangeListener(property, listener)` with a null property is a defect in each class of this plan that
  has the method, one number per class (318-324), instead of a carry (item 38 narrows to plans 2-4's files). Cost: seven small null
  checks Java's callers never reach. **V1-T6-R1b**: the shared methods of the photo and wizard families name the `Property` of the
  instance's own class in the message. Cost: a class name in a message.
- **V1-T7-1**, item 23's "every Java float parameter" covers float arrays: where Java copies the array the copy holds `Math.fround`
  of each element; where Java keeps the caller's reference as the event's new value (`Room.setPoints`, `Polyline.setPoints`,
  `Polyline.setDashPattern`) the core keeps it when every element already is a float and stores a rounded copy otherwise. Cost: a JS
  caller passing a double array loses reference identity with the stored array, which no Java caller can observe.
- **V1-T7-2**, `CatalogLight` and `ObserverCamera`'s constructors have no float parameter of their own (they reach
  `CatalogPieceOfFurniture`'s and `Camera`'s rounded ones), so they take no defect number; their tests sit under defects 333 and 332.
  Cost: numbering only.
- **V1-T7-3**, `Compass.GeographicPoint`'s float constructor belongs to a private class and is left. Cost: none.
- **V1-T7-R1**, `Compass`'s default latitude and longitude (`(float)Math.toRadians(...)`, `Compass.java:1070-1071`) are not parameters:
  their own defect, 337. Cost: numbering only.
- **V1-T7-R2**, `LightSource` and `BoxBounds` constructors (stage-3 model files outside item 23's list) are carried beside `Baseboard`
  (item 37), under the rule "fixed when item 23 reaches it, carried otherwise". Cost: plan 2 picks them up.
- **V1-FR-1** (final review, I1), item 23 is done for its 13 classes only (`Wall`, `Room`, `Label`, `Polyline`, `DimensionLine`,
  `Compass`, `Camera`, `ObserverCamera`, `CatalogPieceOfFurniture`, `CatalogDoorOrWindow`, `CatalogLight`, `CatalogShelfUnit`, `Sash`). The
  model's other `float`, `Float` and float-array parameters of public constructors and mutators that still store a double are carried as
  item 42, with its rule: each plan rounds, with item 23's idiom and one defect per class, the model classes its controllers reach. Cost
  if wrong: the model fixes spread over plans 2 and 3 instead of one task.
- **V1-FR-2** (final review, I2), a controller's own float array follows V1-T7-1: the caller's array is kept when every element already
  is a float, else a rounded copy is stored (a private helper in the controller, the idiom of `Room`'s and `Polyline`'s private
  `floatPoints`; no `core.js` bridge exists for it). Applied to `ModelMaterialsController.setModelRotation` (defect 338) and
  `ImportedFurnitureWizardController.setModelRotation` (defect 339); plans 2-4 follow it. Cost: a JS caller's double array is copied
  (its reference is not the one held or fired), which no Java caller can observe.
- **V1-FR-3** (final review, triage 23), `npm run e2e` runs on every commit that changes `sh3djs/dist/` or page code (`sh3djs/src/*.js`,
  `dev/`); a commit that leaves both unchanged (tests, tooling, documents only) may skip it, since e2e exercises only the built page.
  The other gates (`npm test`, `bin/build`, `bin/check-build`) run before every commit. Cost: none observable.
- **V1-T8-R1** (Task 8's fix round), the re-review of Task 8's fix round (a 17-line documents-only diff: the strict-list count of 96 entries, V1-T4-4 to V1-T4-8 with their
  mapping and costs, and the line that belongs to item 28, not item 36) was done by the controller itself, not by a reviewer subagent. Why: a diff that small is checked
  fastest against the ledger it answers. Cost if wrong: a missed documents slip, which the plan's final review would still catch.
- **V1-CLOSE**, the plan's workspace (`.superpowers/sdd/2026-12-02-viewcontroller-batch1/`: ledger, reports, reviews) was kept, not deleted, when the plan
  closed, so the deferred minors, the final review's triage and every report stayed readable; all its rulings are in this section. Cost: a git-ignored
  directory on disk (deleted at the end of the audit pass, see "The user's 'aim for cleanest'" in plan 3's rulings).

## The viewcontroller wave, plan 2

The second of four plans over `sh3djs/src/core/viewcontroller/` (2026-12-03; plan
`docs/superpowers/plans/2026-12-03-viewcontroller-batch2.md`, written by the controller from ruling V1-B and the carry list of plan 1):
the ten controllers `CompassController`, `ObserverCameraController`, `Home3DAttributesController`, `LevelController`,
`UserPreferencesController`, `PolylineController`, `LabelController`, `DimensionLineController`, `WallController` and `RoomController`,
each through the three stages, and the model's floats that they reach. Eight tasks: 1, the shared trace helper (V2-F); 2, the model
floats the ten controllers reach, `Level`, `TextStyle`, `Baseboard` and `HomeEnvironment` (defects 340-345; items 27, 37, 42); 3, the
three 3D controllers (346-354); 4, `LevelController` and `UserPreferencesController` with item 14's page code (355-363); 5, the polyline,
label and dimension line controllers (364-380); 6, `WallController` (381-387); 7, `RoomController` (388-394); 8, these documents. Each
task was reviewed (Tasks 3, 5, 6 and 7 needed one or two fix rounds, Task 4 none: Task 3's wrong Java line citations, Task 5's setters that skipped the bodies
Java runs through fresh boxes, Task 6's false claim that `DefaultPatternTexture` has no `equals`, Task 7's two false claims in a comment
and in V2-T7-3); the whole plan was then reviewed ("The final review" below, verdict "with fixes"). Forty files are at stage 3 and on the strict list (`npm run refactor:status`:
62 model files, 4 io files and 40 of the 45 viewcontroller files at 3; the other 5, `FurnitureController`, `HomeFurnitureController`,
`HomeController`, `HomeController3D` and `PlanController`, are at stage 0: plan 3 takes the first four, plan 4 `PlanController`).

| File | Lines d8bfb6e | `any` d8bfb6e | Lines at close | `any` now | Stage |
|---|---:|---:|---:|---:|---:|
| `CompassController.ts` | 438 | 5 | 341 | 0 | 3 |
| `DimensionLineController.ts` | 1085 | 30 | 1019 | 0 | 3 |
| `Home3DAttributesController.ts` | 499 | 9 | 384 | 0 | 3 |
| `LabelController.ts` | 824 | 28 | 717 | 0 | 3 |
| `LevelController.ts` | 658 | 11 | 571 | 0 | 3 |
| `ObserverCameraController.ts` | 403 | 4 | 356 | 0 | 3 |
| `PolylineController.ts` | 806 | 9 | 691 | 0 | 3 |
| `RoomController.ts` | 1974 | 25 | 1810 | 0 | 3 |
| `UserPreferencesController.ts` | 768 | 16 | 554 | 0 | 3 |
| `WallController.ts` | 1926 | 12 | 1713 | 0 | 3 |
| **10 files** | 9381 | 149 | 8156 | 0 | |

(Lines are `wc -l` of the file at d8bfb6e, the plan's commit, and at the plan's close: closing figures, not today's counts, which later waves changed; `any` is the count of `bin/lib/count-any.mjs`.)

Final numbers (2026-12-03, after the final review's fix wave): defects 340-396 fixed (57; 16-396 with Step 1d, the io wave and plan 1; `docs/FORK.md`); the whole core 1387
`any` (1536 at the plan's start: the 149 above; 0 in the model, in `io/` and in the 40 files at stage 3; 1387 in the 5 files of plans 3-4:
656 in plan 3's four and 731 in `PlanController`) and 2606 `tsc --strict` errors (3890; `docs/TYPING.md`); the strict list 106 files (96 at
d8bfb6e); items 6 (for these files), 14, 27 and 38 (for these ten controllers) closed, 37 and 42 narrowed (`## Next: carried from the viewcontroller wave`
below), new items 43-59; 2167 unit tests (1956 at plan 1's close; 2166 before the fix wave). What changed in behaviour: the ten controllers and the four model classes hold
Java's floats and compare `Float`s as `Float.equals` does; Java's `NullPointerException`, `ArrayIndexOutOfBoundsException` and `int` wrap-around
are thrown or reproduced where Java's are; the end points of walls and dimension lines are computed in floats. Every controller is pinned by a
fixture printed by OpenJDK 21 from the Java at bb90e71 (`tests/unit/fixtures/environment-controllers`, `level-preferences-controllers`,
`shape-controllers`, `wall-controller`, `room-controller`).

**The final review** (2026-12-03, `d8bfb6e..cf172fb`, verdict "with fixes": no Critical issue, five Important, eleven Minor) and its fix wave
(`git log --grep "V2-FR"`, rulings V2-FR-n below). The wave fixed: `RoomController.computeIntersection`'s four coordinate differences, subtracted in doubles where
Java subtracts floats (`RoomController.java:1334-1337`; defect 395, witness printed by OpenJDK 21); `UserPreferencesController.setAutoSaveDelayForRecovery`'s old
value, fired as the int where Java fires the float it makes of it, which the test hid by rounding it itself (defect 396; V2-T4-2 corrected); the inch
conversions of `LevelController.test.mjs` and `UserPreferencesController.test.mjs` and item 43's `3600.4502`, which no committed program printed (the level-preferences
fixture's "@ unit conversions"); `ObserverCameraController.setMinimumElevation`, public where Java's is private (`ObserverCameraController.java:184`); `WallController`'s
`allWallsTrapezoidal`, typed `boolean | null` where Java's is a `boolean` (`WallController.java:674`), and two continuation indents; three stale test
headers and comments; and in the documents: defect 351's "Before" (`docs/FORK.md`), the counts the three Task 3 `--allow-drop` messages gave (corrected in
`docs/FORK.md`, the Task 3 section), Task 7's branch breakdown, V2-T5-7 and items 46-48 (the trim expression has three copies, not two; item 47 names its caller; item 48 one
witness), the description of `unboxed` (a source helper copied in two controllers, not a test helper), V2-T6-2's cost, V2-T6-N's count, item 44's wording, the costs of V2-D, V2-E, V2-T4-7 and
V2-T7-6, TYPING.md's strict-count row and CLAUDE.md's plan 1 sentence. What it left to plan 3 and later is items 50-59 below (the task reviews' deferred minors are there too, each
with its file; item 45 is the one that was already carried).

Deferred minors dropped, with why: item 38's "Still carried" list of the three finished 3D controllers (Task 8 did it); the messages of commits that cannot be amended
(3a528c8's, defect 365's branch breakdown and the stage-2 breakdown of `0fce6b6`, which `docs/FORK.md` corrects); run 11707's libm last bit (it is item 49); FORK.md's index row 387 out of
order (fixed in `ce7c521`); `room-scenarios.mjs`' `call` printing no return value and `isPropertyEditable` only checked for "no throw" (the `ed=` lines pin the answer);
`getWallSidesBaseboardController()` hoisted before its first use in `RoomController` (the controller is built with the same arguments whenever it is first asked, and nothing reads it
before: unobservable); Task 6's "35 selections" and `9f4000e`'s count (`docs/FORK.md` corrects them).

### Rulings of viewcontroller plan 2

Those made writing the plan (V2-A to V2-F, summarised from its "Rulings made writing this plan"), the controller's (V2-PLAN, V2-CTRL-1,
V2-CTRL-2) and those of the implementers while it ran, written below with the prefix `V2-T<n>-` (the tasks' own ids). Each line: what was
decided; why; the cost if it was wrong. Each can be undone. Where `docs/FORK.md` states the ruling at its defect, this section cites it.

- **V2-A**, the file set is V1-B's plan 2: the ten controllers, small families first (the 3D attributes controllers, then level and preferences,
  then the three shape controllers, then `WallController` and `RoomController` alone). Cost: the task boundaries move, nothing else.
- **V2-B**, the model floats these controllers reach come first (item 42's rule, V1-FR-1; items 27 and 37): Task 2 rounds `Level`, `TextStyle`,
  `Baseboard` and `HomeEnvironment`, one defect per class (`HomeEnvironment` took three, V2-T2-1). Item 42's plan-3 classes and `AspectRatio` (item
  28) stay carried. Cost: one class rounded a plan early or late.
- **V2-C**, item 14 is fixed in plan 2 though it is page code: `UserPreferencesController` drives those three `UserPreferences.js` setters, and its
  tests need Java's behaviour from them (defects 361-363). Other page code stays carried. Cost: a page edit before Step 2, which Step 2 reviews anyway.
- **V2-D**, item 6 goes to the bridge at each file's stage 2 (`CompassController`, `ObserverCameraController`, `WallController`), one defect per
  class where the arrow and Java differ by an ulp for a value found (defect 350 for the observer camera; none for the compass and the wall: V2-T3-1,
  V2-T6-1). Cost if wrong: a degree conversion that is one ulp off Java's for a value nobody found (the compass and the wall's searches found none).
- **V2-E**, item 38 per class: each controller's `add/removePropertyChangeListener(Property, ...)` takes V1-T6-R1's null check, one defect per class,
  at the class's stage 1 (348, 352, 354, 358, 360, 366, 369, 376, 383, 388). Cost if wrong: a null property would meet the runtime's own `TypeError` text (same class) instead of Java's message.
- **V2-F**, the shared trace helper first: the `trace` helper copied across the controller tests moves to `tests/unit/support/controller-doubles.mjs`
  (Task 1). The checker of item 41 and the weak-reference ruling of item 30 belong to plan 3 (none of plan 2's files has a nested namespace or a
  `WeakReference`); the four private copies of the float-array rounding stay until plan 3 merges them into one bridge (`PolylineController` made a fifth
  copy, V2-T5-2). Cost: one more private copy at most.
- **V2-PLAN**, the plan was executed without the user's review, per their instruction "when done, take the next step". Cost if wrong: rework if the
  user disagrees with V2-A to V2-F.
- **V2-CTRL-1**, a 20 000-run differential of `DimensionLineController` found run 11707, a near-degenerate diagonal line with the same events, where
  `X_END` is `1.1e-16` in Java and `1.3e-24` in the core: a last-bit difference between Java's `Math.cos` and `Math.sin` and V8's near pi/2 in
  `setDistanceToEndPoint` (`DimensionLineController.java:535-539`), not a port defect. Task 6's 60 000-run differential of `WallController` showed the
  same in 100 runs (V2-T6-6). It is item 49: matching it would need a strict-trig bridge, out of plan 2's scope. Cost if wrong: near-degenerate
  dimension lines and walls can differ by about `1e-16` cm.
- **V2-CTRL-2**, the ten controllers reach no other model class with unrounded floats; `HomeTexture` only passes through `TextureChoiceController`, which
  is plan 1's, so item 42 keeps it for plan 3 (recorded as V2-T2-N below; an earlier draft numbered it V2-T2-1, which Task 2's own ruling already
  holds). Cost: none found.
- **V2-CTRL-3**, Task 8 (documents only) had no separate task review: the plan's final whole-branch review (Opus) reviewed its diff (`c4cfd77..cf172fb`)
  explicitly. Cost if wrong: a documents error caught one step later, in the same fix wave.
- **V2-CLOSE**, as V1-CLOSE: the plan's workspace was kept, not deleted, for the user's review of the rulings and reports; git history is the record.
  Cost: a git-ignored directory on disk.

**Rulings of viewcontroller plan 2, Task 1** (the test helpers)
- **V2-T1-1:** the `trace` helper of `controller-doubles.mjs` unifies the three copies of `function trace` (`PhotoController`, `AbstractPhotoController` and
  `VideoController` tests, identical apart from the property names); `wizard-trace.mjs`'s `tracer` is not a variant of it (it prints text lines for the
  Java-fixture comparison, with the NPE mapping) and stays separate. Cost if wrong: two helpers with alike names stay separate.

**Rulings of viewcontroller plan 2, Task 2** (the model floats the ten controllers reach)
- **V2-T2-1:** `HomeEnvironment`'s three mismatches take three numbers and three commits: 343 (the rounding idiom of its constructors and three
  float setters), 344 (`getVideoHeight`'s saturation), 345 (`setVideoAspectRatio(null)`'s message). Cost if wrong: numbering only.
- **V2-T2-2:** `HomeEnvironment.setVideoAspectRatio` keeps its non-null parameter type; the null check sits inside the `!==` branch, as Java's
  `getValue()` call does, and throws a `TypeError` with Java's message (defect 61's idiom). Cost if wrong: none (a type widening).
- **V2-T2-3:** `Baseboard` rounds where its private shape assigns the two fields, which covers the public constructor (after its swap of the two
  arguments, `Baseboard.java:47-49`) and `getInstance` with one rounding per field and shape. Cost if wrong: none.
- **V2-T2-N:** the ten plan-2 controllers were grepped for `new <ModelClass>(` and setter calls: they reach `Level`, `TextStyle`, `Baseboard`, `HomeEnvironment`
  (this task) and `Wall`, `Label`, `DimensionLine`, `Polyline`, `Compass`, `Camera` and `ObserverCamera` (plan 1's defects 325-332). `HomeTexture` is
  reached only as a value passed through `TextureChoiceController` (built by the page, never by the ten controllers), so item 42 keeps it for
  plan 3. No other class was found. Cost if wrong: one class rounded a plan late.
- Revert check: removing each added `Math.fround` in turn turned its test red (Level 9, TextStyle 3, Baseboard 4, HomeEnvironment 6), as did
  `Math.roundToInt` back to `Math.round` and the null check removed. The two `Math.fround` already on `getVideoHeight`'s line (defect 63) are not
  pinned by these tests (removing one of the inner two leaves them green): carried as a note, they predate this task.

**Rulings of viewcontroller plan 2, Task 3** (`CompassController`, `ObserverCameraController`, `Home3DAttributesController`; defects 346-354)
- **V2-T3-1:** `CompassController`'s six JSweet arrows became `Math.toRadians` and `Math.toDegrees` at its stage 2 with **no defect number**: an
  exhaustive search of every positive float (the controller's fields and the compass's are floats, and the arrows are symmetric in sign) found no input
  whose result differs after the `(float)` cast, so no test can be red before the change (the doubles differ by an ulp, e.g. `toRadians(51.46666717529297)`,
  defect 59, and the float is the same). Review Focus 4 is pinned for the compass by the "converts the angles" test (13 degree values and 10 radian
  values against OpenJDK 21), and the bridge's own ulp by defects 59 and 60. `ObserverCameraController`'s six took defect 350, whose witnesses
  (`1367586143` degrees, `174196512f`, `589607680f` and `2426217472f` radians) the search found where the int they feed differs. Cost if wrong: V2-D
  asked for a witness per class and the compass has none.
- **V2-T3-2:** `modifyObserverCamera`'s `z += level.getElevation()` and `Math.max(z, 10 + ...)` stay double sums (Java's are float sums): `setZ` rounds the
  result once and the double sum of two floats rounded once is the float sum, so no test can show it. `setMinimumElevation`'s float sum does show (a first
  level at `0.3`) and is covered by the rounding at entry. Cost: none.
- **V2-T3-3:** the private two-argument setters of `ObserverCameraController` (`setYawInDegrees(int, boolean)`, `setYaw(float, boolean)`, ...) are one
  telescoping method with `true` as default, as V1-T4-8 did; `setFieldOfViewInDegrees(int, boolean)` is public in Java. Cost: the private flag is callable
  from outside.
- **V2-T3-4:** `CompassController.doModifyCompass` and `Home3DAttributesController.doModify3DAttributes` (Java's private statics, called by the nested edits)
  are public statics (V1-T5-5); `CompassUndoableEdit.newNorthDirection`, `newLatitude` and `newLongitude` are public readonly so that a test reads the
  `(float)` casts the compass's own rounding would hide. Cost: a wider API.
- **V2-T3-5:** `CompassController.setTimeZone`'s parameter keeps the type `string` and the null is checked, throwing Java's message (V1-T6-5); `Property` of each
  controller is a string union (as plan 1's), and `Home3DAttributesController.Property` keeps `WALLS_TOP_COLOR`, a constant of Java's enum no setter fires.
  Cost: none.
- **V2-T3-6:** the fixture `tests/unit/fixtures/environment-controllers/java-output.txt` is printed under `TZ=UTC` (a new `Compass` takes its default place from the
  zone, which `npm run test:suites` fixes). Cost: a run of the probe in another zone gives other compass defaults.
- **V2-T3-7:** defects are one commit each, with the tests of the defect in that commit (the tests that passed before come in the first commit); each
  RED is shown in `docs/FORK.md` and the report, and every rounding was removed in turn to see its test go red (Compass 9, Observer 7 and 6, Home3D 1).
  Cost: none.
- **V2-T3-N:** no other mismatch found in the three files: every setter, event order, undo and redo, view call and null of the fixture matches OpenJDK 21 apart from
  defects 346-354. Integer parameters given non-integers by a JS caller (`setYawInDegrees(1.5)`) are not Java-legal and not handled.

**Rulings of viewcontroller plan 2, Task 4** (`LevelController`, `UserPreferencesController`, item 14; defects 355-363)
- **V2-T4-1:** a Java `!=` on two boxes reads as a value comparison. `LevelController`'s `Float` setters (`setElevation`, `setFloorThickness`, `setHeight`) take `Math.fround`
  and compare with `Object.is` (the idiom of defects 304, 311 and 316); its `Integer`, `Boolean` and `String` setters compare by value (V1-T6-1), and so do
  `UserPreferencesController`'s `String` and `LengthUnit` ones. Cost if wrong: a fresh box equal to the held value runs Java's setter body again (the `LEVELS`
  event after a floor thickness, the elevation move of `setElevation`); the core does nothing, and no JS caller can tell (the probe passes the same object where it repeats a value).
- **V2-T4-2:** `UserPreferencesController.setAutoSaveDelayForRecovery` fires the old delay as a Java `float` (`float oldAutoSaveDelayForRecovery = this.autoSaveDelayForRecovery`,
  `UserPreferencesController.java:603`) and the new one as an `Integer`: a JS number is both. This ruling first said "nothing was changed ... Cost: none", and the test rounded the old value itself
  to read OpenJDK's lines; both were wrong, because an old delay above 2^24 reaches Java's listeners rounded (`2147483647` as `2.1474836E9`). Corrected by the final review's fix wave: the core fires
  `Math.fround(old)` (defect 396), the test prints the raw value, and the one corner a number cannot tell is V2-FR-1. Cost of the old ruling: a listener got the unrounded old value for a delay above 2^24.
- **V2-T4-3:** the explicit null checks at stage 3 throw Java's messages where Java's call would: a selected `Elevatable` without a level in `getViewableSublist`
  (`Cannot invoke "...Level.isViewable()" because the return value of "...Elevatable.getLevel()" is null`) and a null unit in `UserPreferencesController.updateProperties`. They were
  written with the stage-2 rewrite (one write, not two), so the stage-2 commits already carry them, and each was a `TypeError` of the runtime before (the same class). Cost: none.
- **V2-T4-4:** `UserPreferencesController`'s two constructors are one (the home controller defaults to `null`); the adapter's replaced three-argument body, which made the controller twice, is gone.
  Its caller with four arguments (`HomeController.ts:1943`) is unchanged and the four-argument dispatch's `instanceof` checks are not kept: a JS caller passing
  another type now meets the first use, not `invalid overload`. `checkUpdates`, `mayImportLanguageLibrary` and `importLanguageLibrary` stay erased (the adapter's `@Erase`). Cost: none for Java-legal calls.
- **V2-T4-5:** `LevelController`'s private statics that its nested classes call (`updateLevelElevation`, `updateLevelElevationIndex`, `doModifyLevel`, `undoModifyLevel`) are public
  statics (V1-T5-5), which the tests call with the edges of the int range; `updateLevels(selectedLevelIndex)` takes the index its guarded callers hold where Java reads the field
  (private). Cost: a wider API.
- **V2-T4-6:** `UserPreferences`'s declarations (`sweethome3djs.d.ts`) say what the page class takes and answers (null currency, font, unit, language and patterns, `TextureImage` for the
  patterns, `isEditingIn3DViewEnabled` and its setter). The controller does not round the unit's limits: `LengthUnit.js` answers doubles (item 43) and the setters round what the clamp gives them; the
  clamp's test gives the controller units whose limits are the floats OpenJDK printed. Cost: the inch maximum clamps one ulp from Java's until item 43.
- **V2-T4-7:** `LevelController` went from stage 0 to stage 2: its one uncovered branch besides tsc's two emitted ones was the `clone` fallback (`o.clone != undefined ? o.clone() : <field copy>`), a dead
  JSweet idiom (U-1), named in the stage-1 commit; one test commit (a null item in the selection) came before its stage 2. Defects are one commit each with their tests; the tests that passed
  before came first (`3a528c8`). Each rounding and wrap was removed in turn to see its test go red (355: 3 roundings and `Object.is`, 356: six wraps, 359: three roundings).
  Cost if wrong: an object without a `clone` method would now throw where the fallback copied its fields; the fallback was dead for every Java-legal call.
- **V2-T4-N:** no other mismatch found in the two files: every setter, event order, undo and redo, view call and null of `tests/unit/fixtures/level-preferences-controllers/java-output.txt`
  matches OpenJDK 21 apart from defects 355-360 and the carried items 43 and 44 (the model floats these controllers reach were done in Task 2: `Level`). Integer parameters given non-integers by a JS caller
  are not Java-legal and not handled.

**Rulings of viewcontroller plan 2, Task 5** (`PolylineController`, `LabelController`, `DimensionLineController`; defects 364-380)
- **V2-T5-1:** a Java `!=` on two boxes reads as a value comparison, as in V2-T4-1, for the calls of a JS caller (it has no box identity): the three `Float` setters of `PolylineController`, the three of
  `LabelController` and the ten of `DimensionLineController` take `Math.fround` and compare with `Object.is`; their `Integer`, `Boolean`, `String` and enum setters compare by value (V1-T6-1). Not for Java's own
  chained calls in `DimensionLineController`: they hand fresh boxes (the `(float)(...)` casts of `setDistanceToEndPoint`, the sums of `setOrientation`, the counterpart call of each coordinate setter), so the
  body runs and the distance is derived again; defect 380 forces that with a private `fresh` parameter (the first version of this ruling called it a cost, the review's probe showed events and values). Cost if wrong: a
  JS caller that repeats a held value gets no body (the `LEVELS` event of V2-T4-1, none here); and `setOrientation`'s start values handed to the end setters are not forced (shared or not with the held end by
  the line's history).
- **V2-T5-2:** `PolylineController` has its own private `floatArray` (the shape of `Polyline`'s, ruling V1-T7-1): the fifth copy (`Room`, `Polyline`, `ModelMaterialsController`,
  `ImportedFurnitureWizardController`, now this one), which plan 3 merges into one bridge (V2-F). Cost: one more copy.
- **V2-T5-3:** Java's protected `createLabel(String, float, float)` and `createDimensionLine(float, float, float, float, float, float, float)` are public overloads of the core's `createLabel` and
  `createDimensionLine` (TypeScript overload signatures share one access, and the tests call both shapes); the seven-float shape ignores its arguments and makes the line of the controller's values, as Java does.
  Cost: a wider API.
- **V2-T5-4:** Java's unboxing `NullPointerException`s are thrown by two private helpers, `LabelController.unboxed` and `DimensionLineController.unboxed` (with `unboxedGetter` and `unboxedBoolean`), whose
  messages are those OpenJDK 21 prints with `-g` (the field, the local or the call named). Cost: two copies of a three-line helper, and a message that must follow Java's if a name changes.
- **V2-T5-5:** `UserPreferences.getDefaultTextStyle` is declared as the page class has it (`sweethome3djs.d.ts`: a class of selectable item in, a `TextStyle` out; it said `string` both ways). Cost: none (the
  page code is unchanged); a typed caller passing a string would stop compiling (none exists).
- **V2-T5-6:** the two-shape constructors of `LabelController` and `DimensionLineController` are form 2 chains on `args.length` (4 or 6): a JS call of another arity reaches the `else` (the six-argument shape)
  with `undefined` arguments instead of JSweet's `invalid overload`, and the `instanceof` checks of the four-argument shape are gone (V2-T4-4). `x` and `y` take `Math.fround` at entry (T6-4): observable for the
  dimension line (defect 373), not for the label (the model rounds them). Cost: none for Java-legal calls.
- **V2-T5-7:** `LabelController.javaTrim` is a private copy of the `[\x00-\x20]` expression of `core.js` (`core.js:1017`); `Home.ts:1848` (`Home.parseDouble`) holds the same expression too, so
  `LabelController.ts:436` is the third copy, not the second (found by the final review); the other `trim()` of the core are carried (item 46). Cost: three copies of the expression.
- **V2-T5-8:** the three controllers went through the three stages: tests first (the fixture's sections, the stage-1 test commits name the set-aside branches: the `else throw` and the `|| x === null`
  operands of `float` parameters of the JSweet dispatchers), then the defects one commit each (`git log --grep "(V2-T5, defect N)"`), the stage-2 commits (guards and dispatchers) and the stage-3 ones (rewrite, strict list).
  Every coverage drop of a stage-2 or stage-3 commit is counted in its message; the one of defect 365 is corrected in `docs/FORK.md` (its commit message gave wrong counts).
- **V2-T5-9:** Review Focus of the task: 1 (undo and redo) is pinned for each of the five edit classes with the model's own events (`M` lines) in Java's order; 2 (a selection of items that differ) for each controller
  (the constructors' states, the modify tests: a field left null leaves each item's value); 3 (lengths typed in inches) by one case per controller (polyline: 0.5, 1.25 and 10.5 inches; label: 10.5 and 4; dimension line: 10.5, 4
  and 96; 3.5 inches is avoided, item 43); 4 (angles in degrees) and 5 (levels in order) do not apply to these files: the pitches are radians the views give, and none of the three reads levels.
- **V2-T5-10:** the witnesses of defect 377 (three dimension lines whose double arithmetic gives another float) were searched in the core (millions of random lines) and then printed by OpenJDK 21; the search is a
  scratch tool, not kept. Cost: none.
- **V2-T5-N:** no other mismatch found in the three files: every setter, event order, state of a selection, creation, modify with undo and redo (the model's events included), view call, unboxing and null of
  `tests/unit/fixtures/shape-controllers/java-output.txt` matches OpenJDK 21 apart from defects 364-380 and the carried items 46 and 47 (and 43 for inches such as 3.5); the event order of `setDistanceToEndPoint` matched only after defect 380. Integer parameters given non-integers by a
  JS caller are not Java-legal and not handled.

**Rulings of viewcontroller plan 2, Task 6** (`WallController`; defects 381-387)
- **V2-T6-1:** item 6 for `WallController` (V2-D): its four arrows (`toDegrees` in `updateProperties`; `toRadians` in `updateLength`, `getArcLength` and `modifyWalls`) became `Math.toDegrees` and `Math.toRadians`
  at stage 2, each under Java's `(float)` cast, with **no defect number** for the arrows: every finite float (all 2^32 bit patterns, about 26 s of JavaScript, a scratch tool) goes through the arrow and through
  the bridge to the same float after the cast, for both directions, so no test can be red before the change. The cast itself is a separate mismatch with a witness (an arc extent of `9.8E-45` degrees is a float zero
  in radians): defect 386, in `modifyWalls` only, the one place where a double result reaches a comparison (`updateLength`'s and `getArcLength`'s go to `Wall.setArcExtent`, which rounds; `updateProperties`'s goes to
  `setArcExtentInDegrees`, defect 381). Review Focus 4 is pinned for the wall by the arc scenarios (45, 90, 0.5 radians read as 28.64789 degrees, `9.8E-45`) against OpenJDK 21. Cost if wrong: V2-D asked for a
  value where the arrow and Java differ per class and the wall has none, as the compass (V2-T3-1).
- **V2-T6-2:** a Java `!=` on two boxes reads as a value comparison for the calls of a JS caller, as V2-T4-1 and V2-T5-1: the thirteen `Float` setters take `Math.fround` and compare with `Object.is` (defect 381); the
  `Integer`, `Boolean`, enum, texture and pattern setters compare by value or identity (V1-T6-1). Java's own chained calls hand fresh boxes in one place only that shows: `setLength` and `setDistanceToEndPoint`
  give `setXEnd` and `setYEnd` `(float)(...)` values, so those setters run their body and derive the length and the distance again (defect 384, a `fresh` parameter). The other fresh boxes cannot show: `updateLength`'s
  `wall.getLength()` and `updateDistanceToEndPoint`'s `(float)Point2D.distance(...)` go to setters whose `updateEndPoint` is false (they store and fire, `java.beans` filters equal values), `updateProperties` runs from
  the constructor only (every field is still null, so a fresh box differs from it as the value does), and `setShape`'s `Math.max` reaches `BaseboardChoiceController.setMaxHeight`, whose body stores and fires. A 60 000-run
  differential found none (V2-T6-6). Cost if wrong: a JS caller repeating a held value to one of those setters gets no body, where a Java caller handing a fresh box would run it (V2-T4-1's `LEVELS` event is the visible case in
  `LevelController`); a 60 000-run differential found none in this class (V2-T6-6).
- **V2-T6-3:** the test is a scenario file read by two interpreters, not hand-written pairs of Java and JavaScript: `tests/unit/fixtures/wall-controller/scenarios.txt` (commands, `tests/unit/support/wall-scenarios.mjs`
  describes them) is played by reflection on the bb90e71 controllers by the program of `java-output.txt`'s `#` lines and on the core by the test, which compares each section line by line. A boxed argument equal to the
  value its getter holds is passed as the held box by the Java side (V1-T6-1); `d:<n>` is a double the JS caller passes where Java passes the float it casts to; `in:<n>` is n inches in centimetres (only values whose
  float and double results agree: 10.5, 0.5, 1.25, 96, 4, 0.0625, 0.03125; item 43 for the others); `pat:<name>` is a texture with no `equals` of its own (so `Object.equals`, the identity): a synthetic case, since `HomeTexture`, `CatalogTexture` and `DefaultPatternTexture` (`UserPreferences.js:1282`, equal by name; `io/DefaultPatternTexture.java`) all have one. Cost: the interpreter is test code
  that a Java change would not follow; the scenarios are the specification.
- **V2-T6-4:** `WallController.patternEquals` is a private typed `Object.equals` (the pattern's own `equals`, else the identity for a `TextureImage` that has none: the interface has no `equals` in TypeScript, and Java's `Object.equals` is the fallback), after Java's
  `NullPointerException` for a null pattern (defect 387). The older constructor test's preferences gained a wall pattern, as the application's always have. Cost: none beyond the cast (`HomeTexture` casts the same way); the identity branch is reached only by a `TextureImage` that is none of the three classes, which the `pat:` scenario stands for.
- **V2-T6-5:** Java's private statics `doModifyWalls`, `undoModifyWalls` and `moveWallPoints` are public in the core (the nested undoable edit calls them, as `DimensionLineController`'s); `updateProperties` is
  protected as Java's; the public `setLength`, `setDistanceToEndPoint`, `setXEnd` and `setYEnd` take Java's private boolean and the `fresh` flag as optional trailing parameters (one method for the two Java shapes). Cost: a
  wider API.
- **V2-T6-6:** a 60 000-run differential (random walls, one or two, joined or not, with floats such as `NaN`, `-0`, `1e-44`, `16777217`; random setters, baseboard and texture controller calls, `modifyWalls`, undo and redo;
  the controller's events, its state and the walls' own events compared line by line with the bb90e71 controller; a scratch tool, not kept) ends with 100 runs that differ, all in the end abscissa: `Math.cos` of the
  core (V8) and of Java differ in the last bit near pi/2, so an `X_END` of a few 1e-16 or 1e-30 takes another sign (ruling V2-CTRL-1: a strict-trig bridge is out of plan 2's scope; cost if wrong: near-vertical walls given
  a length or a distance can end 1e-16 cm apart). Task 8 carries it. The first 3 000-run version of it (before the seven fixes) found 665 differing runs.
- **V2-T6-7:** Review Focus of the task: 1 (undo and redo) is pinned by the modify scenarios, with the walls' own events (`M` lines) in Java's order, one per edit class (paints, baseboards, heights, arc, joined walls,
  top, thickness); 2 (a selection that differs) by the construction scenarios (a field left empty leaves each wall's value: "changes nothing when the selection shares no value"); 3 (lengths in the user's unit) by the inch
  scenario (10.5, 0.5, 1.25, 96, 0.0625, 0.03125 and 4 inches through the setters, modify, undo and redo; 3.5 inches avoided, item 43); 4 (angles in degrees) by V2-T6-1; 5 (levels) does not apply: the wall controller reads no level.
- **V2-T6-N:** no other mismatch found in the file: every setter and its events, the states of the selections, the sides' paints, the baseboards through `BaseboardChoiceController`, the shapes and the heights, modify with
  undo and redo and `moveWallPoints` at both ends of a joined wall, the null property and the null pattern of `tests/unit/fixtures/wall-controller/java-output.txt` match OpenJDK 21 apart from defects 381-387 and the
  libm last bit of V2-T6-6; `Home.getWallHeight()` is a double for `new Home(262.3)` (item 47), the inch values beyond the seven above follow item 43. The core's `UnsupportedOperationException` is a bridge with no
  `__classes`, so the test names it `java.lang.UnsupportedOperationException` itself (page code, `sh3djs/src/core.js`).

**Rulings of viewcontroller plan 2, Task 7** (`RoomController`; defects 388-395: 395 came from the final review)
- **V2-T7-1:** the test is Task 6's design, a scenario file read by two interpreters, not Task 5's hand-written pairs: `tests/unit/fixtures/room-controller/scenarios.txt` (`tests/unit/support/room-scenarios.mjs`
  describes the commands: rooms, walls, levels, preferences, a selection, `new`, `call <target>.<method>`, `state`, `rooms`, `walls`, `selection`, `modify`, `undo`, `redo`) is played by reflection on the bb90e71
  controller, its wall sides baseboard controller, its three texture controllers and the `Room`, `Wall` and `Level` models by the program of `java-output.txt`'s `#` lines, and on the core by the test, which compares
  each section line by line. Why: a room dialog's behaviour is its state, its events in Java's order and what it leaves in the walls (the split halves, their joins, their level), which a trace states once for both
  sides; the interpreter's `walls` command names an unnamed (split) wall `n1`, `n2`... in the order it is first printed, so the new walls compare too. Cost if wrong: the interpreter is test code that a Java change would
  not follow; the scenarios are the specification.
- **V2-T7-2:** item 6 does not apply: `RoomController.java` has no degree and no radian (checked with `grep` on the Java at bb90e71 and on the core), so V2-D asks nothing of it and Review Focus 4 does not reach it. Item 38
  closes for the class (defect 388, V2-E). Cost if wrong: none.
- **V2-T7-3 (the fresh boxes, the call list of the brief):** `RoomController`'s setters hold only a value and fire it (the three colour setters add a call to `setXPaint(COLORED)`, `RoomController.java:840-847, 914-921, 1020-1027`; the shininess setters store and fire only, `:878-884, :952-958, :1062-1068`; the paint setters call nothing; the texture controllers' listeners call the paint setters with an enum constant), and `PropertyChangeSupport`
  drops an event whose old and new values are `equals`, so a fresh box can only show where a setter's body has a side effect other than the assignment and the event. Every setter-to-setter call of `RoomController.java`:
  `getFloorTextureController` / `getCeilingTextureController` / `getWallSidesTextureController`'s listeners call `setFloorPaint` / `setCeilingPaint` / `setWallSidesPaint(RoomPaint.TEXTURED)` (an enum constant, identity
  is value); `setFloorColor` / `setCeilingColor` / `setWallSidesColor` call their paint setter with `RoomPaint.COLORED` (idem); `updateProperties` calls `setName` (a `String` held by the room), `setAreaVisible`,
  `setFloorVisible`, `setCeilingVisible`, `setCeilingFlat` and `setVisible` (a `Boolean` from `Boolean.valueOf`: the cached two), `setFloorColor`, `setCeilingColor`, `setWallSidesColor` and `setColor` (the `Integer` the
  room, the wall or the baseboard holds), `setFloorShininess` / `setCeilingShininess` / `setWallSidesShininess` / `setThickness` / `setHeight` / `setMaxHeight` (fresh `Float`s from float getters and from
  `float maxBaseboardHeight`: **fresh**), the paints and the textures (an enum constant, a held `HomeTexture`); in `splitWalls`, `Wall.setXEnd(float)` and the others with primitives, and
  `Wall.setHeightAtEnd(Float)` and `setHeight(Float)` with a fresh `Float` (`Wall.java:432-459` compare `height.equals(this.height)`: value). `updateProperties` runs from the constructor only, when every field is still null: a
  fresh and a held box both differ from null, and null is `null != null` for both, so the fresh boxes show nowhere there. After the constructor, a fresh box reaches a setter only through the shininess,
  thickness, height and max height setters, whose bodies store and fire (the fire is dropped for equal values: `0` and `-0` and `NaN` are told apart by `Float.equals`, which `Object.is` copies, defects 389 and 390).
  Verdict: **no `fresh` parameter**: no call changes the behaviour (a 2 100-scenario differential agrees). Cost if wrong: a JS caller of a shininess setter repeating a held value would get Java's body (a store and a
  dropped event: nothing visible).
- **V2-T7-4:** Java's private statics `doModifyRoomsAndWallSides` and `undoModifyRoomsAndWallSides` are public in the core (the nested undoable edit calls them), as `WallController`'s (V2-T6-5); `doModify...`
  takes the lists of walls the first modification split as empty lists where Java passes null (a loop over nothing does what the null test skipped); `splitWalls` takes one `changes` object for Java's three nullable
  parameters (null for the test call), and `WallSide` gained four getters for Java's repeated left/right ternaries. Cost: a wider API and one more class method.
- **V2-T7-5:** `Wall.isTrapezoidal()` is false for a wall that has no height (`Wall.java:465-469`, the core's too), so `maxHeightOf`'s `Math.max` branch unboxes no null and a null height throws from the plain-height branch
  (defect 393), at the same point of the statement as Java's `Float.floatValue()`. The check for the first wall of the wall sides and for the others, and the one of `splitWalls`, are one helper, `heightOf`. Cost if wrong: none.
- **V2-T7-6:** a differential (scratch, not kept: a generator of random scenarios in the format of the scenario file, run by the Java program and the core; 2 100 scenarios of one to three rooms of 3 to 6 points, up to
  seven walls on any angle, joined or not, levels with a non-viewable one, doubles given to the setters, up to two rounds of setters, `modify`, undo and redo) ends with 65 scenarios that differ, every one
  in the coordinate of a split wall: `PlanController.computeIntersection` (item 48, plan 4's file). A sweep of 44 005 rooms around the 2 % limit of `isRoomItersectingWallSide` found the float areas (defect 392). A differential of 800 scenarios
  of rectangular rooms and walls with `NaN`, `-0` and doubles in the walls', rooms' and setters' values, run after defects 388-394 were fixed, found no difference. Cost if wrong: these
  runs cannot be reproduced from the repository (the generators were scratch); only the committed scenarios are evidence, and defect 395 (found by the final review, sub-micron walls) lay in a path
  the differential did not reach.
- **V2-T7-7:** Review Focus of the task: 1 (undo and redo) is pinned by the modify scenarios, with the rooms' and the walls' own events (`M` lines) in Java's order, one per edit class (the rooms' values, the paints of the
  floor, the ceiling and the wall sides, shininess, baseboards made, changed and removed, the walls split with their joins, level and selection, both sides of walls drawn either way); 2 (a selection that differs) by the
  construction scenarios ("leaves empty what two selected rooms do not share", the wall sides that differ in colour, texture, shininess and baseboard) and the modify scenario "leaves what the dialog left empty"; 3 (lengths in the
  user's unit) by "takes the baseboard sizes of the preferences for new baseboards, in inches" (0.5, 4, 0.75, 10.5 and 6 inches through the baseboard controller, modify, undo and redo; 3.5 inches avoided, item 43); the
  room controller takes no other length; 4 does not apply (V2-T7-2); 5 (levels): the wall sides skip the walls of other levels and of a non-viewable level ("ignores the walls of other levels..."), the split walls keep
  their wall's level.
- **V2-T7-N:** no other mismatch found in the file: the states of the selections (floor, ceiling, wall sides, baseboards), the setters and their events, the texture controllers, `isPropertyEditable`, `modifyRooms` with each
  paint, undo and redo, `splitWalls` (crossing, joined by either end, level, round, sloping and doubly split walls) match OpenJDK 21 (`tests/unit/fixtures/room-controller/java-output.txt`) apart from defects 388-395 and item 48.
  The vendored `Area`, `GeneralPath` and `PathIterator` (`sh3djs/lib/vendor/geom.js`) gave Java's coordinates in all of them.

### Rulings of the final review fix wave (V2-FR)

Made fixing the findings of the final review of plan 2 (`d8bfb6e..cf172fb`, verdict "with fixes"). Each line: what was decided; why; the cost if it was wrong.

- **V2-FR-1:** `setAutoSaveDelayForRecovery` (defect 396) cannot reproduce the one case where Java fires while the core drops. Java fires a `Float` old value and an `Integer` new one, which are never
  `equals`; the core fires two numbers and `PropertyChangeSupport` drops an event whose values are equal (`core.js` `firePropertyChange`). They are equal exactly when the old int rounded to a float is the new int:
  an old delay of 16777217 and a new one of 16777216 (any old delay above 2^24 whose float is the new value), which Java announces and the core does not. Left as it is: the delay is in milliseconds (`UserPreferences.java:1088`) and the dialog's spinner goes from 1 to 60 minutes (`UserPreferencesPanel.java:769`), at most 3 600 000, far under 2^24 (16 777 216, 4.66 hours), and telling a float from an int needs a box a JS number does not have (the same limit as V1-T6-1). Cost if wrong: one missed `AUTO_SAVE_DELAY_FOR_RECOVERY` event for a delay of that size.
- **V2-FR-2:** Review Focus 1 (undo and redo restore the model exactly, with the model's own events in Java's order) was pinned with the model's events (`M` lines) only for Tasks 5-7. Tasks 3 and 4 compare the
  controllers' states after undo and redo; their fixtures print no `M` line. Left as it is (item 53). Cost if wrong: an event order of the model's own (a compass or a level setter fired in another order by the undo) that
  the state comparison cannot see.
- **V2-FR-3:** Review Focus 5's "adding and deleting levels" belongs to `PlanController` (`addLevel`, `addLevelAtSameElevation`, `deleteSelectedLevel`), so plan 2, which has `LevelController` only, did not pin it; item 59
  hands it to plan 4. Cost if wrong: none for plan 2's files; the levels' order after an add or a delete is unverified until plan 4.
- **V2-FR-4:** the wording of `docs/FORK.md` "both lose 43 and gain 8" (`docs/FORK.md:6185`, under "RoomController, the rest of Task 7") was measured on the room test file only; it stays. The net figure for the whole
  suite (484 to 449) is right and the rest is a documents nuance. Cost: a reader re-derives the per-suite split.
- **V2-FR-5:** item 55 credits the final review with the single-flag claim of `DimensionLineController`; it stays, because the re-review checked the controller's six flags and the claim holds.
  Cost: none.
- **V2-FR-6:** item 50 cited `HomeEnvironment.ts:464` (the line was `:463`); plan 3's Task 2 or 3 was to correct it when it touched item 50, and did not. The audit pass's Task 1
  corrected it to `:460`, where the expression is now. Cost: a one-line search in the meantime.
- **V2-FR-7:** the witness of defect 395 covers `xPoint1` only (`docs/FORK.md` says so); the other three `Math.fround` of that arithmetic are Java's own float steps and need no witness of
  their own (V4-T2-F1's rule, written later). Cost: none.

## The viewcontroller wave, plan 3

The third of four plans over `sh3djs/src/core/viewcontroller/` (2026-12-03 to 2026-12-04; plan
`docs/superpowers/plans/2026-12-03-viewcontroller-batch3.md`, written by the controller from the carry list of plan 2 and its final review while the user was
away, ruling V3-PLAN): `HomeController3D`, `FurnitureController`, `HomeFurnitureController` and `HomeController`, each through the three stages, and the model's
floats and the bridges they reach. Eight tasks: 1, the tooling (item 41's nested namespaces in `bin/lib/set-aside.mjs`, item 20's `*Property` twins; V3-T1); 2, the
shared bridges and plan 2's test debts (`JavaString.trim`, `Float.toFloatArray`, `Float.unbox`, `Integer.unbox`, the scenario printers; items 46, 50, 51, 54-56, 58;
V3-T2); 3, the model floats the four reach (defects 397-407; items 31, 37, 42, 47); 4, `HomeController3D` (408-416); 5, `FurnitureController` (417-424); 6,
`HomeFurnitureController` (425-439); 7, `HomeController` (440-449); 8, these documents and the deferred minors. Each task but the last was reviewed and fixed until its
review was clean: Tasks 2, 3, 4, 5 and 7 after one fix round, Task 6 after three, Task 1 with none. What the reviews found, each a false claim, a missed Java behaviour or
a gate that could not see: Task 2's wrong ruling that two flags of `WallController` were equivalent; Task 3's `CatalogTexture`, which `HomeController.java:2380` builds with
floats (defect 407); Task 4's `TopCameraState` bounds, subtracted in doubles (defect 415, with an OpenJDK witness); Task 5's reading of Java's String shape of
`toggleFurnitureVisibleProperty`, which does throw on null; Task 6's piece id that collided with the controller's name in the scenarios, a second copy of the HashMap order
emulation, and an undo that Java fails with a `ConcurrentModificationException` (defect 438; the key set became a live `JavaKeySet`, then a `HashMap` that treeifies, then the
catalogue piece's order, defect 439); Task 7's `HomeController.ts`, put on the strict list with 11 `any` and the JSweet idioms, which no gate saw (V3-T7-F1, then V3-T7-F3
below). No review of the whole plan had run when this section was written; the audit pass that follows it is that review. Four files are at stage 3 and on the strict list
(`npm run refactor:status`: 62 model files, 4 io files and 44 of the 45 viewcontroller files at 3; the 45th, `PlanController`, is plan 4's, at stage 0).

| File | Lines cc04a91 | `any` cc04a91 | Lines at close | `any` now | Stage |
|---|---:|---:|---:|---:|---:|
| `FurnitureController.ts` | 2469 | 228 | 1844 | 0 | 3 |
| `HomeController.ts` | 2821 | 210 | 2082 | 0 | 3 |
| `HomeController3D.ts` | 1819 | 114 | 1500 | 0 | 3 |
| `HomeFurnitureController.ts` | 2802 | 104 | 2326 | 0 | 3 |
| **4 files** | 9911 | 656 | 7752 | 0 | |

(Lines are `wc -l` of the file at cc04a91, the plan's commit, and at the plan's close (closing figures, not today's counts; measured again at plan 4's Task 1, `wc -l` of the four files: 1844, 2082, 1500 and 2326, 7752 in all;
the table said 1850, 2126, 1509 and 2330 before); `any` is the count of `bin/lib/count-any.mjs`. The plan's header gave 74, 168, 74 and 158 for the
four files, which add up to 474; the measured total is 656; the per-file counts above are measured.)

Final numbers (2026-12-04): defects 397-449 fixed (53; 16-449 with Step 1d, the io wave and plans 1-2; `docs/FORK.md`, whose index rows were checked: each
`git log --grep` command finds exactly its defect's commits, defect 417's three and defect 442's two included); the whole core 727 `any` (1387 at the plan's start: the 656
above, and 4 fewer in `PlanController`, 731 to 727; 0 everywhere else) and 1466 `tsc --strict` errors (2606; `docs/TYPING.md`); the strict list 110 files (106 at cc04a91); items
6 (for these files), 7, 8, 9, 20, 30, 31, 37, 38 (for `HomeFurnitureController`), 41, 47, 50, 51, 54, 55, 56 and 58 closed, 42 and 46 narrowed (`## Next: carried from the viewcontroller wave` below), new items 60-68; 2733 unit tests (2167 at cc04a91); `npm run e2e` passes (9 tests). What changed in behaviour: the four controllers and the model classes they
reach hold Java's floats and compare `Float`s as `Float.equals` does; Java's `NullPointerException`, `IndexOutOfBoundsException`, `ClassCastException`,
`ConcurrentModificationException` and `int` wrap-around are thrown where Java's are; the 3D camera, the alignments and distributions, the proportional resize, the zoom and the
drop offsets are computed in floats; the additional properties of a piece iterate in a `HashMap`'s order, as a live, fail-fast key set; a modified price rounds to its currency's
fraction digits; the listeners of the controllers never remove themselves (the JS edition has no collected referent to clear). Every controller is pinned by a fixture
printed by OpenJDK 21 from the Java at bb90e71 (`tests/unit/fixtures/home-controller-3d`: 111 scenarios; `furniture-controller`: 119; `home-furniture-controller`: 139 and 3
divergences; `home-controller`: 116, 2 divergences and 3 sweeps), and the bridges by `hash-map/key-order.txt`, `home-object/property-names.txt`, `catalog-piece/property-names.txt`,
`currency/fraction-digits.txt` and `home-environment/video-height.txt`. New bridges in `core.js`: `JavaString.trim`, `Float.toFloatArray` and `Float.toFloatArray2D`,
`Float.unbox`, `Integer.unbox`, `Double.compare`, `Currency`, `JavaHashMapKeys` and `JavaKeySet`.

**Commits whose trailer says Sonnet.** `constraints.md` and the session attribution say `Co-Authored-By: Claude Opus 5.5`; 17 commits of the range say `Claude Sonnet 5.5`
instead, and are never amended (V3-T4-F2, V3-T6-F7): Task 4's twelve (`1075bb4`, `95a20f6`, `4e5bb21`, `5379579`, `fc838fe`, `a96affc`, `998841f`, `78311d6`, `b5fe9f6`, `9d2b0b8`,
`b862c38`, `608ffaa`) and the five of Task 6's fix round 2 (`f072e8f`, `3b40d0b`, `ce063fe`, `6b84c53`, `ba24efe`). `git log --grep "Co-Authored-By: Claude Sonnet" cc04a91..HEAD` lists them.

**Commit messages that cannot be corrected.** Wrong figures and claims in the messages of this plan are corrected in `docs/FORK.md` (the sections "the rest of Task 4",
"the rest of Task 5", "the rest of Task 6" and "the rest of Task 7", and the defect sections): for example `b5fe9f6` (its scenario count), `7d319b4` (the HomePrint counts)
and `0d85f22` (committed on a failing typing ratchet, repaired by `63b6534`).

**What it left** is the carry list below: items 6, 10, 11, 24, 38, 41, 42, 46 and 48 for `PlanController`, items 59, 62 and 64, and the older page-code and bridge items, and 60-68
as listed. The audit pass over plans 1-3 comes before plan 4.

### Rulings of viewcontroller plan 3

Those made writing the plan (V3-PLAN, V3-A to V3-F, summarised from its "Rulings made writing this plan"), the controller's while it ran (V3-E', V3-T3-F1, V3-T4-F1,
V3-T4-F2, V3-T7-F3, and the user's "aim for cleanest" applied to the queued items), then the implementers' (`V3-T<n>-`, the tasks' own ids; the `-F` ones came from the review
fix rounds), then Task 8's. Each line: what was decided; why; the cost if it was wrong. Each can be undone.

- **V3-PLAN (the plan was written by the controller and executed without the user's review):** the user said, while leaving, "when done, take the next step", so plan 3 was written from the carry list
  and plan 2's final review. Cost if wrong: rework, notably if the user disagrees with V3-A to V3-F (above all V3-E, dropping the weak-reference arm; V3-E' widened it).
- **V3-A (the file set is the user's plan 3):** `HomeController3D` (1819 lines), `FurnitureController` (2469), `HomeFurnitureController` (2802) and `HomeController` (2821), smallest first;
  `HomeController` comes last because it builds the other controllers. Cost if wrong: the task boundaries move, nothing else.
- **V3-B (tooling first, items 41 and 20):** `bin/lib/set-aside.mjs` learns the `X || (X = {})` of a namespace nested in a namespace, with a test, before `HomeController3D`'s stage 1; item 20's `*Property` half
  is settled before `FurnitureController`'s families, its ruling in `docs/AUDIT.md`. Cost if wrong: none for the files already at stage 3.
- **V3-C (one bridge per helper, V2-F, item 46):** Task 2 merges the private copies into bridges in `core.js` (float arrays, `String.trim`, unboxing) and the test printers into one support module. Behaviour is
  unchanged and each touched file keeps its stage. Cost if wrong: one commit across stage-3 files.
- **V3-D (the model floats the four controllers reach come second, item 42's rule):** Task 3 rounds `Transformation`, `HomeShelfUnit.setShelfElevations`, `HomePieceOfFurniture.setModelRotation`,
  `HomeTexture`, `HomeMaterial`, `HomePrint`, `BackgroundImage`, `LightSource`, `BoxBounds` and `Home(float wallHeight)`, one defect per class, and `CatalogTexture` when a controller reaches it (V3-T3-F1).
  `AspectRatio` (item 28) and `Home.addLevel`'s int wrap (item 44) stay carried. Cost if wrong: a class rounded a plan early or late.
- **V3-E (item 30 drops the cleared-reference arm, PR-4, V1-T6-2):** in `HomeController` and `HomeController3D` the listener's `WeakReference` is a plain field and the branch for a cleared referent goes at stage 2
  as a dead idiom. Cost if wrong: two styles in the core, and a listener that never removes itself.
- **V3-E' (amends V3-E after the user's "aim for cleanest"):** one style in the core: the arm also goes from the photo family (`AbstractPhotoController`, `PhotoController`, `PhotosController`, `VideoController`),
  in its own refactor commit in Task 7 (V3-T7-8), its hand-cleared tests with it; the "Kept by a ruling" entry of that arm is closed (item 30). Cost if wrong: a `WeakRef`-style lifetime would have to be
  reintroduced in every file at once (the ES5 target has none anyway).
- **V3-F (item 6 per file at stage 2, V2-D):** `HomeController3D` has 1 arrow and `HomeFurnitureController` 2; each gets a defect number only with an OpenJDK witness, otherwise it moves to the bridge as a dead idiom
  with the witness search recorded (V3-T4-5, V3-T6-1: no defect). Cost if wrong: an arrow one ulp off Java's.
- **V3-T3-F1 (Task 3 review, I1: `CatalogTexture` is rounded now, defect 407):** V3-D listed it "if reached"; `HomeController.java:2380` builds `new CatalogTexture(name, REPAIRED_IMAGE_CONTENT, w, h)`, so it is reached. The
  review's minor 1 (`toFloatArray2D(null)` is a `TypeError` where Java throws after the no-change check) got its FORK note in the same round. Cost if wrong: one more defect commit.
- **V3-T4-F1 (Task 4 review, I1: defects 415 and 416 are their own numbers):** the min-bound comparisons of `TopCameraState` (an OpenJDK witness: 3 of 3 homes, the camera x one float step off) are defect 415, and
  `ObserverCameraState.getMinimumElevation` and the controller's minimum elevation, which returned doubles where Java's are floats, defect 416, so that "one commit per defect number" stays greppable. The review's
  minors 2 (the hand test), 4 (the FORK clause on arity), 5 (the scenario title lines) and 6 (the FORK note correcting `b5fe9f6`) went in the same round. Cost if wrong: two more defect commits.
- **V3-T4-F2 (the trailer):** Task 4's twelve commits say Sonnet 5.5 against `constraints.md`; from the fix round on every implementer uses the constraints' trailer, and no commit is amended (V3-T6-F7 repeats it for five
  more). Cost if wrong: a trailer mismatch in history only.
- **V3-T7-F3 (the strict gate also refuses JSweet's idioms; built in Task 8, V3-T8-1):** `bin/lib/strict-check.mjs --check` fails a listed file that holds a `/* word */` method marker, a numbered `for(let index<n>` loop or a
  `$java_` name (and `<any>` and `getSubList<any>`, which the any count refuses). Why: Task 7's re-review found the idioms in a file already on the list; `PlanController` is the biggest file. Cost if wrong: a file cannot
  join the list until the idioms go (the stage 3 rule already says so).
- **The user's "aim for cleanest" (2026-12-03 18:50), applied to the queued items:** item 49's strict-trig bridge is not built (it adds code for a `1e-16` cm difference; V2-CTRL-1 stands); V1-T7-1's float arrays stay as
  Java has them (the caller's array when every element is a float, else a rounded copy); the workspaces of plans 1-3 are deleted at the end of the audit pass, once every ruling is in this file. Cost if wrong: the
  strict-trig bridge would be built later, or the reports are gone (git history and this file keep the rulings).

Made by the implementers while it runs, with the prefix `V3-T<n>-` (the tasks' own ids), after the plan's own rulings (V3-A to V3-F, above).

- **V3-T1-1 (item 20, `*Property` twins):** a `*Property` twin pair is form 1: one plain `string` signature carrying both `@java` tags (form 2 with
  one tagged signature per shape is allowed and gives the note `shadowed-by-property-twin`; untagged twins of one JS type are `overload-without-shape`).
  Why: the adapter erases the enum, so the two shapes have one JS type and one body (`FurnitureController.java:647`, `:697`, `:799` against
  `:631`, `:673`, `:733`); the audit already mapped all three layouts, checked on a fixture, so no code changed and the rule is written in
  `docs/AUDIT.md` and pinned by three tests. Cost if wrong: the three families are refactored as form 2 later (a signature split, no behaviour change).
  Left to Task 3: a null argument raises a differently worded Java `NullPointerException` per shape (FC:632 and :648, :678 and :701), which one signature
  cannot tell apart.
- **V3-T1-2 (item 41, nested namespaces):** `emittedRanges` marks a nested namespace's `X = Outer.X || (Outer.X = {})` at the end of its name through its
  opening brace (checked against c8's location, `HomeController3D.ts:1522:35-37`), not its closing brace, which becomes real. Why: c8 maps the branch
  there; no nested namespace has a branch at its closing brace (a test pins it). Cost if wrong: a nested namespace's closing brace would count as real
  where tsc maps another way; none of the 5 nested namespaces in the tree (`HomeController3D.ts` 2, `PlanController.ts` 3) does.
- **V3-T1-N:** no core or dist file changed, so no FORK.md defect, no inventory change (`npm run audit:signatures` rewrites it unchanged) and no e2e run.
- **V3-T2-1 (item 46, `JavaString.trim`):** `JavaString.trim(value)` is `value.replace(/^[\x00-\x20]+|[\x00-\x20]+$/g, "")`, the expression of `Float.parseFloat`
  (`core.js`), `LabelController.javaTrim` and `Home.parseDouble`, which now call it. Why: OpenJDK 21's `String.trim` removes the chars up to U+0020 at both ends
  and no other (the test keeps U+00A0, U+2003, U+2028, U+0085, U+1680 and U+FEFF); a null value is a `TypeError`, Java's `NullPointerException`. Cost if
  wrong: none observable, the three bodies were identical.
- **V3-T2-2 (item 46, the float arrays):** `Float.toFloatArray(values)` and `Float.toFloatArray2D(values)` return the caller's array when every element is a float
  (`Object.is`, so `-0` and `NaN` are floats) and otherwise a rounded copy (V1-T7-1). They replace `Polyline.floatArray` and `PolylineController.floatArray`,
  `Room.floatPoints` and `Polyline.floatPoints`, and `floatRotation` of `ModelMaterialsController` and `ImportedFurnitureWizardController`; each removed body was the
  bridge's, line for line. A null array throws a `TypeError` (Room's and Polyline's old behaviour); the two rotation setters, whose Java accepts null, keep their own
  `!= null` test, as do `Polyline.setDashPattern` and `PolylineController.setDashPattern`; `Room.copyOfNewRoomPoints` keeps its `deepCopy` after the bridge, as Java
  copies there (`Room.java:92`). Cost if wrong: a caller's null would meet the bridge's `TypeError` instead of Java's null handling; the rotation callers are guarded.
- **V3-T2-3 (item 54, unboxing):** `Float.unbox(value, because)` throws `Cannot invoke "java.lang.Float.floatValue()" because <because> is null` and
  `Integer.unbox` the `Integer.intValue()` twin; the caller gives what OpenJDK 21's message names (`"this.x"`, `the return value of "Class.method()"`). Nine sites use
  them: `LabelController` (3 calls), `DimensionLineController.unboxedGetter` and its `pitch` call, `RoomController.heightOf`, `VideoController.getAspectRatioValue`,
  `BackgroundImageWizardController.finish`, `HomeEnvironment.getVideoHeight`, `HomeXMLHandler.floatValue` and `.intValue`. Checked site by site: all nine messages were the
  same text apart from the `because` part, which each caller keeps, and `HomeXMLHandler.intValue`'s is the `Integer` one, so the bridge has two functions, not a
  parameter. Cost if wrong: a message that differs from OpenJDK's would show in the existing tests, which pass unchanged.
- **V3-T2-4 (item 50):** the witness is `tests/unit/fixtures/home-environment/video-height.txt` (a Java program in its `#` lines, `AspectRatio.java` of bb90e71, 65 lines:
  5 ratios, 13 widths from 16777217 to `Integer.MAX_VALUE`). Both inner `Math.fround` are observable, because the table's ratios are doubles (`4.0 / 3`) and Java's are floats
  (`4f / 3`): removing the width's one changes 16777219 at `RATIO_4_3` (12582915 for Java), removing the ratio's one changes 16777218 (12582913). Cost if wrong: none.
- **V3-T2-5 (item 51):** `withUndoExceptions` now stops at line 0 (`k >= 0`) and throws `withUndoExceptions: the bare Error at line <i> does not follow an "A undo" or "A redo"
  line (...)` instead of rewriting an exception that follows another action. Why: a bare `Error` after `A modify` is no `CannotUndoException`, and the helper would have
  named it one. The eight controller tests that use it pass unchanged. Cost if wrong: a future trace with a bare `Error` after another action fails loudly, which is the intent.
- **V3-T2-6 (item 55, `DimensionLineController`):** six sections of `shape-controllers/java-output.txt` ("DLC fresh xStart" ... "DLC fresh elevationEnd"), each calls the private
  `setX(Float, boolean)` of one end by reflection (the core's `setX(v, false)`; v differs from the held value, so a fresh `Float` and a comparison by value agree) and then the public
  setter of the other end, which hands the first the box it has just set, equal to the held one: Java runs the body (the distance is derived again), a comparison by value skips it.
  Each of the lines `:307`, `:330`, `:353`, `:376`, `:399`, `:422` removed alone turns its own test red and no other. Cost if wrong: none.
- **V3-T2-7 (item 55, `WallController`; corrected in fix round 1):** all four flags are pinned. `setXEnd(..., true)` at `:714` and `:766` by two scenarios on a vertical wall
  (`1000 0 1000 100`: the new abscissa rounds to the held 1000 and the body derives the length again between the two end point setters). `setYEnd(..., true)` at `:715` and
  `:767` by two scenarios on a horizontal wall (`0 0 100 0`; the new ordinate equals the held 0, so its body runs only through Java's fresh box) driven by the command
  `once <PROPERTY> <degrees>`, a one-shot listener that sets the arc extent: after `setLength(50)` a listener on `DISTANCE_TO_END_POINT` (`setDistanceToEndPoint(50)`: on `LENGTH`)
  sets 90 degrees, the Y body then derives the length again, `E LENGTH 50.0 55.536037` and `len=55.536037` (OpenJDK 21, `WallController.java:851`, `:904`). The first version of
  this ruling called the Y flags equivalent mutants; that was false (a listener makes them observable), and the commit message of aed8ee1 repeats the false claim (commits are
  never amended). Each of `:714`, `:715`, `:766`, `:767` removed alone turns exactly its own scenario red. Cost if wrong: none.
- **V3-T2-8 (item 56):** the scenario token `tex2:<name>` is a second `HomeTexture` of the same catalogue texture, distinct and equal to `tex:<name>`
  (`HomeTexture.equals`); the walls `a` (`tex:oak`) and `b` (`tex2:oak`) share the pattern `tex:oak`, which only `patternEquals`'s `equals` branch gives (reduced to `===` the new
  scenario fails). Cost if wrong: none.
- **V3-T2-9 (item 58):** `scenario-common.mjs` replaces the copies of `readScenarios`, the texture factory, the undo recorder, `BASEBOARD_PROPERTIES` and the baseboard
  printer; the fixtures' tests pass unchanged and both fixtures were regenerated with OpenJDK 21: the only change is the new scenarios' lines (the old lines identical).
  Cost if wrong: none.
- **V3-T2-N:** no copy was wrong against Java, so no defect and no `FORK.md` change.
- **V3-T3-1 (the classes, defects 397-407):** one defect and one commit per class, in item 42's order of reach: `Transformation` 397, `HomeShelfUnit` 398,
  `HomePieceOfFurniture` 399, `HomeTexture` 400, `HomeMaterial` 401, `HomePrint` 402, `BackgroundImage` 403, `LightSource` 404, `BoxBounds` 405, `Home` 406, `CatalogTexture` 407 (fix round 1). The rule is
  `Math.fround` at entry (arrays by V1-T7-1 through `Float.toFloatArray` and `toFloatArray2D`); no class does arithmetic on its floats, so no
  double-rounding witness applies (`Transformation`, `HomeShelfUnit` and `HomePieceOfFurniture` compare and hash stored floats; the rest only store). A setter
  (`setShelfElevations`, `setModelRotation`) given the double twin of the stored floats fires nothing: the tests pin it. Cost if wrong: a class rounded a plan early.
- **V3-T3-2 (`CatalogTexture` reached, defect 407; corrected in fix round 1):** the first version of this ruling said no file of the four controllers reaches
  `CatalogTexture`. That was true of today's `HomeController.ts` (it only listens to the texture catalogue, `:562`, `:2477-2495`) and false against the Java:
  `HomeController.java:2380` (`getErrorTexture`, called from `replaceInvalidTextures`) is `new HomeTexture(new CatalogTexture(texture.getName(), REPAIRED_IMAGE_CONTENT,
  texture.getWidth(), texture.getHeight()))`, and `:2363` builds the `HomeMaterial` that holds it, so Task 7 will port a `CatalogTexture` constructor call. Ruling V3-T3-F1: its
  four constructors round width and height now (defect 407). Cost if wrong: one class rounded a task early.
- **V3-T3-3 (`Transformation`, null rows):** a null matrix and a null row stay null (the existing tests pin `getMatrix`, `equals` and `hashCode` over them), so the
  constructor rounds each non-null row through `Float.toFloatArray` and keeps the caller's matrix only when every row is itself; `Float.toFloatArray2D` would
  throw on a null row. Cost if wrong: a matrix of floats with a null row would be a copy.
- **V3-T3-4 (observable changes in tests):** two expectations read a double that Java's float is not, and now read Java's: `Home.test.mjs` (the deleteLevel test, the
  new print's paper height `29.7` is `Math.fround(29.7)`, defect 402) and `CatalogPieceOfFurniture.test.mjs` (the page's catalog reader, the light diameter `0.2` is `Math.fround(0.2)`,
  defect 404). No page or e2e test changed (9 e2e tests pass after each commit). The dimension line tests of plan 2, which item 47 named, kept passing.
- **V3-T3-N (no other class; corrected in fix round 1):** checked against Java (`git show bb90e71:.../model/<Class>.java`) with a scan of every model class's public
  methods and constructors that take a `float`, `Float` or float array, then read by hand against the `new` expressions of the four Java files (not the TS, which does not
  hold all of `HomeController` yet). `HomeController.java`: `Home` (:2002), `BackgroundImage` (:2038 and the wizard), `CatalogPieceOfFurniture` (:2289, item 23),
  `HomeMaterial` (:2363), `HomeTexture` and `CatalogTexture` (:2380); nothing else of the model takes a float there. `FurnitureController.java`: `HomeShelfUnit`,
  `HomePieceOfFurniture`, `HomeLight`, `HomeFurnitureGroup`, `HomeDoorOrWindow` (the controllers' own `new`s). `HomeFurnitureController.java`: `Transformation`, `Sash`, and
  its `new Float(` boxes. `HomeController3D.java`: no model class (cameras are read from the home). `Sash` and the catalogue classes round through item 23;
  `HomeLight.setPower`, `HomeDoorOrWindow`, `Camera`, `ObserverCamera`, `Level`, `HomeEnvironment`, `Wall`, `Room` round since item 23 (plan 1) or plan 2. What the scan found and the
  plan leaves, each with its reason: the `HomeFurnitureGroup` angle constructors (`FurnitureController.java` reaches the group through the leading-piece shape, which passes the
  piece's float angle, `HomeFurnitureGroup.java:77-80`; only a double caller would see the mismatch), `HomeFurnitureGroup.containsPoint` and `intersectsRectangle`,
  `Wall.intersectsRectangle` and the `containsShapeAtWithMargin` of `Room` and `Polyline` (item 24, plan 4: hit tests `PlanController` calls), `AspectRatio` (item 28, the photo
  controllers' uses) and the static `BackgroundImage.getScale(float x5)` (its result is the double quotient where Java casts to a float, P3-C; only `Ground3D.js:120` and
  `PlanComponent.js:2035` call it; closed by defect 560). Item 44 (`Home.addLevel`'s int wrap) stays: `HomeController.java` does not call `addLevel`. Cost if wrong: a class rounded a plan late.

- **V3-T4-1 (order of the commits, witnesses by mutation):** the defect commits (408-414) come before the stage-1 commit that completes the coverage, each adding its sections (red before, green after) to a fixture
  that started with the 24 scenarios that matched (plan 2's Tasks 6 and 7 put the stage-1 commit first, with a fixture that already matched; here most scenarios differ until their defect is fixed, so a
  stage-1 commit first would have needed a values-free duplicate of each). A float defect's witnesses are not hand picked: random homes, observers and drags (12 500 for the top state, 4 000 for the observer, 1 500 for drags) were
  played on both programs, each `Math.fround` of the class was removed in turn (63, 14 and 60 sites in the first drafts), and a greedy cover of the removals picked 11, 4 and 13 sections; a round that no
  section noticed was either dropped as redundant (a float sum that the next operation or a camera setter rounds again; a float halved, which is exact) or given a section. Cost if wrong: a witness set
  picked from a corpus the generator shaped; the survivors are listed in the defects' sections.
- **V3-T4-2 (entry rounding in the states):** the float parameters are rounded at the entry of each nested state's method (Java's classes that take them), and the outer controller's methods only forward;
  one style, no second round. Cost if wrong: a caller of a state's method that is not the controller's gets the same rounding (the fixture section «the mouse commands take floats, as Java's parameters do: a pixel of 100.4999999 is the float 100.5 and rounds up» pins it).
- **V3-T4-3 (PlanController's drift, carried):** the drag witnesses compare what `HomeController3D` calls on the plan controller (a subclass in the Java program, wrapped methods in the interpreter print `PC` lines),
  not the furniture the plan controller then moves (`docs/FORK.md`, "HomeController3D, the rest of Task 4"). Cost if wrong: a drag whose end position the fixture does not pin.
- **V3-T4-4 (the plan controller of the six-argument constructor):** assigned with the other fields before the states are entered, Java assigns it after (`HomeController3D.java:100-109`). Nothing reads it
  while a state is entered (`enter()` consults the preferences and the home only, `isEditingState()` the moved items). Cost if wrong: none observable today.
- **V3-T4-5 (item 6, no defect number):** the arrow of `modifyFieldOfView` is `Math.toRadians` at stage 2; the witness search is exhaustive (two constants, the same double under both formulas). Cost if wrong: none.
- **V3-T4-6 (withdrawn, defect 415; ruling V3-T4-F1):** the three float comparisons of the minimum bounds were first left as unwitnessed. They have a witness (bounds that straddle 0), and are defect 415.
- **V3-T4-7 (a Java NullPointerException the strict types make explicit):** `setDuplicationActivated`'s compound assignments on a start point or a delta that no move has set throw `TypeError`s with OpenJDK's
  messages (`Cannot load from float array because "this.movedItemsStartPoint" is null`; `Cannot invoke "java.lang.Float.floatValue()" because "this.movedItemsDeltaX" is null`), pinned by a section
  that both programs print. Before stage 3 they threw the runtime's own `TypeError` (the section passed, the tests ignore a runtime message). Cost if wrong: a message.
- **V3-T4-8 (package-private members public):** `home`, `preferences`, `viewFactory` and `planController` of the controller are public read-only members (the states read them as Java's inner classes do),
  `getObserverCameraState` and `getTopCameraState` stay public (hand tests and Java's protected access); the three states' first constructor parameter is `__parent`, as the signature audit reads an inner
  class's outer instance. Cost if wrong: a member callable from outside.
- **V3-T4-9 (the invariants of a drag are casts):** the pieces, points and view a press establishes are read in `moveMouse`, `releaseMouse` and the camera accessors through `as` with a comment, not through
  branches that no call can take (they would stay uncovered). Cost if wrong: a state driven out of order by a test double would fail with the runtime's `TypeError`, as before.
- **V3-T4-N (no other mismatch):** besides defects 408-416 and the carried items above, the 111 scenarios and the random corpora (12 500 top and aerial homes, large, small and with levels, 4 000 observers, 1 500 drags) found no difference in `HomeController3D` (the near-threshold corpus of 13 000 homes missed defect 415: all its bounds were far from 0; the reviewer's witness found it): checked reach, the model classes it reads (`Camera`, `ObserverCamera`, `Level`, `Wall`, `Room`, `Polyline`,
  `DimensionLine`, `Label`, `HomePieceOfFurniture`, `HomeFurnitureGroup`, `Home`) were already rounded (V3-T3-N). Item 30 closes for the class (V3-E, the arm removed at stage 2); item 6 closes for the class
  (V3-T4-5); the setter-to-setter list: `HomeController3D` calls no setter of its own with a computed box (the camera's setters are the model's, called with floats). Cost if wrong: a defect found later.
- **V3-T5-1 (order of the commits):** as V3-T4-1: the 68 scenarios the core already matched first (80da856), then defects 417 to 424 each with its sections (red before, green after), then stage 1, 2 and 3. Cost if wrong: none.
- **V3-T5-2 (the `*Property` twins' null; corrected by V3-T5-F1):** a null cannot tell its Java shape, the two being one JS function, so all three pairs follow the String shape. `toggleFurnitureSort` and `sortFurniture` throw
  at `furniturePropertyName.equals` (`FurnitureController.java:632`, `:678`; their enum twins throw the same with another receiver, `:648`, `:701`) and the core throws the String shape's message (defect 417).
  `toggleFurnitureVisibleProperty`'s String shape stores the column, then `Home.setFurnitureVisiblePropertyNames` throws `Name is null` (`Home.java:1602-1606`): the core already did exactly that and needs no code. `docs/AUDIT.md`,
  "`*Property` twins", says so. Cost if wrong: a caller meaning the enum shape would see `Name is null` where Java's `.name()` throws a differently worded NullPointerException (`:800`).
- **V3-T5-F1 (fix round 1, I1):** 7fd904a made the third pair follow the enum shape on the claim that Java's String shape stores a column named null *without* throwing. OpenJDK 21 (the fixture's section) and `Home.java:1602-1606`
  show it throws after storing it. The fix round undid the code change and restored the scenario. Cost if wrong: none.
- **V3-T5-F2 (fix round 1, M4):** `sortFurniture` takes `furniturePropertyName: string`, like its twins: AUDIT's form 1 (`docs/AUDIT.md`, "`*Property` twins", Task 1's V3-T1-1) overrides the brief's "form 2"; one style. Cost if wrong: none.
- **V3-T5-F3 (fix round 1, I2, M5):** the casts that let the runtime throw on reachable null paths are explicit throws with OpenJDK 21's message (as V3-T4-7): no undo support in `moveSelectedFurnitureBefore`, a piece without level
  under a piece with one in `resetFurnitureElevation`, a null leading piece of `createHomeFurnitureGroup` (the group's constructor reads its angle, `HomeFurnitureGroup.java:80`: Java's null is no legal value), and the lead piece the controller did not see in
  the nine alignment edits ("piece" for the four edge ones, "leadPiece" for the five others). The scenarios that pin them are compared with the message too (`exactMessages` of `FurnitureController.test.mjs`). Cost if wrong: a message.
- **V3-T5-3 (HashMap and TreeMap of the group edits, defect 418):** the pieces of the home (null key) come first, then the groups in the order they were met, each piece list sorted by index with one piece per index (the last put).
  Java iterates two groups by their identity hashes, which a JS edition cannot reproduce (13 of 1100 random mixes differ in exactly that order, and `fuzz mix 334` shows Java itself putting a group before the null key when its hash lands in
  bucket 0). The arrays of the three edits keep Java's size (one slot per piece counted) as `new Array<T>(n)` holes: two pieces that share an index (not in the home) leave an empty slot and fail later, as Java's null does. Cost if wrong: the order
  of two groups' events in a delete or a grouping, and the selection an undo restores.
- **V3-T5-4 (a new bridge, `Double.compare`, defect 419):** `sh3djs/src/core.js` and `sweethome3djs.d.ts` gain `Double.compare`, tested against OpenJDK 21 (`tests/unit/core/Double.test.mjs`). Why not a private copy: `PlanController.java` uses
  `Double.compare` / `Float.compare` three times (V2-F: one bridge per helper). Cost if wrong: a global `Double` in the page (the page only names `java.awt.geom.Line2D.Double`, namespaced).
- **V3-T5-5 (float witnesses by mutation, defects 420-423):** as V3-T4-1: random scenarios on both programs (300 to 3000 per family), every added `Math.fround` removed in turn, a greedy cover for the witnesses; an outer rounding that a setter does again
  (`setX`, `setY`, `setElevation`, `move`) was dropped as redundant (three sites); the margin and tie witnesses were built from Java's float arithmetic because about 3000 random margin cases found none (the margin is a tenth of the target's own side). Cost if wrong: a
  witness set from a corpus the generator shaped; each fround is noticed by at least one scenario (10 of 10, 12 of 12, 4 of 4, 4 of 4).
- **V3-T5-6 (names and visibility):** the private shapes of Java's overloads take `<name>With<Param>` (form 3: `addFurnitureWithFurnitureLevels`, `getSurroundingFurnitureWithIgnoredFurniture`, `getHighestSurroundingPieceOfFurnitureWithIgnoredFurniture`,
  `sortFurnitureWithFurniture`, `getFurnitureInSameGroupWithFurniture`), and so does the abstract `alignFurniture(HomePieceOfFurniture [], HomePieceOfFurniture)` of the alignment edits (`alignFurnitureWithAlignedFurniture`; `alignFurniture()` keeps the name).
  The Java `private static` helpers the nested edits call are `public static` (`doAddFurniture`, ...), as `LabelController.doDeleteLabel` is; `isPieceOfFurnitureMovable` and `isPieceOfFurnitureDeletable` are public because `HomeController`, of the same package,
  calls them (V3-T4-8). The scenario interpreter names the private shapes by their arity. Cost if wrong: a name.
- **V3-T5-7 (stages 2 and 3 share one rewrite):** the file was rewritten once, typed; the stage-2 commit (200b435) holds the rewrite (no leftover, 100/100/100, the typing ratchet lowered 1271 to 1041) and the stage-3 commit (589a3f6) adds it to the
  strict list, since no strict error was left to remove. Cost if wrong: a stage-3 commit smaller than usual.
- **V3-T5-8 (PlanController's callers, plan 4's file):** `PlanController.ts` called mangled names of the collapsed families; the calls are renamed and its `addFurniture` dispatcher lost the branch of Java's private four-argument shape (its `super.addFurniture`
  with four arguments), which no Java caller reaches. Nothing else of `PlanController` changed. Cost if wrong: plan 4 finds one dispatcher shorter.
- **V3-T5-N (no other mismatch):** besides defects 417-424 and the order of two groups (V3-T5-3), the 119 scenarios, the random corpora (align 1200, distribute 1200, reset 3000+900+900+150, margin cases, mixes 1100) found none. The setter-to-setter list: `FurnitureController` calls
  no setter of its own with a computed box (`setElevation`, `setX`, `setY`, `setLevel`, `setVisible` are the model's, called with floats or rounded at entry); `move` rounds its arguments.

- **V3-T6-1 (item 6, the two arrows: no defect):** `setAngleInDegrees` (`HomeFurnitureController.java:1098`) and `setAngle` (`:1128`) went to the `Math.toRadians` and `Math.toDegrees` bridges as dead idioms (V3-F, V2-T3-1, V2-T6-1). OpenJDK 21 found no witness: the float of `Math.toRadians(n)`
  and of `n * Math.PI / 180` agree for the 800001 whole degrees from -400000 to 400000, and `Math.round` of `Math.toDegrees(f)` and of `(double)f * 180 / Math.PI` agree for the 4808601 floats within 300 ulps of a half degree (k from -4000 to 4000), though the doubles differ for 528361 of
  2000000 inputs. A first sweep wrote `f * 180` with a float `f`, which is float arithmetic, not the arrow's: its 1584 differences measured the wrong program and were discarded (`docs/FORK.md`, defect 427). The long saturation and the int wrap of the same line are defect 427. The program and its printed results are in `tests/unit/fixtures/home-furniture-controller/degrees-sweeps.txt` (its `#` lines), and the controller test computes the checksums of the 800001 radian values and of the 4808601 degree values over the core's bridges and `degreesOf`: they equal Java's. Cost if wrong: an angle of one degree
  at a rounding edge a sweep did not reach.
- **V3-T6-2 (Java's box identities, which a number has not):** Java compares boxes with `!=` where the controller means to compare values, and a JavaScript number has no identity. (a) `firstPieceShininess != piece.getShininess()` (`HomeFurnitureController.java:708`): for two pieces with a shininess it is true unless
  both hold the same `Float` object. Two pieces loaded from a file, or given a shininess one by one, with the same value show an unknown shininess (OpenJDK 21: `R null`); pieces edited together by the controller (one `Float` made by `modifyFurniture` and set on each) or a piece and its copy (`HomePieceOfFurniture(HomePieceOfFurniture)` copies the reference,
  `HomePieceOfFurniture.java:459`) hold one box and show it (OpenJDK 21: `R 'SHINY'`, the scenario "pieces edited together by the controller hold one shininess box, as do a piece and its copy"); a piece made from a catalog piece holds none (a catalog piece has no shininess). The core compares by value (`Object.is`: the second operand
  of Java's test, `equals`). (b) `setAngleInDegrees(Integer)` compares `Integer` boxes: above 127 two boxes of one value differ, so Java sets the angle again from the degrees at each call of the view (OpenJDK 21: `M c ANGLE 3.49 3.4906585` for a second 200); the core compares by value, as the external setters always did (V1-T6-1).
  Both are kept in `tests/unit/fixtures/home-furniture-controller/divergences.txt`, played by the Java program (`java-divergences.txt`) and by the core, whose lines the controller test asserts: the core's lines are Java's but the one that shows the box. Cost if wrong: (a) the shininess of a selection read from two loaded pieces is a choice where Java shows none; (b) an angle typed in degrees above 127 does not replace the radian angle with the rounded one.
- **V3-T6-3 (BigDecimal scale; superseded by the libraries wave, plan 1, Task 6, defects 578-583: our `BigDecimal` keeps the scale, `equals` compares it, and the divergence is gone):** a price or a VAT percentage compares by value (`Big` keeps no scale: `docs/REFACTOR.md`, T5-7 and the `getValueAddedTax` ruling), where Java's `BigDecimal.equals` also compares the scale. `setPrice(12.5)` after `12.50` is a change in Java (`M c PRICE 12.5 12.5`) and the scale of the price a modification sets is
  the currency's, which no `Big` shows. Kept in `divergences.txt` ("a price of another scale is not the price in Java"). Cost if wrong: a property change with an equal value, and the currency of a piece whose price differs from the typed one by its scale only. Carried (item 60): `UserPreferences.js`'s `setDefaultValueAddedTaxPercentage` (page code) compares with `eq` too.
- **V3-T6-4 (the live key set of `getPropertyNames`; carried by the first review, FIXED in fix round 1, V3-T6-F1, defect 438):** `ModifiedPieceOfFurniture.reset` loops over `piece.getPropertyNames()`, the live `keySet` of the piece's property map, and its removals (`setProperty(name, null)`) throw a `ConcurrentModificationException` when the removed name is not the
  last of a `HashMap`'s order: OpenJDK 21 stops the undo of a modification that added a property to a piece that had one (`color` beside `weight`: `x` stays 150). This ruling carried it as a model mismatch; the review found it reachable from the controller, so it is not a carry: `HomeObject` and `Home` hold Java's map state and return its fail-fast key set (`docs/FORK.md`, defect 438).
- **V3-T6-5 (shapes, names and the record):** the two constructors and the two `setModelTransformations` are TypeScript overloads with a chain on `arguments.length` (form 2); `setPrice`, `setAngle` and `setAngleInDegrees` take a default parameter (form 1); the private four- and three-parameter shapes of `setWidth`, `setDepth` and `setHeight` are
  `setWidthWithUpdateDepth`, `setDepthWithUpdateWidth` and `setHeightWithUpdateWidthAndDepth` (form 3, as V3-T5-6; the interpreter names them by arity). Java's private static `doModifyFurniture` takes 41 parameters and so does the undoable edit's constructor: they take one `FurnitureModification` record (the values `modifyFurniture` read), a private shape with no inventory
  entry. `doModifyFurniture` and `undoModifyFurniture` are public statics because the nested classes call them (as V3-T5-6; the controller's `inJavaHashMapOrder` went to the `JavaHashMapKeys` bridge, V3-T6-F2). `getAdditionalProperties()` and the argument of `setAdditionalProperties` are `Map<ObjectProperty, string | Content | null>`: the JSweet shape (`{ entries: [...] }`) had no caller outside the controller.
  `Property` is a union of strings (as `WallController`), the enums keep their numbers (the page's view indexes by them). Cost if wrong: a name; a caller of the old map shape (none).
- **V3-T6-6 (a new bridge, `Currency`, defect 429):** `core.js` and `sweethome3djs.d.ts` gain `Currency.getInstance(code).getDefaultFractionDigits()` with OpenJDK 21's 233 codes, tested by `Currency.test.mjs` against `tests/unit/fixtures/currency/fraction-digits.txt` (every code from AAA to ZZZ and 19 probes). Cost if wrong: a global `Currency` in the page and a table that a newer JDK changes
  (core.js's `CurrencyFormat` fallback asks it too since fix round 1, M6).
- **V3-T6-7 (`System.out`):** the exception text Java prints for a preset it cannot parse goes to `console.info`; the scenario interpreter gives the page a console that prints those lines into the trace, as the Java program's standard output. Cost if wrong: none (a log line).
- **V3-T6-8 (stages 2 and 3 share one rewrite):** as V3-T5-7: the stage-2 commit (af3f12f) holds the rewrite (lines 2331/2331, branches 579/581 with the 2 emitted, functions 108/108, nothing set aside, no leftover, the typing ratchet 1027 to 937, `--allow-drop` for the dead code: 2930 to 2331 lines, 774/853 to 579/581 branches, 116 to 108 functions) and the stage-3 commit (e298283) adds it to the strict list.
- **V3-T6-9 (order of the commits):** the 74 scenarios the core already matched first (2fedbc2), then defects 425 to 437, each with its section (red before, green after; a defect's scenarios are only in the fixture from its commit on), then stage 1 (135 scenarios), stage 2 and stage 3. Before them, 1eacfef: `HomeController3D.test.mjs`
  failed from 2026-12-04 00:00 UTC on (`docs/FORK.md`, "the rest of Task 6"). Cost if wrong: none.
- **V3-T6-10 (units):** Review Focus 3: the controller takes centimetres and floats; the conversion from inches or millimetres is the view's `LengthUnit` (page code). The scenario "the values typed in a unit other than centimeters are the controller's floats" passes the conversions' doubles (10 in = 25.4, 5 in = 12.7, 1 in = `d:2.54`, `d:0.254`, `d:7.62`) to the width,
  depth, height, x and elevation, and defects 425 and 426 pin the float of each and the float ratio of a proportional resize. Cost if wrong: a unit conversion's own rounding, which is the page's.
- **V3-T6-F1 (fix round 1, I3: the live key set is fixed, not carried):** the review found V3-T6-4's mismatch reachable (undo of a modification that gives a second additional property to a piece) and fixable in JS, and the controller ruled to fix it, which is this ruling: the plan's rule carries only a mismatch in `PlanController`, in page code or in a model file no path reaches, and constraints.md:45-46 would also have allowed carrying a model file that Task 3 and item 42 did not reach; the ruling takes the stricter reading. Defect 438: `HomeObject.getPropertyNames` and `Home.getPropertyNames` return the key set of
  Java's map (a singleton map, then a HashMap made as a copy, dropped when empty) as a live, fail-fast set (`JavaHashMapKeys.keySet`, a `JavaKeySet`, V3-T6-F4), the keys of the map in a side table (a `WeakMap`: a field would be recorded by the incremental recorder). Cost if wrong: a collection that is a Set, not an array: page code that reads it as an array fails loudly (none does: no page code calls `getPropertyNames`).
- **V3-T6-F2 (fix round 1, I2: one bridge for a HashMap's key order):** `JavaHashMapKeys` in `core.js` is the one emulation (put, remove, copy constructor, order, the doubling of a bucket of 8 below 64 buckets, the doubling above three quarters, the table a copy gets: ceil(size / 0.75), OpenJDK 19 and later), used by `PropertyChangeSupport`, `HomeFurnitureController` and `HomeObject`/`Home`; the trees of a bin of 9 keys at 64 buckets or more are reproduced too (V3-T6-F5). Pinned by `JavaHashMapKeys.test.mjs` against `tests/unit/fixtures/hash-map/key-order.txt` (OpenJDK 21, 1300 sequences). Cost if wrong: the order of the keys of a bin when a HashMap behaves unlike OpenJDK 21's (another version's resize or treeify rules).
- **V3-T6-F3 (fix round 1, the minor items; the controller's ruling of the same id in the ledger, which corrects V3-T6-F1's basis, is folded into V3-T6-F1):** the preset catch rethrows what is not a NumberFormatException (M2); `CurrencyFormat`'s fallback asks `Currency` (M6); `copyOf` merges equal keys (M8); the sweeps and the scenarios Java prints and the core cannot pass are in fixtures (M4); the regex of `HomeController3D.test.mjs` masks two timestamps only (M1); the harness refuses the ids `c`, `tc` and `mm` (I1).
- **V3-T6-F4 (fix round 2, N2: the key set is a Set, not an array):** `getPropertyNames` of `HomeObject`, `Home` and `CatalogPieceOfFurniture` (and `PieceOfFurniture`'s declaration) returns a `JavaKeySet` (`core.js`): `size`, `isEmpty`, `contains` and `toArray` read the map as it is, `iterator()` is fail-fast (`HashMap.HashIterator`: the keys the map had when it was made, a `ConcurrentModificationException` from `next()` after a structural change, a `NoSuchElementException` past the end). The core is compiled to ES5, so Java's for-each is `for (const it = set.iterator(); it.hasNext();)`; the callers use `toArray()` where Java copies (the exporter's sort, `HomePieceOfFurniture.copyProperties`, `HomeObject.clone`). The empty and singleton maps are fixed sets (`JavaKeySet.of`). Cost if wrong: a caller of the old array shape must call `toArray()` (all the core's and the tests' did; no page code calls it).
- **V3-T6-F5 (fix round 2, N3: HashMap's trees are reproduced):** `JavaHashMapKeys` is the table of bins and trees of `HashMap` and `HashMap.TreeNode` without the values (`treeifyBin`, `treeify`, `putTreeVal`, `balanceInsertion`, `moveRootToFront`, `resize` with `split` and `untreeify`, `removeTreeNode` with `balanceDeletion`; hash, then `String.compareTo`, then `tieBreakOrder`: null first, the only tie two distinct keys can reach); the `treeified` flag is gone. `key-order.txt` holds 1300 OpenJDK 21 sequences, the last 600 on keys that treeify (one hash code, one bucket of 128, hash 0 with the empty string and null): every line is asserted, none skipped. Cost if wrong: another OpenJDK version's tree rules (the fixture is 21's).
- **V3-T6-F6 (fix round 2, N1, N4, N5):** the rebuild of a key state from the stored names is removed (no path reaches it: the readers go through `setProperty`, `clone` and `copyHomeData` set the keys); `CurrencyFormat`'s fallback shows XAU and XXX (-1 digits) with two, as Intl and Java's `DecimalFormat.setCurrency`, which leaves the digits alone (OpenJDK 21: `XAU1,234.57`), do; V3-T6-F1 cites the coordinator's ruling.
- **V3-T6-F7 (fix round 3: the commit trailer):** the commits of fix round 2 ended with a Sonnet line, against `constraints.md`; the trailer is exactly `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`, and no commit is amended. Future dispatches restate the trailer in the fix message, not only in the brief. Cost: history only.
- **V3-T6-F8 (fix round 3: the rare tree paths, the null tie-break, and the catalogue names fixed):** `key-order.txt` has 2300 sequences, 300 of them on keys that all hash to 0 so that null enters a tree (the tie break), and 700 long ones that run the lo-half untreeify of `split`. Not reachable from HashMap's API, so not pinned, and kept as Java writes them: the climb to the root in `putVal`'s tree branch and in `removeTreeNode` (the root is always first in its bin, `moveRootToFront`), `removeTreeNode`'s return for an empty bin (a tree of fewer than 7 nodes is a list again), its successor under a right parent (the leftmost node is a left child), its replacement that becomes the root (a root with one child is too small), and the arms of `balanceDeletion` and `balanceInsertion` for a parentless or sibling-less node (red-black invariants). `NoSuchElementException` is an Error bridge with `__classes` (it is thrown by `Compass.getPoints` and the key set's iterator). Defect 439: `CatalogPieceOfFurniture.getPropertyNames` is Java's HashMap order.
- **V3-T6-N (no other mismatch):** besides defects 425-439 and V3-T6-2 and V3-T6-3, the 139 scenarios, the 3 divergences and the 22 hand tests found none. The setter-to-setter list: `updateProperties` gives its setters boxes of the pieces' floats (Java's `Float x = firstPiece.getX()` is a fresh box: the body runs for an equal value, assigns it and fires nothing, since `Float.equals` is `Object.is`);
  `setAngle` gives `setAngleInDegrees(int, false)` an `Integer` (above 127 a fresh box: the same, `updateAngle` being false), and `updateProperties` gives `setAngle(Float)` a fresh box (HFC:470) whose body would also recompute the degrees: it runs for the first and only time on a null angle, `updateProperties` being called by the constructor alone (HFC:173; a protected hook no class of the core overrides or calls), so the recomputation is the one a value comparison makes; `setAngleInDegrees` gives `setAngle(new Float(...), false)` (fresh: the same); `setModelTransformations(..., x, y, ...)` gives `setX`, `setY` and the private size shapes boxes of its floats (fresh; the size shapes compare with `equals`).
  None of them needs a `fresh` parameter: the difference would show only in an event Java suppresses, and `-0`, NaN and the values agree with `Object.is`. The `modelPresetTransformations` list of an empty selection and an ArrayList tell their messages apart (defect 434).

### Rulings of viewcontroller plan 3, Task 7 (HomeController)

- **V3-T7-1 (the adapter's replacements are tested as written):** `HomeController.getVersion` (`SweetHome3DJSweetAdapter.java:555-558` gives `System.getProperty("...deploymentInformation")` as `'JS'`: `application.getVersion() + " JS"`), `storeCamera` (`:546`, `toLocaleDateString(language)` for Java's `DateFormat` short date and time), the 18 methods replaced with empty bodies (`:690-717`: `newHomeFromExample`, `open`, `close`, `save`, `saveAs`, `saveAndCompress`, `saveAsAndCompress`, `exportToCSV`, `exportToSVG`, `exportToOBJ`, `createPhotos`, `createPhoto`, `createVideo`, `setupPage`, `previewPrint`, `print`, `printToPDF`, `help`; the page's controllers override them) and the recent homes
  (`HomeRecorder.exists` is erased, `:157`: `updateUserPreferencesRecentHomes` drops every name and `getRecentHomes` is empty, the view's `DELETE_RECENT_HOMES` disabled) are hand tests in `HomeController.test.mjs`, citing the adapter; the scenario programs give the application a recorder whose `exists` answers false, which is what the core's erased call is. Cost if wrong: a recorder that finds homes is ignored by the core, which cannot ask it.
- **V3-T7-2 (items 8 and 30, V3-E: the listeners of HomeController never remove themselves):** `FurnitureCatalogChangeListener`, `TexturesCatalogChangeListener`, `UserPreferencesPropertiesChangeListener` and `LanguageChangeListener` keep their controller in a plain field (`HomeController.java:519`, `:543`, `:567`, `:610`: `WeakReference`), and the branch that removed the listener once the reference was cleared (the code of item 8's fresh `funcInst` wrapper) is not written. The preferences and the catalogs are given one wrapper of each, never removed. Cost if wrong: a closed
  home's controller stays reachable through the preferences and the catalogs, and writes the preferences for them (a JS edition has no collector to clear the reference; the old code never removed the listeners either).
- **V3-T7-3 (carried: `LengthUnit.js`):** the magnetized lengths of `adjustFurnitureSizeAndElevation` come from `LengthUnit.getMagnetizedLength`, page code, which rounds with doubles (item 61). The core passes `0.1` where Java passes `0.1f`; the callee only compares it, so the value changes nothing. Cost if wrong: none for HomeController; the page's lengths differ from Java's by one float ulp.
- **V3-T7-4 (carried: `PlanController.ts`):** the size in plan of a resized piece (item 62). Cost if wrong: a group or a door has a height in plan that Java's has not, by float ulps.
- **V3-T7-5 (the vendored `swingundo.js`):** its trailing space for an empty name (item 63). The scenario programs print the undo and redo names without a trailing space and a hand test pins the core's `"Undo "`. Cost if wrong: a name with a space for the compound edits of the plan controller. Since defect 567 (libraries wave, plan 1, Task 2) the core returns the name without the space, so no scenario program needs the normalisation: no TypeScript test or program still normalises; only the Java probes of two fixtures (`home-controller/java-output.txt`, `plan-controller/java-output.txt`) keep an `untrail` helper, a no-op on Java's own names that cannot be removed without regenerating their recorded output.
- **V3-T7-6 (the doubles of the scenarios):** each view is a `Proxy` of the return type of its factory method, so only the plan view is a `TransferableView` (`ViewFactory.java` declares the others `View`), the plan view holds its scale (a stateful double: the controller reads it back), the home view records what it is asked and its enabled actions (`actions` prints the changes), `invokeLater` runs at once, and the preferences show the action tips until they are
  ignored. A child controller whose factory answers null (`noview`) is a view that is not transferable. Cost if wrong: a view the page makes differently; the page's views are page code.
- **V3-T7-7 (shapes and types):** the four public constructors are overloads of one chain (the application or the preferences, an optional content manager); `importLanguageLibrary`, `importFurnitureLibrary` and `importTexturesLibrary` take an optional name (a telescoping family, form 1, two `@java` tags each); `drop` has four overload signatures over one chain on the number of arguments (form 2). `UserPreferences` (the page's class, `sweethome3djs.d.ts`) declares what Java's abstract class has (`write`, the library methods,
  the listener without a property), and `PlanController`'s constructor annotation takes a null content manager, as Java's does. The fields the nested listeners and edits read (`preferences`, `undoManager`, `doToggleBackgroundImageVisibility`) are not private, as the nested classes of the other controllers. Cost if wrong: an annotation.
- **V3-T7-8 (V3-E': the photo family converges):** the five listeners of `AbstractPhotoController`, `PhotoController` (two), `PhotosController` and `VideoController` lose the arm for a cleared reference (their field is a `private readonly` controller, as `HomeController`'s), with the five hand tests that cleared the field. The coverage record drops by their lines and branches (`--allow-drop`, the figures in the commit). Task 8 closes the "Kept by a ruling" entry. Cost if wrong: none (the arm
  was dead).
- **V3-T7-9 (withdrawn in fix round 1: the offsets of `drop` and `dropFiles` are rounded):** the first report said 1500 + 1500 random drops agreed, so no witness; they dropped pieces, which round their own moves. Walls (`PlanController.moveItems` adds the offset to the start point) and a float zero (`keepDoorAndWindowDepth`) are witnesses: defect 449 rounds `dx`, `dy` and `dz` at the entry of `addPastedItems`, the drop at a level and `dropFiles` (T6-4). Cost if wrong: none (the rounding is Java's parameter).
- **V3-T7-10 (order of the commits):** the fixture with the scenarios the core already matched (c3793e7), defects 440 to 447 each with its red scenarios, stage 1 (8d9a882 and 5444217), stage 2 (3b58258), stage 3 (e43844c), the photo family, then the docs. e2e: see the report. Before them nothing of the task's code existed.
- **V3-T7-F1 (fix round 1: a strict-listed file has no any):** `bin/lib/strict-check.mjs --check` also fails a listed file with an `any` as `countAny` counts it (`anyProblems`, a test of it), because `tsc --strict` accepts an explicit `any`; e43844c had listed HomeController.ts with 11. Every other listed file is at 0. Cost if wrong: a file cannot join the list until its `any` go (the stage 3 rule already says so).
- **V3-T7-F2 (fix round 1: item 42's uses, the casts, the entries):** `HomePrint` is used only by `setupPage`, an empty body in the JS edition, and `BackgroundImage` only by the visibility toggle (copies of getters' floats) and by the damaged-home code the adapter erases: nothing to round. `drop(..., beforeItem)` casts as Java does (defect 448), the toggle of a missing image throws Java's message (28f8bb2), and the nested classes carry `__class` (and the `__interfaces` they had). Cost if wrong: none.
- **V3-T7-N (no other mismatch):** besides defects 440-449 and V3-T7-1 to V3-T7-5, the 116 scenarios, the 2 divergences, the hand tests and the 3 sweeps found none; the four arrows of item 6 are not in HomeController (V3-F lists `HomeController3D` and `HomeFurnitureController` only). The setter-to-setter list: HomeController calls no setter of its own with a computed box; the setters it calls are the model's and the sub controllers' (`piece.setElevation((float)Math.max(0, dz))`, `furnitureController.setShininess(...)` of the pasted style, `planController.setScale(newScale)`), each given a float or an enum. Cost if wrong: a defect found later.


### Rulings of viewcontroller plan 3, Task 8 (the close)

- **V3-T8-1 (V3-T7-F3: the idiom gate):** `idiomProblems` in `bin/lib/strict-check.mjs` (two tests, `ece68a0`) refuses, by line, a `/* word */` method marker (one word between the stars), a `for(let index<n>` loop and
  a `$java_` name in a listed file. Grepped over the 112 lines of `strict-files.json` first (110 files): no listed file holds a marker, a numbered index or a `$java_`, and none holds `<any>` or `getSubList<any>`. The one
  pattern that matched legitimate code was `for (let index`: 39 plain indexed loops of `HomeFurnitureGroup` (36) and `HomePieceOfFurniture` (3) are ours (Java's `for (T x : list)` written by hand), so the pattern asks for JSweet's
  numbered index (`index1`, `index12`), which only nested JSweet loops carry (7 in `PlanController`, not listed). No code changed. Cost if wrong: a plan-4 file with a legitimate `index1` loop would have to rename it.
- **V3-T8-2 (Task 7's redundant rounding):** `HomeController.dropAtLevel` rounded `dx` and `dy` and handed them to `drop`, which reaches `addPastedItems`, which rounds them (defect 449): the second `Math.fround` is gone, `dz`
  (used only there) keeps its. Coverage record: `HomeController.ts` 2128 of 2128 lines to 2126 of 2126, `--allow-drop`. Cost if wrong: none (the same float).
- **V3-T8-3 (Task 6's `as JavaKeySet`):** `CatalogPieceOfFurniture.getPropertyNames` keeps its cast of the side-table lookup. The constructor fills the table for every piece and `clone()` for every clone, so the lookup has no
  null path; an explicit check would be a branch no test can reach (100 % of the branches is the rule), and `Home.getPropertyKeys`'s lazy creation is a different case (a home may have no property yet). The doc comment says why.
  Cost if wrong: a piece made without its constructor (`Object.create`) would throw a `TypeError` at `.size`.
- **V3-T8-4 (fixtures and comments):** the null-name scenario of `toggleFurnitureVisibleProperty` gains `listen home` (Task 5's N2: "no event fires" is now pinned; the harness of `docs/TESTING.md` reproduced the committed
  `furniture-controller/java-output.txt` byte for byte before the change, and the only new line is `A listen home`); the scenario «hiding or showing a background image that is not there fails unboxing nothing» is retitled for
  what it calls (Task 7's re-review); the `java-output.txt` comment of `shape-controllers` cites `DimensionLineController.java:336, :364, :392, :420, :448, :476` (the hand-over) and `:330, :358, :386, :414, :442, :470` (the `!=`),
  where it cited `:327-329, :345...`; item 50's "65 widths" reads 13 widths at 5 ratios; `docs/TESTING.md` lost the `nullenum` token and gained the fixtures of Task 6's fix rounds (2300 sequences, `catalog-piece`);
  Task 3's item 42 cites `CatalogTexture.java:79`, `:93`, `:109`; V3-T4-N and the FORK section say defects 408-416 and 111 scenarios, V3-T5-N 119, V3-T6-N defects 425-439, V3-T7-N defects 440-449; V3-T4-2 names its fixture section; the
  entry of V3-T6-F1 no longer cites itself; FORK 439 says `Object.keys` lists integer-like names first. Cost if wrong: none (comments and documents).
- **V3-T8-N (no other mismatch):** the idiom grep above found no other listed file with a JSweet idiom, and the deferred minors of the task reviews are each resolved or carried by name (items 64-68; the table of the
  Task 8 report).

### Rulings of the final review fix wave of plan 3 (V3-FR)

The final review of plan 3 (3 Important, 7 Minor, none changing behaviour) was fixed in one wave of small commits; the commits `b471bd6` (I1, I2) and `045d535` (I3) name
their finding group "V3-FR-1" in the subject, which is a slip: the rulings are numbered here. The body of `b471bd6` has one garbled sentence about the uncovered branches: they are
unchanged (and `08adbdf` says 49 words where the list has 48; DimensionLineController 233 of 236 to 231 of 234, FurnitureController 389 of 406 to 388 of 405, HomeController3D 393 of 396 to 390 of 393: the removed helpers held only covered branches).

- **V3-FR-1 (M6, the idiom gate follows JSweet's own words):** `idiomProblems` refuses a marker comment only when its word is one JSweet writes (`get`, `size`, `private`, `asList`, `add`, `name`, `toArray`, `isEmpty`,
  `floatValue`, `Enum.name` and the other 38 of the 48 harvested words, and `erased method ...`, harvested from the four converted controllers at cc04a91 and from `PlanController.ts`), spaces between the stars optional (`/*private*/`, 71 uses in
  `PlanController.ts`), and the mangled fields `__com_eteks_...` (throughout `PlanController.ts`). A one-word comment of ours (`/* empty */`) passes. Grepped over the 110 listed files first: none holds any of it.
  Tested both ways in `tests/unit/strict-check.test.mjs`. Cost if wrong: a JSweet word missing from the list slips through the gate (add it to `JSWEET_MARKER_WORDS`), and a comment of ours that is exactly one
  of those words (`/* set */`) is refused and must be reworded.
- **V3-FR-2 (I2, one interface bridge, on `Objects`):** `Objects.implementsInterface<T>(value, name)` in `core.js` (a generic type guard in the d.ts; null is false, as Java's `instanceof`) replaces eight private copies, the
  review's seven and `CatalogPieceOfFurniture.isContent`, which the grep found. It sits on `Objects` beside `checkArrayIndex`, which is likewise not a method of `java.util.Objects` (same precedent). The four inline copies in
  `PlanController.ts` (`:2137`, `:3685`, `:6814`, `:6822`) are plan 4's (item 69). Cost if wrong: the name of the bridge, nothing else.
- **V3-FR-3 (I1, `Boolean.unbox` and the order of `dropAtLevel`):** `Boolean.unbox(value, because)` is added to `BooleanConstructor`, as `Math`'s bridges are added to `Math`. Its test cites the message printed by OpenJDK 21 in
  `tests/unit/fixtures/home-furniture-controller/java-output.txt:3127` (and `shape-controllers/java-output.txt:2389`) rather than a new program. In `HomeController.dropAtLevel` the unboxing of `dz` stays where the null check
  was, after the cast checks and before the null `piece` check, as in Java. No other inline Float, Integer, Long, Double or Boolean unboxing NullPointerException is left in the core outside the bridges (grepped).
  Cost if wrong: none (messages unchanged, fixtures unchanged).
- **V3-FR-4 (I3, how far the style reaches):** `HomeController.ts` is converted fully (typed `@param {...}` lines, `@private` tags, `) {`, `as T` casts). Of the other listed viewcontroller files, `@private` (HomeFurnitureController,
  LocalizedUndoableEdit) and the typed `{...}` of the `@param` and `@return` lines of the 15 interface and helper files were converted too (a line with only the type is dropped, prose is kept); the coverage record's line counts,
  which count those comment lines, fell by 291 (`--allow-drop`, comments only, `sh3djs/dist` byte-identical). The `model/` and `io/` files keep theirs (item 70). Cost if wrong: the interfaces lose the parameter names that the
  bare typed lines carried (the signatures keep them).
- **V3-FR-5 (M1-M5, M7):** the comments of `PropertyChangeSupport` say `JavaHashMapKeys` (trees included); `HomeController.dropAtLevel`'s comment names `addPastedItems` (defect 449); REFACTOR's Sonnet grep, the V3-T6-F1
  citation and the 474/656 sentence, and AUDIT's form-1 sentence, are corrected as the review wrote them. Cost if wrong: none (comments and documents).
- **V3-FR-6 (the three residual minors, parked into plan 4's Task 1).** `BaseboardChoiceController.ts:188`'s mangled `@return` line; the plan-3 table's "Lines now" (1850, 2126, 1509 and
  2330, to be 1844, 2082, 1500 and 2326, total 7752); the redundant `as` after the type guard at `FurnitureController.ts:442`, `:444` and `:446`. They were not given a second fix wave
  (process: trivial, no behaviour) and went to plan 4's housekeeping step (V4-T1-6 records their fix). Cost: three small items one plan later.

## The viewcontroller wave, plan 4

The last of four plans over `sh3djs/src/core/viewcontroller/` (2026-12-04 to 2026-12-07, with a pause from 2026-12-04 to 2026-12-06; plan
`docs/superpowers/plans/2026-12-04-viewcontroller-batch4.md`): `PlanController`, the one file left, 19140 lines and the core's 727 `any`, through the three stages, and the items that belong to it.
By ruling V4-B the stages were split by region of `PlanController.java` (15907 lines: the controller's methods and their undoable edits `:1-8641`, the magnetism helpers `:8642-9246`, the 50
controller states `:9247-15907`). Ten tasks: 1, the scenario harness every later task plays its gestures on, item 49 (V4-E) and plan 3's residual minors (V4-T1); 2-7, one region each to 100 %
of its lines and functions with its defects (Task 2 `:1-2440`, defects 450-462; Task 3 `:2440-4604`, 463-470; Task 4 `:4605-8641`, 471-477; Task 5 `:8642-10332`, 478-492; Task 6
`:10333-12692`, 493-520; Task 7 `:12693-15907` and the file at stage 1, 521-547); 8, stage 2 for the whole file, in commits by region, with the arrows of item 6 (V4-F) and `Mode`'s statics
(V4-G), defects 548-556; 9, stage 3 (no `any`, no strict error, Java's `private`, the file on the strict list); 10, these documents. Every task but the last was reviewed by a fresh
reviewer and fixed until its review was clean: Task 1 after one fix round, Tasks 2, 3, 5, 6, 7 and 9 after two, Task 8 after one, Task 4 after four (the fourth by an escalated fixer, V4-T4-F3).
What the reviews found, each a claim made without a run or a gate that could not see: Task 1's printers that hid values the scenarios were meant to compare; Task 2's entry round of `releaseMouse`,
removed for want of a witness that existed (V4-T2-F1); Task 3's silent deletion of 424 lines of this file by a docs commit; four rounds of Task 4's float ledger, each finding one more class of
"unobservable" step that was not (receivers that do not round, Sterbenz near the origin, a harness limit, float overflow); Task 5's `PanningState`, which skipped Java's int-to-float widening
(defect 492), and its false proof that the two `: Infinity` arms of `beta` are dead (a NaN point reaches them); Task 6's NaN arc extent (Java's `Math.round(NaN)` is 0; defect 519) and the
`Wall` model's empty shape (defect 520); Task 7's six `&&` operands that were JSweet's rendering of Java's `&=`; Task 8's arrows moved to a bridge as "dead idioms" when eight of them had
OpenJDK witnesses (defects 552-556); Task 9's two reachable null paths hidden by non-null assertions and the JSweet idioms and typed tags the idiom gate did not know. `PlanController.ts` is at
stage 3 and on the strict list (`npm run refactor:status`: 62 model files, 4 io files and 45 of the 45 viewcontroller files at 3). No review of the whole plan had run when this section was written.

| File | Lines 037d893 | `any` 037d893 | Lines at close | `any` now | Stage |
|---|---:|---:|---:|---:|---:|
| `PlanController.ts` | 19140 | 727 | 15137 | 0 | 3 |

(Lines are `wc -l` of the file at 037d893, the plan's commit, and at the wave's close (fe31aab, the final review's fix wave: 15137 lines, the coverage record 15133; 14942 when measured on 2026-12-08, at the close of the audit pass; `npm run refactor:status`); `any` is the count of `bin/lib/count-any.mjs`. At the plan's
start the file had 727 `any`, the whole core's, and 1382 of the core's 1466 `tsc --strict` errors; the other 84 are in the core's declaration file, below.)

Final numbers (2026-12-07, all measured from the tree or git, not from a report): defects 450-558 fixed (109; 16-558 with Step 1d, the io wave and plans 1-3; 557 and 558 came in the final review's fix wave; `docs/FORK.md`, whose index rows were
checked: each `git log --grep` command finds exactly its defect's commits, defects 450-461's twelve in one commit and 552-556's five in one test commit and one fix commit by ruling, V4-T2-C1 and
V4-T8-F1); the whole core 0 `any` and 0 `@ts-expect-error` (727 and 0 at the start; `sh3djs/typing-debt.json` `{any: 0, tsExpectError: 0}`) and 84 `tsc --strict` errors (1466), all 84 in
`sh3djs/src/core/types/sweethome3djs.d.ts` (TS7010: declarations without a return type, which the start also had), none in a `.ts` of the core; the strict list 111 files (110 at 037d893), which is every model
(62), io (4) and viewcontroller (45) file; `refactor:status`: 111 of 111 at stage 3, none set aside, no leftover, emitted branches superReturn 107 and namespaceMerge 28 in `viewcontroller/`;
`PlanController.ts` lines 15133 of 15133, functions 1051 of 1051, branches 3497 of 3565 and 68 emitted; 3777 unit tests (`npm test`, 2733 at plan 3's close); `npm run e2e`
11 tests in 2 files (9 at plan 3's close; plan 4 added the page's `convertModelToScreen` test, V4-T5-F5, and item 74's, Task 6). The plan-controller fixture
(`tests/unit/fixtures/plan-controller/`): 1026 scenarios printed by OpenJDK 21 from the Java at bb90e71 (28 after Task 1; 1025 at Task 10's close, 1026 after the fix wave's 557), 3 asserted divergences, all page code (items 72 and 73), and the float-step
ledger `float-steps.txt`, 1110 steps of the regions' methods each replaced alone by the idiom it replaced and the scenarios replayed: 860 pinned (a scenario turns red), 250 unpinned, of which 67 say
"searched ... no witness found" and 2 "argued, not searched" (a sweep, not a proof, V4-T7-F3), the others name the receiver that rounds again or the float literal or the entry round (V4-T2-F1) that makes them unobservable; the
`home-controller` fixture gained 1 scenario (117, from 116) and lost 1 divergence (1, from 2: 4a7b5ae moved "a door resized in a group ..." to `scenarios.txt`, item 62; its 3 sweeps are unchanged). Items 6, 10, 11, 24, 38, 41, 46, 48, 49, 59, 62, 64, 69, 71 and 75 closed (and 44 and 52 by defect 557, 76 by V4-FR-2, in the final review's fix wave), 42 narrowed (`## Next: carried from the viewcontroller wave`
below), new items 72-76. What changed in behaviour: `PlanController` and the model classes its paths reach hold Java's floats at every step (a `float` parameter is rounded at entry, a float
sum, product or quotient is rounded where Java's type changes), Java's `int` and `long` arithmetic (saturating `Math.round`, 32-bit wrap), `Double.compare` and `Float.compare` orderings, and
Java's `NullPointerException`, `IndexOutOfBoundsException` and `ArrayIndexOutOfBoundsException` where its paths throw them; the hit-test queries of eight model classes round their float parameters at
entry (defects 484-491); `Wall` throws and saturates as Java's for the empty shape of a huge round wall (defect 520); `Home.addLevel` and `Home.deleteLevel` take a null level as Java's; the page's
`PlanComponent.convertXModelToScreen` and `convertYModelToScreen` answer Java's int screen pixels.

**Commits whose trailer says Sonnet.** None: `git log --grep "Co-Authored-By: Claude Sonnet" 037d893..HEAD` finds nothing, and all 175 commits of the range (037d893 to 06d0e2c, before this one) end with
`Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`, as the plan's constraint asked (plan 3 left 17 with another trailer). The trailer is the plan's rule, not a record of the model that wrote the
commit: Tasks 1-4 and 7-9 ran on Sonnet implementers, Task 5 and Task 6's defects 493-501 on Opus implementers, Task 4's fourth fix round on an Opus fixer, every reviewer on Opus (V4-PF-2 and the
user's instruction of 2026-12-06 below). Commits per task: 5, 7, 20, 21, 23, 36, 38, 17 and 8 for Tasks 1 to 9.

**Commit messages that cannot be corrected.** Wrong figures and claims in the messages of this plan are corrected in `docs/FORK.md` (the defect sections and their fix-round notes) and in the rulings below: for example `3a4ba8f` (twelve defects in one commit, V4-T2-C1), `538ddfa` and `a3b6c14` (the cause of an allow-drop), `aab9def`
(typed `test(core)`, behaviour changed), `b144421` (said every first-point read of an empty shape throws; `isMiddlePointAt` was missed until `b648a09`), `fa1506e` (omitted the coverage figures it
dropped) and the four commits of Task 8 whose counts the section "Corrections to Task 8's commit messages" lists.

**What it left** is the carry list below: the page-code, vendored-library, audit and test-debt items it already held and plan 4's new page-code items 72-74, item 42's remainder (two
`HomeFurnitureGroup` constructors and `BackgroundImage.getScale`), item 70 (the typed tags and `<T>` casts of `model/` and `io/`) and item 67 (a Java identity hash's order); its one new code item, 76, and items 44 and 52 were closed in its final review's
fix wave (item 76 by V4-FR-2; 44 and 52 by defect 557, V4-FR-1; defect 558 closes no item).

### The viewcontroller wave, closed

With plan 4 the viewcontroller wave ends (2026-12-02 to 2026-12-07, plans 1-4: `docs/superpowers/plans/2026-12-02-viewcontroller-batch1.md` to `2026-12-04-viewcontroller-batch4.md`).
Every file of the core's three directories is at stage 3 and on the strict list: 62 in `model/` (Step 1d), 4 in `io/` (the io wave) and 45 in `viewcontroller/`, 111 in all, and none holds an `any`, a
`@ts-expect-error`, a leftover or a set-aside branch. The 45 files hold 36686 lines at fe31aab, the wave's last commit (36716 at 06d0e2c, before the final review's fix wave; 36106 when measured on 2026-12-08, at the close of the audit pass; 46175 at a651d6d, the wave's start; the plan tables above give each plan's files), and the core's `any` went from
1840 at the wave's start to 0 (1536 after plan 1, 1387 after plan 2, 727 after plan 3), the `tsc --strict` errors from 5113 to 84 (the declaration file's; 0 since the audit pass's batch 4, AP-T5-17), the strict list from 66 files to 111, the unit
tests from 1814 to 3777. The wave fixed defects 291-558 (268: plan 1 291-339, plan 2 340-396, plan 3 397-449, plan 4 450-558); with Step 1d and the io wave the fork fixes defects 16-558 (543 in all).
Every controller is pinned by a fixture printed by OpenJDK 21 from the Java at bb90e71 (`tests/unit/fixtures/<controller>/`), played by an interpreter that shares its printers with the others
(`tests/unit/support/scenario-common.mjs`). What the wave leaves outside the core is the page code (`sh3djs/src/*.js`; items 61, 72-74 among others), the vendored libraries (items 35, 63, 66), Step 2 (the security and logins study, the host backend, typed JS) and Step 3 (a custom interface); inside the core, the style pass of item 70 and the test debts of items 53, 57 and 68.

### Rulings of viewcontroller plan 4 (the plan's, the controller's and Task 10's)

Each is "what, why, cost if wrong". The implementers' rulings are under their tasks below (V4-T1-* to V4-T9-*).

- **V4-A (the file set is `PlanController` alone).** Held. Cost: none.
- **V4-B (the stages split by region of the Java file).** Held: Tasks 2-7 each took a region to 100 % of lines and functions, and the file reached stage 1 at the end of Task 7's fix round 1 (the
  first run left 8 branches open: five `&&` operands that were JSweet's rendering of Java's `&=`, two private-overload dispatchers and the arc 0 of `:17418`, V4-T7-F1; the re-review ran `refactor:status`
  itself and counted 0 real). The relaxation of "every stage-1 test unchanged" until the end of Task 7 was used by Tasks 2 to 7 (a stage-1 test's title or expected line moved when a later region's
  defect changed what it prints, each time named in its task's rulings). Tasks 8 and 9 were done by region for stage 2 (six commits, the record's leftovers 669 to 0) and by concern for stage 3
  (names, `any`, strict nulls, visibility, idioms, style, because a strict-null declaration spans regions). Cost: a stage-1 test rewritten, as the ruling said.
- **V4-C (one gesture harness).** Held: `tests/unit/support/plan-scenarios.mjs`, a Java reflection program in the fixture's `#` lines and a JS interpreter, the view's answers fixed on both sides
  (`java.lang.reflect.Proxy` against a stub). 1026 scenarios and 3 divergences at the close. Its fixed answers are what leaves items 72-74 out of reach (page code: a real font's bounds, the page's
  `LengthUnit` and pixel length). Cost: as written, one harness before any region.
- **V4-D (every reachable mismatch is fixed, in `PlanController` and in any model file its paths reach).** Held, with model edits as their own defects: 484-491 (the hit-test queries of `Room`, `Polyline`,
  `Label`, `HomePieceOfFurniture`, `DimensionLine`, `Wall`, `Compass` and `ObserverCamera` round at entry, item 24), 520 (`Wall`'s int conversions, item 75) and `Home.addLevel` and `Home.deleteLevel`
  with a null level (V4-T9-F1). Page code and vendored code were carried (items 61, 72-74) except where a core defect depended on it: the page's two `convertModelToScreen` methods were fixed
  (V4-T5-F5, an edit of page code inside a core plan, because defect 492 made the core's int arithmetic read them). Cost: model edits in a controller plan.
- **V4-E (item 49, V8 against Java's `Math`).** Settled in Task 1 (V4-T1-5): V8's `Math` functions equal OpenJDK 21's `StrictMath` bit for bit on
  2049 inputs except `hypot`, which the core uses nowhere; Java's own `Math` differs from `StrictMath` only where the JVM's intrinsics do, which no JS edition can reproduce; plan 2's observations were
  float defects of the controllers (377, 385), not libm. Item 49 is closed with the sweep (`tests/unit/fixtures/libm/sweep.txt`). Cost: the sweep.
- **V4-F (item 6's 22 arrows).** Settled in Task 8 and corrected by its review (V4-T8-2, V4-T8-C1): 9 of the 22 had OpenJDK witnesses and are defects 548-551 (the typed angle of a wall, a dimension
  line, a room side and a polyline segment) and 552-556 (their atan2 tool tips and the typed arc extent); 3 more (the `180 - toDegrees` sites) share their class's defect, with an exhaustive enumeration
  that shows no witness exists; the 10 left went to the `Math.toRadians` and `Math.toDegrees` bridge with exhaustive searches recorded (`witness-search-task8.txt`). The text pattern finds 0 arrows in
  `sh3djs/src/core`. Cost: the searches.
- **V4-G (the `Mode` statics).** Done in Task 8: the 7 lazy statics of `PlanController.Mode` are plain statics, the 12 lines (13 calls) of `HomeController.ts` and the harness's `_$LI$` arm renamed in
  the same commit, `zz-static-init.ts` deleted, no page code changed (the page reads `PlanController.Mode.SELECTION`). Item 69 closed. Cost: one commit across files.
- **V4-PF-1 (the briefs carry plan 3's lessons and the exact trailer).** Every dispatch carried plan 3's lessons (a-g of its fix rounds: claims run on OpenJDK before they are written, the float steps
  of a fix pinned or labelled, the doc deletions checked) and the exact trailer. Result: 0 commits with another trailer in 175. Cost: none.
- **V4-PF-2 (from Task 5 the implementers are Opus; superseded).** Task 4's escalated round (a fresh Opus fixer) converged in one pass where Sonnet had taken two to four rounds per task on the float
  ledger, so Tasks 5 and 6 started on Opus with the failure classes listed up front. Cost: more tokens per task. Superseded on 2026-12-06 by the user's instruction below.
- **The user's instruction of 2026-12-06 (implementers on Sonnet, reviewers on Opus).** On 2026-12-04 the workers stopped; Task 6's Opus worker stopped after defect 501
  (`747b082`), wrote a handoff at the top of `task-6-report.md` (defects 502-517 with their patch scripts), and a Sonnet worker continued Task 6 from it (502-520); Tasks 7, 8 and 9 were Sonnet's. Cost: the
  fix rounds went on (Tasks 6, 7 and 9 two each, Task 8 one), several of them spent on the completeness of a ledger whose code was already Java's (V4-T7-F3).
- **V4-T2-C1 (twelve defects in one commit).** Task 2's implementer committed defects 450-461 and the region in one commit (`3a4ba8f`). No amend or history rewrite is allowed, so each FORK row's command
  finds that commit and the rows say so; every later dispatch required one commit per defect, test red first (Tasks 3 to 8 did, but for 552-556, V4-T8-F1). Cost: per-defect bisection lost for
  450-461.
- **V4-T2-F1 (T6-4 is unconditional).** A Java `float` parameter takes `Math.fround` at entry whether or not a witness is known; no entry round is removed for lack of a witness. Why: `releaseMouse`'s round
  had been removed on a "no witness" claim that was false (a label hit at 999978.005, 12 of 82 probe points differ), and the round is Java's semantics, not a measure. Cost: none (Java's semantics); some
  steps stay without a red scenario (the ledger's "entry round" lines).
- **V4-T3-C1 (the dispatch's pin rule was too strict).** "Every float step a fix touches is pinned by a scenario red when that step alone is reverted" cannot hold where a step has no observable effect;
  the standing rule is V4-T2-F1 (Java's semantics at every step, witness or not) plus a red scenario for every step that has one. The 117 unpinned steps of Task 3 stood, counted by kind. Cost: none.
- **V4-T4-F3 (controller part: round 4 is the escalation).** After three review rounds that each fixed one class of false ledger reason, round 4 went to a fresh Opus fixer who swept the whole ledger
  once for the overflow class (every unpinned step whose reason fails near `Float.MAX_VALUE`) instead of the four steps named. Cost: one longer round; the ledger converged (133 pinned, 57 reasoned).
- **V4-T5-C1 (withdrawn).** A branch dead in Java itself is removed at stage 2 with its proof: its premise (V4-T5-11's proof that the two `: Infinity` arms of `beta` are dead) was false, a NaN point
  reaches them, so the arms are covered with NaN scenarios and stay. Kept in the ledger so the next wave does not take the proof again. Cost: none.
- **V4-T7-F3 (controller part: it ends the ledger loop).** Task 7's reviews found, in three rounds in a row, steps the implementer had called witness-less that had witnesses, and in every case the code was right: each witness added a test, never a fix, because V4-T2-F1 already makes every step follow Java. The ruling: (1) the round pins the seven steps named and runs ONE corrected sweep (press points near each axis; coordinates beyond 1.7E38 so differences and sums overflow; subnormals; NaN) over every remaining "no witness found" line of the whole ledger (Tasks 2-7 blocks), pinning what it finds; (2) the ledger then labels such lines "searched (sweep S, seed N), no witness - not a proof"; (3) from Task 8 on, a reviewer's new witness for an unpinned step whose code already follows Java is a Minor (a test to add), not an Important, unless the code is wrong. Why: three rounds were spent on test completeness while the code was already Java's; fidelity is carried by the code rule, and the ledger is assurance. Cost: some Java-faithful steps stay without a red scenario. The implementer's part (the sweep and its counts) is the V4-T7-F3 entry under Task 7 above; V4-T8-C1 below limits (3) to code that already followed Java.
- **V4-T8-C1 (a witnessed arrow is not a Minor).** The Task 8 review found 8 arrows moved to the bridge as "dead idioms" that had OpenJDK witnesses; the code was already Java's, but the old arrows
  differed, so the move changed behaviour. V4-T7-F3's "a witness for a step whose code already follows Java is a Minor" does not cover it: each witnessed site needs its defect number and a scenario red
  at the parent commit (552-556, scenarios red at `12a9974^`, green at `12a9974`). Cost: one fix round.
- **V4-T8-F1 (552-556 share one test commit).** The five defects' fix is the single earlier commit `12a9974`, and their scenarios only pin it (the coverage record couples them), so they share the test
  commit `68a34ce`; each FORK row's command finds `68a34ce` and names `12a9974`. Cost: none for bisection (one fix commit).
- **V4-T10-1 (the close).** The three doc-only facts of this task: the FORK rows of 450-461 and 552-556 say that their commits are shared and name the ruling; the headings "Rulings of viewcontroller
  plan 4, Task 3" to "Task 8" are level 3 now (they were level 2, outside this section); the carry list is renamed "Next: carried from the viewcontroller wave" (no further plan follows, so it names no
  plan) and every reference to the old name in `docs/` and `CLAUDE.md` follows. Cost: none.
- **Process lessons (not rulings).** (1) A scratch folder of a finished task may be deleted only when no running worker links to it (Task 4's rebuild); tmpfs pressure killed `check-build` twice before
  the finished scratch was freed. (2) A poll loop `while pgrep -f "<x>"` matches itself and never ends: five were found and killed during the plan (workers of Tasks 7 and 8, an old e2e wait); the stall
  check now scans every command line for `while pgrep -f`.

### Rulings of viewcontroller plan 4, Task 1 (the gesture harness and item 49)

Task 1 builds the harness every later task plays its gestures on (`tests/unit/support/plan-scenarios.mjs`, the fixture `tests/unit/fixtures/plan-controller/`, `PlanControllerScenarios.test.mjs`; `docs/TESTING.md`), settles item 49 (V4-E) and closes plan 3's three
residual minors. It changes no core behaviour: no defect number was used.

- **V4-T1-1 (the scenario language).** A scenario is a home built by `level`, `wall`, `room`, `poly`, `dim`, `label` and `piece` commands, a controller (`new`) and gestures: the verbs `press`, `move`, `release`, `click`, `dblclick`, `escape` and `mode`,
  and `call <target>.<method> <args>` for every other public method (zoom, moveSelection, the edition calls, selection and level calls, the catalogue drops). The Java program is a reflection driver whose `call` finds the method by name and argument count and parses each token by the
  parameter's type, so a later task adds a verb with one `case` in the Java program and one in the interpreter, never a new reflection path. The two interpreters refuse the ids of the harness's own names (`c`, `home`, `prefs`, `view`, `top`, `obs`, `env`, `compass`, `n<digits>`) and an id used twice
  (plan 3's `c` collision), with the same exception on both sides (the scenario "the harness refuses an id of its own", on the test's `exactMessages` list). Cost if wrong: a verb added later. A test fails when a verb, option, flag or token of the language is played by no scenario, and the Java driver refuses a method name that two public methods of one arity share.
- **V4-T1-2 (the plan view).** Both sides answer the controller's `PlanView` calls the same way: the scale `setScale` set (1 at first), `getPixelLength` 1 / scale, the pixel conversions by the scale, `isFurnitureSizeInPlanSupported` true, `getPieceOfFurnitureSizeInPlan` the width and depth,
  `getTextBounds` a rectangle of 10 per character, the rulers null; every other call prints a `V` line, every number as a float (JavaScript has one number type), a cursor and an editable property by name, a class by its simple name. The views the factory makes for the dialogs are
  recorded the same way (`V displayView <name>-view <parent>`). Cost if wrong: a divergence that depends on a real font's bounds is out of reach (page code), as V4-C said.
- **V4-T1-3 (what a scenario prints).** `A`, `X`, `F`, `V`; the model's events `M` (every property change of every item of the home, listened to from its first add, and the collections, the selection, the home's `SELECTED_LEVEL`, `BASE_PLAN_LOCKED`, `ALL_LEVELS_SELECTION` and `CAMERA`, and the controller's own four properties);
  the undo manager's `U` lines (the posted edit with its presentation names, and the name of each undo and redo, without the trailing space of the vendored swingundo: V3-T7-5, now one `untrail` in `scenario-common.mjs`); `state`, the final state of every item. The integer properties of an event
  print without a decimal point from a short list in the interpreter (`INT_PROPERTIES`). Cost if wrong: a property of another type prints as a float on the core side only: add it to the list.
- **V4-T1-4 (what the harness found).** Of the 33 scenarios written (fix round 1: 28 in `scenarios.txt`, 5 in `divergences.txt`), 28 pass. Five do not and are `divergences.txt` (the core's lines asserted, with Java's in `java-divergences.txt`): (a) the view's `setAlignmentFeedback`, `makePointVisible` and the room's alignment feedback receive doubles where Java passes floats (a wall's magnetised end
  point 186.60254037844388 for Java's 186.60254, the point of a typed length and angle -124.99999999999999 for -125.0, a wall in inches 100.33 as a double), and (b) a room's magnetised last point is another float (`173.20508` in the core, `173.2051` in Java; the arithmetic of the room drawing state, not yet traced). They are `PlanController` defects, carried to the tasks
  that own the code (the drawing states, Tasks 6 and 7), which move each scenario to `scenarios.txt`. Cost if wrong: none.
- **V4-T1-5 (item 49, V4-E).** Closed, as the entry of item 49 says: V8 equals `StrictMath`; Java's `Math` differs from it only where its intrinsic does (about 2-3 % of random angles, none near pi/2 within 3 ulps); the two controllers, driven, give Java's floats on every case; plan 2's differences were defects 377 and 385, replayed. No strict bridge. Cost if wrong: a last-bit
  difference in a double that no controller rounds to a float, on another JVM or CPU than the sweep's (the fixture's `h` line names them; the sweep is regenerated with the program in its `#` lines).
- **V4-T1-6 (plan 3's three residual minors, V3-FR-6).** `BaseboardChoiceController.ts:188`'s `@return` line is restored to `git show 7dc75d8`'s text; the plan-3 table's "Lines now" are measured again with `wc -l` (1844, 2082, 1500, 2326); the three `as` casts of the piece factory of `FurnitureController.ts` (lines 441, 443 and 445) that
  `Objects.implementsInterface` made redundant are gone (`tsc --noEmit` on the core is clean without them); item 70 names `io/`'s 24 `@private` tags and its closing condition.
- **V4-T1-N (no other mismatch).** The 28 passing scenarios (walls by clicks with magnetism on and off, joined to another wall, escape, a room, a polyline, a dimension line, a selection moved by the mouse and by `moveSelection`, a rectangle selection, delete, the base plan lock, the levels, the modifiers, the dialogs, doors, the drag of items, the zoom, the preferences) found no other
  difference between the core and the Java at bb90e71: events, edits, undo and redo names and states equal line by line. Cost if wrong: a defect found by a later region task.

- **V4-T1-F1 (Task 1's re-review minors N1-N7, fixed by Task 2, the harness's next user, in its first commit).** N1: item 49's headline says "most likely" and gives the replay recipe. N2: the committed typed-wall divergence swaps the first line that holds each text, not lines by position. N3: the dead test of Probe's `v` is gone. N4: a Java `Double` prints as the float when it is one and `double(<n>)` when not, as the core's `t.float`.
  N5: the regeneration note of `java-divergences.txt` names its one pointer line. N6: a tool tip is compared at the length unit's display precision (noted in the harness header and `docs/TESTING.md`; pinning a float behind it takes a `state` line); no raw argument is printed, since the view receives only the formatted text and the raw
  value never crosses the call. N7: `prefs wallpattern=<name>|null roomfloorcolor=<hex>|null` sets the two preferences on both sides (played by the preferences scenario; an `R` line takes its Integer kind from the getter's name). And the test of "every verb is played" reads the verbs from each interpreter's `exec` switch and requires the two sets equal. Cost if wrong: none (test support).

### Rulings of viewcontroller plan 4, Task 2 (the controller's own methods, `PlanController.java:1-2440`)

Task 2 covers the first region of the file (the Java methods before the model listeners, the nested `Mode` and the seven undoable edits of the region, `LockingUndoableEdit` to `TextStyleModificationUndoableEdit`) with scenarios played on both sides
(`tests/unit/fixtures/plan-controller/scenarios.txt`: 75 scenarios and 5 divergences at the end of the task, printed by OpenJDK 21), and fixes what they found as defects 450-461 (`docs/FORK.md`).

- **V4-T2-1 (the plan view's answer for the size of a piece).** The stub `getPieceOfFurnitureSizeInPlan` answers `[width, depth, height]` on both sides: `PlanView`'s method returns the three sizes, and the model listener of the controller reads the third (`PlanController.java:2528`, `ArrayIndexOutOfBoundsException` with two). Task 1's two-element answer only mattered once a scenario changed a piece's `MODEL_MIRRORED`.
  Cost if wrong: none (test support).
- **V4-T2-2 (`computeIntersection` is fixed here, in Task 3's region).** `joinSelectedWalls` reaches the float code of `computeIntersection` (`PlanController.java:3120`); the join point of two nearly parallel walls differed by 3 units, so the method is fixed with the join (defect 454). The furniture magnetism of Task 3 reaches it too and finds it done.
  Cost if wrong: Task 3's reviewer sees a defect of its region in Task 2's commit.
- **V4-T2-3 (the state getters).** The forty `getXState` methods are covered by one scenario that calls each, by Java's name (the harness finds a protected or private method by name and number of arguments: `call c.getWallResizeState`), printing which state it answers (`n1`... in first-print order, so a getter that answers another
  getter's field repeats an id). The gestures that reach each state, and the moves of the state classes, are Tasks 5-7's. Cost if wrong: a getter right but its state never entered by a gesture before Task 5.
- **V4-T2-4 (item 6, the arrow of `PlanController$0`).** The comparator of the wall sort is defect 452 (a wall with a NaN end is the witness, found by thinking about `Double.compare`'s NaN, then proved by OpenJDK). The other 21 arrows of item 6 stay for stage 2 (V4-F). Cost if wrong: an arrow with a witness nobody looked for stays a dead idiom until stage 2.
- **V4-T2-5 (item 38).** `PlanController`'s `add/removePropertyChangeListener(null, ...)` is defect 460: item 38 is closed for every controller. Cost if wrong: a controller left with the old idiom, found by `grep "public addPropertyChangeListener(property"`.
- **V4-T2-6 (`Math.round(float)`).** `Math.roundToInt` of `core.js` is the bridge for Java's `Math.round(float)` (an int: `-0.2` rounds to `0`, not `-0`): used by defect 455; no other bridge was written. Cost if wrong: a second rounding idiom for floats that a later file needs.
- **V4-T2-7 (the setter-to-setter list; no `fresh` parameter was needed).** The calls of the region that hand a value read from a getter, or computed, to a setter, each checked by the model events of a scenario printed by OpenJDK 21: `Wall.setHeight(heightAtEnd)` and `setHeightAtEnd(height)` (the same `Float` box; reversal, with heights equal, different, or null), `setHeightAtEnd(heightAtMiddle)` and
  `setHeight(heightAtMiddle)` (a fresh `Float` on the two new walls of a split; a null height is defect 461), `setXEnd(xMiddle)`, `setYEnd(yMiddle)`, `setXStart(xMiddle)`, `setYStart(yMiddle)` (a computed float: Java's sum overflows to Infinity, defect 462), `setArcExtent(-wall.getArcExtent())` (a fresh `Float`: 0 becomes -0 and fires, as Java's `equals` says), the eight side-style setters of `reverseWallSidesStyle` (`Integer`, `HomeTexture` equal but distinct,
  `Baseboard`, `float`: equal sides fire nothing), `room.setPoints(points)` (the cloned array), `setNameStyle`, `setAreaStyle`, `setStyle`, `setLengthStyle` with a derived `TextStyle` (a cached or equal instance), and the float setters of the flips (`piece.setX`, `label.setAngle`, `dimensionLine.setPitch`, `compass.setNorthDirection`: a primitive compared with `!=`, so
  -0 and 0 are one value). All answered as Java does after defects 450-461: no private `fresh` parameter. Cost if wrong: an event Java does not fire, found by a later scenario.
- **V4-T2-8 (casts and null paths for Task 9, stage 3).** Reachable null paths the region has, each an explicit `NullPointerException` with OpenJDK's message at stage 3 (the scenario on the `exactMessages` list): `PlanController$0.compare` reads `walls[0]` (null when no wall of the selection has a free end: the scenario "joining with no free wall in the selection
  fails on the first wall that is not there"; Java's message names `this.val$walls[0]`); the two explicit throws of defects 460 and 461 are already in place. `getView()` is typed `PlanView`, non-null (the factory may answer null in Java, a `NullPointerException` at each use: out of the harness's reach). Cost if wrong: a cast left on a null path at stage 3, found by Task 9's review.
- **V4-T2-9 (the fuzz).** A seeded random generator of scenarios (walls, rooms, polylines, dimension lines, labels, pieces, the compass, levels; flips, joins, reversals, splits, text styles, scale, lock, `selectAll`, undo and redo; 1 750 scenarios over 8 seeds) was played on both sides: it found the `-0.0` of defect 455 and nothing else in the region. It is scratch
  (not kept: the scenarios of the fixture are the kept record). Its one other difference is carried below. Cost if wrong: a mismatch the generator cannot reach (it missed defect 462's overflow), found by a review or a later task.
- **V4-T2-N (no other mismatch).** The 75 scenarios and the fuzz found no other difference in the region than defects 450-461; the review found one more, the middle point of a split wall (defect 462, fix round 1: the fuzz's walls never overflowed a float sum). Cost if wrong: a defect found by a later task or review, as 462 was.

Carried to the regions that own it (found by the fuzz, which reaches it through `setScale`'s `moveMouse`; Task 3 for `PlanController.java:4547-4548`, Task 4 for `:5273` and `:5511`): the text bounds the controller asks the plan view for at a room's name or area (and the piece's and the label's) are made from a double sum where Java adds floats; asserted by a divergence scenario with an OpenJDK run: item 71.

### Rulings of viewcontroller plan 4, Task 3 (the second region, `PlanController.java:2440-4604`)

- **V4-T3-1 (the second wall loop of `adjustPieceOfFurnitureOnWallAt` is removed).** Java's second loop (`PlanController.java:2697-2709`, upstream's comment "with a margin") has the four conjuncts of the first (`:2687-2696`: `wall.isAtLevel(selectedLevel)`, `isLevelNullOrViewable(wall.getLevel())`, `wall.containsPoint(x, y, includeBaseboards, 0)`, `wall.getStartPointToEndPointDistance() > 0`), margin 0 included, evaluated on the same walls with no side effect between the loops, and the first loop breaks only after `getReferenceWall`, which never returns null (`:2949-2965`: `return wall` or `return wallPart`, a `new Wall`). So when the second loop could match, the first already did and `referenceWall` is not null: the second loop is dead by its text. 100 % of the region's lines cannot hold with it, so it goes now, not at stage 2. The instrumented bb90e71 run kept in `tests/unit/fixtures/plan-controller/dead-second-loop.txt` (entered 11 514 times, a wall found 0 times) is corroboration, not the proof. Cost if wrong: a path that finds a wall there (none: the condition is the same, on the same walls).
- **V4-T3-2 (helpers outside the region's lines are fixed here).** `getPath(Area)`, `getAreaPaths` (`PlanController.java:8521-8613`) and `getSelectionMargin` (`:4983`) are read by the region's scenarios (the walls area, the room paths, the measuring dimension line), whose results they change in the last bit; they are fixed in defects 463 and 465, and the later task that owns those lines finds them done. Cost: a later review of those lines reads a fix it did not make.
- **V4-T3-3 (`furnitureSidesCache` is a `Map`).** The JSweet idiom of the `Hashtable` (`entries` arrays with `getKey`/`getValue` functions no call used) left two uncovered functions; the field is a `Map<HomePieceOfFurniture, Area>` (identity keys, as the model's objects have no `equals`), at its five uses. No behaviour changes. Cost: none.
- **V4-T3-4 (`Path2DFloat.transformed`).** The bridge of `core.js` that turns a float array through a transform and rounds each value is declared in `sweethome3djs.d.ts` and documented as public: `computeRoomPointsAt` needs it for Java's `transform(float[], ...)`. Cost: none.
- **V4-T3-5 (the harness).** Pieces of kind shelf and the door and piece options, the verb `sizeinplan`, the tokens `fa:`, `fa2:`, `da:`, `da2:`, `bg:` and `\u<hex>`, static calls, the printing of loose dimension lines and walls (`R` lines) and the `P` line's `plan=` and `bound=` are documented in the header of `plan-scenarios.mjs` and in `docs/TESTING.md`. A door is built with the constructor that takes `widthDepthDeformable`. Cost: the first-task scenarios' doors use another constructor (they still print the same, checked by the unchanged fixtures).
- **V4-T3-6 (item 61 stays out of the scenarios).** `LengthUnit.js` multiplies in doubles, so a magnetised length such as 40.07 prints 40.1 where Java prints 40.100002 (item 61, page code): the scenarios that magnetise lengths (`startDraggedItems`, the dimension lines between points) use values the two multiplications agree on, and the random files used for the mutation run kept the magnetised dimension lines to whole centimetres. `startDraggedItems`'s `0.1f` and its x and y rounds are unobservable: `LengthUnit` compares `maxDelta * 2` with 0.5, 1, 5 ..., none of which 0.1 and `0.1f` straddle. Cost: a magnetised value that item 61 hides is not pinned until the page code is fixed.
- **V4-T3-7 (the setter-to-setter list).** Calls of the region that hand a getter's value or a computed one to a setter, each checked by the model events of a scenario printed by OpenJDK 21, all equal with no private `fresh` parameter: `startDraggedItems` (`setWidth(getMagnetizedLength(getWidth(), 0.1f))` then `setWidthInPlan(getWidth())`, depth, height, elevation), `adjustPieceOfFurnitureOnWallAt` (`setDepth`, `setDepthInPlan(getDepth())`, `setAngle`, `setX`, `setY`, `setBoundToWall`), `adjustPieceOfFurnitureElevation` (`setElevation`), the side-by-side and shelf box moves (`setAngle(referencePiece.getAngle())`, `move`), `createWall` and `joinNewWallEndToWall` (`setWallAtStart/End` both ways, `setXEnd(wallStartAtEnd.getXStart())`: a value already equal fires nothing), `createRoom` (`setFloorColor(Integer)`), the level methods (`setLevel` of six kinds of item, `setViewable(!isViewable())`, `setElevation(0)` and `setElevation(remainingLevelElevation)` with a `Float` box, `setBackgroundImage` of the home and of level 0), and the size listener (`setWidthInPlan(size[0])`, `setWidthInPlan(scale * getWidthInPlan())`). Cost if wrong: an event Java does not fire, found by a later scenario.
- **V4-T3-8 (null paths and bounds for Task 9, stage 3).** `computeRoomPointsAt` reads `intersectionPoints[i + 1]` of a four-point array: Java's `ArrayIndexOutOfBoundsException` is a `TypeError` in the core if only the fourth point meets the room path (not reached by 11 000 random scenes, so neither proved nor excluded). `adjustPieceOfFurnitureElevation` unboxes `home.getSelectedLevel()` when neither the piece nor ... has a level (not reached either). `getView()` is typed non-null as in Task 2. Cost: a cast left on a null path at stage 3, found by Task 9's review. Added in fix round 2: `JavaString.trim(null)` throws a `TypeError` where Java's `getName().trim()` throws a `NullPointerException`; a piece whose `getName()` is null reaches it in `getPieceOfFurnitureNameAt` and `getPieceOfFurnitureRotatedNameAt` (Java has no null check there either, `PlanController.java:5475`, `:5492`); the room's two tests check `room.getName() != null` first, as Java does (`:4524-4525`, `:4545-4546`), and never reach it. Unchanged by defect 467.
- **V4-T3-9 (the float steps: what is pinned and what has no witness, by step).** Random scenarios (walls and round walls, doors, shelf units and their boxes, pieces side by side, levels, rooms with doors, the floats and doubles around each hit-test margin, and, from fix rounds 1 and 2, large coordinates where the float grid is 0.0625, scales whose `n / scale` is not a float, the margin ring at `m` and `m / 2`, elevations at powers of two) were played on both programs, and each `Math.fround(` of the region's methods was replaced alone by a plain parenthesis (and each bridge call by the idiom it replaced) and the scenarios of `scenarios.txt` replayed. The ledger, step by step, is `tests/unit/fixtures/plan-controller/float-steps.txt`; the totals at the end of round 2: 229 steps, 137 pinned (a scenario turns red), 92 unpinned: 35 entry rounds (T6-4, kept without a witness), 7 float literals, and 50 arithmetic steps that no committed scenario separates and that were also replayed on the 9 600 scenarios of the corrected generator (kept in `witness-search-generator.txt`) and on the earlier pools: no witness was found for them, which is not a proof that none exists (the round-1 review found witnesses for steps the first pools had missed: `getMeasuringDimensionLineAt`'s squares, `getSelectionMargin`, `getWallEndAt`'s margin; round 2 for the second side-by-side elevation sum, the x operand of `computeRoomPointsAt`'s second door step square and four rectangle corners of `isIntersectionEmpty`; nine of the ten door step squares of `computeRoomPointsAt` remain without one). Bridge calls: pinned except `getDimensionLineBetweenPoints`'s boolean form's `Float.toFloatArray` (it calls the distance form, which rounds), `createRoom`'s and `getDimensionLineBetweenPointsAt`'s `Float.toFloatArray2D`. A float step whose value flows straight into a callee that rounds at entry carries no `Math.fround`, and an exact halving or doubling none. Cost if wrong: a step with a witness nobody found.
- **V4-T3-10 (items).** 10 closed, 11 half closed, 48 verified closed, 59 closed, 62 closed, 64 and 71 narrowed (see their entries).
- **V4-T3-F1 (fix round 1).** The reviewer's I1-I3 (item 10's second half, `getRoomNameAt`, `getSelectionMargin`) are pinned with his OpenJDK witnesses (commits tagged defect 465 and 467); defect 467's two piece-name sites are fixed under its number (its row's command finds all of them); `addLevelAtSameElevation` on a home with no level and a wall whose arc extent is the Float 0 have scenarios (tag V4-T3-F1); two more arms (a wall side whose points have x equal to y, the right-side width loop of a mirrored shelf box) were first missed and are covered by fix round 2. Cost if wrong: none.
- **V4-T3-F2 (fix round 2).** A step whose value goes straight into a receiver that rounds at entry carries no `Math.fround` (the ruling of the first round, applied to what the review found): the side-by-side margin (the thickness of `new Wall`) and the size listener's three products. `getDimensionLineBetweenPoints`-style arrays and the four `isIntersectionEmpty` corners are pinned with generator scenarios; the two arms of m5 (a wall side whose points have x equal to y, a mirrored shelf box's right side) have the reviewer's scenarios. 91851aa's deletion of the carry list is restored (f450aa6) and recorded in FORK. Cost if wrong: none. Carried to Task 4's first commit (review n1): the same rule removed the outer round of `newLevelElevation` (into `createLevel`), the round of `deeperDoor.setDepthInPlan`'s argument and the eight rounds of the `shelfPath` points (identities: `setLocation` rounded them); the `Math.fround(-0.5)` literal of `doorMiddleY` is unobservable (-0.5 is a float), relabelled in `float-steps.txt`.
- **V4-T3-N (no other mismatch).** The scenarios and the random scenes found no difference in the region other than defects 463-470.

### Rulings of viewcontroller plan 4, Task 4 (the third region, `PlanController.java:4605-8641`)

Region: the room point edits, the hit tests of every indicator (dimension lines, polylines, pieces, lights, labels, cameras, the compass), the selectable items, the deletion, addition and creation of
items with their edits, moving and duplicating, and every resize, rotation, offset and elevation edit with its undo and redo (`PlanController.ts` `isRoomPointDeletableAt` to `selectLevelFromSelectedItems`, and the
nested edit classes `RoomPointAdditionUndoableEdit` to `CompassResizingUndoableEdit`). Defects 471-477; `scenarios.txt` holds 452 scenarios at the task's close (211 at Task 3's close), 483 after its fix round 4. The region's TS extent includes `PlanController$7` (V4-T4-F1).

- **V4-T4-1 (the deleted rooms and polylines are sorted without the JSweet map idiom).** `postDeleteItems` kept Java's two `TreeMap<Integer, ...>` as `{entries}` objects whose `put`, `size`, `values` and `keySet` were inline
  closures, two `getKey` and two `getValue` of which never ran (functions below 100 %). They are `Map<number, ...>` collected into an array sorted by index (a later `put` of an index replaces the earlier, as `TreeMap.put`
  does; ascending keys). Commit eb802ae, `--allow-drop` (functions 1075 to 1073, branches 2863 to 2832, lines 19217 to 19199, `any` 720 to 710). Cost if wrong: the order of the restored rooms and polylines at undo (the two scenarios
  "rooms/polylines deleted out of their order in the home" pin it against Java).
- **V4-T4-2 (the entry rounds of the hit tests and helpers; corrected in the fix round).** The 82 float parameters of the hit tests, the creators and the helpers (`getResizedDimensionLineStartAt` to `getResizedCompassAt`,
  `isItemSelectedAt`, `getSelectableItemAt/sAt`, `getSelectableItemsIntersectingRectangle`, `createDimensionLine`, `moveRoomPoint`, `moveDimensionLinePoint`, `moveWallPoint`, `setPieceOfFurniturePitch`, `Roll` and `Size`) take
  `Math.fround` at entry (V4-T2-F1). The first version of this ruling said no scenario can tell and that the receivers round again: wrong. The model's hit tests (`Room.getPointIndexAt` and `containsPoint`,
  `Polyline.getPointIndexAt`, `HomePieceOfFurniture.containsPoint` and the `is*PointAt` tests, `Label.containsPoint`, `DimensionLine`'s extension line test) do not round their point, so most of these steps have a witness: a point
  that is a double between the last float that hits and the first that misses. The scenarios "... at the doubles between the last float that hits and the first that misses" of `scenarios.txt` (88, from `genWit.mjs`, ten
  scenes, scales 1 and 3) pin them; 78 of them differ from Java on the core without the rounds. The random search of the first version (139 680 calls) drew its points uniformly and proves nothing. What stays unpinned
  (`float-steps.txt`, 57 of 190 steps of the task after fix round 4, each with its reason): a receiver that rounds again as its first statement, the step's only use, named with its file and line (`DimensionLine`'s constructor and setters, `Room.setPoint`, `Wall`'s setters, `Path2DFloat.spanningRectangle`,
  `computeRoomPointsAt`, `moveItems`, `isTextAnglePointAt`, the innermost `getSelectableItemsAt`, the piece's pitch, roll and size-in-plan setters), or callers that pass a float (V4-T4-F3). `setPieceOfFurnitureSize`'s three rounds were first put among the receivers that round: its receiver, `ResizedPieceOfFurniture.setPieceOfFurnitureSize` (`PlanController.java:8731`), does not, and the resize states hand it doubles; they are pinned (fix round 4). `getResizedDimensionLineEndAt` is pinned (witnesses of the review and of a margin end probe). `createPolyline(float [][])` keeps the caller's array (`Polyline` copies and rounds). Cost if wrong: a step unpinned for a receiver that stops rounding.
- **V4-T4-3 (no round in the nested edits' constructors).** The float parameters of the nested edit classes (`RoomResizingUndoableEdit`, `WallResizingUndoableEdit`, `ItemsMovingUndoableEdit` ... the 41 classes of the region)
  take no `Math.fround`: they are built only by the `post*` methods and by `addPointToSelectedRoom` and the other creators of this region, whose values are floats (a getter of the item, or a parameter rounded at
  entry by defects 471, 473 and 475), and they hand the values to setters that round again. Proof: `grep -n 'new PlanController\.[A-Za-z]*UndoableEdit(' PlanController.ts` finds 53 constructions, all before the state classes (which post through the `post*` methods). Cost if wrong: a state class (Tasks 5-7) that builds an edit with a double would be found by the scenario of its own gesture.
- **V4-T4-4 (gestures of the state classes stay out of scenarios.txt, asserted as divergences).** The gesture scenarios of the region's indicators are in `scenarios.txt` when they pass (34); 16 do not and are in
  `divergences.txt` (printed by OpenJDK 21 in `java-divergences.txt`), with the lines the core prints kept in `core-state-gestures.txt` and asserted by `PlanControllerScenarios.test.mjs`, so that a task that fixes a
  state class sees its scenarios turn red and moves them to `scenarios.txt`; every line where the core differs from Java must be of one of five named kinds, which the test checks (a regeneration cannot freeze an unnamed difference): `V setAlignmentFeedback` (doubles), the magnetised point (`X_START` ...), the name and area angles (`NAME_ANGLE`, `AREA_ANGLE`), the `V getTextBounds` lines asked at those angles, and the `PITCH` angle of an elevation dimension line (`5.7595863` for `5.759587`): the state classes feed the plan view the doubles of the magnetised point (`double(0.05335395816285882)` for Java's float) and compute the point
  (`X_START 0.053353958` for Java's `0.053359985`) and the angle of a name, an area and a piece name (`1.8325957` for `1.8325958`) in doubles. Task 4's fixes are in the region's methods, not in the state classes, which are outside
  its Java lines. Cost if wrong: none.
- **V4-T4-5 (page code: the area format, item 72).** `LengthUnit.js` (page code) formats the area 51.235 m² (512350 cm², found by a fuzz at large coordinates) as `51.24` where Java's `DecimalFormat` rounds the double 51.235 half
  even to `51.23`. Asserted by the divergence "the area of a room is formatted with the half-even rounding of a double ..." (`divergences.txt`, `java-divergences.txt`, `DIVERGENCES` of the test). Carried as item 72.
- **V4-T4-6 (the dispatch arms are reached, not set aside).** The harness gained `ia:`, `area:` and the array form of `list:` so that `postCreateRooms(Room [], int [], ...)`, `postCreatePolylines` and `getPath(Area)` are called by their Java
  signatures; the region reaches 100 % of lines and functions with nothing set aside (`coverage.json` `setAside.lines` and `.functions` stay 0). Cost if wrong: none.
- **V4-T4-7 (setter-to-setter list).** The region's calls that hand a getter's or a computed value to a setter: `reverseDimensionLine` (`setXStart(getXEnd())` ..., `setOffset(-getOffset())`, exact), `moveWallStartPoint`
  and `moveWallEndPoint` (the neighbour wall's `setXStart(xStart)`: the rounded new point), `moveRoomPoint`, `moveDimensionLinePoint` (the rounded point), the edits' `undo` and `redo` (`setX(oldX)`, `setArcExtent(oldArcExtent)`,
  `setPitch(oldPitch)`, `setElevationEnd(getElevationStart() + oldHeight)` ...: stored floats, or the double sum of two floats, which the float setter rounds once to Java's float sum), and `setPieceOfFurnitureSize/Pitch/Roll`
  (stored floats). Verdict: none needs the private `fresh` parameter of defects 380 and 384 (no setter of the region compares a freshly boxed `Float` by identity: `postWallArcExtent` compares by `Float.equals`, defect 473).
- **V4-T4-8 (for Task 9).** Left in the region for stage 3: the dispatchers `getSelectableItemAt/sAt`, `postCreateRooms`, `postCreatePolylines`, `getPath`, `addFurniture`, `selectAndShowItems`, `selectItems` and their `$`-suffixed
  overloads (the typed `any` parameters); the `/* get */` / `/* size */` / `/* toArray */` idioms; the inline `containsAll` closure of `getSelectableItemsAt`; the `<any>` casts of the `Home.get*SubList` calls. The null
  paths: `getPieceOfFurnitureNameAt` and `getPieceOfFurnitureRotatedNameAt` trim a possibly null name (V4-T3-8); `postWallArcExtent` takes a null `oldArcExtent`.
- **V4-T4-9 (witnesses and searches).** Pinned by a scenario: the point of `addPointToSelectedRoom`, the float edges of the text of a room, the angle point of a label, the sums of a piece's name position, the dx and dy of
  `moveItems`, every sum of the camera and the compass middles (the review's witnesses: four camera positions and yaws, the compass probed on the side outside its shape), the entry rounds of the hit tests (V4-T4-2).
  The label elevation point's and the angle test's text-bound sums and the area ratio of `addFurniture`, first called unobservable (the stub's x +/- w/2 "whose sum is a float", a ratio "at least 1"), are pinned
  (fix round 4, V4-T4-F3): the float sum overflows at 3.0E38, and the computed ratio of a door far from the origin goes below 1. The differences of the indicator tests are NOT exact near the origin (the first version argued Sterbenz: a middle within a margin of 0 breaks it; the compass witness `0.5 - (-2^-26)`): they are pinned by near-origin probes (`genSb.mjs`, `genSb2.mjs`: cameras whose side middle is put within an ulp of 0, compasses, labels and piece names with tiny `textbox` anchors; 19 scenarios); the two x differences of the text angle tests too (fix round 3: a label with an empty text makes the stub's x anchor the label's own x, `0.5 - (-2^-26)` again). `/ 2` is exact except for subnormal floats, which no margin of the plan reaches.
  Programs and results: `witness-search-task4.txt`.
- **V4-T4-10 (getPathPoints' `/* equals */` idiom, left for stage 2).** `getPathPoints` (`PlanController.java:8467`, `:8490`) compares consecutive points with `Arrays.equals(float[], float[])` (float bits), the core
  with JSweet's `!=`-based arrow: `-0.0f` and `0.0f` differ for Java and are equal for the core. No scenario reaches it: boxes of four walls with corners at 0, -0 and the like, 600 scenarios of `computeRoomPointsAt` and
  `adjustPieceOfFurnitureOnWallAt` (`genpp.mjs`, `witness-search-task4.txt` search 7) never differ from Java, because the paths of wall areas do not produce a zero of the other sign next to a zero. Stage 2 writes the
  comparison with `Arrays.equals`, the bridge of defect 472. Cost if wrong: a plan whose area path has `-0.0f` next to `0.0f` (none found).
- **V4-T4-F1 (fix round 1: defect 477 and the region's extent).** `PlanController$7.compare` (`PlanController.java:5191-5195`, the one anonymous class of :4605-8641) was outside the first measure of the region: with it the
  region is `PlanController.ts` lines 4226-7052, 7868-10421 and 19348-19360: lines 5393 of 5393, functions 257 of 257 (c8). Its `-Float.compare` is defect 477.
- **V4-T4-F2 (fix round 1: the steps re-measured).** All 190 `Math.fround(` added by defects 471-476 and V4-T4-2 were reverted one at a time against the scenarios as of the fix round (109 pinned, 81 unpinned with their reason at fix round 1; 123 and 67 after fix round 2: the Sterbenz reasons broke near the origin, 12 of the 14 steps and the two of `getResizedDimensionLineEndAt` are pinned;
  `float-steps.txt`); 88 designed-probe scenarios, 4 camera and 12 compass scenarios and the probes of `deletePointFromSelectedRoom` were added; the sections of defects 471 and 473-476 carry the correction.
- **V4-T4-F3 (fix round 4: the ledger converged in one round).** Three review rounds each found one more class of float step whose "unobservable" reason was false: receivers that do not round, Sterbenz
  near the origin, a harness limit, float overflow. Fix round 4 swept every step still unpinned (61) once against all of them: operands near `Float.MAX_VALUE` and beyond the overflow threshold, subnormals and half
  of `Float.MIN_VALUE`, the origin, receivers that do not round, the harness's fixed answers (an empty text, `textbox`), signed zeros and NaN. 8 are pinned by 8 scenarios "... (fix round 4)": the four text-bound sums of
  `isTextAnglePointAt` and `getElevatedLabelAt` (a label with an empty text at 3.0E38: the float sum is Infinity), the door ratio of `addFurniture` (a door near x 6.4E6 whose intersection's new vertices round to the
  0.5 grid: its double ratio is 0.99899998639 and its float 0.999, above 0.999; Java binds it to the wall) and the width, depth and height rounds of `setPieceOfFurnitureSize` (its receiver,
  `ResizedPieceOfFurniture.setPieceOfFurnitureSize`, does not round; a mouse resize of a piece whose size in the plan differs from its size). The 57 left keep one of two reasons that hold in every class: a receiver
  that rounds again as its first statement, the step's only use (`Math.fround` is idempotent for every double: beyond the overflow threshold, a subnormal, a signed zero and NaN alike; no receiver named is
  overridden), or callers that pass a float (each named: parameters rounded at the caller's entry, getters of fields that only rounding setters write, the controller's margins, normal floats because `setScale`
  keeps the scale within [0.01, 10], so the selection margin halves exactly; `setScale(NaN)` keeps NaN, which `Math.min` and `Math.max` pass on, and a NaN margin is kept as it is by `Math.fround`: unobservable
  all the same, a correction of Task 5 to the first wording). Reverted one at a time, none of the 57 turns one of the 483 scenarios red, and a sweep of their mutants at the values of every class
  (`sweep.mjs`, 5 078 calls) prints the core's lines. Also checked: the angle point's `/ 2` (Java halves in floats, the core keeps the double) differs only for an odd subnormal sum, which moves the point by
  2^-150 against a float `x` and a normal margin: no comparison changes. `float-steps.txt`: 133 pinned, 57 unpinned; programs and results: `witness-search-task4.txt`, searches 9-12. Left to Task 5 (its region,
  `PlanController.java:8642-9246`): `ResizedPieceOfFurniture.setPieceOfFurnitureSize` takes no entry round and computes `width / piece.getWidth()` and `piece.getWidthInPlan() * width / piece.getWidth()` in doubles,
  where Java divides and multiplies in floats. Cost if wrong: a step kept unpinned for a reason another class breaks; each reason names its receiver's file and line.
  The tag `V4-T4-F3` names two fix rounds: fix round 2's commits (7d2ae4e, a2f804f) were tagged with it before this ruling took the name, so `git log --grep V4-T4-F3` finds both rounds (fix round 4's are
  db1bb73 and 1af3adb).
- **V4-T4-N (no other mismatch).** After the six defects: 2 700 random scenes of 6 to 14 calls of the region (the fuzz of this task, seeds 3 and 6-13: selection, deletion, move, room points, hit tests, undo and redo at doubles and
  at coordinates near 100000) differ from Java in 3 scenes, all by item 72 (the area format), and 139 680 hit-test calls not at all; the 16 `post*` witnesses, `isRoomPointsComputableAt`'s `-0.0` and the rest of the region's
  public methods have each a scenario.

### Rulings of viewcontroller plan 4, Task 5 (the fourth region, `PlanController.java:8642-10332`)

Region: `ResizedPieceOfFurniture`, `JoinedWall`, the points magnetised with an angle (`PointWithAngleMagnetism`, `WallPointWithAngleMagnetism`, `RoomPointWithAngleMagnetism`), the point magnetised to
the closest wall or room point, `ControllerState` and `ControllerStateDecorator`, and the mode-change, selection, selection-move, rectangle-selection, panning and drag-and-drop states
(`PlanController.ts` `ResizedPieceOfFurniture` to `DragAndDropState`, and `SelectionState` with its namespace; the anonymous classes the region's Java owns are `SelectionState$0`, its selection listener,
and `SelectionMoveState$0`, the touch decorator, both inside those ranges). Defects 478-491; `scenarios.txt` holds 667 scenarios at the task's close (483 at Task 4's close), 677 after fix round 1 (defect 492 and rulings V4-T5-F1 to V4-T5-F4). The model's hit-test queries
(item 24) are fixed here, in the model files (V4-D), one defect per class (484-491).

- **V4-T5-1 (the two constructors of `PointWithAngleMagnetism` and of `PointMagnetizedToClosestWallOrRoomPoint` are one each, in stage 1).** JSweet ported each Java pair (the shorter calling the longer
  with `CIRCLE_STEPS_15_DEG`, or with `null` and -1) as two copies of the longer body behind a type dispatch. Defects 479 and 482 change those bodies; fixed twice, every float step and its witness would
  be doubled. `PointWithAngleMagnetism` takes `circleSteps` with a default; `PointMagnetizedToClosestWallOrRoomPoint` keeps its two call shapes as form-2 overload signatures over a chain on
  `arguments.length` (the chain must be the body's first statement, docs/AUDIT.md) that hands both to `magnetize`, Java's four-parameter body. Commit c113c14, `--allow-drop` (the copy removed: lines
  18117 of 19363 to 18037 of 19274; set aside: fieldDefault 6 to 0, dispatch 70 to 55, overloadThrow 17 to 15; `any` 710 to 695). Cost if wrong: none (every scenario and suite unchanged).
- **V4-T5-2 (no entry round in the state classes' gesture methods).** The states' `pressMouse`, `moveMouse`, `releaseMouse`, `moveSelection` and `zoom` receive what the controller's public methods hand
  them, rounded at their entry since Task 2 (`PlanController.ts` `pressMouse...PointerType`, `releaseMouse`, `moveMouse`, `moveSelection`, `zoom`), the stored last press and move (fields written from those
  rounded values), and the touch decorator's and the selection-move state's own calls with those same values; `RectangleSelectionState.updateSelectedItems` hands its four values only to
  `getSelectableItemsIntersectingRectangle`, which rounds them first. So a round there would be the identity, as for the nested edits of V4-T4-3. Cost if wrong: a state of a later region that calls
  a sibling with a computed double would be seen by that state's own scenarios (Tasks 6-7 check their callers).
- **V4-T5-3 (11 divergences pass and move to `scenarios.txt`).** With defect 479, Task 1's three divergences of magnetised walls and rooms ("escape in the middle of a wall drawn at an angle ...", "a room
  drawn by points with the magnetism on", "a wall drawn in inches") and 8 of Task 4's 16 state gestures (the wall start, the room point and the dimension line start resized, and the dimension line
  start dragged past its end, released and escaped) print Java's lines: they are in `scenarios.txt`, their `DIVERGENCES` entries and their sections of `core-state-gestures.txt` are gone, and
  the test's state-difference kinds drop from five to three (`V setAlignmentFeedback` and the magnetised point left). The other 8 (the names, areas and piece names rotated, the elevation
  dimension line pitched) stay for Tasks 6-7: their causes are in `RoomNameRotationState`, `RoomAreaRotationState`, `PieceOfFurnitureNameRotationState` and `DimensionLinePitchRotationState`. Cost: none.
- **V4-T5-4 (item 61 stays page code; the scenarios avoid it).** `LengthUnit.js`'s magnetised length multiplies in doubles at the precision 0.1 (the scale 4 or more, and the 0.1 of
  `startDraggedItems`): the magnetism scenarios use scales 1 to 3 (precision 1 or 0.5, exact in both), and the inner cast of `PointWithAngleMagnetism`'s straight cases is pinned at the scale 4 by
  a length whose double and float products agree. Cost if wrong: a magnetised length item 61 hides, found when the page code is fixed.
- **V4-T5-5 (item 24 settled: the model's hit-test queries round at entry, in the model).** `Room`, `Polyline`, `Label`, `HomePieceOfFurniture`, `DimensionLine`, `Wall`, `Compass` and
  `ObserverCamera` round `x`, `y` and `margin` at the entry of each query (`containsPoint`, `getPointIndexAt`, the `is*PointAt` and `contains*At` tests): 87 rounds, defects 484-491, each pinned by a
  `call` with one `d:` argument (90 scenarios, `gen24.mjs`, `witness-search-task5.txt`, search 12). `intersectsRectangle` keeps none (it hands its four values to `Path2DFloat.spanningRectangle`,
  which rounds first: the model's convention since defects 210-217), nor does `HomeFurnitureGroup.containsPoint` (its children's `containsPoint` rounds first). `Wall.containsPoint` rounds in each
  branch of its form-2 chain. `PlanController` keeps its own entry rounds before these calls (V4-T2-F1; Task 4's ledger names them). Cost if wrong: none for the controller; a page that passed doubles
  now gets Java's answers.
- **V4-T5-6 (item 64: the causes of HomeController3D's drag differences).** `fuzz3d.mjs` (`witness-search-task5.txt`, search 13) plays 800 random drags of the 3D view (one or two pieces, moved,
  aligned, raised or turned, mouse or touch, magnetism on or off) on OpenJDK 21 and on the core, with a real `PlanController`: 53 differ, every one in the furniture (`P` lines), none in the
  plan controller's calls. With the page's `getMagnetizedMeterLength` replaced by Java's float one, the aligned and moved drags all agree: their differences are item 61 (page code: the 3D view's
  plan view magnetises at the precision 0.1); the 21 left are all raised (3) or turned (18) drags, the doubles of `PieceOfFurnitureElevationState` and `PieceOfFurnitureRotationState`
  (Tasks 6-7's regions). Cost if wrong: a third cause hidden behind those two, found when they are fixed.
- **V4-T5-7 (setter-to-setter list).** The region's calls that hand a getter's, a stored or a computed value to a setter: `ResizedPieceOfFurniture.reset` (`setX(this.x)`, `setY`, the sizes through
  `setPieceOfFurnitureSize`, `setBoundToWall`, a group's children's positions and sizes: stored floats and booleans), `setPieceOfFurnitureSize` (`scale(scale)`, `setWidthInPlan(scale *
  getWidthInPlan())`, `setWidth(width)`, `setWidthInPlan(widthInPlan)`, a child's `setWidthInPlan(childPiece.getWidth())`), the selection-move and drag-and-drop states' restores
  (`setX(xMoved...)`, `setY`, `setAngle`, `setDepth`, `setDepthInPlan`, `setElevation`, `move(dx, dy)`, `setBoundToWall`) and `PanningState.zoom` (`setScale(getScale() * factor)`). Verdict: none
  needs the private `fresh` parameter of defects 380 and 384 (no setter of the region compares a freshly boxed `Float` by identity: these are primitive floats compared by value); the events of the
  moves, escapes, resizes and drags of `scenarios.txt` equal OpenJDK 21's. Cost if wrong: an event Java does not fire, found by a later scenario.
- **V4-T5-8 (for Task 9).** Left in the region for stage 3: the `__parent: any` of the nested classes and their `<any>` casts; the JSweet idioms `/* disjoint */` (inline closures in
  `SelectionMoveState.enter` and `releaseMouse`), `/* contains */`, `/* remove */`, `/* add */`, `/* size */`, `/* get */`, the `(s => { ... })(n)` array fills of `ResizedPieceOfFurniture` and `JoinedWall`,
  the `/* signum */` arrow of `PointWithAngleMagnetism` (Java's `Math.signum(float)`, the core's `Math.signum` bridge; they differ for `-0.0` and NaN, which give Java's points either way: the scenario "walls
  drawn with the alignment on along a signed zero and to a NaN ordinate" prints Java's lines with the arrow and with the bridge in its place, fix round 1; stage 2 writes the bridge), `magnetize`
  (V4-T5-1: Java's four-parameter constructor's body, a member Java does not have: private at stage 3), the literal `3.4028235E38` for `Float.MAX_VALUE` (its receiver rounds it to `Float.MAX_VALUE`), the `Mode.*_$LI$()` calls (V4-G), `PanningState`'s `Integer` fields typed
  `number`, and `RectangleSelectionState`'s read of the controller's `planView` field (Java's `planView` outside its block is the field, non-null once a view was asked for). The drawing states of
  Tasks 6-7 take a typed value with `/* floatValue */` and no round (`DimensionLineDrawingState`, `WallDrawingState`, `RoomDrawingState`, `PolylineDrawingState`), and `RoomResizeState`,
  `WallResizeState` and `DimensionLineResizeState` compute their new points in doubles: their callers' doubles reach this region's helpers, which round at entry now.
- **V4-T5-9 (witnesses and searches).** `float-steps.txt`, Task 5 block: the region's 93 `Math.fround` added by defects 478-483: 71 pinned, 22 unpinned at each defect's commit (16 "the callers pass a float", 4 "a receiver that rounds again", 1 the harness view's float pixel length, 1 proved unobservable: the gap `yEnd1 - yEnd2`); re-measured at fix round 1's HEAD (95 steps with defect 492's two): 72 pinned, 23 unpinned, the only change of status `:10824` (V4-T5-F3); item 24's 87 entry rounds in the model, all pinned; Task 4's `:6610-6612` unpinned since defect 478. The magnetism helpers' steps are pinned by points designed with emulators of the classes (`pwam-emu.mjs`, `wp-emu.mjs`:
  each `Math.fround` a named step, Java's float length unit and the page's, a candidate kept only when the full emulator with both units agrees), checked on the core with each step reverted alone; random
  pools pinned only the outer sums. Each unpinned step names its reason: the callers pass a float, a receiver rounds again (`super`), the harness's view answers a float (`getPixelLength`, where the
  page's is the double `1 / scale`), or the proof of `yEnd1 - yEnd2` (Sterbenz at every tie of the comparison, or an operand below half an ulp). Programs and results: `witness-search-task5.txt`.
- **V4-T5-10 (JSweet's two `List.remove` closures of `RectangleSelectionState` are `splice(indexOf(...), 1)`).** `releaseMouse` and `updateSelectedItems` removed an item with an inline closure whose
  `return false` arm never ran: Java removes it right after `contains` found it (`PlanController.java:10075-10076`, `:10139-10140`; in the second the list is a copy of the one searched, and the
  intersecting items are distinct). They are written as `FurnitureController.ts` writes the same (`splice(indexOf(x), 1)`): no behaviour changes, two functions and two dead branches go. Cost: none.
- **V4-T5-11 (the two `: Infinity` arms of `beta` run; corrected in fix round 1).** `WallPointWithAngleMagnetism` and `RoomPointWithAngleMagnetism` compute `beta = Math.abs(alpha) < 1E10 ?
  yWall - alpha * xWall : Double.POSITIVE_INFINITY` with `alpha = -Math.tan(getAngle())` (`PlanController.java:9050-9052`, `:9142-9144`). The first version of this ruling said no float angle reaches
  the `Infinity` arm: it looked only at the finite multiples of 15 degrees (a node sweep), and was wrong. A NaN point makes `atan2` NaN, so the angle, `alpha` and `Math.abs(alpha) < 1E10` are NaN
  and false, and `beta` is `Infinity`; the drawing states reach it with the magnetism on (`WallDrawingState`, `RoomDrawingState`). Two scenarios printed by OpenJDK 21 ("a wall drawn with the
  magnetism on to a point whose abscissa is NaN ...", "a room drawn ... whose ordinate is NaN ...", the review's) run both arms; `beta` is not read afterwards (the NaN point leaves both gaps at
  `Infinity`). Nothing is removed: the region's branches are 535 of 539 after fix round 1, the 4 left emitted (two namespace merges, two `super(...)` calls). The messages of 888d970 and 062b321 repeat the false
  claim ("which a float angle cannot reach", "the two ': Infinity' arms of ruling V4-T5-11"). Cost if wrong: none (the arms are covered as Java runs them).
- **V4-T5-F1 (fix round 1: Java's ints on the panning path, defect 492).** Where Java computes with ints, the core reproduces them: `PanningState.moveMouse`'s pixel difference is an int
  subtraction (`| 0`, its 32-bit wrap) widened to a float before the float quotient, and the harness's view answers `convertXModelToScreen` and `convertYModelToScreen` as the Java proxy does
  (`Math.round(float)`, saturated: the `Math.roundToInt` bridge). The wrap and the saturation are pinned by OpenJDK 21 scenarios; no divergence is carried. The region's other states compute no int
  (checked: the pixel conversions are called only by `PanningState` and `setScale`, Task 2's region, which hands the ints back to the view unchanged). Java rounds each screen coordinate to an int,
  then subtracts. The page's view answered doubles (its canvas offset plus the pixel), so the truncated difference of two of them was a pixel short in some moves (the re-review's simulation:
  249 of 126 000; `pansim.mjs`: 707 of 252 084): the page now answers ints (V4-T5-F5), and no move differs. Cost if wrong: none (the plan's values and the page's pixels are Java's).
- **V4-T5-F5 (fix round 2: the page answers int screen pixels, as Java's `PlanComponent`).** `PlanComponent.convertXModelToScreen` and `convertYModelToScreen` (`sh3djs/src/PlanComponent.js`, page code)
  answered `canvas.getBoundingClientRect().left + convertXModelToPixel(x)`, a double when the canvas offset or the scroll is fractional; Java's (`PlanComponent.java:5843-5856`) answer the int length in
  pixels (`convertLengthToPixel`, `(int)Math.round(...)`, `:5836-5838`, plus the insets, `:5818-5822`) moved by the component's int location on screen (`SwingUtilities.convertPointToScreen`). The
  page now answers `Math.round(offset + insets - scroll) + convertLengthToPixel(...)`: the offset, which has no counterpart in Java, rounded to a whole pixel, and the pixel as before (`Math.round` of a
  double, as Java's `Math.round(double)`; Java's `(int)` of the long differs only beyond 2^31 pixels). The only callers are the plan controller's `setScale` and `PanningState` (core), which
  take ints. Pinned by the e2e test "the plan view answers int screen pixels, as Java's PlanComponent" (1 200 points at three fractional offsets; red on the page before), and the simulation of
  defect 492's moves (`pansim.mjs`, `witness-search-task5.txt`, search 15) gives 0 of 252 084 moves different from Java's, 707 before. A fix of page code, not a numbered defect: its commit is
  tagged "(V4-T5, page: convertModelToScreen)". Cost if wrong: a page whose canvas sits between pixels pans by whole pixels, as Java's view does.
- **V4-T5-F2 (fix round 1: two rounds that cover for each other).** `magnetize`'s entry rounds (`:10870-10871` at defect 482's commit) were unpinned for "the callers pass a float", which was false:
  `RoomResizeState` hands the double `x - deltaXToResizePoint`. Their true reason is that the receiver rounds again: `updateMagnetizedPoint`'s entry (`:10900-10901`), the only use that decides
  anything (`this.x = x` is read only when the point is magnetised, and then it is a point's coordinate). The pair is pinned: removed together, the review's resize (a room point moved to the double
  `99999999.7`, whose float `1e8` lies at the margin's distance from another room's point at the scale 0.4908) and its y twin turn red. The other pairs of entry rounds that cover for each other were
  removed together on every scenario: `:10736+:11013`, `:10737+:11014` (PointWithAngleMagnetism's start and WallPointWithAngleMagnetism's), `:10736+:11117`, `:10737+:11118` (and RoomPointWithAngleMagnetism's):
  none turns red (their callers' starts are floats; the drawing states' typed values and own arithmetic, which give doubles, are Tasks 6-7's steps, and the review's probe of a wall typed then
  drawn on, kept in `scenarios.txt`, agrees with Java). Task 4's `:6610` and defect 478's `:10533` are the same pattern, pinned as a pair by Task 4's scenarios. Cost if wrong: a pair whose
  callers hand doubles, which those states' tasks will see.
- **V4-T5-F3 (fix round 1: the ledger's statuses are per commit).** Each step's status was measured at its defect's commit; fix round 1 re-measured every `Math.fround` of the region at its HEAD
  (95, with defect 492's): the only change is `:10824` (`PointWithAngleMagnetism.setY`), pinned at defect 479's commit and unpinned since 480 and 481 cast `newY` ("the callers pass a float").
  Cost: none.
- **V4-T5-F4 (fix round 1: a commit message completed).** Commit 0357062's `--allow-drop` text names only the signum arrow's zero arm counted apart; the drop (covered 2 fewer, total 1 fewer) is that
  arm counted apart and two covered ranges merged into their parents. No branch of code changed in that commit, and the arm is covered since 888d970. Cost: none.
- **V4-T5-N (no other mismatch).** After defects 478-483: `fuzz5.mjs` (2 000 random scenes of the region's gestures: selections, moves with the four keys and their changes, rectangles, touch presses,
  panning, drags from outside, escapes, undo and redo, scales 1 to 3) differs from Java in 183 scenes, every one by item 61 (with Java's float length unit in place of the page's, 0 of the 2 000
  differ); the coverage scenarios (21, "the cursor over ...", "a touch on ...", "a door moved ...", "a rectangle ...", "the panning mode ...", commit 888d970) run the region's remaining lines, functions and branches.

### Rulings of viewcontroller plan 4, Task 6 (the fifth region, `PlanController.java:10333-12692`)

Region: `AbstractWallState`, the wall creation, drawing, resize and arc-extent states, the piece's rotation, pitch, roll, elevation, height, size, light power, name offset and name rotation states, and the camera's
yaw, pitch and elevation states (`PlanController.ts` `AbstractWallState` to `CameraElevationState`, `WallCreationState`, `WallDrawingState` to `WallArcExtentState`). Defects 493-518 (493 to 501 by the first worker,
502 to 518 by the second; 518 is a correction of 506, found by 507's scenarios and numbered after it, so the index rows of 507 and 518 are in numeric order); `scenarios.txt` holds 811 scenarios at the task's close (722
after defect 501). The region's lines and functions are covered (c8, `cov6`: 2 913 of 2 913 lines, 187 of 187 functions; the branches left are listed in V4-T6-8).

- **V4-T6-1 (the harness grew four things).** `piece ... deformable=false` for a plain piece; `d:<n>` is a `java.lang.Double` where the parameter is an `Object` (`updateEditableProperty`); `prefs missing=<keys>` and
  `prefs empty=<keys>` (unknown or empty localized strings, on both interpreters); the verb `wait <ms>` (Java's `Thread.sleep`; the JS interpreter freezes `Date.now` of the page realm during a scenario and only `wait`
  advances it, so the "less than 300 ms since the last wall" branches of the drawing states are deterministic). Commit 2daf601. Cost if wrong: a scenario that waits makes the Java run slower by that time.
- **V4-T6-2 (`Math.roundToLong`, an exact BigInt).** Java's `Math.round(double)` is a long (0 for NaN, saturated at the long range) and the tool tips add 360 in long arithmetic, which wraps: `src/core.js` holds the bridge
  (`Math.roundToLong`, a BigInt; `BigInt` and the bridge are declared in `sweethome3djs.d.ts`; `Math.test.mjs` pins it with values printed by OpenJDK 21), the sums are `BigInt.asIntN(64, ... + BigInt(360))` and the
  remainders are `%` on BigInts (the remainder keeps the sign, as Java's). Used by the six tool tips (defects 500, 502, 504, 514 and 516 and, for the int `Math.round(float)`, `Math.roundToInt` in 509 and 512). Cost if
  wrong: a tool tip of an angle beyond 2^63 degrees prints another digit string; none does through the views.
- **V4-T6-3 (the long rounds of the arc, corrected in fix round 1).** `AbstractWallState`'s arc tool tip, `WallDrawingState`'s and `WallArcExtentState`'s magnetised arc round a double with Java's long `Math.round`. The first
  version of this ruling said no witness exists; the review found one for the first two: a round wall drawn along x = y, whose `getArcExtent` gets upstream's transposed arguments, a zero-length "segment" and a NaN centre,
  so NaN, which Java rounds to 0 (defect 519: `Math.roundToLong` at the three places). The third (`WallArcExtentState`) has one too (re-review): a straight wall from (3.0E38, 3.0E38) to (-3.0E38, -3.0E38) dragged at its middle with the magnetism gives
  Infinity / -Infinity in the bisector, NaN, and Java stores 0.0; pinned by its own scenario (red with the old line). Cost if wrong: a NaN or saturated arc extent stored or printed another way.
- **V4-T6-4 (a receiver that rounds carries no round, and the length unit's answers are rounded where they reach float arithmetic).** The thickness, the offsets, `newX`, `newY` and the maximum elevation and length go straight to setters that round (defect 290), so they carry none (V4-T3-F2); the magnetised and minimum widths and heights reach the proportional scale (a quotient), and the depth's own magnetised and minimum values `newDepth === getDepth()` (the bound flag of a door), so they keep
  a `Math.fround` (defect 507, and 518, which corrects 506; the minimum depth is pinned by the review's door scenarios). The maximum stays the page's: a float in the metric units, and in inches the page's double 99974.4 differs from Java's float 99974.40625 whatever the core does
  (item 73). Cost if wrong: a size one ulp off at the unit's limit.
- **V4-T6-5 (item 61 again).** No scenario can tell a round of a magnetised length until the page's `LengthUnit.js` multiplies in floats (item 61, V4-T3-6): such a step is unpinned with that reason (the magnetised depth of
  defect 507, the magnetised height of 518). Cost if wrong: a magnetised value that item 61 hides, found when the page code is fixed.
- **V4-T6-6 (steps whose only observer is a tool tip are pinned by generated scenarios).** A product, sum or quotient whose double and float values only matter to the text of a tool tip (whole degrees, tenths of a
  centimetre, whole percent) is pinned by a scenario generated so that the two texts differ, never an exact tie of the format (item 73's half-up against Java's half-even decides those): `gentie.mjs` to `gentie13.mjs`,
  kept as `#` lines in `witness-search-task6.txt`; directed searches found in seconds what 10 000 random gestures did not. Cost if wrong: a step that no scenario kills.
- **V4-T6-7 (two steps left without a witness are argued).** The 2*PI adjustment of the yaw's `deltaYaw` (defect 513, two steps): it applies only when the angle's sign and the orientation's disagree, that is across the cut
  (deltaYaw near 2*PI) or opposite the press (near PI), where deltaYaw and the float 2*PI are within a factor of two and their double difference is exact (Sterbenz), so the round of it changes nothing; 120 000 collinear walks
  (73 873 with a nonzero deltaYaw, `gentie10.mjs`) found no small deltaYaw with the other orientation. The outer difference of the orientation's two products carries no round (only its sign is read, and the sign of a double
  difference of two floats is the float's). The depth's magnetised and minimum values of defect 507 and the elevation's sum of 505 carry their reasons in `float-steps.txt`. Cost if wrong: a disagreeing orientation with a
  small deltaYaw, which no gesture of the fuzz reaches.
- **V4-T6-8 (what the coverage leaves, after fix round 1).** Lines and functions are covered by the scenarios of the defects and 52 more (`cx ...` and `fix round 1: ...` in `scenarios.txt`, each green against OpenJDK 21
  with and without Java's float length unit) and one assertion of `PlanControllerEdits.test.mjs`. The review's `inf.txt` and `ex.txt` cover `getArcExtent`'s infinite-centre operand and the operands of the existing-wall
  test of `createWallsAroundRoom` (a round existing wall, one at another level): both were reachable. The open branches are the emitted ones (`superReturn`, `namespaceMerge`), the dispatch of `getWallAngleInDegrees` and
  the JSweet idioms of `WallDrawingState` that have an arm no program reaches (the sort lambda and the two `remove` closures, whose `return false` is unreachable because `newWall` is always in `newWalls`): Task 8
  rewrites the two closures as `splice(indexOf(newWall), 1)` and the sort as a plain comparator call. Cost if wrong: none for behaviour.
- **V4-T6-9 (defect 511 moved two gestures).** The two piece-name gestures of `core-state-gestures.txt` are `scenarios.txt`'s now, the generator at the end of the file is generated again from what stays (6 gestures: the room's
  name and area and the elevation dimension line, Task 7's) and `STATE_DIFFERENCES` keeps its three kinds, each still needed by one of them. Cost if wrong: none.
- **V4-T6-10 (the same slip in Task 7's classes).** `WallCreationState.setEditionActivated` called itself (JSweet wrote `PlanController.this.setEditionActivated` as `this.`, defect 493); the same line is in
  `DimensionLineCreationState`, `RoomCreationState` and `PolylineCreationState` (`PlanController.java:12739`, `:13810`, `:14911`): Task 7's. Cost if wrong: infinite recursion at the first typed edition.
- **V4-T6-11 (the generated sweeps and the 3D drags at the task's close).** `gensize.mjs` (resizes by the mouse of pieces whose sizes in plan differ from their sizes, 277 of 400 differing from Java at Task 4): seeds 1 and 2,
  800 scenarios, 0 differ with and without Java's float length unit; `fuzz3d.mjs` (item 64): seeds 64 to 67, 0 of 2 800 drags differ with Java's float unit, 110 of 2 400 without it, all by item 61. The ledger
  (`float-steps.txt`, task6 block): at the close of the first pass 190 pinned and 47 unpinned; after fix rounds 1 and 2 (measured over the file's task6 lines) 194 pinned and 53 unpinned lines, four of the unpinned
  being superseded by pinned lines (:12396, :12398, :12440, :13302), so 49 live; by reason, over the 53 lines (the four superseded included), 17 "the callers pass a float" (the receiver's own entry round, V4-T2-F1), 11 "unobservable", 10 "no witness found", 9 of them live (searched, V4-T6-5,
  V4-T6-7 and the bisector's middle points: 6 000 000 tuples each of a 2^32-period generator, fix round 2), 6 "absorbed", 6 "exact" and 3 argued otherwise (the page's maximum, a gesture reached only by equal
  ordinates, a repeat). Cost if wrong: a step a later review pins with a witness this task's searches missed.

### Rulings of viewcontroller plan 4, Task 7 (the last region, `PlanController.java:12693-15907`, and the file at stage 1)

Defects 521 to 546 (26 commits, one per defect, tag `(V4-T7, defect N)`), then three test and refactor commits. The harness is Task 1's, with two additions (V4-T7-1).

- **V4-T7-1 (harness).** `call state.<method>` reaches a method of the controller's current state object (Java: the private field `state`, by reflection; JS: `c.state`), which is how the two lines no gesture reaches are
  played (`getRoomDiagonalLength` of a room of two points throws Java's `IllegalArgumentException`; `getDimensionLineAngle` of a line of no length is 0); `state` is a reserved id. The M lines print a Polyline enumeration
  (`JOIN_STYLE`, `CAP_STYLE`, `DASH_STYLE`, the arrow styles) by its constant's name, as Java's `name()`: the core's enumerations are numbers. Cost if wrong: an id `state` refused in a later scenario.
- **V4-T7-2 (steps taken without a round, because the receiver rounds: V4-T3-F2).** The offset of a dimension line (`setOffset(-signum * (float)distance)`): the factor is -1, 0 or 1, a sign of 0 means the cross product rounded to 0 (a point on the line to within double rounding,
  which at large coordinates is far from the segment, and for the elevation case's unit pitch segment within 1), and 0 times a finite float is a zero on both sides, so the unrounded distance cannot show; `setOffset` rounds. The new end of a typed length or angle and the new points of a typed room or polyline
  (`setXEnd`, `setPoint`, `addPoint`, the `Room` and `Polyline` constructors round), the sum `x + defaultLength` of a room or polyline's default side, the dragged point of a polyline resize (its two receivers round: the
  magnetism's constructor and `setPoint`), and the doubling `2 * sideLength` (exact). Cost if wrong: a step a later review pins with a witness no receiver hides.
- **V4-T7-3 (the int and long rounds).** Each `Math.round(float)` of a magnetised angle is its own defect with NaN witnesses (526, 534, 537, 542, 545; 18 to 28 of the 1 200 to 1 700 scenarios of the float defect's pools are red before
  and green after, all NaN: JavaScript's `Math.round(NaN)` is NaN, Java's int is 0), and the compass tool tip's long `Math.round(double)` goes with 545 (`Math.roundToLong`). The other classes of the reviews have no gesture: saturation
  needs a quotient above 2^31 (the pitch's is at most 24, the room name's `newAngle / angleStep` is bounded by the sum of three angles of at most 3*PI), and a -0 needs a quotient in (-0.5, 0] (a remainder in (-0.13, 0) of an
  angle sum). Cost if wrong: a NaN-free witness found later for one of those two classes.
- **V4-T7-4 (the ledger).** `float-steps.txt`, task7 block: 188 pinned lines and 74 unpinned, each with its reason (the file; the programs of the searches in `witness-search-task7.txt`). By reason of the unpinned lines (74; a reason can name two classes): 55 "no witness found" (the whole-degree and whole-step results only see a step that crosses a half degree or a half step: genangle, gennorth and gendiam found hits for
  the model as a whole, which pin 9 and 2 steps, not the others singly), 13 of them "the press is within the margin of the point" (the float difference is exact except across a power of two near 0), 4 "the page's maximum length"
  (item 73 (c)), 5 "the page's `getMagnetizedLength`" (item 61: the harness's Java unit already returns floats), 2 "fixed harness answer" (the stub's two bottom text corners are equal) and 1 "exact" (Sterbenz). The classes of the reviews: overflow, subnormals, NaN and signed zeros are in the EDGE pools (3.0E38, NaN, 1.0E-40, -0.0, 1.6777217E7,
  1.0E10); the origin and the scale extremes in the MAG pools (1E-3 to 1E5, scales 0.01 to 10); Java's int arithmetic in V4-T7-3; the computed allocation sizes of the region are the room and polyline lists and the arrays
  of points, all sized by an existing list (no negative capacity is reachable); the receivers that cover for each other are named (the compass' quantised direction and diameter, the two roundings of a halved sum). The
  inches are out of reach for the magnetised lengths (item 61) and the typed maximum (item 73 (c)): only the default lengths, which are pinned by three scenarios (522, 530, 539). Cost if wrong: a step a later review pins.
  **Fix round 1 (V4-T7-F2).** The review showed four of those "no witness found" lines false (a label within its text height of an axis, a room and a polyline corner at y = -0.8, an oblique side whose length
  overflows a float): five scenarios printed by OpenJDK 21 now pin six steps (541, 531, 540, 529 twice and the side length cast), and the reasons of the rest are corrected: the 13 "press within the margin" lines (and the Sterbenz one)
  say only that the near-axis search (AXIS pool, 1 493 scenarios, seed 601) did not reach them; the angle lines name the overflow search (OVF pool, 800 draws at 1E38, seed 611) and the angle searches. The task's ledger has
  six more pinned lines and six fewer unpinned. Cost if wrong: a step a later review pins.
  **Fix round 2 (V4-T7-F3).** The re-review pinned seven more lines with near-axis presses and overflowing differences, which the first near-axis and overflow pools had not produced: those pools put the item or the
  coordinates near an axis or at 1E38, where the steps take differences of a press and an item, and of two coordinates, which overflow only beyond 1.7E38. Final counts of the task7 block, measured on `float-steps.txt`: 214 pinned
  lines and 48 unpinned (264 lines in all; the report of fix round 1 said 71 and the block had 70, the reasons below are the corrected ones): 33 "searched (sweep r2 ...), no witness - not a proof", 4 the page's maximum length
  (item 73 (c)), 9 the page's minimum and magnetised lengths (item 61), 2 fixed harness answers.
- **V4-T7-5 (stage-1 cleanups, no defect).** The three JSweet sort closures (`list.sort((a, b) => comparator.compare(a, b))`), the four remove closures whose item is always in its list (`toggleItemSelection` after its contains
  test; the new wall of the wall drawing state, added to its list when made; the list of the other polylines of the polyline resize state, which Java writes and nothing reads, so a selected polyline the home does not hold would only drop an unread element) as `splice(indexOf(item), 1)`, the door's clone closure (`door.clone()`), the twelve signum closures (the bridge
  `Math.signum`: the closure answered 0 for a NaN where Java answers NaN; no gesture of the pools reaches a NaN there) and the two `/* equals */` closures of `getPathPoints` (`Arrays.equals`, Float.equals semantics; the
  1 800 double clicks inside walls of coordinates 0, -0.0 and 100, genpath.mjs, play the same with and without the change: no witness, so no defect number; getPathPoints is reached through the room detection and the walls drawn around a room) became their Java forms so that stage 1 does not leave their dead arms. The typing ratchet went 695, 689, 674. Cost if wrong: a list that does not hold its item
  would lose its last element instead of nothing (the proofs above).
- **V4-T7-6 (stage 1, as of fix round 1).** `PlanController.ts`: lines 19 378 of 19 378, functions 1 072 of 1 072, branches 3 699 of 3 830 covered, 63 set aside, 68 emitted, 0 open (`refactor:status --file`: stage 1). The first
  version of this ruling named 8 open branches as unreachable and said Java has the same dead operands: wrong. The five `&& basePlanLocked` sites are JSweet's rewrite of Java's `basePlanLocked &= !isItemPartOfBasePlan(x)`, which has no
  operand to leave unread (rewritten, V4-T7-F1); `:17418` is reached by `call w0.setArcExtent 0` on an existing scenario; `:3292` and `:7003` were operands of two JSweet dispatchers of private overloads that the first arm shadows
  (collapsed). Cost if wrong: none.
- **V4-T7-F1 (fix round 1, stage 1).** (i) The six `&&` sites (:5447 included) read `const part = isItemPartOfBasePlan(x); basePlanLocked = basePlanLocked && !part`, the call always made, and one scenario adds two walls, rooms, dimension lines,
  polylines and labels to a locked base plan. (ii) `isIntersectionEmpty(piece | wall)` and `getPath(float[][] | Area)` lose their dispatchers (typing ratchet 674 to 659): the core's callers named the overload already, the walls
  drawn around a room now name `getPath$float_A_A`, no page code calls them, and the harness resolves a `call c.isIntersectionEmpty ...` to the one mangled overload the arguments fit. (iii) The arc 0 on an existing scenario.
  Defect 547 came out of the same round's overflow pool (the diagonal of a room of two points reads `roomPoints [length - 3]`). Cost if wrong: a caller of a removed dispatcher in page code that no grep found.
- **V4-T7-F3 (fix round 2, the ledger).** One corrected sweep ran over every "no witness found" line of the whole ledger (Tasks 3, 6 and 7: 78 distinct step texts, 178 current steps): `sweep7.mjs` (seed 701, 3 000 scenarios whose
  press point itself is within 8 of an axis, whose coordinates are 1.7E38 to 3.4E38 so that differences and sums overflow, subnormal, or NaN), `fuzz6x.mjs` (Task 6's generator with every coordinate near an axis, seed 801, 1 500, and
  with the large, subnormal and NaN values, seed 811, 800) and `gen12x.mjs` (Task 3's generator with the base coordinate at 0, 3, -3, 1E-40, 1.8E38, 3.3E38, seed 901, 1 600), kept in `witness-search-task7.txt` with the step lister. It
  killed 37 steps, 9 of them not by the suite; 8 scenarios printed by OpenJDK 21 (green with and without the harness's Java unit) pin them, and the reviewer's eight (seven lines) are in too. The suite as it stands kills 84 of the 178 steps; the
  other 94 steps (67 ledger lines) are labelled "searched (sweep r2 ...), no witness - not a proof" and nothing else (the reasons that cited the first two pools, the Sterbenz one and the "within the margin" ones are gone). The code was Java's at every
  witness: no defect. Whole-ledger counts after the round: 251 unpinned lines (task7 48, task6 49, Task 3's 71, the rest Task 4 and 5), 859 pinned. Cost if wrong: a step a later review pins with a witness the sweep's generators do not draw.
- **V4-T7-F2 (fix round 1, minors).** M1: V4-T7-2 says what holds for the offset's sign. M2: the polyline resize state's list is kept as Java has it (unread). M3: no witness for `Arrays.equals` in `getPathPoints` (above). M4: DimensionLine.ts's
  branch count moved with the scenarios, not between identical runs: two `npm test` runs at one commit both match the record (112 files), and the record's history (109, 108, 109, 108, 109 at commits that each added scenarios) is the equal-count
  range merging of V8 on a changed scenario set; FORK 526's "flips between runs" is wrong on that point. M5: the halving comment names the subnormal. M6: a line in the harness comment on `call state.<method>` and JavaScript numbers.
- **V4-T7-7 (state-gesture list).** The six state-gesture divergences of Tasks 1 and 4 (`core-state-gestures.txt`) are all fixed (the room name and area by 533 and 536, the elevation dimension line by 525, the piece names
  by Task 6): the file and the test's `STATE_DIFFERENCES` are deleted; `divergences.txt` holds the three page-code divergences (items 72 and 73).
- **V4-T7-8 (item 6 for the region).** 14 arrows (`toRadians`, `toDegrees`) are in the region (22 in the file); they stay for stage 2 (V4-F), where each takes an OpenJDK witness or moves to `Math.toRadians` and
  `Math.toDegrees`. Cost if wrong: none.
- **V4-T7-9 (setter-to-setter list of the region).** `setNameXOffset/YOffset` and `setAreaXOffset/YOffset(getXOffset() + x - last)` (defects 510, 532, 535: the inner sum is rounded, the setter rounds the difference);
  `setElevationEnd(getElevationStart() + newHeight)` and `setElevationStart(newElevation)` (527, 528: the operands are floats); `setOffset(-signum * distance)` (524, V4-T7-2); `selectedRoom.setPoint(newX, newY, i)`,
  `newRoom.addPoint`, `newPolyline.setPoint` (the model rounds); `newDimensionLine.setXEnd/XStart(newX)` (the model rounds): none left unmatched.
- **V4-T7-N (no other mismatch).** Besides defects 521-546 the 16 pools (about 8 000 scenarios per round, plain, EDGE and MAG) found none that is not page code (inches, NaN printed as "NaN cm", item 61). Cost if wrong: a
  defect found later.

**Task 8 and 9.** The stage-2 leftovers of the region (the 14 arrows, the lazy statics, the field-default guards) were removed in Task 8 (below); `WallDrawingState`'s sort and remove idioms were gone at Task 7 (V4-T7-5).
Page code carried unchanged: items 61, 72, 73, 74.

### Rulings of viewcontroller plan 4, Task 8 (stage 2 of `PlanController`)

- **V4-T8-1 (Task 7's last minors).** The reviewer's witness for `PlanController.ts :15210` (an elevation end equal to the unit minimum 0.1: `fround(0.1f - 0.1f)` is 0, `fround(0.1f - 0.1)` is 1.4901161E-9, so Java fires no
  ELEVATION_START) is a scenario of scenarios.txt, printed by OpenJDK 21 (1 009 scenarios); the inner round's ledger line is pinned. The other `:15210` line (the outer difference) is relabelled: no witness, and the sweeps drew
  the elevation dimension lines only as `0 100`. `task7 :16201` and `task6 :12962` are relabelled "argued, not searched" (their reasons are arguments about a second rounding, not sweeps). `witness-search-task7.txt` says that
  sweep7's overflowing coordinates reached only the drawing modes. Measured on `float-steps.txt`: task7 block 215 pinned and 47 unpinned lines, whole ledger 860 pinned and 250 unpinned (the counts of V4-T7-F3, 214/48 and
  859/251, moved by the one line). Cost if wrong: a ledger line a later review pins with a witness the sweep's generators do not draw.

- **V4-T8-2 (item 6, V4-F: the 22 arrows; corrected in fix round 1).** The first sweep (`arrows8.mjs`, mulberry32, seed 8001) stood for S1 (every positive float from 0.008 to 40, 102 760 449; the negative ones by `neg.mjs`,
  0 differ) and S3 (28 000 001 integers), and found the typed angle of a wall, a dimension line, a room side and a polyline segment (defects 548 to 551, `sites8.mjs` seeds 8101 and 8102, -217 degrees on a segment from
  (1135.5991, 2013.5104) to (-2892.8777, 2961.561) ends at y -477.11874 in OpenJDK 21 and -477.1187 under the arrow). Its S2 (random directions) and S6 (random values and a grid) said "no witness" and were wrong: the
  review's exhaustive searches (`s2full.mjs`, `s6.mjs`) found witnesses for the atan2 tool tips of the wall, the dimension line, the room side and the polyline segment and for the typed arc extent, which 12a9974 had moved
  to the bridge without numbers. Defects 552 (wall tip), 553 (dimension line tip), 554 (room side tip), 555 (polyline segment tip) and 556 (typed arc extent) pin them with OpenJDK 21 scenarios, red at 12a9974's parent
  (`68a34ce`; 12a9974 is the fix). The `180 - toDegrees` calls of each class are the same idiom; no unit-vector pair with an axis-aligned previous vector reaches their 87 witness doubles (`s180.mjs`), so they have no scenario.
  Of the 22 arrows: 9 have witnesses (the 4 typed angles and the 4 tool tips and the arc extent of 548 to 556), 3 more (the `180 - toDegrees` sites) share their class's defect, and the 10 left on the bridge (the float tool tips of the arc, rotation, pitch and roll states, and `fround(toRadians(whole))` of 16487 and 17218) are exhaustive. S1's reason "the arrows
  are odd functions" was wrong for Math.round's ties; `neg.mjs` replaces it. The review's enumeration of every float pair within 256 ulps of a unit pair (22 895 703 pairs, none reaches a witness) shows the 180 sites have no witness whatever the previous vector, so that cost is nil.
- **V4-T8-3 (the mangled fields).** `__com_eteks_sweethome3d_viewcontroller_PlanController_home`, `_preferences`, `_viewFactory`, `_contentManager`, `_undoSupport` and `_addModelListeners` are `planHome`, `planPreferences`,
  `planViewFactory`, `planContentManager`, `planUndoSupport` and `addPlanModelListeners`. The plain names are FurnitureController's private fields and method: Java keeps two fields of one name apart, JavaScript does not (and
  FurnitureController's constructor calls `this.addModelListeners()`, which a plain name would turn into an override). Cost if wrong: stage 3 may fold the five fields into the superclass's (protected there), which removes the
  five names.
- **V4-T8-4 (the dispatchers).** All 13 chains of `invalid overload` are gone, none replaced by a type-test chain. A Java overload family takes the shape the Java gives it: `pressMouse` (three public shapes) and
  `createDimensionLine` (two protected shapes) are overload signatures over one chain on `arguments.length`; `addFurniture` is one signature with an optional `beforePiece`, and its magnetism binding runs for the one-argument
  shape only, as Java's override of `addFurniture(List)`; a public or protected shape with a private twin (`getSelectableItemAt`, `getSelectableItemsAt`, `selectAndShowItems`, `selectItems`, `addLevel`, `getWallAngleInDegrees`)
  is the plain method and the private twin keeps its mangled name (V4-T7-F1's convention, no dispatcher); private families (`computeIntersection`, `getDimensionLineBetweenPoints`, `postCreateRooms`, `postCreatePolylines`) keep
  every overload mangled. Callers renamed in the same commits: PlanController's own (by the arity of each call), `HomeController3D.ts` (`pressMouse`), `PlanControllerEdits.test.mjs` (the 8-float `computeIntersection`, the two
  two-argument `getWallAngleInDegrees` calls: values unchanged) and the harness (`overloadsOf` resolves a scenario's `call` to the mangled overload the arguments fit, through the prototype chain and the statics, else to the plain
  method; scenarios.txt unchanged). No page code names any of them. Cost if wrong: a JS caller of a private twin by its Java name (none exists).
- **V4-T8-5 (the field defaults).** The 649 `=== undefined` guards of the constructors: a field the constructor assigns at once (the early plain assignments `this.f = param;` before any other statement) loses its guard and has no
  initializer (303 sites); the others take the guard's default (null, 0 or false) as a field initializer (346). The guards protected a field a superclass constructor had set through an overridable call; no superclass of the
  file's classes (FurnitureController, LocalizedUndoableEdit, the states) does. Cost if wrong: a field overwritten by its default after a super constructor set it (the scenarios would show it: none does).
- **V4-T8-6 (the other idioms).** Method markers 734 to 0, numbered loops 7 to 0 (for-of), mangled fields 674 to 0, `<any>` 344 to 138 (the 138 left are `Array<any>`, `any` parameters and the casts tsc refuses: typing ratchet 659
  to 341), `Mode`'s lazy statics and `zz-static-init.ts` gone (V4-G; no page code changed: the page reads `PlanController.Mode.SELECTION`). 66 `$java_` names remain: the private overloads' mangled names, which stage 3 renames
  with their harness lookups. Cost if wrong: none.
- **V4-T8-7 (fix round 1, the minors).** Regions 1 to 4 left dispatch branches set aside until region 5 (the 13 chains could have gone first): a deviation from the brief, kept. `PointMagnetizedToClosestWallOrRoomPoint.__parent` is kept:
  Java's class is an inner class (`PlanController.java:9175`), so it has the outer reference. Dropping the `/*private*/` markers left every field public with no record of which were private in Java: Task 9 restores `private` from the Java
  when it types the file. `overloadsOf` (the harness) prefers a fitting mangled overload; a comment says no private twin has a public shape's arity today.
- **V4-T8-N (no other mismatch).** Besides defects 548 to 556, the stage-1 tests, unchanged, and the 1 018 scenarios found none.
- **Corrections to Task 8's commit messages (never amended).** `1955408` is region 3, not "regions 2-3"; `17f0959` counts 4 `computeIntersection` and 5 `getDimensionLineBetweenPoints` calls renamed (no `addLevel` call);
  `e05f5d5` says method markers 734 to 14 and 144 + 130 `<any>` casts: measured, markers 734 to 24 (the arrows' own 7 + 17) and `<any>` 344 to 138; `8df8428` says "no --allow-drop needed" and used it (lines 18 846 to 18 792).

**Task 8 results.** Leftovers of the record, per commit: 669 (lazyStatic 7, dispatchChain 13, fieldDefault 649) to 662 (Mode, `f77a2bf`), 553 (region 1, `b61fb14`), 527 (region 2, `17f0959`), 285 (region 3, `1955408`), 231 (region 4,
`8df8428`), 122 (region 5, `44bb7d3`), 0 (region 6, `bf9c484`); set aside dispatch 50 and overloadThrow 13 to 0. PlanController.ts at the end: stage 2 (`npm run refactor:status`), lines 18 547 of 18 547, functions 1 049 of
1 049, branches 3 526 of 3 594 and 68 emitted. Typing ratchet 659 to 341. Gates (npm test, `bin/check-build`, `npm run e2e`) at every commit. **For Task 9:** the file still holds 66 `$java_` names (private overloads), plain
`for(let index` loops, JSweet's `(s => { let a = []; ... })(n)` array allocations and `BigInt.asIntN(64, ...)` long arithmetic, 341 `any`, and the `__parent: any` of every nested class; run `bin/lib/strict-check.mjs` first.

### Rulings of viewcontroller plan 4, Task 9 (stage 3 of `PlanController.ts`)
- **V4-T9-1 (the 66 `$java_` names and the other mangled overloads).** All 17 mangled overload declarations go (the idiom gate counted 66 `$java_` occurrences, 60 of the 6 families plus the `float_A`, `com_` and `int_A` ones it does not count): the public shape
  keeps Java's name, the private twin takes `<name>With<Param>` (V3-T5-6, form 3): `selectAndShowItemsWithAllLevelsSelection`, `selectItemsWithAllLevelsSelection`, `getPathWithArea` (`getPath` is the `float[][]` shape),
  `computeIntersectionWithPoint1` (`computeIntersection` is the eight-float shape), `getDimensionLineBetweenPointsWithDistanceBetweenPointsSq`, `getSelectableItemAtWithIgnoreGroupsFurniture`,
  `getSelectableItemsAtWithStopAtFirstItem`, `isIntersectionEmptyWithPiece`, `getWallAngleInDegreesWithStartPointToEndPointDistance`, `addLevelWithSameElevation`, `postCreateRoomsWithRooms`, `postCreatePolylinesWithPolylines`. The harness's
  `overloadsOf` (matching by mangled type names) is replaced by a table keyed by method and arity (`PRIVATE_SHAPES`, plus the two shapes that share their arity), applied to the controller and its state only. Cost if wrong: a name.
- **V4-T9-2 (`any`: 341 to 0, the core has none).** `<T><any>x` casts are `x as T` (127: the downcasts of a selection the state's entry conditions fix; none is on a null path: a `ClassCastException` path is not a null path),
  JSweet's interface test (`item.constructor["__interfaces"].indexOf(...)`) is the `Objects.implementsInterface<T>` type guard (4 sites, which also drop the 4 `<Elevatable>` casts), `__parent: any` is `PlanController` (and the state that owns the
  anonymous class: `SelectionMoveState$0`, `SelectionState$0`, `WallDrawingState$0`), `preferences: any` is `UserPreferences`, `Array<any>` is `Array<Selectable>`, an editable property is a `string` and its value a `number | null`, the
  `containsAll` closure of `getSelectableItemAt...` is `selectedItems.every(... indexOf ...)` (identity, as the closure was). The class registrations `X["__class"] = ...` and `X["__interfaces"] = ...` (166 lines after the classes) are
  `public static readonly __class` / `__interfaces` inside each class, as plan 3's files have them. Declarations added (page code's types): `LengthFormat` (`getFormatWithUnit`, `getFormat`, `getAreaFormatWithUnit` answered `string` where
  LengthUnit.js answers a format), `LengthUnit.isMetric`, `UserPreferences.getNewRoomFloorColor`. Coverage fell by 1 line and 5 covered branches (the four interface tests and the closure lose their JSweet operand expansions; the totals fell with them,
  3 593 to 3 588): `--allow-drop`.
- **V4-T9-3 (`FurnitureController.isPieceOfFurniturePartOfBasePlan` is public).** Java's is `protected` and PlanController's states, inner classes, call it; a TypeScript namespace cannot (the V3-T4-8 precedent). Cost if wrong: a wider visibility.
- **V4-T9-4 (`PointMagnetizedToClosestWallOrRoomPoint.__parent`, minor 3 of Task 8's re-review).** Dropped: Java's outer reference is used only inside the constructor body (`magnetize`), which the `__parent` parameter serves; `magnetize` is private (Task 5's M3).
  Storing it would put a statement before the constructor's overload chain (`form2-without-chain`). Cost if wrong: none.
- **V4-T9-F1 (strict nulls; the controller's ruling, with its proof).**
  - *The contract.* Java's `setState` (`PlanController.java:291-304`) assigns `this.state` and calls `this.state.enter()` before anything else runs; the controller forwards an event (`:338-488`: `getMode`, `setMode`,
    `deleteSelection`, `escape`, `moveSelection`, `toggleMagnetism`, `setAlignmentActivated`, `setDuplicationActivated`, `setEditionActivated`, `updateEditableProperty`, `pressMouse`, `releaseMouse`, `moveMouse`, `zoom`) to `this.state`
    and to no other state; `exit()` is called on the current state; `isModificationState` and `isBasePlanModificationState` are asked of the old state before its `exit()` and of the new one after `enter()`. The core's `setState` runs in the same order
    (`PlanController.ts`, `setState`). One delegation, not an exception: `ControllerStateDecorator` forwards to the state it decorates, which its own `enter()` entered (`SelectionMoveState$0` decorates `getPanningState()`). `previousState` is read
    only by `stopDraggedItems` (P15). Exceptions found: none.
  - *Fields.* A field a state assigns in `enter()` or its constructor with a value that is never null, and that only its event methods read, is declared `name!: T` (69 fields, no `= null`); a field Java assigns null outside `exit()` (a new wall before
    the first click, a draggedItems after `stopDraggedItems`, the lazily made `planView`, the area caches, `state` before the constructor's `setState`) is `T | null` (61 fields), with Java's own `!= null` checks. The `this.f = null` lines of
    `exit()` (30 of them, for fields typed `!`) are removed: they only released references, no reader runs after `exit()` and `enter()` assigns the field again before any reader (every one is an unconditional statement of `enter()` or the
    constructor, checked by the tool that wrote the declarations). `PlanController.state` is `!` too: it is null only inside the constructor until its `setState` (its `!= null` test in `setState` stays).
  - *The `!` sites* (the other non-null assertions: 101 in all, with the 69 fields; a site not tagged `V4-T9-P<n>` is P0). Proofs from the Java, each cost-if-wrong a missed NullPointerException of the Java:
    P0 a getter called twice, tested `!= null` by the enclosing condition with nothing between (the Java calls the getter twice, so does the core). P1 an array Java filled before the read (`flipSelectedItems` gives every piece, group
    and room its row of text base offsets;  a piece has four points so `pieceSideWallPoints` was set by its loop). P2 a cache filled by the call just made (`getRoomPathsFromWalls` fills `insideWallsAreaCache`,
    `resetAreaCache` clears the caches together; the cache of the requested kind in `getWallsArea`). P3 `getClosestPath` answers null only for an empty list, and the area it comes from is not empty (the method returns null for an empty one just before). P4 `home.getSelectedLevel()` is non-null when
    a surrounding piece has a level: `getSurroundingFurniture` keeps a piece only when `isPieceOfFurnitureVisibleAtSelectedLevel` (`FurnitureController.java:1969-1976`), which for a level that is not null needs `level == selectedLevel` or
    `isAtLevel(selectedLevel)` (`HomePieceOfFurniture.java:1635-1647`, false for a null level), so a null selected level excludes it. P5 a `HomeShelfUnit` never holds null shelf elevations (`CatalogShelfUnit.java:94-96` gives the empty array, its
    constructor from a `ShelfUnit` copies them, `setShelfElevations(null)` throws on its own argument). P6 values assigned together (`referencePiece`, `referencePiecePoints`, `intersectionWithReferencePieceArea`; `intersectedShelfUnit` before `largestShelfPoints`).
    P7 an Area's path iterator starts each subpath with SEG_MOVETO, which sets `roomPath` and `previousRoomPoint`. P8 `groupFurniture*` are assigned in the constructor when the piece is a group, the only case `undo` reads them. P9 `SelectionMoveState` is
    entered by `SelectionState.pressMouse` only when `getSelectableItemAt(x, y)` finds something at the pressed point, which `getSelectableItemAt(x, y, false)` also finds. P10 `PanningState`'s two Integers are set together (the test is on x).
    P11 (withdrawn in fix round 1: `startDraggedItems` twice then `stopDraggedItems` re-enters the drag and drop state from itself with `draggedItems` null, so `enter()` and the next `moveMouse` throw Java's NullPointerException, now explicit with a scenario; no `!` is left on `draggedItems`). P12 `planView` is set by `getView()`, which the constructor's first `setState` (selection `enter()`) calls. P13 a state's new wall, room, polyline, dimension line
    or last wall at a site that follows its creation in the same step, or that only a creating step reaches (21 sites; **the weakest class: the review should challenge each**). P14 `createNextWall` runs with `wallEndAtStart` or `wallStartAtStart` set:
    `endWallCreation` sets `wallEndAtStart` (`endWallCreation`) and `setEditionActivated` takes the branch only when one of the three is set. P15 `previousState` is the state `setState` left when it entered the drag and drop state: non-null because that call comes after the constructor's first `setState` (when the drag starts over the drag and drop state itself, it is that state).
    P16 `walls[0]` is set when `walls[1]` is: the loop sets it first, and the sort throws on a null `walls[0]` before `walls[1]` is read.
  - *Evidence beyond reading.* A scratch build that turned each of the 101 `!` into a function throwing on null ran the 2 140 viewcontroller tests (1 101 of them the PlanController scenarios): no site was hit. That is sampling, not proof; the proofs above are.
  - *Reachable null paths, now explicit throws with OpenJDK 21's message and a scenario on `exactMessages` (Java's output in the fixture):* `PlanController$0.compare` `this.val$walls[0]` (the existing scenario "joining with no free wall in the selection ..."); `toggleSelectedLevelViewability`
    and `setSelectedLevelOnlyViewable` (`Level.isViewable()` because `selectedLevel`); `addLevelAtSameElevation` (`Level.getElevation()` because `referencedLevel`); `getPieceOfFurnitureNameAt` and `getPieceOfFurnitureRotatedNameAt` (`String.trim()` because the return value of
    `HomePieceOfFurniture.getName()`, the helper `trimPieceName`); `deleteSelectedLevel` with no level selected posts its edit, and its undo throws `Level.getElevationIndex()` because `level` inside `Home.addLevel`, now an explicit throw there (`Home.addLevel` and
    `Home.deleteLevel` take null; the latter answers as Java's `indexOf(null)`); `setAllLevelsViewable` with no level selected keeps null as the level to select back (a scenario, no throw). The other items of the brief: `JavaString.trim(null)` is the helper above;
    `computeRoomPointsAt`'s fourth-point index is an `ArrayIndexOutOfBoundsException`, not a null path, and stays carried (V4-T3-8); the selected-level unboxing of `adjustPieceOfFurnitureElevation` is P4. `Float.unbox` replaces the one boxed `Float` unboxing (`remainingLevelElevation`).
  - *Types Java's callers need:* `PlanView.getTextBounds(text: string | null, ...)` (a label whose text is null reaches the view), `PlanView.setDimensionLinesFeedback(... | null)`, `Home.deleteLevel` and `Home.addLevel` (above), and the undo edits' level and levels
    fields and parameters as Java's nullable `Level` / `Level[]`.
- **V4-T9-F2 (visibility, idioms).** The 76 members the Java makes `private` and that nothing outside the class body reads are `private`; the 71 that the namespace's state classes or the undo edits read stay public with the doc line
  "Private in Java, public here: the state classes of the namespace call it." (the regex of the tool is `.name` anywhere in the namespace, so a few are documented that only share a name with a member of a state: harmless). The 98 index loops of Java's for-each
  are `for (const x of xs)` (`let` where the body assigns the variable), JSweet's array allocations are `PlanController.newArray(length, default)` (Java's `new T[n]`, null or 0) or `[]` filled by index where the loop fills every element, the two `disjoint`
  closures are `every(... indexOf ... < 0)`. The `planHome`/`planPreferences`/... fields stay (V4-T8-3). Cost if wrong: a name.
- **V4-T9-F3 (fix round 1: the last JSweet idioms; the gate).** PlanController.ts was the only strict-listed file of the 111 that held them (counts at 2231db4: 57 `{{ ... };}` loop bodies, 50 `{ let array = xs; for (const x of array) { { ... } } }` wrappers, 7
  `((l1, l2) => l1.push.apply(l1, l2))(a, b)` calls, 149 `x != null && x instanceof T` arms, one `new Number(...).valueOf()`, 32 `= ([])`). They are Java's form now: `for (...) { ... }`, `for (const x of xs) { ... }`, a for-of that pushes (the core has no list helper to reuse;
  `push(...b)` compiles to the same `push.apply`, which the engine's argument limit caps), `x instanceof T` (Java's instanceof is false for null), the number itself, `[]`. `bin/lib/strict-check.mjs` knows five more idioms (doubled loop braces,
  `let array<n> = `, `push.apply`, `new Number(`, a null test before `instanceof` on the same expression), tested both ways in `tests/unit/strict-check.test.mjs`; run over all 111 listed files they find none, and none of the patterns matches legitimate code
  of the core (`push.apply` and `new Number(` are nowhere else). Coverage fell with the dropped operands (fa1506e, `--allow-drop`: lines 18 338 to 18 151, covered branches 3 507/3 575 to 3 498/3 566; the commit message omits the figures).
  Fix round 2 adds a sixth pattern case: the dead null guard on a zero-argument call (`a.get() != null && a.get() instanceof T`), one site of PlanController.
- **V4-T9-F4 (fix round 1, the minors).** `wallEndAtStart` and `oldArcExtent` are plain nullable fields (`= null`); `WallDrawingState.exit()` sets `wallEndAtStart` to null again (the ruling's removal of exit nulls is for the fields typed `!`).
  `selectionListener`, `xLastMouseMove`, `yLastMouseMove` and `getLevels` are `private`; `state` stays public for the harness and says so; `trimPieceName` is `private static`; `PlanController.newArray` stays public (ResizedPieceOfFurniture calls it) and differs from
  FurnitureController's `new Array<T>(n)` on purpose: it holds Java's null or 0, not holes. `Home.deleteLevel` returns at once for null. `state!` is undefined, not null, until the constructor's `setState`, and `previousState` then holds undefined: every test of it is `!= null`.
  **Twin families (docs/AUDIT.md, form 1):** Java's `PlanController` has no String/enum twin pair (its public methods with a `String`, `Property`, `Mode` or `EditableProperty` first parameter, `PlanController.java:323-426` and `:3855`, are single shapes), so nothing was owed and AUDIT.md is unchanged.
- **V4-T9-F5 (fix round 2: the controller style, V3-FR-4).** PlanController.ts follows HomeController, FurnitureController and HomeFurnitureController: the typed `{...}` of `@param` and `@return` tags gone (a tag with prose keeps it, one with nothing left is dropped: 1 125 `@param`,
  265 `@return` typed tags before), the 150 `@private` tags gone (the "Private in Java, public here" note stays where a member had to stay public), the empty doc blocks gone, `) {`, `x as T` for the 82 `<T>x` casts, the `as T` casts that an `instanceof` or the
  expression's own type already made redundant (162, found with the type checker: the cast's type and the expression's type assignable both ways), the double and the superfluous parentheses, braces on the 13 `if (...) for (` lines, and the three `{ const comparator = ...; xs.sort(...) }`
  blocks as two statements. No behaviour change: the coverage record fell with `--allow-drop` (lines 18 151 to 15 134, comments count; covered branches 3 498/3 566 to 3 497/3 565, the dead guard on a call), `sh3djs/dist` differs only by the removed dead guard and the unwrapped comparator blocks, every scenario line is as before. Item 70 (`model/` and `io/` keep their typed tags) is unchanged. Cost if wrong: none.
- **V4-T9-N (no other mismatch).** No new defect: every scenario of the stage-1 fixture prints the same lines (java-output.txt only gained the 6 scenarios of V4-T9-F1), and the typing work found no Java behaviour the core lacked.

### Rulings of the final review fix wave of plan 4 (V4-FR)

The final whole-branch review (`.superpowers/sdd/2026-12-04-viewcontroller-batch4/final-review.md`, ready to merge "with fixes": 3 Important, 6 Minor) was fixed in one wave of six commits (076a71a to fe31aab, in
`git log`). Each is "what, why, cost if wrong".

- **V4-FR-1 (fix all of it in one wave).** The three Important issues and the Minors the review marked "fix now" were fixed together, each in its own commit: I1 (`Math.roundToLongAsInt`, 076a71a), I2 (the asList and
  parenthesised-copy gate and its rewrite of PlanController, 17bd3e4), the harness gaps M6 (f0df2ba), I3 (defects 557 and 558, 2796400 and 9bab3eb), and M1, M3, M4 and M5 (fe31aab). Cost if wrong: six commits to
  revert separately; none changes a stage-1 expected line.
- **V4-FR-2 (item 76: `Objects.checkArrayIndex` now, as a ruling).** No witness exists (11 000 scenes did not reach it), so no defect number; V4-T2-F1 keeps Java's semantics at every step whether or not a witness is known,
  and defect 520 did the same for the shape's first point. The check adds no branch to the file. Cost: none; a later witness only adds a scenario to the `exactMessages` list.
- **V4-FR-3 (the `Wall` int-to-float widening above 2^24 steps: first recorded, then overruled by V4-FR-8).** The review's alternative (fix, or carry). A fix needs an OpenJDK witness through the real class, and Java's own
  `getPoints` cannot produce one in any time worth waiting (the middle insertions are quadratic; item 77, since deleted). Carried as item 77 with the measurement. Cost: a wall of 1e14 cm keeps its core steps; nothing the
  editor draws reaches it.
- **V4-FR-4 (one bridge for Java's `(int)Math.round(double)`).** `Math.roundToLongAsInt` in `core.js` (Number arithmetic, no BigInt: the low 32 bits of the long, `Math.round(value) | 0` between the saturations),
  used by the 8 PlanController sites, the 3 ObserverCameraController callers and `HomeFurnitureController.degreesOf` (`(bridge + 360 | 0) % 360`). A BigInt form was tried first and broke the HomeFurnitureController
  test that removes `BigInt` from a page to make `Float.parseFloat` fail; the BigInt-free bridge leaves that test unchanged. The two private helpers (defects 351 and 427) are gone and their tests pass unchanged.
  Cost: the coverage record of two files fell by the removed, fully covered lines (`--allow-drop`, measured).
- **V4-FR-5 (the harness: `i32:`, `e:` refused, `index=` in the level state).** The harness takes an int above 2^24 as `i32:<n>`; an enumeration constant the enumeration lacks stops the run (Java's
  `Enum.valueOf` does); the level's `LV` state line ends with ` index=<n>` only outside 0 to 65535, so no older expected line changed. Cost: scenarios written before may not name an unknown constant; none did.
- **V4-FR-6 (defect 558 with 557).** 557's fix showed `Home`'s comparator wraps in Java (`Integer.MIN_VALUE` sorts after `Integer.MAX_VALUE`), and `HomePieceOfFurniture`'s private level comparator has the
  same idiom; one defect per class: 557 `Home` (the sum and the comparator), 558 `HomePieceOfFurniture` (not on PlanController's paths: the furniture table's level sort). Cost: none.
- **V4-FR-7 (M5 in the comment, not item 74).** `PlanComponent.convertXModelToScreen`'s comment now says "within the int range" and that Java saturates and wraps beyond it; page code, no behaviour change.
- **V4-FR-8 (the `Wall` widening applied without a scenario).** The controller ruled that Java's float semantics hold at every step, witness or not (V4-T2-F1), and that no red scenario is needed for a step no input can
  show (V4-T3-C1): `Wall.getUnjoinedShapePoints` now writes `Math.fround(angleStepCount)` and `Math.fround(i)` where Java widens the int to float (`Wall.java:971-989`). Item 77 is deleted; nothing else refers to it. Cost:
  none for any wall a plan can hold (the change shows only above 2^24 steps, a wall of about 1e14 cm).
- **V4-FR-9 (the residual minor, parked into the audit pass).** The final re-review's one new minor, the stale closing figures ("1025 scenarios", items 76 and 52 listed as left, at `CLAUDE.md`
  and in this file's close of plan 4), was not given a second fix wave (process: a re-review that finds only documents ends the wave); it was corrected as the first commit of the audit pass
  (1026 scenarios, measured as the test reads `scenarios.txt`; items 44, 52 and 76 closed). Cost: stale figures between the two commits.

## The audit pass

The pass after the viewcontroller wave (`docs/superpowers/plans/`, workspace `.superpowers/sdd/2026-12-07-audit-pass/`); its rulings, by task.

**The pass in short** (2026-12-07 to 2026-12-08; plan commit 4d47ed8 to 62e3103, 41 commits; every figure below measured on 2026-12-08 at 62e3103, or at 4d47ed8 for the "at the start" ones, from the tree, git, `npm test`, `tsc` and `npm run refactor:status`). The viewcontroller wave left a core with no `any`, but not a
finished one: the carry list still held the core's own items (21, 42, 53, 57, 68, 70), the closing figures of plan 4 were stale, and nobody had read the 62 000 lines as one program. Six tasks: 1, the docs and ledgers (V4-FR-9's stale figures, every
ruling of the four viewcontroller ledgers checked against this file: 1026 scenarios, the missing rulings written; Task 1's review found four Important issues, all about where the rulings sat or were missing, fixed in one round); 2, the model float sweep (item 42,
AP-B); 3, bridges, tooling and test debts (items 57, 21, 53, 68); 4, the style pass of `model/` and `io/` (item 70); 5, an independent review of the whole core by three opus reviewers (AP-T5-1), a fix wave in four batches, a fix round and two re-reviews; 6, these documents.
Tasks 1 to 4 were each reviewed once or twice and fixed until clean (Tasks 1 and 2 after one fix round, Tasks 3 and 4 clean the first time); the review of Task 5 is its own account below.

- **Defects 559-564 (6; 16-564 with Step 1d, the io wave and the viewcontroller wave: 549 in all; `docs/FORK.md`, each index row's `git log --grep` finds exactly its commit).** The model sweep found three classes unrounded: `Compass.GeographicPoint`'s constructor (559; no result shows
  today), `BackgroundImage.getScale` (560, which undoes P3-C for that method, AP-T2-6) and the two `HomeFurnitureGroup` constructors with a `float angle` (561); the independent review found three more: `HomePieceOfFurniture.setShininess` took -0 for 0 (562, Java compares the two `Float`s by their bits),
  `PlanController.computeIntersection` and eight more float methods left the round to their callers (563), and `PlanController.flipItem`'s float array of text base offsets (564). Six defects of the 265 float members of the model the sweep checked (214 tests, `model-float-parameters.test.mjs`); the review's Java-fidelity
  samples over OpenJDK runs found no other mismatch (reviewer B: 0 over its runs). The fix round also repaired a regression of the fix wave itself (the identity shortcut of four `equals` sites, AP-T5-2: not a numbered defect, found by re-review 1 and fixed before release).
- **The review (Task 5):** 0 Critical, 19 Important and 41 minor findings in the first reading (A, `model/` and `io/`: 9 and 20; B, `viewcontroller/` without `PlanController`, and `core.js`: 4 and 10; C, `PlanController`, the declaration file and the closing documents: 6 and 11), 2 Important and 6 minor in re-review 1
  (the identity shortcut, 14 JSweet-renamed `PlanController` overloads that the visibility pass missed), and 0 Important and 2 minor in re-review 2 (the two documentary minors this task fixed: AP-T5-10 (8) says 6 sites, not 7, and AP-T5-11 (c) records that e84925d's "emitted JavaScript unchanged" was one line off).
- **Bridges added, copies removed (Tasks 3 and 5).** `core.js` has one factory for its Java exceptions, `javaException` (six copies of twelve lines and two unused bridges, `NullPointerException` and `InternalError`, gone: 12 exception bridges at 7405179, 10 now; every one is an `Error` with `__classes`, item 57), and one bridge each for the ideas
  the core wrote several times: `Objects.equals` (Java's `equals` dispatch written 7 ways), `Float.equals` (float equality written 4 ways, `Object.is` on 87 lines of 12 files), `Arrays.deepCopy`, `Float.copyOf` and `Float.copyOf2D`, `Float.parseNumber` with the double instance `Double.parseDouble` (a second parser of about 60 lines in `Home` gone),
  `Objects.requireTarget` (51 inline helpful-`NullPointerException` blocks and two helpers), `Objects.getClassName`, `HomeObject.toPositiveAngle` (three private copies) and `CatalogPieceOfFurniture.copyOrEmpty`; `core.js` is 4068 lines (4033 at 4d47ed8: the bridges are larger than the copies they replace in that file, the core's TypeScript is 1539 lines shorter).
  Expected values: `tests/unit/fixtures/float/equals.txt` and `double-parse.txt` printed by OpenJDK 21 (the parser's 809 texts).
- **Dead code removed.** `Compass`'s table of 603 zone ids (read only for the default zone, `"UTC"`: AP-T5-6; `Compass.ts` 1004 lines at 4d47ed8, 351 now), the five always-true `propertyChangeSupport != null` guards, `TexturesCatalog.NULL_LISTENER`, `HomeMaterial.floatOf`, the unread `__parent` fields (2) and the 13 duplicated in subclasses,
  the unused members of `core.js`, `Object.is` and the 3D block and unread classes of the declaration file. 11 anonymous `PlanController` classes that extended nothing are closures.
- **One style (Task 4 and the batches of Task 5).** Task 4 (item 70) removed from `model/` and `io/` 224 typed `@param` and 20 typed `@return` tags, 24 `@private` tags, 8 empty doc blocks and 50 `<T>expr` casts (AP-T4-1: `sh3djs/dist` byte-identical, tsc's output without comments identical line for line); Task 5 carried it to the whole core:
  one class registration written in the class body (276 classes `__class`, 140 `__interfaces`: AP-T5-7), a return type on every method, the inferred local (578 annotations gone outside `PlanController`, 1010 in it), `T[]` for `Array<T>` (209 sites in the batch of `PlanController`), double quotes, `!==` for `!(a === b)`, loose `== null`, `public constructor`, keywords spaced before their parenthesis,
  and no typed tag, `@class`, `@extends`, `@enum` or `@property {T}` (170 of the last) anywhere. **The gate now refuses it** (`bin/lib/strict-check.mjs`, over all 111 files, `PlanController` without exemption, tested both ways in `tests/unit/strict-check.test.mjs`): the idiom table (typed tags in every spelling, `@class`/`@extends`/`@enum`/`@property`/`@type`/`@typedef`, `@private`,
  a keyword without a space, trailing whitespace, the bracket `__interfaces` assignment, a static field without `readonly`, an empty `__interfaces`) and `styleProblems`, which the checker judges (a method without a return type, `Array<T>`, an annotation the initializer already has, a truthiness test of a nullable, `!(a === b)`, `=== null`, a single-quoted string without a double quote, a parameter property and more).
- **`PlanController`:** its members are `private` or `protected` as Java's (AP-T5-13: 181 members stay public because another class of the file or `HomeController` calls them, each with the one note `Private|Protected in Java, public here: other classes call it.`; TypeScript cannot say Java's nested-class access), 14 private `getToolTipFeedbackText(float ...)` overloads and `flipItem` round their floats at entry (AP-T5-16),
  and the file is 14942 lines (15137 at 4d47ed8, 19140 at the wave's start), 0 `any`.
- **The declaration file** `sh3djs/src/core/types/sweethome3djs.d.ts` declares only what the core reads, typed (AP-T5-17): 1127 lines (1910 at 4d47ed8), and `tsc --strict` reports **0 errors in the whole core** (84 at 4d47ed8, all in that file; `npx tsc --strict --noEmit -p sh3djs/tsconfig.core.json`).
- **Signature audit** (`npm run audit:signatures`, no change when run on 62e3103): 3357 members, 476 of 476 wave-1 entries tested, 0 awaiting, 43 exempt, 62 unverified calls all resolved, 0 live defects; `callsMatched` 2051 (2572 at 4d47ed8: the removed copies, the closures and the folded bridge calls made fewer calls to check), the rest of the summary unchanged.
- **Test debts (Task 3).** Item 53: `LevelController`'s undo and redo scenarios print the model's own events (`M` lines) and `ObserverCameraController` gains one scenario; item 68 (a)-(d): the hash tests of the float classes compare what OpenJDK 21 printed, the `DLC fresh` scenarios set up with public setters only, `putAll`'s doubling and the exact exception
  of every `FurnitureController` scenario; item 21: `bin/lib/java-signatures.mjs` follows an alias of an alias to a tuple and stops at a circular one (a test with a timeout).

Final numbers (2026-12-08, measured at 62e3103 unless said otherwise): defects 559-564 fixed (6; 16-564, 549 in all); the whole core **0 `any`**, 0 `@ts-expect-error` (`sh3djs/typing-debt.json`), **0 `tsc --strict` errors** (84); the strict list 113 lines of `sh3djs/strict-files.json` holding 111 files, which is every model (62), io (4) and viewcontroller (45) file,
`refactor:status`: **111 of 111 at stage 3**, none set aside, no leftover, emitted branches superReturn 130 and namespaceMerge 37 in the coverage record (129 and 41 at 4d47ed8; `viewcontroller/` 107 and 25); the coverage record (`tests/unit/core/coverage.json`, exact): lines 56730 of 56730, functions 3646 of 3646, branches 11576 of 11743 and 167 emitted
(58235 of 58235, 3682 of 3682, 11819 of 11989 at 4d47ed8; the lines count comment lines, so the style pass lowered them); the core's TypeScript (`types/` apart) `model/` 17208 lines, `io/` 3416, `viewcontroller/` 36106 (18003, 3580 and 36686 at 4d47ed8); **4030 unit tests** (`npm test`; 3777 at 4d47ed8, the close of plan 4, 253 more: the sweep's table and its pending-set
tests, the bridges' tests and fixtures, the gate's tests, the scenarios' model events, the red-first tests of 562-564); `npm run e2e` 11 tests in 2 files; the plan-controller fixture 1026 scenarios (unchanged).
Items 21, 42, 53, 57, 68 and 70 closed, the closing figures of plan 4 corrected (Task 1). What changed in behaviour: the three model classes of the sweep and `HomePieceOfFurniture.setShininess` take Java's floats and Java's `Float.equals`; `PlanController.computeIntersection`, `flipItem` and the float tool-tip methods round at entry;
a null listener given to `TexturesCatalog` throws Java's message (AP-T5-4); the bridged exceptions are `Error`s with an empty `message` where none was given (AP-T3-2); the core's `Double.parseDouble` is one parser. Nothing else: Task 4's pass and the style batches changed no behaviour, and the one emitted-JavaScript change of each of the batches is stated in its ruling.

**Commits whose trailer says Sonnet.** `git log --grep "Co-Authored-By: Claude Sonnet" 4d47ed8..HEAD` finds 7 of the 41 commits: the seven commits of batch 3 (`f04b82e`, `7c12626`, `5f9ca4b`, `e46b662`, `b0b103b`, `3ed3108`, `b16deed`: the implementer wrote its own trailer), against the plan's rule (every message ends with the Opus trailer, as plan 4's 175 did). The trailer is the plan's rule, not a record of the model that wrote
the commit (Tasks 1 to 5 ran on Sonnet implementers and Opus reviewers); a commit message cannot be amended, so the discrepancy is recorded here.

**What it left** is the carry list below: page code (items 12, 13, 15-19, 25, 26, 28, 29, 33, 34, 39, 40, 43, 45, 60, 61, 72-74; item 65 was closed by plan 1 of the page-code wave), vendored libraries (35, 63, 66), item 67 (a Java identity hash's order, which a JS edition cannot reproduce: AP-A), and Steps 2 (the security and logins study, the host backend, typed JS) and 3 (a custom interface).

### Rulings of the audit pass

**Task 2 (the model sweep, item 42; AP-T2).** Made running the sweep. Each line: what was decided; why; the cost if it was wrong.

- **AP-T2-1 (the table is keyed by Java line and checked against the inventory).** `model-float-parameters.test.mjs` names each member as `Class:<line of its Java declaration>`, and its first test compares that set with
  the members of `tests/unit/core/java-signatures.json` whose id holds `float` or `java.lang.Float` (265, of which 48 are the `Catalog*` and `Selectable` members of AP-T2-2), so a member the inventory gains, or a line that moves, fails the test. Constructors and
  setters are checked by their getters; the hit tests, `move`, `addPoint`, `setPoint` and `scale` by running the call with the doubles and with their floats and comparing the result and the state, ten argument lists each: Java converts
  the argument at the call, so the call with the float is Java's call. Cost if wrong: a twin whose ten lists never cross a rounding edge passes a method that does not round (the hit tests keep the witnesses of item 24: defects 484-491 at the entry of the queries, 210-217 for `intersectsRectangle`'s rectangle, 100-103 and 140-141 for the margin squares, 290 for `HomeFurnitureGroup.scale`; the `move` entries of `Wall`, `DimensionLine` and `Polyline` start from ends where `x + dx` and `x + (float)dx` round differently, and fail when the rounding of `dx` is removed).
- **AP-T2-2 (the `Catalog*` family is cited, not re-driven).** The 24 constructor shapes of `CatalogDoorOrWindow` (9), `CatalogLight` (7) and `CatalogPieceOfFurniture` (8) that upstream's adapter erased have no TypeScript shape; the 21 kept ones end in the
  one constructor of `CatalogPieceOfFurniture`, which rounds every float (defects 333-336, whose tests the table's first test checks by name); `Selectable`'s three abstract methods are implemented by the classes the table drives. Cost if wrong: a kept shape
  that stopped delegating is seen only through the shapes those tests call.
- **AP-T2-3 (defect 559 is fixed although no result shows).** `Compass.GeographicPoint` is private in Java and the core reads one point of it, whose radians cast to the same float either way (measured). Fixed because the field is a float in Java and the
  user's standing preference is one idiom; the cost is one `Math.fround` per coordinate of a table built once.
- **AP-T2-4 (what the inventory does not list is out of the sweep).** Private members are not in the inventory (a private overload counts for its dispatcher only), and the one package-private member with a float array, `CatalogPieceOfFurniture.deepClone(float[][])`
  (`CatalogPieceOfFurniture.java:1019-1025`), is what the constructor's clone of the rotation calls (V1-T7-1, defect 333's test). A private method that takes a float from a public one gets a float from it. Cost if wrong: a private helper called from a
  second path with a double.
- **AP-T2-5 (the first commit's pending set).** The table was committed with its three red entries held in a `PENDING` set and each fix commit took its entry out, so every commit passed every gate while each defect kept a test that was red before its fix; the
  last fix removed the set. The entries were skipped, not run as expected failures, so no commit shows them red; the red was observed before each fix and is not in the history (a commit cannot be changed). Cost: none left in the tree.
- **AP-T2-6 (`BackgroundImage.getScale` undoes P3-C for that method, and `Baseboard` keeps upstream's swap).** P3-C kept the double quotient because no controller called it; the sweep's rule (V4-T2-F1: Java's float semantics at entry, witness or not) overrides it
  for a method with a float parameter and a float result, and its callers are page code (defect 560). The public `Baseboard(float thickness, float height, ...)` still passes `(height, thickness)` to the private constructor, as upstream's Java does (`Baseboard.java:47-49`):
  the table reads the first double with `getHeight`. Cost if wrong: a page that relied on the double scale now gets the float.
- **AP-T2-7 (c35dc5f's counts).** The message of the closing docs commit `c35dc5f` gives `REFACTOR.md` as 11 insertions and 9 deletions in item 42 plus 24 for the rulings; the measured diff is 34 insertions and 10 deletions (`FORK.md` 2 and 1). A commit is never amended; these are the true figures. The message of `7405179` says "four floats" for the `intersectsRectangle` checks of Wall, DimensionLine and Polyline; only one side of each check passes floats (the rectangle's, or the shape's), as the table's twins do.

**Task 3 (bridges, tooling and test debts, items 57, 21, 53, 68; AP-T3).** Made running the task.

- **AP-T3-1 (one factory, not six more copies; `NullPointerException` and `InternalError` removed).** The six Error bridges of `core.js` were six copies of
  the same twelve lines (12 bridges at 7405179, 10 now: measured by `git show 7405179:sh3djs/src/core.js`); the four plain functions that remained after the two removals (`IllegalArgumentException`, `IllegalStateException`, `UnsupportedOperationException`, `ParseException`) would
  have been four more. `javaException(name, javaClass, superclasses, init)` makes every bridge (the bridge is named, so `constructor.name` holds, and a null message
  stays null as the plain bridges kept it). `NullPointerException` and `InternalError` were declared and bridged but nothing in the core, the page code or the
  tests but one test of the cause of a `RecorderException` ever made one (a Java NullPointerException is a `TypeError`, `docs/TESTING.md`): removed with their
  declarations and the `Throwable` alias (`RecorderException`'s cause is an `Error`). Cost if wrong: a page that reaches for either global; none in the repository.
- **AP-T3-2 (the shape changed, nothing else).** A bridge without a message had `message` undefined and now has Error's empty one (like `NoSuchElementException`
  already); `IllegalHomonymException` takes its prototype back from the Error `super(...)` returns, as `RecorderException` does, and lists its own Java class after
  Throwable. The scenario tests' `X (IllegalArgumentException|IllegalStateException)` and `X UnsupportedOperationException` mappings are gone: the tracer reads
  `__classes[1]`. The hierarchy of the four classes is pinned against OpenJDK 21 (`tests/unit/fixtures/exceptions/classes.txt`).
  `java-signatures.json` is unchanged. Cost if wrong: a caller that tested `e.message === undefined`; none exists.
- **AP-T3-3 (the walk stops at the first repeated reference).** `type A = A` and `A = B, B = A` are TypeScript errors of their own, which the compiler reports;
  the audit only has to return. Such a chain reads as no tuple (no `tuple overload` diagnostic, the same as any alias that is no tuple type at all and whose
  checked type is no tuple). Cost if wrong: a circular alias in the core would be reported by `tsc` and not by the audit; the typecheck gate catches it.
- **AP-T3-4 (item 53: what was missing was `LevelController`'s, and one scenario of `ObserverCameraController`'s).** `CompassController` and `Home3DAttributesController`
  undo and redo scenarios print the model's events since plan 2 (`H`, the compass's and the environment's), and `ObserverCameraController` has no undo in Java
  (`ObserverCameraController.java:409`, "Apply modification with no undo"): its `H` and `N` lines are its events. `LevelController`'s scenarios printed the home's
  state (`H`) only; five of them (`LC modify`, `... elevation index`, `... viewable`, `... viewable with a null item`, `... all levels visible`) print `M` lines from the
  Java probe: each level's property events, `M home <property>` and `M selection <items>` (74 lines in the fixture). Each ordering was reverted in the controller and the file run: the
  floor thickness and height writes swapped (red in the new fixture; green before it: the measured proof the lines pin something), the selection and viewable
  writes, the two updates of `undoModifyLevel`, the compass's X and Y, latitude and longitude, the environment's sky colour and texture, light colour and alpha,
  the camera's yaw and pitch: each red. The one that stayed green, the camera's field of view against the environment's flag in `modifyObserverCamera`, was never
  both in one modify: the scenario "modify the camera and the flag together" (14 fixture lines) now makes both fire, and the swap turns it red. Cost if wrong: an
  event order of the Level or Home classes themselves that Java fires differently is now pinned by these lines against OpenJDK's output, not assumed.
- **AP-T3-5 (item 68 (a): what is Java's arithmetic in plan 3's float classes, and what is only a rounding).** Of defects 397-407's classes the hash of `BoxBounds`, `Transformation`,
  `HomeTexture` and `HomeMaterial` and the quotient of `BackgroundImage.getScale` read the floats in Java's own arithmetic; their expected values are now OpenJDK 21's, for the
  Java float literals of each test's doubles (9 hashes, 5 scales; the hash of a `HomeMaterial` with no texture, whose `URLContent` image cannot be hashed by Java for a
  `test://` URL). The other classes (`HomePrint`, `LightSource`, `CatalogTexture`, `HomeShelfUnit`, `Home(float)`, `HomePieceOfFurniture.setModelRotation`) only store or compare
  the float: their expected value is `Math.fround` of the input, which is what Java's float literal is, and the `model-float-parameters` table of AP-T2-1 checks each against the call made
  with the floats. Cost if wrong: a class of that second list with arithmetic in a path no test calls.
- **AP-T3-6 (item 68 (b): the public set-up of the `DLC fresh` scenarios, and `getVideoHeight` called).** The coordinates of a pair are left apart with public setters only: the first
  is set where it does not carry the other end along (PLAN for x and y, ELEVATION for the elevations) while a coordinate of the other axis is null (so the distance is null and
  `setOrientation` moves no end), then the coordinate is given back, which derives the distance from the pair; the other end's public setter then hands it the box it just set
  (`DimensionLineController.java:330-336`...). The scenario is observable through the distance only (345 against 0 in "DLC fresh xStart"). Each of the six flags of
  `DimensionLineController.ts:313, :336, :359, :382, :405, :428` removed alone turns its own scenario red; `:382` also turns the yEnd and yStart scenarios red besides its own xStart, and `:405` the xEnd and xStart scenarios besides its own yStart (measured one flag at a time; their give-back steps
  use the same sync). `video-height.txt`'s probe sets the video width and ratio on a `HomeEnvironment` and prints `getVideoHeight()`: the 65 values did not change. Cost if wrong:
  the private path (a `Float` that is not the held one, set by a private method) is no longer called by reflection, only its public effect is pinned.
- **AP-T3-7 (item 68 (c): `putAll`'s doubling, and the tree arms left unmeasured).** The program of `property-names.txt` now finds, by seeded draws of 2 to 6 properties and 4 to 17
  contents from the keys of one bucket of 16, one of 32 and others, 80 pairs for which `new HashMap(properties).putAll(contents)` lists the keys in another order than the
  same keys put one at a time (two real HashMaps compared in Java), and the test checks that the bridge without the doubling gives the other order for each: measured, the
  600 earlier pairs held one such pair (1 of 600 differ without the doubling), the 680 now hold 81; with the doubling of `putAll` removed the two pair tests turn red. `core.js` is outside the coverage record,
  so the tree arms were measured once, outside the repository: `core.js` copied and run in a vm over the 2300 sequences and the 680 pairs, `c8 report` on lines 2090-2833 (`JavaHashMapKeys`):
  744 statements and 226 branches, 24 statements and 16 branches not run by the fixtures. Ten of the statements are not tree arms (`size`, `orderOf`, `keySet`: other tests of the class run them); the rest
  are the arms of HashMap's invariants that no sequence reaches, as V3-T6-F8 lists: `balanceInsertion`'s `xpp` when the parent is null (`:2234`, `:2254`), `balanceDeletion`'s parentless and
  sibling-less arms (`:2275-2278`, `:2291`, `:2294`, `:2309`, `:2312`, `:2331`, `:2334`, `:2349`, `:2352`), the climb to the root in `put`'s tree branch (`:2578-2580`) and in `removeTreeNode`
  (`:2708-2710`), its empty-bin return (`:2705-2707`), the `sp.right = p` arm of its successor swap (`:2735-2737`) and its parentless replacement (`:2767-2768`). Cost if wrong: the arms are Java's, copied; a sequence that reaches one would run
  code no test has run.
- **AP-T3-8 (item 68 (d): the exceptions named, not the exact ones).** `FurnitureController.test.mjs` compared whole only the five scenarios of an allow-list. It compares every scenario whole
  now except nine, which keep `withoutRuntimeNpeMessages`: measured, with every scenario compared whole exactly those nine fail, each on the message of a NullPointerException that the
  runtime words (a null reaching a parameter or field the core types non-null, docs/TESTING.md), so a new scenario is exact unless its title is added to the nine with that reason.
  Cost if wrong: a new scenario whose runtime message is not Java's must be listed, and says so when it fails.

**Task 4 (the style pass of `model/` and `io/`, item 70; AP-T4).** Made running the task.

- **AP-T4-1 (the pass: what was removed, and that nothing emitted changed).** `model/` and `io/` (66 files) and the residue found in `viewcontroller/`, with the tag edits done by a script
  (balanced braces; a `{@link X}` is prose, not a type) and the casts by the TypeScript compiler's own syntax tree: 224 typed `@param` tags (132 in the four `Catalog*` classes, which keep their prose, and 92 in
  `HomeXMLHandler`, each with nothing left, so the tag went), 20 typed `@return` tags (all in `HomeXMLHandler`; 19 with nothing left, one keeps its prose), 24 `@private` tags (all `HomeXMLHandler`, all on a member the code
  already declares `private`, so no "private in Java" note was needed), 8 empty doc blocks (5 in `HomeXMLHandler`, 3 in `viewcontroller/`: `ExportableView`, `LocalizedUndoableEdit`, `TransferableView`), 50 `<T>expr` casts
  as `expr as T` (30 in `model/`, 19 in `HomeXMLHandler`, 1 in `WallController`; parentheses only where the parent needs them, none doubled), and 2 casts that tsc showed redundant (`keys.singleton`, `keys.hash` in `HomeObject`).
  `) {` spacing and braces needed no change: `grep` finds no `){`, `if(`, `}else` in the 111 files. Verified: `sh3djs/dist` is byte-identical (`diff -r` against a copy taken before the pass) and the unminified output of
  `tsc -p sh3djs/tsconfig.core.json`, comments left out, is identical line for line: no emitted statement changed. The coverage record's line counts count comment lines: `HomeXMLHandler` 2021 to 1871 and the three files with
  an empty block 3 lines each (`--allow-drop`, nothing else moved); `npm run audit:signatures` is unchanged (0 defects, 62 unverified calls). Cost if wrong: none at run time; a doc reader loses the parameter types
  the tags repeated, which the signatures keep.
- **AP-T4-2 (a cast that tsc calls redundant is not always one: thirteen are kept; corrected by AP-T5-10, which drops two and says nine remain).** "Assignable both ways" is the test of V4-T9-F5, and it is not enough. The tool flagged 8 casts in `model/` and `io/` and 7 in `viewcontroller/`;
  only the 2 above were applied. Six give the expression a member or a narrower type that the compiler cannot see: `content as { equals?(object: Content | null): boolean }` and `{ hashCode?(): number }` (`HomeTexture`: the cast adds
  the optional member, and without it `javaObject.equals` is a type error), `home as HomeXMLHandler.HomeWithStructure` (`HomeXMLHandler`), and three narrowings of `string | Content | null` to `Content`
  (`HomeXMLExporter.writeProperty`, `CatalogTexture`, and `HomeFurnitureController`'s `otherValue as Content | null`): `Content` is an empty interface, so a `string` is assignable to it both ways and the cast is the only thing that
  keeps a string out of a Content slot. One, `CollectionChangeSupport`'s `indexOrEventType as CollectionEvent.Type | null`, is one the compiler cannot call wrong (a `number` and a numeric enum are assignable both ways), but the signature audit reads the declared type of a call's
  argument: without the cast `audit:signatures` reports a live defect ("argument 3 is a number, not a Type"; measured). The six others in `viewcontroller/` cast an `any` (`ev.getSource()`, `ev.getNewValue()`, `ev.getOldValue()`
  of `sweethome3djs.d.ts`): `any` is assignable both ways to everything, the cast is what types it. Cost if wrong: a few casts that a future tool could drop; the compiler and the audit accept them either way.
- **AP-T4-3 (the idiom gate).** `bin/lib/strict-check.mjs` `IDIOMS` gains three patterns: `typed @param tag` and `typed @return tag` (`@param {` or `@returns? {` at the start of a doc line or right after `/**`, the opening brace not followed by `@`, so
  `{@link X}` prose passes) and `JSweet @private tag`. `tests/unit/strict-check.test.mjs` tests it both ways (a listed file with typed tags, nested braces, the plural, a one-line block and `@private` alone, one problem per
  line; untyped tags, `{@link}`, `@class`, `@extends`, prose that says `@private` and a line comment, none) and through `--check`'s exit code. The existing idiom test is unchanged. `--check` and `--history` pass over the 111 files.
  `docs/TYPING.md` names the three. Cost if wrong: a doc line that has a type for a reason (a `{@link}` apart, none exists) would need rewording.
- **AP-T4-4 (Task 3's minors).** AP-T3-1's counts (six copies of the bridge, 12 bridges at 7405179, 10 now: `git show 7405179:sh3djs/src/core.js`), `javaException`'s `superclasses` ("in JSweet's order, `java.lang.Object` first": every call and
  `NoSuchElementException`'s own list pass `Object` first, as JSweet wrote them), AP-T3-6's neighbours of `:382`/`:405` named (`:382` reds xStart, yEnd, yStart; `:405` reds yStart, xEnd, xStart), AP-T3-7's lines paired with what they are
  (`:2705-2707` removeTreeNode's empty-bin return, `:2708-2710` its climb, `:2735-2737` the `sp.right = p` arm), item 53's closing note (only `ObserverCameraController` gains a scenario) corrected. The circular-alias test cannot
  take the suggested `{ timeout }`: node:test's timeout does not interrupt a loop that never yields (measured: a test `for (;;);` with `{ timeout: 500 }` runs until the outer `timeout` kills it, exit 124).
  The case now runs in a child process of the same file (variable `JAVA_SIGNATURES_CIRCULAR_CHILD`; the child is its own test run, `NODE_TEST_CONTEXT` removed) and the parent fails when the child has not ended in 60 s; measured: with `!seen.has(node)`
  removed from `bin/lib/java-signatures.mjs` the parent fails after 60 s ("the circular chain did not end in 60 s"), restored it passes in about 1 s. Cost if wrong: one extra node process, about 1 s.

**Task 5 (the independent review's fix wave; AP-T5).** Made running the fix wave.

- **AP-T5-1 (the review is split in three parts).** The independent review of the whole core (about 62 000 lines) was read by three opus reviewers at once, not one: A `model/` and `io/`, B `viewcontroller/` without
  `PlanController` and `core.js`, C `PlanController`, the declaration file and the closing docs (`.superpowers/sdd/2026-12-07-audit-pass/task-5-review-{A,B,C}.md`), because one careful reader cannot hold that much at once. Cost if
  wrong: a style split across the parts is seen three times (each reviewer reports its own count), which the fix wave unifies by picking one form for the whole core; a finding that sits between two parts could have been
  missed by all three, and the re-review reads the tree whole.
- **AP-T5-2 (one `Objects.equals`, one `Float.equals`, in `core.js`; review A I3, B I2, A minor 9).** Java's `Object.equals` dispatch was written seven times: `contentEquals` in `HomeTexture`, `HomePieceOfFurniture` and
  `HomeFurnitureController`, `sameContent` in `TextureChoiceController`, `patternEquals` in `WallController`, `PropertyChangeSupport.javaEquals` and the inline test of `Arrays.equalArrays`; all are `Objects.equals(value1, value2)` now (null-safe on
  both sides: two nulls are equal; an object with an `equals` is asked; any other object is equal to itself only; a string or a boolean by value; a number as `Float.equals` and `Double.equals` do, which agree on every value a number holds). Float
  equality was written four ways (`Wall.floatEquals`, `Float.floatToIntBits(a) === Float.floatToIntBits(b)` in `HomeMaterial`, `Object.is` on 87 lines of 12 files, a plain `!==` in `Label.setPitch`); all are `Float.equals(value1, value2)` now (null-safe,
  `Object.is` underneath). The one `PlanController` line that changed is the call site of that bridge (its batch is 3). Decisions: (1) `Objects.equals` does **not** answer true for the same object first, unlike `java.util.Objects.equals`: `PropertyChangeSupport.firePropertyChange` and the Java sites that write `x.equals(y)` call `equals` directly, and OpenJDK 21 fires for `firePropertyChange("p", x, x)` when `x.equals(x)` is false (the N line of `tests/unit/fixtures/float/equals.txt`), while `Arrays.equals` and `deepEquals` do say equal first (same line), so `Arrays.equalArrays` keeps that shortcut inline (`typeof e1 === "object" && e1 === e2`). **The four sites whose Java has the identity shortcut take it explicitly** (corrected in the re-review's fix round; the first form of this wave dropped it there, a regression fixed before release and not a numbered defect): `HomeTexture.equals` (`obj.image === this.image || Objects.equals(...)`, HomeTexture.java:256-257) and `HomePieceOfFurniture.setIcon`, `setPlanIcon` and `setModel` (`icon !== this.icon && !Objects.equals(...)`, HomePieceOfFurniture.java:989, 1011, 1032: `icon != this.icon && (icon == null || !icon.equals(this.icon))`). `PropertyChangeSupport` does not take it because `java.beans.PropertyChangeSupport.firePropertyChange(String, Object, Object)` tests `oldValue == null || newValue == null || !oldValue.equals(newValue)` with no identity test; the other Java sites (`TextureChoiceController`, `WallController`, `HomeFurnitureController`) also write `a.equals(b)` alone. A class whose `equals` compares a float field with `==` and has no identity test (`TextStyle.java:209-220`, `BoxBounds`) denies itself when that field is NaN, so the choice is visible there only, with a NaN. (2) `Double.equals` has no function of its own: a JavaScript number does not tell a `Float` from a
  `Double`, `Object.is` is `doubleToLongBits` equality, and nothing in the core would call a second name for it. (3) `Label.setPitch` now asks `Float.equals` as Java's `pitch.equals(this.pitch)` does; no witness separates the two (the positive pitch is
  never -0, and `firePropertyChange` already treats two NaNs as equal), so it is not a defect. (4) Expected values: `tests/unit/fixtures/float/equals.txt` (OpenJDK 21, 100 float pairs, 121 double pairs, 49 pairs of nulls, strings, booleans and
  integers, the N line), read by `Float.test.mjs` and `Objects.test.mjs`. The d.ts declares both (`Object.is` was declared there too and nothing in the core read it any more: batch 4 removed it, AP-T5-17). Cost if wrong: a Java `Double.equals` a reader looks for by name finds `Float.equals`;
  a NaN-sized object the same in both arguments follows Java's direct call, not `java.util.Objects.equals`.
- **AP-T5-3 (the copies of one idea become one helper each; review A I3, I4, I6, minors 3-5, B I3).** (1) `Arrays.deepCopy(array)` in `core.js` (the rows copied, the elements as they are) replaces the private `deepCopy` of `Wall`, `Room`, `Polyline` and `Compass`; `CatalogPieceOfFurniture.deepClone` (package-private in Java, a `kept` member of the signature inventory, which `HomePieceOfFurniture` calls) stays under its Java name as a one-line call of `Arrays.deepCopy`; `Float.copyOf(values)` and `Float.copyOf2D(values)` (the same copies, each element a float) replace the copies that rounded after copying (`Room.copyOfNewRoomPoints`, the model rotation of `CatalogPieceOfFurniture`, the elevations of `CatalogShelfUnit`) and are what `Float.toFloatArray` and `Float.toFloatArray2D` call. (2) `CatalogPieceOfFurniture.copyOrEmpty(array, empty)` (protected: Java's null guard of the `CatalogLight` and `CatalogShelfUnit` copies) replaces the private `copyOf` of `CatalogLight` and the inline copy of the shelf boxes; `CatalogDoorOrWindow.copyOf` stays its own, because Java has no null guard there and a null array must throw. (3) `HomeObject.toPositiveAngle(angle)` (protected, with the one `TWICE_PI`) replaces the three private copies of `HomePieceOfFurniture`, `Room` and `Label`: a float in, a float out; `Label` rounds its input itself (defect 327's `Math.fround`). `HomeObject` is the shared model module, so one copy, not three. (4) `JavaString.trim` replaces `ObjectProperty`'s private copy; Java's `Map.get` of a missing key is `x === undefined ? null : x` in the three places that spelt it otherwise; the eleven leftover `a !== b && (a == null || !(a === b))` tests of `HomePieceOfFurniture`, `HomeDoorOrWindow` and `HomeFurnitureGroup` are `a !== b` (a primitive or a string: the two forms agree). Why: one idiom per idea, the user's standing preference; cost: none, every test unchanged except the next point.
- **AP-T5-4 (`TexturesCatalog.NULL_LISTENER` is gone; review A I7).** A null listener goes straight to `CollectionChangeSupport`, which throws what Java throws there: `Cannot invoke "com.eteks.sweethome3d.model.CollectionListener.collectionChanged(com.eteks.sweethome3d.model.CollectionEvent)" because "listener" is null` (OpenJDK 21, compiled with `-g`). The old message differed, a message-only difference of an exception already thrown, so not a numbered defect (T6-5); the test now asserts Java's message. Cost: none.
- **AP-T5-5 (`Double.parseDouble`, `Objects.requireTarget`, `Objects.getClassName`; review A I5, B I4, minors).** `Float.parseFloat`'s parser became `Float.parseNumber(text, format)` with a descriptor for the float (24 bits, smallest unit 2^-149, largest exponent 127) and the double (53 bits, 2^-1074, 1023): the same grammar, the same single rounding, `roundToBinary` for the former `roundToFloat`; `Double.parseDouble` is the double instance, and `Home.getNumericProperty` (Java: `new Long`, else `new Double`, null when both throw) uses it instead of `Home.parseDouble` and `hexadecimalValue` (about 60 lines, a second parser with a rounding of its own). The 809 texts of the new fixture `tests/unit/fixtures/float/double-parse.txt` (OpenJDK 21: the grammar texts, the bounds of the double, hexadecimals beyond 53 bits, 200 doubles' exact midpoints and a 1e-40 step either side) pass, with the 784 of `float-parse.txt` unchanged. `Objects.requireTarget(value, invocation, name)` throws Java's helpful NullPointerException (`Cannot invoke "<invocation>" because "<name>" is null`, a TypeError; declared `asserts value is NonNullable`, so the code after it keeps its narrowing) and replaces 51 inline `if (x == null) { throw new TypeError(...) }` blocks of the same shape and the two private `requireProperty` helpers, each message and `defect` comment kept; the blocks whose test is not the named variable (`return value of`, `this.` fields, a loop variable) stay inline. `Objects.getClassName(object)` is `getClass().getName()` (the Java name of a core class, else the constructor's name, `java.lang.Object` with none) and replaces the readers in `HomeObject`, `ObjectXMLExporter`, `HomeXMLExporter`, `HomeXMLHandler`, the four `ClassCastException` sites and the two helpers. Neither is a method of `java.util.Objects`; the docs say so. Why: one place per Java message and per class name; cost: the two names sit in `Objects` beside the real ones.
- **AP-T5-6 (dead code; review A I8, minors 7, 8, 16, 20, B minor 8).** `Compass`'s table of 603 zone ids is removed: its only reader is the constructor, which reads the default zone's key, `"UTC"` (Greenwich, `Compass.java:673`, `:1024`, `:1066`); no page file reads it (`sh3djs/src/*.js` and the saved homes' `timeZone`, which goes through `setTimeZone` and `TimeZone.getTimeZone`, never through the table), and no test did. It supersedes the plan 3 ruling that kept the table "should the default zone ever become a setting" (the U-2 / Task 6 entry of "Rulings of plan 3") and the table half of PR-4 (the cache it describes no longer exists; the rest of PR-4 stands). Cost: if the default zone ever becomes a setting, the data comes back from `Compass.java:427-1060` and git history. Also removed: the five always-true `propertyChangeSupport != null` guards of the two imported-asset wizard controllers (their fields are set by the constructor), the unused `__parent` parameter of `HomeXMLExporter$12` (the comment-only `else` blocks of `XMLWriter.writeLongAttribute`, whose two overloads stay as Java's `long` and `Long`, and of three constructors stay: `bin/lib/java-signatures.mjs` requires a plain final `else` in every overloaded body, `form2-without-chain`, so they are what the audit reads, not dead code), three redundant aliases of `HomeXMLExporter` and `HomeXMLHandler`, `ObjectProperty`'s ternary around `substring(1)`, `Compass.getPoints`' `Math.fround` of a float field, and the members of `core.js` nothing calls (`NumberFormat.getNumberInstance`, the four prefix accessors, `Collator.CollationKey.getSourceString` with its test line and declaration). `getPlanController() != null` (B minor 10) is kept, as the brief says.
- **AP-T5-7 (one class registration, written in the class body; review A I6, B minors 1-2, A minor 14).** Measured over the whole core: 276 classes write `public static readonly __class: string = "..."`; 123 also wrote `public static readonly __interfaces: string[] = [...]` in the class body. The exceptions were the bracket form `X["__interfaces"] = [...]` after the class (19 classes of `model/` and `io/`, 16 of them with several elements), a writable `__class`/`__interfaces` (`HomeObject`, `LocalizedUndoableEdit`, `AbstractPhotoController`, `FurnitureController`) and six empty `__interfaces: string[] = []` (`RoomController`, `HomeFurnitureController`, `WallController`). Now every class has the first form: the 19 lists are in their class bodies (`", "` between elements; one element a line when the line would pass 140 characters), the writable statics and `HomeObject.__transients` are `readonly`, the six empty lists are gone (a class that implements nothing has none), 140 lists in all as measured on 2026-12-08 (142 when this ruling was made; the 11 anonymous `$N` classes of `PlanController` that AP-T5-12 turned into closures held 2). `bin/lib/java-signatures.mjs` reads the `PropertyDeclaration` form and no longer the bracket assignment (a test with a class `Base` that lists `Selectable` and a `Sub` that inherits it, red when the reader is reverted); its output, `tests/unit/core/java-signatures.json`, did not change at all: the inline lists it now sees belong to classes whose dispatchers never test `constructor["__interfaces"]` against a core class in a way that separates them, and the 19 it kept seeing are the same lists. The idiom gate refuses the bracket assignment, a `static` field without `readonly` (PlanController.ts exempt until its style pass, batch 3) and an empty list. The emitted JavaScript differs only in where each of the 19 assignments sits: `X.__interfaces = [...]` inside the class's function instead of after it, so `sh3djs/dist/lib/sweethome3d.min.js` changed (e2e 11 of 11). The coverage record's line counts of 22 files fall by the removed statements (`--allow-drop`, one covered line each). Cost if wrong: none, the registration is data.
- **AP-T5-8 (the four comment-only `else` blocks stay; `form2-without-chain`).** `bin/lib/java-signatures.mjs` reads an overloaded body as a chain `if / else if / ... / else`, the final plain `else` being the branch of the last Java shape (`formTwoChainOf`). Four bodies hold an `else` with only a comment: `XMLWriter.writeLongAttribute` (a null `Long` writes nothing) and the constructors of `HomeTexture`, `HomePrint` and `CatalogPieceOfFurniture`, whose last shape does nothing. Accepting a chain with no final `else` would let the audit map that shape to a branch that is not written, and it could no longer tell a shape that does nothing on purpose from one that was forgotten. So the audit keeps requiring the plain `else`, and the four blocks stay as the author's statement that the last shape has no code (each says what it is). Cost if wrong: four short blocks a looser audit would let go.
- **AP-T5-9 (types: a return type on every method, inferred locals, `T[]`, Java's nulls in `HomeView`; review A minors 3-4, B I4, minors 3 and 7).** Measured over the whole core before the edit (PlanController.ts counted apart: batch 3 restyles it, and the gate does not look at it until then). (1) Methods: `model/` 1072 with a return type and 0 without, `viewcontroller/` 1174 and 8 without (all `HomeController`), `io/` 109 and 18 without (`HomeXMLHandler`'s SAX callbacks and `set*Attributes`), PlanController 334 and 596. The 26 outside PlanController were all `void` (the checker's return type); each now says `: void`. (2) Locals: outside PlanController 1813 declared without an annotation and 726 with (`io/` 207 against 44, `HomeController` 154 against 8); the predominant form is the inferred one, so 578 annotations are gone, each one whose declared type is the very type the checker gives the initializer (type identity, not a string; a `let` widens a literal as TypeScript does, a `const` keeps it, so `const x: number = 0` keeps its annotation), and each checked again after the removal (the variable's type string is unchanged and the file has no new error). 148 stay: they widen (`T | null` against `T`), narrow (a `string` for what `getNewValue()` returns as `any`: batch 4 types that `unknown` and the casts become real), or give the initializer its type (`new Map()`, `[]`, an arrow function, a generic call). (3) `Array<T>` was written 130 times against 916 `T[]`: all 108 outermost sites are `T[]`, a union `(A | null)[]` (`Array<A | null>` was the only form a union could take). (4) `HomeView`'s `show*Dialog` methods (11 of them, `string | null`) and `showDeletedCamerasDialog` (`Camera[] | null`) return Java's null: the user's cancel, which `HomeController.java:2089-2090`, `:2544-2545`, `:3116-3117` and `:3126-3127` test and the TypeScript controller already typed that way. The idiom gate gains `styleProblems` (a method or function with a body and no return type, `Array<T>`, a redundant annotation by the checker, tested both ways; PlanController.ts exempt until batch 3). The emitted JavaScript and `sh3djs/dist` are unchanged (types only); `audit:signatures` output unchanged. Cost if wrong: none at run time; a future `any` the d.ts lets in is no longer visible as an annotation (it was never counted: batch 4).
- **AP-T5-10 (one expression style outside PlanController; review A minors 2, 5, 6, 15, 17, B minor 6; Task 4 minor 1).** Each point measured over the whole core first, the predominant form kept. (1) Quotes: 2387 double-quoted strings against 200 single-quoted outside PlanController (364 against 5 inside): double quotes, a string that holds a double quote keeps single quotes (105 of them, against none written `\"`); 98 single-quoted strings became double, two `"\""` became `'"'`. (2) `!("lit" === x)`: 28 in `io/` (the review counted 23), 2 other `!(a === b)` forms there, none in `model/` or `viewcontroller/`: all 30 are `x !== "lit"` / `a !== b` (the operator flipped, nothing else). (3) Null tests: 1228 loose (`== null`, `!= null`) against 9 strict `=== null` / `!== null` outside PlanController; the 9 are loose (`HomeLight`, `HomeShelfUnit`, `HomeDoorOrWindow` and `HomePieceOfFurniture`'s `args[1] == null`, where the argument of a two-argument call is an array, null or an object; `Compass.pointsCache`, a field that holds null or an array; `XMLWriter.writeAttribute`'s `value`/`defaultValue` and `replaceByEntities`' `s`, typed `string | null`, where an undefined would now be the null Java throws on instead of the text "undefined"); the `=== undefined` tests stay, they tell undefined apart. (4) Truthiness of a value that can be null, found by the checker over the conditions, `!` and ternaries: 3 sites, none else. `HomeXMLHandler.setHomeAttributes`' `if (attributes.get("structure"))` is the adapter's own test (`SweetHome3DJSweetAdapter.java:298`, JavaScript truthiness: an empty attribute is skipped as an absent one, a test pins it: `structure=""` gives no structure), now written `structure != null && structure !== ""` with that comment, so that no one corrects it to `!= null`; `HomeTexture.contentHashCode`'s `javaObject.hashCode ? ... :` is `!= null`; `FurnitureController.toggleSelectedFurnitureVisibility`'s `!controller.getVisible()` (a `Boolean`, which Java unboxes: a null throws) is `!Boolean.unbox(controller.getVisible(), ...)`, Java's NullPointerException, where the old `!null` gave true; it cannot be null there: the selection holds exactly one piece, and `HomeFurnitureController.java:727-734` gives `visible` the piece's boolean and nulls it only when another piece differs. (5) The four `() => { return X; }` of `HomeXMLHandler.wrapNumberFormat` are `() => X` (the 2 already were). (6) The two Content casts that change nothing are dropped (`HomeXMLExporter.writeProperty`'s `propertyValue as Content`, `CatalogTexture`'s `nameOrImage as Content | null`; `Content` is an empty interface, so a `string` is assignable to it with or without the cast, which AP-T4-2's reason got wrong; the third, `HomeFurnitureController`'s, went with `Objects.equals`, AP-T5-2); AP-T4-2 now says thirteen were listed and why `CollectionChangeSupport`'s stays (the audit reads the declared type of the argument; a `number` and a numeric enum are assignable both ways), and nine remain (the `HomeTexture` `hashCode` member, `HomeWithStructure`, `CollectionChangeSupport`, six `any` readers). (7) No arrow function is called at once outside PlanController (its 3 stay for batch 3), and `.length == 0` is `=== 0` (PlanController's 11 `!(x.length == 0)` stay for batch 3). (8) Added in the re-review's fix round: a `Float` parameter that may be null is rounded in one form, `x != null ? Math.fround(x) : null` (the 6 sites that already wrote it, `git grep` at f57a586: `CatalogPieceOfFurniture`, `HomeFurnitureGroup`, `HomePieceOfFurniture` and three in `Wall`, the first form of this item said 7; `HomePrint`, `LightSource`, `HomeController` and `HomeMaterial`'s private `floatOf` helper, which is gone, were the three other forms), and a `Map.get` read as Java's `get` reads an absent key is `v === undefined ? null : v`, as in `Home` and `HomeObject` (`HomeFurnitureController`'s `?? null` was the one other form; the map holds null values, which stay null in both). The idiom gate and `styleProblems` refuse all of these (tested both ways; PlanController.ts exempt until batch 3, the one file with sites left). The emitted JavaScript changes where the code changed: the null tests, the `structure` local, `Boolean.unbox`, `hashCode != null`, the single-return lambdas' bodies; `sh3djs/dist/lib/sweethome3d.min.js` was rebuilt (e2e 11 of 11). Cost if wrong: an undefined passed to `XMLWriter.writeAttribute` as the value, which no caller does, throws Java's message instead of writing "undefined".
- **AP-T5-11 (doc tags, the enum wrapper, whitespace, `core.js`; review A minors 18-19, B I3, minors 6 and 8).** The tags `@class` (31 outside PlanController), `@extends` (5), `@enum` (3) and `@property {T} NAME` (170: 158 of `HomeView.ActionType`, 10 of `PlanView.CursorType`, 2 of `View.PointerType`) are deleted from `model/`, `io/` and `viewcontroller/`: the declaration says the class, its parent and its constants; the enums keep their one prose line, as `Camera.Lens` and `TextStyle.Alignment` always had (the `ActionType` list was also one short of the enum's 159). The idiom gate refuses `@class`, `@extends`, `@enum`, `@property` and `@type` (PlanController.ts's 214 stay for batch 3) and now every spelling of a typed tag, `@param{T}`, `@param x {T}` and `@return{T}` (there was none left; Task 4 minor 3). One enum wrapper shape: `AspectRatio` and `Polyline.DashStyle` are the only two enums with a wrapper class; `Polyline.DashStyle` declares its members and assigns them below (a namespace merged with a nested enum leaves a branch no call takes), and `AspectRatio` now does the same instead of merging a namespace with its enum, which also removes its one `namespaceMerge` emitted branch (the coverage record: `AspectRatio` branches 10 of 11 with 1 emitted become 9 of 9 with none; `--allow-drop`). `HomeView`'s two `namespace HomeView` blocks are one. `FurnitureCatalogController`'s `_ev`, the one parameter written with an underscore, is `ev`. Trailing whitespace and blank lines at the end of 21 files are gone from every core file but PlanController.ts (the gate refuses them); `core.js`'s 133 `name [index]` are `name[index]`, its trailing whitespace outside the licence header (the header lines are copied into the minified libraries, left as they were), one tab, `Format.parse`'s three `var value` (one), `StringWriter.toString`'s unused parameter, and `Double` has its header like `Float` and `Integer`. **Corrections made in the re-review's fix round.** (a) 49f2a15 says the emitted JavaScript is unchanged; it is not quite: the `_ev` of `FurnitureCatalogController` to `ev` changes the parameter name in two lines of tsc's output (no behaviour change). A commit message cannot be amended, so the correction is here. (b) The column header "`any` now" of the tables of plans 1 to 4 and of the io wave is kept: it is the count at each wave's close, as "Lines at close" now says of the lines; the count today is 0 everywhere (typing debt 0), and plan 1's section is not edited. (c) Found by re-review 2: e84925d (the visibility of PlanController's renamed overloads) says the emitted JavaScript is unchanged; it is not quite: removing the parentheses of `if ((levels.length === 0))` changes one line of tsc's output (no behaviour change). Corrected here, as for 49f2a15. Cost if wrong: none; the one behavioural-looking edit is `Format.parse`, whose redeclared `var` was the same variable.
- **AP-T5-12 (the outer reference and the anonymous classes; review C I2 and I4, the controller's amendment).** `__parent` stays the core's one name for the enclosing instance of a non-static inner class (Java's `Outer.this`; `bin/lib/java-signatures.mjs` reads it as the first constructor parameter). Every `__parent` field is `readonly` (30 `private readonly` and 4 `protected readonly`, the four abstract states a subclass reads). 13 subclass duplicates of the parent's field, with their assignments, are removed, and 2 `__parent` fields nothing read (`WallPointWithAngleMagnetism`, `RoomPointWithAngleMagnetism`) are gone. `HomeController3D.EditingCameraState`'s `controller` is `__parent`. `FurnitureCatalogController.FurnitureCatalogViewChangeListener.controller` is **not** renamed: that class is static in Java and its `controller` is its own field (a `WeakReference`, `FurnitureCatalogController.java:110-125`), not an outer reference; renaming it would make the audit read a constructor parameter Java does not have. The eleven anonymous `$N` classes of `PlanController` that extend nothing are closures: the two selection listeners are object literals, the property listeners and the comparators arrows; `SelectionMoveState$0` extends `ControllerStateDecorator`, so it stays a class and holds the controller as `__parent`. `npm run audit:signatures` changed once: `callsMatched` 2061 to 2051 (11 `new X$N(...)` calls the closures no longer make, one `Double.compare` more); no entry of the record changed. Cost if wrong: a later rename of `__parent` is a mechanical edit of those fields and of `bin/lib/java-signatures.mjs`'s read; leaving `FurnitureCatalogViewChangeListener.controller` as it is costs nothing but one spelling.
- **AP-T5-13 (visibility; review C I1, D2).** The members of `PlanController` and of its namespace classes are `private` or `protected` as the Java at bb90e71 declares them, member by member (V4-T9-F2; the Java modifiers were read with java-parser, and every place TypeScript refused was reverted to public). 181 members stay public because another class of the file or `HomeController` calls them: each carries the one note `Private|Protected in Java, public here: other classes call it.` (118 notes added, 66 reworded). **Corrected in the re-review's fix round (it found the visibility pass had matched Java members by name and so missed the overloads JSweet renamed):** each renamed overload is matched to its Java original (`addPlanModelListeners` is Java's private `addModelListeners`, `isIntersectionEmptyWithPiece` the private `isIntersectionEmpty(piece, wall, ...)`, `getSelectableItemAtWithIgnoreGroupsFurniture` the private `getSelectableItemAt(x, y, boolean)`, and so on), and the five bare fields `planHome`, `planPreferences`, `planViewFactory`, `planContentManager` and `planUndoSupport` are Java's private `home`, `preferences`, `viewFactory`, `contentManager` and `undoSupport`. Made `private` because tsc accepts it (11 members): `addPlanModelListeners`, `isIntersectionEmptyWithPiece`, `getDimensionLineBetweenPointsWithDistanceBetweenPointsSq`, `addLevelWithSameElevation`, `getSelectableItemsAtWithStopAtFirstItem`, `getPathWithArea`, `AbstractWallState.getWallAngleInDegreesWithStartPointToEndPointDistance`, `planViewFactory`, `planContentManager`, `planUndoSupport`, and `static mirror`, a helper with no Java counterpart. Public with the `Private` note (8, tsc refuses private: another class calls them): `planHome`, `planPreferences` (the state classes read them), `computeIntersectionWithPoint1`, `getSelectableItemAtWithIgnoreGroupsFurniture`, `selectAndShowItemsWithAllLevelsSelection`, `selectItemsWithAllLevelsSelection`, `postCreateRoomsWithRooms`, `postCreatePolylinesWithPolylines`; and `computeIntersection`, package-private in Java (`RoomController` calls it), with `Package-private in Java, public here: other classes call it.`. The notes now count 192 (measured on 2026-12-08: 127 `Private`, 64 `Protected`, 1 `Package-private`), the 183 counted before plus those 9. `Mode` has a protected constructor and a private `__name`. The tests are `.mjs` and reach no member TypeScript would refuse, but `new PlanController.Mode('RECORDED')` called a protected constructor (it worked at run time; batch 4 replaced it with `PlanController.Mode.SELECTION`, AP-T5-16); no test was changed to loosen a visibility. **D2:** `WallDrawingState$0.compare` is `Double.compare`, as Java's; it is a ruling and not a defect because no input tells the two apart: the distances it sorts are sums of squares of finite floats, so they are finite, not negative and +0 at zero, and for such doubles the sign of `a - b` is `Double.compare(a, b)` (a difference is zero only for equal operands, gradual underflow included, and cannot overflow). Cost if wrong: a witness would be a defect numbered from 564 with its own test; none exists.
- **AP-T5-14 (types; review C I3).** The style batch 2 set for the rest of the core: a return type on 589 methods (all `: void`, the checker's), 1010 local annotations the initializer already has are gone (the type identity of 1505 variables was compared before and after), `Array<T>` is `T[]` at 209 sites, and 4 locals lose a `| null` they never held. The signature audit and the record are unchanged by it. **D3 (defect 563):** the nine methods with Java float parameters round them at entry, as V4-T2-F1 requires, a witness or not: `computeIntersection` (8 parameters; the witness is `computeIntersection(0, 0, 0.1, 0, 0, 1, 0.1, 1)`, whose end of the first line was returned as the double 0.1 and is now `Math.fround(0.1)`), `flipItem`, `flipPieceOfFurnitureName`, `createLabel`, `applyFactorToTextSize`, `adjustMagnetizedPieceOfFurniture`, `updateSelectedItems`, `createAndSelectRoom` and `createAndSelectPolyline`; `moveSelection`, `releaseMouse` and `zoom` round in the same one form. Not rounded in this batch: `flipItem`'s float array `itemTextBaseOffsets` and the private `getToolTipFeedbackText(float)` overloads (both rounded in batch 4: defect 564 and AP-T5-16). Cost if wrong: an unneeded `Math.fround` is idempotent on a float.
- **AP-T5-15 (expressions, tags, citations and the gate; review C I3, minors 1-4 and 6).** 214 `@class`/`@extends` tags are gone, 50 bare constructors are `public constructor`, 72 keywords are spaced before their parenthesis, 11 static constants are `readonly`, the `!(x.length == 0)` forms and the two `Float.isInfinite` arrow functions (now `Math.abs(v) === Infinity`) are written plainly, and the trailing blank lines are removed. 29 in-code `PlanController.java:A-B` citations pointed at the wrong lines of bb90e71 (the review named 15) and were corrected one by one against the Java; the others were checked and kept. **The gate has no exemption left:** `bin/lib/strict-check.mjs` no longer knows `PlanController.ts` (the `PENDING` mark, the skip in `styleProblems` and `idiomProblems`, the trailing-blank-lines exception), so the idiom and style checks apply to all 111 files, and `tests/unit/strict-check.test.mjs` asserts PlanController is judged as any file. Not fixed here: the 84 `tsc --strict` errors of the declaration file `types/sweethome3djs.d.ts` (review C minor 5, batch 4), and a dead expression statement `dimensionLines.splice(i, 1)[0];` left from JSweet. Cost if wrong: the gate would refuse a PlanController edit that is a deliberate exception; a ruling would then name it.
- **AP-T5-16 (the last float leftovers of `PlanController`; batch 4, V4-T2-F1).** (1) The 14 private `getToolTipFeedbackText(float ...)` overloads (Java `PlanController.java:11578`, `:11664`, `:11750`, `:11854`, `:11980`, `:12175` (three floats), `:12265`,
  `:12527`, `:12602`, `:12678`, `:13756`, `:15727`, `:15815`, `:15902`; review C minor 2 said 13) round every float parameter at entry, `x = Math.fround(x)`. No numbered defect: they are private in Java and in the TypeScript, and each caller hands
  the value its own state just made as a float (a `Math.fround` result, a float getter, `Math.min`/`Math.max` of floats), so nothing observable changes; V4-T2-F1 asks for the round whether or not a witness is known. Cost if wrong: 14
  statements that change no output today. (2) `flipItem`'s `float []` takes `Float.toFloatArray` at entry (defect 564): a witness exists because the method is protected (a subclass or a test gives a double array). Defect 563's text said the array
  holds the floats its callers made; that is true of `flipSelectedItems`, not of every caller. (3) The statements `x.splice(i, 1)[0];` (four, `Wall` drawing and selection code) lost their unused `[0]`. (4) The test of `ControllerState` and
  `ControllerStateDecorator` takes `PlanController.Mode.SELECTION` instead of calling the protected `Mode` constructor (`new PlanController.Mode('RECORDED')`): a public static was there, and the other `Mode` test already reaches the protected
  constructor through a subclass. Cost if wrong: none.
- **AP-T5-17 (the declaration file declares what the core reads, typed; batch 4; review C I6, minors 5 and 10).** `sh3djs/src/core/types/sweethome3djs.d.ts` is used only by the core's type-check (`sh3djs/tsconfig.core.json`): the page's JavaScript is not
  checked against it, and `sh3djs/dist` is byte-identical before and after (`bin/build`, `bin/check-build`, `npm run e2e` 11 of 11). Each top-level declaration, then each member, was removed alone and `tsc --noEmit -p sh3djs/tsconfig.core.json` run again: what it did not
  miss stays out. Removed: 25 of the 83 top-level declarations (the 3D block, `vec2`, `vec3`, `vec4`, `mat4` and 19 `*3D` classes, `PropertyChangeListenerProxy`, `ConcurrentModificationException`), 72 members (among them `UserPreferences.isDrawingModeEnabled`,
  `getUpdatesMinimumDate` and `setUpdatesMinimumDate`, which `UserPreferences.js` lacks), `Object.is` (nothing in the TypeScript reads it since `Float.equals`, AP-T5-2); the file goes from 1888 to 1127 lines. The constructors of the bridged exceptions stay: the
  removal compiled non-strict but `IllegalHomonymException`'s `super(null)` needs `message?: string | null` under `--strict`, and a bridge declared without the constructor it has would say less than the code does. Typed: every method has its return type (`: void`
  on the 36 setters and listeners that had none), `getSource()`, `getNewValue()` and `getOldValue()` return `unknown`, and the other six `any`s (the `PropertyChangeSupport` and `EventObject` constructors, `firePropertyChange`, `CoreTools.format`,
  `getLocalizedString`) are `unknown`; JSweet's doc tags (`@class`, `@extends`, `@private`, typed `@param {T}` and `@return {T}`) are gone, the vendored `j4ts-*` and `bigjs` declarations unchanged. `tsc --strict --noEmit -p sh3djs/tsconfig.core.json` reports **0**
  errors (84 before, all in this file). The 21 callers `unknown` then refused (7 files: the photo, imported furniture and texture wizards, `HomeController3D`, `HomeFurnitureGroup` and `PlanController`) take `as T` casts, the one form the casts of
  `FurnitureController`, `HomeController` and `HomeController3D` already used: JSweet erases Java's `(T)` casts, so a checked narrowing would add a `ClassCastException` the bb90e71 JavaScript never throws, with class names a JavaScript number cannot give (`Float`, `Integer` or `Double`);
  the Java casts are what these lines state. Cost if wrong: a source or value of another type is passed on as before (no behaviour changes, `sh3djs/dist` is identical), where a checked narrowing would throw at the listener; the coverage record drops one line
  (`HomeFurnitureGroup.ts`, a comment that said the annotation was unchecked, `--allow-drop`).

## The libraries wave, plan 1

The wave that replaces the vendored libraries of the page by our own strict TypeScript, each tested against an outside reference
(plan `docs/superpowers/plans/2026-12-12-libraries-wave-plan-1.md`, workspace `.superpowers/sdd/2026-12-12-libraries-wave-plan-1/`;
design `docs/superpowers/specs/2026-12-12-editor-conversion-design.md`). Plan 1 closes the external-entity hole of the XML reader
first (Task 1, defect 565: `HomeRecorder.parseHomeXMLEntry` and `DAELoader.parseEntryScene` refuse any text holding `<!DOCTYPE`
before constructing the `SAXParser`; `tests/unit/core/XmlDoctype.test.mjs`), then replaces undo, XML, zip, decimal, vecmath and the
SVG path parser.

### Rulings of the libraries wave, plan 1

The rulings made writing the plan (each can be undone), copied from it, then the controller's.

- **L1-A, scope.** The hole, then undo, XML, zip, decimal, vecmath, svgpath. `geom.js` (91 % used, ~12k reachable lines, `Area`)
  and `stroke.min.js` (OpenJDK 8's Pisces; OpenJDK 21 strokes with Marlin, so its expected values need their own ruling) are plan 2:
  `core.js` and `graphics2d.js` reach them, they interlock, and they need a staging of their own. The page-code wave follows plan 2.
- **L1-B, where and how.** `sh3djs/src/core/lib/<library>/*.ts`, global scripts in the core's compile, so `bin/lib/core-files.mjs`,
  the coverage record, the any count and the strict check see them with no new tool. `npm run refactor:status` stays on model/io/
  viewcontroller. `bin/lib/java-signatures.mjs` skips `core/lib/` (no Java source at bb90e71; the references are L1-C's). The zip
  files are also compiled by a new `sh3djs/tsconfig.worker.json` into `dist/lib/zip.min.js`, which the recorder's worker imports in
  place of `jszip.min.js`.
- **L1-C, references.** undo and decimal: OpenJDK 21 (`javax.swing.undo`, `java.math`). XML: OpenJDK 21's SAX parser, compared as the
  sequence of start and end tags, their attributes, and the text between two tags concatenated (Java may split `characters` calls).
  zip: `node:zlib` for deflate streams, OpenJDK 21's `java.util.zip` for archives. svgpath: Batik's `PathParser` and
  `AWTPathProducer` from the j4ts jar at bb90e71, run on OpenJDK 21. vecmath: gl-matrix 2.3.2, the code it replaces (there is no Java
  counterpart), its outputs printed once by a Node program kept in the fixture's `#` lines.
- **L1-D, XML safety over Java.** Our reader refuses any `<!DOCTYPE` and every entity but `&amp; &lt; &gt; &quot; &apos;` and character
  references, where Java's parser expands a document's DTD. Our exporter writes no DOCTYPE; Java's at bb90e71 neither
  (`HomeXMLExporter.java`).
- **L1-E, names.** Java's names where the core mirrors Java (`javax.swing.undo.*`, `java.math.BigDecimal`, `java.math.RoundingMode`),
  the page's where they are its own (`DefaultHandler`, `SAXException`, `Attributes`, `mat4`, `mat3`, `vec2`, `vec3`, `vec4`, `quat`),
  and new ones where the library's were neither (`ZipArchive`, `ZipEntry`, `ZipWriter`, `ZipException`, `XmlReader`,
  `SvgPathParser`, `SvgPathParseException`).
- **L1-F, zip limits** (defaults, each a `ZipLimits` field): at most 10 000 entries, 256 MiB uncompressed in total; every entry's
  inflated size must equal its declared size and its CRC-32 must match. Zip64, encrypted entries and methods other than 0 (stored) and
  8 (deflate) are refused with a `ZipException`. Names are UTF-8 (as `java.util.zip` reads them by default) and held in a `Map`.
- **L1-G, licences.** The licence files of the removed libraries stay in `licenses/` (the fork's rule: keep every upstream notice);
  `docs/FORK.md` records which files no longer ship and why.
- **L1-X1, how the wave runs (the controller's).** T1 and T2 run serially on main (T2 builds the library infrastructure every other
  task uses). Then each library is built in its own worktree, in parallel (phase B: the new library files, their tests and fixtures
  only; no call site, no vendored removal, no docs, no defect number); each branch is reviewed; then phase C runs serially on main
  (merge, call sites, removal of the vendored library, defects numbered serially from 566, docs, e2e, review). Generated files
  (`sh3djs/dist`, the coverage record, the signature inventory) are regenerated, never hand-merged. Why: the libraries are
  independent and long, and the shared list files, generated files and defect numbers would conflict in fully parallel tasks. Cost if
  wrong: merge work in phase C.
- **L1-X2, e2e never runs in a worktree.** Its servers use a fixed port; it runs on main in phase C only. Cost if wrong: an e2e run
  per worktree would collide on the port.
- **L1-X4, the members of a library.** A library holds only the members the core and the page reach once phase C switches the call
  sites, each mirroring a Java call at bb90e71 (as T2's `setLimit` and `end()`); nothing else. Cost if wrong: a member re-added when a
  caller appears.
- **L1-X2b, XML names.** The reader's names follow XML 1.0 5th edition, a superset of OpenJDK 21's Xerces 4th-edition tables: U+2070,
  U+0B70, U+0E5F and the astral pairs are accepted here and refused by Java. Why: the 5th edition is the current standard and nothing
  the exporter or COLLADA writes is affected. Cost if wrong: a home with such a name, which Java would refuse, is read.
- **L1-X5, the scale of a price.** A price or a VAT percentage read from a home (`HomeXMLHandler`) whose scale is outside [-100, 100]
  (`1E+101`, `1E-101`, `1E+100000000`) is refused as a malformed number, the way `parseOptionalDecimal` refuses `12,5`
  (`SAXException("Invalid value for decimal attribute price")`). Why: our `BigDecimal`, like Java's, aligns two scales by building
  `10^|difference|`, so a hostile home with two such prices costs seconds on every price sum; no real price needs more than 100 digits of
  scale. The catalogue and the preferences read their own resources and are not limited. Cost if wrong: a home with an absurd price,
  which Java would open, is refused (defect 583).
- **L1-T8-1, the svgpath reference.** The svgpath reference is Batik 1.10 on OpenJDK 21 with only the sin/cos intrinsics off (`-XX:DisableIntrinsic=_dsin,_dcos`): fdlibm trigonometry as Node's V8, pow's intrinsic kept so Batik's pow10 table stays the one desktop Java builds (-XX:-UseLibmIntrinsic breaks Math.pow(10,i) for 9 exponents); the unit suite (Node) matches bit for bit; Chromium's V8 trig differs in the last bit (sin/cos/acos on ~3-8 % of inputs), so in the browser 6 of 2478 cases (no catalogue shape) differ at the 1e-15 level; no JS can match both — cost if wrong: a noise-level coordinate in an arc of a cut-out shape.
- **L1-X3, worktrees.** The libraries are built in worktrees under the scratch directory (`wt/<library>`), their `node_modules` symlinked
  from the main checkout. Why: there is no network for `npm ci`, and a worktree outside the repo keeps the checkout clean. Cost if wrong:
  none; they are removed with the wave.
- **L1-X6, one commit per call-site switch.** Phase C numbered its defects serially but committed each library's call-site switch once
  (571-576, 578-583, 584-586): the switch is what fixes them, and splitting would need intermediate states that do not build. The
  `docs/FORK.md` index names each real commit by a `git log --grep` text it finds. The final review's defects (587 to 592) have one
  commit each. Cost: none.
- **L1-T4-1, incomplete Huffman codes.** The inflater refuses an incomplete code as zlib does (`invalid code lengths set`), except a
  single distance code. Why: `node:zlib` is the reference (L1-C) and a stream zlib refuses is damaged. Cost if wrong: a stream zlib
  refuses, which another inflater reads, is refused.
- **L1-T4-2, zip names.** A name is read as `java.util.zip` reads it (UTF-8; a malformed name is `ZipException: invalid CEN header (bad
  entry name or comment)`), confirmed by running OpenJDK 21. Why: L1-F said "as `java.util.zip` reads them"; the first draft let a
  malformed name collapse to U+FFFD. Cost if wrong: an archive with a non-UTF-8 name (which desktop Sweet Home 3D refuses too) is refused.
- **L1-T6-1, `RoundingMode` and `setScale`.** `setScale` keeps Java's `(scale, RoundingMode)` signature; `RoundingMode` holds `HALF_UP`
  only, said in its doc comment, and nothing throws for another mode (unreachable: no call site uses one). Cost if wrong: a mode added
  when a caller needs it.
- **L1-T6-2, `doubleValue` kept.** The page's two number conversions (`toolkit.js:1253`, `FurnitureTablePanel.js:568`) call one named
  method instead of `parseFloat(String(x))`; it is `java.lang.Number.doubleValue`, which Java's `BigDecimal` has, and the VAT spinner
  (defect 591) uses it too. Cost if wrong: one small member.
- **L1-T8-2, the arc port stays in `lib/svgpath`.** `ArcIterator`, `AffineTransform.getRotateInstance` and `Path2D.Float.append` of
  OpenJDK 21 are ported inside `SvgPathParser`, because bit-exactness needs them today and the vendored `geom.js` is replaced by plan 2
  anyway. Cost if wrong: one move in plan 2 (carried below). *Closed by plan 2, Task 6 (L2-T6-7): `SvgPathParser` calls our `Arc2D.Double`.*
- **L1-T8-3, defect 586 re-based.** 586 is kept and re-based on its own cause, the vendored arc code's start-point noise (9 of the 64
  absolute-arc rows, no catalogue shape), tested through `getShape` on those fixture rows and described as exact in Node only (L1-T8-1);
  the catalogue's arc bits belong to 585. Why: a real, distinct cause, and the numbering stays contiguous. Cost if wrong: a defect number
  for noise below what `Area` and `getBounds2D` show.
- **L1-X5 extended (F-B5).** A price or a VAT percentage read from a home with more than 100 significant digits is refused like a
  malformed number, as one whose scale is outside [-100, 100] is: the scale cap alone let a text of four million digits cost 2 s to read
  and 1.5 s at each render. It amends defect 583 (same cause) and takes no number. Cost if wrong: a 101-digit price, which Java would
  open, is refused.
- **F-A1, characters XML 1.0 refuses.** `XMLWriter` writes a character XML 1.0 refuses (U+0001 to U+0008, U+000B, U+000C, U+000E to
  U+001F, U+FFFE, U+FFFF, a lone surrogate; U+0000 too, which the reader refuses as well) as U+FFFD (defect 587). Why: Java writes it raw
  and desktop Sweet Home 3D then falls back to its serialized `Home` entry, which our editor does not write, so the home would be lost;
  U+FFFD keeps a visible mark. Tab and carriage return keep Java's bytes (the carry below). Cost if wrong: a pasted soft line break
  becomes a replacement character instead of a line break.
- **F-A4, already compressed entries.** `ZipWriter` stores an entry whose data starts with a JPEG, PNG, GIF, zip or gzip signature,
  whatever the level: they do not shrink and deflating them cost seconds (20 MiB: 4493 ms before, 64 ms after). Not a numbered defect (a
  speed regression of this wave). Cost if wrong: a few bytes larger saves for such files.
- **F-A6, parked.** The zip reader's budget counts the sizes the headers declare, not the bytes read, so a hostile archive can inflate
  one entry several times within 256 MiB each; low, and bounded by L1-F. Cost: that bound.
- **Fix wave scope.** One fix wave took F-A1 to F-A5, F-B1 to F-B6 and the triaged items of the two final reviews (defects 587 to 592,
  the amendment of 583, the cleanups, the documents); F-A6 was parked.

### Close of the libraries wave, plan 1 (2026-12-13)

Plan 1 ran from 2026-12-12 to 2026-12-13 (start e31d9f9, 40 commits before this closing one; the figures below were measured on the final tree).
It replaced six of the eight vendored scripts of the page by our own strict TypeScript, each tested against its outside reference
(L1-C): `jsXmlSaxParser.min.js` by `lib/xml/`, `jszip.min.js` by `lib/zip/` (read in the page, written in the recorder's worker,
`dist/lib/zip.min.js`), `big.min.js` by `lib/decimal/` (`java.math.BigDecimal`, with its scale), `gl-matrix-min.js` by `lib/vecmath/`,
`swingundo.js` by `lib/undo/` (`javax.swing.undo`) and `batik-svgpathparser.js` by `lib/svgpath/`. The wave also closed the
external-entity hole of the XML reader (defect 565), bounded the zip reader (L1-F) and removed a regex built from a home's attribute
(defect 588).

- **Defects 565 to 592** (28; 583 amended by ruling F-B5), listed in `docs/FORK.md`; the call-site switch of a library fixed its defects in
  one commit (ruling L1-X6), so some index rows name a shared commit. Items 35 (defect 566) and 63 (defect 567) of the carry list are
  closed, with 60 (defect 579), and V3-T6-3 is superseded (defects 578 to 583).
- **Tests:** `npm test` runs 4272 tests (4030 at the close of the audit pass, 2026-12-08, 62e3103; `npm run e2e` 11 as then).
  `tests/unit/core/coverage.json` holds 147 files (the 111 model, io and viewcontroller files and the 36 files of `core/lib/`), all on
  `sh3djs/strict-files.json`; the typing debt stays 0 `any`.
- **Vendored files left:** two. `sh3djs/lib/vendor/geom.js` (1 080 158 bytes, `java.awt.geom` of OpenJDK 8) and `sh3djs/lib/stroke.min.js`
  (65 252 bytes, OpenJDK 8's Pisces); they were eight at e31d9f9 (the six above and these two). The licence files of the removed ones stay
  (L1-G).
- **`sh3djs/dist/`:** 514 files and 9 257 122 bytes at e31d9f9, 509 files and 9 037 089 bytes at the close (`find sh3djs/dist -type f`); `bin/build`
  does not print a size. `dist/lib/sweethome3d.min.js` is 1 976 652 bytes. `dist/lib/zip.min.js` is new (the worker's zip library).
- **Order of the plan 2 work, then:** `geom.js` and `stroke.min.js` (one plan: `core.js` and `graphics2d.js` reach both, they interlock;
  OpenJDK 21 strokes with Marlin, so the stroke's expected values need their own ruling), carrying the arc port of `SvgPathParser.Builder`
  into `java.awt.geom` (L1-T8-2); then the page-code wave, then Steps 2 and 3.

### Carried by the libraries wave, plan 1

- *(Plan 2, geom.)* Move `ArcIterator`, the rotation and the append that `SvgPathParser.Builder` ports from OpenJDK 21 into our
  `java.awt.geom`; the parser then calls `Arc2D` (L1-T8-2).
- *(Exporter.)* `XMLWriter` escapes only the line feed (`&#10;`) where XML 1.0 reads a raw tab or carriage return in an attribute value
  as a space, and a raw carriage return in a text as a line feed; the exporter should write `&#9;` and `&#13;` (a value) and `&#13;` (a
  text). Not changed: Java's exporter writes them raw and the golden files pin those bytes (defect 569, ruling F-A1).

## The libraries wave, plan 2

Replaces the two vendored scripts left, `sh3djs/lib/vendor/geom.js` (`java.awt.geom`, `Area`) and `sh3djs/lib/stroke.min.js` (Pisces),
by our own strict TypeScript (plan `docs/superpowers/plans/2026-12-13-libraries-wave-plan-2.md`, workspace
`.superpowers/sdd/2026-12-13-libraries-wave-plan-2/`). Task 1 (2026-12-13): the staging and the base classes (`Shape`, `PathIterator`,
`Point2D`, `AffineTransform` without `createTransformedShape`, `RectangularShape`, `Rectangle2D` and `RectIterator`, `Line2D` and
`LineIterator`, `IllegalPathStateException`), 10 files in `sh3djs/src/core/lib/geom/`, at 100 % in the
record, tested against OpenJDK 21 (`tests/unit/fixtures/geom/base.txt`, 31 sections, bit-exact; the fix round of 2026-12-13 removed the members nothing reaches, L2-T1-6). Task 5 (2026-12-13): `BasicStroke` and the Pisces stroker (`Stroke`, `PathConsumer2D`, `Helpers`, `Curve`, `Stroker`, `Dasher`, `BasicStroke`), 7 files in `sh3djs/src/core/lib/stroke/`, staged with the geom classes and at 100 % in the record, tested bit for bit against `stroke.min.js` (`tests/unit/fixtures/stroke/strokes.txt`, a Node program in its `#` lines that runs the old scripts in a vm context; ruling L2-C).

**Closed (2026-12-13).** Plan 2 is done: `sh3djs/lib/vendor/` and `sh3djs/lib/stroke.min.js` are gone and no vendored script is left. Tasks 1 to 5 ported
`java.awt.geom` (`Shape`, `PathIterator`, `Point2D`, `AffineTransform`, `Rectangle2D`, `Line2D`, the curves, `Path2D`, the ellipses and arcs, `Area`)
and the stroke (`BasicStroke`, the Pisces stroker) into `sh3djs/src/core/lib/geom/` and `lib/stroke/` (40 files), each pinned bit for bit by a fixture
(OpenJDK 21 for the geom classes; for the stroke the old script's output, ruling L2-C); Task 6 switched the core and the page to them and deleted
`geom.js`, `stroke.min.js` and the staging (defects 594 to 600, `docs/FORK.md`); Task 7 is the final review (whole branch: 0 Critical, 1 Important,
12 Minor) and its fix wave: the regeneration recipes of `geom/base.txt` and `stroke/strokes.txt` (each regenerated to the same bytes from the text of its header),
the dead staging of `strict-check.mjs` and `geom-base.test.mjs`, the stale present tense in the core, tests and docs, the licence text back to verbatim
(`docs/FORK.md` holds the note), the e2e fixture's README. No defect came out of the fix wave (defects 16 to 600 in all). Figures after the last fix: `npm test` 4 415 tests, 0 failing;
coverage record 187 files (147 at plan 1's close, +40 geom and stroke files, each at 100 % lines and functions, `emitted` branches apart); `any` 0;
`sh3djs/dist` 507 files and 8 771 067 bytes (509 and 9 037 089 at plan 1's close: `lib/geom.min.js` and `lib/stroke.min.js` are gone, the core grew);
`npm run e2e` 11. Left on the record: (a) `npm test` was red at 2f2e136 and a163dee (the fix round's intermediate commits), so those two are not bisectable;
(b) several plan commits carry the trailer "Claude Sonnet 5.5" (620dadf, cd23af1, c5e140b, d14e174, b09e1bc): history is not rewritten; (c) Task 6 Step 4's grep
`grep -rl 'geom.min.js\|stroke.min.js' sh3djs/dist dev bin tests` is not empty and need not be: it prints the licence text, which names the old scripts and is kept
verbatim, and `strokes.txt`, whose header names the script it was printed from. The `L2-X` numbers of this section (`L2-X1`, `L2-X2`, ...) are REFACTOR's own, not the
ledger's of the same number.

### Rulings of the libraries wave, plan 2

- **L2-A, staging.** Until Task 6 the new classes are compiled alone by `sh3djs/tsconfig.geom.json` and loaded by
  `tests/unit/support/geom.mjs` (`loadGeom`, `loadOldGeom`); c8, the coverage record and the strict check include them, and a file in both
  configs is refused. Cost if wrong: a staged class compiles alone but not in the core; Task 6 fixes it.
- **L2-B, the reference for geom is OpenJDK 21**, including where it differs from the OpenJDK 8 that `geom.js` converts. Cost: a bound or
  a hit test that changes.
- **L2-C, the reference for the stroke is `stroke.min.js`** (Pisces, to the bit), not OpenJDK 21's Marlin. Cost: outlines stay Pisces's.
- **L2-D, names and overloads.** Java's names; the overloads the callers use are one TypeScript method with a dispatch on the argument
  count and type; Float subclasses round with `Math.fround`. Cost: a caller of JSweet's mangled names is renamed at the switch.
- **L2-E, finding the defects.** Each staged case is also tried on the old library; the differences go to the task report and, at Task 6,
  become numbered defects.
- **L2-F, exceptions** are made by `javaException` with Java's class names; iterators throw the core's `NoSuchElementException`.
- **L2-G, licences.** `THIRDPARTY-LICENSE-OPEN-JDK.TXT` covers the port; `docs/FORK.md` is updated at Task 6.
- **L2-X1, staged files are core files for the gates** (strict list, 100 % record, no `any`). Cost: none.
- **L2-X2, a file may be in only one config.** Cost: none.
- **L2-T1-1, `Dimension2D` is not ported** (nothing reaches it: `setFrame(Point2D, Dimension2D)` is left out). Cost if wrong: add it, 40 lines.
- **L2-T1-2, Java's overloads of `contains`, `intersects`, `outcode` and `transform` are one method each,** with
  protected hooks `containsPoint`, `containsRectangle` and `intersectsRectangle` for `RectangularShape`'s subclasses (Java's abstract
  overloads taking doubles). Cost: later shapes (`Ellipse2D`, `Path2D`) implement the hooks.
- **L2-T1-3, `float[]` is a `Float32Array`** (the store rounds, as Java's float store) and `double[]` a `number[]`; `currentSegment` and
  `transform` take either. Cost: a caller passing a plain array expecting float rounding gets doubles.
- **L2-T1-4, unreachable Java code is not ported:** the `Float`/`Double` `Rectangle2D`/`Line2D` members no caller reaches
  (`setLine`, `getBounds`, `setFrameFromCenter`), the float constructors of `AffineTransform` from arrays, and its `hashCode`. Cost if
  wrong: a missing member is a runtime TypeError, found by Task 6's switch.
- **L2-T1-5** (superseded by L2-T1-6): it rebuilt the `NoninvertibleTransformException` message; that class no longer exists.
- **L2-T1-6 (L2-X4), a member nothing reaches is not ported.** Removed after the Task 1 review, each checked against the core
  (`sh3djs/src/core/**/*.ts` without `types/`), the page (`sh3djs/src/*.js`) and the Java sources the later tasks port (`Path2D`,
  `GeneralPath`, the curves and their iterators, `Area` and `sun.awt.geom`, OpenJDK 8's Pisces and `BasicStroke`; `createStrokedShape`
  strokes with a null transform, so `PiscesRenderingEngine.userSpaceLineWidth`'s `getType` and `isIdentity` are not reached):
  `AffineTransform` `getType`, `calculateType`, the `TYPE_*` constants and the `type` field, `isIdentity`, `createInverse`, `invert`,
  `inverseTransform`, `equals`; the whole `NoninvertibleTransformException` (nothing throws it any more); `Rectangle2D.intersect`,
  `union`, `createIntersection`, `createUnion`, `intersectsLine(Line2D)` (the four-number form stays: `Arc2D` calls it);
  `RectangularShape.setFrameFromDiagonal`; `Line2D.linesIntersect`, `intersectsLine`, `getP1`, `getP2`; the instance `Point2D.distance` and
  `distanceSq` (the static ones stay: the core calls them). Their fixture sections and tests went too (`affine-type`, `affine-inverse`,
  `affine-noninvertible`, `affine-inverseTransform`, `affine-equals`, `line2d-intersect`, `rect2d-diagonal`,
  `rect2d-intersection-union`; the others lost only those calls). Cost if wrong: Task 6's grep of the page's member calls finds a
  member missing and re-adds it from the OpenJDK 21 source (a few lines each).
- **L2-T2-1 (L2-X4), a member of `sun.awt.geom` nothing reaches is not ported, nor a parameter nothing reads.** Left out: `Curve.toString`,
  `controlPointString`, `round`, `signeddiffbits`, `diffbits`, `prev`, `next`; `dXforT` of every order and `dYforT` of the orders 0 to 2;
  `Order3.dYforT` keeps only the first derivative (`refine`, its one caller, reads nothing else); `Order2.getCX0`/`getCY0` and
  `Order3.getCX0` to `getCY1`; `accumulateCrossings` (Task 4 adds it with `Crossings`); the parameters of `refineTforY(t0, yt0, y0)`,
  `refine(a, b, c, target, t)` and `findIntersect` (`ymin`, `slevel`, `tlevel`: Java read them only in commented-out prints) that nothing reads;
  `QuadCurve2D.solveQuadratic`'s one-argument form (every caller passes the result array). Checked against the page, the core and the Java
  sources of `Path2D`, `Area`, `AreaOp` and `sun.awt.geom`. Cost if wrong: a TypeError in Task 3 or 4, fixed by adding the member with its Java test.
- **L2-T2-2, Java code that cannot run is not ported** (L2-T1-4 precedent): `Curve.compareTo`'s `try { ... } catch (Throwable) { return 0; }` around
  `findIntersect` (the parameters s and t stay in [-0.1, 1] and a span above `TMIN` = 1E-3 always has a midpoint different from both ends, a
  NaN span fails `> TMIN`, and the recursion is about 22 levels deep, so nothing is thrown and no `StackOverflowError` can be caught); the three
  `InternalError("no s/t progress!")` of `findIntersect` (the same reason); `Order3.refine`'s `if (false && ...)` block; and the debugging prints of
  `compareTo`. The bisection fallback of `Order3.TforY` IS ported (it runs: the `order3-tfory` curve with a tiny `ycoeff3` reaches it). Cost if
  wrong: a case that throws in Java would loop or return in ours; none was found by the fixture or a fuzz of about 10^7 curve pairs.
- **L2-T2-3, `QuadCurve2D.ts` holds only `solveQuadratic`,** the one member `Order3` calls, because the class belongs to Task 3, which grows this
  file and keeps the solver as it is. Cost: none if Task 2 merges before Task 3 starts; else a merge fix.
- **L2-T2-4, `java.lang.InternalError` is a bridged exception** (`javaException`, as Task 1's exceptions) with Java's message; the numbers in
  `backstepping from <a> to <b>` print JavaScript's way (`5`, Java `5.0`), masked as `#` in the fixture. Cost: another digit string in a message
  nobody parses.
- **L2-T2-5, `Curve.ulp` is a `DataView` implementation** on one module-level buffer (`Math.ulp` does not exist in JavaScript), checked against Java
  for 0, subnormals, powers of two and the largest double. Cost: none known.
- **L2-T2-6, what the L2-E record of Task 2 shows** (recorded before the switch, with a harness since deleted: 558 of 5162 lines
  differ, the list in the task's workspace): geom.js has no `accumulateExtremaBounds*` (495 lines); its `fairlyClose` tolerance is `1.0E-10`
  where JDK 21 has `1E-8` (the 38 `compareTo` and 22 `curve-refine-close` lines); it has no `isFinite(y1)` return in `compareTo`, so it never
  leaves its search for a curve ending at Infinity (compareTo-errors lines 12 and 13, the two Infinity cases, are not run on it; line 11 runs and
  differs by the `fairlyClose` tolerance, 3 of 13 lines in all). Its solver (0 of 137 lines), its path crossings (0 of 46) and its exceptions (`InternalError` and `IllegalPathStateException`, same
  classes and messages) agreed with Java in that harness once it gave it arrays it recognises (`Symbol.hasInstance` of its realm's `Array`),
  `currentSegment$double_A`, and reads the exception class with `javaClassOf` (tests/unit/support/geom.mjs: the first `__classes` entry that is
  not a generic base, because geom.js's lists order the classes differently from ours). Task 6 turns the differences above into numbered
  defects. Cost: none, a record.

- **L2-T3-1 (L2-X4), a member nothing reaches is not ported, nor a dead branch of a member that is.** Searched in the core, the page,
  `SvgPathParser.ts` and the JDK sources later tasks port (Area, AreaOp, Crossings, Edge, CurveLink, ChainEnd, jdk8 `BasicStroke` and Pisces). Left
  out: `Path2D.Double` and its iterators, `trimToSize`, the static `contains` and `intersects` over a `PathIterator`, `getBounds`, the
  serialisation, `AffineTransform.createTransformedShape`; `Ellipse2D.Double`, the no-argument and `Rectangle2D` constructors of `Ellipse2D.Float`
  and `Arc2D`, `setArcByCenter`, `setArcByTangent`, `setAngleStart/Extent` (every form), `setAngles`, the point getters and `hashCode`/`equals` of
  both; `CubicCurve2D.Double`, `solveCubic`, the `Point2D` and array forms of `setCurve`, the `RectangularShape`-less accessors that call them;
  `QuadCurve2D` itself (only its array statics and `solveQuadratic` stay), `RoundRectangle2D` and `QuadIterator` (so the brief's files `QuadIterator.ts`, `RoundRectangle2D.ts` and `RoundRectIterator.ts` are not created: no call site reaches them); the `Path2D.Float(Shape, AffineTransform)` constructor, `cloneCoordsFloat` and `cloneCoordsDouble`, and the package-private `append(x, y)`; `FlatteningPathIterator`'s
  second constructor (a recursion limit) and its two accessors. In `Path2D.Float.pointCrossings` the `numTypes == 0` return is not written:
  `contains` answers false below two segments before it calls. The static `Path2D.getBounds2D(pi)` reads the first segment before its loop as a move to and drops Java's `bounds == null` handling and `default: continue`: the same result for its two callers, `Path2D.getBounds2D()` (a `Path2D` always starts with a move to, which `needRoom` enforces) and `CubicCurve2D.getBounds2D()` (a `CubicIterator` starts with one); it differs from Java only for an iterator whose first segment is not a move to. Cost if wrong: a later task that reaches one of them adds it with its fixture.
- **L2-T3-2, `Path2D.Float` keeps its coordinates in a `Float32Array`,** so each store rounds to a float as Java's `(float)` does, and the iterators
  copy or transform from it into the caller's array (a `Float32Array` for Java's `float[]`, a `number[]` for `double[]`). The constructor
  capacities only size that array, and its growth policy (double, at least the need) is not Java's (an add of more than `Integer.MAX_VALUE`
  cannot happen here): it cannot be seen, the 1500-segment and 5000-segment fixture lines grow every capacity from 0. `GeneralPath` is a subclass
  with `Path2D.Float`'s constructors. Cost: none visible.
- **L2-T3-3, the fixture is printed with the sin and cos intrinsics off** (`-XX:+UnlockDiagnosticVMOptions -XX:DisableIntrinsic=_dsin,_dcos`, the
  recipe of L1-T8-1; the command is in the fixture's header): Java's intrinsic `Math.sin` and `Math.cos` differ from V8's fdlibm in the last bit
  on some inputs: with the intrinsics on, 51 of the 2418 data lines differ (arc section; measured in the review). Cost: Node's V8 is what the fixture
  now records; as L1-T8-1 measured, Chromium's V8 trigonometry differs from Node's in the last bit on about 3-8 % of inputs, so a browser can still show a
  last-bit difference in an arc iterator that no Node test sees.
- **L2-T3-4, `Arc2D.normalizeDegrees` reduces with `%`** where Java uses `Math.IEEEremainder(angle, 360.0)` and then turns -180 into 180: the
  remainder of `%` (exact, the sign of the dividend) is brought into [-180, 180] by one exact subtraction of 360, and -180 becomes 180. The two give the
  same number for every input (the tie at 180 is the only place they could differ, and both end at 180); NaN and the infinities give NaN in both.
  Played: 25 angles, among them 1e10, 1e300, 541, -541, 1260, 1620.5 and the ties. Cost: none known.
- **L2-T3-5, `Arc2D`'s private `contains(x, y, w, h, origrect)`** passes the caller's `Rectangle2D` only to avoid building one; ours always builds
  the `Rectangle2D.Double` of the four numbers (`intersectsLine` reads the same four values). Cost: one allocation.
- **L2-T3-6, what the L2-E record of Task 3 shows** (recorded before the switch, with a harness since deleted, as `L2E_OUT=<file> node --test tests/unit/core/lib/geom-shapes.test.mjs`: 478 of 2418 lines
  differ, the list in the task's workspace; it never fails). Three causes: (1) geom.js keeps the coordinates of `Path2D.Float`, `Ellipse2D.Float`,
  `Arc2D.Float` and `CubicCurve2D.Float` as doubles where Java rounds each to a float (the float reads agree, the double reads show the extra
  digits: most of the iterator, append, copy, transform, flatten, ellipse and cubic lines); (2) its `getBounds2D` answers a `Rectangle2D.Float`
  where JDK 21 answers a `Rectangle2D.Double`, **and** it takes the control-point box of a curve (OpenJDK 8) where JDK 21's is tight around the
  curve (L2-B): path-bounds line 23 (`cubicbulge`: Java x 0..4, y -4.5..0, geom.js x -4..8, y -6..0), lines 13 (`quadblob`) and 39 (`ringcubic`), and
  cubic line 1 (Java `0 0 5 5`, geom.js `0 -3 5 8`); the class name alone explains `path-state` and the empty bounds; (3) geom.js computes
  `toRadians` inline as `x * Math.PI / 180` where JDK 21 has `x * DEGREES_TO_RADIANS`, which differs in the last bit and explains the
  `Arc2D.Double` lines, where no float rounding takes part (arc lines 405, 415, 416, 417, 429 and so on: `getBounds2D` and the end points). A few hit-test
  lines differ where the unrounded coordinates flip a crossing. No line differs by a thrown exception; `quad-statics` agrees (0 of 14). Task 6
  turns these into numbered defects. Cost: none, a record.
- **L2-T4-1 (L2-X4), a member of `java.awt.geom.Area` and its helpers that nothing reaches is not ported.** Ported: the constructor (a shape, and the
  copy of an `Area`), `add`, `subtract`, `intersect`, `exclusiveOr`, `isEmpty`, `isSingular`, `getBounds2D`, `clone`, `transform`,
  `createTransformedArea`, the four `contains` and the two `intersects` overloads (one method each, L2-T1-2), `getPathIterator(at)` and
  `getPathIterator(at, flatness)` (the flattened one is the core's main read of an area: `PlanController`, `Object3DBranch`, `Ground3D`,
  `ModelManager`). The core and the page call `new Area`, `add`, `subtract`, `intersect`, `exclusiveOr`, `isEmpty`, `isSingular`, `getBounds2D`,
  `transform`, `createTransformedArea`, `contains(x, y)` and the two `getPathIterator`s on an `Area`. **No call site has an `Area` receiver for
  `contains(x, y, w, h)`, `contains(Point2D)`, `contains(Rectangle2D)` or either `intersects`** (the core's `intersects` receivers are
  `GeneralPath`, `Path2D.Float`, ellipses and stroked shapes): they, `Crossings`, `findCrossings(curves)` and the three `accumulateCrossings` exist
  because `java.awt.Shape` (Task 1) requires the members, and are reached only through that contract. Left out, each searched for in
  `sh3djs/src/core/**/*.ts` (minus `types/` and `lib/`) and `sh3djs/src/*.js` and not found: `Area.reset`, `isRectangular`, `isPolygonal`,
  `getBounds`, `equals(Area)`; `Edge`'s `getEdgeTag`, `setEdgeTag`, its three-argument constructor and `toString`; `CurveLink`'s `absorb(curve, …)`,
  `isEmpty`, `getCurve`, `getYBot`; `ChainEnd`'s `getChain`, `getPartner`; `AreaOp`'s `EmptyLinkList` and `EmptyChainList` (the two undefined
  paddings of `resolveLinks` take their place) and its debugging prints (`Still inside at end of active edge list!`, `Odd number of chains!`, the
  `if (false)` dumps); `Crossings`' `NonZero`, `findCrossings(PathIterator)`, the `accumulate*` path scanners and `print`. Cost if wrong: add the
  member, each is a few lines.
- **L2-T4-2, `Area.getPathIterator(at, flatness)` uses Task 3's `FlatteningPathIterator`** (the ambient declaration of the staged build and the
  stand-in test went with the merge of main, 2026-12-13); the flattened outlines of 20 shapes under two transforms and three flatness values are
  pinned in the fixture section `iterator-flat`, printed by OpenJDK 21. Cost if wrong: none, a test.
- **L2-T4-3, `AreaOp`'s `InternalError("backstepping to … from …")` is not ported, as it cannot run (L2-T2-2).** Java throws it when a comparison
  leaves `yrange[1] <= yrange[0]` (AreaOp.java:303-306). At the start of a band `yrange[1] > yrange[0]`: the band's first edge has `yBot > y`, the
  next top is greater than `y` (AreaOp.java:263-270) and the new edges start at `y`. Every later write keeps it above `yrange[0]` or throws first:
  `Curve.compareTo` (the throw at :997-1001, the assignment at :1003, the guarded assignments at :1073-1076, :1113-1127 and :1293),
  `Order1.compareTo` (:224-230, :280-289; a NaN intersection fails both tests and writes nothing) and `Edge`'s cache (it lowers `yrange[1]` to
  `lastLimit` only when `yrange[0] < lastLimit`). Cost if wrong: a comparison that leaves an empty range goes on, where Java throws; found
  nowhere in 150 000 random operations, 140 000 of which threw other exceptions.
- **L2-T4-4, one dead Java branch is not ported:** `Crossings.EvenOdd.record`'s swap `if (ylh > yhl)`. After the leading ranges are skipped,
  `ystart <= yrhi` holds at every step (the ranges are sorted and disjoint and `ystart` only takes the later of two values), so `ylh <= yhl`. 600 random
  runs of `record` against Java (section `crossings-record`) and 20 000 random areas never reach it. Cost if wrong: a wrong range list for a record
  that overlaps no range, which Java would swap.
- **L2-T4-5, `Crossings.EvenOdd.record` is also tested on its own** (section `crossings-record`, 600 runs of 1 to 7 ranges, the `limit` and the
  `yranges` read back by reflection: the regeneration command opens `sun.awt.geom`), because the area operations reach few of its branches.
  Cost if wrong: none, a test.
- **L2-T4-6, the fixture is printed with the fdlibm `Math.cos`** (`-XX:+UnlockDiagnosticVMOptions -XX:DisableIntrinsic=_dcos`): HotSpot's x86
  `Math.cos` intrinsic differs from StrictMath's (V8's `Math.cos`) in the last bit for about 3 % of the arguments, and `Order3.TforY`'s cubic solver
  calls it (a cubic control point of the `chain` section differed by 3 ulp). `Math.pow` stays HotSpot's: V8's `pow` agrees with it where fdlibm's does
  not (18 of 20 000 random arguments against 11 %). The same flags as item 49. Cost if wrong: a fixture printed by another CPU's intrinsic
  fails the area tests in the last bit; regenerate with the flags.
- **L2-T4-7, `Curve.accumulateCrossings`, `Order0.accumulateCrossings` and `Order1.accumulateCrossings` are added** to Task 2's files (the
  Crossings of `Area.contains`/`intersects` call them; Task 2 left them out under L2-X4 because nothing reached them then). The merge with Task 2's
  files touches only those three methods. Cost if wrong: a conflict at the merge, resolved by keeping both.
- **L2-T4-8, the `InternalError("Odd number of new curves!")` is ported; the other throws and prints of the sweep are not.** An even-odd or
  non-zero path with two or more contours broken by a NaN `y` leaves one stray edge per contour, the band ends "still inside" and has an odd
  number of links: Java throws `Odd number of new curves!` (AreaOp.java:470) where an unported port fails with a `TypeError` (3 330 of 4 000 random
  NaN-`y` operations). The fixture has five such shapes (`nan2n`, `nan2e`, `nan3n`, `nan3e`, `nanstray`), alone and in every operation (104 lines
  of the fixture are the throw). Not ported, as nothing reaches them (L2-T2-2): `Odd number of chains!` (AreaOp.java:442, :481; the links of a band
  are even, each pairing of links or chains changes the chain count by 0 or 2, so it stays even; 0 in 150 000 random NaN operations, where "new
  curves" threw 139 741 times); `CurveLink`'s two `bad curvelink` throws (`yend` is at most every active edge's `yBot`, because `yrange[1]`
  starts at an edge's `yBot` or the next top and each comparison lowers it to at most both `yBot`s); `ChainEnd.linkTo`'s two throws (the links of a
  band alternate ENTER and EXIT under every classifier); and `Area.transform`'s `NullPointerException("transform must not be null")` (the
  parameter's type excludes null; nothing passes one). Cost if wrong: a `TypeError` where Java throws `InternalError` or `NullPointerException`
  for an input none of the fixture, the fuzz or the page produces.
- **L2-T4-9 (the controller's), the edge sort is `Array.prototype.sort`, not a port of `java.util.TimSort`.** Java's `Arrays.sort` (TimSort, from 32
  elements on) and V8's sort agree on every finite outline (0 of 20 000 random integer-polygon operations differ: a consistent comparator makes any
  stable sort give one order; the fixture's `zig` and `zag`, of more than 32 edges, pin it, and a test checks their size). They differ only with a NaN
  `x`: the comparator is then inconsistent and the two sorts order the edges differently (155 of about 3 000 random NaN-`x` operations, from 32 edges
  on; one case in 4 000 makes Java throw `IllegalArgumentException: Comparison method violates its general contract!`, which ours never does).
  Cost if wrong: such outlines (a NaN coordinate in a plan) differ from Java's, and porting TimSort with its own Java-pinned tests is the fix.
- **L2-T4-10, what the L2-E record of Task 4 shows** (recorded before the switch, with a harness since deleted, as `L2E_OUT=<file> node --test --test-name-pattern=L2-E tests/unit/core/lib/geom-area.test.mjs`:
  584 of 6584 lines differ, the list and the causes in the task's workspace, `task-4-l2e-differences.txt`): 531 lines come from `fairlyClose` (`1.0E-10`
  in geom.js, `1E-8` in JDK 21, the same finding as L2-T2-6: with it patched the record drops to 53 lines); 26 from `AreaOp.pruneEdges`, which
  returns its list of `Edge`s where Java returns an empty list when fewer than 2 edges remain (an area built on a NaN coordinate then holds an
  `Edge` and the next call fails with `... is not a function`); **27 from `MAX_LINK_COUNT`**: JDK 21 consumes the subcurves mid-sweep once 1 024
  links have built up (AreaOp.java:410-416), which geom.js, converted from JDK 8, lacks (setting `AreaOp.MAX_LINK_COUNT = Infinity` on ours makes
  exactly those 27 lines differ from the fixture, and all 27 are among the 53 left with `fairlyClose` patched). Task 6 turns them into numbered
  defects. Cost: none, a record.

- **L2-T5-1 (L2-X4), what of Java's stroking is not ported.** Searched in the core, the page (`sh3djs/src/*.js`: `graphics2d.js`, `PlanComponent.js`, `ShapeTools.js`,
  `Polyline3D.js`, `JSViewFactory.js`) and `Polyline.ts`: the page calls `BasicStroke` with 1, 3 or 6 arguments, the six constants, `createStrokedShape`, `getLineWidth`,
  `getEndCap`, `getLineJoin`, `getMiterLimit`, `getDashArray` and `getDashPhase`, and nothing calls `equals`, `hashCode`, a zero-argument or a two- or four-argument
  constructor beyond the defaults. Left out: `BasicStroke.equals`, `hashCode` and the zero-argument constructor; `RenderingEngine` and `PiscesRenderingEngine`
  (`createStrokedShape` strokes with a null transform, so `strokeTo`'s transform, normalisation (`NormalizingPathIterator`) and thin-line (`userSpaceLineWidth`,
  `nearZero`) branches, `getAATileGenerator` and the tile classes are never reached: what is left, the chain Stroker, then Dasher when there is a dash, fed by
  the shape's iterator, is `BasicStroke.createStrokedShape`), `TransformingPathConsumer2D` and its filters (every `transformConsumer` returns its consumer for a null
  transform), `PathConsumer2D.getNativeConsumer` and the `getNativeConsumer` of the consumers; in `Helpers`: `polyLineLength`, `evalCubic`, `evalQuad`, `widenArray`
  (both), the `InternalError` of `subdivide` for a type other than 6 and 8, the private constructor; in `Curve`: `xat`, `yat`, `dxat`, `dyat` and the `InternalError`
  of `set` for another type; in `Stroker`: the private `somethingTo` (Java declares it and never calls it; `curveTo` and `quadTo` hold its code) and `PolyStack.pop(float[])`,
  `toString` and its growth (`ensureSpace`, `INIT_SIZE`: a JavaScript array grows); in `Dasher`: the `IllegalArgumentException("phase < 0 !")` (only `BasicStroke`
  makes a Dasher, and it refuses a negative phase first) and the starting values of `LengthIterator` that `initializeIterationOnCurve` overwrites before anything reads
  them (`Float.MAX_VALUE`, `Integer.MIN_VALUE`). Cost if wrong: a TypeError at Task 6's grep of the page's member calls, or a caller of an equal strokes check; a few lines each.
- **L2-T5-2 (L2-C), `Stroker.drawBezApproxForArc` has no early return** where OpenJDK 8's Java has `if (cosext2 >= 0.5f) return;` (Stroker.java, `drawBezApproxForArc`, the
  line before `float cv`); the script's method (`drawBezApproxForArc`) goes on to `4/3 * Math.sqrt(0.5 - w) / (1 + Math.sqrt(w + 0.5))`. Ours follows the script. Only a
  round join of a pen so wide that the cosine of the half angle rounds to 0.5 reaches it (a width of 1e8 on a turn of 7.6e-9 rad: `wide-round-join-1`, the fixture's `shape-rare`
  section): the script then draws a flat curve where Java draws nothing. Played: 3 cases, and a mutation that adds Java's return fails them. Cost if wrong: one degenerate
  Bezier segment in an outline nobody draws.
- **L2-T5-3 (L2-C), `Helpers.cubicRootsInAB` takes the real root with `Math.pow(x, 1 / 3)`** where Java has `cbrt(x)` (Helpers.java, the `else` branch for `D >= 0`; the script's
  `cubicRootsInAB`, `var m = Math.pow(E - w, 1 / 3)`). `Math.pow` of a negative number is NaN, which `filterOutNotInAB` drops, so a cut parameter that Java finds is missing.
  Ours follows the script. Reached in about 6 of 20 000 random cubics with a round join (the fixture's `negative-root-1` to `-6`); a mutation with an exact cube root changes
  the editor sections of the fixture too. Cost if wrong: a curve of a thick stroke cut one place less, so an offset curve that bulges a little; Java's `cbrt` is a one-line change.
- **L2-T5-4 (L2-C), `Curve.eliminateInf` returns `Number.MAX_VALUE` and `Number.MIN_VALUE`** (1.8e308 and 5e-324) where Java returns `Float.MAX_VALUE` and `Float.MIN_VALUE`
  (3.4e38 and 1.4e-45): the script's conversion of those constants. It matters when the false-position search starts at a point of infinite radius of curvature (the fixture's
  `infinite-roc-1` to `-4`); the two give different last digits there. Ours follows the script; a mutation with Java's values fails those cases. Cost if wrong: a cut parameter
  that differs in the last digits on a cubic with three collinear control points and a sharp end.
- **L2-T5-5 (L2-C), the round-cap constant is `0.5522848`** (the script's), where Java's literal is `0.5522847498307933f`; the two differ in the 8th digit, so every round cap
  and round join of the old page differs from Java's at the micrometre. Ours follows the script (a mutation with Java's literal fails 13 of the 27 tests). Cost if wrong:
  a round cap that is 3e-9 relative off its circle.
- **L2-T5-6 (L2-C), the arithmetic is double, not float.** The script has no floats: `(float)` casts and the float literals (`2.0f`, `0.125f`, `1000/65536f`) are plain
  doubles, `Math.ulp` is the double one, and `BasicStroke` keeps its width, miter limit, dash and phase as given. Ours does the same and uses `Math.fround` nowhere in the
  stroker. Only the stroked shape's `Path2D.Float` rounds each coordinate to a float on its store, as Java's does (L2-T3-2); the old `Path2D.Float` kept the doubles
  (L2-T3-6, cause 1), so the fixture's `shape-*` sections print the float each old double rounds to, and its `pipeline-*` sections print the doubles the Stroker emits, which
  are equal to the bit. The inputs are floats (a model coordinate is one; `ShapeTools.getShape` rounds them), because the old `Path2D.Float` keeps a double and ours a float:
  the program refuses a number that is not exactly a float. Cost if wrong: Java's float arithmetic differs in the 7th digit; the editor drew the double results until now.
- **L2-T5-7, structure.** The behaviour is Java's, the code is not always: `Curve.breakPtsAtTs` takes a callback and calls it with each piece's offset, where Java returns an
  `Iterator<Integer>` (same work, same order; the pieces are cut in place); Java's overloads that only one caller reaches are one method each (`Curve.setCubic`, `setQuad` and
  `setPoints` for `set`, one `drawRoundJoin`, `emitLineTo(x, y, rev = false)`, `drawBezApproxForArc` called with its arguments); `LengthIterator`'s sides are booleans for
  `Side.RIGHT`; `Helpers` is a namespace of functions (a class of statics with no constructor would leave an uncalled function in the coverage); the Pisces classes other than
  `Stroker` and `Dasher` are not exported in Java and are exported here only as far as `Curve` and `Helpers` need. `Stroker` and `Dasher` stay exported because the fixture
  drives them directly (the `pipeline-*` sections). `PathConsumer2D` lives in `sun.awt.geom` as Java's does, without its native method.
- **L2-T5-8, `sun.awt.geom.Curve.ulp` is public** (Task 2's file, `Curve.ts`): `Stroker` needs `Math.ulp` of a double, which JavaScript has not, and Task 2 wrote one
  (checked against Java for 0, subnormals, powers of two and the largest double; the script's own is the same function). Cost: one word; a merge with Task 4 touches that
  file elsewhere.
- **L2-T5-9, `new BasicStroke(w, cap, join, miter, undefined, undefined)`** (what `ShapeTools.getStroke` passes for a pattern that is not an array) makes a solid stroke
  whose `getDashArray()` is null and `getDashPhase()` is 0. The script gives the same (measured in the review: its overload dispatch takes the four-argument branch, which
  sets a null dash and a phase of 0, and keeps the miter passed), so nothing changes at the switch (Task 6). Nothing reads the phase of a solid stroke either (`graphics2d.js:397-399`
  reads it only with a dash array). The constructor's messages are Java's, thrown as `IllegalArgumentException` of `core.js`. (Fix round 1 corrected this ruling, which first
  said the script's phase was `undefined`.)
- **L2-T5-10, what the L2-E record of Task 5 is.** The fixture is the old library's own output, so there is nothing to record in a separate `describe`: every case of the
  fixture (3 986 data lines in 25 sections: the page's strokes, the dashes as `ShapeTools.getStroke` computes them, the degenerate cases, the sweeps of caps, joins, widths,
  miter limits and dashes, the boundary cases, 300 + 700 seeded random paths, each with a shape line and a pipeline line, and the written cases) is played on ours and compared
  to the bit, and all agree. The differences between OpenJDK 8's Java and the script (L2-T5-2 to L2-T5-6) are not differences between the new library and the old one: ours
  reproduces the script, and each is pinned by a fixture case that a mutation back to Java's behaviour fails. The one difference Task 6 will show against the old library is the
  float rounding of the stroked shape's coordinates (the old `Path2D.Float` keeps doubles: L2-T3-6). The other departures from the old library are L2-T5-11's, all in phases that a
  home file can hold and the UI cannot give (its dash offsets run from 0 to 100 %): where the script never returns, ours does; a phase at or beyond 16 000 000 turns of the
  pattern starts it at 0 (the script walks it); and from 2 turns of the pattern up (offsets of 200 % or more) the start of the pattern can differ, by ulps of the phase, or at
  whole-number offsets by a dash or gap of about 1e-12 at the line's start. Below 2 turns ours is bit-exact with the script.
- **L2-T5-11 (defect 593), the Dasher terminates where the script and OpenJDK 8's Pisces never do.** The script's `Dasher` (and Java's: `Dasher.java`, the constructor's phase loop and
  `lineTo`'s `while (true)`) loops for ever on a NaN or infinite segment length and on a NaN, infinite or huge phase (1e17: `phase -= d` no longer changes it), and walks a phase one
  dash at a time. A home file can hold all of them (`Float.parseFloat` reads `NaN` and `Infinity`, for a point and for `dashOffset`; a `dashPattern` has any number of entries;
  `Polyline3D` strokes every dashed polyline), and the page froze. What is Marlin's and what is ours (OpenJDK 21, tag jdk-21.0.13.1-ga):
  - **Marlin's:** the limit `MAX_CYCLES = 16000000` (`Dasher.java:52-56`) and the phase handling of the constructor (`Dasher.java:157-186`): a phase of `MAX_CYCLES` turns of the
    pattern or more starts it at 0; below that, the whole turns are taken off at once (`floor(phase / cycle) * cycle`, the dash on or off by the parity of the turns and the pattern length),
    so the walk that follows is one turn at most. Ours does the reset (a phase that is NaN or infinite also starts at 0; Marlin keeps a NaN) and takes off one whole turn **less** than Marlin
    (ruling L2-X13, fix round 3): the old script is the reference (L2-C), and its dash-by-dash walk can stop just short of the last turn, leaving a dash of about 7e-15 at the line's
    start (a dot, with a round or square cap): the page reaches it at a dash offset of 100 % (the spinner's top, `JSViewFactory.js:3827-3833`: the phase is exactly one turn, in the same doubles
    and order) with a custom pattern of floats times a float thickness (measured in the re-review: 320 of 102 225 random UI cases; `M 0 0 L 400 0` at thickness 13.27 with the pattern 9.65, 0.03, 2.99:
    24 segments with a butt cap in the script, 18 with Marlin's subtraction). Taking all the turns off would hide that dash; taking `fullcycles - 1` off keeps the walk at about two turns at most
    and every phase below 2 turns of the pattern bit-exact: every offset the UI gives (0 of 102 225 random cases from 0 to 100 %) and the home offsets below 200 % (0 of 6 424
    from 100 % to 200 %); the `shapetools-custom-*` cases, printed by the script, pin offsets 0.25 to 100 %, and the all-turns variant dies on them. The `- 2` mutant survives and
    is not output-equivalent: it changes the start state in 29 098 of 91 351 random cases of 2 turns or more, where neither form is the script's, and no fixture line can pin it,
    because the fixture is the script's output and between 2 and 3 turns the mutant equals the script (0 of 4 827 cases differ; the `- 1` form differs in 1). The bound of about
    two turns of walking is checked by the time test only (240 entries, 3 s).
  - **Ours:** the limit on a segment or a curve. Marlin has none: OpenJDK 21 returns on a NaN or infinite point because `DMarlinRenderingEngine.pathToLoop` drops every point outside
    `±Float.MAX_VALUE / 2`, NaN and the infinities included, before the stroker sees it (measured in the review: NaN line 12 segments, infinite line 0, huge phase 6). Ours gives a
    segment whose `length / cycleLength` is not below `MAX_CYCLES` (NaN, infinite, or too long) as one piece and leaves the pattern where it was; `somethingTo` does the same for a finite
    curve whose control polygon spans that many turns. The output for a non-finite point therefore holds NaN where Java 21's drops the point; a solid polyline with a NaN point gives NaN
    geometry too, and the old page hung.
  Every finite phase the page can produce (offsets 0 to 100 %) is bit-exact with the script, and so is the whole fixture. What still differs among the finite phases below the
  limit (measured in re-review 3 and re-run in fix round 4, its scripts and seeds: random patterns of 1 to 8 float entries times a float thickness):
  - below 2 turns of the pattern (offsets up to 200 %): nothing (0 of 6 424 cases from 100 % to 200 %);
  - from 2 turns up, which only a home file can hold, at non-whole offsets: the start phase, by at most about 12 ulps of the phase (11.25 measured), never the dash index or
    the on/off state: 34 730 of the 97 775 random cases above 100 %, all among the 91 351 at 2 turns or more (the all-turns form gives 35 536; fix round 3 wrote 34 730 as the
    all-turns form's figure, but re-review 2 had measured it for the `- 1` form);
  - from 2 turns up at whole-number offsets (2 to 20): in 5 553 of 30 647 cases (about 18 %) the pattern starts at another dash or on/off state, because the walk and the
    subtraction land on either side of the turn: a dash or gap of about 1e-12 at the line's start appears or disappears. On a 400-unit line 1 206 of them change the segment
    count with a butt or a round cap (484 more, 722 fewer): a dot, with a round or square cap (pattern `[4.48, 9.36, 6.72, 5.61, 0.03, 9.64, 5.38]` as floats, thickness 13.91,
    offset 13: 18 segments in the script and 24 in ours with a butt cap, 30 and 40 with a round cap); the other 4 347 keep it (in the case examined, the same dashes, the
    first one emitted last because the path now starts inside a dash).
  Nothing in the page produces such an offset (the UI gives 0 to 100 %). The other inputs that differ are the ones at or beyond the limit (a phase of 16 000 000 turns or more
  starts the pattern at 0; the script walks it, in minutes or for ever), and the non-finite ones, which terminate where the script hangs. A finite
  segment below the limit still emits up to `MAX_CYCLES * dash.length / 2` dashes (3.1e7 long with `[1, 1]`: 9.3e7 segments, 7 s), as Java 21 does: the limit counts turns, not dashes.
  Not changed: a dashed curve with a NaN or infinite control point still throws a `TypeError` (`LengthIterator.goLeft` writes past its stack: the script throws too, with "reading" for
  "setting", Java an `ArrayIndexOutOfBoundsException`); it is a throw, not a hang, and a test pins it. The value and its boundaries are pinned by tests (a phase of 16 000 001.33 and
  one of 15 999 998.67 turns; a line and a quadratic of exactly 16 000 000 turns; the mutants 1e6, 1e8, the line guard `<=` and the curve guard `>` die). The phase guard's `<=` mutant dies too: `phase / cycleLen` is exactly 16e6 for `dash=[32.4401629185013]`, `phase=519042606.6960208`, whose product is not the phase, so the mutant leaves a phase of -5.96e-8 (a test compares it with phase 0). Cost if wrong: a pattern that restarts at 0 for a phase
  beyond 16 million turns (nobody draws one), and a dash pattern ignored on a segment that long (it was never drawn).
- **L2-T5-12, the stubbed `break` and the boundary mutants** (fix round 1). The `break` of `Curve.falsePositionROCsqMinusX` (`else { break; }`) is not dead: it runs when
  `ROCsq(r) - x` is exactly 0 or NaN (a root hit exactly, or `r` landing on a cusp where `ROCsq` is 0/0); both have measure zero, so 3 000 000 random cubics and quadratics found none.
  Dropping it would change nothing in the output (the loop would recompute the same `r` up to `iterLimit`) and would not remove the branch from the coverage count, so it stays and is
  covered by the `curve-false-position` section: it sets the private `ROCsq` of a `Curve` on both libraries to a stub and calls the private `falsePositionROCsqMinusX`, the expected values
  being the old script's with the same stub. Boundary mutants killed by fixture cases in fix rounds 1 and 2: the miter test `lenSq < miterLimitSq` changed to `<=` (`shape-boundary`: a turn
  whose miter ratio is exactly 5/4 or 5/3, with a limit of that value), the dash phase at a curve's end `>=` changed to `>` (`flat-quad-dash-then-line`). The round-join threshold `<` changed to `<=` (`Stroker.drawRoundJoin`) dies too (fix round 2): the equality is reachable with a half width of 25/128 (width 0.390625, a float) and a turn whose cosine is 0.8 and sine 0.6, where the two offsets are exactly 1000/65536 apart in squared length (`round-threshold-exact-a` to `-c`: `M 0 0 L 10 0 L 14 3`, `... 14 -3`, `... 18 6`; 12 segments, the mutant 11); the first argument given for its survival (a cosine of 16259/16384) held for a half width of 1 only. The fixture also carries the dashes and phases as `ShapeTools.getStroke` computes them (`shapetools-*`: pattern times thickness, their sum times the offset, doubles that
  are not floats), so a `Math.fround` on the stored dash or phase fails `shape-editor` (both mutants were run and die); one on the miter dies as well, through the miter limits of `shape-boundary` that are not floats (`1.6666666666666667`, `1.2499999999999998`, `1.2500000000000002`); the page's miter is always 10, a float, so no page stroke is affected either way. Cost if wrong: none for the output (these rulings and tests only pin what is already so); a stub that reaches a private member is the one coupling to the implementation.

- **L2-T6-1 (defect 594), the stroked outline is a `Path2D.Double`.** Task 5's port stored it in a `Path2D.Float`. JDK 21's `DMarlinRenderingEngine.createStrokedShape` and the old script both keep doubles, and a hit test at an edge showed it (1 042 of 60 000 adversarial cases). Task 5's fixture could not catch it: it prints the outline as float bits, so a float container and a double one print alike; the JDK 21 hit tests and an `instanceof Path2D.Double` assertion pin it now. Cost: `Path2D.Double` is a second copy of `Path2D.Float`'s body (about 200 lines) with `Float64Array` storage.
- **L2-T6-2 (defects 595, 596), the reached causes of the Float shapes and the bounds.** Tight curve bounds and the float storage of the `Float` shapes. Cost: none beyond the tests.
- **L2-T6-3, the `Path2DFloat` bridge stays.** Our `Path2D.Float.createTransformedShape` now rounds to floats as Java's, so the bridge's `createTransformedShape` is redundant, but removing it means rewriting its call sites in `Wall`, `Room`, `Compass`, `Polyline` and `PlanController` and its Java-derived tests; left for the page-code wave. Cost: a redundant bridge.
- **L2-T6-4, `strokes.txt` is regenerated from four files of commit 52deb7c.** Its "#" program loads the scripts deleted at the switch: `git archive 52deb7c sh3djs/src/core.js sh3djs/lib/stroke.min.js sh3djs/lib/vendor/geom.js tests/unit/support/geom.mjs | tar -x -C <dir>`, then the command of its header with `<dir>` as the argument (no worktree, no `npm ci`; run in the fix wave: the same bytes). Cost: a fixture whose generator is in history.
- **L2-T6-5 (defects 597 to 600), the L2-E causes the first Task 6 report called unreached were reached.** `fairlyClose` (the page's camera-body Area), `pruneEdges` on NaN (a room point from a home file), the degrees-to-radians conversion of the arcs (JDK 21's `Math.toRadians`; `Arc2D.Double` at `PlanComponent.js:5710`) and `MAX_LINK_COUNT` (a large union); each has a JDK 21 test red on the old library. A polygon-only fuzz is no evidence about curve causes: the rest is argued from the code path (docs/FORK.md). Cost: none beyond the tests.
- **L2-T6-6, the history is not rewritten.** The fix for 594 could have been its own commit before the switch (the staged files existed); it stays in the switch commit, and the fix round's commits are separate. Cost: a larger switch commit.
- **L2-T6-7, `SvgPathParser` uses our `Arc2D`** (closing L1-T8-2).
- **L2-T6-8, the mangled call is renamed:** `transform$double_A$int$double_A$int$int` in `Path2DFloat.transformed` is `transform`.
- **L2-T6-9, `dist` is regenerated and committed** with the switch.

## The page-code wave, plan 1

The first plan of the wave that turns the 45 upstream page files (43 remain: 42 `.js` files and `ShapeTools.ts`, after the two deletions) (`sh3djs/src/*.js`) into strict TypeScript, leaves first (plan
`docs/superpowers/plans/2026-12-13-page-code-wave-plan-1.md`, spec `docs/superpowers/specs/2026-12-12-editor-conversion-design.md`, section 8). Task 1
(2026-12-13): `sh3djs/tsconfig.core.json` is `sh3djs/tsconfig.logic.json`, which compiles the core and then every converted page file that holds
logic; the first one is `sh3djs/src/ShapeTools.ts` (defects 601 and 602, `docs/FORK.md`), on the strict list and at 100/100/100 in the record.

- **P1-A, global scripts.** Classic scripts, ES5, `outFile`, the existing bundle names. Cost if wrong: a later move to modules redoes the build and the harness.
- **P1-B, the logic project is `tsconfig.core.json` widened** (renamed `tsconfig.logic.json`), not a second project, until a DOM file is converted:
  TypeScript refuses a project with no inputs (TS18003), so the view project is created by the plan that converts its first file. Cost: none; the split is a rename plus a reference.
- **P1-C, "use strict" stays a check, not an emit,** while JavaScript files remain in the bundle (implicit globals in `HomePane.js` and `scene3d.js` would throw).
  P8 turns `alwaysStrict` on once the last JavaScript file is gone. Cost: none until then.
- **P1-D, deletions.** `viewHome.js` and `viewModel.js` (in no bundle) go in this plan, closing carry item 65; `IncrementalHomeRecorder.js` goes in P5 with the
  section-5 contract; only "Export .sh3x" stays (P8). Cost if wrong: the upstream embeds come back from git history.
- **P1-E, the page's CSP (amended by P1-E1: a third `blob:` allowance, `connect-src`, and a dev-only `report-uri`).** The dev router serves every HTML page under a strict policy (`default-src 'self'; script-src 'self'; style-src 'self'; ...`), with
  `worker-src blob:` and `img-src blob:` only until P5 makes the recorder's worker its own file. Cost: a dialog that builds `style='...'` strings shows unstyled until its file is converted.
- **P1-X1, the gates walk the page files of the logic project.** `logicFiles(root)` (`bin/lib/core-files.mjs`) is the core's files and the page `.ts` files that
  `tsconfig.logic.json` lists outside `src/core/` (declaration files excluded); the coverage record, the strict list, `count-any` and `strict-check --check` and `--history`
  use it, and `refactor-status` prints a fourth table, `page`, for the page files of `sh3djs/src/` and its subfolders. A page `.ts` file the config does not list is refused by `strict-check --check` (P1-T2-2). The page bans, the
  load-order check, `java-signatures`' typed page calls and the tool tests of the page rules are Task 2's (P1-T2-1 to 5). Cost: none.
- **P1-X2, `java-signatures`' hand resolutions of `ShapeTools.js`.** The committed inventory held none by the time of this task (`grep ShapeTools` finds nothing), so `npm run audit:signatures`
  rewrote it unchanged; nothing was dropped by hand. Cost: none.
- **P1-T1-1, `ShapeTools` is a `namespace`, not a class.** Java's class has a private constructor and only static members; the core's static-only utilities (`Crc32`, `Utf8`) are namespaces, and
  a class would leave a constructor function no call runs (a function below 100 % in the record). The page's `ShapeTools.getShape(...)` calls are the same text. Cost: none.
- **P1-T1-2, an SVG path text Batik cannot finish gives the default square, whatever Batik threw.** Java catches only `ParseException`: `getShape("L 5 5")` lets Batik's
  `IllegalPathStateException` out (the fixture prints it as `ERR IllegalPathStateException`). `SvgPathParser` throws one type for every such text, `ShapeTools` keeps upstream's JavaScript
  catch (a page that draws a door must not stop on a catalogue text), and the test expects the square there. Cost if wrong: a text Java refuses (a command before the first move) shows as the unit square instead of failing as in Java; only such texts differ.
- **P1-T1-3, `parsedShapes` is a `Map` that is never cleared** (Java's is a `WeakHashMap`: the texts are literals of the catalogue, so nothing is lost); unchanged from defect 592.
- **P1-T1-4, the parameters are typed as the page passes them.** `capStyle` and `joinStyle` accept `null` (what `Polyline.getCapStyle()` is typed as; Java's `switch` on a null throws, the JavaScript
  took the default branch and still does); `dashPattern` is `number[] | null`: the JavaScript's `!Array.isArray(...)` branch, for a value no caller passes, is gone with the types. The points are floats by contract
  (`getShape` rounds them as before; the curved path does not, as Java's `float [][]`). Cost if wrong: a caller that passes a non-array dash pattern.
- **P1-T1-5, Java members not pinned: none.** `ShapeTools.java` needs no Java3D: its AWT, Batik and model classes ran, so every member the page calls (`getStroke`, `getPolylineShape`, both `getShape`) is pinned; the private constructor and
  `SVGPathSupport` have no JavaScript counterpart. The fixture's Batik is the jar of bb90e71, as the SVG fixture's.
- **P1-T1-6, the `tsconfig.core.json` name stays in the history sections** of `docs/FORK.md` and `docs/REFACTOR.md` (they record what each step did under its name then); the living documents say `tsconfig.logic.json`.
- **P1-T1-7, the header of a converted page file.** The upstream header stays verbatim, under one added line in the core's form: `Converted from Sweet Home 3D JS 7.5.2's <File>.js on <date>,
  modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.` (GPL v2 section 2(a)); the 44 files to come copy it. Cost: none.
- **P1-T1-8, the history check knows the page files on disk** (review M5): `strict-check --history` takes the core, the config's page files and every page `.ts` of `sh3djs/src/` and its subfolders on disk
  (`pageFilesOnDisk`) as known, so a page file that leaves `tsconfig.logic.json` but stays on disk may not leave the strict list unseen. The refusal of a page `.ts` that is in no project or in two is Task 2's.
- **P1-T1-9, the `@ shape` section of the fixture stays at 1500 rows** (review, optional cut): it catches nothing on the old JavaScript but pins the transform and the closed path against Java; cost: 319 KB.
- **P1-T2-1, the page bans are read from the syntax tree, not by pattern.** `pageBanProblems` parses each page `.ts` and flags a property or string-subscript access named
  `innerHTML`/`outerHTML`/`insertAdjacentHTML`, a string or template fragment holding `style=` (any case, spaces allowed), a `setAttribute("style", ...)` call, a call of `alert`/`confirm`/`prompt`/`eval`
  (bare, on `window`/`globalThis`/`self`, by subscript or through a cast), `Function(` with or without `new`, an object-literal key `innerHTML:` (also `outerHTML`, `insertAdjacentHTML`), `setTimeout`/`setInterval` of a string, `document.write`, an `on*` attribute set with `setAttribute`, and the `any` keyword (with its line: the strict list's own `any` count gives none). A comment or a word `style` in a string is none. Cost if wrong: a ban spelt another way
  (`window["al"+"ert"]`) passes; the CSP and the e2e guard still catch it at run time.
- **P1-T2-2, a page file is strict from its birth, and in exactly one project.** `--check` refuses a page `.ts` that is in a project but not on the strict list, one on disk that no `sh3djs/tsconfig*.json` lists, and one listed twice; page files are looked for in `sh3djs/src` and its subfolders, `core/` apart (a project is any
  `tsconfig*.json` with a `files` list; the worker config lists core files only). Cost: a file under conversion cannot be committed half-finished; the plan converts whole files.
- **P1-T2-3, the load order is read from the code (review I1).** `bin/lib/load-order.mjs` takes each bundle part (the compiled logic project, then `APPLICATION_SOURCES`): the globals it defines at top level (function, class, variable) and every identifier
  it reads while loading, that is at the top level and in the body of a function called at once (tsc's ES5 class and namespace wrappers, where `extends`, static fields and `new X()` initialisers run), not in other function bodies. So an `extends`,
  `Object.create(X.prototype)`, a top-level or static `new X()`, a static read (`Node3D.READING_MODEL`) and an alias (`var B = Base`) all count; property names, declaration names and the parameters and locals of the wrapper do not. A global defined in
  no part (core.js, the browser) is not judged; one defined only by a later part fails the build with both names. Cost if wrong: a read inside a function that runs at load through a call (`init()` at the top level that reads a later global) is not followed; e2e still starts the editor.
- **P1-T2-4, the page .ts files' calls are live in the inventory.** `scriptSources` adds the page `.ts` files of the logic project to `shipped`, so their calls into core constructors and overloaded methods are audited like the core's and are not
  marked `live: false`; a typed call (`site` in a `.ts` file) already resolves by the checker's overload. The committed inventory did not change (`ShapeTools.ts` calls no overloaded core member), so nothing was dropped or hand-resolved.
- **P1-T2-5, `--history` is tested as `main` runs it** (Task 1 review N2): a scratch repository, the CLI spawned, a page file that leaves the list fails, one that leaves the project but stays on disk still fails, one deleted from both passes.
- **P1-T2-6, fix round 1 (review minors).** Page bans also cover `Function(` without `new`, object-literal `innerHTML:` keys, `globalThis["alert"]` and casts on the receiver, string timeouts, `document.write` and `on*` attributes; the spawned
  `--check` test runs four bans, not one; the build-dist test runs on a scratch copy of the script with the sources linked, so the real `sh3djs/dist` is never at stake; page files in subfolders are found by `pageFilesOnDisk`. 021600e alone failed `bin/check-build` (its test called `git`);
  169897a fixed it, and history is not rewritten. Cost: none.
- **P1-T3-1, the dev page has no inline style and no inline script.** `dev/index.html`'s 420-line `<style>` is `dev/editor.css` (the colours of the plan and 3D panes merged into their
  existing rules, `.whole-line.centered` for the three `style="text-align: center"`), and the inline bootstrap is `dev/main.js` (plain JavaScript until P8), which reads its
  configuration from `<script type="application/json" id="editor-config">` (`{"mode": "server"}` or `{"mode": "local-file"}`). Measured before the change, the guard reported on the unchanged page,
  under the P1-E policy: `style-src-elem` inline (index.html:36), `style-src-attr` inline (:472, :474, :636, :962, :1000) and `script-src-elem` inline (:1607); the inline script
  being refused, the editor did not start and 4 e2e tests failed. Cost: none.
- **P1-T3-2, the router serves the HTML itself.** `php -S` sends a static file without the headers a router set, so `bin/lib/dev-router.php` reads `/` and `*.html` from the document root and
  sends the P1-E policy (verbatim) with them; the e2e harness already starts `bin/dev-serve`, so it runs under the same router. Cost: an HTML file outside the document root is refused (404 from the static path).
- **P1-T3-3, the guard.** `attachGuards` exposes a function to the page and adds an init script that hands every `securitypolicyviolation` (directive, blocked URI, source file:line) to the test,
  which fails in `expectClean`; `tests/e2e/csp-guard.spec.ts` proves it with an inline style and an inline script injected into the page. Cost: e2e tests more.
- **P1-T3-4, the export test switches mode through the JSON.** The test fetches the router's answer for `/`, replaces the JSON configuration with `{"mode": "local-file"}` and fulfils the same
  response (headers included, so the policy applies); nothing rewrites a script. Cost: none.
- **P1-T3-5, violations measured after the page was fixed, and what was done** (each a call-site change in a file a later plan converts; the policy was not widened):
  (a) `HomeComponent3D.js:193` (`createNavigationPanel`'s fallback markup, `style="width: 56px; ..."` on the picture): class `navigation-panel-image` in `sh3djs/lib/sweethome3djs.css` (P7 converts the file);
  (b) `JSViewFactory.js:104` and `:763` (`<input type='file' style='display: none'>` of two wizards): the `hidden` attribute; (c) `JSViewFactory.js:122` and `:143` (`z-index:5`): the rule is `sweethome3djs.css`'s `.background-image-wizard .preview-controls` (P8 converts the file);
  (d) `SweetHome3DJSApplication.js:79` and `:167` (`setAttribute("style", "display: none")`, refused like an attribute in markup): `hidden = true` (P8);
  (e) the touch overlay's glyph spans (`PlanComponent.js:1594` and `:1596`, `HomeComponent3D.js:1474`): classes `touch-overlay-timer-glyph` and `touch-overlay-timer-character` (P7). (b) to (e) are on paths no e2e test reaches (a wizard, a touch device); they were fixed with (a) so that no dialog shows unstyled.
  Cost if wrong: none (the rules live in the component stylesheet, P1-T3-8).
- **P1-T3-6, withdrawn** (review of Task 3, I-1): a `BlobURLContent.blobs` registry that read blob: URLs without a request was incomplete (`ContentDigestManager`, `writeZipEntry` and every synchronous path
  still requested them), leaked the blobs the recorders revoke, and doubled each read. It is reverted: `TextureManager.js`, `URLContent.js`, `HomeRecorder.js` and the `readHome` call of
  `SweetHome3DJSApplication.js` are as at 1cd8f4d. P1-E1 replaces it.
- **P1-E1, controller amendment, Task 3 review.** P1-E's policy gets a third temporary allowance, `connect-src 'self' blob:` (served by `bin/lib/dev-router.php`; the other directives as P1-E): a `blob:` URL can only be
  minted by script of the same origin and reading one moves nothing off the origin, so refusing it protects nothing and breaks an imported texture's transparency probe and "Export .sh3x" (the recorder worker reads the
  blob URL of a home opened from a file). The three `blob:` allowances (`img-src`, `worker-src`, `connect-src`) are reviewed in P5 with the recorder. The policy also carries `report-uri /__csp-report` (dev only: the dev router collects the reports, P1-T3-7). Cost if wrong: a script of the page can read its own blobs, which it already could.
- **P1-T3-7, the guard sees workers through the browser's reports** (reviews I-2, I-3). A violation inside a worker reaches neither the document's listener nor the console, and a listener put into the worker by the
  test lands after a worker that works as soon as it starts (the recorder creates its worker and messages it in the same task, so every export of the suite was outside a listener-based guard: measured, 0 of 10 seen).
  So the policy carries `report-uri /__csp-report` (dev only); `bin/lib/dev-router.php` appends each report (at most 4 KB each, 64 KB in all) to a file in the temp dir, and a GET returns and clears it;
  `attachGuards` reads it at the start (P1-FR-2) and `expectClean` (async, awaited by its callers; the registrations of its init script and exposed function are awaited too, review M-4) reads it and fails on any report. The document listener stays
  for the instant, source-located report of a page violation (the same violation then also arrives as a report: only the failing case lists both). `csp-guard.spec.ts` proves it with a worker created and messaged in one task, and
  reads a `blob:` URL in the page and in a worker (P1-E1's paths); the texture import and the export of a home opened from a file are the editor's own paths. Cost: a report that arrives after the last `expectClean` of a test is read by
  the next one.
- **P1-T3-9, the router refuses a control character in the decoded path** (re-review M-8): 400 (`/%00.html` made `realpath` throw), tested in `csp-guard.spec.ts`.
- **P1-T3-8, the minors of the review.** M-1: the router decodes the path, compares the extension case-insensitively and checks against `realpath` of the document root. M-2: the script-built markup's classes
  (`navigation-panel-image`, the touch glyphs, the wizard's `z-index`) are in `sh3djs/lib/sweethome3djs.css`, the component stylesheet, not in `dev/editor.css`, so P1-T3-5's cost line (another host page must carry them) no longer applies.
  M-3: `dev/editor.css` and `dev/main.js` carry the Sweet Home 3D copyright line and a pointer to `index.html`'s GPL header. M-5: `dev/main.js` throws on a missing configuration element or an unknown mode.
  M-6: the call-site fixes (b) to (e) of P1-T3-5 on paths no e2e reaches are kept (one-for-one equivalents: `hidden` is the old `display: none`, same values), kept, for the controller to accept. M-7: moot with P1-T3-6.

- **P1-T3-7, correction (P1-FR-2).** Its cost line ("read by the next one") held only for a report that came before the next test's guard cleared the collector; the guard now reads such a leftover as a violation, see P1-FR-2.
- **P1-F, the bundle mapping (final review I-2).** Each page file is converted into the bundle it ships in today (`sweethome3d.min.js`, `core.min.js`, `graphics2d.min.js`, `recorderworker.min.js`); `tsconfig.logic.json` is the project of `sweethome3d.min.js`'s logic part;
  the first file of another bundle gets that bundle's own project (or joins the view project, for `sweethome3d.min.js`'s view files) in the plan that converts it, which extends the strict list, the gates and the load-order check to that project. Cost: the plan
  that converts the first file of another bundle (P3: `core.js`, `Triangulator.js`, `graphics2d.js`, `URLContent.js`) also builds that project; the list is carry item 77. The load-order check no longer reads only `sweethome3d.min.js`: `bin/lib/build-dist.mjs` reads every `<script src>` of `dev/index.html`
  (`pageScripts`) in the page's order, maps each to the sources it is built from (`BUNDLE_PARTS`), and stops the build on a script it does not know; the whole chain has 0 problems today (measured), and `tests/unit/load-order.test.mjs` covers the mapping, the unknown script and a bundle loaded before the one it needs.
- **P1-FR-1, the router and its collector (final review M-1, M-2, M-3).** `bin/lib/dev-router.php` resolves every path: a path that is no file under the root answers 404 from the router (php -S would serve the editor page, without the policy, for `/foo`, `/INDEX.html`, `/index.html/x`...), and a directory with an `index.html` is served
  by the router with the policy; the report collector writes into `RENDER_DEV_REPORTS`, a private directory (mode 700) that `bin/dev-serve` makes beside the run directory and empties at each start (the endpoint answers 500 without it); a report the collector cut at 4096 bytes reads as `report (unparsed): <200 characters>` instead of a `SyntaxError`.
  `csp-guard.spec.ts` pins the 404s and the served policy text verbatim (M-5), and its first test uses `EN_404_PATHS` and expects `Content-Security-Policy violations` (M-4). Cost: `bin/lib/measure-page.mjs e2e` copied only three e2e files and started the router without a collector directory, so it broke (re-review N-1); it now copies the whole support folder (a relative import it cannot resolve stops it, naming the file) and gives the router a private reports directory in its scratch.
- **P1-FR-2, no report is dropped (final review I-1).** `attachGuards` reads what an earlier test left in the collector and records each as `from <earlier test title>: report ...`, a violation of the test that finds it; the first `csp-guard` test reads its own two reports before it ends; `tests/e2e/global-teardown.ts` reads the collector after the last test
  (Playwright stops the web server after it) and fails the run on any report; the port is one constant, `tests/e2e/support/constants.ts` (`DEV_PORT`), read by the config and the specs. Cost: the teardown reads after every worker and its browser are gone, so the residual is a report the browser had not sent when it closed, which is lost (it cannot be closed without a signal from the browser; no sleeps, by choice); the recorder's worker reports at once, as the worker test proves.
- **P1-FR-3, the About message breaks the policy (final review M-6), ruled, not fixed here.** `HomePane.about.message` holds `style="font-size:x-large; font-weight:bold"` in all 22 `localization*.json`, which `HomePane.js` puts into a dialog template: the toolbar's About raises a `style-src-attr` violation and shows its title unstyled. Upstream text is never edited, so the fix belongs to the
  renderer of localized HTML (P6) or `HomePane` (P7); `docs/PAGE-WAVE.md` (R3) names it, and no e2e test opens About. Cost: About is unstyled under the policy until then.
- **P1-FR-4, the worker's policy after P5 (final review M-8), ruled.** When the recorder's worker is its own file (`worker-src 'self'`), a worker loaded from a URL takes its policy from its own response, and the router sends the policy with HTML only: the router must send it with the worker script too, or the guard would see nothing in it (carry item 79). Cost: none today (the worker is a blob).
- **P1-FR-5, the namespaces of the logic project are not checked one by one (final review M-7), ruled.** The compiled logic project is one part of the check; tsc's TS2449 catches a class used before its declaration, not a namespace that reads at load a namespace listed later in `tsconfig.logic.json`. Such a file builds, then fails loudly in the harness and in e2e, with a terse message.
  Cost: the message; each `files` entry as its own part (`ts.transpileModule`) is carry item 78, done when the first page namespace that reads another one at load is converted.
- **P1-FR-6, the stale texts (final review M-9 to M-11 and the stale-document list).** The strict check's header and P1-T1-8 say `sh3djs/src/**/*.ts` outside `core/` (page files in subfolders count); the harness comment names the page `.ts` files the record reports; `refactor:status`'s `page` table lists the page files of subfolders too (tested);
  the living documents (`README.md`, `CLAUDE.md`, `docs/INSTALL.md`, `TESTING.md`, `TYPING.md`, `AUDIT.md`, `FEASIBILITY.md`, `PAGE-WAVE.md`) are measured again. The `docs/FORK.md` row of defects 597-600 stays (it names its commit). The deferred minors the review kept: the load-order false positives of a catch binding, a block `let`, a function-expression name, a class-expression name,
  a `typeof` guard and an ES2022 field (each fails the build loudly and none occurs today: carry item 77); the ban nits (`window.document.write`, computed `["innerHTML"]` keys, `setAttributeNS` with a style, `new window.Function`: the policy and the guard catch them at run time).

**Close (2026-12-13).** Plan 1 is done, with its final review's fix wave (`docs/superpowers/plans/2026-12-13-page-code-wave-plan-1.md`): the logic project, the page bans, the load-order check over the page's whole script chain, `ShapeTools.ts` (defects 601-602), the dev page and its editor with no inline style or script under a strict
policy (with the guard that reads every report), the two unshipped embeds deleted (item 65 closed) and the measurements of `docs/PAGE-WAVE.md`. Measured after the last fix: `npm test` 4449 tests, coverage record 188 files, `any` 0, `npm run e2e` 17 tests in 3 files (smoke 8, baseline 3, csp-guard 6),
`sh3djs/dist` 507 files and 8 771 381 bytes, 42 page `.js` files (55 574 lines) and one converted file left to convert in the wave's 43. Next: plan 2, the rename of the `java.*` namespaces (carry list, "Next: carried from the viewcontroller wave").


## The page-code wave, plan 2

The second plan of the wave removes the `java`, `javax` and `sun` namespaces from the code: the 59 files of `sh3djs/src/core/lib/` declare their classes as plain globals, and
every reference in the core, its declaration file, `core.js`, the page JavaScript, the tests and the tools uses those names (plan
`docs/superpowers/plans/2026-12-14-page-code-wave-plan-2.md`). Task 1 (2026-12-14): the scanner `bin/lib/java-names.mjs` (`npm run names:java`), the explicit Java → TS name table `TS_NAMES` of `bin/lib/java-signatures.mjs`, and the measurements below.

- **P2-A, the names.** Each declaration keeps its Java simple name as a global, except the three that collide: `java.awt.geom.Path2D` → `GeomPath2D` (the DOM's canvas `Path2D`),
  `sun.awt.geom.Curve` → `AreaCurve` and `sun.java2d.pisces.Curve` → `StrokeCurve` (one simple name twice), `java.lang.InternalError` → `GeomInternalError` (Firefox's global); their files are renamed to match. `sun.java2d.pisces`'s free functions become `namespace StrokeHelpers`. Nested classes stay nested. Cost if wrong: a second rename of one name, typed.
- **P2-B, Java identities stay.** The `__class`, `__interfaces` and `__classes` strings, the Java side of `java-signatures` and its JSON, and the one wire tag `"java.math.BigDecimal"` keep their Java text: they name the Java class. `java-signatures` maps the two with `TS_NAMES`. Cost: none.
- **P2-C, one family per task** (geom, stroke, undo), the gate last; the `java.awt` object has fewer members between Tasks 2 and 3 and `java` disappears with the last family. Cost: none.
- **P2-D, the rename comes before any page file is converted**, so every later file is written once with the final names. Cost if wrong: none found.

- **P2-T1-1, the measured references** (`node bin/lib/java-names.mjs`, the tree at the plan's base). The scanner counts a chain in which a root (`java`, `javax`, `sun`) is followed by a Java package, wherever it stands
  (`java.awt.geom.Area`, `page.java.awt.geom.Area`, `lib.sun.awt.geom.X`), in code only: comments, strings and templates are not code. It also counts each outermost `namespace java.awt.geom {` declaration as its own kind (`namespace`), so a gate can read "no file declares one".
  Total 1137: 1086 uses and 51 namespace declarations (all 51 in `lib/`). By area: core TS 615 (564 uses, 51 declarations), d.ts 11, core.js 10, page JS 418 (the page `.js` files, `ShapeTools.ts` and `dev/main.js`), tests 83, tools 0.
  By family (uses + declarations): geom 816 (core TS 409 + 33, d.ts 9, core.js 10, page 324, tests 31), stroke 116 (core TS 12 + 7, page 84, tests 13), undo 205 (core TS 143 + 11, d.ts 2, page 10, tests 39).
  `sun.awt.geom.PathConsumer2D` is stroke's (it lives in `lib/stroke/`), and so are the bare `java.awt` and `sun.awt` objects, which end with the stroke family; a namespace declaration takes the family of the `lib/` folder of its file. A test checks that every `TS_NAMES` key's family is the folder that declares it.
  Against the survey (564, 11, 10, 410, about 70): core TS (uses), d.ts and core.js agree. The page differs by 8 because `ShapeTools.ts` gained type annotations in plan 1 (19 now, 11 as `.js`); every other page file matches. The tests' 83 are 19 direct references and 64 reached through the harness object (`page.java.awt.geom.Area`, `lib.sun.awt.geom`), which the scanner now counts; the survey's "about 70" was these.
  Code inside strings is not code to the scanner. `--strings` lists it (20 places today: the child-process scripts of `stroke.test.mjs:250-319`, `DecimalCallSites.test.mjs:162`, a few titles and the tools' own prefix tables); it is a worklist for Tasks 2-4, not a gate. A lone quoted Java class name (`"javax.swing.undo.UndoableEdit"`) is a Java identity and is not listed.
  `--collisions` finds exactly `Path2D` (the DOM's, in `lib.dom.d.ts` and `lib.webworker.d.ts`), `Curve` (two classes) and `InternalError` (Firefox's); it covers every declaration the wrappers hold (the private members of a namespace become global too: none collides) and, with `--ruled`, the plan's names (`GeomPath2D`, `AreaCurve`, `StrokeCurve`, `GeomInternalError`, `StrokeHelpers`): none collides. `import X = java...` aliases inside the libraries are not declarations: they go with the wrappers.
- **P2-T1-2, the signatures record under a rename** (measured on a scratch copy, deleted): `java.math.BigDecimal` and `RoundingMode` renamed to plain globals in the library files and in every code reference, `TS_NAMES` updated, and the `@java` tags left as they are (the tag text is a Java signature: renaming the type inside it makes 20 tags name no Java shape, 2 live defects, so a rename leaves every `@java` line alone). Result: `tsc` clean, `npm run audit:signatures` writes a `tests/unit/core/java-signatures.json` identical to the committed one (0 defects, 61 unverified calls), and `--check` and `--check-record --git` accept the scratch commit (476 of 476 wave-1 entries tested). No change to the check was needed. Cost if wrong: a later family that a call site reaches by TS name (`instanceof`, a declared parameter) could move a resolution; P2-T1-3 maps the TS name to the Java one where the two meet, and each task runs the audit.
- **P2-T1-3, review fixes and rulings.** `TS_NAMES` is read at three places: the Java superclass a TS class is expected to extend, a TS parameter type compared with a Java argument (`acceptance`), and `instanceof` against a value of a Java type (`instanceOfIs`); a test renames one name and shows the Java shape found with the renamed table and lost with the identity one. The checker's name of a library value stays the TS name, because a TS-to-TS comparison (a call site passing a `GeomPath2D` to a `GeomPath2D` parameter) then needs no mapping; the first draft of this ruling said that mapping it to the Java name made every such call unverified, which Task 1's re-review could not reproduce (a probe of three call sites matches 3, 0 unverified, with and without the mapping), so that reason is withdrawn and the choice stands on this one. `javaNameOf` reads an inverse map built once.
  Ruled, not built: the scanner does not yet refuse a bare `java`, `java["awt"]`, `typeof java` or `window.java` in page code (0 today, measured by a looser scan); Task 5 adds it for `sh3djs/src/` and `dev/` only, because `typeof java` is a planned test. Cost if wrong: a ReferenceError on a path e2e does not reach, after the last family is renamed.

- **P2-T2-1, the geometry family** (Task 2): the 33 files of `sh3djs/src/core/lib/geom/` declare plain globals (`Area`, `GeomPath2D`, `AreaCurve`, `GeomInternalError`, the rest by their simple names; nested classes stay nested); `Path2D.ts`, `Curve.ts` and `InternalError.ts` are `GeomPath2D.ts`, `AreaCurve.ts` and `GeomInternalError.ts` (`git mv`). `java.awt.Shape`, `java.awt.geom.*`, `sun.awt.geom.*` (except `PathConsumer2D`, stroke's) and `java.lang.InternalError` are renamed in the core, `types/sweethome3djs.d.ts`, `core.js`, the page `.js`, the tests and `TS_NAMES`; `import X = ...` aliases of the wrappers are gone. The scanner finds 0 geom references (816 before: 442 core TS, 10 `core.js`, 9 d.ts, 324 page, 31 tests). Every `__class` and `@java` line keeps its Java text. A JSDoc type in the page (`{java.awt.geom.Area}`) and a comment that names our class use the new name; a comment that cites the Java source keeps the Java name. Cost if wrong: none found.
- **P2-T2-2, the coverage record drops, by the wrapper only.** Removing `namespace X {` removes tsc's wrapper function from the emitted JavaScript: each geom file loses 2 lines and, in most, the 3 branches of `X || (X = {})` (the "emitted" kind of Ruling H), and no file has more uncovered lines or branches than before (59 DROP lines, all in `lib/geom/`; `--allow-drop` with this reason). Cost if wrong: none; the numbers fall by exactly what the wrapper emitted.
- **P2-T2-3, the scanner reads a flattened family.** `libraryDeclarations` takes a top-level declaration whose name `TS_NAMES` maps from a Java name as that Java name, and a top-level namespace that is not a `java`/`javax`/`sun` wrapper (`Rectangle2D.Double`) as one declaration, its members staying inside it. The collision test now asserts the post-geom truth: no flattened name collides with the table as it is (the `Path2D`, `Curve` and `InternalError` of the geom family are `GeomPath2D`, `AreaCurve` and `GeomInternalError`); a stroke class given the DOM's or the browser's name is still found. A test of the absence of `java.awt.geom` reads it by name (`Reflect.get`), so that the scanner does not count it. Cost if wrong: a missed flattened-name clash between two families, which Tasks 3-4 would meet as a `tsc` or load-time error.
- **P2-T2-4, review fix rounds 1 and 2.** (a) The collision check resolves a top-level declaration's Java name among the table entries of its own file's family and dedupes only inside one file, so two families ending with one name are two declarations again (a test: `'sun.java2d.pisces.Curve'` given `Area` or `AreaCurve` reports it). (b) The `// Requires ... geom.js` header lines of `Polyline3D.js` and `Object3DBranch.js` are deleted (the script no longer exists, the page loads the core bundle); `stroke.js` in `Polyline3D.js` stays for Task 3. (c) A JSDoc type outside the geom family is as at the plan's base (the first script had stripped `java.awt.` from `{java.awt.Dimension}`, `{java.awt.print.PageFormat}`, `{java.awt.Component}`, `{java.awt.event.ActionEvent}` and the 16 stroke types): Task 3 renames the stroke ones. (d) The namespace-private constants of the geom files were global after the unwrapping (`var`s of `window`, writable by any page script); they are `private static readonly` members again, as OpenJDK's static final fields: `APPLY_IDENTITY`, `APPLY_TRANSLATE`, `APPLY_SCALE`, `APPLY_SHEAR`, `HI_SHIFT` and `ROT90_CONVERSION` of `AffineTransform`, `ULP_BITS` of `AreaCurve`; the type `PathCoordinates` stays global (it emits nothing). No other geom file declares a private top-level constant, function or class (measured against the files at the plan's base). Cost if wrong: none found; the values and their order of initialisation are unchanged. (e) The e2e probe of `geomNamespace` becomes redundant when Task 5 tests `typeof java`: drop it then.
- **P2-T3-1, the stroke family** (Task 3): the 7 files of `sh3djs/src/core/lib/stroke/` declare plain globals (`Stroke`, `BasicStroke`, `Dasher`, `Stroker`, `StrokeCurve`, `PathConsumer2D`; `Curve.ts` is `StrokeCurve.ts`, `git mv`), and `Helpers.ts` is `namespace StrokeHelpers` (its non-exported functions stay inside it). `java.awt.Stroke`, `java.awt.BasicStroke`, `sun.java2d.pisces.*` and `sun.awt.geom.PathConsumer2D` are renamed in the core, `ShapeTools.ts`, the page `.js`, the tests and `TS_NAMES`; `java.awt` and `sun.java2d` no longer exist (a test), and the scanner finds 0 stroke references (116 before: 19 core TS, 84 page, 13 tests). A JSDoc type of another `java.awt` class (`{java.awt.Dimension}`, `{java.awt.print.PageFormat}`, `{java.awt.Component}`, `{java.awt.event.ActionEvent}`) is not ours and stays. The `// Requires ... stroke.js` line of `Polyline3D.js` is gone. Every `__class`, `__interfaces` and `@java` line and every header naming the Java source keeps its Java name. Cost if wrong: none found.
- **P2-T3-2, the three private classes are nested, not global (fix round 1; it replaces the first ruling, which left them top-level).** `Path2DConsumer`, `LengthIterator` and `PolyStack` are private nested classes of Java (the first stands for the anonymous consumer of `createStrokedShape`); as P2-A says nested classes stay nested, they are written as the core writes `Compass.GeographicPoint`, a class and namespace merge after the owner: `BasicStroke.Path2DConsumer`, `Dasher.LengthIterator`, `Stroker.PolyStack`. Top-level they would be writable page globals (`window.PolyStack`), which P2-T2-4(d) undid for the geom constants; the unit test asserts the three bare names are `undefined`. No constant, function or variable was private in these files. Cost: the wrapper's 2 lines and its `||` branches per file come back in the coverage record (one uncovered branch each, recorded apart as `emitted.namespaceMerge`); the classes are public members of their owners, not private. The e2e probe now checks `java.awt` and `sun` (the probe of P2-T2 read `java.geom`, which never existed).
- **P2-T3-3, the coverage record drops, by the wrapper only** (as P2-T2-2): each stroke file loses the 2 lines and the 3 branches tsc's wrapper emitted (`--allow-drop` with this reason); no file has more uncovered lines or branches than before. The collision test of `tests/unit/java-names.test.mjs` finds a browser name given to a stroke class in a scratch tree (the real classes carry their own names now). `tsconfig.logic.json` and `strict-files.json` name `StrokeCurve.ts`. Cost if wrong: none.
- **P2-T4-1, the decimal and undo families** (Task 4): the 2 files of `sh3djs/src/core/lib/decimal/` (`BigDecimal`, `RoundingMode`, whose nested `java { math { ... } }` wrapper is gone) and the 9 of `lib/undo/` (`AbstractUndoableEdit`, `CannotRedoException`, `CannotUndoException`, `CompoundEdit`, `UndoManager`, `UndoableEdit`, `UndoableEditSupport`, `UndoableEditEvent`, `UndoableEditListener`) declare plain globals; `java.math.*`, `javax.swing.undo.*` and `javax.swing.event.UndoableEdit*` are renamed in the core, `types/sweethome3djs.d.ts`, the page `.js` (code and the `{BigDecimal}` JSDoc types), the tests (`page.java.math.BigDecimal` is `page.BigDecimal`, `page.javax.swing.undo.X` is `page.X`) and `TS_NAMES`. After it the globals `java`, `javax` and `sun` do not exist (a unit test in `undo.test.mjs` and `decimal.test.mjs`, and the e2e probe of `tests/e2e/smoke.spec.ts` in the started editor, which replaces the partial probe of P2-T2-4(e)). An edit made by a controller still answers `implementsInterface(edit, "javax.swing.undo.UndoableEdit")` and an `UndoManager` undoes it (`CompassController.test.mjs`). Every `__class`, `__interfaces`, `@java` line, the header comments citing the Java source and the wire tag `"java.math.BigDecimal"` of `IncrementalHomeRecorder.js` keep their Java text. No file declared a private constant, function or class at the top level of its namespace, so nothing became a page global by the unwrapping. Cost if wrong: none found.
- **P2-T4-2, the coverage record drops, by the wrapper only** (as P2-T2-2): each of the 11 files loses the 2 lines tsc's wrapper emitted (4 for the two decimal files, whose wrapper was nested: `BigDecimal` 362 to 358, `RoundingMode` 16 to 12) and its `X || (X = {})` branches (the `namespaceMerge` count of the "emitted" kind falls to 0); no file has more uncovered lines or branches than before (`--allow-drop` with this reason). Cost if wrong: none.

- **P2-T5-1, the gates refuse a `java.*` name** (Task 5, 2026-12-14). `bin/check-build` runs `node bin/lib/java-names.mjs --check --family all` on its copy of the tracked files (0 references in the core, its declaration file, `core.js`, the page, the tests and the tools; comments and strings are not code); the idiom table of `bin/lib/strict-check.mjs` (`--check`) refuses a `java.*`, `javax.*` or `sun.*` code reference in a listed file, read from the syntax tree (`java.* reference <name>`), and tests show the code reference refused and a comment, a `__class` string and a member named `java` accepted. Cost if wrong: none.
- **P2-T5-2, a bare `java`, `javax` or `sun` is refused in the core and the page** (the Task 1 review's Minor 1, deferred to Task 5; P2-T1-3's text above is corrected: its reason for keeping the checker's TS name was not reproducible and is withdrawn). The scanner's `--check` also reports, as kind `bare`, the root used alone in `sh3djs/src/`, `dev/` and the core: `typeof java`, `java["awt"]`, `window.java`, `window["java"]` (and `globalThis`, `self`), a variable or parameter of that name; not a member or key (`lib.java`, `{ java: 1 }`), not a chain with a package (that is a `use`), not a comment or string. Tests and tools are not judged for it: a test may name a local `java` (the Java value it compares with; 132 such places in the tests and 25 in the tools), and a test's `typeof java` check goes through `Reflect.get(page, "java")`. 0 such uses in the core and the page today. Cost if wrong: a local named `java` in page code is refused and renamed.
- **P2-T5-3, the identity sweep.** `tests/unit/core/lib/undo.test.mjs` now asserts `implementsInterface(edit, "javax.swing.undo.UndoableEdit")` for every undoable edit class the page reaches (the globals and the classes nested one level down: 91 today, every one deriving from `AbstractUndoableEdit`), not only `CompassController`'s. Cost if wrong: a new edit class changes the count: the test says so.
- **P2-T5-4, the docs.** Current-state descriptions name our classes by the plain names (`docs/TYPING.md`, `docs/TESTING.md`, `docs/AUDIT.md`, `docs/FORK.md` "Our own libraries"); a mention that names the Java class a port comes from, a test's reference or a dated ruling or defect entry keeps the Java name (history is not rewritten). Seven comments of tests and support files that named our class by its Java name now use the plain name. `docs/FEATURES.md` and `docs/FEASIBILITY.md` name no `java.*` class (nothing to change); `docs/PAGE-WAVE.md` is regenerated.

- **P2-T6-1, `Helpers.ts` is `StrokeHelpers.ts`** (the final review's Minor 1; ruling P2-X3). It held only `namespace StrokeHelpers`, the one library file whose name differed from its declaration; `git mv`, the strict list, `tsconfig.logic.json` and the coverage record key follow (the numbers do not move). Cost if wrong: none.
- **P2-T6-2, two Java to TS name tables** (Minor 2). `bin/lib/java-signatures.mjs` holds `TS_NAMES` (the library classes, read at three places: P2-T1-3) and `FOREIGN_SUPERCLASSES` (the bridges of `core.js`, `IllegalArgumentException` and `EventObject`, plus the `typeOf` mapping of `java.lang.Throwable` and `Exception` to `Error`); `docs/AUDIT.md` names both. Carried to the plan that renames a bridge (item 81): it updates `FOREIGN_SUPERCLASSES` and `typeOf`, not `TS_NAMES`, or folds them into one table then. Cost if wrong: a bridge renamed in one table only is found by the audit as a missing superclass.
- **P2-T6-3, `npm test` reads the real tree** (Minor 3). A test of `tests/unit/java-names.test.mjs` asserts that `javaNameReferences` over `javaNameFiles` of the real tree is empty, so a `java.*` reference fails `npm test` and not only `bin/check-build`. Cost if wrong: none.
- **P2-T6-4, the blank lines** (Minor 4) of this section are single.

**Close (2026-12-14).** Plan 2 is done, with its final review's fix wave (`docs/superpowers/plans/2026-12-14-page-code-wave-plan-2.md`): the 59 library files declare plain globals (51 `java`, `javax` and `sun` namespace declarations gone), every reference in the core, the declaration file, `core.js`, the page, the tests and the tools uses the plain names, the three colliding names are `GeomPath2D`, `AreaCurve`/`StrokeCurve` and `GeomInternalError`, the Java identities are unchanged, and the gates refuse a new `java.*` name (P2-T5). References renamed (1137 at the plan's base): geom 816, stroke 116, undo and decimal 205; the scanner finds 0 (`node bin/lib/java-names.mjs --check --family all`). Measured after the last fix: `npm test` 4471 tests, coverage record 188 files, `any` 0, `npm run audit:signatures` 0 defects, `npm run e2e` 18 tests (smoke 9, baseline 3, csp-guard 6; the plan's 17 plus the probe of P2-T4-1), `sh3djs/dist` 507 files and 8 759 467 bytes (8 771 381 at plan 1's close). Next: plan 3, the bridges of `core.js` and the page's Java-style names (carry list, "Next: carried from the viewcontroller wave").

## The page-code wave, plan 3

Plan: `docs/superpowers/plans/2026-12-14-page-code-wave-plan-3.md`. It turns `sh3djs/src/core.js` (the Java-style bridges `core.min.js` ships)
into strict TypeScript files of a bridges project, renames their Java-style helpers to plain TypeScript names across the core, the page, the
tests and the tools, and converts `LengthUnit`. Inherited rulings: P1-A to P1-F, P2-A to P2-D. Each ruling below is followed by its cost if wrong.

- **P3-A, the names.** A namespace of static helpers is named by the plural of what it works on (`Floats`, `Ints`, `Strings`, `Chars`, `Angles`,
  `Rounding`); a class whose instances the code holds keeps its Java simple name (`DecimalFormat`, `TimeZone`, `Collator`, ...), except that an
  exception class takes JavaScript's `Error` suffix (`IllegalArgumentError`) and a name carrying `Java` drops it; a patch of a built-in becomes a
  namespace of the first kind, or the built-in itself where it gives the same results (`Math.signum` becomes `Math.sign`); members keep their
  names unless they move namespace (`System.arraycopy` becomes `Arrays.arraycopy`). The table is data (`BRIDGE_NAMES` in `bin/lib/bridge-names.mjs`).
  Cost if wrong: a second rename, compiler-checked once the files are TypeScript; the library ports keep P2-A's names, so two exception suffixes
  coexist (`IllegalArgumentError` beside `CannotUndoException`), with no run-time cost.
- **P3-B, the bridges project.** `sh3djs/tsconfig.bridges.json` compiles `sh3djs/src/bridges/*.ts` into the script that loads first; the logic
  project references it; until `core.js` is gone, `core.min.js` is the compiled bridges followed by what is left of `core.js`. Cost if wrong: a
  later fold of `core.min.js` into `sweethome3d.min.js` moves files, not code.
- **P3-C, leaves first.** A bridge file reads only bridges converted before it and built-ins: errors, then text and runtime, numbers, maps and
  events, formats. Cost: none found.
- **P3-D, how a rename is made and proven.** TypeScript by the language service's rename and `tsc`; the page JavaScript, the tests and the tools by
  the scanner's list (`npm run names:bridges`); after each family the old globals are absent from the harness and from the started editor. Cost if
  wrong: a reference held in a string of code is not code to the scanner; its `--strings` list is the worklist.
- **P3-E, `Path2DFloat` becomes `FloatPaths` in the logic project** (it reads `GeneralPath` and `PathIterator`, and the bridges project cannot
  reference the logic project). Cost: none.
- **P3-F, tests.** The bridges' suites stay in `tests/unit/core/` under the Java class they pin; their code uses the new names. Cost: that folder
  holds core and bridge suites, as today.
- **P3-G, carried items.** Item 18 (the `Collator` is ICU) stays carried; item 25 (the speed of `Float.toString`) is the numbers task's; items 43,
  61, 72 and 73 are `LengthUnit`'s; item 78 is the bridges project's first task. Cost if wrong (18): 52 of the 436 bundled category sorts differ, as today.
- **P3-H, the ES floor declarations** (`Map`, `WeakMap`, `Math.fround`, ...) move to `sh3djs/src/types/es-floor.d.ts`, listed by both projects.
  Cost: none.
- **P3-I, `LengthUnit` is an abstract class with seven `static readonly` instances**, its format classes nested unless a page file or test reads
  them. Cost if wrong: a page read of a format class becomes a `ReferenceError` (the scanner of the `LengthUnit` task lists them).
- **P3-J, scope.** This plan takes `core.js` and `LengthUnit`; `Triangulator`, `URLContent`, `CoreTools`, `graphics2d`, `ResourceAction` and
  `TextureManager` are plan 3b's, which starts from the final bridge names. Cost: none.

Rulings of Task 1 (the table and its scanner, `bin/lib/bridge-names.mjs`, `tests/unit/bridge-names.test.mjs`, `npm run names:bridges`):

- **P3-T1-1, the measured references** (tree at the plan's base). The scanner reads the syntax tree of every file the java-names scanner reads and
  asks the type checker whether an identifier is the global (nothing declares it, or `core.js`, the bridges project or a declaration file does) or
  a local of the same name. It counts: an identifier naming the global (`use`; its declaration in `core.js`, the bridges or the declaration
  files is `declaration`), a member access or destructuring of the test harness (a binding initialised from `loadCore(...)`, or a parameter or
  free name `page`), `vm.runInContext('Math', page)` (the page's own built-ins), and every use of a local taken from them (`const { Float } = page`,
  `const F = page.Float`, `const { System } = page` then `System.identityHashCode`, `const PageMath = vm.runInContext('Math', page)` then
  `PageMath.signum` or `const { signum } = PageMath` and each use of `signum`), all `harness`; and `X.member` for a
  moved member (`System.arraycopy`, `Math.signum`, `Boolean.unbox`, `characterDigit.isDecimal`, counted once, not also as `characterDigit`). A
  property name (`GeomPath2D.Float`, `Point2D.Float`), `Float32Array`, a shadowing local, a comment, a string and a template are not found.
  Total 1488: 915 uses, 69 declarations, 504 harness. By area: core TS 543, d.ts 37, core.js 305, page JS 99, tests 504, tools 0.
  By family: errors 356 (core TS 103, d.ts 11, core.js 45, page 34, tests 163), text 341 (52, 9, 136, 44, 100), numbers 686 (361, 11, 63, 21, 230),
  events 105 (27, 6, 61, 0, 11), formats 0.
  By name: `Float` 369, `IllegalArgumentException` 125, `KeyStroke` 105, `JavaString` 97, `JavaHashMapKeys` 75, `Path2DFloat` 57, `Locale` 49,
  `IllegalStateException` 47, `Math.toDegrees` 46, `Math.toRadians` 46, `NumberFormatException` 39, `IndexOutOfBoundsException` 39, `Math.roundToInt` 40,
  `Enum` 29, `UnsupportedOperationException` 28, `JavaKeySet` 28, `Math.signum` 36, `Integer` 21, `Long` 21, `ClassCastException` 17,
  `NoSuchElementException` 16, `javaException` 15, `UUID` 15, `Double` 14, `Math.roundToLongAsInt` 17, `EmptyStackException` 12, `Math.roundToLong` 16,
  `ArithmeticException` 10, `characterDigit` 10, `System.arraycopy` 7, `System.identityHashCode` 15, `Boolean.unbox` 9, `characterDigit.isDecimal` 5,
  `ConcurrentModificationException` 4, `ParseException` 4, `parseJavaInteger` 3, `JavaKeyIterator` 2.
  Against the survey (745 core TS, 53 d.ts, 479 core.js, 128 page JS, 558 tests, which counted every helper name of `core.js` by text, the kept
  names `Objects`, `Arrays`, `Collections`, `StringBuilder`, `TimeZone` and the formats among them, and every comment, title, string and Java
  identity): this table holds only the names that are renamed, and code only. Counted by text, the renamed names alone are core TS 1009, d.ts 92,
  core.js 440, page JS 140, tests 1433 (test titles, Java programs and `java.lang.Float` strings are most of the gap), and the kept names add
  core TS 377, d.ts 37, core.js 223, page JS 70, tests 403. So the survey's numbers cannot be compared one by one; the code-only counts above are
  the ones the zero-gates read. The tests count is lower than the survey's mostly because the scanner counts code only, not a title, a comment or a Java program. A test
  destructures once (`const { Float } = page`) and the scanner counts that line and each later use of the local; the first version of the scanner
  missed the moved members reached through a holder (`vm.runInContext('Math', page)`, `const { System } = page`: 44 references in
  `Math.test.mjs`, `System.test.mjs`, `Float.test.mjs`, `HomeTexture.test.mjs`, `HomeFurnitureController.test.mjs` and `plan-scenarios.mjs`), now counted.
- **P3-T1-2, `--strings`** (25 places, the worklist for the tasks that rename; titles and sentences are left out, a lone name is kept because
  `constructor.name === 'IllegalArgumentException'` names a function that gets renamed): `bin/lib/java-signatures.mjs:153` (`Integer`, `Float`, `Long`,
  `Double`), `:155` (`Enum`), `:156-158` (`IllegalArgumentException`, `IllegalStateException`, `UnsupportedOperationException`, `ClassCastException`,
  `IndexOutOfBoundsException`, `NumberFormatException`, `ArithmeticException`: the Java names of the signature tables, which stay Java: P2-B),
  `:1675` (`IllegalArgumentException`), `bin/lib/strict-check.mjs:290` (`Enum.name`), `tests/unit/core/Currency.test.mjs:41-42` (the Java
  exception names read from the Java output and the constructor's `name`), `tests/unit/core/ExceptionBridges.test.mjs:21-23`,
  `tests/unit/core/io/HomeXMLHandler.test.mjs:270` and `:324`, `tests/unit/core/model/HomeObjectPropertyNames.test.mjs:39`. The `vm.runInContext('Math'|'Boolean', page)` calls of the tests are not
  in this list: they are code, and the scanner counts them and the members read from them (P3-T1-1). No child-process source of the tests holds a bridge
  name in a code position today. Cost if wrong: a name held in code that builds a string at run
  time is found only by a test failing, as for plan 2.
- **P3-T1-3, `toLocaleStringUniversal` and `parseLocalizedNumber`** are not in the table: they keep their names and become private to
  `DecimalFormat.ts` (P3-A), and nothing outside `core.js` names them (measured). Because the table does not list them, the absence probe and the unit test of the formats task must name the two
  explicitly (a top-level helper of a global-script `DecimalFormat.ts` would stay a global). Cost: none.
- **P3-T1-4, the families.** `formats` has no entry (the formats keep their Java names, P3-A), so `--family formats` is always 0; it stays a
  family because the plan's conversion order has it. `Boolean.unbox` is in `text` (the plan's Task 3 converts it with `characterDigit`). The `Math`, `Boolean` and `System` patches are members, not whole globals, so the object alone
  is never a bridge reference. `JavaKeyIterator` exists only as an interface of the declaration file (2 references). `Path2DFloat` is in `numbers`
  (the family of its conversion task) though P3-E moves it to the logic project. Cost: none.
- **P3-T1-5, collisions**. None of the plain names (`errorClass`, the 11 `*Error` names, `Strings`, `Chars`, `Enums`,
  `Locales`, `Uuids`, `KeyStrokes`, `Floats`, `Doubles`, `Ints`, `Longs`, `Booleans`, `Angles`, `Rounding`, `FloatPaths`, `HashMapKeys`, `HashMapKeySet`,
  `HashMapKeyIterator`) is a top-level name of a file of `sh3djs/src/` or `dev/`, or of `lib.es5.d.ts`, `lib.dom.d.ts` or `lib.webworker.d.ts`
  (`COLLISION_LIBS`); `Math.sign` is the built-in the patch moves to. `bridgeNameCollisions` checks exactly that and a test pins the scope and finds a
  planted collision. No list of browser-specific globals is kept or checked: none exists to measure against without guessing, so the claim
  is not made. Cost if wrong: a global of a browser that no lib declares would shadow or be shadowed in a global script, and the first run in that
  browser would show it.

Rulings of Task 2 (the bridges project and its tools, `sh3djs/tsconfig.bridges.json`, `sh3djs/src/bridges/Errors.ts`, `sh3djs/src/types/es-floor.d.ts`):

- **P3-T2-1, one program per project, the bridges first.** `bin/lib/core-files.mjs` knows two projects: `projectFiles(root)` lists every `.ts` file of both
  (`{ project, path }`, the bridges first, then the logic project's), which the strict check, the coverage record and the `any` count walk, and
  `programFiles(root, project)` lists what a project's compile reads (the referenced projects' files first, then its own: the logic program holds the
  bridges' files too, because the declarations of the referenced project are read as source by the tools that compile in memory). `bin/build`, the test
  harness and `bin/lib/measure-page.mjs` compile through `bin/lib/compile-projects.mjs`: the bridges project, then the logic project, each with a
  scratch copy of its config that overrides only `outFile` (and, for the logic project, nothing is written in the repository). The logic project
  reads the bridges' declarations (`Bridges.d.ts`) through `references`, without `prepend`: project references with `outFile` need none (measured in a
  scratch tree). Cost if wrong: the logic project would have to list the bridges' files itself, and two projects would compile one file.
- **P3-T2-2, `core.min.js` is the compiled bridges, then `core.js`.** `bin/lib/build-dist.mjs` minifies `Bridges.js` and `src/core.js` as one
  script. Its licence header stays the 24 lines it had (the first 24 lines of `dist/lib/core.min.js` are byte for byte those of the base commit, tested
  by their sha256): they come from `Errors.ts`, which keeps core.js's upstream header under one added line; the one upstream doc line that ends
  in a space (` * `) is written without it in the TypeScript file, which the style gate requires, and put back when the header is built. Cost if
  wrong: none; the header is data of one function.
- **P3-T2-3, item 78 is done for the bridges project only.** Each file of the bridges project is its own part of the load-order check
  (`transpiledParts`: `ts.transpileModule`, ES5, no module; named by its path), then `core.js`: a bridges file reading at load what a later file of the
  project, or `core.js`, defines is refused naming both. The logic project keeps its one concatenated part (`SweetHome3D.js`) until it needs the same.
  Cost if wrong: a namespace of the logic project reading a later one is found by the page's first load, as before.
- **P3-T2-4, `errorClass` hands `init` an arguments array.** `init(error, args)` with `args` typed by the constructor's parameters
  (`[message: string | null, errorOffset: number]` for `ParseError`); a spread call (`init(error, ...args)`) is not used because tsc's ES5 output
  would add a `__spreadArray` helper to the script, and a helper of a global script is a global (the leak test checks `__spreadArray`). The messages
  are as before: `new E()` has Error's empty message and a null one stays null (a `message == null` test with `message !== undefined`, because the
  style gate refuses `=== null`).
- **P3-T2-5, the declarations that moved.** The ES floor (`BigInt`, `Math.fround`, `Object.assign`, `Map`, `WeakMap`, and `Object.setPrototypeOf`, now typed,
  so that the seven casts `(Object as unknown as { setPrototypeOf(...) })` of the core, which say the ES5 library does not declare it, are no longer needed: carried, item 82) is in `src/types/es-floor.d.ts`,
  listed by both projects (P3-H); `sweethome3djs.d.ts` lost them, the eleven exception classes and `javaException`. `ClassCastError.cannotCast` is
  typed by `ClassCastErrorConstructor`. Cost: none.
- **P3-T2-6, the Java names stay Java.** The Java classes in `__classes`, the `java.lang.*` strings, the titles of tests and the Java identities keep the
  Java text (`__classes` lists Throwable first, then the Java class, as `javaException` did: the brief's `__classes[0]` of the Java class would have changed that, and nothing reads it that way; the test asserts the exact `__classes[1]`); `TS_NAMES` maps `java.lang.IllegalArgumentException` to `IllegalArgumentError` and `FOREIGN_SUPERCLASSES` follows it, so the audit still
  finds `IllegalHomonymException`'s superclass (an entry of the table that no `lib/` file declares: the test of the table names the file of the bridge).
  The collision scan skips `sh3djs/src/bridges/`, which declares the plain names by design, and `areaOf` counts `src/types/*.d.ts` as `d.ts` and the
  bridges as `bridges TS`. `ShapeTools.test.mjs` prints a bridge by the Java simple name in `__classes`, so its Java fixture is unchanged.
- **P3-T2-7, the numbers** (measured). References renamed: 356 found by the scanner at the base (core TS 103, d.ts 11, core.js 45, page JS 34, tests
  163); 320 edits in 92 files (the d.ts and core.js declarations were removed or moved, not renamed), and `npm run names:bridges -- --family errors`
  reports 0. `dist` 507 files, 8 759 467 bytes before and 8 759 202 now (core.min.js 51 638 to 51 919, sweethome3d.min.js 2 092 282 to 2 091 760,
  graphics2d.min.js 10 321 to 10 317, recorderworker.min.js 34 262 to 34 242). `Errors.ts` is at 189 of 189 lines, 9 of 9 branches and 3 of 3 functions,
  on the strict list.

Rulings of Task 3 (the text and runtime bridges: `sh3djs/src/bridges/` `Objects.ts`, `Arrays.ts`, `Collections.ts`, `Enums.ts`, `Strings.ts`, `Chars.ts`, `Booleans.ts`, `StringBuilder.ts`, `StringWriter.ts`, `Locales.ts`, `Uuids.ts`, `KeyStrokes.ts`):

- **P3-T3-1, the sections are found by name, not by the brief's line ranges.** `core.js` had lost 138 lines to Task 2, so the brief's ranges were stale; the sections
  (`System` to `Collections`, `JavaString` to `StringBuilder`, `Boolean.unbox`, `characterDigit` with `isDecimal`, `StringWriter`, `Locale` with `UUID`, `KeyStroke`)
  were cut at their doc comments. The `Collator`, which sits between `Collections` and `JavaString`, is the events family's and stays in `core.js` for Task 5.
  `Boolean.unbox` and `characterDigit` are no longer in the middle of the number bridges: `Float` reads `Strings.trim`, `Chars.digit` and `Chars.isDecimal`, the bridges
  being loaded first. Cost: none.
- **P3-T3-2, a namespace per global, its private parts local.** Each helper global is a TypeScript `namespace` (as `StrokeHelpers` is), each class (`StringBuilder`,
  `StringWriter`) a class. What was private is a local of the namespace and no global (`Arrays.equalArrays`, the identity-hash table, the key table of `KeyStrokes`,
  the lazy `\p{Nd}` RegExp of `Chars`); the unit suite and the e2e probe assert it. One exception: `Strings.indexOutOfBounds` was marked private but `StringBuilder.setLength`
  reads it, so it is exported and documented as not a method of `java.lang.String` (the style gate refuses `@private`). Cost: one more member of `Strings`.
- **P3-T3-3, the signatures are the declarations the core compiled against.** The brief wrote `Objects.identityHashCode(value: object): number`; the bridge answers 0 for
  null and the core's declaration said `object | null`, so that stays (behaviour does not change). `Objects.getClassName(object: NonNullable<unknown>)` takes what
  `HomeController` passes (a value narrowed by `!= null`). Cost: none.
- **P3-T3-4, `StringWriter.write` returns nothing.** The JavaScript returned the buffer (`return this.buffer += string`), the declaration said `void`, Java's
  `Writer.write(String)` is void, and no caller read the value (the scanner's list and `grep` of the page and the core); the test pins `undefined`. Cost: a caller that read
  the returned text would get `undefined`; none exists.
- **P3-T3-5, `Locales` and `Uuids` read the browser without the dead tests.** `window && window.x` and `navigator && navigator.language` became `window.x` and `navigator.language`
  (an undeclared `window` or `navigator` threw a `ReferenceError` in the old test too), and the order of reading is as before: the language that was set, then the browser's.
  An empty set language is none, as before. `window.defaultLocaleLanguageAndCountry` is declared by an `interface Window` in `Locales.ts` (the declarations the project emits).
  `Uuids.randomUUID` keeps its `self.crypto` test (a browser without `crypto`). Cost: none.
- **P3-T3-6, `KeyStrokes` is compared with Java by modifiers as a set; its order is upstream's, not Java's.** The brief said the bridge's text is what `KeyStroke.toString()`
  prints. It is not: Java prints `ctrl` for `control`, the modifiers in the order shift, ctrl, meta, alt, and always `pressed` or `released`; the bridge writes `control alt meta shift`
  (upstream `core.js`'s order, which `PlanComponent` and `HomePane` match) and leaves the event word out without an event type. Not every key of the page matches that order:
  16 keys of `HomeComponent3D.js` (lines 1554 to 1601, such as `"shift alt pressed ALT"` and `"meta control pressed CONTROL"`) are written in other orders, so the bridge can never
  produce them and, in the 3D view, duplication with shift or meta held alongside alt or control never switches; Java parses a key stroke order-free. Upstream behaviour, left
  as it is: carry item 83. The test (`tests/unit/core/KeyStroke.test.mjs`, fixture `tests/unit/fixtures/keystroke/java-output.txt`: 3 040 lines, 95 keys of the browsers by
  16 modifier combinations by pressed and released) compares the modifiers as a set with Java's text, the key and the event word as written, and pins the bridge's order as our
  own divergence from Java's. The fixture also shows where a browser's code is not `java.awt.event.KeyEvent`'s (13, 45, 46, 91, 92, 186 to 188, 190, 191, 219 to 221). The key table is
  an object literal read at call time (it was an array built at the first call). Cost: none.
- **P3-T3-10, `Locales.getDefault` differs from `Locale.toString` for a three-letter language and for a script tag.** OpenJDK 21: `fra` gives `fra`, `fil` gives `fil`,
  `zh-Hant-TW` gives `zh_TW_#Hant`, `sr-Latn-RS` gives `sr_RS_#Latn` (`locale/tags.txt`); the bridge gives null for the first two (no two-letter language, no dash) and `zh_HANT`,
  `sr_LATN` for the others (the part after the first dash, upper-cased). What it returns picks the resource bundles, so changing it changes the page: not a defect of this task,
  carry item 84. The test asserts the bridge's values and cites Java's. Cost: a browser set to one of those languages gets the default bundle.
- **P3-T3-7, `Object.is` is declared in `es-floor.d.ts`.** `Objects.equals` is the first TypeScript that reads it; `docs/TYPING.md` says so and no longer lists it as read by the
  untyped bridges alone. Cost: none.
- **P3-T3-8, one test now names `Collator` where it named `System`.** `tests/unit/load-order.test.mjs` plants a bridges file that reads a global `src/core.js` defines
  later; `System` is gone from `core.js`, so it reads `Collator`, the first global of what is left (Task 5 moves it). Cost: a second edit then.
- **P3-T3-9, the numbers** (measured). Scanner at the base: 341 references of the family (core TS 52, d.ts 9, core.js 136, page JS 44, tests 100) plus 19 string mentions
  (not code); `npm run names:bridges -- --family text` reports 0 now; 98 files changed. New fixtures, each with its program in its `#` lines and read by one suite:
  `arraycopy/arraycopy.txt` (22 lines, `Arrays.test.mjs`), `locale/tags.txt` (16, `Locale.test.mjs`), `uuid/random-uuid.txt` (4, `UUID.test.mjs`) and `keystroke/java-output.txt`
  (`KeyStroke.test.mjs`); new suites `KeyStroke`, `Locale`, `Uuid`, `StringWriter` and `TextBridges` (the names present, the old ones and the private parts absent). The 12 files are on the strict
  list and in the record at 100 % lines, branches and functions (`Arrays` 101 lines, `Objects` 143, `Strings` 152, `KeyStrokes` 162, ...). `core.js` 3 024 lines (3 828 before);
  `dist` 507 files, 8 759 202 bytes before and 8 756 499 now (`core.min.js` 51 919 to 49 251, `sweethome3d.min.js` 2 091 760 to 2 091 723, `recorderworker.min.js` 34 242 to 34 244). `npm test` 4 502 tests, the record 201 files (188 before the bridges project, plus `Errors.ts` and the 12 here), `npm run e2e` 20.

Rulings of Task 4 (the number bridges: `sh3djs/src/bridges/` `Floats.ts`, `Doubles.ts`, `Ints.ts`, `Longs.ts`, `Currency.ts`, `Rounding.ts`, `Angles.ts`, and `sh3djs/src/core/lib/geom/FloatPaths.ts`):

- **P3-T4-1, the sections are found by name, not by the brief's line ranges** (as P3-T3-1; `core.js` had lost 800 lines to Task 3). `Float` to `Long` (with `Float.exact`, `Float.formats`, `Float.parseNumber`, `parseJavaInteger`),
  `Currency`, `Path2DFloat` and the six `Math.` patches were cut at their doc comments; `core.js` is 2 120 lines now (3 024 before). The `Collator` and the formats stay for Task 5.
- **P3-T4-2, two members of the bridges are shared and not Java's.** `Doubles.parseDouble` reads its number with the same grammar as `Floats.parseFloat`, and `Longs.parseLong` with the parse of `Ints.parseInt`: `Floats.formats` and
  `Floats.parseNumber(text, format)` (were `@private` members of `Float`) and `Ints.parseInRange` (the plan's table, was `parseJavaInteger`) are exported and documented as not methods of the Java class, as `Strings.indexOutOfBounds` was (P3-T3-2).
  Everything else that was private is local to its namespace (`exact`, `exactArithmetic`, the cache, `Currency.fractionDigits`, `Longs.parse`, `FloatPaths`' control points) and not a global: `NumberBridges.test.mjs` and the e2e probe assert it. Cost: two more members of `Floats` and one of `Ints`.
- **P3-T4-3, the ES floor grew by three declarations** (`sh3djs/src/types/es-floor.d.ts`): `Math.sign` (the replacement of `Math.signum`), `Math.log10` (the exact search of `Floats.toString` starts from it) and `BigInt.prototype.toString(radix)`
  (`bitLength` and the digits of the exact arithmetic). All three exist in the browsers that have `BigInt`; `docs/TYPING.md` lists them. Cost: none.
- **P3-T4-4, `Floats.toString` has an exact fast path (item 25), and declines what it cannot prove.** For a length of 2 to 9 digits the decimal closest to the float (`toExponential(length - 1)`, the browser's number printing, correctly rounded
  from the exact value of the float; the brief said `toPrecision`, which rounds the same but prints plain notation for some exponents, so `toExponential` is parsed with one rule) is the answer of that length when it reads back to the float,
  because the decimals that round to a float lie as far on one side of it as on the other: the closest one is among them whenever one is. Declined, to the exact arithmetic (today's code, now `exactDecimal`): a significand that is a power of two
  (its interval is asymmetric), the largest exponent, a decimal that is the midpoint of the float and a neighbour (`Number` then `Math.fround` would round twice) and a tie of two decimals of the length (Java takes the even one, the browser
  the greater: `toExponential(length)` ends in 5 and reads back to the float). The length starts at 2: Java takes the closest decimal of one or two digits when one is enough and every one-digit decimal is a two-digit one.
  Proof by comparison, not by argument alone: the 20 000 floats of `to-string.txt` (below) through both paths equal Java's text; and, in a scratch run that is not a gate, 3 000 000 random bit patterns, 300 000 floats nearest short decimals and 300 000 floats
  of 2^24 to 2^27 (where the midpoints of neighbours are integers) gave the same text through the fast path and through the exact arithmetic alone: 0 differences; the fast path declined 1.2 % of the random floats, 0.7 % of the short decimals and 27 % of the
  floats near 2^24 to 2^27. The views of a float and its bits are two typed arrays of the namespace (`floatView`, `intView`), made at load, so a call allocates none. Cost if wrong: a float written one digit off in a saved home; the fixture and the
  exact path as reference are what the next change to the function must keep. The fast path relies on V8's own `toExponential` and `Number` being correctly rounded from the exact value (as the ECMAScript specification requires, and as every engine the editor runs on does);
  an engine that rounded otherwise would make the fast path wrong where the 20 000-row fixture does not look, and the declined cases above would not catch it. The exact path alone is one line away (`fastDecimal` returning null).
- **P3-T4-5, the fast path needs no `BigInt` for the floats it answers.** `runtime-floor.test.mjs` said `Float.toString(1.5)` fails without `BigInt`; it now prints `1.5` and `3.1415927`, and `Floats.toString(2)` (a power of two) still fails
  with `BigInt is not defined`, as `parseFloat` and the integer parses. `docs/TYPING.md` says which calls need `BigInt` (about 1 float in 80 of random bits is declined). Cost: none: a home still cannot be opened without `BigInt`.
- **P3-T4-6, the tests of the two paths.** `to-string.txt` (20 000 floats printed by OpenJDK 21, its program in its `#` lines: every power of two from 2^-149 to 2^127, three ulps either side of each power of ten from 10^-45 to 10^38, up to 4 000 floats whose exact value
  ends in 5 with at most ten digits (the ties of two decimals), up to 4 000 floats of 2^17 to 2^27 (the midpoints of neighbours), up to 3 000 floats nearest short decimals (each picked at random, a repeat counted once), seeded random bit patterns up to 20 000) is read three times by `Float.test.mjs`: through the page,
  through a page whose `Number.prototype.toExponential` answers nothing usable (so the fast path declines every float and the exact arithmetic answers: a fresh realm of the harness, never the shared core), and through a page whose `BigInt` counts its
  calls (the exact arithmetic starts each call with one): the fast path answers more than 18 000 of the 20 000 and every power of two goes to the exact arithmetic. A hexadecimal number far below the smallest float (`0x1p-152`, printed by OpenJDK 21: 0) is
  new, because the `leadingBit < binaryUnderflow` branch was never run by a fixture. Cost: none.
- **P3-T4-7, `Math.sign` is Java's `Math.signum`.** `math/signum.txt` (24 doubles: -0, 0, NaN, the infinities, the floats' and doubles' smallest and largest, others; printed by OpenJDK 21 as bits) equals `Math.sign` of the page's own realm for every value, the zeros'
  signs and NaN included, before `Math.signum` was removed (`Math.test.mjs`). The page and core call `Math.sign` in 36 places. Cost: none.
- **P3-T4-8, `FloatPaths` moved to the logic project (P3-E)** after `GeneralPath` in `tsconfig.logic.json`; `bin/lib/bridge-names.mjs` does not count its own name as a collision (its file is listed beside the bridges project's, with a test).
  `Path2DFloat.test.mjs` keeps its file name (P3-F: the Java class it pins) and its tests are titled `FloatPaths.`. Cost: none.
- **P3-T4-9, kept as they were.** `Ints.parseInt` and `Longs.parseLong` take `string` (a null is still `Cannot parse null string: null`: the check stays and a test passes null); the types of the exported members are the declarations the core compiled against, as P3-T3-3.
  `Currency.getInstance(null)` is still a `TypeError` with the JDK's message; the test is now `== null` (the strict list's style check requires it), so `getInstance(undefined)` also throws that `TypeError` where the bridge of `core.js` (`=== null`) went on to its code check: a call with no argument is a null to Java, and no caller passes one. `docs/TESTING.md` lists the two new fixtures. The `#` text of `tests/unit/fixtures/plan-controller/float-steps.txt` (a historical mutation report quoting source text) still names `Path2DFloat`.
- **P3-T4-10, the speed of item 25** (measured with `bin/build`'s `Bridges.js` and the golden page of `tests/unit/core/golden/homes.mjs`: the `furniture` home, 6 252 bytes, 122 floats, median of 2 500 exports after 500 warm-up exports, the same process and the
  exact-only page for "before"). In the unit harness (a Node `vm` context, where every global lookup goes through the context's interceptor, so absolute numbers are slower than a browser's): the export takes 1.33 ms through the exact arithmetic alone
  (the number the carry list gave, 1.3 ms) and 0.69 ms through the fast path; with `Floats.toString` replaced by `String` (the floor: everything but the floats' text) it takes 0.31 ms; the 20 000 floats of the fixture take 15.5 µs each before and 4.7 µs after.
  In the main realm of Node (the compiled `Bridges.js` run in it): 4.43 µs per float before and 1.43 µs after (3.1 times). Item 25 closes if the export is within 2 times of 0.25 ms (0.5 ms): it is not (0.69 ms), so **item 25 stays carried** with
  these numbers.
- **P3-T4-11, the numbers** (measured). Scanner at the base: 686 references of the family (core TS 361, d.ts 11, core.js 63, page JS 21, tests 230; by name `Float` 369, `Path2DFloat` 57, `Math.toDegrees` 46, `Math.toRadians` 46, `Math.roundToInt` 40,
  `Math.signum` 36, `Integer` 21, `Long` 21, `Math.roundToLongAsInt` 17, `Math.roundToLong` 16, `Double` 14, `parseJavaInteger` 3) plus 32 string mentions (not code); the rewrite edited 75 files by the scanner's lines (a script in scratch), then
  `Math.test.mjs`, `HomeFurnitureController.test.mjs` and `plan-scenarios.mjs` by hand (the holders of the patches); `npm run names:bridges -- --family numbers` reports 0. The eight files are on the strict list and in the record (`Floats.ts` 520 lines,
  `FloatPaths.ts` 170, ... all at 100 %: see `tests/unit/core/coverage.json`, 209 files). New suites and fixtures: `NumberBridges.test.mjs`, `float/to-string.txt`, `math/signum.txt`. `dist` 507 files, 8 756 499 bytes before and 8 757 444 now (`core.min.js` 49 251 to 47 890,
  `sweethome3d.min.js` 2 091 723 to 2 094 029). `npm test` 4 510 tests, `npm run e2e` 21 tests (20 before).
- **P3-T5-1, the sections are found by name, not by the brief's line ranges** (as P3-T3-1; `core.js` had lost 1 846 lines to Tasks 2 to 4). Two blocks left `sh3djs/src/core.js` (2 120 lines before, 521 now): `Collator` to `TimeZone.computeTime` and
  `EventObject` to `PropertyChangeSupport.extract`; what stays is `Format` and the formats (Task 6). Eight files of the bridges project, in this load order after `KeyStrokes`: `EventObject`, `PropertyChangeEvent` (extends it),
  `PropertyChangeListenerProxy`, `HashMapKeys`, `HashMapKeySet`, `PropertyChangeSupport`, `TimeZone`, `Collator`; all on the strict list and in the record at 100 %.
- **P3-T5-2, the classes keep their private statics as `private static`, the namespace keeps them local.** `HashMapKeys` (the tree helpers), `TimeZone` (the id table, the format cache, `getZoneFormat`, `parseCustomTimeZone`, `getUTCTime`) and
  `PropertyChangeSupport.extract` are class members TypeScript marks `private`, as they were properties of the function before; none is a global. `Collator`, which was an object, stays a namespace: its strengths are exported, its
  `intlCollators`, `compareAt` and the collation key class are local, and `Collator.IDENTICAL` is exported (Java's public constant, which `setStrength` refuses; the suite asserts it). `TimeZone`'s constructor is private (the d.ts had none:
  `getTimeZone` was the only way) and the unit suite and the e2e probe assert that no private name is a global. Cost: a class member is reachable from JavaScript as it was.
- **P3-T5-3, the ES floor grew by two declarations** (`sh3djs/src/types/es-floor.d.ts`): `String.prototype.normalize` (the PRIMARY collation key bytes) and the ECMA-402 members of `Intl.DateTimeFormat` the zone bridge reads (`calendar`,
  `numberingSystem`, `hourCycle`, `formatToParts`); `docs/TYPING.md` lists them. Cost: none.
- **P3-T5-4, the Java null tests that no tree can fail are gone from `HashMapKeys`.** The port of `HashMap.TreeNode` kept Java's defensive tests (`rotateLeft(root, null)`, `xp == null ? null : xp.parent` after a rotation, the sibling of a black node, the
  root of the tree in `putTreeVal` and `removeTreeNode`, a bin left empty, `s == sp.left`, a replacement with no parent); 17 of its branches were never taken by the 2 300 sequences of OpenJDK 21 (`key-order.txt`), which the 100 % bar of the
  record does not allow, so each is replaced by the fact that makes it dead (a node that is not the root has a parent; a black non-root node has a sibling and keeps its parent through the rotations; the first node of a tree bin is its root; the leftmost node
  of a subtree is a left child; a root has two children once a tree is big enough to stay a tree), written as a `!` and a comment where TypeScript needs it. Proved by a scratch differential run, not committed: the new class against the old
  `JavaHashMapKeys` on 6 000 seeded sequences of puts, removes, copies and `putAll` over 248 keys, of one bucket, of one hash code and others (1 185 464 operations: the order, the size and `modCount` after each), 0 differences; and by the 2 300
  sequences of `key-order.txt`, unchanged. `PropertyChangeSupport` keeps the test of a listener unwrapped from a proxy (fix round 1: a proxy built by page JavaScript may hold a null listener, and OpenJDK 21 then adds and removes nothing; `tests/unit/fixtures/events/proxy-of-null.txt`). The `!` left in `HashMapKeys` were each re-derived against what a caller can pass (keys are strings or null, never reaching a tree shape by any other path) and hold. `== null` for `=== null` in `HashMapKeys` (the style gate) makes an undefined key a key of hash 0, where it was a TypeError; no caller passes one. Cost if wrong: a tree shape
  no sequence reaches raises a `TypeError` instead of a wrong order, and the differential run is the tool to find it.
- **P3-T5-5, the types of the events.** `PropertyChangeEvent.getPropertyName()` returns `string | null` (the d.ts said `string`; `firePropertyChange(null, ...)` makes one with no name): its 19 callers compile unchanged. `PropertyChangeListener` (an empty
  interface of the d.ts) is the interface `{ propertyChange(event) }` of the bridges project, and `PropertyChangeSupport.Listener` is that or a function (a listener of the page). `EventObject.source` is `protected readonly`. The overloads of
  `add`, `remove` and `getPropertyChangeListeners` keep the one-parameter and the two-parameter forms. Cost: none found.
- **P3-T5-6, `PropertyChangeEvent extends EventObject` makes tsc write its `__extends` helper into `Bridges.js`**, so `core.min.js` now defines the global `var __extends` that `sweethome3d.min.js` (`var __extends = (this && this.__extends) || ...`) already defined and
  now reuses; no run-time difference. The alternative, the prototype chain written by hand, would drop the typed inheritance of the bridge. Cost: one compiler-helper global in a script that had none (it was in the page already). The compiler's `noEmitHelpers` was the other way (the shared helper declared once, in a declaration file) and stays declined (final review of plan 3): there is no run-time difference, `sweethome3d.min.js` already defers to `this.__extends`, and dropping its helper would make it rely on `core.min.js` loading first, for a few hundred bytes.
- **P3-T5-7, the tests.** New: `MapEventBridges.test.mjs` (the eight names are globals, `JavaHashMapKeys`, `JavaKeySet`, `JavaKeyIterator` and every private name are not; the e2e probe of `smoke.spec.ts` says the same in the started editor). Added to the suites:
  `JavaHashMapKeys.test.mjs` (the suite keeps its name; it tests `HashMapKeys`) reads `HashMapKeys.orderOf` against the 53 sequences of `key-order.txt` that only put; `PropertyChangeSupport.test.mjs` a proxy of a listener object;
  `TimeZone.test.mjs` `GMT00` and `GMTx00` (OpenJDK 21: id `GMT`, offset 0) and an engine whose zone data refuses an id Java knows. That last case is the bridge's, not Java's: the bridge reads the id as GMT where Java has the zone, which is what
  `docs/FORK.md` ("The zone bridge") already says; every browser's ICU knows the ids of the table, so no carry item is added. `Collator.test.mjs` is unchanged: item 18 (ICU, not `RuleBasedCollator`) stays carried (P3-G) and its differences stay asserted.
  Two tests that read `core.js`'s own text adapted to its shrinking: `load-order.test.mjs` reads its first top-level name as a `var` or a `function`, and `runtime-floor.test.mjs` asks `core.js` for at least one regular expression literal (it had to hold more than 10).
- **P3-T5-8, the numbers** (measured). Commits 49ee066 and 54530b7 do not pass the gates alone (a non-ASCII byte in `core.min.js`; the record behind Collator's escaped pattern): bisect from dc01473 on. Scanner at the base (`--family events`): 105 references (core TS 27, d.ts 6, core.js 61, tests 11; by name `JavaHashMapKeys` 75, `JavaKeySet` 28, `JavaKeyIterator` 2) plus 44 string mentions (not code: the `key-order.txt` header lines
  and the suites' titles keep the old name); `npm run names:bridges -- --family events --check` reports 0. `core.js` 2 120 to 521 lines, `sweethome3djs.d.ts` 645 to 492. The eight files hold 1 736 lines. `dist` 507 files, 8 757 444 bytes before and 8 755 999 now
  (`core.min.js` 47 890 to 46 465, `sweethome3d.min.js` 2 094 029 to 2 094 009). `npm test` 4 516 tests (4 510 before), coverage record 217 files (209 before), `npm run e2e` 22 tests (21 before; measured).

- **P3-T6-1, the helpers.** `toLocaleStringUniversal` (renamed `formatDigits`, P3-T6-7) and `parseLocalizedNumber` are protected statics of `NumberFormat` (P3-T1-3's "private to `DecimalFormat.ts`" cannot be: `IntegerFormat` and `DecimalFormat` both call them). Neither is a global; the unit test and the e2e probe name the old and the new names. Cost: none.
- **P3-T6-2, the kept differences** (carry item 85): measured against the 15 800 rows of OpenJDK 21, the converted formats equal Java's on every row but two kinds, asserted as ours in `DecimalFormat.test.mjs` with Java's value cited: 728 rows of French grouping (U+00A0, Java's U+202F) and 16 of +0 with a positive prefix. A third class is not in the fixture: an integer double from 2^53 to 2^63 whose digits Java takes from `FloatingDecimal`'s long path (`50144348174390968`, 2^62 as `4611686018427387900`), where ours are the shortest digits padded with zeros (`...970`, `...388000`); found by the review's 391 958-row differential, 22 hits, pre-existing, unreachable for lengths. Why kept: the French separator comes from CLDR data and the long path needs `FloatingDecimal`'s table of insignificant digits; no page caller reads either. Cost if wrong: a one-character separator, one digit at those inputs. Defect 607 models `DigitList.set`'s branch (0.0005 rounds down) and defect 609 the JDK's fast path for a grouped format of 0 to 3 fraction digits (0.0005 rounds up, as `fastFormat` does), so all 64 rows of 0.0005 equal Java's; defect 610 the setters' bounds.
- **P3-T6-3, no BigInt unless a tie.** `DecimalFormat.format` decides a rounding with the exact value of the double only when the shortest digits end on the 5 of a tie of the last fraction wanted (a BigInt, called at that moment, never at load: `runtime-floor.test.mjs` shows every other number prints with no BigInt and `0.125` fails at its first call). Cost: none for browsers that have BigInt. The exact comparison is `Floats.compareDecimal` (fix round 1, review M-5: the powers of ten and two are `Floats`' lazily built ones, no second copy).
- **P3-T6-7, the helper's name.** `NumberFormat.toLocaleStringUniversal` is `NumberFormat.formatDigits`: it no longer calls `toLocaleString`, is not a Java member (outside rule 4) and is protected. The unit test and the e2e probe assert the old name is neither a global nor a member.
- **P3-T6-8, the cases that threw (review M-2).** A negative maximum, a maximum above 100 and a minimum above the maximum of fraction digits made Intl throw a `RangeError`; they are defect 608 (Java's values cited). A format that had a locale and then lost it threw a `TypeError` in `checkLocaleChange` and in `CurrencyFormat`'s fallback: part of defect 605. No unnumbered behaviour change is left.
- **P3-T6-4, the null locale (defect 605).** The old code printed `undefined` for the separators with no default locale; the new code reads it as `Locale.ROOT` as Java falls back. A caller that set a locale sees no change.
- **P3-T6-5, the gate.** `bin/lib/strict-check.mjs` refuses an old bridge name in a listed file (`idiomProblems` ends with `bridgeNameReferences`), and `bin/check-build` runs `bridge-names.mjs --check --family all` on its copy; tests: `strict-check.test.mjs`, `bridge-names.test.mjs` (a scratch page file with `JavaString.trim(s)` fails). `core.js` is deleted: `core.min.js` is the compiled bridges alone.
- **P3-T6-6, the e2e tests that read a formatted length or area** (measured, `npm run e2e` 23 passed). Exactly one reads a value the formats print: `smoke.spec.ts`, the furniture dialog, whose width field (`[data-name="width-input"] input`, a `LengthUnit` centimeter format through `DecimalFormat`) is compared with the piece's width by `toBeCloseTo(piece.width, 1)`. Its value did not change (the width of the first catalogue piece is a whole or one-decimal number, where the old and Java's roundings agree), the test is unchanged, and no value took a Java value. The new probe `the formats are plain globals and the helpers of NumberFormat are not` reads `new DecimalFormat("0.##").format(51.235)`, `51.23` (Java's). `baseline.spec.ts` and `csp-guard.spec.ts` read none.
- **P3-T7-1, the file.** `LengthUnit.ts` is an abstract class with the seven units as constants of a merged namespace (ruling P3-I): each is an instance of a small private subclass (`MeterFamilyUnit`, `InchFractionUnit`, `InchDecimalsUnit`, `FootDecimalsUnit`; the three metric units and `INCH` pass their pattern, unit key and multiplier), and the format classes are private to the namespace, so no page global but `LengthUnit` is added (a test and the e2e probe assert it). The arithmetic is Java's floats: a `Math.fround` after each operation, `Rounding.roundToInt` for `Math.round(float)`, a 32-bit wrap or a saturation for `intValue` of a long or a double. The formats are built again when `Locales.getDefault()` changes, as `checkLocaleChange` does. `types/sweethome3djs.d.ts` loses `LengthUnit` and `LengthFormat`; the `Requires LengthUnit.js` comment line of `UserPreferences.js` is deleted with the file (the only edit of unconverted page code beyond the `application` lists); commit 97cec4f alone failed the strict list's style check (`=== null`, fixed by 0ef7258: bisect from 0ef7258 on); `DecimalFormat.decimalSeparator` is `protected` (the one bridge change: `InchFractionFormat.parse` reads it).
- **P3-T7-2, the foot mark** (carry item 87). Java's `FOOT_DECIMALS` format with unit prints no foot mark (a quote swallowed by `MessageFormat`); the page keeps the mark, asserted as ours with Java's text cited. Every other row of the 13 104 formats equals Java's, but French's U+202F (item 85).
- **P3-T7-3, dead code removed.** `footInchSeparator` of `InchFractionFormat` is the empty string of the root bundle in every locale (no `LengthUnit_*.properties` overrides it), so its test of a separator after the foot mark can never succeed in Java either: the field and the branch are gone (the 6 116 parses are unchanged). The unit of the two area formats is never empty, so the test of it is gone too.
- **P3-T7-4, the fixture.** The program (`Probe.java`, in the `#` lines) prints the units' properties, 143 conversions, 5 075 magnetism pairs, the formats of 156 doubles in en, fr, de and the root locale, the names and the area unit of 32 locales, a `MessageFormat` quote demonstration and 6 116 typed lengths (three prefixes: start 0, `ab` then the length at 2, `a'b` at 3); the typed lengths include the white spaces of `Character.isWhitespace`, the int wrap and the saturation. The `P` rows that fail print Java's error index, which the bridge cannot (item 86).
- **P3-T7-5, the bridge gaps** (carry items 85 and 86). The tests normalise nothing: they assert -1 for the error index and U+00A0 for French's grouping separator as ours, with Java's value in the message.
- **P3-T7-6, the scenarios.** The plan-controller scenarios "the length of a wall in a tool tip is NaN without its unit ..." and "a typed wall length beyond the maximum in inches ..." and the home-controller scenario "magnetism rounds the height of a new piece with Java's floats" moved to `scenarios.txt` and their Java sections to `java-output.txt`; `divergences.txt` and `java-divergences.txt` of both folders, and the `DIVERGENCES` tables of the two tests, are deleted. The clamp test of `UserPreferencesController` ("UPC clamps") passes the real unit instead of a stand-in with the printed limits; the inch conversions of `PolylineController.test.mjs` and `LevelController.test.mjs` compare the real unit with no `Math.fround`. `load-order.test.mjs` plants its bridge-order case in the logic project's text, since no application source reads a bridge global at load any more.
- **P3-T7-7, the numbers** (measured). `npm test` 4 569 tests (4 543 before: the new suite's 26, 25 at 97cec4f and one in its fix round; the three divergence tests became scenario tests), coverage record 224 files (223 before), `LengthUnit.ts` at 100 % of lines and functions, its branches all `super(...) || this` and the namespace merge (`emitted`), strict list +1, `sh3djs/dist` 507 files and 8 748 842 bytes at the merge (8 748 816 at 97cec4f; `sweethome3d.min.js` 2 094 009 to 2 085 920 at 97cec4f), `npm run e2e` 24 tests (23 before, the probe of the unit's globals), `LengthUnit.js` deleted (41 page `.js` files left before, 40 now; `core.js`, the other of the 42 at the plan's base, went in Task 6).
- **P3-T7-8, the grouped parse stays carried (fix round 1).** `DecimalFormat.parse` reading the locale's grouping separator and U+202F is not a focused change of this task: it is Task 6's bridge parse, needs the per-locale separator table in the parser and fixture rows of its own, and the page prints its lengths grouped only in the formats whose focused clone is ungrouped. Carry item 88, with Java's values. The integer parse the feet use is fixed (defect 620), as a regression of this task.
- **P3-T7-9, the minors (fix round 1).** The tautology and the literal invisible characters of `LengthUnit.test.mjs` are gone (escapes). Error index -1 stays item 86.
- **P3-T8-1, the fix wave of the final review.** Every comment that named the deleted `src/core.js` or an old bridge name for our own code names the file or the plain name now (the core's TypeScript, `es-floor.d.ts`, `bin/lib/java-signatures.mjs`, 28 test headers and titles, the harness comments); kept as they are: the `Converted from ... core.js` header lines, the licence header's bytes, comments citing the Java source (`System.arraycopy`, `Math.toRadians`, `Locale.setDefault` of a Java program), dated rulings and defect entries, the fixtures' `#` text (historical mutation reports and programs), upstream's `// Requires core.js` lines of the hand-written page files, and the suites that assert an old name is absent. The suites named `JavaString.test.mjs`, `JavaHashMapKeys.test.mjs`, `System.test.mjs`, `Float.test.mjs` keep their names (P3-F).
- **P3-T8-2, defect 621** (the review): `DecimalFormat` printed a minimum of fraction digits above 340 in full where Java stops at 340 (`DOUBLE_FRACTION_DIGITS`) and answers the value set from its getters. A test citing OpenJDK 21's values, then `Math.min(minimum, 340)` in `NumberFormat.formatDigits`.
- **P3-T8-3, two cleanups in the bridges.** `Floats.ts` no longer recomputes `floatToIntBits` in `fastDecimal` (`toString` passes its bits) and the two loops that cut trailing zeros are one function, `withoutTrailingZeros`, which the 20 000-row fixture and the golden round trip pin; `Collator`'s key compares against `StringCollationKey` itself, so the cast is gone (the interface's `compareTo` still takes any `CollationKey`: the method is bivariant and no caller makes another kind). Cost if wrong: none found; the record and the signature inventory were regenerated.
- **P3-T8-4, the declined.** `noEmitHelpers` (P3-T5-6, above) stays declined; item 18 (`Collator` is ICU) stays carried (P3-G); item 25 stays carried with its number (0.69 ms against the 0.5 ms that closes it); items 83-87 keep their triggers; item 78 stays open for the logic project, now that `ShapeTools.ts` and `LengthUnit.ts` are page files in it.
- **P3-T8-5, the doc minors.** `docs/TYPING.md` names `Floats.compareDecimal` as the BigInt caller of the formats (it named a function that does not exist); the `docs/FEATURES.md` bullet on exceptions is rewritten (they have been `Error`s since item 57); the `BRIDGES_SCRIPT` comment of the harness says the compiled bridges are alone; item 72 is marked closed; P3-T7-7 stands before P3-T7-8 with its measured count; `docs/FORK.md`'s two `__extends` rows carry a dated note (`core.min.js` defines the helper since P3-T5-6); item 88 corrects its sentence on the exponent and adds the exponent, the non-ASCII digits and the grouped integer parse and feet, with OpenJDK 21's values.

**Close (2026-12-14).** Plan 3 is done, with its final review's fix wave (`docs/superpowers/plans/2026-12-14-page-code-wave-plan-3.md`): `sh3djs/src/core.js` (3 966 lines) is gone; its bridges are 34 strict TypeScript files of the bridges project, with its declaration `es-floor.d.ts` (`sh3djs/tsconfig.bridges.json`, `sh3djs/src/bridges/`, which `core.min.js` is the compiled output of), every Java-style helper has its plain name (P3-A: `Floats`, `Ints`, `Longs`, `Doubles`, `Strings`, `Chars`, `Enums`, `Angles`, `Rounding`, `Locales`, `Uuids`, `KeyStrokes`, `HashMapKeys`, the `*Error` classes made by `errorClass`, `Arrays.arraycopy`, `Objects.identityHashCode`, `Math.sign`, `FloatPaths` in the logic project) across the core, the page, the tests and the tools, and the gates refuse an old name in code (`bin/lib/bridge-names.mjs`, in `bin/check-build`, `npm run names:bridges`, and the strict list's check); the scanner finds 0 (53 string mentions in tests and tools are not code). The formats round as Java's (defects 603-610), `LengthUnit` is TypeScript and works in Java's floats (611-620), and the final review's one new defect, 621, is fixed: defects 603-621. Items 43, 61, 72 and 73 are closed, item 25 is partly done (0.69 ms against the 0.5 ms that closes it), item 78 is done for the bridges project, item 18 stays carried (P3-G). Measured after the last fix: `npm test` 4 570 tests, coverage record 224 files, strict list 224 files, `any` 0, `npm run audit:signatures` 0 defects, `npm run e2e` 24 tests, `sh3djs/dist` 507 files and 8 748 830 bytes (8 759 467 at the plan's base), 40 page `.js` files left (50 428 lines; 42 at the plan's base). Next: plan 3b, the leaves of the other bundles (ruling P3-J: `Triangulator`, `URLContent` with its worker project, `CoreTools`, `graphics2d`, `ResourceAction`, `TextureManager`), then the rest of the page files; item 78 stays open for the logic project, now that the page files `ShapeTools.ts` and `LengthUnit.ts` join it (loading the next converted page file is where one part can hide a load-order bug).

## The page-code wave, plan 3b

Plan: `docs/superpowers/plans/2026-12-14-page-code-wave-plan-3b.md`. It turns the leaves of the other bundles into strict TypeScript, each in the project of the bundle it ships in, with the table of projects, the gates and the load-order checks those bundles need: `URLContent.js`, `CoreTools.js`, `graphics2d.js`, `ResourceAction.js` and `TextureManager.js` (`Triangulator.js` is deferred, P3b-X1). Task 1 builds the table, the zip project and the worker chain. Inherited rulings: P1-A to P1-F, P2-A to P2-D, P3-A to P3-J. Each ruling below is followed by its cost if wrong.

- **P3b-X1, `Triangulator` is deferred (controller ruling).** `Triangulator.js` (2 054 lines, 99 functions, one code consumer:
  `scene3d.js:1627`) is a port of Java3D 1.6's triangulator (`GeometryInfo`), and its only faithful oracle is that Java class; Java3D's jars
  are not on this machine and the build downloads nothing (survey R5). Whether they may be fetched once into a git-ignored folder is a
  question put to the user, not yet answered. It gets a plan of its own once answered. Cost: `triangulator.min.js` stays JavaScript
  (2 054 lines untyped; 61 of its 99 functions reached by e2e, `docs/PAGE-WAVE.md`), item 77 keeps it, and
  `scene3d.js` (P4) either waits for that plan or converts against a declaration of `Triangulator` in the logic project's declaration
  file. Pinning today's outputs instead would pin present behaviour, not Java's.
- **P3b-A, the names: none is renamed.** P3-A's rules applied to the 18 globals of the five files: `Graphics2D`, `Font`, `FontMetrics`,
  `AbstractAction` and the seven URL contents are classes whose instances the code holds (rule 2: they keep their simple names, as P3-A
  already ruled for `Graphics2D` and `Font`); `OperatingSystem`, `ResourceAction` and `TextureManager` are Sweet Home 3D's own class
  names, as the core's; `CoreTools`, `ColorTools`, `ImageTools` and `ZIPTools` are upstream JavaScript's own namespaces, neither Java
  names nor Java-style ones. Members keep their names (rule 4: `isJAREntry`, `getJAREntryURL`, `AbstractAction.NAME`, ...). Measured:
  none of the 18 names is declared by `lib.dom.d.ts`, `lib.webworker.d.ts` or `lib.es5.d.ts` of TypeScript 5.9.3, by the core or by
  the bridges. The two `{java.awt.event.ActionEvent}` JSDoc types (`graphics2d.js:705`, `ResourceAction.js:191`; item 81) become the
  DOM `Event` the page passes (`HomePane.js:88`, `:1781`, `HomeComponent3D.js:1651`, `PlanComponent.js:1863`; 5 calls pass none).
  Cost if wrong: a later rename, compiler-checked for every converted reader.
- **P3b-B, the projects.** `bin/lib/core-files.mjs` holds one table; each config is shaped as `tsconfig.bridges.json` (`composite`,
  `declaration`, `strict`, ES5, `types: []`, no strict emit) and lists `src/types/es-floor.d.ts` first:

  | project | config | files | script | references |
  |---|---|---|---|---|
  | `bridges` | `tsconfig.bridges.json` | `src/bridges/*.ts` (34) | `core.min.js` | none |
  | `zip` | `tsconfig.zip.json` (today's `tsconfig.worker.json`) | `src/core/lib/zip/*.ts` (14) | `zip.min.js` | none |
  | `recorder` | `tsconfig.recorder.json` | `src/recorder/*.ts` | `recorderworker.min.js`, then `HomeRecorder.js` | bridges, zip |
  | `logic` | `tsconfig.logic.json` | the core and `ShapeTools.ts`, `LengthUnit.ts` | `sweethome3d.min.js`, first part | bridges, zip, recorder |
  | `graphics2d` | `tsconfig.graphics2d.json` | `src/graphics2d/*.ts` | `graphics2d.min.js` | bridges, logic |
  | `view` | `tsconfig.view.json` | `src/view/*.ts` | `sweethome3d.min.js`, second part | bridges, zip, recorder, logic, graphics2d |

  The zip library leaves the logic project: no core file reads it (measured: `ZipArchive`/`ZipWriter` are read by `URLContent.js`,
  `HomeRecorder.js` and `Max3DSLoader.js` only), it is compiled twice today (`tsconfig.worker.json` and the logic project), and
  `URLContent` needs its declarations from a project the logic project can reference. The page loads `lib/zip.min.js` right after
  `lib/core.min.js`, as the worker already does; `workerProblems` (the two lists kept equal) goes with the duplicate. A project's files
  are read from its config's `files`, not by walking a folder. Cost if wrong: a project is a config and one table row; folding one into
  another moves lines of configs, not code.
- **P3b-C, `CoreTools` ships in `recorderworker.min.js`.** `CoreTools.js` and `URLContent.js` read each other (`LocalURLContent.writeBlob`
  calls `CoreTools.format`, `URLContent.js:287`; `CoreTools.loadJSON` and `loadAvailableFontNames` call `ZIPTools.getScriptFolder` and
  `OperatingSystem`), so their globals are one project, and a project is one script: `CoreTools`, `ColorTools` and `ImageTools` leave
  `sweethome3d.min.js` for the recorder project. This departs from P1-F for one file. Cost: the worker parses code it never runs (the
  bytes are measured in Task 3); 23 test files drop `'CoreTools.js'` from their `application` lists (it always loads).
- **P3b-D, one file per global, one folder per project.** `sh3djs/src/recorder/`, `sh3djs/src/graphics2d/`, `sh3djs/src/view/`, each file
  named after its global (as the bridges, P3-B). `graphics2d.min.js`'s licence header (24 lines) comes from `graphics2d/Graphics2D.ts`,
  byte for byte, as `core.min.js`'s comes from `Errors.ts` (P3-T2-2). The logic project's page files stay at `src/` (`ShapeTools.ts`,
  `LengthUnit.ts`). Cost: none.
- **P3b-E, the oracles.** (1) The Java at bb90e71 where the file has a Java original: `URLContent.java`, `HomeURLContent.java`,
  `SimpleURLContent.java`, `ResourceAction.java` with `SwingTools.getLocalizedLabelText`, `TextureManager.java`; cited file:line.
  (2) OpenJDK 21 for the JDK class a member stands for: `String.format` (`CoreTools.format`), `String.equals`/`hashCode` (a URL content's
  URL is a string here, not a `java.net.URL`, whose `equals` resolves host names), `java.net.URL.getFile` (the JAR entry URLs),
  `javax.swing.AbstractAction`, and the transform state of a `java.awt.Graphics2D` (of a `BufferedImage`). (3) Where neither exists
  (the browser parts: `OperatingSystem`, `ZIPTools`, the local contents, `CoreTools.loadJSON` and its map helpers, `ColorTools`,
  `ImageTools`, the canvas calls of `Graphics2D`, `Font`, `FontMetrics`, `TextureManager`'s image loading), the JavaScript at the base:
  upstream's file at the import (a97bb75) but for the renames and the zip library of the waves since, which `git diff a97bb75 <base>`
  lists (measured, lines changed each way: `URLContent.js` 8, `CoreTools.js` 2, `graphics2d.js` 27, `ResourceAction.js` 1,
  `TextureManager.js` 3). A value is cited by line with one prefix per file declared in the test's header; a call trace too long to read
  is a fixture printed once by running the base's script under the same stubs (`base-output.txt`). Cost if wrong: (3) pins upstream's
  behaviour, not a reference's; a defect there is found by e2e or a reader only.
- **P3b-F, coverage through stubs; their fidelity checked in Chromium.** Each converted file is at 100/100/100 in the record, the browser
  played by the harness's stubs (as P3-B did for `Locales`, `Uuids`, `KeyStrokes`): no `*-core` split for these files (the split of
  spec section 8 is for code stubs cannot run faithfully: layout, events, WebGL; P4 on). Every stub a task adds (async
  `XMLHttpRequest`, `navigator.platform`, the page's `<script>` list, canvas 2D context, `getComputedStyle`, `Image`, Blob and
  `FileReader`, IndexedDB) gets one case in `tests/e2e/stub-fidelity.spec.ts`, which runs the unit test's call sequence in the started
  editor and compares Chromium's results with the stub's (the sequences and the stub's answers in one module both suites import).
  `.c8rc.json` includes `.test-build/*.js`. Cost: stubs are code to keep; the fidelity cases bound their drift.
- **P3b-G, load order (item 78).** Every file of `zip`, `recorder`, `graphics2d` and `view` is its own part of the load-order check
  (`transpiledParts`, as the bridges, P3-T2-3); the worker's chain (`lib/zip.min.js`, `lib/recorderworker.min.js`, without `core.min.js`:
  `HomeRecorder.js:646-650`) is checked as a page of its own. The logic project gains no file in this plan and stays one part, so item
  78 stays open for it. Cost if wrong: a load-order bug inside the logic project is found at page load, as today.
- **P3b-H, dead code.** A member whose name no code outside its file uses (identifiers over `sh3djs/src`, `dev/` and `tests/`; comments
  and strings apart) is removed when nothing in its file uses it either, and is local to its namespace or `private` when only its file
  does (P3-T3-2). Measured at the base, unused anywhere: `Graphics2D.setComposite`, `Graphics2D.setPaintMode`,
  `TextureManager.getRotatedTextureWidth`, `getRotatedTextureHeight` (Java's, `TextureManager.java:378-399`, which the JS rewrote). A
  branch only a browser below the page's floor (`runtime-floor.test.mjs`) takes is removed (`typeof string.normalize`, `CoreTools.js:154`).
  A member called through a string (`this.controller[this.controllerMethod]`) is kept. Each task lists what it removed. Cost: a host page
  outside the repo that called one; none in the repo.
- **P3b-I, the ASCII bundles.** `bin/check-build` runs `ascii-check` on `zip.min.js`, `recorderworker.min.js`, `graphics2d.min.js` and
  `triangulator.min.js` too (all ASCII at the base, measured), not on `sweethome3d.min.js` (non-ASCII in the compiled logic project,
  `JSViewFactory.js` and `toolkit.js`). Cost: none.
- **P3b-J, carried items.** 82 closes in Task 1 (the zip project lists `es-floor.d.ts`, which declares `Object.setPrototypeOf`); 81's two
  JSDoc types are typed by Tasks 5-6; 84 is touched by Task 6 (`ResourceAction` reads `Locales.getDefault()`, null for a three-letter
  language: a defect there; what `UserPreferences` receives stays carried to P5); 77 narrows with each task and is left with
  `Triangulator` (P3b-X1) and `HomeRecorder` (P5); 78 per P3b-G; 79 is unchanged (the worker stays a blob until P5).

Rulings of Task 1 (the table of projects, the zip project, the worker chain, `bin/lib/core-files.mjs`, `bin/lib/compile-projects.mjs`, `bin/lib/build-dist.mjs`, `tests/unit/core-files.test.mjs`, `tests/unit/compile-projects.test.mjs`, `tests/unit/project-globals.test.mjs`):

- **P3b-T1-1, the base and the figures** (measured). The plan's base is commit 9114070 (`docs: the page-code wave, plan 3b, the plan ...`). The coverage record's 14 zip rows are unchanged by the move (the compiled code is the same: `git diff` of `tests/unit/core/coverage.json` holds seven changes only, one per file of item 82, each a total of lines one fewer with every line still covered (`ZipException.ts` 13 to 12: the comment line that went with the cast; `--allow-drop`, with that reason)). `sh3djs/dist` 507 files: `zip.min.js` is 23 978 bytes, equal byte for byte to the base's (sha256 `56ed9795...`, pinned in `compile-projects.test.mjs`); `sweethome3d.min.js` 2 085 920 to 2 063 284 bytes (-22 636: the zip part left); the other four bundles are unchanged (`core.min.js` 47 385, `graphics2d.min.js` 10 317, `recorderworker.min.js` 34 244, `triangulator.min.js` 32 070). The change of `sweethome3d.min.js` is the zip part leaving and nothing else in meaning: the unminified `SweetHome3D.js` of the base holds the base's `Zip.js` as one contiguous block, and what is left differs from the new one only by the six comment lines of item 82 and by tsc's numbering of its temporary names (`name_4` becomes `name_1`, since the zip files no longer count); the minified file is not the base's minus `zip.min.js`'s text (esbuild minifies the whole script: its local names and `var` chains depend on what the script holds). The unminified `Zip.js` of the new `zip` project differs from the worker's old `tsconfig.worker.json` output by one line, the comment of `ZipException.ts` that item 82 removed.
- **P3b-T1-2, item 82 closed, and the logic project references the zip project.** The seven casts and their comments are gone (`Object.setPrototypeOf(this, new.target.prototype)`; `es-floor.d.ts`, which every project lists first, declares it); the emitted JavaScript is the same but for the comment lines. The idiom table refuses `as unknown as { setPrototypeOf` in a listed file (`strict-check.test.mjs`). The brief had `tsconfig.logic.json` gain a reference to the zip project "only if a logic file needs it" and, in the same breath, `programFiles(root, 'logic')` hold the zip files before the core: the second is the plan's table (`logic` references bridges and zip), so the table and the config both say `bridges, zip` and `core-files.test.mjs` checks that every config's `references` are the table's. No logic file reads a zip global today, so the reference changes no output. Cost if wrong: one line in two places.
- **P3b-T1-3, the table.** `PROJECTS` (`bin/lib/core-files.mjs`) has the rows `bridges`, `zip`, `logic` (name, config, references, script, compiled file); every tool that read two projects reads it: `projectFiles` (each config's `files`, in build order), `programFiles` (the projects a project references, transitively, then its own, each file once), `compileProjects` (one scratch config per row, its references rewritten to the scratch configs, `{ bridges, zip, logic }` returned), `build-dist.mjs <compiled dir> <scratch dir>` (it takes the table's `outFile`s from the directory), the strict walk (`strictProblems` and `styleProblems`: one program per project, a file judged by its own project's), the coverage record and `count-any` (`projectFiles`), `java-signatures.mjs` (`scriptSources` reads every config of the table, a commit before a project having none), `measure-page.mjs` (one row per compiled project: `compiled bridges project`, `compiled zip project`, the logic project's label unchanged), the harness (`tests/unit/support/core.mjs`: the digest, `compiledOf`, the compiled scripts by page script; `.c8rc.json` includes `.test-build/*.js`, P3b-F). `refactor-status.mjs` reads no project: it lists directories of the record (`STAGED_DIRECTORIES`), and the zip files stay in none of them, as before. `coreFiles` and `logicFiles` are deleted: a project's files are its config's, so `projectProblems` also refuses a core `.ts` that no config lists (`coreFilesOnDisk`) and any `.ts` listed by two configs, the core's included (the worker's list was the one exception, `workerProblems`, deleted with it). Cost if wrong: the strict walk builds the bridges' program twice (7.7 s to 7.9 s for `strict-check.mjs --check`, measured).
- **P3b-T1-4, the page loads the zip library, and the worker chain is a page of its own.** `dev/index.html` loads `lib/zip.min.js` right after `lib/core.min.js`; `build-dist.mjs` makes each file of the zip project a load-order part (`transpiledParts`, as the bridges) and checks the worker's chain, `WORKER_SCRIPTS = ['lib/zip.min.js', 'lib/recorderworker.min.js']`, as a page without `core.min.js`: `loadOrderProblems` over its parts, and the new `chainProblems`, which refuses a global a chain part reads at load that no chain part defines and any other script of the page does (not core.min.js's alone: the logic project's would be as missing in a worker), naming the part and the chain. `loadWorker()` (`tests/unit/support/core.mjs`) runs those two scripts in a bare context, as `importScripts` does: it defines `ZipArchive`, `ZipWriter`, `URLContent`, `ZIPTools` and `HomeRecorder`, and not `IllegalStateError`, `Floats`, `Home` or `CoreTools` (the last moves in with Task 3, P3b-C). Planted cases, each failing before it was accepted: a zip file reading at load a global of a later zip file (refused naming both), a zip file reading a bridge global (accepted on the page, refused in the worker naming the chain), a script the page loads that the check does not know (refused), one non-ASCII byte in each of the five ASCII bundles (refused naming the bundle).
- **P3b-T1-5, the ASCII bundles (P3b-I).** `bin/lib/ascii-check.mjs` has `ASCII_BUNDLES` (core, zip, recorderworker, graphics2d, triangulator) and a `--bundles <dist/lib>` mode that prints each line as `<bundle>:<line>:<text>`; `bin/check-build` runs it once on the fresh build instead of one call on `core.min.js`. A test reads the check-build line, so the script and the list cannot part.
- **P3b-T1-6, `project-globals.test.mjs`.** Each compiled project (`.test-build/<outFile>`) defines at its top level exactly the declarations of its files (classes, functions, variables, enums and namespaces that hold values; types and `declare` are none) plus the helpers tsc emits (`__extends`), and no two scripts share a name but the helpers. Measured: the bridges, the zip library and the logic project pass at their first run.
- **P3b-T1-7, the e2e probe of `smoke.spec.ts` for the zip library.** A listener on the script's `load` cannot see a script that has already run, so the probe reads the order from `document.scripts` (core, zip, sweethome3d) and the absence from the text of `sweethome3d.min.js` (no `ZipArchive`, `ZipWriter` or `ZipException` definition, which would run after and shadow the global that `zip.min.js` made); all three are globals in the started editor. Cost if wrong: a later task that defines one of these names in `sweethome3d.min.js` fails the probe, which is its point.
- **P3b-T1-8, the runtime floor.** `runtime-floor.test.mjs` also reads `zip.min.js` and the compiled bridges and zip scripts for a regular expression literal beyond ES5 (the zip library holds none, which the test says), and the pages loaded without `BigInt` and without `\p{...}` hold `ZipArchive` and `ZipWriter`. `COMPILED_BRIDGES` of the harness, which nothing read, is gone; `compiledOf(project)` replaces it.
- **P3b-T1-9, the numbers** (measured). `npm test` 4 585 tests (4 570 at the base), coverage record 224 files (224 at the base: no file joined or left; the record holds the zip files under the same paths), `npm run e2e` 25 tests (24 at the base: the zip probe), strict list 224, `sh3djs/dist` 507 files and 8 726 194 bytes (8 748 830 at the base).

Rulings of Task 2 (the recorder project: `sh3djs/src/recorder/`, `tsconfig.recorder.json`, the stub-fidelity harness):

- **P3b-T2-1, a `#` in a JAR URL stays in the entry's name (kept; item 89).** OpenJDK 21's `java.net.URL.getFile()` of `jar:file:/x.sh3d!/Home.xml#1` is `file:/x.sh3d!/Home.xml` (the `#ref` is split off before the jar handler sees the spec), so Java's entry name is `Home.xml`; `getJAREntryName` here gives `Home.xml#1`. Cause: the URL is a string that is never parsed, and the entry URLs the page builds are concatenations of a raw entry name (`HomeRecorder.js:362`, `DirectHomeRecorder.js:232`, `IncrementalHomeRecorder.js:675`, `ModelLoader.js:213`), so a name holding a raw `#` must stay whole to be found in the zip. A `?` is kept by both. The fixture `tests/unit/fixtures/page/url-content/java-output.txt` holds Java's rows; the test asserts ours beside them. Cost if wrong: a home or model named with a `#` is not found in its archive, which is how it behaves today.
- **P3b-T2-2, `OperatingSystem`.** `isLinux` is local (nothing else reads it), `isWindows` tests `"Win"` alone (`"Windows"` contains it), the `navigator &&` guards are gone (`navigator.platform` is a string wherever the code runs), the two Internet Explorer functions return a boolean (the base returned `documentMode` itself). Evidence (measured): the 2 readers of `isInternetExplorer` (`HomeRecorder.js:642`, `PlanComponent.js:1980`) and the 18 of `isInternetExplorerOrLegacyEdge` (`ModelPreviewComponent`, `TextureChoiceComponent`, `FurnitureCatalogListPanel`, `ModelMaterialsComponent`, `HomeComponent3D` x6, `ColorButton` x2, `HomePane` x3, `PlanComponent` x3) are all boolean contexts (`if`, or `&&` inside an `if`); no core or worker code reads either. Cost if wrong: a caller that compared the number.
- **P3b-T2-3, `ZIPTools.getZIP`.** The base's `(url, synchronous, zipObserver)` is two overloads over one implementation; a boolean where the observer goes throws a `TypeError`; an observer with no `zipError` is no longer called (the base threw a `TypeError` from the request's callback: numbered as defect 644 at the plan's close, P3b-T8-1, and not a ruling). Evidence (measured): the 8 callers (`HomeRecorder.js:63, 447, 904, 963, 1018`, `ContentDigestManager.js:139`, `TextureManager.js:220`, `ModelLoader.js:108`) each pass an object observer with a `zipError` and, when they pass a flag, a boolean or `undefined` (`HomePieceOfFurniture3D.js:101, 500, 539` map the function form to `false`). One more narrowing: the flag is `synchronousOrObserver === true`, so a truthy non-boolean is asynchronous where the base took any truthy value as synchronous; no caller passes one, and the core types the flag `boolean`. The `isTransparentImage` loop looks for the two chunks with one helper (same answers, tested). Cost if wrong, for the two junk-input notes (a boolean where the observer goes, a truthy non-boolean flag): none reachable.
- **P3b-T2-4, the synchronous path (item 90).** Callers that pass `true` exist: `ModelLoader.js:108` (reached from `ModelMaterialsComponent.js:253`, `PlanComponent.js:6468`, `:6496`, `:6640`, `ModelPreviewComponent.js:579` and the `HomeComponent3D` wait flags) and `TextureManager.js:220`. In a document a synchronous `getZIP` of an archive not yet read always fails before `send`: Chromium 1243 throws `InvalidAccessError` when `responseType` is set on a synchronous request (the fidelity case measures it), and the base's outer `catch` reports it to `zipError` (`modelError`, `textureError`); base and branch behave alike, tested on the stub that now refuses it as the browser does. A cached archive is still served synchronously. What the base's bookkeeping does for a synchronous request that completes (`splice(-1, 1)` on the wrong request, no error for a failed one) can only happen in a worker, which no caller uses. Cost if wrong: none in a document.
- **P3b-T2-5, what stays JavaScript.** `LocalURLContent`, `BlobURLContent`, `LocalStorageURLContent` and `IndexedDBURLContent` stay in `URLContent.js` (declared in `src/recorder/local-contents.d.ts`) until plan 5 deletes the declaration; `URLContent.js` only loses the converted sections; `recorderworker.min.js` is the compiled project, then `URLContent.js`, then `HomeRecorder.js`. `URLContent.urlContents` and `.url` are public because that JavaScript reads them.
- **P3b-T2-6, the stubs.** `asyncXMLHttpRequest`, `navigator` and `document` (the page's `<script>` list read from `dev/index.html`) join the harness; each has a case in `tests/unit/support/stub-fidelity-cases.cjs`, run by `tests/unit/support/stub-fidelity.test.mjs` against the stub and by `tests/e2e/stub-fidelity.spec.ts` in Chromium, both against one `expected`. The first Chromium run corrected the stub's event order (the whole-body `progress` comes before `readystatechange 4` for a 200, none for a 404).
- **P3b-T2-7, the numbers** (measured after fix round 1). `npm test` 4 620 tests (4 585 before), coverage record 229 files (224 before, five joined; each at 100/100/100), `npm run e2e` 31 tests (25 before: the recorder probe, the port test and the four fidelity cases), `recorderworker.min.js` 33 404 bytes (34 244 before). No defect was found: no FORK.md section. Commit c314870 ends with a `Co-Authored-By` line naming Sonnet 5.5 by mistake (ruling P3b-X4: left as it is, as earlier such commits were).
- **P3b-T2-8, fix round 1.** The fourth fidelity case of the task (a synchronous request refuses `responseType`; the first three are `navigator` with `document`, the script list, and the asynchronous request, which P3b-T2-7 counts, and the task's report called this one the fourth too) and the ordering check of the whole-body progress before `readystatechange 4`; the synchronous stub is a mode of the existing one; the 404 fake of `ZipCallSites.test.mjs` answers an ArrayBuffer as the browser does; the Java line citations are corrected; `SimpleURLContent`, `HomeURLContent` and `OperatingSystem` are asserted in `loadWorker()`.

Rulings of Task 3 of plan 3b (`CoreTools`, `ColorTools`, `ImageTools` in the recorder project):

- **P3b-T3-1, the move and the figures** (measured). `sh3djs/src/CoreTools.js` is deleted; its three namespaces are `sh3djs/src/recorder/CoreTools.ts`, `ColorTools.ts` and `ImageTools.ts`, which ship in `recorderworker.min.js` (33 404 bytes before, 40 246 after fix round 1; 40 186 at f0185c6, 40 220 at 88e3377) and leave `sweethome3d.min.js` (2 063 284 before, 2 054 994 after). `loadWorker()` defines the three globals and the e2e probe of `smoke.spec.ts` checks them. `removeAccents` drops the marks with a loop on UTF-16 units: a regular expression of the range makes esbuild write raw non-ASCII bytes in the minified script (P3b-I). The helper types (`ResourceBundle`, `HashedKey`, `MapEntry`, `ObjectMap`, `Comparator`) are exported types of `namespace CoreTools`, not global ones. Cost if wrong: a global type of that name would merge silently with another project's; a worker script missing a namespace stops the recorder.
- **P3b-T3-2, members removed, and one that stays.** `intersection`, `loadJSON` (export and observer), `unavailableResources` as an export, the `normalize` fallback of `removeAccents` and `isCanvasWithAlpha` (inlined) have no caller (searched: `sh3djs/src`, `dev`, `tests`; comments only). The entries `putToMap` makes keep `getKey` and `getValue`: `PlanComponent.js:3735-3736` walks the wall areas with them. `removeFromMap` of an object key on a map that never held one answers `null` where the base read the length of `undefined`; no caller reaches it (`PlanComponent.js:4320-4323` and `:4602-4609` create `entries` before any remove). Cost if wrong: a plan with walls fails to paint (the entries), or a caller of a removed member throws.
- **P3b-T3-3, `format`: defects 622-624 and the kept differences (item 91).** Place holder forms present in the 22 localization files: `%s`, `%d`, `%%`, `%1$s` to `%4$s`, `%1$d`, `%2$d`, `%4$d` (and `%2$02d`, `%tc`, `%2$ d`, which no test formats); the forms callers format are `%s`, `%d`, `%%` and `%1$s` (`HomePane.js:2577`), `%08X` (`XMLWriter.ts:225`) and the recorder URL templates. Expected values are OpenJDK 21's, in the fixture. Java throws for a missing argument, a `%d` given a text, a lone `%` and an unknown conversion; the JS edition writes them as the base did. A sole `undefined` is no argument (the empty varargs of Java arrive so: `ResourceAction.js:152-153`, `UserPreferences.js:338`; `SwingTools.java:382-386`, `UserPreferences.java:494-495`); defect 623 is the empty text and `null` only. Cost if wrong: a text with `%%` or `%s` fetched without parameters would change (`Light power (%%):` printed `Light power (%):`); none ships today.
- **P3b-T3-4, the canvas.** A canvas with no 2D context throws a `TypeError` ("The canvas has no 2D context"); the base used the null and threw the same class of error. Cost if wrong: a browser that refuses a 2D context shows another message.
- **P3b-T3-5, the stubs.** The `canvas` stub (with `Image`) and `document.fonts` join the harness, each with a case in `stub-fidelity-cases.cjs` run in the unit suite and in Chromium. Chromium 1243's `document.fonts.check` answers true for an impossible family, so the OS lists are what the page gets there. Cost if wrong: a stub that differs from Chromium makes a unit test pass on a behaviour the browser lacks; the Chromium run of the same case catches it.
- **P3b-T3-6, the commits of the branch that fail a gate (ruling P3b-X6: not rewritten).** f0185c6 fails `npm run e2e` (the plan tests): it removed the entries' `getKey` and `getValue`, which `PlanComponent.js:3735-3736` calls whenever walls are painted, and its message says they had no caller. 88e3377 fails `npm test`'s exact coverage record check: it changed `CoreTools.ts` (413 to 406 lines) without the record, which arrived in 10408d7. The head of the branch passes every gate. Cost if wrong: a bisect through those two commits meets a failure that is not a regression.
- **P3b-T3-7, the coverage drop (`--allow-drop`, measured).** `CoreTools.ts` went from 413 to 406 covered lines and from 17 to 18 functions at 100 / 100 / 100: the rewritten `format` is shorter, `lengthOf` is gone and the entries' `getKey` and `getValue` were added back. Cost if wrong: a real loss of coverage would hide behind the allowance; the file is at 100 % in every kind.
- **P3b-T3-8, for Task 4 and Task 7.** `JSViewFactory.js:666-667` and `:1111-1112` pass `[image.width, image.height, reducedWidth, reducedHeight]` through `getLocalizedLabelText` and `getStringFromKey` into `format`'s array branch: Task 4 must keep that branch (only `URLContent.js`'s `writeBlob` was thought to use it). `tests/unit/load-order.test.mjs` plants `PlanComponent` as the later global of the logic bundle; Task 7 must pick another page file if it moves that one. Cost if wrong: the reduce-image prompt prints the array.

Rulings of Task 4 of plan 3b (the local contents; `URLContent.js` is gone):

- **P3b-T4-1, `LocalURLContent` is abstract for TypeScript** (`abstract class`, `abstract getBlob`, no `getStreamURL` of its own). The base's two methods threw `UnsupportedOperationError("LocalURLContent abstract class")` (`URLContent.js:55-67`); the compiled class has no such method, so a call on a bare `LocalURLContent` is a `TypeError`. Evidence that nothing makes one (searched: `sh3djs/src`, `dev`, `tests`): no `new LocalURLContent(`; the class is read by `instanceof` only (`DirectHomeRecorder.js:72-73, :99`, `IncrementalHomeRecorder.js:665-666`, `UserPreferences.js:2064`), and the three subclasses each define both methods. Cost if wrong: a host page that instantiated it and read the error.
- **P3b-T4-2, `fromImage` and a canvas that gives nothing.** A canvas with no 2D context, or whose `toBlob` gives `null` (Chromium: a canvas of no pixel, a case of the fidelity suite), made the base call `null` (`URLContent.js:313-321`, a `TypeError`); the TypeScript throws a `TypeError` of its own naming it, as `ImageTools` does for the context. Cost if wrong: the text of an error nobody reads.
- **P3b-T4-3, `msToBlob` is gone** (P3b-H): `canvas.msToBlob` is Internet Explorer's and legacy Edge's, below the floor of ES2020 (`runtime-floor.test.mjs`); TypeScript 5.9.3's `lib.dom.d.ts` declares no such member. Callers of `fromImage`: `JSViewFactory.js:639, :1037`.
- **P3b-T4-4, the message of a thrown value.** `ex.message` of the base is `LocalURLContent.errorMessage(ex)`: the message of an `Error`, the text of any other thrown value (the base gave `undefined`). `localStorage.setItem` and `IDBFactory.open` throw `DOMException`s, which are errors, so no browser reaches the second branch; a test throws a string to cover it. Cost if wrong: none a browser can show.
- **P3b-T4-5, `CoreTools.format` has no array branch; `getStringFromKey` keeps it** (P3b-T3-8). The only callers that pass an array are the ones that reach `getStringFromKey` through `UserPreferences.getLocalizedString(family, key, [a, b])` (`SweetHome3DJSApplication.js:429`, `JSViewFactory.js:666-667`, `:1111-1112` through `getLocalizedLabelText`), so it is there, as `getStringFromKey` reads one array as its parameters (an empty one as none, the others ignored). `format` itself is called with strings, numbers and bigints (every call of `CoreTools.format` in `sh3djs/src`, searched: `PlanController.ts`, `XMLWriter.ts`, `DirectHomeRecorder.js`, `IncrementalHomeRecorder.js`, `HomeRecorder.js`, `UserPreferences.js`, and `writeBlob`, which spreads its names; `dev` and the tests pass none). An array given to `format` is one value, written as JavaScript writes it. Cost if wrong: a host page that passed an array to `format`.
- **P3b-T4-6, two guards the browser never fails are gone** (P3b-H). (a) `databaseUpgradeNeeded`'s `if (!objectStoreNames.contains(store))` (`URLContent.js:150-154`, `:510-514`): `upgradeneeded` fires for a database that is new (no store) or opened with the next version only after `success` saw the store missing; if another tab made the store meanwhile the version is not raised again (no event) and if it raised the version further the open is a `VersionError` (the fidelity case); so the store is always missing there. (b) `request.readyState === XMLHttpRequest.DONE` in the `load` listener of `writeBlob` (`URLContent.js:216`): `load` fires once the state is DONE (the fidelity cases of the XMLHttpRequest show `readystatechange 4` before `load`). Cost if wrong: a `ConstraintError` or a skipped answer in a situation the browser does not produce.
- **P3b-T4-7, the status of the database errors is `undefined`.** The base passed `ev.target.errorCode` (`URLContent.js:157-159, :184-186, :517-519, :533-535`); an `IDBRequest` has no `errorCode` (the fidelity case: `'errorCode' in request` is false in Chromium), so the status was always `undefined`, which the TypeScript passes. Callers forward the status to their own observers (`DirectHomeRecorder.js:121, :238, :245`, `UserPreferences.js:1622-1625` compares it with -1, the status of a key with no record, which stays, `:1921`, `:2088`, `:2149`), and get the same `undefined` as before. A record with no key path and no key keeps the base's `storedResource["null"]` (`String(keyPathField)`), which the browser refuses with a `DataError` the code tells (the unit test and the fidelity case).
- **P3b-T4-8, `LocalStorageURLContent.getBlob` reports with `urlError`, as the base did** (`URLContent.js:420-431`): its `BlobObserver` type has `urlError`, `blobError` and a required `blobReady`; `getStreamURL` now listens to it (defect 627). The calls the base left unguarded where the type says required (`BlobURLContent.getBlob`'s `observer.blobReady`, `IndexedDBURLContent.getBlob`'s) stay unguarded, as the base; the guards the base wrote (`observer.blobReady !== undefined` in `LocalStorageURLContent.getBlob` and in the query of `IndexedDBURLContent`) stay. Cost if wrong: an observer without `blobReady` that the base tolerated in one place is tolerated in the same place.
- **P3b-T4-9, `HomeRecorder.js:649` still names `URLContent.js`.** The worker built when the page has no `#recorder-worker` element imports `URLContent.js` and `HomeRecorder.js` from the script folder; no such separate file is built (the page has `recorder-worker`, `dev/index.html:34`), so the branch was already unreachable in this repository. The file is P5's (`HomeRecorder.js`): carried there. The `// Requires URLContent.js` lines of the page files are deleted (as P3-T7-1 did for the converted files).
- **P3b-T4-10, the stubs and their fidelity** (P3b-F). New stubs, each with a case run in the unit suite and in Chromium: `blob` (Node's own `Blob`, `URL.createObjectURL` and `atob`, a `FileReader`), `indexedDB` (open, upgrade, version errors, object stores with a key path, transactions, `put`, `get`, `abort`, `deleteDatabase`), the `POST` of `asyncXMLHttpRequest` (answers by URL, a network error by URL), `toBlob` of the canvas stub. Five cases: the Blob and `FileReader`; the IndexedDB calls themselves; the local contents on localStorage and IndexedDB; the `POST` (404 and 204 of the dev server); `toBlob` and `fromImage`. What Chromium cannot be made to do from the editor's calls is a control of the stub, not a fidelity claim: `indexedDB.failNext` (an `error` event of an open, a `put` or a `get`) and `xhr.failures` (a network error: the page's Content-Security-Policy refuses any other origin). Cost if wrong: a stub that drifts, found by the next run of the cases.
- **P3b-T4-11, the figures** (measured after the last code edit). `recorderworker.min.js` is 40 246 bytes at ddc4554 and 39 303 now.
- **P3b-T4-12, the coverage drop of the record, 112 to 110 branches of `CoreTools.ts`** (`--allow-drop` of e54e868). Lines 407 to 417 and functions 18 to 19 rose (`formatList` and `substitute`); the two branches that left are the array operand of the removed array branch of `format` (`Array.isArray(args[0])` and its test of the length), which no code reaches now. Nothing else dropped. Cost if wrong: none; the record is exact and reads 110 of 110.
- **P3b-T4-13, class names are kept by the build (defect 628; controller ruling P3b-X7).** `bin/lib/build-dist.mjs` passes `--keep-names` to esbuild for the compiled projects' scripts (four when this ruling was made, five since Task 5 added `graphics2d.min.js`: `core.min.js`, `zip.min.js`, `graphics2d.min.js`, `recorderworker.min.js`, `sweethome3d.min.js`; the pass over `sweethome3d.min.js` covers the hand-written sources in it too), so a compiled class's `constructor.name` is its declared name; the hand-written page files keep their names anyway (top-level `function X` is a global). Bytes: +2 009, +382, +2 424 and +27 075. Readers of a function's or constructor's `.name`, all of `sh3djs/src` (page JavaScript, core, bridges) and `dev/` (searched: `constructor.name`, `.name ==`/`===` against a class name, `getPrototypeOf(...).constructor`): (1) `HomeRecorder.js:695-697`, the type names sent to the worker, which dispatches on them: right now; (2) `UserPreferences.js:971` (`selectableClass.name == "Room"`): right now (it was never true in the built page: Room's default text style now applies; callers `PlanComponent.js:2229, :3369, :3667`, `HomePane.js:1022, :1077`); (3) `bridges/Objects.ts:120` (`getClassName`: `__class` first, then `type.name`, used in error texts and the exporters, whose classes carry `__class`): right, and now also right for a class without one; (4) `bridges/Errors.ts:52`: the bridge's name is set by `errorClass` itself, right before and after; (4b) `HomeRecorder.js:699`, the Internet Explorer 11 fallback `constructor.toString().match(/function (\\w*)/)`: it would read the minified name with or without keep-names, and cannot run: only IE takes it, IE with contents never takes the worker path (`:641`), and with no contents the loop does not iterate; (5) `WizardController.ts`, `AbstractPhotoController.ts` and the other `.name` matches are data properties (`name` of a texture, a property, a category), not a function's. Helpers: `--keep-names` adds a pair of one-letter globals to each of the five scripts (measured: `re`/`c`, `b`/`F`, `a`/`r`, `z`/`o`, `Zt`/`C`), which the scripts call after loading and which esbuild picks for each file alone. Chosen: a build gate, not a wrapper (a wrapper would have to re-export every declared global of 2 MB of scripts and could change the load-order and chain checks): `bin/lib/global-names.mjs` (`sharedNameProblems`) is run by `bin/build` over the page's scripts (from `dev/index.html`) and the worker's two, and refuses a top-level name two of them declare, except the helper of tsc and `HomeRecorder` (declared by both scripts by design: the worker's script defines the class, and on the page `sweethome3d.min.js` declares the namespace `var HomeRecorder` and an IIFE adds `Type` to that function, which only works in that order; the same at 9114070; the gate also refuses an undeclared global of a helper's name, P3b-T8-2); `tests/unit/global-names.test.mjs` has a planted collision and reads the shipped scripts. Bytes unchanged. The gate: `tests/unit/class-names.test.mjs` reads the built bundles (the three light ones run, `sweethome3d.min.js` is checked by the keep-names helper call of each class of the logic project), so a compiled class that loses its name fails `npm test`.
- **P3b-T4-14, the `BlobURLContent` worker case is reached again, and the twin of 627 is kept.** With the names kept `HomeRecorder.js:786-787` runs for an imported texture or model (`JSViewFactory.js:637-639`, `:1035-1037`), as at 45e411d, not through the page's object URL (the e2e checks the names the page sends). `IndexedDBURLContent.getStreamURL` keeps the base's inner observer with `blobError` only (defect 627's text); `blobUrl as string` is a checked local (a `TypeError` that no `getBlob` makes, tested with an overridden `getBlob`). The fidelity runner delivers events for at most 1 000 rounds and then fails with the case's name.
- **P3b-T5-1, the project and the load order.** `graphics2d.js` becomes the graphics2d project (`tsconfig.graphics2d.json`, row `graphics2d` of `bin/lib/core-files.mjs`), which references `bridges` and `logic` (so `tsconfig.logic.json` is now composite with declarations); the script stays fourth in the page's chain, before `sweethome3d.min.js`, because nothing of it is used at load time (the page's load-order check passes). The project lists `src/core/types/sweethome3djs.d.ts` itself: an ambient declaration file is not carried by a referenced project's emitted declarations. Making `tsconfig.logic.json` composite needed no declaration-emit fix: no error, no export added, and `sweethome3d.min.js` is byte-identical (2 082 069 bytes) to the base's. Cost if wrong: a class of the logic project read at load by these four would fail the load-order check at once; none is.
- **P3b-T5-2, the canvas matrix follows the transform, the stubs follow the canvas specification.** The stub context (`browser-stubs.mjs`) records its calls and keeps the matrix by the canvas specification (a call with a non-finite argument changes nothing), `getComputedStyle`, `document.body` and `measureText` are new stubs, each with a fidelity case run in the unit suite and in Chromium (P3b-F). Chromium's trigonometry is not Java's: `rotate(pi/2)` gives `6.1e-17` where Java gives exactly 0, so the tests compare the canvas with `getTransform()` to nine places and the transform itself to the bit. Cost if wrong: a stub that disagrees with Chromium is found by the case of `tests/e2e/stub-fidelity.spec.ts`.
- **P3b-T5-3, the clip.** The page clips in one place (`PlanComponent.js:4562-4586`, measured: one `getClip`, one `clip`, one `setClip`; `clipRect` appears only in a comment, `:2454`): `previousClip = getClip()` (null), `clip(shape)`, a translate and a scale, `setTransform(previous)`, `setClip(previousClip)`. `getClip` after two `clip` calls returns the last shape as given, where OpenJDK 21 returns the intersection (`0 0 10 10` then `5 5 10 10` gives `5 5 5 5`) and in the current user space (after `translate(5, 5)` a clip of `0 0 10 10` reads `-5 -5 10 10`); the tests assert ours with Java's value cited. Cost if wrong: a caller that clips twice and reads the clip, or reads it after a transform, gets the shape unintersected; the page has none (carry item 92).
- **P3b-T5-4, the order of the action keys.** `getKeys` lists the keys in the order they were put. OpenJDK 21's `ArrayTable` does the same up to 8 keys and then lists them in a Hashtable's order (`[f, g, h, i, a, b, c, d, e]` for the keys a to i put in order; the fixture's sequence 6); the tests compare sets beyond 8 and assert ours. Its stated cause is the table's switch to a Hashtable above 8 entries, which the fixture shows. Cost if wrong: code that depends on the order of more than 8 keys; nothing in the page calls `getKeys` (`grep -n "getKeys()" sh3djs/src/*.js`: no hit; carry item 92).
- **P3b-T5-5, members removed, with the evidence.** `setComposite` and `setPaintMode` (P3b-H, no reference outside the file), `setBackground` (no call in `sh3djs/src`, `dev` or `tests`; the one hit is the word in a comment of `AbstractAction`), `clipRect` (a grep of `clipRect` and `["clipRect"]` over `sh3djs/src`, `dev` and `tests` finds only the comment `PlanComponent.js:2454`, so the scenario that called it went too), the `bgcolor` parameter of `drawImage` (the page's calls are `g2D.drawImage(image, 0, 0)` and `g.drawImage(image, x, y)`: `PlanComponent.js:2615`, `:6402`), the null path of `clip` (its one caller passes a shape), `Font.computedStyle` (only the constructor read it). `setPaint(null)` is ignored (the canvas ignores a null style). Cost if wrong: a call to a removed member is a TypeError at the call, found by the e2e plan tests.
- **P3b-T5-6, `AbstractAction` is typed by its use.** `actionPerformed` takes an optional event and throws `UnsupportedOperationError`, as the base did (asserted); `putValue("enabled", ...)` accepts a boolean only (an `Object` that is not a boolean is false, as Java's `Boolean` test), and the table is a `Map` so a key such as `toString` is a key and `getValue` of an absent key is null, Java's (defect 638; the base gave `undefined` or the inherited function once a first key was put). The listener methods take `PropertyChangeSupport.Listener`. Cost if wrong: none seen; `ResourceAction.js` and `HomePane.js:75` read the class through `call`, `Object.create` and `instanceof`, which the test runs.
- **P3b-T5-7, the figures.** Measured after the last code edit: see the task's report; `graphics2d.min.js` keeps the base's first 24 lines (sha256 `93811852830436c3dc4a7394ee3aa961cf4481771b02890d1a20a3e11d0611f3`) and the class names (defect 628's keep-names).
- **P3b-T5-8, the style of the lazy statics.** `Font` and `FontMetrics` keep their shared element and context in a `static readonly shared` holder, because the strict list refuses a static field that is not readonly. Cost if wrong: none.

Rulings of Task 6 of plan 3b (the view project and `ResourceAction`; `ResourceAction.js` is gone):

- **P3b-T6-1, the project and the load order.** `sh3djs/tsconfig.view.json` (row `view` of `bin/lib/core-files.mjs`: references bridges, zip, recorder, logic and graphics2d, which it reads the declarations of) lists `src/view/ResourceAction.ts`, and its compiled script `View.js` is the second part of `sweethome3d.min.js`: the compiled logic project, then the compiled view project, then the hand-written sources (`APPLICATION_SOURCES` without `ResourceAction.js`). Two projects share one script, so the table's `script` column is no longer unique (the harness keeps a list of compiled files per page script; `measure-page.mjs` one part per project); the load-order check has each view file as its own part (`transpiledParts`, P3b-G) between the logic project and `scene3d.js`. `ResourceAction` extends `AbstractAction` at load: `graphics2d.min.js` loads before `sweethome3d.min.js` (checked by the page's load-order check, which passes). Where it ran before: after `UserPreferences.js` and `TextureManager.js`, in the middle of the hand-written sources; it reads nothing of them at load. The `__extends` helper tsc writes is in both compiled parts: a `var`, minified as one script, so the global-names gate (`bin/lib/global-names.mjs`) sees one. Cost if wrong: a view file that reads at load a global of a hand-written file fails the load-order check at once; none does.
- **P3b-T6-2, the label rule is applied on every system.** Java strips a bracketed capital letter (`保存(S)` gives `保存`) for `zh`, `ja`, `ko` and `uk` on Mac OS X only (`SwingTools.java:389`, `OperatingSystem.isMacOSX() &&`); upstream's JavaScript has the condition commented out (`ResourceAction.js:154-155`), so the browser edition strips it everywhere: kept, asserted as the base. The fixture's program is Java's rule without that condition. The rule reads the language alone (the part of the default locale before the country), as Java's `Locale.getLanguage()`: defect 640 (`kok_IN` no longer matches `ko`). Cost if wrong: a user of the page on another system sees the letter Java's Mac edition hides.
- **P3b-T6-3, `getOptionalString` swallows every error.** Java catches the `IllegalArgumentException` of a missing key only (`ResourceAction.java:175`); the base's `catch (ex)` catches every error and gives null (`ResourceAction.js:137`), kept. Its cause: the JS edition has no checked exceptions, and `UserPreferences.getLocalizedString` throws a TypeError, not an `IllegalArgumentError`, for a resource class that is null or undefined (`resourceClass.__class`, `UserPreferences.js:333`): the base gave a nameless action there, where narrowing the catch would let the error out of the constructor. Defect 639 shows the cost of the catch-all (a TypeError of `getLocalizedLabelText` became a null name). Cost if wrong: a bug of a preferences class reads as a missing key.
- **P3b-T6-4, the shift of the arguments is gone.** The base moved `controller`, `controllerMethod` and `parameters` one place up when `enabled` was `undefined` (`ResourceAction.js:40-46`): a call `(preferences, class, prefix, undefined, controller, method)` meant `(…, controller, method, parameters)`. The two overloads (three arguments: disabled, no controller; or `enabled` and the optional controller arguments) cannot say it without a cast, and no call makes it: the 11 calls in `sh3djs/src` are `(…, true)` (10) and `(…, false, controller, method, parameters)` (`HomePane.js:519`); `dev/` and `tests/` have none. The three-argument call gives the same state in both (`enabled` false, no controller). Cost if wrong: a host page that passed `undefined` for `enabled` and a controller after it gets the controller in the right place now, where the base lost it.
- **P3b-T6-5, the listener's `resourceAction == null` branch is gone** (P3b-H, measured at 100 % branches: no test reaches it). `resourceAction` is a local assigned once to the new action and never null (`ResourceAction.js:55-66`); Java's listener holds a weak reference that the collector can clear (`ResourceAction.java:94-112`), which the JS edition does not have, so the action stays held by the preferences, as the base. Cost if wrong: none.
- **P3b-T6-6, constants.** `__extends` makes the class inherit `AbstractAction`'s constants: `ResourceAction.NAME` is now `"Name"`, where the base's `Object.create(AbstractAction.prototype)` left it `undefined`. Searched (`sh3djs/src`, `dev`, `tests`): no code reads `ResourceAction.NAME`, `.SMALL_ICON` or any other constant of `AbstractAction` through `ResourceAction`, so nothing can tell. `UNLOCALIZED_NAME` of Java has no reader in the JS edition and is not carried. Cost if wrong: none.
- **P3b-T6-7, members made private.** `readActionProperties`, `getOptionalString` (`@private` in the base), and the three fields `controller`, `controllerMethod` and `parameters` have no reader outside the class (searched `sh3djs/src`, `dev` and `tests` for each name, for `["name"]` and for an `action.controller` style read: only `HomePane`'s own `this.controller` and the catalogue's own `getOptionalString`). `HomePane.js:519` hands the controller and the method in through the constructor. Cost if wrong: a host page that read `action.controller` gets undefined.
- **P3b-T6-8, `getURL` and `actionPerformed`.** `getURL` gives null for no value (the base returned the value, null) and throws a TypeError for a value that is not a text, as the base's `url.indexOf` did; its callers are `HomePane.js:1762-1764` (tests the result for falsiness), `toolkit.js:1014`, `:1064` and `JSViewFactory.js` (a string concatenation, which prints "null" for no icon, as before). `actionPerformed` throws a TypeError naming the method when the controller has none or it is not a function (the base's TypeError said "reading 'apply'"); it returns the method's result, as the base. A call with no controller or no method throws `UnsupportedOperationError` through `AbstractAction`, as `ResourceAction.java:184-186`. Cost if wrong: the text of an error nobody reads.
- **P3b-T6-9, the types.** `resourceClass` is `string | ClassOf<Controller>`, the type of `UserPreferences.getLocalizedString`'s first parameter (the page's callers pass a family name or `HomePane`, a JavaScript function that holds `__class`; the page JavaScript is not type-checked); `ResourceAction.Target` is the controller the action calls by name (an index signature of unknown members, a type only); `actionPerformed(ev?: Event)` types the carry item 81's `{java.awt.event.ActionEvent}` of this file (item 81's other page JSDoc types wait for their files). `getLocalizedLabelText`'s `resourceParameters` goes to the preferences as one array (or one `undefined`), as the base (`ResourceAction.js:146`) and as P3b-T3-8 and P3b-T4-5 keep the array branch of `getStringFromKey`. Cost if wrong: none.
- **P3b-T6-10, item 84 and the stubs.** `Locales.getDefault()` is null for a three-letter browser language; `ResourceAction` now tolerates it (defect 639), what `UserPreferences` receives for its bundle lookup stays carried (item 84). The tests set `navigator.language` on the existing `navigator` stub, as `Locale.test.mjs` does for its own cases, and the real `UserPreferences.js` runs against the files of `sh3djs/resources/`: no stub is new, so no fidelity case is (P3b-F). The constructor of `UserPreferences` sets the default locale to its own language, so a test builds its preferences before it sets the locale. Cost if wrong: none.
- **P3b-T6-11, the figures** (measured after the last code edit). `sweethome3d.min.js` 2 082 069 to 2 082 334 bytes (the other five scripts are unchanged: 49 394, 24 360, 32 070, 9 722 and 41 875), `sh3djs/dist` 507 files, 8 754 406 to 8 754 671 bytes; 36 page `.js` files left, 47 689 lines; coverage record 241 files (240 before; `ResourceAction.ts` 100 / 100 / 100), `npm test` 4 752 tests, `npm run e2e` 43 tests (the probe of `smoke.spec.ts` for `ResourceAction`).

Rulings of Task 7 of plan 3b (`TextureManager` in the view project; `TextureManager.js` is gone):

- **P3b-T7-1, the project and the load order.** `sh3djs/src/view/TextureManager.ts` is the second file of `sh3djs/tsconfig.view.json`; the compiled view project is the second part of `sweethome3d.min.js` (P3b-T6-1), so the file moves from the middle of the hand-written sources (after `Label3D.js`, before `UserPreferences.js`) to before all of them. It reads at load nothing of them (its body runs when the singleton is asked), and its consumers load after it in both orders: `PlanComponent.js:427-428` asks for the error and wait images when it loads. The load-order check passes with the file as its own part (P3b-G); `bin/lib/build-dist.mjs`'s `APPLICATION_SOURCES` loses `TextureManager.js`. Cost if wrong: a hand-written file that read it before the old position would fail the load-order check at once; none does.
- **P3b-T7-2, the shapes of `loadTexture`; the angle is not read.** The base chose the shape by `synchronous === undefined` then `textureObserver === undefined` (`TextureManager.js:74-83`); the three overloads of the TypeScript (`(content, observer)`, `(content, synchronous, observer)`, `(content, angle, synchronous, observer)`) are resolved by the last argument present: the fourth is the observer and the third a flag (defect 643: the base lost the observer when the flag was undefined), else the second is the observer and the first the flag (defect 641: the base set it to false). `angle` is accepted and not read, as in the base (`:99`, `:131`: "angle is managed with appearance#setTextureTransform"): the cache holds one image per content URL, where Java keeps one texture per angle (`TextureManager.java:170-180`) and rotates the image; the 6 callers that pass one pass 0 (`HomePieceOfFurniture3D.js:500`, `:539`, `FurnitureTablePanel.js:455`, `:507`, `HomeComponent3D.js:2025`, `:2047`) or none. The flag of a loading is `=== true`, where the base tested truthiness: no caller passes another value (the flag arguments of the page are the booleans `waitTextureLoadingEnd`, `waitForLoading` and `PlanComponent.js:3220`'s `waitForTexture`, true only for paint modes no path reaches). Cost if wrong: a host page that passed a truthy non-boolean flag now loads asynchronously.
- **P3b-T7-3, an observer that is not an object is a `TypeError`** ("loadTexture needs an observer"), in the shapes of two and three arguments; the base called `textureUpdated` on it later (`TypeError` from the callback, or, for the angle that stood for the observer, nothing). The type system cannot say the shapes' junk, as `ZIPTools.getZIP` (P3b-T2-3). Evidence: the 22 `loadTexture` calls of `sh3djs/src` (11 files) pass an object literal or `this.getTextureObserver(...)`. Cost if wrong: the text and the moment of an error nobody reads.
- **P3b-T7-4, members.** Removed (P3b-H, controller ruling P3b-X10: a brief's listing is not a caller, as `Graphics2D.clipRect` in Task 5; grep of the name and of `["name"]` over `sh3djs/src`, `dev` and `tests`, comments and strings apart: no reader): `clear()` (Java's `TextureManager.java:93-103`; no caller in `sh3djs/src`, `dev` or `tests` but its own tests; the `if (observers)` guards of `textureLoaded` and `textureError` stay as the base has them (the one of `progression` went at the plan's close, P3b-T8-3: no route reaches its false path): an observer whose `textureUpdated` throws, in the `jar:` branch with the archive cached, sends zipReady's catch into `textureError` after the entry was deleted, and the guard skips it; a test pins it), `getRotatedTextureWidth`, `getRotatedTextureHeight` (Java's `TextureManager.java:378-399`, which the JavaScript edition rewrote with `Math.round` and the page never calls), the statics `instance`, `errorImage` and `waitImage` (the singleton is held by `private static readonly shared` since the style gate refuses a static that is not `readonly`; the two images are fields of the instance: the class has one instance and its constructor is private, so nothing can tell). Made private: `load`, `getColoredImage`, the two caches. Kept: `getErrorImage`/`getWaitImage` (11 files) and `isTextureTransparent` (`HomePieceOfFurniture3D.js:573`); the cache fields stay plain objects with the `in` test, as the base (`loadedTextureImages`, a URL such as `constructor` cannot be a content URL). The record's branches of the file fell from 75 (f0cfc6f) to 72 (ea9416b): the three fewer are false paths of guards that only the removed `clear()`'s tests reached, and no path a caller can take was dropped. Cost if wrong: a host page that called a removed member.
- **P3b-T7-5, a canvas with no 2D context** is a `TypeError` ("The canvas has no 2D context", as `ImageTools` and `Graphics2D`) from `getErrorImage` and `getWaitImage`, where the base read `fillStyle` of null. The browser gives a context for any new canvas; the test makes the canvas stub answer null. Cost if wrong: none.
- **P3b-T7-6, the flag of the transparency request is the base's, inverted (carry item 93).** `request.open("GET", url, synchronous || url.indexOf("app://") >= 0)` (`TextureManager.js:201`) hands `synchronous` to `open`'s third parameter, which is `async`: a texture loaded asynchronously makes a synchronous request (blocking the main thread for one file read, answered inside `send()`) and one loaded "synchronously" an asynchronous one; an `app://` URL (Cordova) an asynchronous one, where the comment says "always synchronized". Changing it moves the moment `textureLoaded` is called for every texture of the page (inside the image's load event today), which is a behaviour change and no defect against a reference: kept, asserted as the base (`the request of the transparency is the base's`), carried as item 93. Cost if wrong: the cost of item 93 when it is fixed (the observers are told one event later).
- **P3b-T7-7, a plain URL loaded "synchronously" still waits for the image's load event.** Only the `jar:` branch calls the loading listener at once when `synchronous` (`TextureManager.js:231-234`); the plain branch does so only when the browser already has the image (`:251-254`, its list of available images). Kept as the base, asserted (`defect 641`'s test shows the order). The `jar:` branch of an archive not yet read fails with `Can't load <archive>` when synchronous (`InvalidAccessError` of the synchronous request, P3b-T2-4), asserted. Cost if wrong: none for the page (no path loads a texture synchronously, defect 641).
- **P3b-T7-8, the missing entry and the observers' `this`.** A `jar:` entry that is not in the archive was a `TypeError` of `imageEntry.binary()` caught by the surrounding `try` and reported as `Can't load <archive>` (`:224-237`); the TypeScript tests `imageEntry == null` and reports the same text, outside the `try` (nothing in `entry()` throws: `ZipArchive.entry` is a map lookup); the `try` still covers the read of the entry (a CRC mismatch), `btoa` and the observers called inside it, as the base's. The observers are called as methods (`textureObserver.textureError(...)`, `observer.textureUpdated(...)`), so `this` is the observer: the pages' `textureError(){ return this.textureUpdated(errorImage) }` (`Wall3D.js:1411` and 8 more) keep working, asserted. Cost if wrong: none.
- **P3b-T7-9, the observers' types.** `TextureManager.TextureObserver` (three optional methods; `textureError(error: unknown)` as `urlError` gives the status, a number, where the loading gives a text), `TextureManager.TextureImage` (an `HTMLImageElement` with the `url` and `transparent` the loading adds, which `HTMLCanvas3D.js:931-982` and `ModelLoader.js:212-229` read and write) and `TextureManager.LoadingObserver` are types of a merged namespace (nothing is emitted). `isTextureTransparent` takes the image type, which any `HTMLImageElement` satisfies. Cost if wrong: none.
- **P3b-T7-10, stubs and fidelity cases (P3b-F).** Three stubs change, each with a case in `tests/unit/support/stub-fidelity-cases.cjs` that runs in the stub and in Chromium on one expectation (16 cases pass in both): the asynchronous `XMLHttpRequest` gives the text of the file as `response` and `responseText` for no response type (and "text"), and a synchronous request is answered inside `send()` with readystatechange 4, load and loadend (Chromium 1243: measured; the stub had never sent one); the `Image` has the list of available images (an image whose URL was loaded has its size at once when its `src` is set, its load event still comes later), loads a data URL of PNG bytes whatever its type, even none (`data:image;base64,` of the `jar:` path), refuses a data URL that is not an image, has `crossOrigin` and `removeEventListener`, and loads the URLs a test puts in `imageFiles` (the files a server would serve); the `blob` stub gives `btoa` (Node's own, as `atob`). The stub reads only the PNG signature and the IHDR: the browser also refuses a truncated PNG, which the stub loads. A status of 0 on `load` (a `file:` or `app:` URL) has no server in the e2e suite to measure: the test makes one request answer so and says it. Cost if wrong: a stub that drifts from the browser fails one of the two suites.
- **P3b-T7-11, the figures** (measured after the last code edit). `sweethome3d.min.js` 2 082 334 to 2 081 908 bytes (the other five scripts are unchanged: 49 394, 24 360, 32 070, 9 722 and 41 875), `sh3djs/dist` 507 files, 8 754 671 to 8 754 335 bytes; 35 page `.js` files left, 47 352 lines; `npm test` 4 778 tests; coverage record 242 files (`TextureManager.ts` 100 / 100 / 100); `npm run e2e` 46 tests (the probe of `smoke.spec.ts` for `TextureManager`, and the two cases of the stub fidelity).
- **P3b-T8-1, defect 644: an observer with no `zipError` (final review, Important 1).** The base called `zipObserver.zipError(...)` unguarded in three places (`URLContent.js:913`, `:920`, `:935`; only `urlError`'s call at `:939` tested it): a `ZIPTools.getZIP` of a 404, of data that is no archive or of a request that cannot be opened, with an observer that has only `zipReady`, threw a `TypeError` (measured on 9114070: `zipObserver.zipError is not a function` for the three), synchronously from the outer `catch` or uncaught from the request's listener. Head tells nobody. Ruled the way 626 and 642 were: keep head's behaviour and number it, because the documented observer (`{zipReady, zipError, progression}`) treats every other callback as optional (`progression` is tested at `:928`, `zipError` at `:939`), all 8 callers give a `zipError`, and a `TypeError` thrown out of an XHR listener helps no caller. Cost if wrong: an observer that wants the error and forgot `zipError` is told nothing, as for an URL that cannot be made. FORK row and section 644; the test of `ZIPTools.test.mjs` replaces P3b-T2-3's.
- **P3b-T8-2, the gate of implicit globals (final review, Important 2; controller ruling P3b-X12).** `bin/lib/global-names.mjs` gains `implicitGlobalProblems(scripts, scope)`, run by `bin/build` after the declaration check over the page's scripts (the five `lib/` ones and `main.js`, read from `dev/index.html`) and over the worker's two: a script that reads or writes, as an identifier no scope around the use declares (`freeIdentifiers`: the TypeScript parser the repo already uses, with the scopes of functions, blocks, loops and `catch`; `var` hoisted), a name that another script of the scope was given as a `--keep-names` helper (`keepNamesHelpers`: the `var X=Object.defineProperty;var Y=(` pair at the top of a compiled script) is refused, naming both scripts. A project global that a later script reads (`Room`, `Wall`) is not refused: only the helpers are names no source declares, and they are what esbuild picks for one script alone. Planted case (`tests/unit/global-names.test.mjs`): one script with the pair `i`/`o`, another with `function(){i=0}`, refused; the same name declared by its own script, a property, a parameter and a local is not. The shipped scripts pass: today no helper name (`re c b F a r z o Zt C`) is read or written free by another script. What the tree has: page JavaScript writes eight undeclared globals (`i`, `item`, `listener`, `component3D`, `navigationPanelDiv`, `addedGeometry`, `removedGeometry`, `defaultLocaleLanguageAndCountry`), of which only `i` (`HomePane.setTransferEnabled`) has a helper's length; none equals a helper today, so none is fixed here (page JavaScript, edited only to rename; they are upstream's bugs, carried with item 77 to P4 and P5). If a rebuild gave a script's helper the name `i`, `bin/build` now stops naming both scripts. The helper of tsc `SHARED_HELPERS` is trimmed to `__extends`, the one that occurs. Bytes unchanged (a gate, no emitted change). Cost if wrong: a helper pair esbuild writes in another shape (not at the top of a line) is not seen; the class-names test would then fail on the built bundles.
- **P3b-T8-3, the other fixes of the final review.** The allowance comment for `HomeRecorder` (in `build-dist.mjs` and the test) says why it is declared twice (the worker's script defines the class; on the page `sweethome3d.min.js` declares the namespace and an IIFE adds `Type` to it, in that order, as at 9114070), not "one source file in two scripts". Six wrong JS citations of `ResourceAction.test.mjs` corrected against `9915b72:sh3djs/src/ResourceAction.js` (`getURL` 178-184, `actionPerformed` 192-198 and `controller[...]` 194, the `getLocalizedString` call 152, `getOptionalString` 127-140, the null `language.indexOf` 153-155). The stale `// Requires` lines of the converted files deleted (`toolkit.js` `ResourceAction.js`; `Ground3D.js`, `Room3D.js`, `Wall3D.js` `TextureManager.js`). `TextureManager`'s `progression` guard `if (observers)` removed: re-traced, `load()` reports `progression(0)` at once, after the list was made, and `progression(1)` in the image's load listener, which an error removes together with its own, before `textureLoaded` and `textureError`, the only two that delete the list (V8's block counting cannot see an `if` with no `else`, so the 100 % did not prove it); the guards of those two stay (reachable, Task 7 fix round 2). Comments and one dead branch; the dist changes by the guard only (bytes in the close's figures).
- **P3b-T8-4, three `AbstractAction` constants removed (final review, Minor 2).** `ACTION_COMMAND_KEY`, `DISPLAYED_MNEMONIC_INDEX_KEY` and `LARGE_ICON_KEY` (zero identifier uses over `sh3djs/src`, `dev/` and `tests/`, measured, `["name"]` too): removed under P3b-H and P3b-X10 ("a brief's listing is not a caller"), as `clear()` and `clipRect` were, so Tasks 5 and 7 answer the question one way. The fixture keeps Java's eleven rows; the test asserts the eight kept and that the three are gone. Cost if wrong: a host page that reads one gets `undefined`; none in the repo.
- **P3b-T8-5, the base's values re-measured (final review, Minor 3).** The "before" values of defects 622 to 624 were run on 9114070's `CoreTools.js` in Node: 624's `format("%s %08X", "a", 255)` printed `a 0000000A` (the base's `%08X` branch calls `"a".toString(16)`), not `a 00000NAN`; `00000NAN` is what the converted code prints for `%08X` of `"a"`. FORK corrected; its other base values (622, 623, `000000FF 255`, `0000000100000001`) were right.
- **P3b-T8-6, FORK structure.** Defects 622 to 624 have their own section (`### CoreTools, ColorTools, ImageTools`), out of plan 3's `### LengthUnit`; the sections of Tasks 5, 6 and 7 are `###` like every defect section around them; 628 and P3b-T4-13 say five scripts are built with `--keep-names` (`core`, `zip`, `graphics2d`, `recorderworker`, `sweethome3d`, counted from `build-dist.mjs`) and that `sweethome3d.min.js`'s pass covers the hand-written sources too; P3b-T4-13's helper names were `Zt`/`A`, measured `Zt`/`C`.
- **P3b-T8-7, the close** (figures measured after the last code edit, commit 0a7006f and the documents after it). Base (9114070) to the close: `npm test` 4 570 to 4 782 tests; coverage record 224 to 242 files, each of the 18 new at 100 / 100 / 100 with nothing set aside, and the strict list 224 to 242; `npm run e2e` 24 to 46 tests; `sh3djs/dist` 507 files, 8 748 830 to 8 754 095 bytes: `core.min.js` 47 385 to 49 394 (keep-names), `zip.min.js` 23 978 to 24 360 (keep-names), `triangulator.min.js` 32 070 (unchanged), `graphics2d.min.js` 10 317 to 9 581, `recorderworker.min.js` 34 244 to 41 875 (`CoreTools` came in, the local contents are TypeScript, keep-names) and `sweethome3d.min.js` 2 085 920 to 2 081 899; page `.js` files 40 to 35 (the five leaves; 50 428 to 47 348 lines). Defects 622-644 (23), rulings P3b-X1 to X12, P3b-A to P3b-J and P3b-T1-1 to P3b-T8-8. `docs/PAGE-WAVE.md` regenerated at the close (it measured the old bundle layout: `bin/lib/measure-page.mjs` built the page's `recorderworker.min.js` without `HomeRecorder.js`, so the editor did not load in its unminified copy; it now appends `RECORDER_WORKER_SOURCES` as `build-dist.mjs` does). Carry list: item 82 closed (Task 1), 77 left with `Triangulator` (plan 3c) and `HomeRecorder.js` (P5), 78 open for the logic project only, 81 and 84 narrowed, items 89-93 opened by Tasks 2, 3, 5 and 7. P3b-X1's question was answered (2026-12-14: the Java3D 1.6.2 jars were fetched once into a git-ignored folder, `Triangulator` gets plan 3c). The final review (opus, 9114070..7af37e1, 24 commits) found 0 Critical, 2 Important (defect 644, the gate of implicit globals) and 5 Minor, which with the carried minors are P3b-T8-1 to P3b-T8-6; in Chromium on the built bundles of both commits it found the plan view equal but for defect 628's room text style (945 pixels, all in two rooms' name and area), the 3D view 0 pixels apart, a home saved through the worker and opened again byte-identical in `Home.xml`, and all 159 actions equal in three locales: that base-against-head check on the built dist is kept as a step of each later plan's close.
- **P3b-T8-8, trailers.** Six commits of this plan end with a `Co-Authored-By` line naming Sonnet 5.5, written by the implementers (c314870, c3f4293, 88e3377, 10408d7, 287d8b1, 571e23b: rulings P3b-X4 and P3b-X5, never amended, recorded in each merge message); every other commit of the plan ends with the line of the plan's Global Constraints. Cost if wrong: six trailers differ from the repository owner's rule, documented here and in the merge commits.


## The page-code wave, plan 3c

Plan: `docs/superpowers/plans/2026-12-14-page-code-wave-plan-3c.md`. It converts `Triangulator.js` into strict TypeScript in a project of its own (`triangulator`, shipped as `triangulator.min.js`), with its outputs pinned to Java3D 1.6.2's, closes the four leftovers of plan 3b and item 78 (the logic project's load-order check per file). Inherited rulings: P1-A to P1-F, P2-A to P2-D, P3-A to P3-J, P3b-A to P3b-J. The plan's rulings, each with its cost if wrong, are in the plan's "Rulings made writing this plan": P3c-A (the name `Triangulator` and its nested classes), P3c-B (the project), P3c-C (the harness of the oracle), P3c-D (the corpus), P3c-E (the oracles), P3c-F (the parked leftovers of plan 3b) and P3c-G (item 78).

- **P3c-T1-1, the base.** Plan 3c starts from `main` at 0c651a6 (`docs: the page-code wave, plan 3c ...`, the commit that adds the plan, after plan 3b's close). Cost if wrong: none (a reference).
- **P3c-T1-2, the leftovers of plan 3b (P3c-F; controller ruling P3c-X1).** (1) `bin/lib/build-dist.mjs` no longer leaves the dev page's `main.js` out of the declaration check: a planted top-level `function c(){}` in `dev/main.js` (`c` is a keep-names helper of `core.min.js`) passed `bin/build` at 0c651a6 and is refused now (`main.js declares the top-level name c, which core.min.js declares too`); `tests/unit/global-names.test.mjs` checks `main.js` with the shipped scripts and plants the same case. (2) `AbstractAction.ts`'s doc comment of `SMALL_ICON` named the removed `LARGE_ICON_KEY`: reworded to name no removed constant (the constant is not restored). (3) FORK's row 644 said every other notification tests its method: `zipReady` does not (it is required, and called untested from the cache and from the request's callback), so the row says so and `ZIPTools.test.mjs` has a case that pins it. (4) P3b-T7-11's `sweethome3d.min.js` figure: 7af37e1's file is 2 081 908 bytes (`git show 7af37e1:sh3djs/dist/lib/sweethome3d.min.js | wc -c`), not 2 081 998. Cost if wrong: none.
- **P3c-T2-1, the logic project's parts (item 78, P3c-G).** `lib/sweethome3d.min.js` in `BUNDLE_PARTS` (`bin/lib/build-dist.mjs`) now starts with one part per file of the logic project (`transpiledParts`, ES5, no module, named by the file's path), then the view project's files, then the page files, where it had one part, the compiled script as a whole. A planted pair (`Early.ts` reading at load `LogicLater.y`, listed before `Later.ts`) passes the build at the base (`tests/unit/load-order.test.mjs` exits 0) and is refused now: `sh3djs/src/logic/Early.ts:2: LogicLater is used while loading but sh3djs/src/logic/Later.ts defines it later in the bundle`; the same case with a page file (`class Early extends PlanComponent`, `src/PlanComponent.js` loads later) names `sh3djs/src/logic/Early.ts` and `src/PlanComponent.js`; a logic file reading a bridge in a page that loads `core.min.js` last is refused too. Today's order passes with no false positive: the checker needed no change (item 77 (d)'s cases do not occur in the 176 files), so no file is excluded. Cost if wrong: a file whose own transpile differs from its place in tsc's program (a helper tsc hoists once for the script, `__extends`, is defined in each part by its own transpile, so it never reads one defined later).
- **P3c-T2-2, the order of the parts is the script's order (derived, not assumed).** The logic project is compiled with `outFile`, where tsc writes the files in its program's order: the config's `files` order, except that a `/// <reference>` or an import is read first. `listedOrderProblems` (`bin/lib/load-order.mjs`, called for every project's files by `sourceFiles` in `build-dist.mjs`) reads each file with `ts.preProcessFile` and stops the build when one holds a reference path, a type or lib reference or an import (`<file>: <directive> would make tsc write it in another place than the project's list, which the load-order check follows`); with none, `projectFiles` order (the config's `files`) is the script's order. Measured: none of the 6 projects' files has one today (a unit test asserts it over the real projects), and a planted `/// <reference path="Later.ts" />` is refused. No list is hard-coded. Cost if wrong: a directive tsc honours that the scan does not see (an `import =`: covered by `importedFiles`); the fall-back is the build's own load.
- **P3c-T2-3, build time.** `time bin/build`, three runs each, the same machine: before 10 816, 11 089 and 10 612 ms (median 10 816); after the first version, 14 094, 13 836 and 14 164 ms (median 14 094, +30 %: the worker's chain asked `BUNDLE_PARTS` for every other script a second time, so the 176 files were transpiled twice); after each script's parts are made once (`BUNDLE_PARTS` memoises its builders), 11 782, 11 796 and 11 891 ms (median 11 796, +9 %). Cost if wrong: about a second of build time.
- **P3c-T2-4, item 78 closed.** Every project of the table (`bridges`, `zip`, `recorder`, `logic`, `graphics2d`, `view`) is checked one file per part; the carry list's item 78 says so. The `sweethome3d.min.js` of `sh3djs/dist` is unchanged byte for byte by this task (it changes the check, not the output).
- **P3c-T3-1, the corpus and its sizes (P3c-D).** 57 hand cases (`tests/unit/fixtures/page/triangulator/hand-cases.txt`: the shapes of the plan, 6 that GeometryInfo refuses, texture and normal indices, NaN and Infinity coordinates, and 7 found by the coverage search below), 1 570 real ones (`real-cases.txt`) and 6 000 random ones (`RANDOM_SEED` 20261214 of `tests/unit/support/triangulator-corpus.mjs`, whose inputs are not committed; by kind: blob 1 060, tilted 891, multi 651, sliver 623, star 587, walk 575, pinch 498, rectilinear 487, comb 353, spiral 275). The real ones are what `GeometryInfo3D` handed `Triangulator` in Chromium, through a scratch script that wraps `Triangulator.prototype.triangulate` on the dev page: the e2e fixture home (one room, 4 walls, the ground), the 100 pieces of the default catalogue added to the home (850 OBJ calls), and rooms (stars, L, U, combs, blobs, collinear points, a bow tie), walls (polygons of 3 to 8 sides, arcs, slopes, 20 doors and windows with the default rectangular cut-out) and polylines (open, closed, curved, arrows) built through the model's API (kinds: ground 4, room 89, wall-horizontal 319, wall-top 279, polyline 13, obj 826 after de-duplication, wall-surround 40). The 40 `wall-surround` cases are the other caller the plan names, `Wall3D.js:1100` (`createGeometriesSurroundingDoorOrWindow`: the face of a wall around a door or window whose cut-out is not the default rectangle, its area passed as several strips): the five catalogue pieces with such a cut-out (Round window, Half round window, Fixed triangle window, Round door frame, Rounded door) placed in walls of two thicknesses and heights, captured after their models loaded (the first capture, with plain furniture instead of `HomeDoorOrWindow`, took that path for none, which is why the earlier 20 doors and windows, rectangular, gave no such polygon); 4 to 57 vertices, 1 to 4 strips, curved and near-collinear. Each OBJ call keeps its first 4 strips only (850 calls: about 3 300 of the catalogue's polygon faces, which number tens of thousands, hotWaterRadiator 6 628 and toiletUnit 2 438 among them; a de-duplication by face shape would cover the rest at a similar size: not done, size-driven) and its vertices are renumbered to the ones used (a call restricted that way is a call of the same kind; the whole of them would be 3 MB), the other kinds are whole. The default catalogue has no DAE model and `Max3DSLoader.js` passes no POLYGON_ARRAY, so `DAELoader.js:800` is not exercised by a real case (it calls the same `GeometryInfo3D`, by the same code path as `OBJLoader.js:1058`). The fixtures total 1.04 MB (inputs 0.60 MB, Java's answers 0.40 MB with the full answer of every hand and real case and a 16-digit sha256 of each random one, the divergences 0.03 MB). Cost if wrong: a polygon of a model that nobody captured; the coverage gate below finds the branches it would reach.
- **P3c-T3-2, the Java side (P3c-C).** The program is in the `#` lines of `java-output.txt` (its header says how to re-print): `GeometryInfo(POLYGON_ARRAY)`, `setCoordinates(float[])`, `setCoordinateIndices`, `setStripCounts` (not called for a case without strips, `-`) and, for a case that has them, `setTextureCoordinateParams(1, 2)`, `setTextureCoordinates`, `setTextureCoordinateIndices`, `setNormals`, `setNormalIndices`, then `indexify()` and `new Triangulator().triangulate(gi)` (the deprecated public constructor, which is what Java3D's own `GeometryInfo.convertToIndexedTriangles` does), printing `getCoordinateIndices()` and the texture and normal indices. **What GeometryInfo does to the numbering: nothing.** Read from `j3dutils.jar Triangulator.triangulate`: it checks the primitive, calls `GeometryInfo.indexify()` (`indexify(false)`, which only runs `checkForBadData` on indexed data and does not compact) and takes `getCoordinates()` and `getCoordinateIndices()`; the program prints `REMAPPED:` when the indices after `indexify()` differ from the ones given, and no case of the 7 627 did, so no mapping back is needed (the fixture tool refuses one). What `GeometryInfo` does before the triangulator is `checkForBadData`: it throws `IllegalArgumentException` for a missing or inconsistent strip count (`StripCounts inconsistent with primitive`, `stripCounts sum inconsistent with number of vertices.`) and `ArrayIndexOutOfBoundsException` for an index outside the vertices; those 6 hand cases expect Java3D's exception and the JavaScript, which checks nothing (`GeometryInfo3D` neither), returns a result or a `TypeError`; Java3D's `Triangulator` alone cannot be reached with such input (`triangulate` calls `indexify`, whose `checkForBadData` throws first), and no page caller can produce one (every POLYGON_ARRAY caller sets strip counts that match its indices). **Disposition (Task 4):** these 6 stay as they are in the TypeScript (no check added, ruling kept under P3c-E: the cost is that a malformed call, which no caller makes, returns a result or a `TypeError` where Java3D throws), and the table keeps its `geometry-info` rows as the record. The messages Java3D prints on `System.out` (`***** polygon with only one vertex?! *****`, `... only two vertices ...`, `j3dutils.jar Simple.simpleFace`) are kept in the fixture (`OUT:`) and the test names them; the JavaScript prints nothing. Java3D reads the coordinates as `float`: each is printed with the fewest digits that read back as the same float, and Java prints a CRC32 of the bits it read, which the test recomputes (no case is misread). `EARS_SEQUENCE` is `new Triangulator()`'s order (the heap's sorted and random orders are off), the JavaScript's too. Cost if wrong: a difference that is GeometryInfo's read as the Triangulator's; the 6 hand cases that are, are labelled `geometry-info`.
- **P3c-T3-3, the time limit.** Each case runs through `vm.Script.runInContext` with `timeout` 20 s (`tests/unit/support/triangulator-run.mjs`), which interrupts a loop that does not end and reports `!TIMEOUT`, a result the test refuses by name. No case, hand, real, random or coverage-search (over 5 million more, grid polygons with repeated vertices), ever came near it; the whole corpus runs in 3.3 s, so the bound costs nothing. Java's program has the same bound (a thread, 20 s) and none hit it. Cost if wrong: none.
- **P3c-T3-4, the divergences: 89 cases, three causes, each found by making that one change in a scratch copy of `Triangulator.js` (the diff is kept apart, not committed) and seeing the cases listed under it become Java3D's.** The table is `js-divergences.txt` (id, cause, the JavaScript's value; Java3D's is in `java-output.txt` under the same id, in full), asserted by the test: a case not in it must equal Java3D's, a case in it must equal the table's value and differ from Java3D's. **Real cases: none diverge** (1 570 of 1 570 equal Java3D's, the rooms, walls, ground, polylines, OBJ models and the wall surrounds of the catalogue), so today's rendering is Java3D's on every polygon the page gave it; the divergences are in hand and random cases only. (a) `geometry-info` (6, hand): see P3c-T3-2. (b) `float-arithmetic` (69 random, mostly the tilted planes): Java3D computes in `float` (`javax.vecmath.Point2f`, `Vector3f`, `Matrix4f`) and the JavaScript in double or with gl-matrix's single rounding: `Basic.det2D` (`fsub`, `fmul`, `fadd`, then `f2d`: `Triangulator.det2D`), `Numerics.baseLength` and `sideLength`, `Basic.lengthL2` (the sum of squares in float, then `Math.sqrt`), `Basic.dotProduct`, `dotProduct2D`, `vectorProduct` (each product rounded), `divScalar` (`d2f(x / d)`, where the JavaScript multiplies by `1 / d`), `Matrix4f.transform(Point3f, Point3f)` (float products and sums), `vectorSub2D`, and the midpoint of `Desperate.foundSplit` (`vectorAdd2D`, then `multScalar2D(0.5)`). The tilted planes show it most (the projection's basis), the 2D determinants everywhere else. (c) `zero-undefined` (14 random: pinch 11, multi 3): `Triangulator.prototype.handleDegeneracies` (and `checkArea`, never reached) reads `this.ZERO`, which is `undefined` (the constant is `Triangulator.ZERO`), so `area1 <= this.ZERO` is false, `-this.ZERO` is NaN and the function always returns false where `j3dutils.jar Degenerate.handleDegeneracies` compares the areas with 1.0E-8 (`Numerics.le` and `ge`) and can return true. With the three changes together (the float arithmetic as Java's, the midpoint's, `Triangulator.ZERO`), all 7 627 cases but the 6 of (a) agree with Java3D: the proof that there is no fourth cause in the corpus (`task-3-float-experiment.patch`, kept in the task folder, reproduces it: applied with `git apply`, it leaves exactly those 6). **The comparisons stay Java3D's:** `Numerics.gt`, `ge`, `lt` and `le` compile to `dcmpg` (`j3dutils.jar Numerics`), so with a NaN `gt` and `ge` are true and `lt` and `le` false; `d > ZERO` in `determineNormal` is wrong for NaN (the two NaN and Infinity hexagons then throw a `TypeError`), `!(d <= ZERO)` is Java3D's, as the base file writes it, and the float conversion must keep that form (and `!(x <= -ZERO)` for `ge`). A fifth point for Task 4: `recSpikeAngle` assigns `ori` without declaring it (`ori = this.orientation(...)` in its last branch), an implicit global that strict TypeScript refuses. Cost if wrong: a cause mis-attributed; Task 4 re-derives each from its defect's failing test.
- **P3c-T3-5, coverage of `Triangulator.js` by the unit run (Step 3; measured with c8 over `sh3djs/src/Triangulator.js` alone, not recorded: 99 functions, 515 branches).** 89 of 99 functions and 505 of 515 branches are reached by the corpus plus seven hand cases found by a coverage search (an instrumented copy: 3.1 million exhaustive polygons of 4 or 5 points of a 3 x 3 grid, up to 6 vertices, with repeated vertices; about 2.4 million random grid polygons with spikes and repeated indices, 1.2 million of them with near-collinear floats). What remains, each with why no input reaches it, which Task 4 needs to remove it (or to cover it once a defect changes it): (1) **dead, no caller in the JavaScript**: `rotateLinks` (290; Java3D's only caller is `Bridge`, which runs for faces with contours only: `new Triangulator().triangulate(gi)` reads no contour counts), `inPointsList` (398; Java3D's has no caller either), `freeNoHash` (1346; none), `min3` (495), `sideLength` (505), `max3` (489; only `getRatio` calls it) and `getRatio` (717; Java3D calls `Numerics.getRatio` only when `earsSorted`, which `new Triangulator()` never sets: `EarClip` and `Desperate.handleCrossOver`, `Triangulator.<init>` sets both ear orders false after its field initialisers), so these are dead in Java3D's default configuration too; (2) **reached only through a contour (a hole), which `GeometryInfo3D` never passes** (`setContourCounts` is a TODO stub there): `checkBottleNeck` (1910), `checkArea` (1876), `isPointInTriangle` (631), the branches `++this.identCntr` (679) and `identCntr >= 4` (1444): `noHashEdgeIntersectionExists` has one caller, `foundSplit`, which passes `i5 = -1`, and `identCntr` counts only an endpoint equal to `i5` (Java3D's other callers are in `Bridge`); `projectFace`'s multi-loop branch (903): `triangulate` always calls `projectFace(j, j + 1)`; (3) **unreachable by construction**: `letsHope` returns true on every path (152: the `return` on false; Java3D's bytecode also returns 1 on every path), `preProcessList`'s `tInd2 === this.loops[i1]` (196: the loop runs while `tInd2 !== tInd`, `tInd` being `this.loops[i1]` when it started, and `this.loops[i1]` changes only inside that branch), `storePoint`'s `this.points === null` (403: `initPoints` assigns an array before any `storePoint`); (4) **made unreachable by the `this.ZERO` defect, reached once it is fixed**: the right operand of `area1 <= this.ZERO && area2 <= this.ZERO`, its `return false` and the final `return true` of `handleDegeneracies` (1531, 1535): the 14 `zero-undefined` cases take them in Java3D's version; (5) **not reached, not proven unreachable**: `clipEar`'s `deleteReflexVertex(ind1)` in the `i1 === i3` case (the `if` at 1267, line 1268; the `else if` at 1269 is reached by 259 corpus cases). By `isConvexAngle` (602-609) with `i1 === i3`, `angle1 = isConvexAngle(i0, i1, i3)` is at least 0 only when `i0 === i1` too (`j === k` returns -1 unless `i === j`), so the arm needs three consecutive nodes on one point with `ind1` stored reflex. Searches that did not reach it: the 3.1 million exhaustive and 2.4 million random polygons above, 769 000 random spike polygons of the review, and 6.6 million grid polygons with repeated points (a third of the vertices repeating one of the two before). Task 4 searches for that condition after the float fix and, failing that, removes the branch with Java3D's bytecode cited, or covers it with a case found then. (`angle()`'s last branch, 891, is reached: `h-cov-angle-last-branch`, 8 vertices of mixed scales found by the review; the cross product in `windingNumber` is below -1e-8 while both `atan2`s round to one value after `+ 2 * Math.PI`; Java3D and the JavaScript agree on it.) Cost if wrong: a branch kept that nothing reaches, or one removed that a polygon reaches: the corpus and its search are the evidence for the first, Java3D's bytecode for the second.
- **P3c-T3-6, time added to `npm test`.** The corpus costs about 3.5 s in the test run (7 627 cases; the JavaScript is read as it is, nothing is compiled): the suite stays far inside its budget. Cost if wrong: none.
- **P3c-T4-1, the order of the commits: the float arithmetic first, in the JavaScript, then the conversion.** The defects were fixed in `Triangulator.js` before it moved (`page: Triangulator works in float as Java3D does (P3c-T4, defects 648-656)`), so the corpus test that is the oracle ran unchanged on the base, on the fixed JavaScript and on the TypeScript; the nine float places are one commit because a partial fix makes cases that agree with Java3D differ (every one of the 69 random cases needs at least one of four places). Defects 645-647 (`this.ZERO` read from the prototype's instance where it is `Triangulator.ZERO`, so the zero guards of `handleDegeneracies` and `checkArea` compared with `undefined`; `aera` for `area`, and `currIndex`, written as globals) are earlier commits; defect 657 (the bounding box's NaN) came in the fix round. Numbering 645-657; the conversion itself adds none.
- **P3c-T4-2, `ori` is not a leak (controller's suspicion, tested).** `var ori` in `recSpikeAngle` is hoisted inside its function, so it is no global; the test of defects 646 and 647 compares the page's global names before and after the whole corpus.
- **P3c-T4-3, the float places and how each was proved.** Each place's expected value is Java3D's, by the bytecode of `j3dutils.jar` (`javap -c`: `Basic.det2D`, `lengthL2`, `dotProduct`, `dotProduct2D`, `vectorProduct`, `vectorSub2D`, `vectorAdd2D` round every operation, `divScalar` and `multScalar2D` compute in double and round, `Numerics.baseLength` subtracts in float, `Matrix4f.transform` rounds each product and sum, translation added last). Defect 649 is one defect for two sites and four `Basic` operations: the test can only put the four operations back together (the 34 cases need them jointly), and both sites compute the one plane basis. Places in corpus cases (det 13 cases, plane 34, projection 41, midpoint 5) are proved by putting the base's arithmetic of that place back and seeing the ids differ; the others (baseLength, the dot products of `isConvexAngle` and `recSpikeAngle`, `angle`, the normal of a four-vertex polygon) are in no case of the 7 627: their tests give inputs found by searching for ones where double and float differ and Java3D's value printed by reflection on its own methods. The `NaN` comparisons of `Numerics` (`gt`/`ge` use `dcmpg`) already match the JavaScript's `!(a <= b)`: no defect; `BBox.pntInBBox` and `BBoxOverlap` return false early on `<` and `>`, so a NaN is inside: the base answered false (defect 657, latent: a 200 000-polygon search with overflowing and infinite coordinates found no changed triangulation).
- **P3c-T4-4, the open arm of `clipEar` (`deleteReflexVertex(ind1)` when `i1 === i3`) is reachable and kept.** No polygon of the corpus nor of the searches reaches it (it needs the two neighbours of the clipped ear at the same point, the first stored reflex), but a state built by hand does: the test sets the state of the ring in Java3D's own `Triangulator` by reflection (`EarClip.clipEar`, bytecode offsets 249-290) and in the page and both print the same line. The state is reachable with a stale stored angle: `Desperate.handleCrossOver`'s second branch unlinks `ind3` and leaves `ind4`'s angle unrecomputed.
- **P3c-T4-5, the dead code removed (P3b-H), with the proofs of P3c-T3-5.** `rotateLinks`, `inPointsList`, `freeNoHash`, `min3`, `max3`, `sideLength`, `getRatio` (no caller), `checkBottleNeck`, `checkArea`, `isPointInTriangle` and `identCntr` (reached only with a contour: `GeometryInfo3D` passes none and the only caller passed `-1`, so `noHashEdgeIntersectionExists` has no extra parameters and `segmentsIntersect` no `i5`), `projectFace`'s multi-loop branch (the callers pass one loop), `letsHope`'s false arm (it returned `true` always: it is `void`), `preProcessList`'s `tInd2 === loops[i1]` branch, `storePoint`'s null check, the `i === j` split of `isConvexAngle`'s dot product, the write-only `noHashingEdges`, `noHashingPnts`, `polyArea`, `troubles`, `removed` and the unused locals. Simplifications that keep every answer: `vertexList` and `chains` always arrays (`getNextChain` returns -1 when none), `ListNode.vcntIndex` a field, `BoundingBox` takes the points array, the float helpers are class members (a top-level function would be a page global).
- **P3c-T4-6, the structure (P3c-B).** One file, `sh3djs/src/triangulator/Triangulator.ts` (1 693 lines, under the 2 000 that would split it), the project `triangulator` (`tsconfig.triangulator.json`, no references, `es-floor.d.ts` only), a class and a merged namespace holding `ListNode`, `Triangle`, `BoundingBox`, `HeapNode`, `Distance` and `PointNode` (P3c-A); the page's one global is `Triangulator`, with its nested classes' names kept (a test on the built script). `ZERO` is `private static`: nothing outside reads it. The Triangulator header is the converted-file header of `build-dist.mjs` with 41 lines and the two trailing-space lines upstream has restored in the minified file.
- **P3c-T4-7, figures.** `triangulator.min.js` 32 070 bytes at plan 3b's close, 26 651 now; the coverage record 242 to 243 files (`Triangulator.ts` 1 693 / 1 693 lines, 97 / 97 functions, 508 / 509 branches, the one left being tsc's `Triangulator || (Triangulator = {})`); the corpus runs against the compiled TypeScript and gives Java3D's triangles in all 7 627 cases but the 6 that `GeometryInfo` refuses (P3c-X2).
- **P3c-T5-1, the final review's fix wave (opus, 0c651a6..674df88).** The review found 0 Critical, 1 Important and 3 Minor; in Chromium on the built dist of both commits the 3D view of the fixture home and of a home with every catalogue model, curved cut-outs, odd rooms and slopes was byte-identical in 16 camera views, all 1 305 triangulate calls the page made gave the same indices, and a fresh Java3D 1.6.2 run on a 578-case sample of the corpus gave 0 differences with the committed fixture and the built `triangulator.min.js` but for the 6 cases `GeometryInfo` refuses (P3c-X2). Fixed: the index rows of defects 646-656 in `docs/FORK.md` now grep the tags the commits carry (`"P3c-T4, defects 646, 647"`, `"P3c-T4, defects 648-656"`, each measured to find exactly its commit); the `J3U:` citation form is defined in `docs/TESTING.md` and `Matrix4f.transform` is cited as `vecmath.jar`'s; `maxNumPUnsorted`, written and never read, is gone (record 1 696 to 1 693 lines, `--allow-drop`: three dead lines); the sentence of FORK.md that said twice that `checkArea` was removed says it once; `aera` is `area` here, 89 of 99 functions, "645-657" and the measured size of `Triangulator.ts` and of `triangulator.min.js` are corrected; the test header and titles name the page's Triangulator, not "the JavaScript", the title that claimed more than it asserts says only that nothing throws, defect 649's one-defect reason and the reachability of `clipEar`'s open arm (a stale stored angle after `Desperate.handleCrossOver`'s second branch) are written; the built-script test now runs all 7 627 cases under `vm`'s time limit, catches errors as the harness does and so compares the 6 `GeometryInfo` cases with the table too. No defect was added (no behaviour changed). **Not done, ruled:** the `== null` tests of `stripCounts`, `textureCoordinateIndices` and `normalIndices` stay as they are: `bin/lib/strict-check.mjs` refuses `=== null` ("strict null comparison", the house rule that `null` is tested loosely), the declared types already exclude `undefined` and no caller passes it. **Parked:** the `main.js` filter guarded by `bin/build` only (the real check runs on every build), the build-time medians not re-measured (about a second), the OBJ calls cut to their first 4 strips (every face of the 100 catalogue models went through both builds with identical indices and pixels in the review; pinning them to Java3D would triple the fixtures, P3c-X3), NaN read as `null` through JSON on the dist side (the NaN cases are asserted on the compiled project; the dist run compares integer indices). **Closed by the review:** the tsc order cross-check (measured on all seven projects: the emit order is the listed order) and the `geometry-info` disposition (P3c-X2).
- **P3c-T5-2, the close** (figures measured after the last code edit). Base (0c651a6) to the close: `npm test` 4 782 to 4 809 tests; coverage record 242 to 243 files (`Triangulator.ts` 1 693 / 1 693 lines, 97 / 97 functions, 508 / 509 branches, the one left being tsc's namespace merge) and the strict list 242 to 243; `npm run e2e` 46 tests; `sh3djs/dist` 507 files, 8 754 095 to 8 748 676 bytes: `triangulator.min.js` 32 070 to 26 651, `core.min.js` 49 394, `zip.min.js` 24 360, `graphics2d.min.js` 9 581, `recorderworker.min.js` 41 875 and `sweethome3d.min.js` 2 081 899 (all unchanged); page `.js` files 35 to 34 (`Triangulator.js` gone; 47 348 to 45 291 lines). Defects 645-657 (13), rulings P3c-X1 to X4, P3c-A to P3c-G, P3c-T1-1 to P3c-T5-3. Plan 3c did: the four leftovers of plan 3b (task 1), item 78 closed (task 2: every file of the logic project is a part of the load-order check, the order derived from the compiler), the Java3D 1.6.2 oracle (task 3: 7 627 cases, the program in the fixture's `#` lines, the jars never committed) and `Triangulator` strict TypeScript in the seventh project, `triangulator`, working in float as Java3D does (task 4). `docs/PAGE-WAVE.md` regenerated at the close. Carry list: item 78 closed, item 77 names `HomeRecorder.js` alone. The final review's pixel compare (16 shots byte-identical, 1 305 triangulate calls identical) and Java sample (578 cases, 0 differences) are stated in P3c-T5-1.
- **P3c-T5-3, trailers.** Two commits of this plan end with a `Co-Authored-By` line naming Sonnet 5.5, written by the implementers (8d65276, c210ca9: recorded in each merge message, never amended, as P3b-T8-8); every other commit ends with the line of the plan's Global Constraints. Cost if wrong: two trailers differ from the repository owner's rule, documented here and in the merge commits.

## The page-code wave, plan 4

Plan: `docs/superpowers/plans/2026-12-14-page-code-wave-plan-4.md`. It converts the files that save, open and configure (`ContentDigestManager`, the catalogues, `UserPreferences`, `HomeRecorder` split from its worker, `DirectHomeRecorder`). Inherited rulings: P1-A to P1-F, P2-A to P2-D, P3-A to P3-J, P3b-A to P3b-J, P3c-A to P3c-G. The plan's rulings, each with its cost if wrong, are in the plan's "Rulings made writing this plan": P4-A (the projects), P4-B (`IncrementalHomeRecorder` waits), P4-C (the `HomeRecorder` name), P4-D (the save worker is its own file), P4-E (`DirectHomeRecorder` converted, its protocol kept), P4-F (the storage URLs once), P4-G (carried items).

- **P4-T1-1, the base.** Plan 4 starts from `main` at d89873c (`docs: the page-code wave, plan 4 (the files that save, open and configure)`, the commit that adds the plan, after plan 3c's close). Cost if wrong: none (a reference).
- **P4-T1-2, the stubs the later tasks call, each with its fidelity case (P3b-F).** `crypto.subtle.digest` (the `crypto` stub; the bytes are `node:crypto`'s hash, computed at once because a thread-pool digest did not settle within the unit loop's rounds on a loaded machine, the answer an `ArrayBuffer` of the page's realm in a promise that rejects with `NotSupportedError` or `TypeError` and never throws, as Chromium's does; caller `ContentDigestManager.js:214` and `:217`), the IndexedDB cursor and `getAllKeys` (`openCursor` fires one `success` per record in key order, numbers before strings, then one with a null result; `continue()` twice throws `InvalidStateError`; a transaction completes only when no request is outstanding; the global `IDBObjectStore`; callers `HomeRecorder.js:248`, `DirectHomeRecorder.js:333` and `:346`) and `Worker` from a URL (the `worker` stub and its control object `workers`: the script runs in a vm context of its own, messages are structured clones in the receiver's realm, `terminate`, error events, `importScripts`; caller `HomeRecorder.js:662`, and the worker entry of Task 6). Each has one case in `tests/unit/support/stub-fidelity-cases.cjs`, run by the unit suite on the stub and by `tests/e2e/stub-fidelity.spec.ts` in Chromium; all three gave Chromium's answers at the first run. Cost if wrong: a stub that drifts fails one of the two suites.
- **P4-T1-3, what the `worker` stub does not imitate.** The page's `onmessage` property runs before the listeners (Chromium orders the attribute by its first assignment); a script of a `blob:` URL is read only by the `Worker` constructor (`importScripts` reads `workers.scripts`, a map the test fills); the worker's global holds `self`, `postMessage`, `onmessage`, `addEventListener`, `importScripts` and `Blob`, and whatever the test's `workers.setup(scope)` installs; objects other than plain ones, arrays, `ArrayBuffer`s and typed arrays stay Node's own when cloned. Cost if wrong: Task 6 meets it and extends the stub with its case.
- **P4-T2-1, `ContentDigestManager` is in the logic project** (the survey's recommendation, 1.8): `sh3djs/src/ContentDigestManager.ts`, listed last in `tsconfig.logic.json` after `LengthUnit.ts`, so it ships inside `sweethome3d.min.js` before the view project and the hand-written sources. It reads `URLContent`, `LocalURLContent`, `HomeURLContent`, `SimpleURLContent`, `ZIPTools` (the recorder project) and `ZipArchive` and `ZipEntry` (the zip project), all earlier in the page. Its declaration file names only `URLContent`, which the recorder project declares (zip comes through the recorder project), so the graphics2d project, which reads the logic project's declarations, references the zip and recorder projects too (`PROJECTS` in `bin/lib/core-files.mjs` and its config; the view project already did). The file is in every page from now on: `ZipCallSites.test.mjs` sets the page's `ContentDigestManager` to undefined where it tests `readHome`'s branch for a page without one (the branch is dead in the page and goes with `HomeRecorder.js` in Task 6). Cost if wrong: none (a project list).
- **P4-T2-2, the contract of the asynchronous API.** `getContentDigest(content, observer)` tells the observer exactly once: `digestReady(content, digest)` (synchronously when the digest is known, else after the request or the promise) or `digestError(status, error)` (a status, an error object or null, and a text). The observer's two methods are required by the type (the four callers in `HomeRecorder.js` give both). A failure never caches anything. The cache key is still the content's URL and the digest still the SHA-1 in Base64 (SHA-256 when SHA-1 is refused: the same text shape; a digest is only compared with digests computed in the same browser or stored with `setContentDigest`, the cache of the preferences' contents, whose digests the catalogues give in SHA-1). Java's counterpart is the `IOException` that becomes `INVALID_CONTENT_DIGEST` (`CDM:141-142`), which has no place in an asynchronous contract. Cost if wrong: an observer that expected silence.
- **P4-T2-3, what a request answers.** A digest is made from a 200 answer or a status 0 with a response, the condition of `ZIPTools.getZIP`; a 404 or 500 is an error even though its body is a buffer. Cost if wrong: a content served with another success status (206, 304) is refused (no caller serves one; the request is a plain GET).
- **P4-T2-4, the dead code removed (P3b-H).** `window.msCrypto` and the `digest.then !== undefined` test with its `setTimeout` branch (IE 11: `runtime-floor.test.mjs` fixes the floor at ES2020, where `crypto.subtle.digest` always answers a promise, the `crypto` stub's fidelity case); the `ModelManager.instance` line (defect 658); `this.zipError(ex)` called from the `catch` of `zipReady` (its `this` was the observer literal only because of how `ZIPTools` calls it); the constructor's two fields are initialised where they are declared. Cost if wrong: none for a browser with ES2020.
- **P4-T2-5, `computeContentDigest` takes the content and the observer.** Its two callers repeated "cache the digest, tell the observer" in the callback; the method now does both and tells the failures, so none of them can forget. It is private: no caller outside the file. Public names are kept (`getInstance`, `equals`, `setContentDigest`, `getPermanentContentDigest`, `getContentDigest`; the constructor stays public, `ZipCallSites.test.mjs` makes managers of its own). `getZipContentDigest`'s entry choice moved to `getZipEntriesData`. Cost if wrong: a private signature to change (nothing outside the file calls it).
- **P4-T2-6, the stub's GET failure.** The asynchronous `XMLHttpRequest` stub answers a GET of a URL in `xhr.failures` with a network error (readystatechange 4, status 0, `error`, `loadend`; before, only POST did), with a fidelity case (`an asynchronous GET that cannot be made`, a closed port) in `stub-fidelity-cases.cjs`, whose `failures` field the unit runner reads and whose `cspBlocked` field the e2e suite reads: Chromium's page refuses that URL by its `connect-src` (a refused request ends as an unreachable server's does, the same events), so the suite takes that URL's violation reports and console errors out of the guards' lists after checking they are there. Cost if wrong: the case fails in one of the two suites.
- **P4-T2-7, the Java fixture** (`tests/unit/fixtures/page/content-digest/java-output.txt`, `docs/TESTING.md`, "The OpenJDK 21 harness"): one archive of 11 entries written by `ZipOutputStream` in unsorted order (a directory entry, `LICENSE.TXT` at three depths, a `xLICENSE.TXT`), one copy per case because Java caches by `URLContent.equals` (the URL), 12 lines. The test builds the same entries with `zipOf` (the bytes of the archive differ, the digests do not). Cost if wrong: a fixture to regenerate.
- **P4-T2-8, a local zip blob is digested as its entries, not Java's raw bytes.** Java digests a content that is not a jar entry as its bytes (`CDM:136-137`); `getContentDigest` digests a local blob of type `application/zip` as its entries (`getZipContentDigest`), as the base does. The `.extract` cache round trip depends on it: `HomeRecorder.js:460` at the base (now `extractTopLevelContent` in `HomeRecorder.ts`) writes a zip with one `data` entry under the home content's digest and `:186-198` (now `listLocalStorageCache`) recomputes the digest of that stored blob, which must equal it. Cost if wrong: cache misses.
- **P4-T3-1, the two catalogues and their shared helpers are in the logic project.** `sh3djs/src/ResourceBundleTools.ts` (a namespace, as Java's class), `DefaultTexturesCatalog.ts` and `DefaultFurnitureCatalog.ts`, listed after `ContentDigestManager.ts` in `tsconfig.logic.json` and on the strict list; the two `.js` files are deleted and leave `APPLICATION_SOURCES`, and the unit harness's `application` lists. Ruling: the helpers the two readers each held (`getOptionalString`, `getOptionalFloat`, `getOptionalBoolean`, `parseBoolean`, `getKey`) are one namespace, not a base class: the two catalogues have no common ancestor but `FurnitureCatalog` and `TexturesCatalog`, which the core owns. Cost if wrong: none (a rename).
- **P4-T3-2, `UserPreferences.getResourceBundles` is declared in `types/sweethome3djs.d.ts`.** `UserPreferences.js` is not converted (a later task): the one-argument constructors call it through the ambient declaration, as the other core files do for the page's classes. Superseded by Task 4 (the class compiles in: the member is real, `sh3djs/src/UserPreferences.ts`, and the declaration file no longer names it). Cost if wrong: none (a record of what Task 3 did while the class was JavaScript).
- **P4-T3-3, the plug-in leftovers are removed (P3b-H).** `readDefaultFurnitureCatalogs`, `readFurnitureCatalog`, the catalogue URL passed down to `readPieceOfFurniture`, `getAdditionalContents` and `getContent`, the `multiPartModel` flag and the second `furnitureCatalogUrl` of `readFurniture`: the page loads no library (`getLibraries()` answers an empty list, now tested) and no caller passes them. The page-reader tests call `readPieceOfFurniture(resource, index, base)` and `getCatalogAdditionalProperties(resource).get(index)` (a `Map`). `__class` statics: none kept; nothing reads a string-keyed class name of these two. Cost if wrong: a plug-in path to restore from git history.
- **P4-T3-4, the creation date.** One private function, `parseDate`, reads the digits of the year, the month and the day with a regular expression, in the zone of the machine, as lenient as `SimpleDateFormat` is (a day or month out of range moves the date, text after the day is ignored, white space before the year is skipped). Not kept: a year before 1583 (Julian in Java), a sign, a blank between the numbers, non-ASCII digits and a year above 275 760 (the end of a JavaScript `Date`, which Java reads) (`docs/FORK.md`, "Findings left unfixed"). Cost if wrong: a catalogue with such a date reads another instant or stops with `Can't parse date`; none is bundled and no tool writes one. A Julian calendar would be a table of 12 conversions for a text nobody types.
- **P4-T3-5, the Java fixture** (`tests/unit/fixtures/page/default-catalogs/`, `docs/TESTING.md`, "The default catalogues' Java fixture"): four runs of the bundled catalogue (en-GB root bundle; fr-FR, ja-JP and pt-BR through the chain of the locale: later locales print only the fields that differ from en-GB's), one run of a synthetic catalogue (18 pieces and 5 textures: dates, model flags, prices, booleans in other cases, floats a double rounds once too often, trailing spaces, additional properties and contents, an index that is not a number, `__proto__`, an ignored piece, a repeated id, a piece whose `ignored#n` is `false`, which stops the reading in Java too) and the table of dates. Content URLs by file name only (stated in the test header). The synthetic files hold intentional trailing spaces. The catalogue the page ships is read from `sh3djs/resources` through the `XMLHttpRequest` stub, not copied. Cost if wrong: a fixture to regenerate.
- **P4-T3-6, step 1 and step 2.** The first commit holds the fixture, the test and `base-values.json` (the page's value where it differs from Java's, asserted as such: the test passes on the base file); the second converts, fixes the differences (defects 664 to 674, one commit: the conversion rewrites the two files, so each defect cannot be a commit that passes every gate alone), deletes `base-values.json` and the test compares Java's lines alone. Cost if wrong: the defects cannot be bisected one by one; each is named by its field in the fixture and by a test.
- **P4-T3-7, an ignored entry still registers its digests (kept, JS-only).** For an `ignored#n` entry that is `true`, both readers read the contents' files and tell `ContentDigestManager` their digests (icon, plan icon, model; the texture's image). Java does nothing for an ignored entry (DFC:614-645). Why kept: a home saved with a hidden piece still references its contents, which the digest lets the recorder recognise. Cost if wrong: a digest registered for a piece nobody shows (a map entry). The texture's key was wrong in the base (defect 675).
- **P4-T4-1, the web edition's defaults are kept.** `DefaultUserPreferences.ts` sets the values the JS edition set (navigation panel hidden, catalogue as a list, aerial view centred on the selection, auto-save every 60 000 ms, no update check, no VAT percentage), not Java's `.properties` ones; the tests assert both sets. Cost if wrong: a user sees the web edition's defaults, as before.
- **P4-T4-2, the `.properties` of `DefaultUserPreferences` is not read.** The web resources have no such file; the en_US inches and wall sizes are the code's. The `zh_TW` 14 cm wall and the two auto-completion strings are not available (`docs/FORK.md`, "Findings left unfixed"). Cost if wrong: Taiwanese users start with 7.5 cm walls.
- **P4-T4-3, `getLocalizedString` keeps the string key.** 28 callers of `PlanController` and the string families pass a name; the controllers pass their constructor, whose last `__class` segment is read (an error without one). A typed table would change 363 classes. Cost if wrong: a misspelt class name is found at run time, as before.
- **P4-T4-4, `UserPreferences` is abstract with a concrete `write`.** `RecordedUserPreferences` (still JS, Task 5) calls `UserPreferences.prototype.write.call`; the six library methods are abstract. `ignoredActionTips` moves to the recorded class: the base never read it, and the one line `this.ignoredActionTips = {}` in `UserPreferences.js` amends the rename-only rule for unconverted page JavaScript. The catalogue fields start as null, as Java's and the base's. Cost if wrong: none.
- **P4-T4-5, dead code removed (P3b-H).** `getLocalizedStringKeys` (referenced undefined variables), the home examples (no caller), the array-URL overload of `DefaultUserPreferences` and its fields, the `typeof` guards of the catalogues. Cost if wrong: none (no caller; git history keeps them).
- **P4-T4-6, item 84** is closed by defect 676 in the `Locales` bridge, so `UserPreferences` receives Java's language and country; **item 26** by defect 677; **item 45** by defect 678. Cost if wrong: none (numbered defects with tests).
- **P4-T4-7, the Java fixture** (`tests/unit/fixtures/page/user-preferences/`, `docs/TESTING.md`). Cost if wrong: none (test data).
- **P4-T4-8, `DefaultUserPreferences.write()` stays a no-op, and so do the furniture and textures libraries.** The page uses `new DefaultUserPreferences()` as its live preferences without a configuration (`SweetHome3DJSApplication.js:633`) and `HomeController`'s writer (`HomeController.ts:1815-1830`) would rethrow Java's `UnsupportedOperationException` from a `setTimeout` after any change; the import actions are enabled (`HomeController.ts:134-136`). The language library methods (no page path) and `getLibraries` keep Java's throw. Cost if wrong: a throwing `write` breaks every preference change of a page without configuration.
- **P4-T4-9, `setSupportedLanguages` keeps the language** (Java `:365-372`; the base re-chose it only in a quirk of `initSupportedLanguages`). Cost if wrong: a page that narrows the list keeps a language outside it. The removal is latent: `setSupportedLanguages` has no caller outside `UserPreferences.ts` and the tests; the base switched `en` to `de` and fired `LANGUAGE` when the default locale was a countryless `de` and the new list lacked `en`.
- **Done in Task 5 (P4-T4-10, defect 690).** `RecordedUserPreferences.write` stored `'' + getNewWallThickness()` and the other float setters' values, now doubles (`"7.619999885559082"`, which reads back the same); Java writes `Float.toString` (`"7.62"`). Cost if wrong: a stored preference text differs from Java's, with the same value.
- **P4-T5-1, the storage module is two files of the recorder project.** `StorageURLs.ts` (the prefixes, `isLocalStorage`, `isIndexedDB`, `localStorageKey`, `localStoragePattern`, `indexedDBTarget`, `indexedDBLocation`, `indexedDBKey`, `indexedDBPattern`, `indexedDBWrite`, and `localStorageItem`, the preferences' raw key, P4-T5-4) and `IndexedDBStore.ts` (`get`, `put`, `remove`, `keys`, `entries`), each one global (P3b-D) and a namespace of functions (`delete` is a reserved word), listed after `URLContent.ts` and before `LocalURLContent.ts` in `tsconfig.recorder.json`, on the strict list, reading no bridge or logic global (the worker chain loads them; `StorageURLs.test.mjs` runs them in the bare worker). The contents' `LOCAL_STORAGE_PREFIX` and `INDEXED_DB_PREFIX` stay public and equal the module's. Cost if wrong: a rename.
- **P4-T5-2, the module keeps the base's two lenient forms.** The writing form needs only its `contentField` (a missing `keyPathField` makes a store with out-of-line keys and a missing key parameter a record with no key: the browser refuses both, `LocalURLContent.test.mjs`'s existing cases pin their errors); every other shape fault is defect 684. `keys` uses `getAllKeys` when the browser has it and a cursor when it has not (`DirectHomeRecorder.js:345-376`); `entries` is a cursor with the record (`HomeRecorder.js:246-262`). A failed request's status stays `undefined` (an `IDBRequest` has no `errorCode`), the messages are the base's. Cost if wrong: none.
- **P4-T5-3, `put` takes a function that makes the record,** called once the transaction is open, so that the `dateField` time is the time of the write as before (the base built the record in the `success` listener). Cost if wrong: a record dated a few milliseconds early.
- **P4-T5-4, the preferences keep their localStorage key whole** (`StorageURLs.localStorageItem`: what follows `localstorage://`, not decoded and not cut at a `?`), where the contents use `localStorageKey`. The JS edition stored the document under that raw text, so a document stored under a key with a `%` or a `?` is still found. Cost if wrong: a key with such characters read from another item; none is configured.
- **P4-T5-5, a stored document that is not a JSON object is corrupt.** `mergeJson` keeps the string and number values of a JSON object (a boolean, a null or an object value is skipped, and the key `__proto__`); a document that is not an object (`5`, `null`, an array, a text) logs and leaves the defaults and the listeners, as one that is not JSON does (defect 687). The base copied the characters of a text and the elements of an array as keys. Cost if wrong: a host that stored a document of another shape; none does.
- **P4-T5-6, a failed write or upload is tried again five times** (`WRITE_RETRIES`, ten seconds apart), then given up: the properties stay to write (the flag is raised again, the image is left out of that write and uploaded again by the next `write`). The base never stopped (defects 688 and 695). Cost if wrong: a user offline for a minute keeps unsent preferences until the next change or `write` instead of until the connection returns.
- **P4-T5-7, the written properties are all the properties `write` stores** (rulers, wall pattern, auto-save delay, recent homes and ignored tips were missing, the baseboard ones had Java's `SIDEBOARD` names: defects 697 and 699). Opening a home changes the recent homes, so a server now receives the document at each opening. Cost if wrong: one more POST per opened home.
- **P4-T5-8, the reads follow `Preferences`:** `getBoolean` (`true` and `false` in any case, else the default), `getFloat` and `getInt` (the default for a text that is not a number), `LengthUnit` by name among the seven (defects 701 to 703). A hand-edited `True` is now true and `yes` is the default, not false. Cost if wrong: a document edited by hand with such values.
- **P4-T5-9, a texture's width and height are written as `Float.toString` texts** (`"2.0"`), where the base wrote the numbers a catalogue holds. The base reads both (`parseFloat`); a host that read the document and expected numbers would see texts. Cost if wrong: that host.
- **P4-T5-10, an image whose blob cannot be read tells `writeFailed` (with the content as what was written) and is left out until the next write,** where the base threw a `ReferenceError` in the listener (defect 693). The IndexedDB read of the preferences goes through `IndexedDBStore.get` and reads the record's blob itself, so no object URL is made (defect 696). Cost if wrong: an observer that relied on the exception. A write failure whose thrown value is not an `Error` (latent: `setItem` throws a `DOMException` in a browser) reaches the observer as `String(ex)`.
- **P4-T5-11, `ignoredActionTips` is a `Map` and the properties are a plain object,** so a tip named `__proto__` or `constructor` is a tip. The document is the same. Cost if wrong: none.
- **P4-T6-1, the page half stays in the core's file.** `HomeRecorder` is `sh3djs/src/core/model/HomeRecorder.ts`, the file that held the Type enum, not a page file (ruling P4-C's first choice): with the class in `sh3djs/src/HomeRecorder.ts` the signature inventory kept the Java type `HomeRecorder` with no TypeScript file (`classSet.keptWithoutTs`, which `docs/AUDIT.md` says is empty), and a namespace in the core file cannot merge with a class of another file (TS2433). It is a strict file in the core's style (`== null`, no truthiness test of an optional, no annotation the initializer has). Cost if wrong: a rename when the core is split from the page.
- **P4-T6-2, the worker is its own script.** `recorderworker.min.js` is the compiled recorder project alone (`RECORDER_WORKER_SOURCES` is gone, item 77 closed) and is both the script the page loads for the recorder classes and the worker's script: `HomeZipWorker.ts` calls `importScripts("zip.min.js")` and sets `onmessage` only where `importScripts` exists, so loading it in the page does nothing more. The page starts it from the `recorder-worker` element's `src`, else from the script folder. The dev router serves the script with the page's policy (a worker loaded from a URL takes its policy from its own response, carry item 79) and `worker-src` is `'self'`. Cost if wrong: a host that loads the script under another name needs the element's id.
- **P4-T6-3, the message is plain data.** `{homeXmlEntry, homeContents, savedContentNames, dataType, compressionLevel}`: each content a record by kind (`url`, `simple`, `home`, `blob`), where the base sent the contents and their `constructor.name`; the worker answers `{data}` or `{status, error}`. Only the compression level of the configuration is sent. Cost if wrong: none (the archives are byte for byte the base's).
- **P4-T6-4, the order of the entries is the base's.** `writeHome` digests the contents last to first and numbers the entries in completion order, and `generateHomeZip` writes the contents first to last (the base's `reverse()` twice): the same home gives the same names and the same order. The first error ends a save (defect 714) and `generateZip` failing is told, never thrown (defect 710). Cost if wrong: names of entries that differ from a save at the base.
- **P4-T6-5, a worker save of a home with a content of local storage runs without the worker** (defect 715). The base asked the worker and was told it could not. A worker that has no IndexedDB still answers "indexedDB unavailable" and the save is made again without it, as before. Cost if wrong: none.
- **P4-T6-6, the cache's storage is read with `length` and `key(i)`, and the `localStorage` stub is a browser's `Storage`.** The base listed the own property names of `localStorage`, which a browser's `Storage` answers (its stored keys are its own properties); the recorder reads `length` and `key(index)`. The stub is a Proxy whose own properties are the stored keys, the methods not being own (review M-3; a fidelity case, run in Chromium, checks `Object.keys`, `hasOwnProperty` and a key read as a property), so defect 707 fails at the base with it. Cost if wrong: none.
- **P4-T6-7, dead code removed (P3b-H).** `OperatingSystem.isInternetExplorer` in the save, the `homeContentTypes` dispatch by name, the synchronous read of a home without `ContentDigestManager` (the digests are always there since Task 2; `ZipCallSites.test.mjs` no longer hides the global) and the `blob:` worker. Two implicit globals `i` of `toolkit.js` and `HomePane.js` (`for (i = 0; ...`) were declared: the build refuses a script that writes the helper name another script's `--keep-names` helper has, and `recorderworker.min.js`'s was `i`. Cost if wrong: none.
- **P4-T6-8, left as the base had it:** `URLContent.fromURL` keeps its cache of contents in a plain record, so `fromURL("__proto__")` still answers `Object.prototype` (the save itself no longer depends on it, defect 711); the two-argument `generateZip` of `HomeZipWriter` is public for the file's other callers. Cost if wrong: a URL named `__proto__` read by `fromURL` (not a URL a page makes).
- **P4-T6-9, the archives of the base are fixtures (review I-1).** Eight small archives written by the JavaScript at 9966dba with the clock frozen (`tests/unit/fixtures/page/home-recorder/`) are compared byte for byte with the saves of head, through the page and the worker; `tests/unit/support/home-recorder-archives.mjs` holds the homes and the command that makes the fixtures again from a checkout of the base. The zip-and-plain-URL home is compared through the page only: the entries of a zip come when the zip is read (at once in the page, whose digest read it, later in the worker), so their order differs between the two paths at the base too. Cost if wrong: a change to the order or the levels of a save that the eight homes do not reach. The claim that the worker's entry order depends on completion timing "as at the base" rests on comparing the code line by line (`generateHomeZip`, `writeHomeZipEntries`, `writeZipEntries`, `writeZipEntry` at 9966dba and in `HomeZipWriter.ts`): a base worker was not run, the harness cannot. That the base opens archives saved now was a scratch run, not committed; the committed proof is the e2e baseline (`tests/e2e/baseline.spec.ts`) and the golden round trips (`tests/unit/core/golden/roundtrip.test.mjs`), which read and write homes through the page.
- **P4-T6-10, no behaviour change goes unnumbered (review I-2).** The seven changes the review found are defects 717 to 723, each with a test (failing at the base unless the harness cannot run it there, see the report), a FORK row and the tag `P4-T6, defects 717-723`: 717 the local-storage key that disappears (an `Error` naming the key where the base threw a `TypeError`, the same ending), 718 the worker's lookup by the page's URL, 719 a worker that fired `error` is replaced, 720 a `Home.xml` with no home (latent), 721 a home content that is no zip entry (latent), 722 the server's list with no `homeError` observer (latent), 723 the revoked blob URL. The valid elements of a server's list around a bad one are recorded as the base recorded them (its throw at the bad one is defect 716). Cost if wrong: none (numbered).
- **P4-T6-11, one fix commit, not a failing-first pair (review M-2).** The tests of the fix round are written with their code in one commit; the defects whose tests need the new files (713, 714 by `HomeZipWriter`, 718 and 719 by the worker script) cannot run at the base for that reason, and the report says which tests were measured failing there for their own reason. Cost if wrong: a reviewer re-measures at a base checkout.
- **P4-T6-12, the Deflater branch (review M-4, corrected in round 2).** Measured: the record's `Deflater.ts` branch total was 89/89 in f160f42 (base 90/90), the entry missing being the else arm of the choice between a stored block and a compressed one (c8's line 183, 188 of 275 evaluations at the base); at e4bd787 the record is 90/90 again, equal to the base's, and the file never changed. So the report was run-dependent; its cause is not shown (V8's block-range merging was a guess). Lines, statements and functions were covered throughout. Cost if wrong: none.
- **P4-T7-1, the class is in the logic project after `HomeRecorder`, and `HomeRecorder` opens three members.** `isSet`, `searchContents` and `writeHomeToZip` of `core/model/HomeRecorder.ts` are `protected` (the base called them from the subclass at run time; `HomeRecorder.test.mjs` already builds a subclass that way). `DirectHomeRecorder` declares `configuration` as `DirectHomeRecorderConfiguration` (`declare`, no field is emitted) and its constructor only narrows the parameter. Cost if wrong: a modifier.
- **P4-T7-2, the protocol is kept (P4-E).** A list is a GET of the URL with `requestId`, a deletion a GET of the URL (with `&requestId=` only when it already has a query, as the base did), a save a POST per resource then one of the home; the three storages take the same URLs. Item 94 of the carry list says what Step 2 replaces. Cost if wrong: none now.
- **P4-T7-3, `savedContents` is gone (dead code).** The base's cache of the copies made in a save was read in the loop and filled only by `blobSaved`, which runs after the loop (a write is always asynchronous), so its lookup never hit (except for a URL named like a member of `Object.prototype`: defect 732); the two entries of one local content (`jar:blob:X!/a` and `jar:blob:X!/b`) are each written, as the base did, and the second reuses the copy the first made when it is saved. Not deduplicated: that would change the requests. Cost if wrong: none.
- **P4-T7-4, the base's condition for a copy in the wrong place is kept (fix round 1).** `saveContents` tests a copy made before the save in local storage or IndexedDB, and the copy a concurrent write has just made in `blobSaved` only for IndexedDB, as the base did (DHR:185-199 and :219-223). A first version wrote it once with the local-storage term in both; that changed the saved name of a content whose copy a concurrent write gave a `localstorage://` URL (two entries of one blob, `readResourceURL` in local storage), so it is two small predicates again (`isStaleInIndexedDB`, `isStale`). The cleaner single condition was not worth a behaviour change that is no defect: the base's disagreement is a reuse of the first copy, which is right. A write case pins it. Cost if wrong: two predicates where one would do.
- **P4-T7-5, the base's filter of local contents is kept (fix round 1).** `searchContents` gets the base's accept test (DHR:69-72: the content is local, or an entry of a local content), which also decides which content of a shared URL survives: a `SimpleURLContent` of a `blob:` URL no longer hides the blob (the first version collected every content then filtered, and a home pointing at a dead `blob:` URL was saved). The accept test records each entry in a map and the result keeps the entries whose content `searchContents` kept; no cast and no branch that cannot run. An entry is added once per content object (the base kept each object once, DHR:65-72: the same blob as icon and plan icon is one upload). Three cases pin it (a simple content sharing a blob's URL; two local contents of one URL; one object reached by two properties). Cost if wrong: a map.
- **P4-T7-6, left as the base had it.** The list of local storage is `Object.getOwnPropertyNames(localStorage)` (its order is the browser's; `HomeRecorder`'s cache listing uses `length` and `key`); a pattern with a group that did not match lists `undefined` as before (`tags.length > 1 ? tags[1] : tags[0]`); the operation answered for local storage and IndexedDB does nothing when aborted, and aborting a save that has an IndexedDB write in flight reports the transaction's `AbortError` through `homeError`, as the base's `abort` did. Cost if wrong: an order of homes, and a log line.
- **P4-T7-7, `homeSaved(home, data)` (defect 734).** The observer's type has the base class's two parameters, which `DirectHomeRecorder` could not override with one. The data is the saved zip as a Blob. Cost if wrong: none (a caller that ignores it).
- **P4-T7-8, no behaviour change goes unnumbered.** The changes are defects 724 to 736 (735 and 736: the list and delete URLs go through `StorageURLs.indexedDBTarget`, P4-F, which cuts the object store at a second slash and refuses an empty database name), each with a test that fails on `BaseDirectHomeRecorder`; the base's `readyState === DONE` test in a `load` listener (always true) is dropped. Cost if wrong: none.
- **P4-T7-9, the wrapper is `attempt`.** It tells what a URL parse or the JSON parse of a server's list threw, so `readUrl` was the wrong name (review M-6). Cost if wrong: a name.
- **P4-T8-1, the final review's fix wave (d9b183f; no behaviour changes, so no defect number).** M-3: the smoke probe names `ResourceBundleTools` (the logic project's new global, an object: a namespace, defined by `sweethome3d.min.js` and not by the worker). M-4: the `planIcon` continuation of `DefaultFurnitureCatalog.ts` is indented as its siblings. M-9: `DefaultCatalogs.test.mjs` asserts, for the page's lines and Java's, that no two lines share an id, so a fixture piece without an id cannot collapse silently in the maps. Cost if wrong: none (a probe, a space count and an assertion).
- **P4-T8-2, the blob overload of `writeHomeToZip` (review M-8) is not kept; the cast stays.** Tried two ways. (1) Two overload signatures (`"blob"` with a `HomeWriteObserver<Blob>`, then the general one): `node bin/lib/java-signatures.mjs --check-record` counts overload signatures of a core model method as Java shapes and reports three live defects (`form2-without-chain`, `overload-without-shape` twice), since `HomeRecorder.writeHomeToZip` has no Java overloads; a Java-shape exemption for a TypeScript-only typing aid would weaken the audit. (2) A generic (`<Type extends string>` with an observer of `Type extends "blob" ? Blob : HomeZipData`): `tsc` refuses the worker's reply, `observer.homeSaved(home, reply.data)`, because the reply carries the data type the request asked for and not as a type, so the body would need a cast of its own. `HomeZipWriter.generateZip` can have its `"blob"` overload because that class has no Java counterpart. So `DirectHomeRecorder.ts` keeps `new BlobURLContent(data as Blob)` with its comment (it asks for `"blob"`, so the cast is true). Cost if wrong: one cast in one file; the gate that would refuse the overload is the audit's, not a rule of this project.
- **P4-T8-3, trailers.** Five commits of this plan end with a `Co-Authored-By` line naming Sonnet 5.5, written by the implementers (1f99df1, d417d2d, b19d705, f160f42, 4751ab3: recorded in each merge message, never amended, as P3b-T8-8 and P3c-T5-3); every other commit ends with the line of the plan's Global Constraints. Cost if wrong: five trailers differ from the repository owner's rule, documented here and in the merge commits.
- **P4-T8-4, the measured evidence of the final review (Review Focus 1 to 3).** The review ran a scratch harness in Chromium (not committed; Playwright over two detached worktrees, the base d89873c and the close, each built, served by `bin/dev-serve` on one origin in turn with one persistent browser profile, so that localStorage, IndexedDB and `data/` survived an upgrade and a downgrade). It saved the 8 committed archives and two copies of the e2e home fixture with seven configurations (page and worker, levels 0, 5 and 9, with and without `includeAllContent`) and compared the archives entry by entry (name, order, method, flags, CRC, sizes and the compressed bytes; timestamps ignored): **137 comparisons, 0 differences**, base against close, base against base, and each version reading the other's saves. The editor's own Save as and Open (`DirectHomeRecorder` over `writeData.php`), auto-recovery through IndexedDB and the preferences (localStorage, IndexedDB and the server) read and wrote both ways with no difference from the base that lacks a defect number. A missing jar content ends a save with `homeError` (404) in both versions. Cost if wrong: none (evidence; it can be rebuilt from this description and committed as an e2e spec by a later plan).
- **P4-T8-5, the close** (figures measured after the fix wave, d9b183f, by running the commands). Base (d89873c) to the close: `npm test` 4 809 to 5 045 tests; coverage record 243 to 256 files and the strict list 243 to 256; `npm run e2e` 46 to 53 tests; `sh3djs/dist` 507 files, 8 748 676 to 8 740 204 bytes (`find sh3djs/dist -type f -printf '%s\n'`): `recorderworker.min.js` 41 875 to 31 177 (the page half left it), `sweethome3d.min.js` 2 081 899 to 2 083 996, `core.min.js` 49 394 to 49 523, `zip.min.js` 24 360, `graphics2d.min.js` 9 581 and `triangulator.min.js` 26 651 (unchanged); page `.js` files 34 to 28 (`ls sh3djs/src/*.js`; 45 291 to 39 767 lines, `cat sh3djs/src/*.js | wc -l`); typing debt 0 `any` and 0 `@ts-expect-error` (`sh3djs/typing-debt.json`). Defects 658-736 (79), rulings P4-T1-1 to P4-T8-5. Plan 4 did: the stubs and the content digest (tasks 1 and 2), the two catalogues (task 3), `UserPreferences` and `DefaultUserPreferences` (task 4), the storage module and `RecordedUserPreferences`, `LocalURLContent` and the other storage contents (task 5), `HomeRecorder` with the save worker as its own script (task 6) and `DirectHomeRecorder` (task 7); the final review found no Critical or Important issue and nine Minor ones, all folded in here (M-1, M-2, M-5, M-6 and M-7 in this document, M-3, M-4 and M-9 in the fix wave, M-8 by P4-T8-2). `docs/PAGE-WAVE.md` regenerated at the close (its generator, `bin/lib/measure-page.mjs`, still read the list `RECORDER_WORKER_SOURCES` that Task 6 removed and stopped with `build-dist.mjs has no RECORDER_WORKER_SOURCES list`; the list and the `HomeRecorder.js` special case are gone from it). Carry list: items 13, 17, 26, 39, 45, 77, 79 and 84 closed or updated by their tasks, items 95 to 98 added; `IncrementalHomeRecorder.js` stays JavaScript (P4-B, item 95).

## The page-code wave, plan 5

Plan: `docs/superpowers/plans/2026-12-15-page-code-wave-plan-5.md`. It converts the 3D scene graph (`scene3d.js`), the model loaders (`ModelLoader`, `OBJLoader`, `Max3DSLoader`, `DAELoader`), `ModelManager` and the 3D builders (`Object3DBranch`, `Polyline3D`, `Label3D`, `DimensionLine3D`, `Ground3D`, `Room3D`, `Wall3D`, `HomePieceOfFurniture3D`) into strict TypeScript in the view project, with the drawing (`HTMLCanvas3D.js`) left in JavaScript (P5-B). Inherited rulings: P1-A to P1-F, P2-A to P2-D, P3-A to P3-J, P3b-A to P3b-J, P3c-A to P3c-G, P4-A to P4-G and their task rulings. The plan's rulings, each with its cost if wrong, are in the plan's "Rulings made writing this plan": P5-A (the project), P5-B (`HTMLCanvas3D` waits), P5-C (the Java3D oracle), P5-D (the pixels), P5-E (the loaders' corpus), P5-F (the carried items).

- **P5-T1-1, the base.** Plan 5 starts from `main` at 75b6238 (`docs: the page-code wave, plan 5 (the 3D scene graph, the model loaders and the 3D builders)`, the commit that adds the plan, after plan 4's close). Task 1 is tests and fixtures only (a `test:` commit): no page file changes, no defect is fixed, and every difference it measured is listed below for the task that owns the file. Cost if wrong: none (a reference).
- **P5-T1-2, the oracle program and how it runs (P5-C).** `tests/unit/fixtures/page/scene3d/java-output.txt` holds, in its `#` lines, `SceneDump.java` and, after them, Java's answers for the cases of `scene-cases.txt`; `node tests/unit/support/scene-cases.mjs program <fixture>` prints the program back and `... fixture <SceneDump.java> <java-full.txt> <out>` writes the fixture (the steps are in the program's header, as plan 3c's were). The scene is built by the Java of bb90e71 (`git archive bb90e71 sh3d/src`: `Wall3D`, `Object3DBranch` and what they pull in, compiled through the `javax.tools` launcher of `docs/TESTING.md`) on the Java3D 1.6.2 jars of `.superpowers/oracles/java3d-1.6.2/` (the sha256 are in the program's header). Two findings of the run. (1) Java3D's scene graph cannot start headless with its default pipeline (`VirtualUniverse` throws `HeadlessException` from `MasterControl.loadLibraries` unless the pipeline is `noop`), so the program runs with `-Dj3d.rend=noop`: nothing is drawn, the graph is built and readable (what plan 3c's `GeometryInfo` and `Triangulator` runs never needed). (2) Two sets of classes the bb90e71 sources import are not in the archive and are compiled from stubs that no case reaches, committed in `tests/unit/fixtures/page/scene3d/stubs.txt` (five files, one throwing method each, as text because the gate refuses tracked `.java` files; the oracle re-runs from committed files plus the git-ignored jars, and a re-run printed the committed fixture byte for byte): `org.apache.batik.parser` (`ShapeTools`' SVG path) and `com.apple.eio.FileManager` (`OperatingSystem`); `OperatingSystem.properties` is read from the sources folder on the class path. The cases so far are a Java3D `Box` and two `Wall3D`s (`wall1` along an axis, `wall2` along a diagonal, no drawing-mode outline shapes, `Wall3D.java:94-135`); a later task adds a kind to `scene-cases.txt`, to `build` in the Java program and to `buildScene` in `scene-cases.mjs`. Cost if wrong: a fixture to regenerate.
- **P5-T1-3, the dump format and what is compared (P5-C).** `tests/unit/support/scene-dump.mjs` (its header is the format's description) prints a `scene3d` graph and parses Java's output: one node per line, a shape's appearance (colours, shininess, transparency, cull, back-face normal flip, texture size, texture transform) and each geometry with its raw arrays (`Float.toString`, `Floats.toString` on the page's side, `-0.0` kept) and its expansion into triangles or segments (quads, strips and fans in Java3D's own order). Java3D stores a geometry in another shape than the page's `IndexedTriangleArray3D` (`IndexedQuadArray`, `TriangleStripArray`, `IndexedLineStripArray`), so `canonicalCase` compares what the drawing reads and not how it is stored: all the triangles of a case, each rotated to start at its smallest corner (the orientation kept), as a sorted list; the segments the same; the appearances one by one with `sameAppearance`, which skips an attribute printed `-` on a side (the page leaves some of Java's defaults unset) and compares every attribute both sides set exactly. The comparison is **per shape** (fix round 1): `canonicalCase` returns the case's `shapes` (appearance, triangles, segments of each Shape, in node order) and `sameShapes` compares them whenever the two skeletons are equal, so geometry in the wrong shape, or an appearance on the wrong triangles, fails; the merged form (all triangles in one sorted list) is kept only for the Box (Java3D's `Box` is six strips, the page's `Box3D` one shape) and for counts. `sameAppearance` treats `material=-` on one side only (Java's coloring attributes against a material) as a difference unless `materialAgainstColour` allows it, which the wall tests do for the one shape recorded as built so (finding d below). A quad's split into two triangles is the format's convention on both sides (Java3D defines none): a planar quad and two triangles along the other diagonal print different triangles though they draw one surface. Three rules for the base's way of printing: the sign of a zero is not compared (`-0.0` is `0.0`; Java3D's `NormalGenerator` gives `-0.0` where the page gives `0.0`); an index past its array prints `?` (a hole the drawing would read is shown, not hidden); an empty normal or texture index list means no normals or no texture coordinates (`hasTextureCoordinates`). The test pins the format with Java's own lines (the `Box` and the bottom shape of a wall, character for character). Cost if wrong: a task that needs another comparison (an ulp tolerance is in `ulpsBetween`, used only to show that the float difference below is one float) adds it to the module.
- **P5-T1-4, what the base does differently from Java, measured (none fixed here).** `tests/unit/page/SceneDump.test.mjs` asserts each. (a) **Float normals** (`scene3d.js`, `GeometryInfo3D.computeNormals`, for Task 2): the normals of a wall along a diagonal are `-0.6 0.0 -0.8` on the page, `-0.59999996 0.0 -0.79999995` in Java (float arithmetic in `NormalGenerator`; the page computes in double and rounds once): 8 of the 20 triangles of `wall2`, one float apart; a wall along an axis is exact. (b) **The sign of a zero** in the same normals (`-0.0` against `0.0`), not a difference the drawing reads (compared as equal). (c) **`Box3D` and Java3D's `Box`**: the same 24 corners (position, normal, texture coordinates) in 12 triangles, split along the other diagonal in 8 of them (Task 2). (d) **The wall appearances** leave Java's defaults unset (the emissive colour of all 9 shapes, the transparency of 3) and the selection shape is a diffuse colour where Java's is coloring attributes with a transparency of 0.6 (Task 7; no attribute both sides set differs). Everything else compared is equal: the node skeleton of both walls (a `BranchGroup`, eight `Group`s of one `Shape` each, the selection `Shape`), the 20 triangles and the 12 segments of `wall1`, shape by shape. Cost if wrong: none (a record; a task that finds another difference adds it here and to the test).
- **P5-T1-5, the pixels (P5-D).** `tests/e2e/scene-pixels.spec.ts` draws three homes in the editor's own 3D view at a viewport of 700 x 632 (the dev page's layout then gives a canvas of exactly 400 x 300) and compares the canvas's PNG (`locator.screenshot()`) byte for byte with `tests/e2e/fixtures/scene-pixels/*.png`, drawn at the base: the home saved by bb90e71 (`fixture-aerial`, `fixture-visitor`), a built home (`built-aerial`, `built-visitor`, `built-visitor-window`: five walls, a coloured side and a brick-textured side, a door and a window cut in them, a room with a wooden floor and a ceiling, a sofa, a red polyline, a dimension line and a label) and one armchair of the default catalogue, mirrored, rotated and resized (`piece-aerial`, `piece-visitor`): 9 images (fix round 1: `built-visitor-door`, a visitor at an angle to the door whose cut reaches the floor, and `built-visitor-ceiling`, a visitor under the room's ceiling looking up, were added; the window's cut is in `built-visitor-window`; `fixture-visitor` moved back and down to show the room and the piece), about 190 KB. The aerial view is the home's top camera, the virtual visitor its observer camera, both set by the test to fixed values. **No timer:** before a frame is taken the page script `LOAD_ALL` waits for the callbacks of `ModelManager.loadModel` and `TextureManager.loadTexture` for every model and texture of the catalogues and of the home (a model reported loaded or failed; the cache then answers the 3D view's own load at once), then two animation frames are awaited. **Two runs at the base were byte-identical** (sha256 of the nine files compared; `RENDER_UPDATE_SCENE_PIXELS=1` rewrites them, to be used only when a numbered defect changes an image), so no tolerance is ruled. A run in compare mode follows each rewrite. In update mode the comparison is skipped (the run's annotations say so) so that a file is never compared with itself. A mismatch writes the actual image and a diff (differing pixels red on a dimmed copy of the base's) beside the run's results (`tests/e2e/.artifacts/results/<test>/<name>-actual.png`, `-diff.png`, also attached to the report) and names the paths and the pixel count in the error, so the committed image is never overwritten to see a change; the diff is made in the page (canvas), no dependency. Cost if wrong: another Chromium build, or another GPU or software rasterizer, draws other bytes: regenerate at the base commit of that build first, then compare.
- **P5-T1-6, the loaders' corpus (P5-E).** `tests/unit/fixtures/page/models/` holds 11 hand-written models, each under 4 KB, one folder per archive: `obj-groups` (two groups and an object, a smoothing group each, two materials, texture coordinates and normals, a 2 x 2 PNG), `obj-missing-material`, `obj-missing-texture`, `obj-bad-numbers`, `obj-empty` (0 bytes), `obj-negative-indices`, `3ds-box` and `3ds-truncated` (written by `tests/unit/support/make-3ds.mjs` from the chunk layout; the test checks the committed bytes), `dae-triangle`, `dae-nested-transforms` (`scale`, `matrix`, `translate`, `rotate`, `instance_node`) and `dae-external-reference` (`instance_geometry` of another file, an image outside the archive). `tests/unit/support/model-corpus.mjs` plays a model through `ModelManager.load` on the harness (the stub's asynchronous request for the archive, the stub timers for `ModelLoader`'s parse queue, run until none is left; an exception that escapes a callback is recorded as an uncaught exception in a timer would be). `corpus-base.txt` and `catalogue-base.txt` are a **snapshot of the base, not an oracle**: one line per model, its outcome (shapes and triangles, the error, or a hang) and the first 16 hex digits of the sha256 of its dump; a loader task shows that its loaders give the same line for every model, and rewrites the line of a model that a numbered defect changes (`node tests/unit/support/model-corpus.mjs corpus|catalogue`). **At the base: all 93 models of the catalogue load** (about 29 s in the unit run); of the corpus 6 load (`3ds-box` 12 triangles, `dae-triangle` 1, `dae-nested-transforms` 2, `obj-groups` 3 shapes and 6 triangles, `obj-missing-material` and `obj-missing-texture` 1 each), 4 are refused with `Unsupported 3D format` (`3ds-truncated`, `dae-external-reference`, `obj-bad-numbers`, `obj-empty`) and `obj-negative-indices` **hangs**: the `Triangulator` throws a `TypeError` inside the timer callback of `ModelLoader.parseNextWaitingEntry`, the observer is never told and `parserBusy` stays true, so every later load waits (for Task 3: Review Focus 2 and 3; `OBJLoader.js` hands the polygon of five vertices, relative indices, normals and no texture coordinates to `GeometryInfo3D`). Also for Task 3, `obj-bad-numbers` loads nothing although its last face is a valid triangle (the file is refused as a whole): Java's `OBJLoader` is the reference and may refuse it as a whole too, so Task 3 compares with Java's before it numbers a defect. The corpus of the Java loaders' scenes (`OBJLoader`, `Max3DSLoader`, `DAELoader` of bb90e71 through Java3D) is built on the oracle by the tasks that convert them. Cost if wrong: a snapshot line to rewrite with the numbered defect that changes it.
- **P5-T1-7, the survey (P5-F).** The carried items (the list under "Next: carried from the viewcontroller wave") that name a file of this plan: **item 16** (`HTMLCanvas3D.removeNodeListeners` never removes the `COLOR` listener of a removed `Light3D`; `HTMLCanvas3D.js` stays JavaScript, P5-B, so the item stays open) and **item 90** (`ModelLoader.js:108`: the synchronous `getZIP` path, which in a document fails at `responseType` with `InvalidAccessError`, reported to `zipError`; Task 3 decides when it converts `ModelLoader`: `ModelManager.load(content, true, ...)` is what the editor's preview and plan components call, so the corpus runs the asynchronous path only). Of the items P5-F lists first (15-19, 25, 28, 29, 33, 34, 40, 43, 60, 61, 72-74) none names a file of this plan: 17, 43, 60, 61, 72 and 73 are closed, 15, 33, 34 and 40 are about `HomeController` and `JSViewFactory`, 18, 19, 25, 28 and 29 about the `Collator`, the PHP server's log and the controllers, 74 about `PlanComponent`. The base's coverage of each file of the plan under the unit harness, by running the files through `loadCore({ application: [...] })` with `SceneDump.test.mjs` and `ModelCorpus.test.mjs` (c8 over `sh3djs/src/*.js`, a scratch configuration; the page files are not in the coverage record), lines / branches / functions: `scene3d.js` 1264/1734 (72.9 %), 152/219 (69.4 %), 70/129 (54.3 %); `ModelLoader.js` 229/271 (84.5 %), 25/37 (67.6 %), 10/13 (76.9 %); `OBJLoader.js` 1475/1539 (95.8 %), 136/153 (88.9 %), 21/21 (100 %); `Max3DSLoader.js` 928/1307 (71.0 %), 103/156 (66.0 %), 31/41 (75.6 %); `DAELoader.js` 765/1050 (72.9 %), 192/264 (72.7 %), 18/19 (94.7 %); `ModelManager.js` 865/1811 (47.8 %), 112/130 (86.2 %), 19/51 (37.3 %); `Object3DBranch.js` 146/390 (37.4 %), 9/11 (81.8 %), 6/10 (60.0 %); `Wall3D.js` 684/1434 (47.7 %), 57/102 (55.9 %), 19/33 (57.6 %); `Room3D.js` 161/875 (18.4 %), 1/1, 0/16; `HomePieceOfFurniture3D.js` 221/835 (26.5 %), 1/1, 0/27; `Ground3D.js` 107/513 (20.9 %), 1/1, 0/9; `Polyline3D.js` 52/223 (23.3 %), 1/1, 0/3; `Label3D.js` 46/256 (18.0 %), 1/1, 0/3; `DimensionLine3D.js` 45/260 (17.3 %), 1/1, 0/3. The builders other than `Wall3D` are not reached by this task's scenes (the loaders and the walls are); each builder's task starts them from the numbers above. Cost if wrong: none (a record).

- **P5-T2-1, the conversion and the project (P5-A).** `sh3djs/src/scene3d.js` (1735 lines) is `sh3djs/src/view/scene3d.ts`, strict, in the view project (`tsconfig.view.json`), and joins the strict list; `scene3d.js` is gone from `APPLICATION_SOURCES` (`bin/lib/build-dist.mjs`) and from every `loadCore({ application: [...] })` list. The view project now references the triangulator project (`tsconfig.view.json` and `PROJECTS` in `bin/lib/core-files.mjs`) because `GeometryInfo3D` calls `new Triangulator()`. **Load order, measured:** `dev/index.html` loads `lib/triangulator.min.js` (line 32) before `lib/sweethome3d.min.js` (line 35), and `GeometryInfo3D` reads the `Triangulator` global only when `getIndexedGeometryArray` runs, so the order of the two scripts at load does not matter and the page's is the safe one. The classes are `class`es with their members typed (`ArrayLike<number>` for the vectors, `Float32Array` for the matrices and the bounds), the namespaces `Group3D`, `Appearance3D` and `GeometryInfo3D` hold the event, listener, texture-image and shared-vertex types. Cost if wrong: none (a build setting).
- **P5-T2-2, the members the page's JavaScript reads (P5-B).** `HTMLCanvas3D.js`, `HomeComponent3D.js`, `ModelPreviewComponent.js` and the JavaScript loaders read the scene graph directly: every public method of every class under its name (the instance getters and setters of the nodes, `Appearance3D` and `BoundingBox3D`; `Group3D.addChildrenListener` with `{childAdded, childRemoved}` listeners; `Node3D.addPropertyChangeListener(name, listener)`; `TransformGroup3D.isIdentity` and `areTransformationsEqual`), the fields `Group3D.children`, `Shape3D.geometries`, `Node3D.parent`, the arrays of `IndexedGeometryArray3D` and `IndexedTriangleArray3D` (`vertices`, `vertexIndices`, `textureCoordinates`, `textureCoordinateIndices`, `normals`, `normalIndices`), `Appearance3D.imageEntryName`, `defaultAppearance` and `defaultCullFace` (set by the loaders and `HomePieceOfFurniture3D.js`), the statics `Node3D.READING_MODEL` and its three siblings (read by `ModelLoader.js` at load), `Appearance3D.CULL_*` and `GeometryInfo3D`'s type constants and setters, `GeometryInfo3D.setContourCounts` (`DAELoader.js:866`). All are pinned by `scene3d.test.mjs` ("the names the page's other files read are kept", "the public fields ...") and by the load-order and global-names gates. `setContourCounts` keeps its argument and nothing reads it, as in the base (holes of a polygon are not triangulated: the strip counts hold the holes' vertices); the field goes with the day `DAELoader` converts and triangulates holes. Cost if wrong: a name the tests do not pin is a runtime `TypeError` in a page file that stays JavaScript.
- **P5-T2-3, what the conversion removed or typed without a number.** The `Math.fround` polyfill is gone (every engine the editor runs on has it, and the bridges' `Floats` already calls it unconditionally); `Appearance3D.clone` copies the attributes by name, `imageEntryName`, `defaultAppearance` and `defaultCullFace` included, which are the only fields a page file adds (grep of the page, defect 739 is the listener list); `Link3D.setPickable` of a link with no shared group still throws a `TypeError` (its message is now ours); the private helpers (`Node3D.firePropertyChange`, `BoundingBox3D.combinePoint`, `GeometryInfo3D.computeNormals`, `getFaceNormal`, `sequence`) are not read by a page file. `Box3D` keeps its twelve triangles along their diagonals, not Java3D `Box`'s six strips (Task 1's finding (c) stays: one surface, other split). Cost if wrong: a `TypeError` where a page file read a removed name; none is.
- **P5-T2-4, the float normals (defect 737), measured against Java3D.** `tests/unit/fixtures/page/scene3d/geometry-java-output.txt` holds the program (`GeometryDump.java`, run as a source file by OpenJDK 21 with `-Dj3d.rend=noop` on the three Java3D 1.6.2 jars named in Task 1's fixture) and 17 of its cases: Java3D's `GeometryInfo` and `NormalGenerator` on triangle grids, a box, strips, fans, quads and polygons. The flat normal of a triangle is `(p2 - p1) x (p0 - p1)` normalised with every operation rounded to a float, `1 / sqrt` included; computed so the page's triangles equal Java's bit for bit in the 12 plain and flat cases (`grid-0`, `box-0`, `box-44`, `diagonal-0`, `diagonal-44`, `strip-0`, `quads-texture`, `quads-unindexed`, `strips-texture`, `triangles-plain`, `polygon-0`, `polygon-44`; a zero's sign apart, as Task 1). The wall of `SceneDump.test.mjs` along a diagonal is now exact (its test said 8 of 20 differ). Page effect: the scene digests of 82 of the catalogue's 93 models change (`catalogue-base.txt` updated, no shape and no triangle count changes; the 11 models that give their normals are as before) and none of the 9 pixel images (`npm run e2e`, `scene-pixels.spec.ts`, no PNG changed). Cost if wrong: a normal one float off, not visible.
- **P5-T2-5, what Java's `NormalGenerator` does and the page's `GeometryInfo3D` does not (carry item 99).** Measured, not fixed, and pinned in `scene3d.test.mjs` as the counts of differing triangles (`grid-pi8` 18 of 18, `quadgrid-0` 18, `strip-44` 8, `fan-44` 5, `degenerate-0` 2): (a) with a crease angle Java smooths the faces that share an edge and sit within the angle (a connected group), with unit normals summed, the page adds every face that shares a vertex within `angle < crease - 1E-3` with unnormalised cross products (a different sum order and weighting); (b) the normal of a quad: Java's is the cross product of its diagonals, the page's the one of each of its two triangles (equal only for a planar quad whose triangles agree); (c) a face with no area (`degenerate-0`): 2 of its 4 triangles differ, which of Java's rules for it the page lacks is not measured. The orientation, vertices and texture coordinates of every triangle are equal in all 17 cases. Measured angle between the page's normal and Java's at matching corners: up to 13.2 degrees (`grid-pi8`, the crease of `Room3D`'s sides), 15.0 (`fan-44`), 21.8 (`quadgrid-0`, non-planar quads), 0.22 (`strip-44`), and a zero vector where Java has a normal (`degenerate-0`). Page paths that reach them: OBJ models with smoothing groups and DAE models without normals (crease pi/2), `Room3D`'s sides (pi/8), and any other `setGeneratedNormals(true)` caller; the quad difference is float-level for the planar quads of walls, rooms and the ground and up to 21.8 degrees for a non-planar one. **Cost if wrong:** these are visible shading differences from the Java editor, not last digits (not a regression against the base, which does the same). Fixing them (porting `NormalGenerator`) changes the shading and so the pixels of every smoothed model and needs new PNGs under a defect number: kept carried, and it is the owner's decision.
- **P5-T2-7, `setContourCounts` and its field (fix round 1).** Kept for now: `DAELoader.js:866` calls the method. Task 4, which converts `DAELoader`, removes the call, the method and the field `contourCounts` together. Cost if wrong: a write-only field until Task 4. Done by Task 4 (P5-T4-5).
- **P5-T2-6, the tests and the corpus.** `tests/unit/page/scene3d.test.mjs` (23 tests): the oracle comparison (12 exact, 5 pinned), one test per defect 737 to 743 (each fails on the base: run with `loadScenePage(['scene3d.js'])` on the base tree, as the report of Task 2 shows), the names the other files read, and the behaviour of every class (coverage 100 % of lines and functions, the branches but the four `super(...) || this` of tsc's output, recorded apart by the checker). The coverage record, the signature inventory and `catalogue-base.txt` are regenerated in the same commit. Cost if wrong: none.
- **P5-T3-1, the conversion and the project (P5-A).** `sh3djs/src/ModelLoader.js` (271 lines) and `sh3djs/src/OBJLoader.js` (1539) are `sh3djs/src/view/ModelLoader.ts` and `OBJLoader.ts`, strict, in the view project (`tsconfig.view.json`) and on the strict list; both are gone from `APPLICATION_SOURCES` (`bin/lib/build-dist.mjs`) and from every `loadCore({ application: [...] })` list. The API is the base's: `load(url, observer)` and `load(url, synchronous, observer)`, `clear()`, the observer's `modelLoaded`, `modelError` and `progression`, `ModelLoader.READING_MODEL` to `BINDING_MODEL`, the protected `getModelContent`, `parseDependencies` and `parseEntryScene` a loader overrides (`DAELoader.js` and `Max3DSLoader.js` still do, until Tasks 4 and 5). `Appearance3D`'s `setTextureImage` and `getTextureImage` take and give `null` (a texture that cannot be read). Cost if wrong: none (a rename).
- **P5-T3-2, the oracle (P5-C, P5-E).** `tests/unit/fixtures/page/models/obj-java-output.txt` holds `ObjDump.java` (Java's OBJLoader of bb90e71 on Java3D 1.6.2, run headless by OpenJDK 21 on top of Task 1's `SceneDump`; the steps are in its header) and Java's scenes for the corpus' OBJ models and the 12 extra cases of `tests/unit/support/obj-cases.mjs` (`node tests/unit/support/obj-cases.mjs <dir>` writes the archives and the case list); `obj-java-catalogue.txt` holds one digest line per model of the 93 of the catalogue (the shapes' sorted position keys in shape order, the shape and triangle counts). `OBJLoader.test.mjs` compares the page's scene with Java's shape by shape, in order, in positions, colours, shininess, transparency and texture presence (not the normals, carry item 99: 78 of the 93 catalogue models differ from Java only there). Result: the 93 digests, the corpus and the extras are equal. Cost if wrong: a gap in the oracle's reach (the normals).
- **P5-T3-3, what the loader does that Java's does not, kept (upstream JavaScript's behaviour).** A face with normals joins the first group that has its material unless the group is named `sweethome3d_...`; a line cut with a back slash goes on with the next one (P5-T3-9); no `TexCoordGeneration`; a damaged material library (a number that does not parse in it) gives the default materials to the whole model, where Java refuses the model; `d 2` gives a transparency of -1 where Java gives none (OBJLoader.java:1736-1738); `s` with no argument is read as smoothing on, where Java refuses the file; a colour the page does not set is not given Java's default (the dump prints `-`, compared as the default). Cost if wrong: a model whose faces Java groups differently (shape order and count; the triangles are the same: measured equal for the 93 models), a file with these three oddities that Java refuses and the page shows.
- **P5-T3-4, the defects (744 to 752, `docs/FORK.md`).** Each has its test in `OBJLoader.test.mjs`, shown failing on the base (`git show e01914e0:sh3djs/src/OBJLoader.js`: the numbers at `parseVector`/`parseNumber`, the indices at `createScene`, the groups at `parseObjectLine`, the materials at `parseMaterial`, the library at `parseDependencies`; `ModelLoader.js` for the queue). `obj-negative-indices` now loads and 49 digests of `catalogue-base.txt` changed (defect 749), in the same commit. Cost if wrong: a model that loaded at the base is refused (a file with a number Java refuses).
- **P5-T3-5, item 90 stays open.** The synchronous path is the base's call, `ZIPTools.getZIP(url, synchronous, observer)`; in a document it still fails at `responseType` (`ModelManager.load(content, true, ...)` is not used by a page file for a model; the editor's callers pass `false`), and the fix of item 90 is in `ZIPTools`. Its text now names `ModelLoader.ts`. Cost if wrong: none (nothing calls it).
- **P5-T3-6, the default materials are parsed at the first use.** The base also parsed them lazily, in the first `new OBJLoader()`; the conversion keeps that (`OBJLoader.getDefaultAppearances`, at the first model) and does not move it to the script's load, because `Floats.parseFloat` needs the runtime's BigInt (`runtime-floor.test.mjs` loads the core without it). The cache is a `static readonly` holder object, not a plain `static` field, because the strict check refuses a static field that is not `readonly`. Cost if wrong: none.
- **P5-T3-7, the FORK section and the corrected rows (fix round 1).** `docs/FORK.md` has its section for defects 744 to 752 and a page effect in every row; the corrections: 745 (Java throws `ArrayIndexOutOfBoundsException`, not an `IncorrectFormatException`: the page refuses the file at the end of the read because a check made as an index is read cannot know the vertices that follow, and the outcome, the file refused, is Java's), 747 (the base told a missing `jar:` entry once when the loader was idle; the defect is the busy case, the observers that throw and the loaders that throw before they tell their scene; the number is kept for those) and 749 (Java's code is OBJLoader.java:1687-1711 and :1748-1759; the page effect is frame.zip's `Back` losing its highlight, a recoloured piece of 47 models getting a shininess of 1/128 and `getMaterials` answering it). Cost if wrong: a document that misleads.
- **P5-T3-8, `Floats.parseFloat` has a fast path that is provably the exact answer (fix round 1).** The exact parse (BigInt) made a model's numbers slow: measured on this machine, 300 000 six-digit numbers took 940-955 ms exact, 192-198 ms with the fast path (`Math.fround(parseFloat(...))`, which is not Java's rounding, takes 16 ms); the 30 000-vertex OBJ with normals (1.8 MB, 180 000 numbers, parsed synchronously) 640-673 ms exact, 204-223 ms now. The path, in `sh3djs/src/bridges/Floats.ts` (`fastFloat`): a text of the plain shape (an optional minus, digits with an optional point and exponent, no space, plus sign or suffix) is read by the browser's `Number` (the decimal rounded once to a double), `f = Math.fround(d)`, and `f` is the answer when `f` is a normal float below the largest and `d` is farther than `4.44e-16 * d` (two doubles' units) from both midpoints of `f` with its neighbours; a nearer `d` (the zone where the decimal and its double may lie on two sides of a midpoint, or `d` is the midpoint), a subnormal, the overflow edge, zero, NaN, the special strings, hexadecimal and every other shape go the exact way as before. Why it is exact: the decimal x and its double d differ by at most half a unit of d, so unless a midpoint lies between them, or on d, round(x) = round(d); the margin is four times that. `tests/unit/core/FloatParseFast.test.mjs` proves it on 300 000 seeded random texts (short decimals, shortest texts of random floats, 1 to 30 digits with exponents from -50 to 49, integers with an `f`), 4 000 exact midpoints of two floats and their decimals just above and below (extra digits, a tail of 9s), the edges (smallest normal, subnormals, the largest float, overflow, zero, specials) and the double-rounding case itself (`1 + 2^-24` plus `10^-30`: the double is the midpoint, which ties to even `1`, and the exact answer is the float above), each against the exact path alone (`parseNumber` with a copy of the float format, not the object the fast path is keyed on); the 784 texts of Java's `float-parse.txt` and the runtime-floor tests (`exact()` is still reached first: no BigInt, `ReferenceError`) stay green. The change shows in the cases of defect 744's text. Cost if wrong: a float one unit off in a case the tests did not reach (the margin makes it implausible); the exact path stays one line away.
- **P5-T3-9, the back slash continuation is the base's, kept (fix round 1).** The first commit read it trimmed and appended the next line trimmed; that differed from the base for `f 1 \ ` and for a blank line after the back slash, and neither is Java's: Java has no continuation (OBJLoader.java reads the `\` as a token and refuses the file; the oracle case failed with `Found \ instead of an integer`). So the base's code is restored literally (the line tested untrimmed, the next line searched from its second character, appended as it is), and `OBJLoader.test.mjs` pins each case, passing on the base too. Cost if wrong: a file that Java refuses loads on the page (as at the base).
- **P5-T3-10, `ModelLoader.load` reads its flag as the base (fix round 1).** An observer in the third place makes the second a flag by truthiness, whatever it is (`undefined`, `null`, `0` give the asynchronous load); only an undefined third argument shifts. Restored from the typeof test of the first commit; pinned by a test that passes on the base too. Cost if wrong: none.
- **P5-T3-11, the queue's error paths (fix round 1).** Every path that gives up an entry goes through `failEntry`: `parserBusy` false, the observer's `modelError` told once, the next waiting entry started even when that `modelError` throws (it escapes to the browser as an observer's failure does). A loader that tells its scene before `parseEntryScene` returns and then throws (the observer's `modelLoaded` throws) is not told an error: the exception is rethrown, the queue having gone on (a flag, `sceneTold`). Tested with subclasses of `OBJLoader` standing for such loaders (the DAE and 3DS ones, still JavaScript, call the callback from a later timer). Cost if wrong: an entry stalls a queue in a case no loader reaches.
- **P5-T3-12, the Java comparison is per shape (fix round 1).** `shapeKeys` (`tests/unit/support/obj-cases.mjs`) compares each shape of the scene, in order, with its Java twin: appearance and sorted positions, without the normals; `sameShapes` of `scene-dump.mjs` compares the same with the normals, which differ (item 99), so it cannot be used whole. Measured: equal for the 93 models and every case. Cost if wrong: a shape grouping that equals Java's in positions but not in some attribute the key leaves out (emissive, cull).
- **P5-T3-13, no pixel image of `frame.zip` (fix round 1, review M1 declined).** The visible change of defect 749 is `frame.zip`'s `Back` losing its highlight and a faint 1/128 highlight on recoloured pieces; the spec's three homes and the armchair are byte-identical. A pixel image would pin a highlight in a model that no scenario of the editor's e2e suite shows, and the scene dump (`appearance specular=0.0 0.0 0.0 shininess=1.0`, compared with Java's in `obj-java-catalogue.txt`) already pins the cause. Cost if wrong: a change of that highlight's drawing is not caught by pixels (the scene dump still shows its inputs).

- **P5-T4-1, the order of the shapes of a 3DS mesh.** Java sorts a mesh's faces by their material's `hashCode()`, the identity hash of a `Material3DS` (`Max3DSLoader.java:654-669`: a face with no material first, the others by `material1.hashCode() - material2.hashCode()`, a stable sort), so its shapes come in an order that changes from one run to the next (carry item 67); the page orders them by the first face of each material (a face with no material first, then the materials in the order their first face appears in the file), faces of one material in file order. The shapes of one mesh are the same set as Java's (one per material, the same triangles); the tests match them without their order. Cost if wrong: none for the drawing (the shapes of a mesh do not overlap in order); a test that expects Java's order would fail on a hash that no program reproduces.
- **P5-T4-2, the conversion and the project (P5-A).** `Max3DSLoader.js` (1307 lines) and `DAELoader.js` (1051) are `sh3djs/src/view/Max3DSLoader.ts` and `DAELoader.ts`, strict, in the view project (`tsconfig.view.json`) and on the strict list; both are gone from `APPLICATION_SOURCES` and every `loadCore({ application })` list, and `ModelManager.js` finds them by `typeof` as before. Java3D computes the transforms of these loaders in doubles (`Transform3D`) and the vectors in floats (`Vector3f`): `sh3djs/src/view/DoubleMatrix.ts` is the double 4 x 4 matrix (column-major as `TransformGroup3D.setTransform` takes it, Java's `Matrix4d` operations the loaders use: product, inverse, translation, scale, the rotations and the quaternion) and the float steps use `Math.fround` where Java's `Vector3f` does. The group of a TransformGroup keeps its double matrix in a `Map` beside the scene graph, which stores it rounded once. Cost if wrong: a few units in the last place in a transform, which the tests would show against Java.
- **P5-T4-3, a failure gives the empty scene, and the observer is told.** Whatever fails in a loader (the file is not a 3DS or a COLLADA file, a number is missing, a mesh cannot be built, a name does not resolve) the observer gets an empty `Group3D` (no child): `ModelManager` turns it into "Unsupported 3D format" after trying the other loaders, as for the OBJ loader (P5-T3-3). The base told nothing when a mesh failed in the shape-building timer (3DS: defect 760) and kept a scene with a root transform and no shape when the parse failed (3DS), where the DAE parse caught every error and gave the empty group. Java throws in all of these (`IncorrectFormat3DException`, `SAXException`, a `NullPointerException`, an `EmptyStackException`: the cases of `3ds-dae-java-output.txt`). Cost if wrong: a damaged model would show the editor's error instead of an empty piece, never a hang.
- **P5-T4-4, a DOCTYPE in a COLLADA file.** `XmlReader` refuses any DOCTYPE (defect 565, ruling L1-D) and `DAELoader` keeps that: a COLLADA file with a DOCTYPE (a `<!DOCTYPE COLLADA ...>` some old exporters write) gives the empty scene, so `ModelManager` goes on to the next loader and finally reports "Unsupported 3D format", where Java reads the model (the `dae-doctype` case of the fixture has a shape). The reason is unchanged (an external entity is a read of an arbitrary URL, and nested entities a memory bomb); a model that needs it must be saved without. `tests/unit/core/XmlDoctype.test.mjs` pins the refusal. Cost if wrong: a model with a harmless DOCTYPE is refused; accepting it needs the reader to skip a DOCTYPE without entities, a Step 2 decision.
- **P5-T4-5, a polygon's hole, and `setContourCounts` removed (P5-T2-7).** Java3D's `GeometryInfo` cuts a `<ph>` polygon's holes out of it (contour counts); the page's `GeometryInfo3D` has no contour counts, so the base passed them to a field nothing read and the polygon and its hole were triangulated as two polygons: the hole is filled. Task 4 removes `setContourCounts` and the field, with their tests, and keeps the behaviour (the strip counts are the base's: the polygon's, then its holes'). `dae-polygons-hole` is the one DAE case whose triangles differ from Java's in positions (`DAELoader.test.mjs` pins it as ruled). A COLLADA model with holes in its polygons is rare (a window cut in a wall, from some CAD exporters). Cost if wrong: such a model shows a filled hole; the fix is contour support in `Triangulator` and `GeometryInfo3D`, a task of its own.
- **P5-T4-6, what is compared with Java.** `tests/unit/support/model-java.mjs`: the node lines of the scenes (the page's `Group` is Java's `BranchGroup`, a `-0.0` in a transform is a `0.0`: the matrix the drawing reads is the same), then each page shape against a still unmatched Java shape with the same appearance (`sameAppearance`: an attribute the page leaves unset where Java's default material gives it, as the emissive colour, matches; the texture's size is not compared, the harness's images are 0 x 0) and the same triangles and segments. The 3DS comparison includes the normals (Java's loader computes them and the page does, in floats); the DAE one leaves them out (carry item 99, Java3D's `NormalGenerator`) except for the three files that give their normals. `3ds-dae-java-output.txt` holds the program in its `#` lines and Java's scenes for the 112 models (the corpus' 3DS and DAE models, `max3ds-cases.mjs`, `dae-cases.mjs`), each a few hundred bytes, and says how to run it. Cost if wrong: a case written wrong shows as a difference with Java; a normal that the DAE comparison leaves out is item 99.
- **P5-T4-7, the defects (753 to 772, `docs/FORK.md`).** Each has its test, shown failing on the base (`git show 78cd103f:sh3djs/src/Max3DSLoader.js` and `DAELoader.js`; the tests run on an archive of that commit with the new support files). 3DS: 753 master scale, 754 unknown material name, 755 Object property names, 756 interleaved materials, 757 float normals, 758 duplicate node ids, 759 double transforms, 760 a mesh that cannot be built. DAE: 761 the first primitive (null against `[]`), 762 the first effect's NaN, 763 emission-only and shininess-only effects, 764 float transparency, 765 line strips, 766 three-value texture coordinates, 767 `<subject>`, 768 short transformations, 769 double transforms, 770 numbers read as Java reads them, 771 a primitive with no index, 772 UTF-8 names. Every other difference with Java that the cases measured is in P5-T4-1, -4, -5 or -6. The corpus snapshot lines of `dae-triangle` (761) and `dae-nested-transforms` (769) changed; the other nine and the 93 of the catalogue did not. Cost if wrong: none (each is a restored Java behaviour, or a failure turned into a refusal).
- **P5-T4-8, base behaviours kept.** (a) The diffuse colour of a COLLADA effect takes the first three values of its `<color>` and ignores the alpha, as Java does; the transparency is the `<transparent>` and `<transparency>` ones (the base's rules, in float: 764). (b) A TEXCOORD with no accessor in its source is read two by two (stride 2), as Java's default. (c) Java's `getIndices` special case (one `<p>` and one `<ph>` and one input) is kept, with the strip-count sum check that Java's `GeometryInfo` makes (`stripCounts sum inconsistent with number of vertices` refuses the file: the `dae-polygons-mixed` case). (d) An `<instance_material>` with a symbol that no primitive has gives its appearance to every shape of the instance (Java's second pass). (e) An `<instance_geometry>` whose url is another document's leaves the stack of the groups short, which Java refuses (`EmptyStackException`) and the page too (`SAXException`, the empty scene: `dae-instance-geometry-external`). Cost if wrong: a file that depends on one of these differs from Java.
- **P5-T4-9, the pixels (P5-D).** The scene-pixel spec of Task 1 draws OBJ models and built homes: no model of the editor's catalogue is a 3DS or a COLLADA file, so its canvases are byte-identical (`npm run e2e` below). The visible changes are the defects' (753, 756, 757, 759 for a 3DS model; 761 to 769 and 772 for a COLLADA one), none reaches a catalogue model. Cost if wrong: none for the catalogue.

## Next: carried from the viewcontroller wave

Written at the end of Step 1d (2026-11-27, plan 4's Task 9, as "Next wave (io, then viewcontroller): carried from Step 1d"), rewritten
at the end of the io wave (2026-12-01), of viewcontroller plans 1, 2, 3 and 4 (2026-12-03, 2026-12-03, 2026-12-04 and 2026-12-07; no further plan follows, so the list names none) and of the audit pass (2026-12-08): items 1-11 (`io/` and the
controllers), 14, 20-24, 27, 30-32, 36-38, 41, 42, 44, 46-59, 62, 64, 68-71, 75 and 76 are closed or resolved (the audit pass closed 21, 42, 53, 57, 68 and 70, each starting with its *Closed in the audit pass* note), items 26-31, 33-35 and 37-39 came from plan 1's tasks, 40-41 are plan 1's too, 42 came from its final review (ruling V1-FR-1),
43-49 are from plan 2's tasks, 50-59 from their deferred minors and plan 2's final review, 60-63 from plan 3's Tasks 6 and 7, 64-68 from its close, 69-70 from its final review and 71-76 from plan 4's tasks, 77-80 from the final review of the page-code wave's plan 1, 81 from plan 2's close, 82-88 from plan 3's tasks and final review, 89-93 from plan 3b's tasks, 94-98 from plan 4's tasks and final review and 99 from plan 5's Task 2. Item numbers
are kept, since the other documents cite them; the line numbers of an open item are those of the tree at the wave's close (2026-12-07) unless the item says otherwise, so
search for the text; a closed item keeps the lines of the plan that closed it (items 10, 11, 41 and 46 cite plan 2's and plan 3's lines, which later waves moved). No file is left (`npm run refactor:status`: 111 of 111 at stage 3): plan 4 took `PlanController` (19140 lines, 727 `any`) with items 6's 22 arrows, 10, 11, 24, 38,
41's three namespaces, 46's `PlanController` lines, 48, 59, 62, 64, 69, 71 and 75, and narrowed 42. Every controller, with its model floats, is done, and the audit pass ("The audit pass" above) closed the core's own items. What stays carried: page code (items 12, 13's `IncrementalHomeRecorder` line, 15, 16, 18, 19, 25, 28, 29, 33, 34, 40, 60, 65, 74, 95-98 and 99; 43, 61, 72 and 73 were closed by plan 3, 13 (but for that line), 17, 26, 39 and 45 by plan 4), which waits for the page-code wave and Steps 2 and 3, the vendored libraries
(no vendored library is left: items 35 and 63 were closed by libraries wave plan 1, item 66 and L1-T8-2 by plan 2, 2026-12-13; the page-code wave is under way: its plans 1, 2, 3, 3b, 3c and 4 are done, plan 2 being the rename of the `java.*` namespaces, plan 3 the bridges of the former `core.js` and `LengthUnit`, plan 3b the leaves of the other bundles, plan 3c the `Triangulator` and plan 4 the files that save, open and configure: the digest manager, the two catalogues, `UserPreferences`, `HomeRecorder` with its worker and `DirectHomeRecorder`; no file of the other bundles is left in JavaScript, and 28 page `.js` files are, the 3D builders and loaders and the view files among them), and item 67 (a Java identity hash's order, which a JS edition cannot reproduce: AP-A). **USER DECISION (2026-12-13):** the page-code wave renames the Java names (the `java.*` namespaces, `java.awt.geom.*` and `java.awt.BasicStroke`, done by plan 2; the `java.lang`-style helpers of the former `core.js`, done by plan 3; the Java-style names the other page files call stay to do as their files convert) to plain TypeScript names; the Java-pinned tests keep naming the Java class they are checked against. Steps 2 and 3 are not part of this list.
Items 1, 2, 4, 6, 10, 11, 14, 15, 17 and 18 are also under `docs/FORK.md`, "Findings left unfixed"; the others are recorded here and
in the earlier carry lists below. The batch-4 list further down is kept as history: each of its items is marked done in plan 4, closed
by a ruling, or carried here. Its Conventions paragraph holds, with plan 4's rulings: clones copy their fields and share nothing
(P4-D); the `Collator` bridge is ICU at Java's strengths (P4-F, PF4-5); an outline Java builds in floats is built through
`Path2DFloat` (PF4-6); a renamed field is a recorder-key change, listed for Step 2 (PF4-7). From plan 1 (final review, M6): a controller
property that Java types as a `List` or an array and compares before firing needs defect 296's local `Arrays.equals` check before it
fires, since the `PropertyChangeSupport` bridge compares arrays by identity (`docs/FORK.md`, defect 35); a controller's own float array
follows ruling V1-FR-2.

**`io/`** (items 1-3 closed by the io wave, 2026-12-01; the text that was here is in git history, the record is "The io wave" above)
1. *Closed (defects 251-286, 290; ruling P5-C).* Floats saved in every home: the writer and the reader use Java's floats
   (`Float.toString`, `Float.parseFloat`), the model setters and sums take `Math.fround` where Java stores a float: `videoSpeed` (262),
   the angles of `Room`, `Label` and the furniture (258-266), `scale` (267), the group's sums and `updateLocationAndSize` (268-277),
   `Home`'s default cameras (278) and the `move` of every class (279-286). The group's piece outlines are `Rectangle2D.Double` in
   OpenJDK 21, not the `Rectangle2D.Float` this item first said (defect 268): the float rounding is at the points the outlines are
   built from, which `Path2DFloat.createTransformedShape` now turns. Setters that compare their argument first round it (287, 290).
2. *Closed (defects 224, 225).* A point of one coordinate throws Java's `ArrayIndexOutOfBoundsException`.
3. *Closed (defects 226, 227, 244, 245).* A property named null: the exporter's sort throws as Java's does, the handler keeps the null
   name in a `Map` (and a property named `__proto__`).

**`viewcontroller/`**
4. *Closed (viewcontroller wave, plan 1, Task 3; defects 291-292).* The photo and video controllers divide and multiply in floats, as
   Java does, at all ten sites (the six of this item and the four of the 3D view's float, found by the differential run): values
   printed by OpenJDK 21 over every `AspectRatio` and the sizes 1 to 5000 (`tests/unit/fixtures/photo-aspect-ratio`). Found beside it,
   each fixed and numbered: the 3D view's ratio and the video speed take their float (293, 295), `Math.round(float)` is an int that
   saturates (294 and 300, the bridge `Math.roundToInt`), the camera path fires only for an unequal list (296), `PhotosController`'s `Float`
   (297), the NullPointerException messages (298, 302) and the ratio that is null or has no value (299, 301).
5. *Closed (Task 3).* `AspectRatio.getValue()` is narrowed at the division sites by one reader of the ratio's value in each class
   (`AbstractPhotoController` and `VideoController` at stage 3), and `HomeEnvironment.getVideoHeight` narrows it instead of casting
   it (PR-6): the model files stay at stage 3, 100 / 100 / 100.
6. *Closed for every file of the core (plan 2's files: `CompassController` (6 arrows), `ObserverCameraController` (6, defect 350) and `WallController` (4) are on the bridge
   (ruling V2-T3-1 for the compass, defect 350, V2-T6-1); `RoomController` has no degree or radian (V2-T7-2); the other files are named below).* JSweet's inline `toRadians` / `toDegrees`
   arrows, one ulp off Java's (defects 59 and 60): *`HomeController3D.ts` closed in plan 3, Task 4 (V3-T4-5, no defect)*; *`HomeFurnitureController.ts` closed in plan 3, Task 6 (V3-T6-1, no defect)*; *`PlanController.ts` closed in plan 4, Task 8 (V4-F, V4-T8-2): 9 of its 22 arrows had a witness and 3 more share their class's defect (the typed angle of a wall, a dimension line, a room side and a polyline segment: defects 548 to 551; their atan2 tool tips and the typed arc extent: 552 to 556), the other 10 went to the
   bridge with exhaustive searches recorded (`witness-search-task8.txt`); the text pattern finds 0 arrows in `sh3djs/src/core`.*
7. *Closed in plan 3, Task 6 (defect 432).* `HomeFurnitureController.ModifiedPieceOfFurniture` captured the properties into a plain `{}` read with prototype lookup, the `m[k]`
   idiom defects 144-146 and 197-204 removed from the model (batch-4 item 19, its controller part).
8. *Closed in plan 3, Task 7 (V3-T7-2; no defect: the arm that held the remover is gone).* `HomeController.ts:2489` removed a texture listener through a fresh `funcInst` wrapper, so the listener added at `:562` is never
   removed (batch-4 item 20).
9. *Closed in plan 3, Task 5 (no defect: the core threw a `TypeError`, now OpenJDK's message; `FurnitureController.test.mjs` "createHomePieceOfFurniture throws a NullPointerException for a piece with a property named null").* `FurnitureController.ts:488` sorts a piece's property names, a null one included, where Java's sort throws a
   `NullPointerException` (`FurnitureController.java:594`, `property.startsWith`; batch-4 item 22, its controller part). It is not the sort families of defect 417.
10. *Closed in viewcontroller plan 4, Task 3 (defects 464 and 465: the piece rectangle widened by the margin, the room path's margin square).* `PlanController`'s own margin squares, in doubles where Java's arguments are floats: `roomPath.intersects(x - margin, ...)`
    (`PlanController.ts:3326`, `PlanController.java:3651`) and the piece rectangle widened by the margin (`:2449`,
    `PlanController.java:2715-2716`); `Math.fround` each argument, as defects 97-103 and 157 did (batch-4 item 39).
11. *Closed in plan 4: the `:3100` half in Task 3 (defect 465, a dimension line of exactly `0.01f` is kept, scenario "a dimension line of 0.01 centimetre along a wall is kept"), the `:11299` half in Task 6 (defect 497: `WallResizeState` compares with `Math.fround(0.01)`).* `PlanController.ts:2768` and `:17607` drop the dimension lines shorter than the double `0.01`, where Java compares with the float
    `0.01f` (`PlanController.java:3100`, `:11299`): a line whose float length is `0.01f` is kept by Java and dropped by the JS (found in
    plan 4, Task 2).

**Page code** (`sh3djs/src/*.js`; Steps 2 and 3)
12. Recorder keys, for Step 2 (batch-4 item 12): `IncrementalHomeRecorder.js:723` sends each new model object's own properties under
    their JS names, less its class's `__transients`, and Step 2's server will read these records. Changes since the conversion, each
    to check against that reader:
    - plan 3 reordered a new object's keys in five classes (compared at 5250f39 and 4d5ad1f): `HomeEnvironment` (`groundColor` to
      `wallsAlpha` first, `observerCameraElevationAdjusted` after them), `Room` (`points` before `name`), `Polyline` (`dashOffset` and
      `closedPath` before `color`, `dashPattern` and the four style names after it), `Compass` (`timeZone` before `latitude` and
      `longitude`), `FurnitureCategory` (`furniture` before `name`);
    - `Wall` no longer sends `symmetric` (PR-9; `docs/FORK.md`, the `Wall.symmetric` entry);
    - `HomeFurnitureGroup`'s six JSweet names (`__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable`, ...) are now
      `groupResizable`, `groupDeformable`, `groupTexturable`, `groupDoorOrWindow`, `groupDropOnTopElevation` and `groupCurrency`, at the
      same places (PF4-7; `docs/FORK.md`, "Recorder keys renamed for Step 2");
    - a property named null adds `nullNamedProperty` to that object only (defect 32, `HomeObject`), and on a `Home`
      `nullNamedProperty` or `nullNamedVisualProperty` (defects 198 and 203); an object without one sends neither.
    Every other key of the catalogue and home furniture families and of `Home` keeps its name and place, pinned by
    `tests/unit/core/recorder-keys.test.mjs`.
13. *`HomeRecorder` done in plan 4, Task 6 (defect 711, ruling P4-T6-8); `IncrementalHomeRecorder.js:733` stays.* A content property named `__proto__` sets a prototype in the page's recorders (`HomeRecorder.js`, `searchContents`;
    `IncrementalHomeRecorder.js:733`) (batch-4 item 23).
14. *Done in plan 2, Task 4 (defects 361-363, ruling V2-C; the Known limits entries of `docs/FEATURES.md` are gone).* `UserPreferences.js:309`
    (`setSupportedLanguages` fired `LANGUAGE` with an undefined `language`: 361), `:1020` (`setAutoCompletionStrings` compared the lists by identity, so it
    always fired: 362) and `:1500` (`RecordedUserPreferences` took the `rulersVisible` default from `isMagnetismEnabled()`: 363) (batch-4 item 29).
    The same `setSupportedLanguages` compares `this.supportedLanguages != supportedLanguages` by identity too: item 45.
15. The photo and video actions of `HomeController` (`createPhoto`, `createVideo`, `createPhotos`) and the photo and video views of
    `JSViewFactory` are empty stubs (defect 11's reach; batch-4 item 29).
16. `HTMLCanvas3D.removeNodeListeners` (`HTMLCanvas3D.js:903-914`) never removes the `COLOR` listener of a removed `Light3D`
    (`:631-644`), added for a name and so listed as a `PropertyChangeListenerProxy`; with defect 106's bridge the fix is one call,
    `getPropertyChangeListeners("COLOR")`, or reading `getListener().canvas3D` of each proxy (batch-4 item 40).
17. *Closed in plan 4, Task 3: defects 668 and 669 (`DefaultFurnitureCatalog.ts`).* `DefaultFurnitureCatalog.js`: its `PropertyKey` has no `MODEL_FLAGS` (Java's `modelFlags`, `DefaultFurnitureCatalog.java:320`,
    `:815`), so `:303` reads the key `undefined#<index>` and a `modelFlags#<index>` entry becomes an additional property; and `:276`
    builds a `creationDate#<index>` with a 0-based month, a month later than Java's `SimpleDateFormat("yyyy-MM-dd")`
    (`DefaultFurnitureCatalog.java:789`). No bundled catalogue has either entry today (found in plan 4, Task 3; PF4-4).

**Bridges** (`sh3djs/src/core.js`)
18. The `Collator` bridge is ICU, not Java's `RuleBasedCollator` table (PF4-5): spaces and hyphens ignorable at PRIMARY in Java, `ß`
    and `Œ` expanded at SECONDARY, the letters Java's table lacks after `z`; 52 of the 436 bundled category sorts differ, and the
    PRIMARY key bytes keep the spaces and punctuation Java's leave out (`docs/FORK.md`, "Findings left unfixed"). A port of Java's
    default rules, or a pre-pass for its ignorables, would remove them.

**Dev harness** (`dev/`, never deployed)
19. The e2e run's PHP server logs `JIT is incompatible with third party extensions that override zend_execute_ex(). JIT disabled.` at
    its start and `mkdir(): File exists in /tmp/render-dev-e2e/writeData.php on line 25` at each save (four in a run): upstream's
    `dev/writeData.php` creates a directory that exists, and the machine's PHP configuration enables the JIT. No test outcome depends
    on them; an `is_dir` test before `mkdir` and the harness's PHP flags would silence them (batch-4 item 41).

**Tooling**
20. *Done* (boxed half: the io wave, Task 2; `*Property` half: viewcontroller plan 3, Task 1, V3-T1-1). `overload-shared` (`bin/lib/java-signatures.mjs`)
    needed a ruling on boxed and `*Property` twins (which `shadowing()` treats as one shape). *Its boxed-twin half is done in the io wave
    (Task 2)*: `XMLWriter.writeFloatAttribute` and `writeLongAttribute` are form-2 families, one overload signature per shape, the boxed
    shape sharing the primitive's branch (docs/AUDIT.md). *Its `*Property` half is settled* (docs/AUDIT.md, "`*Property` twins"; the null of the pairs, V3-T5-2): the three
    `FurnitureController` pairs (`toggleFurnitureSort`, `sortFurniture`, `toggleFurnitureVisibleProperty`) are form 1, both shapes tagged
    on one plain `string` signature; form 2 with one tagged overload signature per shape is allowed (a note); no code changed.
21. *Closed in the audit pass, Task 3 (AP-T3-3): `tupleParameters` follows a chain of plain aliases to the tuple, and stops at a circular one; `tests/unit/java-signatures.test.mjs`, "follows an alias of an alias"; `npm run audit:signatures` writes the same `java-signatures.json` (no byte differs).* The signature audit followed one type alias to a tuple (`bin/lib/java-signatures.mjs:1338-1347`), not an alias of an alias
    (`type A = B`, `B` the tuple): it reports the diagnostic `tuple overload: ... not written as a tuple type or a plain alias of one`
    instead, which fails safe (deferred minor of plan 4, Task 4).
22. *Closed in the final review's fix round* (c959c2f): `tests/unit/core/Path2DFloat.test.mjs` now has the zero-size ellipse (a path
    of coinciding points) and the `-0` width ellipse (a flat path), with OpenJDK 21's values; the bridge was right (deferred minor of
    plan 4, Task 5's second re-review).

**Found by the io wave** (for the viewcontroller wave; the convention is ruling T6-4, "Rulings of the io wave")
23. *Done in viewcontroller plan 1, Task 7, for its 13 classes only (defects 325-337; `docs/FORK.md`, "Java's floats at the model's float
    parameters"; the model's other float parameters are item 42, ruling V1-FR-1)*. `Wall`, `Room`,
    `Label`, `Polyline`, `DimensionLine`, `Compass`, `Camera`, `ObserverCamera`, `CatalogPieceOfFurniture` (and `CatalogLight`,
    `CatalogDoorOrWindow`, `CatalogShelfUnit`, `Sash` through or beside it) took a double where Java's float parameter takes its float:
    `Math.fround` now sits at entry of each Java `float` and `Float` parameter of the public constructors and mutators, float arrays
    included (ruling V1-T7-1: copied arrays hold the floats; a kept reference stays when every element is a float, else a rounded copy);
    defect 337 rounded `Compass`'s default latitude and longitude. The 35 non-float sizes of the bundled catalogue hold their floats, and
    `setWidth(piece.getWidth())` on a home copy fires nothing. Item 24 (the hit-test queries) stays with plan 4; the catalogue page code's
    own double arithmetic is item 39, `LightSource` and `BoxBounds` item 37.
24. *Closed in viewcontroller plan 4, Task 5 (defects 484-491, ruling V4-T5-5: the hit-test queries of `Room`, `Polyline`, `Label`, `HomePieceOfFurniture`, `DimensionLine`, `Wall`, `Compass` and `ObserverCamera` round their float parameters at entry, in the model; `intersectsRectangle` and `HomeFurnitureGroup.containsPoint` hand theirs to receivers that round). The text below is what was carried.* (Plan 4; the controller's own calls of the region of Task 3 round their float arguments, defects 464-468: `getReferenceWall`, `getClosestPath`, `getResized*At`, `getWallStartAt`, `getRoomNameAt` ... at entry, T6-4; the model queries still take the rounded values.) The furniture classes' hit-test queries (`containsPoint`, the `is*PointAt` methods, `isNameCenterPointAt`, `intersectsRectangle`)
    take Java float parameters that `PlanController` passes as doubles, unrounded (defect 290 rounded the mutators only): round at
    entry as item 23, or in the controller's call, and settle which with the same witness search as defects 110-141.
25. Speed of a saved home: after Java's floats, saving is about 5 times slower and opening about 1.35 times (about 7 µs per float
    written, 3 µs per float read; the golden `furniture.xml` exports in 1.3 ms instead of 0.25 ms and reads in 1.5 ms instead of
    1.1 ms). The page already saves periodically (final review of the io wave, M3): `AutoRecoveryManager`
    (`sh3djs/src/SweetHome3DJSApplication.js:853-889`) writes each modified home through the same exporter every
    `getAutoSaveDelayForRecovery()` milliseconds, and `dev/index.html` turns it on (`autoRecovery: true`), so each of those saves pays the
    same 7 µs per float written (about 1 ms more for a home the size of the golden `furniture.xml`). *Partly done in the page-code wave, plan 3, Task 4
    (P3-T4-4, P3-T4-10): `Floats.toString` has an exact fast path (the browser's number printing, declining what it cannot prove, 20 000 floats of OpenJDK 21 and
    3.6 million compared with the exact arithmetic); the golden export takes 0.69 ms in the unit harness (1.33 ms before; the floor without the floats' text is 0.31 ms), 4.4 to 1.4 µs per float in a plain realm. Not closed: it is above the 2 times of 0.25 ms (0.5 ms) that closes it.
    What is left is the read (`Floats.parseFloat`, 3 µs per float, the exact arithmetic on BigInts) and the 0.38 ms the fast path still costs: a faster
    parse, or fewer probes per float (a binary search over the lengths; the decision is monotone in the length).*

**Found by the photo and video family** (viewcontroller wave, plan 1, Task 3; none is reached by the page today, whose photo and video
dialogs are stubs: item 15)
26. *Done in page-code wave plan 4, Task 4 (defect 677, P4-T4-6).* `UserPreferences.js` had no `getPhotoRenderer` and `setPhotoRenderer`, which `PhotoController` and `VideoController` call
    (`UserPreferences.java:1307-1322`): the d.ts of the core declares them (`types/sweethome3djs.d.ts`) for the controllers; the page's
    class needs them (and the `PHOTO_RENDERER` property) before the photo and video dialogs exist.
27. *Done in viewcontroller plan 2, Task 2 (defects 343, 344 and 345, one commit each: V2-T2-1; `docs/FORK.md`): the `wallsAlpha` constructors and the
    three float setters round, `getVideoHeight` saturates through `Math.roundToInt`, `setVideoAspectRatio(null)` throws Java's message. The text below is
    what was found.* `HomeEnvironment` (a model file at stage 3, so carried, `docs/FORK.md`, "Findings left unfixed"): `getVideoHeight` rounds with
    `Math.round`, where Java's `Math.round(float)` saturates (`Math.roundToInt` is the fix: a width of 2147483647 at 1:1 gives
    2147483648, Java 2147483647); `setVideoSpeed(float)` keeps a double as it came (`1.3`, Java `1.2999999523162842`), as the other
    float setters of the environment may (`wallsAlpha`, the photo and video sizes are ints), item 23's class; `setVideoAspectRatio(null)`
    throws the runtime's `TypeError` message, not Java's.
28. The wrapper values of `AspectRatio` (`4.0 / 3`, `2.4`, ...) are doubles where Java's `Float`s are floats: the controllers take
    `Math.fround` of the value at each use. Holding the floats in the enum (`Math.fround(4 / 3)`) would let them go; it changes what
    `getValue()` returns; `AspectRatio` was not in item 23's list (plan 1, Task 7), so this stays carried with the controllers' uses.
29. A Java comparison of two `String` or `Float` objects by `!=` (`PhotoController.setRenderer`, `PhotosController.setFileFormat`,
    `setFileCompressionQuality`) compares references: Java goes on to fire for equal values held in two objects, and
    `java.beans.PropertyChangeSupport` then stops it, as it does for the JS edition's value comparison, so no event differs. Nothing to
    fix; listed so the next reading of those setters does not look again.
30. *Closed in plan 3: `HomeController3D` (Task 4) and `HomeController` (Task 7, V3-T7-2) lost the arm of their listeners at stage 2 (V3-E), and the four photo controllers converged in Task 7 (V3-E', V3-T7-8).* The weak reference of each
    listener nested in a controller (`WeakReference`, ruling PR-4) is a plain field in the JS edition, and the branch for a cleared reference is gone from every controller: `FurnitureCatalogController` (V1-T6-2), `HomeController3D`
    (`HomeController3D.java:1365`), `HomeController` (`HomeController.java:519`, `:543`, `:567`, `:610`) and the photo family (`AbstractPhotoController`, `PhotoController` twice, `PhotosController`, `VideoController`, whose five
    hand tests that cleared the field went with the arm). `HelpController`, the only other Java class with one, is absent from the fork (item 40). No entry is left under "Kept by a ruling" for it.

**Found by the wizard family** (viewcontroller wave, plan 1, Task 4)
31. *Closed in viewcontroller plan 3, Task 3 (defect 403).* `BackgroundImage` (a model file at stage 3, not in item 23's list, so carried, `docs/FORK.md`, "Findings left unfixed"): its
    constructor holds the doubles it is given (`new BackgroundImage(c, 123.4, ...)` holds `123.4`, Java's `float` parameters the float
    `123.4000015258789`). The wizard gives it floats since defect 303; the page's other callers (`HomeXMLHandler` reads floats) do too.
32. *Closed (viewcontroller wave, plan 1, Task 4, fix round 1; defects 304 and 311).* Item 29 missed one case: `Float` objects compared
    by `!=` replace each other for 0 and -0, which `Float.equals` tells apart, so Java fires where a value comparison does not.
    `BackgroundImageWizardController.setScaleDistance` (defect 304) and `PhotosController.setFileCompressionQuality(Float)` (defect 311:
    `0f` then `-0f` fires `0.0 -> -0.0` in Java) compare with `Object.is`.
33. The page's background image and texture wizard views (`sh3djs/src/JSViewFactory.js`, `createBackgroundImageWizardStepsView` and
    `createImportedTextureWizardStepsView`, page code) handle an image that cannot be read otherwise than Java's Swing panels
    (`BackgroundImageWizardStepsPanel.java:480-561`, `ImportedTextureWizardStepsPanel.java:620-697`): Java keeps the image held when
    the file cannot be read (dialog `imageChoiceError`, with the file's name) and sets a null image only when the read content is not
    an image (dialog `imageChoiceFormatError`); the page sets a null image in both cases and alerts `imageChoiceErrorLabel.text` (the
    label Java shows beside the chooser when a dropped or chosen file failed). The page reads the image asynchronously (`FileReader`,
    then `Image`), Java on its image loader thread, both calling the controller once the read ends, so the controller sees the same
    calls in the same order. An image of zero size: Java's `ImageIO` cannot read one (the format error); the page's `Image` takes it
    with a width of 0 and sets it. The controllers do not read contents: their part is pinned by the wizard tests (a null image keeps
    Next disabled at the first step, no edit). Steps 2 and 3 take the views.
34. `JSViewFactory.createImportedFurnitureWizardStepsView` returns null: the furniture import wizard has no view in the page, so
    `FurnitureController.importFurniture` and `FurnitureCatalogController`'s import and modify actions cannot open it (its
    `getStepsView().getIcon()` would throw at `finish()`). The controller is tested on its own (Task 4); the view waits for Steps 2 and 3.

**Found by the choice and catalogue controllers** (viewcontroller wave, plan 1, Task 6)
35. *Closed in the libraries wave, plan 1, Task 2 (defect 566): our own `javax.swing.undo` throws a real `CannotUndoException` / `CannotRedoException` with a null message, as Java.* The vendored `sh3djs/lib/vendor/swingundo.js` throws a bare `Error` for a second `undo()` or `redo()` (`AbstractUndoableEdit`:
    `CannotUndoException`'s constructor returns `_super.call(this) || this`, which is a new `Error`): the exception is no instance of
    its class, has no `__classes` and an empty message where Java's is `null`. `PageSetupController.test.mjs` tells the two apart by
    their place in the trace. Fix in the vendored class (or its bridge in `core.js`) when a controller must catch it.
36. *Resolved by Task 7 (ruling V1-T7-1)*. `ModelMaterialsController.setModelRotation(float[][])` and the other controllers' float arrays
    hold the caller's array by reference, as Java does; "every Java float parameter" of item 23 covers float arrays, so
    `CatalogPieceOfFurniture`'s `modelRotation` is rounded into its deep clone (defect 333), and `Room`, `Polyline` and `CatalogShelfUnit`
    round their points, dash pattern and shelf elevations (defects 326, 328, 335). A controller's own float array follows ruling V1-FR-2
    (V1-T7-1's kept reference: the caller's array when every element already is a float, else a rounded copy): done for
    `ModelMaterialsController.setModelRotation` and `ImportedFurnitureWizardController.setModelRotation` (defects 338, 339) in the final
    review's fix round; plans 2-4 apply it to the float arrays of their controllers.
37. *Closed: `Baseboard` in viewcontroller plan 2, Task 2 (defect 342; the swap of the public constructor kept), `LightSource` and `BoxBounds` in plan 3,
    Task 3 (defects 404 and 405).* `Baseboard` (a model file at stage 3, not in item 23's list, so carried): its constructor holds the doubles it is given
    (`new Baseboard(7.62, 10.1, null, null)` holds `7.62` and `10.1`, Java's float parameters the floats `7.619999885559082` and
    `10.100000381469727`), and swaps thickness and height as Java's public constructor does (`this(height, thickness, ...)`,
    `Baseboard.java:47-49`, kept on purpose, the test pins it). `BaseboardChoiceController` takes the floats of what it is given
    (defect 316), so a baseboard of the room or wall controllers reaches it as stored.
    Likewise `LightSource` (`LightSource.ts:43-48`; `LightSource.java:40`, `:48`: `float x, y, z`) and `BoxBounds` (`BoxBounds.ts:40-46`;
    `BoxBounds.java:42-43`: `float xLower, yLower, zLower, xUpper, yUpper, zUpper`) hold the doubles their constructors are given
    (ruling V1-T7-R2: stage-3 model files outside item 23's list, carried beside `Baseboard`); the page's reader builds both
    (`DefaultFurnitureCatalog.js:558-563`, `:611-613`).
38. *Closed for every controller: plan 1's seven (below), plan 2's ten, `HomeFurnitureController` in plan 3, Task 6 (defect 433) and `PlanController` in plan 4, Task 2 (defect 460, V4-T2-5).* `add/removePropertyChangeListener(Property, listener)` with a null property: Java throws a `NullPointerException` at `property.name()`; the
    core passes the null to `PropertyChangeSupport`, which ignores it. Fixed in plan 1's files by defects 318-324 (`BaseboardChoiceController`,
    `PageSetupController`, `TextureChoiceController`, `ModelMaterialsController`, `AbstractPhotoController`, `VideoController`,
    `WizardController`; ruling V1-T6-R1, `docs/FORK.md`). *Done in plan 2, Task 3: `CompassController` 348, `ObserverCameraController` 352, `Home3DAttributesController` 354; Task 4: `LevelController` 358,
    `UserPreferencesController` 360; Task 5: `PolylineController` 366, `LabelController` 369, `DimensionLineController` 376; Task 6: `WallController` 383; Task 7: `RoomController` 388.* None is left (checked with `grep "public addPropertyChangeListener(property"`, V4-T2-5). `Home` and
    `HomeObject` take a property name string, not an enum: they are not the idiom.

39. *Closed in plan 4, Task 3: defects 664 and 665 (`DefaultFurnitureCatalog.ts`, `DefaultTexturesCatalog.ts`).* `sh3djs/src/DefaultFurnitureCatalog.js` computes in doubles where Java's `DefaultFurnitureCatalog` works in floats (page code, found by
    plan 1, Task 7): the wall thickness and distance of a door or window (`:337-340`), the model rotation (`:450-452`), the sashes
    (`:498-502`: `parseFloat(...) / width`, `* Math.PI / 180`), the light sources (`:558-563`), the shelf elevations (`:584`) and the shelf
    boxes (`:611-613`). The model rounds each value it is given (defects 333-336), so a quotient can differ from Java's float quotient in the
    last bit; the page's `width` and `depth` are the parsed doubles, not floats. No bundled value was found to differ; when the page is next
    edited, `Math.fround` the operands as Java's floats. The page-reader tests (`CatalogPieceOfFurniture.test.mjs`) expect the floats of the
    page's arithmetic. The reader also rounds twice where Java rounds once: `Math.fround(parseFloat(s))` goes decimal to double to float,
    Java's `Float.parseFloat(s)` decimal to float, and the two differ for a decimal close to halfway between two floats (none of the bundled
    values does; the `DefaultUserPreferences` test computes its expectations the same twice-rounded way). The core's `Float.parseFloat`
    bridge (`sh3djs/src/core.js`, P5-C) rounds once: the page should read its floats through it.
40. (Found by plan 1, Task 2.) Java's `ViewFactory.createHelpView(UserPreferences, HelpController)` (`ViewFactory.java:225`) and
    `HelpController` are absent from the fork: `HelpView` is an interface only, nothing calls the factory method and the page has no help
    view. Port both when a help view is built (Steps 2 and 3); `docs/FORK.md`, "Findings left unfixed".
41. *Closed at plan 4's close:* `PlanController.ts`'s three nested namespaces are at stage 3 with the checker classing them as `namespaceMerge` (the viewcontroller record's `emitted.namespaceMerge` was 28 then; 25 when measured on 2026-12-08, `PlanController.ts` 4 to 2 and `HomeView.ts` 1 to 0 after the audit pass's fix wave). The text below is what was found and fixed on the way. (Found by plan 1, Task 4; the checker, to fix before plan 3's files, corrected by the final review, I3.) `bin/lib/set-aside.mjs`
    classes Ruling H's `emitted` branches (`super(...) || this`, a namespace's `X || (X = {})`) but misses the `X || (X = {})` of a
    namespace nested in a namespace. Task 4 hand-classed the nested ones as dead idioms (ruling U-1), which counts them as leftovers to
    remove rather than as emitted. Plan 2's ten files hold only top-level `namespace X {` blocks (no nested namespace); the nested ones
    are in `HomeController3D.ts` (`:1522` `TopCameraState`, `:1732` `ObserverCameraState`; plan 3) and `PlanController.ts` (`:11660`
    `SelectionMoveState`, `:16459` `SelectionState`, `:17462` `WallDrawingState`; plan 4) (`grep -n '^ \+export namespace'`).
    `refactor:status --file HomeController3D.ts` lists `1522:35` and `1732:40` as "real branch": the branch sits just after the nested
    namespace's name, while `emittedRanges` marks the closing brace, which is why it misses them. Teach the checker that position, with a
    test, before plan 3, and re-run `refactor:status` over the files at stage 0.
    *Done in viewcontroller plan 3, Task 1 (V3-T1-2)*: `emittedRanges` marks, for a namespace nested in a namespace, the text from the end of its
    name through its opening brace (two columns), and no longer its closing brace; `refactor:status --file` lists `1522:35` and `1732:40` as
    `namespaceMerge`. The record's `emitted.namespaceMerge` changed for the two stage-0 files only (`HomeController3D.ts` 1 to 3,
    `PlanController.ts` 1 to 4); the 40 stage-3 files hold no nested namespace and keep their record.

**Found by the final review of plan 1** (ruling V1-FR-1)
42. *Closed in the audit pass, Task 2 (the sweep, AP-B; defects 559-561; rulings AP-T2-1 to AP-T2-7).* Every public and protected member of the model with a Java `float`, `Float`, `float[]` or `float[][]` parameter (265 in
    `tests/unit/core/java-signatures.json`: 217 in classes the TypeScript implements and 48 `Catalog*` and `Selectable` members, below) is a line of the table of `tests/unit/core/model/model-float-parameters.test.mjs` (`Class:<Java line>`), checked against the
    inventory by the file's first test and driven with doubles that are not floats. The sweep found three classes unrounded, one defect each: `Compass.GeographicPoint`'s constructor (defect 559; no result shows today),
    `BackgroundImage.getScale` (defect 560: the five parameters and the `(float)` of the quotient, which undoes P3-C for that method) and the two `HomeFurnitureGroup` constructors with a float angle (defect 561, with
    an OpenJDK 21 witness). Every other member rounded already, by the defects of item 23's 13 classes (325-337), 340-345, 397-407 and 484-491: the 24 `Catalog*` constructor shapes upstream's adapter erased have no TypeScript
    shape (AP-T2-2), the kept `Catalog*` shapes and `CatalogShelfUnit` are pinned by defects 333-336's tests, and `Selectable`'s three abstract methods are the hit tests and `move` of the classes above.
    A class no controller reaches no longer stays here: nothing of item 42 is open.
    What was found and done before the audit pass:
    The model's `float`, `Float` and float-array parameters of public constructors and mutators that still store a double (each a
    stage-3 model file outside item 23's 13 classes; lines of `git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/<Class>.java`):
    - *Done in plan 2, Task 2 (defect 340).* `Level`: the constructors (`Level.java:55`, `:68`: `float elevation, floorThickness, height`), `setElevation` (`:121`),
      `setFloorThickness` (`:140`), `setHeight` (`:159`); reached by `LevelController` (plan 2), `HomeController` and `PlanController`
      (`PlanController.ts:3494`, plan 4).
    - *Done in plan 2, Task 2 (defect 341).* `TextStyle`: the constructors (`TextStyle.java:47`, `:51`, `:59`, `:67`: `float fontSize`) and `deriveStyle(float)` (`:164`, the core's
      `deriveStyleWithFontSize`); reached by `DimensionLineController` (`DimensionLineController.ts:687`, plan 2), `PlanController` and the
      page (`PlanComponent.js`).
    - *Done in plan 3, Task 3 (defect 400).* `HomeTexture`: the constructors (`HomeTexture.java:60`, `:73`, `:85`, `:99`, `:114`: `float xOffset, yOffset, angle, scale`); built
      by the page's texture components and reached by the wall, room and furniture controllers.
    - *Done in plan 3, Task 3 (defect 401).* `HomeMaterial`: the constructors (`HomeMaterial.java:42`, `:50`: `Float shininess`); built by the page's materials component.
    - *Done in plan 3, Task 3 fix round 1 (defect 407).* `CatalogTexture`: the constructors (`CatalogTexture.java:64`, `:79`, `:93`, `:109`: `float width, height`); the texture wizard gives
      it floats (defect 306), the page's `DefaultTexturesCatalog.js` `parseFloat` doubles.
    - *Done in plan 3, Task 3 (defect 402).* `HomePrint`: the constructors (`HomePrint.java:56`, `:77`: the paper sizes and margins and `Float planScale`); built by the page's
      page-setup view and reached by `PageSetupController` (plan 1, which passes it as given) and `HomeController` (plan 3).
    - *Done in plan 3, Task 3 (defect 397); the controller's parse (`:790`) done in plan 3, Task 6 (defect 430).* `Transformation(String, float [][])` (`Transformation.java:40`, the matrix kept as given): `HomeFurnitureController.ts:790` builds the
      preset matrices with `parseFloat` (Java parses floats), so they differ from a loaded piece's float matrices under `Arrays.deepEquals`;
      the page's `ModelPreviewComponent.js:367` also builds them from three.js doubles.
    - *Done in plan 3, Task 3 (defects 398 and 399).* `HomeShelfUnit.setShelfElevations(float [])` (`HomeShelfUnit.java:99`, a copy) and `HomePieceOfFurniture.setModelRotation(float [][])`
      (`HomePieceOfFurniture.java:1460`, a deep clone; `HomePieceOfFurniture.ts:1400`): Java copies, so ruling V1-T7-1 says the copies
      hold floats.
    - Already carried, the same rule (`Baseboard` and `HomeEnvironment` done in plan 2, Task 2: defects 342-345; `LightSource`, `BoxBounds`, `BackgroundImage` done
      in plan 3, Task 3: defects 403-405): `Baseboard` (`Baseboard.java:47`, and `getInstance` `:74`), `LightSource` (`LightSource.java:40`, `:48`)
      and `BoxBounds` (`BoxBounds.java:42`) (item 37); `BackgroundImage` (`BackgroundImage.java:45`, `:57`; item 31); `HomeEnvironment` (`setVideoSpeed`
      `HomeEnvironment.java:599`, and its `wallsAlpha` constructors `:106`, `:117`, `:128`, `setWallsAlpha` `:363`,
      `setSubpartSizeUnderLight` `:402`; item 27, with `getVideoHeight`'s saturation).

    The rule: each plan rounds, with item 23's idiom (T6-4: `Math.fround` at entry of each Java `float` and `Float` parameter, arrays by
    ruling V1-T7-1) and one defect per class, the model classes its controllers reach. Plan 2 (Task 2 done: `Level`, `TextStyle`, `Baseboard` and
    `HomeEnvironment`, defects 340-345; the ten plan-2 controllers reach no other class with an unrounded float parameter: V2-T2-N): at least `Level`, `TextStyle`,
    `Baseboard` and `HomeEnvironment`, and what the `Wall`, `Room`, `Label`, `DimensionLine`, `Polyline`, `Level`, `Compass`,
    `ObserverCamera`, `Home3DAttributes` and `UserPreferences` controllers reach. Plan 3: `Transformation` (`HomeFurnitureController.ts:790`
    parses with `parseFloat`), `HomeShelfUnit.setShelfElevations`, `HomePieceOfFurniture.setModelRotation`, `HomeTexture`, `HomeMaterial`,
    `HomePrint` (`HomeController`), `BackgroundImage` (`HomeController.ts:2038`), `LightSource` and `BoxBounds` (the furniture controllers).
    Plan 3 is done (Task 3, defects 397-407; V3-T3-1 to V3-T3-N): `CatalogTexture` is closed by defect 407 (`HomeController.java:2380`, V3-T3-2). Plan 4: `PlanController` reached the model's hit-test queries, which now
    round at entry (item 24, defects 484-491; with 210-217, 100-103, 140-141 and 290 before it), and `Wall`'s int conversions (defect 520).

**Found by plan 2, Task 4** (viewcontroller wave)
43. *Closed in P3-T7 (defect 611): `LengthUnit.ts` works in floats.* `LengthUnit.js` (page code) computes in doubles where Java's `LengthUnit` works in floats: `inchToCentimeter(length)` is `length * 2.54`
    (`LengthUnit.js:235-237`) where Java's is `length * 2.54f` (`LengthUnit.java:701-703`), `footToCentimeter` `length * 2.54 * 12` (`:243-245`) where Java's is
    `length * 2.54f * 12` (`:708-710`), and the limits of the inch units are those (`getMaximumLength` `LengthUnit.js:573-575` and its three siblings, `LengthUnit.java:342-344`).
    Printed by OpenJDK 21 (`tests/unit/fixtures/level-preferences-controllers/java-output.txt` holds the limits, "@ UPC clamps"): `INCH.getMaximumLength()` is the float
    `99974.41` (the page's double `99974.40000000001`, `99974.4` as a float); `INCH.unitToCentimeter(3.5f)` is `8.889999` (the page's, rounded to a float, `8.89`) and
    `FOOT_DECIMALS.unitToCentimeter(118.125f)` is `3600.4502` (page `3600.45`; both from the fixture's "@ unit conversions", which also prints
    `INCH.unitToCentimeter` of 10.5, 4, 96, 120 and 6, the values the inch tests of `LevelController` and `UserPreferencesController` read). The controllers round what they are given (defects 355, 359), so the dialogs'
    lengths typed in inches differ from Java's by one float ulp for such inputs; the preferences dialog's clamp of the new wall height to the inch maximum is `99974.4`, Java's
    `99974.41`. Fix when the page code is next edited: `Math.fround` at each float step (item 39's idiom).
44. *Closed in plan 4, final review fix wave (defect 557): `Home.addLevel` wraps as Java's int; the scenario of 52 exists.* `Home.addLevel` adds `homeLevel.getElevationIndex() + 1` (`Home.ts:355`; `Home.java:642`) in doubles, where Java's `int` wraps at `Integer.MAX_VALUE`:
    a level added after one at index `Integer.MAX_VALUE` holds `2147483648` where Java holds `Integer.MIN_VALUE` (the wrap is at the maximum, not at a negative index). Reached by `LevelController.updateLevels`
    (its temporary home), after defect 356 fixed the controller's own sums; nothing in the editor reaches indexes that large. A model file at stage 3 outside item 42's list: carried.
45. *Done in page-code wave plan 4, Task 4 (defect 678, P4-T4-6).* `UserPreferences.js:303` (`setSupportedLanguages`) compares `this.supportedLanguages != supportedLanguages` by identity, so a list equal to the held one still
    fires `SUPPORTED_LANGUAGES` and reruns `initSupportedLanguages`; Java's `Arrays.deepEquals` (`UserPreferences.java:366`) does neither. Page code outside item 14's three lines: carried.

**Found by plan 2, Task 5** (viewcontroller wave)
46. *Bridge part done in viewcontroller plan 3, Task 2 (V3-T2-1, V3-T2-2): `JavaString.trim` in `core.js`, used by `Float.parseFloat`, `LabelController` and `Home.parseDouble`; the `HomeFurnitureController.ts:783` line closed in plan 3, Task 6 (defect 430); the `PlanController` lines closed in plan 4: its room-name tests and the piece-name helper `trimPieceName` call `JavaString.trim` (defect 467, V4-T9-F1).* JavaScript's `trim()` where Java calls `String.trim`: it removes every Unicode space (U+00A0, U+2003, U+2028, U+FEFF, ...) and keeps the control characters, where Java's removes the
    characters up to U+0020 and no other. Fixed in `LabelController` (defect 370, a private `javaTrim`). Still in `PlanController.ts:4079`, `:4099` (`room.getName().trim().length > 0`) and `:4938`, `:4957`
    (`selectedPiece.getName().trim().length > 0`), and `HomeFurnitureController.ts:783` (`presetTransformations.trim().split(/\s+/)`): not this plan's files (plans 4 and 3), carried. The expression
    `/^[\x00-\x20]+|[\x00-\x20]+$/g` already has three copies: `core.js:1017` (`Float.parseFloat`), `LabelController.ts:436` (`javaTrim`) and `Home.ts:1848` (`Home.parseDouble`); the trigger "a second class needs
    it" is met. Plan 3 merges the three into one `String.trim` bridge in `core.js` (the bridge exception, like `Float.toString`) before its controllers add more, and the callers above use it.
47. *Closed in viewcontroller plan 3, Task 3 (defect 406).* `Home(float wallHeight)` (`Home.ts:205-209`; `Home.java:147-149`, `:162`) keeps the double it is given: `new Home(262.3).getWallHeight()` is `262.3`, Java's `float` is `262.29999`. Reached by
    `DimensionLineController(Home, float, float, ...)` (`DimensionLineController.java:115`: the elevation and the distance of a new line, `262.3` for Java's `262.29999`); the probe's home is 262.5, which is a float.
    The constructor's caller in the editor is `HomeController.java:2002` (`new Home(this.preferences.getNewWallHeight())`, plan 3's file): the fix is in `Home`, and plan 3's `HomeController` meets it there. A model file at stage 3 outside item 42's list: carried (`Math.fround` the parameter, as item 42's classes do).

**Found by plan 2, Task 7** (viewcontroller wave)
48. *Closed in viewcontroller plan 4, Task 2 (defect 454); Task 3 checked that its witness is Java's: the scenario "the intersection of the segments of item 48 is Java's float point" prints (191.96017, 166.30762) on both sides.* `PlanController.computeIntersection(float x8)` (`PlanController.ts:2779-2805`, the package-private static `PlanController.java:3120-3153`, the file of plan 4) computes the slopes, the offsets and the
    intersection in doubles and returns them unrounded, where Java works in `float`s throughout (`float alpha1 = (yPoint2 - yPoint1) / (xPoint2 - xPoint1)`, `float beta1`, `x = (beta2 - beta1) / (alpha1 - alpha2)`),
    so a near-parallel pair loses its last float digits differently. Printed by OpenJDK 21 (a scratch probe calling the method by reflection, the coordinates given as floats): the segments
    (192.28f, 155.42f)-(199.67001f, -96.15f) and (39.320007f, 96.240005f)-(258.91f, 197.04001f) cross at (191.96017, 166.30762) in Java; the core returns (191.9601710143374, 166.30753690342772), which rounds to the float
    (191.96017, 166.30754). Rate, measured again by the fix wave of the final review: 17 072 of 20 000 random pairs (two-decimal coordinates in [-300, 300] as floats, `java.util.Random(20261203)`) differ in at least one
    coordinate once the core's result is rounded to a float (the task review counted 16 488 of its own 20 000 pairs; the set is not the same). The same pair given as the decimal doubles 192.28 ... returns another core value,
    (191.9601724106118, 166.3075396193508): the inputs a JS caller passes are doubles, Java's are floats, so quote only the float inputs. Reached by `RoomController.splitWalls` (the new end point of each half of a split wall, so the halves' coordinates, their
    lengths and their joins): in a 2 100-scenario differential of the room controller (random polygons, walls on any angle, joined or not, levels, undo and redo) every difference that remains, 65 scenarios, is a coordinate of a
    split wall. Not this plan's file: carried to plan 4, with a `Math.fround` at each float step (item 39's idiom) and the return of two floats; `Wall`'s own `computeIntersection` (`Wall.java:1041-1080`) was
    already made float by defect 95 (`docs/FORK.md`).

**Found by plan 2, Tasks 5 and 6** (viewcontroller wave; ruling V2-CTRL-1)
49. *Closed in viewcontroller plan 4, Task 1 (V4-E, V4-T1-5): plan 2's observations were most likely float defects of the controllers (377 for the dimension line, 385 for the wall), not libm; V8's `Math` equals `StrictMath`, and Java's own `Math` differs from it only by the JVM's intrinsics, which no JS edition can reproduce.* `Math.cos` and `Math.sin` of V8 (the core) and of Java were said to differ in their last bit near pi/2, where a controller computes an end point from an angle:
    `DimensionLineController.setDistanceToEndPoint` (`DimensionLineController.java:535-539`; `DimensionLineController.ts`) and `WallController.setLength`
    and `setDistanceToEndPoint` (`WallController.java:850-851`, `:903-904`; `WallController.ts`): run 11707 of a 20 000-run
    differential of the dimension line controller (a near-degenerate diagonal line, the same events) had `X_END` `1.1e-16` in Java and `1.3e-24` in the core, and the
    60 000-run differential of the wall controller (V2-T6-6) ended with 100 runs that differ, all in `X_END` of about `1e-16` (plan 2's scripts were scratch: not kept). The sweep of V4-E
    (`tests/unit/fixtures/libm/sweep.txt`, printed by OpenJDK 21 with the program of its `#` lines, whose `h` line names the JVM and the architecture: OpenJDK 64-Bit Server VM 21.0.13, amd64;
    `tests/unit/core/LibmSweep.test.mjs`) measured:
    - V8's `Math.sin`, `cos`, `tan`, `atan`, `asin`, `acos`, `atan2`, `sqrt` and `pow` give the bits of Java's `StrictMath` (fdlibm) on every one of the 1098 unary and 951 binary inputs.
    - Java's `Math` (the JVM's intrinsics) differs from `StrictMath` for `sin` on 32, `cos` on 25 and `tan` on 34 of the 1098 inputs (random angles in [-2 pi, 2 pi], the unit range, squares of plan magnitudes), and for no input of `atan`, `asin`, `acos`, `atan2`, `sqrt`, `hypot` or `pow`.
      Those counts are the JVM's and the CPU's, not V8's: run with `-XX:+UnlockDiagnosticVMOptions -XX:-UseLibmIntrinsic` the same sweep gives 0, 0 and 0 for `sin`, `cos` and `tan`, and `pow` then differs from `StrictMath` on 304 of its 951 inputs.
    - On the 238 inputs within 3 ulps of the multiples of pi/2 (doubles and floats) `Math`, `StrictMath` and V8 agree to the bit for `sin`, `cos` and `tan`: the difference is not near pi/2.
    - Whole degrees, which the plan computes (a typed angle, `Math.toRadians`): of 4323 angles (-720 to 720 degrees in three forms), Java's `Math` differs from `StrictMath` for `sin` on 146, `cos` on 144 and `tan` on 148 at the double level, and for none after `(float)(100 * x)`. A one-ulp libm
      double can therefore appear at a typed or magnetised angle; a task that sees an unexplained last-bit difference tells it from a port defect by running its Java probe with `-XX:-UseLibmIntrinsic`.
    - The core's two controllers, driven (800 dimension lines and 800 walls, `setLength` and `setDistanceToEndPoint`: starts at the origin, vertical and near-vertical lines, ordinary lines), give the float end point Java's `Math` and `StrictMath` give, on every coordinate (2400 dimension line coordinates, 1600 for each wall setter).
    - What plan 2 saw was most likely not libm. To re-run the replay below: a worktree at `<commit>^` and at `<commit>` (the commits named below), `tests/unit/core/LibmSweep.test.mjs` and `tests/unit/fixtures/libm/sweep.txt` of HEAD copied in, `npm test`'s core build and `node --test` on that test; the count of differing coordinates is what it prints. Replayed with the same 800 + 800 cases on the core before and after the defects, the dimension line differs from Java on 217 of 2400 coordinates at `f74934e^` (before defect 374) and at `f74934e` (374 alone), and on 0 at `cd90924` (defect 377, the float differences before `atan2`); the wall differs on
      117 of 1600 coordinates of each setter at `60197ee^` (before defect 381), at `27d68d0^` (before defect 385) and on 0 at `27d68d0` (defect 385, the float differences before `atan2`). The differing cases start at the origin or on a vertical line, like run 11707 and the wall runs. So the plan-2 observations were most likely defects 377 and 385 (the replay's script was scratch, and its magnitudes are not plan 2's; a difference held in a double reaches `atan2` as a
      tiny non-zero value where Java's float difference is 0), not 374 as the review of Task 1 guessed. The magnitudes of plan 2's runs (`1.1e-16`, `1.3e-24`) were not reproduced: the replay's first examples are end coordinates of `4e-10`, `4e-11` and `-1.2e-4` that differ in the last float bit.
    No bridge is built (V2-CTRL-1, the user's "cleanest": the difference is the JVM's intrinsic); `Math.hypot` of V8 differs from both on 371 of 951 inputs, but neither Java at bb90e71 nor the core calls it. No defect number was used.
    - Chromium 1243's V8 is not Node's (measured in the svgpath review, 2026-12-12): its `sin`, `cos` and `acos` differ in the last bit on a few percent of inputs, so V4-E's "V8 equals StrictMath" holds for Node's V8, not for the page's browser. Bit-exact claims about the page hold in the unit suite (Node) and differ at the 1e-15 level in the browser.

**Carried from plan 2's task reviews and its final review** (viewcontroller wave; 45 above, `UserPreferences.js:303`, is the other one the task reviews carried)
50. *Done in viewcontroller plan 3, Task 2 (V3-T2-4): `HomeEnvironment.test.mjs` pins both with 13 widths above 2^24 at each of the 5 ratios (65 lines) printed by OpenJDK 21 (`tests/unit/fixtures/home-environment/video-height.txt`); each removed alone turns it red.* `HomeEnvironment.getVideoHeight`'s two inner `Math.fround` (`HomeEnvironment.ts:460`, `Math.fround(Math.fround(width) / Math.fround(ratio))`; defect 63) are not pinned: removed, `HomeEnvironment.test.mjs:393`
    stays green. The witness is known (a width above 2^24 with a ratio that makes the quotient round differently); test-only, predates plan 2.
51. *Done in viewcontroller plan 3, Task 2 (V3-T2-5): three tests of its own in `wizard-trace.test.mjs`; the helper now examines line 0 and refuses a bare `Error` that does not follow an `A undo` or `A redo` line.* `withUndoExceptions` (`tests/unit/support/wizard-trace.mjs:237-250`, which eight controller tests use) has no test of its own; it rewrites every `X Error: ` line, whatever raised it, as `CannotUndoException`
    or `CannotRedoException` by the last `A ` line before it, and that search stops at `k > 0`, so an exception on the first line is never examined. Test-support hardening: a test file for it, and a check that the
    line it rewrites follows an `A undo` or `A redo`.
52. *Closed with item 44 (defect 557: the scenario "a level added at the elevation of one whose elevation index is Integer.MAX_VALUE gets Java's wrapped index").* Item 44 has no test: the probe of defect 356's commit (`5c3de73`) dropped the levels that show the divergence (an elevation index of `Integer.MAX_VALUE`), so no committed scenario records it. Add one
    when `Home.addLevel` is fixed.
53. *Closed in the audit pass, Task 3 (AP-T3-4): `LevelController`'s undo and redo scenarios now print the model's own events (`M` lines of the levels, the home and its selection, `level-preferences-controllers`); the controllers of `environment-controllers` already printed theirs, as `H` and `N` lines (the count of 0 `M` lines read the letter), and only `ObserverCameraController` gains a scenario, where the camera's and the environment's events meet.* Undo and redo tests that record the model's own events: the fixtures of Tasks 5-7 print `M` lines (119 in `shape-controllers`, 180 in `wall-controller`, 141 in `room-controller`: the model's events in Java's
    order), but `environment-controllers` and `level-preferences-controllers` have none (0): `Home3DAttributesController`, `CompassController`, `ObserverCameraController` and `LevelController` undo and redo tests compare
    states (ruling V2-FR-2). Plan 3's undo and redo tests record `M` lines from the start (done for its four controllers); the plan 2 files can gain them in the same pass.
54. *Done in viewcontroller plan 3, Task 2 (V3-T2-3): `Float.unbox` and `Integer.unbox` in `core.js`, used at the nine places; `HomeXMLHandler.ts:1960` is an `Integer` and uses `Integer.unbox`.* One `Java` unboxing helper. The NullPointerException of a null `Float` that Java unboxes is written at nine places: `LabelController.unboxed` (`LabelController.ts:424`), `DimensionLineController.unboxed` (`:503`) and
    `DimensionLineController.unboxedGetter` (`:703`), and inline messages in `RoomController.heightOf` (`RoomController.ts:1179`), `VideoController.ts:138`, `BackgroundImageWizardController.ts:100`,
    `HomeEnvironment.ts:460` and `HomeXMLHandler.ts:1948`, `:1960`. Plan 3 adds them to one bridge (with item 46's `String.trim`, and the float-array rounding of ruling V2-F) before `HomeFurnitureController` and
    `HomeController` write more.
55. *Done in viewcontroller plan 3, Task 2 (V3-T2-6, V3-T2-7): the six `DimensionLineController` flags and the four `setXEnd`/`setYEnd` flags of `WallController` (`:714`, `:715`, `:766`, `:767`) each turn a test of their own red alone (the Y ones added in fix round 1, V3-T2-7).* Single-flag witnesses for the fresh-box flag (defect 384's `fresh`): in `DimensionLineController.ts` (`:307`, `:330`, `:353`, `:376`, `:399`, `:422`, `(fresh && x != null) || !Object.is(...)`) and in
    `WallController.ts:714-715`, `:766-767` (`setXEnd(..., true)` / `setYEnd(..., true)`), each flag removed alone leaves the tests green, and each pair removed turns them red (the final review's reverts). A scenario per setter
    would pin each.
56. *Done in viewcontroller plan 3, Task 2 (V3-T2-8): the scenario token `tex2:<name>` and the scenario «two distinct textures that are equal are the pattern the walls share».* `WallController.patternEquals`'s `equals` branch (`WallController.ts:183`) is unpinned: reduced to `pattern === other`, all 55 `WallController` tests stay green, because `wall-scenarios.mjs` makes one texture per name
    (`tex:` at `:131`, `pat:` at `:129`) and two walls with the same name share the object. A scenario with two distinct but equal `HomeTexture`s (or `DefaultPatternTexture`s) on two selected walls would pin it.
57. *Closed in the audit pass, Task 3 (AP-T3-1, AP-T3-2): every bridged exception of `core.js` is made by one function, `javaException`, and is an `Error` with `__classes`; the scenario tests read the Java class from `__classes`.* The core's `UnsupportedOperationException` (`sh3djs/src/core.js:73`, page code) has no `__classes`, so the wall controller's test names it `java.lang.UnsupportedOperationException` itself. Give the bridge its
    `__classes` when `core.js` is next edited (plan 3 edited it for other bridges, not this one; `IllegalArgumentException` and `IllegalStateException` are plain functions too, which the scenario tests map by name, `X (IllegalArgumentException|IllegalStateException)`).
58. *Done in viewcontroller plan 3, Task 2 (V3-T2-9): `tests/unit/support/scenario-common.mjs` holds `readScenarios`, `textureNamed`, `undoRecorder`, `baseboardPrinter` and `BASEBOARD_PROPERTIES`; the property printers differ per controller and stay in their interpreters.* The scenario interpreters of `tests/unit/support/wall-scenarios.mjs` and `room-scenarios.mjs` repeat their printers (`bb`, the baseboard printer, at `:79` and `:89`, and the property printer). One shared
    module, before plan 3 writes a third interpreter.
59. *Closed in viewcontroller plan 4, Task 3: `addLevel`, `addLevelAtSameElevation`, `deleteSelectedLevel`, the viewability edits, `modifySelectedLevel`, their undo and redo and the background image of the home are scenarios of `tests/unit/fixtures/plan-controller/scenarios.txt` (defect 469 for the elevation sum).* Review Focus 5 (the plan's) named "adding and deleting levels"; none of that is in `LevelController.java`. They are `PlanController.addLevel`, `addLevelAtSameElevation` and `deleteSelectedLevel`
    (`PlanController.java:3744-3758`, `:4050`), plan 4's file: plan 2 pinned only the modifying and moving of levels (ruling V2-FR-3).

60. *Closed in the libraries wave, plan 1, Task 6 (defect 579): `UserPreferences.js`'s `setDefaultValueAddedTaxPercentage` now compares with `BigDecimal.equals`, the scale included, as Java's.* `UserPreferences.js`'s `setDefaultValueAddedTaxPercentage` (`sh3djs/src/UserPreferences.js`, page code) compared the percentages with `eq` (the value) where Java's `UserPreferences` compares `BigDecimal`s with `equals`, which also compares the scale (V3-T6-3): `12.5` after `12.50` is a change in Java and fires `DEFAULT_VALUE_ADDED_TAX_PERCENTAGE`. Found by plan 3, Task 6; page code, not fixed.

61. *Closed in P3-T7 (defect 612); the divergence moved to `tests/unit/fixtures/home-controller/scenarios.txt`.* `LengthUnit.js`'s `getMagnetizedMeterLength` (and the inch variants; `sh3djs/src/LengthUnit.js:165`, page code) computes `Math.round(length / precision) * precision` with doubles, where Java's is a float product (`LengthUnit.java:1038`): the height 30.33 of a new piece under magnetism is 30.300001 in Java and 30.3 in the core. Pinned by the divergence "magnetism rounds the height of a new piece with Java's floats" (`tests/unit/fixtures/home-controller/divergences.txt`). Found by plan 3, Task 7 (V3-T7-3); page code, not fixed.
62. *Closed in viewcontroller plan 4, Task 3 (defect 470; the divergence moved to `tests/unit/fixtures/home-controller/scenarios.txt`); the `:8738-8739` half, `ResizedPieceOfFurniture.setPieceOfFurnitureSize`'s pitched branch, whose `scale` was a double, is defect 478 (Task 5).* `PlanController.ts` (plan 4's file): when a piece's width changes and the plan view cannot give its size in plan, the size-in-plan listener scales the depth and the height in plan by `scale * piece.getDepthInPlan()` (`PlanController.java:2536-2538`, `:8738-8739`) with `scale = piece.getWidth() / oldWidth`, floats, where the core multiplies doubles: a door of 200.3 resized from 90.04 to 90 in a group has a height in plan of 200.21103 in Java, 200.21101 in the core, and so has the group. Pinned by the divergence "a door resized in a group scales its size in plan with Java's floats". Found by plan 3, Task 7 (V3-T7-4); plan 4's.
63. *Closed in the libraries wave, plan 1, Task 2 (defect 567): our `AbstractUndoableEdit` returns `"Undo"` / `"Redo"` for an empty name, as Java.* `sh3djs/lib/vendor/swingundo.js:197-199` (vendored, page code): `AbstractUndoableEdit.getUndoPresentationName` and `getRedoPresentationName` return `'Undo ' + name`, with the space even for the empty name, where Java (and the file's own comment, `:183-188`) returns the text alone: the compound edits that `PlanController.deleteSelection` posts have no name. Pinned by a hand test (`HomeController.test.mjs`) and normalised by the scenario programs (V3-T7-5). Found by plan 3, Task 7; page code, fixed by defect 567.

**Found by plan 3's close** (the deferred minors of its task reviews and its controller's notes; the table is in Task 8's report)
64. *Closed in plan 4 (defects 463-547 across its regions; the causes found were fixed or are item 61, page code). The last drag fuzz ran at Task 6's close, below, and was not re-run after Tasks 7 and 8 (`fuzz3d.mjs` is kept only as the commented program of entry 13 of `tests/unit/fixtures/plan-controller/witness-search-task5.txt`; to run it, uncomment it into a scratch folder, point its `S` at that folder, and build the Java side `h3d/Probe` from the `#` lines of `tests/unit/fixtures/home-controller-3d/java-output.txt`): region 7's states are the drawing and edition states, which no 3D drag starts, but that is not re-measured.* `PlanController.ts`'s own arithmetic in doubles where Java's is floats, seen through `HomeController3D`'s drags (V3-T4-3; `docs/FORK.md`, "HomeController3D, the rest of Task 4"): after calls that `HomeController3D`
    makes exactly as Java does (the `PC` lines of both traces equal), 10 of the first 200 random drags end with a piece whose x, y, elevation or angle differs from Java's in the last bits (`-232.70001` against `-232.69998`; `7.2`
    against `7.2000003`; `5.759587` against `5.7595863`), and the top camera that follows differs the same way. The drag witnesses of defect 413 compare the `PC` lines, not the furniture; plan 4's search finds the causes (items 24 and 48 are
    known doubles of `PlanController`'s). Region 3 done in plan 4, Task 4 (defects 471-476: the room point edits, the post methods, the text hit tests, `moveItems`, the camera, compass and label indicators); the drags themselves (the state classes, regions 4-6) stay. Region 4 done in plan 4, Task 5 (defects 478-483), and the causes found (ruling V4-T5-6, `fuzz3d.mjs`, 800 random drags with Java's harness of `home-controller-3d`): every
    difference is in the furniture, none in the plan controller's calls; the moved and aligned drags differ only by item 61 (the page's magnetised length at the precision 0.1: with Java's float one,
    they agree), and the raised and turned drags by `PieceOfFurnitureElevationState` and `PieceOfFurnitureRotationState` (Tasks 6-7's regions). Region 5 done in plan 4, Task 6 (defects 499 and 505, the rotation and elevation states; `fuzz3d.mjs`, seeds 64 to 67): 0 of 2 800 random drags differ from Java with Java's float length unit, and the 110 of 2 400 that differ without it differ by item 61 only.
65. *Closed in the page-code wave, plan 1, Task 4 (P1-D): `sh3djs/src/viewHome.js` and `sh3djs/src/viewModel.js`, upstream's embeddable viewers that no bundle ships, are deleted, and with them the call below.* `sh3djs/src/viewHome.js:361` called `new HomeController3D(home, previewComponent.preferences)` with two arguments, which no constructor of Java takes (the audit listed it as unverified, not live; no
    page loads the file). JSweet's dispatch threw `invalid overload` for it; the form-2 constructor now takes any arity other than six as the five-argument form and builds the controller with an undefined view factory, content manager
    and undo support (`docs/FORK.md`, "HomeController3D, the rest of Task 4"). The two files are gone (their unverified call and `viewHome.js`'s hand resolution left the inventory with `npm run audit:signatures`); git history keeps them.
66. *(Audit pass; vendored library code.)* `sh3djs/lib/vendor/geom.js` throws its own `NoSuchElementException` at 17 places (`new Error("... iterator out of bounds")` with `__classes` = `java.lang.Throwable`, `java.lang.Object`,
    `java.lang.RuntimeException`, `java.util.NoSuchElementException`, `java.lang.Exception`), where the core's bridge (`core.js`, `NoSuchElementException`) lists `java.lang.Throwable`, `java.util.NoSuchElementException`,
    `java.lang.Object`. A catch that tests `instanceof` the bridge or the second class name does not see geom.js's; nothing in the core catches one today (found in Task 6's third re-review). The audit pass left them (AP-A: vendored code stays carried, P4-E): geom.js's
    exceptions are not built by the bridge.
    *Closed by libraries wave plan 2 (2026-12-13, ruling L2-F): `geom.js` is deleted, and our iterators throw the `NoSuchElementException` that `javaException` makes.*
67. *(Order of a Java identity hash.)* `FurnitureController`'s group edits iterate two groups in the order they were met, where Java's `HashMap` orders them by identity hash, which a JS edition cannot reproduce (V3-T5-3: 13 of 1100
    random mixes differ in exactly that order). Kept by a ruling; listed so a plan that writes a recorder or a diff against Java's order knows where it differs.
68. *Closed in the audit pass, Task 3 (AP-T3-5 to AP-T3-8): (a) the hash tests of `BoxBounds`, `Transformation`, `HomeTexture` and `HomeMaterial`, and the `BackgroundImage` scale tests, compare the values OpenJDK 21 printed (`tests/unit/fixtures/model-float/java-output.txt`); (b) the six `DLC fresh` scenarios are set up with public setters, and item 50's probe calls `HomeEnvironment.getVideoHeight`; (c) 80 more pairs (680 in `property-names.txt`) are decided by `putAll`'s doubling, and the unmeasured tree arms are listed; (d) `FurnitureController.test.mjs` compares every scenario exactly except nine, which are named with the reason.* (Test debts of plan 3's reviews, no behaviour.) (a) Task 3: the expected values of the model-float tests are `Math.fround` of their inputs (no arithmetic), the hash tests assert float-twin equality, not Java-printed hashes, and the
    `BackgroundImage.getScale` twin test is weak (both sides return the double quotient, P3-C, item 42; defect 560 makes both Java's float, and the sweep's entry compares OpenJDK 21's values); (b) Task 2: the `DimensionLineController` witnesses reach the private `setX(Float, boolean)` of Java by reflection (they exist at
    `DimensionLineController.java:329`, `:357`, `:385`, `:413`, `:441`, `:469`; a public set-up would be stronger), and item 50's probe copies `Math.round(width / value)` instead of calling `getVideoHeight`; (c) Task 6: `JavaHashMapKeys`'s
    `putAll` pre-size doubling decides the order in one fixture pair only, and `core.js` is outside the coverage record, so the tree arms of `JavaHashMapKeys` that follow from HashMap's invariants and that no sequence of the 2300
    reaches are unmeasured (listed in V3-T6-F8); (d) Task 5: `exactMessages` in `FurnitureController.test.mjs` is an allow-list, so a new scenario in which the core throws a message of its own must be
    added there by title, or its Java message is compared without the parameter names.

69. *Closed in plan 4, Task 8 (V4-G, V4-T8-6, V4-T9-2): `Mode`'s statics are plain, the callers are renamed, `grep 'Mode\.[A-Z_]*_\$LI\$'` finds none in the core or the harness; the four inline interface tests are `Objects.implementsInterface<Elevatable>` (V4-T9-2), the `/* floatValue */` markers went with the 734 method markers (V4-T8-6), and the scenario interpreters share their printers (V4-T1 fix round 1, I5).* `HomeController.ts` (strict-listed) calls `PlanController.Mode.*_$LI$()` on 12 lines, 13 calls (`:622` to `:1628` at plan 3's close: `grep -n 'Mode\.[A-Z_]*_\$LI\$' sh3djs/src/core/viewcontroller/HomeController.ts`).
    Plan 4's rewrite of `Mode` must rename those callers in the same commit (the "collapsed overload renames its callers" rule), or the build goes red (the `_$LI$` arm of `modeNamed` in `tests/unit/support/plan-scenarios.mjs` becomes dead with that rename: the task that renames `Mode` removes it). With it: `PlanController.ts`'s four inline copies of the interface
    test (`:2137`, `:3685`, `:6814`, `:6822`) become `Objects.implementsInterface<Elevatable>` (V3-FR-2), its 23 `/* floatValue */` sites `Float.unbox`, and its `Boolean` ones `Boolean.unbox` (V3-FR-3); and the four scenario interpreters
    (`furniture-`, `hc-`, `hfc-`, `home3d-scenarios.mjs`) are extended or their common value printer lifted into `scenario-common.mjs`, not copied into a fifth.
70. *Closed in the audit pass, Task 4 (AP-T4-1 to AP-T4-4): `model/` and `io/` are in the controllers' style (224 typed `@param` and 20 typed `@return` tags, 24 `@private` tags, 8 empty doc blocks and 50 `<T>` casts gone, 2 redundant casts removed), and the idiom gate refuses a typed `@param {`/`@return {` tag and `@private` in a strict-listed file (`bin/lib/strict-check.mjs`, tested both ways); the emitted JavaScript and `sh3djs/dist` did not change.* (Style of the model and io files.) The strict-listed `model/` and `io/` files still hold typed `@param {...}` lines (`HomeXMLHandler` 112, the four `Catalog*` classes about 130) and `<T>expr` casts (about 200 in
    `model/`, 20 in `HomeXMLHandler`), where the controllers use none (V3-FR-4), and `io/`'s 24 `@private` tags (all in `HomeXMLHandler.ts`: `grep -c '@private' sh3djs/src/core/io/*.ts`; plan 3's final re-review). `PlanController.ts` was brought to the controllers' style in plan 4 (V4-T9-F5: 1125 typed `@param`, 265 typed `@return`, 150 `@private` and 82 `<T>` casts removed), so only `model/` and `io/` keep them. A mechanical pass,
    with no behaviour change. Its closing condition: once the audit pass has removed the typed tags, the idiom gate (`bin/lib/strict-check.mjs`) also refuses typed `@param {` and `@return {` tags and `@private` in strict-listed files,
    so that they cannot come back.
71. *First half closed in plan 4, Task 3 (defect 468: `getRoomRotatedNameAt` and `getRoomRotatedAreaAt`; the divergence scenario moved to `scenarios.txt`); The second half (`isItemTextAt` at `:5273`, `isTextAnglePointAt` at `:5511`) closed in plan 4, Task 4 (defect 474; its witnesses are scenarios of `scenarios.txt`).* (Found by plan 4's Task 2 fuzz; owners: Task 3 for `PlanController.java:4547-4548` (`getRoomRotatedNameAt`, `getRoomRotatedAreaAt` and the piece and label counterparts of its range) and Task 4 for `isTextAnglePointAt` at `:5273` and `:5511`; both briefs carry it.)* The text bounds asked of the plan view at a room's name or area, a piece's name and a label are computed from
    doubles: the hit tests call `isTextAnglePointAt` and its siblings with `room.getXCenter() + room.getNameXOffset()` and the like, a float sum in Java and a double sum in the core. Asserted divergence (`tests/unit/fixtures/plan-controller/divergences.txt`, "the text bounds asked at a selected room's name ...", printed by OpenJDK 21 in `java-divergences.txt`):
    a room of 4232008.2 by 100 named `Room0` with the name offset 5.93, selected, then `move 10 10`: the view's `getTextBounds` gets x `2116010.0` in Java (the float centre 2116004.0 plus 5.93 rounds to a float) and `double(2116009.9299998283)` in the core. The task that fixes it moves the scenario to `scenarios.txt` (the test's `DIVERGENCES` table names the replacement).

72. *Closed in P3-T6 (defect 603).* *(Page code; plan 4, Task 4, ruling V4-T4-5.)* `LengthUnit.js`'s area format (`getAreaFormatWithUnit`, page code) prints the area 51.235 m² (512350 cm²) as `51.24` where Java's `DecimalFormat` rounds the double 51.235 (51.2349999999999994...) half even to `51.23` (and the same at every area whose decimal expansion ends on a tie of the double). Found by the fuzz of Task 4 (3 of 2 700 scenes). Asserted by the divergence "the area of a room is formatted with the half-even rounding of a double, as Java formats the double 51.235" (`tests/unit/fixtures/plan-controller/divergences.txt`, `java-divergences.txt`, the test's `DIVERGENCES`). **Closed in P3-T6 (defect 603):** the rounding was `DecimalFormat`'s (the bridge), not `LengthUnit.js`'s; the scenario moved to `scenarios.txt`.

73. *(Page code; plan 4, Task 6.) Closed: (a) in P3-T6 (defect 604), (b) in P3-T7 (defect 616) and (c) in P3-T7 (defect 611); their scenarios are in `scenarios.txt` and `divergences.txt` is gone.* `LengthUnit.js` (page code): (a) a length that is an exact tie of the format (a float such as 100.25) prints half up, `100.3`, where Java's `DecimalFormat` rounds half even, `100.2`; (b) NaN
    prints `NaN cm` where Java prints `NaN`; (c) in inches `footToCentimeter` is a double (the maximum length 99974.4 and the maximum elevation a tenth of it) where Java's is the float product 99974.40625. Found by the
    searches of Task 6 (the tool tip's ties are excluded from the generators, V4-T6-6); part (a) was `DecimalFormat`'s and is **closed in P3-T6 (defect 604)**: its scenario moved to `scenarios.txt`; part (b) is asserted by the divergence "the length of a wall in a tool tip is NaN without its unit ..." (`divergences.txt`, `java-divergences.txt`, `DIVERGENCES` of `PlanControllerScenarios.test.mjs`); (c) by "a typed wall length beyond the maximum in inches ..." (the clamp prints 99974.41 in Java, 99974.4 in the page; the same files).
74. *(Page code; plan 4, Task 6; the e2e test `the plan view's pixel length is the double 1 / scale where Java's is a float (item 74)` pins it.)* `PlanComponent.prototype.getPixelLength` (`sh3djs/src/PlanComponent.js`)
    returns the double `1 / getScale()` where Java's is the float `1 / getScale() / resolutionScale` (`PlanComponent.java:5862-5864`): the plan controller's magnetism and its snapping margins read it
    (`PlanController.java:3729`, `:9004`), through `LengthUnit.getMagnetizedLength`, where item 61 hides it. A fix is a `Math.fround` of the quotient; the e2e test then flips its expectation for the scales whose quotient is
    not a float (3, 0.7, 1.3 in the test).
75. *Closed in plan 4, Task 6, fix round 1 (defect 520).* `Wall.getShapePoints` threw in Java (`ArrayIndexOutOfBoundsException`) for the empty shape of a round wall of 3.0E38 and the core read `undefined`: `Wall.toInt` now saturates, the
    increment wraps, and the first-point reads go through `Objects.checkArrayIndex`; the scenarios are in `scenarios.txt`.
76. *Closed in plan 4's final review fix wave (V4-FR-2): `Objects.checkArrayIndex` on `intersectionPoints[i + 1]`; no witness was found, so it is a ruling, not a defect.* *(Plan 4, Task 3, V4-T3-8; stage 3 left it as it is.)* `PlanController.computeRoomPointsAt` (the door steps of a room; `PlanController.ts` `intersectionPoints[i + 1]`) reads the next point of the
    four-point `intersectionPoints` array with `i` up to 3 in its second loop (`PlanController.ts` `:3589`, read at `:3595`; the first loop, `:3552`, runs to `length - 1` and cannot overrun; lines of 2026-12-08): Java's `ArrayIndexOutOfBoundsException` for `i + 1` equal to 4 is a `TypeError` (undefined) in the core when the fourth point alone meets the room path. 11 000
    random scenes did not reach it, so it is neither proved unreachable nor reproduced; the fix, when a witness exists, is `Objects.checkArrayIndex` as defect 520 did for the shape's first point, with the
    scenario on the test's `exactMessages` list.

77. *(Page-code wave, P3's first task; ruling P1-F, final review I-2.)* *Closed in plan 4, Task 6 (`HomeRecorder` is TypeScript, `RECORDER_WORKER_SOURCES` is empty and gone; P4-T6-2); was: only `HomeRecorder.js` left (plan 3c's close).* The leaves P3 converts live in other bundles than `sweethome3d.min.js`: `core.js` (`core.min.js`), `Triangulator.js`, `graphics2d.js` and `URLContent.js` with `HomeRecorder.js` (`recorderworker.min.js`). Checklist for the plan that converts the first one: (a) its own project, or the view project for a
    `sweethome3d.min.js` view file (TS18003: a project needs an input), referencing the logic project when it uses its declarations (`composite` and `references`), with `URLContent` and `HomeRecorder` shared by the worker and the page the worker project's declarations go to both; (b) every gate is keyed to one project today:
    `LOGIC_CONFIG` (`bin/lib/core-files.mjs`), `strictProgram` over `tsconfig.logic.json` only and `listProblems`' refusal of a strict-list entry outside it (`bin/lib/strict-check.mjs`), the one `tsc -p` of `bin/build`, the harness's `SOURCES` for `core.min.js`, `triangulator.min.js`, `graphics2d.min.js` and `recorderworker.min.js`
    (`tests/unit/support/core.mjs`) and `.c8rc.json`, which includes only `.test-build/SweetHome3D.js`; (c) the core's declarations of the bridges, `URLContent`, `LengthUnit` and `CoreTools` leave `sh3djs/src/core/types/` in the same commit as each conversion (duplicate identifiers); (d) the load-order check reads the page's whole chain already (P1-F);
    its false positives (a catch binding, a block `let`, a function-expression or class-expression name, a `typeof` guard, an ES2022 field) fail the build loudly and none occurs today: fix the first that does. *Narrowed in plan 3 (the final review): the bridges project exists and `core.js` is gone (P3-B), with (b)'s strict walk over both projects, the harness's `core.min.js` source and (c) for the bridges and `LengthUnit`; what is left is P3b's bundles (ruling P3-J): `Triangulator.js`, `graphics2d.js`, `URLContent.js` with `HomeRecorder.js` (the worker project, (a)), `CoreTools`, `ResourceAction` and `TextureManager`.* *Narrowed again in plan 3b (its close): `URLContent`, `CoreTools`, `graphics2d`, `ResourceAction` and `TextureManager` are converted, the table of projects (`PROJECTS`) holds the bridges, zip, recorder, logic, graphics2d and view projects with (a), (b) and (c) done for them, and what is left is `Triangulator.js` (its own plan, 3c: the Java3D 1.6.2 jars are fetched, P3b-X1) and `HomeRecorder.js` (the worker project's second part, P5).* *Narrowed again in plan 3c (Task 4): `Triangulator` is converted (the `triangulator` project, `triangulator.min.js`; the table of projects holds seven), and what is left is `HomeRecorder.js` alone (the worker project's second part, P5).* (Task 4 of plan 3b, ruling P3b-T4-9: `HomeRecorder.js:649`, the worker built when the page has no `#recorder-worker` element, still imports `URLContent.js`, a file that is no longer built; P5 converts `HomeRecorder.js` and drops or repoints that branch.)
78. *(Page-code wave; ruling P1-FR-5.)* Give each `files` entry of the logic project its own part of the load-order check (`ts.transpileModule`, ES5, no module), so that a namespace reading at load a namespace listed later is caught at build time with both file names. *Done for the bridges project in plan 3, Task 2 (P3-T2-3) and for the zip, recorder, graphics2d and view projects in plan 3b (P3b-G; the worker's chain is a page of its own); the logic project in plan 3c, Task 2 (P3c-T2-1 to P3c-T2-4; `build: each file of the logic project is a part of the load-order check (P3c-T2)`): closed.*
79. *(Page-code wave, P5; ruling P1-FR-4.) Done in plan 4, Task 6 (P4-T6-2; `tests/e2e/csp-guard.spec.ts` reads a violation inside the save worker).* When the recorder's worker is its own file, `bin/lib/dev-router.php` sends the policy with the worker script too, so that the guard sees a violation in it.
80. *(Page-code wave, P6 or P7; ruling P1-FR-3.)* `HomePane.about.message` holds a `style="..."` attribute in all 22 `localization*.json`: the toolbar's About breaks the policy (`style-src-attr`) and shows its title unstyled. Fix in the renderer of localized HTML or in `HomePane`; upstream text is never edited.
81. *Done in plan 3 but for its last two clauses: the renamed bridges are read under their new names by `FOREIGN_SUPERCLASSES` and `TS_NAMES` (of the signature tables only `IllegalArgumentError`'s rows changed), `GeomInternalError` is made by `errorClass` in `core.min.js`, which loads first; the nine page JSDoc types and the nested `Dasher.LengthIterator`, `Stroker.PolyStack` and `BasicStroke.Path2DConsumer` wait for the page file that reads them. Narrowed in plan 3b: the two `{java.awt.event.ActionEvent}` JSDoc types (`graphics2d.js`, `ResourceAction.js`) are the DOM `Event` of the converted files (P3b-A, P3b-J); the rest wait.* *(Page-code wave, P3; ruling P2-T6-2.)* A bridge of `core.js` that P3 renames (`IllegalArgumentException`, `EventObject`, the `javaException` family) is also renamed in `FOREIGN_SUPERCLASSES` and the `typeOf` switch of `bin/lib/java-signatures.mjs` (not in `TS_NAMES`), or the two tables are folded into one; `Path2DFloat` of `core.js` reads beside the DOM's `Path2D` and our `GeomPath2D.Float` and is a rename candidate; `GeomInternalError` and `IllegalPathStateException` are built at load by `core.js`'s `javaException`, so `core.min.js` loads before `sweethome3d.min.js`; nine page JSDoc types name non-library Java classes (a converted file gives them real types); converted page code does not reach the nested `Dasher.LengthIterator`, `Stroker.PolyStack` and `BasicStroke.Path2DConsumer`.
82. *Closed in plan 3b, Task 1 (P3b-J, P3b-T1-2).* *(Page-code wave, plan 3 or later; ruling P3-T2-5.)* Remove the seven `(Object as unknown as { setPrototypeOf(...) })` casts and their comments (`IllegalHomonymException.ts`, `RecorderException.ts`, `ZipException.ts`, `CannotUndoException.ts`, `CannotRedoException.ts`, `SAXException.ts`, `SvgPathParser.ts`): `es-floor.d.ts` declares `Object.setPrototypeOf`.
83. *(Page-code wave, the plan that converts `HomeComponent3D`; ruling P3-T3-6.)* 16 keys of `HomeComponent3D.js`'s input map (lines 1554, 1556, 1558, 1559, 1565, 1567, 1569, 1570, 1577, 1581, 1582, 1588, 1592, 1593, 1597, 1601) list their modifiers in an order `KeyStrokes.getKeyStrokeForEvent` never writes (it writes control, alt, meta, shift), so they never match. Normalise the order (the keys, or the event's text when the map is read) and fix it as a numbered defect with a test of each of the 16 keys.
84. *Done in page-code wave plan 4, Task 4 (defect 676, P4-T4-6): `Locales.getDefault` gives Java's `getLanguage()` and `getCountry()`.* *(Page-code wave, P3b or later; ruling P3-T3-10.)* `Locales.getDefault` returns null for a three-letter language (`fra`, `fil`) and `zh_HANT` / `sr_LATN` for a script tag, where Java's `Locale.toString` gives `fra`, `fil`, `zh_TW_#Hant`, `sr_RS_#Latn`. Decide what the bundle lookup of `UserPreferences` should receive, then fix it as a numbered defect. `ResourceAction` tolerates the null since plan 3b's Task 6 (defect 639, ruling P3b-T6-10; latent in the editor, whose `UserPreferences` always sets a supported default locale: `UserPreferences.js:93-96`, `:129-137`) and reads the language alone (defect 640); what `UserPreferences` receives stays open, carried to P5.
85. *(Page-code wave, P3 final review or later; ruling P3-T6-2.)* Three kept differences of `DecimalFormat` from OpenJDK 21: French's grouping separator (U+00A0, Java's CLDR gives U+202F), the missing positive prefix of +0 (`0.000` where Java prints `N 0.000` with `N ##0.000;S ##0.000`) and an integer double from 2^53 to 2^63 (Java's long-path digits). `DecimalFormat.test.mjs` asserts each as ours with Java's value cited (`kept()` and the 2^53 test); fix them when a caller reads one. Also found by Task 7's review, not asserted: Sweden's minus sign is U+2212 in Java 21 (`\u221215 771,063`) and `-` here (`InchFractionFormat.parse`'s `negative` test reads Java's `getMinusSign()`, `LengthUnit.java:888-889`, where `LengthUnit.ts` compares with `-`); the long-path digits extend above 2^63 (Java `7,446,444,698,136,215,600`, here `7,446,444,698,136,216,000`).
86. *(Page-code wave, P3 final review or later; ruling P3-T7-5.)* `DecimalFormat.parse` of the bridge never sets a parse position's error index and leave it -1 where Java's `DecimalFormat.parse` sets it to the index where the parse failed (`LengthUnit.java:748-765`, `:882-995`, the formats' parsers: 1 139 of the 6 116 typed lengths of `tests/unit/fixtures/page/length-unit/java-output.txt` fail and print that index, e.g. `abc` gives error index 0, `5'x` 2). `LengthUnit.test.mjs` asserts -1 as ours with Java's index cited; no caller reads it (the spinner reads only a null result). Fix it with the bridge when a caller reads one (one `setErrorIndex(parsePosition.getIndex())` before the `return null`).
87. *(Page-code wave, P3 final review or later; ruling P3-T7-2.)* `FOOT_DECIMALS.getFormatWithUnit()` prints the foot mark (`3.281'`) where Java prints `3.281`: Java's `LengthUnit.properties` has `footDecimalsFormatWithUnit={0,number}'` and `MessageFormat` reads a lone quote as the start of a quoted section to the end of the pattern, so the mark is swallowed (OpenJDK 21: `new MessageFormat("{0,number}'").format(...)` is `3.281`, `{0,number}''` is `3.281'`; the fixture's Q rows). The page keeps the mark, the visible intent of the property, and the test asserts both texts. Decide with the user whether Java's bug is to be copied.
88. *(Page-code wave, P3 final review or later; ruling P3-T7-8.)* `DecimalFormat.parse` of the bridge (`NumberFormat.parseLocalizedNumber`: the regex `^-?(\d+\.?\d*|\.\d+)` with the locale's decimal separator) does not read the grouping separator of the locale or the French U+202F as Java's `DecimalFormat.parse` does: en `1,277.3` in `CENTIMETER` is 1277.3 in Java and 1 (index 1) here; en `12,773` in `MILLIMETER` is 1277.3 cm in Java, 1.2 cm here; de `1.277,3` and fr `1 277,3` (U+202F) the same; `9,0\u215e` in `METER`. About 5 700 texts of the review's differential. A pasted grouped length turns red or is cut at the separator. The fixture leaves those texts out (the skip in `Probe.java`). Three more cases of the same parser, printed by OpenJDK 21 (the final review of plan 3, fix wave; rows the fix needs, with ours beside each):
    - **The exponent.** Java reads an upper-case `E` exponent whatever the pattern: `new DecimalFormat("#,##0.#").parse("5E3")` and `new DecimalFormat("0.#").parse("5E3")` are 5000 at index 3, and `CENTIMETER`'s `getFormat()` of `5E3` is 5000.0 at index 3 (a `Float`); ours reads 5 at index 1 (an earlier text of this item said Java reads an exponent only for a pattern with one: it does not).
    - **Non-ASCII digits.** The Arabic-Indic digits `\u0661\u0662\u0663` parse as 123 at index 3 in every pattern (`DecimalFormat("0.#")`, `getIntegerInstance()`, `CENTIMETER`'s `getFormat()`); ours returns null at index 0.
    - **The grouped integer parse and the feet.** `NumberFormat.getIntegerInstance().parse("1,234")` is 1234 at index 5 (defect 620 made `IntegerFormat.parse` read from the position, but it stops at the separator: 1 at index 1). In the feet and inches formats, en `1,277'` (`INCH`, with or without unit) is 38922.95703125 at index 6 (1277 ft), and `1,277'3"` is 38930.57703113556 at index 8; ours gives 2.5399999618530273 at index 1 in both. en `9,0\u215e` in `METER` is 9000.0 at index 3 (as `9,0` alone is: the `\u215e` is not read) and ours 900 at index 1 (9 m).
    Fix: read the locale's grouping separator (the bridge's separator table, as item 85's U+202F), the exponent and the non-ASCII digits in `parseLocalizedNumber`, and the grouping in `IntegerFormat.parse`, with OpenJDK 21 rows in `DecimalFormat.test.mjs`. `LengthUnit.test.mjs`'s header cites it.

89. *(Page-code wave, plan 3b, Task 2; ruling P3b-T2-1.)* A `#` in a `jar:` URL stays in the entry's name where Java splits it off (OpenJDK 21: `jar:file:/x.sh3d!/Home.xml#1` has entry `Home.xml`; ours `Home.xml#1`). Java's protocol is also lower-cased (`JAR:` is a jar there, not here); the fixture has no such row. Fix, if wanted: encode entry names where the page builds the URLs (the four sites in the ruling), then split the `#` like Java.
90. *(Page-code wave, plan 3b, Task 2; ruling P3b-T2-4.)* `ZIPTools.getZIP(url, true, observer)` removes the wrong request from its running list when a synchronous request completes (the request is pushed after `send()` returns, so `indexOf` is -1 and `splice(-1, 1)` drops the last one) and reports no error for a failed one (`index < 0`). In a document it cannot happen: the callers that pass `true` (`ModelLoader.ts`, `TextureManager.js:220`) fail at `responseType` with `InvalidAccessError`, reported to `zipError`. It can happen only in a worker, and no worker code calls `getZIP`. Fix, if a worker ever does: push before `send()`.
91. *(Page-code wave, plan 3b, Task 3; ruling P3b-T3-3.)* `CoreTools.format` does not throw where Java's `String.format` does (a place holder with no argument left, `%d` given a text, a lone `%`, an unknown conversion): it writes them as the base did. No caller passes such a text; the localization files hold none of them.
92. *(Page-code wave, plan 3b, Task 5; rulings P3b-T5-3 and P3b-T5-4.)* `Graphics2D.getClip` after two clips is the last shape, not the intersection, and not in the current user space; `AbstractAction.getKeys` lists more than 8 keys in the order they were put, where Java's Hashtable orders them its own way. No page code reads either; if one does, intersect and transform the clip and order the keys as the Hashtable does.
93. *(Page-code wave, plan 3b, Task 7; ruling P3b-T7-6.)* `TextureManager`'s transparency request passes its `synchronous` flag to `XMLHttpRequest.open`'s `async` parameter (`request.open("GET", url, synchronous || url.indexOf("app://") >= 0)`), so a texture loaded asynchronously reads its file with a synchronous request and one loaded synchronously with an asynchronous one; `app://` (Cordova) gets an asynchronous one where the comment says "always synchronized". The intent, inferred from the comment and not from a reference, is `!synchronous && !app`. Reached today by every asynchronous load of a plain-URL texture whose transparency is not known (the plan's `wallOrientation.png`, catalogue icons, imported floor textures served by URL): a synchronous main-thread request per image, which Chromium flags as deprecated. Fixing it makes every observer be told one event later (after the request's `load`), so it needs its own e2e look at the textures of a home; also decide whether a plain URL loaded synchronously should call the loading listener at once, as the `jar:` branch does.
94. *(Page-code wave, plan 4, Task 7; ruling P4-T7-2.)* `DirectHomeRecorder` talks to the dev PHP scripts (`writeData.php`, `listHomes.php`, `deleteHome.php`) and **deletes by GET** (`deleteHome`: `GET deleteHomeURL`, `&requestId=` only when the URL has a query): the contract of spec section 5 forbids a write by GET, so Step 2's server replaces these calls (a POST or DELETE with the host's CSRF protection) and `DirectHomeRecorder` changes with it; the `localstorage://` and `indexeddb://` deletes are not requests and stay. A GET delete with no query string also has no `requestId`, so a browser may answer a second deletion of the same name from its cache.
95. *(Page-code wave, plan 4, ruling P4-B.)* `IncrementalHomeRecorder.js` (744 lines) stays JavaScript. Its blockers: it reads `HomePane.*` and `FurnitureTablePanel.*` at load and `PlanController`'s `private static SCALE_VISUAL_PROPERTY`, so neither the logic project (earlier in the bundle) nor the view project (compiled before those page files) can hold it; it is built only when `writeHomeEditsURL` is set (no e2e path); its JSON keys stay pinned by `recorder-keys.test` (item 12). It converts when the view files do. The final review checked that the members it calls are its own (`scheduleWrite`, `storeEdit`, `checkServer`, ...), so the move of the zip methods to `HomeZipWriter` breaks nothing it reaches.
96. *(Page-code wave, plan 4, Task 2 and the final review.)* A digest observer that throws inside the `zipReady` of `getZipContentDigest` (from `digestReady`, told synchronously) is told `digestError` a second time: the throw reaches `ZIPTools.getZIP`'s own handling, which tells `zipError`, which tells `digestError`. Latent: the page's observers are internal and do not throw by design. If one ever did, the second notice could decrement a save's counter twice. Fix, if one does: tell `digestError` only for what the request or the digest threw, not for an observer's own throw.
97. *(Page-code wave, plan 4, final review; the base is identical.)* The save worker is one per `HomeRecorder` and is shared by the saves in flight: two concurrent worker saves on one recorder each add a `message` listener, and both take the first reply, so the replies cross. Latent with one home per page; Step 2's host with several homes could reach it. Fix: a request id in the message and the reply, and a listener that keeps only its own.
98. *(Page-code wave, plan 4, final review and triage; for Step 2 and the stubs.)* (a) Step 2's host must version the script URLs (cache-busting) of `sweethome3d.min.js` and `recorderworker.min.js` together: a tab still running the old code that starts its blob worker after a deploy would `importScripts` the new `recorderworker.min.js`, which has no `HomeRecorder` and whose relative `importScripts("zip.min.js")` cannot resolve against a `blob:` base, so that tab's worker saves fail with `homeError` until it is reloaded (not silent; nothing is deployed yet). (b) The deferred stub items of task 1 (P4-T1-2, P4-T1-3): the `crypto.subtle.digest` stub settles in a microtask where Chromium settles later, so a timing-sensitive defect (as 709 was) could pass under the stub (no product code depends on the order today: the Chromium round trips and the e2e run the real `crypto.subtle`), and the `Worker` stub runs the page's `onmessage` before the listeners (nothing depends on it: `HomeRecorder` uses only `addEventListener` and the worker script only `onmessage`). Both are documented in P4-T1-2 and P4-T1-3; reword or fix them if a later task depends on either.
99. *(Page-code wave, plan 5, Task 2; ruling P5-T2-5.)* `GeometryInfo3D` (`sh3djs/src/view/scene3d.ts`) does not reproduce Java3D's `NormalGenerator` smoothing (the faces that share an edge within the crease angle, a connected group, unit normals) nor the normal of a quad (the cross product of its diagonals): its smoothing adds the faces that share a vertex. Measured against 17 cases of Java3D 1.6.2 (`tests/unit/fixtures/page/scene3d/geometry-java-output.txt`) and pinned in `scene3d.test.mjs` (`grid-pi8` 18 of 18 triangles differ, `quadgrid-0` 18, `strip-44` 8, `fan-44` 5, `degenerate-0` 2); the flat normals are exact (defect 737). A task that needs the smoothed normals of the catalogue's models to equal Java's (a pixel comparison with the Java editor) ports `NormalGenerator` and lowers these counts to 0. The page differs from Java by up to 13.2 degrees (smoothing, the crease `Room3D` uses), 15.0 (fans) and 21.8 (non-planar quads); the paths are OBJ smoothing groups, DAE without normals and `Room3D` sides. Fixing changes the pixels of smoothed models: the owner's decision.

**Kept by a ruling** (listed so the next wave does not look again): `Polyline`'s stale caches and `Wall`'s one shape (P4-C, batch-4
items 10 and 11); `HomeMaterial.equals`'s `String` identity (PF-14, item 30); `getValueAddedTax`'s Big.js scale (Task 5's ruling);
the lists `HomeFurnitureGroup` and `Home` return, copies where Java returns unmodifiable views (the JS edition's design, plan 4,
Task 8; `docs/FORK.md`); a constructor called with an explicit trailing `undefined` (Task 6's ruling); the wizards'
step states take no foreign class (`ClassCastException` not reproduced, V1-T5-2: the same finding as the exporters', `docs/FORK.md`);
`getSelectedFurniture()` as a copy (V1-T6-3); `BaseboardChoiceController.setColor(Integer)` compared by value (V1-T6-1); `HomeFurnitureController`'s Float and Integer box identities and its BigDecimal scale (V3-T6-2; V3-T6-3 superseded by the libraries wave, L1-T6, defects 578-583: `divergences.txt`); the order of two groups that Java's identity hashes decide (V3-T5-3, item 67); in `PlanController.ts` 66 members that Java makes private and the namespace's state classes read stay public, each with the line "Private in Java, public here"
(V4-T9-F2; V4-T9-F4 then made four of V4-T9-F2's 71 private and fe31aab a fifth, `state`, leaving 66; AP-T5-13 then made the whole namespace follow Java's modifiers: 192 members carry the note `Private|Protected|Package-private in Java, public here`, 127 private, 64 protected and 1 package-private, measured on 2026-12-08 after the re-review's fix round), `PlanController.newArray` stays public for its callers (V4-T9-F4), and Java's never-read `PolylineResizeState.polylines` is kept as Java has it (V4-T7-F2).

## Rulings of plan 3

Plan 3 (`docs/superpowers/plans/2026-11-26-model-refactor-batch3.md`) starts from the user's three answers of 2026-11-26 (U-1 to U-3,
binding) and the rulings made writing it (P3-A to P3-D), both summarised here from the plan's sections "The user's answers
(2026-11-26), binding" and "Rulings made writing this plan"; its controller's rulings while it ran are PR-1 to PR-9 and the unnumbered
ones after them. Each line: what was decided;
why; the cost if it was wrong. The rulings, not the answers, can be undone.

- **U-1**, dead converted code (the user's answer): no fifth set-aside kind. What a dead JSweet idiom was meant to do is what the Java
  does: a file whose only uncovered code is such an idiom goes from stage 0 to stage 2 (PF-4's route, now the rule), stage 2 writing
  the Java's behaviour in its place; the stage-1 commit still lists each idiom with why no Java-legal call reaches it, and the review
  confirms each (`docs/TESTING.md`, "Refactoring a class: the three stages", "Dead converted code"). Replaces PF-4.
- **U-2**, time zones (the user's answer): camera time is a UI time (the sun for day or night) and must not depend on the browser's
  zone. PF-12 is reversed: where Java builds a calendar in a named zone (`Camera.java:108`, `:292-294`), the JS uses that zone, not the
  browser's; the mismatches are defects 46 and 47 (`docs/FORK.md`). The compass's default zone stays `"UTC"` (`Compass.DEFAULT_TIME_ZONE`): Java's
  is the machine's zone, the system dependence U-2 rules out (`docs/FORK.md`, the note after defect 47). Replaces PF-12.
- **U-3**, no cap (the user's answer): the plans run to their end. Each defect still gets its own number (PF-9), failing test and
  `docs/FORK.md` section; the e2e suite stays the net. A mismatch in a file of plan 4 (furniture, `Home`, controllers, io) goes under
  `docs/FORK.md` "Findings left unfixed" with the plan that will take it. Replaces P2-C's cap and stop rule.
- **P3-A**, scope: Task 1's time zones, the carried tooling and doc minors, plan 2's Task 9 files (`FurnitureCatalog`,
  `FurnitureCategory`, `HomeApplication`), `ObjectProperty`, and the 6 geometry files (`DimensionLine`, `Compass`, `HomeEnvironment`,
  `Polyline`, `Room`, `Wall`); plan 4 takes `CatalogPieceOfFurniture` and its 3 subclasses, `HomePieceOfFurniture` and its 4
  subclasses, `Home`, and the carried leads in controllers and io; why: about 7,400 lines, the size of plan 2; cost: a different split,
  nothing done is lost.
- **P3-B**, the zone bridge: Java's `TimeZone` / `GregorianCalendar` for a named zone is reproduced by one bridge, `TimeZone` of
  `sh3djs/src/core.js` (declared in `sh3djs/src/core/types/sweethome3djs.d.ts`), on `Intl.DateTimeFormat` (the browser's ICU zone data,
  no dependency; the ids Java knows are OpenJDK 21's own list, `TimeZone.JAVA_IDS`), tested against OpenJDK 21
  (`tests/unit/core/TimeZone.test.mjs`); why: no zone library may be added and the browser carries the data; cost: a zone where ICU and the JDK disagree gives another offset (measured: Casablanca and
  El Aaiun in 2040 only, `docs/FORK.md`, "The zone bridge").
- **P3-C**, floats: the core computes in doubles where Java uses `float`; a geometry test compares a Java `float` result with a stated
  tolerance (`1E-5` relative unless a reason is written), except through `Float.floatToIntBits` (hash codes), which must be exact; why:
  plan 1's convention; cost: a float rounding the JS does not reproduce, which no saved home shows.
- **P3-D**, `Wall` last: its joins touch the plan component, so it goes after `Polyline` and `Room` have settled the patterns; cost:
  none.
- **PR-1**, the zone bridge also gives Java's zone id resolution, `TimeZone.getTimeZone(id).getID()` (a known id kept as given, a
  custom `GMT±h[h][[:]mm[:ss]]` id normalised as OpenJDK 21 prints it, `GMT+02:00`, anything else `GMT`), tested against OpenJDK 21
  in Task 1, for Task 6 (`Compass.setTimeZone`); why: one bridge for every zone question; cost: none.
- **PR-2**, a bridge in a file of plan 4: Task 4 may move `HomeXMLHandler.enumValueOf` (`HomeXMLHandler.ts`, an io file at stage 0)
  to the shared bridge without moving `HomeXMLHandler`'s stage; the `Enum.valueOf` bridge of `sh3djs/src/core.js`
  (`tests/unit/core/Enum.test.mjs`) now serves `ObjectProperty`, `HomeXMLHandler`'s eleven call sites and the page's
  `DefaultFurnitureCatalog.js`; why: Ruling N, a JDK idiom found in two files becomes one bridge; cost: an io file touched before
  plan 4, its stage unchanged.
- **PR-3**, `tests/unit/core/model/ObjectProperty.test.mjs:145` writes its raw invisible characters as `\u` escapes: not a stage-1
  test change, the literal is the same string; why: plan 2's carry list asked it; cost: none.
- **PR-4**, static caches (P2-F's ruling, for every static cache of this plan and the carried ones; proposed in Task 6, adopted by the
  controller): a cache Java holds through a `WeakReference` is a plain strong reference in the JS edition. `Compass`'s table of time
  zone points (`Compass.java:63`, `:1062-1063`) is built for the first compass and kept (`Compass.getTimeZoneGeographicPoints`); the style and baseboard lists of `TextStyle` and
  `Baseboard` lose their branch for a cleared entry and the two tests that wrote `null` into the private list to reach it; why: nothing
  in the JS edition clears a cache, a `WeakRef` needs the ES2021 library the core's ES5 target lacks, and its clearing depends on the
  garbage collector, which no test can drive; cost: the memory Java gives back (603 points; the styles and baseboards ever made), no
  behaviour.
- **PR-5**, floats that change a value (plan 3, Task 7): where Java's float arithmetic changes an integer, a boolean or a stored or
  saved value, the mismatch is a defect, fixed with `Math.fround` (the browser's ES2015 function, declared in
  `sh3djs/src/core/types/sweethome3djs.d.ts`); P3-C's tolerance covers only float results compared as floats. Used by defect 63 (an
  `int`: `getVideoHeight`), defect 86 (the boolean `isClockwise` and an infinite area: `Room`'s signed area), defects 91 and 95-97
  (booleans of `Wall`), defects 98-104 (the same booleans in `DimensionLine`, `Room`, `Polyline`, `Compass`, `ObserverCamera` and
  `Label`, found by the final review) and defects 92-94 (`Wall`'s corners, beyond P3-C's tolerance and a number of corners; each checked bitwise
  against OpenJDK 21 on 220 000 pairs of joined walls). A stored value whose rounding would change every saved home waits for the
  exporter (PR-8 and the unnumbered rulings below); why: an observable value differs; cost if wrong: `Math.fround` calls in the core,
  each revertable with its defect.
- **PR-6**, `HomeEnvironment.getVideoHeight` (`HomeEnvironment.ts:456`) reads `getValue() as number`, a cast backed by an invariant: the
  setter refuses the ratios without a value and the constructor sets `RATIO_4_3`; why: an explicit throw would be a branch no call
  reaches; cost: one cast against `docs/TESTING.md`, "Java exceptions in the core" (a null value, never reached, would give `Infinity`
  where Java throws a `NullPointerException`); revisited with `AspectRatio`'s narrowing (carry list below).
- **PR-7**, points shorter than a pair (plan 3, Task 8 review): a point row of fewer than two coordinates throws Java's
  `ArrayIndexOutOfBoundsException` wherever Java reads its index 0 or 1, through the bridge `Objects.checkArrayIndex` of
  `sh3djs/src/core.js`; each method that reads a row is its own defect, with its test and `docs/FORK.md` section (`Polyline`, defects
  72 and 74-77; `Room`, defects 79-85; `Wall` takes no point rows); why: U-3 and defect 72's precedent, Java accepts short rows on input and
  throws on the read; cost if wrong: more defect numbers and index checks, undone by ruling that points are always pairs.
- **PR-8**, PR-5 does not reach `move` (plan 3, Task 8 review): `Polyline`, `Label`, `DimensionLine` (and later `Room` and `Wall`)
  add `dx` and `dy` in doubles; why: rounding only the moved coordinates would mix float and double points in one home and change
  every saved moved shape; cost: last-bit differences from Java in moved coordinates, listed for plan 4 with the exporter's float
  rounding (carry list below).
- **PR-9**, Java code only Java's deserialization reaches (the controller's ruling, plan 3, Task 10 review): a branch Java keeps for
  objects read by its serialization, which the JS edition never does, is left out with the field that guards it, rather than reached
  by a test writing a private field (`Wall.symmetric`, `Wall.java:971-989`; `docs/FORK.md`); why: PR-4's precedent, no call of the JS
  edition can take it; cost: none, unless the JS edition one day reads Java-serialized homes.

The controller's rulings without a number, in task order (same form: what; why; the cost if it was wrong):
- *Review minors* (every task): a review's minors are fixed in a fix round of the same task, not carried, except the five listed at the
  end of the carry list below; why: cheap, and the user wants no corners cut; cost: one round per task.
- *`ranBothWays`'s column -1* (Task 2): accepted on the implementer's measurement with c8 12.0.0 (plan 2's tooling item, now done);
  why: the item asked only for a check; cost: none, no code changed.
- *The union wrapper's `unplaced` producer* (Task 2): no call reaches it end to end from Java-typed arguments; an `auditTypeScript`
  test runs the producer line and `placeShape`'s test the flag; why: a dispatched call cannot carry a union; cost: the flag is not
  asserted end to end.
- *A mangled name in a test helper* (Task 3): the subclass of `tests/unit/core/model/HomeApplication.test.mjs` overrode the mangled
  `getHomeRecorder$()`, which stage 2 removes; its rename to `getHomeRecorder(...args)` counts as a header change under PF-13 (no test
  body, title or assertion changed); why: the name it overrode is gone; cost: a reviewer may read it as a stage-1 test edit.
- *Defect 53's message* names the parameter `id`, as defect 27 did, not the `<parameter1>` of OpenJDK 21's source launcher (Task 3);
  why: the precedent, and `<parameter1>` is an artefact of compiling without `-parameters`; cost: the message differs from one JDK
  build's.
- *Defect 57 stays in Task 4*: the page's `DefaultFurnitureCatalog.js` reads the type through the `Enum.valueOf` bridge; why:
  `ObjectProperty`'s stage-2 constructor would otherwise store a wrong type silently, a behaviour change the task caused; cost: one
  page file fixed in plan 3.
- *Java's locale-dependent `toLowerCase`* (Task 4): `ObjectProperty.java:189` lower-cases with the machine's default locale (under a
  Turkish one, `I` becomes the dotless `ı`); the JS gives Java's result under a root or non-Turkish locale, which is not a defect; why:
  the page has no Java default locale, U-2's reasoning (no system dependence); cost: none (`docs/FORK.md`, defect 54).
- *Unicode versions* (Task 4): where Java 21 (Unicode 15) and the runtime (Node 24's ICU, Unicode 17) case a character differently,
  `docs/FORK.md` (defect 54) says so and no table pins Java's version; why: the runtime's data, a language limit (PF-14); cost: 8 BMP
  characters upper-cased otherwise than Java 21 (and 8 lower-cased).
- *`Compass`'s zone table* (Task 6): Java's 603 entries of zone → point are kept though under U-2 only the `"UTC"` key is read; why:
  Java's data, kept should the default zone ever become a setting; cost: about 600 lines of data.
- *`videoSpeed`* (Task 7): the float default `2400f / 3600` waits for plan 4, with the exporter; why: a model-only `Math.fround` would
  make every saved home write `videoSpeed`; cost: `getVideoSpeed()` of a default environment 2E-8 off Java's until then.
- *`Polyline`'s stale caches* (Task 8): `setThickness`, `setCapStyle` and `setClosedPath` keep Java's old path and shape, pinned by a
  test and listed for plan 4 as an upstream finding; why: Java fidelity (U-1 rewrites to what the Java does), and it is upstream's own
  behaviour, not a conversion mismatch; cost if wrong: `containsPoint` and `intersectsRectangle` use the old stroke until the points
  or the join style change; the fix is three `clearCaches()` calls.
- *`Polyline.DashStyle`'s `__class` and `_$wrappers`* (Task 8): reached through an ambient declared namespace, not a new set-aside
  rule; why: no checker widening for one file, the same runtime object; cost if wrong: a later checker rule and a small rewrite.
- *`setPoint`'s partial write* (Task 8): `Polyline.setPoint` (and `Room.setPoint`, defect 79) keeps Java's order on a short row: `x`
  written to a copied array, then the `ArrayIndexOutOfBoundsException` on `y`, no event, rather than a throw before any change; why:
  PR-7 is fidelity, and OpenJDK 21 printed it; cost: none beyond Java's own.
- *`HomeXMLExporter`'s short-row read* (Task 8): listed for plan 4 (a file of plan 4, U-3), not fixed; cost: the JS writes
  `y='undefined'` where Java throws, for a point no live caller makes.
- *Defect 86 under PR-5* (Task 9): `Room`'s `(float)` signed area flips the observable `isClockwise` and gives `Infinity`, a changed
  value, not a float compared as a float; cost if wrong: one commit to revert.
- *`Room`'s angle setters* (Task 9): the float casts of `setNameAngle` and `setAreaAngle` wait for plan 4 with the exporter, as
  `videoSpeed`; why: rounding the stored angle changes the saved text of every home; cost: last-bit differences from Java in the
  stored angles until plan 4.
- *`Wall`'s corners under PR-5* (Task 10): defects 92-95, each with a witness beyond P3-C's tolerance or a discrete one, checked
  bitwise against OpenJDK 21 on 220 000 pairs; the floats that only touch an edge stay P3-C and are listed for plan 4 (the middle line,
  `getLength`, `getStartPointToEndPointDistance`, the straight center), except the shared-corner epsilon and the margin square, which
  the review and its fix round found to decide a boolean (defects 96 and 97); cost if wrong: `Math.fround` calls in `getPoints` that
  could be reverted.

## Next plan (batch 4): carried from plan 3

Written at the end of plan 3 (2026-11-26, its Task 11; started in its Task 8), so the next plan starts from them; updated by the docs commit of
its final review's fix round (items 4, 12 and 36-39). Line numbers are those of the tree at that commit. Plan 3 ran to its end (U-3); each mismatch below is also under
`docs/FORK.md`, "Findings left unfixed". The batch-3 list further down is kept as history: each of its items that plan 3 closed is
marked there, and the ones still open are carried here.

Closed by plan 4 (2026-11-27, Step 1d done): each item is marked done in plan 4 (with its task and defects), closed by a ruling, or
carried on in "Next: carried from the viewcontroller wave" above, under the item number given there. Kept as written,
with those marks, because plan 4's files and `docs/FORK.md` cite it.

**Scope**
1. The 10 files still at stage 0 (`npm run refactor:status`), plan 4 as P3-A set it: `CatalogPieceOfFurniture` and its subclasses
   `CatalogDoorOrWindow`, `CatalogLight`, `CatalogShelfUnit`; `HomePieceOfFurniture` and its subclasses `HomeDoorOrWindow`,
   `HomeFurnitureGroup`, `HomeLight`, `HomeShelfUnit`; `Home`. They hold 10956 lines and all 1084 `any` of the model (the table above):
   more than plan 3's 7,400 lines, so the next plan may split them (P2-B's rule holds: a subclass never goes ahead of its base).
   *Done in plan 4* (Tasks 3-8): the 10 files at stage 3, in one plan (ruling P4-A).
2. The leads below that live in controllers, io and page code (P3-A), each with the class that takes it.
   *Carried* (ruling P4-B): "Next: carried from the viewcontroller wave" (first written as "carried from Step 1d"), items 1-17.

**Conventions** (the next plan states them once, for every task): batch 3's block below as amended by U-1 to U-3, with plan 3's
rulings: caches a plain strong reference (PR-4); floats that change an integer, a boolean or a value beyond P3-C's tolerance are
defects fixed with `Math.fround` (PR-5), a stored float that every saved home would show goes with the exporter (PR-8, item 3); a
point row shorter than a pair throws where Java reads it, one defect per method (PR-7); code only Java's deserialization reaches is
left out (PR-9). Bridges added by plan 3 in `sh3djs/src/core.js`, declared in `sh3djs/src/core/types/sweethome3djs.d.ts`, each with
its test in `tests/unit/core/`: `TimeZone`, `Collator.getInstance()` (the default collator), `Enum.valueOf`,
`Math.signum`, `Math.toRadians` / `toDegrees` (Java's rounding), `Arrays.equals` / `deepEquals`, `Objects.checkArrayIndex`,
`IndexOutOfBoundsException`; and the browser's own `Math.fround` and `Object.is`, declared for the ES5 library.
Plan 4, Task 1 added: `Collections.binarySearch(list, key, comparator)`; `Collator.PRIMARY` / `SECONDARY` / `TERTIARY`,
`setStrength`, `getCollationKey` (a key with `compareTo`, `getSourceString`, PRIMARY `toByteArray`); `PropertyChangeListenerProxy`
and Java's listener lists of `PropertyChangeSupport.getPropertyChangeListeners([name])`; the type `Throwable`; and the browser's
own ES2015 `Map`, declared for the ES5 library.
Plan 4, Task 4 added: the browser's own ES2015 `Object.assign`, declared for the ES5 library (the field copy of a stage-3 `clone`,
P4-D), and the audit's reading of overload signatures of labelled tuples, a rest-parameter chain and its static type guards
(`docs/AUDIT.md`, "A rest parameter and its type guards").
Plan 4, Task 7 added to the audit: a form-2 chain may follow locals declared without a value, and an element of a tuple (`args[2]`)
is typed by the checker (`docs/AUDIT.md`, the same section).

**Code, found by plan 3**
3. Floats saved in every home, to change together with `HomeXMLExporter`'s float writing (so that a default home still omits its
   defaults and a Java-saved value writes back as it reads): the default `videoSpeed` (`HomeEnvironment.ts:185`, the double
   `2400 / 3600` where `HomeEnvironment.java:147` stores the float; the exporter's default at `HomeXMLExporter.ts:740`);
   `Room.setNameAngle` / `setAreaAngle` (`Room.ts:200`, `:398`; `Room.java:203`, `:448` cast to a float) and `Label.toPositiveAngle`
   (`Label.ts:236`); and the `move` of `Polyline` (`Polyline.ts:730`), `Label` (`:295`), `DimensionLine` (`:570`), `Room` (`:756`) and
   `Wall` (`:1017`), which add `dx` and `dy` in doubles where Java stores float sums (PR-8). `tests/unit/core/model/Room.test.mjs`
   pins the angle a round trip writes today, with Java's `4.7831855` in its comment.
   *Carried* (ruling P4-B): next wave, item 1, with the stored floats plan 4 found in `HomePieceOfFurniture`,
   `HomeFurnitureGroup` and `Home`.
4. *Done in plan 4, Task 2 (defects 110-141, ruling P4-E)*: every site below had a witness in a search of at least 20 000 inputs
   near its edge (`docs/FORK.md`: the search sizes are in each defect's section, and `DimensionLine`, `Wall` and `Polyline` have a
   "float search" section of their own), and the same search found the float differences of `Label.containsPoint`
   (defect 141), outside the six classes. What stayed was `geom.js`'s (the last bullet, done since in Task 5's fix rounds). Floats kept in doubles (P3-C), exact if plan 4
   wants them, to take with plan 4's float pass and the exporter; a boolean they decide is a defect once a case shows it, as defects
   96-104 were (item 38 is one):
   - *Done in plan 4, Task 2 (defects 133-137)*: `Wall`'s middle line (a search aimed at its ends found 457 answers of 45 000 that
     differed), `getLength`, `getStartPointToEndPointDistance` and the straight `getXArcCircleCenter` / `getYArcCircleCenter`.
   - *Done in plan 4, Task 2 (defects 138-140)*: `Polyline.getLength` reads its points and sums in floats; the curves' control points
     and `getPointIndexAt`'s differences too, found by the same search.
   - *Done in plan 4, Task 2 (defects 122-132)*: `DimensionLine.getLength` and `getPoints` compute in floats, and so do its angle, its
     hit tests (the middle, the extension lines, the four end-mark points) and its shape, found by the same search.
   - *Done in plan 4, Task 2 (defects 114, 115)*: `Compass.getPoints` reads its points as floats and starts at the float corner, as
     the disc does; `geom.js`'s `RectIterator` sums stayed until plan 4, Task 5's fix round (defect 172, the bridge `Path2DFloat`).
   - *Done in plan 4, Task 2 (defects 116-121)*: `Room.getXCenter` / `getYCenter` and `getArea`'s path points are floats; so are the
     differences of `isNameCenterPointAt`, `isAreaCenterPointAt` and `getPointIndexAt`, found by the same search.
   - *Done in plan 4, Task 2 (defects 110-113)*: `ObserverCamera.getWidth` / `getDepth` / `getHeight` and the corner of its shapes
     compute in floats; the bottom and right sides stayed with `geom.js`'s `GeneralPath` until defects 170 and 171 (the bullet below).
   - *Done in plan 4, Task 5's fix rounds (defects 168 and 170-174, ruling PF4-6: the bridge `Path2DFloat`)*. The shapes of these classes are built with `geom.js`'s `*.Float` classes (`Line2D.Float`, `Ellipse2D.Float`, `Rectangle2D.Float`,
     `GeneralPath`), which do not round their fields to floats as Java's do. Measured in plan 4, Task 2: `GeneralPath` keeps the curves
     and sums it is given in doubles (the observer camera's bottom and right sides, a dimension line's end-mark circle) and the
     rectangle iterator adds `x + w` in doubles (`Compass.getPoints`, `ObserverCamera.getPoints`). `geom.js` stays unchanged (ruling P4-E);
     the model now builds these paths through the bridge `Path2DFloat` of `sh3djs/src/core.js` (ruling PF4-6; defects 168, 170-174), so
     nothing of this is left for the io and page waves.
5. The photo and video controllers divide in doubles where Java divides in floats, defect 63's mismatch: `VideoController.ts:166`,
   `:205`, `:225`, `AbstractPhotoController.ts:129`, `:153`, `:179` (with `RATIO_24_10` a width of 18 gives 8 where Java gives 7). Reach
   none today (the photo and video dialogs are empty stubs, defect 11). To fix with item 13 (`AspectRatio.getValue` narrowed there).
   *Carried* (ruling P4-B): next wave, item 4.
6. JSweet's inline `toRadians` / `toDegrees` arrows, one ulp off Java's (defects 59 and 60): 43 arrows in 7 files,
   `HomePieceOfFurniture.ts` 2, `CompassController.ts` 6, `HomeController3D.ts` 1, `HomeFurnitureController.ts` 2,
   `ObserverCameraController.ts` 6, `PlanController.ts` 22, `WallController.ts` 4 (`git grep -c -E 'x \* Math.PI / 180|x \* 180 /
   Math.PI' -- sh3djs/src/core`); each to the bridge at its file's stage 2.
   *`HomePieceOfFurniture.ts`'s 2 done in plan 4, Task 6* (its stage 2): the wall angle margins read `Math.toRadians(1)` and
   `Math.toRadians(10)`, the same doubles as the arrows (no defect; `docs/FORK.md`, "Findings left unfixed"). The 41 in the
   controllers wait for their wave (P4-B).
   *The 41 in the controllers carried* (ruling P4-B): next wave, item 6. *Done in plan 2, Task 3 for `CompassController` (6, no defect number:
   V2-T3-1) and `ObserverCameraController` (6, defect 350); Task 6: `WallController`'s 4 (no defect number: V2-T6-1); Task 7: `RoomController` has none (it converts no angle: checked with `grep "Math.PI\|toRadians\|toDegrees"` on the Java and the core); `PlanController` 22, `HomeController3D` 1 and
   `HomeFurnitureController`'s 2 closed in plan 3, Task 6 (V3-T6-1).*
7. `CatalogPieceOfFurniture.compareTo`: Java's collator is PRIMARY (`CatalogPieceOfFurniture.java:84-85`), the converted one
   `localeCompare` at its default sensitivity, as `CatalogTexture`'s before defect 26, so pieces whose names differ by case or accents
   sort apart in a furniture category. A PRIMARY `Collator` bridge with collation keys, shared with `CatalogTexture` (whose
   `localeCompare` with `{ sensitivity: "base" }` and filter cache would move to it), is the likely fix.
    *The bridge done in plan 4, Task 1* (P4-F: `setStrength`, `PRIMARY`/`SECONDARY`/`TERTIARY`, `getCollationKey`; `CatalogTexture`
    moved to it); `CatalogPieceOfFurniture.compareTo` is Task 3's. The bridge is ICU, not Java's `RuleBasedCollator` table, and stays
    so by ruling PF4-5 (a limit of the language runtime, as PF-14; listed and carried, not ported): `docs/FORK.md`, "Findings left
    unfixed", lists where they differ.
    *`CatalogPieceOfFurniture.compareTo` done in plan 4, Task 3* (defect 142).
    *The bridge's ICU limit carried* (ruling PF4-5): next wave, item 18.
8. `Home.setFurnitureAdditionalProperties`, two mismatches (no caller in the core or the page): `Home.ts:1849-1855`, the conversion's
   `SortableProperty.valueOf(name)` never throws, so no visible column is ever removed (`Home.java:1677`); `Home.ts:1859` (and
   `:1853`), `indexOf` of a new `ObjectProperty` where Java's `List.contains` uses `ObjectProperty.equals` (`Home.java:1688`,
   `:1680`), so a sorted additional-property column is reset to none.
   *Done in plan 4, Task 8* (defects 194 and 195; with them 192 and 193, the same `valueOf` in `setFurnitureSortedPropertyName` and
   `setFurnitureVisiblePropertyNames`).
9. `HomeXMLExporter` writes a point of one coordinate as `y='undefined'` (`HomeXMLExporter.ts:1229` for a room, `:1314` for a
   polyline) where Java reads `point [1]` and throws (`HomeXMLExporter.java:665-669`, `:712-716`; PR-7). No live caller makes such a
   point.
   *Carried* (ruling P4-B): next wave, item 2.
10. `Polyline` keeps Java's stale path and shape after `setThickness`, `setCapStyle` and `setClosedPath` (`Polyline.ts:297`, `:315`,
    `:508`; `clearCaches` at `:664`); upstream's behaviour, pinned by "Polyline keeps its shape until its points or its join style
    change". A fix, if wanted: `clearCaches()` in those setters and that test's expectations.
    *Closed, kept as Java has it* (ruling P4-C); listed under "Kept by a ruling" in the next wave.
11. `Wall` keeps one shape for both outlines (with and without the baseboards) and a joined wall's old shape after its neighbour
    changed (`Wall.java:1168-1180`, `:746-758`); upstream's behaviour, pinned by "Wall keeps one shape for getShape(false) and
    getShape(true), and the shape of a joined wall, as Java does". A fix, if wanted: a shape per outline, the joined walls' shapes
    cleared with their points, and that test's expectations.
    *Closed, kept as Java has it* (ruling P4-C); listed under "Kept by a ruling" in the next wave.
12. The page's `IncrementalHomeRecorder.js:723` sends each model object's own properties (`Object.getOwnPropertyNames`, less the
    class's `__transients`): a field a rewrite removes or renames is no longer sent under its old name (`Wall`'s `symmetric` since
    PR-9), and a rewrite may change the key order. Plan 3 changed the order of a new object's own properties (compared at 5250f39 and
    4d5ad1f) in five classes: `HomeEnvironment` (Task 7: `groundColor` to `wallsAlpha` first, `observerCameraElevationAdjusted` after
    them), `Room` (`points` first, before `name`), `Polyline` (`dashOffset` and `closedPath` before `color`, `dashPattern` and the
    four style names after it), `Compass` (`timeZone` before `latitude` and `longitude`) and `FurnitureCategory` (`furniture` before
    `name`). No effect today (JSON order carries no meaning, and the recorder's content search finds the textures in the same order),
    but Step 2 reads these records. Plan 4's classes are most of what it sends: check each removed or renamed field against it, and
    against whatever reads the records back (Step 2).
    *The catalogue furniture family checked in plan 4, Tasks 3 and 4*: `tests/unit/core/recorder-keys.test.mjs` pins the keys of a
    catalogue piece, door or window, light and shelf unit for each arity the page uses; the stage-3 rewrite (Task 4) keeps their
    order (the fields are set in the constructor, none by an initializer).
    *The home furniture family checked in plan 4, Task 6 (stage 2)*: no key removed, renamed or reordered. The constructors set
    Java's default value of every field first, in the order of the declarations (the order the field-default guards gave), then
    the copied values; `HomeFurnitureGroup` keeps JSweet's names of the six fields it shares with `HomePieceOfFurniture`
    (`__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable`, ...), which ruling PF4-7 allows the stage-3 rewrite to drop if it
    lists the change here and in `docs/FORK.md` for Step 2. Not for the plain names: those are the piece's own fields, which Java
    keeps apart from the group's (`HomePieceOfFurniture.setCurrency` on a group writes the piece's `currency`, the group's
    `getCurrency` reads its own; the DOOR_OR_WINDOW comparator reads the piece's `doorOrWindow`).
    *The home furniture family's stage 3 (plan 4, Task 7)*: the group's six JSweet names are now `groupResizable`,
    `groupDeformable`, `groupTexturable`, `groupDoorOrWindow`, `groupDropOnTopElevation` and `groupCurrency`, at the same places
    (ruling PF4-7; listed for Step 2 in `docs/FORK.md`, "Recorder keys renamed for Step 2"; the recorder-keys test pins the new names
    and keeps the old ones in a comment). Every other key of the five classes keeps its name and place: the fields are declared
    without initializers and first set in the constructors in the order of their declarations (the piece's `modelRotation` given the
    identity as a placeholder at its place, where Java's default null is never seen, and read from the copied piece at HPF:428's),
    the group's `furniture` and abilities at once with their
    first values (HG:106-109).
    *`Home` checked in plan 4, Task 8*: the recorder never sends a `Home` (it has no `id`, and it is one of the types skipped as a value,
    IHR:567, IHR:704-707), but `HomeRecorder.searchContents` walks its fields; `tests/unit/core/recorder-keys.test.mjs` pins the keys it
    would send for a home of each constructor and of `clone`, recorded at stage 0. No key removed, renamed or reordered: the stage-3
    constructor sets every field first in the order of the declarations (Java's `init` values, which `Home(Home)` then replaces);
    the serialization-only fields (`furnitureWithDoorsAndWindows`, `furnitureWithGroups`, the five environment fields) stay. A property
    or visual property named null adds the field `nullNamedProperty` or `nullNamedVisualProperty` to that home only (defects 198,
    203, as defect 32's `HomeObject`).
    *The model side done in plan 4* (Tasks 3-8, the recorder-keys test; ruling PF4-2). *The check against the reader carried to
    Step 2*: next wave, item 12, lists every change.

**Code, still open from plans 1 and 2** (details in the batch-3 list below)
13. `AspectRatio.ts:43`, `getValue(): number | null`: narrow it at the controllers' division sites (item 5) when they go strict;
    `HomeEnvironment.getVideoHeight`'s cast (PR-6) goes with it.
    *Carried* (ruling P4-B): next wave, item 5.
14. Minor 12: the comparator form of `Collections.binarySearch`, tested against the JDK, before `Home`'s stage 3; one inline
    comparator helper is left in the core, `Home.ts:850`.
    *Done in plan 4, Task 1*: `Collections.binarySearch(list, key, comparator)` in `sh3djs/src/core.js` (a `compare` object or a
    function; null: `compareTo`), tested against OpenJDK 21; `Home.ts:850` moves to it in Task 8.
    *`Home.ts:850` done in plan 4, Task 8*: `addLevel` searches with the bridge (with defect 180, the comparator's `Float.compare`); no
    inline comparator helper is left in the core.
15. `RecorderException.ts:31`, `:41`: `cause` typed `Error | null` while the core.js exception bridges are not `Error`s.
    *Done in plan 4, Task 1*: the six message-only bridges are declared as the non-`Error`s they are, and `cause` is `Throwable |
    null` (`docs/TYPING.md`, "Known limits").
16. Defect 18's bridge (`sh3djs/src/core.js:772-777`, `EventObject`) refuses an undefined source as well as a null one.
    *Done in plan 4, Task 1*: kept by ruling (no Java counterpart to undefined; the core reads it as null), said in the bridge's
    comment and pinned by `tests/unit/core/EventObject.test.mjs`.
17. `overload-shared` boxed and `*Property` twins (P2-E), with `XMLWriter` and `FurnitureController`.
    *Carried* (ruling P4-B): next wave, item 20.
18. One shared clone ruling (PF-6): `HomeObject.clone` (`HomeObject.ts:296`) still makes `Object.create(this)`; the furniture and
    `Home` clone sites meet it.
    *Done in plan 4, Task 1*: `Object.create(Object.getPrototypeOf(this))` (ruling P4-D, defect 105); the clone sites are rewritten
    on it in Task 6.
    *The furniture clone sites done in plan 4, Task 6*: `HomePieceOfFurniture`, `HomeLight`, `HomeShelfUnit` and
    `HomeFurnitureGroup` (and the group's clone of each piece) call `super.clone()` / `piece.clone()` as the Java does, in place of
    JSweet's fallback for an object without `clone`, which no Java-legal object reaches. The arrays a clone shares and owns are
    Java's, pinned by Task 5's white-box tests. `Home`'s clone is Task 8's.
19. The `m[k]` property-map idiom: `CatalogPieceOfFurniture.ts:2422`, `:2444`, `:2458` and `Home.ts:2017` read a null name as the key
    `"null"` (Java's `HashMap.get(null)` gives null), and `HomeFurnitureController.ts` (`ModifiedPieceOfFurniture`) captured
    properties into a plain `{}` read with prototype lookup (*closed in plan 3, Task 6, defect 432*).
    *`CatalogPieceOfFurniture`'s three done in plan 4, Task 3* (defects 144-146); `Home.ts:2017` is Task 8's, the controller's the next wave's.
    *`Home.ts:2017` done in plan 4, Task 8* (defect 197, with the same idiom in `setProperty`, `getPropertyNames`, `getNumericProperty`,
    `getVisualProperty`, `setVisualProperty` and the copies of `copyHomeData`: defects 198-200 and 202-204).
    *The controller's part carried* (ruling P4-B): next wave, item 7.
20. `HomeController.ts:2489` removes a texture listener through a fresh `funcInst` wrapper, so the object listener added at `:562` is
    never removed.
    *Carried* (ruling P4-B): next wave, item 8.
21. `sh3djs/src/core.js:889`, `PropertyChangeSupport.getPropertyChangeListeners` returns the registration records, the named form in
    reverse order (reach: `HTMLCanvas3D.js:903-914` only).
    *Done in plan 4, Task 1*: the listeners, then a `PropertyChangeListenerProxy` of each named one, in Java's `HashMap` order; the
    named form in the order added (defect 106).
22. `HomeObject.getPropertyNames()` may return a null name, which `HomeXMLExporter.ts:405` (and `:123`) and
    `FurnitureController.ts:488` sort where Java's sort throws a `NullPointerException`: for the exporter's task.
    *`Home` too since plan 4, Task 8* (defect 199): `Home.getPropertyNames()` lists a property named null as null, which
    `HomeXMLExporter.ts:123` sorts and writes; `HomeXMLHandler` can make one from a `<property>` element without a name.
    *Carried* (ruling P4-B): next wave, items 3 (the exporter) and 9 (`FurnitureController`).
23. A content property named `__proto__` sets a prototype in the page's recorders (`HomeRecorder.js`, `searchContents`;
    `IncrementalHomeRecorder.js:733`): page code.
    *Carried* (ruling P4-B; page code): next wave, item 13.
24. `CollectionChangeSupport.ts:56`, `:80`: an undefined listener is stored and removed as null (no Java call observes it); `:61`,
    `:85`, `findListenerObject` scans linearly.
    *Done in plan 4, Task 1*: the undefined listener pinned (no behaviour change), the listener objects in a `Map`.
25. `HomeTexture.ts:256-258`, `contentHashCode` falls back to the hash of `toString()` (no content reaches it).
    *Done in plan 4, Task 1*: a Java-legal call reaches it (a `Content` without `hashCode`): the fallback is
    `System.identityHashCode`, Java's `Object.hashCode` (defect 109).
26. Test and doc lines: `tests/unit/core/model/PieceOfFurniture.test.mjs:24`, the defect-31 test's first assertion also passed before
    the fix; `tests/unit/core/model/Label.test.mjs:112-113`, the repeated `setColor` should cite defect 35; `BackgroundImage.ts:103-104`,
    "no float rounding in the core" overstates the convention (P3-C, PR-5).
    *Done in plan 4, Task 1*: an assertion and a comment added (ruling PF4-3), the TSDoc corrected.

**Older findings** (under `docs/FORK.md`, "Findings left unfixed", from plans 1 and 2 and the steps before; U-3 would make each a
defect in the plan that takes its file)
27. `CatalogTexture.getFilterCollationKeys`'s filter cache is a plain object (a filter named like an `Object.prototype` member reads the
    prototype); `CatalogPieceOfFurniture.ts` has the same cache: one fix in plan 4, with item 7.
    *`CatalogTexture`'s half done in plan 4, Task 1* (a `Map`, defect 107; ruling PF4-1); `CatalogPieceOfFurniture`'s is Task 3's.
    *`CatalogPieceOfFurniture`'s half done in plan 4, Task 3* (a `Map`, defect 143).
28. `Transformation.getMatrix` copies `undefined` cells of a short row where Java throws (no live caller): PR-7's rule, a stage-3 file.
    *Done in plan 4, Task 1* (defect 108).
29. `sh3djs/src/UserPreferences.js:309`, `:1020`, `:1500` (page code, `docs/FEATURES.md`, Known limits), and the empty photo and video
    actions of `HomeController` and `JSViewFactory` (defect 11's reach): for Steps 2 and 3, not the model refactor.
    *Carried* (ruling P4-B; page code): next wave, items 14 and 15.
30. `HomeMaterial.equals`'s `String` identity (PF-14): nothing to fix, listed so the next plan does not look again.
    *Closed, nothing to fix* (PF-14); listed under "Kept by a ruling" in the next wave.

**Deferred minors** (each still true at this commit; for the final review)
31. `bin/lib/coverage-record.mjs:316`, `--check` reads `tests/unit/core/coverage.json` with a bare `ENOENT` when it is missing (the
    strict list's own case got a plain message in plan 3, Task 2).
    *Done in plan 4, Task 1*.
32. `bin/lib/core-files.mjs:26-33`, `readList`: a malformed `sh3djs/strict-files.json` throws a raw `SyntaxError` that does not name
    the file.
    *Done in plan 4, Task 1*.
33. `tests/unit/core/model/DimensionLine.test.mjs:22-24`, `closeTo` is relative only: an expected 0 would need exact equality (none
    today).
    *Done in plan 4, Task 1*: an absolute floor of 1E-6.
34. `DimensionLine.ts:88-90`, the constructor's implementation parameters carry long merged names
    (`yStartOrElevationStartOrXEnd`, ...); the overload signatures carry the real ones.
    *Done in plan 4, Task 1*: named by position, each branch naming its shape (form 2 kept for the signature audit).

**Code, found by the final review of plan 3** (its fix round fixed defects 98-104, the margin square of defect 97 and the level sum
of defect 91 in the sibling classes, and closed deferred minor 35, `Wall.isMiddlePointAt`'s test; these are what it left)
36. *Done in plan 4, Task 5 (defects 155-163; `docs/FORK.md`, "The HomePieceOfFurniture float search")*. `HomePieceOfFurniture`'s margin square (`HomePieceOfFurniture.ts:2216`, `HomePieceOfFurniture.java:1694-1700`):
    `getShape().intersects(x - margin, y - margin, 2 * margin, 2 * margin)` in doubles where Java passes floats, defect 97's mismatch;
    `Math.fround` each argument at the class's stage, as defects 97, 98 and 100-103 did. The same class has the float differences plan
    4, Task 2 fixed in its siblings (defects 118-120, 128-131, 140, 141): `isNameCenterPointAt` (`HomePieceOfFurniture.ts:2312`,
    `HomePieceOfFurniture.java:1773`), `isPointAt` (`:2228`, `HomePieceOfFurniture.java:1708`) and the four corner indicators of
    `:2254-2300` (`distanceSq(...) <= margin * margin`, a float square; `HomePieceOfFurniture.java:1723-1762`); fix them at its stage
    the same way.
37. *Done in plan 4, Task 5 (defect 164, with `isParallelToWall` and `getGroundElevation`, defects 165 and 166)*. `HomePieceOfFurniture.isAtLevel` (`HomePieceOfFurniture.ts:2146`) through `isTopAtLevel` (`:2164`): Java's `topElevation` is a
    float sum of three (`HomePieceOfFurniture.java:1653-1661`), compared with `>` or `>=`; check it under PR-5 as defects 91, 99 and
    104 were.
38. *Done in plan 4, Task 2 (defects 110-113; the witness below is defect 110's test)*. `ObserverCamera`'s size in doubles decides a boolean (PR-5), found after defect 103: printed by OpenJDK 21, the camera (50,20),
    170 high, yaw 0, pitch 0, field of view 1 contains `(50, 9.460422f)` with a margin of `0.82529265f` (the float square ends on
    the ellipse's float top, `20 - getDepth() / 2` = `10.285714`); the core, whose depth and top are doubles
    (`ObserverCamera.ts:159`; item 4), answers false (2 of 20 000 points near the top). A stage-3 file of plan 1, left by the fix round's
    ruling (the margin square only): the fix, its size computed in floats as Java's (`ObserverCamera.java:175-197`), goes with item 4.
39. `PlanController`'s own margin squares, in doubles where Java's arguments are floats: `roomPath.intersects(x - margin, ...)`
    (`PlanController.ts:3326`, `PlanController.java:3651`) and the piece rectangle widened by the margin (`:2449`,
    `PlanController.java:2715-2716`); with the controller's stage (P3-A).
    *Carried* (ruling P4-B): next wave, item 10.
40. Page code, for the next wave (P4-B; found by the review of plan 4, Task 1): `HTMLCanvas3D.removeNodeListeners`
    (`HTMLCanvas3D.js:903-914`) removes a node's listeners whose `canvas3D` is its own, but the one listener that carries it, the `COLOR`
    listener of each `Light3D` (`:631-644`), is added for a name, so `getPropertyChangeListeners()` lists it as a
    `PropertyChangeListenerProxy` (a registration record before defect 106) and it is never removed: the page keeps the `COLOR` listener
    of every light it removes. With the bridge of defect 106 the fix is one call, `getPropertyChangeListeners("COLOR")`, or reading
    `getListener().canvas3D` of each proxy.
    *Carried* (page code): next wave, item 16.
41. Dev harness, not shipped (found by the review of plan 4, Task 8): the e2e run's PHP server logs warnings, `JIT is incompatible with
    third party extensions that override zend_execute_ex(). JIT disabled.` at its start and `mkdir(): File exists in
    /tmp/render-dev-e2e/writeData.php on line 25` at each save (four in a run), from `dev/writeData.php` (upstream's localhost script,
    never deployed) creating a directory that exists, and the machine's PHP configuration. No test outcome depends on them; a
    `is_dir` test before `mkdir` and the harness's PHP flags would silence them.
    *Carried* (dev harness): next wave, item 19.

## Rulings of plan 2

Plan 2 (`docs/superpowers/plans/2026-11-25-model-refactor-batch2.md`) ran 2026-11-25 to 2026-11-26 without the user (P2-D). Its
rulings, cited by id in the other docs and in its commit messages: P2-A to P2-F were made writing the plan, PF-1 to PF-15 by its
controller while it ran. Each line: what was decided; why; the cost if it was wrong. Each can be undone.

- **P2-A**, scope: the 4 furniture interfaces, `HomeObject`, `Level`, `Label`, `Camera`, `ObserverCamera`, `HomeTexture`,
  `HomeMaterial`, `BackgroundImage`, `HomePrint`, `ObjectProperty`, `FurnitureCatalog`, `FurnitureCategory`, `HomeApplication`; geometry
  (`Wall`, `Room`, `Polyline`, `DimensionLine`, `Compass`, `HomeEnvironment`) left for plan 3, the furniture classes and `Home` for
  plan 4; why: a batch of small and medium classes after the base class; cost: a different split later, nothing done is lost.
- **P2-B**, `HomeObject` before its subclasses: it goes through its three stages alone (its 10 subclasses would be the whole model at
  once); a subclass never goes ahead of its base, and code moves into `HomeObject` only when every file the commit touches is at stage 2
  or later; why: the spec moves a base and its subclasses together, which here would mean everything; cost: a later merge reopens
  `HomeObject`, which stays at 100 % throughout.
- **P2-C**, the 16th mismatch stops the plan: at most 15 defects (31-45); the task that finds a 16th stops at its last finished stage,
  the mismatch goes to `docs/FORK.md` "Findings left unfixed", and execution moves to the closing task; why: the cap is a review
  threshold, not to be run past; cost: a short batch (it applied after Task 8: Task 9 did not run).
- **P2-D**, the plan was executed without the user's review; why: the user asked for work that needs no input while away; cost: any
  ruling here may be undone.
- **P2-E**, `overload-shared` boxed and `*Property` twins stay carried; why: nothing in batch 2 meets them (they come with `XMLWriter`
  and `FurnitureController`); cost: none until then.
- **P2-F**, caches: the `WeakRef`-or-drop ruling stays carried to the batch that meets a static `getInstance` cache; why: no file of
  batch 2 has one (`ObserverCamera`'s shape caches are plain instance fields, real logic); cost: none until then.
- **PF-1**, `HomeObject` keeps the `PropertyChangeSupport` bridge of `sh3djs/src/core.js` and does not use Task 2's listener-object
  helper; why: its listeners are `java.beans` property listeners, not `CollectionListener`s (the plan's interface line overstated);
  cost: none.
- **PF-2**, in Task 2, "the coverage record and golden files do not move" means no coverage drop and every touched file still at
  100 % and stage 3; line and branch totals may shift with moved declarations (re-recorded), golden files stay byte-identical; why:
  turning parameter properties into declared fields moves lines without changing behaviour; cost: a re-recorded count a reviewer
  questions.
- **PF-3**, `docs/TESTING.md`, "Field convention", is binding as written: a constant whose value depends on which Java constructor
  shape was called counts as set from a parameter; `CollectionListener`-style listener objects go through `CollectionChangeSupport`'s
  registry, never a JSweet `funcInst` wrapper; `HomeObject`'s property listeners are outside that rule (PF-1); why: it matches the
  files; cost: a doc line.
- **PF-4**, a file may go from stage 0 to stage 2 when what kept it from stage 1 is uncoverable code outside the checker's four
  set-aside kinds (dead JSweet idioms: a `catch` around a `delete`, the `clone` fallback, the `charCodeAt` branch for a non-string,
  the iterator helper, the `d["UTC"]` setter sides, the `o.hashCode()` side of the hash helper on a string), provided the stage-1
  commit lists each item with why no Java-legal call reaches it and the review confirms each; the checker's kinds are not widened
  (used by `HomeObject`, `Level`, `Label`, `Camera`, `ObserverCamera`, `HomeTexture`, `HomeMaterial`, `HomePrint`, `ObjectProperty`);
  why: the four kinds are the spec's approved set; cost: those lines lack the stage-1 "tests unchanged" proof, and they were dead. A
  fifth kind is a question for the user (carry list below).
  **Replaced by U-1** (2026-11-26, "Rulings of plan 3"): no fifth kind; the route is the rule.
- **PF-5**, the `PropertyChangeSupport` bridge's two mismatches (it must fire unless both values are non-null and equal by Java's
  `equals`, and tell the listeners with no property name first) are fixed as defects in an inserted Task 4b, tested against the JDK,
  in their own commit before Task 5 (defects 35, 36); why: Java is the oracle and every model event goes through the bridge; cost:
  more or fewer events in the page, one revertable commit, the e2e suite as the net.
- **PF-6**, `clone()` keeps the conversion's `Object.create(this)` and own-field copy (`HomeObject.clone`, which 31 clone sites
  share) until one shared clone ruling (the prototype the class's, not the original) when the subclasses are rewritten; why: behaviour
  unchanged meanwhile; cost: a clone still reads through to a field its original gets later.
- **PF-7**, a unit test may drive the shipped page serializer (`IncrementalHomeRecorder.js`, `substituteIdentifiableObjects`), the
  page file loaded read-only into the test page, never patched; why: the recorder is live code and only a page-level test sees the
  `_type` of a content property (the review of defect 32); cost: one test that loads a hand-written file.
- **PF-8**, defect 34's test asserts only `IllegalArgumentException` and the `class ` prefix for JS values that have no Java class
  (`{}`, `Object.create(null)`); why: tests never pin a value that does not come from Java; cost: a looser assertion.
- **PF-9**, each Java mismatch fixed gets its own defect number, never two in one (the listener snapshot became defect 37); why: the
  cap of 15 is a review threshold, and folding mismatches together hides one; cost: one cap slot.
- **PF-10**, in a derived class whose form-2 constructor calls `super(...)` in each branch, the fields with a constant first value are
  assigned after the chain (`docs/TESTING.md`, "Field convention"); why: TypeScript refuses field initializers there (TS2401), a
  compiler constraint; cost: none.
- **PF-11**, a browser or runtime stub (the `clock` of `Date`) lives only in `tests/unit/support/browser-stubs.mjs` and is named by
  the test that relies on it; why: the global constraint on stubs; cost: none.
- **PF-12**, where upstream's adapter replaces Java behaviour on purpose (`SweetHome3DJSweetAdapter.java:342-356`: a
  `GregorianCalendar` becomes a local-zone `Date`, so `Camera.midday` and `convertTimeToTimeZone` use the browser's zone), the result
  is not a defect: it goes under `docs/FORK.md` "Findings left unfixed" with its reach, and a test says when a value holds only under
  `npm test`'s `TZ=UTC`; why: it is the JS edition's design, not a conversion error; cost: zone-dependent results stay (saved homes
  carry the browser zone's noon as camera time, `docs/FORK.md`).
  **Replaced by U-2** (2026-11-26, "Rulings of plan 3"): the zones are Java's, fixed as defects 46 and 47.
- **PF-13**, a stage-1 test file's header lines (imports, `loadCore` options) may change in a later commit when no test body
  changes, and a tolerance may be tightened, never loosened; why: that is no stage-1 test edit; cost: none.
- **PF-14**, a Java behaviour JavaScript cannot reproduce by the design of the language (`String` identity in
  `HomeMaterial.java:115-116`) is not a defect: it gets a line under `docs/FORK.md` "Findings left unfixed" with its reach; why:
  there is no fix to make; cost: one doc line.
- **PF-15**, a form-2 constructor may dispatch on `arguments.length` when every Java shape has its own arity (`HomeTexture`, instead
  of the brief's `typeof` of the third argument); why: form 2 allows an arity chain (`docs/AUDIT.md`, which also notes the calls Java
  cannot make that such a chain accepts); cost: none.

## Next plan (batch 3): carried from plan 2

Written at the end of plan 2 (2026-11-26, its Task 10), so the next plan starts from them. Line numbers are those of the tree at the
commit that wrote this section. Plan 2 stopped at its defect cap after Task 8 (P2-C); everything it left is here.

Closed by plan 3 (2026-11-26): each item is marked done in plan 3, or is carried on in "Next plan (batch 4): carried from plan 3"
above. Kept as written, with those marks, because plan 3's file cites it.

**Scope**
- First, plan 2's Task 9, which did not run: `FurnitureCatalog.ts`, `FurnitureCategory.ts`, `HomeApplication.ts` (stage 0). As that task
  said: the listener wrappers go through `CollectionChangeSupport`'s listener-object registry; Review Focus 2 and 3 tests (the page
  builds subclasses with `X.call(this)`, `DefaultFurnitureCatalog.js:30` and `SweetHome3DJSApplication.js:583`: a test builds each one
  so and checks the inherited state and the listeners); the `(List, Object)` inline binary search of `FurnitureCategory.ts:89` and
  `FurnitureCatalog.ts:80` becomes `Collections.binarySearch` of `sh3djs/src/core.js`. *Done in plan 3, Task 3*: the three files at
  stage 3, the listener objects through `CollectionChangeSupport` (defects 48 and 49), the page subclasses tested, the bridge used;
  defects 48-53.
- `ObjectProperty.ts`: at stage 0 with its stage-1 tests (dcde49a) and defects 43-45 (d35927f); its stages 2 and 3 wait for the next
  plan. Five mismatches found past plan 2's cap are under `docs/FORK.md` "Findings left unfixed", "Plan 2's cap reached": the three of
  `ObjectProperty` (`getDisplayedName` twice, `equals` with a null name) need defect numbers in the plan that takes it to stage 2, the
  two of `Home.setFurnitureAdditionalProperties` in the plan that takes `Home`. *Done in plan 3, Task 4*: stages 2 and 3, the three
  mismatches defects 54-56, and defect 57 (the page catalogue's type lookup, found at stage 2).
- The 20 files still at stage 0 (`npm run refactor:status`) are, besides those four, split as P2-A says: geometry, the next plan after
  Task 9's files (`Wall`, `Room`, `Polyline`, `DimensionLine`, `Compass`, `HomeEnvironment`); then furniture and `Home`
  (`CatalogPieceOfFurniture` and `CatalogDoorOrWindow`, `CatalogLight`, `CatalogShelfUnit`; `HomePieceOfFurniture` and
  `HomeDoorOrWindow`, `HomeFurnitureGroup`, `HomeLight`, `HomeShelfUnit`; `Home`). *Geometry done in plan 3, Tasks 5-10* (defects
  58-97, and 98-104 from its final review); the furniture classes and `Home` are carried (batch 4, item 1).

**For the user**
- PF-4: should the coverage checker (`bin/lib/set-aside.mjs`) get a fifth set-aside kind for the dead JSweet idioms (the `clone`
  fallback `super.clone != undefined ? super.clone() : <field copy>`, the `charCodeAt` branch for a non-string, the iterator helpers,
  the hash helper's `o.hashCode()` side on a primitive), so such files pass through stage 1 as the spec says, instead of the PF-4 route
  (stage 0 to stage 2, each item listed in the stage-1 commit and confirmed by the review)? Plan 2 took the PF-4 route nine times.
- PF-12's reach: every camera the page creates is saved with noon of the browser's zone (`docs/FORK.md`, "Findings left unfixed",
  `Camera.ts`).
- *Answered by the user, 2026-11-26* ("Rulings of plan 3"): no fifth set-aside kind, the PF-4 route becomes the rule (U-1); camera time
  follows the Java's named zones, not the browser's (U-2, defects 46 and 47); and no cap (U-3).

**Conventions block** (the next plan states these once, for every task; plan 1's block below, still binding, with plan 2's additions)
- *Java exceptions*, *nullable parameters*, *test citations*, *shared bridges*, *form 3 names*: as in plan 1's block below.
- *Fields*: `docs/TESTING.md`, "Field convention" (PF-3, PF-10).
- *Listeners*: a `CollectionListener`-style listener object through `CollectionChangeSupport` (`CollectionListenerObject`); a property
  listener through the `PropertyChangeSupport` bridge (PF-1), which now registers, orders and fires as `java.beans` does (defects
  33, 35-37), `getPropertyChangeListeners` excepted (batch 3's carry list).
- *Form 2 on arity*: allowed when each Java shape has its own arity (PF-15); `docs/AUDIT.md`, form 2, lists what such a chain also
  accepts.
- *Adapter choices and language limits*: not defects; a line under `docs/FORK.md` "Findings left unfixed" with the reach (PF-12, PF-14). For time zones, replaced
  by U-2: Java's named zone, through the zone bridge of `sh3djs/src/core.js`.
- *Dead JSweet idioms that block stage 1*: PF-4, until the user answers the question above. Replaced by U-1 (the route is the rule).
- *Defects*: one number per mismatch (PF-9); the plan's cap and its stop rule (P2-C). The cap and the stop rule are replaced by U-3 (no cap).
- *Tests*: browser stubs only in `tests/unit/support/browser-stubs.mjs` (PF-11); a stage-1 test file's header may change later, its
  bodies never, a tolerance only tighter (PF-13); a page file may be loaded read-only into a unit test when only the page sees the
  behaviour (PF-7).

**Code, still open from plan 1** (details in plan 1's list below)
- Minor 12: the comparator form of `Collections.binarySearch` (`Home.ts:850` and the other comparator sites) before those files' stage 3.
- `RecorderException.ts:31`, `:41`: `cause` typed `Error | null` while the core.js exception bridges are not `Error`s.
- Defect 18's bridge (`sh3djs/src/core.js:289-291`) refuses an undefined source as well as a null one.
- `AspectRatio.ts:43`, `getValue(): number | null`: narrow it at the division sites when `VideoController.ts` and
  `AbstractPhotoController.ts` go strict. *Plan 3, Task 7*: `HomeEnvironment.getVideoHeight` (`HomeEnvironment.ts:456`) took a cast,
  `getValue() as number`, backed by its setter's refusal of the ratios without a value (`setVideoAspectRatio`; the constructor sets
  `RATIO_4_3`), accepted by the controller as invariant-backed (PR-6); to revisit with `AspectRatio`'s own narrowing.
- Caches: one ruling, a `WeakRef` or drop the branch (P2-F). *Done in plan 3, Task 6*: PR-4 ("Rulings of plan 3").
- `overload-shared` boxed and `*Property` twins (P2-E).

**Code, found by plan 2**
- Lead: `HomeController.ts:2489` removes a texture listener through a fresh JSweet `funcInst` wrapper, so the object listener added
  earlier is never removed (an object given to `removeTexturesListener` itself would be, since Task 2). For the batch that takes
  `HomeController`.
- Lead: `CatalogPieceOfFurniture.ts:2422`, `:2444`, `:2458` (`getProperty`, `getContentProperty`, `isContentProperty`) and
  `Home.ts:2017` read their property map with JSweet's `m[k]` idiom, so a null name reads the key `"null"` where Java's
  `HashMap.get(null)` gives null, as `HomeObject` did before defect 32. `HomePieceOfFurniture` and its subclasses inherit
  `HomeObject`'s fixed map. For plan 4.
  Same idiom, `HomeFurnitureController.ts:2464-2514` (`ModifiedPieceOfFurniture`): it captures a piece's properties into a plain `{}`
  and reads them back with prototype lookup. Since defect 32 a piece can hold a property named `constructor` or `toString`, so an
  undo that reads such a name missing from the captured map gets an `Object.prototype` function and `setProperty` throws
  `IllegalArgumentException`; `__proto__` is lost on capture. Reach: catalog additional-property names only.
- Lead: `sh3djs/src/core.js:406-420`, `PropertyChangeSupport.getPropertyChangeListeners` is not Java's: it returns the registration
  records `{listener, propertyName}` instead of the listeners, and its named form returns them in reverse order. Reach today:
  `HomeObject` uses only `.length`; the only reader of the contents, upstream `HTMLCanvas3D.js:903-914` (`removeNodeListeners`),
  compares `record.canvas3D` and never removes anything (pre-existing).
- Lead: one shared clone ruling (PF-6) when the 31 clone sites' classes are rewritten.
- `HomeObject.ts:260`, `getPropertyNames()` may return a null name (defect 32 keeps it), which `HomeXMLExporter.ts:405` and
  `FurnitureController.ts:488` sort, where Java's sort throws a `NullPointerException`: for the exporter's task.
- A content property named `__proto__` sets a prototype in the page's recorders (`HomeRecorder.js:1028`, `searchContents`;
  `IncrementalHomeRecorder.js:733`, `destination[propertyName]`): page code, `docs/FORK.md` notes `searchContents`.
- `CollectionChangeSupport.ts:56`, `:80`: an undefined listener is stored and removed as null (`listener == null`), which no Java call
  can observe; untested.
- `CollectionChangeSupport.ts:102-108`, `findListenerObject` scans the listener objects linearly (a `Map` would do once a class holds
  many).
- `tests/unit/core/model/PieceOfFurniture.test.mjs:24`, the defect-31 test's first assertion (`notEqual` to `IDENTITY_ROTATION`) also
  passed before the fix, when the constant was undefined; the next assertions carry the proof.
- `tests/unit/core/model/Label.test.mjs:112-113`, the `setColor` called twice: its comment should cite the `java.beans` suppression of
  an equal value (defect 35).
- `Label.ts:236-238`, `toPositiveAngle` keeps the double where Java casts to a float (the core computes in doubles throughout); a
  float ruling, if one comes, covers it. Likewise `BackgroundImage.ts:103-104`, whose TSDoc "no float rounding in the core" overstates
  that convention (the hash codes round to floats through `Float.floatToIntBits`, defects 19, 23, 24, 40).
- `HomeTexture.ts:256-258`, `contentHashCode` falls back to the hash of `toString()` for a content without `hashCode` (no content
  reaches it); a line for the bridge conventions.
- `ObjectProperty.ts:223`, `:243`, `trim` and `substring` are marked `@private` in TSDoc only: make them `private` at the rewrite; and
  the constant lookup of defect 43 repeats `HomeXMLHandler.enumValueOf` (`HomeXMLHandler.ts:421`): a bridge at the rewrite. *Done in
  plan 3, Task 4*: both `private`; the `Enum.valueOf` bridge of `sh3djs/src/core.js` (`tests/unit/core/Enum.test.mjs`) serves
  `ObjectProperty`, `HomeXMLHandler`'s eleven call sites and the page's `DefaultFurnitureCatalog.js`.
- `tests/unit/core/model/ObjectProperty.test.mjs:145`, the defect-44 test writes raw invisible characters: write them as `\u` escapes.
  *Done in plan 3, Task 4* (PR-3).
- History only, nothing to change: the message of d878f13 says "0 -> 2 next commit" for files that went through the PF-4 route; plan 2
  Task 8's report cites `Camera.toPositiveAngle`, which is `Label.ts:236`.
- Done in plan 2, Task 10: the stale "after Step 1d's Task 10" counts of `docs/AUDIT.md`, "Unverified calls"; the form-2 note on what an
  `arguments.length` chain accepts; `HomePrint`'s printed levels note in both directions (`docs/FORK.md`, after defect 45); the
  `Home.ts:1853` finding corrected to `:1859` (the line reached today). The defect-31 titles and the
  `tests/unit/coverage-record.test.mjs` comment on `IDENTITY_ROTATION_$LI$` (both Task 3 minors) were already fixed.

**Tooling** (plan 2, Task 1 minors; all four *done in plan 3, Task 2*, 2026-11-26)
- The union wrapper's `unplaced` producer (`bin/lib/java-signatures.mjs:1766-1769`) is tested through `placeShape`
  (`tests/unit/java-signatures.test.mjs:1812`) and the checker (`tests/unit/set-aside.test.mjs:201`), not end to end from a dispatched
  call. *Done*: reached only from the audit (a union argument of a call), whose entries carry no `unplaced`; Java-typed shapes carry no
  union, so no end-to-end path to the flag exists; one test dispatches a union argument kind by kind through `auditTypeScript`
  (`tests/unit/java-signatures.test.mjs`) and `placeShape`'s test keeps the flag half.
- `coverage-record --check` (`bin/lib/coverage-record.mjs:326`) fails with a bare `ENOENT` when `sh3djs/strict-files.json` is missing
  (`readList`, `bin/lib/strict-check.mjs:89-91`): a plain message. *Done*: `readList` throws it; both CLIs print it and exit 1 (tests in `coverage-record.test.mjs`, `strict-check.test.mjs`).
- `bin/lib/coverage-record.mjs:30` and `bin/lib/strict-check.mjs:17` import each other; harmless (function declarations only), but one
  module of shared helpers would end the cycle. *Done*: `bin/lib/core-files.mjs` (`coreFiles`, `readList`, `LIST_PATH`); both modules still re-export them.
- `tests/unit/set-aside.test.mjs:608`, the `ranBothWays` fixture's closing-brace range starts at column -1: check it against the c8
  output that test cites (`:567`). *Done, nothing to change*: a derived constructor's continuation range is reported by c8 12.0.0 as
  `{line: <closing brace>, column: -1}` to column 5; measured again 2026-11-26 on tsc 5.9.3's ES5 output.

**Docs**
- `docs/TESTING.md`, the golden round trip: tell apart the two shelf forms (`HomeXMLExporter.java:507`, `:515`) and cite the
  `shelfUnit` attribute (plan 1's item; the dropped `horizontallyRotatable` of `read-differences` is named since). *Done in plan 3, Task 2*.

## Next plan (batch 2): carried from plan 1

Written at the end of plan 1 (2026-11-25, its final review and Ruling U), so the next plan starts from them. Line numbers are those
of the tree at the commit that wrote this section.

Closed by plan 2 (2026-11-26): each item is marked done in plan 2, or is carried on in "Next plan (batch 3): carried from plan 2"
above. Kept as written, with those marks, because plan 2's file cites it.

**Conventions block** (the next plan states these once, for every task):
- *Java exceptions*: `docs/TESTING.md`, "Java exceptions in the core": a NullPointerException is an explicit
  `throw new TypeError(<OpenJDK 21's message>)` when the value's type admits null, never a cast to a non-null type; Java's
  IndexOutOfBoundsException family an `Error` with `__classes` (as `Objects.checkIndex`, `Transformation.arrayIndexOutOfBounds` until plan 3, now the bridge `Objects.checkArrayIndex`), never a
  `RangeError`; tests check the page realm's `TypeError` or the `__classes` and message, never a bare `assert.throws(fn)`.
- *Nullable parameters*: a parameter is typed `| null` when Java does something else than throw at once with null (stores it, passes it
  on, compares it) or a live caller passes null (`CollectionChangeSupport.addCollectionListener`, `SelectionListener.selectionChanged`,
  `TexturesCatalog.addTexturesListener`); one whose null only ends in a NullPointerException may stay non-null.
- *Fields*: pick one form and keep it (Minor 11 below); until then, a new file follows declared fields assigned in the constructor.
  *Ruled in plan 2, Task 2*: `docs/TESTING.md`, "Field convention".
- *Test citations*: one prefix per Java file, declared in the test file's header, never `TS:`; a JDK value names the JDK API and, when run,
  "printed by OpenJDK 21" (Ruling L); `docs/TESTING.md`, "Citations".
- *Shared bridges*: when the Java calls a JDK method that `sh3djs/src/core.js` bridges (`JavaString.hashCode`, `Float.floatToIntBits`,
  `Collections.binarySearch`, `Objects.checkIndex`, `System.identityHashCode`, `StringBuilder`), a rewritten file uses the bridge, never an
  inline copy; a JDK idiom found in two files becomes a bridge (declared in `sh3djs/src/core/types/sweethome3djs.d.ts`, tested against the
  JDK) in its own commit before the stage that needs it (Rulings N and R).
- *Form 3 names*: `docs/AUDIT.md`, "Refactored overload families", form 3; `TextStyle.deriveStyle` is the recorded exception, not a precedent.

**Code**
- Minor 11, style conventions vary: TS parameter properties in `LightSource.ts:33`, `Sash.ts:28`, `HomeDescriptor.ts:33` against
  declared fields elsewhere; field initializers against constructor assignments; `CatalogTexture.ts:297` assigns `__interfaces` below the
  class because the audit reads only that form (`CatalogTexture.ts:28` declares it). Pick one convention, teach the audit the other
  `__interfaces` form if it is the static initializer, and align the 29 files in one commit. *Done in plan 2, Task 2*
  (`docs/TESTING.md`, "Field convention": declared fields, a field initializer when the first value depends on no constructor
  parameter, else a constructor assignment; `__interfaces` keeps `CatalogTexture`'s form, so the audit is unchanged. Changed:
  the parameter properties of `AspectRatio.ts` (`AspectRatio_$WRAPPER`), `BoxBounds.ts`, `HomeDescriptor.ts`, `LightSource.ts`,
  `Sash.ts`; the constant first values of `CollectionChangeSupport.collectionListeners` and `TexturesCategory.textures`.)
- Minor 12, `Collections.binarySearch` (`sh3djs/src/core.js`, declared `sweethome3djs.d.ts:124`) covers only `(List, Object)`; the
  comparator form `binarySearch(List, Object, Comparator)` is still a JSweet inline helper at `Home.ts:850` and in the other files that sort
  with a comparator (about 5 sites): add the overload, tested against the JDK, before those files' stage 3. `FurnitureCategory.ts:89` and
  `FurnitureCatalog.ts:80` hold the `(List, Object)` inline helper the bridge already replaces.
- `RecorderException.ts:31,41` types `cause` `Error | null`, while the core.js exception bridges (`IllegalArgumentException`, ...) are not
  `Error`s (`docs/TYPING.md`, "Known limits"): fix with the d.ts bridges.
- Defect 18's bridge (`sh3djs/src/core.js:289-291`, `EventObject` throws on a null source) also refuses an undefined source: a future
  hand-written `X.call(this)` event subclass with no argument would throw (today only `PropertyChangeEvent`, `core.js:311`, calls it).
- `AspectRatio.ts:34`, `getValue(): number | null`: narrow it at the division sites (`VideoController.ts:166, 205, 225`,
  `AbstractPhotoController.ts:129, 153, 179`) when those files go strict.
- Caches (`TextStyle.ts:94-99`, `Baseboard.ts:80`, and later ones): the cleared-entry tests write null into a private static, since the
  `getInstance` null branch (Java's cleared `WeakReference`) cannot happen in JS. One ruling for all caches: a `WeakRef`, or drop the branch
  and its test. *Done in plan 3, Task 6*: the branch and its two tests dropped (ruling PR-4).
- `TexturesCatalog.ts:156-165` (`TexturesListenerObject`, `TexturesListenerEntry`): the listener-object registry is class-specific; lift
  it into a shared helper (for example in `CollectionChangeSupport`) before the about 49 other listener-wrapper sites go through stage 2.
  *Done in plan 2, Task 2*: `CollectionChangeSupport.addCollectionListener` / `removeCollectionListener` take a
  `CollectionListenerObject<T>` (`CollectionListener.ts`) as well as a function or null, one wrapper function per object counted per
  addition; `TexturesCatalog` delegates to it and keeps only its `NULL_LISTENER` (its own null message).
- A Baseboard hash test with a real `HomeTexture`, once `HomeTexture.hashCode` is fixed (HomeTexture's task: with a real texture,
  Baseboard's hash equals Java's whenever HomeTexture's does). *Done in plan 2, Task 7* (defect 40: `Baseboard.test.mjs`, "hashCode() with a
  real HomeTexture is Java's", values printed by OpenJDK 21).

**Tooling to land first in batch 2**
- A `form2-without-chain` audit defect: a function with overload signatures whose body has no recognised form-2 chain is today silently
  unchecked (`formTwoChainOf`, `bin/lib/java-signatures.mjs`). *Done in plan 2, Task 1* (none in the tree; `docs/AUDIT.md`).
- The `'all'` guard at `bin/lib/java-signatures.mjs:2001-2006`: once a slot's `ambiguous` is `'all'`, a later shape naming branches calls
  `'all'.add(n)` (a TypeError; fail-loud, reached only after a too-deep dispatch or a caught throw). *Done in plan 2, Task 1*
  (`placeShape`: `'all'` stays `'all'`).
- `bin/lib/set-aside.mjs:202` (`javaUnreachable`, `kept.length === 0` sets every operand aside): prove the union wrapper's defect member,
  counted as reaching no branch, can never feed it, or guard it. *Done in plan 2, Task 1*, guarded: the wrapper marks the shape's slot
  `unplaced` and an empty branch's operands stay real (Java-typed arguments carry no union today: no count moved).
- A fixture of an untagged form-1 METHOD collapse (the fixtures cover the tagged and constructor cases). *Done in plan 2, Task 1.*
- `tagNameProblem` ignores static against instance: a subclass constructor tagged with a superclass shape passes. *Done in plan 2,
  Task 1* (both: a constructor shape of another class, and a static shape on an instance member or back, are diagnostics).
- `overload-shared` (`bin/lib/java-signatures.mjs:2065`) needs a ruling on boxed and `*Property` twins (which `shadowing()` treats as one
  shape) before `XMLWriter.writeFloatAttribute` / `writeLongAttribute` or the `FurnitureController` `*Property` families go form 2.
  (Carried further by plan 2, ruling P2-E: nothing in batch 2 meets them.)
- Optional: make the strict list a gate on the stage, `coverage-record --check` failing when a file on `sh3djs/strict-files.json` is not at
  stage 2 (today `refactor:status` only shows it as stage 1). *Done in plan 2, Task 1* (`docs/TESTING.md`).
- (Added by plan 2.) The set-aside `ranBothWays` false negative: a field-default guard last in its block (no `extends`, or last in a
  dispatcher branch), after a statement that throws on some calls, is reported by v8 as a then-block alone with a count above 0 even
  when always taken, and was taken for a guard run both ways. *Done in plan 2, Task 1*: the proof needs code after the guard in tsc's
  output (`docs/TESTING.md`, "Leftovers still in the source"; no count moved).

**Docs**
- `docs/TESTING.md`, the golden round trip (io/ wave): name the dropped `horizontallyRotatable` of `read-differences`, tell apart the two
  shelf forms (`HomeXMLExporter.java:507`, `:515`), and cite the `shelfUnit` attribute.
