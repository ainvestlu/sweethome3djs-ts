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

Then, once, in the repo root: `npm ci` (esbuild 0.25.12, typescript 5.9.3 and @playwright/test 1.63.0, exact pins).

No JDK, no Ant and no download: the build needs nothing beyond `node_modules/`.

`npm test` runs the unit tests (`tests/unit/`, node:test); it needs `npm ci` first (the harness compiles the core with `typescript` and measures it with c8, both from `node_modules/`). After the suites it checks the per-file coverage record `tests/unit/core/coverage.json` exactly (`docs/TESTING.md`).

## Build

    npm ci          # once
    npm run build   # = bin/build

Time on this machine: about 4 s. If a build fails half way, restore the committed output with `git checkout -- sh3djs/dist`.

What it does:

1. `node bin/lib/compile-projects.mjs <scratch>`: each project of the table `PROJECTS` of `bin/lib/core-files.mjs`, in order: the bridges project (`sh3djs/tsconfig.bridges.json`, into `Bridges.js`), the zip library (`sh3djs/tsconfig.zip.json`, into `Zip.js`), the recorder project (`sh3djs/tsconfig.recorder.json`, into `Recorder.js`), then the logic project (`sh3djs/tsconfig.logic.json`: the core,
   then the converted page files, in the order the config lists its files; into `SweetHome3D.js`), global scripts, no modules. The scratch folder is `$TMPDIR/render-build.XXXXXX` (default `/tmp`), deleted on exit;
   nothing is written in the repo. `types: []` in the config keeps tsc from reading a `node_modules/@types` folder above the
   checkout (the core is a set of global browser scripts: Node's types must not leak into it).
2. `bin/lib/build-dist.mjs`: first checks the load order of every script `dev/index.html` loads, in the page's order (a global read while a script loads must be defined by an earlier part, `bin/lib/load-order.mjs`; a script the page loads that the build does not know stops it), then concatenates and minifies with esbuild, each file preceded by the licence header of its sources, into
   `dist/lib/`; copies the files at the top of `sh3djs/lib/` (`sweethome3djs.css`, images; no third-party script is left; a
   folder there stops the build), `sh3djs/resources/` as `dist/lib/resources/`, and `licenses/` as
   `dist/licenses/`. Every file is handled as bytes. Details: `docs/FORK.md`, "Node build, frozen resources, vendored libraries".

`sh3djs/dist/` holds `lib/`: the scripts `dev/index.html` loads (`core.min.js`,
`zip.min.js` (the zip library alone, which the recorder's web worker imports too), `triangulator.min.js`, `graphics2d.min.js`, `recorderworker.min.js`, `sweethome3d.min.js`),
`sweethome3djs.css`, the images of `lib/` (`close.png`, `menu.png`, `navigationPanel.png`, `search.gif`) and `resources/`; and
`licenses/`. No PHP and no HTML.

`sh3djs/resources/` holds committed sources (frozen catalogue and translation JSON, models, textures): no build regenerates them. No vendored
library is left: every library is our own TypeScript (`docs/FORK.md` "Our own libraries").

## bin/check-build and bin/dev-serve

`bin/check-build` (`npm run check:build`): copies the tracked files of the **working tree** (your uncommitted edits to tracked
files included, untracked files not) to `${TMPDIR:-/tmp}/render-check.XXXXXX`, shares `node_modules/` by symlink, runs
`bin/build` there and compares `sh3djs/dist` with the working tree's. Exit 0 when identical; exit 1
listing the differing files. It runs the typing ratchet on the copy (`docs/TYPING.md`: `any` and `@ts-expect-error` counts must equal `sh3djs/typing-debt.json`, no `@ts-ignore`/`@ts-nocheck`) and exits 1 naming found vs allowed. It also runs `npm test` on the copy (the unit suites and the exact coverage record, `docs/TESTING.md`); a failing suite or a record that differs from the run exits 1 before the build. It regenerates the Java signature inventory from the copy (`java-signatures.mjs --check`, `docs/AUDIT.md`), runs the record check against the repository's history (`--check-record --git`), and requires `tests/unit/upstream-junit/` to hold exactly its 10 `.java` files and `resources/homeTest.xml`, each pinned by sha256. It also exits 1, before building, when the tree tracks any `*.java`, `*.jar` or `build.xml` file. On a clean tree this is the same as checking HEAD. The copy is deleted on every exit.

`bin/dev-serve [--port N] [--keep]` (`npm run dev`): assembles `${RENDER_DEV_DIR:-${TMPDIR:-/tmp}/render-dev}` from `dev/*` and
`sh3djs/dist/*` and runs `php -S 127.0.0.1:N` there (default 8295, foreground, loopback only). Saved homes go to its `data/`
(wiped at each start unless `--keep`). The directory name must start with `render-dev`, otherwise the script refuses before
deleting anything. The PHP in `dev/` has no authentication: never expose it (`docs/FORK.md`). `bin/lib/dev-router.php` answers 403 to any request whose Host is not `127.0.0.1:N`/`localhost:N`, that is cross-site (`Sec-Fetch-Site`) or whose `Origin` is foreign, so a web page in your browser cannot reach the save scripts. The router serves every HTML page itself, under a strict Content-Security-Policy (`default-src 'self'`, no inline script or style; the e2e guard fails on any violation), answers 404 for a path that is no file and 400 for a control character in the path, serves `dev/main.js` and `dev/editor.css` (the editor starts from the JSON configuration in `index.html`) and collects the policy's `/__csp-report` reports in a private directory (`RENDER_DEV_REPORTS`, made by `bin/dev-serve`); still run it only while needed. A symlinked `RENDER_DEV_DIR` is refused.

`bin/dev-serve` copies `dist/` and `dev/` only when it starts. After `npm run build` (or an edit of `dev/`) restart it, or it keeps serving the old code; `--keep` keeps the saved homes across the restart.
