/*
 * Our own vector and matrix functions for the 3D view (libraries wave, plan 1, Task 7), written in TypeScript from the semantics of
 * the functions of gl-matrix 2.3.2 that the page calls, which they replace (docs/FORK.md): the same names, arguments (the result array
 * first, returned) and arithmetic order, so that every float agrees bit for bit (tests/unit/fixtures/vecmath/values.txt).
 *
 * gl-matrix 2.3.2, Copyright (c) 2015, Brandon Jones, Colin MacKenzie IV, MIT licence (licenses/sweethome3djs/THIRDPARTY-LICENSE-GLMATRIX.TXT).
 */
/** 3x3 matrices, stored column-major in a <code>Float32Array</code>. */
const mat3 = {
    /** Creates the identity matrix. */
    create(): Float32Array {
        const out = new Float32Array(9);
        out[0] = 1;
        out[4] = 1;
        out[8] = 1;
        return out;
    },

    /** Copies <code>a</code> into <code>out</code>. */
    copy(out: Float32Array, a: ArrayLike<number>): Float32Array {
        for (let i = 0; i < 9; i++) {
            out[i] = a[i];
        }
        return out;
    },

    /** Sets <code>out</code> to the upper left 3x3 matrix of the 4x4 matrix <code>a</code>. */
    fromMat4(out: Float32Array, a: ArrayLike<number>): Float32Array {
        out[0] = a[0];
        out[1] = a[1];
        out[2] = a[2];
        out[3] = a[4];
        out[4] = a[5];
        out[5] = a[6];
        out[6] = a[8];
        out[7] = a[9];
        out[8] = a[10];
        return out;
    },

    /** Sets <code>out</code> to the matrix of the 2D translation by the vector <code>v</code>. */
    fromTranslation(out: Float32Array, v: ArrayLike<number>): Float32Array {
        out[0] = 1;
        out[1] = 0;
        out[2] = 0;
        out[3] = 0;
        out[4] = 1;
        out[5] = 0;
        out[6] = v[0];
        out[7] = v[1];
        out[8] = 1;
        return out;
    },

    /** Sets <code>out</code> to the product <code>a</code> x <code>b</code>. */
    mul(out: Float32Array, a: ArrayLike<number>, b: ArrayLike<number>): Float32Array {
        const a00 = a[0];
        const a01 = a[1];
        const a02 = a[2];
        const a10 = a[3];
        const a11 = a[4];
        const a12 = a[5];
        const a20 = a[6];
        const a21 = a[7];
        const a22 = a[8];
        const b00 = b[0];
        const b01 = b[1];
        const b02 = b[2];
        const b10 = b[3];
        const b11 = b[4];
        const b12 = b[5];
        const b20 = b[6];
        const b21 = b[7];
        const b22 = b[8];
        out[0] = b00 * a00 + b01 * a10 + b02 * a20;
        out[1] = b00 * a01 + b01 * a11 + b02 * a21;
        out[2] = b00 * a02 + b01 * a12 + b02 * a22;
        out[3] = b10 * a00 + b11 * a10 + b12 * a20;
        out[4] = b10 * a01 + b11 * a11 + b12 * a21;
        out[5] = b10 * a02 + b11 * a12 + b12 * a22;
        out[6] = b20 * a00 + b21 * a10 + b22 * a20;
        out[7] = b20 * a01 + b21 * a11 + b22 * a21;
        out[8] = b20 * a02 + b21 * a12 + b22 * a22;
        return out;
    },

    /** Sets <code>out</code> to <code>a</code> with every component multiplied by <code>b</code>. */
    multiplyScalar(out: Float32Array, a: ArrayLike<number>, b: number): Float32Array {
        for (let i = 0; i < 9; i++) {
            out[i] = a[i] * b;
        }
        return out;
    },

    /** Sets <code>out</code> to <code>a</code> rotated by <code>rad</code> radians. */
    rotate(out: Float32Array, a: ArrayLike<number>, rad: number): Float32Array {
        const a00 = a[0];
        const a01 = a[1];
        const a02 = a[2];
        const a10 = a[3];
        const a11 = a[4];
        const a12 = a[5];
        const a20 = a[6];
        const a21 = a[7];
        const a22 = a[8];
        const s = Math.sin(rad);
        const c = Math.cos(rad);
        out[0] = c * a00 + s * a10;
        out[1] = c * a01 + s * a11;
        out[2] = c * a02 + s * a12;
        out[3] = c * a10 - s * a00;
        out[4] = c * a11 - s * a01;
        out[5] = c * a12 - s * a02;
        out[6] = a20;
        out[7] = a21;
        out[8] = a22;
        return out;
    },

    /** Sets <code>out</code> to <code>a</code> scaled by the vector <code>v</code>. */
    scale(out: Float32Array, a: ArrayLike<number>, v: ArrayLike<number>): Float32Array {
        const x = v[0];
        const y = v[1];
        out[0] = x * a[0];
        out[1] = x * a[1];
        out[2] = x * a[2];
        out[3] = y * a[3];
        out[4] = y * a[4];
        out[5] = y * a[5];
        out[6] = a[6];
        out[7] = a[7];
        out[8] = a[8];
        return out;
    },

    /** Returns <code>true</code> if <code>a</code> and <code>b</code> have the same components. */
    exactEquals(a: ArrayLike<number>, b: ArrayLike<number>): boolean {
        for (let i = 0; i < 9; i++) {
            if (a[i] !== b[i]) {
                return false;
            }
        }
        return true;
    }
};
