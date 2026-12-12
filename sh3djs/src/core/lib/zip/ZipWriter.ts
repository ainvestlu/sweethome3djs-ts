/**
 * Writes a zip archive: entries in the order added, names flagged as UTF-8, each deflated at its level (or stored when level 0, when it
 * starts with the signature of a compressed format, or when deflating does not make it smaller), sizes and CRC-32 in the local headers (no data descriptors), no zip64. The time of the
 * entries is given to {@link toBytes}, never read from the clock, so the same entries and the same time give the same bytes. It holds
 * the archive to the {@link ZipLimits} the reader applies, so that no home is saved that cannot be opened again (docs/FORK.md, defect 589).
 */
class ZipWriter {
    private readonly names: string[] = [];
    private readonly nameBytes: Uint8Array[] = [];
    private readonly contents: Uint8Array[] = [];
    private readonly levels: number[] = [];
    private readonly indexes: Map<string, number> = new Map<string, number>();
    private readonly limits: ZipLimits;
    /** The bytes of the entries, all together: what a reader inflates. */
    private total: number = 0;
    /** The most bytes the archive can take: the data stored, each name twice and the fixed parts of the headers and of the end record. */
    private size: number = 22;

    /** The limits default to the reader's. */
    public constructor(limits: ZipLimits = new ZipLimits()) {
        this.limits = limits;
    }

    /**
     * Adds the entry <code>name</code>; a string is written as UTF-8. Adding a name already added replaces that entry, which keeps
     * its place.
     * @param level 0 (stored) to 9 (see {@link Deflater.deflate})
     * @throws ZipException when the level is not an integer from 0 to 9, the archive would hold more entries or more bytes than its
     *         {@link ZipLimits} allow, the name is longer than 65535 bytes, the archive would be 4 GiB or more, or would hold 65535
     *         entries or more (zip64 is not written)
     */
    public add(name: string, data: Uint8Array | ArrayBuffer | string, level: number): void {
        if (!(level >= 0 && level <= 9) || level !== Math.floor(level)) {
            throw new ZipException("zip: the level must be an integer from 0 to 9");
        }
        const nameBytes = Utf8.encode(name);
        const bytes = typeof data === "string" ? Utf8.encode(data)
            : Object.prototype.toString.call(data) === "[object ArrayBuffer]" ? new Uint8Array(data as ArrayBuffer) : data as Uint8Array;
        const index = this.indexes.get(name);
        const total = this.total + bytes.length - (index === undefined ? 0 : this.contents[index].length);
        if (index === undefined && this.names.length >= this.limits.maxEntries) {
            throw new ZipException("zip: more than the " + this.limits.maxEntries + " entries a reader allows");
        }
        if (total > this.limits.maxTotalSize) {
            throw new ZipException("zip: the entries hold more than the " + this.limits.maxTotalSize + " bytes a reader allows");
        }
        const size = this.size + bytes.length - (index === undefined ? 0 : this.contents[index].length)
            + (index === undefined ? 76 + 2 * nameBytes.length : 0);
        if (nameBytes.length > 65535 || size > 0xFFFFFFFF) {
            throw new ZipException("zip: entry '" + name + "' is too big for a zip archive without zip64");
        }
        if (index === undefined) {
            if (this.names.length === 65534) {
                throw new ZipException("zip: too many entries for a zip archive without zip64");
            }
            this.indexes.set(name, this.names.length);
            this.names.push(name);
            this.nameBytes.push(nameBytes);
            this.contents.push(bytes);
            this.levels.push(level);
        } else {
            this.contents[index] = bytes;
            this.levels[index] = level;
        }
        this.size = size;
        this.total = total;
    }

    /**
     * Returns the archive; <code>time</code> is the modification time of every entry, as the zip format keeps it (UTC wall time,
     * two-second steps, clamped to 1980-2107).
     */
    public toBytes(time: Date): Uint8Array {
        const dosTime = ZipWriter.dosTime(time);
        const local: Uint8Array[] = [];
        const central: Uint8Array[] = [];
        let offset = 0;
        let directorySize = 0;
        for (let i = 0; i < this.names.length; i++) {
            const content = this.contents[i];
            const crc = Crc32.of(content);
            let method = 0;
            let data = content;
            if (this.levels[i] > 0 && !ZipWriter.isCompressed(content)) {
                const deflated = Deflater.deflate(content, this.levels[i]);
                if (deflated.length < content.length) {
                    method = 8;
                    data = deflated;
                }
            }
            const header = ZipWriter.header(30, 0x04034B50, method === 8 ? 20 : 10, method, dosTime, crc, data.length, content.length, this.nameBytes[i]);
            local.push(header, data);
            central.push(ZipWriter.header(46, 0x02014B50, method === 8 ? 20 : 10, method, dosTime, crc, data.length, content.length, this.nameBytes[i], offset));
            offset += header.length + data.length;
            directorySize += central[central.length - 1].length;
        }
        const end = new Uint8Array(22);
        ZipWriter.put32(end, 0, 0x06054B50);
        ZipWriter.put16(end, 8, this.names.length);
        ZipWriter.put16(end, 10, this.names.length);
        ZipWriter.put32(end, 12, directorySize);
        ZipWriter.put32(end, 16, offset);
        const archive = new Uint8Array(offset + directorySize + 22);
        let position = 0;
        const parts = local.concat(central, [end]);
        for (let i = 0; i < parts.length; i++) {
            archive.set(parts[i], position);
            position += parts[i].length;
        }
        return archive;
    }

