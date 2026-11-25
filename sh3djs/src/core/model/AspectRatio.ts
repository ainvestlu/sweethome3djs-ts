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
 * The aspect ratio of pictures.
 * @enum
 * @property {AspectRatio} FREE_RATIO
 * @property {AspectRatio} VIEW_3D_RATIO
 * @property {AspectRatio} RATIO_4_3
 * @property {AspectRatio} RATIO_3_2
 * @property {AspectRatio} RATIO_16_9
 * @property {AspectRatio} RATIO_2_1
 * @property {AspectRatio} RATIO_24_10
 * @property {AspectRatio} SQUARE_RATIO
 * @class
 */
enum AspectRatio {
    FREE_RATIO, VIEW_3D_RATIO, RATIO_4_3, RATIO_3_2, RATIO_16_9, RATIO_2_1, RATIO_24_10, SQUARE_RATIO
}

/** @ignore */
class AspectRatio_$WRAPPER {
    /*private*/ value;

    constructor(protected _$ordinal: number, protected _$name: string, value) {
        this.value = value;
    }

    /**
     * Returns the value of this aspect ratio (width / height) or <code>null</code> if it's not known.
     * @return {number}
     */
    public getValue(): number {
        return this.value;
    }
    public name(): string { return this._$name; }
    public ordinal(): number { return this._$ordinal; }
    // java.lang.Enum.compareTo: a constant (a number here) or its wrapper; a null throws, as Java's NullPointerException (defect 21)
    public compareTo(other: any): number { return this._$ordinal - (typeof other === 'number' ? other : other._$ordinal); }
}
AspectRatio["__class"] = "com.eteks.sweethome3d.model.AspectRatio";
AspectRatio["_$wrappers"] = {0: new AspectRatio_$WRAPPER(0, "FREE_RATIO", null), 1: new AspectRatio_$WRAPPER(1, "VIEW_3D_RATIO", null), 2: new AspectRatio_$WRAPPER(2, "RATIO_4_3", 4.0 / 3), 3: new AspectRatio_$WRAPPER(3, "RATIO_3_2", 1.5), 4: new AspectRatio_$WRAPPER(4, "RATIO_16_9", 16.0 / 9), 5: new AspectRatio_$WRAPPER(5, "RATIO_2_1", 2.0 / 1.0), 6: new AspectRatio_$WRAPPER(6, "RATIO_24_10", 2.4), 7: new AspectRatio_$WRAPPER(7, "SQUARE_RATIO", 1.0)};


