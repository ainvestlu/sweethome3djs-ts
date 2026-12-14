/*
 * Converted from Sweet Home 3D JS 7.5.2's UserPreferences.js on 2026-12-14, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * UserPreferences.js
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
 * A pattern texture of the default patterns catalog, read from the <code>resources/patterns</code> folder of the page.
 * Adapted from DefaultPatternTexture.java
 * @author Emmanuel Puybaret
 */
class DefaultPatternTexture implements TextureImage {
    public static readonly __class: string = "com.eteks.sweethome3d.io.DefaultPatternTexture";

    public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.model.TextureImage"];

    /** The fields a saved home leaves out (read by the recorder). */
    public static readonly __transients: string[] = ["image"];

    private readonly name: string;

    private readonly image: URLContent;

    /**
     * Creates a default pattern texture.
     * @param name the name of the pattern, that of its image file in <code>resources/patterns</code>
     */
    public constructor(name: string) {
        this.name = name;
        this.image = new URLContent(ZIPTools.getScriptFolder() + "resources/patterns/" + name + ".png");
    }

    /**
     * Returns the name of this texture.
     */
    public getName(): string {
        return this.name;
    }

    /**
     * Returns <code>null</code>.
     */
    public getCreator(): string | null {
        return null;
    }

    /**
     * Returns the content of the image used for this texture.
     */
    public getImage(): URLContent {
        return this.image;
    }

    /**
     * Returns 10.
     */
    public getWidth(): number {
        return 10;
    }

    /**
     * Returns 10.
     */
    public getHeight(): number {
        return 10;
    }

    /**
     * Returns <code>true</code> if this pattern is the object in parameter or has the same name.
     */
    public equals(obj: unknown): boolean {
        if (obj === this) {
            return true;
        } else if (obj instanceof DefaultPatternTexture) {
            return obj.name === this.name;
        } else {
            return false;
        }
    }
}
