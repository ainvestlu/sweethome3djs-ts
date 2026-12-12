// Unit tests of the zip writer of sh3djs/src/core/lib/zip (BitWriter, HuffmanCodes, LzMatcher, DeflateTables, Deflater, ZipWriter;
// the libraries wave, plan 1, Task 5, ruling L1-C). The expected values: node:zlib (inflateRawSync reads what our Deflater wrote;
// deflateRawSync gives the size bounds), RFC 1951 section 3.2.2's own example for the canonical codes, an independent Huffman
// algorithm for the optimal lengths, and OpenJDK 21's java.util.zip.ZipFile listing of the archives our ZipWriter makes
// (tests/unit/fixtures/zip/written/listing.txt, the program in its `#` lines).
// Not here (phase C of the wave): a home saved and read back through HomeRecorder.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { crc32, deflateRawSync, inflateRawSync } from 'node:zlib';
import { loadCore, plain, pageErrorClass } from '../../support/core.mjs';
import { WRITTEN_INPUTS, WRITTEN_TIME, writtenArchives } from '../../support/zip-written.mjs';

const page = loadCore({ prepare: (context) => { context.Blob = Blob; } });
const { Deflater, HuffmanCodes, ZipArchive, ZipException, ZipLimits, ZipWriter, DeflateTables } = page;
const WRITTEN = fileURLToPath(new URL('../../fixtures/zip/written/', import.meta.url));
const FIXTURES = fileURLToPath(new URL('../../fixtures/zip/', import.meta.url));

const buffer = (bytes) => Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
const view = (data) => new Uint8Array(data.buffer, data.byteOffset, data.length);
const refuses = (action, message) => assert.throws(action, (error) => error instanceof ZipException && message.test(error.message), String(message));
const noise = (size, seed) => {
  const bytes = Buffer.alloc(size);
  let state = seed;
  for (let i = 0; i < size; i++) {
    state = (Math.imul(state, 1103515245) + 12345) >>> 0;
    bytes[i] = state >>> 24;
  }
  return bytes;
};
const text = (lines, line = 'x="N" y="M" name="Pared ñandú N"') => Buffer.from(Array.from({ length: lines }, (_, i) => line.replaceAll('N', String(i)).replaceAll('M', String(i * 7 % 13))).join('\n'));
// Matches at every distance up to past the window: blocks of noise, each followed by a copy of an earlier stretch
const repeated = (seed) => {
  const parts = [noise(1000, seed)];
  let size = 1000;
  for (let i = 0; i < 80; i++) {
    const distance = [1, 2, 3, 100, 4095, 4096, 4097, 20000, 32000, 32506, 32768, 40000][i % 12];
    const from = Math.max(0, size - distance);
    const copy = Buffer.concat(parts).subarray(from, from + 300 + i * 13);
    parts.push(copy, noise(50 + i, seed + i));
    size += copy.length + 50 + i;
  }
  return Buffer.concat(parts);
};

// Review of the deflate: what the compressor is given
const INPUTS = {
  empty: Buffer.alloc(0),
  'one byte': Buffer.from([7]),
  'two bytes': Buffer.from([7, 7]),
  'three equal bytes': Buffer.from([1, 1, 1]),
  text: text(4000),
  noise: noise(200000, 5),
  zeros: Buffer.alloc(700000),
  'matches at every distance': repeated(3),
  'noise then text': Buffer.concat([noise(70000, 9), text(3000)]),
  'every byte value': Buffer.from(Array.from({ length: 256 * 40 }, (_, i) => (i * 7 + (i >> 8)) & 255)),
  // 40 000 bytes apart: past the window, so the copy cannot be found
  'a copy beyond the window': Buffer.concat([noise(40000, 11), noise(40000, 11)]),
};

test('Deflater.deflate at every level gives a stream node:zlib.inflateRawSync reads back to the input', () => {
  for (const [name, input] of Object.entries(INPUTS)) {
    for (let level = 0; level <= 9; level++) {
      const packed = buffer(Deflater.deflate(view(input), level));
      assert.deepEqual(inflateRawSync(packed), input, `${name}, level ${level}`);
    }
  }
});

