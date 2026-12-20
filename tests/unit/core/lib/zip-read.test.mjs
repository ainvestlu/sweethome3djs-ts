// Unit tests of the zip reader of sh3djs/src/core/lib/zip (Crc32, Utf8, HuffmanTable, Inflater, ZipEntry, ZipArchive, ZipLimits,
// ZipException; the libraries wave, plan 1, Task 4, ruling L1-F). Expected values never come from our code (ruling L1-C):
// node:zlib for deflate streams (deflateRawSync) and for CRC-32 (zlib.crc32), TextEncoder/TextDecoder for UTF-8, and OpenJDK 21's
// java.util.zip for archives (tests/unit/fixtures/zip/java-archives.txt: the program that wrote them and the listing it printed).
// Archives and streams with a falsified field are made by tests/unit/support/zip-builder.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { constants, crc32, deflateRawSync, inflateRawSync } from 'node:zlib';
import { loadCore, pageErrorClass, plain } from '../../support/core.mjs';
import { NAME_CASES, nameArchive } from '../../support/zip-name-cases.mjs';
import { Bits, dynamicHeader as dynamicBlockHeader, zipOf } from '../../support/zip-builder.mjs';

const page = loadCore();
const PageObject = vm.runInContext('Object', page);
const { Crc32, Utf8, Inflater, ZipArchive, ZipLimits, ZipException } = page;
const FIXTURES = fileURLToPath(new URL('../../fixtures/zip/', import.meta.url));

// The page's typed arrays are another realm's: compare through Buffers
const buffer = (bytes) => Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
const view = (data) => new Uint8Array(data.buffer, data.byteOffset, data.length);
const refuses = (action, message) => assert.throws(action, (error) => error instanceof ZipException && message.test(error.message), String(message));

// Deterministic data: compressible text and incompressible bytes
const text = (lines) => Buffer.from(Array.from({ length: lines }, (_, i) => `<wall id="wall-${i}" x="${i * 7 % 1000}" y="${i % 31}"/>\n`).join(''));
const noise = (size, seed) => {
  const bytes = Buffer.alloc(size);
  let state = seed;
  for (let i = 0; i < size; i++) {
    state = (Math.imul(state, 1103515245) + 12345) >>> 0;
    bytes[i] = state >>> 24;
  }
  return bytes;
};

test('ZipException is an Error of its own class carrying its message', () => {
  const exception = new ZipException('boom');
  assert.ok(exception instanceof ZipException);
  assert.ok(exception instanceof pageErrorClass(page));
  assert.equal(exception.message, 'boom');
});

test('ZipLimits holds 10 000 entries and 256 MiB by default (ruling L1-F) and what it is given otherwise', () => {
  const limits = new ZipLimits();
  assert.deepEqual([limits.maxEntries, limits.maxTotalSize], [10000, 256 * 1024 * 1024]);
  const custom = new ZipLimits(3, 99);
  assert.deepEqual([custom.maxEntries, custom.maxTotalSize], [3, 99]);
});

test('Crc32.of equals node:zlib.crc32 (check value 0xCBF43926 for "123456789")', () => {
  assert.equal(Crc32.of(view(Buffer.from('123456789'))), 0xcbf43926);
  assert.equal(Crc32.of(new Uint8Array(0)), 0);
  for (const size of [1, 2, 3, 255, 256, 1000, 65537, 1 << 20]) {
    const data = randomBytes(size);
    assert.equal(Crc32.of(view(data)), crc32(data), `${size} bytes`);
  }
});

test('Utf8.decode and Utf8.encode equal TextDecoder and TextEncoder, replacement characters included', () => {
  const decoder = new TextDecoder('utf-8', { ignoreBOM: true });
  const samples = ['', 'a', 'ñandú é € 𝄞 \u{10FFFF}', '﻿bom', '\0\x7f', 'x'.repeat(20000), 'é'.repeat(9000)];
  for (const sample of samples) {
    const bytes = new TextEncoder().encode(sample);
    assert.equal(Utf8.decode(view(Buffer.from(bytes))), sample);
    assert.deepEqual(buffer(Utf8.encode(sample)), Buffer.from(bytes));
  }
  // invalid sequences: every one-, two- and three-byte prefix of the awkward lead bytes, and random bytes
  const awkward = [0x80, 0xbf, 0xc0, 0xc1, 0xc2, 0xdf, 0xe0, 0xe1, 0xed, 0xef, 0xf0, 0xf1, 0xf4, 0xf5, 0xff, 0x9f, 0xa0, 0x8f, 0x90, 0x41];
  for (const a of awkward) {
    for (const b of awkward) {
      for (const c of awkward) {
        const bytes = Buffer.from([a, b, c, 0x41]);
        assert.equal(Utf8.decode(view(bytes)), decoder.decode(bytes), bytes.toString('hex'));
      }
    }
  }
  for (let round = 0; round < 200; round++) {
    const bytes = randomBytes(64);
    assert.equal(Utf8.decode(view(bytes)), decoder.decode(bytes), bytes.toString('hex'));
  }
  // a lone surrogate, high then not low, or low first, encodes as U+FFFD
  for (const sample of ['\ud800', 'a\ud800b', '\udc00', '\ud800𐀀', '\udbff']) {
    assert.deepEqual(buffer(Utf8.encode(sample)), Buffer.from(new TextEncoder().encode(sample)), JSON.stringify(sample));
  }
});

