# Install and build

`npm run build` (`bin/build`) builds the editor from source: `tsc` compiles the logic project (the TypeScript core, `sh3djs/src/core/`, then the converted page `.ts` files) into one script, a
build intermediate in a scratch folder, and `bin/lib/build-dist.mjs` concatenates it with the hand-written sources, minifies with
esbuild and fills `sh3djs/dist/lib/` with the minified scripts and the resources they need, and `sh3djs/dist/licenses/`.
`sh3djs/dist/` is committed. Run the build after any change in `sh3djs/src`, then commit sources and output together.

## Prerequisites (on PATH)

| Tool | Version used | Why |
|---|---|---|
| Node.js + npm | Node 24.16.0, npm 11.13.0 | tsc, esbuild, `bin/lib/build-dist.mjs`, Playwright |
| PHP CLI | 8.4 | only for `npm run dev` (upstream's PHP scripts, localhost only), not for the build |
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
2. `bin/lib/build-dist.mjs`: first checks the load order of every script `dev/index.html` loads, in the page's order (a global read while a script loads must be defined by an earlier part, `bin/lib/load-order.mjs`; a script the page loads that the build does not know stops it), then concatenates and minifies with esbuild, each file preceded by the licence header of its sources, into
   `dist/lib/`; builds `dist/lib/three.min.js` with `bin/lib/build-three.mjs` (esbuild bundles `sh3djs/src/three/three-entry.mjs`, the classes of the
   npm package `three` 0.187.0 the drawing uses, as one script defining the global `Three`, with the package's MIT notice as its header: the only
   third-party script, built from `node_modules/`, never vendored; `docs/FORK.md`, "Sources"); copies the files at the top of `sh3djs/lib/`
   (`sweethome3djs.css`, `lighting-bar.css` (the time and season bar; `dev/index.html` links it), images; no third-party script is kept there; a folder there stops the build), `sh3djs/resources/` as `dist/lib/resources/`, and `licenses/` as
   `dist/licenses/`. Every file is handled as bytes. Details: `docs/FORK.md`, "Node build, frozen resources, vendored libraries".

`sh3djs/dist/` holds `lib/`: the scripts `dev/index.html` loads (`core.min.js`,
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

`bin/dev-serve [--port N] [--keep] [--assets <asset folder>]` (`npm run dev`): assembles `${RENDER_DEV_DIR:-${TMPDIR:-/tmp}/render-dev}` from `dev/*` and
`sh3djs/dist/*` and runs `php -S 127.0.0.1:N` there (default 8295, foreground, loopback only). Saved homes go to its `data/`
(wiped at each start unless `--keep`). The directory name must start with `render-dev`, otherwise the script refuses before
deleting anything. The PHP in `dev/` has no authentication: never expose it (`docs/FORK.md`). `bin/lib/dev-router.php` answers 403 to any request whose Host is not `127.0.0.1:N`/`localhost:N`, that is cross-site (`Sec-Fetch-Site`) or whose `Origin` is foreign, so a web page in your browser cannot reach the save scripts. The router serves every HTML page itself, under a strict Content-Security-Policy (`default-src 'self'`, no inline script or style; the e2e guard fails on any violation), answers 404 for a path that is no file and 400 for a control character in the path, serves `dev/main.js` and `dev/editor.css` (the editor starts from the JSON configuration in `index.html`) and collects the policy's `/__csp-report` reports in a private directory (`RENDER_DEV_REPORTS`, made by `bin/dev-serve`); still run it only while needed. A symlinked `RENDER_DEV_DIR` is refused.

`npm run e2e` (`bin/lib/run-e2e.mjs`) starts its own four `bin/dev-serve` on ports 8320, 8321, 8322 and 8323, which must be free (it checks them first and never
reuses a running server); with arguments it runs one process on 8320 (`docs/TESTING.md`, "The e2e suite").

`bin/dev-serve` copies `dist/` and `dev/` only when it starts. After `npm run build` (or an edit of `dev/`) restart it, or it keeps serving the old code; `--keep` keeps the saved homes across the restart.

## Garden models: the asset folder and `--assets`

The build ships the garden that fits in the repository (the lighting design, `docs/superpowers/specs/2026-12-21-lighting-design.md`,
section 10): the five natural ground textures of `sh3djs/resources/NaturalTexturesCatalog.json` (Poly Haven, CC0; their sources in
`sh3djs/resources/textures/natural/SOURCES.json` and `licenses/polyhaven/README`), which a new home gets as its ground (Grass), and the
Hedge of `sh3djs/resources/GardenCatalog.json` (zipped by `bin/lib/build-dist.mjs` into `dist/lib/resources/garden/hedge.zip`). The dev page
always lists both catalogues.

The trees, shrubs and plants are too large for the repository (tens of megabytes): they come from an **asset folder** kept outside it,
whose `catalogue/` holds a furniture catalogue of Poly Haven models converted for the editor (`PolyHavenCatalog.json`, `models/<id>.zip`,
`icons/<id>.png`; made by a converter that is not part of this repository). Its path is a parameter, never written into a tracked file.

    node bin/lib/vegetation-catalog.mjs --catalogue <asset folder>/catalogue --out <asset folder>
    bin/dev-serve --assets <asset folder>

`bin/lib/vegetation-catalog.mjs` keeps the pieces that `sh3djs/resources/vegetation-list.json` lists (24 ids, under "Trees", "Shrubs and
hedges" and "Plants"; `--list <file>` reads another list), and writes `<out>/vegetation/`: `VegetationCatalog.json` (the ids kept, the
category of the list, models at `assets/vegetation/models/<id>.zip!/model.obj`, icons at `assets/vegetation/icons/<id>.png`) and the copied
files. It replaces that folder at each run and leaves the rest of `<out>` alone. It exits 1, writing nothing, when a listed id is not in the
catalogue or its model or icon is missing (naming it), and 2 on a bad argument.

With the quality at High, the trees (height 300 cm or more, of any width: each tree takes a model whose crown fits the room its place leaves) and bushes (at most 250 cm wide and at most twice as wide as deep) of this catalogue also replace the made-in-code ones of the generated vegetation (`docs/REFACTOR.md`, "Vegetation"); Low and Medium never load them. A broad tree stands only where its crown fits (clear of the house and of the solstice noon shadows), narrower ones nearer the house; a tree with no model that fits stays made in code. A shrub outside the bushes' shape is left out (with the Poly Haven list of 2026-12-22 none of the shrubs qualifies, so the bushes stay made in code).

`bin/dev-serve --assets <dir>` copies `<dir>/vegetation` into the run directory's `assets/vegetation` (hard links when it can) and adds
`"furnitureCatalogs": ["assets/vegetation/VegetationCatalog.json"]` to the editor configuration of its `index.html` (`bin/lib/dev-config.mjs`);
`dev/main.js` loads those catalogues after the default and garden ones. Without `<dir>/vegetation/VegetationCatalog.json` it exits 2.
