/*
 * Converted from Sweet Home 3D JS 7.5.2's HomePane.js on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * HomePane.js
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
 * The list of the levels above the plan, shown when the home has several.
 */
class HomeLevelSelector {
    private readonly home: Home;
    private readonly controller: PlanController;
    private readonly element: HTMLSelectElement;

    public constructor(home: Home, controller: PlanController, element: HTMLSelectElement) {
        this.home = home;
        this.controller = controller;
        this.element = element;
        this.update();
        element.addEventListener("change", this.chosen);
        home.addPropertyChangeListener("SELECTED_LEVEL", this.update);
        for (const level of home.getLevels()) {
            level.addPropertyChangeListener(this.levelChanged);
        }
        home.addLevelsListener(this.levelsChanged);
    }

    public dispose(): void {
        this.element.removeEventListener("change", this.chosen);
        this.home.removePropertyChangeListener("SELECTED_LEVEL", this.update);
        for (const level of this.home.getLevels()) {
            level.removePropertyChangeListener(this.levelChanged);
        }
        this.home.removeLevelsListener(this.levelsChanged);
        Dom.clear(this.element);
    }

    private readonly update = (): void => {
        const levels = this.home.getLevels();
        Dom.clear(this.element);
        if (levels.length < 2) {
            this.element.style.display = "none";
            return;
        }
        levels.forEach((level: Level, index: number): void => {
            const name = level.getName();
            this.element.appendChild(JSComponent.createOptionElement(String(index), name == null ? "" : name, level === this.home.getSelectedLevel()));
        });
        this.element.style.display = "inline";
    };

    private readonly chosen = (): void => {
        this.controller.setSelectedLevel(this.home.getLevels()[parseInt(this.element.value)]);
        this.update();
    };

    private readonly levelChanged = (ev: PropertyChangeEvent): void => {
        const name = ev.getPropertyName();
        if (name === "NAME" || name === "ELEVATION" || name === "ELEVATION_INDEX") {
            this.update();
        }
    };

    private readonly levelsChanged = (ev: CollectionEvent<Level>): void => {
        const level = ev.getItem();
        if (level != null) {
            if (ev.getType() === CollectionEvent.Type.ADD) {
                level.addPropertyChangeListener(this.levelChanged);
            } else {
                level.removePropertyChangeListener(this.levelChanged);
            }
        }
        this.update();
    };
}
