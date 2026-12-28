# What works, and the known limits (end of Step 1)

State of the fork after Step 1: Sweet Home 3D JS 7.5.2 built from source, served by the localhost-only harness
(`bin/dev-serve`, `dev/`). Evidence is the browser suite `npm run e2e` (`tests/e2e/smoke.spec.ts` and `baseline.spec.ts`, 9 tests, Chromium, WebGL).
Statuses: works / works with limits / fails. Updated 2026-12-21 for the file buttons of the server-mode page and the 3D drawing on Three.js
(`docs/REFACTOR.md`, "The 3D drawing on Three.js"); the whole suite is 135 tests in 25 files since the import wizard and its fix wave (`docs/TESTING.md`, "The e2e suite").
The lighting rows and limits were added 2026-12-21 (`docs/REFACTOR.md`, "Lighting"; open questions for the owner are listed there, not decided here); the vegetation rows and limits 2026-12-22 (`docs/REFACTOR.md`, "Vegetation"; merged into `main` as 4fb09923 on 2026-12-22).

## Essential functions

| Function | Status | Evidence (test name) and notes |
|---|---|---|
| Editor loads, 2D plan and 3D view | works | `editor loads`: no page error, toolbar, catalogue and one home present, `#home-3D-view` has a WebGL 2 context (the 3D view is drawn by Three.js and needs WebGL 2) |
| Draw walls (4 walls, closed) and a room | works | `draw walls and a room`: 4 walls joined at both ends, 1 room with area > 0 |
| Place a catalogue piece by drag and drop | works | `furniture and texture`: drag of the first catalogue item into the room |
| Resize a piece to 60 cm | works | `furniture and texture`: modify dialog, width 60, `getWidth() === 60` (length unit cm, so 600 mm is typed as 60) |
| Import an image as a floor texture | works | `furniture and texture`: room dialog, Import wizard, `getFloorTexture().getName() === 'texture'` |
| Save a home on the server (name with accents) | works with limits | `save, reload, open`: the design saved to the backend mock, whose file the page reads again on reload; the texture is stored once under its hash, byte-identical; the accented name («Casa ñ», a `%`, a backslash) is `design-names.spec.ts`. Limit: the mock has no real login (below) |
| Reload and open a saved home | works | same test: 1 home, 4 walls, 1 room, width 60, texture URL answers 200 and decodes |
| List saved designs | works | `open goes to the list page, whose link opens the design` (`backend-editor.spec.ts`); `design-names.spec.ts`: names with a `%` and a backslash are listed, opened and saved. Delete is not in the page: the backend owns the list (P6-E) |
| Export a `.sh3x` file to the user's computer | works with limits | `export`: only in upstream's local-file mode (a test-only variant of the page). The server-mode page has Save to computer instead (next row) |
| Save to computer (a `.sh3d` file) | works | `computer-files.spec.ts`, `Save to computer: the download is a .sh3d zip with Home.xml and every content the home uses` and `textures and a background image go inside the file and come out byte for byte after open, save and reopen`. Not opened in desktop Sweet Home 3D (below) |
| Open from computer (`.sh3d`, `.sh3x`) | works | `computer-files.spec.ts`: a file opens as an unsaved home that Save stores on the backend; a file that is not a home, or names a content outside itself and the catalogue (the backend's own routes, another site), is refused with the editor's dialog before anything is fetched; `home-files.spec.ts`: the chooser opens first, then Save, Do not save or Cancel for a modified home |
| Import texture | works | `computer-files.spec.ts`, `Import texture opens the wizard and adds the image to the textures catalogue` |
| Export to CSV | works with limits | `computer-files.spec.ts`: the furniture list as UTF-8 text separated by tabs, its numbers in the user's formats, as desktop's export writes it; the row order and a few details differ (`docs/REFACTOR.md`, carried item 113) |
| The 3D view lit by the real sun, moon and stars | works | `sky.spec.ts`, `lights.spec.ts`; the sun is Java's (`CompassSun.test.mjs`, from OpenJDK 21), the moon is the Almanac's low-precision series checked against Meeus's examples and the US Naval Observatory's phase instants (`Astronomy.test.mjs`). The place is the home's compass (latitude, longitude, time zone, north), the time is the camera's. A realistic sky (gradient, sun, moon with its phase, haze, stars that wheel through the night), or Plain colour (today's sky); a home's sky texture and light colour still work. Where the sun never sets or never rises, and at the poles, the sky stays continuous |
| Time and season bar | works | `lighting-bar.spec.ts`: over the 3D view, bottom centre: a time slider (5-minute steps) and a date slider (day of the year) that move sun, sky, light and shadows live and set both cameras (not undoable, marks the home modified), a place button (latitude, longitude, time zone, undoable through the compass, saved in the home), and a settings menu. English, Spanish and French. New homes start at 12:00 today, at latitude 0, longitude 0, UTC |
| Light settings: quality, tone mapping, sky | works with limits | the menu of the bar, kept in the browser (`localStorage`, `sweethome3d.lighting`): quality Auto, Low, Medium or High (Auto picks Low on a software renderer, else by cores and texture size, and steps down after a 12-frame probe); tone mapping Neutral or ACES; Realistic sky or Plain colour. Medium and High draw sun shadows (map 2048 and 4096) and lamps; Low draws none and has no lamps. Limits below |
| Shadows | works with limits | `lights.spec.ts`, `shadow-region.spec.ts`: the sun's and the moon's shadow at Medium and High, as long as the sun's height gives (capped at 100 m), following every edit; furniture casts from both sides, cutout leaves cast. Not at Low. A window under an overhang shows the June and December shade the maths gives (measured in the final review) |
| Lamps light their own room | works with limits | `lights.spec.ts`: a lamp with power lights the room under it and, through no wall, not the next one; at High the two nearest lamps, which cast shadows, light whatever they reach, the ground outside a window too; doors and windows take every lamp; the nearest 4 lamps at Medium and 8 at High light (the 2 nearest cast shadows at High); a lamp on a hidden level does not light. Low shows the glow only. Open-plan rooms drawn as two rooms do not share their lamps |
| Natural ground textures, grass for new homes | works | `garden.spec.ts`: five Poly Haven textures (Grass, Gravel, Soil, Paving, Decking) under "Ground" in the textures catalogue, with normal and roughness maps; a new home's ground is Grass, a home saved before keeps its ground |
| Garden catalogue: a Hedge, and trees, shrubs and plants | works with limits | the Hedge is in the repository, in the furniture catalogue under "Shrubs and hedges". The trees, shrubs and plants (24 of the 521 Poly Haven models committed in `assets/polyhaven/`, one catalogue) appear by default in `bin/dev-serve` (not with `--no-polyhaven`, which the e2e suite uses; `docs/INSTALL.md`); six of them are rows of several plants (`docs/REFACTOR.md`, "Lighting") |
| Mediterranean plants | works | `garden.spec.ts`: twelve plants made in code (olive, orange and lemon trees, two of them potted too, lavender, a row of it, rosemary, bougainvillea, oleander, agave, geraniums) in the garden catalogue, with names in English, Spanish, French and German |
| Realistic materials | works | 95 textures made from Poly Haven and ambientCG ones (CC0: floors, tiles, plaster, concrete, cladding, sheet metal and container sides in several colours, wood, worktops, fabric) in the textures catalogue, each with a normal and a roughness map, so the light shows their relief (`MaterialTexturesCatalog.json`; sources in `licenses/polyhaven/README` and `licenses/ambientcg/README`) |
| No shade | works | the bar's «No shade» button shows the 3D view in the plain colours of its surfaces, without shadows or sun; for this page only, never saved in the home |
| Export to AutoCAD (DXF) | works with limits | `dxf-export.spec.ts`, `DxfPlan.test.mjs`: the plan of each floor, side by side in one DXF file of release 12, in metres, each kind of thing on a layer named in English, Spanish, French or German (English for the other languages): the layers of the walls, doors, windows, rooms with their area, furniture, dimensions, texts, the north. The installations (power, lighting, cold and hot water, drains, air conditioning) are a proposal worked out from the rooms, the doors and the names of the pieces, marked on the plan as one to be checked; a round wall is not cut at its doors |
| A host's own additions | works | `backend-exit.spec.ts`, `catalog-tabs.spec.ts`, `container-walls.spec.ts`: a host that serves the page may give it, in its configuration, a language to start in (`language`), more catalogues (`furnitureCatalogs`, `textureCatalogs`), whose pieces may bring their floor, walls and ceiling (`wallsThickness`), be joined into one space and turned with all they hold, and stand on feet, wheels or a trailer (`standHeight`), a way back to its own pages (`backend.exit`) and tabs over the furniture catalogue (`backend.catalogTabs`), see docs/INSTALL.md, "What a host may set" |
| Generated vegetation around the home | works with limits | `vegetation.spec.ts` and the unit suites of `VegetationLayout`, `VegetationModels` and `HomeVegetation`: the 3D view draws grass tufts, flowers, bushes and trees that nobody placed, around the home and in its garden, never inside a room or on a wall. One setting for each home (`sweethome3djs-ts.vegetation` = `<density> <seed>`, with ` woody` after it for trees and bushes, in the saved home): None, Sparse, Normal or Dense, with the seed kept, so the same home shows the same garden each time; "New layout" draws another one. New homes start at Normal with grass and flowers only: trees and bushes are an option (the "Trees and bushes" box, off by default, ruling GW-1; a home saved before it reads as grass and flowers only, its trees and bushes back by one tick, same places); a home saved before the vegetation has none until it is turned on (gear menu of the bar, Vegetation; not undoable, marks the home modified). Plants grow by ground: grass on Grass, only bushes and trees on soil, nothing on gravel, paving, decking or stone; trees stand at 2.45 times their height from the house (twice it from their widest crown) and none in the quarter that faces the equator seen from the nearest wall, and no tree (and no bush near the house) throws its solstice noon shadow on the house at the home's latitude, so an overhang's shadow on a window reads as without them. Lit, shadowed (Medium and High) and tinted as the rest of the view; never picked, never in the plan or the furniture list; instanced, with caps by quality. Limits below |
| Trees and bushes of the Poly Haven catalogue at High | works with limits | `vegetation.spec.ts`, `HomeVegetation.test.mjs`: with the Poly Haven catalogue served (the default of `bin/dev-serve`; the spec routes a fixture catalogue) and the quality at High and "Trees and bushes" ticked (a grass-only garden asks for no model), the Poly Haven trees (300 cm or taller, any width; each tree takes a model whose crown fits the room its place leaves, so broad trees stand only where there is room, ruling GL-1) and bushes (at most 250 cm wide and at most twice as wide as deep) replace the made-in-code ones once all of a kind have loaded; Low and Medium never ask for them. With the Poly Haven catalogue of 2026-12-22 all five trees can appear (none of its six shrubs passes the bushes' rule, so the bushes stay made in code) |
| Furniture libraries, texture libraries, Export to SVG and OBJ, Print to PDF, photos and video | fails (not offered) | the code behind them is an empty stub upstream; the page shows no button for them |
| Import furniture (the four-step wizard), into the home and into the catalogue | works with limits | `import-furniture.spec.ts`, `import-furniture-catalog.spec.ts`, `import-furniture-kept.spec.ts`, `import-furniture-once.spec.ts`, `ImportedFurniture.test.mjs`: the toolbar's Import furniture (after Import texture) and the catalogue popup's Modify furniture... and Import furniture... open the four steps (model, rotation, attributes, icon); a model is one ZIP or KMZ, or an OBJ, DAE or 3DS file with its MTL and images chosen together; the piece goes into the home (selected, one undo) or into the catalogue (selected there, listed as text), and an imported catalogue piece is kept across a reload with Java's `furniture...#n` keys, its model and icon uploaded to `data/`. Limits: the rotation step shows one live view and three still images where Java shows four live views; no "Find models" button; in local-file mode the catalogue piece is not kept (nor textures); a catalogue piece cannot be deleted from the page; dropping model files does nothing (`docs/REFACTOR.md`, "Import furniture wizard") |

## Known limits

- **Vegetation: trees and bushes are an option, off by default (ruling GW-1).** The generated garden is grass and flowers; "Trees and bushes" (gear menu, Vegetation)
  turns on the generated trees and bushes (`<density> <seed> woody`). A home saved before this (`normal 7`) opens as grass and flowers until the box is ticked (its
  tufts and flowers keep their places; the trees and bushes come back in the same places). The box is disabled while Vegetation is None.
- **The backend is a localhost mock.** The page's backend is `bin/lib/dev-backend.php`, answered inside `bin/lib/dev-router.php` (`docs/FORK.md`): two fixed users, no real login,
  every write a POST with the CSRF header. Upstream's PHP save scripts (`writeData.php`, `deleteHome.php`, `listHomes.php`, with their path traversal and delete-by-GET) were deleted
  with the page's move to the backend contract. The router accepts only `127.0.0.1`/`localhost` and same-origin requests, and answers 404 to every `.php` path. Never expose
  this harness. Replacing it is Step 2.
- **No real login.** The mock has two fixed users, `dev` and `other` (`/login?user=`); the bare address opens design 1.
- **What a host page may add to the editor's configuration (since 2026-12-27).** Both are optional, and the mock gives neither.
  `backend.exit` (`{"url", "label"}`, an address of the page's own origin and 1 to 60 characters) puts a button with that label first in the tool bar;
  it asks about unsaved work, then goes there. `language` (`"es"`, `"pt_BR"`), beside `mode`, is the language the editor starts in whatever the
  browser's; without it the browser's is used, and English when the editor has no texts for it (Catalan, for example). A person's own choice in the
  preferences comes first. A bad value stops the page, naming it. Not translated yet: the names of the Poly Haven models.
- **Files to and from the computer (since 2026-12-21).** Upstream's server-mode page offered Save, Save as, Open and Delete against the server
  only; it now also has Open from computer, Save to computer, Import texture and Export to CSV (`docs/FORK.md`, "The file buttons"). Upstream's
  `.sh3x` export stays in its `LocalFileHomeController` mode, which the `export` test reaches by swapping the application's constructor configuration.
- **A saved design names its contents relatively.** The backend page's `.sh3x` holds `Home.xml` alone; every image, texture and model it uses is stored once under its sha256
  (`resources/<sha256>.<ext>`) and named relatively. A file saved before the conversion (absolute `http://host/...` URLs) still opens, as long as its host serves them
  (`baseline.spec.ts`).
- **Orphan resources.** The mock keeps every stored content; nothing deletes one.
- **Expected 404s.** Upstream probes locale-variant files (`localization_en.json`, `DefaultFurnitureCatalog_en.json`, `DefaultTexturesCatalog_en.json` and `_en_US.json`; in the Spanish test `localization_es_ES.json`, `DefaultFurnitureCatalog_es_ES.json`, `DefaultTexturesCatalog_es_ES.json`) and
  the backend's two answers that are not faults (the 404 of HEAD `/resources/<name>`, a content not stored yet, and of a design's file before its first save). The e2e suite allowlists exactly these 404s and fails on any other.
- **Catalogue licences are mixed.** `sh3djs/dist/lib/resources/DefaultFurnitureCatalog.json` holds 100 items, all with creator
  `eTeks`; the `license` field is:
  - 99 × `GNU GPL / CC-BY`
  - 1 × `GNU GPL / CC-BY or CC-BY`

  (counted with a Node script over the `license#N` keys; the key `license` without a number, which makes 101 keys, is the catalogue's own default entry and is not counted). Models
  may therefore be used under CC-BY (attribution required) or the GPL; before using the models in published output,
  decide how attribution is given or replace the models with our own.
- **Lighting: Low, and what each quality leaves out.** Low (what Auto gives a software renderer) draws no shadows and no lamp light; its rooms in the virtual
  visitor's view get no direct sun (the sun would shine through the walls), so they read flat and evenly lit, and window and door frames lose the sun even seen from
  outside; a terrace or patio drawn as a room with no visible ceiling loses the sun there too (open question in `docs/REFACTOR.md`, "Lighting", "For the owner").
  Frame times were measured on software renderers only: a frame at Low is 1.3 times the base's on llvmpipe (the budget), at Medium 1.4 to 1.7 times; on a real GPU they
  are not measured. The look's numbers (the shadows' darkness and blue, the grass's sheen, the interior fill) are a first setting.
- **Lighting: the sun is not Sweet Home 3D's in some zones.** For time zones with a fractional offset (India, Nepal, Newfoundland, Adelaide) and dates under another
  standard offset, the sun is where it really was; Sweet Home 3D puts it 15 to 45 minutes off (defect 849).
- **The core needs an ES2018 browser.** It compiles to ES5 but calls later built-ins (`Math.fround`, `Map`, `Intl.DateTimeFormat`'s
  `formatToParts`, a `\p{Nd}` regular expression, ...), listed in `docs/TYPING.md`, "Known limits of the declarations".
- **Exceptions of the core are `Error`s.** The bridged exceptions (`IllegalArgumentError` and the other ten of `sh3djs/src/bridges/Errors.ts`) and the core's own
  (`IllegalHomonymException`, `RecorderException`) extend `Error`, so they carry a `stack` and `String(e)` gives `"Error: <message>"`; Java's
  `getMessage()` is `e.message` (`docs/TYPING.md`, "Known limits of the declarations").
- **Language.** The e2e suite pins `en-US` (plus one Spanish test, `Spanish UI`): the first catalogue item differs by locale (es-ES lists other items first).
- **Collection listeners passed as objects cannot be removed.** JSweet wraps an object listener in a new closure at each
  `addXListener` / `removeXListener` call (45 wrapper lines in the core, none another live mismatch; property listeners are not concerned; the rule matters for page code), so `remove` never matches. `TexturesCatalog`, `FurnitureCatalog` and `HomeApplication` no longer do: their listeners may be objects (`docs/FORK.md`, defects 28, 48 and 49).
  Page and UI code must pass functions, the same one to add and to remove (`docs/TESTING.md`, "Rules for page/UI code").
- **The furniture import and modify wizard does not block, and the page copes.** In the JS edition `displayView` returns at once, so Java's step that
  selects the pieces the wizard added (`AddedFurnitureSelector.selectAddedFurniture`) would run before any piece exists. `WizardController.afterViewClosed` queues it
  and `JSWizardDialog.close` runs it through `viewClosed` (Finish, Cancel, the close button, Escape): after a catalogue import or modify the new piece is selected
  and the catalogue list scrolls to it; after Cancel nothing changes (defect 852). Code of your own that must wait for what the wizard adds does the same.
- **No recent homes.** The adapter erases `HomeRecorder.exists` (`SweetHome3DJSweetAdapter.java:157`), so `HomeController` clears
  `recentHomes` and `getRecentHomes()` is always empty (the page has no recent-homes menu).

## Pending, by hand

- **A file of Save to computer (`.sh3d`) opens in desktop Sweet Home 3D 7.5.** Not run: desktop reads a zip with a `Home.xml` entry
  (`DefaultHomeInputStream.java:266-305` at bb90e71), and the file holds every content; open one in the desktop application once.
- **Open from computer opens the chooser in every browser.** By design the chooser opens inside the click, before any question; Playwright opens a
  chooser even without a user activation, so check it once by hand in a headed Firefox or Safari (`docs/REFACTOR.md`, carried item 121).
- **An exported `.sh3x` opens in desktop Sweet Home 3D 7.5.** Not tested by the suite. Do not use the design files of the backend mock
  (`<run dir>.backend/designs/`): a saved design holds only `Home.xml`, with relative `resources/<sha256>.<ext>` URLs, so desktop Sweet Home 3D cannot show
  its models or textures. Use an **exported** file (upstream's local-file mode, `includeAllContent: true`, as the `export` test
  does): the test export of a home with 4 walls, a room with a floor texture and one catalogue piece (Bath) held `Home.xml`,
  `0/bath.obj` (the model), `1` (the piece's icon, a PNG) and `2` (the texture, a PNG), so models and textures travel inside the
  file. Open that file in the desktop application and confirm the walls, the room, the piece and the texture appear. The `export`
  test checks the zip holds `Home.xml` and the texture.
