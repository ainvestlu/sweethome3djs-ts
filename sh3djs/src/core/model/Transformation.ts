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

    /**
     * Creates a transformation from its name and its matrix, kept as given (null included, as in Java) when every value already is a
     * float, as Java's <code>float [][]</code> parameter holds only floats (TR:34, :40-43; docs/FORK.md, defect 397): a double that is
     * not a float is rounded in a copy. A null row stays null.
     */
    public constructor(name: string | null, matrix: number[][] | null) {
        this.name = name;
        if (matrix == null) {
            this.matrix = null;
        } else {
            const rows = matrix.map((row) => (row == null ? row : Float.toFloatArray(row)));
            this.matrix = rows.every((row, i) => row === matrix[i]) ? matrix : rows;
        }
    }

    /** Returns the name of this transformation. */
    public getName(): string | null {
        return this.name;
    }

    /**
     * Returns a copy of the first 3 rows and 4 columns of the matrix of this transformation. A null matrix throws, as Java's
     * NullPointerException (TR:60); fewer than 3 rows, or a row shorter than 4, throws Java's ArrayIndexOutOfBoundsException at the
     * first cell missing, read in Java's order (TR:60-62; docs/FORK.md, defect 108).
     */
    public getMatrix(): number[][] {
        if (this.matrix == null) {
            throw new TypeError('Cannot load from object array because "this.matrix" is null');
        }
        const matrix = this.matrix;
        // TR:60-62 reads this.matrix[row][column]: past the end of the rows or of a row, an ArrayIndexOutOfBoundsException
        const cell = (row: number, column: number): number => {
            const values = matrix[Objects.checkArrayIndex(row, matrix.length)];
            return values[Objects.checkArrayIndex(column, values.length)];
        };
        return [[cell(0, 0), cell(0, 1), cell(0, 2), cell(0, 3)],
                [cell(1, 0), cell(1, 1), cell(1, 2), cell(1, 3)],
                [cell(2, 0), cell(2, 1), cell(2, 2), cell(2, 3)]];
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
                        Objects.checkArrayIndex(i, otherMatrix.length);
                        Objects.checkArrayIndex(j, otherMatrix[i].length);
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
}
