/*
 * Converted from Sweet Home 3D JS 7.5.2's JSViewFactory.js (createRoomView) on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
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
 * The dialog of the selected rooms: their name, their floor, their ceiling and the walls around them.
 * @author Louis Grignon
 */
class RoomDialog extends JSDialog implements DialogView {
    private static readonly PAINTS: readonly FormControls.Choice<RoomController.RoomPaint>[] = [
        { value: "COLORED", chosen: RoomController.RoomPaint.COLORED },
        { value: "TEXTURED", chosen: RoomController.RoomPaint.TEXTURED }];
    private static readonly SHININESSES: readonly FormControls.Choice<number>[] = [{ value: "0", chosen: 0 }, { value: "0.25", chosen: 0.25 }];

    private readonly form: FormControls;
    private readonly controller: RoomController;
    private firstWallChange = true;

    public constructor(preferences: UserPreferences, controller: RoomController) {
        super(preferences, "@{RoomPanel.room.title}", Templates.named("room-dialog-template"), {
            applier: (): void => controller.modifyRooms(),
            disposer: (): void => this.form.dispose(),
        });
        this.controller = controller;
        this.form = new FormControls(this, controller, "RoomPanel");
        // an emptied name is given as such: none would leave the rooms the names they have
        const name = this.form.trimmedTextField("name-input",
            { property: "NAME", get: (): string | null => controller.getName(), set: (typed): void => controller.setName(typed == null ? "" : typed) });
        this.showEditable("NAME", [Dom.parentOf(name)]);
        this.checkBox("area-visible-checkbox", "AREA_VISIBLE", { property: "AREA_VISIBLE", get: (): boolean | null => controller.getAreaVisible(), set: (visible): void => controller.setAreaVisible(visible) });
        this.initFloor();
        this.initCeiling();
        this.initWallSides();
        this.initWallSidesBaseboard();
    }

    private initFloor(): void {
        const controller = this.controller;
        this.checkBox("floor-visible-checkbox", "FLOOR_VISIBLE",
            { property: "FLOOR_VISIBLE", get: (): boolean | null => controller.getFloorVisible(), set: (visible): void => controller.setFloorVisible(visible) });
        this.form.colorButton("floor-color-button", "floorColorDialog.title", { property: "FLOOR_COLOR", get: (): number | null => controller.getFloorColor(), set: (color): void => {
            controller.setFloorPaint(RoomController.RoomPaint.COLORED);
            controller.setFloorColor(color);
        } });
        this.form.child("floor-texture-component", controller.getFloorTextureController().getView(), TextureChoiceComponent);
        this.paints("floor", "FLOOR_PAINT",
            { property: "FLOOR_PAINT", get: (): RoomController.RoomPaint | null => controller.getFloorPaint(), set: (paint): void => controller.setFloorPaint(paint) });
        this.shininess("floor", "FLOOR_SHININESS",
            { property: "FLOOR_SHININESS", get: (): number | null => controller.getFloorShininess(), set: (shininess): void => controller.setFloorShininess(shininess) });
    }

    private initCeiling(): void {
        const controller = this.controller;
        this.checkBox("ceiling-visible-checkbox", "CEILING_VISIBLE",
            { property: "CEILING_VISIBLE", get: (): boolean | null => controller.getCeilingVisible(), set: (visible): void => controller.setCeilingVisible(visible) });
        this.form.colorButton("ceiling-color-button", "ceilingColorDialog.title", { property: "CEILING_COLOR", get: (): number | null => controller.getCeilingColor(), set: (color): void => {
            controller.setCeilingPaint(RoomController.RoomPaint.COLORED);
            controller.setCeilingColor(color);
        } });
        this.form.child("ceiling-texture-component", controller.getCeilingTextureController().getView(), TextureChoiceComponent);
        this.paints("ceiling", "CEILING_PAINT",
            { property: "CEILING_PAINT", get: (): RoomController.RoomPaint | null => controller.getCeilingPaint(), set: (paint): void => controller.setCeilingPaint(paint) });
        this.shininess("ceiling", "CEILING_SHININESS",
            { property: "CEILING_SHININESS", get: (): number | null => controller.getCeilingShininess(), set: (shininess): void => controller.setCeilingShininess(shininess) });
        this.checkBox("ceiling-flat-checkbox", "CEILING_FLAT",
            { property: "CEILING_FLAT", get: (): boolean | null => controller.getCeilingFlat(), set: (flat): void => controller.setCeilingFlat(flat) });
    }

