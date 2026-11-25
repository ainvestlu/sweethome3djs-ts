/*
 * Converted from the Sweet Home 3D 7.5 Java sources with JSweet 3.2.0 on 2026-11-22, modified for sweethome3djs-ts (docs/FORK.md).
 *
 * Sweet Home 3D, Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com>
 *
 * This program is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation; either version 2 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program; if not, write to the Free Software
 * Foundation, Inc., 59 Temple Place, Suite 330, Boston, MA  02111-1307  USA
 */
/**
 * The transformation applied to some model parts.
 * @author Emmanuel Puybaret
 */
class Transformation {
    public static readonly __class: string = "com.eteks.sweethome3d.model.Transformation";

    private readonly name: string | null;

    private readonly matrix: number[][] | null;

    /** Creates a transformation from its name and its matrix, kept as given (null included, as in Java). */
    public constructor(name: string | null, matrix: number[][] | null) {
        this.name = name;
        this.matrix = matrix;
    }

    /** Returns the name of this transformation. */
    public getName(): string | null {
        return this.name;
    }

    /**
     * Returns a copy of the first 3 rows and 4 columns of the matrix of this transformation. A null matrix throws, as Java's
     * NullPointerException (TR:60); a shorter matrix or row does not throw as Java does (docs/FORK.md, "Findings left unfixed").
     */
    public getMatrix(): number[][] {
        if (this.matrix == null) {
            throw new TypeError('Cannot load from object array because "this.matrix" is null');
        }
        const matrix = this.matrix;
        return [[matrix[0][0], matrix[0][1], matrix[0][2], matrix[0][3]],
                [matrix[1][0], matrix[1][1], matrix[1][2], matrix[1][3]],
                [matrix[2][0], matrix[2][1], matrix[2][2], matrix[2][3]]];
    }

    /**
     * Returns <code>true</code> if <code>object</code> is a transformation with the same name and the same matrix values. Where
     * Java throws, this throws too (docs/FORK.md, defect 22).
     */
    public equals(object: unknown): boolean {
        if (object instanceof Transformation) {
            // TR:73 calls equals on the argument's name: a null name throws, as Java's NullPointerException
            if (object.name == null) {
                throw new TypeError('Cannot invoke "String.equals(Object)" because "transformation.name" is null');
            }
            if (object.name.valueOf() === this.name) {
                // TR:74 reads this.matrix.length: a null matrix throws, as Java's NullPointerException
                if (this.matrix == null) {
                    throw new TypeError('Cannot read the array length because "this.matrix" is null');
                }
                const matrix = this.matrix;
                const otherMatrix = object.matrix;
                for (let i = 0; i < matrix.length; i++) {
                    for (let j = 0; j < matrix[i].length; j++) {
                        // TR:76 reads transformation.matrix[i][j]: a null matrix throws a NullPointerException, and past the end
                        // of the argument's rows or of one of them, an ArrayIndexOutOfBoundsException
                        if (otherMatrix == null) {
                            throw new TypeError('Cannot load from object array because "transformation.matrix" is null');
                        }
                        if (i >= otherMatrix.length) {
                            throw Transformation.arrayIndexOutOfBounds(i, otherMatrix.length);
                        }
                        if (j >= otherMatrix[i].length) {
                            throw Transformation.arrayIndexOutOfBounds(j, otherMatrix[i].length);
                        }
                        if (otherMatrix[i][j] !== matrix[i][j]) {
                            return false;
                        }
                    }
                }
                return true;
            }
        }
        return false;
    }

    /**
     * Returns a hash code for this transformation: the name's <code>String.hashCode</code> plus the matrix's
     * <code>Arrays.deepHashCode</code>, in Java's int arithmetic (docs/FORK.md, defect 20).
     */
    public hashCode(): number {
        // TR:93 this.name.hashCode(): a null name throws, as Java's NullPointerException
        if (this.name == null) {
            throw new TypeError('Cannot invoke "String.hashCode()" because "this.name" is null');
        }
        const nameHashCode = JavaString.hashCode(this.name);
        // a null matrix or row hashes to 0
        let matrixHashCode = 0;
        if (this.matrix != null) {
            matrixHashCode = 1;
            for (const row of this.matrix) {
                let rowHashCode = 0;
                if (row != null) {
                    rowHashCode = 1;
                    for (const value of row) {
                        rowHashCode = (31 * rowHashCode + Float.floatToIntBits(value)) | 0;
                    }
                }
                matrixHashCode = (31 * matrixHashCode + rowHashCode) | 0;
            }
        }
        return (nameHashCode + matrixHashCode) | 0;
    }

    /** Java's ArrayIndexOutOfBoundsException for <code>index</code> in an array of <code>length</code>, worded as OpenJDK 21 does. */
    private static arrayIndexOutOfBounds(index: number, length: number): Error {
        return Object.defineProperty(new Error("Index " + index + " out of bounds for length " + length), '__classes', { configurable: true,
            value: ['java.lang.Throwable', 'java.lang.ArrayIndexOutOfBoundsException', 'java.lang.IndexOutOfBoundsException',
                    'java.lang.Object', 'java.lang.RuntimeException', 'java.lang.Exception'] });
    }
}
