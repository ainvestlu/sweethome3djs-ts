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
 * @class
 */
interface HomeView extends View {
    /**
     * Enables or disables the action matching <code>actionType</code>.
     * @param {HomeView.ActionType} actionType
     * @param {boolean} enabled
     */
    setEnabled(actionType: HomeView.ActionType, enabled: boolean): void;

    /**
     * Enables or disables the action matching <code>actionKey</code>.
     * @param {string} actionKey
     * @param {boolean} enabled
     */
    setActionEnabled(actionKey: string, enabled: boolean): void;

    /**
     * Sets the name and tool tip of undo and redo actions. If a parameter is <code>null</code>,
     * the properties will be reset to their initial values.
     * @param {string} undoText
     * @param {string} redoText
     */
    setUndoRedoName(undoText: string | null, redoText: string | null): void;

    /**
     * Enables or disables transfer between components.
     * @param {boolean} enabled
     */
    setTransferEnabled(enabled: boolean): void;

    /**
     * Detaches the given <code>view</code> from home view.
     * @param {Object} view
     */
    detachView(view: View): void;

    /**
     * Attaches the given <code>view</code> to home view.
     * @param {Object} view
     */
    attachView(view: View): void;

    /**
     * Displays a content chooser open dialog to choose the name of a home.
     * @return {string}
     */
    showOpenDialog(): string;

    /**
     * Displays a dialog that lets user choose what he wants
     * to do with a damaged home he tries to open it.
     * @param {string} homeName
     * @param {Home} damagedHome
     * @param {*[]} invalidContent
     * @return {HomeView.OpenDamagedHomeAnswer}
     */
    confirmOpenDamagedHome(homeName: string, damagedHome: Home, invalidContent: Array<Content>): HomeView.OpenDamagedHomeAnswer;

    /**
     * Displays a dialog to let the user choose a home example.
     * @return {string}
     */
    showNewHomeFromExampleDialog(): string;

    /**
     * Displays a content chooser open dialog to choose a language library.
     * @return {string}
     */
    showImportLanguageLibraryDialog(): string;

    /**
     * Displays a dialog that lets user choose whether he wants to overwrite
     * an existing language library or not.
     * @param {string} languageLibraryName
     * @return {boolean}
     */
    confirmReplaceLanguageLibrary(languageLibraryName: string): boolean;

    /**
     * Displays a content chooser open dialog to choose a furniture library.
     * @return {string}
     */
    showImportFurnitureLibraryDialog(): string;

    /**
     * Displays a dialog that lets user choose whether he wants to overwrite
     * an existing furniture library or not.
     * @param {string} furnitureLibraryName
     * @return {boolean}
     */
    confirmReplaceFurnitureLibrary(furnitureLibraryName: string): boolean;

    /**
     * Displays a content chooser open dialog to choose a textures library.
     * @return {string}
     */
    showImportTexturesLibraryDialog(): string;

    /**
     * Displays a dialog that lets user choose whether he wants to overwrite
     * an existing textures library or not.
     * @param {string} texturesLibraryName
     * @return {boolean}
     */
    confirmReplaceTexturesLibrary(texturesLibraryName: string): boolean;

    /**
     * Displays a dialog that lets user choose whether he wants to overwrite
     * an existing plug-in or not.
     * @param {string} pluginName
     * @return {boolean}
     */
    confirmReplacePlugin(pluginName: string): boolean;

    /**
     * Displays a content chooser save dialog to choose the name of a home.
     * @param {string} homeName
     * @return {string}
     */
    showSaveDialog(homeName: string): string;

    /**
     * Displays a dialog that lets user choose whether he wants to save
     * the current home or not.
     * @return {HomeView.SaveAnswer} {@link SaveAnswer#SAVE} if user chose to save home,
     * {@link SaveAnswer#DO_NOT_SAVE} if user don't want to save home,
     * or {@link SaveAnswer#CANCEL} if doesn't want to continue current operation.
     * @param {string} homeName
     */
    confirmSave(homeName: string): HomeView.SaveAnswer;

    /**
     * Displays a dialog that let user choose whether he wants to save
     * a home that was created with a newer version of Sweet Home 3D.
     * @return {boolean} <code>true</code> if user confirmed to save.
     * @param {string} homeName
     */
    confirmSaveNewerHome(homeName: string): boolean;

    /**
     * Displays a dialog that let user choose whether he wants to delete
     * the selected furniture from catalog or not.
     * @return {boolean} <code>true</code> if user confirmed to delete.
     */
    confirmDeleteCatalogSelection(): boolean;

