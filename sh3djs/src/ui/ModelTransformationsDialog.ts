/*
 * Converted from Sweet Home 3D JS 7.5.2's JSViewFactory.js (createHomeFurnitureView, displayModelTransformationsView) on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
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
 * The dialog that changes the shape of a deformable model (the doors of a cupboard, the limbs of a mannequin) in a 3D preview.
 * @author Louis Grignon
 */
class ModelTransformationsDialog extends JSDialog {
    private static readonly PREVIEW_SIZE = 350;

    private readonly preview: ModelPreviewComponent;
    private readonly form: FormControls;

    public constructor(preferences: UserPreferences, controller: HomeFurnitureController) {
        super(preferences, preferences.getLocalizedString("ModelTransformationsPanel", "modelTransformations.title"), Templates.named("model-transformations-dialog-template"), {
            size: "medium",
            applier: (): void => this.apply(controller),
            disposer: (): void => this.preview.dispose(),
        });
        this.getHTMLElement().classList.add("model-transformations-chooser-dialog");
        this.form = new FormControls(this, controller, "ModelTransformationsPanel");
        const canvas = this.form.canvas("#model-preview-canvas");
        canvas.width = ModelTransformationsDialog.PREVIEW_SIZE;
        canvas.height = ModelTransformationsDialog.PREVIEW_SIZE;
        this.preview = new ModelPreviewComponent(canvas, true, true);
        this.showModel(controller);
        this.registerEventListener(this.form.button("reset-transformations-button"), "click", (): void => this.preview.resetModelTransformations());
        this.initPresets(controller);
        this.initViewButton("view-from-front-button", 0, 0);
        this.initViewButton("view-from-side-button", Math.PI / 2, 0);
        this.initViewButton("view-from-top-button", 0, -Math.PI / 2);
    }

    private showModel(controller: HomeFurnitureController): void {
        const materials = controller.getModelMaterialsController();
        const model = materials.getModel();
        if (!(model instanceof URLContent)) {
            throw new IllegalArgumentError("Only a model with an address can be shown");
        }
        this.preview.setModel(model, materials.getModelFlags(), materials.getModelRotation(), materials.getModelWidth(), materials.getModelDepth(), materials.getModelHeight());
        this.preview.setModelMaterials(materials.getMaterials());
        this.preview.setModelTransformations(controller.getModelTransformations());
    }

    private initPresets(controller: HomeFurnitureController): void {
        const select = this.form.select("presetTransformations");
        const names = controller.getModelPresetTransformationsNames();
        if (names.length === 0) {
            FormControls.show(false, [this.form.element("presetTransformationsLabel"), select]);
            return;
        }
        select.appendChild(JSComponent.createOptionElement("-1", this.form.text("presetTransformationsComboBox.chooseTransformations.text")));
        names.forEach((name, index): void => {
            select.appendChild(JSComponent.createOptionElement(String(index), name));
        });
        this.registerEventListener(select, "change", (): void => {
            const index = Number(select.value);
            if (index >= 0) {
                this.preview.setPresetModelTransformations(controller.getModelPresetTransformations(index));
            }
        });
    }

    private initViewButton(name: string, yaw: number, pitch: number): void {
        this.registerEventListener(this.form.button(name), "click", (): void => {
            this.preview.setViewYaw(yaw);
            this.preview.setViewPitch(pitch);
        });
    }

    /** Gives the piece the new shape, at the place and with the size the shape has in the preview. */
    private apply(controller: HomeFurnitureController): void {
        const angle = Floats.unbox(controller.getAngle(), "the return value of \"HomeFurnitureController.getAngle()\"");
        const modelX = controller.getModelMirrored() === true ? -this.preview.getModelX() : this.preview.getModelX();
        const modelY = this.preview.getModelY();
        const transformations = this.preview.getModelTransformations();
        controller.setModelTransformations(transformations == null ? [] : transformations,
            Floats.unbox(controller.getX(), "the return value of \"HomeFurnitureController.getX()\"") + modelX * Math.cos(angle) - modelY * Math.sin(angle),
            Floats.unbox(controller.getY(), "the return value of \"HomeFurnitureController.getY()\"") + modelX * Math.sin(angle) + modelY * Math.cos(angle),
            Floats.unbox(controller.getElevation(), "the return value of \"HomeFurnitureController.getElevation()\"") + this.preview.getModelElevation()
                + Floats.unbox(controller.getHeight(), "the return value of \"HomeFurnitureController.getHeight()\"") / 2,
            this.preview.getModelWidth(), this.preview.getModelDepth(), this.preview.getModelHeight());
    }
}
