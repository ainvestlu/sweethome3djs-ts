# History

What was done to this project, in order, and why. Every step names the design (`docs/superpowers/specs/`) and the plan
(`docs/superpowers/plans/`) that drove it, and the document that records it. Dates are from git (`git log --merges main`).

For where each part came from and how it was converted, read [`COMPONENTS.md`](COMPONENTS.md). For every defect found and fixed on the way,
read [`FORK.md`](FORK.md). The project is standalone: the editor has no link to any other application.

| # | Step | Dates |
|---|---|---|
| 1 | The fork and the first build | 2026-11-20 |
| 2 | The core converted from Java to TypeScript | 2026-11-22 |
| 3 | The Node-only build, and Java and Ant removed | 2026-11-22 |
| 4 | Core unit tests against the Java | 2026-11-22 on |
| 5 | The model, io and viewcontroller waves | 2026-11-23 to 2026-12-07 |
| 6 | The audit | 2026-12-07 to 2026-12-08 |
| 7 | The libraries waves | 2026-12-12 to 2026-12-13 |
| 8 | The frozen resources and assets | 2026-11-22 on |
| 9 | The page-code wave, plans 1 to 6 | 2026-12-13 to 2026-12-25 |
| 10 | The 3D drawing on Three.js | 2026-12-17 to 2026-12-21 |
| 11 | The lighting | 2026-12-21 to 2026-12-24 |
| 12 | Ground textures and the garden catalogue | 2026-12-21 to 2026-12-22 |
| 13 | The generated vegetation | 2026-12-22 |
| 14 | The Poly Haven models | 2026-12-22 |
| 15 | The import furniture wizard | 2026-12-22 |
| 16 | The interface inventory | 2026-12-22 to 2026-12-23 |
| 17 | The Weatherglass look | 2026-12-23 |
| 18 | The menu bar | 2026-12-23 |
| 19 | The credits and the licence | 2026-12-24 to 2026-12-25 |

## 1. The fork and the first build (2026-11-20)

**Why.** The aim was a home-design editor that can be changed freely, not a new 3D engine. Sweet Home 3D JS already runs in a browser.
**Approach.** One fork, no upstream tracking. Commit 2 imports Sweet Home 3D 7.5 (Java) and Sweet Home 3D JS 7.5.2 verbatim, with their
sha256 sums, so every later change is a diff against a known base. The next commits cut what a standalone editor does not need (the JSP
server mode and its tools), build with esbuild instead of the YUI Compressor, make the zip output stable, and add a localhost-only dev
harness (`dev/`, `bin/dev-serve`) with a first browser suite.
**What came out.** An editor built from source and checked by 9 browser tests. At this point Java, Ant and JSweet were still needed to build.
**Read:** [design](superpowers/specs/2026-11-20-render-fork-design.md), [plan](superpowers/plans/2026-11-20-render-fork-build.md),
[FORK.md](FORK.md) ("Sources", "Fork edits"), [INSTALL.md](INSTALL.md), [FEATURES.md](FEATURES.md), [FEASIBILITY.md](FEASIBILITY.md).

## 2. The core converted from Java to TypeScript (2026-11-22)

**Why.** The editor's core (model, file formats, controllers) existed only as Java, which JSweet converted to JavaScript at every build.
That output could not be edited. The core had to become source we own.
**Approach.** JSweet 3.2.0 ran one last time and its TypeScript output was kept. A one-off script split that single 72 617-line file into 111
files, one per Java class, in the folders of the Java packages (`model/`, `viewcontroller/`, `io/`). Two proofs were run: the split files
joined back give the original byte for byte, and the build output is identical to the old one once comments are removed.
**What came out.** `sh3djs/src/core/`: TypeScript, loose (non-strict, full of `any`), that behaves exactly as before. Each file carries the
upstream GPL header and a dated modification notice.
**Read:** [spec "Phase A"](superpowers/specs/2026-11-22-remove-java-design.md), [plan](superpowers/plans/2026-11-22-remove-java.md),
[FORK.md "Conversion to TypeScript"](FORK.md).

## 3. The Node-only build, and Java and Ant removed (2026-11-22)

