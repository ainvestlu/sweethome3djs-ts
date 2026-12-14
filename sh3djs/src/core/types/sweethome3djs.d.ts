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
declare class CoreTools {
    public static format(formatString: string, ...args: unknown[]): string;
}

declare class UserPreferences {
    /** Returns the patterns catalog available to fill plan areas (UserPreferences.js), null when none was set. */
    getPatternsCatalog(): PatternsCatalog | null;

    /**
     * Returns the textures catalog (<code>UserPreferences.getTexturesCatalog</code>, UserPreferences.js), which the preferences of the
     * application always set (Java's <code>UserPreferences</code> subclasses do so in their constructors).
     */
    getTexturesCatalog(): TexturesCatalog;

    /**
     * Returns the furniture catalog (<code>UserPreferences.getFurnitureCatalog</code>, UserPreferences.js), which the preferences of the
     * application always set (Java's <code>UserPreferences</code> subclasses do so in their constructors).
     */
    getFurnitureCatalog(): FurnitureCatalog;

    /**
     * Returns the renderer used to create photos, <code>null</code> when none was chosen (<code>UserPreferences.getPhotoRenderer</code>).
     * The hand-written <code>UserPreferences.js</code> does not implement it yet: the photo and video controllers call it
     * (<code>docs/REFACTOR.md</code>, "Next: carried from the viewcontroller wave", item 26).
     */
    getPhotoRenderer(): string | null;

    /** Sets the renderer used to create photos (<code>UserPreferences.setPhotoRenderer</code>; see {@link #getPhotoRenderer()}). */
    setPhotoRenderer(photoRenderer: string | null): void;

    /**
     * Adds the <code>listener</code> in parameter to these preferences.
     * <br>Caution: a user preferences instance generally exists during all the application ;
     * therefore you should take care of not bounding permanently listeners to this
     * object (for example, do not create anonymous listeners on user preferences
     * in classes depending on an edited home).
     */
    public addPropertyChangeListener(listener: PropertyChangeListener | ((ev: PropertyChangeEvent) => void)): void;
    public addPropertyChangeListener(property: string, listener: PropertyChangeListener | ((ev: PropertyChangeEvent) => void)): void;

    /**
     * Removes the <code>listener</code> in parameter from these preferences.
     */
    public removePropertyChangeListener(property: string, listener: PropertyChangeListener | ((ev: PropertyChangeEvent) => void)): void;
    /** Writes the preferences (UserPreferences.js; throws a <code>RecorderException</code> when it cannot). */
    public write(): void;
    /** The library methods of Java's abstract UserPreferences (RecordedUserPreferences implements them in UserPreferences.js). */
    public languageLibraryExists(languageLibraryLocation: string | null): boolean;
    public addLanguageLibrary(languageLibraryLocation: string | null): void;
    public furnitureLibraryExists(furnitureLibraryLocation: string | null): boolean;
    public addFurnitureLibrary(furnitureLibraryLocation: string | null): void;
    public texturesLibraryExists(texturesLibraryLocation: string | null): boolean;
    public addTexturesLibrary(texturesLibraryLocation: string | null): void;

    /**
     * Returns the length unit currently in use.
     */
    public getLengthUnit(): LengthUnit;

    /**
     * Changes the unit currently in use, and notifies listeners of this change.
     * @param unit one of the values of Unit.
     */
    public setUnit(unit: LengthUnit | null): void;

    /**
     * Returns the preferred language to display information, noted with an ISO 639 code
     * that may be followed by an underscore and an ISO 3166 code.
     */
    public getLanguage(): string;

    /**
     * If {@linkplain #isLanguageEditable() language can be changed}, sets the preferred language to display information,
     * changes current default locale accordingly and notifies listeners of this change.
     * @param language an ISO 639 code that may be followed by an underscore and an ISO 3166 code
     * (for example fr, de, it, en_US, zh_CN). A null language throws a TypeError (Java's NullPointerException) inside.
     */
    public setLanguage(language: string | null): void;

