// Reads tests/unit/fixtures/photo-aspect-ratio/java-output.txt (printed by OpenJDK 21 on bb90e71; the Java program is its "#" lines):
// what Java's Math.round(float) gives for the quotient and the product the photo and video controllers compute.
//   ratios: Map of AspectRatio constant name -> { width: heights for the widths 1..5000, height: widths for the heights 1..5000 }
//   views:  Map of the raw int bits of a float 3D view ratio -> { width: heights for the widths 1..300, height: widths for the heights 1..300 }
import fs from 'node:fs';

const text = fs.readFileSync(new URL('../fixtures/photo-aspect-ratio/java-output.txt', import.meta.url), 'utf8');
const numbers = (list) => list.split(',').map(Number);

export const ratios = new Map();
export const views = new Map();
for (const line of text.split('\n')) {
  if (line === '' || line.startsWith('#')) {
    continue;
  }
  const [kind, key, list] = line.split(' ');
  const entry = (kind.startsWith('A') ? ratios : views);
  const id = kind.startsWith('A') ? key : Number(key);
  const sizes = entry.get(id) ?? {};
  sizes[kind.endsWith('W') ? 'width' : 'height'] = numbers(list);
  entry.set(id, sizes);
}

/** The float whose raw int bits are <code>bits</code>, as <code>Float.intBitsToFloat</code> reads them. */
export function floatOfBits(bits) {
  const view = new DataView(new ArrayBuffer(4));
  view.setInt32(0, bits);
  return view.getFloat32(0);
}
