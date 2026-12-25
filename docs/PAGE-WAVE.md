# Page-code wave: measurements

Measured at commit 5a90b58e7b3f on 2026-12-25. Regenerate: `node bin/lib/measure-page.mjs all > docs/PAGE-WAVE.md` (about 15 minutes; `unit`, `e2e` and `html` alone print one section; `e2e --names` lists the reached functions).

## E2E reach (R4)

Chromium JS coverage (`page.coverage`, every page of the 25 tests of `smoke.spec.ts` and `baseline.spec.ts`, reloads merged) on an unminified bundle built in a scratch folder (the committed dist is not touched). A function is "reached" when V8 ran it at least once; the total is counted on the source (functions, methods, accessors and arrows). The compiled logic project (the core and the converted page files) is one row: it is not mapped to its files. The recorder's web worker (`HomeZipWorker.ts`) is not measured: page coverage does not see workers.

| file | script | functions | reached by e2e | % |
| --- | --- | --- | --- | --- |
| `compiled bridges project` | `core.min.js` | 254 | 158 | 62 % |
| `compiled graphics2d project` | `graphics2d.min.js` | 58 | 43 | 74 % |
| `compiled logic project (core + converted page files)` | `sweethome3d.min.js` | 5722 | 2077 | 36 % |
| `compiled recorder project` | `recorderworker.min.js` | 212 | 86 | 41 % |
| `compiled three project` | `sweethome3d.min.js` | 771 | 488 | 63 % |
| `compiled triangulator project` | `triangulator.min.js` | 105 | 73 | 70 % |
| `compiled ui project` | `sweethome3d.min.js` | 915 | 187 | 20 % |
| `compiled view project` | `sweethome3d.min.js` | 666 | 353 | 53 % |
| `compiled zip project` | `zip.min.js` | 86 | 43 | 50 % |
| `HomeComponent3D.js` | `sweethome3d.min.js` | 157 | 66 | 42 % |
| `HomePane.js` | `sweethome3d.min.js` | 202 | 68 | 34 % |
| `JSViewFactory.js` | `sweethome3d.min.js` | 552 | 6 | 1 % |
| `PlanComponent.js` | `sweethome3d.min.js` | 307 | 163 | 53 % |
| `SweetHome3DJSApplication.js` | `sweethome3d.min.js` | 61 | 36 | 59 % |

Page files (every row but the compiled project): 339 of 1279 functions reached (27 %). With the compiled project: 3847 of 10068 (38 %); 0 reached V8 functions matched no source function (not counted).

## Unit coverage and branch counts (R6)

