# Page-code wave: measurements

Measured at commit 2a11b82ae66d (with uncommitted changes) on 2026-12-22. Regenerate: `node bin/lib/measure-page.mjs all > docs/PAGE-WAVE.md` (about 15 minutes; `unit`, `e2e` and `html` alone print one section; `e2e --names` lists the reached functions).

## E2E reach (R4)

Chromium JS coverage (`page.coverage`, every page of the 24 tests of `smoke.spec.ts` and `baseline.spec.ts`, reloads merged) on an unminified bundle built in a scratch folder (the committed dist is not touched). A function is "reached" when V8 ran it at least once; the total is counted on the source (functions, methods, accessors and arrows). The compiled logic project (the core and the converted page files) is one row: it is not mapped to its files. The recorder's web worker (`HomeZipWorker.ts`) is not measured: page coverage does not see workers.

| file | script | functions | reached by e2e | % |
| --- | --- | --- | --- | --- |
| `ColorButton.js` | `sweethome3d.min.js` | 25 | 0 | 0 % |
| `compiled bridges project` | `core.min.js` | 254 | 159 | 63 % |
| `compiled graphics2d project` | `graphics2d.min.js` | 58 | 43 | 74 % |
| `compiled logic project (core + converted page files)` | `sweethome3d.min.js` | 5560 | 2038 | 37 % |
| `compiled recorder project` | `recorderworker.min.js` | 212 | 88 | 42 % |
| `compiled three project` | `sweethome3d.min.js` | 616 | 467 | 76 % |
| `compiled triangulator project` | `triangulator.min.js` | 105 | 73 | 70 % |
| `compiled view project` | `sweethome3d.min.js` | 636 | 350 | 55 % |
| `compiled zip project` | `zip.min.js` | 86 | 43 | 50 % |
| `FurnitureCatalogListPanel.js` | `sweethome3d.min.js` | 38 | 12 | 32 % |
| `FurnitureTablePanel.js` | `sweethome3d.min.js` | 43 | 18 | 42 % |
| `HomeComponent3D.js` | `sweethome3d.min.js` | 157 | 67 | 43 % |
| `HomePane.js` | `sweethome3d.min.js` | 168 | 63 | 38 % |
| `IncrementalHomeRecorder.js` | `sweethome3d.min.js` | 41 | 0 | 0 % |
| `JSViewFactory.js` | `sweethome3d.min.js` | 462 | 6 | 1 % |
| `ModelMaterialsComponent.js` | `sweethome3d.min.js` | 63 | 0 | 0 % |
| `ModelPreviewComponent.js` | `sweethome3d.min.js` | 54 | 0 | 0 % |
| `PlanComponent.js` | `sweethome3d.min.js` | 307 | 163 | 53 % |
| `SweetHome3DJSApplication.js` | `sweethome3d.min.js` | 112 | 48 | 43 % |
| `TextureChoiceComponent.js` | `sweethome3d.min.js` | 42 | 0 | 0 % |
| `toolkit.js` | `sweethome3d.min.js` | 179 | 49 | 27 % |

Page files (every row but the compiled project): 426 of 1691 functions reached (25 %). With the compiled project: 3687 of 9218 (40 %); 0 reached V8 functions matched no source function (not counted).


## Unit coverage and branch counts (R6)

