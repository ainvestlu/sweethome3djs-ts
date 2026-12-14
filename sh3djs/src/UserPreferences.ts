/*
 * Converted from Sweet Home 3D JS 7.5.2's UserPreferences.js on 2026-12-14, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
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
 * User preferences: the settings of the user, the catalogues and the localized strings. Abstract, as Java's class: a subclass
 * says how the libraries are kept (<code>RecordedUserPreferences</code> stores them in the browser or on a server,
 * <code>DefaultUserPreferences</code> reads the bundled resources and stores nothing).
 * Adapted from UserPreferences.java
 * @author Emmanuel Puybaret
 */
abstract class UserPreferences {
    /** The languages (and the countries) of the localization files of the page. */
    public static readonly DEFAULT_SUPPORTED_LANGUAGES: string[] = ["bg", "cs", "de", "el", "en", "es", "fr", "it", "ja", "hu", "nl", "pl", "pt", "pt_BR", "ru", "sv", "vi", "zh_CN", "zh_TW"];

    public static readonly DEFAULT_TEXT_STYLE: TextStyle = new TextStyle(18);

    public static readonly DEFAULT_ROOM_TEXT_STYLE: TextStyle = new TextStyle(24);

    private static readonly FURNITURE_CATALOG_FAMILY: string = "DefaultFurnitureCatalog";

    private static readonly TEXTURES_CATALOG_FAMILY: string = "DefaultTexturesCatalog";

    private readonly propertyChangeSupport: PropertyChangeSupport = new PropertyChangeSupport(this);

    private resourceBundles: ResourceBundleTools.Bundles = [];

    private furnitureCatalogResourceBundles: ResourceBundleTools.Bundles = [];

    private texturesCatalogResourceBundles: ResourceBundleTools.Bundles = [];

    /** Set by the constructor of the subclass, as in Java. */
    private furnitureCatalog!: FurnitureCatalog;

    /** Set by the constructor of the subclass, as in Java. */
    private texturesCatalog!: TexturesCatalog;

    private patternsCatalog: PatternsCatalog | null = null;

    private defaultCountry: string = "";

    private supportedLanguages: string[] = UserPreferences.DEFAULT_SUPPORTED_LANGUAGES;

    private language: string;

    private currency: string | null = null;

    private valueAddedTaxEnabled: boolean = false;

    private defaultValueAddedTaxPercentage: BigDecimal | null = null;

    /** Set by the constructor of the subclass, as in Java. */
    private unit: LengthUnit | null = null;

    private furnitureCatalogViewedInTree: boolean = false;

    private navigationPanelVisible: boolean = true;

    private editingIn3DViewEnabled: boolean = false;

    private aerialViewCenteredOnSelectionEnabled: boolean = false;

    private observerCameraSelectedAtChange: boolean = true;

    private magnetismEnabled: boolean = true;

    private rulersVisible: boolean = true;

    private gridVisible: boolean = true;

    private defaultFontName: string | null = null;

    private furnitureViewedFromTop: boolean = true;

    private furnitureModelIconSize: number = 128;

    private roomFloorColoredOrTextured: boolean = true;

    private wallPattern: TextureImage | null = null;

    private newWallPattern: TextureImage | null = null;

    private newWallThickness: number = 7.5;

    private newWallHeight: number = 250;

    private newWallBaseboardThickness: number = 1;

    private newWallBaseboardHeight: number = 7;

    private newRoomFloorColor: number | null = null;

    private newFloorThickness: number = 12;

    private checkUpdatesEnabled: boolean = false;

    private autoSaveDelayForRecovery: number = 0;

    private recentHomes: string[] = [];

    private autoCompletionStrings: Map<string, string[]> = new Map<string, string[]>();

    private recentColors: number[] = [];

    private recentTextures: TextureImage[] = [];

    private photoRenderer: string | null = null;

    /**
     * Creates user preferences whose language is the closest to the default locale among the supported languages, English if none is
     * near, and sets the default locale from it.
     */
    public constructor() {
        this.language = this.findLanguage();
        this.updateDefaultLocale();
    }

    /**
     * Returns the supported language closest to the default locale (and keeps the country of that locale for the default locale
     * <code>updateDefaultLocale</code> sets): the exact "language_COUNTRY" if it is supported, else the first language that starts
     * with the locale's language, else English. For example simplified Chinese is used even by Chinese users not from China
     * (zh_?), unless their exact locale is supported as in Taiwan (zh_TW).
     * Adapted from the constructor of UserPreferences.java (UP:154-172)
     */
    private findLanguage(): string {
        const defaultLocale = Locales.getDefault() ?? "en";
        let defaultLanguage = defaultLocale;
        this.defaultCountry = "";
        const underscoreIndex = defaultLocale.indexOf("_");
        if (underscoreIndex > 0) {
            this.defaultCountry = defaultLocale.substring(underscoreIndex + 1);
            defaultLanguage = defaultLocale.substring(0, underscoreIndex);
        }
        let found: string | null = null;
        for (let i = 0; i < this.supportedLanguages.length; i++) {
            const supportedLanguage = this.supportedLanguages[i];
            if (this.defaultCountry !== "" && supportedLanguage === defaultLanguage + "_" + this.defaultCountry
                    || this.defaultCountry === "" && supportedLanguage === defaultLanguage) {
                found = supportedLanguage;
                break; // Found the exact supported language
            } else if (found == null && supportedLanguage.indexOf(defaultLanguage) === 0) {
                found = supportedLanguage; // Found a supported language
            }
        }
        // If no language was found, let's use English by default
        return found != null ? found : "en";
    }

