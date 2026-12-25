# sweethome3djs-ts

**A home-design editor that runs in the browser: draw the plan, furnish it, and walk around it in 3D under the real sun.**
It is a fork of Sweet Home 3D JS, converted to strict TypeScript and drawn with Three.js.

> **An unofficial fork of [Sweet Home 3D](https://www.sweethome3d.com/) JS.** It is not made, endorsed or supported by the Sweet Home 3D
> team: please do not send them this fork's bug reports. **Work in progress:** it is published as is while its conversion is under way;
> it is not released, things may break between commits, and it comes with no promise of support or follow-up.

## What it does

**Design**
- Draw walls, rooms, dimensions, labels and levels on a 2D plan; see the same home in a 3D view that follows every edit.
- Furnish from the catalogue by drag and drop, then resize, turn, colour and texture each piece.
- Import your own furniture (OBJ, DAE, KMZ, 3DS, or a zip of one, in a four-step wizard) and your own textures.
- Open and save `.sh3d` files on your computer, and export the furniture list as text for a spreadsheet.

**Light and garden**
- The 3D view is lit by the real sun, moon and stars for the home's place and time. A bar over the view sets the hour and the day,
  and the sun, sky, light and shadows move live. The sun is checked against NOAA's solar calculator.
- Shadows from the sun and the moon. Lamps light their own room, and not the next one through a wall.
- Natural ground textures, and a garden catalogue of trees, shrubs, plants and a hedge.
- Grass, flowers, bushes and trees generated around the home, set per home.

**The page**
- A dark glass look ("Weatherglass"), with a menu bar or upstream's classic toolbar, as you prefer.
- 22 languages, from upstream's translations.
- Full resolution on high-DPI screens, managed colour, and sharper textures than upstream.
- A strict Content-Security-Policy: no inline script or style, and the test suite fails on any violation.

Not offered (empty in upstream's JS too): furniture and texture libraries, SVG and OBJ export, printing to PDF, photos and videos.
The full list of what works, with the test that proves each line and the known limits, is in [`docs/FEATURES.md`](docs/FEATURES.md).

## Try it

You need Node.js (24) with npm, PHP 8.4 (only for the local server) and a browser with WebGL 2.

    npm ci            # once: exact pins, nothing else is downloaded
    npm run build     # about 15 s; writes sh3djs/dist/
    npm run dev       # http://127.0.0.1:8295/ (localhost only)

`npm run dev` assembles a scratch folder from `dev/` and `sh3djs/dist/` and serves it with `php -S` on the loopback address.
**The `dev/` folder is a local test harness, never a server to deploy:** the page it serves talks to a mock of the backend contract
(`bin/lib/dev-backend.php`), which has two fixed users and no real login. More in [`docs/INSTALL.md`](docs/INSTALL.md).

## How it is built

What was done, in order: [`docs/HISTORY.md`](docs/HISTORY.md). Where each part came from and how it was converted: [`docs/COMPONENTS.md`](docs/COMPONENTS.md).

- **The core** (the model, file formats and controllers of Sweet Home 3D 7.5) was converted once from Java to TypeScript. It is
  strict: no `any`, and every model, io and controller file is unit-tested against the Java it came from (`sh3djs/src/core/`,
  [`docs/AUDIT.md`](docs/AUDIT.md)).
- **No vendored library.** XML, zip, decimal numbers, vector maths, undo/redo, SVG paths, `java.awt.geom` and the stroke are our
  own strict TypeScript. The one exception is Three.js, which the build bundles from its exact npm package.
- **The 3D drawing** is Three.js 0.187 on WebGL 2, behind the same `HTMLCanvas3D` interface upstream's page used.
- **The page code** (the dialogs, panes and components) is being converted to strict TypeScript, one plan at a time. The 3D scene,
  the model loaders, saving and opening, the dialog toolkit, the pickers, the furniture catalogue list and the furniture table, and the
  editor's backend contract are done (plan 6); five files (about 19 700 lines: the plan, the 3D view, the menus and toolbar, the dialogs'
  factory and the application) are still upstream's JavaScript, plan 7
  ([`docs/PAGE-WAVE.md`](docs/PAGE-WAVE.md), [`docs/REFACTOR.md`](docs/REFACTOR.md)).
- **The build needs Node only:** no JDK, no Ant, no network. Its output, `sh3djs/dist/`, is committed, and a check proves it is the
  build of the sources.

The fork is one-way: it was forked once from Sweet Home 3D JS 7.5.2 and does not track upstream. What changed, and every defect found
and fixed on the way, is in [`docs/FORK.md`](docs/FORK.md).

## Tests

    npm test               # the unit suites (node:test) and the exact per-file coverage record
    npm run e2e            # the browser suite (Playwright, Chromium), in 4 shards, every spec under 20 s
    npm run check:build    # everything at once, on a clean copy of the tree (below)

- The unit suites cover the core, the libraries and the page files already converted. The coverage of each file is recorded
  exactly, and a change that lowers it fails unless it is stated.
- The browser suite drives the real page: drawing, every toolbar button, menu and dialog, files in and out, the lighting, and
  byte-for-byte pictures of the 3D view. No retries, skips or sleeps.
- `check:build` rebuilds on a copy and fails if the committed output differs. It also runs the unit suites and the typing ratchet
  (no `@ts-ignore`), and refuses any old Java name left in the code.

More in [`docs/TESTING.md`](docs/TESTING.md) and [`docs/TYPING.md`](docs/TYPING.md).

## Layout

    sh3djs/       the editor: src/ (the page code, and core/: the converted core), lib/ (styles, images), resources/ (catalogues,
                  translations, models, textures); dist/ is the committed build output
    assets/       the Poly Haven models, served beside the editor
    dev/          the local test page and harness (never deployed)
    bin/          build, check-build, dev-serve and the gate tools
    tests/unit/   the unit suites
    tests/e2e/    the browser suite
    licenses/     every licence: the fork's own (GPL v3), upstream's and third parties', copied into the build
    docs/         what works, how it is built and tested, and the record of every decision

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

## Licence and no warranty

**This fork's own work is free software under the [GNU General Public License, version 3 or later](licenses/sweethome3djs-ts/COPYING-GPL-3.0.TXT)**
(Copyright © 2026 AInvest; `SPDX-License-Identifier: GPL-3.0-or-later`). That covers every file the fork added and its changes to
upstream's files. The program as a whole is distributed under the same terms, which upstream's "version 2 or later" allows. Anyone who
passes it on, changed or not, must pass on its source under the same licence.

Upstream's files keep their own notices: Sweet Home 3D and Sweet Home 3D JS are GPL v2 or later (Copyright eTeks; `COPYING.TXT`,
`LICENSE.TXT`, `THIRDPARTY-LICENSE-*` in `licenses/`), and the code translated from OpenJDK is GPL v2 with the Classpath exception (its
headers are kept). Three.js is MIT (`licenses/three/LICENSE`, also the header of `three.min.js`). The ground textures and the Poly Haven
models are CC0 (`licenses/polyhaven/README`). The source URLs, versions and checksums of the imported archives and of Three.js are in
`docs/FORK.md`; [`licenses/sweethome3djs-ts/NOTICE`](licenses/sweethome3djs-ts/NOTICE) sums it up.

**No warranty.** This program is provided as is, WITHOUT ANY WARRANTY, without even the implied warranty of merchantability or fitness
for a particular purpose, to the extent the law allows; its authors and copyright holders are not liable for any damage that comes from
using it (sections 15 and 16 of the GPL v3). Its drawings, measurements, sun positions and shadows are for illustration: check anything
you build against a qualified professional's figures.
