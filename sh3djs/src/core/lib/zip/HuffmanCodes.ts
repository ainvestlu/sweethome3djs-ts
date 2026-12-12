/** Builds the Huffman codes {@link Deflater} writes: lengths limited to a maximum, then the canonical codes of RFC 1951 (section 3.2.2). */
namespace HuffmanCodes {
    /**
     * Returns the code length of each of the first <code>count</code> symbols (0 for a symbol that never occurs), none longer than
     * <code>maxBits</code>, forming a complete prefix code: the more a symbol occurs, the shorter its code. Fewer than two used
     * symbols are completed with unused ones, as a one-code tree is not a valid deflate code.
     */
    export function lengths(frequencies: Int32Array, count: number, maxBits: number): Uint8Array {
        const symbols: number[] = [];
        for (let symbol = 0; symbol < count; symbol++) {
            if (frequencies[symbol] > 0) {
                symbols.push(symbol);
            }
        }
        for (let symbol = 0; symbols.length < 2; symbol++) {
            if (frequencies[symbol] === 0) {
                symbols.push(symbol);
            }
        }
        // the rarest first, the lowest symbol first among equals
        symbols.sort((a, b) => Math.max(frequencies[a], 1) - Math.max(frequencies[b], 1) || a - b);
        const leaves = symbols.length;
        // Huffman's tree with two queues: the leaves in order, then the nodes made, which come out in order too
        const weights: number[] = [];
        const parents: number[] = [];
        for (let i = 0; i < leaves; i++) {
            weights.push(Math.max(frequencies[symbols[i]], 1));
        }
        let nextLeaf = 0;
        let nextNode = leaves;
        for (let made = 0; made < leaves - 1; made++) {
            let weight = 0;
            for (let child = 0; child < 2; child++) {
                if (nextLeaf < leaves && (nextNode >= weights.length || weights[nextLeaf] <= weights[nextNode])) {
                    weight += weights[nextLeaf];
                    parents[nextLeaf++] = weights.length;
                } else {
                    weight += weights[nextNode];
                    parents[nextNode++] = weights.length;
                }
            }
            weights.push(weight);
        }
        // each node is made after its children, so the depths come from the root down
        const depths: number[] = [];
        depths[weights.length - 1] = 0;
        for (let node = weights.length - 2; node >= 0; node--) {
            depths[node] = depths[parents[node]] + 1;
        }
        // too long codes are cut to maxBits, which overfills the tree: lengthen shorter codes until it is exactly full again
        const lengthCounts = new Int32Array(maxBits + 1);
        for (let leaf = 0; leaf < leaves; leaf++) {
            lengthCounts[Math.min(depths[leaf], maxBits)]++;
        }
        let filled = 0;
        for (let length = 1; length <= maxBits; length++) {
            filled += lengthCounts[length] << (maxBits - length);
        }
        for (; filled > (1 << maxBits); filled--) {
            lengthCounts[maxBits]--;
            let length = maxBits - 1;
            while (lengthCounts[length] === 0) {
                length--;
            }
            lengthCounts[length]--;
            lengthCounts[length + 1] += 2;
        }
        const lengths = new Uint8Array(count);
        let leaf = 0;
        for (let length = maxBits; length >= 1; length--) {
            for (let i = 0; i < lengthCounts[length]; i++) {
                lengths[symbols[leaf++]] = length;
            }
        }
        return lengths;
    }

    /** Returns the canonical code of each symbol, with its bits reversed so that they can be written least significant first. */
    export function codes(lengths: Uint8Array): Uint16Array {
        const lengthCounts = new Int32Array(17);
        for (let symbol = 0; symbol < lengths.length; symbol++) {
            lengthCounts[lengths[symbol]]++;
        }
        lengthCounts[0] = 0;
        const nextCode = new Int32Array(17);
        for (let length = 1; length < 16; length++) {
            nextCode[length + 1] = (nextCode[length] + lengthCounts[length]) << 1;
        }
        const codes = new Uint16Array(lengths.length);
        for (let symbol = 0; symbol < lengths.length; symbol++) {
            const length = lengths[symbol];
            const code = nextCode[length]++;
            let reversed = 0;
            for (let bit = 0; bit < length; bit++) {
                reversed |= ((code >> bit) & 1) << (length - 1 - bit);
            }
            codes[symbol] = reversed;
        }
        return codes;
    }
}
