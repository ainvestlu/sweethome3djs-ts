/*
 * Converted from Sweet Home 3D JS 7.5.2's ModelMaterialsComponent.js (JSModelMaterialsSelectorDialog) on 2026-12-25, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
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
 * The model materials selector dialog class: the model's materials in a list, their preview, the choice of the selected materials' look (unchanged, invisible, a colour or a
 * texture) and their shininess. What the list shows, what a choice makes of a material and what a click means is <code>ModelMaterialsModel</code>'s; the citations
 * MMC:&lt;line&gt; are of the base (<code>git show 78d70cf7:sh3djs/src/ModelMaterialsComponent.js</code>). A material's name is always set as text.
 * @author Louis Grignon
 * @author Emmanuel Puybaret
 */
class JSModelMaterialsSelectorDialog extends JSDialog {
    private readonly controller: ModelMaterialsController;
    /** What the dialog applies: the changed materials, which a choice replaces (MMC:285, :113). */
    private readonly chosen: JSModelMaterialsSelectorDialog.Chosen;
    private readonly defaultMaterials: HomeMaterial[];
    private readonly listElement: HTMLElement;
    private readonly dataListeners: (() => void)[] = [];
    private readonly selectionListeners: (() => void)[] = [];
    private readonly previewComponent: ModelPreviewComponent;
    private readonly defaultRadioButton: HTMLInputElement;
    private readonly invisibleRadioButton: HTMLInputElement;
    private readonly colorRadioButton: HTMLInputElement;
    private readonly textureRadioButton: HTMLInputElement;
    private readonly colorButton: ColorButton;
    private readonly textureComponent: TextureChoiceComponent;
    private readonly shininessSlider: HTMLInputElement;
    private blinkDelay: number = ModelMaterialsModel.BLINK_FIRST_DELAY;
    private blinkTask: number | undefined;

    /**
     * @param preferences the current user preferences
     * @param controller modelMaterials choice controller
     */
    public constructor(preferences: UserPreferences, controller: ModelMaterialsController) {
        const chosen: JSModelMaterialsSelectorDialog.Chosen = { materials: null };
        super(preferences, "@{HomeFurnitureController.modelMaterialsTitle}", Templates.named("model-materials-dialog-template"), {
            size: "medium",
            applier: (): void => controller.setMaterials(ModelMaterialsModel.toMaterials(chosen.materials))
        });
        this.controller = controller;
        this.chosen = chosen;

        this.getHTMLElement().classList.add("model-materials-chooser-dialog");

        this.listElement = this.requiredElement("materials-list");
        this.defaultMaterials = this.loadMaterials();
        this.repaint();
        // List selection change handler
        this.selectionListeners.push((): void => this.showSelection());

        this.previewComponent = this.createPreviewPanel();

        this.defaultRadioButton = this.requiredRadioButton("DEFAULT");
        this.invisibleRadioButton = this.requiredRadioButton("INVISIBLE");
        this.colorRadioButton = this.requiredRadioButton("COLOR");
        this.textureRadioButton = this.requiredRadioButton("TEXTURE");
        this.colorButton = this.createColorButton();
        this.textureComponent = this.createTextureComponent();
        this.shininessSlider = this.createShininessSlider();

        if (this.size() > 0) {
            this.addSelectionInterval(0, 0);
        }
        // The base also added a listener that selected the first material as soon as the list had data, when it had none (MMC:132-141): the list's materials are those of the
        // model, read before the dialog is built, so the list never gets any later (ruling P6-T13-1).

        this.enableComponents();

        this.startBlinking();
        this.selectionListeners.push((): void => this.restartBlinking());
    }

    private requiredElement(name: string): HTMLElement {
        const found = this.getElement(name);
        if (found == null) {
            throw new IllegalStateError("A materials dialog has an element " + name);
        }
        return found;
    }

    private requiredInput(query: string): HTMLInputElement {
        const found = this.findElement(query);
        if (!(found instanceof HTMLInputElement)) {
            throw new IllegalStateError("A materials dialog has an input " + query);
        }
        return found;
    }

