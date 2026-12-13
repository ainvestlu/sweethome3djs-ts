# Page-code wave: measurements

Measured at commit bb19d31dead9 on 2026-12-13 (the script as of 34e9368; the closing paragraph of the R3 section is written by hand). Regenerate: `node bin/lib/measure-page.mjs all > docs/PAGE-WAVE.md` (about 15 minutes; `unit`, `e2e` and `html` alone print one section; `e2e --names` lists the reached functions).

## E2E reach (R4)

Chromium JS coverage (`page.coverage`, every page of the 11 tests of `smoke.spec.ts` and `baseline.spec.ts`, reloads merged) on an unminified bundle built in a scratch folder (the committed dist is not touched). A function is "reached" when V8 ran it at least once; the total is counted on the source (functions, methods, accessors and arrows). The compiled logic project (the core and the converted page files) is one row: it is not mapped to its files. The recorder's web worker (`URLContent.js`, `HomeRecorder.js`) is not measured: page coverage does not see workers.

| file | script | functions | reached by e2e | % |
| --- | --- | --- | --- | --- |
| `ColorButton.js` | `sweethome3d.min.js` | 25 | 0 | 0 % |
| `compiled logic project (core + converted page files)` | `sweethome3d.min.js` | 5266 | 1968 | 37 % |
| `ContentDigestManager.js` | `sweethome3d.min.js` | 22 | 14 | 64 % |
| `core.js` | `core.min.js` | 206 | 117 | 57 % |
| `CoreTools.js` | `sweethome3d.min.js` | 33 | 19 | 58 % |
| `DAELoader.js` | `sweethome3d.min.js` | 25 | 1 | 4 % |
| `DefaultFurnitureCatalog.js` | `sweethome3d.min.js` | 24 | 20 | 83 % |
| `DefaultTexturesCatalog.js` | `sweethome3d.min.js` | 11 | 7 | 64 % |
| `DimensionLine3D.js` | `sweethome3d.min.js` | 6 | 0 | 0 % |
| `DirectHomeRecorder.js` | `sweethome3d.min.js` | 42 | 11 | 26 % |
| `FurnitureCatalogListPanel.js` | `sweethome3d.min.js` | 38 | 12 | 32 % |
| `FurnitureTablePanel.js` | `sweethome3d.min.js` | 43 | 18 | 42 % |
| `graphics2d.js` | `graphics2d.min.js` | 56 | 38 | 68 % |
| `Ground3D.js` | `sweethome3d.min.js` | 15 | 6 | 40 % |
| `HomeComponent3D.js` | `sweethome3d.min.js` | 156 | 64 | 41 % |
| `HomePane.js` | `sweethome3d.min.js` | 168 | 63 | 38 % |
| `HomePieceOfFurniture3D.js` | `sweethome3d.min.js` | 31 | 18 | 58 % |
| `HTMLCanvas3D.js` | `sweethome3d.min.js` | 50 | 40 | 80 % |
| `IncrementalHomeRecorder.js` | `sweethome3d.min.js` | 41 | 0 | 0 % |
| `JSViewFactory.js` | `sweethome3d.min.js` | 458 | 6 | 1 % |
| `Label3D.js` | `sweethome3d.min.js` | 3 | 0 | 0 % |
| `LengthUnit.js` | `sweethome3d.min.js` | 124 | 12 | 10 % |
| `Max3DSLoader.js` | `sweethome3d.min.js` | 45 | 1 | 2 % |
| `ModelLoader.js` | `sweethome3d.min.js` | 15 | 10 | 67 % |
| `ModelManager.js` | `sweethome3d.min.js` | 59 | 25 | 42 % |
| `ModelMaterialsComponent.js` | `sweethome3d.min.js` | 63 | 0 | 0 % |
| `ModelPreviewComponent.js` | `sweethome3d.min.js` | 54 | 0 | 0 % |
| `Object3DBranch.js` | `sweethome3d.min.js` | 10 | 8 | 80 % |
| `OBJLoader.js` | `sweethome3d.min.js` | 24 | 20 | 83 % |
| `PlanComponent.js` | `sweethome3d.min.js` | 307 | 163 | 53 % |
| `Polyline3D.js` | `sweethome3d.min.js` | 3 | 0 | 0 % |
| `ResourceAction.js` | `sweethome3d.min.js` | 7 | 6 | 86 % |
| `Room3D.js` | `sweethome3d.min.js` | 19 | 13 | 68 % |
| `scene3d.js` | `sweethome3d.min.js` | 129 | 96 | 74 % |
| `SweetHome3DJSApplication.js` | `sweethome3d.min.js` | 86 | 40 | 47 % |
| `TextureChoiceComponent.js` | `sweethome3d.min.js` | 42 | 0 | 0 % |
| `TextureManager.js` | `sweethome3d.min.js` | 25 | 12 | 48 % |
| `toolkit.js` | `sweethome3d.min.js` | 179 | 49 | 27 % |
| `Triangulator.js` | `triangulator.min.js` | 99 | 61 | 62 % |
| `UserPreferences.js` | `sweethome3d.min.js` | 156 | 85 | 54 % |
| `Wall3D.js` | `sweethome3d.min.js` | 35 | 20 | 57 % |

