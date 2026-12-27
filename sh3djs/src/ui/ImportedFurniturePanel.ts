/*
 * Converted from Sweet Home 3D JS 7.5.2's JSViewFactory.js (createImportedFurnitureWizardStepsView) on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * JSViewFactory.js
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
 * The steps of the wizard that imports a piece of furniture: its 3D model, its orientation, its attributes and its icon.
 * @author Emmanuel Puybaret
 */
class ImportedFurniturePanel extends JSComponent implements ImportedFurnitureWizardStepsView {
    private static readonly LIVE_PREVIEW_SIZE = 256;
    private static readonly UNTURNED = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    private static readonly DEFAULT_ICON_YAW = Math.PI / 8;
    private static readonly DEFAULT_ICON_PITCH = -Math.PI / 16;

    private readonly controller: ImportedFurnitureWizardController;
    private readonly form: FormControls;
    private readonly files: ModelFiles;
    private readonly liveCanvas: HTMLCanvasElement;
    private readonly livePreview: ModelPreviewComponent;
    private readonly turnButtons: ModelTurnButtons;
    private readonly stills: ModelStills;
    private readonly iconCanvas: HTMLCanvasElement;
    private iconPreview: ModelPreviewComponent | null = null;
    /** The model shown by the wizard. */
    private shown: ImportedFurniturePanel.Shown | null = null;
    /** The model of the piece the wizard made. */
    private keptModel: Content | null = null;
    /** Whether the category is typed only when the piece is added to the catalogue. */
    private readonly addToCatalog: HTMLInputElement | null;
    private stillsAreOld = false;
    private stillsTimer: number | null = null;

    /**
     * @param piece the piece of the catalogue to modify, or null for a new one
     * @param importHomePiece whether the piece is added to the home, and to the catalogue only if the user wants
     */
    public constructor(piece: CatalogPieceOfFurniture | null, importHomePiece: boolean, preferences: UserPreferences, controller: ImportedFurnitureWizardController) {
        super(preferences, Templates.named("imported-furniture-wizard-steps-template"));
        this.controller = controller;
        this.form = new FormControls(this, controller, "ImportedFurnitureWizardStepsPanel");
        if (!importHomePiece) {
            const homePieceOnly = this.findElements("[homePieceOnly]");
            for (let i = 0; i < homePieceOnly.length; i++) {
                Dom.parentOf(homePieceOnly[i]).removeChild(homePieceOnly[i]);
            }
        }
        this.getHTMLElement().classList.add("imported-furniture-wizard");
        this.files = new ModelFiles({
            read: (model): void => this.modelRead(model),
            failed: (error): void => this.showModelError(error),
            loaded: (): void => this.files.release(this.shownContent()),
        });
        this.liveCanvas = document.createElement("canvas");
        this.liveCanvas.width = ImportedFurniturePanel.LIVE_PREVIEW_SIZE;
        this.liveCanvas.height = ImportedFurniturePanel.LIVE_PREVIEW_SIZE;
        this.livePreview = new ModelPreviewComponent(this.liveCanvas, true, false);
        this.initModelStep(piece != null);
        this.turnButtons = new ModelTurnButtons(this, this.form, (axis, degrees): boolean => this.turnModel(axis, degrees), (): void => this.setRotation(ImportedFurniturePanel.UNTURNED));
        this.stills = new ModelStills(["frontView", "sideView", "topView"].map((view): HTMLImageElement => this.form.image("img[" + view + "]")));
        this.initRotationStep();
        this.addToCatalog = importHomePiece ? this.form.input("addToCatalog") : null;
        this.initAttributesStep();
        this.iconCanvas = this.form.canvas("canvas[iconPreview]");
        this.initIconStep();
        this.form.onChange("STEP", (): void => this.showStep());
        controller.afterViewClosed((): void => this.dispose());
        this.showStep();
        if (piece != null) {
            this.readPiece(piece);
        }
    }

    public getIcon(): Content {
        if (this.iconPreview == null) {
            throw new IllegalStateError("The icon is drawn once its step is shown");
        }
        this.keptModel = this.controller.getModel();
        this.writeIconView(this.iconPreview);
        // the icon has no background
        const background = this.iconCanvas.style.backgroundColor;
        this.iconCanvas.style.backgroundColor = "rgba(0, 0, 0, 0)";
        try {
            return ImportedFurniture.iconContent(this.iconPreview.getSnapshotNow());
        } finally {
            this.iconCanvas.style.backgroundColor = background;
        }
    }

