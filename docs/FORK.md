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

## Conversion to TypeScript (2026-11-22)

The editor core (`sh3d/src/com/eteks/sweethome3d/{model,tools,viewcontroller,io}`, the Java JSweet transpiled at every build) was
converted once, on 2026-11-22, with JSweet 3.2.0 (`jsweet-transpiler-3.2.0-SNAPSHOT`, bundled upstream) into TypeScript source:
`sh3djs/src/core/`. Since then `bin/build` no longer runs JSweet or stages any Java: `applicationLibraries` (`sh3djs/build.xml`)
runs `node_modules/.bin/tsc -p tsconfig.core.json` (TypeScript 3.7.4, the version JSweet used, an exact devDependency in
`package.json`), which writes `lib/generated/SweetHome3D.js`. The JavaScript of JSweet's library candies, `lib/generated/geom.js`,
`batik-svgpathparser.js` and `swingundo.js`, is no longer extracted from the candy jars: the committed files stay as they are.
(Ant still runs the build, and the JDK still runs `PropertiesToJson`; the viewer targets of `build.xml` still call JSweet and
are not built.) Design: `docs/superpowers/specs/2026-11-22-remove-java-design.md`, "Phase A".

**Final JSweet run.** In a copy of the tree at c246be9 (`git archive HEAD` + symlinks to the repo's `node_modules` and `.tools`),
with the three `<delete dir="${jsweet-build}" />` of the copy's `build.xml` and the `trap 'rm -rf "$SCRATCH"' EXIT` of its
`bin/build` disabled: `TMPDIR=<scratch>/tmp bin/build`. Kept from `<scratch>/tmp/render-build.*/jsweet/`:

| File | Size | sha256 |
|---|---|---|
| `ts/bundle.ts` | 72,617 lines, 3,635,582 bytes, ASCII only | `c30ca78bca81705461d5d5829df05e29f79289b23691b47da98ce7b98ae4ed17` |
| `ts/bundle.d.ts` | 1,242 lines | `20d5dececcba997696e42423743c01e7d4f3fbc8207b708084986ce05b6ee815` |
| `jsweet.tmp/candies/typings/META-INF/resources/typings/j4ts-awtgeom/1.8.132-20200519/bundle.d.ts` | 8,348 lines | `2c40511ee108ae39535aeb6e9e214d109716d3f3161b6a6cebffc37f350f0185` |
| `.../j4ts-swingundo/1.8.132-20170726/bundle.d.ts` | 969 lines | `7bb26ef23c405a78cba916694992f403b3ca3e25dc9717b16bdf7cb646488fba` |
| `.../j4ts-batik-svgpathparser/1.10.0-20170726/bundle.d.ts` | 2,004 lines | `56a5b4c0a8e204ea95270d62689126f2f4f428838b12078215442708ca8cfa5a` |
| `.../bigjs/3.1.0-20170726/bundle.d.ts` | 456 lines | `b1cd5ba09f9134da48264e5583f5b4bc685616046fb6c094cc74bd4199112e6d` |

Starting point, from inside `jsweet/ts/` (the four candy typings given by path):
`tsc --target ES3 --outFile out.js bundle.d.ts bundle.ts <the 4 candy bundle.d.ts>` (3.7.4) compiles without error, and
`cmp out.js` with bb90e71's `sh3djs/lib/generated/SweetHome3D.js` finds them identical.

**Split** (`bin/lib/split-core.mjs`, a one-off kept in history):

    node bin/lib/split-core.mjs <jsweet>/ts/bundle.ts <jsweet>/ts/bundle.d.ts \
         <jsweet>/jsweet.tmp/candies/typings/META-INF/resources/typings sh3djs/src/core

- One file per top-level declaration of `bundle.ts` (column 0: `class`, `abstract class`, `interface`, `enum`, `namespace`), in the
  folder of the Java package of the `.java` file of the same name: 111 files (62 in `model/`, 45 in `viewcontroller/`, 4 in
  `io/`; no class of `tools` reaches the bundle). Each keeps the doc comment above it and the statements after it
  (`X["__class"] = ...`, `X["__interfaces"] = ...`, `X['__transients'] = ...`).
- A companion `namespace X` (Java inner classes) right after `class X` or `interface X` stays in X's file: 47 namespaces, in 46
  files (`viewcontroller/HomeView.ts` holds two).
- A declaration with no Java file of its name stays in the file before it. One case: `class AspectRatio_$WRAPPER` (JSweet's
  wrapper of the enum's values) is in `model/AspectRatio.ts`, with the enum and its `AspectRatio["_$wrappers"]` table.
- The 37 static-initializer calls after the last declaration (`..._$LI$();`, `CatalogTexture.__static_initialize()`, ...) are
  `sh3djs/src/core/zz-static-init.ts`, the last file of the list.
- Declarations: `bundle.d.ts` became `types/sweethome3djs.d.ts` (the declarations of the hand-written JS that the Java calls, from
  `sh3djs/tools/JSweet/src/def`); each candy's typings, copied as they are (they carry no licence header),
  `types/j4ts-awtgeom.d.ts`, `types/j4ts-swingundo.d.ts`, `types/j4ts-batik-svgpathparser.d.ts`, `types/bigjs.d.ts`.
- Notices: `bundle.ts` started with JSweet's `--header` (`sh3djs/tools/JSweet/header.txt`: the upstream GPL header under a
  "DO NOT MODIFY: this source code has been automatically generated from Java / with JSweet" notice). Every core file and
  `types/sweethome3djs.d.ts` starts with that header, its two "DO NOT MODIFY" lines replaced by
  `Converted from the Sweet Home 3D 7.5 Java sources with JSweet 3.2.0 on 2026-11-22, modified for sweethome3djs-ts (docs/FORK.md).`
- `sh3djs/tsconfig.core.json`: `target` ES3, `outFile` `lib/generated/SweetHome3D.js`, `types: []` (no `node_modules/@types`
  folder above the repo is read), `newLine` LF, non-strict, no `lib`; `files` = the five declaration files, then the core files in
  `bundle.ts` order (base classes first: global scripts, no modules), then `zz-static-init.ts`. The list is the build's order.

**Proof 1, split exactness** (run by the split script, which exits 1 otherwise): the written files read back in list order, each
without its notice header, appended to JSweet's header, give `bundle.ts` byte for byte. Result: `exactness check passed`. The
files were cut and written as bytes, never re-decoded.

**Proof 2, build output.** After `bin/build`:
- `git diff --stat bb90e71 -- sh3djs/dist` prints nothing: `sh3djs/dist/lib/**` is byte-identical to bb90e71's.
- `lib/generated/geom.js`, `batik-svgpathparser.js`, `swingundo.js`: unchanged since bb90e71.
- `lib/generated/SweetHome3D.js` differs from bb90e71's only in comments, the per-file notices (1,559 lines added, the two
  "DO NOT MODIFY" lines removed; every added or removed line is a comment line). Compared without comments, through esbuild
  0.25.12 without minification (which drops comments and prints the same code the same way), it is identical:

      git show bb90e71:sh3djs/lib/generated/SweetHome3D.js > old.js
      cp sh3djs/lib/generated/SweetHome3D.js new.js
      for f in old new; do node_modules/.bin/esbuild $f.js --tsconfig-raw='{}' --log-level=warning --outfile=$f.nocomments.js; done
      cmp old.nocomments.js new.nocomments.js     # no output: identical (3,149,321 bytes)

The staging of the Java files one per input directory (above, "Dev harness") went with JSweet: `tsc` reads the files in the
order `tsconfig.core.json` lists them.

## Sizes

`du -sh` after the fork edits: sh3d 33M (src 32M, libtest 836K), sh3djs 15M (before the removals: 15M). No single file over 20 MB.

## Modification notices and deployment

GPL v2 section 2(a): the upstream files this fork changed carry a dated notice, `Modified 2026-11-20 for sweethome3djs-ts: see
docs/FORK.md` (`sh3djs/build.xml`, and the banner of each file in `dev/`). The upstream licence headers are untouched. A future
deploy (Step 2) must ship the licence files (`sh3d/COPYING.TXT`, `sh3d/LICENSE.TXT`, `sh3d/THIRDPARTY-LICENSE-*`) alongside `dist/`,
with the source offer the GPL requires for the built JavaScript.
