/*
 * Our own vector and matrix functions for the 3D view (libraries wave, plan 1, Task 7), written in TypeScript from the semantics of
 * the functions of gl-matrix 2.3.2 that the page calls, which they replace (docs/FORK.md): the same names, arguments (the result array
 * first, returned) and arithmetic order, so that every float agrees bit for bit (tests/unit/fixtures/vecmath/values.txt).
 *
 * gl-matrix 2.3.2, Copyright (c) 2015, Brandon Jones, Colin MacKenzie IV, MIT licence (licenses/sweethome3djs/THIRDPARTY-LICENSE-GLMATRIX.TXT).
 */
/** Three-component vectors, stored in a <code>Float32Array</code>. */
const vec3 = {
    /** Creates the zero vector. */
    create(): Float32Array {
        return new Float32Array(3);
    },

    /** Creates a vector from its three components. */
    fromValues(x: number, y: number, z: number): Float32Array {
        const out = new Float32Array(3);
        out[0] = x;
        out[1] = y;
        out[2] = z;
        return out;
    },

    /** Creates a copy of <code>a</code>. */
    clone(a: ArrayLike<number>): Float32Array {
        const out = new Float32Array(3);
        out[0] = a[0];
        out[1] = a[1];
        out[2] = a[2];
        return out;
    },

    /** Copies <code>a</code> into <code>out</code>. */
    copy(out: Float32Array, a: ArrayLike<number>): Float32Array {
        out[0] = a[0];
        out[1] = a[1];
        out[2] = a[2];
        return out;
    },

    /** Sets the components of <code>out</code>. */
    set(out: Float32Array, x: number, y: number, z: number): Float32Array {
        out[0] = x;
        out[1] = y;
        out[2] = z;
        return out;
    },

    /** Sets <code>out</code> to <code>a + b</code>. */
    add(out: Float32Array, a: ArrayLike<number>, b: ArrayLike<number>): Float32Array {
        out[0] = a[0] + b[0];
        out[1] = a[1] + b[1];
        out[2] = a[2] + b[2];
        return out;
    },

    /** Sets <code>out</code> to <code>a - b</code>. */
    subtract(out: Float32Array, a: ArrayLike<number>, b: ArrayLike<number>): Float32Array {
        out[0] = a[0] - b[0];
        out[1] = a[1] - b[1];
        out[2] = a[2] - b[2];
        return out;
    },

    /** Alias of <code>subtract</code>. */
    sub(out: Float32Array, a: ArrayLike<number>, b: ArrayLike<number>): Float32Array {
        return vec3.subtract(out, a, b);
    },

    /** Sets <code>out</code> to the product of <code>a</code> and <code>b</code>, component by component. */
    mul(out: Float32Array, a: ArrayLike<number>, b: ArrayLike<number>): Float32Array {
        out[0] = a[0] * b[0];
        out[1] = a[1] * b[1];
        out[2] = a[2] * b[2];
        return out;
    },

    /** Sets <code>out</code> to the smaller components of <code>a</code> and <code>b</code>. */
    min(out: Float32Array, a: ArrayLike<number>, b: ArrayLike<number>): Float32Array {
        out[0] = Math.min(a[0], b[0]);
        out[1] = Math.min(a[1], b[1]);
        out[2] = Math.min(a[2], b[2]);
        return out;
    },

    /** Sets <code>out</code> to the larger components of <code>a</code> and <code>b</code>. */
    max(out: Float32Array, a: ArrayLike<number>, b: ArrayLike<number>): Float32Array {
        out[0] = Math.max(a[0], b[0]);
        out[1] = Math.max(a[1], b[1]);
        out[2] = Math.max(a[2], b[2]);
        return out;
    },

    /** Sets <code>out</code> to <code>a</code> scaled by <code>b</code>. */
    scale(out: Float32Array, a: ArrayLike<number>, b: number): Float32Array {
        out[0] = a[0] * b;
        out[1] = a[1] * b;
        out[2] = a[2] * b;
        return out;
    },

    /** Returns the square of the distance between <code>a</code> and <code>b</code>. */
    squaredDistance(a: ArrayLike<number>, b: ArrayLike<number>): number {
        const x = b[0] - a[0];
        const y = b[1] - a[1];
        const z = b[2] - a[2];
        return x * x + y * y + z * z;
    },

    /** Returns the length of <code>a</code>. */
    length(a: ArrayLike<number>): number {
        const x = a[0];
        const y = a[1];
        const z = a[2];
        return Math.sqrt(x * x + y * y + z * z);
    },

    /** Returns the square of the length of <code>a</code>. */
    squaredLength(a: ArrayLike<number>): number {
        const x = a[0];
        const y = a[1];
        const z = a[2];
        return x * x + y * y + z * z;
    },

    /** Sets <code>out</code> to the opposite of <code>a</code>. */
    negate(out: Float32Array, a: ArrayLike<number>): Float32Array {
        out[0] = -a[0];
        out[1] = -a[1];
        out[2] = -a[2];
        return out;
    },

    /** Sets <code>out</code> to <code>a</code> of length 1; <code>out</code> is left as it is when <code>a</code> is the zero vector. */
    normalize(out: Float32Array, a: ArrayLike<number>): Float32Array {
        const x = a[0];
        const y = a[1];
        const z = a[2];
        let len = x * x + y * y + z * z;
        if (len > 0) {
            len = 1 / Math.sqrt(len);
            out[0] = a[0] * len;
            out[1] = a[1] * len;
            out[2] = a[2] * len;
        }
        return out;
    },

    /** Returns the dot product of <code>a</code> and <code>b</code>. */
    dot(a: ArrayLike<number>, b: ArrayLike<number>): number {
        return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    },

    /** Sets <code>out</code> to the cross product of <code>a</code> and <code>b</code>. */
    cross(out: Float32Array, a: ArrayLike<number>, b: ArrayLike<number>): Float32Array {
        const ax = a[0];
        const ay = a[1];
        const az = a[2];
        const bx = b[0];
        const by = b[1];
        const bz = b[2];
        out[0] = ay * bz - az * by;
        out[1] = az * bx - ax * bz;
        out[2] = ax * by - ay * bx;
        return out;
    },

    /** Sets <code>out</code> to <code>a</code> transformed by the 3x3 matrix <code>m</code>. */
    transformMat3(out: Float32Array, a: ArrayLike<number>, m: ArrayLike<number>): Float32Array {
        const x = a[0];
        const y = a[1];
        const z = a[2];
        out[0] = x * m[0] + y * m[3] + z * m[6];
        out[1] = x * m[1] + y * m[4] + z * m[7];
        out[2] = x * m[2] + y * m[5] + z * m[8];
        return out;
    },

    /** Sets <code>out</code> to <code>a</code> transformed by the 4x4 matrix <code>m</code>, divided by w (1 when w is 0). */
    transformMat4(out: Float32Array, a: ArrayLike<number>, m: ArrayLike<number>): Float32Array {
        const x = a[0];
        const y = a[1];
        const z = a[2];
        let w = m[3] * x + m[7] * y + m[11] * z + m[15];
        w = w === 0 || isNaN(w) ? 1 : w;
        out[0] = (m[0] * x + m[4] * y + m[8] * z + m[12]) / w;
        out[1] = (m[1] * x + m[5] * y + m[9] * z + m[13]) / w;
        out[2] = (m[2] * x + m[6] * y + m[10] * z + m[14]) / w;
        return out;
    },

    /** Returns <code>true</code> if <code>a</code> and <code>b</code> have the same components. */
    exactEquals(a: ArrayLike<number>, b: ArrayLike<number>): boolean {
        return a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
    }
};