    /**
     * Updates the default locale from the language of these preferences.
     */
    private updateDefaultLocale(): void {
        if (this.language.indexOf("_") !== -1 || this.defaultCountry === "") {
            Locales.setDefault(this.language);
        } else {
            Locales.setDefault(this.language + "_" + this.defaultCountry);
        }
    }

    /**
     * Writes user preferences. Does nothing here: the preferences that keep what they hold write it.
     */
    public write(): void {
        // Does nothing
    }

    /**
     * Adds the property change <code>listener</code> in parameter to these preferences, or, with a property name, to listen only
     * to the changes of that property. The listener is a function that will receive in parameter an event of {@link PropertyChangeEvent} class.
     */
    public addPropertyChangeListener(listener: PropertyChangeSupport.Listener): void;
    public addPropertyChangeListener(property: UserPreferences.Property, listener: PropertyChangeSupport.Listener): void;
    public addPropertyChangeListener(propertyOrListener: UserPreferences.Property | PropertyChangeSupport.Listener,
                                     listener?: PropertyChangeSupport.Listener): void {
        if (typeof propertyOrListener === "string") {
            this.propertyChangeSupport.addPropertyChangeListener(propertyOrListener, listener as PropertyChangeSupport.Listener);
        } else {
            this.propertyChangeSupport.addPropertyChangeListener(propertyOrListener);
        }
    }

    /**
     * Removes the property change <code>listener</code> in parameter from these preferences, or, with a property name, the one that
     * listened to the changes of that property.
     */
    public removePropertyChangeListener(listener: PropertyChangeSupport.Listener): void;
    public removePropertyChangeListener(property: UserPreferences.Property, listener: PropertyChangeSupport.Listener): void;
    public removePropertyChangeListener(propertyOrListener: UserPreferences.Property | PropertyChangeSupport.Listener,
                                        listener?: PropertyChangeSupport.Listener): void {
        if (typeof propertyOrListener === "string") {
            this.propertyChangeSupport.removePropertyChangeListener(propertyOrListener, listener as PropertyChangeSupport.Listener);
        } else {
            this.propertyChangeSupport.removePropertyChangeListener(propertyOrListener);
        }
    }

    /**
     * Returns the furniture catalog.
     */
    public getFurnitureCatalog(): FurnitureCatalog {
        return this.furnitureCatalog;
    }

    /**
     * Sets furniture catalog.
     */
    protected setFurnitureCatalog(catalog: FurnitureCatalog): void {
        this.furnitureCatalog = catalog;
    }

    /**
     * Returns the textures catalog.
     */
    public getTexturesCatalog(): TexturesCatalog {
        return this.texturesCatalog;
    }

    /**
     * Sets textures catalog.
     */
    protected setTexturesCatalog(catalog: TexturesCatalog): void {
        this.texturesCatalog = catalog;
    }

    /**
     * Returns the patterns catalog available to fill plan areas, null when none was set.
     */
    public getPatternsCatalog(): PatternsCatalog | null {
        return this.patternsCatalog;
    }

    /**
     * Sets the patterns available to fill plan areas.
     */
    protected setPatternsCatalog(catalog: PatternsCatalog): void {
        this.patternsCatalog = catalog;
    }

    /**
     * Returns the length unit currently in use.
     */
    public getLengthUnit(): LengthUnit {
        return this.unit!;
    }

    /**
     * Changes the unit currently in use, and notifies listeners of this change.
     * @param unit one of the values of LengthUnit.
     */
    public setUnit(unit: LengthUnit | null): void {
        if (this.unit !== unit) {
            const oldUnit = this.unit;
            this.unit = unit;
            this.propertyChangeSupport.firePropertyChange("UNIT", oldUnit, unit);
        }
    }

    /**
     * Returns the preferred language to display information, noted with an ISO 639 code
     * that may be followed by an underscore and an ISO 3166 code.
     */
    public getLanguage(): string {
        return this.language;
    }

    /**
     * If language can be changed, sets the preferred language to display information,
     * changes current default locale accordingly and notifies listeners of this change.
     * @param language an ISO 639 code that may be followed by an underscore and an ISO 3166 code
     *            (for example fr, de, it, en_US, zh_CN); null throws, as Java's <code>language.equals</code> does.
     */
    public setLanguage(language: string | null): void {
        Objects.requireTarget(language, "String.equals(Object)", "language");
        if (language !== this.language && this.isLanguageEditable()) {
            const oldLanguage = this.language;
            this.language = language;
            // Make it accessible to other localized parts (e.g. LengthUnit)
            this.updateDefaultLocale();
            this.resourceBundles = [];
            this.furnitureCatalogResourceBundles = [];
            this.texturesCatalogResourceBundles = [];
            this.propertyChangeSupport.firePropertyChange("LANGUAGE", oldLanguage, language);
        }
    }

    /**
     * Returns <code>true</code> if the language in preferences can be set.
     */
    public isLanguageEditable(): boolean {
        return true;
    }

