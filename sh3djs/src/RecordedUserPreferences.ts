/*
 * Converted from Sweet Home 3D JS 7.5.2's UserPreferences.js on 2026-12-15, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * UserPreferences.js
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
 * Properties of the preferences as they are stored: the text of each value (a number, a texture's width or height, may come back from
 * a document written by an older edition).
 */
interface PreferencesProperties {
    [key: string]: string | number | undefined;
}

/**
 * What a <code>RecordedUserPreferences</code> tells about its writes: <code>writeSucceeded</code> with what was written (the properties,
 * or the blob of a texture), <code>writeFailed</code> with what it could not write, and the status and text of the error.
 */
interface PreferencesWritingObserver {
    writeStarted?: (written?: unknown) => void;
    writeSucceeded?: (written: unknown) => void;
    writeFailed?: (written: unknown, status: unknown, error: string) => void;
    connectionFound?: () => void;
    connectionLost?: () => void;
}

/**
 * What stores an image or a model of the preferences as a resource named by its content (a backend's <code>BackendHomeRecorder.storeResource</code>): it tells
 * <code>stored</code> the file name the resource is read back by (at <code>readResourceURL</code>), or <code>failed</code> with an HTTP status (0 when there is none) and a text.
 */
interface PreferencesResourceStore {
    storeResource(blob: Blob, observer: {stored(name: string): void; failed(status: number, message: string): void}): AbortableOperation;
}

/**
 * The configuration of <code>RecordedUserPreferences</code>. If <code>writePreferencesResourceURL</code> / <code>readPreferencesResourceURL</code>
 * is missing, <code>writeResourceURL</code> / <code>readResourceURL</code> is used.
 */
interface RecordedUserPreferencesConfiguration {
    furnitureCatalogURLs?: string[];
    furnitureResourcesURLBase?: string;
    texturesCatalogURLs?: string[];
    texturesResourcesURLBase?: string;
    writePreferencesURL?: string;
    readPreferencesURL?: string;
    writeResourceURL?: string;
    readResourceURL?: string;
    writePreferencesResourceURL?: string;
    readPreferencesResourceURL?: string;
    defaultUserLanguage?: string;
    writingObserver?: PreferencesWritingObserver;
    /** The headers every write to a server carries (a backend's CSRF token), by name. */
    requestHeaders?: Record<string, string>;
    /** What stores the resources of the preferences in place of <code>writeResourceURL</code>, under the name of their content (a backend's); each name it tells is read at <code>readResourceURL</code>. */
    resourceStore?: PreferencesResourceStore;
}

/**
 * User's preferences, synchronized with a backend: the browser's localStorage, an IndexedDB or a server, as the URLs of the configuration say.
 * They hold one JSON document of strings, which <code>write</code> sends when a written property changed.
 * Adapted from the JS edition's RecordedUserPreferences and, for what it keeps, FileUserPreferences.java
 * @author Louis Grignon
 * @author Emmanuel Puybaret
 */
class RecordedUserPreferences extends UserPreferences {
    public static readonly LANGUAGE: string = "language";
    public static readonly UNIT: string = "unit";
    public static readonly CURRENCY: string = "currency";
    public static readonly VALUE_ADDED_TAX_ENABLED: string = "valueAddedTaxEnabled";
    public static readonly DEFAULT_VALUE_ADDED_TAX_PERCENTAGE: string = "defaultValueAddedTaxPercentage";
    public static readonly FURNITURE_CATALOG_VIEWED_IN_TREE: string = "furnitureCatalogViewedInTree";
    public static readonly NAVIGATION_PANEL_VISIBLE: string = "navigationPanelVisible";
    public static readonly EDITING_IN_3D_VIEW_ENABLED: string = "editingIn3DViewEnabled";
    public static readonly AERIAL_VIEW_CENTERED_ON_SELECTION_ENABLED: string = "aerialViewCenteredOnSelectionEnabled";
    public static readonly OBSERVER_CAMERA_SELECTED_AT_CHANGE: string = "observerCameraSelectedAtChange";
    public static readonly MAGNETISM_ENABLED: string = "magnetismEnabled";
    public static readonly RULERS_VISIBLE: string = "rulersVisible";
    public static readonly GRID_VISIBLE: string = "gridVisible";
    public static readonly DEFAULT_FONT_NAME: string = "defaultFontName";
    public static readonly FURNITURE_VIEWED_FROM_TOP: string = "furnitureViewedFromTop";
    public static readonly FURNITURE_MODEL_ICON_SIZE: string = "furnitureModelIconSize";
    public static readonly ROOM_FLOOR_COLORED_OR_TEXTURED: string = "roomFloorColoredOrTextured";
    public static readonly WALL_PATTERN: string = "wallPattern";
    public static readonly NEW_WALL_PATTERN: string = "newWallPattern";
    public static readonly NEW_WALL_THICKNESS: string = "newWallThickness";
    public static readonly NEW_WALL_HEIGHT: string = "newHomeWallHeight";
    public static readonly NEW_WALL_BASEBOARD_THICKNESS: string = "newWallBaseboardThickness";
    public static readonly NEW_WALL_BASEBOARD_HEIGHT: string = "newWallBaseboardHeight";
    public static readonly NEW_FLOOR_THICKNESS: string = "newFloorThickness";
    public static readonly AUTO_SAVE_DELAY_FOR_RECOVERY: string = "autoSaveDelayForRecovery";
    public static readonly RECENT_HOMES: string = "recentHomes#";
    public static readonly IGNORED_ACTION_TIP: string = "ignoredActionTip#";
    public static readonly FURNITURE_NAME: string = "furnitureName#";
    public static readonly FURNITURE_CREATOR: string = "furnitureCreator#";
    public static readonly FURNITURE_CATEGORY: string = "furnitureCategory#";
    public static readonly FURNITURE_ICON: string = "furnitureIcon#";
    public static readonly FURNITURE_MODEL: string = "furnitureModel#";
    public static readonly FURNITURE_WIDTH: string = "furnitureWidth#";
    public static readonly FURNITURE_DEPTH: string = "furnitureDepth#";
    public static readonly FURNITURE_HEIGHT: string = "furnitureHeight#";
    public static readonly FURNITURE_MOVABLE: string = "furnitureMovable#";
    public static readonly FURNITURE_DOOR_OR_WINDOW: string = "furnitureDoorOrWindow#";
    public static readonly FURNITURE_ELEVATION: string = "furnitureElevation#";
    public static readonly FURNITURE_COLOR: string = "furnitureColor#";
    public static readonly FURNITURE_MODEL_ROTATION: string = "furnitureModelRotation#";
    public static readonly FURNITURE_MODEL_FLAGS: string = "furnitureModelFlags#";
    public static readonly FURNITURE_MODEL_SIZE: string = "furnitureModelSize#";
    public static readonly FURNITURE_STAIRCASE_CUT_OUT_SHAPE: string = "furnitureStaircaseCutOutShape#";
    public static readonly FURNITURE_BACK_FACE_SHOWN: string = "furnitureBackFaceShown#";
    public static readonly FURNITURE_ICON_YAW: string = "furnitureIconYaw#";
    public static readonly FURNITURE_ICON_PITCH: string = "furnitureIconPitch#";
    public static readonly FURNITURE_ICON_SCALE: string = "furnitureIconScale#";
    public static readonly FURNITURE_PROPORTIONAL: string = "furnitureProportional#";
    public static readonly TEXTURE_NAME: string = "textureName#";
    public static readonly TEXTURE_CREATOR: string = "textureCreator#";
    public static readonly TEXTURE_CATEGORY: string = "textureCategory#";
    public static readonly TEXTURE_IMAGE: string = "textureImage#";
    public static readonly TEXTURE_WIDTH: string = "textureWidth#";
    public static readonly TEXTURE_HEIGHT: string = "textureHeight#";

    /** How many times a failed write or upload is tried again, ten seconds after the one before (ruling P4-T5-6). */
    public static readonly WRITE_RETRIES: number = 5;