    public dispose(): void {
        this.files.cancel();
        // the model of the piece made by the wizard stays
        this.files.release(this.keptModel);
        this.stopStillsTimer();
        this.turnButtons.dispose();
        this.form.dispose();
        super.dispose();
        ModelStills.release(this.livePreview);
        this.stills.dispose();
        if (this.iconPreview != null) {
            ModelStills.release(this.iconPreview);
        }
    }

    private initModelStep(modification: boolean): void {
        const button = this.form.find("button[modelChoiceButton]");
        const chooser = FormControls.asInput(this.form.find("input[modelFile]"), "The model's file");
        const slot = this.form.find("[modelStep] [previewSlot]");
        if (modification) {
            this.showChangeTexts();
        }
        this.registerEventListener(button, "click", (): void => chooser.click());
        this.registerEventListener(chooser, "input", (): void => {
            this.readFiles(chooser.files);
            // the same file can be chosen again
            chooser.value = "";
        });
        this.registerEventListener(slot, "dragover", (ev): void => ev.preventDefault());
        this.registerEventListener(slot, "drop", (ev): void => {
            ev.preventDefault();
            if (ev instanceof DragEvent && ev.dataTransfer != null) {
                this.readFiles(ev.dataTransfer.files);
            }
        });
        slot.appendChild(this.liveCanvas);
    }

    private showChangeTexts(): void {
        const label = this.form.find("[modelChoiceLabel]");
        Dom.clear(label);
        Dom.swingLabel(label, WizardImage.inOneLine(this.form.text("modelChangeLabel.text")));
        this.form.find("button[modelChoiceButton]").textContent = this.form.text("modelChangeButton.text");
    }

    private readFiles(files: FileList | null): void {
        if (files != null && files.length > 0) {
            this.setChoiceEnabled(false);
            this.files.read(files);
        }
    }

    private setChoiceEnabled(enabled: boolean): void {
        const button = this.form.find("button[modelChoiceButton]");
        if (enabled) {
            button.removeAttribute("disabled");
        } else {
            button.setAttribute("disabled", "");
        }
    }

    private showModelError(error: ImportedFurniture.ArchiveError): void {
        const message = this.form.find("[modelChoiceError]");
        Dom.clear(message);
        Dom.swingLabel(message, this.form.text(error === "format" ? "modelChoiceFormatError" : "modelChoiceErrorLabel.text"));
        message.hidden = false;
        this.shown = null;
        this.stills.forget();
        this.livePreview.stopRotationAnimation();
        this.livePreview.setModel(null);
        this.controller.setModel(null);
        this.setChoiceEnabled(true);
        this.files.release(null);
    }

    private initRotationStep(): void {
        const controller = this.controller;
        this.form.checkBox("backFaceShown", { property: "BACK_FACE_SHOWN", get: (): boolean => controller.isBackFaceShown(), set: (shown): void => controller.setBackFaceShown(shown === true) });
        const edges = this.form.checkBox("edgeColorMaterialHidden",
            { property: "EDGE_COLOR_MATERIAL_HIDDEN", get: (): boolean => controller.isEdgeColorMaterialHidden(), set: (hidden): void => controller.setEdgeColorMaterialHidden(hidden === true) });
        edges.disabled = true;
        this.form.onChange(["BACK_FACE_SHOWN", "EDGE_COLOR_MATERIAL_HIDDEN"], (): void => {
            if (this.shown != null) {
                this.livePreview.setModelFlags(this.modelFlags());
                this.scheduleStills();
            }
        });
        this.form.onChange("MODEL_ROTATION", (): void => {
            if (this.shown != null) {
                this.livePreview.setModelRotationAndSize(this.rotation(), controller.getWidth(), controller.getDepth(), controller.getHeight());
                this.scheduleStills();
            }
        });
    }

    private modelFlags(): number {
        return (this.controller.isBackFaceShown() ? PieceOfFurniture.SHOW_BACK_FACE : 0)
            | (this.controller.isEdgeColorMaterialHidden() ? PieceOfFurniture.HIDE_EDGE_COLOR_MATERIAL : 0);
    }

    private rotation(): number[][] {
        const rotation = this.controller.getModelRotation();
        return rotation == null ? ImportedFurniturePanel.UNTURNED : rotation;
    }

    private turnModel(axis: "X" | "Y", degrees: number): boolean {
        this.setRotation(ImportedFurniture.turn(this.rotation(), axis, degrees));
        return this.shown != null;
    }