    /**
     * Returns the array of default available languages in Sweet Home 3D.
     * @return an array of languages_countries ISO representations
     */
    public getDefaultSupportedLanguages(): string[] {
        return UserPreferences.DEFAULT_SUPPORTED_LANGUAGES.slice(0);
    }

    /**
     * Returns the array of available languages in Sweet Home 3D including languages in libraries.
     */
    public getSupportedLanguages(): string[] {
        return this.supportedLanguages.slice(0);
    }

    /**
     * Sets the available languages in Sweet Home 3D, and notifies listeners of this change. The language of these preferences changes too,
     * to the supported language closest to the default locale, when the new languages do not include it (this is the page's own
     * addition: Java's <code>setSupportedLanguages</code> keeps the language).
     */
    public setSupportedLanguages(supportedLanguages: string[]): void {
        if (!Arrays.deepEquals(this.supportedLanguages, supportedLanguages)) {
            const oldSupportedLanguages = this.supportedLanguages;
            const oldLanguage = this.language;
            this.supportedLanguages = supportedLanguages.slice(0);
            if (this.supportedLanguages.indexOf(this.language) === -1) {
                this.language = this.findLanguage();
                this.updateDefaultLocale();
            }
            this.propertyChangeSupport.firePropertyChange("SUPPORTED_LANGUAGES", oldSupportedLanguages, supportedLanguages);
            if (oldLanguage !== this.language) {
                this.propertyChangeSupport.firePropertyChange("LANGUAGE", oldLanguage, this.language);
            }
        }
    }

    /** Calls <code>CoreTools.getStringFromKey</code> with its parameters in one array, which the compiled code does without a helper of its own. */
    private static lookup(parameters: unknown[]): string {
        return (CoreTools.getStringFromKey as (...parameters: unknown[]) => string).apply(null, parameters);
    }

    /**
     * Returns the string matching <code>resourceKey</code> in current language in the
     * context of <code>resourceClass</code>: the key looked up is <code>"<i>ClassName</i>.<i>resourceKey</i>"</code> in the
     * localization files, the class name being the last part of the <code>__class</code> of a constructor, or the string itself.
     * <code>"DefaultFurnitureCatalog"</code> and <code>"DefaultTexturesCatalog"</code> name the files of the two catalogues, which have no prefix.
     * If <code>resourceParameters</code> isn't empty the string is considered
     * as a format string, and the returned string will be formatted with these parameters.
     * @throws IllegalArgumentError if no string for the given key can be found
     */
    public getLocalizedString(resourceClass: string | ClassOf<Controller>, resourceKey: string, ...resourceParameters: unknown[]): string {
        if (resourceClass === UserPreferences.FURNITURE_CATALOG_FAMILY || resourceClass === UserPreferences.TEXTURES_CATALOG_FAMILY) {
            return UserPreferences.lookup(([this.getResourceBundles(resourceClass), resourceKey] as unknown[]).concat(resourceParameters));
        } else {
            const className = UserPreferences.getClassName(resourceClass);
            return UserPreferences.lookup(([this.getResourceBundles(className), className + "." + resourceKey] as unknown[]).concat(resourceParameters));
        }
    }

    /**
     * Returns the simple name of <code>resourceClass</code>: the string itself, or the last part of the <code>__class</code> of a constructor.
     */
    private static getClassName(resourceClass: string | ClassOf<Controller>): string {
        if (typeof resourceClass === "string") {
            return resourceClass;
        }
        const javaClass = (resourceClass as { __class?: string }).__class;
        if (javaClass == null) {
            throw new IllegalArgumentError("Can't find resource bundle for a class without a name");
        }
        return javaClass.substring(javaClass.lastIndexOf(".") + 1);
    }

    /**
     * Returns the resource bundles of the catalogue <code>resourceFamily</code> (<code>"DefaultFurnitureCatalog"</code> or
     * <code>"DefaultTexturesCatalog"</code>), or, for anything else, of the localization files, the most specific locale first.
     */
    public getResourceBundles(resourceFamily: string): ResourceBundleTools.Bundles {
        if (resourceFamily === UserPreferences.FURNITURE_CATALOG_FAMILY) {
            if (this.furnitureCatalogResourceBundles.length === 0) {
                this.furnitureCatalogResourceBundles = CoreTools.loadResourceBundles("resources/DefaultFurnitureCatalog", Locales.getDefault());
            }
            return this.furnitureCatalogResourceBundles;
        } else if (resourceFamily === UserPreferences.TEXTURES_CATALOG_FAMILY) {
            if (this.texturesCatalogResourceBundles.length === 0) {
                this.texturesCatalogResourceBundles = CoreTools.loadResourceBundles("resources/DefaultTexturesCatalog", Locales.getDefault());
            }
            return this.texturesCatalogResourceBundles;
        } else {
            if (this.resourceBundles.length === 0) {
                this.resourceBundles = CoreTools.loadResourceBundles("resources/localization", Locales.getDefault());
            }
            return this.resourceBundles;
        }
    }

    /**
     * Returns the default currency in use, noted with ISO 4217 code, or <code>null</code>
     * if prices aren't used in application.
     */
    public getCurrency(): string | null {
        return this.currency;
    }

