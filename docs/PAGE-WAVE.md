# Page-code wave: measurements

Measured at commit d0b8a96233b7 on 2026-12-27. Regenerate: `node bin/lib/measure-page.mjs all > docs/PAGE-WAVE.md` (about 15 minutes; `unit`, `e2e` and `html` alone print one section; `e2e --names` lists the reached functions).

## E2E reach (R4)

Chromium JS coverage (`page.coverage`, every page of the 25 tests of `smoke.spec.ts` and `baseline.spec.ts`, reloads merged) on an unminified bundle built in a scratch folder (the committed dist is not touched). A function is "reached" when V8 ran it at least once; the total is counted on the source (functions, methods, accessors and arrows). The compiled logic project (the core and the converted page files) is one row: it is not mapped to its files. The recorder's web worker (`HomeZipWorker.ts`) is not measured: page coverage does not see workers.

| file | script | functions | reached by e2e | % |
| --- | --- | --- | --- | --- |
| `compiled bridges project` | `core.min.js` | 254 | 158 | 62 % |
| `compiled graphics2d project` | `graphics2d.min.js` | 58 | 43 | 74 % |
| `compiled logic project (core + page files)` | `sweethome3d.min.js` | 5824 | 2084 | 36 % |
| `compiled recorder project` | `recorderworker.min.js` | 213 | 77 | 36 % |
| `compiled three project` | `sweethome3d.min.js` | 772 | 489 | 63 % |
| `compiled triangulator project` | `triangulator.min.js` | 105 | 73 | 70 % |
| `compiled ui project` | `sweethome3d.min.js` | 2800 | 747 | 27 % |
| `compiled view project` | `sweethome3d.min.js` | 665 | 352 | 53 % |
| `compiled zip project` | `zip.min.js` | 87 | 43 | 49 % |

Page files (every row but the compiled project): 0 of 0 functions reached (-). With the compiled project: 4066 of 10778 (38 %); 0 reached V8 functions matched no source function (not counted).


## Unit coverage and branch counts (R6)

The coverage record of the unit suites (`tests/unit/core/coverage.json`, which `npm test` checks). "Branch points" and "functions (static)" are counted on the source, not run: if and `?:` 2 each, `&&` `||` `??` 1, case/default 1, catch 1, loop 1; every function, method, accessor and arrow. c8 counts V8 blocks; the few it counts that are not in the source (docs/TESTING.md) are why a complete file can show less than 100 %.

