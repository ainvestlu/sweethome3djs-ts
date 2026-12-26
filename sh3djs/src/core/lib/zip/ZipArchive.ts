/**
 * A zip archive read from memory: the central directory is parsed and checked against the limits when it is opened; the data of an
 * entry is inflated, and its size and CRC-32 checked, only when asked for. Reads what java.util.zip writes (data descriptors,
 * UTF-8 names); refuses zip64, multi-volume archives, encrypted entries and any method but stored (0) and deflate (8) with a
 * {@link ZipException}. Names are held in a Map: a name such as <code>__proto__</code> is an entry like any other, and when an
 * archive names an entry twice the later one is the entry (as java.util.zip.ZipFile and JSZip find it).
 */
class ZipArchive {
    private readonly list: ZipEntry[];
    private readonly indexes: Map<string, number>;

    private constructor(list: ZipEntry[], indexes: Map<string, number>) {
        this.list = list;
        this.indexes = indexes;
    }

    /**
     * Opens the archive in <code>data</code>.
     * @throws ZipException when it is not a zip archive, is malformed, uses a feature that is refused, or holds more entries or more
     *         bytes (once inflated) than <code>limits</code> allow
     */
    public static read(data: ArrayBuffer | Uint8Array, limits: ZipLimits = new ZipLimits()): ZipArchive {
        const bytes = Object.prototype.toString.call(data) === "[object ArrayBuffer]"
            ? new Uint8Array(data as ArrayBuffer) : data as Uint8Array;
        const end = ZipArchive.findEndOfCentralDirectory(bytes);
        const entryCount = ZipArchive.u16(bytes, end + 10);
        const directorySize = ZipArchive.u32(bytes, end + 12);
        const directoryOffset = ZipArchive.u32(bytes, end + 16);
        if (ZipArchive.u16(bytes, end + 4) !== 0 || ZipArchive.u16(bytes, end + 6) !== 0 || ZipArchive.u16(bytes, end + 8) !== entryCount) {
            throw new ZipException("zip: archives in several volumes are not supported");
        }
        if (entryCount === 0xFFFF || directorySize === 0xFFFFFFFF || directoryOffset === 0xFFFFFFFF
                || (end >= 20 && ZipArchive.u32(bytes, end - 20) === 0x07064B50)) {
            throw new ZipException("zip: zip64 archives are not supported");
        }
        if (entryCount > limits.maxEntries) {
            throw new ZipException("zip: " + entryCount + " entries, more than the " + limits.maxEntries + " allowed");
        }
        const directoryEnd = directoryOffset + directorySize;
        if (directoryEnd > end) {
            throw new ZipException("zip: the central directory is outside the archive");
        }
        const list: ZipEntry[] = [];
        const indexes = new Map<string, number>();
        let totalSize = 0;
        let position = directoryOffset;
        for (let i = 0; i < entryCount; i++) {
            if (position + 46 > directoryEnd || ZipArchive.u32(bytes, position) !== 0x02014B50) {
                throw new ZipException("zip: invalid central directory entry");
            }
            const flags = ZipArchive.u16(bytes, position + 8);
            const method = ZipArchive.u16(bytes, position + 10);
            const crc = ZipArchive.u32(bytes, position + 16);
            const compressedSize = ZipArchive.u32(bytes, position + 20);
            const size = ZipArchive.u32(bytes, position + 24);
            const nameLength = ZipArchive.u16(bytes, position + 28);
            const headerEnd = position + 46 + nameLength + ZipArchive.u16(bytes, position + 30) + ZipArchive.u16(bytes, position + 32);
            const localOffset = ZipArchive.u32(bytes, position + 42);
            if (headerEnd > directoryEnd) {
                throw new ZipException("zip: invalid central directory entry");
            }
            // java.util.zip.ZipFile reads every name and comment as UTF-8, whatever bit 11 says, and refuses the archive when one is not
            // valid; two different byte names must not collapse into one key either
            let name: string;
            try {
                name = Utf8.decode(bytes.subarray(position + 46, position + 46 + nameLength), true);
                Utf8.decode(bytes.subarray(headerEnd - ZipArchive.u16(bytes, position + 32), headerEnd), true);
            } catch (e) {
                throw new ZipException("zip: invalid central directory entry (bad entry name or comment)");
            }
            if ((flags & 0x2041) !== 0) {
                throw new ZipException("zip: entry '" + name + "' is encrypted");
            }
            if (compressedSize === 0xFFFFFFFF || size === 0xFFFFFFFF || localOffset === 0xFFFFFFFF) {
                throw new ZipException("zip: zip64 entries are not supported");
            }
            if (method !== 0 && method !== 8) {
                throw new ZipException("zip: entry '" + name + "' uses compression method " + method + ", only stored and deflate are supported");
            }
            if (method === 0 && compressedSize !== size) {
                throw new ZipException("zip: stored entry '" + name + "' has a compressed size that is not its size");
            }
            totalSize += size;
            if (totalSize > limits.maxTotalSize) {
                throw new ZipException("zip: the entries hold more than the " + limits.maxTotalSize + " bytes allowed");
            }
            if (localOffset + 30 > directoryOffset || ZipArchive.u32(bytes, localOffset) !== 0x04034B50) {
                throw new ZipException("zip: invalid local header of entry '" + name + "'");
            }
            const dataOffset = localOffset + 30 + ZipArchive.u16(bytes, localOffset + 26) + ZipArchive.u16(bytes, localOffset + 28);
            if (dataOffset + compressedSize > directoryOffset) {
                throw new ZipException("zip: the data of entry '" + name + "' is outside the archive");
            }
            const entry = new ZipEntry(name, bytes, method, crc, compressedSize, size, dataOffset);
            const index = indexes.get(name);
            if (index === undefined) {
                indexes.set(name, list.length);
                list.push(entry);
            } else {
                list[index] = entry;
            }
            position = headerEnd;
        }
        return new ZipArchive(list, indexes);
    }

