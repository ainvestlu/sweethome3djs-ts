/**
 * RFC 1951 inflate (stored, fixed Huffman and dynamic Huffman blocks) into a buffer whose size the caller knows and has already
 * checked against its limits: the output can never grow past it, so a deflate bomb stops as soon as it writes one byte too many.
 */
class Inflater {
    private static readonly FIXED_LITERALS: HuffmanTable = Inflater.fixedLiterals();
    private static readonly FIXED_DISTANCES: HuffmanTable = Inflater.fixedDistances();

    private readonly data: Uint8Array;
    private readonly output: Uint8Array;
    private position: number = 0;
    private outputLength: number = 0;
    private bitBuffer: number = 0;
    private bitCount: number = 0;

    private constructor(data: Uint8Array, expectedSize: number) {
        this.data = data;
        this.output = new Uint8Array(expectedSize);
    }

    /**
     * Inflates the raw deflate stream <code>data</code>, which must give exactly <code>expectedSize</code> bytes.
     * @throws ZipException when the stream is malformed or truncated, gives more or fewer bytes than expected, or is too small to hold
     *         that many (deflate never expands more than 1032 times: a larger expected size is a lie, refused without allocating it)
     */
    public static inflate(data: Uint8Array, expectedSize: number): Uint8Array {
        if (expectedSize > data.length * 1032) {
            throw new ZipException("deflate: the declared size is more than a deflate stream of this length can give");
        }
        const inflater = new Inflater(data, expectedSize);
        let last = 0;
        while (last === 0) {
            last = inflater.bits(1);
            const type = inflater.bits(2);
            if (type === 0) {
                inflater.storedBlock();
            } else if (type === 1) {
                inflater.codedBlock(Inflater.FIXED_LITERALS, Inflater.FIXED_DISTANCES);
            } else if (type === 2) {
                inflater.dynamicBlock();
            } else {
                throw new ZipException("deflate: invalid block type");
            }
        }
        if (inflater.outputLength !== expectedSize) {
            throw new ZipException("deflate: the stream gives " + inflater.outputLength + " bytes, not the declared " + expectedSize);
        }
        return inflater.output;
    }

    private static fixedLiterals(): HuffmanTable {
        const lengths = new Uint8Array(288);
        for (let symbol = 0; symbol < 288; symbol++) {
            lengths[symbol] = symbol < 144 ? 8 : symbol < 256 ? 9 : symbol < 280 ? 7 : 8;
        }
        return new HuffmanTable(lengths, 288, true);
    }

    private static fixedDistances(): HuffmanTable {
        // RFC 1951 section 3.2.6: 32 codes of 5 bits, of which 30 and 31 never occur in a stream
        const lengths = new Uint8Array(32);
        for (let symbol = 0; symbol < 32; symbol++) {
            lengths[symbol] = 5;
        }
        return new HuffmanTable(lengths, 32, true);
    }

    private bits(count: number): number {
        while (this.bitCount < count) {
            if (this.position >= this.data.length) {
                throw new ZipException("deflate: unexpected end of data");
            }
            this.bitBuffer |= this.data[this.position++] << this.bitCount;
            this.bitCount += 8;
        }
        const value = this.bitBuffer & ((1 << count) - 1);
        this.bitBuffer >>>= count;
        this.bitCount -= count;
        return value;
    }

    private symbol(table: HuffmanTable): number {
        while (this.bitCount < table.maxLength && this.position < this.data.length) {
            this.bitBuffer |= this.data[this.position++] << this.bitCount;
            this.bitCount += 8;
        }
        const entry = table.root[this.bitBuffer & ((1 << table.rootBits) - 1)];
        let length = entry & 15;
        if (length > 0) {
            this.consume(length);
            return entry >> 4;
        }
        // a code longer than the root table: walk the canonical code one bit at a time
        let code = 0;
        let first = 0;
        let index = 0;
        for (length = 1; length <= table.maxLength; length++) {
            if (length > this.bitCount) {
                throw new ZipException("deflate: unexpected end of data");
            }
            code |= (this.bitBuffer >>> (length - 1)) & 1;
            const count = table.counts[length];
            if (code - count < first) {
                this.consume(length);
                return table.symbols[index + code - first];
            }
            index += count;
            first = (first + count) << 1;
            code <<= 1;
        }
        throw new ZipException("deflate: invalid Huffman code");
    }

