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
 * Creates the controller of home view.
 * @param home the home edited by this controller and its view.
 * @param application the instance of current application, or the preferences when there is none.
 * @param viewFactory a factory able to create views.
 * @param contentManager the content manager of the application.
 * @class
 * @author Emmanuel Puybaret
 */
class HomeController implements Controller {
    public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.HomeController";

    public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.viewcontroller.Controller"];

    private readonly home: Home;

    /** Package-private in Java: the nested listeners and edits read it. */
    readonly preferences: UserPreferences;

    private readonly application: HomeApplication | null;

    private readonly viewFactory: ViewFactory;

    private readonly contentManager: ContentManager | null;

    private readonly undoSupport: javax.swing.undo.UndoableEditSupport;

    /** Package-private in Java: the nested listeners read it. */
    readonly undoManager: javax.swing.undo.UndoManager;

    private homeView: HomeView | null = null;

    private childControllers: Array<Controller> | null = null;

    private furnitureCatalogController: FurnitureCatalogController | null = null;

    private furnitureController: FurnitureController | null = null;

    private planController: PlanController | null = null;

    private homeController3D: HomeController3D | null = null;

    private saveUndoLevel: number = 0;

    private notUndoableModifications: boolean;

    private focusedView: View | null = null;

    /**
     * Creates the controller of home view.
     * @java HomeController(com.eteks.sweethome3d.model.Home,com.eteks.sweethome3d.model.HomeApplication,com.eteks.sweethome3d.viewcontroller.ViewFactory)
     */
    public constructor(home: Home, application: HomeApplication, viewFactory: ViewFactory);
    /**
     * Creates the controller of home view.
     * @java HomeController(com.eteks.sweethome3d.model.Home,com.eteks.sweethome3d.model.HomeApplication,com.eteks.sweethome3d.viewcontroller.ViewFactory,com.eteks.sweethome3d.viewcontroller.ContentManager)
     */
    public constructor(home: Home, application: HomeApplication, viewFactory: ViewFactory, contentManager: ContentManager | null);
    /**
     * Creates the controller of home view.
     * @java HomeController(com.eteks.sweethome3d.model.Home,com.eteks.sweethome3d.model.UserPreferences,com.eteks.sweethome3d.viewcontroller.ViewFactory)
     */
    public constructor(home: Home, preferences: UserPreferences, viewFactory: ViewFactory);
    /**
     * Creates the controller of home view.
     * @java HomeController(com.eteks.sweethome3d.model.Home,com.eteks.sweethome3d.model.UserPreferences,com.eteks.sweethome3d.viewcontroller.ViewFactory,com.eteks.sweethome3d.viewcontroller.ContentManager)
     */
    public constructor(home: Home, preferences: UserPreferences, viewFactory: ViewFactory, contentManager: ContentManager | null);
    public constructor(home: Home, applicationOrPreferences: HomeApplication | UserPreferences, viewFactory: ViewFactory, contentManager: ContentManager | null = null) {
        if (applicationOrPreferences instanceof HomeApplication) {
            this.application = applicationOrPreferences;
            this.preferences = applicationOrPreferences.getUserPreferences();
        } else {
            this.application = null;
            this.preferences = applicationOrPreferences;
        }
        this.home = home;
        this.viewFactory = viewFactory;
        this.contentManager = contentManager;
        this.undoSupport = new HomeController.SignificantEditSupport();
        this.undoManager = new javax.swing.undo.UndoManager();
        this.undoSupport.addUndoableEditListener(this.undoManager);
        this.notUndoableModifications = home.isModified();
        const homeName: string | null = home.getName();
        if (homeName != null) {
            const recentHomes: Array<string> = this.preferences.getRecentHomes().slice(0);
            const index: number = recentHomes.indexOf(homeName);
            if (index >= 0) {
                recentHomes.splice(index, 1);
            }
            recentHomes.splice(0, 0, homeName);
            this.updateUserPreferencesRecentHomes(recentHomes);
        }
    }

    /**
     * Enables actions at controller instantiation.
     * @param {Object} homeView
     * @private
     */
    private enableDefaultActions(homeView: HomeView) {
        const applicationExists: boolean = this.application != null;
        homeView.setEnabled(HomeView.ActionType.NEW_HOME, applicationExists);
        homeView.setEnabled(HomeView.ActionType.NEW_HOME_FROM_EXAMPLE, applicationExists);
        homeView.setEnabled(HomeView.ActionType.OPEN, applicationExists);
        homeView.setEnabled(HomeView.ActionType.DELETE_RECENT_HOMES, applicationExists && this.preferences.getRecentHomes().length !== 0);
        homeView.setEnabled(HomeView.ActionType.CLOSE, applicationExists);
        homeView.setEnabled(HomeView.ActionType.SAVE, applicationExists);
        homeView.setEnabled(HomeView.ActionType.SAVE_AS, applicationExists);
        homeView.setEnabled(HomeView.ActionType.SAVE_AND_COMPRESS, applicationExists);
        homeView.setEnabled(HomeView.ActionType.PAGE_SETUP, true);
        homeView.setEnabled(HomeView.ActionType.PRINT_PREVIEW, true);
        homeView.setEnabled(HomeView.ActionType.PRINT, true);
        homeView.setEnabled(HomeView.ActionType.PRINT_TO_PDF, true);
        homeView.setEnabled(HomeView.ActionType.PREFERENCES, true);
        homeView.setEnabled(HomeView.ActionType.EXIT, applicationExists);
        homeView.setEnabled(HomeView.ActionType.IMPORT_FURNITURE, true);
        homeView.setEnabled(HomeView.ActionType.IMPORT_FURNITURE_LIBRARY, true);
        homeView.setEnabled(HomeView.ActionType.IMPORT_TEXTURE, true);
        homeView.setEnabled(HomeView.ActionType.IMPORT_TEXTURES_LIBRARY, true);
        homeView.setEnabled(HomeView.ActionType.SORT_HOME_FURNITURE_BY_CATALOG_ID, true);
        homeView.setEnabled(HomeView.ActionType.SORT_HOME_FURNITURE_BY_NAME, true);
        homeView.setEnabled(HomeView.ActionType.SORT_HOME_FURNITURE_BY_DESCRIPTION, true);
        homeView.setEnabled(HomeView.ActionType.SORT_HOME_FURNITURE_BY_CREATOR, true);
        homeView.setEnabled(HomeView.ActionType.SORT_HOME_FURNITURE_BY_LICENSE, true);
        homeView.setEnabled(HomeView.ActionType.SORT_HOME_FURNITURE_BY_WIDTH, true);
        homeView.setEnabled(HomeView.ActionType.SORT_HOME_FURNITURE_BY_HEIGHT, true);
        homeView.setEnabled(HomeView.ActionType.SORT_HOME_FURNITURE_BY_DEPTH, true);
        homeView.setEnabled(HomeView.ActionType.SORT_HOME_FURNITURE_BY_X, true);
        homeView.setEnabled(HomeView.ActionType.SORT_HOME_FURNITURE_BY_Y, true);
        homeView.setEnabled(HomeView.ActionType.SORT_HOME_FURNITURE_BY_ELEVATION, true);
        homeView.setEnabled(HomeView.ActionType.SORT_HOME_FURNITURE_BY_ANGLE, true);
        homeView.setEnabled(HomeView.ActionType.SORT_HOME_FURNITURE_BY_LEVEL, true);
        homeView.setEnabled(HomeView.ActionType.SORT_HOME_FURNITURE_BY_MODEL_SIZE, true);
        homeView.setEnabled(HomeView.ActionType.SORT_HOME_FURNITURE_BY_COLOR, true);
        homeView.setEnabled(HomeView.ActionType.SORT_HOME_FURNITURE_BY_TEXTURE, true);
        homeView.setEnabled(HomeView.ActionType.SORT_HOME_FURNITURE_BY_MOVABILITY, true);
        homeView.setEnabled(HomeView.ActionType.SORT_HOME_FURNITURE_BY_TYPE, true);
        homeView.setEnabled(HomeView.ActionType.SORT_HOME_FURNITURE_BY_VISIBILITY, true);
        homeView.setEnabled(HomeView.ActionType.SORT_HOME_FURNITURE_BY_PRICE, true);
        homeView.setEnabled(HomeView.ActionType.SORT_HOME_FURNITURE_BY_VALUE_ADDED_TAX_PERCENTAGE, true);
        homeView.setEnabled(HomeView.ActionType.SORT_HOME_FURNITURE_BY_VALUE_ADDED_TAX, true);
        homeView.setEnabled(HomeView.ActionType.SORT_HOME_FURNITURE_BY_PRICE_VALUE_ADDED_TAX_INCLUDED, true);
        homeView.setEnabled(HomeView.ActionType.SORT_HOME_FURNITURE_BY_DESCENDING_ORDER, this.home.getFurnitureSortedPropertyName() != null);
        homeView.setEnabled(HomeView.ActionType.DISPLAY_HOME_FURNITURE_CATALOG_ID, true);
        homeView.setEnabled(HomeView.ActionType.DISPLAY_HOME_FURNITURE_NAME, true);
        homeView.setEnabled(HomeView.ActionType.DISPLAY_HOME_FURNITURE_DESCRIPTION, true);
        homeView.setEnabled(HomeView.ActionType.DISPLAY_HOME_FURNITURE_CREATOR, true);
        homeView.setEnabled(HomeView.ActionType.DISPLAY_HOME_FURNITURE_LICENSE, true);
        homeView.setEnabled(HomeView.ActionType.DISPLAY_HOME_FURNITURE_WIDTH, true);
        homeView.setEnabled(HomeView.ActionType.DISPLAY_HOME_FURNITURE_DEPTH, true);
        homeView.setEnabled(HomeView.ActionType.DISPLAY_HOME_FURNITURE_HEIGHT, true);
        homeView.setEnabled(HomeView.ActionType.DISPLAY_HOME_FURNITURE_X, true);
        homeView.setEnabled(HomeView.ActionType.DISPLAY_HOME_FURNITURE_Y, true);
        homeView.setEnabled(HomeView.ActionType.DISPLAY_HOME_FURNITURE_ELEVATION, true);
        homeView.setEnabled(HomeView.ActionType.DISPLAY_HOME_FURNITURE_ANGLE, true);
        homeView.setEnabled(HomeView.ActionType.DISPLAY_HOME_FURNITURE_LEVEL, true);
        homeView.setEnabled(HomeView.ActionType.DISPLAY_HOME_FURNITURE_MODEL_SIZE, true);
        homeView.setEnabled(HomeView.ActionType.DISPLAY_HOME_FURNITURE_COLOR, true);
        homeView.setEnabled(HomeView.ActionType.DISPLAY_HOME_FURNITURE_TEXTURE, true);
        homeView.setEnabled(HomeView.ActionType.DISPLAY_HOME_FURNITURE_MOVABLE, true);
        homeView.setEnabled(HomeView.ActionType.DISPLAY_HOME_FURNITURE_DOOR_OR_WINDOW, true);
        homeView.setEnabled(HomeView.ActionType.DISPLAY_HOME_FURNITURE_VISIBLE, true);
        homeView.setEnabled(HomeView.ActionType.DISPLAY_HOME_FURNITURE_PRICE, true);
        homeView.setEnabled(HomeView.ActionType.DISPLAY_HOME_FURNITURE_VALUE_ADDED_TAX_PERCENTAGE, true);
        homeView.setEnabled(HomeView.ActionType.DISPLAY_HOME_FURNITURE_VALUE_ADDED_TAX, true);
        homeView.setEnabled(HomeView.ActionType.DISPLAY_HOME_FURNITURE_PRICE_VALUE_ADDED_TAX_INCLUDED, true);
        for (const property of this.home.getFurnitureAdditionalProperties()) {
            homeView.setActionEnabled(HomeView.SORT_HOME_FURNITURE_ADDITIONAL_PROPERTY_ACTION_PREFIX + property.getName(), true);
            homeView.setActionEnabled(HomeView.DISPLAY_HOME_FURNITURE_ADDITIONAL_PROPERTY_ACTION_PREFIX + property.getName(), true);
        }
        homeView.setEnabled(HomeView.ActionType.EXPORT_TO_CSV, true);
        homeView.setEnabled(HomeView.ActionType.SELECT, true);
        homeView.setEnabled(HomeView.ActionType.PAN, true);
        homeView.setEnabled(HomeView.ActionType.LOCK_BASE_PLAN, true);
        homeView.setEnabled(HomeView.ActionType.UNLOCK_BASE_PLAN, true);
        homeView.setEnabled(HomeView.ActionType.ENABLE_MAGNETISM, true);
        homeView.setEnabled(HomeView.ActionType.DISABLE_MAGNETISM, true);
        homeView.setEnabled(HomeView.ActionType.MODIFY_COMPASS, true);
        const selectedLevel: Level | null = this.home.getSelectedLevel();
        this.enableBackgroungImageActions(homeView, selectedLevel != null ? selectedLevel.getBackgroundImage() : this.home.getBackgroundImage());
        this.enableLevelActions(homeView);
        homeView.setEnabled(HomeView.ActionType.ZOOM_IN, true);
        homeView.setEnabled(HomeView.ActionType.ZOOM_OUT, true);
        homeView.setEnabled(HomeView.ActionType.EXPORT_TO_SVG, true);
        homeView.setEnabled(HomeView.ActionType.VIEW_FROM_TOP, true);
        homeView.setEnabled(HomeView.ActionType.VIEW_FROM_OBSERVER, true);
        homeView.setEnabled(HomeView.ActionType.MODIFY_OBSERVER, this.home.getCamera() === this.home.getObserverCamera());
        homeView.setEnabled(HomeView.ActionType.STORE_POINT_OF_VIEW, true);
        const emptyStoredCameras: boolean = this.home.getStoredCameras().length === 0;
        homeView.setEnabled(HomeView.ActionType.DELETE_POINTS_OF_VIEW, !emptyStoredCameras);
        homeView.setEnabled(HomeView.ActionType.CREATE_PHOTOS_AT_POINTS_OF_VIEW, !emptyStoredCameras);
        homeView.setEnabled(HomeView.ActionType.DETACH_3D_VIEW, true);
        homeView.setEnabled(HomeView.ActionType.ATTACH_3D_VIEW, true);
        homeView.setEnabled(HomeView.ActionType.VIEW_FROM_OBSERVER, true);
        homeView.setEnabled(HomeView.ActionType.MODIFY_3D_ATTRIBUTES, true);
        homeView.setEnabled(HomeView.ActionType.CREATE_PHOTO, true);
        homeView.setEnabled(HomeView.ActionType.CREATE_VIDEO, true);
        homeView.setEnabled(HomeView.ActionType.EXPORT_TO_OBJ, true);
        homeView.setEnabled(HomeView.ActionType.HELP, true);
        homeView.setEnabled(HomeView.ActionType.ABOUT, true);
        this.enableCreationToolsActions(homeView);
        homeView.setTransferEnabled(true);
    }