    /**
     * Returns <code>true</code> if the language in preferences can be set.
     * @return <code>true</code> except if <code>user.language</code> System property isn't writable.
     */
    public isLanguageEditable(): boolean;

    /**
     * Returns the string matching <code>resourceKey</code> in current language
     * for the given resource family.
     * <code>resourceFamily</code> should match the absolute path of a .properties resource family,
     * shouldn't start by a slash and may contain dots '.' or slash '/' as folder separators.
     * If <code>resourceParameters</code> isn't empty the string is considered
     * as a format string, and the returned string will be formatted with these parameters.
     * This implementation searches the key in a properties file named as
     * <code>resourceFamily</code>.
     * @throws IllegalArgumentException if no string for the given key can be found
     */
    public getLocalizedString(resourceFamily: string | ClassOf<Controller>, resourceKey: string, ...resourceParameters: unknown[]): string;

    /**
     * Returns the currency in use, noted with ISO 4217 code, or <code>null</code>
     * if prices aren't used in application.
     */
    public getCurrency(): string | null;

    /**
     * Sets the currency in use.
     */
    public setCurrency(currency: string | null): void;

    /**
     * Returns <code>true</code> if Value Added Tax should be taken in account in prices.
     */
    public isValueAddedTaxEnabled(): boolean;

    /**
     * Sets whether Value Added Tax should be taken in account in prices.
     * @param valueAddedTaxEnabled if <code>true</code> VAT will be added to prices.
     */
    public setValueAddedTaxEnabled(valueAddedTaxEnabled: boolean): void;

    /**
     * Returns the Value Added Tax percentage applied to prices by default, or <code>null</code>
     * if VAT isn't taken into account in the application.
     */
    public getDefaultValueAddedTaxPercentage(): BigDecimal;

    /**
     * Sets the Value Added Tax percentage applied to prices by default.
     * @param valueAddedTaxPercentage the default VAT percentage
     */
    public setDefaultValueAddedTaxPercentage(valueAddedTaxPercentage: BigDecimal): void;

    /**
     * Returns <code>true</code> if the furniture catalog should be viewed in a tree.
     */
    public isFurnitureCatalogViewedInTree(): boolean;

    /**
     * Sets whether the furniture catalog should be viewed in a tree or a different way.
     */
    public setFurnitureCatalogViewedInTree(furnitureCatalogViewedInTree: boolean): void;

    /**
     * Returns <code>true</code> if the navigation panel should be displayed.
     */
    public isNavigationPanelVisible(): boolean;

    /**
     * Sets whether the navigation panel should be displayed or not.
     */
    public setNavigationPanelVisible(navigationPanelVisible: boolean): void;

    /**
     * Returns whether interactive editing in 3D view is enabled or not.
     */
    public isEditingIn3DViewEnabled(): boolean;

    /**
     * Sets whether interactive editing in 3D view is enabled or not.
     */
    public setEditingIn3DViewEnabled(editingIn3DViewEnabled: boolean): void;

    /**
     * Sets whether aerial view should be centered on selection or not.
     */
    public setAerialViewCenteredOnSelectionEnabled(aerialViewCenteredOnSelectionEnabled: boolean): void;

    /**
     * Returns whether aerial view should be centered on selection or not.
     */
    public isAerialViewCenteredOnSelectionEnabled(): boolean;

    /**
     * Sets whether the observer camera should be selected at each change.
     */
    public setObserverCameraSelectedAtChange(observerCameraSelectedAtChange: boolean): void;

    /**
     * Returns whether the observer camera should be selected at each change.
     */
    public isObserverCameraSelectedAtChange(): boolean;

    /**
     * Returns <code>true</code> if magnetism is enabled.
     * @return <code>true</code> by default.
     */
    public isMagnetismEnabled(): boolean;

    /**
     * Sets whether magnetism is enabled or not, and notifies
     * listeners of this change.
     * @param magnetismEnabled <code>true</code> if magnetism is enabled,
     * <code>false</code> otherwise.
     */
    public setMagnetismEnabled(magnetismEnabled: boolean): void;

    /**
     * Returns <code>true</code> if rulers are visible.
     * @return <code>true</code> by default.
     */
    public isRulersVisible(): boolean;