    /**
     * Displays a dialog that let user choose whether he wants to exit
     * application or not.
     * @return {boolean} <code>true</code> if user confirmed to exit.
     */
    confirmExit(): boolean;

    /**
     * Displays <code>message</code> in an error message box.
     * @param {string} message
     */
    showError(message: string): void;

    /**
     * Displays <code>message</code> in a message box.
     * @param {string} message
     */
    showMessage(message: string): void;

    /**
     * Displays the tip matching <code>actionTipKey</code> and
     * returns <code>true</code> if the user chose not to display again the tip.
     * @param {string} actionTipKey
     * @return {boolean}
     */
    showActionTipMessage(actionTipKey: string): boolean;

    /**
     * Displays an about dialog.
     */
    showAboutDialog(): void;

    /**
     * Shows a print dialog to print the home displayed by this pane.
     * @return {() => void} a print task to execute or <code>null</code> if the user canceled print.
     * The <code>call</code> method of the returned task may throw a
     * {@link RecorderException} exception if print failed
     * or an {@link InterruptedRecorderException}
     * exception if it was interrupted.
     */
    showPrintDialog(): (() => void) | null;

    /**
     * Shows a content chooser save dialog to print a home in a PDF file.
     * @param {string} homeName
     * @return {string}
     */
    showPrintToPDFDialog(homeName: string): string;

    /**
     * Prints a home to a given PDF file. This method may be overridden
     * to write to another kind of output stream.
     * Caution !!! This method may be called from a threaded task.
     * @param {string} pdfFile
     */
    printToPDF(pdfFile: string): void;

    /**
     * Shows a content chooser save dialog to export furniture list in a CSV file.
     * @param {string} name
     * @return {string}
     */
    showExportToCSVDialog(name: string): string;

    /**
     * Exports furniture list to a given SVG file.
     * Caution !!! This method may be called from a threaded task.
     * @param {string} csvName
     */
    exportToCSV(csvName: string): void;

    /**
     * Shows a content chooser save dialog to export a home plan in a SVG file.
     * @param {string} name
     * @return {string}
     */
    showExportToSVGDialog(name: string): string;

    /**
     * Exports the plan objects to a given SVG file.
     * Caution !!! This method may be called from a threaded task.
     * @param {string} svgName
     */
    exportToSVG(svgName: string): void;

    /**
     * Shows a content chooser save dialog to export a 3D home in a OBJ file.
     * @param {string} homeName
     * @return {string}
     */
    showExportToOBJDialog(homeName: string): string;

    /**
     * Exports the 3D home objects to a given OBJ file.
     * Caution !!! This method may be called from a threaded task.
     * @param {string} objFile
     */
    exportToOBJ(objFile: string): void;

    /**
     * Displays a dialog that lets the user choose a name for the current camera.
     * @param {string} cameraName
     * @return {string}
     */
    showStoreCameraDialog(cameraName: string): string;

    /**
     * Displays a dialog showing the list of cameras stored in home
     * and returns the ones selected by the user to be deleted.
     * @return {Camera[]}
     */
    showDeletedCamerasDialog(): Array<Camera>;

    /**
     * Returns <code>true</code> if clipboard contains data that
     * components are able to handle.
     * @return {boolean}
     */
    isClipboardEmpty(): boolean;

    /**
     * Returns the list of selectable items that are currently in clipboard
     * or <code>null</code> if clipboard doesn't contain any selectable item.
     * @return {*[]}
     */
    getClipboardItems(): Array<Selectable> | null;

    /**
     * Displays the given message and returns <code>false</code> if the user
     * doesn't want to be informed of the displayed updates and <code>showOnlyMessage</code> is <code>false</code>.
     * @param {string} updatesMessage
     * @param {boolean} showOnlyMessage
     * @return {boolean}
     */
    showUpdatesMessage(updatesMessage: string, showOnlyMessage: boolean): boolean;

    /**
     * Execute <code>runnable</code> asynchronously in the thread
     * that manages toolkit events.
     * @param {() => void} runnable
     */
    invokeLater(runnable: () => void): void;
}

namespace HomeView {

    export const SORT_HOME_FURNITURE_ADDITIONAL_PROPERTY_ACTION_PREFIX: string = "SORT_HOME_FURNITURE_ADDITIONAL_PROPERTY_BY_";

