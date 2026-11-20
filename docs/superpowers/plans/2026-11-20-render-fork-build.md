# sweethome3djs-ts Step 1 (fork and build) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A new git repo holding a one-time fork of Sweet Home 3D 7.5 (Java) and Sweet Home 3D JS 7.5.2. The editor is built from source on this machine, runs on localhost, and its essential functions are proven by a browser test.

**Architecture:** Upstream code is imported once into `sh3d/` (Java core) and `sh3djs/` (the JS editor). The import commit is kept verbatim as a reference baseline, and our changes come after it. `bin/build` runs upstream's Ant build (JSweet transpiles the Java into JS), with esbuild in place of the downloaded yuicompressor. The generated and minified output is committed, and `bin/check-build` proves it matches the sources. `bin/dev-serve` puts a localhost-only harness together in a run dir outside the repo: upstream's `index.html` and its three unsafe PHP scripts, which are never deployed. Playwright drives the real editor.

**Tech Stack:** JDK 21 (installed), Apache Ant 1.10.15 (pinned tarball, `.tools/`), JSweet 3.2.0-SNAPSHOT (bundled upstream), Node 24, esbuild 0.25.12, Playwright 1.63.0 with the installed Chromium 1243, PHP 8.4 CLI built-in server.

**Spec:** `docs/superpowers/specs/2026-11-20-render-fork-design.md` (Step 1 section; Steps 2 and 3 are out of scope here)

## Global Constraints

- The repo is independent (`git init` in `<repo>`), and another repository ignores `/sweethome3djs-ts/`.
- Commit as `git -c user.name="AInvest" -c user.email="197125361+ainvestlu@users.noreply.github.com" commit …`, ending with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- GPL v2+: every upstream licence file is kept (`COPYING.TXT`, `LICENSE.TXT`, `THIRDPARTY-LICENSE-*.TXT`), and every upstream file header is left untouched.
- Upstream sources:
  - `https://sourceforge.net/projects/sweethome3d/files/SweetHome3DJS-source/SweetHome3DJS-7.5.2-src.zip/download`
  - `https://sourceforge.net/projects/sweethome3d/files/SweetHome3D-source/SweetHome3D-7.5-src/SweetHome3D-7.5-src.zip/download`
  - The sha256 of each is recorded in `docs/FORK.md` and checked against SourceForge's published md5/sha1 for that file.
- Nothing is deployed in Step 1. The upstream PHP (`writeData.php`, `listHomes.php`, `deleteHome.php`) lives only in `dev/`, with a "localhost only, never deploy" header comment added above the upstream header. `dev-serve` binds `127.0.0.1` only.
- Runtime data (homes, prefs) never lives in the repo: the run dir is `${RENDER_DEV_DIR:-${TMPDIR:-/tmp}/render-dev}` and must start with `render-dev` (the script refuses anything else, as it wipes it).
- Downloads at build time: none, apart from the one-time Ant tarball, which is checked against the sha512 that Apache publishes and recorded in `bin/build`. yuicompressor and the jsdoc task are removed from `build.xml`.
- npm pins are exact: `esbuild@0.25.12`, `@playwright/test@1.63.0`.
- No Docker.

## Review Focus