    /**
     * Sets the default currency in use.
     */
    public setCurrency(currency: string | null): void {
        if (currency !== this.currency) {
            const oldCurrency = this.currency;
            this.currency = currency;
            this.propertyChangeSupport.firePropertyChange("CURRENCY", oldCurrency, currency);
        }
    }

    /**
     * Returns <code>true</code> if Value Added Tax should be taken in account in prices.
     */
    public isValueAddedTaxEnabled(): boolean {
        return this.valueAddedTaxEnabled;
    }

    /**
     * Sets whether Value Added Tax should be taken in account in prices.
     * @param valueAddedTaxEnabled if <code>true</code> VAT will be added to prices.
     */
    public setValueAddedTaxEnabled(valueAddedTaxEnabled: boolean): void {
        if (this.valueAddedTaxEnabled !== valueAddedTaxEnabled) {
            this.valueAddedTaxEnabled = valueAddedTaxEnabled;
            this.propertyChangeSupport.firePropertyChange("VALUE_ADDED_TAX_ENABLED", !valueAddedTaxEnabled, valueAddedTaxEnabled);
        }
    }

    /**
     * Returns the Value Added Tax percentage applied to prices by default, or <code>null</code>
     * if VAT isn't taken into account in the application.
     */
    public getDefaultValueAddedTaxPercentage(): BigDecimal | null {
        return this.defaultValueAddedTaxPercentage;
    }

    /**
     * Sets the Value Added Tax percentage applied to prices by default.
     * @param valueAddedTaxPercentage the default VAT percentage
     */
    public setDefaultValueAddedTaxPercentage(valueAddedTaxPercentage: BigDecimal | null): void {
        if (valueAddedTaxPercentage !== this.defaultValueAddedTaxPercentage
                && (valueAddedTaxPercentage == null || !valueAddedTaxPercentage.equals(this.defaultValueAddedTaxPercentage))) {
            const oldValueAddedTaxPercentage = this.defaultValueAddedTaxPercentage;
            this.defaultValueAddedTaxPercentage = valueAddedTaxPercentage;
            this.propertyChangeSupport.firePropertyChange("DEFAULT_VALUE_ADDED_TAX_PERCENTAGE", oldValueAddedTaxPercentage, valueAddedTaxPercentage);
        }
    }

    /**
     * Returns <code>true</code> if the furniture catalog should be viewed in a tree.
     */
    public isFurnitureCatalogViewedInTree(): boolean {
        return this.furnitureCatalogViewedInTree;
    }

    /**
     * Sets whether the furniture catalog should be viewed in a tree or a different way.
     */
    public setFurnitureCatalogViewedInTree(furnitureCatalogViewedInTree: boolean): void {
        if (this.furnitureCatalogViewedInTree !== furnitureCatalogViewedInTree) {
            this.furnitureCatalogViewedInTree = furnitureCatalogViewedInTree;
            this.propertyChangeSupport.firePropertyChange("FURNITURE_CATALOG_VIEWED_IN_TREE", !furnitureCatalogViewedInTree, furnitureCatalogViewedInTree);
        }
    }

    /**
     * Returns <code>true</code> if the navigation panel should be displayed.
     */
    public isNavigationPanelVisible(): boolean {
        return this.navigationPanelVisible;
    }

    /**
     * Sets whether the navigation panel should be displayed or not.
     */
    public setNavigationPanelVisible(navigationPanelVisible: boolean): void {
        if (this.navigationPanelVisible !== navigationPanelVisible) {
            this.navigationPanelVisible = navigationPanelVisible;
            this.propertyChangeSupport.firePropertyChange("NAVIGATION_PANEL_VISIBLE", !navigationPanelVisible, navigationPanelVisible);
        }
    }

    /**
     * Returns whether interactive editing in 3D view is enabled or not.
     */
    public isEditingIn3DViewEnabled(): boolean {
        return this.editingIn3DViewEnabled;
    }

    /**
     * Sets whether interactive editing in 3D view is enabled or not.
     */
    public setEditingIn3DViewEnabled(editingIn3DViewEnabled: boolean): void {
        if (editingIn3DViewEnabled !== this.editingIn3DViewEnabled) {
            this.editingIn3DViewEnabled = editingIn3DViewEnabled;
            this.propertyChangeSupport.firePropertyChange("EDITING_IN_3D_VIEW_ENABLED", !editingIn3DViewEnabled, editingIn3DViewEnabled);
        }
    }

    /**
     * Returns whether observer camera should be centered on selection or not.
     */
    public isAerialViewCenteredOnSelectionEnabled(): boolean {
        return this.aerialViewCenteredOnSelectionEnabled;
    }

    /**
     * Sets whether the aerial view should be centered on selection or not.
     */
    public setAerialViewCenteredOnSelectionEnabled(aerialViewCenteredOnSelectionEnabled: boolean): void {
        if (aerialViewCenteredOnSelectionEnabled !== this.aerialViewCenteredOnSelectionEnabled) {
            this.aerialViewCenteredOnSelectionEnabled = aerialViewCenteredOnSelectionEnabled;
            this.propertyChangeSupport.firePropertyChange("AERIAL_VIEW_CENTERED_ON_SELECTION_ENABLED",
                !aerialViewCenteredOnSelectionEnabled, aerialViewCenteredOnSelectionEnabled);
        }
    }