    /** Returns the archive of {@link toBytes} as a Blob of type <code>application/zip</code>. */
    public toBlob(time: Date): Blob {
        return new Blob([this.toBytes(time)], { type: "application/zip" });
    }

    /**
     * Whether the data starts with the signature of a format that is already compressed (JPEG, PNG, GIF, zip or gzip): deflating it
     * costs seconds on a photo and does not make it smaller, so it is stored (docs/FORK.md, ruling F-A4).
     */
    private static isCompressed(data: Uint8Array): boolean {
        return (data.length >= 3 && data[0] === 0xFF && data[1] === 0xD8 && data[2] === 0xFF)
            || (data.length >= 4 && data[0] === 0x89 && data[1] === 0x50 && data[2] === 0x4E && data[3] === 0x47)
            || (data.length >= 4 && data[0] === 0x47 && data[1] === 0x49 && data[2] === 0x46 && data[3] === 0x38)
            || (data.length >= 4 && data[0] === 0x50 && data[1] === 0x4B && data[2] === 0x03 && data[3] === 0x04)
            || (data.length >= 2 && data[0] === 0x1F && data[1] === 0x8B);
    }

    /** A local file header (30 bytes, signature 0x04034B50) or a central directory header (46 bytes, with the local header's offset) followed by the name. */
    private static header(fixedSize: number, signature: number, version: number, method: number, dosTime: number, crc: number,
                          compressedSize: number, size: number, name: Uint8Array, localOffset: number = 0): Uint8Array {
        const header = new Uint8Array(fixedSize + name.length);
        const central = fixedSize === 46;
        // a central header has two more fields up front (the version made by), so the rest is shifted by 2
        const shift = central ? 2 : 0;
        ZipWriter.put32(header, 0, signature);
        if (central) {
            ZipWriter.put16(header, 4, version);
        }
        ZipWriter.put16(header, 4 + shift, version);
        // general purpose flags: bit 11, the name is UTF-8
        ZipWriter.put16(header, 6 + shift, 0x0800);
        ZipWriter.put16(header, 8 + shift, method);
        ZipWriter.put16(header, 10 + shift, dosTime & 0xFFFF);
        ZipWriter.put16(header, 12 + shift, dosTime >>> 16);
        ZipWriter.put32(header, 14 + shift, crc);
        ZipWriter.put32(header, 18 + shift, compressedSize);
        ZipWriter.put32(header, 22 + shift, size);
        ZipWriter.put16(header, 26 + shift, name.length);
        if (central) {
            ZipWriter.put32(header, 42, localOffset);
        }
        header.set(name, fixedSize);
        return header;
    }

    /** The MS-DOS time (low 16 bits) and date (high 16 bits) of <code>time</code>, in UTC, clamped to what the format holds. */
    private static dosTime(time: Date): number {
        const year = time.getUTCFullYear();
        if (year < 1980) {
            return (((1 << 5) | 1) << 16);
        }
        if (year > 2107) {
            return ((((127 << 9) | (12 << 5) | 31) << 16) | (23 << 11) | (59 << 5) | 29) >>> 0;
        }
        return ((((year - 1980) << 9) | ((time.getUTCMonth() + 1) << 5) | time.getUTCDate()) << 16
            | (time.getUTCHours() << 11) | (time.getUTCMinutes() << 5) | (time.getUTCSeconds() >> 1)) >>> 0;
    }

    private static put16(bytes: Uint8Array, offset: number, value: number): void {
        bytes[offset] = value & 0xFF;
        bytes[offset + 1] = (value >>> 8) & 0xFF;
    }

    private static put32(bytes: Uint8Array, offset: number, value: number): void {
        ZipWriter.put16(bytes, offset, value & 0xFFFF);
        ZipWriter.put16(bytes, offset + 2, value >>> 16);
    }
}
