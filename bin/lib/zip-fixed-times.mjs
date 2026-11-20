// bin/lib/zip-fixed-times.mjs <file.zip>...
// Sets the modification time of every entry of each zip file to 1980-01-01 00:00 (the earliest DOS time), in place.
// sh3djs/build.xml runs it on the model zips that PropertiesToJson writes with the build's clock, so that two builds
// give byte-identical files. Only the DOS time and date fields change (local headers and central directory); a zip
// it does not expect (Zip64, an extended-timestamp extra field, a bad signature) stops it with exit 1.
import { readFileSync, writeFileSync } from 'node:fs';

const DOS_TIME = 0x0000; // 00:00:00
const DOS_DATE = 0x0021; // 1980-01-01 (year 0 since 1980, month 1, day 1)

/** @param {string} file @param {string} message @returns {never} */
function fail(file, message) {
  console.error(`zip-fixed-times: ${file}: ${message}`);
  process.exit(1);
}

/** @param {Buffer} buf @param {number} start @param {number} length @param {string} file */
function checkExtra(buf, start, length, file) {
  for (let p = start; p + 4 <= start + length; ) {
    const id = buf.readUInt16LE(p);
    const size = buf.readUInt16LE(p + 2);
    if (id === 0x5455 || id === 0x000a || id === 0x0001) {
      fail(file, `unexpected extra field 0x${id.toString(16)}`);
    }
    p += 4 + size;
  }
}

/** @param {string} file */
function fixTimes(file) {
  const buf = readFileSync(file);
  let eocd = -1;
  for (let p = buf.length - 22; p >= Math.max(0, buf.length - 22 - 0xffff); p--) {
    if (buf.readUInt32LE(p) === 0x06054b50) {
      eocd = p;
      break;
    }
  }
  if (eocd < 0) fail(file, 'no end of central directory record');
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  if (count === 0xffff || p === 0xffffffff) fail(file, 'Zip64 is not handled');
  for (let i = 0; i < count; i++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) fail(file, `bad central directory entry ${i}`);
    const nameLength = buf.readUInt16LE(p + 28);
    const extraLength = buf.readUInt16LE(p + 30);
    const commentLength = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    checkExtra(buf, p + 46 + nameLength, extraLength, file);
    buf.writeUInt16LE(DOS_TIME, p + 12);
    buf.writeUInt16LE(DOS_DATE, p + 14);
    if (buf.readUInt32LE(local) !== 0x04034b50) fail(file, `bad local header for entry ${i}`);
    checkExtra(buf, local + 30 + buf.readUInt16LE(local + 26), buf.readUInt16LE(local + 28), file);
    buf.writeUInt16LE(DOS_TIME, local + 10);
    buf.writeUInt16LE(DOS_DATE, local + 12);
    p += 46 + nameLength + extraLength + commentLength;
  }
  writeFileSync(file, buf);
}

const files = process.argv.slice(2);
if (files.length === 0) {
  console.error('usage: node zip-fixed-times.mjs <file.zip>...');
  process.exit(1);
}
for (const file of files) fixTimes(file);