1. **Non-ASCII names.** A home saved as «Casa Árbol ñ» must list, reopen and delete correctly (upstream URL-encodes names and the PHP writes them raw). Test in Task 5.
2. **Imported textures and models.** A home with an imported texture image must save its resources (`writeResourceURL`) and reopen with the texture. Test in Task 5.
3. **A deterministic build.** Two builds in a row must produce byte-identical output, or `check-build` is flaky. Test in Task 4.
4. **Localhost only.** `dev-serve` must not be reachable on a non-loopback address. Test in Task 4 (a `curl` to the machine's LAN IP fails).
5. **Reload after save.** Reloading the page after a save must reopen the saved home, not the auto-recovered copy or an empty home. Test in Task 5.

---

### Task 1: Repo skeleton

**Files:**
- Create: `.gitignore`, `README.md`, `CLAUDE.md`, `package.json`, `package-lock.json`
- Modify: `<other-repo>/.gitignore` (another repository)

- [ ] **Step 1:** Run `git init -b main` in `sweethome3djs-ts/`. Add `/sweethome3djs-ts/` to another repository's `.gitignore` under an `# Own repo` comment.
- [ ] **Step 2:** `.gitignore` gets `.tools/`, `node_modules/`, `.playwright-mcp/`, `tests/e2e/.artifacts/`, `sh3djs/tools/JSweet/build/`, `sh3djs/install/`.
- [ ] **Step 3:** `package.json` (private, no `"type"` change) with devDependencies `esbuild 0.25.12` and `@playwright/test 1.63.0`. The scripts are `build` (`bin/build`), `check:build` (`bin/check-build`), `dev` (`bin/dev-serve`) and `e2e` (`playwright test`). Run `npm install` to produce the lockfile.
- [ ] **Step 4:** `README.md` covers the purpose (a browser home-design editor), the GPL notice, the layout and the commands. `CLAUDE.md` gives the repo rules: the one-time fork, never deploying `dev/`, rebuilding after any change in `sh3d/src` or `sh3djs/src`, the commit identity, and that Steps 2 and 3 are pending.
- [ ] **Step 5: Verify.** `git -C <other-repo> status --short` no longer lists `sweethome3djs-ts/`, and `npm ls` shows both pins.
- [ ] **Step 6: Commit** (this repo): the skeleton plus `docs/superpowers/{specs,plans}`. **Commit** (another repository): `.gitignore` only, with the message `chore: ignore sweethome3djs-ts (its own repo)`.

### Task 2: One-time upstream import

**Files:**
- Create: `sh3d/**`, `sh3djs/**`, `docs/FORK.md`

- [ ] **Step 1:** Download both zips into the scratchpad, each into its own empty directory. Compute sha256 and check it against SourceForge's published checksum for the file. Stop if they differ.
- [ ] **Step 2: Import verbatim.**
  - `SweetHome3DJS-7.5.2-src/*` → `sh3djs/`.
  - From `SweetHome3D-7.5-src/`, take what the JS build reads → `sh3d/`. Find it by grepping `sh3djs/build.xml` for `../SweetHome3D`: at least `src/`, `libtest/jnlp.jar`, `libtest/AppleJavaExtensions.jar`, the licence files, and every other path that grep names.
  - Commit as `import: Sweet Home 3D 7.5 + Sweet Home 3D JS 7.5.2, verbatim` (this is the reference baseline).
- [ ] **Step 3: Fork edits.**
  - Remove `deployIncrementalHomeRecorder/`, the `applicationJsp*` targets, `.settings/`, `.classpath` and `.project`.
  - `build.xml`: `../SweetHome3D` → `../sh3d`.
- [ ] **Step 4:** `docs/FORK.md` records:
  - both URLs, versions and sha256 values, and the import date (2026-11-20);
  - what was left out and why;
  - "one-time fork: no upstream tracking".
- [ ] **Step 5: Verify.** `grep -rn "SweetHome3D/" sh3djs/build.xml` finds no `../SweetHome3D` paths, and `du -sh sh3d sh3djs` is noted in FORK.md.
- [ ] **Step 6: Commit** `fork: drop the JSP mode, point the build at sh3d/`.

### Task 3: `bin/build` (transpile, concatenate, minify)

**Files:**
- Create: `bin/build`, `bin/lib/tools.sh`
- Modify: `sh3djs/build.xml`
- Produces (committed): `sh3djs/lib/generated/*`, `sh3djs/dist/` (the minified `lib/*.min.js` and the resources the `applicationPhpBuild` zip contains)

**Interfaces:**
- Produces:
  - `bin/build`: exit 0 and the output above. It is idempotent.
  - `bin/lib/tools.sh` provides `ensure_ant` (it sets `ANT` to `.tools/apache-ant-1.10.15/bin/ant`, after downloading and checking with sha512 on first use).
  - The `dist/` layout, which Task 4 reads: `sh3djs/dist/lib/{big.min.js,gl-matrix-min.js,jszip.min.js,jsXmlSaxParser.min.js,core.min.js,geom.min.js,stroke.min.js,swingundo.min.js,batik-svgpathparser.min.js,triangulator.min.js,graphics2d.min.js,recorderworker.min.js,sweethome3d.min.js,sweethome3djs.css}` plus `dist/lib/resources/**`. These are exactly the scripts `deployDirectHomeRecorder/index.html` loads.

- [ ] **Step 1:** In `build.xml`, replace the yuicompressor calls (`install-yuicompressor` and its uses in the `*Distribution` targets) with an `<exec>` of `node_modules/.bin/esbuild <in> --minify --outfile=<out>`. Remove the `jsdoc` targets. Change `applicationPhpBuild` to write `dist/` instead of a zip.
- [ ] **Step 2:** `bin/build` runs `ensure_ant`, then `$ANT applicationLibraries` and the distribution target, from `sh3djs/`. It uses `set -euo pipefail` and prints the elapsed time.
- [ ] **Step 3: Run `bin/build`.** If JSweet fails under JDK 21 or Node 24, add `ensure_jdk17` or `ensure_node_lts` to `tools.sh` (pinned Temurin 17 / Node 22 LTS tarball, checksum-verified, into `.tools/`). Record which was needed and the exact error in `docs/INSTALL.md`.
- [ ] **Step 4: Verify.**
  - `node --check` passes on every `sh3djs/dist/lib/*.js`.
  - `sh3djs/lib/generated/SweetHome3D.js` exists.
  - `grep -c "class PlanController\|PlanController = " sh3djs/lib/generated/SweetHome3D.js` ≥ 1.
- [ ] **Step 5:** `docs/INSTALL.md` lists the prerequisites (JDK, Node, PHP CLI), what `.tools/` holds, the build time, and how to rebuild.
- [ ] **Step 6: Commit** `build: transpile and minify from source (esbuild instead of yuicompressor)`, including the generated and dist output.

### Task 4: `bin/check-build` and `bin/dev-serve`

**Files:**
- Create: `bin/check-build`, `bin/dev-serve`, `dev/index.html`, `dev/writeData.php`, `dev/listHomes.php`, `dev/deleteHome.php`

**Interfaces:**
- Consumes: `bin/build` and the `dist/` layout (Task 3).
- Produces:
  - `bin/check-build`: exit 0 when the committed `sh3djs/lib/generated` and `sh3djs/dist` equal a fresh build. Otherwise exit 1, naming the differing files.
  - `bin/dev-serve [--port N]` (default 8295) assembles `$RUN = ${RENDER_DEV_DIR:-${TMPDIR:-/tmp}/render-dev}` from `dev/*` and `sh3djs/dist/*`, then runs `php -S 127.0.0.1:N -t $RUN`. Homes land in `$RUN/data/`. With `--keep` the data is not wiped; otherwise `$RUN` is wiped first.

- [ ] **Step 1:** `dev/` holds upstream's `deployDirectHomeRecorder/` files, byte for byte (the `git diff` against the import commit shows only the added banner lines). Each file gets a `LOCALHOST ONLY: unauthenticated, path traversal; never deploy (docs/FORK.md)` banner.
- [ ] **Step 2:** `bin/check-build` copies the repo's tracked files to a temp dir (`git worktree add --detach` into the scratch area, or `git archive`), runs `bin/build` there, `diff -r`s both output dirs against the committed ones, and cleans up.
- [ ] **Step 3: Determinism (Review Focus 3).**
  - Run `bin/check-build` twice on a clean tree. It must exit 0 both times.
  - Then append a comment to a `sh3djs/dist/lib/sweethome3d.min.js` copy in the working tree, run it, and expect exit 1 naming that file. Then revert.
  - If JSweet output is not deterministic (timestamps, hash order), make it so in `build.xml`/`bin/build` (strip the timestamped header, sort inputs), not in the check.
- [ ] **Step 4: Localhost only (Review Focus 4).** Start `bin/dev-serve`.
  - `curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:8295/` returns `200`.
  - `curl --max-time 3 http://$(hostname -I | awk '{print $1}'):8295/` fails to connect.
  - A `RENDER_DEV_DIR=/tmp/other` start is refused.
- [ ] **Step 5: Commit** `dev: localhost-only harness and build check`.

### Task 5: Playwright smoke of the essential functions

**Files:**
- Create: `playwright.config.ts`, `tests/e2e/smoke.spec.ts`, `tests/e2e/fixtures/texture.png` (a 64×64 PNG we make ourselves)

**Interfaces:**
- Consumes: `bin/dev-serve` (Task 4), run as Playwright `webServer` on port 8295 with a fresh `RENDER_DEV_DIR`.
- Inspects state through the page's `application` global (`application.getHomes()[0]` → `getWalls()`, `getRooms()`, `getFurniture()`, `getName()`). Actions go through the real UI (toolbar buttons, mouse on `#home-plan`, drag from `#furniture-catalog-list`, `prompt()` answered with `page.on('dialog')`).

Config:
- `chromium` project only;
- `use.launchOptions.executablePath` unset (Playwright 1.63.0 finds Chromium 1243 in `~/.cache/ms-playwright`);
- `retries: 0`;
- `workers: 1`;
- artifacts in `tests/e2e/.artifacts/`.

Tests, each with its assertions:
- [ ] **Step 1:** `editor loads`. There are no page errors and no console errors, `#home-plan` and `#home-3D-view` are visible, and the 3D canvas has a WebGL context (`canvas.getContext('webgl')` non-null in `page.evaluate`).
- [ ] **Step 2:** `draw walls and a room`.
  - Create walls mode: click 4 points plus a double-click to close the shape. `getWalls().length === 4`.
  - Create rooms mode: double-click inside. `getRooms().length === 1`, with an area > 0.
- [ ] **Step 3:** `furniture and texture`.
  - Drag the first catalogue item onto the plan. `getFurniture().length === 1`.
  - Change its width through the modify dialog to 600 mm. `getFurniture()[0].getWidth() === 60` (cm).
  - Import `fixtures/texture.png` as the floor texture of the room through the room dialog. `getRooms()[0].getFloorTexture() !== null`.
- [ ] **Step 4:** `save, reload, open (Review Focus 2 and 5)`.
  - Save as `Casa Árbol ñ` (Review Focus 1).
  - `$RUN/data/` now holds `Casa Árbol ñ.sh3x` (or its encoded form; assert the file exists through `listHomes.php`'s JSON, which contains `"Casa Árbol ñ"`) and the texture resource file.
  - `page.reload()`, then Open → `Casa Árbol ñ`. The home has 4 walls, 1 room, 1 piece 60 cm wide, and the floor texture is set and its image loads (no 404 in `page.on('response')`).
- [ ] **Step 5:** `save as, list, delete`.
  - Save as `Casa 2`. The Open dialog lists both names.
  - Delete `Casa 2` through the editor's UI. `listHomes.php` returns only `Casa Árbol ñ`.
- [ ] **Step 6:** `export`. Use the editor's download/export action (the `downloadLink` path in `SweetHome3DJSApplication.js`): a download fires, its filename ends with `.sh3x` (or `.sh3d`), its first bytes are `PK`, and the zip holds `Home.xml`.
- [ ] **Step 7:** Run `npm run e2e`. Every test passes, with no retries, `waitForTimeout` or `test.skip`; waiting uses `expect.poll` on `application` state.
- [ ] **Step 8: Commit** `test(e2e): essential editor functions on the localhost harness`.

### Task 6: FEATURES.md and FEASIBILITY.md

**Files:**
- Create: `docs/FEATURES.md`, `docs/FEASIBILITY.md`

- [ ] **Step 1:** `FEATURES.md` covers:
  - each Task 5 function, with its status (works / works with limits / fails, plus the evidence: test name);
  - known limits: the upstream PHP is unsafe and localhost only; there is no login; the default catalogue's models have mixed licences (list the licence fields found in `sh3djs/dist/lib/resources/DefaultFurnitureCatalog.json`, or wherever the catalogue lives);
  - which `.sh3x` → desktop Sweet Home 3D 7.5 check is pending and done by hand by the user.
- [ ] **Step 2:** `FEASIBILITY.md` covers:
  - where each kind of change lives: toolbar and menus (`sh3djs/src/HomePane.js`, `SweetHome3DJSApplication.js`), dialogs (`JSViewFactory.js`), catalogue (`DefaultFurnitureCatalog` JSON, `FurnitureCatalogListPanel.js`), snapping and magnetism and placement (`sh3d/src/.../viewcontroller/PlanController.java`, needing a rebuild), 3D (`HomeComponent3D.js`, `scene3d.js`);
  - the measured rebuild time (from Task 3);
  - line counts of `sh3djs/src/*.js` and of the generated bundle, plus the count of `innerHTML` uses and inline scripts (input for the Step 2 study);
  - 8–12 questions for the user's demo (the workflow habits that decide the work).
- [ ] **Step 3:** Run `bin/check-build && npm run e2e` one last time. Both pass.
- [ ] **Step 4: Commit** `docs: features, limits and feasibility after step 1`.
