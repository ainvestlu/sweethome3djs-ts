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
 * The actions of the home's pane by name: the ones of <code>HomeView.ActionType</code> and the ones this page adds. The menus, the tool bar and the keys run them.
 */
class HomeActions {
    private readonly home: Home;
    private readonly preferences: UserPreferences;
    private readonly controller: HomeController;
    private readonly clipboard: HomeClipboard;
    private readonly actions: { [name: string]: HomeAction | undefined } = {};

    public constructor(home: Home, preferences: UserPreferences, controller: HomeController, clipboard: HomeClipboard, view3D: View, showApplicationMenu: () => void) {
        this.home = home;
        this.preferences = preferences;
        this.controller = controller;
        this.clipboard = clipboard;
        this.addHomeActions(controller, clipboard);
        this.addFurnitureActions(controller, controller.getFurnitureController());
        this.addPlanActions(controller, controller.getPlanController());
        this.addView3DActions(controller, controller.getPlanController(), controller.getHomeController3D(), view3D);
        const ActionType = HomeView.ActionType;
        if (HomeActions.isComputerFiles(controller)) {
            // Actions of this page only (not Sweet Home 3D's): files that go to and come from the user's computer
            this.put("OPEN_FROM_COMPUTER", new HomeAction(preferences, "OPEN_FROM_COMPUTER", true, (): void => controller.openFromComputer()));
            this.put("SAVE_TO_COMPUTER", new HomeAction(preferences, "SAVE_TO_COMPUTER", true, (): void => controller.saveToComputer()));
        }
        this.put("EXPORT_TO_DXF", new HomeAction(preferences, "EXPORT_TO_DXF", true, (): void => this.exportToDxf()));
        this.addShellActions(controller);
        this.addCatalogActions(controller.getFurnitureCatalogController());
        this.add(ActionType.HELP, (): void => controller.help());
        this.add(ActionType.ABOUT, (): void => controller.about());
        const menu = new HomeAction(preferences, "SHOW_APPLICATION_MENU", true, (ev?: Event): void => {
            if (ev !== undefined) {
                // The page closes the open menu at each click that reaches it
                ev.stopPropagation();
                ev.preventDefault();
            }
            showApplicationMenu();
        });
        menu.putValue(AbstractAction.NAME, "SHOW_APPLICATION_MENU");
        menu.putValue(AbstractAction.SMALL_ICON, "menu.png");
        this.put("SHOW_APPLICATION_MENU", menu);

        this.get(ActionType.DISPLAY_HOME_FURNITURE_CATALOG_ID).setVisible(false);
        this.get(ActionType.SORT_HOME_FURNITURE_BY_CATALOG_ID).setVisible(false);
        this.updatePriceColumns();
        this.updateTaxColumns();
        this.addListeners();
    }

    public dispose(): void {
        this.preferences.removePropertyChangeListener("CURRENCY", this.updatePriceColumns);
        this.preferences.removePropertyChangeListener("VALUE_ADDED_TAX_ENABLED", this.updateTaxColumns);
    }

    public getActionMap(): { [name: string]: HomeAction | undefined } {
        return this.actions;
    }

    /** Returns the action of <code>type</code>, or null when this page has none. */
    public find(type: HomeActions.Type): HomeAction | null {
        const action = this.actions[HomeActions.nameOf(type)];
        return action === undefined ? null : action;
    }

    public get(type: HomeActions.Type): HomeAction {
        const action = this.find(type);
        if (action == null) {
            throw new IllegalArgumentError("No action " + HomeActions.nameOf(type));
        }
        return action;
    }

    public static nameOf(type: HomeActions.Type): string {
        return typeof type === "string" ? type : HomeView.ActionType[type];
    }

    /** Returns the enabled action whose shortcut is <code>keyStroke</code>, or null. */
    public findByKeyStroke(keyStroke: string): HomeAction | null {
        for (const name of Object.keys(this.actions)) {
            const action = this.actions[name];
            if (action !== undefined && action.isEnabled() && action.getValue(AbstractAction.ACCELERATOR_KEY) === keyStroke) {
                return action;
            }
        }
        return null;
    }

    private put(name: string, action: HomeAction): HomeAction {
        this.actions[name] = action;
        return action;
    }

    private add(type: HomeView.ActionType, perform: (() => void) | null = null): HomeAction {
        const name = HomeView.ActionType[type];
        return this.put(name, new HomeAction(this.preferences, name, false, perform));
    }