    /** The properties whose change makes <code>write</code> store the document: the ones <code>write</code> keeps. */
    private static readonly WRITTEN_PROPERTIES: UserPreferences.Property[] = ["LANGUAGE", "UNIT", "CURRENCY", "VALUE_ADDED_TAX_ENABLED",
        "DEFAULT_VALUE_ADDED_TAX_PERCENTAGE", "FURNITURE_CATALOG_VIEWED_IN_TREE", "NAVIGATION_PANEL_VISIBLE", "EDITING_IN_3D_VIEW_ENABLED",
        "AERIAL_VIEW_CENTERED_ON_SELECTION_ENABLED", "OBSERVER_CAMERA_SELECTED_AT_CHANGE", "MAGNETISM_ENABLED", "RULERS_VISIBLE", "GRID_VISIBLE",
        "DEFAULT_FONT_NAME", "FURNITURE_VIEWED_FROM_TOP", "FURNITURE_MODEL_ICON_SIZE", "ROOM_FLOOR_COLORED_OR_TEXTURED", "WALL_PATTERN",
        "NEW_WALL_PATTERN", "NEW_WALL_THICKNESS", "NEW_WALL_HEIGHT", "NEW_WALL_SIDEBOARD_THICKNESS", "NEW_WALL_SIDEBOARD_HEIGHT",
        "NEW_FLOOR_THICKNESS", "AUTO_SAVE_DELAY_FOR_RECOVERY", "RECENT_HOMES", "IGNORED_ACTION_TIP"];

    private furnitureCatalogUrls: string[] | undefined;
    private furnitureResourcesUrlBase: string | undefined;
    private texturesCatalogUrls: string[] | undefined;
    private texturesResourcesUrlBase: string | undefined;
    private writePreferencesUrl: string | undefined;
    private readPreferencesUrl: string | undefined;
    private writeResourceUrl: string | undefined;
    private requestHeaders: Record<string, string> = {};
    private resourceStore: PreferencesResourceStore | undefined;
    private readResourceUrl: string | undefined;
    private writingObserver: PreferencesWritingObserver | undefined;

    private readonly ignoredActionTips: Map<string, boolean> = new Map<string, boolean>();
    private readonly uploadingBlobs: Map<string, string> = new Map<string, string>();
    /** The images whose upload or blob read failed for good during the current write: left out until the next one. */
    private readonly abandonedUploads: Map<string, boolean> = new Map<string, boolean>();
    private readonly properties: PreferencesProperties = {};
    private writtenPropertiesUpdated: boolean = false;
    private writingPreferences: boolean = false;

    /**
     * @param configuration preferences configuration
     */
    public constructor(configuration?: RecordedUserPreferencesConfiguration) {
        super();
        if (configuration !== undefined) {
            this.furnitureCatalogUrls = configuration.furnitureCatalogURLs;
            this.furnitureResourcesUrlBase = configuration.furnitureResourcesURLBase;
            this.texturesCatalogUrls = configuration.texturesCatalogURLs;
            this.texturesResourcesUrlBase = configuration.texturesResourcesURLBase;
            this.writePreferencesUrl = configuration.writePreferencesURL;
            this.readPreferencesUrl = configuration.readPreferencesURL;
            this.writeResourceUrl = configuration.writePreferencesResourceURL !== undefined
                ? configuration.writePreferencesResourceURL : configuration.writeResourceURL;
            this.readResourceUrl = configuration.readPreferencesResourceURL !== undefined
                ? configuration.readPreferencesResourceURL : configuration.readResourceURL;
            this.writingObserver = configuration.writingObserver;
            if (configuration.requestHeaders !== undefined) {
                this.requestHeaders = configuration.requestHeaders;
            }
            this.resourceStore = configuration.resourceStore;
        }
        const userLanguage = configuration !== undefined && configuration.defaultUserLanguage !== undefined
            ? configuration.defaultUserLanguage : this.getLanguage();
        this.setFurnitureCatalog(new FurnitureCatalog());
        this.setTexturesCatalog(new TexturesCatalog());
        if (this.readPreferencesUrl !== undefined && this.readPreferencesUrl !== "") {
            this.updatePreferencesFromProperties(this.properties, userLanguage, false);
            this.readPreferences(this.properties, userLanguage);
        } else {
            // Initialize properties from default preferences
            this.updatePreferencesFromProperties(this.properties, userLanguage, true);
            this.addListeners();
        }
    }

    /**
     * Returns the text of a property, <code>defaultValue</code> (<code>undefined</code> if omitted) when it is not there.
     */
    private getProperty(properties: PreferencesProperties, propertyKey: string): string | undefined;
    private getProperty<D extends string | null>(properties: PreferencesProperties, propertyKey: string, defaultValue: D): string | D;
    private getProperty(properties: PreferencesProperties, propertyKey: string, defaultValue?: string | null): string | null | undefined {
        const value = Object.prototype.hasOwnProperty.call(properties, propertyKey) ? properties[propertyKey] : undefined;
        return value === undefined ? defaultValue : String(value);
    }

    /**
     * Returns the boolean of a property, as <code>Preferences.getBoolean</code> reads it: "true" or "false" in any case, else <code>defaultValue</code>.
     */
    private getBoolean(properties: PreferencesProperties, propertyKey: string, defaultValue: boolean): boolean {
        const text = this.getProperty(properties, propertyKey);
        if (text !== undefined) {
            if (text.toLowerCase() === "true") {
                return true;
            } else if (text.toLowerCase() === "false") {
                return false;
            }
        }
        return defaultValue;
    }

    /**
     * Returns the float of a property, as <code>Preferences.getFloat</code> reads it: <code>defaultValue</code> when the text is not a float.
     */
    private getFloat(properties: PreferencesProperties, propertyKey: string, defaultValue: number): number {
        const text = this.getProperty(properties, propertyKey);
        if (text !== undefined) {
            try {
                return Floats.parseFloat(text);
            } catch (ex) {
                // Floats.parseFloat and Ints.parseInt throw only a NumberFormatException for a text: keep the default
            }
        }
        return defaultValue;
    }

    /**
     * Returns the int of a property, as <code>Preferences.getInt</code> reads it: <code>defaultValue</code> when the text is not an int.
     */
    private getInt(properties: PreferencesProperties, propertyKey: string, defaultValue: number): number {
        const text = this.getProperty(properties, propertyKey);
        if (text !== undefined) {
            try {
                return Ints.parseInt(text);
            } catch (ex) {
                // Floats.parseFloat and Ints.parseInt throw only a NumberFormatException for a text: keep the default
            }
        }
        return defaultValue;
    }

    /**
     * Returns preferences internal properties.
     */
    private getProperties(): PreferencesProperties {
        return this.properties;
    }

    private setProperty(properties: PreferencesProperties, propertyKey: string, propertyValue: string): void {
        properties[propertyKey] = propertyValue;
    }

    private removeProperty(properties: PreferencesProperties, propertyKey: string): void {
        delete properties[propertyKey];
    }

    private static patternName(pattern: TextureImage): string {
        return RecordedUserPreferences.nameOf(pattern.getName(), "com.eteks.sweethome3d.model.TextureImage.getName()");
    }

    /**
     * Returns <code>name</code>, a name the catalogues always give (their sort fails on a null one).
     */
    private static nameOf(name: string | null, invocation: string): string {
        Objects.requireTarget(name, invocation, "name");
        return name;
    }

    /**
     * Returns the unit named <code>name</code>, <code>null</code> if no unit has that name.
     */
    private static findUnit(name: string | undefined): LengthUnit | null {
        const units = [LengthUnit.MILLIMETER, LengthUnit.CENTIMETER, LengthUnit.METER, LengthUnit.INCH, LengthUnit.INCH_FRACTION,
            LengthUnit.INCH_DECIMALS, LengthUnit.FOOT_DECIMALS];
        for (let i = 0; i < units.length; i++) {
            if (units[i].name() === name) {
                return units[i];
            }
        }
        return null;
    }

