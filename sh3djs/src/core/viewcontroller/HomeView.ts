/*
 * Converted from the Sweet Home 3D 7.5 Java sources with JSweet 3.2.0 on 2026-11-22, modified for sweethome3djs-ts (docs/FORK.md).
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
 * The main view that displays a home.
 * @author Emmanuel Puybaret
 */
interface HomeView extends View {
    /**
     * Enables or disables the action matching <code>actionType</code>.
     */
    setEnabled(actionType: HomeView.ActionType, enabled: boolean): void;

    /**
     * Enables or disables the action matching <code>actionKey</code>.
     */
    setActionEnabled(actionKey: string, enabled: boolean): void;

    /**
     * Sets the name and tool tip of undo and redo actions. If a parameter is <code>null</code>,
     * the properties will be reset to their initial values.
     */
    setUndoRedoName(undoText: string | null, redoText: string | null): void;

    /**
     * Enables or disables transfer between components.
     */
    setTransferEnabled(enabled: boolean): void;

    /**
     * Detaches the given <code>view</code> from home view.
     */
    detachView(view: View): void;

    /**
     * Attaches the given <code>view</code> to home view.
     */
    attachView(view: View): void;

    /**
     * Displays a content chooser open dialog to choose the name of a home.
     */
    showOpenDialog(): string | null;

    /**
     * Displays a dialog that lets user choose what he wants
     * to do with a damaged home he tries to open it.
     */
    confirmOpenDamagedHome(homeName: string, damagedHome: Home, invalidContent: Content[]): HomeView.OpenDamagedHomeAnswer;

    /**
     * Displays a dialog to let the user choose a home example.
     */
    showNewHomeFromExampleDialog(): string | null;

    /**
     * Displays a content chooser open dialog to choose a language library.
     */
    showImportLanguageLibraryDialog(): string | null;

    /**
     * Displays a dialog that lets user choose whether he wants to overwrite
     * an existing language library or not.
     */
    confirmReplaceLanguageLibrary(languageLibraryName: string): boolean;

    /**
     * Displays a content chooser open dialog to choose a furniture library.
     */
    showImportFurnitureLibraryDialog(): string | null;

    /**
     * Displays a dialog that lets user choose whether he wants to overwrite
     * an existing furniture library or not.
     */
    confirmReplaceFurnitureLibrary(furnitureLibraryName: string): boolean;

    /**
     * Displays a content chooser open dialog to choose a textures library.
     */
    showImportTexturesLibraryDialog(): string | null;

    /**
     * Displays a dialog that lets user choose whether he wants to overwrite
     * an existing textures library or not.
     */
    confirmReplaceTexturesLibrary(texturesLibraryName: string): boolean;

    /**
     * Displays a dialog that lets user choose whether he wants to overwrite
     * an existing plug-in or not.
     */
    confirmReplacePlugin(pluginName: string): boolean;

    /**
     * Displays a content chooser save dialog to choose the name of a home.
     */
    showSaveDialog(homeName: string): string | null;

    /**
     * Displays a dialog that lets user choose whether he wants to save
     * the current home or not.
     * @return {@link SaveAnswer#SAVE} if user chose to save home,
     * {@link SaveAnswer#DO_NOT_SAVE} if user don't want to save home,
     * or {@link SaveAnswer#CANCEL} if doesn't want to continue current operation.
     */
    confirmSave(homeName: string): HomeView.SaveAnswer;

    /**
     * Displays a dialog that let user choose whether he wants to save
     * a home that was created with a newer version of Sweet Home 3D.
     * @return <code>true</code> if user confirmed to save.
     */
    confirmSaveNewerHome(homeName: string): boolean;

    /**
     * Displays a dialog that let user choose whether he wants to delete
     * the selected furniture from catalog or not.
     * @return <code>true</code> if user confirmed to delete.
     */
    confirmDeleteCatalogSelection(): boolean;

    /**
     * Displays a dialog that let user choose whether he wants to exit
     * application or not.
     * @return <code>true</code> if user confirmed to exit.
     */
    confirmExit(): boolean;

    /**
     * Displays <code>message</code> in an error message box.
     */
    showError(message: string): void;

    /**
     * Displays <code>message</code> in a message box.
     */
    showMessage(message: string): void;

    /**
     * Displays the tip matching <code>actionTipKey</code> and
     * returns <code>true</code> if the user chose not to display again the tip.
     */
    showActionTipMessage(actionTipKey: string): boolean;

    /**
     * Displays an about dialog.
     */
    showAboutDialog(): void;

    /**
     * Shows a print dialog to print the home displayed by this pane.
     * @return a print task to execute or <code>null</code> if the user canceled print.
     * The <code>call</code> method of the returned task may throw a
     * {@link RecorderException} exception if print failed
     * or an {@link InterruptedRecorderException}
     * exception if it was interrupted.
     */
    showPrintDialog(): (() => void) | null;

    /**
     * Shows a content chooser save dialog to print a home in a PDF file.
     */
    showPrintToPDFDialog(homeName: string): string | null;