    private addHomeActions(controller: HomeController, clipboard: HomeClipboard): void {
        const ActionType = HomeView.ActionType;
        const home = this.home;
        this.add(ActionType.NEW_HOME, (): void => controller.newHome());
        this.add(ActionType.NEW_HOME_FROM_EXAMPLE, (): void => controller.newHomeFromExample());
        this.add(ActionType.OPEN, (): void => controller.open());
        this.add(ActionType.DELETE_RECENT_HOMES, (): void => controller.deleteRecentHomes());
        this.add(ActionType.CLOSE, (): void => controller.close());
        this.add(ActionType.SAVE, (): void => controller.save());
        this.add(ActionType.SAVE_AS, (): void => controller.saveAs());
        this.add(ActionType.SAVE_AND_COMPRESS, (): void => controller.saveAndCompress());
        this.add(ActionType.PAGE_SETUP, (): void => controller.setupPage());
        this.add(ActionType.PRINT_PREVIEW, (): void => controller.previewPrint());
        this.add(ActionType.PRINT, (): void => controller.print());
        this.add(ActionType.PRINT_TO_PDF, (): void => controller.printToPDF());
        this.add(ActionType.PREFERENCES, (): void => controller.editPreferences());
        this.add(ActionType.EXIT, (): void => controller.exit());
        this.add(ActionType.UNDO, (): void => controller.undo());
        this.add(ActionType.REDO, (): void => controller.redo());
        this.add(ActionType.CUT, (): void => {
            this.copySelection();
            controller.cut(home.getSelectedItems());
        });
        this.add(ActionType.COPY, (): void => this.copySelection());
        this.add(ActionType.PASTE, (): void => controller.paste(clipboard.copyItems()));
        this.add(ActionType.PASTE_TO_GROUP, (): void => controller.pasteToGroup());
        this.add(ActionType.PASTE_STYLE, (): void => controller.pasteStyle());
        this.add(ActionType.DELETE, (): void => controller.delete());
        this.add(ActionType.SELECT_ALL, (): void => controller.selectAll());
    }

    private addFurnitureActions(controller: HomeController, furniture: FurnitureController): void {
        const ActionType = HomeView.ActionType;
        const pieceWalls = new PieceWalls(this.home, this.preferences, controller);
        this.add(ActionType.ADD_HOME_FURNITURE, (): void =>
            pieceWalls.place(controller.getFurnitureCatalogController().getSelectedFurniture(), (): void => controller.addHomeFurniture()));
        this.add(ActionType.ADD_FURNITURE_TO_GROUP, (): void => controller.addFurnitureToGroup());
        this.add(ActionType.DELETE_HOME_FURNITURE, (): void => furniture.deleteSelection());
        this.add(ActionType.MODIFY_FURNITURE, (): void => controller.modifySelectedFurniture());
        this.add(ActionType.GROUP_FURNITURE, (): void => furniture.groupSelectedFurniture());
        this.add(ActionType.UNGROUP_FURNITURE, (): void => furniture.ungroupSelectedFurniture());
        this.add(ActionType.ALIGN_FURNITURE_ON_TOP, (): void => furniture.alignSelectedFurnitureOnTop());
        this.add(ActionType.ALIGN_FURNITURE_ON_BOTTOM, (): void => furniture.alignSelectedFurnitureOnBottom());
        this.add(ActionType.ALIGN_FURNITURE_ON_LEFT, (): void => furniture.alignSelectedFurnitureOnLeft());
        this.add(ActionType.ALIGN_FURNITURE_ON_RIGHT, (): void => furniture.alignSelectedFurnitureOnRight());
        this.add(ActionType.ALIGN_FURNITURE_ON_FRONT_SIDE, (): void => furniture.alignSelectedFurnitureOnFrontSide());
        this.add(ActionType.ALIGN_FURNITURE_ON_BACK_SIDE, (): void => furniture.alignSelectedFurnitureOnBackSide());
        this.add(ActionType.ALIGN_FURNITURE_ON_LEFT_SIDE, (): void => furniture.alignSelectedFurnitureOnLeftSide());
        this.add(ActionType.ALIGN_FURNITURE_ON_RIGHT_SIDE, (): void => furniture.alignSelectedFurnitureOnRightSide());
        this.add(ActionType.ALIGN_FURNITURE_SIDE_BY_SIDE, (): void => furniture.alignSelectedFurnitureSideBySide());
        this.add(ActionType.DISTRIBUTE_FURNITURE_HORIZONTALLY, (): void => furniture.distributeSelectedFurnitureHorizontally());
        this.add(ActionType.DISTRIBUTE_FURNITURE_VERTICALLY, (): void => furniture.distributeSelectedFurnitureVertically());
        this.add(ActionType.RESET_FURNITURE_ELEVATION, (): void => furniture.resetFurnitureElevation());
        this.add(ActionType.IMPORT_FURNITURE, (): void => controller.importFurniture());
        this.add(ActionType.IMPORT_FURNITURE_LIBRARY, (): void => controller.importFurnitureLibrary());
        this.add(ActionType.IMPORT_TEXTURE, (): void => controller.importTexture());
        this.add(ActionType.IMPORT_TEXTURES_LIBRARY, (): void => controller.importTexturesLibrary());
        for (const column of HomeActions.COLUMNS) {
            this.add(column.sort, (): void => furniture.toggleFurnitureSort(column.property));
        }
        this.add(ActionType.SORT_HOME_FURNITURE_BY_DESCENDING_ORDER, (): void => furniture.toggleFurnitureSortOrder());
        for (const column of HomeActions.COLUMNS) {
            this.add(column.display, (): void => furniture.toggleFurnitureVisibleProperty(column.property));
        }
        this.add(ActionType.EXPORT_TO_CSV, (): void => controller.exportToCSV());
    }

