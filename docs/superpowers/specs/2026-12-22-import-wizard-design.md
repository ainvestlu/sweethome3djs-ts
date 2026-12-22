# Import furniture: the four-step wizard, into the home and into the catalogue (design)

Date: 2026-12-22. Base: `main` at a6db68fd (lighting merged): `npm test` 5 971 tests, coverage record 289 files, `npm run e2e` 118
tests in 20 files, `sh3djs/dist` 532 files.

The owner asked for the Import furniture wizard of Sweet Home 3D, into the home and into the catalogue, with the 521 converted Poly Haven
models in mind (one ZIP each: OBJ + MTL + textures, at most 50 000 triangles, at most 3 MB). The owner's rulings of 2026-12-22 bind; this
document turns them into what to build. Where it decides something the owner did not, the decision is a ruling (IW-A ...), listed at
the end with its cost if wrong.

## 1. Goal

A user chooses a 3D model file (or drops it), turns it upright, names and sizes it, picks its icon, and presses Finish. The piece is then in
the home, selected and undoable, or in the furniture catalogue, selected there, and it stays there after a reload. An imported catalogue
piece can be modified through the same wizard.

Not in this work (owner's ruling 1): furniture libraries (`.sh3f`), texture libraries, OBJ and SVG export, print, photo and video; the
restyle of the interface; dropping model files on the plan or on the catalogue (`HomeController.dropFiles`,
`FurnitureCatalogController.dropFiles`: the page has no file drop there); deleting a catalogue piece (§9, For the owner).

## 2. What exists and what is missing

| Part | Today on `main` |
|---|---|
| `ImportedFurnitureWizardController.ts` (957 lines, stage 3, strict) | complete: the four steps, the six constructor shapes, `finish()` (home: `addPieceOfFurniture` selects the piece and posts the undoable edit "Import furniture"; catalogue: deletes the modified piece, adds the new one) |
| The door or window path | **already fixed**: the 20-argument `CatalogDoorOrWindow` is restored (`docs/AUDIT.md`, "On today's sources the call is matched to branch 7") and `tests/unit/core/viewcontroller/ImportedFurnitureWizardController.test.mjs` already builds a door or window through `finish()`. No core change; this plan adds the browser proof (§8). |
| `JSViewFactory.createImportedFurnitureWizardStepsView` | returns `null`: opening the wizard fails |
| The button | `HomePane.js` creates the `IMPORT_FURNITURE` action (the 3D view exists) and `HomeController` enables it, but **no toolbar or menu places it, in upstream Sweet Home 3D JS too**; there is no Furniture menu bar in the JS edition. That is why the page never shows it. |
| Catalogue import | unreachable: `HomeController.importFurniture` imports into the catalogue only when the catalogue view has the focus, and `HomePane.addFocusListener` leaves the catalogue and the furniture list out of the focusable views (upstream's choice). Java's catalogue popup menu holds Modify and Import furniture (`HomePane.java:3165-3174` at bb90e71); the JS popup holds only Add and Add to group. |
| Selection after a catalogue import or modify | broken: `FurnitureCatalogController.importFurniture` / `modifySelectedFurniture` select "the pieces added while the wizard was shown" right after `displayView`, which in the browser returns at once, before Finish (`docs/FEATURES.md`, Known limits, "The furniture import and modify wizard does not block"). The home path is not affected: `finish()` selects the piece itself. |
| Model preview | `ModelPreviewComponent.js` (drawn by `three/HTMLCanvas3D.ts`): a model, its rotation and size, view yaw/pitch/scale, turning animation; no colour, no back-face flag, no parallel projection, no snapshot |
| Imported catalogue textures | **persist across reloads** in server mode: `RecordedUserPreferences` writes `textureName#n` ... and uploads the images to `data/` (`writeData.php`), then reads them back. Furniture is not written. So, by ruling 3, imported catalogue furniture persists too (§6). |
| Home contents from the browser | a model as `jar:<blob URL>!/<entry>` is uploaded to `data/` when the home is saved in server mode (`IncrementalHomeRecorder.js`) and written into the file by Save to computer (`HomeRecorder`): imported textures already go this way. |

## 3. The wizard (ruling 2)

One steps view, `JSViewFactory.createImportedFurnitureWizardStepsView(piece, modelName, importHomePiece, preferences, controller)`, built
like `createImportedTextureWizardStepsView` (a `JSComponent` with an HTML template of `@{...}` keys, `registerPropertyChangeListener`,
`registerEventListener`, `JSSpinner`, `ColorButton`), in the existing dialog look (no new styling work beyond the layout rules the steps
need, in `sh3djs/lib/sweethome3djs.css` under `.imported-furniture-wizard`). Its texts are the existing `ImportedFurnitureWizardStepsPanel.*`
keys (64 in English, 58 in Spanish, French and German, which have no `TURN_*.ShortDescription` keys: the real counts, ruling IW-P10); no new string. The step icon is the controller's (`resources/importedFurnitureWizard.png`).

### 3.1 Model

- "Choose model..." (`modelChoiceButton`; "Change model..." / `modelChangeButton` once a model is read, and in Modify) opens the file
  chooser with `multiple` and the accept list `.obj,.dae,.3ds,.zip,.kmz,.mtl,.png,.jpg,.jpeg,.gif,.bmp`.
- Dropping files on the preview does the same (all the dropped files).
- What is read (ruling IW-B): one ZIP or KMZ, used as it is, its model the first entry (in archive order) ending in `.obj`, else `.dae`,
  else `.3ds` (case ignored), skipping directories, names whose last part starts with `.`, and `__MACOSX/`; or one OBJ, DAE or 3DS file
  with any MTL and image files chosen with it, zipped in the browser (`ZipWriter`, stored at their own names; a file an OBJ `mtllib` line or
  an MTL `map_Kd`, `map_Ka`, `map_Ks`, `map_d`, `map_bump`, `bump`, `norm` or `refl` line names by a relative path whose last part is a chosen
  file's name is also stored at that path).
  - Loader limit (Task 1, minor 6b): a `map_Kd` line with options and a file name with spaces stores the file only when the text after the options ends in a
    chosen file's name; otherwise the texture is not found (the loader looks entries up verbatim).
  - Several model files, or no model file, or another extension: the format error text (`modelChoiceFormatError`, its `<html>` and `<br>`
    turned into plain text and a line break).
- The model content is `jar:<BlobURLContent of the ZIP>!/<entry>` (the entry name percent-encoded as Java encodes it: spaces `%20`, `/` kept).
- While reading: Java's `setReadingState` is kept: the choice button is disabled and nothing else changes (ruling IW-T2-S2).
- Read: the preview shows the model turning (`startRotationAnimation`, Java's 5 turns a minute is not pinned: the component's default);
  the controller receives the defaults of §3.5.
- Error (the archive cannot be read, the loader fails, or the model is empty: `ModelManager.getSize` throws or a size is 0 or not finite):
  `modelChoiceErrorLabel` shows under the button in the error colour, the controller's model is `null`, so Next stays disabled
  (`isNextStepEnabled` is false on the model step without a model).
- Name of the piece: the chosen file's name without its last extension (`FileContentManager.getPresentationName`, Java): for a ZIP, the ZIP's
  name; for files chosen together, the model file's.

### 3.2 Rotation

- One interactive preview (perspective, the user can turn it, `pitchAndScaleChangeSupported` true) and three still images, front, side and
  top, drawn with a parallel projection (ruling IW-C: Java shows four live 3D views). Side: yaw -π/2 in an `en_US` locale, else π/2
  (Java); front: yaw 0, pitch 0; top: pitch -π/2. Background `#E5E5E5`. The three images are redrawn after each change of the rotation.
- Buttons `TURN_LEFT`, `TURN_RIGHT`, `TURN_UP`, `TURN_DOWN`, `DEFAULT_ORIENTATION` with their SVG icons and tooltips. Left/right: a rotation
  about Y of -90°/+90°, up/down about X of -90°/+90°, 1° instead with Shift; the new rotation is the turn multiplied by the old one (the
  turn on the left, as `leftRotation.mul(oldTransform)`), each entry rounded to a float (Java stores a `Matrix3f`). Held with Shift, a button
  repeats every 40 ms after 250 ms (Java's `AutoRepeatButton`). The tooltip shows the angle (`angleTooltipFeedback`, "%d°", the accumulated
  horizontal or vertical angle modulo 360, the other one reset to 0, as Java).
- Default orientation: the identity rotation.
- After each rotation change the size follows (Java's `updateSize`): with `N` = `ModelManager.getNormalizedTransform(model, oldRotation, 1)`,
  `S` = scale(width, height, depth), `R⁻¹` = the inverse of the old rotation, `R'` = the new one, the new width, height and depth are
  `ModelManager.getSize(model, R' · R⁻¹ · S · N)` x, y, z; nothing changes when the model is empty.
- "Back face shown" (`backFaceShownCheckBox`) and "Hide edge color material" (`edgeColorMaterialHiddenCheckBox`, enabled only when one of
  the model's materials starts with `ModelManager.EDGE_COLOR_MATERIAL_PREFIX`) write the controller and the previews.

### 3.3 Attributes

- Name (required: Next stays disabled while it is empty, the controller's rule), "Add to catalog" (home import only; ticked, the category
  is enabled), category (an editable list: the catalogue's categories, a typed new name makes a new category), creator, width, depth and
  height (length spinners in the preferences' unit, minimum `min(value, unit minimum length)`, maximum the unit's maximum length) with
  "Keep proportions", elevation (0 to the unit's maximum elevation), movable, door or window, staircase, colour (`ColorButton` and
  `clearColorButton`) with a small preview.
- The controller's rules stand: door or window clears staircase and movable; staircase sets `PieceOfFurniture.DEFAULT_CUT_OUT_SHAPE` and
  clears door or window and movable; movable is disabled while either is ticked; keep proportions scales the two other lengths.
- The step shows the rotation step's live preview, moved into its slot (ruling IW-D: one WebGL context for both steps), with the chosen
  colour applied.

### 3.4 Icon

- A 128 × 128 preview (CSS pixels) of the piece as it will be, which the user turns and zooms (yaw, pitch and scale; pitch limited as the
  component limits it). It starts at the controller's icon yaw, pitch and scale.
- The view writes yaw, pitch and scale into the controller on each pointer release and wheel on the preview, and once more in `getIcon()`.
- `getIcon()` (called by `finish()`, synchronously): the preview's current picture as PNG (`HTMLCanvas3D.getImage`'s data URL turned into
  a `Blob`, then a `BlobURLContent`). Its size is the canvas's backing size (128 × the device pixel ratio, at most 2).

### 3.5 Defaults once a model is read (Java's `setDefaultStateAndInitializeReadModel`)

| Property | Value |
|---|---|
| model rotation | identity |
| back face shown | false |
| edge colour material hidden | true when a material starts with the edge colour prefix (the check box enabled only then) |
| name | §3.1 |
| creator | null |
| category | the catalogue category named `ImportedFurnitureWizardStepsPanel.userCategory` ("User"), else a new one of that name |
| width, depth, height | the model's size x, z, y |
| elevation | 0 |
| movable | true; door or window false; staircase null; colour null |
| icon yaw, pitch, scale | π/8, -π/16, 1 |
| proportional | true |
| model size | the ZIP's byte length |

Modify (a catalogue piece): every value comes from the piece (Java's `updateController(piece)`), the model step shows "Change model...".

## 4. The button and the menus (ruling 5)

- **Toolbar:** Import furniture joins the page's `computer-files` group, after Import texture: Open from computer, Save to computer, Import
  texture, **Import furniture**, Export to CSV (ruling IW-E). It is upstream's `IMPORT_FURNITURE` action (its name, tooltip "Import
  furniture" and `resources/actions/furniture-import.svg`), which imports into the home (the catalogue never has the focus).
- **Catalogue popup menu** (right click on the catalogue), after Add and Add to group, two page-only actions made with
  upstream's own strings and icons, called on the catalogue controller directly (ruling IW-F), in desktop's order, `HomePane.java:3172`: Modify furniture...,
  a separator, Import furniture... (rulings IW-T3-L: the label is `Modify furniture...`, Java's popup text, and IW-T3-S: the separator after Modify):
  - `MODIFY_CATALOG_FURNITURE`: `ResourceAction(preferences, HomePane, "MODIFY_FURNITURE", ...)` → `FurnitureCatalogController.modifySelectedFurniture()`,
    enabled only while the first selected catalogue piece is modifiable;
  - `IMPORT_FURNITURE_TO_CATALOG`: `ResourceAction(preferences, HomePane, "IMPORT_FURNITURE", ...)` → `FurnitureCatalogController.importFurniture()`.
- No other place: the touch application menu has none of the computer-file buttons either.

## 5. The wizard ends when its dialog closes (ruling 4)

Java's `displayView` blocks, so the code after it runs once the wizard is closed. In the browser it returns at once. The minimal core
change (ruling IW-G):

- `WizardController` gains `afterViewClosed(task: () => void): void` (queues a task) and `viewClosed(): void` (runs the queued tasks once, in
  order, and forgets them). No Java counterpart: it is the browser form of "after `displayView` returns".
- `FurnitureCatalogController.importFurniture()` and `modifySelectedFurniture()` move their two trailing statements
  (`addedFurnitureListener.selectAddedFurniture()` and the listener's removal) into `afterViewClosed` of the wizard controller they made.
- `JSWizardDialog.close` (reached by Finish, Cancel, the close button and Escape) calls `controller.viewClosed()` after the dialog's own
  close.
- The steps view registers its own disposal (its three preview components and their WebGL contexts) with `afterViewClosed` too.

Result: after Finish the new catalogue piece is selected (after Modify, the modified one); after Cancel the selection is unchanged and no
listener is left on the catalogue. `FurnitureCatalogListPanel` marks the controller's selection (class `selected`, scrolled into view), also
after it rebuilds the list, which it does on every catalogue change; until now only a click set the class.

## 6. Persistence (ruling 3)

- **Home piece:** its model (`jar:<blob>!/<entry>`) and icon (a `BlobURLContent`) are home contents like an imported texture's image: in
  server mode `IncrementalHomeRecorder` uploads them to `data/` when the home is saved, and Save to computer writes them into the file.
  Nothing new to write; the e2e proves it (§8).
- **Catalogue piece:** `RecordedUserPreferences` writes and reads the modifiable furniture as Java's `FileUserPreferences` does
  (`FileUserPreferences.java:130-150`, `:738-819`, `:1081-1159`, `:1164-1174` at bb90e71), with the textures' upload mechanism:
  - keys `furnitureName#n`, `furnitureCategory#n`, `furnitureIcon#n`, `furnitureModel#n`, `furnitureWidth#n`, `furnitureDepth#n`,
    `furnitureHeight#n`, `furnitureElevation#n`, `furnitureMovable#n`, `furnitureDoorOrWindow#n`, `furnitureStaircaseCutOutShape#n`,
    `furnitureColor#n`, `furnitureModelRotation#n` (9 floats separated by one space, each as Java's `floatToString`: `0`, `1`, `-1` within
    1E-6, else `Float.toString`), `furnitureModelFlags#n`, `furnitureBackFaceShown#n`, `furnitureModelSize#n`, `furnitureCreator#n`,
    `furnitureIconYaw#n`, `furnitureIconPitch#n`, `furnitureIconScale#n`, `furnitureProportional#n`; `n` from 1, in catalogue order; the
    keys of indexes past the last piece removed (Java's obsolete keys);
  - read defaults (Java's): width, depth, height 0.1, elevation 0, movable false, door or window false, icon yaw 0, icon pitch -π/16
    (as a float), icon scale 1, proportional true, rotation identity (also when the text is not 9 values), flags `SHOW_BACK_FACE` when
    back face shown else 0; a piece whose icon or model URL is empty is skipped;
  - the icon blob is uploaded as `<uuid>.png`; the model's ZIP (the `LocalURLContent` the `jar:` URL names) as `<uuid>.zip` and the key
    holds `jar:<uploaded URL>!/<entry>`; until an upload ends the key is absent (as `textureImage#n`); a failed upload is retried and then
    abandoned as for textures;
  - a catalogue listener on the furniture catalogue marks the written properties updated (as the textures' at
    `RecordedUserPreferences.ts:378`), so `HomeController`'s preferences listener writes them.
- A colour or a model size that is not a number reads as null: a deliberate departure, where Java's `FileUserPreferences` throws in its constructor and loses
  every preference (Task 4 minor 2; `docs/FORK.md`, "Import furniture wizard: where the page differs from Java on purpose").
- Local-file mode (no resource URL): neither textures nor furniture are written; same rule (§9).

## 7. Departures from Java ("better than Java wins")

1. Several files at once (OBJ + MTL + images) or a ZIP; Java takes one file and reads the MTL and images beside it on disk (a browser
   cannot).
2. The model keeps its own format inside its ZIP; Java converts every model to an OBJ copy. Java desktop and this page read OBJ, DAE and
   3DS alike.
3. Rotation step: one live preview and three still images instead of four live 3D views (three WebGL contexts in the whole wizard instead
   of six; the stills cost nothing while the user turns the live one).
4. Model errors show inline in the model step (Java also shows a modal message for some): no extra dialog to dismiss.
5. The "Find models..." button (it opens a web page) is left out: the page works offline and the owner's models are local ZIPs.
6. Catalogue import and modify are in the catalogue's popup menu (Java: the same menu, plus the Furniture menu reached through the focus).
7. After a catalogue import or modify the piece is selected (Java's behaviour, which the browser had lost: §5).

## 8. Tests

- Unit (node:test, `tests/unit/page/ImportedFurniture.test.mjs`): the pure parts of §3 against this document (file kinds, the model entry,
  the archive built from chosen files and its extra reference paths, the presentation name, the turns and their float entries, the size
  after rotation on a box model, the default category, the icon content). `ImportedFurniture.ts` is strict and at 100/100/100.
- Unit (core): `WizardController.afterViewClosed` / `viewClosed`; `FurnitureCatalogController` import and modify select the added piece only
  once the view is closed, and Cancel leaves the selection and no listener.
- Unit (page): `RecordedUserPreferences` writes the keys of §6 for a modifiable piece and a door or window, uploads icon and model, removes
  obsolete keys, and reads them back into an equal piece (expected texts from the Java lines cited).
- e2e, in four spec files of at most 20 s each (each file's own page; fixtures built by the tests, `tests/e2e/support/import-fixtures.ts`: a box OBJ + MTL,
  a ZIP of both, a broken ZIP, an empty OBJ). The tests were planned as one file; the 20 s cap moved the catalogue and the persistence tests to their own files
  (rulings IW-T3-A and IW-T4-A), and the final review's fix wave added the fourth:
  - `tests/e2e/import-furniture.spec.ts` proves the home import: toolbar → the four steps → Finish: one piece in the home with the typed name and size, selected;
    undo removes it; Cancel and Escape add nothing and release the wizard's WebGL contexts; a broken ZIP, an empty OBJ and two models show the error text and
    Next stays disabled;
  - `tests/e2e/import-furniture-catalog.spec.ts` proves the catalogue import: catalogue popup → import, door or window ticked → Finish: the piece is in the
    catalogue, selected, a door or window, shown as text (defects 852, 853); Modify renames it; Cancel keeps the selection; an Enter or a double click on Finish
    adds one piece, stored once (defect 855);
  - `tests/e2e/import-furniture-kept.spec.ts` proves persistence: the catalogue piece after a reload; the home piece after Save and reopen, and inside a Save to
    computer file, with no `blob:` URL (defect 854);
  - `tests/e2e/import-furniture-once.spec.ts` proves the wizard ends once and lets go: an Enter, a double click, or Finish then Enter during the fade each import
    one piece with one undo step (defect 855); a file dropped on the dialog outside its drop zone is swallowed and the zone still reads one; the ZIP of a
    replaced or cancelled model is released and a finished import's is kept.
- `tests/e2e/computer-files.spec.ts`: the toolbar order and titles with Import furniture.

## 9. Known limits after this work

- Local-file mode keeps no imported catalogue furniture (nor textures) across a reload.
- A catalogue piece cannot be deleted from the page (the catalogue never has the focus; Java's Delete in the catalogue popup is not
  reachable).
- Dropping model files on the plan or the catalogue does nothing (§1).

## 10. Rulings

- **IW-A** Defects found are numbered from the first free number of `docs/FORK.md` (852). Cost if wrong: renumbering.
- **IW-B** Several chosen files are zipped in the browser; a ZIP is used as it is, its first OBJ, else DAE, else 3DS entry. Cost if wrong:
  a chooser of the entry.
- **IW-C** The rotation step's front, side and top views are still images from one parallel-projection component. Cost if wrong: three more
  live components.
- **IW-D** One live preview moves through the model, rotation and attributes steps (it turns by itself on the model step only); the icon
  step has its own 128 px preview. Cost if wrong: one more preview.
- **IW-E** Import furniture sits in the `computer-files` toolbar group after Import texture. Cost if wrong: one line.
- **IW-F** The catalogue import and modify are page-only actions of the catalogue popup, with upstream's strings. Cost if wrong: a few lines.
- **IW-G** The core gets `WizardController.afterViewClosed` / `viewClosed`, the only core change; `JSWizardDialog.close` calls it. Cost if
  wrong: a page-side selection.
- **IW-H** Imported catalogue furniture persists through `RecordedUserPreferences` with Java's keys and the textures' upload. Cost if wrong:
  drop the writer.
- **IW-I** The catalogue list shows names, categories and creators as text, never as HTML (an imported name is typed by the user). Cost if
  wrong: none.
- **IW-J** The e2e fixtures are made by the test (a box OBJ, its MTL, a ZIP of both, a broken ZIP, an empty OBJ); no asset file is
  committed or named in a tracked file; one by-hand check with a real converted ZIP ends the work. Cost if wrong: a committed fixture.

## For the owner

1. Imported catalogue furniture is kept across reloads in server mode (as imported textures are); in local-file mode neither is kept.
2. Deleting an imported catalogue piece is not reachable from the page; a small later step (a Delete entry in the catalogue popup, with
   Java's confirmation) if you want it.
3. The converted ZIPs import as they are: the name offered is the ZIP's file name without `.zip` (Java's rule; rename it in the
   attributes step), the category "User", the size the model's, in centimetres.
4. The wizard's layout follows the existing dialogs; its look moves with the later restyle.