| file | lines | functions (static) | branch points (static) | c8 lines | c8 branches | c8 functions |
| --- | --- | --- | --- | --- | --- | --- |
| `BackendHomeRecorder.ts` | 944 | 126 | 259 | 944/944 (100 %) | 362/364 (99 %) | 83/83 (100 %) |
| `BackendImageEncoder.ts` | 65 | 7 | 6 | 65/65 (100 %) | 14/14 (100 %) | 2/2 (100 %) |
| `BackendSession.ts` | 297 | 20 | 74 | 297/297 (100 %) | 84/84 (100 %) | 17/17 (100 %) |
| `BackendSettings.ts` | 247 | 8 | 82 | 247/247 (100 %) | 105/105 (100 %) | 8/8 (100 %) |
| `BackendTexts.ts` | 444 | 9 | 24 | 444/444 (100 %) | 36/36 (100 %) | 8/8 (100 %) |
| `ComputerFiles.ts` | 376 | 27 | 95 | 376/376 (100 %) | 119/120 (99 %) | 22/22 (100 %) |
| `ContentDigestManager.ts` | 279 | 26 | 50 | 279/279 (100 %) | 80/80 (100 %) | 21/21 (100 %) |
| `DefaultFurnitureCatalog.ts` | 842 | 33 | 120 | 842/842 (100 %) | 158/159 (99 %) | 25/25 (100 %) |
| `DefaultPatternTexture.ts` | 95 | 7 | 4 | 95/95 (100 %) | 12/12 (100 %) | 7/7 (100 %) |
| `DefaultTexturesCatalog.ts` | 206 | 11 | 28 | 206/206 (100 %) | 40/41 (98 %) | 7/7 (100 %) |
| `DefaultUserPreferences.ts` | 121 | 9 | 8 | 121/121 (100 %) | 19/19 (100 %) | 9/9 (100 %) |
| `DirectHomeRecorder.ts` | 461 | 39 | 109 | 461/461 (100 %) | 130/130 (100 %) | 30/30 (100 %) |
| `HomeComparison.ts` | 648 | 63 | 217 | 648/648 (100 %) | 265/266 (100 %) | 47/47 (100 %) |
| `LengthUnit.ts` | 897 | 73 | 124 | 897/897 (100 %) | 203/216 (94 %) | 67/67 (100 %) |
| `MenuMode.ts` | 78 | 4 | 9 | 78/78 (100 %) | 13/13 (100 %) | 3/3 (100 %) |
| `RecordedUserPreferences.ts` | 1266 | 87 | 257 | 1266/1266 (100 %) | 304/304 (100 %) | 72/72 (100 %) |
| `ResourceBundleTools.ts` | 120 | 6 | 22 | 120/120 (100 %) | 29/29 (100 %) | 6/6 (100 %) |
| `ShapeTools.ts` | 140 | 5 | 41 | 140/140 (100 %) | 46/46 (100 %) | 3/3 (100 %) |
| `UserPreferences.ts` | 1056 | 105 | 120 | 1056/1056 (100 %) | 184/184 (100 %) | 93/93 (100 %) |
| `bridges/Angles.ts` | 47 | 2 | 0 | 47/47 (100 %) | 3/3 (100 %) | 2/2 (100 %) |
| `bridges/Arrays.ts` | 101 | 6 | 22 | 101/101 (100 %) | 32/32 (100 %) | 5/5 (100 %) |
| `bridges/Booleans.ts` | 43 | 1 | 2 | 43/43 (100 %) | 5/5 (100 %) | 1/1 (100 %) |
| `bridges/Chars.ts` | 74 | 2 | 21 | 74/74 (100 %) | 25/25 (100 %) | 2/2 (100 %) |
| `bridges/Collator.ts` | 194 | 12 | 22 | 194/194 (100 %) | 35/35 (100 %) | 10/10 (100 %) |
| `bridges/Collections.ts` | 73 | 5 | 9 | 73/73 (100 %) | 16/16 (100 %) | 3/3 (100 %) |
| `bridges/Currency.ts` | 71 | 2 | 9 | 71/71 (100 %) | 14/14 (100 %) | 2/2 (100 %) |
| `bridges/CurrencyFormat.ts` | 90 | 5 | 11 | 90/90 (100 %) | 20/21 (95 %) | 5/5 (100 %) |
| `bridges/DecimalFormat.ts` | 135 | 4 | 29 | 135/135 (100 %) | 30/31 (97 %) | 4/4 (100 %) |
| `bridges/Doubles.ts` | 62 | 2 | 15 | 62/62 (100 %) | 19/19 (100 %) | 2/2 (100 %) |
| `bridges/Enums.ts` | 50 | 1 | 6 | 50/50 (100 %) | 8/8 (100 %) | 1/1 (100 %) |
| `bridges/Errors.ts` | 189 | 4 | 7 | 189/189 (100 %) | 9/9 (100 %) | 3/3 (100 %) |
| `bridges/EventObject.ts` | 46 | 2 | 2 | 46/46 (100 %) | 5/5 (100 %) | 2/2 (100 %) |
| `bridges/Floats.ts` | 574 | 35 | 179 | 574/574 (100 %) | 230/230 (100 %) | 30/30 (100 %) |
| `bridges/Format.ts` | 95 | 4 | 20 | 95/95 (100 %) | 21/21 (100 %) | 5/5 (100 %) |
| `bridges/HashMapKeySet.ts` | 112 | 12 | 4 | 112/112 (100 %) | 17/17 (100 %) | 12/12 (100 %) |
| `bridges/HashMapKeys.ts` | 720 | 24 | 228 | 720/720 (100 %) | 228/228 (100 %) | 24/24 (100 %) |
| `bridges/IntegerFormat.ts` | 51 | 2 | 4 | 51/51 (100 %) | 9/9 (100 %) | 3/3 (100 %) |
| `bridges/Ints.ts` | 114 | 4 | 40 | 114/114 (100 %) | 51/51 (100 %) | 4/4 (100 %) |
| `bridges/KeyStrokes.ts` | 162 | 1 | 16 | 162/162 (100 %) | 12/12 (100 %) | 1/1 (100 %) |
| `bridges/Locales.ts` | 71 | 2 | 13 | 71/71 (100 %) | 21/21 (100 %) | 2/2 (100 %) |
| `bridges/Longs.ts` | 52 | 3 | 2 | 52/52 (100 %) | 6/6 (100 %) | 3/3 (100 %) |
| `bridges/NumberFormat.ts` | 244 | 14 | 66 | 244/244 (100 %) | 88/88 (100 %) | 15/15 (100 %) |
| `bridges/Objects.ts` | 143 | 7 | 27 | 143/143 (100 %) | 37/37 (100 %) | 7/7 (100 %) |
| `bridges/ParsePosition.ts` | 55 | 5 | 0 | 55/55 (100 %) | 6/6 (100 %) | 5/5 (100 %) |
| `bridges/PropertyChangeEvent.ts` | 57 | 4 | 0 | 57/57 (100 %) | 6/6 (100 %) | 4/4 (100 %) |
| `bridges/PropertyChangeListenerProxy.ts` | 66 | 4 | 2 | 66/66 (100 %) | 6/6 (100 %) | 4/4 (100 %) |
| `bridges/PropertyChangeSupport.ts` | 236 | 19 | 62 | 236/236 (100 %) | 64/64 (100 %) | 11/11 (100 %) |
| `bridges/Rounding.ts` | 90 | 3 | 18 | 90/90 (100 %) | 23/23 (100 %) | 3/3 (100 %) |
| `bridges/StringBuilder.ts` | 70 | 4 | 5 | 70/70 (100 %) | 12/12 (100 %) | 5/5 (100 %) |
| `bridges/StringWriter.ts` | 43 | 2 | 0 | 43/43 (100 %) | 4/4 (100 %) | 3/3 (100 %) |
| `bridges/Strings.ts` | 152 | 7 | 29 | 152/152 (100 %) | 41/41 (100 %) | 7/7 (100 %) |
| `bridges/TimeZone.ts` | 356 | 12 | 72 | 356/356 (100 %) | 98/98 (100 %) | 12/12 (100 %) |
| `bridges/Uuids.ts` | 44 | 2 | 5 | 44/44 (100 %) | 8/8 (100 %) | 1/1 (100 %) |
| `graphics2d/AbstractAction.ts` | 256 | 11 | 27 | 256/256 (100 %) | 34/34 (100 %) | 11/11 (100 %) |
| `graphics2d/Font.ts` | 109 | 3 | 17 | 109/109 (100 %) | 13/13 (100 %) | 3/3 (100 %) |
| `graphics2d/FontMetrics.ts` | 142 | 6 | 16 | 142/142 (100 %) | 19/19 (100 %) | 6/6 (100 %) |
| `graphics2d/Graphics2D.ts` | 417 | 35 | 29 | 417/417 (100 %) | 60/60 (100 %) | 33/33 (100 %) |
| `recorder/BlobURLContent.ts` | 106 | 6 | 10 | 106/106 (100 %) | 17/18 (94 %) | 5/5 (100 %) |
| `recorder/ColorTools.ts` | 112 | 7 | 14 | 112/112 (100 %) | 21/21 (100 %) | 7/7 (100 %) |
| `recorder/CoreTools.ts` | 417 | 25 | 98 | 417/417 (100 %) | 110/110 (100 %) | 19/19 (100 %) |
| `recorder/HomeURLContent.ts` | 32 | 0 | 0 | 32/32 (100 %) | 2/2 (100 %) | 1/1 (100 %) |
| `recorder/HomeZipWorker.ts` | 81 | 6 | 5 | 81/81 (100 %) | 11/11 (100 %) | 4/4 (100 %) |
| `recorder/HomeZipWriter.ts` | 367 | 33 | 60 | 367/367 (100 %) | 96/96 (100 %) | 25/25 (100 %) |
| `recorder/ImageTools.ts` | 79 | 4 | 8 | 79/79 (100 %) | 13/13 (100 %) | 3/3 (100 %) |
| `recorder/IndexedDBStore.ts` | 214 | 33 | 14 | 214/214 (100 %) | 48/48 (100 %) | 14/14 (100 %) |
| `recorder/IndexedDBURLContent.ts` | 165 | 11 | 36 | 165/165 (100 %) | 36/37 (97 %) | 11/11 (100 %) |
| `recorder/LocalStorageURLContent.ts` | 106 | 5 | 23 | 106/106 (100 %) | 24/25 (96 %) | 5/5 (100 %) |
| `recorder/LocalURLContent.ts` | 231 | 19 | 39 | 231/231 (100 %) | 51/51 (100 %) | 17/17 (100 %) |
| `recorder/OperatingSystem.ts` | 86 | 6 | 7 | 86/86 (100 %) | 14/14 (100 %) | 6/6 (100 %) |
| `recorder/SimpleURLContent.ts` | 32 | 0 | 0 | 32/32 (100 %) | 2/2 (100 %) | 1/1 (100 %) |
| `recorder/StorageURLs.ts` | 226 | 12 | 29 | 226/226 (100 %) | 44/44 (100 %) | 12/12 (100 %) |
| `recorder/URLContent.ts` | 188 | 10 | 35 | 188/188 (100 %) | 41/41 (100 %) | 10/10 (100 %) |
| `recorder/ZIPTools.ts` | 283 | 19 | 83 | 283/283 (100 %) | 97/97 (100 %) | 15/15 (100 %) |
| `three/Astronomy.ts` | 178 | 11 | 4 | 178/178 (100 %) | 16/16 (100 %) | 11/11 (100 %) |
| `three/HTMLCanvas3D.ts` | 1134 | 82 | 212 | 1134/1134 (100 %) | 259/260 (100 %) | 67/67 (100 %) |
| `three/HomeLighting.ts` | 1069 | 75 | 241 | 1069/1069 (100 %) | 260/261 (100 %) | 69/69 (100 %) |
| `three/HomeVegetation.ts` | 672 | 48 | 171 | 672/672 (100 %) | 194/195 (99 %) | 39/39 (100 %) |
| `three/LampBudget.ts` | 137 | 10 | 24 | 137/137 (100 %) | 34/34 (100 %) | 4/4 (100 %) |
| `three/LightingBar.ts` | 500 | 51 | 68 | 500/500 (100 %) | 102/103 (99 %) | 31/31 (100 %) |
| `three/LightingBarModel.ts` | 295 | 32 | 46 | 295/295 (100 %) | 72/72 (100 %) | 29/29 (100 %) |
| `three/LightingSettings.ts` | 133 | 7 | 39 | 133/133 (100 %) | 42/42 (100 %) | 7/7 (100 %) |
| `three/LocationModel.ts` | 158 | 16 | 40 | 158/158 (100 %) | 57/57 (100 %) | 15/15 (100 %) |
| `three/LocationPanel.ts` | 207 | 19 | 16 | 207/207 (100 %) | 34/34 (100 %) | 9/9 (100 %) |
| `three/SurfaceRelief.ts` | 156 | 11 | 28 | 156/156 (100 %) | 42/43 (98 %) | 9/9 (100 %) |
| `three/RoomTags.ts` | 297 | 26 | 66 | 297/297 (100 %) | 88/88 (100 %) | 19/19 (100 %) |
| `three/ShadowLines.ts` | 835 | 65 | 205 | 835/835 (100 %) | 251/252 (100 %) | 39/39 (100 %) |
| `three/ShadowLinesModel.ts` | 455 | 32 | 125 | 455/455 (100 %) | 149/149 (100 %) | 27/27 (100 %) |
| `three/ShadowRegion.ts` | 374 | 15 | 128 | 374/374 (100 %) | 139/140 (99 %) | 16/16 (100 %) |
| `three/SkyModel.ts` | 242 | 20 | 6 | 242/242 (100 %) | 27/27 (100 %) | 17/17 (100 %) |
| `three/ThreeMaterials.ts` | 780 | 45 | 220 | 780/780 (100 %) | 243/244 (100 %) | 41/41 (100 %) |
| `three/ThreeScene.ts` | 824 | 49 | 244 | 824/824 (100 %) | 254/255 (100 %) | 44/44 (100 %) |
| `three/ThreeSky.ts` | 508 | 20 | 27 | 508/508 (100 %) | 40/41 (98 %) | 19/19 (100 %) |
| `three/ThreeTextures.ts` | 301 | 19 | 77 | 301/301 (100 %) | 99/99 (100 %) | 19/19 (100 %) |
| `three/VegetationLayout.ts` | 696 | 36 | 166 | 696/696 (100 %) | 200/200 (100 %) | 32/32 (100 %) |
| `three/VegetationModels.ts` | 326 | 30 | 27 | 326/326 (100 %) | 57/57 (100 %) | 27/27 (100 %) |
| `triangulator/Triangulator.ts` | 1693 | 93 | 448 | 1693/1693 (100 %) | 526/527 (100 %) | 97/97 (100 %) |
| `ui/AutoRecoveryManager.ts` | 538 | 44 | 96 | 538/538 (100 %) | 106/108 (98 %) | 37/37 (100 %) |
| `ui/BackendBanner.ts` | 168 | 15 | 20 | 168/168 (100 %) | 35/35 (100 %) | 14/14 (100 %) |
| `ui/BackendDialogs.ts` | 193 | 19 | 20 | 193/193 (100 %) | 29/29 (100 %) | 16/16 (100 %) |
| `ui/BackendHomeController.ts` | 404 | 70 | 55 | 404/404 (100 %) | 115/115 (100 %) | 44/44 (100 %) |
| `ui/BackgroundImageWizardPanel.ts` | 271 | 38 | 45 | 271/271 (100 %) | 76/76 (100 %) | 29/29 (100 %) |
| `ui/BaseboardChoiceComponent.ts` | 88 | 16 | 4 | 88/88 (100 %) | 21/21 (100 %) | 15/15 (100 %) |
| `ui/BaseboardDialog.ts` | 56 | 4 | 0 | 56/56 (100 %) | 5/6 (83 %) | 4/4 (100 %) |
| `ui/CatalogDragAndDrop.ts` | 254 | 17 | 65 | 254/254 (100 %) | 77/77 (100 %) | 17/17 (100 %) |
| `ui/CatalogListModel.ts` | 222 | 14 | 52 | 222/222 (100 %) | 61/61 (100 %) | 13/13 (100 %) |
| `ui/ColorButton.ts` | 125 | 9 | 13 | 125/125 (100 %) | 16/16 (100 %) | 8/8 (100 %) |
| `ui/ColorChooserModel.ts` | 66 | 6 | 8 | 66/66 (100 %) | 18/18 (100 %) | 6/6 (100 %) |
| `ui/ComboBoxModel.ts` | 47 | 3 | 8 | 47/47 (100 %) | 11/11 (100 %) | 3/3 (100 %) |
| `ui/CompassDialog.ts` | 112 | 24 | 5 | 112/112 (100 %) | 29/30 (97 %) | 16/16 (100 %) |
| `ui/DialogModel.ts` | 91 | 7 | 14 | 91/91 (100 %) | 22/22 (100 %) | 6/6 (100 %) |
| `ui/DimensionLineDialog.ts` | 130 | 31 | 13 | 130/130 (100 %) | 45/46 (98 %) | 31/31 (100 %) |
| `ui/DocumentListeners.ts` | 53 | 3 | 16 | 53/53 (100 %) | 17/17 (100 %) | 2/2 (100 %) |
| `ui/Dom.ts` | 159 | 10 | 44 | 159/159 (100 %) | 47/47 (100 %) | 9/9 (100 %) |
| `ui/EditorBootstrap.ts` | 115 | 11 | 22 | 115/115 (100 %) | 33/33 (100 %) | 5/5 (100 %) |
| `ui/FileDialogs.ts` | 120 | 13 | 18 | 120/120 (100 %) | 30/30 (100 %) | 9/9 (100 %) |
| `ui/FormControls.ts` | 306 | 45 | 32 | 306/306 (100 %) | 72/73 (99 %) | 33/33 (100 %) |
| `ui/FurnitureCatalogListPanel.ts` | 517 | 46 | 100 | 517/517 (100 %) | 110/110 (100 %) | 26/26 (100 %) |
| `ui/FurnitureTableModel.ts` | 417 | 25 | 128 | 417/417 (100 %) | 135/135 (100 %) | 22/22 (100 %) |
| `ui/FurnitureTablePanel.ts` | 313 | 30 | 51 | 313/313 (100 %) | 69/69 (100 %) | 27/27 (100 %) |
| `ui/Gestures.ts` | 154 | 16 | 36 | 154/154 (100 %) | 53/53 (100 %) | 15/15 (100 %) |
| `ui/Home3DAttributesDialog.ts` | 93 | 23 | 2 | 93/93 (100 %) | 26/27 (96 %) | 16/16 (100 %) |
| `ui/HomeAction.ts` | 84 | 10 | 11 | 84/84 (100 %) | 20/21 (95 %) | 9/9 (100 %) |
| `ui/HomeActions.ts` | 424 | 138 | 43 | 424/424 (100 %) | 179/180 (99 %) | 25/25 (100 %) |
| `ui/HomeChangesDialog.ts` | 154 | 11 | 38 | 154/154 (100 %) | 44/44 (100 %) | 10/10 (100 %) |
| `ui/HomeClipboard.ts` | 45 | 4 | 2 | 45/45 (100 %) | 8/8 (100 %) | 5/5 (100 %) |
| `ui/HomeComponent3D.ts` | 292 | 23 | 21 | 292/292 (100 %) | 42/42 (100 %) | 22/22 (100 %) |
| `ui/HomeDialogs.ts` | 149 | 23 | 12 | 149/149 (100 %) | 36/38 (95 %) | 14/14 (100 %) |
| `ui/HomeExtent.ts` | 173 | 12 | 58 | 173/173 (100 %) | 61/61 (100 %) | 11/11 (100 %) |
| `ui/HomeFurnitureDialog.ts` | 267 | 66 | 50 | 267/267 (100 %) | 112/113 (99 %) | 65/65 (100 %) |
| `ui/HomeLayout.ts` | 157 | 18 | 17 | 157/157 (100 %) | 31/31 (100 %) | 16/16 (100 %) |
| `ui/HomeLevelSelector.ts` | 91 | 7 | 14 | 91/91 (100 %) | 19/19 (100 %) | 6/6 (100 %) |
| `ui/HomeMenuBar.ts` | 195 | 20 | 40 | 195/195 (100 %) | 59/59 (100 %) | 14/14 (100 %) |
| `ui/HomeMenus.ts` | 285 | 32 | 51 | 285/285 (100 %) | 77/78 (99 %) | 22/22 (100 %) |
| `ui/HomeObjects3D.ts` | 468 | 48 | 102 | 468/468 (100 %) | 130/130 (100 %) | 37/37 (100 %) |
| `ui/HomePane.ts` | 350 | 62 | 47 | 350/350 (100 %) | 100/100 (100 %) | 53/53 (100 %) |
| `ui/HomeSplitter.ts` | 177 | 14 | 38 | 177/177 (100 %) | 47/47 (100 %) | 14/14 (100 %) |
| `ui/HomeToolBar.ts` | 209 | 30 | 40 | 209/209 (100 %) | 60/60 (100 %) | 18/18 (100 %) |
| `ui/HomeViews.ts` | 92 | 6 | 9 | 92/92 (100 %) | 15/15 (100 %) | 6/6 (100 %) |
| `ui/ImportedFurniturePanel.ts` | 506 | 82 | 109 | 506/506 (100 %) | 153/153 (100 %) | 60/60 (100 %) |
| `ui/ImportedTextureWizardPanel.ts` | 217 | 37 | 38 | 217/217 (100 %) | 71/71 (100 %) | 25/25 (100 %) |
| `ui/JSColorChooser.ts` | 213 | 13 | 27 | 213/213 (100 %) | 34/34 (100 %) | 10/10 (100 %) |
| `ui/JSColorChooserDialog.ts` | 81 | 5 | 8 | 81/81 (100 %) | 13/14 (93 %) | 3/3 (100 %) |
| `ui/JSComboBox.ts` | 197 | 14 | 19 | 197/197 (100 %) | 29/29 (100 %) | 11/11 (100 %) |
| `ui/JSComponent.ts` | 234 | 17 | 33 | 234/234 (100 %) | 54/54 (100 %) | 16/16 (100 %) |
| `ui/JSDialog.ts` | 283 | 26 | 49 | 283/283 (100 %) | 61/61 (100 %) | 17/17 (100 %) |
| `ui/JSImageResizingDialog.ts` | 89 | 6 | 7 | 89/89 (100 %) | 14/15 (93 %) | 4/4 (100 %) |
| `ui/JSModelMaterialsSelectorDialog.ts` | 538 | 58 | 93 | 538/538 (100 %) | 126/127 (99 %) | 43/43 (100 %) |
| `ui/JSPopupMenu.ts` | 630 | 38 | 189 | 630/630 (100 %) | 186/187 (99 %) | 23/23 (100 %) |
| `ui/JSSpinner.ts` | 359 | 44 | 32 | 359/359 (100 %) | 69/69 (100 %) | 36/36 (100 %) |
| `ui/JSTextureDialog.ts` | 407 | 43 | 57 | 407/407 (100 %) | 95/96 (99 %) | 30/30 (100 %) |
| `ui/JSTreeTable.ts` | 558 | 41 | 146 | 558/558 (100 %) | 142/142 (100 %) | 29/29 (100 %) |
| `ui/JSViewFactory.ts` | 165 | 31 | 7 | 165/165 (100 %) | 39/39 (100 %) | 31/31 (100 %) |
| `ui/JSWizardDialog.ts` | 195 | 19 | 28 | 195/195 (100 %) | 43/44 (98 %) | 8/8 (100 %) |
| `ui/LabelDialog.ts` | 130 | 25 | 23 | 130/130 (100 %) | 49/50 (98 %) | 21/21 (100 %) |
| `ui/LevelDialog.ts` | 133 | 22 | 16 | 133/133 (100 %) | 37/38 (97 %) | 20/20 (100 %) |
| `ui/LocalFileHomeController.ts` | 182 | 23 | 17 | 182/182 (100 %) | 38/38 (100 %) | 16/16 (100 %) |
| `ui/ModelFiles.ts` | 171 | 16 | 24 | 171/171 (100 %) | 35/35 (100 %) | 13/13 (100 %) |
| `ui/ModelMaterialsComponent.ts` | 60 | 4 | 0 | 60/60 (100 %) | 5/5 (100 %) | 3/3 (100 %) |
| `ui/ModelMaterialsModel.ts` | 341 | 24 | 88 | 341/341 (100 %) | 103/103 (100 %) | 22/22 (100 %) |
| `ui/ModelPreviewComponent.ts` | 960 | 80 | 145 | 960/960 (100 %) | 192/193 (99 %) | 77/77 (100 %) |
| `ui/ModelPreviewModel.ts` | 332 | 26 | 36 | 332/332 (100 %) | 61/61 (100 %) | 26/26 (100 %) |
| `ui/ModelStills.ts` | 112 | 8 | 21 | 112/112 (100 %) | 25/25 (100 %) | 7/7 (100 %) |
| `ui/ModelTransformationsDialog.ts` | 103 | 11 | 10 | 103/103 (100 %) | 21/22 (95 %) | 7/7 (100 %) |
| `ui/ModelTurnButtons.ts` | 132 | 13 | 13 | 132/132 (100 %) | 22/22 (100 %) | 8/8 (100 %) |
| `ui/Object3DBranchFactory.ts` | 58 | 2 | 14 | 58/58 (100 %) | 20/20 (100 %) | 2/2 (100 %) |
| `ui/ObserverCameraDialog.ts` | 60 | 18 | 0 | 60/60 (100 %) | 19/20 (95 %) | 12/12 (100 %) |
| `ui/PanelText.ts` | 30 | 2 | 4 | 30/30 (100 %) | 7/7 (100 %) | 2/2 (100 %) |
| `ui/PatternDrawings.ts` | 55 | 5 | 6 | 55/55 (100 %) | 12/12 (100 %) | 4/4 (100 %) |
| `ui/PlanComponent.ts` | 4556 | 257 | 1357 | 4556/4556 (100 %) | 1221/1222 (100 %) | 201/201 (100 %) |
| `ui/PlanIcons.ts` | 405 | 36 | 86 | 405/405 (100 %) | 114/114 (100 %) | 31/31 (100 %) |
| `ui/PlanInput.ts` | 531 | 40 | 155 | 531/531 (100 %) | 154/154 (100 %) | 35/35 (100 %) |
| `ui/PlanKeys.ts` | 197 | 3 | 8 | 197/197 (100 %) | 13/13 (100 %) | 3/3 (100 %) |
| `ui/PlanShapes.ts` | 152 | 4 | 2 | 152/152 (100 %) | 7/7 (100 %) | 4/4 (100 %) |
| `ui/PolylineDialog.ts` | 111 | 25 | 18 | 111/111 (100 %) | 43/44 (98 %) | 22/22 (100 %) |
| `ui/PolylineStyleDrawings.ts` | 124 | 7 | 22 | 124/124 (100 %) | 26/26 (100 %) | 6/6 (100 %) |
| `ui/PopupMenuModel.ts` | 164 | 11 | 39 | 164/164 (100 %) | 48/48 (100 %) | 9/9 (100 %) |
| `ui/PreferenceNames.ts` | 227 | 2 | 8 | 227/227 (100 %) | 12/12 (100 %) | 2/2 (100 %) |
| `ui/RecoveryModel.ts` | 156 | 16 | 26 | 156/156 (100 %) | 43/43 (100 %) | 15/15 (100 %) |
| `ui/RoomDialog.ts` | 155 | 46 | 10 | 155/155 (100 %) | 54/55 (98 %) | 43/43 (100 %) |
| `ui/SpinnerModel.ts` | 180 | 17 | 68 | 180/180 (100 %) | 81/81 (100 %) | 17/17 (100 %) |
| `ui/SweetHome3DJSApplication.ts` | 401 | 48 | 78 | 401/401 (100 %) | 107/107 (100 %) | 38/38 (100 %) |
| `ui/SwingHtml.ts` | 311 | 15 | 99 | 311/311 (100 %) | 108/108 (100 %) | 14/14 (100 %) |
| `ui/TemplateText.ts` | 65 | 4 | 7 | 65/65 (100 %) | 10/10 (100 %) | 2/2 (100 %) |
| `ui/Templates.ts` | 95 | 6 | 23 | 95/95 (100 %) | 34/34 (100 %) | 5/5 (100 %) |
| `ui/TextureChoiceComponent.ts` | 121 | 12 | 12 | 121/121 (100 %) | 23/23 (100 %) | 9/9 (100 %) |
| `ui/TextureChoiceModel.ts` | 158 | 11 | 21 | 158/158 (100 %) | 33/33 (100 %) | 10/10 (100 %) |
| `ui/TouchOverlay.ts` | 128 | 9 | 14 | 128/128 (100 %) | 21/21 (100 %) | 9/9 (100 %) |
| `ui/TreeTableModel.ts` | 207 | 16 | 43 | 207/207 (100 %) | 60/60 (100 %) | 11/11 (100 %) |
| `ui/UserPreferencesDialog.ts` | 277 | 54 | 35 | 277/277 (100 %) | 86/87 (99 %) | 26/26 (100 %) |
| `ui/View3DCamera.ts` | 167 | 12 | 33 | 167/167 (100 %) | 40/40 (100 %) | 12/12 (100 %) |
| `ui/View3DDropLocation.ts` | 99 | 7 | 27 | 99/99 (100 %) | 34/34 (100 %) | 7/7 (100 %) |
| `ui/View3DInput.ts` | 409 | 31 | 116 | 409/409 (100 %) | 117/117 (100 %) | 29/29 (100 %) |
| `ui/View3DKeys.ts` | 220 | 30 | 6 | 220/220 (100 %) | 37/37 (100 %) | 30/30 (100 %) |
| `ui/View3DLandscape.ts` | 254 | 19 | 33 | 254/254 (100 %) | 48/48 (100 %) | 16/16 (100 %) |
| `ui/View3DNavigationPanel.ts` | 134 | 14 | 19 | 134/134 (100 %) | 34/34 (100 %) | 10/10 (100 %) |
| `ui/WallDialog.ts` | 212 | 56 | 23 | 212/212 (100 %) | 75/76 (99 %) | 53/53 (100 %) |
| `ui/WizardCanvas.ts` | 138 | 11 | 18 | 138/138 (100 %) | 25/25 (100 %) | 8/8 (100 %) |
| `ui/WizardImage.ts` | 175 | 25 | 20 | 175/175 (100 %) | 40/40 (100 %) | 14/14 (100 %) |
| `view/DAELoader.ts` | 1227 | 56 | 517 | 1227/1227 (100 %) | 498/499 (100 %) | 42/42 (100 %) |
| `view/DimensionLine3D.ts` | 250 | 6 | 47 | 250/250 (100 %) | 43/44 (98 %) | 6/6 (100 %) |
| `view/DoubleMatrix.ts` | 208 | 12 | 8 | 208/208 (100 %) | 20/20 (100 %) | 12/12 (100 %) |
| `view/Ground3D.ts` | 464 | 11 | 117 | 464/464 (100 %) | 97/98 (99 %) | 9/9 (100 %) |
| `view/HomePieceOfFurniture3D.ts` | 906 | 41 | 293 | 906/906 (100 %) | 261/262 (100 %) | 38/38 (100 %) |
| `view/ImportedFurniture.ts` | 410 | 29 | 118 | 410/410 (100 %) | 141/141 (100 %) | 24/24 (100 %) |
| `view/Label3D.ts` | 270 | 5 | 57 | 270/270 (100 %) | 65/66 (98 %) | 5/5 (100 %) |
| `view/Max3DSLoader.ts` | 1250 | 59 | 253 | 1250/1250 (100 %) | 322/323 (100 %) | 52/52 (100 %) |
| `view/ModelLoader.ts` | 316 | 18 | 51 | 316/316 (100 %) | 60/60 (100 %) | 12/12 (100 %) |
| `view/ModelManager.ts` | 1785 | 90 | 466 | 1785/1785 (100 %) | 451/451 (100 %) | 74/74 (100 %) |
| `view/OBJLoader.ts` | 1693 | 45 | 208 | 1693/1693 (100 %) | 225/226 (100 %) | 37/37 (100 %) |
| `view/Object3DBranch.ts` | 439 | 22 | 115 | 439/439 (100 %) | 114/115 (99 %) | 19/19 (100 %) |
| `view/Polyline3D.ts` | 207 | 6 | 33 | 207/207 (100 %) | 36/37 (97 %) | 5/5 (100 %) |
| `view/ResourceAction.ts` | 154 | 6 | 36 | 154/154 (100 %) | 37/37 (100 %) | 6/6 (100 %) |
| `view/Room3D.ts` | 825 | 20 | 295 | 825/825 (100 %) | 256/257 (100 %) | 19/19 (100 %) |
| `view/TextureManager.ts` | 333 | 25 | 65 | 333/333 (100 %) | 72/72 (100 %) | 21/21 (100 %) |
| `view/Wall3D.ts` | 1353 | 33 | 387 | 1353/1353 (100 %) | 319/320 (100 %) | 30/30 (100 %) |
| `view/scene3d.ts` | 1688 | 137 | 250 | 1688/1688 (100 %) | 371/376 (99 %) | 137/137 (100 %) |