    /**
     * Enables actions handling levels.
     * @param {Object} homeView
     * @private
     */
    private enableLevelActions(homeView: HomeView) {
        const modificationState: boolean = this.getPlanController().isModificationState();
        homeView.setEnabled(HomeView.ActionType.ADD_LEVEL, !modificationState);
        homeView.setEnabled(HomeView.ActionType.ADD_LEVEL_AT_SAME_ELEVATION, !modificationState);
        const levels: Array<Level> = this.home.getLevels();
        const selectedLevel: Level | null = this.home.getSelectedLevel();
        const homeContainsOneSelectedLevel: boolean = levels.length > 1 && selectedLevel != null;
        homeView.setEnabled(HomeView.ActionType.SELECT_ALL_AT_ALL_LEVELS, !modificationState && levels.length > 1);
        homeView.setEnabled(HomeView.ActionType.MAKE_LEVEL_VIEWABLE, !modificationState && homeContainsOneSelectedLevel);
        homeView.setEnabled(HomeView.ActionType.MAKE_LEVEL_UNVIEWABLE, !modificationState && homeContainsOneSelectedLevel);
        homeView.setEnabled(HomeView.ActionType.MAKE_LEVEL_ONLY_VIEWABLE_ONE, homeContainsOneSelectedLevel);
        homeView.setEnabled(HomeView.ActionType.MAKE_ALL_LEVELS_VIEWABLE, levels.length > 1);
        homeView.setEnabled(HomeView.ActionType.MODIFY_LEVEL, homeContainsOneSelectedLevel);
        homeView.setEnabled(HomeView.ActionType.DELETE_LEVEL, !modificationState && homeContainsOneSelectedLevel);
        homeView.setEnabled(HomeView.ActionType.DISPLAY_ALL_LEVELS, levels.length > 1);
        homeView.setEnabled(HomeView.ActionType.DISPLAY_SELECTED_LEVEL, levels.length > 1);
    }

    /**
     * Enables plan actions depending on the selected level is viewable or not.
     * @param {Object} homeView
     * @private
     */
    private enableCreationToolsActions(homeView: HomeView) {
        const selectedLevel: Level | null = this.home.getSelectedLevel();
        const viewableLevel: boolean = selectedLevel == null || selectedLevel.isViewable();
        homeView.setEnabled(HomeView.ActionType.CREATE_WALLS, viewableLevel);
        homeView.setEnabled(HomeView.ActionType.CREATE_ROOMS, viewableLevel);
        homeView.setEnabled(HomeView.ActionType.CREATE_POLYLINES, viewableLevel);
        homeView.setEnabled(HomeView.ActionType.CREATE_DIMENSION_LINES, viewableLevel);
        homeView.setEnabled(HomeView.ActionType.CREATE_LABELS, viewableLevel);
    }

    /**
     * Returns the view associated with this controller.
     */
    public getView(): HomeView {
        if (this.homeView == null) {
            const homeView: HomeView = this.viewFactory.createHomeView(this.home, this.preferences, this);
            this.homeView = homeView;
            this.enableDefaultActions(homeView);
            this.addListeners();
            const homeName: string | null = this.home.getName();
            if (homeName != null && this.home.getVersion() > Home.CURRENT_VERSION) {
                homeView.invokeLater(() => {
                    const message: string = this.preferences.getLocalizedString(HomeController, "moreRecentVersionHome", homeName);
                    this.getView().showMessage(message);
                });
            }
            return homeView;
        }
        return this.homeView;
    }

    /**
     * Returns the content manager of this controller.
     */
    public getContentManager(): ContentManager | null {
        return this.contentManager;
    }

    /**
     * Returns the furniture catalog controller managed by this controller.
     */
    public getFurnitureCatalogController(): FurnitureCatalogController {
        if (this.furnitureCatalogController == null) {
            this.furnitureCatalogController = new FurnitureCatalogController(this.preferences.getFurnitureCatalog(), this.preferences, this.viewFactory, this.contentManager);
        }
        return this.furnitureCatalogController;
    }

    /**
     * Returns the furniture controller managed by this controller.
     */
    public getFurnitureController(): FurnitureController {
        if (this.furnitureController == null) {
            this.furnitureController = new FurnitureController(this.home, this.preferences, this.viewFactory, this.contentManager, this.getUndoableEditSupport());
        }
        return this.furnitureController;
    }

    /**
     * Returns the controller of home plan.
     */
    public getPlanController(): PlanController {
        if (this.planController == null) {
            this.planController = new PlanController(this.home, this.preferences, this.viewFactory, this.contentManager, this.getUndoableEditSupport());
        }
        return this.planController;
    }

    /**
     * Returns the controller of home 3D view.
     */
    public getHomeController3D(): HomeController3D {
        if (this.homeController3D == null) {
            this.homeController3D = new HomeController3D(this.home, this.getPlanController(), this.preferences, this.viewFactory, this.contentManager, this.getUndoableEditSupport());
        }
        return this.homeController3D;
    }

    /**
     * Returns the undoable edit support managed by this controller.
     */
    getUndoableEditSupport(): javax.swing.undo.UndoableEditSupport {
        return this.undoSupport;
    }

    /**
     * Adds listeners that updates the enabled / disabled state of actions.
     */
    private addListeners(): void {
        const furnitureCatalogListener: HomeController.FurnitureCatalogChangeListener = new HomeController.FurnitureCatalogChangeListener(this);
        this.preferences.getFurnitureCatalog().addFurnitureListener((ev: CollectionEvent<CatalogPieceOfFurniture>): void => furnitureCatalogListener.collectionChanged(ev));
        const texturesCatalogListener: HomeController.TexturesCatalogChangeListener = new HomeController.TexturesCatalogChangeListener(this);
        this.preferences.getTexturesCatalog().addTexturesListener((ev: CollectionEvent<CatalogTexture>): void => texturesCatalogListener.collectionChanged(ev));
        const preferencesListener: HomeController.UserPreferencesPropertiesChangeListener = new HomeController.UserPreferencesPropertiesChangeListener(this);
        this.preferences.addPropertyChangeListener((ev: PropertyChangeEvent): void => preferencesListener.propertyChange(ev));
        this.addCatalogSelectionListener();
        this.addHomeBackgroundImageListener();
        this.addNotUndoableModificationListeners();
        this.addHomeSelectionListener();
        this.addFurnitureSortListener();
        this.addUndoSupportListener();
        this.addHomeItemsListener();
        this.addLevelListeners();
        this.addStoredCamerasListener();
        this.addPlanControllerListeners();
        this.addLanguageListener();
    }

    /**
     * Adds a selection listener to catalog that enables / disables Add Furniture action.
     */
    private addCatalogSelectionListener(): void {
        this.getFurnitureCatalogController().addSelectionListener({
            selectionChanged: (): void => {
                this.enableActionsBoundToSelection();
            },
        });
    }

    /**
     * Adds a property change listener to <code>preferences</code> to update
     * undo and redo presentation names when preferred language changes.
     */
    private addLanguageListener(): void {
        const listener: HomeController.LanguageChangeListener = new HomeController.LanguageChangeListener(this);
        this.preferences.addPropertyChangeListener("LANGUAGE", (ev: PropertyChangeEvent): void => listener.propertyChange(ev));
    }

    /**
     * Adds a selection listener to home that enables / disables actions on selection.
     */
    private addHomeSelectionListener(): void {
        this.home.addSelectionListener({
            selectionChanged: (): void => {
                this.enableActionsBoundToSelection();
            },
        });
    }

    /**
     * Adds a property change listener to home that enables / disables sort order action.
     */
    private addFurnitureSortListener(): void {
        this.home.addPropertyChangeListener("FURNITURE_SORTED_PROPERTY", (ev: PropertyChangeEvent): void => {
            this.getView().setEnabled(HomeView.ActionType.SORT_HOME_FURNITURE_BY_DESCENDING_ORDER, ev.getNewValue() != null);
        });
    }

    /**
     * Adds a property change listener to home that enables / disables background image actions.
     */
    private addHomeBackgroundImageListener(): void {
        this.home.addPropertyChangeListener("BACKGROUND_IMAGE", (ev: PropertyChangeEvent): void => {
            this.enableBackgroungImageActions(this.getView(), <BackgroundImage | null>ev.getNewValue());
        });
    }

    /**
     * Enables background image actions.
     * @param {Object} homeView
     * @param {BackgroundImage} backgroundImage
     * @private
     */
    private enableBackgroungImageActions(homeView: HomeView, backgroundImage: BackgroundImage | null) {
        const selectedLevel: Level | null = this.home.getSelectedLevel();
        const homeHasBackgroundImage: boolean = backgroundImage != null && (selectedLevel == null || selectedLevel.isViewable());
        this.getView().setEnabled(HomeView.ActionType.IMPORT_BACKGROUND_IMAGE, !homeHasBackgroundImage);
        this.getView().setEnabled(HomeView.ActionType.MODIFY_BACKGROUND_IMAGE, homeHasBackgroundImage);
        this.getView().setEnabled(HomeView.ActionType.HIDE_BACKGROUND_IMAGE, backgroundImage != null && homeHasBackgroundImage && backgroundImage.isVisible());
        this.getView().setEnabled(HomeView.ActionType.SHOW_BACKGROUND_IMAGE, backgroundImage != null && homeHasBackgroundImage && !backgroundImage.isVisible());
        this.getView().setEnabled(HomeView.ActionType.DELETE_BACKGROUND_IMAGE, homeHasBackgroundImage);
    }

