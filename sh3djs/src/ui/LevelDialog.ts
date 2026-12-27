/*
 * Converted from Sweet Home 3D JS 7.5.2's JSViewFactory.js (createLevelView) on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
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
 * The dialog of a level: its name, elevation and heights, and its place among the levels of the home.
 * @author Renaud Pawlak
 */
class LevelDialog extends JSDialog implements DialogView {
    private static readonly MINIMUM_ELEVATION = -1000;

    private readonly controller: LevelController;
    private readonly form: FormControls;

    public constructor(preferences: UserPreferences, controller: LevelController) {
        super(preferences, "@{LevelPanel.level.title}", Templates.named("level-dialog-template"), { size: "medium", applier: (): void => controller.modifyLevels() });
        this.controller = controller;
        this.form = new FormControls(this, controller, "LevelPanel");
        const viewable = this.form.checkBox("viewable-checkbox", { property: "VIEWABLE", get: (): boolean | null => controller.getViewable(), set: (chosen): void => controller.setViewable(chosen) });
        FormControls.show(controller.isPropertyEditable("VIEWABLE"), [viewable.parentElement]);
        const name = this.form.textField("name-input", { property: "NAME", get: (): string | null => controller.getName(), set: (typed): void => controller.setName(typed) });
        LevelDialog.showLine(name, controller.isPropertyEditable("NAME"));
        this.initLengths();
        this.initElevationIndexButton("increase-elevation-index-button", "INCREASE_ELEVATION_INDEX", 1);
        this.initElevationIndexButton("decrease-elevation-index-button", "DECREASE_ELEVATION_INDEX", -1);
        this.initLevelsTable();
    }

    /** Shows the line of <code>field</code>, its label included, or hides it. */
    private static showLine(field: HTMLElement, shown: boolean): void {
        const cell = Dom.parentOf(field);
        FormControls.show(shown, [cell, FormControls.before(cell)]);
    }

    private initLengths(): void {
        const controller = this.controller;
        const unit = this.preferences.getLengthUnit();
        this.form.unitLabel("elevation-label", "elevationLabel.text");
        const elevation = this.form.length("elevation-input", { minimum: LevelDialog.MINIMUM_ELEVATION, maximum: unit.getMaximumElevation() },
            { property: "ELEVATION", get: (): number | null => controller.getElevation(), set: (length): void => controller.setElevation(length) });
        LevelDialog.showLine(elevation.getHTMLElement(), controller.isPropertyEditable("ELEVATION"));

        this.form.unitLabel("floor-thickness-label", "floorThicknessLabel.text");
        const floorThickness = this.form.length("floor-thickness-input", { minimum: unit.getMinimumLength(), maximum: unit.getMaximumLength() / 10 },
            { property: "FLOOR_THICKNESS", get: (): number | null => controller.getFloorThickness(), set: (length): void => controller.setFloorThickness(length) });
        LevelDialog.showLine(floorThickness.getHTMLElement(), controller.isPropertyEditable("FLOOR_THICKNESS"));
        const enableFloorThickness = (): void => {
            // the floor of the lowest level is the ground
            const levels = controller.getLevels();
            const selected = this.selectedLevel();
            floorThickness.setEnabled(selected == null || selected.getElevation() !== levels[0].getElevation());
        };
        enableFloorThickness();
        this.form.onChange(["LEVELS", "SELECT_LEVEL_INDEX"], enableFloorThickness);

        this.form.unitLabel("height-label", "heightLabel.text");
        const height = this.form.length("height-input", { minimum: unit.getMinimumLength(), maximum: unit.getMaximumLength() },
            { property: "HEIGHT", get: (): number | null => controller.getHeight(), set: (length): void => controller.setHeight(length) });
        LevelDialog.showLine(height.getHTMLElement(), controller.isPropertyEditable("HEIGHT"));
    }

    /** Returns the level edited among those of the home, or null when several are. */
    private selectedLevel(): Level | null {
        const index = this.controller.getSelectedLevelIndex();
        return index == null ? null : this.controller.getLevels()[index];
    }

    /** Makes the button that moves the level by <code>step</code> among those of its elevation. */
    private initElevationIndexButton(name: string, action: string, step: number): void {
        const controller = this.controller;
        const button = this.form.button(name);
        button.style.backgroundImage = "url('" + new ResourceAction(this.preferences, "LevelPanel", action, true).getURL(AbstractAction.SMALL_ICON) + "')";
        FormControls.show(controller.isPropertyEditable("ELEVATION_INDEX"), [button]);
        this.registerEventListener(button, "click", (): void => {
            const elevationIndex = controller.getElevationIndex();
            if (elevationIndex != null) {
                controller.setElevationIndex(elevationIndex + step);
            }
        });
        const enable = (): void => {
            const index = controller.getSelectedLevelIndex();
            const levels = controller.getLevels();
            const neighbour = index == null ? undefined : levels[index + step];
            const selected = this.selectedLevel();
            button.disabled = selected == null || neighbour === undefined || neighbour.getElevation() !== selected.getElevation();
        };
        enable();
        this.form.onChange(["LEVELS", "SELECT_LEVEL_INDEX"], enable);
    }

    /** Lists the levels, the highest first. */
    private initLevelsTable(): void {
        const controller = this.controller;
        const body = this.form.find("[data-name='levels-table'] tbody");
        const format = this.preferences.getLengthUnit().getFormat();
        const list = (): void => {
            const levels = controller.getLevels();
            const selected = this.selectedLevel();
            Dom.clear(body);
            for (let i = levels.length - 1; i >= 0; i--) {
                const level = levels[i];
                const name = level.getName();
                const texts = [name != null ? name : "", format.format(level.getElevation()),
                    level.getElevation() === levels[0].getElevation() ? "" : format.format(level.getFloorThickness()), format.format(level.getHeight())];
                const row = Dom.element("tr", { disabled: !level.isViewable() }, texts.map((text): HTMLElement => Dom.element("td", {}, [text])));
                if (level === selected) {
                    row.classList.add("selected");
                }
                body.appendChild(row);
            }
        };
        list();
        this.form.onChange(["LEVELS", "SELECT_LEVEL_INDEX"], list);
    }
}
