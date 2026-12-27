/*
 * Converted from Sweet Home 3D JS 7.5.2's JSViewFactory.js (createCompassView) on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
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
 * The dialog of the compass: its place and size in the plan, and where the home is on earth.
 * @author Renaud Pawlak
 */
class CompassDialog extends JSDialog implements DialogView {
    private readonly form: FormControls;
    private readonly controller: CompassController;

    public constructor(preferences: UserPreferences, controller: CompassController) {
        super(preferences, "@{CompassPanel.compass.title}", Templates.named("compass-dialog-template"), {
            size: "medium",
            applier: (): void => controller.modifyCompass(),
        });
        this.controller = controller;
        this.form = new FormControls(this, controller, "CompassPanel");
        this.initRosePanel();
        this.initGeographicLocationPanel();
    }

    private initRosePanel(): void {
        const controller = this.controller;
        const unit = this.preferences.getLengthUnit();
        const maximumLength = unit.getMaximumLength();
        const everywhere = { minimum: -maximumLength, maximum: maximumLength };
        this.form.unitLabel("x-label", "xLabel.text");
        this.form.length("x-input", everywhere, { property: "X", get: (): number => controller.getX(), set: FormControls.filled((x): void => controller.setX(x)) });
        this.form.unitLabel("y-label", "yLabel.text");
        this.form.length("y-input", everywhere, { property: "Y", get: (): number => controller.getY(), set: FormControls.filled((y): void => controller.setY(y)) });
        this.form.unitLabel("diameter-label", "diameterLabel.text");
        this.form.length("diameter-input", { minimum: unit.getMinimumLength(), maximum: maximumLength / 10 },
            { property: "DIAMETER", get: (): number => controller.getDiameter(), set: FormControls.filled((diameter): void => controller.setDiameter(diameter)) });
        this.form.checkBox("visible-checkbox", { property: "VISIBLE", get: (): boolean => controller.isVisible(), set: (visible): void => controller.setVisible(visible === true) });
    }

    private initGeographicLocationPanel(): void {
        const controller = this.controller;
        this.form.spinner("latitude-input", { format: new DecimalFormat("N ##0.000;S ##0.000"), minimum: -90, maximum: 90, stepSize: 5 },
            { property: "LATITUDE_IN_DEGREES", get: (): number => controller.getLatitudeInDegrees(), set: FormControls.filled((latitude): void => controller.setLatitudeInDegrees(latitude)) });
        this.form.spinner("longitude-input", { format: new DecimalFormat("E ##0.000;W ##0.000"), minimum: -180, maximum: 180, stepSize: 5 },
            { property: "LONGITUDE_IN_DEGREES", get: (): number => controller.getLongitudeInDegrees(), set: FormControls.filled((longitude): void => controller.setLongitudeInDegrees(longitude)) });
        const northDirectionInput = this.form.spinner("north-direction-input", { format: new IntegerFormat(), minimum: 0, maximum: 360, stepSize: 5 },
            { property: "NORTH_DIRECTION_IN_DEGREES", get: (): number => controller.getNorthDirectionInDegrees(), set: FormControls.filled((direction): void => controller.setNorthDirectionInDegrees(direction)) });
        northDirectionInput.getHTMLElement().style.width = "3em";
        northDirectionInput.getHTMLElement().style.verticalAlign = "super";
        this.initTimeZones();
        this.initPreview();
    }

    private initTimeZones(): void {
        const controller = this.controller;
        const timeZoneSelect = this.form.select("time-zone-select");
        const updateTimeZones = (): void => {
            const timeZone = controller.getTimeZone();
            Dom.clear(timeZoneSelect);
            for (const id of LocationModel.timeZoneIds(timeZone)) {
                timeZoneSelect.appendChild(JSComponent.createOptionElement(id, id, id === timeZone));
            }
        };
        updateTimeZones();
        this.form.onChange("TIME_ZONE", (): void => {
            if (timeZoneSelect.value !== controller.getTimeZone()) {
                updateTimeZones();
            }
        });
        this.registerEventListener(timeZoneSelect, "change", (): void => controller.setTimeZone(timeZoneSelect.value));
    }

    /** Draws the compass once and turns it to the north. */
    private initPreview(): void {
        const canvas = FormControls.typed(this.form.element("compass-preview"), HTMLCanvasElement, "compass-preview");
        canvas.width = 140;
        canvas.height = 140;
        canvas.style.verticalAlign = "middle";
        canvas.style.width = "35px";
        const graphics = new Graphics2D(canvas);
        graphics.clear();
        const previousTransform = graphics.getTransform();
        graphics.translate(70, 70);
        graphics.scale(100, 100);
        graphics.setColor("#000000");
        graphics.fill(PlanShapes.COMPASS);
        graphics.setTransform(previousTransform);
        const turn = (): void => {
            const direction = this.controller.getNorthDirectionInDegrees();
            canvas.style.transform = direction === 0 ? "" : "rotate(" + direction + "deg)";
        };
        turn();
        this.form.onChange("NORTH_DIRECTION_IN_DEGREES", turn);
    }
}
