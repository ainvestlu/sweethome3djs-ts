// tests/unit/support/zip-call-site-cases.mjs: the archives of tests/unit/fixtures/zip/call-sites/, one per behaviour the zip library
// changed at the editor's call sites (tests/unit/core/ZipCallSites.test.mjs, defects 571-576 of docs/FORK.md). OpenJDK 21's
// java.util.zip.ZipFile reads each (call-sites/java-output.txt) and ZipArchive does the same. Regenerate the files with
//   node tests/unit/support/zip-call-site-cases.mjs
// and the output as the `#java:` lines of java-output.txt say.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { crc32 } from 'node:zlib';
import { zipOf } from './zip-builder.mjs';

const HOME = Buffer.from('<?xml version="1.0"?><home version="7400" name="ñ"/>');
const OBJ = Buffer.from('v 0 0 0\nv 1 0 0\nv 0 1 0\nf 1 2 3\n');

/** id: the archive's bytes */
export const CALL_SITE_CASES = {
  // JSZip did not check the CRC-32 or the size of what it inflated
  'bad-crc': zipOf([{ name: 'Home.xml', data: HOME, crc: crc32(HOME) ^ 0x5a5a5a5a }]),
  'bad-size': zipOf([{ name: 'Home.xml', data: HOME, size: HOME.length - 3 }]),
  // JSZip took the DOS directory bit (0x10) of the external attributes for a folder; java.util.zip takes only a trailing slash
  'dos-directory-bit': zipOf([{ name: 'model.obj', data: OBJ, externalAttributes: 0x10 }]),
  // JSZip kept its entries in a plain object: this name broke its file(regexp)
  'has-own-property': zipOf([{ name: 'hasOwnProperty', data: Buffer.from('x') }, { name: 'a.obj', data: OBJ }]),
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const directory = fileURLToPath(new URL('../fixtures/zip/call-sites/', import.meta.url));
  for (const [id, bytes] of Object.entries(CALL_SITE_CASES)) writeFileSync(`${directory}${id}.zip`, bytes);
}
