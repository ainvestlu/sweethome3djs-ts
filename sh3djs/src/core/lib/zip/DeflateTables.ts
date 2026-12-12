/** The constants RFC 1951 gives to the length and distance codes, shared by {@link Inflater} and {@link Deflater}. */
namespace DeflateTables {
    /** The smallest match length of each length code (symbols 257 to 285). */
    export const LENGTH_BASE: number[] = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
    /** The extra bits that follow each length code. */
    export const LENGTH_EXTRA_BITS: number[] = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
    /** The smallest distance of each distance code. */
    export const DISTANCE_BASE: number[] = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
    /** The extra bits that follow each distance code. */
    export const DISTANCE_EXTRA_BITS: number[] = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
    /** The order in which a dynamic block lists the lengths of its code length code. */
    export const CODE_LENGTH_ORDER: number[] = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
    /** The length code (0 to 28, symbol 257 + the index) of each match length from 3 to 258. */
    export const LENGTH_CODE: Uint8Array = codeIndexes(LENGTH_BASE, LENGTH_EXTRA_BITS, 259);
    /** The distance code (0 to 29) of each distance from 1 to 32768. */
    export const DISTANCE_CODE: Uint8Array = codeIndexes(DISTANCE_BASE, DISTANCE_EXTRA_BITS, 32769);

    function codeIndexes(base: number[], extraBits: number[], size: number): Uint8Array {
        const indexes = new Uint8Array(size);
        for (let code = 0; code < base.length; code++) {
            // a later code wins where two overlap: 258 is the length code 285, not the last bits of 284
            for (let value = base[code]; value < base[code] + (1 << extraBits[code]); value++) {
                indexes[value] = code;
            }
        }
        return indexes;
    }
}
