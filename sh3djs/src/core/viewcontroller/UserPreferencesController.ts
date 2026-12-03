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
 * Creates the controller of user preferences view.
 * @param {UserPreferences} preferences
 * @param {Object} viewFactory
 * @param {Object} contentManager
 * @param {HomeController} homeController
 * @class
 * @author Emmanuel Puybaret
 */
class UserPreferencesController implements Controller {
    /*private*/ preferences: any;

    /*private*/ viewFactory: ViewFactory;

    /*private*/ homeController: HomeController;

    /*private*/ propertyChangeSupport: PropertyChangeSupport;

    /*private*/ userPreferencesView: DialogView;

    /*private*/ language: string;

    /*private*/ unit: any;

    /*private*/ currency: string;

    /*private*/ valueAddedTaxEnabled: boolean;

    /*private*/ furnitureCatalogViewedInTree: boolean;

    /*private*/ navigationPanelVisible: boolean;

    /*private*/ editingIn3DViewEnabled: boolean;

    /*private*/ aerialViewCenteredOnSelectionEnabled: boolean;

    /*private*/ observerCameraSelectedAtChange: boolean;

    /*private*/ magnetismEnabled: boolean;

    /*private*/ rulersVisible: boolean;

    /*private*/ gridVisible: boolean;

    /*private*/ defaultFontName: string;

    /*private*/ furnitureViewedFromTop: boolean;

    /*private*/ furnitureModelIconSize: number;

    /*private*/ roomFloorColoredOrTextured: boolean;

    /*private*/ wallPattern: TextureImage;

    /*private*/ newWallPattern: TextureImage;

    /*private*/ newWallThickness: number;

    /*private*/ newWallHeight: number;

    /*private*/ newFloorThickness: number;

    /*private*/ checkUpdatesEnabled: boolean;

    /*private*/ autoSaveDelayForRecovery: number;

    /*private*/ autoSaveForRecoveryEnabled: boolean;