    /**
     * Updates saved preferences from the given properties.
     */
    private updatePreferencesFromProperties(properties: PreferencesProperties, defaultUserLanguage: string, updateCatalogs: boolean): void {
        this.setLanguage(this.getProperty(properties, RecordedUserPreferences.LANGUAGE, defaultUserLanguage));
        // Read default furniture and textures catalog
        if (updateCatalogs) {
            this.updateDefaultCatalogs();
        }
        this.readModifiableFurnitureCatalog(properties);
        this.readModifiableTexturesCatalog(properties);

        const defaultPreferences = new DefaultUserPreferences(false, defaultUserLanguage);
        defaultPreferences.setLanguage(this.getLanguage());
        // Fill default patterns catalog
        const patternsCatalog = defaultPreferences.getPatternsCatalog();
        Objects.requireTarget(patternsCatalog, "com.eteks.sweethome3d.model.PatternsCatalog.getPattern(String)", "patternsCatalog");
        this.setPatternsCatalog(patternsCatalog);

        // Read other preferences
        const unit = RecordedUserPreferences.findUnit(this.getProperty(properties, RecordedUserPreferences.UNIT));
        this.setUnit(unit != null ? unit : defaultPreferences.getLengthUnit());
        this.setCurrency(this.getProperty(properties, RecordedUserPreferences.CURRENCY, defaultPreferences.getCurrency()));
        this.setValueAddedTaxEnabled(this.getBoolean(properties, RecordedUserPreferences.VALUE_ADDED_TAX_ENABLED,
            defaultPreferences.isValueAddedTaxEnabled()));
        const percentage = this.getProperty(properties, RecordedUserPreferences.DEFAULT_VALUE_ADDED_TAX_PERCENTAGE);
        let valueAddedTaxPercentage = defaultPreferences.getDefaultValueAddedTaxPercentage();
        if (percentage !== undefined) {
            try {
                valueAddedTaxPercentage = new BigDecimal(percentage);
            } catch (ex) {
                // Keep the default percentage
            }
        }
        this.setDefaultValueAddedTaxPercentage(valueAddedTaxPercentage);
        this.setFurnitureCatalogViewedInTree(this.getBoolean(properties, RecordedUserPreferences.FURNITURE_CATALOG_VIEWED_IN_TREE,
            defaultPreferences.isFurnitureCatalogViewedInTree()));
        this.setNavigationPanelVisible(this.getBoolean(properties, RecordedUserPreferences.NAVIGATION_PANEL_VISIBLE,
            defaultPreferences.isNavigationPanelVisible()));
        this.setEditingIn3DViewEnabled(this.getBoolean(properties, RecordedUserPreferences.EDITING_IN_3D_VIEW_ENABLED,
            defaultPreferences.isEditingIn3DViewEnabled()));
        this.setAerialViewCenteredOnSelectionEnabled(this.getBoolean(properties, RecordedUserPreferences.AERIAL_VIEW_CENTERED_ON_SELECTION_ENABLED,
            defaultPreferences.isAerialViewCenteredOnSelectionEnabled()));
        this.setObserverCameraSelectedAtChange(this.getBoolean(properties, RecordedUserPreferences.OBSERVER_CAMERA_SELECTED_AT_CHANGE,
            defaultPreferences.isObserverCameraSelectedAtChange()));
        this.setMagnetismEnabled(this.getBoolean(properties, RecordedUserPreferences.MAGNETISM_ENABLED, true));
        this.setRulersVisible(this.getBoolean(properties, RecordedUserPreferences.RULERS_VISIBLE, defaultPreferences.isRulersVisible()));
        this.setGridVisible(this.getBoolean(properties, RecordedUserPreferences.GRID_VISIBLE, defaultPreferences.isGridVisible()));
        this.setDefaultFontName(this.getProperty(properties, RecordedUserPreferences.DEFAULT_FONT_NAME, defaultPreferences.getDefaultFontName()));
        this.setFurnitureViewedFromTop(this.getBoolean(properties, RecordedUserPreferences.FURNITURE_VIEWED_FROM_TOP,
            defaultPreferences.isFurnitureViewedFromTop()));
        this.setFurnitureModelIconSize(this.getInt(properties, RecordedUserPreferences.FURNITURE_MODEL_ICON_SIZE,
            defaultPreferences.getFurnitureModelIconSize()));
        this.setFloorColoredOrTextured(this.getBoolean(properties, RecordedUserPreferences.ROOM_FLOOR_COLORED_OR_TEXTURED,
            defaultPreferences.isRoomFloorColoredOrTextured()));

        const defaultWallPattern = defaultPreferences.getWallPattern();
        Objects.requireTarget(defaultWallPattern, "com.eteks.sweethome3d.model.TextureImage.getName()", "defaultWallPattern");
        try {
            this.setWallPattern(patternsCatalog.getPattern(this.getProperty(properties, RecordedUserPreferences.WALL_PATTERN,
                RecordedUserPreferences.patternName(defaultWallPattern))));
        } catch (ex) {
            // Ensure wall pattern always exists even if new patterns are added in future versions
            this.setWallPattern(defaultWallPattern);
        }
        const defaultNewWallPattern = defaultPreferences.getNewWallPattern();
        Objects.requireTarget(defaultNewWallPattern, "com.eteks.sweethome3d.model.TextureImage.getName()", "defaultNewWallPattern");
        try {
            this.setNewWallPattern(patternsCatalog.getPattern(this.getProperty(properties, RecordedUserPreferences.NEW_WALL_PATTERN,
                RecordedUserPreferences.patternName(defaultNewWallPattern))));
        } catch (ex) {
            // Keep new wall pattern unchanged
        }

        this.setNewWallThickness(this.getFloat(properties, RecordedUserPreferences.NEW_WALL_THICKNESS, defaultPreferences.getNewWallThickness()));
        this.setNewWallHeight(this.getFloat(properties, RecordedUserPreferences.NEW_WALL_HEIGHT, defaultPreferences.getNewWallHeight()));
        this.setNewWallBaseboardThickness(defaultPreferences.getNewWallBaseboardThickness());
        this.setNewWallBaseboardHeight(defaultPreferences.getNewWallBaseboardHeight());
        this.setNewWallBaseboardThickness(this.getFloat(properties, RecordedUserPreferences.NEW_WALL_BASEBOARD_THICKNESS,
            defaultPreferences.getNewWallBaseboardThickness()));
        this.setNewWallBaseboardHeight(this.getFloat(properties, RecordedUserPreferences.NEW_WALL_BASEBOARD_HEIGHT,
            defaultPreferences.getNewWallBaseboardHeight()));
        this.setNewFloorThickness(this.getFloat(properties, RecordedUserPreferences.NEW_FLOOR_THICKNESS, defaultPreferences.getNewFloorThickness()));
        this.setAutoSaveDelayForRecovery(this.getInt(properties, RecordedUserPreferences.AUTO_SAVE_DELAY_FOR_RECOVERY,
            defaultPreferences.getAutoSaveDelayForRecovery()));
        // Read recent homes list
        const recentHomes: string[] = [];
        for (let i = 1; i <= this.getRecentHomesMaxCount(); i++) {
            const recentHome = this.getProperty(properties, RecordedUserPreferences.RECENT_HOMES + i);
            if (recentHome !== undefined) {
                recentHomes.push(recentHome);
            }
        }
        this.setRecentHomes(recentHomes);
        // Read ignored action tips
        for (let i = 1; ; i++) {
            const ignoredActionTip = this.getProperty(properties, RecordedUserPreferences.IGNORED_ACTION_TIP + i, "");
            if (ignoredActionTip.length === 0) {
                break;
            } else {
                this.ignoredActionTips.set(ignoredActionTip, true);
            }
        }
    }

    /**
     * Adds listeners to update catalogs and follow properties to save.
     */
    private addListeners(): void {
        this.addPropertyChangeListener("LANGUAGE", (): void => {
            this.updateDefaultCatalogs();
        });
        // Add a listener to track written properties and ignore the other ones during a call to write
        const savedPropertyListener = (): void => {
            this.writtenPropertiesUpdated = true;
        };
        for (let i = 0; i < RecordedUserPreferences.WRITTEN_PROPERTIES.length; i++) {
            this.addPropertyChangeListener(RecordedUserPreferences.WRITTEN_PROPERTIES[i], savedPropertyListener);
        }
        this.getFurnitureCatalog().addFurnitureListener(savedPropertyListener);
        this.getTexturesCatalog().addTexturesListener(savedPropertyListener);
    }

    /**
     * Reads the preferences properties from the backend, then applies them and adds the listeners; the defaults and the listeners
     * if the backend has none, can't be reached or holds a document that is not one.
     */
    private readPreferences(properties: PreferencesProperties, defaultUserLanguage: string): void {
        const readPreferencesUrl = this.readPreferencesUrl as string;
        const useDefaults = (): void => {
            this.updateDefaultCatalogs();
            this.addListeners();
        };
        const apply = (jsonPreferences: string | null): void => {
            try {
                if (jsonPreferences != null) {
                    RecordedUserPreferences.mergeJson(properties, jsonPreferences);
                }
                this.updatePreferencesFromProperties(properties, defaultUserLanguage, true);
                this.addListeners();
            } catch (ex) {
                console.log(ex);
                useDefaults();
            }
        };
        try {
            if (StorageURLs.isLocalStorage(readPreferencesUrl)) {
                apply(localStorage.getItem(StorageURLs.localStorageItem(readPreferencesUrl)));
            } else if (StorageURLs.isIndexedDB(readPreferencesUrl)) {
                this.readPreferencesFromIndexedDB(readPreferencesUrl, apply, useDefaults);
            } else {
                const request = new XMLHttpRequest();
                const querySeparator = readPreferencesUrl.indexOf("?") !== -1 ? "&" : "?";
                request.open("GET", readPreferencesUrl + querySeparator + "requestId=" + Uuids.randomUUID(), true);
                request.addEventListener("load", (): void => {
                    if (request.readyState === XMLHttpRequest.DONE && request.status === 200) {
                        apply(request.responseText);
                    } else {
                        useDefaults();
                    }
                });
                const errorListener = (): void => {
                    console.log("Can't read preferences from server");
                    useDefaults();
                };
                request.addEventListener("error", errorListener);
                request.addEventListener("timeout", errorListener);
                request.timeout = 10000;
                request.send();
            }
        } catch (ex) {
            console.log(ex);
            useDefaults();
        }
    }

