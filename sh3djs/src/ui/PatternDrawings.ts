/*
 * Converted from Sweet Home 3D JS 7.5.2's JSViewFactory.js (createWallView, createUserPreferencesView) on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * JSViewFactory.js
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
 * The patterns the walls can be drawn with in the plan, as the drawings of a list: a pattern is named by the address of its image.
 * @author Louis Grignon
 */
class PatternDrawings implements FormControls.Drawings<string> {
    public readonly values: string[];
    private readonly patterns: TextureImage[];

    public constructor(preferences: UserPreferences) {
        const catalog = preferences.getPatternsCatalog();
        this.patterns = catalog == null ? [] : catalog.getPatterns();
        this.values = this.patterns.map((pattern): string => PatternDrawings.address(pattern));
    }

    /** Shows in <code>element</code> the pattern of the given address. */
    public readonly draw = (address: string | null, element: HTMLElement): void => {
        element.style.backgroundImage = address == null ? "" : "url('" + address + "')";
    };

    /** Returns the pattern of the given address. */
    public pattern(address: string): TextureImage {
        return this.patterns[this.values.indexOf(address)];
    }

    /** Returns the address of the image of <code>pattern</code>. */
    public static address(pattern: TextureImage): string {
        const image = pattern.getImage();
        if (!(image instanceof URLContent)) {
            throw new IllegalArgumentError("The pattern " + pattern.getName() + " has no address");
        }
        return image.getURL();
    }
}