test('Deflater.deflate at level 0 stores: the input plus 5 bytes per stored block (at most 65535 bytes, RFC 1951 section 3.2.4), an empty block for no input', () => {
  for (const size of [0, 1, 65534, 65535, 65536, 131070, 131071, 300000]) {
    const input = noise(size, size);
    const packed = Deflater.deflate(view(input), 0);
    assert.equal(packed.length, size + 5 * Math.max(1, Math.ceil(size / 65535)), `${size} bytes`);
  }
});

test('Deflater.deflate falls back to stored blocks for what does not compress, and does better than zlib level 1 + 10 % at level 5 on texts', () => {
  const random = noise(300000, 77);
  for (const level of [1, 5, 9]) {
    assert.ok(Deflater.deflate(view(random), level).length <= random.length + 5 * (Math.floor(random.length / 16384) + 1), `level ${level}`);
  }
  // the texts of the fixtures: the Home.xml, the model and the repeated lines of the Java archives (java-archives.txt) and of ours
  const archive = ZipArchive.read(view(readFileSync(`${FIXTURES}java-home-level9.zip`)));
  for (const input of [Buffer.from(archive.entry('Home.xml').bytes()), Buffer.from(archive.entry('1/model.obj').bytes()), INPUTS.text]) {
    const ours = Deflater.deflate(view(input), 5).length;
    const reference = deflateRawSync(input, { level: 1 }).length;
    assert.ok(ours < reference * 1.1, `${ours} bytes, zlib level 1 gives ${reference}`);
  }
});

test('Deflater.deflate searches longer at higher levels: level 9 is no larger than level 1 on text', () => {
  const sizes = [1, 3, 5, 6, 9].map((level) => Deflater.deflate(view(INPUTS.text), level).length);
  assert.ok(sizes[4] <= sizes[0], sizes.join(' '));
  assert.ok(sizes[1] <= sizes[0] * 1.05 && sizes[3] <= sizes[1] * 1.05, sizes.join(' '));
});

test('Deflater.deflate refuses a level that is not an integer from 0 to 9', () => {
  for (const level of [-1, 10, 1.5, NaN, Infinity]) {
    refuses(() => Deflater.deflate(new Uint8Array(1), level), /integer from 0 to 9/);
  }
});

test('Deflater.deflate is deterministic', () => {
  assert.deepEqual(buffer(Deflater.deflate(view(INPUTS.text), 6)), buffer(Deflater.deflate(view(INPUTS.text), 6)));
});

// HuffmanCodes against RFC 1951 and an independent Huffman
const fibonacci = (count) => {
  const counts = [1, 1];
  while (counts.length < count) counts.push(counts[counts.length - 1] + counts[counts.length - 2]);
  return counts.slice(0, count);
};
// the optimal code length of each symbol by the textbook algorithm (merge the two lightest), no limit
const optimalLengths = (frequencies) => {
  let nodes = frequencies.map((weight, symbol) => ({ weight, symbols: [symbol] }));
  const depth = frequencies.map(() => 0);
  while (nodes.length > 1) {
    nodes.sort((a, b) => a.weight - b.weight);
    const [a, b] = nodes;
    for (const symbol of [...a.symbols, ...b.symbols]) depth[symbol]++;
    nodes = [{ weight: a.weight + b.weight, symbols: [...a.symbols, ...b.symbols] }, ...nodes.slice(2)];
  }
  return depth;
};
const kraft = (lengths) => lengths.reduce((sum, length) => sum + (length > 0 ? 2 ** -length : 0), 0);
const cost = (frequencies, lengths) => frequencies.reduce((sum, frequency, symbol) => sum + frequency * lengths[symbol], 0);