    private addPlanActions(controller: HomeController, plan: PlanController): void {
        const ActionType = HomeView.ActionType;
        const home = this.home;
        this.add(ActionType.SELECT_ALL_AT_ALL_LEVELS, (): void => plan.selectAllAtAllLevels());
        const modes: HomeAction[] = [];
        for (const tool of HomeActions.TOOLS) {
            this.add(tool.type, (): void => controller.setMode(tool.mode)).joinGroup(modes, plan.getMode() === tool.mode);
        }
        this.add(ActionType.DELETE_SELECTION, (): void => plan.deleteSelection());
        this.add(ActionType.LOCK_BASE_PLAN, (): void => plan.lockBasePlan());
        this.add(ActionType.UNLOCK_BASE_PLAN, (): void => plan.unlockBasePlan());
        this.add(ActionType.ENABLE_MAGNETISM, (): void => controller.enableMagnetism());
        this.add(ActionType.DISABLE_MAGNETISM, (): void => controller.disableMagnetism());
        this.add(ActionType.FLIP_HORIZONTALLY, (): void => plan.flipHorizontally());
        this.add(ActionType.FLIP_VERTICALLY, (): void => plan.flipVertically());
        this.add(ActionType.MODIFY_COMPASS, (): void => plan.modifyCompass());
        this.add(ActionType.MODIFY_WALL, (): void => plan.modifySelectedWalls());
        this.add(ActionType.MODIFY_ROOM, (): void => plan.modifySelectedRooms());
        this.add(ActionType.JOIN_WALLS, (): void => plan.joinSelectedWalls());
        this.add(ActionType.REVERSE_WALL_DIRECTION, (): void => plan.reverseSelectedWallsDirection());
        this.add(ActionType.SPLIT_WALL, (): void => plan.splitSelectedWall());
        this.add(ActionType.ADD_ROOM_POINT);
        this.add(ActionType.DELETE_ROOM_POINT);
        this.add(ActionType.MODIFY_POLYLINE, (): void => plan.modifySelectedPolylines());
        this.add(ActionType.MODIFY_DIMENSION_LINE, (): void => plan.modifySelectedDimensionLines());
        this.add(ActionType.MODIFY_LABEL, (): void => plan.modifySelectedLabels());
        this.add(ActionType.INCREASE_TEXT_SIZE, (): void => plan.increaseTextSize());
        this.add(ActionType.DECREASE_TEXT_SIZE, (): void => plan.decreaseTextSize());
        const bold = this.add(ActionType.TOGGLE_BOLD_STYLE, (): void => plan.toggleBoldStyle());
        const italic = this.add(ActionType.TOGGLE_ITALIC_STYLE, (): void => plan.toggleItalicStyle());
        home.addSelectionListener({
            selectionChanged: (): void => {
                bold.setSelected(this.isSelectionStyled((style: TextStyle): boolean => style.isBold()));
                italic.setSelected(this.isSelectionStyled((style: TextStyle): boolean => style.isItalic()));
            }
        });
        this.add(ActionType.IMPORT_BACKGROUND_IMAGE, (): void => controller.importBackgroundImage());
        this.add(ActionType.MODIFY_BACKGROUND_IMAGE, (): void => controller.modifyBackgroundImage());
        this.add(ActionType.HIDE_BACKGROUND_IMAGE, (): void => controller.hideBackgroundImage());
        this.add(ActionType.SHOW_BACKGROUND_IMAGE, (): void => controller.showBackgroundImage());
        this.add(ActionType.DELETE_BACKGROUND_IMAGE, (): void => controller.deleteBackgroundImage());
        this.add(ActionType.ADD_LEVEL, (): void => plan.addLevel());
        this.add(ActionType.ADD_LEVEL_AT_SAME_ELEVATION, (): void => plan.addLevelAtSameElevation());
        this.add(ActionType.MAKE_LEVEL_VIEWABLE, (): void => plan.toggleSelectedLevelViewability());
        this.add(ActionType.MAKE_LEVEL_UNVIEWABLE, (): void => plan.toggleSelectedLevelViewability());
        this.add(ActionType.MAKE_LEVEL_ONLY_VIEWABLE_ONE, (): void => plan.setSelectedLevelOnlyViewable());
        this.add(ActionType.MAKE_ALL_LEVELS_VIEWABLE, (): void => plan.setAllLevelsViewable());
        this.add(ActionType.MODIFY_LEVEL, (): void => plan.modifySelectedLevel());
        this.add(ActionType.DELETE_LEVEL, (): void => plan.deleteSelectedLevel());
        this.add(ActionType.ZOOM_IN, (): void => controller.zoomIn());
        this.add(ActionType.ZOOM_OUT, (): void => controller.zoomOut());
        this.add(ActionType.EXPORT_TO_SVG, (): void => controller.exportToSVG());
    }

