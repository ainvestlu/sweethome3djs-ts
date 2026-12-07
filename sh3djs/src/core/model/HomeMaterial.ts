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
 * The color and other properties of a material.
 * @author Emmanuel Puybaret
 */
class HomeMaterial {
    public static readonly __class: string = "com.eteks.sweethome3d.model.HomeMaterial";

    private readonly name: string | null;

    private readonly key: string | null;

    private readonly color: number | null;

    private readonly texture: HomeTexture | null;

    private readonly shininess: number | null;

    /**
     * Creates a material instance from parameters, without key.
     * @java HomeMaterial(java.lang.String,java.lang.Integer,com.eteks.sweethome3d.model.HomeTexture,java.lang.Float)
     */
    public constructor(name: string | null, color: number | null, texture: HomeTexture | null, shininess: number | null);
    /**
     * Creates a material instance from parameters.
     * @java HomeMaterial(java.lang.String,java.lang.String,java.lang.Integer,com.eteks.sweethome3d.model.HomeTexture,java.lang.Float)
     */
    public constructor(name: string | null, key: string | null, color: number | null, texture: HomeTexture | null, shininess: number | null);
    public constructor(name: string | null, keyOrColor: string | number | null, colorOrTexture: number | HomeTexture | null,
                       textureOrShininess: HomeTexture | number | null, shininess?: number | null) {
        if (arguments.length === 4) {
            // HM:42-44: this(name, null, color, texture, shininess)
            this.name = name;
            this.key = null;
            this.color = keyOrColor as number | null;
            this.texture = colorOrTexture as HomeTexture | null;
            this.shininess = HomeMaterial.floatOf(textureOrShininess as number | null);
        } else {
            // HM:50-56
            this.name = name;
            this.key = keyOrColor as string | null;
            this.color = colorOrTexture as number | null;
            this.texture = textureOrShininess as HomeTexture | null;
            this.shininess = HomeMaterial.floatOf(shininess as number | null);
        }
    }

    /** Returns the float of a <code>Float</code> parameter (HM:42, :50; docs/FORK.md, defect 401): null stays null. */
    private static floatOf(value: number | null): number | null {
        return value == null ? null : Math.fround(value);
    }

    /** Returns the name of this material, or <code>null</code> if material has no name. */
    public getName(): string | null {
        return this.name;
    }

    /**
     * Returns the key of this material, or <code>null</code> if material has no key. If not <code>null</code>, this key should be
     * used as the unique identifier to find this material among the ones available on a model, rather than the name of this material.
     */
    public getKey(): string | null {
        return this.key;
    }

    /** Returns the color of this material as RGB code, or <code>null</code> if material color is unchanged. */
    public getColor(): number | null {
        return this.color;
    }

    /** Returns the texture of this material, or <code>null</code> if material texture is unchanged. */
    public getTexture(): HomeTexture | null {
        return this.texture;
    }

    /** Returns the shininess of this material, between 0 (matt) and 1 (very shiny), or <code>null</code> if unchanged. */
    public getShininess(): number | null {
        return this.shininess;
    }

    /** Returns <code>true</code> if this material is equal to <code>object</code>. */
    public equals(object: unknown): boolean {
        if (object instanceof HomeMaterial) {
            return object.name === this.name
                // HM:115-116: upstream compares the other key with this key, then with this name
                && (object.key === this.key || object.key != null && object.key === this.name)
                && object.color === this.color
                && (object.texture === this.texture || object.texture != null && object.texture.equals(this.texture))
                // HM:121-122, Float.equals: the float bits (NaN equals NaN, 0 and -0 differ; docs/FORK.md, defect 42)
                && (object.shininess == null
                    ? this.shininess == null
                    : this.shininess != null && Float.floatToIntBits(object.shininess) === Float.floatToIntBits(this.shininess));
        }
        return false;
    }

    /** Returns a hash code for this material, in Java's int arithmetic (docs/FORK.md, defect 41). */
    public hashCode(): number {
        let hashCode = 0;
        if (this.name != null) {
            hashCode = (hashCode + JavaString.hashCode(this.name)) | 0;
        }
        if (this.key != null) {
            hashCode = (hashCode + JavaString.hashCode(this.key)) | 0;
        }
        if (this.color != null) {
            // java.lang.Integer.hashCode is the value
            hashCode = (hashCode + this.color) | 0;
        }
        if (this.texture != null) {
            hashCode = (hashCode + this.texture.hashCode()) | 0;
        }
        if (this.shininess != null) {
            // java.lang.Float.hashCode is Float.floatToIntBits
            hashCode = (hashCode + Float.floatToIntBits(this.shininess)) | 0;
        }
        return hashCode;
    }
}
