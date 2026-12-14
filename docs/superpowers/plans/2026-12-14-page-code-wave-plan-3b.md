# The page-code wave, plan 3b: the leaves of the other bundles (`URLContent`, `CoreTools`, `graphics2d`, `ResourceAction`, `TextureManager`)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convert the page leaves that ship outside the logic project, `URLContent.js` (1 127 lines), `CoreTools.js` (548),
`graphics2d.js` (849), `ResourceAction.js` (199) and `TextureManager.js` (339), 3 062 lines in all, into strict TypeScript, each in the
project of the bundle it ships in, with the projects, gates and load-order checks those bundles need.

**Architecture:** The gates read one table of projects instead of two hard-coded ones. Four projects join the bridges and the logic
project, each compiled into its own script (global scripts, ES5, `outFile`, P1-A): `zip` (the zip library, compiled once, now also
loaded by the page), `recorder` (the URL contents, `OperatingSystem`, `ZIPTools` and the `CoreTools` family: the first part of
`recorderworker.min.js`, `HomeRecorder.js` following until P5), `graphics2d` (`graphics2d.min.js`) and `view` (the second part of
`sweethome3d.min.js`, after the logic project: `ResourceAction`, `TextureManager`). A project reads only the declarations of the projects
built before it, which is what breaks the type cycles the survey found (core ⇄ `URLContent`/`CoreTools`, `URLContent` → `ZipArchive`,
`ResourceAction` → `AbstractAction` → the logic's geometry). Each task converts whole files and passes every gate after its merge.

**Tech Stack:** Node 24, node:test, c8 12.0.0, typescript 5.9.3 (compiler API), esbuild 0.25.12, Playwright 1.63.0, PHP (dev harness
only), OpenJDK 21.0.13 (expected values only).

**Spec:** `docs/superpowers/specs/2026-12-12-editor-conversion-design.md`, section 8 and its dated note of 2026-12-13 (the user's decision:
the wave renames the Java names and the Java-style names the page calls to plain TypeScript names; the Java-pinned tests keep naming the
Java class they are checked against). Survey (not tracked): `.superpowers/sdd/page-code-survey/survey.md`, sections 1.4, 2.1-2.2, 5.2
and risk R5. Measurements of the page files: `docs/PAGE-WAVE.md`. Base: `main` at the commit that adds this plan (after plan 3's close,
`docs: the page-code wave, plan 3, done`); "the base" below is that commit, and Task 1 records its id in ruling P3b-T1-1.

**Scope.** Ruling P3-J gave P3b the leaves of the other bundles: `Triangulator`, `URLContent` with its worker project, `CoreTools`,
`graphics2d`, `ResourceAction`, `TextureManager`. Controller ruling **P3b-X1** takes `Triangulator` out (below); this plan converts the
other five files.

## Global Constraints

- **Repo and commits.** `<repo>`, branch `main`; the repository has a public remote, which only the owner pushes to: never push, never amend. Commit with
  `git -c user.name="AInvest" -c user.email="197125361+ainvestlu@users.noreply.github.com" commit`, each message ending with exactly
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Counts in messages are measured, after the run.
- **Gates before every commit:** `timeout 1500 npm test`; `bin/build` then `bin/check-build`; `node bin/lib/strict-check.mjs --check`;
  `timeout 900 npm run e2e` (every task changes `sh3djs/dist` or `dev/`); `npm run audit:signatures` and `npm run coverage:record` with
  every TypeScript edit (the record in the same commit as the test change); `--allow-drop` only with its measured reason;
  `node bin/lib/bridge-names.mjs --check --family all` and `npm run names:java` print `total: 0`;
  `grep -c '^## Next: carried from the viewcontroller wave' docs/REFACTOR.md` prints 1. No Docker, never `npx playwright install`, never
  deploy `dev/`, no new dependency.
- **Converted files** meet the core's bar from birth: on `sh3djs/strict-files.json`, `tsc --strict` clean, no `any`, no JSweet idiom,
  the audit pass's one style, the page bans of P1-T2-1, 100/100/100 in the coverage record (apart from `emitted`), in exactly one project.
  Each keeps its upstream header under the line of P1-T1-7 (`Converted from Sweet Home 3D JS 7.5.2's <File>.js on <date>, modified for
  sweethome3djs-ts (docs/FORK.md); upstream's header follows.`). Class registrations are `public static readonly __class` /
  `__interfaces` in the class body, with their Java text (P2-B).
- **Expected values** come from the references of ruling P3b-E, cited as `docs/TESTING.md` "Expected values" says; never from what the
  TypeScript returns. Fixtures are printed once by an uncommitted harness (OpenJDK 21, or Node running the base's JavaScript) and committed
  with their `#` program lines.
- **Page JavaScript not yet converted** is edited only to rename references, to drop a converted file from the tests' `application`
  lists, and to delete a `// Requires <converted file>` line (as P3-T7-1 did).
- **Upstream text** (licences, catalogues, `localization*.json`, `sh3djs/resources/`) is never edited.
- **Behaviour does not change** except by a numbered defect: a failing test citing the reference, the fix, a `docs/FORK.md` section and
  index row; numbering from **622** (621 is the highest used); tag `(P3b-Tn, defect N)`.
- **Rulings** named `P3b-T<task>-<n>`, each with its cost if wrong, under the column-0 heading `## The page-code wave, plan 3b` that
  Task 1 creates in `docs/REFACTOR.md` (after plan 3's section, before `## Next: carried from the viewcontroller wave`). Inherited:
  P1-A to P1-F, P2-A to P2-D, P3-A to P3-J. The user's standing preference: the cleanest code, no dead code.
- **Workers:** implementers on sonnet, reviewers on opus; each task in a worktree under the scratchpad (node_modules symlinked), merged
  into `main` one at a time; e2e port 127.0.0.1:8295 (if busy, wait; never kill another process). the system temp folder is RAM-backed: keep scratch
  small. Every long command under `timeout`; never a `while pgrep -f` loop.

## Rulings made writing this plan (each can be undone)

- **P3b-X1, `Triangulator` is deferred (controller ruling).** `Triangulator.js` (2 054 lines, 99 functions, one code consumer:
  `scene3d.js:1627`) is a port of Java3D 1.6's triangulator (`GeometryInfo`), and its only faithful oracle is that Java class; Java3D's jars
  are not on this machine and the build downloads nothing (survey R5). Whether they may be fetched once into a git-ignored folder is a
  question put to the user, not yet answered. It gets a plan of its own once answered. Cost: `triangulator.min.js` stays JavaScript
  (2 054 lines untyped; 61 of its 99 functions reached by e2e, `docs/PAGE-WAVE.md`), item 77 keeps it, and
  `scene3d.js` (P4) either waits for that plan or converts against a declaration of `Triangulator` in the logic project's declaration
  file. Pinning today's outputs instead would pin present behaviour, not Java's.
- **P3b-A, the names: none is renamed.** P3-A's rules applied to the 18 globals of the five files: `Graphics2D`, `Font`, `FontMetrics`,
  `AbstractAction` and the seven URL contents are classes whose instances the code holds (rule 2: they keep their simple names, as P3-A
  already ruled for `Graphics2D` and `Font`); `OperatingSystem`, `ResourceAction` and `TextureManager` are Sweet Home 3D's own class
  names, as the core's; `CoreTools`, `ColorTools`, `ImageTools` and `ZIPTools` are upstream JavaScript's own namespaces, neither Java
  names nor Java-style ones. Members keep their names (rule 4: `isJAREntry`, `getJAREntryURL`, `AbstractAction.NAME`, ...). Measured:
  none of the 18 names is declared by `lib.dom.d.ts`, `lib.webworker.d.ts` or `lib.es5.d.ts` of TypeScript 5.9.3, by the core or by
  the bridges. The two `{java.awt.event.ActionEvent}` JSDoc types (`graphics2d.js:705`, `ResourceAction.js:191`; item 81) become the
  DOM `Event` the page passes (`HomePane.js:88`, `:1781`, `HomeComponent3D.js:1651`, `PlanComponent.js:1863`; 5 calls pass none).
  Cost if wrong: a later rename, compiler-checked for every converted reader.
- **P3b-B, the projects.** `bin/lib/core-files.mjs` holds one table; each config is shaped as `tsconfig.bridges.json` (`composite`,
  `declaration`, `strict`, ES5, `types: []`, no strict emit) and lists `src/types/es-floor.d.ts` first:

  | project | config | files | script | references |
  |---|---|---|---|---|
  | `bridges` | `tsconfig.bridges.json` | `src/bridges/*.ts` (34) | `core.min.js` | none |
  | `zip` | `tsconfig.zip.json` (today's `tsconfig.worker.json`) | `src/core/lib/zip/*.ts` (14) | `zip.min.js` | none |
  | `recorder` | `tsconfig.recorder.json` | `src/recorder/*.ts` | `recorderworker.min.js`, then `HomeRecorder.js` | bridges, zip |
  | `logic` | `tsconfig.logic.json` | the core and `ShapeTools.ts`, `LengthUnit.ts` | `sweethome3d.min.js`, first part | bridges, zip, recorder |
  | `graphics2d` | `tsconfig.graphics2d.json` | `src/graphics2d/*.ts` | `graphics2d.min.js` | bridges, logic |
  | `view` | `tsconfig.view.json` | `src/view/*.ts` | `sweethome3d.min.js`, second part | bridges, zip, recorder, logic, graphics2d |

  The zip library leaves the logic project: no core file reads it (measured: `ZipArchive`/`ZipWriter` are read by `URLContent.js`,
  `HomeRecorder.js` and `Max3DSLoader.js` only), it is compiled twice today (`tsconfig.worker.json` and the logic project), and
  `URLContent` needs its declarations from a project the logic project can reference. The page loads `lib/zip.min.js` right after
  `lib/core.min.js`, as the worker already does; `workerProblems` (the two lists kept equal) goes with the duplicate. A project's files
  are read from its config's `files`, not by walking a folder. Cost if wrong: a project is a config and one table row; folding one into
  another moves lines of configs, not code.
- **P3b-C, `CoreTools` ships in `recorderworker.min.js`.** `CoreTools.js` and `URLContent.js` read each other (`LocalURLContent.writeBlob`
  calls `CoreTools.format`, `URLContent.js:287`; `CoreTools.loadJSON` and `loadAvailableFontNames` call `ZIPTools.getScriptFolder` and
  `OperatingSystem`), so their globals are one project, and a project is one script: `CoreTools`, `ColorTools` and `ImageTools` leave
  `sweethome3d.min.js` for the recorder project. This departs from P1-F for one file. Cost: the worker parses code it never runs (the
  bytes are measured in Task 3); 23 test files drop `'CoreTools.js'` from their `application` lists (it always loads).
- **P3b-D, one file per global, one folder per project.** `sh3djs/src/recorder/`, `sh3djs/src/graphics2d/`, `sh3djs/src/view/`, each file
  named after its global (as the bridges, P3-B). `graphics2d.min.js`'s licence header (24 lines) comes from `graphics2d/Graphics2D.ts`,
  byte for byte, as `core.min.js`'s comes from `Errors.ts` (P3-T2-2). The logic project's page files stay at `src/` (`ShapeTools.ts`,
  `LengthUnit.ts`). Cost: none.
- **P3b-E, the oracles.** (1) The Java at bb90e71 where the file has a Java original: `URLContent.java`, `HomeURLContent.java`,
  `SimpleURLContent.java`, `ResourceAction.java` with `SwingTools.getLocalizedLabelText`, `TextureManager.java`; cited file:line.
  (2) OpenJDK 21 for the JDK class a member stands for: `String.format` (`CoreTools.format`), `String.equals`/`hashCode` (a URL content's
  URL is a string here, not a `java.net.URL`, whose `equals` resolves host names), `java.net.URL.getFile` (the JAR entry URLs),
  `javax.swing.AbstractAction`, and the transform state of a `java.awt.Graphics2D` (of a `BufferedImage`). (3) Where neither exists
  (the browser parts: `OperatingSystem`, `ZIPTools`, the local contents, `CoreTools.loadJSON` and its map helpers, `ColorTools`,
  `ImageTools`, the canvas calls of `Graphics2D`, `Font`, `FontMetrics`, `TextureManager`'s image loading), the JavaScript at the base:
  upstream's file at the import (a97bb75) but for the renames and the zip library of the waves since, which `git diff a97bb75 <base>`
  lists (measured, lines changed each way: `URLContent.js` 8, `CoreTools.js` 2, `graphics2d.js` 27, `ResourceAction.js` 1,
  `TextureManager.js` 3). A value is cited by line with one prefix per file declared in the test's header; a call trace too long to read
  is a fixture printed once by running the base's script under the same stubs (`base-output.txt`). Cost if wrong: (3) pins upstream's
  behaviour, not a reference's; a defect there is found by e2e or a reader only.
- **P3b-F, coverage through stubs; their fidelity checked in Chromium.** Each converted file is at 100/100/100 in the record, the browser
  played by the harness's stubs (as P3-B did for `Locales`, `Uuids`, `KeyStrokes`): no `*-core` split for these files (the split of
  spec section 8 is for code stubs cannot run faithfully: layout, events, WebGL; P4 on). Every stub a task adds (async
  `XMLHttpRequest`, `navigator.platform`, the page's `<script>` list, canvas 2D context, `getComputedStyle`, `Image`, Blob and
  `FileReader`, IndexedDB) gets one case in `tests/e2e/stub-fidelity.spec.ts`, which runs the unit test's call sequence in the started
  editor and compares Chromium's results with the stub's (the sequences and the stub's answers in one module both suites import).
  `.c8rc.json` includes `.test-build/*.js`. Cost: stubs are code to keep; the fidelity cases bound their drift.
- **P3b-G, load order (item 78).** Every file of `zip`, `recorder`, `graphics2d` and `view` is its own part of the load-order check
  (`transpiledParts`, as the bridges, P3-T2-3); the worker's chain (`lib/zip.min.js`, `lib/recorderworker.min.js`, without `core.min.js`:
  `HomeRecorder.js:646-650`) is checked as a page of its own. The logic project gains no file in this plan and stays one part, so item
  78 stays open for it. Cost if wrong: a load-order bug inside the logic project is found at page load, as today.
- **P3b-H, dead code.** A member whose name no code outside its file uses (identifiers over `sh3djs/src`, `dev/` and `tests/`; comments
  and strings apart) is removed when nothing in its file uses it either, and is local to its namespace or `private` when only its file
  does (P3-T3-2). Measured at the base, unused anywhere: `Graphics2D.setComposite`, `Graphics2D.setPaintMode`,
  `TextureManager.getRotatedTextureWidth`, `getRotatedTextureHeight` (Java's, `TextureManager.java:378-399`, which the JS rewrote). A
  branch only a browser below the page's floor (`runtime-floor.test.mjs`) takes is removed (`typeof string.normalize`, `CoreTools.js:154`).
  A member called through a string (`this.controller[this.controllerMethod]`) is kept. Each task lists what it removed. Cost: a host page
  outside the repo that called one; none in the repo.
- **P3b-I, the ASCII bundles.** `bin/check-build` runs `ascii-check` on `zip.min.js`, `recorderworker.min.js`, `graphics2d.min.js` and
  `triangulator.min.js` too (all ASCII at the base, measured), not on `sweethome3d.min.js` (non-ASCII in the compiled logic project,
  `JSViewFactory.js` and `toolkit.js`). Cost: none.
- **P3b-J, carried items.** 82 closes in Task 1 (the zip project lists `es-floor.d.ts`, which declares `Object.setPrototypeOf`); 81's two
  JSDoc types are typed by Tasks 5-6; 84 is touched by Task 6 (`ResourceAction` reads `Locales.getDefault()`, null for a three-letter
  language: a defect there; what `UserPreferences` receives stays carried to P5); 77 narrows with each task and is left with
  `Triangulator` (P3b-X1) and `HomeRecorder` (P5); 78 per P3b-G; 79 is unchanged (the worker stays a blob until P5).

## The leaves (measured at the base)

Consumers are identifier references outside the file in code (comments, strings and property names apart; `page.X` in tests is not
counted), as `node` over the TypeScript parser counted them.

| File | Lines | Globals | Bundle today → after | Page JS refs (files) | Core TS refs | Tests and tools | Task |
|---|---|---|---|---|---|---|---|
| `URLContent.js` | 1 127 | `URLContent`, `HomeURLContent`, `SimpleURLContent`, `LocalURLContent`, `BlobURLContent`, `LocalStorageURLContent`, `IndexedDBURLContent`, `OperatingSystem`, `ZIPTools` | `recorderworker.min.js` (both) | 201: `OperatingSystem` 51 (12), `URLContent` 33 (8), `ZIPTools` 33 (13), `IndexedDBURLContent` 26, `LocalStorageURLContent` 22, `HomeURLContent` 11, `LocalURLContent` 9, `BlobURLContent` 9, `SimpleURLContent` 7 | `URLContent` 2, `HomeURLContent` 1 | `URLContent` 172 in 46 files | 2, 4 |
| `CoreTools.js` | 548 | `CoreTools`, `ColorTools`, `ImageTools` | `sweethome3d.min.js` → `recorderworker.min.js` | 135: `CoreTools` 97 (12), `ColorTools` 34 (4), `ImageTools` 4 (1) | `CoreTools` 27 (`PlanController.ts`, `XMLWriter.ts`) | loaded by name in 23 test files | 3 |
| `graphics2d.js` | 849 | `Graphics2D`, `FontMetrics`, `Font`, `AbstractAction` | `graphics2d.min.js` | 82: `AbstractAction` 68 (4), `Graphics2D` 7 (2), `Font` 6, `FontMetrics` 1 | none | none | 5 |
| `ResourceAction.js` | 199 | `ResourceAction` | `sweethome3d.min.js` | 76 (7) | none | none | 6 |
| `TextureManager.js` | 339 | `TextureManager` | `sweethome3d.min.js` | 43 (11) | none | none | 7 |

Base figures (plan 3's close, re-measured where marked): `npm test` 4 570 tests, coverage record 224 files and strict list 224 (measured),
`npm run e2e` 24 tests, `sh3djs/dist` 507 files and 8 748 830 bytes (measured; `core.min.js` 47 385, `zip.min.js` 23 978,
`triangulator.min.js` 32 070, `graphics2d.min.js` 10 317, `recorderworker.min.js` 34 244, `sweethome3d.min.js` 2 085 920), 40 page
`.js` files and 50 428 lines (measured).

## Review Focus

1. **The recorder's worker.** It loads `zip.min.js` and `recorderworker.min.js` only (no `core.min.js`): a converted file that reads a
   bridge or a logic global at load works on the page and throws in the worker, where e2e sees it only through "export". The worker chain
   is a load-order page of its own and `loadWorker()` runs it in a bare context (Task 1; Tasks 2-4 assert their globals there).
2. **Homes saved and opened.** `URLContent.fromURL`'s cache and the JAR entry URLs of `HomeURLContent` (an entry name with `%20`, `#`,
   two `!/`) decide what a home's contents point to: Task 2's rows against OpenJDK 21, the golden round trip byte for byte, the baseline
   e2e "opens a home saved before the conversion".
3. **Text the user reads.** `CoreTools.format` formats every localized message with parameters and `ResourceAction` every action label:
   Task 3 formats every place holder form of the 22 localization files that a caller formats, against `String.format`; Task 6 the labels
   in Chinese, Japanese, Korean, Ukrainian and a three-letter language; the baseline e2e "Spanish UI" passes unchanged.
4. **The plan's painting.** `Graphics2D` keeps a Java `AffineTransform` beside the canvas's matrix; if they part, hit tests and drawing
   disagree. Task 5 asserts the stub canvas's matrix equals `getTransform()` after every sequence, and `getTransform()` equals Java's;
   the e2e plan tests (pixel length, walls and room) pass unchanged.
5. **Script order and globals.** The zip library moves to an earlier script, `CoreTools` to `recorderworker.min.js`, the view project
   before `scene3d.js`: every file of the new projects is a load-order part, a unit test checks that each compiled project defines
   exactly the top-level names of its files plus the tsc helpers it needs (`__extends`), and the e2e probe of `smoke.spec.ts` lists the
   globals each task adds in the started editor.

---

### Task 1: one table of projects; the zip project; the worker chain (item 82)

**Files:**
- Create: `sh3djs/tsconfig.zip.json` (`git mv sh3djs/tsconfig.worker.json`, made composite, `es-floor.d.ts` first),
  `tests/unit/project-globals.test.mjs`.
- Modify: `sh3djs/tsconfig.logic.json` (the 14 zip files leave; `references` gains `zip` only if a logic file needs it: none today),
  `dev/index.html` (`<script src="lib/zip.min.js">` after `lib/core.min.js`), `bin/lib/core-files.mjs`, `bin/lib/compile-projects.mjs`,
  `bin/build`, `bin/lib/build-dist.mjs`, `bin/lib/load-order.mjs`, `bin/lib/strict-check.mjs` (`workerProblems` deleted), `bin/lib/coverage-record.mjs`,
  `bin/lib/count-any.mjs`, `bin/lib/refactor-status.mjs`, `bin/lib/java-signatures.mjs`, `bin/lib/measure-page.mjs`, `bin/check-build`
  (P3b-I), `tests/unit/support/core.mjs`, `.c8rc.json`, `tests/unit/core/runtime-floor.test.mjs`, the tool tests, the seven files of item 82
  (`IllegalHomonymException.ts`, `RecorderException.ts`, `ZipException.ts`, `CannotUndoException.ts`, `CannotRedoException.ts`,
  `SAXException.ts`, `SvgPathParser.ts`), `docs/REFACTOR.md` (the heading and the rulings above), the record, `sh3djs/dist/`.

**Interfaces:**
- Produces: `PROJECTS: { name: string, config: string, references: string[], script: string, outFile: string }[]` (`core-files.mjs`, P3b-B's
  table; this task has the rows `bridges`, `zip`, `logic`; each later task adds its row); `projectFiles(root): { project: string, path: string }[]`
  (every project, in build order, from each config's `files`); `programFiles(root, project)` (the files of every project it references,
  transitively, then its own, each once); `compileProjects(outDir, options): Record<string, string>` (project name → compiled script,
  `Bridges.js`, `Zip.js`, `SweetHome3D.js`, later `Recorder.js`, `Graphics2D.js`, `View.js`); `build-dist.mjs <compiled dir> <scratch dir>`;
  `WORKER_SCRIPTS = ['lib/zip.min.js', 'lib/recorderworker.min.js']` (`build-dist.mjs`); `loadWorker()` (`tests/unit/support/core.mjs`):
  a fresh bare context that has run the worker's scripts alone, as `importScripts` does; the harness's `SOURCES` built from the table
  (each script: the compiled projects whose `script` it is, then its JavaScript sources from `build-dist.mjs`'s lists).

- [ ] **Step 1: Write the failing tests:** `core-files`: `projectFiles` labels the zip files `zip`, not `logic`, and a project's files are
  its config's (a scratch tree whose folder holds an unlisted `.ts`); `programFiles(root, 'logic')` holds the zip files once, before the
  core; `compile-projects`: `Zip.js` is written and equals the zip part `SweetHome3D.js` had at the base; `strict-check`: a `.ts` listed by
  two configs is refused (any `.ts`, core included: the worker exception is gone), and `es-floor.d.ts` listed by every project is
  accepted; `build-dist` on a scratch copy: `zip.min.js` equals the base's byte for byte, `dev/index.html`'s chain lists `lib/zip.min.js`
  and the check knows it, a zip file reading at load a global of a later zip file is refused naming both, and a worker-chain part reading
  a global only `core.min.js` defines is refused naming the worker chain; `loadWorker()` defines `ZipArchive`, `URLContent`, `ZIPTools`
  and `HomeRecorder` and not `IllegalStateError`; `project-globals`: each compiled project defines exactly its files' top-level
  declarations plus the tsc helpers it emits; `runtime-floor`: the page's scripts, `zip.min.js` included, load without `BigInt` and
  `\p{}`; `check-build`'s ascii list (P3b-I) on a scratch file with one non-ASCII byte fails; item 82: a test (or the idiom table) that
  no file holds `as unknown as { setPrototypeOf`; the e2e probe of `smoke.spec.ts`: `ZipArchive` is a global before `sweethome3d.min.js`
  runs (read from a listener on that script's `load`, or by its absence from that script's text: the task picks and rules).
- [ ] **Step 2: Run them**: they fail.
- [ ] **Step 3: Implement** P3b-B (rows `bridges`, `zip`, `logic`), P3b-G (per-file parts for `zip`; the worker chain), P3b-I, item 82,
  and the heading `## The page-code wave, plan 3b` in `docs/REFACTOR.md` with P3b-X1 and P3b-A to P3b-J. Every tool that read two
  projects reads the table (the strict walk, the coverage record, `count-any`, `refactor-status`, `java-signatures`' shipped page `.ts`
  files of every project, `measure-page`'s one row per compiled project); `.c8rc.json` includes `.test-build/*.js` (P3b-F).
- [ ] **Step 4: Run** the tests and every gate. Record in P3b-T1-1 the base's commit id, the record's zip rows (unchanged: the compiled
  code is the same), `sweethome3d.min.js` before and after, and in P3b-T1-n anything the table changed in a tool's output.
- [ ] **Step 5: Commit** `tools, build: one table of projects; the zip library is compiled once and loaded by the page; item 82 (P3b-T1)`.

### Task 2: the recorder project: `URLContent`, `HomeURLContent`, `SimpleURLContent`, `OperatingSystem`, `ZIPTools`

**Files:**
- Create: `sh3djs/tsconfig.recorder.json` (references bridges, zip); `sh3djs/src/recorder/` `URLContent.ts`, `HomeURLContent.ts`,
  `SimpleURLContent.ts`, `OperatingSystem.ts`, `ZIPTools.ts`; `sh3djs/src/recorder/local-contents.d.ts` (the declarations of the local
  contents the converted code reads, `LocalStorageURLContent` and `IndexedDBURLContent` for `fromURL`; deleted by Task 4);
  `tests/unit/page/URLContent.test.mjs`, `OperatingSystem.test.mjs`, `ZIPTools.test.mjs`;
  `tests/unit/fixtures/page/url-content/java-output.txt`; the stub-fidelity spec's first cases.
- Modify: `sh3djs/src/URLContent.js` (keeps the four local contents, lines 213-784; the rest leaves), `tsconfig.logic.json`
  (`references` recorder and zip), `types/sweethome3djs.d.ts` (`URLContent`, `HomeURLContent` leave), the table (row `recorder`),
  `bin/lib/build-dist.mjs` (`recorderworker.min.js` = compiled recorder, then `URLContent.js`, `HomeRecorder.js`),
  `tests/unit/support/browser-stubs.mjs` (async `XMLHttpRequest` answering an `arraybuffer`, delivered when the test flushes it;
  `navigator.platform` and `userAgent`; `document.getElementsByTagName('script')`), the e2e probe; the record, the strict list, the
  inventory, `sh3djs/dist/`.

**Interfaces:**
- Produces: `class URLContent` with `static fromURL(url: string): URLContent`, `getURL(): string`,
  `getStreamURL(observer: StreamURLObserver): void`, `isStreamURLReady(): boolean`, `isJAREntry(): boolean`, `getJAREntryURL(): string`,
  `getJAREntryName(): string`, `equals(obj: unknown): boolean`, `hashCode(): number`; `interface StreamURLObserver { urlReady(url: string):
  void; urlError(status: number, error: string): void }`; `HomeURLContent`, `SimpleURLContent` (`extends URLContent`, no `implements
  Content`: the interface is the logic project's and empty, and `__interfaces` keeps the identity); `namespace OperatingSystem` with
  `isWindows()`, `isMacOSX()`, `getName(): string` (`"Mac OS X"`, `"Linux"`, `"Windows"`, `"Other"`), `isInternetExplorerOrLegacyEdge()`,
  `isInternetExplorer()`, all `boolean` but `getName`; `namespace ZIPTools` with `READING`, `getZIP(url: string, observer: ZipObserver)`
  and `getZIP(url: string, synchronous: boolean, observer: ZipObserver)`, `clear()`, `disposeZIP(url: string)`,
  `isGIFImage`/`isBMPImage`/`isJPEGImage`/`isPNGImage`/`isTransparentImage(data: string | Uint8Array): boolean`,
  `getScriptFolder(script?: string | RegExp): string`; `interface ZipObserver { zipReady(zip: ZipArchive): void; zipError?(error: unknown):
  void; progression?(part: string, info: string, percentage: number): void }`. Members only the file uses are local (P3b-H; `isLinux`
  measured).

- [ ] **Step 1: Write the failing tests** (cite per P3b-E): `hashCode` equals OpenJDK 21's `String.hashCode` of the URL for an ASCII
  URL, one with `é` and one with a surrogate pair; `equals` of a `HomeURLContent` and a `URLContent` of one URL is true both ways
  (`URLContent.java:206-216`); for `jar:http://h/a.zip!/b%20c.obj`, `jar:http://h/a.zip!/d/e.zip!/f`, `jar:file:/x.sh3d!/Home.xml#1`:
  `isJAREntry`, `getJAREntryURL` and `getJAREntryName` equal what OpenJDK 21 prints from `java.net.URL.getFile()` cut as
  `URLContent.java` cuts it (the entry name stays encoded); `http://h/a.zip!/b` and `jar:http://h/a.zip` are not entries, and
  `getJAREntryURL()` of one throws `IllegalStateError` "Content isn't a JAR entry"; `fromURL` returns one instance per URL, a
  `LocalStorageURLContent` for `localstorage://k` and an `IndexedDBURLContent` for `indexeddb://...`; `getURL` rewrites
  `http://h/a.png` to the first script's scheme and port when the hosts match and leaves it otherwise, and without a document
  (`URLContent.js:61-98`); `OperatingSystem` for `navigator.platform` `Win32`, `MacIntel`, `Linux x86_64`, `""`; `ZIPTools`: the image
  signatures one byte above and at each length limit, in string and `Uint8Array` form (`URLContent.js:974-1106`), `getZIP` through the
  async stub (a zip written by `ZipWriter`, then served from the cache with no second request; a 404 gives `Error("404 while requesting
  <url>")`; synchronous with a URL not ready throws `IllegalStateError`), `clear()` aborts the running requests, `getScriptFolder` with
  and without scripts; `loadWorker()` defines the five globals; the e2e probe and the fidelity cases of the new stubs.
- [ ] **Step 2: Run them**: they fail (the globals are not the project's yet).
- [ ] **Step 3: Convert** per P3b-A, P3b-D, P3b-H; delete the converted sections of `URLContent.js`; `navigator && ...` tests go
  (`navigator` exists in pages and workers, as P3-T3-5), `typeof document !== "undefined"` stays (the worker has none).
- [ ] **Step 4: Run** the tests and every gate; the five files at 100/100/100 and on the strict list; `npm run audit:signatures` (P3b-T2-n
  states what moved).
- [ ] **Step 5: Commit** `recorder, page: URLContent, OperatingSystem and ZIPTools are TypeScript in the recorder project (P3b-T2, defects N-M)`.

### Task 3: `CoreTools`, `ColorTools`, `ImageTools` join the recorder project (P3b-C)

**Files:**
- Create: `sh3djs/src/recorder/CoreTools.ts`, `ColorTools.ts`, `ImageTools.ts`; `tests/unit/page/CoreTools.test.mjs`, `ColorTools.test.mjs`,
  `ImageTools.test.mjs`; `tests/unit/fixtures/page/core-tools/java-output.txt` (`String.format`).
- Delete: `sh3djs/src/CoreTools.js`.
- Modify: `tsconfig.recorder.json`, `bin/lib/build-dist.mjs` (`APPLICATION_SOURCES` loses `CoreTools.js`), `types/sweethome3djs.d.ts`
  (`CoreTools` leaves), the 23 test files whose `application` lists name `'CoreTools.js'`, `browser-stubs.mjs` (`document.fonts`, a
  canvas whose `getImageData` the test fills, `Image`), the e2e probe and fidelity cases; the record, the strict list, `sh3djs/dist/`.

**Interfaces:**
- Consumes: `ZIPTools.getScriptFolder`, `OperatingSystem` (Task 2).
- Produces: `namespace CoreTools` with `format(formatString: string, ...args: unknown[]): string` (a single array argument is the argument
  list while `URLContent.js`'s `writeBlob` passes one; Task 4 removes that branch), `getStringFromKey(bundles, key: string, ...parameters:
  unknown[]): string`, `loadResourceBundles`, `getKeys`, `removeAccents`, the map helpers, `sortArray`, `merge`, `intersection`,
  `loadAvailableFontNames`; `namespace ColorTools`, `namespace ImageTools`; members typed by what their callers pass (Step 1 lists them).

- [ ] **Step 1: Write the failing tests:** `CoreTools.format` against `java-output.txt` (OpenJDK 21 `String.format`, `Locale.ROOT`): every
  place holder form of the 22 localization files that a page or core caller formats (measured by the task: `%s`, `%d`, `%1$s` to `%4$s`,
  `%1$d` to `%4$d`, `%%`, `%08X`; the forms no caller formats, such as `%2$02d` and `%tc`, are listed in P3b-T3-n and not implemented),
  with the argument kinds the callers pass (strings, numbers, the `bigint`s of `Rounding.roundToLong`). Expected to fail today, each a
  defect: `("a%%20b?h=%s", "n")` is `a%20b?h=n` in Java and `a%n20b?h=` here (`%%` takes an argument, `CoreTools.js:116-136`: the
  recorders escape a resource URL's `%` this way); `("%d%% out of %d MB", 5, 64)` is `5% out of 64 MB`. With no argument the text is
  returned as it is (Java formats only when parameters are given, `UserPreferences.java:494-495`). `getStringFromKey` over bundles
  (first bundle wins, missing key throws `IllegalArgumentError` "Can't find resource bundle for <key>"); `loadResourceBundles` requests
  `<base>_<lang>_<country>.json`, `<base>_<lang>.json`, `<base>.json` in that order; `removeAccents("éèâ")` is `eea`; the map helpers
  with string and object keys (`equals`/`hashCode`); `loadAvailableFontNames` with and without `document.fonts`; `ColorTools` and
  `ImageTools` per P3b-E (3); `loadWorker()` defines the three globals; `ascii-check` passes on the built `recorderworker.min.js`.
- [ ] **Step 2: Run them**: they fail.
- [ ] **Step 3: Convert**; `removeAccents`' fallback for browsers without `normalize` goes (P3b-H; it holds the only raw accented letters,
  which would break P3b-I); drop `'CoreTools.js'` from the 23 `application` lists; each fix its own defect.
- [ ] **Step 4: Run** the tests and every gate; record in P3b-T3-n `recorderworker.min.js` and `sweethome3d.min.js` before and after
  (P3b-C's cost).
- [ ] **Step 5: Commit** `recorder, page: CoreTools, ColorTools and ImageTools are TypeScript; format reads %% as Java (P3b-T3, defects N-M)`.

### Task 4: the local contents; `URLContent.js` is gone

**Files:**
- Create: `sh3djs/src/recorder/LocalURLContent.ts`, `BlobURLContent.ts`, `LocalStorageURLContent.ts`, `IndexedDBURLContent.ts`;
  `tests/unit/page/LocalURLContent.test.mjs` (the four classes; suites per class if the task prefers).
- Delete: `sh3djs/src/URLContent.js`, `sh3djs/src/recorder/local-contents.d.ts`.
- Modify: `tsconfig.recorder.json`, `bin/lib/build-dist.mjs` and the harness (`recorderworker.min.js` = compiled recorder, then
  `HomeRecorder.js`), `CoreTools.ts` (the array branch of `format` goes: no caller passes an array once `writeBlob` spreads, measured),
  `browser-stubs.mjs` (an IndexedDB with `open`, `onupgradeneeded`, versions, transactions and object stores as the page uses them;
  Blob, `FileReader`, `URL.createObjectURL`; an async `POST`), the fidelity cases, the e2e probe; the record, the strict list, `sh3djs/dist/`.

**Interfaces:**
- Consumes: `URLContent`, `CoreTools.format` (Tasks 2-3).
- Produces: `abstract class LocalURLContent extends URLContent` with `getSavedContent()`, `setSavedContent(...)`, `getBlob(observer)`,
  `writeBlob(writeBlobUrl: string, blobName: string, observer)`; `BlobURLContent` with `static BLOB_PREFIX`, `static fromBlob(blob: Blob)`,
  `static fromImage(image, imageType: string, observer)`; `LocalStorageURLContent.LOCAL_STORAGE_PREFIX`; `IndexedDBURLContent.INDEXED_DB_PREFIX`;
  the observer interfaces as their callers use them (`HomeRecorder.js`, `DirectHomeRecorder.js`, `SweetHome3DJSApplication.js`, Step 1).

- [ ] **Step 1: Write the failing tests** per P3b-E (3), each citing `URLContent.js` lines of the base: `writeBlob` to a server URL (the
  `%s` and numbered place holders filled, the `POST` sent, `blobError` with the status), to `localstorage://` (base64 written) and to
  `indexeddb://` (the store created by an upgrade when missing, the blob put); `getBlob` and `getStreamURL` of each class, their errors
  ("No key '<k>' in localStorage", "<url> not an indexedDB url", "Blob with key <k> not found", "indexedDB unavailable");
  `BlobURLContent.fromBlob` and `fromImage`; `getSavedContent` returns what the base returns (`this.blobUrl != null`, a boolean where
  its doc says a content: asserted as the base, Java has no such class); `loadWorker()` defines the four globals; the fidelity cases of
  the IndexedDB, Blob and `FileReader` stubs in Chromium.
- [ ] **Step 2: Run them**: they fail. **Step 3: Convert** per P3b-H; `URLContent.js` and the temporary declarations go.
- [ ] **Step 4: Run** the tests and every gate; the e2e "furniture and texture" (imported texture: `BlobURLContent`) and "export" (the
  worker) pass unchanged.
- [ ] **Step 5: Commit** `recorder, page: the local contents are TypeScript; URLContent.js is gone (P3b-T4, defects N-M)`.

### Task 5: the graphics2d project: `Graphics2D`, `FontMetrics`, `Font`, `AbstractAction`

**Files:**
- Create: `sh3djs/tsconfig.graphics2d.json` (references bridges, logic); `sh3djs/src/graphics2d/Graphics2D.ts`, `FontMetrics.ts`, `Font.ts`,
  `AbstractAction.ts`; `tests/unit/page/Graphics2D.test.mjs`, `Font.test.mjs` (with `FontMetrics`), `AbstractAction.test.mjs`;
  `tests/unit/fixtures/page/graphics2d/java-output.txt`, `base-output.txt`.
- Delete: `sh3djs/src/graphics2d.js`.
- Modify: `tsconfig.logic.json` (`composite`, `declaration`: a referenced project; a declaration-emit error is fixed by exporting the
  named type, listed in P3b-T5-n), the table, `bin/lib/build-dist.mjs` (`graphics2d.min.js` from `Graphics2D.js`, its header from
  `Graphics2D.ts`), the harness, `browser-stubs.mjs` (a canvas whose 2D context records its calls and keeps the matrix the canvas
  spec's `transform`/`setTransform`/`translate`/`rotate`/`scale` compute, `getComputedStyle`, `document.body`, `measureText`), the
  fidelity cases, the e2e probe; the record, the strict list, `sh3djs/dist/`.

**Interfaces:**
- Produces: `class Graphics2D` (constructor `(canvas: HTMLCanvasElement)`, the members the page calls, Step 1 lists them: `getTransform():
  AffineTransform`, `setTransform`, `transform`, `rotate(theta: number, x?: number, y?: number)`, `setPaint`, `setStroke(stroke:
  BasicStroke)`, `getClip(): Shape | null`, `setClip`, `clip`, `clipRect`, ...); `class FontMetrics`, `class Font`; `class AbstractAction`
  with the `javax.swing.Action` key constants (`NAME`, `SHORT_DESCRIPTION`, ..., `SELECTED_KEY`), `getValue(key: string): unknown`,
  `putValue(key: string, value: unknown): void`, `isEnabled()`, `setEnabled(enabled: boolean)`, `getKeys(): string[] | null`,
  `actionPerformed(ev?: Event): void`, the property change listener methods.

- [ ] **Step 1: Write the failing tests:** for call sequences of `translate`, `rotate` (with and without an origin), `scale`, `shear`,
  `transform`, `setTransform`: `getTransform()` equals OpenJDK 21's `Graphics2D.getTransform()` of a `BufferedImage` after the same calls
  (`java-output.txt`, doubles as bits), and the stub canvas's matrix equals `getTransform()` after each call. Expected to fail, each a
  defect: `rotate(theta, x, y)` with `x` or `y` not 0 (the canvas translates by `-x, -y` first, `graphics2d.js:271-280`, where Java
  translates by `x, y` first) and `shear` (`context.transform(0, shx, shy, 0, 0, 0)`, `:298-301`, a matrix that is not a shear). The
  stroke's joins, caps, dashes and miter limit, `setPaint` of a colour and of a pattern, the image and text calls, `Font` and
  `FontMetrics` (with and without `fontBoundingBoxAscent`) against `base-output.txt`; `getClip` after `clip` twice returns the last shape
  (the base) where Java returns the intersection: the task measures the page's clip sequences (`PlanComponent.js`: one `getClip`, one
  `setClip`, one `clip`, one `clipRect`) and rules (P3b-T5-n). `AbstractAction` against OpenJDK 21's `javax.swing.AbstractAction` with a
  recording `PropertyChangeListener`; expected to fail, each a defect: `putValue("enabled", false)` throws a `ReferenceError`
  (`oldValue = enabled`, `graphics2d.js:738`), `putValue(key, null)` keeps the key (`delete this.arrayTable.key`, `:749`), `getKeys()`
  throws (`this.arrayTable.getOwnPropertyNames()`, `:790`), `getPropertyChangeListeners()` with none added throws (`new
  PropertyChangeListener[0]`, `:846`; Java returns an empty array); `setEnabled` fires `enabled` with the old and new values;
  `actionPerformed()` throws `UnsupportedOperationError`. The fidelity cases (canvas matrix, `getComputedStyle`, `measureText`).
- [ ] **Step 2: Run them**: they fail.
- [ ] **Step 3: Convert** per P3b-D, P3b-H (`setComposite`, `setPaintMode` go; `createPathFromShape` is private); the two JSDoc
  `ActionEvent`s become `Event` (P3b-A); each fix its own defect.
- [ ] **Step 4: Run** the tests and every gate; `graphics2d.min.js`'s first 24 lines equal the base's (sha256); the e2e plan tests pass
  unchanged.
- [ ] **Step 5: Commit** `graphics2d, page: Graphics2D, Font and AbstractAction are TypeScript; the canvas follows the transform (P3b-T5, defects N-M)`.

### Task 6: the view project and `ResourceAction` (item 84's half)

**Files:**
- Create: `sh3djs/tsconfig.view.json` (references bridges, zip, recorder, logic, graphics2d); `sh3djs/src/view/ResourceAction.ts`;
  `tests/unit/page/ResourceAction.test.mjs`.
- Delete: `sh3djs/src/ResourceAction.js`.
- Modify: the table, `bin/lib/build-dist.mjs` (`sweethome3d.min.js` = compiled logic, compiled view, then `APPLICATION_SOURCES` without
  `ResourceAction.js`), the harness (the compiled view project runs after the logic project), the e2e probe; the record, the strict list,
  `sh3djs/dist/`.

**Interfaces:**
- Consumes: `AbstractAction` (Task 5), `OperatingSystem.getName`, `ZIPTools.getScriptFolder` (Task 2), `UserPreferences` (the logic
  project's declaration).
- Produces: `class ResourceAction extends AbstractAction`, constructor `(preferences, resourceClass, actionPrefix, enabled?, controller?,
  controllerMethod?, parameters?)` with the base's shift when `enabled` is omitted (`ResourceAction.js:40-46`), typed as overloads;
  `RESOURCE_CLASS`, `RESOURCE_PREFIX`, `VISIBLE`, `POPUP`, `TOGGLE_BUTTON_GROUP`, `TOOL_BAR_ICON`; `getURL(propertyKey: string): string | null`;
  `actionPerformed(ev?: Event): unknown`; `static getLocalizedLabelText(preferences, resourceClass, resourceKey, resourceParameters?): string`.

- [ ] **Step 1: Write the failing tests** with the test preferences and `localization.json`: the properties read for an action
  (`NAME`, `DEFAULT`, `POPUP`, `SHORT_DESCRIPTION`, `LONG_DESCRIPTION`, `SMALL_ICON`, `TOOL_BAR_ICON`, `ACCELERATOR_KEY` with the
  operating system's key first, `MNEMONIC_KEY`), in `ResourceAction.java`'s order and keys (`readActionProperties`), values kept as the
  base keeps them (an icon is a URL string, an accelerator its text; Java's `ImageIcon` and `KeyStroke` are not the JS edition's,
  `ResourceAction.js:89-113`); the label text loses a bracketed upper-case letter (`保存(S)` gives `保存`) for `zh`, `ja`, `ko`, `uk` and
  keeps `(s)` and `(SS)` (`SwingTools.java:382-407`; without its Mac OS X condition, commented out by upstream, `ResourceAction.js:155`,
  asserted as the base); with `navigator.language` `fil` (`Locales.getDefault()` null, item 84) the actions keep their names: fails today
  (the `TypeError` is caught by `getOptionalString` and every name becomes null), a defect; a `LANGUAGE` change reads the properties again;
  `getURL` prefixes the script folder of a relative icon; `actionPerformed` calls the controller's method with the parameters and,
  without a controller, throws `UnsupportedOperationError`; the e2e probe.
- [ ] **Step 2: Run them**: they fail.
- [ ] **Step 3: Convert** per P3b-D, P3b-H (the listener's `resourceAction == null` branch is measured; removed if no path reaches it).
- [ ] **Step 4: Run** the tests and every gate; the load-order check passes with the view project before `scene3d.js`.
- [ ] **Step 5: Commit** `view, page: ResourceAction is TypeScript in the view project (P3b-T6, defects N-M)`.

### Task 7: `TextureManager`

**Files:**
- Create: `sh3djs/src/view/TextureManager.ts`; `tests/unit/page/TextureManager.test.mjs`.
- Delete: `sh3djs/src/TextureManager.js`.
- Modify: `tsconfig.view.json`, `bin/lib/build-dist.mjs` (`APPLICATION_SOURCES` loses `TextureManager.js`), `browser-stubs.mjs`
  (`Image` firing `load`/`error` when the test says, a 2×2 canvas's `toDataURL`), the fidelity case, the e2e probe; the record, the strict
  list, `sh3djs/dist/`.

**Interfaces:**
- Consumes: `URLContent`, `ZIPTools` (Task 2).
- Produces: `class TextureManager` with `static READING_TEXTURE`, `static getInstance(): TextureManager`, `clear()`, `loadTexture` with
  the base's three shapes as overloads (`(content, observer)`, `(content, synchronous, observer)`, `(content, angle, synchronous,
  observer)`, `TextureManager.js:57-81`), `isTextureTransparent(image: HTMLImageElement): boolean`, `getErrorImage()`, `getWaitImage()`;
  the texture image is an `HTMLImageElement` with the `transparent` and `url` the base adds (typed by an interface that extends it).

- [ ] **Step 1: Write the failing tests:** a texture in the cache is notified at once and one loading is notified to every observer that
  asked meanwhile, once (`TextureManager.java`'s contract, cited, and `TextureManager.js:75-171`); a failed image notifies every waiting
  observer of the error; a `jar:` texture reads its zip entry through `ZIPTools.getZIP` and takes `transparent` from
  `ZIPTools.isTransparentImage`, a missing entry gives "Can't load <jar url>"; a plain URL probes transparency with a request when the
  image did not say; synchronous with a URL not ready throws `IllegalStateError`; the error and wait images are 2×2, red and white, made
  once; `getRotatedTextureWidth` and `getRotatedTextureHeight` no longer exist (P3b-H); the fidelity case of the `Image` stub; the probe.
- [ ] **Step 2: Run them**: they fail. **Step 3: Convert.**
- [ ] **Step 4: Run** the tests and every gate; the e2e "furniture and texture" passes unchanged.
- [ ] **Step 5: Commit** `view, page: TextureManager is TypeScript (P3b-T7, defects N-M)`.

### Task 8: close, final review and its fix wave

**Files:** `docs/REFACTOR.md` (the plan's closing account, measured; the carry list: item 82 closed, 77 left with `Triangulator` and
`HomeRecorder`, 78 open for the logic project, 81 and 84 narrowed, P3b-X1's question still open or answered), `docs/TESTING.md` (the
references of P3b-E, the stubs and their fidelity spec), `docs/TYPING.md` (the projects, the floor per file), `docs/AUDIT.md`,
`docs/FORK.md`, `docs/FEATURES.md`, `docs/INSTALL.md` (any mention of `tsconfig.worker.json` or the script list), `docs/PAGE-WAVE.md`
(regenerated), `CLAUDE.md` (Status: one sentence for plan 3b), `README.md` (status line).

- [ ] **Step 1:** An independent review of the whole plan's diff on the most capable model (opus), with this plan, the spec and the
  Review Focus.
- [ ] **Step 2:** One fix wave, then a re-review of the fixes.
- [ ] **Step 3:** The docs, figures measured after the last fix (tests, record, strict list, e2e, `sh3djs/dist` files and bytes per
  bundle, page `.js` files and lines left). Every gate.
- [ ] **Step 4: Commit** `docs: the page-code wave, plan 3b, done`.
