/*
 * Converted from Sweet Home 3D JS 7.5.2's CoreTools.js on 2026-12-14, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * CoreTools.js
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
 * Utilities for colors.
 * @author Renaud Pawlak
 */
namespace ColorTools {
    /**
     * Converts a color given as an int to a CSS string representation. For instance, 0 will be converted to #000000.
     * Note that the alpha content is ignored.
     * @param color
     * @return a CSS string
     */
    export function integerToHexadecimalString(color: number): string {
        return "#" + ("00000" + (color & 0xFFFFFF).toString(16).toUpperCase()).slice(-6);
    }

    /**
     * Returns the color of a computed style (no alpha) as an integer, <code>null</code> if the style isn't <code>rgb(...)</code> or <code>rgba(...)</code>.
     */
    function styleToColor(style: string): number | null {
        let prefix = "rgb(";
        let index = style.indexOf(prefix);
        if (index < 0) {
            prefix = "rgba(";
            index = style.indexOf(prefix);
        }
        if (index >= 0) {
            const array = style.slice(prefix.length, style.indexOf(")")).split(",");
            return (parseInt(array[0]) << 16) + (parseInt(array[1]) << 8) + parseInt(array[2]);
        }
        return null;
    }

    /**
     * Returns an hexadecimal color string from a computed style (no alpha).
     * @param style a style containing a color as rgb(...) or rgba(...)
     * @return the color as a string or an empty string if the given style was not parseable
     */
    export function styleToHexadecimalString(style: string): string {
        const color = styleToColor(style);
        return color != null ? integerToHexadecimalString(color) : "";
    }

    /**
     * Returns a color from a computed style (no alpha).
     * @param style a style containing a color as rgb(...) or rgba(...)
     * @return the color as an integer or -1 if the given style was not parseable
     */
    export function styleToInteger(style: string): number {
        const color = styleToColor(style);
        return color != null ? color : -1;
    }

    /**
     * Returns <code>true</code> if the style is <code>rgba(...)</code> with a null alpha.
     * @param style a computed style
     */
    export function isTransparent(style: string): boolean {
        const prefix = "rgba(";
        const index = style.indexOf(prefix);
        if (index >= 0) {
            const array = style.slice(prefix.length, style.indexOf(")")).split(",");
            return parseFloat(array[3]) === 0;
        }
        return false;
    }

    /**
     * Returns a color from a color string (no alpha).
     * @param colorString color string under the format #RRGGBB
     * @return the color as an integer or -1 if the given string was not parseable
     */
    export function hexadecimalStringToInteger(colorString: string): number {
        if (colorString.indexOf("#") === 0 && (colorString.length === 7 || colorString.length === 9)) {
            colorString = colorString.slice(1);
            return (parseInt(colorString.slice(0, 2), 16) << 16) + (parseInt(colorString.slice(2, 4), 16) << 8) + parseInt(colorString.slice(4, 6), 16);
        }
        return -1;
    }

    /**
     * Returns an rgba style color from an hexadecimal color string (no alpha).
     * @param colorString color string under the format #RRGGBB
     * @param alpha the alpha component (between 0 and 1)
     * @return the color as an rgba description
     */
    export function toRGBAStyle(colorString: string, alpha: number): string {
        const c = hexadecimalStringToInteger(colorString);
        return "rgba(" + ((c & 0xFF0000) >> 16) + "," + ((c & 0xFF00) >> 8) + "," + (c & 0xFF) + "," + alpha + ")";
    }
}
