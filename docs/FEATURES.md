# What works, and the known limits (end of Step 1)

State of the fork after Step 1: Sweet Home 3D JS 7.5.2 built from source, served by the localhost-only harness
(`bin/dev-serve`, `dev/`). Evidence is the browser suite `npm run e2e` (`tests/e2e/smoke.spec.ts` and `baseline.spec.ts`, 9 tests, Chromium, WebGL).
Statuses: works / works with limits / fails. Updated 2026-12-21 for the file buttons of the server-mode page and the 3D drawing on Three.js
(`docs/REFACTOR.md`, "The 3D drawing on Three.js"); the whole suite is 93 tests in 14 files (`docs/TESTING.md`, "The e2e suite").

## Essential functions

| Function | Status | Evidence (test name) and notes |
|---|---|---|
| Editor loads, 2D plan and 3D view | works | `editor loads`: no page error, toolbar, catalogue and one home present, `#home-3D-view` has a WebGL 2 context (the 3D view is drawn by Three.js and needs WebGL 2) |
| Draw walls (4 walls, closed) and a room | works | `draw walls and a room`: 4 walls joined at both ends, 1 room with area > 0 |
| Place a catalogue piece by drag and drop | works | `furniture and texture`: drag of the first catalogue item into the room |
| Resize a piece to 60 cm | works | `furniture and texture`: modify dialog, width 60, `getWidth() === 60` (length unit cm, so 600 mm is typed as 60) |
| Import an image as a floor texture | works | `furniture and texture`: room dialog, Import wizard, `getFloorTexture().getName() === 'texture'` |
| Save a home on the server (name with accents) | works with limits | `save, reload, open`: «Casa Árbol ñ» saved as `data/Casa Árbol ñ.sh3x`; texture file byte-identical. Limits: unsafe PHP, absolute URLs (below) |
| Reload and open a saved home | works | same test: 1 home, 4 walls, 1 room, width 60, texture URL answers 200 and decodes |
| List and delete saved homes | works with limits | `save as, list, delete`: list matches the files, delete removes the file (the deleted home has an accented name too, «Casa Ñu 2»); `home-files.spec.ts`: names with a `%` and a backslash save, list, open and delete. Limit: the editor refuses to delete the home being edited; the dev router answers a delete only with the page's `X-Delete-Home` header (below) |
| Export a `.sh3x` file to the user's computer | works with limits | `export`: only in upstream's local-file mode (a test-only variant of the page). The server-mode page has Save to computer instead (next row) |
| Save to computer (a `.sh3d` file) | works | `computer-files.spec.ts`, `Save to computer: the download is a .sh3d zip with Home.xml and every content the home uses` and `textures and a background image go inside the file and come out byte for byte after open, save and reopen`. Not opened in desktop Sweet Home 3D (below) |
| Open from computer (`.sh3d`, `.sh3x`) | works | `computer-files.spec.ts`: a file opens as an unsaved home that Save stores on the server; a file that is not a home, or names a content outside itself and the catalogue (the save scripts, another site), is refused with the editor's dialog before anything is fetched; `home-files.spec.ts`: the chooser opens first, then Save, Do not save or Cancel for a modified home |
| Import texture | works | `computer-files.spec.ts`, `Import texture opens the wizard and adds the image to the textures catalogue` |
| Export to CSV | works with limits | `computer-files.spec.ts`: the furniture list as UTF-8 text separated by tabs, its numbers in the user's formats, as desktop's export writes it; the row order and a few details differ (`docs/REFACTOR.md`, carried item 113) |
| Import furniture, furniture and texture libraries, Export to SVG and OBJ, Print to PDF, photos and video | fails (not offered) | the code behind them is an empty stub upstream; the page shows no button for them |

## Known limits

- **The upstream PHP is unsafe and localhost only.** `dev/writeData.php`, `dev/deleteHome.php` and `dev/listHomes.php` come from
  upstream: path traversal allows an arbitrary file write, delete is a GET, there is no authentication. The only guard is
  `bin/lib/dev-router.php`, which accepts only `127.0.0.1`/`localhost` and same-origin requests, `writeData.php` only by POST and
  `deleteHome.php` only with the page's `X-Delete-Home` header, under any spelling of their paths (`docs/FORK.md`, "Dev harness"). Never expose
  this harness. Replacing it is Step 2.
- **No login, no users.** Every visitor to the harness sees every home.
- **Files to and from the computer (since 2026-12-21).** Upstream's server-mode page offered Save, Save as, Open and Delete against the server
  only; it now also has Open from computer, Save to computer, Import texture and Export to CSV (`docs/FORK.md`, "The file buttons"). Upstream's
  `.sh3x` export stays in its `LocalFileHomeController` mode, which the `export` test reaches by swapping the application's constructor configuration.