    /**
     * Adds listeners to track property changes that are not undoable.
     */
    private addNotUndoableModificationListeners(): void {
        const notUndoableModificationListener = (ev?: PropertyChangeEvent): void => {
            this.notUndoableModifications = true;
            this.home.setModified(true);
        };
        const environment: HomeEnvironment = this.home.getEnvironment();
        this.home.addPropertyChangeListener("STORED_CAMERAS", notUndoableModificationListener);
        environment.addPropertyChangeListener("OBSERVER_CAMERA_ELEVATION_ADJUSTED", notUndoableModificationListener);
        environment.addPropertyChangeListener("VIDEO_WIDTH", notUndoableModificationListener);
        environment.addPropertyChangeListener("VIDEO_ASPECT_RATIO", notUndoableModificationListener);
        environment.addPropertyChangeListener("VIDEO_FRAME_RATE", notUndoableModificationListener);
        environment.addPropertyChangeListener("VIDEO_QUALITY", notUndoableModificationListener);
        environment.addPropertyChangeListener("VIDEO_CAMERA_PATH", notUndoableModificationListener);
        environment.addPropertyChangeListener("CEILING_LIGHT_COLOR", notUndoableModificationListener);
        environment.addPropertyChangeListener("PHOTO_QUALITY", notUndoableModificationListener);
        environment.addPropertyChangeListener("PHOTO_ASPECT_RATIO", notUndoableModificationListener);
        const photoSizeModificationListener = (ev: PropertyChangeEvent): void => {
            if (this.home.getEnvironment().getPhotoAspectRatio() !== AspectRatio.VIEW_3D_RATIO) {
                notUndoableModificationListener(ev);
            }
        };
        environment.addPropertyChangeListener("PHOTO_WIDTH", photoSizeModificationListener);
        environment.addPropertyChangeListener("PHOTO_HEIGHT", photoSizeModificationListener);
        const timeOrLensModificationListener = (ev: PropertyChangeEvent): void => {
            if (ev.getPropertyName() === "TIME" || ev.getPropertyName() === "LENS") {
                notUndoableModificationListener(ev);
            }
        };
        this.home.getObserverCamera().addPropertyChangeListener(timeOrLensModificationListener);
        this.home.getTopCamera().addPropertyChangeListener(timeOrLensModificationListener);
    }

    /**
     * Enables or disables action bound to selection.
     * This method will be called when selection in plan or in catalog changes and when
     * focused component or modification state in plan changes.
     */
    private enableActionsBoundToSelection(): void {
        const modificationState: boolean = this.getPlanController().isModificationState();
        const catalogSelectedItems: Array<CatalogPieceOfFurniture> = this.getFurnitureCatalogController().getSelectedFurniture();
        const catalogSelectionContainsFurniture: boolean = catalogSelectedItems.length !== 0;
        const catalogSelectionContainsOneModifiablePiece: boolean = catalogSelectedItems.length === 1 && catalogSelectedItems[0].isModifiable();
        const selectedItems: Array<Selectable> = this.home.getSelectedItems();
        let homeSelectionContainsDeletableItems: boolean = false;
        let homeSelectionContainsFurniture: boolean = false;
        let homeSelectionContainsDeletableFurniture: boolean = false;
        let homeSelectionContainsOneCopiableItemOrMore: boolean = false;
        let homeSelectionContainsOneMovablePieceOfFurnitureOrMore: boolean = false;
        let homeSelectionContainsTwoMovablePiecesOfFurnitureOrMore: boolean = false;
        let homeSelectionContainsTwoMovableGroupablePiecesOfFurnitureOrMore: boolean = false;
        let homeSelectionContainsThreeMovablePiecesOfFurnitureOrMore: boolean = false;
        const homeSelectionContainsOnlyOneGroup: boolean = selectedItems.length === 1 && (selectedItems[0] instanceof HomeFurnitureGroup);
        let homeSelectionContainsFurnitureGroup: boolean = false;
        let homeSelectionContainsWalls: boolean = false;
        let homeSelectionContainsOneWall: boolean = false;
        let homeSelectionContainsOneOrTwoWallsWithOneFreeEnd: boolean = false;
        let homeSelectionContainsRooms: boolean = false;
        let homeSelectionContainsOnlyOneRoom: boolean = false;
        let homeSelectionContainsOnlyOneRoomWithFourPointsOrMore: boolean = false;
        let homeSelectionContainsPolylines: boolean = false;
        let homeSelectionContainsDimensionLines: boolean = false;
        let homeSelectionContainsLabels: boolean = false;
        let homeSelectionContainsItemsWithText: boolean = false;
        let homeSelectionContainsCompass: boolean = false;
        const furnitureController: FurnitureController = this.getFurnitureController();
        if (!modificationState){
            for (const item of selectedItems) {
                if (this.getPlanController().isItemDeletable(item)){
                    homeSelectionContainsDeletableItems = true;
                    break;
                }
            }
            const selectedFurniture: Array<HomePieceOfFurniture> = Home.getFurnitureSubList(selectedItems);
            homeSelectionContainsFurniture = selectedFurniture.length !== 0;
            for (const piece of selectedFurniture) {
                if (furnitureController.isPieceOfFurnitureDeletable(piece)){
                    homeSelectionContainsDeletableFurniture = true;
                    break;
                }
            }
            for (const piece of selectedFurniture) {
                if (piece instanceof HomeFurnitureGroup){
                    homeSelectionContainsFurnitureGroup = true;
                    break;
                }
            }
            let movablePiecesOfFurnitureCount: number = 0;
            for (const piece of selectedFurniture) {
                if (furnitureController.isPieceOfFurnitureMovable(piece)){
                    homeSelectionContainsOneMovablePieceOfFurnitureOrMore = true;
                    movablePiecesOfFurnitureCount++;
                    if (movablePiecesOfFurnitureCount >= 2){
                        homeSelectionContainsTwoMovablePiecesOfFurnitureOrMore = true;
                    }
                    if (movablePiecesOfFurnitureCount >= 3){
                        homeSelectionContainsThreeMovablePiecesOfFurnitureOrMore = true;
                        break;
                    }
                }
            }
            if (homeSelectionContainsTwoMovablePiecesOfFurnitureOrMore){
                homeSelectionContainsTwoMovableGroupablePiecesOfFurnitureOrMore = true;
                const furniture: Array<HomePieceOfFurniture> = this.home.getFurniture();
                for (const piece of selectedFurniture) {
                    if (!furnitureController.isPieceOfFurnitureMovable(piece) || furniture.indexOf(piece) < 0){
                        homeSelectionContainsTwoMovableGroupablePiecesOfFurnitureOrMore = false;
                        break;
                    }
                }
            }
            const selectedWalls: Array<Wall> = Home.getWallsSubList(selectedItems);
            homeSelectionContainsWalls = selectedWalls.length !== 0;
            homeSelectionContainsOneWall = selectedWalls.length === 1;
            if (selectedWalls.length >= 2){
                const wallsWithFreeEnd: Array<Wall | null> = [null, null, null];
                for (const wall of selectedWalls) {
                    if ((wall.getArcExtent() == null || wall.getArcExtent() === 0.0) && (wall.getWallAtStart() == null || wall.getWallAtEnd() == null)){
                        wallsWithFreeEnd[wallsWithFreeEnd.indexOf(null)] = wall;
                        if (wallsWithFreeEnd[2] != null){
                            break;
                        }
                    }
                }
                const firstFreeWall: Wall | null = wallsWithFreeEnd[0];
                const secondFreeWall: Wall | null = wallsWithFreeEnd[1];
                const selectionContains = (wall: Wall | null): boolean => wall != null && selectedWalls.indexOf(wall) >= 0;
                homeSelectionContainsOneOrTwoWallsWithOneFreeEnd = wallsWithFreeEnd[2] == null && firstFreeWall != null
                    && (secondFreeWall == null && !selectionContains(firstFreeWall.getWallAtStart()) && !selectionContains(firstFreeWall.getWallAtEnd())
                        || firstFreeWall.getWallAtEnd() !== secondFreeWall && firstFreeWall.getWallAtStart() !== secondFreeWall);
            }
            const selectedRooms: Array<Room> = Home.getRoomsSubList(selectedItems);
            homeSelectionContainsRooms = selectedRooms.length !== 0;
            homeSelectionContainsOnlyOneRoom = selectedItems.length === 1 && selectedRooms.length === 1;
            homeSelectionContainsOnlyOneRoomWithFourPointsOrMore = homeSelectionContainsOnlyOneRoom && selectedRooms[0].getPointCount() >= 4;
            homeSelectionContainsDimensionLines = Home.getDimensionLinesSubList(selectedItems).length !== 0;
            homeSelectionContainsPolylines = Home.getPolylinesSubList(selectedItems).length !== 0;
            homeSelectionContainsLabels = Home.getLabelsSubList(selectedItems).length !== 0;
            homeSelectionContainsCompass = selectedItems.indexOf(this.home.getCompass()) >= 0;
            homeSelectionContainsOneCopiableItemOrMore = homeSelectionContainsFurniture || homeSelectionContainsWalls || homeSelectionContainsRooms || homeSelectionContainsDimensionLines || homeSelectionContainsPolylines || homeSelectionContainsLabels || homeSelectionContainsCompass;
            homeSelectionContainsItemsWithText = homeSelectionContainsFurniture || homeSelectionContainsRooms || homeSelectionContainsDimensionLines || homeSelectionContainsLabels;
        }
        const view: HomeView = this.getView();
        if (this.focusedView === this.getFurnitureCatalogController().getView()){
            view.setEnabled(HomeView.ActionType.COPY, !modificationState && catalogSelectionContainsFurniture);
            view.setEnabled(HomeView.ActionType.CUT, false);
            view.setEnabled(HomeView.ActionType.DELETE, false);
            for (const piece of catalogSelectedItems) {
                if (piece.isModifiable()){
                    view.setEnabled(HomeView.ActionType.DELETE, true);
                    break;
                }
            }
        } else if (this.focusedView === furnitureController.getView()){
            view.setEnabled(HomeView.ActionType.COPY, homeSelectionContainsFurniture);
            view.setEnabled(HomeView.ActionType.CUT, homeSelectionContainsDeletableFurniture);
            view.setEnabled(HomeView.ActionType.DELETE, homeSelectionContainsDeletableFurniture);
        } else if (this.focusedView === this.getPlanController().getView() || this.focusedView === this.getHomeController3D().getView() && this.preferences.isEditingIn3DViewEnabled()){
            view.setEnabled(HomeView.ActionType.COPY, homeSelectionContainsOneCopiableItemOrMore);
            view.setEnabled(HomeView.ActionType.CUT, homeSelectionContainsDeletableItems);
            view.setEnabled(HomeView.ActionType.DELETE, homeSelectionContainsDeletableItems);
        } else {
            view.setEnabled(HomeView.ActionType.COPY, false);
            view.setEnabled(HomeView.ActionType.CUT, false);
            view.setEnabled(HomeView.ActionType.DELETE, false);
        }
        this.enablePasteToGroupAction();
        this.enablePasteStyleAction();
        const selectedLevel: Level | null = this.home.getSelectedLevel();
        const viewableLevel: boolean = selectedLevel == null || selectedLevel.isViewable();
        view.setEnabled(HomeView.ActionType.ADD_HOME_FURNITURE, catalogSelectionContainsFurniture && viewableLevel);
        view.setEnabled(HomeView.ActionType.ADD_FURNITURE_TO_GROUP, catalogSelectionContainsFurniture && viewableLevel && homeSelectionContainsOnlyOneGroup);
        view.setEnabled(HomeView.ActionType.DELETE_HOME_FURNITURE, homeSelectionContainsDeletableFurniture);
        view.setEnabled(HomeView.ActionType.DELETE_SELECTION, (catalogSelectionContainsFurniture && this.focusedView === this.getFurnitureCatalogController().getView()) || (homeSelectionContainsDeletableItems && (this.focusedView === furnitureController.getView() || this.focusedView === this.getPlanController().getView() || this.focusedView === this.getHomeController3D().getView())));
        view.setEnabled(HomeView.ActionType.MODIFY_FURNITURE, (catalogSelectionContainsOneModifiablePiece && this.focusedView === this.getFurnitureCatalogController().getView()) || (homeSelectionContainsFurniture && (this.focusedView === furnitureController.getView() || this.focusedView === this.getPlanController().getView() || this.focusedView === this.getHomeController3D().getView())));
        view.setEnabled(HomeView.ActionType.MODIFY_WALL, homeSelectionContainsWalls);
        view.setEnabled(HomeView.ActionType.FLIP_HORIZONTALLY, homeSelectionContainsOneCopiableItemOrMore);
        view.setEnabled(HomeView.ActionType.FLIP_VERTICALLY, homeSelectionContainsOneCopiableItemOrMore);
        view.setEnabled(HomeView.ActionType.JOIN_WALLS, homeSelectionContainsOneOrTwoWallsWithOneFreeEnd);
        view.setEnabled(HomeView.ActionType.REVERSE_WALL_DIRECTION, homeSelectionContainsWalls);
        view.setEnabled(HomeView.ActionType.SPLIT_WALL, homeSelectionContainsOneWall);
        view.setEnabled(HomeView.ActionType.MODIFY_ROOM, homeSelectionContainsRooms);
        view.setEnabled(HomeView.ActionType.MODIFY_POLYLINE, homeSelectionContainsPolylines);
        view.setEnabled(HomeView.ActionType.MODIFY_DIMENSION_LINE, homeSelectionContainsDimensionLines);
        view.setEnabled(HomeView.ActionType.MODIFY_LABEL, homeSelectionContainsLabels);
        view.setEnabled(HomeView.ActionType.TOGGLE_BOLD_STYLE, homeSelectionContainsItemsWithText);
        view.setEnabled(HomeView.ActionType.TOGGLE_ITALIC_STYLE, homeSelectionContainsItemsWithText);
        view.setEnabled(HomeView.ActionType.INCREASE_TEXT_SIZE, homeSelectionContainsItemsWithText);
        view.setEnabled(HomeView.ActionType.DECREASE_TEXT_SIZE, homeSelectionContainsItemsWithText);
        view.setEnabled(HomeView.ActionType.ALIGN_FURNITURE_ON_TOP, homeSelectionContainsTwoMovablePiecesOfFurnitureOrMore);
        view.setEnabled(HomeView.ActionType.ALIGN_FURNITURE_ON_BOTTOM, homeSelectionContainsTwoMovablePiecesOfFurnitureOrMore);
        view.setEnabled(HomeView.ActionType.ALIGN_FURNITURE_ON_LEFT, homeSelectionContainsTwoMovablePiecesOfFurnitureOrMore);
        view.setEnabled(HomeView.ActionType.ALIGN_FURNITURE_ON_RIGHT, homeSelectionContainsTwoMovablePiecesOfFurnitureOrMore);
        view.setEnabled(HomeView.ActionType.ALIGN_FURNITURE_ON_FRONT_SIDE, homeSelectionContainsTwoMovablePiecesOfFurnitureOrMore);
        view.setEnabled(HomeView.ActionType.ALIGN_FURNITURE_ON_BACK_SIDE, homeSelectionContainsTwoMovablePiecesOfFurnitureOrMore);
        view.setEnabled(HomeView.ActionType.ALIGN_FURNITURE_ON_LEFT_SIDE, homeSelectionContainsTwoMovablePiecesOfFurnitureOrMore);
        view.setEnabled(HomeView.ActionType.ALIGN_FURNITURE_ON_RIGHT_SIDE, homeSelectionContainsTwoMovablePiecesOfFurnitureOrMore);
        view.setEnabled(HomeView.ActionType.ALIGN_FURNITURE_SIDE_BY_SIDE, homeSelectionContainsTwoMovablePiecesOfFurnitureOrMore);
        view.setEnabled(HomeView.ActionType.DISTRIBUTE_FURNITURE_HORIZONTALLY, homeSelectionContainsThreeMovablePiecesOfFurnitureOrMore);
        view.setEnabled(HomeView.ActionType.DISTRIBUTE_FURNITURE_VERTICALLY, homeSelectionContainsThreeMovablePiecesOfFurnitureOrMore);
        view.setEnabled(HomeView.ActionType.RESET_FURNITURE_ELEVATION, homeSelectionContainsOneMovablePieceOfFurnitureOrMore);
        view.setEnabled(HomeView.ActionType.GROUP_FURNITURE, homeSelectionContainsTwoMovableGroupablePiecesOfFurnitureOrMore && viewableLevel);
        view.setEnabled(HomeView.ActionType.UNGROUP_FURNITURE, homeSelectionContainsFurnitureGroup);
        const selectionMode: boolean = this.getPlanController() != null && this.getPlanController().getMode() === PlanController.Mode.SELECTION_$LI$();
        view.setEnabled(HomeView.ActionType.ADD_ROOM_POINT, homeSelectionContainsOnlyOneRoom && selectionMode);
        view.setEnabled(HomeView.ActionType.DELETE_ROOM_POINT, homeSelectionContainsOnlyOneRoomWithFourPointsOrMore && selectionMode);
        view.setEnabled(HomeView.ActionType.RECOMPUTE_ROOM_POINTS, homeSelectionContainsOnlyOneRoomWithFourPointsOrMore && selectionMode);
    }