    /** Turns the model, whose size follows. */
    private setRotation(rotation: number[][]): void {
        if (this.shown == null) {
            return;
        }
        const controller = this.controller;
        const size = ImportedFurniture.sizeAfterRotation(this.shown.model, this.rotation(), rotation, controller.getWidth(), controller.getHeight(), controller.getDepth());
        if (size != null) {
            controller.setWidth(size[0]);
            controller.setHeight(size[1]);
            controller.setDepth(size[2]);
        }
        controller.setModelRotation(rotation);
    }

    private initAttributesStep(): void {
        const controller = this.controller;
        const unit = this.preferences.getLengthUnit();
        this.form.trimmedTextField("pieceName", { property: "NAME", get: (): string | null => controller.getName(), set: (name): void => controller.setName(name) });
        this.form.trimmedTextField("creator", { property: "CREATOR", get: (): string | null => controller.getCreator(), set: (creator): void => controller.setCreator(creator) });
        this.initCategory();
        const lengths: [string, FormControls.Limits, FormControls.Field<number>][] = [
            ["width", { minimum: unit.getMinimumLength(), maximum: unit.getMaximumLength() }, { property: "WIDTH", get: (): number => controller.getWidth(), set: (width): void => controller.setWidth(width) }],
            ["depth", { minimum: unit.getMinimumLength(), maximum: unit.getMaximumLength() }, { property: "DEPTH", get: (): number => controller.getDepth(), set: (depth): void => controller.setDepth(depth) }],
            ["height", { minimum: unit.getMinimumLength(), maximum: unit.getMaximumLength() }, { property: "HEIGHT", get: (): number => controller.getHeight(), set: (height): void => controller.setHeight(height) }],
            ["elevation", { minimum: 0, maximum: unit.getMaximumElevation() }, { property: "ELEVATION", get: (): number => controller.getElevation(), set: (elevation): void => controller.setElevation(elevation) }],
        ];
        for (const [name, limits, field] of lengths) {
            this.form.unitLabel(name + "Label", name + "Label.text");
            const spinner = this.form.length(name, limits, { property: field.property, get: field.get, set: FormControls.filled(field.set) });
            this.form.onChange(field.property, (): void => {
                // a model may be smaller than what can be typed
                spinner.setMinimum(Math.min(limits.minimum, field.get()));
                spinner.setValue(field.get());
            });
        }
        this.form.checkBox("keepProportions", { property: "PROPORTIONAL", get: (): boolean => controller.isProportional(), set: (proportional): void => controller.setProportional(proportional === true) });
        const movable = this.form.checkBox("movable", { property: "MOVABLE", get: (): boolean => controller.isMovable(), set: (checked): void => controller.setMovable(checked === true) });
        this.form.checkBox("doorOrWindow", { property: "DOOR_OR_WINDOW", get: (): boolean => controller.isDoorOrWindow(), set: (checked): void => controller.setDoorOrWindow(checked === true) });
        this.form.checkBox("staircase", { property: "STAIRCASE_CUT_OUT_SHAPE", get: (): boolean => controller.getStaircaseCutOutShape() != null,
            set: (checked): void => controller.setStaircaseCutOutShape(checked === true ? PieceOfFurniture.DEFAULT_CUT_OUT_SHAPE : null) });
        const enableMovable = (): void => {
            movable.disabled = controller.isDoorOrWindow() || controller.getStaircaseCutOutShape() != null;
        };
        this.form.onChange(["DOOR_OR_WINDOW", "STAIRCASE_CUT_OUT_SHAPE"], enableMovable);
        enableMovable();
        this.form.colorButton("colorButton", "colorDialog.title", { property: "COLOR", get: (): number | null => controller.getColor(), set: (color): void => controller.setColor(color) });
        this.registerEventListener(this.form.button("clearColor"), "click", (): void => controller.setColor(null));
        this.form.onChange("COLOR", (): void => this.livePreview.setModelColor(controller.getColor()));
    }

    private initCategory(): void {
        const controller = this.controller;
        const input = this.form.input("category");
        const userCategory = this.form.text("userCategory");
        const names = this.catalog().getCategories().map((category): string | null => category.getName());
        const list = this.form.find("datalist");
        for (const name of names.indexOf(userCategory) === -1 ? names.concat([userCategory]) : names) {
            if (name != null) {
                const option = document.createElement("option");
                option.value = name;
                list.appendChild(option);
            }
        }
        this.registerEventListener(input, "input", (): void => this.setTypedCategory());
        this.form.onChange("CATEGORY", (): void => {
            const category = controller.getCategory();
            const name = category == null ? null : category.getName();
            const shown = name == null ? "" : name;
            if (input.value.trim() !== shown) {
                input.value = shown;
            }
        });
        const addToCatalog = this.addToCatalog;
        if (addToCatalog != null) {
            input.disabled = true;
            this.registerEventListener(addToCatalog, "change", (): void => {
                input.disabled = !addToCatalog.checked;
                if (!addToCatalog.checked) {
                    controller.setCategory(null);
                    return;
                }
                if (input.value.trim().length === 0) {
                    input.value = userCategory;
                }
                this.setTypedCategory();
            });
        }
    }