c8 over the unit run (`npm test`'s suites, the vm harness loading the page files from `APPLICATION_SOURCES`), `include: sh3djs/src/*.js`. "Branch points" and "functions (static)" are counted on the source, not run: if and `?:` 2 each, `&&` `||` `??` 1, case/default 1, catch 1, loop 1; every function, method, accessor and arrow. c8 counts V8 blocks, and only inside functions that ran at least once, so its branch totals fall short of the estimate (a file whose functions never ran shows 1/1); "not run" = no test loads the file. Converted `.ts` page files are in the coverage record (`tests/unit/core/coverage.json`).

| file | lines | functions (static) | branch points (static) | c8 lines | c8 branches | c8 functions |
| --- | --- | --- | --- | --- | --- | --- |
| `ColorButton.js` | 378 | 25 | 40 | not run | not run | not run |
| `ComputerFiles.ts` | 379 | 28 | 95 | in the coverage record | in the coverage record | in the coverage record |
| `ContentDigestManager.ts` | 279 | 26 | 50 | in the coverage record | in the coverage record | in the coverage record |
| `DefaultFurnitureCatalog.ts` | 842 | 33 | 120 | in the coverage record | in the coverage record | in the coverage record |
| `DefaultPatternTexture.ts` | 95 | 7 | 4 | in the coverage record | in the coverage record | in the coverage record |
| `DefaultTexturesCatalog.ts` | 206 | 11 | 28 | in the coverage record | in the coverage record | in the coverage record |
| `DefaultUserPreferences.ts` | 121 | 9 | 8 | in the coverage record | in the coverage record | in the coverage record |
| `DirectHomeRecorder.ts` | 491 | 46 | 114 | in the coverage record | in the coverage record | in the coverage record |
| `FurnitureCatalogListPanel.js` | 523 | 38 | 140 | not run | not run | not run |
| `FurnitureTablePanel.js` | 710 | 43 | 143 | 184/710 (26 %) | 4/4 (100 %) | 1/21 (5 %) |
| `HomeComponent3D.js` | 2977 | 157 | 737 | 526/2977 (18 %) | 10/12 (83 %) | 2/67 (3 %) |
| `HomePane.js` | 2898 | 168 | 551 | 736/2898 (25 %) | 1/1 (100 %) | 0/86 (0 %) |
| `IncrementalHomeRecorder.js` | 744 | 41 | 213 | 249/744 (33 %) | 27/29 (93 %) | 1/19 (5 %) |
| `JSViewFactory.js` | 5132 | 462 | 606 | not run | not run | not run |
| `LengthUnit.ts` | 897 | 73 | 124 | in the coverage record | in the coverage record | in the coverage record |
| `ModelMaterialsComponent.js` | 809 | 63 | 161 | not run | not run | not run |
| `ModelPreviewComponent.js` | 859 | 54 | 166 | 225/859 (26 %) | 4/5 (80 %) | 1/30 (3 %) |
| `PlanComponent.js` | 6763 | 307 | 1783 | not run | not run | not run |
| `RecordedUserPreferences.ts` | 1007 | 69 | 199 | in the coverage record | in the coverage record | in the coverage record |
| `ResourceBundleTools.ts` | 114 | 6 | 22 | in the coverage record | in the coverage record | in the coverage record |
| `ShapeTools.ts` | 140 | 5 | 41 | in the coverage record | in the coverage record | in the coverage record |
| `SweetHome3DJSApplication.js` | 1237 | 112 | 222 | 632/1237 (51 %) | 67/86 (78 %) | 28/55 (51 %) |
| `TextureChoiceComponent.js` | 531 | 42 | 54 | not run | not run | not run |
| `UserPreferences.ts` | 1056 | 105 | 120 | in the coverage record | in the coverage record | in the coverage record |
| `toolkit.js` | 2455 | 179 | 465 | not run | not run | not run |

Total, 25 files (19 without a c8 entry): 2109 functions and 6206 branch points (static); c8 of the files that ran: lines 2552/9425, branches 113/137 (82 %), functions 33/278 (12 %).


## Localised HTML (R3)

22 files: `sh3djs/resources/localization.json` and 21 languages. A key "holds HTML" when its value holds a tag.

| file | keys | keys with tags | tag set differs from base | tagged, absent from base | entities | tags (count) |
| --- | --- | --- | --- | --- | --- | --- |
| `localization.json` | 1969 | 77 | - | - | 2 | br 143, html 63, b 28, i 21, font 15, p 15, a 12, li 5, td 4, style 3, h2 2, center 2, tr 2, ul 2, span 2, h1 1, hr 1, table 1, img 1, sup 1 |
| `localization_bg.json` | 1705 | 69 | 12 | 1 | 2 | br 128, html 55, b 23, i 18, font 15, a 12, p 10, li 5, td 4, style 3, h2 2, tr 2, ul 2, span 2, h1 1, table 1, img 1, sup 1 |
| `localization_cs.json` | 1690 | 67 | 13 | 0 | 2 | br 120, html 54, b 25, i 20, font 14, a 12, p 11, li 5, td 4, style 3, h2 2, tr 2, ul 2, span 2, h1 1, center 1, table 1, img 1, sup 1 |
| `localization_de.json` | 1753 | 70 | 18 | 0 | 2 | br 143, html 57, b 27, i 19, font 15, a 12, p 11, td 4, li 4, style 3, h2 2, tr 2, ul 2, span 2, h1 1, center 1, table 1, img 1, sup 1 |
| `localization_el.json` | 1715 | 70 | 10 | 1 | 2 | br 140, html 57, b 26, i 20, font 15, a 12, p 11, li 5, td 4, style 3, h2 2, tr 2, ul 2, span 2, h1 1, center 1, table 1, img 1, sup 1 |
| `localization_en_AU.json` | 28 | 0 | 0 | 0 | 0 | none |
| `localization_en_CA.json` | 28 | 0 | 0 | 0 | 0 | none |
| `localization_en_US.json` | 28 | 0 | 0 | 0 | 0 | none |
| `localization_es.json` | 1755 | 70 | 9 | 0 | 2 | br 132, html 57, b 27, i 19, font 15, a 12, p 11, td 4, li 4, style 3, h2 2, tr 2, ul 2, span 2, h1 1, center 1, table 1, img 1, sup 1 |
| `localization_fr.json` | 1774 | 76 | 5 | 0 | 3 | br 147, html 63, b 28, i 21, font 15, p 15, a 12, li 5, td 4, style 3, h2 2, tr 2, ul 2, span 2, h1 1, center 1, table 1, img 1, sup 1 |
| `localization_hu.json` | 1707 | 70 | 10 | 1 | 2 | br 136, html 57, b 27, i 19, font 14, a 12, p 11, td 4, li 4, style 3, h2 2, tr 2, ul 2, span 2, h1 1, center 1, table 1, img 1, sup 1 |
| `localization_it.json` | 1756 | 69 | 9 | 0 | 1 | br 136, html 55, b 27, i 21, font 14, a 12, p 11, li 5, td 4, style 3, h2 2, tr 2, ul 2, span 2, h1 1, center 1, table 1, img 1, sup 1 |
| `localization_ja.json` | 1751 | 61 | 28 | 0 | 2 | br 109, html 51, b 23, font 15, a 12, p 11, i 7, li 5, td 4, style 3, h2 2, tr 2, ul 2, span 2, h1 1, center 1, table 1, img 1, sup 1 |
| `localization_nl.json` | 1727 | 75 | 5 | 2 | 2 | br 144, html 60, b 28, i 21, p 15, font 14, a 12, li 5, td 4, style 3, h2 2, tr 2, ul 2, span 2, h1 1, center 1, table 1, img 1, sup 1 |
| `localization_pl.json` | 1710 | 69 | 15 | 1 | 2 | br 125, html 55, b 27, i 18, font 13, a 12, p 11, li 5, td 4, style 3, h2 2, tr 2, span 2, h1 1, center 1, table 1, img 1, ul 1, sup 1, ol 1 |
| `localization_pt.json` | 1782 | 76 | 4 | 1 | 2 | br 143, html 62, b 29, i 20, font 15, p 15, a 12, li 5, td 4, style 3, h2 2, tr 2, ul 2, span 2, h1 1, center 1, table 1, img 1, sup 1 |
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
| `dev/index.html` | 172 | 172 | 4 | 0 |
| `sh3djs/src/HomePane.js` | 6 | 5 | 1 | 0 |
| `sh3djs/src/JSViewFactory.js` | 41 | 41 | 3 | 0 |
| `sh3djs/src/ModelMaterialsComponent.js` | 11 | 11 | 0 | 0 |
| `sh3djs/src/SweetHome3DJSApplication.js` | 2 | 2 | 0 | 0 |
| `sh3djs/src/TextureChoiceComponent.js` | 7 | 7 | 0 | 0 |
| `sh3djs/src/toolkit.js` | 5 | 4 | 0 | 0 |

Total: 244 placeholders, 242 distinct keys, 8 of them with tags in the base file: `HomeFurniturePanel.mirroredModelCheckBox.tooltip`, `HomeFurniturePanel.basePlanItemCheckBox.tooltip`, `Home3DAttributesPanel.backgroundImageVisibleOnGround3DCheckBox.text`, `RoomPanel.splitSurroundingWallsCheckBox.tooltip`, `HomePane.confirmDeleteCameras.message`, `BackgroundImageWizardStepsPanel.scaleLabel.text`, `BackgroundImageWizardStepsPanel.originLabel.text`, `ModelTransformationsPanel.transformationsLabel.text`.
