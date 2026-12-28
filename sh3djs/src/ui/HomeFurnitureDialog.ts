/*
 * Converted from Sweet Home 3D JS 7.5.2's JSViewFactory.js (createHomeFurnitureView) on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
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
 * The dialog of the selected furniture: its name and price, its place, its angles, its paint and its size.
 * @author Louis Grignon
 * @author Renaud Pawlak
 */
class HomeFurnitureDialog extends JSDialog implements DialogView {
    private static readonly HIGHEST_PRICE = 1000000000;
    private static readonly PAINTS: readonly FormControls.Choice<HomeFurnitureController.FurniturePaint>[] = [
        { value: "default", chosen: HomeFurnitureController.FurniturePaint.DEFAULT },
        { value: "color", chosen: HomeFurnitureController.FurniturePaint.COLORED },
        { value: "texture", chosen: HomeFurnitureController.FurniturePaint.TEXTURED },
        { value: "MODEL_MATERIALS", chosen: HomeFurnitureController.FurniturePaint.MODEL_MATERIALS }];
    private static readonly SHININESSES: readonly FormControls.Choice<HomeFurnitureController.FurnitureShininess>[] = [
        { value: "DEFAULT", chosen: HomeFurnitureController.FurnitureShininess.DEFAULT },
        { value: "MATT", chosen: HomeFurnitureController.FurnitureShininess.MATT },
        { value: "SHINY", chosen: HomeFurnitureController.FurnitureShininess.SHINY }];
    private static readonly AXES: readonly FormControls.Choice<HomeFurnitureController.FurnitureHorizontalAxis>[] = [
        { value: "ROLL", chosen: HomeFurnitureController.FurnitureHorizontalAxis.ROLL },
        { value: "PITCH", chosen: HomeFurnitureController.FurnitureHorizontalAxis.PITCH }];

    private readonly form: FormControls;
    private readonly controller: HomeFurnitureController;

    public constructor(preferences: UserPreferences, controller: HomeFurnitureController) {
        super(preferences, "@{HomeFurniturePanel.homeFurniture.title}", Templates.named("home-furniture-dialog-template"), {
            applier: (): void => controller.modifyFurniture(),
            disposer: (): void => this.form.dispose(),
        });
        this.controller = controller;
        this.form = new FormControls(this, controller, "HomeFurniturePanel");
        this.initNames();
        this.initPrice();
        this.initLocation();
        this.initPaint();
        this.initAngles();
        this.initSize();
        this.initModelTransformations();
        this.initShininess();
        if (controller.isPropertyEditable("VISIBLE")) {
            this.form.checkBox("visible-checkbox", { property: "VISIBLE", get: (): boolean | null => controller.getVisible(), set: (visible): void => controller.setVisible(visible) });
        }
    }

    private initNames(): void {
        const controller = this.controller;
        this.form.element("name-and-price-title").textContent = this.form.text(controller.isPropertyEditable("PRICE") ? "nameAndPricePanel.title" : "namePanel.title");
        const name = this.form.textField("name-input", { property: "NAME", get: (): string | null => controller.getName(), set: (typed): void => controller.setName(typed) });
        this.showEditable("NAME", [this.form.element("name-label"), name]);
        const nameVisible = this.form.checkBox("name-visible-checkbox",
            { property: "NAME_VISIBLE", get: (): boolean | null => controller.getNameVisible(), set: (visible): void => controller.setNameVisible(visible) });
        this.showEditable("NAME_VISIBLE", [Dom.parentOf(nameVisible)]);
        const description = this.form.textField("description-input",
            { property: "DESCRIPTION", get: (): string | null => controller.getDescription(), set: (typed): void => controller.setDescription(typed) });
        const label = this.form.element("description-label");
        this.showEditable("DESCRIPTION", [label, description, Dom.parentOf(label), Dom.parentOf(description)]);
    }

    private initPrice(): void {
        const controller = this.controller;
        // made here: the page loads where there is no BigInt (tests/unit/core/runtime-floor.test.mjs)
        const hundred = new BigDecimal("100");
        this.form.spinner("price-input", { minimum: 0, maximum: HomeFurnitureDialog.HIGHEST_PRICE }, { property: "PRICE",
            get: (): number | null => {
                const price = controller.getPrice();
                return price == null ? null : price.doubleValue();
            },
            set: (price): void => controller.setPrice(price == null ? null : new BigDecimal(String(price))) });
        this.form.spinner("value-added-tax-percentage-input", { minimum: 0, maximum: 100, stepSize: 0.5 }, { property: "VALUE_ADDED_TAX_PERCENTAGE",
            get: (): number | null => {
                const percentage = controller.getValueAddedTaxPercentage();
                return percentage == null ? null : percentage.multiply(hundred).doubleValue();
            },
            set: (percentage): void => controller.setValueAddedTaxPercentage(percentage == null ? null : new BigDecimal(String(percentage)).divide(hundred)) });
        const label = this.form.element("price-label");
        const price = this.form.element("price-input");
        for (const element of [label, price, Dom.parentOf(label), Dom.parentOf(price)]) {
            element.style.display = controller.isPropertyEditable("PRICE") ? "inline-block" : "none";
        }
        const percentage = this.form.element("value-added-tax-percentage-input");
        for (const element of [FormControls.before(percentage), percentage]) {
            element.style.display = controller.isPropertyEditable("VALUE_ADDED_TAX_PERCENTAGE") ? "inline-block" : "none";
        }
    }

