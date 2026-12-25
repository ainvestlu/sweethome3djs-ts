/*
 * DoubleMatrix.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the 4x4 matrices of double precision that Java 3D's Transform3D computes with, for the 3DS and DAE loaders
 * (Max3DSLoader.ts, DAELoader.ts), which turn a node's transformation into a float matrix once, as Java 3D does when it gives it to a TransformGroup.
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/**
 * The 4x4 matrices of the loaders: sixteen numbers in the column-major order of the page's matrices, computed in double precision as Java 3D's Transform3D is.
 */
namespace DoubleMatrix {
    /** A matrix: the element of the row r and the column c is at the index 4 * c + r. */
    export type Matrix = number[];

    export function identity(): Matrix {
        return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    }

    /**
     * Returns the matrix of the given values, which are in the row-major order of Java's <code>Transform3D(float[])</code>.
     */
    export function fromRows(values: ArrayLike<number>): Matrix {
        const matrix = identity();
        for (let row = 0; row < 4; row++) {
            for (let column = 0; column < 4; column++) {
                matrix[4 * column + row] = values[4 * row + column];
            }
        }
        return matrix;
    }

    /**
     * Returns the matrix of the product <code>left</code> * <code>right</code>.
     */
    export function multiply(left: Matrix, right: Matrix): Matrix {
        const product = identity();
        for (let row = 0; row < 4; row++) {
            for (let column = 0; column < 4; column++) {
                product[4 * column + row] = left[row] * right[4 * column]
                    + left[4 + row] * right[4 * column + 1]
                    + left[8 + row] * right[4 * column + 2]
                    + left[12 + row] * right[4 * column + 3];
            }
        }
        return product;
    }

    export function translation(x: number, y: number, z: number): Matrix {
        const matrix = identity();
        matrix[12] = x;
        matrix[13] = y;
        matrix[14] = z;
        return matrix;
    }

    export function scaling(x: number, y: number, z: number): Matrix {
        const matrix = identity();
        matrix[0] = x;
        matrix[5] = y;
        matrix[10] = z;
        return matrix;
    }

    /**
     * Returns the rotation of the given angle around the X axis.
     */
    export function rotationX(angle: number): Matrix {
        const matrix = identity();
        const sin = Math.sin(angle);
        const cos = Math.cos(angle);
        matrix[5] = cos;
        matrix[6] = sin;
        matrix[9] = -sin;
        matrix[10] = cos;
        return matrix;
    }

    /**
     * Returns the rotation of the given angle around the Y axis.
     */
    export function rotationY(angle: number): Matrix {
        const matrix = identity();
        const sin = Math.sin(angle);
        const cos = Math.cos(angle);
        matrix[0] = cos;
        matrix[2] = -sin;
        matrix[8] = sin;
        matrix[10] = cos;
        return matrix;
    }

    /**
     * Returns the rotation of the given angle around the Z axis.
     */
    export function rotationZ(angle: number): Matrix {
        const matrix = identity();
        const sin = Math.sin(angle);
        const cos = Math.cos(angle);
        matrix[0] = cos;
        matrix[1] = sin;
        matrix[4] = -sin;
        matrix[5] = cos;
        return matrix;
    }

    /**
     * Returns the rotation of <code>angle</code> around the axis (x, y, z), which are floats as the axis and the angle of Java 3D's <code>AxisAngle4f</code>
     * (the identity for an axis of zero length).
     */
    export function rotation(x: number, y: number, z: number, angle: number): Matrix {
        const matrix = identity();
        const length = Math.sqrt(Math.fround(Math.fround(Math.fround(x * x) + Math.fround(y * y)) + Math.fround(z * z)));
        if (length >= 1.0E-12) {
            const scale = 1 / length;
            const ax = x * scale;
            const ay = y * scale;
            const az = z * scale;
            const sin = Math.sin(angle);
            const cos = Math.cos(angle);
            const t = 1 - cos;
            const xz = ax * az;
            const xy = ax * ay;
            const yz = ay * az;
            matrix[0] = t * ax * ax + cos;
            matrix[4] = t * xy - sin * az;
            matrix[8] = t * xz + sin * ay;
            matrix[1] = t * xy + sin * az;
            matrix[5] = t * ay * ay + cos;
            matrix[9] = t * yz - sin * ax;
            matrix[2] = t * xz - sin * ay;
            matrix[6] = t * yz + sin * ax;
            matrix[10] = t * az * az + cos;
        }
        return matrix;
    }