    /**
     * Enables clipboard paste action if clipboard isn't empty.
     */
    public enablePasteAction(): void {
        const view: HomeView = this.getView();
        let pasteEnabled: boolean = false;
        if (this.focusedView === this.getFurnitureController().getView() || this.focusedView === this.getPlanController().getView() || this.focusedView === this.getHomeController3D().getView() && this.preferences.isEditingIn3DViewEnabled()){
            const selectedLevel: Level | null = this.home.getSelectedLevel();
            pasteEnabled = (selectedLevel == null || selectedLevel.isViewable()) && !this.getPlanController().isModificationState() && !view.isClipboardEmpty();
        }
        view.setEnabled(HomeView.ActionType.PASTE, pasteEnabled);
        this.enablePasteToGroupAction();
        this.enablePasteStyleAction();
    }

    /**
     * Enables paste to group action if clipboard contains furniture and
     * home selected item is a furniture group.
     * @private
     */
    private enablePasteToGroupAction(): void {
        const view: HomeView = this.getView();
        let pasteToGroupEnabled: boolean = false;
        if (this.focusedView === this.getFurnitureController().getView() || this.focusedView === this.getPlanController().getView()){
            const selectedLevel: Level | null = this.home.getSelectedLevel();
            if ((selectedLevel == null || selectedLevel.isViewable()) && !this.getPlanController().isModificationState()){
                const selectedItems: Array<Selectable> = this.home.getSelectedItems();
                if (selectedItems.length === 1 && (selectedItems[0] instanceof HomeFurnitureGroup)){
                    const clipboardItems: Array<Selectable> | null = view.getClipboardItems();
                    if (clipboardItems != null){
                        pasteToGroupEnabled = true;
                        for (const item of clipboardItems) {
                            if (!(item instanceof HomePieceOfFurniture)){
                                pasteToGroupEnabled = false;
                                break;
                            }
                        }
                    }
                }
            }
        }
        view.setEnabled(HomeView.ActionType.PASTE_TO_GROUP, pasteToGroupEnabled);
    }

    /**
     * Enables clipboard paste style action if selection contains some items of a class
     * compatible with the clipboard item.
     * @private
     */
    private enablePasteStyleAction(): void {
        const view: HomeView = this.getView();
        let pasteStyleEnabled: boolean = false;
        if ((this.focusedView === this.getFurnitureController().getView() || this.focusedView === this.getPlanController().getView() || this.focusedView === this.getHomeController3D().getView() && this.preferences.isEditingIn3DViewEnabled()) && !this.getPlanController().isModificationState()){
            const clipboardItems: Array<Selectable> | null = view.getClipboardItems();
            if (clipboardItems != null && clipboardItems.length === 1){
                const clipboardItem: Selectable = clipboardItems[0];
                for (const item of this.home.getSelectedItems()) {
                    if ((item instanceof HomePieceOfFurniture) && (clipboardItem instanceof HomePieceOfFurniture) || (item instanceof Wall) && (clipboardItem instanceof Wall) || (item instanceof Room) && (clipboardItem instanceof Room) || (item instanceof Polyline) && (clipboardItem instanceof Polyline) || (item instanceof Label) && (clipboardItem instanceof Label)){
                        pasteStyleEnabled = true;
                        break;
                    }
                }
            }
        }
        view.setEnabled(HomeView.ActionType.PASTE_STYLE, pasteStyleEnabled);
    }

    /**
     * Enables select all action if home isn't empty.
     */
    private enableSelectAllAction(): void {
        const view: HomeView = this.getView();
        const modificationState: boolean = this.getPlanController().isModificationState();
        if (this.focusedView === this.getFurnitureController().getView()){
            view.setEnabled(HomeView.ActionType.SELECT_ALL, !modificationState && this.home.getFurniture().length > 0);
        } else if (this.focusedView === this.getPlanController().getView() || this.focusedView === this.getHomeController3D().getView()){
            const homeContainsOneSelectableItemOrMore: boolean = !this.home.isEmpty() || this.home.getCompass().isVisible();
            view.setEnabled(HomeView.ActionType.SELECT_ALL, !modificationState && homeContainsOneSelectableItemOrMore);
        } else {
            view.setEnabled(HomeView.ActionType.SELECT_ALL, false);
        }
    }

    /**
     * Enables zoom actions depending on current scale.
     * @private
     */
    private enableZoomActions(): void {
        const planController: PlanController = this.getPlanController();
        const scale: number = planController.getScale();
        const view: HomeView = this.getView();
        view.setEnabled(HomeView.ActionType.ZOOM_IN, scale < planController.getMaximumScale());
        view.setEnabled(HomeView.ActionType.ZOOM_OUT, scale > planController.getMinimumScale());
    }

    /**
     * Adds to undo support a listener that enables undo and disables redo actions.
     */
    private addUndoSupportListener(): void {
        this.getUndoableEditSupport().addUndoableEditListener({
            undoableEditHappened: (ev: javax.swing.event.UndoableEditEvent): void => {
                const view: HomeView = this.getView();
                view.setEnabled(HomeView.ActionType.UNDO, !this.getPlanController().isModificationState());
                view.setEnabled(HomeView.ActionType.REDO, false);
                view.setUndoRedoName(ev.getEdit().getUndoPresentationName(), null);
                this.saveUndoLevel++;
                this.home.setModified(true);
            },
        });
        this.home.addPropertyChangeListener("MODIFIED", (): void => {
            if (!this.home.isModified()) {
                this.saveUndoLevel = 0;
                this.notUndoableModifications = false;
            }
        });
    }

    /**
     * Adds a listener to home items that enables or disables the select all action.
     */
    private addHomeItemsListener(): void {
        const homeItemsListener = (ev: CollectionEvent<Selectable>): void => {
            if (ev.getType() === CollectionEvent.Type.ADD || ev.getType() === CollectionEvent.Type.DELETE) {
                this.enableSelectAllAction();
            }
        };
        this.home.addFurnitureListener(homeItemsListener);
        this.home.addWallsListener(homeItemsListener);
        this.home.addRoomsListener(homeItemsListener);
        this.home.addPolylinesListener(homeItemsListener);
        this.home.addDimensionLinesListener(homeItemsListener);
        this.home.addLabelsListener(homeItemsListener);
        this.home.getCompass().addPropertyChangeListener((ev: PropertyChangeEvent): void => {
            if (ev.getPropertyName() === "VISIBLE") {
                this.enableSelectAllAction();
            }
        });
        this.home.addPropertyChangeListener("CAMERA", (): void => {
            this.getView().setEnabled(HomeView.ActionType.MODIFY_OBSERVER, this.home.getCamera() === this.home.getObserverCamera());
        });
    }

    /**
     * Adds level listeners to home to enable / disable actions on levels and to select the new level.
     */
    private addLevelListeners(): void {
        const selectedLevelListener = (): void => {
            const selectedLevel: Level | null = this.home.getSelectedLevel();
            if (!this.home.isAllLevelsSelection()) {
                const selectedItemsAtLevel: Array<Selectable> = [];
                for (const item of this.home.getSelectedItems()) {
                    if (!HomeController.isElevatable(item) || item.isAtLevel(selectedLevel)) {
                        selectedItemsAtLevel.push(item);
                    }
                }
                this.home.setSelectedItems(selectedItemsAtLevel);
            }
            const view: HomeView = this.getView();
            this.enableCreationToolsActions(view);
            this.enableBackgroungImageActions(view, selectedLevel == null ? this.home.getBackgroundImage() : selectedLevel.getBackgroundImage());
            this.enableLevelActions(view);
        };
        this.home.addPropertyChangeListener("SELECTED_LEVEL", selectedLevelListener);
        const backgroundImageChangeListener = (ev: PropertyChangeEvent): void => {
            if (ev.getPropertyName() === "BACKGROUND_IMAGE") {
                this.enableBackgroungImageActions(this.getView(), <BackgroundImage | null>ev.getNewValue());
            } else if (ev.getPropertyName() === "VIEWABLE") {
                this.enableCreationToolsActions(this.getView());
                this.enableActionsBoundToSelection();
                if (!(<boolean>ev.getNewValue())) {
                    const mode: PlanController.Mode = this.getPlanController().getMode();
                    if (mode !== PlanController.Mode.SELECTION_$LI$() && mode !== PlanController.Mode.PANNING_$LI$()) {
                        this.getPlanController().setMode(PlanController.Mode.SELECTION_$LI$());
                    }
                }
            }
        };
        for (const level of this.home.getLevels()) {
            level.addPropertyChangeListener(backgroundImageChangeListener);
        }
        this.home.addLevelsListener((ev: CollectionEvent<Level>): void => {
            switch (ev.getType()) {
                case CollectionEvent.Type.ADD:
                    this.home.setSelectedLevel(ev.getItem());
                    ev.getItem().addPropertyChangeListener(backgroundImageChangeListener);
                    break;
                case CollectionEvent.Type.DELETE:
                    selectedLevelListener();
                    ev.getItem().removePropertyChangeListener(backgroundImageChangeListener);
                    break;
            }
        });
    }