    /**
     * Reads the document of an <code>indexeddb://</code> URL: the blob in the content field of the record, as text.
     */
    private readPreferencesFromIndexedDB(url: string, apply: (jsonPreferences: string | null) => void, useDefaults: () => void): void {
        const target = StorageURLs.indexedDBTarget(url);
        if (target == null || target.contentField == null) {
            console.log("Can't read preferences from indexedDB " + url + " not an indexedDB url");
            useDefaults();
            return;
        }
        const contentField = target.contentField;
        const key = StorageURLs.indexedDBKey(target);
        IndexedDBStore.get(StorageURLs.indexedDBLocation(target), key, {
            found: (record: Record<string, unknown>): void => {
                const stored = record[contentField];
                if (!(stored instanceof Blob)) {
                    console.log("Can't read preferences from indexedDB undefined Record with key " + key + " has no blob in " + contentField);
                    useDefaults();
                    return;
                }
                const reader = new FileReader();
                // Use onload rather that addEventListener for Cordova support
                reader.onload = (): void => {
                    apply(String(reader.result));
                };
                reader.onerror = (): void => {
                    console.log("Can't read preferences from indexedDB undefined the blob can't be read");
                    useDefaults();
                };
                reader.readAsText(stored);
            },
            missing: (): void => {
                useDefaults();
            },
            error: (status: unknown, error: string): void => {
                console.log("Can't read preferences from indexedDB " + status + " " + error);
                useDefaults();
            }
        });
    }

    /**
     * Copies into <code>properties</code> the texts and numbers of the JSON object <code>jsonPreferences</code>.
     * @throws SyntaxError if the document is not JSON
     * @throws TypeError if the document is not an object
     */
    private static mergeJson(properties: PreferencesProperties, jsonPreferences: string): void {
        const preferencesData: unknown = JSON.parse(jsonPreferences);
        if (typeof preferencesData !== "object" || preferencesData == null || Array.isArray(preferencesData)) {
            throw new TypeError("The stored preferences are not a JSON object");
        }
        const data = preferencesData as Record<string, unknown>;
        for (const name of Object.keys(data)) {
            const value = data[name];
            if (typeof value === "string" || typeof value === "number") {
                properties[name] = value;
            }
        }
    }

    private updateDefaultCatalogs(): void {
        // Delete default pieces of current furniture catalog
        const furnitureCatalog = this.getFurnitureCatalog();
        for (let i = furnitureCatalog.getCategories().length - 1; i >= 0; i--) {
            const category = furnitureCatalog.getCategory(i);
            for (let j = category.getFurniture().length - 1; j >= 0; j--) {
                const piece = category.getPieceOfFurniture(j);
                if (!piece.isModifiable()) {
                    furnitureCatalog.delete(piece);
                }
            }
        }
        // Add default pieces
        const resourceFurnitureCatalog = Array.isArray(this.furnitureCatalogUrls)
            ? this.readFurnitureCatalogFromResource(this.furnitureCatalogUrls, this.furnitureResourcesUrlBase)
            : new DefaultFurnitureCatalog(this);
        for (let i = 0; i < resourceFurnitureCatalog.getCategories().length; i++) {
            const category = resourceFurnitureCatalog.getCategory(i);
            for (let j = 0; j < category.getFurniture().length; j++) {
                furnitureCatalog.add(category, category.getPieceOfFurniture(j));
            }
        }

        // Delete default textures of current textures catalog
        const texturesCatalog = this.getTexturesCatalog();
        for (let i = texturesCatalog.getCategories().length - 1; i >= 0; i--) {
            const category = texturesCatalog.getCategory(i);
            for (let j = category.getTextures().length - 1; j >= 0; j--) {
                const texture = category.getTexture(j);
                if (!texture.isModifiable()) {
                    texturesCatalog.delete(texture);
                }
            }
        }
        // Add default textures
        const resourceTexturesCatalog = Array.isArray(this.texturesCatalogUrls)
            ? this.readTexturesCatalogFromResource(this.texturesCatalogUrls, this.texturesResourcesUrlBase)
            : new DefaultTexturesCatalog(this);
        for (let i = 0; i < resourceTexturesCatalog.getCategories().length; i++) {
            const category = resourceTexturesCatalog.getCategory(i);
            for (let j = 0; j < category.getTextures().length; j++) {
                texturesCatalog.add(category, category.getTexture(j));
            }
        }
    }

    /**
     * Returns the furniture catalog contained from the given resources.
     */
    protected readFurnitureCatalogFromResource(furnitureCatalogUrls: string[], furnitureResourcesUrlBase: string | undefined): FurnitureCatalog {
        return new DefaultFurnitureCatalog(furnitureCatalogUrls, furnitureResourcesUrlBase === undefined ? null : furnitureResourcesUrlBase);
    }

    /**
     * Returns the textures catalog contained from the the given resources.
     */
    protected readTexturesCatalogFromResource(texturesCatalogUrls: string[], texturesResourcesUrlBase: string | undefined): TexturesCatalog {
        return new DefaultTexturesCatalog(texturesCatalogUrls, texturesResourcesUrlBase === undefined ? null : texturesResourcesUrlBase);
    }

    /**
     * Reads modifiable furniture catalog from preferences (FUP:738-753).
     */
    private readModifiableFurnitureCatalog(properties: PreferencesProperties): void {
        let piece: CatalogPieceOfFurniture | null;
        for (let i = 1; (piece = this.readModifiablePieceOfFurniture(properties, i)) != null; i++) {
            const icon = piece.getIcon();
            const model = piece.getModel();
            if (icon instanceof URLContent && icon.getURL() !== "" && model instanceof URLContent && model.getURL() !== "") {
                const pieceCategory = this.readModifiableFurnitureCategory(properties, i);
                this.getFurnitureCatalog().add(pieceCategory, piece);
            }
        }
    }

    /**
     * Returns the modifiable piece of furniture read from <code>properties</code> at the given <code>index</code> (FUP:765-806).
     * @return the read piece or <code>null</code> if the piece at the given index doesn't exist.
     */
    protected readModifiablePieceOfFurniture(properties: PreferencesProperties, index: number): CatalogPieceOfFurniture | null {
        const name = this.getProperty(properties, RecordedUserPreferences.FURNITURE_NAME + index);
        if (name === undefined) {
            // Return null if key furnitureName# doesn't exist
            return null;
        }
        const icon = URLContent.fromURL(this.getProperty(properties, RecordedUserPreferences.FURNITURE_ICON + index, ""));
        const model = URLContent.fromURL(this.getProperty(properties, RecordedUserPreferences.FURNITURE_MODEL + index, ""));
        const width = this.getFloat(properties, RecordedUserPreferences.FURNITURE_WIDTH + index, 0.1);
        const depth = this.getFloat(properties, RecordedUserPreferences.FURNITURE_DEPTH + index, 0.1);
        const height = this.getFloat(properties, RecordedUserPreferences.FURNITURE_HEIGHT + index, 0.1);
        const elevation = this.getFloat(properties, RecordedUserPreferences.FURNITURE_ELEVATION + index, 0);
        const movable = this.getBoolean(properties, RecordedUserPreferences.FURNITURE_MOVABLE + index, false);
        const doorOrWindow = this.getBoolean(properties, RecordedUserPreferences.FURNITURE_DOOR_OR_WINDOW + index, false);
        const staircaseCutOutShape = this.getProperty(properties, RecordedUserPreferences.FURNITURE_STAIRCASE_CUT_OUT_SHAPE + index, null);
        const color = this.getWholeNumber(properties, RecordedUserPreferences.FURNITURE_COLOR + index);
        const modelRotation = this.getModelRotation(properties, RecordedUserPreferences.FURNITURE_MODEL_ROTATION + index);
        const backFaceShown = this.getBoolean(properties, RecordedUserPreferences.FURNITURE_BACK_FACE_SHOWN + index, false);
        const modelFlags = this.getInt(properties, RecordedUserPreferences.FURNITURE_MODEL_FLAGS + index, backFaceShown ? PieceOfFurniture.SHOW_BACK_FACE : 0);
        // Java reads the size of the model's content when the key is missing; the content here has no size to read
        const modelSize = this.getWholeNumber(properties, RecordedUserPreferences.FURNITURE_MODEL_SIZE + index);
        const creator = this.getProperty(properties, RecordedUserPreferences.FURNITURE_CREATOR + index, null);
        const iconYaw = this.getFloat(properties, RecordedUserPreferences.FURNITURE_ICON_YAW + index, 0);
        const iconPitch = this.getFloat(properties, RecordedUserPreferences.FURNITURE_ICON_PITCH + index, Math.fround(-Math.PI / 16));
        const iconScale = this.getFloat(properties, RecordedUserPreferences.FURNITURE_ICON_SCALE + index, 1);
        const proportional = this.getBoolean(properties, RecordedUserPreferences.FURNITURE_PROPORTIONAL + index, true);

        if (doorOrWindow) {
            return new CatalogDoorOrWindow(name, icon, model, width, depth, height, elevation, movable, 1, 0, [],
                color, modelRotation, modelFlags, modelSize, creator, iconYaw, iconPitch, iconScale, proportional);
        } else {
            return new CatalogPieceOfFurniture(name, icon, model, width, depth, height, elevation, movable,
                staircaseCutOutShape, color, modelRotation, modelFlags, modelSize, creator, iconYaw, iconPitch, iconScale, proportional);
        }
    }

