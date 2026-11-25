# Step 1d: the model refactor, file by file

Spec: `docs/superpowers/specs/2026-11-23-model-refactor-design.md`. One row per file of `sh3djs/src/core/model/`: its lines and its
`any` count at 197aa6d (the start of Step 1d) and now, and the stage it has reached (`npm run refactor:status`; docs/TESTING.md,
"Refactoring a class: the three stages": 0 not yet covered, 1 covered with the leftovers set aside or still in the source, 2
leftovers removed from the source, 3 rewritten and on the strict list `sh3djs/strict-files.json`). `PieceOfFurniture.ts` reads 1
since 2026-11-25 (Ruling U): covered, but its namespace still holds the lazy static `IDENTITY_ROTATION_$LI$`. Lines are `wc -l` (`git show 197aa6d:<path> | wc -l` for the
baseline); `any` is the count of `bin/lib/count-any.mjs` (`any` type keywords, read from the syntax tree). Each stage commit of a
class updates its rows and the total.

| File | Lines 197aa6d | `any` 197aa6d | Lines now | `any` now | Stage |
|---|---:|---:|---:|---:|---:|
| `AspectRatio.ts` | 60 | 1 | 71 | 0 | 3 |
| `BackgroundImage.ts` | 212 | 10 | 212 | 10 | 0 |
| `Baseboard.ts` | 164 | 16 | 132 | 0 | 3 |
| `BoxBounds.ts` | 132 | 2 | 82 | 0 | 3 |
| `Camera.ts` | 505 | 30 | 505 | 30 | 0 |
| `CatalogDoorOrWindow.ts` | 459 | 162 | 459 | 162 | 0 |
| `CatalogItem.ts` | 44 | 0 | 33 | 0 | 3 |
| `CatalogLight.ts` | 256 | 148 | 256 | 148 | 0 |
| `CatalogPieceOfFurniture.ts` | 2663 | 369 | 2663 | 369 | 0 |
| `CatalogShelfUnit.ts` | 101 | 2 | 101 | 2 | 0 |
| `CatalogTexture.ts` | 425 | 39 | 297 | 0 | 3 |
| `CollectionChangeSupport.ts` | 87 | 9 | 87 | 0 | 3 |
| `CollectionEvent.ts` | 108 | 6 | 91 | 0 | 3 |
| `CollectionListener.ts` | 33 | 0 | 29 | 0 | 3 |
| `Compass.ts` | 1084 | 14 | 1084 | 14 | 0 |
| `Content.ts` | 26 | 0 | 26 | 0 | 3 |
| `DamagedHomeRecorderException.ts` | 74 | 5 | 55 | 0 | 3 |
| `DimensionLine.ts` | 831 | 30 | 831 | 30 | 0 |
| `DoorOrWindow.ts` | 70 | 0 | 70 | 0 | 2 |
| `Elevatable.ts` | 39 | 0 | 30 | 0 | 3 |
| `FurnitureCatalog.ts` | 148 | 7 | 148 | 7 | 0 |
| `FurnitureCategory.ts` | 139 | 8 | 139 | 8 | 0 |
| `Home.ts` | 2425 | 226 | 2425 | 226 | 0 |
| `HomeApplication.ts` | 154 | 12 | 154 | 12 | 0 |
| `HomeDescriptor.ts` | 70 | 0 | 51 | 0 | 3 |
| `HomeDoorOrWindow.ts` | 528 | 14 | 528 | 14 | 0 |
| `HomeEnvironment.ts` | 995 | 44 | 995 | 44 | 0 |
| `HomeFurnitureGroup.ts` | 1488 | 35 | 1488 | 35 | 0 |
| `HomeLight.ts` | 196 | 17 | 196 | 17 | 0 |
| `HomeMaterial.ts` | 162 | 23 | 162 | 23 | 0 |
| `HomeObject.ts` | 233 | 30 | 233 | 30 | 0 |
| `HomePieceOfFurniture.ts` | 2690 | 96 | 2690 | 96 | 0 |
| `HomePrint.ts` | 285 | 19 | 285 | 19 | 0 |
| `HomeRecorder.ts` | 51 | 0 | 37 | 0 | 3 |
| `HomeShelfUnit.ts` | 150 | 15 | 150 | 15 | 0 |
| `HomeTexture.ts` | 637 | 66 | 637 | 66 | 0 |
| `IllegalHomonymException.ts` | 45 | 1 | 39 | 0 | 3 |
| `InterruptedRecorderException.ts` | 43 | 1 | 36 | 0 | 3 |
| `Label.ts` | 415 | 9 | 415 | 9 | 0 |
| `Level.ts` | 286 | 11 | 286 | 11 | 0 |
| `Library.ts` | 74 | 0 | 48 | 0 | 3 |
| `Light.ts` | 39 | 0 | 39 | 0 | 2 |
| `LightSource.ts` | 120 | 6 | 61 | 0 | 3 |
| `NotEnoughSpaceRecorderException.ts` | 49 | 1 | 38 | 0 | 3 |
| `ObjectProperty.ts` | 310 | 29 | 310 | 29 | 0 |
| `ObserverCamera.ts` | 322 | 16 | 322 | 16 | 0 |
| `PatternsCatalog.ts` | 82 | 4 | 72 | 0 | 3 |
| `PieceOfFurniture.ts` | 261 | 0 | 261 | 0 | 1 |
| `Polyline.ts` | 1125 | 70 | 1125 | 70 | 0 |
| `RecorderException.ts` | 50 | 3 | 55 | 0 | 3 |
| `Room.ts` | 995 | 13 | 995 | 13 | 0 |
| `Sash.ts` | 98 | 0 | 62 | 0 | 3 |
| `Selectable.ts` | 67 | 0 | 42 | 0 | 3 |
| `SelectionEvent.ts` | 77 | 9 | 65 | 0 | 3 |
| `SelectionListener.ts` | 32 | 0 | 27 | 0 | 3 |
| `ShelfUnit.ts` | 38 | 0 | 38 | 0 | 2 |
| `TextStyle.ts` | 390 | 29 | 216 | 0 | 3 |
| `TextureImage.ts` | 56 | 0 | 39 | 0 | 3 |
| `TexturesCatalog.ts` | 121 | 7 | 166 | 0 | 3 |
| `TexturesCategory.ts` | 139 | 8 | 122 | 0 | 3 |
| `Transformation.ts` | 87 | 4 | 131 | 0 | 3 |
| `Wall.ts` | 1580 | 48 | 1580 | 48 | 0 |
| **62 files** | 24625 | 1724 | 24022 | 1573 | |