**Why.** With the core in TypeScript, nothing needed a JDK, Ant or JSweet any more.
**Approach.** `bin/build` now runs `tsc` and esbuild only, with no network. The files Ant's `PropertiesToJson` had produced (catalogues and
translations) were frozen as JSON source (step 8). The three libraries JSweet had supplied were committed as vendored scripts for the moment.
Then the Java sources, JSweet, Ant and the JDK provisioning were deleted (git history keeps them). The compiler moved from TypeScript 3.7.4
to 5.9.3, with 30 errors fixed by the smallest edit each, and a typing ratchet was added: the count of `any` is recorded and may only fall.
**What came out.** A build that needs Node only, whose output `sh3djs/dist/` is committed and checked against the sources by `bin/check-build`.
**Read:** [spec](superpowers/specs/2026-11-22-remove-java-design.md), [plan](superpowers/plans/2026-11-22-remove-java.md),
[FORK.md](FORK.md) ("Removed with Java", "Node build, frozen resources, vendored libraries", "TypeScript 5.9.3"), [TYPING.md](TYPING.md),
[INSTALL.md](INSTALL.md).

## 4. Core unit tests against the Java (2026-11-22 on)

**Why.** A refactor needs a safety net, and a conversion tool can leave wrong code that no one has run.
**Approach.** Unit tests (`node:test`, with a per-file coverage record) take their expected values from the Java the core came from: its
source at commit bb90e71, its own JUnit tests (28 files upstream; the portable ones are ported with the scenarios and values unchanged), or
the output of Java programs run once under OpenJDK 21 and kept as fixtures. A signature audit lists every Java signature, what JSweet did
with it, and every live call checked against the TypeScript. Defects found are fixed minimally and numbered.
**What came out.** The first defects of the conversion, fixed (a door import that threw, a lost video aspect ratio, enum fallbacks). The
tests, the record and the audit are the net the later steps used.
**Read:** [spec](superpowers/specs/2026-11-22-core-unit-tests-design.md), [plan](superpowers/plans/2026-11-22-core-unit-tests.md),
[TESTING.md](TESTING.md), [AUDIT.md](AUDIT.md), [FORK.md "Upstream JUnit tests"](FORK.md).

## 5. The model, io and viewcontroller waves (2026-11-23 to 2026-12-07)

**Why.** Typed in name only, the core still held about 4 000 `any`. The goal was strict TypeScript, no `any`, file by file.
**Approach.** Each class went through three stages: covered by tests, leftovers removed from the source, rewritten strict and added to the
strict list. Plans were cut in batches:
- Model, 62 files, four plans (2026-11-23 to 2026-11-27).
- io, 4 files, plus Java's float formatting in saved homes (2026-11-30 to 2026-12-01).
- Viewcontroller, 45 files, four plans (2026-12-02 to 2026-12-07).

A golden round trip proves that a home saves to the same XML bytes as before each rewrite.
**What came out.** All 111 core files strict, `any` count 0, and several hundred numbered defects fixed (the exact range is in FORK.md).
**Read:** plans [model 1](superpowers/plans/2026-11-23-model-refactor-batch1.md), [2](superpowers/plans/2026-11-25-model-refactor-batch2.md),
[3](superpowers/plans/2026-11-26-model-refactor-batch3.md), [4](superpowers/plans/2026-11-27-model-refactor-batch4.md),
[io](superpowers/plans/2026-11-27-io-refactor.md), viewcontroller [1](superpowers/plans/2026-12-02-viewcontroller-batch1.md),
[2](superpowers/plans/2026-12-03-viewcontroller-batch2.md), [3](superpowers/plans/2026-12-03-viewcontroller-batch3.md),
[4](superpowers/plans/2026-12-04-viewcontroller-batch4.md); [spec](superpowers/specs/2026-11-23-model-refactor-design.md);
[REFACTOR.md](REFACTOR.md), [TYPING.md](TYPING.md), [TESTING.md "The golden round trip"](TESTING.md).

## 6. The audit (2026-12-07 to 2026-12-08)

**Why.** Nobody had yet read the 62 000 lines of the core as one program, and the earlier waves had left a list of carried items.
**Approach.** Six tasks: correct the stale figures, sweep the model's float arithmetic, clean the bridges and test debts, restyle `model/` and
`io/`, then an independent review of the whole core by three reviewers, with fix batches and re-reviews.
**What came out.** A core with no `any` and `tsc --strict` clean on the logic project, and the carried items closed.
**Read:** [plan](superpowers/plans/2026-12-07-audit-pass.md), [REFACTOR.md "The audit pass"](REFACTOR.md).

## 7. The libraries waves (2026-12-12 to 2026-12-13)

