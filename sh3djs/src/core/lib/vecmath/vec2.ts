/*
 * Our own vector and matrix functions for the 3D view (libraries wave, plan 1, Task 7), written in TypeScript from the semantics of
 * the functions of gl-matrix 2.3.2 that the page calls, which they replace (docs/FORK.md): the same names, arguments (the result array
 * first, returned) and arithmetic order, so that every float agrees bit for bit (tests/unit/fixtures/vecmath/values.txt).
 *
 * gl-matrix 2.3.2, Copyright (c) 2015, Brandon Jones, Colin MacKenzie IV, MIT licence (licenses/sweethome3djs/THIRDPARTY-LICENSE-GLMATRIX.TXT).
 */
/** Two-component vectors, stored in a <code>Float32Array</code>. */
const vec2 = {
    /** Creates a vector from its two components. */
    fromValues(x: number, y: number): Float32Array {
        const out = new Float32Array(2);
        out[0] = x;
        out[1] = y;
        return out;
    }
};
