# Components

One section per part of the editor: where it came from, how it was converted, where it lives, how it is checked, and its licence when it
is not the project's: the fork's own work is GPL v3 or later, and upstream's files keep their GPL v2 or later (README, "Licence and no warranty"). For the order in which the parts were made, read [`HISTORY.md`](HISTORY.md). For the defects found in
each part, read [`FORK.md`](FORK.md).

**How to read "How it was converted".** Four words are used:
- **Mechanical:** a tool converted it, and a script split or checked the result (the core, once).
- **Hand port:** a person (here, Claude Code working under the owner's rules) rewrote an existing program in TypeScript and checked it against that program.
- **Rewritten after a reference:** new code that follows a published behaviour or formula and is checked against the reference.
- **New:** no original; it follows a design in `docs/superpowers/specs/`.

## Contents

1. [Upstream and the base](#1-upstream-and-the-base)
2. [The core: model, io, viewcontroller](#2-the-core-model-io-viewcontroller)
3. [The bridges and the Java-style names](#3-the-bridges-and-the-java-style-names)
4. [Our own libraries](#4-our-own-libraries): XML, zip, decimal, vector maths, undo, SVG paths, `java.awt.geom` and the stroke
5. [The triangulator](#5-the-triangulator)
6. [The save worker and the recorder](#6-the-save-worker-and-the-recorder)
7. [The 3D scene graph and the loaders](#7-the-3d-scene-graph-and-the-loaders)
8. [The Three.js drawing](#8-the-threejs-drawing)
9. [The sun, the moon and the stars](#9-the-sun-the-moon-and-the-stars)
10. [Shadows and lamps](#10-shadows-and-lamps)
11. [Ground and vegetation](#11-ground-and-vegetation)
12. [The catalogues and the translations](#12-the-catalogues-and-the-translations)
13. [The Poly Haven models](#13-the-poly-haven-models)
14. [The page toolkit and the dialogs](#14-the-page-toolkit-and-the-dialogs)
15. [The import furniture wizard](#15-the-import-furniture-wizard)
16. [The look and the menu bar](#16-the-look-and-the-menu-bar)
17. [The build](#17-the-build)
18. [The test suites](#18-the-test-suites)
19. [Inspirations and references](#inspirations-and-references)

## 1. Upstream and the base

| | |
|---|---|
| **Origin** | [Sweet Home 3D](https://www.sweethome3d.com/) 7.5 (Java), source [SourceForge](https://sourceforge.net/projects/sweethome3d/files/SweetHome3D-source/); Sweet Home 3D JS 7.5.2, source [SourceForge](https://sourceforge.net/projects/sweethome3d/files/SweetHome3DJS-source/). Both by Emmanuel Puybaret (eTeks, now Space Mushrooms). Versions and sha256 sums: [`FORK.md`](FORK.md), "Sources". |
| **How it was converted** | Imported once, verbatim (commit 2), then changed in the steps of `HISTORY.md`. No upstream tracking. |
| **Where it lives** | The base is git commit `bb90e71`, the last tree that still holds the Java; every test that cites "the Java" cites that commit. |
| **How it is checked** | The Java in `bb90e71` is the reference of the core's tests (section 2). |
| **Licence** | GPL v2 or later. All upstream notices are kept in `licenses/sweethome3d/` and `licenses/sweethome3djs/`. |

## 2. The core: model, io, viewcontroller

| | |
|---|---|
| **Origin** | The Java packages `com.eteks.sweethome3d.model`, `.io` and `.viewcontroller` of Sweet Home 3D 7.5 (the data model, the `.sh3x` XML reader and writer, and the controllers that hold the editor's logic). |
| **How it was converted** | Mechanical, once: [JSweet](https://github.com/cincheo/jsweet) 3.2.0 made TypeScript from the Java, and a script split its single output into 111 files, one per class (62 in `model/`, 4 in `io/`, 45 in `viewcontroller/`). Then a **hand rewrite**, file by file, to strict TypeScript with no `any` (the model, io and viewcontroller waves and the audit). A few methods upstream had replaced by hand in its JavaScript edition are kept as upstream wrote them. |
| **Where it lives** | `sh3djs/src/core/model/`, `io/`, `viewcontroller/`; declarations in `sh3djs/src/core/types/`. |
| **How it is checked** | Unit tests in `tests/unit/core/` whose expected values come from the Java (source at `bb90e71`, or output printed by OpenJDK 21). Upstream's own JUnit tests are ported to `tests/unit/core/upstream/`, and the originals are kept in `tests/unit/upstream-junit/`. A signature audit (`npm run audit:signatures`) checks every Java signature and every live call. A golden round trip checks that homes save to the same XML bytes. Per-file coverage is recorded exactly. [`TESTING.md`](TESTING.md), [`AUDIT.md`](AUDIT.md), [`TYPING.md`](TYPING.md). |
| **Licence** | GPL v2 or later (eTeks). Every file keeps upstream's header and a dated modification notice. |

`bin/lib/strict-check.mjs` keeps `sh3djs/strict-files.json`, the list of files that compile with `tsc --strict`; a file never leaves it.
`sh3djs/typing-debt.json` records the count of `any`, now 0, which may only fall.

## 3. The bridges and the Java-style names

| | |
|---|---|
| **Origin** | Upstream's `core.js`: the small runtime that gave converted Java code its `Float`, `Integer`, `String`, `Collator`, `DecimalFormat`, `PropertyChangeSupport`, time zones, exceptions and similar helpers. Its header carries Oracle's OpenJDK 8 notice (GPL v2 with the Classpath exception). |
| **How it was converted** | Hand port, in page-code wave plan 3: the one file became 34 strict files with plain names (`Floats`, `Ints`, `Strings`, `Errors`, ...). Java's rounding and number formats are reproduced exactly, including `Float.toString`. Plan 2 had earlier turned the `java`, `javax` and `sun` namespaces into plain globals. |
| **Where it lives** | `sh3djs/src/bridges/`; built as `core.min.js`. |
| **How it is checked** | A scanner (`npm run names:bridges`, `npm run names:java`) fails the build if an old Java name or a `java.*` reference comes back. Unit tests of each helper are in `tests/unit/core/`, with expected values printed by OpenJDK 21. |
| **Licence** | GPL v2 with the Classpath exception, as the file's header says. |

`docs/FORK.md` lists the Java behaviours the page reproduces on purpose, and where a thrown Java exception becomes a JavaScript error
(`docs/TESTING.md`, "Java exceptions in the core").

## 4. Our own libraries

Until 2026-12-13 the page shipped scripts it did not own. Each is now strict TypeScript in `sh3djs/src/core/lib/<library>/`, loaded with the
core, with 100 % coverage in the record. Every library holds only the members the core and the page reach.

| Library | Origin (link) | Conversion | Where | How it is checked |
|---|---|---|---|---|
| **XML** reader | Replaces [jsXmlSaxParser](http://debeissat.nicolas.free.fr/sax.php); follows what [OpenJDK](https://openjdk.org/)'s SAX parser reads. | Rewritten after a reference. Refuses `<!DOCTYPE`; reads the five predefined entities. | `lib/xml/` | Sequence of tags, attributes and text compared with OpenJDK 21 (`tests/unit/fixtures/xml/`). |
| **zip** reader and writer, deflate, inflate | Replaces [JSZip](https://stuk.github.io/jszip/) 2.x. Inflate follows [zlib's `puff`](https://github.com/madler/zlib/blob/master/contrib/puff/puff.c) for long Huffman codes; deflate is [RFC 1951](https://datatracker.ietf.org/doc/html/rfc1951); archives follow `java.util.zip` of OpenJDK. | Rewritten after a reference. Limits: 10 000 entries, 256 MiB inflated; every size and CRC-32 checked. | `lib/zip/` | `node:zlib` for streams and CRC-32; OpenJDK 21's `java.util.zip` for archives (`tests/unit/fixtures/zip/`), including a home saved by the original recorder. |
| **decimal** | Replaces [big.js](https://github.com/MikeMcl/big.js/) 3.1.3, which kept no scale. Ports `java.math.BigDecimal` and `RoundingMode` of OpenJDK. | Hand port on `BigInt` (an unscaled value and a scale). | `lib/decimal/` | OpenJDK 21's `java.math` output (`tests/unit/fixtures/decimal/`). |
| **vector maths** | Replaces [glMatrix](https://glmatrix.net/) 2.3.2 ([source](https://github.com/toji/gl-matrix)): `mat3`, `mat4`, `vec2`, `vec3`, `vec4`, `quat`. | Rewritten after a reference: the 56 functions the page calls, with glMatrix's signatures. | `lib/vecmath/` | 3 191 calls compared bit for bit with gl-matrix 2.3.2 itself (`tests/unit/fixtures/vecmath/`). |
| **undo** | Replaces the JSweet conversion of `javax.swing.undo` (`UndoManager`, `CompoundEdit`, `UndoableEditSupport`, and the events). | Rewritten after a reference: written from OpenJDK 21's documented behaviour. | `lib/undo/` | OpenJDK 21's output (`tests/unit/fixtures/undo/`). |
| **SVG paths** | Replaces the JSweet conversion of [Apache Batik](https://xmlgraphics.apache.org/batik/) 1.10: `PathParser`, `NumberParser`, `AWTPathProducer`, `ExtendedGeneralPath`. | Hand port. | `lib/svgpath/` | 2 478 cases compared bit for bit with Batik's classes run on OpenJDK 21 (`tests/unit/fixtures/svgpath/`). |
| **`java.awt.geom`** | Replaces a JSweet conversion of OpenJDK 8's `java.awt.geom` (the j4ts bundle). Ports `Area`, `AffineTransform`, `Path2D` (as `GeomPath2D`), `GeneralPath`, `Arc2D`, `Ellipse2D`, `Rectangle2D`, `Line2D`, `QuadCurve2D`, `CubicCurve2D`, `FlatteningPathIterator` and their iterators and the `Area` machinery (`Crossings`, `AreaCurve`, `Edge`, `Order0` to `Order3`). | Hand port from [OpenJDK](https://github.com/openjdk/jdk)'s sources; every double agrees with Java's bit for bit. | `lib/geom/` | OpenJDK 21's output (`tests/unit/fixtures/geom/`). |
| **The stroke** | Replaces the old `stroke.min.js`. Ports `java.awt.BasicStroke` and the Pisces stroker (`sun.java2d.pisces.Stroker`, `Dasher`) of OpenJDK 8. | Hand port, in doubles where Java keeps floats. | `lib/stroke/` | Compared bit for bit with the old script (`tests/unit/fixtures/stroke/strokes.txt`). |

**Licence.** `geom/` and `stroke/` keep Oracle's headers: GPL v2 with the Classpath exception
(`licenses/sweethome3djs/THIRDPARTY-LICENSE-OPEN-JDK.TXT`). The SVG path parser follows Apache-2.0 code
(`THIRDPARTY-LICENSE-BATIK.TXT`). The others hold no code of the originals and are the project's GPL. The notices of the replaced
libraries stay in `licenses/` as a record of where the fork came from. Details: [`FORK.md`](FORK.md), "Our own libraries".

## 5. The triangulator

| | |
|---|---|
| **Origin** | Java 3D's `com.sun.j3d.utils.geometry.Triangulator` ([Java 3D](https://github.com/hharrison/java3d-core)), as Sweet Home 3D JS carried it in `Triangulator.js`. It cuts polygons into triangles. |
| **How it was converted** | Hand port from upstream's JavaScript to strict TypeScript, in page-code wave plan 3c, in a project of its own (`triangulator.min.js`). |
| **Where it lives** | `sh3djs/src/triangulator/Triangulator.ts`. |
| **How it is checked** | Against Java 3D 1.6.2's own answers: a Java program runs the real jars headless under OpenJDK 21, and its output is the fixture (`tests/unit/fixtures/page/triangulator/`). A case where the JavaScript differs is numbered as a defect until fixed. [`TESTING.md`](TESTING.md), "The Java3D oracle". |
| **Licence** | BSD, (c) 2007 Sun Microsystems (`licenses/sweethome3djs/THIRDPARTY-LICENSE-JAVA3D-UTILS.TXT`). |

## 6. The save worker and the recorder

| | |
|---|---|
| **Origin** | Upstream's `HomeRecorder.js`, `DirectHomeRecorder.js`, `IncrementalHomeRecorder.js`, `URLContent.js`, `CoreTools.js` and `UserPreferences.js`: saving a home as an `.sh3x` zip, storing it in the browser or on the dev server, and keeping preferences. |
| **How it was converted** | Hand port in page-code wave plans 3b and 4. One change of shape: upstream built its save worker from a text inside `HomeRecorder.js`; it is now a script of its own (`HomeZipWorker`) that the page starts with `new Worker(url)`, and it reads and writes with our zip library (section 4). Page-code wave plan 6 (2026-12-24 to 2026-12-25) moved the editor's saving to a backend contract: `BackendHomeRecorder` writes and reads the designs through it (a save with the file it started from, a lock, a promotion to a new design, the resources a design names), `BackendSession` and `BackendHomeController` hold the lock and the login, `AutoRecoveryManager` and `RecoveryModel` keep the unsaved work of a crashed or hidden tab in the browser and offer it back, and upstream's `IncrementalHomeRecorder.js` and PHP save scripts were deleted. |
| **Where it lives** | `sh3djs/src/recorder/` (`HomeZipWriter`, `HomeZipWorker`, `IndexedDBStore`, `StorageURLs`, the `*URLContent` classes, `ZIPTools`, `CoreTools`, `ColorTools`, `ImageTools`, `OperatingSystem`); `sh3djs/src/DirectHomeRecorder.ts`, `BackendHomeRecorder.ts`, `BackendSession.ts`, `ContentDigestManager.ts`, `UserPreferences.ts`, `RecordedUserPreferences.ts`; `sh3djs/src/ui/BackendHomeController.ts`, `AutoRecoveryManager.ts`, `RecoveryModel.ts`, `BackendBanner.ts`. `IncrementalHomeRecorder.js` is gone (git history keeps it). |
| **How it is checked** | The contract's logic is at 100 % of lines, branches and functions, and `tests/e2e/backend-*.spec.ts` drive the page against the localhost mock (`bin/lib/dev-backend.php`: save, lock, recovery, a closed tab, a read-only design). Byte-identical saves: eight archives written by the original `HomeRecorder` are compared with the ones written now, through the page path and the worker path. `ContentDigestManager` and the preferences are compared with Java's output. Browser fidelity cases check the stubs against Chromium. [`TESTING.md`](TESTING.md), "The save, open and configure fixtures". |

## 7. The 3D scene graph and the loaders

| | |
|---|---|
| **Origin** | Upstream's `scene3d.js` (a scene graph "inspired from Java 3D API"), `ModelLoader`, `OBJLoader`, `Max3DSLoader`, `DAELoader`, `ModelManager`, and the builders `Object3DBranch`, `Polyline3D`, `Label3D`, `DimensionLine3D`, `Ground3D`, `Room3D`, `Wall3D` and `HomePieceOfFurniture3D`. The builders are the JavaScript edition of the Java 3D classes of the same names. |
| **How it was converted** | Hand port in page-code wave plan 5. Loaders accept broken files and load what they can; loading was kept as fast as before. |
| **Where it lives** | `sh3djs/src/view/` (`scene3d.ts`, the loaders, `ModelManager`, the builders, `DoubleMatrix`); `TextureManager` and `ResourceAction` are also there. |
| **How it is checked** | A **Java 3D scene oracle**: the Java builders of `bb90e71` build a Java 3D 1.6.2 scene graph under OpenJDK 21, printed in one text format; the page's graph is printed the same way and compared stage by stage (351 stages). `ModelManager` and the loaders have their own Java programs. Pixels of nine canvas images are compared byte for byte, and repaint and back-face e2e specs check what the view draws after an edit. [`TESTING.md`](TESTING.md), "The Java3D scene oracle". |

## 8. The Three.js drawing

| | |
|---|---|
| **Origin** | [Three.js](https://threejs.org/) 0.187.0 ([source](https://github.com/mrdoob/three.js)), an exact npm devDependency, never copied into the tree. It replaces upstream's `HTMLCanvas3D.js`, 1 626 lines of WebGL 1. |
| **How it was converted** | Rewritten after a reference: `HTMLCanvas3D.ts` keeps the old class's public methods, so callers did not change; inside, the scene graph is turned into Three.js objects (`ThreeScene`), with Three.js's own materials (`ThreeMaterials`) and textures (`ThreeTextures`). No shader is copied. Requires WebGL 2. |
| **Where it lives** | `sh3djs/src/three/HTMLCanvas3D.ts`, `ThreeScene.ts`, `ThreeMaterials.ts`, `ThreeTextures.ts`; `three-entry.mjs` names the classes bundled; `bin/lib/build-three.mjs` builds `dist/lib/three.min.js`. |
| **How it is checked** | Pictures and pick answers of the old drawing were recorded before the change; the new drawing is held to them (`scene-pixels`, `scene-picking`, `model-canvases` e2e specs). The old drawing is kept as a fixture (`tests/unit/fixtures/BaseHTMLCanvas3D.js`) for the unit suites. |
| **Licence** | MIT, (c) 2010-2026 three.js authors (`licenses/three/LICENSE`, also the header of the built script). |

## 9. The sun, the moon and the stars

| | |
|---|---|
| **Origin** | The sun: upstream's `Compass` (Java's right ascension and declination), with the hour angle and sidereal time from Jean Meeus, *Astronomical Algorithms* (bibliographic reference: Willmann-Bell), and Meeus's refraction. NOAA's [solar calculator](https://gml.noaa.gov/grad/solcalc/) is the reference. The moon: the low-precision formulas of the Astronomical Almanac (U.S. Naval Observatory, [moon phases](https://aa.usno.navy.mil/data/MoonPhases)), valid 1900 to 2100. The stars: procedural. |
| **How it was converted** | Sun: `Compass` is the converted core class; its hour angle is Meeus's since 2026-12-24 (defect 856), and `Astronomy.ts` gives the direction and elevation as the view needs them. Moon and phase: rewritten after a reference. Stars: new (about 2 500 points hashed on a cube grid of the celestial sphere, turned by the local sidereal angle; no star catalogue). The sky colours are one table of the sun's elevation (`SkyModel.ts`). |
| **Where it lives** | `sh3djs/src/three/Astronomy.ts`, `SkyModel.ts`, `ThreeSky.ts`, `LocationModel.ts`, `LocationPanel.ts`; `sh3djs/src/core/model/Compass.ts`. The panel's "Orientation (north, °)" (`.lighting-bar-north`) is the compass's north direction: it turns the sun and the shadows and leaves the plan and its grid as they are. |
| **How it is checked** | Sun checked against 1 728 cases of NOAA's calculator: at most 0.010 degree off in elevation and 0.026 in azimuth (`CompassSunNoaa.test.mjs`). Moon pinned to Meeus's worked examples (47.a, 48.a, 13.b) and to the Naval Observatory's phase instants. Sky, stars and shadow lines have pixel probes and analytic checks in e2e (`sky`, `sun-overhang`, `sun-readout`). [`TESTING.md`](TESTING.md), "The lighting's tests". |

## 10. Shadows and lamps

| | |
|---|---|
| **Origin** | New, from the lighting design, built on Three.js lights and shadow maps. |
| **How it was converted** | New. One directional light (the sun, else the moon) with a shadow map; `ShadowRegion` redraws only the part of the map whose casters changed. Ceilings and floor slabs cast the sun's shadow, and levels the view hides cast shadow only. Lamps become lights limited to the room they are in (`RoomTags`), sized by a budget (`LampBudget`). Summer and winter shadow lines on windows (beta) are found by ray casting (`ShadowLines`). A bar over the view sets time and season (`LightingBar`). |
| **Where it lives** | `sh3djs/src/three/HomeLighting.ts`, `ShadowRegion.ts`, `LampBudget.ts`, `RoomTags.ts`, `ShadowLines.ts`, `ShadowLinesModel.ts`, `LightingBar.ts`, `LightingBarModel.ts`, `LightingSettings.ts`. |
| **How it is checked** | Against the spec, not against Java: e2e specs for the bar, shadow region, floor shadow, lamps, and shadow lines (`shadow-lines.spec.ts`, within 2 cm of the analytic value); unit suites for each class. |
| **Design** | [`2026-12-21-lighting-design.md`](superpowers/specs/2026-12-21-lighting-design.md), [`2026-12-23-shadow-lines-design.md`](superpowers/specs/2026-12-23-shadow-lines-design.md). |

## 11. Ground and vegetation

| | |
|---|---|
| **Origin** | Ground: five [Poly Haven](https://polyhaven.com/) textures (CC0). Vegetation: generated by our code; trees, shrubs and plants may be replaced by Poly Haven models (section 13). |
| **How it was converted** | Textures: resized once from 2k JPEG originals (colour 1024 px, normal and roughness 512 px). Vegetation: new. Grass, flowers, bushes and trees are laid out by a pure function of a home's footprint and a seed (`VegetationLayout`), built as instanced geometry (`VegetationModels`), and drawn in a few calls (`HomeVegetation`). They are a decoration of the 3D view, not furniture. |
| **Where it lives** | `sh3djs/src/three/SurfaceRelief.ts`, `VegetationLayout.ts`, `VegetationModels.ts`, `HomeVegetation.ts`; `sh3djs/resources/textures/natural/` (with `SOURCES.json`), `NaturalTexturesCatalog.json`, `GardenCatalog.json`, `vegetation-list.json`. |
| **How it is checked** | Layout is deterministic per seed and unit-tested; `vegetation.spec.ts`, `garden.spec.ts` and `pick-ground.spec.ts` check the drawing, the catalogue and picking. |
| **Licence** | Textures CC0 (`licenses/polyhaven/README`). The Hedge is made in the repository (GPL); its leaves are Sweet Home 3D's box-tree texture. |

## 12. The catalogues and the translations

| | |
|---|---|
| **Origin** | Sweet Home 3D's default furniture and textures catalogues and its translations, written as Java `.properties` files. The furniture models and textures are eTeks's, under "GNU GPL / CC-BY" (see the `creator` and `license` entries of `sh3djs/resources/Default*Catalog.json`). |
| **How it was converted** | Mechanical, once: upstream's own `PropertiesToJson` tool turned the `.properties` into JSON, and the result was frozen as source (2026-11-22). The loaders that read them, `DefaultFurnitureCatalog`, `DefaultTexturesCatalog`, `DefaultPatternTexture` and `DefaultUserPreferences`, are a hand port to TypeScript (plan 4). |
| **Where it lives** | `sh3djs/resources/` (`localization.json` and 21 language files, `Default*Catalog*.json`, 93 model zips in `models/`, textures, icons, cursors, patterns); `sh3djs/src/Default*.ts`. |
| **How it is checked** | The resources are byte-identical to the last Java-built output (checked once; `bin/check-build` keeps the copy in `dist/` equal to the sources). The loaders are compared with what Java's `DefaultFurnitureCatalog` and `DefaultTexturesCatalog` read, printed by OpenJDK 21, one line per piece, in several locales (`tests/unit/fixtures/page/default-catalogs/`). Localised HTML is measured in [`PAGE-WAVE.md`](PAGE-WAVE.md). |
| **Licence** | Models and textures: GNU GPL / CC-BY, (c) Space Mushrooms, as the catalogue entries say. |

## 13. The Poly Haven models

| | |
|---|---|
| **Origin** | [Poly Haven](https://polyhaven.com/) models, CC0 ([licence](https://polyhaven.com/license)), by the artists each catalogue entry names. |
| **How it was converted** | 521 models were converted outside this repository to zipped OBJ models (at most 50 000 triangles and 3 MB each) with icons. This repository holds the output and the tool that checks it. |
| **Where it lives** | `assets/polyhaven/` (`PolyHavenCatalog.json`, `models/<id>.zip`, `icons/<id>.png`; about 297 MB); `bin/lib/vegetation-catalog.mjs` writes it; `bin/dev-serve` serves it. |
| **How it is checked** | `tests/unit/vegetation-catalog.test.mjs` checks the committed folder: 521 pieces, no id twice, every file there, and the 24 ids of the vegetation list under their category. |
| **Licence** | CC0 (`licenses/polyhaven/README`). |

## 14. The page toolkit and the dialogs

| | |
|---|---|
| **Origin** | Upstream's page code: `toolkit.js` (`JSComponent` and the other components, by Renaud Pawlak and Emmanuel Puybaret), `JSViewFactory.js` (the dialogs and wizards), `HomePane.js`, `PlanComponent.js` (the 2D plan), `HomeComponent3D.js`, the furniture list and catalogue panels, and `SweetHome3DJSApplication.js`. |
| **How it was converted** | Page-code wave plan 6 (2026-12-24 to 2026-12-25) converted the toolkit and the small components built on it to strict TypeScript in `sh3djs/src/ui/`: the dialog toolkit (`JSComponent`, `JSDialog`, `JSWizardDialog`, `JSPopupMenu`, `JSComboBox`), the colour and texture pickers, the model preview, the furniture materials dialog, the furniture catalogue list and the furniture table. Each decides in a logic half with no DOM (`*Model.ts`, tested to 100 %) and draws in a DOM half; the dialogs are page `<template>` elements filled by `Dom` and `Templates` (no `innerHTML`), and the questions and messages of the converted files are in-page dialogs, never `alert()`. Plan 7 (from 2026-12-27) converted the 2D plan: `PlanComponent.ts`, `PlanInput.ts`, `PlanKeys.ts`, `PlanShapes.ts`, `PlanIcons.ts`, `TouchOverlay.ts`, `Gestures.ts` and `Object3DBranchFactory.ts`, and the 3D view: `HomeComponent3D.ts`, `HomeObjects3D.ts`, `HomeExtent.ts` and the five `View3D*.ts`, and the home's pane: `HomePane.ts`, `HomeActions.ts`, `HomeMenus.ts`, `HomeMenuBar.ts`, `HomeToolBar.ts`, `HomeLayout.ts`, `HomeDialogs.ts` and the small classes they use, and the dialogs and wizards: `JSViewFactory.ts`, one `*Dialog.ts` or `*Panel.ts` each, and `FormControls.ts`, and last the application: `SweetHome3DJSApplication.ts`, `LocalFileHomeController.ts`, `FileDialogs.ts` and `EditorBootstrap.ts`. Upstream's headers are kept. `ShapeTools`, `LengthUnit`, `ResourceBundleTools` and `ResourceAction` were converted earlier. The page runs under a Content-Security-Policy with no inline script or style; a test fails on any violation. |
| **Where it lives** | `sh3djs/src/ui/` (102 files) and `sh3djs/src/*.ts`; the page is `page/index.html` with `page/main.js`. |
| **How it is checked** | The browser suite drives every control and dialog: [`UI-INVENTORY.md`](UI-INVENTORY.md) lists each control with its test (73 tests), and the converted dialogs have `tests/unit/page/` suites for both halves ([`TESTING.md`](TESTING.md), "The backend mock and the page code's suites"). Measured coverage: [`PAGE-WAVE.md`](PAGE-WAVE.md). |

## 15. The import furniture wizard

| | |
|---|---|
| **Origin** | Java's `ImportedFurnitureWizardController` (converted in the viewcontroller wave) and the behaviour of `ImportedFurnitureWizardStepsPanel` and `FileContentManager` of Sweet Home 3D 7.5. |
| **How it was converted** | The controller is the converted core class. The views and the parts Java does with files on disk are new: the browser reads the chosen files, an OBJ with its MTL and images is zipped in the page, and the piece is kept across reloads. |
| **Where it lives** | `sh3djs/src/view/ImportedFurniture.ts` (the parts with no DOM), the wizard's panel `sh3djs/src/ui/ImportedFurniturePanel.ts` with `ModelFiles.ts`, `ModelStills.ts` and `ModelTurnButtons.ts`. |
| **How it is checked** | Against the controller's Java behaviour and the design; `import-furniture*.spec.ts` e2e specs. Departures from Java are listed in [`FORK.md`](FORK.md), "Import furniture wizard". |

## 16. The look and the menu bar

| | |
|---|---|
| **Origin** | New. The look is "Weatherglass", the owner's choice from mockups; the menu bar follows the menus of desktop Sweet Home 3D (File, Edit, Furniture, Plan, 3D view, Help). |
| **How it was converted** | New. The look is a set of `--wg-*` variables on `:root` that the existing CSS rules read; no layout, icon or control changed. The menu bar is built from the same action objects as the toolbar, with keyboard and ARIA support; `MenuMode.ts` keeps the Modern or Legacy choice in the browser. |
| **Where it lives** | `sh3djs/lib/sweethome3djs.css`, `sh3djs/lib/lighting-bar.css`, `page/editor.css`; `sh3djs/src/MenuMode.ts`; the menu code in `sh3djs/src/ui/HomeMenus.ts`, `HomeMenuBar.ts` and `JSPopupMenu.ts`. |
| **How it is checked** | The 73 inventory tests pass unedited, except four edits for four defects; `ui-look*.spec.ts` read the computed look and `ui-menubar*.spec.ts` check every menu and item. |
| **Design** | [`weatherglass`](superpowers/specs/2026-12-23-weatherglass-design.md), [`menu bar`](superpowers/specs/2026-12-23-menu-bar-design.md). |

## 17. The build

| | |
|---|---|
| **Origin** | Upstream built with Ant, a JDK and JSweet. This is new. |
| **How it was converted** | New. `bin/build` runs [TypeScript](https://www.typescriptlang.org/) 5.9.3 on each project (`sh3djs/tsconfig.*.json`: bridges, zip, graphics2d, recorder, triangulator, logic, view, three), then [esbuild](https://esbuild.github.io/) 0.25.12 minifies and concatenates (`bin/lib/build-dist.mjs`). Output is byte-reproducible. `build-dist.mjs` also refuses a bundle whose part reads at load a global that a later part defines. |
| **Where it lives** | `bin/build`, `bin/check-build`, `bin/dev-serve`, `bin/lib/`; output in `sh3djs/dist/`. |
| **How it is checked** | `bin/check-build` rebuilds on a clean copy and fails if the committed `dist/` differs, runs the unit suites, the typing ratchet, the strict check, and the Java-name scanners. Pins are exact (`package.json`, `package-lock.json`). [`INSTALL.md`](INSTALL.md), [`TYPING.md`](TYPING.md). |

## 18. The test suites

| | |
|---|---|
| **Origin** | New, with [Node.js](https://nodejs.org/api/test.html)'s `node:test`, [c8](https://github.com/bcoe/c8) for coverage and [Playwright](https://playwright.dev/) with Chromium for the browser. Expected values come from the Java at `bb90e71`, OpenJDK 21 and Java 3D 1.6.2 programs, upstream's JUnit tests, or the references of each section. |
| **Where it lives** | `tests/unit/` (`core/`, `page/`, `support/`, `fixtures/`, `upstream-junit/`) and `tests/e2e/` (62 spec files; 4 processes, each spec under 20 s). |
| **How it is checked** | A fixture's `#` lines hold the program that made it, so it can be remade. No test is weakened to pass; no retries, skips or sleeps in e2e. The coverage of each file is recorded exactly, and a change that lowers it fails. [`TESTING.md`](TESTING.md). |

## Inspirations and references

| Source | Link | What it was used for |
|---|---|---|
| Sweet Home 3D 7.5 (Java) | <https://www.sweethome3d.com/> | The core, the base of every test. |
| Sweet Home 3D JS 7.5.2 | <https://sourceforge.net/projects/sweethome3d/files/SweetHome3DJS-source/> | The page code, loaders, scene graph, recorder; the fork's base. |
| JSweet 3.2.0 | <https://github.com/cincheo/jsweet> | The one-time conversion of the core. |
| OpenJDK | <https://openjdk.org/>, <https://github.com/openjdk/jdk> | `java.awt.geom`, `BasicStroke` and Pisces, `java.math.BigDecimal`, `javax.swing.undo`, `java.util.zip`, the SAX parser: sources and reference output. |
| Java 3D | <https://github.com/hharrison/java3d-core> | The triangulator and the scene-graph oracle (1.6.2). |
| Three.js | <https://threejs.org/> | The 3D drawing, lighting and shadows. |
| Poly Haven | <https://polyhaven.com/> | Ground textures; the 521 models. |
| NOAA solar calculator | <https://gml.noaa.gov/grad/solcalc/> | The reference for the sun. |
| Jean Meeus, *Astronomical Algorithms* (Willmann-Bell) | bibliographic reference | The sun's hour angle, sidereal time and refraction; worked examples that pin the moon. |
| The Astronomical Almanac, U.S. Naval Observatory | <https://aa.usno.navy.mil/data/MoonPhases> | The moon's formulas and its phase times. |
| JSZip | <https://stuk.github.io/jszip/> | The library the zip code replaces. |
| zlib (`puff`) | <https://github.com/madler/zlib/blob/master/contrib/puff/puff.c> | How long Huffman codes are walked. |
| RFC 1951 | <https://datatracker.ietf.org/doc/html/rfc1951> | The deflate format. |
| glMatrix 2.3.2 | <https://glmatrix.net/> | The vector maths and the reference it is compared with. |
| big.js | <https://github.com/MikeMcl/big.js/> | The library the decimal numbers replace. |
| jsXmlSaxParser | <http://debeissat.nicolas.free.fr/sax.php> | The library the XML reader replaces. |
| Apache Batik | <https://xmlgraphics.apache.org/batik/> | The SVG path grammar. |
| TypeScript, esbuild | <https://www.typescriptlang.org/>, <https://esbuild.github.io/> | The build. |
| Node.js test runner, c8, Playwright | <https://nodejs.org/api/test.html>, <https://github.com/bcoe/c8>, <https://playwright.dev/> | The test suites. |
| Claude Code (Anthropic) | <https://claude.com/claude-code> | Wrote most of the conversion, tests and features. |

The licence of each source is in `licenses/`; the README's Credits section is the short form of this list.