    /**
     * Returns whether the observer camera should be selected at each change.
     */
    public isObserverCameraSelectedAtChange(): boolean {
        return this.observerCameraSelectedAtChange;
    }

    /**
     * Sets whether the observer camera should be selected at each change.
     */
    public setObserverCameraSelectedAtChange(observerCameraSelectedAtChange: boolean): void {
        if (observerCameraSelectedAtChange !== this.observerCameraSelectedAtChange) {
            this.observerCameraSelectedAtChange = observerCameraSelectedAtChange;
            this.propertyChangeSupport.firePropertyChange("OBSERVER_CAMERA_SELECTED_AT_CHANGE",
                !observerCameraSelectedAtChange, observerCameraSelectedAtChange);
        }
    }

    /**
     * Returns <code>true</code> if magnetism is enabled.
     */
    public isMagnetismEnabled(): boolean {
        return this.magnetismEnabled;
    }

    /**
     * Sets whether magnetism is enabled or not, and notifies listeners of this change.
     */
    public setMagnetismEnabled(magnetismEnabled: boolean): void {
        if (this.magnetismEnabled !== magnetismEnabled) {
            this.magnetismEnabled = magnetismEnabled;
            this.propertyChangeSupport.firePropertyChange("MAGNETISM_ENABLED", !magnetismEnabled, magnetismEnabled);
        }
    }

    /**
     * Returns <code>true</code> if rulers are visible.
     */
    public isRulersVisible(): boolean {
        return this.rulersVisible;
    }

    /**
     * Sets whether rulers are visible or not, and notifies listeners of this change.
     */
    public setRulersVisible(rulersVisible: boolean): void {
        if (this.rulersVisible !== rulersVisible) {
            this.rulersVisible = rulersVisible;
            this.propertyChangeSupport.firePropertyChange("RULERS_VISIBLE", !rulersVisible, rulersVisible);
        }
    }

    /**
     * Returns <code>true</code> if plan grid visible.
     */
    public isGridVisible(): boolean {
        return this.gridVisible;
    }

    /**
     * Sets whether plan grid is visible or not, and notifies listeners of this change.
     */
    public setGridVisible(gridVisible: boolean): void {
        if (this.gridVisible !== gridVisible) {
            this.gridVisible = gridVisible;
            this.propertyChangeSupport.firePropertyChange("GRID_VISIBLE", !gridVisible, gridVisible);
        }
    }

    /**
     * Returns the name of the font that should be used by default, or <code>null</code> if the default font should be the default one
     * of the system.
     */
    public getDefaultFontName(): string | null {
        return this.defaultFontName;
    }

    /**
     * Sets the name of the font that should be used by default.
     */
    public setDefaultFontName(defaultFontName: string | null): void {
        if (defaultFontName !== this.defaultFontName) {
            const oldName = this.defaultFontName;
            this.defaultFontName = defaultFontName;
            this.propertyChangeSupport.firePropertyChange("DEFAULT_FONT_NAME", oldName, defaultFontName);
        }
    }

    /**
     * Returns <code>true</code> if furniture should be viewed from its top in the plan.
     */
    public isFurnitureViewedFromTop(): boolean {
        return this.furnitureViewedFromTop;
    }

    /**
     * Sets how furniture icon should be displayed in plan, and notifies listeners of this change.
     */
    public setFurnitureViewedFromTop(furnitureViewedFromTop: boolean): void {
        if (this.furnitureViewedFromTop !== furnitureViewedFromTop) {
            this.furnitureViewedFromTop = furnitureViewedFromTop;
            this.propertyChangeSupport.firePropertyChange("FURNITURE_VIEWED_FROM_TOP", !furnitureViewedFromTop, furnitureViewedFromTop);
        }
    }

    /**
     * Returns the size used to generate icons of furniture viewed from top.
     */
    public getFurnitureModelIconSize(): number {
        return this.furnitureModelIconSize;
    }

    /**
     * Sets the name of the font that should be used by default.
     */
    public setFurnitureModelIconSize(furnitureModelIconSize: number): void {
        if (furnitureModelIconSize !== this.furnitureModelIconSize) {
            const oldSize = this.furnitureModelIconSize;
            this.furnitureModelIconSize = furnitureModelIconSize;
            this.propertyChangeSupport.firePropertyChange("FURNITURE_MODEL_ICON_SIZE", oldSize, furnitureModelIconSize);
        }
    }

    /**
     * Returns <code>true</code> if room rendering in plan should depend on floor color or texture.
     */
    public isRoomFloorColoredOrTextured(): boolean {
        return this.roomFloorColoredOrTextured;
    }

    /**
     * Sets whether room rendering in plan should depend on floor color or texture, and notifies listeners of this change.
     */
    public setFloorColoredOrTextured(roomFloorColoredOrTextured: boolean): void {
        if (this.roomFloorColoredOrTextured !== roomFloorColoredOrTextured) {
            this.roomFloorColoredOrTextured = roomFloorColoredOrTextured;
            this.propertyChangeSupport.firePropertyChange("ROOM_FLOOR_COLORED_OR_TEXTURED", !roomFloorColoredOrTextured, roomFloorColoredOrTextured);
        }
    }

    /**
     * Returns the wall pattern in plan used by default.
     */
    public getWallPattern(): TextureImage | null {
        return this.wallPattern;
    }

