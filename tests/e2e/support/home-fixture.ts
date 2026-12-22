// The home the bb90e71 build saved (tests/e2e/fixtures/home-bb90e71/README.md), put into a run's data/ for a spec to open. Its Home.xml holds absolute
// `http://127.0.0.1:8295/...` URLs, because a saved home is bound to the host it was saved on, and 8295 was the port of the e2e run then; the run now has a port of its
// own per shard (constants.ts), so the copy in data/ is that same archive with the port written again (the fixture file itself is never changed).
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { DEV_PORT } from './constants';

const SAVED_ORIGIN = 'http://127.0.0.1:8295';

interface Entry {
  readonly name: Buffer;
  readonly flags: number;
  readonly time: number;
  readonly date: number;
  readonly data: Buffer;
}

/** The entries of a zip archive (central directory, deflated or stored entries with no data descriptor), the way the e2e fixture is written. */
function readEntries(zip: Buffer): Entry[] {
  let end = zip.length - 22;
  while (end >= 0 && zip.readUInt32LE(end) !== 0x06054b50) {
    end--;
  }
  if (end < 0) {
    throw new Error('home-fixture: no end of central directory record');
  }
  const count = zip.readUInt16LE(end + 10);
  let central = zip.readUInt32LE(end + 16);
  const entries: Entry[] = [];
  for (let i = 0; i < count; i++) {
    if (zip.readUInt32LE(central) !== 0x02014b50) {
      throw new Error('home-fixture: bad central directory');
    }
    const flags = zip.readUInt16LE(central + 8);
    const method = zip.readUInt16LE(central + 10);
    const time = zip.readUInt16LE(central + 12);
    const date = zip.readUInt16LE(central + 14);
    const compressed = zip.readUInt32LE(central + 20);
    const nameLength = zip.readUInt16LE(central + 28);
    const extraLength = zip.readUInt16LE(central + 30);
    const commentLength = zip.readUInt16LE(central + 32);
    const local = zip.readUInt32LE(central + 42);
    const name = zip.subarray(central + 46, central + 46 + nameLength);
    const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
    const stored = zip.subarray(start, start + compressed);
    if ((flags & 8) !== 0 || (method !== 0 && method !== 8)) {
      throw new Error('home-fixture: an entry with a data descriptor or an unknown method');
    }
    entries.push({ name, flags, time, date, data: method === 0 ? stored : zlib.inflateRawSync(stored) });
    central += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
}

/** A zip archive of the entries, each deflated, with the times and flags they had. */
function writeEntries(entries: readonly Entry[]): Buffer {
  const parts: Buffer[] = [];
  const directory: Buffer[] = [];
  let offset = 0;
  for (const entry of entries) {
    const packed = zlib.deflateRawSync(entry.data);
    const crc = zlib.crc32(entry.data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(entry.flags, 6);
    local.writeUInt16LE(8, 8);
    local.writeUInt16LE(entry.time, 10);
    local.writeUInt16LE(entry.date, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(packed.length, 18);
    local.writeUInt32LE(entry.data.length, 22);
    local.writeUInt16LE(entry.name.length, 26);
    const header = Buffer.alloc(46);
    header.writeUInt32LE(0x02014b50, 0);
    header.writeUInt16LE(20, 4);
    local.copy(header, 6, 4, 30);
    header.writeUInt32LE(offset, 42);
    directory.push(header, entry.name);
    parts.push(local, entry.name, packed);
    offset += 30 + entry.name.length + packed.length;
  }
  const central = Buffer.concat(directory);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(central.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, central, end]);
}

/** A zip archive of the files of <dir> named <names>, each deflated, dated 1 January 1980 (the vegetation spec zips its transparent fixture model with it). */
export function zipOf(dir: string, names: readonly string[]): Buffer {
  return writeEntries(names.map((name) => ({ name: Buffer.from(name, 'utf8'), flags: 0, time: 0, date: 0x21, data: fs.readFileSync(path.join(dir, name)) })));
}

/** The bytes of a fixture file as this run's server must serve it: a `.sh3x` has its saved origin replaced by the run's, any other file is as it is. */
export function fixtureBytes(file: string): Buffer {
  const bytes = fs.readFileSync(file);
  const origin = `http://127.0.0.1:${DEV_PORT}`;
  if (!file.endsWith('.sh3x') || origin === SAVED_ORIGIN) {
    return bytes;
  }
  const entries = readEntries(bytes).map((entry) => ({ ...entry, data: Buffer.from(entry.data.toString('utf8').split(SAVED_ORIGIN).join(origin), 'utf8') }));
  return writeEntries(entries);
}

/** Copies the files of the fixture folder (but its README.md) into <dataDir>, as `fixtureBytes` gives them; returns their names. */
export function copyHomeFixture(fixtureDir: string, dataDir: string): string[] {
  fs.mkdirSync(dataDir, { recursive: true });
  const copied = fs.readdirSync(fixtureDir).filter((file) => file !== 'README.md');
  for (const file of copied) {
    fs.writeFileSync(path.join(dataDir, file), fixtureBytes(path.join(fixtureDir, file)));
  }
  return copied;
}
