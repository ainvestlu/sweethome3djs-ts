// bin/lib/ascii-check.mjs: the ASCII check bin/check-build runs on the bridges' bundle, sh3djs/dist/lib/core.min.js (plan 4's
// ruling "Only core.min.js is checked for ASCII", docs/REFACTOR.md): a host serving the bundle without a UTF-8 charset could misread a
// non-ASCII byte. `node bin/lib/ascii-check.mjs <file>` prints each line holding a byte above 0x7F as `<line>:<text>` (cut to 200
// characters) on stderr and exits 1; it exits 2 when the file cannot be read, and 0 when every byte is ASCII.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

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
  const file = process.argv[2];
  let bytes;
  try {
    bytes = readFileSync(file);
  } catch (error) {
    console.error(`ascii-check: cannot read ${file}: ${error.message}`);
    process.exit(2);
  }
  const lines = nonAsciiLines(bytes);
  for (const [number, text] of lines) console.error(`${number}:${text}`.slice(0, 200));
  process.exit(lines.length > 0 ? 1 : 0);
}