    /**
     * Prints a home to a given PDF file. This method may be overridden
     * to write to another kind of output stream.
     * Caution !!! This method may be called from a threaded task.
     */
    printToPDF(pdfFile: string): void;

    /**
     * Shows a content chooser save dialog to export furniture list in a CSV file.
     */
    showExportToCSVDialog(name: string): string | null;

    /**
     * Exports furniture list to a given SVG file.
     * Caution !!! This method may be called from a threaded task.
     */
    exportToCSV(csvName: string): void;

    /**
     * Shows a content chooser save dialog to export a home plan in a SVG file.
     */
    showExportToSVGDialog(name: string): string | null;

    /**
     * Exports the plan objects to a given SVG file.
     * Caution !!! This method may be called from a threaded task.
     */
    exportToSVG(svgName: string): void;

    /**
     * Shows a content chooser save dialog to export a 3D home in a OBJ file.
     */
    showExportToOBJDialog(homeName: string): string | null;

    /**
     * Exports the 3D home objects to a given OBJ file.
     * Caution !!! This method may be called from a threaded task.
     */
    exportToOBJ(objFile: string): void;

    /**
     * Displays a dialog that lets the user choose a name for the current camera.
     */
    showStoreCameraDialog(cameraName: string): string | null;

    /**
     * Displays a dialog showing the list of cameras stored in home
     * and returns the ones selected by the user to be deleted.
     */
    showDeletedCamerasDialog(): Camera[] | null;

    /**
     * Returns <code>true</code> if clipboard contains data that
     * components are able to handle.
     */
    isClipboardEmpty(): boolean;

    /**
     * Returns the list of selectable items that are currently in clipboard
     * or <code>null</code> if clipboard doesn't contain any selectable item.
     */
    getClipboardItems(): Selectable[] | null;

    /**
     * Displays the given message and returns <code>false</code> if the user
     * doesn't want to be informed of the displayed updates and <code>showOnlyMessage</code> is <code>false</code>.
     */
    showUpdatesMessage(updatesMessage: string, showOnlyMessage: boolean): boolean;

    /**
     * Execute <code>runnable</code> asynchronously in the thread
     * that manages toolkit events.
     */
    invokeLater(runnable: () => void): void;
}

namespace HomeView {

    export const SORT_HOME_FURNITURE_ADDITIONAL_PROPERTY_ACTION_PREFIX: string = "SORT_HOME_FURNITURE_ADDITIONAL_PROPERTY_BY_";

    export const DISPLAY_HOME_FURNITURE_ADDITIONAL_PROPERTY_ACTION_PREFIX: string = "DISPLAY_HOME_FURNITURE_ADDITIONAL_PROPERTY_";

