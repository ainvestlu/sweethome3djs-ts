# The typing debt of the core

The core (`sh3djs/src/core/`, TypeScript, converted once from Java) is loosely typed. The debt is recorded, and it can only go down.

## The numbers

Recorded in `sh3djs/typing-debt.json` (outside `sh3djs/src/core/`, so nothing that reads the core sees it), measured on 2026-11-22
and updated as it falls (2026-11-25: the end of Step 1d plan 1, 29 model files rewritten strict; 2026-11-26: the end of plan 2, stopped
at its defect cap after Task 8, 42 model files rewritten strict, and the end of plan 3, 52; 2026-11-27: the end of plan 4 and of
Step 1d, all 62 model files rewritten strict, no `any` left in the model; 2026-12-01: the end of the io wave, the 4 files of `io/` rewritten strict, no `any` left in them either; 2026-12-03: the end of viewcontroller plan 1, 30 of the 45 files of `viewcontroller/` rewritten strict, 1536 `any` left, all in the 15 files of plans 2-4, and the end of plan 2, 40 of the 45 rewritten strict, 1387 `any` left, all in the 5 files of plans 3-4; 2026-12-04: the end of viewcontroller plan 3, 44 of the 45 rewritten strict, 727 `any` left, all in `PlanController`, plan 4's; 2026-12-07: the end of viewcontroller plan 4 and of the viewcontroller wave, `PlanController` rewritten strict, all 45 files of `viewcontroller/` at stage 3, no `any` left anywhere in the core; 2026-12-08: the end of the audit pass, the same zeros, and `tsc --strict` reports 0 errors in the whole core, the declaration file included: 1127 lines, 1910 at the pass's start):

