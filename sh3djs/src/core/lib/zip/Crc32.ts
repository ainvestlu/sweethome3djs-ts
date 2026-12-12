/** The CRC-32 of zip, gzip and PNG (polynomial 0xEDB88320, reflected). */
namespace Crc32 {
    const table = makeTable();

    /** Returns the CRC-32 of <code>data</code> as an unsigned 32-bit integer. */
    export function of(data: Uint8Array): number {
        let crc = -1;
        for (let i = 0; i < data.length; i++) {
            crc = (crc >>> 8) ^ table[(crc ^ data[i]) & 0xff];
        }
        return (crc ^ -1) >>> 0;
    }

    function makeTable(): Int32Array {
        const entries = new Int32Array(256);
        for (let n = 0; n < 256; n++) {
            let c = n;
            for (let k = 0; k < 8; k++) {
                c = (c & 1) !== 0 ? (c >>> 1) ^ 0xEDB88320 : c >>> 1;
            }
            entries[n] = c;
        }
        return entries;
    }
}