    private requiredRadioButton(value: string): HTMLInputElement {
        return this.requiredInput("[name='color-and-texture-checkbox'][value='" + value + "']");
    }

    private radioButtonOf(choice: ModelMaterialsModel.Choice): HTMLInputElement {
        switch (choice) {
            case "DEFAULT":
                return this.defaultRadioButton;
            case "INVISIBLE":
                return this.invisibleRadioButton;
            case "COLOR":
                return this.colorRadioButton;
            case "TEXTURE":
                return this.textureRadioButton;
        }
    }

    /**
     * Reads the materials the model has and the changed materials of the controller that the model also has (MMC:247-280): the model is read at once, so a model that is not
     * ready leaves the list empty.
     * @return the materials the model has
     */
    private loadMaterials(): HomeMaterial[] {
        const controller = this.controller;
        let defaults: HomeMaterial[] = [];
        const given = controller.getMaterials();
        let materials: ModelMaterialsModel.Slots | null = given != null ? given.slice(0) : null;
        ModelManager.getInstance().loadModel(ModelMaterialsModel.contentOf(controller.getModel()), true, {
            modelUpdated: (modelRoot: Node3D): void => {
                defaults = ModelManager.getInstance().getMaterials(modelRoot, (controller.getModelFlags() & PieceOfFurniture.HIDE_EDGE_COLOR_MATERIAL) !== 0,
                    controller.getModelCreator());
                if (materials != null) {
                    // Keep only materials that are defined in default materials set
                    // (the list can be different if the model loader interprets differently a 3D model file
                    // or if materials come from a paste style action)
                    materials = ModelMaterialsModel.keepKnown(defaults, materials);
                }
            }
        });
        this.chosen.materials = materials;
        return defaults;
    }

    // ---- the list of materials (MMC:283-595)

    private size(): number {
        return this.defaultMaterials.length;
    }

    private selectedIndices(): number[] {
        const selectedIndices: number[] = [];
        const items = this.listElement.children;
        for (let i = 0; i < items.length; i++) {
            if (items[i].classList.contains("selected")) {
                selectedIndices.push(i);
            }
        }
        return selectedIndices;
    }

    /** Returns <code>true</code> if some item is selected (the base called this <code>isSelectionEmpty</code>, MMC:515-517). */
    private hasSelection(): boolean {
        return this.listElement.querySelector(".selected") != null;
    }

    private addSelectionInterval(index1: number, index2: number): void {
        for (let i = index1; i <= index2; i++) {
            this.listElement.children[i].classList.add("selected");
        }
        this.fireSelectionChanged();
    }

    private removeSelectionInterval(index1: number, index2: number): void {
        for (let i = index1; i <= index2; i++) {
            this.listElement.children[i].classList.remove("selected");
        }
        this.fireSelectionChanged();
    }

    private clearSelection(): void {
        this.removeSelectionInterval(0, this.size() - 1);
    }

    private selectItem(item: Element): void {
        item.classList.add("selected");
        this.fireSelectionChanged();
    }

    private fireSelectionChanged(): void {
        for (const listener of this.selectionListeners) {
            listener();
        }
    }

    private setMaterialAt(material: HomeMaterial, index: number): void {
        this.chosen.materials = ModelMaterialsModel.withMaterialAt(this.chosen.materials, this.defaultMaterials, material, index);
        for (const listener of this.dataListeners) {
            listener();
        }
        this.repaint();
    }

    /** Makes again every item of the list from the materials, keeping the selection (MMC:409-458). */
    private repaint(): void {
        const selectedIndices = this.selectedIndices();
        Dom.clear(this.listElement);
        const entries = ModelMaterialsModel.entries(this.chosen.materials, this.defaultMaterials);
        for (let i = 0; i < entries.length; i++) {
            this.listElement.appendChild(this.createListItem(entries[i], selectedIndices.indexOf(i) > -1));
        }

        const items = this.listElement.children;
        for (let i = 0; i < items.length; i++) {
            const item = items[i];
            // 1) Single click
            this.registerEventListener(item, "click", (ev: Event): void => this.clickItem(item, ev));
            // 2) Double click
            this.registerEventListener(item, "dblclick", (): void => this.doubleClickItem(item));
        }
    }