test('Utf8.decode with fatal true refuses exactly what TextDecoder({ fatal: true }) refuses', () => {
  const strict = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
  const verdict = (action) => {
    try {
      return action();
    } catch {
      return 'refused';
    }
  };
  const awkward = [0x80, 0xc0, 0xc2, 0xe0, 0xed, 0xf0, 0xf4, 0xf5, 0xff, 0xa0, 0x9f, 0x8f, 0x41, 0xef, 0xbf, 0xbd];
  for (const a of awkward) {
    for (const b of awkward) {
      for (const c of awkward) {
        const bytes = Buffer.from([a, b, c]);
        assert.equal(verdict(() => Utf8.decode(view(bytes), true)), verdict(() => strict.decode(bytes)), bytes.toString('hex'));
      }
    }
  }
  // a U+FFFD that is really there is valid
  assert.equal(Utf8.decode(view(Buffer.from([0xef, 0xbf, 0xbd])), true), '\ufffd');
});

// Inflater against node:zlib: every level, every strategy, inputs of every shape
const INPUTS = {
  empty: Buffer.alloc(0),
  'one byte': Buffer.from([7]),
  text: text(3000),
  noise: noise(100000, 5),
  zeros: Buffer.alloc(300000),
  'repeating pattern': Buffer.from('abcabcabd'.repeat(20000)),
  'noise then text': Buffer.concat([noise(70000, 9), text(2000)]),
};

test('Inflater.inflate gives back what node:zlib.deflateRawSync made, at levels 0 to 9 (stored, fixed and dynamic blocks)', () => {
  for (const [name, input] of Object.entries(INPUTS)) {
    for (let level = 0; level <= 9; level++) {
      const packed = deflateRawSync(input, { level });
      assert.deepEqual(buffer(Inflater.inflate(view(packed), input.length)), input, `${name}, level ${level}`);
    }
  }
});

test('Inflater.inflate reads every zlib strategy (fixed, Huffman only, run length, filtered)', () => {
  for (const strategy of [constants.Z_FIXED, constants.Z_HUFFMAN_ONLY, constants.Z_RLE, constants.Z_FILTERED, constants.Z_DEFAULT_STRATEGY]) {
    for (const input of [INPUTS.text, INPUTS.noise, INPUTS.zeros]) {
      const packed = deflateRawSync(input, { strategy });
      assert.deepEqual(buffer(Inflater.inflate(view(packed), input.length)), input, `strategy ${strategy}`);
    }
  }
});

test('Inflater.inflate reads a stream that is a stored block, then a dynamic one, with the last block flag on the last only', () => {
  const stored = new Bits().value(0, 1).value(0, 2).align().value(3, 16).value(~3 & 0xffff, 16).bytes();
  const first = Buffer.concat([stored, Buffer.from('abc')]);
  const tail = new Bits().value(1, 1).value(1, 2).fixed(100).fixed(256).bytes();
  assert.equal(buffer(Inflater.inflate(view(Buffer.concat([first, tail])), 4)).toString(), 'abcd');
});

// Hand-made streams that must be refused, each for its own reason (RFC 1951)
const fixedBlock = (...symbols) => {
  const bits = new Bits().value(1, 1).value(1, 2);
  for (const symbol of symbols) bits.fixed(symbol);
  return bits;
};
const inflate = (bytes, size) => () => Inflater.inflate(view(bytes), size);

test('Inflater.inflate refuses a block type 3, a stored block whose length and complement disagree, and a truncated stored block', () => {
  refuses(inflate(new Bits().value(1, 1).value(3, 2).bytes(), 0), /invalid block type/);
  refuses(inflate(new Bits().value(1, 1).value(0, 2).align().value(3, 16).value(3, 16).bytes(), 3), /complement/);
  refuses(inflate(Buffer.concat([new Bits().value(1, 1).value(0, 2).align().value(5, 16).value(~5 & 0xffff, 16).bytes(), Buffer.from('ab')]), 5),
    /truncated/);
  refuses(inflate(Buffer.concat([new Bits().value(1, 1).value(0, 2).align().value(3, 16).value(~3 & 0xffff, 16).bytes(), Buffer.from('abc')]), 2),
    /longer than the declared size/);
});