Total, 216 files: 5227 functions and 14235 branch points (static); c8: lines 69345/69345, branches 17559/17639 (100 %), functions 4223/4223 (100 %).


## Localised HTML (R3)

22 files: `sh3djs/resources/localization.json` and 21 languages. A key "holds HTML" when its value holds a tag.

| file | keys | keys with tags | tag set differs from base | tagged, absent from base | entities | tags (count) |
| --- | --- | --- | --- | --- | --- | --- |
| `localization.json` | 1979 | 77 | - | - | 0 | br 146, html 63, b 28, i 21, font 15, p 15, a 14, li 5, td 4, style 3, h2 2, center 2, tr 2, ul 2, span 2, h1 1, hr 1, table 1, img 1 |
| `localization_bg.json` | 1709 | 68 | 11 | 1 | 0 | br 119, html 55, b 22, i 18, font 13, p 6, li 5, td 4, style 3, h2 2, tr 2, ul 2, h1 1, a 1, table 1, img 1 |
| `localization_cs.json` | 1694 | 66 | 12 | 0 | 0 | br 109, html 54, b 24, i 20, font 12, p 7, li 5, td 4, style 3, h2 2, tr 2, ul 2, h1 1, a 1, center 1, table 1, img 1 |
| `localization_de.json` | 1759 | 70 | 17 | 0 | 0 | br 145, html 57, b 27, i 19, font 15, a 14, p 10, td 4, li 4, style 3, h2 2, center 2, tr 2, ul 2, span 2, h1 1, table 1, img 1 |
| `localization_el.json` | 1719 | 69 | 9 | 1 | 0 | br 129, html 57, b 25, i 20, font 13, p 7, li 5, td 4, style 3, h2 2, tr 2, ul 2, h1 1, a 1, center 1, table 1, img 1 |
| `localization_en_AU.json` | 34 | 0 | 0 | 0 | 0 | none |
| `localization_en_CA.json` | 34 | 0 | 0 | 0 | 0 | none |
| `localization_en_US.json` | 34 | 0 | 0 | 0 | 0 | none |
| `localization_es.json` | 1761 | 70 | 8 | 0 | 0 | br 134, html 57, b 27, i 19, font 15, a 14, p 10, td 4, li 4, style 3, h2 2, center 2, tr 2, ul 2, span 2, h1 1, table 1, img 1 |
| `localization_fr.json` | 1780 | 76 | 4 | 0 | 0 | br 150, html 63, b 28, i 21, font 15, p 15, a 14, li 5, td 4, style 3, h2 2, center 2, tr 2, ul 2, span 2, h1 1, table 1, img 1 |
| `localization_hu.json` | 1711 | 69 | 9 | 1 | 0 | br 127, html 57, b 26, i 19, font 12, p 7, td 4, li 4, style 3, h2 2, tr 2, ul 2, h1 1, a 1, center 1, table 1, img 1 |
| `localization_it.json` | 1760 | 68 | 8 | 0 | 0 | br 126, html 55, b 26, i 21, font 12, p 7, li 5, td 4, style 3, h2 2, tr 2, ul 2, h1 1, a 1, center 1, table 1, img 1 |
| `localization_ja.json` | 1755 | 60 | 27 | 0 | 0 | br 99, html 51, b 22, font 13, p 7, i 7, li 5, td 4, style 3, h2 2, tr 2, ul 2, h1 1, a 1, center 1, table 1, img 1 |
| `localization_nl.json` | 1731 | 74 | 4 | 2 | 0 | br 134, html 60, b 27, i 21, font 12, p 11, li 5, td 4, style 3, h2 2, tr 2, ul 2, h1 1, a 1, center 1, table 1, img 1 |
| `localization_pl.json` | 1714 | 68 | 14 | 1 | 0 | br 114, html 55, b 26, i 18, font 11, p 7, li 5, td 4, style 3, h2 2, tr 2, h1 1, a 1, center 1, table 1, img 1, ul 1, ol 1 |
| `localization_pt.json` | 1786 | 75 | 3 | 1 | 0 | br 134, html 62, b 28, i 20, font 13, p 11, li 5, td 4, style 3, h2 2, tr 2, ul 2, h1 1, a 1, center 1, table 1, img 1 |
| `localization_pt_BR.json` | 1759 | 70 | 7 | 0 | 0 | br 123, html 58, b 27, i 21, font 13, p 7, li 5, td 4, style 3, h2 2, tr 2, ul 2, h1 1, a 1, center 1, table 1, img 1 |
| `localization_ru.json` | 1728 | 73 | 17 | 1 | 0 | br 140, html 61, b 26, i 17, font 13, p 11, td 4, style 3, li 3, h2 2, tr 2, h1 1, a 1, center 1, table 1, img 1, ul 1 |
| `localization_sv.json` | 1751 | 67 | 8 | 0 | 0 | br 123, html 55, b 26, i 19, font 13, p 7, td 4, li 4, style 3, h2 2, tr 2, ul 2, h1 1, a 1, center 1, table 1, img 1 |
| `localization_vi.json` | 1717 | 65 | 14 | 0 | 0 | br 110, html 53, b 22, i 21, font 13, p 7, li 5, td 4, style 3, h2 2, tr 2, ul 2, h1 1, a 1, table 1, img 1 |
| `localization_zh_CN.json` | 1747 | 67 | 29 | 0 | 0 | br 109, html 55, b 35, i 8, p 7, font 5, li 5, td 4, style 3, h2 2, tr 2, ul 2, h1 1, a 1, center 1, table 1, img 1 |
| `localization_zh_TW.json` | 1762 | 67 | 32 | 0 | 0 | br 109, html 55, b 32, i 17, font 8, p 6, li 5, td 4, style 3, h2 2, tr 2, ul 2, h1 1, a 1, center 1, table 1, img 1 |