    private addView3DActions(controller: HomeController, plan: PlanController, view3D: HomeController3D, view: View): void {
        const ActionType = HomeView.ActionType;
        const home = this.home;
        this.add(ActionType.SELECT_OBJECT);
        this.add(ActionType.TOGGLE_SELECTION);
        const cameras: HomeAction[] = [];
        const camera = home.getCamera();
        this.add(ActionType.VIEW_FROM_TOP, (): void => view3D.viewFromTop()).joinGroup(cameras, camera === home.getTopCamera());
        this.add(ActionType.VIEW_FROM_OBSERVER, (): void => view3D.viewFromObserver()).joinGroup(cameras, camera === home.getObserverCamera());
        this.add(ActionType.MODIFY_OBSERVER, (): void => plan.modifyObserverCamera());
        this.add(ActionType.STORE_POINT_OF_VIEW, (): void => controller.storeCamera());
        this.add(ActionType.DELETE_POINTS_OF_VIEW, (): void => controller.deleteCameras());
        this.add(ActionType.DETACH_3D_VIEW, (): void => controller.detachView(view));
        this.add(ActionType.ATTACH_3D_VIEW, (): void => controller.attachView(view));
        const levels: HomeAction[] = [];
        const allLevels = home.getEnvironment().isAllLevelsVisible();
        this.add(ActionType.DISPLAY_ALL_LEVELS, (): void => view3D.displayAllLevels()).joinGroup(levels, allLevels);
        this.add(ActionType.DISPLAY_SELECTED_LEVEL, (): void => view3D.displaySelectedLevel()).joinGroup(levels, !allLevels);
        this.add(ActionType.MODIFY_3D_ATTRIBUTES, (): void => view3D.modifyAttributes());
        this.add(ActionType.CREATE_PHOTO, (): void => controller.createPhoto());
        this.add(ActionType.CREATE_PHOTOS_AT_POINTS_OF_VIEW, (): void => controller.createPhotos());
        this.add(ActionType.CREATE_VIDEO, (): void => controller.createVideo());
        this.add(ActionType.EXPORT_TO_OBJ, (): void => controller.exportToOBJ());
    }

