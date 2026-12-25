/*
 * Converted from Sweet Home 3D JS 7.5.2's TextureChoiceComponent.js (JSTextureDialog) on 2026-12-25, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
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
 * The texture selector dialog class: the catalogue's textures (with a search), the recent textures, the chosen texture's preview with its offsets, angle and scale, and the
 * buttons that import, modify and delete a texture of the catalogue. What a search keeps, how an item is named, where the list scrolls and what the transform fields mean is
 * <code>TextureChoiceModel</code>'s. A catalogue's or a texture's name is always set as text: it comes from the files that were imported.
 * @author Louis Grignon
 * @author Emmanuel Puybaret
 */
class JSTextureDialog extends JSDialog {
    private readonly selectedTextureModel: TextureChoiceModel.Selection;
    /** The texture each item of the catalogue list and of the recent textures stands for. */
    private readonly textures: WeakMap<Element, TextureImage>;
    private readonly recentTexturesPanel: HTMLElement;
    private readonly catalogList: HTMLElement;
    private readonly selectedTexturePreview: HTMLElement;
    private readonly xOffsetInput: JSSpinner;
    private readonly yOffsetInput: JSSpinner;
    private readonly angleInput: JSSpinner;
    private readonly scaleInput: JSSpinner;
    private readonly searchInput: HTMLInputElement;
    private readonly importTextureButton: HTMLButtonElement;
    private readonly modifyTextureButton: HTMLButtonElement;
    private readonly deleteTextureButton: HTMLButtonElement;
    private readonly texturesCatalogListener: CollectionListener<CatalogTexture>;

