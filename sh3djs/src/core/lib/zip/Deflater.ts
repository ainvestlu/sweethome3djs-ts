/**
 * RFC 1951 deflate: LZ77 with hash chains ({@link LzMatcher}, whose search length grows with the level, with lazy matching from
 * level 4), cut into blocks of up to 16 384 tokens, each written as the smallest of stored, fixed Huffman and dynamic Huffman
 * ({@link HuffmanCodes}, lengths limited to 15 bits). Level 0 stores. The bytes are not zlib's, but any inflater reads them.
 */
class Deflater {
    private static readonly BLOCK_TOKENS: number = 16384;
    private static readonly END_OF_BLOCK: number = 256;
    /** By level 1 to 9: the longest hash chain searched, the length that ends a search, and the match length from which lazy matching stops looking ahead (0: no lazy matching). */
    private static readonly CHAIN: number[] = [0, 4, 8, 32, 16, 32, 128, 256, 1024, 4096];
    private static readonly NICE: number[] = [0, 8, 16, 32, 16, 32, 128, 128, 258, 258];
    private static readonly LAZY: number[] = [0, 0, 0, 0, 4, 16, 16, 32, 128, 258];
    private static readonly FIXED_LITERAL_LENGTHS: Uint8Array = Deflater.fixedLiteralLengths();
    private static readonly FIXED_LITERAL_CODES: Uint16Array = HuffmanCodes.codes(Deflater.FIXED_LITERAL_LENGTHS);
    private static readonly FIXED_DISTANCE_LENGTHS: Uint8Array = Deflater.fixedDistanceLengths();
    private static readonly FIXED_DISTANCE_CODES: Uint16Array = HuffmanCodes.codes(Deflater.FIXED_DISTANCE_LENGTHS);

    private readonly data: Uint8Array;
    private readonly writer: BitWriter;
    /** The tokens of the block being built: a literal is its byte with length 0, a match is its distance with its length. */
    private readonly tokenValues: Uint16Array = new Uint16Array(Deflater.BLOCK_TOKENS);
    private readonly tokenLengths: Uint16Array = new Uint16Array(Deflater.BLOCK_TOKENS);
    private readonly literalFrequencies: Int32Array = new Int32Array(286);
    private readonly distanceFrequencies: Int32Array = new Int32Array(30);
    private tokenCount: number = 0;
    /** The input range the tokens of the block cover. */
    private blockStart: number = 0;
    private blockEnd: number = 0;
    /** The bits the block's extra length and distance bits take. */
    private extraBits: number = 0;

    private constructor(data: Uint8Array) {
        this.data = data;
        this.writer = new BitWriter(Math.floor(data.length / 2) + 64);
    }

    /**
     * Returns the raw deflate stream (no zlib or gzip header) of <code>data</code>.
     * @param level 0 (stored) to 9 (the longest search): 1 is the fastest, 6 the usual balance
     * @throws ZipException when the level is not an integer from 0 to 9
     */
    public static deflate(data: Uint8Array, level: number): Uint8Array {
        if (!(level >= 0 && level <= 9) || level !== Math.floor(level)) {
            throw new ZipException("deflate: the level must be an integer from 0 to 9");
        }
        const deflater = new Deflater(data);
        if (level === 0) {
            deflater.storedBlocks(0, data.length, true);
        } else {
            deflater.compress(level);
        }
        return deflater.writer.toBytes();
    }

    private static fixedLiteralLengths(): Uint8Array {
        const lengths = new Uint8Array(288);
        for (let symbol = 0; symbol < 288; symbol++) {
            lengths[symbol] = symbol < 144 ? 8 : symbol < 256 ? 9 : symbol < 280 ? 7 : 8;
        }
        return lengths;
    }

    private static fixedDistanceLengths(): Uint8Array {
        const lengths = new Uint8Array(30);
        for (let symbol = 0; symbol < 30; symbol++) {
            lengths[symbol] = 5;
        }
        return lengths;
    }

    private compress(level: number): void {
        const data = this.data;
        const matcher = new LzMatcher(data, Deflater.CHAIN[level], Deflater.NICE[level]);
        const lazy = Deflater.LAZY[level];
        let position = 0;
        matcher.find(0);
        while (position < data.length) {
            let length = matcher.length;
            const distance = matcher.distance;
            matcher.insert(position);
            // lazy matching: a longer match starting at the next byte is worth a literal here
            let lookedAhead = false;
            if (length >= 3 && length < lazy && position + 1 < data.length) {
                lookedAhead = true;
                matcher.find(position + 1);
                if (matcher.length > length) {
                    length = 0;
                }
            }
            if (length >= 3) {
                this.addMatch(length, distance);
                for (let i = 1; i < length; i++) {
                    matcher.insert(position + i);
                }
                position += length;
                matcher.find(position);
            } else {
                this.addLiteral(data[position]);
                position++;
                if (!lookedAhead) {
                    matcher.find(position);
                }
            }
        }
        this.writeBlock(true);
    }

