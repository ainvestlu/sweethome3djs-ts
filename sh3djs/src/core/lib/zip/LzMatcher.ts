/**
 * Finds the longest earlier repeat of the bytes at a position (LZ77 over a 32 KiB window) through hash chains: every position
 * inserted is linked to the earlier ones that start with the same three bytes, and a search follows that chain for at most
 * <code>maxChain</code> links, stopping at a match of <code>niceLength</code>. {@link Deflater} drives it: search, then insert.
 */
class LzMatcher {
    private static readonly HASH_BITS: number = 15;
    private static readonly WINDOW_MASK: number = 32767;
    /** The farthest distance searched: the chain's links of the last 262 positions of the window may already be overwritten. */
    private static readonly MAX_DISTANCE: number = 32506;
    /** A match of three bytes this far or farther costs more bits than its three literals would. */
    private static readonly MAX_SHORT_DISTANCE: number = 4096;

    /** The length of the match the last {@link find} found, 0 for none (shorter than three bytes). */
    public length: number = 0;
    /** The distance back of the match the last {@link find} found. */
    public distance: number = 0;

    private readonly data: Uint8Array;
    private readonly maxChain: number;
    private readonly niceLength: number;
    /** By hash: the latest position inserted plus one, 0 for none. */
    private readonly heads: Int32Array = new Int32Array(1 << LzMatcher.HASH_BITS);
    /** By position in the window: the previous position inserted with the same hash, plus one. */
    private readonly previous: Int32Array = new Int32Array(LzMatcher.WINDOW_MASK + 1);

    public constructor(data: Uint8Array, maxChain: number, niceLength: number) {
        this.data = data;
        this.maxChain = maxChain;
        this.niceLength = niceLength;
    }

    /** Makes <code>position</code> a candidate for the searches after it. */
    public insert(position: number): void {
        if (position + 3 <= this.data.length) {
            const hash = this.hash(position);
            this.previous[position & LzMatcher.WINDOW_MASK] = this.heads[hash];
            this.heads[hash] = position + 1;
        }
    }

    /** Searches the longest match at <code>position</code> among the positions inserted, and sets {@link length} and {@link distance}. */
    public find(position: number): void {
        const data = this.data;
        const maxLength = Math.min(258, data.length - position);
        this.length = 0;
        this.distance = 0;
        if (maxLength < 3) {
            return;
        }
        let best = 2;
        let chain = this.maxChain;
        let candidate = this.heads[this.hash(position)] - 1;
        while (candidate >= 0 && position - candidate <= LzMatcher.MAX_DISTANCE && chain-- > 0) {
            if (data[candidate + best] === data[position + best]) {
                let length = 0;
                while (length < maxLength && data[candidate + length] === data[position + length]) {
                    length++;
                }
                if (length > best) {
                    best = length;
                    this.distance = position - candidate;
                    if (length >= this.niceLength || length === maxLength) {
                        break;
                    }
                }
            }
            candidate = this.previous[candidate & LzMatcher.WINDOW_MASK] - 1;
        }
        if (best >= 3 && (best > 3 || this.distance < LzMatcher.MAX_SHORT_DISTANCE)) {
            this.length = best;
        }
    }

    private hash(position: number): number {
        const data = this.data;
        return (((data[position] << 10) ^ (data[position + 1] << 5) ^ data[position + 2]) * 0x9E3779B1 >>> 0) >>> (32 - LzMatcher.HASH_BITS);
    }
}