    /**
     * Returns the furniture category of a piece at the given <code>index</code> read from <code>properties</code> (FUP:816-819).
     */
    protected readModifiableFurnitureCategory(properties: PreferencesProperties, index: number): FurnitureCategory {
        return new FurnitureCategory(this.getProperty(properties, RecordedUserPreferences.FURNITURE_CATEGORY + index, ""));
    }

    /**
     * Returns the whole number of a property, <code>null</code> when it is missing or not one (Java's <code>Integer.valueOf</code> and
     * <code>Long.valueOf</code> of the text throw for it and stop the reading of the preferences).
     */
    private getWholeNumber(properties: PreferencesProperties, propertyKey: string): number | null {
        const text = this.getProperty(properties, propertyKey);
        return text !== undefined && /^-?[0-9]+$/.test(text) ? Number(text) : null;
    }

    /**
     * Returns the model rotation of a property: the identity when it is missing or does not hold 9 floats (FUP:823-846).
     */
    private getModelRotation(properties: PreferencesProperties, propertyKey: string): number[][] {
        const text = this.getProperty(properties, propertyKey);
        if (text !== undefined) {
            const values = text.split(" ");
            if (values.length === 9) {
                try {
                    const floats = values.map((value: string): number => Floats.parseFloat(value));
                    return [[floats[0], floats[1], floats[2]], [floats[3], floats[4], floats[5]], [floats[6], floats[7], floats[8]]];
                } catch (ex) {
                    // Java catches only the NumberFormatException (FUP:843): the identity
                    if (!(ex instanceof NumberFormatError)) {
                        throw ex;
                    }
                }
            }
        }
        return PieceOfFurniture.IDENTITY_ROTATION;
    }

    /**
     * Reads modifiable textures catalog from preferences.
     */
    private readModifiableTexturesCatalog(properties: PreferencesProperties): void {
        let texture: CatalogTexture | null;
        for (let i = 1; (texture = this.readModifiableTexture(properties, i)) != null; i++) {
            const image = texture.getImage();
            if (image instanceof URLContent && image.getURL() !== "") {
                const textureCategory = this.readModifiableTextureCategory(properties, i);
                this.getTexturesCatalog().add(textureCategory, texture);
            }
        }
    }

    /**
     * Returns the modifiable texture read from <code>properties</code> at the given <code>index</code>.
     * @return the read texture or <code>null</code> if the texture at the given index doesn't exist.
     */
    protected readModifiableTexture(properties: PreferencesProperties, index: number): CatalogTexture | null {
        const name = this.getProperty(properties, RecordedUserPreferences.TEXTURE_NAME + index);
        if (name === undefined) {
            // Return null if key textureName# doesn't exist
            return null;
        }
        const image = URLContent.fromURL(this.getProperty(properties, RecordedUserPreferences.TEXTURE_IMAGE + index, ""));
        const width = this.getFloat(properties, RecordedUserPreferences.TEXTURE_WIDTH + index, 0.1);
        const height = this.getFloat(properties, RecordedUserPreferences.TEXTURE_HEIGHT + index, 0.1);
        const creator = this.getProperty(properties, RecordedUserPreferences.TEXTURE_CREATOR + index);
        return new CatalogTexture(null, name, image, width, height, creator === undefined ? null : creator, true);
    }

    /**
     * Returns the category of a texture at the given <code>index</code> read from <code>properties</code>.
     */
    protected readModifiableTextureCategory(properties: PreferencesProperties, index: number): TexturesCategory {
        return new TexturesCategory(this.getProperty(properties, RecordedUserPreferences.TEXTURE_CATEGORY + index, ""));
    }

    /**
     * Writes user preferences to properties, and sends to the <code>writePreferencesUrl</code> (if
     * given at the creation) a JSON content describing preferences.
     */
    public write(): void {
        super.write();
        // Write actually preferences only if written properties were updated
        if (this.writtenPropertiesUpdated) {
            const properties = this.getProperties();
            this.writeModifiableFurnitureCatalog(properties);
            this.writeModifiableTexturesCatalog(properties);

            // Write other preferences
            this.setProperty(properties, RecordedUserPreferences.LANGUAGE, this.getLanguage());
            this.setProperty(properties, RecordedUserPreferences.UNIT, this.getLengthUnit().name());
            const currency = this.getCurrency();
            if (currency == null) {
                this.removeProperty(properties, RecordedUserPreferences.CURRENCY);
            } else {
                this.setProperty(properties, RecordedUserPreferences.CURRENCY, currency);
            }
            this.setProperty(properties, RecordedUserPreferences.VALUE_ADDED_TAX_ENABLED, String(this.isValueAddedTaxEnabled()));
            const valueAddedTaxPercentage = this.getDefaultValueAddedTaxPercentage();
            if (valueAddedTaxPercentage == null) {
                this.removeProperty(properties, RecordedUserPreferences.DEFAULT_VALUE_ADDED_TAX_PERCENTAGE);
            } else {
                this.setProperty(properties, RecordedUserPreferences.DEFAULT_VALUE_ADDED_TAX_PERCENTAGE, valueAddedTaxPercentage.toPlainString());
            }
            this.setProperty(properties, RecordedUserPreferences.FURNITURE_CATALOG_VIEWED_IN_TREE, String(this.isFurnitureCatalogViewedInTree()));
            this.setProperty(properties, RecordedUserPreferences.NAVIGATION_PANEL_VISIBLE, String(this.isNavigationPanelVisible()));
            this.setProperty(properties, RecordedUserPreferences.EDITING_IN_3D_VIEW_ENABLED, String(this.isEditingIn3DViewEnabled()));
            this.setProperty(properties, RecordedUserPreferences.AERIAL_VIEW_CENTERED_ON_SELECTION_ENABLED,
                String(this.isAerialViewCenteredOnSelectionEnabled()));
            this.setProperty(properties, RecordedUserPreferences.OBSERVER_CAMERA_SELECTED_AT_CHANGE, String(this.isObserverCameraSelectedAtChange()));
            this.setProperty(properties, RecordedUserPreferences.MAGNETISM_ENABLED, String(this.isMagnetismEnabled()));
            this.setProperty(properties, RecordedUserPreferences.RULERS_VISIBLE, String(this.isRulersVisible()));
            this.setProperty(properties, RecordedUserPreferences.GRID_VISIBLE, String(this.isGridVisible()));
            const defaultFontName = this.getDefaultFontName();
            if (defaultFontName == null) {
                this.removeProperty(properties, RecordedUserPreferences.DEFAULT_FONT_NAME);
            } else {
                this.setProperty(properties, RecordedUserPreferences.DEFAULT_FONT_NAME, defaultFontName);
            }
            this.setProperty(properties, RecordedUserPreferences.FURNITURE_VIEWED_FROM_TOP, String(this.isFurnitureViewedFromTop()));
            this.setProperty(properties, RecordedUserPreferences.FURNITURE_MODEL_ICON_SIZE, String(this.getFurnitureModelIconSize()));
            this.setProperty(properties, RecordedUserPreferences.ROOM_FLOOR_COLORED_OR_TEXTURED, String(this.isRoomFloorColoredOrTextured()));
            const wallPattern = this.getWallPattern();
            if (wallPattern != null) {
                this.setProperty(properties, RecordedUserPreferences.WALL_PATTERN, RecordedUserPreferences.patternName(wallPattern));
            }
            const newWallPattern = this.getNewWallPattern();
            if (newWallPattern != null) {
                this.setProperty(properties, RecordedUserPreferences.NEW_WALL_PATTERN, RecordedUserPreferences.patternName(newWallPattern));
            }
            // The floats are written as Java's Float.toString writes them
            this.setProperty(properties, RecordedUserPreferences.NEW_WALL_THICKNESS, Floats.toString(this.getNewWallThickness()));
            this.setProperty(properties, RecordedUserPreferences.NEW_WALL_HEIGHT, Floats.toString(this.getNewWallHeight()));
            this.setProperty(properties, RecordedUserPreferences.NEW_WALL_BASEBOARD_THICKNESS, Floats.toString(this.getNewWallBaseboardThickness()));
            this.setProperty(properties, RecordedUserPreferences.NEW_WALL_BASEBOARD_HEIGHT, Floats.toString(this.getNewWallBaseboardHeight()));
            this.setProperty(properties, RecordedUserPreferences.NEW_FLOOR_THICKNESS, Floats.toString(this.getNewFloorThickness()));
            this.setProperty(properties, RecordedUserPreferences.AUTO_SAVE_DELAY_FOR_RECOVERY, String(this.getAutoSaveDelayForRecovery()));
            // Write recent homes list
            const recentHomes = this.getRecentHomes();
            let i = 1;
            for ( ; i <= recentHomes.length && i <= this.getRecentHomesMaxCount(); i++) {
                this.setProperty(properties, RecordedUserPreferences.RECENT_HOMES + i, recentHomes[i - 1]);
            }
            // Remove obsolete keys
            for ( ; i <= this.getRecentHomesMaxCount(); i++) {
                this.removeProperty(properties, RecordedUserPreferences.RECENT_HOMES + i);
            }
            // Write ignored action tips, one after the other
            i = 1;
            this.ignoredActionTips.forEach((ignored: boolean, actionKey: string): void => {
                if (ignored) {
                    this.setProperty(properties, RecordedUserPreferences.IGNORED_ACTION_TIP + i++, actionKey);
                }
            });
            // Remove obsolete keys
            for ( ; this.getProperty(properties, RecordedUserPreferences.IGNORED_ACTION_TIP + i) !== undefined; i++) {
                this.removeProperty(properties, RecordedUserPreferences.IGNORED_ACTION_TIP + i);
            }

            if (this.uploadingBlobs.size > 0) {
                // Wait blobs uploading end before trying to write preferences referencing them
                setTimeout((): void => {
                    this.write();
                }, 1000);
            } else {
                // The images given up are tried again at the next write
                this.writtenPropertiesUpdated = this.abandonedUploads.size > 0;
                this.abandonedUploads.clear();
                this.writePreferences(properties, 0);
            }
        }
    }

