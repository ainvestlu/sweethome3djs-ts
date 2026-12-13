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

This section is the layout at import. Since 2026-11-22 (below) the Java core `sh3d/`, Ant's `sh3djs/build.xml` and JSweet's `sh3djs/tools/` are
deleted from the tree (git history keeps them) and the editor core is TypeScript in `sh3djs/src/core/`.

- `sh3djs/`: the whole Sweet Home 3D JS 7.5.2 source tree (built with Ant from there).
- `sh3d/`: the part of the Sweet Home 3D 7.5 Java project that `sh3djs/build.xml` read: `src/` (JSweet input and resources),
  `libtest/` (`jnlp.jar`, `AppleJavaExtensions.jar` were on the transpiler classpath; the other libtest jars came along), and all
  licence files (`COPYING.TXT`, `LICENSE.TXT`, `THIRDPARTY-LICENSE-*`, `README.TXT`).
- `licenses/`: since 2026-11-22 the upstream licence files, moved (git mv) out of `sh3d/` into `licenses/sweethome3d/`
  (`COPYING.TXT`, `LICENSE.TXT`, `THIRDPARTY-LICENSE-*`) and out of `sh3djs/` into `licenses/sweethome3djs/` (same names);
  `sh3djs/README.TXT` stayed (upstream's text, kept verbatim: its build instructions, JDK, Ant and `build.xml`, are obsolete); `sh3d/README.TXT` was deleted with `sh3d/`. "Node build" below.

## Removed with Java (2026-11-22)

Deleted from the tree by the Java removal (git history keeps them; list from `git diff --name-status --diff-filter=D bb90e71 95e2bf6`):

- `sh3d/` whole: `sh3d/src/` (the Java sources and their `.properties`), `sh3d/libtest/`, `sh3d/README.TXT`; its licence files were moved to `licenses/sweethome3d/`.
- `sh3djs/tools/JSweet/`, `sh3djs/tools/json/`, `sh3djs/tools/JSDocTemplate/` (the transpiler, its jars and adapters, the JSON tool, the JSDoc template).
- `sh3djs/build.xml` (Ant).
- `sh3djs/install/viewer/` (the viewer product).
- `sh3djs/test/` (upstream's manual test pages and their resources).
- `sh3djs/src/*.properties` (frozen as JSON in `sh3djs/resources/`).
- `sh3djs/lib/generated/SweetHome3D.js` (the transpiler's output; the core is now built from `sh3djs/src/core/`).
- `bin/lib/split-core.mjs`, `bin/lib/tools.sh`, `bin/lib/zip-normalize.mjs`, and the `.tools/` provisioning (JDK, Ant, JSweet downloads).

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
`package.json`) (TypeScript 5.9.3 since "TypeScript 5.9.3" below), which writes `lib/generated/SweetHome3D.js`. The JavaScript of JSweet's library candies, `lib/generated/geom.js`,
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
- `sh3djs/tsconfig.core.json`: `target` ES3 (ES5 since "TypeScript 5.9.3" below), `outFile` `.tsc-out/SweetHome3D.js` (git-ignored, so a bare `tsc -p` leaves no untracked file; `bin/build` overrides it), `types: []` (no `node_modules/@types`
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

## Node build, frozen resources, vendored libraries (2026-11-22)

Since this step `bin/build` runs no Ant and no Java: `node_modules/.bin/tsc -p sh3djs/tsconfig.core.json --outFile
<scratch>/SweetHome3D.js` (the config's `outFile` is overridden, so nothing is written in the repo), then
`node bin/lib/build-dist.mjs <scratch>/SweetHome3D.js <scratch>/dist-build`, which does what `applicationDist` of
`sh3djs/build.xml` did: the concatenation lists of `applicationConcat` and `recorderWorkerConcat`, esbuild 0.25.12 `--minify
--log-level=warning` on each file, each minified file preceded by the licence header Ant's filterchains wrote (the first 24, 41
or 19 lines of `core.js`, `Triangulator.js`, `graphics2d.js` or `SweetHome3DJSApplication.js` with the file name replaced by
`<name>.min.js  version 7.5.2`; the JSweet line of each vendored file; lines 15–17 of `THIRDPARTY-LICENSE-BATIK.TXT` between
`/*` and `*/`), the files of `sh3djs/lib/`, `sh3djs/resources/` as `dist/lib/resources/`, and `licenses/` as `dist/licenses/`.
Every file is handled as bytes. Two differences in how esbuild is called, neither changing a byte: the input is given on stdin
(esbuild's transform API, which reads no file: Ant's run picked up any `tsconfig.json` above the input's folder, and a
`tsconfig.json` with `strict` above a checkout or `$TMPDIR` added `"use strict";` to every minified file), and `--sourcefile`
names the input in warnings.

- **Resources frozen.** `sh3djs/resources/` (460 files, 6.9 MB: catalogue and translation JSON, 93 model zips, textures, icons,
  cursors, patterns) is the `lib/resources/` that the last Ant build wrote (`applicationResources`: `PropertiesToJson` and the
  zip normalizer), committed as source. It was taken from a fresh build of a copy of 6746b08 (`git archive` + symlinked
  `node_modules` and `.tools`) and is byte-identical to bb90e71's `sh3djs/dist/lib/resources/` (same git tree,
  `d4fcd2259692739d9073db740fb2eddcd49dd4c2`). The `.properties` files are no longer read by any build.
- **Vendored libraries.** (As of 2026-11-22; on 2026-12-12 the libraries wave replaced `batik-svgpathparser.js` and `swingundo.js` by our own TypeScript, so `geom.js` alone remains in `lib/vendor/`.) `sh3djs/lib/vendor/` held the JavaScript of three JSweet "candies", moved (git mv) from
  `sh3djs/lib/generated/`, unchanged since bb90e71. Each is the `bundle.js` of a jar that upstream bundled in
  `sh3djs/tools/JSweet/lib/`, byte for byte (`unzip -p <jar> META-INF/resources/webjars/<artifact>/<version>/bundle.js`):

  | File | Bytes | sha256 | From jar (sha256) | Licence |
  |---|---|---|---|---|
  | `geom.js` | 1,080,158 | `bb01f68b4dadab0ac71ad3d54ecd26a8250a12adf888998ffd77c70587aea54b` | `j4ts-awtgeom-1.8.132-20200519.jar` (`1e26915e81afbb23cf5ae207227faf14c95971a3b325973666ed6be8928c1191`), JSweet 2.3.8-SNAPSHOT | `java.awt.geom` of OpenJDK 8: GPL v2 with the Classpath exception, `licenses/sweethome3djs/THIRDPARTY-LICENSE-OPEN-JDK.TXT` |
  | `batik-svgpathparser.js` | 265,438 | `e6d0f0e2f8ce433d9d597da34f8f3b1b93482ba9e4dd489dceabe907d490466b` | `j4ts-batik-svgpathparser-1.10.0-20170726.jar` (`817409cd92c8f8cd732d5e4d64296108397ec22bf6cbcde5d3f337bd137d0b59`), JSweet 2.0.0-rc1 | a subset of Apache Batik: Apache License 2.0, `licenses/sweethome3djs/THIRDPARTY-LICENSE-BATIK.TXT` |
  | `swingundo.js` | 64,120 | `de0390f308fb889e242d41428803709cfb4cc145dd90cbbff9a88e7e6bd53bcb` | `j4ts-swingundo-1.8.132-20170726.jar` (`a40162e5328507a1eb45b061079f1b2e1699684423dfbf517a1455000118686a`), JSweet 2.0.0-rc1 | `javax.swing.undo` of OpenJDK 8: GPL v2 with the Classpath exception, `licenses/sweethome3djs/THIRDPARTY-LICENSE-OPEN-JDK.TXT` |

  The jars hold no licence file and their `pom.xml` (`org.jsweet.candies.j4ts`) has no `<licenses>` element; the terms above
  are the ones upstream states for these files (`THIRDPARTY-LICENSE-OPEN-JDK.TXT` and `THIRDPARTY-LICENSE-BATIK.TXT` name them
  by their old paths, `lib/generated/...`; the licence texts are kept verbatim). J4TS, the JSweet project these candies come
  from, is Apache 2.0 (`THIRDPARTY-LICENSE-JSWEET.TXT`). The files themselves carry no notice; `geom.min.js` and
  `swingundo.min.js` get `core.js`'s GPL header and `batik-svgpathparser.min.js` the Apache header, as upstream's build did.
- **`sh3djs/lib/generated/` is gone** from git: `SweetHome3D.js` is a build intermediate in the scratch directory (identical to
  6746b08's committed one, `cmp`), the three libraries were in `lib/vendor/` (today `geom.js` only).
- **Licences shipped.** `sh3djs/dist/licenses/{sweethome3d,sweethome3djs}/` is new build output, a copy of `licenses/`.

**Proof** (after `bin/build`):
- `git diff --stat bb90e71 -- sh3djs/dist` lists only the 36 added files of `sh3djs/dist/licenses/`; `sh3djs/dist/lib/**` is
  byte-identical to bb90e71's.
- `diff -r sh3djs/resources sh3djs/dist/lib/resources` and `diff -r licenses sh3djs/dist/licenses`: no output.
- `bin/check-build` (now comparing `sh3djs/dist` only) passes, also with `TMPDIR` under a folder holding a `tsconfig.json`.

## TypeScript 5.9.3 (2026-11-22)

Since this step the core compiles with TypeScript 5.9.3 (`typescript` 5.9.3, an exact devDependency, a pinned exact version; 3.7.4 is gone from `package.json`) with `target` ES5 (it was ES3), still non-strict. Not a newer
target: the hand-written JS calls converted constructors as plain functions (`UserPreferences.call(this, ...)`,
`HomeController.call(this, ...)`, `FurnitureCatalog.call(this)`, ...), which native classes refuse.

**The 30 errors.** `tsc -p sh3djs/tsconfig.core.json --target ES5` with 5.9.3 on the sources of ad1033b gave 30 errors, each fixed
by the smallest edit that keeps the behaviour (the sources still compile on 3.7.4 after the fixes):

| Errors | Where | Cause | Fix | Why the behaviour is unchanged |
|---|---|---|---|---|
| 24 × TS17009 (`'super' must be called before accessing 'this'`) | `model/CatalogDoorOrWindow.ts`, constructor: the last two overload branches, 6 lines each, 2 errors per line | JSweet converted two delegating Java constructors (`(name, icon, model, ..., iconYaw, proportional)` and `(id, name, description, icon, model, ..., price, valueAddedTaxPercentage)`, both 18 arguments, both `this(...)` chains) into branches that read their arguments and then only set the six fields to their defaults (`if (this.wallThickness === undefined) { this.wallThickness = 0; }`, ...): there is no `super(...)` in them at all. 3.7.4 accepted it; 5.9.3's flow analysis refuses any `this` that no `super(...)` precedes | `// @ts-expect-error TS17009: JSweet emitted no super() call in this branch (...)` above each of the 12 lines. `@ts-expect-error`, not `@ts-ignore`: once its line no longer has an error, the directive itself fails the build (TS2578), so it cannot outlive its need; the core has no `@ts-ignore` | A comment: the emitted constructor is byte-identical (both compilers emit `var _this = this;` and `_this.wallThickness = 0`, ..., on these paths). Reordering is impossible (there is no `super` to move) and adding the `super(...)` that Java's `this(...)` chain implies would change what these calls return. No caller uses these argument lists: the three `new CatalogDoorOrWindow(` calls pass 35 arguments (`DefaultFurnitureCatalog.js`, `io/HomeXMLHandler.ts`) or 20 (`viewcontroller/ImportedFurnitureWizardController.ts`). The directives go when the overload dispatch is removed. Known upstream bug, kept on purpose (the conversion preserves behaviour), not fixed in this step: the 20-argument call of `ImportedFurnitureWizardController.finish()` (`ImportedFurnitureWizardController.ts:689`) matches none of the 6 overload conditions, so importing a door or window through the furniture import wizard (reached from `FurnitureController` / `FurnitureCatalogController`, view in `JSViewFactory.js`) throws `invalid overload` today. **Superseded the same day** ("Defects fixed after the conversion", door or window constructors): both branches now call `super(...)` with the defaults of Java's chains, the 12 directives are gone, and the wizard's call reaches a restored 20-argument shape |
| 2 × TS1530 + 2 × TS1529 (`\p{...}` needs the `u` flag; unknown property) | `model/CatalogPieceOfFurniture.ts` and `model/CatalogTexture.ts`, `getFilterCollationKeys`: `filter.split(/\s\|\p{Punct}\|\\\|/)` | Java's `\p{Punct}` copied into a JS regex without the `u` flag, where (ECMAScript Annex B) `\p` is an identity escape of `p` and `{Punct}` is literal text: the alternative matches the 8 characters `p{Punct}`. 5.9.3 checks regex syntax and reads it as a Unicode property | `/\s\|p\{Punct\}\|\\\|/` | Same pattern: `\{` and `\}` are identity escapes of `{` and `}`, so the alternative still matches the literal `p{Punct}` and nothing else (checked in Node: both regexes split `"ap{Punct}b c\\d"`, `"hello world"`, `"p{Punct}"`, `"x y,z.!"` the same way). The punctuation split upstream meant is still missing, as before (fixed later: "Defects fixed after the conversion"); and the trailing empty alternative (`\|/`) matches everywhere, so `split` cuts between every character, as before (both kept: behaviour-preserving) |
| 2 × TS2873 (`This kind of expression is always falsy`) | `viewcontroller/HomeController.ts`, `updateUserPreferencesRecentHomes` and `getRecentHomes`: `if (!null /*erased method exists(java.lang.String)*/)` and `if (null /*erased ...*/)` | JSweet erased a Java call and left `null` | `if (true /*...*/)` and `if (false /*...*/)` (literal `true`/`false` conditions are allowed) | `!null` is `true` and `null` is falsy: the same branch runs. esbuild's minifier folds both forms to the same code: these two edits do not reach `dist/` |

**Isolation of the source edits.** 3.7.4 `--target ES5 --removeComments` on the sources before and after the fixes: the outputs
differ in 4 lines, the two regex literals and the two conditions above; the `CatalogDoorOrWindow` constructor is identical (the
directives are comments).

**Compiler diff.** On the fixed sources, `tsc -p sh3djs/tsconfig.core.json --target ES5 --removeComments --outFile <out>` with 3.7.4
and with 5.9.3 (same options; the tsconfig's `files` order, `types: []`, `newLine` LF): 64,548 and 64,550 lines, and `diff` finds
2 hunks, both in the `__extends` helper that tsc emits once at the top of the output. Every other line, all 210 `__extends(...)`
class definitions and every overload constructor included, is identical.

| Category | Count | 3.7.4 | 5.9.3 | Why equivalent |
|---|---|---|---|---|
| `__extends` helper: static-copy fallback | 1 line | `for (var p in b) if (b.hasOwnProperty(p)) d[p] = b[p];` | `for (var p in b) if (Object.prototype.hasOwnProperty.call(b, p)) d[p] = b[p];` | The fallback runs only where neither `Object.setPrototypeOf` nor `__proto__` exists (no browser the editor runs in), and even there it differs only for a base class with its own `hasOwnProperty` member (none in `sh3djs/src`). Moreover the helper starts `var __extends = (this && this.__extends) \|\| ...`: in the page, `geom.min.js` (loaded before `sweethome3d.min.js`, `dev/index.html`) already defines the global `__extends`, so the core's helper body is never used, before or after |
| `__extends` helper: base-class guard | 2 lines added | (none) | `if (typeof b !== "function" && b !== null) throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");` | It throws only when a class extends something that is neither a function nor `null`; every one of the 210 calls runs when the script loads, with a base defined earlier (core, `geom.min.js`, `swingundo.min.js`, ...), and the e2e suite loads the bundle. With such a base the 3.7.4 helper would fail too (`b.prototype` of `undefined`) or build a broken class. And, as above, the page uses `geom.min.js`'s helper |

With comments kept (the real build), the outputs also differ in where some JSweet comments land (5.9.3 keeps the `/* get */`,
`/* pop */`, ... comments in front of expressions that 3.7.4 dropped): comments only; esbuild `--minify` of the comment-keeping
output is byte-identical to that of the `--removeComments` output, for each compiler.

**`dist/`.** Only `dist/lib/sweethome3d.min.js` is built from the core: it differs from the 3.7.4/ES3 build in the `__extends`
helper (the two rows above) and the two regex literals (2,512,005 → 2,512,149 bytes). The ES3 → ES5 change itself (11
`x["delete"]` → `x.delete` in tsc's output, the Java `delete` methods of the catalogues) does not reach it: esbuild prints both
forms as `.delete`.

Gates: `bin/build`, `bin/check-build`, `npm run e2e` (9 passed).

## Defects fixed after the conversion

Each entry: the Java it was converted from (commit bb90e71), the TypeScript before, the TypeScript after, and the test that proves it.

**Index of this step's fixes** (`git log 8f39d73..HEAD`). Known bug 2, the catalogue search regex, is not counted toward the cap of 15;
the 15 counted are, in order:

| # | Fix | Commit |
|---|---|---|
| (bug 2) | Catalogue search splits on punctuation (the `\p{Punct}` regex) | b4a143a |
| 1 | The catalogue comparator gets a collation key (`matchesFilter` threw) | 479ebf4 |
| 2 | Importing a door or window through the wizard threw `invalid overload` (the 20-argument constructor restored) | d0461e4 |
| 3 | The two kept 18-argument `CatalogDoorOrWindow` constructors built empty pieces | d0461e4 |
| 4-6 | Three kept `CatalogPieceOfFurniture` constructors built empty pieces | 64b4dc9 |
| 7 | `IllegalHomonymException` lost its message and its superclass | f897bcd |
| 8 | `TextStyle.deriveStyle(float)` never changed the size | ca0a28d |
| 9 | Unknown enum names in a saved home were read as undefined | 09bbe9e |
| 10 | A saved video aspect ratio never loaded | 662cb79 |
| 11 | The photo and video controllers did not follow the aspect ratio | 8a72cfa |
| 12 | The recorder exceptions lost their class | c9fcd13 |
| 13 | The furniture catalog controller leaked its listeners | dcf8e8c |
| 14 | `Arrays.equals` compared the elements with `!=` (7 sites) | 44ea1a8 |
| 15 | `UserPreferences.getAutoCompletionStrings` threw | 44ea1a8 |
| 16 | Step 1d: an attribute value of a saved home kept every repeated `&quot;` `&lt;` `&gt;` `&amp;` escaped | `git log --grep "(defect 16)"` |
| 17 | Step 1d: `RecorderException(String, Throwable)` refused a cause made by a `src/core.js` bridge (`invalid overload`) | 94a817e |
| 18 | Step 1d: the `EventObject` bridge of `src/core.js` kept a null source (`SelectionEvent`, `CollectionEvent`, `PropertyChangeEvent`) | `git log --grep "(defect 18)"` |
| 19 | Step 1d: `BoxBounds.hashCode()` summed unsigned float bits and never wrapped to an int | `git log --grep "(defect 19)"` |
| 20 | Step 1d: `Transformation.hashCode()` returned a string (the name's hash followed by the source text of a function) | `git log --grep "(defect 20)"` |
| 21 | Step 1d: the `AspectRatio` wrapper's `compareTo(null)` returned the ordinal instead of throwing | `git log --grep "(defect 21)"` |
| 22 | Step 1d: `Transformation.equals` returned a value where Java throws (an argument without a name, a shorter row) | `git log --grep "(defect 22)"` |
| 23 | Step 1d: `TextStyle.hashCode()` summed unsigned float bits, never wrapped to an int, and accepted a null alignment | `git log --grep "(defect 23)"` |
| 24 | Step 1d: `Baseboard.hashCode()` summed unsigned float bits, hashed the color's digits and never wrapped to an int | `git log --grep "(defect 24)"` |
| 25 | Step 1d: `CatalogTexture.equals` and `hashCode` called themselves until the stack overflowed | `git log --grep "(defect 25)"` |
| 26 | Step 1d: `CatalogTexture.compareTo` compared the names with case and accents (Java's collator is PRIMARY) | `git log --grep "(defect 26)"` |
| 27 | Step 1d: `PatternsCatalog.getPattern((String) null)` threw `IllegalArgumentException` where Java throws a `NullPointerException` | `git log --grep "(defect 27)"` |
| 28 | Step 1d: a texture listener object added to `TexturesCatalog` could not be removed | `git log --grep "(defect 28)"` |
| 29 | Step 1d: `getPattern(int)`, `TexturesCatalog.getCategory(int)` and `TexturesCategory.getTexture(int)` returned undefined for an index out of range | `git log --grep "(defect 29)"` |
| 30 | Step 1d: `TexturesCatalog.delete` removed the emptied category by identity where Java removes the first category of the same name | `git log --grep "(defect 30)"` |
| 31 | Step 1d plan 2: `PieceOfFurniture.IDENTITY_ROTATION` was undefined until a core call first asked for it (`HomePieceOfFurniture3D.js` reads it directly) | `git log --grep "(defect 31)"` |
| 32 | Step 1d plan 2: `HomeObject`'s properties were read as a plain object: the names null and "null" were one key, and a name of an `Object.prototype` member read that member (another property lost, `__proto__` never stored) | `git log --grep "(defect 32)"` |
| 33 | Step 1d plan 2: the `PropertyChangeSupport` bridge removed every registration of a listener, and took a null or empty property name for none | `git log --grep "(defect 33)"` |
| 34 | Step 1d plan 2: `HomeObject.setProperty` named a refused value's class by the source text of its constructor | `git log --grep "(defect 34)"` |
| 35 | Step 1d plan 2: the `PropertyChangeSupport` bridge fired when the values differed by `!=`: two nulls were silent, two equal objects fired, NaN fired, 0 and -0 were silent | `git log --grep "(defect 35)"` |
| 36 | Step 1d plan 2: the `PropertyChangeSupport` bridge told the listeners in the order they were added, not those with no property name first | `git log --grep "(defect 36)"` |
| 37 | Step 1d plan 2: the `PropertyChangeSupport` bridge walked its live list while telling the listeners: one removed during an event could skip the next, one added during it was told it | `git log --grep "(defect 37)"` |
| 38 | Step 1d plan 2: `Camera.setLens(null)` fired `LENS` and stored an undefined lens name where Java stores the null lens and throws a `NullPointerException` | d7a14cc |
| 39 | Step 1d plan 2: `Camera.convertTimeToTimeZone` set the year, the month and the day one by one on today's date, so on a day the target month lacks (the 29th to the 31st) the month moved on | d7a14cc |
| 40 | Step 1d plan 2: `HomeTexture.hashCode()` summed unsigned float bits and never wrapped to an int | 29f5ed8 |
| 41 | Step 1d plan 2: `HomeMaterial.hashCode()` hashed the digits of the color and of the shininess and never wrapped to an int | 29f5ed8 |
| 42 | Step 1d plan 2: `HomeMaterial.equals` compared the shininess with `===`, where Java's `Float.equals` takes NaN as equal to NaN and 0 as unlike -0 | 29f5ed8 |
| 43 | Step 1d plan 2: `ObjectProperty.fromDescription` took a type that is no constant name (`FOO`, `0`, `toString`) where Java throws `IllegalArgumentException` | d35927f |
| 44 | Step 1d plan 2: `ObjectProperty.fromDescription` trimmed with JavaScript's `trim` (other white space removed, control characters kept) where Java's `String.trim` removes the characters up to U+0020 | d35927f |
| 45 | Step 1d plan 2: `ObjectProperty.fromDescription` read an attribute with nothing after its `=` as false where Java throws `StringIndexOutOfBoundsException` | d35927f |
| 46 | Step 1d plan 3: `Camera`'s midday (the time of a new camera) was noon of the browser's zone, where Java takes noon UTC of the UTC date | 9ef0702 |
| 47 | Step 1d plan 3: `Camera.convertTimeToTimeZone` read and set the fields in the browser's zone and ignored its zone argument, where Java reads them in UTC and sets them in the named zone | 9ef0702 |
| 48 | Step 1d plan 3: a furniture listener object added to `FurnitureCatalog` could not be removed | 3dca412 |
| 49 | Step 1d plan 3: a homes listener object added to `HomeApplication` could not be removed | 3dca412 |
| 50 | Step 1d plan 3: `FurnitureCatalog.getCategory(int)` returned undefined for an index out of range | 3dca412 |
| 51 | Step 1d plan 3: `FurnitureCategory.getPieceOfFurniture(int)` returned undefined for an index out of range | 3dca412 |
| 52 | Step 1d plan 3: `FurnitureCatalog.delete` removed the emptied category by identity where Java removes the first category of the same name | 3dca412 |
| 53 | Step 1d plan 3: `FurnitureCatalog.getPieceOfFurnitureWithId(null)` returned the first piece without id (or null) where Java throws a `NullPointerException` at the first piece | 3dca412 |
| 54 | Step 1d plan 3: `ObjectProperty.getDisplayedName` upper-cased the first character with the full mapping (`ß` to `SS`) where Java's `Character.toUpperCase(char)` gives one character | 4729b0a |
| 55 | Step 1d plan 3: `ObjectProperty.getDisplayedName` of an empty name returned `""` where Java throws `StringIndexOutOfBoundsException` | 4729b0a |
| 56 | Step 1d plan 3: `ObjectProperty.equals` compared a null name with `===` where Java throws a `NullPointerException` | 4729b0a |
| 57 | Step 1d plan 3: the page's `DefaultFurnitureCatalog.js` read an additional property type by the enum's keys (an ordinal, a reverse entry or an `Object.prototype` member) where Java takes only a constant's name | 0825b5f |
| 58 | Step 1d plan 3: `Compass.setTimeZone` kept an id Java does not know, or a custom id unnormalised, where Java keeps the resolved zone's id (`GMT`, `GMT+02:00`) | c06dfe7 |
| 59 | Step 1d plan 3: the `Math.toRadians` bridge rounded twice, one ulp off Java's | b2d2421 |
| 60 | Step 1d plan 3: the `Math.toDegrees` bridge rounded twice, one ulp off Java's | b2d2421 |
| 61 | Step 1d plan 3: `HomeEnvironment.setPhotoAspectRatio(null)` fired and stored an undefined ratio name where Java throws a `NullPointerException` before the name and the event | 19987d0 |
| 62 | Step 1d plan 3: `HomeEnvironment.setVideoAspectRatio` named a refused ratio by its ordinal, not its constant's name | dacb8d9 |
| 63 | Step 1d plan 3: `HomeEnvironment.getVideoHeight` divided in doubles where Java divides in floats (width 18 at 24:10: 8, Java 7) | 313d38a |
| 64 | Step 1d plan 3: `HomeEnvironment.setVideoCameraPath` fired for a path equal to the old one by `List.equals` | 377d855 |
| 65 | Step 1d plan 3: `Polyline.setPoints` compared the points as JSON text (`-0`, NaN and infinities confused) where Java uses `Arrays.deepEquals` | 8563d8f |
| 66 | Step 1d plan 3: `Polyline.setDashPattern` compared the patterns with `!=` where Java uses `Arrays.equals` | d212cc3 |
| 67 | Step 1d plan 3: `Polyline.setCapStyle(null)` fired and stored no style name where Java throws a `NullPointerException` | 38fd2bd |
| 68 | Step 1d plan 3: `Polyline.setJoinStyle(null)`, the same | 38fd2bd |
| 69 | Step 1d plan 3: `Polyline.setDashStyle(null)` cleared the dash pattern, stored no style name and threw its own `TypeError` where Java throws before the name and the pattern | 38fd2bd |
| 70 | Step 1d plan 3: `Polyline.setStartArrowStyle(null)` fired and stored no style name | 38fd2bd |
| 71 | Step 1d plan 3: `Polyline.setEndArrowStyle(null)` fired and stored no style name | 38fd2bd |
| 72 | Step 1d plan 3: a straight `Polyline` without points threw a `TypeError` for its path where Java throws `ArrayIndexOutOfBoundsException` | 43cf55c |
| 73 | Step 1d plan 3: the `Polyline.DashStyle` wrapper's `compareTo(null)` returned the ordinal instead of throwing | 5d1cd58 |
| 74 | Step 1d plan 3: `Polyline.setPoint` wrote past a point of one coordinate and fired, where Java throws `ArrayIndexOutOfBoundsException` (ruling PR-7) | 0b8d4f9 |
| 75 | Step 1d plan 3: `Polyline.getPointIndexAt` compared NaN for a point of one coordinate where Java throws | 0b8d4f9 |
| 76 | Step 1d plan 3: the path of a `Polyline` (`getLength`, `containsPoint`, `intersectsRectangle`) read past a point of one coordinate where Java throws | 0b8d4f9 |
| 77 | Step 1d plan 3: `Polyline.move` stored NaN for a point of one coordinate where Java throws | 0b8d4f9 |
| 78 | Step 1d plan 3: `Room.setPoints` compared the points as JSON text where Java uses `Arrays.deepEquals` | b387cdc |
| 79 | Step 1d plan 3: `Room.setPoint` wrote past a point of one coordinate and fired, where Java throws `ArrayIndexOutOfBoundsException` (ruling PR-7) | 6e07fb7 |
| 80 | Step 1d plan 3: `Room.getXCenter` gave NaN for a point without coordinates where Java throws | 6e07fb7 |
| 81 | Step 1d plan 3: `Room.getYCenter` gave NaN for a point of one coordinate where Java throws | 6e07fb7 |
| 82 | Step 1d plan 3: `Room.isClockwise` computed a NaN signed area for a point of one coordinate where Java throws | 6e07fb7 |
| 83 | Step 1d plan 3: `Room.getPointIndexAt` compared NaN for a point of one coordinate where Java throws | 6e07fb7 |
| 84 | Step 1d plan 3: the shape of a `Room` (area, bounds, picking) read past a point of one coordinate where Java throws | 6e07fb7 |
| 85 | Step 1d plan 3: `Room.move` stored NaN for a point of one coordinate where Java throws | 6e07fb7 |
| 86 | Step 1d plan 3: `Room` computed its signed area in doubles where Java rounds it to a float (`isClockwise` and an infinite area changed; ruling PR-5) | a08f2ea |
| 87 | Step 1d plan 3: `Wall.setArcExtent` compared the arcs with `===` where Java uses `Float.equals` (0 and -0, NaN) | 2312ecd |
| 88 | Step 1d plan 3: `Wall.setHeight`, the same | 2312ecd |
| 89 | Step 1d plan 3: `Wall.setHeightAtEnd`, the same | 2312ecd |
| 90 | Step 1d plan 3: `Wall.isTrapezoidal` compared the heights with `===` where Java uses `Float.equals` | 2312ecd |
| 91 | Step 1d plan 3: `Wall.isAtLevel` added its elevation and its height in doubles where Java adds floats (ruling PR-5) | 2312ecd |
| 92 | Step 1d plan 3: the center of a round `Wall` was computed in doubles where Java computes in floats (ruling PR-5) | 7239060 |
| 93 | Step 1d plan 3: the corners of a `Wall` before its joins, and the number of corners of a round one, were computed in doubles (ruling PR-5) | 7239060 |
| 94 | Step 1d plan 3: the corners along the arcs of a round `Wall` were not rounded to floats (ruling PR-5) | 7239060 |
| 95 | Step 1d plan 3: joined `Wall`s intersected their sides in doubles, so a corner Java moves stayed (ruling PR-5) | 7239060 |
| 96 | Step 1d plan 3: joined `Wall`s shared a corner closer than the double 0.01 where Java compares float differences with `0.01f` (ruling PR-5) | d73e9b8 |
| 97 | Step 1d plan 3: `Wall` looked around a point within a margin square computed in doubles where Java's is in floats (ruling PR-5) | 194b2ac |
| 98 | Step 1d plan 3, final review: `DimensionLine` looked around a point within a margin square computed in doubles (defect 97's mismatch) | 193b133 |
| 99 | Step 1d plan 3, final review: `DimensionLine.isAtLevel` added its elevations in doubles (defect 91's mismatch) | 193b133 |
| 100 | Step 1d plan 3, final review: `Room` looked around a point within a margin square computed in doubles | d698672 |
| 101 | Step 1d plan 3, final review: `Polyline` looked around a point within a margin square computed in doubles | dbbb633 |
| 102 | Step 1d plan 3, final review: `Compass` looked around a point within a margin square computed in doubles | c289791 |
| 103 | Step 1d plan 3, final review: `ObserverCamera` looked around a point within a margin square computed in doubles | 61a1aef |
| 104 | Step 1d plan 3, final review: `Label.isAtLevel` added its elevations in doubles (defect 91's mismatch) | 05f9e42 |
| 105 | Step 1d plan 4: a clone had its original as prototype, so it read the fields the original got later (ruling P4-D) | `git log --grep "(defect 105)"` |
| 106 | Step 1d plan 4: the `PropertyChangeSupport` bridge listed its registration records, not the listeners and the proxies of the named ones, and the named form in reverse order | `git log --grep "(defect 106)"` |
| 107 | Step 1d plan 4: `CatalogTexture`'s filter cache was a plain object, so a filter named like an `Object.prototype` member read that member (item 27) | `git log --grep "(defect 107)"` |
| 108 | Step 1d plan 4: `Transformation.getMatrix` copied undefined cells of a short matrix where Java throws `ArrayIndexOutOfBoundsException` (item 28, ruling PR-7) | `git log --grep "(defect 108)"` |
| 109 | Step 1d plan 4: `HomeTexture.hashCode` hashed an image without its own `hashCode` by its `toString()` text where Java takes `Object.hashCode`, the identity (item 25) | `git log --grep "(defect 109)"` |
| 110 | Step 1d plan 4: `ObserverCamera.getDepth` was computed in doubles, so the camera's top and bottom decided a point otherwise (items 4 and 38, ruling PR-5) | `git log --grep "(defect 110)"` |
| 111 | Step 1d plan 4: `ObserverCamera.getWidth`, the same, on its left and right (item 4, ruling PR-5) | `git log --grep "(defect 111)"` |
| 112 | Step 1d plan 4: `ObserverCamera.getHeight` was computed in doubles, so `setZ` fired a `HEIGHT` change Java does not (item 4, ruling PR-5) | `git log --grep "(defect 112)"` |
| 113 | Step 1d plan 4: `ObserverCamera`'s shapes started at a corner computed in doubles (item 4, ruling PR-5) | `git log --grep "(defect 113)"` |
| 114 | Step 1d plan 4: `Compass`'s disc started at a corner computed in doubles (ruling PR-5) | `git log --grep "(defect 114)"` |
| 115 | Step 1d plan 4: `Compass.getPoints` computed its corner in doubles and did not round the points to floats (item 4, ruling PR-5) | `git log --grep "(defect 115)"` |
| 116 | Step 1d plan 4: `Room.getXCenter` halved a double sum where Java's is a float (item 4, ruling PR-5) | `git log --grep "(defect 116)"` |
| 117 | Step 1d plan 4: `Room.getYCenter`, the same (item 4, ruling PR-5) | `git log --grep "(defect 117)"` |
| 118 | Step 1d plan 4: `Room.isNameCenterPointAt` subtracted in doubles (ruling PR-5) | `git log --grep "(defect 118)"` |
| 119 | Step 1d plan 4: `Room.isAreaCenterPointAt` subtracted in doubles (ruling PR-5) | `git log --grep "(defect 119)"` |
| 120 | Step 1d plan 4: `Room.getPointIndexAt` subtracted in doubles (ruling PR-5) | `git log --grep "(defect 120)"` |
| 121 | Step 1d plan 4: `Room.getArea` read the outlines of a crossed room as doubles where Java reads floats (item 4, ruling PR-5) | `git log --grep "(defect 121)"` |
| 122 | Step 1d plan 4: `DimensionLine` took the angle of the double differences of its ends where Java's are floats (ruling PR-5) | `git log --grep "(defect 122)"` |
| 123 | Step 1d plan 4: `DimensionLine.getLength` was computed in doubles (item 4, ruling PR-5) | `git log --grep "(defect 123)"` |
| 124 | Step 1d plan 4: `DimensionLine.getPoints` moved its ends in doubles (item 4, ruling PR-5) | `git log --grep "(defect 124)"` |
| 125 | Step 1d plan 4: `DimensionLine.isMiddlePointAt` computed in doubles (ruling PR-5) | `git log --grep "(defect 125)"` |
| 126 | Step 1d plan 4: `DimensionLine.containsStartExtensionLinetAt` ended its extension line at a double sum (ruling PR-5) | `git log --grep "(defect 126)"` |
| 127 | Step 1d plan 4: `DimensionLine.containsEndExtensionLineAt`, the same (ruling PR-5) | `git log --grep "(defect 127)"` |
| 128 | Step 1d plan 4: `DimensionLine.isTopPointAt` computed its point and the margin square in doubles (ruling PR-5) | `git log --grep "(defect 128)"` |
| 129 | Step 1d plan 4: `DimensionLine.isRightPointAt`, the same (ruling PR-5) | `git log --grep "(defect 129)"` |
| 130 | Step 1d plan 4: `DimensionLine.isBottomPointAt`, the same (ruling PR-5) | `git log --grep "(defect 130)"` |
| 131 | Step 1d plan 4: `DimensionLine.isLeftPointAt`, the same (ruling PR-5) | `git log --grep "(defect 131)"` |
| 132 | Step 1d plan 4: `DimensionLine`'s shape was built on ends moved in doubles (ruling PR-5) | `git log --grep "(defect 132)"` |
| 133 | Step 1d plan 4: `Wall.getLength` was not rounded to a float (item 4, ruling PR-5) | `git log --grep "(defect 133)"` |
| 134 | Step 1d plan 4: `Wall.getStartPointToEndPointDistance`, the same (item 4, ruling PR-5) | `git log --grep "(defect 134)"` |
| 135 | Step 1d plan 4: `Wall.getXArcCircleCenter` of a straight wall halved a double sum (item 4, ruling PR-5) | `git log --grep "(defect 135)"` |
| 136 | Step 1d plan 4: `Wall.getYArcCircleCenter`, the same (item 4, ruling PR-5) | `git log --grep "(defect 136)"` |
| 137 | Step 1d plan 4: `Wall.isMiddlePointAt` ended its middle line at double halves (item 4, ruling PR-5) | `git log --grep "(defect 137)"` |
| 138 | Step 1d plan 4: `Polyline.getLength` read the flattened points as doubles and summed them in a double (item 4, ruling PR-5) | `git log --grep "(defect 138)"` |
| 139 | Step 1d plan 4: `Polyline` computed the control points of its curves in doubles (ruling PR-5) | `git log --grep "(defect 139)"` |
| 140 | Step 1d plan 4: `Polyline.getPointIndexAt` subtracted in doubles (ruling PR-5) | `git log --grep "(defect 140)"` |
| 141 | Step 1d plan 4: `Label.containsPoint` subtracted in doubles (ruling PR-5) | `git log --grep "(defect 141)"` |
| 142 | Step 1d plan 4: `CatalogPieceOfFurniture.compareTo` compared names with case and accents where Java's collator is PRIMARY (item 7) | `git log --grep "(defects 142-149)"` |
| 143 | Step 1d plan 4: `CatalogPieceOfFurniture`'s filter cache was a plain object, so a filter named like an `Object.prototype` member read that member (item 27) | `git log --grep "(defects 142-149)"` |
| 144 | Step 1d plan 4: `CatalogPieceOfFurniture.getProperty(null)` read the property named "null" (item 19) | `git log --grep "(defects 142-149)"` |
| 145 | Step 1d plan 4: `CatalogPieceOfFurniture.getContentProperty(null)`, the same (item 19) | `git log --grep "(defects 142-149)"` |
| 146 | Step 1d plan 4: `CatalogPieceOfFurniture.isContentProperty(null)`, the same (item 19) | `git log --grep "(defects 142-149)"` |
| 147 | Step 1d plan 4: a catalogue piece dropped a property or content named `__proto__` | `git log --grep "(defects 142-149)"` |
| 148 | Step 1d plan 4: `CatalogPieceOfFurniture.equals` overflowed the stack | `git log --grep "(defects 142-149)"` |
| 149 | Step 1d plan 4: `CatalogPieceOfFurniture.hashCode` overflowed the stack | `git log --grep "(defects 142-149)"` |
| 150 | Step 1d plan 4: `HomePieceOfFurniture`'s float comparators returned the difference where Java's `Float.compare` returns -1, 0 or 1 | `git log --grep "(defects 150-152)"` |
| 151 | Step 1d plan 4: `HomePieceOfFurniture`'s level comparator returned the elevations' difference, the same | `git log --grep "(defects 150-152)"` |
| 152 | Step 1d plan 4: `HomePieceOfFurniture`'s color comparator subtracted without Java's int overflow | `git log --grep "(defects 150-152)"` |
| 153 | Step 1d plan 4: `HomePieceOfFurniture.setModelRotation` compared the rotations as JSON where Java uses `Arrays.deepEquals` | `git log --grep "(defects 153, 154)"` |
| 154 | Step 1d plan 4: `HomeShelfUnit.setShelfElevations` compared the elevations with `!=` where Java uses `Arrays.equals(float[], float[])` | `git log --grep "(defects 153, 154)"` |
| 155 | Step 1d plan 4: `HomePieceOfFurniture`'s rectangle started at a corner computed in doubles (ruling PR-5) | 7d856c8 |
| 156 | Step 1d plan 4: `HomePieceOfFurniture.getPoints` did not round its points to floats (ruling PR-5) | 7d856c8 |
| 157 | Step 1d plan 4: `HomePieceOfFurniture.containsPoint` tested a margin square computed in doubles (item 36) | 7d856c8 |
| 158 | Step 1d plan 4: `HomePieceOfFurniture.isPointAt` subtracted in doubles (item 36) | 7d856c8 |
| 159 | Step 1d plan 4: `HomePieceOfFurniture.isTopLeftPointAt` squared the margin in doubles (item 36) | 7d856c8 |
| 160 | Step 1d plan 4: `HomePieceOfFurniture.isTopRightPointAt`, the same (item 36) | 7d856c8 |
| 161 | Step 1d plan 4: `HomePieceOfFurniture.isBottomRightPointAt`, the same (item 36) | 7d856c8 |
| 162 | Step 1d plan 4: `HomePieceOfFurniture.isBottomLeftPointAt`, the same (item 36) | 7d856c8 |
| 163 | Step 1d plan 4: `HomePieceOfFurniture.isNameCenterPointAt` subtracted in doubles (item 36) | 7d856c8 |
| 164 | Step 1d plan 4: `HomePieceOfFurniture.isAtLevel` added the top of the piece in doubles (item 37) | 7d856c8 |
| 165 | Step 1d plan 4: `HomePieceOfFurniture.isParallelToWall` read the wall's direction as a double difference (ruling PR-5) | 7d856c8 |
| 166 | Step 1d plan 4: `HomePieceOfFurniture.getGroundElevation` added the level's elevation in doubles (an overflow, ruling PR-5) | 7d856c8 |
| 167 | Step 1d plan 4: a `HomeFurnitureGroup` of no piece threw a TypeError or "invalid overload" where Java throws `IndexOutOfBoundsException` | `git log --grep "(defect 167)"` |
| 168 | Step 1d plan 4: `HomePieceOfFurniture`'s outline was built in doubles where Java's path iterator and `Path2D.Float` hold floats (ruling PF4-6) | `git log --grep "(defects 168, 169)"` |
| 169 | Step 1d plan 4: `HomePieceOfFurniture.isParallelToWall` subtracted a round wall's centre in doubles (ruling PR-5) | `git log --grep "(defects 168, 169)"` |
| 170 | Step 1d plan 4: `ObserverCamera`'s rectangle was built in doubles where Java's path iterator and `Path2D.Float` hold floats (ruling PF4-6) | `git log --grep "(defects 170, 171)"` |
| 171 | Step 1d plan 4: `ObserverCamera`'s ellipse, the same (ruling PF4-6) | `git log --grep "(defects 170, 171)"` |
| 172 | Step 1d plan 4: `Compass.getPoints` added the side to the corner in doubles where Java's `RectIterator` adds floats (ruling PF4-6) | `git log --grep "(defects 172, 173)"` |
| 173 | Step 1d plan 4: `DimensionLine`'s end mark circle was built in doubles where Java's `EllipseIterator` and `Path2D.Float` hold floats (ruling PF4-6) | `git log --grep "(defects 172, 173)"` |
| 174 | Step 1d plan 4: the bridge `Path2DFloat` built a path for a negative width or height, where Java's iterators build none | `git log --grep "(defect 174)"` |
| 175 | Step 1d plan 4: `HomePieceOfFurniture.getPriceValueAddedTaxIncluded` threw Big.js's error for a subclass's null tax where Java throws `NullPointerException` | `git log --grep "(defects 175-178)"` |
| 176 | Step 1d plan 4: `HomeFurnitureGroup.getPriceValueAddedTaxIncluded` threw Big.js's error for a child group priced by its own price, the same | `git log --grep "(defects 175-178)"` |
| 177 | Step 1d plan 4: `HomeFurnitureGroup.addPieceOfFurniture` took an index outside the group where Java throws `IndexOutOfBoundsException` | `git log --grep "(defects 175-178)"` |
| 178 | Step 1d plan 4: `HomeFurnitureGroup.updateLocationAndSize` read the first piece of an empty list where Java throws `IndexOutOfBoundsException` | `git log --grep "(defects 175-178)"` |
| 179 | Step 1d plan 4: `Home.deleteLevel` skipped the item after each one it deleted (its loops read the lists the deletions replace) | `git log --grep "(defects 179-191)"` |
| 180 | Step 1d plan 4: `Home`'s level order subtracted the elevations where Java uses `Float.compare` (-0 and NaN) | `git log --grep "(defects 179-191)"` |
| 181 | Step 1d plan 4: `Home.addPieceOfFurniture(piece, index)` took an index outside the furniture where Java throws `IndexOutOfBoundsException` | `git log --grep "(defects 179-191)"` |
| 182 | Step 1d plan 4: `Home.addRoom(room, index)`, the same for the rooms | `git log --grep "(defects 179-191)"` |
| 183 | Step 1d plan 4: `Home.addPolyline(polyline, index)`, the same for the polylines | `git log --grep "(defects 179-191)"` |
| 184 | Step 1d plan 4: `Home.deleteWall(null)` went through the walls without Java's `NullPointerException` | `git log --grep "(defects 179-191)"` |
| 185 | Step 1d plan 4: `Home.removeLevelsListener` did not remove a listener object (JSweet's wrapper, defect 28's kind) | `git log --grep "(defects 179-191)"` |
| 186 | Step 1d plan 4: `Home.removeFurnitureListener`, the same | `git log --grep "(defects 179-191)"` |
| 187 | Step 1d plan 4: `Home.removeRoomsListener`, the same | `git log --grep "(defects 179-191)"` |
| 188 | Step 1d plan 4: `Home.removeWallsListener`, the same | `git log --grep "(defects 179-191)"` |
| 189 | Step 1d plan 4: `Home.removePolylinesListener`, the same | `git log --grep "(defects 179-191)"` |
| 190 | Step 1d plan 4: `Home.removeDimensionLinesListener`, the same | `git log --grep "(defects 179-191)"` |
| 191 | Step 1d plan 4: `Home.removeLabelsListener`, the same | `git log --grep "(defects 179-191)"` |
| 192 | Step 1d plan 4: `Home.setFurnitureSortedPropertyName` took any name as a `SortableProperty` value (the adapter's `valueOf`, which never throws; item 8) | `git log --grep "(defects 192-206)"` |
| 193 | Step 1d plan 4: `Home.setFurnitureVisiblePropertyNames` took every name, null included, as a `SortableProperty` value (item 8) | `git log --grep "(defects 192-206)"` |
| 194 | Step 1d plan 4: `Home.setFurnitureAdditionalProperties` never removed a visible column that is neither a `SortableProperty` value nor an additional property (item 8) | `git log --grep "(defects 192-206)"` |
| 195 | Step 1d plan 4: `Home.setFurnitureAdditionalProperties` looked for a new `ObjectProperty` by identity where Java's `List.contains` uses `equals` (item 8) | `git log --grep "(defects 192-206)"` |
| 196 | Step 1d plan 4: `Home.setFurnitureVisibleProperties` took a null property where Java throws a `NullPointerException` | `git log --grep "(defects 192-206)"` |
| 197 | Step 1d plan 4: `Home.getProperty` read the property "null" for null and the members of `Object.prototype` (item 19) | `git log --grep "(defects 192-206)"` |
| 198 | Step 1d plan 4: `Home.setProperty`, the same map idiom (null, `__proto__`, `Object.prototype`'s names) | `git log --grep "(defects 192-206)"` |
| 199 | Step 1d plan 4: `Home.getPropertyNames` listed the name null as "null" | `git log --grep "(defects 192-206)"` |
| 200 | Step 1d plan 4: `Home.getNumericProperty` read its value with the same map idiom | `git log --grep "(defects 192-206)"` |
| 201 | Step 1d plan 4: `Home.getNumericProperty` did not parse as Java's `Long` and `Double` constructors (`NaN` where Java gives null) | `git log --grep "(defects 192-206)"` |
| 202 | Step 1d plan 4: `Home.getVisualProperty`, the map idiom | `git log --grep "(defects 192-206)"` |
| 203 | Step 1d plan 4: `Home.setVisualProperty`, the map idiom | `git log --grep "(defects 192-206)"` |
| 204 | Step 1d plan 4: `Home`'s copies (`clone`, `Home(Home)`) lost the properties named `__proto__` | `git log --grep "(defects 192-206)"` |
| 205 | Step 1d plan 4: `Home`'s copies took an item's level that is not one of the home's where Java throws `IndexOutOfBoundsException` | `git log --grep "(defects 192-206)"` |
| 206 | Step 1d plan 4: `Home.clone` turned every exception of its copy into `IllegalStateException` | `git log --grep "(defects 192-206)"` |
| 207 | Step 1d plan 4: `HomeFurnitureGroup.getPrice` threw Big.js's error where a piece's second price read is null, where Java throws `NullPointerException` | ad08c99 |
| 208 | Step 1d plan 4: `Home.getSubList` threw for a null item where Java's `Class.isInstance(null)` is false (fixed at 969ef2c, numbered in Task 8's fix round) | 969ef2c |
| 209 | Step 1d plan 4: `Home.getPieceOfFurnitureGroup` went past a null piece where Java's `homePiece.equals` throws a `NullPointerException` | f2d999b |
| 210 | Step 1d plan 4, final review: `HomePieceOfFurniture.intersectsRectangle` tested a rectangle stored in doubles where Java's `Rectangle2D.Float` stores floats (ruling PR-5) | `git log --grep "(defects 210-217)"` |
| 211 | Step 1d plan 4, final review: `Room.intersectsRectangle` tested a rectangle stored in doubles where Java's `Rectangle2D.Float` stores floats (ruling PR-5) | `git log --grep "(defects 210-217)"` |
| 212 | Step 1d plan 4, final review: `Wall.intersectsRectangle` tested a rectangle stored in doubles where Java's `Rectangle2D.Float` stores floats (ruling PR-5) | `git log --grep "(defects 210-217)"` |
| 213 | Step 1d plan 4, final review: `Polyline.intersectsRectangle` tested a rectangle stored in doubles where Java's `Rectangle2D.Float` stores floats (ruling PR-5) | `git log --grep "(defects 210-217)"` |
| 214 | Step 1d plan 4, final review: `Label.intersectsRectangle` tested a rectangle stored in doubles where Java's `Rectangle2D.Float` stores floats (ruling PR-5) | `git log --grep "(defects 210-217)"` |
| 215 | Step 1d plan 4, final review: `DimensionLine.intersectsRectangle` tested a rectangle stored in doubles where Java's `Rectangle2D.Float` stores floats (ruling PR-5) | `git log --grep "(defects 210-217)"` |
| 216 | Step 1d plan 4, final review: `Compass.intersectsRectangle` tested a rectangle stored in doubles where Java's `Rectangle2D.Float` stores floats (ruling PR-5) | `git log --grep "(defects 210-217)"` |
| 217 | Step 1d plan 4, final review: `ObserverCamera.intersectsRectangle` tested a rectangle stored in doubles where Java's `Rectangle2D.Float` stores floats (ruling PR-5) | `git log --grep "(defects 210-217)"` |
| 218 | Step 1d plan 4, final review: `Label.getGroundElevation` added the level's elevation in doubles (defect 166's mismatch, an overflow) | `git log --grep "(defects 218, 219)"` |
| 219 | Step 1d plan 4, final review: `Polyline.getGroundElevation` added the level's elevation in doubles (defect 166's mismatch, an overflow) | `git log --grep "(defects 218, 219)"` |
| 220 | io wave, Task 2: `XMLWriter.writeEndElement` with no element open wrote `</undefined>` where Java's `Stack.pop` throws `EmptyStackException` | `git log --grep "(defects 220-223)"` |
| 221 | io wave, Task 2: `XMLWriter.write(char[], int, int)` wrote what it found of a range outside the array where Java throws `StringIndexOutOfBoundsException` | `git log --grep "(defects 220-223)"` |
| 222 | io wave, Task 2: `XMLWriter.write(String, int, int)` clamped or swapped a range outside the string where Java throws `StringIndexOutOfBoundsException` | `git log --grep "(defects 220-223)"` |
| 223 | io wave, Task 2: `XMLWriter.writeBigDecimalAttribute` wrote Big.js's exponent (`1.5e-7`, `1.5e+21`) where Java's `BigDecimal.toString` writes `1.5E-7` and plain digits | `git log --grep "(defects 220-223)"` |
| 224 | io wave, Task 3: `HomeXMLExporter` wrote a room point of fewer than two coordinates (`y='undefined'`) where Java throws `ArrayIndexOutOfBoundsException` | `git log --grep "(defects 224-228)"` |
| 225 | io wave, Task 3: `HomeXMLExporter` wrote a polyline point of fewer than two coordinates where Java throws `ArrayIndexOutOfBoundsException` | `git log --grep "(defects 224-228)"` |
| 226 | io wave, Task 3: `HomeXMLExporter` sorted the property names of a home object with a null one and wrote the others, where Java's sort throws `NullPointerException` | `git log --grep "(defects 224-228)"` |
| 227 | io wave, Task 3: the same for the properties of the home itself | `git log --grep "(defects 224-228)"` |
| 228 | io wave, Task 3: `HomeXMLExporter` wrote `dashPattern=''` for an empty custom dash pattern where Java's `setLength(-1)` throws `StringIndexOutOfBoundsException` | `git log --grep "(defects 224-228)"` |
| 229 | io wave, Task 4: `HomeXMLHandler` read a `<print>` without `paperOrientation` as `PORTRAIT` where Java throws `SAXException("Missing paperOrientation attribute")` | `git log --grep "(defects 229-246)"` |
| 230 | io wave, Task 4: `HomeXMLHandler` set a compass's missing `x`, `y` or `diameter` to null where Java's unboxing throws `NullPointerException` | `git log --grep "(defects 229-246)"` |
| 231 | io wave, Task 4: `HomeXMLHandler` read a light source without color where Java's unboxing throws `NullPointerException` | `git log --grep "(defects 229-246)"` |
| 232 | io wave, Task 4: `HomeXMLHandler` threw a `TypeError` for a `<camera attribute="observerCamera">` where Java throws `ClassCastException` | `git log --grep "(defects 229-246)"` |
| 233 | io wave, Task 4: `HomeXMLHandler` ignored the `NullPointerException` of a wall pattern read without a patterns catalog | `git log --grep "(defects 229-246)"` |
| 234 | io wave, Task 4: `HomeXMLHandler` ignored any exception of a setter (a listener's) where Java ignores `IllegalArgumentException` only | `git log --grep "(defects 229-246)"` |
| 235 | io wave, Task 4: `HomeXMLHandler` read the home's version with JavaScript's `parseInt` where Java's `Integer.parseInt` throws | `git log --grep "(defects 229-246)"` |
| 236 | io wave, Task 4: `HomeXMLHandler` read a camera's time with `parseInt` where Java's `Long.parseLong` throws | `git log --grep "(defects 229-246)"` |
| 237 | io wave, Task 4: `HomeXMLHandler.parseOptionalInteger` read with `parseInt` where Java's `Integer.parseInt` throws | `git log --grep "(defects 229-246)"` |
| 238 | io wave, Task 4: `HomeXMLHandler.parseOptionalLong` read with `parseInt` where Java's `Long.parseLong` throws | `git log --grep "(defects 229-246)"` |
| 239 | io wave, Task 4: `HomeXMLHandler.parseOptionalColor` read with JavaScript's `parseInt` where Java's `(int)Long.parseLong(color, 16)` throws or keeps the long's low bits | `git log --grep "(defects 229-246)"` |
| 240 | io wave, Task 4: `HomeXMLHandler.parseOptionalDecimal` read with Big.js's syntax where Java's `new BigDecimal` reads a `+` and any script's digits | `git log --grep "(defects 229-246)"` |
| 241 | io wave, Task 4: `HomeXMLHandler` split a dash pattern keeping its trailing empty parts where Java's `split(" ")` leaves them out | `git log --grep "(defects 229-246)"` |
| 242 | io wave, Task 4: `HomeXMLHandler` kept the levels in an object (a reference named like an `Object.prototype` member, a null id) where Java keeps them in a `HashMap` | `git log --grep "(defects 229-246)"` |
| 243 | io wave, Task 4: `HomeXMLHandler` kept the joined walls in an object where Java keeps them in a `HashMap` | `git log --grep "(defects 229-246)"` |
| 244 | io wave, Task 4: `HomeXMLHandler` stored a `<property>` without a name under `"null"` where Java's `HashMap` keeps a null name (next-wave item 3) | `git log --grep "(defects 229-246)"` |
| 245 | io wave, Task 4: `HomeXMLHandler` lost a property named `__proto__` | `git log --grep "(defects 229-246)"` |
| 246 | io wave, Task 4: `HomeXMLHandler` threw a `TypeError` for a `<textStyle>` or `<property>` read with an empty stack where Java's `Stack.peek` throws `EmptyStackException` | `git log --grep "(defects 229-246)"` |
| 247 | io wave, Task 4 fix round 1: `HomeXMLHandler` wrapped any exception of a camera's time (a listener's) in a `SAXException` where Java wraps `NumberFormatException` only | `git log --grep "(defects 247-250)"` |
| 248 | io wave, Task 4 fix round 1: `HomeXMLHandler`'s transformation block let a `NumberFormatException` of `resolveObject` go unwrapped where Java wraps it | `git log --grep "(defects 247-250)"` |
| 249 | io wave, Task 4 fix round 1: `HomeXMLHandler`'s dash pattern block let a listener's `NumberFormatException` go unwrapped where Java wraps it | `git log --grep "(defects 247-250)"` |
| 250 | io wave, Task 4 fix round 1: `HomeXMLHandler`'s `IllegalArgumentException` catches let a `NumberFormatException` (its subclass in Java) go | `git log --grep "(defects 247-250)"` |
| 251 | io wave, Task 5: `XMLWriter.writeFloatAttribute` wrote the JS number's own text (`250`, `3.141592653589793`) and compared doubles to the default, where Java writes `Float.toString` of the float (`250.0`, `3.1415927`) and compares floats (ruling P5-C) | `git log --grep "(defects 251-261)"` |
| 252 | io wave, Task 5: `HomeXMLExporter.floatToString` compared and wrote the double where Java's parameter is a float (`1.000001` written where Java writes `1`) | `git log --grep "(defects 251-261)"` |
| 253 | io wave, Task 5: `HomeXMLHandler.parseFloat` read with JavaScript's `parseFloat` (a double, `0x1p3` read as 0, `abc` as `NaN`) where Java's `Float.parseFloat` reads a float or throws | `git log --grep "(defects 251-261)"` |
| 254 | io wave, Task 5: `HomeXMLHandler.parseOptionalFloat`, the same | `git log --grep "(defects 251-261)"` |
| 255 | io wave, Task 5: `HomeXMLHandler` read a transformation's matrix with JavaScript's `parseFloat` | `git log --grep "(defects 251-261)"` |
| 256 | io wave, Task 5: `HomeXMLHandler` read a piece's `modelRotation` with JavaScript's `parseFloat`, without Java's `SAXException` for a value that is not a float (`1 5`) | `git log --grep "(defects 251-261)"` |
| 257 | io wave, Task 5: `HomeXMLHandler` read a polyline's dash pattern with JavaScript's `parseFloat` | `git log --grep "(defects 251-261)"` |
| 258 | io wave, Task 5: `Room.setNameAngle` stored the double of the angle brought into [0, 2π) where Java stores its float | `git log --grep "(defects 251-261)"` |
| 259 | io wave, Task 5: `Room.setAreaAngle`, the same | `git log --grep "(defects 251-261)"` |
| 260 | io wave, Task 5: `Label.setAngle`, the same | `git log --grep "(defects 251-261)"` |
| 261 | io wave, Task 5: `Label.setPitch`, the same | `git log --grep "(defects 251-261)"` |
| 262 | io wave, Task 5: `HomeEnvironment`'s default video speed was the double `2400 / 3600` where Java stores the float `2400f / 3600` | `git log --grep "(defect 262)"` |
| 263 | io wave, Task 5: `HomePieceOfFurniture.setAngle` stored the double of the angle brought into [0, 2π) where Java stores its float | `git log --grep "(defects 263-267)"` |
| 264 | io wave, Task 5: `HomePieceOfFurniture.setNameAngle`, the same | `git log --grep "(defects 263-267)"` |
| 265 | io wave, Task 5: `HomePieceOfFurniture.setPitch`, the same | `git log --grep "(defects 263-267)"` |
| 266 | io wave, Task 5: `HomePieceOfFurniture.setRoll`, the same | `git log --grep "(defects 263-267)"` |
| 267 | io wave, Task 5: `HomePieceOfFurniture.scale` stored double products of the sizes where Java stores float products | `git log --grep "(defects 263-267)"` |
| 268 | io wave, Task 5: `HomeFurnitureGroup.updateLocationAndSize` computed the group's elevation, height, drop-on-top elevation, size and center in doubles where Java stores floats | `git log --grep "(defects 268-277)"` |
| 269 | io wave, Task 5: `HomeFurnitureGroup.setAngle` turned its pieces in doubles where Java stores float angles and coordinates | `git log --grep "(defects 268-277)"` |
| 270 | io wave, Task 5: `HomeFurnitureGroup.setX` moved its pieces by a double where Java stores float sums | `git log --grep "(defects 268-277)"` |
| 271 | io wave, Task 5: `HomeFurnitureGroup.setY`, the same | `git log --grep "(defects 268-277)"` |
| 272 | io wave, Task 5: `HomeFurnitureGroup.setWidth` resized and moved its pieces in doubles where Java stores floats | `git log --grep "(defects 268-277)"` |
| 273 | io wave, Task 5: `HomeFurnitureGroup.setDepth`, the same | `git log --grep "(defects 268-277)"` |
| 274 | io wave, Task 5: `HomeFurnitureGroup.setHeight` resized and raised its pieces in doubles where Java stores floats | `git log --grep "(defects 268-277)"` |
| 275 | io wave, Task 5: `HomeFurnitureGroup.scale` scaled itself and its pieces in doubles where Java stores floats | `git log --grep "(defects 268-277)"` |
| 276 | io wave, Task 5: `HomeFurnitureGroup.setElevation` raised its pieces by a double where Java stores float sums | `git log --grep "(defects 268-277)"` |
| 277 | io wave, Task 5: `HomeFurnitureGroup.setModelMirrored` mirrored its pieces in doubles where Java stores float angles and coordinates | `git log --grep "(defects 268-277)"` |
| 278 | io wave, Task 5: `Home`'s default cameras held double angles where Java's are float expressions (`(float)Math.PI`, ...) | `git log --grep "(defect 278)"` |
| 279 | io wave, Task 5: `Polyline.move` added `dx` and `dy` to its points in doubles where Java stores float sums | `git log --grep "(defects 279-286)"` |
| 280 | io wave, Task 5: `Label.move` added `dx` and `dy` to its point in doubles where Java stores float sums | `git log --grep "(defects 279-286)"` |
| 281 | io wave, Task 5: `DimensionLine.move` added `dx` and `dy` to its ends in doubles where Java stores float sums | `git log --grep "(defects 279-286)"` |
| 282 | io wave, Task 5: `Room.move` added `dx` and `dy` to its points in doubles where Java stores float sums | `git log --grep "(defects 279-286)"` |
| 283 | io wave, Task 5: `Wall.move` added `dx` and `dy` to its ends in doubles where Java stores float sums | `git log --grep "(defects 279-286)"` |
| 284 | io wave, Task 5: `HomePieceOfFurniture.move` added `dx` and `dy` to its location in doubles where Java stores float sums | `git log --grep "(defects 279-286)"` |
| 285 | io wave, Task 5: `Compass.move` added `dx` and `dy` to its center in doubles where Java stores float sums | `git log --grep "(defects 279-286)"` |
| 286 | io wave, Task 5: `ObserverCamera.move` added `dx` and `dy` to its location in doubles where Java stores float sums | `git log --grep "(defects 279-286)"` |
| 287 | io wave, Task 6: `HomeFurnitureGroup`'s `setAngle`, `setX`, `setY`, `setWidth`, `setDepth`, `setHeight` and `setElevation` compared a double argument with the float they hold, where Java's float parameter takes the float of it | `git log --grep "(defect 287)"` |
| 288 | io wave, Task 6: `HomeXMLHandler` threw a NullPointerException for a root `print` element before reading its attributes, where Java throws their SAXException | `git log --grep "(defects 288-289)"` |
| 289 | io wave, Task 6: `HomeXMLHandler.endElement` with no element open returned where Java's stacks throw an EmptyStackException | `git log --grep "(defects 288-289)"` |
| 290 | io wave, Task 6: the float-parameter methods of `HomePieceOfFurniture`, `HomeDoorOrWindow`, `HomeLight` and `HomeFurnitureGroup` the furniture controllers call (scale, sizes, positions, angles, name offsets, shininess, wall values, power, move) used a double argument as it came, where Java's float parameter takes its float | `git log --grep "(defect 290)"` |
| 291 | viewcontroller wave, plan 1, Task 3: `VideoController` divided and multiplied by the aspect ratio in doubles where Java divides and multiplies in floats (width 18 at 24:10: height 8, Java 7) | `git log --grep "(defects 291-292)"` |
| 292 | viewcontroller wave, plan 1, Task 3: `AbstractPhotoController` (`PhotoController`, `PhotosController`) divided and multiplied by the aspect ratio, and by the ratio of the 3D view, in doubles where Java divides and multiplies in floats | `git log --grep "(defects 291-292)"` |
| 293 | viewcontroller wave, plan 1, Task 3: `AbstractPhotoController.set3DViewAspectRatio` compared, held and fired the double it was given where Java's float parameter takes its float | `git log --grep "(defect 293)"` |
| 294 | viewcontroller wave, plan 1, Task 3: `AbstractPhotoController` rounded to a JavaScript number where Java's `Math.round(float)` gives an int (infinite, NaN, huge or negative-zero sizes) | `git log --grep "(defect 294)"` |
| 295 | viewcontroller wave, plan 1, Task 3: `VideoController.setSpeed` compared, held and fired the double it was given where Java's float parameter takes its float | `git log --grep "(defect 295)"` |
| 296 | viewcontroller wave, plan 1, Task 3: `VideoController.setCameraPath` fired `CAMERA_PATH` for a path equal to the held one by `List.equals`, which `java.beans` does not fire | `git log --grep "(defect 296)"` |
| 297 | viewcontroller wave, plan 1, Task 3: `PhotosController.setFileCompressionQuality` held and fired the double it was given where Java's `Float` is a float | `git log --grep "(defect 297)"` |
| 298 | viewcontroller wave, plan 1, Task 3: `PhotosController.setSelectedCameras(null)` threw the runtime's `TypeError` message where Java's `NullPointerException` names the call and the null | `git log --grep "(defect 298)"` |
| 299 | viewcontroller wave, plan 1, Task 3: `AbstractPhotoController` computed with a null ratio held where Java throws a `NullPointerException` | `git log --grep "(defect 299)"` |
| 300 | viewcontroller wave, plan 1, Task 3 fix round 1: `VideoController` rounded to a JavaScript number where Java's `Math.round(float)` gives an int (the second class of defect 294's idiom) | commit 516cb9a (`git log --grep "(defect 294)"`) |
| 301 | viewcontroller wave, plan 1, Task 3 fix round 1: `VideoController` computed with a ratio that is null or has no value where Java throws a `NullPointerException` (the second class of defect 299's idiom) | commit 5d6738e (`git log --grep "(defect 299)"`) |
| 302 | viewcontroller wave, plan 1, Task 3 fix round 1: `PhotoController`'s home camera listener threw the runtime's `TypeError` message for a null old or new camera where Java's `NullPointerException` names the call and the null (the second mismatch of defect 298's commit) | commit 2590ece (`git log --grep "(defect 298)"`) |
| 303 | viewcontroller wave, plan 1, Task 4: `BackgroundImageWizardController.setScaleDistance`, `setScaleDistancePoints` and `setOrigin` compared, held and fired the doubles they were given where Java's `Float` and `float` parameters take their floats (the background image made of them too) | `git log --grep "(defects 303-305)"` |
| 304 | viewcontroller wave, plan 1, Task 4: `BackgroundImageWizardController.setScaleDistance` compared the scale distances by value, so 0 and -0 did not replace each other, where Java compares its two `Float` objects by reference and fires them | `git log --grep "(defects 303-305)"` |
| 305 | viewcontroller wave, plan 1, Task 4: `BackgroundImageWizardController.finish()` without a scale distance made an image of scale 0 and posted its edit where Java's unboxing throws a `NullPointerException` | `git log --grep "(defects 303-305)"` |
| 306 | viewcontroller wave, plan 1, Task 4: `ImportedTextureWizardController.setWidth` and `setHeight` compared, held and fired the doubles they were given where Java's `float` parameters take their floats | `git log --grep "(defects 306-307)"` |
| 307 | viewcontroller wave, plan 1, Task 4: `ImportedTextureWizardController`'s attributes step kept the width and height ratio with a double quotient and a double product where Java divides and multiplies in floats | `git log --grep "(defects 306-307)"` |
| 308 | viewcontroller wave, plan 1, Task 4: `ImportedFurnitureWizardController.setWidth`, `setDepth`, `setHeight`, `setElevation`, `setIconYaw`, `setIconPitch` and `setIconScale` compared, held and fired the doubles they were given where Java's `float` parameters take their floats | `git log --grep "(defects 308-310)"` |
| 309 | viewcontroller wave, plan 1, Task 4: `ImportedFurnitureWizardController`'s sizes were at least the double `0.001` where Java's floor is the float `0.001f` | `git log --grep "(defects 308-310)"` |
| 310 | viewcontroller wave, plan 1, Task 4: `ImportedFurnitureWizardController`'s attributes step kept the proportions with a double quotient where Java divides and multiplies in floats | `git log --grep "(defects 308-310)"` |
| 311 | viewcontroller wave, plan 1, Task 4 fix round 1: `PhotosController.setFileCompressionQuality` compared the qualities by value, so 0 and -0 did not replace each other, where Java compares its two `Float` objects by reference and fires them (defect 304's mismatch in the photo family) | `git log --grep "(defect 311)"` |
| 312 | viewcontroller wave, plan 1, Task 5: `WizardController.goToNextStep()` and `goBackToPreviousStep()` with no step state threw the runtime's `TypeError` where Java throws a `NullPointerException` with OpenJDK's message | `git log --grep "(defect 312)"` |
| 313 | viewcontroller wave, plan 1, Task 5: `ImportedTextureWizardController.finish()` without a category threw the runtime's `TypeError` from `TexturesCatalog.add` where Java throws a `NullPointerException` with OpenJDK's message, which depends on the catalogue | `git log --grep "(defect 313)"` |
| 314 | viewcontroller wave, plan 1, Task 5: `ImportedFurnitureWizardController.finish()` with a home and no furniture controller, and `addPieceOfFurniture` with no home, threw the runtime's `TypeError` where Java throws a `NullPointerException` with OpenJDK's message | `git log --grep "(defect 314)"` |
| 315 | viewcontroller wave, plan 1, Task 6: `ModelMaterialsController.setModelSize(float, float, float)` held the doubles it was given where Java's parameters and fields are floats | `git log --grep "(defect 315)"` |
| 316 | viewcontroller wave, plan 1, Task 6: `BaseboardChoiceController.setThickness`, `setHeight` and `setMaxHeight` held the doubles they were given and refused a `-0` after a `0`, where Java's `Float` parameters hold floats and compare by reference | `git log --grep "(defect 316)"` |
| 317 | viewcontroller wave, plan 1, Task 6: `TextureChoiceController.addRecentTexture` compared a recent texture's null image with `===` where Java calls `getImage().equals(...)` and throws a `NullPointerException` | `git log --grep "(defect 317"` (the fix and its fix round 1) |
| 318 | viewcontroller wave, plan 1, Task 6 fix round 1: `BaseboardChoiceController.addPropertyChangeListener` and `removePropertyChangeListener` ignored a null property where Java throws a `NullPointerException` at `property.name()` | `git log --grep "(defect 318)"` |
| 319 | viewcontroller wave, plan 1, Task 6 fix round 1: `PageSetupController.addPropertyChangeListener` and `removePropertyChangeListener` ignored a null property where Java throws a `NullPointerException` at `property.name()` | `git log --grep "(defect 319)"` |
| 320 | viewcontroller wave, plan 1, Task 6 fix round 1: `TextureChoiceController.addPropertyChangeListener` and `removePropertyChangeListener` ignored a null property where Java throws a `NullPointerException` at `property.name()` | `git log --grep "(defect 320)"` |
| 321 | viewcontroller wave, plan 1, Task 6 fix round 1: `ModelMaterialsController.addPropertyChangeListener` and `removePropertyChangeListener` ignored a null property where Java throws a `NullPointerException` at `property.name()` | `git log --grep "(defect 321)"` |
| 322 | viewcontroller wave, plan 1, Task 6 fix round 1: `AbstractPhotoController.addPropertyChangeListener` and `removePropertyChangeListener` ignored a null property where Java throws a `NullPointerException` at `property.name()` | `git log --grep "(defect 322)"` |
| 323 | viewcontroller wave, plan 1, Task 6 fix round 1: `VideoController.addPropertyChangeListener` and `removePropertyChangeListener` ignored a null property where Java throws a `NullPointerException` at `property.name()` | `git log --grep "(defect 323)"` |
| 324 | viewcontroller wave, plan 1, Task 6 fix round 1: `WizardController.addPropertyChangeListener` and `removePropertyChangeListener` ignored a null property where Java throws a `NullPointerException` at `property.name()` | `git log --grep "(defect 324)"` |
| 325 | viewcontroller wave, plan 1, Task 7 (item 23): the constructors and the float and `Float` setters of `Wall` (ends, thickness, height, arc extent, shininesses, `move`) used a double argument as it came, where Java's parameter takes its float | `git log --grep "(V1-T7, defect 325)"` |
| 326 | viewcontroller wave, plan 1, Task 7 (item 23): the constructors, the float setters, the points methods and `move` of `Room` used a double argument as it came, where Java's float parameters (and `float [][]`) take their floats | `git log --grep "(V1-T7, defect 326)"` |
| 327 | viewcontroller wave, plan 1, Task 7 (item 23): the constructors, `setX`, `setY`, `setElevation`, `setAngle`, `setPitch` and `move` of `Label` used a double argument as it came, where Java's float parameters take their floats | `git log --grep "(V1-T7, defect 327)"` |
| 328 | viewcontroller wave, plan 1, Task 7 (item 23): the constructors, the points methods, `setThickness`, `setDashOffset`, `setElevation`, `setDashPattern` and `move` of `Polyline` used a double argument as it came, where Java's float parameters (and `float []`, `float [][]`) take their floats | `git log --grep "(V1-T7, defect 328)"` |
| 329 | viewcontroller wave, plan 1, Task 7 (item 23): the constructors, the nine float setters and `move` of `DimensionLine` used a double argument as it came, where Java's float parameters take their floats | `git log --grep "(V1-T7, defect 329)"` |
| 330 | viewcontroller wave, plan 1, Task 7 (item 23): the constructors, the six float setters and `move` of `Compass` used a double argument as it came, where Java's float parameters take their floats | `git log --grep "(V1-T7, defect 330)"` |
| 331 | viewcontroller wave, plan 1, Task 7 (item 23): the constructors and the six float setters of `Camera` used a double argument as it came, where Java's float parameters take their floats | `git log --grep "(V1-T7, defect 331)"` |
| 332 | viewcontroller wave, plan 1, Task 7 (item 23): `ObserverCamera.setPlanScale` and `move` used a double argument as it came, where Java's float parameters take their floats | `git log --grep "(V1-T7, defect 332)"` |
| 333 | viewcontroller wave, plan 1, Task 7 (item 23): the constructors of `CatalogPieceOfFurniture` (and `CatalogLight`, `CatalogShelfUnit` and `CatalogDoorOrWindow` through it) stored the sizes, elevations, icon angles, grade and model rotation as the doubles given, where Java's float parameters take their floats | `git log --grep "(V1-T7, defect 333)"` |
| 334 | viewcontroller wave, plan 1, Task 7 (item 23): the constructors of `CatalogDoorOrWindow` stored `wallThickness` and `wallDistance` as the doubles given, where Java's float parameters take their floats | `git log --grep "(V1-T7, defect 334)"` |
| 335 | viewcontroller wave, plan 1, Task 7 (item 23): the constructor of `CatalogShelfUnit` copied the shelf elevations as the doubles given, where Java's `float []` holds floats | `git log --grep "(V1-T7, defect 335)"` |
| 336 | viewcontroller wave, plan 1, Task 7 (item 23): the constructor of `Sash` stored its five values as the doubles given, where Java's float parameters take their floats | `git log --grep "(V1-T7, defect 336)"` |
| 337 | viewcontroller wave, plan 1, Task 7 fix round 1: `Compass`'s default latitude and longitude were the doubles of `Math.toRadians`, where Java casts both to float (`Compass.java:1070-1071`) | `git log --grep "(V1-T7, defect 337)"` |
| 338 | viewcontroller wave, plan 1, final review's fix round (I2, ruling V1-FR-2): `ModelMaterialsController.setModelRotation` held a double array as given, where Java's `float [][]` field holds floats | `git log --grep "(V1-FR, defect 338)"` |
| 339 | viewcontroller wave, plan 1, final review's fix round (I2, ruling V1-FR-2): `ImportedFurnitureWizardController.setModelRotation` held and fired a double array as given, where Java's `float [][]` field holds floats | `git log --grep "(V1-FR, defect 339)"` |
| 340 | viewcontroller wave, plan 2, Task 2 (items 42, V2-B): the constructors and the three setters of `Level` used a double argument as it came, where Java's float parameters take their floats | `git log --grep "(V2-T2, defect 340)"` |
| 341 | viewcontroller wave, plan 2, Task 2 (items 42, V2-B): the constructors and `deriveStyle(float)` of `TextStyle` used a double font size as it came, where Java's float parameter takes its float | `git log --grep "(V2-T2, defect 341)"` |
| 342 | viewcontroller wave, plan 2, Task 2 (items 37, 42, V2-B): the public constructor and `getInstance` of `Baseboard` held the doubles given as thickness and height, where Java's float parameters take their floats | `git log --grep "(V2-T2, defect 342)"` |
| 343 | viewcontroller wave, plan 2, Task 2 (items 27, 42, V2-B): the `wallsAlpha` of the constructors of `HomeEnvironment` and `setWallsAlpha`, `setSubpartSizeUnderLight` and `setVideoSpeed` used a double as it came, where Java's float parameters take their floats | `git log --grep "(V2-T2, defect 343)"` |
| 344 | viewcontroller wave, plan 2, Task 2 (items 27, V2-B): `HomeEnvironment.getVideoHeight` rounded the float quotient with the JavaScript `Math.round`, where Java's `Math.round(float)` saturates at `Integer.MAX_VALUE` | `git log --grep "(V2-T2, defect 344)"` |
| 345 | viewcontroller wave, plan 2, Task 2 (items 27, V2-B): `HomeEnvironment.setVideoAspectRatio(null)` threw the runtime's own `TypeError` message, where Java's `NullPointerException` names `AspectRatio.getValue()` and `videoAspectRatio` | `git log --grep "(V2-T2, defect 345)"` |
| 346 | viewcontroller wave, plan 2, Task 3: the float fields of `CompassController` (x, y, diameter, the three angles in degrees) held the double given to their setters, and its constructor and `modifyCompass` skipped Java's `(float)` casts | `git log --grep "(V2-T3, defect 346)"` |
| 347 | viewcontroller wave, plan 2, Task 3: `CompassController.setTimeZone(null)` stored the null and fired, where Java's `!timeZone.equals(...)` throws a `NullPointerException` | `git log --grep "(V2-T3, defect 347)"` |
| 348 | viewcontroller wave, plan 2, Task 3: `CompassController.addPropertyChangeListener` and `removePropertyChangeListener` ignored a null property where Java throws a `NullPointerException` at `property.name()` | `git log --grep "(V2-T3, defect 348)"` |
| 349 | viewcontroller wave, plan 2, Task 3: the float fields of `ObserverCameraController` (x, y, elevation, minimum elevation, yaw, pitch, field of view) held the double given to their setters | `git log --grep "(V2-T3, defect 349)"` |
| 350 | viewcontroller wave, plan 2, Task 3: `ObserverCameraController` converted degrees and radians with JSweet's arrows `x * Math.PI / 180` and `x * 180 / Math.PI`, one ulp off `Math.toRadians` and `Math.toDegrees` (item 6) | `git log --grep "(V2-T3, defect 350)"` |
| 351 | viewcontroller wave, plan 2, Task 3: `ObserverCameraController` took the int of `Math.round(Math.toDegrees(radians))` with `| 0`, where Java's long saturates (1e30 gives -1) before its `(int)` cast | `git log --grep "(V2-T3, defect 351)"` |
| 352 | viewcontroller wave, plan 2, Task 3: `ObserverCameraController.addPropertyChangeListener` and `removePropertyChangeListener` ignored a null property where Java throws a `NullPointerException` at `property.name()` | `git log --grep "(V2-T3, defect 352)"` |
| 353 | viewcontroller wave, plan 2, Task 3: `Home3DAttributesController.setWallsAlpha` held the double given, where Java's field and parameter are floats | `git log --grep "(V2-T3, defect 353)"` |
| 354 | viewcontroller wave, plan 2, Task 3: `Home3DAttributesController.addPropertyChangeListener` and `removePropertyChangeListener` ignored a null property where Java throws a `NullPointerException` at `property.name()` | `git log --grep "(V2-T3, defect 354)"` |
| 355 | viewcontroller wave, plan 2, Task 4: `LevelController.setElevation`, `setFloorThickness` and `setHeight` held the doubles they were given and compared by value, where Java holds `Float`s and compares them by reference (0 and -0 told apart) | `git log --grep "(V2-T4, defect 355)"` |
| 356 | viewcontroller wave, plan 2, Task 4: `LevelController`'s elevation index moves did their `int` differences, sums and decrements in doubles, where Java's wrap at 2^31 (`updateLevelElevationIndex`, `updateLevelElevation`) | `git log --grep "(V2-T4, defect 356)"` |
| 357 | viewcontroller wave, plan 2, Task 4: `LevelController` read its levels array at index -1 (a selected level the home does not hold) as `undefined`, where Java throws `ArrayIndexOutOfBoundsException` | `git log --grep "(V2-T4, defect 357)"` |
| 358 | viewcontroller wave, plan 2, Task 4: `LevelController.addPropertyChangeListener` and `removePropertyChangeListener` ignored a null property where Java throws a `NullPointerException` at `property.name()` | `git log --grep "(V2-T4, defect 358)"` |
| 359 | viewcontroller wave, plan 2, Task 4: `UserPreferencesController.setNewWallThickness`, `setNewWallHeight` and `setNewFloorThickness` held the doubles they were given, where Java's parameters and fields are floats (the unit limits clamp included) | `git log --grep "(V2-T4, defect 359)"` |
| 360 | viewcontroller wave, plan 2, Task 4: `UserPreferencesController.addPropertyChangeListener` and `removePropertyChangeListener` ignored a null property where Java throws a `NullPointerException` at `property.name()` | `git log --grep "(V2-T4, defect 360)"` |
| 361 | viewcontroller wave, plan 2, Task 4 (item 14, page code): `UserPreferences.setSupportedLanguages` fired `LANGUAGE` with an undefined variable (a `ReferenceError` once the language changed) | `git log --grep "(V2-T4, defect 361)"` |
| 362 | viewcontroller wave, plan 2, Task 4 (item 14, page code): `UserPreferences.setAutoCompletionStrings` compared its lists by identity and fired on every call, where Java fires only for a list that is not `List.equals` to the held one | `git log --grep "(V2-T4, defect 362)"` |
| 363 | viewcontroller wave, plan 2, Task 4 (item 14, page code): `RecordedUserPreferences` took the `rulersVisible` default from `isMagnetismEnabled()`, where Java takes `isRulersVisible()` | `git log --grep "(V2-T4, defect 363)"` |
| 364 | viewcontroller wave, plan 2, Task 5: `PolylineController.setThickness`, `setDashOffset` and `setElevation` held the doubles they were given and compared by value, where Java holds `Float`s and compares them by reference (0 and -0 told apart) | `git log --grep "(V2-T5, defect 364)"` |
| 365 | viewcontroller wave, plan 2, Task 5: `PolylineController` compared dash patterns with JavaScript's `!=` (two `NaN` never equal, `0` equal to `-0`) where Java calls `Arrays.equals`, and held the doubles of the pattern it was given | `git log --grep "(V2-T5, defect 365)"` |
| 366 | viewcontroller wave, plan 2, Task 5: `PolylineController.addPropertyChangeListener` and `removePropertyChangeListener` ignored a null property where Java throws a `NullPointerException` at `property.name()` | `git log --grep "(V2-T5, defect 366)"` |
| 367 | viewcontroller wave, plan 2, Task 5: `LabelController.setFontSize`, `setPitch` and `setElevation` held the doubles they were given and compared by value, where Java holds `Float`s and compares them by reference (0 and -0 told apart) | `git log --grep "(V2-T5, defect 367)"` |
| 368 | viewcontroller wave, plan 2, Task 5: `LabelController.updateProperties` compared the labels' font sizes and pitches with `===` where Java calls `Float.equals` (two `NaN` equal, `0` and `-0` different) | `git log --grep "(V2-T5, defect 368)"` |
| 369 | viewcontroller wave, plan 2, Task 5: `LabelController.addPropertyChangeListener` and `removePropertyChangeListener` ignored a null property where Java throws a `NullPointerException` at `property.name()` | `git log --grep "(V2-T5, defect 369)"` |
| 370 | viewcontroller wave, plan 2, Task 5: `LabelController.createLabel` and `modifyLabels` trimmed the text with JavaScript's `trim`, which removes every Unicode space and keeps the control characters, where Java's `String.trim` removes the characters up to U+0020 and no other | `git log --grep "(V2-T5, defect 370)"` |
| 371 | viewcontroller wave, plan 2, Task 5: `LabelController.createLabel` did not unbox its null Floats where Java does: the point of a controller of selected labels and the elevation of a creation controller | `git log --grep "(V2-T5, defect 371)"` |
| 372 | viewcontroller wave, plan 2, Task 5: `DimensionLineController` held double pitches where Java has floats: the pitch `(float)(-Math.PI / 2)` of a new line and the `(float)(Math.PI / 2)` a PLAN line keeps | `git log --grep "(V2-T5, defect 372)"` |
| 373 | viewcontroller wave, plan 2, Task 5: `DimensionLineController(Home, float, float, ...)` held the doubles of its point where Java's `Float` fields hold floats | `git log --grep "(V2-T5, defect 373)"` |
| 374 | viewcontroller wave, plan 2, Task 5: `DimensionLineController`'s ten Float setters held the doubles they were given and compared by value, where Java holds `Float`s and compares them by reference (0 and -0 told apart) | `git log --grep "(V2-T5, defect 374)"` |
| 375 | viewcontroller wave, plan 2, Task 5: `DimensionLineController.updateProperties` compared the lines' coordinates, offsets, font sizes and pitches with `===` where Java calls `Float.equals` (two `NaN` equal, `0` and `-0` different) | `git log --grep "(V2-T5, defect 375)"` |
| 376 | viewcontroller wave, plan 2, Task 5: `DimensionLineController.addPropertyChangeListener` and `removePropertyChangeListener` ignored a null property where Java throws a `NullPointerException` at `property.name()` | `git log --grep "(V2-T5, defect 376)"` |
| 377 | viewcontroller wave, plan 2, Task 5: `DimensionLineController` did its float arithmetic in doubles: the differences before `atan2` and the first sum of the elevation shift | `git log --grep "(V2-T5, defect 377)"` |
| 378 | viewcontroller wave, plan 2, Task 5: `DimensionLineController` did not unbox its null Floats where Java does: the pitch of `setOrientation(PLAN)`, the start of `setOrientation`, and the nine values of `createDimensionLine()` | `git log --grep "(V2-T5, defect 378)"` |
| 379 | viewcontroller wave, plan 2, Task 5: `DimensionLineController.createDimensionLine(float x7)` did not unbox the seven values it makes its line of, where Java unboxes each `Float` getter | `git log --grep "(V2-T5, defect 379)"` |
| 380 | viewcontroller wave, plan 2, Task 5: `DimensionLineController`'s end point setters compared values where Java hands them fresh boxes (`(float)(...)` casts, the two sums of `setOrientation`) and so always runs their body and derives the distance from the coordinates again | `git log --grep "(V2-T5, defect 380)"` |
| 381 | viewcontroller wave, plan 2, Task 6: `WallController`'s thirteen Float setters (the four coordinates, the length, the distance, the two shininesses, the three heights, the thickness and the arc extent in degrees) held the doubles they were given and compared by value, where Java holds `Float`s and compares them by reference (0 and -0 told apart) | `git log --grep "(V2-T6, defect 381)"` |
| 382 | viewcontroller wave, plan 2, Task 6: `WallController.updateProperties` compared the walls' coordinates, shininesses, baseboard thicknesses and heights, height at end and arc extent with `===`, and `modifyWalls` the height at end with the height, where Java calls `Float.equals` (two `NaN` equal, `0` and `-0` different) | `git log --grep "(V2-T6, defect 382)"` |
| 383 | viewcontroller wave, plan 2, Task 6: `WallController.addPropertyChangeListener` and `removePropertyChangeListener` ignored a null property where Java throws a `NullPointerException` at `property.name()` | `git log --grep "(V2-T6, defect 383)"` |
| 384 | viewcontroller wave, plan 2, Task 6: `WallController.setLength` and `setDistanceToEndPoint` hand the end point setters values Java makes fresh boxes of (`(float)(...)` casts), so their body always runs and derives the length and the distance from the coordinates again; the core compared values and skipped it | `git log --grep "(V2-T6, defect 384)"` |
| 385 | viewcontroller wave, plan 2, Task 6: `WallController.setLength` and `setDistanceToEndPoint` took the angle of the wall from the double differences of the points, where Java subtracts the `Float`s in float arithmetic before `Math.atan2` | `git log --grep "(V2-T6, defect 385)"` |
| 386 | viewcontroller wave, plan 2, Task 6: `WallController.modifyWalls` did not cast `Math.toRadians(arcExtent)` to a float, so an arc extent whose radians are a float zero was not read as zero (a straight wall got an arc of 0 instead of none) | `git log --grep "(V2-T6, defect 386)"` |
| 387 | viewcontroller wave, plan 2, Task 6: `WallController.updateProperties` compared the patterns of the selected walls without the `NullPointerException` Java throws when the first wall has none and the preferences have none | `git log --grep "(V2-T6, defect 387)"` |
| 388 | viewcontroller wave, plan 2, Task 7: `RoomController.addPropertyChangeListener` and `removePropertyChangeListener` ignored a null property where Java throws a `NullPointerException` at `property.name()` | `git log --grep "(V2-T7, defect 388)"` |
| 389 | viewcontroller wave, plan 2, Task 7: `RoomController.updateProperties` compared the rooms' floor and ceiling shininesses, the wall sides' shininesses and the baseboard thicknesses and heights with `===`, where Java calls `Float.equals` (two `NaN` equal, `0` and `-0` different) | `git log --grep "(V2-T7, defect 389)"` |
| 390 | viewcontroller wave, plan 2, Task 7: `RoomController`'s three Float setters (`setFloorShininess`, `setCeilingShininess`, `setWallSidesShininess`) held the doubles they were given and compared by value, where Java holds `Float`s and compares them by reference (0 and -0 told apart) | `git log --grep "(V2-T7, defect 390)"` |
| 391 | viewcontroller wave, plan 2, Task 7: `RoomController.splitWalls` computed the height of the sloping wall at the split point in doubles, where Java computes it in floats (the difference, the `(float)` distance, the product and the quotient each rounded) | `git log --grep "(V2-T7, defect 391)"` |
| 392 | viewcontroller wave, plan 2, Task 7: `RoomController.getSurface` and `getSignedSurface` (the 2 % rule that takes a wall side for a room) computed the areas in doubles, where Java accumulates `float` products and sums | `git log --grep "(V2-T7, defect 392)"` |
| 393 | viewcontroller wave, plan 2, Task 7: `RoomController.updateProperties` (the tallest wall's height) and `splitWalls` (the height at the split point) took the height of a wall that has none as `0`, where Java unboxes it and throws a `NullPointerException` | `git log --grep "(V2-T7, defect 393)"` |
| 394 | viewcontroller wave, plan 2, Task 7: `RoomController.isPropertyEditable` answered `true` for a null property, where Java's `switch` on it throws a `NullPointerException` | `git log --grep "(V2-T7, defect 394)"` |
| 395 | viewcontroller wave, plan 2, final review fix wave: `RoomController.computeIntersection` subtracted in doubles the four coordinate differences Java subtracts as floats before its `1E-4` test, so `splitWalls` split a wall at a point Java leaves alone | `git log --grep "(V2-FR, defect 395)"` |
| 396 | viewcontroller wave, plan 2, final review fix wave: `UserPreferencesController.setAutoSaveDelayForRecovery` fired the old delay as it was, where Java fires the `float` its `int` becomes (`2147483647` as `2.1474836E9`) | `git log --grep "(V2-FR, defect 396)"` |
| 397 | viewcontroller wave, plan 3, Task 3 (items 42, V3-D): the constructor of `Transformation` held the doubles of its matrix, where Java's `float [][]` parameter holds floats | `git log --grep "(V3-T3, defect 397)"` |
| 398 | viewcontroller wave, plan 3, Task 3 (items 42, V3-D): `HomeShelfUnit.setShelfElevations` stored and fired the doubles given, where Java's `float []` parameter holds floats | `git log --grep "(V3-T3, defect 398)"` |
| 399 | viewcontroller wave, plan 3, Task 3 (items 42, V3-D): `HomePieceOfFurniture.setModelRotation` stored and fired the doubles given, where Java's `float [][]` parameter holds floats | `git log --grep "(V3-T3, defect 399)"` |
| 400 | viewcontroller wave, plan 3, Task 3 (items 42, V3-D): the constructors of `HomeTexture` held the doubles given as offsets, angle and scale, where Java's float parameters take their floats | `git log --grep "(V3-T3, defect 400)"` |
| 401 | viewcontroller wave, plan 3, Task 3 (items 42, V3-D): the constructors of `HomeMaterial` held the double given as shininess, where Java's `Float` parameter holds a float | `git log --grep "(V3-T3, defect 401)"` |
| 402 | viewcontroller wave, plan 3, Task 3 (items 42, V3-D): the constructors of `HomePrint` held the doubles given as paper sizes, margins and plan scale, where Java's float parameters take their floats | `git log --grep "(V3-T3, defect 402)"` |
| 403 | viewcontroller wave, plan 3, Task 3 (items 31, 42, V3-D): the constructors of `BackgroundImage` held the doubles given as distances, points and origin, where Java's float parameters take their floats | `git log --grep "(V3-T3, defect 403)"` |
| 404 | viewcontroller wave, plan 3, Task 3 (items 37, 42, V3-D): the constructors of `LightSource` held the doubles given as position and diameter, where Java's float parameters take their floats | `git log --grep "(V3-T3, defect 404)"` |
| 405 | viewcontroller wave, plan 3, Task 3 (items 37, 42, V3-D): the constructor of `BoxBounds` held the doubles given as corners, where Java's float parameters take their floats | `git log --grep "(V3-T3, defect 405)"` |
| 406 | viewcontroller wave, plan 3, Task 3 (items 42, 47, V3-D): `Home(float wallHeight)` held the double given, where Java's float parameter takes its float | `git log --grep "(V3-T3, defect 406)"` |
| 407 | viewcontroller wave, plan 3, Task 3 fix round 1 (items 42, V3-T3-F1): the constructors of `CatalogTexture` held the doubles given as width and height, where Java's float parameters take their floats | `git log --grep "(V3-T3, defect 407)"` |
| 408 | viewcontroller wave, plan 3, Task 4 (V3-T4): the two level listeners of `HomeController3D` added the elevations to the camera's height in doubles, where Java adds floats one at a time | `git log --grep "(V3-T4, defect 408)"` |
| 409 | viewcontroller wave, plan 3, Task 4 (V3-T4): `HomeController3D.storeCamera(null)` stored the camera when other cameras were stored, where Java throws a `NullPointerException` at `name.equals` | `git log --grep "(V3-T4, defect 409)"` |
| 410 | viewcontroller wave, plan 3, Task 4 (V3-T4): `HomeController3D.deleteCameras` accepted a null list, and a list longer than the stored cameras, where Java throws a `NullPointerException` and an `IllegalArgumentException` | `git log --grep "(V3-T4, defect 410)"` |
| 411 | viewcontroller wave, plan 3, Task 4 (V3-T4): `HomeController3D.TopCameraState` computed the aerial view bounds, the distances and the camera's position in doubles, where Java computes them with floats | `git log --grep "(V3-T4, defect 411)"` |
| 412 | viewcontroller wave, plan 3, Task 4 (V3-T4): `HomeController3D.ObserverCameraState` took its commands' deltas as doubles and multiplied the sines and cosines unrounded, where Java's parameters and casts are floats | `git log --grep "(V3-T4, defect 412)"` |
| 413 | viewcontroller wave, plan 3, Task 4 (V3-T4): `HomeController3D.EditingCameraState` took the mouse's coordinates as doubles and computed the ratios, angles and deltas of a drag in doubles, where Java's parameters and arithmetic are floats | `git log --grep "(V3-T4, defect 413)"` |
| 414 | viewcontroller wave, plan 3, Task 4 (V3-T4): `HomeController3D.EditingCameraState` handed the 3D view `Math.round` of the mouse's coordinates, where Java's `Math.round(float)` gives an `int` (0 for NaN, the integer range's ends for the huge, 0 for -0.4) | `git log --grep "(V3-T4, defect 414)"` |
| 415 | viewcontroller wave, plan 3, Task 4 fix round 1 (V3-T4-F1): `HomeController3D.TopCameraState` compared the minimum width and depth of the bounds with double differences, where Java subtracts floats | `git log --grep "(V3-T4, defect 415)"` |
| 416 | viewcontroller wave, plan 3, Task 4 fix round 1 (V3-T4-F2): `ObserverCameraState.getMinimumElevation()` and the controller's minimum elevation of the observer camera returned a double sum, where Java returns floats | `git log --grep "(V3-T4, defect 416)"` |
| 417 | viewcontroller wave, plan 3, Task 5 (V3-T5): `FurnitureController.toggleFurnitureSort` and `sortFurniture` took a null property name, where Java throws a `NullPointerException` (three commits: ddffa83, 7fd904a, and the fix round that undid 7fd904a's third arm, V3-T5-F1) | `git log --grep "(V3-T5, defect 417)"` |
| 418 | viewcontroller wave, plan 3, Task 5 (V3-T5): the group, ungroup and delete edits kept their pieces in a JSweet map emulation that threw for a null key beside another and iterated in the order the keys were met, where Java's `HashMap` iterates its null key first (barring a group that hashes into bucket 0, V3-T5-3) | `git log --grep "(V3-T5, defect 418)"` |
| 419 | viewcontroller wave, plan 3, Task 5 (V3-T5): the sort along an axis compared the distances by subtraction, where Java's `Double.compare` orders -0 before 0 | `git log --grep "(V3-T5, defect 419)"` |
| 420 | viewcontroller wave, plan 3, Task 5 (V3-T5): the alignments on the top, bottom, left and right of the lead piece added in doubles, where Java adds floats | `git log --grep "(V3-T5, defect 420)"` |
| 421 | viewcontroller wave, plan 3, Task 5 (V3-T5): the alignments along the sides of the lead piece, and side by side, computed their angles, deltas and side distance in doubles, where Java's are floats | `git log --grep "(V3-T5, defect 421)"` |
| 422 | viewcontroller wave, plan 3, Task 5 (V3-T5): the distribution of furniture took the vertical axis angle as a double and grew its position in doubles, where Java's are floats | `git log --grep "(V3-T5, defect 422)"` |
| 423 | viewcontroller wave, plan 3, Task 5 (V3-T5): the elevation reset and the surrounding furniture added elevations, products and margins in doubles, and started the highest elevation below `Float.MIN_VALUE` | `git log --grep "(V3-T5, defect 423)"` |
| 424 | viewcontroller wave, plan 3, Task 5 (V3-T5): `deleteFurniture` removed one occurrence of a group's pieces from its list where Java's `removeAll` removes every one | `git log --grep "(V3-T5, defect 424)"` |
| 425 | viewcontroller wave, plan 3, Task 6 (V3-T6): `HomeFurnitureController`'s setters of a Java `Float` (x, y, elevation, angle, roll, pitch, light power, width, depth, height) kept the double they were given and compared with `===`, where Java's boxes hold floats compared with `Float.equals` | `git log --grep "(V3-T6, defect 425)"` |
| 426 | viewcontroller wave, plan 3, Task 6 (V3-T6): the proportional resize computed its ratio and the sizes it gives the other two in doubles, where Java's are floats | `git log --grep "(V3-T6, defect 426)"` |
| 427 | viewcontroller wave, plan 3, Task 6 (V3-T6): the angle in degrees of a huge, infinite or not a number radian angle: Java's `Math.round(double)` is a saturated long and its int cast keeps the low 32 bits of the sum | `git log --grep "(V3-T6, defect 427)"` |
| 428 | viewcontroller wave, plan 3, Task 6 (V3-T6): the wall cut-out of a door moved by `setModelTransformations(..., x, y, elevation, width, depth, height)` was computed in doubles, and the values it unboxes were not unboxed | `git log --grep "(V3-T6, defect 428)"` |
| 429 | viewcontroller wave, plan 3, Task 6 (V3-T6): a modified price was rounded to 0 digits for JPY and VND and to 2 for every other currency, where Java uses the currency's fraction digits, keeps the price of an unknown code and fails for a null one (new `Currency` bridge) | `git log --grep "(V3-T6, defect 429)"` |
| 430 | viewcontroller wave, plan 3, Task 6 (V3-T6): the preset transformations of a catalog piece were read with JavaScript's `parseFloat`, `trim` and `\s`, where Java's `Float.parseFloat`, `String.trim` and `\s` refuse or split differently (items 42 and 46) | `git log --grep "(V3-T6, defect 430)"` |
| 431 | viewcontroller wave, plan 3, Task 6 (V3-T6): `setAdditionalProperties` compared the two maps by identity, where Java's `Map.equals` compares their entries | `git log --grep "(V3-T6, defects 431-432)"` |
| 432 | viewcontroller wave, plan 3, Task 6 (V3-T6): the additional properties a modification sets and an undo restores were plain objects read with prototype lookup, so a property named `toString`, `constructor` or `__proto__` failed or was lost (item 7) | `git log --grep "(V3-T6, defects 431-432)"` |
| 433 | viewcontroller wave, plan 3, Task 6 (V3-T6): a null property given to `addPropertyChangeListener`, `removePropertyChangeListener` or `isPropertyEditable` was ignored or answered, where Java throws a `NullPointerException` (item 38) | `git log --grep "(V3-T6, defect 433)"` |
| 434 | viewcontroller wave, plan 3, Task 6 (V3-T6): `getModelPresetTransformations(index)` answered undefined for a missing index, where Java's lists throw an `IndexOutOfBoundsException` | `git log --grep "(V3-T6, defect 434)"` |
| 435 | viewcontroller wave, plan 3, Task 6 (V3-T6): a light power set on a selection with a piece that is not a light failed with a `TypeError`, where Java throws a `ClassCastException` | `git log --grep "(V3-T6, defect 435)"` |
| 436 | viewcontroller wave, plan 3, Task 6 (V3-T6): the additional properties of a modification were set in the order they were put, where Java's `HashMap` iterates them by bucket | `git log --grep "(V3-T6, defect 436)"` |
| 437 | viewcontroller wave, plan 3, Task 6 (V3-T6): the width or depth that follows the other for a piece whose two are not free was scaled with double arithmetic, where Java multiplies and divides floats | `git log --grep "(V3-T6, defect 437)"` |
| 438 | viewcontroller wave, plan 3, Task 6 fix round 1 (V3-T6-F1): `HomeObject.getPropertyNames` and `Home.getPropertyNames` returned a snapshot in insertion order, where Java's is the live, fail-fast key set of a singleton map or a HashMap in bucket order, so `ModifiedPieceOfFurniture.reset` completed an undo that Java stops with a `ConcurrentModificationException` | `git log --grep "(V3-T6, defect 438)"` |
| 439 | viewcontroller wave, plan 3, Task 6 fix round 3 (V3-T6-F8): `CatalogPieceOfFurniture.getPropertyNames` listed the names in the order of the puts, where Java's map is an empty map, a singleton map or `new HashMap(properties)` then `putAll(contents)`, in HashMap order, so a catalogue piece copied into a home (`HomePieceOfFurniture.copyProperties`, `FurnitureController.createHomePieceOfFurniture`) put its properties in another order | `git log --grep "(V3-T6, defect 439)"` |
| 440 | viewcontroller wave, plan 3, Task 7 (V3-T7): `HomeController.zoomIn` and `zoomOut` multiplied and divided the plan's scale with doubles, where Java's `float newScale = planController.getScale() * 1.5f` and `/ 1.5f` are floats | `git log --grep "(V3-T7, defect 440)"` |
| 441 | viewcontroller wave, plan 3, Task 7 (V3-T7): `HomeController.drop(..., level, dx, dy, Float dz)` took `Math.max(0, null)` as 0 where Java's `(float)Math.max(0, dz)` unboxes the null elevation (NullPointerException) | `git log --grep "(V3-T7, defect 441)"` |
| 442 | viewcontroller wave, plan 3, Task 7 (V3-T7): `HomeController.drop` at a level did not cast `items.get(0)` to a piece as Java does (IndexOutOfBoundsException for an empty list, ClassCastException for a wall or the compass, NullPointerException for a null item) | `git log --grep "(V3-T7, defect 442)"` |
| 443 | viewcontroller wave, plan 3, Task 7 (V3-T7): the three `import...Library(String)` of `HomeController` caught every exception, where Java catches only `RecorderException` | `git log --grep "(V3-T7, defect 443)"` |
| 444 | viewcontroller wave, plan 3, Task 7 (V3-T7): `HomeController.paste` compared the points of the pasted and selected items with `JSON.stringify`, where Java's `Arrays.deepEquals` tells 0 from -0 | `git log --grep "(V3-T7, defect 444)"` |
| 445 | viewcontroller wave, plan 3, Task 7 (V3-T7): the write of the preferences that `HomeController`'s listeners schedule caught every exception, where Java catches only `RecorderException` | `git log --grep "(V3-T7, defect 445)"` |
| 446 | viewcontroller wave, plan 3, Task 7 (V3-T7): `HomeController.pasteStyle` read an undefined first clipboard item (a null or empty clipboard) and posted an empty edit, where Java's `getClipboardItems().get(0)` throws | `git log --grep "(V3-T7, defect 446)"` |
| 447 | viewcontroller wave, plan 3, Task 7 (V3-T7): `HomeController.addFurnitureToGroup` and `pasteToGroup` cast the first selected item to a group without Java's IndexOutOfBoundsException (no selection) or ClassCastException (not a group) | `git log --grep "(V3-T7, defect 447)"` |
| 448 | viewcontroller wave, plan 3, Task 7 fix round 1 (V3-T7): `HomeController.drop(items, view, beforeItem)` did not cast `beforeItem` to a piece as Java's `(HomePieceOfFurniture)beforeItem` does (ClassCastException for a wall or the compass) | `git log --grep "(V3-T7, defect 448)"` |
| 449 | viewcontroller wave, plan 3, Task 7 fix round 1 (V3-T7): `HomeController.drop` and `dropFiles` kept the double offsets they were given, where Java's `float dx, dy` move a wall by the float and compare it with 0 | `git log --grep "(V3-T7, defect 449)"` |
| 450 | viewcontroller wave, plan 4, Task 2 (V4-T2): the flips of `PlanController` (symmetry axis, mirrored coordinates, `(float)Math.PI`, the name offsets and the text base offset) computed in doubles, where Java rounds every float operation | `git log --grep "(V4-T2, defect 450)"` finds `3a4ba8f`, which holds defects 450-461 in one commit (ruling V4-T2-C1: each row's command finds that commit, whose message names all twelve) |
| 451 | viewcontroller wave, plan 4, Task 2 (V4-T2): `joinSelectedWalls` with fewer than two walls selected did nothing, where Java's `selectedWalls.get(1)` throws an `IndexOutOfBoundsException` | `git log --grep "(V4-T2, defect 451)"` finds `3a4ba8f`, which holds defects 450-461 in one commit (ruling V4-T2-C1: each row's command finds that commit, whose message names all twelve) |
| 452 | viewcontroller wave, plan 4, Task 2 (V4-T2): the comparator of `joinSelectedWalls` returned the difference of two distances, where Java returns `Double.compare` (a wall with a NaN end sorted as equal to every wall) | `git log --grep "(V4-T2, defect 452)"` finds `3a4ba8f`, which holds defects 450-461 in one commit (ruling V4-T2-C1: each row's command finds that commit, whose message names all twelve) |
| 453 | viewcontroller wave, plan 4, Task 2 (V4-T2): `joinSelectedWalls` gave `atan2` the exact differences of the coordinates, where Java's float differences are rounded (two walls near the 1 degree limit were judged parallel or not otherwise) | `git log --grep "(V4-T2, defect 453)"` finds `3a4ba8f`, which holds defects 450-461 in one commit (ruling V4-T2-C1: each row's command finds that commit, whose message names all twelve) |
| 454 | viewcontroller wave, plan 4, Task 2 (V4-T2): `computeIntersection` (the join of two walls, the furniture magnetism) computed the slopes, intercepts and the intersection in doubles, where Java rounds every float operation | `git log --grep "(V4-T2, defect 454)"` finds `3a4ba8f`, which holds defects 450-461 in one commit (ruling V4-T2-C1: each row's command finds that commit, whose message names all twelve) |
| 455 | viewcontroller wave, plan 4, Task 2 (V4-T2): `increaseTextSize` and `decreaseTextSize` used double factors and a double product, where Java's float factor and float product give another size after `Math.round` (8.25 shrank to 8, Java 7) | `git log --grep "(V4-T2, defect 455)"` finds `3a4ba8f`, which holds defects 450-461 in one commit (ruling V4-T2-C1: each row's command finds that commit, whose message names all twelve) |
| 456 | viewcontroller wave, plan 4, Task 2 (V4-T2): `pressMouse`, `releaseMouse`, `moveMouse`, `moveSelection`, `zoom` and `setScale` kept the doubles they were given, where Java's `float` parameters take their float | `git log --grep "(V4-T2, defect 456)"` finds `3a4ba8f`, which holds defects 450-461 in one commit (ruling V4-T2-C1), and `538ddfa` (the restored entry round of `releaseMouse`) |
| 457 | viewcontroller wave, plan 4, Task 2 (V4-T2): `getMinimumScale` returned the double 0.01, where Java's `0.01f` is a float (a scale below it became a double) | `git log --grep "(V4-T2, defect 457)"` finds `3a4ba8f`, which holds defects 450-461 in one commit (ruling V4-T2-C1: each row's command finds that commit, whose message names all twelve) |
| 458 | viewcontroller wave, plan 4, Task 2 (V4-T2): `setScale` computed the plan scale of the observer camera as `0.4 / scale` in doubles, where Java divides the float `0.4f` (the camera's plan scale and size differed in the last digits) | `git log --grep "(V4-T2, defect 458)"` finds `3a4ba8f`, which holds defects 450-461 in one commit (ruling V4-T2-C1: each row's command finds that commit, whose message names all twelve) |
| 459 | viewcontroller wave, plan 4, Task 2 (V4-T2): `setScale` stored the scale in the home as the text of a double (`0.3003000009179111`), where Java stores `String.valueOf(float)` (`0.3003`) | `git log --grep "(V4-T2, defect 459)"` finds `3a4ba8f`, which holds defects 450-461 in one commit (ruling V4-T2-C1: each row's command finds that commit, whose message names all twelve) |
| 460 | viewcontroller wave, plan 4, Task 2 (V4-T2): a null property given to `addPropertyChangeListener` or `removePropertyChangeListener` was taken as every property, where Java throws a `NullPointerException` (item 38) | `git log --grep "(V4-T2, defect 460)"` finds `3a4ba8f`, which holds defects 450-461 in one commit (ruling V4-T2-C1: each row's command finds that commit, whose message names all twelve) |
| 461 | viewcontroller wave, plan 4, Task 2 (V4-T2): `splitSelectedWall` of a wall with a height at end and no height added `null + height`, where Java's unboxing of the null Float throws a `NullPointerException` | `git log --grep "(V4-T2, defect 461)"` finds `3a4ba8f`, which holds defects 450-461 in one commit (ruling V4-T2-C1: each row's command finds that commit, whose message names all twelve) |
| 462 | viewcontroller wave, plan 4, Task 2 fix round 1 (V4-T2-F1): `splitSelectedWall` took the middle of the wall as a double sum, where Java's float sum overflows to `Infinity` (3.0E38 and 3.2E38) | `git log --grep "(V4-T2, defect 462)"` |
| 463 | viewcontroller wave, plan 4, Task 3 (V4-T3): `getRotatedRectangle` and the readers of area paths kept doubles where Java builds floats | `git log --grep "(V4-T3, defect 463)"` |
| 464 | viewcontroller wave, plan 4, Task 3 (V4-T3): the magnetised furniture of `PlanController` (`adjustPieceOfFurniture*`, `getReferenceWall`, `isIntersectionEmpty`) computed its floats in doubles (items 10, 24, 64) | `git log --grep "(V4-T3, defect 464)"` |
| 465 | viewcontroller wave, plan 4, Task 3 (V4-T3): the dimension lines along a wall and between points, and the selection margin, computed floats in doubles (items 10 and 11, one half each) | `git log --grep "(V4-T3, defect 465)"` |
| 466 | viewcontroller wave, plan 4, Task 3 (V4-T3): `computeRoomPointsAt` computed the door steps of a room in doubles | `git log --grep "(V4-T3, defect 466)"` |
| 467 | viewcontroller wave, plan 4, Task 3 (V4-T3): the room and piece name hit tests (`getRoomNameAt`, `getRoomRotatedNameAt`, `getPieceOfFurnitureNameAt`, `getPieceOfFurnitureRotatedNameAt`) trimmed the name with JavaScript's `trim` | `git log --grep "(V4-T3, defect 467)"` |
| 468 | viewcontroller wave, plan 4, Task 3 (V4-T3): the hit tests of walls and rooms, the room text sums and the dragged items kept doubles (items 24 and 71, first half) | `git log --grep "(V4-T3, defect 468)"` |
| 469 | viewcontroller wave, plan 4, Task 3 (V4-T3): `addLevel` added the elevation of a new level in doubles | `git log --grep "(V4-T3, defect 469)"` |
| 470 | viewcontroller wave, plan 4, Task 3 (V4-T3): the size-in-plan listener scaled the size of a resized piece in doubles (item 62) | `git log --grep "(V4-T3, defect 470)"` |
| 471 | viewcontroller wave, plan 4, Task 4 (V4-T4): the room point edits of `PlanController` (`addPointToSelectedRoom` and its four neighbours) kept the doubles they were given | `git log --grep "(V4-T4, defect 471)"` |
| 472 | viewcontroller wave, plan 4, Task 4 (V4-T4): `isRoomPointsComputableAt` compared the room points with `JSON.stringify` where Java's `Arrays.deepEquals` compares float bits | `git log --grep "(V4-T4, defect 472)"` |
| 473 | viewcontroller wave, plan 4, Task 4 (V4-T4): the `post*` methods of the edits kept the old values they were given as doubles, and `postWallArcExtent` compared Floats with `===` | `git log --grep "(V4-T4, defect 473)"` |
| 474 | viewcontroller wave, plan 4, Task 4 (V4-T4): the text hit tests of `PlanController` (`isItemTextAt`, `isTextAnglePointAt`) kept doubles where Java works in floats (item 71, the `:5273` and `:5511` halves) | `git log --grep "(V4-T4, defect 474)"` |
| 475 | viewcontroller wave, plan 4, Task 4 (V4-T4): `moveItems` and its helpers moved the items by the doubles they were given where Java adds floats | `git log --grep "(V4-T4, defect 475)"` |
| 476 | viewcontroller wave, plan 4, Task 4 (V4-T4): the camera, compass and label indicators, the height of a dimension line and a door's area ratio were computed in doubles where Java works in floats | `git log --grep "(V4-T4, defect 476)"` |
| 477 | viewcontroller wave, plan 4, Task 4 (V4-T4): `getSelectableItemsAt` sorted the furniture at a point by a subtraction where Java uses `-Float.compare` (signed zeros and NaN) | `git log --grep "(V4-T4, defect 477)"` |
| 478 | viewcontroller wave, plan 4, Task 5 (V4-T5): `ResizedPieceOfFurniture.setPieceOfFurnitureSize` took no float parameters and scaled the sizes in plan in doubles (item 62's `:8738-8739` half) | `git log --grep "(V4-T5, defect 478)"` |
| 479 | viewcontroller wave, plan 4, Task 5 (V4-T5): `PointWithAngleMagnetism` (the point a wall, room, polyline or dimension line end, or an aligned move, is magnetised to) computed in doubles where Java works in floats | `git log --grep "(V4-T5, defect 479)"` |
| 480 | viewcontroller wave, plan 4, Task 5 (V4-T5): `WallPointWithAngleMagnetism` (a wall point magnetised to the ends of the other walls) computed its margin, gaps and projected point in doubles | `git log --grep "(V4-T5, defect 480)"` |
| 481 | viewcontroller wave, plan 4, Task 5 (V4-T5): `RoomPointWithAngleMagnetism` (a room point magnetised to the points of the rooms and the corners of the walls) computed its margin, gaps and projected point in doubles | `git log --grep "(V4-T5, defect 481)"` |
| 482 | viewcontroller wave, plan 4, Task 5 (V4-T5): `PointMagnetizedToClosestWallOrRoomPoint` compared the closest distance with a double square of the margin and took no float parameters | `git log --grep "(V4-T5, defect 482)"` |
| 483 | viewcontroller wave, plan 4, Task 5 (V4-T5): the panning state moved the plan view by doubles where Java gives it float products and quotients | `git log --grep "(V4-T5, defect 483)"` |
| 484 | viewcontroller wave, plan 4, Task 5 (V4-T5): `Room`'s hit-test queries (`containsPoint`, `getPointIndexAt`, `isNameCenterPointAt` and `isAreaCenterPointAt`) took their Java float parameters as doubles (item 24) | `git log --grep "(V4-T5, defect 484)"` |
| 485 | viewcontroller wave, plan 4, Task 5 (V4-T5): `Polyline`'s hit-test queries (`containsPoint` and `getPointIndexAt`) took their Java float parameters as doubles (item 24) | `git log --grep "(V4-T5, defect 485)"` |
| 486 | viewcontroller wave, plan 4, Task 5 (V4-T5): `Label`'s hit-test queries (`containsPoint`) took their Java float parameters as doubles (item 24) | `git log --grep "(V4-T5, defect 486)"` |
| 487 | viewcontroller wave, plan 4, Task 5 (V4-T5): `HomePieceOfFurniture`'s hit-test queries (`containsPoint`, `isPointAt`, `isTopLeftPointAt`, `isTopRightPointAt`, `isBottomLeftPointAt`, `isBottomRightPointAt` and `isNameCenterPointAt`) took their Java float parameters as doubles (item 24) | `git log --grep "(V4-T5, defect 487)"` |
| 488 | viewcontroller wave, plan 4, Task 5 (V4-T5): `DimensionLine`'s hit-test queries (`containsPoint`, `isMiddlePointAt`, `containsStartExtensionLinetAt`, `containsEndExtensionLineAt`, `isTopPointAt`, `isRightPointAt`, `isBottomPointAt` and `isLeftPointAt`) took their Java float parameters as doubles (item 24) | `git log --grep "(V4-T5, defect 488)"` |
| 489 | viewcontroller wave, plan 4, Task 5 (V4-T5): `Wall`'s hit-test queries (`containsPoint` (both forms), `isMiddlePointAt`, `containsWallStartAt` and `containsWallEndAt`) took their Java float parameters as doubles (item 24) | `git log --grep "(V4-T5, defect 489)"` |
| 490 | viewcontroller wave, plan 4, Task 5 (V4-T5): `Compass`'s hit-test queries (`containsPoint`) took their Java float parameters as doubles (item 24) | `git log --grep "(V4-T5, defect 490)"` |
| 491 | viewcontroller wave, plan 4, Task 5 (V4-T5): `ObserverCamera`'s hit-test queries (`containsPoint`) took their Java float parameters as doubles (item 24) | `git log --grep "(V4-T5, defect 491)"` |
| 492 | viewcontroller wave, plan 4, Task 5 fix round 1 (V4-T5-F1): the panning state divided the pixel difference by the scale without Java's int wrap and float widening | `git log --grep "(V4-T5, defect 492)"` |
| 493 | viewcontroller wave, plan 4, Task 6 (V4-T6): the wall creation state called its own `setEditionActivated` where Java calls the controller's, and recursed | `git log --grep "(V4-T6, defect 493)"` |
| 494 | viewcontroller wave, plan 4, Task 6 (V4-T6): `AbstractWallState` computed the wall angle and the arc extent of the wall states in doubles | `git log --grep "(V4-T6, defect 494)"` |
| 495 | viewcontroller wave, plan 4, Task 6 (V4-T6): the wall drawing state computed its typed, next and around-a-room points and its arc extents in doubles | `git log --grep "(V4-T6, defect 495)"` |
| 496 | viewcontroller wave, plan 4, Task 6 (V4-T6): the wall drawing state took the sign of a typed arc extent with JSweet's signum, which loses the sign of -0 | `git log --grep "(V4-T6, defect 496)"` |
| 497 | viewcontroller wave, plan 4, Task 6 (V4-T6): the wall resize state computed its point and its dimension lines in doubles, and dropped those of exactly 0.01f (item 11) | `git log --grep "(V4-T6, defect 497)"` |
| 498 | viewcontroller wave, plan 4, Task 6 (V4-T6): the wall arc extent state computed its middle point and its press offsets in doubles | `git log --grep "(V4-T6, defect 498)"` |
| 499 | viewcontroller wave, plan 4, Task 6 (V4-T6): the piece rotation state computed its angles in doubles | `git log --grep "(V4-T6, defect 499)"` |
| 500 | viewcontroller wave, plan 4, Task 6 (V4-T6): the piece rotation state rounded with JavaScript's `Math.round` where Java's gives an int and a long | `git log --grep "(V4-T6, defect 500)"` |
| 501 | viewcontroller wave, plan 4, Task 6 (V4-T6): the piece pitch state took the mouse's offsets as doubles | `git log --grep "(V4-T6, defect 501)"` |
| 502 | viewcontroller wave, plan 4, Task 6 (V4-T6): the piece pitch state rounded its tool tip with JavaScript's `Math.round` where Java's is a long | `git log --grep "(V4-T6, defect 502)"` |
| 503 | viewcontroller wave, plan 4, Task 6 (V4-T6): the piece roll state took the mouse's offsets as doubles | `git log --grep "(V4-T6, defect 503)"` |
| 504 | viewcontroller wave, plan 4, Task 6 (V4-T6): the piece roll state rounded its tool tip with JavaScript's `Math.round` where Java's is a long | `git log --grep "(V4-T6, defect 504)"` |
| 505 | viewcontroller wave, plan 4, Task 6 (V4-T6): the piece elevation state computed the mouse's offsets as doubles | `git log --grep "(V4-T6, defect 505)"` |
| 506 | viewcontroller wave, plan 4, Task 6 (V4-T6): the piece height state computed its offsets and its scale as doubles (completed by defect 518) | `git log --grep "(V4-T6, defect 506)"`, and `git log --grep "(V4-T6, defect 518)"` for its completion |
| 507 | viewcontroller wave, plan 4, Task 6 (V4-T6): the piece size state computed its offsets, its scale and its sizes as doubles | `git log --grep "(V4-T6, defect 507)"` |
| 508 | viewcontroller wave, plan 4, Task 6 (V4-T6): the light power state computed the mouse's offset and the new power as doubles | `git log --grep "(V4-T6, defect 508)"` |
| 509 | viewcontroller wave, plan 4, Task 6 (V4-T6): the light power state rounded its tool tip with JavaScript's `Math.round` where Java's is an int | `git log --grep "(V4-T6, defect 509)"` |
| 510 | viewcontroller wave, plan 4, Task 6 (V4-T6): the piece name offset state added the mouse's coordinates to the offsets as doubles | `git log --grep "(V4-T6, defect 510)"` |
| 511 | viewcontroller wave, plan 4, Task 6 (V4-T6): the piece name rotation state computed its angles in doubles | `git log --grep "(V4-T6, defect 511)"` |
| 512 | viewcontroller wave, plan 4, Task 6 (V4-T6): the piece name rotation state rounded its magnetised angle with JavaScript's `Math.round` where Java's is an int | `git log --grep "(V4-T6, defect 512)"` |
| 513 | viewcontroller wave, plan 4, Task 6 (V4-T6): the observer yaw state computed its angles in doubles | `git log --grep "(V4-T6, defect 513)"` |
| 514 | viewcontroller wave, plan 4, Task 6 (V4-T6): the observer yaw state rounded its tool tip with JavaScript's `Math.round` where Java's is a long | `git log --grep "(V4-T6, defect 514)"` |
| 515 | viewcontroller wave, plan 4, Task 6 (V4-T6): the observer pitch state took the mouse's offsets and its sum as doubles | `git log --grep "(V4-T6, defect 515)"` |
| 516 | viewcontroller wave, plan 4, Task 6 (V4-T6): the observer pitch state rounded its tool tip with JavaScript's `Math.round` where Java's is a long | `git log --grep "(V4-T6, defect 516)"` |
| 517 | viewcontroller wave, plan 4, Task 6 (V4-T6): the observer elevation state computed its elevation, its minimum and its observer height as doubles | `git log --grep "(V4-T6, defect 517)"` |
| 518 | viewcontroller wave, plan 4, Task 6 (V4-T6): the piece height state left the length unit's minimum and magnetised heights as doubles | `git log --grep "(V4-T6, defect 518)"` |
| 519 | viewcontroller wave, plan 4, Task 6 (V4-T6): the wall arc extent rounded with JavaScript's `Math.round` where Java's gives a long, so a NaN stayed NaN | `git log --grep "(V4-T6, defect 519)"` |
| 520 | viewcontroller wave, plan 4, Task 6 (V4-T6): the wall's shape of a round wall of 3.0E38 was not empty and its empty shape did not throw | `git log --grep "(V4-T6, defect 520)"` |
| 521 | viewcontroller wave, plan 4, Task 7 (V4-T7): the dimension line, room and polyline creation states called their own `setEditionActivated` where Java calls the controller's, and recursed | `git log --grep "(V4-T7, defect 521)"` |
| 522 | viewcontroller wave, plan 4, Task 7 (V4-T7): the dimension line drawing state computed its typed values, its angle and its default length in doubles | `git log --grep "(V4-T7, defect 522)"` |
| 523 | viewcontroller wave, plan 4, Task 7 (V4-T7): the dimension line resize state computed its resize point, its distances and its new end in doubles | `git log --grep "(V4-T7, defect 523)"` |
| 524 | viewcontroller wave, plan 4, Task 7 (V4-T7): the dimension line offset state computed its middle point, its offsets and its angle in doubles | `git log --grep "(V4-T7, defect 524)"` |
| 525 | viewcontroller wave, plan 4, Task 7 (V4-T7): the dimension line pitch rotation state computed its angles in doubles | `git log --grep "(V4-T7, defect 525)"` |
| 526 | viewcontroller wave, plan 4, Task 7 (V4-T7): the dimension line pitch rotation state rounded the magnetised pitch with JavaScript's `Math.round` where Java's gives an int | `git log --grep "(V4-T7, defect 526)"` |
| 527 | viewcontroller wave, plan 4, Task 7 (V4-T7): the dimension line height state computed its heights in doubles | `git log --grep "(V4-T7, defect 527)"` |
| 528 | viewcontroller wave, plan 4, Task 7 (V4-T7): the dimension line elevation state computed its elevations in doubles | `git log --grep "(V4-T7, defect 528)"` |
| 529 | viewcontroller wave, plan 4, Task 7 (V4-T7): the room states computed their side lengths and angles in doubles and compared float points with `==` | `git log --grep "(V4-T7, defect 529)"` |
| 530 | viewcontroller wave, plan 4, Task 7 (V4-T7): the room drawing state computed its typed values, its angles and its default length in doubles | `git log --grep "(V4-T7, defect 530)"` |
| 531 | viewcontroller wave, plan 4, Task 7 (V4-T7): the room resize state took the mouse's offsets in doubles and handed doubles to the magnetism | `git log --grep "(V4-T7, defect 531)"` |
| 532 | viewcontroller wave, plan 4, Task 7 (V4-T7): the room name offset state added the mouse's coordinates to the offsets as doubles | `git log --grep "(V4-T7, defect 532)"` |
| 533 | viewcontroller wave, plan 4, Task 7 (V4-T7): the room name rotation state computed its angles in doubles | `git log --grep "(V4-T7, defect 533)"` |
| 534 | viewcontroller wave, plan 4, Task 7 (V4-T7): the room name rotation state rounded its magnetised angle with JavaScript's `Math.round` where Java's gives an int | `git log --grep "(V4-T7, defect 534)"` |
| 535 | viewcontroller wave, plan 4, Task 7 (V4-T7): the room area offset state added the mouse's coordinates to the offsets as doubles | `git log --grep "(V4-T7, defect 535)"` |
| 536 | viewcontroller wave, plan 4, Task 7 (V4-T7): the room area rotation state computed its angles in doubles | `git log --grep "(V4-T7, defect 536)"` |
| 537 | viewcontroller wave, plan 4, Task 7 (V4-T7): the room area rotation state rounded its magnetised angle with JavaScript's `Math.round` where Java's gives an int | `git log --grep "(V4-T7, defect 537)"` |
| 538 | viewcontroller wave, plan 4, Task 7 (V4-T7): the polyline states computed their segment lengths and angles in doubles | `git log --grep "(V4-T7, defect 538)"` |
| 539 | viewcontroller wave, plan 4, Task 7 (V4-T7): the polyline drawing state computed its typed values, its angles and its default length in doubles | `git log --grep "(V4-T7, defect 539)"` |
| 540 | viewcontroller wave, plan 4, Task 7 (V4-T7): the polyline resize state took the mouse's offsets in doubles | `git log --grep "(V4-T7, defect 540)"` |
| 541 | viewcontroller wave, plan 4, Task 7 (V4-T7): the label rotation state computed its angles in doubles | `git log --grep "(V4-T7, defect 541)"` |
| 542 | viewcontroller wave, plan 4, Task 7 (V4-T7): the label rotation state rounded its magnetised angle with JavaScript's `Math.round` where Java's gives an int | `git log --grep "(V4-T7, defect 542)"` |
| 543 | viewcontroller wave, plan 4, Task 7 (V4-T7): the label elevation state computed its elevations in doubles | `git log --grep "(V4-T7, defect 543)"` |
| 544 | viewcontroller wave, plan 4, Task 7 (V4-T7): the compass rotation state computed its angles in doubles | `git log --grep "(V4-T7, defect 544)"` |
| 545 | viewcontroller wave, plan 4, Task 7 (V4-T7): the compass rotation state rounded its north direction and its tool tip with JavaScript's `Math.round` where Java's gives an int and a long | `git log --grep "(V4-T7, defect 545)"` |
| 546 | viewcontroller wave, plan 4, Task 7 (V4-T7): the compass resize state computed its middle point, its offsets and its diameter in doubles | `git log --grep "(V4-T7, defect 546)"` |
| 547 | viewcontroller wave, plan 4, Task 7 (V4-T7): the room drawing state read a point before the first of a room of two points where Java throws ArrayIndexOutOfBoundsException | `git log --grep "(V4-T7, defect 547)"` |
| 548 | viewcontroller wave, plan 4, Task 8 (V4-T8): the wall drawing state turned a typed angle into radians with JSweet's arrow, one ulp from Java's Math.toRadians | `git log --grep "(V4-T8, defect 548)"` |
| 549 | viewcontroller wave, plan 4, Task 8 (V4-T8): the dimension line drawing state turned a typed angle into radians with JSweet's arrow, one ulp from Java's Math.toRadians | `git log --grep "(V4-T8, defect 549)"` |
| 550 | viewcontroller wave, plan 4, Task 8 (V4-T8): the room drawing state turned a typed angle into radians with JSweet's arrow, one ulp from Java's Math.toRadians | `git log --grep "(V4-T8, defect 550)"` |
| 551 | viewcontroller wave, plan 4, Task 8 (V4-T8): the polyline drawing state turned a typed angle into radians with JSweet's arrow, one ulp from Java's Math.toRadians | `git log --grep "(V4-T8, defect 551)"` |
| 552 | viewcontroller wave, plan 4, Task 8 fix round 1 (V4-T8): wall angle tip went through JSweet's arrow, one ulp from Java's Math.toDegrees | `git log --grep "(V4-T8, defect 552)"` (the test and the record) and 12a9974 (the fix); the five defects share the one fix commit `12a9974` and the one test commit `68a34ce` (ruling V4-T8-F1) |
| 553 | viewcontroller wave, plan 4, Task 8 fix round 1 (V4-T8): dimension line angle tip went through JSweet's arrow, one ulp from Java's Math.toDegrees | `git log --grep "(V4-T8, defect 553)"` (the test and the record) and 12a9974 (the fix); the five defects share the one fix commit `12a9974` and the one test commit `68a34ce` (ruling V4-T8-F1) |
| 554 | viewcontroller wave, plan 4, Task 8 fix round 1 (V4-T8): room side angle tip went through JSweet's arrow, one ulp from Java's Math.toDegrees | `git log --grep "(V4-T8, defect 554)"` (the test and the record) and 12a9974 (the fix); the five defects share the one fix commit `12a9974` and the one test commit `68a34ce` (ruling V4-T8-F1) |
| 555 | viewcontroller wave, plan 4, Task 8 fix round 1 (V4-T8): polyline segment angle tip went through JSweet's arrow, one ulp from Java's Math.toDegrees | `git log --grep "(V4-T8, defect 555)"` (the test and the record) and 12a9974 (the fix); the five defects share the one fix commit `12a9974` and the one test commit `68a34ce` (ruling V4-T8-F1) |
| 556 | viewcontroller wave, plan 4, Task 8 fix round 1 (V4-T8): typed arc extent went through JSweet's arrow, one ulp from Java's Math.toRadians | `git log --grep "(V4-T8, defect 556)"` (the test and the record) and 12a9974 (the fix); the five defects share the one fix commit `12a9974` and the one test commit `68a34ce` (ruling V4-T8-F1) |
| 557 | viewcontroller wave, plan 4, final review (V4-FR-1): Home.addLevel added the elevation index in doubles where Java's int wraps | `git log --grep "(V4-FR-1, defect 557)"` |
| 558 | viewcontroller wave, plan 4, final review fix wave (V4-FR-1): the furniture level comparator took the difference of the elevation indexes in doubles where Java's int wraps | `git log --grep "(V4-FR-1, defect 558)"` |
| 559 | audit pass, Task 2 (the model sweep, item 42): the constructor of `Compass.GeographicPoint` held the doubles given as latitude and longitude, where Java's float parameters take their floats | `git log --grep "(AP-T2, defect 559)"` |
| 560 | audit pass, Task 2 (the model sweep, items 31 and 42, ruling P3-C undone): `BackgroundImage.getScale` took the doubles given and returned the double quotient, where Java's float parameters and its `(float)` cast give floats | `git log --grep "(AP-T2, defect 560)"` |
| 561 | audit pass, Task 2 (the model sweep, item 42): the two `HomeFurnitureGroup` constructors that take a `float angle` turned and sized the group with the double given, where Java's float parameter takes its float | `git log --grep "(AP-T2, defect 561)"` |
| 562 | audit pass, Task 5 fix wave (review A, I1): `HomePieceOfFurniture.setShininess` took -0 for 0 (`!==`), where Java compares the two `Float` objects with `Float.equals` (the bits) | `git log --grep "(AP-T5, defect 562)"` |
| 563 | audit pass, Task 5 fix wave (review C, minor 2): `PlanController.computeIntersection` returned the end of the first line as given, where Java's eight float parameters take their floats; eight more float methods of the controller took theirs at their callers (V4-T2-F1) | `git log --grep "(AP-T5, defect 563)"` |
| 564 | audit pass, Task 5 fix wave (batch 4): `PlanController.flipItem` used its `float []` of text base offsets as given, where Java's array holds floats; the vertical flip of a room multiplied a double offset | `git log --grep "(AP-T5, defect 564)"` |
| 565 | libraries wave plan 1, Task 1: the vendored XML parser fetched a DOCTYPE's external entities with a synchronous request and expanded nested entities without limit; a home or DAE holding `<!DOCTYPE` is now refused before parsing | `git log --grep "(L1-T1, defect 565)"` |
| 566 | libraries wave plan 1, Task 2: a second `undo()` / `redo()` of an edit threw a bare `Error` (no `CannotUndoException`, an empty message); our `javax.swing.undo` throws the real exception with a null message | `git log --grep "defects 566-567"` (d61791f, the record) and `git log --grep "javax.swing.undo in our own TypeScript"` (d08d8ff, the library and the switch) |
| 567 | libraries wave plan 1, Task 2: an unnamed edit's undo and redo presentation names were `"Undo "` / `"Redo "` with a trailing space; now `"Undo"` / `"Redo"` | `git log --grep "defects 566-567"` (d61791f, the record) and `git log --grep "javax.swing.undo in our own TypeScript"` (d08d8ff, the library and the switch) |
| 568 | libraries wave plan 1, Task 3: `HomeRecorder.parseHomeXMLEntry` replaced every `'` of a Home.xml by `"` before parsing, so a raw apostrophe in a text or in a double-quoted value was corrupted or made the document refuse; our own XML reader takes either quote and decodes each reference once | `git log --grep "(L1-T3, defects 568-569)"` |
| 569 | libraries wave plan 1, Task 3: a raw tab, line feed or carriage return in an attribute value was kept; XML 1.0 (3.3.3) and OpenJDK 21 read each as one space (`&#9;`, `&#10;`, `&#13;` stay themselves) | `git log --grep "(L1-T3, defects 568-569)"` |
| 570 | libraries wave plan 1, Task 3 (fix round 1): `HomeXMLHandler` decoded `&quot;` `&lt;` `&gt;` `&amp;` a second time in every attribute value and text, so what the parser had already decoded (`&#38;lt;`) or kept literal (a CDATA `a&lt;b &amp; c`) read wrong; the reader decodes once and the handler keeps its result | `git log --grep "(L1-T3, defect 570)"` |
| 571 | libraries wave plan 1, Tasks 4 and 5: JSZip opened any archive and inflated what it was asked (a deflate bomb, any number of entries); an archive of more than 10 000 entries or 256 MiB inflated is now a `ZipException` at opening, at every site | `git log --grep "defects 571-576"` (f1d7742; ruling L1-X6) |
| 572 | libraries wave plan 1, Tasks 4 and 5: JSZip's plain object listed the integer-like names first, so `ModelLoader`'s "first entry" fallback and the entry searches saw another order than `ZipFile.entries()`; now the central directory's order | `git log --grep "defects 571-576"` (f1d7742; ruling L1-X6) |
| 573 | libraries wave plan 1, Tasks 4 and 5: a zip name that is not valid UTF-8 opened (one character per byte); `java.util.zip` refuses it, now a `ZipException` | `git log --grep "defects 571-576"` (f1d7742; ruling L1-X6) |
| 574 | libraries wave plan 1, Tasks 4 and 5: entries named `__proto__` or `hasOwnProperty` were lost or broke JSZip's `file(regexp)`; now ordinary entries | `git log --grep "defects 571-576"` (f1d7742; ruling L1-X6) |
| 575 | libraries wave plan 1, Tasks 4 and 5: JSZip took the DOS directory bit of a file for a folder and hid it from every search; only a trailing slash is a folder, as `ZipEntry.isDirectory` | `git log --grep "defects 571-576"` (f1d7742; ruling L1-X6) |
| 576 | libraries wave plan 1, Tasks 4 and 5: an entry whose CRC-32 or size is not its header's was returned damaged; `ZipInputStream` (the reader of homes in Sweet Home 3D) refuses it, now a `ZipException` | `git log --grep "defects 571-576"` (f1d7742; ruling L1-X6) |
| 577 | libraries wave plan 1, phase C fix round 1: a model entry that cannot be read stayed in `ModelLoader`'s queue and broke every later async load, a damaged texture threw uncaught and left the parser busy, and a refused `zipOut.add` in `writeZipEntry` left the save unfinished; each is now reported to its own observer (`modelError`, no texture, `contentError`) | `git log --grep "defect 577"` |
| 578 | libraries wave plan 1, Task 6: the VAT of a piece was rounded to 2 decimals (Big.js kept no scale) and the sums of prices lost their scale; they are now Java's, at the price's scale and the larger scale of a sum (`10` and `0.196` give VAT `2`, total `12`; `100.00` and `0.196` give `19.60`) | `git log --grep "defects 578-583"` (d6c7d69; ruling L1-X6) |
| 579 | libraries wave plan 1, Task 6: a price or VAT percentage of another scale (`10.5`, `10.50`) was the same price; it is now another (a change event, a group's percentage `null`, the controller's edited value), as `BigDecimal.equals` | `git log --grep "defects 578-583"` (d6c7d69; ruling L1-X6) |
| 580 | libraries wave plan 1, Task 6: a price was written to the XML at its smallest non-negative scale (`10.5` for `10.50`, `1000` for `1E+3`); it is now `BigDecimal.toString` (`10.50`, `1E+3`) | `git log --grep "defects 578-583"` (d6c7d69; ruling L1-X6) |
| 581 | libraries wave plan 1, Task 6: a price or percentage read from a home lost the scale it was written with (`1.50` read as `1.5`); it is read as `new BigDecimal(String)` reads it | `git log --grep "defects 578-583"` (d6c7d69; ruling L1-X6) |
| 582 | libraries wave plan 1, Task 6: the controller's price rounded to the currency's fraction digits printed without them (`10` in EUR stayed `10`, in XAU `1230` for `1.23E+3`); it is `setScale(digits, HALF_UP)`, as Java, and keeps that scale | `git log --grep "defects 578-583"` (d6c7d69; ruling L1-X6) |
| 583 | libraries wave plan 1, Task 6 (ruling L1-X5): a home with a price whose scale is beyond 100 (`1E+100000000`) froze the tab at the next price sum; it is refused as a malformed number (`Invalid value for decimal attribute price`) | `git log --grep "defects 578-583"` (d6c7d69; ruling L1-X6), amended by `git log --grep "defect 583 amended"` (the digits, ruling F-B5) |
| 584 | libraries wave plan 1, Task 8: an arc drew an extra segment (a line of about 3e-15 to the point the path stood on, before every arc: after the move of `M0,0.5 a…`, after the `h0.5` of another shape, before a second arc) that Batik's path does not have; the segment structure is Batik's now (5 of the 7 catalogue shapes) | `git log --grep "defects 584-586"` (3291865; ruling L1-X6) |
| 585 | libraries wave plan 1, Task 8: a relative or parsed coordinate of a cut-out shape was a double, not the float Java holds: relative sums (`M0,1 v-0.8` ended at `3e4ccccd`, Batik's `3e4ccccc`) and an arc's parsed radii and endpoints (`ry=0.997` and `0.71077` gave curves `3f248adf`, `3e0809ac`, `bd3d679f` where Batik's are `3f248ae0`, `3e0809ad`, `bd3d6799`) | `git log --grep "defects 584-586"` (3291865; ruling L1-X6) |
| 586 | libraries wave plan 1, Task 8: an absolute arc's start point carried about 1e-15 of noise the vendored arc code did not share with Batik's (9 of the 64 absolute-arc fixture rows, no catalogue shape: `M 0 0 A 7 7 90 0 0 14 0`); exact in Node only, Chromium's trig differs at that level (ruling L1-T8-1) | `git log --grep "defects 584-586"` (3291865) and `git log --grep "defect 586 re-based"` (a2b2eb6, 586 re-based on the arc start point; ruling L1-X6) |
| 587 | libraries wave plan 1, final review (F-A1): a character XML 1.0 refuses (a pasted soft line break U+000B, a form feed, any control character, U+FFFE, U+FFFF, a lone surrogate) was written raw by `XMLWriter`, and the reader (ours and Java's) then refused the whole home at every opening; it is written as U+FFFD | `git log --grep "defect 587"` |
| 588 | libraries wave plan 1, final review (F-A2): `ContentDigestManager` and `HomeRecorder` built `new RegExp("^" + entryDirectory + ".*")` from an attribute of Home.xml, so a model named `(a+)+b/x.obj` made a save hang (catastrophic backtracking); the directory is a plain prefix now | `git log --grep "defect 588"` |
| 589 | libraries wave plan 1, final review (F-A3): `ZipWriter` accepted 65 534 entries and 4 GiB where `ZipArchive` refuses more than 10 000 entries or 256 MiB, so a home could be saved and never opened again; the writer holds the reader's limits and the save reports the refusal through `homeError` | `git log --grep "defect 589"` |
| 590 | libraries wave plan 1, final review (F-A5): the save worker had no `error` listener, so a worker that threw left the save dialog up for ever; its `error` event reaches `homeError` | `git log --grep "defect 590"` |
| 591 | libraries wave plan 1, final review (F-B3): the VAT spinner showed `getValueAddedTaxPercentage() * 100` in doubles (7 % showed 7.000000000000001, one 0.5 step stored 0.07500000000000001); it is Java's `multiply(new BigDecimal("100"))` then `doubleValue()` | `git log --grep "defect 591"` |
| 592 | libraries wave plan 1, final review (F-B4): `ShapeTools.parsedShapes` was a plain object, so a cut-out shape text such as `constructor` or `__proto__` gave the piece a function (a `TypeError` at its cut-out) where Java's `WeakHashMap` gives the unit-square fallback; it is a `Map` | `git log --grep "defect 592"` |
| 593 | libraries wave plan 2, Task 5 (L2-T5-11): the Dasher never returned on a NaN or infinite segment length or phase or a huge phase, and walked a long pattern's phase one dash at a time (14.5 s for 240 entries), so a dashed polyline from a home file froze the page; it now takes the whole turns off first and stops at Marlin's 16 000 000 turns | `git log --grep "defect 593"` |

Step 1d continues the numbering from 16 (plans 1 and 2 counted their own fixes, each up to a cap of 15: plan 1 used 16-30, plan 2 used
31-45 and stopped at its cap after its Task 8, ruling P2-C of `docs/REFACTOR.md`; plan 3 numbers from 46 with no cap, the user's answer
U-3); a row's commit is named by the `(defect <n>)` its message ends with, since a commit cannot hold its own id, except plan 3's
rows, written at its close, which name the commit by its id (several of its commits fix a range of defects). Plan 4 numbers 105-219
(210-219 in the fix round of its final review) and names its commits the same way; the rows whose search would find another commit or
none (38-45, 155-166, 207-209) name the id, written at Step 1d's close. Step 1d fixed defects 16-219: plan 1 16-30, plan 2 31-45, plan
3 46-104, plan 4 105-219. The io wave (2026-11-30 to 2026-12-01, `docs/REFACTOR.md`, "The io wave") numbers 220-290 on the same
rules, with no cap: Task 2 (`XMLWriter`) 220-223, Task 3 (the exporters) 224-228, Task 4 (`HomeXMLHandler`) 229-250, Task 5 (Java's floats
in the model and the io) 251-286, Task 6 (the strict rewrites) 287-290; each names its commit by the `(defect <n>)` or
`(defects <a>-<b>)` its message ends with. Step 1d and the io wave fixed defects 16-290. The viewcontroller wave's plan 1 (2026-12-02 to 2026-12-03, `docs/REFACTOR.md`, "The viewcontroller wave, plan 1") numbers 291-339 on
the same rules, one per mismatch (one class's methods sharing one idiom may share a number): Task 3 (photo and video family) 291-302,
Task 4 (wizards, stages 1 and 2) 303-311, Task 5 (wizards, stage 3) 312-314, Task 6 (choice and catalogue controllers) 315-324, Task 7
(Java's floats in the model, item 23) 325-337, the final review's fix round (ruling V1-FR-2) 338-339; each names its commit by the
`(defect <n>)` its message ends with (Task 7's and the fix round's read `(V1-T7, defect <n>)` and `(V1-FR, defect <n>)`, which their rows
grep for, since a bare `(defect <n>)` is not in them and a later message may cite `defect <n>`). Defects 16-339 are fixed. Five sections also summarise a search ("The DimensionLine float search", "The Wall float search", "The
Polyline float search", "The HomePieceOfFurniture float search", "The intersectsRectangle float rectangle"): each of their defects has
its own section and row besides. The audit pass after the viewcontroller wave (2026-12-07, `docs/REFACTOR.md`) numbers from 559: Task 2 (the model sweep, item 42) 559-561, each
naming its commit by the `(AP-T2, defect <n>)` its message ends with. The libraries wave, plan 1 (2026-12-12) numbers from 565 and names each defect's commit by the `git log --grep` text its row gives, which finds a real commit. A library's call-site switch fixed its defects in one commit (571-576, 578-583 and 584-586: ruling L1-X6, `docs/REFACTOR.md`), so those rows share a commit; the final review's defects (587 to 592) have one commit each.

**Findings left unfixed** (the cap was used; listed so the next wave sees them; from plan 3, under U-3 (no cap), only the
mismatches in files of plan 4, each with the plan that will take it). At Step 1d's close (2026-11-27) every entry is marked fixed,
or kept by a ruling, or carried: an entry still marked "for plan 4" that is not marked fixed was left to the next wave by ruling P4-B,
and `docs/REFACTOR.md`, "Next: carried from the viewcontroller wave", lists each open one by file:
- `sh3djs/src/UserPreferences.js:309`, `setSupportedLanguages` fires `LANGUAGE` with an undefined `language` (`docs/FEATURES.md`, Known limits).
- `sh3djs/src/UserPreferences.js:1500`, `RecordedUserPreferences` takes the `rulersVisible` default from `isMagnetismEnabled()` (same place).
- `sh3djs/src/UserPreferences.js:1020`, `setAutoCompletionStrings` compares the lists by identity, so it always fires; Java uses
  `List.equals` (`UserPreferences.java:1221`) (same place).
- *Fixed in plan 4, Task 1 (defect 107)*: `CatalogTexture.getFilterCollationKeys`'s cache of filters was a plain object, so a filter
  named like an `Object.prototype` property read the prototype's value. `CatalogPieceOfFurniture.ts` had the same cache (*fixed in plan
  4, Task 3, defect 143*).
- The `Collator` bridge (`sh3djs/src/core.js`, found in plan 4, Task 1, ruling P4-F; kept by the controller's ruling PF4-5) reproduces
  OpenJDK 21's `Collator.getInstance()` on the browser's `Intl.Collator` (ICU), which gives Java's order for letters, accents and case
  (`tests/unit/core/Collator.test.mjs`), but Java's `RuleBasedCollator` has its own legacy table, and the two differ on other texts.
  Printed by OpenJDK 21 (`-Duser.language=en -Duser.country=US`) and compared with Node 24's ICU: Java ignores spaces and hyphens at
  PRIMARY (`"Table ronde"` equals `"Table-ronde"` and sorts after `"Tableau"`, also at TERTIARY; ICU sorts it before), orders the
  letters its table lacks (`ı`, `ø`, ...) after `z`, and at SECONDARY takes `ß` for `ss` and `Œ` for `oe`, which ICU tells apart. Of
  160 000 ordered pairs of 400 random short texts, about 12 000 compare otherwise at each strength; of the 436 category sorts of the
  bundled furniture and texture catalogues (every language, PRIMARY and TERTIARY), 52 differ, the English `Doors and windows` among
  them (Java: `Double-hung window`, `Double small window`, `Double window`; ICU: `Double small window`, `Double window`, `Double-hung
  window`). The PRIMARY key bytes (`toByteArray`, the filter's) keep the spaces and punctuation Java's leave out, so a criterion
  spanning two words of a name matches in Java and not here. The default collator (TERTIARY, since plan 3) and `CatalogTexture`'s
  PRIMARY one (defect 26) had the same differences before. A port of Java's table and `RuleBasedCollator` would remove them. Ruling
  PF4-5: the bridge stays on ICU; these differences are a limit of the language runtime, as PF-14's `String` identity is, listed and
  carried, not ported; the tests pin only the cases where the two agree.
- *Fixed in plan 4, Task 1 (defect 108)*: `Transformation.getMatrix` copied `undefined` cells of a short row where Java throws an
  `ArrayIndexOutOfBoundsException`.
- `HomeController.createPhoto/createVideo/createPhotos` and the photo and video views of `JSViewFactory` are empty stubs (see defect 11's
  "Reach"): the photo and video actions do nothing in the page.
- `sh3djs/src/core/model/HomeMaterial.ts`, `equals`: Java (`HomeMaterial.java:115-116`) tests `material.key == this.key`, the identity
  of two `String` objects, before `material.key.equals(this.name)`. A JavaScript string has no identity, so two equal keys created
  separately pass that test in the JS and fail it in Java (OpenJDK 21: two `new String("k")` keys give `equals` false, two literal keys,
  one interned object, true). Reach: `HomeFurnitureController.ts:718` and `ModelMaterialsController.ts:262` compare material arrays
  with `equals`; for materials whose key differs from their name, desktop Java sees equal materials read separately as unequal, the JS
  sees them as equal. Unfixable by the design of the language (no string identity in JavaScript); the JS gives Java's result for one
  shared `String` object. Found in plan 2, Task 7 (ruling PF-14); `tests/unit/core/model/HomeMaterial.test.mjs` pins the shared-object
  case and states the difference.
- **Plan 2's cap reached** (plan 2, Task 8, after defects 43-45; global constraint P2-C: the 16th mismatch stops the plan). Each item below
  is a mismatch of its own, none fixed; values printed by OpenJDK 21 running the Java of bb90e71 (the three `ObjectProperty` items
  once listed here were fixed in plan 3, Task 4: defects 54-56):
  - *Fixed in plan 4, Task 8 (defect 194; with it 192 and 193, the same `valueOf` in two other setters)*:
    `sh3djs/src/core/model/Home.ts:1849-1855`, `setFurnitureAdditionalProperties`: Java calls
    `HomePieceOfFurniture.SortableProperty.valueOf(name)` (`Home.java:1677`) to keep the standard columns and, in the catch, removes a
    visible column that is no additional property; the conversion's `valueOf` is an empty statement that never throws, so no visible
    column is ever removed.
  - *Fixed in plan 4, Task 8 (defect 195)*: the same method, `Home.ts:1859` (and `:1853`): Java's `List.contains(new ObjectProperty(name))` (`Home.java:1688`, `:1680`) finds a
    property of that name through `ObjectProperty.equals`; the conversion's `indexOf` compares identity with a new object, never found,
    so a sorted column that is an additional property is reset to none (`:1859`). The same `indexOf` at `:1853` sits in the catch of the
    previous item, which today never runs; it would matter once `valueOf` throws as Java's does. `setFurnitureAdditionalProperties` has
    no caller in the core or the page. `Home.ts` is the scope of plan 4.
- *Fixed in plan 4, Task 3 (defect 142)*: `sh3djs/src/core/model/CatalogPieceOfFurniture.ts`, `compareTo` (found in plan 3, Task 3; for plan 4, which takes the class): Java's
  collator is PRIMARY (`CatalogPieceOfFurniture.java:84-85`, case and accents ignored), and `compareTo` (`:1234-1243`) then puts the
  unmodifiable piece first; the converted comparator's `compare` is `localeCompare` at its default sensitivity, as `CatalogTexture`'s was
  before defect 26. `FurnitureCategory.add` places each piece by a binary search with `compareTo` (`FurnitureCategory.java:89`), so
  names that differ only by case or accents sort apart: the pieces `Table`, `Chair`, `armchair`, `Armchair`, `Sofa`, `chair` added in
  that order give `Armchair, armchair, chair, Chair, Sofa, Table` in Java (printed by OpenJDK 21: equal names, so each is inserted
  before the one already there) and `armchair, Armchair, chair, Chair, Sofa, Table` in the JS. Live: the order of the pieces in a
  category of the page's furniture catalog, for such names.
- `sh3djs/src/DefaultFurnitureCatalog.js` (page code, found in plan 4, Task 3; for the page waves, Steps 2 and 3, ruling PF4-4): its
  `PropertyKey` has no `MODEL_FLAGS` (Java's is `modelFlags`, `DefaultFurnitureCatalog.java:320`, read at `:815`), so `:303` reads the
  key `undefined#<index>`: a piece of the page's catalog never has model flags, and a `modelFlags#<index>` entry becomes an additional
  property named `modelFlags`. No bundled catalogue of `sh3djs/dist/lib/resources/` has such an entry today. And `:276` reads a
  `creationDate#<index>` of `yyyy-MM-dd` with `new Date(year, month, day)`, whose month is 0-based, so the date is a month later than
  Java's `SimpleDateFormat("yyyy-MM-dd")` (`DefaultFurnitureCatalog.java:789`; both in the default zone). Pinned around by the page
  tests of `tests/unit/core/model/CatalogPieceOfFurniture.test.mjs` (Review Focus 1), which give neither entry.
- JSweet's inline `toRadians` / `toDegrees` arrows (`x * Math.PI / 180`, `x * 180 / Math.PI`; found in plan 3, Task 6; for plan 4, which
  takes these files): the same one-ulp mismatch with OpenJDK 21 as defects 59 and 60 (`toRadians(3.0)`: Java `0.05235987755982989`, the
  arrow `0.05235987755982988`), in 7 files, 43 arrows: `HomePieceOfFurniture.ts` 2, `CompassController.ts` 6 (the compass dialog's
  latitude and longitude in degrees), `HomeController3D.ts` 1, `HomeFurnitureController.ts` 2, `ObserverCameraController.ts` 6,
  `PlanController.ts` 22, `WallController.ts` 4. Each goes to the `Math.toRadians` / `Math.toDegrees` bridge at its file's stage 2.
  Reach: one ulp of a double, below the digits shown and the float precision a home is saved in.
  *`HomePieceOfFurniture.ts`'s 2 moved to the bridge in plan 4, Task 6* (its stage 2): the wall angle margins `toRadians(1)` and
  `toRadians(10)` (`HomePieceOfFurniture.java:46-47`), for which the arrow and the bridge give the same doubles (`0.017453292519943295`,
  `0.17453292519943295`), so no answer changed and no defect is numbered. The other 41, in the 6 controller files, wait for the
  controllers' wave (ruling P4-B).
- *Fixed in the viewcontroller wave, plan 1, Task 3 (defects 291 and 292)*: the photo and video controllers divide in doubles where Java divides in floats (found in plan 3, Task 7; for plan 4, which takes the
  controllers): the same mismatch as defect 63 in `VideoController.ts:166`, `:205`, `:225` and `AbstractPhotoController.ts:129`,
  `:153`, `:179` (`Math.round(width / ratio.getValue())` and `Math.round(height * ratio.getValue())`, an `int` and a `Float` in
  `VideoController.java` and `AbstractPhotoController.java`): with `RATIO_24_10` a width of 18 gives a height of 8 where Java gives 7.
  Reach: none today (the photo and video dialogs are empty stubs in the JS edition, defect 11's entry).
- Found by the viewcontroller wave's Task 3 in `HomeEnvironment.ts` (a model file at stage 3; carried, not fixed there): (1)
  `getVideoHeight` (`HomeEnvironment.java:537-539`) rounds a float quotient with `Math.round(double)` of the JS, where Java's
  `Math.round(float)` saturates: a video width of 2147483647 at the 1:1 ratio gives 2147483648 where Java gives 2147483647 (defect 294's
  `Math.roundToInt` is the fix); (2) `setVideoSpeed(float)` (`HomeEnvironment.java`, the `videoSpeed` field) holds a double as it came:
  `setVideoSpeed(1.3)` reads back `1.3` where Java reads `1.2999999523162842` (the default is a float since defect 262; the rest of the
  environment's float setters, `wallsAlpha` for one, are the same class of mismatch, "item 23"); (3) `setVideoAspectRatio(null)`
  throws a `TypeError` whose message reads `Cannot read properties of undefined (reading 'getValue')` where Java's
  `NullPointerException` message is `Cannot invoke "com.eteks.sweethome3d.model.AspectRatio.getValue()" because "videoAspectRatio" is null`
  (the name `-g` prints, as `docs/TESTING.md` says; `setPhotoAspectRatio(null)` already carries Java's message, defect 61); and (4) the wrapper values of `AspectRatio`
  (`4.0 / 3`, `2.4`) are doubles where Java's `Float`s are floats (`AspectRatio.java:29-34`): the controllers take `Math.fround` of the
  value at each use (defects 291 and 292).
- Found by the viewcontroller wave's Task 4 in `BackgroundImage.ts` (a model file at stage 3; carried, not fixed there,
  `docs/REFACTOR.md` item 31): its constructor holds the doubles it is given where Java's `float` parameters take their floats
  (`new BackgroundImage(c, 123.4, ...)`: `getScaleDistance()` reads `123.4`, Java `123.4000015258789`). The wizard gives it floats since
  defect 303.
- Found by the viewcontroller wave's Task 4 in page code (`sh3djs/src/JSViewFactory.js`; carried, `docs/REFACTOR.md` items 33 and 34): the
  background image and texture wizard views clear the held image and alert `imageChoiceErrorLabel.text` for any image that cannot be read,
  where Java's panels keep the held image for a file that cannot be read (`imageChoiceError`) and clear it only for content that is not an
  image (`imageChoiceFormatError`); they take an image of zero size, which Java's `ImageIO` cannot read; and the furniture import wizard has
  no view (`createImportedFurnitureWizardStepsView` returns null).
- *Fixed in the io wave, Task 3 (defects 224 and 225)*: `HomeXMLExporter` writes a polyline point of one coordinate (found in plan 3, Task 8, ruling PR-7; for plan 4, which takes the
  exporter): `HomeXMLExporter.java:712-716` reads `point [0]` and `point [1]` of each point, so a point of one coordinate throws an
  `ArrayIndexOutOfBoundsException` (`Index 1 out of bounds for length 1`); the JS writes `<point x='1' y='undefined'/>`. A room's
  points the same (`HomeXMLExporter.java:665-669`, plan 3, Task 9). Reach: no live caller makes such a point (defects 74 and 79's
  reach).
- *Fixed in the io wave, Task 5 (defects 279-283, with `HomePieceOfFurniture`'s, `Compass`'s and `ObserverCamera`'s moves, 284-286)*: The moves add in doubles (found in plan 3, Task 8; ruling PR-8, for plan 4 with the exporter's float rounding):
  `Polyline.move` (`Polyline.java:746-755`), `Label.move` (`Label.java:348-351`), `DimensionLine.move`
  (`DimensionLine.java:642-647`), `Room.move` (`Room.java:844-853`, plan 3, Task 9) and `Wall.move` (`Wall.java:1185-1190`, plan 3,
  Task 10) add `dx` and `dy` to float coordinates, so Java stores float sums; the core adds and stores doubles
  (P3-C), and PR-5 does not reach `move` (rounding only the moved coordinates would mix float and double points in one home and change
  every saved moved shape). Reach: a moved coordinate may differ from Java's in its last bits, in the model and in a saved home.
- *Kept by ruling P4-C (plan 4; `docs/REFACTOR.md`, "Rulings of plan 4")*: `Polyline` keeps Java's stale path and shape (found in plan 3, Task 8; an upstream behaviour kept by the controller's ruling, listed
  for plan 4): `Polyline.java:321-327` (`setThickness`), `:340-347` (`setCapStyle`) and `:512-517` (`setClosedPath`) do not reset
  `polylinePathCache` or `shapeCache` (only the points and the join style do, `:237-238`, `:265-266`, `:284-285`, `:305-306`,
  `:365-366`), so after one of them `containsPoint` and `intersectsRectangle` use the shape stroked at the old thickness, and
  `getLength` the path built before the closed path changed; the core does the same (`Polyline.ts`, `clearCaches`; pinned by
  `tests/unit/core/model/Polyline.test.mjs`, "Polyline keeps its shape until its points or its join style change"). Reach: plan
  picking (`PlanController` asks `containsPoint` and `intersectsRectangle`) after the polyline dialog changed the thickness or closed
  the path, until a point or the join style changes; the plan and 3D views draw from the current values, not these caches.
- *Fixed in the io wave, Task 5 (defects 258-261, with the exporter's float writing, defect 251)*: `Room.setNameAngle` and `Room.setAreaAngle` keep a double where Java casts the angle to a float (found in plan 3, Task 9; for plan 4
  with the exporter's float rounding): `Room.java:203`, `:448` store `(float)((angle % TWICE_PI + TWICE_PI) % TWICE_PI)`, so
  `setNameAngle(-1)` stores `5.2831855f` (`5.2831854820251465`) in Java and `5.283185307179586` in the core (P3-C), as
  `Label.toPositiveAngle` does (`docs/REFACTOR.md`, batch 3's carry list). Both are saved (`HomeXMLExporter.java:642`, `:646`); rounding
  the model alone would make the exporter, which writes the shortest text of the double, write `0.7853981852531433` where it now
  writes back a Java-saved `0.7853982`, so the model and the exporter change together, as for `videoSpeed` below. Reach: the last bits
  of a room's name and area angles, in the model and in a saved home.
- *Kept by ruling P4-C (plan 4)*: `Wall` keeps one shape for both of its outlines, and a joined wall's old shape (found in plan 3, Task 10; upstream behaviours kept,
  pinned by `tests/unit/core/model/Wall.test.mjs`, "Wall keeps one shape for getShape(false) and getShape(true), and the shape of a
  joined wall, as Java does"; listed for plan 4): `Wall.java:1168-1180` caches one shape whichever of `getShape(false)` (without the
  baseboards) or `getShape(true)` is asked first, so `containsPoint(x, y, true, margin)` answers with the outline without baseboards
  after `containsPoint(x, y, margin)`, and the other way round (printed by OpenJDK 21: `(250, -6)` of a wall with a 2 cm left baseboard
  is inside both ways when the baseboards were asked first, outside both ways otherwise); and `clearPointsCache` (`Wall.java:746-758`)
  clears the points of the walls joined to a changed wall but not their shapes, so a joined wall's `containsPoint` and
  `intersectsRectangle` use its old outline until one of its own values changes (printed by OpenJDK 21: after its joined wall moved,
  a wall still contains `(504, -4)`, which its new corners leave out). The core does the same (`Wall.ts`). Reach: plan picking
  (`PlanController` asks `containsPoint` and `intersectsRectangle`, with and without the baseboards) after a joined wall moved or after
  the other outline was asked; the plan and 3D views draw from `getPoints`, which is cleared. A fix, if one is wanted, is a shape per
  outline and the joined walls' shapes cleared with their points, and that test's expectations.
- *Fixed in plan 4, Task 2 (defects 110-140, ruling P4-E; the item-4 sites of the six classes, each with a witness; what stayed was
  `geom.js`'s, fixed since in the model by defects 168 and 170-174, ruling PF4-6)*: `Wall` computes some returned floats in doubles (found in plan 3, Task 10; P3-C, listed for plan 4 if it wants them exact): the
  middle line of `isMiddlePointAt` (`Wall.java:1119-1122`, float halves; 20 000 points around the middle lines of a straight and a
  round wall, compared with OpenJDK 21, gave no other answer), `getLength` (`Wall.java:225`, `:228-230`), `getStartPointToEndPointDistance`
  (`Wall.java:239`, a `(float)` cast) and the straight `getXArcCircleCenter` / `getYArcCircleCenter` (`Wall.java:272`, `:285`). The
  returned values differ from Java's within a float's rounding (P3-C); a boolean they decide is a defect as soon as a case shows it
  (the shared-corner epsilon and the margin square were: defects 96 and 97). The sibling classes keep floats in doubles too (found by
  the final review of plan 3; listed in `docs/REFACTOR.md`, batch 4's item 4): `Polyline.getLength` (a float sum in
  `Polyline.java:626-646`), `DimensionLine.getLength` and `getPoints`, `Compass.getPoints`, `Room.getXCenter`, `getYCenter` and
  `getArea`'s path points, `ObserverCamera.getWidth` and `getDepth`; and `geom.js`'s `*.Float` shapes do not round their fields.
- *Fixed in plan 4, Task 2 (defects 110-113)*: `ObserverCamera`'s size and the corner of its shapes were kept in doubles, which decided
  a boolean (batch 4's item 38). What stays: the bottom and right sides of its ellipse and rectangle are `y + h` and `x + w`, which
  Java's `GeneralPath` (a `Path2D.Float`) rounds to floats when the shape is appended and `geom.js`'s `GeneralPath` keeps in doubles (the
  page library, not changed: ruling P4-E). Of 20 000 random cameras' points near the four sides (`ObserverCamera.java` of bb90e71,
  OpenJDK 21), 244 still answer otherwise after defects 110-113, all on the bottom and right; none on the top and left. *Fixed in plan 4,
  Task 5's fix round (defects 170 and 171, ruling PF4-6)*: the camera's rectangle and ellipse are built from Java's float values; the
  same sweep, run again (20 000 points), and 120 000 queries of 7 500 rotated cameras at three scales agree with Java.
- `PlanController.ts:2768` and `:17607` drop the dimension lines shorter than the double `0.01`, where Java compares with the float
  `0.01f` (`PlanController.java:3100`, `:11299`; JSweet dropped the suffix): a line whose float length is `0.01f` (`0.0099999998`) is
  kept by Java and dropped by the JS (found in plan 4, Task 2; a controller, for the next wave, P4-B).
- *Fixed in plan 4, Task 5 (defects 158-163)*: `HomePieceOfFurniture`'s float differences (found in plan 4, Task 2; for its own stage, Tasks 5-7): `isNameCenterPointAt`, `isPointAt`
  and the four corner indicators subtract and square in doubles where Java's are floats, the mismatches of defects 118-120,
  128-131, 140 and 141 (`docs/REFACTOR.md`, batch 4's item 36).
- *Fixed in plan 4, Task 5 (defects 157 and 164; `PlanController`'s, item 39, stays for the controllers' wave)*: `HomePieceOfFurniture` (found by the final review of plan 3; for plan 4, which takes the class): its margin square
  (`HomePieceOfFurniture.java:1694-1700`) is computed in doubles, defect 97's mismatch, and `isTopAtLevel`'s `topElevation`
  (`HomePieceOfFurniture.java:1653-1661`, a float sum of three) in doubles, defect 91's expression (`docs/REFACTOR.md`, batch 4's
  items 36 and 37). `PlanController`'s own margin squares (`PlanController.java:3651`, `:2715-2716`) likewise (item 39).
- *Fixed in plan 4, Task 5's fix round (defect 168, ruling PF4-6)*: `HomePieceOfFurniture`'s outline (found in plan 4, Task 5; the page library, ruling P4-E): after defects 155-163, `geom.js`'s rectangle
  iterator adds the width and the depth to the corner in doubles (Java's `RectIterator.currentSegment(float[])` in floats) and its
  `GeneralPath` keeps the turned corners in doubles (Java's `Path2D.Float` in floats), as for `Compass` and `ObserverCamera` above. Of
  the 60 000 queries of each kind of "The HomePieceOfFurniture float search", `containsPoint` still answers otherwise 537 times,
  `isPointAt` 744, the corner indicators 1300, `intersectsRectangle` 1632, and 28 of the 7 500 pieces have a point beyond `1E-5`.
  Building the outline at the call site from the float sums and the float corners (as Java's iterator and path hold them) makes all
  300 000 queries agree with Java (measured with the harness); kept for the page wave with the compass's and the camera's. Reach:
  picking a piece in the plan within a float's rounding of its outline, and a group's size computed from its pieces' points.
- *Fixed in the io wave, Task 5 (`HomePieceOfFurniture`'s: defects 263-267; `HomeFurnitureGroup`'s: defects 268-277)*: `HomePieceOfFurniture`'s stored floats (found in plan 4, Task 5; for the io wave, ruling P4-B, with batch 4's item 3): `setAngle`,
  `setNameAngle`, `setPitch` and `setRoll` store `(float)` of the angle brought into [0, 2π) (`HomePieceOfFurniture.java:661`, `:1374`,
  `:1399`, `:1427`), the core the double; `scale` stores the float products (`:901-903`); and `HomeFurnitureGroup`'s operations store
  float sums and products in its pieces (`HomeFurnitureGroup.java:156-258`, `:924-1129`: the group's size and center, each piece's
  location, size, angle and elevation), the core doubles. The exporter writes each of them, so they change with its float writing. The
  tests compare them within P3-C's tolerance (the nested group of Review Focus 3 within `9E-7` relatively of OpenJDK 21's).
- *Fixed in the libraries wave, plan 1, Task 6 (defects 578 to 580; `java.math.BigDecimal` is our own and keeps the scale, `docs/FORK.md` "Our own libraries")*: `HomePieceOfFurniture.getValueAddedTax` (found in plan 4, Task 5; the JS edition's design, then kept): Java rounds to the price's scale,
  `setScale(price.scale(), HALF_UP)` (`HomePieceOfFurniture.java:1262-1263`); the converter writes `scale()` as 2 and `setScale(n)` as
  `round(n)` (`SweetHome3DJSweetAdapter.java:488-495`), as Big.js keeps no scale. OpenJDK 21 prints a tax of `2` for the price `10` and
  `0.196`, the core `1.96`; equal for a price of scale 2 (`10.00`). Likewise `setPrice` and `setValueAddedTaxPercentage` compare with
  Big.js's `eq` (the adapter's `equals` macro, `:502-508`), where Java's `BigDecimal.equals` also compares the scales (`2.0` and `2.00`
  differ). A port of Java's scale would need a decimal type that keeps it.
- *Fixed in the libraries wave, plan 1, Task 6 (defect 580)*: `XMLWriter.writeBigDecimalAttribute` (found in the io wave, Task 2; the JS edition's design, then kept, as `getValueAddedTax`'s scale
  above): Java's `BigDecimal.toString` writes the value's scale, `12.50` for `new BigDecimal("12.50")` and `1E+21` for
  `new BigDecimal("1e21")` (scale -21), printed by OpenJDK 21; the adapter maps `BigDecimal` to Big.js, which keeps no scale, so the
  core writes `12.5` and `1000000000000000000000` (defect 223 writes each value at its smallest scale that is not negative). Java
  reads both back as the same number; `BigDecimal.equals` would tell them apart.
- *Kept in plan 4, Task 8, with `Home`'s lists (the last entry below; the JS edition's design)*: `HomeFurnitureGroup`'s lists (found in plan 4, Task 5; to settle with `Home`'s, plan 4 Task 8): Java keeps
  `Collections.unmodifiableList(furniture)`, a view of the list the constructor is given (`HomeFurnitureGroup.java:106`), and
  `getFurniture` returns an unmodifiable view (`:332-334`, `UnsupportedOperationException` on a change); the core copies the given
  array and returns a copy, which a caller may change silently. No caller of the core or the page changes either list.
- *Fixed in the io wave, Task 5 (defect 262, after the exporter's float comparison, defect 251)*: The default video speed is held as a double (found in plan 3, Task 7; for plan 4, which takes `HomeXMLExporter`):
  `HomeEnvironment.java:147` stores the float `2400f / 3600` (`0.6666666865348816`), the JS the double `2400 / 3600`
  (`0.6666666666666666`, `HomeEnvironment.ts`, the constructor), as the core computes in doubles (P3-C). The exporter's default
  comparison (`HomeXMLExporter.java:203`, `HomeXMLExporter.ts:740`, `writeFloatAttribute("videoSpeed", value, 2400f / 3600)`) uses the
  same double, so a default home still omits `videoSpeed` as Java's does. Rounding the model default alone to the float would make every
  saved home write `videoSpeed`: the two change together, in plan 4. Reach: `getVideoSpeed()` of a default environment differs from
  Java's by 2E-8; nothing saved differs.
- *Fixed in the io wave, Task 5 (defect 278)*: `Home`'s default cameras hold double angles (found in plan 4, Task 8; for the io wave, ruling P4-B, with batch 4's item 3): `Home.java:412-416`
  makes the top camera with the yaw `(float)Math.PI`, the pitch `(float)Math.PI / 4` and the field of view `(float)Math.PI * 63 / 180`,
  and the observer camera with `7 * (float)Math.PI / 4`, `(float)Math.PI / 16` and the same field of view, floats; the core passes the
  doubles. Every saved home writes both cameras (`golden/*.xml`: `yaw='3.141592653589793'`, Java writes `3.1415927`), so they change with
  the exporter's float writing, as `videoSpeed`. The tests compare them within P3-C's tolerance.
- `Home`'s lists (found in plan 4, Task 8, with `HomeFurnitureGroup`'s above; the JS edition's design, kept): Java's getters return
  `Collections.unmodifiableList` views (`getFurniture`, `getLevels`, `getWalls`, `getSelectedItems`, ...; `UnsupportedOperationException`
  on a change), the core returns copies, which a caller may change silently. As every change replaces the home's list by a new copy
  (`Home.java:818`, `:1009`, ...), a view never sees a later change either: only the exception differs. No caller of the core or the page
  changes a returned list.
- `HomeXMLExporter.getId`'s message for a value of no Java class (found in the io wave, Task 3; a limit of the language runtime, as
  PF4-5's): Java names the object's class, `object.getClass().getName()` (`HomeXMLExporter.java:89`); a core object carries its Java
  name (`__class`), so `getId(room)` gives Java's `No Id provided for object of class com.eteks.sweethome3d.model.Room`, but a JavaScript
  value outside the core has none (a number may stand for an `Integer`, a `Float` or a `Double`): the core names its constructor, `... of
  class String` where OpenJDK 21 prints `java.lang.String`. Reach: none (the exporter asks `getId` for levels and walls only); pinned by
  `tests/unit/core/io/HomeXMLExporter.test.mjs`.
- The digits of other scripts (found in the io wave, Task 4; a limit of the language runtime, as PF-14's Unicode version):
  `Integer.parseInt`, `Long.parseLong` and `BigDecimal.parse` (`sh3djs/src/core.js`, defects 235-240) read a decimal digit of any
  script as Java's `Character.digit` does, through the runtime's Unicode tables (`\p{Nd}`); OpenJDK 21 has Unicode 15.0. The 370
  decimal digits of the BMP agree today (Node 24; `tests/unit/core/Integer.test.mjs` checks every char against OpenJDK 21's); a later
  Unicode version of the browser could add digits Java's does not read.
- A lone surrogate in a saved home (found in the io wave, Task 2; a limit of the language runtime): `XMLWriter` writes it as it is,
  as Java's does (the `XMLWriter` tests pin the escaped text), and Java's UTF-8 `OutputStreamWriter` (`XMLWriter.java:42`) then writes
  `?` for it (bytes printed by OpenJDK 21: `F0 9F 98 80 7C 3F 7C 3F` for `"\uD83D\uDE00|\uD800|\uDC00"`). In the JS edition the page
  encodes the writer's text when it zips it (`HomeRecorder.js`), and the zip library (`Utf8.encode`, as JSZip did) writes U+FFFD (`EF BF BD`) for a lone surrogate. Reach: a
  home whose name or description holds an unpaired surrogate reads back with U+FFFD where Java's file holds `?`; no bundled catalogue
  or home has one.
- The exporters' generic bridges (found in the io wave, Task 3; the JS edition's design, kept): `HomeXMLExporter` and each of its piece
  and element exporters override `writeElement`, `writeAttributes` and `writeChildren` of `ObjectXMLExporter<T>` for their own `T`, so
  javac adds a bridge method `(XMLWriter, Object)` that casts its argument to `T`: a raw call with an object of another class throws
  `ClassCastException` before the body runs, and a typed call cannot make one. The JSweet dispatchers send such an object to
  `ObjectXMLExporter`'s empty bodies; once they are removed (the exporters' stage 2) the TypeScript override takes it as a typed call.
  Reach: none (every caller passes the exporter's own type).
- The wizards' step-state casts (found in viewcontroller plan 1, Task 5, ruling V1-T5-2; the JS edition's design, kept):
  `BackgroundImageWizardController`, `ImportedTextureWizardController` and `ImportedFurnitureWizardController` override the protected
  `getStepState()` with a cast to their own step-state class, and javac's bridge for `setStepState(WizardControllerStepState)` casts the
  same way: a step state of another class handed to it throws `ClassCastException`. The TypeScript types the base class with a type
  parameter `S` for the step-state class, so a typed call cannot hand a foreign one, and the JSweet cast was already a no-op. Not
  reproduced, as the exporters' bridges above. Reach: none (the step states are made by the controller itself).
- Carried by viewcontroller plan 1, Task 2: Java's `ViewFactory.createHelpView(UserPreferences, HelpController)` (`ViewFactory.java:225`) and
  `HelpController` are absent from the fork (`HelpView` exists as an interface only): nothing calls them. Reach: none until the page has a
  help view (`docs/REFACTOR.md`, "Next: carried from the viewcontroller wave", item 40).
- Carried by viewcontroller plan 1, Task 4 (checker): `bin/lib/set-aside.mjs` misses Ruling H's `emitted` kind at nested namespaces: the
  `X || (X = {})` branch of a namespace inside a namespace (the inner edit classes of the controllers) is not classed as emitted, and Task 4
  hand-classed those branches as dead idioms (ruling U-1). Reach: coverage numbers of plan 2's files; the checker must be fixed before them
  (`docs/REFACTOR.md` item 41).

### Catalogue search did not split on punctuation, and the comparator had no collation key (2026-11-22)

Scope first: the catalogue and texture searches the page shows are separate hand-written JS (`FurnitureCatalogListPanel.js`,
`TextureChoiceComponent.js`) and were never affected. `matchesFilter` has no caller in the core, `sh3djs/src/*.js` or `dev/`. These two
fixes make the core's `matchesFilter` correct and callable, for future use (for example Step 3's catalogue); nothing changes for a
user today.

**1. The filter was cut between every character.**
- Java: `CatalogPieceOfFurniture.java:1277` and `CatalogTexture.java:258`, `getFilterCollationKeys`:
  `filter.split("\\s|\\p{Punct}|\\|")`. Whitespace (`[ \t\n\x0B\f\r]`) or one of the 32 ASCII characters of `\p{Punct}`
  (``!"#$%&'()*+,-./:;<=>?@[\]^_`{|}~``, Java without `UNICODE_CHARACTER_CLASS`; accented letters are not punctuation) separates criteria.
  Empty pieces are skipped by the code that follows (`if (criterion.length() > 0)`, Java 1280 / 261), so Java's dropping of trailing
  empty strings changes nothing and the JS `split` needs no special case.
- Before (`CatalogPieceOfFurniture.ts`, `CatalogTexture.ts`): `/\s|p\{Punct\}|\\|/`, the conversion's regex (see the TypeScript 5.9.3
  table above): whitespace, the literal text `p{Punct}`, a backslash and the empty string, so the filter was cut between every character.
- After: ``/[ \t\n\v\f\r!-\/:-@\[-`{-~]/`` (ASCII punctuation: 0x21-0x2F, 0x3A-0x40, 0x5B-0x60, 0x7B-0x7E).

**2. `matchesFilter` threw.**
- Java: `COMPARATOR = Collator.getInstance(); COMPARATOR.setStrength(Collator.PRIMARY)` (`CatalogPieceOfFurniture.java:84-85`,
  `CatalogTexture.java:52-53`), and `getFilterCollationKeys` calls `COMPARATOR.getCollationKey(...).toByteArray()`.
- Before: JSweet turned the collator into the inline object `{ compare, equals }` (upstream's generated JS at bb90e71 is the same):
  `getCollationKey is not a function`, so every `matchesFilter` call with a non-empty filter threw `TypeError`.
- After: the object has `getCollationKey(text).toByteArray()`: PRIMARY strength (NFD, combining marks removed, lowercase), 2 bytes per
  UTF-16 unit, then 4 bytes that `isSubCollationKey` ignores ("Ignore the last 4 bytes", `CatalogPieceOfFurniture.java:1342`). The
  bytes are not Java's collation weights; only what PRIMARY guarantees (case and accents ignored) is relied on and tested.

Tests: `tests/unit/core/model/CatalogPieceOfFurniture.test.mjs` and `CatalogTexture.test.mjs`.

### Importing a door or window threw, and two kept door or window constructors built empty pieces (2026-11-22)

Upstream's adapter (`git show bb90e71:sh3djs/tools/JSweet/src/com/eteks/sweethome3d/jsweet/SweetHome3DJSweetAdapter.java`, lines
251-258) kept only the `CatalogDoorOrWindow` constructors of 18, 32, 33 and 35 arguments. JSweet emits a Java `this(...)` call by
inlining the constructor it calls; when that constructor was erased it emitted nothing, so a kept constructor whose chain runs through
erased ones lost its body.

**1. The furniture import wizard threw `invalid overload` for a door or window** (the user-visible bug: Import furniture, tick
"door or window", Finish).
- Java: `ImportedFurnitureWizardController.java:196-201`, `finish()`, calls the 20-argument constructor
  `CatalogDoorOrWindow.java:706-722` (name, icon, model, width, depth, height, elevation, movable, wallThickness 1, wallDistance 0,
  `new Sash [0]`, color, modelRotation, modelFlags, modelSize, creator, iconYaw, iconPitch, iconScale, proportional). It calls the
  18-argument modifiable `CatalogPieceOfFurniture` constructor (`CatalogPieceOfFurniture.java:768-776`, kept in the TypeScript), then
  sets wallCutOutOnBothSides and widthDepthDeformable `true`, the sashes (copied when not empty) and no cut-out shape.
- Before: the adapter erased that constructor (20 arguments), and `ImportedFurnitureWizardController.ts:689` still called it: no
  overload matched.
- After: the 20-argument shape is back in `CatalogDoorOrWindow.ts`, one more branch of the constructor's dispatch, whose body is the
  Java's. The wizard is unchanged. Not the other fix (calling a kept shape with the Java's defaults from the wizard): no kept shape
  makes the piece the Java makes. The 32-, 33- and 35-argument ones build an unmodifiable piece of the default catalog (no color, the
  default icon yaw `π/8`, pitch 0, scale 1, proportional), so the imported piece could not be modified or deleted from the catalog and
  would lose its color, icon angles and scale; the 18-argument modifiable one takes `backFaceShown` instead of the flags (losing
  `HIDE_EDGE_COLOR_MATERIAL`) and fixes pitch 0 and scale 1, and it had no body (2. below).

**2. The two kept 18-argument constructors built pieces with no values.**
- Java: `CatalogDoorOrWindow.java:670-679` (`(name, icon, model, ..., backFaceShown, modelSize, creator, iconYaw, proportional)`, modifiable)
  calls the 20-argument constructor with `backFaceShown ? SHOW_BACK_FACE : 0`, pitch 0 and scale 1; `CatalogDoorOrWindow.java:60-67`
  (`(id, name, description, icon, model, ..., creator, resizable, price, valueAddedTaxPercentage)`, default catalog) runs through
  seven erased constructors (19 to 29 arguments) and the kept 32- and 33-argument ones to the 35-argument one (no plan icon, deformable and texturable, no currency, information, tags, creation
  date, grade or cut-out shape, drop-on-top elevation 1, no back face, cut out on both sides, width and depth deformable, no model
  size, properties, license or contents).
- Before: both branches read their arguments and set the six door or window fields to `0`/`false`/`null`, with no `super(...)` (the
  24 TS17009 errors, "TypeScript 5.9.3" above, silenced by 12 `@ts-expect-error`): no name, model, size or anything else, and the
  getters of the piece returned `undefined` or threw. Nothing in the core, `sh3djs/src/*.js` or `dev/` calls them; they are fixed because the adapter keeps
  them and each kept constructor must behave as the Java's.
- After: each branch calls `super(...)` with the values of its Java chain and sets the six fields as the Java does. The directives are
  gone (`sh3djs/typing-debt.json`: `tsExpectError` 12 → 0; the rewritten branches and the new one declare typed locals, `any` 4081 →
  4048).

Tests: `tests/unit/core/viewcontroller/ImportedFurnitureWizardController.test.mjs` (the wizard driven through its four steps to
`finish()`, with test doubles for the preferences and the view factory; it threw `invalid overload` before the fix) and
`tests/unit/core/model/CatalogDoorOrWindow.test.mjs` (one test per constructor shape: both of 18 arguments, the restored 20, 32, both
of 33, and 35).

### Three kept piece constructors of the default catalog built empty pieces (2026-11-22, signature audit)

Found by the signature audit (`docs/AUDIT.md`, defects 1-3). Upstream's adapter
(`git show bb90e71:sh3djs/tools/JSweet/src/com/eteks/sweethome3d/jsweet/SweetHome3DJSweetAdapter.java`, lines 226-241) keeps the
`CatalogPieceOfFurniture` constructors of 16, 26, 28, 29 and 31 arguments, and of 18 when the 12th is not a boolean. Three kept ones
delegate through erased ones, so JSweet (which inlines a `this(...)` call and prints nothing for an erased constructor) left them
without a body, as it did for the two 18-argument `CatalogDoorOrWindow` constructors above.
- Java: `CatalogPieceOfFurniture.java:224-233` (18 arguments: `..., movable, modelRotation, creator, resizable, deformable, texturable,
  price, valueAddedTaxPercentage`) runs through the erased 20- and 24-argument constructors (java:262-271, 305-315) to the private
  38-argument one (java:778-849): no staircase cut-out shape, currency, information, creation date, grade or license, empty tags,
  drop-on-top elevation 1, not a door or window, no color, flag or model size, horizontally rotatable, no properties, icon yaw
  `(float)Math.PI / 8`, pitch 0, scale 1, proportional, not modifiable. `CatalogPieceOfFurniture.java:191-197` (16 arguments, with a
  plan icon) calls it with deformable and texturable `true`; `CatalogPieceOfFurniture.java:133-139` (16 arguments, Javadoc-deprecated,
  with `doorOrWindow`) calls the erased 15-argument one (java:162-167), which drops `doorOrWindow` and passes a null plan icon to the
  previous one.
- Before: the three branches (8, 10 and 11 of the constructor's dispatch) read their arguments and only set every field to its
  default (`null`, `0`, `false`): no name, size, model or anything else, and `getModelRotation()` threw. Nothing in the core,
  `sh3djs/src/*.js` or `dev/` calls them; they are fixed because the adapter keeps them and each kept constructor must behave as the
  Java's.
- After: each branch sets the fields as its Java chain and the private constructor's body do (typed locals instead of `any`:
  `sh3djs/typing-debt.json` `any` 4048 → 4005).

Tests: `tests/unit/core/model/CatalogPieceOfFurniture.test.mjs` (one test per constructor, every getter against the Java chain, and the
model rotation copied or defaulted to the identity).

### IllegalHomonymException lost its message and its superclass (2026-11-22, signature audit)

Found by the signature audit (`docs/AUDIT.md`, defect 4: `body-lost` and `superclass-lost`). Nothing in the core, `sh3djs/src/*.js` or
`dev/` uses the class; it is fixed because the adapter keeps it and each kept constructor must behave as the Java's.
- Java: `IllegalHomonymException.java:26`, `extends IllegalArgumentException`; `IllegalHomonymException(String s)` (java:38-40) is
  `super(s)`, the default constructor (java:32-33) the implicit `super()` (Throwable's message `null`).
- Before: `class IllegalHomonymException` with no superclass, and both branches of its constructor empty (upstream's generated JS at
  bb90e71 is the same): the message was lost and the exception was neither an `IllegalArgumentException` nor an `Error`.
- After: `extends IllegalArgumentException`, the bridge of `src/core.js` that the core throws wherever the Java throws an
  `IllegalArgumentException` (declared `extends Error` in `types/sweethome3djs.d.ts`); `super(s)`, and `super(null)` for the default
  constructor. The audit maps `java.lang.IllegalArgumentException` to that bridge (`bin/lib/java-signatures.mjs`,
  `FOREIGN_SUPERCLASSES`, with its own test in `tests/unit/java-signatures.test.mjs`).

Tests: `tests/unit/core/model/IllegalHomonymException.test.mjs` (the superclass, the message, no message by default).

### TextStyle.deriveStyle(float) never ran through the dispatcher (2026-11-22, signature audit)

Found by the signature audit (`docs/AUDIT.md`, defect 5).
- Java: `TextStyle.java:164-170`, `deriveStyle(float fontSize)`: the same style for the same size, else the style with that size and
  the same font, bold, italic and alignment; `deriveStyle(Alignment)` (java:175-181) and `deriveStyle(String)` (java:152-159) beside
  it.
- Before: `TextStyle.Alignment` is a JSweet enum, a number in the JS (LEFT 0, CENTER 1, RIGHT 2), and the dispatcher's branch for
  `deriveStyle(Alignment)` tested only `typeof fontName === 'number'`, before the float branch with the same test: every number was
  taken as an alignment. `new TextStyle(18).deriveStyle(12)` gave size 18 and alignment 12. The core never went through the
  dispatcher with a number (JSweet emits the mangled names, `deriveStyle$float`, where it knows the types), nor did upstream's JS
  (`PlanComponent.js`: "Call directly the overloaded deriveStyle method that takes a float parameter"); the two dispatcher calls of
  the shipped JS pass a font name (`DimensionLine3D.js`, `PlanComponent.js`), and still reach `deriveStyle(String)`.
- After: the alignment branch takes a number only when it is one of the enum's values (`TextStyle.Alignment[fontName] !==
  undefined`), every other number goes on to `deriveStyle(float)`. A JS number cannot say which Java type it stands for, so a size
  of exactly 0, 1 or 2 through the dispatcher is still read as an alignment: such a size needs `deriveStyle$float`, as the core
  and upstream's JS already do. The audit reads the new test (`bin/lib/java-signatures.mjs`, `enumValueIs`: a value of that enum is
  one, a plain number may be), and labels a shape that only its direct call reaches surely with the dispatcher's doubt
  (`direct deriveStyle$float (through the dispatcher: branch 2 may take it before branch 3)`; one other entry got the same
  precision, `HomeObject.setProperty(String, Object)`).

Tests: `tests/unit/core/model/TextStyle.test.mjs` (the three shapes through the dispatcher, the same-value cases, `deriveStyle$float`
for 0, 1 and 2) and `tests/unit/java-signatures.test.mjs` (the matcher on a guarded dispatcher).

### Unknown enum names in a saved home were read as undefined (2026-11-23, signature audit)

Found by the signature audit (`docs/AUDIT.md`, "Enum names read from XML").
- Java: `HomeXMLHandler.java` reads an enum name with `Enum.valueOf`, which throws `IllegalArgumentException` for any name that is
  not a constant, and every one of the 11 places catches it ("Ignore malformed enum constant") and keeps the default:
  `drawingMode` (java:991), `photoAspectRatio` (1011), `videoAspectRatio` (1027), `paperOrientation` (1055, default PORTRAIT),
  `lens` (1143), `capStyle` (1608), `joinStyle` (1616), `dashStyle` (1624), `startArrowStyle` (1649), `endArrowStyle` (1657),
  `alignment` (1779, default CENTER).
- Before: the TS read `Enum[name]`: `undefined` for an unknown name, and also a string for a reverse-mapped number (`"0"`) or a
  function for an inherited key (`"constructor"`). `paperOrientation="SIDEWAYS"` made `new HomePrint(undefined, ...)` throw
  `invalid overload`, so the whole home did not load; `lens="ZOOM"` called `setLens(undefined)`, and so on for the setters.
- After: `HomeXMLHandler.enumValueOf(enumType, name)` returns the value only when `name` is an own key whose value is a number, else
  throws `IllegalArgumentException`; the 11 places call it inside their existing `try`.
- Found on the way, fixed in the next entry: `setVideoAspectRatio` rejected every ratio, so a saved `videoAspectRatio` never loaded.

Tests: `tests/unit/core/io/HomeXMLHandler.test.mjs` (a valid name, a completely unknown one, `"0"` and `"constructor"` for each place).

### A saved video aspect ratio never loaded (2026-11-23, signature audit)

Found while testing the enum fix above.
- Java: `HomeEnvironment.java:554-564`, `setVideoAspectRatio` refuses a ratio whose `getValue()` is null (FREE_RATIO, VIEW_3D_RATIO:
  `IllegalArgumentException("Unsupported aspect ratio ...")`) and takes every other; `getVideoHeight` (java:537-539) is
  `Math.round(videoWidth / ratio.getValue())`; the values are in `AspectRatio.java` (RATIO_24_10 is 2.4).
- Before: both methods looked the ratio up in a map literal keyed by the constant's name (`{RATIO_4_3: 4/3, ...}`, without
  RATIO_24_10) but indexed it with the enum's number: always `undefined`. `setVideoAspectRatio` threw `Unsupported aspect ratio N`
  for every ratio but the default (RATIO_4_3, which the `!==` guard skips), `HomeXMLHandler` swallowed it, and `getVideoHeight()`
  was `NaN`.
- After: both read `AspectRatio["_$wrappers"][ratio].getValue()`, the table the enum already carries.
- Same pattern in the controllers, fixed in the next entry.

Tests: `tests/unit/core/model/HomeEnvironment.test.mjs` (every ratio, the heights, the refusals, the event) and
`tests/unit/core/io/HomeXMLHandler.test.mjs` (a saved `RATIO_16_9` and `RATIO_24_10` load, `FREE_RATIO` is ignored).

### Photo and video controllers did not follow the aspect ratio (2026-11-23, signature audit)

Found by the review of the entry above, which grepped the same map literal.
- Java: `VideoController.java:165-172, 205-218, 233-244` and `AbstractPhotoController.java:140-225` compute the height from the width
  (`Math.round(width / ratio.getValue())`) and the width from the height, the photo one only when the ratio has a value
  (java:154, 184, 216) and from the 3D view's ratio for VIEW_3D_RATIO.
- Before: 9 places (`VideoController.ts` 3, `AbstractPhotoController.ts` 6) indexed a map literal keyed by the constant's name with the
  enum's number: always `undefined`. A `VideoController` started with a NaN height, and its height and width stayed NaN; a
  `PhotoController` / `PhotosController` never changed the other side (the `!= null` branches never ran).
- After: they read `AspectRatio["_$wrappers"][ratio].getValue()`. No such map literal is left in the core.
- Reach: `HomeController.createPhoto/createVideo/createPhotos` and the photo and video views of `JSViewFactory` are still empty stubs in
  the JS edition (photo and video creation is not implemented: a feature gap, not this defect), so no page reaches the controllers yet.

Tests: `tests/unit/core/viewcontroller/AspectRatioControllers.test.mjs`.

### The recorder exceptions lost their class (2026-11-23, model tests)

Found by the explicit constructor tests of the model package (`docs/AUDIT.md`, "Found by the model tests"). Nothing in the core or
`sh3djs/src/*.js` tests them with `instanceof` today (`HomePane.js` only names them); each kept constructor must still build what the Java does.
- Java: `RecorderException extends Exception` (`RecorderException.java:26`), `RecorderException(String message, Throwable cause)` is
  `super(message, cause)` (java:47-49), and `DamagedHomeRecorderException`, `InterruptedRecorderException` and
  `NotEnoughSpaceRecorderException` extend it.
- Before: the core is compiled to ES5 (`tsconfig.core.json`), where a class extending `Error` returns the `Error` that `super(...)`
  made, with `Error.prototype`: `new RecorderException(...)` was a plain `Error` (not `instanceof RecorderException`), and a
  `DamagedHomeRecorderException` or `InterruptedRecorderException` lost its class and its methods (`getDamagedHome()` was undefined).
  Only `NotEnoughSpaceRecorderException` called `Object.setPrototypeOf`. The `(String, Throwable)` shape also dropped its cause.
- After: each constructor branch of `RecorderException`, `InterruptedRecorderException` and `DamagedHomeRecorderException` calls
  `setPrototypeOf(this, <the class>.prototype)` after `super(...)` (through a typed assertion, no `any`), and the `(String, Throwable)`
  branch keeps the cause as the standard `cause` of a JavaScript Error. A Java exception without a message has `getMessage()` null, a
  JavaScript Error the empty string: kept.

Tests: `tests/unit/core/model/RecorderException.test.mjs`.

### The furniture catalog controller leaked its listeners (2026-11-23, viewcontroller tests)

- Java: `FurnitureCatalogController.modifySelectedFurniture`, `importFurniture()` and `dropFiles` add an `AddedFurnitureSelector` to the
  catalog's furniture listeners and remove the same object afterwards (`FurnitureCatalogController.java:201-210, 236-243, 270-280`).
- Before: the converted calls passed the selector object to `addFurnitureListener` / `removeFurnitureListener`. JSweet wraps an object
  listener in a new closure at each call (`((funcInst) => typeof funcInst == 'function' ? funcInst : (ev) => funcInst.collectionChanged.call(funcInst, ev))(x)`,
  also inside the catalog's own add and remove), so the closure removed was never the one added (`CollectionChangeSupport` removes by
  `indexOf`): each import left a listener, the catalog's count going 1, 2, 3 on repeated imports. Live but harmless (each stale selector
  only collected pieces of later imports in a list nobody reads).
- After: one function per selector, `const listener = (ev) => addedFurnitureListener.collectionChanged(ev)`, passed to both calls, in the
  three places (`any` 3997 → 3985).
- Proof: `tests/unit/core/viewcontroller/FurnitureCatalogController.test.mjs`, "remove the listener they added to the catalog" (red before the
  fix: the catalog's listener list, internal state, was the only thing observable). The same template wraps
  an object listener at 51 other lines of the core, none of them another live add/remove mismatch (the controllers' pairs pass functions, the
  model classes wrap inside their own add and remove, the rest are add-only or weak-reference self-removals that never run); the rule
  matters for page code (`docs/FEATURES.md`, Known limits).

**Note, not a defect.** A whole float is written `"250"` where Java writes `"250.0"` (JS has one number type). `parseFloat` and `Float.parseFloat` read both, and upstream's JS edition writes the same.

### Arrays.equals compared the elements with != (2026-11-23, viewcontroller tests; defect 14)

- Java: `Arrays.equals(a, b)` (and `List.equals`) compares the elements with their `equals()`: `HomeMaterial`, `Transformation`, `BoxBounds` and
  `ObjectProperty` override it.
- Before: JSweet's `/* equals */((a1, a2) => ...)` template compared the elements with `!=`, so two equal arrays of distinct objects were
  different. 7 sites: `ModelMaterialsController.setMaterials`, `HomeFurnitureController` (the materials of the selected pieces in
  `updateProperties`, line 718; `setModelTransformations`, line 1531), `HomePieceOfFurniture.setModelMaterials` and `setModelTransformations`,
  `HomeShelfUnit.setShelfBoxes`, `Home.setFurnitureAdditionalProperties`. User-visible: two pieces whose materials are equal but distinct
  objects (any two pieces painted together, after saving and reopening: the XML handler makes new `HomeMaterial` objects per piece) gave the
  furniture dialog no paint and no model materials (Java: `MODEL_MATERIALS` and the model); an equal array fired its event again.
- After: the element comparison is `a1[i] == a2[i] || (a1[i] != null && a1[i].equals(a2[i]))`, the template's null handling kept (`any` 3985 → 3971).
  The other uses of the template compare elements without an `equals` (numbers, strings, points).
- Proof: red before the fix, in `HomeFurnitureController.test.mjs` (paint and materials of two pieces; `setModelTransformations`),
  `ModelMaterialsController.test.mjs`, `HomePieceOfFurniture.test.mjs` (materials, transformations), `HomeShelfUnit.test.mjs` and `Home.test.mjs`.

### UserPreferences.getAutoCompletionStrings threw (2026-11-23, viewcontroller tests; defect 15)

- Java: `UserPreferences.java:1185-1191`: the list of the property, or an empty list.
- Before: `sh3djs/src/UserPreferences.js` (hand-written, upstream's) called `.get(property)` on the plain object set at line 74: a TypeError at
  each call, and so for `LabelController.createLabel` once a text was kept. Identical upstream; not called by the page today.
- After: `this.autoCompletionStrings [property]` with the empty-list fallback.
- Proof: `LabelController.test.mjs`, "UserPreferences.getAutoCompletionStrings(String)" (red before the fix, through the real `UserPreferences.js`),
  and the auto-completion check of `createLabel`.

### Attribute values decoded only the first entity of each kind (2026-11-23, golden round trip; defect 16)

- Java: `HomeXMLHandler.java:534-536` stores `attributes.getValue(i)`, which the SAX parser gives with every entity decoded. In the JS
  edition jsXmlSaxParser leaves `&quot;` `&lt;` `&gt;` `&amp;` undecoded in attribute values, so upstream's
  `sh3djs/tools/JSweet/src/com/eteks/sweethome3d/jsweet/SAXParserJSweetAdapter.java:63-67` (bb90e71) appends
  `.replace("&quot;", "\"").replace("&lt;", "<").replace("&gt;", ">").replace("&amp;", "&")`: Java's `String.replace(CharSequence,
  CharSequence)` replaces every occurrence, `&amp;` last.
- Before: `sh3djs/src/core/io/HomeXMLHandler.ts:611`, the same chain as JavaScript `String.prototype.replace` with string patterns,
  which replaces the first occurrence only. A name, description, property value or any other attribute with two or more `"`, `<`,
  `>` or `&` was read with the second one and later still escaped (`Casa "uno" y "dos"` read as `Casa "uno&quot; y &quot;dos&quot;`),
  and saved again with `&amp;quot;`: the text grew at each save. Text content (a label's text) was fine: the adapter's `getCharacters`
  `@Replace` uses `/g` regexes.
- After: the four replaces take `/&quot;/g`, `/&lt;/g`, `/&gt;/g`, `/&amp;/g`, in the same order (`any` unchanged).
- Proof: `tests/unit/core/io/HomeXMLHandler.test.mjs`, "startElement decodes every &quot; &lt; &gt; &amp; of an attribute value, &amp;
  last" (red before the fix: `say "a&quot; & &amp; <b>&lt;c&gt; &amp;quot;x&amp;lt;`). The golden round trip found it
  (`docs/TESTING.md`, "The golden round trip"): `tests/unit/core/golden/read-differences.reread.xml` changed with this fix
  (`npm run golden:write -- --replace 16`).

### RecorderException refused a Throwable cause that is not a JS Error (2026-11-25, model refactor review; defect 17)

- Java: `RecorderException(String message, Throwable cause)` is `super(message, cause)` (`RecorderException.java:47-49`): any
  Throwable is a cause, `IllegalArgumentException` included.
- Before (up to 05b4301): JSweet's dispatcher of `sh3djs/src/core/model/RecorderException.ts` took the two-argument shape only for a
  `null` cause, a JavaScript `Error`, or an object whose `__classes` lists `java.lang.Throwable`. The JS edition's Java exceptions of
  `src/core.js` (`IllegalArgumentException`, `NullPointerException`, ...) are plain functions, neither, so
  `new RecorderException('m', new IllegalArgumentException('x'))` threw `invalid overload`. No caller in the core or `sh3djs/src/*.js`
  constructs a `RecorderException`, so nothing in the page failed.
- After: 94a817e (stage 2 of the model refactor) replaced the dispatcher by one constructor with optional parameters, which keeps any
  cause as the standard `cause` of the Error. The fix came with the dispatcher's removal and was recognised as a defect in review;
  the test that pins it landed after it (96ee65e).
- Proof: `tests/unit/core/model/RecorderException.test.mjs`, "RecorderException(String, Throwable) keeps a cause made by a bridge of
  src/core.js (an IllegalArgumentException, not a JS Error) (defect 17)" (it throws `invalid overload` on the tree before 94a817e).
  Golden files unchanged (no home holds an exception).

### The EventObject bridge kept a null source (2026-11-25, model refactor; defect 18)

- Java: `java.util.EventObject(Object source)` (OpenJDK 8, which `src/core.js` says it translates, core.js:26) begins
  `if (source == null) throw new IllegalArgumentException("null source");`. Its subclasses pass their source to it:
  `SelectionEvent` (`SelectionEvent.java:45`, also through `:37`), `CollectionEvent` (`CollectionEvent.java:57`, also through `:46`),
  `java.beans.PropertyChangeEvent` (`super(source)`); `CollectionChangeSupport` keeps any source (`CollectionChangeSupport.java:39`)
  and builds a `CollectionEvent` with it for each fire that has a listener (`:77-78`).
- Before: `function EventObject(source) { this.source = source; }` (`sh3djs/src/core.js`, hand-written, upstream's): every one of these
  events was built with a null (or missing) source. No live caller passes one: every `new SelectionEvent(`, `new CollectionEvent(` and
  `new CollectionChangeSupport(` of the core passes `this` or `home` (`Home.ts`, `FurnitureCatalog.ts`, `TexturesCatalog.ts`,
  `HomeApplication.ts`, `FurnitureCatalogController.ts`, `CollectionChangeSupport.ts`), the 33 `new PropertyChangeSupport(` of the core
  and the JS pass `this` (32) or `home` (1), and no hand-written JS builds these events itself. Found by the model refactor's
  stage 1: the dispatchers' `source === null` operands are Java-reachable (Ruling D), and the JDK is "the Java" (Ruling K).
- After: the bridge throws `new IllegalArgumentException("null source")` when `source == null` (null or undefined, JavaScript's missing
  argument), then keeps it as before.
- Proof: `tests/unit/core/EventObject.test.mjs` (EventObject, PropertyChangeEvent), and the `(defect 18)` tests of
  `tests/unit/core/model/SelectionEvent.test.mjs`, `CollectionEvent.test.mjs` (both shapes of each) and
  `CollectionChangeSupport.test.mjs` (a support of null source firing to a listener): all five red before the fix ("Missing
  expected exception"). Golden files unchanged (every home's events have a source).

### BoxBounds.hashCode was not Java's int (2026-11-25, model refactor; defect 19)

- Java: `BoxBounds.java:115-123`, `floatToIntBits(xLower) + floatToIntBits(yLower) + floatToIntBits(zLower)`, then
  `hashCode += 31 * (floatToIntBits(xUpper) + floatToIntBits(yUpper) + floatToIntBits(zUpper))`. `java.lang.Float.floatToIntBits`
  returns the single-precision bits as a signed `int` (a NaN as `0x7fc00000`), and Java's `int` `+` and `*` wrap at 32 bits.
- Before: JSweet's inline `floatToIntBits` read the bits through a `Uint32Array` (unsigned: `-1f` gave 3212836864, not -1082130432),
  and the sums were JavaScript numbers, never wrapped: `new BoxBounds(1, 2, 3, 4, 5, 6).hashCode()` was 104050196480, Java's is
  970981376. No live caller: nothing in the core, `sh3djs/src/*.js` or `dev/` hashes a `BoxBounds` (the shelf boxes are only read
  and written). Found by the model refactor's stage 1 (the first test of `hashCode`, expected values from the Java).
- After: the bits read through an `Int32Array`, and each Java `int` sum and product wrapped with `| 0` (every intermediate value stays
  below 2^53, so the double arithmetic is exact before the wrap).
  Since then the bits come from the shared `Float.floatToIntBits` bridge of `src/core.js` (java.lang.Float, every NaN as
  `0x7fc00000`; `tests/unit/core/Float.test.mjs`), with the same results.
- Proof: the `(defect 19)` test of `tests/unit/core/model/BoxBounds.test.mjs`, red before the fix (`actual: 104050196480, expected:
  970981376`): six bounds, NaN, -0, infinities, a denormal and large values, each expected value printed by `BoxBounds.java` at
  bb90e71 compiled and run with OpenJDK 21. Golden files unchanged.

### Transformation.hashCode returned a string (2026-11-25, model refactor; defect 20)

- Java: `Transformation.java:91-94`, `this.name.hashCode() + Arrays.deepHashCode(this.matrix)`: `java.util.Arrays.deepHashCode` of a
  `float[][]` is `31 * result + Arrays.hashCode(row)` from 1 (a null array or row: 0), `Arrays.hashCode(float[])` is
  `31 * result + Float.floatToIntBits(e)` from 1, and every `int` sum wraps at 32 bits.
- Before: JSweet's inline `deepHashCode` was an immediately called function that returned its inner function instead of calling it on
  the matrix, so `hashCode()` was the name's hash concatenated with that function's source text
  (`"2404337function deepHashCode(array) {…"` for "Move"); called, it would also have hashed each element as `(e * 1000) | 0`.
  Live caller: `PlanComponent.HomePieceOfFurnitureTopViewIconKey` (`sh3djs/src/PlanComponent.js:6670-6679`), the key of the plan's
  top-view icon cache, adds `37 * transformation.hashCode()` for a piece with a plan icon and model transformations: that was `NaN`,
  and its `| 0` made the transformations add 0 to the key's hash. Equal keys hashed equal before and after (the cache's `equals`
  compares the transformations), so nothing a user sees changes; keys that differ only by their transformations now hash apart.
  Found by the model refactor's stage 1 (the first test of `hashCode`, expected values from the Java).
- After: the method computes TR:93 itself: the name's `String.hashCode` (`31 * h + c` over its UTF-16 code units, in place of JSweet's
  generic helper, whose results for a string were already right but whose branch for an object with a `hashCode()` no `String` can
  reach) plus the matrix's `Arrays.deepHashCode`, with `Float.floatToIntBits` read through an `Int32Array` and each `int` sum and
  product wrapped with `| 0`.
  Since then `Float.floatToIntBits` is the shared bridge of `src/core.js` (as for defect 19), with the same results.
- Proof: the `(defect 20)` test of `tests/unit/core/model/Transformation.test.mjs`, red before the fix (the string above against
  `-1727115343`): five matrices (negative, fractional, NaN, -0 and large values, an accented name, the empty name and matrix), a null
  matrix and a null row, each expected value printed by `Transformation.java` at bb90e71 compiled and run with OpenJDK 21. Golden
  files unchanged.

### AspectRatio.compareTo(null) did not throw (2026-11-25, model refactor; defect 21)

- Java: `AspectRatio` is an enum (`AspectRatio.java:26`), so `compareTo` is `java.lang.Enum.compareTo(E o)`, which reads `o`'s class
  and ordinal: a null `o` throws a `NullPointerException` (`java.lang.Comparable`: "NullPointerException - if the specified object is
  null"; checked with `AspectRatio.java` at bb90e71 compiled and run with OpenJDK 21).
- Before: the JSweet wrapper's `compareTo` (`AspectRatio.ts`) was `this._$ordinal - (isNaN(other) ? other._$ordinal : other)`:
  `isNaN(null)` is false, so `compareTo(null)` returned the constant's ordinal minus `null`, the ordinal itself. No live caller: nothing
  in the core, `sh3djs/src/*.js` or `dev/` calls the wrapper's `compareTo`. Found by the model refactor (Review Focus 4: a null for
  each object parameter Java takes).
- After: `typeof other === 'number' ? other : other._$ordinal`: a constant (a number) or its wrapper as before, and a null throws (a
  `TypeError` reading `_$ordinal`, where Java throws its `NullPointerException`).
- Proof: the `(defect 21)` test of `tests/unit/core/model/AspectRatio.test.mjs`, red before the fix ("Missing expected exception").
  Golden files unchanged.

### Transformation.equals returned a value where Java throws (2026-11-25, model refactor review; defect 22)

- Java: `Transformation.java:70-85`. TR:73 is `transformation.name.equals(this.name)`, a call on the argument's name, so an argument
  whose name is null throws a `NullPointerException` (also when both names are null); TR:74-76 walks this matrix and reads
  `transformation.matrix[i][j]`, so an argument with fewer rows or a shorter row throws an `ArrayIndexOutOfBoundsException` once the walk
  gets past its end (the walk stops earlier at a differing value, and an empty row of this matrix reads nothing). Checked with
  `Transformation.java` at bb90e71 compiled and run with OpenJDK 21.
- Before: the converted `equals` compared the names with `===` (`"Move"` against null gave false, two null names true) and read
  `otherMatrix[i][j]` as `undefined` past a row's end, so it returned false; an argument with fewer rows threw a `TypeError` by chance.
  Live callers: the `Arrays.equals` of `HomePieceOfFurniture.setModelTransformations` and `HomeFurnitureController`, and
  `PlanComponent.js`'s top-view icon key. Every builder of transformations (`HomeXMLHandler`, `HomeFurnitureController`,
  `ModelPreviewComponent.js`) makes 3 rows of 4 values with a name; only a saved home's `transformation` element without a `name`
  attribute gives a null name, which Java's `equals` refuses the same way. Found by the Task 7 review (the
  stage-1 test that asserted `false` for `move.equals(unnamed)` had the call direction backwards; it now asserts
  `unnamed.equals(move)`, Java's `"Move".equals(null)`).
- After: the argument's name is dereferenced (`valueOf()`), so a null one throws a `TypeError`, as Java's `NullPointerException`
  (the pattern of `getMatrix` and `hashCode`); reading past the end of the argument's rows or of one of them throws a `RangeError` with
  Java's message (`Index 1 out of bounds for length 1`), as Java's `ArrayIndexOutOfBoundsException`.
- Proof: the `(defect 22)` test of `tests/unit/core/model/Transformation.test.mjs`, red before the fix (`Missing expected exception`:
  `move.equals(unnamed)` gave false, two unnamed transformations true, a shorter row false); with it the Java-nullable paths that
  already matched Java (a null matrix on either side, an empty matrix against a null one, `hashCode()` without a name). Golden files
  unchanged.
- Later (2026-11-25, final review of Step 1d plan 1): the out-of-bounds reads throw an `Error` whose `__classes` names
  `java.lang.ArrayIndexOutOfBoundsException` and `java.lang.IndexOutOfBoundsException` (the form of `Objects.checkIndex`, `Room` and
  `Polyline`), not a `RangeError`, and each null dereference is an explicit `throw new TypeError(...)` with OpenJDK 21's message
  instead of a cast to a non-null type; the defect 22 test checks the page's `TypeError` and the `__classes` (it accepted any error
  before). The rule: `docs/TESTING.md`, "Java exceptions in the core".

### TextStyle.hashCode was not Java's int (2026-11-25, model refactor; defect 23)

- Java: `TextStyle.java:226-239`, `Float.floatToIntBits(this.fontSize)`, plus `this.fontName.hashCode()` when there is a name, plus 1
  if bold, plus 1 if italic, plus `this.alignment.hashCode()`, in Java's `int` arithmetic (every sum wraps at 32 bits).
  `Float.floatToIntBits` is signed (a NaN as `0x7fc00000`); `Alignment.hashCode()` is `java.lang.Enum`'s, the identity hash of
  `Object`, which Java leaves unspecified (it differs from run to run), and a null alignment (Java-legal: `new TextStyle(name, size,
  bold, italic, null)`) throws a `NullPointerException` there.
- Before: JSweet's inline `floatToIntBits` read the bits through a `Uint32Array` (unsigned: a size of -1 gave 3212836864, not
  -1082130432), the sums were JavaScript numbers, never wrapped (`"Times New Roman"`, 1e30, italic, CENTER gave 2400435598, beyond
  an int), and the alignment's hash was replaced by `hashCode += 0`, so a null alignment gave a number. Live caller: the font cache
  of `PlanComponent.getFont` (`sh3djs/src/PlanComponent.js:2311` and `:2342`, `CoreTools.getFromMap` / `putToMap` compare the
  keys' `hashCode()` before `equals`): equal styles hashed equal before and after, so the cache finds the same fonts; every style the
  page builds has an alignment (`HomeXMLHandler.createTextStyle` defaults to CENTER, `UserPreferences.js:84-85` use the 1-argument
  constructor). Found by the model refactor's stage 1 (the first test of `hashCode`, expected values from the Java).
- After: the bits from the shared `Float.floatToIntBits` bridge of `src/core.js` (as defects 19 and 20), the name's
  `String.hashCode` computed as `31 * h + c` over its UTF-16 code units (in place of JSweet's generic helper, whose branch for an
  object with a `hashCode()` no `String` can reach), each `int` sum wrapped with `| 0`; the alignment still adds 0 (any constant per
  alignment meets Java's contract, and 0 keeps every hash the page computed with an alignment), but it is read first, so a null one
  throws a `TypeError`, as Java's `NullPointerException`.
- Proof: the `(defect 23)` test of `tests/unit/core/model/TextStyle.test.mjs`, red before the fix (`3212836864 is not a Java int`;
  the null alignment gave 1158242403 instead of throwing): for each alignment, styles with names (accented, empty), negative, NaN,
  -0 and large sizes, compared with the style of size 0 without name of the same alignment (the difference is what Java fixes), each
  expected value printed by `TextStyle.java` at bb90e71 compiled and run with OpenJDK 21. Golden files unchanged.

### Baseboard.hashCode was not Java's int (2026-11-25, model refactor; defect 24)

- Java: `Baseboard.java:138-148`, `Float.floatToIntBits(this.thickness) + Float.floatToIntBits(this.height)`, plus
  `this.color.hashCode()` when there is a color (`java.lang.Integer.hashCode()`: the value itself), plus `this.texture.hashCode()`
  when there is a texture, in Java's `int` arithmetic (every sum wraps at 32 bits). `Float.floatToIntBits` is signed (a NaN as
  `0x7fc00000`).
- Before: JSweet's inline `floatToIntBits` read the bits through a `Uint32Array` (unsigned), the color went through JSweet's generic
  helper, which, a number having no `hashCode()`, hashed the characters of its decimal text (`new Baseboard(0, 0, -1, null)` gave
  1444, the hash of `"-1"`; Java's is -1), and the sums were JavaScript numbers, never wrapped (`new Baseboard(1, 2, -16711936,
  null)` gave 4208313847, Java's is 2122383104; `(-1, -1, null, null)` gave 6425673728, Java's 2130706432). No live caller:
  nothing in the core, `sh3djs/src/*.js` or `dev/` hashes a `Baseboard` (walls compare theirs with `equals`, `Wall.ts:954`, `:976`).
  Found by the model refactor's stage 1 (the first test of `hashCode`, expected values from the Java).
- After: the bits from the shared `Float.floatToIntBits` bridge of `src/core.js` (as defects 19, 20 and 23), the color added as its
  value, the texture's `hashCode()` called directly (the helper's branch for an object with a `hashCode()`, which every
  `HomeTexture` took), each `int` sum wrapped with `| 0`. The texture's own hash is `HomeTexture.hashCode()`'s, whatever it returns
  (that class is refactored in a later batch).
- Proof: the `(defect 24)` test of `tests/unit/core/model/Baseboard.test.mjs`, red before the fix (`4208313847 is not a Java int`):
  colors, negative, NaN, -0 and large sizes, sums that wrap both ways, and textures of a given hash code (a `HomeTexture` subclass,
  as the stub `HomeTexture` of the Java run), each expected value printed by `Baseboard.java` at bb90e71 compiled and run with
  OpenJDK 21. Golden files unchanged.

### CatalogTexture.equals and hashCode overflowed the stack (2026-11-25, model refactor; defect 25)

- Java: `CatalogTexture.java:199-210`, `equals` returns `super.equals(obj)` and `hashCode` returns `super.hashCode()`: `Object`'s, the
  identity (`this == obj`) and the identity hash (`java.lang.System.identityHashCode`: an int, the same at every call on the same object,
  its value unspecified). Checked with `CatalogTexture.java` at bb90e71 compiled and run with OpenJDK 21 (`equals` of itself true, of a
  texture made with the same values false, of null false).
- Before: JSweet turned `super.equals(obj)` into its generic helper `o1 && o1.equals ? o1.equals(o2) : o1 === o2` applied to `this`, and
  `super.hashCode()` into `o.hashCode ? o.hashCode() : …` applied to `this`: both call the very method that contains them, so every call
  threw `RangeError: Maximum call stack size exceeded`. No live caller: the `equals` calls on textures in the core and the page are
  `HomeTexture`'s, and nothing hashes a `CatalogTexture` (`indexOf` compares with `===`). Found by the model refactor's stage 1 (the first
  test of `equals` and `hashCode`). `CatalogPieceOfFurniture.ts:2485` and `:2493` hold the same two helpers (its batch).
- After: `equals` is `this === obj`; `hashCode` is `System.identityHashCode(this)`, a new shared bridge of `src/core.js` (declared in
  `sweethome3djs.d.ts`): 0 for null, else the next value of a counter at an object's first call, kept in a `WeakMap`.
- Proof: the `(defect 25)` tests of `tests/unit/core/model/CatalogTexture.test.mjs` and `tests/unit/core/System.test.mjs`, red before the
  fix (`RangeError: Maximum call stack size exceeded`, `System.identityHashCode is not a function`). Golden files unchanged.

### CatalogTexture.compareTo compared names with case and accents (2026-11-25, model refactor; defect 26)

- Java: `CatalogTexture.java:52-53`, `COMPARATOR = Collator.getInstance(); COMPARATOR.setStrength(Collator.PRIMARY)`, which ignores case
  and accents; `compareTo` (`CatalogTexture.java:215-224`) compares the names with it, then puts the unmodifiable texture first. Checked
  with `CatalogTexture.java` at bb90e71 compiled and run with OpenJDK 21 (locale en_US): `"Wood"` against `"wood"` and `"Bois"` against
  `"Böis"` compare 0 (`Collator.equals` true), so `Wood` (unmodifiable) sorts before `wood` (modifiable) whatever the order they are added in.
- Before: the converted comparator's `compare` and `equals` were `localeCompare` with its default sensitivity, which tells case and
  accents apart: `"Wood".compareTo("wood")` gave 1, so a category (`TexturesCategory.add`, a binary search with `compareTo`) put a
  modifiable `wood` before an unmodifiable `Wood`. Live: the textures' order in a category of the page's texture catalog (the texture
  dialog lists them in that order), for names that differ only by case or accents. Defect 1 (Step 1c) had given the same object its
  PRIMARY `getCollationKey`; its search behaviour is unchanged. Found by the model refactor's stage 1 (Ruling K: the JDK is the Java).
- After: `compare` and `equals` pass `{ sensitivity: "base" }` to `localeCompare` (letters differ, case and accents do not), as the
  collation key already did. `TexturesCategory`'s own collator keeps the default (tertiary) strength, as its Java does
  (`TexturesCategory.java:35`).
- Proof: the `(defect 26)` tests of `tests/unit/core/model/CatalogTexture.test.mjs`, red before the fix (`1 !== 0`; the category order
  wood, Wood instead of Wood, wood). Golden files unchanged.

### PatternsCatalog.getPattern(null) threw the wrong exception (2026-11-25, model refactor; defect 27)

- Java: `PatternsCatalog.java:67-74`, `getPattern(String name)` compares with `name.equals(pattern.getName())` (PC:69), so a null name
  throws a `NullPointerException` at the first pattern; only a catalog without patterns reaches PC:73's
  `IllegalArgumentException("No pattern with name null")`. Checked with `PatternsCatalog.java` at bb90e71 compiled and run with OpenJDK 21.
- Before: the converted loop compared with `name === pattern.getName()`, so a null name ran through every pattern and always ended
  in the `IllegalArgumentException` (and would have returned a pattern whose name is null). Live callers pass a name
  (`UserPreferences.js:1204`, `:1514`, `:1523`, each inside a `catch` of any exception; `HomeXMLHandler.ts` checks the attribute for null
  first), so the page behaves the same. Found by the model refactor (Review Focus 4: a null for each object parameter Java takes).
- After: a null name throws a `TypeError` (Java's `NullPointerException`, its message) when the loop reaches a pattern.
- Proof: the `(defect 27)` test of `tests/unit/core/model/PatternsCatalog.test.mjs`, red before the fix (the error was not a
  `TypeError`). Golden files unchanged.

### A texture listener object could not be removed (2026-11-25, model refactor; defect 28)

- Java: `TexturesCatalog.java:60-69` hands the listener to `CollectionChangeSupport`, whose list removes the first occurrence of the same
  object (`remove(listener)`) and ignores a listener it does not hold; each held occurrence gets every event.
- Before: JSweet's wrapper, `(funcInst) => typeof funcInst == 'function' ? funcInst : (ev) => funcInst.collectionChanged.call(funcInst, ev)`,
  made a new closure at each `addTexturesListener` and `removeTexturesListener` call, so the closure removed was never the one added: a
  listener object kept receiving events after its removal (`docs/FEATURES.md`, Known limits; the controllers' case was defect 13). The
  closure the remove call made was never run. Live callers pass functions (`TextureChoiceComponent.js:189`/`:297`, `UserPreferences.js:1588`,
  `HomeController.ts:562`), which were never wrapped, so the page behaves the same. Found by the model refactor's stage 1.
- After: a function goes to the change support as it is (as before); a listener object gets one function while it is added (an entry
  with a count of its additions in the catalog), so removing it removes what adding it added, its first occurrence, and a listener
  object never added is ignored (follow-up 322c4ab: it no longer takes out a null listener). The function calls
  `listener.collectionChanged(ev)`. A null listener goes in as `TexturesCatalog.NULL_LISTENER` since the stage-3 rewrite (49e491e), a
  function that throws Java's `NullPointerException` message as a `TypeError` when an event reaches it, as the null Java keeps in its
  list does; removing null takes it out again. Since plan 2, Task 2 the registry (one function per listener object, counted per
  addition) lives in `CollectionChangeSupport`, which takes a `CollectionListenerObject` as well as a function or null;
  `TexturesCatalog` delegates to it and keeps its `NULL_LISTENER`.
- Proof: the `(defect 28)` tests of `tests/unit/core/model/TexturesCatalog.test.mjs`, red before the fix (`2 !== 1`: the removed object
  was still told; `4 !== 3` for one added twice and removed once). Golden files unchanged.

### The texture catalogue's indexed getters returned undefined out of range (2026-11-25, model refactor; defect 29)

- Java: `PatternsCatalog.java:59-61`, `TexturesCatalog.java:53-55` and `TexturesCategory.java:71-73` return `list.get(index)` of an
  `ArrayList`, which throws an `IndexOutOfBoundsException` for an index below 0 or not below the size (`Objects.checkIndex`: `Index 2 out
  of bounds for length 2`). Checked with the three classes at bb90e71 compiled and run with OpenJDK 21.
- Before: JSweet's `/* get */list[index]` returned `undefined` for such an index. Live callers (`UserPreferences.js:1694`, `:1696`,
  `:1711`, `:1713`, `:2048`, `:2050`) loop within the sizes, so the page behaves the same. Found by the model refactor's stage 1.
- After: each getter reads `list[Objects.checkIndex(index, list.length)]`, through a new shared bridge of `src/core.js`
  (`java.util.Objects.checkIndex`, declared in `sweethome3djs.d.ts`) that throws Java's exception with Java's message (an `Error` whose
  `__classes` name `java.lang.IndexOutOfBoundsException`, as `Room` and `Polyline` throw theirs). The other `/* get */` sites of the core
  keep JSweet's read until their batches.
- Proof: the `(defect 29)` tests of `tests/unit/core/model/PatternsCatalog.test.mjs`, `TexturesCatalog.test.mjs` and
  `tests/unit/core/Objects.test.mjs`, red before the fix (`Missing expected exception`, `Cannot read properties of undefined (reading
  'checkIndex')`). Golden files unchanged.

**Note, not a defect.** `getPatterns()`, `getCategories()` and `getTextures()` return `Collections.unmodifiableList(list)` in Java
(`PatternsCatalog.java:45-47`, `TexturesCatalog.java:39-41`, `TexturesCategory.java:57-59`): a read-only view, which shows a category or
texture added later (`add` inserts into the same list; `delete` copies the list first, so a view keeps a deleted one) and refuses
writes (`UnsupportedOperationException`). The JS edition returns a copy (`slice(0)`), JSweet's representation of a Java `List` as a JS
array, which the page code reads with `length` and `[i]`. No caller sees the difference: none in the core, `sh3djs/src/*.js` or `dev/`
keeps a returned list across an `add` (`TextureChoiceComponent.js:235`, `:342`, `JSViewFactory.js:918`, `:1022`, `:1072` and
`UserPreferences.js:1693`, `:1710` read the list at once; `JSViewFactory.js:918` extends its copy with `concat`).

### TexturesCatalog.delete removed the emptied category by identity (2026-11-25, model refactor; defect 30)

- Java: `TexturesCatalog.java:109-113`, once the texture's category is empty, `this.categories.remove(category)`:
  `java.util.ArrayList.remove(Object)` takes out the first element `e` with `category.equals(e)`, and `TexturesCategory.equals`
  (`TexturesCategory.java:115-119`) compares the names through the default Collator. Checked with the classes at bb90e71 compiled and run
  with OpenJDK 21: `owner.add(Floors, oak); other.add(Floors, elm); other.delete(oak)` leaves `other` without categories (its own
  `Floors`, still holding `elm`, is the one removed).
- Before: JSweet's `remove` helper looked the category up with `indexOf`, the identity, so `other` kept its `Floors`. The two differ only
  for a texture deleted through a catalog that is not its own: no live caller does that (`TextureChoiceController.ts:263` and
  `UserPreferences.js:1698` delete through the texture's own catalog). Found while rewriting the class (stage 3), after the stage-1 test
  of a delete through another catalog that had no category.
- After: the first category `equals` to the emptied one is removed.
- Proof: the `(defect 30)` test of `tests/unit/core/model/TexturesCatalog.test.mjs`, red before the fix (`1 !== 0`). Golden files
  unchanged. With it the step's cap of 15 is reached: later mismatches go to "Findings left unfixed".

### PieceOfFurniture.IDENTITY_ROTATION was undefined until first asked for (2026-11-25, model refactor plan 2; defect 31)

- Java: `PieceOfFurniture.java:37`, `public static final float [][] IDENTITY_ROTATION = {{1, 0, 0}, {0, 1, 0}, {0, 0, 1}}`, an interface
  constant set when the interface is loaded.
- Before: JSweet made it a lazy static, `export let IDENTITY_ROTATION` set only by `IDENTITY_ROTATION_$LI$()`, which only
  `CatalogPieceOfFurniture`'s constructors (a piece made without a rotation) and `HomeFurnitureGroup.getModelRotation` call, and
  `zz-static-init.ts` did not. The hand-written `HomePieceOfFurniture3D.js:84` reads the field itself, for the user data of the box shown
  while a model loads: until one of those calls had run in the page it got `undefined`, so an `update()` during that wait compared the
  piece's rotation with `undefined` (`Object3DBranch.areModelRotationsEqual`) and started the model load again, where Java's
  constant matches a piece whose rotation is the identity and the piece is only moved.
- After: a plain namespace constant (`export const IDENTITY_ROTATION`), set when the core loads; the 12 readers of `IDENTITY_ROTATION_$LI$()`
  (`CatalogPieceOfFurniture.ts`, `HomeFurnitureGroup.ts`) read the constant, a rename and nothing else. Nothing in the core files before
  `PieceOfFurniture.ts` in `tsconfig.core.json` reads it while the core loads (they read it in constructors and methods only).
- Proof: the two `(defect 31)` tests of `tests/unit/core/model/PieceOfFurniture.test.mjs`, red before the change (`actual: undefined` on
  a freshly loaded core). Golden files unchanged.

### HomeObject's property names null, "null" and those of Object.prototype (2026-11-25, model refactor plan 2; defect 32)

- Java: `HomeObject.java:46`, `Map<String, Object> properties`, a `Collections.singletonMap` then a `HashMap` (`:258-268`): every
  String is a key of its own and so is null (`HashMap.get(null)` reads only the null key, `keySet()` lists it first); `getProperty`,
  `getContentProperty`, `isContentProperty` and `setProperty` read and write the map (`:179-273`), `clone` copies it (`:316-320`).
- Before: a plain object (`{}`, JSweet's map idiom): the name null was the key "null", so `getProperty(null)` read the property
  named "null" and `getPropertyNames()` gave "null" for null; and a name of an `Object.prototype` member read the prototype's
  member: `setProperty("toString", "t")` on an object holding one other property saw an old value (the function) and replaced the
  map by a new one holding only `toString` (the other property lost), with an event from that function; `setProperty("__proto__",
  "x")` stored nothing (it set the object's prototype) and fired an event from `Object.prototype`; removing `constructor`, never set,
  fired an event. Found by the model refactor (Task 3's lead on `getProperty(null)`, checked on `HomeObject`).
- After: the properties with a name stay a plain object (`{}`), as the incremental recorder needs: it writes a content's class
  (`_type`) only when the content's parent is a map, `parent.constructor === Object` (`IncrementalHomeRecorder.js:715-720`), and the
  server rebuilds a content property from it. The object is read by its own keys only (`Object.prototype.hasOwnProperty.call`) and
  written with `Object.defineProperty` (enumerable, writable, configurable), so `toString`, `constructor` or `__proto__` is a key of its
  own (an assignment to `__proto__` would set the prototype); the copies of `clone` are made the same way. The property named null
  has its own field, `nullNamedProperty`, read and written for a null name, listed first by `getPropertyNames` (a HashMap's order)
  and copied by `clone` with the other own fields; it is `undefined` when there is no such property.
- What the recorders send: unchanged for every property with a name. A property named null, which before went in the properties
  as the key "null", now goes as the field `nullNamedProperty` of the object (the incremental recorder copies every own field that is
  not transient, `IncrementalHomeRecorder.js:722-734`; an undefined field is left out of the JSON), a field the server's
  `HomeObject` does not have. Kept so deliberately: JSON keys are strings, so no form of the recorder's output can carry Java's null
  key, and sending it as "null" is the confusion this defect removes (the server would read it back as the property "null"); no
  live code sets a property named null. `HomeRecorder.searchContents` walks the field like the others when it holds a content. A
  content stored under the name `__proto__` (impossible before the fix) would be replaced by `searchContents` with an assignment,
  which sets the map's prototype: an edge left as it is (page code).
- Proof: the two `(defect 32)` tests of `tests/unit/core/model/HomeObject.test.mjs` (the values printed by OpenJDK 21 running
  `HomeObject.java` of bb90e71), red before the change; `tests/unit/core/IncrementalHomeRecorder.test.mjs` runs the shipped recorder
  on a home object's content property (its `_type` written) and on a property named null (the field above). Golden files unchanged.

### The PropertyChangeSupport bridge's listener registry (2026-11-25, model refactor plan 2; defect 33)

- Java: `java.beans.PropertyChangeSupport` (OpenJDK 8, which `src/core.js` says it translates, core.js:26):
  `addPropertyChangeListener(String, listener)` and `removePropertyChangeListener(String, listener)` return at once when the property
  name is null; any other string, the empty one included, is a name; a removal takes away one registration of the listener
  (`ChangeListenerMap.remove` removes the first equal element, then breaks), so a listener added twice is told once after one removal.
  `HomeObject`'s listener methods (upstream's `@Replace`, adapter :705-729) hand their arguments to it, as do the controllers and
  the page's `UserPreferences`.
- Before: `sh3djs/src/core.js` (hand-written, upstream's) removed every registration of the listener with that name; a null (or
  empty) name added the listener for every property, and a removal with a null name removed the listener added for every property.
- After: a null name adds and removes nothing; the empty name is kept as a name; a removal takes away the first registration of the
  listener with that name only. Calls with one argument are unchanged.
- Reach: no live call passes a null or empty property name (the names are string literals or `ev.getPropertyName()` of an event
  that has one); a listener a live call adds twice to one object, if any, now stays after one removal, as in Java.
- Proof: `tests/unit/core/PropertyChangeSupport.test.mjs` (four tests) and the two `(defect 33)` tests of
  `tests/unit/core/model/HomeObject.test.mjs` (Review Focus 3 and 4 of plan 2), all red before the change (the scenarios printed by
  OpenJDK 21). Golden files unchanged.

### HomeObject.setProperty's message named the source text of a constructor (2026-11-25, model refactor plan 2; defect 34)

- Java: `HomeObject.java:236-240`, `"Property value can be only a string or a content, not an instance of " + value.getClass()`,
  `Class.toString()` giving "class " and the class name (OpenJDK 21 prints `... not an instance of class
  com.eteks.sweethome3d.model.Check$Obj` for a HomeObject subclass).
- Before: `... + value.constructor`, the source text of the value's constructor function (`function Label(id, text, x, y) { ...`
  and its whole body), or `function Number() { [native code] }`.
- After: "class " and the Java name of a class of the core (its `__class`, `com.eteks.sweethome3d.model.Label`); a JavaScript value,
  which has no Java class, is named by its constructor's name (`Number`, `Object`), an object without a constructor
  `java.lang.Object`.
- Proof: the `(defect 34)` test of `tests/unit/core/model/HomeObject.test.mjs`, red before the change. No live caller passes such a
  value (`HomeXMLHandler` and `HomeFurnitureController` pass strings and contents).

### The PropertyChangeSupport bridge fired on `!=` (2026-11-25, model refactor plan 2; defect 35)

- Java: `java.beans.PropertyChangeSupport` (OpenJDK 21), `firePropertyChange(String, Object, Object)` and
  `firePropertyChange(PropertyChangeEvent)`: an event is fired `if (oldValue == null || newValue == null ||
  !oldValue.equals(newValue))`. The `int` and `boolean` overloads box their values and call the `Object` one (the same call in
  JavaScript); the bridge has no `fireIndexedPropertyChange`, which nothing calls. Every model class's events go through it.
- Before: `sh3djs/src/core.js` (hand-written, upstream's) fired `if (oldValue != newValue)`: two nulls (or null and undefined) were
  silent where Java fires; two equal objects that are not the same (two `URLContent`s of one URL, two equal `TextStyle`s) fired where
  Java is silent; `NaN` and `NaN` fired, `0` and `-0` were silent, `1` and `"1"` were silent.
- After: fires unless both values are non-null (neither `null` nor `undefined`, JavaScript's two forms of Java's null) and
  `PropertyChangeSupport.javaEquals(oldValue, newValue)` (since the audit pass `Objects.equals`, ruling AP-T5-2): an object with an `equals` method is asked; any other object, a function
  included, is compared by identity (`Object.equals`); a string or a boolean by value; a number with `Object.is`.
- Numbers: the bridge cannot know which boxed class a number stands for, so it compares as `Double.equals` and `Float.equals` do,
  which agree on every value a JavaScript number holds (`doubleToLongBits` / `floatToIntBits`: `NaN` equals `NaN`, `0` and `-0`
  differ), and `Object.is` is exactly that. Chosen because the model's numeric properties are mostly `float` (coordinates, angles,
  sizes); for an `Integer` or `Long` property it is `Integer.equals` / `Long.equals` on every value but `-0`, which Java's integers
  cannot hold and a JavaScript computation can (`Math.round(-0.4)`): an int property moved from `0` to `-0` fires where Java's would
  not. A number and a string, or two numbers Java would box into different classes (`Integer` 1, `Float` 1), compare as the
  numbers they hold: Java's `Integer.equals(Float)` is false, here `1` and `1` are equal (a JavaScript number has no class).
- Arrays: a JS array stands for both a Java array (compared by identity) and a `java.util.List` (`List.equals` compares elements); the
  bridge compares arrays by identity. `Home`'s list setters compare with `equals` before firing (`Home.java:1641`, `:1669` at
  bb90e71); `HomeEnvironment.setVideoCameraPath` did not, and was fixed in the model (defect 64).
- Reach: a setter that fires only after its own `!=` or `!==` guard (most of the model) fires as before, except for an equal object
  that is not the same one, now silent as in Java. The unguarded fires now fire on null to null, as Java's do:
  `UserPreferences.resetIgnoredActionTips` (`UserPreferences.js:965`, `firePropertyChange("IGNORED_ACTION_TIP", null, null)`, which
  before was never delivered), and the `scene3d.js` setters (`Appearance3D.set*`, `Light3D.setColor`) when an unset value is set to
  null again; their only listener (`HTMLCanvas3D.js:562`) just reassigns the geometry's field. No existing unit, golden or e2e test
  changed outcome.
- Proof: the three `(defect 35)` tests of `tests/unit/core/PropertyChangeSupport.test.mjs`, red before the change (each value printed
  by OpenJDK 21 running the same scenario: `null,null fires`, `URL equal silent`, `Float NaN,NaN silent`, `Float 0,-0 fires`,
  `Integer 1,String 1 fires`, `TRUE,TRUE silent`, `int/boolean overloads [1->2, true->false]`; `undefined` is checked as null; an
  asymmetric `equals` shows the old value's method is asked, `Yes(old),No(new) silent`, `No(old),Yes(new) fires`). Golden files
  unchanged.

### The PropertyChangeSupport bridge's order of listeners (2026-11-25, model refactor plan 2; defect 36)

- Java: `PropertyChangeSupport.firePropertyChange(PropertyChangeEvent)` (OpenJDK 21) reads `common = this.map.get(null)` (the
  listeners added with no property name) and `named = name != null ? this.map.get(name) : null`, then `fire(common, event);
  fire(named, event);`: the listeners of every property first, then those of the event's name, each list in the order of addition.
- Before: the bridge walked its one list of registrations in the order they were added, named and unnamed mixed.
- After: the bridge tells the unnamed listeners, then the listeners of the event's name (none for a null name), each in the order of
  addition.
- Proof: the `(defect 36)` test of `tests/unit/core/PropertyChangeSupport.test.mjs`, red before the change (printed by OpenJDK 21:
  `order [unnamed, unnamed2, named, named2]`, `order Y [unnamed, unnamed2]`, `order null name [unnamed, unnamed2]`). No existing unit,
  golden or e2e test changed outcome. Commit 94a9556.

### The PropertyChangeSupport bridge walked its live list during an event (2026-11-25, model refactor plan 2; defect 37)

- Java: `PropertyChangeSupport.firePropertyChange(PropertyChangeEvent)` (OpenJDK 21) reads both arrays (`common`, `named`) from
  `ChangeListenerMap.get` before telling any listener. `get` returns the stored array, but `ChangeListenerMap.add` and `remove` never
  change an array in place: each stores a new one (copy on write). So the listeners told are those registered when the event was
  fired: one removed during the event is still told it, one added during it is told from the next event.
- Before: `sh3djs/src/core.js` walked its live registration list with an index: a listener that removed itself and the next one
  during the event made the bridge skip that next one (the list shifted under the index), and a listener added during the event for
  its name was told the same event.
- After: the bridge copies the unnamed and the named listeners into two new arrays before telling any (the same change as defect 36,
  commit 94a9556); a removal or an addition during the event changes only the registration list.
- Proof: the `(defect 37)` test of `tests/unit/core/PropertyChangeSupport.test.mjs`, red before 94a9556 (printed by OpenJDK 21: the
  first unnamed listener removes itself and the second and adds a named one during the event, `snapshot [first, second]`, then the
  next event `[late]`). No existing unit, golden or e2e test changed outcome.

### Camera.setLens(null) fired and stored no lens name (2026-11-25, model refactor plan 2; defect 38)

- Java: `Camera.setLens(Lens)` (`Camera.java:317-324`): when `lens != this.lens`, it stores the lens, then `this.lensName =
  this.lens.name()`, which throws a `NullPointerException` for a null lens (OpenJDK 21: `Cannot invoke
  "com.eteks.sweethome3d.model.Camera$Lens.name()" because "this.lens" is null`): the lens is null afterwards, the lens name (what a
  saved home keeps, `:57-59`) is the old one, and no `LENS` event is fired.
- Before: `Camera.Lens[null]` is `undefined`, so the TypeScript stored the null lens and an undefined lens name and fired `LENS`.
- After: the lens is stored, then a null lens throws that `TypeError` (`docs/TESTING.md`, "Java exceptions in the core") before the lens
  name and the event. A null lens set again is still silent (`null != null` is false).
- Reach: every caller passes a lens read from a camera or an enum (`HomeController3D.ts`, `PhotoController.ts`, `HomeXMLHandler.ts`,
  whose `enumValueOf` throws on an unknown name before); none passes null. No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 38)` test of `tests/unit/core/model/Camera.test.mjs`, red before the change (printed by OpenJDK 21).

### Camera.convertTimeToTimeZone moved the month on the 29th to the 31st (2026-11-25, model refactor plan 2; defect 39)

- Java: `Camera.convertTimeToTimeZone(long, String)` (`Camera.java:291-302`) sets the year, month, day, hour, minute, second and
  millisecond of a new calendar (made today) with `Calendar.set`, which only records each field; `getTimeInMillis` then computes the time
  from all of them, so today's date never moves another field (OpenJDK 21: `convertTimeToTimeZone(1581323415250, "UTC")`, February 10,
  2020, is 1581323415250 whatever the day).
- Before: the conversion set them one by one on a JavaScript `Date` of today: on January 31, `setFullYear(2020)` then `setMonth(1)`
  made February 31, that is March 2, and `setDate(10)` March 10.
- After: `setFullYear(year, month, day)`, then `setHours(hour, minute, second, millisecond)`, as `Calendar` computes them at once. The
  zone stayed the browser's (the adapter's rule) until defect 47.
- Reach: no caller in the tree (the method is kept: a public Java shape). No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 39)` test of `tests/unit/core/model/Camera.test.mjs`, red before the change, which runs the conversion on January
  31 with the `clock` stub of `tests/unit/support/browser-stubs.mjs` (printed by OpenJDK 21: 1581323415250 and 1617667199999 unchanged).

### HomeTexture.hashCode was not Java's int (2026-11-26, model refactor plan 2; defect 40)

- Java: `HomeTexture.java:275-284`, `this.name.hashCode()` when there is a name, plus `this.image.hashCode()` when there is an image,
  plus `Float.floatToIntBits` of the width, the height, the two offsets, the angle and the scale, in Java's `int` arithmetic (every
  sum wraps at 32 bits). `Float.floatToIntBits` is signed (a NaN as `0x7fc00000`).
- Before: JSweet's inline `floatToIntBits` read the bits through a `Uint32Array` (unsigned) and the sum was a JavaScript number, never
  wrapped: a texture named `Wood`, 30 x 40, of an image whose hash is 5, gave 3283696338 where Java gives -1011270958 (the same
  modulo 2^32). Live callers: `Baseboard.hashCode` (whose own sum wraps, so its value was already Java's) and the top view icon keys
  of `PlanComponent.js:6655`, which add `37 * piece.getTexture().hashCode()` and compare keys by hash then `equals`
  (`CoreTools.getFromMap`): equal textures hashed equal before and after, so the same icons are found. Found by the model refactor's
  stage 1 (the first test of `hashCode` with values from the Java), with the Baseboard hash test of a real `HomeTexture` that plan 1
  carried (docs/REFACTOR.md).
- After: the shared `Float.floatToIntBits` and `JavaString.hashCode` bridges of `src/core.js` (the name's hash was already Java's, through
  JSweet's generic helper), the whole sum wrapped with `| 0` (exact before the wrap: eight ints sum below 2^53).
- Proof: the `(defect 40)` tests of `tests/unit/core/model/HomeTexture.test.mjs` and `Baseboard.test.mjs`, red before the fix
  (`3283696338 is not a Java int`): names (accented, empty, none), images of given hash codes (Integer.MAX_VALUE included), negative,
  NaN, -0, non-float and large values, and baseboards of those textures, each expected value printed by `HomeTexture.java`,
  `CatalogTexture.java` and `Baseboard.java` at bb90e71 compiled and run with OpenJDK 21. Golden files unchanged.

### HomeMaterial.hashCode was not Java's int (2026-11-26, model refactor plan 2; defect 41)

- Java: `HomeMaterial.java:131-150`, the sum of `hashCode()` of each value that is not null: `String.hashCode()` of the name and of the key,
  `Integer.hashCode()` of the color (the value itself), `HomeTexture.hashCode()` of the texture and `Float.hashCode()` of the shininess
  (`Float.floatToIntBits`), in Java's `int` arithmetic.
- Before: JSweet's generic helper hashed the decimal text of the color and of the shininess (a number has no `hashCode()`: the
  shininess 0.5 was hashed as `"0.5"`), and `hashCode +=` never wrapped: `("Frame", 0xFF112233, texture, 0.5f)` gave 4508746986, Java
  98178642. Live caller: the top view icon keys of `PlanComponent.js:6688`, which add `37 * material.hashCode()` and compare keys by
  hash then `equals`: equal materials hashed equal before and after. Found by the model refactor's stage 1 (the first test of
  `hashCode` with values from the Java).
- After: the `JavaString.hashCode` bridge for the name and the key, the color added as its value, `texture.hashCode()`, the shininess's
  `Float.floatToIntBits`, each sum wrapped with `| 0`.
- Proof: the `(defect 41)` test of `tests/unit/core/model/HomeMaterial.test.mjs`, red before the fix (`4508746986 is not a Java int`):
  every value alone and together, colors -1 and Integer.MAX_VALUE, NaN, -0 and large shininess, sums that wrap, textures of known
  hash codes, each expected value printed by `HomeMaterial.java` and `HomeTexture.java` at bb90e71 compiled and run with OpenJDK 21.
  Golden files unchanged.

### HomeMaterial.equals compared the shininess with === (2026-11-26, model refactor plan 2; defect 42)

- Java: `HomeMaterial.java:121-122`, `material.shininess == this.shininess || (material.shininess != null &&
  material.shininess.equals(this.shininess))` on `Float` objects: the first test is identity, `Float.equals` compares
  `Float.floatToIntBits`, so a NaN shininess equals a NaN shininess and 0 differs from -0 (OpenJDK 21: true, false, false).
- Before: both tests were `===` on numbers: NaN never equal to NaN, 0 equal to -0.
- After: null against null, else the float bits of the two values through the `Float.floatToIntBits` bridge (Java's identity test only
  ever holds for values whose bits are equal).
- Reach: `HomeFurnitureController.ts:718` and `ModelMaterialsController.ts:262` compare material arrays with `equals`, and the top view
  icon keys of `PlanComponent.js:6745`. Materials compare otherwise when their shininess is NaN or a signed zero, and when the two
  values are JavaScript numbers that differ but round to the same float (0.1 and 0.1 + 1e-12): `===` kept those apart, the float bits
  take them as equal, as Java does, where both are one float value (OpenJDK 21: `(float) 0.1` and `(float) (0.1 + 1e-12)` give
  `equals` true). The page writes `shininess / 128` (`ModelMaterialsComponent.js:791`) and reads `parseOptionalFloat`, both doubles.
  No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 42)` test of `tests/unit/core/model/HomeMaterial.test.mjs`, red before the fix (printed by OpenJDK 21).

### ObjectProperty.fromDescription took an unknown type (2026-11-26, model refactor plan 2; defect 43)

- Java: `ObjectProperty.java:130`, `type = ObjectProperty.Type.valueOf(attributes [0])`: `Enum.valueOf` throws
  `IllegalArgumentException("No enum constant com.eteks.sweethome3d.model.ObjectProperty.Type.<name>")` for any text that is not
  the name of a constant (lower case, an ordinal, an empty word: OpenJDK 21).
- Before: `ObjectProperty.Type[attributes[0]]` read the enum object: an unknown name gave `undefined`, `0` gave the string `"ANY"`
  (TypeScript's reverse entry) and `toString` or `constructor` a function of `Object.prototype`, none of which the constructor's
  dispatcher accepted, so the call threw `Error('invalid overload')`, not Java's exception (once the dispatcher goes at stage 2, the
  values would have been stored). Listed under "Findings left unfixed" by plan 1.
- After: only an own key of `ObjectProperty.Type` whose value is a number is a constant (as `HomeXMLHandler.enumValueOf` reads one);
  anything else throws the `IllegalArgumentException` bridge with Java's message.
- Reach: `fromDescription` has no caller in the core or the page (`DefaultFurnitureCatalog.js:210` reads catalogue types itself and
  ignores an unknown one). No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 43)` test of `tests/unit/core/model/ObjectProperty.test.mjs`, red before the fix (printed by OpenJDK 21).

### ObjectProperty.fromDescription trimmed as JavaScript does (2026-11-26, model refactor plan 2; defect 44)

- Java: `ObjectProperty.java:119` (the name) and `:128` (the attributes) call `String.trim()`, which removes the characters up to
  U+0020 at both ends and only those.
- Before: JavaScript's `trim` removes white space and line terminators (U+00A0, U+2003, U+3000, U+FEFF...) and keeps the control
  characters U+0000-U+0008 and U+000E-U+001F: `"\u00a0name:PRICE"` gave the name `name` (Java: `\u00a0name`), `"name: \u0001PRICE"`
  an unknown type (Java: `PRICE`).
- After: a private static `ObjectProperty.trim` does what `String.trim` does. It is the only Java `trim` of this file; when another
  rewritten file needs it, it becomes a bridge of `sh3djs/src/core.js` (Conventions block, shared bridges).
- Reach: as defect 43 (no caller). No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 44)` test of `tests/unit/core/model/ObjectProperty.test.mjs`, red before the fix (printed by OpenJDK 21).

### ObjectProperty.fromDescription read an empty attribute value (2026-11-26, model refactor plan 2; defect 45)

- Java: `ObjectProperty.java:133`, `:135`, `:137` read each flag with `attributes [i].substring("displayable=".length() + 1)` (one
  character after the `=`, upstream's own offset, kept): on the word `displayable=` alone that is past the end, and
  `String.substring(int)` throws `StringIndexOutOfBoundsException` (OpenJDK 21: `Range [13, 12) out of bounds for length 12`; `[12, 11)`
  for `modifiable=` and `exportable=`).
- Before: JavaScript's `substring` returned `""` and the flag became false.
- After: a private static `ObjectProperty.substring` throws an `Error` whose `__classes` name `java.lang.StringIndexOutOfBoundsException`
  and its superclasses, with Java's message (docs/TESTING.md, "Java exceptions in the core"), else returns JavaScript's `substring`.
  Since the io wave's Task 2 (review fix round) the check is the `JavaString.substring` bridge of `sh3djs/src/core.js`, shared with
  `XMLWriter`.
- Reach: as defect 43 (no caller). No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 45)` test of `tests/unit/core/model/ObjectProperty.test.mjs`, red before the fix (printed by OpenJDK 21). With
  it plan 2's 15 numbers (31-45) are used; the mismatches found after them are under "Findings left unfixed".

**Note, not a defect (`HomePrint`'s printed levels, plan 2, Task 8).** Java keeps `Collections.unmodifiableList(printedLevels)`
(`HomePrint.java:100-102`), a read-only view of the caller's own list, and `getPrintedLevels()` returns that view
(`HomePrint.java:176-178`). The JS edition differs both ways. The constructor copies the caller's array (`HomePrint.ts:98`,
`slice(0)`), so a later change to it, which Java's view would show, is not seen. `getPrintedLevels()` returns the stored array
(`HomePrint.ts:151-153`), so a caller could write into the print's list, where Java's view throws `UnsupportedOperationException`.
No caller sees either difference: `Home.ts:930` and `:2236` copy the returned list with `slice(0)` before changing the copy, which
they then pass to a new `HomePrint` and leave alone; `HomeXMLExporter.ts:860` only reads it; `HomeXMLHandler.ts:886` passes a list
built a few lines before (`:866`) and never touched afterwards. Nothing in `sh3djs/src/*.js` calls `getPrintedLevels` or
`new HomePrint`. JSweet represents a Java `List` as a JS array, as for defect 29's note.

### A new camera's time was noon of the browser's zone (2026-11-26, model refactor plan 3; defect 46)

- Java: `Camera.midday()` (`Camera.java:107-114`), the time of every camera made without one (`Camera(6 floats)`,
  `Camera(String, 6 floats)`, the `ObserverCamera` constructors that call them): a `GregorianCalendar` of the zone `UTC` at the
  current time, set to 12:00:00.000, that is noon UTC of the current UTC date, whatever the machine's zone (OpenJDK 21, its own zone
  Pacific/Kiritimati or UTC: at 2026-07-15T11:00Z, 2026-07-15T12:00Z).
- Before: upstream's adapter writes every `new GregorianCalendar(...)` as a `Date` of the browser's zone
  (`SweetHome3DJSweetAdapter.java:342-356`, "a hack until we have actual locale support"), so `midday` was `setHours(12, 0, 0, 0)` on
  today in the browser's zone: at UTC+14 and 2026-07-15T11:00Z, July 16 12:00 at UTC+14, 2026-07-15T22:00Z. Kept under ruling PF-12
  as the adapter's choice; the user's answer U-2 (2026-11-26) reversed it: camera time is a UI time and must not depend on the
  browser's zone.
- After: noon of the current UTC date through the zone bridge of `sh3djs/src/core.js` (`TimeZone.getTimeZone("UTC").computeTime`,
  below), from the UTC fields of the current time.
- Reach: every camera the page creates (`Home.ts:694-695`, `HomeXMLHandler.ts:1148-1150` for a saved camera, `HomeComponent3D.js:905-995`
  for the view's interpolated cameras) takes that time; `HomeXMLExporter.ts:958` writes it into every saved home,
  `HomeXMLHandler.ts:1174-1177` reads it back and `HomeController3D.ts:179` compares stored cameras by it. A home saved by the page in
  a zone other than UTC carried its zone's noon as camera time, which desktop Sweet Home 3D reads as that instant (shifted by the zone's
  offset from its own UTC noon); it now carries UTC noon, as desktop's. Homes already saved keep their stored time. Golden files
  unchanged (`npm test` runs with `TZ=UTC`, where both agree).
- Proof: the `(defect 46)` test of `tests/unit/core/model/Camera.test.mjs`, red before the change when the process zone is
  Pacific/Kiritimati (1784152800000 where Java gives 1784116800000), run in the zones UTC and Pacific/Kiritimati
  (`tests/unit/support/process-zone.mjs`) with the `clock` stub at three instants (printed by OpenJDK 21).

### Camera.convertTimeToTimeZone ignored its zone (2026-11-26, model refactor plan 3; defect 47)

- Java: `Camera.convertTimeToTimeZone(long, String)` (`Camera.java:291-302`) reads the year, month, day, hour, minute, second and
  millisecond of the time in a calendar of the zone `UTC` and sets them in a calendar of `TimeZone.getTimeZone(timeZone)`: an unknown
  id is GMT, a custom `GMT+2` id its fixed offset; a lenient `GregorianCalendar` reads a wall time a daylight saving change skips with
  the offset before the change (it moves forward by the gap) and one it repeats with the offset after it (the later instant); a null
  zone throws `NullPointerException` (`Cannot invoke "String.length()" because "id" is null`). OpenJDK 21:
  `convertTimeToTimeZone(1581323415250, "Europe/Paris")` is 1581319815250; in Europe/Madrid 2026-03-29 02:30 gives 01:30Z (03:30 CEST)
  and 2026-10-25 02:30 gives 01:30Z (CET).
- Before: under the adapter's rule both calendars were `Date`s of the browser's zone: the fields were read and set in that zone and the
  zone argument was never read, so the time came back unchanged (a null zone included), whatever the zone; defect 39 had only fixed the
  order of the fields.
- After: the UTC fields of the time (`getUTC*`), then `TimeZone.getTimeZone(timeZone).computeTime(...)` of the zone bridge (below). The
  null zone's exception comes from the bridge, as Java's from `TimeZone.getTimeZone`: one mismatch, the zone never read.
- Reach: no caller in the tree (a public Java shape, kept). No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 47)` tests of `tests/unit/core/model/Camera.test.mjs`, red before the change (in both process zones): Europe/Madrid
  in summer and winter and across the gap and the overlap of 2026, Europe/Paris, America/New_York (gap and overlap), Asia/Kolkata,
  Pacific/Chatham (+12:45/+13:45, gap and overlap), an unknown id, `GMT+02:00`, `GMT+2`, `GMT-12:30`, `UTC` and null (printed by
  OpenJDK 21 running `Camera.java:291-302` verbatim).

**The zone bridge (plan 3, Task 1; ruling P3-B of `docs/REFACTOR.md`).** `TimeZone` of `sh3djs/src/core.js` (declared in
`sh3djs/src/core/types/sweethome3djs.d.ts`) reproduces `java.util.TimeZone` and the wall time computation of a lenient
`GregorianCalendar` on the browser's zone data (`Intl.DateTimeFormat`, ICU), never the browser's own zone: `getTimeZone(id)`,
`getID()`, `getOffset(long)` and `computeTime(year, month, day, hour, minute, second, millisecond)`. Tested in
`tests/unit/core/TimeZone.test.mjs` against OpenJDK 21. Ids are resolved as OpenJDK 21 resolves them: `UTC` and `GMT` are fixed
offsets (they never ask `Intl`, so a new camera's time does not depend on it); a custom `GMT±h[h][[:]mm[:ss]]` id is normalised as
`parseCustomTimeZone` and `ZoneInfoFile.toCustomID` do; an id is known only when it is one of the 632 ids of OpenJDK 21.0.13's
`TimeZone.getAvailableIDs()` (tzdb 2026e; every id of its `ZoneInfoFile`, aliases and old three-letter ids included), in Java's own
spelling and case, kept as given (`TimeZone.JAVA_IDS`); anything else is `GMT`. The browser's zone data reads ids in any case and
knows ids Java does not (`US/Pacific-New`, removed from tzdb in 2020), which the list keeps out: `utc`, `Utc`, `etc/utc`,
`asia/kolkata`, `us/pacific` and `US/Pacific-New` are `GMT`, as in Java. **Limits**: the id list is that JDK's (a later JDK may know
other ids; a browser whose zone data lacks one of them reads it as `GMT`, none in Node 24.16), and Java reads its own tzdb, the browser
ICU's, which can differ, mostly for historical dates (the tests use dates from 1940 on). Measured 2026-11-26 (Node 24.16.0 against
OpenJDK 21.0.13, all 632 ids): every id is kept, and the offsets at five instants and every wall time around each change of 2000, 2026
and 2040 (every 15 minutes, 3 hours either side; 38,060 values) agree, except Africa/Casablanca and Africa/El_Aaiun in 2040 (Java's
tzdb stops their changes before then, ICU does not: 36 values).

**Note, not a defect (the compass's default zone, the user's answer U-2).** Java's `Compass` takes `TimeZone.getDefault().getID()`,
the machine's zone (`Compass.java:88`), and upstream's adapter writes it as `"UTC"` (`Compass.DEFAULT_TIME_ZONE` since plan 3,
Task 6). It stays `"UTC"`: the machine's zone is the system dependence U-2 rules out, and a home saved with a compass keeps the zone it
was given. A new compass therefore always sits at Greenwich, the table's `"UTC"` point (`Compass.java:1024`).

### A furniture listener object could not be removed from FurnitureCatalog (2026-11-26, model refactor plan 3; defect 48)

- Java: `FurnitureCatalog.java:60-69` hands the listener to `CollectionChangeSupport` (`CollectionChangeSupport.java:47-57`), whose list
  removes the first occurrence of the same object and ignores a listener it does not hold; each held occurrence gets every event.
- Before: JSweet's wrapper made a new closure for a listener object at each `addFurnitureListener` and `removeFurnitureListener` call, as
  `TexturesCatalog`'s did before defect 28: the closure removed was never the one added, so a removed listener object kept receiving
  events (an object added twice and removed once was told twice). Live callers pass functions, never wrapped
  (`FurnitureCatalogListPanel.js:206`, `HomePane.js:1924`, `:1950`, `:2879`, `FurnitureCatalogController.ts:177`, `:191`, `:239`), or
  wrap an object into a function at the call site and never remove it (`HomeController.ts:561`, `FurnitureCatalogController.ts:60`,
  `:84`; their weak-reference self-removals, `HomeController.ts:2458` and `FurnitureCatalogController.ts:273`, never run in the JS
  edition): the page behaves the same. Found by the model refactor's stage 1.
- After: the listener goes to `CollectionChangeSupport` as it is, which holds one function per listener object while it is added
  (plan 2, Task 2); null is kept as Java keeps it.
- Proof: the `(defect 48)` tests of `tests/unit/core/model/FurnitureCatalog.test.mjs`, one through the page's `DefaultFurnitureCatalog`
  (Review Focus 2), red before the fix (`4 !== 3`, the removed object still told). Golden files unchanged.

### A homes listener object could not be removed from HomeApplication (2026-11-26, model refactor plan 3; defect 49)

- Java: `HomeApplication.java:38-47`, the same `CollectionChangeSupport` registration as defect 48.
- Before: the same JSweet wrapper in `addHomesListener` and `removeHomesListener`. Live callers pass functions
  (`SweetHome3DJSApplication.js:587`, `:769`, `:782`, `:840`): the page behaves the same. Found by the model refactor's stage 1.
- After: as defect 48.
- Proof: the `(defect 49)` tests of `tests/unit/core/model/HomeApplication.test.mjs`, one through the page's `SweetHome3DJSApplication`
  (Review Focus 2), red before the fix (`4 !== 3`). Golden files unchanged.

### FurnitureCatalog.getCategory(int) returned undefined out of range (2026-11-26, model refactor plan 3; defect 50)

- Java: `FurnitureCatalog.java:53-55` returns `categories.get(index)` of an `ArrayList`, which throws an `IndexOutOfBoundsException` for
  an index below 0 or not below the size (printed by OpenJDK 21: `Index 1 out of bounds for length 1`).
- Before: JSweet's `/* get */categories[index]` returned `undefined`. Live callers (`UserPreferences.js:1668`, `:1684`) loop within the
  size: the page behaves the same. Found by the model refactor's stage 1.
- After: `categories[Objects.checkIndex(index, categories.length)]`, the bridge of defect 29.
- Proof: the `(defect 50)` test of `tests/unit/core/model/FurnitureCatalog.test.mjs`, red before the fix (`Missing expected exception`).
  The note after defect 29 (a copy where Java returns a read-only view) holds for `getCategories()` and `getFurniture()` too.

### FurnitureCategory.getPieceOfFurniture(int) returned undefined out of range (2026-11-26, model refactor plan 3; defect 51)

- Java: `FurnitureCategory.java:71-73`, `furniture.get(index)`, as defect 50 (printed by OpenJDK 21: `Index 5 out of bounds for length 1`).
- Before: `/* get */furniture[index]`, `undefined`. Live callers (`UserPreferences.js:1670`, `:1686`) loop within the size. Found by the
  model refactor's stage 1.
- After: `furniture[Objects.checkIndex(index, furniture.length)]`.
- Proof: the `(defect 51)` test of `tests/unit/core/model/FurnitureCatalog.test.mjs`, red before the fix (`Missing expected exception`).

### FurnitureCatalog.delete removed the emptied category by identity (2026-11-26, model refactor plan 3; defect 52)

- Java: `FurnitureCatalog.java:111-115`, once the piece's category is empty, `categories.remove(category)`: `ArrayList.remove(Object)`
  takes out the first element equal to it, and `FurnitureCategory.equals` (`FurnitureCategory.java:115-119`) compares the names
  through the default collator. Printed by OpenJDK 21: `owner.add(Kitchen, oak); other.add(Kitchen, elm); other.delete(oak)` leaves
  `other` without categories (its own `Kitchen`, still holding `elm`, is the one removed).
- Before: JSweet's `remove` helper looked the category up with `indexOf`, the identity, so `other` kept its `Kitchen` (as
  `TexturesCatalog` before defect 30). The two differ only for a piece deleted through a catalog that is not its own: no live caller
  does that (`UserPreferences.js:1672` and `FurnitureCatalogController.ts:225` delete through the piece's own catalog). Found by the
  model refactor's stage 1.
- After: the first category `equals` to the emptied one is removed.
- Proof: the `(defect 52)` test of `tests/unit/core/model/FurnitureCatalog.test.mjs`, red before the fix (`1 !== 0`).

### FurnitureCatalog.getPieceOfFurnitureWithId(null) returned a piece (2026-11-26, model refactor plan 3; defect 53)

- Java: `FurnitureCatalog.java:129-138` compares `id.equals(piece.getId())` for each piece: a null id throws a `NullPointerException` at
  the first piece, whatever its id (printed by OpenJDK 21); an empty catalog compares nothing and returns null.
- Before: `id === piece.getId()` returned the first piece without id, or null when every piece has one. The one live caller,
  `HomeFurnitureController.ts:777`, passes a catalog id it has checked is not null (as `HomeFurnitureController.java:663-664`): the page
  behaves the same. Found by the model refactor's stage 1.
- After: a null id throws `TypeError('Cannot invoke "String.equals(Object)" because "id" is null')` at the first piece, as
  `PatternsCatalog.getPattern` (defect 27).
- Proof: the `(defect 53)` test of `tests/unit/core/model/FurnitureCatalog.test.mjs`, red before the fix (`Missing expected exception`).

### ObjectProperty.getDisplayedName upper-cased the first character to several (2026-11-26, model refactor plan 3; defect 54)

- Java: `ObjectProperty.java:190`, `Character.toUpperCase(displayedName.charAt(0))`: the simple case mapping of one UTF-16 code unit
  (UnicodeData.txt), always one character. A character whose full upper case has several characters keeps itself (`ß`, `ŉ`, the
  ligature `ﬁ`), except the Greek small letters with ypogegrammeni, which become their titlecase letter (U+1F80-1F87 to U+1F88-1F8F,
  likewise U+1F90-1F97, U+1FA0-1FA7, and U+1FB3, U+1FC3, U+1FF3 to U+1FBC, U+1FCC, U+1FFC).
- Before: `String.toUpperCase`, the full mapping (SpecialCasing.txt): the name `ßeta` gave `SSeta` (Java: `ßeta`), `\u1fb3x` gave
  `ΑΙx` (Java: `\u1fbcx`), `\u0149a` and `\ufb01ne` gave `ʼNa` and `FIne` (Java: unchanged). Listed under "Findings left unfixed"
  by plan 2 (its cap).
- After: a private static `ObjectProperty.toUpperCase` takes JavaScript's upper case when it is one character, else the character
  itself or, for the 27 Greek letters above, their titlecase letter. Checked against every UTF-16 code unit printed by OpenJDK 21:
  equal but for 8 characters whose case pairs Unicode added after version 15.0, which Java 21 implements (U+019B, U+0264, U+1C8A,
  U+A7CD, U+A7CF, U+A7D3, U+A7D5, U+A7DB: Node 24's ICU, Unicode 17, upper-cases them, Java 21 does not). Like the zone data of
  "The zone bridge", that is the browser's Unicode data, not code: no table pins Java 21's version. The lower case of the name
  (`toLowerCase`, `ObjectProperty.java:189`) differs from Java 21's only for the same kind of characters (8 found). Java's
  `toLowerCase()` also follows the machine's default locale (under a Turkish one, `I` becomes the dotless `ı`); the JS gives Java's
  result under a root or non-Turkish locale, which is not a defect: the page has no Java default locale (U-2's reasoning; the
  controller's ruling, `docs/REFACTOR.md`, "Rulings of plan 3").
- Reach: `getDisplayedName` has no caller in the core or the page. No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 54)` test of `tests/unit/core/model/ObjectProperty.test.mjs`, red before the fix (`'SSeta'` for `'ßeta'`;
  printed by OpenJDK 21).

### ObjectProperty.getDisplayedName of an empty name returned "" (2026-11-26, model refactor plan 3; defect 55)

- Java: `ObjectProperty.java:190`, `"".charAt(0)` throws `StringIndexOutOfBoundsException` (OpenJDK 21: `Index 0 out of bounds for
  length 0`), for `new ObjectProperty("")` and the empty names `fromDescription` reads from `" "` or `" :PRICE"` (`:119`).
- Before: JavaScript's `charAt(0)` returned `""`, and so did the method. Listed under "Findings left unfixed" by plan 2.
- After: a private static `ObjectProperty.charAt` throws the `Error` whose `__classes` name `java.lang.StringIndexOutOfBoundsException`
  and its superclasses, as `ObjectProperty.substring` does (defect 45; docs/TESTING.md, "Java exceptions in the core"). Since the io
  wave's Task 2 (review fix round) it is the `JavaString.charAt` bridge of `sh3djs/src/core.js`.
- Reach: as defect 54 (no caller).
- Proof: the `(defect 55)` test of `tests/unit/core/model/ObjectProperty.test.mjs`, red before the fix (`Missing expected exception`).

### ObjectProperty.equals compared a null name (2026-11-26, model refactor plan 3; defect 56)

- Java: `ObjectProperty.java:205`, `this.name.equals(((ObjectProperty)obj).name)`: a property without name compared with another
  `ObjectProperty` (not itself) throws a `NullPointerException` (OpenJDK 21: `Cannot invoke "String.equals(Object)" because
  "this.name" is null`); with itself it is true (`:202`), with null or an object of another class false (`:204`).
- Before: `===` gave true for two properties without name and false for a property without name and a named one. Listed under
  "Findings left unfixed" by plan 2.
- After: a null name throws that `TypeError` once the other object is another `ObjectProperty`.
- Reach: `Home.setFurnitureAdditionalProperties` would compare such lists (through `contains`, `Home.java:1680`, `:1688`), but it has
  no caller and no property of the page has a null name. No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 56)` test of `tests/unit/core/model/ObjectProperty.test.mjs`, red before the fix (`Missing expected exception`).

### The page's catalogue read an additional property type by the enum's keys (2026-11-26, model refactor plan 3; defect 57)

- Java: `DefaultFurnitureCatalog.java:718-727` reads the type after the colon of a `name#index:type` key with
  `ObjectProperty.Type.valueOf`, an `IllegalArgumentException` ignored (no type): only the name of a constant is a type.
- Before: `sh3djs/src/DefaultFurnitureCatalog.js` (hand-written, upstream's) read `ObjectProperty.Type[typeDescription]`: an ordinal
  (`0`) gave the reverse entry, the string `"ANY"`, and a member of `Object.prototype` (`toString`) a function, which
  `new ObjectProperty(name, type)` refused with `Error('invalid overload')`: the whole catalogue read stopped (JSweet's dispatcher).
  Once that dispatcher goes (`ObjectProperty`'s stage 2, the next commit), the property would have been made with that value as type.
- After: the type is `Enum.valueOf(ObjectProperty.Type, ...)` (the bridge of `sh3djs/src/core.js`); its `IllegalArgumentException` is
  ignored and any other error rethrown, as the Java's catch (`DefaultFurnitureCatalog.java:723`).
- Reach: no catalogue shipped or read by the page has a typed additional property key; a catalogue written by hand could. No existing
  unit, golden or e2e test changed outcome. Found by `ObjectProperty`'s stage 2 (the signature audit's unverified call
  `new ObjectProperty(propertyName,type)`, `docs/AUDIT.md`).
- Proof: the `(defect 57)` test of `tests/unit/core/model/ObjectProperty.test.mjs`, through the page's `DefaultFurnitureCatalog.js`
  loaded read-only (PF-7), red before the fix (`Error: invalid overload`).

### Compass.setTimeZone kept an id Java does not know (2026-11-26, model refactor plan 3; defect 58)

- Java: `Compass.setTimeZone(String)` (`Compass.java:244-253`) stores `TimeZone.getTimeZone(timeZone)` and `getTimeZone()` returns that
  zone's `getID()` (`:234`), the value `setTimeZone` also compares with (`:245`): an id Java does not know (`Nowhere`, `europe/madrid`,
  an empty id) is `GMT`, a custom id is normalised (`GMT+2` is `GMT+02:00`, `GMT-5:30` is `GMT-05:30`); the event carries the id given
  (`:252`), so setting `Nowhere` twice fires twice (`UTC -> Nowhere`, then `GMT -> Nowhere`). OpenJDK 21.
- Before: upstream's adapter erased the zone object and stored the id as given, so `getTimeZone()` returned `Nowhere` or `GMT+2`, and
  the second `Nowhere` fired nothing.
- After: the id of the zone the bridge resolves, `TimeZone.getTimeZone(timeZone).getID()` (`sh3djs/src/core.js`, ruling PR-1 of
  `docs/REFACTOR.md`), stored as a string (the field the page's recorders save stays a string).
- Reach: `HomeXMLHandler.ts:1113` sets the zone of a home it reads, so a home saved with an unknown or a custom id now reads as desktop
  Sweet Home 3D reads it (`GMT`, `GMT+02:00`), and `HomeXMLExporter.ts:902` writes that id back; `CompassController.ts:130` reads it
  for the compass dialog, whose page view has no zone field (`JSViewFactory.js:4368`). No existing unit, golden or e2e test changed
  outcome (the golden homes use `Europe/Madrid`).
- Proof: the `(defect 58)` test of `tests/unit/core/model/Compass.test.mjs`, red before the fix (`Nowhere`, `GMT+2`, `europe/madrid`
  kept as given), values printed by OpenJDK 21 running `Compass.java` of bb90e71.

### Math.toRadians was one ulp off Java's (2026-11-26, model refactor plan 3; defect 59)

- Java: `java.lang.Math.toRadians(double)` of OpenJDK 21 is `angdeg * DEGREES_TO_RADIANS`, one multiplication by the constant
  `0.017453292519943295` (PI / 180 rounded once): `toRadians(3.0)` is `0.05235987755982989`, `toRadians(51.46666717529297)` is
  `0.8982627972369519`, `toRadians(1e-300)` is `1.7453292519943295E-302`.
- Before: the bridge of `sh3djs/src/core.js` (upstream's) computed `x * Math.PI / 180`, two roundings: `0.05235987755982988`,
  `0.8982627972369518` and `1.7453292519943293e-302`, one ulp below. The values are direct tests of the bridge: no compass shows the
  difference, since a new compass passes the decimal `51.466667` (the JS keeps doubles, P3-C), for which both formulas give
  `0.8982627941775124`. It was found because the rewritten `Compass` calls the bridge.
- After: `angdeg * 0.017453292519943295`, and the bridge is declared in `sh3djs/src/core/types/sweethome3djs.d.ts` (`interface Math`) so
  that a rewritten core file uses it (`Compass`, plan 3, Task 6) instead of JSweet's inline `x * Math.PI / 180`, which 7 files of the
  core still hold (43 inline `toRadians` and `toDegrees` arrows, all in files of plan 4: "Findings left unfixed").
- Reach: the page's angle fields (`JSViewFactory.js:2323-2390`, `:4663-4706`, `TextureChoiceComponent.js:337`, `:415`,
  `FurnitureTablePanel.js:649`) convert degrees typed or shown (an angle of 3° typed in the piece dialog, `JSViewFactory.js:2375`, is
  the value above); a value can move by one ulp of a double (about 1E-16 relatively), far below the digits shown and
  the float precision a home is saved in. No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 59)` test of `tests/unit/core/Math.test.mjs`, red before the fix (`0.8982627972369518`), values printed by
  OpenJDK 21.

### Math.toDegrees was one ulp off Java's (2026-11-26, model refactor plan 3; defect 60)

- Java: `java.lang.Math.toDegrees(double)` of OpenJDK 21 is `angrad * RADIANS_TO_DEGREES`, one multiplication by `57.29577951308232`:
  `toDegrees(0.1)` is `5.729577951308233`.
- Before: the bridge computed `x * 180 / Math.PI`, two roundings: `5.729577951308232`.
- After: `angrad * 57.29577951308232`, declared beside `toRadians`.
- Reach: the same page angle fields as defect 59, by one ulp of a double as there. No existing unit, golden or e2e test changed
  outcome.
- Proof: the `(defect 60)` test of `tests/unit/core/Math.test.mjs`, red before the fix (`5.729577951308232`), values printed by
  OpenJDK 21.

### HomeEnvironment.setPhotoAspectRatio(null) fired and stored no ratio name (2026-11-26, model refactor plan 3; defect 61)

- Java: `HomeEnvironment.setPhotoAspectRatio(AspectRatio)` (`HomeEnvironment.java:482-489`): when the ratio is another one, it stores
  it, then `this.photoAspectRatioName = this.photoAspectRatio.name()`, which throws a `NullPointerException` for a null ratio (OpenJDK
  21: `Cannot invoke "com.eteks.sweethome3d.model.AspectRatio.name()" because "this.photoAspectRatio" is null`): the ratio is null
  afterwards, its name (what a saved home keeps, `:68-70`) is the old one, and no `PHOTO_ASPECT_RATIO` event is fired. The same as
  `Camera.setLens` (defect 38).
- Before: `AspectRatio[null]` is `undefined`, so the TypeScript stored the null ratio and an undefined name and fired
  `PHOTO_ASPECT_RATIO`.
- After: the ratio is stored, then a null ratio throws that `TypeError` (`docs/TESTING.md`, "Java exceptions in the core") before the
  name and the event. A null ratio set again is still silent (`null != null` is false).
- Reach: the two callers pass a constant (`HomeXMLHandler.ts:1036`, whose `Enum.valueOf` throws on an unknown name before;
  `AbstractPhotoController.ts:123`, the controller's ratio, a constant); none passes null. No existing unit, golden or e2e test
  changed outcome.
- Proof: the `(defect 61)` test of `tests/unit/core/model/HomeEnvironment.test.mjs`, red before the fix (`Missing expected
  exception`), printed by OpenJDK 21 running `HomeEnvironment.java` of bb90e71.

### HomeEnvironment.setVideoAspectRatio named a refused ratio by its number (2026-11-26, model refactor plan 3; defect 62)

- Java: `HomeEnvironment.setVideoAspectRatio(AspectRatio)` (`HomeEnvironment.java:556-558`) refuses a ratio without a value with
  `new IllegalArgumentException("Unsupported aspect ratio " + videoAspectRatio)`, the enum's `toString()`, its name (`AspectRatio` does
  not override it): `Unsupported aspect ratio FREE_RATIO`, `Unsupported aspect ratio VIEW_3D_RATIO` (OpenJDK 21).
- Before: the constant is its ordinal in the JS edition, so the message read `Unsupported aspect ratio 0` (and `1`); the Step 1c test
  matched only the message's start.
- After: the message names the constant (`AspectRatio[videoAspectRatio]`).
- Reach: the message only. `HomeXMLHandler.ts:1051` swallows the exception (a saved `FREE_RATIO` is ignored, as in Java), and no page
  view shows it. No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 62)` test of `tests/unit/core/model/HomeEnvironment.test.mjs`, red before the fix (`Unsupported aspect ratio
  0`), printed by OpenJDK 21.

### HomeEnvironment.getVideoHeight divided in doubles (2026-11-26, model refactor plan 3; defect 63)

- Java: `HomeEnvironment.getVideoHeight()` (`HomeEnvironment.java:537-539`) is `Math.round(getVideoWidth() /
  getVideoAspectRatio().getValue())`: an `int` divided by a `Float` is a float division (JLS 5.6.2), then `Math.round(float)`. The
  ratio values are floats (`AspectRatio.java`: `RATIO_24_10` is `2.4f`, 2.4000000953674316), so `18 / 2.4f` is `7.4999995f` and the
  height 7; with `RATIO_24_10` the widths 18, 30, 66, 126, ... (410 of the widths 1 to 10000, printed by OpenJDK 21) round down
  where the double quotient is exactly .5 and rounds up. The other ratios give the same heights in floats and in doubles over those
  widths.
- Before: `Math.round(width / 2.4)` in doubles: `18 / 2.4` is `7.5`, the height 8.
- After: `Math.round(Math.fround(Math.fround(width) / Math.fround(value)))`: the width and the ratio as Java's floats, the quotient
  rounded to a float (a double quotient of two floats rounded once to a float is the float quotient). `Math.fround` is the browser's
  own (ES2015), declared in `sh3djs/src/core/types/sweethome3djs.d.ts` (`interface Math`) since the core compiles with ES5's library.
  Ruling P3-C (the core computes in doubles) covers float results compared within a tolerance; this one is an `int` that differs by
  one, so it follows Java.
- Reach: `VideoController.ts:141` reads it for the video dialog, an empty stub in the JS edition (defect 11's entry); the same double
  division in the controllers is under "Findings left unfixed". No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 63)` test of `tests/unit/core/model/HomeEnvironment.test.mjs`, red before the fix (`8` for `7`), printed by
  OpenJDK 21.

### HomeEnvironment.setVideoCameraPath fired for an equal path (2026-11-26, model refactor plan 3; defect 64)

- Java: `HomeEnvironment.setVideoCameraPath(List<Camera>)` (`HomeEnvironment.java:641-651`) stores a copy, so the list given is never
  the one held and each call stores it and calls `firePropertyChange(oldList, newList)`; `java.beans.PropertyChangeSupport` then fires
  only when the lists are not equal, `java.util.List.equals`: the same size and equal elements (`Camera` does not override `equals`,
  so the same cameras). Printed by OpenJDK 21: a path set again (or an equal copy of it, or an empty list on a new environment) fires
  nothing; another camera, another length or a `null` path fires.
- Before: the `PropertyChangeSupport` bridge compares arrays by identity (defect 35's entry: a JS array stands for both a Java array
  and a `List`), and the array held is never the one given, so every call fired.
- After: `setVideoCameraPath` fires unless the new path is not null and equal to the old one as `List.equals` says
  (`HomeEnvironment.equalCameraPaths`); the bridge is unchanged, as it cannot tell a `List` from a Java array. This is the live
  mismatch defect 35's entry did not know of.
- Reach: `HomeController.ts:653` marks the home modified on `VIDEO_CAMERA_PATH`, so setting an unchanged path no longer does;
  `VideoController.ts:305` (the video dialog, an empty stub in the JS edition) and `HomeXMLHandler.ts:693` (each camera read gives a
  longer path, which still fires) are the callers. No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 64)` test of `tests/unit/core/model/HomeEnvironment.test.mjs`, red before the fix (the counts `[1, 2, 3, ...]`
  for `[0, 1, 1, ...]`), printed by OpenJDK 21.

### Polyline.setPoints compared the points as JSON text (2026-11-26, model refactor plan 3; defect 65)

- Java: `Polyline.setPoints(float[][])` (`Polyline.java:225-229`) updates the points unless `Arrays.deepEquals(this.points, points)`,
  which compares the rows as `Arrays.equals(float[], float[])`: the bits, as `Float.equals` (NaN equals NaN, 0 and -0 differ).
  Printed by OpenJDK 21 from `[[0,0],[1,1]]`: `[[-0,0],[1,1]]` fires `POINTS` and is stored, `[[NaN,0],[1,1]]` fires, the same
  again is silent, `[[Infinity,0],[1,1]]` fires.
- Before: JSweet's `deepEquals` template compared `JSON.stringify` of both arrays, where `-0` is written `0` and `NaN` and
  `Infinity` are both written `null`: a `-0` coordinate and an infinite one after a NaN were taken as equal, so not stored and not
  fired.
- After: `Arrays.deepEquals` of `sh3djs/src/core.js` (the bridge added for it, `tests/unit/core/Arrays.test.mjs`). `Room.setPoints`
  held the same template (defect 78).
- Reach: `PlanController.ts:1339` (a flipped polyline) and the undo of the plan's polyline changes; a coordinate of `-0` or an
  infinite one is the only difference. No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 65)` test of `tests/unit/core/model/Polyline.test.mjs`, red before the fix (the `-0` not stored), printed by
  OpenJDK 21 running `Polyline.java` of bb90e71.

### Polyline.setDashPattern compared the patterns with != (2026-11-26, model refactor plan 3; defect 66)

- Java: `Polyline.setDashPattern(float[])` (`Polyline.java:416-436`) compares the pattern with each default style's
  (`Arrays.equals`, `:420`) while the style is not `CUSTOMIZED`, then with the customized one (`:426`); `Arrays.equals(float[],
  float[])` compares the bits (NaN equals NaN, 0 and -0 differ). Printed by OpenJDK 21 on a `SOLID` polyline: `{1, -0f}` is not
  `SOLID`'s `{1, 0}`, so it becomes `CUSTOMIZED` (`DASH_PATTERN [1,0]->[1,-0]`, `DASH_STYLE SOLID->CUSTOMIZED`); `{NaN, 1}` fires
  `DASH_PATTERN`, the same again is silent.
- Before: JSweet's `equals` template compared the elements with `!=` (the numeric side of the template defect 14 left), so `{1, -0}`
  set the style `SOLID`, and a pattern holding NaN never equalled itself: each call stored it again and fired `DASH_PATTERN`.
- After: both comparisons are `Arrays.equals` of `sh3djs/src/core.js`.
- Reach: the polyline dialog (`PolylineController.ts:595`, `:793`) and a saved home's `dashPattern` attribute
  (`HomeXMLHandler.ts`, `setPolylineAttributes`); a `-0` or NaN element is the only difference. No existing unit, golden or e2e test
  changed outcome.
- Proof: the `(defect 66)` test of `tests/unit/core/model/Polyline.test.mjs`, red before the fix (the style `SOLID` for
  `CUSTOMIZED`), printed by OpenJDK 21.

### Polyline.setCapStyle(null) fired and stored no style name (2026-11-26, model refactor plan 3; defect 67)

- Java: `Polyline.setCapStyle(CapStyle)` (`Polyline.java:340-347`): when the style is another one, it stores it, then
  `this.capStyleName = this.capStyle.name()`, which throws a `NullPointerException` for a null style (OpenJDK 21: `Cannot invoke
  "com.eteks.sweethome3d.model.Polyline$CapStyle.name()" because "this.capStyle" is null`): the style is null afterwards, its name
  (what a saved home keeps, `:73`, read back by `:162-167`) the old one, and no `CAP_STYLE` event is fired. The same as
  `Camera.setLens` (defect 38) and `HomeEnvironment.setPhotoAspectRatio` (defect 61).
- Before: `Polyline.CapStyle[null]` is `undefined`, so the TypeScript stored the null style and an undefined name and fired
  `CAP_STYLE`.
- After: the style is stored, then a null style throws that `TypeError` (`docs/TESTING.md`, "Java exceptions in the core") before
  the name and the event. A null style set again is still silent (`null != null` is false).
- Reach: the callers pass a style read from a polyline, the dialog's (`PolylineController.ts:586`, guarded by `capStyle != null`)
  or a constant (`HomeXMLHandler.ts`, whose `Enum.valueOf` throws on an unknown name before); none passes null. No existing unit,
  golden or e2e test changed outcome.
- Proof: the `(defect 67)` test of `tests/unit/core/model/Polyline.test.mjs`, red before the fix (`Missing expected exception`),
  printed by OpenJDK 21 running `Polyline.java` of bb90e71.

### Polyline.setJoinStyle(null) fired and stored no style name (2026-11-26, model refactor plan 3; defect 68)

- Java: `Polyline.setJoinStyle(JoinStyle)` (`Polyline.java:360-369`) stores the style, then `this.joinStyle.name()` throws for a
  null one (OpenJDK 21: `Cannot invoke "com.eteks.sweethome3d.model.Polyline$JoinStyle.name()" because "this.joinStyle" is null`),
  before the caches are dropped and `JOIN_STYLE` fired: the style null, its name the old one, no event.
- Before: the null style and an undefined name were stored, the caches dropped and `JOIN_STYLE` fired.
- After: as defect 67, the throw after storing the style, before the name, the caches and the event.
- Reach: as defect 67 (`PolylineController.ts:589`, guarded; `HomeXMLHandler.ts`); none passes null. No existing test changed
  outcome.
- Proof: the `(defect 68)` test, red before the fix, printed by OpenJDK 21.

### Polyline.setDashStyle(null) cleared the dash pattern and stored no style name (2026-11-26, model refactor plan 3; defect 69)

- Java: `Polyline.setDashStyle(DashStyle)` (`Polyline.java:383-395`) reads the old pattern, stores the style, then
  `this.dashStyle.name()` throws for a null one (OpenJDK 21: `Cannot invoke "com.eteks.sweethome3d.model.Polyline$DashStyle.name()"
  because "this.dashStyle" is null`), before the customized pattern is cleared and the two events fired: from a `CUSTOMIZED`
  `{3, 1}`, the style is null, its name still `CUSTOMIZED`, the pattern `{3, 1}` kept, no event.
- Before: `Polyline.DashStyle[null]` is `undefined`: the name became undefined, the customized pattern was cleared (`null !==
  CUSTOMIZED`), then `getDashPattern()` threw a `TypeError` of its own reading the wrapper of a null style (`Cannot read properties
  of undefined (reading 'getDashPattern')`).
- After: as defect 67, the throw with Java's message after storing the style, before the name, the pattern and the events.
- Reach: as defect 67 (`PolylineController.ts:592`, guarded; `HomeXMLHandler.ts`); none passes null. No existing test changed
  outcome.
- Proof: the `(defect 69)` test, red before the fix (the message and the name), printed by OpenJDK 21.

### Polyline.setStartArrowStyle(null) fired and stored no style name (2026-11-26, model refactor plan 3; defect 70)

- Java: `Polyline.setStartArrowStyle(ArrowStyle)` (`Polyline.java:472-479`) stores the style, then `this.startArrowStyle.name()`
  throws for a null one (OpenJDK 21: `Cannot invoke "com.eteks.sweethome3d.model.Polyline$ArrowStyle.name()" because
  "this.startArrowStyle" is null`): no `START_ARROW_STYLE` event, the name the old one.
- Before / After / Reach: as defect 67 (`PolylineController.ts:601`, guarded; `HomeXMLHandler.ts`).
- Proof: the `(defect 70)` test, red before the fix, printed by OpenJDK 21.

### Polyline.setEndArrowStyle(null) fired and stored no style name (2026-11-26, model refactor plan 3; defect 71)

- Java: `Polyline.setEndArrowStyle(ArrowStyle)` (`Polyline.java:492-499`) stores the style, then `this.endArrowStyle.name()` throws
  for a null one (OpenJDK 21: `Cannot invoke "com.eteks.sweethome3d.model.Polyline$ArrowStyle.name()" because "this.endArrowStyle"
  is null`): no `END_ARROW_STYLE` event, the name the old one.
- Before / After / Reach: as defect 67 (`PolylineController.ts:604`, guarded; `HomeXMLHandler.ts`).
- Proof: the `(defect 71)` test, red before the fix, printed by OpenJDK 21.

### A straight Polyline without points threw a TypeError for its path (2026-11-26, model refactor plan 3; defect 72)

- Java: `Polyline.getPolylinePath()` (`Polyline.java:698-731`) starts a path of straight segments with `moveTo(this.points [0][0],
  this.points [0][1])` (`:719`): a polyline without points (made with an empty array, or emptied by `removePoint`) throws an
  `ArrayIndexOutOfBoundsException` from `getLength`, `containsPoint` and `intersectsRectangle` (OpenJDK 21: `Index 0 out of bounds
  for length 0`). A curved one has no curve to draw and measures 0.
- Before: `this.points[0][0]` of an empty array read `undefined[0]`: a `TypeError` (`Cannot read properties of undefined (reading
  '0')`), where every IndexOutOfBoundsException of the core is an `Error` with `__classes` (`docs/TESTING.md`, "Java exceptions in the
  core").
- After: the first point is read through `Objects.checkArrayIndex(0, points.length)`, the bridge added for it
  (`tests/unit/core/Objects.test.mjs`), which throws Java's exception.
- Reach: the plan makes its polylines from the points drawn (`PlanController.createPolyline`, `PlanController.ts:4398`, two
  points at least); no live caller is known to make or leave one without points. No existing test changed outcome.
- Proof: the `(defect 72)` test of `tests/unit/core/model/Polyline.test.mjs`, red before the fix (a `TypeError`), printed by
  OpenJDK 21.

### Polyline.DashStyle's compareTo(null) did not throw (2026-11-26, model refactor plan 3; defect 73)

- Java: `DashStyle` is an enum (`Polyline.java:53-68`), so `compareTo` is `java.lang.Enum.compareTo(E o)`, which reads `o`'s class:
  a null `o` throws a `NullPointerException` (OpenJDK 21: `Cannot invoke "Object.getClass()" because "other" is null`).
- Before: the JSweet wrapper's `compareTo` (`Polyline.DashStyle._$wrappers`) was `this._$ordinal - (isNaN(other) ? other._$ordinal :
  other)`: `isNaN(null)` is false, so `compareTo(null)` returned the constant's ordinal. The same as `AspectRatio`'s (defect 21).
- After: `typeof other === 'number' ? other : other._$ordinal`, as `AspectRatio`'s: a null throws a `TypeError` reading `_$ordinal`.
- Reach: none (nothing in the core, `sh3djs/src/*.js` or `dev/` calls the wrapper's `compareTo`).
- Proof: the `(defect 73)` test of `tests/unit/core/model/Polyline.test.mjs`, red before the fix (`Missing expected exception`).

### Polyline.setPoint wrote past a point of one coordinate (2026-11-26, model refactor plan 3; defect 74)

- Java: a point of a `Polyline` is a `float[]`, which may hold fewer than two coordinates: the constructor and `setPoints` copy it as
  given (`Polyline.java:213-219`), and each read of its index 0 or 1 throws an `ArrayIndexOutOfBoundsException` (ruling PR-7).
  `setPoint` (`:278-283`) reads `points[index][0]`, then `[1]` only when `[0]` equals `x`; when it differs, it replaces the points by
  a copy, writes `[0]`, then `[1]`, which throws. Printed by OpenJDK 21 on `[[1], [2, 2]]`: `setPoint(1, 5, 0)` throws `Index 1 out
  of bounds for length 1`, the points unchanged; `setPoint(3, 5, 0)` throws the same, the points `[[3], [2, 2]]` (the copy, `x`
  written), the caches kept, no event; on `[[], [2, 2]]`, `setPoint(0, 0, 0)` throws `Index 0 out of bounds for length 0`.
- Before: `undefined !== y` took the point as different, and the copy's `[1]` was created: `[[1, 5]]` stored and `POINTS` fired.
- After: the reads go through `Polyline.coordinate` (on `Objects.checkArrayIndex`), and the write of `[1]` through
  `Objects.checkArrayIndex`, in Java's order.
- Reach: every point the core and the page make has two coordinates (`HomeXMLHandler` reads `x` and `y`, `PlanController` builds
  pairs); only a caller passing shorter arrays sees it. No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 74)` test of `tests/unit/core/model/Polyline.test.mjs`, red before the fix (`Missing expected exception`),
  printed by OpenJDK 21 running `Polyline.java` of bb90e71.

### Polyline.getPointIndexAt compared NaN for a point of one coordinate (2026-11-26, model refactor plan 3; defect 75)

- Java: `getPointIndexAt` (`Polyline.java:673-680`) reads `points[i][0]`, then `[1]` when `x` is within the margin: printed by
  OpenJDK 21 on `[[1], [2, 2]]`, `getPointIndexAt(1, 0, 5)` throws `Index 1 out of bounds for length 1` and `getPointIndexAt(100, 0,
  0)` is -1; on `[[]]`, `getPointIndexAt(1, 0, 5)` throws `Index 0 out of bounds for length 0`.
- Before: `Math.abs(y - undefined)` is NaN, never within the margin: -1, no exception.
- After: both reads through `Polyline.coordinate`, in Java's order. Reach: as defect 74.
- Proof: the `(defect 75)` test, red before the fix, printed by OpenJDK 21.

### The path of a Polyline read past a point of one coordinate (2026-11-26, model refactor plan 3; defect 76)

- Java: `getPolylinePath` (`Polyline.java:698-731`, used by `getLength`, `containsPoint` and `intersectsRectangle`) reads both
  coordinates of each point, straight (`:719-721`) or curved (`:707`, `:709`, in that order: the next and previous points, then the
  point and the one after next): printed by OpenJDK 21, straight `[[1], [2, 2]]` and `[[0, 0], [1]]` throw `Index 1 out of bounds
  for length 1` from each of the three methods and `[[0, 0], []]` `Index 0 out of bounds for length 0`; curved, `[[0, 0], [5, 5],
  [1]]`, `[[0, 0], [1], [5, 5]]`, closed `[[0, 0], [5, 5], [9, 0], [3]]` and closed `[[3]]` throw `Index 1 ...`, `[[], [1, 1], [5,
  5]]` `Index 0 ...`.
- Before: the straight path called `moveTo` / `lineTo` with `undefined`, which j4ts refused with `invalid overload`; the curved one
  computed NaN control points without an exception.
- After: each coordinate read through `Polyline.coordinate`, in Java's order (the curve's last reads, of coordinates read just
  before, stay plain). Reach: as defect 74.
- Proof: the `(defect 76)` test, red before the fix, printed by OpenJDK 21.

### Polyline.move stored NaN for a point of one coordinate (2026-11-26, model refactor plan 3; defect 77)

- Java: `move` (`Polyline.java:746-755`) adds `dx` and `dy` to `points[i][0]` and `[1]` of a copy, then stores it: printed by OpenJDK
  21, `[[1], [2, 2]].move(1, 1)` throws `Index 1 out of bounds for length 1` and `[[2, 2], []].move(1, 1)` `Index 0 out of bounds
  for length 0`, the points unchanged and no event.
- Before: `point[1] += dy` created `[1]` as NaN, and the polyline stored `[[2, NaN], [3, 3]]` and fired `POINTS`.
- After: both additions index through `Objects.checkArrayIndex`. Reach: as defect 74.
- Proof: the `(defect 77)` test, red before the fix, printed by OpenJDK 21.

### Room.setPoints compared the points as JSON text (2026-11-26, model refactor plan 3; defect 78)

- Java: `Room.setPoints(float[][])` (`Room.java:239-243`) updates the points unless `Arrays.deepEquals(this.points, points)`, which
  compares the coordinates as `Float.equals` (NaN equals NaN, 0 and -0 differ). Printed by OpenJDK 21 from `[[0,0],[1,1]]`:
  `[[-0,0],[1,1]]` fires `POINTS` and is stored, `[[NaN,0],[1,1]]` fires, the same again is silent, `[[Infinity,0],[1,1]]` fires.
- Before: JSweet's `deepEquals` template compared `JSON.stringify` of both arrays (as `Polyline`'s did, defect 65): a `-0`
  coordinate and an infinite one after a NaN were taken as equal, so not stored and not fired.
- After: `Arrays.deepEquals` of `sh3djs/src/core.js`.
- Reach: `PlanController.ts:1294` (a flipped room), `:4211` (the room points recomputed at a click) and `:7804`, `:7813` (the undo
  and redo of a room's points); a coordinate of `-0` or an infinite one is the only difference. No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 78)` test of `tests/unit/core/model/Room.test.mjs`, red before the fix (the `-0` not stored), printed by
  OpenJDK 21 running `Room.java` of bb90e71.

### Room.setPoint wrote past a point of one coordinate (2026-11-26, model refactor plan 3; defect 79)

- Java: a point of a `Room` is a `float[]`, which may hold fewer than two coordinates, and the points a `float[][]`, which
  `setPoints` may leave empty: the constructor and `setPoints` copy them as given (`Room.java:92`, `:250`, `:227-233`), and each read of
  index 0 or 1 of a point, or of index 0 of the points, throws an `ArrayIndexOutOfBoundsException` (ruling PR-7; one number per method
  that reads them, the points and a point together). `setPoint` (`Room.java:297-302`) reads `points[index][0]`, then `[1]` only when
  `[0]` equals `x`; when it differs, it replaces the points by a copy, writes `[0]`, then `[1]`, which throws. Printed by OpenJDK 21 on
  `[[1], [2, 2], [5, 0]]`: `setPoint(1, 9, 0)` throws `Index 1 out of bounds for length 1`, the points unchanged; `setPoint(77, 9, 0)`
  throws the same, the points `[[77], [2, 2], [5, 0]]`, the caches kept, no event; on `[[], [1, 1], [5, 0]]`, `setPoint(0, 9, 0)`
  throws `Index 0 out of bounds for length 0`.
- Before: `undefined !== y` took the point as different, and the copy's `[1]` was created: `[[77, 9], ...]` stored and `POINTS` fired.
- After: the reads go through `Room.coordinate` (on `Objects.checkArrayIndex`), and the write of `[1]` through
  `Objects.checkArrayIndex`, in Java's order, as `Polyline.setPoint` (defect 74).
- Reach: every point the core and the page make has two coordinates (`HomeXMLHandler` reads `x` and `y`, `PlanController` builds
  pairs); only a caller passing shorter arrays, or no points to `setPoints`, sees defects 79-85. No existing unit, golden or e2e test
  changed outcome.
- Proof: the `(defect 79)` test of `tests/unit/core/model/Room.test.mjs`, red before the fix (`Missing expected exception`), printed by
  OpenJDK 21 running `Room.java` of bb90e71.

### Room.getXCenter gave NaN for a point without coordinates (2026-11-26, model refactor plan 3; defect 80)

- Java: `getXCenter` (`Room.java:460-465`) reads `points[0][0]`, then `points[i][0]`; `isNameCenterPointAt` and `isAreaCenterPointAt`
  (`:796-809`) call it first. Printed by OpenJDK 21: `[[1], [2, 2], [5, 0]]` gives `3.0`; `[[], [1, 1], [5, 0]]`, `[[0, 0], [], [5, 0]]`
  and no points throw `Index 0 out of bounds for length 0`, from `getXCenter` and from both center tests.
- Before: `Math.min(x, undefined)` gave NaN (the center tests then answered false), and no points threw a `TypeError` (`Cannot read
  properties of undefined (reading '0')`).
- After: the reads through `Room.firstPoint` and `Room.coordinate`. Reach: as defect 79.
- Proof: the `(defect 80)` test, red before the fix, printed by OpenJDK 21.

### Room.getYCenter gave NaN for a point of one coordinate (2026-11-26, model refactor plan 3; defect 81)

- Java: `getYCenter` (`Room.java:473-478`) reads `points[0][1]`, then `points[i][1]`. Printed by OpenJDK 21: `[[1], [2, 2], [5, 0]]` and
  `[[0, 0], [1], [5, 0]]` throw `Index 1 out of bounds for length 1`, `[[], [1, 1], [5, 0]]` `Index 1 out of bounds for length 0`, no
  points `Index 0 out of bounds for length 0`.
- Before: NaN, or a `TypeError` without points. After: as defect 80. Reach: as defect 79.
- Proof: the `(defect 81)` test, red before the fix, printed by OpenJDK 21.

### Room.isClockwise computed NaN for a point of one coordinate (2026-11-26, model refactor plan 3; defect 82)

- Java: `getSignedArea` (`Room.java:731-742`, used by `isClockwise`, `:747-749`) reads `[i][0]` then `[i - 1][1]`, `[i][1]` then
  `[i - 1][0]`, then `[0][0]`, `[n - 1][1]`, `[0][1]` and `[n - 1][0]`. Printed by OpenJDK 21: `[[1], [2, 2], [5, 0]]` throws `Index 1
  out of bounds for length 1`; `[[], [1, 1], [5, 0]]` `Index 1 out of bounds for length 0` (the ordinate of the first point is read
  before its abscissa); `[[0, 0], [], [5, 0]]` `Index 0 out of bounds for length 0`; `[[0, 0], [2, 2], [3]]` `Index 1 out of bounds for
  length 1`; no points `Index 0 out of bounds for length 0`.
- Before: a NaN signed area, so `isClockwise` answered false, or a `TypeError` without points.
- After: every read through `Room.coordinate` and `Room.firstPoint`, in Java's order. `getArea` reaches `getSignedArea` only after
  `getShape`, which throws first (defect 84). Reach: as defect 79.
- Proof: the `(defect 82)` test, red before the fix, printed by OpenJDK 21.

### Room.getPointIndexAt compared NaN for a point of one coordinate (2026-11-26, model refactor plan 3; defect 83)

- Java: `getPointIndexAt` (`Room.java:782-789`) reads `points[i][0]`, then `[1]` when `x` is within the margin. Printed by OpenJDK 21 on
  `[[1], [2, 2], [5, 0]]`: `getPointIndexAt(1, 0, 5)` throws `Index 1 out of bounds for length 1`, `(0, 0, 0)` is -1; on `[[], [1, 1],
  [5, 0]]`, `(1, 0, 5)` throws `Index 0 out of bounds for length 0`; on `[[0, 0], [], [5, 0]]`, `(1, 0, 5)` is 0 and `(100, 100, 0)`
  throws `Index 0 out of bounds for length 0`.
- Before: `Math.abs(y - undefined)` is NaN, never within the margin: the next point was tried, without an exception.
- After: both reads through `Room.coordinate`, in Java's order. Reach: as defect 79.
- Proof: the `(defect 83)` test, red before the fix, printed by OpenJDK 21.

### The shape of a Room read past a point of one coordinate (2026-11-26, model refactor plan 3; defect 84)

- Java: `getShape` (`Room.java:827-839`, used by `getArea`, `isSingular`, the bounds, `containsPoint` and `intersectsRectangle`) moves to
  `points[0][0]`, `points[0][1]`, then draws to `points[i][0]`, `points[i][1]`. Printed by OpenJDK 21, from each of the six methods:
  `[[1], [2, 2], [5, 0]]`, `[[0, 0], [1], [5, 0]]` and `[[0, 0], [5, 5], [1]]` throw `Index 1 out of bounds for length 1`; `[[], [1, 1],
  [5, 0]]`, `[[0, 0], [5, 5], []]` and no points `Index 0 out of bounds for length 0`.
- Before: `moveTo` / `lineTo` with `undefined`, which j4ts refused with `invalid overload`, or a `TypeError` without points.
- After: each read through `Room.firstPoint` and `Room.coordinate`, in Java's order. Reach: as defect 79.
- Proof: the `(defect 84)` test, red before the fix, printed by OpenJDK 21.

### Room.move stored NaN for a point of one coordinate (2026-11-26, model refactor plan 3; defect 85)

- Java: `move` (`Room.java:844-853`) adds `dx` and `dy` to `points[i][0]` and `[1]` of a copy, then stores it: printed by OpenJDK 21,
  `[[1], [2, 2], [5, 0]].move(1, 1)` throws `Index 1 out of bounds for length 1` and `[[], [1, 1], [5, 0]].move(1, 1)` `Index 0 out of
  bounds for length 0`, the points unchanged and no event; a room without points moves without an exception and fires `POINTS`.
- Before: `point[1] += dy` created `[1]` as NaN, and the room stored `[[2, NaN], ...]` and fired `POINTS`.
- After: both additions index through `Objects.checkArrayIndex`. Reach: as defect 79.
- Proof: the `(defect 85)` test, red before the fix, printed by OpenJDK 21.

### Room computed its signed area in doubles where Java rounds it to a float (2026-11-26, model refactor plan 3; defect 86)

- Java: `getSignedArea` (`Room.java:731-742`) sums the products in a double, then returns `(float)area / 2`, a float; `getArea` of a
  room that is not one polygon sums the signed areas of its outlines in a `float` (`:705`, `:719`). That rounding changes a result
  beyond the tolerance of P3-C (ruling PR-5): printed by OpenJDK 21 for float coordinates, the clockwise square of side `1e-23f` is not
  clockwise and its area is `0.0` (its signed area, about `-1e-46`, is the float `-0`), the square of side `2e19f` has an area of
  `Infinity` (`4e38` is above the largest float), as has the crossed square of side `3e19f` (the float sum); `[[0,0],[1,0],[1,1/3f]]`
  gives `0.16666667` and the crossed `[[0,0],[10,10/3f],[10,0],[0,10/3f]]` `16.666666`.
- Before: the halved double: the tiny square clockwise with an area of `5E-47`, the huge ones `4E38` and `9E38`, the others the double
  next to Java's float.
- After: `Math.fround(Math.fround(area) / 2)` and the outlines summed through `Math.fround`, Java's float operations exactly (a float
  sum or quotient computed in a double and rounded once to a float is the float result). The coordinates stay doubles (P3-C).
- Reach: the area the plan shows (`PlanComponent.js:2124`, `:3337`, `:3631`), `PlanController.ts:3237`, `:5605` and the rooms of the
  3D view (`Object3DBranch.js:224`, `ModelManager.js:1414`, `Ground3D.js:226-263`, which asks `isClockwise`): for ordinary rooms the
  area is now Java's float instead of the double next to it; the sign changes only for rooms near 1E-23 cm, the overflow above 1E19 cm.
  No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 86)` test of `tests/unit/core/model/Room.test.mjs`, red before the fix (the tiny square clockwise), printed by
  OpenJDK 21 running `Room.java` of bb90e71.

### Wall.setArcExtent compared the arcs with === (2026-11-26, model refactor plan 3; defect 87)

- Java: `setArcExtent(Float)` (`Wall.java:246-255`) updates and fires `ARC_EXTENT` when `arcExtent != this.arcExtent && (arcExtent == null
  || !arcExtent.equals(this.arcExtent))`, on `Float` objects: `Float.equals` compares the bits (NaN equals NaN, 0 and -0 differ). Printed
  by OpenJDK 21 for 0, -0, NaN, NaN, null: `ARC_EXTENT null->0.0, 0.0->-0.0, -0.0->NaN, NaN->null`, -0 stored.
- Before: `arcExtent !== this.arcExtent && (arcExtent == null || !(arcExtent === this.arcExtent))`: -0 after 0 was neither stored nor
  fired (NaN after NaN was stored again, and the `PropertyChangeSupport` bridge kept it silent, defect 35).
- After: `arcExtent == null ? this.arcExtent != null : !Object.is(arcExtent, this.arcExtent)`; `Object.is` is the browser's ES2015
  function, declared in `sh3djs/src/core/types/sweethome3djs.d.ts` as `Math.fround` is.
- Reach: `HomeXMLHandler` (an `arcExtent='-0.0'` attribute), `WallController` and `PlanController` (the arc of a wall typed or drawn);
  a wall whose arc was 0 and becomes -0 now keeps -0, as Java's, which draws it straight either way (`Wall.java:223-224`, `:941-942`).
  No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 87)` test of `tests/unit/core/model/Wall.test.mjs`, red before the fix, printed by OpenJDK 21 running `Wall.java`
  of bb90e71.

### Wall.setHeight compared the heights with === (2026-11-26, model refactor plan 3; defect 88)

- Java: `setHeight(Float)` (`Wall.java:432-439`), the same test as defect 87. Printed by OpenJDK 21 from a height of 0 for -0, -0, 0,
  NaN, NaN, null, null: `HEIGHT 0.0->-0.0, -0.0->0.0, 0.0->NaN, NaN->null`.
- Before: -0 after 0 (and 0 after -0) neither stored nor fired. After: as defect 87. Reach: `HomeXMLHandler`, `WallController`,
  `PlanController`. No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 88)` test, red before the fix, printed by OpenJDK 21.

### Wall.setHeightAtEnd compared the heights with === (2026-11-26, model refactor plan 3; defect 89)

- Java: `setHeightAtEnd(Float)` (`Wall.java:452-459`), the same test as defect 87. Printed by OpenJDK 21 for 0, -0, NaN, NaN:
  `HEIGHT_AT_END null->0.0, 0.0->-0.0, -0.0->NaN`.
- Before: -0 after 0 neither stored nor fired. After: as defect 87. Reach: as defect 88.
- Proof: the `(defect 89)` test, red before the fix, printed by OpenJDK 21.

### Wall.isTrapezoidal compared the heights with === (2026-11-26, model refactor plan 3; defect 90)

- Java: `isTrapezoidal()` (`Wall.java:465-469`) is `height != null && heightAtEnd != null && !height.equals(heightAtEnd)`, `Float.equals`.
  Printed by OpenJDK 21: heights 0 and -0 are trapezoidal, NaN and NaN are not.
- Before: `!(this.height === this.heightAtEnd)`: 0 and -0 not trapezoidal, NaN and NaN trapezoidal.
- After: `!Object.is(this.height, this.heightAtEnd)`. Reach: the 3D walls (`Wall3D.js`), the plan's wall tooltips and the wall dialog
  (`WallController`), and `isAtLevel` through the wall's highest point (`Wall.java:736-737`: `Math.max` of NaN is NaN either way, and of
  0 and -0 is 0, so no level answer changes). No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 90)` test, red before the fix, printed by OpenJDK 21.

### Wall.isAtLevel added its elevation and its height in doubles (2026-11-26, model refactor plan 3; defect 91)

- Java: `isAtLevel(Level)` (`Wall.java:714-727`) compares `wallLevelElevation + getWallMaximumHeight() > levelElevation`, a sum of two
  `float`s, a float, rounded before the comparison (ruling PR-5: a boolean the float arithmetic changes). Printed by OpenJDK 21: a wall of
  height `1.2014061E-7` (2^-23 + 2^-30) at elevation 1 is not at a level of elevation `1.0000001` (1 + 2^-23, the next float): the
  float sum rounds to that elevation.
- Before: the double sum, above the elevation: true.
- After: `Math.fround(wallLevelElevation + this.getWallMaximumHeight()) > levelElevation`. The elevations and heights stay doubles
  (P3-C); the sum is Java's for float values. Reach: which walls each level shows (`PlanComponent.js`, `HomeComponent3D.js`,
  `PlanController`), only for a wall whose top falls within a float's rounding of a level's elevation. No existing unit, golden or e2e
  test changed outcome.
- Proof: the `(defect 91)` test, red before the fix, printed by OpenJDK 21.

### The center of a round Wall was computed in doubles (2026-11-26, model refactor plan 3; defect 92)

- Java: `getArcCircleCenter()` (`Wall.java:294-310`) casts the distance from the wall to the center to a `float`, halves the float sums
  of the ends, takes the angle of float differences and casts each coordinate of the center to a `float`. A round wall of a small arc
  has its center far away, and the corners, computed from it (`Wall.java:944-990`), carry its rounding (ruling PR-5: a result beyond
  P3-C's tolerance). Printed by OpenJDK 21: the wall (0,0)-(250,0), 10 thick, of an arc of 0.1 degree (`0.0017453292f`), whose center
  is 143 m away, has its first corner at `(-0.0030742089729756117, -4.992332458496094)`.
- Before: the center in doubles: that corner at `(-0.00308784..., -5.00067...)`, 0.008 cm off; with the other three defects below fixed
  and this one not, still `1.7E-3` relative off.
- After: each float operation of `Wall.java:300-307` through `Math.fround`, the angles and the tangent in doubles as Java's.
- Reach: every round wall (the plan, the 3D view, `PlanController`'s picking and magnetism, `RoomController`'s room detection), its
  corners and its center (`getXArcCircleCenter`, `getYArcCircleCenter`, `getLength`). The corners are now Java's floats exactly: run
  against OpenJDK 21 on 220 000 random pairs of joined walls (straight and round, the four kinds of joints), all corners equal
  bitwise once defects 92-95 are fixed (those pairs share no corner at 0.01f exactly: defect 96 is the case they missed). No existing
  unit, golden or e2e test changed outcome.
- Proof: the `(defect 92)` test of `tests/unit/core/model/Wall.test.mjs`, red before the fix, printed by OpenJDK 21 running `Wall.java`
  of bb90e71; it stays red with defects 93-95 fixed and this one not.

### The corners of a Wall before its joins were computed in doubles (2026-11-26, model refactor plan 3; defect 93)

- Java: `getUnjoinedShapePoints(boolean)` (`Wall.java:940-1014`) computes in floats. For a round wall, the start angle, the radius, the
  outer arc's length, the angle step and the number of steps (`(int)(arcExtent / angleDelta)` of a float quotient) are floats, so the
  number of corners is Java's only in floats (ruling PR-5: an integer). For a straight wall, the sine and cosine are cast to floats and
  each side is a float sum of float products, which two nearly collinear joined walls magnify. Printed by OpenJDK 21: the wall
  (0,0)-(732,45), 10 thick, of an arc of `2.1101031f`, has 62 corners; the walls (0,0)-(-404.5,330.5) and (-404.5,330.5)-(-807,660.75),
  10 thick, joined end to start, meet at `(-401.32861328125, 334.36553955078125)` and `(-407.65179443359375, 326.6184387207031)`.
- Before: 64 corners for that arc, and the joint at `(-407.6777..., 326.6396...)`, `6.5E-5` relative off with the other defects fixed.
- After: each float operation of `Wall.java:945-990` and `:992-1012` through `Math.fround`; the loop of a version 3.0 wall
  (`Wall.java:983`) steps in floats too. Reach: as defect 92 (straight walls included). No existing unit, golden or e2e test changed
  outcome.
- Proof: the `(defect 93)` test, red before the fix, printed by OpenJDK 21; each of its two cases stays wrong with defects 92, 94 and 95
  fixed and this one not.

### The corners along the arcs of a round Wall were not rounded to floats (2026-11-26, model refactor plan 3; defect 94)

- Java: `computeRoundWallShapePoint` (`Wall.java:1019-1034`) casts each coordinate of a corner of the arcs to a `float`; the joints of a
  round wall start from them. Printed by OpenJDK 21: the round wall (0,0)-(271.5,-422.5), 12.5 thick, of an arc of `1.1926225f`,
  joined start to start to the wall (0,0)-(-327.75,212.5), 7.5 thick, shares the corner `(-6.248208045959473, -0.416015625)` with it.
- Before: doubles; with defects 92, 93 and 95 fixed and this one not, the joint lies `2E-3` relative away.
- After: `Math.fround` on each coordinate. Reach: as defect 92, round walls only. No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 94)` test, red before the fix, printed by OpenJDK 21.

### Joined Walls intersected their sides in doubles (2026-11-26, model refactor plan 3; defect 95)

- Java: `computeIntersection` (`Wall.java:1041-1080`) computes the slopes, the offsets and the intersection in floats, and compares the
  double distance to it with the float square of the limit (`limit * limit`, twice the larger thickness): the rounding decides whether
  the corner moves (ruling PR-5: a boolean). Printed by OpenJDK 21: the wall (0,0)-(170.75,-476), 20 thick, joined end to start to the
  wall (170.75,-476)-(171,83.25), 7.5 thick, which turns back along it, moves the second wall's first corner 40 cm, to
  `(174.48211669921875, -516)`.
- Before: in doubles the distance was not below the limit: that corner stayed at `(174.4999..., -476.0016...)`.
- After: each float operation through `Math.fround`, the limit's square included. The `Math.signum` of the slopes stays the inline
  comparison JSweet wrote until stage 3 (its NaN case is never read: a NaN slope fails the test before it). Reach: every joint of two
  walls. No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 95)` test, red before the fix, printed by OpenJDK 21.

### Joined Walls shared a corner closer than the double 0.01 (2026-11-26, model refactor plan 3; defect 96)

- Java: `getShapePoints` (`Wall.java:804-934`) shares the corner of a joined wall's cache when both coordinates differ from this wall's
  by less than `final float epsilon = 0.01f` (`Wall.java:805`), float differences compared with the float `0.009999999776482582`
  (`Wall.java:842-848`, `:860-867`, `:904-910`, `:922-928`): a boolean that changes a corner (ruling PR-5). Printed by OpenJDK 21: the
  walls (-100,0)-(0,0) and (0.01f,0)-(100,0), 10 thick, joined end to start, keep their corners apart, whichever is asked first: the
  second wall's first corner is `(0.01, -5)`.
- Before: a double difference against the double 0.01: asked after the first wall, the second wall took its corner `(0, -5)`, 0.01 cm
  off, and its corners depended on which wall was asked first.
- After: `epsilon = Math.fround(0.01)` and `Math.fround` of each difference (`Wall.sharePointIfClose`). Reach: every joint of two walls
  whose corners lie 0.01 cm apart, as computed. No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 96)` test of `tests/unit/core/model/Wall.test.mjs` (both orders), red before the fix, printed by OpenJDK 21
  running `Wall.java` of bb90e71 (found by the review of plan 3, Task 10).

### Wall looked around a point within a margin square computed in doubles (2026-11-26, model refactor plan 3; defect 97)

- Java: `containsShapeAtWithMargin` (`Wall.java:1157-1163`, used by `containsPoint`, `isMiddlePointAt`, `containsWallStartAt` and
  `containsWallEndAt`) calls `shape.intersects(x - margin, y - margin, 2 * margin, 2 * margin)` on `float` arguments: the corner and
  the side of the square are float differences and products, and whether the square reaches a line or a side is a boolean they decide
  (ruling PR-5). Printed by OpenJDK 21 for (0,0)-(100,0), 10 thick: `containsWallStartAt(0, -10.66532f, 5.6653194f)` and
  `containsWallEndAt(100, ...)` are true (the float square ends at -5, on the lines' ends), `containsPoint(52, -7.2227254f, 2.2227259f)`
  is false (it stops short of the side at -5), with or without the baseboards.
- Before: the square in doubles: the first two false, the third true. Found while answering the review of plan 3, Task 10, which asked
  for the values kept in doubles to be checked: 39 of 20 000 points near a wall's side answered otherwise than OpenJDK 21.
- After: `Math.fround` of each argument. Reach: plan picking (`PlanController` asks `containsPoint`, `containsWallStartAt`,
  `containsWallEndAt` and `isMiddlePointAt` with a margin) for a point within a float's rounding of the margin. No existing unit, golden
  or e2e test changed outcome.
- Proof: the `(defect 97)` test of `tests/unit/core/model/Wall.test.mjs`, red before the fix, printed by OpenJDK 21 running `Wall.java`
  of bb90e71; after it, the 20 000 points give OpenJDK 21's answers.

### DimensionLine looked around a point within a margin square computed in doubles (2026-11-26, model refactor plan 3, final review; defect 98)

- Java: `containsShapeAtWithMargin` (`DimensionLine.java:601-607`, used by `containsPoint`, `containsStartExtensionLinetAt` and
  `containsEndExtensionLineAt`) calls `shape.intersects(x - margin, y - margin, 2 * margin, 2 * margin)` on `float` arguments, as
  `Wall.java:1157-1163` does (defect 97): whether the square reaches the line is a boolean the float operations decide (ruling PR-5).
  Printed by OpenJDK 21: the line (0,-5)-(100,-5), offset 0, does not contain (52, -7.2227254f) with a margin of 2.2227259f (the float
  square stops short of the line at -5).
- Before: the square in doubles: true. Found by the final review of plan 3 (I-1): defect 97 had been fixed in `Wall` only.
- After: `Math.fround` of each argument, as in `Wall`. Reach: plan picking (`PlanController` asks `containsPoint` and the two
  extension-line tests with a margin) for a point within a float's rounding of the margin. No existing unit, golden or e2e test changed
  outcome.
- Proof: the `(defect 98)` test of `tests/unit/core/model/DimensionLine.test.mjs`, red before the fix, printed by OpenJDK 21 running
  `DimensionLine.java` of bb90e71; after it, 20 000 points near the line give OpenJDK 21's answers (73 did not).

### DimensionLine.isAtLevel added its elevations in doubles (2026-11-26, model refactor plan 3, final review; defect 99)

- Java: `isAtLevel(Level)` (`DimensionLine.java:411-424`) compares `dimensionLineLevelElevation + Math.max(this.elevationStart,
  this.elevationEnd) > levelElevation`, a float sum rounded before the comparison, the expression of `Wall.java:723` (defect 91; ruling
  PR-5). Printed by OpenJDK 21: a line whose end is at elevation `250.3f`, on a level at `10.1f`, is not at a level at `10.1f + 250.3f`
  (`260.4f`), and is at a level at `260.39f`.
- Before: the double sum, `260.40000343...`, above `260.4f`: true. Found by the final review of plan 3 (I-2).
- After: `Math.fround(dimensionLineLevelElevation + Math.max(...)) > levelElevation`; the elevations stay doubles (P3-C). Reach: which
  dimension lines the plan draws and picks at a level (`PlanComponent.js`, `PlanController`; `HomeComponent3D.js` asks it when a level
  changes), only for a line whose highest end falls within a float's rounding of a level's elevation. No existing unit, golden or e2e test
  changed outcome.
- Proof: the `(defect 99)` test of `tests/unit/core/model/DimensionLine.test.mjs`, red before the fix, printed by OpenJDK 21.

### Room looked around a point within a margin square computed in doubles (2026-11-26, model refactor plan 3, final review; defect 100)

- Java: `containsPoint` (`Room.java:773-775`) goes through `containsShapeAtWithMargin` (`Room.java:816-822`), which calls
  `shape.intersects(x - margin, y - margin, 2 * margin, 2 * margin)` on `float` arguments, as `Wall.java:1157-1163` does (defect 97;
  ruling PR-5). Printed by OpenJDK 21: the room {{0,-5},{100,-5},{100,100},{0,100}} does not contain (52, -7.2227254f) with a margin of
  2.2227259f (the float square stops short of its side at -5).
- Before: the square in doubles: true. Found by the final review of plan 3 (I-1).
- After: `Math.fround` of each argument, as in `Wall`. Reach: plan picking (`PlanController` asks `containsPoint` with a margin) for a
  point within a float's rounding of the margin. No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 100)` test of `tests/unit/core/model/Room.test.mjs`, red before the fix, printed by OpenJDK 21 running `Room.java` of
  bb90e71; after it, 20 000 points near the room's side give OpenJDK 21's answers (73 did not).

### Polyline looked around a point within a margin square computed in doubles (2026-11-26, model refactor plan 3, final review; defect 101)

- Java: `containsPoint` (`Polyline.java:664-666`) goes through `containsShapeAtWithMargin` (`Polyline.java:687-693`), which calls
  `shape.intersects(x - margin, y - margin, 2 * margin, 2 * margin)` on `float` arguments, as `Wall.java:1157-1163` does (defect 97;
  ruling PR-5). Printed by OpenJDK 21: the polyline {{0,-5},{100,-5},{100,50}}, 1 thick (its stroke's edge at -5.5), does not contain (52,
  -10.847468f) with a margin of 5.3474693f (the float square stops short of the edge).
- Before: the square in doubles: true. Found by the final review of plan 3 (I-1).
- After: `Math.fround` of each argument, as in `Wall`. Reach: plan picking (`PlanController` asks `containsPoint` with a margin) for a
  point within a float's rounding of the margin. No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 101)` test of `tests/unit/core/model/Polyline.test.mjs`, red before the fix, printed by OpenJDK 21 running
  `Polyline.java` of bb90e71; after it, 20 000 points near the stroke's edge give OpenJDK 21's answers (71 did not).

### Compass looked around a point within a margin square computed in doubles (2026-11-26, model refactor plan 3, final review; defect 102)

- Java: `containsPoint` (`Compass.java:296-303`) calls `shape.intersects(x - margin, y - margin, 2 * margin, 2 * margin)` on `float`
  arguments, as `Wall.java:1157-1163` does (defect 97; ruling PR-5). Printed by OpenJDK 21: the compass at (0,0), 10 wide (its disc's top
  at -5), does not contain (0, -7.2227254f) with a margin of 2.2227259f (the float square stops short of the disc).
- Before: the square in doubles: true. Found by the final review of plan 3 (I-1).
- After: `Math.fround` of each argument, as in `Wall`. Reach: plan picking (`PlanController` asks the compass's `containsPoint` with a
  margin) for a point within a float's rounding of the margin. No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 102)` test of `tests/unit/core/model/Compass.test.mjs`, red before the fix, printed by OpenJDK 21 running
  `Compass.java` of bb90e71; after it, 20 000 points near the disc give OpenJDK 21's answers (70 did not).

### ObserverCamera looked around a point within a margin square computed in doubles (2026-11-26, model refactor plan 3, final review; defect 103)

- Java: `containsPoint` (`ObserverCamera.java:243-249`) calls `getShape().intersects(x - margin, y - margin, 2 * margin, 2 * margin)` on
  `float` arguments, as `Wall.java:1157-1163` does (defect 97; ruling PR-5). Printed by OpenJDK 21: the camera at (50,20), 170 high, yaw
  0, pitch 0, field of view 1 (its ellipse's top at 10.285714), does not contain (50, -0.18423334f) with a margin of 10.469948f (the float
  square stops short of the ellipse).
- Before: the square in doubles: true. Found by the final review of plan 3 (I-1); `ObserverCamera` is a stage-3 file of plan 1.
- After: `Math.fround` of each argument, as in `Wall`. Reach: plan picking (`PlanController` asks the camera's `containsPoint` with a
  margin) for a point within a float's rounding of the margin. No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 103)` test of `tests/unit/core/model/ObserverCamera.test.mjs`, red before the fix, printed by OpenJDK 21 running
  `ObserverCamera.java` of bb90e71. Of 20 000 points near the ellipse's top, 451 answered otherwise before the fix and 2 distinct points
  still do after it: there the float square ends on the ellipse's float top, `20 - getDepth() / 2` in floats (Java true), which the core
  computes in doubles (P3-C), just above (core false). That is the camera's size kept in doubles, under "Findings left unfixed" and
  carried to plan 4 (`docs/REFACTOR.md`, batch 4's item 38).

### Label.isAtLevel added its elevations in doubles (2026-11-26, model refactor plan 3, final review; defect 104)

- Java: `isAtLevel(Level)` (`Label.java:302-315`) compares `labelLevelElevation + this.elevation > levelElevation`, a float sum rounded
  before the comparison, the expression of `Wall.java:723` (defect 91; ruling PR-5). Printed by OpenJDK 21: a label at elevation `250.3f`,
  on a level at `10.1f`, is not at a level at `10.1f + 250.3f` (`260.4f`), and is at a level at `260.39f`.
- Before: the double sum, `260.40000343...`, above `260.4f`: true. Found by the final review of plan 3 (I-2); `Label` is a stage-3 file of
  plan 2.
- After: `Math.fround(labelLevelElevation + this.elevation) > levelElevation`; the elevations stay doubles (P3-C). Reach: which labels the
  plan draws and picks at a level (`PlanComponent.js`, `PlanController`; `HomeComponent3D.js` asks it when a level changes), only for a
  label whose elevation falls within a float's rounding of a level's elevation. No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 104)` test of `tests/unit/core/model/Label.test.mjs`, red before the fix, printed by OpenJDK 21.

### Java code only Java's deserialization reaches, left out (2026-11-26, model refactor plan 3, ruling PR-9)

- `Wall.symmetric` and the branch it guards (`Wall.java:65`, `:971-989`): Java builds every wall symmetric and keeps the other branch,
  by its own comment, for walls of version 3.0 read by Java's serialization ("this case may happen only for unserialized walls"). The
  JS edition reads homes from `Home.xml` only, so no wall can take that branch: the field and the branch are left out, as ruling PR-4
  left out the branches of a cleared weak reference (`TextStyle`, `Baseboard`), and the stage-1 test that wrote the private field to
  reach it went with them. A wall no longer carries an own `symmetric` property; `IncrementalHomeRecorder.js`, which sends a wall's
  own properties, no longer sends `symmetric: true`. No other test changed outcome.

### A clone read the fields its original got later (2026-11-27, model refactor plan 4, Task 1; defect 105)

- Java: `HomeObject.clone()` (`HomeObject.java:313-326`) starts with `super.clone()`, `Object.clone`, which makes a new object of the
  same class and copies each field into it; the clone shares nothing with its original afterwards. Every model class's `clone` (31
  sites in the core) starts from it.
- Before: `HomeObject.ts` made the clone with `Object.create(this)`, the original as its prototype, then copied the original's own
  fields: a field the original got after the clone was read by the clone through its prototype, and the clone was an object made from
  the original rather than an object of its class. No call of the core or the page is known to rely on it: every field of a model
  object is its own from its constructor, so only a field added later (by page code) showed it.
- After: `Object.create(Object.getPrototypeOf(this))`, an object of the original's class, then the same copy of the own fields (ruling
  P4-D of `docs/superpowers/plans/2026-11-27-model-refactor-batch4.md`). No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 105)` test of `tests/unit/core/model/HomeObject.test.mjs` (the clone's prototype is the class's; a field set on the
  original after the clone is not read by it), red before the fix.

### The PropertyChangeSupport bridge listed its registration records (2026-11-27, model refactor plan 4, Task 1; defect 106)

- Java: `java.beans.PropertyChangeSupport.getPropertyChangeListeners()` (OpenJDK, `ChangeListenerMap.getListeners()`) returns the
  listeners added for every property, then a `PropertyChangeListenerProxy` (`getPropertyName`, `getListener`) of each listener added
  for a name: the names in the order of the map's `HashMap`, each name's listeners in the order added. `getPropertyChangeListeners(String)`
  returns the listeners added for that name in the order added, none for null. A proxy given back to `addPropertyChangeListener` or
  `removePropertyChangeListener` adds or removes its listener for its name, and a named add unwraps a proxy (`ChangeListenerMap.extract`).
- Before: `sh3djs/src/core.js` (hand-written, upstream's) returned its registration records `{listener, propertyName}`, not the
  listeners; the named form returned them in reverse order, and `getPropertyChangeListeners(null)` returned the listeners added for every
  property. Reach: `HomeObject` reads only the length (unchanged); the page's only reader of the contents, `HTMLCanvas3D.js:903-914`
  (`removeNodeListeners`), compares a listed listener's `canvas3D` with its own. The one listener carrying `canvas3D`,
  `HTMLCanvas3D.js:631-644` (the `COLOR` listener of each `Light3D`), is added for a name, so it was listed as a registration record
  before and as a proxy now, neither of which has `canvas3D`: it is not removed, as before (upstream's page code, unchanged; a page-code
  lead in `docs/REFACTOR.md`, batch 4's item 40).
- After: the bridge keeps Java's map (each name's listeners, and the names with the capacity of Java's `HashMap` table, doubled past
  three quarters full or below 64 when a bucket held 8 names) and lists it as Java does; the new bridge `PropertyChangeListenerProxy`
  passes an event to its listener. Compared with OpenJDK 21 on 9 000 listings after random adds and removes (3 runs of 3 000 operations
  over 76 names, the table grown to 128): all equal. A bucket of 8 names or more in a table of 64 or more, which Java turns into a tree,
  is not reproduced. No existing unit, golden or e2e test changed outcome.
- Proof: the three `(defect 106)` tests of `tests/unit/core/PropertyChangeSupport.test.mjs`, red before the fix, printed by OpenJDK 21.

### CatalogTexture's filter cache read Object.prototype's members (2026-11-27, model refactor plan 4, Task 1; defect 107)

- Java: `CatalogTexture.getFilterCollationKeys` (`CatalogTexture.java:251-272`) keeps the criteria keys of each filter met in
  `recentFilters`, a map (`:49`, `:55`, a `WeakHashMap`): any filter text is a key of its own. Printed by OpenJDK 21 running
  `CatalogTexture.java` of bb90e71: for each of `constructor`, `toString`, `__proto__`, `hasOwnProperty` and `valueOf`, a texture named
  so matches it, one named `oak` does not, and asking again gives the same answers; `__proto__` (split on `_`) matches a texture named
  `proto`.
- Before: the cache was a plain object read by `recentFilters[filter]`, so a filter named like an `Object.prototype` member read that
  member: `constructor` and `hasOwnProperty` threw a `TypeError`, `toString` matched `oak`, and `__proto__` matched nothing and, once
  stored, replaced the cache's prototype (listed under "Findings left unfixed" by plan 2; batch 4's item 27, `CatalogTexture`'s half).
- After: a `Map` (the browser's ES2015 `Map`, declared in `sh3djs/src/core/types/sweethome3djs.d.ts`; a plain strong reference, ruling
  PR-4), read with `get` and written with `set`. In the same change `CatalogTexture`'s comparator became the `Collator` bridge at the
  PRIMARY strength (ruling P4-F; PF4-1), whose `compare` and PRIMARY key bytes are those `CatalogTexture` computed itself: no other
  answer changed. `matchesFilter` has no live caller in the page (defect 1's reach). `CatalogPieceOfFurniture`'s cache, the same idiom,
  is Task 3's. No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 107)` test of `tests/unit/core/model/CatalogTexture.test.mjs`, red before the fix, printed by OpenJDK 21.

### Transformation.getMatrix copied the cells a short matrix lacks (2026-11-27, model refactor plan 4, Task 1; defect 108)

- Java: `getMatrix()` (`Transformation.java:59-63`) reads `this.matrix[r][c]` for rows 0-2 and columns 0-3, in that order, so a matrix
  with fewer than 3 rows or a row shorter than 4 throws an `ArrayIndexOutOfBoundsException` at the first cell missing. Printed by
  OpenJDK 21 running `Transformation.java` of bb90e71: a first row of 3 values gives `Index 3 out of bounds for length 3`, a second row
  of 2 `Index 2 out of bounds for length 2`, two rows `Index 2 out of bounds for length 2`, no row or an empty first row `Index 0 out
  of bounds for length 0`; a null row a `NullPointerException`.
- Before: the JS copied `undefined` cells for a short row and threw a `TypeError` for a missing row (listed under "Findings left
  unfixed" by the final review of plan 1; batch 4's item 28, ruling PR-7).
- After: each cell is read through `Objects.checkArrayIndex` (the row, then the column), which throws Java's exception with OpenJDK's
  message; a null row still gives the runtime's `TypeError` (the rows are typed non-null). Every builder makes 3 rows of 4 values
  (defect 22's "Before"), so no live caller sees it. No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 108)` test of `tests/unit/core/model/Transformation.test.mjs`, red before the fix, printed by OpenJDK 21.

### HomeTexture hashed an image without hashCode by its text (2026-11-27, model refactor plan 4, Task 1; defect 109)

- Java: `HomeTexture.hashCode()` (`HomeTexture.java:275-284`) adds `this.image.hashCode()`; a `Content` that does not override it
  answers `Object.hashCode()`, an identity hash, so two such images hash apart (their values are left unspecified by Java).
- Before: `HomeTexture.contentHashCode` fell back to `JavaString.hashCode(content.toString())`, the hash of `[object Object]`, the same
  for every such image (batch 4's item 25: a Java-legal call reaches it, the test's `{}` image).
- After: the fallback is the bridge `System.identityHashCode`, as `CatalogTexture.hashCode` (defect 25), per ruling U-1 (what the Java
  does). Every content of the page (`URLContent` and its subclasses, `sh3djs/src/URLContent.js`) has its own `hashCode`, so no live
  caller sees it. No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 109)` test of `tests/unit/core/model/HomeTexture.test.mjs`, red before the fix.

### ObserverCamera computed its depth in doubles (2026-11-27, model refactor plan 4, Task 2; defect 110)

- Java: `getDepth()` (`ObserverCamera.java:189-197`) is a `float`: `18.6f * planScale` for a fixed size, else `getZ() * 8 / 70` (float
  operations) within [8, 25] times the plan scale. The ellipse and the rectangle of the camera (`:258-260`, `:281-283`) are built on
  it, so their top and bottom decide `containsPoint` and `intersectsRectangle` (ruling PR-5, a boolean). Printed by OpenJDK 21: the
  camera (50,20), 170 high, yaw 0, pitch 0, field of view 1 contains `(50, 9.460422f)` with a margin of `0.82529265f`, the witness
  carried by plan 3 (`docs/REFACTOR.md`, batch 4's item 38); the camera `121.09593f` high (depth `13.839535`) does not contain
  `(50, 27.433165f)` with a margin of `0.5133978f`.
- Before: the depth in doubles (`19.428571...` for 170 high): false for the first point, true for the second. Of 20 000 points near
  the item-38 camera's top (margins up to 12, the float square ending within 4 floats of the top), 20 answered otherwise.
- After: each float operation of `ObserverCamera.java:191`, `:194-195` through `Math.fround` (`46.6f`, `18.6f` as Java's float
  literals). The same 20 000 points: no difference.
- Reach: plan picking and rubber-band selection of the observer camera (`PlanController` asks `containsPoint` and
  `intersectsRectangle`), within a float's rounding of its outline; the `DEPTH` events (defect 112's kind). The plan draws the
  camera from `getPoints`, now on the float corner (defect 113). No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 110)` test of `tests/unit/core/model/ObserverCamera.test.mjs`, red before the fix, printed by OpenJDK 21 running
  `ObserverCamera.java` of bb90e71; its second point stays red with defects 111-113 fixed and this one not.

### ObserverCamera computed its width in doubles (2026-11-27, model refactor plan 4, Task 2; defect 111)

- Java: `getWidth()` (`ObserverCamera.java:175-183`), `46.6f * planScale` or `getZ() * 4 / 14` within [20, 62.5] times the plan scale,
  in floats; the left and right of the shapes follow it (ruling PR-5). Printed by OpenJDK 21: the camera (50,20), `90.24587f` high, yaw
  0 (width `25.784534`) does not contain `(66.16394f, 20)` with a margin of `3.2716706f`.
- Before: the width `25.784534999...`, a double: true.
- After: `Math.fround` on each operation of `:177`, `:180-181`. Reach: as defect 110, on the left and right of the camera, and the
  `WIDTH` events. No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 111)` test, red before the fix, printed by OpenJDK 21; it stays red with defects 110, 112 and 113 fixed and this
  one not.

### ObserverCamera computed its height in doubles (2026-11-27, model refactor plan 4, Task 2; defect 112)

- Java: `getHeight()` (`ObserverCamera.java:203-210`), `175f * planScale` or `getZ() * 15 / 14 * planScale`, float operations; `setZ`,
  `setFixedSize` and `setPlanScale` fire `HEIGHT` from the height before to the one after through `java.beans.PropertyChangeSupport`,
  which fires nothing when the two `Float`s are equal. Printed by OpenJDK 21: `setZ` from `183.01598f` to `183.01599f` fires `Z`,
  `WIDTH` and `DEPTH`, and no `HEIGHT` (the float height stays `196.08856`).
- Before: the double heights differ: a `HEIGHT` event Java does not fire (an event, ruling PR-5's kind of observable change). Of
  20 000 elevations from 0 to 300 and the next float up, 2178 keep Java's float height.
- After: `Math.fround` on each operation of `:205`, `:208`. Reach: a listener of the camera hears one `HEIGHT` event more; the page's
  (`PlanComponent.js:830`, which revalidates the plan, and `IncrementalHomeRecorder.js:276`, which marks the camera changed) also hear
  the `Z` change of the same call, so nothing they do differs; the height itself differed within a float's rounding. No existing unit,
  golden or e2e test changed outcome.
- Proof: the `(defect 112)` test, red before the fix, printed by OpenJDK 21.

### ObserverCamera's shapes started at a corner computed in doubles (2026-11-27, model refactor plan 4, Task 2; defect 113)

- Java: the ellipse and the rectangle of the camera (`ObserverCamera.java:258-260`, `:281-283`) start at
  `(getX() - getWidth() / 2, getY() - getDepth() / 2)`, float differences (ruling PR-5). Printed by OpenJDK 21: the camera at
  `(-197.1756f, 371.7679f)`, `181.09576f` high, yaw 0 (its left at `-223.04642`) does not contain `(-223.47041f, 371.7679f)` with a
  margin of `0.42399478f`.
- Before: the corner in doubles: true; with defects 110-112 fixed and this one not, 112 of 20 000 random cameras' points near the four
  sides answered otherwise, top and left.
- After: `getXLeft()` and `getYTop()`, `Math.fround` of each operation, used by both shapes. Reach: as defect 110, on the top and left
  sides of the camera, and the corners `getPoints` returns. No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 113)` test, red before the fix, printed by OpenJDK 21.

### Compass's disc started at a corner computed in doubles (2026-11-27, model refactor plan 4, Task 2; defect 114)

- Java: `intersectsRectangle` and `containsPoint` (`Compass.java:288`, `:297`) test the disc `Ellipse2D.Float(getX() - getDiameter() / 2,
  getY() - getDiameter() / 2, getDiameter(), getDiameter())`, whose corner is a float difference (ruling PR-5, a boolean). Printed by
  OpenJDK 21: the compass at `(479.98434f, -129.70135f)`, `262.53812f` wide, contains `(479.98434f, 10.282029f)` with a margin of
  `8.714312f`.
- Before: the corner in doubles: false. Of 45 000 compasses (random centres, diameters and north directions at the scales of a plan,
  of `1E-38` and of `1E35`; a point near one of the four sides, within 4 floats of the margin square's edge), 1109 answered otherwise.
- After: `getXLeft()` and `getYTop()`, `Math.fround` of each operation, for the disc and the points (defect 115). The same 45 000
  points: no difference, `intersectsRectangle` included. Reach: plan picking and rubber-band selection of the compass (`PlanController`
  asks both), within a float's rounding of its disc. No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 114)` test of `tests/unit/core/model/Compass.test.mjs`, red before the fix, printed by OpenJDK 21 running
  `Compass.java` of bb90e71.

### Compass.getPoints computed its corner in doubles and did not round the points to floats (2026-11-27, model refactor plan 4, Task 2; defect 115)

- Java: `getPoints()` (`Compass.java:259-277`) rotates `Rectangle2D.Float(getX() - getDiameter() / 2, ...)`, a float corner, and reads
  each point with `currentSegment(float[])`, a float (batch 4's item 4). A point near the centre's axes is a difference of large
  coordinates, so a float step of the corner is a large part of it: beyond P3-C's tolerance (ruling PR-5). Printed by OpenJDK 21: the
  compass at `(-310.21677f, 99.42419f)`, `147.54494f` wide, north `4.240327f` has the third point `(-278.05872, 0.17392308)`; the
  compass at `(-408.98062f, -55.12949f)`, `133.33665f` wide, north `1.429755f` the second point `(-333.60245, 1.5049604)`.
- Before: `0.17392986...` and `1.5049835...`, `3.9E-5` and `1.5E-5` relative off. Of the 45 000 compasses of defect 114, 419 had a
  coordinate beyond `1E-5` relative; with the corner in floats and the points not rounded, 181; the first witness needs the corner,
  the second the corner and the rounding.
- After: the float corner of defect 114 and `Math.fround` on each coordinate read. 180 of the 45 000 still have a coordinate beyond
  `1E-5` and the points are bit-equal to Java's for 17 766 of them: `java.awt.geom.RectIterator.currentSegment(float[])` adds the width and
  the height to the corner in floats (`x + w`, `y + h`) before the transform, and `geom.js`'s iterator adds in doubles (page library,
  ruling P4-E; fixed since by defect 172, the bridge `Path2DFloat`). Reach: the compass's rotation and resize indicators, which `PlanComponent.js:5254`
  draws and `PlanController.ts:5140`, `:5163` pick from `getPoints`. No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 115)` test, red before the fix, printed by OpenJDK 21.

### Room.getXCenter halved a double sum (2026-11-27, model refactor plan 4, Task 2; defect 116)

- Java: `getXCenter()` (`Room.java:459-467`) returns `(xMin + xMax) / 2`, a float sum halved in floats (batch 4's item 4); the name and
  the area are drawn and picked around it (`isNameCenterPointAt`, `isAreaCenterPointAt`, `:796-809`: ruling PR-5, a boolean). Printed by
  OpenJDK 21: the room `[[-141.24475, -29.28538], [478.58887, 465.7498], [-159.2972, 402.6448]]` (offsets 0) has its center at
  `(159.64584, 218.23221)`, and its name and its area at `(164.37085f, 218.23221f)` with a margin of `4.7250075f`.
- Before: the double half `159.645843505...`: both false. Of 45 000 rooms (3 to 6 random points at the scales of a plan, of `1E-3` and of
  `1E30`, with a point near the name or area centre, within 4 floats of the margin), 550 answered otherwise for the name and 518 for the
  area before defects 116-119, none after; with only this one left, 73 of the 20 000 at a plan's scale.
- After: `Math.fround(Math.fround(xMin + xMax) / 2)`. Reach: the plan's name and area labels (`PlanComponent.js:2114`, `:3613`, `:3632`),
  the 3D view's room centre (`HomeComponent3D.js:595`) by a float's rounding, and the picking of those labels (`PlanController.ts:4079`,
  `:4118`). No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 116)` test of `tests/unit/core/model/Room.test.mjs`, red before the fix, printed by OpenJDK 21 running `Room.java` of
  bb90e71; it stays red with defects 117-121 fixed and this one not.

### Room.getYCenter halved a double sum (2026-11-27, model refactor plan 4, Task 2; defect 117)

- Java: `getYCenter()` (`Room.java:472-480`), the same in y. Printed by OpenJDK 21: the room `[[358.58276, -197.5941], [171.80739,
  202.8899], [193.85165, 466.71375]]` (offsets 0) has its center at `(265.19507, 134.55981)`, and its name and area at
  `(265.195f, 126.772316f)` with a margin of `7.7875004f`.
- Before: both false (with only this one left, 65 of the 20 000). After: as defect 116. Reach: as defect 116. No existing unit, golden or
  e2e test changed outcome.
- Proof: the `(defect 117)` test, red before the fix, printed by OpenJDK 21; it stays red with the other Room defects fixed.

### Room.isNameCenterPointAt subtracted in doubles (2026-11-27, model refactor plan 4, Task 2; defect 118)

- Java: `isNameCenterPointAt` (`Room.java:796-799`) compares `Math.abs(x - getXCenter() - getNameXOffset())` with the margin, float
  differences (ruling PR-5, a boolean; the same kind as defect 97: a float rounding down onto the margin). Printed by OpenJDK 21: the room
  `[[492.41556, 488.1371], [-346.69232, 1.4346797], [317.90005, -467.40918]]` (offsets 0, center `(72.86162, 10.363953)`) has its name
  at `(72.86162f, 1.1650339f)` with a margin of `9.198918f`: `y - getYCenter()` is the float `-9.198918`.
- Before: the double difference, just beyond the margin: false (with only this one left, 122 of the 20 000). After: `Math.fround` of
  each difference. Reach: picking a room's name in the plan (`PlanController.ts:4079`). No existing unit, golden or e2e test changed
  outcome.
- Proof: the `(defect 118)` test, red before the fix, printed by OpenJDK 21.

### Room.isAreaCenterPointAt subtracted in doubles (2026-11-27, model refactor plan 4, Task 2; defect 119)

- Java: `isAreaCenterPointAt` (`Room.java:806-809`), the same with the area offsets. Printed by OpenJDK 21: the room and point of defect
  118, true. Before: false (122 of the 20 000 with only this one left). After: as defect 118. Reach: picking a room's area in the plan
  (`PlanController.ts:4118`). No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 119)` test, red before the fix, printed by OpenJDK 21.

### Room.getPointIndexAt subtracted in doubles (2026-11-27, model refactor plan 4, Task 2; defect 120)

- Java: `getPointIndexAt` (`Room.java:782-789`) compares `Math.abs(x - points[i][0])` and `Math.abs(y - points[i][1])` with the margin,
  float differences (ruling PR-5, an integer). Printed by OpenJDK 21: the room `[[267.53818, -12.740788], [291.5222, -280.3512],
  [216.91638, 6.526262]]` finds its point 2 at `(216.91638f, 1.4462159f)` with a margin of `5.0800457f`.
- Before: `-1`. Of the 45 000 rooms of defect 116 (a point within 4 floats of a vertex's margin), 55 answered otherwise; none after.
- After: `Math.fround` of each difference. Reach: the plan's resize indicator of a selected room and dragging its points
  (`PlanController.ts:4060`, `:4159`, `:4171`). No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 120)` test, red before the fix, printed by OpenJDK 21.

### Room.getArea read the outlines of a crossed room as doubles (2026-11-27, model refactor plan 4, Task 2; defect 121)

- Java: `getArea()` of a room that is not one polygon (`Room.java:698-729`) reads each point of the outlines of `new Area(getShape())`
  with `currentSegment(float[])` (batch 4's item 4), so the crossing points `Area` computes are rounded to floats before the signed
  areas. For a small crossed room far from the origin that rounding is a large part of it (ruling PR-5, beyond P3-C's tolerance).
  Printed by OpenJDK 21: the crossed room `[[-145.44786, -26.160477], [-145.32863, -26.090225], [-145.32863, -26.160477],
  [-145.44786, -26.155685]]` has an area of `0.003938906`.
- Before: `0.0039389557...`, `1.3E-5` relative off. Of 20 000 small crossed rooms (bowties and pentagrams of 0.01 to 10 cm, up to 5E4 cm
  from the origin, 9969 not singular), 3958 had an area beyond `1E-5` relative of Java's and 8268 differed; none after (all 20 000
  bit-equal; the 45 000 rooms of defect 116: two of the 5000 at a scale of `1E30` differ in the last bit, within the tolerance).
- After: `Math.fround` of each coordinate read. Reach: the area the plan shows (`PlanComponent.js:2124`) and the rooms the 3D view
  keeps (`Object3DBranch.js:224`, `ModelManager.js:1414`), for crossed rooms. No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 121)` test, red before the fix, printed by OpenJDK 21.

### The DimensionLine float search (2026-11-27, model refactor plan 4, Task 2; defects 122-132)

The DimensionLine search (defects 122-132): 70 000 lines (random ends, offsets, pitches and end marks, a third of them between two
elevations, at the scales of a plan, of `1E-2`, of `1E20` and of `1E-21`; a point near the middle, an extension line's end, one of
the four end-mark points or the dimension line's end, on the margin square's edge or circle within 4 floats), compared with
`DimensionLine.java` of bb90e71 under OpenJDK 21. Before, the answers differed 120 times for `isMiddlePointAt`, 80 and 58 for the
extension lines, 1143, 1164, 1059 and 1057 for the top, right, bottom and left points (most at `1E20`, where `margin * margin`
overflows to `Infinity` in floats), 144 for `containsPoint`; 12 lines had a point and 19 a length beyond `1E-5` relative. After: the
lengths and the points are bit-equal to Java's, every answer is Java's but 4 `containsPoint` of lines between two elevations, whose
end-mark circle `geom.js`'s `GeneralPath` keeps in doubles where Java's rounds it to floats (ruling P4-E, as defect 113's bottom and
right sides; fixed since by defect 173, the bridge `Path2DFloat`). Each defect's test stays red with the others fixed and this one not.

### DimensionLine took the angle of the double differences of its ends (2026-11-27, model refactor plan 4, Task 2; defect 122)

- Java: every method that turns by the line's angle (`DimensionLine.java:434`, `:471`, `:489`, `:506`, `:524`, `:543`, `:564`, `:583`,
  `:616`) takes `Math.atan2(this.yEnd - this.yStart, this.xEnd - this.xStart)`, of float differences (ruling PR-5). Printed by OpenJDK 21:
  the line `(-115.39707, -186.5003, 64.340256) - (120.82398, 120.14117, 64.340256)`, offset `48.46397`, has its middle at
  `(-35.679485f, -10.690002f)` with a margin of `7.0864086f`.
- Before: the differences in doubles, so an angle a last bit away: false.
- After: `getAngleInPlan()` takes `Math.fround` of each difference. Reach: every hit test of a dimension line in the plan and its points (the defects below). No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 122)` test of `tests/unit/core/model/DimensionLine.test.mjs`, red before the fix, printed by OpenJDK 21 running
  `DimensionLine.java` of bb90e71.

### DimensionLine.getLength was computed in doubles (2026-11-27, model refactor plan 4, Task 2; defect 123)

- Java: `getLength()` (`DimensionLine.java:294-299`) squares and sums float differences in floats and casts the square root to a float
  (batch 4's item 4; ruling PR-5, a value beyond P3-C's tolerance). Printed by OpenJDK 21: the line (0,0) - (3e19f,0) is `Infinity`
  long, its square being above the largest float, and (0,0) - (1e-23f,0) is 0 long, its square below the smallest.
- Before: the double lengths `3E19` and `1E-23`. At a plan's scale every length of the 70 000 lines was within a float's rounding of
  Java's (P3-C); 19 lines of the `1E-21` scale were beyond `1E-5` relative.
- After: each operation through `Math.fround`. Reach: the length the plan writes along the line (`PlanComponent.js:2158`, `:4903`), the 3D view's (`DimensionLine3D.js:55`) and the
  dimension dialog (`DimensionLineController.ts:458`); `PlanController.ts:2768`, `:17607` drop the dimension lines shorter than
  `0.01`, where Java compares with `0.01f` (a controller mismatch, under "Findings left unfixed"). No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 123)` test of `tests/unit/core/model/DimensionLine.test.mjs`, red before the fix, printed by OpenJDK 21 running
  `DimensionLine.java` of bb90e71.

### DimensionLine.getPoints moved its ends in doubles (2026-11-27, model refactor plan 4, Task 2; defect 124)

- Java: `getPoints()` (`DimensionLine.java:431-442`) moves the ends by `(float)-Math.sin(angle) * offset` and `(float)Math.cos(angle) *
  offset`, float products, as float sums (batch 4's item 4). A moved end near an axis is a difference of large coordinates, so the
  rounding is a large part of it (ruling PR-5, beyond P3-C's tolerance). Printed by OpenJDK 21: the line `(-24.05156, -367.86826) -
  (-410.8751, 482.01077)`, offset `-26.482992`, has the second point `(0.052164078, -356.8974)`.
- Before: that point `1E-4` relative off.
- After: the products and the sums through `Math.fround`, by `offsetX` and `offsetY`, shared with the methods below. Reach: the rectangle `HomeController3D.ts:1261` reads. No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 124)` test of `tests/unit/core/model/DimensionLine.test.mjs`, red before the fix, printed by OpenJDK 21 running
  `DimensionLine.java` of bb90e71.

### DimensionLine.isMiddlePointAt computed in doubles (2026-11-27, model refactor plan 4, Task 2; defect 125)

- Java: `isMiddlePointAt` (`DimensionLine.java:469-480`) computes the middle `(xStart + xEnd) / 2 + dx` and `Math.abs(x - xMiddle)` in floats
  (ruling PR-5, a boolean). Printed by OpenJDK 21: the line `(-478.79636, -399.3698) - (-265.50305, -201.13445)`, offset 0, has not its
  middle at `(-366.5378f, -300.2521f)` with a margin of `5.6119018f`.
- Before: true.
- After: each operation through `Math.fround`. Reach: picking a dimension line's middle in the plan (`PlanController.ts:4324`). No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 125)` test of `tests/unit/core/model/DimensionLine.test.mjs`, red before the fix, printed by OpenJDK 21 running
  `DimensionLine.java` of bb90e71.

### DimensionLine.containsStartExtensionLinetAt ended its extension line at a double sum (2026-11-27, model refactor plan 4, Task 2; defect 126)

- Java: `containsStartExtensionLinetAt` (`DimensionLine.java:487-497`) tests `Line2D.Float(xStart, yStart, xStart + (float)-Math.sin(angle) *
  offset, ...)`, float operations (ruling PR-5). Printed by OpenJDK 21: the line `(452.8479, 427.44678) - (266.5744, 132.10791)`, offset
  `28.10194`, contains `(482.94333f, 412.45526f)` with a margin of `6.326243f` on its start extension line.
- Before: false.
- After: the end of the extension line through `Math.fround`. Reach: picking the start extension line (`PlanController.ts:4284`). No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 126)` test of `tests/unit/core/model/DimensionLine.test.mjs`, red before the fix, printed by OpenJDK 21 running
  `DimensionLine.java` of bb90e71.

### DimensionLine.containsEndExtensionLineAt ended its extension line at a double sum (2026-11-27, model refactor plan 4, Task 2; defect 127)

- Java: `containsEndExtensionLineAt` (`DimensionLine.java:504-514`), the same at the end. Printed by OpenJDK 21: the line `(432.91895,
  183.13103) - (393.9048, -216.41718)`, offset `-26.818727`, contains `(367.213f, -204.22908f)` with a margin of `9.581755f` on its end
  extension line.
- Before: false.
- After: as defect 126 (one helper, `containsExtensionLineAt`). Reach: picking the end extension line (`PlanController.ts:4304`). No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 127)` test of `tests/unit/core/model/DimensionLine.test.mjs`, red before the fix, printed by OpenJDK 21 running
  `DimensionLine.java` of bb90e71.

### DimensionLine.isTopPointAt computed its point and the margin square in doubles (2026-11-27, model refactor plan 4, Task 2; defect 128)

- Java: `isTopPointAt` (`DimensionLine.java:521-533`) moves the start by `(float)-Math.sin(angle) * (offset - endMarkSize / 2 * side)`, float operations, as float sums, and compares the
  squared distance with `margin * margin`, a float (ruling PR-5, a boolean; at `1E20` the float square is `Infinity`). Printed by
  OpenJDK 21: the elevation line at `(345.2319, 327.42575)`, from `112.83831` to `39.31203`, pitch `6.2532334`, offset 0, has its top point at `(345.38165f, 338.02234f)` with a margin of `5.598818f`.
- Before: false.
- After: each operation through `Math.fround` (the moved start and the square in `isStartMovedByAt`, shared by the four). Reach: picking the end marks of an elevation dimension line in the plan (`PlanController.ts:4324`). No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 128)` test of `tests/unit/core/model/DimensionLine.test.mjs`, red before the fix, printed by OpenJDK 21 running
  `DimensionLine.java` of bb90e71.

### DimensionLine.isRightPointAt computed its point and the margin square in doubles (2026-11-27, model refactor plan 4, Task 2; defect 129)

- Java: `isRightPointAt` (`DimensionLine.java:540-554`) moves the start by `-sin * offset + cos * endMarkSize / 2` of float `sin` and `cos`, float operations, as float sums, and compares the
  squared distance with `margin * margin`, a float (ruling PR-5, a boolean; at `1E20` the float square is `Infinity`). Printed by
  OpenJDK 21: the elevation line at `(369.8811, -472.19315)`, from `161.20226` to `221.75342`, pitch `3.524038`, offset 0, has its right point at `(365.24234f, -478.64282f)` with a margin of `4.583713f`.
- Before: false.
- After: each operation through `Math.fround` (the moved start and the square in `isStartMovedByAt`, shared by the four). Reach: picking the end marks of an elevation dimension line in the plan (`PlanController.ts:4385`). No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 129)` test of `tests/unit/core/model/DimensionLine.test.mjs`, red before the fix, printed by OpenJDK 21 running
  `DimensionLine.java` of bb90e71.

### DimensionLine.isBottomPointAt computed its point and the margin square in doubles (2026-11-27, model refactor plan 4, Task 2; defect 130)

- Java: `isBottomPointAt` (`DimensionLine.java:561-573`) moves the start by `(float)-Math.sin(angle) * (offset + endMarkSize / 2 * side)`, float operations, as float sums, and compares the
  squared distance with `margin * margin`, a float (ruling PR-5, a boolean; at `1E20` the float square is `Infinity`). Printed by
  OpenJDK 21: the elevation line `(336.11166, -79.95551, 92.74826) - (67.90449, -25.942055, 73.027565)`, offset 0, has its bottom point at `(337.12518f, -75.7089f)` with a margin of `0.6555078f`.
- Before: false.
- After: each operation through `Math.fround` (the moved start and the square in `isStartMovedByAt`, shared by the four). Reach: picking the end marks of an elevation dimension line in the plan (`PlanController.ts:4344`). No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 130)` test of `tests/unit/core/model/DimensionLine.test.mjs`, red before the fix, printed by OpenJDK 21 running
  `DimensionLine.java` of bb90e71.

### DimensionLine.isLeftPointAt computed its point and the margin square in doubles (2026-11-27, model refactor plan 4, Task 2; defect 131)

- Java: `isLeftPointAt` (`DimensionLine.java:580-594`) moves the start by `-sin * offset - cos * endMarkSize / 2` of float `sin` and `cos`, float operations, as float sums, and compares the
  squared distance with `margin * margin`, a float (ruling PR-5, a boolean; at `1E20` the float square is `Infinity`). Printed by
  OpenJDK 21: the elevation line `(-14.009267, 128.90681, 253.08247) - (391.73346, -212.2674, 169.56348)`, offset 0, has its left point at `(-15.929155f, 132.1247f)` with a margin of `1.9070076f`.
- Before: false.
- After: each operation through `Math.fround` (the moved start and the square in `isStartMovedByAt`, shared by the four). Reach: picking the end marks of an elevation dimension line in the plan (`PlanController.ts:4364`). No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 131)` test of `tests/unit/core/model/DimensionLine.test.mjs`, red before the fix, printed by OpenJDK 21 running
  `DimensionLine.java` of bb90e71.

### DimensionLine's shape was built on ends moved in doubles (2026-11-27, model refactor plan 4, Task 2; defect 132)

- Java: `getShape()` (`DimensionLine.java:612-637`) builds its lines and its end-mark circle from `xStart + dx`, ..., float sums of float
  products (ruling PR-5, through `containsPoint` and `intersectsRectangle`). Printed by OpenJDK 21: the line `(433.7852, 170.4846) -
  (-486.8877, -59.384766)`, offset `2.7404966`, does not contain `(436.7725f, 167.82576f)` with a margin of `2.3234444f`.
- Before: true.
- After: the moved ends and the circle's corner through `Math.fround`. Reach: plan picking and rubber-band selection of dimension lines (`PlanController` asks `containsPoint` and `intersectsRectangle`). No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 132)` test of `tests/unit/core/model/DimensionLine.test.mjs`, red before the fix, printed by OpenJDK 21 running
  `DimensionLine.java` of bb90e71.

### The Wall float search (2026-11-27, model refactor plan 4, Task 2; defects 133-137)

45 000 walls (random ends and thicknesses, a third of them round, at the scales of a plan, of `1E-3` and of `2E35`; a point within 4
floats of the margin square's edge around an end of the middle line), compared with `Wall.java` of bb90e71 under OpenJDK 21. Before:
457 `isMiddlePointAt` answers differed (plan 3's 20 000 points, not aimed at the middle line's ends, had found none); every length and
distance and 23 542 centers differed from Java's floats in their last bits, all within P3-C's tolerance at these scales. After:
every answer is Java's and every value bit-equal. Each defect's test stays red with the others fixed and this one not.

### Wall.getLength was not rounded to a float (2026-11-27, model refactor plan 4, Task 2; defect 133)

- Java: `getLength()` (`Wall.java:222-232`) is `(float)Point2D.distance(...)` for a straight wall and `Math.abs(arcExtent) * (float)radius`,
  a float product, for a round one (batch 4's item 4). Ruling PR-5: a float `RoomController.java:1212-1213` compares with half a
  thickness (the JS compares the double), and a length above the largest float. Printed by OpenJDK 21: the wall `(0,0) - (1,1)` is
  `1.4142135` long, not longer than half of `2.828427f`; the wall `(-3e38f, 0) - (3e38f, 0)` is `Infinity` long.
- Before: `1.41421356...`, longer than `1.4142135`, and `6E38`.
- After: `Math.fround` of the distance, the radius and the product. Reach: `RoomController.ts:1106` (the room detection's split
  walls), `WallController.ts:731`, `:1189` (the wall dialog's length). No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 133)` test of `tests/unit/core/model/Wall.test.mjs`, red before the fix, printed by OpenJDK 21 running `Wall.java`
  of bb90e71.

### Wall.getStartPointToEndPointDistance was not rounded to a float (2026-11-27, model refactor plan 4, Task 2; defect 134)

- Java: `(float)Point2D.distance(...)` (`Wall.java:238-240`, batch 4's item 4). Printed by OpenJDK 21: `Infinity` for the wall
  `(-3e38f, 0) - (3e38f, 0)`, `1.4142135` for `(0,0) - (1,1)`.
- Before: `6E38` and `1.41421356...`. After: `Math.fround`. Reach: the arcs the plan draws (`PlanComponent.js:3805`) and
  `PlanController.ts:2428`, `:2439`, `:2454` (`> 0`). No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 134)` test, red before the fix, printed by OpenJDK 21.

### Wall.getXArcCircleCenter of a straight wall halved a double sum (2026-11-27, model refactor plan 4, Task 2; defect 135)

- Java: `(this.xStart + this.xEnd) / 2` (`Wall.java:270-276`), float operations (batch 4's item 4; ruling PR-5, a value beyond P3-C's
  tolerance only where the float sum overflows: at a plan's scale the half is exact). Printed by OpenJDK 21: the wall
  `(3e38f, 3e38f) - (3e38f, 3e38f)` has its center at `(Infinity, Infinity)`.
- Before: `3E38`. After: `Math.fround` of the sum and the half. Reach: the plan's and the 3D view's wall arcs and
  `HomePieceOfFurniture.ts:2334`, by nothing at a plan's scale. No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 135)` test, red before the fix, printed by OpenJDK 21.

### Wall.getYArcCircleCenter of a straight wall halved a double sum (2026-11-27, model refactor plan 4, Task 2; defect 136)

- Java: `(this.yStart + this.yEnd) / 2` (`Wall.java:283-289`). Printed by OpenJDK 21: `Infinity` for the wall of defect 135. Before: `3E38`.
  After, reach: as defect 135. No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 136)` test, red before the fix, printed by OpenJDK 21.

### Wall.isMiddlePointAt ended its middle line at double halves (2026-11-27, model refactor plan 4, Task 2; defect 137)

- Java: `isMiddlePointAt` (`Wall.java:1114-1126`) tests `Line2D.Float((points[i - 1][0] + points[i][0]) / 2, ...)`, float halves of float
  sums (batch 4's item 4; ruling PR-5, a boolean). Printed by OpenJDK 21: the wall `(-443.12994f, 59.841095f) - (-132.00363f, 382.2352f)`,
  `27.399317f` thick, has its middle line from `(-277.70892, 211.52481)` to `(-297.42462, 230.55148)` and its middle point at
  `(-277.70886f, 211.165f)` with a margin of `0.3598276f`.
- Before: false. After: `Math.fround` of each sum and half. Reach: picking a wall's middle in the plan (`PlanController.ts:3855`). No
  existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 137)` test, red before the fix, printed by OpenJDK 21.

### The Polyline float search (2026-11-27, model refactor plan 4, Task 2; defects 138-140)

27 000 polylines (2 to 8 points at the scales of a plan and of `1E-3`, and 2000 of up to 400 points; half curved, a third closed; a point
within 4 floats of a vertex's margin), compared with `Polyline.java` of bb90e71 under OpenJDK 21. Before: 16 `getPointIndexAt` answers
differed (`PlanController.ts:4418`) and every length differed from Java's float in its last bits, all within P3-C's tolerance; a random polyline of up to 4000
points stayed within `7.2E-6` relative, but a long zigzag of 5000 short segments is `6.2E-5` off (defect 138). After: every answer is
Java's and every length bit-equal to Java's, curved polylines included (`geom.js`'s flattening iterator gives Java's points).

### Polyline.getLength read the flattened points as doubles and summed them in a double (2026-11-27, model refactor plan 4, Task 2; defect 138)

- Java: `getLength()` (`Polyline.java:626-647`) reads each point of the flattened path with `currentSegment(float[])` and adds each
  distance to a `float` length (`length +=`, a float sum; batch 4's item 4). The float sum's rounding grows with the number of segments
  (ruling PR-5, beyond P3-C's tolerance). Printed by OpenJDK 21: the zigzag polyline of 5000 points `(0 or 1.3f, i * 0.01f)` is
  `6498.49` long.
- Before: `6498.892...`, the double sum, `6.2E-5` relative off.
- After: `Math.fround` on each coordinate read and on each sum. Reach: no caller in the core or the page reads `Polyline.getLength`
  today. No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 138)` test of `tests/unit/core/model/Polyline.test.mjs`, red before the fix, printed by OpenJDK 21 running
  `Polyline.java` of bb90e71.

### Polyline computed the control points of its curves in doubles (2026-11-27, model refactor plan 4, Task 2; defect 139)

- Java: `getPolylinePath()` (`Polyline.java:698-731`) computes the vectors `nextPoint - previousPoint` and `point - nextNextPoint`, their
  quotients by `3.625f` and the control points of each `CubicCurve2D.Float` in floats (ruling PR-5). At a plan's scale this moves a
  curved polyline's length in its last bits only (6248 of the 13 441 curved polylines of the search were not bit-equal with defect 138
  fixed and this one not, none beyond P3-C's tolerance); the witness is a float overflow. Printed by OpenJDK 21: the curved polyline
  `[[-1e38f, 0], [0, 1e37f], [3e38f, 0]]` is `NaN` long (`-1e38f - 3e38f` is `-Infinity` in floats, and so is a control point).
- Before: a finite length (`Infinity` with defect 138 fixed).
- After: `Math.fround` on each vector, quotient and control point. Reach: the curved polylines' length and shape (`containsPoint`,
  `intersectsRectangle`), by a float's rounding of the control points. No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 139)` test, red before the fix, printed by OpenJDK 21.

### Polyline.getPointIndexAt subtracted in doubles (2026-11-27, model refactor plan 4, Task 2; defect 140)

- Java: `getPointIndexAt` (`Polyline.java:673-680`) compares `Math.abs(x - points[i][0])` with the margin, float differences (ruling
  PR-5, an integer; defect 120's mismatch). Printed by OpenJDK 21: the polyline `[[25.79854, 15.851497], [-0.69792145, 21.213947],
  [28.401527, 19.61113]]` finds its point 1 at `(-2.300339f, 21.213951f)` with a margin of `1.6024175f`.
- Before: `-1`. After: `Math.fround` of each difference. Reach: the plan's resize indicator of a selected polyline and dragging its
  points (`PlanController`). No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 140)` test, red before the fix, printed by OpenJDK 21.

### Label.containsPoint subtracted in doubles (2026-11-27, model refactor plan 4, Task 2; defect 141)

- Java: `containsPoint` (`Label.java:341-343`) compares `Math.abs(x - this.x)` and `Math.abs(y - this.y)` with the margin, float
  differences (ruling PR-5, a boolean; defects 120 and 140's mismatch, found by the same search, in a stage-3 class outside Task 2's
  six). Printed by OpenJDK 21: the label at `(-2.9847293f, 422.81772f)` contains `(0.15209916f, 422.81772f)` with a margin of
  `3.1368284f`. Of 20 000 points within 4 floats of random labels' margin squares, 36 answered otherwise.
- Before: false. After: `Math.fround` of each difference. Reach: plan picking of labels (`PlanController.ts:4512`). No existing unit,
  golden or e2e test changed outcome.
- Proof: the `(defect 141)` test of `tests/unit/core/model/Label.test.mjs`, red before the fix, printed by OpenJDK 21 running
  `Label.java` of bb90e71.

### CatalogPieceOfFurniture.compareTo compared names with case and accents (2026-11-27, model refactor plan 4, Task 3; defect 142)

- Java: `CatalogPieceOfFurniture.java:84-85`, `COMPARATOR = Collator.getInstance(); COMPARATOR.setStrength(Collator.PRIMARY)`, which
  ignores case and accents; `compareTo` (`:1234-1243`) compares the names with it, then puts the unmodifiable piece first.
  `FurnitureCategory.add` places each piece by a binary search with `compareTo` (`FurnitureCategory.java:87-94`). Printed by OpenJDK
  21 (`en_US`): `"chair"` against `"Chair"` and `"chaise"` against `"Chaisé"` 0; the pieces `Table, Chair, armchair, Armchair, Sofa,
  chair` added in that order give `Armchair, armchair, chair, Chair, Sofa, Table`.
- Before: the converted comparator's `compare` was `localeCompare` at its default sensitivity (case and accents told apart), as
  `CatalogTexture`'s was before defect 26: the same pieces gave `armchair, Armchair, chair, Chair, Sofa, Table`. Live: the order of the
  pieces of a category in the page's furniture catalog, for names that differ only by case or accents (carry item 7).
- After: `COMPARATOR` is the PRIMARY `Collator` bridge of `src/core.js` (ruling P4-F; the one `CatalogTexture` moved to in plan 4,
  Task 1), whose collation keys the filter already read (the converted object's own `getCollationKey` made the same bytes, defect 1).
  The bridge is ICU's, not Java's `RuleBasedCollator` table (ruling PF4-5; "Findings left unfixed" lists where they differ); the tests
  use names both order alike.
- Proof: the two `(defect 142)` tests of `tests/unit/core/model/CatalogPieceOfFurniture.test.mjs`, red before the fix (`-1 !== 0`;
  the category order above). Golden files unchanged.

### CatalogPieceOfFurniture's filter cache read Object.prototype (2026-11-27, model refactor plan 4, Task 3; defect 143)

- Java: `CatalogPieceOfFurniture.java:81`, `:86`, `recentFilters` is a `Map` of the filters met; `getFilterCollationKeys`
  (`:1270-1295`) reads and fills it. Printed by OpenJDK 21: `"Constructor kit"` matches `"constructor"`, `"toString"` matches
  `"toString"`, `"Proto x"` matches `"__proto__"` (split into `proto`).
- Before: a plain object (`{}`), read with JSweet's `m[k]`: `"constructor"` read `Object` and `"toString"` a function, taken for cached
  keys, and `matchesFilter` threw a `TypeError`; `"__proto__"` read `Object.prototype` and answered false. The same idiom as defect 107
  (`CatalogTexture`, carry item 27). Reach: none today, `matchesFilter` has no caller in the core or the page (defect 1's reach).
- After: a `Map` (the browser's ES2015 `Map`, declared for the ES5 library in plan 4, Task 1).
- Proof: the `(defect 143)` test, red before the fix (`TypeError: Cannot read properties of undefined (reading 'length')`).

### CatalogPieceOfFurniture read the property named "null" for a null name (2026-11-27, model refactor plan 4, Task 3; defects 144-146)

- Java: `getProperty`, `getContentProperty` and `isContentProperty` (`CatalogPieceOfFurniture.java:1161-1198`) read
  `this.properties.get(name)`, an empty, singleton or hash map: `get(null)` reads only a null key, which no map the JS edition can be
  given holds. Printed by OpenJDK 21: beside a property named `"null"`, `getProperty(null)` and `getContentProperty(null)` null,
  `isContentProperty(null)` false (carry item 19).
- Before: JSweet's `m[k]` read the key `"null"` for a null name: the property or content named `"null"`. One defect per method: 144
  `getProperty`, 145 `getContentProperty`, 146 `isContentProperty`. No live caller passes a null name.
- After: a null name reads null (false), first thing in each method.
- Proof: the `(defect 144)`, `(defect 145)` and `(defect 146)` tests, red before the fix.

### A catalogue piece dropped a property or content named __proto__ (2026-11-27, model refactor plan 4, Task 3; defect 147)

- Java: the constructor merges the properties and contents given in one map (`CatalogPieceOfFurniture.java:803-830`): any `String` is a
  key. Printed by OpenJDK 21: a `HashMap` of `"__proto__" -> "p"` and `"a" -> "b"` gives `getProperty("__proto__")` `"p"` and the
  names `[__proto__, a]`.
- Before: the merge copied each entry by assignment (`o[k] = ...`, `r[p] = o[p]`, `m[i] = n[i]`), and an assignment to `__proto__`
  sets the map's prototype: the entry was lost (a string ignored, a content made the prototype). Found by the model refactor (the
  stage-1 test of the map merge). No live caller makes such a map: the page's reader assigns its additional properties the same way
  (page code, carry item 23).
- After: each entry is put with `Object.defineProperty` (enumerable, writable, configurable), an own key whatever its name, as
  `HomeObject`'s properties are since defect 32; the map stays a plain object for the recorders.
- Proof: the `(defect 147)` test, red before the fix (`undefined !== 'p'`).

### CatalogPieceOfFurniture.equals and hashCode overflowed the stack (2026-11-27, model refactor plan 4, Task 3; defects 148, 149)

- Java: `CatalogPieceOfFurniture.java:1219-1229`, `super.equals(obj)` and `super.hashCode()`: `Object`'s identity and identity hash.
  Printed by OpenJDK 21: a piece equals itself and not its clone.
- Before: JSweet's helpers `o1.equals(o2)` and `o.hashCode()` applied to `this`, each calling the method it is in, so every call threw
  `RangeError: Maximum call stack size exceeded`, as `CatalogTexture`'s did before defect 25 (whose section named these two lines).
  One defect per method: 148 `equals`, 149 `hashCode`. No live caller (`indexOf` compares with `===`).
- After: `this === obj`, and `System.identityHashCode(this)` (the bridge of defect 25).
- Proof: the `(defect 148)` and `(defect 149)` tests, red before the fix.

### HomePieceOfFurniture's comparators did not compare as Java's (2026-11-27, model refactor plan 4, Task 5; defects 150-152)

- Java: `getFurnitureComparator` (`HomePieceOfFurniture.java:1846-1848`) returns the comparators of `:71-258`. Those of a float call
  `compare(float, float)` (`:260-262`), which is `Float.compare`: -1, 0 or 1, `-0.0` before `0.0`, NaN after every other value and
  equal to itself; the level comparator compares the elevations with `Float.compare` (`:290`); the color comparator returns
  `piece1.color - piece2.color` (`:174`), an `int` subtraction that wraps. Printed by OpenJDK 21: pieces 45 and 10 wide compare
  `1` and `-1` by WIDTH, at x `0` and `-0` `1` and `-1` by X, at y `25` and NaN `-1` and `1` by Y; on levels at `0` and `250.5`, `-1`
  and `1` by LEVEL; of colors `0x7FFFFFFF` and `-1`, `-2147483648` both ways by COLOR.
- Before: the conversion wrote each `Float.compare` as a subtraction (`35`, `0`, NaN; `-250.5`), and the color difference without the
  wrap (`2147483648`). One defect per method: 150 `compare(float, float)` (the seven float comparators), 151 `compare(Level, Level)`, 152
  the color comparator. Reach: `FurnitureTablePanel.js:281` sorts the furniture list with these comparators, by sign: a `-0` and a NaN
  sorted otherwise, and two colors more than 2^31 apart in the opposite order.
- After: the bridge `Float.compare` of `sh3djs/src/core.js` (Java's, its arguments rounded to floats as Java's are floats; tested
  in `tests/unit/core/Float.test.mjs` against OpenJDK 21), and `| 0` on the color difference. `Home.ts:45` holds the same
  subtraction for its level comparator (`Home.java:60`), plan 4's Task 8.
- Proof: the `(defect 150)`, `(defect 151)` and `(defect 152)` tests of `tests/unit/core/model/HomePieceOfFurniture.test.mjs`, red before
  the fix.

### HomePieceOfFurniture.setModelRotation compared the rotations as JSON (2026-11-27, model refactor plan 4, Task 5; defect 153)

- Java: `setModelRotation` (`HomePieceOfFurniture.java:1460-1466`) fires `MODEL_ROTATION` unless `Arrays.deepEquals(modelRotation,
  this.modelRotation)`, which compares the float rows by their bits (`Float.equals`): `-0.0` differs from `0.0`, `Infinity` from
  `-Infinity`, and NaN equals NaN. Printed by OpenJDK 21: from the identity, a rotation with `-0` for its `0` fires, then two rotations
  that differ only by `Infinity` and `-Infinity` fire each, and one ending in NaN set twice fires once: 4 events.
- Before: the conversion compared `JSON.stringify` of both, which writes `-0` as `0` and every infinity and NaN as `null`: 1 event.
  Reach: a rotation holding `-0` or infinities, which no caller of the core or the page makes.
- After: the bridge `Arrays.deepEquals` of `sh3djs/src/core.js` (Java's, defect 14's family).
- Proof: the `(defect 153)` test of `tests/unit/core/model/HomePieceOfFurniture.test.mjs`, red before the fix.

### HomeShelfUnit.setShelfElevations compared the elevations with != (2026-11-27, model refactor plan 4, Task 5; defect 154)

- Java: `setShelfElevations` (`HomeShelfUnit.java:99-109`) fires `SHELF_ELEVATIONS` unless `Arrays.equals(float[], float[])`, which
  compares by the bits: `-0.0` differs from `0.0` and NaN equals NaN. Printed by OpenJDK 21: a unit whose shelf is at `0` fires for
  `[-0]`, then once for `[NaN]` set twice: 2 events.
- Before: JSweet's inline `equals` compared the elements with `!=`: no event for `[-0]`, one for each `[NaN]`. Reach: none in the
  page: a shelf at `-0` or NaN, which no caller makes.
- After: the bridge `Arrays.equals` of `sh3djs/src/core.js` (Java's `Float.equals` for numbers, defect 14's bridge).
- Proof: the `(defect 154)` test of `tests/unit/core/model/HomeShelfUnit.test.mjs`, red before the fix.

### The HomePieceOfFurniture float search (2026-11-27, model refactor plan 4, Task 5; defects 155-166, 168 and 169)

Ruling PR-5 and P4-E, batch 4's items 36 and 37: a scratch harness ran `HomePieceOfFurniture.java` of bb90e71 under OpenJDK 21
(`docs/TESTING.md`, "The OpenJDK 21 harness") on 7 500 pieces (random centres, sizes and angles, a quarter of them at a multiple of
π/2, at the scales of a plan, of 0.001 and of 1000), each with 8 queries of each kind near its decision edge: a point within a few
floats of a side or corner shifted by the margin along an axis (`containsPoint`, `isPointAt`), a point at the margin's distance of a
corner (the four corner indicators), a point at the margin's distance of the name center (`isNameCenterPointAt`), a rectangle cornered
there (`intersectsRectangle`): 60 000 queries of each kind, the inputs as raw float bits, and the four points of each piece. Answers
that differed before / after the fixes: `containsPoint` 883 / 537, `isPointAt` 2157 / 744, the corner indicators 3442 / 1300,
`isNameCenterPointAt` 213 / 0, `intersectsRectangle` 1840 / 1632, pieces with a point beyond P3-C's `1E-5` 52 / 28 of 7 500, after
defects 155-163. What was left was `geom.js`'s double arithmetic in the outline: defect 168 (the task's fix round, ruling PF4-6)
builds it from Java's float values, after which the same queries, and those of ten more sweeps of 2 500 pieces at the plan's scale
(1 300 000 queries in all), agree with Java, and every point of the 32 500 pieces is bit-equal to Java's. A second sweep ran 60 000
`isAtLevel` queries (a level within two floats of the piece's top) and 60 000 `isParallelToWall` queries on straight walls only (an
angle within two floats of 1° from a wall's direction), at four scales up to `1E30`: 5352 and 605 answers differed before, none after.
A third, in the fix round, ran 80 000 `isParallelToWall` queries on round walls (an angle within two floats of 10° from the tangent
at the piece's centre, at the scales 1, 0.001, 1000 and `1E6`): 1068 differed before defect 169, none after. Each site below had a
witness, and each fix was measured alone in the order of the defects: every test is red before its own fix, with the earlier ones
made.

### HomePieceOfFurniture's rectangle started at a corner computed in doubles (2026-11-27, model refactor plan 4, Task 5; defect 155)

- Java: `getShape()` (`HomePieceOfFurniture.java:1807-1823`) turns `Rectangle2D.Float(getX() - getWidthInPlan() / 2, getY() -
  getDepthInPlan() / 2, getWidthInPlan(), getDepthInPlan())`, a float corner (defect 113's kind). Printed by OpenJDK 21: the piece at
  `(739.5358f, -801.19073f)`, `460.72565f` × `220.35321f`, turned by `1.5707964f`, has its points at `[[849.7124, -1031.5536],
  [849.7124, -570.8279], [629.3592, -570.8279], [629.3592, -1031.5536]]` and does not intersect the rectangle from `(849.7124f,
  -615.9683f)` to `(855.3217f, -609.4052f)`.
- Before: the corner in doubles: true. After: `Math.fround` of the half size and of the difference. Reach: plan picking and
  rubber-band selection of furniture (`PlanController` asks `containsPoint` and `intersectsRectangle`), the indicators drawn at
  `getPoints`, and a group's size (`HomeFurnitureGroup.java:221-234` reads its pieces' points).
- Proof: the `(defect 155)` test, red before the fix.

### HomePieceOfFurniture.getPoints did not round its points to floats (2026-11-27, model refactor plan 4, Task 5; defect 156)

- Java: `getPoints()` (`HomePieceOfFurniture.java:1667-1675`) fills a `float [4][2]` with `currentSegment(float [])`. Printed by
  OpenJDK 21: the piece at `(461.75638f, -179.83838f)`, `104.35742f` × `166.85852f`, turned by `4.4657087f`, has its third point at
  `(529.9188, -250.80978)` and no corner within `6.4256887f` of `(529.9188f, -257.2355f)`.
- Before: the double point: a corner there. After: `Math.fround` of each coordinate read, as `Compass.getPoints` since defect 115.
- Proof: the `(defect 156)` test, red before the fix.

### HomePieceOfFurniture.containsPoint tested a margin square computed in doubles (2026-11-27, model refactor plan 4, Task 5; defect 157)

- Java: `containsPoint` (`HomePieceOfFurniture.java:1694-1700`) passes `x - margin`, `y - margin`, `2 * margin` and `2 * margin`, float
  arguments, to `intersects` (batch 4's item 36, defect 97's mismatch). Printed by OpenJDK 21: the piece at `(-293.32162f, -690.05f)`,
  `183.88565f` × `282.23868f`, turned by `1.5707964f`, does not contain `(-434.44095f, -578.7376f)` with a margin of `19.369587f`.
- Before: the square in doubles: true. After: `Math.fround` of each argument, as defects 97, 98 and 100-103 did.
- Proof: the `(defect 157)` test, red before the fix.

### HomePieceOfFurniture.isPointAt subtracted in doubles (2026-11-27, model refactor plan 4, Task 5; defect 158)

- Java: `isPointAt` (`HomePieceOfFurniture.java:1706-1713`) compares `Math.abs(x - point[0])` and `Math.abs(y - point[1])`, float
  differences, with the margin (defect 120's kind). Printed by OpenJDK 21: the piece at `(-137.47563f, -574.7751f)`, `246.3352f` ×
  `404.59192f`, turned by `5.156893f`, has a corner within `19.05236f` of `(-26.853617f, -376.5871f)`.
- Before: false. After: `Math.fround` of each difference. Reach: the plan's corner picking of a piece (`PlanController`).
- Proof: the `(defect 158)` test, red before the fix.

### HomePieceOfFurniture's four corner indicators squared the margin in doubles (2026-11-27, model refactor plan 4, Task 5; defects 159-162)

- Java: `isTopLeftPointAt`, `isTopRightPointAt`, `isBottomRightPointAt` and `isBottomLeftPointAt` (`HomePieceOfFurniture.java:1720-1765`)
  compare a `double` distance square with `margin * margin`, a float product (batch 4's item 36). Printed by OpenJDK 21, each true:
  the top left point of the piece at `(-259.7801f, 605.61926f)`, `327.5582f` × `29.204733f`, turned by `0.6287923f`, within `5.09564f` of
  `(-386.68576f, 501.56967f)` (159); the top right point of the piece at `(135.45743f, -135.43077f)`, `159.67851f` × `9.600183f`, turned by
  `1.9941305f`, within `4.570707f` of `(108.22293f, -56.253685f)` (160); the bottom right point of the piece at `(-16.15778f, 644.8392f)`,
  `285.17648f` × `11.496133f`, turned by `3.4704251f`, within `19.56846f` of `(-129.8943f, 590.47327f)` (161); the bottom left point of the
  piece at `(-310.86566f, -169.3458f)`, `468.4821f` × `413.57312f`, turned by `2.1925473f`, within `12.229047f` of `(-350.53958f, -489.4265f)`
  (162).
- Before: the square in doubles: false for each. One defect per method. After: `Math.fround(margin * margin)`. Reach: the plan's rotation,
  elevation, height and resize indicators of a selected piece (`PlanController` asks each indicator).
- Proof: the `(defect 159)` to `(defect 162)` tests, each red before its fix.

### HomePieceOfFurniture.isNameCenterPointAt subtracted in doubles (2026-11-27, model refactor plan 4, Task 5; defect 163)

- Java: `isNameCenterPointAt` (`HomePieceOfFurniture.java:1772-1775`) compares `Math.abs(x - getX() - getNameXOffset())`, float
  differences, with the margin (defect 118's kind). Printed by OpenJDK 21: the piece at `(709.7207f, -20.804121f)`, its name offset by
  `(6.1572714f, -46.981415f)`, has not its name within `10.807035f` of `(714.7552f, -56.9785f)`: the float difference is `10.807037`.
- Before: true. After: `Math.fround` of each difference. Reach: picking a piece's name in the plan.
- Proof: the `(defect 163)` test, red before the fix.

### HomePieceOfFurniture.isAtLevel added the top of the piece in doubles (2026-11-27, model refactor plan 4, Task 5; defect 164)

- Java: `isTopAtLevel` (`HomePieceOfFurniture.java:1653-1661`), which `isAtLevel` asks for a higher level, compares `float topElevation
  = this.level.getElevation() + this.elevation + this.heightInPlan`, a float sum of three, with the level's elevation (batch 4's item 37,
  defect 91's expression). Printed by OpenJDK 21: a staircase on a level at `254.90945f`, `52.31133f` above it and `209.87747f` high, is
  at the level at `517.09827f`: the float sum is `517.09827`, the double sum `517.0982551574707`.
- Before: false. After: `Math.fround` of each sum. Reach: which pieces of lower levels the plan and the 3D view show at a level
  (`Home`, `PlanComponent.js`).
- Proof: the `(defect 164)` test, red before the fix.

### HomePieceOfFurniture.isParallelToWall read the wall's direction as a double difference (2026-11-27, model refactor plan 4, Task 5; defect 165)

- Java: `isParallelToWall` (`HomePieceOfFurniture.java:1782-1802`) takes `float deltaY = wall.getYEnd() - wall.getYStart()` and `float
  deltaX` for a straight wall, then compares the angles in doubles (its round-wall branch is defect 169's). Printed by OpenJDK 21: a piece turned by `0.25830668f` is parallel to
  the wall from `(677.5398f, 279.94037f)` to `(-777.26605f, -131.72498f)`, within 1° of its opposite direction.
- Before: false. After: `Math.fround` of each difference. Reach: the magnetism that turns a piece along a wall (`PlanController`).
- Proof: the `(defect 165)` test, red before the fix.

### HomePieceOfFurniture.getGroundElevation added the level's elevation in doubles (2026-11-27, model refactor plan 4, Task 5; defect 166)

- Java: `getGroundElevation` (`HomePieceOfFurniture.java:928-934`) returns `this.elevation + this.level.getElevation()`, a float sum.
  Printed by OpenJDK 21: a piece `3.0E38` above a level at `3.0E38` has a ground elevation of `Infinity` (an overflow, as defects 123
  and 134-136; the sweep of `isAtLevel` found no other difference beyond P3-C's tolerance, a sum of two floats being within half a
  float of the double).
- Before: `6.0E38`. After: `Math.fround` of the sum. Reach: none at a plan's scale (the overflow alone).
- Proof: the `(defect 166)` test, red before the fix.

### A furniture group of no piece threw a TypeError or "invalid overload" (2026-11-27, model refactor plan 4, Task 5; defect 167)

- Java: `HomeFurnitureGroup(List, String)` reads `furniture.get(0)` (`HomeFurnitureGroup.java:67`), and the 5-argument constructor every
  other shape ends in reads it again (`:105`): an empty `ArrayList` throws `IndexOutOfBoundsException`. Printed by OpenJDK 21, for each
  of the four shapes: `java.lang.IndexOutOfBoundsException: Index 0 out of bounds for length 0`.
- Before: `furniture[0]` read `undefined`: `HomeFurnitureGroup(List, String)` threw a `TypeError` (`getAngle` of undefined), the three
  others `Error: invalid overload` from `HomePieceOfFurniture`'s dispatcher. Reach: an empty `furnitureGroup` element of a saved home
  (`HomeXMLHandler.createFurnitureGroup`; Java throws there too, with another exception); `FurnitureController.groupSelectedFurniture`
  groups a selection of one piece at least (`FurnitureController.ts:708`).
- After: `Objects.checkIndex(0, length)` before each read, the bridge's `IndexOutOfBoundsException` with OpenJDK's message, as
  `FurnitureCategory.getPieceOfFurniture` does.
- Proof: the `(defect 167)` test of `tests/unit/core/model/HomeFurnitureGroup.test.mjs`, red before the fix.

### HomePieceOfFurniture's outline was built in doubles (2026-11-27, model refactor plan 4, Task 5, fix round 1; defect 168)

- Java: `getShape()` (`HomePieceOfFurniture.java:1807-1823`) appends `Rectangle2D.Float(...).getPathIterator(rotation)` to a `GeneralPath`:
  `RectIterator.currentSegment(float[])` adds the width and the depth to the float corner in floats before the rotation, and the
  `GeneralPath`, a `Path2D.Float`, stores each turned point as a float. Printed by OpenJDK 21: the piece of the defect 156 test has its points
  at `[[393.59396, -108.866936], [368.11136, -210.06526], [529.9188, -250.80978], [555.4014, -149.61147]]` and does not contain
  `(529.9188f, -257.2355f)` with a margin of `6.4256887f`; the piece at `(158.72438f, 42.79346f)`, `204.28748f` × `168.3289f`, turned by
  `4.712389f`, has its points at `[[74.55993, 144.9372], [74.55993, -59.35026], [242.88884, -59.35026], [242.88884, 144.9372]]` and does
  not intersect the rectangle from `(141.2451f, 144.9372f)` to `(146.87881f, 154.27223f)`.
- Before (with defects 155 and 156): `geom.js`'s iterator added in doubles and its `GeneralPath` kept the doubles; the points were within
  a float of Java's, and the answers true. Of the 300 000 queries of the float search, 4 213 still answered otherwise (the "Findings
  left unfixed" entry of Task 5, now marked fixed).
- After: the controller's ruling PF4-6 (the call-site fix, `geom.js` unchanged): `getShape` turns the five points of Java's rectangle
  iterator (the float corner, the float sums, back to the corner) with the same rotation and appends each as a float (`moveTo`,
  `lineTo`, `closePath`). All 1 300 000 queries of the float search's thirteen sweeps agree with Java, and the points of their 32 500
  pieces are bit-equal (defect 156's rounding now leaves them unchanged). Reach: picking and selecting furniture in the plan, its
  indicators, and a group's size from its pieces' points. No golden or e2e test changed outcome.
- Proof: the `(defect 168)` test of `tests/unit/core/model/HomePieceOfFurniture.test.mjs`, red before the fix.

### HomePieceOfFurniture.isParallelToWall subtracted a round wall's centre in doubles (2026-11-27, model refactor plan 4, Task 5, fix round 1; defect 169)

- Java: for a round wall, `isParallelToWall` (`HomePieceOfFurniture.java:1796-1797`) takes `Math.atan2(wall.getYArcCircleCenter() -
  getY(), wall.getXArcCircleCenter() - getX())`, float differences (the wall's centre and the piece's location are floats). Printed by
  OpenJDK 21 (found by the task's review): the wall from `(-692.4491f, -718.8886f)` to `(-802.8259f, 488.41406f)`, 10 thick, 250 high,
  with an arc extent of `-0.40092418f` (its circle's centre `(2223.2168, 156.37106)`), is not parallel to a piece at `(2700.121f,
  739.9989f)` turned by `5.7726145f`.
- Before: the double differences: true. Of 80 000 round-wall queries near the 10° margin (the float search), 1068 answered otherwise.
  After: `Math.fround` of each difference, as defect 165 for a straight wall; none answer otherwise. Reach: the magnetism that turns a
  piece along a round wall (`PlanController`).
- Proof: the `(defect 169)` test, red before the fix.

### ObserverCamera's rectangle and ellipse were built in doubles (2026-11-27, model refactor plan 4, Task 5, fix round 1; defects 170, 171)

- Java: the camera's shapes (`ObserverCamera.java:256-290`) append `Rectangle2D.Float(...)` and `Ellipse2D.Float(...)` through their
  rotated path iterators to a `GeneralPath`: `RectIterator.currentSegment(float[])` adds the size to the float corner in floats, and
  `EllipseIterator.currentSegment(float[])` computes each point of its four curves as a float, before the rotation; the `GeneralPath`, a
  `Path2D.Float`, stores each rotated point as a float. The same mechanism as defect 168 (ruling PF4-6: the controller asked for the
  camera's residual to be checked). Printed by OpenJDK 21: at a plan scale of 2, the camera at `(680.3011f, -131.4123f)`, `272.29968f`
  high, yaw 0, has its points at `[[633.7011, -150.0123], [726.9011, -150.0123], [726.9011, -112.8123], [633.7011, -112.8123]]` and does
  not contain `(712.7135f, -111.917725f)` with a margin of `0.8945757f`, and the camera at `(725.9534f, -591.47815f)`, `143.04497f` high,
  yaw `3.1415927f`, does not intersect the rectangle from `(745.7229f, -572.8782f)` to `(748.9792f, -572.71765f)` (170); the camera at
  `(50, 20)`, 170 high, yaw 0, does not contain `(82.16118f, 20)` with a margin of `7.8754635f`, nor the camera at `(276.7463f,
  -297.55814f)`, `172.18608f` high, `(276.7463f, -281.53995f)` with a margin of `6.1789827f` (171).
- Before (with defects 110-113): `geom.js`'s iterators and `GeneralPath` in doubles: true for each. A sweep of 7 500 cameras (random
  centres, elevations and yaws, a quarter of them at a multiple of π/2, half at a plan scale of 1 (the ellipse) and half at 2 (the
  rectangle), at the scales of a plan, of 0.001 and of 1000), 16 queries each near the outline (`containsPoint` with a margin,
  `intersectsRectangle`): 372 of the 59 152 queries on rectangles and 11 of the 60 848 on ellipses answered otherwise, and the points of
  7 255 cameras were not Java's (7 beyond `1E-5`); Task 2's sweep of 20 000 points near the sides of unrotated cameras (the finding
  above): 249. One defect per shape: 170 the rectangle (`getRectangleShape`, which `getPoints` reads and the shape is above a plan scale
  of 1), 171 the ellipse (`getShape`).
- After: the rectangle's five points (the float corner, the float sums, back to the corner) and the ellipse's start and four curves of
  three points each (Java's control points, `EllipseIterator`'s `ctrlpts`, as floats), rotated and appended as floats (`moveTo`,
  `lineTo` or `curveTo`, `closePath`); `geom.js` unchanged. All the queries of both sweeps agree with Java, and every camera's points
  are bit-equal. Reach: picking and selecting the observer camera in the plan, and its indicators.
- Proof: the `(defect 170)` and `(defect 171)` tests of `tests/unit/core/model/ObserverCamera.test.mjs`, red before the fix.

### Compass.getPoints and DimensionLine's end mark circle were computed in doubles (2026-11-27, model refactor plan 4, Task 5, fix round 1; defects 172, 173)

- Ruling PF4-6, extended by the controller to every stage-3 class with a witness. The call-site fix is now one bridge of
  `sh3djs/src/core.js`, `Path2DFloat` (declared in `sweethome3djs.d.ts`, tested in `tests/unit/core/Path2DFloat.test.mjs` against the paths
  OpenJDK 21 prints): `Path2DFloat.rectangle(x, y, width, height, transform)` and `Path2DFloat.ellipse(...)` return the `GeneralPath` Java
  builds by appending a `Rectangle2D.Float` or an `Ellipse2D.Float` through its path iterator, each point a float (`RectIterator`'s float
  sums, `EllipseIterator`'s float curve points, the transform's float results, `Path2D.Float`'s storage). Defects 168 (`HomePieceOfFurniture`),
  170 and 171 (`ObserverCamera`) now call it; `geom.js` is unchanged.
- 172, Java: `Compass.getPoints()` (`Compass.java:259-277`) reads the points of `Rectangle2D.Float(...).getPathIterator(rotation)` with
  `currentSegment(float[])`: `RectIterator` adds the side to the float corner in floats before the rotation. Printed by OpenJDK 21: the
  compass at `(136.87184f, -26.260185f)`, `273.1792f` wide, north `3.1449945f` has its points at `[[272.996, 110.79329], [-0.18160817,
  109.863976], [0.74770296, -163.31364], [273.9253, -162.38434]]`. Before (with defects 114 and 115): the second abscissa `-0.1816234`,
  `8E-5` relatively off; of Task 2's 45 000 compasses (the scales of a plan, of `1E-38` and of `1E35`), 180 had a coordinate beyond
  `1E-5` and 27 234 were not bit-equal. After: `Path2DFloat.rectangle`; all 45 000 compasses' points are Java's to the bit. Reach: the
  compass's rotation and resize indicators (`PlanComponent.js:5254`, `PlanController.ts:5140`, `:5163`).
- 173, Java: for a line between two elevations, `DimensionLine`'s shape (`DimensionLine.java:629-630`) appends the end mark circle
  `Ellipse2D.Float(...)` through its path iterator. Printed by OpenJDK 21: the line from `(-923.7161f, -850.09576f)` at `45.489037f` to the
  same point at `182.91559f`, offset `-4.127668f`, end mark `9.447452f` wide, does not intersect the rectangle from `(-924.92365f,
  -849.49976f)` to `(-916.25397f, -845.11346f)`. Before: true; of 60 000 queries near the circles of 7 500 such lines at three scales
  (`containsPoint` with a margin, `intersectsRectangle`), 19 answered otherwise. After: `Path2DFloat.ellipse`; none do. Reach: picking a
  dimension line between elevations by its end mark.
- Checked and left as they are, the other stage-3 classes that build `java.awt.geom` shapes: `Compass`'s disc (an `Ellipse2D.Float`
  tested directly, its fields floats: no iterator); `Room`, `Wall` and `Polyline`, whose paths are `moveTo`/`lineTo` of their float points
  or append `Line2D.Float` and curve shapes without a transform (their iterators add nothing: the points as given); `DimensionLine`'s
  lines (`Line2D.Float`, the same); `Label` and the others' `intersectsRectangle` (a `Rectangle2D.Float` tested directly).
- Proof: the `(defect 172)` test of `tests/unit/core/model/Compass.test.mjs` and the `(defect 173)` test of
  `tests/unit/core/model/DimensionLine.test.mjs`, red before the fix.

### Path2DFloat built a path for a negative width or height (2026-11-27, model refactor plan 4, Task 5, fix round 2; defect 174)

- Java: `RectIterator` and `EllipseIterator` set `index = 6` when `w < 0 || h < 0`: `isDone()` is true at once, appending one adds no
  segment, and reading one with `currentSegment` throws `NoSuchElementException("rect iterator out of bounds")` (geom.js's iterators keep
  that guard). Printed by OpenJDK 21 (found by the re-review of the fix round): a piece at `(100, 50)`, `-60` × `40` in plan, does not
  contain `(100, 50)` nor intersect the rectangle from `(95, 45)` to `(105, 55)`, and its points are four `(0, 0)`; a dimension line from
  `(0, 0)` at 0 to `(0, 0)` at 100, offset 0, end mark size `-10`, does not contain `(2.5, 0)` nor intersect the rectangle from
  `(2, -1)` to `(3, 1)`; `new Compass(0, 0, -50).getPoints()` throws `java.util.NoSuchElementException: rect iterator out of bounds`.
- Before (defects 168 and 172-173 made, the bridge of fix round 1): the bridge dropped the guard and built the mirrored rectangle or
  ellipse: true, true, the points `[[130, 30], [70, 30], [70, 70], [130, 70]]`, true, true, and the compass's points. The core before
  fix round 1 answered as Java (geom.js's guard). Reach: a saved home with a negative piece size, end-mark size or compass diameter,
  which the editors never make (their minimums are positive) and the XML handler reads unchecked, as Java's.
- After: `Path2DFloat.rectangle` and `ellipse` return an empty `GeneralPath` when the float width or height is below 0 (`-0` and NaN pass,
  as in Java); `Compass.getPoints`, which Java reads from the iterator itself, throws the bridge `NoSuchElementException` with Java's
  message for a negative diameter. One defect, the bridge's dropped guard, seen in three classes.
- Proof: the `(defect 174)` tests of `tests/unit/core/Path2DFloat.test.mjs`, `tests/unit/core/model/HomePieceOfFurniture.test.mjs`,
  `DimensionLine.test.mjs` and `Compass.test.mjs`, red before the fix.

### HomePieceOfFurniture.getPriceValueAddedTaxIncluded threw Big.js's error for a subclass's null tax (2026-11-27, model refactor plan 4, Task 7; defect 175)

- Java: `price.add(getValueAddedTax())` (`HomePieceOfFurniture.java:1273-1274`) calls the overridable `getValueAddedTax`; a subclass
  returning null there makes `BigDecimal.add(null)` throw. Printed by OpenJDK 21 (a probe subclass whose `getValueAddedTax` returns
  null, price 10, percentage 0.2): `java.lang.NullPointerException: Cannot read field "intCompact" because "augend" is null`.
- Before: `this.price.plus(null)` made Big.js throw its own error, `BigError: NaN`, not a `TypeError`.
  Reach: a subclass of `HomePieceOfFurniture` overriding the tax; none of the core's does (`HomeFurnitureGroup` overrides both methods).
- After: the tax is read into a local and a null one throws Java's `NullPointerException`, a `TypeError` with OpenJDK's message
  (`docs/TESTING.md`, "Java exceptions in the core").
- Proof: the `(defect 175)` test of `tests/unit/core/model/HomePieceOfFurniture.test.mjs`, red before the fix.

### HomeFurnitureGroup.getPriceValueAddedTaxIncluded threw Big.js's error for a child group priced by its own price (2026-11-27, model refactor plan 4, Task 7; defect 176)

- Java: the sum adds `piece.getPriceValueAddedTaxIncluded()` for each piece whose `getPrice()` is not null (`HomeFurnitureGroup.java:824-834`).
  A child group without priced pieces, given its own price with `setPrice` (`:747-748`, `:766`), has a price and a null price with tax:
  after a priced piece, `BigDecimal.add(null)` throws. Printed by OpenJDK 21 (a group of a piece of price 10 at 0.2, then a child group
  of one unpriced piece set to the price 5): the price 15, the child group's price with tax null, then
  `java.lang.NullPointerException: Cannot read field "intCompact" because "augend" is null`; the child group first, 12.
- Before: Big.js's own error, `BigError: NaN`. Reach: a group holding, after a priced piece, a child group given its own
  price by `HomeFurnitureGroup.setPrice` (which the exporter saves as the group's `price` attribute, `HomeXMLExporter.ts:538-552`; the
  core's furniture controller never prices a group, `HomeFurnitureController.ts:1952`); the furniture table asks for the price with tax
  when its column is shown (`FurnitureTablePanel.js:240`).
- After: a null child price with tax throws Java's `NullPointerException` (a `TypeError` with OpenJDK's message); a null first one is
  kept, as Java keeps it.
- Proof: the `(defect 176)` test of `tests/unit/core/model/HomeFurnitureGroup.test.mjs`, red before the fix.

### HomeFurnitureGroup.addPieceOfFurniture accepted an index out of the list (2026-11-27, model refactor plan 4, Task 7; defect 177)

- Java: `this.furniture.add(index, piece)` on an `ArrayList` (`HomeFurnitureGroup.java:341-344`) checks the index in [0, size]. Printed by
  OpenJDK 21 (a probe in the model package, for this package-private method, on a group of two pieces): `Index: 3, Size: 2` and
  `Index: -1, Size: 2`, `java.lang.IndexOutOfBoundsException`, the group keeping its two pieces.
- Before: `splice` put the piece at the end for 3 and before the last piece for -1, and the group grew. Reach:
  `Home.addPieceOfFurnitureToGroup` with an index out of the group (its callers, the furniture controller and the undo of a deletion,
  pass indices they read from the group).
- After: the bridge `IndexOutOfBoundsException` with Java's message before the list changes, after `setLevel`, as in Java.
- Proof: the `(defect 177)` test of `tests/unit/core/model/HomeFurnitureGroup.test.mjs`, red before the fix.

### HomeFurnitureGroup.updateLocationAndSize read the first piece of an empty list (2026-11-27, model refactor plan 4, Task 7; defect 178)

- Java: `furniture.get(0).getCurrency()` (`HomeFurnitureGroup.java:164`); the group's listener passes `group.getFurniture()` (`:294`),
  which a subclass may override. Printed by OpenJDK 21 (a probe subclass whose `getFurniture` returns a new empty `ArrayList`, a piece of
  it moved): `java.lang.IndexOutOfBoundsException: Index 0 out of bounds for length 0`.
- Before: `furniture[0]` was `undefined`, and its `getCurrency` threw a `TypeError`. Reach: a subclass of `HomeFurnitureGroup` overriding
  `getFurniture`; the core has none.
- After: `Objects.checkIndex(0, length)` before the read, as for defect 167.
- Proof: the `(defect 178)` test of `tests/unit/core/model/HomeFurnitureGroup.test.mjs`, red before the fix.

### Home.deleteLevel skipped the item after each one it deleted (2026-11-27, model refactor plan 4, Task 8; defect 179)

- Java: `deleteLevel` (`Home.java:673-705`) runs a for-each over `this.furniture`, then `this.rooms`, `this.walls`, `this.polylines`,
  `this.dimensionLines` and `this.labels`, each on the list the field held when the loop started: each deletion replaces the field by a
  copy without the item (`Home.java:864`, `:1030`, `:1099`, `:1178`, `:1240`, `:1301`), so the loop goes on over the old list and every
  item of the level is deleted. Printed by OpenJDK 21 (a level holding three pieces and two items of each other kind): every item
  deleted, in the lists' order, each deselected first.
- Before: each loop read `this.furniture[i]` (and the other fields) at each step, so after a deletion it read the new, shorter list
  and skipped the item that had moved into the deleted one's place: of two pieces, rooms, walls, polylines, dimension lines or labels
  on the level, the second was left in the home, on a level the home no longer has. Reach: live for the polylines.
  `PlanController.deleteSelectedLevel` (`PlanController.ts:3637-3661`) deletes the level's furniture, walls, rooms, dimension lines and
  labels itself first, as Java's does, and leaves the polylines to `deleteLevel`: of two polylines on a deleted level, one stayed in the
  home. Found by Review Focus 4.
- After: each loop reads its field once, into a local, as Java's for-each does.
- Proof: the `(defect 179)` test of `tests/unit/core/model/Home.test.mjs`, red before the fix (the second item of each kind left).

### Home's level order subtracted the elevations where Java uses Float.compare (2026-11-27, model refactor plan 4, Task 8; defect 180)

- Java: `LEVEL_ELEVATION_COMPARATOR` (`Home.java:58-67`) compares the elevations with `Float.compare` (-0 before 0, NaN after every
  other value and equal to itself), then the elevation indices; `addLevel` places a level with `Collections.binarySearch` and this
  comparator (`Home.java:652`), and an elevation change sorts the levels with it (`Home.java:457`). Printed by OpenJDK 21: a level at
  -0 added after levels at 0 goes first (`[l3,l0,l2,l1]`), a level at NaN last, and a level moved to -0 sorts before those at 0.
- Before: the converted comparator returned `elevation1 - elevation2`: -0 and 0 compared equal (then by elevation index, the -0 level
  after the 0 ones), and NaN made the binary search stop at the first level it read and the sort treat the pair as equal.
- After: `Float.compare` (the bridge of `sh3djs/src/core.js`), as for defects 150-152.
- Proof: the `(defect 180)` test of `tests/unit/core/model/Home.test.mjs`, red before the fix.
- With it, carry item 14's last inline helper: `addLevel`'s binary search is the bridge `Collections.binarySearch(list, key, comparator)`
  of plan 4, Task 1 (`docs/REFACTOR.md`), no longer JSweet's inline function (no change of behaviour, the same search).

### Home.addPieceOfFurniture(piece, index) took an index outside the furniture (2026-11-27, model refactor plan 4, Task 8; defect 181)

- Java: `this.furniture.add(index, piece)` on an `ArrayList` (`Home.java:820`), after `piece.setLevel(this.selectedLevel)` (`:819`),
  checks the index in [0, size]. Printed by OpenJDK 21: `java.lang.IndexOutOfBoundsException: Index: 5, Size: 2` and `Index: -1, Size: 2`,
  the furniture unchanged, the piece on the selected level, no event.
- Before: `splice` put the piece at the end (5) or before the last piece (-1) and fired that index. Reach: the furniture controller and
  the undo of a deletion pass indices read from the home.
- After: the bridge `IndexOutOfBoundsException` with Java's message (`ArrayList.rangeCheckForAdd`'s), after `setLevel`, as in Java; the
  same check as defect 177's in `HomeFurnitureGroup`.
- Proof: the `(defect 181)` test of `tests/unit/core/model/Home.test.mjs`, red before the fix.

### Home.addRoom(room, index) took an index outside the rooms (2026-11-27, model refactor plan 4, Task 8; defect 182)

- Java: `this.rooms.add(index, room)` (`Home.java:1010`) checks the index before `room.setLevel` (`:1011`). Printed by OpenJDK 21:
  `Index: 9, Size: 2`, the rooms unchanged, the room's level unchanged.
- Before: `splice` added the room, set its level and fired the index given. Reach: `PlanController`'s undo and paste pass indices read
  from the home.
- After: the same check before the list changes and before `setLevel`.
- Proof: the `(defect 182)` test, red before the fix.

### Home.addPolyline(polyline, index) took an index outside the polylines (2026-11-27, model refactor plan 4, Task 8; defect 183)

- Java: `this.polylines.add(index, polyline)` (`Home.java:1157`) checks the index before `polyline.setLevel` (`:1158`). Printed by
  OpenJDK 21: `Index: -1, Size: 2`, the polylines unchanged.
- Before and after: as defect 182, for the polylines.
- Proof: the `(defect 183)` test, red before the fix.

### Home.deleteWall(null) went through the walls without Java's NullPointerException (2026-11-27, model refactor plan 4, Task 8; defect 184)

- Java: `wall.equals(otherWall.getWallAtStart())` (`Home.java:1089`) on the first wall of the home. Printed by OpenJDK 21:
  `java.lang.NullPointerException: Cannot invoke "Object.equals(Object)" because "<parameter1>" is null`, nothing changed; a home without
  walls never calls it and returns.
- Before: JSweet's equals helper compared `null === otherWall.getWallAtStart()`, true for a wall without a wall at its start, whose start
  was then set to null again; no exception. Reach: none in the core (the controllers delete walls they read from the home).
- After: a `TypeError` with Java's message, the parameter named (`"wall"`, as defect 53's message names `id`), at the first wall.
- Proof: the `(defect 184)` test, red before the fix.

### Home's collection listener objects could not be removed (2026-11-27, model refactor plan 4, Task 8; defects 185-191)

- Java: `removeLevelsListener`, `removeFurnitureListener`, `removeRoomsListener`, `removeWallsListener`, `removePolylinesListener`,
  `removeDimensionLinesListener` and `removeLabelsListener` (`Home.java:615-617`, `:785-787`, `:975-977`, `:1048-1050`, `:1119-1121`,
  `:1196-1198`, `:1258-1260`) hand the listener to `CollectionChangeSupport.removeCollectionListener`, which removes its first occurrence;
  a listener is an object implementing `CollectionListener`.
- Before: each add and remove method wrapped a listener object in a new closure (JSweet's `funcInst` wrapper, defect 28's kind), so the
  closure removed was never the one added: a listener object kept receiving events after its removal. One defect per method: 185
  `removeLevelsListener`, 186 `removeFurnitureListener`, 187 `removeRoomsListener`, 188 `removeWallsListener`, 189
  `removePolylinesListener`, 190 `removeDimensionLinesListener`, 191 `removeLabelsListener`. The page passes functions
  (`PlanComponent.js:627-818`, `HomeComponent3D.js:2285-2707`, `FurnitureTablePanel.js:92`, `:121`), never wrapped, so it behaves the same.
- After: the listener goes to the change support as it is; `CollectionChangeSupport` holds one function per listener object (defect 28,
  plan 4 Task 1's registry), so a removal removes what the addition added, its first occurrence, and an object never added is ignored.
- Proof: the `(defect 185)` to `(defect 191)` tests of `tests/unit/core/model/Home.test.mjs`, red before the fix (a listener object
  added twice and removed once was told twice).

### Home read every name as a SortableProperty value (2026-11-27, model refactor plan 4, Task 8; defects 192-194, carry item 8)

- Java: `HomePieceOfFurniture.SortableProperty.valueOf(name)` throws `IllegalArgumentException` for a name that is none of its 23
  constants (`HomePieceOfFurniture.java:66-68`) and `NullPointerException("Name is null")` for null. `setFurnitureSortedPropertyName`
  catches the first and sets no sorted property (`Home.java:1516-1522`); `setFurnitureVisiblePropertyNames` skips the name
  (`Home.java:1603-1610`); `setFurnitureAdditionalProperties` keeps such a visible name only while an `ObjectProperty` of that name is
  an additional property (`Home.java:1674-1685`). Printed by OpenJDK 21: `"custom"` sets the sorted name and no sorted property; the
  names `[NAME, custom, other, PRICE]` give the properties `[NAME, PRICE]`; with the visible names `[NAME, custom, other, PRICE]`, the
  additional properties `[custom, extra]` leave the names `[NAME, custom, PRICE]`; a null name throws `Name is null` after the names
  were copied and the properties before it made, and `setFurnitureAdditionalProperties` then throws it too, after keeping its list.
- Before: the adapter writes `valueOf(name)` of the `*Property` enums, which are strings in the JS edition, as the name itself
  (`SweetHome3DJSweetAdapter.java`, "Map model Property enums to strings"), which never throws: one defect per method, 192
  `setFurnitureSortedPropertyName` (any name became the sorted property), 193 `setFurnitureVisiblePropertyNames` (every name, null
  included, became a visible property), 194 `setFurnitureAdditionalProperties` (no visible name was ever removed, item 8's first
  mismatch). Reach: `HomeXMLHandler` sets the sorted name and the visible names read from a saved home (`HomeXMLHandler.ts:956`, `:971`),
  so a home sorted on, or showing, a column of an additional property read back a sorted property and visible properties Java does not
  have, which the deprecated getters gave. The page reads them: `FurnitureTablePanel.js:250` and `:316` build the table's visible
  columns and its initial sort from `getFurnitureVisibleProperties()` and `getFurnitureSortedProperty()`, `HomePane.js:812` and `:867` tick
  the sort and column menu items, and `IncrementalHomeRecorder.js:485`, `:491` record them. With the fix, a loaded home sorted on an
  additional property shows no sort indicator and no column of it in those menus, as in Java; `setFurnitureAdditionalProperties` has no
  caller in the core or the page.
- After: `Home.sortablePropertyOf(name)` gives the property, null for another name, and throws Java's `TypeError("Name is null")` for
  null; it reads the names through `HomePieceOfFurniture.isSortableProperty(name)`, the keys of `HomePieceOfFurniture`'s comparators'
  map, one per constant of `HomePieceOfFurniture.java:66-68` (the enum has no class in the JS edition; one list, fix round 1 of the
  review). The three methods use it as the Java uses `valueOf`.
- Proof: the `(defect 192)`, `(defect 193)` and `(defect 194)` tests of `tests/unit/core/model/Home.test.mjs`, red before the fix.

### Home.setFurnitureAdditionalProperties reset the sorted name of an additional property (2026-11-27, model refactor plan 4, Task 8; defect 195, carry item 8)

- Java: `furnitureAdditionalProperties.contains(new ObjectProperty(name))` (`Home.java:1680`, `:1688`) compares with
  `ObjectProperty.equals` (the name, `ObjectProperty.java`). Printed by OpenJDK 21: the sorted name `"custom"` stays when
  `[ObjectProperty("custom")]` becomes the additional properties, and only `FURNITURE_ADDITIONAL_PROPERTIES` fires.
- Before: `indexOf` of a new `ObjectProperty`, never in the list by identity, so the sorted name was reset to null whatever the list
  (and, with defect 194 fixed, the visible column of an additional property would have been removed): item 8's second mismatch.
- After: `Home.containsEqualProperty`, the list's `some` of `ObjectProperty.equals`, as `List.contains` asks `o.equals(e)`.
- Proof: the `(defect 195)` test, red before the fix.

### Home.setFurnitureVisibleProperties took a null property (2026-11-27, model refactor plan 4, Task 8; defect 196)

- Java: `property.name()` (`Home.java:1647`) on each property of the list given, after `this.furnitureVisibleProperties` was set to a
  copy of it (`:1644`). Printed by OpenJDK 21 for `[WIDTH, null]`: `java.lang.NullPointerException: Cannot invoke
  "com.eteks.sweethome3d.model.HomePieceOfFurniture$SortableProperty.name()" because "<local4>" is null`, the names `[WIDTH]`, the
  properties `[WIDTH, null]`, no event. Compiled with `-g`, which names the source local, the message ends `because "property" is
  null` (fix round 1 of the review: a parameter or a source local by its name, a synthetic local javac never names by its `<localN>`).
- Before: the null property went into the names, and the event fired. No live caller passes one.
- After: a `TypeError` with Java's message (`"property"`) at the null property, the lists as far as Java made them.
- Proof: the `(defect 196)` test, red before the fix.

### Home's properties and visual properties were read as plain objects (2026-11-27, model refactor plan 4, Task 8; defects 197-200, 202-204, carry item 19)

- Java: `Map<String, String> properties` and `Map<String, Object> visualProperties`, `HashMap`s (`Home.java:111-112`, `:428-429`): the name
  null is a key of its own, apart from `"null"` (`HashMap.get(null)` reads only it, `keySet()` lists it first), and so is every
  String, `"__proto__"` and the names of `Object.prototype`'s members; `copyHomeData` copies both maps (`Home.java:2106-2107`). Printed by
  OpenJDK 21: `getProperty(null)`, `getProperty("constructor")` and `getNumericProperty("constructor")` null on a new home; removing
  `"constructor"` fires nothing; `null`, `"null"`, `"toString"` and `"__proto__"` hold their own values and fire their own events; the
  names `[null, __proto__, a, null, toString]`; the visual properties alike; a clone and `Home(Home)` hold the same names and values.
- Before: JSweet's map idiom (`m[k]` reads, assignments, `Object.keys`, a `for in` copy) on plain objects: a null name was the key
  `"null"`, a name of an `Object.prototype` member read that member (a function), and `"__proto__"` set the map's prototype. One defect
  per method, as defects 144-146 (carry item 19, `Home.ts:2017`, is defect 197's line): 197 `getProperty`, 198 `setProperty` (removing
  `"constructor"` fired an event from the function it read; `"__proto__"` was not stored), 199 `getPropertyNames` (null listed as
  `"null"`), 200 `getNumericProperty` (its read of the map), 202 `getVisualProperty`, 203 `setVisualProperty`, 204 `copyHomeData`
  (`"__proto__"` lost by the copy of `clone` and `Home(Home)`). No live caller uses such names (`HomePane.js` reads named numeric
  properties; `HomeXMLHandler` sets the properties read from a file, any name included).
- After: as `HomeObject`'s since defect 32: the maps stay plain objects (the recorders and `HomeRecorder.searchContents` walk them), read
  by their own keys only (`Home.getEntry`, `hasOwnProperty`) and written with `Object.defineProperty` (`Home.putEntry`, `Home.copyMap`);
  the entry named null of each has its own field, `nullNamedProperty` and `nullNamedVisualProperty`, set only when such an entry is set
  (so a home without one keeps its record keys, `tests/unit/core/recorder-keys.test.mjs`), listed first by `getPropertyNames` and copied
  by `copyHomeData`. A HashMap lists its names in the order of their hashes, the JS in the order they were set: the names are the same,
  in another order, as for `HomeObject`. `Home.clone` makes its object from the class's prototype (ruling P4-D), as `HomeObject.clone`
  does since defect 105: with the object of the original as its prototype, a clone would read the original's null-named entries set
  after it (the test of defect 204 sets them on the original after cloning).
- What the recorders send: a home with no property named null sends the same keys (no new field); one with such a property would send
  the field `nullNamedProperty` (defect 32's case; the recorder never sends a `Home`, which has no id, IHR:704-707).
- What the exporter reads (defect 199): `HomeXMLExporter.ts:123` sorts `home.getPropertyNames()` and writes each name; a home property
  named null, which `HomeXMLHandler` can make from a `<property>` element without a name, now reaches it as null where it was the
  string "null", and Java's sort throws a `NullPointerException` there: carry item 22 (`HomeObject`'s case), for the exporter's task.
- Proof: the `(defect 197)` to `(defect 200)` and `(defect 202)` to `(defect 204)` tests of `tests/unit/core/model/Home.test.mjs`,
  red before the fix.

### Home.getNumericProperty did not parse as Java's Long and Double constructors (2026-11-27, model refactor plan 4, Task 8; defect 201)

- Java: `new Long(value)` (`Long.parseLong`: an optional sign, then the decimal digits `Character.digit(char, 10)` reads, Unicode ones
  included, within a long), else `new Double(value)` (`Double.parseDouble`: the text trimmed, an optional sign, `NaN`, `Infinity`, a
  decimal number with an optional exponent or a hexadecimal one with a binary exponent, an optional `f`, `F`, `d` or `D`), else null
  (`Home.java:1852-1865`). Printed by OpenJDK 21 for 72 strings: `"abc"`, `""`, `"0x10"`, `"1_000"` null; `"-0"` the long 0; `"1d"` and
  `" 12 "` doubles; `"٣٤"` the long 34; the hexadecimal ones rounded half to even, subnormals included (the test lists them all).
- Before: `new Number(value).valueOf()` twice, which never throws: `NaN` for what Java refuses (`"abc"`), 0 for `""`, 16 for `"0x10"`,
  -0 for `"-0"`, `NaN` for `"1d"`, `"0x1p3"` and the other Java forms JavaScript does not read. Reach: `HomePane.js:99-100` and `:1563`
  read the plan viewport and the splitters from home properties; a non-numeric value gave `NaN` where Java gives null.
- After: `Home.parseLong` and `Home.parseDouble`, Java's grammars, the decimal values by `Number` (correctly rounded, as Java's), the
  hexadecimal ones by `Home.hexadecimalValue` (round half to even to 53 bits, fewer for a subnormal). A long beyond 2^53 gives the
  nearest double (Java's long 9223372036854775807 reads 2^63): JavaScript has one kind of number, a limit of the language. Since the
  io wave's final review (M1), the long is read by the `Long.parseLong` bridge of `sh3djs/src/core.js` (defects 235-240), the same
  grammar, and `Home.parseLong` is gone; only its `NumberFormatException` is caught, as Java's.
- Proof: the `(defect 201)` test, red before the fix.

### Home's copies took an item's level that is not one of the home's (2026-11-27, model refactor plan 4, Task 8; defect 205)

- Java: `copyHomeData` (`Home.java:2025-2073`), which `clone` and `Home(Home)` call, gives each copied piece, room, dimension line,
  polyline, label and wall, the selected level and each printed level the copy of its level,
  `destination.levels.get(source.levels.indexOf(level))`: `ArrayList.get(-1)` throws for a level that is not one of the home's (an item
  given another level with `setLevel`, `setSelectedLevel` of another home's level). Printed by OpenJDK 21, for each of these eight:
  `java.lang.IndexOutOfBoundsException: Index -1 out of bounds for length 2`, and `... for length 0` for a printed level of a home
  without levels.
- Before: `destination.levels[-1]` was `undefined`, which the copy took as the item's level (or the selected or printed level), and the
  copy was made. One defect: the eight reads are one method's. Reach: none in the core (the controllers give items the home's levels).
- After: `Objects.checkIndex(index, length)` (the bridge, OpenJDK's message) before each read, as `ArrayList.get` checks.
- Proof: the `(defect 205)` test of `tests/unit/core/model/Home.test.mjs`, red before the fix.

### Home.clone turned every exception of its copy into IllegalStateException (2026-11-27, model refactor plan 4, Task 8; defect 206)

- Java: `clone` (`Home.java:1969-1979`) catches only `CloneNotSupportedException`, which `super.clone()` never throws for a `Cloneable`
  class; an exception of `copyHomeData` goes through. Printed by OpenJDK 21: a home holding the null room a failed `addRoom(null)` leaves
  (`Home.java:1010-1011` add it before its `setLevel` throws) throws `java.lang.NullPointerException: Cannot invoke
  "com.eteks.sweethome3d.model.Selectable.clone()" because "item" is null` (compiled with `-g`; `<local5>` without it) from `clone`
  and from `Home(Home)`.
- Before: the converted `catch (ex)` caught any error and threw `IllegalStateException("Super class isn't cloneable")`, so `clone` threw
  that for the null room (and, with defect 205 fixed, for its `IndexOutOfBoundsException`). Reach: none in the core.
- After: no catch: the copy's exception goes through, as Java's.
- Proof: the `(defect 206)` test, red before the fix.

### HomeFurnitureGroup.getPrice threw Big.js's error where a piece's second price read is null (2026-11-27, model refactor plan 4, Task 7, fix round 1; defect 207)

- Java: `HomeFurnitureGroup.getPrice` calls `piece.getPrice()` for its test, then again for the value (`HomeFurnitureGroup.java:739-745`),
  which a subclass may answer otherwise. Printed by OpenJDK 21 (a probe subclass whose `getPrice`, once armed, gives 5 then null): after
  a piece of price 10, `java.lang.NullPointerException: Cannot read field "intCompact" because "augend" is null`; before it, the price
  10 (the second read's null stored, then the piece's 10); two calls each time.
- Before: at stage 2, `price.plus(null)` threw Big.js's `BigError: NaN`. The stage-3 rewrite (e2cee7d) read each price once, which
  answered 15 and 5 instead (found by its review). Reach: a subclass of `HomePieceOfFurniture` whose `getPrice` changes between two
  calls; the core and the page have none.
- After: Java's two reads; a null second read in the sum throws Java's `NullPointerException` (a `TypeError` with OpenJDK's message),
  one in the first branch is stored, as in Java.
- Proof: the `(defect 207)` test of `tests/unit/core/model/HomeFurnitureGroup.test.mjs`, red at e2cee7d (no exception).

### Home.getSubList threw for a null item where Java leaves it out (2026-11-27, model refactor plan 4, Task 8, fix round 1; defect 208)

- Java: `getSubList` (`Home.java:2221-2230`) keeps each item for which `subListClass.isInstance(item)`; `Class.isInstance(null)` is false
  (its documentation), so a null item is left out, for a class and for an interface. The lists reach it with null: `setSelectedItems`
  takes a list holding null, and a failed `addRoom(null)` or `addWall(null)` leaves a null in the home's list (the defect tests above);
  the controllers call `Home.getFurnitureSubList(home.getSelectedItems())` and the other sub lists.
- Before (to cf188fb): JSweet's `isInstance` helper read `o.constructor` for a class, `(o instanceof c) || (o.constructor && o.constructor
  === c)`, and for an interface name `o.constructor["__interfaces"]` then `o["__interfaces"]`: a null item threw `TypeError: Cannot read
  properties of null (reading 'constructor')`.
- After (since 969ef2c, the stage-2 rewrite, which made the change without a number): a class is tested with `instanceof`, an interface
  name with the item's class's `__interfaces` (`Home.implementsInterface`), a null item with neither. The helper's instance-level test,
  `o["__interfaces"]` (an interface list on the object itself), is dropped: no core class puts one on an instance, and no core or page
  caller passes an interface name (the only live caller, `HomeController.ts:1359`, passes `Compass`).
- Proof: the `(defect 208)` test of `tests/unit/core/model/Home.test.mjs`, red against cf188fb's `getSubList` (`TypeError: Cannot read
  properties of null (reading 'constructor')`).

### Home.getPieceOfFurnitureGroup went past a null piece where Java's equals throws (2026-11-27, model refactor plan 4, Task 8, fix round 1; defect 209)

- Java: `getPieceOfFurnitureGroup` (`Home.java:879-894`), which `deletePieceOfFurniture` calls for a piece not in the home's list
  (`:856-858`), calls `homePiece.equals(piece)` on each piece; `Home(List)` copies its list, null included (`:160`). Printed by OpenJDK 21
  (compiled with `-g`): `java.lang.NullPointerException: Cannot invoke "Object.equals(Object)" because "homePiece" is null`, the furniture
  unchanged; a piece of the list itself is found by `indexOf` first and deleted.
- Before: `homePiece === piece` went past the null piece and returned null: nothing deleted, no exception. Reach: none in the core (no
  caller builds a home from a list holding null).
- After: a `TypeError` with Java's message at the null piece, then the identity, Java's `Object.equals` (no piece of the core overrides it).
- Proof: the `(defect 209)` test, red before the fix (no exception).

### The intersectsRectangle float rectangle (2026-11-27, model refactor plan 4, final review fix round; defects 210-217)

- Java: every `intersectsRectangle(float x0, float y0, float x1, float y1)` of the model builds its query rectangle as `new
  Rectangle2D.Float(x0, y0, 0, 0)` then `rectangle.add(x1, y1)`; `Rectangle2D.add` calls `setRect(x1, y1, x2 - x1, y2 - y1)` with the least
  and greatest coordinates, and `Rectangle2D.Float.setRect(double, double, double, double)` stores `(float)` of each value, so the width and
  the height are floats and the far sides `getX() + getWidth()` may differ from the corner given. Printed by OpenJDK 21:
  `Rectangle2D.Float(-1000, 2, 0, 0).add(1.0E-5f, 3)` stores the width `1000.0`, so its right side is at `0.0`, not `1.0E-5`.
- Before: geom.js's `Rectangle2D.Float.setRect$double...` stores the doubles unrounded (`geom.js:19103-19108`), so the core tested up to
  `x1` itself. Found by the final review of plan 4 (finding I1), the sibling of the margin squares of defects 97-103 and 157 (ruling PR-5, a
  boolean); P4-E's and PF4-6's searches had not looked at this shared site.
- After: the bridge `Path2DFloat.spanningRectangle(x0, y0, x1, y1)` (`sh3djs/src/core.js`, declared in `sweethome3djs.d.ts`) returns
  geom.js's `Rectangle2D.Float` holding Java's four floats: the corners rounded to floats (Java's parameters are floats; `PlanController`
  passes doubles), the least of each axis and `(float)` of the difference. All eight classes build their rectangle with it; geom.js is
  unchanged (P4-E). The bridge is tested against OpenJDK 21 in `tests/unit/core/Path2DFloat.test.mjs` (the witness rectangle, the corners
  either way, a width rounded to `1234.467`, `-0`, NaN and an overflow to `Infinity`).
- Search: 25 000 rectangles per class (left corner between `0` and `-10000`, right corner within `1.0E-4` of the shape's left side, either
  order, random heights) against the eight witness objects below: before the fix 930 (`Label`) to 2210 (`Wall`) answers of each class
  differed from Java's, after it none. One defect per method (PF-9, PR-7's one per method).
- Reach: a rubber-band selection in the plan whose far side ends within half a float of an item's outline (a width near 1000 is a multiple
  of `6.1E-5`, so the far side moves by up to `3.1E-5`).

### HomePieceOfFurniture.intersectsRectangle tested a rectangle stored in doubles (2026-11-27, model refactor plan 4, final review fix round; defect 210)

- Java: `intersectsRectangle` (`HomePieceOfFurniture.java:1682-1687`) builds `new Rectangle2D.Float(x0, y0, 0, 0)` and adds `(x1, y1)`: the
  float rectangle of "The intersectsRectangle float rectangle" above. Printed by OpenJDK 21: the piece made from `new
  CatalogPieceOfFurniture("n", null, null, 10, 10, 10, true, false)`, at `x = 5.000005f`, `y = 5`, `10` × `10` in plan (its points
  `[[4.7683716E-6, 0.0], [10.000005, 0.0], ...]`) does not intersect the rectangle from `(-1000, 2)` to `(1.0E-5f, 3)`, and intersects the
  one to `(1.0E-4f, 3)`.
- Before: true, true. After: `Path2DFloat.spanningRectangle`: false, true. `HomeFurnitureGroup`, whose `intersectsRectangle` asks each
  piece, gets the fix through its pieces.
- Proof: the `(defect 210)` test of `tests/unit/core/model/HomePieceOfFurniture.test.mjs`, red before the fix.

### Room.intersectsRectangle tested a rectangle stored in doubles (2026-11-27, model refactor plan 4, final review fix round; defect 211)

- Java: `intersectsRectangle` (`Room.java:763-767`) builds `new Rectangle2D.Float(x0, y0, 0, 0)` and adds `(x1, y1)`: the float rectangle of
  "The intersectsRectangle float rectangle" above. Printed by OpenJDK 21: the room `[[5.0E-6f, 0], [10, 0], [10, 10], [5.0E-6f, 10]]`, with
  the corners given either way does not intersect the rectangle from `(-1000, 2)` to `(1.0E-5f, 3)`, and intersects the one to `(1.0E-4f,
  3)`.
- Before: true, true. After: `Path2DFloat.spanningRectangle`: false, true.
- Proof: the `(defect 211)` test of `tests/unit/core/model/Room.test.mjs`, red before the fix.

### Wall.intersectsRectangle tested a rectangle stored in doubles (2026-11-27, model refactor plan 4, final review fix round; defect 212)

- Java: `intersectsRectangle` (`Wall.java:1087-1091`) builds `new Rectangle2D.Float(x0, y0, 0, 0)` and adds `(x1, y1)`: the float rectangle
  of "The intersectsRectangle float rectangle" above. Printed by OpenJDK 21: the wall from `(5.0E-6f, 0)` to `(5.0E-6f, 100)`, `1.0E-6f`
  thick does not intersect the rectangle from `(-1000, 2)` to `(1.0E-5f, 3)`, and intersects the one to `(1.0E-4f, 3)`.
- Before: true, true. After: `Path2DFloat.spanningRectangle`: false, true.
- Proof: the `(defect 212)` test of `tests/unit/core/model/Wall.test.mjs`, red before the fix.

### Polyline.intersectsRectangle tested a rectangle stored in doubles (2026-11-27, model refactor plan 4, final review fix round; defect 213)

- Java: `intersectsRectangle` (`Polyline.java:654-658`) builds `new Rectangle2D.Float(x0, y0, 0, 0)` and adds `(x1, y1)`: the float
  rectangle of "The intersectsRectangle float rectangle" above. Printed by OpenJDK 21: the polyline from `(5.000005f, 0)` to `(5.000005f,
  10)`, `10` thick (its stroked shape's left side near `5.0E-6`) does not intersect the rectangle from `(-1000, 2)` to `(1.0E-5f, 3)`, and
  intersects the one to `(1.0E-4f, 3)`.
- Before: true, true. After: `Path2DFloat.spanningRectangle`: false, true.
- Proof: the `(defect 213)` test of `tests/unit/core/model/Polyline.test.mjs`, red before the fix.

### Label.intersectsRectangle tested a rectangle stored in doubles (2026-11-27, model refactor plan 4, final review fix round; defect 214)

- Java: `intersectsRectangle` (`Label.java:330-335`) builds `new Rectangle2D.Float(x0, y0, 0, 0)` and adds `(x1, y1)`: the float rectangle
  of "The intersectsRectangle float rectangle" above. Printed by OpenJDK 21: the label at `(5.0E-6f, 2.5)` (here `Rectangle2D.contains(x,
  y)`, whose far side `x < getX() + getWidth()` reads the float width) does not intersect the rectangle from `(-1000, 2)` to `(1.0E-5f, 3)`,
  and intersects the one to `(1.0E-4f, 3)`.
- Before: true, true. After: `Path2DFloat.spanningRectangle`: false, true.
- Proof: the `(defect 214)` test of `tests/unit/core/model/Label.test.mjs`, red before the fix.

### DimensionLine.intersectsRectangle tested a rectangle stored in doubles (2026-11-27, model refactor plan 4, final review fix round; defect 215)

- Java: `intersectsRectangle` (`DimensionLine.java:449-453`) builds `new Rectangle2D.Float(x0, y0, 0, 0)` and adds `(x1, y1)`: the float
  rectangle of "The intersectsRectangle float rectangle" above. Printed by OpenJDK 21: the dimension line from `(5.0E-6f, 0)` to `(5.0E-6f,
  10)`, offset `0` does not intersect the rectangle from `(-1000, 2)` to `(1.0E-5f, 3)`, and intersects the one to `(1.0E-4f, 3)`.
- Before: true, true. After: `Path2DFloat.spanningRectangle`: false, true.
- Proof: the `(defect 215)` test of `tests/unit/core/model/DimensionLine.test.mjs`, red before the fix.

### Compass.intersectsRectangle tested a rectangle stored in doubles (2026-11-27, model refactor plan 4, final review fix round; defect 216)

- Java: `intersectsRectangle` (`Compass.java:284-289`) builds `new Rectangle2D.Float(x0, y0, 0, 0)` and adds `(x1, y1)`: the float rectangle
  of "The intersectsRectangle float rectangle" above. Printed by OpenJDK 21: the compass at `(5.000005f, 2.5)`, `10` wide (its disc's left
  side near `5.0E-6`) does not intersect the rectangle from `(-1000, 2)` to `(1.0E-5f, 3)`, and intersects the one to `(1.0E-4f, 3)`.
- Before: true, true. After: `Path2DFloat.spanningRectangle`: false, true.
- Proof: the `(defect 216)` test of `tests/unit/core/model/Compass.test.mjs`, red before the fix.

### ObserverCamera.intersectsRectangle tested a rectangle stored in doubles (2026-11-27, model refactor plan 4, final review fix round; defect 217)

- Java: `intersectsRectangle` (`ObserverCamera.java:231-236`) builds `new Rectangle2D.Float(x0, y0, 0, 0)` and adds `(x1, y1)`: the float
  rectangle of "The intersectsRectangle float rectangle" above. Printed by OpenJDK 21: the camera `new ObserverCamera(24.28572f, 2.5f, 170,
  0, 0, 1)`, `48.57143` wide (its ellipse's left point at `5.722046E-6`) does not intersect the rectangle from `(-1000, 2)` to `(1.0E-5f,
  3)`, and intersects the one to `(1.0E-4f, 3)`.
- Before: true, true. After: `Path2DFloat.spanningRectangle`: false, true.
- Proof: the `(defect 217)` test of `tests/unit/core/model/ObserverCamera.test.mjs`, red before the fix.

### Label.getGroundElevation added the level's elevation in doubles (2026-11-27, model refactor plan 4, final review fix round; defect 218)

- Java: `getGroundElevation` (`Label.java:132-138`) returns `this.elevation + this.level.getElevation()`, a float sum, as
  `HomePieceOfFurniture.java:928-934` does (defect 166). Printed by OpenJDK 21: a label `3.0E38` above a level at `3.0E38` has a ground
  elevation of `Infinity`.
- Before: `6.0000000109955115E38`. After: `Math.fround` of the sum, as defect 166. Found by the final review of plan 4 (finding I2):
  the same Java line was fixed in one class and not in its two siblings. Reach: none at a plan's scale (the overflow alone);
  `Label3D.js:231` reads the value.
- Proof: the `(defect 218)` test of `tests/unit/core/model/Label.test.mjs`, red before the fix.

### Polyline.getGroundElevation added the level's elevation in doubles (2026-11-27, model refactor plan 4, final review fix round; defect 219)

- Java: `getGroundElevation` (`Polyline.java:543-550`) returns `elevation + this.level.getElevation()`, a float sum (defect 166's
  mismatch). Printed by OpenJDK 21: a polyline visible in 3D, `3.0E38` above a level at `3.0E38`, has a ground elevation of `Infinity`.
- Before: `6.0000000109955115E38`. After: `Math.fround` of the sum. Reach: none at a plan's scale (the overflow alone);
  `Polyline3D.js:175` reads the value.
- Proof: the `(defect 219)` test of `tests/unit/core/model/Polyline.test.mjs`, red before the fix.

### XMLWriter.writeEndElement with no element open wrote an end tag (2026-11-30, io wave, Task 2; defect 220)

- Java: `writeEndElement` (`XMLWriter.java:65-77`) starts with `this.elements.pop()`, and `Stack.pop` of an empty stack throws
  `java.util.EmptyStackException` (message null). Printed by OpenJDK 21: with no element ever open, the exception and only the XML
  declaration written; after `<a/>`, the exception and nothing more.
- Before: the JS array's `pop()` gave `undefined`, and the writer went on: it wrote `\n</undefined>`, with no element ever open as
  after `<a/>`. Reach: none in the core (the exporters close what they open).
- After: the writer throws the new bridge `EmptyStackException` of `sh3djs/src/core.js` (an Error listing Java's classes in
  `__classes`, docs/TESTING.md "Java exceptions in the core") before writing anything.
- Proof: the `(defect 220)` test of `tests/unit/core/io/XMLWriter.test.mjs`, red before the fix (no exception);
  `tests/unit/core/EmptyStackException.test.mjs` for the bridge.

### XMLWriter.write(char[], int, int) wrote a range outside the array (2026-11-30, io wave, Task 2; defect 221)

- Java: `write(char[], int, int)` (`XMLWriter.java:231-233`) writes `new String(buffer, offset, length)`, which checks the range
  first (`Preconditions.checkFromIndexSize`). Printed by OpenJDK 21 for `{'a', '&', 'c', 'd'}`: `(1, 5)`, `(-1, 2)`, `(5, 0)` and
  `(2, -1)` throw `StringIndexOutOfBoundsException` (`Range [1, 1 + 5) out of bounds for length 4`, ...), the start tag still open.
- Before: `buffer.join('').substr(offset, length)` wrote what it found (`&amp;cd` for `(1, 5)`, `d` for `(-1, 2)`), counted a negative offset from the end
  and wrote nothing for a negative length, closing the start tag each time. Reach: none in the core (no caller).
- After: Java's check and message, then the text, as before.
- Proof: the `(defect 221)` test, red before the fix (no exception).

### XMLWriter.write(String, int, int) clamped or swapped a range outside the string (2026-11-30, io wave, Task 2; defect 222)

- Java: `write(String, int, int)` (`XMLWriter.java:238-240`) writes `str.substring(offset, offset + length)`, the end an int sum,
  which checks the range first (`Preconditions.checkFromToIndex`). Printed by OpenJDK 21 for `"hello world"`: `(6, 10)`, `(-1, 2)`,
  `(12, 0)`, `(2, -1)`, `(3, -3)` and `(1, 2147483647)` throw `StringIndexOutOfBoundsException` (`Range [6, 16) out of bounds for
  length 11`, ..., `Range [1, -2147483648) ...`: the sum wraps), the start tag still open.
- Before: JavaScript's `substring` clamped the indices to the string and swapped them when the end came first (`world` for
  `(6, 10)`, `e` for `(2, -1)`), closing the start tag. Reach: none in the core (no caller).
- After: the int end, Java's check and message, then the text.
- Proof: the `(defect 222)` test, red before the fix (no exception).

### XMLWriter.writeBigDecimalAttribute wrote Big.js's exponent (2026-11-30, io wave, Task 2; defect 223)

- Java: `writeBigDecimalAttribute` (`XMLWriter.java:176-180`) writes `String.valueOf(value)`, `BigDecimal.toString`: plain digits
  while the adjusted exponent is at least -6 and the scale not negative, else the digits, `E` and the exponent. Printed by OpenJDK
  21 for `new BigDecimal(<text>)`: `1.5E-7`, `1E-7` (also from `0.0000001`), `-1.5E-7`, `1.23456789E-10`, and plain digits for
  `1500000000000000000000`, `1000000000000000000000` and `123456789012345678901234567890` (scale 0).
- Before: `String(value)`, Big.js's `toString`, which writes an exponent with a lower case `e` below 10^-6 (`1.5e-7`) and from
  10^21 up (`1.5e+21`, `1.2345678901234567890123456789e+29`). Reach: a price under a millionth or from 10^21 up (none in the bundled
  catalogues); Java reads either form back.
- After: `BigDecimal.toString` of the value at its smallest scale that is not negative, which is what Big.js holds: below 10^-6
  Big.js's `toExponential()` with `E`, else `toFixed()`. A Big keeps no scale (the next entry of "Findings left unfixed").
- Proof: the `(defect 223)` test, red before the fix (`1.5e-7`, ...).

### HomeXMLExporter wrote a room point of fewer than two coordinates (2026-11-30, io wave, Task 3; defect 224)

- Java: `writeRoom` (`HomeXMLExporter.java:665-669`) writes each point's `point [0]` and `point [1]`; a `Room` point is a `float[]`
  that may be shorter (ruling PR-7, as for `Room.setPoint`, defect 79), and the read past its end throws `ArrayIndexOutOfBoundsException`. Printed by
  OpenJDK 21: on `[[1.5], [2.5, 3.5]]`, `Index 1 out of bounds for length 1` after `<point x='1.5'`; on `[[2.5, 3.5], []]`, `Index 0
  out of bounds for length 0` after the first point and `<point`.
- Before: `point[1]` was `undefined`, written `y='undefined'` (and `x='undefined'` for an empty point); no exception.
- After: both reads through `Objects.checkArrayIndex`, in Java's order ("Findings left unfixed" listed it; marked fixed there).
- Reach: every point the core and the page make has two coordinates (defect 74's reach). No existing unit, golden or e2e test changed
  outcome.
- Proof: the `(defect 224)` test of `tests/unit/core/io/HomeXMLExporter.test.mjs`, red before the fix (`Missing expected exception`).

### HomeXMLExporter wrote a polyline point of fewer than two coordinates (2026-11-30, io wave, Task 3; defect 225)

- Java: `writePolyline` (`HomeXMLExporter.java:712-716`), as defect 224; printed by OpenJDK 21 on the same points, the same exceptions
  after `<polyline id='polyline-1' color='FF000000'>`.
- Before / After / Reach: as defect 224.
- Proof: the `(defect 225)` test, red before the fix (`Missing expected exception`).

### HomeXMLExporter sorted a null property name (2026-11-30, io wave, Task 3; defect 226)

- Java: `writeProperties` (`HomeXMLExporter.java:859-868`) sorts a copy of `object.getPropertyNames()` with `Collections.sort`, the
  natural order: with a null name and at least one other, the sort's first comparison, of the second name with the first
  (`ComparableTimSort.countRunAndMakeAscending`), meets the null name, which a `HashMap` lists first. Printed by OpenJDK 21 for a label
  whose properties are named null and `b` (`getPropertyNames()` `[null, b]`), and null, `a`, `b`: `NullPointerException` `Cannot read
  field "value" because "anotherString" is null` (`String.compareTo(null)`), nothing written after the label's attributes. A null name
  alone is never compared: `HomeXMLExporter.java:877` writes it, and `XMLWriter`'s `NullPointerException` follows `<property`
  (`Cannot invoke "String.replace(java.lang.CharSequence, java.lang.CharSequence)" because "s" is null`).
- Before: JavaScript's `sort()` compared `"null"` as a string: the other properties were written, then the null name threw (the
  `XMLWriter` exception above) after them. A null name alone gave Java's result already.
- After: `HomeXMLExporter.sortPropertyNames` throws that `NullPointerException` (a `TypeError` with OpenJDK 21's message) when a null
  name is among two or more, before anything is written, else sorts as before (a string's `compareTo` compares UTF-16 code units, as
  JavaScript's default sort does). The core lists a null name first (`HomeObject.getPropertyNames`, defect 32), so its first comparison
  is always `String.compareTo(null)`, whose message this is.
- Reach: a property named null (`HomeObject.setProperty(null, ...)`; `HomeXMLHandler` can make one from a `<property>` without a name,
  `docs/REFACTOR.md`, next-wave item 3). No existing unit, golden or e2e test changed outcome.
- Proof: the `(defect 226)` test, red before the fix (the `XMLWriter` message after the other properties).

### HomeXMLExporter sorted a null property name of the home (2026-11-30, io wave, Task 3; defect 227)

- Java: `writeChildren` (`HomeXMLExporter.java:133-137`) sorts the home's own names as defect 226 does (`Home.getPropertyNames`, the
  null name first, defect 199). Printed by OpenJDK 21: names null and `b`, the same `NullPointerException`, nothing written in the
  home element; the null name alone, `XMLWriter`'s after `<property`.
- Before / After / Reach: as defect 226, through the same `sortPropertyNames`.
- Proof: the `(defect 227)` test, red before the fix.

### HomeXMLExporter wrote an empty custom dash pattern (2026-11-30, io wave, Task 3; defect 228)

- Java: `writePolyline` (`HomeXMLExporter.java:690-698`) appends each dash part and a space to a `StringBuilder`, then
  `setLength(length() - 1)`; `Polyline.setDashPattern(new float [0])` makes the style `CUSTOMIZED` with an empty pattern
  (`Polyline.java:416-434`), so that is `setLength(-1)`, which throws `StringIndexOutOfBoundsException` (`String index out of range:
  -1`, printed by OpenJDK 21) after `dashStyle='CUSTOMIZED'`.
- Before: JSweet's inline builder cut the string with JavaScript's `substring(0, -1)`, which clamps: `dashPattern=''` was written.
- After: the `StringBuilder` bridge (`sh3djs/src/core.js`) gains Java's `length()` and `setLength(int)` (a negative length throws the
  `IndexOutOfBoundsException` bridge as `java.lang.StringIndexOutOfBoundsException`, a longer one pads with `\u0000`; tested in
  `tests/unit/core/StringBuilder.test.mjs` against OpenJDK 21), and the exporter writes the pattern through it, as Java does.
- Reach: a custom dash pattern of no part, which no dialog makes (the polyline dialog offers the fixed styles). No existing unit,
  golden or e2e test changed outcome.
- Proof: the `(defect 228)` tests of `HomeXMLExporter.test.mjs` and `StringBuilder.test.mjs`, red before the fix (`Missing expected
  exception`; `builder.length is not a function`).

### HomeXMLHandler read a print without paperOrientation as PORTRAIT (2026-11-30, io wave, Task 4; defect 229)

- Java: `createPrint` (`HomeXMLHandler.java:1049-1073`) throws `SAXException("Missing paperOrientation attribute")` inside a `try`
  whose `catch` takes only `IllegalArgumentException` (an unknown orientation's `valueOf`), so the `SAXException` goes out of the
  parse. Printed by OpenJDK 21 (`tests/unit/fixtures/home-xml-handler/java-output.txt`, "print without paperOrientation").
- Before: the converted `catch (ex) {}` took every exception: the print was read as `PORTRAIT`.
- After: `HomeXMLHandler.ignoreIllegalArgument` runs the block and ignores an `IllegalArgumentException` only, as each Java `catch
  (IllegalArgumentException ex)` of the handler (defect 234).
- Reach: a `Home.xml` whose `<print>` has no `paperOrientation` (a `#REQUIRED` attribute of the DTD; the exporters always write it).
  No existing unit, golden or e2e test changed outcome.
- Proof: `tests/unit/core/io/HomeXMLHandler.test.mjs`, the case "print without paperOrientation", red before the fix (the print
  written where Java throws).

### HomeXMLHandler set a compass without x, y or diameter to null (2026-11-30, io wave, Task 4; defect 230)

- Java: `setCompassAttributes` (`HomeXMLHandler.java:1079-1101`) passes `parseOptionalFloat(attributes, "x")`, a `Float`, to
  `Compass.setX(float)` (`Compass.java:103`), and so `y` and `diameter` (`:143`): a missing attribute is a null `Float`, whose
  unboxing throws `NullPointerException` (`Cannot invoke "java.lang.Float.floatValue()" because the return value of
  "com.eteks.sweethome3d.io.HomeXMLHandler.parseOptionalFloat(java.util.Map, String)" is null`, printed by OpenJDK 21).
- Before: the compass's `x`, `y` or `diameter` became null.
- After: `HomeXMLHandler.floatValue` throws that `NullPointerException` (a `TypeError` with OpenJDK 21's message) for a null value.
- Reach: a `<compass>` without one of its three `#REQUIRED` attributes. No existing unit, golden or e2e test changed outcome.
- Proof: the cases "compass without x" and "compass without diameter", red before the fix.

### HomeXMLHandler read a light source without color (2026-11-30, io wave, Task 4; defect 231)

- Java: the `lightSource` branch of `endElement` (`HomeXMLHandler.java:774-781`) passes `parseOptionalColor(attributesMap, "color")`,
  an `Integer`, to `LightSource(float, float, float, int, Float)` (`LightSource.java:48`): a missing color throws the unboxing's
  `NullPointerException` (`... "java.lang.Integer.intValue()" because the return value of "...parseOptionalColor(java.util.Map,
  String)" is null`, printed by OpenJDK 21).
- Before: a light source with a null color.
- After: `HomeXMLHandler.intValue` throws that `NullPointerException` (a `TypeError`).
- Reach: a `<lightSource>` without its `#REQUIRED` color. No existing unit, golden or e2e test changed outcome.
- Proof: the case "light source without color", red before the fix.

### HomeXMLHandler read a camera element as the observer camera with a TypeError (2026-11-30, io wave, Task 4; defect 232)

- Java: for `attribute="observerCamera"`, `endElement` (`HomeXMLHandler.java:637-642`) copies the camera into the home's observer
  camera, then casts it, `((ObserverCamera)camera).isFixedSize()`: a `<camera>` element (a `Camera`) throws `ClassCastException`
  (`class com.eteks.sweethome3d.model.Camera cannot be cast to class com.eteks.sweethome3d.model.ObserverCamera
  (com.eteks.sweethome3d.model.Camera and com.eteks.sweethome3d.model.ObserverCamera are in unnamed module of loader 'app')`, printed
  by OpenJDK 21) after the copy.
- Before: `camera.isFixedSize is not a function`, a `TypeError`, at the same point.
- After: a new bridge, `ClassCastException` (`sh3djs/src/core.js`, `ClassCastException.cannotCast` with OpenJDK 21's message; tested
  in `tests/unit/core/ClassCastException.test.mjs`), thrown when the camera is no `ObserverCamera`.
- Reach: a `<camera attribute="observerCamera">` (the DTD allows the attribute on `<observerCamera>` only). No existing unit, golden or
  e2e test changed outcome.
- Proof: the case "camera as observer camera", red before the fix (`TypeError` where Java throws `ClassCastException`).

### HomeXMLHandler ignored a wall pattern without a patterns catalog (2026-11-30, io wave, Task 4; defect 233)

- Java: `setWallAttributes` (`HomeXMLHandler.java:1506-1513`) reads `this.preferences.getPatternsCatalog().getPattern(pattern)` in a
  `try` that ignores `IllegalArgumentException` only (an unknown pattern, `PatternsCatalog.java:69`): preferences without a patterns
  catalog throw `NullPointerException` (`Cannot invoke "com.eteks.sweethome3d.model.PatternsCatalog.getPattern(String)" because the
  return value of "com.eteks.sweethome3d.model.UserPreferences.getPatternsCatalog()" is null`, printed by OpenJDK 21), which goes on.
- Before: the converted `catch (ex) {}` ignored it: the wall was read without its pattern.
- After: `HomeXMLHandler.ignoreIllegalArgument` (defect 234). Since the io wave's final review (M4), which typed
  `UserPreferences.getPatternsCatalog()` as nullable, the handler throws the `TypeError` with Java's message itself (ruling T6-5: a
  message, unnumbered).
- Reach: a handler given `UserPreferences` that have no patterns catalog (the page's `DefaultUserPreferences` has one). No existing unit,
  golden or e2e test changed outcome.
- Proof: the case "wall pattern without catalog|nopatterns", red before the fix.

### HomeXMLHandler ignored any exception of a setter where Java ignores IllegalArgumentException (2026-11-30, io wave, Task 4; defect 234)

- Java: `setHomeAttributes`, `setEnvironmentAttributes`, `setCameraAttributes` and `setPolylineAttributes` (`HomeXMLHandler.java:944-951`,
  `988-995`, `1008-1015`, `1024-1031`, `1140-1147`, `1605-1628`, `1646-1661`) wrap a setter in `try { ... } catch
  (IllegalArgumentException ex) { // Ignore ... }`: the setter's other exceptions, a listener's among them (a handler whose
  `resolveObject` makes the object), go on.
- Before: each converted `catch (ex) {}` ignored every exception.
- After: each block runs through `HomeXMLHandler.ignoreIllegalArgument`, which rethrows anything but the `IllegalArgumentException`
  bridge (`createTextStyle`'s, around `valueOf` alone, too; defects 229 and 233 are the two other blocks).
- Reach: a listener added by a `resolveObject` override (none in the core or the page). No existing unit, golden or e2e test changed
  outcome.
- Proof: the 11 tests "HomeXMLHandler lets any exception but an IllegalArgumentException of a ... listener go", red before the fix (the
  listener's exception swallowed).

### HomeXMLHandler read the version with JavaScript's parseInt (2026-11-30, io wave, Task 4; defect 235)

- Java: `createHome` (`HomeXMLHandler.java:900-915`) reads `version` with `Integer.parseInt`, and turns its `NumberFormatException`
  into `SAXException("Invalid value for integer attribute version", ex)`: an optional sign and decimal digits (of any script,
  `Character.digit`) within an int, nothing else (no space, no point, no `0x`). Printed by OpenJDK 21 for `abc`, ` 7400`, `0x10`,
  `99999999999`, `6000.5`, the empty text (each `For input string: "..."`) and `٦٠٠٠` (6000).
- Before: JavaScript's `parseInt` read what it could and never threw: `NaN`, 7400, 16, 99999999999, 6000.
- After: a new bridge, `Integer.parseInt` (`sh3djs/src/core.js`, with `Long.parseLong` and `Long.parseLongToInt`: Java's digits and
  bounds, `NumberFormatException` with Java's message; tested in `tests/unit/core/Integer.test.mjs` against 906 answers and every
  digit printed by OpenJDK 21, `tests/unit/fixtures/java-parse/integer-parse.txt` and `digit-ranges.txt`).
- Reach: a hand-edited or damaged `Home.xml`. No existing unit, golden or e2e test changed outcome.
- Proof: the 8 cases "version ..." of `HomeXMLHandler.test.mjs`, red before the fix.

### HomeXMLHandler read a camera's time with JavaScript's parseInt (2026-11-30, io wave, Task 4; defect 236)

- Java: `setCameraAttributes` (`HomeXMLHandler.java:1148-1155`) reads `time` with `Long.parseLong` (`SAXException("Invalid value for
  long attribute time", ex)`). Printed by OpenJDK 21 for `12abc` and `1795348800000.5`.
- Before: `parseInt` read 12 and 1795348800000.
- After: `Long.parseLong` (defect 235's bridge).
- Reach / Proof: as defect 235; the cases "camera time not a long" and "camera time a decimal".

### HomeXMLHandler read integer attributes with JavaScript's parseInt (2026-11-30, io wave, Task 4; defect 237)

- Java: `parseOptionalInteger` (`HomeXMLHandler.java:1861-1872`, for `photoWidth`, `photoHeight`, `photoQuality`, `videoWidth`,
  `videoQuality`, `videoFrameRate`, `elevationIndex` and `modelFlags`) reads with `Integer.parseInt`. Printed by OpenJDK 21 for
  `elevationIndex="1.5"`, `modelFlags="x"` and `photoWidth="640px"`.
- Before: `parseInt` gave 1, `NaN` and 640.
- After: `Integer.parseInt` (defect 235's bridge).
- Reach / Proof: as defect 235; the cases "level elevationIndex not an integer", "piece modelFlags not an integer" and "video and photo
  sizes not integers".

### HomeXMLHandler read long attributes with JavaScript's parseInt (2026-11-30, io wave, Task 4; defect 238)

- Java: `parseOptionalLong` (`HomeXMLHandler.java:1874-1885`, for `creationDate` and `modelSize`) reads with `Long.parseLong`. Printed
  by OpenJDK 21 for `modelSize="1e3"` and `creationDate="soon"`.
- Before: `parseInt` gave 1 and `NaN`.
- After: `Long.parseLong` (defect 235's bridge).
- Reach / Proof: as defect 235; the cases "piece modelSize not a long" and "piece creationDate not a long".

### HomeXMLHandler read colors with JavaScript's parseInt (2026-11-30, io wave, Task 4; defect 239)

- Java: `parseOptionalColor` (`HomeXMLHandler.java:1847-1859`) returns `(int)Long.parseLong(color, 16)`: hexadecimal digits within a
  long, the low 32 bits kept. Printed by OpenJDK 21: `zz`, `12zz`, the empty text and the 17 digits `FFFFFFFFFFFFFFFFF` throw
  (`For input string: "..." under radix 16`); `123456789ABCDEF0` gives `9ABCDEF0`.
- Before: `parseInt(color, 16) | 0` gave 0, 0x12, 0 and 0, and `9ABCDF00` (the long rounded to a double before its low bits were
  taken).
- After: `Long.parseLongToInt(color, 16)` (defect 235's bridge), exact for every long.
- Reach / Proof: as defect 235; the 6 cases "piece color ...".

### HomeXMLHandler read decimals with Big.js's syntax (2026-11-30, io wave, Task 4; defect 240)

- Java: `parseOptionalDecimal` (`HomeXMLHandler.java:1887-1898`, for `price` and `valueAddedTaxPercentage`) reads with `new
  BigDecimal(value)`: a leading `+` and the digits of any script are read; a `NumberFormatException` gives `SAXException("Invalid value
  for decimal attribute ...", ex)`. Printed by OpenJDK 21: `+12.5` is 12.5, `١٢.٥` 12.5, `-0` 0, and `12,5` and the empty text throw.
- Before: `new Big(value)` refused `+12.5` and `١٢.٥`, kept the sign of `-0`, and its own `Error` (`[big.js] Invalid number`) was the
  cause.
- After: a new bridge, `BigDecimal.parse` (`sh3djs/src/core.js`: `BigDecimal(String)`'s two loops and `parseExp`, its messages and its
  `ArrayIndexOutOfBoundsException` cause; tested in `tests/unit/core/BigDecimal.test.mjs` against 420 texts printed by OpenJDK 21,
  `tests/unit/fixtures/java-parse/decimal-parse.txt`), giving a Big (the JS edition keeps no scale: "Findings left unfixed").
- Reach / Proof: as defect 235; the cases "piece price not a decimal", "piece price with a plus", "piece vat not a decimal" and "piece
  price negative zero and others".

### HomeXMLHandler split a dash pattern with JavaScript's split (2026-11-30, io wave, Task 4; defect 241)

- Java: `setPolylineAttributes` (`HomeXMLHandler.java:1629-1641`) splits `dashPattern` with `split(" ")`, which leaves out the empty
  parts at the end: `1.5 0.5 ` is the pattern `[1.5, 0.5]`, and two spaces an empty pattern (whose export then throws, defect 228).
  Printed by OpenJDK 21.
- Before: JavaScript's `split` kept them: `[1.5, 0.5, NaN]` and `[NaN, NaN, NaN]`.
- After: a new bridge, `JavaString.split(value, regex, limit)` (`sh3djs/src/core.js`, Java's fast path for a one-character regex;
  tested in `tests/unit/core/JavaString.test.mjs` against 1110 splits printed by OpenJDK 21,
  `tests/unit/fixtures/java-parse/string-split.txt`). The handler's three other splits go through it too, with Java's limits
  (`split(" ", 12)` for a transformation's matrix, `split(" ", 9)` for `modelRotation`, `split(" ")` for `tags`): no answer changes
  until Task 5's float parsing reads their last part as Java does.
- Reach / Proof: a dash pattern ending with a space; the cases "polyline dash pattern trailing space" and "... only spaces".

### HomeXMLHandler kept levels in a JavaScript object (2026-11-30, io wave, Task 4; defect 242)

- Java: `levels` is a `HashMap` (`HomeXMLHandler.java:481`): `put` with the level's id, a null key for a level without id
  (`:620`), `get` for each level reference (`:661`, `:674`, `:689`, `:697`, `:705`, `:713`) and the selected level (`:938`); any other
  id gives null. Printed by OpenJDK 21: a reference `constructor`, `toString`, `__proto__` ... finds no level; a reference `null`
  finds the level whose id is `null`, never one without id.
- Before: an object: a reference named like a member of `Object.prototype` gave that member (a function: the exporter then threw
  `No Id provided for object of class Function`), a level with id `__proto__` replaced the object's prototype, and a level without id
  was stored under `"null"`.
- After: a `Map`, read through `HomeXMLHandler.get` (null for a missing key, as `HashMap.get`).
- Reach: a `Home.xml` with such ids. No existing unit, golden or e2e test changed outcome.
- Proof: the cases "level references named like object members", "level and wall ids named like object members", "level without id
  and reference null" and "level id null and level without id", red before the fix.

### HomeXMLHandler kept the joined walls in a JavaScript object (2026-11-30, io wave, Task 4; defect 243)

- Java: `joinedWalls` is a `HashMap` (`HomeXMLHandler.java:482`, `:668`, `:868-882`), as `levels` (defect 242).
- Before: an object: `wallAtStart="constructor"` threw `joinedWallAtStart.getWall is not a function` at the end of the document, and
  a wall without id (stored under `"null"`) answered for `wallAtStart="null"`.
- After: a `Map`, as defect 242.
- Proof: the cases "wall joins named like object members", "level and wall ids named like object members" and "walls without id and
  wall id null", red before the fix.

### HomeXMLHandler stored a property without a name under "null" (2026-11-30, io wave, Task 4; defect 244)

- Java: `<property>` puts `attributesMap.get("name")` into a `HashMap` (`HomeXMLHandler.java:817-824`): a null key without a name,
  apart from a property named `"null"`; `setHomeAttributes` and `setProperties` (`:926-930`, `:1839-1841`) set each entry, so the
  home and the object get a property named null (`docs/REFACTOR.md`, next-wave item 3, the handler's part; the exporter's is defects
  226 and 227). Printed by OpenJDK 21.
- Before: an object: the name became `"null"`, and one property named `"null"` overwrote the other.
- After: the stack of properties holds `Map`s.
- Proof: the cases "property without name" and "property content without name", and the test "a <property> without a name gives a
  property named null, apart from one named "null"", red before the fix.

### HomeXMLHandler lost a property named __proto__ (2026-11-30, io wave, Task 4; defect 245)

- Java: the same `HashMap` (defect 244) keeps any name. Printed by OpenJDK 21 for `__proto__`, `constructor` and `toString` on the
  home and on a wall.
- Before: `object["__proto__"] = value` set the object's prototype (to nothing, for a string): the property was lost.
- After: the `Map`s of defect 244.
- Proof: the case "property named like object members", red before the fix.

### HomeXMLHandler threw a TypeError for an element read with an empty stack (2026-11-30, io wave, Task 4; defect 246)

- Java: `<textStyle>` and `<property>` read the top of the `textStyles` and `properties` stacks (`HomeXMLHandler.java:719`, `:820`,
  `:822`), which `Stack.peek` refuses when empty: a document whose root is a `<textStyle>`, or a `<property>` read after a home by the
  same handler, throws `EmptyStackException` (printed by OpenJDK 21).
- Before: the converted `peek` gave null, and the write into it threw a `TypeError`.
- After: `HomeXMLHandler.peek` throws the `EmptyStackException` bridge (Task 2's), as `Stack.peek`.
- Proof: the cases "root text style" and "root property after a home", red before the fix.

### HomeXMLHandler wrapped any exception of a camera's time in a SAXException (2026-11-30, io wave, Task 4 fix round 1; defect 247)

- Java: `setCameraAttributes` (`HomeXMLHandler.java:1148-1155`) wraps `camera.setTime(Long.parseLong(time))` in `try { ... } catch
  (NumberFormatException ex) { throw new SAXException("Invalid value for long attribute time", ex); }`: a camera listener's other
  exception (a camera made by a `resolveObject` override, as for defect 234) goes on. Printed by OpenJDK 21
  (`CatchProbe`, a TIME listener): an `IllegalStateException` goes out of the parse; a `NumberFormatException` is wrapped.
- Before: the converted `catch (ex)` wrapped every exception.
- After: `HomeXMLHandler.wrapNumberFormat(message, action)` turns only the `NumberFormatException` bridge into the `SAXException`. The
  version (`createHome`) and `parseOptionalColor`, `parseOptionalInteger`, `parseOptionalLong` and `parseOptionalDecimal` use it too:
  only their bridge's `NumberFormatException` can arise there, so no answer changes for them.
- Reach: a listener added by a `resolveObject` override. No existing unit, golden or e2e test changed outcome.
- Proof: the test "HomeXMLHandler wraps only a NumberFormatException of the time block in a SAXException (... defect 247)", red before
  the fix (the listener's `IllegalStateException` wrapped).

### HomeXMLHandler's transformation block let a NumberFormatException of resolveObject go unwrapped (2026-11-30, io wave, Task 4 fix round 1; defect 248)

- Java: the `transformation` branch of `endElement` (`HomeXMLHandler.java:740-760`) encloses the matrix's `Float.parseFloat`s, `new
  Transformation(...)` and `resolveObject(transformation, ...)` in `try { ... } catch (NumberFormatException ex) { throw new
  SAXException("Invalid value for attribute matrix", ex); }`. Printed by OpenJDK 21 (`CatchProbe`, a `resolveObject` override that
  throws for the transformation): a `NumberFormatException` is wrapped, an `IllegalStateException` goes on.
- Before: until the stage-2 commit (3b3f611) the converted `catch (ex)` wrapped any exception; that commit removed the block as
  unreachable (JavaScript's `parseFloat` never throws), so a `NumberFormatException` of `resolveObject` went out unwrapped.
- After: the block runs through `HomeXMLHandler.wrapNumberFormat` (defect 247), around the same statements as Java's `try`; the io
  wave's Task 5 makes its parses `Float.parseFloat`.
- Reach: a `resolveObject` override. No existing unit, golden or e2e test changed outcome.
- Proof: the test "... of the matrix block ... (defect 248)", red before the fix.

### HomeXMLHandler's dash pattern block let a listener's NumberFormatException go unwrapped (2026-11-30, io wave, Task 4 fix round 1; defect 249)

- Java: `setPolylineAttributes` (`HomeXMLHandler.java:1629-1641`) encloses the split, the `Float.parseFloat`s and
  `polyline.setDashPattern(pattern)` in `try { ... } catch (NumberFormatException ex) { throw new SAXException("Invalid value for
  dash pattern", ex); }`. Printed by OpenJDK 21 (`CatchProbe`, a DASH_PATTERN listener): a `NumberFormatException` is wrapped, an
  `IllegalStateException` goes on (out of `setDashStyle`, which fires DASH_PATTERN first, `Polyline.java:392`).
- Before / After / Reach: as defect 248 (the block removed by 3b3f611; now `wrapNumberFormat` around Java's statements).
- Proof: the test "... of the dash block ... (defect 249)", red before the fix.

### HomeXMLHandler's IllegalArgumentException catches let a NumberFormatException go (2026-11-30, io wave, Task 4 fix round 1; defect 250)

- Java: `NumberFormatException` extends `IllegalArgumentException`, so each `catch (IllegalArgumentException ex)` of the handler
  (defect 234's sites) ignores it too. Printed by OpenJDK 21 (`CatchProbe`): a listener of the environment's drawing mode, a camera's
  lens, a wall's pattern, the home's sorted property or a polyline's cap style throwing `NumberFormatException` leaves the home read.
- Before: `HomeXMLHandler.ignoreIllegalArgument` (defect 234) tested `instanceof IllegalArgumentException`, which the core's
  `NumberFormatException` bridge is not (its `__classes` names the superclass): the exception went out of the parse.
- After: it ignores the `NumberFormatException` bridge too.
- Reach: as defect 234. No existing unit, golden or e2e test changed outcome.
- Proof: the 11 tests "HomeXMLHandler ignores a NumberFormatException of a ... listener, an IllegalArgumentException (... defect
  250)", red before the fix.

### XMLWriter.writeFloatAttribute wrote the JS number's text (2026-12-01, io wave, Task 5; defect 251)

- Java: `writeFloatAttribute(String, float)` writes `String.valueOf(value)` (`XMLWriter.java:148-150`), `(String, Float)`
  `value.toString()` (`:166-170`): `Float.toString` of a float, `250.0`, `3.1415927`, `1.0E-5`, `1.0E7`, `-0.0`, `NaN`; `(String, float,
  float)` skips the value when the two floats are equal (`:156-160`). A caller's double is a float before the call (Java's parameter).
  Printed by OpenJDK 21 (`tests/unit/core/io/XMLWriter.test.mjs` cites the probe's calls and output).
- Before: the JS number's own text (`250`, `0.30000000447034836` for the float `0.3f` held as a double, `1e-5`), and the default compared
  with the double, so `2400 / 3600` against `Math.fround(2400 / 3600)` was written.
- After: `Float.toString` of the bridge of `sh3djs/src/core.js` (OpenJDK 21's shortest decimal, the io wave's Task 1), the default
  compared with `Math.fround` of both values (ruling P5-C).
- Reach: every float attribute of every saved home (`.sh3x`): a whole value now ends in `.0`, a double that is not a float is written as
  the float Java would hold. The golden files changed in this commit (`--replace 251`, the attributes listed in the commit message); the
  pre-floats copies `tests/unit/core/golden/*.pre-floats.xml` read back to Java's float of each old value (`roundtrip.test.mjs`).
  `HomeXMLExporter.test.mjs` (the whole values of a piece, a sash, a light source and shelves) and `smoke.spec.ts` (`width='60.0'`) now
  expect Java's texts.
- Proof: the test "writeFloatAttribute writes Float.toString of the float nearest the value ... (... defect 251)", red before the fix.

### HomeXMLExporter.floatToString compared and wrote a double (2026-12-01, io wave, Task 5; defect 252)

- Java: `floatToString(float f)` (`HomeXMLExporter.java:892-902`), for the model rotation, the transformation matrices and the dash
  pattern, returns `0`, `1` or `-1` within `1E-6` of them, else `String.valueOf(f)`; `f` is a float. Printed by OpenJDK 21 (the private
  method called by reflection): `1E-6f` and `1.000001f` give `0` and `1`, `5f` gives `5.0`, `(float)Math.PI` `3.1415927`.
- Before: the double compared (`1E-6` and `1.000001` are not within `1E-6`) and written with `String(f)` (`5`, `3.141592653589793`).
- After: `Math.fround(f)` first, then `Float.toString`.
- Reach: the `modelRotation`, `matrix` and `dashPattern` attributes of a saved home. Proof: the test "HomeXMLExporter.floatToString
  writes the float nearest the value ... (... defect 252)", red before the fix.

### HomeXMLHandler.parseFloat read with JavaScript's parseFloat (2026-12-01, io wave, Task 5; defect 253)

- Java: `parseFloat` (`HomeXMLHandler.java:1913-1924`) returns `Float.parseFloat(value)` and turns its `NumberFormatException` into
  `SAXException("Invalid value for float attribute " + name, ex)`. `Float.parseFloat` trims the text, reads Java's suffixes (`f`, `d`)
  and hexadecimal floats and rounds the decimal once to the nearest float. Printed by OpenJDK 21 (`tests/unit/fixtures/home-xml-handler`,
  the cases "float attributes in Java's syntaxes", "float attribute not a number", "float attribute empty", "float attribute with two
  points"): `1.0000000596046447753906250001` reads `1.0000001` (just above the midpoint of 1 and the next float), `0x1p3` 8, `abc`, the
  empty text and `1.2.3` throw.
- Before: JavaScript's `parseFloat` gave the double (`1.0000000596046448`, which `Math.fround` would round to 1), 0 for `0x1p3`, and
  `NaN` or a prefix where Java throws; the catch Java has there had been removed at stage 2 (3b3f611), as nothing could throw.
- After: `Float.parseFloat` of the bridge, inside `wrapNumberFormat` with Java's message, the catch Java has.
- Reach: every float a saved home holds, read as Java's float. Proof: the test "parseFloat reads a float attribute as Float.parseFloat
  does (... defect 253)" and the cases above, red before the fix.

### HomeXMLHandler.parseOptionalFloat read with JavaScript's parseFloat (2026-12-01, io wave, Task 5; defect 254)

- Java: `parseOptionalFloat` (`HomeXMLHandler.java:1900-1911`), as `parseFloat` (defect 253), `null` without the attribute.
- Before / After / Reach: as defect 253. Proof: the test "parseOptionalFloat reads an optional float attribute ... (... defect 254)"
  and the case "optional float not a number", red before the fix.

### HomeXMLHandler read a transformation's matrix with JavaScript's parseFloat (2026-12-01, io wave, Task 5; defect 255)

- Java: the `transformation` branch of `endElement` (`HomeXMLHandler.java:740-759`) reads the twelve values with `Float.parseFloat`
  inside the block whose `NumberFormatException` becomes `SAXException("Invalid value for attribute matrix", ex)` (defect 248).
- Before: JavaScript's `parseFloat` (a double, `0x1p1` read as 0, `x` as `NaN`). After: `Float.parseFloat` in the same block.
- Proof: the test "a transformation matrix is read with Float.parseFloat (... defect 255)" and the cases "transformation matrix in
  Java's syntaxes" and "transformation matrix not a number", red before the fix.

### HomeXMLHandler read a piece's modelRotation with JavaScript's parseFloat (2026-12-01, io wave, Task 5; defect 256)

- Java: `createPieceOfFurniture` (`HomeXMLHandler.java:1209-1227`) splits `modelRotation` with `split(" ", 9)` and reads the nine values
  with `Float.parseFloat` in `try { ... } catch (NumberFormatException ex) { throw new SAXException("Invalid value for attribute
  modelRotation", ex); }`: a tenth value stays in the ninth (`1 5`), which throws. Printed by OpenJDK 21: the cases "piece
  modelRotation in Java's syntaxes", "piece modelRotation with a tenth value" and "piece modelRotation not a number".
- Before: JavaScript's `parseFloat` (`1 5` read as 1, `one` as `NaN`), and no catch (removed at stage 2 as nothing threw).
- After: `Float.parseFloat` inside `wrapNumberFormat` with Java's message, around the nine parses Java's try encloses.
- Proof: the test "a piece's modelRotation is read with Float.parseFloat ... (... defect 256)" and the cases above, red before the fix.

### HomeXMLHandler read a polyline's dash pattern with JavaScript's parseFloat (2026-12-01, io wave, Task 5; defect 257)

- Java: `setPolylineAttributes` (`HomeXMLHandler.java:1629-1641`) reads each part with `Float.parseFloat` inside the block of defect 249.
- Before: JavaScript's `parseFloat` (`a` read as `NaN`). After: `Float.parseFloat` in the same block.
- Proof: the test "a polyline's dash pattern is read with Float.parseFloat (... defect 257)" and the cases "polyline dash pattern in
  Java's syntaxes" and "polyline dash pattern not a number", red before the fix.

### Room.setNameAngle stored a double (2026-12-01, io wave, Task 5; defect 258)

- Java: `setNameAngle(float)` (`Room.java:201-209`) stores `(float)((nameAngle % TWICE_PI + TWICE_PI) % TWICE_PI)` (`:203`) and fires
  only when that float differs from the stored one. Printed by OpenJDK 21: `setNameAngle(-1.5f)` stores `4.7831855`, and
  `setNameAngle(4.7831855f)` then fires nothing.
- Before: the double `4.783185307179586`, and the second call fired (the double differs from the float). The exporter, writing the
  shortest text of the double, wrote `4.78318530717958...`; with defect 251 it writes Java's `4.7831855`, which read back no longer
  equalled the model's double (`Room.test.mjs`, the round trip of Review Focus 5), so the two change in one commit (ruling P5-C).
- After: `Room.toPositiveAngle` returns `Math.fround` of the angle, Java's cast.
- Reach: a room's name angle in the model and in a saved home. Proof: the test "Room.setNameAngle and setAreaAngle store the float
  Java casts the angle to (... defects 258 and 259)", red before the fix.

### Room.setAreaAngle stored a double (2026-12-01, io wave, Task 5; defect 259)

- Java: `setAreaAngle(float)` (`Room.java:446-454`), the cast at `:448`. Printed by OpenJDK 21: `setAreaAngle(7.5f)` stores `1.2168146`.
- Before / After / Reach / Proof: as defect 258 (the same helper).

### Label.setAngle stored a double (2026-12-01, io wave, Task 5; defect 260)

- Java: `setAngle(float)` (`Label.java:236-244`) stores `(float)((angle % TWICE_PI + TWICE_PI) % TWICE_PI)` (`:238`). Printed by OpenJDK
  21: `setAngle(-1.5f)` stores `4.7831855`, and `setAngle(4.7831855f)` then fires nothing.
- Before: the double, and the second call fired. After: `Label.toPositiveAngle` returns `Math.fround` of the angle.
- Reach: a label's angle in the model and in a saved home. Proof: the test "Label.setAngle and setPitch store the float Java casts the
  angle to (... defects 260 and 261)", red before the fix.

### Label.setPitch stored a double (2026-12-01, io wave, Task 5; defect 261)

- Java: `setPitch(Float)` (`Label.java:262-273`), the cast at `:265`. Printed by OpenJDK 21: `setPitch(7.5f)` stores `1.2168146`.
- Before / After / Reach / Proof: as defect 260 (the same helper).

### HomeEnvironment's default video speed was a double (2026-12-01, io wave, Task 5; defect 262)

- Java: the constructor stores `this.videoSpeed = 2400f / 3600` (`HomeEnvironment.java:147`), a float division. Printed by OpenJDK 21:
  `new HomeEnvironment().getVideoSpeed()` is `0.6666667` (`0.6666666865348816`).
- Before: the double `2400 / 3600` (`0.6666666666666666`), kept so that a default home still omitted `videoSpeed` while the exporter
  compared doubles; defect 251 compares floats, so the default now changes alone.
- After: `Math.fround(2400 / 3600)`.
- Reach: `getVideoSpeed()` of a default environment (2E-8 apart); nothing saved changes (no golden file changed). Proof: the test
  "HomeEnvironment() stores the float 2400f / 3600 as its default video speed (HE:147, defect 262)" and the two assertions of
  `HomeEnvironment.test.mjs` that pinned the double, red before the fix.

### HomePieceOfFurniture.setAngle stored a double (2026-12-01, io wave, Task 5; defect 263)

- Java: `setAngle(float)` (`HomePieceOfFurniture.java:1372-1384`) stores `(float)((angle % TWICE_PI + TWICE_PI) % TWICE_PI)` (`:1374`)
  and fires only when that float differs from the stored one. Printed by OpenJDK 21: `setAngle(-1.5f)` stores `4.7831855`, and
  `setAngle(4.7831855f)` then fires nothing.
- Before: the double `4.783185307179586`, and the second call fired. After: `HomePieceOfFurniture.toPositiveAngle` returns `Math.fround`
  of the angle, Java's cast (it serves the four setters of defects 263-266).
- Reach: a piece's angle in the model (a group takes the angle of its leading piece, so `HomeFurnitureGroup.test.mjs`'s three
  constructor tests now expect `Math.fround(Math.PI / 2)` and `Math.fround(Math.PI)`) and in a saved home (no golden file changed: the
  writer already wrote the float's text). Proof: the test "HomePieceOfFurniture's angle setters store the float Java casts the angle to
  (... defects 263-266)", red before the fix.

### HomePieceOfFurniture.setNameAngle stored a double (2026-12-01, io wave, Task 5; defect 264)

- Java: `setNameAngle(float)` (`HomePieceOfFurniture.java:659-667`), the cast at `:661`. Printed by OpenJDK 21: `setNameAngle(7.5f)`
  stores `1.2168146`. Before / After / Reach / Proof: as defect 263.

### HomePieceOfFurniture.setPitch stored a double (2026-12-01, io wave, Task 5; defect 265)

- Java: `setPitch(float)` (`HomePieceOfFurniture.java:1396-1410`), the cast at `:1399`. Printed by OpenJDK 21: `setPitch(-0.3f)` stores
  `5.9831853`. Before / After / Reach / Proof: as defect 263.

### HomePieceOfFurniture.setRoll stored a double (2026-12-01, io wave, Task 5; defect 266)

- Java: `setRoll(float)` (`HomePieceOfFurniture.java:1424-1438`), the cast at `:1427`. Printed by OpenJDK 21: `setRoll(6.9f)` stores
  `0.6168148`. Before / After / Reach / Proof: as defect 263.

### HomePieceOfFurniture.scale stored double products (2026-12-01, io wave, Task 5; defect 267)

- Java: `scale(float)` (`HomePieceOfFurniture.java:900-904`) calls `setWidth(getWidth() * scale)`, `setDepth(...)` and `setHeight(...)`
  with float products. Printed by OpenJDK 21: a piece of 30.7f x 40.9f x 50.3f scaled by 1.3f is 39.91 x 53.17 x 65.39.
- Before: the double products (`39.90999952793118`, ...). After: `Math.fround` of each product.
- Reach: a scaled piece's sizes in the model and in a saved home. Proof: the test "HomePieceOfFurniture.scale stores the float
  products of its sizes (HPF:900-904, defect 267)", red before the fix.

### HomeFurnitureGroup.updateLocationAndSize computed in doubles (2026-12-01, io wave, Task 5; defect 268)

- Java: `updateLocationAndSize` (`HomeFurnitureGroup.java:156-258`) computes in floats: the elevation (`Math.min` of float differences,
  `:192`, and each piece's new elevation, `:194`), the height and drop-on-top elevation (float sums and products, `:209-216`), the
  pieces' outlines (`GeneralPath`, a `Path2D.Float`, turned by `createTransformedShape`, which rounds every turned point to a float,
  `:222-233`; OpenJDK 21's `Path2D.getBounds2D` gives a `Rectangle2D.Double` of those points, not the `Rectangle2D.Float` of older JDKs,
  printed by OpenJDK 21), the center (a `Point2D.Float`, `:236-238`), the `(float)` size (`:241-251`), the float division of the
  drop-on-top elevation (`:254`) and the `(float)` center (`:255-256`).
- Before: every value in doubles, the outline turned by `geom.js`'s `createTransformedShape`, which keeps doubles.
- After: `Math.fround` at each of those places, the outline turned by `Path2DFloat.createTransformedShape` (ruling P5-D, the bridge of
  the io wave's Task 1).
- Reach: a group's location and size in the model and in a saved home, and its pieces' elevations when it is made. The group of
  `golden/furniture.xml` now writes `width='144.34247' depth='146.53642'` (was `144.34245` and `146.5364`, the floats of the core's
  doubles), Java's values: printed by OpenJDK 21 for its two pieces grouped by `new HomeFurnitureGroup(..., 0.5f, true, "Dining")`
  (`--replace 268`; `roundtrip.test.mjs`'s pre-floats check compares a group's computed values with those).
- Proof: the test "HomeFurnitureGroup computes its location and size and moves, turns, resizes and mirrors its pieces in Java's floats
  (... defects 268-277)", against `tests/unit/fixtures/home-furniture-group/java-output.txt` (31 lines printed by OpenJDK 21, its
  program kept as its `#` lines): every line differed before the fix. Each method of defects 268-277, its rounding removed alone (and
  that of the helpers it calls, during its own call; a scratch script of the task), gives a line of its own step that differs from
  Java's; so does the outline turned by `geom.js` alone.

### HomeFurnitureGroup.setAngle turned its pieces in doubles (2026-12-01, io wave, Task 5; defect 269)

- Java: `setAngle(float)` (`HomeFurnitureGroup.java:924-940`): the float `angleDelta` (`:926`), each piece's float angle sum (`:931`)
  and its turned position `getX() + (float)((piece.getX() - getX()) * cos - (piece.getY() - getY()) * sin)` (`:932-933`: float
  differences, a turn in doubles, a float sum).
- Before: doubles. After: `Math.fround` at each, the turn through the helpers `turnedX` and `turnedY`, which the other methods share.
- Reach / Proof: as defect 268 (the fixture's `setAngle(1.1)` lines).

### HomeFurnitureGroup.setX moved its pieces by a double (2026-12-01, io wave, Task 5; defect 270)

- Java: `setX(float)` (`HomeFurnitureGroup.java:946-956`): `float dx = x - getX()`, each piece at `piece.getX() + dx`, a float sum.
- Before: double sums. After: `Math.fround` of the difference and of each sum. Reach / Proof: as defect 268 (`setX(33.3)`).

### HomeFurnitureGroup.setY moved its pieces by a double (2026-12-01, io wave, Task 5; defect 271)

- Java: `setY(float)` (`HomeFurnitureGroup.java:962-972`), as `setX`. Before / After / Reach / Proof: as defect 270 (`setY(-7.7)`).

### HomeFurnitureGroup.setWidth resized and moved its pieces in doubles (2026-12-01, io wave, Task 5; defect 272)

- Java: `setWidth(float)` (`HomeFurnitureGroup.java:979-1004`): the float factor (`:981`) and angle difference (`:985`), each piece's
  float width and depth `size + size * (factor - 1) * Math.abs((float)Math.cos(angleDelta))` (`:988-989`), its position turned to the
  group's axes, stretched (`:996`) and turned back, each step a float (`:993-999`).
- Before: doubles. After: `Math.fround` at each, through the helpers `resized`, `turnedX`, `turnedY` and `scaledX`.
- Reach / Proof: as defect 268 (`setWidth(55.5)`).

### HomeFurnitureGroup.setDepth resized and moved its pieces in doubles (2026-12-01, io wave, Task 5; defect 273)

- Java: `setDepth(float)` (`HomeFurnitureGroup.java:1011-1036`), as `setWidth` along the other axis. Before / After / Reach / Proof: as
  defect 272 (`setDepth(44.4)`; the helper `scaledY`).

### HomeFurnitureGroup.setHeight resized and raised its pieces in doubles (2026-12-01, io wave, Task 5; defect 274)

- Java: `setHeight(float)` (`HomeFurnitureGroup.java:1043-1055`): the float factor, each piece's float height product and its elevation
  `getElevation() + (piece.getElevation() - getElevation()) * heightFactor` in floats.
- Before: doubles. After: `Math.fround` at each (the helper `scaledElevation`). Reach / Proof: as defect 268 (`setHeight(66.6)`).

### HomeFurnitureGroup.scale scaled in doubles (2026-12-01, io wave, Task 5; defect 275)

- Java: `scale(float)` (`HomeFurnitureGroup.java:1062-1086`): each piece's float size products, its position turned, scaled and turned
  back in floats, its elevation scaled in floats, then the group's own float size products (`:1083-1085`).
- Before: doubles. After: `Math.fround` at each. Reach / Proof: as defect 268 (`scale(1.3)`).

### HomeFurnitureGroup.setElevation raised its pieces by a double (2026-12-01, io wave, Task 5; defect 276)

- Java: `setElevation(float)` (`HomeFurnitureGroup.java:1092-1102`): `float elevationDelta`, each piece at a float sum.
- Before: doubles. After: `Math.fround`. Reach / Proof: as defect 268 (`setElevation(4.4)`).

### HomeFurnitureGroup.setModelMirrored mirrored its pieces in doubles (2026-12-01, io wave, Task 5; defect 277)

- Java: `setModelMirrored(boolean)` (`HomeFurnitureGroup.java:1108-1129`): each piece's float angle `2 * angle - piece.getAngle()`
  (`:1114`) and its position turned, mirrored (`:1121`) and turned back in floats.
- Before: doubles. After: `Math.fround` at each. Reach / Proof: as defect 268 (`setModelMirrored(true)`).

### Home's default cameras held double angles (2026-12-01, io wave, Task 5; defect 278)

- Java: `init` (`Home.java:412-416`) makes the top camera with `(float)Math.PI`, `(float)Math.PI / 4` and `(float)Math.PI * 63 / 180`,
  and the observer camera with `7 * (float)Math.PI / 4`, `(float)Math.PI / 16` and the same field of view, each operation of a float and
  an int a float. Printed by OpenJDK 21 (`new Home()`): yaw `3.1415927`, pitch `0.7853982`, field of view `1.0995575`; observer yaw
  `5.4977875`, pitch `0.19634955`.
- Before: the doubles (`Math.PI * 63 / 180`, whose float is `1.0995574`; `7 * Math.PI / 4`, whose float is `5.497787`).
- After: Java's float expressions, `Math.fround` at each operation.
- Reach: every new home's cameras, and so every saved home that keeps them. The golden files changed (`--replace 278`, the
  attributes in the commit message). The handler fixture (`tests/unit/fixtures/home-xml-handler`) now compares every number as the text
  Java writes: these were the last values that differed past the sixth digit.
- Proof: the test "a new home's cameras hold Java's float angles (HJ:412-416, defect 278)", red before the fix.

### Polyline.move added in doubles (2026-12-01, io wave, Task 5; defect 279)

- Java: `move(float dx, float dy)` (`Polyline.java:746-755`) adds `dx` and `dy` to its points (`points [i][0] += dx`), float sums. Printed by OpenJDK 21: coordinates `0.1f` and
  `0.7f` (or `0.2f`) moved by `0.2f` and `0.1f` (or `0.7f`) give `0.3` and `0.8` (or `0.9`).
- Before: double sums (`0.30000000447034836`, `0.7999999895691872`), left so by ruling PR-8 until the exporter wrote floats.
- After: `Math.fround` of each sum.
- Reach: a moved Polyline's coordinates in the model and in a saved home. Proof: the test "Polyline.move stores the float sums Java stores ..."
  (defect 279), red before the fix.

### Label.move added in doubles (2026-12-01, io wave, Task 5; defect 280)

- Java: `move(float dx, float dy)` (`Label.java:348-351`) adds `dx` and `dy` to its point, float sums. Printed by OpenJDK 21: coordinates `0.1f` and
  `0.7f` (or `0.2f`) moved by `0.2f` and `0.1f` (or `0.7f`) give `0.3` and `0.8` (or `0.9`).
- Before: double sums (`0.30000000447034836`, `0.7999999895691872`), left so by ruling PR-8 until the exporter wrote floats.
- After: `Math.fround` of each sum.
- Reach: a moved Label's coordinates in the model and in a saved home. Proof: the test "Label.move stores the float sums Java stores ..."
  (defect 280), red before the fix.

### DimensionLine.move added in doubles (2026-12-01, io wave, Task 5; defect 281)

- Java: `move(float dx, float dy)` (`DimensionLine.java:642-647`) adds `dx` and `dy` to its ends, float sums. Printed by OpenJDK 21: coordinates `0.1f` and
  `0.7f` (or `0.2f`) moved by `0.2f` and `0.1f` (or `0.7f`) give `0.3` and `0.8` (or `0.9`).
- Before: double sums (`0.30000000447034836`, `0.7999999895691872`), left so by ruling PR-8 until the exporter wrote floats.
- After: `Math.fround` of each sum.
- Reach: a moved DimensionLine's coordinates in the model and in a saved home. Proof: the test "DimensionLine.move stores the float sums Java stores ..."
  (defect 281), red before the fix.

### Room.move added in doubles (2026-12-01, io wave, Task 5; defect 282)

- Java: `move(float dx, float dy)` (`Room.java:844-853`) adds `dx` and `dy` to its points, float sums. Printed by OpenJDK 21: coordinates `0.1f` and
  `0.7f` (or `0.2f`) moved by `0.2f` and `0.1f` (or `0.7f`) give `0.3` and `0.8` (or `0.9`).
- Before: double sums (`0.30000000447034836`, `0.7999999895691872`), left so by ruling PR-8 until the exporter wrote floats.
- After: `Math.fround` of each sum.
- Reach: a moved Room's coordinates in the model and in a saved home. Proof: the test "Room.move stores the float sums Java stores ..."
  (defect 282), red before the fix.

### Wall.move added in doubles (2026-12-01, io wave, Task 5; defect 283)

- Java: `move(float dx, float dy)` (`Wall.java:1185-1190`) adds `dx` and `dy` to its ends, float sums. Printed by OpenJDK 21: coordinates `0.1f` and
  `0.7f` (or `0.2f`) moved by `0.2f` and `0.1f` (or `0.7f`) give `0.3` and `0.8` (or `0.9`).
- Before: double sums (`0.30000000447034836`, `0.7999999895691872`), left so by ruling PR-8 until the exporter wrote floats.
- After: `Math.fround` of each sum.
- Reach: a moved Wall's coordinates in the model and in a saved home. Proof: the test "Wall.move stores the float sums Java stores ..."
  (defect 283), red before the fix.

### HomePieceOfFurniture.move added in doubles (2026-12-01, io wave, Task 5; defect 284)

- Java: `move(float dx, float dy)` (`HomePieceOfFurniture.java:1828-1831`) adds `dx` and `dy` to its location, float sums. Printed by OpenJDK 21: coordinates `0.1f` and
  `0.7f` (or `0.2f`) moved by `0.2f` and `0.1f` (or `0.7f`) give `0.3` and `0.8` (or `0.9`).
- Before: double sums (`0.30000000447034836`, `0.7999999895691872`), left so by ruling PR-8 until the exporter wrote floats.
- After: `Math.fround` of each sum.
- Reach: a moved HomePieceOfFurniture's coordinates in the model and in a saved home. Proof: the test "HomePieceOfFurniture.move stores the float sums Java stores ..."
  (defect 284), red before the fix.

### Compass.move added in doubles (2026-12-01, io wave, Task 5; defect 285)

- Java: `move(float dx, float dy)` (`Compass.java:308-311`) adds `dx` and `dy` to its center, float sums. Printed by OpenJDK 21: coordinates `0.1f` and
  `0.7f` (or `0.2f`) moved by `0.2f` and `0.1f` (or `0.7f`) give `0.3` and `0.8` (or `0.9`).
- Before: double sums (`0.30000000447034836`, `0.7999999895691872`), left so by ruling PR-8 until the exporter wrote floats.
- After: `Math.fround` of each sum.
- Reach: a moved Compass's coordinates in the model and in a saved home. Proof: the test "Compass.move stores the float sums Java stores ..."
  (defect 285), red before the fix.

### ObserverCamera.move added in doubles (2026-12-01, io wave, Task 5; defect 286)

- Java: `move(float dx, float dy)` (`ObserverCamera.java:298-301`) adds `dx` and `dy` to its location, float sums. Printed by OpenJDK 21: coordinates `0.1f` and
  `0.7f` (or `0.2f`) moved by `0.2f` and `0.1f` (or `0.7f`) give `0.3` and `0.8` (or `0.9`).
- Before: double sums (`0.30000000447034836`, `0.7999999895691872`), left so by ruling PR-8 until the exporter wrote floats.
- After: `Math.fround` of each sum.
- Reach: a moved ObserverCamera's coordinates in the model and in a saved home. Proof: the test "ObserverCamera.move stores the float sums Java stores ..."
  (defect 286), red before the fix.

### HomeFurnitureGroup's setters compared a double with the float they hold (2026-12-01, io wave, Task 6; defect 287)

- Java: `setAngle(float)`, `setX(float)`, `setY(float)`, `setWidth(float)`, `setDepth(float)`, `setHeight(float)` and
  `setElevation(float)` (`HomeFurnitureGroup.java:924`, `:946`, `:962`, `:979`, `:1011`, `:1043`, `:1092`) take a float: a caller's
  double arrives as its float, which each compares with the value the group holds (`if (angle != getAngle())`) before it moves its
  pieces by the float difference and stores it.
- Before: the double compared and used as it came (defects 269-276 rounded what the methods compute, not their argument, Task 5's
  ruling T5-1). On a group at the float angle `0.4f`, `setAngle(0.4)` turned its pieces by the tiny double difference and fired 2
  events where Java does nothing; `setX(33.3)` and the others stored the double (`33.3 (not a float)`) and moved the pieces by the
  double difference, so 27 of the 31 lines of `tests/unit/fixtures/home-furniture-group/java-output.txt` differed when the setters
  were given the doubles of its float arguments. Found by the review of Task 5 (`setAngle`; reachable from
  `HomeFurnitureController.ts:1186`, which passes the double `toRadians` of the angle in degrees); the six other setters compare the
  same way.
- After: each takes `Math.fround` of its argument first, as Java's parameter does. `scale(float)` first did not (it does not compare
  its argument, ruling T5-1); defect 290 then gave it and the other float-parameter methods the controllers reach the same
  `Math.fround` at entry, so `scale(1.3)` takes the float `1.3f` as Java's parameter does.
- Proof: the tests "HomeFurnitureGroup's setters given a double take its float ... (defect 287)" (the fixture's lines for the doubles)
  and "... given a double whose float the group holds change nothing and fire nothing ... (defect 287)" (printed by OpenJDK 21: no
  event, no change), red before the fix.

### HomeXMLHandler set a print on a missing home before reading it (2026-12-01, io wave, Task 6; defect 288)

- Java: `endElement` (`HomeXMLHandler.java:609-610`, the `print` branch) runs `this.home.setPrint(createPrint(attributesMap))`: Java evaluates the
  argument before it invokes `setPrint` on `this.home`, so a `print` element read while the handler has no home (a document whose root
  is `print`) first reads the print's attributes. Printed by OpenJDK 21 (the handler fixture, cases "root print without orientation" and
  "root print without width"): `SAXException: Missing paperOrientation attribute`, `SAXException: Missing float attribute paperWidth`;
  with every attribute ("root print"), the NullPointerException of `setPrint`.
- Before: JavaScript reads the member `this.home.setPrint` first, so the null home threw a `TypeError` before the attributes were read:
  a NullPointerException where Java throws a SAXException.
- After: the print is made first, then set on the home.
- Reach: a malformed `Home.xml` (a document whose root element is `print`). Proof: the three fixture cases, the two without an attribute
  red before the fix.

### HomeXMLHandler.endElement with no element open did not throw (2026-12-01, io wave, Task 6; defect 289)

- Java: `endElement` starts with `this.elements.pop()` and `this.attributes.pop()` (`HomeXMLHandler.java:595`, `:597`), and pops the
  group furniture, property and text style stacks (`:654`, `:831-832`), each a `java.util.Stack` whose `pop` throws an
  `EmptyStackException` when it is empty. Printed by OpenJDK 21 (`new HomeXMLHandler(preferences).endElement("", "", "home")`, on a new
  handler and after `startDocument()`): `java.util.EmptyStackException: null` both times.
- Before: JavaScript's `Array.prototype.pop` returns `undefined` on an empty array: the call returned without an exception.
- After: the five pops go through `HomeXMLHandler.pop`, which throws the `EmptyStackException` bridge, as the existing `peek` does.
- Reach: a SAX parser calls `endElement` only after the matching `startElement`; a direct call (a subclass, a test) reaches it. Proof:
  the test "HomeXMLHandler.endElement with no element open throws Java's EmptyStackException (defect 289)", red before the fix.

### The furniture's float-parameter methods used a double argument as it came (2026-12-01, io wave, Task 6; defect 290)

- Java: `HomePieceOfFurniture` takes floats in `setX`, `setY`, `setElevation`, `setWidth`, `setDepth`, `setHeight`, `setWidthInPlan`,
  `setDepthInPlan`, `setHeightInPlan`, `setAngle`, `setPitch`, `setRoll`, `setNameXOffset`, `setNameYOffset`, `setNameAngle`,
  `scale` and `move(float, float)`, and a `Float` in `setShininess`; `HomeDoorOrWindow` in `setWallThickness`, `setWallDistance`,
  `setWallWidth`, `setWallLeft`, `setWallHeight`, `setWallTop` and its overrides of `setX`, `setY`, `setAngle`, `setDepth` (which
  compare before they unbind the door from its wall); `HomeLight` in `setPower`; `HomeFurnitureGroup` in `scale` and `setShininess`. A
  caller's double reaches each as its float, which it compares, stores or multiplies.
- Before: the double used as it came (Task 5's ruling T5-1 rounded only what the methods compute): a double stored where Java stores
  its float (`setX(10.1)` held `10.1` where Java holds `10.1f`, `10.100000381469727`), compared with the float held (an event where
  Java fires none), or a scale product of the double (10 of the 31 lines of `tests/unit/fixtures/home-furniture-group/java-output.txt`
  differed with `scale(1.3)` given as a double). Reach: `HomeFurnitureController.ts:2020-2024` and `PlanController.ts:10313` give
  `scale` a double quotient, and both controllers give the other methods doubles (the furniture dialog's values, the plan's
  moves, rotations and resizes; ruling T6-4 of the io wave's Task 6 review).
- After: each takes `Math.fround` of its argument first (a null `Float` stays null), as defect 287 did for the group's other setters.
- Proof: the tests "the float-parameter methods the furniture controllers call take the float of a double ... (defect 290 ...)"
  (`HomePieceOfFurniture.test.mjs`, the lines printed by OpenJDK 21, SetterProbe) and "HomeFurnitureGroup.scale given a double takes
  its float ... (defect 290)" (the group fixture), red before the fix. `HomeDoorOrWindow.test.mjs`'s wall setter test now expects the
  floats Java stores (`Math.fround(0.8)` ...), where it expected the doubles given.

### VideoController divided and multiplied by the ratio in doubles (2026-12-02, viewcontroller wave, plan 1, Task 3; defect 291)

- Java: `VideoController.setAspectRatio` and `setWidth` compute `Math.round(width / this.aspectRatio.getValue())` and `setHeight`
  `Math.round(height * this.aspectRatio.getValue())` (`VideoController.java:172`, `:212`, `:243`): an `int` and a `Float`, so a float
  division or product (JLS 5.6.2), then `Math.round(float)`. The ratio values are floats (`AspectRatio.java:29-34`: `RATIO_24_10` is
  `2.4f`, 2.4000000953674316). Printed by OpenJDK 21 over every `AspectRatio` with a value and the sizes 1 to 5000
  (`tests/unit/fixtures/photo-aspect-ratio/java-output.txt`): with `RATIO_24_10` 205 of the widths 1 to 5000 give another height than
  the double quotient `width / 2.4` (the first is a width of 18: `18 / 2.4f` is `7.4999995f`, a height of 7, where the double `7.5`
  rounds to 8; defect 63 counted 410 of the widths 1 to 10000); every other ratio and every product give the same sizes in floats and
  in doubles over the sizes tried (4:3, 3:2, 16:9, 2:1 and 1:1).
- Before: `Math.round(width / value)` and `Math.round(height * value)` in doubles (carried since plan 3's Task 7 as defect 63's mismatch
  in the controllers, "Findings left unfixed", and as item 4 of "Next: carried from the viewcontroller wave").
- After: `Math.round(Math.fround(Math.fround(width) / Math.fround(value)))` and the same for the product, as defect 63 did for
  `HomeEnvironment.getVideoHeight` (the ratio's value as the float Java holds; a double quotient of two floats rounded once to a float
  is the float quotient).
- Reach: none in the live page today: the video dialog is an empty stub in the JS edition (defect 11's entry), so no view calls these
  setters. A later view would, with every size the user types.
- Proof: "VideoController divides and multiplies by the ratio in floats, as Java does, for every aspect ratio and size 1 to 5000
  (defect 291)" (`VideoController.test.mjs`, every value read from the fixture), red before the fix (`[18, 8]` where Java gives 7, and 204 more widths).

### AbstractPhotoController divided and multiplied by the ratios in doubles (2026-12-02, viewcontroller wave, plan 1, Task 3; defect 292)

- Java: `AbstractPhotoController.setAspectRatio`, `setWidth`, `setHeight` and `set3DViewAspectRatio` compute `Math.round(width /
  this.aspectRatio.getValue())` and `Math.round(height * this.aspectRatio.getValue())` (`AbstractPhotoController.java:155`, `:185`,
  `:217`, the ratio a `Float`), and the same with the `float` field `view3DAspectRatio` (`:152`, `:182`, `:214`, `:286`): float
  operations, then `Math.round(float)`. The sweep of defect 291 (same fixture) shows the same sizes: a width of 18 at `RATIO_24_10`
  gives a height of 7. With the ratio of a 3D view the double quotient differs too: a view of ratio `4f / 3` (1.3333333730697632)
  gives a height of 2 for a width of 2 in floats (`2 / 1.3333334f` rounds to `1.5f`) where the double quotient `1.4999999...` gives 1.
- Before: all seven sites in doubles (the three of the ratio's value were the "findings left unfixed" of plan 3's Task 7; the four of the
  3D view's float were found by the differential run of this task).
- After: `Math.round(Math.fround(Math.fround(width) / Math.fround(value)))` and the same for the product, at the seven sites (the
  held `view3DAspectRatio` is already a float: defect 293).
- Reach: none in the live page today (the photo dialogs are empty stubs, defect 11's entry); `PhotoController` and `PhotosController`
  inherit the sites.
- Proof: "AbstractPhotoController divides and multiplies by the ratio in floats, as Java does, for every aspect ratio and size 1 to
  5000 (defect 292)" and "... by the ratio of the 3D view in floats ... (defect 292)" (`AbstractPhotoController.test.mjs`, every value
  read from the fixture, printed by OpenJDK 21), red before the fix.

### AbstractPhotoController.set3DViewAspectRatio used a double as it came (2026-12-02, viewcontroller wave, plan 1, Task 3; defect 293)

- Java: `set3DViewAspectRatio(float view3DAspectRatio)` (`AbstractPhotoController.java:279-290`) compares its argument with the `float`
  field, stores it, fires `ASPECT_RATIO` with the two floats and sets the height from it. A caller's double reaches it as its float.
  Printed by OpenJDK 21 (the bb90e71 controller, `set3DViewAspectRatio(1.1f)`): the event `ASPECT_RATIO 1.0 -> 1.100000023841858`,
  `get3DViewAspectRatio()` `1.100000023841858`, and `1 / 3` given as `0.33333334f` held as `0.3333333432674408`.
- Before: the double used as it came (`1.1` held and fired as `1.1`), as defects 287 and 290 found in the model and the furniture
  setters (ruling T6-4: `Math.fround` at the entry of each Java `float` parameter).
- After: `Math.fround` of the argument first, so the comparison, the held ratio, the event and the height see the float.
- Reach: none in the live page today (the photo dialogs are empty stubs, defect 11's entry); the photo view would pass the quotient of
  its 3D component's size, a double.
- Proof: "set3DViewAspectRatio(float) takes the float of the ratio it is given ... (defect 293)" (`AbstractPhotoController.test.mjs`),
  red before the fix (`1.1` for `1.100000023841858`).

### AbstractPhotoController rounded to a number where Java rounds to an int (2026-12-02, viewcontroller wave, plan 1, Task 3; defect 294, with 300 for VideoController)

- Java: `Math.round(float)` returns an `int`: NaN gives 0, a value of 2^31 or more `Integer.MAX_VALUE`, one of -2^31 or less
  `Integer.MIN_VALUE`, and there is no negative zero. The sizes the controllers set from a ratio are such ints
  (`AbstractPhotoController.java:152`, `:155`, `:182`, `:185`, `:214`, `:217`, `:286`, `VideoController.java:172`, `:212`, `:243`).
  Printed by OpenJDK 21 on bb90e71: with a 3D view of ratio `0f` a photo of width 400 gets the height 2147483647 (`400 / 0f` is
  Infinity); with `NaN` or `-Infinity` the height 0; with `-0f` the height -2147483648; with `1e-30f` 2147483647; with `-2f` a width of
  1 gives 0 (`-0.5f`); a width of 2147483647 at a ratio of 1 (a float of 2^31) gives the height 2147483647. A 3D view of width 0 (a
  collapsed component) is the live case: its ratio is 0.
- Before: `Math.round` of the double: `Infinity` or `NaN` set as the height and saved in the environment (`PHOTO_HEIGHT`),
  `-0`, and 2147483648 for the width above.
- After: the bridge `Math.roundToInt` (`sh3djs/src/core.js`, declared in `types/sweethome3djs.d.ts`, tested in
  `tests/unit/core/Math.test.mjs` against the values printed by OpenJDK 21) at the ten sites. `HomeEnvironment.getVideoHeight` has
  the same saturation mismatch (`Math.round` of a float quotient, defect 63's site; a model file kept at stage 3): left for the
  model's next change, "Findings left unfixed".
- Reach: none in the live page today (the photo and video dialogs are empty stubs, defect 11's entry).
- Proof: "gives Java's int for a size that is infinite, NaN, huge or negative ... (defect 294)" (`AbstractPhotoController.test.mjs`, the
  fixture's 3D view ratios) and the `VideoController.test.mjs` twin, red before the fix.

### VideoController.setSpeed used a double as it came (2026-12-02, viewcontroller wave, plan 1, Task 3; defect 295)

- Java: `setSpeed(float speed)` (`VideoController.java:275-284`) compares its argument with the `float` field, stores it, fires `SPEED`
  and gives it to the environment. Printed by OpenJDK 21 (the bb90e71 controller, `setSpeed(1.1f)`): `SPEED 0.6666666865348816 ->
  1.100000023841858`, and `getSpeed()` and the environment's `VIDEO_SPEED` `1.100000023841858`.
- Before: the double used as it came (`1.1` held, fired and stored as `1.1`; ruling T6-4's idiom, defects 287, 290 and 293).
- After: `Math.fround` of the argument first.
- Reach: none in the live page today (the video dialog is an empty stub, defect 11's entry).
- Proof: "VideoController.setSpeed(float) takes the float of the speed it is given ... (defect 295)" (`VideoController.test.mjs`), red before
  the fix (`1.1` for `1.100000023841858`).

### VideoController.setCameraPath fired for an equal path (2026-12-02, viewcontroller wave, plan 1, Task 3; defect 296)

- Java: `setCameraPath(List<Camera>)` (`VideoController.java:309-318`) stores its list when it is not the one held (`!=`, identity)
  and calls `firePropertyChange(CAMERA_PATH, old, new)`; `java.beans.PropertyChangeSupport` then fires only when the lists are not
  equal, `List.equals` (the same size, and the same cameras, since `Camera` does not override `equals`). The environment's
  `getVideoCameraPath()` returns a new `Collections.unmodifiableList` at each call, so `updateProperties()` (at the construction, at
  each `CEILING_LIGHT_COLOR` of the environment) and `setRenderer` with a path (it sets a copy of it) always give an equal list.
  Printed by OpenJDK 21 on bb90e71: no `CAMERA_PATH` event for a ceiling light change of the environment, for `setRenderer` with a
  path, for an equal path set again or for two empty lists; one for a path of another length or other cameras, for `null`, and for
  a list after `null`.
- Before: the `PropertyChangeSupport` bridge compares arrays by identity (defect 35's entry), and each of those calls gave a new
  array, so `CAMERA_PATH` fired each time: the video view, once it exists, would refresh the path at every environment change.
  Defect 64 fixed the same mismatch in `HomeEnvironment.setVideoCameraPath`.
- After: the event is fired unless both paths are not null and `Arrays.equals` says they are equal (the bridge defect 64 used).
- Reach: none in the live page today (the video dialog is an empty stub, defect 11's entry).
- Proof: "VideoController.setCameraPath(List) fires CAMERA_PATH only for a path that is not equal to the held one ... (defect 296)"
  (`VideoController.test.mjs`), red before the fix.

### PhotosController.setFileCompressionQuality used a double as it came (2026-12-02, viewcontroller wave, plan 1, Task 3; defect 297)

- Java: `setFileCompressionQuality(Float fileCompressionQuality)` (`PhotosController.java:204-210`) holds and fires a `Float`. Printed by
  OpenJDK 21 (the bb90e71 controller, `setFileCompressionQuality(0.8f)` after `0.5f`): the event `FILE_COMPRESSION_QUALITY 0.5 ->
  0.800000011920929`, and `getFileCompressionQuality()` `0.800000011920929`. (`fileCompressionQuality != this.fileCompressionQuality`
  compares two `Float` objects by reference, so Java always goes on to fire; `java.beans` then fires nothing for equal values, so
  the events are those of a value comparison, which a number has.)
- Before: the double used as it came (`0.8` held and fired as `0.8`).
- After: `Math.fround` of a non-null argument (null stays null).
- Reach: none in the live page today (the photos dialog is an empty stub, defect 11's entry).
- Proof: "PhotosController.setFileCompressionQuality(Float) takes the float of the quality it is given ... (defect 297)"
  (`PhotosController.test.mjs`), red before the fix (`0.8` for `0.800000011920929`).

### PhotosController.setSelectedCameras(null) message (2026-12-02, viewcontroller wave, plan 1, Task 3; defect 298, with 302 for PhotoController's listener)

- Java: `PhotosController.setSelectedCameras(null)` throws `NullPointerException: Cannot invoke "java.util.List.equals(Object)" because
  "selectedCameras" is null` (`PhotosController.java:167`); the home's camera listener of `PhotoController` throws, for a null old
  camera, `Cannot invoke "com.eteks.sweethome3d.model.Camera.removePropertyChangeListener(java.beans.PropertyChangeListener)" because
  the return value of "java.beans.PropertyChangeEvent.getOldValue()" is null`, and, after `updateProperties()` has run, for a null new
  camera `... Camera.addPropertyChangeListener(...) ... "java.beans.PropertyChangeEvent.getNewValue()" is null`
  (`PhotoController.java:86-88`). Printed by OpenJDK 21 on bb90e71 (the names `-g` prints, `docs/TESTING.md`).
- Before: a `TypeError` with the runtime's message (`Cannot read properties of null (reading 'slice')`, `... 'removePropertyChangeListener'`).
- After: the checks are explicit, with Java's messages (`docs/TESTING.md`, "Java exceptions in the core"), at the places Java throws.
- Reach: none in the live page today (the photos dialog is an empty stub, defect 11's entry; `Home.setCamera(null)` is not called).
- Proof: "PhotosController.setSelectedCameras(List) throws Java's NullPointerException message for a null list (defect 298)" and
  "PhotoController.HomeCameraChangeListener throws Java's NullPointerException message ... (defect 298)", red before the fix.

### AbstractPhotoController computed with a null ratio (2026-12-02, viewcontroller wave, plan 1, Task 3; defect 299, with 301 for VideoController)

- Java: `AbstractPhotoController.setWidth`, `setHeight` (`AbstractPhotoController.java:185`, `:217`) and `VideoController.setWidth`,
  `setHeight` (`VideoController.java:212`, `:243`) read `this.aspectRatio.getValue()`. A ratio held as `null` (the controller holds
  it before the environment refuses it, defect 61's order) throws `NullPointerException: Cannot invoke
  "com.eteks.sweethome3d.model.AspectRatio.getValue()" because "this.aspectRatio" is null`, after `WIDTH` or `HEIGHT` fired and before
  the environment is set. `VideoController` unboxes the `Float`: with `FREE_RATIO` held (`HomeEnvironment.setVideoAspectRatio` throws its
  `IllegalArgumentException` after the controller holds it) the same call throws `NullPointerException: Cannot invoke
  "java.lang.Float.floatValue()" because the return value of "com.eteks.sweethome3d.model.AspectRatio.getValue()" is null`. Printed by
  OpenJDK 21 on bb90e71 compiled with `-g` (`docs/TESTING.md`).
- Before: a `TypeError` of the runtime (`Cannot read properties of undefined (reading 'getValue')`) for the null ratio; for `FREE_RATIO`
  in `VideoController` no exception: the division by `null` (0) gave an infinite size, set as the height (`HEIGHT 240 -> Infinity`, and
  with defect 294 `2147483647`) and a width of 0.
- After: one private reader of the ratio's value in each class throws Java's two messages.
- Reach: none in the live page today (the photo and video dialogs are empty stubs, defect 11's entry); the state needs a refused ratio.
- Proof: "setWidth(int) and setHeight(int) throw Java's NullPointerException when no aspect ratio is held ... (defect 299)"
  (`AbstractPhotoController.test.mjs`) and "VideoController.setWidth(int) and setHeight(int) throw Java's NullPointerException for a
  ratio that is null or has no value (defect 299)" (`VideoController.test.mjs`), red before the fix.

### The same mismatches in the second class (2026-12-02, Task 3 fix round 1; defects 300, 301 and 302)

The review of Task 3 asked that a number be shared only within one class, so the second class of each of three earlier numbers has its
own. The fixes are the commits named in the index rows; the sections of 294, 298 and 299 describe both classes.

- **300** (the second class of 294): `VideoController.setAspectRatio`, `setWidth` and `setHeight` (`VideoController.java:172`, `:212`,
  `:243`) round with `Math.round(float)`, an int that saturates, where the JavaScript rounded a double (a width of 2147483647 at 1:1 gave
  2147483648). Fixed with `Math.roundToInt` in 516cb9a; proof: "VideoController gives Java's int for a size beyond the int range ...
  (defect 300)".
- **301** (the second class of 299): `VideoController.setWidth` and `setHeight` unbox `this.aspectRatio.getValue()` (`VideoController.java:212`,
  `:243`): a null ratio and the null `Float` of `FREE_RATIO` throw a `NullPointerException`. Fixed in 5d6738e; proof: "VideoController.setWidth(int)
  and setHeight(int) throw Java's NullPointerException ... (defect 301)".
- **302** (the second mismatch of 298's commit): `PhotoController.HomeCameraChangeListener` (`PhotoController.java:86-88`) throws a
  `NullPointerException` naming `Camera.removePropertyChangeListener` or `addPropertyChangeListener` and `PropertyChangeEvent.getOldValue()` or
  `getNewValue()`. Fixed in 2590ece; proof: "PhotoController.HomeCameraChangeListener throws ... (defect 302)".

### The stage-2 line drops and the dead idioms of the photo family (2026-12-02, Task 3 fix round 1)

- **Commit 7cd3ee2** (stage 2 of `AbstractPhotoController`, `PhotoController` and `PhotosController`, `--allow-drop`) also lowered the line
  counts, which its message does not say: `AbstractPhotoController` 352 to 340 lines, `PhotoController` 243 to 232, `PhotosController` 212 to 208 (the
  JSweet field-default guard lines, 11, 10 and 9, covered or not, went; `PhotosController`'s lambda sat in lines kept). `VideoController`'s 17 guard
  lines went in 8b63c36, whose message says so.
- **Dead idioms** (ruling U-1: not covered, not set aside, rewritten at stage 2 to what Java does; the stage-1 commit e62fa0b only said
  "the dead list-equals helper"):
  - `PhotosController.ts` (stage 1) lines 113 and 133, the helper `(a1, a2) => ...` in `setCameras` and `setSelectedCameras`: its branches
    `a1 == null && a2 == null` and `a1 == null || a2 == null` need `a2 == null`, `a2` being `this.cameras` or `this.selectedCameras`, both set
    to `[]` in the constructor before `updateProperties` runs and afterwards only `slice(0)` of a non-null list: no Java-legal call makes
    them null (the Java `List.equals` has no such branch). The `a1 == null` side was reachable by the Java-legal `setSelectedCameras(null)` until
    defect 298's check threw first; `setCameras` takes `home.getStoredCameras()`, never null. Replaced by `Arrays.equals`.
  - The 47 field-default guards `if (this.x === undefined) { this.x = ...; }` in the four constructors and six nested listeners
    (`AbstractPhotoController.ts:52-61` and `:313`, `PhotoController.ts:51-58`, `:192`, `:220`, `PhotosController.ts:51-58`, `:197`,
    `VideoController.ts:64-79`, `:413`, stage-1 numbering): JSweet's field initialisers, which run only when the field is undefined, always
    true at a constructor's start; replaced by initialisers at the declaration.
  - The cleared-`WeakReference` branch of each listener (`controller == null`) is not dead: stage 1 tests it by clearing the field (carry item 30).

### BackgroundImageWizardController used the doubles it was given (2026-12-02, viewcontroller wave, plan 1, Task 4; defect 303)

- Java: `setScaleDistance(Float)`, `setScaleDistancePoints(float, float, float, float)` and `setOrigin(float, float)`
  (`BackgroundImageWizardController.java:291-353`) compare, hold and fire floats, and `finish()` (`:114-118`) makes the
  `BackgroundImage` of them. Printed by OpenJDK 21 on bb90e71 (`tests/unit/fixtures/wizard/java-output.txt`, "@ BIWC drive ..."):
  `setScaleDistance(123.4f)` fires `SCALE_DISTANCE null -> 123.4` (the float), the points and the origin likewise, under the
  centimetre, inch and millimetre units alike (the controller takes centimetres; the unit is the view's).
- Before: the doubles as they came (`123.4` held, fired and given to the image; the image's own constructor takes them as they are,
  carry item 31 of `docs/REFACTOR.md`).
- After: `Math.fround` of each argument at entry (a null scale distance stays null).
- Reach: the background image wizard of the page (`JSViewFactory.createBackgroundImageWizardStepsView`) passes its spinners' numbers.
- Proof: "BackgroundImageWizardController.setScaleDistance(Float), setScaleDistancePoints(float, float, float, float) and setOrigin(float,
  float) take the float of the numbers they are given ... (defect 303)", red before the fix (`123.4` for `123.4000015258789`).

### BackgroundImageWizardController.setScaleDistance compared by value (2026-12-02, viewcontroller wave, plan 1, Task 4; defect 304)

- Java: `scaleDistance != this.scaleDistance` (`BackgroundImageWizardController.java:292`) compares two `Float` objects by reference,
  so a new `Float` always replaces the held one and `java.beans` fires unless `Float.equals` holds. Printed by OpenJDK 21 ("@ BIWC
  floats"): `0f` then `-0f` then `0f` fire `0.0 -> -0.0` and `-0.0 -> 0.0` and hold `-0.0`; a second `NaN` fires nothing.
- Before: `!==` on the numbers: `-0 !== 0` is false, so `-0` was refused and nothing fired.
- After: `!Object.is(...)`, which tells 0 from -0 and takes NaN as equal, as `Float.equals` does (an equal `Float` replacing the held
  one is not visible).
- Reach: the scale step's spinner can give -0 (a typed `-0`).
- Proof: "BackgroundImageWizardController.setScaleDistance(Float) compares its Float objects by reference ... (defect 304)", red before
  the fix (`-0` refused).

### BackgroundImageWizardController.finish() without a scale distance (2026-12-02, viewcontroller wave, plan 1, Task 4; defect 305)

- Java: `new BackgroundImage(getImage(), getScaleDistance(), ...)` (`BackgroundImageWizardController.java:115-118`) unboxes the
  `Float`: with none held it throws `NullPointerException: Cannot invoke "java.lang.Float.floatValue()" because the return value of
  "com.eteks.sweethome3d.viewcontroller.BackgroundImageWizardController.getScaleDistance()" is null`, before the level or the home is
  changed and before any edit is posted (printed by OpenJDK 21, "@ BIWC levels", "modify finish").
- Before: the image was made with the null scale distance (held as 0 by the model), set, and its edit posted.
- After: the null is checked where Java unboxes it and Java's message thrown (`docs/TESTING.md`, "Java exceptions in the core").
- Reach: none through the wizard's buttons (the scale step keeps Next disabled without a scale distance); a call of `finish()` from
  the first step does.
- Proof: "BackgroundImageWizardController.finish() without a scale distance throws Java's NullPointerException ... (defect 305)", red
  before the fix (nothing thrown).

### ImportedTextureWizardController.setWidth and setHeight used the doubles they were given (2026-12-02, viewcontroller wave, plan 1, Task 4; defect 306)

- Java: `setWidth(float)` and `setHeight(float)` (`ImportedTextureWizardController.java:290-314`) compare, hold and fire floats, and
  `finish()` (`:119-120`) makes the `CatalogTexture` of them. Printed by OpenJDK 21 on bb90e71 (`tests/unit/fixtures/wizard/java-output.txt`,
  "@ ITWC drive"): `setWidth(10.1f)` fires `WIDTH 0.0 -> 10.1` (the float).
- Before: the doubles as they came (`10.1` held, fired and given to the texture).
- After: `Math.fround` of the argument at entry.
- Reach: the texture import wizard of the page (`JSViewFactory.createImportedTextureWizardStepsView`) passes its spinners' numbers.
- Proof: "ImportedTextureWizardController.setWidth(float) and setHeight(float) take the float of the numbers they are given (defect
  306)", red before the fix (`10.1` for `10.100000381469727`).

### ImportedTextureWizardController kept the ratio in doubles (2026-12-02, viewcontroller wave, plan 1, Task 4; defect 307)

- Java: the attributes step's width and height listeners (`ImportedTextureWizardController.java:390-405`) compute
  `float ratio = (Float)ev.getNewValue() / (Float)ev.getOldValue()` and `setHeight(getHeight() * ratio)` (or the width) in floats.
  Printed by OpenJDK 21 ("@ ITWC ratios"): width 1234.567 and height 2880.6562, `setHeight(-0.1f)` gives the width -0.042857148.
- Before: the quotient and the product in doubles (-0.042857144 after defect 306's rounding at entry, which rounds the product but not
  the quotient).
- After: `Math.fround` of the quotient and of the product (each a correctly rounded float operation: the double result of two floats
  rounded to a float).
- Reach: the same wizard, whenever the width or the height is changed on its attributes step.
- Proof: "ImportedTextureWizardController's attributes step keeps the ratio with a float quotient and a float product (defect 307)", red
  before the fix and still red with defect 306's fix alone (`-0.04285714402794838` for `-0.04285714775323868`).

### ImportedFurnitureWizardController's float setters used the doubles they were given (2026-12-02, viewcontroller wave, plan 1, Task 4; defect 308)

- Java: `setWidth(float)`, `setDepth(float)`, `setHeight(float)` (and their private two-parameter forms), `setElevation(float)`,
  `setIconYaw(float)`, `setIconPitch(float)` and `setIconScale(float)` (`ImportedFurnitureWizardController.java:530-786`) compare,
  hold and fire floats, and `finish()` (`:196-208`) makes the catalogue piece of them. Printed by OpenJDK 21 on bb90e71
  (`tests/unit/fixtures/wizard/java-output.txt`, "@ IFWC drive", "@ IFWC floats"): `setWidth(50.3f)` fires `WIDTH 0.0 -> 50.3` (the
  float), `setIconYaw(3.14159265f)` holds `3.1415927`.
- Before: the doubles as they came (`50.3` held, fired and given to the piece, whose constructor takes them as they are: item 23 of
  `docs/REFACTOR.md`, Task 7).
- After: `Math.fround` of the argument at entry.
- Reach: none in the page today (`JSViewFactory.createImportedFurnitureWizardStepsView` returns null: the furniture import wizard has no
  view, carry item 34); the controller is the one `FurnitureController` and `FurnitureCatalogController` open.
- Proof: "ImportedFurnitureWizardController's float setters take the float of the numbers they are given (defect 308)", red before the
  fix (`50.3` for `50.29999923706055`).

### ImportedFurnitureWizardController's floor was the double 0.001 (2026-12-02, viewcontroller wave, plan 1, Task 4; defect 309)

- Java: `float adjustedWidth = Math.max(width, 0.001f)` (`ImportedFurnitureWizardController.java:538`, `:567`, `:596`): a size
  below it is held as the float 0.001 (printed by OpenJDK 21, "@ IFWC floats": `setWidth(0.0005f)` fires `WIDTH 0.0 -> 0.001`).
- Before: `Math.max(width, 0.001)`, the double, held and fired (and, in the proportions, divided by: defect 310's first witness, `3960.0`
  for Java's `3959.9998`, came from it).
- After: `Math.max(width, Math.fround(0.001))`.
- Reach: as defect 308.
- Proof: "ImportedFurnitureWizardController's sizes are at least Java's float 0.001 (defect 309)", red after defect 308's fix alone
  (`0.001` for `0.0010000000474974513`).

### ImportedFurnitureWizardController kept the proportions in doubles (2026-12-02, viewcontroller wave, plan 1, Task 4; defect 310)

- Java: the attributes step's width, depth and height listeners (`ImportedFurnitureWizardController.java:904-951`) compute
  `float ratio = (Float)ev.getNewValue() / (Float)ev.getOldValue()` and `setDepth(proportionalDepth * ratio, true)` (and the others)
  in floats. Printed by OpenJDK 21 ("@ IFWC ratio"): width 7, depth 3, height 11, proportional, `setWidth(0.13f)` gives the depth
  0.05571428 and the height 0.2042857.
- Before: the quotient as a double (0.055714283 and 0.20428571, after defects 308 and 309).
- After: `Math.fround` of the quotient and of each product.
- Reach: as defect 308.
- Proof: "ImportedFurnitureWizardController's attributes step keeps the proportions with a float quotient and float products (defect
  310)", red after the fixes of 308 and 309.

### PhotosController.setFileCompressionQuality compared by value (2026-12-02, viewcontroller wave, plan 1, Task 4 fix round 1; defect 311)

- Java: `fileCompressionQuality != this.fileCompressionQuality` (`PhotosController.java:205`) compares two `Float` objects by reference,
  so a new `Float` always replaces the held one and `java.beans` fires unless `Float.equals` holds. Printed by OpenJDK 21 on bb90e71
  (`0f`, `-0f`, `0f`, `NaN`, `NaN`): `null -> 0.0`, `0.0 -> -0.0` (held `-0.0`), `-0.0 -> 0.0`, `0.0 -> NaN`, nothing for the second
  `NaN`. The same mismatch as defect 304 in another class (`docs/REFACTOR.md`, item 32, which item 29 had missed).
- Before: `!==` on the numbers: `-0 !== 0` is false, so `-0` was refused and nothing fired.
- After: `!Object.is(...)`, as defect 304.
- Reach: none in the live page today (the photos dialog is an empty stub, defect 11's entry).
- Proof: "PhotosController.setFileCompressionQuality(Float) compares its Float objects by reference, so 0 and -0 replace each other and
  fire (defect 311)" (`PhotosController.test.mjs`), red before the fix (`-0` refused: held `0`).

### WizardController's actions with no step state (2026-12-02, viewcontroller wave, plan 1, Task 5; defect 312)

- Java: `this.stepState.goToNextStep()` and `this.stepState.goBackToPreviousStep()` (`WizardController.java:269-278`) throw a
  `NullPointerException` before any step state is set. Printed by OpenJDK 21 on bb90e71 (a subclass that never calls `setStepState`):
  `Cannot invoke "com.eteks.sweethome3d.viewcontroller.WizardController$WizardControllerStepState.goToNextStep()" because "this.stepState"
  is null`, and the same with `goBackToPreviousStep()`.
- Before: the runtime's `TypeError` (`Cannot read properties of null (reading 'goToNextStep')`).
- After: the null is checked and Java's message thrown (`docs/TESTING.md`, "Java exceptions in the core").
- Reach: none in the page (each wizard sets its first step in its constructor); a subclass that sets none does.
- Proof: "WizardController.goToNextStep() and goBackToPreviousStep() with no step state throw Java's NullPointerException (WC:269-278;
  defect 312)" (`WizardController.test.mjs`), red before the fix (`Cannot read properties of null (reading 'goToNextStep')`).

### ImportedTextureWizardController.finish() without a category (2026-12-02, viewcontroller wave, plan 1, Task 5; defect 313)

- Java: `catalog.add(this.category, newTexture)` (`ImportedTextureWizardController.java:125`), after the edited texture left the
  catalogue, hands the null category to `TexturesCatalog.add` (`TexturesCatalog.java:78-82`), which throws where it first reads it.
  Printed by OpenJDK 21 on bb90e71 (compiled with `-g`): in a catalogue with a category, its binary search compares the category
  (`TexturesCategory.compareTo`, `TexturesCategory.java:130`): `Cannot read field "name" because "category" is null` (the fixture's
  "@ ITWC modify" prints it too); in a catalogue without any, including one whose only category left with the edited texture, it reads
  the name to make a new category: `Cannot invoke "com.eteks.sweethome3d.model.TexturesCategory.getName()" because "category" is null`.
- Before: the runtime's `TypeError` from the core's `TexturesCatalog.add`, whose parameter is typed non-null (`Cannot read properties of
  null (reading 'getName')`, or `(reading 'name')`).
- After: the controller, whose category the TypeScript types as nullable, checks it where Java hands it over and throws Java's message
  for the catalogue it would reach (`docs/TESTING.md`, "Java exceptions in the core"); the edited texture is deleted first, as in Java.
- Reach: none through the wizard (the attributes step keeps Finish disabled without a category); a call of `finish()` does.
- Proof: "ImportedTextureWizardController.finish() without a category throws Java's NullPointerException of TexturesCatalog.add, after
  the edited texture left the catalogue (... defect 313)" (`ImportedTextureWizardController.test.mjs`), red before the fix (`Cannot read
  properties of null (reading 'getName')`).

### ImportedFurnitureWizardController read a null furniture controller or home (2026-12-02, viewcontroller wave, plan 1, Task 5; defect 314)

- Java: the public constructors with a home take a null furniture controller, which `finish()` calls once the piece is made
  (`ImportedFurnitureWizardController.java:210-213`), and a wizard of the catalogue has no home, which `addPieceOfFurniture` reads first
  (`:225-226`). Printed by OpenJDK 21 on bb90e71 (compiled with `-g`): `Cannot invoke
  "com.eteks.sweethome3d.viewcontroller.FurnitureController.createHomePieceOfFurniture(com.eteks.sweethome3d.model.PieceOfFurniture)"
  because "this.furnitureController" is null` (nothing added to the home or the catalogue), and `Cannot invoke
  "com.eteks.sweethome3d.model.Home.isBasePlanLocked()" because "this.home" is null`. One idiom of one class (a null field read).
- Before: the runtime's `TypeError` (`Cannot read properties of null (reading 'createHomePieceOfFurniture')`, `(reading 'isBasePlanLocked')`).
- After: each null is checked where Java reads it and Java's message thrown (`docs/TESTING.md`, "Java exceptions in the core").
- Reach: none in the page (`FurnitureController` hands itself to the wizard; no page code calls `addPieceOfFurniture` on a catalogue
  wizard, and the furniture import has no page view, item 34).
- Proof: "ImportedFurnitureWizardController.finish() with a home and no furniture controller, and addPieceOfFurniture(HomePieceOfFurniture)
  with no home, throw Java's NullPointerException (... defect 314)" (`ImportedFurnitureWizardController.test.mjs`), red before the fix
  (`Cannot read properties of null (reading 'createHomePieceOfFurniture')`; with the first check only, `(reading 'isBasePlanLocked')`).

### ModelMaterialsController.setModelSize used the doubles it was given (2026-12-02, viewcontroller wave, plan 1, Task 6; defect 315)

- Java: `setModelSize(float width, float depth, float height)` (`ModelMaterialsController.java:156-160`) stores floats in its three
  `float` fields. Printed by OpenJDK 21 on bb90e71 (`tests/unit/fixtures/choice/java-output.txt`, "@ MMC flags, size, rotation and
  transformations"): `94.4f`, `0.1f + 0.2f` and `0.001f` read back as `94.4`, `0.3` and `0.001`, and `-0f`, `NaN`, `Infinity` unchanged.
- Before: the doubles as they came (`94.4` held as the double, `0.30000000000000004` for `0.1 + 0.2`).
- After: `Math.fround` of each argument at entry (T6-4, item 23's rule for a Java `float` parameter).
- Reach: `HomeFurnitureController` passes it the piece's width, depth and height (already floats, so the page sees no change), and a
  page or a later controller passing a measured size would have held the double.
- Proof: "ModelMaterialsController.setModelSize(float, float, float) holds the floats of the numbers it is given (... defect 315)"
  (`ModelMaterialsController.test.mjs`), red before the fix (`double(94.4) double(0.30000000000000004) double(0.001)`).

### BaseboardChoiceController's Float setters used doubles and compared by value (2026-12-02, viewcontroller wave, plan 1, Task 6; defect 316)

- Java: `setThickness(Float)`, `setHeight(Float)` and `setMaxHeight(Float)` (`BaseboardChoiceController.java:120-165`) hold `Float` objects and
  compare them with `!=`, so a new `Float` always replaces the held one and `java.beans` fires unless `Float.equals` holds (as for
  defects 304 and 311). Printed by OpenJDK 21 on bb90e71 (`tests/unit/fixtures/choice/java-output.txt`, "@ BCC visible, floats and
  color"): `7.62f` is held and fired as `7.62`; `0f`, `-0f`, `0f` fire `7.62 -> 0.0`, `0.0 -> -0.0` and `-0.0 -> 0.0`; a second `NaN`
  fires nothing; `setMaxHeight` fires for every value while none is held (`null -> null` included).
- Before: the doubles as they came (`7.62` held as `double`), and `!==`, so `-0` after `0` was refused and nothing fired.
- After: `Math.fround` of a non-null argument at entry, and `!Object.is(...)` (which tells 0 from -0 and takes NaN as equal, as
  `Float.equals` does; an equal `Float` replacing the held one is not visible). `setMaxHeight` keeps its `null` rule.
- Not changed, ruling V1-T6-1: `setColor(Integer)` compares by value. Java compares two `Integer` objects by reference, and a color
  from a fresh box (outside -128..127) after another paint would set `COLORED` again where the same object would not; a JS number
  carries no identity, so neither answer is Java's for every caller, and the value reading is the one already in place.
- Reach: the page's baseboard component (`JSViewFactory`) passes its spinners' numbers, and `setBaseboard` the baseboard's floats.
- Proof: "BaseboardChoiceController.setVisible, setThickness, setHeight, setMaxHeight, setColor and setPaint fire Java's events (...)"
  (`BaseboardChoiceController.test.mjs`), red before the fix (`double(7.62)`, and the `-0.0` events missing).

### TextureChoiceController.addRecentTexture compared a null image (2026-12-02, viewcontroller wave, plan 1, Task 6; defect 317)

- Java: `recentTexture.getImage().equals(texture.getImage())` (`TextureChoiceController.java:191`) with a recent texture whose image is
  null throws `NullPointerException: Cannot invoke "com.eteks.sweethome3d.model.Content.equals(Object)" because the return value of
  "com.eteks.sweethome3d.model.TextureImage.getImage()" is null`, and the recent list is unchanged (printed by OpenJDK 21 on bb90e71,
  `tests/unit/fixtures/choice/java-output.txt`, "@ TCC recent textures"). A new texture whose own image is null, over recent textures
  with images, is added (`equals(null)` is false).
- Before: JSweet's `equals` helper (`if (o1 && o1.equals) {...} else { return o1 === o2; }`) compared the two with `===`: the new
  texture went in front, nothing thrown.
- After: the null image is checked where Java calls `equals` and Java's message thrown (`docs/TESTING.md`, "Java exceptions in the core").
  Fix round 1: in Java's order (JLS 15.12.4): `recentTexture.getImage()` is read, then the argument `texture.getImage()` (a null `texture` throws
  `Cannot invoke "com.eteks.sweethome3d.model.TextureImage.getImage()" because "texture" is null`, also over a recent texture without an
  image), and only then is the recent image checked.
- Reach: a recent-textures list holds textures the user chose, which have images; the list is stored by the preferences. Reached only
  through a texture built without an image.
- Proof: "TextureChoiceController.addRecentTexture(TextureImage) puts a texture first ... (TCC:184-210)" (`TextureChoiceController.test.mjs`),
  red before the fix (`S recent [b, noImage]` where Java throws and keeps `[noImage]`).

### The dead idioms and the stage-2 line drops of the wizard family (2026-12-02, viewcontroller wave, plan 1, Task 4)

- **Dead idioms** (ruling U-1: not covered, not set aside, rewritten at stage 2 to what Java does; each stage-1 commit lists them):
  - `BackgroundImageWizardController.ts` (stage 1, 754477e) `:481:41` and `:543:40`; `ImportedTextureWizardController.ts` (d2a1269)
    `:550:42` and `:631:47`; `ImportedFurnitureWizardController.ts` (f2d3d65) `:1463:44` and `:1601:49`: the `|| (X = {})` tsc emits for a
    namespace nested under a step state class (`ImageChoiceStepState`, `ImageScaleStepState`, `TextureImageStepState`,
    `TextureAttributesStepState`, `FurnitureModelStepState`, `FurnitureAttributesStepState`) holding JSweet's classes of its anonymous
    listeners: the class of the same name exists when the namespace runs, so no call takes it (the checker's `namespaceMerge` kind sees
    only a closing brace). The listeners became arrow functions at stage 2 (3f0bae1, 9b1298a, 4b2af20).
  - `ImportedTextureWizardController.ts` (d2a1269) `:63:529`, `:63:768` and lines 64-90: the dispatcher's first branch, the private
    five-argument constructor (`ImportedTextureWizardController.java:92-112`). JSweet inlines the public constructors' `this(...)` into
    their own branches, so only a call with five arguments reaches it, and Java's private constructor has no caller outside the class.
    Dropped at stage 2. (The furniture's private eight-argument constructor is kept: the tests written before this wave call it.)
  - `ImportedTextureWizardController.ts` (d2a1269) `:122:216`, `:172:186`, `:223:216`, and `ImportedFurnitureWizardController.ts` (f2d3d65)
    `:224:220`, `:326:220`, `:429:220`, `:532:188`, `:635:220`: the `texture == null ?` / `piece == null ? "import..." : "modify..."`
    ternaries JSweet inlined into each public constructor's branch, where the texture or piece is a constant of the branch (null, or the
    shape's own non-null argument: a null texture or piece goes to the String branch first, with the same result, ITWC:79, :89,
    IFWC:116, :126). Stage 2 keeps one ternary, after the chain, on the field.
  - The JSweet field-default guards (17 in `WizardController.ts`, 23 in `BackgroundImageWizardController.ts`, 108 in
    `ImportedTextureWizardController.ts` (105 in the constructor's seven guard blocks, 3 in `TextureAttributesStepState`; 9b1298a's message says
    75), 413 in `ImportedFurnitureWizardController.ts`, stage-1 numbering), always taken at a constructor's
    start, or never taken when repeated after an inlined `this(...)` (set aside): replaced by initialisers at the declaration
    (`WizardController`, `BackgroundImageWizardController`) or by assignments after the form-2 chain (the texture and furniture controllers,
    where TypeScript refuses initialisers, TS2401).
- **Stage-2 coverage drops** (each commit says so, `--allow-drop`): `WizardController` lines 419 to 402 (9396a2e); `BackgroundImageWizardController`
  lines 597 to 546, functions 44 to 40, branches 86 of 93 to 80 of 85 (3f0bae1); `ImportedTextureWizardController` lines 649 of 676 to 496,
  functions 43 to 38, branches 152 of 208 to 60 of 63 (9b1298a); `ImportedFurnitureWizardController` lines 1715 to 1166, functions 98 to 87,
  branches 461 of 669 to 149 of 155 (4b2af20). The branches left uncovered are the emitted ones.

### BaseboardChoiceController ignored a null property (2026-12-03, viewcontroller wave, plan 1, Task 6 fix round 1; defect 318)

- Java: `addPropertyChangeListener(Property property, PropertyChangeListener listener)` and `removePropertyChangeListener` call
  `property.name()`: a null property throws `NullPointerException: Cannot invoke "com.eteks.sweethome3d.viewcontroller.BaseboardChoiceController$Property.name()"
  because "property" is null` (printed by OpenJDK 21 on bb90e71, `tests/unit/fixtures/choice/java-output.txt`, "@ NPL controllers").
- Before: the null went to `PropertyChangeSupport`, which ignores a null name (`core.js`, `propertyName != null && listener != null`): nothing
  thrown, nothing registered.
- After: a null property is checked where Java calls `name()` and Java's message thrown (`docs/TESTING.md`, "Java exceptions in the core"), in both methods.
- Reach: none in the page (the views pass their property constants); a JS caller with a misspelt constant gets the exception Java gives.
- Proof: "BaseboardChoiceController.addPropertyChangeListener and removePropertyChangeListener throw Java's NullPointerException for a null property (... defect 318)",
  red before the fix (the two `X` lines missing).

### PageSetupController ignored a null property (2026-12-03, viewcontroller wave, plan 1, Task 6 fix round 1; defect 319)

- Java: `addPropertyChangeListener(Property property, PropertyChangeListener listener)` and `removePropertyChangeListener` call
  `property.name()`: a null property throws `NullPointerException: Cannot invoke "com.eteks.sweethome3d.viewcontroller.PageSetupController$Property.name()"
  because "property" is null` (printed by OpenJDK 21 on bb90e71, `tests/unit/fixtures/choice/java-output.txt`, "@ NPL controllers").
- Before: the null went to `PropertyChangeSupport`, which ignores a null name (`core.js`, `propertyName != null && listener != null`): nothing
  thrown, nothing registered.
- After: a null property is checked where Java calls `name()` and Java's message thrown (`docs/TESTING.md`, "Java exceptions in the core"), in both methods.
- Reach: none in the page (the views pass their property constants); a JS caller with a misspelt constant gets the exception Java gives.
- Proof: "PageSetupController.addPropertyChangeListener and removePropertyChangeListener throw Java's NullPointerException for a null property (... defect 319)",
  red before the fix (the two `X` lines missing).

### TextureChoiceController ignored a null property (2026-12-03, viewcontroller wave, plan 1, Task 6 fix round 1; defect 320)

- Java: `addPropertyChangeListener(Property property, PropertyChangeListener listener)` and `removePropertyChangeListener` call
  `property.name()`: a null property throws `NullPointerException: Cannot invoke "com.eteks.sweethome3d.viewcontroller.TextureChoiceController$Property.name()"
  because "property" is null` (printed by OpenJDK 21 on bb90e71, `tests/unit/fixtures/choice/java-output.txt`, "@ NPL controllers").
- Before: the null went to `PropertyChangeSupport`, which ignores a null name (`core.js`, `propertyName != null && listener != null`): nothing
  thrown, nothing registered.
- After: a null property is checked where Java calls `name()` and Java's message thrown (`docs/TESTING.md`, "Java exceptions in the core"), in both methods.
- Reach: none in the page (the views pass their property constants); a JS caller with a misspelt constant gets the exception Java gives.
- Proof: "TextureChoiceController.addPropertyChangeListener and removePropertyChangeListener throw Java's NullPointerException for a null property (... defect 320)",
  red before the fix (the two `X` lines missing).

### ModelMaterialsController ignored a null property (2026-12-03, viewcontroller wave, plan 1, Task 6 fix round 1; defect 321)

- Java: `addPropertyChangeListener(Property property, PropertyChangeListener listener)` and `removePropertyChangeListener` call
  `property.name()`: a null property throws `NullPointerException: Cannot invoke "com.eteks.sweethome3d.viewcontroller.ModelMaterialsController$Property.name()"
  because "property" is null` (printed by OpenJDK 21 on bb90e71, `tests/unit/fixtures/choice/java-output.txt`, "@ NPL controllers").
- Before: the null went to `PropertyChangeSupport`, which ignores a null name (`core.js`, `propertyName != null && listener != null`): nothing
  thrown, nothing registered.
- After: a null property is checked where Java calls `name()` and Java's message thrown (`docs/TESTING.md`, "Java exceptions in the core"), in both methods.
- Reach: none in the page (the views pass their property constants); a JS caller with a misspelt constant gets the exception Java gives.
- Proof: "ModelMaterialsController.addPropertyChangeListener and removePropertyChangeListener throw Java's NullPointerException for a null property (... defect 321)",
  red before the fix (the two `X` lines missing).

### AbstractPhotoController ignored a null property (2026-12-03, viewcontroller wave, plan 1, Task 6 fix round 1; defect 322)

- Java: `addPropertyChangeListener(Property property, PropertyChangeListener listener)` and `removePropertyChangeListener` call
  `property.name()`: a null property throws `NullPointerException: Cannot invoke "com.eteks.sweethome3d.viewcontroller.<Class>$Property.name()"
  because "property" is null` (printed by OpenJDK 21 on bb90e71, `tests/unit/fixtures/choice/java-output.txt`, "@ NPL controllers").
- One TypeScript method serves `AbstractPhotoController`, `PhotoController` and `PhotosController` (each Java class has its own overload and
  its own `Property` enum): **ruling V1-T6-R1b**, the message names the `Property` of the instance's own class (`PhotoController$Property`,
  `PhotosController$Property`), which is what Java prints for a call through the subclass's overload (the one a caller with the subclass's
  properties uses); a Java call of the base overload prints `AbstractPhotoController$Property`. Cost if wrong: the class name in the message
  only. `PhotoController` and `PhotosController` have no method of their own in the core, so they take no number.
- Before: the null went to `PropertyChangeSupport`, which ignores a null name (`core.js`, `propertyName != null && listener != null`): nothing
  thrown, nothing registered.
- After: a null property is checked where Java calls `name()` and Java's message thrown (`docs/TESTING.md`, "Java exceptions in the core"), in both methods.
- Reach: none in the page (the views pass their property constants); a JS caller with a misspelt constant gets the exception Java gives.
- Proof: "PhotoController and PhotosController (AbstractPhotoController's methods) throw Java's NullPointerException for a null property ... (defect 322)" (`AbstractPhotoController.test.mjs`), red before the fix (the `X` lines missing).

### VideoController ignored a null property (2026-12-03, viewcontroller wave, plan 1, Task 6 fix round 1; defect 323)

- Java: `addPropertyChangeListener(Property property, PropertyChangeListener listener)` and `removePropertyChangeListener` call
  `property.name()`: a null property throws `NullPointerException: Cannot invoke "com.eteks.sweethome3d.viewcontroller.<Class>$Property.name()"
  because "property" is null` (printed by OpenJDK 21 on bb90e71, `tests/unit/fixtures/choice/java-output.txt`, "@ NPL controllers").
- Before: the null went to `PropertyChangeSupport`, which ignores a null name (`core.js`, `propertyName != null && listener != null`): nothing
  thrown, nothing registered.
- After: a null property is checked where Java calls `name()` and Java's message thrown (`docs/TESTING.md`, "Java exceptions in the core"), in both methods.
- Reach: none in the page (the views pass their property constants); a JS caller with a misspelt constant gets the exception Java gives.
- Proof: "VideoController.addPropertyChangeListener and removePropertyChangeListener throw Java's NullPointerException for a null property ... (defect 323)" (`VideoController.test.mjs`), red before the fix (the `X` lines missing).

### WizardController ignored a null property (2026-12-03, viewcontroller wave, plan 1, Task 6 fix round 1; defect 324)

- Java: `addPropertyChangeListener(Property property, PropertyChangeListener listener)` and `removePropertyChangeListener` call
  `property.name()`: a null property throws `NullPointerException: Cannot invoke "com.eteks.sweethome3d.viewcontroller.<Class>$Property.name()"
  because "property" is null` (printed by OpenJDK 21 on bb90e71, `tests/unit/fixtures/choice/java-output.txt`, "@ NPL controllers").
- One TypeScript method serves `WizardController` and its three subclasses (each Java class has its own overload and `Property` enum):
  ruling **V1-T6-R1b** as for defect 322, the message names the `Property` of the instance's own class (`BackgroundImageWizardController$Property`, ...);
  a Java call of WizardController's overload prints `WizardController$Property`. The three subclasses have no method of their own in the core,
  so they take no number.
- Before: the null went to `PropertyChangeSupport`, which ignores a null name (`core.js`, `propertyName != null && listener != null`): nothing
  thrown, nothing registered.
- After: a null property is checked where Java calls `name()` and Java's message thrown (`docs/TESTING.md`, "Java exceptions in the core"), in both methods.
- Reach: none in the page (the views pass their property constants); a JS caller with a misspelt constant gets the exception Java gives.
- Proof: "The wizard controllers (WizardController's methods) throw Java's NullPointerException for a null property ... (defect 324)" (`WizardController.test.mjs`), red before the fix (the `X` lines missing).

### The dead idioms, rulings V1-T6-1 to V1-T6-5 and V1-T6-R1, and the coverage drops of the choice and catalogue controllers (2026-12-03, viewcontroller wave, plan 1, Task 6)

Files: `PageSetupController`, `ModelMaterialsController`, `BaseboardChoiceController`, `FurnitureCatalogController`,
`TextureChoiceController` (stages 1, 2 and 3 each; defects 315-317). Expected values: `tests/unit/fixtures/choice/java-output.txt`
(its `#` lines are the Java program, printed by OpenJDK 21 on bb90e71; `docs/TESTING.md`, "The OpenJDK 21 harness").

- **Dead idioms** (ruling U-1: not covered, not set aside, rewritten at stage 2 to what Java does; each stage-1 commit lists them):
  - `FurnitureCatalogController.ts` (stage 1, 0605901) `:60:123`, `:60:222`, `:84:127`, `:84:226`: the `funcInst` wrapper of the catalog
    listener (`funcInst == null || typeof funcInst == 'function'`, `funcInst['collectionChanged'] ? ... : funcInst`); the argument is
    always a listener object with `collectionChanged`. `CollectionChangeSupport` takes the object and removes the same object.
  - `:85:40`, `:86-87`: `if (preferences != null)` of the two-argument shape's inlined body, where `preferences` is the constant null of
    `this(catalog, null, viewFactory, null)` (`FurnitureCatalogController.java:56-58`).
  - `:210:69`, `:211`: the public `importFurniture(modelName)` dispatch: `importFurniture(String)` is private in Java (`:225-232`,
    `dropFiles`'s), so no Java-legal call from outside reaches the dispatcher. It is the private method `importFurnitureModel` now.
  - `:272:35`, `:273` and `:299:35`, `:300`: the `controller == null` arms of the two listeners (`:96-100`, `:118-122`), Java's
    `WeakReference` cleared by the collector. **Ruling V1-T6-2:** PR-4's rule (a weak reference is a strong one in the JS edition,
    with its branch for a cleared entry removed) extends to these two listeners; `AbstractPhotoController` and its siblings kept the
    arm and a test that writes null into the field (carry item 30), which this task does not follow: nothing in the JS edition clears
    a reference, and the arm could only be reached by a test that writes a private field. Cost if wrong: a listener that never removes
    itself if the core ever holds the controller weakly (no behaviour today); item 30 then closes for these two.
  - `TextureChoiceController.ts` (stage 1, 90bc79f): none of another shape; its `equals` helper of `addRecentTexture` was replaced by
    defect 317's fix. The JSweet field-default guards (23 in `FurnitureCatalogController`, 54 in `TextureChoiceController`, 12 in
    `BaseboardChoiceController`, 16 in `ModelMaterialsController`, 10 in `PageSetupController`) became initialisers at the
    declaration, or assignments in the form-2 chains.
- **Ruling V1-T6-1** (`BaseboardChoiceController.setColor(Integer)`, defect 316's section): compared by value.
- **Ruling V1-T6-3:** `getSelectedFurniture()` returns a copy where Java returns `Collections.unmodifiableList` (the JS edition's design,
  "Kept by a ruling" of `docs/REFACTOR.md`): a caller that adds to it gets no exception, the selection is unchanged either way.
- **Ruling V1-T6-4:** a Java package-private member that another class of the core calls is a public (or package-visible) TypeScript member:
  `ModelMaterialsController.setModelSize`, `setModelRotation`, `setModelTransformations`, `setBackFaceShown` (called by `HomeFurnitureController`
  and the page), `FurnitureCatalogController.deselectPieceOfFurniture` and `catalogView` (called by the nested listeners, which the stage-1 tests
  build directly). Cost if wrong: a wider surface than Java's; no behaviour.
- **Ruling V1-T6-5:** a Java `null` whose only effect is a `NullPointerException` is tested by its class (`npe()` of `wizard-trace.mjs`; since the final review's fix round, `withoutRuntimeNpeMessages`, which leaves the message out line by line and only for the runtime's null-access wording) where the
  TypeScript parameter is typed non-null, as `docs/TESTING.md`, "Java exceptions in the core", allows because the runtime still throws a
  `TypeError`; where nothing would throw (a null property, defects 318-324; a null image, defect 317) the null is checked and Java's message is
  thrown and compared exactly. Cost if wrong: a message that differs in a corner case.
- **Ruling V1-T6-R1** (the controller's, fix round 1): `add/removePropertyChangeListener(property, listener)` with a null property is a defect in
  each class of this plan that has the method, one number per class (318 `BaseboardChoiceController`, 319 `PageSetupController`, 320
  `TextureChoiceController`, 321 `ModelMaterialsController`, 322 `AbstractPhotoController`, 323 `VideoController`, 324 `WizardController`);
  **V1-T6-R1b:** the shared methods of the photo and wizard families name the `Property` of the instance's own class.
- **Stage-2 and stage-3 coverage drops** (each commit says so, `--allow-drop`): `PageSetupController` lines 187 to 177 (stage 2), 142 (stage 3);
  `ModelMaterialsController` lines 297 to 281 and branches 49 to 32 (stage 2), lines 211 (stage 3: its commit message, 4f81739, says 242); `BaseboardChoiceController` lines 306 to 294
  (stage 2), 225, branches 44 of 45 to 42 of 43, functions 20 to 18 (stage 3); `FurnitureCatalogController` lines 333 of 338 to 300,
  branches 72 of 91 to 41 of 42, functions 23 to 19 (stage 2), lines 265 (stage 3); `TextureChoiceController` lines 297 to 246, branches
  70 of 99 to 36 of 36, functions 15 to 13 (stage 2), lines 222 (stage 3: its commit message, 51f2d30, says branches and functions unchanged; the record has branches 36 to 39 and functions 13 to 14, gains of the typed helper and the added test). The stage-3 commit message of `BaseboardChoiceController`
  (4a25044) gives lines "294 to 253" and no branch drop: the record says lines 294 to 225 and branches 44 of 45 to 42 of 43.
  `ImportedFurnitureWizardController` branches 158 of 162 to 157 of 161 (0605901) and `ImportedTextureWizardController` 62 of 65 to 61 of 64
  (90bc79f): v8 stopped reporting one range apart, no test lost.
- **Stage 3 and a test:** the `TextureChoiceController` stage-3 commit adds one test (a `Content` without `equals`, compared by reference
  as `Object.equals` does), because the typed `addRecentTexture` keeps Java's reference fallback as a visible branch that the page's
  `URLContent` never takes; no other stage-3 commit of the task touches a test.

### Wall took its float parameters as doubles (2026-12-03, viewcontroller wave, plan 1, Task 7, item 23; defect 325)

- Java: the five constructors take `float xStart, yStart, xEnd, yEnd, thickness` and (but the first) `float height` (`Wall.java:82-133`);
  `setXStart`, `setYStart`, `setXEnd`, `setYEnd`, `setThickness`, `setLeftSideShininess`, `setRightSideShininess` take a `float`
  (`:145`, `:166`, `:187`, `:208`, `:410`, `:568`, `:590`), `setArcExtent`, `setHeight`, `setHeightAtEnd` a `Float` (`:246`, `:432`,
  `:452`) and `move` two floats (`:1185`): a caller's double reaches each as its float.
- Before: the double was stored and compared as it came (`new Wall(0, 0, 94.4, 0, 0.3, 250)` held `94.4` where Java holds `94.4f`,
  `94.4000015258789`; a setter given the float it holds fired a change); `move` summed a double `dx`.
- After: `Math.fround` at entry of each, as defect 290 (a null `Float` stays null), the constructors at the stored fields.
- Reach: the wall dialog's values and the plan's drawing (`WallController`, `PlanController`) pass doubles (the later plans).
- Proof: "the float parameters of the constructors, the setters and move take the float of a double (Wall.java:123-132, defect 325)"
  (`Wall.test.mjs`), red before the fix.

### Room took its float parameters as doubles (2026-12-03, viewcontroller wave, plan 1, Task 7, item 23; defect 326)

- Java: the constructors take a `float [][]` (`Room.java:80-98`, copied by `deepCopy`), `setNameXOffset`, `setNameYOffset`, `setAreaXOffset`,
  `setAreaYOffset`, `setFloorShininess`, `setCeilingShininess` a `float` (`:141`, `:161`, `:386`, `:406`, `:554`, `:634`), `setNameAngle` and
  `setAreaAngle` a `float` that `(float)((angle % TWICE_PI + TWICE_PI) % TWICE_PI)` turns to a double and back (`:201-203`, `:446-448`),
  `setPoints` a `float [][]` (`:239`), `addPoint(float, float[, int])` (`:261`, `:270`), `setPoint(float, float, int)` (`:293`) and `move`
  two floats (`:844`).
- Before: the double used as it came (points stored and compared unrounded, the angles' remainder taken on the double: the double
  `-4.504452426494288` gave `1.7787328958511353` where the float it is gives `1.7787331342697144`).
- After: `Math.fround` at entry of each; the points go through `floatPoints` (**ruling V1-T7-1**): where Java copies the array (the
  constructors, `deepCopy` in `updatePoints`) the copy holds the floats; `setPoints`, where Java keeps the caller's reference as the
  event's new value, keeps the caller's array when every coordinate already is a float and uses a rounded copy otherwise, and compares
  the rounded points with `Arrays.deepEquals`. Cost if wrong (V1-T7-1): an event's new value that is the caller's array in Java
  is a copy in the JS edition for a non-float input only, which Java cannot be given.
- Reach: the room dialog and the plan's room drawing (`RoomController`, `PlanController`; later plans) pass doubles.
- Proof: "the float parameters of the constructors, the setters, the points and move take the float of a double (Room.java:87-98,
  defect 326)" (`Room.test.mjs`), red before the fix.

### Label took its float parameters as doubles (2026-12-03, viewcontroller wave, plan 1, Task 7, item 23; defect 327)

- Java: the constructors take `float x, y` (`Label.java:54`, `:62`), `setX`, `setY`, `setElevation` a `float` (`:100`, `:119`, `:154`),
  `setAngle` a `float` and `setPitch` a `Float` that `(float)((a % TWICE_PI + TWICE_PI) % TWICE_PI)` takes as a double and casts back
  (`:236-238`, `:262-265`), and `move` two floats (`:348`).
- Before: the double used as it came; the angle and the pitch took the remainder of the double (`-4.504452426494288` gave
  `1.7787328958511353`, the float it is gives `1.7787331342697144`).
- After: `Math.fround` at entry of each, in `toPositiveAngle` for the angle and the pitch (a null `Float` stays null).
- Reach: the label dialog and the plan's label drawing (`LabelController`, `PlanController`; later plans) pass doubles.
- Proof: "the float parameters of the constructors, the setters and move take the float of a double (Label.java:54-67, defect 327)"
  (`Label.test.mjs`), red before the fix.

### Polyline took its float parameters as doubles (2026-12-03, viewcontroller wave, plan 1, Task 7, item 23; defect 328)

- Java: the constructors take a `float [][]` and a `float` thickness and dash offset (`Polyline.java:95-148`; the points copied by
  `deepCopy`), `setPoints` a `float [][]` (`:225`), `addPoint(float, float[, int])` (`:245`, `:253`), `setPoint(float, float, int)` (`:274`),
  `setThickness`, `setDashOffset`, `setElevation` a `float` (`:321`, `:453`, `:565`), `setDashPattern` a `float []` (`:416`: compared with the
  styles' patterns by `Arrays.equals`, stored as a clone, the caller's array sent as the event's new value) and `move` two floats (`:746`).
- Before: the double used as it came (points and pattern stored and compared unrounded).
- After: `Math.fround` at entry of each; the points and the dash pattern go through `floatPoints` and `floatArray` (**ruling V1-T7-1**, as
  `Room`, defect 326): the caller's array is kept (sent in the event, as Java does) when every element already is a float, a rounded copy
  otherwise; what the polyline stores is a copy either way. Cost if wrong: see defect 326's section.
- Reach: the polyline dialog and the plan's polyline drawing (`PolylineController`, `PlanController`; later plans) pass doubles.
- Proof: "the float parameters of the constructors, the setters, the points, the dash pattern and move take the float of a double
  (Polyline.java:95-150, defect 328)" (`Polyline.test.mjs`), red before the fix.

### DimensionLine took its float parameters as doubles (2026-12-03, viewcontroller wave, plan 1, Task 7, item 23; defect 329)

- Java: the four constructors take `float xStart, yStart, elevationStart, xEnd, yEnd, elevationEnd, offset` (`DimensionLine.java:65-103`),
  the setters `setXStart`, `setYStart`, `setElevationStart`, `setXEnd`, `setYEnd`, `setElevationEnd`, `setOffset`, `setPitch` and
  `setEndMarkSize` a `float` (`:126`, `:146`, `:168`, `:188`, `:208`, `:230`, `:260`, `:282`, `:354`) and `move` two floats (`:642`).
- Before: the double used as it came (`new DimensionLine(0, 0, 94.4, 0, 5)` held `94.4` where Java holds `94.4f`).
- After: `Math.fround` at entry of each, the constructors at the stored fields of the four shapes.
- Reach: the dimension line dialog and the plan's drawing (`DimensionLineController`, `PlanController`; later plans) pass doubles.
- Proof: "the float parameters of the constructors, the setters and move take the float of a double (DimensionLine.java:65-103, defect 329)"
  (`DimensionLine.test.mjs`), red before the fix.

### Compass took its float parameters as doubles (2026-12-03, viewcontroller wave, plan 1, Task 7, item 23; defect 330)

- Java: the constructors take `float x, y, diameter` (`Compass.java:71`, `:82`), `setX`, `setY`, `setDiameter`, `setNorthDirection`,
  `setLatitude`, `setLongitude` a `float` (`:103`, `:123`, `:143`, `:181`, `:201`, `:221`) and `move` two floats (`:308`). (The private
  class `GeographicPoint`'s constructor is not a public one: left.)
- Before: the double used as it came (`setLatitude(0.7)` held `0.7`, Java holds `0.699999988079071`).
- After: `Math.fround` at entry of each, the constructors at the stored fields.
- Reach: the compass dialog and the plan's compass drawing (`CompassController`, `PlanController`; later plans) pass doubles.
- Proof: "the float parameters of the constructors, the setters and move take the float of a double (Compass.java:71-88, defect 330)"
  (`Compass.test.mjs`), red before the fix; the setters test's latitude and longitude now expect the floats Java stores.

### Camera took its float parameters as doubles (2026-12-03, viewcontroller wave, plan 1, Task 7, item 23; defect 331)

- Java: the four constructors take `float x, y, z, yaw, pitch, fieldOfView` (`Camera.java:65-103`; `time` is a `long`), and `setYaw`,
  `setPitch`, `setFieldOfView`, `setX`, `setY`, `setZ` a `float` (`:166`, `:185`, `:203`, `:221`, `:239`, `:257`).
- Before: the double used as it came (`setFieldOfView(94.4)` held `94.4`, Java holds `94.4000015258789`). `ObserverCamera` calls these
  through `super`, so its constructors and its `setYaw`, `setX`, `setY`, `setZ` overrides take the floats from the fix (defect 332 pins
  them).
- After: `Math.fround` at entry of each, the constructors at the stored fields.
- Reach: the camera dialogs and the 3D view (`ObserverCameraController`, `HomeController3D`, `Home3DAttributesController`; later plans) pass
  doubles.
- Proof: "the float parameters of the constructors and the setters take the float of a double (Camera.java:65-103, defect 331)"
  (`Camera.test.mjs`), red before the fix.

### ObserverCamera took the plan scale and the move as doubles (2026-12-03, viewcontroller wave, plan 1, Task 7, item 23; defect 332)

- Java: `setPlanScale(float)` (`ObserverCamera.java:107`) compares and stores a float and sizes the camera with it (`:175-210`), and
  `move(float, float)` (`:298`) adds floats; the constructors (`:54`, `:62`) and the `setYaw`, `setX`, `setY`, `setZ` overrides (`:132-159`)
  pass their float on to `Camera`.
- Before: `setPlanScale(1.3)` held `1.3` (Java `1.2999999523162842`, so the sizes, the shapes and the `WIDTH`, `DEPTH`, `HEIGHT` events
  differed in the last bits), and `move` summed a double `dx`. The constructors and the four overrides were already right once
  `Camera` rounds (defect 331); the test pins them.
- After: `Math.fround` at entry of `setPlanScale` and `move`.
- Reach: the plan's camera drawing (`PlanController`, `ObserverCameraController`; later plans) passes doubles.
- Proof: "the float parameters of the constructors, setPlanScale, the setters and move take the float of a double (ObserverCamera.java:54-298,
  defect 332)" (`ObserverCamera.test.mjs`), red before the fix (the scale).

### CatalogPieceOfFurniture took its float parameters as doubles (2026-12-03, viewcontroller wave, plan 1, Task 7, item 23; defect 333)

- Java: every constructor of the piece ends in the private 38-argument one (`CatalogPieceOfFurniture.java:778-870`), which stores
  `float width, depth, height, elevation, dropOnTopElevation, iconYaw, iconPitch, iconScale`, a `Float grade` and the `float [][]
  modelRotation` (deep-cloned, `:834-837`, `deepClone` `:1019-1025`); `CatalogLight` and `CatalogShelfUnit` pass theirs to it, and
  `CatalogDoorOrWindow` too (its own `wallThickness` and `wallDistance`: defect 334). The `(float)Math.PI / 8` and `(float)(-Math.PI / 16)`
  defaults are floats already (a division by a power of two is exact).
- Before: the double stored as it came. The page (`DefaultFurnitureCatalog.js:294-296`) parses the sizes with `parseFloat`, so a piece
  of the bundled catalogue held `94.4` where Java's reader holds `94.4f`; the 35 sizes of `DefaultFurnitureCatalog.json` that are not
  floats (6 widths, 14 depths, 15 heights) did, and a `HomePieceOfFurniture` copy of such a piece fired a change at
  `setWidth(piece.getWidth())` once defect 290 rounded its argument.
- After: `Math.fround` of each at the central constructor (a null `Float` stays null); the model rotation is a deep clone of the rounded
  entries (**ruling V1-T7-1**: Java copies the array, so the copy holds the floats; the rotation given is never kept).
- Not fixed, page code (carry): `DefaultFurnitureCatalog.js` divides in doubles where Java's reader divides floats (the wall values of a
  door or window, the sashes, the light sources, the shelf elevations: `:450-452`, `:498-502`, `:558-563`, `:584`, `:611-613`). The model
  now rounds each quotient it is given, which may differ in the last bit from Java's float quotient; no value of the bundled catalogue was
  found to.
- Proof: "the float parameters of the constructors take the float of a double (CatalogPieceOfFurniture.java:778-870, defect 333)"
  (`CatalogPieceOfFurniture.test.mjs`: the 38-, 31- and 16-argument shapes), "the float parameters of the constructors take the float of
  a double, through CatalogPieceOfFurniture (CL:355-545, defect 333)" (`CatalogLight.test.mjs`) and Review Focus 5's "the bundled
  catalogue's sizes hold their floats ... (defect 333)" (`DefaultUserPreferences.test.mjs`: the 35 sizes counted from the file, every
  piece read by the page, `setWidth`, `setDepth`, `setHeight` of its home copy fire nothing), red before the fix.

### CatalogDoorOrWindow took its wall thickness and distance as doubles (2026-12-03, viewcontroller wave, plan 1, Task 7, item 23; defect 334)

- Java: every constructor takes `float wallThickness, wallDistance` (`CatalogDoorOrWindow.java:61-62`, `:95-97`, ..., `:640-641`, `:709`)
  and stores them (`:31-32`, `:611-614`); its other floats go to `CatalogPieceOfFurniture`'s (defect 333).
- Before: the double stored as it came (the page gives `wallThickness / depth` quotients and a door of the bundled catalogue held a
  double where Java holds a float).
- After: `Math.fround` of both after the constructor's shapes, once for all.
- Not fixed, page code: `DefaultFurnitureCatalog.js:336-339` divides in doubles (carried, see defect 333).
- Proof: "the wall thickness and distance take the float of a double, in every shape (CatalogDoorOrWindow.java:61-62, defect 334)"
  (`CatalogDoorOrWindow.test.mjs`: the 18-, modifiable 18-, 20- and 35-argument shapes), red before the fix; the page reader test now
  expects `Math.fround(0.2)` for `10 / 50`, where it expected the double.

### CatalogShelfUnit stored the shelf elevations as doubles (2026-12-03, viewcontroller wave, plan 1, Task 7, item 23; defect 335)

- Java: the constructor takes a `float [] shelfElevations` (`CatalogShelfUnit.java:84`) and keeps a clone of it (`:94-96`, or the shared empty
  array): a copy of Java's floats. Its other floats go to `CatalogPieceOfFurniture`'s (defect 333); `shelfBoxes` is an array of `BoxBounds`,
  not a float array.
- Before: a copy of the doubles given (the page gives `parseFloat(value) / height` quotients).
- After: the copy holds `Math.fround` of each element (**ruling V1-T7-1**: Java copies the array; the array given is never kept, so no
  reference case arises).
- Not fixed, page code: `DefaultFurnitureCatalog.js:584` divides in doubles (carried, see defect 333).
- Proof: "the shelf elevations take the float of each double given (CatalogShelfUnit.java:78-99, defect 335)" (`CatalogShelfUnit.test.mjs`),
  red before the fix.

### Sash stored its float parameters as doubles (2026-12-03, viewcontroller wave, plan 1, Task 7, item 23; defect 336)

- Java: `Sash(float xAxis, float yAxis, float width, float startAngle, float endAngle)` (`Sash.java:41-50`) stores them in `final float`
  fields (`:32-36`), which the getters return (`:57-90`).
- Before: the double stored as it came (the page builds each sash from `parseFloat(...) / doorOrWindowWidth` and
  `parseFloat(...) * Math.PI / 180`: a sash of the bundled catalogue held `1.5707963267948966` for a quarter turn where Java holds
  `1.5707964f`).
- After: `Math.fround` of each at the constructor.
- Not fixed, page code: `DefaultFurnitureCatalog.js:498-502` divides and multiplies in doubles (carried, see defect 333).
- Proof: "Sash takes the float of each double given (Sash.java:41-50, defect 336)" (`Sash.test.mjs`), red before the fix. The constructor
  test now gives `Math.fround(-Math.PI / 2)` (it gave `-Math.PI / 2` and expected it back) and the page reader test expects the floats
  of its sash values.

### Java's floats at the model's float parameters: the task, its rulings and what it carries (2026-12-03, viewcontroller wave, plan 1, Task 7; defects 325-337)

Item 23 of the carry list, ruling V1-G: defects 325 `Wall`, 326 `Room`, 327 `Label`, 328 `Polyline`, 329 `DimensionLine`, 330 `Compass`, 331
`Camera`, 332 `ObserverCamera`, 333 `CatalogPieceOfFurniture`, 334 `CatalogDoorOrWindow`, 335 `CatalogShelfUnit`, 336 `Sash`; one commit each (337, `Compass`'s default latitude and longitude, in the fix round),
`Math.fround` at entry of every Java `float` and `Float` parameter of the public constructors and mutators (defect 290's idiom; getters and
the hit-test queries, item 24, are out of scope).

- **V1-T7-1** (the controller's): a `float []` / `float [][]` parameter is rounded where Java copies it (the constructors, `deepCopy` in
  `updatePoints`, `CatalogPieceOfFurniture`'s model rotation, `CatalogShelfUnit`'s elevations: the copy holds the floats); where Java keeps
  the caller's reference as the event's new value (`Room.setPoints`, `Polyline.setPoints`, `Polyline.setDashPattern`) the core keeps the
  array when every element already is a float and uses a rounded copy otherwise. Cost if wrong: a listener that compares that event value with
  `===` to the array it passed sees a copy, for a non-float input only (which Java cannot be given).
- **V1-T7-2:** `CatalogLight` has no float parameter of its own (its constructors pass every float to `CatalogPieceOfFurniture`'s), so it takes
  no defect number; a test of its own (`CatalogLight.test.mjs`) pins the floats it now holds, under defect 333. Likewise `ObserverCamera`'s
  constructors and its `setYaw`, `setX`, `setY`, `setZ` overrides reach `Camera`'s rounded setters (defect 331) and are pinned in defect 332's test.
  Cost if wrong: none (numbering only).
- **V1-T7-R1** (the controller's): `Compass`'s default latitude and longitude, `(float)Math.toRadians(...)` in Java (`Compass.java:1070-1071`),
  are a defect of their own, 337, not part of 330: they are not parameters. Cost if wrong: numbering only.
- **V1-T7-R2** (the controller's): `LightSource` (`LightSource.java:40`, `:48`) and `BoxBounds` (`BoxBounds.java:42-43`) store doubles where Java's
  constructor parameters are floats; stage-3 model files outside item 23's list, carried beside `Baseboard` (`docs/REFACTOR.md` item 37).
  Cost if wrong: a light source or a shelf box of the catalogue keeps a double until the carry is taken.
- **V1-T7-3:** `Compass.GeographicPoint`'s constructor takes floats but belongs to a private class: left.
- **Carried, page code** (not fixed here, `docs/REFACTOR.md` item 39; `DefaultFurnitureCatalog.js`): it divides and multiplies in doubles where Java's reader works in
  floats (`:336-339` the wall values, `:450-452` the model rotation, `:498-502` the sashes, `:558-563` the light sources, `:584` the shelf
  elevations, `:611-613` the shelf boxes). The model rounds each value it is given, so a quotient may differ from Java's in the last bit;
  none of the bundled catalogue's values was found to. The 35 non-float sizes of `DefaultFurnitureCatalog.json` (6 widths, 14 depths, 15
  heights) now hold their floats, and `setWidth` of a home copy fires nothing (defect 333's test).
- **Coverage record:** one drop, `DimensionLine.ts` branches 109 of 109 to 108 of 108 (every branch still covered; v8 counts one range less
  for the constructor's four shapes once one block of roundings follows them), taken with `--allow-drop` in defect 329's commit.

### Compass's default latitude and longitude were doubles (2026-12-03, viewcontroller wave, plan 1, Task 7 fix round 1; defect 337)

- Java: the constructor sets `this.latitude = (float)Math.toRadians(point.getLatitudeInDegrees())` and the longitude likewise
  (`Compass.java:1070-1071`): floats.
- Before: `Compass.ts` stored `Math.toRadians(...)`, a double. Since defect 330 rounds `setLatitude`'s argument, `new Compass(0, 0, 10)` then
  `setLatitude(getLatitude())` fired `LATITUDE` where Java fires nothing (the float it holds equals the float it is given).
- After: `Math.fround` at both lines (ruling V1-T7-R1: its own defect, not part of 330).
- Proof: "the default latitude and longitude are the floats Java casts, so writing them back fires nothing (Compass.java:1070-1071,
  defect 337)" (`Compass.test.mjs`), red before the fix.

### ModelMaterialsController.setModelRotation held a double array (2026-12-03, viewcontroller wave, plan 1, final review's fix round; defect 338)

- Java: `private float [][] modelRotation` (`ModelMaterialsController.java:54`); the package-private `setModelRotation(float [][])` keeps the
  caller's array (`:131-133`), which can hold only floats.
- Before: the core kept any array as given, so a rotation of doubles (`[[0.1, ...]]`) stayed doubles where Java's holds `0.1f`; beside it
  `setModelSize` already rounded its three floats (defect 315).
- After: **ruling V1-FR-2** (the final review's I2): a controller's float array follows V1-T7-1, the caller's array kept when every
  element already is a float, else a rounded copy (a private `floatRotation`, the idiom of `Room`'s and `Polyline`'s private
  `floatPoints`, which are not shared: no `core.js` bridge exists for it); null stays null.
- Reach: `HomeFurnitureController.ts:731` passes a piece's model rotation, floats since defect 333 and the io wave's reader, so it is kept by
  reference as before; no caller passes doubles today.
- Proof: "ModelMaterialsController.setModelRotation(float [][]) holds the floats of a double array and keeps an array of floats by reference
  (MMC:54, 131-133; ruling V1-FR-2; defect 338)" (`ModelMaterialsController.test.mjs`), red before the fix.

### ImportedFurnitureWizardController.setModelRotation held a double array (2026-12-03, viewcontroller wave, plan 1, final review's fix round; defect 339)

- Java: `private float [][] modelRotation` (`ImportedFurnitureWizardController.java:90`); `setModelRotation(float [][])` compares the
  arrays by reference, keeps the caller's and fires `MODEL_ROTATION` with it (`:451-456`); the array can hold only floats.
- Before: the core kept and fired any array as given, doubles included.
- After: ruling V1-FR-2, as defect 338: the array given is first turned into Java's floats (kept when every element already is a float,
  else a rounded copy), then compared by reference, held and fired as Java does; null stays null. A double array is a new copy at each
  call, so it always fires, as a new float array does in Java.
- Reach: none today (the page has no furniture import view, item 34); the wizard's own steps view would call it.
- Proof: "ImportedFurnitureWizardController.setModelRotation(float [][]) holds and fires the floats of a double array, and keeps an array of
  floats by reference (IFWC:90, 451-456; ruling V1-FR-2; defect 339)" (`ImportedFurnitureWizardController.test.mjs`), red before the fix.

### Level took doubles at its float parameters (2026-12-03, viewcontroller wave, plan 2, Task 2; defect 340)

- Java: `private float elevation, floorThickness, height` (`Level.java:40-42`); the constructors take `float elevation, float floorThickness,
  float height` (`:55`, `:68`) and `setElevation`, `setFloorThickness` and `setHeight` a `float` (`:121`, `:140`, `:159`), compared with `!=`
  on floats before firing.
- Before: the core stored and compared the double it was given (`new Level("a", 94.4, 0.3, 1 / 3)` held `94.4`, Java `94.4000015258789`), so
  writing a level's own float back fired where Java fires nothing.
- After: `Math.fround` at entry of the two constructors and the three setters (defect 290's idiom), before the comparison. Reached by
  `LevelController`, `HomeController` and `PlanController`.
- Proof: "the float parameters of the constructors and the setters take the float of a double (Level.java:55-77, :121-166, defect 340)"
  (`Level.test.mjs`), red before the fix; each of the nine roundings removed in turn turns it red.

### TextStyle took a double font size (2026-12-03, viewcontroller wave, plan 2, Task 2; defect 341)

- Java: `private final float fontSize` (`TextStyle.java:40`); the four public constructors take `float fontSize` (`:47`, `:51`, `:59`, `:67`) and
  `deriveStyle(float fontSize)` (`:164`, the core's `deriveStyleWithFontSize`) compares it with `==` against the held float (`:165`).
- Before: the core held and compared the double it was given, so `new TextStyle(94.4)` read back `94.4` (Java `94.4000015258789`), and
  `deriveStyleWithFontSize(94.4)` on a style of that size built a new style where Java returns the style itself.
- After: `Math.fround` at both constructor shapes and at the entry of `deriveStyleWithFontSize`, before the comparison. `equals` and
  `hashCode` then see the same float as Java. Reached by `DimensionLineController` (`:687`, `:810`), `LabelController` and the page.
- Proof: "the font size of the constructors and of deriveStyle(float) is the float of a double (TextStyle.java:47-67, :164, defect 341)"
  (`TextStyle.test.mjs`), red before the fix; each of the three roundings removed in turn turns it red.

### Baseboard took doubles at its thickness and height (2026-12-03, viewcontroller wave, plan 2, Task 2; defect 342)

- Java: `private final float thickness, height` (`Baseboard.java:37-38`); `Baseboard(float thickness, float height, Integer, HomeTexture)` (`:47`)
  and `getInstance(float thickness, float height, ...)` (`:74`) hold floats; `equals` compares them with `==` (`:124-125`).
- Before: `new Baseboard(7.62, 10.1, null, null)` held `7.62` and `10.1` (Java `7.619999885559082` and `10.100000381469727`), so a baseboard
  of a double and the one of its float were two unequal baseboards where Java has one.
- After: `Math.fround` where the private shape assigns its two fields, so the public constructor and `getInstance` both round. The public
  constructor still crosses thickness and height (`Baseboard.java:47-49`, kept on purpose, pinned by its own test), and rounds each value
  it stores.
- Reach: `RoomController.ts:1423`, `WallController.ts:1367`, `:1422` (through `BaseboardChoiceController`, which already gives floats since
  defect 316); item 37 narrowed to `LightSource` and `BoxBounds`.
- Proof: "the thickness and the height are the floats of the doubles given, by the constructor and by getInstance (Baseboard.java:47-76,
  defect 342)" (`Baseboard.test.mjs`), red before the fix; each of the four roundings removed in turn turns it red.

### HomeEnvironment took doubles at its float parameters (2026-12-03, viewcontroller wave, plan 2, Task 2; defect 343)

- Java: `private float wallsAlpha`, `subpartSizeUnderLight`, `videoSpeed` (`HomeEnvironment.java:61`, `:63`, `:78`); the three constructors take
  `float wallsAlpha` (`:106`, `:117`, `:128`) and `setWallsAlpha` (`:363`), `setSubpartSizeUnderLight` (`:402`) and `setVideoSpeed` (`:599`) a
  `float`, each compared with `!=` on floats before firing.
- Before: the core held and compared the double given: `setVideoSpeed(1.3)` read back `1.3` (Java `1.2999999523162842`; item 27's finding),
  and writing the float back fired where Java fires nothing.
- After: `Math.fround` at the three constructor shapes and at the entry of the three setters, before the comparison (defect 290's idiom).
  The photo and video sizes are ints and the default speed was a float since defect 262.
- Proof: "the wallsAlpha of the constructors and the float setters take the float of a double (HomeEnvironment.java:106-131, :363, :402, :599,
  defect 343)" (`HomeEnvironment.test.mjs`), red before the fix; each of the six roundings removed in turn turns it red.

### HomeEnvironment.getVideoHeight did not saturate (2026-12-03, viewcontroller wave, plan 2, Task 2; defect 344)

- Java: `return Math.round(getVideoWidth() / getVideoAspectRatio().getValue())` (`HomeEnvironment.java:538`): an `int` divided by a `Float` is a
  float, and `Math.round(float)` returns an `int` that saturates at `Integer.MAX_VALUE` and `Integer.MIN_VALUE`.
- Before: the core rounded with the JavaScript `Math.round` (defect 63 had already made the quotient a float): a video width of 2147483647 at
  the 1:1 ratio is the float 2147483648, which the core returned where Java returns 2147483647 (OpenJDK 21).
- After: `Math.roundToInt` (defect 294's bridge), as `VideoController` does for the same quotient.
- Proof: "getVideoHeight saturates like Java's Math.round(float) (HomeEnvironment.java:537-539, defect 344)" (`HomeEnvironment.test.mjs`), red
  before the fix.

### HomeEnvironment.setVideoAspectRatio(null) threw the runtime's message (2026-12-03, viewcontroller wave, plan 2, Task 2; defect 345)

- Java: `setVideoAspectRatio` (`HomeEnvironment.java:554-556`) calls `videoAspectRatio.getValue()` once the ratio differs from the held one; a null
  ratio throws `NullPointerException: Cannot invoke "com.eteks.sweethome3d.model.AspectRatio.getValue()" because "videoAspectRatio" is
  null` (OpenJDK 21, compiled with `-g`, `docs/TESTING.md`), before any change or event.
- Before: the core indexed the wrapper table with the null and threw `Cannot read properties of undefined (reading 'getValue')`.
- After: an explicit check inside the `!==` branch throws a `TypeError` with Java's message (the idiom of defect 61); nothing changes and no event fires.
- Proof: "setVideoAspectRatio(null) throws OpenJDK 21's NullPointerException message and changes nothing (HomeEnvironment.java:554-556,
  defect 345)" (`HomeEnvironment.test.mjs`), red before the fix.

### CompassController held doubles where Java's fields are floats (2026-12-03, viewcontroller wave, plan 2, Task 3; defect 346)

- Java: `private float x, y, diameter, northDirectionInDegrees, latitudeInDegrees, longitudeInDegrees` (`CompassController.java:52-59`);
  the six setters take a `float` (`:132`, `:150`, `:168`, `:203`, `:222`, `:240`) and compare with `!=` before firing; `updateProperties`
  casts `(float)Math.toDegrees(...)` (`:116-118`) and `modifyCompass` `(float)Math.toRadians(...)` (`:274-276`).
- Before: the core stored and compared the double it was given (`setX(7.62)` fired `7.62`, Java `7.62` as the float `7.619999885559082`;
  the constructor's latitude was the double `51.46666726405625`, Java's float `51.466667`), so writing a float back fired where Java fires
  nothing, and an event carried a double no Java listener can see.
- After: `Math.fround` at entry of the six setters (defect 290's idiom), before the comparison, which also makes the constructor's
  `(float)Math.toDegrees` cast; `modifyCompass` casts the three radians with `Math.fround`, which the edit keeps (the compass's own setters
  would round them again, so only the edit's `newNorthDirection`, `newLatitude` and `newLongitude` show it).
- Proof: the "float setters" (`CompassController.test.mjs`, `defect 346`), "modifyCompass()" and "converts the angles" tests, red before
  the fix (every event value `double(...)`), values printed by OpenJDK 21 (`tests/unit/fixtures/environment-controllers/java-output.txt`,
  `@ CC setters`, `@ CC modify`, `@ CC angles`); each of the nine roundings removed in turn turns them red.

### CompassController.setTimeZone(null) did not throw (2026-12-03, viewcontroller wave, plan 2, Task 3; defect 347)

- Java: `setTimeZone(String)` (`CompassController.java:258-264`) tests `!timeZone.equals(this.timeZone)`; a null zone throws `NullPointerException:
  Cannot invoke "String.equals(Object)" because "timeZone" is null` (OpenJDK 21, compiled with `-g`), before any change or event.
- Before: `timeZone === this.timeZone` read nothing, so the null was stored and `TIME_ZONE` fired `'Asia/Tokyo' null`.
- After: an explicit check throws a `TypeError` with Java's message (the idiom of defect 61); nothing changes and no event fires.
- Proof: "setTimeZone(String) fires when the zone changes and throws Java's NullPointerException for null (... defect 347)"
  (`CompassController.test.mjs`), red before the fix; values printed by OpenJDK 21 (`@ CC time zone`).

### CompassController ignored a null property (2026-12-03, viewcontroller wave, plan 2, Task 3; defect 348)

- Java: `addPropertyChangeListener(Property, ...)` and `removePropertyChangeListener` (`CompassController.java:96-105`) call `property.name()`; a
  null property throws `NullPointerException: Cannot invoke "com.eteks.sweethome3d.viewcontroller.CompassController$Property.name()" because
  "property" is null` (OpenJDK 21, `-g`).
- Before: the core passed the null on to its change support, which threw nothing.
- After: both methods check the property and throw a `TypeError` with Java's message (ruling V2-E, as defects 318-324).
- Proof: "addPropertyChangeListener and removePropertyChangeListener throw Java's NullPointerException for a null property (... defect 348)"
  (`CompassController.test.mjs`), red before the fix (`@ NPL controllers`).

### ObserverCameraController held doubles where Java's fields are floats (2026-12-03, viewcontroller wave, plan 2, Task 3; defect 349)

- Java: `private float x, y, elevation, minimumElevation, yaw, pitch, fieldOfView` (`ObserverCameraController.java:50-59`); `setX`, `setY`,
  `setElevation`, the private `setMinimumElevation` and the private `setYaw`, `setPitch` and `setFieldOfView` (reached by the public ones)
  take a `float` and compare with `!=` before firing; `updateProperties` passes `10 + levels.get(0).getElevation()`, a float sum, to
  `setMinimumElevation` (`:116-118`).
- Before: the core stored and compared the double it was given (`setX(7.62)` fired `double(7.62)`, Java `7.62`; a first level at `0.3`
  gave the minimum elevation `10.300000011920929`, Java's float `10.3`), so every event carried a double no Java listener sees.
- After: `Math.fround` at entry of the seven setters (defect 290's idiom), before the comparison, which also makes the float sum.
  `modifyObserverCamera`'s `z += level.getElevation()` and `Math.max(z, 10 + ...)` stay double sums (ruling V2-T3-2): `setZ` rounds the
  result once, and the double sum of two floats rounded once to a float is the float sum, so nothing shows.
- Proof: the "setters take the float" and "setElevationAdjusted(boolean) ... modifyObserverCamera()" tests (`ObserverCameraController.test.mjs`,
  `defect 349`), red before the fix (every event value `double(...)`), values printed by OpenJDK 21
  (`tests/unit/fixtures/environment-controllers/java-output.txt`, `@ OCC setters`, `@ OCC levels and elevation`); each of the seven roundings
  removed in turn turns them red.

### ObserverCameraController converted its angles with JSweet's arrows (2026-12-03, viewcontroller wave, plan 2, Task 3; defect 350)

- Java: the degrees setters pass `(float)Math.toRadians(degrees)` (`ObserverCameraController.java:247`, `:299`, `:352`) and the radians setters
  `(int)Math.round(Math.toDegrees(radians))` (`:273`, `:325`, `:378`); OpenJDK 21's `Math.toRadians` and `Math.toDegrees` are one
  multiplication by `0.017453292519943295` and by `57.29577951308232` (defects 59 and 60).
- Before: the six conversions were JSweet's inline arrows `x * Math.PI / 180` and `x * 180 / Math.PI`, two roundings, one ulp off for some inputs.
  Found by exhaustive search (every positive float, and every int in both signs): the arrow and the bridge give different **floats** for
  the int `1367586143` degrees (`23868880` against Java's `23868882`) and, for the degrees rounded to an int, for the yaws, pitches and fields of
  view `174196512`, `589607680`, `2426217472` radians and more (the degrees `9980724943.5` by the arrow, `9980724943.499998` by Java, which rounds to the
  int `1390790351`, the arrow's `1390790352`). All are far from an angle a view shows.
- After: the six conversions call the `core.js` bridges `Math.toRadians` and `Math.toDegrees` (ruling V2-D).
- Proof: "converts with Math.toRadians and Math.toDegrees, where the arrows ... are an ulp off (... defect 350)"
  (`ObserverCameraController.test.mjs`), red before the fix (`E YAW_IN_DEGREES 315 1390790352`), values printed by OpenJDK 21
  (`@ OCC ulp`); each of the six conversions put back to its arrow in turn turns it red.

### ObserverCameraController took the int of the degrees with JavaScript's wrap (2026-12-03, viewcontroller wave, plan 2, Task 3; defect 351)

- Java: `setYaw`, `setPitch` and `setFieldOfView` set the degrees to `(int)Math.round(Math.toDegrees(radians))` (`ObserverCameraController.java:273`,
  `:325`, `:378`). `Math.round(double)` returns a `long` (NaN gives 0, a value of 2^63 or more `Long.MAX_VALUE`, one of -2^63 or less
  `Long.MIN_VALUE`), and the `(int)` cast keeps the low 32 bits: `setYaw(1e30f)` sets the degrees to -1, `setYaw(-1e30f)` to 0,
  `setYaw(1e10f)` to 1727144763 (OpenJDK 21).
- Before: the core wrote `Math.round(degrees) | 0`, JavaScript's modulo 2^32 of the double: 0 for 1e30 and for every value from 2^84 (a double there has its low 32 bits zero), where Java says -1 or 0; between 2^63 and 2^84
  the core's value is not 0 but is not Java's either (`-1016201216` for `setYaw(1e19f)`, Java's `-1`).
- After: one private helper (`degreesOfRadians`) saturates the rounded value at the long, then keeps the low 32 bits (`| 0`, exact below 2^63).
- Proof: "turns radians into whole degrees as Java's (int)Math.round(Math.toDegrees(...)) does, a long saturating before the int (... defect 351)"
  (`ObserverCameraController.test.mjs`), red before the fix (`E YAW_IN_DEGREES 315 0` for 1e30, Java's `315 -1`), values printed by OpenJDK 21 (`@ OCC saturation`).

### ObserverCameraController ignored a null property (2026-12-03, viewcontroller wave, plan 2, Task 3; defect 352)

- Java: `addPropertyChangeListener(Property, ...)` and `removePropertyChangeListener` (`ObserverCameraController.java:97-106`) call `property.name()`; a
  null property throws `NullPointerException: Cannot invoke "com.eteks.sweethome3d.viewcontroller.ObserverCameraController$Property.name()"
  because "property" is null` (OpenJDK 21, `-g`).
- Before: the core passed the null on to its change support, which threw nothing.
- After: both methods check the property and throw a `TypeError` with Java's message (ruling V2-E, as defects 318-324).
- Proof: "addPropertyChangeListener and removePropertyChangeListener throw Java's NullPointerException for a null property (... defect 352)"
  (`ObserverCameraController.test.mjs`), red before the fix (`@ NPL controllers`).

### Home3DAttributesController held a double walls alpha (2026-12-03, viewcontroller wave, plan 2, Task 3; defect 353)

- Java: `private float wallsAlpha` (`Home3DAttributesController.java:65`); `setWallsAlpha(float)` (`:298-304`) compares with `!=` before firing
  `WALLS_ALPHA` and `modify3DAttributes` hands the float to the environment (`:327`, `:339-340`).
- Before: the core stored and compared the double it was given (`setWallsAlpha(7.62)` fired `double(7.62)`, Java `7.62`).
- After: `Math.fround` at entry of `setWallsAlpha` (defect 290's idiom), before the comparison. The color setters take `int`s and need nothing.
- Proof: the "setters fire Java's events ... setWallsAlpha takes the float" and "modify3DAttributes() ... undo and redo" tests
  (`Home3DAttributesController.test.mjs`, `defect 353`), red before the fix (`E WALLS_ALPHA 0.0 double(7.62)`), values printed by OpenJDK 21
  (`tests/unit/fixtures/environment-controllers/java-output.txt`, `@ H3AC setters`, `@ H3AC modify`); the rounding removed turns them red.

### Home3DAttributesController ignored a null property (2026-12-03, viewcontroller wave, plan 2, Task 3; defect 354)

- Java: `addPropertyChangeListener(Property, ...)` and `removePropertyChangeListener` (`Home3DAttributesController.java:146-155`) call `property.name()`; a
  null property throws `NullPointerException: Cannot invoke "com.eteks.sweethome3d.viewcontroller.Home3DAttributesController$Property.name()"
  because "property" is null` (OpenJDK 21, `-g`).
- Before: the core passed the null on to its change support, which threw nothing.
- After: both methods check the property and throw a `TypeError` with Java's message (ruling V2-E, as defects 318-324).
- Proof: "addPropertyChangeListener and removePropertyChangeListener throw Java's NullPointerException for a null property (... defect 354)"
  (`Home3DAttributesController.test.mjs`), red before the fix (`@ NPL controllers`).

### CompassController, ObserverCameraController and Home3DAttributesController, the rest of Task 3 (2026-12-03, viewcontroller wave, plan 2)

- The three controllers match OpenJDK 21 line by line (`tests/unit/fixtures/environment-controllers/java-output.txt`: setters and events, modify, undo and
  redo, view calls, nulls) apart from defects 346-354. Rulings V2-T3-1 to V2-T3-7 and V2-T3-N are in `docs/REFACTOR.md`, "Rulings of viewcontroller plan 2, Task 3".
- Item 6 for the compass has no defect: no float, out of all 2^31 positive ones, gives a different `(float)` result by the arrow and by `Math.toRadians` or
  `Math.toDegrees` (the doubles differ by an ulp, the floats never), so the six arrows went to the bridge at its stage 2 as dead idioms (ruling U-1), with
  the "converts the angles" test as the pin. The observer camera's int results do differ: defect 350.
- Counts the commit messages gave (commits are never amended), measured again from the coverage record of each commit (`tests/unit/core/coverage.json` before and after, `git show --stat`):
  - `0fc928a` (`CompassController` stage 2): the message says the 6 branches lost are "the 31 field-default guards (31 lines, 6 branches covered)". The record shows lines 452 -> 421 (31 lines, as said) and branches
    50 of 52 -> 44 of 46, with the 31 guards leaving the `leftovers` count (31 -> 0). The 6 branches are the six JSweet arrows (`x * Math.PI / 180` and `x * 180 / Math.PI`, six in the file before and none after) replaced by
    the bridge in the same commit, which c8 counted as branches (as `079d1a1`'s message says of the observer camera's); the guards carry no branch. Functions stay 27 of 27.
  - `81c3f1a` (`Home3DAttributesController` stage 3): the message says "lines only ... no code and no branch lost". The record shows lines 473 -> 384, branches 62 of 64 -> 58 of 60 and functions 31 -> 27: the two
    anonymous listener classes of the texture controllers (`Home3DAttributesController$0` and `$1`, now two arrows) leave four functions (a constructor and a `propertyChange` each), with their branches, as c8 counts them.
  - `cc639f8` (`Home3DAttributesController` stage 2): the message does not name `--allow-drop`, but the record's lines fall 504 -> 473 (the 31 field-default guards) with branches 62 of 64 and functions 31 of 31 unchanged.
  No coverage percentage was lost: each drop is scaffolding removed.

### LevelController's Float setters held doubles and compared by value (2026-12-03, viewcontroller wave, plan 2, Task 4; defect 355)

- Java: `setElevation(Float)` (`LevelController.java:204`, `:208-223`), `setFloorThickness(Float)` (`:325-335`) and `setHeight(Float)` (`:347-357`) hold `Float`
  objects and compare them with `!=`, so a new `Float` always replaces the held one and `java.beans` fires unless `Float.equals` holds (defects 304, 311
  and 316): `0f` then `-0f` then `0f` fire `0.0 -> -0.0` and `-0.0 -> 0.0` (and the `LEVELS` event after each), a second `NaN` fires nothing
  (the same object). The value is a float: `setFloorThickness(7.62f)` fires `FLOOR_THICKNESS 12.0 -> 7.62`. Printed by OpenJDK 21
  (`tests/unit/fixtures/level-preferences-controllers/java-output.txt`, `@ LC float setters`).
- Before: the doubles as they came (`double(7.62)` held, fired and copied to the level's clone), and `!==`, so `-0` after `0` was refused and nothing
  fired, a second `NaN` fired again.
- After: `Math.fround` of a non-null argument at entry, and `!Object.is(...)` (which tells 0 from -0 and takes NaN as equal, as `Float.equals` does).
  Ruling V2-T4-1: an equal `Float` from a fresh box replaces the held one in Java and runs the setter's body again (the `LEVELS` event, the
  elevation move of `setElevation`); a JS number has no identity, so the value reading stays, as for defect 316 and ruling V1-T6-1. The Java program
  passes the same `Float` object where it repeats a value.
- Reach: the level dialog's spinners (`JSViewFactory`) hand their numbers to the three setters.
- Proof: "setElevation, setFloorThickness and setHeight hold, fire and copy the floats ... (defect 355 ...)" (`LevelController.test.mjs`), red before the
  fix (`E FLOOR_THICKNESS 12.0 double(7.62)`, the `-0.0` events missing); each of the three roundings and the `Object.is` put back to their old form
  turns it red. It also plays modify, undo and redo with floats the level cannot hold exactly (`100.1`, `15.55`, `300.3`).

### LevelController's index moves did their int arithmetic in doubles (2026-12-03, viewcontroller wave, plan 2, Task 4; defect 356)

- Java: `updateLevelElevationIndex` (`LevelController.java:286-300`) takes `Math.signum(elevationIndex - level.getElevationIndex())` (`:288`) and
  `Math.signum(homeLevel.getElevationIndex() - level.getElevationIndex())` and `... - elevationIndex` (`:292-293`) of `int` differences and lowers
  an index by `(int)elevationIndexSignum` (`:294`); `updateLevelElevation` (`:229-250`) sets an index to `homeLevel.getElevationIndex() + 1` (`:240`) and
  lowers one by 1 (`:243`). All are `int` arithmetic, which wraps at 2^31: from index `MAX_VALUE` to `MIN_VALUE` the difference is +1, a level moved
  to the elevation of a level whose index is `MAX_VALUE` gets `MIN_VALUE`. Printed by OpenJDK 21 (`tests/unit/fixtures/level-preferences-controllers/java-output.txt`,
  `@ LC elevation limits`, `@ LC index arithmetic`, the private statics called by reflection on levels at the edges of the range).
- Before: the differences, sums and decrements were JavaScript numbers: `setElevationIndex(MIN_VALUE)` after `MAX_VALUE` moved the other levels as a
  negative difference would (`A@0/1,B@0/2` where Java leaves them), and `setElevation(0)` onto a level at `MAX_VALUE` fired `ELEVATION_INDEX 0 2147483648`.
- After: each of the six results is `| 0`.
- Reach: none through the dialog's spinner (indexes are small); a controller built over levels with such indexes, or a call from page code.
- Not fixed, carried (`docs/REFACTOR.md`, item 44): `Home.addLevel` (`Home.java:642`, `Home.ts:355`) adds `homeLevel.getElevationIndex() + 1` without the wrap
  for a level whose index is negative, so `LevelController.updateLevels` (which adds each level to a temporary home) still holds 2147483648 where Java holds
  `MIN_VALUE` after a move onto a level at `MAX_VALUE`; the defect's test reads the controller's own `ELEVATION_INDEX` event there, not the clone.
- Proof: "setElevationIndex and setElevation compute their index differences and sums as Java ints ..." and "index moves wrap their int differences,
  sums and decrements ..." (`LevelController.test.mjs`, `defect 356`), red before the fix; each of the six `| 0` removed in turn turns the second test red (the
  witnesses were found by enumerating the edge values of the six sites).

### LevelController read a level past the ends of its array as undefined (2026-12-03, viewcontroller wave, plan 2, Task 4; defect 357)

- Java: `updateProperties` takes `setSelectedLevelIndex(this.home.getLevels().indexOf(selectedLevel))` (`LevelController.java:128`), -1 when the home's selected
  level is not one of its levels; the setters then read `this.levels [this.selectedLevelIndex]` (`:164`, `:187`, `:217`, `:276`, `:305`, `:331`, `:353`), and a Java array
  read at -1 throws `ArrayIndexOutOfBoundsException: Index -1 out of bounds for length 3`. The constructor throws at `setName` (`:164`), or at `setViewable` (`:187`) when
  the level has no name (printed by OpenJDK 21, `tests/unit/fixtures/level-preferences-controllers/java-output.txt`, `@ LC foreign level`).
- Before: `this.levels[-1]` was `undefined` and the constructor threw the runtime's `TypeError` (read of `setName` of `undefined`), a `NullPointerException`
  for the page code that catches by class.
- After: a private `levelAt(index)` reads the array through `Objects.checkArrayIndex` (the bounds check of Java's array access, `sh3djs/src/core.js`), which throws
  the bridge's `ArrayIndexOutOfBoundsException` with OpenJDK's message; the seven reads go through it.
- Reach: a home whose selected level was removed from its levels without being deselected, a state `Home` itself never produces
  (`Home.deleteLevel` selects another level, `Home.java:706-712`); a page that calls `Home.setSelectedLevel` with a level it did not add does.
- Proof: "LevelController(...) with a selected level the home does not hold throws Java's ArrayIndexOutOfBoundsException ... (defect 357)"
  (`LevelController.test.mjs`), red before the fix (`X java.lang.NullPointerException`).

### LevelController ignored a null property (2026-12-03, viewcontroller wave, plan 2, Task 4; defect 358)

- Java: `addPropertyChangeListener(Property, ...)` and `removePropertyChangeListener` (`LevelController.java:102-111`) call `property.name()`; a null
  property throws `NullPointerException: Cannot invoke "com.eteks.sweethome3d.viewcontroller.LevelController$Property.name()" because "property" is null`
  (OpenJDK 21, `-g`; `tests/unit/fixtures/level-preferences-controllers/java-output.txt`, `@ LC null property`).
- Before: the core passed the null on to its change support, which threw nothing.
- After: both methods check the property and throw a `TypeError` with Java's message (ruling V2-E, as defects 318-324 and 348, 352, 354).
- Proof: "addPropertyChangeListener and removePropertyChangeListener throw Java's NullPointerException for a null property (... defect 358)"
  (`LevelController.test.mjs`), red before the fix.

### UserPreferencesController's length setters held doubles (2026-12-03, viewcontroller wave, plan 2, Task 4; defect 359)

- Java: `setNewWallThickness(float)`, `setNewWallHeight(float)` and `setNewFloorThickness(float)` (`UserPreferencesController.java:527-533`, `:545-551`, `:563-569`)
  hold, compare and fire floats, `updateProperties` feeds them `Math.min(Math.max(minimumLength, ...), maximumLength / 10)` of the unit's float limits
  (`:153-157`) and `modifyUserPreferences` hands them to the preferences (`:690-692`). Printed by OpenJDK 21
  (`tests/unit/fixtures/level-preferences-controllers/java-output.txt`, `@ UPC float setters`, `@ UPC clamps`): lengths of 4, 120 and 6 inches
  (`10.16`, `304.8`, `15.24`) fire and are written back as the floats `10.16`, `304.8`, `15.24`; a value below the unit's minimum becomes the float `0.1`, and one
  above the inch units' maximum `99974.41` (height) or a tenth of it, `9997.44` (thickness, floor).
- Before: the doubles as they came (`double(10.16)` held, fired and written back); a value below the minimum took the page's double `0.1`
  (`LengthUnit.js` answers its limits in doubles: `footToCentimeter(3280)` is `99974.40000000001`, Java's float `99974.41`; carried, `docs/REFACTOR.md`, item 43).
- After: `Math.fround` of the argument at entry of the three setters. The clamp needs nothing more: a double division and one rounding to float give the float
  division's result (the double carries more than twice the float's digits), so `maximumLength / 10` feeds the setter right, and `Math.min` and `Math.max` of
  floats are floats. The clamp's witness test gives the controller a unit whose limits are the floats OpenJDK printed.
- Reach: the preferences dialog's spinners (`JSViewFactory`) pass their numbers to the three setters, and the page's preferences hold doubles
  (`UserPreferences.java:925`, `:945`, `:1033` take floats; the page's `setNewWallThickness`, `UserPreferences.js:767`, stores what it is given).
- Proof: "setNewWallThickness, setNewWallHeight and setNewFloorThickness hold, fire and write back the floats ... (defect 359 ...)" and
  "clamps the new wall thickness, height and floor thickness ... in floats (... defect 359 ...)" (`UserPreferencesController.test.mjs`), red before the fix
  (`E NEW_WALL_THICKNESS 7.5 double(10.16)`, `thickness=double(9997.440625)`); each of the three roundings removed turns the first red.

### UserPreferencesController ignored a null property (2026-12-03, viewcontroller wave, plan 2, Task 4; defect 360)

- Java: `addPropertyChangeListener(Property, ...)` and `removePropertyChangeListener` (`UserPreferencesController.java:120-129`) call `property.name()`; a null
  property throws `NullPointerException: Cannot invoke "com.eteks.sweethome3d.viewcontroller.UserPreferencesController$Property.name()" because "property" is null`
  (OpenJDK 21, `-g`; `tests/unit/fixtures/level-preferences-controllers/java-output.txt`, `@ UPC null property`).
- Before: the core passed the null on to its change support, which threw nothing.
- After: both methods check the property and throw a `TypeError` with Java's message (ruling V2-E, as defects 318-324, 348, 352, 354 and 358).
- Proof: "addPropertyChangeListener and removePropertyChangeListener throw Java's NullPointerException for a null property (... defect 360)"
  (`UserPreferencesController.test.mjs`), red before the fix.

### UserPreferences.setSupportedLanguages fired LANGUAGE with an undefined variable (2026-12-03, viewcontroller wave, plan 2, Task 4; defect 361; item 14, ruling V2-C)

- Java: a language change fires `LANGUAGE` with the old and the new language (`UserPreferences.setLanguage`, `UserPreferences.java:316-327`, the event at
  `:324-325`); Java's `setSupportedLanguages` (`:365-372`) fires only `SUPPORTED_LANGUAGES`, the JS edition's version also re-reads the language
  (`initSupportedLanguages`, `UserPreferences.js:91-127`) and reports its change.
- Before: `UserPreferences.js:309` fired `LANGUAGE` with `oldLanguage` and `language`, a variable that does not exist (the page code's own `this.language` was meant):
  a `ReferenceError` as soon as the new supported languages changed the language (`docs/FEATURES.md`, Known limits).
- After: `this.language`.
- Not changed, carried (`docs/REFACTOR.md`, item 45): the same method compares `this.supportedLanguages != supportedLanguages` by identity, where Java's
  `Arrays.deepEquals` (`:366`) fires only for a different list; page code other than item 14's lines.
- Proof: "UserPreferences.setSupportedLanguages fires LANGUAGE with the new language ... (defect 361)" (`DefaultUserPreferences.test.mjs`), red before the fix
  (`ReferenceError: language is not defined`).

### UserPreferences.setAutoCompletionStrings compared its lists by identity (2026-12-03, viewcontroller wave, plan 2, Task 4; defect 362; item 14, ruling V2-C)

- Java: `if (!autoCompletionStrings.equals(propertyAutoCompletionStrings))` (`UserPreferences.java:1221`) fires `AUTO_COMPLETION_STRINGS` only for a list that is not
  `List.equals` to the held one: the same elements in the same order, and a list is never equal to none (`:1219-1226`); `addAutoCompletionString` (`:1199-1213`) goes through it.
- Before: `UserPreferences.js:1020` compared the arrays with `!=`, an identity test, so every call fired, an equal list included (`docs/FEATURES.md`, Known limits).
- After: `!Arrays.equals(...)`, the bridge of defect 296 (equal arrays are not a change; `null` or `undefined` is never equal to a list).
- Proof: "UserPreferences.setAutoCompletionStrings fires only when the list differs ... (defect 362)" (`DefaultUserPreferences.test.mjs`), red before the fix
  (a second equal list fired); it plays an equal list, a changed element, a shorter list, two empty lists, a property with nothing held, and `addAutoCompletionString`
  repeating a string.

### RecordedUserPreferences took the rulersVisible default from isMagnetismEnabled (2026-12-03, viewcontroller wave, plan 2, Task 4; defect 363; item 14, ruling V2-C)

- Java: `setRulersVisible(preferences.getBoolean(RULERS_VISIBLE, defaultPreferences.isRulersVisible()))` (`FileUserPreferences.java:318`), the default of a rulers
  setting not yet stored is the default preferences' rulers setting.
- Before: `UserPreferences.js:1500` read `defaultPreferences.isMagnetismEnabled()` there (`docs/FEATURES.md`, Known limits); invisible while both defaults are true.
- After: `defaultPreferences.isRulersVisible()`.
- Proof: "RecordedUserPreferences takes the rulersVisible default from the default preferences' isRulersVisible (... defect 363)"
  (`DefaultUserPreferences.test.mjs`), which gives the page's `DefaultUserPreferences` a rulers default of `false` (its own class, in the test's page, never the core)
  while magnetism stays `true`; red before the fix (rulers `true`).

### LevelController and UserPreferencesController, the rest of Task 4 (2026-12-03, viewcontroller wave, plan 2)

- The two controllers match OpenJDK 21 line by line (`tests/unit/fixtures/level-preferences-controllers/java-output.txt`: construction, setters and events, elevation moves, modify, undo and
  redo with the selection and the visibility of the levels, the clamps under each unit, `modifyUserPreferences` in Java's order, view calls, nulls) apart from defects 355-360 and the carried
  items 43 (`LengthUnit.js` in doubles) and 44 (`Home.addLevel`'s int sum) of `docs/REFACTOR.md`. Item 14's three page mismatches are defects 361-363. Rulings V2-T4-1 to V2-T4-7 and V2-T4-N are in
  `docs/REFACTOR.md`, "Rulings of viewcontroller plan 2, Task 4".
- `UserPreferences.setSupportedLanguages` still compares its list by identity (item 45).

### PolylineController's Float setters held doubles and compared by value (2026-12-03, viewcontroller wave, plan 2, Task 5; defect 364)

- Java: `setThickness(Float)` (`PolylineController.java:299-305`), `setDashOffset(Float)` (`:404-410`) and `setElevation(Float)` (`:483-490`) hold `Float`
  objects and compare them with `!=`, so a new `Float` always replaces the held one and `java.beans` fires unless `Float.equals` holds (defects 304, 311,
  316 and 355): `0f` then `-0f` then `0f` fire `0.0 -> -0.0` and `-0.0 -> 0.0`, a second `NaN` fires nothing (the same object). The value is a float:
  `setThickness(7.62f)` fires `THICKNESS null -> 7.62`. `setElevation` sets `elevationEnabled` after each call (`:489`). Printed by OpenJDK 21
  (`tests/unit/fixtures/shape-controllers/java-output.txt`, `@ PC float setters`).
- Before: the doubles as they came (`double(7.62)` held and fired), and `!==`, so `-0` after `0` was refused and nothing fired, a second `NaN` fired again.
- After: `Math.fround` of a non-null argument at entry, and `!Object.is(...)` (which tells 0 from -0 and takes NaN as equal, as `Float.equals` does).
  Ruling V2-T5-1: an equal `Float` from a fresh box replaces the held one in Java and runs the setter's body again; a JS number has no identity, so the value
  reading stays, as for defect 355 and ruling V1-T6-1. The Java program passes the same `Float` object where it repeats a value.
- Reach: the polyline dialog's spinners (`JSViewFactory`) hand their numbers to the three setters; `modifyPolylines` copies them to the polylines.
- Proof: "setThickness, setDashOffset and setElevation hold the floats they are given ... (PLC:299-305 ...)" (`PolylineController.test.mjs`), red before the fix
  (`E THICKNESS null double(7.62)`, the `-0.0` events missing); each of the three roundings and the `Object.is` put back to their old form turns it red.

### PolylineController compared dash patterns with JavaScript's `!=` and held the doubles of the pattern it was given (2026-12-03, viewcontroller wave, plan 2, Task 5; defect 365)

- Java: `updateProperties` keeps the first polyline's dash pattern only while `Arrays.equals(dashPattern, selectedPolylines.get(i).getDashPattern())`
  (`PolylineController.java:198-207`) and `setDashPattern(float [])` fires only when `!Arrays.equals(dashPattern, this.dashPattern)` (`:386-392`).
  `Arrays.equals(float [], float [])` compares `Float.floatToIntBits` of the elements: two `NaN` elements are equal, `0.0` and `-0.0` are not. The array
  holds floats: `setDashPattern(new float[] {0.1f, NaN})` fires `DASH_PATTERN ... [0.1, NaN]`. Printed by OpenJDK 21
  (`tests/unit/fixtures/shape-controllers/java-output.txt`, `@ PC patterns`): two polylines with the customized pattern `[1.5, NaN, -0.0]` share it
  (dash style `CUSTOMIZED`), a pattern with `0.0` where the other has `-0.0` or one element fewer shares nothing; `[0.0]` after `[-0.0]` fires.
- Before: the JSweet inline `equals` (`a1[i] != a2[i]`), under which `NaN` is never equal to itself (the two polylines shared no pattern) and `0` equals
  `-0` (`setDashPattern([0])` after `[-0]` fired nothing); the pattern was held and fired as given (`[double(0.1), NaN]`).
- After: `Arrays.equals` of `core.js` (defect 296, the bridge `Polyline` uses) in both places, and `setDashPattern` holds the array as the floats Java's
  `float []` parameter holds, as `Polyline.setDashPattern` does (ruling V1-T7-1): the caller's array when every element already is a float, else a copy
  of the rounded elements. A private `floatArray` in the controller has `Polyline`'s shape (ruling V2-F: plan 3 merges the copies into one bridge).
- Reach: the dash pattern field of the polyline dialog (`JSViewFactory`) and the polylines already in a home (a pattern read from a file holds floats).
- Proof: "PolylineController(...) and setDashPattern compare dash patterns as Arrays.equals does ... (defect 365 ...)" (`PolylineController.test.mjs`), red before
  the fix (`S equal customized patterns ... dash=null pat=null`, `E DASH_PATTERN ... [double(0.1), NaN]`, the `[-0.0] -> [0.0]` event missing).
- Coverage record (correction of the commit message, which gave the wrong counts): the file's branches went 100 of 113 -> 98 of 105 because the two inline lambdas had 17 branch entries (12 covered, 5
  uncovered) and the new code has 9 (all covered), and one more branch of `updateProperties` was covered by the new tests: 113 - 17 + 9 = 105, 100 - 12 + 9 + 1 = 98. The branches of the bridge are `core.js`'s.

### PolylineController ignored a null property (2026-12-03, viewcontroller wave, plan 2, Task 5; defect 366)

- Java: `addPropertyChangeListener(Property, ...)` and `removePropertyChangeListener` (`PolylineController.java:108-117`) call `property.name()`; a null
  property throws `NullPointerException: Cannot invoke "com.eteks.sweethome3d.viewcontroller.PolylineController$Property.name()" because "property" is null`
  (OpenJDK 21, `-g`; `tests/unit/fixtures/shape-controllers/java-output.txt`, `@ PC null property`).
- Before: the core passed the null on to its change support, which threw nothing.
- After: both methods check the property and throw a `TypeError` with Java's message (ruling V2-E, as defects 318-324, 348, 352, 354, 358 and 360).
- Proof: "addPropertyChangeListener and removePropertyChangeListener throw Java's NullPointerException for a null property (... PolylineController.java:108-117 ...)"
  (`PolylineController.test.mjs`), red before the fix.

### LabelController's Float setters held doubles and compared by value (2026-12-03, viewcontroller wave, plan 2, Task 5; defect 367)

- Java: `setFontSize(Float)` (`LabelController.java:312-318`), `setPitch(Float)` (`:355-362`) and `setElevation(Float)` (`:382-388`) hold `Float`
  objects and compare them with `!=`, so a new `Float` always replaces the held one and `java.beans` fires unless `Float.equals` holds (defects 304, 311,
  316, 355 and 364): `0f` then `-0f` then `0f` fire `0.0 -> -0.0` and `-0.0 -> 0.0`, a second `NaN` fires nothing (the same object). The value is a float:
  `setFontSize(7.62f)` fires `FONT_SIZE null -> 7.62`. `setPitch` sets `pitchEnabled` after each call (`:361`). Printed by OpenJDK 21
  (`tests/unit/fixtures/shape-controllers/java-output.txt`, `@ LBC float setters`).
- Before: the doubles as they came (`double(7.62)` held and fired), and `!==`, so `-0` after `0` was refused and nothing fired, a second `NaN` fired again.
- After: `Math.fround` of a non-null argument at entry, and `!Object.is(...)` (which tells 0 from -0 and takes NaN as equal, as `Float.equals` does).
  Ruling V2-T5-1: an equal `Float` from a fresh box replaces the held one in Java; a JS number has no identity, so the value reading stays.
- Reach: the label dialog's spinners (`JSViewFactory`) hand their numbers to the three setters; `createLabel` and `modifyLabels` copy them to the labels.
- Proof: "setFontSize, setPitch and setElevation hold the floats they are given ... (LC:309-395 ...)" (`LabelController.test.mjs`), red before the fix
  (`E FONT_SIZE null double(7.62)`, the `-0.0` events missing); each of the three roundings and the `Object.is` put back to their old form turns it red.

### LabelController compared font sizes and pitches with `===` where Java calls `Float.equals` (2026-12-03, viewcontroller wave, plan 2, Task 5; defect 368)

- Java: `updateProperties` keeps the first label's font size while `fontSize.equals(...)` (`LabelController.java:165-178`) and its pitch while
  `pitch.equals(label.getPitch())` (`:191-200`); both are `Float.equals`, which compares `Float.floatToIntBits`: two `NaN` are equal, `0.0` and `-0.0` are
  not. The elevation is compared as primitives (`elevation.floatValue() != ...`, `:213`), where `NaN` differs from everything and `-0.0` equals `0.0`.
  Printed by OpenJDK 21 (`tests/unit/fixtures/shape-controllers/java-output.txt`, `@ LBC equals`): two labels whose style font size is `NaN` give
  `size=NaN`, two with `NaN` pitches give `pitch=NaN`, a font size of `-0.0` against `0.0` gives `size=null`, and two `NaN` elevations still give
  `elev=null`.
- Before: `===`, which never holds for `NaN` (`size=null`, `pitch=null`) and holds for `-0` against `0` (`size=-0.0`).
- After: `Object.is` for the two `Float.equals` (the values are floats, the model's `TextStyle` and `Label` round them), the elevation compare unchanged.
  The colour (`Integer.equals`) and the text (`String.equals`) compare by value in both.
- Proof: "LabelController(Home, ...) compares font sizes and pitches as Float.equals does ... (LC:165-218 ...)" (`LabelController.test.mjs`), red before the fix
  (the three `S` lines), each of the two `Object.is` put back to `===` turns it red.

### LabelController ignored a null property (2026-12-03, viewcontroller wave, plan 2, Task 5; defect 369)

- Java: `addPropertyChangeListener(Property, ...)` and `removePropertyChangeListener` (`LabelController.java:243-252`) call `property.name()`; a null
  property throws `NullPointerException: Cannot invoke "com.eteks.sweethome3d.viewcontroller.LabelController$Property.name()" because "property" is null`
  (OpenJDK 21, `-g`; `tests/unit/fixtures/shape-controllers/java-output.txt`, `@ LBC null property`).
- Before: the core passed the null on to its change support, which threw nothing.
- After: both methods check the property and throw a `TypeError` with Java's message (ruling V2-E, as defects 318-324, 348, 352, 354, 358 and 360).
- Proof: "addPropertyChangeListener and removePropertyChangeListener throw Java's NullPointerException for a null property (... LabelController.java:243-252 ...)"
  (`LabelController.test.mjs`), red before the fix.

### LabelController trimmed the text with JavaScript's `trim` (2026-12-03, viewcontroller wave, plan 2, Task 5; defect 370)

- Java: `createLabel()` creates a label only when `text.trim().length() > 0` (`LabelController.java:413`) and `modifyLabels()` ignores a text with
  `text.trim().length() == 0` (`:540`). `String.trim` removes the characters up to U+0020 at both ends and no other. Printed by OpenJDK 21
  (`tests/unit/fixtures/shape-controllers/java-output.txt`, `@ LBC trim`): the texts U+00A0, U+2003 and U+0085 make a label (and replace a label's
  text), the texts U+0001 U+0002 and tab and line feed make none (and leave the text of the selected label as it was); `" \u0001 x \u0001 "` makes a label.
- Before: `String.prototype.trim`, which removes every Unicode space (U+00A0, U+2003, U+2028, U+FEFF, ...) and keeps the control characters: a label made of
  a no-break space was refused, one made of control characters was made.
- After: a private `javaTrim` with the class `[\x00-\x20]` at both ends (the expression `core.js` uses for `Float.parseFloat`'s `String.trim`, `core.js:1017`; `Home.ts:1848` holds a third copy, found by the final review: item 46 of `docs/REFACTOR.md`).
  The other `trim()` of the core (`PlanController.ts`, `HomeFurnitureController.ts`) are not this plan's files (carried: `docs/REFACTOR.md`, item 46).
- Proof: "createLabel and modifyLabels trim the text as String.trim does ... (LC:413, 540 ...)" (`LabelController.test.mjs`), red before the fix, and
  red with either call put back to `trim()`.

### LabelController.createLabel did not unbox its null Floats (2026-12-03, viewcontroller wave, plan 2, Task 5; defect 371)

- Java: the controller of selected labels (`LabelController(Home, UserPreferences, ViewFactory, UndoableEditSupport)`) holds `Float x` and `Float y` that are
  `null` (`LabelController.java:75-76`); `createLabel()` passes them to `createLabel(String, float, float)` (`:418`), which unboxes them. And `createLabel()` ends
  with `label.setElevation(getElevation())` (`:443`), which unboxes the elevation. Printed by OpenJDK 21
  (`tests/unit/fixtures/shape-controllers/java-output.txt`, `@ LBC unboxed null`): with a text set, `createLabel()` of the controller of selected labels throws
  `NullPointerException: Cannot invoke "java.lang.Float.floatValue()" because "this.x" is null` and the home keeps its one label and its selection; a creation
  controller whose elevation was emptied (`setElevation(null)`) makes the label, adds it to the home and styles it, then throws `... because the return value of
  "com.eteks.sweethome3d.viewcontroller.LabelController.getElevation()" is null`, with no selection change and no edit posted.
- Before: the nulls went to the label: a label made at (0, 0), added to the home and selected, and an edit posted; the null elevation became 0 in the same way.
- After: `createLabel()` throws Java's messages at the two places Java unboxes (the checks come where Java's statements are: the three statements before the first only
  read the selection and the locks, so nothing has changed when it throws).
- Reach: none today (no page code empties the elevation of a creation controller, and none calls `createLabel()` on a controller of selected labels).
- Proof: "createLabel unboxes the null x and y ... and the null elevation ... (LC:49-50, 75-76, 418, 443 ...)" (`LabelController.test.mjs`), red before the fix (a label (0, 0)
  made, no exception for the elevation).

### DimensionLineController held double pitches where Java has floats (2026-12-03, viewcontroller wave, plan 2, Task 5; defect 372)

- Java: the creation constructor sets `this.pitch = (float)(-Math.PI / 2)` (`DimensionLineController.java:120`) and `setOrientation(PLAN)` sets the pitch to 0 unless it is
  0 or `(float)(Math.PI / 2)` (`:573-577`: `this.pitch != 0 && this.pitch != (float)(Math.PI / 2)`, a float compared with a float). Printed by OpenJDK 21
  (`tests/unit/fixtures/shape-controllers/java-output.txt`, `@ DLC pitch`): a new line has the pitch `-1.5707964`; a line given the pitch `1.5707964` (the float
  of π/2) keeps it when it turns PLAN, a pitch of `0.5`, `-1.5707964` or NaN becomes `0.0`.
- Before: `<number>(-Math.PI / 2)` and `<number>(Math.PI / 2)`, casts that round nothing: the new line held `-1.5707963267948966`, and the pitch `1.5707964` (a float) never
  equalled the double π/2, so a PLAN line lost it (`E PITCH 1.5707964 0.0`).
- After: `Math.fround` of both constants.
- Proof: "starts a line at the pitch (float)(-Math.PI / 2) and keeps the pitch of a PLAN line at 0 or (float)(Math.PI / 2) ... (DLC:120, 573-577 ...)"
  (`DimensionLineController.test.mjs`), red before the fix, and red with either constant put back.
- The stage-1 test "setOrientation(DimensionLineOrientation) sets the pitch of a plan line and rebuilds the end point" held the defect in its last lines: it gave
  the setter the double `Math.PI / 2` and expected a PLAN line to keep it. Java's parameter is a float, so the test now gives `Math.fround(Math.PI / 2)` and
  reads it back exactly (`DimensionLineController.test.mjs`, changed in this commit, red before the fix as the new one is).

### DimensionLineController(Home, float, float, ...) held the doubles of its point (2026-12-03, viewcontroller wave, plan 2, Task 5; defect 373)

- Java: the creation constructor takes `float x, float y` and sets `this.xStart = this.xEnd = x` and `this.yStart = this.yEnd = y` (`DimensionLineController.java:97-111`):
  the `Float` fields hold floats. Printed by OpenJDK 21 (`tests/unit/fixtures/shape-controllers/java-output.txt`, `@ DLC creation floats`): the point (16777217, 0.3)
  gives `xStart` 1.6777216E7 and `yEnd` 0.3, the point (0.1, 20.7) gives `xs=0.1 ys=20.7`.
- Before: the doubles as they came (`double(16777217)`, `double(0.1)`).
- After: `Math.fround` of both parameters at entry (ruling T6-4).
- Proof: "DimensionLineController(Home, float, float, ...) holds the floats of its point ... (DLC:97-117 ...)" (`DimensionLineController.test.mjs`), red before the fix, and
  red with either rounding removed.

### DimensionLineController's Float setters held doubles and compared by value (2026-12-03, viewcontroller wave, plan 2, Task 5; defect 374)

- Java: the ten `Float` setters, `setXStart`, `setYStart`, `setElevationStart`, `setXEnd`, `setYEnd`, `setElevationEnd` (`DimensionLineController.java:325-488`),
  `setDistanceToEndPoint` (`:512-547`), `setOffset` (`:624-630`), `setLengthFontSize` (`:642-648`) and `setPitch` (`:697-703`), hold `Float` objects and compare them
  with `!=`, so a new `Float` always replaces the held one and `java.beans` fires unless `Float.equals` holds (defects 304, 311, 316, 355, 364 and 367): `0f`
  then `-0f` then `0f` fire `0.0 -> -0.0` and `-0.0 -> 0.0` (and the distance follows each), a second `NaN` fires nothing (the same object). The value is a
  float: `setXStart(7.62f)` fires `X_START 10.0 -> 7.62` and `setDistanceToEndPoint(7.62f)` holds `7.62`. Printed by OpenJDK 21
  (`tests/unit/fixtures/shape-controllers/java-output.txt`, `@ DLC float setters`, and `@ DLC distance and orientation`).
- Before: the doubles as they came (`double(7.62)` held and fired, the end point of a distance too), and `!==`, so `-0` after `0` was refused and nothing fired.
- After: `Math.fround` of a non-null argument at entry of each of the ten (the private two-argument forms Java calls are the same methods with their boolean
  defaulting to true, as they were), and `!Object.is(...)`. Ruling V2-T5-1: an equal `Float` from a fresh box replaces the held one in Java; a JS number has no
  identity, so the value reading stays.
- Reach: the dimension line dialog's spinners (`JSViewFactory`) hand their numbers to the setters; `createDimensionLine` and `modifyDimensionLines` copy them.
- Proof: "setXStart, setYEnd, setElevationStart, ... hold the floats they are given ... (DLC:325-488, 624-710 ...)" (`DimensionLineController.test.mjs`), red before the
  fix; each of the ten roundings and each `Object.is` but one put back to its old form turns it red. The `Object.is` of `setDistanceToEndPoint` has no witness: a `-0`
  after a `0` is hidden by the recomputation of the distance from the end point (below).
- Ruling V2-T5-1 and the internal calls: narrowed by defect 380 (Java's chained calls hand fresh boxes, so the setters run their body: the core now forces it); the ruling keeps the value reading for the calls of a JS caller.

### DimensionLineController compared the lines' values with `===` where Java calls `Float.equals` (2026-12-03, viewcontroller wave, plan 2, Task 5; defect 375)

- Java: `updateProperties` keeps the first line's `xStart`, `yStart`, `elevationStart`, `xEnd`, `yEnd`, `elevationEnd`, `offset`, font size and `pitch` while
  `value.equals(...)` (`DimensionLineController.java:176-318`); these are `Float.equals`, which compares `Float.floatToIntBits`: two `NaN` are equal, `0.0` and
  `-0.0` are not. Printed by OpenJDK 21 (`tests/unit/fixtures/shape-controllers/java-output.txt`, `@ DLC equals`): two lines with a `NaN` `xStart` and a
  `NaN` pitch give `xs=NaN pitch=NaN`, a `yStart` of `-0.0` against `0.0` gives `ys=null`, a `NaN` font size gives `size=NaN` and offsets of `-0.0` and `0.0` give
  `off=null`.
- Before: `===`, which never holds for `NaN` (`xs=null`, `pitch=null`) and holds for `-0` against `0` (`ys=0.0`).
- After: `Object.is` for the nine comparisons (the values are floats: the model rounds them); the colour (`Integer.equals`), the booleans and the primitive
  comparisons of the elevations in the orientation search (`==` on floats, `:249-256`) are unchanged.
- Proof: "DimensionLineController(Home, ...) compares coordinates, offsets, pitches and font sizes as Float.equals does ... (DLC:176-318 ...)"
  (`DimensionLineController.test.mjs`), red before the fix (the two `S` lines).

### DimensionLineController ignored a null property (2026-12-03, viewcontroller wave, plan 2, Task 5; defect 376)

- Java: `addPropertyChangeListener(Property, ...)` and `removePropertyChangeListener` (`DimensionLineController.java:144-153`) call `property.name()`; a null
  property throws `NullPointerException: Cannot invoke "com.eteks.sweethome3d.viewcontroller.DimensionLineController$Property.name()" because "property" is null`
  (OpenJDK 21, `-g`; `tests/unit/fixtures/shape-controllers/java-output.txt`, `@ DLC null property`).
- Before: the core passed the null on to its change support, which threw nothing.
- After: both methods check the property and throw a `TypeError` with Java's message (ruling V2-E, as defects 318-324, 348, 352, 354, 358 and 360).
- Proof: "addPropertyChangeListener and removePropertyChangeListener throw Java's NullPointerException for a null property (... DimensionLineController.java:144-153 ...)"
  (`DimensionLineController.test.mjs`), red before the fix.

### DimensionLineController did its float arithmetic in doubles (2026-12-03, viewcontroller wave, plan 2, Task 5; defect 377)

- Java: `setDistanceToEndPoint` computes the angles of the line from `float` differences, `Math.atan2(yStart - yEnd, xEnd - xStart)` and
  `Math.atan2(elevationEnd - elevationStart, xEnd - xStart)` (`DimensionLineController.java:535-536`: `Float` operands unbox and each subtraction is a float
  operation), and `doModifyDimensionLines` shifts the end elevation of an elevation line by `elevationStart + dimensionLine.getElevationEnd() -
  dimensionLine.getElevationStart()` (`:933`), two float operations. Printed by OpenJDK 21 (`tests/unit/fixtures/shape-controllers/java-output.txt`,
  `@ DLC float arithmetic`): the line (289.9358, 116.88101, 62.68452) to (393.78674, 435.6532, 253.19624) given the distance 67.69183 ends at elevation
  122.11934, the line (409.46835, 153.93442, 160.73924) to (423.2859, 350.11072, 33.32001) with 353.95905 ends at y 192.00024, and the elevation line from
  91.5134 to 219.64488 shifted to the start elevation 76.061584 ends at 204.19308.
- Before: the differences and the sum were doubles: the same inputs gave 122.11935, 192.00026 and 204.19307 (a float apart: the double result rounds to the
  neighbouring float).
- After: `Math.fround` of each float subtraction before `atan2` and of the first sum of the shift (one float operation done in doubles and rounded once is the float operation,
  as a double has more than twice a float's precision, so `Math.fround(a + b)` is Java's `a + b`; two of them need the rounding between). The
  `(float)(...)` casts of the end point and the single sums of `setOrientation` (`:586`, `:590`) need none: the setters round their argument (defect 374). The
  witnesses were searched in the core (2 000 000 random lines) for a result that differs, and checked against OpenJDK 21.
- Proof: "does the float arithmetic of the end point and of the elevation shift on floats ... (DLC:535-539, 931-936 ...)" (`DimensionLineController.test.mjs`), red
  before the fix, and red with any one of the five roundings removed (each of the four differences before `atan2`, alone, and the first sum of the shift). The third line
  `(140.39363, 141.8901, 263.19025)` to `(401.8584, 9.323895, 150.3179)` with 434.0194 was searched for the two roundings of `xEnd - xStart`, which the first two do not tell.

### DimensionLineController did not unbox its null Floats where Java does (2026-12-03, viewcontroller wave, plan 2, Task 5; defect 378)

- Java: where it computes with a `Float` Java unboxes it, and a null one throws a `NullPointerException` naming it: `setOrientation(PLAN)` tests `this.pitch != 0`
  (`DimensionLineController.java:574`), `setOrientation(PLAN)` adds `xStart + distanceToEndPoint` (`:586`) and `setOrientation(ELEVATION)` `elevationStart +
  distanceToEndPoint` (`:590`) from locals, and `createDimensionLine()` passes `getXStart()`, `getYStart()`, `getElevationStart()`, `getXEnd()`, `getYEnd()`,
  `getElevationEnd()` and `getOffset()` to a method of `float`s (`:731-732`), in that order, then unboxes the `Boolean` `isVisibleIn3D()` and the `Float` `getPitch()` (`:739-740`, the line is made and added by then). Printed by OpenJDK 21
  (`tests/unit/fixtures/shape-controllers/java-output.txt`, `@ DLC unboxed null`): `Cannot invoke "java.lang.Float.floatValue()" because "this.pitch" is null`,
  `because "xStart" is null`, `because "elevationStart" is null` and `because the return value of "...DimensionLineController.getXEnd()" is null` (each getter).
- Before: the null went on: `null !== 0` made the PLAN orientation set the pitch, `null + 5` was 5 (an end point at 5 given to a line with no start), and the
  line was created with a coordinate rounded from null to 0.
- After: a private `unboxed(value, because)` throws Java's message at each of those places, in Java's order (a PLAN orientation with a null pitch throws before it
  changes the end point; the other two throw after the setters Java has called, which change nothing on a null start).
- Proof: "throws Java's NullPointerException where it unboxes a null Float ... (DLC:574, 586-590, 717-718, 731-732 ...)" (`DimensionLineController.test.mjs`), red before
  the fix (no `X` line for the first PLAN, the end point 5 set, a line made for each missing value).

### DimensionLineController.createDimensionLine(float x7) did not unbox the values it makes its line of (2026-12-03, viewcontroller wave, plan 2, Task 5; defect 379)

- Java: the protected `createDimensionLine(float, float, float, float, float, float, float)` ignores its arguments and makes the line of the controller's own values,
  `new DimensionLine(getXStart(), getYStart(), getElevationStart(), getXEnd(), getYEnd(), getElevationEnd(), getOffset())` (`DimensionLineController.java:715-721`): each `Float`
  getter is unboxed, in that order. Printed by OpenJDK 21 (`tests/unit/fixtures/shape-controllers/java-output.txt`, `@ DLC created line`): called on the controller of no line (no
  selection) it throws `Cannot invoke "java.lang.Float.floatValue()" because the return value of "com.eteks.sweethome3d.viewcontroller.DimensionLineController.getXStart()" is
  null`; on a creation controller at (5, 6) it adds the line (5, 6, 0)-(5, 6, 250) with the offset 20, whatever its arguments.
- Before: the nulls went to the model's constructor, which rounded them to 0 (a line of zeros added to the home).
- After: the seven values go through the same `unboxed` helper as `createDimensionLine()` (defect 378).
- Proof: "createDimensionLine(float x7) ignores its arguments, adds the line of the edited values and unboxes them ... (DLC:715-721 ...)" (`DimensionLineController.test.mjs`), red before
  the fix, and red with any one of the seven checks removed (a controller of a new line with one value emptied, for each).

### PolylineController, LabelController and DimensionLineController, the rest of Task 5 (2026-12-03, viewcontroller wave, plan 2)

- The three controllers match OpenJDK 21 line by line (`tests/unit/fixtures/shape-controllers/java-output.txt`: states of selections that differ, numbers that differ from themselves, every setter and
  event, creation, modify with undo and redo and the model's events, the unboxing of null Floats, `String.trim`, the lengths typed in inches, float witnesses) apart from defects 364-380 and the carried items 46
  (`trim()` elsewhere) and 47 (`Home(float)`) of `docs/REFACTOR.md`. Rulings V2-T5-1 to V2-T5-10 and V2-T5-N are in `docs/REFACTOR.md`, "Rulings of viewcontroller plan 2, Task 5".
- Item 38 closes for the three classes (defects 366, 369, 376). The stage-1 test commits name each set-aside branch; the stage-2 and stage-3 commits count every coverage drop.

### DimensionLineController's end point setters skipped the body Java always runs for a fresh box (2026-12-03, viewcontroller wave, plan 2, Task 5; defect 380)

- Java: `setDistanceToEndPoint` hands the end point setters `(float)(...)` values (`DimensionLineController.java:537-539`) and `setOrientation` hands them `xStart + distanceToEndPoint` and
  `elevationStart + distanceToEndPoint` (`:586`, `:590`): each is a new `Float`, so `setXEnd`, `setYEnd` and `setElevationEnd` (`:413-425`, `:441-453`, `:469-481`) always run their body, and,
  `updateXStart` being false for the orientation calls and the counterpart setter being called with the box just set (`:420`, `:448`, `:476`, `:336`, `:364`, `:392`: not the held box), the
  body ends in `updateDistanceToEndPoint()`, which derives the distance from the coordinates again. Printed by OpenJDK 21 (`tests/unit/fixtures/shape-controllers/java-output.txt`,
  `@ DLC fresh end points`): on a new line at (100, 200) in a creation dialog, `setDistanceToEndPoint(300)` fires `DISTANCE_TO_END_POINT 250 -> 300`, `300 -> 250`, `ELEVATION_END 250 -> 300`
  and `250 -> 300`; the line (1e7, 0, 0)-(1e7 + 100, 0, 0) given 100.4 ends at 100.0, a line of no length given 1e-30 or -0 ends at 0.0.
- Before: the setters compared values and skipped the body when a coordinate kept its value, so the distance stayed as typed (`100.4`, `1.0E-30`, `-0.0`) and the two events in the middle were missing.
  This is the reading ruling V2-T5-1 had called a cost "at most the sign of a zero": the probe of the review showed events and values.
- After: a `fresh` parameter (false by default) of the six coordinate setters, true for the calls Java gives a new box (the three casts of `setDistanceToEndPoint`, the two sums of `setOrientation`)
  and for the counterpart call of each setter (`setXStart` -> `setXEnd(xStart, false)` and the five others, whose argument is the box just set). It skips the equality test only. A call from outside
  keeps the value reading of ruling V2-T5-1 (a JS caller has no box identity); the other calls of `setOrientation` (the start values handed to the end setters) are not forced: whether they share a box with the held
  end depends on the history of the line, which no number can say.
- Null is no fresh box: a null handed to a setter (the counterpart call with an emptied value, `setYStart(null)` after `setYEnd(null)` in an ELEVATION line) is compared with the held null by `!=`, which is false, so Java skips
  the body and fires nothing; `fresh` therefore counts only for a non-null value (`(fresh && value != null) || !Object.is(...)`). The first version forced null too and fired a spurious `Y_END null -> null` (found by the re-review);
  the fixture's section has the case (`DIAGONAL`, `setYEnd(null)`, `ELEVATION`, `setYStart(null)` ends with `Y_START 200.0 -> null` alone), red with the null guard removed.
- Proof: "runs the body of the end point setters Java hands (float)(...) values to ... (DLC:520-547, 583-591 ...)" (`DimensionLineController.test.mjs`), red before the fix (the two events missing, `dist=100.4`
  for 100.0, `1.0E-30` for 0.0), also red with the `fresh` test removed from all six setters, or the argument removed from the three casts together. It gives `Object.is` in `setDistanceToEndPoint` its witness through the
  `-0` case, and replaces the "no witness" remark of defect 374.

### WallController's Float setters held doubles and compared by value (2026-12-03, viewcontroller wave, plan 2, Task 6; defect 381)

- Java: `setXStart`, `setYStart`, `setXEnd`, `setYEnd` (`WallController.java:721-729`, `741-749`, `761-769`, `781-789`), `setLength` (`:836-862`), `setDistanceToEndPoint` (`:890-911`),
  `setLeftSideShininess` (`:979-985`), `setRightSideShininess` (`:1036-1042`), `setRectangularWallHeight` (`:1148-1161`), `setSlopingWallHeightAtStart` (`:1173-1190`),
  `setSlopingWallHeightAtEnd` (`:1202-1219`), `setThickness` (`:1231-1237`) and `setArcExtentInDegrees` (`:1249-1255`) take a `Float`, hold the `Float` and compare it with `!=`, so a new
  `Float` always replaces the held one and `java.beans` fires unless `Float.equals` holds (defects 304, 311, 316, 355, 364, 367 and 374): `0f` then `-0f` then `0f` fire `0.0 -> -0.0` and `-0.0 -> 0.0`, a second
  `NaN` fires nothing (the same object). The value is a float: a view that hands the setter the double 7.62 (a spinner in the user's unit, `LengthUnit` converting in doubles, item 43) sets `7.62`, the float
  Java's view would hand it. Printed by OpenJDK 21 (`tests/unit/fixtures/wall-controller/java-output.txt`, the sections named defect 381 and "lengths typed in inches").
- Before: the doubles as they came (`double(7.62)` held and fired; the shape and the baseboards' maximum height of a height; the end point and the distance of a coordinate; a round wall's arc extent read in
  degrees as `double(28.64788975654116)`), and `!==`, so `-0` after `0` was refused and nothing fired.
- After: `Math.fround` of a non-null argument at entry of each of the thirteen (the private two-argument forms of `setLength` and `setDistanceToEndPoint` are the same methods with their boolean defaulting to
  true, as they were), and `!Object.is(...)`. Ruling V2-T6-2: an equal `Float` from a fresh box replaces the held one in Java; a JS number has no identity, so the value reading stays for the calls of a JS
  caller (V1-T6-1, V2-T5-1); the controller's own calls that hand fresh boxes are defect 384.
- Reach: the wall dialog's spinners (`JSViewFactory`) hand their numbers to the setters; `modifyWalls` copies them to the walls.
- Proof: "WallController's Float setters hold the float of the value given ..." and "... coordinate setters hold floats too ..." (`WallController.test.mjs`, scenarios of `scenarios.txt`), "takes what two selected walls
  share" (one round wall's arc extent) and "lengths typed in inches reach the controller as centimetres" (10.5, 0.5, 1.25, 96 and 0.0625 inches, then modify, undo and redo), all red before the fix; each of the
  thirteen roundings and each `Object.is` but two put back to its old form turns its section red. The `Object.is` of `setLength` and of `setDistanceToEndPoint` has no witness yet: a `-0` after a `0` is
  hidden by the end point's recomputation of the length and the distance, which defect 384 restores (the same remark as defect 374's).

### WallController compared the walls' values with `===` where Java calls `Float.equals` (2026-12-03, viewcontroller wave, plan 2, Task 6; defect 382)

- Java: `updateProperties` searches the values the selected walls share with `Float.equals` for the four coordinates (`WallController.java:264`, `274`, `284`, `294`), the two shininesses (`:348`, `:495`), the
  baseboard thicknesses and heights of both sides (`:371-373`, `:386-388`, `:518-520`, `:533-535`) and the arc extent (`:704`, with the height at end at `:665`), and `doModifyWalls` compares the height
  at end with the height by `heightAtEnd.equals(height)` (`:1688`): two `NaN` are equal (one value), `0` and `-0` are different (no common value, the field stays empty; the wall gets a height at end of
  `-0`). The thickness and the height (`:653`, `:693`) compare a `Float` with a `float` (a numeric `!=`) and the colours are `Integer.equals`: they stay `!==` (defects 304, 368, 375). Printed by OpenJDK 21
  (`tests/unit/fixtures/wall-controller/java-output.txt`, the sections named Float.equals, the right baseboards and the height at end).
- Before: `===`, so two selected walls with a `NaN` coordinate, shininess, baseboard size, height at end or arc extent shared nothing (`xE=null`, `eh=null`), and a `-0` equal to a `0` was a common value
  (`xS=-0.0`); `modifyWalls` of a sloping wall whose two heights are `NaN` gave the walls a height at end of `NaN` (Java: none) and of heights `0` and `-0` none (Java: `-0`).
- After: `Object.is(a, b)` at the thirteen sites (`NaN` equal to itself, `0` different from `-0`, as `Float.equals` is for floats; the other side of a comparison is a wall's getter, a float or null).
- Reach: the wall dialog (`JSViewFactory`) and `PlanController` open the controller on the plan's selection; walls with a `NaN` come from a file edited by hand.
- Proof: "compares the values of the selected walls as Float.equals does", "tells baseboards of the right side that differ by a zero's sign" and "modifyWalls() sets the height at end ... unless Float.equals
  says it equals the height" (`WallController.test.mjs`), red before the fix; each of the thirteen sites put back to `===` turns one of them red. (The right shininess has only its `NaN` case: Wall's setter
  compares floats numerically and keeps a `0` when given a `-0`.)

### WallController ignored a null property in add and removePropertyChangeListener (2026-12-03, viewcontroller wave, plan 2, Task 6; defect 383)

- Java: `addPropertyChangeListener(Property, PropertyChangeListener)` and `removePropertyChangeListener` (`WallController.java:203-212`) call `property.name()` first, so a null property throws
  `NullPointerException: Cannot invoke "com.eteks.sweethome3d.viewcontroller.WallController$Property.name()" because "property" is null` (OpenJDK 21, helpful messages, the class compiled with `-g`),
  as the other controllers' do (defects 366, 369, 376 and the ten of plan 1). Printed by OpenJDK 21 (`tests/unit/fixtures/wall-controller/java-output.txt`, "throws Java's NullPointerException for a
  null property").
- Before: the property went to `PropertyChangeSupport`, which registers or removes a listener for no name and throws nothing.
- After: a `TypeError` of Java's message when the property is null (ruling V1-T6-R1/R1b: a null access of the core is a `TypeError`, the instance's own Property class named), before the support is called.
  Item 38 for `WallController`.
- Reach: `JSViewFactory`'s wall view and `PlanController` register their listeners with a property constant; a null one is a bug of the caller that Java reports at once.
- Proof: "throws Java's NullPointerException for a null property" (`WallController.test.mjs`), red before the fix; each of the two checks removed turns it red.

### WallController compared a null pattern where Java throws (2026-12-03, viewcontroller wave, plan 2, Task 6; defect 387)

- Java: `updateProperties` takes the pattern of the first wall, or the preferences' wall pattern when it has none, and calls `pattern.equals(otherPattern)` for each other wall (`WallController.java:595-609`):
  with no pattern anywhere (`UserPreferences.getWallPattern()` null, a preferences object whose pattern was never set) and two walls selected, `pattern` is null and the call throws
  `NullPointerException: Cannot invoke "com.eteks.sweethome3d.model.TextureImage.equals(Object)" because "pattern" is null`; one wall, or a first wall that has a pattern, does not reach it. Printed by
  OpenJDK 21 (`tests/unit/fixtures/wall-controller/java-output.txt`, "cannot compare the patterns when the preferences have none").
- Before: JSweet's helper `o1 && o1.equals ? o1.equals(o2) : o1 === o2` took `null === null` and went on with a pattern of null: no exception, and the controller of the two walls was made.
- After: the `TypeError` of Java's message where the call is, before the comparison.
- Reach: the wall dialog on two walls without a pattern when the preferences have none (`DefaultUserPreferences` always sets one: an application's own `UserPreferences` subclass may not).
- Proof: "cannot compare the patterns when the preferences have none" (`WallController.test.mjs`), red before the fix (the `X` line missing); with the check removed it is red again.

### WallController's end point setters skipped the body Java always runs for a fresh box (2026-12-03, viewcontroller wave, plan 2, Task 6; defect 384)

- Java: `setLength(Float, true)` and `setDistanceToEndPoint(Float, true)` move the end point with `setXEnd((float)(xStart + length * Math.cos(wallAngle)))` and `setYEnd((float)(yStart - length * Math.sin(wallAngle)))`
  (`WallController.java:850-851`, `:903-904`): each is a new `Float`, so `setXEnd` and `setYEnd` (`:761-789`) always run their body, whose end is `updateLength()` and
  `updateDistanceToEndPoint()`: the length and the distance are derived from the coordinates again, as in defect 380 (`DimensionLineController`). Printed by OpenJDK 21
  (`tests/unit/fixtures/wall-controller/java-output.txt`, "run the body of the end point setters"): the wall (1e7, 1e7)-(1e7 + 3, 1e7 + 4), whose end point a float cannot tell from the one a distance of 5.0000005
  gives, fires `DISTANCE_TO_END_POINT 5.0 -> 5.0000005` and then `5.0000005 -> 5.0`; a length of 5.0000005 fires `LENGTH 5.0 -> 5.0000005` and `5.0000005 -> 5.0`; `-0` after `0` fires both ways.
- Before: `setXEnd` and `setYEnd` compared values and skipped the body when the coordinate kept its value, so the distance and the length stayed as typed (`dist=5.0000005`, `len=5.0000005`) and the second event
  of each pair was missing. (The first draft of ruling V2-T6-2 would have called it a cost: the review's probe of defect 380 showed events and values.)
- After: a `fresh` parameter (false by default) of `setXEnd` and `setYEnd`, true for the four calls of `setLength` and `setDistanceToEndPoint`: it skips the equality test only. No null is ever fresh here (a computed
  number), so the test is `fresh || !Object.is(...)` (`DimensionLineController` guards it with `value != null`, as its counterpart calls hand nulls). A call from outside keeps the value reading of ruling V1-T6-1.
  The calls of `updateLength` and `updateDistanceToEndPoint` hand fresh boxes too (`wall.getLength()`, `(float)Point2D.distance(...)`), but the setters they call (`updateEndPoint` false) only store and fire, which
  `java.beans` filters by `equals`: no value or event differs, so nothing is forced there.
- Proof: "setLength(Float) and setDistanceToEndPoint(Float) run the body of the end point setters, which Java hands fresh boxes" (`WallController.test.mjs`), red before the fix; it is red with `fresh` removed
  from both calls of either method, or from both setters. The `Object.is` of `setLength` and of `setDistanceToEndPoint` (defect 381) has its `-0` witness here: red with either put back to `!==`.

### WallController took the wall's angle from double differences (2026-12-03, viewcontroller wave, plan 2, Task 6; defect 385)

- Java: `setLength` and `setDistanceToEndPoint` compute `Math.atan2(yStart - yEnd, xEnd - xStart)` (`WallController.java:849`, `:902`) from `Float` operands: unboxed, `yStart - yEnd` and `xEnd - xStart` are
  float subtractions (each rounded to a float), and only then widened for `atan2`. The end point is `(float)(xStart + length * Math.cos(wallAngle))` and `(float)(yStart - length * Math.sin(wallAngle))`: the sums and
  products are double (a `Float` times a `double`), the casts round, which the Float setters now do (defect 381). Printed by OpenJDK 21 (`tests/unit/fixtures/wall-controller/java-output.txt`, "take the angle from the
  float differences of the points"): the wall (-266.23798, -291.0516)-(287.57352, 371.30643) given a distance of 421.99374 ends at (4.4481, 32.688675), the double differences give (4.4480915, 32.688683); two
  more walls whose end point moves with the rounding of the abscissa difference alone (length 112.65064) and of the ordinate difference alone (distance 458.94147).
- Before: `Math.atan2(yStart - yEnd, xEnd - xStart)` on doubles (the operands are floats, but their difference was not rounded), so the end point could differ in the last bits of one coordinate or both.
- After: `Math.atan2(Math.fround(yStart - yEnd), Math.fround(xEnd - xStart))` at both sites (the same repair as defect 377's differences before `atan2` in `DimensionLineController`). The witnesses were searched in the core
  (random floats whose end point changes with the rounding of one operand, millions tried) and printed by OpenJDK 21; the search is a scratch tool.
- Proof: "take the angle from the float differences of the points" (`WallController.test.mjs`), red before the fix; red with either site, or either operand, put back to the double difference.
- Not a defect, found by a 60 000-run differential (random walls and setters, core against the bb90e71 controller): `Math.cos` and `Math.sin` of the core (V8) and of Java differ in the last bit near multiples of pi/2, so
  an end point of about 1e-16 can take another sign (100 runs in 60 000, always `X_END` of a few 1e-16 or 1e-30): ruling V2-CTRL-1 (no strict-trig bridge in plan 2).

### WallController.modifyWalls kept the radians of the arc extent as a double (2026-12-03, viewcontroller wave, plan 2, Task 6; defect 386)

- Java: `modifyWalls` converts the edited arc extent with `arcExtent = (float)Math.toRadians(arcExtent)` (`WallController.java:1332`), and `doModifyWalls` sets the wall's arc extent to null when `arcExtent.floatValue() == 0`
  (`:1699-1700`). An arc extent of `9.8E-45` degrees (a float, the smallest denormals) is `1.7E-46` radians, which the cast rounds to `0.0f`: the wall is made straight (`setArcExtent(null)`, no event). Printed by
  OpenJDK 21 (`tests/unit/fixtures/wall-controller/java-output.txt`, "makes a wall straight when its arc extent in degrees is a float zero in radians"): `modify` fires nothing for a wall without an arc.
- Before: the radians stayed a double (`1.7E-46`, not zero): `wall.setArcExtent(1.7E-46)`, which `Wall` rounds to `0.0`, so the wall got `ARC_EXTENT null -> 0.0` and an arc of `0.0` where Java leaves none
  (and the undo of that edit restores `null`, the redo gives `0.0` again).
- After: `Math.fround` of the radians, in `modifyWalls` (the only place where a double result reaches a comparison). The other `(float)` casts of the conversions (`updateLength` and `getArcLength` give the radians to
  `Wall.setArcExtent`, which rounds them; `updateProperties` gives the degrees to `setArcExtentInDegrees`, defect 381) have no witness and are written with their cast at the stage-2 commit. Item 6's four arrows of this
  file have none either: ruling V2-T6-1.
- Proof: "makes a wall straight when its arc extent in degrees is a float zero in radians" (`WallController.test.mjs`), red before the fix (`M a ARC_EXTENT null 0.0` and `arc=0.0` against `arc=null`, and the redo
  after 45 degrees), also red with the `Math.fround` removed.

### WallController, the rest of Task 6 (2026-12-03, viewcontroller wave, plan 2)

- The controller matches OpenJDK 21 line by line (`tests/unit/fixtures/wall-controller/java-output.txt`, `scenarios.txt`: the states of selections that share or differ, the setters with the values Java passes, the
  sides' paints, the baseboard controllers, shapes and heights, the end point chain, the arc extent, modify with undo and redo and the walls' own events, the walls joined at either end, the lengths typed in inches, the null
  property and the null pattern) apart from defects 381-387, the libm last bit of ruling V2-T6-6 and the carried items 43 and 47 of `docs/REFACTOR.md`. Rulings V2-T6-1 to V2-T6-7 and V2-T6-N are there, "Rulings of
  viewcontroller plan 2, Task 6". Item 38 closes for the class (defect 383); item 6 for its four arrows has no defect number (V2-T6-1).
- Wrong on one point: the messages of 440a80c and 9f4000e (and the first draft of V2-T6-3 and V2-T6-4) say the application's `DefaultPatternTexture` has no `equals`; it has one (`UserPreferences.js:1282`, equal by name, as `io/DefaultPatternTexture.java` at bb90e71), as `HomeTexture` and `CatalogTexture` do. The `pat:` scenario is a synthetic `TextureImage` without `equals`, which Java compares by identity; the code is right, the stated reason was not.
- Counts the commit messages gave approximately: the first test commit's message says "the states of 35 selections" where it means 35 scenarios; the stage-2 commit's `--allow-drop` breakdown (lines 1972 -> 1868,
  branches 475 -> 465) was written from the construct list and not from a count: the totals and the 88 guards are right, and, measured by comparing the two runs' statement maps, of the 149 statements that went 88 are the
  guards, 27 the bare field declarations (all 27 come back with their initializer, not 23 of 28), 12 the lines of the two anonymous listener classes and 22 the lines of the other JSweet idioms and the lines around them, and
  of the 45 new ones 27 are those declarations and 18 the arrows, `patternEquals` and the loop. The coverage report counts the lines of the file (1868 of 1868 is the file's own line count), so the stage-3 drop
  (1868 -> 1713) is the shorter file.

### RoomController ignored a null property in add and removePropertyChangeListener (2026-12-03, viewcontroller wave, plan 2, Task 7; defect 388)

- Java: `addPropertyChangeListener(Property, PropertyChangeListener)` and `removePropertyChangeListener` (`RoomController.java:205-214`) call `property.name()` first, so a null property throws
  `NullPointerException: Cannot invoke "com.eteks.sweethome3d.viewcontroller.RoomController$Property.name()" because "property" is null` (OpenJDK 21, helpful messages, the class compiled with `-g`), as
  `WallController`'s (defect 383) and the other controllers' do. Printed by OpenJDK 21 (`tests/unit/fixtures/room-controller/java-output.txt`, "refuse a null property").
- Before: the property went to `PropertyChangeSupport`, which registers or removes a listener for no name and throws nothing.
- After: a `TypeError` of Java's message when the property is null (ruling V1-T6-R1/R1b: a null access of the core is a `TypeError`, the instance's own Property class named), before the support is called.
  Item 38 for `RoomController`.
- Reach: `JSViewFactory`'s room view and `PlanController` register their listeners with a property constant; a null one is a bug of the caller that Java reports at once.
- Proof: "refuse a null property" (`RoomController.test.mjs`), red before the fix (the four X lines missing); each of the two checks disabled turns it red.

### RoomController compared the rooms' and wall sides' values with `===` where Java calls `Float.equals` (2026-12-03, viewcontroller wave, plan 2, Task 7; defect 389)

- Java: `updateProperties` (`RoomController.java:330-338, 394-402, 493-512, 526-562`) keeps the first room's floor and ceiling shininess, the first wall side's shininess and the first baseboard's thickness and
  height as boxed `Float`s and asks `Float.equals(other)` of every other value, which compares the bits: two `NaN` are equal, `0` and `-0` are different. Printed by OpenJDK 21
  (`tests/unit/fixtures/room-controller/java-output.txt`): rooms whose floor shininess is `NaN` keep it, rooms with `0` and `-0` ceiling shininess leave it empty, wall sides with `NaN` or `0` / `-0` shininess
  or baseboard thickness and height likewise.
- Before: `===`, the other way round on `NaN` (never equal) and on `0` / `-0` (equal): the dialog showed `null` for the `NaN` it should show and a value for the `0` / `-0` it should leave empty.
- After: `Object.is` at the five sites, as `WallController` (defect 382). The names and colours stay `===` (`String.equals` and `Integer.equals` agree with it).
- Reach: a room or a wall with a `NaN` or `-0` value cannot be made through the dialogs (they round and the model's setters keep `-0` only for the floats), but the XML reader and the scripts can.
- Proof: "compares the shininess of rooms as Float.equals does", "compares the shininess of the wall sides ...", "compares the baseboard thickness and height of the wall sides ..." (`RoomController.test.mjs`),
  red before the fix; each of the five sites put back to `===` turns one of them red.

### RoomController's Float setters held doubles and compared by value (2026-12-03, viewcontroller wave, plan 2, Task 7; defect 390)

- Java: `setFloorShininess`, `setCeilingShininess` and `setWallSidesShininess(Float)` (`RoomController.java:878-894, 952-968, 1062-1078`) keep the `Float` they are given and fire its old and new value. A caller
  that has a double has to cast it, so what the controller holds, fires and hands to `modifyRooms` is a float (`(float) 0.1` prints `0.1`), and the held box differs from a fresh `-0` as `Float.equals` does
  (`0` then `-0` fires, a second `-0` does not). Printed by OpenJDK 21 (`tests/unit/fixtures/room-controller/java-output.txt`, "hold the floats they are given", "gives the models the floats the controller holds").
- Before: the double itself (`double(0.1)`), compared with `!==` (so `0` and `-0` were the same value, and `NaN` never equal to itself, which fired `NaN` to `NaN`).
- After: `Math.fround` for a non-null value, then `Object.is` (defect 381's shape). The setters' callers inside the controller (`updateProperties` passes the float of a getter, a fresh box in Java) compare equal
  floats by value as `PropertyChangeSupport` does, so no `fresh` parameter is needed (see ruling V2-T7-3).
- Reach: `JSViewFactory`'s room view passes the shininess it reads from its slider, a double.
- Proof: "hold the floats they are given" and "gives the models the floats the controller holds" (`RoomController.test.mjs`), red before the fix; each of the three `Math.fround` and each of the three `Object.is`
  removed turns one of them red.

### RoomController computed the height at the split point in doubles (2026-12-03, viewcontroller wave, plan 2, Task 7; defect 391)

- Java: `splitWalls` (`RoomController.java:1254-1260`) gives the two halves of a sloping wall `wall.getHeight() + (wall.getHeightAtEnd() - wall.getHeight()) * (float)Point2D.distance(...) / wall.getLength()`,
  all `float`: the difference, the product and the quotient are each rounded to a float, and the distance is cast to one. Printed by OpenJDK 21: a wall of heights 100 and 245.2 split at 60 of its 300 gives
  `129.04001` at the split point, and the core gave `129.04`.
- Before: the whole expression in doubles, the model's setters rounding the result once.
- After: `Math.fround` at the difference, the distance, the product, the quotient and the sum (the last equals the model's own rounding, so it shows nowhere). Witnesses printed by OpenJDK 21, one per operand:
  heights 100 and 245.2 split at 60 (the product and the quotient); heights 0.3 and 150.37 split at 37.3 (the difference, which a float cannot hold); a wall from (0, 0) to (300, 100) of heights 100.3 and 156.44
  split at x = 31.3 (a distance that is not a float).
- Reach: `RoomController.modifyRooms` with `splitSurroundingWalls` on, for a sloping wall.
- Proof: the three sections "splits a sloping wall ... in floats / of very different heights in floats / at a distance that is not a float" (`RoomController.test.mjs`), red before the fix; each of the four
  inner `Math.fround` removed turns one or two of them red.

### RoomController computed the areas of the wall side rule in doubles (2026-12-03, viewcontroller wave, plan 2, Task 7; defect 392)

- Java: `isRoomItersectingWallSide` (`RoomController.java:674-689`) takes a wall side for the room when its common area with the room is above `0.02f` of the side's own area; `getSurface` and
  `getSignedSurface` (`:745-784`) add the products of float coordinates in `float` variables (`float area`, `float surface`, `area += a * b`: each product and each sum rounded to a float), the path points
  being the `float[]` that `PathIterator.currentSegment` fills. Printed by OpenJDK 21: a room whose edge is at 1005.959716796875, over a wall from (1000, 1000) to (1413.69995, 1000) of thickness 10, shares
  just over the 2 % of the wall side's area with it (the side is edited, `ed=1111111111111111`); the core's doubles found it just under (`ed=1111111111100000`). Likewise a room whose edge is at the float of 5.96
  over a wall of 1234.567.
- Before: doubles all through, and `* 0.02` (a double).
- After: `Math.fround` at each product and each sum of `getSignedSurface`, at the sum of `getSurface`, at the two coordinates of each path point and at `0.02f` and its product with the side's area. A sweep
  of 44 005 rooms whose edge sits within 2 000 to 6 000 floats of the 2 % limit (five wall geometries, each room played by OpenJDK 21 and by the core) differs for none after the fix; before it, 1 to 12
  rooms differ in four of the geometries (none in the fifth, a wall of 300). Of the added roundings only the products and the first sum of the loop change any answer in that sweep; the other sums, the closing terms, the points, `0.02f`, the halving
  (exact) and the sum over polygons (a single one here) have no witness and are applied for Java's arithmetic all the same.
- Reach: every room dialog (`updateProperties`, `modifyRooms`) decides with this rule which wall sides it edits.
- Proof: the two sections "takes a wall side for the room when it shares 2 % ... computed in floats" and "... when the sums of its area are rounded to floats" (`RoomController.test.mjs`), red before the fix;
  the products and the first sum removed turn one of them red each.

### RoomController took a missing wall height as 0 where Java throws (2026-12-03, viewcontroller wave, plan 2, Task 7; defect 393)

- Java: `Wall.getHeight()` returns a `Float`, null for a wall that has none, and `updateProperties` (`RoomController.java:563-573`, the maximum height of the wall sides, the `float maxBaseboardHeight` and its loop) and
  `splitWalls` (`:1254-1260`, the height at the split point) unbox it in arithmetic: a wall with no height throws `NullPointerException: Cannot invoke "java.lang.Float.floatValue()" because the return value of
  "com.eteks.sweethome3d.model.Wall.getHeight()" is null`, from the constructor of the controller (the dialog does not open) or from `modifyRooms`, after the walls it had already re-joined were changed (the neighbours
  of the wall keep the new halves: printed by OpenJDK 21, "lost its height after the dialog opened"). `Wall.isTrapezoidal()` is false for a missing height, so its `Math.max` branch never unboxes a null.
- Before: JavaScript's `null + x` and `Math.max(null, x)` take null as `0`: the controller opened with a maximum baseboard height of 0 (or of the other walls'), and a split wall got a height at the split point of
  `0 + ...`.
- After: `RoomController.heightOf(wall)` throws a `TypeError` of Java's message for a null height at the three sites (ruling V1-T6-R1: a null access of the core is a `TypeError` of Java's text), at the same
  point of the statement, so the side effects before it are Java's.
- Reach: a home whose walls have no height (a new wall takes the home's default height, but the XML reader and scripts can leave it null).
- Proof: "cannot take the height of a wall that has none" (four cases: the first wall, a later one, each also with a height at its end) and "cannot split a wall that lost its height after the dialog opened"
  (`RoomController.test.mjs`), red before the fix; each of the three sites put back turns one of them red.

### RoomController.isPropertyEditable answered true for a null property (2026-12-03, viewcontroller wave, plan 2, Task 7; defect 394)

- Java: `isPropertyEditable(Property)` (`RoomController.java:222-235`) is a `switch` on the property, which calls `property.ordinal()` first, so a null property throws
  `NullPointerException: Cannot invoke "com.eteks.sweethome3d.viewcontroller.RoomController$Property.ordinal()" because "property" is null` (OpenJDK 21, the class compiled with `-g`).
- Before: the `switch` of the converted code took its `default` and answered `true`.
- After: a `TypeError` of Java's message when the property is null (ruling V1-T6-R1: a null access of the core is a `TypeError` of Java's text), before the `switch`.
- Reach: the room view asks the controller for the editability of each of its properties; a null one is a bug of the caller that Java reports at once.
- Proof: "isPropertyEditable refuses a null property" (`RoomController.test.mjs`), red before the fix; the check removed turns it red.

### RoomController.computeIntersection subtracted in doubles where Java subtracts floats (2026-12-03, viewcontroller wave, plan 2, final review fix wave; defect 395)

- Java: `computeIntersection(float xPoint1, ..., float yPoint4)` (`RoomController.java:1330-1345`) tests `Math.abs(xPoint1 - point [0]) > 1E-4` (and the three siblings, `:1334-1337`) with `float` operands: the difference is a float, widened
  to double only for the comparison.
- Before: the core subtracted the doubles, so a difference that is a little over `1E-4` in doubles and exactly `1E-4` or less after the float rounding passed the test. `PlanController.computeIntersection` gives the exact point `(xPoint3, yPoint2)` for a horizontal
  segment against a vertical one, and with `xPoint1 = 9.9999997E-5f` and `xPoint3 = -3.0820956E-12f` Java's difference is `1.0E-4f` (not above `1E-4`), the core's `1.0000000055588308e-4` (above).
- After: each difference is `Math.fround(a - b)` before `Math.abs` and the comparison.
- Reach: `splitWalls` (`modifyRooms` with the dialog's split option) on a wall that starts 1E-4 from a wall thinner than 2E-4 crossing it: Java does not split the first, the core did. Degenerate (sub-micron walls), found by the final review of plan 2.
- Proof: the scenario "splits no wall at a point 1E-4 from its end when the float difference is under it" (`tests/unit/fixtures/room-controller/scenarios.txt`, printed by OpenJDK 21 into `java-output.txt`, compared line by line by `RoomController.test.mjs`), red before the fix (the core
  split wall `a` into two); each of the four `Math.fround` is the Java's arithmetic, the one witnessed is the first (`xPoint1`).

### UserPreferencesController.setAutoSaveDelayForRecovery fired the old delay unrounded (2026-12-03, viewcontroller wave, plan 2, final review fix wave; defect 396)

- Java: `setAutoSaveDelayForRecovery(int)` (`UserPreferencesController.java:601-608`) stores the old value in a `float` (`float oldAutoSaveDelayForRecovery = this.autoSaveDelayForRecovery`, `:603`) and fires it with the new int, so a listener
  receives a `Float`: the old delay 2147483647 reaches it as `2.1474836E9` (the fixture `level-preferences-controllers/java-output.txt`, `E AUTO_SAVE_DELAY_FOR_RECOVERY 2.1474836E9 0`, printed by OpenJDK 21).
- Before: the core fired `2147483647`. The test hid it: its listener printed the old value as `Float.toString(Math.fround(v))`, doing the rounding the core did not (found by the final review; ruling V2-T4-2 had said "nothing was changed ... Cost: none").
- After: the core fires `Math.fround(old)`; the test prints the raw value (`<n> (not a float)` when it is not a float), so an unrounded value can no longer equal the fixture's line.
- Left: the corner where the rounded old value equals the new int, which Java fires and the core's `PropertyChangeSupport` drops (ruling V2-FR-1, `docs/REFACTOR.md`).
- Proof: "UserPreferencesController's setters fire Java's events, the currency taking the tax off, ..." (`UserPreferencesController.test.mjs`), red before the fix (`2147483647 (not a float)` against `2.1474836E9`); the `Math.fround` removed turns it red.

### RoomController, the rest of Task 7 (2026-12-03, viewcontroller wave, plan 2)

- The controller matches OpenJDK 21 line by line (`tests/unit/fixtures/room-controller/java-output.txt`, `scenarios.txt`: the states of selections of rooms that share or differ, the wall sides of rings drawn either way and
  partly either way, the levels, the baseboards, the setters and their events, the texture controllers, `isPropertyEditable`, `modifyRooms` with each paint and baseboard case, undo and redo with the rooms' and walls' own
  events, `splitSurroundingWalls` on crossing, joined, sloping, round, levelled and doubly split walls, the baseboard lengths typed in inches, the null property) apart from defects 388-395 (395 found by the final review) and item 48 of
  `docs/REFACTOR.md` (`PlanController.computeIntersection`, plan 4: the coordinates of a split wall in 65 of 2 100 random scenarios). Rulings V2-T7-1 to V2-T7-7 and V2-T7-N are there, "Rulings of viewcontroller plan
  2, Task 7". Item 38 closes for the class (defect 388); item 6 does not apply (V2-T7-2).
- Counts the stage-2 commit's message gave approximately (commits are never amended): it says the `--allow-drop` breakdown was "measured by comparing the statement, branch and function maps" and its detail is partly
  wrong. Measured again on the two versions (`0fce6b6^` and `0fce6b6`, the lines of the file: 2 010 -> 1 884, the record's 2 008 -> 1 884): of the 161 lines that went 89 are the guards, 22 the bare field declarations (all 22
  come back with their initializer), 21 the lines of the three anonymous listener classes, 8 those of the helper arrows and 20 blank or closing-brace lines of the removed blocks (1 other), and of the 35 new ones 22 are those
  declarations, 3 the arrows and 10 the Map, the `indexOf` and `splice` and the `slice`. The message's "18 statements of the listener classes, 6 of the helper arrows" are those two counts as the statement map has them
  (the two lines the record leaves out are in them); for the branches, the same comparison, made on the c8 branch map of the room test file alone (483 -> 448 branches; the record's run of every suite has 484 -> 449, and both lose 43 and gain 8), gives among the
  43 that went: 20 of the three `HashMap` helper arrows (each arrow, its `entries = []`, its `if`, its two operands and its result: containsKey 7, put 6, get 7), 4 of the arraycopy helper, 5 of the two `List.remove` helpers, 9 of
  the three listener classes (each: its `export class` line, its constructor and its `propertyChange`), 2 of the array lambda, 2 of the `do` loop's two branches and 1 of the conditional `wallSidePoints.length`, and 8 new
  (three `() => this`, the two halves `(wallPoints.length / 2|0)` and the conditional, the `{{ }}` block and the loop's closing test). Of the message's "the Map's 14, the arraycopy's 5, the remove helpers' 4, the classes' 6": the classes' 6
  is right (their constructors and methods, without the three `export class` lines), and the others are not (20, 4 and 5). This paragraph's first count (17, 5, 7, 9 and 2, which sum to 40 of the 43) had missed three
  of the Map helper's. The totals (lines 2 008 -> 1 884, branches 470 of 484 -> 447 of 449, functions 80 of 82 -> 74 of 74) were read from the record and are right. The coverage
  report counts the lines of the file, so the stage-3 drop (1 884 -> 1 809) is the shorter file, with 5 more functions (the four `WallSide` getters and `maxHeightOf`).
- Wrong on one point: the stage-3 commit message 9a0acc4 (and the comment it describes, and the first report) say the one non-null assertion is Java's `HashMap.get` of a key that is in the map. It is not: `existingWalls` is
  filled once, from the wall sides at the first split, so a half made by an earlier split and split again is no key and `existingWalls.get(wall)` is null (`RoomController.java:1229`); only a wall of the home (`:1276`) was a key
  from the start. The fix round types the value `ModifiedWall | undefined` and asserts it where it is used, inside the `contains(splitWall)` branch.
- Dead JSweet idioms removed at stage 2 (U-1), each with why no Java-legal call reached it: the `HashMap` helper arrows (`containsKey`, `put` and `get` over an `entries` list: a wall is never a null key and `Wall`
  has no `equals`, `getKey` and `getValue` are never called) and the `System.arraycopy` helper's overlapping-copy side (a copy of one array onto itself) and `List.remove`'s not-found side (the split wall side is always in its
  list); each is what Java does in `Map`, `slice` and `indexOf` / `splice`.
- Why the extra roundings of defect 392 that no witness shows are there: Java's `float` variables round at each store, and a rounding that a sweep of 44 005 rooms does not turn red is still the arithmetic of the Java
  (the second sum of the loop, the closing terms, the points of `currentSegment`, `0.02f`, the halving, the sum over polygons).

### Transformation held the doubles of its matrix (2026-12-03, viewcontroller wave, plan 3, Task 3; defect 397)

- Java: `private final float [][] matrix` (`Transformation.java:34`); `Transformation(String, float [][])` (`:40-43`) stores the array it is given
  (no copy); `equals` compares the cells with `!=` (`:76`) and `hashCode` hashes their float bits through `Arrays.deepHashCode` (`:93`).
- Before: `new Transformation("Move", [[0.3, ...]])` held `0.3` (Java's float `0.30000001192092896`), so a transformation built from doubles
  (`HomeFurnitureController`'s preset matrices, the page's `ModelPreviewComponent.js` from three.js) and the one of its floats were unequal
  with different hash codes, where Java has one.
- After: the constructor keeps the caller's array when every value already is a float (Java's stored reference, so a later change of the
  array shows, as in Java), and otherwise holds a copy with each non-null row rounded by `Float.toFloatArray` (ruling V1-T7-1). A null
  matrix and a null row stay null, as before (the other methods throw where Java's does).
- Proof: "the matrix is the floats of the doubles given, and a matrix of floats is kept as given (TR:34-43, defect 397)"
  (`Transformation.test.mjs`), red before the fix.

### HomeShelfUnit.setShelfElevations held and fired the doubles it was given (2026-12-03, viewcontroller wave, plan 3, Task 3; defect 398)

- Java: `setShelfElevations(float [] shelfElevations)` (`HomeShelfUnit.java:99-109`) compares with `Arrays.equals` (`:100`), stores a clone
  (`:104-106`) and fires the array it was given (`:107`); a Java `float []` holds floats.
- Before: `setShelfElevations([0.3, 94.4])` stored `0.3` and `94.4` and fired them, where Java's floats are `0.30000001192092896` and
  `94.4000015258789`; a later call with the same doubles fired again where the float twin does not.
- After: a non-null array goes through `Float.toFloatArray` first (ruling V1-T7-1): the caller's array when it holds only floats, else a
  rounded copy; the clone, the comparison and the event use it. A null array keeps its two `NullPointerException` throws (`:101`, `:104`).
  The constructor's `shelfUnit.getShelfElevations()` (`:81`) takes no parameter and is unchanged.
- Proof: "setShelfElevations takes the floats of the doubles given: it stores, fires and compares them (HS:99-109, defect 398)"
  (`HomeShelfUnit.test.mjs`), red before the fix.

### HomePieceOfFurniture.setModelRotation held and fired the doubles it was given (2026-12-03, viewcontroller wave, plan 3, Task 3; defect 399)

- Java: `setModelRotation(float [][] modelRotation)` (`HomePieceOfFurniture.java:1460-1466`) compares with `Arrays.deepEquals` (`:1461`), stores a
  deep clone (`:1463`) and fires the array it was given (`:1464`); a Java `float [][]` holds floats.
- Before: `setModelRotation([[0.3, ...]])` stored `0.3` and fired it, where Java's float is `0.30000001192092896`; the same doubles given again
  fired again where the float twin does not.
- After: `Float.toFloatArray2D` first (ruling V1-T7-1): the caller's array when it holds only floats, else a rounded copy; the deep clone, the
  comparison and the event use it. The constructor's `piece.getModelRotation()` (`:428`) takes no parameter.
- Proof: "setModelRotation takes the floats of the doubles given: it stores, fires and compares them (HPF:1460-1466, defect 399)"
  (`HomePieceOfFurniture.test.mjs`), red before the fix.
- Note: `Float.toFloatArray2D(null)` throws a `TypeError` where Java throws its `NullPointerException` at `deepClone(null)` after the same no-change check; the outcome is
  the same (a throw, no state change), and the parameter is not null in any Java-legal call.

### HomeTexture held the doubles of its offsets, angle and scale (2026-12-03, viewcontroller wave, plan 3, Task 3; defect 400)

- Java: `private final float xOffset, yOffset, angle` and `private float scale` (`HomeTexture.java:39-42`); the five constructors take `float angle`
  (`:60`, `:73`), `float scale` (`:85`) and `float xOffset, yOffset, angle, scale` (`:99`, `:114`) and store them (`:120-123`); `equals` compares them
  with `==` (`:255-265`) and `hashCode` hashes their bits (`:278-283`).
- Before: `new HomeTexture(texture, 0.3, 94.4, 1 / 3, 1e-7, true)` held the doubles, so it was unequal to the texture of its floats, with another hash
  code, where Java has one texture.
- After: `Math.fround` where the shared shape assigns the four fields, so every constructor shape rounds. The width and height come from
  `texture.getWidth()` and `getHeight()` (`:118-119`), which are Java floats already and are not rounded again.
- Reach: the page's texture components, and `HomeTexture` built by the wall, room and furniture controllers from what the page gives.
- Proof: "every constructor takes the floats of the doubles given as offsets, angle and scale (HT:60-114, defect 400)" (`HomeTexture.test.mjs`),
  red before the fix.

### HomeMaterial held the double given as its shininess (2026-12-03, viewcontroller wave, plan 3, Task 3; defect 401)

- Java: `private final Float shininess` (`HomeMaterial.java:36`); both constructors take a `Float shininess` (`:42`, `:50`) and store it (`:55`);
  `equals` compares it with `Float.equals` (`:121-122`) and `hashCode` adds `Float.hashCode` (`:146-147`). A `Float` holds a float or null.
- Before: `new HomeMaterial("Frame", 1, texture, 0.3).getShininess()` was `0.3` (Java's float `0.30000001192092896`), so the material was
  unequal to the one of the float, with another hash code.
- After: a private `floatOf` takes the `Math.fround` of a non-null shininess in both constructor shapes; null stays null.
- Reach: the page's materials component builds the materials with the shininess its slider gives (a double).
- Proof: "both constructors take the float of a double shininess (HM:42-56, defect 401)" (`HomeMaterial.test.mjs`), red before the fix.

### HomePrint held the doubles of its paper sizes, margins and plan scale (2026-12-03, viewcontroller wave, plan 3, Task 3; defect 402)

- Java: `private final float paperWidth, paperHeight, paperTopMargin, paperLeftMargin, paperBottomMargin, paperRightMargin` and
  `private final Float planScale` (`HomePrint.java:38-43`, `:49`); both constructors take them as `float` (`:57-62`, `:78-83`) and `Float planScale`
  (`:66`, `:88`) and store them (`:92-97`, `:104`).
- Before: `new HomePrint(PORTRAIT, 0.3, 94.4, ..., 0.7, ...)` held the doubles, where Java's floats are `0.30000001192092896` and `94.4000015258789`;
  `getPlanScale()` answered `0.7` for Java's `0.699999988079071`.
- After: `Math.fround` where the shared shape assigns the six paper values, and on a non-null plan scale; null stays null.
- Reach: the page's page-setup view builds a `HomePrint` from the paper it reads (doubles), `PageSetupController` passes it as given (plan 1) and
  `HomeController` (plan 3) hands it to the home.
- Proof: "both constructors take the floats of the doubles given as paper sizes, margins and plan scale (HP:56-104, defect 402)"
  (`HomePrint.test.mjs`), red before the fix.
- Correction: the commit message of this defect (7d319b4) gives the coverage record's counts of `HomePrint.ts` from before the fix (181 lines,
  23 of 24 branches); the record after it, which the commit holds, is 183 lines of 183, 25 of 26 branches, 15 of 15 functions.

### BackgroundImage held the doubles of its distance, points and origin (2026-12-03, viewcontroller wave, plan 3, Task 3; defect 403, item 31)

- Java: seven `private final float` fields (`BackgroundImage.java:33-39`); both constructors take them as `float` (`:45-48`, `:57-60`) and store them
  (`:62-68`).
- Before: `new BackgroundImage(c, 123.4, ...)` held `123.4`, Java's float `123.4000015258789`; item 31 listed it as carried (the wizard gives floats since
  defect 303, `HomeXMLHandler` reads floats).
- After: `Math.fround` where the shared constructor assigns the seven values. Left as it is: the static `getScale(float x5)` (`:135-140`) and the
  instance `getScale()` (`:123-127`) return the double quotient where Java casts it to a float (P3-C, `BackgroundImage.ts` TSDoc); no controller of plan 3
  calls it (only `Ground3D.js:120` and `PlanComponent.js:2035`, page code).
- Reach: `HomeController.ts:2038` (hide and show) copies the floats of the held image, `BackgroundImageWizardController.ts:100` builds it from the
  wizard's floats (defect 303) and `HomeXMLHandler.ts:764` reads floats: no caller of the editor passes a double today, so the rounding is at the
  model's entry for any other.
- Proof: "both constructors take the floats of the doubles given as distances, points and origin (BI:45-72, defect 403)"
  (`BackgroundImage.test.mjs`), red before the fix.

### LightSource held the doubles of its position and diameter (2026-12-03, viewcontroller wave, plan 3, Task 3; defect 404, item 37)

- Java: `private final float x, y, z` and `private final Float diameter` (`LightSource.java:31-35`); both constructors take `float x, y, z` (`:40`, `:48`)
  and `Float diameter` (`:48`) and store them (`:49-53`).
- Before: `new LightSource(0.3, 94.4, 1 / 3, color, 0.3)` held the doubles, where Java's floats are `0.30000001192092896` and `94.4000015258789`.
- After: `Math.fround` on `x`, `y`, `z` and on a non-null diameter, where the shared constructor assigns them. The `int color` is not a float
  parameter and is untouched.
- Reach: the catalogue reader builds the sources from double divisions (`DefaultFurnitureCatalog.js:557-565`, page code, item 39); `HomeXMLHandler.ts:749`
  reads floats; plan 3's controllers only read the lights of the pieces. Rounding at the model's entry is enough.
- Proof: "both constructors take the floats of the doubles given as position and diameter (LS:40-54, defect 404)" (`LightSource.test.mjs`),
  red before the fix.

### BoxBounds held the doubles of its corners (2026-12-03, viewcontroller wave, plan 3, Task 3; defect 405, item 37)

- Java: six `private final float` fields (`BoxBounds.java:32-37`); the constructor takes the six corners as `float` (`:42-43`) and stores them
  (`:44-49`); `equals` compares them with `==` (`:98-107`) and `hashCode` hashes their bits (`:115-122`).
- Before: `new BoxBounds(0.3, 94.4, ...)` held the doubles, so it was unequal to the bounds of its floats, with another hash code.
- After: `Math.fround` where the constructor assigns the six values.
- Reach: the catalogue reader builds the boxes from double divisions (`DefaultFurnitureCatalog.js:610-616`, page code, item 39); `HomeXMLHandler.ts:757`
  reads floats; `HomeShelfUnit.setShelfBoxes` (`HomeShelfUnit.java:123`) takes the boxes as given, as Java does.
- Proof: "the constructor takes the floats of the doubles given (BX:42-49, defect 405)" (`BoxBounds.test.mjs`), red before the fix.

### Home(float wallHeight) held the double it was given (2026-12-03, viewcontroller wave, plan 3, Task 3; defect 406, item 47)

- Java: `private final float wallHeight` (`Home.java:98`); `Home(float wallHeight)` (`:147-149`) delegates to the private `Home(List, float)` (`:159`),
  which stores it (`:162`); `getWallHeight()` returns it (`:1415`).
- Before: `new Home(262.3).getWallHeight()` was `262.3`, Java's float `262.29998779296875`; the new walls of that home (`:232`) and the dimension
  line controller's elevation and distance (item 47) read the double.
- After: `Math.fround` where the shared shape stores the height, so `Home(float)` and the core's own two-argument `Home(List, float)` both round.
  `Home(Home)` reads `home.getWallHeight()` (`:185`), a float already.
- Reach: `HomeController.java:2002` builds the home with `new Home(this.preferences.getNewWallHeight())`; `HomeController.ts:1642` does the same.
- Proof: "Home(float) and the home of a list and a wall height hold the float of the wall height (HJ:147-162, defect 406)" (`Home.test.mjs`),
  red before the fix.

### CatalogTexture held the doubles of its width and height (2026-12-03, viewcontroller wave, plan 3, Task 3 fix round 1; defect 407)

- Java: `private final float width, height` (`CatalogTexture.java:40-41`); the four constructors take `float width, float height` (`:64`, `:79`, `:93`, `:109`)
  and store them (`:115-116`).
- Before: `new CatalogTexture("n", image, 0.3, 94.4).getWidth()` was `0.3`, Java's float `0.30000001192092896`; a `HomeTexture` made from it copied the double
  (`HomeTexture.java:118-119`).
- After: `Math.fround` where the two shapes assign width and height.
- Reach: `HomeController.java:2380` (`getErrorTexture`, called from `replaceInvalidTextures`) builds `new HomeTexture(new CatalogTexture(texture.getName(), REPAIRED_IMAGE_CONTENT,
  texture.getWidth(), texture.getHeight()))` and `:2363` the `HomeMaterial` that holds it; the TS `HomeController` does not port that code yet (Task 7). The page's
  `DefaultTexturesCatalog.js` also builds catalogue textures from `parseFloat` doubles. The first review found the reach claim of V3-T3-2 false against the Java.
- Proof: "all four constructors take the floats of the doubles given as width and height (CT:64-119, defect 407)" (`CatalogTexture.test.mjs`), red before the fix.

### HomeController3D's level listeners added elevations in doubles (2026-12-03, viewcontroller wave, plan 3, Task 4; defect 408)

- Java: the listener of the selected level's elevation (`HomeController3D.java:124-132`) sets the observer camera's height to
  `Math.max(getObserverCameraMinimumElevation(home), z + (Float)ev.getNewValue() - (Float)ev.getOldValue())` (`:128-129`), and the listener of the selection
  (`:137-154`) to `Math.max(..., z + (selectedLevel == null ? 0 : selectedLevel.getElevation()) - (oldSelectedLevel == null ? 0 : oldSelectedLevel.getElevation()))`
  (`:142-145`): `float` sums, each rounded to a float before the next operand.
- Before: the two sums in doubles, rounded once by `Camera.setZ` (an observer at 446.734 on a level raised from 276.4054 to 314.4: Java `484.72864`, the core `484.7286`).
- After: `Math.fround` at the first sum and at the difference (the outer one equals the camera's own rounding and shows nowhere). Witnesses printed by OpenJDK 21: a level of elevation 276.4054
  moved to 314.4 under an observer at 446.734 (the elevation listener), and levels 248.413 and 364.894 selected in turn under an observer at 818.8201 (the selection listener).
- Reach: the camera's height follows the selected level whenever the elevation of a level or the selected level changes in a home whose observer camera elevation is adjusted
  (the default).
- Proof: the sections "the observer camera elevation follows the elevation of the selected level, each sum rounded to a float" and "... follows the selected level, each sum rounded to a float"
  (`HomeController3D.test.mjs`, fixture `home-controller-3d`), red before the fix; removing the first `Math.fround` of either expression turns its section red.

### HomeController3D.storeCamera accepted a null name next to stored cameras (2026-12-03, viewcontroller wave, plan 3, Task 4; defect 409)

- Java: `storeCamera` (`HomeController3D.java:208-237`) tests `name.equals(storedCamera.getName())` for each stored camera (`:217`): a null name throws a `NullPointerException`
  (`Cannot invoke "String.equals(Object)" because "name" is null`, printed by OpenJDK 21) as soon as one camera is stored, and leaves the stored cameras as they were; with none stored the loop
  does not run and the camera is stored with a null name.
- Before: `name === storedCamera.getName()` compared without throwing, and the camera was stored (or replaced a stored camera that had no name).
- After: the loop throws the `TypeError` carrying that message when the name is null, before the comparison.
- Reach: the page's "Store point of view" dialog always passes a name; a script calling the controller does not have to.
- Proof: "storeCamera takes a null name only while no camera is stored" (`HomeController3D.test.mjs`), red before the fix.

### HomeController3D.deleteCameras did not throw for a null list or a list longer than the stored cameras (2026-12-03, viewcontroller wave, plan 3, Task 4; defect 410)

- Java: `deleteCameras` (`HomeController3D.java:259-269`) builds `new ArrayList<Camera>(homeStoredCameras.size() - cameras.size())` (`:262`): a null list throws a
  `NullPointerException` (`Cannot invoke "java.util.List.size()" because "cameras" is null`), and a list with more cameras than stored makes the capacity negative, which `ArrayList`
  refuses with `IllegalArgumentException: Illegal Capacity: -1` (both printed by OpenJDK 21); the stored cameras are left as they were.
- Before: the core filtered the stored cameras whatever the list's size (and failed on a null list only when a camera was stored).
- After: the null list throws the `TypeError` with that message and a longer list the `IllegalArgumentException` with `Illegal Capacity: <difference>`, before anything is built.
- Reach: the page's "Delete points of view" dialog passes the cameras it lists, which are all stored; a script may pass others.
- Proof: "deleteCameras with more cameras than stored fails as ArrayList's capacity does" and "deleteCameras of null fails" (`HomeController3D.test.mjs`), red before the fix.

### HomeController3D.TopCameraState computed the aerial view in doubles (2026-12-03, viewcontroller wave, plan 3, Task 4; defect 411)

- Java: the state keeps its bounds in `float []` (`HomeController3D.java:829-832`) and every method works in floats: the middle of the bounds `(lower + upper) / 2` (`:1023-1031`), the
  distance `(float)Math.sqrt(Math.pow(..., 2) + ...)` (`:1023-1031`), the extent and half diagonal `(float)Math.sqrt(w * w + d * d + h * h) / 2`, `* 1.05f` and `5 * min`
  (`:1233-1243`), `delta *= 5` (`:1245-1251`), `placeCameraAt(float ...)` with `3 * min`, `(float)(Math.sin(yaw) * d)` and `(float)Math.sin(pitch) * distance`
  (`:1253-1270`), `yaw + delta` (`:1272-1283`), `pitch + delta` clamped to `0` and `(float)Math.PI / 2` (`:1285-1303`), and the 1 m / 20 cm minimum of the bounds (`:1190-1207`);
  its commands take `float` parameters.
- Before: all of it in doubles, rounded once by the camera's setters (section "the top camera turns around an empty home, tilts and moves closer or away": the camera's x was `-49.833504`,
  Java `-49.833412`; section "the top camera pitch stays between 0 and 90 degrees", where the pitch is clamped to a double `PI / 2` where Java clamps to the float one: the camera's y was `50.0`,
  Java `49.99994`).
- After: `Math.fround` where Java holds a float: the commands' parameters (`delta`, `distanceToCenter` of `placeCameraAt`), the stores into the bounds (`updateAerialViewBounds`' `minZ` and `maxZ`, the
  1 m and 20 cm adjustments), the middle of the bounds (`aerialViewCenter`: the float sum, halved), the three extents, their squares and sums, the half diagonal, `1.05f`, `5 * min`, `3 * min`,
  the casts of the sines and cosines, and the sums of an angle and its delta. A float sum that the next operation or a camera setter rounds again has no `Math.fround` of its own, nor has a float
  halved (exact).
- Witnesses printed by OpenJDK 21: the 11 sections "the top state computes its camera in floats, witness 1 ... 11", picked from 12 500 random homes (large and small, with levels, with the aerial view
  centred on a selection) as a greedy cover of the mutants: removing any single `Math.fround` of the class (43 sites) turns at least one of the 26 hand-written sections or of these red
  (the hand-written sections alone left 48 of the first draft's 63 sites alive; the redundant ones were dropped, the others each got a witness).
- Reach: every top camera move of the 3D view (the mouse wheel and arrows, the aerial view's centring on a selection, every item added, moved or deleted).
- Proof: the sections above and the 26 hand-written ones that Java's floats made red (`HomeController3D.test.mjs`, fixture `home-controller-3d`), red before the fix.

### HomeController3D.ObserverCameraState moved its camera in doubles (2026-12-03, viewcontroller wave, plan 3, Task 4; defect 412)

- Java: the commands take `float delta` (`HomeController3D.java:1430-1493`); `moveCamera` sets `x - (float)Math.sin(yaw) * delta` and `y + (float)Math.cos(yaw) * delta` (`:1431-1436`) and
  `moveCameraSideways` `x - (float)Math.cos(yaw) * delta`, `y - (float)Math.sin(yaw) * delta` (`:1439-1444`): the sine is cast to a float and the product is a float product; `elevateCamera`,
  `rotateCameraYaw`, `rotateCameraPitch` and `modifyFieldOfView` add `delta` to a float.
- Before: the deltas were the doubles a caller gave and the products of unrounded sines (section "the observer camera moves, sideways and turns around in floats": a camera at yaw 0.3 moved by 0.1 and then by the double 0.3 ended at y `-2.9178655`, Java `-2.9178653`).
- After: `Math.fround` of each `delta` at entry (six methods), and of the sine or cosine and of the product in the two move methods. The sums with the camera's own value, the clamps and the
  `(float)Math.PI / 2` bounds are left as they were: a float sum that the camera's setter rounds again, a clamp whose bounds are floats (or whose rounded result is the same float), give Java's values
  (removing the first draft's rounds of the sums, the elevation, the pitch bounds and the field of view sum left every random home the same).
- Witnesses printed by OpenJDK 21: the 4 sections "the observer state computes its camera in floats, witness 1 ... 4", picked from 4000 random observers (all four units, levels, magnitudes of 1 to
  100) as a greedy cover of the mutants: removing any single `Math.fround` of the class (14 sites) turns at least one of them red; the section "the observer camera moves, sideways and turns around
  in floats" and "a camera stored, recalled and deleted fires the home's events in Java's order" (hand-written) were red too.
- Reach: the 3D view's navigation panel and the arrow keys move the observer camera through these commands.
- Proof: the six sections above (`HomeController3D.test.mjs`, fixture `home-controller-3d`), red before the fix.

### HomeController3D.EditingCameraState computed the drag of a 3D view in doubles (2026-12-03, viewcontroller wave, plan 3, Task 4; defect 413)

- Java: `pressMouse`, `releaseMouse` and `moveMouse` take `float` coordinates (`HomeController3D.java:567`, `:643`, `:692`) and compute in floats: the elevation of the pressed point and the
  two distances `(float)Math.sqrt(...)` of floats, then their quotient `distancesRatio` (`:609-620`), the angle `(float)Math.atan2(...)` of float differences (`:721-722`), the new angle, the
  indicator distance `(float)Point2D.distance(...)` and the deltas of the rotation (`:731-735`), of the elevation (`:738-739`) and of the move (`:741-742`), the points given to the plan controller
  `start + delta` (`:650-651`, `:744-745`) and the start point shifted by a delta of the touch (`:807-808`).
- Before: the coordinates were the doubles a caller gave and all of it was computed in doubles (the plan controller received `211.35768...` as a double where Java passes the float that
  every operation rounds).
- After: `Math.fround` of the coordinates at entry (the three mouse commands, as the pixel handed to the 3D view is their rounded value) and where Java holds a float: the elevation of the pressed
  point and its three differences, squares, sums and roots, both distances and their quotient, the angle, the new angle and its three operands, the indicator distance, the sums and differences of the
  deltas, the deltas of the move and the points given to the plan controller. A float halved is exact (`getHeightInPlan() / 2`) and has no round of its own.
- Witnesses printed by OpenJDK 21: the section "the mouse commands take floats ... a pixel of 100.4999999 is the float 100.5 and rounds up" (the coordinates of the three commands: the pixel handed
  to the view is 101 where the double rounds to 100) and the 13 sections "the editing state computes the drag of a 3D view in floats, witness 1 ... 13", picked from 1500 random drags (move, raise,
  turn, touch, one or two pieces) as a greedy cover of the mutants: removing any single `Math.fround` of the class (60 sites) turns at least one of them red. They compare the calls the 3D controller
  makes on the plan controller (the `PC` lines), not the furniture the plan controller then moves: the plan controller's own arithmetic is in doubles (plan 4's carry item, 10 of the first 200 random
  drags differ in the last bits of a moved coordinate or angle after a correct sequence of calls).
- Reach: the 3D view's mouse editing (drag, raise and turn a piece, with the mouse or a touch screen) when `isEditingIn3DViewEnabled`.
- Proof: the 14 sections above and the 14 hand-written ones that Java's floats made red (`HomeController3D.test.mjs`, fixture `home-controller-3d`), red before the fix.

### HomeController3D.EditingCameraState rounded the mouse's pixel as JavaScript does (2026-12-03, viewcontroller wave, plan 3, Task 4; defect 414)

- Java: the pixel handed to `View3D.getClosestSelectableItemAt(int, int)` and `convertPixelLocationToVirtualWorld(int, int)` is `Math.round(x)`, `Math.round(y)` of a `float`
  (`HomeController3D.java:575`, `:610`, `:656`, `:725`, `:729`): an `int`, with `Math.round(NaN)` 0, the saturated ends of the `int` range for what exceeds it, and 0 for a value in (-0.5, 0).
- Before: JavaScript's `Math.round` gave NaN, the number beyond the `int` range (`3000000000`) and `-0` (printed `-0` by the 3D view double).
- After: `Math.roundToInt`, the bridge of `core.js` that answers Java's `int` (also used for the five sites: press, release, move, and the touch's two).
- Reach: a mouse or touch event whose coordinates are not finite or not in the `int` range (a page that computes them from an unlaid-out element), and the -0 a negative fraction gives.
- Proof: the section "the 3D view gets the pixel under the mouse as Java's Math.round(float) gives it, whatever the float" (`HomeController3D.test.mjs`), red before the fix; each of the five
  replaced calls put back turns it red.

### HomeController3D, the rest of Task 4 (2026-12-03, viewcontroller wave, plan 3)

- The controller matches OpenJDK 21 line by line (`tests/unit/fixtures/home-controller-3d/java-output.txt`, `scenarios.txt`: 111 scenarios, the program in the fixture's `#` lines; the commands are
  described in `tests/unit/support/home3d-scenarios.mjs`: the cameras of both states, the stored cameras and their events, the levels' listeners, the aerial view over every kind of item, the selection,
  the mouse's state machine against a real `PlanController` whose calls are traced, the touch keys, the nulls of the constructors and of the stored cameras) apart from defects 408-416 and the carried items below. Rulings V3-T4-1 to V3-T4-9 and V3-T4-N are in `docs/REFACTOR.md`, "Rulings of viewcontroller plan 3". Item 6's arrow closes for the class with no defect number (V3-T4-5), item 30 for
  the class (V3-E).
- Wrong on one point: the stage-1 commit's message (b5fe9f6) says the fixture's scenarios number 89; it holds 104 at that commit (105 now).
- Item 6, the witness search: the arrow was `x * Math.PI / 180` for 2 and 120 degrees (`HomeController3D.java:1489`, `Math.toRadians(2)` and `Math.toRadians(120)`). Java's `toRadians` multiplies by
  `0.017453292519943295`; the arrow multiplies by `Math.PI` and divides by 180. For the two constants both give the same double (`0.03490658503988659` and `2.0943951023931953`, node, 2026-12-03), so
  the clamp bounds, the only places the constants reach, are identical: nothing to witness; the arrow is `Math.toRadians` at stage 2.
- Corrections to b5fe9f6 (stage 1): its message says the uncovered `List.remove` not-found side belongs to `goToCamera`'s and `ObserverCameraState.exit`'s removes; `goToCamera`'s not-found side is
  reached ("goToCamera of a camera that is not stored adds it first"), only `exit`'s was dead. Its title says "the rest of stage 1": the file went from stage 0 to stage 2 under U-1 (`docs/TESTING.md`).
- Defects 415 and 416 came from the review of Task 4 (V3-T4-F1, V3-T4-F2).
- Carried, unfixed, in `PlanController.ts` (plan 4): the plan controller's own arithmetic is in doubles where Java's is in floats. After a sequence of calls that `HomeController3D` makes exactly as Java does
  (the `PC` lines of both traces equal), 10 of the first 200 random drags (`fuzz`: one or two pieces moved, raised or turned, mouse or touch) end with a piece whose x, y, elevation or angle differs from Java's
  in the last bits (`-232.70001` against `-232.69998`; `7.2` against `7.2000003`; `5.759587` against `5.7595863`), and the top camera that follows the moved pieces differs the same way. The drag
  witnesses of defect 413 therefore compare the `PC` lines, not the furniture.
- The float comparisons of the minimum bounds first carried here as "no witness" had one: defect 415 (V3-T4-F1).
- Carried, page code (Steps 2 and 3): `sh3djs/src/viewHome.js:361` calls `new HomeController3D(home, previewComponent.preferences)` with two arguments, which no constructor of Java takes (the audit
  lists it as unverified, not live; the file is loaded by no page). JSweet's dispatch threw `invalid overload` for it; the form-2 constructor takes any arity other than six as the five-argument form and
  builds the controller with an undefined view factory, content manager and undo support (V3-T4-F-minor 4); the controller's six-argument constructor is the one `HomeController.ts:543` and the page use.

### HomeController3D.TopCameraState compared the minimum bounds with double differences (2026-12-03, viewcontroller wave, plan 3, Task 4 fix round 1; defect 415)

- Java: when the home has walls, the bounds are kept at least 100 wide, 100 deep and 20 high: `if (MIN_WIDTH > this.aerialViewBoundsUpperPoint [0] - this.aerialViewBoundsLowerPoint [0])`
  (`HomeController3D.java:1191`, `:1195`, `:1199`), a difference of two floats that is itself a float.
- Before: the core subtracted in doubles. When the exact difference lies in (100 - half a float step, 100), Java's float difference is 100, so Java leaves the bounds and the core re-centres them, which
  moves the centre by about 2e-6 and the camera's x by a float step (a wall from -52.4316520690918 to 47.56834411621094: Java `-2.4317389` then `-289.59415`, the core `-2.4317408` and
  `-289.59418`, printed by OpenJDK 21). It needs bounds of different magnitudes (a home that straddles 0): the first corpus of ruling V3-T4-6 (all bounds far from 0) could not show it, and its claim that
  the camera's rounding absorbs the difference was wrong.
- After: `Math.fround` at the three differences. The height one has no witness: with the selection empty the lower z of the bounds is always 0 (every item's `minZ` is clamped at 0), so the difference is exact.
- Reach: every top camera placement of a home with walls.
- Proof: "the top camera keeps a width of 100 or more as Java's float difference says" for three walls (the first from -52.4316520690918, the others -44.46935272216797 to 55.530643463134766 and
  -45.31328201293945 to 54.68671417236328) and "... a depth ..." for a wall along y (`HomeController3D.test.mjs`), red before the fix; the width and depth `Math.fround` removed in turn turn them red.

### HomeController3D's minimum elevations of the observer camera were double sums (2026-12-03, viewcontroller wave, plan 3, Task 4 fix round 1; defect 416)

- Java: `public float getMinimumElevation()` of the observer state (`HomeController3D.java:1458-1465`) and `private float getObserverCameraMinimumElevation(Home)` (`:174-178`) return `10 + levels.get(0).getElevation()`,
  a float.
- Before: the sum was a double (`10 + 0.1` for a level at the float 0.1: `10.100000001490116`, Java `10.1` as a float, printed by OpenJDK 21).
- After: `Math.fround` of the sum in both. The private one is used only under `Math.max` and a camera setter, which round: no witness; the public one is pinned by calling it.
- Reach: a caller of the public method (the observer camera's panel); the controller's own uses were unaffected.
- Proof: "the minimum elevation of the observer state is a float, 10 plus the first level's elevation" (`HomeController3D.test.mjs`, `observerstate` command), red before the fix.

### FurnitureController took a null property name in its two sort families (2026-12-03, viewcontroller wave, plan 3, Task 5; defect 417; narrowed in fix round 1, V3-T5-F1)

- Java: `toggleFurnitureSort(String)` and `sortFurniture(String)` start with `furniturePropertyName.equals(...)` (`FurnitureController.java:632`, `:678`; `sortFurniture` reads the old name and order first, `:673-677`): a null
  name throws `NullPointerException: Cannot invoke "String.equals(Object)" because "furniturePropertyName" is null` (OpenJDK 21, the fixture's sections). Their `SortableProperty` twins (`:647`, `:697`) throw the same
  with the receiver `furnitureProperty`.
- Before: the two methods compared the null and went on.
- After: a null throws the `TypeError` with the String shape's message (the two shapes are one JS function: V3-T5-2).
- `toggleFurnitureVisibleProperty` was never a defect: with a null its String shape adds a column named null, then `Home.setFurnitureVisiblePropertyNames` stores the list and `SortableProperty.valueOf(null)`
  throws `NullPointerException: Name is null` (`Home.java:1602-1606` at bb90e71, the fixture's section "toggleFurnitureVisibleProperty of a null name": the exception, the visible names left as `[null, NAME, ...]`).
  The core did exactly that before this task. Commit 7fd904a changed it, on the false claim that Java stores the column without throwing, to the enum shape's `.name()` throw (`:800`); the fix round
  undid it and restored the scenario (so the commit count of this defect is three, the third undoing the second).
- Reach: the page's furniture table passes a column name; a script may pass null.
- Proof: "toggleFurnitureSort of a null property name ..." and "sortFurniture of a null property name ..." (`FurnitureController.test.mjs`, fixture `furniture-controller`), red before.
- Item 9 of `docs/REFACTOR.md` is another throw, `createHomePieceOfFurniture` meeting a null property name (`FC:594`), not a defect: the core threw the runtime's own `TypeError` there, and now throws OpenJDK's message
  (`FurnitureController.test.mjs`, "createHomePieceOfFurniture throws a NullPointerException for a piece with a property named null").

### FurnitureController's group, ungroup and delete edits used a map that is not Java's HashMap (2026-12-03, viewcontroller wave, plan 3, Task 5; defect 418)

- Java: the three edits keep their pieces in `HashMap<HomeFurnitureGroup, TreeMap<Integer, HomePieceOfFurniture>>` (`FurnitureController.java:367-368`, `:836-837`, `:1055-1056`, a null key for the pieces of the home itself), then
  walk its entries.
- Before: two mismatches of the one idiom. A `put` that met a null key beside another key threw a `TypeError` (`Cannot read properties of null (reading 'equals')`): grouping a piece of a group with a piece outside it
  failed before posting its edit, where Java groups them. And the entries came in the order the keys were met, where a `HashMap` iterates its null key first (hash 0, bucket 0): deleting `[child of a group, piece of the home]`
  deleted the child first, and the selection the undo restores came in that order.
- After: `FurnitureController.sortedByIndexInGroup` returns the pieces of the home first, then the groups, each with its pieces sorted by index (a `TreeMap` keeps one piece per index, the last put).
  Two different groups (non-null keys) are iterated by Java in the order of their identity hashes, which no JS edition can reproduce: they come in the order met (V3-T5-3).
- Proof: "deleteFurniture of a child of a group and a piece outside it", "groupSelectedFurniture of pieces of a group and outside it, with levels", "ungroupSelectedFurniture of a group inside a group and a group outside it",
  "deleteFurniture of a piece of a group before a piece outside it, ..." and "groupSelectedFurniture of a piece of a group, a piece outside it and a second group fails where Java's group index is out of bounds"
  (Java's `homeSortedMap.lastKey() + 1 - groupedPieces.length`, `:869-871`, is -2 there and `addPieceOfFurniture` throws `IndexOutOfBoundsException`), red before (5 scenarios).

### FurnitureController sorted along an axis with a subtraction (2026-12-03, viewcontroller wave, plan 3, Task 5; defect 419)

- Java: the comparator of `sortFurniture(HomePieceOfFurniture [], ...)` (`FurnitureController.java:1465-1466`) is `Double.compare(distSq(p2) * relativeCCW(p2), distSq(p1) * relativeCCW(p1))`. A piece on the line of the
  axis beyond its ends has `relativeCCW` -1 and the product -0.0, which `Double.compare` orders before a 0.0.
- Before: JSweet's `/* compare */(a - b)` treated -0 and 0 as equal and kept the selection order (three pieces on the lead piece's line were put side by side in another order).
- After: the new bridge `Double.compare` of `core.js` (declared in `sweethome3djs.d.ts`; `tests/unit/core/Double.test.mjs`, values printed by OpenJDK 21: -0 before 0, NaN after everything and equal to itself).
  `PlanController.java` has 3 uses of `Double.compare` or `Float.compare` (counted at bb90e71), which plan 4 reads through the bridges.
- Proof: "alignSelectedFurnitureSideBySide of pieces aligned on the lead piece line", red before.

### FurnitureController's alignments on an edge added in doubles (2026-12-03, viewcontroller wave, plan 3, Task 5; defect 420)

- Java: `piece.setY(piece.getY() + minYLeadPiece - minY)` and its three siblings (`FurnitureController.java:1218`, `:1245`, `:1272`, `:1299`): float sums, the first rounded before the difference.
- Before: one rounding of the double sum. After: `Math.fround(piece.getY() + minYLeadPiece) - minY` (the outer rounding is `setY`'s).
- Witnesses: 300 random alignments (two to five pieces, any angle) played on both programs, each added `Math.fround` removed in turn: the 4 removals are noticed by 17, 20, 9 and 13 of the scenarios and a greedy
  cover picked 4 (the fixture's "sums its floats as Java does" sections). Red before: 5 scenarios.

### FurnitureController's alignments along the sides computed in doubles (2026-12-03, viewcontroller wave, plan 3, Task 5; defect 421)

- Java: `alignPieceOfFurnitureAlongSides` (`FurnitureController.java:1480-1510`) takes a float `sideDistance`, casts the deltas to floats (`:1488-1489`, `:1500-1501`: the sums of two float casts); the bounding rectangle helpers add the
  float angles first (`additionalAngle + piece.getAngle()`, `:1526-1527`, `:1534-1535`); the side by side alignment builds its centre line from `(points [0][0] + points [1][0]) / 2` (`:1433`) and grows a float
  `sideDistance` by the double width of each piece (`:1440`, `:1445`).
- Before: all of these in doubles. After: `Math.fround` at the casts, at the angle sum, at the midpoint's sum and at each `sideDistance` step (the outer rounds of the delta sums are `move`'s).
- Witnesses: 900 random alignments, each of the twelve added `Math.fround` removed in turn (two outer ones dropped as redundant): a greedy cover picked 2 side by side scenarios, and one scenario of each other
  side command is kept (the front, left and right ones are not red before). Red before: 4 scenarios.

### FurnitureController's distribution computed its angle and its position in doubles (2026-12-03, viewcontroller wave, plan 3, Task 5; defect 422)

- Java: `float axisAngle = (float)(horizontal ? 0 : Math.PI / 2)` (`FurnitureController.java:1756`), `float xOrY = (...) + (float)(half + gap)` (`:1775-1776`) and `xOrY += gap + width` (`:1784`).
- Before: `Math.PI / 2` as a double and a double running position. After: floats at the three places.
- Witnesses: 900 random distributions, each of the four added `Math.fround` removed in turn, the first two scenarios that notice each (8, horizontal and vertical). Red before: 11 scenarios.

### FurnitureController's elevation reset and surrounding furniture computed in doubles (2026-12-03, viewcontroller wave, plan 3, Task 5; defect 423)

- Java: `resetFurnitureElevation` and `getHighestSurroundingPieceOfFurniture` add `getHeightInPlan()` or `getHeight() * getDropOnTopElevation()` (a float product) and the level difference to a float elevation
  (`FurnitureController.java:1805-1810`, `:1885-1887`), compare it with `float highestElevation = Float.MIN_VALUE` (`:1881`), and `getSurroundingFurniture` takes `margin = Math.min(w, d) * marginError`
  in floats (`:1912`, `0.05f` and `0.2f`).
- Before: double sums and products, `1.4E-45` (below `Float.MIN_VALUE`, so a piece at the float minimum elevation was taken as the highest), a double margin and a double `0.05`/`0.2`.
- After: floats (the sums, the products, `Math.fround(1.4E-45)`, the margin and `Math.fround(marginError)` at entry; the outer rounding of the last sum is `setElevation`'s).
- Witnesses: 3000 random stacks over two levels, 150 constructed ties (equal float sums, different double sums), and margin cases built from Java's float arithmetic (the margin is a tenth of the *target's* side, so
  the corner has to sit within a nanometre of the rounding), each of the ten added `Math.fround` removed in turn, a greedy cover picked 7. Red before: 6 of them.

### FurnitureController.deleteFurniture removed one occurrence of a group's pieces (2026-12-03, viewcontroller wave, plan 3, Task 5; defect 424)

- Java: `deletedFurniture.removeAll(groupFurniture)` (`FurnitureController.java:359`) removes every occurrence of each piece of the group.
- Before: the JSweet helper removed the first occurrence only: a list `[g1, a, g1, g2]` kept a copy of `g1` beside the group that replaced it, and posted an edit that deleted `g1` twice.
- After: the list is filtered. Proof: "deleteFurniture of a list that holds a piece twice replaces the pieces of a group by the group", red before. (Its commit c583e05 went in without the coverage record; 292f692 adds it.)

### FurnitureController, the rest of Task 5 (2026-12-04, viewcontroller wave, plan 3)

- The controller matches OpenJDK 21 line by line (`tests/unit/fixtures/furniture-controller/java-output.txt`, `scenarios.txt`; the commands are described in `tests/unit/support/furniture-scenarios.mjs`) apart from the
  order of two different groups' pieces (identity hashes: V3-T5-3). Beyond the fixture, 400 and 700 random mixes of selection, group, ungroup, delete, add, move, align, distribute, reset, lock, undo and redo
  over homes of 4 to 8 pieces (doors, lights, shelf units, immovable pieces, groups, two levels) agree with Java except 13, each a delete or a grouping that meets a piece of a group beside another key (a second group, or the home): the order of the two keys is Java's identity-hash order.
- Fix round 1 (V3-T5-F1 to F3): defect 417 narrowed to the sort families; the casts on reachable null paths became OpenJDK's messages; `Double.test.mjs` reads `tests/unit/fixtures/float/double-compare.txt`, whose `#` lines print the 196 values; the message of `createHomePieceOfFurniture`'s null name is cited from `FC:594`.
- 200b435's message says every test of stage 1 stayed unchanged; `FurnitureControllerEdits.test.mjs` changed at the two lines that name the abstract `alignFurniture` (renamed `alignFurnitureWithAlignedFurniture`, V3-T5-6), the only change.
- Wrong on some points of the commit messages (commits are never amended): e6ba305 (stage 1) gives the coverage as 2451/2506, 553/656 and 21 emitted, written before the run; the run measured 2459/2506,
  567/666 and 17 emitted; 059f011 (defect 420) says "the five to nine pieces" where the alignments had two to five; 80da856 says the same four branches
  of `ImportedFurnitureWizardController` stay uncovered without a check beyond their count.
- Carried, unfixed: nothing in `FurnitureController`; `PlanController`'s own mismatches stay with plan 4 (items 10, 11, and the drift of Task 4's report). Page code: none found.
- Java quirks kept on purpose: the arrays of the group, ungroup and delete edits have one slot per piece counted and a `TreeMap` entry per index, so two pieces that share an index (two pieces not in the home)
  leave an empty slot and fail later as Java does (`new Array<T>(n)` holes, no cast).

### HomeFurnitureController's Float setters kept doubles and compared with === (2026-12-04, viewcontroller wave, plan 3, Task 6; defect 425)

- Java: `setX`, `setY`, `setElevation`, `setAngle`, `setRoll`, `setPitch`, `setLightPower` and the private `setWidth`, `setDepth`, `setHeight` take a `Float` (`HomeFurnitureController.java:1031`, `:1049`, `:1067`, `:1119`, `:1154`, `:1174`, `:1622`,
  `:1251`, `:1299`, `:1347`) and compare `!=` (a reference) or `Float.equals` (`:1255-1261` and its siblings: the value, -0 unlike 0, NaN like itself). The minimum size is `Math.max(width, 0.001f)` (`:1253`), a float.
- Before: a double held as given (`setX(0.1)` held 0.1, Java's float is `0.1f`), `!==` (-0 and 0 are one), and the double `0.001` as the minimum. After: `Math.fround` at entry and `Object.is`, the convention of defects 304, 311, 316, 381; the minimum is `Math.fround(0.001)`.
- Proof: "the Float setters take the float of a double as Java's boxes do" (`M c X 100.0 0.1`, the core `double(0.1)`), "tell a negative zero from zero and keep a not a number" (`M c X 0.0 -0.0`), "the width, depth and height are floats and not smaller than
  0.001" and five more: 8 scenarios red before. The old test of the size setters expected the double `0.001`; it expects `Math.fround(0.001)`.

### HomeFurnitureController's proportional resize computed in doubles (2026-12-04, viewcontroller wave, plan 3, Task 6; defect 426)

- Java: `float ratio = adjustedWidth / oldWidth` (`HomeFurnitureController.java:1266`, `:1314`, `:1363`) and `setDepth(this.proportionalDepth * ratio, ...)` (`:1268`, `:1271`, `:1316`, `:1319`, `:1365`, `:1368`): a float quotient, then a float product given as a `Float`.
- Before: both in doubles (the scenario's depth became `41.624999046325684` where Java's is `41.625`). After: `Math.fround` on each.
- Proof: "proportional sizes keep the ratio of the width, the depth and the height", "... with the ratio of a double keep Java's floats" and "the private shapes of the width, depth and height setters": 3 scenarios red before.

### HomeFurnitureController's angle in degrees for a huge radian angle (2026-12-04, viewcontroller wave, plan 3, Task 6; defect 427; item 6)

- Java: `(int)(Math.round(Math.toDegrees(angle)) + 360) % 360` (`HomeFurnitureController.java:1128`): `Math.round(double)` is a long, NaN is 0 and a value out of the long range saturates (`Long.MAX_VALUE`, `Long.MIN_VALUE`); the sum is a long (it wraps), the cast
  keeps its low 32 bits, and `%` keeps the sign (a negative angle in degrees is possible).
- Before: `(Math.round(...) + 360)|0` on a double, right up to 2^53 and wrong beyond: 1e17 radians, 1e20, Infinity. After: `degreesOf` computes the low 32 bits exactly (OpenJDK 21: 1e17 gives 72, -1e17 gives -72, 1e20 and Infinity 359, -Infinity 0, NaN 0).
- Proof: "the angle in degrees of huge, infinite and not a number radians", red before.
- Item 6, the two arrows (`:1098` and `:1128`): no defect, V3-F: two OpenJDK 21 sweeps found no witness. The float of `Math.toRadians(n)` and of `n * Math.PI / 180` agree for the 800001 whole degrees from -400000 to 400000;
  `Math.round` of `Math.toDegrees(f)` and of `(double)f * 180 / Math.PI` agree for the 4808601 floats within 300 ulps of a half degree, k from -4000 to 4000. The doubles themselves differ (528361 of 2000000 inputs of `toDegrees(x)` and
  `x * 180 / Math.PI`), which no rounding to a whole degree shows. A first sweep that wrote `f * 180` with a float `f` compared float arithmetic with the JS arrow's double and found 1584 differences: it measured the wrong program (the
  commit message of 557a090 states the right sweeps). Both arrows are on the bridge.

### HomeFurnitureController's door cut-out moved in doubles (2026-12-04, viewcontroller wave, plan 3, Task 6; defect 428)

- Java: `setModelTransformations(transformations, x, y, elevation, width, depth, height)` (`HomeFurnitureController.java:1458-1525`): the sums, products and quotients of the new wall cut-out and of the sashes are floats, the sine and cosine terms are cast to float,
  and the six values read from the controller (`getX()`, ..., `getAngle()`) and the mirrored state are unboxed: a null one is a `NullPointerException` naming the getter.
- Before: doubles (a wall left of `-0.027703889` in Java was `-0.0277038`, a sash at `-0.0512641` was `-0.051264007`), and `-null` was -0 and a null mirrored state was false. After: `Math.fround` at each step, `Float.unbox` for the six, an explicit
  NullPointerException for the Boolean.
- Proof: "the door's wall cut-out moves with the transformed model", "... of a mirrored model moves the other way", "... with sizes in doubles", and eight scenarios "a door transformed while the edited <x|y|elevation|width|depth|height|angle|mirrored state>
  is null fails unboxing it" (compared with the message): 11 red before.

### HomeFurnitureController rounded a price as if the currency were JPY, VND or 2 digits (2026-12-04, viewcontroller wave, plan 3, Task 6; defect 429)

- Java: `price.setScale(Currency.getInstance(currency).getDefaultFractionDigits(), RoundingMode.HALF_UP)` in a `try` that catches an `IllegalArgumentException` (`HomeFurnitureController.java:1985-1992`). OpenJDK 21's table (`tests/unit/fixtures/currency/fraction-digits.txt`, every
  code from AAA to ZZZ): 233 codes, 180 with 2 digits, 30 with 0 (JPY, VND, KRW, CLP, ISK, XOF, ...), 7 with 3 (KWD, BHD, TND, ...), 1 with 4 (CLF), 15 with -1 (XAU, XXX, ...: a negative scale rounds to tens). A code not in the table, a lower case one, or one whose first two
  characters are not upper case letters is an `IllegalArgumentException` (the price is kept as typed); a null currency is a `NullPointerException` out of `Currency.getInstance` (`Cannot invoke "Object.hashCode()" because "key" is null`), which the catch does not take.
- Before: `['JPY','VND'].indexOf(currency) >= 0 ? 0 : 2` and an empty catch. After: the new `Currency.getInstance(code).getDefaultFractionDigits()` bridge of `core.js` (declared in `sweethome3djs.d.ts`, tested by `Currency.test.mjs`), big.js's mode 1
  (half up, away from zero on ties as `HALF_UP`), a negative scale through a power of ten, and only an IllegalArgumentException is caught.
- Proof: "the price of a currency without fraction digits is rounded to units", "... with three fraction digits keeps them", "... with four fraction digits and of one without minor unit", "... of an unknown currency is kept as typed", and "a price without a
  currency fails where Java reads the currency" (compared with the message): 5 red before. The commit message of b9f1299 says 26 other currencies without fraction digits stayed at 2: there are 28 besides JPY and VND (24 beyond the four it names).

### HomeFurnitureController read the preset transformations with JavaScript's parse, trim and \s (2026-12-04, viewcontroller wave, plan 3, Task 6; defect 430; items 42 and 46)

- Java: `presetTransformations.trim().split("\\s+")` and `Float.parseFloat` of the twelve matrix values in a `try` that catches a `NumberFormatException` and prints `"Invalid value in preset transformations matrices for <id>"` and the exception with `System.out` (`HomeFurnitureController.java:673-693`).
- Before: `trim()` (every Unicode space: U+00A0 and U+2003 vanished), `split(/\s+/)` (the same wider class) and `parseFloat` (`"zero"` is NaN, `"1.5abc"` is 1.5): a preset Java refuses was kept. After: `JavaString.trim`, Java's class `[ \t\n\x0B\f\r]`,
  `Float.parseFloat`; the exception's text goes to `console.info`, which the scenarios capture (`page.console`), as Java's standard output (`java.lang.NumberFormatException: For input string: "zero"`, and `"0 "` with its U+2003).
- Proof: "the preset transformations of a piece of the catalog" and "a preset whose text has spaces other than Java's is split as Java splits it": 2 red before. Item 42's `Transformation` built from `Float.parseFloat` (`:790`) and item 46's `:783` close with it.

### HomeFurnitureController compared two additional-property maps by identity (2026-12-04, viewcontroller wave, plan 3, Task 6; defect 431)

- Java: `additionalProperties != this.additionalProperties && (additionalProperties == null || !additionalProperties.equals(this.additionalProperties))` (`HomeFurnitureController.java:939-940`): `Map.equals` compares the entries, in any order, the keys (`ObjectProperty`) by name.
- Before: JSweet's `o1.equals ? ... : o1 === o2` on a plain object, which is identity: a map with the same entries fired `ADDITIONAL_PROPERTIES` again. After: `Map`s and `additionalPropertiesEqual`. The map of two home properties with one name keeps the first key and the last value, as
  `LinkedHashMap.put` does.
- Proof: "the additional properties of a piece are edited, compared by content, modified and restored" (red before), with "an edited map of the same size with other keys or other values is another map" and "additional properties of the home that have the same name are one key of the edited map".

### HomeFurnitureController's additional properties were plain objects read with prototype lookup (2026-12-04, viewcontroller wave, plan 3, Task 6; defect 432; item 7)

- Java: the properties of a modification are a `HashMap<String, Object>` (`HomeFurnitureController.java:1699-1703`), the ones `ModifiedPieceOfFurniture` captures an empty map, a singleton map or a `HashMap` (`:2170-2182`), read back with `get` and `entrySet` (`:2218`, `:2221`).
- Before: `{}` objects. A property named `toString`, `constructor` or `hasOwnProperty` that the captured object lacked read `Object.prototype`'s function, and undo failed with `IllegalArgumentException: Property value can be only a string or a content, not an instance of class Function`;
  `__proto__` was lost when captured and when set, so the piece never received it. After: `Map`s (also for the edited properties, `getAdditionalProperties()` returning a `Map`).
- Proof: "an additional property named like a member of Object is stored and restored by undo", "... constructor or hasOwnProperty ...", "... __proto__ ..." (two), red before, with defect 431's scenario: 5 in all.
- The live key set of `reset()`'s first loop (a removal that is not the last name stops the undo with a `ConcurrentModificationException` in Java) was not reproduced when this defect was fixed (V3-T6-4) and is defect 438.

### HomeFurnitureController accepted a null property (2026-12-04, viewcontroller wave, plan 3, Task 6; defect 433; item 38)

- Java: `property.name()` in `addPropertyChangeListener` and `removePropertyChangeListener` (`HomeFurnitureController.java:264`, `:271`) and the `switch (property)` of `isPropertyEditable` (`:839`) throw a `NullPointerException` (OpenJDK 21: `Cannot invoke "...HomeFurnitureController$Property.name()" because "property" is null`,
  and `.ordinal()` for the switch). Before: the null went to the `PropertyChangeSupport`, which ignored it, and `isPropertyEditable(null)` answered true. After: the same two messages. Proof: "the property change listeners can be removed and a null property fails" (compared with the messages), red before.

### HomeFurnitureController.getModelPresetTransformations did not check its index (2026-12-04, viewcontroller wave, plan 3, Task 6; defect 434)

- Java: `this.modelPresetTransformations.get(index)` (`HomeFurnitureController.java:1548`) on `Collections.emptyList()` of an empty selection (`:316`), whose message is `Index: <index>`, and on the `ArrayList` of a selected piece (`:660`),
  `Index <index> out of bounds for length <n>`. Before: `undefined`. After: both, the empty selection's list being one constant. Proof: three scenarios, red before.

### HomeFurnitureController cast a piece that is not a light to a light without failing (2026-12-04, viewcontroller wave, plan 3, Task 6; defect 435)

- Java: `((HomeLight)piece).setPower(lightPower)` (`HomeFurnitureController.java:2118`) throws a `ClassCastException` for a piece that is not a light (the message is the bridge's, `class ...HomePieceOfFurniture cannot be cast to class ...HomeLight (... are in unnamed module of loader 'app')`);
  the pieces before it were modified. Before: a `TypeError` (`setPower is not a function`). Proof: "a light power set on a selection that holds another piece fails casting it to a light", red before.

### HomeFurnitureController set the additional properties in the order they were put (2026-12-04, viewcontroller wave, plan 3, Task 6; defect 436)

- Java: `HashMap<String, Object>` (`HomeFurnitureController.java:1699`, `:2178`) iterated by `doModifyFurniture` (`:1970`) and `reset` (`:2221`): by bucket of the table (16 buckets, doubled while the entries outnumber three quarters of it), a bucket in the order of the puts; the
  pieces' events follow. For `c, b, a, weight, color, height` the order is `a, b, c, color, weight, height`.
- Before: the order of the puts. After: the order of the `JavaHashMapKeys` bridge, computed from `String.hashCode` (fix round 1, I2: the first version, `inJavaHashMapOrder`, was a smaller copy of the emulation `PropertyChangeSupport` had, without the doubling of a bucket of 8 below 64 buckets; the table a copy gets is ceil(size / 0.75); a bucket of 8 keys at 64 buckets or more, which Java treeifies, was not reproduced: fix round 2, N3, reproduces it). Proof: "the additional properties of a piece are set in the order
  Java's HashMap lists their names" and "fourteen additional properties ... of 32 buckets", the first red before.

### HomeFurnitureController scaled a following width or depth in doubles (2026-12-04, viewcontroller wave, plan 3, Task 6; defect 437)

- Java: `piece.setWidth(piece.getWidth() * depth / oldDepth)` and `piece.setDepth(piece.getDepth() * width / oldWidth)` (`HomeFurnitureController.java:2039`, `:2046`): a float product, then a float quotient.
- Before: doubles (a door 91.3 wide and 17.7 deep, made 25.3 deep: Java `130.50224`, the core `130.50226`). After: `Math.fround` twice. Proof: "a door that cannot change its width and depth separately follows the depth of a selection whose widths differ", red before.

### HomeObject and Home listed their property names in a snapshot, where Java's is a live, fail-fast key set (2026-12-04, viewcontroller wave, plan 3, Task 6 fix round 1; defect 438; ruling V3-T6-F1)

- Java: `HomeObject.getPropertyNames()` is `this.properties.keySet()` (`HomeObject.java:280-286`) of a map that is `Collections.singletonMap` for one property, a `HashMap` for more (made by `new HashMap(properties)` when a second comes, `:249-262`, or on a clone, `:316-319`) and dropped when the last goes (`:237-248`); `Home.getPropertyNames()` is the key set of
  its HashMap (`Home.java:1893-1897`, copied by `new HashMap(source.properties)`, `:2107`). `ModifiedPieceOfFurniture.reset` (`HomeFurnitureController.java:2216-2219`) sets each name of that live key set to the captured value, null for a name added since: a removal that is not the last of the HashMap's order makes the iterator's next read throw a `ConcurrentModificationException`.
- Before: a snapshot array in insertion order, null first (a name added by the modification was removed with the others and the undo completed; the order of the events was not Java's). After: `JavaHashMapKeys.keySet()`, a live set whose iterator is fail-fast (fix round 2, N2: the first version was an array whose elements were read through the modification check; it is now a `JavaKeySet`, `docs/REFACTOR.md`, V3-T6-F4), over the state of the map Java keeps (a side table: a
  field would be recorded). Witness (the reviewer's): a piece with `weight`, modified to get `color` too, then undone: OpenJDK 21 prints `X java.util.ConcurrentModificationException: null` and the piece keeps `x=150.0`; the core completed with `x=100.0`.
- Proof: "undoing a modification that added a second additional property stops half way as Java's fail-fast key set does" and two more scenarios of the controller's fixture (red before: 2; the third, the other order of two names, completes in both), and `HomeObjectPropertyNames.test.mjs` against `tests/unit/fixtures/home-object/property-names.txt` (printed by OpenJDK 21 on the bb90e71 `Label` and `Home`: 500 and 200 sequences of setProperty and clone, each with the names in order and
  what removing every property while iterating the key set does: a ConcurrentModificationException in 363 of the 500 Label sequences and 164 of the 200 Home ones, and two probes). It also corrected an old test of `HomeObject`: after `setProperty("null", ...)` then `setProperty(null, ...)` the names are `["null", null]` in OpenJDK 21 (both in bucket 0, put in that order), not `[null, "null"]`.

### CatalogPieceOfFurniture listed its property names in the order of the puts, where Java's map is a HashMap (2026-12-04, viewcontroller wave, plan 3, Task 6 fix round 3; defect 439; ruling V3-T6-F8)

- Java: `CatalogPieceOfFurniture.java:817-832` merges the properties and the contents in one map: `Collections.emptyMap()` for none, `singletonMap` for one content or one property alone, else `new HashMap(properties)` (of the contents when there is no property) given the contents with `putAll`; `getPropertyNames()` is its key set (`:1174-1175`).
  `putAll` of a map that has its table doubles it first while the other map has more entries than the threshold (`putMapEntries`).
- Before: `Object.keys` of the merged object, the properties then the contents. After: `getPropertyNames` returns the key set of that map (`JavaHashMapKeys` with the new `putAll`, `JavaKeySet.of` for the empty and singleton maps), kept in a side table (a field would be sent by the recorders; a clone keeps its original's).
  The keys of a map given to the constructor are taken in the JavaScript object's order, which is not always the order of the puts: names that are integers (`"1"`, `"20"`) come first, in ascending order, as `Object.keys` lists them (a Java caller's own map order is not knowable here).
- Proof: `CatalogPieceOfFurniturePropertyNames.test.mjs` against `tests/unit/fixtures/catalog-piece/property-names.txt` (OpenJDK 21 on the bb90e71 piece: 600 seeded pairs of maps of 0 to 20 entries, null maps included), red before.

### HomeFurnitureController, the rest of Task 6 (2026-12-04, viewcontroller wave, plan 3)

- The controller matches OpenJDK 21 line by line (`tests/unit/fixtures/home-furniture-controller/java-output.txt`, `scenarios.txt`; the commands are described in `tests/unit/support/hfc-scenarios.mjs`): 135 scenarios, plus 18 hand tests, apart from the cases of
  V3-T6-2 to V3-T6-4 (after fix round 1: 139 scenarios, 3 divergences and 22 hand tests, apart from V3-T6-2 and V3-T6-3). The scenarios are in the Java program's `#` lines: a reflection driver over the bb90e71 `HomeFurnitureController`, compiled with `-g`.
- `HomeController3D.test.mjs` failed from 2026-12-04 00:00 UTC on, the day after its fixture was printed: a camera made without a time is at midday of the day it is made, and two M lines print that timestamp. Found by `bin/check-build` at the start of
  the task; the test compares a 13-digit timestamp as `midday` on both sides (1eacfef; the fixture is unchanged).
- Wrong on some points of the commit messages (commits are never amended): 61135d7 (stage 1) says "152 scenarios": the fixture holds 135 scenarios (152 was the number of tests of the file, with 17 hand tests); b9f1299 (defect 429) says
  26 other currencies without fraction digits stayed at 2 (28 besides JPY and VND); 11d7e86 (defect 426) says "a width 25 to 41.625 in Java gave 41.624999046325684": the depth of the scenario, 25, became `41.625` in Java (`41.624999046325684`
  in the core) after the width was set to 33.3; af3f12f (stage 2) says "2802 lines before and 2331 lines of code after": 2331 is the file's length; a5f1c2e and a few other messages show a doubled backslash where a regular expression is quoted.
- Fix round 1 (the review of d75b877, `docs/REFACTOR.md`, V3-T6-F1 to V3-T6-F3; more wrong points of the commit messages, none amended): 74ed957 gives HomeFurnitureController's branches as 574/576 where the record at that commit has 572/574; f915719 says the ConcurrentModificationException came in "364 of the 500 Label sequences" (363) and that 3 of 4 tests were red before (2 of 3; a fourth
  test came later in the same commit, of objects "the recorder rebuilt": no such path exists, the file readers go through `setProperty` and `clone` and `copyHomeData` set the keys themselves, so fix round 2 (N1) removed the test and the rebuild from the stored names it covered); eed1fd8 gives the controller's lines as 2331/2331 and branches 579/581 where its record has 2328/2328 and 588/590 (the record holds the whole file: its two emitted branches are counted in the 590); 61135d7 calls the 3 uncovered branches of stage 1 "dead idioms that stage 2 removes": two were, and the icon's `equals`
  fallback was kept by stage 2 (`contentEquals`, as `WallController.patternEquals`) and covered by a hand test, so it was coverable at stage 1; the old `HomeObject` test's "printed by OpenJDK 21" order `[null, "null"]` was wrong (defect 438's section).
- Left as Java's identities cannot be, on purpose (`docs/REFACTOR.md`, V3-T6-2 and V3-T6-3), each in `tests/unit/fixtures/home-furniture-controller/divergences.txt` with OpenJDK 21's lines in `java-divergences.txt`: two pieces with equal shininess in two boxes (Java shows an unknown shininess, `R null`; the core `R 'SHINY'`), an angle in degrees above 127 typed again (Java sets the radian angle again),
  a price of another scale (Java fires `PRICE 12.5 12.5`). The `ConcurrentModificationException` of an undo is no longer one of them (defect 438).
- Carried, unfixed: page code only: `UserPreferences.js`'s `setDefaultValueAddedTaxPercentage` compares the percentages with `eq` where Java's `BigDecimal.equals` also compares the scale (V3-T6-3; item 60 of `docs/REFACTOR.md`).
- Fix round 2 (the re-review of 6a7ad63, `docs/REFACTOR.md`, V3-T6-F4 to V3-T6-F6, no defect number: each item corrects code this task wrote): N1 removed the rebuild of `HomeObject`'s and `Home`'s keys from the stored names and its test (an object with names and no keys never exists: the file readers go through `setProperty`, `clone` and `copyHomeData` set the keys, so the earlier claim that "the recorder rebuilt" objects was wrong); N2 made `getPropertyNames` a `JavaKeySet` (size, isEmpty, contains and toArray live, a fail-fast iterator); N3 made `JavaHashMapKeys` reproduce HashMap's trees (`treeified` removed; 1300 sequences, 476 of them treeify a bin, every line asserted); N4 gave XAU and XXX two digits in `CurrencyFormat`'s fallback (OpenJDK 21: `XAU1,234.57`); N5 corrected V3-T6-F1's citation. The `treeified` limit of defect 436's bridge, listed above, is gone.

### HomeController's zoom computed doubles (2026-12-04, viewcontroller wave, plan 3, Task 7; defect 440)

- Java: `zoomOut` and `zoomIn` are `float newScale = planController.getScale() / 1.5f` and `* 1.5f` (`HomeController.java:3094-3109`), float arithmetic given to `setScale(float)`.
- Before: doubles (1 / 1.5 was 0.6666666666666666 where Java gives 0.6666667), given to the plan controller, whose view then holds a value that is no float. After: `Math.fround` of the quotient and of the product.
- Proof: the scenario "zoomIn and zoomOut multiply and divide the scale in floats" of `tests/unit/fixtures/home-controller/scenarios.txt` (printed by OpenJDK 21), red before.

### HomeController's drop at a level did not unbox the elevation (2026-12-04, viewcontroller wave, plan 3, Task 7; defect 441)

- Java: `drop(items, view, level, dx, dy, Float dz)` sets the elevation of the dropped piece with `piece.setElevation((float)Math.max(0, dz))` (`HomeController.java:1569`) as soon as `level != oldSelectedLevel`: a null `dz` is a
  NullPointerException (`Cannot invoke "java.lang.Float.floatValue()" because "dz" is null`), after `undoSupport.beginUpdate()`, which Java never ends.
- Before: `Math.max(0, null)` is 0, the piece was dropped at the new level and the edit posted. After: the NullPointerException with Java's message; the begun update stays begun, as in Java.
- Proof: the scenario "drop with a level and no elevation of a piece fails unboxing the elevation", red before.

### HomeController's drop at a level did not cast the first item (2026-12-04, viewcontroller wave, plan 3, Task 7; defect 442)

- Java: the same branch takes the piece with `(HomePieceOfFurniture)items.get(0)` (`HomeController.java:1568`): an empty list is an IndexOutOfBoundsException (`Index 0 out of bounds for length 0`), a first item that is not a piece (a wall, the
  compass) a ClassCastException naming both classes, a null first item a NullPointerException at `setElevation` (after the unboxing of `dz`, whose NullPointerException comes first, as the argument is evaluated before the call).
- Before: `piece.setElevation is not a function` (a TypeError of the core) for a wall, a TypeError for an empty list, and a null item went on. After: Java's three exceptions, in Java's order. 0d85f22's `any` for the first item was refused by the typing ratchet (its own gate failed and the commit was made all the same);
  63b6534 removes it and lowers the record from 937 to 936.
- Proof: the scenarios "drop with a level of an empty list or of a wall fails at the first item" and "... of a list that is not a piece fails the cast whatever follows", red before.

### HomeController's library imports caught every exception (2026-12-04, viewcontroller wave, plan 3, Task 7; defect 443)

- Java: `importLanguageLibrary(String)`, `importFurnitureLibrary(String)` and `importTexturesLibrary(String)` catch `RecorderException` only (`HomeController.java:1358`, `:1405`, `:1448`) and show the localized import error.
- Before: `catch(ex)` shown as the import error, so any other exception of the preferences or of the view's confirmation was reported to the user as a failed import. After: the three rethrow what is not a `RecorderException`.
- Proof: the scenarios "a library import that fails with another exception than a RecorderException is not caught" and "a library confirmation that fails with ...", red before.

### HomeController's paste compared the points with JSON.stringify (2026-12-04, viewcontroller wave, plan 3, Task 7; defect 444)

- Java: `paste(items)` shifts the pasted items by 20 when each has the same points as a selected item, `Arrays.deepEquals(pastedItemPoints, selectedItem.getPoints())` (`HomeController.java:1522`), whose floats compare as `Float.equals` does: 0 and -0 differ, NaN equals NaN.
- Before: `JSON.stringify(a) === JSON.stringify(b)`, which prints 0 and -0 alike (and NaN and the infinities as null). After: the `Arrays.deepEquals` bridge of `core.js`.
- Proof: the scenarios "a pasted room at the same points as the selected one, but for the sign of a zero, is not shifted" and "a pasted wall at the same points as the selected one is shifted by 20 only once", red before.

### HomeController's write of the preferences caught every exception (2026-12-04, viewcontroller wave, plan 3, Task 7; defect 445)

- Java: `UserPreferencesChangeListener.writePreferences` runs `controller.preferences.write()` in the view's `invokeLater` and catches `RecorderException` only (`HomeController.java:499`): another exception goes out of the runnable, with the preferences left in the set of the preferences being written (no write is tried again).
- Before: `catch(ex)` showed the "savePreferencesError" message for any exception. After: it rethrows what is not a `RecorderException`.
- Proof: the scenario "a write of the preferences that fails with another exception than a RecorderException is not caught", red before.

### HomeController's pasteStyle and the group casts (2026-12-04, viewcontroller wave, plan 3, Task 7; defects 446 and 447)

- Java: `pasteStyle()` reads `getView().getClipboardItems().get(0)` (`HomeController.java:1791`): a null clipboard is a NullPointerException (`Cannot invoke "java.util.List.get(int)" because the return value of "com.eteks.sweethome3d.viewcontroller.HomeView.getClipboardItems()" is null`),
  an empty one an IndexOutOfBoundsException. `addFurnitureToGroup()` and `pasteToGroup()` cast `home.getSelectedItems().get(0)` to a `HomeFurnitureGroup` (`:1299`, `:1776`): no selected item is an IndexOutOfBoundsException, another item a ClassCastException; `pasteToGroup()` takes the furniture of the clipboard first
  (a null clipboard is the NullPointerException of `getSubList`, `Cannot invoke "java.util.List.iterator()" because "items" is null`).
- Before: the core went on with an undefined item (it posted an empty paste-style edit, and added the catalogue furniture to the home instead of the group). After: Java's exceptions, in Java's order.
- Proof: the scenarios "paste style without a clipboard item fails at the first item", "paste to group without a clipboard fails ..." (446) and "addFurnitureToGroup and pasteToGroup cast the first selected item to a group" (447), red before.

### HomeController's drop did not cast the item it drops before (2026-12-04, viewcontroller wave, plan 3, Task 7 fix round 1; defect 448)

- Java: `drop(items, view, beforeItem)` on the furniture view calls `getFurnitureController().addFurniture(furniture, (HomePieceOfFurniture)beforeItem)` (`HomeController.java:1660`): a wall or the compass is a ClassCastException naming both classes, a null passes.
- Before: the item was given as it was and the furniture controller answered `IndexOutOfBoundsException: Index: -1, Size: 1`. After: Java's ClassCastException, after the sub list is taken and the update begun, as in Java.
- Proof: the scenario "drop before an item of the furniture list that is not a piece fails the cast" (a wall and the compass), red before.

### HomeController's drop and dropFiles kept double offsets (2026-12-04, viewcontroller wave, plan 3, Task 7 fix round 1; defect 449)

- Java: `drop(List, float, float)`, `drop(List, View, float, float)`, `drop(List, View, Level, float, float, Float)` and `dropFiles(List, float, float)` (`HomeController.java:1540, 1548, 1557, 1640-1642, 1709`) take floats; `PlanController.moveItems` moves a wall's start point by `wall.getXStart() + dx`, and `keepDoorAndWindowDepth` is `dx == 0 && dy == 0 && destinationView == null`.
- Before: the doubles were used: 40 walls dropped on the plan with double offsets moved to `-11.89496` where Java moves to `-11.894962`, and an offset of 1e-50 (a float zero) magnetized the depth of a dropped door that Java keeps. After: `Math.fround` at the entry of `addPastedItems`, of the drop at a level (the `Float dz` too) and of `dropFiles`. The first sweeps dropped pieces only, which round their own parameters (ruling V3-T7-9 of the first report, withdrawn).
- Proof: the scenarios "walls dropped with double offsets are moved by the floats of the offsets" and "an offset that is a float zero keeps the depth of a dropped door", red before; `sweeps.txt` (400 random states, 300 drops, 400 drops at a level) now a fixture.

### HomeController, the rest of Task 7 (2026-12-04, viewcontroller wave, plan 3)

- The controller matches OpenJDK 21 line by line (`tests/unit/fixtures/home-controller/java-output.txt`, `scenarios.txt`; the commands are described in `tests/unit/support/hc-scenarios.mjs`, the program is the `#` lines of the fixture): 116 scenarios, 2 divergences and the 3 sweeps of `sweeps.txt` (400 random states of selection, focus, clipboard, level and preferences, 300 drops with double offsets, 400 at a level; `java-sweeps.txt`), plus the hand tests of the adapter's replacements (`HomeController.test.mjs`), at the end of fix round 1 (108 scenarios at 8d9a882; the first drop sweeps were scratch and dropped pieces only). Defects 440-447 (440 `c713fae`, 441 `f63c578`, 442 `0d85f22` and `63b6534`, 443 `2b972f4`, 444 `4db407e`, 445 `682b3aa`, 446 `686b566`, 447 `bb00326`, 448 `63e4cb2`, 449 `cf04059`).
- Three mismatches this task reached are not HomeController's and are carried, each pinned by a test (docs/REFACTOR.md, items 61-63, V3-T7-3 to V3-T7-5): `LengthUnit.js` magnetizes lengths with doubles (page code); `PlanController.ts` scales the size in plan of a resized piece with doubles (plan 4's file); the vendored `swingundo.js` returns `"Undo "` with a space for an empty name (page code).
- The adapter's replacements are tested as written (V3-T7-1): the 18 I/O methods replaced with empty bodies, `getVersion` (`" JS"`), `storeCamera` (the date of the day in the user's language), the recent homes (`HomeRecorder.exists` is erased: no home exists).
- Wrong on some points of the commit messages (commits are never amended): c3793e7 explains the rise of HomeController's branch total (482 to 730) by "the sweep of dispatch and listener wrappers now counts": V8 reports the branches of a function only once it has run, so the total grows with the coverage; c713fae cites `HC:2210-2231` for the zoom, which is `HomeController.java:3094-3109`;
  2b972f4 gives "5 failing lines" for the red run of defect 443 (not counted; 2 scenarios failed); 8d9a882 says 107 scenarios (the fixture holds 108); 686b566 says the model's `getSubList` already answers the null clipboard of pasteToGroup as Java does (not checked: the scenario passed before and after, which only says its output, stripped of the runtime's message, was Java's);
  3b58258 gives a cause for the one branch Home.ts lost in its coverage ("the removed code was the only caller that took one branch of getSubList"): it was not looked for. 0d85f22 was committed although its gate had failed on the typing ratchet (an `any` for the first item of defect 442), fixed by 63b6534.
- Fix of the harness found while writing the scenarios: the program printed `Undo ` with a space only for the core (item 63); `UserPreferences.isActionTipIgnored` answers true in Java and in the page's preferences, so no scenario reached the tip of `setMode` until the double of both programs showed the tips until they are ignored (5444217).
- Fix round 1 (the review of 3422e59; `docs/REFACTOR.md`, V3-T7-F1 and V3-T7-F2): e43844c says HomeController.ts "has no any": it had 11 (and the converted idioms of the enabled-actions and paste code) until a3bf6cb, and nothing counted them: the strict list checked `tsc --strict` only. `bin/lib/strict-check.mjs --check`
  now fails a listed file that holds an `any` (the ratchet's count), and every other listed file is at 0. Defects 448 and 449 above; the message-only change of the background image toggle (28f8bb2: `Cannot invoke "...BackgroundImage.getImage()" because "backgroundImage" is null`, a scenario on the exactMessages list); `__class` and `__interfaces` on the nested classes as the other controllers' have them.
  Item 42's HomePrint and BackgroundImage uses: nothing to round (V3-T7-F2). Wrong in this round's messages: a3bf6cb says "the 155 scenarios and hand tests pass", the count of stage 3's run, not measured at that commit. 0d85f22's failed gate stays as disclosed above.

### PlanController's flips computed their floats in doubles (2026-12-04, viewcontroller wave, plan 4, Task 2; defect 450)

- Java: the flips (`PlanController.java:1112-1432`) are float code: `float symmetryX = (minX + maxX) / 2`, `axisCoordinate * 2 - piece.getX()`, `(float)Math.PI - piece.getAngle()`, `getNameXOffset() - baseOffset * (float)Math.sin(getNameAngle())` and `getTextBaseOffset`'s `(textBounds [last][1] + textBounds [0][1]) / 2`, each operation rounded to a float.
- Before: `doFlipItems`, `flipItem`, `flipPieceOfFurnitureName` and `getTextBaseOffset` computed in doubles and left `Math.PI` a double: a selection whose bounds sum rounds in floats (a piece at 1 and one at 1.0000001) was mirrored about a symmetry axis that is not Java's float, and every later float derived from it moved with it (`304.4334 100.0` against `100.00001` after an undo; `108.72055` against `108.72054` in the vertical flip of a group's name offsets).
- After: the sum and the quotient are rounded as Java's float operations are (`Math.fround(Math.fround(minX + maxX) / 2)`), `PlanController.mirror(axis, value)` is Java's `axis * 2 - value`, `(float)Math.PI` is `Math.fround(Math.PI)`, and the sine and cosine products and differences of the name offsets and the text base offset round at each step.
- Proof: the scenarios of the flips (a piece, a door and a group; a wall with neighbours outside the selection; rooms, polylines, dimension lines, labels and the compass, horizontally and vertically; the symmetry axis), red before, printed by OpenJDK 21 in `tests/unit/fixtures/plan-controller/java-output.txt`.

### PlanController.joinSelectedWalls did not throw for fewer than two walls (2026-12-04, viewcontroller wave, plan 4, Task 2; defect 451)

- Java: `joinSelectedWalls` sorts the selected walls by their distance to the first free wall and takes `selectedWalls.get(1)` (`PlanController.java:1463-1479`): with fewer than two selected walls (one wall, or none) that `get(1)` throws `IndexOutOfBoundsException: Index 1 out of bounds for length N`.
- Before: `selectedWalls[1]` was `undefined`, the second wall stayed null and the call did nothing, posting no edit and throwing nothing. After: the exception, with Java's message, thrown after the sort as in Java.
- Proof: the scenarios "walls that cannot be joined are left alone" (one selected wall) and "joining with no free wall in the selection fails on the first wall that is not there" (an empty selection), printed by OpenJDK 21, red before.

### PlanController's wall sort compared by subtraction (2026-12-04, viewcontroller wave, plan 4, Task 2; defect 452)

- Java: the comparator of the walls sorted by their distance to the first wall returns `Double.compare(closestPoint1, closestPoint2)` (`PlanController.java:1474`), which orders NaN after every other value and equal to itself.
- Before: `PlanController$0.compare` returned the difference of the two distances (`/* compare */(a - b)`, one of item 6's arrows), which is NaN for a wall with a NaN coordinate and which a sort treats as equal to everything: the second wall of the sort, hence the join, was another wall (a wall ending at NaN joined the first wall where Java joins the nearest one).
- After: `Double.compare` (the bridge of `core.js`), as `FurnitureController` already uses it. The other arrows of item 6 are stage 2's.
- Proof: the scenario "the walls sorted by their distance to the first wall are compared as Double.compare does, a wall with a NaN end being the largest", red before: a wall with a NaN end is the witness (the distances of ordinary walls are never NaN, -0 or infinite).

### PlanController.joinSelectedWalls computed the angles of the walls from double differences (2026-12-04, viewcontroller wave, plan 4, Task 2; defect 453)

- Java: `joinSelectedWalls` computes the angle of each wall as `Math.atan2(walls [i].getYEnd() - walls [i].getYStart(), walls [i].getXEnd() - walls [i].getXStart())` (`PlanController.java:1483-1486`): the differences are floats, rounded before they reach `atan2`.
- Before: the differences were doubles, so two walls whose angles differ by about 1 degree (the parallelism limit `Math.PI / 360`) were judged parallel or not by exact differences: a wall from (0.1685, 0.2355) to (1.0000004E8, 872687.375) was joined to a horizontal wall by the core where Java finds them parallel and joins nothing, and a wall from (0.1274, 0.2142) to (1.0000002E8, 872687.125) was left alone where Java joins it (the same kind of difference as defects 377 and 385).
- After: `Math.fround` of each difference.
- Proof: the scenario "two walls are parallel or not by the float differences of their coordinates, as Java computes them" (two witnesses found by a scratch search near the limit, one the wall Java joins, the other the wall it does not), red before.

### PlanController.computeIntersection computed its floats in doubles (2026-12-04, viewcontroller wave, plan 4, Task 2; defect 454)

- Java: `computeIntersection` (`PlanController.java:3120-3152`, package method, reached by `joinSelectedWalls` and by the furniture magnetism) is float code: `float alpha1 = (yPoint2 - yPoint1) / (xPoint2 - xPoint1)`, `float beta1 = yPoint2 - alpha1 * xPoint2`, `x = (beta2 - beta1) / (alpha1 - alpha2)`, `y = alpha1 * x + beta1`, the `Math.abs(alpha1 - alpha2) > 1E-5` test and the `alpha1 / alpha2 > 1.004` ratio, each operation rounded to a float.
- Before: all of it was computed in doubles: for the nearly parallel walls (0,0)-(100,0) and (0.1274, 0.2142)-(1.0000002E8, 872687.1) the join point was `-24.41749` where Java gives `-21.485373` (an ill-conditioned quotient of two differences of nearly equal floats).
- After: every operation takes `Math.fround`. The method belongs to the region of Task 3 (the magnetism of furniture reaches it too); it is fixed here because the join of Task 2 reaches it, and Task 3 finds it done.
- Proof: the scenario "two walls are parallel or not by the float differences of their coordinates, as Java computes them", red before (with the angles already fixed, defect 453), printed by OpenJDK 21.

### PlanController's text size factor and rounding were doubles (2026-12-04, viewcontroller wave, plan 4, Task 2; defect 455)

- Java: `increaseTextSize` is `applyFactorToTextSize(1.1f)`, `decreaseTextSize` is `applyFactorToTextSize(1 / 1.1f)`, and each new size is `Math.round(oldStyle.getFontSize() * factor)` (`PlanController.java:2142-2200`): a float factor, a float product, then `Math.round(float)`.
- Before: the factors were the doubles `1.1` and `1 / 1.1` and the product a double: a text of size 8.25 shrank to 8 where Java's float product 7.4999995 rounds to 7 (also 30.25, 63.25 and 68.75, which Java takes to 27, 57 and 62 and the core to 28, 58 and 63).
- After: `Math.fround(1.1)`, `Math.fround(1 / Math.fround(1.1))` and `Math.roundToInt(Math.fround(size * factor))` (the bridge of `core.js` for `Math.round(float)`, which returns an int: a size of -0.183173 enlarged to -0.2 is 0.0 in Java and was -0.0 with JavaScript's `Math.round`, which a scratch fuzz run found).
- Proof: the scenario "the text size is increased and decreased by a float factor and rounded as Java rounds a float" (a label, a piece, a room's name and area, a dimension line, a size that rounds to zero), red before; the witness sizes come from a scratch search over sizes in steps of 0.25, replayed by the scenario.

### PlanController's entry points kept the doubles given as float parameters (2026-12-04, viewcontroller wave, plan 4, Task 2, with fix round 1; defect 456)

- Java: the entry points of the controller take float parameters: `pressMouse(float x, float y, ...)`, `releaseMouse(float x, float y)` (`:470`), `moveMouse`, `moveSelection(float dx, float dy)`, `zoom(float factor)` and `setScale(float scale)` (`PlanController.java:386, 434, 477, 487, 2298`). Java's call converts a double argument to the float, and the controller keeps and passes on floats (`getXLastMousePress()` returns a float).
- Before: the doubles were kept as they were: a press at (10.123456789, 20.987654321) was remembered, passed to the state and read back as `10.123456789`, where Java reads `10.123457`; `setScale(0.1234567891)` set, fired and stored that double (fix round 1 found this entry round, added with the others and missing from the first version of this section).
- After: `Math.fround` at the entry of the 8-argument `pressMouse` (the shorter overloads call it), of `releaseMouse`, `moveMouse`, `moveSelection`, `zoom` and `setScale` (V1-T7-1, T6-4). `releaseMouse` takes the same round (T6-4 is unconditional): it was left out in a first fix round for want of a witness, and the review found one, through the label hit test, which intersects the text bounds with `x - textMargin` in the controller.
- Proof, each red when its round is reverted alone: `releaseMouse` ("a release at a double just outside a label's text bounds selects nothing, as the float does": a label at 1000000, released at `d:999978.005`, which Java's float 999978.0 leaves unselected and the doubles select), "the last mouse press and move are kept, with the keys held and the pointer" (`pressMouse`, `moveMouse`), "the scale is kept in the minimum and maximum, in floats, in the home and the observer camera" (`setScale d:0.1234567891`), "the entry points round the doubles they are given before the selection and the scale use them" (`moveSelection` of a wall by `d:4.033634323`, whose sum with 100 rounds to another float in doubles, and `zoom d:1.123456789`).

### PlanController.getMinimumScale returned a double (2026-12-04, viewcontroller wave, plan 4, Task 2; defect 457)

- Java: `getMinimumScale()` returns `0.01f` (`PlanController.java:2277-2279`), and `setScale` clamps the scale to it.
- Before: it returned the double `0.01`, so a scale below the minimum became a double 0.01 that is not a float (shown `double(0.01)`; the view's scale, the event and the stored property were all that double). After: `Math.fround(0.01)`.
- Proof: the scenario "the scale is kept in the minimum and maximum, in floats, in the home and the observer camera" (`setScale 0.001`), red before.

### PlanController.setScale divided by a double for the plan scale of the observer camera (2026-12-04, viewcontroller wave, plan 4, Task 2; defect 458)

- Java: `setScale(float scale)` gives the observer camera the plan scale `scale < 0.4 ? 0.4f / scale : 1f` (`PlanController.java:2307`): a float division by the float `0.4f`.
- Before: `0.4 / scale` divided the double 0.4, and `setPlanScale` rounded the quotient, which is not the float quotient: at the scale 0.0102 the camera's plan scale was `39.215683` where Java gives `39.215687` (its width, depth and height, which `ObserverCamera` derives from it, differed in the last digits too).
- After: `Math.fround(Math.fround(0.4) / scale)`. A scratch search over the scales from 0.01 to 0.4 found the witnesses (0.01005, 0.0102, 0.01025 ...), of which the scenario replays 0.0102.
- Proof: the scenario "the scale is kept in the minimum and maximum, in floats, in the home and the observer camera" (`setScale 0.0102`), red before.

### PlanController.setScale stored the scale as a double's text (2026-12-04, viewcontroller wave, plan 4, Task 2; defect 459)

- Java: `setScale` stores the scale in the home as `String.valueOf(scale)` (`PlanController.java:2312`), a float's `Float.toString` (`0.3003`), which the next controller reads back through `home.getNumericProperty`.
- Before: `String(scale)` printed the double the float holds (`0.3003000009179111`). After: `Float.toString(scale)` (the bridge of `core.js`).
- Proof: the scenario "the scale is kept in the minimum and maximum, in floats, in the home and the observer camera" (`getProperty` of the scale after `setScale d:0.1234567891` and the zoom), red before.

### PlanController accepted a null property (2026-12-04, viewcontroller wave, plan 4, Task 2; defect 460)

- Java: `addPropertyChangeListener(Property property, ...)` and `removePropertyChangeListener(Property property, ...)` call `property.name()` (`PlanController.java:323-333`): a null property is a `NullPointerException` (item 38, V1-T6-R1).
- Before: the null went to `PropertyChangeSupport`, which took it as "every property" and added or removed a listener of all of them. After: the `NullPointerException` with OpenJDK's message (`Cannot invoke "com.eteks.sweethome3d.viewcontroller.PlanController$Property.name()" because "property" is null`), as the other controllers have it (defects 318-324, 348-388, 433).
- Proof: the scenario "a null property given to addPropertyChangeListener or removePropertyChangeListener is a NullPointerException" (on the exact-message list of the test), red before. Item 38 is closed for every controller.

### PlanController.splitSelectedWall added a null height (2026-12-04, viewcontroller wave, plan 4, Task 2; defect 461)

- Java: `splitSelectedWall` computes `Float heightAtMiddle = (splitWall.getHeight() + splitWall.getHeightAtEnd()) / 2` when the wall has a height at end (`PlanController.java:1818-1821`): a wall with a height at end and no height of its own unboxes a null `Float`, a `NullPointerException` (`Cannot invoke "java.lang.Float.floatValue()" because the return value of "com.eteks.sweethome3d.model.Wall.getHeight()" is null`) thrown after the two new walls were added and moved: the home keeps them, as Java does.
- Before: `null + 180` is 180 in JavaScript, so the split went through with half of the height at end. After: the exception at that point, with Java's message; the sum and the quotient round as the floats Java adds and halves.
- Proof: the scenario "a wall with a height at end but no height of its own cannot be split, a wall with neither is" (on the exact-message list: the home keeps the two walls Java had added), red before.

### PlanController.splitSelectedWall summed the middle point in doubles (2026-12-04, viewcontroller wave, plan 4, Task 2 fix round 1; defect 462)

- Java: `splitSelectedWall` makes `float xMiddle = (xStart + xEnd) / 2` and `float yMiddle = (yStart + yEnd) / 2` (`PlanController.java:1787-1788`): a float sum that overflows to `Infinity` is halved to `Infinity`.
- Before: the sum was a double, so a wall from 3.0E38 to 3.2E38 was split at the finite 3.1E38 where Java's `xMiddle` is `Infinity` (the new walls ended and started at `Infinity`; the review of Task 2 found it).
- After: `Math.fround(Math.fround(xStart + xEnd) / 2)`, as the flips' symmetry axis (defect 450) and the height at the middle.
- Proof: the scenario "the middle of a split wall is a float sum halved, infinite when the float sum overflows" (both coordinates), printed by OpenJDK 21, red before.

- Wrong on some points of the commit messages of Task 2 (commits are never amended): aab9def is a `test(core)` commit that removed `releaseMouse`'s entry round, a behaviour change (settled by the commit of defect 456's restored round, which also replaces its two scenario lines); a3b6c14 explains its one-branch coverage drop (PlanController.ts branches 1981 of 2587 to 1980 of 2586) by the removed map's wrapper branch,
  which was not looked for: the measured cause is the untaken `else if ... else throw` arm of the `createDimensionLine` dispatcher (`PlanController.ts:4295:9-4297:51`), which V8 reports as one coarse range that merged away once the scenario process also made the two-argument call: nothing lost coverage.
  538ddfa (defect 456's restored round) repeats the mistake: its message explains its two-branch drop (1980 of 2586 to 1978 of 2584) by "two branch arms the new scenario does not" run, and the arms were not identified. The measured cause (task 2's second re-review, from c8's branch maps at a3b6c14 and 538ddfa): in `RectangleSelectionState.releaseMouse` (`PlanController.ts:11806:108-11818:21` at 538ddfa) the `else` arm and the `for` body kept their lines at 3 runs each, the same count as the `contains` arm, and V8 reports ranges of equal counts as one: three branches counted as one. No arm lost coverage.
  91851aa (Task 3, fix round 1) says four region branches now have scenarios: the c8 branch map after it shows `addLevelAtSameElevation` on an empty home and the Float-zero arc arm (`PlanController.ts` `:3507`, `:2597`) covered, and the `Point2D.distance` arms of a wall side with x equal to y (`:2508-2509`) and the right-side width loop of a mirrored shelf box (`:3187`) still not reached; they stay for Task 7 with the region's other uncovered operands.
  54ffb8b is typed `test(core)` but edits the core (it drops the side-by-side margin's redundant `Math.fround`, behaviour-neutral): `refactor(core)` would have said so.
  91851aa also deleted 424 lines of `docs/REFACTOR.md`: the whole "Next plan (viewcontroller plan 4): carried from plan 3" section (items 1-71) and the heading of "Rulings of plan 3", through a replacement that ran past the ruling it meant to replace; its message does not say so. Restored by the commit that follows f60ee43, which keeps the intended edits (V4-T3-1, V4-T3-9, V4-T3-F1); `git diff c28d714 -- docs/REFACTOR.md` shows only those.
  Task 4's own: eb802ae (the TreeMap rewrite) says its scenarios are "below" (they came in the next commit, 8ccbc68), and explains its function drop (PlanController.ts functions 1075 to 1073, covered 746 to 746) by "the four closures": the four never-run `getKey` and `getValue` closures go, but the rewrite also removes the covered helper arrows of the two `put`/`size`/`values`/`keySet` blocks and adds the `forEach`, `sort` and `map` arrows, so the net figure is not those four alone (the covered count did not move). 24ab639 says the "352 scenarios" were played on each mutant: `scenarios.txt` held 344 then (the test run counted 353 tests, the divergence and harness tests included).

### PlanController built its rectangles and the points of its area paths with doubles (2026-12-04, viewcontroller wave, plan 4, Task 3; defect 463)

- Java: `getRotatedRectangle` appends `new Rectangle2D.Float(x, y, width, height).getPathIterator(rotation)` to a `GeneralPath` (`PlanController.java:3626-3632`): the rotation is made around the float sums `x + width / 2` and `y + height / 2`, and every corner is stored as a float. `getPath(Area)` and `getAreaPaths` read the points of an area's iterator with `currentSegment(float[])` (`:8521-8550`, `:8601-8613`), each a float.
- Before: the rectangle kept the doubles of its rotated corners around a double centre and the two readers kept the doubles the area iterator wrote, so the rectangles and paths the magnetism and the room paths build were off by the last bit of a float. A float parameter of `getRotatedRectangle` was not rounded either.
- After: `getRotatedRectangle` rounds its five parameters (T6-4) and the centre's float sums and returns `Path2DFloat.rectangle(...)` (the bridge of defects 168-173); `getPath(Area)` and `getAreaPaths` round each point they read (`getPathPoints` reads paths whose points are floats already: ruling V4-T3-2, which also says why these helpers of `:8461-8620` are fixed in this region's task).
- Proof: of the 11 float steps of the defect's methods (each `Math.fround(` of them, as of fix round 2) 11 are pinned: reverting one alone turns a scenario red; the other 0 are listed one by one, with the reason, in `tests/unit/fixtures/plan-controller/float-steps.txt` and in ruling V4-T3-9. 2 scenarios are added by this commit, 2 of them red before the fix (seen: run on the previous commit's core), all printed by OpenJDK 21.

### The magnetised furniture of PlanController computed its floats in doubles (2026-12-04, viewcontroller wave, plan 4, Task 3; defect 464)

- Java: `adjustPieceOfFurnitureOnWallAt` (`PlanController.java:2671-2939`), `getReferenceWall` (`:2949`), `getClosestPath`, `adjustPieceOfFurnitureElevation` (`:3161`), `adjustPieceOfFurnitureSideBySideAt` (`:3253`), `adjustPieceOfFurnitureInShelfBox` (`:3423`) and `isIntersectionEmpty` (`:3597-3624`) declare their positions, distances, margins and elevations `float`: each sum, product and compound assignment (`xPiece += sinWallAngle * (...)`) rounds to a float, the literals are floats (`0.00075f`, `0.001f`, `0.01f`, `1E-4f`), the shelf points are `Point2D.Float`, the margin squares (`:2715-2716`, item 10's first half) and the rectangles are built from float sums, and `atan2` takes float differences.
- Before: every one of those steps was a double, so a dropped piece, door or shelf item ended a few ulps from Java's (the 10 in 200 random drags of item 64, and item 24's float parameters at the call sites) and an area test could flip on a touching margin.
- After: each step rounds as Java's expression does (`Math.fround` at each float operation or assignment, none where the value flows straight into a callee that rounds at entry, and none for an exact halving or doubling), the float parameters are rounded at entry (T6-4), the bounds of the adjusting block come from `Path2DFloat.createTransformedShape`, the shelf points are rounded after the transform, and the side cache is read as before. `adjustPieceOfFurnitureOnWallAt`'s second wall loop, a copy of the first one with the same condition (`:2694-2708`), is removed: it can never find a wall (ruling V4-T3-1).
- Proof: of the 121 float steps of the defect's methods (each `Math.fround(` of them, as of fix round 2) 78 are pinned: reverting one alone turns a scenario red; the other 43 are listed one by one, with the reason, in `tests/unit/fixtures/plan-controller/float-steps.txt` and in ruling V4-T3-9. 38 scenarios are added by this commit, 37 of them red before the fix (seen: run on the previous commit's core), all printed by OpenJDK 21.
- Fix round 2: the second elevation sum of the side-by-side test (`Math.fround(pieceElevation + piece.getHeightInPlan()) > homePieceElevation`) is pinned by the scenarios "a piece beside another one, its elevation plus its height rounds to the top of the other, stays where it is" (elevations near 524288, where the float sum 524288.03125 rounds to 524288: Java and the core leave the piece, the core without the round moves it) and its control; the side-by-side margin (`2 * PIXEL_MARGIN / getScale()`) no longer rounds, as its only uses are the thickness argument of `new Wall(...)`, which `Wall`'s constructor rounds at entry (ruling V4-T3-F2).

### The dimension lines of PlanController computed their floats in doubles (2026-12-04, viewcontroller wave, plan 4, Task 3; defect 465)

- Java: `getDimensionLinesAlongWall` (`PlanController.java:2991-3108`) takes float differences for the angle of a room side, float offsets (`-(float)distance - 10 / getView().getScale()`) and drops the lines shorter than the float `0.01f` (`:3100`, item 11's half); `getMeasuringDimensionLineAt` intersects the room path with the float square `x - margin ... 2 * margin` (`:3651`, item 10's second half) and `getDimensionLineBetweenPoints(At)` rounds `margin * margin`, the atan2 differences and the end point (`:3675-3742`); `getSelectionMargin` divides to a float (`:4983`).
- Before: all doubles: a line whose float length is exactly `0.01f` was dropped, a margin square or an end point differed in the last bit.
- After: the float steps, the float parameters at entry (the arrays through `Float.toFloatArray`), `Math.fround(0.01)` and the float margin.
- Proof: the scenario "a dimension line of 0.01 centimetre along a wall is kept" (the `0.01f`, item 11's half: red before); and, added by fix round 1, "the measuring dimension line is asked at a point the float margin square leaves out" on each axis (item 10's second half: a wall at 1000000, where the float grid is 0.0625; Java's `getMeasuringDimensionLineAt` answers null, the doubles' square answers a line; each `Math.fround` of `x - margin` and `y - margin` and the one of `getSelectionMargin`, with the scales 0.3, 0.7664670348167419 and 0.08882720023393631 whose `4 / scale` is not a float, was reverted alone and turned the scenarios red). Of the 29 float steps of the defect's methods (each `Math.fround(` of them) 20 are pinned: reverting one alone turns a scenario red; the other 9 are listed one by one, with the reason, in `tests/unit/fixtures/plan-controller/float-steps.txt` and in ruling V4-T3-9.

### PlanController.computeRoomPointsAt computed its door steps in doubles (2026-12-04, viewcontroller wave, plan 4, Task 3; defect 466)

- Java: `computeRoomPointsAt` (`PlanController.java:4318-4478`) works in floats: `epsilon = 0.05f`, `deeperDoor.setDepthInPlan(depth + 4 * thickness)`, `doorMiddleY = door.getY() + door.getDepth() * (-0.5f + wallDistance + wallThickness / 2)`, the `float[]` of the door middle points turned by `AffineTransform.transform(float[], ...)`, the float square `roomPath.intersects(x - epsilon / 2, ...)`, the halves `(a + b) / 2` stored in the float points, and the door step path `Path2D.Float.createTransformedShape`.
- Before: all doubles (the points of a room made by a click between walls with doors ended a few ulps from Java's).
- After: the float steps, `Path2DFloat.transformed` for the float array (the bridge is now declared in `sweethome3djs.d.ts`) and `Path2DFloat.createTransformedShape`.
- Proof: of the 25 float steps of the defect's methods (each `Math.fround(` of them, as of fix round 2) 11 are pinned: reverting one alone turns a scenario red; the other 14 are listed one by one, with the reason, in `tests/unit/fixtures/plan-controller/float-steps.txt` and in ruling V4-T3-9. 8 scenarios are added by this commit, 8 of them red before the fix (seen: run on the previous commit's core), all printed by OpenJDK 21.
- Fix round 2: the x operand of the first door step square of the `intersectionCount == 2` loop (`roomPath.intersects(Math.fround(intersectionPoints[i][0] - epsilon / 2), ...)`) is pinned by the scenario "the room points of a room whose door steps meet the float squares, at coordinates where the float grid is wide" (the first scenario of the generator kept in `witness-search-generator.txt`: Java answers 8 points, the core without that round 12). The nine other squares of the function stay without a witness (`float-steps.txt`: also replayed on generator 12 as corrected).

### PlanController's name hit tests trimmed with JavaScript's trim (2026-12-04, viewcontroller wave, plan 4, Task 3 and fix round 1; defect 467)

- Java: `getName().trim().length() > 0` in `getRoomNameAt`, `getRoomRotatedNameAt` (`PlanController.java:4516-4557`) and in the piece's `getPieceOfFurnitureNameAt` and `getPieceOfFurnitureRotatedNameAt` (`:5485-5495`): `String.trim` removes the characters up to U+0020 only.
- Before: JavaScript's `trim` also removes U+00A0 and U+2003 and keeps U+0001, so a room or a piece named with a non-breaking space had no name for the hit test and one named `\u0001` had one.
- After: `JavaString.trim` (defect 370) at the four sites (the two piece sites in fix round 1).
- Proof: the scenarios "a room named with a non-breaking space or a control character is named" (rotated site, at the room's centre) and, from fix round 1, "... is hit at its name centre" (`getRoomNameAt` at `200 110`, where Java answers `r1` for U+00A0) and the piece scenario "a piece named with a non-breaking space ... is hit at its name centre and its name angle point"; each site's `JavaString.trim` was reverted alone and turned a scenario red (measured; the piece scenario was red before the fix: Java `R p1`, the core `R null`).

### The hit tests of walls and rooms in PlanController kept doubles (2026-12-04, viewcontroller wave, plan 4, Task 3; defect 468)

- Java: the margins of the hit tests are floats (`WALL_ENDS_PIXEL_MARGIN / getScale()`, `getIndicatorMargin()`), the hit tests take float coordinates, `getRoomRotatedNameAt` and `getRoomRotatedAreaAt` give `isTextAnglePointAt` the float sums `room.getXCenter() + room.getNameXOffset()` (`:4547-4548`, `:4591-4592`; item 71's first half), `createWall`, `createRoom` and `startDraggedItems` take float parameters and `0.1f` (`:2607-2630`).
- Before: the margins were doubles, a hit test at the float margin answered the other way, and the text bounds asked of the view at a room's name or area held the double sum (`2116009.9299998283` where Java gives `2116010.0`).
- After: float margins, entry rounds, float sums; the divergence scenario of item 71 for the room's name moves to `scenarios.txt`.
- Proof: of the 37 float steps of the defect's methods (each `Math.fround(` of them, as of fix round 2) 15 are pinned: reverting one alone turns a scenario red; the other 22 are listed one by one, with the reason, in `tests/unit/fixtures/plan-controller/float-steps.txt` and in ruling V4-T3-9. 8 scenarios are added by this commit, 8 of them red before the fix (seen: run on the previous commit's core), all printed by OpenJDK 21.

### PlanController.addLevel summed the elevation of a new level in doubles (2026-12-04, viewcontroller wave, plan 4, Task 3; defect 469)

- Java: `float newLevelElevation = levels.get(levels.size() - 1).getElevation() + newWallHeight + newFloorThickness` (`PlanController.java:3797`): two float additions.
- Before: one double sum, rounded once by `Level`.
- After: the first sum rounds to a float, then the second; `createLevel` rounds its float parameters at entry.
- Proof: of the 5 float steps of the defect's methods (each `Math.fround(` of them, as of fix round 2) 1 are pinned: reverting one alone turns a scenario red; the other 4 are listed one by one, with the reason, in `tests/unit/fixtures/plan-controller/float-steps.txt` and in ruling V4-T3-9. 1 scenario is added by this commit, 1 of them red before the fix (seen: run on the previous commit's core), all printed by OpenJDK 21. The levels' other scenarios (addition with and without level 0, at the same elevation, viewability, deletion with one level left, the background image, undo and redo; item 59) pass at bb90e71 and are in the first commit of the task.

### PlanController's size-in-plan listener scaled in doubles (2026-12-04, viewcontroller wave, plan 4, Task 3; defect 470)

- Java: when the plan view cannot give the size of a piece, the listener scales its size in plan by `scale = piece.getWidth() / oldWidth`, `scale * piece.getWidthInPlan()` and the same for the depth and the height (`PlanController.java:2536-2538`): floats.
- Before: doubles (a door of 200.3 resized from 90.04 to 90 in a group had a height in plan of 200.21101, Java's is 200.21103).
- After: `Math.fround` of the quotient; each product goes straight into the receiver that rounds it (fix round 2); the divergence scenario of `home-controller` moves to its `scenarios.txt`.
- Proof: of the 1 float steps of the defect's methods (each `Math.fround(` of them, as of fix round 2) 1 are pinned: reverting one alone turns a scenario red; the other 0 are listed one by one, with the reason, in `tests/unit/fixtures/plan-controller/float-steps.txt` and in ruling V4-T3-9. 2 scenarios are added by this commit, 2 of them red before the fix (seen: run on the previous commit's core), all printed by OpenJDK 21.
- Fix round 2: the three products no longer carry a `Math.fround`: each goes straight into `setWidthInPlan`, `setDepthInPlan` or `setHeightInPlan`, which round at entry (the quotient's round stays and is pinned; ruling V4-T3-F2).

### PlanController's room point edits kept doubles where Java takes floats (2026-12-04, viewcontroller wave, plan 4, Task 4; defect 471)

- Java: the five room point edits take `float x, float y` (`PlanController.java:4642`, `:4651`, `:4713`, `:4726`, `:4782`). `addPointToSelectedRoom` measures the point against every side with
  `Line2D.ptSegDistSq(point[0], point[1], nextPoint[0], nextPoint[1], x, y)` and picks the first side with the smallest distance (`:4782-4806`): the distances are those of the float point.
- Before: the core kept the double it was given, so a point whose double sits beside a float tie went after another side (a point at (-9.9999618, -10.0000020) of a 223 by 136 room: Java's
  float point is equidistant from the top and the left side and goes after the top one, the core's double after the left one; and a point 55.12345678, 0.1 beside a 10, 10 corner).
- After: `Math.fround` of x and y at the entry of the five methods.
- Proof: of the 10 float steps of the defect's methods (each `Math.fround(` added by this commit), the fix round of Task 4 re-measured them on its tree (ruling V4-T4-F2): 8 are pinned (reverting one alone turns a
  scenario red: x and y of `isRoomPointDeletableAt`, `deletePointFromSelectedRoom`, `isRoomPointsComputableAt` and `addPointToSelectedRoom`; the first three by the scenarios of designed probes at the doubles beside
  the margin's edge, whose receivers `Room.getPointIndexAt` and `Room.containsPoint` do not round) and 2 are not: `recomputeSelectedRoomPoints`' x and y, rounded again by `computeRoomPointsAt` (defect 466). The first
  version of this section said that every receiver rounds again: it was wrong. Each step is listed with its status in `tests/unit/fixtures/plan-controller/float-steps.txt`. 2 scenarios are added by this commit, both red
  before the fix (seen: the first run on the previous commit's core differs on the points of `Room.POINTS`; the second on its 5 differing lines), printed by OpenJDK 21.

### PlanController compared room points as JSON text where Java compares float bits (2026-12-04, viewcontroller wave, plan 4, Task 4; defect 472)

- Java: `isRoomPointsComputableAt` answers `roomPoints != null && !Arrays.deepEquals(room.getPoints(), roomPoints)` (`PlanController.java:4713-4720`); `Arrays.deepEquals` on two `float[][]` compares
  each row with `Arrays.equals(float[], float[])`, which compares `Float.floatToIntBits`: `-0.0f` differs from `0.0f` and NaN equals NaN.
- Before: `JSON.stringify(room.getPoints()) === JSON.stringify(roomPoints)`, which writes `-0` as `0` and NaN as `null`: a room whose last point is (-0, 0) where the walls give (0, 0) was
  "equal", so the popup menu offered no recompute (Java offers it).
- After: `Arrays.deepEquals(room.getPoints(), roomPoints)`, the core's bridge that `Room.setPoints` already uses (defect 78).
- Proof: the scenario "a room whose points equal the computed ones but for the sign of a zero is still computable and recomputed", printed by OpenJDK 21 (the answer is `true`), red before.
  No `Math.fround` is added or removed.

### PlanController's post methods compared old values that were not floats (2026-12-04, viewcontroller wave, plan 4, Task 4; defect 473)

- Java: the `post*` methods of the edits (`PlanController.java:6877`, `:6921`, `:6969`, `:7037`, `:7204`, `:7263`, `:7308`, `:7362`, `:7416`, `:7460`, `:7514`, `:7558`, `:7610`, `:7682`, `:7754`, `:7923`,
  `:7967`, `:8022`, `:8067`, `:8139`, `:8183`, `:8227`, `:8271`, `:8318`, `:8371`, `:8416`) take the old value as a `float` (or `Float`), read the new one from the item (a float) and post an edit when
  `newValue != oldValue`. `postWallArcExtent` compares two `Float` boxes: `newArcExtent != oldArcExtent && (newArcExtent == null || !newArcExtent.equals(oldArcExtent))`, so a `Float.equals`
  (floatToIntBits: `-0.0f` differs from `0.0f`, NaN equals NaN) decides when the boxes are two objects.
- Before: the old value stayed the double the caller gave, so `0.5000000001` (the float 0.5) differed from the item's 0.5 and an edit was posted for no change; and `postWallArcExtent` used `===`
  (a zero and its negative were equal, NaN was never equal to itself).
- After: `Math.fround` of each float parameter at the entry of the 26 `post*` methods (`oldArcExtent` unless null), and `postWallArcExtent` posts unless both are null or `Object.is` holds (the
  core's `Float.equals`, ruling of plan 3).
- Proof: of the 44 float steps of the defect's methods (each `Math.fround(` added by this commit), 38 are pinned (reverting one alone turns a scenario red); the other 6 are the three plan
  dimensions of the pitch edit and of the roll edit, handed to `setWidthInPlan`, `setDepthInPlan` and `setHeightInPlan`, which round at entry again (listed one by one in
  `tests/unit/fixtures/plan-controller/float-steps.txt`). 30 scenarios are added (28 generated, two per method: a changed value, undone and redone, and a value equal to the float one, which
  posts nothing; one for `postWallArcExtent` with a zero and its negative and NaN; one for `postItemsMove` and `postPieceOfFurnitureMove` with moves of 1e-50, the float 0), 28 of them red
  before the fix (seen: run on the previous commit's core), all printed by OpenJDK 21.
- Fix round 1 (Task 4's review): re-measured with the designed-probe scenarios (ruling V4-T4-F2); the counts and the status of every step are in `float-steps.txt`.

### PlanController's text hit tests computed their floats in doubles (2026-12-04, viewcontroller wave, plan 4, Task 4; defect 474)

- Java: `isItemTextAt` (`PlanController.java:5262-5276`) takes `float xText, yText, textAngle, x, y, textMargin` and tests
  `getPath(textBounds).intersects(x - textMargin, y - textMargin, 2 * textMargin, 2 * textMargin)`: the two differences are float subtractions (item 71, the `:5273` half); `isTextAnglePointAt`
  (`:5496-5522`) takes six floats, averages the bounds as `(textBounds[0][0] + textBounds[1][0]) / 2` and tests `Math.abs(x - anglePointX) <= margin` in floats (item 71, the `:5511` half). The
  callers pass float sums such as `piece.getX() + piece.getNameXOffset()`.
- Before: all six parameters stayed doubles, the sums given to the view's `getTextBounds` were doubles (`double(0.30000000447034836)` where Java passes 0.3), and `x - textMargin` was a double
  subtraction: a point whose float difference with the margin crosses the edge of the text bounds (a room name at 100000, 99960 hit at x = 100010.6640625) was inside the text for Java and
  outside for the core, or the other way round.
- After: `Math.fround` of the six parameters of both methods at their entry, of `x - textMargin` and `y - textMargin`, of the sum of the bounds of the angle point and of the two differences
  (`2 * textMargin` is an exact doubling, and `/ 2` an exact halving except for subnormal floats, which no margin of the plan reaches: neither needs a round).
- Proof: of the 18 float steps of the defect's methods (each `Math.fround(` added by this commit), 10 are pinned (reverting one alone turns a scenario red); the other 8 are listed one by one
  with their reason in `tests/unit/fixtures/plan-controller/float-steps.txt`: the angles and margins the callers pass are floats already, the bounds of the harness's view are x +/- w/2 of one
  float (their sum is a float) and the two differences of the angle test are exact (Sterbenz). 3 scenarios are added (the edges of a room's name given as floats and as doubles, the angle point
  of a label given as doubles, the sums of a piece's name position), each red before the fix (seen: run on the previous commit's core), printed by OpenJDK 21.
- Fix round 1 (Task 4's review): re-measured (ruling V4-T4-F2): `getSelectableItemsAt`'s text steps and the rest are listed in `float-steps.txt` with their status.
- Fix rounds 2 to 4 (Task 4's re-reviews): two of the reasons above were wrong: the differences of the angle test are not exact near the origin (pinned in fix rounds 2 and 3), and the sum of the angle point's
  bounds overflows at 3.0E38 (a label with an empty text: pinned in fix round 4, ruling V4-T4-F3). 10 of the 18 steps are pinned; the 8 others are the angles, points and margins of both methods, which every
  caller passes as floats. `float-steps.txt` has the status of each.

### PlanController moved items by doubles where Java adds floats (2026-12-04, viewcontroller wave, plan 4, Task 4; defect 475)

- Java: `moveItems(List, float dx, float dy)` moves a wall by `moveWallStartPoint(wall, wall.getXStart() + dx, wall.getYStart() + dy, ...)` and every other item by `item.move(dx, dy)`
  (`PlanController.java:6008-6040`); the sums are float additions and the wall's new point a `float` parameter (`:6045-6103`).
- Before: `dx` and `dy` stayed the doubles they were given, so `wall.getXStart() + dx` added the double (a wall at x = 355.37 moved by 8.468551561236382 ended at 363.83853 where Java's float
  addition gives 363.83856), and so did the walls joined to it.
- After: `Math.fround` of `dx` and `dy` at the entry of `moveItems`, `moveAndShowSelectedItems` and `doMoveAndShowItems`, and of the new point at the entry of `moveWallStartPoint` and
  `moveWallEndPoint` (the double sum of two floats rounds once to Java's float sum).
- Proof: of the 10 float steps of the defect's methods (each `Math.fround(` added by this commit), 2 are pinned (`dx` and `dy` of `moveItems`: reverting one alone turns a scenario red); the other 8
  are listed one by one with their reason in `tests/unit/fixtures/plan-controller/float-steps.txt`: their receivers round again. 2 scenarios are added, red before the fix (seen: run on the
  previous commit's core), printed by OpenJDK 21.
- Fix round 1 (Task 4's review): re-measured (ruling V4-T4-F2), see `float-steps.txt`: the pinned ones are unchanged, the steps of `moveWallStartPoint` and `moveWallEndPoint`, `moveAndShowSelectedItems` and `doMoveAndShowItems` are rounded again by `Wall`'s setters and by `moveItems`.

### PlanController computed the middle of the indicators of a camera, a compass and a label, and the height of a dimension line, in doubles (2026-12-04, viewcontroller wave, plan 4, Task 4; defect 476)

- Java: three float computations of the region that the core did in doubles: `postDimensionLineHeight`'s `final float newHeight = dimensionLine.getElevationEnd() - dimensionLine.getElevationStart()`
  (`PlanController.java:8228`); the middle of two points of a camera, a compass or a label's text bounds, `float xMiddle... = (points[i][0] + points[j][0]) / 2` and `Math.abs(x - xMiddle...) <= margin`
  (`:5591-5694`, `:5550-5590`); and `new Room(piecePoints).getArea() / getArea(pieceAreaIntersection) > 0.999` (`:6266`), a float quotient compared with the double 0.999.
- Before: the height was the double difference (an elevation dimension line from 0.1 to 300.3 has the float height 300.19998 for Java and the core posted an edit when asked with that height), and
  the camera's middle was the double half sum, so with the observer camera at (100000.0078125, 100000.0234375) a point 99971.796875 away on the yaw indicator was a hit for Java and a miss for the core.
- After: `Math.fround` of the difference, of the sums (the halving is exact except for subnormal floats, which no margin reaches) and of the differences with the point (exact for floats of the same binade, kept for the Java type), and of the quotient.
- Proof: of the 26 float steps of the defect's methods (each `Math.fround(` added by this commit), 2 are pinned (the difference of `postDimensionLineHeight` and the x sum of the camera's yaw indicator: reverting
  one alone turns a scenario red); the other 24 are listed one by one with their reason in `tests/unit/fixtures/plan-controller/float-steps.txt` (exact differences, the harness's text bounds, a quotient
  that is at least 1, and sums searched without a witness: the programs and results are in `tests/unit/fixtures/plan-controller/witness-search-task4.txt`). 2 scenarios are added (the height, the yaw
  indicator), red before the fix (seen: run on the previous commit's core), printed by OpenJDK 21. The same expressions appear in the compass resize state (`PlanController.java:15851`,
  `CompassResizeState`, a later task's region): left to that task.
- Fix round 1 (Task 4's review): the camera sums are pinned: the review's witnesses (the observer camera at four positions and yaws, probes at the middle +/- the margin) are the scenarios "camera sums" and the compass ones "compass sums" (a probe on the side of the compass outside its shape); "searched without a witness" above was wrong for them. The differences with the point are exact (Sterbenz) and stay unpinned; the label elevation point and the text sums are unobservable with the harness's bounds. Counts: `float-steps.txt`.
- Fix round 2: the differences with the point (`Math.fround(x - middle)`) were called exact by Sterbenz; near the origin they are not (a compass at (0, 0): `0.5 - (-2^-26)`). 12 of the 14 are pinned by near-origin scenarios (19 scenarios, titled "sb ... (defect 476, fix round 2)"); the x differences of the two text angle tests are pinned in fix round 3 (a label with an empty text near the origin). `float-steps.txt` has the status of each.
- Fix round 4 (ruling V4-T4-F3): the label elevation point's two sums overflow (a pitched label with an empty text at 3.0E38), and the door ratio goes below 1 in floats (a door near x 6.4E6 whose computed ratio is
  0.99899998639 as a double and 0.999 as a float: Java binds it): "unobservable with the harness's bounds" (fix round 1) and "a quotient that is at least 1" (Proof) were wrong. All 26 steps of the defect are pinned.

### PlanController sorted the furniture at a point by a difference where Java uses Float.compare (2026-12-04, viewcontroller wave, plan 4, Task 4; defect 477)

- Java: `getSelectableItemsAt` sorts the furniture it found with a comparator whose `compare` is `-Float.compare(p1.getGroundElevation(), p2.getGroundElevation())` (`PlanController.java:5191-5195`, the
  anonymous `PlanController$7`): descending ground elevation, `Float.compare` putting `-0.0f` before `0.0f` and NaN after everything.
- Before: `-(p1.getGroundElevation() - p2.getGroundElevation())`: a difference of two zeros is 0 (the signed zeros tied) and a difference with NaN is NaN (compare treats it as equal, so the order is the
  sort's insertion order). Two pieces at one point, the lower one at elevation `-0.0`, came back `[p2, p1]` where Java gives `[p1, p2]`; with an elevation `NaN` the order was `[p3, p2, p1]` where Java gives `[p1, p3, p2]`.
  The comparator never ran in any scenario (no scenario put two pieces under one point), and it lies outside the TS range first measured for the region: the range now includes the anonymous classes the
  region's Java owns (`PlanController$7`, the only one in :4605-8641).
- After: `-Float.compare(...)` with the core's `Float.compare` bridge (as `Home` and `HomePieceOfFurniture`). No `Math.fround` is added.
- Proof: two scenarios printed by OpenJDK 21 (a zero and its negative with three pieces; NaN at the lowest and at two pieces), red before the fix (seen: run on the previous commit's core), which also run the
  comparator's lines and function.

### PlanController's ResizedPieceOfFurniture scaled the sizes in plan in doubles (2026-12-04, viewcontroller wave, plan 4, Task 5; defect 478)

- Java: `public static void setPieceOfFurnitureSize(HomePieceOfFurniture piece, float width, float depth, float height)` (`PlanController.java:8731-8761`) takes floats; for a piece rotated around a
  horizontal axis it computes `float scale = width / piece.getWidth()` (`:8735`) and sets the sizes in plan to `scale * piece.getWidthInPlan()` and the like (`:8737-8739`, item 62's half that Task 3 left);
  otherwise `float widthInPlan = piece.getWidthInPlan() * width / piece.getWidth()` (`:8748`, `:8751`, `:8754`): a float product, then a float quotient.
- Before: no entry round, the quotient `scale` kept as a double, and `getWidthInPlan() * width / getWidth()` divided the exact product (a double) before the setter rounded once. A pitched piece of 144 cm
  resized to 252 cm and escaped (`reset` divides 144 by 252) got a depth in plan of 25.625 where Java's float ratio gives 25.625002; a piece whose width in plan differs from its width, resized, got
  48.53988 where Java's two float steps give 48.539883 (the depth and the height the same, each its own scenario).
- After: `Math.fround` of the three parameters at entry, of `scale`, and of the three products; the quotients go only to `setWidthInPlan`, `setDepthInPlan` and `setHeightInPlan`, which round first
  (`HomePieceOfFurniture.ts:855`, `:763`, `:809`), and the products `scale * get...InPlan()` are exact in a double: neither takes a round (V4-T3-F2).
- Reach: every mouse resize of a piece whose size in plan differs from its size (a view that gives no size in plan, a pitched or rolled piece), and the escape of a pitched piece's resize.
- Proof: four scenarios printed by OpenJDK 21 ("... (defect 478)": the width, the depth and the height of a piece whose sizes in plan differ, and the pitched piece escaped), red before the fix, each red
  again with its own step reverted (`float-steps.txt`, Task 5 block); a fifth, a group holding a pitched piece resized, escaped and posted, runs the group branch. The entry rounds have no witness: both
  callers hand floats (`PlanController.setPieceOfFurnitureSize`, rounded at its entry, and `reset`, the piece's own sizes); Task 4's entry rounds of `PlanController.setPieceOfFurnitureSize` (`:6610-6612`),
  pinned while this receiver did not round, are now unpinned for that reason (removed together with this method's, the depth and height scenarios of Task 4's fix round 4 turn red).

### PlanController's PointWithAngleMagnetism computed the magnetised point in doubles (2026-12-04, viewcontroller wave, plan 4, Task 5; defect 479)

- Java: `PointWithAngleMagnetism(float xStart, float yStart, float x, float y, LengthUnit unit, float maxLengthDelta, int circleSteps)` (`PlanController.java:8889-8957`) works in floats: the
  straight cases magnetise `Math.abs(yStart - y)` (a float difference) and add `(float)(magnetizedLength * Math.signum(...))` to the start; the others take the angle from float differences, compare
  float distances to the two closest radii (`xEnd1`, `yEnd2`, the casts `xEnd2`, `yEnd1`, the float gaps), project the point on the closer radius with a cast and a float sum, magnetise the cast
  distance, and end at `xStart + (float)(magnetizedLength * Math.cos(angle))`, `yStart - (float)(...)`, `angle = (float)angle`; `setX` and `setY` take floats.
- Before: every step in doubles (the casts were TypeScript's `<number>`, no rounding). A wall drawn at 30 degrees ended, in the view's alignment feedback, at `186.60254037844388` where Java gives
  the float `186.60254`; a room drawn with the magnetism on got the point `173.20508` where Java gives `173.2051` (Task 1's divergences); a wall start, a room point and a dimension line start
  resized by the mouse were among the 16 state gestures of ruling V4-T4-4 (`X_START 0.053353958` where Java gives `0.053359985`), 8 of which this defect alone fixes.
- After: `Math.fround` of the five float parameters at entry and of each float step, `setX` and `setY` round. The magnetised length is the page's `LengthUnit` (page code, item 61): its result is
  cast as Java casts it.
- Reach: every wall, room, polyline and dimension line drawn or resized with the alignment or the magnetism, the selection moved with the alignment (circle steps 4), and the name and area
  offsets moved with it.
- Proof: 19 scenarios printed by OpenJDK 21 ("... (defect 479)") and the 11 divergences that now pass and moved to `scenarios.txt` (ruling V4-T5-3), all red before the fix. Each step reverted alone
  (`float-steps.txt`, Task 5 block): 28 of 33 pinned. Designed points pin the steps that random walls never reach: an emulator of the class (`pwam-emu.mjs`, `witness-search-task5.txt`, search 3)
  finds points whose magnetised length lies at the rounding boundary of the length unit (k + 1/2) at an angle just off a radius, at the tie of two radii, or at a float difference that rounds to a
  half. Unpinned: the start's entry rounds (every caller hands a float), the pixel length (the harness's view answers a float; the page's answers the double `1 / scale`, page code), `setX` (its
  callers hand floats) and the gap `yEnd1 - yEnd2`, unobservable by a proof kept in the ledger (Sterbenz at every tie, or a gap whose operand is below half an ulp).
- Wrong on one point (fix round 1, ruling V4-T5-F4): the commit's `--allow-drop` text names only the signum arrow's zero arm counted apart; the drop (covered 2 fewer, total 1 fewer) is
  that arm and two covered ranges merged into their parents.

### PlanController's WallPointWithAngleMagnetism computed in doubles (2026-12-04, viewcontroller wave, plan 4, Task 5; defect 480)

- Java: `WallPointWithAngleMagnetism(Wall editedWall, float xWall, float yWall, float x, float y)` (`PlanController.java:9003-9086`) takes floats; its margin is `PIXEL_MARGIN / getScale()`, a
  float quotient; every gap `Math.abs(getX() - wall.getXStart())` and the gaps it keeps (`deltaYToClosestWall = getY() - yClosestWall`, upstream's variable kept as written) are float differences;
  the point projected on the edited wall's line is cast (`(float)((yClosestWall - beta) / alpha)`, `(float)(alpha * xClosestWall + beta)`) and compared with `margin * margin`, a float product;
  `equalsWallPoint(float x, float y, Wall wall)` takes floats.
- Before: the margin, the gaps, the projections and the square of the margin were doubles. At the scale 1.3 (the float 1.2999999523) the margin is the float 3.0769231 and the double 3.076923189783947: a wall end at
  that float's distance in x is magnetised by the core and not by Java (the gaps the same at a float that rounds to the margin, and so on for each step, `float-steps.txt`).
- After: `Math.fround` of the four parameters at entry (`x` and `y` go only to `super`, which rounds them again), of the margin, of the eight gaps, of the four kept gaps, of the two projections and
  of the two squares; `equalsWallPoint` rounds its two parameters.
- Reach: every wall drawn, created or resized with the magnetism on near the ends of other walls.
- Proof: 17 scenarios printed by OpenJDK 21 ("a wall point magnetised to the ends of other walls: ... (defect 480)"), 11 of them red before the fix, each red with its own step reverted (17 of 23
  steps pinned). The points were designed with an emulator of the class (`wp-emu.mjs`, `witness-search-task5.txt`, searches 5-7): wall ends at the margin's float from the point, at mixed
  magnitudes so that the gaps are not floats, two ends whose gaps tie, and, for the squares, a wall end scanned over the floats around the margin's distance along the drawn wall. Random walls
  (search 5, 300 scenarios) pinned none of them. Unpinned: the entry rounds (the callers hand floats, or `super` rounds again) and `equalsWallPoint`'s (its callers pass wall coordinates).

### PlanController's RoomPointWithAngleMagnetism computed in doubles (2026-12-04, viewcontroller wave, plan 4, Task 5; defect 481)

- Java: `RoomPointWithAngleMagnetism(Room editedRoom, int editedPointIndex, float xRoom, float yRoom, float x, float y)` (`PlanController.java:9093-9169`) takes floats; its margin
  `PIXEL_MARGIN / planScale` is a float quotient; the gaps to every room point and to the start and end corners of every wall, and the gaps it keeps, are float differences; the point projected
  on the edited side's line is cast and compared with `margin * margin`, a float product.
- Before: all in doubles, as `WallPointWithAngleMagnetism` (defect 480): a room point at the float margin's distance in x was magnetised by the core and not by Java, two room points whose gaps tie
  in floats were chosen by their double gaps, and so on for each step (`float-steps.txt`).
- After: `Math.fround` of the four parameters at entry (`x` and `y` go only to `super`), of the margin, of the twelve gaps, of the two projections and of the two squares.
- Reach: every room drawn, created or resized with the magnetism on near the points of other rooms or the corners of walls.
- Proof: 18 scenarios printed by OpenJDK 21 ("a room point magnetised to the points of other rooms and walls: ... (defect 481)"), 12 of the first 17 red before the fix, each step but the entry
  rounds red with its own revert (17 of 21 pinned). The points come from the emulator of defect 480 (`wp-emu.mjs`, `witness-search-task5.txt`, searches 8-10): room points and wall corners at the
  margin's float, ties of two gaps near the origin (two walls, so that the tied corners have different abscissas), and a room point scanned around the margin's distance along the drawn side.

### PlanController's PointMagnetizedToClosestWallOrRoomPoint compared with a double square of the margin (2026-12-04, viewcontroller wave, plan 4, Task 5; defect 482)

- Java: `PointMagnetizedToClosestWallOrRoomPoint(Room editedRoom, int editedPointIndex, float x, float y)` (`PlanController.java:9188-9206`) magnetises the point when the closest distance is
  `<= margin * margin`, a float product, and `updateMagnetizedPoint(int, float x, float y, double, float [][])` takes floats.
- Before: the square of the margin was a double and the parameters were not rounded. A room point at the margin's distance from the point of the room creation state, at the scale 3, was not
  magnetised by the core where Java's float square magnetises it.
- After: `Math.fround` of the square, and of the parameters of `magnetize` (Java's four-parameter constructor, ruling V4-T5-1) and of `updateMagnetizedPoint`.
- Reach: every room drawn, created or resized with the magnetism on.
- Proof: the scenario "a room point at the margin's distance ... (defect 482)", printed by OpenJDK 21, red before the fix and with the square's round reverted (`witness-search-task5.txt`, search 11).
  The entry rounds of `magnetize` and of `updateMagnetizedPoint` cover for each other (fix round 1, ruling V4-T5-F2): each removed alone changes nothing, because the other rounds the same
  value; removed together, the review's room resize turns red (`RoomResizeState` hands the double `x - deltaXToResizePoint`: `99999999.7`, whose float `1e8` lies at the margin's distance from
  another room's point at the scale 0.4908, magnetised by Java to `1.0000001E8`), and so does its y twin. The first version of this bullet said no such point exists; the designed search of
  resizes (search 11) had not found one.

### PlanController's PanningState moved the view by doubles (2026-12-04, viewcontroller wave, plan 4, Task 5; defect 483)

- Java: `PanningState.moveSelection(float dx, float dy)` calls `getView().moveView(dx * 10, dy * 10)` (`PlanController.java:10191`), float products; `moveMouse` calls
  `moveView((this.xLastMouseMove - newX) / getScale(), ...)` (`:10210`), an int (the difference of two screen pixels, `Integer` minus `int`) divided by the float scale: a float quotient.
- Before: the products and the quotients were doubles: the arrow keys moved the view by `1.0000000149011612` and `-3.0000001192092896` where Java gives `1.0` and `-3.0`, and a drag at the scale 3 by
  `0.3333333333333333` where Java gives `0.33333334`.
- After: `Math.fround` of the two products and of the two quotients.
- Reach: every pan of the plan by the arrow keys and by the mouse (the page's `moveView`).
- Proof: two scenarios printed by OpenJDK 21 ("the plan view panned ... (defect 483)"), red before the fix, each of the four rounds red alone. `zoom` hands `getScale() * factor` to `setScale`,
  which rounds first: no round there (V4-T3-F2).

### Room's hit-test queries took doubles (2026-12-04, viewcontroller wave, plan 4, Task 5; defect 484)

- Java: `containsPoint`, `getPointIndexAt`, `isNameCenterPointAt` and `isAreaCenterPointAt` (`Room.java:773-814`) take `float x, float y, float margin`: a caller's double reaches them as the nearest float.
- Before: the core's queries used the double as it is (item 24). `PlanController` rounds its own arguments before calling them (defects 464-468 and 471-476), but page code and the other callers
  can hand doubles: `call r1.containsPoint d:-1.9999998733401299 149.9524688720703 2` (the abscissa a double between two floats) answers `true` in the core where Java, testing the nearest float, answers `false`.
- After: `Math.fround` of the three parameters at the entry of each query.
- Reach: a page or a controller that hands a hit test a double.
- Proof: 12 scenarios printed by OpenJDK 21 ("Room.<query> rounds its abscissa, ordinate or margin at entry ... (defect 484)": a `call` with one `d:` argument, which the Java program casts to
  its float parameter), red before the fix; each of the 12 rounds red alone (`float-steps.txt`, item 24 lines). Found by the boundary search of `witness-search-task5.txt`, search 12.

### Polyline's hit-test queries took doubles (2026-12-04, viewcontroller wave, plan 4, Task 5; defect 485)

- Java: `containsPoint` and `getPointIndexAt` (`Polyline.java:664-685`) take `float x, float y, float margin`: a caller's double reaches them as the nearest float.
- Before: the core's queries used the double as it is (item 24). `PlanController` rounds its own arguments before calling them (defects 464-468 and 471-476), but page code and the other callers
  can hand doubles: `call pl1.containsPoint d:23.771706581115723 5.208801746368408 3.3333332538604736` (the abscissa a double between two floats) answers `false` in the core where Java, testing the nearest float, answers `true`.
- After: `Math.fround` of the three parameters at the entry of each query.
- Reach: a page or a controller that hands a hit test a double.
- Proof: 6 scenarios printed by OpenJDK 21 ("Polyline.<query> rounds its abscissa, ordinate or margin at entry ... (defect 485)": a `call` with one `d:` argument, which the Java program casts to
  its float parameter), red before the fix; each of the 6 rounds red alone (`float-steps.txt`, item 24 lines). Found by the boundary search of `witness-search-task5.txt`, search 12.

### Label's hit-test queries took doubles (2026-12-04, viewcontroller wave, plan 4, Task 5; defect 486)

- Java: `containsPoint` (`Label.java:341-345`) take `float x, float y, float margin`: a caller's double reaches them as the nearest float.
- Before: the core's queries used the double as it is (item 24). `PlanController` rounds its own arguments before calling them (defects 464-468 and 471-476), but page code and the other callers
  can hand doubles: `call lb1.containsPoint d:48.49999976158142 60.27522277832031 2` (the abscissa a double between two floats) answers `false` in the core where Java, testing the nearest float, answers `true`.
- After: `Math.fround` of the three parameters at the entry of each query.
- Reach: a page or a controller that hands a hit test a double.
- Proof: 3 scenarios printed by OpenJDK 21 ("Label.<query> rounds its abscissa, ordinate or margin at entry ... (defect 486)": a `call` with one `d:` argument, which the Java program casts to
  its float parameter), red before the fix; each of the 3 rounds red alone (`float-steps.txt`, item 24 lines). Found by the boundary search of `witness-search-task5.txt`, search 12.

### HomePieceOfFurniture's hit-test queries took doubles (2026-12-04, viewcontroller wave, plan 4, Task 5; defect 487)

- Java: `containsPoint`, `isPointAt`, `isTopLeftPointAt`, `isTopRightPointAt`, `isBottomLeftPointAt`, `isBottomRightPointAt` and `isNameCenterPointAt` (`HomePieceOfFurniture.java:1694-1777`) take `float x, float y, float margin`: a caller's double reaches them as the nearest float.
- Before: the core's queries used the double as it is (item 24). `PlanController` rounds its own arguments before calling them (defects 464-468 and 471-476), but page code and the other callers
  can hand doubles: `call p1.containsPoint d:324.92528343200684 319.5167541503906 0` (the abscissa a double between two floats) answers `true` in the core where Java, testing the nearest float, answers `false`.
- After: `Math.fround` of the three parameters at the entry of each query.
- Reach: a page or a controller that hands a hit test a double.
- Proof: 21 scenarios printed by OpenJDK 21 ("HomePieceOfFurniture.<query> rounds its abscissa, ordinate or margin at entry ... (defect 487)": a `call` with one `d:` argument, which the Java program casts to
  its float parameter), red before the fix; each of the 21 rounds red alone (`float-steps.txt`, item 24 lines). Found by the boundary search of `witness-search-task5.txt`, search 12.

### DimensionLine's hit-test queries took doubles (2026-12-04, viewcontroller wave, plan 4, Task 5; defect 488)

- Java: `containsPoint`, `isMiddlePointAt`, `containsStartExtensionLinetAt`, `containsEndExtensionLineAt`, `isTopPointAt`, `isRightPointAt`, `isBottomPointAt` and `isLeftPointAt` (`DimensionLine.java:460-599`) take `float x, float y, float margin`: a caller's double reaches them as the nearest float.
- Before: the core's queries used the double as it is (item 24). `PlanController` rounds its own arguments before calling them (defects 464-468 and 471-476), but page code and the other callers
  can hand doubles: `call d1.containsPoint d:11.447729587554932 52.872859954833984 10` (the abscissa a double between two floats) answers `true` in the core where Java, testing the nearest float, answers `false`.
- After: `Math.fround` of the three parameters at the entry of each query.
- Reach: a page or a controller that hands a hit test a double.
- Proof: 27 scenarios printed by OpenJDK 21 ("DimensionLine.<query> rounds its abscissa, ordinate or margin at entry ... (defect 488)": a `call` with one `d:` argument, which the Java program casts to
  its float parameter), red before the fix; each of the 24 rounds red alone (`float-steps.txt`, item 24 lines). Found by the boundary search of `witness-search-task5.txt`, search 12.

### Wall's hit-test queries took doubles (2026-12-04, viewcontroller wave, plan 4, Task 5; defect 489)

- Java: `containsPoint` (both forms), `isMiddlePointAt`, `containsWallStartAt` and `containsWallEndAt` (`Wall.java:1097-1155`) take `float x, float y, float margin`: a caller's double reaches them as the nearest float.
- Before: the core's queries used the double as it is (item 24). `PlanController` rounds its own arguments before calling them (defects 464-468 and 471-476), but page code and the other callers
  can hand doubles: `call w1.containsPoint d:-6.088248521089554 1.6548058986663818 5` (the abscissa a double between two floats) answers `true` in the core where Java, testing the nearest float, answers `false`.
- After: `Math.fround` of the three parameters at the entry of each query (in each branch of `containsPoint`'s form-2 chain, whose first statement must be the chain: docs/AUDIT.md).
- Reach: a page or a controller that hands a hit test a double.
- Proof: 15 scenarios printed by OpenJDK 21 ("Wall.<query> rounds its abscissa, ordinate or margin at entry ... (defect 489)": a `call` with one `d:` argument, which the Java program casts to
  its float parameter), red before the fix; each of the 15 rounds red alone (`float-steps.txt`, item 24 lines). Found by the boundary search of `witness-search-task5.txt`, search 12.

### Compass's hit-test queries took doubles (2026-12-04, viewcontroller wave, plan 4, Task 5; defect 490)

- Java: `containsPoint` (`Compass.java:296-304`) take `float x, float y, float margin`: a caller's double reaches them as the nearest float.
- Before: the core's queries used the double as it is (item 24). `PlanController` rounds its own arguments before calling them (defects 464-468 and 471-476), but page code and the other callers
  can hand doubles: `call compass.containsPoint d:-54.88377785682678 4.407150745391846 10` (the abscissa a double between two floats) answers `true` in the core where Java, testing the nearest float, answers `false`.
- After: `Math.fround` of the three parameters at the entry of each query.
- Reach: a page or a controller that hands a hit test a double.
- Proof: 3 scenarios printed by OpenJDK 21 ("Compass.<query> rounds its abscissa, ordinate or margin at entry ... (defect 490)": a `call` with one `d:` argument, which the Java program casts to
  its float parameter), red before the fix; each of the 3 rounds red alone (`float-steps.txt`, item 24 lines). Found by the boundary search of `witness-search-task5.txt`, search 12.

### ObserverCamera's hit-test queries took doubles (2026-12-04, viewcontroller wave, plan 4, Task 5; defect 491)

- Java: `containsPoint` (`ObserverCamera.java:243-251`) take `float x, float y, float margin`: a caller's double reaches them as the nearest float.
- Before: the core's queries used the double as it is (item 24). `PlanController` rounds its own arguments before calling them (defects 464-468 and 471-476), but page code and the other callers
  can hand doubles: `call obs.containsPoint d:28.166292548179626 65.8022232055664 3.3333332538604736` (the abscissa a double between two floats) answers `true` in the core where Java, testing the nearest float, answers `false`.
- After: `Math.fround` of the three parameters at the entry of each query.
- Reach: a page or a controller that hands a hit test a double.
- Proof: 3 scenarios printed by OpenJDK 21 ("ObserverCamera.<query> rounds its abscissa, ordinate or margin at entry ... (defect 491)": a `call` with one `d:` argument, which the Java program casts to
  its float parameter), red before the fix; each of the 3 rounds red alone (`float-steps.txt`, item 24 lines). Found by the boundary search of `witness-search-task5.txt`, search 12.

### PlanController's PanningState did not keep Java's int pixel difference (2026-12-04, viewcontroller wave, plan 4, Task 5 fix round 1; defect 492)

- Java: `PanningState.moveMouse` (`PlanController.java:10210`) computes `(this.xLastMouseMove - newX) / getScale()`: an `Integer` minus an `int`, an int subtraction that wraps at 32 bits, widened to a
  float (binary numeric promotion), then divided by the float scale. The screen coordinates come from `convertXModelToScreen`, an int (the harness's Java view: `Math.round(float)`, saturated).
- Before: defect 483 rounded the quotient only, so a difference beyond 2^24 was divided exactly before one round (the scale 3, a press at 0.33333334 and a move to 11184810: Java moves the view by
  `-1.1184809E7`, the core by `-1.118481E7`), and the difference did not wrap (at the scale 10, a press at -3E8 and a move to 3E8: the saturated pixels' difference wraps to 1 in Java, so the view
  moves by `0.1`; the harness's JS view did not saturate its pixels (`Math.round` where the Java view's `Math.round(float)` saturates), so the core moved it by `-6.0E8`, and with the
  pixels saturated but no wrap it would move it by `-4.294967295E8`).
- After: `Math.fround(Math.fround((a - b) | 0) / getScale())` for x and y (ruling V4-T5-F1: the core reproduces Java's ints on this path), and the harness's view answers
  `convertXModelToScreen` and `convertYModelToScreen` through `Math.roundToInt`, as the Java proxy does. Java rounds each screen coordinate to an int, then subtracts.
  The page's `PlanComponent.convertXModelToScreen` answered a double (the canvas offset plus the pixel), so the truncated difference of two of them was a pixel short in some moves (fix round
  2); since the page commit "(V4-T5, page: convertModelToScreen)" it answers ints, as Java's (ruling V4-T5-F5).
- Reach: a pan by the mouse with a pixel difference beyond 2^24 or screen pixels beyond the int range.
- Proof: four scenarios printed by OpenJDK 21 ("the plan view panned ... (defect 492)", the review's two and their y twins), red before the fix; each of the four `Math.fround` and the two `| 0` turn
  a scenario red when removed alone (`float-steps.txt`).
- Wrong on one point: fix round 1's test commit (15e9b78) says scenarios.txt holds 678 scenarios; it holds 677.

### PlanController's wall creation state called its own setEditionActivated (2026-12-05, viewcontroller wave, plan 4, Task 6; defect 493)

- Java: `WallCreationState.setEditionActivated(true)` (`PlanController.java:10366-10372`) changes the state to the wall drawing state, then calls `PlanController.this.setEditionActivated`,
  the controller's method, which hands the call to the new state: the drawing state edits the start point of the first wall (its X and Y).
- Before: JSweet wrote `PlanController.this.setEditionActivated` as `this.setEditionActivated`, the creation state's own method, which set the drawing state again and called itself until the
  stack overflowed: the edition activated in the wall creation mode ended with a `RangeError` after some 26 000 view calls, and the start point could not be typed.
- After: `this.__parent.setEditionActivated(editionActivated)`, the controller's.
- Reach: the edition (Enter, or a typed digit, in the page) activated in the wall creation mode before the first click. The same JSweet slip is in `DimensionLineCreationState`,
  `RoomCreationState` and `PolylineCreationState` (`PlanController.java:12739`, `:13810`, `:14911`), Task 7's region.
- Proof: the scenario "the edition activated in the wall creation mode goes to the wall drawing state ... (defect 493)", printed by OpenJDK 21, red before the fix.

### PlanController's wall states computed the wall angle and the arc extent in doubles (2026-12-05, viewcontroller wave, plan 4, Task 6; defect 494)

- Java: `AbstractWallState` (`PlanController.java:10441-10521`): `getWallAngleInDegrees(Wall, float)` takes a float distance and divides the float differences of the wall's points by it
  (float vectors), then gives `atan2` the float cross and dot products; without a wall at start, `atan2` of the float differences. `getArcExtent` takes six floats and casts its two arc formulas
  to float, capped by the float `3 * (float)Math.PI / 2`; `getCircumscribedCircleCenter` and `getBissectorLine` take floats, and the bissector's middle point, slope and second point are float
  sums, halves, differences and quotients.
- Before: every step in doubles: the angle of a wall joined to another at 87.5 degrees and a few ulps (the wall tool tip and the edited angle, `Math.round` of the degrees) came out a degree
  off, and the arc extent of a wall bent by the mouse came out another float (`M w1 ARC_EXTENT`).
- After: `Math.fround` of the float parameters at entry and of each float step (V4-T2-F1).
- Reach: a wall resized, bent or drawn with the mouse (the tool tip's angle, the angle feedback, the arc extent).
- Proof: 8 scenarios printed by OpenJDK 21 ("defect 494, a wall resized or bent by the mouse: a witness of AbstractWallState's float steps (1-8)"), 7 of them red before the fix; 21 of the 48 steps
  are each red alone, the other 27 have their reason in `float-steps.txt` (entry rounds of callers that pass floats, the exact halving, the cap, and steps absorbed by the setter or the degree rounding).

### PlanController's wall drawing state computed its points and arc extents in doubles (2026-12-05, viewcontroller wave, plan 4, Task 6; defect 495)

- Java: `WallDrawingState` (`PlanController.java:10564-11173`) keeps its points and its arc extent in float fields: a typed value is `((Number)value).floatValue()`, clamped by the float maximum
  length and the float `0.001f`; the next point after a typed length or angle, after the default length of a typed start, and of the next wall (`createNextWall`) is the float cast of the
  start plus the distance times the cosine, with the angle of float differences; the magnetised arc extent is the float cast of its rounded degrees in radians, and a round wall starts at
  `(float)Math.PI`; the walls around a room take the float half thickness, float offsets and points, the float halves of the path's sides and the float differences compared with `0.05`.
- Before: all of it in doubles: the point of a wall typed 250 cm long at 30 degrees was `double(216.50635094610968)`, `double(-124.99999999999999)` in the feedback where Java gives the
  float `216.50635`, `-125.0` (Task 1's two divergences "a wall lengthened by typing ..."), a typed Double reached the points unrounded, an arc extent typed as 45.5 degrees was edited back as
  46 where Java shows 45, and the walls around a room were placed at other floats.
- After: `Math.fround` of each float step and of the typed values (V4-T2-F1). The typed thickness takes no round: `setThickness` rounds first and the round commutes with its clamp (V4-T3-F2).
- Reach: walls drawn by the mouse, by typed values (the page's tool tip fields), around a room by a double click.
- Proof: 6 scenarios printed by OpenJDK 21 ("defect 495, walls drawn ...: a witness of WallDrawingState's float steps (1-6)"), red before the fix; Task 1's two typed-wall divergences pass and
  move to `scenarios.txt`; 56 of the 61 steps are each red alone, the 5 others have their reason in `float-steps.txt` (the float of `Math.PI` and of whole degrees, unobservable; the maximum
  length, a float in the page's metric units, a page-code double in inches).

### PlanController's wall drawing state took the sign of a typed arc extent with JSweet's signum (2026-12-05, viewcontroller wave, plan 4, Task 6; defect 496)

- Java: a typed arc extent (`PlanController.java:11054-11056`) is `(float)(Math.signum(arcExtent) * Math.min(Math.abs(arcExtent), 3 * Math.PI / 2))` with `arcExtent` the radians of the typed
  degrees, a double: `Math.signum(-0.0)` is `-0.0`, so -0 degrees give the arc extent `-0.0f`, which `Wall.setArcExtent` stores as another value than 0 (`Float.equals`).
- Before: JSweet's inline signum answers 0 for -0 and for NaN, so the arc extent typed as -0 was `0.0`: the wall fired `ARC_EXTENT 3.1415927 0.0` where Java fires `-0.0`, and the next
  typed 0 fired nothing where Java fires `-0.0 0.0`.
- After: `Math.signum` (the bridge of `src/core.js`, Java's `Math.signum`; for NaN both give a NaN product).
- Reach: an arc extent typed as -0 (or -0.0) in the page's tool tip field.
- Proof: the scenario "an arc extent typed as -0 degrees ... (defect 496)", printed by OpenJDK 21, red before the fix and red again with the JSweet signum put back.

### PlanController's wall resize state computed its point and its dimension lines in doubles (2026-12-05, viewcontroller wave, plan 4, Task 6; defect 497)

- Java: `WallResizeState` (`PlanController.java:11176-11355`) keeps the float differences between the press and the resized end, gives the magnetism and `moveWallPoint` the float
  `x - deltaXToResizePoint`, drops the dimension lines along the wall shorter than the float `0.01f` and one of two lines whose lengths differ by less than `0.01f` (float difference), and places
  the point that tells a dimension line's side at the float `point1 [0] + distance / 2`, `point1 [1] + 0.01f`, turned by the angle of the float differences of its ends.
- Before: doubles: the resized point fed the feedback another value, and a dimension line of exactly `0.01f` (0.009999999776) centimetre along the wall was dropped, as the double `0.01` is
  larger (item 11's `:11299` half; Task 3's defect 465 fixed its `:3100` half).
- After: `Math.fround` of each float step and the float literal `0.01f`; the offset `20 / getScale()` takes none: its only receiver, `getDimensionLineBetweenPoints`, rounds it first (V4-T3-F2).
- Reach: a wall resized by the mouse, with the room paths beside it.
- Proof: 4 scenarios printed by OpenJDK 21 ("defect 497, a wall resized or bent by the mouse: a witness of WallResizeState's float steps (1-3)" and "a dimension line of 0.01 centimetre along
  a resized wall is kept ... (defect 497, item 11)"), red before the fix; 8 of the 12 steps are each red alone, the 4 others have their reason in `float-steps.txt`.

### PlanController's wall arc extent state computed its middle point and its offsets in doubles (2026-12-05, viewcontroller wave, plan 4, Task 6; defect 498)

- Java: `WallArcExtentState` (`PlanController.java:11358-11461`) takes the float middle of the wall's two side points (float sum, then half) and keeps the float differences between the press and
  that middle; the magnetised arc extent is the float cast of its rounded degrees in radians.
- Before: doubles: the press offset of a wall bent by the mouse was not Java's float, so the point handed to `getArcExtent` and the wall's arc extent came out another float.
- After: `Math.fround` of the middle point's sums and halves, of the two offsets and of the magnetised cast; `x - deltaXToMiddlePoint` and `y - deltaYToMiddlePoint` take none, `getArcExtent`
  rounds them at entry, their only use (V4-T3-F2).
- Reach: a wall bent by the mouse at its middle indicator.
- Proof: the scenario "defect 498, a wall bent by the mouse: a witness of WallArcExtentState's float steps (1-2)", printed by OpenJDK 21, red before the fix; the other steps' reasons are in
  `float-steps.txt`.

### PlanController's piece rotation state computed the angles in doubles (2026-12-05, viewcontroller wave, plan 4, Task 6; defect 499)

- Java: `PieceOfFurnitureRotationState` (`PlanController.java:11466-11581`) casts `atan2` of the float differences between the piece's centre and the press (and the move) to float, sums the
  angles in floats, and with the magnetism or the alignment rounds the float quotient by the float step `2 * (float)Math.PI / 24` and multiplies back in floats.
- Before: doubles: a piece turned by the mouse got another float angle (`M p1 ANGLE`), and a magnetised angle another multiple of the step.
- After: `Math.fround` of each float step.
- Reach: a piece turned by the mouse at its rotation indicator (and the 3D view's turned drags of item 64, whose plan controller enters this state).
- Proof: 2 scenarios printed by OpenJDK 21 ("defect 499, a piece turned by the mouse: a witness of PieceOfFurnitureRotationState's float steps (1-2)"), red before the fix; each of the 12 steps is
  red alone (`float-steps.txt`).

### PlanController's piece rotation state rounded with JavaScript's Math.round where Java's gives an int and a long (2026-12-05, viewcontroller wave, plan 4, Task 6; defect 500)

- Java: the magnetised angle (`PlanController.java:11525`) is `Math.round(newAngle / angleStep) * angleStep`, `Math.round(float)`, an int (0 for NaN); the tool tip (`:11579`) prints
  `(Math.round(Math.toDegrees(angle)) + 360) % 360`, `Math.round(double)`, a long (0 for NaN, saturated at the long range), plus 360 in long arithmetic (which wraps), remainder 360.
- Before: JavaScript's `Math.round`, a double: a piece turned to a NaN point printed `rotationToolTipFeedback=NaN` where Java prints `0`, and with the magnetism took the angle NaN where Java
  takes `0 * angleStep`, 0.
- After: `Math.roundToInt` (the bridge of defect 294) for the magnetised angle, and `Math.roundToLong`, a new bridge of `src/core.js` (Java's `Math.round(double)` as an exact BigInt), with
  `BigInt.asIntN(64, ...)` for the long sum and `%` for its remainder in the tool tip. Tested on its own in `tests/unit/core/Math.test.mjs` (values printed by OpenJDK 21).
- Reach: a piece turned by the mouse to a point the view gives as NaN.
- Proof: the scenario "a piece turned by the mouse to a NaN point ... (defect 500)", printed by OpenJDK 21, red before the fix.

### PlanController's piece pitch state took the mouse's offsets as doubles (2026-12-06, viewcontroller wave, plan 4, Task 6; defect 501)

- Java: `PieceOfFurniturePitchRotationState.moveMouse` (`PlanController.java:11629-11636`) computes `(float)(oldPitch - (y - yPress) * cos(angle) * PI / 360 + (x - xPress) * sin(angle) * PI / 360)`:
  `y - getYLastMousePress()` and `x - getXLastMousePress()` are float differences, the rest double, then cast.
- Before: the differences and the result were doubles: a piece pitched by the mouse got another float pitch (`M p1 PITCH`) and another tool tip.
- After: `Math.fround` of the two differences and of the result (the pitch also goes to the tool tip and to the `1E-8` test, not only to `setPitch`).
- Reach: a piece pitched by the mouse at its pitch indicator.
- Proof: 2 scenarios printed by OpenJDK 21 ("defect 501, a piece pitched by the mouse: a witness ... (1-2)"), red before the fix; each of the 3 steps red alone (`float-steps.txt`). A coverage
  scenario pitches a piece back under 1E-8.

### PlanController's piece pitch state rounded its tool tip with JavaScript's Math.round (2026-12-06, viewcontroller wave, plan 4, Task 6; defect 502)

- Java: the pitch tool tip (`PlanController.java:11665`) prints `(Math.round(Math.toDegrees(pitch)) + 360) % 360`: `Math.round(double)` is a long (0 for NaN, saturated at the long
  range), the sum is long arithmetic (it wraps), the remainder keeps the sign.
- Before: JavaScript's `Math.round` and doubles: a piece pitched to a far point printed a different number where Java prints `-8`.
- After: `Math.roundToLong` (defect 500's bridge), `BigInt.asIntN(64, ...)` for the sum and `%` for the remainder.
- Reach: a piece pitched by the mouse to a point the view gives as huge.
- Proof: the scenario "a piece pitched by the mouse to a far point ... (defect 502)", printed by OpenJDK 21 (Java prints `-8`), red before the fix.

### PlanController's piece roll state took the mouse's offsets as doubles (2026-12-06, viewcontroller wave, plan 4, Task 6; defect 503)

- Java: `PieceOfFurnitureRollRotationState.moveMouse` (`PlanController.java:11717-11719`) computes `(float)(oldRoll + (y - yPress) * sin(angle) * PI / 360 + (x - xPress) * cos(angle) * PI / 360)`:
  `y - getYLastMousePress()` and `x - getXLastMousePress()` are float differences, the rest double, then cast. The result also goes to the `1E-8` test and the tool tip.
- Before: the differences and the result were doubles: a piece rolled by the mouse got another float roll and another tool tip.
- After: `Math.fround` of the two differences and of the result.
- Reach: a piece rolled by the mouse at its roll indicator.
- Proof: 2 scenarios printed by OpenJDK 21 ("defect 503, a piece rolled by the mouse: a witness ... (1-2)"), red before the fix; each of the 3 steps red alone (`float-steps.txt`).

### PlanController's piece roll state rounded its tool tip with JavaScript's Math.round (2026-12-06, viewcontroller wave, plan 4, Task 6; defect 504)

- Java: the roll tool tip (`PlanController.java:11751`) prints `(Math.round(Math.toDegrees(roll)) + 360) % 360`: `Math.round(double)` is a long (0 for NaN, saturated at the long
  range), the sum is long arithmetic (it wraps), the remainder keeps the sign.
- Before: JavaScript's `Math.round` and doubles: a piece rolled to a far point printed another number than Java's `-9`.
- After: `Math.roundToLong`, `BigInt.asIntN(64, ...)` for the sum and `%` for the remainder (as defects 500 and 502).
- Reach: a piece rolled by the mouse to a point the view gives as huge.
- Proof: the scenario "a piece rolled by the mouse to a far point ... (defect 504)", printed by OpenJDK 21 (Java prints `-9`), red before the fix.

### PlanController's piece elevation state computed the mouse's offsets as doubles (2026-12-06, viewcontroller wave, plan 4, Task 6; defect 505)

- Java: `PieceOfFurnitureElevationState.enter` (`PlanController.java:11787`) stores `getYLastMousePress() - elevationPoint[1]` and `moveMouse` (`:11804-11805`) computes `y - deltaYToElevationPoint - topRightPoint[1]`
  and `oldElevation - deltaY`: float differences.
- Before: the core subtracted in doubles: the elevation a piece got from the mouse differed by an ulp.
- After: `Math.fround` of the stored offset, of the two differences of `deltaY` and of the elevation. The maximum elevation and the magnetised length go straight into `setElevation`, which rounds, and carry no round (V4-T3-F2).
- Reach: a piece raised by the mouse at its elevation indicator.
- Proof: 3 scenarios printed by OpenJDK 21 ("defect 505, a piece elevated by the mouse: a witness ... (1-3)"), red before the fix; the ledger (`float-steps.txt`) pins 3 steps and gives the reason of the fourth.

### PlanController's piece height state computed its offsets and its scale as doubles (2026-12-06, viewcontroller wave, plan 4, Task 6; defect 506)

- Java: `PieceOfFurnitureHeightState` stores `getYLastMousePress() - resizePoint[1]` (`PlanController.java:11896`) and `moveMouse` computes `y - deltaYToResizePoint - resizePoint[1]`, `getHeight() - deltaY`
  (`:11913-11914`) and, for a piece that is not deformable, rotated horizontally or transformed, the proportional `scale = newHeight / getHeight()` and the two products (`:11930-11932`): floats.
- Before: the core computed all of them in doubles: the height, the width and the depth a piece got from the mouse differed by an ulp.
- After: `Math.fround` of the stored offset, of the two differences, of the height, of the scale and of the two products. (This commit left the length unit's minimum and magnetised answers
  unrounded, believing they reached only `setPieceOfFurnitureSize` and the tool tip; they reach the proportional scale: defect 518.)
- Reach: a piece resized in height by the mouse at its height indicator.
- Proof: 5 scenarios printed by OpenJDK 21 ("defect 506, a piece resized in height by the mouse: a witness ... (1-5)"), four red before the fix and the fifth pinning the outer round of `deltaY`; each of the 7 steps red alone (`float-steps.txt`).

### PlanController's piece size state computed its offsets, its scale and its sizes as doubles (2026-12-06, viewcontroller wave, plan 4, Task 6; defect 507)

- Java: `PieceOfFurnitureResizeState` stores `getXLastMousePress() - resizePoint[0]` and `getYLastMousePress() - resizePoint[1]` (`PlanController.java:12032-12033`); `moveMouse` computes
  `x - deltaX - topLeft[0]`, `y - deltaY - topLeft[1]` and `(float)(deltaY * sin + deltaX * cos)` (`:12056-12058`), the proportional `scale = newWidth / widthInPlan` and the three products
  (`:12071-12075`), `getDepth() * newWidth / getWidth()` for a piece whose width and depth are not deformable (`:12077`), `(float)(deltaY * cos - deltaX * sin)` for the depth (`:12083`) and
  `Line2D.relativeCCW(topLeft, resizePoint, x - deltaX, y - deltaY)` with duplication (`:12094-12096`; `Line2D.relativeCCW` takes doubles, here the two float differences): floats.
- Before: the core computed all of them in doubles: the width, depth and height a piece got from the mouse, the tool tip text and, with duplication, which of the width and the depth was kept differed.
- After: `Math.fround` of each, and of the magnetised and minimum widths the length unit answers (they reach the scale, whose quotient the page's doubles would change). The maximum length and the
  depth's own magnetised and minimum values keep the page's answer (the maximum is a float in the metric units; the depth's two go to a setter that rounds, a tool tip and a float comparison no scenario reached).
- Reach: a piece resized by the mouse at its width and depth indicator.
- Proof: scenarios printed by OpenJDK 21 ("defect 507, a piece resized by the mouse: a witness ..."), red before the fix; the tool tip products are pinned by directed scenarios whose float and double products format differently
  (the generators `gentie.mjs` to `gentie5.mjs`, kept in `witness-search-task6.txt`), the `relativeCCW` arguments by pieces whose top left corner is the origin, so that a double and its float lie on both sides of the diagonal.
  18 of the 20 steps are red alone (`float-steps.txt`), the two others carry their reasons.

### PlanController's light power state computed the mouse's offset and the new power as doubles (2026-12-06, viewcontroller wave, plan 4, Task 6; defect 508)

- Java: `LightPowerModificationState` stores `getXLastMousePress() - resizePoint[0]` (`PlanController.java:12217`), `moveMouse` computes `x - deltaX - bottomLeft[0]` and
  `oldPower + deltaX / 100f * getScale()` (`:12232-12233`) and the tool tip prints `Math.round(power * 100)` (`:12266`): floats, the last an int `Math.round(float)`.
- Before: doubles all along: the power a light got from the mouse and the whole percent of the tool tip differed (the percent also when the double product `power * 100` lay just below a half).
- After: `Math.fround` of the stored offset, of the two differences, of the quotient, the product and the sum, and of `power * 100`.
- Reach: a light's power changed by the mouse at its power indicator.
- Proof: scenarios printed by OpenJDK 21 ("defect 508, a light's power changed by the mouse: a witness ...", and one whose sum shows as another whole percent as a double), red before the fix; the powers whose float
  product is exactly k + 0.5 are generated (`gentie4.mjs`, `gentie7.mjs`); each of the 7 steps red alone (`float-steps.txt`).

### PlanController's light power state rounded its tool tip with JavaScript's Math.round (2026-12-06, viewcontroller wave, plan 4, Task 6; defect 509)

- Java: the tool tip (`PlanController.java:12266`) prints `Math.round(power * 100)`: `Math.round(float)` is an int (0 for NaN, saturated at the int range).
- Before: JavaScript's `Math.round`: a light whose power the mouse moved to a NaN point (the clamp keeps NaN) printed `lightPowerToolTipFeedback=NaN` where Java prints `0`.
- After: `Math.roundToInt` (the bridge of defect 294).
- Reach: a light's power changed by the mouse to a point the view gives as NaN.
- Proof: the scenario "a light's power changed by the mouse to a NaN point ... (defect 509)", printed by OpenJDK 21, red before the fix.

### PlanController's piece name offset state added the mouse's coordinates to the offsets as doubles (2026-12-06, viewcontroller wave, plan 4, Task 6; defect 510)

- Java: `PieceOfFurnitureNameOffsetState.moveMouse` (`PlanController.java:12311-12312`) calls `setNameXOffset(getNameXOffset() + x - xLastMouseMove)` (and the Y one): the sum `getNameXOffset() + x` is a float.
- Before: the core summed in doubles, so the offset a name got differed by an ulp when the float sum and the double sum rounded differently.
- After: `Math.fround` of the sum (the difference goes to `setNameXOffset`, which rounds: the double difference of two floats and its float are the same, 53 >= 2*24+2).
- Reach: a piece's name moved by the mouse.
- Wrong on one point: the commit message of this defect says no line of `PlanController.ts` was gained; four were (coverage.json is exact).
- Proof: one scenario printed by OpenJDK 21 ("defect 510, a piece's name moved by the mouse: a witness (1)"), red before the fix; each of the 2 steps red alone (`float-steps.txt`).

### PlanController's piece name rotation state computed its angles in doubles (2026-12-06, viewcontroller wave, plan 4, Task 6; defect 511)

- Java: `PieceOfFurnitureNameRotationState.enter` (`PlanController.java:12371-12372`) stores `(float)Math.atan2(getY() + getNameYOffset() - yPress, xPress - getX() - getNameXOffset())`; `moveMouse`
  (`:12383-12394`) compares `x` and `y` with the float sums `getX() + getNameXOffset()`, computes `angleMouseMove` the same way, `newAngle = oldNameAngle - angleMouseMove + angleMousePress` and, with the
  magnetism or the alignment, `angleStep = 2 * (float)Math.PI / STEP_COUNT` and `Math.round(newAngle / angleStep) * angleStep`: floats, the round an int `Math.round(float)`.
- Before: doubles all along: the angle a name got from the mouse differed by an ulp (so did the angle at the magnetism's steps), and `x != getX() + getNameXOffset()` compared a float with a double sum.
- After: `Math.fround` of every sum, difference and cast, of the quotient and of the product (`Math.round` stays for defect 512). The two piece-name gestures of `core-state-gestures.txt` (`NAME_ANGLE`) now agree with Java:
  they moved to `scenarios.txt` (the room's name and area and the elevation dimension line keep the three kinds `STATE_DIFFERENCES` names: they are Task 7's).
- Reach: a piece's name rotated by the mouse.
- Proof: scenarios printed by OpenJDK 21 ("defect 511, a piece's name rotated by the mouse: a witness ..."), red before the fix; the differences of floats of another magnitude (a name near the origin, pressed at 10 units) pin the two
  outer rounds that random gestures do not reach (`gentie8.mjs`); each of the 18 steps is red alone (`float-steps.txt`).

### PlanController's piece name rotation state rounded its magnetised angle with JavaScript's Math.round (2026-12-06, viewcontroller wave, plan 4, Task 6; defect 512)

- Java: the magnetised angle (`PlanController.java:12394`) is `Math.round(newAngle / angleStep) * angleStep`: `Math.round(float)` is an int (0 for NaN), times a float.
- Before: JavaScript's `Math.round`: a name rotated by the mouse to a point the view gives as NaN took the angle NaN (and printed NaN) where Java takes `0 * angleStep`, 0.
- After: `Math.roundToInt` (the bridge of defect 294).
- Reach: a piece's name rotated by the mouse, with the magnetism or the alignment, to a NaN point.
- Proof: the scenario "a piece's name rotated by the mouse to a NaN point ... (defect 512)", printed by OpenJDK 21, red before the fix.

### PlanController's observer yaw state computed its angles in doubles (2026-12-06, viewcontroller wave, plan 4, Task 6; defect 513)

- Java: `CameraYawRotationState.enter` (`PlanController.java:12466-12467`) stores `(float)Math.atan2(camera.getY() - yMove, xMove - camera.getX())`; `moveMouse` (`:12480-12495`) computes `angleMouseMove` the same
  way, `deltaYaw = angleLastMouseMove - angleMouseMove`, the orientation `Math.signum((y - cameraY) * (xLastMove - cameraX) - (yLastMove - cameraY) * (x - cameraX))` and, for a turn across the cut,
  `deltaYaw -= (float)(Math.PI * 2f)` or `+=`, then `newYaw = getYaw() + deltaYaw`: floats.
- Before: doubles all along: the yaw a camera got from the mouse differed by an ulp, and so could the whole degree of the tool tip.
- After: `Math.fround` of the differences, casts, products, adjustments and the sum. The difference of the two products carries no round: only its sign is read, and the double difference of two floats has the sign of its float.
- Reach: the observer camera turned by the mouse at its yaw indicator.
- Proof: scenarios printed by OpenJDK 21 ("defect 513, the observer's yaw changed by the mouse: a witness ..."), red before the fix; the cross product's rounds are pinned by walks along rays from the camera
  (`gentie6.mjs`) and the sum by yaws chosen next to a half degree (`gentie9.mjs`); 16 of the 18 steps are red alone, the other two carry their reason (`float-steps.txt`).

### PlanController's observer yaw state rounded its tool tip with JavaScript's Math.round (2026-12-06, viewcontroller wave, plan 4, Task 6; defect 514)

- Java: the yaw tool tip (`PlanController.java:12528-12529`) prints `(Math.round(Math.toDegrees(angle)) + 360) % 360`: `Math.round(double)` is a long (0 for NaN, saturated at the long range), the sum is long
  arithmetic (it wraps), the remainder keeps the sign.
- Before: JavaScript's `Math.round` and doubles: a camera whose yaw is huge printed another number than Java's `-9`.
- After: `Math.roundToLong`, `BigInt.asIntN(64, ...)` for the sum and `%` for the remainder (as defects 500, 502 and 504).
- Reach: the observer camera turned by the mouse from a yaw the model holds (a float up to 3.4E38).
- Proof: the scenario "the observer's yaw changed by the mouse from a huge yaw ... (defect 514)", printed by OpenJDK 21 (Java prints `-9`), red before the fix.

### PlanController's observer pitch state took the mouse's offsets and its sum as doubles (2026-12-06, viewcontroller wave, plan 4, Task 6; defect 515)

- Java: `CameraPitchRotationState.moveMouse` (`PlanController.java:12568-12570`) computes `(float)(oldPitch + (y - yPress) * cos(yaw) * PI / 360 - (x - xPress) * sin(yaw) * PI / 360)`:
  the two differences are float, the rest double, then cast.
- Before: the differences and the result were doubles: the pitch a camera got from the mouse, and the whole degree of the tool tip, differed.
- After: `Math.fround` of the two differences and of the result. The bounds `-(float)Math.PI / 2` and `(float)Math.PI / 2` keep the double `PI / 2`: a float below the double bound is clamped to it, and `setPitch` and the tool tip
  (whole degrees) cannot tell it from the float bound.
- Reach: the observer camera pitched by the mouse at its pitch indicator.
- Proof: 3 scenarios printed by OpenJDK 21 ("defect 515, the observer's pitch changed by the mouse: a witness ... (1-3)"), red before the fix; the sum is pinned by old pitches chosen next to a half degree
  (`gentie11.mjs`); each of the 3 steps red alone (`float-steps.txt`).

### PlanController's observer pitch state rounded its tool tip with JavaScript's Math.round (2026-12-06, viewcontroller wave, plan 4, Task 6; defect 516)

- Java: the pitch tool tip (`PlanController.java:12603-12604`) prints `Math.round(Math.toDegrees(angle)) % 360`: `Math.round(double)` is a long (0 for NaN), its remainder keeps the sign.
- Before: JavaScript's `Math.round`: a camera pitched by the mouse to a NaN point (the clamps keep NaN) printed `NaN` where Java prints `0`.
- After: `Math.roundToLong` and `%` on the BigInt (as defects 500, 502, 504 and 514; no sum here).
- Reach: the observer camera pitched by the mouse to a point the view gives as NaN.
- Proof: the scenario "the observer's pitch changed by the mouse to a NaN point ... (defect 516)", printed by OpenJDK 21 (Java prints `0`), red before the fix.

### PlanController's observer elevation state computed its elevation, its minimum and its observer height as doubles (2026-12-06, viewcontroller wave, plan 4, Task 6; defect 517)

- Java: `CameraElevationState.moveMouse` (`PlanController.java:12646-12650`) computes `(float)(oldElevation - (y - yPress))`, the minimum `10 + levels.get(0).getElevation()` (a float sum) and clamps; the tool tip
  (`:12683`) prints the observer height `elevation * 15 / 14`: floats all along.
- Before: doubles: the elevation, the minimum above the lowest level and the observer height of the tool tip differed from Java's floats in the tenth the tool tip prints.
- After: `Math.fround` of the difference, of the sum and, in the tool tip, of the product and of the quotient. The maximum elevation keeps the page's answer (it only goes to `setZ`, which rounds).
- Reach: the observer camera raised or lowered by the mouse at its elevation indicator.
- Proof: scenarios printed by OpenJDK 21 ("defect 517, the observer's elevation changed by the mouse: a witness ..."), red before the fix; the tool tip's rounds are pinned by elevations chosen so that the double and the float
  show another tenth (`gentie12.mjs`, `gentie13.mjs`); each of the 5 steps red alone (`float-steps.txt`).

### PlanController's piece height state left the length unit's minimum and magnetised heights as the page's doubles (2026-12-06, viewcontroller wave, plan 4, Task 6; defect 518)

- Java: `moveMouse` of `PieceOfFurnitureHeightState` (`PlanController.java:11913-11932`) clamps the new height with `getLengthUnit().getMinimumLength()`, a float (0.1f), after
  `getMagnetizedLength`, a float, and then uses it in float arithmetic: `scale = newHeight / getHeight()` and the products of a piece that is not deformable, rotated horizontally or transformed.
- Before: defect 506 left both answers as the page's doubles (`LengthUnit.js` answers the double 0.1 where Java's is 0.1f), believing they reached only `setPieceOfFurnitureSize`, which rounds, and the tool
  tip; the test of defect 507's size state (a width dragged under the minimum, 3 scenarios that differed from Java by one ulp of the sizes) showed that they reach the scale.
- After: `Math.fround` of the magnetised height and of the minimum. The maximum keeps the page's answer: it is a float in the metric units, and in inches the page's double differs from Java's float whatever the core
  does (item 73).
- Wrong on one point: the commit message of this defect has no body (a path slip of the commit script); this section is its body.
- Reach: a non-deformable piece resized in height by the mouse below the unit's minimum.
- Proof: the scenarios "defect 518, a piece resized in height by the mouse to below the minimum: a witness" printed by OpenJDK 21, red before the fix; the minimum is red alone, the magnetised round carries its reason
  (`float-steps.txt`).

### PlanController's wall arc extent rounded with JavaScript's Math.round where Java's gives a long (2026-12-06, viewcontroller wave, plan 4, Task 6, fix round 1; defect 519)

- Java: the magnetised arc extent of the wall drawing (`PlanController.java:10694`) and of the arc extent state (`:11417`) is `(float)Math.toRadians(Math.round(Math.toDegrees(arcExtent)))` and the tool tip
  (`:10422`) prints `Math.round(Math.toDegrees(arcExtent))`: `Math.round(double)` is a long, 0 for NaN.
- Before: JavaScript's `Math.round` kept NaN. `WallDrawingState` calls `getArcExtent(xStart, xEnd, yStart, yEnd, x, y)` (upstream's transposed arguments, kept): for a wall from (a, a) to (b, b) the "segment" has zero
  length, the bisector's alpha is 0 / 0, the centre is NaN and the arc extent NaN. Java stores 0 (magnetism on) and prints 0; the core stored NaN in the wall and printed `NaN`. Defect 506's neighbours had left
  this as "no witness" (V4-T6-3, withdrawn).
- After: `Math.roundToLong` (the bridge of defect 500) at the three places, converted with `Number` before `toRadians`.
- Reach: a round wall drawn along the diagonal x = y, with and without the magnetism (the first two sites); and the third site, `WallArcExtentState` (the `arcExtent` of its `moveMouse`), by a straight wall
  whose ends are (3.0E38, 3.0E38) and (-3.0E38, -3.0E38) dragged at its middle with the magnetism: `getBissectorLine`'s (x1 - x2) / (y2 - y1) is Infinity / -Infinity, the arc extent NaN, and Java stores 0.0 where the
  pre-fix core stored NaN (a scenario added by the re-review, red with the old line). The first version of this section called that site unreachable: wrong.
- One number for three classes: the three sites are one Java idiom (`(float)Math.toRadians(Math.round(Math.toDegrees(x)))`, and the tool tip's `Math.round`) with one cause, `getArcExtent`'s NaN, in `AbstractWallState`,
  `WallDrawingState` and `WallArcExtentState`; the rule here groups one idiom spread over a family of classes under one number (494 covers the wall states' arithmetic, 507 the size state's), where 500, 502, 504, 514 and
  516 were separate states, each with its own tool tip and witness.
- Proof: the scenarios "a round wall drawn along x = y ... (defect 519)", printed by OpenJDK 21, red before the fix (the reviewer's witnesses `nan.txt` r2 and `nan3.txt` r7).

### Wall's shape of a round wall of 3.0E38 was not empty, and its empty shape did not throw (2026-12-06, viewcontroller wave, plan 4, Task 6, fix round 1; defect 520)

- Java: `Wall.getUnjoinedShapePoints` (`Wall.java:940-989`) casts `arcExtent / angleDelta` to an int (`(int)` saturates at `Integer.MAX_VALUE`), increments it (`++angleStepCount` wraps to `Integer.MIN_VALUE`) and loops
  `i <= angleStepCount`: for a round wall of length 3.0E38 the loop never runs and the shape is empty. Then every read of its first point throws an `ArrayIndexOutOfBoundsException`: `getShape` (`:1172`),
  `containsWallStartAt` (`:1135`), `containsWallEndAt` (`:1145`, index -1) and the joins of `getShapePoints` (`:876-900`, index -1 of `wallPoints [leftSideEndPointIndex]`), and `PlanController.getPath` (`:8590`).
- Before: `Wall.toInt` was `value | 0` (modulo 2^32, not Java's saturation), the increment did not wrap, and the reads of an empty array gave `undefined`: the core read garbage (a `TypeError` that the harness names a
  `NullPointerException`) where Java throws. Found by the Task 6 search as "item 75" and carried to Task 9; the review made it a defect of this task.
- After: `toInt` saturates (NaN gives 0, the quotient is never negative), the increment wraps with `| 0`, the three first-point reads of `Wall` and the reads of `computeIntersection`'s sixteen arguments go through `Objects.checkArrayIndex`
  (`Wall.at`), and `PlanController.getPath`'s first point likewise.
- Completed by the re-review (the same defect, a second commit): `Wall.isMiddlePointAt` (`Wall.java:1114-1125`, reached by `PlanController.getArcExtentWallAt`) reads index -1 of the empty shape and throws, and Java
  builds the arc's list as `new ArrayList<float[]>((angleStepCount + 2) * 2)` (`Wall.java:970`): for an `angleStepCount` from 1 073 741 822 to 2 147 483 645 the int product wraps negative and Java throws
  `IllegalArgumentException: Illegal Capacity: <n>` at once (a half-round wall of length 1.0E18 gives -1788338940, 2.0E18 gives -750059516), where the core looped about 1.8e9 times. The capacity is computed with the
  wrapping int product and thrown before the loop; `isMiddlePointAt` reads through `Wall.at`. No other `new ArrayList(n)` or array allocation of `Wall` or of the region has a computed size (the others are `size()`
  or `length` of an existing list).
- Reach: a round wall drawn to a far point (3.0E38) and ended or joined.
- Proof: three scenarios printed by OpenJDK 21 (`Index 0 out of bounds for length 0` at the double click; `Index -1 out of bounds for length 0` for the joined walls; a wall with a NaN thickness, whose quotient
  is NaN and `(int)` 0), the first two red before the fix.

- Wrong on one point: the message of commit b144421 says every read of the first point throws as Java's; `isMiddlePointAt` was missed until fix round 2 (`b648a09`), which completed the defect.

### PlanController's dimension line, room and polyline creation states called their own setEditionActivated (2026-12-06, viewcontroller wave, plan 4, Task 7; defect 521)

- Java: `DimensionLineCreationState`, `RoomCreationState` and `PolylineCreationState` `.setEditionActivated(true)` (`PlanController.java:12735-12741`, `:13806-13812`, `:14907-14913`) change the state to the
  drawing state, then call `PlanController.this.setEditionActivated`, the controller's method, which hands the call to the new state: the drawing state edits the start point (X and Y).
- Before: JSweet wrote `PlanController.this.setEditionActivated` as `this.setEditionActivated`, the creation state's own method, which set the drawing state again and called itself until the stack
  overflowed (the same slip as defect 493 in the wall creation state).
- After: `this.__parent.setEditionActivated(editionActivated)` in the three states. `LabelCreationState` has no such method in Java.
- Reach: the edition (Enter, or a typed digit, in the page) activated in these modes before the first click.
- Proof: 3 scenarios "the edition activated in the ... creation mode goes to the ... drawing state ... (defect 521)", printed by OpenJDK 21, red before the fix (the stack overflows).

### PlanController's dimension line drawing state computed its typed values and its angle in doubles (2026-12-06, viewcontroller wave, plan 4, Task 7; defect 522)

- Java: `DimensionLineDrawingState` (`PlanController.java:12762-13145`) keeps `float xStart, yStart`, takes the typed X, Y, LENGTH and ANGLE as `floatValue()`, clamps them with the float
  `maximumLength` and the float `0.001f`, takes the angle of the line from the float differences `this.yStart - getYEnd()` and `getXEnd() - this.xStart`, and its default length is the float
  `LengthUnit.footToCentimeter(3)` in inches.
- Before: the core assigned the typed values without rounding (the JSweet `/* floatValue */` sites), subtracted in doubles, and used the page's double for 3 feet, so `xStart`, the angle and the end
  point of a typed line differed from Java's by an ulp.
- After: `Math.fround` at each float step (the typed values, the `0.001f`, the maximum length, the two differences of the angle, the default length). Not rounded, because the receiver rounds
  (V4-T3-F2): the line's offset (`setOffset` of `-signum * (float)distance`) and the end point of a typed length or angle (`setXEnd`/`setYEnd`).
- Reach: a dimension line drawn with the mouse and typed with the keyboard (LENGTH, ANGLE, OFFSET, X, Y), with magnetism on or off, in centimetre or inches.
- Proof: the scenarios "a dimension line drawn by the mouse or by typed values: a witness of DimensionLineDrawingState's float steps (1-4)" and "a dimension line typed without a length in inches ...",
  printed by OpenJDK 21, red before the fix, from a differential search of 1 500 scenarios (`witness-search-task7.txt`); 7 of the 11 steps each red alone, the 4 others with their reason
  (`float-steps.txt`).

### PlanController's dimension line resize state computed its resize point, its distances and its new end in doubles (2026-12-06, viewcontroller wave, plan 4, Task 7; defect 523)

- Java: `DimensionLineResizeState` (`PlanController.java:13145-13405`) works in floats: `alpha1`, `beta1`, `alpha2`, `beta2` and the resize point are float quotients, products and differences, the
  distance from the resize point to the base line is a `(float)` cast, `xResizePoint = x - deltaXToResizePoint` is a float, the new end point is `getXEnd() + (float)(distance * Math.cos(angle))`
  and the angles are taken from float differences.
- Before: the core computed all of them in doubles, so the resize point, the base-line distance and the new end point of a dimension line dragged by its end differed by ulps.
- After: `Math.fround` at each float step. `moveDimensionLinePoint` and `PointWithAngleMagnetism` already round at entry; the new points are rounded where Java declares them `float` because the view's
  alignment feedback receives them.
- Reach: a dimension line end dragged with the mouse, magnetism on or off, alignment, in the plan.
- Proof: 8 scenarios "a dimension line end resized by the mouse: a witness of DimensionLineResizeState's float steps (1-8)", printed by OpenJDK 21, red before the fix, from a differential search of
  1 800 scenarios (`witness-search-task7.txt`); 33 of the 35 steps each red alone, the 2 others with their reason (`float-steps.txt`).

### PlanController's dimension line offset state computed its middle point and its press offsets in doubles (2026-12-06, viewcontroller wave, plan 4, Task 7; defect 524)

- Java: `DimensionLineOffsetState` (`PlanController.java:13406-13494`): the offset point's `dx` and `dy` are `(float)-Math.sin(angle) * oldOffset` and `(float)Math.cos(angle) * oldOffset` (a float cast, then a
  float product), the middle point is the float `(xStart + xEnd) / 2 + dx`, the offsets to the press and the point the line is measured to are float differences, and the angle is taken from
  float differences.
- Before: the core computed all of them in doubles, so the offset a dimension line took when dragged differed from Java's by ulps, which grow with the coordinates.
- After: `Math.fround` at each float step. The distance to the line takes no round: `setOffset` rounds `-signum * distance`, the factor is -1, 0 or 1, and `Line2D.relativeCCW` answers 0 only for a point
  on the line within the segment (a distance of at most 1, so no overflow to infinity; V4-T7-2). `fround(fround(a + b) / 2 + dx)` has one round for the halving because a float halved is exact.
- Reach: a dimension line's offset dragged with the mouse, at coordinates where the float grid is wider than the offset.
- Proof: 4 scenarios "a dimension line offset dragged by the mouse: a witness of DimensionLineOffsetState's float steps (1-4)", printed by OpenJDK 21, red before the fix, from a differential search
  of 2 200 scenarios, the large-coordinate pool included (`witness-search-task7.txt`); 13 of the 14 steps each red alone, the other with its reason (`float-steps.txt`).

### PlanController's dimension line pitch rotation state computed its angles in doubles (2026-12-06, viewcontroller wave, plan 4, Task 7; defect 525)

- Java: `DimensionLinePitchRotationState` (`PlanController.java:13495-13589`): the press angle and the mouse angle are `(float)Math.atan2` of float differences, and the new pitch is the `(float)` of the float sums and the double 2*PI remainder; the magnetised pitch is the float quotient rounded and multiplied by the float step `2 * (float)Math.PI / 24`.
- Before: the core took the differences and the sums in doubles, so the pitch of an elevation dimension line turned by its bottom point differed by ulps.
- After: `Math.fround` at each float step.
- Reach: an elevation dimension line turned with the mouse, magnetism on or off, alignment.
- Proof: the scenarios "a dimension line pitch rotated by the mouse: a witness of DimensionLinePitchRotationState's float steps (1)", printed by OpenJDK 21, red before the fix, from a differential search of 1709 scenarios (`witness-search-task7.txt`); 11 of the 13 steps each red alone, the 2 others with their reason (`float-steps.txt`).

### PlanController's dimension line pitch rotation state rounded the magnetised pitch with JavaScript's Math.round (2026-12-06, viewcontroller wave, plan 4, Task 7; defect 526)

- Java: `DimensionLinePitchRotationState.moveMouse` (`PlanController.java:13545`): `newPitch = Math.round(newPitch / angleStep) * angleStep`, the int `Math.round(float)`: the float quotient rounded half up, saturated at the int bounds, 0 for NaN; the int times the float step is a float.
- Before: the core used JavaScript's `Math.round`, which answers NaN for NaN (so the pitch of the line became NaN where Java's becomes 0) and -0 for a quotient in (-0.5, 0] (Java's int has no -0).
- After: `Math.roundToInt` (the bridge of defect 500, V4-T5-F1).
- Reach: an elevation dimension line turned with the mouse when the mouse point is NaN (or infinite) with magnetism or alignment on. The saturation and the -0 classes have no gesture: the quotient `newPitch / angleStep` of a pitch in [0, 2*PI) is at most 24, and a negative remainder in (-0.13, 0) needs an old pitch below the angle sum, which no scenario of the generated pools reached.
- Proof: the scenario "a dimension line pitch magnetised by the mouse rounds its steps as Java's int Math.round: a witness of defect 526 (1)", printed by OpenJDK 21, red before the fix (the pitch is NaN, Java's 0.0); 22 of the 1 709 scenarios of the pools of defect 525 are red before and green after, all NaN.
- Wrong on one point: the commit message says the DimensionLine.ts branch count "flips between runs of the same tests". It does not: two `npm test` runs at one commit match the record exactly; the count moves when the scenario set changes (fix round 1, V4-T7-F2).

### PlanController's dimension line height state computed its heights in doubles (2026-12-06, viewcontroller wave, plan 4, Task 7; defect 527)

- Java: `DimensionLineHeightState` (`PlanController.java:13590-13668`): the old height is the float `getElevationEnd() - getElevationStart()`, the offset `deltaY = y - getYLastMousePress()` and the new height `oldHeight - deltaY` are float differences, and the length unit's magnetised and minimum lengths are floats; the elevation end is the float sum of the start and the new height.
- Before: the core computed the differences in doubles and took the page's double minimum length (0.1) and magnetised length, so the height of an elevation dimension line differed from Java's by ulps (the minimum 0.1 against 0.1f).
- After: `Math.fround` at each float step and at the unit's minimum and magnetised lengths (as defect 518); none for the sum with the start (`setElevationEnd` rounds).
- Reach: an elevation dimension line resized in height with the mouse.
- Proof: the scenarios "a dimension line height resized by the mouse: a witness of DimensionLineHeightState's float steps (1-3)", printed by OpenJDK 21, red before the fix, from a differential search of 3169 scenarios (`witness-search-task7.txt`); 4 of the 5 steps each red alone, the other with its reason (`float-steps.txt`).

### PlanController's dimension line elevation state computed its elevations in doubles (2026-12-06, viewcontroller wave, plan 4, Task 7; defect 528)

- Java: `DimensionLineElevationState` (`PlanController.java:13669-13765`): the offset `deltaY = y - getYLastMousePress()` and the new elevation `oldElevation - deltaY` are float differences, the length unit's magnetised length is a float, and the highest elevation is the float `getElevationEnd() - getMinimumLength()`.
- Before: the core computed the differences in doubles and took the page's double minimum and magnetised lengths.
- After: `Math.fround` at each float step and at the unit's minimum and magnetised lengths (as defects 518 and 527).
- Reach: an elevation dimension line elevated with the mouse.
- Proof: the scenarios "a dimension line elevated by the mouse: a witness of DimensionLineElevationState's float steps (1)", printed by OpenJDK 21, red before the fix, from a differential search of 3469 scenarios (`witness-search-task7.txt`); 1 of the 5 steps each red alone, the 4 others with their reason (`float-steps.txt`).

### PlanController's room states computed the side lengths and angles in doubles, and compared float points with == (2026-12-06, viewcontroller wave, plan 4, Task 7; defect 529)

- Java: `AbstractRoomState` (`PlanController.java:13834-13987`): the side length and the diagonal are `(float)Point2D.distance`, the side angle is taken from float vectors (float quotients, products and differences) and its whole degrees from a float `atan2`, the dimension point of a side is a float sum, and a triangulation side is skipped when `Arrays.equals(float[], float[])` finds the two points equal (NaN equals NaN, 0 and -0 differ).
- Before: the core cast no float, took the vectors and the angle in doubles, and compared the points with `!=` (NaN differs from NaN, 0 equals -0), so a room side of NaN points kept a triangulation line Java drops.
- After: `Math.fround` at each float step, and the bridge `Arrays.equals` for the three comparisons.
- Reach: a room drawn or resized with the mouse or the keyboard: its tool tip, its angle feedback and its triangulation dimension lines.
- Proof: the scenarios "a room drawn or resized by the mouse: a witness of AbstractRoomState's float steps (1-5)", printed by OpenJDK 21, red before the fix, from a differential search of 3006 scenarios (`witness-search-task7.txt`); 9 of the 24 steps each red alone, the 15 others with their reason (`float-steps.txt`).

### PlanController's room drawing state computed its typed values, its angles and its default length in doubles (2026-12-06, viewcontroller wave, plan 4, Task 7; defect 530)

- Java: `RoomDrawingState` (`PlanController.java:13988-14421`): the typed X, Y, LENGTH, DIAGONAL and ANGLE are `floatValue()`, clamped with the float `maximumLength` and `0.001f`, the new side takes its angle from float differences, the diagonal's `cosAngle` is a float quotient of float products, and the default length in inches is the float `LengthUnit.footToCentimeter(10)`.
- Before: the core assigned the typed values without rounding, subtracted and multiplied in doubles, and used the page's double for 10 feet, so a typed room differed from Java's by ulps.
- After: `Math.fround` at each float step; none where the receiver rounds (`setPoint`, `addPoint`, the room's constructor: V4-T3-F2), and one round for `2 * sideLength * previousSideLength` because doubling a float is exact.
- Reach: a room drawn with the mouse and typed with the keyboard (X, Y, LENGTH, DIAGONAL, ANGLE), in centimetre or inches.
- Proof: the scenarios "a room drawn by the mouse or by typed values: a witness of RoomDrawingState's float steps (1-7)", printed by OpenJDK 21, red before the fix, from a differential search of 3907 scenarios (`witness-search-task7.txt`); 17 of the 24 steps each red alone, the 7 others with their reason (`float-steps.txt`).

### PlanController's room resize state took the mouse's offsets in doubles and handed doubles to the magnetism (2026-12-06, viewcontroller wave, plan 4, Task 7; defect 531)

- Java: `RoomResizeState` (`PlanController.java:14422-14553`): `deltaXToResizePoint` and `deltaYToResizePoint` are the float differences of the press and the point, and the point the mouse drags is the float `x - deltaXToResizePoint`, handed to `PointWithAngleMagnetism`, `PointMagnetizedToClosestWallOrRoomPoint` and `RoomPointWithAngleMagnetism` as floats.
- Before: the core kept the offsets and the dragged point in doubles (Task 5's note: RoomResizeState handed a double to magnetize).
- After: `Math.fround` of the two differences and of the dragged point.
- Reach: a room point dragged with the mouse, magnetism or alignment on or off.
- Proof: the scenarios "a room point resized by the mouse: a witness of RoomResizeState's float steps (1-2)", printed by OpenJDK 21, red before the fix, from a differential search of 1500 scenarios (`witness-search-task7.txt`); 3 of the 4 steps each red alone, the other with its reason (`float-steps.txt`).

### PlanController's room name offset state added the mouse's coordinates to the offsets as doubles (2026-12-06, viewcontroller wave, plan 4, Task 7; defect 532)

- Java: `RoomNameOffsetState` (`PlanController.java:14554-14629`): `setNameXOffset(getNameXOffset() + x - xLastMouseMove)` sums the float offset and the float mouse coordinate before subtracting the last one (two float operations; the setter rounds the second).
- Before: the core summed in doubles, so the offset of a room's name dragged by the mouse differed by ulps (the same slip as defect 510's piece name).
- After: `Math.fround(offset + x)` before the subtraction (the setter rounds the difference).
- Reach: the name of a room dragged with the mouse.
- Proof: the scenarios "the name of a room moved by the mouse: a witness of RoomNameOffsetState's float steps (1)", printed by OpenJDK 21, red before the fix, from a differential search of 1200 scenarios (`witness-search-task7.txt`); 2 of the 2 steps each red alone (`float-steps.txt`).

### PlanController's room name rotation state computed its angles in doubles (2026-12-06, viewcontroller wave, plan 4, Task 7; defect 533)

- Java: `RoomNameRotationState` (`PlanController.java:14630-14720`): the press angle and the mouse angle are `(float)Math.atan2` of the float sums and differences of the room's centre, name offsets and the mouse, the new angle is the float `oldNameAngle - angleMouseMove + angleMousePress`, and the magnetised angle is the float quotient rounded and multiplied by the float step.
- Before: the core took the sums, the differences and the angle in doubles, so the angle of a room's name turned with the mouse differed by ulps (the room-name divergences of Tasks 1 and 4).
- After: `Math.fround` at each float step (as defect 511's piece name); the two room-name rotation gestures of core-state-gestures.txt moved to scenarios.txt.
- Reach: the name of a room turned with the mouse, magnetism or alignment on or off.
- Proof: the scenarios "the name of a room rotated by the mouse: a witness of RoomNameRotationState's float steps (1)", printed by OpenJDK 21, red before the fix, from a differential search of 1200 scenarios (`witness-search-task7.txt`); 15 of the 18 steps each red alone, the 3 others with their reason (`float-steps.txt`).

### PlanController's RoomNameRotationState rounded the magnetised angle with JavaScript's Math.round (2026-12-06, viewcontroller wave, plan 4, Task 7; defect 534)

- Java: `RoomNameRotationState.moveMouse` (`PlanController.java:14675`): `newAngle = Math.round(newAngle / angleStep) * angleStep` is the int `Math.round(float)` (0 for NaN, saturated, never -0) times the float step.
- Before: the core used JavaScript's `Math.round`, which answers NaN for NaN, so a NaN mouse point made the angle NaN where Java's is 0.
- After: `Math.roundToInt` (defect 500's bridge, V4-T5-F1).
- Reach: the angle turned with the mouse when the mouse point is NaN or infinite with magnetism or alignment on. The -0 and saturation classes have no gesture here (as defect 526).
- Proof: the scenario "the name of a room rotated by the mouse rounds its steps as Java's int Math.round: a witness of defect 534 (1)", printed by OpenJDK 21, red before the fix; 18 of the 1200 scenarios of the pools of the float defect are red before and green after, all NaN.

### PlanController's room area offset state added the mouse's coordinates to the offsets as doubles (2026-12-06, viewcontroller wave, plan 4, Task 7; defect 535)

- Java: `RoomAreaOffsetState` (`PlanController.java:14721-14796`): `setAreaXOffset(getAreaXOffset() + x - xLastMouseMove)` sums the float offset and the float mouse coordinate before subtracting the last one.
- Before: the core summed in doubles, so the offset of a room's area dragged by the mouse differed by ulps.
- After: `Math.fround(offset + x)` before the subtraction (as defect 532).
- Reach: the area of a room dragged with the mouse.
- Proof: the scenarios "the area of a room moved by the mouse: a witness of RoomAreaOffsetState's float steps (1)", printed by OpenJDK 21, red before the fix, from a differential search of 1200 scenarios (`witness-search-task7.txt`); 2 of the 2 steps each red alone (`float-steps.txt`).

### PlanController's room area rotation state computed its angles in doubles (2026-12-06, viewcontroller wave, plan 4, Task 7; defect 536)

- Java: `RoomAreaRotationState` (`PlanController.java:14797-14888`): the press angle and the mouse angle are `(float)Math.atan2` of the float sums and differences of the room's centre, area offsets and the mouse, the new angle is the float `oldAreaAngle - angleMouseMove + angleMousePress`, and the magnetised angle is the float quotient rounded and multiplied by the float step.
- Before: the core took the sums, the differences and the angle in doubles, so the angle of a room's area turned with the mouse differed by ulps.
- After: `Math.fround` at each float step (as defect 533); the two room-area rotation gestures moved to scenarios.txt: no state-class divergence is left, so `core-state-gestures.txt` and the test's `STATE_DIFFERENCES` are deleted (only the page-code divergences of `divergences.txt` stay).
- Reach: the area of a room turned with the mouse, magnetism or alignment on or off.
- Proof: the scenarios "the area of a room rotated by the mouse: a witness of RoomAreaRotationState's float steps (1-2)", printed by OpenJDK 21, red before the fix, from a differential search of 1200 scenarios (`witness-search-task7.txt`); 16 of the 18 steps each red alone, the 2 others with their reason (`float-steps.txt`).

### PlanController's RoomAreaRotationState rounded the magnetised angle with JavaScript's Math.round (2026-12-06, viewcontroller wave, plan 4, Task 7; defect 537)

- Java: `RoomAreaRotationState.moveMouse` (`PlanController.java:14842`): `newAngle = Math.round(newAngle / angleStep) * angleStep` is the int `Math.round(float)` (0 for NaN, saturated, never -0) times the float step.
- Before: the core used JavaScript's `Math.round`, which answers NaN for NaN, so a NaN mouse point made the angle NaN where Java's is 0.
- After: `Math.roundToInt` (defect 500's bridge, V4-T5-F1).
- Reach: the angle turned with the mouse when the mouse point is NaN or infinite with magnetism or alignment on. The -0 and saturation classes have no gesture here (as defect 526).
- Proof: the scenario "the area of a room rotated by the mouse rounds its steps as Java's int Math.round: a witness of defect 537 (1)", printed by OpenJDK 21, red before the fix; 18 of the 1200 scenarios of the pools of the float defect are red before and green after, all NaN.

### PlanController's polyline states computed the segment lengths and angles in doubles (2026-12-06, viewcontroller wave, plan 4, Task 7; defect 538)

- Java: `AbstractPolylineState` (`PlanController.java:14919-15017`): the segment length is a `(float)Point2D.distance`, the segment angle is taken from float vectors (float quotients, products and differences) and its whole degrees from a float `atan2`.
- Before: the core cast no float and took the vectors and the angle in doubles (the same slip as defect 529's room).
- After: `Math.fround` at each float step.
- Reach: a polyline drawn or resized with the mouse or the keyboard: its tool tip and its angle feedback.
- Proof: the scenarios "a polyline drawn or resized by the mouse: a witness of AbstractPolylineState's float steps (1-5)", printed by OpenJDK 21, red before the fix, from a differential search of 3406 scenarios (`witness-search-task7.txt`); 16 of the 19 steps each red alone, the 3 others with their reason (`float-steps.txt`).

### PlanController's polyline drawing state computed its typed values, its angles and its default length in doubles (2026-12-06, viewcontroller wave, plan 4, Task 7; defect 539)

- Java: `PolylineDrawingState` (`PlanController.java:15018-15388`): the typed X, Y, LENGTH and ANGLE are `floatValue()`, clamped with `100000f`, the float maximum length and `0.001f`, the new segment takes its angle from float differences, and the default length in inches is the float `LengthUnit.footToCentimeter(10)`.
- Before: the core assigned the typed values without rounding, subtracted in doubles, and used the page's double for 10 feet.
- After: `Math.fround` at each float step; none where the receiver rounds (`setPoint`, `addPoint`, the polyline's constructor: V4-T3-F2).
- Reach: a polyline drawn with the mouse and typed with the keyboard (X, Y, LENGTH, ANGLE), in centimetre or inches.
- Proof: the scenarios "a polyline drawn by the mouse or by typed values: a witness of PolylineDrawingState's float steps (1-7)", printed by OpenJDK 21, red before the fix, from a differential search of 1507 scenarios (`witness-search-task7.txt`); 12 of the 13 steps each red alone, the other with its reason (`float-steps.txt`).

### PlanController's polyline resize state took the mouse's offsets in doubles (2026-12-06, viewcontroller wave, plan 4, Task 7; defect 540)

- Java: `PolylineResizeState` (`PlanController.java:15389-15512`): `deltaXToResizePoint` and `deltaYToResizePoint` are the float differences of the press and the point; the dragged point `x - deltaXToResizePoint` is a float.
- Before: the core kept the offsets in doubles (the same as defect 531's room point).
- After: `Math.fround` of the two differences; none for the dragged point, whose receivers round (`PointWithAngleMagnetism` and `setPoint`: V4-T3-F2).
- Reach: a polyline point dragged with the mouse.
- Proof: the scenarios "a polyline point resized by the mouse: a witness of PolylineResizeState's float steps (1)", printed by OpenJDK 21, red before the fix, from a differential search of 1200 scenarios (`witness-search-task7.txt`); 1 of the 2 steps each red alone, the other with its reason (`float-steps.txt`).

### PlanController's label rotation state computed its angles in doubles (2026-12-06, viewcontroller wave, plan 4, Task 7; defect 541)

- Java: `LabelRotationState` (`PlanController.java:15537-15631`): the press angle and the mouse angle are `(float)Math.atan2` of float differences, the new angle is the float `oldAngle - angleMouseMove + angleMousePress`, and the magnetised angle is the float quotient rounded and multiplied by the float step.
- Before: the core took the differences, the sums and the angle in doubles, so the angle of a label turned with the mouse differed by ulps.
- After: `Math.fround` at each float step (as defects 499, 511 and 533).
- Reach: a label turned with the mouse, magnetism or alignment on or off.
- Proof: the scenarios "a label rotated by the mouse: a witness of LabelRotationState's float steps (1)", printed by OpenJDK 21, red before the fix, from a differential search of 1500 scenarios (`witness-search-task7.txt`); 10 of the 12 steps each red alone, the 2 others with their reason (9 of the 10 are red under scenarios already in scenarios.txt) (`float-steps.txt`).

### PlanController's LabelRotationState rounded the magnetised angle with JavaScript's Math.round (2026-12-06, viewcontroller wave, plan 4, Task 7; defect 542)

- Java: `LabelRotationState.moveMouse` (`PlanController.java:15577`): `newAngle = Math.round(newAngle / angleStep) * angleStep` is the int `Math.round(float)` (0 for NaN, saturated, never -0) times the float step.
- Before: the core used JavaScript's `Math.round`, which answers NaN for NaN, so a NaN mouse point made the angle NaN where Java's is 0.
- After: `Math.roundToInt` (defect 500's bridge, V4-T5-F1).
- Reach: the angle turned with the mouse when the mouse point is NaN or infinite with magnetism or alignment on. The -0 and saturation classes have no gesture here (as defect 526).
- Proof: the scenario "a label rotated by the mouse rounds its steps as Java's int Math.round: a witness of defect 542 (1)", printed by OpenJDK 21, red before the fix; 21 of the 1500 scenarios of the pools of the float defect are red before and green after, all NaN.

### PlanController's label elevation state computed its elevations in doubles (2026-12-06, viewcontroller wave, plan 4, Task 7; defect 543)

- Java: `LabelElevationState` (`PlanController.java:15632-15735`): `deltaYToElevationPoint` is the float `getYLastMousePress() - (textBounds[2][1] + textBounds[3][1]) / 2`, `deltaY` and the new elevation are float differences, and the length unit's magnetised length is a float.
- Before: the core computed the sums and the differences in doubles and took the page's double magnetised length.
- After: `Math.fround` at each float step and at the unit's magnetised length (as defects 505, 518 and 528).
- Reach: a label elevated with the mouse.
- Proof: the scenarios "a label elevated by the mouse: a witness of LabelElevationState's float steps (1-2)", printed by OpenJDK 21, red before the fix, from a differential search of 1500 scenarios (`witness-search-task7.txt`); 2 of the 7 steps each red alone, the 5 others with their reason (`float-steps.txt`).

### PlanController's compass rotation state computed its angles in doubles (2026-12-06, viewcontroller wave, plan 4, Task 7; defect 544)

- Java: `CompassRotationState` (`PlanController.java:15736-15822`): the press angle and the mouse angle are `(float)Math.atan2` of float differences, the new north direction is the float `oldNorthDirection - angleMouseMove + angleMousePress`, quantised by the float step `(float)Math.PI / 180` and brought into [0, 2*PI) by a `(float)` remainder.
- Before: the core took the differences, the sums and the angle in doubles, so the north direction of the compass turned with the mouse differed by ulps.
- After: `Math.fround` at each float step (as defects 499, 511 and 541).
- Reach: the compass turned with the mouse.
- Proof: the scenarios "a compass rotated by the mouse: a witness of CompassRotationState's float steps (1)", printed by OpenJDK 21, red before the fix, from a differential search of 1423 scenarios (`witness-search-task7.txt`); 2 of the 13 steps each red alone, the 11 others with their reason (the steps cover for each other: the direction is quantised to whole degrees) (`float-steps.txt`).

### PlanController's CompassRotationState rounded the north direction and its tool tip with JavaScript's Math.round (2026-12-06, viewcontroller wave, plan 4, Task 7; defect 545)

- Java: `CompassRotationState.moveMouse` (`PlanController.java:15779`): `newNorthDirection = Math.round(newNorthDirection / angleStep) * angleStep` is the int `Math.round(float)` (0 for NaN, saturated, never -0) times the float step; the tool tip (`:15801`) prints `Math.round(Math.toDegrees(angle))`, the long `Math.round(double)` (0 for NaN).
- Before: the core used JavaScript's `Math.round`, which answers NaN for NaN, so a NaN mouse point made the north direction NaN where Java's is 0 and its tool tip NaN where Java's reads 0.
- After: `Math.roundToInt` and `Math.roundToLong` (defect 500's bridges, V4-T5-F1).
- Reach: the angle turned with the mouse when the mouse point is NaN or infinite with magnetism or alignment on. The -0 and saturation classes have no gesture here (as defect 526).
- Proof: the scenario "a compass rotated by the mouse rounds its steps as Java's int Math.round: a witness of defect 545 (1)", printed by OpenJDK 21, red before the fix; 28 of the 1415 scenarios of the pools of the float defect are red before and green after, all NaN.

### PlanController's compass resize state computed its middle point, its offsets and its diameter in doubles (2026-12-06, viewcontroller wave, plan 4, Task 7; defect 546)

- Java: `CompassResizeState` (`PlanController.java:15823-15906`): the middle point of the second and third corners is a float sum halved, the offsets to the press are float differences, the new diameter is the `(float)` distance times 2 with the float differences of the mouse, and the length unit's magnetised, minimum and maximum lengths are floats.
- Before: the core computed the sums, the differences and the diameter in doubles and took the page's double lengths, so the diameter of a compass resized with the mouse differed by ulps at the magnetisation steps.
- After: `Math.fround` at each float step and at the unit's lengths (as defects 518, 527 and 543); the halving of a float is exact.
- Reach: the compass resized with the mouse.
- Proof: the scenarios "the diameter of a compass resized by the mouse: a witness of the float steps (a scenario of gendiam.mjs)", printed by OpenJDK 21, red before the fix, from a differential search of 1410 scenarios (`witness-search-task7.txt`); 2 of the 11 steps each red alone, the 9 others with their reason (the steps cover for each other: the diameter is magnetised) (`float-steps.txt`).

### PlanController's room drawing state read a point before the first of a room of two points (2026-12-06, viewcontroller wave, plan 4, Task 7, fix round 1; defect 547)

- Java: `RoomDrawingState.updateEditableProperty(DIAGONAL, value)` (`PlanController.java:14329-14330`) reads `roomPoints [roomPoints.length - 3]` once the typed diagonal lies between the side and the sum of both sides. A room of two points has no such point:
  the array read throws `ArrayIndexOutOfBoundsException: Index -1 out of bounds for length 2`.
- Before: the core read `undefined[1]` and threw a JavaScript `TypeError`.
- After: the read goes through `Objects.checkArrayIndex` (the bridge of defect 520), which throws Java's exception with its message, before anything else changes.
- Reach: the edition of the diagonal in the room drawing state of a room that has only two points (the page asks for DIAGONAL only with three points, so it is the controller's API and the harness that reach it). Found by the generated overflow pool of fix round 1
  (`fuzz7.mjs` with OVF=1, seed 611: 6 of 800 scenarios, the others being page-code NaN texts).
- Proof: the scenario "the diagonal of a room of two points typed in the room drawing state throws Java's ArrayIndexOutOfBoundsException (defect 547)", printed by OpenJDK 21, red before the fix.

### PlanController's wall drawing state turned the typed degrees into radians with JSweet's arrow (2026-12-07, viewcontroller wave, plan 4, Task 8; defect 548)

- Java: `WallDrawingState.updateEditableProperty(ANGLE, value)` (`PlanController.java:11073`) turns the typed angle into radians with `Math.toRadians`, which OpenJDK 21 computes as `angdeg * 0.017453292519943295`; the new end is then `xStart + length * cos(angle)`, `yStart - length * sin(angle)` rounded to floats by the model.
- Before: JSweet's arrow `x * Math.PI / 180` (a product, then a quotient) differs from Java's single product by an ulp for some angles, which moved the float end by one ulp.
- After: the call is `Math.toRadians`, the bridge of V2-T3-1.
- Reach: a typed angle in the wall drawing state. Found by the sweep of V4-F (`sites8.mjs`, seeds 8101 and 8102, 4E8 random segments each, kept in `tests/unit/fixtures/plan-controller/witness-search-task8.txt`): -217 degrees on a wall from (1135.5991, 2013.5104) to (-2892.8777, 2961.561): Java's end is (-2169.5774, -477.11874), the core's (-2169.5774, -477.1187).
- Proof: the scenario "a wall typed by its angle: -217 degrees on a wall of 4138.5293 (defect 548)", printed by OpenJDK 21, red before the fix.

### PlanController's dimension line drawing state turned the typed degrees into radians with JSweet's arrow (2026-12-07, viewcontroller wave, plan 4, Task 8; defect 549)

- Java: `DimensionLineDrawingState.updateEditableProperty(ANGLE, value)` (`PlanController.java:13053`) turns the typed angle into radians with `Math.toRadians`, which OpenJDK 21 computes as `angdeg * 0.017453292519943295`; the new end is then `xStart + length * cos(angle)`, `yStart - length * sin(angle)` rounded to floats by the model.
- Before: JSweet's arrow `x * Math.PI / 180` (a product, then a quotient) differs from Java's single product by an ulp for some angles, which moved the float end by one ulp.
- After: the call is `Math.toRadians`, the bridge of V2-T3-1.
- Reach: a typed angle in the dimension line drawing state. Found by the sweep of V4-F (`sites8.mjs`, seeds 8101 and 8102, 4E8 random segments each, kept in `tests/unit/fixtures/plan-controller/witness-search-task8.txt`): -217 degrees on a line from (1135.5991, 2013.5104) to (-2892.8777, 2961.561): Java's start point y is -477.11874, the core's -477.1187.
- Proof: the scenario "a dimension line typed by its angle: -217 degrees on a line of 4138.5293 (defect 549)", printed by OpenJDK 21, red before the fix.

### PlanController's room drawing state turned the typed degrees into radians with JSweet's arrow (2026-12-07, viewcontroller wave, plan 4, Task 8; defect 550)

- Java: `RoomDrawingState.updateEditableProperty(ANGLE, value)` (`PlanController.java:14338`) turns the typed angle into radians with `Math.toRadians`, which OpenJDK 21 computes as `angdeg * 0.017453292519943295`; the new end is then `xStart + length * cos(angle)`, `yStart - length * sin(angle)` rounded to floats by the model.
- Before: JSweet's arrow `x * Math.PI / 180` (a product, then a quotient) differs from Java's single product by an ulp for some angles, which moved the float end by one ulp.
- After: the call is `Math.toRadians`, the bridge of V2-T3-1.
- Reach: a typed angle in the room drawing state. Found by the sweep of V4-F (`sites8.mjs`, seeds 8101 and 8102, 4E8 random segments each, kept in `tests/unit/fixtures/plan-controller/witness-search-task8.txt`): -217 degrees on a room side from (1135.5991, 2013.5104) to (-2892.8777, 2961.561): Java's point is (-2169.5774, -477.11874), the core's (-2169.5774, -477.1187).
- Proof: the scenario "a room side typed by its angle: -217 degrees on a side of 4138.5293 (defect 550)", printed by OpenJDK 21, red before the fix.

### PlanController's polyline drawing state turned the typed degrees into radians with JSweet's arrow (2026-12-07, viewcontroller wave, plan 4, Task 8; defect 551)

- Java: `PolylineDrawingState.updateEditableProperty(ANGLE, value)` (`PlanController.java:15304`) turns the typed angle into radians with `Math.toRadians`, which OpenJDK 21 computes as `angdeg * 0.017453292519943295`; the new end is then `xStart + length * cos(angle)`, `yStart - length * sin(angle)` rounded to floats by the model.
- Before: JSweet's arrow `x * Math.PI / 180` (a product, then a quotient) differs from Java's single product by an ulp for some angles, which moved the float end by one ulp.
- After: the call is `Math.toRadians`, the bridge of V2-T3-1.
- Reach: a typed angle in the polyline drawing state. Found by the sweep of V4-F (`sites8.mjs`, seeds 8101 and 8102, 4E8 random segments each, kept in `tests/unit/fixtures/plan-controller/witness-search-task8.txt`): -217 degrees on a segment from (1135.5991, 2013.5104) to (-2892.8777, 2961.561): Java's point is (-2169.5774, -477.11874), the core's (-2169.5774, -477.1187).
- Proof: the scenario "a polyline segment typed by its angle: -217 degrees on a segment of 4138.5293 (defect 551)", printed by OpenJDK 21, red before the fix.

### PlanController's wall angle tip used JSweet's arrow (2026-12-07, viewcontroller wave, plan 4, Task 8, fix round 1; defect 552)

- Java: `AbstractWallState.getWallAngleInDegrees(Wall, float)` (`PlanController.java:10460, 10472`) rounds `Math.toDegrees(atan2(dy, dx))`, `toDegrees` being `angrad * 57.29577951308232`, to the angle of the tool tip.
- Before: the core used JSweet's arrow `x * 180 / Math.PI`, an ulp away; for the doubles within an ulp of a half degree the two round differently. `atan2(117552 / 65536, -13470125 / 65536)` is 3.132866007329821, which Java rounds to 179 and the arrow to 180.
- After: 12a9974 moved the call (at 11735 and 11746 of the file as it stood after it) to the `Math.toDegrees` bridge (commit 12a9974 is the fix; this defect's commit adds its test and its record). The other call of the class (the angle of a wall that follows another: `180 - toDegrees(...)` of a cross and a dot of unit vectors) is the same idiom; no pair of unit vectors with an axis-aligned previous one reaches its witnesses (`s180.mjs`), so only the plain call has a scenario.
- Reach: the wall drawing state's tool tip, for a segment from (0, 0) to (-205.5377960205078, -1.793701171875) (dy = 117552 / 65536, dx = -13470125 / 65536). Found by the review of Task 8 (`s2full.mjs`: the 174 doubles within 4096 ulps of a half degree where the arrow and Java differ, then every float pair that reaches one: 20 of them; kept in witness-search-task8.txt). The V4-F sweep S2 drew 4E7 random directions and could not find them.
- Proof: the scenario "a wall drawn to (-205.5378, -1.7937012): the angle tool tip is 179 degrees, the half degree of atan2 rounds down (defect 552)", printed by OpenJDK 21, red at 12a9974's parent and green at it.

### PlanController's dimension line angle tip used JSweet's arrow (2026-12-07, viewcontroller wave, plan 4, Task 8, fix round 1; defect 553)

- Java: `DimensionLineDrawingState.moveMouse`'s tool tip (`PlanController.java:12994`) rounds the angle of `getDimensionLineAngle` (`:12902`), `Math.toDegrees(atan2(dy, dx))`, `toDegrees` being `angrad * 57.29577951308232`, to the angle of the tool tip.
- Before: the core used JSweet's arrow `x * 180 / Math.PI`, an ulp away; for the doubles within an ulp of a half degree the two round differently. `atan2(117552 / 65536, -13470125 / 65536)` is 3.132866007329821, which Java rounds to 179 and the arrow to 180.
- After: 12a9974 moved the call (at 13654 of the file as it stood after it) to the `Math.toDegrees` bridge (commit 12a9974 is the fix; this defect's commit adds its test and its record). The class has no `180 - toDegrees(...)` call.
- Reach: the dimension line drawing state's tool tip, for a segment from (0, 0) to (-205.5377960205078, -1.793701171875) (dy = 117552 / 65536, dx = -13470125 / 65536). Found by the review of Task 8 (`s2full.mjs`: the 174 doubles within 4096 ulps of a half degree where the arrow and Java differ, then every float pair that reaches one: 20 of them; kept in witness-search-task8.txt). The V4-F sweep S2 drew 4E7 random directions and could not find them.
- Proof: the scenario "a dimension line drawn to (-205.5378, -1.7937012): the angle tool tip is 179 degrees (defect 553)", printed by OpenJDK 21, red at 12a9974's parent and green at it.

### PlanController's room side angle tip used JSweet's arrow (2026-12-07, viewcontroller wave, plan 4, Task 8, fix round 1; defect 554)

- Java: `RoomDrawingState.getRoomSideAngle` (`PlanController.java:13948, 13959`) rounds `Math.toDegrees(atan2(dy, dx))`, `toDegrees` being `angrad * 57.29577951308232`, to the angle of the tool tip.
- Before: the core used JSweet's arrow `x * 180 / Math.PI`, an ulp away; for the doubles within an ulp of a half degree the two round differently. `atan2(117552 / 65536, -13470125 / 65536)` is 3.132866007329821, which Java rounds to 179 and the arrow to 180.
- After: 12a9974 moved the call (at 14648 and 14657 of the file as it stood after it) to the `Math.toDegrees` bridge (commit 12a9974 is the fix; this defect's commit adds its test and its record). The other call of the class (the angle of a side that follows another: `180 - toDegrees(...)` of a cross and a dot of unit vectors) is the same idiom; no pair of unit vectors with an axis-aligned previous one reaches its witnesses (`s180.mjs`), so only the plain call has a scenario.
- Reach: the room drawing state's tool tip, for a segment from (0, 0) to (-205.5377960205078, -1.793701171875) (dy = 117552 / 65536, dx = -13470125 / 65536). Found by the review of Task 8 (`s2full.mjs`: the 174 doubles within 4096 ulps of a half degree where the arrow and Java differ, then every float pair that reaches one: 20 of them; kept in witness-search-task8.txt). The V4-F sweep S2 drew 4E7 random directions and could not find them.
- Proof: the scenario "a room side drawn to (-205.5378, -1.7937012): the angle tool tip is 179 degrees (defect 554)", printed by OpenJDK 21, red at 12a9974's parent and green at it.

### PlanController's polyline segment angle tip used JSweet's arrow (2026-12-07, viewcontroller wave, plan 4, Task 8, fix round 1; defect 555)

- Java: `PolylineDrawingState.getSegmentAngle` (`PlanController.java:14983, 14994`) rounds `Math.toDegrees(atan2(dy, dx))`, `toDegrees` being `angrad * 57.29577951308232`, to the angle of the tool tip.
- Before: the core used JSweet's arrow `x * 180 / Math.PI`, an ulp away; for the doubles within an ulp of a half degree the two round differently. `atan2(117552 / 65536, -13470125 / 65536)` is 3.132866007329821, which Java rounds to 179 and the arrow to 180.
- After: 12a9974 moved the call (at 15209 and 15218 of the file as it stood after it) to the `Math.toDegrees` bridge (commit 12a9974 is the fix; this defect's commit adds its test and its record). The other call of the class (the angle of a segment that follows another: `180 - toDegrees(...)` of a cross and a dot of unit vectors) is the same idiom; no pair of unit vectors with an axis-aligned previous one reaches its witnesses (`s180.mjs`), so only the plain call has a scenario.
- Reach: the polyline drawing state's tool tip, for a segment from (0, 0) to (-205.5377960205078, -1.793701171875) (dy = 117552 / 65536, dx = -13470125 / 65536). Found by the review of Task 8 (`s2full.mjs`: the 174 doubles within 4096 ulps of a half degree where the arrow and Java differ, then every float pair that reaches one: 20 of them; kept in witness-search-task8.txt). The V4-F sweep S2 drew 4E7 random directions and could not find them.
- Proof: the scenario "a polyline segment drawn to (-205.5378, -1.7937012): the angle tool tip is 179 degrees (defect 555)", printed by OpenJDK 21, red at 12a9974's parent and green at it.

### PlanController's typed arc extent used JSweet's arrow (2026-12-07, viewcontroller wave, plan 4, Task 8, fix round 1; defect 556)

- Java: `WallDrawingState.updateEditableProperty(ARC_EXTENT, value)` (`PlanController.java:11055`) turns the typed degrees into radians with `Math.toRadians` (toRadians (angdeg * 0.017453292519943295)) before the float cast of the arc extent.
- Before: the core used JSweet's arrow `x * Math.PI / 180`, an ulp away, so the float cast landed on the other side of a float midpoint: a typed 45.000020035259304 gave 0.7853985 where OpenJDK 21 gives 0.78539854.
- After: 12a9974 moved the call to the `Math.toRadians` bridge (commit 12a9974 is the fix; this defect's commit adds its test and its record).
- Reach: the typed arc extent of a wall in the wall drawing state. The V4-F sweep S6 (random values and a grid of multiples of 0.001 degree) found nothing and was wrong to say so: its witnesses are doubles within 3 ulps of a float midpoint, 28 838 205 of them from 7.6E-6 to 3 pi / 2 radians (`s6.mjs`, kept in witness-search-task8.txt, found by the review of Task 8).
- Proof: the scenario "a wall typed with an arc extent of 45.000020035259304 degrees: the arc extent in radians is 0.78539854 (defect 556)", printed by OpenJDK 21, red at 12a9974's parent and green at it.

### Home.addLevel added the elevation index in doubles (2026-12-07, viewcontroller wave, plan 4, final review fix wave; defect 557)

- Java: `Home.addLevel` (`Home.java:636-661`) gives a level with no elevation index `homeLevel.getElevationIndex() + 1` for the last level at its elevation (`:642`), an `int` sum: after a level of index `Integer.MAX_VALUE` it is `Integer.MIN_VALUE`.
- Before: the core added in doubles, so the level took `2147483648`, an index the saved home and the sort by elevation index read back differently.
- Also Java's `LEVEL_ELEVATION_COMPARATOR` (`Home.java:58-67`) returns the `int` difference of the two indexes, which wraps: the level at `Integer.MIN_VALUE` sorts after the one at `Integer.MAX_VALUE` (`-2147483648 - 2147483647` is `1`). The core's difference was `-4294967295` and sorted it first, so the scenario's `levels ADD` index and its level order differ too.
- After: `(homeLevel.getElevationIndex() + 1) | 0` and `(level1.getElevationIndex() - level2.getElevationIndex()) | 0`.
- Reach: `PlanController.addLevelAtSameElevation` (and `addLevel`) through `createLevel` and `Home.addLevel`, and `LevelController.updateLevels`; a home file can carry an index that large (the XML handler reads it). It closes items 44 and 52 of `docs/REFACTOR.md`.
- Proof: the scenario "a level added at the elevation of one whose elevation index is Integer.MAX_VALUE gets Java's wrapped index (defect 557)" (`-2147483648` where the core printed `2147483648`, and `levels ADD n1 1`, the level after `l1`, where the core's comparator put it first; the first scenario to give an int above 2^24 to a `call`, as `i32:2147483647`) and the model test "addLevel gives a level without an index 1 + the index of the last level at its elevation, as an int that wraps at Integer.MAX_VALUE", both printed by OpenJDK 21 and red at the parent.

### HomePieceOfFurniture's level comparator took the index difference in doubles (2026-12-07, viewcontroller wave, plan 4, final review fix wave; defect 558)

- Java: the private `compare(Level, Level)` of `HomePieceOfFurniture` (`HomePieceOfFurniture.java:282-297`, behind `getFurnitureComparator(LEVEL)`) returns `level1.getElevationIndex() - level2.getElevationIndex()`, an `int` that wraps: `Integer.MIN_VALUE` against `Integer.MAX_VALUE` is `1`, `Integer.MAX_VALUE` against the default index `-1` is `Integer.MIN_VALUE`.
- Before: the core's difference was a double (`-4294967295`, `4294967295`), the same idiom as `Home`'s comparator (defect 557, found with it).
- After: `(level1.getElevationIndex() - level2.getElevationIndex()) | 0`.
- Reach: the furniture table's sort by level (the sign of the answer decides the order; page code and the model's own sorting read nothing else). Not reached by `PlanController`; fixed with 557's class.
- Proof: the test "HomePieceOfFurniture.getFurnitureComparator returns the int difference of the elevation indexes, which wraps", values printed by OpenJDK 21 (reflection on the private method), red at the parent.

### Compass.GeographicPoint held the doubles of its coordinates (2026-12-07, audit pass, Task 2, the model sweep; defect 559, item 42)

- Java: `private static class GeographicPoint` holds two `private final float` fields (`Compass.java:1078-1079`); its constructor takes the two coordinates as `float` (`:1081`) and stores them (`:1082-1083`); the table of `initGeographicPoint` is written with float literals (`new GeographicPoint(51.466667f, 0f)`, `:673`).
- Before: the constructor stored the doubles it was given, and the table the core builds holds JSweet's shorter double literals (351 of its 512 points differ from Java's literals as doubles; each coordinate is the same float, measured).
- After: `Math.fround` where the constructor assigns the two values.
- Reach: none that shows. `Compass.ts` reads one point, the default zone "UTC" (Greenwich, `51.466667`, `0`), and `(float)Math.toRadians` of that coordinate gives the same float as Java's (0.8982627987861633, measured for the double and for its float); a point whose double and float differ after the cast (164 of the 1024 coordinates, measured) would show in `Compass.getLatitude`/`getLongitude` the day the zone is read from the browser (`Compass.ts:33-37`).
- Proof: "Compass.GeographicPoint:1081 takes Java's floats at its float parameters" (`model-float-parameters.test.mjs`), red before the fix.

### BackgroundImage.getScale took doubles and returned the double quotient (2026-12-07, audit pass, Task 2, the model sweep; defect 560, items 31 and 42)

- Java: `public float getScale()` (`BackgroundImage.java:123-127`) calls `public static float getScale(float scaleDistance, float scaleDistanceXStart, float scaleDistanceYStart, float scaleDistanceXEnd, float scaleDistanceYEnd)` (`:135-141`), which returns `(float)(scaleDistance / Point2D.distance(...))`: the five parameters are floats and the quotient is cast to a float.
- Before: the static form divided the doubles it was given and returned the double quotient (ruling P3-C of plan 3: no controller of plan 3 reached it, the callers being page code); the instance form returned it too.
- After: `Math.fround` of the five parameters and of the quotient. The instance form reads its float fields and gets the float of the quotient through the static form.
- Reach: page code only (`Ground3D.js:120`, `PlanComponent.js:2035-2043`, `:2612`, `JSViewFactory.js:489`, `:527`, carried by item 39); no core file calls it. Their scale is now Java's float.
- Proof: the entry `BackgroundImage:135` of `model-float-parameters.test.mjs`, red before the fix: `getScale(0.3, 94.4, 1/3, 12.3000001, 7.7)` is 0.003639459 and `getScale(123.456, 2.2, 0.7, 45.6, 7.1)` is 2.8141744, as `Float.toString` prints them (OpenJDK 21, `BackgroundImage.getScale` of bb90e71 called with the floats of those doubles).

### The HomeFurnitureGroup float-angle constructors used the double given (2026-12-07, audit pass, Task 2, the model sweep; defect 561, item 42)

- Java: `HomeFurnitureGroup(List<HomePieceOfFurniture>, float angle, boolean modelMirrored, String name)` (`HomeFurnitureGroup.java:89-93`) and `HomeFurnitureGroup(String id, List, float angle, boolean, String)` (`:101-105`, the one the others end in): the angle is a float, passed to `super.setAngle(angle)` (`:132`) and to `updateLocationAndSize(furniture, angle, true)` (`:136`), which turns each piece's outline by it. The leading-piece shape passes `leadingPiece.getAngle()` (`:79`), a float.
- Before: `super.setAngle` rounded the angle but `updateLocationAndSize` received the double given, so the group's location and size (`x`, `y`, `width`, `depth`) were those of another angle than the one the group held.
- After: `angle = Math.fround(angle)` once, after the shapes' destructuring, before either use.
- Reach: a caller that passes a double: the page's furniture code builds the group through the leading-piece shape, which gives a float; `FurnitureController` and the page do not pass one today (plan 3's review, V3-T3-N). Closed here because V4-T2-F1 applies whether or not a caller shows.
- Proof: the entry `HomeFurnitureGroup:89,101` of `model-float-parameters.test.mjs`, red before the fix: two chairs (45 x 50 x 90) at (100.3, 200.7) turned 0.3 and at (130.126, 260.9) turned 1.1, grouped at the angle 0.10274000200000001, gave `x` 118.1375503540039 and `width` 96.01435852050781 where OpenJDK 21 (`HomeFurnitureGroup(List, float, boolean, String)` of bb90e71) prints 118.13754, 232.88094, 96.01437, 118.21329, 90.0.

### `HomePieceOfFurniture.setShininess` took -0 for 0 (2026-12-07, audit pass, Task 5 fix wave; defect 562, review A I1)

- Java: `setShininess(Float shininess)` (`HomePieceOfFurniture.java:1163-1166`) fires unless `shininess != this.shininess && (shininess == null || !shininess.equals(this.shininess))` is false: the two are `Float` objects, `!=` is the reference test (always true for a new `Float`) and `Float.equals` compares the bits, so 0 and -0 differ and two NaNs are equal. `HomeFurnitureGroup.setShininess` (`HomeFurnitureGroup.java:912-918`) hands its value to each piece, so it inherits the rule.
- Before: `shininess !== this.shininess && (shininess == null || !(shininess === this.shininess))`, JSweet's rendering of `!x.equals(y)` on numbers: `0 === -0` is true, so a piece at 0 kept +0 when given -0, and fired nothing where Java fires.
- After: `!Float.equals(shininess, this.shininess)` (the bridge of `core.js`, ruling AP-T5-2). The rest of the model's `Float` comparisons were checked against their Java in the same pass: `Wall` (arc extent, heights) and `HomeMaterial.equals` already compared the bits; `Label.setPitch` compares a `Float` that is never -0 after `toPositiveAngle`, and two NaNs make no event either way (`firePropertyChange` treats them as equal), so it is not a defect; `Polyline.setElevation` compares a primitive `float` (`!=`, where -0 equals 0). The other `x !== this.x && (x == null || !(x === this.x))` sites compare strings, `Integer`s and a shape string, which are compared by value (`!==`) in both languages; they were reduced to `x !== this.x` without a change of behaviour.
- Reach: a caller that gives -0 to a piece that holds 0 (or the reverse): the event, and the stored sign, which `1 / getShininess()` shows, differ from Java's, and so do a saved home's `shininess` attribute and the undo history built from the event.
- Proof: `HomePieceOfFurniture.test.mjs`, "HomePieceOfFurniture.setShininess tells -0 from 0 ...", red before the fix: `setShininess` of 0, -0, -0, 0, NaN, NaN fires `[SHININESS null 0.0, SHININESS 0.0 -0.0, SHININESS -0.0 0.0, SHININESS 0.0 NaN]` (OpenJDK 21, `HomePieceOfFurniture` of bb90e71, a texturable catalog piece) and the group's two pieces hold -0 after `setShininess(0)` then `setShininess(-0)` (`1 / getShininess()` is -Infinity); the page fired two events and kept +0.

### `PlanController.computeIntersection` returned the end of the first line as given (2026-12-08, audit pass, Task 5 fix wave; defect 563, review C minor 2)

- Java: `static float [] computeIntersection(float xPoint1, ..., float yPoint4)` (`PlanController.java:3120-3121`): the eight parameters are floats, and `float x = xPoint2; float y = yPoint2;` (`:3123-3124`) is what two parallel lines, or two lines whose slopes are within 1.004 of each other, return (`:3152`). The same review found eight more methods of the controller with a float parameter that the TypeScript left to its callers to round: `flipItem` (`axisCoordinate`, `:1218`), `flipPieceOfFurnitureName` (`nameBaseOffset`, `:1409`), `createLabel` (`:1919`), `applyFactorToTextSize` (`:2156`), `adjustMagnetizedPieceOfFurniture` (`:2654`), `updateSelectedItems` (`:10121`), `createAndSelectRoom` (`:14137`) and `createAndSelectPolyline` (`:15129`).
- Before: `let x = xPoint2` returned the double a caller gave; the products and differences rounded after it, so only that return (and the points the first line's end reaches) held the double. The controller's own callers pass floats (a wall's or a piece's coordinates), so no gesture shows it.
- After: each of the nine methods rounds its scalar float parameters at entry, `x = Math.fround(x)`, as the other methods of the file do (V4-T2-F1: Java's float semantics at every step, witness or not). The dispatchers `moveSelection`, `releaseMouse` and `zoom` now round at their own entry in that one form, instead of at the call of the state. The float arrays (`flipItem`'s `itemTextBaseOffsets`) hold the floats their callers made.
- Reach: a caller of the public static method that passes a double (page code or a test); `createLabel` and `adjustMagnetizedPieceOfFurniture` are public here but their callees (`LabelController`'s creation shape, `adjustPieceOfFurnitureOnWallAt`) already round the same values, so they show nothing; the six private ones are reached only through states that hand floats.
- Proof: `PlanControllerEdits.test.mjs`, "PlanController.computeIntersection takes its eight float parameters as floats ...", red before the fix: two horizontal lines ending at x = 0.1 (not a float) return `[0.1, 0]` where Java's float parameter makes it `Math.fround(0.1)`, 0.10000000149011612. The expected value is Java's own conversion (`:3120-3124`: a float parameter holds a float), not an output of the TypeScript.

### `PlanController.flipItem` used its text base offsets as given (2026-12-08, audit pass, Task 5 fix wave, batch 4; defect 564)

- Java: `protected void flipItem(Selectable item, float [] itemTextBaseOffsets, ...)` (`PlanController.java:1218`): the array holds floats, and a room's vertical flip reads `float baseOffset = itemTextBaseOffsets [0];` and multiplies it by `(float)Math.sin(...)` as floats (`:1323-1330`). The same batch checked the 14 private `getToolTipFeedbackText(float ...)` overloads (`:11578` ... `:15902`): their callers hand floats, and each now rounds its parameters at entry (V4-T2-F1, ruling AP-T5-16).
- Before: the array was read as given, so a room's name and area offsets were moved by the double product of a double offset, rounded once, where Java rounds the offset first. `flipSelectedItems` builds the array from `getTextBaseOffset`, which returns a float, so the controller's own gesture never showed it; the method is protected (a subclass, or a test, calls it).
- After: `flipItem` takes the array through `Float.toFloatArray` at entry (V1-FR-2: the caller's array when every element already is a float, else a copy of the rounded elements).
- Proof: `PlanControllerEdits.test.mjs`, "PlanController.flipItem takes its float [] of text base offsets as floats ...", red before the fix: offsets `[3.7, 3.7]` and a name angle of 1 give a name x offset one float away from Java's `fround(0 - fround(fround(3.7) * fround(sin 1)))`. The expected value is Java's float arithmetic on the float parameter, not an output of the TypeScript.

### jsXmlSaxParser fetched a DOCTYPE's external entities and expanded nested ones (2026-12-12, libraries wave plan 1, Task 1; defect 565)

- Java: none; the reference is the rule (ruling L1-D). Our exporter writes no DOCTYPE and Java's at bb90e71 neither (`HomeXMLExporter.java`), so no home or model of ours declares one.
- Before: a `Home.xml` or a `.dae` starting `<!DOCTYPE home [<!ENTITY x SYSTEM "/probe">]>` made the vendored parser call `SAXParser.prototype.resolveEntity`, which calls `loadFile`: a synchronous `XMLHttpRequest` GET to the named URL whose text landed in the parsed document (a probe of the sandbox saw the request). Nested internal entities were expanded without limit.
- After: `HomeRecorder.parseHomeXMLEntry` and `DAELoader.parseEntryScene` throw `SAXException("DOCTYPE is not allowed")` when the text matches `/<!DOCTYPE/i`, before any parsing; the existing `catch` reports it (`homeError`, or an empty scene). A COLLADA model declaring any DOCTYPE, even a harmless one, now loads as an empty scene. Task 3's reader takes the rule over.
- Proof: `tests/unit/core/XmlDoctype.test.mjs`, red before the fix: the external entity sent a request, the nested one was parsed, and the DAE path recorded the request.

### The vendored undo library threw a bare Error and added a space to an empty name (2026-12-12, libraries wave plan 1, Task 2; defects 566 and 567)

Defect 566 (REFACTOR.md item 35):
- Java: `AbstractUndoableEdit.undo()` throws `new CannotUndoException()` when the edit is not alive or already done, and `redo()` a `CannotRedoException` (`javax.swing.undo`, OpenJDK 21); both have a null message.
- Before: the vendored `swingundo.js` threw a bare `Error` for a second `undo()` or `redo()` (its exception constructor returned `_super.call(this) || this`): no instance of its class, no `__classes`, an empty message.
- After: `sh3djs/src/core/lib/undo/` throws `CannotUndoException` / `CannotRedoException`, real instances of their classes with a null message; no code the core ships still reads `swingundo.js`.
- Proof: `tests/unit/core/lib/undo.test.mjs` against `tests/unit/fixtures/undo/undo.txt` (OpenJDK 21's output): "exception classes" and the lines `second undo: javax.swing.undo.CannotUndoException: null`, `second redo: javax.swing.undo.CannotRedoException: null`.

Defect 567 (REFACTOR.md item 63):
- Java: `AbstractUndoableEdit.getUndoPresentationName()` returns the UI text alone (`AbstractUndoableEdit.undoText`) when the edit's name is empty (`"Undo"`, `"Redo"`), and the text, a space and the name otherwise.
- Before: the vendored class returned `"Undo "` / `"Redo "` with a trailing space for an unnamed edit (the compound edits `PlanController.deleteSelection` posts have no name).
- After: `"Undo"` / `"Redo"`.
- Proof: `undo.test.mjs`, the lines `abstract name=[] undo=[Undo] redo=[Redo]`, `compound-empty ...` and `compound-unnamed ...` of `undo.txt`, produced by the program in its `#` lines.

`swingundo.js` no longer ships (ruling L1-G: `licenses/sweethome3djs/THIRDPARTY-LICENSE-OPEN-JDK.TXT` stays): `sh3djs/lib/vendor/swingundo.js`, its minified `dist/lib/swingundo.min.js` and `types/j4ts-swingundo.d.ts` are removed; the `javax.swing.undo` classes now compile into `sweethome3d.min.js` from `sh3djs/src/core/lib/undo/`. The mentions of `swingundo.js` above (the vendored files, the shipped scripts, the sha256 table) describe the tree before this change.

### The page's XML parse rewrote every apostrophe and kept raw whitespace in attribute values (2026-12-12, libraries wave plan 1, Task 3; defects 568, 569 and 570)

Defect 568:
- Java: the SAX parser reads a document as XML 1.0 says: either quote delimits an attribute value, `&apos;` and `&quot;` stand for the characters, and an apostrophe elsewhere is an ordinary character (OpenJDK 21, `tests/unit/fixtures/xml/events.txt`).
- Before: `HomeRecorder.parseHomeXMLEntry` ran `xmlContent.replace(/\'/g, '"')` because `jsXmlSaxParser` converted `&apos;` to `'` too early. A Home.xml written by another program with a raw `'` (a text `l'étoile`, a value `name="it's"`) was corrupted (`l"étoile`) or refused (`name="it"s"` is not well formed). Our own exporter writes `&apos;`, so a home it wrote read back right.
- After: `XmlReader.parse` (`sh3djs/src/core/lib/xml/`) reads the text as it is. The rewrite, Task 1's regex DOCTYPE checks (the reader refuses any DOCTYPE itself, ruling L1-D; its messages carry the position, `Line 1, column 22: A DOCTYPE is not allowed`) and the chain of `.replace` calls that decoded `&quot;`, `&lt;`, `&gt;` and `&amp;` in `HomeXMLHandler.startElement` and `getCharacters()` are gone: the reader decodes every reference once (defect 570).
- Proof: `tests/unit/core/XmlReaderCallSites.test.mjs`, red before the switch: the two apostrophe tests (the document was refused).

Defect 569:
- Java: attribute-value normalisation (XML 1.0, 3.3.3): a tab, a line feed, a carriage return or a CRLF in a value reads as one space; the references `&#9;`, `&#10;` and `&#13;` read as the character (`events.txt`, `input/ok-whitespace.xml`).
- Before: `jsXmlSaxParser` kept the raw character (its attribute-whitespace normalisation was off).
- Also in a text (same cause, one number: both are the XML 1.0 normalisation the old parser skipped and Java applies): a raw carriage return or CRLF reads as one line feed (XML 1.0 2.11, `XmlReader.ts`; Java, `input/ok-reference-not-redecoded.xml`: `p\r\nq` reads `p LF q`, `x&#13;y` stays `x CR y`). A label `x\r\ny`, which `XMLWriter` writes as `x\r&#10;y`, used to read back `x\ny` and now reads `x\n\ny`, as in Java: not a regression against Java.
- After: one space each in a value, one line feed in a text, as Java. `XMLWriter` escapes only the line feed (`&#10;`), so a name holding a raw tab or carriage return that our exporter wrote (as Java's does) now reads back with a space, and a carriage return in a text reads as a line feed: the exporter should write `&#9;` and `&#13;` (in a value) and `&#13;` (in a text) too; not changed here, since it changes the bytes the golden files pin (carried to the next exporter change).
- Proof: `XmlReaderCallSites.test.mjs`, "a raw tab, line feed or carriage return in an attribute value reads as one space" and "a raw carriage return or CRLF in a text reads as one line feed", red before the switch.

Defect 570 (fix round 1):
- Java: `HomeXMLHandler.java` at bb90e71:534-536 stores `attributes.getValue(i)` and the characters as the parser gave them; OpenJDK 21 reads `a&#38;lt;b` as `a&lt;b`, `t&#38;lt;u` as `t&lt;u` and a CDATA `a&lt;b &amp; c` as written (`events.txt`, `input/ok-reference-not-redecoded.xml`).
- Before: the adapter's `.replace("&quot;"...).replace("&amp;", "&")` chain ran on every attribute value and on every text after jsXmlSaxParser: it was right for text the parser left undecoded, but decoded a second time whatever the parser had already decoded or kept literal: `a&#38;lt;b` read `a<b`, `t&#38;lt;u` read `t<u`, the CDATA read `a<b & c`.
- After: the chain is gone; one decoding, by `XmlReader`.
- Proof: `XmlReaderCallSites.test.mjs`, "what the parser has already decoded or kept literal is not decoded again", red on 0d92ec6's sources (actual `a<b &c`).

Not defects (no handler's result changes): the text between two tags that is only whitespace now reaches `characters` (Java does; `jsXmlSaxParser` sent it to `ignorableWhitespace`): `HomeXMLHandler` empties its buffer at every `startElement` and `DAEHandler` trims, and the golden round trip, the 1026-case `HomeXMLHandler` comparison with OpenJDK 21 and the upstream `HomeFileRecorderTest` pass unchanged on the new reader. The reader refuses what Java refuses (46 inputs in `events.txt`).

`jsXmlSaxParser.min.js` no longer ships (`sh3djs/lib/`, `dist/lib/`, `dev/index.html`); its licence file stays in `licenses/` (ruling L1-G).

### JSZip opened any archive, accepted what Java refuses, and lost or broke entries (2026-12-12, libraries wave plan 1, Tasks 4 and 5; defects 571 to 577)

The editor opens every home and model zip, saves homes (in a web worker) and computes digests through `ZipArchive` / `ZipWriter` (`sh3djs/src/core/lib/zip/`, ruling L1-B), no longer through the vendored JSZip 2.x. Every defect below has a failing-before test in `tests/unit/core/ZipCallSites.test.mjs`, run on the sources of the merge before the call sites were switched (RED), then on the switched ones.

Defect 571 (the headline):
- Java: none; the reference is the rule (ruling L1-F). `java.util.zip` has no limit, and OpenJDK 21's `ZipFile` opens 10 001 entries as well; ours refuses what an editor in a tab cannot hold.
- Before: JSZip opened any archive and inflated what it was asked (a deflate stream is at most 1032 times its size: a few hundred KB inflate to gigabytes), whatever the number of entries.
- After: more than 10 000 entries, or more than 256 MiB declared in all (`ZipLimits`), is a `ZipException` when the archive is opened, before anything is inflated, at every site (`HomeRecorder.readHome` reports it through `homeError`, `ModelLoader` through `modelError`). An entry that inflates to more than its declared size stops at the first byte over.
- Proof: "an archive of 10 001 entries is refused", "an archive that inflates to more than 256 MiB is refused" and "... as a model too". RED before: `home a home` (the home opened) and `entry model.obj`.

Defect 572:
- Java: `ZipFile.entries()` lists the central directory in order (`tests/unit/fixtures/zip/java-archives.txt`: `Home.xml`, `ContentDigests`, `0`, `1/model.obj`, `1/texture.jpg`, `2`).
- Before: JSZip kept its entries in a plain object, so the integer-like names came first (`0`, `2`, then `Home.xml`): `ModelLoader`'s "first entry" fallback and every search by `file(regexp)` saw another order than the file's.
- After: the order of the central directory.
- Proof: "the first entry ModelLoader falls back on is the first of the central directory". RED before: `entry 0`.

Defect 573:
- Java: `ZipFile` refuses a name that is not valid UTF-8, flag or no flag, with `ZipException: invalid CEN header (bad entry name or comment)` (`tests/unit/fixtures/zip/names/java-output.txt`).
- Before: JSZip opened the archive and read each byte of such a name as one character.
- After: a `ZipException` at opening. A valid UTF-8 name without the flag reads as UTF-8 in both: not a defect (the test passes with JSZip).
- Proof: "a name that is not valid UTF-8 is refused". RED before: `entry a\ufffd` (the name read anyway).

Defect 574:
- Java: a name is a name (`java-names.zip`, written by OpenJDK 21, holds `__proto__`; `call-sites/has-own-property.zip` holds `hasOwnProperty`, and `call-sites/java-output.txt` lists both).
- Before: JSZip's plain `files` object lost `__proto__` (`zip.file('__proto__')` found nothing) and broke on `hasOwnProperty` (`TypeError: this.files.hasOwnProperty is not a function` in every `file(regexp)`: a model zip holding such an entry never loaded).
- After: the names are keys of a `Map`: any name is an ordinary entry.
- Proof: the two tests "an entry named __proto__ ..." and "an archive with an entry named hasOwnProperty ...". RED before: `entry null` and the `TypeError`.

Defect 575:
- Java: `ZipEntry.isDirectory()` is true for a name ending with `/` only (`call-sites/java-output.txt`: `dos-directory-bit.zip`, `model.obj`, `directory=false`).
- Before: JSZip also took the DOS directory bit (0x10) of the external attributes for a folder, and the file disappeared from `file(regexp)` (a model zip made by such a tool answered "Empty file").
- After: only the trailing slash.
- Proof: "an entry with the DOS directory bit but no trailing slash is a file". RED before: the loader's `Empty file`.

Defect 576 (ruling L1-F, not a Java match):
- Java: a damaged entry is not refused outright. `DefaultHomeInputStream.readHome` (bb90e71:232-253, 318-323) first reads every entry with a `ZipInputStream`, which refuses a CRC-32 or a size that is not its header's (`ZipException: invalid entry CRC (expected 0x43548a50 but got 0x190ed00a)`, `invalid entry size (expected 50 but got 53 bytes)`, `call-sites/java-output.txt`, the `stream` lines); it then catches that, checks the entries with `ZipFile`, which does not check the CRC (the `ZipFile` lines), rebuilds a temporary archive of the entries it could read and finishes with `DamagedHomeIOException` (or marks the home repaired); `HomePane` then offers to open the damaged home. Models are read through `jar:` URLs, that is `ZipFile`: Java never checks a model's CRC.
- Before: JSZip's CRC check is off by default and it ignored the declared size: a damaged `Home.xml` opened with whatever bytes inflated, and so did a damaged model or texture.
- After: `ZipEntry.bytes()` / `text()` / `binary()` throw a `ZipException` (`does not match its CRC-32`, `the stream gives N bytes, not the declared M`). The home does not open (`homeError`), a damaged model is `modelError`, a damaged texture gives no texture (defect 577). This is ruling L1-F's choice, not Java's behaviour: the JS edition has no damaged-home path (no "open the damaged home" dialog, no rebuilt archive), so it refuses what it cannot read rather than hand wrong bytes to the parsers. Reach: a home or model zip whose data was damaged but that Java would open (the damaged home through its repair dialog, a damaged model silently) is refused here.
- Proof: "a home whose Home.xml does not match its CRC-32 or its size is refused". RED before: `home ñ`.

Defect 577 (fix round 1):
- Before (found by the phase C review): with the new CRC check (576), `ModelLoader.parseNextWaitingEntry` read an entry's content before it removed the entry from its queue: when the read threw on the asynchronous path the entry stayed, and every later load on that loader met it again and reported its error to the new model's observer (a bad model then two good ones: error, error, error, three entries left; JSZip never threw there: loaded, loaded, loaded). A damaged texture, read in the `setTimeout` of `loadTextureImages`, threw uncaught and left `parserBusy` true for ever. `HomeRecorder.writeZipEntry` called `zipOut.add` inside the request's `load` listener without a catch: a refusal of the writer (65 535 entries, 4 GiB) was uncaught and the save never finished, with no word to the user.
- After: the entry leaves the queue before it is read, an error is reported to that entry's own observer (`modelError`) and the loader goes on with the next one; a texture that cannot be read gives no texture, as a missing one (`setTextureImage(null)`); the writer's refusal reaches `contentError`, so `homeError` is called.
- Proof: `ZipCallSites.test.mjs`, "a damaged model reports its own error, then the models after it ...", "a damaged texture gives no texture ...", "a content the zip writer refuses is reported by the save ...". RED on 9d28464 (the JSZip call sites: loaded, a texture, saved) and on 06a3830 (error, error, error for the models; the uncaught `ZipException`s).

Library differences that are not defects (no call site shows them): the writer sets the UTF-8 flag on every name (JSZip never did; the names of a home are ASCII), writes the date it is given as UTC (JSZip the clock), stores an entry deflate cannot shrink, and refuses 65 535 entries or a total over 4 GiB; encryption and methods other than 0 and 8 are refused with a `ZipException` where JSZip threw its own errors to the same handlers (`zipError`); `text()` decodes invalid UTF-8 with U+FFFD (WHATWG), where JSZip's decoder gave other characters; the bytes our deflate writes differ from pako's (both valid).

Behaviour change under ruling L1-F, not a library detail: the reader refuses Zip64 archives. The vendored JSZip reads Zip64 (`Zip64EndOfCentral`, `ZIP64ExtraField`) and so does Java's `ZipFile`; ours throws `ZipException` ("zip64 archives are not supported"). Reach: a small zip written with Zip64 records (some tools write them whatever the size) no longer opens, as a home or as a model; Zip64 is not needed below 4 GiB and the 256 MiB limit rules out the archives that need it, so ruling L1-F keeps the refusal.

`jszip.min.js` no longer ships (`sh3djs/lib/`, `sh3djs/dist/lib/`, `dev/index.html`, `tests/unit/support/core.mjs`); its licence file stays in `licenses/` (ruling L1-G). The home recorder's worker imports `zip.min.js` (`sh3djs/tsconfig.worker.json`: the zip files alone, in the core's order, built by `bin/build` into `dist/lib/zip.min.js`) in its place; `ZIPTools.getScriptFolder()` now defaults to `recorderworker.min.js`, where `ZIPTools` lives and which the page always loads.

### java.math.BigDecimal in our own TypeScript replaced big.js (2026-12-12, libraries wave plan 1, Task 6; defects 578 to 583)

The core and the page hold a price and a VAT percentage as `java.math.BigDecimal` (`sh3djs/src/core/lib/decimal/`, ruling L1-B), no longer as a `Big` of the vendored big.js 3.1.3, which kept no scale. Every call site is the Java call of bb90e71 at the same place (`HomePieceOfFurniture.java:1229, 1249, 1262-1263, 1274`, `HomeFurnitureGroup.java:743, 781, 812, 830`, `HomeFurnitureController.java:1988`, `XMLWriter.java:178`, `UserPreferences.java:597`, `FileUserPreferences.java:967`); the bridge `BigDecimal.parse` of `core.js` is gone (the constructor parses, with its messages). The tests of the call sites are `tests/unit/core/DecimalCallSites.test.mjs` (expected values printed by OpenJDK 21: `tests/unit/fixtures/decimal/decimal-vat.txt`, `decimal-text.txt`), each defect's test failing before (the file run on the tree before the switch with `Big` as the value type).

Defect 578:
- Java: `price.multiply(percentage).setScale(price.scale(), RoundingMode.HALF_UP)` (HPF:1262-1263) and `add` keep the scale; decimal-vat.txt: `100 * 0.196` is `20`, `100.00 * 0.196` is `19.60`, `12.50 + 19.99 + 0.99` is `33.48`, `100 + 12.5 + 0.005` is `112.505`.
- Before: `times(...).round(2)`, `plus`: a tax of `20` read `20`, but `5.5` for a price of `100` and `0.055` printed as `5.5` where Java prints `6`; sums printed without their scale.
- After: Java's results at every site. Proof: the 210 `V` rows and the 7 `G` rows.

Defect 579:
- Java: `BigDecimal.equals` compares the scale: `10.5` and `10.50` differ (HPF:1229, 1249; HFG:781; HFC `price.equals`; `UserPreferences.java:597`).
- Before: `eq`, the number: setting `10.50` over `10.5` fired nothing, and a group of pieces with `0.1` and `0.10` had the percentage `0.1`; the controller's divergence scenario `a price of another scale is not the price in Java` printed one line fewer than Java.
- After: the scale counts. The scenario is no divergence any more: it is compared with Java's lines whole (`HomeFurnitureController.test.mjs`).

Defect 580:
- Java: `String.valueOf(value)` (XW:178): `10.50`, `1E+3`, `1.5E-7` (decimal-text.txt).
- Before: the smallest non-negative scale, an exponent only below 10^-6. After: Java's text.

Defect 581:
- Java: a price read from a home is `new BigDecimal(text)` of its text, scale included.
- Before: `1.50` was read as the number `1.5` (the bridge returned a `Big`). After: the value read has the scale written.

Defect 582:
- Java: `price.setScale(Currency.getInstance(currency).getDefaultFractionDigits(), HALF_UP)` (HFC:1988; decimal-vat.txt `C` rows: `100` in EUR is `100.00`, `1234.5` in XAU (-1) is `1.23E+3`).
- Before: big.js's `round(digits)`, with a workaround for a pseudo-currency (defect 429), which printed `100` and `1230`. After: Java's, the scale kept.

Defect 583 (ruling L1-X5, not a Java match):
- Java: none; a `BigDecimal` of scale `-100000000` is legal and `add` aligns two scales by building `10^|difference|` (seconds, then memory).
- Before: big.js's `plus` also pads `10^|difference of exponents|` (measured: `1e+5000000 + 1` builds 5,000,001 digits in 82 ms, and a larger exponent more), so a home with such a price froze the tab at the next price sum, as a `BigDecimal` of Java's would. The RED run (`DecimalCallSites.test.mjs` on the tree before the switch) shows the home opening with the price `1E+101` and the others, where it is now refused.
- After: `HomeXMLHandler.parseOptionalDecimal` refuses a price or a percentage whose scale is outside [-100, 100] as a malformed number: `SAXException("Invalid value for decimal attribute price")`, in under a millisecond; `1E+100` and `1E-100` open. The catalogue and the preferences, which read their own resources, are not limited.
- Amended by the final review (ruling F-B5, `git log --grep "defect 583 amended"`): the cap was on the scale, so a price of four million digits (`1111…1`, scale 0) still cost 2.2 s to read and more at each render. `parseOptionalDecimal` also refuses a text of more than 100 significant digits (the digits before the exponent, not counting the zeros before the first other digit), before the number is built: the same `SAXException`, 25 ms for the four-million-digit price (2179 ms before). Cost if wrong: a 101-digit price, which Java would open, is refused. Proof: `DecimalCallSites.test.mjs`, "a price or percentage of more than 100 significant digits is refused ...", red before: `1` repeated 101 times was read.

Library differences that are not defects (the catalogue shows the first): big.js refused `+1`, digits of other scripts and `5.` and threw its own `Error` (already read as Java does by the bridge, defect 240, for homes; the catalogue and the preferences read with `new BigDecimal(text)` now accept them too, so a catalogue price written `+1` now reads, and throw `NumberFormatException`); the page's percentage spinner divides by 100 exactly (`new BigDecimal(String(vat)).divide(new BigDecimal("100"))`, HFP:344), no longer through the double `vat / 100`.

The e2e suite (`npm run e2e`) does not touch a price, a VAT percentage or the furniture table's price columns; the page's sites are pinned by unit tests through the page code (`IncrementalHomeRecorder.test.mjs`: the recorded `java.math.BigDecimal`; `FurnitureTablePanel.bigToNumber`).

`big.min.js` and `types/bigjs.d.ts` no longer ship (`sh3djs/lib/`, `sh3djs/dist/lib/`, `dev/index.html`, `tests/unit/support/core.mjs`, `docs/INSTALL.md`); its licence file stays in `licenses/` (ruling L1-G).

## Recorder keys renamed for Step 2 (2026-11-27)

The page's incremental recorder (`IncrementalHomeRecorder.js`, `substituteIdentifiableObjects`) sends each new model object's own
properties under their JS names, less its class's `__transients`; Step 2's server will read these records (`docs/REFACTOR.md`, carry
item 12). A rename of a field is a change of what it receives, listed here. Every change of the keys since the conversion
(the renames below, the removed `Wall.symmetric`, plan 3's reorders and the fields of a property named null) is listed for Step 2 in
`docs/REFACTOR.md`, "Next: carried from the viewcontroller wave", item 12.

- `HomeFurnitureGroup` (model refactor plan 4, Task 7, ruling PF4-7): the six fields `HomeFurnitureGroup.java:45-53` shares by name with
  `HomePieceOfFurniture` were sent under JSweet's names, `__com_eteks_sweethome3d_model_HomeFurnitureGroup_resizable`, `..._deformable`,
  `..._texturable`, `..._doorOrWindow`, `..._dropOnTopElevation` and `..._currency`; they are now `groupResizable`, `groupDeformable`,
  `groupTexturable`, `groupDoorOrWindow`, `groupDropOnTopElevation` and `groupCurrency`, at the same places in the record (after
  `furniture`; `fixedWidth`, `fixedDepth` and `fixedHeight` between the fourth and the fifth). Not the plain Java names: those are the
  piece's own fields, which Java keeps apart from the group's (`HomePieceOfFurniture.setCurrency` on a group writes the piece's
  `currency`, which the group's `getCurrency` does not read). Pinned by `tests/unit/core/recorder-keys.test.mjs`, which keeps the old
  names in a comment. No other key of the home furniture family changed name or place.

## Upstream JUnit tests (2026-11-23)

Upstream's `SweetHome3D-7.5-src.zip` (same sha256 as in "Sources") holds 28 files under `test/com/eteks/sweethome3d/junit/`. The tests
that can run against the JS core are ported to `tests/unit/core/upstream/<Name>.test.mjs`; the original Java of each ported file is
kept byte-identical in `tests/unit/upstream-junit/` (GPL notice inside; `bin/check-build` pins these 10 `.java` files and `resources/homeTest.xml` by sha256, and fails on a modified file or any other file in that folder, a new `.java` included; the zip is not committed, and its one resource a port reads,
`resources/homeTest.xml`, sits beside them). Each port names its upstream file in its header and keeps the GPL notice of the Java
file; the scenarios and their expected values are upstream's, in upstream's order. How they are organised: `docs/TESTING.md`,
"Ported upstream tests".

A scenario is **portable** when the class under test is in the JS core (or in the hand-written JS of the page) and nothing Swing,
Java 3D or desktop I/O is needed to run it. Where a scenario drives a Swing component, a port calls what that component's own code
calls on the controller (cited in the port), and the Swing-only assertions (focus, caret, rendered cell text) are not reproduced.
`UserPreferences` and the catalogue pieces come from `tests/unit/support/test-preferences.mjs`: the values of Java's
`DefaultUserPreferences` and the pieces upstream looks up in the default catalogue, with their Java dimensions.

| Upstream file | Ported | Scenarios not ported, and why |
|---|---|---|
| `HomeTest` | yes: `testHomeWalls`, `testProperties` | none |
| `PlanControllerTest` | yes: `testPlanContoller`, `testRoundWallsSplitting`, `testFurnitureGroupResizing` | none |
| `HomeControllerTest` | `testHomeFurniture`, `testHomeFurnitureUndoableActions`, `testZoomAndAligment`, `testFurnitureVisibleProperties` (columns, not cell texts), `testFurnitureGroup` | `testDamagedFile`: `HomeController.open()` is an empty body in the JS edition (adapter) and `HomeFileRecorder` is Java desktop file I/O |
| `RoomTest` | `testRoomWallsSplit`, `testRoomArea` | `testRoomCreation`: clicks pixels of a Swing `PlanComponent` and fills a `RoomPanel` |
| `WizardControllerTest` | yes: `testWizardController` (the `WizardPane` buttons as a double) | none |
| `LevelTest` | `testLevelsOrder` (table rows as the sorted furniture) | `testLevels`: `HomePane`, robot clicks on a `PlanComponent`, `LevelPanel`, `WallPanel`, `HomeFileRecorder` |
| `UserPreferencesPanelTest` | `testLengthUnit` | `testUserPreferencesPanel`, `testLanguageChange`: Swing `UserPreferencesPanel` and dialog |
| `HomeFileRecorderTest` | `testReadXMLFile` (through `HomeXMLHandler`, as `HomeRecorder.js` reads home XML) | `testWriteReadHome`, `testXMLEntryConsistency`, `testRepairedFile`: write and read `.sh3d` archives with Java's `HomeFileRecorder` (no counterpart in the core) |
| `HomeFurniturePanelTest` | `testHomePieceOfFurniturePanel` (steps 1 to 3 as upstream; the dialog's spinner as the controller calls it triggers) | the robot's focus, tab, key and caret assertions on the Swing panel |
| `WallPanelTest` | `testHomePieceOfFurniturePanel` (its name upstream; the wall panel; the spinner as `setDistanceToEndPoint`) | none |
| `BackgroundImageWizardTest` | no | Swing wizard panel driven by abbot |
| `CatalogTreeTest` | no | Swing `JTree` (`FurnitureCatalogTree`) and Java's file-based `DefaultFurnitureCatalog` |
| `FurnitureTableTest` | no | Swing `JTable` (`FurnitureTable`): rows and renderers are the table's; its sort scenario is portable like `LevelTest`'s (the sort lives in the core's furniture controller and model) and is left for the next wave |
| `HomeCameraTest` | no | Swing panels, Java 3D `HomeComponent3D`, abbot |
| `IconManagerTest` | no | Swing `IconManager` (Java icons) |
| `ImportedFurnitureWizardTest` | no | Swing wizard, Java 3D preview |
| `ImportedTextureWizardTest` | no | Swing wizard, abbot |
| `ModelManagerTest` | no | Java 3D loaders (`ModelManager` of the `j3d` package, no counterpart: the JS `ModelManager` is hand-written WebGL code) |
| `OBJWriterTest` | no | Java 3D `OBJWriter` and `OBJLoader`, `HomeFileRecorder` |
| `OperatingSystemTest` | no | `OperatingSystem` is not in the JS core |
| `PackageDependenciesTest` | no | scans Java source packages |
| `PhotoCreationTest` | no | `testSunLocation`: `Compass.getSunAzimuth` and `getSunElevation` are not in the JS core; the other two: Swing, Java 3D, file chooser |
| `PlanComponentTest` | no | Swing `PlanComponent` with robot mouse and keyboard |
| `PlanComponentWithFurnitureTest` | no | Swing `PlanComponent`, Java 3D |
| `PrintTest` | no | Swing print preview |
| `TestUtilities` | no | not a test: reflection helpers for Swing fields |
| `ThreadedTaskControllerTest` | no | `ThreadedTaskController` is not in the JS core (only its view interface), and the scenarios are Java threads and Swing windows |
| `TransferHandlerTest` | no | Swing `TransferHandler` and the clipboard |

Not defects: the ports needed one place each where Java's exact float result cannot be asked of the JS edition, which computes in
doubles (JSweet maps `float` to `number`); each is commented in its port (`RoomTest`: one corner of the second room, one float step;
`HomeControllerTest`: the rotated group's rectangle, compared after rounding to a float, as Java's exact `Rectangle2D.equals` holds it).
Upstream's own deltas and `Math.fround` comparisons are used where the Java uses floats; every other expected value is compared exactly. No defect was found by the ports: all 18 scenarios pass against the converted core.

### Batik's path parser in our own TypeScript replaced the JSweet conversion (2026-12-12, libraries wave plan 1, Task 8; defects 584 to 586)

`ShapeTools.getShape` (the cut-out shapes of doors, windows and staircases) calls `SvgPathParser.parse` (`sh3djs/src/core/lib/svgpath/`, ruling L1-B). The vendored `batik-svgpathparser.js` differed from Batik's classes on OpenJDK 21 in 5 of the 7 catalogue shapes (`tests/unit/fixtures/svgpath/paths.txt`, section `catalogue`; the test is `tests/unit/core/SvgPathCallSite.test.mjs`, RED on the tree before the switch, GREEN after).

Defect 584:
- Java: `ExtendedGeneralPath` passes a move to to the path only when a drawing command follows it, and an arc's own initial move to is collapsed into it: `M0,0.5 a0.5,0.5 0 1,0 1,0 a… z` is `M C C C C C C Z`.
- Before: `M L C C C L C C C Z`: a segment of about 3e-15 before every arc (after the move, after the `h0.5` of another shape, before the second arc).
- After: Java's segments.

Defect 585:
- Java: the parsed numbers, every relative sum and every argument of the path (an arc's radii and endpoint included) are `float`s (`1 + (-0.8f)` is `0x3e4ccccc` in `v-0.8`; `ry=0.997` is the float `0.997f`).
- Before: they were doubles, written to the path as `0x3e4ccccd` and giving the catalogue arcs `3f248adf`, `3e0809ac`, `bd3d679f` for Batik's `3f248ae0`, `3e0809ad`, `bd3d6799`.
- After: each number and sum rounds to a float as it is made.

Defect 586:
- Java: the arc's start point and curves come from `Arc2D`'s `ArcIterator` and `AffineTransform.getRotateInstance` of OpenJDK 21 in its `float` and `double` arithmetic (`M 0 0 A 7 7 90 0 0 14 0` starts with `L:a6800000,a7400000`).
- Before: the vendored arc code left about 1e-15 of noise at the arc's start point (9 of the 64 absolute-arc fixture rows, no catalogue shape).
- After: OpenJDK 21's arithmetic, ported inside the parser; the 2478 fixture cases are bit-exact in Node (ruling L1-T8-1: in Chromium 1243 six arc cases differ at the 1e-15 level).

Library differences that are not defects (no call site shows them): `getShape` returns the inner `GeneralPath` and not an `ExtendedGeneralPath` (whose `transform` threw); messages are ours; Java's `NullPointerException` and `IllegalPathStateException` are `SvgPathParseException` (the call site catches all; the fallback `Rectangle2D.Float(0, 0, 1, 1)` is kept). The winding rule is even-odd, Batik's (the vendored one was too). Ruling L1-T8-1 (`docs/REFACTOR.md`): in Chromium 1243 six arc cases of 2478 (no catalogue shape) differ at the 1e-15 level, its V8's sin, cos and acos not being Node's.

`batik-svgpathparser.js`, `batik-svgpathparser.min.js` and `types/j4ts-batik-svgpathparser.d.ts` no longer ship (`sh3djs/lib/`, `sh3djs/dist/lib/`, `dev/index.html`, `tests/unit/support/core.mjs`, `bin/lib/build-dist.mjs`, `docs/INSTALL.md`); its licence file stays in `licenses/` (ruling L1-G). `SvgPathParser.Builder` is a member of the parser's namespace, so the parser adds one global, `SvgPathParser`, and the exception.

### The final review of the libraries wave, plan 1 (2026-12-13; defects 587 to 592, ruling F-A4)

Defect 587 (ruling F-A1):
- Java: `XMLWriter.replaceByEntities` (XW:217-219) writes every character but `& < ' "` and the line feed as it is, so a label `a\u000Bb` is written raw; OpenJDK 21's parser then refuses the document ("An invalid XML character (Unicode: 0xb) was found") and desktop Sweet Home 3D falls back to the serialized `Home` entry, which our editor does not write.
- Before: the same raw character; `XmlReader` (rightly) refuses it, so a home with a pasted soft line break or a form feed in a label, a name or a description saved and never opened again (`Line 13, column 12: The document holds a character XML does not allow`).
- After: `XMLWriter` writes each character XML 1.0 refuses (U+0000 to U+0008, U+000B, U+000C, U+000E to U+001F, U+FFFE, U+FFFF and a surrogate with no partner) as U+FFFD, a text and an attribute alike; U+0000 is in the list though the ruling's text omits it (the reader refuses it too). A surrogate pair, the tab, the carriage return and the line feed keep Java's bytes. Cost if wrong: a pasted soft line break reads back as a replacement character. Two `write(int)` calls that hand over the halves of a pair one at a time write two U+FFFD (nothing in the page does).
- Proof: `XMLWriter.test.mjs`, "a character XML 1.0 refuses is written as U+FFFD ..." and `content-names-roundtrip.test.mjs`, "a label whose text holds a control character ...", red before: the raw `\x0B` written, the home refused on reopening. The expected values of four older tests that pinned Java's raw U+0001, lone surrogates and U+FFFE (`ALL_ESCAPED`, `write(int)`) are amended in the same commit, each with the reason.

Defect 588 (ruling F-A2):
- Java: not applicable (the regular expression is the JS edition's way to list a directory; what it means is a name prefix, and nothing in it should be a pattern).
- Before: `ContentDigestManager.getZipContentDigest` and `HomeRecorder.writeHomeZipEntries` ran `zip.entries(new RegExp("^" + entryDirectory + ".*"))`, the directory taken from a Home.xml attribute: a model `(a+)+b/x.obj` against a 40-character entry name backtracks for hours (the lines were edited by this wave, the construction came with the page).
- After: `ZipArchive.entriesStartingWith(prefix)`, plain text; the two call sites use it.
- Proof: `ZipCallSites.test.mjs`, "a content whose entry name holds regular expression metacharacters is digested at once ...", and `zip-read.test.mjs`, "entriesStartingWith(prefix) ...". RED before: the run hung (killed by a 60 s `timeout`, exit 124); the second call site (`writeHomeZipEntries`) is covered by the existing saves with contents.

Defect 589 (ruling F-A3):
- Java: `java.util.zip.ZipOutputStream` writes any archive; the limits are ruling L1-F's (the reader's), not Java's.
- Before: `ZipWriter` refused only what a zip without Zip64 cannot hold (65 534 entries, 4 GiB), so a home of 10 001 entries or 300 MiB saved and was then refused by `ZipArchive`.
- After: `ZipWriter(limits = new ZipLimits())` refuses the 10 001st entry and a total over 256 MiB with a `ZipException` at `add`; `generateHomeZip` reports a refused `Home.xml` through `homeError` (a refused content already did, defect 577), the home still open. `add` also checks the level before it encodes the name or the data.
- Proof: `zip-write.test.mjs`, "ZipWriter refuses what the reader refuses ..." and "ZipWriter.add checks the level before ...", `ZipCallSites.test.mjs`, "a home the zip writer refuses is reported by homeError ...", red before (no limit; `homeError` never called).

Defect 590 (ruling F-A5):
- Java: none (a worker is the page's).
- Before: `HomeRecorder.writeHomeToZip` listened to the worker's `message` only; a worker that threw (a script error in the worker, an exception its handlers do not catch) left the save dialog up for ever.
- After: an `error` listener removes both listeners and calls `observer.homeError(event, event.message)`.
- Proof: `ZipCallSites.test.mjs`, "a worker that throws while it saves is reported by homeError ...", a worker stub; red before: no `error` listener.

Defect 591 (ruling F-B3):
- Java: `HomeFurniturePanel.java:333` (and the first value at :325 and the change back at :344): the spinner holds `((BigDecimal)ev.getNewValue()).multiply(hundred)`, a `BigDecimal`; `0.07` gives `7.00`, whose `doubleValue()` is `7.0` (printed by OpenJDK 21).
- Before: `JSViewFactory.js` (two places) computed `getValueAddedTaxPercentage() * 100` on a number: 7 % showed 7.000000000000001 and one 0.5 step stored `0.07500000000000001`.
- After: `getValueAddedTaxPercentage().multiply(new java.math.BigDecimal("100")).doubleValue()`; a step from 7 stores 0.075.
- Proof: `DecimalCallSites.test.mjs`, "the percentage the VAT spinner shows is the BigDecimal times 100 ...", red before (the call sites' text; the dialog needs a DOM and no e2e scenario opens it).

Defect 592 (ruling F-B4):
- Java: `ShapeTools.parsedShapes` is a `WeakHashMap<String, Shape>` (`j3d/ShapeTools.java:44, 151, 159`).
- Before: `ShapeTools.parsedShapes` was `{}` indexed by the text: `constructor`, `toString`, `hasOwnProperty` and `valueOf` answered the inherited function (a cut-out that threw a `TypeError`), `__proto__` set the prototype.
- After: a `Map`; those texts are not paths, so each gives the unit square, once. (The weak keys have no JS counterpart for a string key: the cache keeps each text it parsed.)
- Proof: `SvgPathCallSite.test.mjs`, "a cut-out shape text named like a member of Object.prototype ...", red before.

Ruling F-A4 (no defect number; a speed regression of this wave, not a fork defect): `ZipWriter` stores an entry whose data starts with a JPEG (`FF D8 FF`), PNG, GIF, zip or gzip signature whatever the level: those do not shrink, and the writer deflated them to find out (4.4 times slower than JSZip's deflate on such data, the final review's measurement). Measured: 20 MiB of JPEG-like random bytes, level 1, 4493 ms before, 64 ms after (the CRC-32 is what is left); the archive is the same bytes (the entry was stored then too). Proof: `zip-write.test.mjs`, "an entry that starts with the signature of a JPEG, PNG, GIF, zip or gzip file is stored ...". Cost if wrong: a few bytes larger archives for such files that deflate would have shrunk.

### The dasher never returned on a NaN or infinite length or phase (2026-12-13, libraries wave plan 2, Task 5, fix rounds 1 to 3; defect 593)

Defect 593 (ruling L2-T5-11):
- Java: `sun.java2d.pisces.Dasher` (OpenJDK 8: the constructor's `while (phase >= (d = dash[idx]))` and `lineTo`'s `while (true)`) has no limit, walks a phase one dash at a time, and loops for ever on a NaN or infinite segment length and on a NaN, infinite or huge (1e17) phase. OpenJDK 21's Marlin `Dasher` (jdk-21.0.13.1-ga, `Dasher.java:52-56`, `157-186`) starts the pattern at 0 from `MAX_CYCLES = 16000000` turns and takes the whole turns off at once below that; it has no limit on a segment, but `DMarlinRenderingEngine.pathToLoop` drops every non-finite point before the stroker, so it returns: huge phase 6 segments, NaN line 12, infinite line 0 (printed by OpenJDK 21 in the review, `Probe.java`).
- Before: `stroke.min.js` hung the same way, and so did the first port of this task: `Float.parseFloat` reads `NaN` and `Infinity`, so a home file with a NaN point or `dashOffset` in a dashed polyline froze the page in `Polyline3D` (a NaN point also grew the path until `RangeError: Invalid array length`).
- After: `Dasher` takes the whole turns but the first off the phase first (Marlin takes all of them; one less keeps every phase the UI can give, up to a dash offset of 100 %, bit-exact with the old script, whose walk can leave a dash of 7e-15 at 100 %; a 240-entry pattern with a phase just below the limit took 14.5 s to walk in the first fix), starts the pattern at 0 when the phase spans no fewer than 16 000 000 turns (or is NaN or infinite), and gives a segment, or a finite curve, that long (or NaN or infinite) as one piece (the last is ours, not Marlin's); every phase below 2 turns of the pattern (dash offsets up to 200 %, so every offset the UI gives, 0 to 100 %) is as before (0 of 6 424 random cases from 100 % to 200 %) and the fixture stays bit-exact. From 2 turns up, which only a home file can hold, the start of the pattern differs: at non-whole offsets the start phase, by at most about 12 ulps of the phase; at whole-number offsets, in about 18 % of cases (5 553 of 30 647), a dash or gap of about 1e-12 at the line's start appears or disappears (a dot with a round or square cap: 18 segments in the script against 24 in ours with a butt cap, 30 against 40 with a round cap, in L2-T5-11's example). A phase of 16 000 000 turns or more starts the pattern at 0, where the script walked it, and a NaN or infinite one terminates. A dashed curve with a NaN or infinite control point still throws a `TypeError`, as the script's does.
- Proof: `stroke.test.mjs`, "a dashed stroke returns on a NaN or infinite length, a NaN, infinite or huge phase and a huge curve (defect 593, L2-T5-11)" (each case in a child process under a 30 s timeout; red before: the first case ran past 7 s and the test failed), "a long pattern with a phase just below the limit returns at once ..." (240 entries, 3 s bound; 14.5 s before), the two tests that pin `MAX_CYCLES` and its exclusive boundary, and "a dashed curve with a NaN or infinite control point throws a TypeError".

### The switch to our geom and stroke classes (2026-12-13, libraries wave plan 2, Task 6; defects 594 to 596)

Defect 594 (ruling L2-T6-1):
- Java: OpenJDK 21's `DMarlinRenderingEngine.createStrokedShape` builds a `Path2D.Double`: the outline of a stroke keeps doubles.
- Before: the first port (Task 5) wrote the outline into a `Path2D.Float`, which rounds each point to a float and moves an edge by up to an ulp; a rectangle whose corner lies within that of the edge changed its answer (1 042 of 60 000 adversarial `Polyline.intersectsRectangle` cases differed from the old script and from Java).
- After: `Path2D.Double` (the double-precision form of Path2D, with `Float64Array` storage) and `BasicStroke.createStrokedShape` returns it.
- Proof: `stroke.test.mjs`, "defect 594 ..." (8 hit tests printed by OpenJDK 21; red with `Path2D.Float`).

Defect 595 (ruling L2-T6-2): `geom.js` took the box of the control points for the bounds of a path with curves (OpenJDK 8) and answered a `Rectangle2D.Float`; JDK 21's `Path2D.getBounds2D` is tight around the curves and a `Rectangle2D.Double`. Reached by `Wall` arcs, `Area.getBounds2D` and the page's `getBounds2D` calls. Proof: `switch-defects.test.mjs` (printed by OpenJDK 21; red on the old library).

Defect 596: `geom.js` kept the coordinates of the `Float` shapes (`Ellipse2D.Float`, `Arc2D.Float`, `CubicCurve2D.Float`, `Path2D.Float`, `Rectangle2D.Float`) as doubles where Java rounds to floats; the core had the `Path2DFloat` bridges for the places it reaches. Proof: `switch-defects.test.mjs`.

Unreached L2-E causes (no path from the core or the page; `grep` of `sh3djs/src` and `sh3djs/src/core` for the member): `AreaOp.pruneEdges` on NaN coordinates (no NaN reaches an `Area`: the walls and rooms are finite, 3000-case differential fuzz of the Area operations old against new: 0 differences), `MAX_LINK_COUNT` (needs 1 024 links in one Area operation; the same fuzz did not reach it), `fairlyClose` 1e-10 against 1e-8 (the fuzz showed no difference), `compareTo` on an infinite curve end, `Area.reset/isPolygonal/isRectangular`, `AffineTransform.getType/createInverse/invert/isIdentity/getMatrix` (the page's `.invert`, `.getMatrix`, `.isIdentity` calls are on `Transform3D`), `Rectangle2D.intersect/union`, `Line2D.linesIntersect`, `RoundRectangle2D`, `Dimension2D`.

Page members called on geom and stroke objects, all present on our classes: `Area` (`add`, `subtract`, `intersect`, `transform`, `getBounds2D`, `getPathIterator`), `GeneralPath` (`reset`, `append`, `createTransformedShape`, `moveTo`, `lineTo`, `quadTo`, `curveTo`, `closePath`, `transform`), `CubicCurve2D.Float.setCurve`, `Arc2D.Float/Double`, `Ellipse2D.Float`, `Rectangle2D.Float/Double`, `AffineTransform` (statics, `concatenate`, `transform`), the path iterators with `currentSegment`, `Point2D.distance/distanceSq`, `BasicStroke` (the six-argument constructor, `createStrokedShape`, `CAP_*`, `JOIN_*`), `Path2D.WIND_NON_ZERO`. The one mangled name, `transform$double_A$int$double_A$int$int` in `Path2DFloat.transformed`, is renamed to `transform`. `SvgPathParser` calls our `Arc2D.Double` (Batik's arcTo computes in doubles and rounds on append).

## Our own libraries (2026-12-12, libraries wave plan 1)

The user's rule (2026-12-12): every library is ours, no new dependency. Each library below replaces a vendored one, lives in `sh3djs/src/core/lib/<library>/` as strict TypeScript compiled with the core (ruling L1-B: on the strict list at 100/100/100, in `sh3djs/tsconfig.core.json`, no Java source at bb90e71 so `java-signatures` skips them), and is tested against its reference (ruling L1-C) in `tests/unit/core/lib/` and at the call sites.

- **undo** (`lib/undo/`, Task 2): `javax.swing.undo` (`UndoableEdit`, `AbstractUndoableEdit`, `CompoundEdit`, `UndoManager`, `UndoableEditSupport`, the events and exceptions). Replaces `swingundo.js` (the j4ts bundle). Reference: OpenJDK 21's `javax.swing.undo` (`tests/unit/fixtures/undo/undo.txt`). Limits: the Swing classes the editor does not use are absent. Defects 566 and 567.
- **xml** (`lib/xml/`, Task 3): `XmlReader`, `DefaultHandler`, `SAXException`, `Attributes`. Replaces `jsXmlSaxParser.min.js`. Reference: OpenJDK 21's SAX parser, compared as the sequence of start and end tags, attributes and text (`tests/unit/fixtures/xml/events.txt`). Limits (ruling L1-D): a `<!DOCTYPE` is refused and only the five predefined entities and character references are read, where Java expands a document's DTD. Defects 565, 568, 569 and 570; the writer (`XMLWriter`, core) writes a character XML 1.0 refuses as U+FFFD, defect 587.
- **zip** (`lib/zip/`, Tasks 4 and 5): `ZipArchive`, `ZipEntry`, `ZipWriter`, `Inflater`, `Deflater`, `Crc32`, `Utf8`, `ZipLimits`, `ZipException` and their helpers (Huffman tables and codes, an LZ77 matcher, a bit writer). Replaces `jszip.min.js` (JSZip 2.x, unmaintained, no size limits); the home recorder's worker loads the same files as `zip.min.js`. References: `node:zlib` for deflate streams and CRC-32, OpenJDK 21's `java.util.zip` for archives (`tests/unit/fixtures/zip/`, including a home written by bb90e71's real `HomeFileRecorder`). Limits (ruling L1-F): at most 10 000 entries, 256 MiB inflated in all, every entry's size and CRC-32 checked; Zip64, encryption and methods other than stored and deflate are refused; names are UTF-8; the writer is deterministic for a given date. The writer holds the reader's limits and stores an entry that starts with a JPEG, PNG, GIF, zip or gzip signature (final review, ruling F-A4). Defects 571 to 577, and 588 to 590 of the final review.
- **decimal** (`lib/decimal/`, Task 6): `java.math.BigDecimal` (an unscaled `BigInt` and a scale, as Java's) and `RoundingMode` (HALF_UP, the only mode Java's call sites use). Replaces `big.min.js` (big.js 3.1.3, which kept no scale). Members: the String constructor, `add`, `multiply`, `divide` (exact), `setScale`, `scale`, `compareTo`, `equals` (scale sensitive), `toString`, `toPlainString`, `doubleValue`. Reference: OpenJDK 21's `java.math` (`tests/unit/fixtures/decimal/`, `java-parse/decimal-parse.txt`). Limit (ruling L1-X5, extended by F-B5): a home's price or percentage of scale beyond +-100, or of more than 100 significant digits, is refused. Defects 578 to 583 (583 amended).
- **vecmath** (`lib/vecmath/`, Task 7): the globals `mat3`, `mat4`, `vec2`, `vec3`, `vec4` and `quat`, the 56 functions the page calls, with gl-matrix 2.3.2's signatures (`out` first and returned, `Float32Array` storage, column-major). Replaces `gl-matrix-min.js` (gl-matrix 2.3.2). Reference: gl-matrix 2.3.2 itself (ruling L1-C; `tests/unit/fixtures/vecmath/values.txt`, 3191 calls compared bit for bit, the program in its `#` lines; get the vendored file with `git show e31d9f9:sh3djs/lib/gl-matrix-min.js`). Limit: one known library difference, not a defect: `mat4.fromTranslation(out, v)` with `out === v` (gl-matrix writes `out` before it reads `v`, ours reads `v` first); no page call site aliases them (the 8 sites pass a fresh `vec3.fromValues`). No defect: nothing the page does changed. Licence: `THIRDPARTY-LICENSE-GLMATRIX.TXT` stays in `licenses/` (L1-G) though the file no longer ships.
- **svgpath** (`lib/svgpath/`, Task 8): `SvgPathParser.parse(text)` and `SvgPathParseException`, the cut-out shapes' path text read as Batik's `PathParser` and `AWTPathProducer` read it, with `ExtendedGeneralPath`'s arcs. Replaces `batik-svgpathparser.min.js` (the JSweet conversion of Batik 1.10). Reference: Batik's classes of the j4ts jar run on OpenJDK 21 (`tests/unit/fixtures/svgpath/paths.txt`, 2478 cases, bit for bit in the unit suite; ruling L1-T8-1 for the browser). Defects 584 to 586.

### Vendored files after plan 1 (2026-12-13)

| File | Ships? | Replaced by / why it stays |
|---|---|---|
| `jsXmlSaxParser.min.js` | no | `lib/xml/` (defects 565, 568 to 570) |
| `jszip.min.js` | no | `lib/zip/` (defects 571 to 577); the worker imports `dist/lib/zip.min.js` |
| `big.min.js` | no | `lib/decimal/` (defects 578 to 583) |
| `gl-matrix-min.js` | no | `lib/vecmath/` (no defect) |
| `lib/vendor/swingundo.js` | no | `lib/undo/` (defects 566, 567) |
| `lib/vendor/batik-svgpathparser.js` (the Batik conversion) | no | `lib/svgpath/` (defects 584 to 586) |
| `lib/vendor/geom.js` | no (deleted at plan 2, Task 6) | `lib/geom/` (defects 594 to 596) |
| `lib/stroke.min.js` | no (deleted at plan 2, Task 6) | `lib/stroke/` (defect 594) |

Licences (ruling L1-G): no licence file was removed. `licenses/sweethome3djs/` still holds `THIRDPARTY-LICENSE-BIG-JS.TXT`,
`THIRDPARTY-LICENSE-GLMATRIX.TXT`, `THIRDPARTY-LICENSE-JSXMLSAXPARSER.TXT`, `THIRDPARTY-LICENSE-JSZIP.TXT`, `THIRDPARTY-LICENSE-BATIK.TXT` and
`THIRDPARTY-LICENSE-OPEN-JDK.TXT` (the last also covers `geom.js`), although the files they cover no longer ship: they record where the
fork came from, and the build still copies `licenses/` to `dist/licenses/`.

## Sizes

`du -sh` after the fork edits (2026-11-20): sh3d 33M (src 32M, libtest 836K), sh3djs 15M. No single file over 20 MB. Since the Java removal `sh3d/` is gone.

## Modification notices and deployment

GPL v2 section 2(a): every file of the converted core (`sh3djs/src/core/`) carries a dated notice, `Converted from the Sweet Home 3D 7.5 Java
sources with JSweet 3.2.0 on 2026-11-22, modified for sweethome3djs-ts (docs/FORK.md)` (section "Conversion to TypeScript"), under the
upstream GPL header, which is untouched; the banner of each file in `dev/` is the notice for upstream's PHP scripts (`LOCALHOST ONLY`).
The licence files of both projects (`licenses/`) are part of the build output, `sh3djs/dist/licenses/`, since 2026-11-22; a future deploy
(Step 2) ships them with `dist/`, with the source offer the GPL requires for the built JavaScript.