    private createListItem(entry: ModelMaterialsModel.Entry, selected: boolean): HTMLElement {
        const icon = Dom.element("div", { className: "icon" });
        const entryIcon = entry.icon;
        if (entryIcon.kind === "texture") {
            // Display material texture image with an icon
            TextureManager.getInstance().loadTexture(TextureChoiceModel.imageOf(entryIcon.texture), {
                textureUpdated: (image: TextureManager.TextureImage): void => {
                    icon.style.backgroundImage = "url('" + image.src + "')";
                },
                textureError: (): void => {
                    icon.style.backgroundImage = "none";
                }
            });
        } else if (entryIcon.kind === "color") {
            icon.style.backgroundColor = ColorTools.integerToHexadecimalString(entryIcon.color);
        }

        const item = Dom.element("div", {}, [entry.name != null ? entry.name : ""]);
        if (selected) {
            item.classList.add("selected");
        }
        item.appendChild(icon);
        return item;
    }

    private multiSelection(ev: Event): boolean {
        return ModelMaterialsModel.isMultiSelection(OperatingSystem.isMacOSX(), "metaKey" in ev && ev.metaKey === true, "ctrlKey" in ev && ev.ctrlKey === true);
    }

    private clickItem(item: Element, ev: Event): void {
        switch (ModelMaterialsModel.selectionChange(this.multiSelection(ev), item.classList.contains("selected"))) {
            case "remove":
                item.classList.remove("selected");
                this.fireSelectionChanged();
                break;
            case "add":
                this.selectItem(item);
                break;
            case "replace": {
                const items = this.listElement.children;
                for (let i = 0; i < items.length; i++) {
                    if (items[i] !== item) {
                        items[i].classList.remove("selected");
                    }
                }
                this.selectItem(item);
                break;
            }
        }
    }

    private doubleClickItem(item: Element): void {
        this.selectItem(item);
        switch (ModelMaterialsModel.doubleClickTarget(this.colorButton.getColor(), this.controller.getTextureController().getTexture())) {
            case "color":
                JSModelMaterialsSelectorDialog.clickButtonOf(this.colorButton);
                break;
            case "texture":
                JSModelMaterialsSelectorDialog.clickButtonOf(this.textureComponent);
                break;
            case null:
                break;
        }
    }

    private static clickButtonOf(component: JSComponent): void {
        const button = component.findElement("button");
        if (button == null) {
            throw new TypeError("A choice component has a button");
        }
        button.click();
    }

    /** Shows the first selected material's look in the radio buttons, the colour and texture buttons and the slider (MMC:536-595). */
    private showSelection(): void {
        const selectedIndices = this.selectedIndices();
        if (selectedIndices.length > 0) {
            const index = selectedIndices[0];
            const material = ModelMaterialsModel.materialAt(this.chosen.materials, this.defaultMaterials, index);
            const display = ModelMaterialsModel.display(material, this.defaultMaterials[index]);
            this.radioButtonOf(display.choice).checked = true;
            for (const step of display.steps) {
                if (step.kind === "color") {
                    this.colorButton.setColor(step.color);
                } else {
                    this.controller.getTextureController().setTexture(step.texture);
                }
            }
            this.shininessSlider.value = String(display.shininess);
        }
        this.enableComponents();
    }

    // ---- the preview (MMC:597-662)

