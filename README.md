# sweethome3djs-ts

> **An unofficial fork of [Sweet Home 3D](https://www.sweethome3d.com/) JS.** It is not made, endorsed or supported by the Sweet Home 3D
> team: please do not send them this fork's bug reports. **Work in progress:** it is published as is while its conversion is under way;
> it is not released, things may break between commits, and it comes with no promise of support or follow-up.

## Credits

Credit where it is due: this editor exists because of the work of others.

- **Sweet Home 3D and Sweet Home 3D JS**, by Emmanuel Puybaret (eTeks, now Space Mushrooms), <https://www.sweethome3d.com/>, GPL v2
  or later. The editor itself (the plan, the 3D view, the dialogs, the catalogues) and most of the code are theirs: this fork
  converted it once to strict TypeScript and builds on it. The furniture models and textures it ships are eTeks's, under
  "GNU GPL / CC-BY" (© Space Mushrooms; the `creator` and `license` entries of `sh3djs/resources/Default*Catalog.json`).
- **[JSweet](https://www.jsweet.org/)** (CINCHEO, Apache 2.0): the one-time conversion of the Java core to TypeScript
  (`docs/FORK.md`; `licenses/sweethome3djs/THIRDPARTY-LICENSE-JSWEET.TXT`).
- **Java 3D's triangulator** (© 2007 Sun Microsystems, BSD licence; `licenses/sweethome3djs/THIRDPARTY-LICENSE-JAVA3D-UTILS.TXT`),
  as Sweet Home 3D JS carried it.
- **[Three.js](https://threejs.org/)** (MIT): the 3D drawing, lighting and shadows.
- **[Poly Haven](https://polyhaven.com/)** (CC0): the natural ground textures, the garden's trees, shrubs and plants, and the 521
  models of `assets/polyhaven/`, by the artists each entry names.
- **Jean Meeus, *Astronomical Algorithms***: the sun's hour angle and sidereal time, and the refraction; NOAA's
  [solar calculator](https://gml.noaa.gov/grad/solcalc/) is the reference the tests check the sun against. The moon follows the
  Astronomical Almanac's low-precision formulas, checked against Meeus's worked examples and the U.S. Naval Observatory's phase times.
- **The libraries Sweet Home 3D JS used**, which this fork replaced with its own TypeScript: [JSZip](https://stuk.github.io/jszip/),
  [glMatrix](https://glmatrix.net/) (the vector and matrix functions are written after gl-matrix 2.3.2, MIT),
  [big.js](https://github.com/MikeMcl/big.js/) and [jsXmlSaxParser](http://debeissat.nicolas.free.fr/sax.php); the SVG paths follow
  [Apache Batik](https://xmlgraphics.apache.org/batik/)'s parser; the 2D geometry and the stroke are translated from
  [OpenJDK](https://openjdk.org/) (their headers are kept: GPL v2 with the Classpath exception), and the decimal numbers and
  undo/redo follow OpenJDK's behaviour. The ZIP reader walks long Huffman codes as zlib's `puff` does.
- **Claude** (Anthropic), working through Claude Code, wrote most of the conversion, the tests and the new features; the commits
  carry its `Co-Authored-By` lines.

Sweet Home 3D® is a registered trademark of its owner; this fork is not affiliated with or endorsed by its authors, and uses the
name only to say where it comes from. The program's About box carries the same notice and credits.

## About this fork

A browser home-design editor, free to change features, catalogues and workflows. It is forked once (no upstream tracking) from Sweet Home 3D JS 7.5.2 and
the Sweet Home 3D 7.5 core, which was converted once from Java to TypeScript (`sh3djs/src/core/`).

Status: the fork builds with Node only; the whole core is strict TypeScript (no `any`, every model, io and viewcontroller file
tested against the Java it came from); no vendored library is left: every library is our own strict TypeScript (XML, zip, decimal,
vecmath, undo, SVG paths, `java.awt.geom` and the stroke), but Three.js (MIT), which the build bundles from its exact npm package. The page-code wave has begun: its plan 1 is done (a logic project for the page files that hold logic, the first one, `ShapeTools.ts`, strict and at 100 %, and a dev page with no inline style or script under a strict Content-Security-Policy that the e2e guard enforces); the rest of the page code is still upstream's JavaScript, its plan 2 is done (the library classes are plain globals, and a gate refuses a `java.*` name in code); its plan 3 is done (`core.js` is strict TypeScript bridges with plain names, the formats round as Java's and `LengthUnit` is TypeScript); its plan 3b is done (`URLContent`, `CoreTools`, `graphics2d`, `ResourceAction` and `TextureManager` are strict TypeScript, each in the project of its bundle); its plan 3c is done (`Triangulator` is strict TypeScript, pinned to Java3D 1.6.2's answers); its plan 4 is done (the files that save, open and configure are strict TypeScript, the save worker is its own script, and a saved home is byte for byte the one the JavaScript saved); its plan 5 is done (the 3D scene graph, the model loaders and manager and the 3D builders are strict TypeScript, checked against Java's own scene graph); the 3D drawing is Three.js 0.187.0 on WebGL 2 (`HTMLCanvas3D.js` is replaced by a strict TypeScript `HTMLCanvas3D` with the same methods; sharper textures, full resolution on high-DPI screens and managed colour), and the server-mode page opens from and saves to the computer, imports textures and exports the furniture list; the home's 3D view is lit by the real sun, moon and stars for the home's place and the time on a bar over the view, with shadows, lamps that light their own room, natural ground textures and a garden catalogue (the lighting plan, merged into `main` on 2026-12-22; `docs/FEATURES.md`); around the home the 3D view draws generated grass, flowers, bushes and trees, set per home on the bar (the vegetation plan, merged into `main` on 2026-12-22; `docs/REFACTOR.md`, "Vegetation"); the other page files follow.
Standalone, with no logins, and nothing is deployed. Design:
`docs/superpowers/specs/2026-11-20-render-fork-design.md`.

## Licence

GPL v2 or later, as upstream Sweet Home 3D (Copyright eTeks). Every upstream notice is kept (`COPYING.TXT`, `LICENSE.TXT`,
`THIRDPARTY-LICENSE-*`). Three.js is MIT (`licenses/three/LICENSE`, also the header of `three.min.js`). The ground textures and the garden's trees, shrubs and plants are Poly Haven's, CC0 (`licenses/polyhaven/README`). Source URLs, versions and checksums of the imported archives and of Three.js: `docs/FORK.md`.

## Layout

    sh3djs/    forked Sweet Home 3D JS: src/ (the page code: hand-written JS and the converted page `.ts` files, and core/: the editor core in TypeScript), lib/ (CSS and images), resources/; dist/ is committed build output
    licenses/  the upstream licence files, copied into sh3djs/dist/licenses/
    dev/       localhost-only harness page (its backend is the mock in bin/lib/dev-backend.php): never deployed
    bin/       build, check-build, dev-serve
    tests/e2e/ Playwright e2e tests (smoke, baseline, csp-guard)
    tests/unit/ node:test unit tests (the core's suites, the page suites in `tests/unit/page/`, the harness, the gate tools)
    docs/      FORK.md, INSTALL.md, TYPING.md, TESTING.md, AUDIT.md, FEATURES.md, FEASIBILITY.md, superpowers/{specs,plans}

Steps 1, 1b and 1c (fork, build, Java removal, core unit tests), the model, io and viewcontroller waves, the audit pass and the libraries waves are done; Steps 2 and 3 (integration into a host application, kept private; a custom interface) are pending (`CLAUDE.md`).

## Commands

    npm ci               # (also needed by npm test) esbuild 0.25.12, typescript 5.9.3, @playwright/test 1.63.0 (exact pins)
    npm test             # node:test unit tests under c8, then the exact per-file coverage record (tests/unit/core/coverage.json)
    npm run coverage:record  # rewrite the coverage record after changing tests (docs/TESTING.md)
    npm run audit:signatures  # regenerate the Java signature inventory after a core edit (docs/AUDIT.md)
    npm run names:bridges # bin/lib/bridge-names.mjs: the old Java-style bridge names (`Float`, `JavaString`, `IllegalArgumentException`, ...) still used as code (0; `--check` fails on one)
    npm run names:java   # bin/lib/java-names.mjs: the `java.*`, `javax.*` and `sun.*` code references still in the tree (0; `--check` fails on one)
    npm run build        # bin/build: tsc the core, then bundle and minify
    npm run check:build  # bin/check-build: committed output equals the build of the sources, the `any` / `@ts-expect-error` counts equal `sh3djs/typing-debt.json`, the signature inventory equals what the sources generate (`--check`), no `java.*` name in code (`bin/lib/java-names.mjs --check`), no old bridge name in code (`bin/lib/bridge-names.mjs --check`), `npm test` (coverage record included) passes on the copy, the allowlist history holds (`--check-record --git`), and the upstream JUnit originals match their sha256
    npm run dev          # bin/dev-serve: php -S on 127.0.0.1 only
    npm run e2e          # Playwright e2e tests (Chromium 1243)
