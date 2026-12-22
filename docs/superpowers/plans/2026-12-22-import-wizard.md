# Import furniture: the four-step wizard, into the home and into the catalogue

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Sweet Home 3D's Import furniture wizard in the page (model, rotation, attributes, icon), into the home from the toolbar and
into the catalogue from its popup menu, with Modify for imported catalogue pieces; the new piece is selected after Finish, undoable in
the home, and kept across reloads (home contents and, in server mode, the catalogue).

**Architecture:** The controller is done (`ImportedFurnitureWizardController.ts`, stage 3). The view is page JavaScript in
`JSViewFactory.js`, built like the texture wizard, drawn with `ModelPreviewComponent.js`; its pure parts are a new strict TypeScript
namespace `ImportedFurniture` in the `view` project. One core change: `WizardController.afterViewClosed` / `viewClosed`, the browser form of
Java's blocking `displayView`, which `JSWizardDialog.close` calls. `RecordedUserPreferences` writes and reads modifiable furniture with
Java's `FileUserPreferences` keys and the textures' upload.

**Tech Stack:** TypeScript 5.9.3 (target ES5, strict), page JavaScript, esbuild 0.25.12, node:test, c8 12.0.0, Playwright 1.63.0 with the
installed Chromium, Three.js 0.187.0 (already bundled; nothing new).

**Spec:** `docs/superpowers/specs/2026-12-22-import-wizard-design.md` (committed with this plan; sections cited as §n, rulings IW-A to IW-J).

## Rulings made before the start

The spec's IW-A to IW-J (§10) bind here. The plan adds:

- **IW-K, the e2e spec is serial and shares one page** (`test.describe.configure({ mode: 'serial' })`, one `page` from `beforeAll`, as
  `tests/e2e/computer-files.spec.ts`), so its tests run in the order written and the whole file stays at or under 20 s.
- **IW-L, shared e2e zip helpers:** `zipEntries` and `makeZip` move from `tests/e2e/computer-files.spec.ts` into
  `tests/e2e/support/zip.ts` (exported, unchanged), used by both specs.

## Global Constraints

- The gates of a commit, in order (`docs/TESTING.md`, "The gates of a commit"): `bin/build`; `npm run audit:signatures` (every task: the
  inventory also keys call sites in `sh3djs/src/*.js`); `bin/check-build --write-record` (the one unit run of the commit); `npm run e2e`
  (4 processes, ports 8320-8323). Never port 8080 or 8317. A by-hand dev server uses a port in 8330-8340 only, and is stopped by its pid.
- New TypeScript: `tsc --strict` clean, no `any`, on `sh3djs/strict-files.json` (sorted), 100/100/100 in `tests/unit/core/coverage.json`;
  target ES5 (no `Map` iteration helpers beyond what the view project already uses). No `@ts-ignore`, `@ts-nocheck`; the typing ratchet
  (`sh3djs/typing-debt.json`) never rises.
- Page code: user text (a piece's name, category, creator) is set with `textContent` or `value`, never as HTML; localized labels come from
  the template's `@{...}` keys. No inline script or style; the dev page's Content-Security-Policy does not change.
- No new npm dependency, no new localized string (every label is an existing `ImportedFurnitureWizardStepsPanel.*`, `HomePane.*` or
  `ImportedFurnitureWizardController.*` key).
- Fixtures are made by the tests (IW-J). No file of the owner's asset folder is committed or named in a tracked file; the asset folder is a
  parameter of the by-hand step only.
- `sh3djs/dist` is rebuilt and committed with its sources in each task.
- Commits as AInvest (`git -c user.name="AInvest" -c user.email="197125361+ainvestlu@users.noreply.github.com" commit`), each message
  ending with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`, never amended, never pushed by a worker, on the branch
  `import-wizard`. `.superpowers/` is never committed.
- Defects found are numbered from 852 in `docs/FORK.md` (IW-A).

## Review Focus

1. **A typed name with markup** (`<b>Box</b> & "chair"`): it shows as those characters in the catalogue list, its tooltip and the furniture
   table, and nothing is parsed as HTML. (Task 3, step 1)
2. **Cancel, Escape or the close button after choosing a model**: nothing is added, the catalogue selection is unchanged, no catalogue
   listener is left behind, and the three WebGL contexts of the wizard are released (later wizards still draw). (Task 1, step 1;
   Task 2, step 2, test 2)
3. **A model whose OBJ names its MTL or textures by a sub-folder or Windows path** (`mtllib parts\box.mtl`, `map_Kd tex/wood.png`) chosen as
   loose files: the textures show. A path with `..` or an absolute path is ignored, never written into the archive. (Task 1, step 1)
4. **Keep proportions after a rotation**: turning the model swaps width and depth, and a later width change scales depth and height from
   the turned sizes, not the original ones. (Task 2, step 2, test 1)
5. **A reload while the icon or model upload is still running**: the preferences hold no half key (`furnitureModel#n` absent until its
   upload ends), and the next write uploads again; a piece whose icon or model URL is empty is skipped when read. (Task 4, step 1)

