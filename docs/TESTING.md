# Unit tests of the core

The core (`sh3djs/src/core/`, TypeScript converted once from Java) is covered by node:test suites in `tests/unit/core/`, so that
it can be refactored with a safety net. This page: running them, adding a suite, the coverage record, and the rules.

## Running

    npm ci          # once
    npm test        # compiles the core with source maps, runs every tests/unit/**/*.test.mjs under c8, then checks the record

`npm test` sets `TZ=UTC` and `LANG=LC_ALL=C.UTF-8` for the whole run (the tests are deterministic: no network, no real clock). It
runs `npm run test:suites` (`bin/lib/run-suites.mjs`: the harness compile, then two `node --test` runs at once, below, which also write the
titles of the passed tests, merged into `.coverage/test-names.json`), then `node bin/lib/coverage-record.mjs --check`, then the record check of the signature audit
(`node bin/lib/java-signatures.mjs --check-record`, below).

**Two runs, because V8's coverage is slow.** Collecting coverage slows a test that parses Java or spawns the tools several times over (`java-signatures.test.mjs`
took 87 s under c8 and 15 s without), and `.c8rc.json` measures only the compiled logic project. So `run-suites.mjs` runs the *tool suites*, the
`tests/unit/*.test.mjs` directly in `tests/unit/` (the gate tools of `bin/lib/` on scratch trees: none runs the compiled core), without c8, and every suite in a folder
(`core/`, `page/`, `support/`: they run the compiled core) under c8. A suite that comes to run the compiled core goes in a folder: if it stayed in `tests/unit/`
its coverage would be missing and the record check would name the file (`run-suites.test.mjs` also checks that no tool suite imports the loaders). The record is exact, and
V8 elides a block counted as often as the function holding it, so **what the record counts depends on which test file (process) runs which test**: moving or
splitting a test file can move a file's branch total by one (the uncovered counts stay) and needs `bin/check-build --write-record` in the same commit (`--allow-drop` when a
covered count falls with its total).

**Slow suites are cut into shards**, test files that run on several cores: the 93-model catalogue tests (`ModelCorpusCatalogue<n>`, `OBJLoaderCatalogue<n>`, four each:
`tests/unit/support/catalogue-shards.mjs`), the per-model ModelManager tests (`ModelManagerModels<n>`, three: `modelmanager-shards.mjs`) and the two long GeometryInfo3D normal tests
(`NormalGeneration<n>`, four: `normal-generation.mjs`). The shards run the same cases against the same fixtures as the one test did (each takes the models, meshes or fans whose
position leaves its number when divided by the shard count; the generators run through all of them, so every case sees the same random numbers), and the guard test of the
whole suite (`ModelCorpus.test.mjs`, `OBJLoader.test.mjs`, `ModelManager.test.mjs`, `NormalGeneration.test.mjs`) fails when a shard file is missing. A timing assertion in a unit test counts CPU time
(`process.cpuUsage()`), not the wall clock: the suites share the cores.
c8 12.0.0 (exact pin) writes the text table, `.coverage/coverage-summary.json` and `.coverage/coverage-final.json` (the per-item report the
set-aside checker reads; all git-ignored; `npm run test:suites` deletes `.coverage/` first, so the record check can only read this run's reports); the core compiled for the tests
is in `.test-build/` (git-ignored). `bin/check-build` runs the suites, and the record checks `npm test` ends with, on its copy of the tracked files too, once (below).

The harness is `tests/unit/support/core.mjs`: `loadCore()` returns a fresh global object of the page (a vm context) with the page's
pre-core scripts of `page/index.html` loaded in its order, then the core. `plain()` and `pageArray()` move arrays between the test's
realm and the page's; `pageObject(page, entries)` makes an Object of the page's realm (what a Java Map is in the JS edition: the core's
dispatchers test `instanceof Object` of the page's realm) and `pageError(page, message?)` an Error of that realm (its `.constructor` is the
page's Error, for `instanceof`). `loadCore({ application: ['UserPreferences.js'] })` also runs, after the core, the named hand-written sources
that `sweethome3d.min.js` appends to it (`APPLICATION_SOURCES` of `bin/lib/build-dist.mjs`, read from there), in their page order: for a
core class that needs one, such as a controller, whose preferences must be a `UserPreferences`. c8 does not measure them. Browser APIs are stubbed minimally in `tests/unit/support/browser-stubs.mjs`; a test that needs a stub names it (`loadCore({ stubs: [...] })`). `loadCore({ prepare })` runs `prepare(context)` on the new global object before any script of the page: `tests/unit/core/runtime-floor.test.mjs` removes a built-in there, as an older browser lacks it (`docs/TYPING.md`, "Known limits of the declarations").
`npm test` runs with `TZ=UTC`; a test of code that must not depend on the browser's time zone (ruling U-2: camera time) is declared with
`testInZones(name, page, body)` of `tests/unit/support/process-zone.mjs`, which runs it once per zone of `PROCESS_ZONES` (`UTC`, then
`Pacific/Kiritimati`, UTC+14), checks that the page sees each zone and restores the previous one.
`.c8rc.json` includes only `.test-build/SweetHome3D.js`: c8 then reports every `.ts` file of its source map. Do not switch it to
including the `.ts` files with `--exclude-after-remap`: c8 12.0.0 then reports every file at 100 % (a bug).

Controller tests take their doubles from `tests/unit/support/controller-doubles.mjs` (its header lists them): real core classes everywhere,
and doubles only for what the application provides (a `UserPreferences` subclass answering localized strings with their keys, a
recording view factory, recording views, a content manager, an undo-edit recorder), and the `trace(controller, environment, names)` helper (the property changes of a
controller and of its home environment in firing order; its test is `controller-doubles.test.mjs`). A view the controller picks an overload by
(`instanceof` of an interface) carries the `__interfaces` mark, as JSweet marks implementations.

## Adding a suite

Create `tests/unit/core/<folder>/<Class>.test.mjs` (the folder of the class under `sh3djs/src/core/`), `import test from 'node:test'`,
`assert from 'node:assert/strict'`, and `loadCore` from `../../support/core.mjs`. Then run `npm run coverage:record` and commit the
suite and the changed record together. No retries, skips, sleeps or `any`.

The bridges (`sh3djs/src/bridges/*.ts`, the project `sh3djs/tsconfig.bridges.json`, compiled as `core.min.js`, the first script of the page: page-code wave, plan 3) are loaded by `loadCore()` before everything else; their suites stay in `tests/unit/core/` under the Java class they pin (`Float.test.mjs` tests `Floats`, `Integer.test.mjs` `Ints`, `JavaString.test.mjs` `Strings`; ruling P3-F), and call the bridges by their plain names. `bin/lib/bridge-names.mjs` (`npm run names:bridges`) counts any old Java-style name still used as code.

A converted page file that holds logic (page-code wave: `sh3djs/src/<File>.ts`, listed in `sh3djs/tsconfig.logic.json` after the core) is compiled with
the core, so `loadCore()` has it with no `application` option; its suite is `tests/unit/page/<File>.test.mjs` and its fixtures are in
`tests/unit/fixtures/page/`. The coverage record, the strict list and the other gates see it (`projectFiles` of `bin/lib/core-files.mjs`, which reads the table of projects).

The other compiled projects of the page (page-code wave, plan 3b: `zip`, `recorder`, `graphics2d` and `view`; plan 3c: `triangulator`, tested by `tests/unit/page/Triangulator.test.mjs` against the Java3D oracle below, on the compiled project and on the built `triangulator.min.js`, each its own `sh3djs/tsconfig.<project>.json`
and script, `PROJECTS` in `bin/lib/core-files.mjs`) are loaded by `loadCore()` and `loadWorker()` in the order the page loads them; their suites are
`tests/unit/page/<File>.test.mjs`. Their expected values come from the references of ruling P3b-E (`docs/REFACTOR.md`), cited in each test's header: the Java at bb90e71
or OpenJDK 21 where a Java original or a JDK class exists (`ResourceAction`, `TextureManager`, `CoreTools.format`, the URL contents, `AbstractAction`), else the base's JavaScript
(`9915b72`, `9114070`, cited `JS:<line>`; `Graphics2D`, the local contents, `OperatingSystem`, `ZIPTools`). The browser is played by the harness's stubs
(`asyncXMLHttpRequest`, `navigator`, `document`, the canvas, `Image`, Blob and IndexedDB in `tests/unit/support/browser-stubs.mjs`); a stub is only as good as its
fidelity, so each has a case in `tests/unit/support/stub-fidelity-cases.cjs` that `stub-fidelity.test.mjs` runs against the stub and `tests/e2e/stub-fidelity.spec.ts` runs
in Chromium, both against one expected result.

## Expected values

An expected value comes from the Java the core was converted from, at commit bb90e71 (`git show
bb90e71:sh3d/src/com/eteks/sweethome3d/model/Wall.java`), or from upstream's JUnit tests, and the test cites file and line. It is never
only what today's TypeScript returns: a test that copies the output of the code proves nothing about the conversion. The exception is
the methods upstream replaced on purpose in its JS edition (`@Replace`): they are tested as written, citing the adapter
(`git show bb90e71:sh3djs/tools/JSweet/src/com/eteks/sweethome3d/jsweet/SweetHome3DJSweetAdapter.java`). A defect a test proves is fixed
minimally and gets a line in `docs/FORK.md`, "Defects fixed after the conversion".

**Citations.** A test cites the Java it reads with one prefix per Java file, declared in the file's header comment (`TR:<line>` for
`Transformation.java`; never `TS:`, which reads as TypeScript), and never two prefixes for one file (the one exception: five titles of
`TextStyle.test.mjs` keep an older `TS:`, as titles are what the signature audit's record names). A value of the JDK itself
(`java.lang.String.hashCode`, `java.util.Arrays.deepHashCode`, an exception's class and message) has no line to cite: the test names
the JDK API and its documented behaviour, and, when the value was checked by running the bb90e71 Java, says "printed by OpenJDK 21"
(Ruling L: running the Java is a confirmation aid only; no test or gate needs a JDK).

### The Java3D oracle (the `Triangulator`, plan 3c)

`sh3djs/src/triangulator/Triangulator.ts` is upstream's JavaScript port (TypeScript since plan 3c, Task 4) of Java3D's `com.sun.j3d.utils.geometry.Triangulator`, which is not part of the bb90e71
sources. Its expected values are Java3D 1.6.2's own answers: `j3dcore.jar`, `j3dutils.jar` and `vecmath.jar` (sha256
`ab5f27b9...`, `118bab7c...`, `c5926f33...`, in full in the `#` lines of `tests/unit/fixtures/page/triangulator/java-output.txt`), run headless by OpenJDK 21
(`java -Djava.awt.headless=true -cp j3dcore.jar:j3dutils.jar:vecmath.jar Probe.java inputs.txt java-full.txt`). The jars are never committed or
shipped (git-ignored, outside the tree); the program is the fixture's `#` lines, so `sed -n 's/^# \{0,1\}//p' java-output.txt > Probe.java` rebuilds it, and
`node tests/unit/support/triangulator-corpus.mjs inputs <file>` writes the corpus it reads. Where its bytecode explains a value it is read with
`java -m jdk.jdeps/com.sun.tools.javap.Main -c -p -cp j3dutils.jar com.sun.j3d.utils.geometry.<class>` and cited as `j3dutils.jar <class>.<method>`; in the sources and tests the form is `J3U:<class>.<method>` (a class of `vecmath.jar`, as `Matrix4f.transform`, is named with its jar).
The fixture keeps Java3D's full answer for every hand and real case and a 16-digit sha256 for each random one (whose inputs a seeded generator
rebuilds, with only `+ - * /`: no `Math.sin`), plus the CRC32 of the floats it read; a case where the JavaScript differs is in `js-divergences.txt`
until a numbered defect fixes it.

### The Java3D scene oracle (the 3D builders, plan 5)

The page-code wave's plan 5 checks the 3D scene graph, the model loaders and the builders against Java's own: the bb90e71 classes (`Wall3D`, `Object3DBranch`, ...) build a Java3D 1.6.2 scene graph, which a Java program prints
in the one text format of `tests/unit/support/scene-dump.mjs` (its header describes it); the same module prints the page's `scene3d` graph. The program is the `#` lines of `tests/unit/fixtures/page/scene3d/java-output.txt`, its inputs
`tests/unit/fixtures/page/scene3d/scene-cases.txt`; its header names the jars (the folder `.superpowers/oracles/java3d-1.6.2/`, as above), the bb90e71 sources to compile, the two sets of stub classes and the steps. Java3D's
scene graph starts headless only with the no-op pipeline: `java -Dj3d.rend=noop -Djava.awt.headless=true ...`. `node tests/unit/support/scene-cases.mjs js` prints the page's dump of the same cases. The pixels of the 3D view are compared by
`tests/e2e/scene-pixels.spec.ts` with the PNGs of `tests/e2e/fixtures/scene-pixels/` (rewritten, at the base only, with `RENDER_UPDATE_SCENE_PIXELS=1`); the models' loading is compared by `tests/unit/page/ModelCorpus.test.mjs` with the
snapshots of `tests/unit/fixtures/page/models/` (a snapshot of the base, not an oracle). `tests/e2e/scene-repaint.spec.ts` holds the other half of the pixels: it sets the camera once, edits a wall, a room and a level and undoes each, and compares the picture with a forced repaint (defect 838: the pixel spec sets the camera before each picture, which repaints and hides a view that asks for no frame). `tests/e2e/back-faces.spec.ts` compares the pictures of COLLADA boxes it writes itself with one another (defects 839 and 843). The decisions are in `docs/REFACTOR.md`, "The page-code wave, plan 5" (P5-T1-2 to P5-T1-6).

The light builders (Task 6: `Polyline3D`, `Label3D`, `DimensionLine3D`, `Ground3D`, with `Object3DBranch`) are staged cases of the same file (`id kind token... -- token...`, one scene printed per stage, `<id>.<stage>`; the header of `scene-cases.txt` lists the keys). `tests/unit/support/builder-cases.mjs` runs a case on the page and `builder-compare.mjs` compares it with Java's (the label's placement instead of its font-dependent transform, quads as corners, a tolerance of 1e-4 on placements); `builder-oracle.mjs` is what the five `tests/unit/page/*3D*.test.mjs` and `Object3DBranch.test.mjs` files share. Rulings P5-T6-1 to P5-T6-5 in `docs/REFACTOR.md` list the differences kept.

`ModelManager` (Task 5) has its own Java program in the `#` lines of `tests/unit/fixtures/page/models/modelmanager-java-output.txt`: it loads 100 models (the 93 of the catalogue and the 7 corpus folders Java loads; `tests/unit/support/modelmanager-cases.mjs` lists them and writes the archives) through Java's `ModelManager` and prints 28 values each, compared by `tests/unit/page/ModelManager.test.mjs`. The header of the fixture gives the steps; the program is run in the same scratch folder as the scene oracle's (its `tool/`, `stubs/` and `src/`), with `-Dj3d.rend=noop`.

