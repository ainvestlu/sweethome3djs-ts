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
 * The aspect ratio of pictures. A Java enum: each constant is a number here (its ordinal), and
 * <code>AspectRatio._$wrappers[constant]</code> holds its value and the methods of <code>java.lang.Enum</code>.
 */
enum AspectRatio {
    FREE_RATIO, VIEW_3D_RATIO, RATIO_4_3, RATIO_3_2, RATIO_16_9, RATIO_2_1, RATIO_24_10, SQUARE_RATIO
}

/** The object of one <code>AspectRatio</code> constant: its value, name and ordinal. */
class AspectRatio_$WRAPPER {
    protected _$ordinal: number;

    protected _$name: string;

    private readonly value: number | null;

    public constructor(_$ordinal: number, _$name: string, value: number | null) {
        this._$ordinal = _$ordinal;
        this._$name = _$name;
        this.value = value;
    }

    /** Returns the value of this aspect ratio (width / height) or <code>null</code> if it's not known. */
    public getValue(): number | null {
        return this.value;
    }

    /** Returns the name of this constant, as declared (<code>java.lang.Enum.name()</code>). */
    public name(): string {
        return this._$name;
    }

    /** Returns the position of this constant in the declaration, from 0 (<code>java.lang.Enum.ordinal()</code>). */
    public ordinal(): number {
        return this._$ordinal;
    }

    /**
     * Returns the difference of the ordinals of this constant and <code>other</code>, a constant or its wrapper
     * (<code>java.lang.Enum.compareTo</code>); a null <code>other</code> throws, as in Java (docs/FORK.md, defect 21).
     */
    public compareTo(other: AspectRatio_$WRAPPER | AspectRatio): number {
        return this._$ordinal - (typeof other === "number" ? other : other._$ordinal);
    }
}

/**
 * The members JSweet's enums carry on the <code>AspectRatio</code> object: declared, then assigned below, rather than written as a
 * namespace merged with the enum (the form of <code>Polyline.DashStyle</code>, which the two wrapper enums share).
 */
declare namespace AspectRatio {
    let __class: string;
    /** The wrapper of each constant, by ordinal; the values are AspectRatio.java's floats, held as doubles. */
    let _$wrappers: { [ordinal: number]: AspectRatio_$WRAPPER };
}

AspectRatio.__class = "com.eteks.sweethome3d.model.AspectRatio";
AspectRatio._$wrappers = {
    0: new AspectRatio_$WRAPPER(0, "FREE_RATIO", null),
    1: new AspectRatio_$WRAPPER(1, "VIEW_3D_RATIO", null),
    2: new AspectRatio_$WRAPPER(2, "RATIO_4_3", 4.0 / 3),
    3: new AspectRatio_$WRAPPER(3, "RATIO_3_2", 1.5),
    4: new AspectRatio_$WRAPPER(4, "RATIO_16_9", 16.0 / 9),
    5: new AspectRatio_$WRAPPER(5, "RATIO_2_1", 2.0 / 1.0),
    6: new AspectRatio_$WRAPPER(6, "RATIO_24_10", 2.4),
    7: new AspectRatio_$WRAPPER(7, "SQUARE_RATIO", 1.0)
};