    private addLiteral(byte: number): void {
        this.tokenValues[this.tokenCount] = byte;
        this.tokenLengths[this.tokenCount++] = 0;
        this.literalFrequencies[byte]++;
        this.blockEnd++;
        this.flushIfFull();
    }

    private addMatch(length: number, distance: number): void {
        const lengthCode = DeflateTables.LENGTH_CODE[length];
        const distanceCode = DeflateTables.DISTANCE_CODE[distance];
        this.tokenValues[this.tokenCount] = distance;
        this.tokenLengths[this.tokenCount++] = length;
        this.literalFrequencies[257 + lengthCode]++;
        this.distanceFrequencies[distanceCode]++;
        this.extraBits += DeflateTables.LENGTH_EXTRA_BITS[lengthCode] + DeflateTables.DISTANCE_EXTRA_BITS[distanceCode];
        this.blockEnd += length;
        this.flushIfFull();
    }

    private flushIfFull(): void {
        if (this.tokenCount === Deflater.BLOCK_TOKENS) {
            this.writeBlock(false);
        }
    }

    /** Writes the block of the tokens collected, in the form that takes the fewest bits, and starts the next one. */
    private writeBlock(last: boolean): void {
        this.literalFrequencies[Deflater.END_OF_BLOCK] = 1;
        const literalLengths = HuffmanCodes.lengths(this.literalFrequencies, 286, 15);
        const distanceLengths = HuffmanCodes.lengths(this.distanceFrequencies, 30, 15);
        let literalCount = 286;
        while (literalCount > 257 && literalLengths[literalCount - 1] === 0) {
            literalCount--;
        }
        let distanceCount = 30;
        while (distanceCount > 1 && distanceLengths[distanceCount - 1] === 0) {
            distanceCount--;
        }
        // the lengths of both codes, run-length coded, with the frequencies of that coding's own symbols
        const lengths: number[] = [];
        for (let i = 0; i < literalCount; i++) {
            lengths.push(literalLengths[i]);
        }
        for (let i = 0; i < distanceCount; i++) {
            lengths.push(distanceLengths[i]);
        }
        const runs = Deflater.runLengthCode(lengths);
        const codeLengthFrequencies = new Int32Array(19);
        for (let i = 0; i < runs.length; i++) {
            codeLengthFrequencies[runs[i] >> 8]++;
        }
        const codeLengthLengths = HuffmanCodes.lengths(codeLengthFrequencies, 19, 7);
        let codeLengthCount = 19;
        while (codeLengthCount > 4 && codeLengthLengths[DeflateTables.CODE_LENGTH_ORDER[codeLengthCount - 1]] === 0) {
            codeLengthCount--;
        }
        // the cost in bits of each form
        let fixedBits = 3 + this.extraBits;
        let dynamicBits = 3 + 14 + 3 * codeLengthCount + this.extraBits;
        for (let symbol = 0; symbol < 286; symbol++) {
            fixedBits += this.literalFrequencies[symbol] * Deflater.FIXED_LITERAL_LENGTHS[symbol];
            dynamicBits += this.literalFrequencies[symbol] * literalLengths[symbol];
        }
        for (let symbol = 0; symbol < 30; symbol++) {
            fixedBits += this.distanceFrequencies[symbol] * Deflater.FIXED_DISTANCE_LENGTHS[symbol];
            dynamicBits += this.distanceFrequencies[symbol] * distanceLengths[symbol];
        }
        for (let i = 0; i < runs.length; i++) {
            dynamicBits += codeLengthLengths[runs[i] >> 8] + Deflater.runExtraBits(runs[i] >> 8);
        }
        const size = this.blockEnd - this.blockStart;
        const storedBits = 8 * (size + 5 * Math.ceil(size / 65535));
        if (storedBits < fixedBits && storedBits < dynamicBits) {
            this.storedBlocks(this.blockStart, this.blockEnd, last);
        } else {
            const dynamic = dynamicBits < fixedBits;
            this.writer.bits(last ? 1 : 0, 1);
            this.writer.bits(dynamic ? 2 : 1, 2);
            if (dynamic) {
                this.writer.bits(literalCount - 257, 5);
                this.writer.bits(distanceCount - 1, 5);
                this.writer.bits(codeLengthCount - 4, 4);
                for (let i = 0; i < codeLengthCount; i++) {
                    this.writer.bits(codeLengthLengths[DeflateTables.CODE_LENGTH_ORDER[i]], 3);
                }
                const codeLengthCodes = HuffmanCodes.codes(codeLengthLengths);
                for (let i = 0; i < runs.length; i++) {
                    const symbol = runs[i] >> 8;
                    this.writer.bits(codeLengthCodes[symbol], codeLengthLengths[symbol]);
                    this.writer.bits(runs[i] & 0xFF, Deflater.runExtraBits(symbol));
                }
                this.writeTokens(literalLengths, HuffmanCodes.codes(literalLengths), HuffmanCodes.codes(distanceLengths), distanceLengths);
            } else {
                this.writeTokens(Deflater.FIXED_LITERAL_LENGTHS, Deflater.FIXED_LITERAL_CODES, Deflater.FIXED_DISTANCE_CODES, Deflater.FIXED_DISTANCE_LENGTHS);
            }
        }
        this.tokenCount = 0;
        this.blockStart = this.blockEnd;
        this.extraBits = 0;
        for (let symbol = 0; symbol < 286; symbol++) {
            this.literalFrequencies[symbol] = 0;
        }
        for (let symbol = 0; symbol < 30; symbol++) {
            this.distanceFrequencies[symbol] = 0;
        }
    }