Page files (every row but the compiled project): 1075 of 2934 functions reached (37 %). With the compiled project: 3043 of 8200 (37 %); 0 reached V8 functions matched no source function (not counted).


## Unit coverage and branch counts (R6)

c8 over the unit run (`npm test`'s suites, the vm harness loading the page files from `APPLICATION_SOURCES`), `include: sh3djs/src/*.js`. "Branch points" and "functions (static)" are counted on the source, not run: if and `?:` 2 each, `&&` `||` `??` 1, case/default 1, catch 1, loop 1; every function, method, accessor and arrow. c8 counts V8 blocks, and only inside functions that ran at least once, so its branch totals fall short of the estimate (a file whose functions never ran shows 1/1); "not run" = no test loads the file. `URLContent.js` and `HomeRecorder.js` run concatenated under one label, so c8 does not map them; converted `.ts` page files are in the coverage record (`tests/unit/core/coverage.json`).

| file | lines | functions (static) | branch points (static) | c8 lines | c8 branches | c8 functions |
| --- | --- | --- | --- | --- | --- | --- |
| `ColorButton.js` | 379 | 25 | 40 | not run | not run | not run |
| `ContentDigestManager.js` | 245 | 22 | 40 | 213/245 (87 %) | 26/38 (68 %) | 11/16 (69 %) |
| `CoreTools.js` | 548 | 33 | 147 | 356/548 (65 %) | 32/52 (62 %) | 8/25 (32 %) |
| `DAELoader.js` | 1053 | 25 | 464 | 582/1052 (55 %) | 114/171 (67 %) | 13/18 (72 %) |
| `DefaultFurnitureCatalog.js` | 1167 | 24 | 130 | 1108/1167 (95 %) | 95/119 (80 %) | 23/24 (96 %) |
| `DefaultTexturesCatalog.js` | 305 | 11 | 30 | 279/305 (91 %) | 16/27 (59 %) | 9/11 (82 %) |
| `DimensionLine3D.js` | 260 | 6 | 42 | 67/260 (26 %) | 3/6 (50 %) | 2/6 (33 %) |
| `DirectHomeRecorder.js` | 525 | 42 | 161 | not run | not run | not run |
| `FurnitureCatalogListPanel.js` | 523 | 38 | 140 | not run | not run | not run |
| `FurnitureTablePanel.js` | 710 | 43 | 143 | 184/710 (26 %) | 4/4 (100 %) | 1/21 (5 %) |
| `Ground3D.js` | 514 | 15 | 122 | 108/514 (21 %) | 1/1 (100 %) | 0/9 (0 %) |
| `HTMLCanvas3D.js` | 1625 | 50 | 400 | 297/1625 (18 %) | 1/1 (100 %) | 0/38 (0 %) |
| `HomeComponent3D.js` | 2956 | 156 | 728 | 533/2956 (18 %) | 10/12 (83 %) | 2/67 (3 %) |
| `HomePane.js` | 2881 | 168 | 545 | 736/2881 (26 %) | 1/1 (100 %) | 0/86 (0 %) |
| `HomePieceOfFurniture3D.js` | 836 | 31 | 253 | 221/835 (26 %) | 1/1 (100 %) | 0/27 (0 %) |
| `HomeRecorder.js` | 1122 | 81 | 264 | not mapped | not mapped | not mapped |
| `IncrementalHomeRecorder.js` | 744 | 41 | 213 | 249/744 (33 %) | 27/29 (93 %) | 1/19 (5 %) |
| `JSViewFactory.js` | 5097 | 458 | 599 | not run | not run | not run |
| `Label3D.js` | 256 | 3 | 57 | not run | not run | not run |
| `LengthUnit.js` | 1176 | 124 | 139 | 1011/1176 (86 %) | 144/159 (91 %) | 63/124 (51 %) |
| `Max3DSLoader.js` | 1308 | 45 | 265 | 391/1308 (30 %) | 1/1 (100 %) | 0/39 (0 %) |
| `ModelLoader.js` | 272 | 15 | 50 | 248/272 (91 %) | 30/39 (77 %) | 9/13 (69 %) |
| `ModelManager.js` | 1812 | 59 | 488 | 530/1812 (29 %) | 4/4 (100 %) | 2/48 (4 %) |
| `ModelMaterialsComponent.js` | 810 | 63 | 161 | not run | not run | not run |
| `ModelPreviewComponent.js` | 862 | 54 | 168 | 215/862 (25 %) | 1/1 (100 %) | 0/30 (0 %) |
| `OBJLoader.js` | 1541 | 24 | 187 | 1410/1541 (91 %) | 88/118 (75 %) | 19/21 (90 %) |
| `Object3DBranch.js` | 391 | 10 | 109 | 203/391 (52 %) | 16/26 (62 %) | 7/10 (70 %) |
| `PlanComponent.js` | 6766 | 307 | 1785 | not run | not run | not run |
| `Polyline3D.js` | 225 | 3 | 41 | 77/225 (34 %) | 3/6 (50 %) | 2/3 (67 %) |
| `ResourceAction.js` | 199 | 7 | 38 | not run | not run | not run |
| `Room3D.js` | 876 | 19 | 297 | 446/876 (51 %) | 30/83 (36 %) | 12/18 (67 %) |
| `ShapeTools.ts` | 140 | 5 | 41 | in the coverage record | in the coverage record | in the coverage record |
| `SweetHome3DJSApplication.js` | 934 | 86 | 179 | 263/934 (28 %) | 8/15 (53 %) | 3/26 (12 %) |
| `TextureChoiceComponent.js` | 532 | 42 | 54 | not run | not run | not run |
| `TextureManager.js` | 339 | 25 | 61 | not run | not run | not run |
| `Triangulator.js` | 2054 | 99 | 560 | 1091/2054 (53 %) | 170/213 (80 %) | 61/99 (62 %) |
| `URLContent.js` | 1127 | 75 | 274 | not mapped | not mapped | not mapped |
| `UserPreferences.js` | 2167 | 156 | 295 | 1817/2167 (84 %) | 196/239 (82 %) | 106/144 (74 %) |
| `Wall3D.js` | 1435 | 35 | 375 | 679/1435 (47 %) | 55/103 (53 %) | 19/33 (58 %) |
| `core.js` | 3966 | 206 | 967 | 3728/3966 (94 %) | 980/1025 (96 %) | 188/194 (97 %) |
| `graphics2d.js` | 849 | 56 | 94 | 514/849 (61 %) | 1/1 (100 %) | 0/56 (0 %) |
| `scene3d.js` | 1736 | 129 | 352 | 1177/1735 (68 %) | 112/190 (59 %) | 60/129 (47 %) |
| `toolkit.js` | 2456 | 179 | 465 | not run | not run | not run |

Total, 43 files (14 without a c8 entry): 3095 functions and 11963 branch points (static); c8 of the files that ran: lines 18733/35445, branches 2170/2685 (81 %), functions 621/1354 (46 %).


## Localised HTML (R3)

22 files: `sh3djs/resources/localization.json` and 21 languages. A key "holds HTML" when its value holds a tag.

| file | keys | keys with tags | tag set differs from base | tagged, absent from base | entities | tags (count) |
| --- | --- | --- | --- | --- | --- | --- |
| `localization.json` | 1963 | 77 | - | - | 2 | br 143, html 63, b 28, i 21, font 15, p 15, a 12, li 5, td 4, style 3, h2 2, center 2, tr 2, ul 2, span 2, h1 1, hr 1, table 1, img 1, sup 1 |
| `localization_bg.json` | 1705 | 69 | 12 | 1 | 2 | br 128, html 55, b 23, i 18, font 15, a 12, p 10, li 5, td 4, style 3, h2 2, tr 2, ul 2, span 2, h1 1, table 1, img 1, sup 1 |
| `localization_cs.json` | 1690 | 67 | 13 | 0 | 2 | br 120, html 54, b 25, i 20, font 14, a 12, p 11, li 5, td 4, style 3, h2 2, tr 2, ul 2, span 2, h1 1, center 1, table 1, img 1, sup 1 |
| `localization_de.json` | 1747 | 70 | 18 | 0 | 2 | br 143, html 57, b 27, i 19, font 15, a 12, p 11, td 4, li 4, style 3, h2 2, tr 2, ul 2, span 2, h1 1, center 1, table 1, img 1, sup 1 |
| `localization_el.json` | 1715 | 70 | 10 | 1 | 2 | br 140, html 57, b 26, i 20, font 15, a 12, p 11, li 5, td 4, style 3, h2 2, tr 2, ul 2, span 2, h1 1, center 1, table 1, img 1, sup 1 |
| `localization_en_AU.json` | 28 | 0 | 0 | 0 | 0 | none |
| `localization_en_CA.json` | 28 | 0 | 0 | 0 | 0 | none |
| `localization_en_US.json` | 28 | 0 | 0 | 0 | 0 | none |
| `localization_es.json` | 1749 | 70 | 9 | 0 | 2 | br 132, html 57, b 27, i 19, font 15, a 12, p 11, td 4, li 4, style 3, h2 2, tr 2, ul 2, span 2, h1 1, center 1, table 1, img 1, sup 1 |
| `localization_fr.json` | 1768 | 76 | 5 | 0 | 3 | br 147, html 63, b 28, i 21, font 15, p 15, a 12, li 5, td 4, style 3, h2 2, tr 2, ul 2, span 2, h1 1, center 1, table 1, img 1, sup 1 |
| `localization_hu.json` | 1707 | 70 | 10 | 1 | 2 | br 136, html 57, b 27, i 19, font 14, a 12, p 11, td 4, li 4, style 3, h2 2, tr 2, ul 2, span 2, h1 1, center 1, table 1, img 1, sup 1 |
| `localization_it.json` | 1750 | 69 | 9 | 0 | 1 | br 136, html 55, b 27, i 21, font 14, a 12, p 11, li 5, td 4, style 3, h2 2, tr 2, ul 2, span 2, h1 1, center 1, table 1, img 1, sup 1 |
| `localization_ja.json` | 1751 | 61 | 28 | 0 | 2 | br 109, html 51, b 23, font 15, a 12, p 11, i 7, li 5, td 4, style 3, h2 2, tr 2, ul 2, span 2, h1 1, center 1, table 1, img 1, sup 1 |
| `localization_nl.json` | 1727 | 75 | 5 | 2 | 2 | br 144, html 60, b 28, i 21, p 15, font 14, a 12, li 5, td 4, style 3, h2 2, tr 2, ul 2, span 2, h1 1, center 1, table 1, img 1, sup 1 |
| `localization_pl.json` | 1710 | 69 | 15 | 1 | 2 | br 125, html 55, b 27, i 18, font 13, a 12, p 11, li 5, td 4, style 3, h2 2, tr 2, span 2, h1 1, center 1, table 1, img 1, ul 1, sup 1, ol 1 |
| `localization_pt.json` | 1776 | 76 | 4 | 1 | 2 | br 143, html 62, b 29, i 20, font 15, p 15, a 12, li 5, td 4, style 3, h2 2, tr 2, ul 2, span 2, h1 1, center 1, table 1, img 1, sup 1 |
| `localization_pt_BR.json` | 1755 | 71 | 8 | 0 | 2 | br 134, html 58, b 28, i 21, font 15, a 12, p 11, li 5, td 4, style 3, h2 2, tr 2, ul 2, span 2, h1 1, center 1, table 1, img 1, sup 1 |
| `localization_ru.json` | 1724 | 74 | 18 | 1 | 2 | br 150, html 61, b 27, i 17, font 15, p 15, a 12, td 4, style 3, li 3, h2 2, tr 2, span 2, h1 1, center 1, table 1, img 1, sup 1, ul 1 |
| `localization_sv.json` | 1747 | 68 | 9 | 0 | 2 | br 133, html 55, b 27, i 19, font 15, a 12, p 11, td 4, li 4, style 3, h2 2, tr 2, ul 2, span 2, h1 1, center 1, table 1, img 1, sup 1 |
| `localization_vi.json` | 1713 | 66 | 15 | 0 | 2 | br 119, html 53, b 23, i 21, font 15, a 12, p 11, li 5, td 4, style 3, h2 2, tr 2, ul 2, span 2, h1 1, table 1, img 1, sup 1 |
| `localization_zh_CN.json` | 1744 | 68 | 30 | 0 | 2 | br 118, html 55, b 36, a 13, p 11, i 8, font 7, li 5, td 4, style 3, h2 2, tr 2, ul 2, span 2, h1 1, center 1, table 1, img 1, sup 1 |
| `localization_zh_TW.json` | 1759 | 68 | 33 | 0 | 2 | br 118, html 55, b 33, i 17, a 13, font 10, p 10, li 5, td 4, style 3, h2 2, tr 2, ul 2, span 2, h1 1, center 1, table 1, img 1, sup 1 |

All files together: br 2518, html 1083, b 519, i 347, font 266, a 230, p 227, li 89, td 76, style 57, h2 38, tr 38, span 38, ul 36, h1 19, table 19, img 19, sup 19, center 18, hr 1, ol 1.

Tag set of the base file: a, b, br, center, font, h1, h2, hr, html, i, img, li, p, span, style, sup, table, td, tr, ul. Attributes in the base file: font (face, size); h1 (class); p (class); a (href, target); style (type); h2 (class); hr (width); td (align, rowspan, valign); img (src); span (class, style).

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
| `HomePane.about.message` | font 2, center 1, span 2, sup 1, br 9, b 1, p 3, a 11 |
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
| `dev/index.html` | 171 | 171 | 4 | 0 |
| `sh3djs/src/HomePane.js` | 6 | 5 | 1 | 0 |
| `sh3djs/src/JSViewFactory.js` | 41 | 41 | 3 | 0 |
| `sh3djs/src/ModelMaterialsComponent.js` | 11 | 11 | 0 | 0 |
| `sh3djs/src/SweetHome3DJSApplication.js` | 2 | 2 | 0 | 0 |
| `sh3djs/src/TextureChoiceComponent.js` | 7 | 7 | 0 | 0 |
| `sh3djs/src/toolkit.js` | 5 | 4 | 0 | 0 |

Total: 243 placeholders, 241 distinct keys, 8 of them with tags in the base file: `HomeFurniturePanel.mirroredModelCheckBox.tooltip`, `HomeFurniturePanel.basePlanItemCheckBox.tooltip`, `Home3DAttributesPanel.backgroundImageVisibleOnGround3DCheckBox.text`, `RoomPanel.splitSurroundingWallsCheckBox.tooltip`, `HomePane.confirmDeleteCameras.message`, `BackgroundImageWizardStepsPanel.scaleLabel.text`, `BackgroundImageWizardStepsPanel.originLabel.text`, `ModelTransformationsPanel.transformationsLabel.text`.

**Under the dev page's policy (plan 1, final review M-6).** `HomePane.about.message` holds `style="font-size:x-large; font-weight:bold"` in all 22 files, and `HomePane.js` puts it into a dialog template: the toolbar's About raises a `style-src-attr` violation and shows its title unstyled. The three `<style>` elements of the `CREATE_*.tipMessage` keys are unreachable (`showActionTipMessage` returns false). Upstream text is never edited: the renderer of localized HTML (plan 6) or `HomePane` (plan 7) fixes it (`docs/REFACTOR.md`, ruling P1-FR-3 and carry item 80).
