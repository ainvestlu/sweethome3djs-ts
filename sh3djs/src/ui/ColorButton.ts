/*
 * Converted from Sweet Home 3D JS 7.5.2's ColorButton.js on 2026-12-25, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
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
 * A component to select a color through a dialog, after clicking a button. How the recent colours change is <code>ColorChooserModel</code>'s.
 * @author Louis Grignon
 * @author Emmanuel Puybaret
 */
class ColorButton extends JSComponent {
    /** The most recent colours the preferences keep. */
    private static readonly MAX_RECENT_COLORS = 14;

    private readonly observer: ColorButton.Observer | undefined;
    private readonly button: HTMLButtonElement;
    private readonly colorOverview: HTMLElement;
    private color: number | null = null;
    private colorDialogTitle: string | undefined;

    /**
     * @param preferences
     * @param observer the observer that will be notified when the color of the button changed.
     *    It may define <code>colorChanged</code> called with selected color, as ARGB int, when a color is selected
     */
    public constructor(preferences: UserPreferences, observer?: ColorButton.Observer) {
        super(preferences, document.createElement("span"), true);

        if (observer !== undefined) {
            this.observer = observer;
        }

        this.colorOverview = Dom.element("div", { className: "color-preview" });
        this.button = Dom.element("button", { className: "color-button" }, [this.colorOverview]);
        this.getHTMLElement().appendChild(this.button);
        this.registerEventListener(this.button, "click", (): void => this.openColorDialog());
    }

    /**
     * Returns the color displayed by this button.
     * @return the RGB code of the color of this button or <code>null</code>.
     */
    public getColor(): number | null {
        return this.color;
    }

    /**
     * Sets the color displayed by this button.
     * @param color RGB code of the color or <code>null</code>.
     */
    public setColor(color: number | null): void {
        this.color = color;
        this.colorOverview.style.backgroundColor = color != null ? ColorChooserModel.toHex(color) : "transparent";
    }

    /**
     * Returns the title of color dialog displayed when this button is pressed.
     */
    public getColorDialogTitle(): string | undefined {
        return this.colorDialogTitle;
    }

    /**
     * Sets the title of color dialog displayed when this button is pressed.
     */
    public setColorDialogTitle(colorDialogTitle: string): void {
        this.colorDialogTitle = colorDialogTitle;
    }

    /**
     * Enables or disables this component.
     */
    public setEnabled(enabled: boolean): void {
        this.button.disabled = !enabled;
    }

    private openColorDialog(): void {
        const preferences = this.getUserPreferences();
        const dialog = new JSColorChooserDialog(preferences, this.colorDialogTitle, this.color, {
            applier: (): void => {
                let color = dialog.getSelectedColor();
                if (color != null) {
                    color = ColorChooserModel.opaque(color);
                }
                this.setColor(color);
                if (color != null) {
                    // Move color at the beginning of the list and ensure it doesn't contain more than 14 colors
                    const recentColors = preferences.getRecentColors();
                    const updated = ColorChooserModel.addRecent(recentColors, color, ColorButton.MAX_RECENT_COLORS);
                    if (updated !== recentColors) {
                        preferences.setRecentColors(updated);
                    }
                }
                if (this.observer !== undefined && typeof this.observer.colorChanged === "function") {
                    this.observer.colorChanged(color);
                }
            }
        });
        dialog.displayView();
    }
}

namespace ColorButton {
    /** What is told of the button: <code>colorChanged</code> is called with the selected color, as an ARGB int, when a color is selected. */
    export interface Observer {
        colorChanged?: (color: number | null) => void;
    }
}