test('Inflater.inflate refuses a stream that ends early, in a header, in a symbol or without its last block', () => {
  refuses(inflate(Buffer.alloc(0), 0), /unexpected end/);
  refuses(inflate(Buffer.from([0x03]), 0), /unexpected end/);
  // a non-final block only: the data ends where the next block's header is due
  refuses(inflate(new Bits().value(0, 1).value(1, 2).fixed(256).bytes(), 0), /unexpected end/);
});

test('Inflater.inflate refuses a fixed block that gives more bytes than declared (literals and matches) or fewer', () => {
  refuses(inflate(fixedBlock(97, 97, 256).bytes(), 1), /more bytes than the declared size/);
  // 'a' then a match of length 3 at distance 1 (symbol 257, distance code 0): 4 bytes
  refuses(inflate(fixedBlock(97, 257).code(0, 5).fixed(256).bytes(), 3), /more bytes than the declared size/);
  refuses(inflate(fixedBlock(97, 256).bytes(), 2), /not the declared 2/);
  assert.equal(buffer(Inflater.inflate(view(fixedBlock(97, 257).code(0, 5).fixed(256).bytes()), 4)).toString(), 'aaaa');
});

test('Inflater.inflate refuses a match that reaches before the start, length and distance codes that do not exist', () => {
  // 'a' then a match of length 3 at distance 2 (distance code 1)
  refuses(inflate(fixedBlock(97, 257).code(1, 5).fixed(256).bytes(), 4), /before the start/);
  refuses(inflate(fixedBlock(286).bytes(), 0), /invalid length code/);
  // the fixed distance code has 32 symbols of 5 bits, of which 30 and 31 never occur
  refuses(inflate(fixedBlock(97, 257).code(30, 5).fixed(256).bytes(), 4), /invalid distance code/);
});

// Dynamic blocks made by hand. The code length code gives 1 bit to two symbols, so each length is one bit: the lower symbol '0', the other '1'
const dynamicHeader = (literalCount, distanceCount, symbols, ...lengths) => {
  const order = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
  const bits = new Bits().value(1, 1).value(2, 2).value(literalCount - 257, 5).value(distanceCount - 1, 5).value(order.length - 4, 4);
  for (const symbol of order) bits.value(symbols.includes(symbol) ? 1 : 0, 3);
  return { bits, lengths };
};

test('Inflater.inflate refuses a dynamic block with too many codes, a bad repeat, an over-subscribed or missing end-of-block code', () => {
  refuses(inflate(new Bits().value(1, 1).value(2, 2).value(30, 5).value(0, 5).value(0, 4).bytes(), 0), /too many length or distance codes/);
  refuses(inflate(new Bits().value(1, 1).value(2, 2).value(0, 5).value(30, 5).value(0, 4).bytes(), 0), /too many length or distance codes/);
  // lengths coded with the symbols 0 ('0') and 16 ('1'): the first code length cannot repeat a previous one
  const { bits: repeatFirst } = dynamicHeader(257, 1, [0, 16]);
  refuses(inflate(repeatFirst.value(1, 1).bytes(), 0), /previous one before any/);
  // symbols 0 ('0') and 18 ('1'): 18 repeats a zero 11 to 138 times: 138 + 138 > 258
  const { bits: overflow } = dynamicHeader(257, 1, [0, 18]);
  refuses(inflate(overflow.value(1, 1).value(127, 7).value(1, 1).value(127, 7).bytes(), 0), /repeat past their count/);
  // symbols 0 and 8 ('0' and '1'): 257 codes of 8 bits do not fit in 8 bits
  const { bits: over } = dynamicHeader(257, 1, [0, 8]);
  for (let i = 0; i < 257; i++) over.value(1, 1);
  over.value(0, 1);
  refuses(inflate(over.bytes(), 0), /over-subscribed/);
  // 256 literals of 8 bits and no code for 256
  const { bits: noEnd } = dynamicHeader(257, 1, [0, 8]);
  for (let i = 0; i < 256; i++) noEnd.value(1, 1);
  noEnd.value(0, 1).value(0, 1);
  refuses(inflate(noEnd.bytes(), 0), /no end-of-block code/);
});

