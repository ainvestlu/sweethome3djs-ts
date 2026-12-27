/*
 * Converted from Sweet Home 3D JS 7.5.2's JSViewFactory.js (createBaseboardChoiceView) on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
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
 * The panel of a baseboard, in the dialogs of walls and rooms: whether there is one, its paint and its size.
 * @author Louis Grignon
 * @author Renaud Pawlak
 */
class BaseboardChoiceComponent extends JSComponent implements View {
    private static readonly MAXIMUM_THICKNESS = 2;
    private static readonly PAINTS: readonly FormControls.Choice<BaseboardChoiceController.BaseboardPaint>[] = [
        { value: "sameColorAsWall", chosen: BaseboardChoiceController.BaseboardPaint.DEFAULT },
        { value: "COLORED", chosen: BaseboardChoiceController.BaseboardPaint.COLORED },
        { value: "TEXTURED", chosen: BaseboardChoiceController.BaseboardPaint.TEXTURED }];

    private readonly form: FormControls;

    public constructor(preferences: UserPreferences, controller: BaseboardChoiceController) {
        super(preferences, Templates.named("baseboard-choice-template"));
        this.form = new FormControls(this, controller, "BaseboardChoiceComponent");
        this.getHTMLElement().setAttribute("data-name", "baseboard-panel");
        this.getHTMLElement().classList.add("label-input-grid");

        this.form.checkBox("baseboard-visible-checkbox", { property: "VISIBLE", get: (): boolean | null => controller.getVisible(), set: (visible): void => controller.setVisible(visible) });
        const colorButton = this.form.colorButton("baseboard-color-button", "colorDialog.title", { property: "COLOR", get: (): number | null => controller.getColor(), set: (color): void => {
            controller.setPaint(BaseboardChoiceController.BaseboardPaint.COLORED);
            controller.setColor(color);
        } });
        const textureComponent = this.form.child("baseboard-texture-component", controller.getTextureController().getView(), TextureChoiceComponent);
        const radioButtons = this.form.radioButtons("baseboard-color-and-texture-choice", BaseboardChoiceComponent.PAINTS,
            { property: "PAINT", get: (): BaseboardChoiceController.BaseboardPaint | null => controller.getPaint(), set: (paint): void => controller.setPaint(paint) });
        const sizes = this.initSizes(controller);

        const enable = (): void => {
            // the baseboards of a selection where only some are visible (null) can be changed too
            const enabled = controller.getVisible() !== false;
            for (const button of radioButtons) {
                button.disabled = !enabled;
            }
            for (const part of [colorButton, textureComponent, sizes.height, sizes.thickness]) {
                part.setEnabled(enabled);
            }
        };
        enable();
        this.form.onChange("VISIBLE", enable);
    }

    private initSizes(controller: BaseboardChoiceController): { height: JSSpinner; thickness: JSSpinner } {
        const unit = this.preferences.getLengthUnit();
        const highest = (): number => {
            const maxHeight = controller.getMaxHeight();
            // a wall that starts at the floor has no height there
            return maxHeight == null ? unit.getMaximumLength() / 10 : Math.max(unit.getMinimumLength(), maxHeight);
        };
        this.form.unitLabel("height-label", "heightLabel.text");
        const height = this.form.length("height-input", { minimum: unit.getMinimumLength(), maximum: highest() },
            { property: "HEIGHT", get: (): number | null => controller.getHeight(), set: (value): void => controller.setHeight(value) });
        this.form.onChange("MAX_HEIGHT", (): void => height.setMaximum(highest()));
        this.form.unitLabel("thickness-label", "thicknessLabel.text");
        const thickness = this.form.length("thickness-input", { minimum: unit.getMinimumLength(), maximum: BaseboardChoiceComponent.MAXIMUM_THICKNESS },
            { property: "THICKNESS", get: (): number | null => controller.getThickness(), set: (value): void => controller.setThickness(value) });
        return { height, thickness };
    }

    public override dispose(): void {
        this.form.dispose();
        super.dispose();
    }
}
