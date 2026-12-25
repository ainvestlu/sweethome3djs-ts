# The editor conversion: libraries, page code and the host contract

Status: design, 2026-12-12. It is the study that `2026-11-20-render-fork-design.md` asked for, reduced to what the fork itself
needs. It changes no code. Section numbers 5, 8 and 10 are kept from earlier drafts, so the citations
"section 5", "section 8" and "section 10" of the plans and `docs/REFACTOR.md` keep their meaning.

## Intent

Step 1 forked Sweet Home 3D JS and converted its core to strict TypeScript. The editor still runs only on localhost, saving
through upstream's PHP scripts, which are unsafe and never to be deployed. Step 2 makes the editor fit to run behind a host
application's logins: all its own code in strict TypeScript, no vendored library left, and a small, safe contract with the host
backend (which is built privately, outside this repository).

## Decisions

1. **The editor meets strict-typing rules before anything goes live:** its page code is converted to strict TypeScript, with no
   `innerHTML`, no inline script and no inline style. No exception folder, no open ratchet.
2. **Every vendored library is replaced** by our own strict TypeScript (section 8).
3. **The host contract is generic** (section 5): the editor opens one design by id and talks to the host over a few authenticated
   routes. Everything about accounts, rights and storage belongs to the host.
4. The fork stays GPL v2+: every upstream licence file ships with the editor build.

> **USER DECISION 2026-12-13:** the page-code wave renames the Java names, the `java.*` namespaces and the Java-style names the page calls, to plain TypeScript names; the Java-pinned tests keep naming the Java class they are checked against.

## Goals

- The editor's code is held to the same bar as the core (strict types, no `any`, no `innerHTML`, no inline code).
- Nothing a client sends decides a server path; every write is an authenticated POST with a CSRF token.
- Saved designs do not depend on the host name or on the editor release that saved them.
- No unsaved work is lost to a host session timeout.

## Non-goals

- A catalogue of the owner's own furniture, importers, workflow changes of the user interface (Step 3).
- Import of 3D models (upstream disables it; it stays off).
  - *Superseded by the owner's decision of 2026-12-24:* the import wizard (built 2026-12-22) stays on, and its uploads go through the
    contract's resource endpoint (section 5). Every page file left is converted before the editor goes live, with no exception folder.

## Design

### 5. The editor and the host backend: the contract

Upstream's list, open, save-as and delete dialogs are removed from the editor: designs are listed, created, copied and archived on
host pages, and the editor opens one design. That also removes upstream's `innerHTML` of server-supplied home names. The contract
described here is generic: any host that answers it can run the editor.

- **Ids:** a design is addressed by a database id the host owns, never by a name or a path typed or supplied by the client.
- **Reads:** `GET <design url>/file[?version=N]` answers the design's zip (`Home.xml` and its content entries).
- **Writes:** every write (save, store an imported resource, take or renew the edit lock, release it) is a `POST` carrying the host's
  CSRF token in a header. Nothing is written by `GET`.
- **Resources:** an imported texture, image or catalogue model is stored by the host under its sha256 (a hash it already holds is
  not stored twice); the editor may ask first with the hash. Allowed content is checked by the host by content, not by the
  client's declared type, and model import stays off.
- **Relative URLs:** a saved design stands alone. Every content it uses is a stored resource whose URL inside `Home.xml` is
  relative (`resources/<sha256>.<ext>`), never a host name and never a path into the editor build, so a design opens after a host
  change, a later editor release, or a catalogue replacement. Upstream writes absolute URLs into the build today
  (`DirectHomeRecorder.js`, `furnitureResourcesURLBase`); the editor wave changes that.
- **Lock and activity ping:** one editor per design. The host grants an edit lock that lasts as long as the person's session could
  (the time since the last activity ping). The editor's ping is sent only when there was real input (pointer or keyboard) since the
  last one, so a forgotten editor still lets the session expire. Others open the design read-only. Closing the editor releases the
  lock (`sendBeacon`).
- **No overwriting:** every save names the stored file it started from; the host refuses it (409) when the saver does not hold the
  lock or the design's current file is another one. On a 409 the unsaved work is kept and the editor offers to compare with the
  newer file and take changes by hand, to save as a new design, or to export a `.sh3x`.