    /**
     * Sets whether rulers are visible or not, and notifies
     * listeners of this change.
     * @param rulersVisible <code>true</code> if rulers are visible,
     * <code>false</code> otherwise.
     */
    public setRulersVisible(rulersVisible: boolean): void;

    /**
     * Returns <code>true</code> if plan grid visible.
     * @return <code>true</code> by default.
     */
    public isGridVisible(): boolean;

    /**
     * Sets whether plan grid is visible or not, and notifies
     * listeners of this change.
     * @param gridVisible <code>true</code> if grid is visible,
     * <code>false</code> otherwise.
     */
    public setGridVisible(gridVisible: boolean): void;

    /**
     * Returns the name of the font that should be used by default or <code>null</code>
     * if the default font should be the default one in the application.
     */
    public getDefaultFontName(): string | null;

    /**
     * Sets the name of the font that should be used by default.
     */
    public setDefaultFontName(defaultFontName: string | null): void;

    /**
     * Returns <code>true</code> if furniture should be viewed from its top in plan.
     */
    public isFurnitureViewedFromTop(): boolean;

    /**
     * Sets how furniture icon should be displayed in plan, and notifies
     * listeners of this change.
     * @param furnitureViewedFromTop if <code>true</code> the furniture
     * should be viewed from its top.
     */
    public setFurnitureViewedFromTop(furnitureViewedFromTop: boolean): void;

    /**
     * Returns the size used to generate icons of furniture viewed from top.
     */
    public getFurnitureModelIconSize(): number;

    /**
     * Sets the name of the font that should be used by default.
     */
    public setFurnitureModelIconSize(furnitureModelIconSize: number): void;

    /**
     * Returns <code>true</code> if room floors should be rendered with color or texture
     * in plan.
     * @return <code>false</code> by default.
     */
    public isRoomFloorColoredOrTextured(): boolean;

    /**
     * Sets whether room floors should be rendered with color or texture,
     * and notifies listeners of this change.
     * @param roomFloorColoredOrTextured <code>true</code> if floor color
     * or texture is used, <code>false</code> otherwise.
     */
    public setFloorColoredOrTextured(roomFloorColoredOrTextured: boolean): void;

    /**
     * Returns the wall pattern in plan used by default.
     */
    public getWallPattern(): TextureImage | null;

    /**
     * Sets how walls should be displayed in plan by default, and notifies
     * listeners of this change.
     */
    public setWallPattern(wallPattern: TextureImage | null): void;

    /**
     * Returns the pattern used for new walls in plan or <code>null</code> if it's not set.
     */
    public getNewWallPattern(): TextureImage | null;

    /** Returns the default color of new rooms in home (UserPreferences.js), null when none was set. */
    public getNewRoomFloorColor(): number | null;

    /**
     * Sets how new walls should be displayed in plan, and notifies
     * listeners of this change.
     */
    public setNewWallPattern(newWallPattern: TextureImage | null): void;

    /**
     * Returns default thickness of new walls in home.
     */
    public getNewWallThickness(): number;

    /**
     * Sets default thickness of new walls in home, and notifies
     * listeners of this change.
     */
    public setNewWallThickness(newWallThickness: number): void;

    /**
     * Returns default wall height of new home walls.
     */
    public getNewWallHeight(): number;

    /**
     * Sets default wall height of new walls, and notifies
     * listeners of this change.
     */
    public setNewWallHeight(newWallHeight: number): void;

    /**
     * Returns default baseboard thickness of new walls in home.
     */
    public getNewWallBaseboardThickness(): number;

    /**
     * Returns default baseboard height of new home walls.
     */
    public getNewWallBaseboardHeight(): number;

    /**
     * Returns default thickness of the floor of new levels in home.
     */
    public getNewFloorThickness(): number;

    /**
     * Sets default thickness of the floor of new levels in home, and notifies
     * listeners of this change.
     */
    public setNewFloorThickness(newFloorThickness: number): void;

    /**
     * Returns <code>true</code> if updates should be checked.
     */
    public isCheckUpdatesEnabled(): boolean;