    private writeTokens(literalLengths: Uint8Array, literalCodes: Uint16Array, distanceCodes: Uint16Array,
                        distanceLengths: Uint8Array): void {
        for (let i = 0; i < this.tokenCount; i++) {
            const length = this.tokenLengths[i];
            if (length === 0) {
                this.writer.bits(literalCodes[this.tokenValues[i]], literalLengths[this.tokenValues[i]]);
            } else {
                const lengthCode = DeflateTables.LENGTH_CODE[length];
                this.writer.bits(literalCodes[257 + lengthCode], literalLengths[257 + lengthCode]);
                this.writer.bits(length - DeflateTables.LENGTH_BASE[lengthCode], DeflateTables.LENGTH_EXTRA_BITS[lengthCode]);
                const distance = this.tokenValues[i];
                const distanceCode = DeflateTables.DISTANCE_CODE[distance];
                this.writer.bits(distanceCodes[distanceCode], distanceLengths[distanceCode]);
                this.writer.bits(distance - DeflateTables.DISTANCE_BASE[distanceCode], DeflateTables.DISTANCE_EXTRA_BITS[distanceCode]);
            }
        }
        this.writer.bits(literalCodes[Deflater.END_OF_BLOCK], literalLengths[Deflater.END_OF_BLOCK]);
    }

    /** Writes <code>data[start..end)</code> as stored blocks of up to 65535 bytes (one empty block for an empty range). */
    private storedBlocks(start: number, end: number, last: boolean): void {
        let position = start;
        do {
            const size = Math.min(65535, end - position);
            const final = last && position + size === end;
            this.writer.bits(final ? 1 : 0, 1);
            this.writer.bits(0, 2);
            this.writer.alignToByte();
            this.writer.bits(size, 16);
            this.writer.bits(~size & 0xFFFF, 16);
            this.writer.bytes(this.data, position, position + size);
            position += size;
        } while (position < end);
    }

    /**
     * Run-length codes code lengths as the code length code does: each element is the symbol (0 to 18) shifted left by 8, plus its
     * extra bits (a repeat count less its minimum).
     */
    private static runLengthCode(lengths: number[]): number[] {
        const runs: number[] = [];
        let i = 0;
        while (i < lengths.length) {
            const value = lengths[i];
            let run = 1;
            while (i + run < lengths.length && lengths[i + run] === value) {
                run++;
            }
            i += run;
            if (value === 0 && run >= 3) {
                while (run >= 3) {
                    const repeat = Math.min(run, 138);
                    runs.push(repeat >= 11 ? (18 << 8) | (repeat - 11) : (17 << 8) | (repeat - 3));
                    run -= repeat;
                }
            } else if (value !== 0 && run >= 4) {
                runs.push(value << 8);
                run--;
                while (run >= 3) {
                    const repeat = Math.min(run, 6);
                    runs.push((16 << 8) | (repeat - 3));
                    run -= repeat;
                }
            }
            for (; run > 0; run--) {
                runs.push(value << 8);
            }
        }
        return runs;
    }

    private static runExtraBits(symbol: number): number {
        return symbol === 16 ? 2 : symbol === 17 ? 3 : symbol === 18 ? 7 : 0;
    }
}