---

### Task 1: The pure parts and the wizard's end

**Files:**
- Create: `sh3djs/src/view/ImportedFurniture.ts`, `tests/unit/page/ImportedFurniture.test.mjs`
- Modify: `sh3djs/tsconfig.view.json` (add `src/view/ImportedFurniture.ts` after `src/view/HomePieceOfFurniture3D.ts`),
  `sh3djs/strict-files.json`, `sh3djs/src/core/viewcontroller/WizardController.ts`,
  `sh3djs/src/core/viewcontroller/FurnitureCatalogController.ts:131-155`, `sh3djs/src/toolkit.js` (`JSWizardDialog`),
  `tests/unit/core/viewcontroller/WizardController.test.mjs`, the `FurnitureCatalogController` suite under `tests/unit/core/viewcontroller/`,
  `tests/unit/core/coverage.json`, `tests/unit/core/java-signatures.json`, `sh3djs/dist/`

**Interfaces — Produces:**

```ts
// sh3djs/src/view/ImportedFurniture.ts (view project), spec §3
namespace ImportedFurniture {
  type FileKind = "model" | "archive" | "material" | "image" | "other";
  interface ChosenFile { readonly name: string; readonly bytes: Uint8Array }
  interface ModelArchive { readonly bytes: Uint8Array; readonly entry: string; readonly name: string } // ZIP, its model entry, the piece name
  type ArchiveError = "format" | "read";                 // format -> modelChoiceFormatError, read -> modelChoiceErrorLabel
  function kindOf(fileName: string): FileKind;
  function presentationName(fileName: string): string;   // FileContentManager.java:503-509 at bb90e71
  function modelEntry(entryNames: string[]): string | null;
  function referencedPaths(text: string, kind: "obj" | "mtl"): string[];
  function modelArchive(files: ChosenFile[], time: Date): ModelArchive | ArchiveError;
  function entryURL(archiveURL: string, entry: string): string;   // "jar:" + archiveURL + "!/" + entry encoded as URLEncoder, %20, "/" kept
  function turn(rotation: number[][], axis: "X" | "Y", degrees: number): number[][]; // rot(axis, degrees) · rotation, entries Math.fround
  function sizeAfterRotation(model: Node3D, oldRotation: number[][], newRotation: number[][],
                             width: number, height: number, depth: number): number[] | null; // [width, height, depth]; null: empty model
  function hasEdgeColorMaterial(model: Node3D): boolean;
  function defaultCategory(catalog: FurnitureCatalog, name: string): FurnitureCategory;
  function iconContent(dataURL: string): BlobURLContent;  // a PNG data URL -> BlobURLContent of type image/png
}
// WizardController (core), spec §5
public afterViewClosed(task: () => void): void;
public viewClosed(): void;   // runs the queued tasks once, in order, then forgets them
```

