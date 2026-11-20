# sweethome3djs-ts: a home-design editor forked once from Sweet Home 3D JS

## Context
The aim is a home-design editor that can be changed freely: features, catalogues and workflows. The brief asks for an adapted Sweet Home 3D JS, not a new
3D engine.

Decisions made by the user:
- **Standalone.** It has its own logins and storage, with no link to a host application for now.
- **A one-time fork in a new repo of its own.** There is no upstream tracking.

Order, as the user set it:
1. **Step 1 (this round): fork and build.** Import the upstream code once, build it from source, run it locally and confirm the
   essential functions.
2. **Step 2: security and logins study.** Study how to secure the code and add logins: a host backend, then typed JS. The
   study ends in a design doc and changes no code.
3. **Step 3: a custom interface**, after the user has shown their workflow.

Nothing is deployed until Step 2's design is built: the upstream server scripts are unsafe (below).

What the research found (SweetHome3DJS-7.5.2-src.zip, SourceForge):
- The JS editor needs the desktop Java source (SweetHome3D-7.5-src.zip, 50 MB). JSweet (bundled jar
  `jsweet-transpiler-3.2.0-SNAPSHOT` in `tools/JSweet/lib`) converts `com/eteks/sweethome3d/{model,tools,viewcontroller,io}` into
  `lib/generated/SweetHome3D.js`. It also writes TypeScript declarations (`--declaration`, `--tsout`), which Step 2 can use for
  typing.
- The build runs on Ant (`build.xml`: `applicationLibraries`, then `applicationPhpBuild`), with JDK 11+ and Node. This machine
  has JDK 21 and Node 24 but no Ant. The minifier (yuicompressor) is downloaded from GitHub.
- Upstream's PHP save mode (`deployDirectHomeRecorder/`: `writeData.php`, `listHomes.php`, `deleteHome.php`) has no auth. It
  writes `$_GET['path']` unchecked (any file write, so code execution), and delete is a GET. It is used only on localhost in
  Step 1 and is never deployed. The Java servlet mode (`*.jsp`) cannot run on shared hosting and is dropped.
- Every server URL is a setting of the `SweetHome3DJSApplication` constructor (`readHomeURL`, `writeHomeURL`,
  `writeResourceURL`, `listHomesURL`, `deleteHomeURL`, …). Uploads go through `LocalURLContent.writeBlob` (`src/URLContent.js`),
  and delete and list are XHR GETs in `src/DirectHomeRecorder.js`. So a new backend is wired in through settings plus a few
  call-site patches.
- Menus, toolbars and panels are plain JS (`src/HomePane.js`, `src/toolkit.js`, `src/SweetHome3DJSApplication.js`). Plan
  behaviour (snapping, placement) is Java (`viewcontroller/PlanController.java` …), so changing it means a rebuild.

## Step 1: fork and build (this round)

**Repo**
- A new, independent git repo, standalone.
- The user creates the GitHub remote and gives me the URL. Commits use the identity `AInvest`.
- Licence: GPL v2+, with every upstream notice kept (`COPYING.TXT`, `LICENSE.TXT`, `THIRDPARTY-LICENSE-*`).
- `docs/FORK.md` records the source URLs, versions and sha256 of both archives.

```
sweethome3djs-ts/
├── sh3d/            # forked Java core: SweetHome3D-7.5 src/ (what JSweet reads) + the libtest jars the build needs
├── sh3djs/          # forked SweetHome3DJS-7.5.2: src/, lib/, tools/JSweet, build.xml (JSP mode removed)
│   └── lib/generated/   # transpiled output, committed; bin/check-build guards it
├── dev/             # localhost-only harness: upstream index.html + the 3 upstream PHP scripts, data dir in /tmp-style run dir
├── bin/             # build, check-build, dev-serve
├── tests/e2e/       # Playwright smoke test
└── docs/            # FORK.md, INSTALL.md (build prerequisites), FEATURES.md, FEASIBILITY.md
```

**Build**
- `build.xml` paths `../SweetHome3D` become `../sh3d`. The import is cut down to what `applicationLibraries` and
  `applicationPhpBuild` read.
- `bin/build`: a pinned Apache Ant tarball (sha256-checked, unpacked into an untracked `.tools/`), with JDK 21, produces
  `lib/generated/*`, then concatenation and minification. My calls:
  - esbuild replaces the yuicompressor download.
  - If JSweet fails on JDK 21 or Node 24, fall back to a pinned JDK 17 or Node LTS tarball in `.tools/`, and record it in
    `INSTALL.md`.
- `bin/check-build` fails when the committed output is not the build of the current sources.

**Local run**
- `bin/dev-serve` runs `php -S 127.0.0.1:<port>` on `dev/`, binding only to localhost, with the data dir outside the repo.
- `dev/` holds upstream's PHP scripts unchanged and a banner comment: never deploy.

**Verification**
- `bin/check-build` passes, and `node --check` passes on the built files.
- Playwright smoke (pinned 1.63.0, the installed Chromium 1243):
  1. open the editor;
  2. draw walls and a room;
  3. add and resize furniture, and change a texture;
  4. the 3D view renders;
  5. Save, reload and Open give back the same home;
  6. Save as, then the list shows both;
  7. delete;
  8. export or download.
- Manual: the user opens a saved `.sh3x` in desktop Sweet Home 3D 7.5 (import and export check).
- The results go into `FEATURES.md` (what works and the limits, including the default catalogue's mixed model licences).

## Step 2: security and logins study (next round, a design doc only)
The doc `docs/superpowers/specs/2026-12-12-editor-conversion-design.md` answers: how the editor is secured and put behind a host
application's logins (the host backend is built privately, outside this repository), how its page code is typed under strict
rules, and which vendored libraries are replaced. The study ends in a design doc and changes no code.

## Step 3: a custom interface (after the demo)
`FEASIBILITY.md` from Step 1 lists where each kind of change lives (JS panels vs Java controllers, and the cost of a rebuild),
plus questions for the demo. A catalogue of the user's own models and a workflow adapted to them are designed then.

## Open items for the user
- The GitHub remote for the new repo.
