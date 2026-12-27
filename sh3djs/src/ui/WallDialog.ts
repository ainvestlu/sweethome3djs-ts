/*
 * Converted from Sweet Home 3D JS 7.5.2's JSViewFactory.js (createWallView) on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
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
 * The dialog of the selected walls: their ends, the paint and the baseboard of their sides, their pattern, their top, their height and their thickness.
 * @author Louis Grignon
 * @author Renaud Pawlak
 */
class WallDialog extends JSDialog implements DialogView {
    private static readonly SIDE_PAINTS: readonly FormControls.Choice<WallController.WallPaint>[] = [
        { value: "COLORED", chosen: WallController.WallPaint.COLORED },
        { value: "TEXTURED", chosen: WallController.WallPaint.TEXTURED }];
    private static readonly TOP_PAINTS: readonly FormControls.Choice<WallController.WallPaint>[] = [
        { value: "DEFAULT", chosen: WallController.WallPaint.DEFAULT },
        { value: "COLORED", chosen: WallController.WallPaint.COLORED }];
    private static readonly SHAPES: readonly FormControls.Choice<WallController.WallShape>[] = [
        { value: "RECTANGULAR_WALL", chosen: WallController.WallShape.RECTANGULAR_WALL },
        { value: "SLOPING_WALL", chosen: WallController.WallShape.SLOPING_WALL }];
    private static readonly SHININESSES: readonly FormControls.Choice<number>[] = [{ value: "0", chosen: 0 }, { value: "0.25", chosen: 0.25 }];

    private readonly form: FormControls;
    private readonly controller: WallController;
    /** The baseboard panels shown so far: their controllers keep them, so they're let go with this dialog. */
    private readonly baseboards: BaseboardChoiceComponent[] = [];

    public constructor(preferences: UserPreferences, controller: WallController) {
        super(preferences, "@{WallPanel.wall.title}", Templates.named("wall-dialog-template"), {
            size: "medium",
            applier: (): void => controller.modifyWalls(),
            disposer: (): void => {
                this.form.dispose();
                for (const baseboard of this.baseboards) {
                    baseboard.dispose();
                }
            },
        });
        this.controller = controller;
        this.form = new FormControls(this, controller, "WallPanel");
        this.initEnds();
        this.initLeftSide();
        this.initRightSide();
        this.initTop();
        this.initHeights();
        this.initThicknessAndArc();
        const orientation = this.getLocalizedLabelText("WallPanel", "wallOrientationLabel.text", [ZIPTools.getScriptFolder() + "resources/wallOrientation.png"]);
        Dom.swingLabel(this.form.element("wall-orientation-label"), orientation);
        this.initEditablePoints();
    }

    private initEnds(): void {
        const controller = this.controller;
        const unit = this.preferences.getLengthUnit();
        const anywhere = { minimum: -unit.getMaximumLength(), maximum: unit.getMaximumLength() };
        this.form.unitLabel("x-start-label", "xLabel.text");
        this.form.length("x-start-input", anywhere, { property: "X_START", get: (): number | null => controller.getXStart(), set: (x): void => controller.setXStart(x) });
        this.form.unitLabel("y-start-label", "yLabel.text");
        this.form.length("y-start-input", anywhere, { property: "Y_START", get: (): number | null => controller.getYStart(), set: (y): void => controller.setYStart(y) });
        this.form.unitLabel("x-end-label", "xLabel.text");
        this.form.length("x-end-input", anywhere, { property: "X_END", get: (): number | null => controller.getXEnd(), set: (x): void => controller.setXEnd(x) });
        this.form.unitLabel("y-end-label", "yLabel.text");
        this.form.length("y-end-input", anywhere, { property: "Y_END", get: (): number | null => controller.getYEnd(), set: (y): void => controller.setYEnd(y) });
        this.form.unitLabel("distance-to-end-point-label", "distanceToEndPointLabel.text");
        this.form.length("distance-to-end-point-input", { minimum: unit.getMinimumLength(), maximum: 2 * unit.getMaximumLength() * Math.sqrt(2) }, { property: "DISTANCE_TO_END_POINT",
            get: (): number | null => controller.getDistanceToEndPoint(), set: (distance): void => controller.setDistanceToEndPoint(distance) });
    }