    public constructor(preferences?: any, viewFactory?: any, contentManager?: any, homeController?: any) {
        if (((preferences != null && preferences instanceof <any>UserPreferences) || preferences === null) && ((viewFactory != null && (viewFactory.constructor != null && viewFactory.constructor["__interfaces"] != null && viewFactory.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ViewFactory") >= 0)) || viewFactory === null) && ((contentManager != null && (contentManager.constructor != null && contentManager.constructor["__interfaces"] != null && contentManager.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ContentManager") >= 0)) || contentManager === null) && ((homeController != null && homeController instanceof <any>HomeController) || homeController === null)) {
            let __args = arguments;
            if (this.preferences === undefined) { this.preferences = null; } 
            if (this.viewFactory === undefined) { this.viewFactory = null; } 
            if (this.homeController === undefined) { this.homeController = null; } 
            if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; } 
            if (this.userPreferencesView === undefined) { this.userPreferencesView = null; } 
            if (this.language === undefined) { this.language = null; } 
            if (this.unit === undefined) { this.unit = null; } 
            if (this.currency === undefined) { this.currency = null; } 
            if (this.valueAddedTaxEnabled === undefined) { this.valueAddedTaxEnabled = false; } 
            if (this.furnitureCatalogViewedInTree === undefined) { this.furnitureCatalogViewedInTree = false; } 
            if (this.navigationPanelVisible === undefined) { this.navigationPanelVisible = false; } 
            if (this.editingIn3DViewEnabled === undefined) { this.editingIn3DViewEnabled = false; } 
            if (this.aerialViewCenteredOnSelectionEnabled === undefined) { this.aerialViewCenteredOnSelectionEnabled = false; } 
            if (this.observerCameraSelectedAtChange === undefined) { this.observerCameraSelectedAtChange = false; } 
            if (this.magnetismEnabled === undefined) { this.magnetismEnabled = false; } 
            if (this.rulersVisible === undefined) { this.rulersVisible = false; } 
            if (this.gridVisible === undefined) { this.gridVisible = false; } 
            if (this.defaultFontName === undefined) { this.defaultFontName = null; } 
            if (this.furnitureViewedFromTop === undefined) { this.furnitureViewedFromTop = false; } 
            if (this.furnitureModelIconSize === undefined) { this.furnitureModelIconSize = 0; } 
            if (this.roomFloorColoredOrTextured === undefined) { this.roomFloorColoredOrTextured = false; } 
            if (this.wallPattern === undefined) { this.wallPattern = null; } 
            if (this.newWallPattern === undefined) { this.newWallPattern = null; } 
            if (this.newWallThickness === undefined) { this.newWallThickness = 0; } 
            if (this.newWallHeight === undefined) { this.newWallHeight = 0; } 
            if (this.newFloorThickness === undefined) { this.newFloorThickness = 0; } 
            if (this.checkUpdatesEnabled === undefined) { this.checkUpdatesEnabled = false; } 
            if (this.autoSaveDelayForRecovery === undefined) { this.autoSaveDelayForRecovery = 0; } 
            if (this.autoSaveForRecoveryEnabled === undefined) { this.autoSaveForRecoveryEnabled = false; } 
            this.preferences = preferences;
            this.viewFactory = viewFactory;
            this.homeController = homeController;
            this.propertyChangeSupport = new PropertyChangeSupport(this);
            this.updateProperties();
        } else if (((preferences != null && preferences instanceof <any>UserPreferences) || preferences === null) && ((viewFactory != null && (viewFactory.constructor != null && viewFactory.constructor["__interfaces"] != null && viewFactory.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ViewFactory") >= 0)) || viewFactory === null) && ((contentManager != null && (contentManager.constructor != null && contentManager.constructor["__interfaces"] != null && contentManager.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ContentManager") >= 0)) || contentManager === null) && homeController === undefined) {
            let __args = arguments;
            {
                let __args = arguments;
                let homeController: any = null;
                if (this.preferences === undefined) { this.preferences = null; } 
                if (this.viewFactory === undefined) { this.viewFactory = null; } 
                if (this.homeController === undefined) { this.homeController = null; } 
                if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; } 
                if (this.userPreferencesView === undefined) { this.userPreferencesView = null; } 
                if (this.language === undefined) { this.language = null; } 
                if (this.unit === undefined) { this.unit = null; } 
                if (this.currency === undefined) { this.currency = null; } 
                if (this.valueAddedTaxEnabled === undefined) { this.valueAddedTaxEnabled = false; } 
                if (this.furnitureCatalogViewedInTree === undefined) { this.furnitureCatalogViewedInTree = false; } 
                if (this.navigationPanelVisible === undefined) { this.navigationPanelVisible = false; } 
                if (this.editingIn3DViewEnabled === undefined) { this.editingIn3DViewEnabled = false; } 
                if (this.aerialViewCenteredOnSelectionEnabled === undefined) { this.aerialViewCenteredOnSelectionEnabled = false; } 
                if (this.observerCameraSelectedAtChange === undefined) { this.observerCameraSelectedAtChange = false; } 
                if (this.magnetismEnabled === undefined) { this.magnetismEnabled = false; } 
                if (this.rulersVisible === undefined) { this.rulersVisible = false; } 
                if (this.gridVisible === undefined) { this.gridVisible = false; } 
                if (this.defaultFontName === undefined) { this.defaultFontName = null; } 
                if (this.furnitureViewedFromTop === undefined) { this.furnitureViewedFromTop = false; } 
                if (this.furnitureModelIconSize === undefined) { this.furnitureModelIconSize = 0; } 
                if (this.roomFloorColoredOrTextured === undefined) { this.roomFloorColoredOrTextured = false; } 
                if (this.wallPattern === undefined) { this.wallPattern = null; } 
                if (this.newWallPattern === undefined) { this.newWallPattern = null; } 
                if (this.newWallThickness === undefined) { this.newWallThickness = 0; } 
                if (this.newWallHeight === undefined) { this.newWallHeight = 0; } 
                if (this.newFloorThickness === undefined) { this.newFloorThickness = 0; } 
                if (this.checkUpdatesEnabled === undefined) { this.checkUpdatesEnabled = false; } 
                if (this.autoSaveDelayForRecovery === undefined) { this.autoSaveDelayForRecovery = 0; } 
                if (this.autoSaveForRecoveryEnabled === undefined) { this.autoSaveForRecoveryEnabled = false; } 
                this.preferences = preferences;
                this.viewFactory = viewFactory;
                this.homeController = homeController;
                this.propertyChangeSupport = new PropertyChangeSupport(this);
                this.updateProperties();
            }
            this.preferences = preferences;        this.viewFactory = viewFactory;        this.propertyChangeSupport = new PropertyChangeSupport(this);        this.updateProperties();
        } else throw new Error('invalid overload');
    }

    /**
     * Returns the view associated with this controller.
     * @return {Object}
     */
    public getView(): DialogView {
        if (this.userPreferencesView == null){
            this.userPreferencesView = this.viewFactory.createUserPreferencesView(this.preferences, this);
        }
        return this.userPreferencesView;
    }

    /**
     * Displays the view controlled by this controller.
     * @param {Object} parentView
     */
    public displayView(parentView: View) {
        this.getView().displayView(parentView);
    }

    /**
     * Adds the property change <code>listener</code> in parameter to this controller.
     * @param {string} property
     * @param {PropertyChangeListener} listener
     */
    public addPropertyChangeListener(property: any, listener: PropertyChangeListener) {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.UserPreferencesController$Property.name()" because "property" is null'); // defect 360
        }
        this.propertyChangeSupport.addPropertyChangeListener(/* name */property, listener);
    }

    /**
     * Removes the property change <code>listener</code> in parameter from this controller.
     * @param {string} property
     * @param {PropertyChangeListener} listener
     */
    public removePropertyChangeListener(property: any, listener: PropertyChangeListener) {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.UserPreferencesController$Property.name()" because "property" is null'); // defect 360
        }
        this.propertyChangeSupport.removePropertyChangeListener(/* name */property, listener);
    }

    /**
     * Updates preferences properties edited by this controller.
     */
    updateProperties() {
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
        const minimumLength: number = this.getUnit().getMinimumLength();
        const maximumLength: number = this.getUnit().getMaximumLength();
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
     * @param {string} property
     * @return {boolean}
     */
    public isPropertyEditable(property: any): boolean {
        switch((property)) {
        case "LANGUAGE":
            return this.preferences.isLanguageEditable();
        default:
            return true;
        }
    }

    /**
     * Sets the edited language.
     * @param {string} language
     */
    public setLanguage(language: string) {
        if (language !== this.language){
            const oldLanguage: string = this.language;
            this.language = language;
            this.propertyChangeSupport.firePropertyChange(/* name */"LANGUAGE", oldLanguage, language);
        }
    }

    /**
     * Returns the edited language.
     * @return {string}
     */
    public getLanguage(): string {
        return this.language;
    }

    /**
     * Sets the edited unit.
     * @param {LengthUnit} unit
     */
    public setUnit(unit: any) {
        if (unit !== this.unit){
            const oldUnit: any = this.unit;
            this.unit = unit;
            this.propertyChangeSupport.firePropertyChange(/* name */"UNIT", oldUnit, unit);
        }
    }

    /**
     * Returns the edited unit.
     * @return {LengthUnit}
     */
    public getUnit(): any {
        return this.unit;
    }

    /**
     * Sets the edited currency.
     * @param {string} currency
     */
    public setCurrency(currency: string) {
        if (currency !== this.currency){
            const oldCurrency: string = this.currency;
            this.currency = currency;
            this.propertyChangeSupport.firePropertyChange(/* name */"CURRENCY", oldCurrency, currency);
            if (currency == null){
                this.setValueAddedTaxEnabled(false);
            }
        }
    }

    /**
     * Returns the edited currency.
     * @return {string}
     */
    public getCurrency(): string {
        return this.currency;
    }

    /**
     * Sets whether Value Added Tax should be taken in account in prices.
     * @param {boolean} valueAddedTaxEnabled
     */
    public setValueAddedTaxEnabled(valueAddedTaxEnabled: boolean) {
        if (this.valueAddedTaxEnabled !== valueAddedTaxEnabled){
            this.valueAddedTaxEnabled = valueAddedTaxEnabled;
            this.propertyChangeSupport.firePropertyChange(/* name */"VALUE_ADDED_TAX_ENABLED", !valueAddedTaxEnabled, valueAddedTaxEnabled);
        }
    }

    /**
     * Returns <code>true</code> if Value Added Tax should be taken in account in prices.
     * @return {boolean}
     */
    public isValueAddedTaxEnabled(): boolean {
        return this.valueAddedTaxEnabled;
    }

    /**
     * Sets whether the furniture catalog should be viewed in a tree or a different way.
     * @param {boolean} furnitureCatalogViewedInTree
     */
    public setFurnitureCatalogViewedInTree(furnitureCatalogViewedInTree: boolean) {
        if (this.furnitureCatalogViewedInTree !== furnitureCatalogViewedInTree){
            this.furnitureCatalogViewedInTree = furnitureCatalogViewedInTree;
            this.propertyChangeSupport.firePropertyChange(/* name */"FURNITURE_CATALOG_VIEWED_IN_TREE", !furnitureCatalogViewedInTree, furnitureCatalogViewedInTree);
        }
    }

    /**
     * Returns <code>true</code> if furniture catalog should be viewed in a tree.
     * @return {boolean}
     */
    public isFurnitureCatalogViewedInTree(): boolean {
        return this.furnitureCatalogViewedInTree;
    }

    /**
     * Sets whether the navigation panel should be displayed or not.
     * @param {boolean} navigationPanelVisible
     */
    public setNavigationPanelVisible(navigationPanelVisible: boolean) {
        if (this.navigationPanelVisible !== navigationPanelVisible){
            this.navigationPanelVisible = navigationPanelVisible;
            this.propertyChangeSupport.firePropertyChange(/* name */"NAVIGATION_PANEL_VISIBLE", !navigationPanelVisible, navigationPanelVisible);
        }
    }

    /**
     * Returns <code>true</code> if the navigation panel should be displayed.
     * @return {boolean}
     */
    public isNavigationPanelVisible(): boolean {
        return this.navigationPanelVisible;
    }

    /**
     * Sets whether interactive editing in 3D view is enabled or not.
     * @param {boolean} editingIn3DViewEnabled
     */
    public setEditingIn3DViewEnabled(editingIn3DViewEnabled: boolean) {
        if (editingIn3DViewEnabled !== this.editingIn3DViewEnabled){
            this.editingIn3DViewEnabled = editingIn3DViewEnabled;
            this.propertyChangeSupport.firePropertyChange(/* name */"EDITING_IN_3D_VIEW_ENABLED", !editingIn3DViewEnabled, editingIn3DViewEnabled);
        }
    }

    /**
     * Returns whether interactive editing in 3D view is enabled or not.
     * @return {boolean}
     */
    public isEditingIn3DViewEnabled(): boolean {
        return this.editingIn3DViewEnabled;
    }

    /**
     * Sets whether aerial view should be centered on selection or not.
     * @param {boolean} aerialViewCenteredOnSelectionEnabled
     */
    public setAerialViewCenteredOnSelectionEnabled(aerialViewCenteredOnSelectionEnabled: boolean) {
        if (aerialViewCenteredOnSelectionEnabled !== this.aerialViewCenteredOnSelectionEnabled){
            this.aerialViewCenteredOnSelectionEnabled = aerialViewCenteredOnSelectionEnabled;
            this.propertyChangeSupport.firePropertyChange(/* name */"AERIAL_VIEW_CENTERED_ON_SELECTION_ENABLED", !aerialViewCenteredOnSelectionEnabled, aerialViewCenteredOnSelectionEnabled);
        }
    }

    /**
     * Returns whether aerial view should be centered on selection or not.
     * @return {boolean}
     */
    public isAerialViewCenteredOnSelectionEnabled(): boolean {
        return this.aerialViewCenteredOnSelectionEnabled;
    }

    /**
     * Sets whether the observer camera should be selected at each change.
     * @param {boolean} observerCameraSelectedAtChange
     */
    public setObserverCameraSelectedAtChange(observerCameraSelectedAtChange: boolean) {
        if (observerCameraSelectedAtChange !== this.observerCameraSelectedAtChange){
            this.observerCameraSelectedAtChange = observerCameraSelectedAtChange;
            this.propertyChangeSupport.firePropertyChange(/* name */"OBSERVER_CAMERA_SELECTED_AT_CHANGE", !observerCameraSelectedAtChange, observerCameraSelectedAtChange);
        }
    }

    /**
     * Returns whether the observer camera should be selected at each change.
     * @return {boolean}
     */
    public isObserverCameraSelectedAtChange(): boolean {
        return this.observerCameraSelectedAtChange;
    }

    /**
     * Sets whether magnetism is enabled or not.
     * @param {boolean} magnetismEnabled
     */
    public setMagnetismEnabled(magnetismEnabled: boolean) {
        if (magnetismEnabled !== this.magnetismEnabled){
            this.magnetismEnabled = magnetismEnabled;
            this.propertyChangeSupport.firePropertyChange(/* name */"MAGNETISM_ENABLED", !magnetismEnabled, magnetismEnabled);
        }
    }

    /**
     * Returns whether magnetism is enabled or not.
     * @return {boolean}
     */
    public isMagnetismEnabled(): boolean {
        return this.magnetismEnabled;
    }

    /**
     * Sets whether rulers are visible or not.
     * @param {boolean} rulersVisible
     */
    public setRulersVisible(rulersVisible: boolean) {
        if (rulersVisible !== this.rulersVisible){
            this.rulersVisible = rulersVisible;
            this.propertyChangeSupport.firePropertyChange(/* name */"RULERS_VISIBLE", !rulersVisible, rulersVisible);
        }
    }

    /**
     * Returns whether rulers are visible or not.
     * @return {boolean}
     */
    public isRulersVisible(): boolean {
        return this.rulersVisible;
    }

    /**
     * Sets whether grid is visible or not.
     * @param {boolean} gridVisible
     */
    public setGridVisible(gridVisible: boolean) {
        if (gridVisible !== this.gridVisible){
            this.gridVisible = gridVisible;
            this.propertyChangeSupport.firePropertyChange(/* name */"GRID_VISIBLE", !gridVisible, gridVisible);
        }
    }

    /**
     * Returns whether grid is visible or not.
     * @return {boolean}
     */
    public isGridVisible(): boolean {
        return this.gridVisible;
    }

    /**
     * Sets the name of the font that should be used by default.
     * @param {string} defaultFontName
     */
    public setDefaultFontName(defaultFontName: string) {
        if (defaultFontName !== this.defaultFontName && (defaultFontName == null || !(defaultFontName === this.defaultFontName))){
            const oldName: string = this.defaultFontName;
            this.defaultFontName = defaultFontName;
            this.propertyChangeSupport.firePropertyChange(/* name */"DEFAULT_FONT_NAME", oldName, defaultFontName);
        }
    }

    /**
     * Returns the name of the font that should be used by default or <code>null</code>
     * if the default font should be the default one in the application.
     * @return {string}
     */
    public getDefaultFontName(): string {
        return this.defaultFontName;
    }

    /**
     * Sets how furniture should be displayed in plan.
     * @param {boolean} furnitureViewedFromTop
     */
    public setFurnitureViewedFromTop(furnitureViewedFromTop: boolean) {
        if (this.furnitureViewedFromTop !== furnitureViewedFromTop){
            this.furnitureViewedFromTop = furnitureViewedFromTop;
            this.propertyChangeSupport.firePropertyChange(/* name */"FURNITURE_VIEWED_FROM_TOP", !furnitureViewedFromTop, furnitureViewedFromTop);
        }
    }

    /**
     * Returns how furniture should be displayed in plan.
     * @return {boolean}
     */
    public isFurnitureViewedFromTop(): boolean {
        return this.furnitureViewedFromTop;
    }

    /**
     * Sets the size used to generate icons of furniture viewed from top.
     * @param {number} furnitureModelIconSize
     */
    public setFurnitureModelIconSize(furnitureModelIconSize: number) {
        if (furnitureModelIconSize !== this.furnitureModelIconSize){
            const oldSize: number = this.furnitureModelIconSize;
            this.furnitureModelIconSize = furnitureModelIconSize;
            this.propertyChangeSupport.firePropertyChange(/* name */"FURNITURE_MODEL_ICON_SIZE", oldSize, furnitureModelIconSize);
        }
    }

    /**
     * Returns the size used to generate icons of furniture viewed from top.
     * @return {number}
     */
    public getFurnitureModelIconSize(): number {
        return this.furnitureModelIconSize;
    }

    /**
     * Sets whether floor texture is visible in plan or not.
     * @param {boolean} floorTextureVisible
     */
    public setRoomFloorColoredOrTextured(floorTextureVisible: boolean) {
        if (this.roomFloorColoredOrTextured !== floorTextureVisible){
            this.roomFloorColoredOrTextured = floorTextureVisible;
            this.propertyChangeSupport.firePropertyChange(/* name */"ROOM_FLOOR_COLORED_OR_TEXTURED", !floorTextureVisible, floorTextureVisible);
        }
    }

    /**
     * Returns <code>true</code> if floor texture is visible in plan.
     * @return {boolean}
     */
    public isRoomFloorColoredOrTextured(): boolean {
        return this.roomFloorColoredOrTextured;
    }

    /**
     * Sets default walls top pattern in plan, and notifies
     * listeners of this change.
     * @param {Object} wallPattern
     */
    public setWallPattern(wallPattern: TextureImage) {
        if (this.wallPattern !== wallPattern){
            const oldWallPattern: TextureImage = this.wallPattern;
            this.wallPattern = wallPattern;
            this.propertyChangeSupport.firePropertyChange(/* name */"WALL_PATTERN", oldWallPattern, wallPattern);
        }
    }

    /**
     * Returns the default walls top pattern in plan.
     * @return {Object}
     */
    public getWallPattern(): TextureImage {
        return this.wallPattern;
    }

    /**
     * Sets the edited new wall top pattern in plan, and notifies
     * listeners of this change.
     * @param {Object} newWallPattern
     */
    public setNewWallPattern(newWallPattern: TextureImage) {
        if (this.newWallPattern !== newWallPattern){
            const oldNewWallPattern: TextureImage = this.newWallPattern;
            this.newWallPattern = newWallPattern;
            this.propertyChangeSupport.firePropertyChange(/* name */"NEW_WALL_PATTERN", oldNewWallPattern, newWallPattern);
        }
    }

    /**
     * Returns the edited new wall top pattern in plan.
     * @return {Object}
     */
    public getNewWallPattern(): TextureImage {
        return this.newWallPattern;
    }

    /**
     * Sets the edited new wall thickness.
     * @param {number} newWallThickness
     */
    public setNewWallThickness(newWallThickness: number) {
        newWallThickness = Math.fround(newWallThickness); // Java's float parameter (defect 359)
        if (newWallThickness !== this.newWallThickness){
            const oldNewWallThickness: number = this.newWallThickness;
            this.newWallThickness = newWallThickness;
            this.propertyChangeSupport.firePropertyChange(/* name */"NEW_WALL_THICKNESS", oldNewWallThickness, newWallThickness);
        }
    }

    /**
     * Returns the edited new wall thickness.
     * @return {number}
     */
    public getNewWallThickness(): number {
        return this.newWallThickness;
    }

    /**
     * Sets the edited new wall height.
     * @param {number} newWallHeight
     */
    public setNewWallHeight(newWallHeight: number) {
        newWallHeight = Math.fround(newWallHeight); // Java's float parameter (defect 359)
        if (newWallHeight !== this.newWallHeight){
            const oldNewWallHeight: number = this.newWallHeight;
            this.newWallHeight = newWallHeight;
            this.propertyChangeSupport.firePropertyChange(/* name */"NEW_WALL_HEIGHT", oldNewWallHeight, newWallHeight);
        }
    }

    /**
     * Returns the edited new wall height.
     * @return {number}
     */
    public getNewWallHeight(): number {
        return this.newWallHeight;
    }

    /**
     * Sets the edited new floor thickness.
     * @param {number} newFloorThickness
     */
    public setNewFloorThickness(newFloorThickness: number) {
        newFloorThickness = Math.fround(newFloorThickness); // Java's float parameter (defect 359)
        if (newFloorThickness !== this.newFloorThickness){
            const oldNewFloorThickness: number = this.newFloorThickness;
            this.newFloorThickness = newFloorThickness;
            this.propertyChangeSupport.firePropertyChange(/* name */"NEW_FLOOR_THICKNESS", oldNewFloorThickness, newFloorThickness);
        }
    }

    /**
     * Returns the edited new floor thickness.
     * @return {number}
     */
    public getNewFloorThickness(): number {
        return this.newFloorThickness;
    }

    /**
     * Sets whether updates should be checked or not.
     * @param {boolean} updatesChecked
     */
    public setCheckUpdatesEnabled(updatesChecked: boolean) {
        if (updatesChecked !== this.checkUpdatesEnabled){
            this.checkUpdatesEnabled = updatesChecked;
            this.propertyChangeSupport.firePropertyChange(/* name */"CHECK_UPDATES_ENABLED", !updatesChecked, updatesChecked);
        }
    }

    /**
     * Returns <code>true</code> if updates should be checked.
     * @return {boolean}
     */
    public isCheckUpdatesEnabled(): boolean {
        return this.checkUpdatesEnabled;
    }

    /**
     * Sets the edited auto recovery save delay.
     * @param {number} autoSaveDelayForRecovery
     */
    public setAutoSaveDelayForRecovery(autoSaveDelayForRecovery: number) {
        if (autoSaveDelayForRecovery !== this.autoSaveDelayForRecovery){
            const oldAutoSaveDelayForRecovery: number = this.autoSaveDelayForRecovery;
            this.autoSaveDelayForRecovery = autoSaveDelayForRecovery;
            this.propertyChangeSupport.firePropertyChange(/* name */"AUTO_SAVE_DELAY_FOR_RECOVERY", oldAutoSaveDelayForRecovery, autoSaveDelayForRecovery);
        }
    }

    /**
     * Returns the edited auto recovery save delay.
     * @return {number}
     */
    public getAutoSaveDelayForRecovery(): number {
        return this.autoSaveDelayForRecovery;
    }

    /**
     * Sets whether auto recovery save is enabled or not.
     * @param {boolean} autoSaveForRecoveryEnabled
     */
    public setAutoSaveForRecoveryEnabled(autoSaveForRecoveryEnabled: boolean) {
        if (autoSaveForRecoveryEnabled !== this.autoSaveForRecoveryEnabled){
            this.autoSaveForRecoveryEnabled = autoSaveForRecoveryEnabled;
            this.propertyChangeSupport.firePropertyChange(/* name */"AUTO_SAVE_FOR_RECOVERY_ENABLED", !autoSaveForRecoveryEnabled, autoSaveForRecoveryEnabled);
        }
    }

    /**
     * Returns <code>true</code> if auto recovery save is enabled.
     * @return {boolean}
     */
    public isAutoSaveForRecoveryEnabled(): boolean {
        return this.autoSaveForRecoveryEnabled;
    }

    /**
     * Resets the displayed flags of action tips.
     */
    public resetDisplayedActionTips() {
        this.preferences.resetIgnoredActionTips();
    }

    /**
     * Controls the modification of user preferences.
     */
    public modifyUserPreferences() {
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
        this.preferences.setAutoSaveDelayForRecovery(this.isAutoSaveForRecoveryEnabled() ? this.getAutoSaveDelayForRecovery() : 0);
    }
}
UserPreferencesController["__class"] = "com.eteks.sweethome3d.viewcontroller.UserPreferencesController";
UserPreferencesController["__interfaces"] = ["com.eteks.sweethome3d.viewcontroller.Controller"];



