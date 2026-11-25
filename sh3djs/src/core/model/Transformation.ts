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
 * Creates a material instance from parameters.
 * @param {string} name
 * @param {float[][]} matrix
 * @class
 * @author Emmanuel Puybaret
 */
class Transformation {
    /*private*/ name: string;

    /*private*/ matrix: number[][];

    public constructor(name: string, matrix: number[][]) {
        if (this.name === undefined) { this.name = null; }
        if (this.matrix === undefined) { this.matrix = null; }
        this.name = name;
        this.matrix = matrix;
    }

    /**
     * Returns the name of this transformation.
     * @return {string} the name of the transformation.
     */
    public getName(): string {
        return this.name;
    }

    /**
     * Returns the matrix of this transformation.
     * @return {float[][]} a 4x3 float array.
     */
    public getMatrix(): number[][] {
        return [[this.matrix[0][0], this.matrix[0][1], this.matrix[0][2], this.matrix[0][3]], [this.matrix[1][0], this.matrix[1][1], this.matrix[1][2], this.matrix[1][3]], [this.matrix[2][0], this.matrix[2][1], this.matrix[2][2], this.matrix[2][3]]];
    }

    /**
     * Returns <code>true</code> if this transformation is equal to <code>object</code>.
     * @param {Object} object
     * @return {boolean}
     */
    public equals(object: any): boolean {
        if (object != null && object instanceof <any>Transformation){
            const transformation: Transformation = <Transformation>object;
            if (transformation.name === this.name){
                for(let i: number = 0; i < this.matrix.length; i++) {{
                    for(let j: number = 0; j < this.matrix[i].length; j++) {{
                        if (transformation.matrix[i][j] !== this.matrix[i][j]){
                            return false;
                        }
                    };}
                };}
                return true;
            }
        }
        return false;
    }

    /**
     * Returns a hash code for this transformation.
     * @return {number}
     */
    public hashCode(): number {
        // String.hashCode + Arrays.deepHashCode of the float[][] in Java's int arithmetic (docs/FORK.md, defect 20)
        let nameHashCode: number = 0;
        for (let i: number = 0; i < this.name.length; i++) {
            nameHashCode = (31 * nameHashCode + this.name.charCodeAt(i)) | 0;
        }
        const floatToIntBits = (f: number): number => { const buf = new ArrayBuffer(4); (new Float32Array(buf))[0] = f; return (new Int32Array(buf))[0]; };
        let matrixHashCode: number = 0;
        if (this.matrix != null) {
            matrixHashCode = 1;
            for (let i: number = 0; i < this.matrix.length; i++) {
                let rowHashCode: number = 0;
                if (this.matrix[i] != null) {
                    rowHashCode = 1;
                    for (let j: number = 0; j < this.matrix[i].length; j++) {
                        rowHashCode = (31 * rowHashCode + floatToIntBits(this.matrix[i][j])) | 0;
                    }
                }
                matrixHashCode = (31 * matrixHashCode + rowHashCode) | 0;
            }
        }
        return (nameHashCode + matrixHashCode) | 0;
    }
}
Transformation["__class"] = "com.eteks.sweethome3d.model.Transformation";


