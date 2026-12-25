/*
 * Converted from Sweet Home 3D JS 7.5.2's ModelMaterialsComponent.js on 2026-12-25, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * ModelMaterialsComponent.js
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
 * Component giving access to materials editor. When the user clicks
 * on this button a dialog appears to let him choose materials.
 * @author Louis Grignon
 * @author Emmanuel Puybaret
 */
class ModelMaterialsComponent extends JSComponent implements View {
    private readonly controller: ModelMaterialsController;
    private readonly button: HTMLButtonElement;

    /**
     * @param preferences user preferences
     * @param controller modelMaterials choice controller
     */
    public constructor(preferences: UserPreferences, controller: ModelMaterialsController) {
        super(preferences, document.createElement("span"), true);

        this.controller = controller;

        this.button = Dom.element("button", { className: "model-materials-button" }, [this.getLocalizedLabelText("ModelMaterialsComponent", "modifyButton.text")]);
        this.button.disabled = true;
        this.getHTMLElement().appendChild(this.button);

        this.registerEventListener(this.button, "click", (): void => this.openModelMaterialsSelectorDialog());
    }

    /**
     * Enables or disables this component.
     */
    public setEnabled(enabled: boolean): void {
        this.button.disabled = !enabled;
    }

    private openModelMaterialsSelectorDialog(): void {
        const dialog = new JSModelMaterialsSelectorDialog(this.getUserPreferences(), this.controller);
        dialog.displayView();
    }
}