    private catalog(): FurnitureCatalog {
        const catalog = this.preferences.getFurnitureCatalog();
        return catalog == null ? new FurnitureCatalog() : catalog;
    }

    private setTypedCategory(): void {
        const name = this.form.input("category").value.trim();
        this.controller.setCategory(name.length === 0 ? null : ImportedFurniture.defaultCategory(this.catalog(), name));
    }

    private initIconStep(): void {
        const write = (): void => {
            if (this.iconPreview != null && this.controller.getStep() === ImportedFurnitureWizardController.Step.ICON) {
                this.writeIconView(this.iconPreview);
            }
        };
        // once the preview has changed its scale
        this.registerEventListener(this.iconCanvas, "wheel", (): void => {
            setTimeout(write);
        });
        this.registerEventListener([this.iconCanvas, window], "pointerup", write);
    }

    private writeIconView(preview: ModelPreviewComponent): void {
        this.controller.setIconYaw(preview.getViewYaw());
        this.controller.setIconPitch(preview.getViewPitch());
        this.controller.setIconScale(preview.getViewScale());
    }

    private showIcon(): void {
        const controller = this.controller;
        const preview = this.iconPreview == null ? new ModelPreviewComponent(this.iconCanvas, true, false) : this.iconPreview;
        this.iconPreview = preview;
        if (this.shown != null) {
            preview.setModelColor(controller.getColor());
            preview.setModel(this.shown.content, this.modelFlags(), this.rotation(), controller.getWidth(), controller.getDepth(), controller.getHeight());
            preview.setViewYaw(controller.getIconYaw());
            preview.setViewPitch(controller.getIconPitch());
            preview.setViewScale(controller.getIconScale());
        }
    }

    private shownContent(): URLContent | null {
        return this.shown == null ? null : this.shown.content;
    }

    private showModel(): void {
        const controller = this.controller;
        if (this.shown != null) {
            this.livePreview.setModelColor(controller.getColor());
            this.livePreview.setModel(this.shown.content, this.modelFlags(), this.rotation(), controller.getWidth(), controller.getDepth(), controller.getHeight(),
                (error): void => console.warn("Error loading model: " + String(error)));
            this.stills.forget();
            this.scheduleStills();
            if (controller.getStep() === ImportedFurnitureWizardController.Step.MODEL) {
                this.livePreview.startRotationAnimation();
            }
        }
    }

    /** Draws the front, side and top views again once the changes made together are done, when their step is shown. */
    private scheduleStills(): void {
        this.stillsAreOld = true;
        if (this.stillsTimer == null && this.controller.getStep() === ImportedFurnitureWizardController.Step.ROTATION) {
            this.stillsTimer = window.setTimeout((): void => {
                this.stillsTimer = null;
                const content = this.shownContent();
                if (this.stillsAreOld && content != null) {
                    this.stillsAreOld = false;
                    this.stills.draw({ model: content, flags: this.modelFlags(), rotation: this.rotation(),
                        width: this.controller.getWidth(), depth: this.controller.getDepth(), height: this.controller.getHeight() });
                }
            });
        }
    }

    private stopStillsTimer(): void {
        if (this.stillsTimer != null) {
            clearTimeout(this.stillsTimer);
        }
    }

    private showStep(): void {
        const Step = ImportedFurnitureWizardController.Step;
        const step = this.controller.getStep();
        if (step !== Step.MODEL) {
            this.livePreview.stopRotationAnimation();
        }
        const panels: [ImportedFurnitureWizardController.Step, string][] = [[Step.MODEL, "[modelStep]"], [Step.ROTATION, "[rotationStep]"],
            [Step.ATTRIBUTES, "[attributesStep]"], [Step.ICON, "[iconStep]"]];
        for (const [panelStep, panel] of panels) {
            this.form.find(panel).style.display = panelStep === step ? "block" : "none";
            if (panelStep === step && step !== Step.ICON) {
                this.showLivePreview(panel);
            }
        }
        if (step === Step.ROTATION) {
            this.scheduleStills();
        } else if (step === Step.ICON) {
            this.showIcon();
        }
    }

