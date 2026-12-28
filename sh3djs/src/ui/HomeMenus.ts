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
 * What the menus of the home's pane hold: the right-click menus of the four views, the menu of a touch screen and the menus of the menu bar.
 */
class HomeMenus {
    private readonly home: Home;
    private readonly preferences: UserPreferences;
    private readonly controller: HomeController;
    private readonly actions: HomeActions;
    /** The actions that name the menus, made at their first use. */
    private readonly titles: { [name: string]: HomeAction | undefined } = {};

    public constructor(home: Home, preferences: UserPreferences, controller: HomeController, actions: HomeActions) {
        this.home = home;
        this.preferences = preferences;
        this.controller = controller;
        this.actions = actions;
    }

    /** Returns the action that gives the menu <code>name</code> its text and its icon. */
    public getTitle(name: HomeMenus.Title): HomeAction {
        const known = this.titles[name];
        if (known !== undefined) {
            return known;
        }
        const title = new HomeAction(this.preferences, name, true, null);
        this.titles[name] = title;
        return title;
    }

    /** Adds the actions of <code>entries</code> (the ones this page has), a separator for each null, and what a function adds. */
    private fill(builder: JSPopupMenu.Builder, entries: HomeMenus.Entry[]): void {
        for (const entry of entries) {
            if (entry == null) {
                builder.addSeparator();
            } else if (typeof entry === "function") {
                entry(builder);
            } else {
                this.addAction(builder, entry);
            }
        }
    }

    /** Adds an action and returns its item, or null when the menu does not show it. In the menu bar an item names its action. */
    private addAction(builder: JSPopupMenu.Builder, type: HomeActions.Type): JSPopupMenu.Item | null {
        const action = this.actions.find(type);
        if (action == null) {
            return null;
        }
        const count = builder.items.length;
        builder.addMenuItem(action);
        const item = builder.items.length > count ? builder.items[count] : null;
        if (item == null || item.separator === true) {
            return null;
        }
        if (builder.menuBar) {
            item.actionName = HomeActions.nameOf(type);
        }
        return item;
    }

    public buildCatalogMenu(builder: JSPopupMenu.Builder): void {
        const ActionType = HomeView.ActionType;
        this.fill(builder, [ActionType.ADD_HOME_FURNITURE, ActionType.ADD_FURNITURE_TO_GROUP, "MODIFY_CATALOG_FURNITURE", null, "IMPORT_FURNITURE_TO_CATALOG"]);
    }

    public buildFurnitureMenu(builder: JSPopupMenu.Builder): void {
        const ActionType = HomeView.ActionType;
        this.fill(builder, [ActionType.CUT, ActionType.COPY, ActionType.PASTE, ActionType.PASTE_TO_GROUP, ActionType.PASTE_STYLE, null,
            ActionType.MODIFY_FURNITURE, ActionType.GROUP_FURNITURE, ActionType.UNGROUP_FURNITURE, this.addAlignMenu, ActionType.RESET_FURNITURE_ELEVATION, null,
            this.addSortMenu, this.addColumnsMenu]);
    }

    public buildPlanMenu(builder: JSPopupMenu.Builder): void {
        const ActionType = HomeView.ActionType;
        this.fill(builder, [ActionType.UNDO, ActionType.REDO, null,
            ActionType.DELETE_SELECTION, ActionType.CUT, ActionType.COPY, ActionType.PASTE, ActionType.PASTE_STYLE, null,
            ActionType.SELECT_ALL, ActionType.SELECT_ALL_AT_ALL_LEVELS, null,
            ActionType.MODIFY_FURNITURE, ActionType.GROUP_FURNITURE, ActionType.UNGROUP_FURNITURE, ActionType.RESET_FURNITURE_ELEVATION, null,
            this.addItemActions, null, this.addTextStyleMenu, null, this.addBackgroundImageActions, null, this.addLevelActions]);
    }

    public buildView3DMenu(builder: JSPopupMenu.Builder): void {
        const ActionType = HomeView.ActionType;
        this.fill(builder, [ActionType.VIEW_FROM_TOP, ActionType.VIEW_FROM_OBSERVER, this.addPointOfViewActions, null, this.addDisplayActions]);
    }

