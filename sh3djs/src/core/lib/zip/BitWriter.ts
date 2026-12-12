/** Writes bits least significant first, as deflate does, into a buffer that grows as needed. */
class BitWriter {
    private buffer: Uint8Array;
    private length: number = 0;
    private bitBuffer: number = 0;
    private bitCount: number = 0;

    public constructor(capacity: number) {
        this.buffer = new Uint8Array(capacity);
    }

    /** Writes the low <code>count</code> (at most 16) bits of <code>value</code>. */
    public bits(value: number, count: number): void {
        this.bitBuffer |= value << this.bitCount;
        this.bitCount += count;
        while (this.bitCount >= 8) {
            this.byte(this.bitBuffer & 0xFF);
            this.bitBuffer >>>= 8;
            this.bitCount -= 8;
        }
    }

    /** Pads the current byte with zero bits. */
    public alignToByte(): void {
        if (this.bitCount > 0) {
            this.bits(0, 8 - this.bitCount);
        }
    }

    /** Writes <code>data[start..end)</code> as whole bytes: the writer must be aligned. */
    public bytes(data: Uint8Array, start: number, end: number): void {
        this.reserve(end - start);
        this.buffer.set(data.subarray(start, end), this.length);
        this.length += end - start;
    }

    /** Returns a new array holding what was written, the last partial byte included. */
    public toBytes(): Uint8Array {
        this.alignToByte();
        return new Uint8Array(this.buffer.subarray(0, this.length));
    }

    private byte(value: number): void {
        this.reserve(1);
        this.buffer[this.length++] = value;
    }

    private reserve(extra: number): void {
        if (this.length + extra > this.buffer.length) {
            const grown = new Uint8Array(Math.max(this.buffer.length * 2, this.length + extra));
            grown.set(this.buffer.subarray(0, this.length));
            this.buffer = grown;
        }
    }
}
