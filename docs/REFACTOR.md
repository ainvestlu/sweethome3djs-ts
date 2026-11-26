# Step 1d: the model refactor, file by file

Spec: `docs/superpowers/specs/2026-11-23-model-refactor-design.md`. One row per file of `sh3djs/src/core/model/`: its lines and its
`any` count at 197aa6d (the start of Step 1d) and now, and the stage it has reached (`npm run refactor:status`; docs/TESTING.md,
"Refactoring a class: the three stages": 0 not yet covered, 1 covered with the leftovers set aside or still in the source, 2
leftovers removed from the source, 3 rewritten and on the strict list `sh3djs/strict-files.json`). `PieceOfFurniture.ts` read 1
from 2026-11-25 (Ruling U) until plan 2, Task 3: covered, but its namespace held the lazy static `IDENTITY_ROTATION_$LI$`, now a plain
namespace constant (defect 31). Lines are `wc -l` (`git show 197aa6d:<path> | wc -l` for the
baseline); `any` is the count of `bin/lib/count-any.mjs` (`any` type keywords, read from the syntax tree). Each stage commit of a
class updates its rows and the total.

At the end of plan 2 (4eaa9a7, 2026-11-26; it stopped at its defect cap after Task 8, ruling P2-C): 42 of the 62 files at stage 3
(29 after plan 1; plan 2 added `PieceOfFurniture`, `DoorOrWindow`, `Light`, `ShelfUnit`, `HomeObject`, `Level`, `Label`, `Camera`,
`ObserverCamera`, `HomeTexture`, `HomeMaterial`, `BackgroundImage`, `HomePrint`), 20 at stage 0, none at 1 or 2; the model holds
23073 lines and 1358 `any` (24027 and 1573 after plan 1), the whole core 3605 `any` (`docs/TYPING.md`).