    /** The menu of a touch screen: what the other menus hold, <code>fileTypes</code> first. The menus of the furniture list come with <code>listShown</code>. */
    public buildApplicationMenu(builder: JSPopupMenu.Builder, fileTypes: HomeActions.Type[], listShown: boolean): void {
        const ActionType = HomeView.ActionType;
        this.fill(builder, fileTypes);
        if (fileTypes.length > 0) {
            builder.addSeparator();
        }
        this.fill(builder, [ActionType.DELETE_SELECTION, ActionType.CUT, ActionType.COPY, ActionType.PASTE, ActionType.PASTE_TO_GROUP, ActionType.PASTE_STYLE, null,
            ActionType.SELECT_ALL, ActionType.SELECT_ALL_AT_ALL_LEVELS, null,
            ActionType.ADD_HOME_FURNITURE, ActionType.ADD_FURNITURE_TO_GROUP, null,
            ActionType.MODIFY_FURNITURE, ActionType.GROUP_FURNITURE, ActionType.UNGROUP_FURNITURE, this.addAlignMenu, ActionType.RESET_FURNITURE_ELEVATION]);
        if (listShown) {
            this.fill(builder, [this.addSortMenu, this.addColumnsMenu]);
        }
        this.fill(builder, [null,
            ActionType.SELECT, ActionType.CREATE_WALLS, ActionType.CREATE_ROOMS, ActionType.CREATE_POLYLINES,
            ActionType.CREATE_DIMENSION_LINES, ActionType.CREATE_LABELS, null,
            this.addItemActions, null, this.addBackgroundImageActions, null, this.addLevelActions, null,
            this.addPointOfViewActions, null, this.addDisplayActions, null, ActionType.ABOUT]);
    }

    /** The menu <code>name</code> of the menu bar. */
    public buildBarMenu(name: HomeMenus.BarMenu, builder: JSPopupMenu.Builder): void {
        const ActionType = HomeView.ActionType;
        switch (name) {
            case "FILE_MENU":
                this.fill(builder, [ActionType.NEW_HOME, ActionType.OPEN, "OPEN_FROM_COMPUTER", null, ActionType.SAVE, ActionType.SAVE_AS, "SAVE_TO_COMPUTER", "EXPORT_TO_DXF", null, ActionType.PREFERENCES]);
                break;
            case "EDIT_MENU":
                this.fill(builder, [ActionType.UNDO, ActionType.REDO, null,
                    ActionType.CUT, ActionType.COPY, ActionType.PASTE, ActionType.PASTE_TO_GROUP, ActionType.PASTE_STYLE, null,
                    ActionType.DELETE_SELECTION, ActionType.SELECT_ALL, ActionType.SELECT_ALL_AT_ALL_LEVELS]);
                break;
            case "FURNITURE_MENU":
                this.fill(builder, [ActionType.ADD_HOME_FURNITURE, ActionType.ADD_FURNITURE_TO_GROUP, ActionType.MODIFY_FURNITURE, ActionType.GROUP_FURNITURE,
                    ActionType.UNGROUP_FURNITURE, null, this.addAlignMenu, ActionType.RESET_FURNITURE_ELEVATION, null,
                    ActionType.IMPORT_FURNITURE, ActionType.IMPORT_TEXTURE, null, this.addSortMenu, this.addColumnsMenu, null, ActionType.EXPORT_TO_CSV, null]);
                this.addCatalogAction(builder, "MODIFY_CATALOG_FURNITURE");
                this.addCatalogAction(builder, "IMPORT_FURNITURE_TO_CATALOG");
                break;
            case "PLAN_MENU":
                this.fill(builder, HomeActions.TOOLS.map((tool: HomeActions.Tool): HomeView.ActionType => tool.type));
                this.fill(builder, [null,
                    this.preferences.isMagnetismEnabled() ? ActionType.DISABLE_MAGNETISM : ActionType.ENABLE_MAGNETISM,
                    this.home.isBasePlanLocked() ? ActionType.UNLOCK_BASE_PLAN : ActionType.LOCK_BASE_PLAN,
                    ActionType.FLIP_HORIZONTALLY, ActionType.FLIP_VERTICALLY, null, this.addItemActions, this.addTextStyleMenu, null,
                    this.firstUsable(ActionType.IMPORT_BACKGROUND_IMAGE, ActionType.MODIFY_BACKGROUND_IMAGE),
                    this.firstUsable(ActionType.HIDE_BACKGROUND_IMAGE, ActionType.SHOW_BACKGROUND_IMAGE), ActionType.DELETE_BACKGROUND_IMAGE, null,
                    this.addLevelActions, null, ActionType.ZOOM_IN, ActionType.ZOOM_OUT]);
                break;
            case "VIEW_3D_MENU":
                this.fill(builder, [ActionType.VIEW_FROM_TOP, ActionType.VIEW_FROM_OBSERVER, this.addPointOfViewActions, null, this.addDisplayActions]);
                break;
            case "HELP_MENU":
                this.fill(builder, [ActionType.ABOUT]);
                break;
        }
    }