    /**
     * Sends user preferences stored in properties to backend. A failed write is tried again after ten seconds, <code>WRITE_RETRIES</code> times;
     * then the preferences are marked to write again at the next <code>write</code>.
     * @param attempt how many times this write was tried again
     */
    private writePreferences(properties: PreferencesProperties, attempt: number): void {
        const writePreferencesUrl = this.writePreferencesUrl;
        if (writePreferencesUrl !== undefined && writePreferencesUrl !== "") {
            if (this.writingPreferences) {
                // Avoid writing preferences twice at the same time
                setTimeout((): void => {
                    this.writePreferences(properties, attempt);
                }, 100);
            } else {
                this.writingPreferences = true;
                const jsonPreferences = JSON.stringify(properties);
                const succeeded = (releaseDelay: number): void => {
                    // Release the write first: an observer that throws must not keep the next ones waiting
                    if (releaseDelay === 0) {
                        this.writingPreferences = false;
                    } else {
                        setTimeout((): void => {
                            this.writingPreferences = false;
                        }, releaseDelay);
                    }
                    const observer = this.writingObserver;
                    if (observer !== undefined && observer.writeSucceeded !== undefined) {
                        observer.writeSucceeded(properties);
                    }
                };
                const failed = (status: unknown, error: string): void => {
                    const observer = this.writingObserver;
                    if (observer !== undefined && observer.writeFailed !== undefined) {
                        observer.writeFailed(properties, status, error);
                    }
                    setTimeout((): void => {
                        this.writingPreferences = false;
                        if (attempt < RecordedUserPreferences.WRITE_RETRIES) {
                            // Retry
                            this.writePreferences(properties, attempt + 1);
                        } else {
                            // Give up for now: the next write stores the properties again
                            this.writtenPropertiesUpdated = true;
                        }
                    }, 10000);
                };

                if (StorageURLs.isLocalStorage(writePreferencesUrl)) {
                    let stored = false;
                    try {
                        localStorage.setItem(StorageURLs.localStorageItem(writePreferencesUrl), jsonPreferences);
                        stored = true;
                    } catch (ex) {
                        failed(ex, ex instanceof Error ? ex.message : String(ex));
                    }
                    if (stored) {
                        succeeded(0);
                    }
                } else if (StorageURLs.isIndexedDB(writePreferencesUrl)) {
                    const preferencesContent = new BlobURLContent(new Blob([jsonPreferences], { type: "application/json" }));
                    preferencesContent.writeBlob(writePreferencesUrl, "", {
                        blobSaved: (): void => {
                            URL.revokeObjectURL(preferencesContent.getURL());
                            succeeded(500);
                        },
                        blobError: (status: unknown, error: string): void => {
                            URL.revokeObjectURL(preferencesContent.getURL());
                            failed(status, error);
                        }
                    });
                } else {
                    const request = new XMLHttpRequest();
                    const querySeparator = writePreferencesUrl.indexOf("?") !== -1 ? "&" : "?";
                    request.open("POST", writePreferencesUrl + querySeparator + "updateId=" + Uuids.randomUUID(), true);
                    for (const name of Object.keys(this.requestHeaders)) {
                        request.setRequestHeader(name, this.requestHeaders[name]);
                    }
                    request.addEventListener("load", (): void => {
                        if (request.readyState === XMLHttpRequest.DONE) {
                            if (request.status === 200) {
                                succeeded(500);
                            } else {
                                failed(request.status, request.responseText);
                            }
                        }
                    });
                    const errorListener = (): void => {
                        failed(0, "Can't post " + writePreferencesUrl);
                    };
                    request.addEventListener("error", errorListener);
                    request.addEventListener("timeout", errorListener);
                    request.send(jsonPreferences);
                }
            }
        }
    }

    /**
     * Sets which action tip should be ignored.
     */
    public setActionTipIgnored(actionKey: string): void {
        this.ignoredActionTips.set(actionKey, true);
        super.setActionTipIgnored(actionKey);
    }

    /**
     * Returns whether an action tip should be ignored or not.
     */
    public isActionTipIgnored(actionKey: string): boolean {
        return this.ignoredActionTips.get(actionKey) === true;
    }

    /**
     * Resets the display flag of action tips.
     */
    public resetIgnoredActionTips(): void {
        this.ignoredActionTips.forEach((ignored: boolean, actionKey: string): void => {
            this.ignoredActionTips.set(actionKey, false);
        });
        super.resetIgnoredActionTips();
    }

    /**
     * Throws an exception because these user preferences can't manage language libraries.
     */
    public addLanguageLibrary(languageLibraryLocation: string | null): void {
        throw new UnsupportedOperationError();
    }

    /**
     * Throws an exception because these user preferences can't manage additional language libraries.
     */
    public languageLibraryExists(languageLibraryLocation: string | null): boolean {
        throw new UnsupportedOperationError();
    }

    /**
     * Throws an exception because these user preferences can't manage additional furniture libraries.
     */
    public furnitureLibraryExists(furnitureLibraryLocation: string | null): boolean {
        throw new UnsupportedOperationError();
    }

    /**
     * Throws an exception because these user preferences can't manage additional furniture libraries.
     */
    public addFurnitureLibrary(furnitureLibraryLocation: string | null): void {
        throw new UnsupportedOperationError();
    }

    /**
     * Throws an exception because these user preferences can't manage additional textures libraries.
     */
    public texturesLibraryExists(texturesLibraryLocation: string | null): boolean {
        throw new UnsupportedOperationError();
    }

