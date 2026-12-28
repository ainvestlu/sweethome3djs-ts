# Install and build

`npm run build` (`bin/build`) builds the editor from source: `tsc` compiles the logic project (the TypeScript core, `sh3djs/src/core/`, then the converted page `.ts` files) into one script, a
build intermediate in a scratch folder, and `bin/lib/build-dist.mjs` concatenates it with the hand-written sources, minifies with
esbuild and fills `sh3djs/dist/lib/` with the minified scripts and the resources they need, and `sh3djs/dist/licenses/`.
`sh3djs/dist/` is committed. Run the build after any change in `sh3djs/src`, then commit sources and output together.

## Prerequisites (on PATH)

| Tool | Version used | Why |
|---|---|---|
| Node.js + npm | Node 24.16.0, npm 11.13.0 | tsc, esbuild, `bin/lib/build-dist.mjs`, Playwright |
| PHP CLI | 8.4 | only for `npm run dev` (the dev router and the backend mock, localhost only), not for the build |
| A browser with WebGL 2 | Chromium 1243 for the e2e suite (installed with Playwright 1.63.0) | the 3D view, the model preview and the plan icons are drawn by Three.js on WebGL 2: without it the 3D view's constructor throws `"No WebGL"` and the plan shows no 3D view (`PlanComponent.WEBGL_AVAILABLE` asks for `webgl2`; ruling T3-D) |

Then, once, in the repo root: `npm ci` (esbuild 0.25.12, typescript 5.9.3, @playwright/test 1.63.0, three 0.187.0 and @types/three 0.187.0, exact pins).

No JDK, no Ant and no download: the build needs nothing beyond `node_modules/`.

`npm test` runs the unit tests (`tests/unit/`, node:test); it needs `npm ci` first (the harness compiles the core with `typescript` and measures it with c8, both from `node_modules/`). After the suites it checks the per-file coverage record `tests/unit/core/coverage.json` exactly (`docs/TESTING.md`).

## Build

    npm ci          # once
    npm run build   # = bin/build

Time on this machine: about 16 s (2026-12-21). If a build fails half way, restore the committed output with `git checkout -- sh3djs/dist`.

What it does:

1. `node bin/lib/compile-projects.mjs <scratch>`: each project of the table `PROJECTS` of `bin/lib/core-files.mjs`, in order: the bridges project (`sh3djs/tsconfig.bridges.json`, into `Bridges.js`), the zip library (`sh3djs/tsconfig.zip.json`, into `Zip.js`), the recorder project (`sh3djs/tsconfig.recorder.json`, into `Recorder.js`), then the logic project (`sh3djs/tsconfig.logic.json`: the core,
   then the converted page files, in the order the config lists its files; into `SweetHome3D.js`), then the other projects of the table, the last one
   `three` (`sh3djs/tsconfig.three.json`, the 3D drawing on Three.js, after the view project), global scripts, no modules. The scratch folder is `$TMPDIR/render-build.XXXXXX` (default `/tmp`), deleted on exit;
   nothing is written in the repo. `types: []` in the config keeps tsc from reading a `node_modules/@types` folder above the
   checkout (the core is a set of global browser scripts: Node's types must not leak into it).
2. `bin/lib/build-dist.mjs`: first checks the load order of every script `page/index.html` loads, in the page's order (a global read while a script loads must be defined by an earlier part, `bin/lib/load-order.mjs`; a script the page loads that the build does not know stops it), then concatenates and minifies with esbuild, each file preceded by the licence header of its sources, into
   `dist/lib/`; builds `dist/lib/three.min.js` with `bin/lib/build-three.mjs` (esbuild bundles `sh3djs/src/three/three-entry.mjs`, the classes of the
   npm package `three` 0.187.0 the drawing uses, as one script defining the global `Three`, with the package's MIT notice as its header: the only
   third-party script, built from `node_modules/`, never vendored; `docs/FORK.md`, "Sources"); copies the files at the top of `sh3djs/lib/`
   (`sweethome3djs.css`, `lighting-bar.css` (the time and season bar; `page/index.html` links it), images; no third-party script is kept there; a folder there stops the build), `sh3djs/resources/` as `dist/lib/resources/`, and `licenses/` as
   `dist/licenses/`. Every file is handled as bytes. Details: `docs/FORK.md`, "Node build, frozen resources, vendored libraries".

`sh3djs/dist/` holds `lib/`: the scripts `page/index.html` loads (`core.min.js`,
`zip.min.js` (the zip library alone, which the recorder's web worker imports too), `triangulator.min.js`, `graphics2d.min.js`, `recorderworker.min.js`, `three.min.js`, which the page loads right before `sweethome3d.min.js`, and `sweethome3d.min.js`),
`sweethome3djs.css`, `lighting-bar.css`, the images of `lib/` (`close.png`, `menu.png`, `navigationPanel.png`, `search.gif`) and `resources/`; and
`licenses/` (upstream's and, since the Three.js drawing, `licenses/three/LICENSE`, and since the lighting plan `licenses/polyhaven/README`). No PHP and no HTML.

`sh3djs/resources/` holds committed sources (frozen catalogue and translation JSON, models, textures): no build regenerates them. No vendored
library is left: every library is our own TypeScript (`docs/FORK.md` "Our own libraries"), but Three.js, which the build bundles from its exact npm
package.

## bin/check-build and bin/dev-serve

`bin/check-build` (`npm run check:build`): copies the tracked files of the **working tree** (your uncommitted edits to tracked
files included, untracked files not) to `${TMPDIR:-/tmp}/render-check.XXXXXX`, shares `node_modules/` by symlink, runs
`bin/build` there and compares `sh3djs/dist` with the working tree's. Exit 0 when identical; exit 1
listing the differing files. It runs the typing ratchet on the copy (`docs/TYPING.md`: `any` and `@ts-expect-error` counts must equal `sh3djs/typing-debt.json`, no `@ts-ignore`/`@ts-nocheck`) and exits 1 naming found vs allowed. It also runs `npm test` on the copy (the unit suites and the exact coverage record, `docs/TESTING.md`); a failing suite or a record that differs from the run exits 1 before the build. It regenerates the Java signature inventory from the copy (`java-signatures.mjs --check`, `docs/AUDIT.md`), runs the record check against the repository's history (`--check-record --git`), and requires `tests/unit/upstream-junit/` to hold exactly its 10 `.java` files and `resources/homeTest.xml`, each pinned by sha256. It also exits 1, before building, when the tree tracks any `*.java`, `*.jar` or `build.xml` file. On a clean tree this is the same as checking HEAD. The copy is deleted on every exit.

`bin/dev-serve [--port N] [--keep] [--no-polyhaven]` (`npm run dev`): assembles `${RENDER_DEV_DIR:-${TMPDIR:-/tmp}/render-dev}` from `dev/*` and
`sh3djs/dist/*` and runs `php -S 127.0.0.1:N` there (default 8295, foreground, loopback only). The designs the page saves go to the backend mock's data, `<run dir>.backend`
(wiped at each start unless `--keep`). It also serves the committed Poly Haven catalogue ("Garden models" below) unless `--no-polyhaven`. The directory name must start with `render-dev`, otherwise the script refuses before
deleting anything. The mock backend has no real login: never expose it (`docs/FORK.md`). The router also answers the backend contract's mock (`bin/lib/dev-backend.php`: `/designs`, `/resources`, `/preferences`, `/login`, and the editor at `/?design=<id>`; two fixed users, data in `<run dir>.backend`, never served; `docs/REFACTOR.md`, P6-T6-1 to P6-T6-3): localhost only. `bin/lib/dev-router.php` answers 403 to any request whose Host is not `127.0.0.1:N`/`localhost:N`, that is cross-site (`Sec-Fetch-Site`) or whose `Origin` is foreign, so a web page in your browser cannot reach the backend mock. The router serves every HTML page itself, under a strict Content-Security-Policy (`default-src 'self'`, no inline script or style; the e2e guard fails on any violation), answers 404 for a path that is no file and 400 for a control character in the path, serves `page/main.js` and `page/editor.css` (the editor starts from the JSON configuration in `index.html`) and collects the policy's `/__csp-report` reports in a private directory (`RENDER_DEV_REPORTS`, made by `bin/dev-serve`); still run it only while needed. A symlinked `RENDER_DEV_DIR` is refused.

`npm run e2e` (`bin/lib/run-e2e.mjs`) starts its own four `bin/dev-serve` on ports 8320, 8321, 8322 and 8323, which must be free (it checks them first and never
reuses a running server); with arguments it runs one process on 8320 (`docs/TESTING.md`, "The e2e suite").

**The mock replaces upstream's PHP scripts.** The harness no longer holds any PHP script of upstream's (`writeData.php`, `deleteHome.php`, `listHomes.php` and the rest were deleted in plan 6): the page saves, opens, locks and recovers designs through the backend contract, answered on localhost by the mock `bin/lib/dev-backend.php` behind the router (`docs/TESTING.md`, "The backend mock and the page code's suites"). `dev/` holds the harness page (`index.html`, `main.js`, `editor.css`, `designs.css`, `fidelity-worker.js`) and nothing that runs on a server; the mock has two fixed users and no real login, and nothing of it is ever deployed. A host that embeds the editor provides its own backend for the same contract (`docs/superpowers/specs/2026-12-12-editor-conversion-design.md`, section 5).

`bin/dev-serve` copies `dist/` and `dev/` only when it starts. After `npm run build` (or an edit of `dev/`) restart it, or it keeps serving the old code; `--keep` keeps the saved homes across the restart.

## Garden models: the committed Poly Haven catalogue

The build ships the garden that fits in the repository (the lighting design, `docs/superpowers/specs/2026-12-21-lighting-design.md`,
section 10): the five natural ground textures of `sh3djs/resources/NaturalTexturesCatalog.json` (Poly Haven, CC0; their sources in
`sh3djs/resources/textures/natural/SOURCES.json` and `licenses/polyhaven/README`), which a new home gets as its ground (Grass), and the
Hedge of `sh3djs/resources/GardenCatalog.json` (zipped by `bin/lib/build-dist.mjs` into `dist/lib/resources/garden/hedge.zip`).

The Poly Haven models are in the repository too (ruling AR-1): `assets/polyhaven/` holds all 521 converted models (CC0), one furniture catalogue,
`PolyHavenCatalog.json`, with `models/<id>.zip` and `icons/<id>.png` (about 297 MB; the zips and PNGs are marked binary in `.gitattributes`). Each
id is in it once. The 24 ids of `sh3djs/resources/vegetation-list.json` carry that list's category ("Trees", "Shrubs and hedges", "Plants"), every other
piece its own "Poly Haven - ..." category; model and icon paths are written as the page serves the folder (`assets/polyhaven/models/<id>.zip!/model.obj`,
`assets/polyhaven/icons/<id>.png`). Two catalogues holding the same id would load only the first and hide the other, which is why there is one.

    bin/dev-serve                       # serves assets/polyhaven and registers its catalogue
    bin/dev-serve --no-polyhaven        # serves and asks for nothing of it (the e2e suite)

`bin/dev-serve` links the folder into its run directory as `assets/polyhaven` (a symbolic link, never a copy: the e2e run directories are in `/tmp`, a RAM
disk) and adds `"furnitureCatalogs": ["assets/polyhaven/PolyHavenCatalog.json"]` to the editor configuration of its `index.html`
(`bin/lib/dev-config.mjs`); `page/main.js` loads that catalogue after the default and garden ones. The router (`bin/lib/dev-router.php`) serves the files under
the link and nothing else outside the run directory, with its foreign-host and cross-site refusals unchanged. The e2e suite starts every server with
`--no-polyhaven`: a page that lists 521 more pieces fetches 521 icons, so `vegetation.spec.ts` routes its own small fixture catalogue
(`tests/e2e/fixtures/vegetation/`). A deployment of the editor serves `assets/polyhaven/` under the page's folder and lists its catalogue in the page's
configuration, as the dev page does.

**What a host may set.** A host that serves the page writes the JSON of its `editor-config` block (`EditorBootstrap.configurationOf`, `BackendSettings.read`; a wrong value
stops the page, naming it). All of these are optional:

- `language`: the language the editor starts in (`es`, `pt_BR`), before the browser's; a person's own choice in the preferences comes first.
- `furnitureCatalogs`, `textureCatalogs`: lists of catalogue addresses, relative to the page's base, loaded after the editor's own.
  A piece may be a building, a container or a prefabricated house: with `wallsThickness#n` (cm, from its outline inwards, so all of it is counted), placing it also adds, in one
  undoable step, its floor and four joined walls, so doors and windows go in its sides; the plan shows the piece as an outline, and a click on the outline takes all it holds.
  Optional: `wallsFloorThickness#n` (cm: its floor is this much above its level; give the same as `dropOnTopElevation#n`, so furniture and doors stand on it),
  `wallsCeilingThickness#n` (cm: its ceiling is the floor of the level above, made when there is none, so its own level shows its inside), `wallsInset#n` (cm between the outline
  and the walls), `wallsLayers#n` (from outside to inside, `25 50:#e3b84f 15:#b98a55 10`: shares of the thickness, the layers between the two outer ones with their colour; shown
  where the wall is cut and along its top) and `wallsOutside#n`, `wallsInside#n`, `wallsFloor#n` (a texture id of the catalogues or `#rrggbb`).
  Such pieces have two buttons in the tool bar, shown in a home that has one. *Join containers* makes one space of the selected one and the nearest beside it (less than 30 cm
  apart, as high, on the same level): it is moved against the other, the walls between them go and the floors and ceilings meet; from then on they are taken together.
  *Turn container* turns it, or those joined, a quarter with all it holds.
  A piece with `standHeight#n` (cm: how high above the ground is what rests on it) is a stand: feet, wheels, a trailer. The containers of a level with a stand under one of them go up
  to the highest of these, with all they hold and the levels above, in the same undoable step, whichever was placed first; without a stand they come down. The stands and what is
  outside stay on the ground, but walls and floors drawn outside on that level go up with it. The height is the catalogue's at each change, in proportion for a stand that was resized.
- `backend.exit`: `{"url": …, "label": …}`, a button before the tool bar that leads back to the host.
- `backend.catalogTabs`: 2 to 6 of `{"label": …, "prefix": …}`, tabs over the furniture catalogue. A piece belongs to the first tab whose `prefix` starts its id; exactly
  one tab has the prefix `null` and takes the rest. Each tab keeps its own search and category; an empty one cannot be chosen.

**Refreshing the folder** from the output of the converter (a tool that is not part of this repository; its output is a `catalogue/` folder with
`PolyHavenCatalog.json`, `models/` and `icons/`). The path is a parameter, never written into a tracked file:

    node bin/lib/vegetation-catalog.mjs --catalogue <converter output>/catalogue --out assets/polyhaven

The tool checks every id is unique and a plain `polyhaven#<id>`, every model and icon exists, every id of the list is present and every category of the
list is one of the three, rewrites the categories of the listed ids, writes the paths relative to the page, and replaces the catalogue, `models/` and `icons/`
of `--out` (nothing else there). It writes nothing and exits 1 naming each problem of the data, and exits 2 on a bad argument. `--list <file>` reads another list.
`tests/unit/vegetation-catalog.test.mjs` also checks the committed folder (521 pieces, no id twice, every file there, the 24 ids under their category).

`bin/check-build` leaves `assets/polyhaven/` out of its RAM copy of the tracked files and links it in (like `node_modules`). Only the two suites that check the committed catalogue (`vegetation-catalog`, `dev-config`) look at it, through that link; no gate and no test writes there (their output folders are in the system temp directory).

With the quality at High, the trees (height 300 cm or more, of any width: each tree takes a model whose crown fits the room its place leaves) and bushes (at most 250 cm wide and at most twice as wide as deep) of the categories "Trees" and "Shrubs and hedges" also replace the made-in-code ones of the generated vegetation when the option "Trees and bushes" is on (`docs/REFACTOR.md`, "Vegetation"); Low and Medium never load them. A broad tree stands only where its crown fits (clear of the house and of the solstice noon shadows), narrower ones nearer the house; a tree with no model that fits stays made in code. A shrub outside the bushes' shape is left out (with the Poly Haven list of 2026-12-22 none of the shrubs qualifies, so the bushes stay made in code).