**Why.** The page still shipped old scripts it did not own: JSZip 2.x, big.js, glMatrix, jsXmlSaxParser, and three JSweet conversions
(geometry, undo, SVG paths). The owner's rule was that every library is ours.
**Approach.** Each library was replaced by our own strict TypeScript in `sh3djs/src/core/lib/`, tested bit for bit against an outside
reference (OpenJDK 21 output, `node:zlib`, the old script itself). Plan 1: undo, XML, zip, decimal, vector maths, SVG paths. Plan 2: the
`java.awt.geom` classes and `BasicStroke` with its Pisces stroker, ported from OpenJDK. Plan 1 also closed an external-entity hole in the XML
reader.
**What came out.** No vendored script left. Limits the old libraries lacked (zip size and entry limits, no DTD) are stated in FORK.md.
**Read:** [design](superpowers/specs/2026-12-12-editor-conversion-design.md), plans [1](superpowers/plans/2026-12-12-libraries-wave-plan-1.md)
and [2](superpowers/plans/2026-12-13-libraries-wave-plan-2.md), [FORK.md "Our own libraries"](FORK.md), [TESTING.md "Libraries"](TESTING.md).

## 8. The frozen resources and assets (from 2026-11-22)

**Why.** Upstream generated its catalogues and translations at build time with a Java tool. With Java gone, the generated files had to
become source.
**Approach.**
- `.properties` translations and default catalogues became JSON, by upstream's own tool, run once: `localization.json` plus 21 language
  files, `DefaultFurnitureCatalog*.json` and `DefaultTexturesCatalog*.json`.
- The 93 furniture model zips (written with fixed entry order and times), textures, icons, cursors and patterns were taken as they were.
- The result, 460 files in `sh3djs/resources/`, is byte-identical to the last Java-built output.
- Later steps add to the folder: the natural ground textures, the garden catalogue and the vegetation list (steps 12 to 14).

**What came out.** `sh3djs/resources/`, committed as source, copied into `dist/lib/resources/` by the build.
**Read:** [FORK.md "Node build, frozen resources, vendored libraries"](FORK.md), [INSTALL.md](INSTALL.md).

## 9. The page-code wave, plans 1 to 6 (2026-12-13 to 2026-12-25)

**Why.** The page (dialogs, panes, loaders, 3D scene) was 45 upstream JavaScript files, outside the strict TypeScript of the core.
**Approach.** Leaves first, one plan at a time, each in its own TypeScript project, each file strict from its first commit, each with
Java-derived tests:

