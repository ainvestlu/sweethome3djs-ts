// tests/unit/support/zip-name-cases.mjs: the archives of tests/unit/fixtures/zip/names/, whose central directory holds a name or a
// comment that is, or is not, valid UTF-8, with the UTF-8 flag (bit 11) set or not. zip-read.test.mjs compares what OpenJDK 21's
// java.util.zip.ZipFile does with each (names/java-output.txt) to what ZipArchive does. Regenerate the files with
//   node tests/unit/support/zip-name-cases.mjs
// and the output as its `#` lines say.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { zipOf } from './zip-builder.mjs';

/** id: [the name's bytes, the general purpose flags, the central directory comment (or undefined)] */
export const NAME_CASES = {
  'valid-noflag': [Buffer.from('añ€', 'utf8'), 0, undefined],
  'valid-flag': [Buffer.from('añ€', 'utf8'), 0x0800, undefined],
  'invalid-flag': [Buffer.from([0x61, 0xc3, 0x28, 0x62]), 0x0800, undefined],
  'invalid-noflag': [Buffer.from([0x61, 0xc3, 0x28, 0x62]), 0, undefined],
  'latin1-noflag': [Buffer.from([0x61, 0xe9, 0x62]), 0, undefined],
  'surrogate-flag': [Buffer.from([0x61, 0xed, 0xa0, 0x80, 0x62]), 0x0800, undefined],
  'overlong-flag': [Buffer.from([0x61, 0xc0, 0x80, 0x62]), 0x0800, undefined],
  'invalid-comment': [Buffer.from('a'), 0x0800, Buffer.from([0xc3, 0x28])],
};

export const nameArchive = (id) => {
  const [nameBytes, flags, comment] = NAME_CASES[id];
  return zipOf([{ nameBytes, name: '', flags, comment, data: Buffer.from('x'), method: 0 }]);
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const directory = fileURLToPath(new URL('../fixtures/zip/names/', import.meta.url));
  for (const id of Object.keys(NAME_CASES)) writeFileSync(`${directory}names-${id}.zip`, nameArchive(id));
}
