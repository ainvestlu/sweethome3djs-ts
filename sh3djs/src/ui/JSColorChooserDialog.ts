/*
 * Converted from Sweet Home 3D JS 7.5.2's ColorButton.js (JSColorChooserDialog) on 2026-12-25, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * ColorButton.js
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
 * Color selector dialog class: a <code>JSColorChooser</code> in a dialog; a double click or a double touch on a colour validates it.
 * @author Louis Grignon
 * @author Emmanuel Puybaret
 */
class JSColorChooserDialog extends JSDialog {
    private readonly colorChooser: JSColorChooser;

    /**
     * @param preferences user preferences
     * @param title title of the dialog
     * @param color selected color as ARGB int
     * @param observer applier: apply color change, color as a ARGB int
     */
    public constructor(preferences: UserPreferences, title: string | null | undefined, color: number | null, observer: JSColorChooserDialog.Observer) {
        super(preferences, title == null ? null : title, Templates.named("color-chooser-dialog-template"), { applier: observer.applier });

        this.getHTMLElement().classList.add("color-chooser-dialog");
        this.getHTMLElement().classList.add("small");

        this.colorChooser = new JSColorChooser(preferences, this.getElement("color-chooser"));
        this.colorChooser.setColor(color);
        this.registerEventListener(this.colorChooser.getColorTileElements(), "dblclick", (): void => this.validate());
        if (!OperatingSystem.isInternetExplorerOrLegacyEdge() || !window.PointerEvent) {
            // Simulate double touch on the same element
            const touch: { time: number; element: EventTarget | null } = { time: -1, element: null };
            this.registerEventListener(this.colorChooser.getColorTileElements(), "touchstart", (ev: Event): void => {
                const time = Date.now();
                if (DialogModel.isDoubleTouch(touch.time, time) && touch.element === ev.target) {
                    ev.preventDefault();
                    this.validate();
                } else {
                    touch.time = time;
                    touch.element = ev.target;
                }
            });
        }
    }

    /**
     * Returns the currently selected color.
     * @return currently selected color
     */
    public getSelectedColor(): number | null {
        return this.colorChooser.getColor();
    }

    public override dispose(): void {
        this.colorChooser.dispose();
        super.dispose();
    }
}

namespace JSColorChooserDialog {
    /** What the dialog does with the colour: the applier is called, with the dialog, when the user validates. */
    export interface Observer {
        applier: (dialog: JSDialog) => void;
    }
}