test('Inflater.inflate reads a dynamic block with one code and no distances, and refuses a bit pattern that no code starts with', () => {
  // symbols 0 ('0') and 1 ('1') code the lengths: 256 zeros, then a 1-bit code for symbol 256 (the end of block), no distance code
  const build = (final) => {
    const { bits } = dynamicHeader(257, 1, [0, 1]);
    for (let i = 0; i < 256; i++) bits.value(0, 1);
    bits.value(1, 1).value(0, 1);
    return bits.value(final, 1).bytes();
  };
  assert.equal(Inflater.inflate(view(build(0)), 0).length, 0);
  refuses(inflate(build(1), 0), /invalid Huffman code/);
});

// Codes of 15 bits (CPU: the table of every code of 15 bits would cost 32 768 entries per block) and the completeness rules of zlib
const LONG_LITERALS = Array.from({ length: 257 }, (_, symbol) => (symbol < 14 ? symbol + 1 : symbol === 14 || symbol === 256 ? 15 : 0));
const zlibRefuses = (bytes) => assert.throws(() => inflateRawSync(bytes), 'zlib refuses it too');

test('Inflater.inflate reads about 1 MB of dynamic blocks of 15-bit codes at once, as node:zlib does (no table of every code)', () => {
  const bits = new Bits();
  const emptyBlock = () => {
    const { literals } = dynamicBlockHeader(bits, 0, LONG_LITERALS, [1]);
    bits.code(literals[256], 15);
  };
  while (bits.bits.length < 8_000_000) emptyBlock();
  bits.value(1, 1).value(1, 2).fixed(256);
  const data = bits.bytes();
  assert.ok(data.length >= 1_000_000);
  assert.equal(inflateRawSync(data).length, 0);
  // the CPU time of this process, not the wall clock: the suites run side by side on every core, and a descheduled process must not fail a test about the cost of the algorithm
  const started = process.cpuUsage();
  assert.equal(Inflater.inflate(view(data), 0).length, 0);
  const used = process.cpuUsage(started);
  const elapsed = Math.round((used.user + used.system) / 1000);
  assert.ok(elapsed < 1000, `${data.length} bytes took ${elapsed} ms of CPU`);
  console.log(`# 15-bit dynamic blocks: ${data.length} bytes inflated in ${elapsed} ms`);
});

test('Inflater.inflate decodes literal codes of 10 to 15 bits (longer than the root table), and refuses a stream cut inside one', () => {
  const stream = (symbols) => {
    const bits = new Bits();
    const { literals } = dynamicBlockHeader(bits, 1, LONG_LITERALS, [1]);
    for (const symbol of symbols) bits.code(literals[symbol], LONG_LITERALS[symbol]);
    return bits.bytes();
  };
  const whole = stream([9, 13, 14, 3, 256]);
  assert.deepEqual(inflateRawSync(whole), Buffer.from([9, 13, 14, 3]));
  assert.deepEqual(buffer(Inflater.inflate(view(whole), 4)), Buffer.from([9, 13, 14, 3]));
  zlibRefuses(whole.subarray(0, whole.length - 1));
  refuses(inflate(whole.subarray(0, whole.length - 1), 4), /unexpected end/);
});

test('Inflater.inflate refuses an incomplete literal/length code, as node:zlib does (a lone code of one bit stays allowed)', () => {
  // three codes of 2 bits fill only three quarters of the code space
  const lengths = Array.from({ length: 257 }, (_, symbol) => (symbol >= 254 ? 2 : 0));
  const bits = new Bits();
  const { literals } = dynamicBlockHeader(bits, 1, lengths, [1]);
  bits.code(literals[256], 2);
  zlibRefuses(bits.bytes());
  refuses(inflate(bits.bytes(), 0), /incomplete Huffman code/);
});

test('Inflater.inflate refuses an incomplete code length code, as node:zlib does', () => {
  // one symbol of one bit: the order is 16 17 18 0: only the length 0 has a code
  const bits = new Bits().value(1, 1).value(2, 2).value(0, 5).value(0, 5).value(0, 4).value(0, 3).value(0, 3).value(0, 3).value(1, 3);
  zlibRefuses(bits.bytes());
  refuses(inflate(bits.bytes(), 0), /incomplete Huffman code/);
});

test('Inflater.inflate accepts a single distance code, as node:zlib does', () => {
  // a, a match of length 3 at distance 1 through the only distance code, the end of block
  const lengths = Array.from({ length: 259 }, (_, symbol) => ([97, 256, 257, 258].includes(symbol) ? 2 : 0));
  const bits = new Bits();
  const { literals } = dynamicBlockHeader(bits, 1, lengths, [1]);
  bits.code(literals[97], 2).code(literals[257], 2).code(0, 1).code(literals[256], 2);
  assert.equal(inflateRawSync(bits.bytes()).toString(), 'aaaa');
  assert.equal(buffer(Inflater.inflate(view(bits.bytes()), 4)).toString(), 'aaaa');
});