    /**
     * Adds a property change listener to home to enable / disable the actions on stored cameras.
     */
    private addStoredCamerasListener(): void {
        this.home.addPropertyChangeListener("STORED_CAMERAS", (): void => {
            const emptyStoredCameras: boolean = this.home.getStoredCameras().length === 0;
            this.getView().setEnabled(HomeView.ActionType.DELETE_POINTS_OF_VIEW, !emptyStoredCameras);
            this.getView().setEnabled(HomeView.ActionType.CREATE_PHOTOS_AT_POINTS_OF_VIEW, !emptyStoredCameras);
        });
    }

    /**
     * Adds listeners to the plan controller that enable / disable actions bound to its modification state, its mode and its scale.
     */
    private addPlanControllerListeners(): void {
        this.getPlanController().addPropertyChangeListener("MODIFICATION_STATE", { propertyChange: (): void => {
            this.enableActionsBoundToSelection();
            this.enableSelectAllAction();
            const view: HomeView = this.getView();
            this.enableLevelActions(view);
            const modificationState: boolean = this.getPlanController().isModificationState();
            if (modificationState) {
                view.setEnabled(HomeView.ActionType.PASTE, false);
                view.setEnabled(HomeView.ActionType.UNDO, false);
                view.setEnabled(HomeView.ActionType.REDO, false);
            } else {
                this.enablePasteAction();
                view.setEnabled(HomeView.ActionType.UNDO, this.undoManager.canUndo());
                view.setEnabled(HomeView.ActionType.REDO, this.undoManager.canRedo());
            }
            view.setEnabled(HomeView.ActionType.LOCK_BASE_PLAN, !modificationState);
            view.setEnabled(HomeView.ActionType.UNLOCK_BASE_PLAN, !modificationState);
        } });
        this.getPlanController().addPropertyChangeListener("MODE", {
            propertyChange: (): void => {
                this.enableActionsBoundToSelection();
            },
        });
        this.getPlanController().addPropertyChangeListener("SCALE", {
            propertyChange: (): void => {
                this.enableZoomActions();
            },
        });
    }

    /**
     * Returns <code>true</code> if the class of <code>item</code> lists the interface Elevatable, as Java's <code>item instanceof Elevatable</code> does.
     */
    private static isElevatable(item: Selectable): item is Selectable & Elevatable {
        const type = item.constructor as HomeObject.JavaClass;
        return type.__interfaces != null && type.__interfaces.indexOf("com.eteks.sweethome3d.model.Elevatable") >= 0;
    }

    /**
     * Adds the selected furniture in catalog to home and selects it.
     */
    public addHomeFurniture(): void {
        this.addFurniture(null);
    }

    /**
     * Adds the selected furniture in catalog to the selected group and selects it.
     */
    public addFurnitureToGroup(): void {
        this.addFurniture(this.getFirstSelectedGroup());
    }

    /**
     * Returns the first selected item cast to a furniture group, as Java's <code>(HomeFurnitureGroup)home.getSelectedItems().get(0)</code> does.
     */
    private getFirstSelectedGroup(): HomeFurnitureGroup {
        const selectedItems: Array<Selectable> = this.home.getSelectedItems();
        if (selectedItems.length === 0) {
            throw new IndexOutOfBoundsException("Index 0 out of bounds for length 0");
        }
        const item: Selectable = selectedItems[0];
        if (!(item instanceof HomeFurnitureGroup)) {
            throw ClassCastException.cannotCast((item.constructor as unknown as { __class: string }).__class, "com.eteks.sweethome3d.model.HomeFurnitureGroup");
        }
        return item;
    }

    private addFurniture(group: HomeFurnitureGroup | null): void {
        this.getPlanController().setMode(PlanController.Mode.SELECTION_$LI$());
        const selectedFurniture: Array<CatalogPieceOfFurniture> = this.getFurnitureCatalogController().getSelectedFurniture();
        if (selectedFurniture.length !== 0) {
            const addedFurniture: Array<HomePieceOfFurniture> = [];
            for (const piece of selectedFurniture) {
                addedFurniture.push(this.getFurnitureController().createHomePieceOfFurniture(piece));
            }
            if (group != null) {
                this.getFurnitureController().addFurnitureToGroup(addedFurniture, group);
            } else {
                this.getFurnitureController().addFurniture(addedFurniture);
            }
            this.adjustFurnitureSizeAndElevation(addedFurniture, false);
        }
    }

    /**
     * Modifies the selected furniture of the focused view.
     */
    public modifySelectedFurniture(): void {
        if (this.focusedView === this.getFurnitureCatalogController().getView()) {
            this.getFurnitureCatalogController().modifySelectedFurniture();
        } else if (this.focusedView === this.getFurnitureController().getView() || this.focusedView === this.getPlanController().getView()
            || this.focusedView === this.getHomeController3D().getView()) {
            this.getFurnitureController().modifySelectedFurniture();
        }
    }

    /**
     * Imports a language library chosen by the user, or the given one.
     * @java importLanguageLibrary()
     * @java importLanguageLibrary(java.lang.String)
     */
    public importLanguageLibrary(languageLibraryName?: string): void {
        if (languageLibraryName === undefined) {
            this.getView().invokeLater((): void => {
                const name: string | null = this.getView().showImportLanguageLibraryDialog();
                if (name != null) {
                    this.importLanguageLibrary(name);
                }
            });
        } else {
            try {
                if (!this.preferences.languageLibraryExists(languageLibraryName) || this.getView().confirmReplaceLanguageLibrary(languageLibraryName)) {
                    this.preferences.addLanguageLibrary(languageLibraryName);
                }
            } catch (ex) {
                if (!(ex instanceof RecorderException)) {
                    throw ex;
                }
                this.getView().showError(this.preferences.getLocalizedString(HomeController, "importLanguageLibraryError", languageLibraryName));
            }
        }
    }

    /**
     * Imports furniture to the catalog or home depending on the focused view.
     */
    public importFurniture(): void {
        this.getPlanController().setMode(PlanController.Mode.SELECTION_$LI$());
        if (this.focusedView === this.getFurnitureCatalogController().getView()) {
            this.getFurnitureCatalogController().importFurniture();
        } else {
            this.getFurnitureController().importFurniture();
        }
    }

    /**
     * Imports a furniture library chosen by the user, or the given one.
     * @java importFurnitureLibrary()
     * @java importFurnitureLibrary(java.lang.String)
     */
    public importFurnitureLibrary(furnitureLibraryName?: string): void {
        if (furnitureLibraryName === undefined) {
            this.getView().invokeLater((): void => {
                const name: string | null = this.getView().showImportFurnitureLibraryDialog();
                if (name != null) {
                    this.importFurnitureLibrary(name);
                }
            });
        } else {
            try {
                if (!this.preferences.furnitureLibraryExists(furnitureLibraryName) || this.getView().confirmReplaceFurnitureLibrary(furnitureLibraryName)) {
                    this.preferences.addFurnitureLibrary(furnitureLibraryName);
                    this.getView().showMessage(this.preferences.getLocalizedString(HomeController, "importedFurnitureLibraryMessage",
                        this.contentManager != null ? this.contentManager.getPresentationName(furnitureLibraryName, ContentManager.ContentType.FURNITURE_LIBRARY) : furnitureLibraryName));
                }
            } catch (ex) {
                if (!(ex instanceof RecorderException)) {
                    throw ex;
                }
                this.getView().showError(this.preferences.getLocalizedString(HomeController, "importFurnitureLibraryError", furnitureLibraryName));
            }
        }
    }

    /**
     * Imports a texture with the help of the texture import wizard.
     */
    public importTexture(): void {
        new ImportedTextureWizardController(this.preferences, this.viewFactory, this.contentManager).displayView(this.getView());
    }

    /**
     * Imports a textures library chosen by the user, or the given one.
     * @java importTexturesLibrary()
     * @java importTexturesLibrary(java.lang.String)
     */
    public importTexturesLibrary(texturesLibraryName?: string): void {
        if (texturesLibraryName === undefined) {
            this.getView().invokeLater((): void => {
                const name: string | null = this.getView().showImportTexturesLibraryDialog();
                if (name != null) {
                    this.importTexturesLibrary(name);
                }
            });
        } else {
            try {
                if (!this.preferences.texturesLibraryExists(texturesLibraryName) || this.getView().confirmReplaceTexturesLibrary(texturesLibraryName)) {
                    this.preferences.addTexturesLibrary(texturesLibraryName);
                    this.getView().showMessage(this.preferences.getLocalizedString(HomeController, "importedTexturesLibraryMessage",
                        this.contentManager != null ? this.contentManager.getPresentationName(texturesLibraryName, ContentManager.ContentType.TEXTURES_LIBRARY) : texturesLibraryName));
                }
            } catch (ex) {
                if (!(ex instanceof RecorderException)) {
                    throw ex;
                }
                this.getView().showError(this.preferences.getLocalizedString(HomeController, "importTexturesLibraryError", texturesLibraryName));
            }
        }
    }

    /**
     * Undoes last operation.
     */
    public undo(): void {
        this.undoManager.undo();
        const view: HomeView = this.getView();
        const moreUndo: boolean = this.undoManager.canUndo();
        view.setEnabled(HomeView.ActionType.UNDO, moreUndo);
        view.setEnabled(HomeView.ActionType.REDO, true);
        if (moreUndo) {
            view.setUndoRedoName(this.undoManager.getUndoPresentationName(), this.undoManager.getRedoPresentationName());
        } else {
            view.setUndoRedoName(null, this.undoManager.getRedoPresentationName());
        }
        this.saveUndoLevel--;
        this.home.setModified(this.saveUndoLevel !== 0 || this.notUndoableModifications);
    }

    /**
     * Redoes last undone operation.
     */
    public redo(): void {
        this.undoManager.redo();
        const view: HomeView = this.getView();
        const moreRedo: boolean = this.undoManager.canRedo();
        view.setEnabled(HomeView.ActionType.UNDO, true);
        view.setEnabled(HomeView.ActionType.REDO, moreRedo);
        if (moreRedo) {
            view.setUndoRedoName(this.undoManager.getUndoPresentationName(), this.undoManager.getRedoPresentationName());
        } else {
            view.setUndoRedoName(this.undoManager.getUndoPresentationName(), null);
        }
        this.saveUndoLevel++;
        this.home.setModified(this.saveUndoLevel !== 0 || this.notUndoableModifications);
    }

    /**
     * Deletes the selection and stores it in the clipboard.
     */
    public cut(items: Array<Selectable>): void {
        const undoSupport: javax.swing.undo.UndoableEditSupport = this.getUndoableEditSupport();
        undoSupport.beginUpdate();
        this.getPlanController().deleteItems(items);
        undoSupport.postEdit(new LocalizedUndoableEdit(this.preferences, HomeController, "undoCutName"));
        undoSupport.endUpdate();
    }

    /**
     * Adds items to home and selects them. They are shifted by 20 when they overlap the selection.
     */
    public paste(items: Array<Selectable>): void {
        const selectedItems: Array<Selectable> = this.home.getSelectedItems();
        let pastedItemsDelta: number = 0;
        if (items.length === selectedItems.length) {
            pastedItemsDelta = 20;
            for (const pastedItem of items) {
                const pastedItemPoints: number[][] = pastedItem.getPoints();
                let pastedItemOverlapSelectedItem: boolean = false;
                for (const selectedItem of selectedItems) {
                    if (Arrays.deepEquals(pastedItemPoints, selectedItem.getPoints())) {
                        pastedItemOverlapSelectedItem = true;
                        break;
                    }
                }
                if (!pastedItemOverlapSelectedItem) {
                    pastedItemsDelta = 0;
                    break;
                }
            }
        }
        this.addPastedItems(items, null, pastedItemsDelta, pastedItemsDelta, null, "undoPasteName");
    }

    /**
     * Adds items to home and moves them of (dx, dy) delta vector.
     * @java drop(java.util.List,float,float)
     */
    public drop(items: Array<Selectable>, dx: number, dy: number): void;
    /**
     * Adds items to home, to the furniture list or to the plan according to the destination view, and moves them of (dx, dy) delta vector.
     * @java drop(java.util.List,com.eteks.sweethome3d.viewcontroller.View,float,float)
     */
    public drop(items: Array<Selectable>, destinationView: View | null, dx: number, dy: number): void;
    /**
     * Adds items to home, moves them of (dx, dy, dz) delta vector, and selects <code>level</code> when it differs from the selected one.
     * @java drop(java.util.List,com.eteks.sweethome3d.viewcontroller.View,com.eteks.sweethome3d.model.Level,float,float,java.lang.Float)
     */
    public drop(items: Array<Selectable>, destinationView: View | null, level: Level | null, dx: number, dy: number, dz: number | null): void;
    /**
     * Adds furniture to the furniture list, before <code>beforeItem</code>.
     * @java drop(java.util.List,com.eteks.sweethome3d.viewcontroller.View,com.eteks.sweethome3d.model.Selectable)
     */
    public drop(items: Array<Selectable>, destinationView: View | null, beforeItem: Selectable | null): void;
    public drop(items: Array<Selectable>, second: View | number | null, third?: Level | Selectable | number | null, fourth?: number, fifth?: number, sixth?: number | null): void {
        if (typeof second === "number") {
            this.drop(items, null, second, <number>third);
        } else if (arguments.length === 6) {
            this.dropAtLevel(items, second, <Level | null>third, <number>fourth, <number>fifth, <number | null>sixth);
        } else if (arguments.length === 4) {
            this.addPastedItems(items, second, <number>third, <number>fourth, null, "undoDropName");
        } else {
            this.addPastedItems(items, second, 0, 0, <Selectable | null>third, "undoDropName");
        }
    }