test('HuffmanCodes.lengths is a complete prefix code as cheap as the optimal one when it fits, and limited when it does not', () => {
  const unlimited = [5, 9, 12, 13, 16, 45, 100, 3, 3, 1];
  const lengths = Array.from(HuffmanCodes.lengths(new Int32Array(unlimited), unlimited.length, 15));
  assert.equal(kraft(lengths), 1);
  assert.equal(cost(unlimited, lengths), cost(unlimited, optimalLengths(unlimited)));
  // Fibonacci weights make the optimal tree one long branch: 24 symbols need codes of 23 bits, limited here to 15 and then to 7
  const skewed = fibonacci(24);
  assert.equal(Math.max(...optimalLengths(skewed)), 23);
  for (const limit of [15, 7]) {
    const limited = Array.from(HuffmanCodes.lengths(new Int32Array(skewed), skewed.length, limit));
    assert.equal(Math.max(...limited), limit, `limit ${limit}`);
    assert.equal(kraft(limited), 1, `limit ${limit}`);
    // the rarer the symbol, the longer (or as long) its code
    for (let symbol = 1; symbol < skewed.length; symbol++) assert.ok(limited[symbol] <= limited[symbol - 1]);
  }
  // symbols that never occur get no code, and with fewer than two used the code is completed with unused symbols
  assert.deepEqual(Array.from(HuffmanCodes.lengths(new Int32Array([0, 7, 0, 3, 0]), 5, 15)), [0, 1, 0, 1, 0]);
  assert.deepEqual(Array.from(HuffmanCodes.lengths(new Int32Array([0, 0, 5, 0]), 4, 15)), [1, 0, 1, 0]);
  assert.deepEqual(Array.from(HuffmanCodes.lengths(new Int32Array(4), 4, 15)), [1, 1, 0, 0]);
});

test('HuffmanCodes.codes gives the canonical codes of RFC 1951 section 3.2.2 (A to H of lengths 3 3 3 3 3 2 4 4), bits reversed', () => {
  // RFC 1951: A 010, B 011, C 100, D 101, E 110, F 00, G 1110, H 1111
  const expected = ['010', '011', '100', '101', '110', '00', '1110', '1111'];
  const lengths = new Uint8Array([3, 3, 3, 3, 3, 2, 4, 4]);
  const codes = HuffmanCodes.codes(lengths);
  expected.forEach((code, symbol) => {
    // written least significant bit first, a code reads back reversed
    assert.equal(codes[symbol].toString(2).padStart(code.length, '0'), [...code].reverse().join(''), `symbol ${symbol}`);
  });
  // unused symbols get code 0
  assert.equal(HuffmanCodes.codes(new Uint8Array([1, 0, 1]))[1], 0);
});

test('DeflateTables maps every match length and distance to its code (RFC 1951 section 3.2.5)', () => {
  const { LENGTH_CODE, DISTANCE_CODE, LENGTH_BASE, LENGTH_EXTRA_BITS, DISTANCE_BASE, DISTANCE_EXTRA_BITS } = DeflateTables;
  for (let length = 3; length <= 258; length++) {
    const code = LENGTH_CODE[length];
    assert.ok(length >= LENGTH_BASE[code] && length < LENGTH_BASE[code] + 2 ** LENGTH_EXTRA_BITS[code] || (length === 258 && code === 28), `length ${length}`);
  }
  assert.equal(LENGTH_CODE[258], 28);
  assert.equal(LENGTH_CODE[257], 27);
  for (let distance = 1; distance <= 32768; distance++) {
    const code = DISTANCE_CODE[distance];
    assert.ok(distance >= DISTANCE_BASE[code] && distance < DISTANCE_BASE[code] + 2 ** DISTANCE_EXTRA_BITS[code], `distance ${distance}`);
  }
});

// ZipWriter
const read = (bytes) => ZipArchive.read(bytes);

