# Step 1d: the model refactor, file by file

Spec: `docs/superpowers/specs/2026-11-23-model-refactor-design.md`. One row per file of `sh3djs/src/core/model/`: its lines and its
`any` count at 197aa6d (the start of Step 1d) and now, and the stage it has reached (`npm run refactor:status`; docs/TESTING.md,
"Refactoring a class: the three stages": 0 not yet covered, 1 covered with the leftovers set aside or still in the source, 2
leftovers removed from the source, 3 rewritten and on the strict list `sh3djs/strict-files.json`). `PieceOfFurniture.ts` read 1
from 2026-11-25 (Ruling U) until plan 2, Task 3: covered, but its namespace held the lazy static `IDENTITY_ROTATION_$LI$`, now a plain
namespace constant (defect 31). Lines are `wc -l` (`git show 197aa6d:<path> | wc -l` for the
baseline); `any` is the count of `bin/lib/count-any.mjs` (`any` type keywords, read from the syntax tree). Each stage commit of a
class updates its rows and the total.

| File | Lines 197aa6d | `any` 197aa6d | Lines now | `any` now | Stage |
|---|---:|---:|---:|---:|---:|
| `AspectRatio.ts` | 60 | 1 | 80 | 0 | 3 |
| `BackgroundImage.ts` | 212 | 10 | 212 | 10 | 0 |
| `Baseboard.ts` | 164 | 16 | 132 | 0 | 3 |
| `BoxBounds.ts` | 132 | 2 | 99 | 0 | 3 |
| `Camera.ts` | 505 | 30 | 328 | 0 | 3 |
| `CatalogDoorOrWindow.ts` | 459 | 162 | 459 | 162 | 0 |
| `CatalogItem.ts` | 44 | 0 | 33 | 0 | 3 |
| `CatalogLight.ts` | 256 | 148 | 256 | 148 | 0 |
| `CatalogPieceOfFurniture.ts` | 2663 | 369 | 2663 | 369 | 0 |
| `CatalogShelfUnit.ts` | 101 | 2 | 101 | 2 | 0 |
| `CatalogTexture.ts` | 425 | 39 | 297 | 0 | 3 |
| `CollectionChangeSupport.ts` | 87 | 9 | 152 | 0 | 3 |
| `CollectionEvent.ts` | 108 | 6 | 91 | 0 | 3 |
| `CollectionListener.ts` | 33 | 0 | 38 | 0 | 3 |
| `Compass.ts` | 1084 | 14 | 1084 | 14 | 0 |
| `Content.ts` | 26 | 0 | 26 | 0 | 3 |
| `DamagedHomeRecorderException.ts` | 74 | 5 | 55 | 0 | 3 |
| `DimensionLine.ts` | 831 | 30 | 831 | 30 | 0 |
| `DoorOrWindow.ts` | 70 | 0 | 53 | 0 | 3 |
| `Elevatable.ts` | 39 | 0 | 30 | 0 | 3 |
| `FurnitureCatalog.ts` | 148 | 7 | 148 | 7 | 0 |
| `FurnitureCategory.ts` | 139 | 8 | 139 | 8 | 0 |
| `Home.ts` | 2425 | 226 | 2425 | 226 | 0 |
| `HomeApplication.ts` | 154 | 12 | 154 | 12 | 0 |
| `HomeDescriptor.ts` | 70 | 0 | 59 | 0 | 3 |
| `HomeDoorOrWindow.ts` | 528 | 14 | 528 | 14 | 0 |
| `HomeEnvironment.ts` | 995 | 44 | 995 | 44 | 0 |
| `HomeFurnitureGroup.ts` | 1488 | 35 | 1488 | 35 | 0 |
| `HomeLight.ts` | 196 | 17 | 196 | 17 | 0 |
| `HomeMaterial.ts` | 162 | 23 | 162 | 23 | 0 |
| `HomeObject.ts` | 233 | 30 | 324 | 0 | 3 |
| `HomePieceOfFurniture.ts` | 2690 | 96 | 2690 | 96 | 0 |
| `HomePrint.ts` | 285 | 19 | 285 | 19 | 0 |
| `HomeRecorder.ts` | 51 | 0 | 37 | 0 | 3 |
| `HomeShelfUnit.ts` | 150 | 15 | 150 | 15 | 0 |
| `HomeTexture.ts` | 637 | 66 | 637 | 66 | 0 |
| `IllegalHomonymException.ts` | 45 | 1 | 39 | 0 | 3 |
| `InterruptedRecorderException.ts` | 43 | 1 | 36 | 0 | 3 |
| `Label.ts` | 415 | 9 | 307 | 0 | 3 |
| `Level.ts` | 286 | 11 | 211 | 0 | 3 |
| `Library.ts` | 74 | 0 | 48 | 0 | 3 |
| `Light.ts` | 39 | 0 | 33 | 0 | 3 |
| `LightSource.ts` | 120 | 6 | 75 | 0 | 3 |
| `NotEnoughSpaceRecorderException.ts` | 49 | 1 | 38 | 0 | 3 |
| `ObjectProperty.ts` | 310 | 29 | 310 | 29 | 0 |
| `ObserverCamera.ts` | 322 | 16 | 253 | 0 | 3 |
| `PatternsCatalog.ts` | 82 | 4 | 72 | 0 | 3 |
| `PieceOfFurniture.ts` | 261 | 0 | 154 | 0 | 3 |
| `Polyline.ts` | 1125 | 70 | 1125 | 70 | 0 |
| `RecorderException.ts` | 50 | 3 | 55 | 0 | 3 |
| `Room.ts` | 995 | 13 | 995 | 13 | 0 |
| `Sash.ts` | 98 | 0 | 76 | 0 | 3 |
| `Selectable.ts` | 67 | 0 | 42 | 0 | 3 |
| `SelectionEvent.ts` | 77 | 9 | 65 | 0 | 3 |
| `SelectionListener.ts` | 32 | 0 | 27 | 0 | 3 |
| `ShelfUnit.ts` | 38 | 0 | 30 | 0 | 3 |
| `TextStyle.ts` | 390 | 29 | 216 | 0 | 3 |
| `TextureImage.ts` | 56 | 0 | 39 | 0 | 3 |
| `TexturesCatalog.ts` | 121 | 7 | 113 | 0 | 3 |
| `TexturesCategory.ts` | 139 | 8 | 121 | 0 | 3 |
| `Transformation.ts` | 87 | 4 | 131 | 0 | 3 |
| `Wall.ts` | 1580 | 48 | 1580 | 48 | 0 |
| **62 files** | 24625 | 1724 | 23628 | 1477 | |

## Next plan (batch 2): carried from plan 1

Written at the end of plan 1 (2026-11-25, its final review and Ruling U), so the next plan starts from them. Line numbers are those
of the tree at the commit that wrote this section.

**Conventions block** (the next plan states these once, for every task):
- *Java exceptions*: `docs/TESTING.md`, "Java exceptions in the core": a NullPointerException is an explicit
  `throw new TypeError(<OpenJDK 21's message>)` when the value's type admits null, never a cast to a non-null type; Java's
  IndexOutOfBoundsException family an `Error` with `__classes` (as `Objects.checkIndex`, `Transformation.arrayIndexOutOfBounds`), never a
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
  and its test.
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
