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
 * A MVC controller for user preferences view.
 * @author Emmanuel Puybaret
 */
class UserPreferencesController implements Controller {
    public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.UserPreferencesController";

    public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.viewcontroller.Controller"];

    private readonly preferences: UserPreferences;

    private readonly viewFactory: ViewFactory;

    private readonly homeController: HomeController | null;

    private readonly propertyChangeSupport: PropertyChangeSupport;

    private userPreferencesView: DialogView | null = null;

    private language: string | null = null;

    private unit: LengthUnit | null = null;

    private currency: string | null = null;

    private valueAddedTaxEnabled: boolean = false;

    private furnitureCatalogViewedInTree: boolean = false;

    private navigationPanelVisible: boolean = false;

    private editingIn3DViewEnabled: boolean = false;

    private aerialViewCenteredOnSelectionEnabled: boolean = false;

    private observerCameraSelectedAtChange: boolean = false;

    private magnetismEnabled: boolean = false;

    private rulersVisible: boolean = false;

    private gridVisible: boolean = false;

    private defaultFontName: string | null = null;

    private furnitureViewedFromTop: boolean = false;

    private furnitureModelIconSize: number = 0;

    private roomFloorColoredOrTextured: boolean = false;

    private wallPattern: TextureImage | null = null;

    private newWallPattern: TextureImage | null = null;

    private newWallThickness: number = 0;

    private newWallHeight: number = 0;

    private newFloorThickness: number = 0;

    private checkUpdatesEnabled: boolean = false;

    private autoSaveDelayForRecovery: number = 0;

    private autoSaveForRecoveryEnabled: boolean = false;

    /**
     * Creates the controller of user preferences view. Java's two constructors, with and without the home controller, are this one:
     * the home controller, which the application's preferences view gives, defaults to <code>null</code>.
     */
    public constructor(preferences: UserPreferences, viewFactory: ViewFactory, contentManager: ContentManager | null,
                       homeController: HomeController | null = null) {
        this.preferences = preferences;
        this.viewFactory = viewFactory;
        this.homeController = homeController;
        this.propertyChangeSupport = new PropertyChangeSupport(this);
        this.updateProperties();
    }

    /** Returns the view associated with this controller. */
    public getView(): DialogView {
        // Create view lazily only once it's needed
        if (this.userPreferencesView == null) {
            this.userPreferencesView = this.viewFactory.createUserPreferencesView(this.preferences, this);
        }
        return this.userPreferencesView;
    }

    /** Displays the view controlled by this controller. */
    public displayView(parentView: View): void {
        this.getView().displayView(parentView);
    }

