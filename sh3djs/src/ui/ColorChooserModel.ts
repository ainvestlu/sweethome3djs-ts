/*
 * ColorChooserModel.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): what the page's colour button and colour chooser decide with no DOM (the page-code wave, plan 6, Task 11, ruling P6-B): how a
 * typed hexadecimal text is read, how a colour is written, and how the list of recent colours changes. The decisions are those of the base ColorButton.js
 * (`git show 78d70cf7:sh3djs/src/ColorButton.js`: the input listener of `initCustomColorEditor` :209-237, `getTileColor` :298-300, `openColorDialog` :98-127).
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/**
 * The logic half of <code>ColorButton</code> and <code>JSColorChooser</code>.
 */
namespace ColorChooserModel {
    /**
     * Returns the colour typed in the chooser's hexadecimal field (the text after the <code>#</code>), <code>null</code> when the text is not a colour yet and the chooser keeps what
     * it shows. The test is the base's, a <code>#</code> followed by 3 to 6 hexadecimal digits found anywhere in <code>'#' + text</code>; the value is
     * <code>ColorTools.hexadecimalStringToInteger</code>'s, which reads 6 or 8 digits and answers -1 for a text of any other length (a text of 3 to 5 digits is a colour for the
     * test and -1 for the value: the base set that -1 as the chooser's colour).
     */
    export function parseHex(text: string): number | null {
        const colorHex = "#" + text;
        return /#[0-9a-fA-F]{3,6}/.test(colorHex) ? ColorTools.hexadecimalStringToInteger(colorHex) : null;
    }

    /** Returns <code>color</code> made opaque (alpha 0xFF), as the button stores the colour the chooser answers. */
    export function opaque(color: number): number {
        return color | 0xFF000000;
    }

    /**
     * Returns what the custom field shows (the browser colour input's <code>#rrggbb</code> value without its <code>#</code>, in upper case) and the colour that value is.
     */
    export function fromBrowserInput(value: string): { text: string; color: number } {
        return { text: value.substring(1).toUpperCase(), color: ColorTools.hexadecimalStringToInteger(value) };
    }

    /** Returns the colour a tile holds in its <code>data-color</code> (NaN when it has none, as <code>parseInt</code> of nothing). */
    export function tileColor(data: string | undefined): number {
        return parseInt(data !== undefined ? data : "");
    }

    /** Returns <code>rgb</code>, without its alpha, as the text <code>#RRGGBB</code> in upper case (<code>ColorTools.integerToHexadecimalString</code>, as the base wrote it). */
    export function toHex(rgb: number): string {
        return ColorTools.integerToHexadecimalString(rgb);
    }

    /**
     * Returns the recent colours once <code>color</code> has been chosen: <code>color</code> first, taken from where it was, the others in their order, and no more than
     * <code>max</code> colours (the oldest leave). When <code>color</code> is already the first, <code>recent</code> itself is returned: nothing changes and nothing is stored.
     */
    export function addRecent(recent: number[], color: number, max: number): number[] {
        const index = recent.indexOf(color);
        if (index === 0) {
            return recent;
        }
        const colors = recent.slice(0);
        if (index > 0) {
            colors.splice(index, 1);
        } else {
            colors.length = Math.min(colors.length, max - 1);
        }
        colors.splice(0, 0, color);
        return colors;
    }
}