| File | Lines 197aa6d | `any` 197aa6d | Lines now | `any` now | Stage |
|---|---:|---:|---:|---:|---:|
| `AspectRatio.ts` | 60 | 1 | 80 | 0 | 3 |
| `BackgroundImage.ts` | 212 | 10 | 126 | 0 | 3 |
| `Baseboard.ts` | 164 | 16 | 128 | 0 | 3 |
| `BoxBounds.ts` | 132 | 2 | 99 | 0 | 3 |
| `Camera.ts` | 505 | 30 | 324 | 0 | 3 |
| `CatalogDoorOrWindow.ts` | 459 | 162 | 459 | 162 | 0 |
| `CatalogItem.ts` | 44 | 0 | 33 | 0 | 3 |
| `CatalogLight.ts` | 256 | 148 | 256 | 148 | 0 |
| `CatalogPieceOfFurniture.ts` | 2663 | 369 | 2663 | 369 | 0 |
| `CatalogShelfUnit.ts` | 101 | 2 | 101 | 2 | 0 |
| `CatalogTexture.ts` | 425 | 39 | 297 | 0 | 3 |
| `CollectionChangeSupport.ts` | 87 | 9 | 152 | 0 | 3 |
| `CollectionEvent.ts` | 108 | 6 | 91 | 0 | 3 |
| `CollectionListener.ts` | 33 | 0 | 38 | 0 | 3 |
| `Compass.ts` | 1084 | 14 | 972 | 0 | 3 |
| `Content.ts` | 26 | 0 | 26 | 0 | 3 |
| `DamagedHomeRecorderException.ts` | 74 | 5 | 55 | 0 | 3 |
| `DimensionLine.ts` | 831 | 30 | 583 | 0 | 3 |
| `DoorOrWindow.ts` | 70 | 0 | 53 | 0 | 3 |
| `Elevatable.ts` | 39 | 0 | 30 | 0 | 3 |
| `FurnitureCatalog.ts` | 148 | 7 | 130 | 0 | 3 |
| `FurnitureCategory.ts` | 139 | 8 | 111 | 0 | 3 |
| `Home.ts` | 2425 | 226 | 2425 | 226 | 0 |
| `HomeApplication.ts` | 154 | 12 | 117 | 0 | 3 |
| `HomeDescriptor.ts` | 70 | 0 | 59 | 0 | 3 |
| `HomeDoorOrWindow.ts` | 528 | 14 | 528 | 14 | 0 |
| `HomeEnvironment.ts` | 995 | 44 | 576 | 0 | 3 |
| `HomeFurnitureGroup.ts` | 1488 | 35 | 1488 | 35 | 0 |
| `HomeLight.ts` | 196 | 17 | 196 | 17 | 0 |
| `HomeMaterial.ts` | 162 | 23 | 132 | 0 | 3 |
| `HomeObject.ts` | 233 | 30 | 324 | 0 | 3 |
| `HomePieceOfFurniture.ts` | 2690 | 96 | 2690 | 96 | 0 |
| `HomePrint.ts` | 285 | 19 | 181 | 0 | 3 |
| `HomeRecorder.ts` | 51 | 0 | 37 | 0 | 3 |
| `HomeShelfUnit.ts` | 150 | 15 | 150 | 15 | 0 |
| `HomeTexture.ts` | 637 | 66 | 261 | 0 | 3 |
| `IllegalHomonymException.ts` | 45 | 1 | 39 | 0 | 3 |
| `InterruptedRecorderException.ts` | 43 | 1 | 36 | 0 | 3 |
| `Label.ts` | 415 | 9 | 307 | 0 | 3 |
| `Level.ts` | 286 | 11 | 211 | 0 | 3 |
| `Library.ts` | 74 | 0 | 48 | 0 | 3 |
| `Light.ts` | 39 | 0 | 33 | 0 | 3 |
| `LightSource.ts` | 120 | 6 | 75 | 0 | 3 |
| `NotEnoughSpaceRecorderException.ts` | 49 | 1 | 38 | 0 | 3 |
| `ObjectProperty.ts` | 310 | 29 | 292 | 0 | 3 |
| `ObserverCamera.ts` | 322 | 16 | 253 | 0 | 3 |
| `PatternsCatalog.ts` | 82 | 4 | 72 | 0 | 3 |
| `PieceOfFurniture.ts` | 261 | 0 | 154 | 0 | 3 |
| `Polyline.ts` | 1125 | 70 | 843 | 0 | 3 |
| `RecorderException.ts` | 50 | 3 | 55 | 0 | 3 |
| `Room.ts` | 995 | 13 | 772 | 0 | 3 |
| `Sash.ts` | 98 | 0 | 76 | 0 | 3 |
| `Selectable.ts` | 67 | 0 | 42 | 0 | 3 |
| `SelectionEvent.ts` | 77 | 9 | 65 | 0 | 3 |
| `SelectionListener.ts` | 32 | 0 | 27 | 0 | 3 |
| `ShelfUnit.ts` | 38 | 0 | 30 | 0 | 3 |
| `TextStyle.ts` | 390 | 29 | 212 | 0 | 3 |
| `TextureImage.ts` | 56 | 0 | 39 | 0 | 3 |
| `TexturesCatalog.ts` | 121 | 7 | 113 | 0 | 3 |
| `TexturesCategory.ts` | 139 | 8 | 108 | 0 | 3 |
| `Transformation.ts` | 87 | 4 | 120 | 0 | 3 |
| `Wall.ts` | 1580 | 48 | 1074 | 0 | 3 |
| **62 files** | 24625 | 1724 | 21105 | 1084 | |

## Rulings of plan 3

Plan 3 (`docs/superpowers/plans/2026-11-26-model-refactor-batch3.md`) starts from the user's three answers of 2026-11-26 (U-1 to U-3,
binding) and the rulings made writing it (P3-A to P3-D); its controller's rulings while it runs are PR-1 on. Each line: what was decided;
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
- **PR-4**, static caches (P2-F's ruling, for every static cache of this plan and the carried ones; proposed in Task 6, adopted by the
  controller): a cache Java holds through a `WeakReference` is a plain strong reference in the JS edition. `Compass`'s table of time
  zone points (`Compass.java:63`, `:1062-1063`) is built for the first compass and kept (`Compass.getTimeZoneGeographicPoints`); the style and baseboard lists of `TextStyle` and
  `Baseboard` lose their branch for a cleared entry and the two tests that wrote `null` into the private list to reach it; why: nothing
  in the JS edition clears a cache, a `WeakRef` needs the ES2021 library the core's ES5 target lacks, and its clearing depends on the
  garbage collector, which no test can drive; cost: the memory Java gives back (603 points; the styles and baseboards ever made), no
  behaviour.