    /** One item for two actions of which one stands for the other: the first, unless it is disabled and the second is not. */
    private firstUsable(first: HomeView.ActionType, second: HomeView.ActionType): HomeView.ActionType {
        return this.actions.get(first).isEnabled() || !this.actions.get(second).isEnabled() ? first : second;
    }

    /**
     * Adds an action of the catalogue's right-click menu to the menu bar. There it reads as the home's (Modify furniture..., Import furniture...): in the bar each has a
     * text of its own.
     */
    private addCatalogAction(builder: JSPopupMenu.Builder, name: "MODIFY_CATALOG_FURNITURE" | "IMPORT_FURNITURE_TO_CATALOG"): void {
        const item = this.addAction(builder, name);
        if (item != null) {
            item.label = this.preferences.getLocalizedString("HomePane", name + ".Popup");
        }
    }

    private readonly addItemActions = (builder: JSPopupMenu.Builder): void => {
        const ActionType = HomeView.ActionType;
        this.fill(builder, [ActionType.MODIFY_COMPASS, "JOIN_SHELLS", "TURN_SHELLS", ActionType.MODIFY_WALL, ActionType.JOIN_WALLS, ActionType.REVERSE_WALL_DIRECTION, ActionType.SPLIT_WALL,
            ActionType.MODIFY_ROOM, ActionType.MODIFY_POLYLINE, ActionType.MODIFY_DIMENSION_LINE, ActionType.MODIFY_LABEL]);
    };

    private readonly addBackgroundImageActions = (builder: JSPopupMenu.Builder): void => {
        const ActionType = HomeView.ActionType;
        this.fill(builder, [ActionType.IMPORT_BACKGROUND_IMAGE, ActionType.MODIFY_BACKGROUND_IMAGE, ActionType.HIDE_BACKGROUND_IMAGE,
            ActionType.SHOW_BACKGROUND_IMAGE, ActionType.DELETE_BACKGROUND_IMAGE]);
    };

    private readonly addLevelActions = (builder: JSPopupMenu.Builder): void => {
        const ActionType = HomeView.ActionType;
        this.fill(builder, [ActionType.ADD_LEVEL, ActionType.ADD_LEVEL_AT_SAME_ELEVATION, ActionType.MODIFY_LEVEL, ActionType.DELETE_LEVEL]);
    };

    private readonly addDisplayActions = (builder: JSPopupMenu.Builder): void => {
        const ActionType = HomeView.ActionType;
        this.fill(builder, [ActionType.DISPLAY_ALL_LEVELS, ActionType.DISPLAY_SELECTED_LEVEL, ActionType.MODIFY_3D_ATTRIBUTES]);
    };

    /** The menu bar shows the points of view and their deletion greyed when there are none, the other menus leave them out. */
    private readonly addPointOfViewActions = (builder: JSPopupMenu.Builder): void => {
        const ActionType = HomeView.ActionType;
        this.fill(builder, [ActionType.MODIFY_OBSERVER, ActionType.STORE_POINT_OF_VIEW]);
        const cameras = this.home.getStoredCameras();
        if (cameras.length > 0 || builder.menuBar) {
            builder.addSubMenu(this.getTitle("GO_TO_POINT_OF_VIEW"), (subMenu: JSPopupMenu.Builder): void => {
                for (const camera of cameras) {
                    subMenu.addMenuItem(HomeMenus.nameOf(camera), (): void => this.controller.getHomeController3D().goToCamera(camera));
                }
            });
            this.addAction(builder, ActionType.DELETE_POINTS_OF_VIEW);
        }
    };

    private static nameOf(camera: Camera): string {
        const name = camera.getName();
        return name == null ? "" : name;
    }