    private createPreviewPanel(): ModelPreviewComponent {
        const controller = this.controller;
        const previewPanel = this.requiredElement("preview-panel");
        const previewCanvas = this.findElement("#model-preview-canvas");
        if (!(previewCanvas instanceof HTMLCanvasElement)) {
            throw new IllegalStateError("A materials dialog has a canvas #model-preview-canvas");
        }

        previewCanvas.width = 250;
        previewCanvas.height = 250;

        const previewComponent = new ModelPreviewComponent(previewCanvas, true);
        ModelManager.getInstance().loadModel(ModelMaterialsModel.contentOf(controller.getModel()), false, {
            modelUpdated: (): void => {
                previewComponent.setModel(ModelMaterialsModel.contentOf(controller.getModel()), controller.getModelFlags(), controller.getModelRotation(),
                    controller.getModelWidth(), controller.getModelDepth(), controller.getModelHeight());
                previewComponent.setModelMaterials(ModelMaterialsModel.toMaterials(this.chosen.materials));
                previewComponent.setModelTransformations(controller.getModelTransformations());
                this.dataListeners.push((): void => previewComponent.setModelMaterials(ModelMaterialsModel.toMaterials(this.chosen.materials)));
            },
            modelError: (): void => {
                previewPanel.style.visibility = "hidden";
            }
        });

        const mousePressed = (ev: Event): void => {
            const pickedMaterial = previewComponent.getPickedMaterial();
            if (pickedMaterial != null) {
                for (const index of ModelMaterialsModel.pickedIndices(this.defaultMaterials, pickedMaterial.getName())) {
                    const multiSelection = this.multiSelection(ev);
                    switch (ModelMaterialsModel.selectionChange(multiSelection, this.selectedIndices().indexOf(index) >= 0)) {
                        case "remove":
                            this.removeSelectionInterval(index, index);
                            break;
                        case "add":
                            this.addSelectionInterval(index, index);
                            break;
                        case "replace":
                            this.clearSelection();
                            this.addSelectionInterval(index, index);
                            break;
                    }
                }
            }
        };
        if (OperatingSystem.isInternetExplorerOrLegacyEdge() && window.PointerEvent !== undefined) {
            // Multi touch support for IE and Edge
            previewComponent.getHTMLElement().addEventListener("pointerdown", mousePressed);
            previewComponent.getHTMLElement().addEventListener("mousedown", mousePressed);
        } else {
            previewComponent.getHTMLElement().addEventListener("touchstart", mousePressed);
            previewComponent.getHTMLElement().addEventListener("mousedown", mousePressed);
        }
        return previewComponent;
    }

    // ---- the choice of the look (MMC:665-770)

    /** Makes each selected material what <code>materialCreator</code> returns for it (MMC:677-688). */
    private modifySelectedMaterials(materialCreator: (material: HomeMaterial, index: number) => HomeMaterial): void {
        const selectedIndices = this.selectedIndices();
        for (const index of selectedIndices) {
            const material = ModelMaterialsModel.materialAt(this.chosen.materials, this.defaultMaterials, index);
            this.setMaterialAt(materialCreator(material, index), index);
        }
    }

    private colorChoiceChanged(): void {
        if (!this.colorRadioButton.disabled && this.colorRadioButton.checked) {
            this.modifySelectedMaterials((material: HomeMaterial, index: number): HomeMaterial =>
                ModelMaterialsModel.colored(material, this.defaultMaterials[index], this.colorButton.getColor()));
        }
    }

    private textureChoiceChanged(): void {
        if (!this.textureRadioButton.disabled && this.textureRadioButton.checked) {
            this.modifySelectedMaterials((material: HomeMaterial, index: number): HomeMaterial =>
                ModelMaterialsModel.textured(material, this.defaultMaterials[index], this.controller.getTextureController().getTexture()));
        }
    }

    private createColorButton(): ColorButton {
        // Listen to click events on radio buttons rather than change events
        // to avoid firing events when checked state is set internaly
        this.registerEventListener(this.defaultRadioButton, "click", (): void => {
            if (!this.defaultRadioButton.disabled && this.defaultRadioButton.checked) {
                this.modifySelectedMaterials(ModelMaterialsModel.unchanged);
            }
        });
        this.registerEventListener(this.invisibleRadioButton, "click", (): void => {
            if (!this.invisibleRadioButton.disabled && this.invisibleRadioButton.checked) {
                this.modifySelectedMaterials(ModelMaterialsModel.invisible);
            }
        });

        const colorButton = new ColorButton(this.getUserPreferences(), {
            colorChanged: (selectedColor: number | null): void => {
                if (selectedColor != null) {
                    this.colorRadioButton.checked = true;
                    this.colorChoiceChanged();
                }
            }
        });
        colorButton.setColorDialogTitle(this.getUserPreferences().getLocalizedString("ModelMaterialsComponent", "colorDialog.title"));
        this.registerEventListener(this.colorRadioButton, "click", (): void => {
            if (this.colorRadioButton.checked) {
                this.colorChoiceChanged();
            }
        });
        this.attachChildComponent("color-button", colorButton);
        return colorButton;
    }