    export const DISPLAY_HOME_FURNITURE_ADDITIONAL_PROPERTY_ACTION_PREFIX: string = "DISPLAY_HOME_FURNITURE_ADDITIONAL_PROPERTY_";
}


namespace HomeView {

    /**
     * The actions proposed by the view to user.
     * @enum
     * @property {HomeView.ActionType} NEW_HOME
     * @property {HomeView.ActionType} NEW_HOME_FROM_EXAMPLE
     * @property {HomeView.ActionType} CLOSE
     * @property {HomeView.ActionType} OPEN
     * @property {HomeView.ActionType} DELETE_RECENT_HOMES
     * @property {HomeView.ActionType} SAVE
     * @property {HomeView.ActionType} SAVE_AS
     * @property {HomeView.ActionType} SAVE_AND_COMPRESS
     * @property {HomeView.ActionType} PAGE_SETUP
     * @property {HomeView.ActionType} PRINT_PREVIEW
     * @property {HomeView.ActionType} PRINT
     * @property {HomeView.ActionType} PRINT_TO_PDF
     * @property {HomeView.ActionType} PREFERENCES
     * @property {HomeView.ActionType} EXIT
     * @property {HomeView.ActionType} UNDO
     * @property {HomeView.ActionType} REDO
     * @property {HomeView.ActionType} CUT
     * @property {HomeView.ActionType} COPY
     * @property {HomeView.ActionType} PASTE
     * @property {HomeView.ActionType} PASTE_TO_GROUP
     * @property {HomeView.ActionType} PASTE_STYLE
     * @property {HomeView.ActionType} DELETE
     * @property {HomeView.ActionType} SELECT_ALL
     * @property {HomeView.ActionType} SELECT_ALL_AT_ALL_LEVELS
     * @property {HomeView.ActionType} ADD_HOME_FURNITURE
     * @property {HomeView.ActionType} ADD_FURNITURE_TO_GROUP
     * @property {HomeView.ActionType} DELETE_HOME_FURNITURE
     * @property {HomeView.ActionType} MODIFY_FURNITURE
     * @property {HomeView.ActionType} IMPORT_FURNITURE
     * @property {HomeView.ActionType} IMPORT_FURNITURE_LIBRARY
     * @property {HomeView.ActionType} IMPORT_TEXTURE
     * @property {HomeView.ActionType} IMPORT_TEXTURES_LIBRARY
     * @property {HomeView.ActionType} SORT_HOME_FURNITURE_BY_CATALOG_ID
     * @property {HomeView.ActionType} SORT_HOME_FURNITURE_BY_NAME
     * @property {HomeView.ActionType} SORT_HOME_FURNITURE_BY_DESCRIPTION
     * @property {HomeView.ActionType} SORT_HOME_FURNITURE_BY_CREATOR
     * @property {HomeView.ActionType} SORT_HOME_FURNITURE_BY_LICENSE
     * @property {HomeView.ActionType} SORT_HOME_FURNITURE_BY_WIDTH
     * @property {HomeView.ActionType} SORT_HOME_FURNITURE_BY_DEPTH
     * @property {HomeView.ActionType} SORT_HOME_FURNITURE_BY_HEIGHT
     * @property {HomeView.ActionType} SORT_HOME_FURNITURE_BY_X
     * @property {HomeView.ActionType} SORT_HOME_FURNITURE_BY_Y
     * @property {HomeView.ActionType} SORT_HOME_FURNITURE_BY_ELEVATION
     * @property {HomeView.ActionType} SORT_HOME_FURNITURE_BY_ANGLE
     * @property {HomeView.ActionType} SORT_HOME_FURNITURE_BY_LEVEL
     * @property {HomeView.ActionType} SORT_HOME_FURNITURE_BY_MODEL_SIZE
     * @property {HomeView.ActionType} SORT_HOME_FURNITURE_BY_COLOR
     * @property {HomeView.ActionType} SORT_HOME_FURNITURE_BY_TEXTURE
     * @property {HomeView.ActionType} SORT_HOME_FURNITURE_BY_MOVABILITY
     * @property {HomeView.ActionType} SORT_HOME_FURNITURE_BY_TYPE
     * @property {HomeView.ActionType} SORT_HOME_FURNITURE_BY_VISIBILITY
     * @property {HomeView.ActionType} SORT_HOME_FURNITURE_BY_PRICE
     * @property {HomeView.ActionType} SORT_HOME_FURNITURE_BY_VALUE_ADDED_TAX_PERCENTAGE
     * @property {HomeView.ActionType} SORT_HOME_FURNITURE_BY_VALUE_ADDED_TAX
     * @property {HomeView.ActionType} SORT_HOME_FURNITURE_BY_PRICE_VALUE_ADDED_TAX_INCLUDED
     * @property {HomeView.ActionType} SORT_HOME_FURNITURE_BY_DESCENDING_ORDER
     * @property {HomeView.ActionType} DISPLAY_HOME_FURNITURE_CATALOG_ID
     * @property {HomeView.ActionType} DISPLAY_HOME_FURNITURE_NAME
     * @property {HomeView.ActionType} DISPLAY_HOME_FURNITURE_DESCRIPTION
     * @property {HomeView.ActionType} DISPLAY_HOME_FURNITURE_CREATOR
     * @property {HomeView.ActionType} DISPLAY_HOME_FURNITURE_LICENSE
     * @property {HomeView.ActionType} DISPLAY_HOME_FURNITURE_WIDTH
     * @property {HomeView.ActionType} DISPLAY_HOME_FURNITURE_DEPTH
     * @property {HomeView.ActionType} DISPLAY_HOME_FURNITURE_HEIGHT
     * @property {HomeView.ActionType} DISPLAY_HOME_FURNITURE_X
     * @property {HomeView.ActionType} DISPLAY_HOME_FURNITURE_Y
     * @property {HomeView.ActionType} DISPLAY_HOME_FURNITURE_ELEVATION
     * @property {HomeView.ActionType} DISPLAY_HOME_FURNITURE_ANGLE
     * @property {HomeView.ActionType} DISPLAY_HOME_FURNITURE_LEVEL
     * @property {HomeView.ActionType} DISPLAY_HOME_FURNITURE_MODEL_SIZE
     * @property {HomeView.ActionType} DISPLAY_HOME_FURNITURE_COLOR
     * @property {HomeView.ActionType} DISPLAY_HOME_FURNITURE_TEXTURE
     * @property {HomeView.ActionType} DISPLAY_HOME_FURNITURE_MOVABLE
     * @property {HomeView.ActionType} DISPLAY_HOME_FURNITURE_DOOR_OR_WINDOW
     * @property {HomeView.ActionType} DISPLAY_HOME_FURNITURE_VISIBLE
     * @property {HomeView.ActionType} DISPLAY_HOME_FURNITURE_PRICE
     * @property {HomeView.ActionType} DISPLAY_HOME_FURNITURE_VALUE_ADDED_TAX_PERCENTAGE
     * @property {HomeView.ActionType} DISPLAY_HOME_FURNITURE_VALUE_ADDED_TAX
     * @property {HomeView.ActionType} DISPLAY_HOME_FURNITURE_PRICE_VALUE_ADDED_TAX_INCLUDED
     * @property {HomeView.ActionType} ALIGN_FURNITURE_ON_TOP
     * @property {HomeView.ActionType} ALIGN_FURNITURE_ON_BOTTOM
     * @property {HomeView.ActionType} ALIGN_FURNITURE_ON_LEFT
     * @property {HomeView.ActionType} ALIGN_FURNITURE_ON_RIGHT
     * @property {HomeView.ActionType} ALIGN_FURNITURE_ON_FRONT_SIDE
     * @property {HomeView.ActionType} ALIGN_FURNITURE_ON_BACK_SIDE
     * @property {HomeView.ActionType} ALIGN_FURNITURE_ON_LEFT_SIDE
     * @property {HomeView.ActionType} ALIGN_FURNITURE_ON_RIGHT_SIDE
     * @property {HomeView.ActionType} ALIGN_FURNITURE_SIDE_BY_SIDE
     * @property {HomeView.ActionType} DISTRIBUTE_FURNITURE_HORIZONTALLY
     * @property {HomeView.ActionType} DISTRIBUTE_FURNITURE_VERTICALLY
     * @property {HomeView.ActionType} RESET_FURNITURE_ELEVATION
     * @property {HomeView.ActionType} GROUP_FURNITURE
     * @property {HomeView.ActionType} UNGROUP_FURNITURE
     * @property {HomeView.ActionType} EXPORT_TO_CSV
     * @property {HomeView.ActionType} SELECT
     * @property {HomeView.ActionType} PAN
     * @property {HomeView.ActionType} CREATE_WALLS
     * @property {HomeView.ActionType} CREATE_ROOMS
     * @property {HomeView.ActionType} CREATE_DIMENSION_LINES
     * @property {HomeView.ActionType} CREATE_POLYLINES
     * @property {HomeView.ActionType} CREATE_LABELS
     * @property {HomeView.ActionType} DELETE_SELECTION
     * @property {HomeView.ActionType} LOCK_BASE_PLAN
     * @property {HomeView.ActionType} UNLOCK_BASE_PLAN
     * @property {HomeView.ActionType} ENABLE_MAGNETISM
     * @property {HomeView.ActionType} DISABLE_MAGNETISM
     * @property {HomeView.ActionType} FLIP_HORIZONTALLY
     * @property {HomeView.ActionType} FLIP_VERTICALLY
     * @property {HomeView.ActionType} MODIFY_COMPASS
     * @property {HomeView.ActionType} MODIFY_WALL
     * @property {HomeView.ActionType} JOIN_WALLS
     * @property {HomeView.ActionType} REVERSE_WALL_DIRECTION
     * @property {HomeView.ActionType} SPLIT_WALL
     * @property {HomeView.ActionType} MODIFY_ROOM
     * @property {HomeView.ActionType} RECOMPUTE_ROOM_POINTS
     * @property {HomeView.ActionType} ADD_ROOM_POINT
     * @property {HomeView.ActionType} DELETE_ROOM_POINT
     * @property {HomeView.ActionType} MODIFY_POLYLINE
     * @property {HomeView.ActionType} MODIFY_DIMENSION_LINE
     * @property {HomeView.ActionType} MODIFY_LABEL
     * @property {HomeView.ActionType} INCREASE_TEXT_SIZE
     * @property {HomeView.ActionType} DECREASE_TEXT_SIZE
     * @property {HomeView.ActionType} TOGGLE_BOLD_STYLE
     * @property {HomeView.ActionType} TOGGLE_ITALIC_STYLE
     * @property {HomeView.ActionType} IMPORT_BACKGROUND_IMAGE
     * @property {HomeView.ActionType} MODIFY_BACKGROUND_IMAGE
     * @property {HomeView.ActionType} HIDE_BACKGROUND_IMAGE
     * @property {HomeView.ActionType} SHOW_BACKGROUND_IMAGE
     * @property {HomeView.ActionType} DELETE_BACKGROUND_IMAGE
     * @property {HomeView.ActionType} ADD_LEVEL
     * @property {HomeView.ActionType} ADD_LEVEL_AT_SAME_ELEVATION
     * @property {HomeView.ActionType} MAKE_LEVEL_VIEWABLE
     * @property {HomeView.ActionType} MAKE_LEVEL_UNVIEWABLE
     * @property {HomeView.ActionType} MAKE_LEVEL_ONLY_VIEWABLE_ONE
     * @property {HomeView.ActionType} MAKE_ALL_LEVELS_VIEWABLE
     * @property {HomeView.ActionType} MODIFY_LEVEL
     * @property {HomeView.ActionType} DELETE_LEVEL
     * @property {HomeView.ActionType} ZOOM_OUT
     * @property {HomeView.ActionType} ZOOM_IN
     * @property {HomeView.ActionType} EXPORT_TO_SVG
     * @property {HomeView.ActionType} SELECT_OBJECT
     * @property {HomeView.ActionType} TOGGLE_SELECTION
     * @property {HomeView.ActionType} VIEW_FROM_TOP
     * @property {HomeView.ActionType} VIEW_FROM_OBSERVER
     * @property {HomeView.ActionType} MODIFY_OBSERVER
     * @property {HomeView.ActionType} STORE_POINT_OF_VIEW
     * @property {HomeView.ActionType} DELETE_POINTS_OF_VIEW
     * @property {HomeView.ActionType} CREATE_PHOTOS_AT_POINTS_OF_VIEW
     * @property {HomeView.ActionType} DETACH_3D_VIEW
     * @property {HomeView.ActionType} ATTACH_3D_VIEW
     * @property {HomeView.ActionType} DISPLAY_ALL_LEVELS
     * @property {HomeView.ActionType} DISPLAY_SELECTED_LEVEL
     * @property {HomeView.ActionType} MODIFY_3D_ATTRIBUTES
     * @property {HomeView.ActionType} CREATE_PHOTO
     * @property {HomeView.ActionType} CREATE_VIDEO
     * @property {HomeView.ActionType} EXPORT_TO_OBJ
     * @property {HomeView.ActionType} HELP
     * @property {HomeView.ActionType} ABOUT
     * @class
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


