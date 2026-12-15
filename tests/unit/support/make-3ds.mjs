// The 3DS files of tests/unit/fixtures/page/models/3ds-box and 3ds-truncated (page-code wave, plan 5, Task 1, ruling P5-E): written by hand from the
// 3DS chunk layout (a chunk is a little-endian uint16 id, a uint32 length that counts its own 6 header bytes, then its data or its sub-chunks), so
// that no tool's output is in the corpus. `node tests/unit/support/make-3ds.mjs` rewrites the two files; the test of the corpus checks the
// committed bytes are what this prints. The helpers (`chunk`, `u16`, `u32`, `f32`, `text`) are exported for tests/unit/support/max3ds-cases.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const chunk = (id, ...parts) => {
  const data = Buffer.concat(parts);
  const header = Buffer.alloc(6);
  header.writeUInt16LE(id, 0);
  header.writeUInt32LE(6 + data.length, 2);
  return Buffer.concat([header, data]);
};
export const u16 = (v) => { const b = Buffer.alloc(2); b.writeUInt16LE(v); return b; };
export const u32 = (v) => { const b = Buffer.alloc(4); b.writeUInt32LE(v); return b; };
export const f32 = (...values) => { const b = Buffer.alloc(4 * values.length); values.forEach((v, i) => b.writeFloatLE(v, 4 * i)); return b; };
export const text = (s) => Buffer.from(`${s}\0`, 'latin1');

// A box of 10 x 10 x 10 with 12 faces, texture coordinates for its 8 corners and one material, "paint"
const CORNERS = [[0, 0, 0], [10, 0, 0], [10, 10, 0], [0, 10, 0], [0, 0, 10], [10, 0, 10], [10, 10, 10], [0, 10, 10]];
const FACES = [[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [1, 2, 6], [1, 6, 5], [2, 3, 7], [2, 7, 6], [3, 0, 4], [3, 4, 7]];

export function box3ds() {
  const mesh = chunk(0x4100,
    chunk(0x4110, u16(CORNERS.length), f32(...CORNERS.flat())),
    chunk(0x4120, u16(FACES.length), ...FACES.map(([a, b, c]) => Buffer.concat([u16(a), u16(b), u16(c), u16(0)])),
      chunk(0x4130, text('paint'), u16(FACES.length), ...FACES.map((_, i) => u16(i)))),
    chunk(0x4140, u16(CORNERS.length), f32(...CORNERS.flatMap(([x, y]) => [x / 10, y / 10]))));
  const material = chunk(0xAFFF, chunk(0xA000, text('paint')), chunk(0xA020, chunk(0x0011, Buffer.from([200, 120, 40]))));
  return chunk(0x4D4D, chunk(0x0002, u32(3)),
    chunk(0x3D3D, chunk(0x3D3E, u32(3)), chunk(0x0100, f32(1)), material, chunk(0x4000, text('box'), mesh)));
}

/** The same file cut inside the face array's chunk: its header promises more bytes than the file holds. */
export const truncated3ds = () => box3ds().subarray(0, 300);

const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'fixtures', 'page', 'models');
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  fs.writeFileSync(path.join(DIR, '3ds-box', 'model.3ds'), box3ds());
  fs.writeFileSync(path.join(DIR, '3ds-truncated', 'model.3ds'), truncated3ds());
}