    /** The actions that join and turn containers: shown in a home that has some, and enabled when a selected one can be joined or turned. */
    private addShellActions(controller: HomeController): void {
        const joining = new ShellJoining(this.home, this.preferences, controller);
        const join = this.put("JOIN_SHELLS", new HomeAction(this.preferences, "JOIN_SHELLS", false, (): void => joining.join()));
        const turn = this.put("TURN_SHELLS", new HomeAction(this.preferences, "TURN_SHELLS", false, (): void => joining.turn()));
        const update = (): void => {
            const hasShells = this.home.getFurniture().some((piece: HomePieceOfFurniture): boolean => PieceShell.isShell(piece));
            join.setVisible(hasShells);
            join.setEnabled(joining.canJoin());
            turn.setVisible(hasShells);
            turn.setEnabled(joining.canTurn());
        };
        this.home.addSelectionListener({ selectionChanged: update });
        this.home.addFurnitureListener(update);
        controller.getUndoableEditSupport().addUndoableEditListener({ undoableEditHappened: update });
        update();
    }

    /**
     * The actions of the catalogue's popup menu: Sweet Home 3D's keys IMPORT_FURNITURE and MODIFY_FURNITURE name the actions of the home, so these two have names of
     * their own and take their label from the same resources.
     */
    private addCatalogActions(catalog: FurnitureCatalogController): void {
        this.put("IMPORT_FURNITURE_TO_CATALOG", new HomeAction(this.preferences, "IMPORT_FURNITURE", true, (): void => catalog.importFurniture()));
        const modify = this.put("MODIFY_CATALOG_FURNITURE", new HomeAction(this.preferences, "MODIFY_FURNITURE", false, (): void => catalog.modifySelectedFurniture()));
        const update = (): void => {
            const pieces = catalog.getSelectedFurniture();
            modify.setEnabled(pieces.length > 0 && pieces[0].isModifiable());
        };
        catalog.addSelectionListener({ selectionChanged: update });
        update();
    }

    /** Whether <code>controller</code> also reads and writes files of the user's computer, as the ones of this page do. */
    private static isComputerFiles(controller: object): controller is HomeActions.ComputerFiles {
        return "openFromComputer" in controller;
    }

    private copySelection(): void {
        this.clipboard.setItems(this.home.getSelectedItems());
        this.controller.enablePasteAction();
    }

    private addListeners(): void {
        const ActionType = HomeView.ActionType;
        const home = this.home;
        home.addPropertyChangeListener("CAMERA", (): void => {
            this.get(ActionType.VIEW_FROM_TOP).setSelected(home.getCamera() === home.getTopCamera());
            this.get(ActionType.VIEW_FROM_OBSERVER).setSelected(home.getCamera() === home.getObserverCamera());
        });
        home.getEnvironment().addPropertyChangeListener("ALL_LEVELS_VISIBLE", (): void => {
            const allLevels = home.getEnvironment().isAllLevelsVisible();
            this.get(ActionType.DISPLAY_ALL_LEVELS).setSelected(allLevels);
            this.get(ActionType.DISPLAY_SELECTED_LEVEL).setSelected(!allLevels);
        });
        this.preferences.addPropertyChangeListener("CURRENCY", this.updatePriceColumns);
        this.preferences.addPropertyChangeListener("VALUE_ADDED_TAX_ENABLED", this.updateTaxColumns);
        const plan = this.controller.getPlanController();
        plan.addPropertyChangeListener("MODE", {
            propertyChange: (): void => {
                const mode = plan.getMode();
                for (const tool of HomeActions.TOOLS) {
                    this.get(tool.type).setSelected(mode === tool.mode);
                }
            }
        });
    }

    private readonly updatePriceColumns = (): void => {
        const visible = this.preferences.getCurrency() != null;
        this.get(HomeView.ActionType.DISPLAY_HOME_FURNITURE_PRICE).setVisible(visible);
        this.get(HomeView.ActionType.SORT_HOME_FURNITURE_BY_PRICE).setVisible(visible);
    };

    private readonly updateTaxColumns = (): void => {
        const visible = this.preferences.isValueAddedTaxEnabled();
        for (const column of HomeActions.COLUMNS) {
            if (column.property.indexOf("VALUE_ADDED_TAX") >= 0) {
                this.get(column.display).setVisible(visible);
                this.get(column.sort).setVisible(visible);
            }
        }
    };

    /** Whether <code>has</code> answers true for the text styles of the selected items, as the menus and the tool bar show it. */
    private isSelectionStyled(has: (style: TextStyle) => boolean): boolean {
        let styled: boolean | null = null;
        for (const item of this.home.getSelectedItems()) {
            const styles = this.getTextStyles(item);
            if (styles.length > 0) {
                // null: the texts of the item differ
                const itemStyled = styles.every((style: TextStyle): boolean => has(style) === has(styles[0])) ? has(styles[0]) : null;
                if (styled == null) {
                    styled = itemStyled;
                } else if (itemStyled !== styled) {
                    return false;
                }
            }
        }
        return styled === true;
    }