test('Inflater.inflate refuses a declared size that no stream of that length can give, before allocating it', () => {
  const packed = deflateRawSync(Buffer.alloc(1000));
  refuses(inflate(packed, packed.length * 1032 + 1), /more than a deflate stream of this length can give/);
});

// ZipArchive on archives written by OpenJDK 21 (java-archives.txt)
const listing = readFileSync(`${FIXTURES}java-archives.txt`, 'utf8').split('\n').filter((line) => line !== '' && !line.startsWith('#'))
  .map((line) => {
    const [archive, name, size, crcHex, method, digest] = line.split('\t');
    return { archive, name, size: Number(size), crc: parseInt(crcHex, 16), method: Number(method), digest };
  });
const archives = [...new Set(listing.map((row) => row.archive))];

test('ZipArchive.read opens the archives OpenJDK 21 wrote: each entry, its size, its CRC-32 and its bytes (java.util.zip.ZipFile listing)', () => {
  assert.equal(archives.length, 4);
  for (const archiveName of archives) {
    const archive = ZipArchive.read(view(readFileSync(`${FIXTURES}${archiveName}`)));
    for (const row of listing.filter((item) => item.archive === archiveName)) {
      const entry = archive.entry(row.name);
      assert.ok(entry !== null, `${archiveName} ${row.name}`);
      assert.equal(entry.name, row.name);
      const bytes = buffer(entry.bytes());
      assert.equal(bytes.length, row.size);
      assert.equal(crc32(bytes), row.crc);
      assert.equal(createHash('sha256').update(bytes).digest('hex'), row.digest, `${archiveName} ${row.name}`);
    }
  }
});