    /**
     * Adds items to home, moves them of (dx, dy, dz) delta vector, and posts a drop operation to undo support, at the given level.
     */
    private dropAtLevel(items: Array<Selectable>, destinationView: View | null, level: Level | null, dx: number, dy: number, dz: number | null): void {
        // Java's Float parameter holds a float; dx and dy are rounded by drop, whose float parameters they reach unchanged
        dz = dz == null ? null : Math.fround(dz);
        const oldSelectedLevel: Level | null = this.home.getSelectedLevel();
        if (level !== oldSelectedLevel || dz != null && items.length === 1 && items[0] instanceof HomePieceOfFurniture && this.getApplicationPreferences().isMagnetismEnabled()) {
            const undoSupport: javax.swing.undo.UndoableEditSupport = this.getUndoableEditSupport();
            undoSupport.beginUpdate();
            if (items.length === 0) {
                throw new IndexOutOfBoundsException("Index 0 out of bounds for length 0");
            }
            const first: unknown = items[0];
            if (first != null && !(first instanceof HomePieceOfFurniture)) {
                throw ClassCastException.cannotCast((first.constructor as unknown as { __class: string }).__class, "com.eteks.sweethome3d.model.HomePieceOfFurniture");
            }
            const piece: HomePieceOfFurniture | null = <HomePieceOfFurniture | null>first;
            if (dz == null) {
                throw new TypeError('Cannot invoke "java.lang.Float.floatValue()" because "dz" is null');
            }
            if (piece == null) {
                throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.HomePieceOfFurniture.setElevation(float)" because "piece" is null');
            }
            piece.setElevation(Math.max(0, dz));
            if (level !== oldSelectedLevel) {
                const selectedItems: Selectable[] = this.home.getSelectedItems().slice(0);
                const allLevelsSelection: boolean = this.home.isAllLevelsSelection();
                this.home.setSelectedLevel(level);
                undoSupport.postEdit(new HomeController.LevelModificationUndoableEdit(this.home, this.preferences, oldSelectedLevel, level, selectedItems, allLevelsSelection));
            }
            this.drop(items, destinationView, dx, dy);
            undoSupport.postEdit(new LocalizedUndoableEdit(this.preferences, HomeController, "undoDropName"));
            undoSupport.endUpdate();
        } else {
            this.drop(items, destinationView, dx, dy);
        }
    }

    /**
     * Returns the preferences of the application, which Java's drop at a level reads from the application itself.
     */
    private getApplicationPreferences(): UserPreferences {
        if (this.application == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.HomeApplication.getUserPreferences()" because "this.application" is null');
        }
        return this.application.getUserPreferences();
    }

    /**
     * Adds items to home.
     * @param {? extends com.eteks.sweethome3d.model.Selectable[]} items
     * @param {Object} destinationView
     * @param {number} dx
     * @param {number} dy
     * @param {Object} beforeItem
     * @param {string} presentationNameKey
     * @private
     */
    private addPastedItems(items: Array<Selectable>, destinationView: View | null, dx: number, dy: number, beforeItem: Selectable | null, presentationNameKey: string): void {
        dx = Math.fround(dx);
        dy = Math.fround(dy);
        if (items.length > 1 || (items.length === 1 && !(items[0] instanceof Compass))){
            // The compass is not pasted nor dropped with other items (Java: items.removeAll(the compass items of the copy of items))
            items = items.filter((item: Selectable): boolean => !(item instanceof Compass));
            this.getPlanController().setMode(PlanController.Mode.SELECTION_$LI$());
            const undoSupport: javax.swing.undo.UndoableEditSupport = this.getUndoableEditSupport();
            undoSupport.beginUpdate();
            if (destinationView != null && destinationView === this.getFurnitureController().getView()){
                const droppedFurniture: Array<HomePieceOfFurniture> = Home.getFurnitureSubList(items);
                let beforePiece: HomePieceOfFurniture | null = null;
                if (beforeItem != null){
                    if (!(beforeItem instanceof HomePieceOfFurniture)){
                        throw ClassCastException.cannotCast((beforeItem.constructor as unknown as { __class: string }).__class, "com.eteks.sweethome3d.model.HomePieceOfFurniture");
                    }
                    beforePiece = beforeItem;
                }
                this.getFurnitureController().addFurniture(droppedFurniture, beforePiece);
            } else {
                this.getPlanController().addItems(items);
            }
            const addedFurniture: Array<HomePieceOfFurniture> = Home.getFurnitureSubList(items);
            this.adjustFurnitureSizeAndElevation(addedFurniture, dx === 0 && dy === 0 && destinationView == null);
            this.getPlanController().moveItems(items, dx, dy);
            if (destinationView === this.getPlanController().getView() || destinationView === this.getHomeController3D().getView()){
                if (this.preferences.isMagnetismEnabled() && items.length === 1 && addedFurniture.length === 1){
                    this.getPlanController().adjustMagnetizedPieceOfFurniture(<HomePieceOfFurniture>items[0], dx, dy);
                }
            }
            undoSupport.postEdit(new LocalizedUndoableEdit(this.preferences, HomeController, presentationNameKey));
            undoSupport.endUpdate();
        }
    }

    /**
     * Adjusts furniture size and elevation if magnetism is enabled.
     * This method should be called after the given furniture is added to the plan,
     * to ensure its size in plan is adjusted too.
     * @param {HomePieceOfFurniture[]} furniture
     * @param {boolean} keepDoorAndWindowDepth
     * @private
     */
    private adjustFurnitureSizeAndElevation(furniture: Array<HomePieceOfFurniture>, keepDoorAndWindowDepth: boolean): void {
        if (this.preferences.isMagnetismEnabled()){
            for (const piece of furniture) {
                if (!(piece instanceof HomeFurnitureGroup) && piece.isResizable()){
                    piece.setWidth(this.preferences.getLengthUnit().getMagnetizedLength(piece.getWidth(), 0.1));
                    if (!(piece instanceof HomeDoorOrWindow) || !keepDoorAndWindowDepth){
                        piece.setDepth(this.preferences.getLengthUnit().getMagnetizedLength(piece.getDepth(), 0.1));
                    }
                    piece.setHeight(this.preferences.getLengthUnit().getMagnetizedLength(piece.getHeight(), 0.1));
                }
                piece.setElevation(this.preferences.getLengthUnit().getMagnetizedLength(piece.getElevation(), 0.1));
            }
        }
    }

    /**
     * Adds imported furniture to home and moves it of (dx, dy) delta vector.
     */
    public dropFiles(importableModels: Array<string>, dx: number, dy: number): void {
        dx = Math.fround(dx);
        dy = Math.fround(dy);
        this.getPlanController().setMode(PlanController.Mode.SELECTION_$LI$());
        const importedFurniture: Array<HomePieceOfFurniture> = [];
        const addedFurnitureListener: CollectionListener<HomePieceOfFurniture> = (ev: CollectionEvent<HomePieceOfFurniture>): void => {
            importedFurniture.push(ev.getItem());
        };
        this.home.addFurnitureListener(addedFurnitureListener);
        const undoSupport: javax.swing.undo.UndoableEditSupport = this.getUndoableEditSupport();
        undoSupport.beginUpdate();
        for (const model of importableModels) {
            this.getFurnitureController().importFurniture(model);
        }
        this.home.removeFurnitureListener(addedFurnitureListener);
        if (importedFurniture.length > 0) {
            this.getPlanController().moveItems(importedFurniture, dx, dy);
            this.home.setSelectedItems(importedFurniture);
            undoSupport.postEdit(new HomeController.DroppingEndUndoableEdit(this.home, this.preferences, importedFurniture.slice(0)));
        }
        undoSupport.endUpdate();
    }

    /**
     * Adds the furniture of the clipboard to the group selected in home.
     */
    public pasteToGroup(): void {
        const undoSupport: javax.swing.undo.UndoableEditSupport = this.getUndoableEditSupport();
        undoSupport.beginUpdate();
        const clipboardItems: Array<Selectable> | null = this.getView().getClipboardItems();
        if (clipboardItems == null) {
            throw new TypeError('Cannot invoke "java.util.List.iterator()" because "items" is null');
        }
        const addedFurniture: Array<HomePieceOfFurniture> = Home.getFurnitureSubList(clipboardItems);
        this.getFurnitureController().addFurnitureToGroup(addedFurniture, this.getFirstSelectedGroup());
        this.adjustFurnitureSizeAndElevation(addedFurniture, true);
        undoSupport.postEdit(new LocalizedUndoableEdit(this.preferences, HomeController, "undoPasteToGroupName"));
        undoSupport.endUpdate();
    }