    /** Returns the styles of the texts <code>item</code> shows in the plan, none for an item without a text. */
    private getTextStyles(item: Selectable): TextStyle[] {
        if (item instanceof Label) {
            return [this.styleOf(Label, item.getStyle())];
        }
        if (item instanceof HomePieceOfFurniture && item.isVisible()) {
            return [this.styleOf(HomePieceOfFurniture, item.getNameStyle())];
        }
        if (item instanceof Room) {
            return [this.styleOf(Room, item.getNameStyle()), this.styleOf(Room, item.getAreaStyle())];
        }
        return item instanceof DimensionLine ? [this.styleOf(DimensionLine, item.getLengthStyle())] : [];
    }

    /** Downloads the plan as a DXF file, named after the home. */
    private exportToDxf(): void {
        const name = ComputerFiles.homeNameFromFile(ComputerFiles.homeFileName(this.home.getName(), undefined, undefined));
        ComputerFiles.download(new Blob([DxfDrawing.toBytes(DxfPlan.of(this.home, this.preferences.getLanguage()))], {type: "application/dxf"}), name + ".dxf");
    }

    private styleOf(itemClass: ClassOf<Selectable>, style: TextStyle | null): TextStyle {
        return style == null ? this.preferences.getDefaultTextStyle(itemClass) : style;
    }
}

namespace HomeActions {
    /** The names of the actions this page adds to Sweet Home 3D's. */
    export type PageAction = "OPEN_FROM_COMPUTER" | "SAVE_TO_COMPUTER" | "EXPORT_TO_DXF" | "JOIN_SHELLS" | "TURN_SHELLS" | "IMPORT_FURNITURE_TO_CATALOG" | "MODIFY_CATALOG_FURNITURE" | "SHOW_APPLICATION_MENU";

    export type Type = HomeView.ActionType | PageAction;

    export interface ComputerFiles {
        openFromComputer(): void;
        saveToComputer(): void;
    }

    /** A column of the furniture list, with the actions that sort by it and that show it. */
    export interface Column {
        readonly property: string;
        readonly sort: HomeView.ActionType;
        readonly display: HomeView.ActionType;
    }

    /** A tool of the plan. */
    export interface Tool {
        readonly type: HomeView.ActionType;
        readonly mode: PlanController.Mode;
    }

