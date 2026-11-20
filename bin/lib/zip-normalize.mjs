// bin/lib/zip-normalize.mjs <file.zip>...
// Rewrites each zip file in place so that its bytes depend only on the files it holds:
// - the entries are put in the byte order of their names (local records and central directory alike);
// - every entry's modification time becomes 1980-01-01 00:00 (the earliest DOS time).
// sh3djs/build.xml runs it on the model zips that PropertiesToJson writes: it stamps them with the build's clock, and
// for a multi-part model it adds the files in the order the filesystem lists them (ext4 and tmpfs differ), so without
// this two builds differ. The compressed data is copied as is. A zip it does not expect (Zip64, an extended-timestamp
// extra field, a bad signature, a duplicate name, a multi-disk archive) stops it with exit 1.
import { readFileSync, writeFileSync } from 'node:fs';

const DOS_TIME = 0x0000; // 00:00:00
const DOS_DATE = 0x0021; // 1980-01-01 (year 0 since 1980, month 1, day 1)
const SIG_LOCAL = 0x04034b50;
const SIG_CENTRAL = 0x02014b50;
const SIG_END = 0x06054b50;
const SIG_DESCRIPTOR = 0x08074b50;

/** @param {string} file @param {string} message @returns {never} */
function fail(file, message) {
  console.error(`zip-normalize: ${file}: ${message}`);
  process.exit(1);
}

/** @param {Buffer} buf @param {number} start @param {number} length @param {string} file */
function checkExtra(buf, start, length, file) {
  for (let p = start; p + 4 <= start + length; ) {
    const id = buf.readUInt16LE(p);
    if (id === 0x5455 || id === 0x000a || id === 0x0001) {
      fail(file, `unexpected extra field 0x${id.toString(16)}`);
    }
    p += 4 + buf.readUInt16LE(p + 2);
  }
}

/** @param {string} file */
function normalize(file) {
  const buf = readFileSync(file);
  let end = -1;
  for (let p = buf.length - 22; p >= Math.max(0, buf.length - 22 - 0xffff); p--) {
    if (buf.readUInt32LE(p) === SIG_END) {
      end = p;
      break;
    }
  }
  if (end < 0) fail(file, 'no end of central directory record');
  const count = buf.readUInt16LE(end + 10);
  const centralOffset = buf.readUInt32LE(end + 16);
  if (count === 0xffff || centralOffset === 0xffffffff) fail(file, 'Zip64 is not handled');
  if (buf.readUInt16LE(end + 4) !== 0 || buf.readUInt16LE(end + 6) !== 0 || buf.readUInt16LE(end + 8) !== count) {
    fail(file, 'multi-disk archives are not handled');
  }

  /** @type {{ name: Buffer, central: Buffer, local: Buffer }[]} */
  const entries = [];
  let p = centralOffset;
  for (let i = 0; i < count; i++) {
    if (buf.readUInt32LE(p) !== SIG_CENTRAL) fail(file, `bad central directory entry ${i}`);
    const flags = buf.readUInt16LE(p + 8);
    const compressedSize = buf.readUInt32LE(p + 20);
    const nameLength = buf.readUInt16LE(p + 28);
    const extraLength = buf.readUInt16LE(p + 30);
    const commentLength = buf.readUInt16LE(p + 32);
    const localOffset = buf.readUInt32LE(p + 42);
    checkExtra(buf, p + 46 + nameLength, extraLength, file);
    const centralLength = 46 + nameLength + extraLength + commentLength;
    const central = Buffer.from(buf.subarray(p, p + centralLength));
    const name = Buffer.from(buf.subarray(p + 46, p + 46 + nameLength));

    if (buf.readUInt32LE(localOffset) !== SIG_LOCAL) fail(file, `bad local header for entry ${i}`);
    const localNameLength = buf.readUInt16LE(localOffset + 26);
    const localExtraLength = buf.readUInt16LE(localOffset + 28);
    checkExtra(buf, localOffset + 30 + localNameLength, localExtraLength, file);
    let localEnd = localOffset + 30 + localNameLength + localExtraLength + compressedSize;
    if (flags & 0x0008) {
      // Data descriptor after the data: crc, sizes (12 bytes), optionally preceded by its signature
      localEnd += localEnd + 4 <= buf.length && buf.readUInt32LE(localEnd) === SIG_DESCRIPTOR ? 16 : 12;
    }
    if (localEnd > centralOffset) fail(file, `entry ${i} overlaps the central directory`);
    const local = Buffer.from(buf.subarray(localOffset, localEnd));

    central.writeUInt16LE(DOS_TIME, 12);
    central.writeUInt16LE(DOS_DATE, 14);
    local.writeUInt16LE(DOS_TIME, 10);
    local.writeUInt16LE(DOS_DATE, 12);
    entries.push({ name, central, local });
    p += centralLength;
  }

  entries.sort((a, b) => Buffer.compare(a.name, b.name));
  for (let i = 1; i < entries.length; i++) {
    if (Buffer.compare(entries[i - 1].name, entries[i].name) === 0) fail(file, `duplicate entry ${entries[i].name}`);
  }

  /** @type {Buffer[]} */
  const parts = [];
  let offset = 0;
  for (const entry of entries) {
    entry.central.writeUInt32LE(offset, 42);
    parts.push(entry.local);
    offset += entry.local.length;
  }
  const newCentralOffset = offset;
  let centralSize = 0;
  for (const entry of entries) {
    parts.push(entry.central);
    centralSize += entry.central.length;
  }
  const endRecord = Buffer.from(buf.subarray(end, end + 22 + buf.readUInt16LE(end + 20)));
  endRecord.writeUInt32LE(centralSize, 12);
  endRecord.writeUInt32LE(newCentralOffset, 16);
  parts.push(endRecord);
  writeFileSync(file, Buffer.concat(parts));
}

const files = process.argv.slice(2);
if (files.length === 0) {
  console.error('usage: node zip-normalize.mjs <file.zip>...');
  process.exit(1);
}
for (const file of files) normalize(file);