    /**
     * Sets whether updates should be checked or not.
     */
    public setCheckUpdatesEnabled(updatesChecked: boolean): void;

    /**
     * Returns the delay between two automatic save operations of homes for recovery purpose.
     * @return a delay in milliseconds or 0 to disable auto save.
     */
    public getAutoSaveDelayForRecovery(): number;

    /**
     * Sets the delay between two automatic save operations of homes for recovery purpose.
     */
    public setAutoSaveDelayForRecovery(autoSaveDelayForRecovery: number): void;

    /**
     * Returns a list of the recent homes.
     */
    public getRecentHomes(): Array<string>;

    /**
     * Sets the recent homes list and notifies listeners of this change.
     */
    public setRecentHomes(recentHomes: Array<string>): void;

    /**
     * Returns the maximum count of stored cameras in homes that should be proposed to the user.
     */
    public getStoredCamerasMaxCount(): number;

    /**
     * Sets which action tip should be ignored.
     * <br>This method should be overridden to store the ignore information.
     * By default it just notifies listeners of this change.
     */
    public setActionTipIgnored(actionKey: string): void;

    /**
     * Returns whether an action tip should be ignored or not.
     * <br>This method should be overridden to return the display information
     * stored in {@link #setActionTipIgnored(String) setActionTipIgnored}.
     * By default it returns <code>true</code>.
     */
    public isActionTipIgnored(actionKey: string): boolean;

    /**
     * Resets the ignore flag of action tips.
     * <br>This method should be overridden to clear all the display flags.
     * By default it just notifies listeners of this change.
     */
    public resetIgnoredActionTips(): void;

    /**
     * Returns the default text style of a class of selectable item (the hand-written UserPreferences.js answers a <code>TextStyle</code> and
     * reads the name of the class it is given: <code>Room</code> has its own, every other class the same one).
     */
    public getDefaultTextStyle(selectableClass: ClassOf<Selectable>): TextStyle;

    /**
     * Adds the given string to the list of the strings used in auto completion of a <code>property</code>
     * and notifies listeners of this change.
     */
    public addAutoCompletionString(property: string, autoCompletionString: string): void;

    /**
     * Returns a list of the recent textures.
     */
    public getRecentTextures(): Array<TextureImage>;

    /**
     * Sets the recent colors list and notifies listeners of this change.
     */
    public setRecentTextures(recentTextures: Array<TextureImage>): void;
}

declare class URLContent {
    public getURL(): string;

    public static fromURL(url: string): URLContent;
}

declare class HomeURLContent {
    public constructor(content: string);
}

/** The java.text.Format of LengthUnit.js (a decimal or a fraction format): <code>format</code> answers the text of a length or an area. */
interface LengthFormat {
    format(value: number): string;
}

declare class LengthUnit {
    public static inchToCentimeter(length: number): number;

    public static footToCentimeter(length: number): number;

    public getFormatWithUnit(): LengthFormat;

    public getAreaFormatWithUnit(): LengthFormat;

    /** Whether this unit is metric (LengthUnit.js). */
    public isMetric(): boolean;

    public getMagnetizedLength(length: number, maxDelta: number): number;

    public getMinimumLength(): number;

    public getMaximumLength(): number;

    public getMaximumElevation(): number;
}

declare class DefaultUserPreferences extends UserPreferences {
    public constructor(readCatalogs: boolean, localizedPreferences: UserPreferences | null);
}

/**
 * The Java <code>Class&lt;? extends T&gt;</code> of the viewcontroller: the constructor of <code>T</code> or of a subclass.
 * <code>UserPreferences.getLocalizedString</code> reads its static <code>__class</code>.
 */
type ClassOf<T> = abstract new (...args: never[]) => T;

/** The controller of a threaded task (<code>ThreadedTaskController</code> of Java), which the fork does not port: only its name is typed. */
interface ThreadedTaskController {}

/** The controller of the print preview (<code>PrintPreviewController</code> of Java), which the fork does not port: only its name is typed. */
interface PrintPreviewController {}