- **Saved homes store absolute resource URLs.** The server-mode `.sh3x` holds only `Home.xml`, whose resources are absolute URLs:
  imported textures and models (`image='http://127.0.0.1:8295/data/<uuid>.png'`) and the catalogue's own models
  (`model='jar:http://127.0.0.1:8295/lib/resources/models/bath.zip!/bath.obj'`). A home is bound to the host it was saved on
  (moving hosts breaks textures, imported models and catalogue models alike). This is a design input for Step 2
  (relative URLs, or rewriting on read/write).
- **Orphan resources.** Imported textures and models stay in `data/` after their home is deleted.
- **Expected 404s.** Upstream probes locale-variant files (`localization_en.json`, `DefaultFurnitureCatalog_en.json`, `DefaultTexturesCatalog_en.json` and `_en_US.json`; in the Spanish test `localization_es_ES.json`, `DefaultFurnitureCatalog_es_ES.json`, `DefaultTexturesCatalog_es_ES.json`) and
  `data/userPreferences.json`, which do not exist. The e2e suite allowlists exactly these 404s and fails on any other.
- **Catalogue licences are mixed.** `sh3djs/dist/lib/resources/DefaultFurnitureCatalog.json` holds 100 items, all with creator
  `eTeks`; the `license` field is:
  - 99 × `GNU GPL / CC-BY`
  - 1 × `GNU GPL / CC-BY or CC-BY`

  (counted with a Node script over the `license#N` keys; the key `license` without a number, which makes 101 keys, is the catalogue's own default entry and is not counted). Models
  may therefore be used under CC-BY (attribution required) or the GPL; before using the models in published output,
  decide how attribution is given or replace the models with our own.
- **The core needs an ES2018 browser.** It compiles to ES5 but calls later built-ins (`Math.fround`, `Map`, `Intl.DateTimeFormat`'s
  `formatToParts`, a `\p{Nd}` regular expression, ...), listed in `docs/TYPING.md`, "Known limits of the declarations".
- **Exceptions of the core are `Error`s.** The bridged exceptions (`IllegalArgumentError` and the other ten of `sh3djs/src/bridges/Errors.ts`) and the core's own
  (`IllegalHomonymException`, `RecorderException`) extend `Error`, so they carry a `stack` and `String(e)` gives `"Error: <message>"`; Java's
  `getMessage()` is `e.message` (`docs/TYPING.md`, "Known limits of the declarations").
- **Language.** The e2e suite pins `en-US` (plus one Spanish test, `Spanish UI`): the first catalogue item differs by locale (es-ES lists other items first).
- **Collection listeners passed as objects cannot be removed.** JSweet wraps an object listener in a new closure at each
  `addXListener` / `removeXListener` call (45 wrapper lines in the core, none another live mismatch; property listeners are not concerned; the rule matters for page code), so `remove` never matches. `TexturesCatalog`, `FurnitureCatalog` and `HomeApplication` no longer do: their listeners may be objects (`docs/FORK.md`, defects 28, 48 and 49).
  Page and UI code must pass functions, the same one to add and to remove (`docs/TESTING.md`, "Rules for page/UI code").
- **The furniture import and modify wizard does not block.** In the JS edition `displayView` returns at once, so the Java step that
  selects the pieces the wizard added (`AddedFurnitureSelector.selectAddedFurniture`) runs before any piece exists and selects nothing.
- **No recent homes.** The adapter erases `HomeRecorder.exists` (`SweetHome3DJSweetAdapter.java:157`), so `HomeController` clears
  `recentHomes` and `getRecentHomes()` is always empty (the page has no recent-homes menu).

## Pending, by hand

- **A file of Save to computer (`.sh3d`) opens in desktop Sweet Home 3D 7.5.** Not run: desktop reads a zip with a `Home.xml` entry
  (`DefaultHomeInputStream.java:266-305` at bb90e71), and the file holds every content; open one in the desktop application once.
- **Open from computer opens the chooser in every browser.** By design the chooser opens inside the click, before any question; Playwright opens a
  chooser even without a user activation, so check it once by hand in a headed Firefox or Safari (`docs/REFACTOR.md`, carried item 121).
- **An exported `.sh3x` opens in desktop Sweet Home 3D 7.5.** Not tested by the suite. Do not use the files in `data/`: the
  server-mode `.sh3x` holds only `Home.xml` with absolute `http://127.0.0.1:8295/...` URLs, so desktop Sweet Home 3D cannot show
  its models or textures. Use an **exported** file (upstream's local-file mode, `includeAllContent: true`, as the `export` test
  does): the test export of a home with 4 walls, a room with a floor texture and one catalogue piece (Bath) held `Home.xml`,
  `0/bath.obj` (the model), `1` (the piece's icon, a PNG) and `2` (the texture, a PNG), so models and textures travel inside the
  file. Open that file in the desktop application and confirm the walls, the room, the piece and the texture appear. The `export`
  test checks the zip holds `Home.xml` and the texture.