    /**
     * Returns the rotation of the quaternion (x, y, z, w).
     */
    export function fromQuaternion(x: number, y: number, z: number, w: number): Matrix {
        const matrix = identity();
        matrix[0] = 1 - 2 * y * y - 2 * z * z;
        matrix[1] = 2 * (x * y + w * z);
        matrix[2] = 2 * (x * z - w * y);
        matrix[4] = 2 * (x * y - w * z);
        matrix[5] = 1 - 2 * x * x - 2 * z * z;
        matrix[6] = 2 * (y * z + w * x);
        matrix[8] = 2 * (x * z + w * y);
        matrix[9] = 2 * (y * z - w * x);
        matrix[10] = 1 - 2 * x * x - 2 * y * y;
        return matrix;
    }

    /**
     * Returns the inverse of the matrix, or <code>null</code> if it has none.
     */
    export function invert(matrix: Matrix): Matrix | null {
        const m = matrix;
        const a00 = m[0] * m[5] - m[1] * m[4];
        const a01 = m[0] * m[6] - m[2] * m[4];
        const a02 = m[0] * m[7] - m[3] * m[4];
        const a03 = m[1] * m[6] - m[2] * m[5];
        const a04 = m[1] * m[7] - m[3] * m[5];
        const a05 = m[2] * m[7] - m[3] * m[6];
        const b00 = m[8] * m[13] - m[9] * m[12];
        const b01 = m[8] * m[14] - m[10] * m[12];
        const b02 = m[8] * m[15] - m[11] * m[12];
        const b03 = m[9] * m[14] - m[10] * m[13];
        const b04 = m[9] * m[15] - m[11] * m[13];
        const b05 = m[10] * m[15] - m[11] * m[14];
        const determinant = a00 * b05 - a01 * b04 + a02 * b03 + a03 * b02 - a04 * b01 + a05 * b00;
        if (determinant === 0) {
            return null;
        }
        const d = 1 / determinant;
        return [
            (m[5] * b05 - m[6] * b04 + m[7] * b03) * d,
            (m[2] * b04 - m[1] * b05 - m[3] * b03) * d,
            (m[13] * a05 - m[14] * a04 + m[15] * a03) * d,
            (m[10] * a04 - m[9] * a05 - m[11] * a03) * d,
            (m[6] * b02 - m[4] * b05 - m[7] * b01) * d,
            (m[0] * b05 - m[2] * b02 + m[3] * b01) * d,
            (m[14] * a02 - m[12] * a05 - m[15] * a01) * d,
            (m[8] * a05 - m[10] * a02 + m[11] * a01) * d,
            (m[4] * b04 - m[5] * b02 + m[7] * b00) * d,
            (m[1] * b02 - m[0] * b04 - m[3] * b00) * d,
            (m[12] * a04 - m[13] * a02 + m[15] * a00) * d,
            (m[9] * a02 - m[8] * a04 - m[11] * a00) * d,
            (m[5] * b01 - m[4] * b03 - m[6] * b00) * d,
            (m[0] * b03 - m[1] * b01 + m[2] * b00) * d,
            (m[13] * a01 - m[12] * a03 - m[14] * a00) * d,
            (m[8] * a03 - m[9] * a01 + m[10] * a00) * d
        ];
    }

    /**
     * Returns the point (x, y, z) transformed by the matrix.
     */
    export function transformPoint(matrix: Matrix, x: number, y: number, z: number): number[] {
        return [
            matrix[0] * x + matrix[4] * y + matrix[8] * z + matrix[12],
            matrix[1] * x + matrix[5] * y + matrix[9] * z + matrix[13],
            matrix[2] * x + matrix[6] * y + matrix[10] * z + matrix[14]
        ];
    }
}
