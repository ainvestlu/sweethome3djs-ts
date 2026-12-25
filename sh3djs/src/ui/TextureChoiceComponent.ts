/*
 * Converted from Sweet Home 3D JS 7.5.2's TextureChoiceComponent.js on 2026-12-25, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * TextureChoiceComponent.js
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
 * Button displaying a texture as an icon. When the user clicks
 * on this button a dialog appears to let him choose an other texture.
 * @author Louis Grignon
 * @author Emmanuel Puybaret
 */
class TextureChoiceComponent extends JSComponent implements TextureChoiceView {
    private readonly controller: TextureChoiceController;
    private readonly button: HTMLButtonElement;
    private readonly preview: HTMLElement;
    /** The dialog the button opened last: the one whose delete button asks the question of <code>confirmDeleteSelectedCatalogTexture</code>. */
    private textureDialog: JSTextureDialog | null = null;

    /**
     * @param preferences user preferences
     * @param controller texture choice controller
     */
    public constructor(preferences: UserPreferences, controller: TextureChoiceController) {
        super(preferences, document.createElement("span"), true);

        this.controller = controller;
        this.preview = Dom.element("div", { className: "texture-preview" });
        this.button = Dom.element("button", { className: "texture-button" }, [this.preview]);
        this.getHTMLElement().appendChild(this.button);
        this.registerEventListener(this.button, "click", (): void => this.openTextureDialog());

        this.registerPropertyChangeListener(controller, "TEXTURE", (): void => this.updateTexture(controller.getTexture()));
        this.updateTexture(controller.getTexture());
    }

    /**
     * Updates the texture image displayed by this button.
     */
    private updateTexture(texture: HomeTexture | null): void {
        if (texture == null) {
            this.preview.style.backgroundImage = "none";
        } else {
            TextureManager.getInstance().loadTexture(TextureChoiceModel.imageOf(texture), {
                textureUpdated: (image: TextureManager.TextureImage): void => {
                    this.preview.style.backgroundImage = "url('" + image.src + "')";
                },
                textureError: (error: unknown): void => {
                    console.log("Image cannot be loaded", error);
                }
            });
        }
    }

    /**
     * Enables or disables this component.
     */
    public setEnabled(enabled: boolean): void {
        this.button.disabled = !enabled;
    }

    private openTextureDialog(): void {
        const dialog = new JSTextureDialog(this.getUserPreferences(), this.controller, (): void => {
            // the disposed dialog is let go, unless another one was opened since
            if (this.textureDialog === dialog) {
                this.textureDialog = null;
            }
        });
        this.textureDialog = dialog;
        if (this.controller.getTexture() != null) {
            dialog.setSelectedTexture(this.controller.getTexture());
        }
        dialog.displayView();
    }

    /**
     * Asks, in a dialog of the page, whether to delete the texture the open texture dialog has selected, and answers <code>false</code> at once (ruling P6-D: a view method
     * the controller calls for a synchronous answer cannot wait for a dialog of the page). The texture is deleted from the catalogue when the question is answered "Delete",
     * which is what <code>TextureChoiceController.deleteTexture</code> does after a yes.
     * @return <code>false</code>: the controller deletes nothing
     */
    public confirmDeleteSelectedCatalogTexture(): boolean {
        const texture = this.textureDialog != null ? this.textureDialog.getSelectedCatalogTexture() : null;
        if (texture != null) {
            const preferences = this.getUserPreferences();
            const dialog = new JSDialog(preferences, "@{TextureChoiceComponent.confirmDeleteSelectedCatalogTexture.title}", null, {
                size: "small",
                applier: (): void => preferences.getTexturesCatalog().delete(texture)
            });
            dialog.setMessage(this.getLocalizedLabelText("TextureChoiceComponent", "confirmDeleteSelectedCatalogTexture.message"));
            TextureChoiceComponent.relabel(dialog, ".dialog-ok-button", this.getLocalizedLabelText("TextureChoiceComponent", "confirmDeleteSelectedCatalogTexture.delete"));
            TextureChoiceComponent.relabel(dialog, ".dialog-cancel-button", this.getLocalizedLabelText("TextureChoiceComponent", "confirmDeleteSelectedCatalogTexture.cancel"));
            dialog.displayView();
        }
        return false;
    }

    private static relabel(dialog: JSDialog, selector: string, text: string): void {
        const button = dialog.findElement(selector);
        if (button == null) {
            throw new IllegalStateError("A dialog has the button " + selector);
        }
        button.textContent = text;
    }
}
