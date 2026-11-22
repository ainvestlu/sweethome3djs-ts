# Step 1b: remove Java (the editor core becomes TypeScript we own)

Status: draft for approval, 2026-11-22. Follows Step 1 (`2026-11-20-render-fork-design.md`); comes before Step 2 (security and
logins study), whose typed-JS part depends on it.

## Intent

The aim: no Java left, and the 81,000 converted lines must become code we can
refactor. Today the editor core (data model, plan editing, undo, file I/O) exists only as Java (`sh3d/src`, 140 files used,
about 77,000 lines) that JSweet converts at every build, which needs a JDK, Ant, JSweet and TypeScript 3.7.4 in `.tools/`.
After this step the core is TypeScript in this repo, built by Node tools only, and Java, JSweet, Ant and the JDK are gone.

Why it matters: every later change (refactoring, typing, the custom interface, the host backend) happens in one language, with
a build anyone with Node can run.

## Facts this design rests on (measured 2026-11-22)

- JSweet writes TypeScript before JS: one `bundle.ts` of 72,618 lines, 379 top-level classes and interfaces in global script
  form (no modules, no namespaces for packages; Java inner classes are companion `namespace X { ... }` blocks), plus a
  `bundle.d.ts` (987 lines: declarations of the hand-written JS that the Java calls, from `tools/JSweet/src/def`) and the
  typings of four library candies (j4ts-awtgeom, j4ts-swingundo, j4ts-batik-svgpathparser, bigjs).
- **Byte-identical proof is possible:** `tsc` 3.7.4 `--target ES3 --outFile` on `bundle.d.ts`, `bundle.ts` and the four
  candy typings compiles without error to a file byte-identical to the committed `sh3djs/lib/generated/SweetHome3D.js`
  (bb90e71). (`--target ES5` differs only in 11 `["delete"]` member accesses.)
- The TS is loosely typed: about 1,830 `: any` and 1,734 `<any>` casts, 311 constructors that dispatch Java overloads by
  testing argument types. With TypeScript 5.9.3 it gives 30 errors non-strict (24 × TS17009, `super` before `this`, in those
  constructors) and 9,455 under `--strict`.
- The hand-written JS (45 files, about 54,000 lines in `sh3djs/src`) calls converted constructors old-style
  (`UserPreferences.call(this, …)`, `HomeController.call(this, …)`, `FurnitureCatalog.call(this)`, … about 20 classes), so
  the core must compile to ES5 function constructors until that JS is rewritten: native `class` output would throw.
- Other Java in the build: `PropertiesToJson` (302 lines, `tools/json`) turns the `.properties` files of `sh3d/src` and
  `sh3djs/src` into `lib/resources/**` (translations, catalogue JSON, 93 model zips); `geom.js`, `batik-svgpathparser.js` and
  `swingundo.js` are JS libraries shipped inside JSweet candy jars, extracted at build. The Ant viewer targets build a second
  product (SweetHome3DViewer) that render does not use.

## Goals

1. The core is TypeScript source in `sh3djs/src/core/`, one file per top-level declaration.
2. Day one behaves exactly as today, proven by bytes, not by tests alone.
3. No Java, JSweet, Ant, JDK or TypeScript 3.7.4 anywhere in the repo or the build; `bin/build` needs Node and npm only.
4. The core then compiles with TypeScript 5.9.3, an exact pin.
5. The typing debt is written down with numbers and can only shrink.

## Non-goals

