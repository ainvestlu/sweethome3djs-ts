/**
 * A canonical Huffman code of RFC 1951 (section 3.2.2) ready to decode. Building it costs O(symbols), whatever the code lengths (a
 * lookup table of every code would cost 2^15 for a 15-bit code, which a hostile stream repeats in every block): codes of up to
 * <code>ROOT_BITS</code> bits are found with one lookup in a small table, the longer ones by walking the canonical code bit by bit
 * (the counts of each length and the symbols in code order, as zlib's puff does).
 */
class HuffmanTable {
    private static readonly ROOT_BITS: number = 9;

    /** The longest code, in bits. */
    public readonly maxLength: number;
    /** The number of bits the root table is indexed by. */
    public readonly rootBits: number;
    /** Indexed by the next <code>rootBits</code> bits of input (first bit lowest): the symbol shifted left by 4 plus the code's length, 0 for a code longer than <code>rootBits</code> or none. */
    public readonly root: Int32Array;
    /** The number of codes of each length. */
    public readonly counts: Int32Array = new Int32Array(16);
    /** The symbols with a code, by increasing code length and, within a length, by symbol: the order of the canonical codes. */
    public readonly symbols: Int32Array;

    /**
     * Builds the table of the code whose symbol <code>i</code> has the length <code>lengths[i]</code> (0: the symbol has no code).
     * @param complete true when the code must be complete (no bit pattern left unused), as the code length code must; false for the
     *        literal/length and distance codes, which zlib also accepts incomplete when they hold one code of one bit, or none
     * @throws ZipException when the lengths are over-subscribed (more codes than the lengths leave room for), or incomplete when that is refused
     */
    public constructor(lengths: Uint8Array | number[], count: number, complete: boolean) {
        let maxLength = 0;
        let used = 0;
        for (let symbol = 0; symbol < count; symbol++) {
            this.counts[lengths[symbol]]++;
            maxLength = Math.max(maxLength, lengths[symbol]);
            used += lengths[symbol] > 0 ? 1 : 0;
        }
        this.counts[0] = 0;
        let room = 1;
        const offsets = new Int32Array(17);
        for (let length = 1; length <= 15; length++) {
            room = (room << 1) - this.counts[length];
            if (room < 0) {
                throw new ZipException("deflate: over-subscribed Huffman code");
            }
            offsets[length + 1] = offsets[length] + this.counts[length];
        }
        if (room > 0 && (complete || maxLength > 1)) {
            throw new ZipException("deflate: incomplete Huffman code");
        }
        this.maxLength = maxLength;
        this.rootBits = Math.min(maxLength, HuffmanTable.ROOT_BITS);
        this.root = new Int32Array(1 << this.rootBits);
        this.symbols = new Int32Array(used);
        const nextCode = new Int32Array(17);
        for (let length = 1; length < 16; length++) {
            nextCode[length + 1] = (nextCode[length] + this.counts[length]) << 1;
        }
        for (let symbol = 0; symbol < count; symbol++) {
            const length = lengths[symbol];
            if (length > 0) {
                this.symbols[offsets[length]++] = symbol;
                const code = nextCode[length]++;
                if (length <= this.rootBits) {
                    // the code is read most significant bit first, the input least significant bit first
                    let reversed = 0;
                    for (let bit = 0; bit < length; bit++) {
                        reversed |= ((code >> bit) & 1) << (length - 1 - bit);
                    }
                    for (let index = reversed; index < this.root.length; index += 1 << length) {
                        this.root[index] = (symbol << 4) | length;
                    }
                }
            }
        }
    }
}
