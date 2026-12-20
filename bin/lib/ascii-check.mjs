// bin/lib/ascii-check.mjs: the ASCII check bin/check-build runs on the bundles of ASCII_BUNDLES (plan 4's ruling "Only core.min.js is
// checked for ASCII", docs/REFACTOR.md, widened by P3b-I): a host serving a bundle without a UTF-8 charset could misread a non-ASCII
// byte. `node bin/lib/ascii-check.mjs <file>` prints each line holding a byte above 0x7F as `<line>:<text>` (cut to 200
// characters) on stderr and exits 1; it exits 2 when the file cannot be read, and 0 when every byte is ASCII.
// `node bin/lib/ascii-check.mjs --bundles <dist/lib folder>` does that for each of ASCII_BUNDLES, each line as `<bundle>:<line>:<text>`.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * The bundles of dist/lib that hold ASCII only (measured at the base of plan 3b): the bridges, the zip library, the recorder worker, graphics2d,
 * the triangulator and three.min.js (esbuild --charset=ascii). Not sweethome3d.min.js: the compiled logic project, JSViewFactory.js and toolkit.js hold raw accented letters in
 * their regexes and strings.
 */
export const ASCII_BUNDLES = ['core.min.js', 'zip.min.js', 'recorderworker.min.js', 'graphics2d.min.js', 'triangulator.min.js', 'three.min.js'];

/** The lines of <bytes> (a Buffer) holding a byte above 0x7F, each as [its 1-based number, its text decoded as UTF-8]. */
export function nonAsciiLines(bytes) {
  const lines = [];
  let number = 1;
  let start = 0;
  let found = false;
  for (let i = 0; i <= bytes.length; i++) {
    if (i === bytes.length || bytes[i] === 0x0a) {
      if (found) lines.push([number, bytes.subarray(start, i).toString('utf8')]);
      number++;
      start = i + 1;
      found = false;
    } else if (bytes[i] > 0x7f) {
      found = true;
    }
  }
  return lines;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const bundles = process.argv[2] === '--bundles';
  const files = bundles ? ASCII_BUNDLES.map((name) => [name, join(process.argv[3], name)]) : [[null, process.argv[2]]];
  let found = false;
  for (const [name, file] of files) {
    let bytes;
    try {
      bytes = readFileSync(file);
    } catch (error) {
      console.error(`ascii-check: cannot read ${file}: ${error.message}`);
      process.exit(2);
    }
    for (const [number, text] of nonAsciiLines(bytes)) {
      console.error(`${name === null ? '' : `${name}:`}${number}:${text}`.slice(0, 200));
      found = true;
    }
  }
  process.exit(found ? 1 : 0);
}