    /** Adds the property change <code>listener</code> in parameter to this controller. */
    public addPropertyChangeListener(property: UserPreferencesController.Property, listener: Home.Listener): void {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.UserPreferencesController$Property.name()" because "property" is null'); // defect 360
        }
        this.propertyChangeSupport.addPropertyChangeListener(property, listener);
    }

    /** Removes the property change <code>listener</code> in parameter from this controller. */
    public removePropertyChangeListener(property: UserPreferencesController.Property, listener: Home.Listener): void {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.UserPreferencesController$Property.name()" because "property" is null'); // defect 360
        }
        this.propertyChangeSupport.removePropertyChangeListener(property, listener);
    }

    /** Updates preferences properties edited by this controller. */
    protected updateProperties(): void {
        this.setLanguage(this.preferences.getLanguage());
        this.setUnit(this.preferences.getLengthUnit());
        this.setCurrency(this.preferences.getCurrency());
        this.setValueAddedTaxEnabled(this.preferences.isValueAddedTaxEnabled());
        this.setFurnitureCatalogViewedInTree(this.preferences.isFurnitureCatalogViewedInTree());
        this.setNavigationPanelVisible(this.preferences.isNavigationPanelVisible());
        this.setEditingIn3DViewEnabled(this.preferences.isEditingIn3DViewEnabled());
        this.setAerialViewCenteredOnSelectionEnabled(this.preferences.isAerialViewCenteredOnSelectionEnabled());
        this.setObserverCameraSelectedAtChange(this.preferences.isObserverCameraSelectedAtChange());
        this.setMagnetismEnabled(this.preferences.isMagnetismEnabled());
        this.setRulersVisible(this.preferences.isRulersVisible());
        this.setGridVisible(this.preferences.isGridVisible());
        this.setDefaultFontName(this.preferences.getDefaultFontName());
        this.setFurnitureViewedFromTop(this.preferences.isFurnitureViewedFromTop());
        this.setFurnitureModelIconSize(this.preferences.getFurnitureModelIconSize());
        this.setRoomFloorColoredOrTextured(this.preferences.isRoomFloorColoredOrTextured());
        this.setWallPattern(this.preferences.getWallPattern());
        this.setNewWallPattern(this.preferences.getNewWallPattern());
        const unit = this.getUnit();
        if (unit == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.LengthUnit.getMinimumLength()" because the return value of "com.eteks.sweethome3d.viewcontroller.UserPreferencesController.getUnit()" is null');
        }
        // Java's floats: the setters round what they are given (defect 359), and a double division then one rounding to float
        // is the float division
        const minimumLength = unit.getMinimumLength();
        const maximumLength = unit.getMaximumLength();
        this.setNewWallThickness(Math.min(Math.max(minimumLength, this.preferences.getNewWallThickness()), maximumLength / 10));
        this.setNewWallHeight(Math.min(Math.max(minimumLength, this.preferences.getNewWallHeight()), maximumLength));
        this.setNewFloorThickness(Math.min(Math.max(minimumLength, this.preferences.getNewFloorThickness()), maximumLength / 10));
        this.setCheckUpdatesEnabled(this.preferences.isCheckUpdatesEnabled());
        this.setAutoSaveDelayForRecovery(this.preferences.getAutoSaveDelayForRecovery());
        this.setAutoSaveForRecoveryEnabled(this.preferences.getAutoSaveDelayForRecovery() > 0);
    }

    /**
     * Returns <code>true</code> if the given <code>property</code> is editable.
     * Depending on whether a property is editable or not, the view associated to this controller
     * may render it differently.
     * The implementation of this method always returns <code>true</code> except for <code>LANGUAGE</code> if it's not editable.
     */
    public isPropertyEditable(property: UserPreferencesController.Property): boolean {
        switch (property) {
            case "LANGUAGE":
                return this.preferences.isLanguageEditable();
            default:
                return true;
        }
    }

    /** Sets the edited language. */
    public setLanguage(language: string | null): void {
        if (language !== this.language) {
            const oldLanguage = this.language;
            this.language = language;
            this.propertyChangeSupport.firePropertyChange("LANGUAGE", oldLanguage, language);
        }
    }

    /** Returns the edited language. */
    public getLanguage(): string | null {
        return this.language;
    }

    /** Sets the edited unit. */
    public setUnit(unit: LengthUnit | null): void {
        if (unit !== this.unit) {
            const oldUnit = this.unit;
            this.unit = unit;
            this.propertyChangeSupport.firePropertyChange("UNIT", oldUnit, unit);
        }
    }

    /** Returns the edited unit. */
    public getUnit(): LengthUnit | null {
        return this.unit;
    }

    /** Sets the edited currency. */
    public setCurrency(currency: string | null): void {
        if (currency !== this.currency) {
            const oldCurrency = this.currency;
            this.currency = currency;
            this.propertyChangeSupport.firePropertyChange("CURRENCY", oldCurrency, currency);
            if (currency == null) {
                this.setValueAddedTaxEnabled(false);
            }
        }
    }

    /** Returns the edited currency. */
    public getCurrency(): string | null {
        return this.currency;
    }

    /** Sets whether Value Added Tax should be taken in account in prices. */
    public setValueAddedTaxEnabled(valueAddedTaxEnabled: boolean): void {
        if (this.valueAddedTaxEnabled !== valueAddedTaxEnabled) {
            this.valueAddedTaxEnabled = valueAddedTaxEnabled;
            this.propertyChangeSupport.firePropertyChange("VALUE_ADDED_TAX_ENABLED", !valueAddedTaxEnabled, valueAddedTaxEnabled);
        }
    }

    /** Returns <code>true</code> if Value Added Tax should be taken in account in prices. */
    public isValueAddedTaxEnabled(): boolean {
        return this.valueAddedTaxEnabled;
    }

    /** Sets whether the furniture catalog should be viewed in a tree or a different way. */
    public setFurnitureCatalogViewedInTree(furnitureCatalogViewedInTree: boolean): void {
        if (this.furnitureCatalogViewedInTree !== furnitureCatalogViewedInTree) {
            this.furnitureCatalogViewedInTree = furnitureCatalogViewedInTree;
            this.propertyChangeSupport.firePropertyChange("FURNITURE_CATALOG_VIEWED_IN_TREE", !furnitureCatalogViewedInTree, furnitureCatalogViewedInTree);
        }
    }

    /** Returns <code>true</code> if furniture catalog should be viewed in a tree. */
    public isFurnitureCatalogViewedInTree(): boolean {
        return this.furnitureCatalogViewedInTree;
    }

    /** Sets whether the navigation panel should be displayed or not. */
    public setNavigationPanelVisible(navigationPanelVisible: boolean): void {
        if (this.navigationPanelVisible !== navigationPanelVisible) {
            this.navigationPanelVisible = navigationPanelVisible;
            this.propertyChangeSupport.firePropertyChange("NAVIGATION_PANEL_VISIBLE", !navigationPanelVisible, navigationPanelVisible);
        }
    }

    /** Returns <code>true</code> if the navigation panel should be displayed. */
    public isNavigationPanelVisible(): boolean {
        return this.navigationPanelVisible;
    }

    /** Sets whether interactive editing in 3D view is enabled or not. */
    public setEditingIn3DViewEnabled(editingIn3DViewEnabled: boolean): void {
        if (this.editingIn3DViewEnabled !== editingIn3DViewEnabled) {
            this.editingIn3DViewEnabled = editingIn3DViewEnabled;
            this.propertyChangeSupport.firePropertyChange("EDITING_IN_3D_VIEW_ENABLED", !editingIn3DViewEnabled, editingIn3DViewEnabled);
        }
    }

    /** Returns whether interactive editing in 3D view is enabled or not. */
    public isEditingIn3DViewEnabled(): boolean {
        return this.editingIn3DViewEnabled;
    }

    /** Sets whether aerial view should be centered on selection or not. */
    public setAerialViewCenteredOnSelectionEnabled(aerialViewCenteredOnSelectionEnabled: boolean): void {
        if (this.aerialViewCenteredOnSelectionEnabled !== aerialViewCenteredOnSelectionEnabled) {
            this.aerialViewCenteredOnSelectionEnabled = aerialViewCenteredOnSelectionEnabled;
            this.propertyChangeSupport.firePropertyChange("AERIAL_VIEW_CENTERED_ON_SELECTION_ENABLED", !aerialViewCenteredOnSelectionEnabled, aerialViewCenteredOnSelectionEnabled);
        }
    }

    /** Returns whether aerial view should be centered on selection or not. */
    public isAerialViewCenteredOnSelectionEnabled(): boolean {
        return this.aerialViewCenteredOnSelectionEnabled;
    }

    /** Sets whether the observer camera should be selected at each change. */
    public setObserverCameraSelectedAtChange(observerCameraSelectedAtChange: boolean): void {
        if (this.observerCameraSelectedAtChange !== observerCameraSelectedAtChange) {
            this.observerCameraSelectedAtChange = observerCameraSelectedAtChange;
            this.propertyChangeSupport.firePropertyChange("OBSERVER_CAMERA_SELECTED_AT_CHANGE", !observerCameraSelectedAtChange, observerCameraSelectedAtChange);
        }
    }

    /** Returns whether the observer camera should be selected at each change. */
    public isObserverCameraSelectedAtChange(): boolean {
        return this.observerCameraSelectedAtChange;
    }

    /** Sets whether magnetism is enabled or not. */
    public setMagnetismEnabled(magnetismEnabled: boolean): void {
        if (this.magnetismEnabled !== magnetismEnabled) {
            this.magnetismEnabled = magnetismEnabled;
            this.propertyChangeSupport.firePropertyChange("MAGNETISM_ENABLED", !magnetismEnabled, magnetismEnabled);
        }
    }

    /** Returns whether magnetism is enabled or not. */
    public isMagnetismEnabled(): boolean {
        return this.magnetismEnabled;
    }

    /** Sets whether rulers are visible or not. */
    public setRulersVisible(rulersVisible: boolean): void {
        if (this.rulersVisible !== rulersVisible) {
            this.rulersVisible = rulersVisible;
            this.propertyChangeSupport.firePropertyChange("RULERS_VISIBLE", !rulersVisible, rulersVisible);
        }
    }

    /** Returns whether rulers are visible or not. */
    public isRulersVisible(): boolean {
        return this.rulersVisible;
    }

    /** Sets whether grid is visible or not. */
    public setGridVisible(gridVisible: boolean): void {
        if (this.gridVisible !== gridVisible) {
            this.gridVisible = gridVisible;
            this.propertyChangeSupport.firePropertyChange("GRID_VISIBLE", !gridVisible, gridVisible);
        }
    }

    /** Returns whether grid is visible or not. */
    public isGridVisible(): boolean {
        return this.gridVisible;
    }

    /** Sets the name of the font that should be used by default. */
    public setDefaultFontName(defaultFontName: string | null): void {
        if (defaultFontName !== this.defaultFontName) {
            const oldName = this.defaultFontName;
            this.defaultFontName = defaultFontName;
            this.propertyChangeSupport.firePropertyChange("DEFAULT_FONT_NAME", oldName, defaultFontName);
        }
    }

    /**
     * Returns the name of the font that should be used by default or <code>null</code>
     * if the default font should be the default one in the application.
     */
    public getDefaultFontName(): string | null {
        return this.defaultFontName;
    }

    /** Sets how furniture should be displayed in plan. */
    public setFurnitureViewedFromTop(furnitureViewedFromTop: boolean): void {
        if (this.furnitureViewedFromTop !== furnitureViewedFromTop) {
            this.furnitureViewedFromTop = furnitureViewedFromTop;
            this.propertyChangeSupport.firePropertyChange("FURNITURE_VIEWED_FROM_TOP", !furnitureViewedFromTop, furnitureViewedFromTop);
        }
    }

    /** Returns how furniture should be displayed in plan. */
    public isFurnitureViewedFromTop(): boolean {
        return this.furnitureViewedFromTop;
    }

    /** Sets the size used to generate icons of furniture viewed from top. */
    public setFurnitureModelIconSize(furnitureModelIconSize: number): void {
        if (furnitureModelIconSize !== this.furnitureModelIconSize) {
            const oldSize = this.furnitureModelIconSize;
            this.furnitureModelIconSize = furnitureModelIconSize;
            this.propertyChangeSupport.firePropertyChange("FURNITURE_MODEL_ICON_SIZE", oldSize, furnitureModelIconSize);
        }
    }

    /** Returns the size used to generate icons of furniture viewed from top. */
    public getFurnitureModelIconSize(): number {
        return this.furnitureModelIconSize;
    }

    /** Sets whether floor texture is visible in plan or not. */
    public setRoomFloorColoredOrTextured(floorTextureVisible: boolean): void {
        if (this.roomFloorColoredOrTextured !== floorTextureVisible) {
            this.roomFloorColoredOrTextured = floorTextureVisible;
            this.propertyChangeSupport.firePropertyChange("ROOM_FLOOR_COLORED_OR_TEXTURED", !floorTextureVisible, floorTextureVisible);
        }
    }

    /** Returns <code>true</code> if floor texture is visible in plan. */
    public isRoomFloorColoredOrTextured(): boolean {
        return this.roomFloorColoredOrTextured;
    }

    /** Sets default walls top pattern in plan, and notifies listeners of this change. */
    public setWallPattern(wallPattern: TextureImage | null): void {
        if (this.wallPattern !== wallPattern) {
            const oldWallPattern = this.wallPattern;
            this.wallPattern = wallPattern;
            this.propertyChangeSupport.firePropertyChange("WALL_PATTERN", oldWallPattern, wallPattern);
        }
    }

    /** Returns the default walls top pattern in plan. */
    public getWallPattern(): TextureImage | null {
        return this.wallPattern;
    }

    /** Sets the edited new wall top pattern in plan, and notifies listeners of this change. */
    public setNewWallPattern(newWallPattern: TextureImage | null): void {
        if (this.newWallPattern !== newWallPattern) {
            const oldNewWallPattern = this.newWallPattern;
            this.newWallPattern = newWallPattern;
            this.propertyChangeSupport.firePropertyChange("NEW_WALL_PATTERN", oldNewWallPattern, newWallPattern);
        }
    }

    /** Returns the edited new wall top pattern in plan. */
    public getNewWallPattern(): TextureImage | null {
        return this.newWallPattern;
    }

    /** Sets the edited new wall thickness, a Java <code>float</code> parameter (defect 359). */
    public setNewWallThickness(newWallThickness: number): void {
        newWallThickness = Math.fround(newWallThickness);
        if (newWallThickness !== this.newWallThickness) {
            const oldNewWallThickness = this.newWallThickness;
            this.newWallThickness = newWallThickness;
            this.propertyChangeSupport.firePropertyChange("NEW_WALL_THICKNESS", oldNewWallThickness, newWallThickness);
        }
    }

    /** Returns the edited new wall thickness. */
    public getNewWallThickness(): number {
        return this.newWallThickness;
    }

    /** Sets the edited new wall height, a Java <code>float</code> parameter (defect 359). */
    public setNewWallHeight(newWallHeight: number): void {
        newWallHeight = Math.fround(newWallHeight);
        if (newWallHeight !== this.newWallHeight) {
            const oldNewWallHeight = this.newWallHeight;
            this.newWallHeight = newWallHeight;
            this.propertyChangeSupport.firePropertyChange("NEW_WALL_HEIGHT", oldNewWallHeight, newWallHeight);
        }
    }

    /** Returns the edited new wall height. */
    public getNewWallHeight(): number {
        return this.newWallHeight;
    }

    /** Sets the edited new floor thickness, a Java <code>float</code> parameter (defect 359). */
    public setNewFloorThickness(newFloorThickness: number): void {
        newFloorThickness = Math.fround(newFloorThickness);
        if (newFloorThickness !== this.newFloorThickness) {
            const oldNewFloorThickness = this.newFloorThickness;
            this.newFloorThickness = newFloorThickness;
            this.propertyChangeSupport.firePropertyChange("NEW_FLOOR_THICKNESS", oldNewFloorThickness, newFloorThickness);
        }
    }

    /** Returns the edited new floor thickness. */
    public getNewFloorThickness(): number {
        return this.newFloorThickness;
    }

    /** Sets whether updates should be checked or not. */
    public setCheckUpdatesEnabled(updatesChecked: boolean): void {
        if (this.checkUpdatesEnabled !== updatesChecked) {
            this.checkUpdatesEnabled = updatesChecked;
            this.propertyChangeSupport.firePropertyChange("CHECK_UPDATES_ENABLED", !updatesChecked, updatesChecked);
        }
    }

    /** Returns <code>true</code> if updates should be checked. */
    public isCheckUpdatesEnabled(): boolean {
        return this.checkUpdatesEnabled;
    }

    /**
     * Sets the edited auto recovery save delay. Java fires the old delay as a <code>float</code> (<code>float oldAutoSaveDelayForRecovery =
     * this.autoSaveDelayForRecovery</code>, UserPreferencesController.java:603), so an old delay above 2^24 reaches the listeners rounded
     * (<code>2147483647</code> as <code>2.1474836E9</code>: defect 396), and the new one as an <code>Integer</code>, which a number does not
     * tell apart (ruling V2-T4-2).
     */
    public setAutoSaveDelayForRecovery(autoSaveDelayForRecovery: number): void {
        if (autoSaveDelayForRecovery !== this.autoSaveDelayForRecovery) {
            const oldAutoSaveDelayForRecovery = this.autoSaveDelayForRecovery;
            this.autoSaveDelayForRecovery = autoSaveDelayForRecovery;
            this.propertyChangeSupport.firePropertyChange("AUTO_SAVE_DELAY_FOR_RECOVERY", Math.fround(oldAutoSaveDelayForRecovery), autoSaveDelayForRecovery);
        }
    }

    /** Returns the edited auto recovery save delay. */
    public getAutoSaveDelayForRecovery(): number {
        return this.autoSaveDelayForRecovery;
    }

    /** Sets whether auto recovery save is enabled or not. */
    public setAutoSaveForRecoveryEnabled(autoSaveForRecoveryEnabled: boolean): void {
        if (this.autoSaveForRecoveryEnabled !== autoSaveForRecoveryEnabled) {
            this.autoSaveForRecoveryEnabled = autoSaveForRecoveryEnabled;
            this.propertyChangeSupport.firePropertyChange("AUTO_SAVE_FOR_RECOVERY_ENABLED", !autoSaveForRecoveryEnabled, autoSaveForRecoveryEnabled);
        }
    }

    /** Returns <code>true</code> if auto recovery save is enabled. */
    public isAutoSaveForRecoveryEnabled(): boolean {
        return this.autoSaveForRecoveryEnabled;
    }

    /** Resets the displayed flags of action tips. */
    public resetDisplayedActionTips(): void {
        this.preferences.resetIgnoredActionTips();
    }

    /** Controls the modification of user preferences. */
    public modifyUserPreferences(): void {
        this.preferences.setLanguage(this.getLanguage());
        this.preferences.setUnit(this.getUnit());
        this.preferences.setCurrency(this.getCurrency());
        this.preferences.setValueAddedTaxEnabled(this.isValueAddedTaxEnabled());
        this.preferences.setFurnitureCatalogViewedInTree(this.isFurnitureCatalogViewedInTree());
        this.preferences.setNavigationPanelVisible(this.isNavigationPanelVisible());
        this.preferences.setEditingIn3DViewEnabled(this.isEditingIn3DViewEnabled());
        this.preferences.setAerialViewCenteredOnSelectionEnabled(this.isAerialViewCenteredOnSelectionEnabled());
        this.preferences.setObserverCameraSelectedAtChange(this.isObserverCameraSelectedAtChange());
        this.preferences.setMagnetismEnabled(this.isMagnetismEnabled());
        this.preferences.setRulersVisible(this.isRulersVisible());
        this.preferences.setGridVisible(this.isGridVisible());
        this.preferences.setDefaultFontName(this.getDefaultFontName());
        this.preferences.setFurnitureViewedFromTop(this.isFurnitureViewedFromTop());
        this.preferences.setFurnitureModelIconSize(this.getFurnitureModelIconSize());
        this.preferences.setFloorColoredOrTextured(this.isRoomFloorColoredOrTextured());
        this.preferences.setWallPattern(this.getWallPattern());
        this.preferences.setNewWallPattern(this.getNewWallPattern());
        this.preferences.setNewWallThickness(this.getNewWallThickness());
        this.preferences.setNewWallHeight(this.getNewWallHeight());
        this.preferences.setNewFloorThickness(this.getNewFloorThickness());
        this.preferences.setCheckUpdatesEnabled(this.isCheckUpdatesEnabled());
        this.preferences.setAutoSaveDelayForRecovery(this.isAutoSaveForRecoveryEnabled()
            ? this.getAutoSaveDelayForRecovery() : 0);
    }
}

