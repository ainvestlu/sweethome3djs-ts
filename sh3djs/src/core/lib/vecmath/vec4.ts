/*
 * Our own vector and matrix functions for the 3D view (libraries wave, plan 1, Task 7), written in TypeScript from the semantics of
 * the functions of gl-matrix 2.3.2 that the page calls, which they replace (docs/FORK.md): the same names, arguments (the result array
 * first, returned) and arithmetic order, so that every float agrees bit for bit (tests/unit/fixtures/vecmath/values.txt).
 *
 * gl-matrix 2.3.2, Copyright (c) 2015, Brandon Jones, Colin MacKenzie IV, MIT licence (licenses/sweethome3djs/THIRDPARTY-LICENSE-GLMATRIX.TXT).
 */
/** Four-component vectors, stored in a <code>Float32Array</code>. */
const vec4 = {
    /** Creates a vector from its four components. */
    fromValues(x: number, y: number, z: number, w: number): Float32Array {
        const out = new Float32Array(4);
        out[0] = x;
        out[1] = y;
        out[2] = z;
        out[3] = w;
        return out;
    },

    /** Returns <code>true</code> if each component of <code>a</code> is within the tolerance, relative to the larger magnitude (at least 1), of that of <code>b</code>. */
    equals(a: ArrayLike<number>, b: ArrayLike<number>): boolean {
        const epsilon = 0.000001;
        const a0 = a[0];
        const a1 = a[1];
        const a2 = a[2];
        const a3 = a[3];
        const b0 = b[0];
        const b1 = b[1];
        const b2 = b[2];
        const b3 = b[3];
        return Math.abs(a0 - b0) <= epsilon * Math.max(1, Math.abs(a0), Math.abs(b0))
            && Math.abs(a1 - b1) <= epsilon * Math.max(1, Math.abs(a1), Math.abs(b1))
            && Math.abs(a2 - b2) <= epsilon * Math.max(1, Math.abs(a2), Math.abs(b2))
            && Math.abs(a3 - b3) <= epsilon * Math.max(1, Math.abs(a3), Math.abs(b3));
    }
};