- No refactoring of logic, no merging of classes, no ES modules, no feature cuts (those come after, against a unit-test net;
  cuts wait for the user's demo).
- No typing of the hand-written JS (Step 2's study).
- No host backend, no deploy, no push (there is no remote yet).

## Anti-goals (a failure even if it builds)

- Any behaviour change slipped in during the conversion.
- A hidden exemption: an `any` count or strictness gap that is not written down, or a check that can silently be loosened.
- Losing a GPL notice, or presenting converted code as unmodified upstream.

## Approaches (chosen by the user: A)

- **A. One last conversion, then the TypeScript is our source** (chosen). Java out in days; refactoring afterwards in one
  language. Cost: day-one code looks machine-made and carries the `any` debt.
- B. Hand-port Java to TypeScript class by class while refactoring. Cleaner per file, but Java stays until the last class is
  ported (months), and each hand port of the 15,900-line `PlanController` risks behaviour changes.
- C. A new core limited to one kind of room, keeping the 3D and view JS. Smallest, but it is the "new engine" the brief rules out, and it
  needs the user's demo first.

## Design

### Phase A: convert and prove (TypeScript 3.7.4, ES3, identical output)

1. **Final conversion.** Run the existing JSweet build once more and keep its `ts/` output (`bundle.ts`, `bundle.d.ts`) and
   the candy typings. The split is done by a committed one-off script (`bin/lib/split-core.mjs`), deleted in phase A2 and
   kept in history.
2. **Split.** One file per top-level declaration, a companion `namespace` going with its class, in a folder named after the
   Java package the class came from: `sh3djs/src/core/{model,tools,viewcontroller,io}/<Name>.ts` (package found from the
   Java file of the same name). Declarations: `sh3djs/src/core/types/` (`sweethome3djs.d.ts` from `bundle.d.ts`, and one
   `.d.ts` per candy, keeping each file's licence header).
3. **Order.** Global scripts need base classes first: `sh3djs/tsconfig.core.json` lists the files in `bundle.ts` order
   (`files`, not a glob), `outFile`, `target` ES3, `types: []` (so no `node_modules/@types` folder above the repo is read,
   the reason `bin/build` used a scratch folder outside the repo). The static initializers at the end of the bundle
   (`…_$LI$()`, `__static_initialize()`), which belong to no single declaration, go in a last file of the list. The list is
   the build's order until ES modules replace it.
4. **Notices.** Each core file starts with the upstream GPL header and, in place of JSweet's "DO NOT MODIFY: generated", the
   line: converted from the Sweet Home 3D 7.5 Java sources with JSweet 3.2.0 on <date>, modified for sweethome3djs-ts
   (docs/FORK.md).
5. **Proofs** (both recorded in `docs/FORK.md` with the commands):
   - split exactness: the files in list order, each without the header the split added, concatenate to `bundle.ts` byte for
     byte (one-off, run by the split script);
   - build: the new build makes `sh3djs/dist/lib/**` byte-identical to bb90e71's (the added headers are comments, which
     esbuild's minify drops). If a file differs only through comments, that file is compared after removing comments and the
     doc says so; any other difference stops the phase.

### Phase A2: remove Java and Ant

- Delete `sh3d/` (its licence files move first, below), `sh3djs/tools/JSweet`, `sh3djs/tools/json`,
  `sh3djs/tools/JSDocTemplate`, `sh3djs/build.xml`, the viewer product (`sh3djs/install/viewer`), upstream's manual test
  pages (`sh3djs/test/*.html`, `sh3djs/test/resources/`: they load `lib/generated/` and `lib/resources/`, which go; they are
  developer pages, not editor features, and the e2e suite replaces them) and Ant, Temurin and JSweet-home provisioning
  (`bin/lib/tools.sh`'s Java/Ant parts, `.tools/` no longer needed).
- **TypeScript 3.7.4 stays until phase B**, as an exact `typescript` devDependency in `package.json`: phase A2 must still
  produce phase A's bytes. Phase B replaces it with 5.9.3; at the end of this step no 3.7.4 remains (goal 3).
- **Resources frozen as source:** today's `lib/resources/**` output (translations JSON, catalogue JSON, model zips, icons,
  cursors, patterns) becomes committed source `sh3djs/resources/`; the `.properties` files go. Editing a translation means
  editing its JSON. A catalogue tool for the user's own models is Step 3's.
- **Vendored libraries:** `geom.js`, `batik-svgpathparser.js`, `swingundo.js` move to `sh3djs/lib/vendor/` as committed
  source, each with its licence recorded in `docs/FORK.md`. `sh3djs/lib/generated/` stops existing: `SweetHome3D.js` becomes a
  build intermediate in the scratch directory.
- **Licences:** `licenses/sweethome3d/` (from `sh3d/`) and `licenses/sweethome3djs/` (from `sh3djs/`): COPYING, LICENSE,
  THIRDPARTY-LICENSE-*. The build copies both into `sh3djs/dist/licenses/`, which closes the gap parked in Step 1 (only sh3d's
  files were listed for deploy).
- **Build:** `bin/build` = bash + Node: `tsc -p sh3djs/tsconfig.core.json` into the scratch directory, then a Node script
  (`bin/lib/build-dist.mjs`) doing what `applicationDist` did: the same concatenation lists, esbuild minification, the licence
  headers on the minified files, the recorder worker, the resources and licences copy. Same `dist/lib` bytes as phase A.
- `bin/check-build` keeps its job (committed `sh3djs/dist` = a fresh build) on the new build.

### Phase B: TypeScript 5.9.3

- `typescript` 5.9.3 exact in `package.json` (`--save-exact`), an exact pin; TS 3.7.4 removed.
- `target` ES5 (the hand-written JS needs function constructors, above), non-strict for now.
- Fix the 30 errors without changing behaviour (the overload constructors touch `this` before `super`: reorder so that
  `super(...)` comes first in each branch, or the equivalent that keeps the same field values).
- **Proof (output changes from here on).** The 6 e2e tests cover too little of the plan editor, undo and file I/O to prove
  "no behaviour change" alone, so phase B also gets a reviewed compiler diff:
  - compile the phase B sources with TS 3.7.4 `--target ES5` (which differs from today's output only in the 11
    `["delete"]` accesses) and with TS 5.9.3 `--target ES5`, with the same `removeComments` setting;
  - put every difference between the two outputs into a category (helper functions, emitted shape of a construct, the
    reordered overload constructors, …), with a count and an example per category and why it is equivalent, in
    `docs/FORK.md`;
  - a difference that fits no equivalent category stops the phase.
  Plus e2e 6/6 and `check-build`.

### The typing debt, stated

- `docs/FEATURES.md` (or a new `docs/TYPING.md`) records the counts after phase B: `any` occurrences in `sh3djs/src/core`
  and `tsc --strict --noEmit` errors.
- A check in `bin/check-build` fails when the `any` count in `sh3djs/src/core` is above the recorded number; lowering the
  number is part of any commit that removes `any`s. The number never rises.

## Gates (every phase)

`npm ci`, `bin/build`, `bin/check-build`, `npm run e2e` (6/6). Phase A additionally: both proofs. The final tree: no `.java`,
`.jar` or `build.xml` (a check in `bin/check-build`: `git ls-files` has none).

## Calls made by Claude (for the user to check)

1. Resources are frozen as committed JSON/zips rather than porting `PropertiesToJson` to Node: nothing edits the
   `.properties` today, and the catalogue pipeline belongs to Step 3.
2. The viewer product is deleted: render uses only the application.
3. TypeScript 5.9.3 targets ES5, not a modern target, until the hand-written JS stops calling constructors with `.call`.
4. `sh3djs/lib/generated/` is no longer committed; `dist/` stays committed (it is what gets deployed and what
   `check-build` compares).
5. An `any` ratchet in `check-build` makes the typing debt visible and one-way.
6. Phase B is proven by a categorised diff of the TS 3.7.4 and 5.9.3 ES5 outputs, not by e2e alone; the unit-test net
   still comes after this step.
7. Upstream's manual test pages (`sh3djs/test/`) are deleted with the viewer.
8. TypeScript 3.7.4 is a temporary exact devDependency between phases A2 and B; `types: []` replaces the scratch-folder
   trick against another repository's `@types`.

## After this step (not designed here)

A unit-test net on the core (Node), then refactoring waves (remove overload dispatch, remove `any`, merge the repeated
controllers, ES modules), then cuts after the user's demo; Step 2's study can start once phase B is in.

The catalogue (Step 3) should import product data from external sources with their real meshes: one import adapter per source, each source's licence and data access checked first. Freezing today's catalogue as
JSON and zips here does not constrain that: the adapters will write the same catalogue JSON the editor reads.
