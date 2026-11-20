# Install and build

`npm run build` (`bin/build`) builds the editor from source: JSweet transpiles the Java core (`sh3d/src`) into
`sh3djs/lib/generated/`, esbuild minifies, and `sh3djs/dist/lib/` receives the minified scripts with the resources they need.
Both output folders are committed. Run it after any change in `sh3d/src` or `sh3djs/src`, then commit sources and output together.

## Prerequisites (on PATH)

| Tool | Version used | Why |
|---|---|---|
| Node.js + npm | Node 24.16.0, npm 11.13.0 | esbuild (minification), the tsc that JSweet runs, the zip time fix, Playwright |
| `curl`, `tar`, `sha256sum`, `sha512sum` | any | first build: fetch the tools below |
| PHP CLI | 8.4 | only for `npm run dev` (upstream's PHP scripts, localhost only), not for the build |

Then, once, in the repo root: `npm ci` (esbuild 0.25.12 and @playwright/test 1.63.0, exact pins).

No JDK and no Ant need to be installed: `bin/build` fetches them.

## `.tools/` (git-ignored)

`bin/lib/tools.sh` downloads each tool on first use, checks it against a checksum hard-coded in that file, and unpacks it into
`.tools/` (about 420 MB). Later builds use the copies and download nothing.

| Folder | What | Checked against |
|---|---|---|
| `.tools/apache-ant-1.10.15/` | Apache Ant 1.10.15 (binary) | sha512 published by Apache (`apache-ant-1.10.15-bin.tar.gz.sha512`) |
| `.tools/jdk-17.0.21.1+2/` | Eclipse Temurin JDK 17.0.21.1+2, Linux x64 | sha256 published by Adoptium (API and the release's `.sha256.txt`) |
| `.tools/jsweet-home/.jsweet.v3-node_modules/` | TypeScript 3.7.4, the tsc that the JSweet 3.2.0-SNAPSHOT transpiler requires | sha512 of the npm registry tarball (its `integrity`) |

Ant's own build (`sh3djs/build.xml`) downloads nothing. Upstream's YUI Compressor download is replaced by esbuild, and the
jsdoc targets (which downloaded the JSDoc Toolkit) are removed.

## Why a JDK 17 and these settings

Found on 2026-11-20, building on Debian 13 with Node 24 and the system's OpenJDK 21:

1. **The system Java is a JRE** (`openjdk-21-jre-headless`): there is no `javac`, which Ant's `<javac>` and the JSweet
   transpiler both need, and no root to install a JDK. Hence the pinned Temurin 17 in `.tools/`, used only by the build
   (`bin/build` sets `JAVA_HOME` and `PATH` for its own process).
2. **JSweet under JDK 17** stopped at once:

       fatal error in transpiler
       java.lang.ExceptionInInitializerError
       Caused by: java.lang.RuntimeException: Fatal error - cannot access legacy Javac API
       Caused by: java.lang.reflect.InaccessibleObjectException: Unable to make field public com.sun.tools.javac.code.Type
       com.sun.tools.javac.tree.JCTree.type accessible: module jdk.compiler does not "exports com.sun.tools.javac.tree" to
       unnamed module

   JSweet reaches into javac's internals, which JDK 16 and later refuse. `build.xml` passes
   `--add-opens=jdk.compiler/com.sun.tools.javac.<package>=ALL-UNNAMED` to the transpiler's JVM.
3. **JSweet installs TypeScript itself.** Missing tsc, it runs `npm install typescript@3.7.4` into
   `~/.jsweet.v3-node_modules` (network, outside the repo). `build.xml` gives the transpiler `user.home=.tools/jsweet-home`,
   where `ensure_jsweet_typescript` has put the checked 3.7.4 tarball and the `tsc-version` file JSweet reads, so no
   `npm install` runs.
4. **tsc picked up foreign types.** With JSweet's build folder under `sh3djs/tools/JSweet/build`, tsc (which runs there)
   loaded `node_modules/@types/node` from a parent folder (this checkout sits inside another repository, which has one)
   and failed with 1514 errors such as `node_modules/@types/node/util.d.ts(1808,47): error TS1109: Expression expected.`
   (TypeScript 3.7 cannot parse today's Node types). `bin/build` makes a fresh scratch folder
   `$TMPDIR/render-build.XXXXXX` (default `/tmp`), holding JSweet's build folder (`jsweet/`) and PropertiesToJson's working
   folder (`json/`, below). It checks that no `node_modules/@types` folder sits above it and deletes it on exit.
5. **Node 24** needed no change: tsc 3.7.4 and esbuild run on it.

Two more build-config fixes, needed on any machine:

- `tools/json`'s `PropertiesToJson` (it writes the catalogues and translations as JSON) reads `../SweetHome3D/src`, upstream's
  folder name, hard-coded in its source. Rather than edit upstream code, `build.xml` runs it in a scratch working directory
  (the `json-build` property: `sh3djs/tools/json/build` by default, `<scratch>/json` under `bin/build`) holding copies of
  `../sh3d/src` (without `.java` files) and `src/*.properties` under the names it expects, then copies its output into
  `lib/resources/`.
- It also zips the furniture models with the build's clock as entry times, and the parts of a multi-part model (6 in the
  default catalogue) in the order the filesystem lists them, which differs between ext4 and tmpfs.
  `bin/lib/zip-normalize.mjs` rewrites each zip with its entries in name order and every entry time at 1980-01-01 00:00
  (the compressed data is copied as is), so the output is byte-identical whatever the clock and the filesystem of the
  scratch folder (checked: `TMPDIR=/tmp`, tmpfs, and `TMPDIR=/var/tmp`, ext4, give the same sha256 for all 482 files).

## Build

    npm ci          # once
    npm run build   # = bin/build

Time on this machine (tools already in `.tools/`): about 15 s, of which JSweet takes about 13 s. The first build adds the
downloads (about 200 MB, mostly the JDK).

What it does (`sh3djs/`, Ant target `applicationDist`, one Ant run):

1. `applicationResources`: empties and refills `lib/resources/` (patterns, cursors, icons, catalogues and translations as JSON,
   furniture models, textures). Git-ignored: it is a build intermediate, copied into `dist/lib/resources/`.
2. `applicationLibraries`: JSweet transpiles `sh3d/src` into `lib/generated/SweetHome3D.js`, `geom.js`,
   `batik-svgpathparser.js`, `swingundo.js`.
3. `applicationDistribution`: concatenates and minifies with esbuild (`node_modules/.bin/esbuild <in> --minify`), each file
   preceded by the licence header of its sources, into `dist/lib/`.
4. `applicationDist`: copies the rest of `lib/` (third-party minified libraries, `sweethome3djs.css`, images, `resources/`)
   into `dist/lib/`.

`sh3djs/dist/` holds only `lib/`: the scripts `dev/index.html` loads (`big.min.js`, `gl-matrix-min.js`,
`jszip.min.js`, `jsXmlSaxParser.min.js`, `core.min.js`, `geom.min.js`, `stroke.min.js`, `swingundo.min.js`,
`batik-svgpathparser.min.js`, `triangulator.min.js`, `graphics2d.min.js`, `recorderworker.min.js`, `sweethome3d.min.js`),
`sweethome3djs.css`, the images of `lib/` (`close.png`, `menu.png`, `navigationPanel.png`, `search.gif`) and `resources/`.
No PHP and no HTML.

Scratch folders (`sh3djs/install/distBuild`, and `$TMPDIR/render-build.XXXXXX`) are deleted on success (the latter on any
exit). A failed run does not leave the tree clean, though: `applicationConcat` deletes the tracked `dist/` (`build.xml`) and
`lib/generated` may be half-rewritten. Restore them with `git checkout -- sh3djs/dist sh3djs/lib/generated`. Running `ant` by
hand without `-Djsweet-build=... -Djson-build=...` uses `sh3djs/tools/JSweet/build` and `sh3djs/tools/json/build`
(git-ignored), and hits the `@types` failure above when the checkout sits inside another npm project.

The viewer targets (`viewerBuild` and the ones it depends on) were converted the same way (esbuild, output in
`install/viewerDist`) but are not part of `bin/build` and have not been run since; they would also rewrite
`lib/generated/geom.js` and `batik-svgpathparser.js` with the viewer's transpilation.

JSweet lists the files of an input directory in the order the filesystem returns them, which changed the order of the classes
in `SweetHome3D.js` between a checkout on ext4 and a copy on tmpfs. `bin/build` therefore stages the 144 Java files (140 of `sh3d/src` and 4 of JSweet's `def`) it
transpiles one per input directory, in sorted order (`-Djsweet-input`, `sh3djs/build.xml`): the output no longer depends on the
filesystem or the checkout's location (`bin/check-build` proves it, from a tmpfs copy).

## bin/check-build and bin/dev-serve

`bin/check-build` (`npm run check:build`): copies the tracked files of the **working tree** (your uncommitted edits to tracked
files included, untracked files not) to `${TMPDIR:-/tmp}/render-check.XXXXXX`, shares `node_modules/` and `.tools/` by symlink, runs
`bin/build` there and compares `sh3djs/lib/generated` and `sh3djs/dist` with the working tree's. Exit 0 when identical; exit 1
listing the differing files. On a clean tree this is the same as checking HEAD. The copy is deleted on every exit.

`bin/dev-serve [--port N] [--keep]` (`npm run dev`): assembles `${RENDER_DEV_DIR:-${TMPDIR:-/tmp}/render-dev}` from `dev/*` and
`sh3djs/dist/*` and runs `php -S 127.0.0.1:N` there (default 8295, foreground, loopback only). Saved homes go to its `data/`
(wiped at each start unless `--keep`). The directory name must start with `render-dev`, otherwise the script refuses before
deleting anything. The PHP in `dev/` has no authentication: never expose it (`docs/FORK.md`). `bin/lib/dev-router.php` answers 403 to any request whose Host is not `127.0.0.1:N`/`localhost:N`, that is cross-site (`Sec-Fetch-Site`) or whose `Origin` is foreign, so a web page in your browser cannot reach the save scripts; still run it only while needed. A symlinked `RENDER_DEV_DIR` is refused.

`bin/dev-serve` copies `dist/` and `dev/` only when it starts. After `npm run build` (or an edit of `dev/`) restart it, or it keeps serving the old code; `--keep` keeps the saved homes across the restart.
