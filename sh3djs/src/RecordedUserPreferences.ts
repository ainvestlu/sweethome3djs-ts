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

                        if (textureImage instanceof LocalURLContent
                                && (!(textureImage instanceof LocalStorageURLContent) || !StorageURLs.isLocalStorage(writeResourceUrl))
                                && (!(textureImage instanceof IndexedDBURLContent) || !StorageURLs.isIndexedDB(writeResourceUrl))) {
                            if (!this.isSavedContentInResourceScope(textureImage)) {
                                // Until the image is uploaded, no other texture's image is kept for this index
                                this.removeProperty(properties, RecordedUserPreferences.TEXTURE_IMAGE + index);
                                if (!this.uploadingBlobs.has(textureImage.getURL()) && !this.abandonedUploads.has(textureImage.getURL())) {
                                    this.uploadTextureImage(properties, textureImage, index);
                                }
                            } else {
                                // Always update uploading blobs map because blob may have been saved elsewhere
                                this.uploadingBlobs.delete(textureImage.getURL());
                                const savedContent = textureImage.getSavedContent();
                                if (savedContent != null) {
                                    this.setProperty(properties, RecordedUserPreferences.TEXTURE_IMAGE + index, savedContent.getURL());
                                }
                            }
                        } else {
                            this.setProperty(properties, RecordedUserPreferences.TEXTURE_IMAGE + index, textureImage.getURL());
                        }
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
     * Reads the blob of <code>textureImage</code>, which is the texture at <code>index</code>, and uploads it as a resource; the preferences
     * wait for the upload to end (<code>write</code>) from the moment the blob is asked.
     */
    private uploadTextureImage(properties: PreferencesProperties, textureImage: LocalURLContent, index: number): void {
        const textureImageUrl = textureImage.getURL();
        // The blob may be read asynchronously: mark the image as uploading now, so that the preferences wait for it
        this.uploadingBlobs.set(textureImageUrl, "");
        textureImage.getBlob({
            blobReady: (blob: Blob): void => {
                const textureImageFileName = Uuids.randomUUID();
                this.uploadingBlobs.set(textureImageUrl, textureImageFileName);
                const imageExtension = blob.type === "image/png" ? ".png" : ".jpg";
                const loadListener = (content: LocalURLContent, fileName: string, textureIndex: number): void => {
                    if (!this.isSavedContentInResourceScope(content)) {
                        const savedContent = URLContent.fromURL(
                            CoreTools.format((this.readResourceUrl as string).replace(/(%[^s])/g, "%$1"), encodeURIComponent(fileName)));
                        content.setSavedContent(savedContent);
                    }
                    this.uploadingBlobs.delete(content.getURL());
                    const saved = content.getSavedContent();
                    if (saved != null) {
                        this.setProperty(properties, RecordedUserPreferences.TEXTURE_IMAGE + textureIndex, saved.getURL());
                    }
                };
                this.writeResource(textureImage, textureImageFileName + imageExtension, index, loadListener, 0);
            },
            blobError: (status: unknown, error: string): void => {
                this.uploadingBlobs.delete(textureImageUrl);
                this.abandonedUploads.set(textureImageUrl, true);
                const observer = this.writingObserver;
                if (observer !== undefined && observer.writeFailed !== undefined) {
                    observer.writeFailed(textureImage, status, error);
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
     * @param index the index of the texture
     * @param loadListener called when content is uploaded
     * @param attempt how many times this upload was tried again
     */
    private writeResource(urlContent: LocalURLContent, path: string, index: number,
                          loadListener: (content: LocalURLContent, fileName: string, textureIndex: number) => void, attempt: number): void {
        urlContent.writeBlob(this.writeResourceUrl as string, path, {
            blobSaved: (content: LocalURLContent): void => {
                const observer = this.writingObserver;
                if (observer !== undefined && observer.writeSucceeded !== undefined) {
                    observer.writeSucceeded(content.getBlob());
                }
                loadListener(content, path, index);
            },
            blobError: (status: unknown, error: string): void => {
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
            }
        });
    }
}