    /**
     * Paste the style of the item in clipboard on selected items compatible with it.
     */
    public pasteStyle() {
        const undoSupport: javax.swing.undo.UndoableEditSupport = this.getUndoableEditSupport();
        undoSupport.beginUpdate();
        const clipboardItems: Array<Selectable> | null = this.getView().getClipboardItems();
        if (clipboardItems == null){
            throw new TypeError('Cannot invoke "java.util.List.get(int)" because the return value of "com.eteks.sweethome3d.viewcontroller.HomeView.getClipboardItems()" is null');
        }
        if (clipboardItems.length === 0){
            throw new IndexOutOfBoundsException("Index 0 out of bounds for length 0");
        }
        const clipboardItem: Selectable = clipboardItems[0];
        const selectedItems: Array<Selectable> = this.home.getSelectedItems();
        if (clipboardItem instanceof HomePieceOfFurniture){
            const clipboardPiece: HomePieceOfFurniture = clipboardItem;
            const furnitureController: HomeFurnitureController = new HomeFurnitureController(this.home, this.preferences, this.viewFactory, this.contentManager, undoSupport);
            const materials: HomeMaterial[] | null = clipboardPiece.getModelMaterials();
            if (materials != null){
                furnitureController.getModelMaterialsController().setMaterials(clipboardPiece.getModelMaterials());
                furnitureController.setPaint(HomeFurnitureController.FurniturePaint.MODEL_MATERIALS);
            } else if (clipboardPiece.getTexture() != null){
                furnitureController.getTextureController().setTexture(clipboardPiece.getTexture());
                furnitureController.setPaint(HomeFurnitureController.FurniturePaint.TEXTURED);
            } else if (clipboardPiece.getColor() != null){
                furnitureController.setColor(clipboardPiece.getColor());
                furnitureController.setPaint(HomeFurnitureController.FurniturePaint.COLORED);
            } else {
                furnitureController.setPaint(HomeFurnitureController.FurniturePaint.DEFAULT);
            }
            const shininess: number | null = clipboardPiece.getShininess();
            furnitureController.setShininess(shininess == null ? HomeFurnitureController.FurnitureShininess.DEFAULT : (shininess === 0 ? HomeFurnitureController.FurnitureShininess.MATT : HomeFurnitureController.FurnitureShininess.SHINY));
            furnitureController.modifyFurniture();
        } else if (clipboardItem instanceof Wall){
            const clipboardWall: Wall = clipboardItem;
            const wallController: WallController = new WallController(this.home, this.preferences, this.viewFactory, this.contentManager, undoSupport);
            if (clipboardWall.getLeftSideColor() != null){
                wallController.setLeftSideColor(clipboardWall.getLeftSideColor());
                wallController.setLeftSidePaint(WallController.WallPaint.COLORED);
            } else if (clipboardWall.getLeftSideTexture() != null){
                wallController.getLeftSideTextureController().setTexture(clipboardWall.getLeftSideTexture());
                wallController.setLeftSidePaint(WallController.WallPaint.TEXTURED);
            } else {
                wallController.setLeftSidePaint(WallController.WallPaint.DEFAULT);
            }
            wallController.setLeftSideShininess(clipboardWall.getLeftSideShininess());
            wallController.getLeftSideBaseboardController().setBaseboard(clipboardWall.getLeftSideBaseboard());
            if (clipboardWall.getRightSideColor() != null){
                wallController.setRightSideColor(clipboardWall.getRightSideColor());
                wallController.setRightSidePaint(WallController.WallPaint.COLORED);
            } else if (clipboardWall.getRightSideTexture() != null){
                wallController.getRightSideTextureController().setTexture(clipboardWall.getRightSideTexture());
                wallController.setRightSidePaint(WallController.WallPaint.TEXTURED);
            } else {
                wallController.setRightSidePaint(WallController.WallPaint.DEFAULT);
            }
            wallController.setRightSideShininess(clipboardWall.getRightSideShininess());
            wallController.getRightSideBaseboardController().setBaseboard(clipboardWall.getRightSideBaseboard());
            wallController.setPattern(clipboardWall.getPattern());
            wallController.setTopColor(clipboardWall.getTopColor());
            wallController.setTopPaint(clipboardWall.getTopColor() != null ? WallController.WallPaint.COLORED : WallController.WallPaint.DEFAULT);
            wallController.modifyWalls();
        } else if (clipboardItem instanceof Room){
            const clipboardRoom: Room = clipboardItem;
            const roomController: RoomController = new RoomController(this.home, this.preferences, this.viewFactory, this.contentManager, undoSupport);
            if (clipboardRoom.getFloorColor() != null){
                roomController.setFloorColor(clipboardRoom.getFloorColor());
                roomController.setFloorPaint(RoomController.RoomPaint.COLORED);
            } else if (clipboardRoom.getFloorTexture() != null){
                roomController.getFloorTextureController().setTexture(clipboardRoom.getFloorTexture());
                roomController.setFloorPaint(RoomController.RoomPaint.TEXTURED);
            } else {
                roomController.setFloorPaint(RoomController.RoomPaint.DEFAULT);
            }
            roomController.setFloorShininess(clipboardRoom.getFloorShininess());
            if (clipboardRoom.getCeilingColor() != null){
                roomController.setCeilingColor(clipboardRoom.getCeilingColor());
                roomController.setCeilingPaint(RoomController.RoomPaint.COLORED);
            } else if (clipboardRoom.getCeilingTexture() != null){
                roomController.getCeilingTextureController().setTexture(clipboardRoom.getCeilingTexture());
                roomController.setCeilingPaint(RoomController.RoomPaint.TEXTURED);
            } else {
                roomController.setCeilingPaint(RoomController.RoomPaint.DEFAULT);
            }
            roomController.setCeilingShininess(clipboardRoom.getCeilingShininess());
            roomController.modifyRooms();
        } else if (clipboardItem instanceof Polyline){
            const clipboardPolyline: Polyline = clipboardItem;
            const polylineController: PolylineController = new PolylineController(this.home, this.preferences, this.viewFactory, this.contentManager, undoSupport);
            polylineController.setThickness(clipboardPolyline.getThickness());
            polylineController.setJoinStyle(clipboardPolyline.getJoinStyle());
            polylineController.setCapStyle(clipboardPolyline.getCapStyle());
            polylineController.setStartArrowStyle(clipboardPolyline.getStartArrowStyle());
            polylineController.setEndArrowStyle(clipboardPolyline.getEndArrowStyle());
            polylineController.setDashStyle(clipboardPolyline.getDashStyle());
            polylineController.setDashPattern(clipboardPolyline.getDashPattern());
            polylineController.setDashOffset(clipboardPolyline.getDashOffset());
            polylineController.setColor(clipboardPolyline.getColor());
            polylineController.modifyPolylines();
        } else if (clipboardItem instanceof Label){
            const clipboardLabel: Label = clipboardItem;
            const labelController: LabelController = new LabelController(this.home, this.preferences, this.viewFactory, undoSupport);
            labelController.setColor(clipboardLabel.getColor());
            const labelStyle: TextStyle | null = clipboardLabel.getStyle();
            if (labelStyle != null){
                labelController.setAlignment(labelStyle.getAlignment());
                labelController.setFontName(labelStyle.getFontName());
                labelController.setFontSize(labelStyle.getFontSize());
            } else {
                labelController.setAlignment(null);
                labelController.setFontName(null);
                labelController.setFontSize(this.preferences.getDefaultTextStyle(Label).getFontSize());
            }
            labelController.modifyLabels();
        }
        undoSupport.postEdit(new HomeController.PastingStyleEndUndoableEdit(this.home, this.preferences, selectedItems.slice(0)));
        undoSupport.endUpdate();
    }

    /**
     * Returns the transfer data matching the requested types, of the transferable views of the child controllers.
     */
    public createTransferData(observer: TransferableView.TransferObserver, ...dataTypes: TransferableView.DataType[]): void {
        const data: Array<unknown> = [];
        for (const dataType of dataTypes) {
            if (this.childControllers == null) {
                this.childControllers = [this.getFurnitureCatalogController(), this.getFurnitureController(), this.getPlanController(), this.getHomeController3D()];
            }
            for (const childController of this.childControllers) {
                const childView: View | null = childController.getView();
                if (HomeController.isTransferableView(childView)) {
                    data.push(childView.createTransferData(dataType));
                }
            }
        }
        observer.dataReady(data);
    }

    /**
     * Returns <code>true</code> if the class of <code>view</code> lists the interface TransferableView, as Java's <code>view instanceof TransferableView</code> does.
     */
    private static isTransferableView(view: View | null): view is View & TransferableView {
        if (view == null) {
            return false;
        }
        const type = view.constructor as HomeObject.JavaClass;
        return type.__interfaces != null && type.__interfaces.indexOf("com.eteks.sweethome3d.viewcontroller.TransferableView") >= 0;
    }

    /**
     * Deletes the selection in the focused component.
     */
    public delete() {
        if (this.focusedView === this.getFurnitureCatalogController().getView()){
            if (this.getView().confirmDeleteCatalogSelection()){
                this.getFurnitureCatalogController().deleteSelection();
            }
        } else if (this.focusedView === this.getFurnitureController().getView()){
            this.getFurnitureController().deleteSelection();
        } else if (this.focusedView === this.getPlanController().getView() || this.focusedView === this.getHomeController3D().getView() && this.preferences.isEditingIn3DViewEnabled()){
            this.getPlanController().deleteSelection();
        }
    }

    /**
     * Updates actions when focused view changed.
     * @param {Object} focusedView
     */
    public focusedViewChanged(focusedView: View) {
        this.focusedView = focusedView;
        this.enableActionsBoundToSelection();
        this.enablePasteAction();
        this.enablePasteToGroupAction();
        this.enablePasteStyleAction();
        this.enableSelectAllAction();
    }

    /**
     * Selects everything in the focused component.
     */
    public selectAll() {
        if (this.focusedView === this.getFurnitureController().getView()){
            this.getFurnitureController().selectAll();
        } else if (this.focusedView === this.getPlanController().getView() || this.focusedView === this.getHomeController3D().getView()){
            this.getPlanController().selectAll();
        }
    }

    /**
     * Creates a new home and adds it to application home list.
     */
    public newHome(): void {
        if (this.application == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.HomeApplication.addHome(com.eteks.sweethome3d.model.Home)" because "this.application" is null');
        }
        this.application.addHome(this.application.createHome());
    }

    /*
     * The JS edition replaces the main I/O methods of HomeController with empty bodies, which the application's controller overrides
     * (SweetHome3DJSweetAdapter.java:690-717; the page's controllers: SweetHome3DJSApplication.js).
     */
    public newHomeFromExample(): void {
    }

    public open(): void {
    }

    public close(): void {
    }

    public save(): void {
    }

    public saveAs(): void {
    }

    public saveAndCompress(): void {
    }

    public saveAsAndCompress(): void {
    }

    public exportToCSV(): void {
    }

    public exportToSVG(): void {
    }

    public exportToOBJ(): void {
    }

    public createPhotos(): void {
    }

    public createPhoto(): void {
    }

    public createVideo(): void {
    }

    public setupPage(): void {
    }

    public previewPrint(): void {
    }

    public print(): void {
    }

    public printToPDF(): void {
    }

    public help(): void {
    }

    /**
     * Updates user preferences <code>recentHomes</code> and writes preferences. The recorder's exists() is erased in the JS edition
     * (SweetHome3DJSweetAdapter.java:157): no home exists, so every recent home is dropped.
     */
    private updateUserPreferencesRecentHomes(recentHomes: Array<string>): void {
        if (this.application != null) {
            recentHomes.splice(0, recentHomes.length);
            this.preferences.setRecentHomes(recentHomes);
        }
    }

    /**
     * Returns a list of displayable recent homes: none, as the recorder's exists() is erased in the JS edition.
     */
    public getRecentHomes(): Array<string> {
        if (this.application != null) {
            this.getView().setEnabled(HomeView.ActionType.DELETE_RECENT_HOMES, false);
        }
        return [];
    }

    /**
     * Returns the version of the application for display purpose, with the deployment information of the JS edition
     * (SweetHome3DJSweetAdapter.java:555-558).
     */
    public getVersion(): string {
        if (this.application != null) {
            return this.application.getVersion() + " JS";
        }
        return "";
    }

    /**
     * Deletes the list of recent homes in user preferences.
     */
    public deleteRecentHomes(): void {
        this.updateUserPreferencesRecentHomes([]);
        this.getView().setEnabled(HomeView.ActionType.DELETE_RECENT_HOMES, false);
    }

    /**
     * Quits the application, once the user confirms it when a home is modified.
     */
    public exit(): void {
        if (this.application == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.HomeApplication.getHomes()" because "this.application" is null');
        }
        const application: HomeApplication = this.application;
        for (const home of application.getHomes()) {
            if (home == null) {
                throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.Home.isModified()" because "home" is null');
            }
            if (home.isModified() || home.isRecovered() || home.isRepaired()) {
                if (this.getView().confirmExit()) {
                    break;
                } else {
                    return;
                }
            }
        }
        for (const home of application.getHomes()) {
            if (home == null) {
                throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.Home.setRecovered(boolean)" because "home" is null');
            }
            home.setRecovered(false);
            application.deleteHome(home);
        }
    }

    /**
     * Edits preferences.
     */
    public editPreferences(): void {
        new UserPreferencesController(this.preferences, this.viewFactory, this.contentManager, this).displayView(this.getView());
    }

    /**
     * Enables magnetism feature of user preferences.
     */
    public enableMagnetism(): void {
        this.preferences.setMagnetismEnabled(true);
    }

    /**
     * Disables magnetism feature of user preferences.
     */
    public disableMagnetism(): void {
        this.preferences.setMagnetismEnabled(false);
    }

    /**
     * Changes the mode of the plan, and shows the action tip of the creation modes once.
     */
    public setMode(mode: PlanController.Mode): void {
        if (this.getPlanController().getMode() !== mode) {
            let actionKey: string | null;
            if (mode === PlanController.Mode.WALL_CREATION_$LI$()) {
                actionKey = HomeView.ActionType[HomeView.ActionType.CREATE_WALLS];
            } else if (mode === PlanController.Mode.ROOM_CREATION_$LI$()) {
                actionKey = HomeView.ActionType[HomeView.ActionType.CREATE_ROOMS];
            } else if (mode === PlanController.Mode.POLYLINE_CREATION_$LI$()) {
                actionKey = HomeView.ActionType[HomeView.ActionType.CREATE_POLYLINES];
            } else if (mode === PlanController.Mode.DIMENSION_LINE_CREATION_$LI$()) {
                actionKey = HomeView.ActionType[HomeView.ActionType.CREATE_DIMENSION_LINES];
            } else if (mode === PlanController.Mode.LABEL_CREATION_$LI$()) {
                actionKey = HomeView.ActionType[HomeView.ActionType.CREATE_LABELS];
            } else {
                actionKey = null;
            }
            if (actionKey != null && !this.preferences.isActionTipIgnored(actionKey)) {
                const tipKey: string = actionKey;
                this.getView().invokeLater((): void => {
                    if (this.getView().showActionTipMessage(tipKey)) {
                        this.preferences.setActionTipIgnored(tipKey);
                    }
                });
            }
            this.getPlanController().setMode(mode);
        }
    }

    /**
     * Imports a background image with the help of the background image wizard.
     */
    public importBackgroundImage(): void {
        new BackgroundImageWizardController(this.home, this.preferences, this.viewFactory, this.contentManager, this.getUndoableEditSupport()).displayView(this.getView());
    }

    /**
     * Modifies the background image with the help of the background image wizard.
     */
    public modifyBackgroundImage(): void {
        this.importBackgroundImage();
    }

    /**
     * Hides the background image of the selected level or of the home.
     */
    public hideBackgroundImage(): void {
        this.toggleBackgroundImageVisibility("undoHideBackgroundImageName");
    }