    private consume(length: number): void {
        if (length > this.bitCount) {
            throw new ZipException("deflate: unexpected end of data");
        }
        this.bitBuffer >>>= length;
        this.bitCount -= length;
    }

    private storedBlock(): void {
        // the rest of the byte is skipped; the length and its complement follow on byte boundaries, so no bit is left buffered after them
        this.bits(this.bitCount & 7);
        const length = this.bits(16);
        if (length !== (~this.bits(16) & 0xFFFF)) {
            throw new ZipException("deflate: stored block length does not match its complement");
        }
        if (this.position + length > this.data.length || this.outputLength + length > this.output.length) {
            throw new ZipException("deflate: stored block is truncated or longer than the declared size");
        }
        this.output.set(this.data.subarray(this.position, this.position + length), this.outputLength);
        this.position += length;
        this.outputLength += length;
    }

    private dynamicBlock(): void {
        const literalCount = this.bits(5) + 257;
        const distanceCount = this.bits(5) + 1;
        const codeLengthCount = this.bits(4) + 4;
        if (literalCount > 286 || distanceCount > 30) {
            throw new ZipException("deflate: too many length or distance codes");
        }
        const codeLengthLengths = new Uint8Array(19);
        for (let i = 0; i < codeLengthCount; i++) {
            codeLengthLengths[DeflateTables.CODE_LENGTH_ORDER[i]] = this.bits(3);
        }
        const codeLengthTable = new HuffmanTable(codeLengthLengths, 19, true);
        const total = literalCount + distanceCount;
        const lengths = new Uint8Array(total);
        let filled = 0;
        while (filled < total) {
            const symbol = this.symbol(codeLengthTable);
            if (symbol < 16) {
                lengths[filled++] = symbol;
            } else {
                let value = 0;
                let repeat: number;
                if (symbol === 16) {
                    if (filled === 0) {
                        throw new ZipException("deflate: a length repeats the previous one before any");
                    }
                    value = lengths[filled - 1];
                    repeat = 3 + this.bits(2);
                } else if (symbol === 17) {
                    repeat = 3 + this.bits(3);
                } else {
                    repeat = 11 + this.bits(7);
                }
                if (filled + repeat > total) {
                    throw new ZipException("deflate: the code lengths repeat past their count");
                }
                while (repeat-- > 0) {
                    lengths[filled++] = value;
                }
            }
        }
        if (lengths[256] === 0) {
            throw new ZipException("deflate: the block has no end-of-block code");
        }
        this.codedBlock(new HuffmanTable(lengths.subarray(0, literalCount), literalCount, false),
            new HuffmanTable(lengths.subarray(literalCount), distanceCount, false));
    }

    private codedBlock(literals: HuffmanTable, distances: HuffmanTable): void {
        const output = this.output;
        for (;;) {
            const symbol = this.symbol(literals);
            if (symbol < 256) {
                if (this.outputLength >= output.length) {
                    throw new ZipException("deflate: the stream gives more bytes than the declared size");
                }
                output[this.outputLength++] = symbol;
            } else if (symbol === 256) {
                return;
            } else {
                const lengthIndex = symbol - 257;
                if (lengthIndex >= 29) {
                    throw new ZipException("deflate: invalid length code");
                }
                const length = DeflateTables.LENGTH_BASE[lengthIndex] + this.bits(DeflateTables.LENGTH_EXTRA_BITS[lengthIndex]);
                const distanceSymbol = this.symbol(distances);
                if (distanceSymbol >= 30) {
                    throw new ZipException("deflate: invalid distance code");
                }
                const distance = DeflateTables.DISTANCE_BASE[distanceSymbol] + this.bits(DeflateTables.DISTANCE_EXTRA_BITS[distanceSymbol]);
                if (distance > this.outputLength) {
                    throw new ZipException("deflate: a match reaches before the start of the data");
                }
                if (this.outputLength + length > output.length) {
                    throw new ZipException("deflate: the stream gives more bytes than the declared size");
                }
                // byte by byte: a match may overlap the bytes it is writing
                for (let i = 0; i < length; i++, this.outputLength++) {
                    output[this.outputLength] = output[this.outputLength - distance];
                }
            }
        }
    }
}