    private initWallSides(): void {
        const controller = this.controller;
        const split = this.checkBox("split-surrounding-walls-checkbox", "SPLIT_SURROUNDING_WALLS", { property: "SPLIT_SURROUNDING_WALLS",
            get: (): boolean => controller.isSplitSurroundingWalls(), set: (chosen): void => {
                controller.setSplitSurroundingWalls(chosen === true);
                this.firstWallChange = false;
            } });
        const enable = (): void => {
            split.disabled = !controller.isSplitSurroundingWallsNeeded();
        };
        enable();
        this.form.onChange("SPLIT_SURROUNDING_WALLS", enable);

        this.form.colorButton("wall-sides-color-button", "wallSidesColorDialog.title", { property: "WALL_SIDES_COLOR", get: (): number | null => controller.getWallSidesColor(), set: (color): void => {
            controller.setWallSidesPaint(RoomController.RoomPaint.COLORED);
            controller.setWallSidesColor(color);
            this.splitAtFirstChange();
        } });
        const textureController = controller.getWallSidesTextureController();
        this.form.child("wall-sides-texture-component", textureController.getView(), TextureChoiceComponent);
        this.registerPropertyChangeListener(textureController, "TEXTURE", (): void => this.splitAtFirstChange());
        this.paints("wall-sides", "WALL_SIDES_PAINT",
            { property: "WALL_SIDES_PAINT", get: (): RoomController.RoomPaint | null => controller.getWallSidesPaint(), set: (paint): void => controller.setWallSidesPaint(paint) });
        this.shininess("wall-sides", "WALL_SIDES_SHININESS",
            { property: "WALL_SIDES_SHININESS", get: (): number | null => controller.getWallSidesShininess(), set: (shininess): void => controller.setWallSidesShininess(shininess) });
        if (!controller.isPropertyEditable("WALL_SIDES_PAINT") && !controller.isPropertyEditable("WALL_SIDES_SHININESS")) {
            FormControls.show(false, [Dom.parentOf(this.form.element("wall-sides-panel"))]);
        }
    }

    private initWallSidesBaseboard(): void {
        if (this.controller.isPropertyEditable("WALL_SIDES_BASEBOARD")) {
            const baseboardController = this.controller.getWallSidesBaseboardController();
            this.form.child("wall-sides-baseboard-panel", baseboardController.getView(), BaseboardChoiceComponent);
            this.registerPropertyChangeListener(baseboardController, "VISIBLE", (): void => this.splitAtFirstChange());
        } else {
            FormControls.show(false, [Dom.parentOf(this.form.element("wall-sides-baseboard-panel"))]);
        }
    }

    /** Splits the walls around the rooms at the first change of their sides, so that the change stays inside the rooms, unless the user chose otherwise. */
    private splitAtFirstChange(): void {
        if (this.firstWallChange && this.controller.isSplitSurroundingWallsNeeded()) {
            this.controller.setSplitSurroundingWalls(true);
            this.firstWallChange = false;
        }
    }

    private showEditable(property: RoomController.Property, elements: HTMLElement[]): void {
        FormControls.show(this.controller.isPropertyEditable(property), elements);
    }

    private checkBox(name: string, property: RoomController.Property, field: FormControls.Field<boolean | null>): HTMLInputElement {
        const checkBox = this.form.checkBox(name, field);
        this.showEditable(property, [Dom.parentOf(checkBox)]);
        return checkBox;
    }

    private paints(part: string, property: RoomController.Property, field: FormControls.Field<RoomController.RoomPaint | null, RoomController.RoomPaint>): void {
        const buttons = this.form.radioButtons(part + "-color-and-texture-choice", RoomDialog.PAINTS, field);
        this.showEditable(property, buttons.map((button): HTMLElement => Dom.parentOf(Dom.parentOf(button)))
            .concat([this.form.element(part + "-color-button"), this.form.element(part + "-texture-component")]));
    }

    private shininess(part: string, property: RoomController.Property, field: FormControls.Field<number | null, number>): void {
        const buttons = this.form.radioButtons(part + "-shininess-choice", RoomDialog.SHININESSES, field);
        this.showEditable(property, [Dom.parentOf(Dom.parentOf(buttons[0]))]);
    }
}