    /** Moves the preview of the model to the panel of a step: it turns by itself while the model is chosen. */
    private showLivePreview(panel: string): void {
        const slot = this.form.find(panel + " [previewSlot]");
        if (this.liveCanvas.parentNode !== slot) {
            slot.appendChild(this.liveCanvas);
        }
        this.livePreview.canvas3D.updateViewportSize();
        this.livePreview.canvas3D.repaint();
        if (this.controller.getStep() !== ImportedFurnitureWizardController.Step.MODEL) {
            this.livePreview.setViewYaw(ImportedFurniturePanel.DEFAULT_ICON_YAW);
            this.livePreview.setViewPitch(ImportedFurniturePanel.DEFAULT_ICON_PITCH);
        } else if (this.shown != null) {
            this.livePreview.startRotationAnimation();
        }
    }

    /** Shows the model just read, and gives the piece the values a new one has. */
    private modelRead(read: ModelFiles.ReadModel): void {
        const controller = this.controller;
        this.shown = { model: read.model, content: read.content };
        this.form.find("[modelChoiceError]").hidden = true;
        this.setChoiceEnabled(true);
        this.showChangeTexts();
        this.turnButtons.reset();
        const hasEdges = ImportedFurniture.hasEdgeColorMaterial(read.model);
        this.form.input("edgeColorMaterialHidden").disabled = !hasEdges;
        controller.setModelRotation(ImportedFurniturePanel.UNTURNED);
        controller.setBackFaceShown(false);
        controller.setEdgeColorMaterialHidden(hasEdges);
        controller.setName(read.name);
        controller.setCreator(null);
        if (this.addToCatalog == null) {
            controller.setCategory(ImportedFurniture.defaultCategory(this.catalog(), this.form.text("userCategory")));
        } else if (this.addToCatalog.checked) {
            this.setTypedCategory();
        }
        controller.setWidth(read.size[0]);
        controller.setDepth(read.size[2]);
        controller.setHeight(read.size[1]);
        controller.setElevation(0);
        controller.setDoorOrWindow(false);
        controller.setStaircaseCutOutShape(null);
        controller.setMovable(true);
        controller.setColor(null);
        controller.setIconYaw(ImportedFurniturePanel.DEFAULT_ICON_YAW);
        controller.setIconPitch(ImportedFurniturePanel.DEFAULT_ICON_PITCH);
        controller.setIconScale(1);
        controller.setProportional(true);
        controller.setModelSize(read.byteCount);
        controller.setModel(read.content);
        this.showModel();
    }

    private readPiece(piece: CatalogPieceOfFurniture): void {
        const content = piece.getModel();
        if (content instanceof URLContent) {
            this.files.load(content, (model): void => this.pieceRead(piece, content, model));
        }
    }

    /** Shows the model of the piece to modify, and its values. */
    private pieceRead(piece: CatalogPieceOfFurniture, content: URLContent, model: Node3D): void {
        const controller = this.controller;
        const modelSize = piece.getModelSize();
        this.shown = { model, content };
        this.form.input("edgeColorMaterialHidden").disabled = !ImportedFurniture.hasEdgeColorMaterial(model);
        controller.setModel(content);
        controller.setModelRotation(piece.getModelRotation());
        controller.setBackFaceShown((piece.getModelFlags() & PieceOfFurniture.SHOW_BACK_FACE) !== 0);
        controller.setEdgeColorMaterialHidden((piece.getModelFlags() & PieceOfFurniture.HIDE_EDGE_COLOR_MATERIAL) !== 0);
        controller.setName(piece.getName());
        controller.setCreator(piece.getCreator());
        controller.setCategory(piece.getCategory());
        controller.setWidth(piece.getWidth());
        controller.setDepth(piece.getDepth());
        controller.setHeight(piece.getHeight());
        controller.setElevation(piece.getElevation());
        controller.setMovable(piece.isMovable());
        controller.setDoorOrWindow(piece instanceof CatalogDoorOrWindow);
        controller.setStaircaseCutOutShape(piece.getStaircaseCutOutShape());
        controller.setColor(piece.getColor());
        controller.setIconYaw(piece.getIconYaw());
        controller.setIconPitch(piece.getIconPitch());
        controller.setIconScale(piece.getIconScale());
        controller.setProportional(piece.isProportional());
        controller.setModelSize(modelSize == null ? 0 : modelSize);
        this.showModel();
    }
}

namespace ImportedFurniturePanel {
    /** The model shown by the wizard and its content. */
    export interface Shown {
        readonly model: Node3D;
        readonly content: URLContent;
    }
}