    private initLocation(): void {
        const controller = this.controller;
        const unit = this.preferences.getLengthUnit();
        const anywhere = { minimum: -unit.getMaximumLength(), maximum: unit.getMaximumLength() };
        this.length("x", "X", anywhere, { property: "X", get: (): number | null => controller.getX(), set: (x): void => controller.setX(x) });
        this.length("y", "Y", anywhere, { property: "Y", get: (): number | null => controller.getY(), set: (y): void => controller.setY(y) });
        // What is on the ground beside a building on its stands is lower than their level (ShellStands.ts)
        this.length("elevation", "ELEVATION", { minimum: Math.min(0, controller.getElevation() || 0), maximum: unit.getMaximumElevation() },
            { property: "ELEVATION", get: (): number | null => controller.getElevation(), set: (elevation): void => controller.setElevation(elevation) });
        const mirrored = this.form.checkBox("mirrored-model-checkbox",
            { property: "MODEL_MIRRORED", get: (): boolean | null => controller.getModelMirrored(), set: (chosen): void => controller.setModelMirrored(chosen) });
        this.showEditable("MODEL_MIRRORED", [Dom.parentOf(mirrored)]);
        const basePlanItem = this.form.checkBox("base-plan-item-checkbox",
            { property: "BASE_PLAN_ITEM", get: (): boolean | null => controller.getBasePlanItem(), set: (chosen): void => controller.setBasePlanItem(chosen) });
        this.showEditable("BASE_PLAN_ITEM", [Dom.parentOf(basePlanItem)]);
    }

    private initPaint(): void {
        const controller = this.controller;
        this.form.colorButton("color-button", "colorDialog.title", { property: "COLOR", get: (): number | null => controller.getColor(), set: (color): void => {
            controller.setPaint(HomeFurnitureController.FurniturePaint.COLORED);
            controller.setColor(color);
        } });
        this.form.child("texture-component", controller.getTextureController().getView(), TextureChoiceComponent);
        const materialsController = controller.getModelMaterialsController();
        const materials = this.form.child("material-component", materialsController.getView(), ModelMaterialsComponent);
        const paints = this.form.radioButtons("paint-checkbox", HomeFurnitureDialog.PAINTS,
            { property: "PAINT", get: (): HomeFurnitureController.FurniturePaint | null => controller.getPaint(), set: (paint): void => controller.setPaint(paint) });
        // the materials of one model only can be changed
        const uniqueModel = materialsController.getModel() != null;
        paints[paints.length - 1].disabled = !uniqueModel;
        materials.setEnabled(uniqueModel);
        this.showPanel("paint-panel", controller.isPropertyEditable("PAINT") && controller.isTexturable());
    }

    private initAngles(): void {
        const controller = this.controller;
        const Axis = HomeFurnitureController.FurnitureHorizontalAxis;
        this.angle("angle-input", { property: "ANGLE", get: (): number | null => controller.getAngle(), set: (angle): void => controller.setAngle(angle) });
        this.angle("roll-input", { property: "ROLL", get: (): number | null => controller.getRoll(), set: (roll): void => {
            controller.setRoll(roll);
            if (roll != null) {
                controller.setHorizontalAxis(Axis.ROLL);
            }
        } });
        this.angle("pitch-input", { property: "PITCH", get: (): number | null => controller.getPitch(), set: (pitch): void => {
            controller.setPitch(pitch);
            if (pitch != null) {
                controller.setHorizontalAxis(Axis.PITCH);
            }
        } });
        const [rollButton, pitchButton] = this.form.radioButtons("horizontal-rotation-radio", HomeFurnitureDialog.AXES, { property: "HORIZONTAL_AXIS",
            get: (): HomeFurnitureController.FurnitureHorizontalAxis | null => controller.getHorizontalAxis(), set: (axis): void => controller.setHorizontalAxis(axis) });
        const image = this.form.element("furniture-orientation-image");
        const picture = document.createElement("img");
        picture.src = ZIPTools.getScriptFolder() + "resources/furnitureOrientation.png";
        image.appendChild(picture);

        const label = this.form.element("angle-label");
        const angle = Dom.parentOf(this.form.element("angle-input"));
        FormControls.show(controller.isPropertyEditable("ANGLE_IN_DEGREES") || controller.isPropertyEditable("ANGLE"), [label, angle]);
        this.showEditable("ROLL", [Dom.parentOf(rollButton), Dom.parentOf(this.form.element("roll-input"))]);
        this.showEditable("PITCH", [Dom.parentOf(pitchButton), Dom.parentOf(this.form.element("pitch-input"))]);
        const tilted = controller.isPropertyEditable("ROLL") && controller.isPropertyEditable("PITCH");
        FormControls.show(tilted, [this.form.element("horizontal-rotation-label"), this.form.element("vertical-rotation-label")]);
        FormControls.show(tilted && controller.isTexturable(), [image]);
        if (!tilted) {
            // the only angle left goes under the elevation
            FormControls.show(false, [this.form.find(".orientation-column")]);
            Dom.parentOf(this.form.element("elevation-input")).insertAdjacentElement("afterend", label);
            label.insertAdjacentElement("afterend", angle);
        }
    }