    /**
     * Throws an exception because these user preferences can't manage additional textures libraries.
     */
    public addTexturesLibrary(texturesLibraryLocation: string | null): void {
        throw new UnsupportedOperationError();
    }

    /**
     * Throws an exception because these user preferences don't manage additional libraries.
     */
    public getLibraries(): Library[] {
        throw new UnsupportedOperationError();
    }

    /**
     * Saves modifiable furniture to the catalog and uploads their new resources (FUP:1081-1159): the icon, and the ZIP the model is an entry of.
     */
    private writeModifiableFurnitureCatalog(properties: PreferencesProperties): void {
        const writeResourceUrl = this.writeResourceUrl;
        if (writeResourceUrl !== undefined && writeResourceUrl !== "" && this.readResourceUrl !== undefined && this.readResourceUrl !== "") {
            let index = 1;
            const furnitureCatalog = this.getFurnitureCatalog();
            for (let i = 0; i < furnitureCatalog.getCategories().length; i++) {
                const category = furnitureCatalog.getCategory(i);
                for (let j = 0; j < category.getFurniture().length; j++) {
                    const piece = category.getPieceOfFurniture(j);
                    const icon = piece.getIcon();
                    const model = piece.getModel();
                    if (piece.isModifiable() && icon instanceof URLContent && model instanceof URLContent) {
                        this.setProperty(properties, RecordedUserPreferences.FURNITURE_NAME + index, RecordedUserPreferences.nameOf(piece.getName(), "com.eteks.sweethome3d.model.CatalogPieceOfFurniture.getName()"));
                        this.setProperty(properties, RecordedUserPreferences.FURNITURE_CATEGORY + index, RecordedUserPreferences.nameOf(category.getName(), "com.eteks.sweethome3d.model.FurnitureCategory.getName()"));
                        this.writeContent(properties, RecordedUserPreferences.FURNITURE_ICON, icon, index, (): string => ".png");
                        this.writeContent(properties, RecordedUserPreferences.FURNITURE_MODEL, model, index, (): string => ".zip");
                        this.setProperty(properties, RecordedUserPreferences.FURNITURE_WIDTH + index, Floats.toString(piece.getWidth()));
                        this.setProperty(properties, RecordedUserPreferences.FURNITURE_DEPTH + index, Floats.toString(piece.getDepth()));
                        this.setProperty(properties, RecordedUserPreferences.FURNITURE_HEIGHT + index, Floats.toString(piece.getHeight()));
                        this.setProperty(properties, RecordedUserPreferences.FURNITURE_ELEVATION + index, Floats.toString(piece.getElevation()));
                        this.setProperty(properties, RecordedUserPreferences.FURNITURE_MOVABLE + index, String(piece.isMovable()));
                        this.setProperty(properties, RecordedUserPreferences.FURNITURE_DOOR_OR_WINDOW + index, String(piece.isDoorOrWindow()));
                        this.setOrRemoveProperty(properties, RecordedUserPreferences.FURNITURE_STAIRCASE_CUT_OUT_SHAPE + index, piece.getStaircaseCutOutShape());
                        const color = piece.getColor();
                        this.setOrRemoveProperty(properties, RecordedUserPreferences.FURNITURE_COLOR + index, color == null ? null : String(color));
                        const rotation = piece.getModelRotation();
                        this.setProperty(properties, RecordedUserPreferences.FURNITURE_MODEL_ROTATION + index,
                            rotation[0].concat(rotation[1], rotation[2]).map(RecordedUserPreferences.rotationValue).join(" "));
                        this.setProperty(properties, RecordedUserPreferences.FURNITURE_MODEL_FLAGS + index, String(piece.getModelFlags()));
                        // For backward compatibility
                        this.setProperty(properties, RecordedUserPreferences.FURNITURE_BACK_FACE_SHOWN + index, String(piece.isBackFaceShown()));
                        const modelSize = piece.getModelSize();
                        this.setOrRemoveProperty(properties, RecordedUserPreferences.FURNITURE_MODEL_SIZE + index, modelSize == null ? null : String(modelSize));
                        this.setOrRemoveProperty(properties, RecordedUserPreferences.FURNITURE_CREATOR + index, piece.getCreator());
                        this.setProperty(properties, RecordedUserPreferences.FURNITURE_ICON_YAW + index, Floats.toString(piece.getIconYaw()));
                        this.setProperty(properties, RecordedUserPreferences.FURNITURE_ICON_PITCH + index, Floats.toString(piece.getIconPitch()));
                        this.setProperty(properties, RecordedUserPreferences.FURNITURE_ICON_SCALE + index, Floats.toString(piece.getIconScale()));
                        this.setProperty(properties, RecordedUserPreferences.FURNITURE_PROPORTIONAL + index, String(piece.isProportional()));
                        index++;
                    }
                }
            }

            // Remove obsolete keys
            for ( ; this.getProperty(properties, RecordedUserPreferences.FURNITURE_NAME + index) !== undefined; index++) {
                const keys = [RecordedUserPreferences.FURNITURE_NAME, RecordedUserPreferences.FURNITURE_CATEGORY, RecordedUserPreferences.FURNITURE_ICON,
                    RecordedUserPreferences.FURNITURE_MODEL, RecordedUserPreferences.FURNITURE_WIDTH, RecordedUserPreferences.FURNITURE_DEPTH,
                    RecordedUserPreferences.FURNITURE_HEIGHT, RecordedUserPreferences.FURNITURE_ELEVATION, RecordedUserPreferences.FURNITURE_MOVABLE,
                    RecordedUserPreferences.FURNITURE_DOOR_OR_WINDOW, RecordedUserPreferences.FURNITURE_STAIRCASE_CUT_OUT_SHAPE,
                    RecordedUserPreferences.FURNITURE_COLOR, RecordedUserPreferences.FURNITURE_MODEL_ROTATION, RecordedUserPreferences.FURNITURE_MODEL_FLAGS,
                    RecordedUserPreferences.FURNITURE_BACK_FACE_SHOWN, RecordedUserPreferences.FURNITURE_MODEL_SIZE, RecordedUserPreferences.FURNITURE_CREATOR,
                    RecordedUserPreferences.FURNITURE_ICON_YAW, RecordedUserPreferences.FURNITURE_ICON_PITCH, RecordedUserPreferences.FURNITURE_ICON_SCALE,
                    RecordedUserPreferences.FURNITURE_PROPORTIONAL];
                for (let k = 0; k < keys.length; k++) {
                    this.removeProperty(properties, keys[k] + index);
                }
            }
        }
    }

    /** Sets the property to <code>value</code>, or removes it when <code>value</code> is <code>null</code>. */
    private setOrRemoveProperty(properties: PreferencesProperties, propertyKey: string, value: string | null): void {
        if (value != null) {
            this.setProperty(properties, propertyKey, value);
        } else {
            this.removeProperty(properties, propertyKey);
        }
    }

    /** Returns the text of a rotation value: "0", "1" or "-1" within 1E-6 of them, else <code>Float.toString</code> (FUP:1164-1174). */
    private static rotationValue(value: number): string {
        if (Math.abs(value) < 1E-6) {
            return "0";
        } else if (Math.abs(value - 1) < 1E-6) {
            return "1";
        } else if (Math.abs(value + 1) < 1E-6) {
            return "-1";
        } else {
            return Floats.toString(value);
        }
    }

    /** Returns the extension an image is uploaded with: <code>.png</code> for a PNG, else <code>.jpg</code>. */
    private static imageExtension(blob: Blob): string {
        return blob.type === "image/png" ? ".png" : ".jpg";
    }