All files together: br 2380, html 1083, b 504, i 347, font 236, p 165, li 89, td 76, a 71, style 57, h2 38, tr 38, ul 36, center 21, h1 19, table 19, img 19, span 8, hr 1, ol 1.

Tag set of the base file: a, b, br, center, font, h1, h2, hr, html, i, img, li, p, span, style, table, td, tr, ul. Attributes in the base file: font (face, size); h1 (class); p (class); a (href, target); style (type); h2 (class); hr (width); td (align, rowspan, valign); img (src); span (class).

Keys of `localization.json` holding tags, with the tag counts of each:

| key | tags |
| --- | --- |
| `BackgroundImageWizardStepsPanel.originLabel.text` | html 1, br 1 |
| `HomePane.CREATE_LABELS.tipMessage` | html 1, br 2 |
| `PhotoSizeAndQualityPanel.quality2DescriptionLabel.text` | br 2 |
| `TextureChoiceComponent.confirmDeleteSelectedCatalogTexture.message` | html 1, b 1, br 2, font 1 |
| `HomeController.saveError` | html 1, br 2, font 1 |
| `HomeController.updatesMessageTitle` | h1 1 |
| `HomeFurniturePanel.mirroredModelCheckBox.tooltip` | html 1, br 1 |
| `HomePane.confirmSaveNewerHome.message` | html 1, b 1, br 7, font 1 |
| `ImportedTextureWizardStepsPanel.reduceImageSize.message` | html 1, br 2 |
| `HelpController.searchFound` | b 1 |
| `BackgroundImageWizardStepsPanel.reduceImageSize.message` | html 1, br 2 |
| `HomePane.confirmReplaceTexturesLibrary.message` | html 1, b 1, br 1 |
| `VideoPanel.quality3DescriptionLabel.text` | br 3 |
| `HomeController.downloadUpdateMessage` | p 1, a 1 |
| `HomePane.confirmSave.message` | html 1, b 1, br 1, font 1 |
| `HomeAppletController.homeLengthError` | html 1, br 2, font 1, i 1 |
| `HomePane.CREATE_WALLS.tipMessage` | html 1, style 1, p 2, br 9, i 4 |
| `HomePane.CREATE_POLYLINES.tipMessage` | html 1, br 7, i 4 |
| `PhotoSizeAndQualityPanel.quality1DescriptionLabel.text` | br 2 |
| `HomePane.confirmReplaceFurnitureLibrary.message` | html 1, b 1, br 1 |
| `BackgroundImageWizardStepsPanel.imageChoiceFormatError` | html 1, br 1 |
| `ImportedFurnitureWizardStepsPanel.backFaceShownLabel.text` | html 1, br 1 |
| `FileContentManager.confirmOverwrite.message` | html 1, b 1, br 1 |
| `ImportedTextureWizardStepsPanel.imageChoiceLabel.text` | html 1, br 2, i 1 |
| `AppletContentManager.confirmDeleteHome.message` | html 1, b 1, br 2, font 1 |
| `HomeController.libraryUpdateMessage` | h2 1, b 2, p 1 |
| `SweetHome3DApplet.signatureError` | html 1, br 1 |
| `ImportedFurnitureWizardStepsPanel.orientationLabel.text` | html 1, br 2, i 1 |
| `ViewerHelper.3DErrorMessage` | html 1, br 2 |
| `RoomPanel.splitSurroundingWallsCheckBox.tooltip` | html 1, br 1 |
| `SweetHome3D.confirmSaveAfter3DError.message` | html 1, br 1 |
| `HomePane.confirmReplacePlugin.message` | html 1, b 1, br 1 |
| `VideoPanel.tipLabel.text` | html 1, br 2, i 2 |
| `AppletApplication.3DError.message` | html 1, br 2 |
| `HomeController.moreRecentVersionHome` | html 1, b 1, br 4, font 1 |
| `ImportedTextureWizardStepsPanel.attributesLabel.text` | html 1, br 2 |
| `ImportedFurnitureWizardStepsPanel.iconLabel.text` | html 1, br 1 |
| `HomeController.updatesMessageSeparator` | hr 1 |
| `HomeFurniturePanel.orientationLabel.text` | html 1, center 1, b 3, br 2 |
| `HomePane.openDamagedHome.message` | html 1, b 1, br 4 |
| `HomePane.confirmDeleteCameras.message` | html 1, b 1, br 1 |
| `SweetHome3DViewer.signatureError` | html 1, br 1 |
| `ModelTransformationsPanel.transformationsLabel.text` | html 1, br 1 |
| `ImportedTextureWizardStepsPanel.imageChoiceFormatError` | html 1, br 1 |
| `WallPanel.wallOrientationLabel.text` | html 1, table 1, tr 2, td 4, b 2, img 1, br 2 |
| `ImportedFurnitureWizardStepsPanel.attributesLabel.text` | html 1 |
| `HelpController.searchNotFound` | b 1 |
| `HomePane.confirmDeleteCatalogSelection.message` | html 1, b 1, br 2, font 1 |
| `HomeFurniturePanel.basePlanItemCheckBox.tooltip` | html 1, br 1 |
| `SweetHome3DViewer.requirementsMessage` | html 1, p 2, br 2 |
| `VideoPanel.quality1DescriptionLabel.text` | br 2 |
| `PhotosPanel.tipLabel.text` | html 1, br 2, i 1 |
| `SweetHome3DApplet.unauthorizedHostError` | html 1, p 1 |
| `HomeController.openRepairedHomeMessage` | html 1, b 1, br 2 |
| `HomePane.confirmReplaceLanguageLibrary.message` | html 1, b 1, br 1 |
| `SweetHome3DApplet.requirementsMessage` | html 1, p 2, br 2 |
| `HomeController.applicationUpdateMessage` | h2 1, b 2, p 1 |
| `VideoPanel.createVideoError.message` | html 1, br 1, font 1 |
| `PhotoPanel.confirmStopCreation.message` | html 1 |
| `VideoPanel.saveVideoError.message` | html 1, br 1, font 1 |
| `BackgroundImageWizardStepsPanel.scaleLabel.text` | html 1, br 3 |
| `PhotosPanel.confirmOverwrite.message` | html 1, br 2 |
| `HomePane.CREATE_ROOMS.tipMessage` | html 1, style 1, p 1, ul 1, li 2, br 4, i 2, b 1 |
| `HomePane.about.message` | font 2, center 1, span 2, br 12, b 1, p 3, a 13 |
| `VideoPanel.quality2DescriptionLabel.text` | br 3 |
| `HomeController.checkUpdatesIOError` | html 1, br 2, font 1 |
| `PhotoSizeAndQualityPanel.quality3DescriptionLabel.text` | br 2 |
| `ImportedFurnitureWizardStepsPanel.modelChoiceLabel.text` | html 1, br 2, i 1 |
| `ImportedFurnitureWizardStepsPanel.modelChoiceFormatError` | html 1, br 1 |
| `HomeController.checkUpdatesXMLError` | html 1, br 1, font 1 |
| `BackgroundImageWizardStepsPanel.imageChoiceLabel.text` | html 1, br 1, i 1 |
| `SweetHome3D.3DError.message` | html 1, br 2 |
| `HomePane.confirmExportAllToOBJ.message` | html 1, br 1 |
| `VideoPanel.confirmStopCreation.message` | html 1 |
| `Home3DAttributesPanel.backgroundImageVisibleOnGround3DCheckBox.text` | html 1, br 1 |
| `HomePane.CREATE_DIMENSION_LINES.tipMessage` | html 1, style 1, p 1, ul 1, li 3, br 6, i 3 |
| `HomePane.confirmExit.message` | html 1, b 1, br 2, font 1 |