    private initLeftSide(): void {
        const controller = this.controller;
        this.form.colorButton("left-side-color-button", "leftSideColorDialog.title", { property: "LEFT_SIDE_COLOR", get: (): number | null => controller.getLeftSideColor(), set: (color): void => {
            controller.setLeftSidePaint(WallController.WallPaint.COLORED);
            controller.setLeftSideColor(color);
        } });
        this.form.child("left-side-texture-component", controller.getLeftSideTextureController().getView(), TextureChoiceComponent);
        this.form.radioButtons("left-side-color-and-texture-choice", WallDialog.SIDE_PAINTS,
            { property: "LEFT_SIDE_PAINT", get: (): WallController.WallPaint | null => controller.getLeftSidePaint(), set: (paint): void => controller.setLeftSidePaint(paint) });
        this.form.radioButtons("left-side-shininess-choice", WallDialog.SHININESSES,
            { property: "LEFT_SIDE_SHININESS", get: (): number | null => controller.getLeftSideShininess(), set: (shininess): void => controller.setLeftSideShininess(shininess) });
        this.initBaseboardButton("left-side-modify-baseboard-button", "MODIFY_LEFT_SIDE_BASEBOARD", "leftSideBaseboardDialog.title",
            (): BaseboardChoiceController => controller.getLeftSideBaseboardController());
    }

    private initRightSide(): void {
        const controller = this.controller;
        this.form.colorButton("right-side-color-button", "rightSideColorDialog.title", { property: "RIGHT_SIDE_COLOR", get: (): number | null => controller.getRightSideColor(), set: (color): void => {
            controller.setRightSidePaint(WallController.WallPaint.COLORED);
            controller.setRightSideColor(color);
        } });
        this.form.child("right-side-texture-component", controller.getRightSideTextureController().getView(), TextureChoiceComponent);
        this.form.radioButtons("right-side-color-and-texture-choice", WallDialog.SIDE_PAINTS,
            { property: "RIGHT_SIDE_PAINT", get: (): WallController.WallPaint | null => controller.getRightSidePaint(), set: (paint): void => controller.setRightSidePaint(paint) });
        this.form.radioButtons("right-side-shininess-choice", WallDialog.SHININESSES,
            { property: "RIGHT_SIDE_SHININESS", get: (): number | null => controller.getRightSideShininess(), set: (shininess): void => controller.setRightSideShininess(shininess) });
        this.initBaseboardButton("right-side-modify-baseboard-button", "MODIFY_RIGHT_SIDE_BASEBOARD", "rightSideBaseboardDialog.title",
            (): BaseboardChoiceController => controller.getRightSideBaseboardController());
    }

    private initBaseboardButton(name: string, action: string, title: string, getController: () => BaseboardChoiceController): void {
        const button = this.form.button(name);
        button.textContent = String(new ResourceAction(this.preferences, "WallPanel", action, true).getValue(AbstractAction.NAME));
        this.registerEventListener(button, "click", (): void => {
            const controller = getController();
            const view = controller.getView();
            if (!(view instanceof BaseboardChoiceComponent)) {
                throw new IllegalArgumentError("The view of a baseboard isn't one of this page");
            }
            if (this.baseboards.indexOf(view) < 0) {
                this.baseboards.push(view);
            }
            new BaseboardDialog(this.preferences, this.form.text(title), controller, view).displayView();
        });
    }

    private initTop(): void {
        const controller = this.controller;
        const patterns = new PatternDrawings(this.preferences);
        this.form.element("pattern-select").classList.add("wall-pattern-combo-box");
        this.form.comboBox("pattern-select", patterns, { property: "PATTERN",
            get: (): string | null => {
                const pattern = controller.getPattern();
                return pattern == null ? null : PatternDrawings.address(pattern);
            },
            set: (address): void => controller.setPattern(patterns.pattern(address)) });
        this.form.radioButtons("top-color-choice", WallDialog.TOP_PAINTS,
            { property: "TOP_PAINT", get: (): WallController.WallPaint | null => controller.getTopPaint(), set: (paint): void => controller.setTopPaint(paint) });
        this.form.colorButton("top-color-button", "topColorDialog.title", { property: "TOP_COLOR", get: (): number | null => controller.getTopColor(), set: (color): void => {
            controller.setTopPaint(WallController.WallPaint.COLORED);
            controller.setTopColor(color);
        } });
    }