    private initSize(): void {
        const controller = this.controller;
        const unit = this.preferences.getLengthUnit();
        const limits = { minimum: unit.getMinimumLength(), maximum: unit.getMaximumLength() };
        const sizes = [
            this.length("width", "WIDTH", limits, { property: "WIDTH", get: (): number | null => controller.getWidth(), set: (width): void => controller.setWidth(width) }),
            this.length("depth", "DEPTH", limits, { property: "DEPTH", get: (): number | null => controller.getDepth(), set: (depth): void => controller.setDepth(depth) }),
            this.length("height", "HEIGHT", limits, { property: "HEIGHT", get: (): number | null => controller.getHeight(), set: (height): void => controller.setHeight(height) })];
        const proportional = this.form.checkBox("keep-proportions-checkbox",
            { property: "PROPORTIONAL", get: (): boolean => controller.isProportional(), set: (chosen): void => controller.setProportional(chosen === true) });
        this.showEditable("PROPORTIONAL", [Dom.parentOf(proportional)]);
        const enable = (): void => {
            for (const size of sizes) {
                size.setEnabled(controller.isResizable());
            }
            proportional.disabled = !controller.isResizable() || !controller.isDeformable();
        };
        enable();
        this.form.onChange(["RESIZABLE", "DEFORMABLE"], enable);
    }

    /** Offers to change the shape of the model once it's read, if it can be. */
    private initModelTransformations(): void {
        const controller = this.controller;
        const button = this.form.button("model-transformations-button");
        Dom.parentOf(button).style.display = "none";
        const model = controller.getModelMaterialsController().getModel();
        if (!controller.isPropertyEditable("MODEL_TRANSFORMATIONS") || !(model instanceof URLContent)) {
            return;
        }
        this.registerEventListener(button, "click", (): void => new ModelTransformationsDialog(this.preferences, controller).displayView());
        const modelManager = ModelManager.getInstance();
        modelManager.loadModel(model, { modelUpdated: (root): void => {
            if (modelManager.containsDeformableNode(root)) {
                button.textContent = this.form.text(modelManager.containsNode(root, ModelManager.MANNEQUIN_ABDOMEN_PREFIX) ? "mannequinTransformationsButton.text" : "modelTransformationsButton.text");
                Dom.parentOf(button).style.display = "block";
            }
        } });
    }

    private initShininess(): void {
        const controller = this.controller;
        const editable = controller.isPropertyEditable("SHININESS");
        this.showPanel("shininess-panel", editable && controller.isTexturable());
        if (!editable) {
            return;
        }
        // each material has its own shininess
        const ownShininess = (): boolean => controller.getPaint() === HomeFurnitureController.FurniturePaint.MODEL_MATERIALS;
        const buttons = this.form.radioButtons("shininess-radio", HomeFurnitureDialog.SHININESSES, { property: ["SHININESS", "PAINT"],
            get: (): HomeFurnitureController.FurnitureShininess | null => ownShininess() ? null : controller.getShininess(), set: (shininess): void => controller.setShininess(shininess) });
        const enable = (): void => {
            for (const button of buttons) {
                button.disabled = ownShininess();
            }
        };
        enable();
        this.form.onChange("PAINT", enable);
    }

    private length(name: string, property: HomeFurnitureController.Property, limits: FormControls.Limits, field: FormControls.Field<number | null>): JSSpinner {
        this.form.unitLabel(name + "-label", name + "Label.text");
        const spinner = this.form.length(name + "-input", limits, field);
        this.showEditable(property, [this.form.element(name + "-label"), Dom.parentOf(this.form.element(name + "-input"))]);
        return spinner;
    }

    /** Makes the spinner in degrees of an angle in radians. */
    private angle(name: string, field: FormControls.Field<number | null>): void {
        this.form.spinner(name, { format: new DecimalFormat("0.#"), minimum: 0, maximum: 360 }, { property: field.property,
            get: (): number | null => {
                const radians = field.get();
                return radians == null ? null : Angles.toDegrees(radians);
            },
            set: (degrees): void => field.set(degrees == null ? null : Angles.toRadians(degrees)) });
    }

    private showEditable(property: HomeFurnitureController.Property, elements: HTMLElement[]): void {
        FormControls.show(this.controller.isPropertyEditable(property), elements);
    }

    private showPanel(name: string, shown: boolean): void {
        const panel = this.form.element(name);
        for (const element of [panel, FormControls.before(panel)]) {
            element.style.display = shown ? "" : "none";
        }
    }
}
