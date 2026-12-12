/**
 * A canonical Huffman code of RFC 1951 (section 3.2.2) ready to decode: one lookup of <code>maxLength</code> bits gives the symbol
 * and the length of its code.
 */
class HuffmanTable {
    /** The longest code, in bits: the lookup takes this many bits of input. */
    public readonly maxLength: number;
    /** Indexed by the next <code>maxLength</code> bits of input (first bit lowest): the symbol shifted left by 4 plus the code's length, 0 for a bit pattern no code starts with. */
    public readonly entries: Int32Array;

    /**
     * Builds the table of the code whose symbol <code>i</code> has the length <code>lengths[i]</code> (0: the symbol has no code).
     * @throws ZipException when the lengths are over-subscribed (more codes than the lengths leave room for)
     */
    public constructor(lengths: Uint8Array | number[], count: number) {
        const lengthCounts = new Int32Array(16);
        let maxLength = 0;
        for (let symbol = 0; symbol < count; symbol++) {
            lengthCounts[lengths[symbol]]++;
            maxLength = Math.max(maxLength, lengths[symbol]);
        }
        let room = 1;
        const nextCode = new Int32Array(17);
        for (let length = 1; length <= 15; length++) {
            room = (room << 1) - lengthCounts[length];
            if (room < 0) {
                throw new ZipException("deflate: over-subscribed Huffman code");
            }
            nextCode[length + 1] = (nextCode[length] + lengthCounts[length]) << 1;
        }
        this.maxLength = maxLength;
        this.entries = new Int32Array(1 << maxLength);
        for (let symbol = 0; symbol < count; symbol++) {
            const length = lengths[symbol];
            if (length > 0) {
                const code = nextCode[length]++;
                // the code is read most significant bit first, the input least significant bit first
                let reversed = 0;
                for (let bit = 0; bit < length; bit++) {
                    reversed |= ((code >> bit) & 1) << (length - 1 - bit);
                }
                for (let index = reversed; index < this.entries.length; index += 1 << length) {
                    this.entries[index] = (symbol << 4) | length;
                }
            }
        }
    }
}