**Running the scene oracle again.** The expected values are never rebuilt by a gate: they are re-made only when a case is added, and a re-run must print the committed fixture byte for byte. From the repository root, in a scratch folder
outside it, follow the steps in the header of `tests/unit/fixtures/page/scene3d/java-output.txt` (the `#` lines; `node tests/unit/support/scene-cases.mjs program <fixture>` prints the Java program back): write the `Compile`
launcher and compile it, unpack the stub classes of `stubs.txt` (they are text, because the gate refuses a tracked `.java`) and `git archive bb90e71 sh3d/src`, compile the seven builders and `SceneDump` against the three Java3D
1.6.2 jars (their sha256 are in the header; the folder is git-ignored), write the pieces' model archives with `node tests/unit/support/piece-cases.mjs models <dir>`, run `SceneDump` with
`-Dj3d.rend=noop -Djava.awt.headless=true` on `scene-cases.txt`, and write the fixture with `node tests/unit/support/scene-cases.mjs fixture <SceneDump.java> <java-full.txt> <out>`. `ModelManager`'s program
(`modelmanager-java-output.txt`) and the loaders' (`obj-java-output.txt`, `3ds-dae-java-output.txt`) are re-run the same way from their own headers. A new kind of case is added to `scene-cases.txt`, to `build` in the Java program and
to `buildScene` in `scene-cases.mjs`.

**The comparison's masks.** `builder-compare.mjs` compares one case stage at a time and `builder-oracle.mjs` (`optionsOf`) gives each stage only the masks it needs, by name; `needlessMasks` (run by `SceneDump.test.mjs`) takes each off in turn and fails
for one that is not needed, so a mask cannot outlive its reason. By stage (351 stages): nothing is masked for the polylines, labels and ground but their kind's own rules (a label's placement instead of its font-dependent transform, the ground's quad
read as corners, the polyline stage `pl2.0` whose curved join is Pisces's stroke and not Marlin's: a tolerance on its geometry); the dimension lines ignore the text's height in all stages but `dm1.7`; the rooms flatten Java's groups
(Java wraps each part of a room in a `Group`); smoothed surfaces (23 stages: sloped or curved walls and rooms) compare their normals within an angle (carry item 99); 7 wall stages compare normals to the fifth decimal (floats), 5 ignore slivers
(triangles with no area on one side) and 2 room stages (`rm17.3`, `rm17.4`) the ceiling's heights to the third decimal; the pieces have three exemptions by stage (a window pane's specular colour, a textured material's ambient colour and the back-face flip of
`pc4.6`, by shape). An attribute one side leaves unset is compared as Java3D's default in every stage. The COLLADA cases are compared with their normals but for five (`DAELoader.test.mjs`). The reasons are P5-T6-1 to P5-T6-8, P5-T7-1 to P5-T7-9,
P5-T8-5, P5-T8-6 and P5-T9-7 in `docs/REFACTOR.md`.

**The pixel e2e (`tests/e2e/scene-pixels.spec.ts`).** Nine canvas images (400 x 300, a viewport of 700 x 632) of three homes in the editor's own 3D view, compared byte for byte with `tests/e2e/fixtures/scene-pixels/*.png`, which were drawn at the base of
plan 5 and rewritten only for a numbered defect (`RENDER_UPDATE_SCENE_PIXELS=1`, three images once, by 1 pixel each, defect 782). Before a picture it waits for every model and texture to load (a callback, no timer), then two animation frames, and it sets
the camera to a fixed value, which repaints. A mismatch writes the actual image and a diff beside the run's results.

**The repaint e2e (`tests/e2e/scene-repaint.spec.ts`), and why it never moves the camera.** It edits a wall, a room and a level as the user does (the plan's mouse, the wall and level controllers), each followed by its undo, in the visitor and the aerial view, and compares
the picture the view then holds with the one a forced repaint gives; every edit must also change the picture. The camera is set once, before the first edit, and never again, and nothing is selected or moved between pictures: a camera move or a selection asks for a frame
itself, and the pixel spec's habit of setting the camera before each picture is exactly what hid defect 838, a view that kept its old picture after an edit that changes only a geometry. The aerial view is not centred on the selection either, for the same reason (a change of the
bounds would move its camera). `tests/e2e/back-faces.spec.ts` compares COLLADA boxes it writes itself with one another, with no reference image (defects 839 and 843).

### The OpenJDK 21 harness (not committed)

The values "printed by OpenJDK 21" and the float witness searches (defects 91-104 of plan 3, 110 on of plan 4, ruling PR-5) come from a
scratch harness, rebuilt when needed and never committed (no gate needs it). OpenJDK 21 is installed, without `javac` on the path, so
the sources are compiled through `javax.tools`:

1. In a scratch directory: `git archive bb90e71 sh3d/src | tar -x -C src`, and a launcher `tool/Compile.java` whose `main` is
   `System.exit(ToolProvider.getSystemJavaCompiler().run(null, null, null, args))`, compiled by `java Compile.java -d tool Compile.java`
   (the source launcher).
2. The classes a search needs: `java -cp tool Compile -nowarn -proc:none -encoding ISO-8859-1 -d out -sourcepath src/sh3d/src
   src/sh3d/src/com/eteks/sweethome3d/model/Wall.java ...` (`-sourcepath` brings their dependencies; the sources are Latin-1).
3. A probe, `java -cp tool Compile -nowarn -d probe -cp out Probe.java`, run with `java -cp out:probe Probe`: it builds the model
   objects in Java and prints the answers, or, for a sweep, one line per input with the inputs as `Float.floatToRawIntBits` integers
   (exact, no decimal round trip) and Java's answers.
4. A Node script reads those lines, decodes the floats (`DataView.setInt32` then `getFloat32`), builds the same objects through
   `loadCore()` of `tests/unit/support/core.mjs` (compile the core first: `node tests/unit/support/core.mjs`), and counts the inputs
   whose answers differ. Variants of a partial fix are measured by overriding methods of the loaded core in that script only (a test
   never patches the core).

A sweep picks its inputs near the decision edge (a point whose float margin square ends within a few floats of the shape, a length
that changes a float), at least 20 000 per site (ruling P4-E). A test cites a witness as "printed by OpenJDK 21" with the Java values
as `Float.toString` prints them, read back in the test with `Math.fround`; a search without a witness is cited in `docs/FORK.md`,
"Findings left unfixed", with its size.

A probe that needs only the JDK (no class of bb90e71) skips steps 1-2: OpenJDK 21's source launcher compiles and runs one file,
`java Probe.java` (any file name). The only probes kept are those that print a committed fixture, and they are kept inside it, as its
`#` lines (`bin/check-build` refuses a tracked `.java` file outside `tests/unit/upstream-junit/`): `tests/unit/fixtures/float/`
holds `float-to-string.txt` (3000 floats: bits and `Float.toString`) and `float-parse.txt` (784 texts: what `Float.parseFloat` gives,
bits or exception), read by `tests/unit/core/Float.test.mjs` (the io wave, ruling P5-C), `double-parse.txt` (the audit pass, Task 5 fix wave, ruling AP-T5-5: 809 texts, what `Double.parseDouble` gives), read by `tests/unit/core/Double.test.mjs`, and `equals.txt` (the audit pass, Task 5 fix wave, ruling AP-T5-2: what `Float.equals`, `Double.equals` and `Objects.equals` give
for 100 float pairs, 121 double pairs and 49 pairs of nulls, strings, booleans and integers, and what an `equals` that denies itself does), read by `Float.test.mjs` and `Objects.test.mjs`. The page-code wave's plan 3 added `arraycopy/` (`Arrays.test.mjs`), `locale/` (`Locale.test.mjs`), `uuid/` (`UUID.test.mjs`) and `keystroke/` (`KeyStroke.test.mjs`), then `float/to-string.txt` (Task 4, item 25: 20 000 floats, bits and `Float.toString`, read by `Float.test.mjs` through the page and through the exact arithmetic alone) and `math/signum.txt` (24 doubles and `Math.signum` of each, read by `Math.test.mjs` against `Math.sign`). Task 6 added `decimal-format/java-output.txt` (15 800 rows: what `java.text.DecimalFormat` prints for each pattern the page builds, with grouping off and on, `NumberFormat.getIntegerInstance`, in the locales en, fr, de and the root locale, over 263 doubles, read by `DecimalFormat.test.mjs`). Each program's inputs are fixed (listed, or
from a seeded `java.util.Random`), so a fixture is regenerated, never edited by hand, in the same bytes:

    cd tests/unit/fixtures/float && f=float-parse                      # or float-to-string
    sed -n 's/^# \{0,1\}//p' $f.txt > /tmp/$f.java                      # the program, from the "#" lines
    (sed -n '/^#/p' $f.txt; java /tmp/$f.java) > $f.new && mv $f.new $f.txt