### `@{Class.key}` placeholders

| file | placeholders | distinct keys | keys whose base value holds tags | keys absent from the base file |
| --- | --- | --- | --- | --- |
| `page/index.html` | 234 | 233 | 12 | 0 |
| `sh3djs/src/ui/CompassDialog.ts` | 1 | 1 | 0 | 0 |
| `sh3djs/src/ui/DimensionLineDialog.ts` | 2 | 2 | 0 | 0 |
| `sh3djs/src/ui/Home3DAttributesDialog.ts` | 1 | 1 | 0 | 0 |
| `sh3djs/src/ui/HomeDialogs.ts` | 2 | 1 | 0 | 0 |
| `sh3djs/src/ui/HomeFurnitureDialog.ts` | 1 | 1 | 0 | 0 |
| `sh3djs/src/ui/JSDialog.ts` | 2 | 1 | 0 | 1 |
| `sh3djs/src/ui/JSModelMaterialsSelectorDialog.ts` | 1 | 1 | 0 | 0 |
| `sh3djs/src/ui/JSViewFactory.ts` | 1 | 1 | 0 | 0 |
| `sh3djs/src/ui/LabelDialog.ts` | 2 | 2 | 0 | 0 |
| `sh3djs/src/ui/LevelDialog.ts` | 1 | 1 | 0 | 0 |
| `sh3djs/src/ui/ObserverCameraDialog.ts` | 1 | 1 | 0 | 0 |
| `sh3djs/src/ui/PolylineDialog.ts` | 1 | 1 | 0 | 0 |
| `sh3djs/src/ui/RoomDialog.ts` | 1 | 1 | 0 | 0 |
| `sh3djs/src/ui/TemplateText.ts` | 2 | 2 | 0 | 2 |
| `sh3djs/src/ui/Templates.ts` | 1 | 1 | 0 | 1 |
| `sh3djs/src/ui/TextureChoiceComponent.ts` | 1 | 1 | 0 | 0 |
| `sh3djs/src/ui/UserPreferencesDialog.ts` | 1 | 1 | 0 | 0 |
| `sh3djs/src/ui/WallDialog.ts` | 1 | 1 | 0 | 0 |
| `sh3djs/src/ui/WizardImage.ts` | 1 | 1 | 0 | 0 |

Total: 258 placeholders, 253 distinct keys, 12 of them with tags in the base file: `HomeFurniturePanel.mirroredModelCheckBox.tooltip`, `HomeFurniturePanel.basePlanItemCheckBox.tooltip`, `Home3DAttributesPanel.backgroundImageVisibleOnGround3DCheckBox.text`, `RoomPanel.splitSurroundingWallsCheckBox.tooltip`, `BackgroundImageWizardStepsPanel.scaleLabel.text`, `BackgroundImageWizardStepsPanel.originLabel.text`, `ImportedFurnitureWizardStepsPanel.modelChoiceLabel.text`, `ImportedFurnitureWizardStepsPanel.orientationLabel.text`, `ImportedFurnitureWizardStepsPanel.backFaceShownLabel.text`, `ImportedFurnitureWizardStepsPanel.attributesLabel.text`, `ImportedFurnitureWizardStepsPanel.iconLabel.text`, `ModelTransformationsPanel.transformationsLabel.text`.