    export const COLUMNS: readonly Column[] = [
        { property: "CATALOG_ID", sort: HomeView.ActionType.SORT_HOME_FURNITURE_BY_CATALOG_ID, display: HomeView.ActionType.DISPLAY_HOME_FURNITURE_CATALOG_ID },
        { property: "NAME", sort: HomeView.ActionType.SORT_HOME_FURNITURE_BY_NAME, display: HomeView.ActionType.DISPLAY_HOME_FURNITURE_NAME },
        { property: "DESCRIPTION", sort: HomeView.ActionType.SORT_HOME_FURNITURE_BY_DESCRIPTION, display: HomeView.ActionType.DISPLAY_HOME_FURNITURE_DESCRIPTION },
        { property: "CREATOR", sort: HomeView.ActionType.SORT_HOME_FURNITURE_BY_CREATOR, display: HomeView.ActionType.DISPLAY_HOME_FURNITURE_CREATOR },
        { property: "LICENSE", sort: HomeView.ActionType.SORT_HOME_FURNITURE_BY_LICENSE, display: HomeView.ActionType.DISPLAY_HOME_FURNITURE_LICENSE },
        { property: "WIDTH", sort: HomeView.ActionType.SORT_HOME_FURNITURE_BY_WIDTH, display: HomeView.ActionType.DISPLAY_HOME_FURNITURE_WIDTH },
        { property: "DEPTH", sort: HomeView.ActionType.SORT_HOME_FURNITURE_BY_DEPTH, display: HomeView.ActionType.DISPLAY_HOME_FURNITURE_DEPTH },
        { property: "HEIGHT", sort: HomeView.ActionType.SORT_HOME_FURNITURE_BY_HEIGHT, display: HomeView.ActionType.DISPLAY_HOME_FURNITURE_HEIGHT },
        { property: "X", sort: HomeView.ActionType.SORT_HOME_FURNITURE_BY_X, display: HomeView.ActionType.DISPLAY_HOME_FURNITURE_X },
        { property: "Y", sort: HomeView.ActionType.SORT_HOME_FURNITURE_BY_Y, display: HomeView.ActionType.DISPLAY_HOME_FURNITURE_Y },
        { property: "ELEVATION", sort: HomeView.ActionType.SORT_HOME_FURNITURE_BY_ELEVATION, display: HomeView.ActionType.DISPLAY_HOME_FURNITURE_ELEVATION },
        { property: "ANGLE", sort: HomeView.ActionType.SORT_HOME_FURNITURE_BY_ANGLE, display: HomeView.ActionType.DISPLAY_HOME_FURNITURE_ANGLE },
        { property: "LEVEL", sort: HomeView.ActionType.SORT_HOME_FURNITURE_BY_LEVEL, display: HomeView.ActionType.DISPLAY_HOME_FURNITURE_LEVEL },
        { property: "MODEL_SIZE", sort: HomeView.ActionType.SORT_HOME_FURNITURE_BY_MODEL_SIZE, display: HomeView.ActionType.DISPLAY_HOME_FURNITURE_MODEL_SIZE },
        { property: "COLOR", sort: HomeView.ActionType.SORT_HOME_FURNITURE_BY_COLOR, display: HomeView.ActionType.DISPLAY_HOME_FURNITURE_COLOR },
        { property: "TEXTURE", sort: HomeView.ActionType.SORT_HOME_FURNITURE_BY_TEXTURE, display: HomeView.ActionType.DISPLAY_HOME_FURNITURE_TEXTURE },
        { property: "MOVABLE", sort: HomeView.ActionType.SORT_HOME_FURNITURE_BY_MOVABILITY, display: HomeView.ActionType.DISPLAY_HOME_FURNITURE_MOVABLE },
        { property: "DOOR_OR_WINDOW", sort: HomeView.ActionType.SORT_HOME_FURNITURE_BY_TYPE, display: HomeView.ActionType.DISPLAY_HOME_FURNITURE_DOOR_OR_WINDOW },
        { property: "VISIBLE", sort: HomeView.ActionType.SORT_HOME_FURNITURE_BY_VISIBILITY, display: HomeView.ActionType.DISPLAY_HOME_FURNITURE_VISIBLE },
        { property: "PRICE", sort: HomeView.ActionType.SORT_HOME_FURNITURE_BY_PRICE, display: HomeView.ActionType.DISPLAY_HOME_FURNITURE_PRICE },
        { property: "VALUE_ADDED_TAX_PERCENTAGE", sort: HomeView.ActionType.SORT_HOME_FURNITURE_BY_VALUE_ADDED_TAX_PERCENTAGE, display: HomeView.ActionType.DISPLAY_HOME_FURNITURE_VALUE_ADDED_TAX_PERCENTAGE },
        { property: "VALUE_ADDED_TAX", sort: HomeView.ActionType.SORT_HOME_FURNITURE_BY_VALUE_ADDED_TAX, display: HomeView.ActionType.DISPLAY_HOME_FURNITURE_VALUE_ADDED_TAX },
        { property: "PRICE_VALUE_ADDED_TAX_INCLUDED", sort: HomeView.ActionType.SORT_HOME_FURNITURE_BY_PRICE_VALUE_ADDED_TAX_INCLUDED, display: HomeView.ActionType.DISPLAY_HOME_FURNITURE_PRICE_VALUE_ADDED_TAX_INCLUDED }
    ];

    export const TOOLS: readonly Tool[] = [
        { type: HomeView.ActionType.SELECT, mode: PlanController.Mode.SELECTION },
        { type: HomeView.ActionType.PAN, mode: PlanController.Mode.PANNING },
        { type: HomeView.ActionType.CREATE_WALLS, mode: PlanController.Mode.WALL_CREATION },
        { type: HomeView.ActionType.CREATE_ROOMS, mode: PlanController.Mode.ROOM_CREATION },
        { type: HomeView.ActionType.CREATE_POLYLINES, mode: PlanController.Mode.POLYLINE_CREATION },
        { type: HomeView.ActionType.CREATE_DIMENSION_LINES, mode: PlanController.Mode.DIMENSION_LINE_CREATION },
        { type: HomeView.ActionType.CREATE_LABELS, mode: PlanController.Mode.LABEL_CREATION }
    ];
}