test('ZipWriter makes an archive our reader and node:zlib read: entries in the order added, strings as UTF-8, a level 0 entry stored', () => {
  const writer = new ZipWriter();
  writer.add('b.txt', 'ñandú', 6);
  writer.add('a/c.bin', view(noise(5000, 1)), 6);
  writer.add('d', view(INPUTS.text).buffer.slice(0, 0), 0);
  writer.add('e.xml', view(INPUTS.text), 0);
  writer.add('f.xml', view(INPUTS.text), 9);
  const archive = read(writer.toBytes(WRITTEN_TIME));
  assert.deepEqual(plain(archive.entries(/.*/).map((entry) => entry.name)), ['b.txt', 'a/c.bin', 'd', 'e.xml', 'f.xml']);
  assert.equal(archive.entry('b.txt').text(), 'ñandú');
  assert.deepEqual(buffer(archive.entry('a/c.bin').bytes()), noise(5000, 1));
  assert.equal(archive.entry('d').bytes().length, 0);
  assert.deepEqual(buffer(archive.entry('e.xml').bytes()), INPUTS.text);
  assert.deepEqual(buffer(archive.entry('f.xml').bytes()), INPUTS.text);
});

test('ZipWriter replaces an entry added twice, keeping its place; an ArrayBuffer is data like a Uint8Array', () => {
  const writer = new ZipWriter();
  writer.add('a', 'first', 6);
  writer.add('b', new Uint8Array([1, 2, 3]).buffer, 6);
  writer.add('a', 'second', 0);
  const archive = read(writer.toBytes(WRITTEN_TIME));
  assert.deepEqual(plain(archive.entries(/.*/).map((entry) => entry.name)), ['a', 'b']);
  assert.equal(archive.entry('a').text(), 'second');
  assert.deepEqual(Array.from(archive.entry('b').bytes()), [1, 2, 3]);
});

test('ZipWriter output is deterministic: the same entries and time give the same bytes, whatever the clock; a Blob holds them', async () => {
  const make = () => {
    const writer = new ZipWriter();
    writer.add('Home.xml', view(INPUTS.text), 6);
    writer.add('0', view(noise(3000, 4)), 1);
    return writer;
  };
  const first = buffer(make().toBytes(new Date(Date.UTC(2020, 0, 2, 3, 4, 5))));
  assert.deepEqual(buffer(make().toBytes(new Date(Date.UTC(2020, 0, 2, 3, 4, 5)))), first);
  assert.notDeepEqual(buffer(make().toBytes(new Date(Date.UTC(2021, 0, 2, 3, 4, 5)))), first);
  const blob = make().toBlob(new Date(Date.UTC(2020, 0, 2, 3, 4, 5)));
  assert.equal(blob.type, 'application/zip');
  assert.deepEqual(Buffer.from(await blob.arrayBuffer()), first);
});

// The time the entries carry: the DOS date and time of the first local header, UTC, 2-second steps, clamped
const timeOf = (date) => {
  const writer = new ZipWriter();
  writer.add('a', 'x', 0);
  const bytes = buffer(writer.toBytes(date));
  return { time: bytes.readUInt16LE(10), date: bytes.readUInt16LE(12) };
};

test('ZipWriter stores the time as MS-DOS date and time in UTC, in steps of 2 seconds, clamped to 1980-01-01 and 2107-12-31', () => {
  const dos = ({ time, date }) => ({ year: 1980 + (date >> 9), month: (date >> 5) & 15, day: date & 31, hour: time >> 11, minute: (time >> 5) & 63, second: (time & 31) * 2 });
  assert.deepEqual(dos(timeOf(new Date(Date.UTC(2023, 10, 14, 22, 13, 21)))), { year: 2023, month: 11, day: 14, hour: 22, minute: 13, second: 20 });
  assert.deepEqual(dos(timeOf(new Date(Date.UTC(1980, 0, 1, 0, 0, 0)))), { year: 1980, month: 1, day: 1, hour: 0, minute: 0, second: 0 });
  assert.deepEqual(dos(timeOf(new Date(Date.UTC(1970, 5, 6, 7, 8, 9)))), { year: 1980, month: 1, day: 1, hour: 0, minute: 0, second: 0 });
  assert.deepEqual(dos(timeOf(new Date(Date.UTC(2107, 11, 31, 23, 59, 59)))), { year: 2107, month: 12, day: 31, hour: 23, minute: 59, second: 58 });
  assert.deepEqual(dos(timeOf(new Date(Date.UTC(2200, 0, 1)))), { year: 2107, month: 12, day: 31, hour: 23, minute: 59, second: 58 });
});