- [ ] **Step 1: Failing tests.** `tests/unit/page/ImportedFurniture.test.mjs` (header: no Java original except the cited lines; expected
  values from the spec), each a `test(...)`:
  - `kindOf`: `Chair.OBJ`, `a.dae`, `b.3ds` → `model`; `x.zip`, `y.KMZ` → `archive`; `m.mtl` → `material`; `t.png`, `t.JPG`, `t.jpeg`,
    `t.gif`, `t.bmp` → `image`; `readme.txt`, `noext` → `other`.
  - `presentationName`: `box.zip` → `box`; `a.b.obj` → `a.b`; `noext` → `noext`; `.hidden` → `` (Java's `lastIndexOf('.')` = 0).
  - `modelEntry`: `["__MACOSX/._model.obj", "textures/", "._a.obj", "b.dae", "dir/c.OBJ", "d.3ds"]` → `dir/c.OBJ`; `["a.3ds", "b.dae"]` →
    `b.dae`; `["a.3ds"]` → `a.3ds`; `[]` and `["x.txt"]` → `null`.
  - `referencedPaths`: obj `mtllib a.mtl b.mtl\nv 0 0 0\n` → `["a.mtl", "b.mtl"]`; mtl `newmtl m\nmap_Kd -s 1 1 1 tex/w.png\nbump parts\\n.png\nmap_Ka ../up.png\nrefl /abs/r.png\nnorm C:\\x\\n.png\n`
    → `["tex/w.png", "parts/n.png"]` (the last token of the line, backslashes as `/`, `..` and absolute paths dropped); keys `map_Kd`,
    `map_Ka`, `map_Ks`, `map_d`, `map_bump`, `bump`, `norm`, `refl` only.
  - `modelArchive`, loose files (time `new Date(2026, 11, 22)`): `box.obj` (`mtllib parts\box.mtl` + a box), `box.mtl` (`map_Kd tex/wood.png`),
    `wood.png`, `readme.txt` → a ZIP (read back with `ZipArchive.read`) holding exactly `box.obj`, `box.mtl`, `wood.png`, `parts/box.mtl`,
    `tex/wood.png` with the chosen bytes, `entry` `box.obj`, `name` `box`; `readme.txt` is not in it.
  - `modelArchive`, one ZIP (`zipOf` of `tests/unit/support/zip-builder.mjs`, entries `m/chair.obj`, `m/chair.mtl`) named `chair.zip` → the
    same bytes (`===` content), `entry` `m/chair.obj`, `name` `chair`; a ZIP with no model entry → `read`; bytes `PK\x03\x04` + 60 × `0xFF`
    → `read`; `[]`, `[readme.txt]`, `[a.obj, b.obj]`, `[a.zip, b.png]`, `[m.mtl]` → `format`.
  - `entryURL("blob:x", "my chair/a(1)!~'.obj")` → `jar:blob:x!/my%20chair/a%281%29%21%7E%27.obj`.
  - `turn`: `turn(I, "Y", -90)` → `[[f(c), 0, -1], [0, 1, 0], [1, 0, f(c)]]` with `c = Math.cos(-Math.PI / 2)`, `f = Math.fround` (exact
    `assert.deepEqual`); `turn(turn(I, "Y", 90), "X", 90)` → `[[0, 0, 1], [1, 0, 0], [0, 1, 0]]` within 1e-6 (the turn on the left,
    `IFWSP.java:325-331` at bb90e71); four `turn(·, "Y", 90)` → identity within 1e-6; `turn(I, "X", 1)[1][2]` = `Math.fround(-Math.sin(Math.PI / 180))`.
  - `sizeAfterRotation` on a 100 × 50 × 20 box node (x, y, z; parsed from an OBJ string the way `tests/unit/page/OBJLoader.test.mjs`
    builds its scenes): identity → `turn(I, "Y", 90)` at 100, 50, 20 → `[20, 50, 100]` within 1e-3; at 200, 50, 20 (scaled) → `[20, 50, 200]`;
    then back with the old rotation `turn(I,"Y",90)` and new identity at 20, 50, 200 → `[200, 50, 20]`; an empty group → `null`.
  - `hasEdgeColorMaterial`: a node whose material is named `edge_color0` → true; `red` → false.
  - `defaultCategory`: a catalogue holding category `User` → that same object; without it → a new `FurnitureCategory` named `User`, and
    the catalogue's category count unchanged.
  - `iconContent("data:image/png;base64,iVBORw0KGgo=")` → a `BlobURLContent` whose blob has type `image/png` and bytes
    `[0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]` (with the stubs `tests/unit/page/LocalURLContent.test.mjs` uses for blobs).

  Core (`tests/unit/core/viewcontroller/WizardController.test.mjs` and the `FurnitureCatalogController` suite; these are new behaviours,
  tested against spec §5, not Java): `afterViewClosed` tasks run in order at `viewClosed`, once (a second `viewClosed` runs none); with a
  view factory whose wizard view's `displayView` does nothing and which keeps the controller `createWizardView` receives:
  `importFurniture()` then a catalogue `add` from that controller's `finish()` leaves the selection unchanged until `viewClosed()`, after
  which it is `[the new piece]`; `modifySelectedFurniture()` on a modifiable piece then `finish()` then `viewClosed()` selects the new piece
  and not the deleted one; `importFurniture()` then `viewClosed()` (Cancel) leaves the selection unchanged and a later `catalog.add` does
  not change it (no listener left).
- [ ] **Step 2: Run them, see them fail.** `npm test` — the new tests fail (`ImportedFurniture` is not defined, `afterViewClosed` is not a
  function).
- [ ] **Step 3: Implement** `ImportedFurniture.ts` with the interfaces above (`ZipWriter.add(name, bytes, 8)` and `toBytes(time)`;
  `ZipArchive.read` in a `try` for a chosen ZIP; `sizeAfterRotation` as spec §3.2 with `ModelManager.getInstance().getNormalizedTransform`
  and `getSize`, `mat4` from the view project; a `try` around `getSize` returning `null`); `WizardController.afterViewClosed` /
  `viewClosed` (a private `closedTasks: (() => void)[]`); `FurnitureCatalogController.importFurniture()` and `modifySelectedFurniture()`:
  keep the wizard controller in a local, call `displayView`, and pass the two trailing statements to its `afterViewClosed`;
  `JSWizardDialog.prototype.close`: `JSDialog.prototype.close.call(this)`, then `this.controller.viewClosed()` when it is a function.
  Add the file to `tsconfig.view.json` and to `strict-files.json` (sorted).
- [ ] **Step 4: Gates.** `bin/build`; `npm run audit:signatures`; `bin/check-build --write-record` → pass, `ImportedFurniture.ts`,
  `WizardController.ts` and `FurnitureCatalogController.ts` at 100/100/100 in the record; `npm run e2e` → 118 passed.
- [ ] **Step 5: Commit.**

```bash
git add sh3djs tests
git -c user.name="AInvest" -c user.email="197125361+ainvestlu@users.noreply.github.com" commit -m "Import wizard, Task 1: the pure parts (ImportedFurniture) and the wizard's end (WizardController.afterViewClosed, viewClosed; the catalogue import and modify select the new piece when the wizard closes)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 2: The steps view, the toolbar button and the home import

**Files:**
- Modify: `sh3djs/src/JSViewFactory.js:749-751` (`createImportedFurnitureWizardStepsView`), `sh3djs/src/ModelPreviewComponent.js`,
  `sh3djs/src/HomePane.js:1134-1140` (toolbar group), `sh3djs/lib/sweethome3djs.css` (`.imported-furniture-wizard`),
  `tests/e2e/computer-files.spec.ts:158-177`, `bin/lib/run-e2e.mjs` (`SPEC_SECONDS`), `sh3djs/dist/`, `tests/unit/core/java-signatures.json`
- Create: `tests/e2e/import-furniture.spec.ts`, `tests/e2e/support/zip.ts` (IW-L)

**Interfaces — Consumes:** Task 1's `ImportedFurniture` and `afterViewClosed`. **Produces** (page JavaScript):

```js
// ModelPreviewComponent.js, new methods
ModelPreviewComponent.prototype.setModelColor = function(color /* number|null */) {}
ModelPreviewComponent.prototype.setModelFlags = function(modelFlags /* SHOW_BACK_FACE | HIDE_EDGE_COLOR_MATERIAL */) {}
ModelPreviewComponent.prototype.setModelRotationAndSize = function(modelRotation, width, depth, height) {}
ModelPreviewComponent.prototype.setParallelProjection = function(parallel /* boolean */) {}
ModelPreviewComponent.prototype.getSnapshot = function(observer /* (dataURL: string) => void */) {} // once isLoadingCompleted, at most 5000 ms (PlanComponent's wait)
ModelPreviewComponent.prototype.getSnapshotNow = function() {} // the data URL of the picture as drawn now
// the steps view: a JSComponent with getIcon(): Content (ImportedFurnitureWizardStepsView), dispose() registered with afterViewClosed
```

DOM of the steps view (attributes the e2e uses), root `div.imported-furniture-wizard`, one child per step, shown by the controller's
`STEP` (`MODEL`, `ROTATION`, `ATTRIBUTES`, `ICON`):
- `[modelStep]`: `button[modelChoiceButton]`, hidden `input[type=file][modelFile][multiple]` (accept list of spec §3.1),
  `[modelChoiceLabel]`, `[modelChoiceError]` (hidden unless an error), `[previewSlot]`.
- `[rotationStep]`: `button[turnLeft] [turnRight] [turnUp] [turnDown] [defaultOrientation]`, `[previewSlot]`,
  `img[frontView] img[sideView] img[topView]`, `input[type=checkbox][backFaceShown]`, `input[type=checkbox][edgeColorMaterialHidden]`.
- `[attributesStep]`: `input[pieceName]`, `input[type=checkbox][addToCatalog]` (home import only), `input[category]` with a `datalist`
  of the catalogue's category names, `input[creator]`, `span[width] span[depth] span[height] span[elevation]` (JSSpinners),
  `input[type=checkbox][keepProportions] [movable] [doorOrWindow] [staircase]`, `[colorButton]`, `button[clearColor]`, `[previewSlot]`.
- `[iconStep]`: `canvas[iconPreview]` 128 × 128 CSS pixels.

- [ ] **Step 1: The toolbar test first.** In `computer-files.spec.ts` the first 9 ids end `..., 'toolbar-button-IMPORT_TEXTURE',
  'toolbar-button-IMPORT_FURNITURE', 'toolbar-button-EXPORT_TO_CSV'` and the titles of `slice(4, 9)` end `'Import texture',
  'Import furniture', 'Export to CSV format'`. Move `zipEntries` and `makeZip` to `tests/e2e/support/zip.ts`.
- [ ] **Step 2: The failing e2e, tests 1 and 2** of `tests/e2e/import-furniture.spec.ts` (header: what it proves, against spec §8; IW-K;
  `attachGuards`; fixtures built in the file: `BOX_OBJ`, a 100 × 50 × 20 cm box with `usemtl red`, 8 vertices, 12 triangles; `BOX_MTL`
  `newmtl red\nKd 0.8 0.1 0.1\n`; `boxZip()` = `makeZip([box.obj, box.mtl])`; `EMPTY_OBJ` `# no geometry\n`; `BROKEN_ZIP` `PK\x03\x04` +
  60 × `0xFF`):
  1. "Import furniture from the toolbar: the four steps, Finish, the piece is in the home with its name and size, selected; undo removes
     it": click `#toolbar-button-IMPORT_FURNITURE`; `.wizard-next-button` disabled; file chooser from `[modelChoiceButton]` with
     `box.obj` (the bare OBJ); Next enabled (poll); Next; click `[turnLeft]`; Next; the width input reads `20` and depth `100`; set name
     `Box fixture`, width `40` with `[keepProportions]` ticked → depth input `200`, height `100`; Next; Finish. Then
     `getFurniture().length` 1, name `Box fixture`, width/depth/height 40/200/100 (within 1e-3), `getSelectedItems()` is that piece,
     model URL starts with `jar:blob:`, icon URL with `blob:`; `#toolbar-button-UNDO` → 0 pieces and an empty selection.
  2. "Cancel and Escape add nothing and release the wizard": open, choose `box.obj`, Cancel → 0 pieces, no `.wizard-dialog` left (poll);
     open again, choose, press Escape → same; then six more open-choose-Cancel rounds (18 WebGL contexts if none were released, above
     Chromium's 16): no console message contains `Too many active WebGL contexts`, and the last wizard's model loads (Next enabled)
     (Review Focus 2).
- [ ] **Step 3: Run it, see it fail.** `npm run e2e -- tests/e2e/import-furniture.spec.ts tests/e2e/computer-files.spec.ts` (one process,
  port 8320) → fails: no `#toolbar-button-IMPORT_FURNITURE`.
- [ ] **Step 4: Implement** the view per spec §3: `createImportedFurnitureWizardStepsView` (texture wizard style; `controller` STEP
  listener shows one step; the controller's values written by the inputs and listened back; JSSpinner models from
  `preferences.getLengthUnit()` with the minimum and maximum of §3.3; category: the typed name's category from the catalogue, else
  `new FurnitureCategory(name)`); three preview components (IW-C, IW-D): the live one (`new ModelPreviewComponent(canvas, true, false)`),
  moved by `appendChild` into the current step's `[previewSlot]`, `startRotationAnimation` on the model step only; a detached 128 × 128
  canvas component with `setParallelProjection(true)` and the three yaw/pitch pairs of §3.2 drawing the `img` views by `getSnapshot`
  after each `MODEL_ROTATION`, `BACK_FACE_SHOWN` or `EDGE_COLOR_MATERIAL_HIDDEN` change; the icon component on `canvas[iconPreview]`
  (`new ModelPreviewComponent(canvas, true, false)`, its yaw, pitch and scale set from the controller on entering the step, written back
  on `pointerup`, `wheel` and in `getIcon()`). Model reading: `ImportedFurniture.modelArchive` → `new BlobURLContent(blob)` →
  `URLContent.fromURL(ImportedFurniture.entryURL(...))` → `ModelManager.getInstance().loadModel(content, false, observer)`;
  `modelUpdated`: `getSize` checked (finite, > 0), the defaults of spec §3.5 (`setModelSize` = the ZIP byte length), `setModel(content)`;
  `modelError` or an `ArchiveError`: `controller.setModel(null)` and the error text. The turn buttons: `ImportedFurniture.turn` then
  `controller.setModelRotation`, the size from `sizeAfterRotation` (on the controller's current width, height, depth), Shift = 1°, auto
  repeat with Shift (250 ms, then every 40 ms, stopped on `pointerup`/`pointerleave`), the angle in the button's `title` (`%d°`).
  `getIcon()` returns `ImportedFurniture.iconContent(iconPreview.getSnapshotNow())`. `dispose` registered with
  `controller.afterViewClosed`. Toolbar: `this.addActionToToolBar(HomeView.ActionType.IMPORT_FURNITURE, toolBar)` after `IMPORT_TEXTURE`.
  CSS: the step layout only (previews 256 × 256 CSS pixels for the live one, 96 × 96 for the three views, `#E5E5E5` background).
  `SPEC_SECONDS['import-furniture.spec.ts']`: the measured seconds, rounded up.
- [ ] **Step 5: Run it, see it pass.** The same command → both specs pass.
- [ ] **Step 6: Gates.** `bin/build`; `npm run audit:signatures`; `bin/check-build --write-record`; `npm run e2e` → 120 passed in 21 files.
- [ ] **Step 7: Commit** (`git add sh3djs tests bin`), message `Import wizard, Task 2: the four steps view, the toolbar button, the home import with undo` + the Co-Authored-By line.

### Task 3: The catalogue: import, modify, selection, text

**Files:**
- Modify: `sh3djs/src/HomePane.js:476-487` (page-only actions) and `:1214-1221` (catalogue popup), `sh3djs/src/FurnitureCatalogListPanel.js`
  (`:335`, `:344`, the tooltip at `:499-500` and the creator line, a selection listener), `tests/e2e/import-furniture.spec.ts`,
  `bin/lib/run-e2e.mjs`, `docs/FORK.md` (defects 852, 853), `sh3djs/dist/`, `tests/unit/core/java-signatures.json`

**Interfaces — Consumes:** Task 2's view; `FurnitureCatalogController.importFurniture()`, `modifySelectedFurniture()`,
`addSelectionListener(listener)`, `getSelectedFurniture()`. **Produces:** the actions `IMPORT_FURNITURE_TO_CATALOG` and
`MODIFY_CATALOG_FURNITURE` in `HomePane`'s action map (spec §4, IW-F).

- [ ] **Step 1: The failing e2e, tests 3 and 4:**
  3. "Import furniture into the catalogue from its popup menu: a door or window, selected after Finish; Modify renames it; Cancel keeps
     the selection": right click on the catalogue (`#furniture-catalog`), the `.popup-menu .item` with text `Import furniture...`; choose
     `box.zip` (`boxZip()`); Next ×2; name `<b>Box</b> & "door"`, category `Imports` (new), `[doorOrWindow]` ticked (`[movable]` becomes
     unticked and disabled); Next; Finish. Then the catalogue has category `Imports` with that piece, `isDoorOrWindow()` true,
     `getFurnitureCatalogController().getSelectedFurniture()` names `[<b>Box</b> & "door"]`, the `.furniture.selected .furniture-label`
     `textContent` is exactly `<b>Box</b> & "door"` and holds no `b` element (Review Focus 1); the hover tooltip's text holds the name as
     typed. Right click → `Modify...`: the model step shows the change button, the name field holds the name; rename `Box door`; Finish →
     the catalogue holds `Box door` and not the old name, selected. Right click → `Import furniture...` → Cancel → selection still
     `[Box door]`.
  4. "A broken ZIP, an empty OBJ and an unknown file show the error and Next stays disabled": toolbar wizard; `broken.zip` → `[modelChoiceError]`
     visible, text `Couldn't read the model. Please choose a new model.`, Next disabled; `empty.obj` → the same; `readme.txt` → the text of
     `modelChoiceFormatError` without markup (`The format of the chosen model isn't supported.` then `Please choose an other model.`), Next
     disabled; then `box.obj` → the error hidden, Next enabled; Cancel.
- [ ] **Step 2: Run it, see test 3 fail** (no catalogue menu item); test 4 passes if Task 2 handled the errors, else fails.
- [ ] **Step 3: Implement.** In `HomePane.js`, beside the computer-file actions, when the catalogue controller has a view:
  `new ResourceAction(preferences, HomePane, "IMPORT_FURNITURE", true, catalogController, "importFurniture")` stored as
  `IMPORT_FURNITURE_TO_CATALOG`, and `new ResourceAction(preferences, HomePane, "MODIFY_FURNITURE", false, catalogController,
  "modifySelectedFurniture")` stored as `MODIFY_CATALOG_FURNITURE`, enabled by a catalogue selection listener while the first selected
  piece `isModifiable()`; the catalogue popup adds a separator, `MODIFY_CATALOG_FURNITURE`, `IMPORT_FURNITURE_TO_CATALOG`.
  `FurnitureCatalogListPanel`: names, category labels, the tooltip's name, category and creator as text (build the tooltip's elements, or
  escape `&<>"'` where the HTML template stays); a selection listener on the controller marks `.selected` on the containers of the
  selected pieces (and clears the others) and scrolls the first into view; `resetFurnitureCatalog` marks them again after a rebuild.
  `docs/FORK.md`: 852 (page effect: after a catalogue import or modify nothing was selected, §5; proof: Task 1's core tests and e2e test 3),
  853 (page effect: the catalogue list and tooltip read names, categories and creators as HTML; proof: e2e test 3), in the table's format.
- [ ] **Step 4: Run it, see it pass.** `npm run e2e -- tests/e2e/import-furniture.spec.ts` → 4 passed; `SPEC_SECONDS` updated.
- [ ] **Step 5: Gates.** `bin/build`; `npm run audit:signatures`; `bin/check-build --write-record`; `npm run e2e` → 122 passed in 21 files.
- [ ] **Step 6: Commit**, message `Import wizard, Task 3: catalogue import and modify from its popup menu, the new piece selected, names shown as text (defects 852, 853)` + the Co-Authored-By line.

### Task 4: Kept across reloads

**Files:**
- Modify: `sh3djs/src/RecordedUserPreferences.ts` (keys beside `TEXTURE_NAME` at `:96`; read beside `readModifiableTexturesCatalog`
  `:557-590`; write beside `writeModifiableTexturesCatalog` `:859-916`; the upload `:922-958` generalised; the listener beside the
  textures' in `addListeners`), `tests/unit/page/RecordedUserPreferences.test.mjs`, `tests/e2e/import-furniture.spec.ts`,
  `bin/lib/run-e2e.mjs`, `tests/unit/core/coverage.json`, `sh3djs/dist/`

**Interfaces — Produces:**

```ts
// RecordedUserPreferences, Java's FileUserPreferences.java:130-150 at bb90e71
public static readonly FURNITURE_NAME: string = "furnitureName#"; // and the 20 other keys of spec §6, same names as Java's constants
protected readModifiablePieceOfFurniture(properties: PreferencesProperties, index: number): CatalogPieceOfFurniture | null; // FUP:765-806
protected readModifiableFurnitureCategory(properties: PreferencesProperties, index: number): FurnitureCategory;           // FUP:816-819
private readModifiableFurnitureCatalog(properties: PreferencesProperties): void;                                          // FUP:738-753
private writeModifiableFurnitureCatalog(properties: PreferencesProperties): void;                                         // FUP:1081-1159
private uploadResource(properties: PreferencesProperties, content: LocalURLContent, index: number, key: string,
                       extension: string, value: (savedURL: string) => string): void; // the texture upload, generalised
```

- [ ] **Step 1: Failing unit tests** (`RecordedUserPreferences.test.mjs`, a new block citing FUP lines; the upload doubles of the texture
  tests):
  - a modifiable `CatalogPieceOfFurniture` (name `Box`, category `Imports`, icon a blob `BlobURLContent`, model
    `jar:<blob of a ZIP>!/box.obj`, 40 × 200 × 100, elevation 0, movable, colour `16711680`, rotation `turn(I, "Y", -90)`, flags 3, model
    size 1234, creator null, icon yaw π/8, pitch -π/16, scale 1, proportional) is written after both uploads as: `furnitureName#1` `Box`,
    `furnitureCategory#1` `Imports`, `furnitureIcon#1` the uploaded `.png` URL, `furnitureModel#1` `jar:<uploaded .zip URL>!/box.obj`,
    `furnitureWidth#1` `40.0`, `furnitureDepth#1` `200.0`, `furnitureHeight#1` `100.0`, `furnitureElevation#1` `0.0`,
    `furnitureMovable#1` `true`, `furnitureDoorOrWindow#1` `false`, `furnitureColor#1` `16711680`, `furnitureModelRotation#1`
    `0 0 -1 0 1 0 1 0 0`, `furnitureModelFlags#1` `3`, `furnitureBackFaceShown#1` `true`, `furnitureModelSize#1` `1234`,
    `furnitureIconYaw#1` `0.3926991`, `furnitureIconPitch#1` `-0.19634955`, `furnitureIconScale#1` `1.0`, `furnitureProportional#1` `true`;
    no `furnitureCreator#1`, no `furnitureStaircaseCutOutShape#1` (FUP:1081-1132, `floatToString` FUP:1164-1174);
  - before the uploads end, `furnitureIcon#1` and `furnitureModel#1` are absent (Review Focus 5); a failed upload is retried and then
    abandoned as for textures, and the next write uploads again;
  - a door or window writes `furnitureDoorOrWindow#1` `true` and reads back as a `CatalogDoorOrWindow`;
  - one piece fewer removes every key of index 2 (FUP:1134-1157's list);
  - reading the written properties gives a piece equal in every written field, in category `Imports`, `isModifiable()` true;
  - reading with only `furnitureName#1` and `furnitureModel#1`, `furnitureIcon#1` set gives Java's defaults (0.1, 0.1, 0.1, 0, false,
    false, yaw 0, pitch `Math.fround(-Math.PI / 16)`, scale 1, proportional, identity; FUP:768-799); `furnitureModelRotation#1` `1 2 3` →
    identity; an empty icon or model URL → skipped (FUP:747-752);
  - loading the preferences does not mark them updated; a catalogue add does.
- [ ] **Step 2: The failing e2e, test 5**, "Kept: the catalogue piece after a reload; the home piece after Save and reopen and in Save to
  computer": poll `path.join(DATA_DIR, 'userPreferences.json')` until it holds `furnitureName#1` = `Box door` and a `furnitureModel#1` that
  starts with `jar:` and has no `blob:`; `page.reload()`; the catalogue has `Box door` in `Imports` and its `img.furniture-icon` has a
  `naturalWidth` > 0. Then import `box.obj` into the home (Task 2's steps, name `Kept box`), Save as `Import fixture` (the prompt pattern
  of `computer-files.spec.ts`), New home, open `Import fixture` (the `openServerHome` pattern of `home-files.spec.ts`): one piece named
  `Kept box` whose model loads (`ModelManager.getInstance().loadModel` resolves in the page); Save to computer: the download holds an entry
  whose bytes equal `BOX_OBJ` (`zipEntries`). The guards see no 404.
- [ ] **Step 3: Run both, see them fail.**
- [ ] **Step 4: Implement** spec §6 with the interfaces above. The model upload takes the `LocalURLContent` named by the model's
  `getJAREntryURL()` (`URLContent.fromURL`, as `IncrementalHomeRecorder.js:666-694`), uploads it as `<uuid>.zip`, and stores
  `"jar:" + savedURL + "!/" + getJAREntryName()`; the icon as `<uuid>.png`. The textures' writer uses `uploadResource` too (its tests
  unchanged). The listener marks the written properties updated on a furniture catalogue change, added where the textures' is.
- [ ] **Step 5: Run both, see them pass.** `npm test`; the spec alone → 5 passed in at most 20 s (`SPEC_SECONDS` = the measured time,
  rounded up, at most 20).
- [ ] **Step 6: Gates.** `bin/build`; `npm run audit:signatures`; `bin/check-build --write-record` (`RecordedUserPreferences.ts` at
  100/100/100); `npm run e2e` → 123 passed in 21 files.
- [ ] **Step 7: Commit**, message `Import wizard, Task 4: imported catalogue furniture kept in the preferences (Java's keys, uploaded icon and model); home pieces saved and reopened` + the Co-Authored-By line.

### Task 5: Documents, the check with a real model, the final review

**Files:**
- Modify: `docs/FEATURES.md` (a row for the wizard; the known limit at `:78` rewritten: the wizard does not block, and the page selects the
  new piece when it closes), `docs/TESTING.md:716` (the same rule), `docs/REFACTOR.md` (a section "Import furniture wizard": what was
  built, the rulings IW-A to IW-L, the counts, "For the owner" from the spec), `CLAUDE.md` (Status: one sentence with the counts),
  `docs/FORK.md` (any defect of the review)

- [ ] **Step 1: By hand, with a real converted model** (controller; nothing of it is committed). Copy one ZIP from
  `<asset folder>/converted/` into the scratch directory; `bin/dev-serve --port 8331` in the background (keep its pid); in Chromium at
  `http://127.0.0.1:8331/`: import the ZIP into the home and into the catalogue. Check: the name offered is the ZIP's file name without
  `.zip`; width, depth and height equal its `INDEX.json` entry's `bboxCm.size` x, z, y within 0.1 cm; its texture shows in the previews, the
  icon and the 3D view; the piece is selected; reload: the catalogue piece and its icon are back. Screenshots to the scratch directory.
  Stop the server by its pid; delete the copy.
- [ ] **Step 2: Documents** as listed; the counts from the last gate run (`npm test` tests, coverage record files, `npm run e2e` tests and
  files, `sh3djs/dist` files).
- [ ] **Step 3: Final review** of the whole branch against the spec (a fresh reviewer); fixes as numbered defects from the next free
  number, each with its test, gates as above.
- [ ] **Step 4: Gates and commit**, message `Import wizard, Task 5: documents, the check with a real model, the final review` + the
  Co-Authored-By line. Nothing is merged until the owner has looked.
