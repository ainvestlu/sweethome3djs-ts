/*
 * Converted from Sweet Home 3D JS 7.5.2's ColorButton.js (JSColorChooser) on 2026-12-25, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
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
 * A component used to select a color. Its colours: the RAL tiles, the recent colours of the preferences, and a custom colour typed in hexadecimal or picked with the browser's
 * own colour input. What a typed text and a colour mean is <code>ColorChooserModel</code>'s.
 * @author Louis Grignon
 * @author Emmanuel Puybaret
 */
class JSColorChooser extends JSComponent {
    private color: number | null = null;
    private readonly pickerElement: HTMLElement;
    private readonly recentColorsContainerElement: HTMLElement;
    private readonly customColorEditorInput: HTMLInputElement;
    private readonly customColorEditorPreview: HTMLElement;
    private readonly currentColorEditorPreview: HTMLElement;
    /** The browser's colour input (null where the browser has none), laid over the custom colour preview. */
    private colorInput: HTMLInputElement | null = null;
    private colorTileElements: HTMLElement[] = [];

    /**
     * @param preferences user preferences
     * @param targetNode the element this chooser is appended to, if any
     */
    public constructor(preferences: UserPreferences, targetNode: HTMLElement | null) {
        super(preferences, Templates.named("color-chooser-template"));
        if (targetNode != null) {
            targetNode.appendChild(this.getHTMLElement());
        }

        this.getHTMLElement().classList.add("color-chooser");
        this.pickerElement = this.requiredElement(".picker");
        this.recentColorsContainerElement = this.requiredElement(".recent-colors");
        const input = this.requiredElement(".custom-color-editor input");
        if (!(input instanceof HTMLInputElement)) {
            throw new IllegalStateError("A color chooser has a field for a custom color");
        }
        this.customColorEditorInput = input;
        this.customColorEditorPreview = this.requiredElement(".custom-color-preview");
        this.currentColorEditorPreview = this.requiredElement(".current-color-preview");

        this.createPickerColorTiles();
        this.initCustomColorEditor();
    }

    private requiredElement(query: string): HTMLElement {
        const found = this.findElement(query);
        if (found == null) {
            throw new IllegalStateError("A color chooser has an element " + query);
        }
        return found;
    }

    private createPickerColorTiles(): void {
        const colors: string[] = [
            // RAL colors from http://www.ralcolor.com/
            "#BEBD7F", "#C2B078", "#C6A664", "#E5BE01", "#CDA434", "#A98307", "#E4A010", "#DC9D00", "#8A6642", "#C7B446", "#EAE6CA", "#E1CC4F", "#E6D690", "#EDFF21",
            "#F5D033", "#F8F32B", "#9E9764", "#999950", "#F3DA0B", "#FAD201", "#AEA04B", "#FFFF00", "#9D9101", "#F4A900", "#D6AE01", "#F3A505", "#EFA94A", "#6A5D4D",
            "#705335", "#F39F18", "#ED760E", "#C93C20", "#CB2821", "#FF7514", "#F44611", "#FF2301", "#FFA420", "#F75E25", "#F54021", "#D84B20", "#EC7C26", "#E55137",
            "#C35831", "#AF2B1E", "#A52019", "#A2231D", "#9B111E", "#75151E", "#5E2129", "#412227", "#642424", "#781F19", "#C1876B", "#A12312", "#D36E70", "#EA899A",
            "#B32821", "#E63244", "#D53032", "#CC0605", "#D95030", "#F80000", "#FE0000", "#CB3234", "#B32428", "#721422", "#B44C43", "#6D3F5B", "#922B3E", "#DE4C8A",
            "#641C34", "#6C4675", "#A03472", "#4A192C", "#924E7D", "#A18594", "#CF3476", "#8673A1", "#6C6874", "#354D73", "#1F3438", "#20214F", "#1D1E33", "#18171C",
            "#1E2460", "#3E5F8A", "#26252D", "#025669", "#0E294B", "#231A24", "#3B83BD", "#1E213D", "#606E8C", "#2271B3", "#063971", "#3F888F", "#1B5583", "#1D334A",
            "#256D7B", "#252850", "#49678D", "#5D9B9B", "#2A6478", "#102C54", "#316650", "#287233", "#2D572C", "#424632", "#1F3A3D", "#2F4538", "#3E3B32", "#343B29",
            "#39352A", "#31372B", "#35682D", "#587246", "#343E40", "#6C7156", "#47402E", "#3B3C36", "#1E5945", "#4C9141", "#57A639", "#BDECB6", "#2E3A23", "#89AC76",
            "#25221B", "#308446", "#3D642D", "#015D52", "#84C3BE", "#2C5545", "#20603D", "#317F43", "#497E76", "#7FB5B5", "#1C542D", "#193737", "#008F39", "#00BB2D",
            "#78858B", "#8A9597", "#7E7B52", "#6C7059", "#969992", "#646B63", "#6D6552", "#6A5F31", "#4D5645", "#4C514A", "#434B4D", "#4E5754", "#464531", "#434750",
            "#293133", "#23282B", "#332F2C", "#686C5E", "#474A51", "#2F353B", "#8B8C7A", "#474B4E", "#B8B799", "#7D8471", "#8F8B66", "#D7D7D7", "#7F7679", "#7D7F7D",
            "#B5B8B1", "#6C6960", "#9DA1AA", "#8D948D", "#4E5452", "#CAC4B0", "#909090", "#82898F", "#D0D0D0", "#898176", "#826C34", "#955F20", "#6C3B2A", "#734222",
            "#8E402A", "#59351F", "#6F4F28", "#5B3A29", "#592321", "#382C1E", "#633A34", "#4C2F27", "#45322E", "#403A3A", "#212121", "#A65E2E", "#79553D", "#755C48",
            "#4E3B31", "#763C28", "#FDF4E3", "#E7EBDA", "#F4F4F4", "#282828", "#0A0A0A", "#A5A5A5", "#8F8F8F", "#FFFFFF", "#1C1C1C", "#F6F6F6", "#1E1E1E", "#D7D7D7",
            "#9C9C9C", "#828282"];

        this.colorTileElements = [this.currentColorEditorPreview];
        for (const colorHex of colors) {
            this.pickerElement.appendChild(this.createColorTile(colorHex));
        }
        const recentColors = this.getUserPreferences().getRecentColors();
        for (const recentColor of recentColors) {
            this.recentColorsContainerElement.appendChild(this.createColorTile(ColorChooserModel.toHex(recentColor)));
        }

        this.registerEventListener(this.colorTileElements, "click", (ev: Event): void => {
            if (ev.currentTarget instanceof HTMLElement) {
                this.selectColorTile(ev.currentTarget);
            }
        });
    }