`tests/unit/fixtures/home-xml-handler/java-output.txt` (the io wave, Task 4) is printed by a probe that needs the sources of bb90e71
(`HomeXMLHandler.java` and what it reads, compiled with the probe in one step 2): what OpenJDK 21 gives reading each text of
`cases.txt` beside it, read by `tests/unit/core/io/HomeXMLHandler.test.mjs`, which compares every line, in order. Its `#` lines are the
program and the commands that regenerate it.
`tests/unit/fixtures/photo-aspect-ratio/java-output.txt` (the viewcontroller wave, plan 1, Task 3: defects 291, 292, 294 and 300) is printed by a
probe that needs only `AspectRatio.java` of bb90e71 (it reads nothing else; its `#` lines are the program and the commands that
regenerate it): `Math.round(float)` of the quotient and the product the photo and video controllers compute, for every `AspectRatio`
with a value and the sizes 1 to 5000, and for the float ratios of a 3D view, the saturating ones included. It is read by
`tests/unit/support/photo-ratio-fixture.mjs` (`ratios`, `views`, `floatOfBits`) for `AbstractPhotoController.test.mjs` and
`VideoController.test.mjs`. The differential run that found most of the task's defects (a scenario file played on the bb90e71
controllers through reflection and on the core, the traces compared line by line) was a scratch tool and is not kept.
`tests/unit/fixtures/compass/sun-java-output.txt` (the lighting plan, Task 1: defect 849) is printed by a probe of `Compass.java` of bb90e71 (steps 1-2, `-sourcepath`) with a copy of `AbstractPhotoRenderer.getSunDirection`: the Sun's elevation, azimuth and direction as `Float.floatToRawIntBits` for 11 places and 2648 times (DST change days from `ZoneRules.nextTransition`), then on every line the corrected elevation and azimuth (a copy of `updateSunLocation` reading the date's own `ZONE_OFFSET` and `DST_OFFSET` in fractional hours) and Java's raw offset, `DST_OFFSET` and real offset; read by `tests/unit/core/model/CompassSun.test.mjs` and `tests/unit/page/Astronomy.test.mjs` for the places, zones and times only (since 2026-12-24 the port's sun is NOAA's, not Java's: the expected values are `sun-noaa-cases.json`, the 18 reference cases, and `sun-noaa-grid.json`, 1 728 cases, from an independent NOAA implementation, with `tests/unit/support/noaa-sun.mjs` as its JavaScript twin; `CompassSunNoaa.test.mjs`, tolerance 0.05 degrees); its `#` lines are the program and the commands that regenerate it.
`tests/unit/fixtures/home-furniture-group/java-output.txt` (the io wave, Task 5) is printed the same way by a probe of the package
`com.eteks.sweethome3d.model` run against the classes of bb90e71 (steps 1-2): the floats `HomeFurnitureGroup` stores, read by
`tests/unit/core/model/HomeFurnitureGroup.test.mjs`.
`tests/unit/fixtures/wizard/java-output.txt` (the viewcontroller wave, plan 1, Task 4: defects 303-310) is printed by a probe that needs the
sources of bb90e71 (the three wizard controllers and what they read, compiled with `-g` and a stub `com.apple.eio.FileManager`): the traces
of scenarios played on `BackgroundImageWizardController`, `ImportedTextureWizardController` and `ImportedFurnitureWizardController`, one per
`@ <name>` section, which their tests play on the core through `tests/unit/support/wizard-trace.mjs` and compare line by line. Its `#` lines
are the program and the commands that regenerate it. The helper's `act` prints a `TypeError` as Java's `NullPointerException` only when its
message is a null access (`isNullAccess`: the runtime's `Cannot read properties of null (...)`, or a Java message ending `is null`); any
other `TypeError` (`x is not a function`) prints as `X TypeError: ...` and fails the comparison. `withoutRuntimeNpeMessages(core, java)`
leaves a `NullPointerException`'s message out line by line, only where the core's is the runtime's own wording; a Java message the core
throws is compared whole (final review of viewcontroller plan 1, I4; `tests/unit/support/wizard-trace.test.mjs`).
`tests/unit/core/io/HomeXMLHandler.test.mjs` takes a `TypeError` for a `NullPointerException` by the same `isNullAccess`.
`tests/unit/fixtures/level-preferences-controllers/java-output.txt` (the viewcontroller wave, plan 2, Task 4: defects 355-360) is printed the same way by a probe of
`LevelController` and `UserPreferencesController` (compiled with `-g` and the stub, as the wizard fixture): setters and events, elevation moves, modify with undo and redo, the clamps under
each unit, the inches and decimal feet `LengthUnit` converts in floats ("unit conversions", read by the inch tests of both controllers as `INCH_CENTIMETERS`), `modifyUserPreferences`, nulls. Its `P` lines are the calls the controllers make on a preferences double, which the tests make with
`tests/unit/support/preferences-double.mjs` (`tracePreferences(page, t, values)`, tested by `preferences-double.test.mjs`); its `H` lines are a home's levels and selection. A `Float` setter
the probe calls twice with one value passes the same object both times (ruling V2-T4-1).
Its `M` lines (the audit pass, item 53) are the model's own events: each level's property changes, `M home <property>` and `M selection <items>`, in the order Java fires them in the five `LC modify ...` scenarios.

`tests/unit/fixtures/model-float/java-output.txt` (the audit pass, item 68 (a)) is printed by a probe of `BoxBounds`, `Transformation`, `HomeTexture`, `HomeMaterial` and `BackgroundImage` (compiled
from bb90e71 with `-g`): the hash codes of the float constructors' arguments and the float quotient of `BackgroundImage.getScale`, read by those classes' tests through `javaValues`
(`tests/unit/support/wizard-trace.mjs`: `H <int>` is a hash, `G <8 hex digits>` a float's bits). Its `#` lines are the program and the commands that regenerate it.

`tests/unit/fixtures/shape-controllers/java-output.txt` (the viewcontroller wave, plan 2, Task 5: defects 364-379) is printed the same way by a probe of `PolylineController`, `LabelController` and
`DimensionLineController` (compiled with `-g` and the stub): selections whose values differ, the setters with the `Float` objects Java passes, numbers that differ from themselves, creation,
modify with undo and redo (its `M` lines are the model's own events, in Java's order), the unboxing of null Floats, `String.trim`, the lengths typed in inches and float witnesses searched in the core. Its
printers are `tests/unit/support/shape-controller-trace.mjs` (`listenModel` prints a model object's events); `withUndoExceptions` finds the action of an exception through the events its first calls fired.

`tests/unit/fixtures/wall-controller/java-output.txt` (the viewcontroller wave, plan 2, Task 6: defects 381-387) is printed by a probe of `WallController` (compiled with `-g` and the stub) that is an interpreter:
`scenarios.txt` beside it holds the scenarios (a title and commands: walls, preferences, a selection, `new`, `call <target>.<method> <args>`, `state`, `modify`, `undo`, `redo`), the program plays each by reflection on
the bb90e71 controller, its baseboard and texture controllers and the `Wall` model and prints a section, and `tests/unit/support/wall-scenarios.mjs` (its header describes every command and value) plays the same file
on the core for `WallController.test.mjs`, which compares each section line by line. A fixture is regenerated when `scenarios.txt` changes (its `#` lines give the commands); it needs the sources of bb90e71 like the others.

`tests/unit/fixtures/room-controller/java-output.txt` (the viewcontroller wave, plan 2, Task 7: defects 388-394) is made the same way for `RoomController`: `scenarios.txt` holds the scenarios (rooms, walls, levels, preferences, a
selection, `new`, `call <target>.<method> <args>` on the controller, its wall sides baseboard controller and its texture controllers, `state`, `rooms`, `walls`, `selection`, `modify`, `undo`, `redo`), the program plays each
by reflection on the bb90e71 controller and the `Room`, `Wall` and `Level` models, and `tests/unit/support/room-scenarios.mjs` (its header describes every command and value) plays the same file on the core for
`RoomController.test.mjs`. A wall the scenario did not name (a split wall) prints as `n1`, `n2`... in the order it is first printed, so the walls a split makes are compared too.

`tests/unit/fixtures/home-controller-3d/java-output.txt` (the viewcontroller wave, plan 3, Task 4: defects 408-416) is made the same way for `HomeController3D`: `scenarios.txt` holds the scenarios (items of every kind,
levels, cameras and stored cameras, preferences, `new [plan] [null=<name>]`, `call <target>.<method> <args>` on the controller, the home, the environment, the preferences or an item, `state`, `pieces`,
`levels`), played by reflection on the bb90e71 controller, the `Home`, `Camera`, `Level` and item models and a `PlanController` subclass that prints the calls the 3D controller makes on it (`PC` lines), and
`tests/unit/support/home3d-scenarios.mjs` (its header describes every command and value) plays the same file on the core for `HomeController3D.test.mjs`. The 3D view and the plan view are doubles on both sides
(`closest <id>` and `world <px> <py> <x> <y> <z>` set what the 3D view answers; every pixel it is asked for prints as a `V` line). The float defects' witnesses were found by random scenarios played on both
programs and picked by mutation (`docs/REFACTOR.md`, V3-T4-1); those scripts were scratch and are not kept.
`tests/unit/fixtures/furniture-controller/java-output.txt` (the viewcontroller wave, plan 3, Task 5: defects 417-424) is made the same way for `FurnitureController`: `scenarios.txt` holds the scenarios (pieces of kind plain, door,
light or shelf with their levels and groups, `new [3] [null=<name>]`, `call <target>.<method> <args>` on the controller, the home or a piece, `state`, `pieces`, `undo <i>`, `redo <i>`, `listen`, `selectionlisten`,
`furniturelisten`, `alignsides`), played by reflection on a subclass of the bb90e71 controller whose movable and deletable hooks answer from sets, and `tests/unit/support/furniture-scenarios.mjs` (its header describes every command and
value) plays the same file on the core for `FurnitureController.test.mjs`. A `null` token is a null argument (the String shape of an overloaded method, which `*Property` twins share, V3-T5-F1); the private shapes of Java's overloads are called by their JS names by arity.
The float witnesses were found by random scenarios played on both programs and picked by mutation (`docs/REFACTOR.md`, V3-T5-5); those scripts were scratch and are not kept.
`tests/unit/fixtures/home-furniture-controller/java-output.txt` (Task 6: defects 425-439) is made the same way for `HomeFurnitureController`: `scenarios.txt` holds the scenarios (pieces of kind plain, door, light or shelf with catalog ids, icons, models, properties and contents, groups,
`prefs cur=<code> vat=<b> vatpct=<n>`, `register <catalog id>`, `new [cm] [null=<name>]`, `call <target>.<method> <args>` on the controller, its texture and model materials controllers, the home or a piece, `state`, `show <id>...`, `listen <id>`, `unlisten <id>`, `undo <i>`, `redo <i>`),
played by reflection on the bb90e71 controller (a reflection driver: the private shapes of the overloads are called by their Java names), and `tests/unit/support/hfc-scenarios.mjs` (its header describes every command and value) plays the same file on the core for `HomeFurnitureController.test.mjs`.
Java prints what the controller writes to `System.out`; the interpreter gives the page a console that prints it into the trace. Fix round 1 added: `tests/unit/fixtures/hash-map/key-order.txt` (2300 sequences of puts, removes and copies of a `HashMap<String, Integer>` and the order of its keys, 1600 of them on keys that make a bin a tree, for `JavaHashMapKeys.test.mjs`, the suite of the `HashMapKeys` bridge; fix rounds 1 to 3), `tests/unit/fixtures/home-object/property-names.txt` (702 lines: 500 `Label` and 200 `Home` sequences and two probes of
setProperty and clone with `getPropertyNames` and the removal of every property while iterating its key set, for `HomeObjectPropertyNames.test.mjs`: the key set is live and fail-fast), `tests/unit/fixtures/home-furniture-controller/degrees-sweeps.txt` (the sweeps of ruling V3-T6-1 and their checksums) and `divergences.txt` with `java-divergences.txt` (the three scenarios the core cannot pass, whose core lines
the controller test asserts). `tests/unit/fixtures/catalog-piece/property-names.txt` (defect 439, fix round 3) holds 600 seeded pairs of additional properties and contents given to the bb90e71 `CatalogPieceOfFurniture` and the names it lists, for `CatalogPieceOfFurniturePropertyNames.test.mjs`. The programs that print these fixtures are the `#` lines of their files and need only the JDK, or, for the two `property-names.txt`, the bb90e71 sources and the harness of this section.
`tests/unit/fixtures/currency/fraction-digits.txt` (defect 429) holds the 233 currency codes OpenJDK 21 accepts and what it throws for the probes; its `#` lines are the program (the JDK only: no sources of bb90e71).
`tests/unit/fixtures/home-controller/java-output.txt` (Task 7: defects 440-449) is made the same way for `HomeController`: `scenarios.txt` holds the scenarios (a home with levels, walls, rooms, polylines, labels, dimension lines, furniture and groups, a catalog, stored cameras; commands `new <app|prefs> [cm]`, `view`, `focus <view>`,
`select`, `clip`, `prefs ...`, `listen`, `homelisten`, `actions [all]` (the enabled state of the actions that changed), `mark`, `state`, `pieces`, `items`, `levels`, `undo`, `redo`, `ans <view method> <token>`, `hook`, `noview` and `call <c|fc|pc|c3|fcc|home|prefs|app|env|obs|top|<id>>.<method> <args>`),
played by a reflection driver on the bb90e71 `HomeController` over the real `FurnitureCatalogController`, `FurnitureController`, `PlanController`, `HomeController3D` and the other controllers it builds, with doubles for the views (a `Proxy` of each factory method's return type: the plan view holds its scale, the home view records what it is asked and enables), the content manager,
the application and its recorder (whose `exists` answers false, as the core's erased call does: V3-T7-1) and the preferences (the action tips are shown until ignored). `tests/unit/support/hc-scenarios.mjs` (its header describes every command and value) plays the same file on the core; the test compares each section line by line, apart from the two scenarios of `divergences.txt` (V3-T7-3, V3-T7-4), whose
Java lines are in `java-divergences.txt` and whose core lines the test asserts. The program prints the undo and redo names without the trailing space the vendored swingundo adds to an empty name (V3-T7-5). Random sweeps (400 states of selection, focus, clipboard, level and preferences; 1500 drops with double offsets and 1500 at a level) were scratch and are not kept.
`tests/unit/fixtures/plan-controller/java-output.txt` (viewcontroller wave, plan 4, Task 1: the gesture harness, ruling V4-C) is made the same way for `PlanController`, and is the foundation of the plan's six region tasks: `scenarios.txt` holds the scenarios, a home built by
`level`, `wall`, `room`, `poly`, `dim`, `label` and `piece` commands and a controller (`new`) driven by gestures: the verbs `press <x> <y> [clicks=<n>] [shift] [align] [dup] [magnet]`, `move`, `release`, `click`, `dblclick`, `escape` and `mode <NAME>`, and `call <target>.<method> <args>` for every other call (public, or a protected or private method of the controller found by name and number of arguments) (`zoom`, `moveSelection`, `setEditionActivated` and `updateEditableProperty e:LENGTH 120` for the typed lengths, `toggleMagnetism`, `setAlignmentActivated`, `setDuplicationActivated`, `selectAll`, `setSelectedLevel`, `startDraggedItems`), plus `listen home|plan`, `state`, `undo` and `redo`
(an `UndoManager` receives the posted edits). `tests/unit/support/plan-scenarios.mjs` (its header describes every command, value and printed line, and the fixed answers of the plan view) plays the file on the core; the Java program in the `#` lines plays it on bb90e71 by reflection (a `call` finds the method by
name and argument count and parses each token by the parameter's type), with `java.lang.reflect.Proxy` for the plan view and every view the factory makes. A later task adds a verb with one `case` in the Java program and one in the interpreter, and a scenario with its lines in `scenarios.txt`; it regenerates the fixture
(its `#` lines give the commands; the plan's `tests/unit/fixtures/plan-controller/divergences.txt` and `java-divergences.txt` hold the scenarios the core cannot pass yet, whose core lines `PlanControllerScenarios.test.mjs` asserts). Both interpreters refuse an id that is one of the harness's own names (`c`, `home`, `prefs`,
`view`, `top`, `obs`, `env`, `compass`, `n<digits>`) or already used, and the test compares the exception messages whole for the scenarios on its `exactMessages` list. The test needs `CoreTools.js` with the preferences (the tool tips are formatted by it). Both sides start from the same preferences (centimetres, magnetism on, a wall of 7.5 by 250, a floor of 12) whose tool tip patterns carry their argument (`<key>=%s`), so the formatted lengths and angles print in the `V setToolTipFeedback` lines,
and a measuring line prints as `DL(xs ys xe ye offset)`; the plan view stub answers only the methods of `PlanView`. The interpreters share `idNamer`, `valuePrinter`, `isIntegerProperty`, `listenSelection`, `postedLine` and `undoRecorder` of `tests/unit/support/scenario-common.mjs`
(plan 3's included), and `PlanControllerScenarios.test.mjs` reads the verbs each interpreter dispatches from its own `exec` switch (the two sets must be equal) and fails when one of them, or an option, flag or token of the language, is played by no scenario. `prefs` also sets `wallpattern=<name>` and `roomfloorcolor=<hex>` (null until a scenario sets them). A tool tip is compared at the length unit's display precision (`126 cm`): to pin a float behind it to the bit, a scenario also prints the item it came from (`state`).
Task 3 (the second region, `PlanController.java:2440-4604`) added to the language: pieces of kind `shelf` (`shelves=`, `boxes=`) and the options `drop=`, `pitch=`, `mirrored=`, a door's `wallthickness=`, `walldistance=` and `deformable=`, the verb `sizeinplan <b>`, the tokens `fa:`/`fa2:` (float arrays), `da:`/`da2:` (doubles that Java's call converts to floats), `bg:<name>` (a background image) and `\u<hex>` in a text, calls of static methods (`computeIntersection`), the `R` line of a dimension line or a wall that a call returns and the home does not hold (`DL(...)`, `Wall(...)`), and the `P` line's `plan=` and `bound=true`. The floats the region's scenarios pin were found by random scenarios (walls, doors, shelves, rooms with doors, levels, the floats and doubles around each hit-test margin) played on both programs and picked by mutation: each `Math.fround(` of the region's methods replaced, one at a time, by a plain parenthesis, and the bridges by the idiom they replace; the generators and the mutation scripts were scratch and are not kept.
Task 4 (the third region, `PlanController.java:4605-8641`) added to the language: pieces of kind `light` (`power=<f>`), the tokens `ia:<n>,...` (an int array), `area:<x>,<y>;...` (a `java.awt.geom.Area`) and `list:<ids>` for a parameter that is an array of items (`Room []`, `Polyline []`), and the Java program's method lookup tells overloads apart by the kind of token (`area:` and `fa2:`). The searches of the region (the hit tests, the room point, the camera and the compass) are kept as programs in `tests/unit/fixtures/plan-controller/witness-search-task4.txt` (not read by any test), the per-step ledger of the region's float steps in `float-steps.txt`, and the gestures of the region's edits whose state classes differed from Java were asserted divergences until Task 7 fixed the last of them (`core-state-gestures.txt` and the test's `STATE_DIFFERENCES` are gone; `divergences.txt` keeps the page-code ones). Task 7 added the call target `state` (the controller's current state object: Java reflects its private field `state`, JS reads `c.state`) and prints a Polyline enumeration by name; its searches are `witness-search-task7.txt`.
Task 6 (the fifth region, `PlanController.java:10333-12692`) added to the language: `piece ... deformable=false` for a plain piece (it is deformable at first), the token `d:<n>` (a `java.lang.Double` where the parameter is an `Object`, as `updateEditableProperty`'s value), `prefs missing=<keys>` and `prefs empty=<keys>` (the localized strings of those keys are unknown or empty, on both interpreters: the optional parts of the wall tool tips) and the verb `wait <ms>` (Java's `Thread.sleep`; the JS interpreter freezes the page realm's `Date.now` during a scenario and only `wait` advances it, so that the "less than 300 ms since the last wall" branches of the drawing states play the same on both). The floats the region's scenarios pin were found by random gestures (`fuzz6.mjs`) and, for the steps whose only observer is the text of a tool tip, by directed generators (`gentie.mjs` to `gentie13.mjs`: the double and the float value format differently; their programs and the searches are the `#` lines of `tests/unit/fixtures/plan-controller/witness-search-task6.txt`), picked by the differential search `wsearch.mjs` (each `Math.fround(` of a defect's diff removed, one at a time, in the page realm: the scenarios whose output then differs from the core's are the step's witnesses) and checked against OpenJDK 21 with and without Java's float length unit (item 61).

`tests/unit/fixtures/libm/sweep.txt` (Task 1, ruling V4-E, item 49) is printed by a program that needs only the JDK (its `#` lines; the commands to regenerate it are at its top, the CPU model being its one argument): for 2 849 inputs plus 800 dimension line end points and 800 wall end points, the bits `StrictMath` and `Math` give for sin, cos, tan, atan, asin, acos, sqrt, atan2, hypot and pow
and for the end-point formulas of `DimensionLineController.setDistanceToEndPoint` and `WallController.setLength` / `setDistanceToEndPoint`; `tests/unit/core/LibmSweep.test.mjs` compares V8's `Math` with them and drives the two controllers (V8 equals `StrictMath`; Java's `Math` intrinsics differ on some inputs of sin, cos and tan: the counts belong to the JVM and CPU on the `h` line and are in
`docs/REFACTOR.md`, item 49, not in the test; `-XX:+UnlockDiagnosticVMOptions -XX:-UseLibmIntrinsic` turns the intrinsics off). The geom fixtures (`tests/unit/fixtures/geom/`) are printed with `-XX:DisableIntrinsic=_dcos` only, because `Math.pow`'s intrinsic agrees with V8's where fdlibm's does not (L2-T4-6).

At the close of plan 4 (2026-12-07) `tests/unit/fixtures/plan-controller/` holds 1026 scenarios (1025 at the close; `scenarios.txt`, played against `java-output.txt`), 3 asserted divergences (`divergences.txt` and `java-divergences.txt`, all page code: items 72 and 73), the ledger `float-steps.txt` (1110 float steps of the plan controller's regions, each replaced alone by the idiom it replaced and the scenarios replayed: 860 pinned, 250 unpinned with their reasons, 67 of them "searched, no witness found: not a proof" and 2 "argued, not searched") and the kept search programs `witness-search-task4.txt` to `witness-search-task8.txt` and `witness-search-generator.txt` (not read by any test; the `#` lines give the commands). `npm test` ran 3777 tests at that close and 4030 at the close of the audit pass (2026-12-08, 62e3103: the sweep's 214, the bridges', the gate's and the red-first tests of defects 562-564 among the 253 more); `npm run e2e` 11 tests in 2 files at both.

The names in a `NullPointerException`'s message (plan 4, Task 8 review; `docs/REFACTOR.md`, "Rulings of plan 4"): without `-g`, OpenJDK
21 prints a parameter as `<parameterN>` and a local as `<localN>`; with `-g` added to step 2 it prints their source names. The core
names a parameter and a source local as `-g` prints them (defects 53, 196, 209), and a synthetic local, which javac never names (a
for-each's array or index), by the `<localN>` printed.

### The UserPreferences Java fixture

`tests/unit/fixtures/page/user-preferences/java-output.txt` (page-code wave plan 4, Task 4) holds, in its `#` lines, the program that printed it with OpenJDK 21 against `UserPreferences.java` and `DefaultUserPreferences.java` at bb90e71 (compiled as the harness above compiles, with `-Dos.name=Windows -Djava.awt.headless=true -Duser.timezone=UTC`): the supported languages, the language chosen for 26 browser languages, the defaults in six locales, 87 setter calls with the property changes they fire, and `getLocalizedString` in seven locales. `tests/unit/page/UserPreferences.test.mjs` reads it. `tests/unit/fixtures/locale/tags.txt` has a third column (language and country) for item 84.

### The default catalogues' Java fixture

`tests/unit/fixtures/page/default-catalogs/java-output.txt` holds what Java's `DefaultFurnitureCatalog` and `DefaultTexturesCatalog` (bb90e71) read, printed by OpenJDK 21: one line per piece of furniture and per texture, sorted by id, as `name=value` fields separated by tabs (floats as `Float.toString`, contents by the last segment of their URL, an array's length after a `#`). Its `#` lines are the program (`Probe.java`) and the commands that print the file again, with the harness above (the stub of `com.apple.eio.FileManager` included). Runs: `bundled` in four locales (the first prints every line, a later one only the fields that differ from the first's), `synthetic` (the root bundles shadowed by `synthetic/com/eteks/sweethome3d/io/*.properties`, which hold entries the bundled catalogue lacks and intentional trailing spaces) and `dates` (`SimpleDateFormat("yyyy-MM-dd").parse` of 36 texts). `tests/unit/page/DefaultCatalogs.test.mjs` reads the same catalogues in the page (the JSON files of `sh3djs/resources` through the `XMLHttpRequest` stub, the synthetic ones as bundles) and prints each object with `tests/unit/support/catalog-lines.mjs`, in the same format. A difference names the id and the field. Content URLs are compared by file name only: Java's are classpath URLs, the page's are the base URL plus the file name.

### The save, open and configure fixtures (page-code wave, plan 4)

- `tests/unit/fixtures/page/content-digest/java-output.txt`: the digests Java's `ContentDigestManager` (bb90e71) gives to the entries of one archive, 12 lines, printed by OpenJDK 21 with the program in its `#` lines; `tests/unit/page/ContentDigestManager.test.mjs` builds the same entries with `tests/unit/support/zip-builder.mjs` (the digests do not depend on the archive's bytes).
- `tests/unit/fixtures/page/home-recorder/*.zip`: eight archives written by the JavaScript `HomeRecorder` of the base (9966dba) with the clock frozen; `tests/unit/page/HomeRecorderArchives.test.mjs` saves the same homes at head, through the page path and the worker path, and compares them byte for byte (entry names and order, methods, levels, times, contents). `tests/unit/support/home-recorder-archives.mjs` holds the cases and how to make the archives again.
- The base classes kept as live fixtures, never edited but to follow renames: `tests/unit/fixtures/BaseRecordedUserPreferences.js` (ed99785), `tests/unit/fixtures/BaseDirectHomeRecorder.js` (711f481) and `tests/unit/fixtures/BaseModelPreviewComponent.js` (78d70cf7, `ModelPreviewComponent.js` with the class renamed `BaseModelPreviewComponent`, edited only by that rename and a header of 3 lines; `tests/unit/page/ModelPreview.test.mjs` runs every scenario on it and on the new class and compares the traces). `RecordedUserPreferences.test.mjs` runs the base class in the same page and checks that each reads what the other wrote, on localStorage, IndexedDB and a server; `DirectHomeRecorder.test.mjs` compares the two, and `DHR_BASE=1 node --test tests/unit/page/DirectHomeRecorder.test.mjs` runs its defect tests (724-736) against the base to prove each fails there.
- The recorder project's own suites: `StorageURLs.test.mjs` and `IndexedDBStore.test.mjs` (the storage module, which the worker loads: they run in the bare worker), `LocalURLContent.test.mjs` and `HomeRecorder.test.mjs` (the save, with the worker stub).
- The stubs plan 4 added to `tests/unit/support/browser-stubs.mjs`, each with a fidelity case in `tests/e2e/stub-fidelity.spec.ts` (P4-T1-2, P4-T1-3): `crypto.subtle.digest`, the IndexedDB cursor and `getAllKeys`, `Worker` from a URL, the asynchronous GET failure of `XMLHttpRequest` and the `Storage` of `localStorage`. The stubs settle in a microtask or run `onmessage` before the listeners where Chromium does not (item 98 of the carry list).
- The stub plan 6 (Task 2) added, each with its fidelity case in `tests/e2e/stub-fidelity.spec.ts` (P6-T2-6): `template`, a small DOM tree (elements, text nodes, fragments, `importNode`, a template's content in an inert document, `baseURI`) for the suites of `Templates` and `Dom` (`tests/unit/page/`), which build a template with DOM calls as the editor's code does (no HTML is parsed).

## Libraries (`sh3djs/src/core/lib/`)

The libraries that used to be vendored (JSweet conversions of Java, JavaScript ports) are rewritten as our own TypeScript, one
folder per library under `sh3djs/src/core/lib/<library>/`, one public class or interface per file in the namespace Java gives it.
Libraries wave, plan 1 (2026-12-12 to 2026-12-13) did six: `undo/` (`javax.swing.undo` and `javax.swing.event.UndoableEdit*`, which replaced `swingundo.js`), `xml/`, `zip/`, `decimal/`, `vecmath/` and `svgpath/` (docs/FORK.md, "Our own libraries"); 36 files, each at 100 % in the coverage record. `npm test` ran 4272 tests at its close; plan 2 did `geom/` and `stroke/` (below), and no vendored script is left. A library holds only the
members the core and the page code reach, nothing more (no dead code). The plan-1 libraries hold no code of the original: they are written from
the documented behaviour and checked against the reference. `geom/` and `stroke/` are ports of OpenJDK's files and keep their licence headers.

**`geom/` and `stroke/` (libraries wave plan 2, switched at Task 6, 2026-12-13).** The ports of `java.awt.geom` and `BasicStroke` with the Pisces stroker (the plain globals `Area`, `GeomPath2D`, `BasicStroke` since the page-code wave's plan 2) are
our TypeScript in `sh3djs/src/core/lib/geom/` and `lib/stroke/`, compiled with the core (`tsconfig.logic.json`) and tested through `loadCore()`;
`geom.js` and `stroke.min.js` are deleted, and with them the staging (`tsconfig.geom.json`, `geom-globals.d.ts`, `support/geom.mjs`, `loadOldGeom`).
Fixtures: `tests/unit/fixtures/geom/*.txt` (OpenJDK 21's output; their "#" lines hold the program) and `tests/unit/fixtures/stroke/strokes.txt`
(the old script's output; its header gives the command: the four files it reads are taken from commit 52deb7c with `git archive`, no worktree and no `npm ci`). Defects of the switch:
`tests/unit/core/lib/stroke.test.mjs` (593, 594) and `tests/unit/core/lib/switch-defects.test.mjs` (595 to 600). Base classes:
`tests/unit/fixtures/geom/base.txt` and `tests/unit/core/lib/geom-base.test.mjs`.

Adding a library:

1. The files go in `sh3djs/src/core/lib/<library>/`, each starting with the licence header of the existing ones, and are listed at the
   top of `sh3djs/tsconfig.logic.json` (before `types/` and the core, base classes before subclasses). They are global scripts compiled
   with the core; remove the vendored script, its `<script>` line in `page/index.html`, its entry in `bin/lib/build-dist.mjs` and its
   `SOURCES` entry in `tests/unit/support/core.mjs`, and its declaration file in `types/`.
2. Every file is on `sh3djs/strict-files.json` (sorted) from the commit that creates it, at 100 % lines, branches and functions (the
   `emitted` ES5 branches apart) in `tests/unit/core/coverage.json` (`npm run coverage:record`), with no `any` and no JSweet idiom
   (`node bin/lib/strict-check.mjs --check`). `bin/lib/java-signatures.mjs` and `npm run refactor:status` do not look at `core/lib/`:
   there is no Java source at bb90e71 to compare with.
3. The references are the library's own, not the Java of bb90e71: OpenJDK 21 (a program kept in the `#` lines of a fixture under
   `tests/unit/fixtures/<library>/`, "The OpenJDK 21 harness" above), `node:zlib`, or the code the library replaces. The test is
   `tests/unit/core/lib/<library>.test.mjs`: it plays the program's sections on the TypeScript classes and compares each with the
   fixture, citing it. For `undo/`: `tests/unit/fixtures/undo/undo.txt` and `tests/unit/core/lib/undo.test.mjs`.
4. A behaviour the library changes in the editor is listed in the commit and in the task's report, and fixed or numbered as a defect.

## Java exceptions in the core

Where the Java throws, the core throws the matching JavaScript error, in one way (settled 2026-11-25, final review of Step 1d plan 1):
- **NullPointerException** is a `TypeError`. When the value's TS type admits null, check it and throw explicitly,
  `if (x == null) { throw new TypeError('<OpenJDK 21's helpful message>'); }`; never cast a nullable value to a non-null type
  (`x as string`) to let the runtime throw by chance. A parameter whose null in Java only ends in a NullPointerException may be typed
  non-null; a JS caller passing null then gets the runtime's `TypeError`, which a test still pins.
- **IndexOutOfBoundsException and its subclasses** (`ArrayIndexOutOfBoundsException`, `StringIndexOutOfBoundsException`) are made by
  the bridge `new IndexOutOfBoundsError(message)` (`sh3djs/src/bridges/Errors.ts`): an `Error`, and an instance of the bridge as the other
  bridged exceptions are (`instanceof IndexOutOfBoundsError`), whose `__classes` lists the Java class and its superclasses, as JSweet
  wrote them: `['java.lang.Throwable', 'java.lang.IndexOutOfBoundsException', 'java.lang.Object', 'java.lang.RuntimeException',
  'java.lang.Exception']`. A subclass is the same exception with its class added after `Throwable`: `java.lang.ArrayIndexOutOfBoundsException`
  for an array, as `Objects.checkArrayIndex` (`sh3djs/src/bridges/Objects.ts`, the bounds check of a Java array access) does,
  `java.lang.StringIndexOutOfBoundsException` for a string, as the bridges `Strings.substring`, `Strings.charAt` and
  `Strings.valueOf(char[], int, int)` (`sh3djs/src/bridges/Strings.ts`, Java's string range checks, used by `ObjectProperty` and
  `XMLWriter`) and `StringBuilder.setLength` (used by `HomeXMLExporter`) do; only `__classes` tells a subclass apart. The message is
  OpenJDK's (`Index 1 out of bounds for length 1`). Never a `RangeError`.
- **IllegalArgumentError**, **IllegalStateError**, **UnsupportedOperationError**, **ParseError**, **NumberFormatError**,
  **EmptyStackError**, **ClassCastError**, **NoSuchElementError** and **ConcurrentModificationError** (the bridges of the Java exceptions of those
  names) are in `sh3djs/src/bridges/Errors.ts` (`new IllegalArgumentError(...)`), made as the IndexOutOfBoundsError bridge is (all by the one function
  `errorClass`); the harness loads the compiled bridges project (`Bridges.js`) as `core.min.js`. Each is an `Error` and an instance of the bridge, its classes in `__classes`. A test that prints a thrown exception's class
  reads `ex.__classes[1]` (`tests/unit/support/wizard-trace.mjs`), never the constructor's name. `NumberFormatException` comes from `Floats.parseFloat`,
  `Ints.parseInt`, `Longs.parseLong` and `new BigDecimal(String)` (with Java's messages; it is not an instance of the
  IllegalArgumentError bridge, although it lists it in `__classes`: a test or a helper that must treat it as one, as `HomeXMLHandler`'s `ignoreIllegalArgument` does, checks `__classes`, defect 250), `EmptyStackError` from `XMLWriter` and `HomeXMLHandler`'s stacks, `ClassCastError`
  (`ClassCastError.cannotCast(from, to)`, OpenJDK 21's message) from `HomeXMLHandler`'s cast of a camera.
- A test checks the error, never only that something was thrown: the page's own `TypeError` (`vm.runInContext('TypeError', page)`:
  the page runs in its own realm, and `page.TypeError` is undefined) or the `__classes` and the message.

## Ported upstream tests

`tests/unit/core/upstream/<UpstreamName>.test.mjs` are ports of the JUnit tests of upstream's `SweetHome3D-7.5-src.zip` that can run
against the JS core; `docs/FORK.md`, "Upstream JUnit tests", classifies all 28 files (ported or not, with the reason). The originals
of the ported files are in `tests/unit/upstream-junit/` (byte-identical, GPL notice inside, with the resource a port reads).
A port keeps upstream's GPL notice, names the Java file in its header, and has the scenarios and expected values of upstream in
upstream's order, citing the Java line of each. Rules:
- Preferences and catalogue: `tests/unit/support/test-preferences.mjs` (`javaDefaultPreferences(page)`, `javaCatalog`, `javaTexturesCatalog`):
  the values of Java's `DefaultUserPreferences` and the catalogue pieces upstream looks up (Java dimensions), each cited to the Java
  or properties file at bb90e71. Load the page with `loadCore({ application: ['UserPreferences.js'] })`.
- A Swing interaction is replaced by the controller call the Swing component's own code makes (cited: `HomePane.createActions`,
  `WizardPane`, a spinner's change listener, a table's selection listener); Swing-only assertions are left out and said so in the port's header.
- Views are the doubles of `controller-doubles.mjs`, with only the answers the controller asks (a plan view's scale and pixel length
  as `PlanComponent` gives them, a home view's enabled actions: a Swing action starts disabled).
- A scenario that fails is a defect of the core (fix it minimally, a line in `docs/FORK.md`) or a porting mistake; it is never weakened.
  Where Java's float arithmetic cannot be matched exactly by doubles, the port says so at that assertion.

`tests/unit/core/DefaultUserPreferences.test.mjs` tests the page's JS preferences (`UserPreferences.js`: `UserPreferences`,
`DefaultUserPreferences`, `RecordedUserPreferences`), which have no Java counterpart: its expectations are what the file says and what
the JSON resources hold (read by the test with `fs`). The page code reads its resources with a synchronous `XMLHttpRequest`, stores
with `localStorage` and schedules with `setTimeout`: `loadCore({ stubs: ['XMLHttpRequest', 'localStorage', 'setTimeout'] })` installs
the minimal stubs of `browser-stubs.mjs` (the XHR answers from `sh3djs/resources/` under the folder `ZIPTools.getScriptFolder()` gives
without a document, and records the URLs; the timers are recorded and never run).

## The gates of a commit

From the repo root, in this order (`npm ci` once):

    bin/build                                     # after a change in sh3djs/src, dev/ or the resources: rewrites sh3djs/dist (commit it with the sources)
    npm run audit:signatures                      # after a core edit: the signature inventory check below compares it
    bin/check-build                               # ONE OF these two lines: everything but the browser, ONE unit run, on a copy of the tracked files
    bin/check-build --write-record [--allow-drop] # OR, in a commit that changes tests, the same run writing tests/unit/core/coverage.json instead of comparing it
    npm run e2e                                   # the browser suite, four processes on ports 8320-8323

`bin/check-build` runs, on the copy: the typing ratchet, the strict list (`--check`, and `--history` against the repository), the `java.*` and bridge-name
scans, the signature inventory (`--check`), the unit suites **once**, the exact coverage record (or its write), the record check of the signature inventory (twice: with the
copy's run, then against the history of the allowlist), the build with the comparison of `sh3djs/dist`, `node --check` and the ASCII check of the bundles. Before this change a commit ran the
suites three times (`npm test`, `npm run coverage:record`, and `npm test` again inside `bin/check-build`). `npm test` stays the quick loop while working, and fails on any difference from the record.
`--write-record` only writes the record when the run passed, refuses a drop in coverage without `--allow-drop`, and copies the file into the working tree. It adds nothing to what the
gate checks: the commit then holds the record the run measured, and the checks after it read that record.

**Measured 2026-12-21** on this machine (8 cores), the whole commit cycle (`bin/build`, `bin/check-build`, `npm run e2e`): before, about 9 min 30 s (`npm test` 2 min 25 s, `npm run coverage:record` as long, `bin/build` 16 s,
`bin/check-build` 3 min 9 s, `npm run e2e` 1 min 14 s; the machine's load average was about 3); after, about 3 min 15 s (`bin/build` 16 s, `bin/check-build` 2 min 31 s, `npm run e2e` 28 s; the load average was 7 to 11, another job
was using the cores, so the "after" figures are the long side). The unit run alone: `npm test` 2 min 25 s before, 93 s after under that load.

**The Java bookkeeping stays in every commit: none of it costs 30 s.** Each check that polices the finished conversion, timed on this tree: the signature inventory
`java-signatures.mjs --check` 6 s (it reads the Java from the git history), `--check-record` 1.5 s (and again with `--git`, 1.7 s), `java-names.mjs --check --family all` 2.3 s, the
JUnit sha256 pins in `bin/check-build` under 0.1 s, the set-aside classification of the coverage record (it reads the Java shapes from the history, `RENDER_JAVA_GIT`) 1.1 s, and for comparison
`bridge-names.mjs` 4.4 s, `strict-check.mjs --check` 12 s, `--history` 0.7 s, `count-any.mjs --check` 1.5 s. If one of them ever passes 30 s it moves to a once-per-plan command, `npm run gates:plan`
(not needed today, so not added); the Java-recorded fixture tests themselves are unit tests and stay in `npm test`.

## The speed bench

The speed bench (the timing and memory comparison of the 3D drawing against a base build, as the drawing plan's Task 5 and 6 reports run it, and `bin/lib/measure-page.mjs`'s measurements) is not a
gate of a commit or of a task: it runs once at the end of a plan, or in a task that is about speed. It needs a quiet machine and several runs of each build, and is far longer than a commit's gates.

## The e2e suite

`npm run e2e` (`bin/lib/run-e2e.mjs`) runs the Playwright suite in four processes at the same time: each takes a share of the spec files (longest first, to the process with the least time so far; `SPEC_SECONDS` of the runner holds the times it shares by), and has its own `bin/dev-serve` on port 8320, 8321, 8322 or 8323 (`E2E_FIRST_PORT`, `tests/e2e/support/constants.ts`; the four are checked free before anything starts, and a server already running is never reused) and its own run directory (`/tmp/render-dev-e2e-<n>`, wiped at the start), results (`tests/e2e/.artifacts/results-<n>/`) and report (`report-<n>/`). Every spec file runs once, in one process, its tests one after the other as before; nothing is retried or skipped. Nothing is shared between the processes but the machine, so no spec needs a serial group. A home saved before the conversion is bound to the host it was saved on: the bb90e71 fixture holds `http://127.0.0.1:8295/...` URLs, so the specs that open it seed it as a design of the backend mock (`POST /__mock/designs?name=`, `support/backend.ts`) with its port written again (`support/home-fixture.ts`; the fixture file is not changed); every spec that saves seeds a design of its own and opens `/?design=<id>`, and restores the mock's data when it ends (`support/data-dir.ts`: the data is `<run dir>.backend`), and `computer-files.spec.ts` opens such a copy from the computer and points its crafted homes at its own process's origin. With arguments (`npm run e2e -- tests/e2e/smoke.spec.ts -g undo`, `--headed`) nothing is split: one `playwright test` runs on port 8320. The suite at the close of the Three.js drawing (2026-12-21): 93 tests in 14 files, about 40 s: `smoke.spec.ts` 21, `stub-fidelity.spec.ts` 22 (the browser stubs of the unit suites checked in Chromium, P3b-F), `csp-guard.spec.ts` 11, `computer-files.spec.ts` 11 and `home-files.spec.ts` 6 (the file buttons, the crafted home files, the designs with a `%` or a backslash in their names (`design-names.spec.ts`), the question Open from computer asks, an opened file's URL kept for the session so Recent textures still work, no WebGL warning when the home is replaced), `baseline.spec.ts` 3, and the 3D drawing's: `scene-pixels.spec.ts` 4 and `model-canvases.spec.ts` 2 (pictures of the 3D view, the model preview and the plan icons, compared byte for byte with `tests/e2e/fixtures/scene-pixels/` and `model-canvases/`), `scene-picking.spec.ts` 4 (20 x 15 grids of picks in the aerial and visitor views, after a resize and through glass, and real clicks), `scene-context.spec.ts` 2 (a lost and restored WebGL context gives back the picture byte for byte; picks at the border), `scene-repaint.spec.ts` 2, `pick-ground.spec.ts` 2 (defect 848), `back-faces.spec.ts` 2 and `high-dpi.spec.ts` 1 (a second context at a device pixel ratio of 2). The lighting plan (2026-12-21) takes the suite to 118 tests in 20 files, with six new spec files (`docs/TESTING.md`, "The lighting's tests"): `sky.spec.ts` 5, `lights.spec.ts` 7, `lighting-bar.spec.ts` 7, `lighting-drag.spec.ts` 1, `garden.spec.ts` 4 and `shadow-region.spec.ts` 1; the picture specs run at Low and the high-DPI one at Medium, with the place and time pinned to Madrid on 21 June at 12:00 and the ground set back to the plain colour (`support/scene-page.ts`), and the pictures changed by a ruling were recorded again, each in the commit that says why. The pictures were recorded from the base before the drawing changed (the plan's Task 1), then recorded again three times, each after a comparison area by area with the pictures before it: at the switch to Three.js (Task 4: defect 847's normals, textures no longer enlarged to a power of two, the highlights), for defect 848 (seven pictures, Task 5) and for the owner's look (Task 6: sRGB colours, tone mapping, filtering; 19 pictures, then 3 for the polylines and labels); the picks' JSON did not change after Task 4. `RENDER_UPDATE_SCENE_PIXELS=1`, `RENDER_UPDATE_SCENE_PICKING=1` and `RENDER_UPDATE_MODEL_CANVASES=1` record them again; a picture is recorded again only in a commit that says why. Mutation check of the final review: with the `webglcontextrestored` listener of `HTMLCanvas3D` removed, `scene-context.spec.ts` fails ("the restored view is the picture drawn before"). A new spec file goes in `SPEC_SECONDS` of `bin/lib/run-e2e.mjs` with its time (a file missing from the table counts 5 s; `tests/unit/run-e2e.test.mjs` fails on a name of the table that is no spec file, and checks that the shares stay within 8 s of each other). Every page runs under the dev router's Content-Security-Policy, and `attachGuards` (`tests/e2e/support/guards.ts`) fails a test on a page error, an unexpected dialog or 404, a console error or any policy violation, read from the page's listener and from the router's report collector (`/__csp-report`, `support/reports.ts`); a report left by an earlier test fails the test that finds it, and `tests/e2e/global-teardown.ts` reads the collector once more after the last test. `csp-guard.spec.ts` proves the guard sees an inline style, an inline script and a violation inside a worker, and pins the served policy and the router's 404 and 400 answers.

**The interface inventory (`docs/UI-INVENTORY.md`, 2026-12-22).** `tests/e2e/ui-*.spec.ts` (without `ui-look*` and `ui-menubar*`), 16 files and 73 tests (`ui-toolbar`, `ui-menus`, `ui-dialogs-edit` to `-6`, `ui-dialogs-home` to `-6`, `ui-wizards`, `ui-wizards-2`), prove that the controls of the editor page the inventory lists are there, with its label, its starting value and its enabled or disabled state at each step: the toolbar, the panes and the plan's level selector, the right-click menus, the dialogs (the model transformations dialog included), the pickers, the confirmations and the wizards. What is not covered (the furniture dialog's price and sales tax fields shown once a currency is chosen, column sorting and the catalogue category selector changing the list, the application menu of touch screens, "Modify openings...", what the model transformations preview draws and what its reset and view buttons do, the actions of the right-click entries that open dialogs, every drawing) is listed in the opening of the inventory. The inventory names, row by row, the test that owns each control. The tests read only what a user sees (role, label, tooltip, dialog title, the page's own `data-name` attributes, inline style the page's code sets), never a colour, a size or a position (the exceptions are `tests/e2e/ui-look.spec.ts` and `tests/e2e/ui-look-2.spec.ts`, the Weatherglass look, which read computed colours, fonts, contrast and the focus ring, and are not among the 16 inventory files); a class name or an element structure is written only in `tests/e2e/support/ui.ts`, and only one the page's code creates. A page defect found on the way is not fixed by the test: it is a row of the inventory's "Defects found". **The restyle passes these specs unedited**: a failing one means a control was lost or renamed, and it is never edited, weakened or skipped; a control the restyle adds gets its row and its test. A spec that makes the page write to the dev server's data directory puts it back with `snapshotDataDir()` (`support/data-dir.ts`) when it ends. Each new spec file is at most 20 s alone on an idle machine and is in `SPEC_SECONDS`. The Weatherglass look specs (`ui-look.spec.ts`: tokens, chrome, dialogs and fields; `ui-look-2.spec.ts`: the wizards, 5 tests; the whole e2e suite is 282 tests in 62 files) are the only ones that read a computed colour, size or contrast; they run with the others. The menu bar (Modern / Legacy menus, `docs/superpowers/specs/2026-12-23-menu-bar-design.md`) has its own specs, `ui-menubar.spec.ts`, `ui-menubar-2.spec.ts` to `ui-menubar-8.spec.ts` and `ui-menubar-10.spec.ts` to `ui-menubar-14.spec.ts` (13 files, 32 tests: the bar and the mode, the Preferences switch, the contents of the six menus, the keyboard and the roles, the labels and the listeners, and the full-height column layout: the geometry at three window sizes (`-7`), the column splitter and a resize (`-10`), the two other splitters (`-11`), Legacy and the touch layout (`-12`), the limit that keeps the bar in the window (`-13`), the keys of an open menu and its ARIA names (`-14`); not among the 16 inventory files): the whole suite runs in the Legacy mode, which `attachGuards` pins in the page's local storage (`sweethome3djs-ts.menus`) unless a spec asks for Modern (`openUi(page, { menus: 'modern' })`), so no other spec and no recorded picture sees the bar.

**The shadow lines and the sun readout (2026-12-24, `shadow-lines.spec.ts` 8 tests, 19 s, and `sun-readout.spec.ts` 6 tests, 12 s; unit: `ShadowLines.test.mjs` 25, `ShadowLinesModel.test.mjs` 18, and the shadow-lines tests added to `LocationModel`, `LightingBar` and `HomeLighting`).** The owner's formula, case by case, within 2 cm: Luxembourg, a glass 200 cm high with a 98 cm overhang at its head (summer: 100 % shaded, the line 0.57 cm over the sill; winter: 98 tan(16.96) = 29.9 cm under the head, "Winter 15 % shaded", measured 29.9); the wall turned 30 degrees off south (the profile angle 19.5 degrees, the line 34.6 cm under the head, measured 34.6); Cape Town (33.9 S, a wall facing north: summer is the December solstice, the sun 79.5 degrees high, winter 32.7, measured within 0.3 cm); and the agreement with the render: a white board in the glass's plane beside the window, the shadow edge read from the picture as `sun-overhang-box.spec.ts` reads the wall, against the line at the same instant (summer 45.2 against 44.4, winter 214.9 against 213.9: within 1.0 cm). With the switch off nothing is built (no group in the scene, the scene's children as they were), and 12 windows are computed in 11 ms on SwiftShader (the limit is 300 ms). The unit tests pin the solar noon to NOAA's within 5 s, the north-meridian crossing too (54.8 S, Sydney, 10 N in June) (`noaaSolarNoon` of `tests/unit/support/noaa-sun.mjs`: the 720 - 4 longitude - equation of time of the audit's `noaa.py`, seven places, the three dates), the sun to NOAA within 0.08 degree (refraction), the profile angle to its definition, the column search and the share in shade to shadows of known edges, and the lines to real Three.js meshes (an overhang, a window turned 30 degrees, no direct sun, the wall's opening, the outward side from the rooms). The readout (`sun-readout.spec.ts`) is NOAA's within 0.1 degree (Luxembourg 59.2 / 219.3, Cape Town 70.5 / 297.4); the buttons set the solar noons of 21 June 13:37, 20 March 12:43 and 21 December 12:34; the warning shows at 0 / 0 only. The 14 pictures the sun's accuracy moved were re-recorded with the owner's approval (2026-12-24); the switch-off check rendered the scene-pixels and high-dpi pictures in a copy of the tree and compared them byte for byte with the pictures taken before this change: all 14 identical. Fix round 1 added: a room ceiling over a terrace against the render (summer 49.1 cm, within 2 cm), the outward side from the geometry (a house with no room drawn, a terrace room, an overhang or a parapet is no wall), a parapet in front, a rod and louvres, a half-width overhang (50 % within 1 point), a tilted window, the chunked computation, the 800 x 600 location panel. Fix round 2 added: the patio of two containers 3.5 m apart and a wall 2 m across the way, at both angles of the window, with no room and with a terrace room (the fan of rays: a side is the inside only when walled in), the room with a displayed ceiling, the owner's choice of the outside saved with the home and read back after Save and Open (`sun-readout.spec.ts`), shade bands in mid-glass, the group's windows, the panel inside the 3D pane at 800 x 600. Fix round 3 added: the walls decide the outside before any ceiling (the owner hides the house's ceiling to look in, a patio room keeps its default one), the glass of the other windows stops the side rays (a container 240 cm deep with a window of 200 or 400 cm in the opposite wall, with a wing), ids with a comma, an equals sign or a space in the choice, the focus kept on the select, up to 4 bands with \"+N more\". Fix round 4 added: three windows of one model share a pooled glass material, and the switch on then off leaves its side as it was (the unit test: 1 to 3 panes sharing one material; both fail without the fix), the guessed side (flag, detail line, "?" on the labels, not for a room, a lone walled-in side or the owner's choice), the French no-break space before a colon, an empty id dropped from the property; the ceiling tie-break is gone. Fix round 5 added: the narrow 150 cm patio with no roof is flagged, a patio or walls decided by the horizontal rays (6 or 7 apart) are not, the French " ?" with a no-break space. Cost: 80 windows take 946 ms in total, in chunks of 30 ms (left as it is). Layouts the plan cannot settle (a narrow 150 cm patio, no roof drawn, a lone window in a garden wall) fall back on the back as outside: the \"Outside is\" choice settles them (the detail's note says so). The choice is not undoable (like the bar's other settings). Not done: vegetation and cut-out (leafy) meshes do not block the rays (the casters are the home's meshes, not the plants), a tilted piece (pitch or roll) has no lines, the north direction has no decimal in the compass dialog.
**The sun's accuracy (2026-12-24, `sun-overhang.spec.ts` and `sun-overhang-box.spec.ts`, 4 tests).** A 90 cm overhang at 250 cm over a south wall at Luxembourg, Medium: the shadow line the view draws on the wall at the solar noons is the analytic 66.79, 173.53 and 222.55 cm within 2 cm, with the upper level shown or hidden, as a slab or a box, with trees and bushes on, and at 15:00 on 21 June (off noon) (the shadow map's width is the house's alone: texel 0.48 cm at Medium). The light takes the apparent sun (refraction), the same elevation as the horizon gate. The floor's edge (equinox, the lit patch under a 90 and a 70 cm overhang) is the analytic 204.2 and 224.2 cm from the outer face within 1 cm (measured +0.57 and +0.30 cm), and 21 June 15:00 gives the wall line 54.6 cm within 2 cm. The reachable bound: the remaining shift of the floor's edge is the wall's shift divided by tan(elevation) (the normal bias, 0.27 cm at Medium, is 0.3 cm along the floor at 40 degrees), so under 1 cm at Medium and High; the walls read +0.6 to +0.7 cm at Medium. At High the summer wall line reads +1.1 cm: not the normal bias (a quarter of a texel gives the same), most likely the PCF kernel of 3 texels on a wall 26 degrees from the ray; the specs run at Medium. The normal bias is half a texel of the map (`HomeLighting.SUN_SHADOW_NORMAL_BIAS_TEXELS`), the sun gives no direct light under the apparent horizon, and Auto never goes below Medium. Fourteen pictures moved with the sun's position, its refraction and the half-texel normal bias (the 4 Low aerial ones, `built-aerial-medium` of `high-dpi.spec.ts` and 9 more of `scene-pixels.spec.ts`: the visitor, transparent, mirrored, lines, piece and fixture ones; the specs stop at the first mismatch, so the first run showed 5); re-recorded with `RENDER_UPDATE_SCENE_PIXELS=1` on 2026-12-24 after the owner approved the before/after pictures.

**The floor shadow (2026-12-23, `floor-shadow.spec.ts` and `floor-shadow-window.spec.ts`, 4 tests, the last one the edge of the sunlit floor against the analytic value; helpers in `tests/e2e/support/floor-shadow.ts`).** Every visible ceiling and floor slab casts the sun's shadow and the rooms, walls and pieces of a level the view hides (an upper level while a lower one is selected) are built and cast shadow-only (`ThreeMaterials.setShadowOnly`: no colour, no depth, not pickable); glass receives shadows and casts none. The tests (Luxembourg, a 90 cm overhang at 250 cm) show the overhang's shadow on the south wall at summer noon and not at winter noon, the equinox patch through a window cut by the overhang, and the slab's shape as the floor's shadow. A closed room still lets sun through where its polygon stops short of the walls (the fixture's room is 5 cm inside the outer walls and 6.25 cm from the partition): that is the geometry, as Java builds it, not a leak. `high-dpi.spec.ts`'s recorded `built-aerial-medium.png` changes with it (ceiling and glass shade); the sun fixes of 2026-12-24 moved it again; re-recorded 2026-12-24 with the owner's approval.

## The backend mock and the page code's suites (page-code wave, plan 6)

**The mock.** The editor page saves, opens, locks and recovers designs through a backend contract (`docs/superpowers/specs/2026-12-12-editor-conversion-design.md`,
section 5; `docs/REFACTOR.md`, "The page-code wave, plan 6"). `bin/lib/dev-backend.php` is a localhost mock of it, called by `bin/lib/dev-router.php` after the router's own host,
origin and path rules: `GET /?design=<id>` (the editor page with the design's settings), `/designs` (list, make), `/designs/<id>/file` (the zip, a save with `X-Started-From`),
`/designs/<id>/promote`, the lock and its renewal, `/resources`, `/preferences` and `/login?user=<name>` (two fixed users, `other` being the second: no real login). Its data is in
`<run folder>.backend`, private, beside the docroot (`RENDER_DEV_BACKEND`, set by `bin/dev-serve`; the measuring tool `bin/lib/measure-page.mjs` sets it too). It is never deployed and it
replaces upstream's PHP scripts, which were deleted. The specs, all in `tests/e2e/` with their helpers in `tests/e2e/support/backend.ts`:

| spec | what it proves |
| --- | --- |
| `backend-contract.spec.ts` | the mock answers the contract as written (the stub's fidelity half) |
| `backend-editor.spec.ts` | save, reload, open, promote a design from the editor |
| `backend-save-error.spec.ts` | a refused save tells why and keeps the work |
| `backend-lock.spec.ts`, `backend-session.spec.ts` | the lock taken, renewed, lost or expired; a login that ended; the second user's read-only view |
| `backend-copy.spec.ts` | a copy that follows its library design: its first save asks before it is detached, and a version published meanwhile is told by its number |
| `backend-pull.spec.ts` | a detached copy takes the ticked changes of a newer library version; a refused save compares with the stored file and saves both works together |
| `backend-recovery.spec.ts`, `backend-stale.spec.ts` | the work recovered after a crash; a newer file stored meanwhile |
| `backend-closed-tab.spec.ts` | a hidden page keeps its unsaved work (defect 869) |
| `backend-bare-model.spec.ts` | a model stored as a file of its own, no archive, loads when the design is reopened (defect 870) |
| `plan-pixels.spec.ts`, `plan-view.spec.ts` | the plan's 16 pictures, compared byte for byte; a polyline of one point (defect 871) and the plan's tool tips under the page's policy |
| `application-menu.spec.ts` | the menu of a touch screen: a finger on its button opens it, and an entry works (defect 874) |
| `view-3d.spec.ts` | the arrows over the 3D view, a key with its modifiers (item 83), and the pixels of the canvas at a screen ratio of 2 (item 117) |
| `backend-resource-base.spec.ts` | a design reopens when the page's resources are served from another base |
| `backend-banner.spec.ts` | the banner's lines, and that the read-only line stays inside the 3D view and covers no control, at 1280x720 and 700x632 |

**The logic and DOM halves.** A converted page file that decides something is two files: a logic half with no DOM (`*Model.ts`, `BackendSession.ts`, `RecoveryModel.ts`, ...), tested in
`tests/unit/page/` to 100 % of lines, branches and functions against the base's behaviour (each citing the base's lines), and a DOM half (`JSDialog`, `JSPopupMenu`, `JSComboBox`,
`ColorButton`, `JSColorChooser`, `JSTextureDialog`, `TextureChoiceComponent`, `ModelPreviewComponent`, `ModelMaterialsComponent`, `JSModelMaterialsSelectorDialog`, `JSSpinner`, `JSTreeTable`, `FurnitureCatalogListPanel`, `FurnitureTablePanel`, `BackendBanner`, ...) tested on the stub
document with the page's templates (`tests/unit/support/template-dom.mjs`, the stub plan 6 added; `Templates.test.mjs`, `Dom.test.mjs`). The pairs: `DialogModel`/`JSDialog`,
`PopupMenuModel`/`JSPopupMenu`, `ComboBoxModel`/`JSComboBox`, `ColorChooserModel`/`ColorButton` and `JSColorChooser`, `TextureChoiceModel`/`JSTextureDialog` and `TextureChoiceComponent`, `ModelPreviewModel`/`ModelPreviewComponent`,
`ModelMaterialsModel`/`ModelMaterialsComponent` and `JSModelMaterialsSelectorDialog`, `SpinnerModel`/`JSSpinner`, `TreeTableModel`/`JSTreeTable`, `CatalogListModel`/`FurnitureCatalogListPanel`, `FurnitureTableModel`/`FurnitureTablePanel`, `BackendSession`/`BackendHomeController` and
`RecoveryModel`/`AutoRecoveryManager`. Every file of both halves is in the coverage record (341 files after plan 6).

**A banner or dialog check at the smallest size.** A control the page lays over the editor (the banner, a dialog) is checked by rectangle, not by eye: `backend-banner.spec.ts` reads
`getBoundingClientRect` of the banner and of every control it could cover, at 1280x720 and at 700x632 (the smallest size the suite uses), and clicks the time slider.

## The 3D drawing's unit suites (Three.js)

`tests/unit/page/ThreeTextures.test.mjs`, `ThreeMaterials.test.mjs`, `ThreeScene.test.mjs` and `HTMLCanvas3D.test.mjs` run the four classes of the `three` project
on the page's harness with `loadCore({ three: true })` (the committed `sh3djs/dist/lib/three.min.js`) and a WebGL context and renderer made by hand where a
browser is needed. Their oracle is the base's own drawing, kept as `tests/unit/fixtures/BaseHTMLCanvas3D.js` (the deleted `HTMLCanvas3D.js` at 841d2e0e,
renamed `BaseHTMLCanvas3D`): its shader formula for the highlights, its projection matrices, its normal transform run with a recording context (defect 847),
its listener removal (defect 845), each cited by line. Expected values that are no answer of the base (the colour conversions, the tone mapping flags) come
from Three.js's documented formulas. `three-script.test.mjs` checks the built script (its header, its globals, its exports).

## The lighting's tests (the lighting plan)

New features are tested against the spec (`docs/superpowers/specs/2026-12-21-lighting-design.md`), not against Java; only the sun is pinned to NOAA's calculator (since 2026-12-24, defect 856; it was Java's before) and the moon to
published values. Pictures are taken at Madrid (40.4168, -3.7038, `Europe/Madrid`, north 0), 2026-06-21 12:00, unless a test says otherwise. Pixel probes check the
facts (a shadow is darker, a lamp lights its room and not the next one, the night sky is dark blue with stars); recorded pictures check the rest.

- **The sun fixture.** `tests/unit/fixtures/compass/sun-java-output.txt` is printed by OpenJDK 21 from `Compass.java` of bb90e71 (the paragraph on it under "Expected
  values"). `tests/unit/core/model/CompassSun.test.mjs` compares the port's sun with NOAA's calculator within 0.05 degrees at every one of its places and times (since 2026-12-24; it compared Java's own floats before, defect 856, `CompassSunNoaa.test.mjs`) and keeps the Java columns for the fixture's own checks of defect 849, which compared the port wherever Java's whole-hour offset is the real offset of the zone
  on that date, and with the corrected copy that Java also printed (the date's own offset in fractional hours) on the 960 lines of the four fractional zones
  (defect 849); Java's and the corrected columns differ on every one of them, so a port with Java's integer divisions fails. Lines where Java's azimuth is NaN
  (a pole, the zenith) assert the elevation-only vector at azimuth 0 and are counted (P-F3). `tests/unit/core/TimeZone.test.mjs` pins the bridge's
  `getRawOffset(date)` and `getDSTSavings(date)` (they add up to the date's real offset) and that each of the 632 ids `getAvailableIDs` gives is a zone of its own id.
- **The moon's published values.** `tests/unit/page/Astronomy.test.mjs`: Meeus, *Astronomical Algorithms*, Example 47.a (the Moon on 1992-04-12 0h TD: longitude
  133.162655, latitude -3.229126, right ascension 134.688470, declination 13.768368, parallax 0.991990 degrees; each within 0.15), Example 48.a (the illuminated
  fraction 0.6786, within 0.002) and Example 13.b (Venus at Washington on 1987-04-10 19:21 UT, for the hour angle and the elevation and azimuth maths: 15.1249 and
  248.0337 degrees, within 0.01); the phase instants of the US Naval Observatory (new moon 2000-01-06 18:14 UTC and 2024-01-11 11:57, first quarter 2024-01-18 03:53,
  full moon 2000-01-21 04:40 and 2024-01-25 17:54, last quarter 2024-02-02 23:18), where the phase angle (lambda - lambda sun) mod 360 is within 0.5 degrees of 0, 90,
  180 or 270 (`Moon.phaseAngle`). The sun's direction from its elevation and azimuth in the scene is Java's `AbstractPhotoRenderer.getSunDirection`, checked against the fixture.
- **Unit suites of the new files** (`tests/unit/page/`, the `three` project, Node with `loadCore({ three: true })`; each file 100 % in the coverage record):
  `SkyModel` (the table of section 5.1), `ThreeSky` (the sky scene, the environment map made from the PMREM of three weights, equivalence with Three.js's own PMREM),
  `LightingSettings` (`localStorage`, Auto), `RoomTags` (section 7: the tags of rooms, wall sides, pieces and lamps, the levels, the cache keys), `LampBudget` (the
  slots, the power, 227 on screen; 186 before BI-1), `HomeLighting` (listeners in pairs and removed at dispose, the quality table, the shadow fit and its stretch, the interior sun,
  the indoor exposure, the lamp POWER repaint, the 150 ms throttle with an injected clock, a lost context), `ShadowRegion` (the rectangle, the casters of a part, each
  input of a caster's depth, a sheared caster), `NaturalGround`, `LightingBarModel`, `LocationModel`, `LightingBar` (the bar's DOM on a test-local fake document, T4-D;
  the real DOM is the e2e's), `NewHome` (grass, 0/0/UTC), `AutoRecoveryManager`, `RecoveryModel`, `BackendBanner` and `BackendDialogs` (defects 850, 851 and 863; the last two on `tests/unit/support/template-dom.mjs`, the DOM a template component reads); changes in `ThreeMaterials`, `ThreeScene`, `ThreeTextures` and
  `HTMLCanvas3D` (the room tag attribute, the physical mode, the shader patches, the lost-object guard, the programs a disposed renderer deletes).
  `tests/unit/dev-config.test.mjs` and `tests/unit/vegetation-catalog.test.mjs` (with `tests/unit/fixtures/vegetation-catalogue/`) test the two dev tools.
- **The new e2e specs** (`tests/e2e/`, Chromium on the suite's software renderer, a fixed clock and an explicit quality in each test):
  - `sky.spec.ts` (5): the zenith is blue at noon, the horizon under the setting sun is warm, the night is dark blue with stars and the moon the brightest thing, the
    two sky modes (Plain colour is today's sky exactly, a home's sky texture shows in both), and a sunlit ground `#a8a8a8` draws within 10 levels of the base's 164 in
    every season.
  - `lights.spec.ts` (7): the shadow of a 300 cm wall at noon at Medium and none at Low; at Low the visitor sees a room with its ceiling hidden in the sun and
    one with its ceiling shown without it, each within 10 % of Medium (FW-11); a lamp lights its own room and not the next one; a lamp's power draws about
    229 on a white floor (186 before BI-1) 150 cm under it; ten lamps in a row light the four nearest at Medium; no program is compiled and no shadow map drawn again while the camera
    moves; a lost and restored context at High gives the same picture with no console warning.
  - `lighting-bar.spec.ts` (7): the bar's place and a new home's time and date; dragging the time thumb; the arrow keys step 5 minutes and one day; Plain colour and
    High survive a reload; the time is saved on both cameras through Save to computer and Open; the place panel (latitude, longitude, zone; undo; Escape cancels what was
    typed); the compass dialog's zone select inside its card at 1024 x 700.
  - `lighting-drag.spec.ts` (1): 12 moves of the time slider over the large home make between 10 and as many environment maps as the 150 ms throttle allows, and the
    textures held after the drag are those held before.
  - `garden.spec.ts` (4): the five natural textures under "Ground" with their icons, a new home's ground is Grass with its normal and roughness maps, a saved home
    keeps those maps found by catalogue id, a home saved by bb90e71 keeps its ground, and the Hedge draws and resizes.
  - `shadow-region.spec.ts` (1): a moved sofa, a sheared model and a lower wall each redraw a part of the sun's map, and the map's bytes and the picture equal those of a
    full redraw (forced by giving a lost context back). `tests/e2e/support/large-home.ts` builds the home of the speed checks (300 walls, 100 rooms, 620 pieces, 20 lamps).
- **`HTMLCanvas3D.getRenderInfo()`** (ruling L-W) returns programs, shadow updates, environment maps and textures: the tests' only reading of the renderer.
- **The speed bench** of this plan ran once, in Task 6 (`docs/REFACTOR.md`, "Lighting", "Figures"); it is not a gate.

## The vegetation's tests (the vegetation plan)

The generated garden is new and exists in no Java: its tests are written against its design (`docs/superpowers/specs/2026-12-22-vegetation-design.md`, sections cited as
§n), in Node for what is pure and by counts and pixel probes in the browser. Pictures are taken at Madrid on 21 June at 12:00 as the lighting's are; no picture of the
garden is recorded (V-M): the picture specs turn the plants off, so no recorded picture changed, and the garden is looked at by eye.

- **`VegetationLayout.test.mjs`** (the layout, pure): the setting's text (`<density> <seed>`, bad or missing is off), the world grid and its hashed candidates, what grows
  on which ground (§3.4), the built footprint with its margins (a tree's 2.45 times its height, FW-3) and the walls' enclosed area, the equator quarter seen from the
  nearest built point (§3.5, FW-4: a 40 x 10 m south façade keeps the band in front of it clear), the solstice noon shadows (`inputOf`'s `noonShadows` at 40 N, 33 S,
  10 N, 70 N and the equator against the solar declination of 23.44 degrees; the rule alone on given shadows; the final review's case at 50 N and Madrid on seeds 1 to 40,
  checked against shadows the test computes itself), the caps by quality (reached on a 60 x 45 m ring of walls: no place inside 40 x 30 m walls is far enough from them for
  a tree) and the stability of a garden under an edit (§3.3), run at High where a house reaches no cap and once at Low for the cap's known exception. Its random tuples
  come from a fixed sequence.
- **`VegetationModels.test.mjs`** (the geometries made in code): triangle counts (§4.1's table), unit height, the half-widths the sun's fit reads, the tints, no seed and no
  `Math.random`, the geometries kept and freed.
- **`HomeVegetation.test.mjs`** (Three.js's real classes, no renderer): one `InstancedMesh` for each geometry with its matrices, colours and bounding sphere, the materials
  by side and the outdoor patch, a transparent source drawn on an alpha-test clone (FW-1), shadows and the `ShadowRegion` layer, the casters' box, the setting and the quality at the next frame, the 300 ms throttle on an injected
  clock and timers (`HomeVegetation.now`, `schedule`, `cancel`), the home's walls, rooms and furniture listened to (a hidden level's included), `dispose`, and the asset
  folder's trees and bushes (§4.2): `assetPieces`' rules (a tree at most 0.9 times its height wide and deep, FW-3), nothing loaded below High, each model loaded once, a kind procedural until all its models answered, the instance
  matrices checked on points of the model's own box, the material and geometry taken from the source mesh each frame, the box of the casters by the model's width, a model
  that fails, has no mesh or throws while it is prepared (told on the console), a catalogue read after the view, and `dispose` (model scenes freed, the catalogue listener removed). `HomeVegetation.loadModel` is the seam the
  tests replace; its default body is tested against a replaced `ModelManager.loadModel`. `HomeLighting.test.mjs` and `HTMLCanvas3D.test.mjs` hold the hooks (the update
  before the shadow fit, `getRenderInfo`'s calls, triangles and `vegetation`; the repaint flag cleared in a `finally` and the transparent sort's fallback for an object
  that is not the scene's own, FW-1). `HomeController.test.mjs` holds the vegetation property among the not undoable modifications (FW-5).
- **`vegetation.spec.ts`** (8 tests on one shared page, serial; 32 s alone): the bar's Vegetation group and its counts, a pick passes through the plants (a click with
  3D editing on selects nothing over a bush and the wall behind the plants, M2), a tree's shadow at Medium and none at Low, the house's own shadow at a sun of about 6.6
  degrees with the plants on (FW-2: three points of it no brighter than with the plants off; a mutant that drops the house from the sun's map fails it), the draw calls the plants add (at most 9 at Medium, 6 at Low), no program compiled while the camera moves, the large home's layout under a
  second, the bioclimatic home (the floor lit through the south window equals the one without plants), the Poly Haven catalogue's trees at High (the e2e servers run `bin/dev-serve --no-polyhaven`; the page's editor-config is routed
  to `tests/e2e/fixtures/vegetation/VegetationCatalog.json`, three pieces on the committed hedge model and on `leaves.obj`, a tree with transparent leaves (FW-1: the
  view keeps drawing and the leaves are alpha-test cut-outs): `hedge.zip` is not requested at Medium and is at High, where the
  instanced meshes of its meshes replace the made-in-code bushes and trees; it opens a second page of the same context), and the setting saved with a home and read again
  (it opens other homes and stays last). Every test writes its own seed and the Grass ground, and waits on the vegetation's own counters, never on a delay (V18). The
  suite is 126 tests in 21 files with it (125 before the fix wave).
- **The import wizard's four specs** (`docs/REFACTOR.md`, "Import furniture wizard"; fixtures made by the tests, `support/import-fixtures.ts` and `support/zip.ts`):
  `import-furniture.spec.ts` (3 tests, 18.9 s: the toolbar button, the four steps, Finish into the home with one undo; the errors; Cancel, Escape and enough wizards to exceed
  Chromium's 16 WebGL contexts without a warning), `import-furniture-catalog.spec.ts` (the catalogue popup, import and modify, the new piece selected and scrolled into view,
  names as text; an Enter or a double click on Finish adds one piece, stored once: defect 855), `import-furniture-kept.spec.ts` (the catalogue piece and a home piece after a
  reload, no `blob:` URL: defect 854) and `import-furniture-once.spec.ts` (the final review's fix wave: an Enter, a double click, or Finish then Enter during the fade import
  one piece with one undo step, defect 855; a drop outside the drop zone is swallowed; a replaced or cancelled model's ZIP is released). The suite is 135 tests in 25 files with them.
- **The speed bench** of this plan ran once, in Task 3 (`docs/REFACTOR.md`, "Vegetation", "Figures"); it is not a gate.

## The coverage record

`tests/unit/core/coverage.json` holds, for every `.ts` file of the logic project, the core and the converted page files (`types/` excluded; keys are repo-relative paths, sorted), the
covered/total counts of **lines, branches and functions** that `npm test` measures, and `setAside`: how many of the uncovered items
are conversion leftovers, `emitted`: how many are branches of tsc's ES5 output no call can run, and `leftovers`: how many JSweet
leftovers are still in the source, covered or not (below, "Refactoring a class: the three stages"). It is exact, like the typing ratchet
(`docs/TYPING.md`): `npm test` fails when any count differs from the record, above or below, naming the file, the metric and found
against recorded, and when any set-aside, emitted or leftover count differs. Lower coverage is a lost test; higher coverage is a gain that must be written
down, in the same commit, so the record never drifts. The file is validated too (every logic-project file present, no extra key, non-negative
integers, covered not above total, `setAside` with exactly its keys and covered + set aside not above total for each metric,
`emitted` with exactly its keys and branches covered + set aside + emitted not above total, `leftovers` with exactly its keys,
non-negative integers).

    npm run coverage:record     # runs the suites, then rewrites the record from the run

Never edit it by hand. Two clean runs write byte-identical files (`cmp`).

**Coverage drops.** `--write` prints every file whose covered count (lines, branches or functions) fell against the previous record
(`coverage record: DROP <file> <metric>: covered a of b, was c of d`) and exits 1 without writing, unless `--allow-drop` is passed
(`node bin/lib/coverage-record.mjs --write --allow-drop`, after `npm run test:suites`). A drop needs a stated reason in the commit
message (a deleted dead branch, a function removed with its tests); a lost test is not one.

**Why functions too.** c8 counts comment-only and type-only lines of a `.ts` file as covered, so the line percentage is inflated
(`HomeXMLHandler.ts` shows 43 % of lines with 0 % of functions). Interface-only files (`View.ts`, `ShelfUnit.ts`, ...) have no code and
are recorded at 100/100/100 as they are.

## Refactoring a class: the three stages

Spec: `docs/superpowers/specs/2026-11-23-model-refactor-design.md` (the rule as the user approved it, 2026-11-23). Per class, three
stages, each a separate commit (or commits) that passes every gate:

1. **Cover.** Tests bring the file to 100 % of lines, 100 % of functions and 100 % of its *real* branches. Expected values
   come from the Java at bb90e71, cited, as in Step 1c. Branches of the four leftover kinds below are **set aside** by a
   mechanical checker, never by hand; every set-aside branch is listed, and the record stores the counts. A line or
   function that lies entirely inside one of the four shapes (for example a guard's assignment reachable only through a
   dispatch condition Java cannot satisfy) is set aside the same way; nothing outside the four shapes is.
2. **Remove the leftovers.** The four kinds are removed from the file. After this stage the file is at 100 % of
   lines, branches and functions with **nothing set aside**, **no leftover left in its source** (below, "Leftovers still in the
   source"), and every test from stage 1 passes unchanged. Covering a leftover is not removing it: a lazy static whose guard
   `zz-static-init.ts` runs both ways sets nothing aside, and the file stays at stage 1 until it is gone.
3. **Refactor.** Only now: the clean rewrite, with the file at 100 % / 100 % / 100 % before and after every commit.

In all three stages, 100 % of branches leaves out the emitted branches (below): tsc's ES5 output, not a leftover, recorded apart.

**Dead converted code** (the user's answer U-1, 2026-11-26, `docs/REFACTOR.md`, "Rulings of plan 3"; it replaces ruling PF-4 and the
question of a fifth set-aside kind). The checker sets aside the four kinds below and nothing else. A dead JSweet idiom of another
shape (a `catch` around a `delete`, the `clone` fallback `super.clone != undefined ? super.clone() : <field copy>`, the `charCodeAt`
branch for a non-string, the iterator helpers, the `d["UTC"]` setter sides, the hash helper's `o.hashCode()` side on a primitive) is
not covered and not set aside: what it was meant to do is what the Java does. A file whose only uncovered code is such idioms goes from
stage 0 straight to stage 2, the stage-2 commit writing the Java's behaviour in their place, every stage-1 test unchanged and passing.
The stage-1 commit (the file's tests) still lists each idiom with why no Java-legal call reaches it, and the review confirms each.

**The four shapes.** The checker, `bin/lib/set-aside.mjs` (`classifyUncovered`), reads the TypeScript syntax tree of the file (the
pinned `typescript`, never regular expressions over lines) and the file's entry of `.coverage/coverage-final.json` (c8's locations, in
`.ts` coordinates). An uncovered branch, line or function is set aside with a kind only when its whole range (white space at its ends
ignored) lies inside one of these ranges:
- **fieldDefault**: the then-block of an `if` with no `else`, in a constructor, whose condition is `this.<id> === undefined` and whose
  block is exactly one statement `this.<id> = <expr>;` (the same `<id>`): JSweet's field initializers.
- **dispatch**: the condition of an `if` of an overload dispatch chain (`if` / `else if` … ending in `else throw new Error('invalid
  overload')`, the chain `dispatcherOf` of `bin/lib/java-signatures.mjs` recognises), from the `if` to its then-block, never a range
  that reaches into a branch body; and of its operands only those no Java call can reach: an operand that tests one parameter whose
  Java type is a primitive in every kept Java shape the branch stands for (`|| x === null` for a `float`: `null`, or another kind,
  is impossible in Java), or any operand of a branch that stands for no kept shape at all. Every other operand is real and stage 1
  covers it with a Java-legal call: `null` for a `String`, an object or a boxed `Integer`/`Float`, the `instanceof` operand of a
  non-null object. The branch's shapes and their Java parameter types come from the signature audit (`dispatchShapes` of
  `bin/lib/java-signatures.mjs`: each kept Java shape, private ones and inherited ones included, run through the TS dispatcher); an
  operand that names no single parameter, a branch the audit cannot place for sure, or a dispatcher it does not know, is real.
  (Refined 2026-11-23: operands Java can reach are real.) A branch the audit marks ambiguous (a shape it cannot place for sure
  names it among the branches that may take it) is the exception: its operand is set aside when every kept shape that may reach
  it, the shapes placed there and those candidates, has a primitive at the tested parameter (the float branch of the `Multi.set`
  fixture of `tests/unit/set-aside.test.mjs`, which only `set(float)` may reach after two guarded enum branches); one object,
  boxed, String or enum type there keeps it real (the branch of `Multi.put(float)`, which `put(Object)` may reach too). Every
  branch a shape may reach is one of its candidates, and a doubt inside a superclass's dispatcher names the subclass branch that
  handed the arguments over. (Refined 2026-11-25, Ruling O.) A branch no kept shape is placed at stands for none only when the
  audit placed every shape: when the audit's union wrapper counts a kind of a shape's argument as reaching no branch, it marks the
  dispatcher `unplaced` and the operands of its empty branches stay real. (Java-typed arguments carry no union today, so this
  guard changes no count; plan 2, Task 1.)
- **overloadThrow**: that final `else throw …` (c8 starts its range at the closing brace before `else`).
- **lazyStatic**: a lazy static initializer, in either form JSweet emits: a `static` method whose name ends in `_$LI$`, or a function
  of that name declared directly in a namespace (a Java interface's static, as `PieceOfFurniture.IDENTITY_ROTATION_$LI$` was until plan 2, Task 3): the method
  or function itself and its code (the `== null` guard), except the functions nested in it, with their branches and lines (a
  comparator's arrows outlive the leftover: they are real).

Near misses are real: a guard with an `else`, in a method, assigning another field or with two statements; a chain ending in another
`throw`; a dispatch operand Java can reach; a non-static `x_$LI$`; a function `x_$LI$` outside a namespace or nested in a function; a
function nested in a lazy static. Lines and functions are set aside only inside the four ranges; a line c8 maps from column 0 is inside
when its code is (a guard written on one line is therefore never a set-aside line: the line holds the condition too).

**Emitted branches, recorded apart.** Two uncovered branches are neither leftovers nor real logic: tsc's own ES5 output, which no
call can run and no stage can remove (refined 2026-11-25, Ruling H). The checker finds them on the syntax tree too:
- **superReturn**: the `|| this` of `_this = _super.call(this, …) || this`, which c8 maps right after a `super(...)` call statement
  of a constructor of a class with an `extends` clause (the range from the end of the call to the end of the statement: its `;`).
  It runs only when the superclass constructor returns nothing; `Error` returns a new Error and a derived TS class `return _this;`.
- **namespaceMerge**: the `(X = {})` of `(function (X) {…})(X || (X = {}))`, which c8 maps to the closing `}` of a `namespace X`
  (not ambient) at the top level of the file. For a namespace nested in a namespace (`X = Outer.X || (Outer.X = {})`, plan 3's item 41,
  V3-T1-2) c8 maps it instead to the text from the end of `X`'s name through its opening brace (` {`, two columns: the `SelectionMoveState` namespace of `PlanController.ts:9431`, the one nested namespace left in the core),
  and the closing brace of a nested namespace is real. It runs only when nothing named `X` exists yet: never for a class with a namespace
  of the same name (`HomeRecorder`, whose page half joined the core in plan 4, has its merge recorded as `emitted`).
Only branches count (an uncovered branch whose whole range lies there); a `super.m()` call, a `super()` of a class without `extends`,
a parenthesized `(super())`, a range wider than the `;`, the `}` of a class, a function, a `declare namespace` or a nested namespace are real.

**In the record.** Each file's entry has `setAside: {branches: {fieldDefault, dispatch, lazyStatic, overloadThrow}, lines, functions}`
and `emitted: {superReturn, namespaceMerge}`, written by `npm run coverage:record` and compared exactly by `npm test`, like the
covered counts, and `leftovers: {dispatchChain, lazyStatic, fieldDefault}` (below). A file is at **stage 1** when, for lines,
branches and functions, covered + set aside (+ emitted, for branches) = total and something is set aside or a leftover is still in
its source; at **stage 2** when nothing is set aside, no leftover is in its source, and all three are at 100 %, the emitted branches
apart (covered + emitted = total for branches; an interface-only file with no code is there already, but not one that still holds a
leftover: `PieceOfFurniture.ts`, an interface whose namespace kept `IDENTITY_ROTATION_$LI$`, was at stage 1 until plan 2, Task 3); otherwise at stage 0
(`stageOf` in `bin/lib/coverage-record.mjs`). Stage 3 is stage 2 and on the strict list (`docs/TYPING.md`). The strict list is
also a gate on the stage: `npm test`'s `coverage-record --check` fails, naming `<file>: on the strict list but at stage <n>`, for
every file of `sh3djs/strict-files.json` whose measured entry is below stage 2 (a file goes on the list in its stage 3 commit and
never leaves it, so a later change cannot bring it back to stage 1 unseen; `strictStageProblems`, plan 2, Task 1).

**Leftovers still in the source** (refined 2026-11-25, Ruling U). The counts alone would grant stage 2 to a file whose leftovers are
covered rather than removed, so the checker also counts, on the syntax tree, covered or not: **dispatchChain**, each JSweet dispatch
chain (the chain `dispatcherOf` recognises, ending in `throw new Error('invalid overload')`; a hand-written form-2 chain ends in a plain
`else` and is not one); **lazyStatic**, each lazy static initializer, in either form; **fieldDefault**, each field-default guard,
except one that ran both ways. A guard stays legitimately only in the superclass case (the spec's "Removing the leftovers": a
superclass constructor calling an overridable method can already have set the field, so the guard is real logic), and then a test
must make it run both ways: c8 reports a then-block apart only when its count differs from the code around it, so a branch at
exactly the guard's then-block with a count above 0 shows it was both taken and skipped. A guard always taken (no branch there) or
never taken (count 0, set aside) is a leftover. That proof needs code after the guard in tsc's output of its block: a statement, or
the `return _this;` tsc ends a derived class's constructor with. For a guard last in its block otherwise (a class without `extends`,
or the last statement of a dispatcher branch), v8 compares the then-block with the block itself, whose count includes the calls
that threw before the guard: a guard always taken by the calls that reached it then looks like one run both ways (measured with c8
12.0.0, 2026-11-25), so it stays a leftover; keep a legitimate guard at the top level of the derived constructor, or with a statement
after it (plan 2, Task 1). `npm run refactor:status` prints each file's leftover count and the totals;
`--file` lists them as `line:column leftover <kind>`.

    npm run refactor:status                                         # each model file, then each io file (P5-B), then each viewcontroller file (V1-C): stage, covered/total +set aside
                                                                    # per metric, emitted, leftovers; a summary line per directory
    npm run refactor:status -- --file sh3djs/src/core/model/Wall.ts  # that file's set-aside and emitted items, `line:column kind metric`, then its
                                                                    # real uncovered items, `line:column real metric`, then the leftovers
                                                                    # in its source, `line:column leftover kind` (after npm test)

The checker's tests are `tests/unit/set-aside.test.mjs` (one fixture per shape and per near miss, and a frozen copy of `Baseboard.ts`
at 197aa6d with its coverage and its dispatcher's Java shapes in `tests/unit/fixtures/set-aside/`). The record's dispatch counts run
the signature audit once (a few seconds of `npm test`), with the Java read from git history: `bin/check-build`, whose copy has no
`.git`, sets `RENDER_JAVA_GIT` to the repository for its `npm test`.

**Field convention** (stage 3, ruled 2026-11-25, plan 2, Task 2, ruling PF-3 of `docs/REFACTOR.md`; every file of the strict list follows it, 42 at
the end of plan 2). A rewritten class declares
its fields in the class body, never as TypeScript parameter properties (`constructor(private readonly x: number)`). A field whose first
value depends on no constructor parameter gets a field initializer (`private readonly listeners: Listener[] = [];`, also one built from
`this`); a field set from a constructor parameter is declared without a value and assigned in the constructor. A field whose first value depends on which Java constructor shape was called
(a constant in one branch, a parameter in another) counts as set from a parameter.
In a derived class whose constructor is a form-2 chain (`super(...)` in each branch, `docs/AUDIT.md`, "Refactored overload families"),
TypeScript refuses instance field initializers (TS2401: `super(...)` is not a root-level statement there): the fields set from no
parameter are assigned in the constructor after the chain instead (`Level`, `Label`; plan 2, Task 5, ruling PF-10). `__interfaces` is written in the class body
(`public static readonly __interfaces: string[] = ["...", "..."];`, none for a class that implements nothing; AP-T5-7), the only form the
signature audit and the core's interface checks read. A
`CollectionListener`-style listener (one that Java declares as an interface and page code may pass as an object) goes to a support
class that holds one function per object, as `CollectionChangeSupport` does for `CollectionListenerObject` (removing it removes what
adding it added; an object never added is ignored), never through a JSweet `funcInst` wrapper made at each call. The property
listeners of `HomeObject` and its subclasses are outside this rule (ruling PF-1): they go to the `PropertyChangeSupport` bridge of
`sh3djs/src/bridges/PropertyChangeSupport.ts`, which keeps the function or the object it is given and calls an object's `propertyChange`,
registering and telling them as `java.beans.PropertyChangeSupport` does (defects 33, 35-37), except `getPropertyChangeListeners`,
which is not Java's (`docs/REFACTOR.md`, "Next plan (batch 3)").

## The golden round trip

`tests/unit/core/golden/` proves "same as before" for the `.sh3x` format while the model is refactored: an **equivalence oracle**,
generated from the tree at the start of Step 1d, **not Java expected values** (the expected-values rule above is about the latter).
`homes.mjs` builds five homes that together hold every element `HomeXMLExporter` writes, each with its optional attributes at
values other than their defaults where the model allows (`structure`: levels, walls with both sides' textures and baseboards, rooms;
`annotations`: polylines, dimension lines, labels with styles; `furniture`: a piece with every attribute, a door or window with
sashes, a light with light sources, a shelf unit, a group; `settings`: environment with a video path, background image, print with
printed levels, compass, stored cameras; `read-differences`, below). The sixth case is the e2e fixture: `casa-fixture.home.xml`
is the `Home.xml` entry of `tests/e2e/fixtures/home-bb90e71/Casa Fixture ñ.sh3x` (a test checks it is), read and written again.

`roundtrip.test.mjs` (part of `npm test`), for each case:
- the XML `HomeXMLExporter` writes equals `golden/<name>.xml` byte for byte;
- that golden file read back with `HomeXMLHandler` (as `HomeRecorder.js` reads a `Home.xml`) and written again equals
  `golden/<name>.reread.xml`, which exists only where the re-export differs, else `golden/<name>.xml` itself;
- every element of `ELEMENTS` (the elements and attributes of `HomeXMLExporter.java` at bb90e71, cited `HXE:<line>`) and every
  `attribute` role of `ROLES` appears in some golden file, and no other element does.

The `shelfUnit` element (`ELEMENTS`, `HXE:370`: a `HomeShelfUnit` is written as `<shelfUnit>`, with the attributes of a piece) holds
one `<shelf>` child per shelf, in two forms that `HomeXMLExporter.java` writes one after the other: `<shelf elevation='…'/>` for each
entry of `getShelfElevations()` (`HomeXMLExporter.java:507`) and `<shelf xLower yLower zLower xUpper yUpper zUpper/>` for each
`BoxBounds` of `getShelfBoxes()` (`HomeXMLExporter.java:515`). The `shelfUnit` of `furniture.xml` has two of the first form and one
of the second, so both writing loops are held.

Ids are given to every constructor that takes one; the others come from the `crypto` stub of `browser-stubs.mjs` (a seeded
sequence of UUIDs). Camera times, the compass's position and time zone are set explicitly: a camera's default time reads the
clock, and the compass's default zone is `"UTC"` whatever the process's zone (`Compass.DEFAULT_TIME_ZONE`, ruling U-2 of
`docs/REFACTOR.md`); the run passes under any `TZ`.

`read-differences` holds what the reader does not give back as written, so its `.reread.xml` differs. As the Java does: a piece
made from a catalogue door or window that is not a `HomeDoorOrWindow` (read back as a door or window), a group's price, the
transformations of a piece that is not deformable, the name, renderer and properties of the observer and top cameras. The door
read back as a door or window also loses its `horizontallyRotatable='false'` (written only for a piece that is not a door or
window) and is not bound to a wall. Its name repeats an escaped character (`"…"`): before defect 16 (`docs/FORK.md`) the reader
decoded only the first occurrence of each entity of an attribute value, and the fix changed `read-differences.reread.xml` (the
first replacement of a golden file, `--replace 16`); the name now reads back as written. `homes.mjs` cites each case.

**Java's floats (the io wave's Task 5, ruling P5-C).** Before it, the core held a home's floats as doubles and wrote them as JavaScript
prints a number (`yaw='3.141592653589793'`, `width='60'`); desktop Sweet Home 3D stores floats and writes `Float.toString`
(`yaw='3.1415927'`, `width='60.0'`). Task 5's commits made the exporter write Java's text of the float (defects 251, 252), the reader
read Java's float (`Float.parseFloat`, defects 253-257) and the model store Java's floats where Java computes them (its later defects),
so every golden file changed in those commits, each listing the changed attributes in its message. The files as they stood before are
kept as `golden/<name>.pre-floats.xml` (and `read-differences.reread.pre-floats.xml`): `roundtrip.test.mjs` reads each and checks that,
written again, every attribute is its old text or a text of the same float, Java's float of the old value. `bin/lib/golden.mjs` leaves
them as they are. The format itself (elements, attributes, their order) did not change.

    npm run golden:write                                   # writes the golden files that do not exist yet
    npm run golden:write -- --replace "<defect number>"    # also replaces or removes changed ones

`bin/lib/golden.mjs` compiles the core, writes the files from the current tree and prints each file it writes or removes. It
refuses (exit 1, nothing written) to change or remove a file without `--replace`, whose value must be a defect number that the
commit being made adds to the index of `docs/FORK.md`, "Defects fixed after the conversion": in the working tree's index and not
in `git show HEAD:docs/FORK.md`'s. **The golden files change only in a commit that fixes a defect by
the process above and records it in `docs/FORK.md`**; a refactoring commit never changes them.

## The signature audit

`tests/unit/core/java-signatures.json` lists every Java constructor and method of the core with what upstream's JSweet adapter did with it
(kept, erased and by which rule, replaced), the TypeScript branch each kept shape reaches, and every call of a constructor or overloaded
method checked against the dispatchers; `docs/AUDIT.md` explains it and lists the findings. It is generated by
`bin/lib/java-signatures.mjs` (`npm run audit:signatures`; the Java is read from git history) and `bin/check-build` checks that the
committed file is what the sources generate, so a change to the core that adds, removes or changes a checked call (or what a dispatcher
does) needs `npm run audit:signatures` in the same commit; the file holds no TS or JS line number, so moving code does not. Its unit tests, `tests/unit/java-signatures.test.mjs`, run on small Java and TypeScript fixtures (part of `npm test`).
A wave-1 entry (a constructor, or a shape of an overloaded name) has either `tests: [...]`, the tests that call it, or `exempt` (the record check fails a wave-1 entry of a kept class with neither, and recounts its totals from the members, not from the stored `summary`): an erased shape nothing calls, or a shape "declared only" (an interface shape that no method of the TS or JS sources implements with that many parameters).

**Referencing a test.** Each item of `tests` is `{"file": "tests/unit/core/model/Wall.test.mjs", "test": "<the exact title>"}`
(a subtest: `"parent > child"`); the test's own code, or a helper of its file, must make the call (a shape the core reaches by
itself, through a `super(...)` chain or an object it builds, does not count). `npm test` ends with the record check
(`node bin/lib/java-signatures.mjs --check-record`, `docs/AUDIT.md`, "The record check"), which reads the titles the run passed
from `.coverage/test-names.json` (written by the reporter `tests/unit/support/test-names-reporter.mjs`): a reference to a missing,
renamed, skipped or failing test fails it, and so do titles from a run made on other test files than the tree's (the file
records their digests: run `npm test` again after editing a test).

**The allowlist.** The entries still waiting for their tests carry `"awaiting": true` (none left since Task 7d: the model, io and viewcontroller packages are tested or exempt). It may only shrink:
the record check fails when an entry with no test reference is not on it, when an entry on it has a reference, and when an entry
is on it that is missing from the allowlist of any committed version of the inventory since the allowlist began (read from git
history, by `npm test` in the repository and by `bin/check-build`): a growth that slipped into a commit fails every later run. Writing a test for an entry:
add the test, put its reference in the entry's `tests`, remove the entry's `"awaiting": true`, run `npm run coverage:record`,
and commit the three together (`npm run audit:signatures` keeps both fields). The wave ends with no `awaiting` left. The live
unverified calls each carry `resolved`, the reason, read by hand, why the call reaches its shape; a new or changed one fails the
check until it is read.

## Rules for page/UI code

What the tests found about the converted core, for whoever writes the page (`docs/FEATURES.md`, Known limits):
- Pass **functions** as collection listeners (`addFurnitureListener`, `addWallsListener`, ...) and keep the one you added to remove it:
  an object is wrapped in a new closure at each call and its removal never matches. Property listeners are fine either way.
- Java comparisons of boxed `Float`/`Integer` values with `!=` are read by value in the JS, which is what the Java means.
- For a font size call `deriveStyleWithFontSize`, for an alignment `deriveStyleWithAlignment`: `deriveStyle` takes a font name only
  (a size and an alignment are both numbers in the JS, so each Java `deriveStyle` shape has its own method).
- The furniture import and modify wizard does not block (`displayView` returns at once): queue what must follow it with `WizardController.afterViewClosed`, which `JSWizardDialog.close` runs through `viewClosed` (`docs/FEATURES.md`, Known limits); `getRecentHomes()` is always empty.

## Known npm advisories

`npm audit` reports 4 moderate advisories in c8's dependency chain (glob, minimatch, test-exclude, c8). They are dev-only, and the
patterns they concern are the repo's own globs (`.c8rc.json`), never external input. The only fix npm offers is a downgrade of c8 to an
older major, which is not taken. `java-parser` (the signature audit's Java parser) pins `lodash` and `lodash-es` 4.17.21, which have a high
advisory; `overrides` in `package.json` lifts both to 4.18.1, and `npm audit` then reports nothing more.