namespace UserPreferencesController {
    /** The properties that may be edited by the view associated to this controller. */
    export type Property = "LANGUAGE" | "UNIT" | "CURRENCY" | "VALUE_ADDED_TAX_ENABLED" | "MAGNETISM_ENABLED" | "RULERS_VISIBLE" | "GRID_VISIBLE" | "DEFAULT_FONT_NAME" | "FURNITURE_VIEWED_FROM_TOP" | "FURNITURE_MODEL_ICON_SIZE" | "ROOM_FLOOR_COLORED_OR_TEXTURED" | "WALL_PATTERN" | "NEW_WALL_PATTERN" | "NEW_WALL_THICKNESS" | "NEW_WALL_HEIGHT" | "NEW_FLOOR_THICKNESS" | "FURNITURE_CATALOG_VIEWED_IN_TREE" | "NAVIGATION_PANEL_VISIBLE" | "EDITING_IN_3D_VIEW_ENABLED" | "AERIAL_VIEW_CENTERED_ON_SELECTION_ENABLED" | "OBSERVER_CAMERA_SELECTED_AT_CHANGE" | "CHECK_UPDATES_ENABLED" | "AUTO_SAVE_DELAY_FOR_RECOVERY" | "AUTO_SAVE_FOR_RECOVERY_ENABLED";
}
