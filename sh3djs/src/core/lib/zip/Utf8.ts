/**
 * UTF-8 as the WHATWG Encoding Standard defines it (what TextEncoder and TextDecoder do, which the browsers of the page may lack
 * or differ in): an invalid sequence decodes to U+FFFD, once per maximal invalid prefix, and a lone surrogate encodes to U+FFFD.
 * A leading byte order mark is kept, as the entry's bytes hold it.
 */
namespace Utf8 {
    /**
     * Decodes <code>bytes</code> into a string; an invalid sequence becomes U+FFFD, or, when <code>fatal</code> is true, is refused.
     * @throws ZipException when <code>fatal</code> and <code>bytes</code> is not valid UTF-8
     */
    export function decode(bytes: Uint8Array, fatal: boolean = false): string {
        const parts: string[] = [];
        let units: number[] = [];
        let i = 0;
        let broken = false;
        while (i < bytes.length) {
            const first = bytes[i++];
            let codePoint = first;
            let needed = 0;
            let lower = 0x80;
            let upper = 0xBF;
            if (first >= 0xC2 && first <= 0xDF) {
                needed = 1;
                codePoint = first & 0x1F;
            } else if (first >= 0xE0 && first <= 0xEF) {
                needed = 2;
                codePoint = first & 0x0F;
                lower = first === 0xE0 ? 0xA0 : 0x80;
                upper = first === 0xED ? 0x9F : 0xBF;
            } else if (first >= 0xF0 && first <= 0xF4) {
                needed = 3;
                codePoint = first & 0x07;
                lower = first === 0xF0 ? 0x90 : 0x80;
                upper = first === 0xF4 ? 0x8F : 0xBF;
            } else if (first >= 0x80) {
                codePoint = 0xFFFD;
                broken = true;
            }
            for (let k = 0; k < needed; k++) {
                if (i < bytes.length && bytes[i] >= lower && bytes[i] <= upper) {
                    codePoint = (codePoint << 6) | (bytes[i++] & 0x3F);
                    lower = 0x80;
                    upper = 0xBF;
                } else {
                    // the byte that broke the sequence is read again as the start of the next one
                    codePoint = 0xFFFD;
                    broken = true;
                    break;
                }
            }
            if (codePoint > 0xFFFF) {
                codePoint -= 0x10000;
                units.push(0xD800 + (codePoint >> 10), 0xDC00 + (codePoint & 0x3FF));
            } else {
                units.push(codePoint);
            }
            if (units.length >= 8192) {
                parts.push(String.fromCharCode.apply(null, units));
                units = [];
            }
        }
        if (broken && fatal) {
            throw new ZipException("utf-8: invalid byte sequence");
        }
        parts.push(String.fromCharCode.apply(null, units));
        return parts.join("");
    }

    /** Encodes <code>text</code>. */
    export function encode(text: string): Uint8Array {
        const bytes = new Uint8Array(text.length * 3);
        let length = 0;
        for (let i = 0; i < text.length; i++) {
            let codePoint = text.charCodeAt(i);
            if (codePoint >= 0xD800 && codePoint <= 0xDBFF && i + 1 < text.length
                    && text.charCodeAt(i + 1) >= 0xDC00 && text.charCodeAt(i + 1) <= 0xDFFF) {
                codePoint = 0x10000 + ((codePoint - 0xD800) << 10) + (text.charCodeAt(++i) - 0xDC00);
            } else if (codePoint >= 0xD800 && codePoint <= 0xDFFF) {
                codePoint = 0xFFFD;
            }
            if (codePoint < 0x80) {
                bytes[length++] = codePoint;
            } else if (codePoint < 0x800) {
                bytes[length++] = 0xC0 | (codePoint >> 6);
                bytes[length++] = 0x80 | (codePoint & 0x3F);
            } else if (codePoint < 0x10000) {
                bytes[length++] = 0xE0 | (codePoint >> 12);
                bytes[length++] = 0x80 | ((codePoint >> 6) & 0x3F);
                bytes[length++] = 0x80 | (codePoint & 0x3F);
            } else {
                bytes[length++] = 0xF0 | (codePoint >> 18);
                bytes[length++] = 0x80 | ((codePoint >> 12) & 0x3F);
                bytes[length++] = 0x80 | ((codePoint >> 6) & 0x3F);
                bytes[length++] = 0x80 | (codePoint & 0x3F);
            }
        }
        return new Uint8Array(bytes.subarray(0, length));
    }
}
