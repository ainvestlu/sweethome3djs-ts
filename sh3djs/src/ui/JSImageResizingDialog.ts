/*
 * Converted from Sweet Home 3D JS 7.5.2's toolkit.js (JSImageResizingDialog) on 2026-12-24, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * toolkit.js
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
 * A dialog prompting user to choose whether an image should be resized or not.
 */
class JSImageResizingDialog extends JSDialog {
    /**
     * @param preferences the current user preferences
     * @param title title of the dialog
     * @param message message to be displayed (a Swing label: its line breaks are spaces here)
     * @param cancelButtonMessage the text of the cancel button
     * @param keepUnchangedButtonMessage the text of the button that keeps the image as it is
     * @param okButtonMessage the text of the button that resizes the image
     * @param imageResizeRequested called when user selected "resize image" option
     * @param originalImageRequested called when user selected "keep image unchanged" option
     */
    public constructor(preferences: UserPreferences, title: string, message: string, cancelButtonMessage: string, keepUnchangedButtonMessage: string,
                       okButtonMessage: string, imageResizeRequested: () => void, originalImageRequested: () => void) {
        // what the person chose, read when the dialog is validated
        const choice = { resize: false };
        super(preferences, JSComponent.substituteWithLocale(preferences, title), Templates.named("image-resizing-dialog-template"), {
            applier: (): void => {
                if (choice.resize) {
                    imageResizeRequested();
                } else {
                    originalImageRequested();
                }
            }
        });

        const messageElement = this.getElement("message");
        if (messageElement == null) {
            throw new IllegalStateError("An image resizing dialog has a message slot");
        }
        Dom.swingLabel(messageElement, JSComponent.substituteWithLocale(preferences, message).replace("<br>", " "));

        // (the buttons are made, still empty, while the dialog is built: see appendButtons)
        const okButton = this.requiredButton(".dialog-ok-button:not(.keep-image-unchanged-button)");
        const keepUnchangedButton = this.requiredButton(".keep-image-unchanged-button");
        const cancelButton = this.requiredButton(".dialog-cancel-button");
        okButton.textContent = JSComponent.substituteWithLocale(preferences, okButtonMessage);
        keepUnchangedButton.textContent = JSComponent.substituteWithLocale(preferences, keepUnchangedButtonMessage);
        cancelButton.textContent = JSComponent.substituteWithLocale(preferences, cancelButtonMessage);

        this.registerEventListener(cancelButton, "click", (): void => this.cancel());
        this.registerEventListener([okButton, keepUnchangedButton], "click", (ev: Event): void => {
            choice.resize = !(ev.target instanceof Element && ev.target.classList.contains("keep-image-unchanged-button"));
            this.validate();
        });
    }

    private requiredButton(query: string): HTMLElement {
        const found = this.findElement(query);
        if (found == null) {
            throw new IllegalStateError("An image resizing dialog has a button " + query);
        }
        return found;
    }

    /**
     * Appends dialog buttons to given panel: the three buttons, whose texts the constructor sets (this method is called while the dialog is being built, before it knows them).
     */
    protected override appendButtons(buttonsPanel: HTMLElement): void {
        buttonsPanel.appendChild(Dom.element("button", { className: "dialog-ok-button default-capable" }));
        buttonsPanel.appendChild(Dom.element("button", { className: "keep-image-unchanged-button dialog-ok-button" }));
        buttonsPanel.appendChild(Dom.element("button", { className: "dialog-cancel-button" }));
    }
}
