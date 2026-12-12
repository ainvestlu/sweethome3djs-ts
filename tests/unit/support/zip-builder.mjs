// tests/unit/support/zip-builder.mjs: hand-made zip archives and deflate streams for the zip library's tests (zip-read.test.mjs,
// zip-write.test.mjs). The reference compressor is node:zlib (ruling L1-C); every field a test wants to falsify can be overridden.
import { deflateRawSync } from 'node:zlib';
import { crc32 } from 'node:zlib';

const u16 = (value) => Buffer.from([value & 0xff, (value >>> 8) & 0xff]);
const u32 = (value) => Buffer.from([value & 0xff, (value >>> 8) & 0xff, (value >>> 16) & 0xff, (value >>> 24) & 0xff]);

/**
 * Builds a zip archive. Each entry: { name (or nameBytes, raw), comment (a Buffer, central directory only), data (Buffer), method (8, or 0 to store), packed (the stored bytes instead of the
 * compressed data), flags, crc, size, compressedSize (the header fields instead of the true values), extra, externalAttributes (central directory only) }.
 * Options: { comment, entryCount, disks, directoryOffset, directorySize, locator (a zip64 locator before the end record) }.
 */
export function zipOf(entries, options = {}) {
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const entry of entries) {
    const data = entry.data ?? Buffer.alloc(0);
    const method = entry.method ?? 8;
    const packed = entry.packed ?? (method === 8 ? deflateRawSync(data) : data);
    const name = entry.nameBytes ?? Buffer.from(entry.name, 'utf8');
    const extra = entry.extra ?? Buffer.alloc(0);
    const crc = entry.crc ?? crc32(data);
    const size = entry.size ?? data.length;
    const compressedSize = entry.compressedSize ?? packed.length;
    const flags = entry.flags ?? 0x0800;
    const fields = [u16(method), u16(0), u16(0x21), u32(crc), u32(compressedSize), u32(size), u16(name.length)];
    const local = Buffer.concat([u32(0x04034b50), u16(20), u16(flags), ...fields, u16(extra.length), name, extra, packed]);
    centrals.push(Buffer.concat([u32(0x02014b50), u16(20), u16(20), u16(flags), ...fields, u16(extra.length), u16(entry.comment?.length ?? 0), u16(0), u16(0),
      u32(entry.externalAttributes ?? 0), u32(offset), name, extra, entry.comment ?? Buffer.alloc(0)]));
    locals.push(local);
    offset += local.length;
  }
  const directory = Buffer.concat(centrals);
  const comment = Buffer.from(options.comment ?? '', 'utf8');
  const end = Buffer.concat([u32(0x06054b50), u16(options.disks ?? 0), u16(options.disks ?? 0), u16(options.entryCount ?? entries.length),
    u16(options.entryCount ?? entries.length), u32(options.directorySize ?? directory.length),
    u32(options.directoryOffset ?? offset), u16(comment.length), comment]);
  return Buffer.concat([...locals, directory, options.locator ? Buffer.concat([u32(0x07064b50), Buffer.alloc(16)]) : Buffer.alloc(0), end]);
}

/** Writes bits as deflate reads them: values least significant bit first, Huffman codes most significant bit first. */
export class Bits {
  constructor() {
    this.bits = [];
  }

  /** The low `count` bits of `value`, least significant first (a block header, extra bits, a stored length). */
  value(value, count) {
    for (let i = 0; i < count; i++) this.bits.push((value >> i) & 1);
    return this;
  }

  /** A Huffman code of `length` bits, most significant bit first. */
  code(code, length) {
    for (let i = length - 1; i >= 0; i--) this.bits.push((code >> i) & 1);
    return this;
  }

  /** A symbol of the fixed literal/length code of RFC 1951 (section 3.2.6). */
  fixed(symbol) {
    if (symbol < 144) return this.code(0x30 + symbol, 8);
    if (symbol < 256) return this.code(0x190 + symbol - 144, 9);
    if (symbol < 280) return this.code(symbol - 256, 7);
    return this.code(0xc0 + symbol - 280, 8);
  }

  /** Pads to a byte boundary with zero bits. */
  align() {
    while (this.bits.length % 8 !== 0) this.bits.push(0);
    return this;
  }

  bytes() {
    const out = Buffer.alloc(Math.ceil(this.bits.length / 8));
    this.bits.forEach((bit, i) => {
      out[i >> 3] |= bit << (i & 7);
    });
    return out;
  }
}

/** The canonical Huffman codes (most significant bit first) of the code lengths, as RFC 1951 section 3.2.2 gives them. */
export function canonicalCodes(lengths) {
  const counts = new Array(16).fill(0);
  for (const length of lengths) if (length > 0) counts[length]++;
  const next = new Array(17).fill(0);
  let code = 0;
  for (let length = 1; length <= 15; length++) {
    code = (code + counts[length - 1]) << 1;
    next[length] = code;
  }
  return lengths.map((length) => (length > 0 ? next[length]++ : 0));
}

/**
 * Writes the header of a dynamic block (RFC 1951 section 3.2.7) whose literal/length lengths are `literalLengths` (257 or more) and
 * distance lengths `distanceLengths` (1 or more), each coded by its own symbol of a complete code length code (at least two
 * distinct values). Returns the codes of both alphabets for the body.
 */
export function dynamicHeader(bits, final, literalLengths, distanceLengths) {
  const order = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
  const all = [...literalLengths, ...distanceLengths];
  const symbols = [...new Set(all)].sort((a, b) => a - b);
  const width = Math.ceil(Math.log2(symbols.length));
  const short = (1 << width) - symbols.length;
  const codeLengths = new Array(19).fill(0);
  symbols.forEach((symbol, i) => {
    codeLengths[symbol] = i < short ? width - 1 : width;
  });
  const codes = canonicalCodes(codeLengths);
  bits.value(final, 1).value(2, 2).value(literalLengths.length - 257, 5).value(distanceLengths.length - 1, 5).value(15, 4);
  for (const symbol of order) bits.value(codeLengths[symbol], 3);
  for (const length of all) bits.code(codes[length], codeLengths[length]);
  return { literals: canonicalCodes(literalLengths), distances: canonicalCodes(distanceLengths) };
}