- **Session recovery:** on a 401 or an expired-CSRF refusal the editor keeps the unsaved work (upstream's IndexedDB recovery) and asks to log in again;
  after login the design reopens with the recovered work and its first save goes through the 409 check.
- **Export:** "Export .sh3x" stays: the editor builds a self-contained file (resources embedded) in the browser, as upstream's
  local mode does.
- **Checks the host makes on every saved zip** (stated here so the editor's output stays within them): total, per-entry and
  uncompressed size caps, entry names without `..`, absolute paths or backslashes, only the entries the editor writes, `Home.xml`
  parsed without network or external entities, every referenced content a stored resource.

### 8. The editor wave (in the fork)

The page code is `sh3djs/src/*.js` (45 files, about 57 000 lines):
- Every file becomes TypeScript under `sh3djs/src/`, on the strict list (`tsc --strict` clean, no `any`, the strict check's idioms),
  like the core.
- No `innerHTML`, `outerHTML` or `insertAdjacentHTML` (74 uses today, in 13 files): DOM built with `createElement` and
  `textContent`. No inline `style` attributes or `style='…'` strings: classes in the stylesheet, or `element.style.x =` in code. No
  inline script in any page.
- The save worker becomes its own file.
- The recorder speaks the contract of section 5 (ids, CSRF header, POST for every write, relative URLs, lock and activity ping,
  401/expired-CSRF recovery); upstream's list/open/save-as/delete UI and `DirectHomeRecorder`'s name-based calls go.
- The localhost harness `dev/` replaces upstream's PHP scripts with a small mock of the section 5 contract (still localhost only,
  never deployed), so the fork's e2e tests run against the same contract as a host.
- Tests: logic is split from DOM and WebGL code (`*-core` files), the logic files are tested to 100 % lines, branches and
  functions under the fork's coverage record; DOM and WebGL code is exercised by the fork's e2e suite.
- The carry list's page-code items (`docs/REFACTOR.md`, "Next: carried from the viewcontroller wave", items 12, 13, 15-19, 25, 26,
  28, 29, 33, 34, 39, 40, 43, 45, 60, 61, 65, 72-74) are fixed or closed by a ruling in this wave.
- **Vendored libraries: none stay** (decision of 2026-12-12: "everything is old and full of bugs"). Every function the editor uses
  is reimplemented in our own strict TypeScript, under the same rules, with no new dependency. Measured 2026-12-12:

  | Library | Version | Used | Becomes |
  |---|---|---|---|
  | `jsXmlSaxParser.min.js` | ndebeiss, © 2010-2016, unmaintained | `SAXParser.parseString` (`HomeRecorder.js:123`, `DAELoader.js:52`) | our own XML reader. **Security:** it fetches external entities (a crafted `<!DOCTYPE … SYSTEM "url">` makes a synchronous same-origin GET, with cookies, whose text lands in the design) and expands nested entities without limit (tested in a vm sandbox). Ours refuses any `<!DOCTYPE` (our exporter writes none) |
  | `jszip.min.js` | JSZip 2.x (© 2009-2014), in the CVE-2021-23413 and CVE-2022-48285 ranges, no size limits | sync read, write, `generate` (the recorder, its worker, the model loaders) | our own zip reader and writer (inflate and deflate), with entry-count and size limits |
  | `big.min.js` | big.js 3.1.3 (2015) | about 10 methods (prices) | our own `BigDecimal` on `BigInt`, with Java's scale and rounding, tested against Java |
  | `gl-matrix-min.js` | 2.3.2 (2015) | 56 functions, 3D page code only | our own `mat4`/`mat3`/`vec*`/`quat` functions |
  | `vendor/batik-svgpathparser.js` | j4ts 1.10.0 (2017), JSweet conversion | `PathParser` + `AWTPathProducer` (`ShapeTools.js:150`) | our own SVG path parser, checked against Batik's output |
  | `vendor/swingundo.js` | j4ts 1.8.132 (2017), JSweet conversion | `UndoManager`, `UndoableEditSupport`, `CompoundEdit`, `AbstractUndoableEdit` | our own; fixes carry items 35 and 63 |
  | `stroke.min.js` | Sweet Home 3D's JSweet conversion of OpenJDK's `BasicStroke` and Pisces stroker | nearly all | converted to strict TypeScript, checked against the old script's output (corrected 2026-12-13: OpenJDK 21 strokes with Marlin, ruling L2-C) |
  | `vendor/geom.js` | j4ts-awtgeom 1.8.132 (2020), JSweet conversion of OpenJDK 8 `java.awt.geom` | 91 % (`Area` and its `sun.awt.geom` machinery, `AffineTransform`, `Path2D`, …); 9 % unused | converted to strict TypeScript without the unused classes, checked against OpenJDK 21; closes carry item 66 |

  The parser's hole is fixed first, before the rest of the wave, since it is live in the dev editor today.

### 10. Order of work (the fork's part)

1. The XML reader's hole (section 8), first.
2. The libraries wave in the fork (section 8, the table): our own TypeScript for every library function the editor uses.
3. The page-code wave in the fork (section 8), with the dev mock of the contract.
4. The fork is then checked fit to be public (history, licences, nothing private) and published as an unofficial community fork
   linking to upstream; its host backend stays private.
