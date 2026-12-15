// The archives a save of HomeRecorder writes, as the base wrote them (page-code wave, plan 4, Task 6, review I-1): the homes saved, and the way to make the fixtures again.
//
// `ARCHIVE_CASES` is what tests/unit/page/HomeRecorderArchives.test.mjs saves at head and compares byte for byte with tests/unit/fixtures/page/home-recorder/<name>.zip, which
// were written by the JavaScript HomeRecorder at 9966dba (the commit before Task 6), with the clock frozen. To make them again from the base:
//   git archive 9966dba | tar -x -C <base-tree>; ln -s <repo>/node_modules <base-tree>/node_modules
//   node tests/unit/support/home-recorder-archives.mjs <base-tree> tests/unit/fixtures/page/home-recorder
// (the cases are plain data and calls of the page, which the two trees share). Nothing here reads a module of its own tree except for that command line.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const FROZEN_TIME = Date.UTC(2026, 11, 15, 10, 0, 0);
export const STUBS = ['asyncXMLHttpRequest', 'crypto', 'blob', 'document', 'localStorage', 'indexedDB', 'clock'];
const ORIGIN = 'https://files.test';

/** Makes the request stub serve the blob: URLs a recorder makes itself (the listing of a cache digests the blobs it builds), as a browser does. */
export function serveObjectUrls(page) {
  const objectUrls = page.URL;
    page.URL = {
      createObjectURL: (blob) => {
        const url = objectUrls.createObjectURL(blob);
        if (blob.type === 'text/failing') {
          // a blob whose request fails, as a browser's can
          page.xhr.failures.add(url);
        } else {
          blob.arrayBuffer().then((bytes) => page.xhr.files.set(url, Buffer.from(bytes)));
        }
        return url;
      },
      revokeObjectURL: (url) => objectUrls.revokeObjectURL(url),
    };
}

/** `kit` is { catalogPiece, zipOf, javaHome } from the tree the cases run in. Each case: { name, configuration, worker (the same bytes with a worker), build(page, kit) → home }. */
function blobOf(page, text) {
  const content = new page.BlobURLContent(new page.Blob([text], { type: 'application/octet-stream' }));
  page.xhr.files.set(content.getURL(), Buffer.from(text));
  return content;
}

function homeOf(page, kit, contentsOfPieces) {
  const home = new page.Home(250);
  contentsOfPieces.forEach((contents, index) => {
    const piece = new page.HomePieceOfFurniture(`piece-${index}`, kit.catalogPiece(page, { id: `x#stool${index}`, name: `Stool ${index}`, width: 35, depth: 35, height: 65 }));
    piece.setIcon(contents[0]);
    piece.setPlanIcon(contents[1]);
    piece.setModel(contents[2]);
    home.addPieceOfFurniture(piece);
  });
  return home;
}

const twoPieces = (page, kit) => homeOf(page, kit, [
  [blobOf(page, 'icon A '.repeat(8)), blobOf(page, 'plan B'), blobOf(page, 'model C '.repeat(30))],
  // the same icon again: one entry for both
  [blobOf(page, 'icon A '.repeat(8)), blobOf(page, 'plan B2'), blobOf(page, 'model D')],
]);