    /**
     * Sets the property <code>key + index</code> to the URL of <code>content</code>; when it is local content that no resource holds yet
     * (itself, or the archive a JAR entry is in) the property is left out until its upload ends, which sets it to the URL of what was
     * uploaded (with the entry's name for a JAR entry).
     */
    private writeContent(properties: PreferencesProperties, key: string, content: URLContent, index: number,
                         extension: (blob: Blob) => string): void {
        const writeResourceUrl = this.writeResourceUrl as string;
        const local = content.isJAREntry() ? URLContent.fromURL(content.getJAREntryURL()) : content;
        const entryName = content.isJAREntry() ? content.getJAREntryName() : null;
        const value = (savedURL: string): string => entryName == null ? savedURL : "jar:" + savedURL + "!/" + entryName;
        if (local instanceof LocalURLContent
                && (!(local instanceof LocalStorageURLContent) || !StorageURLs.isLocalStorage(writeResourceUrl))
                && (!(local instanceof IndexedDBURLContent) || !StorageURLs.isIndexedDB(writeResourceUrl))) {
            if (!this.isSavedContentInResourceScope(local)) {
                // Until the content is uploaded, no other content is kept for this key
                this.removeProperty(properties, key + index);
                if (!this.uploadingBlobs.has(local.getURL()) && !this.abandonedUploads.has(local.getURL())) {
                    this.uploadResource(properties, local, index, key, extension, value);
                }
            } else {
                // Always update uploading blobs map because blob may have been saved elsewhere
                this.uploadingBlobs.delete(local.getURL());
                const savedContent = local.getSavedContent();
                if (savedContent != null) {
                    this.setProperty(properties, key + index, value(savedContent.getURL()));
                }
            }
        } else {
            this.setProperty(properties, key + index, content.getURL());
        }
    }

    /**
     * Saves modifiable textures to the catalog and uploads their new resources.
     */
    private writeModifiableTexturesCatalog(properties: PreferencesProperties): void {
        const writeResourceUrl = this.writeResourceUrl;
        if (writeResourceUrl !== undefined && writeResourceUrl !== "" && this.readResourceUrl !== undefined && this.readResourceUrl !== "") {
            let index = 1;
            const texturesCatalog = this.getTexturesCatalog();
            for (let i = 0; i < texturesCatalog.getCategoriesCount(); i++) {
                const textureCategory = texturesCatalog.getCategory(i);
                for (let j = 0; j < textureCategory.getTexturesCount(); j++) {
                    const catalogTexture = textureCategory.getTexture(j);
                    const textureImage = catalogTexture.getImage();
                    if (catalogTexture.isModifiable() && textureImage instanceof URLContent) {
                        this.setProperty(properties, RecordedUserPreferences.TEXTURE_NAME + index, RecordedUserPreferences.nameOf(catalogTexture.getName(), "com.eteks.sweethome3d.model.CatalogTexture.getName()"));
                        this.setProperty(properties, RecordedUserPreferences.TEXTURE_CATEGORY + index, RecordedUserPreferences.nameOf(textureCategory.getName(), "com.eteks.sweethome3d.model.TexturesCategory.getName()"));
                        this.setProperty(properties, RecordedUserPreferences.TEXTURE_WIDTH + index, Floats.toString(catalogTexture.getWidth()));
                        this.setProperty(properties, RecordedUserPreferences.TEXTURE_HEIGHT + index, Floats.toString(catalogTexture.getHeight()));
                        const creator = catalogTexture.getCreator();
                        if (creator != null) {
                            this.setProperty(properties, RecordedUserPreferences.TEXTURE_CREATOR + index, creator);
                        } else {
                            this.removeProperty(properties, RecordedUserPreferences.TEXTURE_CREATOR + index);
                        }

                        this.writeContent(properties, RecordedUserPreferences.TEXTURE_IMAGE, textureImage, index, RecordedUserPreferences.imageExtension);
                        index++;
                    }
                }
            }

            // Remove obsolete keys
            for ( ; this.getProperty(properties, RecordedUserPreferences.TEXTURE_NAME + index) !== undefined; index++) {
                this.removeProperty(properties, RecordedUserPreferences.TEXTURE_NAME + index);
                this.removeProperty(properties, RecordedUserPreferences.TEXTURE_IMAGE + index);
                this.removeProperty(properties, RecordedUserPreferences.TEXTURE_CATEGORY + index);
                this.removeProperty(properties, RecordedUserPreferences.TEXTURE_WIDTH + index);
                this.removeProperty(properties, RecordedUserPreferences.TEXTURE_HEIGHT + index);
                this.removeProperty(properties, RecordedUserPreferences.TEXTURE_CREATOR + index);
            }
        }
    }

    /**
     * Reads the blob of <code>content</code>, which the property <code>key + index</code> holds, and uploads it as a resource (with a resource store, the backend's, named by its content; else named after a random
     * UUID and the extension <code>extension</code> gives); the preferences wait for the upload to end (<code>write</code>) from the moment the
     * blob is asked. When it ends, the property is <code>value</code> of the URL it was uploaded to.
     */
    private uploadResource(properties: PreferencesProperties, content: LocalURLContent, index: number, key: string,
                           extension: (blob: Blob) => string, value: (savedURL: string) => string): void {
        const contentUrl = content.getURL();
        // The blob may be read asynchronously: mark the content as uploading now, so that the preferences wait for it
        this.uploadingBlobs.set(contentUrl, "");
        content.getBlob({
            blobReady: (blob: Blob): void => {
                const fileName = Uuids.randomUUID();
                this.uploadingBlobs.set(contentUrl, fileName);
                const loadListener = (uploaded: LocalURLContent, uploadedName: string, uploadedIndex: number): void => {
                    if (!this.isSavedContentInResourceScope(uploaded)) {
                        const savedContent = URLContent.fromURL(
                            CoreTools.format((this.readResourceUrl as string).replace(/(%[^s])/g, "%$1"), encodeURIComponent(uploadedName)));
                        uploaded.setSavedContent(savedContent);
                    }
                    this.uploadingBlobs.delete(uploaded.getURL());
                    const saved = uploaded.getSavedContent();
                    if (saved != null) {
                        this.setProperty(properties, key + uploadedIndex, value(saved.getURL()));
                    }
                };
                this.writeResource(content, fileName + extension(blob), index, loadListener, 0);
            },
            blobError: (status: unknown, error: string): void => {
                this.uploadingBlobs.delete(contentUrl);
                this.abandonedUploads.set(contentUrl, true);
                const observer = this.writingObserver;
                if (observer !== undefined && observer.writeFailed !== undefined) {
                    observer.writeFailed(content, status, error);
                }
            }
        });
    }

    /**
     * Returns <code>true</code> if the saved content of the given content exists
     * and depends on the scope where the resources managed by preferences are saved.
     */
    private isSavedContentInResourceScope(urlContent: LocalURLContent): boolean {
        const savedContent = urlContent.getSavedContent();
        const writeResourceUrl = this.writeResourceUrl as string;
        return savedContent != null
            && (!(savedContent instanceof IndexedDBURLContent)
                || !StorageURLs.isIndexedDB(writeResourceUrl)
                || savedContent.getURL().indexOf(writeResourceUrl.substring(0, writeResourceUrl.indexOf("?"))) === 0);
    }

    /**
     * @param urlContent blob content
     * @param path unique file name of the written resource
     * @param index the index of the texture or piece the content is of
     * @param loadListener called when content is uploaded
     * @param attempt how many times this upload was tried again
     */
    private writeResource(urlContent: LocalURLContent, path: string, index: number,
                          loadListener: (content: LocalURLContent, fileName: string, index: number) => void, attempt: number): void {
        const saved = (name: string, content: LocalURLContent): void => {
            const observer = this.writingObserver;
            if (observer !== undefined && observer.writeSucceeded !== undefined) {
                observer.writeSucceeded(content.getBlob());
            }
            loadListener(content, name, index);
        };
        const failed = (status: unknown, error: string): void => {
            const observer = this.writingObserver;
            if (observer !== undefined && observer.writeFailed !== undefined) {
                observer.writeFailed(urlContent.getBlob(), status, error);
            }
            // In case of error, wait 10s before attempting a new upload
            setTimeout((): void => {
                // Check it wasn't saved elsewhere
                if (urlContent.getSavedContent() != null) {
                    loadListener(urlContent, path, index);
                } else if (attempt < RecordedUserPreferences.WRITE_RETRIES) {
                    this.writeResource(urlContent, path, index, loadListener, attempt + 1);
                } else {
                    // Give up for now: the next write uploads the image again
                    this.uploadingBlobs.delete(urlContent.getURL());
                    this.abandonedUploads.set(urlContent.getURL(), true);
                }
            }, 10000);
        };
        const resourceStore = this.resourceStore;
        if (resourceStore !== undefined) {
            // A backend names a resource by its content: the name it tells, not <code>path</code>, is what the preferences read back
            urlContent.getBlob({
                blobReady: (blob: Blob): void => {
                    resourceStore.storeResource(blob, {
                        stored: (name: string): void => saved(name, urlContent),
                        failed: (status: number, message: string): void => failed(status, message)
                    });
                },
                blobError: failed
            });
            return;
        }
        urlContent.writeBlob(this.writeResourceUrl as string, path, {
            blobSaved: (content: LocalURLContent): void => saved(path, content),
            blobError: failed
        }, this.requestHeaders);
    }
}
