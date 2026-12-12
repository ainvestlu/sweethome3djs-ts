/** A file of a {@link ZipArchive}: its name and, read when asked, its bytes. Nothing is inflated until then. */
class ZipEntry {
    public readonly name: string;
    private readonly archive: Uint8Array;
    private readonly method: number;
    private readonly crc: number;
    private readonly compressedSize: number;
    private readonly size: number;
    private readonly dataOffset: number;

    /** Made by {@link ZipArchive}: the entry's header fields, already checked against the archive's bounds and limits. */
    public constructor(name: string, archive: Uint8Array, method: number, crc: number, compressedSize: number, size: number,
                       dataOffset: number) {
        this.name = name;
        this.archive = archive;
        this.method = method;
        this.crc = crc;
        this.compressedSize = compressedSize;
        this.size = size;
        this.dataOffset = dataOffset;
    }

    /**
     * Returns a new array holding the entry's data.
     * @throws ZipException when the data does not inflate to the declared size or does not match the declared CRC-32
     */
    public bytes(): Uint8Array {
        const stored = this.archive.subarray(this.dataOffset, this.dataOffset + this.compressedSize);
        let data: Uint8Array;
        if (this.method === 0) {
            data = new Uint8Array(stored);
        } else {
            data = Inflater.inflate(stored, this.size);
        }
        if (Crc32.of(data) !== this.crc) {
            throw new ZipException("zip: entry '" + this.name + "' does not match its CRC-32");
        }
        return data;
    }

    /** Returns the entry's data decoded as UTF-8 (a byte order mark is kept). */
    public text(): string {
        return Utf8.decode(this.bytes());
    }

    /** Returns the entry's data as a string of one character per byte (the character codes are the bytes). */
    public binary(): string {
        const data = this.bytes();
        const parts: string[] = [];
        for (let start = 0; start < data.length; start += 8192) {
            parts.push(String.fromCharCode.apply(null, data.subarray(start, start + 8192) as unknown as number[]));
        }
        return parts.join("");
    }
}