    /**
     * Shows the background image of the selected level or of the home.
     */
    public showBackgroundImage(): void {
        this.toggleBackgroundImageVisibility("undoShowBackgroundImageName");
    }

    private toggleBackgroundImageVisibility(presentationName: string): void {
        const selectedLevel: Level | null = this.home.getSelectedLevel();
        HomeController.doToggleBackgroundImageVisibility(this.home);
        this.getUndoableEditSupport().postEdit(new HomeController.BackgroundImageVisibilityTogglingUndoableEdit(this.home, this.preferences, presentationName, selectedLevel));
    }

    /** Package-private in Java: the undoable edits of the background image call it. */
    static doToggleBackgroundImageVisibility(home: Home): void {
        const selectedLevel: Level | null = home.getSelectedLevel();
        const oldImage: BackgroundImage | null = selectedLevel != null ? selectedLevel.getBackgroundImage() : home.getBackgroundImage();
        if (oldImage == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.BackgroundImage.getImage()" because "backgroundImage" is null');
        }
        const backgroundImage: BackgroundImage = new BackgroundImage(oldImage.getImage(), oldImage.getScaleDistance(),
            oldImage.getScaleDistanceXStart(), oldImage.getScaleDistanceYStart(), oldImage.getScaleDistanceXEnd(), oldImage.getScaleDistanceYEnd(),
            oldImage.getXOrigin(), oldImage.getYOrigin(), !oldImage.isVisible());
        if (selectedLevel != null) {
            selectedLevel.setBackgroundImage(backgroundImage);
        } else {
            home.setBackgroundImage(backgroundImage);
        }
    }

    /**
     * Deletes the background image of the selected level or of the home.
     */
    public deleteBackgroundImage(): void {
        const selectedLevel: Level | null = this.home.getSelectedLevel();
        let oldImage: BackgroundImage | null;
        if (selectedLevel != null) {
            oldImage = selectedLevel.getBackgroundImage();
            selectedLevel.setBackgroundImage(null);
        } else {
            oldImage = this.home.getBackgroundImage();
            this.home.setBackgroundImage(null);
        }
        this.getUndoableEditSupport().postEdit(new HomeController.BackgroundImageDeletionUndoableEdit(this.home, this.preferences, selectedLevel, oldImage));
    }

    /**
     * Zooms out in plan.
     */
    public zoomOut(): void {
        const planController: PlanController = this.getPlanController();
        const newScale: number = Math.fround(planController.getScale() / 1.5);
        planController.setScale(newScale);
        planController.getView().makeSelectionVisible();
    }

    /**
     * Zooms in in plan.
     */
    public zoomIn(): void {
        const planController: PlanController = this.getPlanController();
        const newScale: number = Math.fround(planController.getScale() * 1.5);
        planController.setScale(newScale);
        planController.getView().makeSelectionVisible();
    }

    /**
     * Prompts a name for the current camera and stores it in home. The name proposed is the date of the day in the language of the user
     * (SweetHome3DJSweetAdapter.java:546).
     */
    public storeCamera(): void {
        const now: string = new Date().toLocaleDateString(this.preferences.getLanguage().replace("_", "-"));
        const name: string | null = this.getView().showStoreCameraDialog(now);
        if (name != null) {
            this.getHomeController3D().storeCamera(name);
        }
    }

    /**
     * Prompts stored cameras in home to be deleted and deletes the ones selected by the user.
     */
    public deleteCameras(): void {
        const deletedCameras: Array<Camera> | null = this.getView().showDeletedCamerasDialog();
        if (deletedCameras != null) {
            this.getHomeController3D().deleteCameras(deletedCameras);
        }
    }

    /**
     * Detaches the given <code>view</code> from home view.
     */
    public detachView(view: View | null): void {
        if (view != null) {
            this.getView().detachView(view);
            this.notUndoableModifications = true;
            this.home.setModified(true);
        }
    }

    /**
     * Attaches the given <code>view</code> to home view.
     */
    public attachView(view: View | null): void {
        if (view != null) {
            this.getView().attachView(view);
            this.notUndoableModifications = true;
            this.home.setModified(true);
        }
    }

    /**
     * Displays about dialog.
     */
    public about(): void {
        this.getView().showAboutDialog();
    }

    /**
     * Controls the change of value of a visual property in home.
     * @deprecated {@link #setVisualProperty(String, Object) setVisualProperty} should be replaced by a call to
     * {@link #setHomeProperty(String, String)} to ensure the property can be easily saved and read.
     */
    public setVisualProperty(propertyName: string, propertyValue: unknown): void {
        this.home.setVisualProperty(propertyName, propertyValue);
    }

    /**
     * Controls the change of value of a property in home.
     */
    public setHomeProperty(propertyName: string, propertyValue: string): void {
        this.home.setProperty(propertyName, propertyValue);
    }
}
namespace HomeController {
    /**
     * An undoable edit support that ignores the compound edits that are not significant.
     */
    export class SignificantEditSupport extends javax.swing.undo.UndoableEditSupport {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.HomeController.SignificantEditSupport";

        _postEdit(edit: javax.swing.undo.UndoableEdit): void {
            if (!(edit instanceof javax.swing.undo.CompoundEdit) || edit.isSignificant()) {
                super._postEdit(edit);
            }
        }
    }

    /**
     * Base class of the listeners that write the preferences when they change.
     */
    export abstract class UserPreferencesChangeListener {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.HomeController.UserPreferencesChangeListener";

        // The preferences being written, as Java's static set
        private static readonly writingPreferences: Array<UserPreferences> = [];

        public writePreferences(controller: HomeController): void {
            const writing: Array<UserPreferences> = UserPreferencesChangeListener.writingPreferences;
            if (writing.indexOf(controller.preferences) < 0) {
                writing.push(controller.preferences);
                // Write preferences later once all catalog modifications are notified
                controller.getView().invokeLater((): void => {
                    try {
                        controller.preferences.write();
                        writing.splice(writing.indexOf(controller.preferences), 1);
                    } catch (ex) {
                        if (!(ex instanceof RecorderException)) {
                            throw ex;
                        }
                        controller.getView().showError(controller.preferences.getLocalizedString(HomeController, "savePreferencesError"));
                    }
                });
            }
        }
    }

    /**
     * Writes the preferences when the furniture catalog changes.
     */
    export class FurnitureCatalogChangeListener extends UserPreferencesChangeListener {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.HomeController.FurnitureCatalogChangeListener";

        public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.model.CollectionListener"];

        private readonly homeController: HomeController;

        public constructor(homeController: HomeController) {
            super();
            this.homeController = homeController;
        }

        public collectionChanged(ev: CollectionEvent<CatalogPieceOfFurniture>): void {
            this.writePreferences(this.homeController);
        }
    }

    /**
     * Writes the preferences when the textures catalog changes.
     */
    export class TexturesCatalogChangeListener extends UserPreferencesChangeListener {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.HomeController.TexturesCatalogChangeListener";

        public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.model.CollectionListener"];

        private readonly homeController: HomeController;

        public constructor(homeController: HomeController) {
            super();
            this.homeController = homeController;
        }

        public collectionChanged(ev: CollectionEvent<CatalogTexture>): void {
            this.writePreferences(this.homeController);
        }
    }

    /**
     * Writes the preferences when one of them changes.
     */
    export class UserPreferencesPropertiesChangeListener extends UserPreferencesChangeListener {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.HomeController.UserPreferencesPropertiesChangeListener";

        private readonly homeController: HomeController;

        public constructor(homeController: HomeController) {
            super();
            this.homeController = homeController;
        }

        public propertyChange(ev: PropertyChangeEvent): void {
            this.writePreferences(this.homeController);
        }
    }

    /**
     * Updates the undo and redo names of the view when the language changes.
     */
    export class LanguageChangeListener {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.HomeController.LanguageChangeListener";

        private readonly homeController: HomeController;

        public constructor(homeController: HomeController) {
            this.homeController = homeController;
        }

        public propertyChange(ev: PropertyChangeEvent): void {
            const undoManager: javax.swing.undo.UndoManager = this.homeController.undoManager;
            this.homeController.getView().setUndoRedoName(undoManager.canUndo() ? undoManager.getUndoPresentationName() : null,
                undoManager.canRedo() ? undoManager.getRedoPresentationName() : null);
        }
    }

    /**
     * Undoable edit of the level selected by a drop.
     */
    export class LevelModificationUndoableEdit extends LocalizedUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.HomeController.LevelModificationUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        private readonly home: Home;

        private readonly oldSelectedLevel: Level | null;

        private readonly selectedLevel: Level | null;

        private readonly selectedItems: Selectable[];

        private readonly allLevelsSelection: boolean;

        public constructor(home: Home, preferences: UserPreferences, oldSelectedLevel: Level | null, selectedLevel: Level | null, selectedItems: Selectable[], allLevelsSelection: boolean) {
            super(preferences, HomeController, "undoDropName");
            this.home = home;
            this.oldSelectedLevel = oldSelectedLevel;
            this.selectedLevel = selectedLevel;
            this.selectedItems = selectedItems;
            this.allLevelsSelection = allLevelsSelection;
        }

        public undo(): void {
            super.undo();
            if (this.allLevelsSelection) {
                this.home.setAllLevelsSelection(this.allLevelsSelection);
            } else {
                this.home.setSelectedLevel(this.oldSelectedLevel);
            }
            this.home.setSelectedItems(this.selectedItems.slice(0));
        }

        public redo(): void {
            super.redo();
            this.home.setSelectedLevel(this.selectedLevel);
        }
    }

    /**
     * Undoable edit that selects the furniture imported by a drop of files when it is redone.
     */
    export class DroppingEndUndoableEdit extends LocalizedUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.HomeController.DroppingEndUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        private readonly home: Home;

        private readonly importedFurniture: HomePieceOfFurniture[];

        public constructor(home: Home, preferences: UserPreferences, importedFurniture: HomePieceOfFurniture[]) {
            super(preferences, HomeController, "undoDropName");
            this.home = home;
            this.importedFurniture = importedFurniture;
        }

        public redo(): void {
            super.redo();
            this.home.setSelectedItems(this.importedFurniture.slice(0));
        }
    }

    /**
     * Undoable edit that selects the items whose style was pasted when it is redone.
     */
    export class PastingStyleEndUndoableEdit extends LocalizedUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.HomeController.PastingStyleEndUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        private readonly home: Home;

        private readonly selectedItems: Selectable[];

        public constructor(home: Home, preferences: UserPreferences, selectedItems: Selectable[]) {
            super(preferences, HomeController, "undoPasteStyleName");
            this.home = home;
            this.selectedItems = selectedItems;
        }

        public redo(): void {
            super.redo();
            this.home.setSelectedItems(this.selectedItems.slice(0));
        }
    }

    /**
     * Undoable edit of the visibility of a background image.
     */
    export class BackgroundImageVisibilityTogglingUndoableEdit extends LocalizedUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.HomeController.BackgroundImageVisibilityTogglingUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        private readonly home: Home;

        private readonly selectedLevel: Level | null;

        public constructor(home: Home, preferences: UserPreferences, presentationName: string, selectedLevel: Level | null) {
            super(preferences, HomeController, presentationName);
            this.home = home;
            this.selectedLevel = selectedLevel;
        }

        public undo(): void {
            super.undo();
            this.home.setSelectedLevel(this.selectedLevel);
            HomeController.doToggleBackgroundImageVisibility(this.home);
        }

        public redo(): void {
            super.redo();
            this.home.setSelectedLevel(this.selectedLevel);
            HomeController.doToggleBackgroundImageVisibility(this.home);
        }
    }

    /**
     * Undoable edit of the deletion of a background image.
     */
    export class BackgroundImageDeletionUndoableEdit extends LocalizedUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.HomeController.BackgroundImageDeletionUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        private readonly home: Home;

        private readonly selectedLevel: Level | null;

        private readonly oldImage: BackgroundImage | null;

        public constructor(home: Home, preferences: UserPreferences, selectedLevel: Level | null, oldImage: BackgroundImage | null) {
            super(preferences, HomeController, "undoDeleteBackgroundImageName");
            this.home = home;
            this.oldImage = oldImage;
            this.selectedLevel = selectedLevel;
        }

        public undo(): void {
            super.undo();
            this.home.setSelectedLevel(this.selectedLevel);
            if (this.selectedLevel != null) {
                this.selectedLevel.setBackgroundImage(this.oldImage);
            } else {
                this.home.setBackgroundImage(this.oldImage);
            }
        }

        public redo(): void {
            super.redo();
            this.home.setSelectedLevel(this.selectedLevel);
            if (this.selectedLevel != null) {
                this.selectedLevel.setBackgroundImage(null);
            } else {
                this.home.setBackgroundImage(null);
            }
        }
    }
}