    private readonly addTextStyleMenu = (builder: JSPopupMenu.Builder): void => {
        const ActionType = HomeView.ActionType;
        builder.addSubMenu(this.getTitle("MODIFY_TEXT_STYLE"), (subMenu: JSPopupMenu.Builder): void => {
            this.fill(subMenu, [ActionType.INCREASE_TEXT_SIZE, ActionType.DECREASE_TEXT_SIZE]);
            for (const type of [ActionType.TOGGLE_BOLD_STYLE, ActionType.TOGGLE_ITALIC_STYLE]) {
                const item = this.addAction(subMenu, type);
                if (item != null && subMenu.menuBar) {
                    // Bold and italic are on or off: check boxes, marked as the tool bar's buttons are
                    item.mode = "checkbox";
                    item.selected = this.actions.get(type).isSelected();
                }
            }
        });
    };

    private readonly addAlignMenu = (builder: JSPopupMenu.Builder): void => {
        const ActionType = HomeView.ActionType;
        builder.addSubMenu(this.getTitle("ALIGN_OR_DISTRIBUTE_MENU"), (subMenu: JSPopupMenu.Builder): void =>
            this.fill(subMenu, [ActionType.ALIGN_FURNITURE_ON_TOP, ActionType.ALIGN_FURNITURE_ON_BOTTOM, ActionType.ALIGN_FURNITURE_ON_LEFT,
                ActionType.ALIGN_FURNITURE_ON_RIGHT, ActionType.ALIGN_FURNITURE_ON_FRONT_SIDE, ActionType.ALIGN_FURNITURE_ON_BACK_SIDE,
                ActionType.ALIGN_FURNITURE_ON_LEFT_SIDE, ActionType.ALIGN_FURNITURE_ON_RIGHT_SIDE, ActionType.ALIGN_FURNITURE_SIDE_BY_SIDE,
                ActionType.DISTRIBUTE_FURNITURE_HORIZONTALLY, ActionType.DISTRIBUTE_FURNITURE_VERTICALLY]));
    };

    private readonly addSortMenu = (builder: JSPopupMenu.Builder): void => {
        builder.addSubMenu(this.getTitle("SORT_HOME_FURNITURE_MENU"), (subMenu: JSPopupMenu.Builder): void => {
            for (const column of HomeActions.COLUMNS) {
                const action = this.actions.get(column.sort);
                if (action.isVisible()) {
                    subMenu.addRadioButtonItem(action.getText(AbstractAction.NAME), (): void => action.actionPerformed(), column.property === this.home.getFurnitureSortedProperty());
                }
            }
            subMenu.addSeparator();
            const descending = this.actions.get(HomeView.ActionType.SORT_HOME_FURNITURE_BY_DESCENDING_ORDER);
            subMenu.addCheckBoxItem(descending.getText(AbstractAction.NAME), (): void => descending.actionPerformed(), this.home.isFurnitureDescendingSorted());
        });
    };

    private readonly addColumnsMenu = (builder: JSPopupMenu.Builder): void => {
        builder.addSubMenu(this.getTitle("DISPLAY_HOME_FURNITURE_PROPERTY_MENU"), (subMenu: JSPopupMenu.Builder): void => {
            for (const column of HomeActions.COLUMNS) {
                const action = this.actions.get(column.display);
                if (action.isVisible()) {
                    subMenu.addCheckBoxItem(action.getText(AbstractAction.NAME), (): void => action.actionPerformed(), this.home.getFurnitureVisibleProperties().indexOf(column.property) >= 0);
                }
            }
        });
    };
}

namespace HomeMenus {
    export type BarMenu = "FILE_MENU" | "EDIT_MENU" | "FURNITURE_MENU" | "PLAN_MENU" | "VIEW_3D_MENU" | "HELP_MENU";

    export type Title = BarMenu | "ALIGN_OR_DISTRIBUTE_MENU" | "SORT_HOME_FURNITURE_MENU" | "DISPLAY_HOME_FURNITURE_PROPERTY_MENU" | "MODIFY_TEXT_STYLE" | "GO_TO_POINT_OF_VIEW";

    /** An action, null for a separator, or what adds several items. */
    export type Entry = HomeActions.Type | null | ((builder: JSPopupMenu.Builder) => void);

    export const BAR_MENUS: readonly BarMenu[] = ["FILE_MENU", "EDIT_MENU", "FURNITURE_MENU", "PLAN_MENU", "VIEW_3D_MENU", "HELP_MENU"];
}