- **PR-9**, Java code only Java's deserialization reaches (the controller's ruling, plan 3, Task 10 review): a branch Java keeps for
  objects read by its serialization, which the JS edition never does, is left out with the field that guards it, rather than reached
  by a test writing a private field (`Wall.symmetric`, `Wall.java:971-989`; `docs/FORK.md`); why: PR-4's precedent, no call of the JS
  edition can take it; cost: none, unless the JS edition one day reads Java-serialized homes.

## Next plan (batch 4): carried from plan 3

Started by plan 3, Task 8; plan 3's last task completes it. Each item is also under `docs/FORK.md`, "Findings left unfixed".

**Code**
- `Polyline.move`, `Label.move`, `DimensionLine.move`, `Room.move` and `Wall.move` add `dx` and `dy` in doubles where Java adds and stores floats
  (ruling PR-8: PR-5 does not reach `move`); to settle with the exporter's float rounding (the `videoSpeed` item), so that the model
  and the saved homes change together.
- `Polyline` keeps Java's stale path and shape after `setThickness`, `setCapStyle` and `setClosedPath` (an upstream behaviour kept,
  pinned by a test); a fix, if one is wanted, is `clearCaches()` in those three setters and that test's expectations.
- `Wall` keeps one shape for both outlines (with and without the baseboards) and a joined wall's old shape after its neighbour
  changed (upstream behaviours kept, pinned by a test; plan 3, Task 10); a fix, if one is wanted, is a shape per outline, the joined
  walls' shapes cleared with their points, and that test's expectations. `isMiddlePointAt`'s middle line, `getLength`,
  `getStartPointToEndPointDistance` and the straight center stay in doubles (P3-C; `docs/FORK.md`, "Findings left unfixed").
- `Room.setNameAngle` / `setAreaAngle` (and `Label.toPositiveAngle`) keep the double where Java casts the normalised angle to a float;
  stored and saved, so it changes with the exporter's float rounding, as `videoSpeed` (plan 3, Task 9; `docs/FORK.md`, "Findings left
  unfixed").
- `HomeXMLExporter` reads `point [1]` of a polyline or room point of one coordinate (Java throws, the JS writes `y='undefined'`;
  ruling PR-7).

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

**Scope**
- First, plan 2's Task 9, which did not run: `FurnitureCatalog.ts`, `FurnitureCategory.ts`, `HomeApplication.ts` (stage 0). As that task
  said: the listener wrappers go through `CollectionChangeSupport`'s listener-object registry; Review Focus 2 and 3 tests (the page
  builds subclasses with `X.call(this)`, `DefaultFurnitureCatalog.js:30` and `SweetHome3DJSApplication.js:583`: a test builds each one
  so and checks the inherited state and the listeners); the `(List, Object)` inline binary search of `FurnitureCategory.ts:89` and
  `FurnitureCatalog.ts:80` becomes `Collections.binarySearch` of `sh3djs/src/core.js`.
- `ObjectProperty.ts`: at stage 0 with its stage-1 tests (dcde49a) and defects 43-45 (d35927f); its stages 2 and 3 wait for the next
  plan. Five mismatches found past plan 2's cap are under `docs/FORK.md` "Findings left unfixed", "Plan 2's cap reached": the three of
  `ObjectProperty` (`getDisplayedName` twice, `equals` with a null name) need defect numbers in the plan that takes it to stage 2, the
  two of `Home.setFurnitureAdditionalProperties` in the plan that takes `Home`. *Done in plan 3, Task 4*: stages 2 and 3, the three
  mismatches defects 54-56, and defect 57 (the page catalogue's type lookup, found at stage 2).
- The 20 files still at stage 0 (`npm run refactor:status`) are, besides those four, split as P2-A says: geometry, the next plan after
  Task 9's files (`Wall`, `Room`, `Polyline`, `DimensionLine`, `Compass`, `HomeEnvironment`); then furniture and `Home`
  (`CatalogPieceOfFurniture` and `CatalogDoorOrWindow`, `CatalogLight`, `CatalogShelfUnit`; `HomePieceOfFurniture` and
  `HomeDoorOrWindow`, `HomeFurnitureGroup`, `HomeLight`, `HomeShelfUnit`; `Home`).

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