test('ZipWriter flags the names as UTF-8 and writes sizes and CRC-32 in the local headers (no data descriptor)', () => {
  const writer = new ZipWriter();
  writer.add('ñ', view(INPUTS.text), 6);
  const bytes = buffer(writer.toBytes(WRITTEN_TIME));
  assert.equal(bytes.readUInt16LE(6), 0x0800);
  assert.equal(bytes.readUInt16LE(8), 8);
  assert.equal(bytes.readUInt32LE(14), crc32(INPUTS.text));
  assert.equal(bytes.readUInt32LE(22), INPUTS.text.length);
  assert.ok(bytes.readUInt32LE(18) < INPUTS.text.length);
  assert.equal(bytes.readUInt16LE(26), 2);
});

test('ZipWriter refuses a level out of range, a name over 65535 bytes, 4 GiB of data, and 65535 entries (zip64 is not written)', () => {
  // limits above the format's, so that the format is what refuses (the reader's limits are the default, below)
  const writer = new ZipWriter(new ZipLimits(100000, 2 ** 40));
  refuses(() => writer.add('a', 'x', 10), /level must be an integer/);
  refuses(() => writer.add('a', 'x', 1.5), /level must be an integer/);
  refuses(() => writer.add('x'.repeat(65536), 'x', 1), /too big/);
  // a 4 GiB entry: only its length is looked at before the archive is made
  refuses(() => writer.add('big', { length: 0xFFFFFFFF }, 0), /too big/);
  writer.add('a', 'x', 0);
  refuses(() => writer.add('a', { length: 0xFFFFFFFF }, 0), /too big/);
  const many = new ZipWriter(new ZipLimits(100000, 2 ** 40));
  for (let i = 0; i < 65534; i++) many.add(`e${i}`, '', 0);
  refuses(() => many.add('one more', '', 0), /too many entries/);
  many.add('e0', 'replacing is not adding', 0);
});

// The archives of fixtures/zip/written/: byte-identical to what the writer makes, and listed by OpenJDK 21 as expected
test('the archives of fixtures/zip/written are what ZipWriter makes today from the same inputs', () => {
  const made = writtenArchives(page);
  assert.deepEqual(Object.keys(made), Object.keys(WRITTEN_INPUTS));
  for (const [file, bytes] of Object.entries(made)) {
    assert.deepEqual(bytes, readFileSync(`${WRITTEN}${file}`), file);
  }
});

test('OpenJDK 21 lists our archives as the writer was given them: names, sizes, CRC-32, SHA-256, the time, stored or deflated', () => {
  const rows = readFileSync(`${WRITTEN}listing.txt`, 'utf8').split('\n').filter((line) => line !== '' && !line.startsWith('#')).map((line) => line.split('\t'));
  assert.equal(rows.length, 5 + 12);
  for (const [file, inputs] of Object.entries(WRITTEN_INPUTS)) {
    const listed = rows.filter((row) => row[0] === file);
    assert.equal(listed.length, inputs.length, file);
    inputs.forEach(([name, data, level], i) => {
      const bytes = typeof data === 'string' ? Buffer.from(data) : Buffer.from(data);
      const [, listedName, size, crc, method, time, digest] = listed[i];
      assert.equal(listedName, name);
      assert.equal(Number(size), bytes.length);
      assert.equal(parseInt(crc, 16), crc32(bytes));
      assert.equal(createHash('sha256').update(bytes).digest('hex'), digest);
      assert.equal(Number(time), WRITTEN_TIME.getTime());
      // level 0 stores, and so does an entry deflating does not make smaller
      assert.equal(Number(method) === 0, level === 0 || buffer(Deflater.deflate(view(bytes), level)).length >= bytes.length, name);
    });
  }
});

