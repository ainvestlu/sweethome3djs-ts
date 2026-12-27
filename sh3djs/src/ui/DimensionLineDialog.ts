/*
 * Converted from Sweet Home 3D JS 7.5.2's JSViewFactory.js (createDimensionLineView) on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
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
 * The dialog of dimension lines: their ends, their orientation and how they look.
 * @author Renaud Pawlak
 */
class DimensionLineDialog extends JSDialog implements DialogView {
    private static readonly MAXIMUM_OFFSET = 10000;
    private static readonly FONT_SIZES: FormControls.Limits = { minimum: 5, maximum: 999 };
    private static readonly ORIENTATIONS: readonly FormControls.Choice<DimensionLineController.DimensionLineOrientation>[] = [
        { value: "PLAN", chosen: DimensionLineController.DimensionLineOrientation.PLAN },
        { value: "ELEVATION", chosen: DimensionLineController.DimensionLineOrientation.ELEVATION }];
    /** The pitch of an upright line, the float its controller keeps. */
    private static readonly UPRIGHT = Math.fround(-Math.PI / 2);
    private static readonly PITCHES: readonly FormControls.Choice<number>[] = [{ value: "0", chosen: 0 }, { value: "90", chosen: DimensionLineDialog.UPRIGHT }];

    private readonly controller: DimensionLineController;
    private readonly form: FormControls;

    /** @param modification whether existing dimension lines are modified, or a new one made */
    public constructor(modification: boolean, preferences: UserPreferences, controller: DimensionLineController) {
        super(preferences, modification ? "@{DimensionLinePanel.dimensionLineModification.title}" : "@{DimensionLinePanel.dimensionLineCreation.title}",
            Templates.named("dimension-line-dialog-template"), {
                size: "small",
                applier: (): void => modification ? controller.modifyDimensionLines() : controller.createDimensionLine(),
                disposer: (): void => this.form.dispose(),
            });
        this.controller = controller;
        this.form = new FormControls(this, controller, "DimensionLinePanel");
        const ends = this.initEnds();
        this.initLook();
        this.initOrientation(ends);
    }

    private initEnds(): DimensionLineDialog.Ends {
        const controller = this.controller;
        const unit = this.preferences.getLengthUnit();
        const maximumLength = unit.getMaximumLength();
        const everywhere = { minimum: -maximumLength, maximum: maximumLength };
        this.form.unitLabel("x-start-label", "xLabel.text");
        this.form.length("x-start-input", everywhere, { property: "X_START", get: (): number | null => controller.getXStart(), set: (x): void => controller.setXStart(x) });
        this.form.unitLabel("y-start-label", "yLabel.text");
        this.form.length("y-start-input", everywhere, { property: "Y_START", get: (): number | null => controller.getYStart(), set: (y): void => controller.setYStart(y) });
        this.form.unitLabel("elevation-start-label", "elevationLabel.text");
        const elevationStart = this.form.length("elevation-start-input", { minimum: 0, maximum: maximumLength },
            { property: "ELEVATION_START", get: (): number | null => controller.getElevationStart(), set: (elevation): void => controller.setElevationStart(elevation) });
        this.form.unitLabel("x-end-label", "xLabel.text");
        const xEnd = this.form.length("x-end-input", everywhere, { property: "X_END", get: (): number | null => controller.getXEnd(), set: (x): void => controller.setXEnd(x) });
        this.form.unitLabel("y-end-label", "yLabel.text");
        const yEnd = this.form.length("y-end-input", everywhere, { property: "Y_END", get: (): number | null => controller.getYEnd(), set: (y): void => controller.setYEnd(y) });
        this.form.unitLabel("distance-to-end-point-label", "distanceToEndPointLabel.text");
        this.form.length("distance-to-end-point-input", { minimum: unit.getMinimumLength(), maximum: 2 * maximumLength * Math.sqrt(2) },
            { property: "DISTANCE_TO_END_POINT", get: (): number | null => controller.getDistanceToEndPoint(), set: (distance): void => controller.setDistanceToEndPoint(distance) });
        return { elevationStart, xEnd, yEnd };
    }

    private initLook(): void {
        const controller = this.controller;
        this.form.unitLabel("offset-label", "offsetLabel.text");
        this.form.length("offset-input", { minimum: -DimensionLineDialog.MAXIMUM_OFFSET, maximum: DimensionLineDialog.MAXIMUM_OFFSET },
            { property: "OFFSET", get: (): number | null => controller.getOffset(), set: (offset): void => controller.setOffset(offset) });
        this.form.unitLabel("length-font-size-label", "lengthFontSizeLabel.text");
        this.form.length("length-font-size-input", DimensionLineDialog.FONT_SIZES,
            { property: "LENGTH_FONT_SIZE", get: (): number | null => controller.getLengthFontSize(), set: (size): void => controller.setLengthFontSize(size) });
        this.form.colorButton("color-button", "colorDialog.title", { property: "COLOR", get: (): number | null => controller.getColor(), set: (color): void => controller.setColor(color) });
    }

    private initOrientation(ends: DimensionLineDialog.Ends): void {
        const controller = this.controller;
        const orientations = this.form.radioButtons("orientation-choice", DimensionLineDialog.ORIENTATIONS, { property: "ORIENTATION",
            get: (): DimensionLineController.DimensionLineOrientation | null => controller.getOrientation(), set: (orientation): void => controller.setOrientation(orientation) });
        this.form.checkBox("visible-in-3D-checkbox", { property: "VISIBLE_IN_3D", get: (): boolean | null => controller.isVisibleIn3D(), set: (visible): void => controller.setVisibleIn3D(visible) });
        const pitches = this.form.radioButtons("label-pitch-radio", DimensionLineDialog.PITCHES, {
            property: ["PITCH", "ORIENTATION"],
            get: (): number | undefined => {
                const pitch = controller.getPitch();
                // a vertical line has a pitch of its own
                if (pitch == null || controller.getOrientation() === DimensionLineController.DimensionLineOrientation.ELEVATION) {
                    return undefined;
                }
                return pitch === -DimensionLineDialog.UPRIGHT ? DimensionLineDialog.UPRIGHT : pitch;
            },
            set: (pitch): void => controller.setPitch(pitch),
        });
        const enable = (): void => {
            const inPlan = controller.getOrientation() === DimensionLineController.DimensionLineOrientation.PLAN;
            const visibleIn3D = controller.isVisibleIn3D() === true;
            for (const button of orientations) {
                button.disabled = !controller.isEditableDistance();
            }
            for (const button of pitches) {
                button.disabled = !(visibleIn3D && inPlan);
            }
            ends.elevationStart.setEnabled(visibleIn3D || controller.getOrientation() === DimensionLineController.DimensionLineOrientation.ELEVATION);
            ends.xEnd.setEnabled(inPlan);
            ends.yEnd.setEnabled(inPlan);
        };
        enable();
        this.form.onChange(["ORIENTATION", "EDITABLE_DISTANCE", "VISIBLE_IN_3D"], enable);
    }
}

namespace DimensionLineDialog {
    /** The fields an orientation makes useless. */
    export interface Ends {
        readonly elevationStart: JSSpinner;
        readonly xEnd: JSSpinner;
        readonly yEnd: JSSpinner;
    }
}
