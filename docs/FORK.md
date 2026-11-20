# Fork record: Sweet Home 3D 7.5 + Sweet Home 3D JS 7.5.2

One-time fork: no upstream tracking. Both projects are GPL; every upstream licence file and every file header is kept.
Imported on 2026-11-20 (commit 2, "import: ... verbatim", is the byte-identical baseline; commits 3 and 4 hold the fork edits, commits 5 and later the build and the harness).

## Sources

| Project | Version | URL | sha256 |
|---|---|---|---|
| Sweet Home 3D JS (source) | 7.5.2 | https://sourceforge.net/projects/sweethome3d/files/SweetHome3DJS-source/SweetHome3DJS-7.5.2-src.zip/download | `92601c109399bb90bc34e0138e46ac983e71f079eb140a128c2a0178628f46e8` |
| Sweet Home 3D (source) | 7.5 | https://sourceforge.net/projects/sweethome3d/files/SweetHome3D-source/SweetHome3D-7.5-src/SweetHome3D-7.5-src.zip/download | `735ce7c7b7291873432397b97ac341ef60499c1a47a108d64212c1ab91712c6d` |

Both sha256 (and md5/sha1) values equal those SourceForge publishes on the folder listing pages
(`.../files/SweetHome3DJS-source/` and `.../files/SweetHome3D-source/SweetHome3D-7.5-src/`).

## Layout

- `sh3djs/`: the whole Sweet Home 3D JS 7.5.2 source tree (build with Ant from there).
- `sh3d/`: the part of the Sweet Home 3D 7.5 Java project that `sh3djs/build.xml` reads: `src/` (JSweet input and resources),
  `libtest/` (`jnlp.jar`, `AppleJavaExtensions.jar` are on the transpiler classpath; the other libtest jars came along), and all
  licence files (`COPYING.TXT`, `LICENSE.TXT`, `THIRDPARTY-LICENSE-*`, `README.TXT`).

## Left out of sh3d/ (the JS build never reads it)

`lib/` (84 MB of desktop jars: Java3D, iText, sunflow, ...), `install/` (installer files), `deploy/`, `include/`, `test/`,
`freehep-vectorgraphics-svg-*-src-diff.zip`, `sunflow-*-src-diff.zip`, `build.xml`.

## Fork edits (commits 3 and 4)

- Removed `sh3djs/deployIncrementalHomeRecorder/` (JSP server), `.settings/`, `.classpath`, `.project`.
- `sh3djs/build.xml`: removed the targets `applicationJspDeploy`, `applicationJspDeployTest`, `applicationJspBuild` (and the
  `debug` property, the `../SweetHome3D/install/SweetHome3D-*.jar` copy, and the header/`sourceArchive` entries that only served
  them); every `../SweetHome3D/` became `../sh3d/`. 
- Commit 4: removed `sh3djs/tools/deploy/` (JSP-only server code) and the unused `SweetHome3D-version` property. `sh3djs/tools/json/` stays (build.xml uses it).
- `.gitignore`: `sh3djs/install/` is a build output, but `sh3djs/install/viewer/` holds upstream sources that `viewerBuild`
  reads, so it is now tracked (the verbatim commit lacks those 3 files, which the skeleton's ignore rule hid).
- Build commit (`build: transpile and minify from source ...`): `sh3djs/build.xml` minifies with esbuild instead of the
  downloaded YUI Compressor, drops the jsdoc targets and `applicationPhpDeploy`, replaces `applicationPhpBuild` (a zip with the
  PHP server) by `applicationDist` (`dist/lib/` only), opens javac's internals to JSweet under JDK 17, and runs
  `PropertiesToJson` in a scratch directory instead of editing its hard-coded `../SweetHome3D/src`, and normalizes the model
  zips it writes (`bin/lib/zip-normalize.mjs`: entries in name order, fixed times). Details: `docs/INSTALL.md`.
  No upstream Java or JS source changed.

## Dev harness

- Upstream's `sh3djs/deployDirectHomeRecorder/{index.html,writeData.php,listHomes.php,deleteHome.php}` moved (git mv) to `dev/`
  and got a `LOCALHOST ONLY: unauthenticated, path traversal; never deploy` banner (a `//` line after `<?php`, an HTML comment
  before the upstream header); nothing else changed. They are served only by `bin/dev-serve` on 127.0.0.1. The
  `bin/lib/dev-router.php` guards it against cross-site requests and DNS rebinding; run it only while needed. The
  `sourceArchive` entries for the old folder were removed from `sh3djs/build.xml`.

- `bin/build` stages JSweet's Java inputs one file per directory in sorted order (`jsweet-input` property in `sh3djs/build.xml`),
  so the generated bundle is the same whatever filesystem it is built on; `lib/generated/SweetHome3D.js` and
  `dist/lib/sweethome3d.min.js` were regenerated once with the new class order (same code, reordered).

## Sizes

`du -sh` after the fork edits: sh3d 33M (src 32M, libtest 836K), sh3djs 15M (before the removals: 15M). No single file over 20 MB.

## Modification notices and deployment

GPL v2 section 2(a): the upstream files this fork changed carry a dated notice, `Modified 2026-11-20 for sweethome3djs-ts: see
docs/FORK.md` (`sh3djs/build.xml`, and the banner of each file in `dev/`). The upstream licence headers are untouched. A future
deploy (Step 2) must ship the licence files (`sh3d/COPYING.TXT`, `sh3d/LICENSE.TXT`, `sh3d/THIRDPARTY-LICENSE-*`) alongside `dist/`,
with the source offer the GPL requires for the built JavaScript.
