/*
 * Converted from Sweet Home 3D JS 7.5.2's JSViewFactory.js (createObserverCameraView) on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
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
 * The dialog of the virtual visitor: where they stand and what they look at.
 * @author Renaud Pawlak
 */
class ObserverCameraDialog extends JSDialog implements DialogView {
    private static readonly MAXIMUM_LENGTH = 5E5;

    public constructor(preferences: UserPreferences, controller: ObserverCameraController) {
        super(preferences, "@{ObserverCameraPanel.observerCamera.title}", Templates.named("observer-camera-dialog-template"), { applier: (): void => controller.modifyObserverCamera() });
        const form = new FormControls(this, controller, "ObserverCameraPanel");
        ObserverCameraDialog.initLocationPanel(form, controller, preferences);
        ObserverCameraDialog.initAnglesPanel(form, controller);
        const adjustElevation = form.checkBox("adjust-observer-camera-elevation-checkbox", { property: "OBSERVER_CAMERA_ELEVATION_ADJUSTED",
            get: (): boolean => controller.isElevationAdjusted(), set: (adjusted): void => controller.setElevationAdjusted(adjusted === true) });
        FormControls.show(controller.isObserverCameraElevationAdjustedEditable(), [adjustElevation.parentElement]);
    }

    private static initLocationPanel(form: FormControls, controller: ObserverCameraController, preferences: UserPreferences): void {
        const everywhere = { minimum: -ObserverCameraDialog.MAXIMUM_LENGTH, maximum: ObserverCameraDialog.MAXIMUM_LENGTH };
        form.unitLabel("x-label", "xLabel.text", "HomeFurniturePanel");
        form.length("x-input", everywhere, { property: "X", get: (): number => controller.getX(), set: FormControls.filled((x): void => controller.setX(x)) });
        form.unitLabel("y-label", "yLabel.text", "HomeFurniturePanel");
        form.length("y-input", everywhere, { property: "Y", get: (): number => controller.getY(), set: FormControls.filled((y): void => controller.setY(y)) });
        form.unitLabel("elevation-label", "elevationLabel.text");
        form.length("elevation-input", { minimum: controller.getMinimumElevation(), maximum: preferences.getLengthUnit().getMaximumElevation() },
            { property: "ELEVATION", get: (): number => controller.getElevation(), set: FormControls.filled((elevation): void => controller.setElevation(elevation)) });
    }

    private static initAnglesPanel(form: FormControls, controller: ObserverCameraController): void {
        const format = new DecimalFormat("0.#");
        form.spinner("yaw-input", { format, minimum: -10000, maximum: 10000, stepSize: 5 },
            { property: "YAW", get: (): number => Angles.toDegrees(controller.getYaw()), set: FormControls.filled((yaw): void => controller.setYaw(Angles.toRadians(yaw))) });
        form.spinner("pitch-input", { format, minimum: -90, maximum: 90, stepSize: 5 },
            { property: "PITCH", get: (): number => Angles.toDegrees(controller.getPitch()), set: FormControls.filled((pitch): void => controller.setPitch(Angles.toRadians(pitch))) });
        form.spinner("field-of-view-input", { format, minimum: 2, maximum: 120, stepSize: 1 },
            { property: "FIELD_OF_VIEW", get: (): number => Angles.toDegrees(controller.getFieldOfView()), set: FormControls.filled((angle): void => controller.setFieldOfView(Angles.toRadians(angle))) });
    }
}