    /** Returns an archive that holds only the file <code>data</code>, named <code>name</code>: what a reader of archives gets of a file that is none. */
    public static ofFile(name: string, data: Uint8Array): ZipArchive {
        const indexes = new Map<string, number>();
        indexes.set(name, 0);
        return new ZipArchive([new ZipEntry(name, data, 0, Crc32.of(data), data.length, data.length, 0)], indexes);
    }

    /** Returns the entry named exactly <code>name</code>, or null. */
    public entry(name: string): ZipEntry | null {
        const index = this.indexes.get(name);
        return index === undefined ? null : this.list[index];
    }

    /** Returns the files (not the folders, whose names end with a slash) whose name matches <code>pattern</code>, in the order of the central directory. */
    public entries(pattern: RegExp): ZipEntry[] {
        const files: ZipEntry[] = [];
        for (let i = 0; i < this.list.length; i++) {
            const name = this.list[i].name;
            // search, unlike test, ignores the lastIndex of a global pattern
            if (name.charAt(name.length - 1) !== "/" && name.search(pattern) >= 0) {
                files.push(this.list[i]);
            }
        }
        return files;
    }

    /**
     * Returns the files (not the folders) whose name starts with <code>prefix</code> (a folder's name, slash included, or ""), in the
     * order of the central directory. The prefix is plain text, where a name built from a Home.xml attribute made into a pattern ran
     * its metacharacters (docs/FORK.md, defect 588).
     */
    public entriesStartingWith(prefix: string): ZipEntry[] {
        const files: ZipEntry[] = [];
        for (let i = 0; i < this.list.length; i++) {
            const name = this.list[i].name;
            if (name.charAt(name.length - 1) !== "/" && name.substring(0, prefix.length) === prefix) {
                files.push(this.list[i]);
            }
        }
        return files;
    }

    private static findEndOfCentralDirectory(bytes: Uint8Array): number {
        // the record is 22 bytes, then a comment of up to 65535: the one whose comment ends the archive is the record
        for (let position = bytes.length - 22; position >= 0 && position >= bytes.length - 22 - 65535; position--) {
            if (ZipArchive.u32(bytes, position) === 0x06054B50 && position + 22 + ZipArchive.u16(bytes, position + 20) === bytes.length) {
                return position;
            }
        }
        throw new ZipException("zip: not a zip archive (no end of central directory)");
    }

    private static u16(bytes: Uint8Array, offset: number): number {
        return bytes[offset] | (bytes[offset + 1] << 8);
    }

    private static u32(bytes: Uint8Array, offset: number): number {
        return (bytes[offset] | (bytes[offset + 1] << 8) | (bytes[offset + 2] << 16) | (bytes[offset + 3] << 24)) >>> 0;
    }
}