    /**
     * Sets how walls should be displayed in plan by default, and notifies listeners of this change.
     */
    public setWallPattern(wallPattern: TextureImage | null): void {
        if (this.wallPattern !== wallPattern) {
            const oldWallPattern = this.wallPattern;
            this.wallPattern = wallPattern;
            this.propertyChangeSupport.firePropertyChange("WALL_PATTERN", oldWallPattern, wallPattern);
        }
    }

    /**
     * Returns the pattern used for new walls in plan or <code>null</code> if it's not set.
     */
    public getNewWallPattern(): TextureImage | null {
        return this.newWallPattern;
    }

    /**
     * Sets how new walls should be displayed in plan, and notifies listeners of this change.
     */
    public setNewWallPattern(newWallPattern: TextureImage | null): void {
        if (this.newWallPattern !== newWallPattern) {
            const oldWallPattern = this.newWallPattern;
            this.newWallPattern = newWallPattern;
            this.propertyChangeSupport.firePropertyChange("NEW_WALL_PATTERN", oldWallPattern, newWallPattern);
        }
    }

    /**
     * Returns the default thickness of a new wall in home, a float.
     */
    public getNewWallThickness(): number {
        return this.newWallThickness;
    }

    /**
     * Sets the default thickness of a new wall in home (rounded to a float), and notifies listeners of this change.
     */
    public setNewWallThickness(newWallThickness: number): void {
        const thickness = Math.fround(newWallThickness);
        if (this.newWallThickness !== thickness) {
            const oldDefaultThickness = this.newWallThickness;
            this.newWallThickness = thickness;
            this.propertyChangeSupport.firePropertyChange("NEW_WALL_THICKNESS", oldDefaultThickness, thickness);
        }
    }

    /**
     * Returns the default wall height of a new home, a float.
     */
    public getNewWallHeight(): number {
        return this.newWallHeight;
    }

    /**
     * Sets the default wall height of a new wall in home (rounded to a float), and notifies listeners of this change.
     */
    public setNewWallHeight(newWallHeight: number): void {
        const height = Math.fround(newWallHeight);
        if (this.newWallHeight !== height) {
            const oldWallHeight = this.newWallHeight;
            this.newWallHeight = height;
            this.propertyChangeSupport.firePropertyChange("NEW_WALL_HEIGHT", oldWallHeight, height);
        }
    }

    /**
     * Returns the default baseboard thickness of a new wall in home, a float.
     */
    public getNewWallBaseboardThickness(): number {
        return this.newWallBaseboardThickness;
    }

    /**
     * Sets the default baseboard thickness of a new wall in home (rounded to a float), and notifies listeners of this change.
     */
    public setNewWallBaseboardThickness(newWallBaseboardThickness: number): void {
        const thickness = Math.fround(newWallBaseboardThickness);
        if (this.newWallBaseboardThickness !== thickness) {
            const oldThickness = this.newWallBaseboardThickness;
            this.newWallBaseboardThickness = thickness;
            this.propertyChangeSupport.firePropertyChange("NEW_WALL_SIDEBOARD_THICKNESS", oldThickness, thickness);
        }
    }

    /**
     * Returns the default baseboard height of a new wall in home, a float.
     */
    public getNewWallBaseboardHeight(): number {
        return this.newWallBaseboardHeight;
    }

    /**
     * Sets the default baseboard height of a new wall in home (rounded to a float), and notifies listeners of this change.
     */
    public setNewWallBaseboardHeight(newWallBaseboardHeight: number): void {
        const height = Math.fround(newWallBaseboardHeight);
        if (this.newWallBaseboardHeight !== height) {
            const oldHeight = this.newWallBaseboardHeight;
            this.newWallBaseboardHeight = height;
            this.propertyChangeSupport.firePropertyChange("NEW_WALL_SIDEBOARD_HEIGHT", oldHeight, height);
        }
    }

    /**
     * Returns the default color of new rooms in home, or <code>null</code> if none was set.
     */
    public getNewRoomFloorColor(): number | null {
        return this.newRoomFloorColor;
    }

    /**
     * Sets the default color of new rooms in home, and notifies listeners of this change.
     */
    public setNewRoomFloorColor(newRoomFloorColor: number | null): void {
        if (this.newRoomFloorColor !== newRoomFloorColor) {
            const oldRoomFloorColor = this.newRoomFloorColor;
            this.newRoomFloorColor = newRoomFloorColor;
            this.propertyChangeSupport.firePropertyChange("NEW_ROOM_FLOOR_COLOR", oldRoomFloorColor, newRoomFloorColor);
        }
    }

    /**
     * Returns the default thickness of the floor of a new level in home, a float.
     */
    public getNewFloorThickness(): number {
        return this.newFloorThickness;
    }

    /**
     * Sets the default thickness of the floor of a new level in home (rounded to a float), and notifies listeners of this change.
     */
    public setNewFloorThickness(newFloorThickness: number): void {
        const thickness = Math.fround(newFloorThickness);
        if (this.newFloorThickness !== thickness) {
            const oldFloorThickness = this.newFloorThickness;
            this.newFloorThickness = thickness;
            this.propertyChangeSupport.firePropertyChange("NEW_FLOOR_THICKNESS", oldFloorThickness, thickness);
        }
    }