| Plan | What | Dates |
|---|---|---|
| [1](superpowers/plans/2026-12-13-page-code-wave-plan-1.md) | the logic project (`ShapeTools`), gates for page TypeScript, a dev page without inline script or style | 12-13 |
| [2](superpowers/plans/2026-12-14-page-code-wave-plan-2.md) | the `java`, `javax` and `sun` namespaces removed: library classes are plain globals | 12-14 |
| [3](superpowers/plans/2026-12-14-page-code-wave-plan-3.md) | `core.js` (the Java-style helpers) became the strict bridges project with plain names; `LengthUnit` | 12-14 |
| [3b](superpowers/plans/2026-12-14-page-code-wave-plan-3b.md) | `URLContent`, `CoreTools`, `graphics2d`, `ResourceAction`, `TextureManager` | 12-14 |
| [3c](superpowers/plans/2026-12-14-page-code-wave-plan-3c.md) | the `Triangulator`, checked against Java 3D 1.6.2 | 12-14 |
| [4](superpowers/plans/2026-12-14-page-code-wave-plan-4.md) | save, open and configure: catalogues, preferences, `HomeRecorder` and the save worker | 12-14 to 12-15 |
| [5](superpowers/plans/2026-12-15-page-code-wave-plan-5.md) | the 3D scene graph, the OBJ, 3DS and COLLADA loaders, `ModelManager`, the 3D builders, checked against a Java 3D scene oracle and pictures | 12-15 to 12-17 |
| [6](superpowers/plans/2026-12-24-page-code-wave-plan-6.md) | the editor on a backend contract (a localhost mock replaces upstream's PHP scripts), the dialog toolkit, pickers, model preview, materials dialog, furniture catalogue list and table | 12-24 to 12-25 |

**What came out.** The 3D scene, the loaders, saving and opening are strict TypeScript, and since plan 6 (2026-12-24 to 2026-12-25) so are the dialog toolkit, the colour and
texture pickers, the model preview, the furniture materials dialog, the furniture catalogue list and the furniture table, each as a logic half and a DOM half. Plan 6 also made the editor
speak a backend contract (designs saved, opened, locked, recovered and promoted through it, a banner for a read-only design, a lost lock or an ended login), answered on localhost by a
mock that replaced upstream's PHP scripts and `IncrementalHomeRecorder.js`, and fixed defects 857 to 869 (markup in names parsed as HTML, a failed texture image that blocked the 3D
view's loading, a closed tab that lost its last minute of work). Its measures: page `.js` files 13 to 5 (28 013 to 19 680 lines), `innerHTML`-family uses 64 to 24, 328 e2e tests in
81 files. Five page files are still JavaScript (`sh3djs/src/*.js`): `HomeComponent3D`, `HomePane`, `JSViewFactory`, `PlanComponent` and `SweetHome3DJSApplication`; plan 7 converts them.
**Read:** [design, section 8](superpowers/specs/2026-12-12-editor-conversion-design.md), [PAGE-WAVE.md](PAGE-WAVE.md) (measurements),
[REFACTOR.md](REFACTOR.md) ("The page-code wave, plan 1" to "plan 6"), [TESTING.md](TESTING.md).

## 10. The 3D drawing on Three.js (2026-12-17 to 2026-12-21)

**Why.** Upstream's 3D drawing was 1 626 lines of hand-written WebGL 1. Three.js is maintained, supports shadows and physically based
materials, and would carry the lighting work.
**Approach.** `HTMLCanvas3D` was rewritten as strict TypeScript on Three.js 0.187 (WebGL 2) with the same public methods, so the scene
graph, loaders and builders did not change. Before anything moved, pictures and pick answers of the old drawing were recorded as the
reference; the new drawing was held to them, and each difference became a numbered fix or a stated change.
**What came out.** `sh3djs/src/three/` (`HTMLCanvas3D`, `ThreeScene`, `ThreeMaterials`, `ThreeTextures`), and `three.min.js` built from the
exact npm package.
**Read:** [plan](superpowers/plans/2026-12-17-three-drawing.md), [REFACTOR.md "The 3D drawing on Three.js"](REFACTOR.md),
[FORK.md "Sources"](FORK.md), [TESTING.md](TESTING.md).

## 11. The lighting (2026-12-21 to 2026-12-24)

**Why.** A home editor that shows the sun should show the real one: the right place, day and hour, with shadows.
**Approach.** New code, written to a design, not converted. The sun follows Java's model formulas, later corrected to Meeus's hour angle
and pinned to NOAA's solar calculator (merged 2026-12-24: at most 0.010 degree off in elevation and 0.026 in azimuth over 1 728 cases). The moon uses the Astronomical Almanac's low-precision
formulas, checked against Meeus's worked examples and the U.S. Naval Observatory's phase times. The stars are drawn in the sky shader. Sun
and moon cast shadow maps; lamps become lights limited to their own room; quality levels set the cost; a bar over the view
sets the time and season. Later: ceilings and hidden levels cast shadow (2026-12-24), a brighter indoor light (2026-12-22), and summer and
winter shadow lines on windows (beta, 2026-12-24).
**What came out.** The files named in COMPONENTS.md, sections "The sun, the moon and the stars" and "Shadows and lamps".
**Read:** [design](superpowers/specs/2026-12-21-lighting-design.md), [plan](superpowers/plans/2026-12-21-lighting.md),
[shadow lines design](superpowers/specs/2026-12-23-shadow-lines-design.md), [REFACTOR.md "Lighting"](REFACTOR.md),
[FORK.md "Shadow lines (beta) and the sun readout"](FORK.md), [TESTING.md "The lighting's tests"](TESTING.md).

## 12. Ground textures and the garden catalogue (2026-12-21 to 2026-12-22)

**Why.** A lit 3D view needs a ground that looks like ground, and a garden to put on it.
**Approach.** Five Poly Haven ground textures (grass, gravel, soil, paving, decking) were resized once and committed with their normal and
roughness maps; a new home gets Grass. A garden catalogue holds a hedge made in the repository. Trees, shrubs and plants come from the Poly
Haven models (step 14).
**Read:** [design, "natural ground" and section 10](superpowers/specs/2026-12-21-lighting-design.md), [FORK.md "Sources"](FORK.md) (Poly
Haven), [INSTALL.md "Garden models"](INSTALL.md), [`licenses/polyhaven/README`](../licenses/polyhaven/README).

## 13. The generated vegetation (2026-12-22)

**Why.** A house in an empty field looks wrong, and placing every plant by hand is slow.
**Approach.** New code. Grass tufts, flowers, bushes and trees are generated around the house from a per-home setting (off, sparse,
normal, dense) and a seed, so a home shows the same garden each time. They are drawn instanced in a few draw calls, lit and shadowed like
the rest, never picked, and never part of the plan or the furniture list. After the owner's decision, the default is grass and flowers;
trees and bushes are an option, off by default.
**Read:** [design](superpowers/specs/2026-12-22-vegetation-design.md), [plan](superpowers/plans/2026-12-22-vegetation.md),
[REFACTOR.md "Vegetation"](REFACTOR.md).

## 14. The Poly Haven models (2026-12-22)

**Why.** Real tree and plant models look better than generated ones, and give the import wizard real input.
**Approach.** 521 Poly Haven models, converted outside this repository to zipped OBJ models with icons (each at most 50 000 triangles and
3 MB), are committed in `assets/polyhaven/` as one furniture catalogue. A tool (`bin/lib/vegetation-catalog.mjs`) checks and writes that
folder from the converter's output. The 24 ids of `sh3djs/resources/vegetation-list.json` carry the trees, shrubs and plants categories,
and the high quality level can swap generated trees for them.
**Read:** [INSTALL.md "Garden models"](INSTALL.md), [FORK.md "Sources"](FORK.md), [`licenses/polyhaven/README`](../licenses/polyhaven/README).

## 15. The import furniture wizard (2026-12-22)

**Why.** The Java editor's four-step wizard was missing in the page, and the Poly Haven models needed a way in.
**Approach.** The converted `ImportedFurnitureWizardController` already existed; the work was its views and the page parts Java does with
files on disk. The browser reads the files the user chooses (OBJ, DAE, KMZ, 3DS, or a zip), turns the model upright, sizes it, and makes the
icon. The piece goes into the home (with undo) or into the catalogue, and is kept across reloads. Where the page differs from Java on
purpose, FORK.md lists it.
**Read:** [design](superpowers/specs/2026-12-22-import-wizard-design.md), [plan](superpowers/plans/2026-12-22-import-wizard.md),
[REFACTOR.md "Import furniture wizard"](REFACTOR.md), [FORK.md "Import furniture wizard"](FORK.md).

## 16. The interface inventory (2026-12-22 to 2026-12-23)

**Why.** Before restyling, every control of the page had to be listed, so that no restyle could lose one.
**Approach.** Every control and dialog is listed in a document with the test that reaches it (73 browser tests in 16 files). Defects the
listing found are recorded in it.
**Read:** [design](superpowers/specs/2026-12-22-ui-inventory-design.md), [plan](superpowers/plans/2026-12-22-ui-inventory.md),
[UI-INVENTORY.md](UI-INVENTORY.md).

## 17. The Weatherglass look (2026-12-23)

**Why.** The page still looked like the Swing program it came from.
**Approach.** A dark glass look, set by one block of colour, font and radius variables (`--wg-*`) that the existing rules use. No layout
change, no moved control, no new icon. The 73 inventory tests had to pass unedited, except four edits for four defects the inventory found.
**Read:** [design](superpowers/specs/2026-12-23-weatherglass-design.md), [plan](superpowers/plans/2026-12-23-weatherglass.md),
[REFACTOR.md "Weatherglass"](REFACTOR.md).

## 18. The menu bar (2026-12-23)

**Why.** Desktop Sweet Home 3D has a menu bar; the page offered only a toolbar and right-click menus.
**Approach.** A Modern mode adds a menu bar of six menus (File, Edit, Furniture, Plan, 3D view, Help) over the toolbar, built from the same
action objects, with keyboard support and ARIA roles. Legacy mode keeps the toolbar alone. The choice is in the preferences and remembered
in the browser.
**Read:** [design](superpowers/specs/2026-12-23-menu-bar-design.md), [plan](superpowers/plans/2026-12-23-menu-bar.md),
[UI-INVENTORY.md](UI-INVENTORY.md).

## 19. The credits and the licence (2026-12-24 to 2026-12-25)

**Why.** The project builds on the work of others and must say so, and must not look like the official project.
**Approach.** The README and the About box state that this is an unofficial fork and list what it is built on. The Credits section of the
README is the reference list; "Inspirations and references" in COMPONENTS.md repeats it with what each source was used for.
Since 2026-12-25 the fork's own work is under the GPL v3 or later, with the no-warranty terms written out in the README and the About
box; upstream's files keep their GPL v2 or later.
**Read:** [README.md](../README.md) ("Credits", "Licence and no warranty"), [`licenses/`](../licenses).