export const ARCHIVE_CASES = [
  { name: 'blobs-level-9', configuration: { compressionLevel: 9 }, worker: true, build: twoPieces },
  { name: 'blobs-level-0', configuration: { compressionLevel: 0 }, worker: true, build: twoPieces },
  { name: 'blobs-base64', configuration: { writeDataType: 'base64' }, worker: true, build: twoPieces },
  { name: 'no-contents', configuration: {}, worker: true, build: (page) => new page.Home(250) },
  {
    // a plain url, a url inside a zip (the entries of the zip come after the home's) and a blob
    name: 'urls-and-zip-entries',
    configuration: { includeAllContent: true },
    // not through the worker: the entries of a zip come when the zip is read, which is at once in the page (its digest read it) and later in the worker, so the order of the entries differs
    // (at the base too: the order of the entries follows the order the contents are ready)
    worker: false,
    build: (page, kit) => {
      page.xhr.files.set(`${ORIGIN}/model.zip`, kit.zipOf([{ name: 'model.obj', data: Buffer.from('v 0 0 0') }, { name: 'model.mtl', data: Buffer.from('newmtl') }]));
      page.xhr.files.set(`${ORIGIN}/plain.png`, Buffer.from([0x89, 0x50, 0x4e, 0x47, 1, 2, 3]));
      return homeOf(page, kit, [[page.URLContent.fromURL(`${ORIGIN}/plain.png`), blobOf(page, 'plan'), page.URLContent.fromURL(`jar:${ORIGIN}/model.zip!/model.obj`)]]);
    },
  },
  {
    name: 'simple-url',
    configuration: { includeAllContent: true },
    worker: true,
    build: (page, kit) => {
      page.xhr.files.set(`${ORIGIN}/s.zip`, kit.zipOf([{ name: 'entry', data: Buffer.from('simple') }]));
      return homeOf(page, kit, [[new page.SimpleURLContent(`jar:${ORIGIN}/s.zip!/entry`), blobOf(page, 'plan'), blobOf(page, 'model')]]);
    },
  },
  {
    // a remote content is left out of a save that does not include all content
    name: 'remote-left-out',
    configuration: {},
    worker: true,
    build: (page, kit) => {
      page.xhr.files.set(`${ORIGIN}/x`, Buffer.from('remote'));
      return homeOf(page, kit, [[page.URLContent.fromURL(`${ORIGIN}/x`), blobOf(page, 'p'), blobOf(page, 'm')]]);
    },
  },
  {
    // a home file written by the Java editor, read and saved again: its directories and files keep their entries (no worker: the home file is read from the page's zip cache)
    name: 'java-home-saved-again',
    configuration: { compressionLevel: 9 },
    worker: false,
    build: null,
  },
];

/** The page the cases run on, with the clock frozen. */
export function framePage(loadCore) {
  const page = loadCore({ stubs: STUBS });
  page.Locales.setDefault('en');
  page.clock.now = FROZEN_TIME;
  return page;
}

async function settle(page, rounds = 30) {
  for (let round = 0; round < rounds; round++) {
    await new Promise((resolve) => setImmediate(resolve));
    page.xhr.flush();
    page.indexedDB?.flush();
  }
}

/** The home of a case, read first for the Java home. */
export async function homeOfCase(page, kit, archiveCase) {
  if (archiveCase.build !== null) {
    return archiveCase.build(page, kit);
  }
  const url = `${ORIGIN}/java.sh3d`;
  page.xhr.files.set(url, kit.javaHome);
  let home = null;
  new page.HomeRecorder().readHome(url, { homeLoaded: (read) => { home = read; }, homeError: (error) => { throw new Error(String(error)); } });
  await settle(page);
  return home;
}

/** The bytes a save of `home` tells (a Buffer), or the error told. */
export async function saveBytes(page, home, configuration) {
  let told = null;
  new page.HomeRecorder({ writeDataType: 'uint8array', ...configuration }).writeHome(home, 'saved.sh3x', {
    homeSaved: (savedHome, data) => { told = data; },
    homeError: (status, error) => { told = new Error(String(error)); },
  });
  await settle(page);
  if (told === null || told instanceof Error) {
    throw told ?? new Error('the save told nothing');
  }
  return typeof told === 'string' ? Buffer.from(told, 'base64') : Buffer.from(told);
}

// The command line: the fixtures of a tree
if (process.argv[1] !== undefined && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url) && process.argv.length === 4) {
  const [tree, outDir] = [path.resolve(process.argv[2]), path.resolve(process.argv[3])];
  const { loadCore } = await import(pathToFileURL(path.join(tree, 'tests/unit/support/core.mjs')));
  const { zipOf } = await import(pathToFileURL(path.join(tree, 'tests/unit/support/zip-builder.mjs')));
  const { catalogPiece } = await import(pathToFileURL(path.join(tree, 'tests/unit/core/golden/homes.mjs')));
  const javaHome = fs.readFileSync(path.join(tree, 'tests/unit/fixtures/zip/home-file-recorder/home.sh3d'));
  fs.mkdirSync(outDir, { recursive: true });
  for (const archiveCase of ARCHIVE_CASES) {
    const page = framePage(loadCore);
    const kit = { catalogPiece, zipOf, javaHome };
    const home = await homeOfCase(page, kit, archiveCase);
    fs.writeFileSync(path.join(outDir, `${archiveCase.name}.zip`), await saveBytes(page, home, archiveCase.configuration));
  }
}