    /**
     * Returns <code>true</code> if updates should be checked.
     */
    public isCheckUpdatesEnabled(): boolean {
        return this.checkUpdatesEnabled;
    }

    /**
     * Sets whether updates should be checked or not, and notifies listeners of this change.
     */
    public setCheckUpdatesEnabled(updatesChecked: boolean): void {
        if (updatesChecked !== this.checkUpdatesEnabled) {
            this.checkUpdatesEnabled = updatesChecked;
            this.propertyChangeSupport.firePropertyChange("CHECK_UPDATES_ENABLED", !updatesChecked, updatesChecked);
        }
    }

    /**
     * Returns the delay between two automatic save operations of the homes for recovery purpose, in milliseconds.
     * A delay equal to zero means no automatic save.
     */
    public getAutoSaveDelayForRecovery(): number {
        return this.autoSaveDelayForRecovery;
    }

    /**
     * Sets the delay between two automatic save operations of the homes for recovery purpose, and notifies listeners of this change.
     */
    public setAutoSaveDelayForRecovery(autoSaveDelayForRecovery: number): void {
        if (this.autoSaveDelayForRecovery !== autoSaveDelayForRecovery) {
            const oldAutoSaveDelayForRecovery = this.autoSaveDelayForRecovery;
            this.autoSaveDelayForRecovery = autoSaveDelayForRecovery;
            this.propertyChangeSupport.firePropertyChange("AUTO_SAVE_DELAY_FOR_RECOVERY", oldAutoSaveDelayForRecovery, autoSaveDelayForRecovery);
        }
    }

    /**
     * Returns an array of the recent homes.
     */
    public getRecentHomes(): string[] {
        return this.recentHomes.slice(0);
    }

    /**
     * Sets the recent homes list and notifies listeners of this change when it is not the list held.
     */
    public setRecentHomes(recentHomes: string[]): void {
        if (!Arrays.equals(recentHomes, this.recentHomes)) {
            const oldRecentHomes = this.recentHomes;
            this.recentHomes = recentHomes.slice(0);
            this.propertyChangeSupport.firePropertyChange("RECENT_HOMES", oldRecentHomes, this.getRecentHomes());
        }
    }

    /**
     * Returns the maximum count of homes that should be proposed to the user.
     */
    public getRecentHomesMaxCount(): number {
        return 10;
    }

    /**
     * Returns the maximum count of stored cameras in a home that should be proposed to the user.
     */
    public getStoredCamerasMaxCount(): number {
        return 50;
    }

    /**
     * Notifies listeners that the action tip <code>actionKey</code> is ignored: the preferences that keep it override this method.
     */
    public setActionTipIgnored(actionKey: string): void {
        this.propertyChangeSupport.firePropertyChange("IGNORED_ACTION_TIP", null, actionKey);
    }

    /**
     * Returns <code>true</code>: these preferences hold no tip to show.
     */
    public isActionTipIgnored(actionKey: string): boolean {
        return true;
    }

    /**
     * Notifies listeners that the ignored action tips are reset: the preferences that keep them override this method.
     */
    public resetIgnoredActionTips(): void {
        this.propertyChangeSupport.firePropertyChange("IGNORED_ACTION_TIP", null, null);
    }

    /**
     * Returns the default text style of a class of selectable item: the one of a room for <code>Room</code> and its subclasses.
     */
    public getDefaultTextStyle(selectableClass: ClassOf<Selectable>): TextStyle {
        let type: unknown = selectableClass;
        while (type != null) {
            if (type === Room) {
                return UserPreferences.DEFAULT_ROOM_TEXT_STYLE;
            }
            type = Object.getPrototypeOf(type);
        }
        return UserPreferences.DEFAULT_TEXT_STYLE;
    }

    /**
     * Returns the strings that may be used for the auto completion of the given <code>property</code>.
     */
    public getAutoCompletionStrings(property: string): string[] {
        const propertyAutoCompletionStrings = this.autoCompletionStrings.get(property);
        return propertyAutoCompletionStrings !== undefined ? propertyAutoCompletionStrings.slice(0) : [];
    }

    /**
     * Adds the given string to the list of the auto completion strings of the given <code>property</code>, at its start.
     */
    public addAutoCompletionString(property: string, autoCompletionString: string | null): void {
        if (autoCompletionString != null && autoCompletionString.length > 0) {
            let propertyAutoCompletionStrings = this.autoCompletionStrings.get(property);
            if (propertyAutoCompletionStrings === undefined) {
                propertyAutoCompletionStrings = [];
            } else if (propertyAutoCompletionStrings.indexOf(autoCompletionString) < 0) {
                propertyAutoCompletionStrings = propertyAutoCompletionStrings.slice(0);
            } else {
                return;
            }
            propertyAutoCompletionStrings.splice(0, 0, autoCompletionString);
            this.setAutoCompletionStrings(property, propertyAutoCompletionStrings);
        }
    }

    /**
     * Sets the auto completion strings list of the given <code>property</code> and notifies listeners of this change.
     */
    public setAutoCompletionStrings(property: string, autoCompletionStrings: string[]): void {
        const propertyAutoCompletionStrings = this.autoCompletionStrings.get(property);
        // List.equals of Java (UserPreferences.java:1221): equal lists are not a change, a list is never equal to none
        if (!Arrays.equals(autoCompletionStrings, propertyAutoCompletionStrings ?? null)) {
            this.autoCompletionStrings.set(property, autoCompletionStrings.slice(0));
            this.propertyChangeSupport.firePropertyChange("AUTO_COMPLETION_STRINGS", null, property);
        }
    }

