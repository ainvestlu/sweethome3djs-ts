/*
 * Our own vector and matrix functions for the 3D view (libraries wave, plan 1, Task 7), written in TypeScript from the semantics of
 * the functions of gl-matrix 2.3.2 that the page calls, which they replace (docs/FORK.md): the same names, arguments (the result array
 * first, returned) and arithmetic order, so that every float agrees bit for bit (tests/unit/fixtures/vecmath/values.txt).
 *
 * gl-matrix 2.3.2, Copyright (c) 2015, Brandon Jones, Colin MacKenzie IV, MIT licence (licenses/sweethome3djs/THIRDPARTY-LICENSE-GLMATRIX.TXT).
 */
/** 4x4 matrices, stored column-major in a <code>Float32Array</code>. */
const mat4 = {
    /** Creates the identity matrix. */
    create(): Float32Array {
        const out = new Float32Array(16);
        out[0] = 1;
        out[5] = 1;
        out[10] = 1;
        out[15] = 1;
        return out;
    },

    /** Creates a copy of <code>a</code>. */
    clone(a: ArrayLike<number>): Float32Array {
        return mat4.copy(new Float32Array(16), a);
    },

    /** Copies <code>a</code> into <code>out</code>. */
    copy(out: Float32Array, a: ArrayLike<number>): Float32Array {
        for (let i = 0; i < 16; i++) {
            out[i] = a[i];
        }
        return out;
    },

    /** Creates a matrix from its sixteen components, in column-major order. */
    fromValues(m00: number, m01: number, m02: number, m03: number, m10: number, m11: number, m12: number, m13: number,
               m20: number, m21: number, m22: number, m23: number, m30: number, m31: number, m32: number, m33: number): Float32Array {
        return mat4.set(new Float32Array(16), m00, m01, m02, m03, m10, m11, m12, m13, m20, m21, m22, m23, m30, m31, m32, m33);
    },

    /** Sets the components of <code>out</code>, in column-major order. */
    set(out: Float32Array, m00: number, m01: number, m02: number, m03: number, m10: number, m11: number, m12: number, m13: number,
        m20: number, m21: number, m22: number, m23: number, m30: number, m31: number, m32: number, m33: number): Float32Array {
        out[0] = m00;
        out[1] = m01;
        out[2] = m02;
        out[3] = m03;
        out[4] = m10;
        out[5] = m11;
        out[6] = m12;
        out[7] = m13;
        out[8] = m20;
        out[9] = m21;
        out[10] = m22;
        out[11] = m23;
        out[12] = m30;
        out[13] = m31;
        out[14] = m32;
        out[15] = m33;
        return out;
    },

    /** Sets <code>out</code> to the identity matrix. */
    identity(out: Float32Array): Float32Array {
        return mat4.set(out, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1);
    },

    /** Returns <code>true</code> if <code>a</code> and <code>b</code> have the same components. */
    exactEquals(a: ArrayLike<number>, b: ArrayLike<number>): boolean {
        for (let i = 0; i < 16; i++) {
            if (a[i] !== b[i]) {
                return false;
            }
        }
        return true;
    },

    /** Sets <code>out</code> to the inverse of <code>a</code>; returns <code>null</code>, leaving <code>out</code> as it is, when <code>a</code> has no inverse. */
    invert(out: Float32Array, a: ArrayLike<number>): Float32Array | null {
        const a00 = a[0];
        const a01 = a[1];
        const a02 = a[2];
        const a03 = a[3];
        const a10 = a[4];
        const a11 = a[5];
        const a12 = a[6];
        const a13 = a[7];
        const a20 = a[8];
        const a21 = a[9];
        const a22 = a[10];
        const a23 = a[11];
        const a30 = a[12];
        const a31 = a[13];
        const a32 = a[14];
        const a33 = a[15];
        const b00 = a00 * a11 - a01 * a10;
        const b01 = a00 * a12 - a02 * a10;
        const b02 = a00 * a13 - a03 * a10;
        const b03 = a01 * a12 - a02 * a11;
        const b04 = a01 * a13 - a03 * a11;
        const b05 = a02 * a13 - a03 * a12;
        const b06 = a20 * a31 - a21 * a30;
        const b07 = a20 * a32 - a22 * a30;
        const b08 = a20 * a33 - a23 * a30;
        const b09 = a21 * a32 - a22 * a31;
        const b10 = a21 * a33 - a23 * a31;
        const b11 = a22 * a33 - a23 * a32;
        let det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
        // NaN is not a determinant to divide by either (gl-matrix tests the number's truthiness)
        if (det === 0 || isNaN(det)) {
            return null;
        }
        det = 1 / det;
        out[0] = (a11 * b11 - a12 * b10 + a13 * b09) * det;
        out[1] = (a02 * b10 - a01 * b11 - a03 * b09) * det;
        out[2] = (a31 * b05 - a32 * b04 + a33 * b03) * det;
        out[3] = (a22 * b04 - a21 * b05 - a23 * b03) * det;
        out[4] = (a12 * b08 - a10 * b11 - a13 * b07) * det;
        out[5] = (a00 * b11 - a02 * b08 + a03 * b07) * det;
        out[6] = (a32 * b02 - a30 * b05 - a33 * b01) * det;
        out[7] = (a20 * b05 - a22 * b02 + a23 * b01) * det;
        out[8] = (a10 * b10 - a11 * b08 + a13 * b06) * det;
        out[9] = (a01 * b08 - a00 * b10 - a03 * b06) * det;
        out[10] = (a30 * b04 - a31 * b02 + a33 * b00) * det;
        out[11] = (a21 * b02 - a20 * b04 - a23 * b00) * det;
        out[12] = (a11 * b07 - a10 * b09 - a12 * b06) * det;
        out[13] = (a00 * b09 - a01 * b07 + a02 * b06) * det;
        out[14] = (a31 * b01 - a30 * b03 - a32 * b00) * det;
        out[15] = (a20 * b03 - a21 * b01 + a22 * b00) * det;
        return out;
    },

    /** Sets <code>out</code> to the product <code>a</code> x <code>b</code>. */
    mul(out: Float32Array, a: ArrayLike<number>, b: ArrayLike<number>): Float32Array {
        const a00 = a[0];
        const a01 = a[1];
        const a02 = a[2];
        const a03 = a[3];
        const a10 = a[4];
        const a11 = a[5];
        const a12 = a[6];
        const a13 = a[7];
        const a20 = a[8];
        const a21 = a[9];
        const a22 = a[10];
        const a23 = a[11];
        const a30 = a[12];
        const a31 = a[13];
        const a32 = a[14];
        const a33 = a[15];
        // one column of b at a time, as gl-matrix: out may be b
        for (let column = 0; column < 16; column += 4) {
            const b0 = b[column];
            const b1 = b[column + 1];
            const b2 = b[column + 2];
            const b3 = b[column + 3];
            out[column] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
            out[column + 1] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
            out[column + 2] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
            out[column + 3] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
        }
        return out;
    },

    /** Sets <code>out</code> to <code>a</code> scaled by the vector <code>v</code>. */
    scale(out: Float32Array, a: ArrayLike<number>, v: ArrayLike<number>): Float32Array {
        const x = v[0];
        const y = v[1];
        const z = v[2];
        for (let i = 0; i < 4; i++) {
            out[i] = a[i] * x;
            out[4 + i] = a[4 + i] * y;
            out[8 + i] = a[8 + i] * z;
            out[12 + i] = a[12 + i];
        }
        return out;
    },

    /** Sets <code>out</code> to <code>a</code> translated by the vector <code>v</code>. */
    translate(out: Float32Array, a: ArrayLike<number>, v: ArrayLike<number>): Float32Array {
        const x = v[0];
        const y = v[1];
        const z = v[2];
        if (a !== out) {
            for (let i = 0; i < 12; i++) {
                out[i] = a[i];
            }
        }
        out[12] = a[0] * x + a[4] * y + a[8] * z + a[12];
        out[13] = a[1] * x + a[5] * y + a[9] * z + a[13];
        out[14] = a[2] * x + a[6] * y + a[10] * z + a[14];
        out[15] = a[3] * x + a[7] * y + a[11] * z + a[15];
        return out;
    },

    /** Sets <code>out</code> to <code>a</code> rotated by <code>rad</code> radians around the x axis. */
    rotateX(out: Float32Array, a: ArrayLike<number>, rad: number): Float32Array {
        const s = Math.sin(rad);
        const c = Math.cos(rad);
        const a10 = a[4];
        const a11 = a[5];
        const a12 = a[6];
        const a13 = a[7];
        const a20 = a[8];
        const a21 = a[9];
        const a22 = a[10];
        const a23 = a[11];
        if (a !== out) {
            out[0] = a[0];
            out[1] = a[1];
            out[2] = a[2];
            out[3] = a[3];
            out[12] = a[12];
            out[13] = a[13];
            out[14] = a[14];
            out[15] = a[15];
        }
        out[4] = a10 * c + a20 * s;
        out[5] = a11 * c + a21 * s;
        out[6] = a12 * c + a22 * s;
        out[7] = a13 * c + a23 * s;
        out[8] = a20 * c - a10 * s;
        out[9] = a21 * c - a11 * s;
        out[10] = a22 * c - a12 * s;
        out[11] = a23 * c - a13 * s;
        return out;
    },

    /** Sets <code>out</code> to <code>a</code> rotated by <code>rad</code> radians around the y axis. */
    rotateY(out: Float32Array, a: ArrayLike<number>, rad: number): Float32Array {
        const s = Math.sin(rad);
        const c = Math.cos(rad);
        const a00 = a[0];
        const a01 = a[1];
        const a02 = a[2];
        const a03 = a[3];
        const a20 = a[8];
        const a21 = a[9];
        const a22 = a[10];
        const a23 = a[11];
        if (a !== out) {
            out[4] = a[4];
            out[5] = a[5];
            out[6] = a[6];
            out[7] = a[7];
            out[12] = a[12];
            out[13] = a[13];
            out[14] = a[14];
            out[15] = a[15];
        }
        out[0] = a00 * c - a20 * s;
        out[1] = a01 * c - a21 * s;
        out[2] = a02 * c - a22 * s;
        out[3] = a03 * c - a23 * s;
        out[8] = a00 * s + a20 * c;
        out[9] = a01 * s + a21 * c;
        out[10] = a02 * s + a22 * c;
        out[11] = a03 * s + a23 * c;
        return out;
    },

    /** Sets <code>out</code> to the matrix of the translation by the vector <code>v</code>. */
    fromTranslation(out: Float32Array, v: ArrayLike<number>): Float32Array {
        return mat4.set(out, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, v[0], v[1], v[2], 1);
    },

    /** Sets <code>out</code> to the matrix of the rotation by <code>rad</code> radians around the x axis. */
    fromXRotation(out: Float32Array, rad: number): Float32Array {
        const s = Math.sin(rad);
        const c = Math.cos(rad);
        return mat4.set(out, 1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1);
    },

    /** Sets <code>out</code> to the matrix of the rotation by <code>rad</code> radians around the y axis. */
    fromYRotation(out: Float32Array, rad: number): Float32Array {
        const s = Math.sin(rad);
        const c = Math.cos(rad);
        return mat4.set(out, c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1);
    },

    /** Sets <code>out</code> to the matrix of the rotation by <code>rad</code> radians around the z axis. */
    fromZRotation(out: Float32Array, rad: number): Float32Array {
        const s = Math.sin(rad);
        const c = Math.cos(rad);
        return mat4.set(out, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1);
    },

    /** Sets <code>out</code> to the matrix of the rotation by <code>rad</code> radians around <code>axis</code>; returns <code>null</code> when the axis is shorter than 0.000001. */
    fromRotation(out: Float32Array, rad: number, axis: ArrayLike<number>): Float32Array | null {
        let x = axis[0];
        let y = axis[1];
        let z = axis[2];
        let len = Math.sqrt(x * x + y * y + z * z);
        if (Math.abs(len) < 0.000001) {
            return null;
        }
        len = 1 / len;
        x *= len;
        y *= len;
        z *= len;
        const s = Math.sin(rad);
        const c = Math.cos(rad);
        const t = 1 - c;
        return mat4.set(out, x * x * t + c, y * x * t + z * s, z * x * t - y * s, 0, x * y * t - z * s, y * y * t + c, z * y * t + x * s, 0,
            x * z * t + y * s, y * z * t - x * s, z * z * t + c, 0, 0, 0, 0, 1);
    },

    /** Sets <code>out</code> to the matrix of the rotation of the unit quaternion <code>q</code>. */
    fromQuat(out: Float32Array, q: ArrayLike<number>): Float32Array {
        const x = q[0];
        const y = q[1];
        const z = q[2];
        const w = q[3];
        const x2 = x + x;
        const y2 = y + y;
        const z2 = z + z;
        const xx = x * x2;
        const yx = y * x2;
        const yy = y * y2;
        const zx = z * x2;
        const zy = z * y2;
        const zz = z * z2;
        const wx = w * x2;
        const wy = w * y2;
        const wz = w * z2;
        return mat4.set(out, 1 - yy - zz, yx + wz, zx - wy, 0, yx - wz, 1 - xx - zz, zy + wx, 0, zx + wy, zy - wx, 1 - xx - yy, 0, 0, 0, 0, 1);
    },

    /** Sets <code>out</code> to the orthographic projection of the box with the given planes. */
    ortho(out: Float32Array, left: number, right: number, bottom: number, top: number, near: number, far: number): Float32Array {
        const lr = 1 / (left - right);
        const bt = 1 / (bottom - top);
        const nf = 1 / (near - far);
        return mat4.set(out, -2 * lr, 0, 0, 0, 0, -2 * bt, 0, 0, 0, 0, 2 * nf, 0, (left + right) * lr, (top + bottom) * bt, (far + near) * nf, 1);
    },

    /** Sets <code>out</code> to the perspective projection with the vertical field of view <code>fovy</code> in radians. */
    perspective(out: Float32Array, fovy: number, aspect: number, near: number, far: number): Float32Array {
        const f = 1 / Math.tan(fovy / 2);
        const nf = 1 / (near - far);
        return mat4.set(out, f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0);
    }
};
