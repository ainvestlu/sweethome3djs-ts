/*
 * Converted from Sweet Home 3D JS 7.5.2's JSViewFactory.js (createPolylineView) on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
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
 * The dialog of polylines: their colour, thickness, arrows, joins and dashes.
 * @author Renaud Pawlak
 */
class PolylineDialog extends JSDialog implements DialogView {
    private static readonly MAXIMUM_THICKNESS = 50;

    private readonly controller: PolylineController;
    private readonly form: FormControls;

    public constructor(preferences: UserPreferences, controller: PolylineController) {
        super(preferences, "@{PolylinePanel.polyline.title}", Templates.named("polyline-dialog-template"), {
            size: "small",
            applier: (): void => controller.modifyPolylines(),
            disposer: (): void => this.form.dispose(),
        });
        this.controller = controller;
        this.form = new FormControls(this, controller, "PolylinePanel");
        this.form.colorButton("color-button", "colorDialog.title", { property: "COLOR", get: (): number | null => controller.getColor(), set: (color): void => controller.setColor(color) });
        this.form.unitLabel("thickness-label", "thicknessLabel.text");
        this.form.length("thickness-input", { minimum: preferences.getLengthUnit().getMinimumLength(), maximum: PolylineDialog.MAXIMUM_THICKNESS },
            { property: "THICKNESS", get: (): number | null => controller.getThickness(), set: (thickness): void => controller.setThickness(thickness) });
        this.initArrowsStyle();
        this.initJoinStyle();
        this.initDashStyle();
        // the controller tells the change of an elevation before it says whether the polylines have one, and may keep the elevation of polylines out of the 3D view
        let visibleIn3D = controller.isElevationEnabled() === true && controller.getElevation() != null;
        this.form.onChange("ELEVATION", (): void => {
            visibleIn3D = controller.getElevation() != null;
        });
        this.form.checkBox("visible-in-3D-checkbox", { property: "ELEVATION", get: (): boolean => visibleIn3D, set: (visible): void => controller.setElevation(visible === true ? 0 : null) });
    }

    private initArrowsStyle(): void {
        const controller = this.controller;
        const values: PolylineStyleDrawings.Arrows[] = [];
        for (const startStyle of PolylineStyleDrawings.ARROW_STYLES) {
            for (const endStyle of PolylineStyleDrawings.ARROW_STYLES) {
                values.push({ startStyle, endStyle });
            }
        }
        const comboBox = this.form.comboBox("arrows-style-select", { values, draw: PolylineStyleDrawings.drawArrows }, {
            property: ["START_ARROW_STYLE", "END_ARROW_STYLE"],
            get: (): PolylineStyleDrawings.Arrows | null => {
                const startStyle = controller.getStartArrowStyle();
                const endStyle = controller.getEndArrowStyle();
                return startStyle == null || endStyle == null ? null : { startStyle, endStyle };
            },
            set: (arrows): void => {
                controller.setStartArrowStyle(arrows.startStyle);
                controller.setEndArrowStyle(arrows.endStyle);
            },
        });
        comboBox.setEnabled(controller.isArrowsStyleEditable());
    }

    private initJoinStyle(): void {
        const controller = this.controller;
        const comboBox = this.form.comboBox("join-style-select", { values: PolylineStyleDrawings.JOIN_STYLES, draw: PolylineStyleDrawings.drawJoin },
            { property: "JOIN_STYLE", get: (): Polyline.JoinStyle | null => controller.getJoinStyle(), set: (style): void => controller.setJoinStyle(style) });
        comboBox.setEnabled(controller.isJoinStyleEditable());
    }

    private initDashStyle(): void {
        const controller = this.controller;
        // a pattern that is none of the known ones is offered only to the polylines that have it
        const customized = controller.getDashStyle() === Polyline.DashStyle.CUSTOMIZED;
        const values = PolylineStyleDrawings.DASH_STYLES.filter((style): boolean => customized || style !== Polyline.DashStyle.CUSTOMIZED);
        const draw = (style: Polyline.DashStyle | null, element: HTMLElement): void => {
            const dashPattern = style != null && style !== Polyline.DashStyle.CUSTOMIZED ? Polyline.DashStyle._$wrappers[style].getDashPattern() : controller.getDashPattern();
            const dashOffset = controller.getDashOffset();
            PolylineStyleDrawings.drawDash(dashPattern, dashOffset != null ? dashOffset : 0, element);
        };
        const comboBox = this.form.comboBox("dash-style-select", { values, draw },
            { property: "DASH_STYLE", get: (): Polyline.DashStyle | null => controller.getDashStyle(), set: (style): void => controller.setDashStyle(style) });
        const dashOffsetInput = this.form.spinner("dash-offset-input", { minimum: 0, maximum: 100, stepSize: 5 }, {
            property: "DASH_OFFSET",
            get: (): number | null => {
                const dashOffset = controller.getDashOffset();
                return dashOffset == null ? null : dashOffset * 100;
            },
            set: (percentage): void => controller.setDashOffset(percentage == null ? null : percentage / 100),
        });
        this.form.onChange("DASH_OFFSET", (): void => comboBox.updateUI());
        const enableDashOffset = (): void => dashOffsetInput.setEnabled(controller.getDashStyle() !== Polyline.DashStyle.SOLID);
        enableDashOffset();
        this.form.onChange("DASH_STYLE", enableDashOffset);
    }
}