test('ZipException is the class every refusal throws', () => {
  assert.throws(() => new ZipWriter().add('a', 'x', -1), (error) => error instanceof pageErrorClass(page) && error.constructor === ZipException);
  assert.equal(vm.runInContext('typeof ZipWriter', page), 'function');
});

test('ZipWriter refuses what the reader refuses: more than 10 000 entries or 256 MiB in all, and an archive within them is read again (defect 589, ruling L1-F)', () => {
  // ZipArchive.read refuses an archive of more than maxEntries entries or maxTotalSize inflated bytes (ZipArchiveTest rows of zip-read.test.mjs);
  // a home saved above them would never open again
  const writer = new ZipWriter();
  for (let i = 0; i < 10000; i++) writer.add(`e${i}`, '', 0);
  refuses(() => writer.add('one more', '', 0), /more than the 10000 entries/);
  writer.add('e0', 'replacing is not adding', 0);
  assert.equal(ZipArchive.read(writer.toBytes(WRITTEN_TIME)).entry('e0').text(), 'replacing is not adding');
  const big = new ZipWriter();
  big.add('big', new Uint8Array(268435456), 0);
  refuses(() => big.add('one byte', 'x', 0), /more than the 268435456 bytes/);
  refuses(() => big.add('big', new Uint8Array(268435457), 0), /more than the 268435456 bytes/);
  // replacing the big entry by a small one frees the room
  big.add('big', 'x', 0);
  big.add('one byte', 'x', 0);
  assert.equal(ZipArchive.read(big.toBytes(WRITTEN_TIME)).entry('one byte').text(), 'x');
});

test('ZipWriter.add checks the level before it encodes the name or the data (defect 589, fold-in)', () => {
  // a level out of range is refused whatever the data: a string that cannot be encoded is not reached
  const refusesLevel = (name, data) => refuses(() => new ZipWriter().add(name, data, 10), /level must be an integer/);
  refusesLevel('a', null);
  refusesLevel(null, 'x');
});

test('an entry that starts with the signature of a JPEG, PNG, GIF, zip or gzip file is stored at any level, and reads back (ruling F-A4)', () => {
  // Compressible bytes after each signature: only the signature can make the writer store them (deflate would shrink them to a few bytes).
  // Measured on 20 MB of JPEG-like random bytes, level 1: 4493 ms before (deflate, then stored because it did not shrink), 64 ms after.
  const signatures = { jpeg: [0xFF, 0xD8, 0xFF], png: [0x89, 0x50, 0x4E, 0x47], gif: [0x47, 0x49, 0x46, 0x38], zip: [0x50, 0x4B, 0x03, 0x04], gzip: [0x1F, 0x8B] };
  for (const [kind, signature] of Object.entries(signatures)) {
    const data = new Uint8Array(1000);
    data.set(signature);
    const writer = new ZipWriter();
    writer.add(`file.${kind}`, data, 9);
    const bytes = Buffer.from(writer.toBytes(WRITTEN_TIME));
    assert.equal(bytes.readUInt16LE(8), 0, `${kind}: stored`);
    assert.equal(bytes.readUInt32LE(18), 1000, `${kind}: compressed size is the size`);
    assert.deepEqual(Array.from(ZipArchive.read(view(bytes)).entry(`file.${kind}`).bytes()), Array.from(data));
  }
  // the same zeros under another start, or one byte short of a signature, are deflated
  for (const start of [[0xFF, 0xD8], [0x89, 0x50, 0x4E], [0x47, 0x49, 0x46], [0x50, 0x4B, 0x03], [0x1F], [0xFF, 0xD8, 0x00], [0x89, 0x50, 0x4E, 0x00], [0x47, 0x49, 0x46, 0x00],
    [0x50, 0x4B, 0x03, 0x00], [0x1F, 0x00], [0x00]]) {
    const data = new Uint8Array(1000);
    data.set(start);
    const writer = new ZipWriter();
    writer.add('other', data, 9);
    assert.equal(Buffer.from(writer.toBytes(WRITTEN_TIME)).readUInt16LE(8), 8, `${start}: deflated`);
  }
});
