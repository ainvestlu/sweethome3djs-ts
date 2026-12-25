/*
 * PanelText.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the two small decisions that the furniture catalogue list and the furniture table share (the page-code wave, plan 6, Task 14,
 * ruling P6-B): the text a missing value shows and the content a texture load takes. Cited FCL:<line> for the base's FurnitureCatalogListPanel.js and FTP:<line> for its
 * FurnitureTablePanel.js (`git show 78d70cf7:sh3djs/src/<file>`).
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/**
 * The text and content helpers of the furniture panels.
 */
namespace PanelText {
    /** Returns <code>text</code>, or nothing when it is <code>null</code> (what setting <code>textContent</code> to <code>null</code> shows). */
    export function textOf(text: string | null): string {
        return text == null ? "" : text;
    }

    /**
     * Returns <code>content</code> as the URL content the texture manager loads.
     * @throws TypeError if it is not one (FCL:475 and FTP:455 passed it to <code>loadTexture</code>, which reads its URL)
     */
    export function urlContentOf(content: Content | null): URLContent {
        if (!(content instanceof URLContent)) {
            throw new TypeError("The icon of a piece is an URL content");
        }
        return content;
    }
}