test('a home saved by the Java recorder layout opens, with its entries and their bytes (data descriptors, UTF-8 names)', () => {
  const file = readFileSync(`${FIXTURES}java-home-level9.zip`);
  // the Java wrote a data descriptor for every deflated entry: bit 3 of the general purpose flags of its first local header
  assert.equal(file.readUInt16LE(6) & 0x8, 0x8);
  assert.equal(file.readUInt32LE(14), 0, 'sizes and CRC are in the descriptor, not the local header');
  const archive = ZipArchive.read(view(file));
  const xml = archive.entry('Home.xml').text();
  assert.match(xml, /^<wall id='wall-0' name='Pared de la casa ñandú 0'/);
  assert.equal(xml.split('\n').length, 121);
  assert.equal(archive.entry('ContentDigests').text(), 'ContentDigests-Version: 1.0\n\nName: 0\nSHA-1-Digest: AAAAAAAAAAAAAAAAAAAAAAAAAAA=\n\n');
  assert.equal(archive.entry('2').bytes().length, 0);
  // the entries of a directory, in the order of the central directory, files only
  assert.deepEqual(plain(archive.entries(/^1\//).map((entry) => entry.name)), ['1/model.obj', '1/texture.jpg']);
  assert.deepEqual(plain(archive.entries(/.*/).map((entry) => entry.name)), ['Home.xml', 'ContentDigests', '0', '1/model.obj', '1/texture.jpg', '2']);
});

test('ZipArchive reads UTF-8 names, skips folders in entries() and reads a stored entry', () => {
  const archive = ZipArchive.read(view(readFileSync(`${FIXTURES}java-names.zip`)));
  assert.deepEqual(plain(archive.entries(/.*/).map((entry) => entry.name)), ['ñandú.txt', 'dir/é €.txt', '__proto__', 'stored.bin']);
  assert.equal(archive.entry('ñandú.txt').text(), 'contenido\n');
  assert.equal(archive.entry('dir/').bytes().length, 0);
  assert.equal(archive.entry('__proto__').text(), 'proto');
  assert.equal(archive.entry('stored.bin').bytes().length, 500);
});

test('ZipEntry.binary is one character per byte (JSZip asBinary), in as many pieces as needed, and text decodes UTF-8', () => {
  const data = noise(20000, 3);
  const archive = ZipArchive.read(view(zipOf([{ name: 'a', data }, { name: 'é', data: Buffer.from('ñandú €') }])));
  const binary = archive.entry('a').binary();
  assert.equal(binary.length, 20000);
  assert.deepEqual(Buffer.from(binary, 'latin1'), data);
  assert.equal(archive.entry('é').text(), 'ñandú €');
  assert.equal(archive.entry('é').binary(), Buffer.from('ñandú €').toString('latin1'));
});

test('ZipArchive.read takes an ArrayBuffer as well as a Uint8Array, and opens an empty archive', () => {
  const file = zipOf([{ name: 'a.txt', data: Buffer.from('hi') }]);
  const exact = file.buffer.slice(file.byteOffset, file.byteOffset + file.length);
  assert.equal(ZipArchive.read(exact).entry('a.txt').text(), 'hi');
  assert.equal(ZipArchive.read(view(file)).entry('a.txt').text(), 'hi');
  assert.deepEqual(ZipArchive.read(view(zipOf([]))).entries(/.*/).length, 0);
});

test('entriesStartingWith(prefix) lists the files under a plain prefix, in the central directory order, and runs no metacharacter (defect 588)', () => {
  const archive = ZipArchive.read(view(readFileSync(`${FIXTURES}java-home-level9.zip`)));
  // the same files as entries(/^1\\//) (java.util.zip.ZipFile.entries order), and every file for the empty prefix
  assert.deepEqual(plain(archive.entriesStartingWith('1/').map((entry) => entry.name)), ['1/model.obj', '1/texture.jpg']);
  assert.deepEqual(plain(archive.entriesStartingWith('').map((entry) => entry.name)), ['Home.xml', 'ContentDigests', '0', '1/model.obj', '1/texture.jpg', '2']);
  assert.deepEqual(plain(archive.entriesStartingWith('3/')), []);
  const hostile = ZipArchive.read(view(zipOf([{ name: 'a.b/x', data: Buffer.from('1') }, { name: 'aXb/x', data: Buffer.from('2') }, { name: '(a+)+b/x.obj', data: Buffer.from('3') },
    { name: `${'a'.repeat(40)}!`, data: Buffer.from('4') }])));
  // a '.' or a '(' is an ordinary character of the prefix
  assert.deepEqual(plain(hostile.entriesStartingWith('a.b/').map((entry) => entry.name)), ['a.b/x']);
  assert.deepEqual(plain(hostile.entriesStartingWith('(a+)+b/').map((entry) => entry.name)), ['(a+)+b/x.obj']);
});

test('entries(pattern) ignores the lastIndex of a global pattern, and a bytes() call gives a new array each time', () => {
  const archive = ZipArchive.read(view(zipOf([{ name: 'a1' }, { name: 'a2' }, { name: 'b' }])));
  const pattern = /^a/g;
  assert.equal(archive.entries(pattern).length, 2);
  assert.equal(archive.entries(pattern).length, 2);
  const entry = archive.entry('a1');
  assert.notEqual(entry.bytes(), entry.bytes());
});

// Review focus 3: hostile names
test('hostile names (__proto__, constructor, ../x, a duplicate, an empty name) neither pollute an object nor are found by another name', () => {
  const protoBefore = Object.getOwnPropertyNames(PageObject.prototype).sort();
  const names = ['__proto__', 'constructor', 'toString', 'hasOwnProperty', '../x', '', 'a', 'a', '/abs', 'dir//x'];
  const archive = ZipArchive.read(view(zipOf(names.map((name, i) => ({ name, data: Buffer.from(`data ${i}`) })))));
  for (const [i, name] of names.entries()) {
    const entry = archive.entry(name);
    assert.equal(entry.name, name);
    // a repeated name is the later entry
    assert.equal(entry.text(), `data ${name === 'a' ? 7 : i}`);
  }
  assert.equal(archive.entry('b'), null);
  assert.equal(archive.entry('..'), null);
  assert.equal(archive.entry('x'), null);
  assert.equal(archive.entry('valueOf'), null);
  assert.equal(archive.entry('__proto__ '), null);
  // the duplicate is listed once, where it first appeared
  assert.deepEqual(plain(archive.entries(/.*/).map((entry) => entry.name)), ['__proto__', 'constructor', 'toString', 'hasOwnProperty', '../x', '', 'a', '/abs', 'dir//x']);
  assert.deepEqual(Object.getOwnPropertyNames(PageObject.prototype).sort(), protoBefore);
  assert.equal(PageObject.prototype.polluted, undefined);
  assert.equal(PageObject.getPrototypeOf(PageObject.getPrototypeOf(archive.entry('__proto__'))), PageObject.prototype);
});

// Review focus 4 and the refused archives
test('limits: more entries than allowed, and more inflated bytes than allowed, are refused when opening, before any inflating', () => {
  const file = view(zipOf([{ name: 'a', data: Buffer.alloc(100) }, { name: 'b', data: Buffer.alloc(100) }, { name: 'c', data: Buffer.alloc(100) }]));
  assert.equal(ZipArchive.read(file, new ZipLimits(3, 300)).entries(/.*/).length, 3);
  refuses(() => ZipArchive.read(file, new ZipLimits(2, 300)), /3 entries, more than the 2 allowed/);
  refuses(() => ZipArchive.read(file, new ZipLimits(3, 299)), /more than the 299 bytes allowed/);
});

test('a 60 MB archive of texture-sized entries opens and every entry reads back (the default limits)', () => {
  const entries = [];
  const data = [];
  for (let i = 0; i < 20; i++) {
    // 3 MB each: half noise (a photo's entropy), half a repeating pattern; deflated by zlib
    const content = Buffer.concat([noise(1500000, i + 1), Buffer.from(`texture ${i} `.repeat(150000)).subarray(0, 1500000)]);
    data.push(content);
    entries.push({ name: `${i}/texture-${i}.jpg`, data: content, method: i % 5 === 0 ? 0 : 8 });
  }
  const file = zipOf(entries);
  assert.ok(data.reduce((sum, content) => sum + content.length, 0) >= 60e6);
  const archive = ZipArchive.read(view(file));
  assert.equal(archive.entries(/.*/).length, 20);
  for (let i = 0; i < 20; i++) {
    assert.ok(buffer(archive.entry(`${i}/texture-${i}.jpg`).bytes()).equals(data[i]), `entry ${i}`);
  }
});

test('a deflate bomb (1 GiB of zeros in a few MB) is refused at once: by the limits, or by the size it lies about', () => {
  const bomb = deflateRawSync(Buffer.alloc(1 << 30), { level: 1 });
  assert.ok(bomb.length < 5e6);
  // honest about its size: over the 256 MiB limit, refused when opening
  let started = Date.now();
  refuses(() => ZipArchive.read(view(zipOf([{ name: 'bomb', packed: bomb, size: 1 << 30, crc: 0 }]))), /more than the 268435456 bytes allowed/);
  assert.ok(Date.now() - started < 1000);
  // lying about its size (64 KiB): the first byte past it stops the inflating
  const lying = ZipArchive.read(view(zipOf([{ name: 'bomb', packed: bomb, size: 65536, crc: 0 }])));
  started = Date.now();
  refuses(() => lying.entry('bomb').bytes(), /more bytes than the declared size/);
  assert.ok(Date.now() - started < 1000, `took ${Date.now() - started} ms`);
  // lying about its size and its compressed size: a stream of 1 KB cannot give 1 GiB
  refuses(() => ZipArchive.read(view(zipOf([{ name: 'bomb', packed: bomb.subarray(0, 1024), size: 100 * 1024 * 1024, crc: 0 }])),
    new ZipLimits(10, 1 << 30)).entry('bomb').bytes(), /more than a deflate stream of this length can give/);
});

test('an entry whose data is not its declared size, or does not match its CRC-32, is refused when read', () => {
  const data = text(100);
  const open = (entry) => ZipArchive.read(view(zipOf([{ name: 'e', data, ...entry }]))).entry('e');
  assert.ok(buffer(open({}).bytes()).equals(data));
  refuses(() => open({ size: data.length + 1 }).bytes(), /not the declared/);
  refuses(() => open({ size: data.length - 1 }).bytes(), /more bytes than the declared size/);
  refuses(() => open({ crc: crc32(data) ^ 1 }).bytes(), /does not match its CRC-32/);
  refuses(() => open({ method: 0, crc: 0 }).bytes(), /does not match its CRC-32/);
  assert.ok(buffer(open({ method: 0 }).bytes()).equals(data));
});

test('zip64, several volumes, encrypted entries and unsupported methods are refused when opening', () => {
  const entry = { name: 'e', data: Buffer.from('data') };
  refuses(() => ZipArchive.read(view(zipOf([entry], { entryCount: 0xffff }))), /zip64/);
  refuses(() => ZipArchive.read(view(zipOf([entry], { directorySize: 0xffffffff }))), /zip64/);
  refuses(() => ZipArchive.read(view(zipOf([entry], { directoryOffset: 0xffffffff }))), /zip64/);
  refuses(() => ZipArchive.read(view(zipOf([entry], { locator: true }))), /zip64/);
  refuses(() => ZipArchive.read(view(zipOf([{ ...entry, size: 0xffffffff }]))), /zip64/);
  refuses(() => ZipArchive.read(view(zipOf([{ ...entry, compressedSize: 0xffffffff }]))), /zip64/);
  refuses(() => ZipArchive.read(view(zipOf([entry], { disks: 1 }))), /several volumes/);
  refuses(() => ZipArchive.read(view(zipOf([entry], { entryCount: 2 }))), /several volumes|central directory entry/);
  refuses(() => ZipArchive.read(view(zipOf([{ ...entry, flags: 0x0801 }]))), /encrypted/);
  refuses(() => ZipArchive.read(view(zipOf([{ ...entry, flags: 0x0840 }]))), /encrypted/);
  refuses(() => ZipArchive.read(view(zipOf([{ ...entry, method: 12, packed: Buffer.from('BZh9') }]))), /compression method 12/);
  refuses(() => ZipArchive.read(view(zipOf([{ ...entry, method: 9, packed: Buffer.from('x') }]))), /compression method 9/);
  refuses(() => ZipArchive.read(view(zipOf([{ ...entry, method: 0, compressedSize: 3 }]))), /not its size/);
});

// Names the way java.util.zip.ZipFile reads them (fixtures/zip/names/java-output.txt: OpenJDK 21, the program in its `#` lines)
test('central directory names and comments are UTF-8 whatever the flag says, and invalid ones refuse the archive, as java.util.zip does', () => {
  const rows = readFileSync(`${FIXTURES}names/java-output.txt`, 'utf8').split('\n').filter((line) => line !== '' && !line.startsWith('#'))
    .map((line) => line.split('\t'));
  assert.deepEqual(rows.map(([file]) => file.replace(/^names-|\.zip$/g, '')).sort(), Object.keys(NAME_CASES).sort());
  for (const [file, kind, detail] of rows) {
    const id = file.replace(/^names-|\.zip$/g, '');
    const bytes = nameArchive(id);
    assert.deepEqual(bytes, readFileSync(`${FIXTURES}names/${file}`), `${file} is what zip-name-cases.mjs makes`);
    if (kind === 'name') {
      const units = Array.from(ZipArchive.read(view(bytes)).entries(/.*/)[0].name, (char) => char.charCodeAt(0).toString(16).padStart(4, '0'));
      assert.equal(units.join(' '), detail, file);
    } else {
      assert.equal(kind, 'ZipException');
      refuses(() => ZipArchive.read(view(bytes)), /bad entry name or comment/);
    }
  }
});

test('a damaged archive is refused: no end record, a comment that hides one, a bad directory, a bad local header, data out of bounds', () => {
  const entry = { name: 'e', data: Buffer.from('data') };
  const good = zipOf([entry]);
  refuses(() => ZipArchive.read(new Uint8Array(0)), /not a zip archive/);
  refuses(() => ZipArchive.read(view(Buffer.from('PK\x03\x04 this is not an archive'))), /not a zip archive/);
  refuses(() => ZipArchive.read(view(Buffer.concat([good, Buffer.from('trailing')]))), /not a zip archive/);
  // a comment that holds the signature of an end record whose own comment length does not reach the end of the file: the real one is still found
  const fake = Buffer.concat([Buffer.from([0x50, 0x4b, 5, 6]), Buffer.alloc(16), Buffer.from([9, 0])]);
  assert.equal(ZipArchive.read(view(zipOf([entry], { comment: `${fake.toString('latin1')}` }))).entry('e').text(), 'data');
  // the central directory outside the archive, or its records damaged
  refuses(() => ZipArchive.read(view(zipOf([entry], { directoryOffset: good.length }))), /central directory is outside/);
  const directory = good.length - 22 - 46 - 1;
  const damaged = (change) => {
    const copy = Buffer.from(good);
    change(copy, directory);
    return () => ZipArchive.read(view(copy));
  };
  refuses(damaged((bytes, at) => bytes.writeUInt32LE(0, at)), /invalid central directory entry/);
  refuses(damaged((bytes, at) => bytes.writeUInt16LE(500, at + 28)), /invalid central directory entry/);
  refuses(damaged((bytes, at) => bytes.writeUInt32LE(0xdeadbeef, at + 42)), /invalid local header/);
  refuses(damaged((bytes, at) => bytes.writeUInt32LE(0, 0)), /invalid local header/);
  refuses(damaged((bytes, at) => bytes.writeUInt32LE(good.length, at + 42)), /invalid local header/);
  refuses(damaged((bytes, at) => bytes.writeUInt32LE(bytes.readUInt32LE(at + 20) + 1000, at + 20)), /data of entry 'e' is outside/);
  // a central directory shorter than the entries it announces
  refuses(() => ZipArchive.read(view(zipOf([entry], { directorySize: 10 }))), /invalid central directory entry|outside/);
});