    private createTextureComponent(): TextureChoiceComponent {
        const textureController = this.controller.getTextureController();
        const textureComponent = textureController.getView();
        if (!(textureComponent instanceof TextureChoiceComponent)) {
            throw new IllegalStateError("The view of a texture choice controller is a texture choice component");
        }
        this.registerEventListener(this.textureRadioButton, "click", (): void => {
            if (this.textureRadioButton.checked) {
                this.textureChoiceChanged();
            }
        });
        this.registerPropertyChangeListener(textureController, "TEXTURE", (ev: PropertyChangeEvent): void => {
            if (ev.getNewValue() != null) {
                if (!this.textureRadioButton.checked) {
                    this.textureRadioButton.checked = true;
                }
                this.textureChoiceChanged();
            }
        });
        this.attachChildComponent("texture-component", textureComponent);
        return textureComponent;
    }

    // ---- the shininess (MMC:772-795)

    private createShininessSlider(): HTMLInputElement {
        const shininessSlider = this.requiredInput("[name='shininess-slider']");

        const shininessList = this.findElement("#model-materials-shininess-list");
        if (shininessList == null) {
            throw new IllegalStateError("A materials dialog has a list #model-materials-shininess-list");
        }
        for (const tick of ModelMaterialsModel.SHININESS_TICKS) {
            shininessList.appendChild(Dom.element("option", { value: String(tick) }));
        }

        this.registerEventListener(shininessSlider, "input", (): void => {
            const shininess = shininessSlider.value;
            for (const index of this.selectedIndices()) {
                const material = ModelMaterialsModel.materialAt(this.chosen.materials, this.defaultMaterials, index);
                this.setMaterialAt(ModelMaterialsModel.shiny(material, shininess), index);
            }
        });
        return shininessSlider;
    }

    private enableComponents(): void {
        const disabled = !this.hasSelection();
        this.defaultRadioButton.disabled = disabled;
        this.invisibleRadioButton.disabled = disabled;
        this.textureRadioButton.disabled = disabled;
        this.textureComponent.setEnabled(!disabled);
        this.colorRadioButton.disabled = disabled;
        this.colorButton.setEnabled(!disabled);
        this.shininessSlider.disabled = disabled;
    }

    // ---- the selected materials blink in the preview (MMC:145-220)

    private startBlinking(): void {
        this.blinkTask = setTimeout((): void => this.toggleBlinkingState(), this.blinkDelay);
    }

    private stopBlinking(): void {
        clearTimeout(this.blinkTask);
    }

    private restartBlinking(): void {
        this.stopBlinking();
        this.blinkDelay = ModelMaterialsModel.BLINK_RESTART_DELAY;
        this.startBlinking();
    }

    private toggleBlinkingState(): void {
        if (this.size() > 1) {
            const step = ModelMaterialsModel.blinkStep(this.blinkDelay);
            this.blinkDelay = step.delay;
            const materials = step.shown
                ? ModelMaterialsModel.blinking(this.chosen.materials, this.defaultMaterials, this.selectedIndices())
                : this.chosen.materials;
            this.previewComponent.setModelMaterials(ModelMaterialsModel.toMaterials(materials));
        }
        this.blinkTask = setTimeout((): void => this.toggleBlinkingState(), this.blinkDelay);
    }

    /**
     * Releases the timer of the blink, the colour button and the texture component, with the listeners of the dialog (MMC:115-119).
     */
    public override dispose(): void {
        super.dispose();
        this.stopBlinking();
        this.colorButton.dispose();
        this.textureComponent.dispose();
    }
}

namespace JSModelMaterialsSelectorDialog {
    /** What the dialog applies when it is validated. */
    export interface Chosen {
        materials: ModelMaterialsModel.Slots | null;
    }
}
