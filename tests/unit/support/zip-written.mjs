// tests/unit/support/zip-written.mjs: the archives of tests/unit/fixtures/zip/written/, made by our ZipWriter from fixed inputs
// (zip-write.test.mjs checks that the committed files are what the writer makes today, and that OpenJDK 21 lists them as the test
// expects: tests/unit/fixtures/zip/written/listing.txt). Regenerate the files with
//   node tests/unit/support/core.mjs && node tests/unit/support/zip-written.mjs
// and then the listing as its `#` lines say.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadCore } from './core.mjs';

export const WRITTEN_TIME = new Date(Date.UTC(2023, 10, 14, 22, 13, 20));

const text = (lines, line) => Buffer.from(Array.from({ length: lines }, (_, i) => line.replace('N', String(i))).join('\n'));
const noise = (size, seed) => {
  const bytes = Buffer.alloc(size);
  let state = seed;
  for (let i = 0; i < size; i++) {
    state = (Math.imul(state, 1103515245) + 12345) >>> 0;
    bytes[i] = state >>> 24;
  }
  return bytes;
};

/** The inputs of each archive: [name, data, level] in the order added. */
export const WRITTEN_INPUTS = {
  // the layout of a home: Home.xml, ContentDigests, content entries of several kinds
  'home.zip': [
    ['Home.xml', text(300, "<piece id='piece-N' name='Mesa de casa ñandú N' x='N.5' y='7.25' angle='1.5707964'/>"), 6],
    ['ContentDigests', 'ContentDigests-Version: 1.0\n\nName: 0\nSHA-1-Digest: AAAAAAAAAAAAAAAAAAAAAAAAAAA=\n\n', 6],
    ['0', noise(5000, 1), 6],
    ['1/model.obj', text(900, 'v 0.N 1.N 2.N'), 6],
    ['2', new Uint8Array(0), 6],
  ],
  // every level on one text, a stored entry, a string, an ArrayBuffer, names that need UTF-8
  'levels.zip': [
    ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((level) => [`level-${level}.txt`, text(500, 'línea N: el rápido zorro marrón salta sobre el perro perezoso'), level]),
    ['ñandú €/é.txt', 'accents and 𝄞', 5],
    ['incompressible.bin', noise(3000, 7), 9],
  ],
};

export function writtenArchives(page) {
  const out = {};
  for (const [file, inputs] of Object.entries(WRITTEN_INPUTS)) {
    const writer = new page.ZipWriter();
    for (const [name, data, level] of inputs) {
      writer.add(name, typeof data === 'string' ? data : new Uint8Array(data), level);
    }
    out[file] = Buffer.from(writer.toBytes(WRITTEN_TIME));
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const directory = fileURLToPath(new URL('../fixtures/zip/written/', import.meta.url));
  for (const [file, bytes] of Object.entries(writtenArchives(loadCore()))) {
    writeFileSync(directory + file, bytes);
    console.log(`${directory}${file}: ${bytes.length} bytes`);
  }
}