    private initHeights(): void {
        const controller = this.controller;
        const unit = this.preferences.getLengthUnit();
        this.form.radioButtons("wall-shape-choice", WallDialog.SHAPES,
            { property: "SHAPE", get: (): WallController.WallShape | null => controller.getShape(), set: (shape): void => controller.setShape(shape) });
        this.form.unitLabel("rectangular-wall-height-label", "rectangularWallHeightLabel.text");
        this.form.length("rectangular-wall-height-input", { minimum: unit.getMinimumLength(), maximum: unit.getMaximumLength() }, { property: "RECTANGULAR_WALL_HEIGHT",
            get: (): number | null => controller.getRectangularWallHeight(), set: (height): void => controller.setRectangularWallHeight(height) });

        // one end of a sloping wall may be at the floor, not both
        const pointed = controller.getSlopingWallHeightAtStart() != null && controller.getSlopingWallHeightAtEnd() != null;
        const flat = (): boolean => pointed && controller.getSlopingWallHeightAtStart() === 0 && controller.getSlopingWallHeightAtEnd() === 0;
        const limits = { minimum: pointed ? 0 : unit.getMinimumLength(), maximum: unit.getMaximumLength() };
        this.form.length("sloping-wall-height-at-start-input", limits, { property: "SLOPING_WALL_HEIGHT_AT_START",
            get: (): number | null => controller.getSlopingWallHeightAtStart(), set: (height): void => {
                controller.setSlopingWallHeightAtStart(height);
                if (flat()) {
                    controller.setSlopingWallHeightAtEnd(unit.getMinimumLength());
                }
            } });
        this.form.length("sloping-wall-height-at-end-input", limits, { property: "SLOPING_WALL_HEIGHT_AT_END",
            get: (): number | null => controller.getSlopingWallHeightAtEnd(), set: (height): void => {
                controller.setSlopingWallHeightAtEnd(height);
                if (flat()) {
                    controller.setSlopingWallHeightAtStart(unit.getMinimumLength());
                }
            } });
    }

    private initThicknessAndArc(): void {
        const controller = this.controller;
        const unit = this.preferences.getLengthUnit();
        this.form.unitLabel("thickness-label", "thicknessLabel.text");
        this.form.length("thickness-input", { minimum: unit.getMinimumLength(), maximum: unit.getMaximumLength() / 10 },
            { property: "THICKNESS", get: (): number | null => controller.getThickness(), set: (thickness): void => controller.setThickness(thickness) });
        this.form.unitLabel("arc-extent-label", "arcExtentLabel.text");
        this.form.spinner("arc-extent-input", { format: new DecimalFormat("0.#"), minimum: -270, maximum: 270, stepSize: 5 }, { property: "ARC_EXTENT_IN_DEGREES",
            get: (): number | null => controller.getArcExtentInDegrees(), set: (extent): void => controller.setArcExtentInDegrees(extent) });
    }

    /** Shows the points and the arc only while the walls let them be changed. */
    private initEditablePoints(): void {
        const parts: HTMLElement[] = [];
        for (const name of ["x-start-input", "x-end-input"]) {
            const card = Dom.parentOf(this.form.element(name));
            parts.push(card, FormControls.before(card));
            if (card.nextElementSibling instanceof HTMLElement) {
                parts.push(card.nextElementSibling);
            }
        }
        for (const name of ["distance-to-end-point-input", "arc-extent-input"]) {
            const input = this.form.element(name);
            parts.push(input, FormControls.before(input));
        }
        const show = (): void => {
            for (const part of parts) {
                part.style.display = this.controller.isEditablePoints() ? "" : "none";
            }
        };
        show();
        this.form.onChange("EDITABLE_POINTS", show);
    }
}