| What | Recorded | Rule |
|---|---|---|
| `any` type keywords in `sh3djs/src/core/**/*.ts`, `types/` excluded, and the page `.ts` files of the logic project (3971 on 2026-11-22, 3820 at the end of Step 1d plan 1, 3605 at the end of plan 2, 3328 at the end of plan 3, 2244 at the end of Step 1d, 1840 at the end of the io wave, 1536 at the end of viewcontroller plan 1, 1387 at the end of plan 2, 727 at the end of plan 3, 0 at the end of plan 4, of the audit pass and of the page-code wave's plan 5 (its 14 files in `sh3djs/src/view/` hold no `any` either, and no `@ts-expect-error`): 0 in `model/`, `io/` and the 45 files of `viewcontroller/`, all at stage 3) | 0 | ratcheted: must equal the record (never above; lowered in the commit that removes some) |
| `@ts-expect-error` comments (the 12 of `model/CatalogDoorOrWindow.ts`, `docs/FORK.md` "TypeScript 5.9.3", went with the fix of its constructors, "Defects fixed after the conversion") | 0 | ratcheted: must equal the record (never above; lowered in the commit that removes some) |
| `@ts-ignore` and `@ts-nocheck` comments | 0 | forbidden: any one fails the check |
| `tsc --strict` errors of the logic project (`node bin/lib/compile-projects.mjs --strict <scratch>`, which compiles the bridges project first; 2026-12-08, measured at the close of the audit pass, 62e3103, and since batch 4 of its fix wave: none, the declaration file `sh3djs/src/core/types/sweethome3djs.d.ts` having lost its 3D block, its unread classes and members and gained the `: void` of its setters (AP-T5-17); 84 on 2026-12-07, at the end of viewcontroller plan 4: all in that file, TS7010 declarations without a return type, which the 1466 of the end of plan 3 (2026-12-04; 1382 of them in `PlanController.ts`) held too, and none is in a `.ts` file of the core; 2606 at the end of viewcontroller plan 2; 3890 at the end of viewcontroller plan 1; 5113 at the end of the io wave; 5288 at the end of Step 1d plan 4; 7398 at the end of Step 1d plan 3; 8432 at the end of Step 1d plan 2; 8885 on 2026-11-25, at the end of Step 1d plan 1; 9152 on 2026-11-23, at the end of the core unit tests, step 1c, which counted the `super(null)` of `IllegalHomonymException`, gone since the class went strict) | 0 | recorded, not ratcheted (the core is compiled non-strict; `bin/lib/strict-check.mjs --check` holds every file of the core to it, and the d.ts is clean too) |

An `any` is every `any` type keyword the TypeScript parser sees: `: any`, `<any>x`, `x as any`, `any[]`, `Array<any>`,
`Map<string, any>`. Comments, strings and identifiers such as `company` or `anyway` are not counted. Directives are counted
only when they are written in a comment.

## Measuring

    node bin/lib/count-any.mjs            # {"any":0,"tsExpectError":0,"tsIgnore":0,"tsNoCheck":0}
    node bin/lib/count-any.mjs --check    # the same against sh3djs/typing-debt.json; exit 1 when the ratchet is broken
    node bin/lib/compile-projects.mjs --strict "$(mktemp -d)" | grep -c 'error TS'     # the strict count (every project of `PROJECTS`, into a scratch folder)

`bin/check-build` runs `--check` on its copy of the tracked files (what you are about to commit) and fails naming the found and
the allowed numbers. The counter's own tests: `npm test` (`tests/unit/count-any.test.mjs`).

## Lowering a number

Remove `any`s (or directives), run `node bin/lib/count-any.mjs`, and write the new numbers in `sh3djs/typing-debt.json` **in the
same commit**. The check is exact: `check-build` fails when a count is below the record as well as above it (the message says
which number to write), so a removed `any` can never be silently replaced by a new one. A number is never raised: a change that needs a new `any` or `@ts-expect-error` is a change to rethink. Never write `@ts-ignore` or
`@ts-nocheck`. When the strict error count changes, update the table above with the date.

## The strict list

`sh3djs/strict-files.json` is the sorted list of the core and page files that are finished: each compiles with no `tsc --strict` error.
A file joins the list in its stage 3 commit (the last stage of a class refactoring, `docs/TESTING.md`), which also shows it as
stage 3 in `npm run refactor:status`. It never leaves: a file stays strict-clean for good.

The build stays non-strict (`alwaysStrict` would add `"use strict"` to the single concatenated output). `bin/lib/strict-check.mjs`
runs a separate `--noEmit --strict` program for each project of the table `PROJECTS` (`bin/lib/core-files.mjs`: `sh3djs/tsconfig.bridges.json`, the bridges `core.min.js` is made of, `sh3djs/tsconfig.zip.json`, the zip library, `sh3djs/tsconfig.recorder.json`, the recorder project (since plan 4 also the storage module `StorageURLs` and `IndexedDBStore`, `HomeZipWriter` and the save worker `HomeZipWorker`, all in `recorderworker.min.js`), `sh3djs/tsconfig.triangulator.json`, the seventh project (plan 3c: `Triangulator.ts`, which no other project references), and `sh3djs/tsconfig.logic.json`, and the eighth project of the table, `sh3djs/tsconfig.three.json` (the plan "The 3D drawing on Three.js": `ThreeTextures`, `ThreeMaterials`, `ThreeScene` and `HTMLCanvas3D`, compiled into `sweethome3d.min.js` after the view project; it reads Three.js through `sh3djs/src/types/three-global.d.ts`, the page global `Three` typed from `@types/three` 0.187.0, and it alone has `skipLibCheck`, ruling T3-E: those declarations do not compile at the ES5 library level the page is built at, so a wrong third-party type goes unseen, while its own files are checked in full); each program holds the files of the projects it references), with `types: []` and keeps only the
diagnostics of listed files of the project (`node bin/lib/strict-check.mjs --check`). `bin/check-build` runs it on the copy, and runs
`--history` against the repository: every path of any committed version of the list must still be listed, unless the file no
longer exists in the core. `bin/check-build` also runs `node bin/lib/bridge-names.mjs --check --family all` on its copy (`npm run names:bridges`): no old Java-style bridge name (`Float`, `JavaString`, `IllegalArgumentException`, `System.arraycopy`, ...: the table `BRIDGE_NAMES` of P3-A) in the code of the page, the core, the tests and the tools, and a listed file that reads one fails `--check` too (P3-T6-5). It also runs `node bin/lib/java-names.mjs --check --family all` on its copy: no `java.*` code reference anywhere in the core, page, tests or tools, and no bare root in the core and page (P2-T5). `--check` also fails a listed file that names `java.*`, `javax.*` or `sun.*` in code (the library classes are plain globals; a comment and a `__class` string are not code; P2-T5). `--check` also fails a listed file that holds an `any` (the keyword count of `bin/lib/count-any.mjs`, the one the ratchet makes; V3-T7-F1): `tsc --strict` accepts an explicit `any`, and a JSweet idiom (V3-T7-F3: a `/* word */` method marker such as `/* contains */` or `/* floatValue */`, a numbered `for(let index1` loop, a `$java_` name; `<any>` and `getSubList<any>` are `any`s; V4-T9-F3 added doubled loop braces, `let array<n> = ` wrappers, `push.apply`, `new Number(`, and a null test before `instanceof` on the same expression, a dead one on a zero-argument call included; AP-T4 added the typed JSDoc tags of JSweet's output, `@param {` and `@return {` (a type in the tag, `{@link X}` excepted), and `@private`: the types live in the signature and `private` is the keyword; AP-T5 added the typed tags in every spelling, the tags `@class`, `@extends`, `@enum`, `@property` and `@type`, a keyword glued to its parenthesis, trailing whitespace, the class registrations that are not `public static readonly` in the class body, and, by the checker (`styleProblems`), a method without a return type, `Array<T>`, a local annotation its initializer already has, a negated equality, a strict null test, a truthiness test of a value that can be null, a function called at once, a one-return block lambda, a single-quoted string that holds no double quote and a TypeScript parameter property; all 111 files are judged alike, PlanController.ts included, since batch 3 of the audit pass's fix wave). A shallow clone is refused (its cut history would let a file that left the list before the cut pass):
`git fetch --unshallow` first. The list starts empty and begins its history at the commit that created it.

**Page `.ts` files** (under `sh3djs/src/`, subfolders included, `core/` apart; the converted page code; P1-T2). `--check` also refuses: a page file on disk that no
`sh3djs/tsconfig*.json` lists, or one listed twice (in a list or in two projects); a page file of any project that is not on the
strict list (it is strict from its birth); and, in every page file, an `any`, `innerHTML`, `outerHTML`, `insertAdjacentHTML`,
`style=` inside a string or template literal, `setAttribute("style", ...)` or an `on*` attribute, an object key `innerHTML:`, `alert(`, `confirm(`, `prompt(`, `eval(`, `Function(`, a string
timeout and `document.write`, each as `path:line: <ban>` (the page runs under a Content-Security-Policy without inline style or script). The core
keeps its own idiom table; these bans are for page files only. `bin/lib/build-dist.mjs` also refuses a bundle in which a part
reads at load a global that a later part defines (`bin/lib/load-order.mjs`: every identifier read at the top level and in a wrapper called at once, which
covers `extends`, `Object.create(X.prototype)`, static `new X()` and static reads, and aliases).

## The page files converted and the page files left (page-code wave, plan 6)

Plan 6 converted, into strict TypeScript, the page toolkit and the small components built on it. The `ui` project (`sh3djs/tsconfig.ui.json`, `outFile` `.tsc-out/UI.js`, loaded in
`sweethome3d.min.js` after the logic and view projects and before the application sources) holds 40 files in `sh3djs/src/ui/` (`ls sh3djs/src/ui/*.ts | wc -l`): the dialog toolkit
(`JSComponent`, `JSDialog`, `DialogModel`, `JSWizardDialog`, `JSPopupMenu`, `JSComboBox` and their models), the templates (`Dom`, `Templates`, `TemplateText`, `SwingHtml`, `PanelText`), the
colour and texture pickers, the model preview and the furniture materials dialog, the furniture catalogue list and the furniture table (each a DOM half and a logic half) and the
backend's page side (`BackendBanner`, `BackendHomeController`, `AutoRecoveryManager`, `RecoveryModel`). The backend contract's own files are in the logic project
(`BackendSettings`, `BackendSession`, `BackendTexts`, `BackendHomeRecorder`, `BackendImageEncoder`). Every one is on the strict list, with no `any`, no directive and no ban of the page
files (`innerHTML` and the rest: 24 uses left, all in the files below).

**What is still JavaScript** (`sh3djs/src/*.js`, loaded after `ui`, listed in `APPLICATION_SOURCES` of `bin/lib/build-dist.mjs`; `ls sh3djs/src/*.js`, `wc -l`): `PlanComponent.js`
(6 763 lines), `JSViewFactory.js` (5 985), `HomePane.js` (3 320), `HomeComponent3D.js` (2 977) and `SweetHome3DJSApplication.js` (635): 19 680 lines in five files, of 28 013 in
13 at the base of plan 6. They are plan 7's, in this order (`docs/REFACTOR.md`, the plan 6 closing account): `PlanComponent` in six parts, `HomeComponent3D` in two, `HomePane` in
three, `JSViewFactory` as one file per view, then the rest of `SweetHome3DJSApplication` and an `EditorBootstrap.ts` that replaces `page/main.js`. Two rules wait for that last step:
`APPLICATION_SOURCES` is then empty and `alwaysStrict` turns on (P1-C). A class converted in parts keeps its unconverted members as `X.prototype.m = function` in the `.js` file,
declared to the class by an `interface X` merge typed exactly, which shrinks with each part and is gone at the last (the part's step checks `grep -c '^interface PlanComponent'` prints 0).

## Known limits of the declarations

- **The bridged exceptions are `Error`s (item 57).** `IllegalArgumentError`, `IllegalStateError`,
  `UnsupportedOperationError`, `NoSuchElementError`, `IndexOutOfBoundsError` and the others of `sh3djs/src/bridges/Errors.ts` (named after the
  Java class with JavaScript's `Error` suffix, P3-A) are all
  made by one function, `errorClass`: `new` gives an `Error`, an instance of the bridge, whose `__classes` lists the Java class and its
  superclasses (docs/TESTING.md, "Java exceptions in the core"). `Errors.ts` types each as an interface `extends Error` with `__classes`, and the cause of a `RecorderException` is an `Error`. A subclass in the core
  (`IllegalHomonymException`) takes the prototype of the class built back from `super(...)` and splices its Java class into `__classes`.
  Before item 57 four of them were plain functions (`function IllegalArgumentException(message) { this.message = message; }`: no `stack`,
  not an `Error`, `String(e)` was `[object Object]`), and `NullPointerException`, which nothing threw (a Java
  NullPointerException is a `TypeError`), was bridged and declared too; it is gone. `GeomInternalError` (the port of Java's `java.lang.InternalError`, renamed because Firefox has a global of that name) is made by `errorClass` as well,
  in `sh3djs/src/core/lib/geom/GeomInternalError.ts` (the Java class `java.awt.geom` throws).
- **The core needs an ES2020 browser, though it compiles to ES5.** `sh3djs/tsconfig.logic.json` targets ES5 with the ES5 library, so
  the core's syntax is ES5 (its regular expression literals too: flags `g`, `i` and `m` only), but it calls built-ins of later editions
  that no bridge supplies. Two ES2015 ones are reached when the script loads: `Map` (the model's static caches, such as
  `CatalogPieceOfFurniture.recentFilters`) and `WeakMap` (`Objects.identityHashCode`, and the side tables that `HomeObject`, `Home` and `CatalogPieceOfFurniture` build in a static initializer: `HomeObject.propertyKeys`, `Home.propertyKeys`, `CatalogPieceOfFurniture.propertyNames`). Every other one is reached at its first call,
  not when the script loads, so a browser without it loads the core and fails there (the one place that lists them; found by the
  final review of plan 4, M4; the final review of the io wave, I1, made `BigInt` and the `\p{Nd}` RegExp of the former `core.js` lazy again).
  `tests/unit/core/runtime-floor.test.mjs` checks the literals of `core.min.js` and the compiled core, and loads the page's
  scripts without `BigInt` and with a RegExp that refuses `\p{...}`:
  - declared in `sh3djs/src/types/es-floor.d.ts` for the TypeScript (ES2015; listed by every project, P3-H, P3b-B): `Math.fround` (every float of Java's,
    ruling PR-5), `Math.sign` (the browser's own, which stands for Java's `Math.signum`: P3-T4-7) and `Math.log10` (`Floats.toString`'s exact search), `Object.assign` (the clones, ruling P4-D), `Object.setPrototypeOf` (`errorClass` of `sh3djs/src/bridges/Errors.ts`), `Object.is` (`Objects.equals`, Java's `Float.equals` and `Double.equals`, AP-T5-2), `Map` (the caches and the property maps), `WeakMap` (the three side
    tables above and the identity hashes of `Objects`) and `BigInt` with `BigInt.asIntN` (`PlanController`, `BigDecimal`) and `BigInt.prototype.toString` (`Floats`); the file declares only what the TypeScript reads (AP-T5-17);
  - ES2015's `TypedArray.prototype.slice`, called by `sh3djs/src/bridges/Arrays.ts` (`Arrays.arraycopy` on a `Float32Array` whose ranges overlap) and by `sh3djs/src/core/lib/geom/GeomPath2D.ts` (its copy constructor copies the `Float32Array` and `Float64Array`
    coordinates; the `Float32Array` and `Float64Array` constructors and `.set` are older);
  - declared in the same file for the bridges (P3-T5-3): `String.prototype.normalize` (ES2015; the `Collator`'s PRIMARY key bytes) and, of ECMA-402's `Intl.DateTimeFormat`, the options `calendar` and `numberingSystem` (2nd edition, 2015), `hourCycle`
    (5th edition, 2018) and `formatToParts` (4th edition, 2017), which the zone bridge (`TimeZone`) reads; `Intl.Collator` (the `Collator`) is in the ES5 library;
  - ECMA-402's `Intl.NumberFormat`, declared by the ES5 library (`CurrencyFormat` of `sh3djs/src/bridges/`: where the browser refuses the currency it falls back to `DecimalFormat`);
  - ES2020's `BigInt` (called as a function, so the syntax stays ES5, never at load): `Floats.compareDecimal` of `sh3djs/src/bridges/Floats.ts` (called by `NumberFormat.roundsUp`, for `DecimalFormat.format` and `IntegerFormat.format`, only for a number whose shortest digits end on the 5 of a tie of the last fraction wanted: `0.125` with `0.##`; every other number prints without it, P3-T6-3), `BigDecimal` of `sh3djs/src/core/lib/decimal/` (the unscaled integer, read at call time: the price and VAT of a piece, the XML text, the preferences) and, in
    `sh3djs/src/bridges/`, `Floats.parseFloat` and `Doubles.parseDouble` (`Floats.parseNumber`) and `Floats.toString` of the floats its fast path declines (a power of two, a midpoint, a tie, the largest exponent: about 1 in
    80 floats of random bits, P3-T4-4), through the exact arithmetic `Floats` builds at its first call, and `Ints.parseInt` (except for a decimal int of up to nine ASCII digits, read with plain numbers, P5-T5c-1), `Longs.parseLong` and
    `Longs.parseLongToInt` (`Ints.parseInRange`; Java's parses; the handler reads its float, integer, long and colour attributes with them and the exporter
    writes every float with `Floats.toString`, so without `BigInt` no home is opened and a home is saved only while no float is one the fast path declines; `Home.getNumericProperty` parses with
    `Longs.parseLong`);
  - a regular expression with the `u` flag and a Unicode property escape, `new RegExp("^\\p{Nd}$", "u")` (ES2018, Java's
    `Character.digit` and `Character.isDigit`: `Chars.isDecimal` of `sh3djs/src/bridges/Chars.ts`, which the parses and `new BigDecimal(String)` read
    their digits with), built at its first use so that an older browser still parses and loads the script.

  The page's own scripts (`sh3djs/src/*.js`) and libraries have their own floor, not listed here.