    /**
     * @param preferences the current user preferences
     * @param controller texture choice controller
     * @param disposed called when the dialog is disposed, so that its owner lets it go
     */
    public constructor(preferences: UserPreferences, controller: TextureChoiceController, disposed: () => void = (): void => undefined) {
        const selection: TextureChoiceModel.Selection = { texture: null, xOffset: 0, yOffset: 0, angleInRadians: 0, scale: 1 };
        super(preferences, controller.getDialogTitle(), Templates.named("texture-chooser-dialog-template"), {
            disposer: disposed,
            applier: (): void => {
                const selectedTexture = TextureChoiceModel.toHomeTexture(selection, controller.getTexture());
                controller.setTexture(selectedTexture);
                if (selectedTexture != null) {
                    controller.addRecentTexture(selectedTexture);
                }
            }
        });
        this.selectedTextureModel = selection;
        this.textures = new WeakMap<Element, TextureImage>();

        this.getHTMLElement().classList.add("texture-chooser-dialog");

        this.recentTexturesPanel = this.requiredElement(".recent-textures");
        this.catalogList = this.requiredElement(".texture-catalog-list");
        this.selectedTexturePreview = this.requiredElement(".selected-texture-preview > div");

        this.xOffsetInput = new JSSpinner(preferences, this.requiredElement("[data-name='selected-texture-offset-x']"),
            { value: 0, minimum: 0, maximum: 100, stepSize: 5 });
        this.yOffsetInput = new JSSpinner(preferences, this.requiredElement("[data-name='selected-texture-offset-y']"),
            { value: 0, minimum: 0, maximum: 100, stepSize: 5 });
        this.angleInput = new JSSpinner(preferences, this.requiredElement("[data-name='selected-texture-angle']"),
            { format: new IntegerFormat(), value: 0, minimum: 0, maximum: 360, stepSize: 15 });
        this.scaleInput = new JSSpinner(preferences, this.requiredElement("[data-name='selected-texture-scale']"),
            { value: 100, minimum: 1, maximum: 10000, stepSize: 5 });
        this.registerEventListener([this.xOffsetInput.getInputElement(), this.yOffsetInput.getInputElement(), this.angleInput.getInputElement(),
            this.scaleInput.getInputElement()], "input", (): void => this.updateTextureTransform());

        for (const textureCategory of preferences.getTexturesCatalog().getCategories()) {
            for (const catalogTexture of textureCategory.getTextures()) {
                this.catalogList.appendChild(this.createTextureListItem(catalogTexture));
            }
        }

        const mouseClicked = (ev: Event): void => this.selectClickedItem(ev);
        this.registerEventListener(this.catalogList.childNodes, "click", mouseClicked);

        this.searchInput = this.requiredInput(".texture-search input");
        this.initCatalogTextureSearch(preferences);
        this.initRecentTextures();
        this.registerPropertyChangeListener(preferences, "RECENT_TEXTURES", (): void => this.initRecentTextures());
        this.registerEventListener(this.findElements(".item"), "dblclick", (): void => this.validate());
        if (!OperatingSystem.isInternetExplorerOrLegacyEdge() || !window.PointerEvent) {
            // Simulate double touch on the same element
            const touch: { time: number; element: EventTarget | null } = { time: -1, element: null };
            this.registerEventListener(this.findElements(".item"), "touchstart", (ev: Event): void => {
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

        this.importTextureButton = this.requiredButton(".imported-textures-panel [import]");
        this.modifyTextureButton = this.requiredButton(".imported-textures-panel [modify]");
        this.deleteTextureButton = this.requiredButton(".imported-textures-panel [delete]");
        this.registerEventListener(this.importTextureButton, "click", (): void => controller.importTexture());
        this.registerEventListener(this.modifyTextureButton, "click", (): void => {
            const texture = this.getSelectedCatalogTexture();
            if (texture != null) {
                controller.modifyTexture(texture);
            }
        });
        this.registerEventListener(this.deleteTextureButton, "click", (): void => {
            const texture = this.getSelectedCatalogTexture();
            if (texture != null) {
                controller.deleteTexture(texture);
            }
        });

        this.texturesCatalogListener = (ev: CollectionEvent<CatalogTexture>): void => {
            const catalogTexture = ev.getItem();
            switch (ev.getType()) {
                case CollectionEvent.Type.ADD: {
                    this.searchInput.value = "";
                    const listItem = this.createTextureListItem(catalogTexture);
                    this.catalogList.appendChild(listItem);
                    this.registerEventListener(listItem, "click", mouseClicked);
                    this.selectTexture(catalogTexture);
                    break;
                }
                case CollectionEvent.Type.DELETE: {
                    this.catalogList.removeChild(this.requiredCatalogTextureItem(catalogTexture));
                    const firstItem = this.catalogList.querySelector<HTMLElement>(".item");
                    if (firstItem != null) {
                        this.selectTexture(this.getCatalogTextureFromItem(firstItem));
                    }
                    break;
                }
            }
        };
        preferences.getTexturesCatalog().addTexturesListener(this.texturesCatalogListener);
    }

    private requiredElement(query: string): HTMLElement {
        const found = this.findElement(query);
        if (found == null) {
            throw new IllegalStateError("A texture dialog has an element " + query);
        }
        return found;
    }

    private requiredInput(query: string): HTMLInputElement {
        const found = this.requiredElement(query);
        if (!(found instanceof HTMLInputElement)) {
            throw new IllegalStateError("A texture dialog has an input " + query);
        }
        return found;
    }

    private requiredButton(query: string): HTMLButtonElement {
        const found = this.requiredElement(query);
        if (!(found instanceof HTMLButtonElement)) {
            throw new IllegalStateError("A texture dialog has a button " + query);
        }
        return found;
    }

    /**
     * Makes the item of a catalogue texture: its image and its text, which come once the stream URL of the texture's image is known (an image that cannot be read is an
     * image without a source). The texture's category and name are set as text.
     */
    private createTextureListItem(catalogTexture: CatalogTexture): HTMLElement {
        const catalogTextureItem = Dom.element("div", { className: "item" });
        const label = TextureChoiceModel.itemLabel(catalogTexture);
        const fill = (image: HTMLImageElement): void => {
            catalogTextureItem.appendChild(image);
            catalogTextureItem.appendChild(document.createTextNode(label));
        };
        TextureChoiceModel.imageOf(catalogTexture).getStreamURL({
            urlReady: (streamUrl: string): void => {
                const image = Dom.element("img");
                image.src = streamUrl;
                fill(image);
            },
            urlError: (): void => fill(Dom.element("img"))
        });
        this.textures.set(catalogTextureItem, catalogTexture);
        return catalogTextureItem;
    }

    /** Selects the texture of the item a click went to. */
    private selectClickedItem(ev: Event): void {
        if (ev.currentTarget instanceof HTMLElement) {
            this.selectTexture(this.getCatalogTextureFromItem(ev.currentTarget));
        }
    }

    /**
     * Applies given texture values to this dialog.
     * @param texture the texture of the controller
     */
    public setSelectedTexture(texture: HomeTexture | null): void {
        if (texture != null) {
            const selection = this.selectedTextureModel;
            selection.texture = texture;
            selection.xOffset = texture.getXOffset();
            selection.yOffset = texture.getYOffset();
            selection.angleInRadians = texture.getAngle();
            selection.scale = texture.getScale();

            const fields = TextureChoiceModel.fieldsOf(selection.xOffset, selection.yOffset, selection.angleInRadians, selection.scale);
            this.xOffsetInput.setValue(fields.xOffset);
            this.yOffsetInput.setValue(fields.yOffset);
            this.angleInput.setValue(fields.angle);
            this.scaleInput.setValue(fields.scale);

            // Search texture in catalog
            const catalogTexture = TextureChoiceModel.findInCatalogue(this.getUserPreferences().getTexturesCatalog().getCategories(), TextureChoiceModel.imageOf(texture));
            this.selectTexture(catalogTexture != null ? catalogTexture : texture);
        } else {
            this.selectedTexturePreview.style.backgroundImage = "none";
        }

        this.updateTextureTransform();
    }

    /**
     * Returns the selected texture when it is one of the catalogue (the one the buttons modify and delete), otherwise <code>null</code>.
     */
    public getSelectedCatalogTexture(): CatalogTexture | null {
        const texture = this.selectedTextureModel.texture;
        return texture instanceof CatalogTexture ? texture : null;
    }

    /**
     * @param texture the texture to be selected
     */
    private selectTexture(texture: TextureImage): void {
        this.selectedTextureModel.texture = texture;
        let modifyTextureEnabled = false;
        for (const item of this.catalogItems()) {
            item.classList.remove("selected");
        }
        if (texture instanceof CatalogTexture) {
            const catalogTextureItem = this.requiredCatalogTextureItem(texture);
            catalogTextureItem.classList.add("selected");
            const catalogList = this.catalogList;
            setTimeout((): void => {
                const position = TextureChoiceModel.scrollPosition(catalogTextureItem.offsetTop, catalogTextureItem.clientHeight, catalogList.offsetTop,
                    catalogList.scrollTop, catalogList.clientHeight);
                if (position != null) {
                    catalogList.scrollTop = position;
                }
            }, 10);
            const image = catalogTextureItem.querySelector("img");
            if (image == null) {
                throw new TypeError("Cannot read properties of null (reading 'src')");
            }
            this.selectedTexturePreview.style.backgroundImage = "url('" + image.src + "')";
            modifyTextureEnabled = texture.isModifiable();
        } else {
            TextureManager.getInstance().loadTexture(TextureChoiceModel.imageOf(texture), {
                textureUpdated: (image: TextureManager.TextureImage): void => {
                    this.selectedTexturePreview.style.backgroundImage = "url('" + image.src + "')";
                },
                textureError: (): void => {
                    this.selectedTexturePreview.style.backgroundImage = "none";
                }
            });
        }

        this.modifyTextureButton.disabled = !modifyTextureEnabled;
        this.deleteTextureButton.disabled = !modifyTextureEnabled;
    }

    private updateTextureTransform(): void {
        const transform = TextureChoiceModel.transformOf(this.xOffsetInput.getValue(), this.yOffsetInput.getValue(), this.angleInput.getValue(), this.scaleInput.getValue());
        const selection = this.selectedTextureModel;
        selection.xOffset = transform.xOffset;
        selection.yOffset = transform.yOffset;
        selection.angleInRadians = transform.angleInRadians;
        selection.scale = transform.scale;
        this.selectedTexturePreview.style.transform = transform.rotation;
    }

    /** The items of the catalogue list, in their order. */
    private catalogItems(): HTMLElement[] {
        const items: HTMLElement[] = [];
        const children = this.catalogList.children;
        for (let i = 0; i < children.length; i++) {
            const child = children[i];
            if (child instanceof HTMLElement) {
                items.push(child);
            }
        }
        return items;
    }

    /**
     * Returns the item of the list that shows the catalogue texture, found by its image, or <code>null</code> if there is none.
     */
    private getCatalogTextureItem(catalogTexture: CatalogTexture): HTMLElement | null {
        const catalogContent = TextureChoiceModel.imageOf(catalogTexture);
        for (const item of this.catalogItems()) {
            if (catalogContent.equals(TextureChoiceModel.imageOf(this.getCatalogTextureFromItem(item)))) {
                return item;
            }
        }
        return null;
    }

    /** Returns the item of <code>catalogTexture</code>. The base used it with no check and threw a <code>TypeError</code> for a texture the list did not show. */
    private requiredCatalogTextureItem(catalogTexture: CatalogTexture): HTMLElement {
        const item = this.getCatalogTextureItem(catalogTexture);
        if (item == null) {
            throw new TypeError("The list shows no item for the texture");
        }
        return item;
    }

    /**
     * @return the texture an item stands for
     */
    private getCatalogTextureFromItem(item: Element): TextureImage {
        const texture = this.textures.get(item);
        if (texture === undefined) {
            throw new IllegalStateError("An item of the list stands for a texture");
        }
        return texture;
    }

    /**
     * @return the catalogue texture an item of the catalogue list stands for
     */
    private getCatalogTextureOf(item: Element): CatalogTexture {
        const texture = this.getCatalogTextureFromItem(item);
        if (!(texture instanceof CatalogTexture)) {
            throw new IllegalStateError("An item of the catalogue list stands for a catalogue texture");
        }
        return texture;
    }

    private initCatalogTextureSearch(preferences: UserPreferences): void {
        this.searchInput.placeholder = ResourceAction.getLocalizedLabelText(preferences, "TextureChoiceComponent", "searchLabel.text").replace(":", "");
        this.registerEventListener(this.searchInput, "input", (): void => {
            const items = this.catalogItems();
            const shown = TextureChoiceModel.filterCatalogue(items.map((item: HTMLElement): CatalogTexture => this.getCatalogTextureOf(item)), this.searchInput.value);
            for (let i = 0; i < items.length; i++) {
                if (shown[i]) {
                    items[i].classList.remove("hidden");
                } else {
                    items[i].classList.add("hidden");
                }
            }
        });
        this.registerEventListener(this.searchInput, "focusin", (): void => {
            setTimeout((): void => {
                if (this.searchInput.value != "") {
                    this.searchInput.select();
                }
            }, 100);
        });
    }

    private initRecentTextures(): void {
        Dom.clear(this.recentTexturesPanel);
        for (const recentTexture of this.getUserPreferences().getRecentTextures()) {
            // each item is its own (defect 866: the base's one `var` made every image come to the last item)
            const recentTextureElement = Dom.element("div", { className: "item" });
            this.textures.set(recentTextureElement, recentTexture);
            this.recentTexturesPanel.appendChild(recentTextureElement);
            TextureManager.getInstance().loadTexture(TextureChoiceModel.imageOf(recentTexture), {
                textureUpdated: (image: TextureManager.TextureImage): void => {
                    recentTextureElement.style.backgroundImage = "url('" + image.src + "')";
                },
                textureError: (): void => {
                    this.recentTexturesPanel.removeChild(recentTextureElement);
                }
            });
        }

        this.registerEventListener(this.recentTexturesPanel.childNodes, "click", (ev: Event): void => this.selectClickedItem(ev));
    }

    /**
     * Applies the transform fields to the selection, then validates the dialog. The fields are read even when no "change" event was raised.
     */
    public override validate(): void {
        this.updateTextureTransform();
        super.validate();
    }

    public override dispose(): void {
        super.dispose();
        this.getUserPreferences().getTexturesCatalog().removeTexturesListener(this.texturesCatalogListener);
    }
}