    private initCustomColorEditor(): void {
        if (!OperatingSystem.isInternetExplorerOrLegacyEdge()) {
            // Display browser color picker for clicks on custom editor preview
            const colorInput = document.createElement("input");
            colorInput.type = "color";
            colorInput.classList.add("color-input");
            this.customColorEditorPreview.appendChild(colorInput);
            this.colorInput = colorInput;
            colorInput.value = "#010101"; // Color different from black required on some browsers
            this.registerEventListener(colorInput, "input", (): void => {
                this.customColorEditorPreview.style.backgroundColor = colorInput.value;
                this.customColorEditorInput.value = colorInput.value.substring(1).toUpperCase();
                this.color = ColorTools.hexadecimalStringToInteger(colorInput.value);
            });
        }

        this.registerEventListener(this.customColorEditorInput, "input", (): void => {
            const typed = ColorChooserModel.parseHex(this.customColorEditorInput.value);
            if (typed != null) {
                const colorHex = "#" + this.customColorEditorInput.value;
                this.customColorEditorPreview.style.backgroundColor = colorHex;
                this.color = typed;
                if (this.colorInput != null) {
                    this.colorInput.value = colorHex;
                }
            }
        });
    }

    /**
     * Returns the color displayed by this chooser.
     * @return the RGB code of the color of this chooser or <code>null</code>.
     */
    public getColor(): number | null {
        return this.color;
    }

    /**
     * Sets the color displayed by this chooser.
     * @param color RGB code of the color or <code>null</code>.
     */
    public setColor(color: number | null): void {
        this.color = color;
        const displayedColor = color != null ? color : 0xFFFFFF;
        const matchingTile = this.findElement("[data-color='" + displayedColor + "']");
        if (matchingTile != null) {
            this.selectColorTile(matchingTile);
        } else {
            this.customColorEditorInput.value = ColorChooserModel.toHex(displayedColor).substring(1);
            this.customColorEditorPreview.style.backgroundColor = ColorChooserModel.toHex(displayedColor);
        }

        if (this.colorInput != null) {
            this.colorInput.value = ColorChooserModel.toHex(displayedColor);
        }

        this.currentColorEditorPreview.style.backgroundColor = ColorChooserModel.toHex(displayedColor);
        this.currentColorEditorPreview.dataset["color"] = String(displayedColor);
    }

    /**
     * Returns the elements of the colour tiles, the current colour's preview first: the ones a click selects and a double click or a double touch validates.
     */
    public getColorTileElements(): HTMLElement[] {
        return this.colorTileElements;
    }

    private selectColorTile(tileElement: HTMLElement): void {
        for (const currentTileElement of this.colorTileElements) {
            if (currentTileElement === tileElement) {
                currentTileElement.classList.add("selected");
            } else {
                currentTileElement.classList.remove("selected");
            }
        }
        this.color = JSColorChooser.getTileColor(tileElement);
        const colorHex = ColorChooserModel.toHex(this.color);
        this.customColorEditorInput.value = colorHex.substring(1);
        this.customColorEditorPreview.style.backgroundColor = colorHex;
        if (this.colorInput != null) {
            this.colorInput.value = colorHex;
        }
    }

    /**
     * Returns color as ARGB number from tile element.
     */
    private static getTileColor(tileElement: HTMLElement): number {
        const color = tileElement.dataset["color"];
        return parseInt(color !== undefined ? color : "");
    }

    /**
     * Creates a color tile element from hexadecimal color.
     * @param colorHex hexadecimal color
     * @return tile element
     */
    private createColorTile(colorHex: string): HTMLElement {
        const tileElement = document.createElement("div");
        tileElement.dataset["color"] = String(ColorTools.hexadecimalStringToInteger(colorHex));
        tileElement.style.backgroundColor = colorHex;
        this.colorTileElements.push(tileElement);
        return tileElement;
    }
}
