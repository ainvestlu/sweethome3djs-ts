# The libraries wave, plan 1: the XML hole, then six libraries in our own TypeScript

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Close the external-entity hole of the XML parser the editor reads homes with, then replace six of the eight vendored
libraries (swingundo, jsXmlSaxParser, JSZip, big.js, gl-matrix, the Batik path parser) by our own strict TypeScript, each
tested against an outside reference, with no new dependency. `geom.js` and `stroke.min.js` are plan 2.

**Architecture:** Each library becomes a folder of `sh3djs/src/core/lib/`, global scripts compiled with the core by
`sh3djs/tsconfig.core.json` (listed before the core's files), so every core gate applies to it unchanged: strict list,
100/100/100 coverage in the exact record, no `any`, the strict check's idioms. A library keeps the names its callers use today
where they are Java's or the page's (`javax.swing.undo.*`, `java.math.BigDecimal`, `DefaultHandler`, `mat4`…), so call sites
change little; the vendored file, its declaration file in `core/types/`, its `dist/lib/*.min.js` and its `<script>` tag go in the
task that replaces it.

**Tech Stack:** Node 24, node:test, c8 12.0.0, typescript 5.9.3, esbuild 0.25.12, Playwright 1.63.0, OpenJDK 21 (local, expected
values only; `docs/TESTING.md`, "The OpenJDK 21 harness"), `node:zlib` (expected values only).

**Spec:** `docs/superpowers/specs/2026-12-12-editor-conversion-design.md`, section 8 (the libraries table) and section 10 (order of
work, items 1 and 2). The model-refactor spec's process holds (`docs/superpowers/specs/2026-11-23-model-refactor-design.md`).

## Global Constraints

- **Repo and commits.** `<repo>`, branch `main`, no remote: never push, never amend. Commit with
  `git -c user.name="AInvest" -c user.email="197125361+ainvestlu@users.noreply.github.com" commit`, each message ending with exactly
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Counts in messages are measured, after the run.
- **Gates before every commit:** `npm test`; `bin/build` then `bin/check-build`; `npm run e2e` when `sh3djs/dist` or page code changes;
  `npm run audit:signatures` and `npm run coverage:record` with every core edit; `--allow-drop` only with its measured reason. Never
  commit on a failing gate. No Docker, never `npx playwright install`, never deploy `dev/`, **no new dependency** (the user,
  2026-12-12: every library is ours).
- **Expected values** never from what our TypeScript returns: from OpenJDK 21 (a program in a fixture's `#` lines, run under `TZ=UTC`),
  from `node:zlib`, from the Batik classes of `j4ts-batik-svgpathparser-1.10.0-20170726.jar` (`git show bb90e71:sh3djs/tools/JSweet/lib/…`)
  run on OpenJDK 21, or from gl-matrix 2.3.2 (ruling L1-C).
- **Defects:** a failing test citing the reference, then the fix, then a `docs/FORK.md` section and index row (numeric order);
  numbering from **565**; one commit per defect; tag `(L1-Tn, defect N)`. A behaviour change the new library brings (a home that read
  differently, a price that printed differently) is a defect when the reference says the old behaviour was wrong.
- **Stage 3 from birth:** every file of `sh3djs/src/core/lib/` is on `sh3djs/strict-files.json` in the commit that creates it, at
  100/100/100 (apart from emitted), no `any`, no JSweet idiom (`bin/lib/strict-check.mjs --check`), one style (the audit pass's).
- **Page code** (`sh3djs/src/*.js`) is edited only at the call sites of a replaced library; its conversion is a later wave.
- **Rulings** named `L1-T<task>-<n>`, each with its cost if wrong. The user's standing preference: the cleanest code, no dead code.
- **Workers:** implementers on sonnet, reviewers on opus (the user, 2026-12-06). Scratch outside the repo. Never a poll loop
  `while pgrep -f "<x>"`; wait on a PID or a file; every long command under `timeout`. Rulings go under the column-0 heading this
  plan's Task 1 creates in `docs/REFACTOR.md`, never inside another section; after each docs edit check the heading count.

## Rulings made writing this plan (each can be undone)

- **L1-A, scope.** The hole, then undo, XML, zip, decimal, vecmath, svgpath. `geom.js` (91 % used, ~12k reachable lines, `Area`)
  and `stroke.min.js` (OpenJDK 8's Pisces; OpenJDK 21 strokes with Marlin, so its expected values need their own ruling) are plan 2:
  `core.js` and `graphics2d.js` reach them, they interlock, and they need a staging of their own. The page-code wave follows plan 2.
- **L1-B, where and how.** `sh3djs/src/core/lib/<library>/*.ts`, global scripts in the core's compile, so `bin/lib/core-files.mjs`,
  the coverage record, the any count and the strict check see them with no new tool. `npm run refactor:status` stays on model/io/
  viewcontroller. `bin/lib/java-signatures.mjs` skips `core/lib/` (no Java source at bb90e71; the references are L1-C's). The zip
  files are also compiled by a new `sh3djs/tsconfig.worker.json` into `dist/lib/zip.min.js`, which the recorder's worker imports in
  place of `jszip.min.js`.
- **L1-C, references.** undo and decimal: OpenJDK 21 (`javax.swing.undo`, `java.math`). XML: OpenJDK 21's SAX parser, compared as the
  sequence of start and end tags, their attributes, and the text between two tags concatenated (Java may split `characters` calls).
  zip: `node:zlib` for deflate streams, OpenJDK 21's `java.util.zip` for archives. svgpath: Batik's `PathParser` and
  `AWTPathProducer` from the j4ts jar at bb90e71, run on OpenJDK 21. vecmath: gl-matrix 2.3.2, the code it replaces (there is no Java
  counterpart), its outputs printed once by a Node program kept in the fixture's `#` lines.
- **L1-D, XML safety over Java.** Our reader refuses any `<!DOCTYPE` and every entity but `&amp; &lt; &gt; &quot; &apos;` and character
  references, where Java's parser expands a document's DTD. Our exporter writes no DOCTYPE; Java's at bb90e71 neither
  (`HomeXMLExporter.java`).
- **L1-E, names.** Java's names where the core mirrors Java (`javax.swing.undo.*`, `java.math.BigDecimal`, `java.math.RoundingMode`),
  the page's where they are its own (`DefaultHandler`, `SAXException`, `Attributes`, `mat4`, `mat3`, `vec2`, `vec3`, `vec4`, `quat`),
  and new ones where the library's were neither (`ZipArchive`, `ZipEntry`, `ZipWriter`, `ZipException`, `XmlReader`,
  `SvgPathParser`, `SvgPathParseException`).
- **L1-F, zip limits** (defaults, each a `ZipLimits` field): at most 10 000 entries, 256 MiB uncompressed in total; every entry's
  inflated size must equal its declared size and its CRC-32 must match. Zip64, encrypted entries and methods other than 0 (stored) and
  8 (deflate) are refused with a `ZipException`. Names are UTF-8 (as `java.util.zip` reads them by default) and held in a `Map`.
- **L1-G, licences.** The licence files of the removed libraries stay in `licenses/` (the fork's rule: keep every upstream notice);
  `docs/FORK.md` records which files no longer ship and why.

## Review Focus

1. **A home saved by desktop Sweet Home 3D** (a `java.util.zip` archive with data descriptors, deflated entries and UTF-8 names) must
   open. Task 4 pins it with an archive written by the Java at bb90e71's `HomeFileRecorder` through the OpenJDK 21 harness.
2. **Text with `'`, `"`, `&`, `<`, accents and `ñ`** in a home's names and labels must read back as written. Task 3 pins it (and the
   `'` to `"` rewrite `HomeRecorder.js:125` does before parsing goes: it corrupts any literal `'`).
3. **Hostile zip names** (`__proto__`, `constructor`, `../x`, a duplicate name, an empty name) must neither pollute an object nor be
   found by another name. Task 4 pins each.
4. **Big but legitimate homes vs. bombs:** a 60 MB home with many textures opens; a 1 KB file inflating to 1 GB is refused at once
   with a `ZipException`, without hanging the tab. Task 4 pins both (the big one generated in the test, not committed).
5. **Undo after many edits:** past `UndoManager`'s limit (100 by default) the oldest edits are discarded as Java does, and a compound
   edit undoes as one. Task 2 pins it.

---

### Task 1: The XML hole closed (defect 565), and the plan's place in the docs

**Files:**
- Modify: `sh3djs/src/HomeRecorder.js:112-135` (`parseHomeXMLEntry`), `sh3djs/src/DAELoader.js:50-60` (`parseEntryScene`)
- Modify: `docs/REFACTOR.md` (new column-0 section `## The libraries wave, plan 1` placed before `## Next: carried from the viewcontroller wave`, with `### Rulings of the libraries wave, plan 1` holding L1-A to L1-G), `docs/FORK.md` (defect 565)
- Test: `tests/unit/core/XmlDoctype.test.mjs`

**Interfaces:**
- Produces: the rule "a document holding `<!DOCTYPE` is refused before any parsing", which Task 3's reader takes over.

- [ ] **Step 1: Write the failing tests** (`loadCore({ application: [...], stubs: ['XMLHttpRequest'] })`):
  - `test('a home whose Home.xml declares an external entity is refused, and no request is sent')`: `parseHomeXMLEntry` on an entry
    whose text is `<?xml version='1.0'?><!DOCTYPE home [<!ENTITY x SYSTEM "/probe">]><home>&x;</home>`: `observer.homeError` is
    called once, `observer.homeLoaded` never, and the XMLHttpRequest stub records no request.
  - `test('a home with nested entities is refused before expansion')`: five nested internal entities: refused the same way, at once.
  - `test('a model whose DAE declares a DOCTYPE gives an empty scene and sends no request')`: `parseEntryScene` with the same text.
- [ ] **Step 2: Run them:** `node --test tests/unit/core/XmlDoctype.test.mjs`. Expected: FAIL (a request is recorded).
- [ ] **Step 3: Implement.** In both functions, before `new SAXParser`, throw a `SAXException("DOCTYPE is not allowed")` when the text
  matches `/<!DOCTYPE/i`; each caller's existing `catch` reports it.
- [ ] **Step 4: Run** `npm test`, `bin/build`, `bin/check-build`, `npm run e2e`. Expected: all pass.
- [ ] **Step 5: Docs.** `docs/FORK.md` defect 565 (the probe of the sandbox, the cause `SAXParser.prototype.resolveEntity` → `loadFile`),
  `docs/REFACTOR.md` section and rulings L1-A to L1-G. Check `grep -c '^## Next: carried from the viewcontroller wave' docs/REFACTOR.md` prints 1.
- [ ] **Step 6: Commit** `fix(page): a home or a model declaring a DOCTYPE is refused before parsing (L1-T1, defect 565)`.

### Task 2: The library build, and `javax.swing.undo`

**Files:**
- Create: `sh3djs/src/core/lib/undo/UndoableEdit.ts`, `AbstractUndoableEdit.ts`, `CompoundEdit.ts`, `UndoManager.ts`,
  `UndoableEditSupport.ts`, `UndoableEditEvent.ts`, `UndoableEditListener.ts`, `CannotUndoException.ts`, `CannotRedoException.ts`
  (one public class or interface per file, namespace `javax.swing.undo` / `javax.swing.event` as Java's)
- Create: `tests/unit/core/lib/undo.test.mjs`, `tests/unit/fixtures/undo/*.txt`
- Modify: `sh3djs/tsconfig.core.json` (lib files first, then `types/`, then the core), `bin/lib/java-signatures.mjs` (skip
  `core/lib/`), `sh3djs/strict-files.json`, `dev/index.html` (drop `lib/swingundo.min.js`), `bin/lib/build-dist.mjs` (drop
  `swingundo.min.js`), `tests/unit/support/core.mjs` (`SOURCES`), `docs/TESTING.md` (a "Libraries" subsection: where the tests and the
  references of `core/lib/` are)
- Delete: `sh3djs/lib/vendor/swingundo.js`, `sh3djs/src/core/types/j4ts-swingundo.d.ts`, `sh3djs/dist/lib/swingundo.min.js`

**Interfaces:**
- Consumes: the core's uses, unchanged: `HomeController.ts:99` (`new javax.swing.undo.UndoManager()`, `undo`, `redo`, `canUndo`,
  `canRedo`, `getUndoPresentationName`, `getRedoPresentationName`), `UndoableEditSupport` (`postEdit`, `beginUpdate`, `endUpdate`,
  `addUndoableEditListener`), `CompoundEdit`, `AbstractUndoableEdit` (`LocalizedUndoableEdit.ts:24`, `PlanController.ts`),
  `IncrementalHomeRecorder.js:241` (`editToBeUndone`).
- Produces: the members of Java's classes the callers above reach, and nothing else (`StateEdit` is not written).

- [ ] **Step 1: Fixtures.** An OpenJDK 21 program per behaviour, its output in `tests/unit/fixtures/undo/`: the presentation names of
  an edit with an empty and a non-empty name (carry item 63), a second `undo()` and a second `redo()` throwing `CannotUndoException` /
  `CannotRedoException` (item 35), `UndoManager` past its limit of 100 and after `setLimit`, a `CompoundEdit` undone as one,
  `UndoableEditSupport` nesting `beginUpdate`/`endUpdate` and the events its listeners get, `addEdit`'s `replaceEdit`/`addEdit` order.
- [ ] **Step 2: Write the failing tests** in `tests/unit/core/lib/undo.test.mjs`, one per fixture, citing it; plus
  `test('the editor undoes and redoes a wall drawn, then moved, through HomeController')` with the core's controller doubles.
- [ ] **Step 3: Run** `node --test tests/unit/core/lib/undo.test.mjs`. Expected: FAIL (the classes do not exist yet under `core/lib`).
- [ ] **Step 4: Implement** the classes from Java's documented behaviour, checked against the fixtures; wire the build changes listed
  above. Items 35 and 63 close (each a defect with its number if the editor's behaviour changes).
- [ ] **Step 5: Run** `npm test`, `npm run coverage:record`, `npm run audit:signatures`, `bin/build`, `bin/check-build`, `npm run e2e`.
  Expected: all pass; the record lists the new files at 100/100/100.
- [ ] **Step 6: Commit** `feat(core): javax.swing.undo in our own TypeScript; swingundo.js removed (L1-T2)`.

### Task 3: The XML reader (replaces jsXmlSaxParser)

**Files:**
- Create: `sh3djs/src/core/lib/xml/XmlReader.ts`, `DefaultHandler.ts`, `Attributes.ts`, `SAXException.ts`
- Create: `tests/unit/core/lib/xml.test.mjs`, `tests/unit/fixtures/xml/*.txt`
- Modify: `sh3djs/src/HomeRecorder.js:112-135`, `sh3djs/src/DAELoader.js:50-60` (the parser construction only; the `'`→`"` rewrite and
  Task 1's check go: the reader refuses DOCTYPE itself), `sh3djs/src/core/types/sweethome3djs.d.ts` (drop `DefaultHandler`,
  `Attributes`, `SAXException`), `dev/index.html`, `bin/lib/build-dist.mjs`, `tests/unit/support/core.mjs`
- Delete: `sh3djs/lib/jsXmlSaxParser.min.js`, `sh3djs/dist/lib/jsXmlSaxParser.min.js`

**Interfaces:**
- Produces: `XmlReader.parse(text: string, handler: DefaultHandler): void`, calling `startDocument()`, `startElement(uri, localName,
  qName, attributes: Attributes)`, `characters(ch, start, length)`, `endElement(uri, localName, qName)`, `endDocument()` with the
  argument shapes `HomeXMLHandler.ts:498-779` and `DAELoader.js:144-434` take today (read what jsXmlSaxParser passes for `ch` and keep
  it); `Attributes` with `getLength()`, `getQName(i)`, `getValue(i)` and `getValue(qName)` if a caller uses it; throws
  `SAXException(message)` on a malformed document, a DOCTYPE or an unknown entity (L1-D).

- [ ] **Step 1: Fixtures.** An OpenJDK 21 program (`SAXParserFactory`, namespace-unaware as the editor reads) printing, per input, the
  tags, attributes and concatenated text (L1-C), for: the homes under `tests/unit/core/golden/`; the `.dae` entries of
  `sh3djs/resources/models/*.zip` that hold one; hand inputs with `'`, `"`, `&amp;`, `&apos;`, `&#233;`, `&#x00F1;`, CDATA, comments,
  processing instructions, attribute values holding tabs and newlines (Java normalises them to spaces), and a UTF-8 BOM. And the
  inputs Java refuses (unclosed tag, mismatched tag, `&unknown;`, two roots): the test expects a `SAXException` for each.
- [ ] **Step 2: Write the failing tests** in `tests/unit/core/lib/xml.test.mjs`, one per fixture input; plus Review Focus 2:
  `test('a home whose name and labels hold \' " & < é ñ reads back as written')` through `HomeRecorder.parseHomeXMLEntry` on a home
  the core's exporter wrote. If the editor read such a home differently before (the `'`→`"` rewrite), that is a defect with its number.
- [ ] **Step 3: Run** `node --test tests/unit/core/lib/xml.test.mjs`. Expected: FAIL.
- [ ] **Step 4: Implement** a non-validating reader (no DTD, no external fetch), linear in the input, with Java's attribute-value
  normalisation; switch the two call sites; drop the vendored file and its declarations.
- [ ] **Step 5: Run** every gate (as Task 2, Step 5). Expected: all pass; Task 1's tests still pass against the new reader.
- [ ] **Step 6: Commit** `feat(core): our own XML reader; jsXmlSaxParser removed (L1-T3)` (and one commit per defect found).

### Task 4: Zip reading: inflate, CRC-32 and the archive reader

**Files:**
- Create: `sh3djs/src/core/lib/zip/Crc32.ts`, `Inflater.ts`, `ZipArchive.ts`, `ZipEntry.ts`, `ZipLimits.ts`, `ZipException.ts`
- Create: `tests/unit/core/lib/zip-read.test.mjs`, `tests/unit/fixtures/zip/` (archives written by OpenJDK 21 and by the Java at
  bb90e71's `HomeFileRecorder`, each with the program that wrote it)
- Modify: the read sites: `URLContent.js:909`, `HomeRecorder.js:68,113,456-457,870,928,982-983`, `ModelLoader.js:75,92,208-210,241`,
  `OBJLoader.js:1396-1398,1488-1495`, `Max3DSLoader.js:404,967,984`, `TextureManager.js:226-227`, `ContentDigestManager.js:150-158`
  (JSZip still writes until Task 5: `ZipEntry.bytes()` feeds its `file()`)

**Interfaces:**
- Produces: `ZipArchive.read(data: ArrayBuffer | Uint8Array, limits?: ZipLimits): ZipArchive`; `archive.entry(name: string): ZipEntry |
  null`; `archive.entries(pattern: RegExp): ZipEntry[]` (files only, in central-directory order, as JSZip's `file(regexp)` gave);
  `ZipEntry` with `readonly name: string`, `bytes(): Uint8Array`, `text(): string` (UTF-8), `binary(): string` (one char per byte, as
  `asBinary`); `Inflater.inflate(data: Uint8Array, expectedSize: number): Uint8Array`; `Crc32.of(data: Uint8Array): number`;
  `ZipLimits` (`maxEntries`, `maxTotalSize`, L1-F) and `ZipException(message)`.

- [ ] **Step 1: Write the failing tests:**
  - inflate against `node:zlib.deflateRawSync` at levels 0-9 and strategies (fixed, dynamic, stored blocks), random and text inputs,
    and against Java-written archives (`tests/unit/fixtures/zip/`); CRC-32 against `node:zlib.crc32`.
  - Review Focus 1: `test('a home saved by the Java HomeFileRecorder opens, with its entries and their bytes')`.
  - Review Focus 3: `__proto__`, `constructor`, `../x`, duplicate and empty names: `entry()` finds only the exact name,
    `Object.prototype` is unchanged.
  - Review Focus 4: a generated 60 MB archive of texture-sized entries opens; a deflate bomb (1 KB → 1 GB) throws `ZipException` within
    a second; a declared size that lies, a bad CRC, a zip64 archive, an encrypted entry and method 12 each throw `ZipException`.
- [ ] **Step 2: Run** `node --test tests/unit/core/lib/zip-read.test.mjs`. Expected: FAIL.
- [ ] **Step 3: Implement** RFC 1951 inflate (stored, fixed and dynamic Huffman blocks), the end-of-central-directory search, the
  central directory and local headers (data descriptors honoured), the limits checked before inflating; switch the read sites.
- [ ] **Step 4: Run** every gate. Expected: all pass, e2e included (models load, homes open).
- [ ] **Step 5: Commit** `feat(core): our own zip reader; JSZip no longer reads (L1-T4)`.

### Task 5: Zip writing: deflate and the archive writer; JSZip removed

**Files:**
- Create: `sh3djs/src/core/lib/zip/Deflater.ts`, `ZipWriter.ts`; `sh3djs/tsconfig.worker.json` (the zip files only, into the worker's
  `zip.min.js`, L1-B)
- Create: `tests/unit/core/lib/zip-write.test.mjs`, `tests/unit/fixtures/zip/written/` (archives our writer makes, and the OpenJDK 21
  program's listing of them: names, sizes, CRC, contents' digests)
- Modify: `HomeRecorder.js:432-465,648-668,759-760,832-845,850-998` (the writer and the worker's `importScripts`), `bin/build`,
  `bin/lib/build-dist.mjs`, `dev/index.html`, `tests/unit/support/core.mjs`
- Delete: `sh3djs/lib/jszip.min.js`, `sh3djs/dist/lib/jszip.min.js`

**Interfaces:**
- Consumes: Task 4's `Crc32`, `ZipException`.
- Produces: `new ZipWriter()`; `writer.add(name: string, data: Uint8Array | ArrayBuffer | string, level: number): void` (a string is
  written as UTF-8; level 0 stores); `writer.toBytes(time: Date): Uint8Array` and `writer.toBlob(time: Date): Blob` (entries in the
  order added, UTF-8 names flagged, the date given, never the clock: two runs give the same bytes); `Deflater.deflate(data: Uint8Array,
  level: number): Uint8Array`.

- [ ] **Step 1: Write the failing tests:** our deflate at levels 0-9 inflated by `node:zlib.inflateRawSync` gives the input back, and is
  no larger than the input plus 5 bytes per 64 KiB at level 0 and smaller than `node:zlib`'s level-1 output plus 10 % at level 5 on
  the fixtures' `Home.xml` texts; the archives of `fixtures/zip/written/` are byte-identical to what `ZipWriter` makes from the same
  inputs, and OpenJDK 21's listing of them matches; a home saved and read back through `HomeRecorder` gives the same home (save → open).
- [ ] **Step 2: Run** `node --test tests/unit/core/lib/zip-write.test.mjs`. Expected: FAIL.
- [ ] **Step 3: Implement** deflate (LZ77 with hash chains whose length grows with the level, lazy matching from level 4, dynamic
  Huffman blocks with length-limited codes, stored blocks at level 0); the writer; the worker build; switch the write sites.
- [ ] **Step 4: Run** every gate, e2e included (save, reload, open, save as).
- [ ] **Step 5: Commit** `feat(core): our own zip writer; JSZip removed (L1-T5)`.

### Task 6: `java.math.BigDecimal` (replaces big.js)

**Files:**
- Create: `sh3djs/src/core/lib/decimal/BigDecimal.ts`, `RoundingMode.ts` (namespace `java.math`), on `BigInt` (an unscaled value and a
  scale, as Java's)
- Create: `tests/unit/core/lib/decimal.test.mjs`, `tests/unit/fixtures/decimal/*.txt`
- Modify: every `Big` site: the core's (`HomePieceOfFurniture.ts:190,1175,1209,1225`, `HomeFurnitureGroup.ts:733-806`,
  `HomeFurnitureController.ts:691,1721-1722`, `XMLWriter.ts:205`, and the others `grep -rn "Big\b" sh3djs/src/core` finds), each
  rewritten to the Java call of bb90e71 at the same place; `core.js:1515-1600` (`BigDecimal.parse` and `parseExponent` become the
  constructor's parse); the page's (`DefaultFurnitureCatalog.js:320,326`, `UserPreferences.js:1478`, `JSViewFactory.js:2140,2146`, and
  any page code that formats a price: `grep -rn "toFixed\|\.round(\|\.times(" sh3djs/src/*.js`); `tests/unit/core/BigDecimal.test.mjs`
  folds into the new test file
- Delete: `sh3djs/lib/big.min.js`, `sh3djs/dist/lib/big.min.js`, `sh3djs/src/core/types/bigjs.d.ts`

**Interfaces:**
- Produces: the members of Java's `BigDecimal` the Java at bb90e71 calls (list them first from `git grep -n "BigDecimal" bb90e71 --
  sh3d/src`, model, io, viewcontroller and the page's Java counterparts), with Java's results: `new BigDecimal(text | number)`,
  `BigDecimal.valueOf`, `add`, `multiply`, `divide(…, scale, RoundingMode)`, `setScale`, `compareTo`, `equals` (scale-sensitive, as
  Java), `signum`, `scale`, `toString` (Java's scientific form), `toPlainString`, `floatValue`/`doubleValue`; `RoundingMode` values used.

- [ ] **Step 1: Fixtures** from OpenJDK 21: each member over a grid of values (scales 0-4, negatives, zero with a scale, `1E+3`,
  `1.5E-7`, the VAT computations of `HomePieceOfFurniture.java` on the catalogue's prices).
- [ ] **Step 2: Write the failing tests** per member; and per core site, the Java's result at that site (a price with VAT, a group's
  price, the XML attribute text). A site whose result changes (big.js kept no scale: `10.50` printed `10.5`) is a defect with its
  number and a `docs/FORK.md` row.
- [ ] **Step 3: Run** `node --test tests/unit/core/lib/decimal.test.mjs`. Expected: FAIL.
- [ ] **Step 4: Implement**; rewrite the sites; drop big.js and its declarations.
- [ ] **Step 5: Run** every gate (`audit:signatures` included: the core sites now call Java's methods).
- [ ] **Step 6: Commit** `feat(core): java.math.BigDecimal in our own TypeScript; big.js removed (L1-T6)` and one commit per defect.

### Task 7: vecmath (replaces gl-matrix)

**Files:**
- Create: `sh3djs/src/core/lib/vecmath/mat3.ts`, `mat4.ts`, `vec2.ts`, `vec3.ts`, `vec4.ts`, `quat.ts` (global objects with gl-matrix's
  names, L1-E; `Float32Array` storage, column-major, as gl-matrix 2.3.2)
- Create: `tests/unit/core/lib/vecmath.test.mjs`, `tests/unit/fixtures/vecmath/values.txt` (printed by gl-matrix 2.3.2, the program in
  its `#` lines, L1-C)
- Modify: nothing in page code if the names hold; `dev/index.html`, `bin/lib/build-dist.mjs`, `tests/unit/support/core.mjs`
- Delete: `sh3djs/lib/gl-matrix-min.js`, `sh3djs/dist/lib/gl-matrix-min.js`

**Interfaces:**
- Produces: exactly the functions the page code calls (list them first: `grep -rhoE "\b(mat3|mat4|vec2|vec3|vec4|quat)\.[a-zA-Z]+"
  sh3djs/src/*.js | sort -u`; 56 measured on 2026-12-12), with gl-matrix 2.3.2's signatures (`out` first, returns `out`).

- [ ] **Step 1: Fixture**: each function over random inputs (seeded) and the special cases (identity, a singular matrix's `invert`
  returning `null`, a zero vector's `normalize`), printed by gl-matrix 2.3.2 as `Float32Array` bits.
- [ ] **Step 2: Write the failing tests**, one per function, bit-exact.
- [ ] **Step 3: Run** `node --test tests/unit/core/lib/vecmath.test.mjs`. Expected: FAIL.
- [ ] **Step 4: Implement**; drop the vendored file.
- [ ] **Step 5: Run** every gate, e2e included (the 3D view renders).
- [ ] **Step 6: Commit** `feat(core): our own vector and matrix functions; gl-matrix removed (L1-T7)`.

### Task 8: The SVG path parser (replaces Batik's)

**Files:**
- Create: `sh3djs/src/core/lib/svgpath/SvgPathParser.ts`
- Create: `tests/unit/core/lib/svgpath.test.mjs`, `tests/unit/fixtures/svgpath/paths.txt` (the Batik program run on OpenJDK 21 with the
  jar of bb90e71 on its class path, L1-C)
- Modify: `sh3djs/src/ShapeTools.js:145-160` (`getShape`), `dev/index.html`, `bin/lib/build-dist.mjs`, `tests/unit/support/core.mjs`
- Delete: `sh3djs/lib/vendor/batik-svgpathparser.js`, `sh3djs/dist/lib/batik-svgpathparser.min.js`,
  `sh3djs/src/core/types/j4ts-batik-svgpathparser.d.ts`

**Interfaces:**
- Consumes: `java.awt.geom.GeneralPath` (still `geom.js` until plan 2), `java.awt.geom.Arc2D` for arcs.
- Produces: `SvgPathParser.parse(text: string): java.awt.geom.GeneralPath`, the path Batik's `AWTPathProducer` builds (`Path2D.Float`,
  winding rule non-zero), with Batik's arc-to-curve conversion (`ExtendedGeneralPath.computeArc`, then `Arc2D` through its path
  iterator); throws `SvgPathParseException(message)` where Batik throws `ParseException`.

- [ ] **Step 1: Fixture**: every path string of `sh3djs/resources/` (door, window and staircase shapes: `grep -rho 'M[^"]*z' …`) and hand
  cases (every command in absolute and relative form, implicit repeated commands, `1e-3`, `.5.5`, missing separators, arcs with zero
  radius and large-arc/sweep flags, malformed inputs), printed as segments with `Float.floatToRawIntBits` coordinates.
- [ ] **Step 2: Write the failing tests**, one per fixture line, bit-exact.
- [ ] **Step 3: Run** `node --test tests/unit/core/lib/svgpath.test.mjs`. Expected: FAIL.
- [ ] **Step 4: Implement**; switch `ShapeTools.getShape`; drop the vendored file and its declarations.
- [ ] **Step 5: Run** every gate, e2e included.
- [ ] **Step 6: Commit** `feat(core): our own SVG path parser; Batik's removed (L1-T8)`.

### Task 9: Close, final review and its fix wave

**Files:**
- Modify: `docs/REFACTOR.md` (the plan's closing account; the carry list: plan 2 = `geom.js` and `stroke.min.js`, then the page-code
  wave; items 35 and 63 closed), `docs/FORK.md` (the vendored-files table: what no longer ships), `docs/TESTING.md`, `docs/TYPING.md`,
  `docs/INSTALL.md` (the dist's file list), `docs/FEASIBILITY.md` (its stale figures), `CLAUDE.md` (Status), the memory note.

- [ ] **Step 1:** An independent review of the whole plan's diff (opus), with this plan, the spec and the Review Focus in hand.
- [ ] **Step 2:** One fix wave for what it finds (defects numbered on), then a re-review of the fixes.
- [ ] **Step 3:** The docs above, figures measured after the last fix. Every gate.
- [ ] **Step 4: Commit** `docs: the libraries wave, plan 1, done`.
