/*
 * ColorChooserModel.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): what the page's colour button and colour chooser decide with no DOM (the page-code wave, plan 6, Task 11, ruling P6-B): how a
 * typed hexadecimal text is read, how a colour is written, and how the list of recent colours changes. The decisions are those of the base ColorButton.js
 * (`git show 78d70cf7:sh3djs/src/ColorButton.js`: the input listener of `initCustomColorEditor` :186-196, `openColorDialog` :104-119).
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