    /**
     * The actions proposed by the view to user.
     */
    export enum ActionType {
        NEW_HOME, NEW_HOME_FROM_EXAMPLE, CLOSE, OPEN, DELETE_RECENT_HOMES, SAVE, SAVE_AS, SAVE_AND_COMPRESS, PAGE_SETUP, PRINT_PREVIEW, PRINT, PRINT_TO_PDF, PREFERENCES, EXIT, UNDO, REDO, CUT, COPY, PASTE, PASTE_TO_GROUP, PASTE_STYLE, DELETE, SELECT_ALL, SELECT_ALL_AT_ALL_LEVELS, ADD_HOME_FURNITURE, ADD_FURNITURE_TO_GROUP, DELETE_HOME_FURNITURE, MODIFY_FURNITURE, IMPORT_FURNITURE, IMPORT_FURNITURE_LIBRARY, IMPORT_TEXTURE, IMPORT_TEXTURES_LIBRARY, SORT_HOME_FURNITURE_BY_CATALOG_ID, SORT_HOME_FURNITURE_BY_NAME, SORT_HOME_FURNITURE_BY_DESCRIPTION, SORT_HOME_FURNITURE_BY_CREATOR, SORT_HOME_FURNITURE_BY_LICENSE, SORT_HOME_FURNITURE_BY_WIDTH, SORT_HOME_FURNITURE_BY_DEPTH, SORT_HOME_FURNITURE_BY_HEIGHT, SORT_HOME_FURNITURE_BY_X, SORT_HOME_FURNITURE_BY_Y, SORT_HOME_FURNITURE_BY_ELEVATION, SORT_HOME_FURNITURE_BY_ANGLE, SORT_HOME_FURNITURE_BY_LEVEL, SORT_HOME_FURNITURE_BY_MODEL_SIZE, SORT_HOME_FURNITURE_BY_COLOR, SORT_HOME_FURNITURE_BY_TEXTURE, SORT_HOME_FURNITURE_BY_MOVABILITY, SORT_HOME_FURNITURE_BY_TYPE, SORT_HOME_FURNITURE_BY_VISIBILITY, SORT_HOME_FURNITURE_BY_PRICE, SORT_HOME_FURNITURE_BY_VALUE_ADDED_TAX_PERCENTAGE, SORT_HOME_FURNITURE_BY_VALUE_ADDED_TAX, SORT_HOME_FURNITURE_BY_PRICE_VALUE_ADDED_TAX_INCLUDED, SORT_HOME_FURNITURE_BY_DESCENDING_ORDER, DISPLAY_HOME_FURNITURE_CATALOG_ID, DISPLAY_HOME_FURNITURE_NAME, DISPLAY_HOME_FURNITURE_DESCRIPTION, DISPLAY_HOME_FURNITURE_CREATOR, DISPLAY_HOME_FURNITURE_LICENSE, DISPLAY_HOME_FURNITURE_WIDTH, DISPLAY_HOME_FURNITURE_DEPTH, DISPLAY_HOME_FURNITURE_HEIGHT, DISPLAY_HOME_FURNITURE_X, DISPLAY_HOME_FURNITURE_Y, DISPLAY_HOME_FURNITURE_ELEVATION, DISPLAY_HOME_FURNITURE_ANGLE, DISPLAY_HOME_FURNITURE_LEVEL, DISPLAY_HOME_FURNITURE_MODEL_SIZE, DISPLAY_HOME_FURNITURE_COLOR, DISPLAY_HOME_FURNITURE_TEXTURE, DISPLAY_HOME_FURNITURE_MOVABLE, DISPLAY_HOME_FURNITURE_DOOR_OR_WINDOW, DISPLAY_HOME_FURNITURE_VISIBLE, DISPLAY_HOME_FURNITURE_PRICE, DISPLAY_HOME_FURNITURE_VALUE_ADDED_TAX_PERCENTAGE, DISPLAY_HOME_FURNITURE_VALUE_ADDED_TAX, DISPLAY_HOME_FURNITURE_PRICE_VALUE_ADDED_TAX_INCLUDED, ALIGN_FURNITURE_ON_TOP, ALIGN_FURNITURE_ON_BOTTOM, ALIGN_FURNITURE_ON_LEFT, ALIGN_FURNITURE_ON_RIGHT, ALIGN_FURNITURE_ON_FRONT_SIDE, ALIGN_FURNITURE_ON_BACK_SIDE, ALIGN_FURNITURE_ON_LEFT_SIDE, ALIGN_FURNITURE_ON_RIGHT_SIDE, ALIGN_FURNITURE_SIDE_BY_SIDE, DISTRIBUTE_FURNITURE_HORIZONTALLY, DISTRIBUTE_FURNITURE_VERTICALLY, RESET_FURNITURE_ELEVATION, GROUP_FURNITURE, UNGROUP_FURNITURE, EXPORT_TO_CSV, SELECT, PAN, CREATE_WALLS, CREATE_ROOMS, CREATE_DIMENSION_LINES, CREATE_POLYLINES, CREATE_LABELS, DELETE_SELECTION, LOCK_BASE_PLAN, UNLOCK_BASE_PLAN, ENABLE_MAGNETISM, DISABLE_MAGNETISM, FLIP_HORIZONTALLY, FLIP_VERTICALLY, MODIFY_COMPASS, MODIFY_WALL, JOIN_WALLS, REVERSE_WALL_DIRECTION, SPLIT_WALL, MODIFY_ROOM, RECOMPUTE_ROOM_POINTS, ADD_ROOM_POINT, DELETE_ROOM_POINT, MODIFY_POLYLINE, MODIFY_DIMENSION_LINE, MODIFY_LABEL, INCREASE_TEXT_SIZE, DECREASE_TEXT_SIZE, TOGGLE_BOLD_STYLE, TOGGLE_ITALIC_STYLE, IMPORT_BACKGROUND_IMAGE, MODIFY_BACKGROUND_IMAGE, HIDE_BACKGROUND_IMAGE, SHOW_BACKGROUND_IMAGE, DELETE_BACKGROUND_IMAGE, ADD_LEVEL, ADD_LEVEL_AT_SAME_ELEVATION, MAKE_LEVEL_VIEWABLE, MAKE_LEVEL_UNVIEWABLE, MAKE_LEVEL_ONLY_VIEWABLE_ONE, MAKE_ALL_LEVELS_VIEWABLE, MODIFY_LEVEL, DELETE_LEVEL, ZOOM_OUT, ZOOM_IN, EXPORT_TO_SVG, SELECT_OBJECT, TOGGLE_SELECTION, VIEW_FROM_TOP, VIEW_FROM_OBSERVER, MODIFY_OBSERVER, STORE_POINT_OF_VIEW, DELETE_POINTS_OF_VIEW, CREATE_PHOTOS_AT_POINTS_OF_VIEW, DETACH_3D_VIEW, ATTACH_3D_VIEW, DISPLAY_ALL_LEVELS, DISPLAY_SELECTED_LEVEL, MODIFY_3D_ATTRIBUTES, CREATE_PHOTO, CREATE_VIDEO, EXPORT_TO_OBJ, HELP, ABOUT
    }

    export enum SaveAnswer {
        SAVE, CANCEL, DO_NOT_SAVE
    }

    export enum OpenDamagedHomeAnswer {
        REMOVE_DAMAGED_ITEMS, REPLACE_DAMAGED_ITEMS, DO_NOT_OPEN_HOME
    }
}