    /**
     * Returns the properties that have auto completion strings, in the order they were first given.
     */
    public getAutoCompletedProperties(): string[] {
        const properties: string[] = [];
        this.autoCompletionStrings.forEach((strings: string[], property: string): void => {
            properties.push(property);
        });
        return properties;
    }

    /**
     * Returns an array of the recent colors.
     */
    public getRecentColors(): number[] {
        return this.recentColors.slice(0);
    }

    /**
     * Sets the recent colors list and notifies listeners of this change when it is not the list held.
     */
    public setRecentColors(recentColors: number[]): void {
        if (!Arrays.equals(recentColors, this.recentColors)) {
            const oldRecentColors = this.recentColors;
            this.recentColors = recentColors.slice(0);
            this.propertyChangeSupport.firePropertyChange("RECENT_COLORS", oldRecentColors, this.getRecentColors());
        }
    }

    /**
     * Returns an array of the recent textures.
     */
    public getRecentTextures(): TextureImage[] {
        return this.recentTextures.slice(0);
    }

    /**
     * Sets the recent textures list and notifies listeners of this change when it is not the list held.
     */
    public setRecentTextures(recentTextures: TextureImage[]): void {
        if (!Arrays.equals(recentTextures, this.recentTextures)) {
            const oldRecentTextures = this.recentTextures;
            this.recentTextures = recentTextures.slice(0);
            this.propertyChangeSupport.firePropertyChange("RECENT_TEXTURES", oldRecentTextures, this.getRecentTextures());
        }
    }

    /**
     * Returns the renderer used to create photos, <code>null</code> when none was chosen.
     */
    public getPhotoRenderer(): string | null {
        return this.photoRenderer;
    }

    /**
     * Sets the renderer used to create photos, and notifies listeners of this change.
     */
    public setPhotoRenderer(photoRenderer: string | null): void {
        if (photoRenderer !== this.photoRenderer) {
            const oldPhotoRenderer = this.photoRenderer;
            this.photoRenderer = photoRenderer;
            this.propertyChangeSupport.firePropertyChange("PHOTO_RENDERER", oldPhotoRenderer, photoRenderer);
        }
    }

    /**
     * Returns <code>true</code>: an image imported in a home is resized without asking (the page's own choice).
     */
    public isImportedImageResizedWithoutPrompting(): boolean {
        return true;
    }

    /**
     * Adds a language library, a furniture library or a textures library to these preferences, or tells whether one exists.
     * The preferences that keep libraries implement them: Java's abstract methods.
     */
    public abstract addLanguageLibrary(languageLibraryLocation: string | null): void;

    public abstract languageLibraryExists(languageLibraryLocation: string | null): boolean;

    public abstract addFurnitureLibrary(furnitureLibraryLocation: string | null): void;

    public abstract furnitureLibraryExists(furnitureLibraryLocation: string | null): boolean;

    public abstract addTexturesLibrary(texturesLibraryLocation: string | null): void;

    public abstract texturesLibraryExists(texturesLibraryLocation: string | null): boolean;

    /**
     * Returns the libraries available in user preferences.
     */
    public abstract getLibraries(): Library[];
}

namespace UserPreferences {
    /** The names of the properties of the preferences, as the property change events give them (Java's <code>UserPreferences.Property</code>). */
    export type Property = "LANGUAGE" | "SUPPORTED_LANGUAGES" | "UNIT" | "CURRENCY" | "VALUE_ADDED_TAX_ENABLED" | "DEFAULT_VALUE_ADDED_TAX_PERCENTAGE"
        | "MAGNETISM_ENABLED" | "RULERS_VISIBLE" | "GRID_VISIBLE" | "DEFAULT_FONT_NAME" | "FURNITURE_VIEWED_FROM_TOP" | "FURNITURE_MODEL_ICON_SIZE"
        | "ROOM_FLOOR_COLORED_OR_TEXTURED" | "WALL_PATTERN" | "NEW_WALL_PATTERN" | "NEW_WALL_THICKNESS" | "NEW_WALL_HEIGHT" | "NEW_WALL_SIDEBOARD_THICKNESS"
        | "NEW_WALL_SIDEBOARD_HEIGHT" | "NEW_ROOM_FLOOR_COLOR" | "NEW_FLOOR_THICKNESS" | "RECENT_HOMES" | "IGNORED_ACTION_TIP" | "FURNITURE_CATALOG_VIEWED_IN_TREE"
        | "NAVIGATION_PANEL_VISIBLE" | "AERIAL_VIEW_CENTERED_ON_SELECTION_ENABLED" | "OBSERVER_CAMERA_SELECTED_AT_CHANGE" | "EDITING_IN_3D_VIEW_ENABLED"
        | "CHECK_UPDATES_ENABLED" | "AUTO_SAVE_DELAY_FOR_RECOVERY" | "AUTO_COMPLETION_STRINGS" | "RECENT_COLORS" | "RECENT_TEXTURES" | "PHOTO_RENDERER";
}