c8 over the unit run (`npm test`'s suites, the vm harness loading the page files from `APPLICATION_SOURCES`), `include: sh3djs/src/*.js`. "Branch points" and "functions (static)" are counted on the source, not run: if and `?:` 2 each, `&&` `||` `??` 1, case/default 1, catch 1, loop 1; every function, method, accessor and arrow. c8 counts V8 blocks, and only inside functions that ran at least once, so its branch totals fall short of the estimate (a file whose functions never ran shows 1/1); "not run" = no test loads the file. Converted `.ts` page files are in the coverage record (`tests/unit/core/coverage.json`).

| file | lines | functions (static) | branch points (static) | c8 lines | c8 branches | c8 functions |
| --- | --- | --- | --- | --- | --- | --- |
| `BackendHomeRecorder.ts` | 788 | 94 | 235 | in the coverage record | in the coverage record | in the coverage record |
| `BackendImageEncoder.ts` | 65 | 7 | 6 | in the coverage record | in the coverage record | in the coverage record |
| `BackendSession.ts` | 290 | 19 | 76 | in the coverage record | in the coverage record | in the coverage record |
| `BackendSettings.ts` | 217 | 7 | 70 | in the coverage record | in the coverage record | in the coverage record |
| `BackendTexts.ts` | 288 | 9 | 24 | in the coverage record | in the coverage record | in the coverage record |
| `ComputerFiles.ts` | 376 | 27 | 95 | in the coverage record | in the coverage record | in the coverage record |
| `ContentDigestManager.ts` | 279 | 26 | 50 | in the coverage record | in the coverage record | in the coverage record |
| `DefaultFurnitureCatalog.ts` | 842 | 33 | 120 | in the coverage record | in the coverage record | in the coverage record |
| `DefaultPatternTexture.ts` | 95 | 7 | 4 | in the coverage record | in the coverage record | in the coverage record |
| `DefaultTexturesCatalog.ts` | 206 | 11 | 28 | in the coverage record | in the coverage record | in the coverage record |
| `DefaultUserPreferences.ts` | 121 | 9 | 8 | in the coverage record | in the coverage record | in the coverage record |
| `DirectHomeRecorder.ts` | 461 | 39 | 109 | in the coverage record | in the coverage record | in the coverage record |
| `HomeComponent3D.js` | 2977 | 157 | 739 | 526/2977 (18 %) | 10/12 (83 %) | 2/67 (3 %) |
| `HomePane.js` | 3320 | 202 | 652 | 799/3320 (24 %) | 1/1 (100 %) | 0/93 (0 %) |
| `JSViewFactory.js` | 5985 | 552 | 815 | not run | not run | not run |
| `LengthUnit.ts` | 897 | 73 | 124 | in the coverage record | in the coverage record | in the coverage record |
| `MenuMode.ts` | 78 | 4 | 9 | in the coverage record | in the coverage record | in the coverage record |
| `PlanComponent.js` | 6763 | 307 | 1783 | not run | not run | not run |
| `RecordedUserPreferences.ts` | 1266 | 87 | 257 | in the coverage record | in the coverage record | in the coverage record |
| `ResourceBundleTools.ts` | 120 | 6 | 22 | in the coverage record | in the coverage record | in the coverage record |
| `ShapeTools.ts` | 140 | 5 | 41 | in the coverage record | in the coverage record | in the coverage record |
| `SweetHome3DJSApplication.js` | 635 | 61 | 105 | 376/635 (59 %) | 35/39 (90 %) | 14/34 (41 %) |
| `UserPreferences.ts` | 1056 | 105 | 120 | in the coverage record | in the coverage record | in the coverage record |
| `bridges/Angles.ts` | 47 | 2 | 0 | in the coverage record | in the coverage record | in the coverage record |
| `bridges/Arrays.ts` | 101 | 6 | 22 | in the coverage record | in the coverage record | in the coverage record |
| `bridges/Booleans.ts` | 43 | 1 | 2 | in the coverage record | in the coverage record | in the coverage record |
| `bridges/Chars.ts` | 74 | 2 | 21 | in the coverage record | in the coverage record | in the coverage record |
| `bridges/Collator.ts` | 194 | 12 | 22 | in the coverage record | in the coverage record | in the coverage record |
| `bridges/Collections.ts` | 73 | 5 | 9 | in the coverage record | in the coverage record | in the coverage record |
| `bridges/Currency.ts` | 71 | 2 | 9 | in the coverage record | in the coverage record | in the coverage record |
| `bridges/CurrencyFormat.ts` | 90 | 5 | 11 | in the coverage record | in the coverage record | in the coverage record |
| `bridges/DecimalFormat.ts` | 135 | 4 | 29 | in the coverage record | in the coverage record | in the coverage record |
| `bridges/Doubles.ts` | 62 | 2 | 15 | in the coverage record | in the coverage record | in the coverage record |
| `bridges/Enums.ts` | 50 | 1 | 6 | in the coverage record | in the coverage record | in the coverage record |
| `bridges/Errors.ts` | 189 | 4 | 7 | in the coverage record | in the coverage record | in the coverage record |
| `bridges/EventObject.ts` | 46 | 2 | 2 | in the coverage record | in the coverage record | in the coverage record |
| `bridges/Floats.ts` | 574 | 35 | 179 | in the coverage record | in the coverage record | in the coverage record |
| `bridges/Format.ts` | 95 | 4 | 20 | in the coverage record | in the coverage record | in the coverage record |
| `bridges/HashMapKeySet.ts` | 112 | 12 | 4 | in the coverage record | in the coverage record | in the coverage record |
| `bridges/HashMapKeys.ts` | 720 | 24 | 228 | in the coverage record | in the coverage record | in the coverage record |
| `bridges/IntegerFormat.ts` | 51 | 2 | 4 | in the coverage record | in the coverage record | in the coverage record |
| `bridges/Ints.ts` | 114 | 4 | 40 | in the coverage record | in the coverage record | in the coverage record |
| `bridges/KeyStrokes.ts` | 162 | 1 | 16 | in the coverage record | in the coverage record | in the coverage record |
| `bridges/Locales.ts` | 71 | 2 | 13 | in the coverage record | in the coverage record | in the coverage record |
| `bridges/Longs.ts` | 52 | 3 | 2 | in the coverage record | in the coverage record | in the coverage record |
| `bridges/NumberFormat.ts` | 244 | 14 | 66 | in the coverage record | in the coverage record | in the coverage record |
| `bridges/Objects.ts` | 143 | 7 | 27 | in the coverage record | in the coverage record | in the coverage record |
| `bridges/ParsePosition.ts` | 55 | 5 | 0 | in the coverage record | in the coverage record | in the coverage record |
| `bridges/PropertyChangeEvent.ts` | 57 | 4 | 0 | in the coverage record | in the coverage record | in the coverage record |
| `bridges/PropertyChangeListenerProxy.ts` | 66 | 4 | 2 | in the coverage record | in the coverage record | in the coverage record |
| `bridges/PropertyChangeSupport.ts` | 236 | 19 | 62 | in the coverage record | in the coverage record | in the coverage record |
| `bridges/Rounding.ts` | 90 | 3 | 18 | in the coverage record | in the coverage record | in the coverage record |
| `bridges/StringBuilder.ts` | 70 | 4 | 5 | in the coverage record | in the coverage record | in the coverage record |
| `bridges/StringWriter.ts` | 43 | 2 | 0 | in the coverage record | in the coverage record | in the coverage record |
| `bridges/Strings.ts` | 152 | 7 | 29 | in the coverage record | in the coverage record | in the coverage record |
| `bridges/TimeZone.ts` | 356 | 12 | 72 | in the coverage record | in the coverage record | in the coverage record |
| `bridges/Uuids.ts` | 44 | 2 | 5 | in the coverage record | in the coverage record | in the coverage record |
| `graphics2d/AbstractAction.ts` | 256 | 11 | 27 | in the coverage record | in the coverage record | in the coverage record |
| `graphics2d/Font.ts` | 109 | 3 | 17 | in the coverage record | in the coverage record | in the coverage record |
| `graphics2d/FontMetrics.ts` | 142 | 6 | 16 | in the coverage record | in the coverage record | in the coverage record |
| `graphics2d/Graphics2D.ts` | 417 | 35 | 29 | in the coverage record | in the coverage record | in the coverage record |
| `recorder/BlobURLContent.ts` | 106 | 6 | 10 | in the coverage record | in the coverage record | in the coverage record |
| `recorder/ColorTools.ts` | 112 | 7 | 14 | in the coverage record | in the coverage record | in the coverage record |
| `recorder/CoreTools.ts` | 417 | 25 | 98 | in the coverage record | in the coverage record | in the coverage record |
| `recorder/HomeURLContent.ts` | 32 | 0 | 0 | in the coverage record | in the coverage record | in the coverage record |
| `recorder/HomeZipWorker.ts` | 81 | 6 | 5 | in the coverage record | in the coverage record | in the coverage record |
| `recorder/HomeZipWriter.ts` | 367 | 33 | 60 | in the coverage record | in the coverage record | in the coverage record |
| `recorder/ImageTools.ts` | 79 | 4 | 8 | in the coverage record | in the coverage record | in the coverage record |
| `recorder/IndexedDBStore.ts` | 214 | 33 | 14 | in the coverage record | in the coverage record | in the coverage record |
| `recorder/IndexedDBURLContent.ts` | 165 | 11 | 36 | in the coverage record | in the coverage record | in the coverage record |
| `recorder/LocalStorageURLContent.ts` | 106 | 5 | 23 | in the coverage record | in the coverage record | in the coverage record |
| `recorder/LocalURLContent.ts` | 231 | 19 | 39 | in the coverage record | in the coverage record | in the coverage record |
| `recorder/OperatingSystem.ts` | 86 | 6 | 7 | in the coverage record | in the coverage record | in the coverage record |
| `recorder/SimpleURLContent.ts` | 32 | 0 | 0 | in the coverage record | in the coverage record | in the coverage record |
| `recorder/StorageURLs.ts` | 226 | 12 | 29 | in the coverage record | in the coverage record | in the coverage record |
| `recorder/URLContent.ts` | 188 | 10 | 35 | in the coverage record | in the coverage record | in the coverage record |
| `recorder/ZIPTools.ts` | 263 | 18 | 75 | in the coverage record | in the coverage record | in the coverage record |
| `three/Astronomy.ts` | 178 | 11 | 4 | in the coverage record | in the coverage record | in the coverage record |
| `three/HTMLCanvas3D.ts` | 1124 | 81 | 210 | in the coverage record | in the coverage record | in the coverage record |
| `three/HomeLighting.ts` | 1069 | 75 | 241 | in the coverage record | in the coverage record | in the coverage record |
| `three/HomeVegetation.ts` | 672 | 48 | 171 | in the coverage record | in the coverage record | in the coverage record |
| `three/LampBudget.ts` | 137 | 10 | 24 | in the coverage record | in the coverage record | in the coverage record |
| `three/LightingBar.ts` | 500 | 51 | 68 | in the coverage record | in the coverage record | in the coverage record |
| `three/LightingBarModel.ts` | 295 | 32 | 46 | in the coverage record | in the coverage record | in the coverage record |
| `three/LightingSettings.ts` | 133 | 7 | 39 | in the coverage record | in the coverage record | in the coverage record |
| `three/LocationModel.ts` | 158 | 16 | 39 | in the coverage record | in the coverage record | in the coverage record |
| `three/LocationPanel.ts` | 207 | 19 | 16 | in the coverage record | in the coverage record | in the coverage record |
| `three/NaturalGround.ts` | 156 | 11 | 28 | in the coverage record | in the coverage record | in the coverage record |
| `three/RoomTags.ts` | 297 | 26 | 66 | in the coverage record | in the coverage record | in the coverage record |
| `three/ShadowLines.ts` | 835 | 65 | 205 | in the coverage record | in the coverage record | in the coverage record |
| `three/ShadowLinesModel.ts` | 455 | 32 | 125 | in the coverage record | in the coverage record | in the coverage record |
| `three/ShadowRegion.ts` | 374 | 15 | 128 | in the coverage record | in the coverage record | in the coverage record |
| `three/SkyModel.ts` | 242 | 20 | 6 | in the coverage record | in the coverage record | in the coverage record |
| `three/ThreeMaterials.ts` | 780 | 45 | 220 | in the coverage record | in the coverage record | in the coverage record |
| `three/ThreeScene.ts` | 824 | 49 | 244 | in the coverage record | in the coverage record | in the coverage record |
| `three/ThreeSky.ts` | 508 | 20 | 27 | in the coverage record | in the coverage record | in the coverage record |
| `three/ThreeTextures.ts` | 301 | 19 | 77 | in the coverage record | in the coverage record | in the coverage record |
| `three/VegetationLayout.ts` | 696 | 36 | 166 | in the coverage record | in the coverage record | in the coverage record |
| `three/VegetationModels.ts` | 326 | 30 | 27 | in the coverage record | in the coverage record | in the coverage record |
| `triangulator/Triangulator.ts` | 1693 | 93 | 448 | in the coverage record | in the coverage record | in the coverage record |
| `ui/AutoRecoveryManager.ts` | 538 | 44 | 96 | in the coverage record | in the coverage record | in the coverage record |
| `ui/BackendBanner.ts` | 151 | 14 | 16 | in the coverage record | in the coverage record | in the coverage record |
| `ui/BackendDialogs.ts` | 181 | 18 | 18 | in the coverage record | in the coverage record | in the coverage record |
| `ui/BackendHomeController.ts` | 423 | 70 | 63 | in the coverage record | in the coverage record | in the coverage record |
| `ui/CatalogListModel.ts` | 222 | 14 | 52 | in the coverage record | in the coverage record | in the coverage record |
| `ui/ColorButton.ts` | 125 | 9 | 13 | in the coverage record | in the coverage record | in the coverage record |
| `ui/ColorChooserModel.ts` | 66 | 6 | 8 | in the coverage record | in the coverage record | in the coverage record |
| `ui/ComboBoxModel.ts` | 47 | 3 | 8 | in the coverage record | in the coverage record | in the coverage record |
| `ui/DialogModel.ts` | 91 | 7 | 14 | in the coverage record | in the coverage record | in the coverage record |
| `ui/DocumentListeners.ts` | 53 | 3 | 16 | in the coverage record | in the coverage record | in the coverage record |
| `ui/Dom.ts` | 140 | 8 | 40 | in the coverage record | in the coverage record | in the coverage record |
| `ui/FurnitureCatalogListPanel.ts` | 517 | 46 | 100 | in the coverage record | in the coverage record | in the coverage record |
| `ui/FurnitureTableModel.ts` | 417 | 25 | 128 | in the coverage record | in the coverage record | in the coverage record |
| `ui/FurnitureTablePanel.ts` | 313 | 30 | 51 | in the coverage record | in the coverage record | in the coverage record |
| `ui/JSColorChooser.ts` | 213 | 13 | 27 | in the coverage record | in the coverage record | in the coverage record |
| `ui/JSColorChooserDialog.ts` | 81 | 5 | 8 | in the coverage record | in the coverage record | in the coverage record |
| `ui/JSComboBox.ts` | 195 | 14 | 19 | in the coverage record | in the coverage record | in the coverage record |
| `ui/JSComponent.ts` | 234 | 17 | 33 | in the coverage record | in the coverage record | in the coverage record |
| `ui/JSDialog.ts` | 268 | 24 | 45 | in the coverage record | in the coverage record | in the coverage record |
| `ui/JSImageResizingDialog.ts` | 89 | 6 | 7 | in the coverage record | in the coverage record | in the coverage record |
| `ui/JSModelMaterialsSelectorDialog.ts` | 538 | 58 | 93 | in the coverage record | in the coverage record | in the coverage record |
| `ui/JSPopupMenu.ts` | 630 | 38 | 189 | in the coverage record | in the coverage record | in the coverage record |
| `ui/JSSpinner.ts` | 359 | 44 | 32 | in the coverage record | in the coverage record | in the coverage record |
| `ui/JSTextureDialog.ts` | 407 | 43 | 57 | in the coverage record | in the coverage record | in the coverage record |
| `ui/JSTreeTable.ts` | 558 | 41 | 146 | in the coverage record | in the coverage record | in the coverage record |
| `ui/JSWizardDialog.ts` | 195 | 19 | 28 | in the coverage record | in the coverage record | in the coverage record |
| `ui/ModelMaterialsComponent.ts` | 60 | 4 | 0 | in the coverage record | in the coverage record | in the coverage record |
| `ui/ModelMaterialsModel.ts` | 341 | 24 | 88 | in the coverage record | in the coverage record | in the coverage record |
| `ui/ModelPreviewComponent.ts` | 960 | 80 | 145 | in the coverage record | in the coverage record | in the coverage record |
| `ui/ModelPreviewModel.ts` | 332 | 26 | 36 | in the coverage record | in the coverage record | in the coverage record |
| `ui/PanelText.ts` | 30 | 2 | 4 | in the coverage record | in the coverage record | in the coverage record |
| `ui/PopupMenuModel.ts` | 164 | 11 | 39 | in the coverage record | in the coverage record | in the coverage record |
| `ui/RecoveryModel.ts` | 156 | 16 | 26 | in the coverage record | in the coverage record | in the coverage record |
| `ui/SpinnerModel.ts` | 180 | 17 | 68 | in the coverage record | in the coverage record | in the coverage record |
| `ui/SwingHtml.ts` | 311 | 15 | 99 | in the coverage record | in the coverage record | in the coverage record |
| `ui/TemplateText.ts` | 65 | 4 | 7 | in the coverage record | in the coverage record | in the coverage record |
| `ui/Templates.ts` | 95 | 6 | 23 | in the coverage record | in the coverage record | in the coverage record |
| `ui/TextureChoiceComponent.ts` | 121 | 12 | 12 | in the coverage record | in the coverage record | in the coverage record |
| `ui/TextureChoiceModel.ts` | 158 | 11 | 21 | in the coverage record | in the coverage record | in the coverage record |
| `ui/TreeTableModel.ts` | 207 | 16 | 43 | in the coverage record | in the coverage record | in the coverage record |
| `view/DAELoader.ts` | 1227 | 56 | 517 | in the coverage record | in the coverage record | in the coverage record |
| `view/DimensionLine3D.ts` | 250 | 6 | 47 | in the coverage record | in the coverage record | in the coverage record |
| `view/DoubleMatrix.ts` | 208 | 12 | 8 | in the coverage record | in the coverage record | in the coverage record |
| `view/Ground3D.ts` | 464 | 11 | 117 | in the coverage record | in the coverage record | in the coverage record |
| `view/HomePieceOfFurniture3D.ts` | 906 | 41 | 293 | in the coverage record | in the coverage record | in the coverage record |
| `view/ImportedFurniture.ts` | 410 | 29 | 118 | in the coverage record | in the coverage record | in the coverage record |
| `view/Label3D.ts` | 270 | 5 | 57 | in the coverage record | in the coverage record | in the coverage record |
| `view/Max3DSLoader.ts` | 1250 | 59 | 253 | in the coverage record | in the coverage record | in the coverage record |
| `view/ModelLoader.ts` | 312 | 18 | 49 | in the coverage record | in the coverage record | in the coverage record |
| `view/ModelManager.ts` | 1785 | 90 | 466 | in the coverage record | in the coverage record | in the coverage record |
| `view/OBJLoader.ts` | 1693 | 45 | 208 | in the coverage record | in the coverage record | in the coverage record |
| `view/Object3DBranch.ts` | 439 | 22 | 115 | in the coverage record | in the coverage record | in the coverage record |
| `view/Polyline3D.ts` | 207 | 6 | 33 | in the coverage record | in the coverage record | in the coverage record |
| `view/ResourceAction.ts` | 197 | 9 | 41 | in the coverage record | in the coverage record | in the coverage record |
| `view/Room3D.ts` | 825 | 20 | 295 | in the coverage record | in the coverage record | in the coverage record |
| `view/TextureManager.ts` | 333 | 25 | 65 | in the coverage record | in the coverage record | in the coverage record |
| `view/Wall3D.ts` | 1353 | 33 | 387 | in the coverage record | in the coverage record | in the coverage record |
| `view/scene3d.ts` | 1688 | 137 | 250 | in the coverage record | in the coverage record | in the coverage record |

Total, 158 files (155 without a c8 entry): 4613 functions and 14843 branch points (static); c8 of the files that ran: lines 1701/6932, branches 46/52 (88 %), functions 16/194 (8 %).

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
| `dev/index.html` | 234 | 233 | 12 | 0 |
| `sh3djs/src/HomePane.js` | 2 | 1 | 0 | 0 |
| `sh3djs/src/JSViewFactory.js` | 22 | 22 | 0 | 0 |
| `sh3djs/src/ui/JSDialog.ts` | 2 | 1 | 0 | 1 |
| `sh3djs/src/ui/JSModelMaterialsSelectorDialog.ts` | 1 | 1 | 0 | 0 |
| `sh3djs/src/ui/TemplateText.ts` | 2 | 2 | 0 | 2 |
| `sh3djs/src/ui/Templates.ts` | 1 | 1 | 0 | 1 |
| `sh3djs/src/ui/TextureChoiceComponent.ts` | 1 | 1 | 0 | 0 |

Total: 265 placeholders, 260 distinct keys, 12 of them with tags in the base file: `HomeFurniturePanel.mirroredModelCheckBox.tooltip`, `HomeFurniturePanel.basePlanItemCheckBox.tooltip`, `Home3DAttributesPanel.backgroundImageVisibleOnGround3DCheckBox.text`, `RoomPanel.splitSurroundingWallsCheckBox.tooltip`, `BackgroundImageWizardStepsPanel.scaleLabel.text`, `BackgroundImageWizardStepsPanel.originLabel.text`, `ImportedFurnitureWizardStepsPanel.modelChoiceLabel.text`, `ImportedFurnitureWizardStepsPanel.orientationLabel.text`, `ImportedFurnitureWizardStepsPanel.backFaceShownLabel.text`, `ImportedFurnitureWizardStepsPanel.attributesLabel.text`, `ImportedFurnitureWizardStepsPanel.iconLabel.text`, `ModelTransformationsPanel.transformationsLabel.text`.
