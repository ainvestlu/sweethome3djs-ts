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
 * @param {Home} home the home edited by this controller and its view.
 * @param {HomeApplication} application the instance of current application.
 * @param {Object} viewFactory a factory able to create views.
 * @param {Object} contentManager the content manager of the application.
 * @class
 * @author Emmanuel Puybaret
 */
class HomeController implements Controller {
    /*private*/ home: Home;

    /*private*/ preferences: any;

    /*private*/ application: HomeApplication;

    /*private*/ viewFactory: ViewFactory;

    /*private*/ contentManager: ContentManager;

    /*private*/ undoSupport: javax.swing.undo.UndoableEditSupport;

    /*private*/ undoManager: javax.swing.undo.UndoManager;

    /*private*/ homeView: HomeView;

    /*private*/ childControllers: Array<Controller>;

    /*private*/ furnitureCatalogController: FurnitureCatalogController;

    /*private*/ furnitureController: FurnitureController;

    /*private*/ planController: PlanController;

    /*private*/ homeController3D: HomeController3D;

    static helpController: any = null;

    /*private*/ saveUndoLevel: number;

    /*private*/ notUndoableModifications: boolean;

    /*private*/ focusedView: View;

    public constructor(home?: any, application?: any, preferences?: any, viewFactory?: any, contentManager?: any) {
        if (((home != null && home instanceof <any>Home) || home === null) && ((application != null && application instanceof <any>HomeApplication) || application === null) && ((preferences != null && preferences instanceof <any>UserPreferences) || preferences === null) && ((viewFactory != null && (viewFactory.constructor != null && viewFactory.constructor["__interfaces"] != null && viewFactory.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ViewFactory") >= 0)) || viewFactory === null) && ((contentManager != null && (contentManager.constructor != null && contentManager.constructor["__interfaces"] != null && contentManager.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ContentManager") >= 0)) || contentManager === null)) {
            let __args = arguments;
            if (this.home === undefined) { this.home = null; } 
            if (this.preferences === undefined) { this.preferences = null; } 
            if (this.application === undefined) { this.application = null; } 
            if (this.viewFactory === undefined) { this.viewFactory = null; } 
            if (this.contentManager === undefined) { this.contentManager = null; } 
            if (this.undoSupport === undefined) { this.undoSupport = null; } 
            if (this.undoManager === undefined) { this.undoManager = null; } 
            if (this.homeView === undefined) { this.homeView = null; } 
            if (this.childControllers === undefined) { this.childControllers = null; } 
            if (this.furnitureCatalogController === undefined) { this.furnitureCatalogController = null; } 
            if (this.furnitureController === undefined) { this.furnitureController = null; } 
            if (this.planController === undefined) { this.planController = null; } 
            if (this.homeController3D === undefined) { this.homeController3D = null; } 
            if (this.saveUndoLevel === undefined) { this.saveUndoLevel = 0; } 
            if (this.notUndoableModifications === undefined) { this.notUndoableModifications = false; } 
            if (this.focusedView === undefined) { this.focusedView = null; } 
            this.home = home;
            this.preferences = preferences;
            this.viewFactory = viewFactory;
            this.contentManager = contentManager;
            this.application = application;
            this.undoSupport = new HomeController.HomeController$0(this);
            this.undoManager = new javax.swing.undo.UndoManager();
            this.undoSupport.addUndoableEditListener(this.undoManager);
            this.notUndoableModifications = home.isModified();
            if (home.getName() != null){
                const recentHomes: Array<string> = <any>(this.preferences.getRecentHomes().slice(0));
                /* remove */(a => { let index = a.indexOf(home.getName()); if(index>=0) { a.splice(index, 1); return true; } else { return false; }})(recentHomes);
                /* add */recentHomes.splice(0, 0, home.getName());
                this.updateUserPreferencesRecentHomes(recentHomes);
            }
        } else if (((home != null && home instanceof <any>Home) || home === null) && ((application != null && application instanceof <any>HomeApplication) || application === null) && ((preferences != null && (preferences.constructor != null && preferences.constructor["__interfaces"] != null && preferences.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ViewFactory") >= 0)) || preferences === null) && ((viewFactory != null && (viewFactory.constructor != null && viewFactory.constructor["__interfaces"] != null && viewFactory.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ContentManager") >= 0)) || viewFactory === null) && contentManager === undefined) {
            let __args = arguments;
            let viewFactory: any = __args[2];
            let contentManager: any = __args[3];
            {
                let __args = arguments;
                let preferences: any = __args[1].getUserPreferences();
                if (this.home === undefined) { this.home = null; } 
                if (this.preferences === undefined) { this.preferences = null; } 
                if (this.application === undefined) { this.application = null; } 
                if (this.viewFactory === undefined) { this.viewFactory = null; } 
                if (this.contentManager === undefined) { this.contentManager = null; } 
                if (this.undoSupport === undefined) { this.undoSupport = null; } 
                if (this.undoManager === undefined) { this.undoManager = null; } 
                if (this.homeView === undefined) { this.homeView = null; } 
                if (this.childControllers === undefined) { this.childControllers = null; } 
                if (this.furnitureCatalogController === undefined) { this.furnitureCatalogController = null; } 
                if (this.furnitureController === undefined) { this.furnitureController = null; } 
                if (this.planController === undefined) { this.planController = null; } 
                if (this.homeController3D === undefined) { this.homeController3D = null; } 
                if (this.saveUndoLevel === undefined) { this.saveUndoLevel = 0; } 
                if (this.notUndoableModifications === undefined) { this.notUndoableModifications = false; } 
                if (this.focusedView === undefined) { this.focusedView = null; } 
                this.home = home;
                this.preferences = preferences;
                this.viewFactory = viewFactory;
                this.contentManager = contentManager;
                this.application = application;
                this.undoSupport = new HomeController.HomeController$0(this);
                this.undoManager = new javax.swing.undo.UndoManager();
                this.undoSupport.addUndoableEditListener(this.undoManager);
                this.notUndoableModifications = home.isModified();
                if (home.getName() != null){
                    const recentHomes: Array<string> = <any>(this.preferences.getRecentHomes().slice(0));
                    /* remove */(a => { let index = a.indexOf(home.getName()); if(index>=0) { a.splice(index, 1); return true; } else { return false; }})(recentHomes);
                    /* add */recentHomes.splice(0, 0, home.getName());
                    this.updateUserPreferencesRecentHomes(recentHomes);
                }
            }
            if (this.home === undefined) { this.home = null; } 
            if (this.preferences === undefined) { this.preferences = null; } 
            if (this.application === undefined) { this.application = null; } 
            if (this.viewFactory === undefined) { this.viewFactory = null; } 
            if (this.contentManager === undefined) { this.contentManager = null; } 
            if (this.undoSupport === undefined) { this.undoSupport = null; } 
            if (this.undoManager === undefined) { this.undoManager = null; } 
            if (this.homeView === undefined) { this.homeView = null; } 
            if (this.childControllers === undefined) { this.childControllers = null; } 
            if (this.furnitureCatalogController === undefined) { this.furnitureCatalogController = null; } 
            if (this.furnitureController === undefined) { this.furnitureController = null; } 
            if (this.planController === undefined) { this.planController = null; } 
            if (this.homeController3D === undefined) { this.homeController3D = null; } 
            if (this.saveUndoLevel === undefined) { this.saveUndoLevel = 0; } 
            if (this.notUndoableModifications === undefined) { this.notUndoableModifications = false; } 
            if (this.focusedView === undefined) { this.focusedView = null; } 
        } else if (((home != null && home instanceof <any>Home) || home === null) && ((application != null && application instanceof <any>UserPreferences) || application === null) && ((preferences != null && (preferences.constructor != null && preferences.constructor["__interfaces"] != null && preferences.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ViewFactory") >= 0)) || preferences === null) && ((viewFactory != null && (viewFactory.constructor != null && viewFactory.constructor["__interfaces"] != null && viewFactory.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ContentManager") >= 0)) || viewFactory === null) && contentManager === undefined) {
            let __args = arguments;
            let preferences: any = __args[1];
            let viewFactory: any = __args[2];
            let contentManager: any = __args[3];
            {
                let __args = arguments;
                let application: any = null;
                if (this.home === undefined) { this.home = null; } 
                if (this.preferences === undefined) { this.preferences = null; } 
                if (this.application === undefined) { this.application = null; } 
                if (this.viewFactory === undefined) { this.viewFactory = null; } 
                if (this.contentManager === undefined) { this.contentManager = null; } 
                if (this.undoSupport === undefined) { this.undoSupport = null; } 
                if (this.undoManager === undefined) { this.undoManager = null; } 
                if (this.homeView === undefined) { this.homeView = null; } 
                if (this.childControllers === undefined) { this.childControllers = null; } 
                if (this.furnitureCatalogController === undefined) { this.furnitureCatalogController = null; } 
                if (this.furnitureController === undefined) { this.furnitureController = null; } 
                if (this.planController === undefined) { this.planController = null; } 
                if (this.homeController3D === undefined) { this.homeController3D = null; } 
                if (this.saveUndoLevel === undefined) { this.saveUndoLevel = 0; } 
                if (this.notUndoableModifications === undefined) { this.notUndoableModifications = false; } 
                if (this.focusedView === undefined) { this.focusedView = null; } 
                this.home = home;
                this.preferences = preferences;
                this.viewFactory = viewFactory;
                this.contentManager = contentManager;
                this.application = application;
                this.undoSupport = new HomeController.HomeController$0(this);
                this.undoManager = new javax.swing.undo.UndoManager();
                this.undoSupport.addUndoableEditListener(this.undoManager);
                this.notUndoableModifications = home.isModified();
                if (home.getName() != null){
                    const recentHomes: Array<string> = <any>(this.preferences.getRecentHomes().slice(0));
                    /* remove */(a => { let index = a.indexOf(home.getName()); if(index>=0) { a.splice(index, 1); return true; } else { return false; }})(recentHomes);
                    /* add */recentHomes.splice(0, 0, home.getName());
                    this.updateUserPreferencesRecentHomes(recentHomes);
                }
            }
            if (this.home === undefined) { this.home = null; } 
            if (this.preferences === undefined) { this.preferences = null; } 
            if (this.application === undefined) { this.application = null; } 
            if (this.viewFactory === undefined) { this.viewFactory = null; } 
            if (this.contentManager === undefined) { this.contentManager = null; } 
            if (this.undoSupport === undefined) { this.undoSupport = null; } 
            if (this.undoManager === undefined) { this.undoManager = null; } 
            if (this.homeView === undefined) { this.homeView = null; } 
            if (this.childControllers === undefined) { this.childControllers = null; } 
            if (this.furnitureCatalogController === undefined) { this.furnitureCatalogController = null; } 
            if (this.furnitureController === undefined) { this.furnitureController = null; } 
            if (this.planController === undefined) { this.planController = null; } 
            if (this.homeController3D === undefined) { this.homeController3D = null; } 
            if (this.saveUndoLevel === undefined) { this.saveUndoLevel = 0; } 
            if (this.notUndoableModifications === undefined) { this.notUndoableModifications = false; } 
            if (this.focusedView === undefined) { this.focusedView = null; } 
        } else if (((home != null && home instanceof <any>Home) || home === null) && ((application != null && application instanceof <any>HomeApplication) || application === null) && ((preferences != null && (preferences.constructor != null && preferences.constructor["__interfaces"] != null && preferences.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ViewFactory") >= 0)) || preferences === null) && viewFactory === undefined && contentManager === undefined) {
            let __args = arguments;
            let viewFactory: any = __args[2];
            {
                let __args = arguments;
                let preferences: any = __args[1].getUserPreferences();
                let contentManager: any = null;
                if (this.home === undefined) { this.home = null; } 
                if (this.preferences === undefined) { this.preferences = null; } 
                if (this.application === undefined) { this.application = null; } 
                if (this.viewFactory === undefined) { this.viewFactory = null; } 
                if (this.contentManager === undefined) { this.contentManager = null; } 
                if (this.undoSupport === undefined) { this.undoSupport = null; } 
                if (this.undoManager === undefined) { this.undoManager = null; } 
                if (this.homeView === undefined) { this.homeView = null; } 
                if (this.childControllers === undefined) { this.childControllers = null; } 
                if (this.furnitureCatalogController === undefined) { this.furnitureCatalogController = null; } 
                if (this.furnitureController === undefined) { this.furnitureController = null; } 
                if (this.planController === undefined) { this.planController = null; } 
                if (this.homeController3D === undefined) { this.homeController3D = null; } 
                if (this.saveUndoLevel === undefined) { this.saveUndoLevel = 0; } 
                if (this.notUndoableModifications === undefined) { this.notUndoableModifications = false; } 
                if (this.focusedView === undefined) { this.focusedView = null; } 
                this.home = home;
                this.preferences = preferences;
                this.viewFactory = viewFactory;
                this.contentManager = contentManager;
                this.application = application;
                this.undoSupport = new HomeController.HomeController$0(this);
                this.undoManager = new javax.swing.undo.UndoManager();
                this.undoSupport.addUndoableEditListener(this.undoManager);
                this.notUndoableModifications = home.isModified();
                if (home.getName() != null){
                    const recentHomes: Array<string> = <any>(this.preferences.getRecentHomes().slice(0));
                    /* remove */(a => { let index = a.indexOf(home.getName()); if(index>=0) { a.splice(index, 1); return true; } else { return false; }})(recentHomes);
                    /* add */recentHomes.splice(0, 0, home.getName());
                    this.updateUserPreferencesRecentHomes(recentHomes);
                }
            }
            if (this.home === undefined) { this.home = null; } 
            if (this.preferences === undefined) { this.preferences = null; } 
            if (this.application === undefined) { this.application = null; } 
            if (this.viewFactory === undefined) { this.viewFactory = null; } 
            if (this.contentManager === undefined) { this.contentManager = null; } 
            if (this.undoSupport === undefined) { this.undoSupport = null; } 
            if (this.undoManager === undefined) { this.undoManager = null; } 
            if (this.homeView === undefined) { this.homeView = null; } 
            if (this.childControllers === undefined) { this.childControllers = null; } 
            if (this.furnitureCatalogController === undefined) { this.furnitureCatalogController = null; } 
            if (this.furnitureController === undefined) { this.furnitureController = null; } 
            if (this.planController === undefined) { this.planController = null; } 
            if (this.homeController3D === undefined) { this.homeController3D = null; } 
            if (this.saveUndoLevel === undefined) { this.saveUndoLevel = 0; } 
            if (this.notUndoableModifications === undefined) { this.notUndoableModifications = false; } 
            if (this.focusedView === undefined) { this.focusedView = null; } 
        } else if (((home != null && home instanceof <any>Home) || home === null) && ((application != null && application instanceof <any>UserPreferences) || application === null) && ((preferences != null && (preferences.constructor != null && preferences.constructor["__interfaces"] != null && preferences.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ViewFactory") >= 0)) || preferences === null) && viewFactory === undefined && contentManager === undefined) {
            let __args = arguments;
            let preferences: any = __args[1];
            let viewFactory: any = __args[2];
            {
                let __args = arguments;
                let application: any = null;
                let contentManager: any = null;
                if (this.home === undefined) { this.home = null; } 
                if (this.preferences === undefined) { this.preferences = null; } 
                if (this.application === undefined) { this.application = null; } 
                if (this.viewFactory === undefined) { this.viewFactory = null; } 
                if (this.contentManager === undefined) { this.contentManager = null; } 
                if (this.undoSupport === undefined) { this.undoSupport = null; } 
                if (this.undoManager === undefined) { this.undoManager = null; } 
                if (this.homeView === undefined) { this.homeView = null; } 
                if (this.childControllers === undefined) { this.childControllers = null; } 
                if (this.furnitureCatalogController === undefined) { this.furnitureCatalogController = null; } 
                if (this.furnitureController === undefined) { this.furnitureController = null; } 
                if (this.planController === undefined) { this.planController = null; } 
                if (this.homeController3D === undefined) { this.homeController3D = null; } 
                if (this.saveUndoLevel === undefined) { this.saveUndoLevel = 0; } 
                if (this.notUndoableModifications === undefined) { this.notUndoableModifications = false; } 
                if (this.focusedView === undefined) { this.focusedView = null; } 
                this.home = home;
                this.preferences = preferences;
                this.viewFactory = viewFactory;
                this.contentManager = contentManager;
                this.application = application;
                this.undoSupport = new HomeController.HomeController$0(this);
                this.undoManager = new javax.swing.undo.UndoManager();
                this.undoSupport.addUndoableEditListener(this.undoManager);
                this.notUndoableModifications = home.isModified();
                if (home.getName() != null){
                    const recentHomes: Array<string> = <any>(this.preferences.getRecentHomes().slice(0));
                    /* remove */(a => { let index = a.indexOf(home.getName()); if(index>=0) { a.splice(index, 1); return true; } else { return false; }})(recentHomes);
                    /* add */recentHomes.splice(0, 0, home.getName());
                    this.updateUserPreferencesRecentHomes(recentHomes);
                }
            }
            if (this.home === undefined) { this.home = null; } 
            if (this.preferences === undefined) { this.preferences = null; } 
            if (this.application === undefined) { this.application = null; } 
            if (this.viewFactory === undefined) { this.viewFactory = null; } 
            if (this.contentManager === undefined) { this.contentManager = null; } 
            if (this.undoSupport === undefined) { this.undoSupport = null; } 
            if (this.undoManager === undefined) { this.undoManager = null; } 
            if (this.homeView === undefined) { this.homeView = null; } 
            if (this.childControllers === undefined) { this.childControllers = null; } 
            if (this.furnitureCatalogController === undefined) { this.furnitureCatalogController = null; } 
            if (this.furnitureController === undefined) { this.furnitureController = null; } 
            if (this.planController === undefined) { this.planController = null; } 
            if (this.homeController3D === undefined) { this.homeController3D = null; } 
            if (this.saveUndoLevel === undefined) { this.saveUndoLevel = 0; } 
            if (this.notUndoableModifications === undefined) { this.notUndoableModifications = false; } 
            if (this.focusedView === undefined) { this.focusedView = null; } 
        } else throw new Error('invalid overload');
    }

    /**
     * Enables actions at controller instantiation.
     * @param {Object} homeView
     * @private
     */
    enableDefaultActions(homeView: HomeView) {
        const applicationExists: boolean = this.application != null;
        homeView.setEnabled(HomeView.ActionType.NEW_HOME, applicationExists);
        homeView.setEnabled(HomeView.ActionType.NEW_HOME_FROM_EXAMPLE, applicationExists);
        homeView.setEnabled(HomeView.ActionType.OPEN, applicationExists);
        homeView.setEnabled(HomeView.ActionType.DELETE_RECENT_HOMES, applicationExists && !/* isEmpty */(this.preferences.getRecentHomes().length == 0));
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
        {
            let array = this.home.getFurnitureAdditionalProperties();
            for(let index = 0; index < array.length; index++) {
                let property = array[index];
                {
                    homeView.setActionEnabled(HomeView.SORT_HOME_FURNITURE_ADDITIONAL_PROPERTY_ACTION_PREFIX + property.getName(), true);
                    homeView.setActionEnabled(HomeView.DISPLAY_HOME_FURNITURE_ADDITIONAL_PROPERTY_ACTION_PREFIX + property.getName(), true);
                }
            }
        }
        homeView.setEnabled(HomeView.ActionType.EXPORT_TO_CSV, true);
        homeView.setEnabled(HomeView.ActionType.SELECT, true);
        homeView.setEnabled(HomeView.ActionType.PAN, true);
        homeView.setEnabled(HomeView.ActionType.LOCK_BASE_PLAN, true);
        homeView.setEnabled(HomeView.ActionType.UNLOCK_BASE_PLAN, true);
        homeView.setEnabled(HomeView.ActionType.ENABLE_MAGNETISM, true);
        homeView.setEnabled(HomeView.ActionType.DISABLE_MAGNETISM, true);
        homeView.setEnabled(HomeView.ActionType.MODIFY_COMPASS, true);
        const selectedLevel: Level = this.home.getSelectedLevel();
        this.enableBackgroungImageActions(homeView, selectedLevel != null ? selectedLevel.getBackgroundImage() : this.home.getBackgroundImage());
        this.enableLevelActions(homeView);
        homeView.setEnabled(HomeView.ActionType.ZOOM_IN, true);
        homeView.setEnabled(HomeView.ActionType.ZOOM_OUT, true);
        homeView.setEnabled(HomeView.ActionType.EXPORT_TO_SVG, true);
        homeView.setEnabled(HomeView.ActionType.VIEW_FROM_TOP, true);
        homeView.setEnabled(HomeView.ActionType.VIEW_FROM_OBSERVER, true);
        homeView.setEnabled(HomeView.ActionType.MODIFY_OBSERVER, this.home.getCamera() === this.home.getObserverCamera());
        homeView.setEnabled(HomeView.ActionType.STORE_POINT_OF_VIEW, true);
        const emptyStoredCameras: boolean = /* isEmpty */(this.home.getStoredCameras().length == 0);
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
    enableLevelActions(homeView: HomeView) {
        const modificationState: boolean = this.getPlanController().isModificationState();
        homeView.setEnabled(HomeView.ActionType.ADD_LEVEL, !modificationState);
        homeView.setEnabled(HomeView.ActionType.ADD_LEVEL_AT_SAME_ELEVATION, !modificationState);
        const levels: Array<Level> = this.home.getLevels();
        const selectedLevel: Level = this.home.getSelectedLevel();
        const homeContainsOneSelectedLevel: boolean = /* size */(<number>levels.length) > 1 && selectedLevel != null;
        homeView.setEnabled(HomeView.ActionType.SELECT_ALL_AT_ALL_LEVELS, !modificationState && /* size */(<number>levels.length) > 1);
        homeView.setEnabled(HomeView.ActionType.MAKE_LEVEL_VIEWABLE, !modificationState && homeContainsOneSelectedLevel);
        homeView.setEnabled(HomeView.ActionType.MAKE_LEVEL_UNVIEWABLE, !modificationState && homeContainsOneSelectedLevel);
        homeView.setEnabled(HomeView.ActionType.MAKE_LEVEL_ONLY_VIEWABLE_ONE, homeContainsOneSelectedLevel);
        homeView.setEnabled(HomeView.ActionType.MAKE_ALL_LEVELS_VIEWABLE, /* size */(<number>levels.length) > 1);
        homeView.setEnabled(HomeView.ActionType.MODIFY_LEVEL, homeContainsOneSelectedLevel);
        homeView.setEnabled(HomeView.ActionType.DELETE_LEVEL, !modificationState && homeContainsOneSelectedLevel);
        homeView.setEnabled(HomeView.ActionType.DISPLAY_ALL_LEVELS, /* size */(<number>levels.length) > 1);
        homeView.setEnabled(HomeView.ActionType.DISPLAY_SELECTED_LEVEL, /* size */(<number>levels.length) > 1);
    }

    /**
     * Enables plan actions depending on the selected level is viewable or not.
     * @param {Object} homeView
     * @private
     */
    enableCreationToolsActions(homeView: HomeView) {
        const selectedLevel: Level = this.home.getSelectedLevel();
        const viewableLevel: boolean = selectedLevel == null || selectedLevel.isViewable();
        homeView.setEnabled(HomeView.ActionType.CREATE_WALLS, viewableLevel);
        homeView.setEnabled(HomeView.ActionType.CREATE_ROOMS, viewableLevel);
        homeView.setEnabled(HomeView.ActionType.CREATE_POLYLINES, viewableLevel);
        homeView.setEnabled(HomeView.ActionType.CREATE_DIMENSION_LINES, viewableLevel);
        homeView.setEnabled(HomeView.ActionType.CREATE_LABELS, viewableLevel);
    }

    /**
     * Returns the view associated with this controller.
     * @return {Object}
     */
    public getView(): HomeView {
        if (this.homeView == null){
            this.homeView = this.viewFactory.createHomeView(this.home, this.preferences, this);
            this.enableDefaultActions(this.homeView);
            this.addListeners();
            if (this.home.getName() != null && this.home.getVersion() > Home.CURRENT_VERSION){
                this.homeView.invokeLater(() => {
                    const message: string = this.preferences.getLocalizedString(HomeController, "moreRecentVersionHome", this.home.getName());
                    this.getView().showMessage(message);
                });
            }
        }
        return this.homeView;
    }

    /**
     * Returns the content manager of this controller.
     * @return {Object}
     */
    public getContentManager(): ContentManager {
        return this.contentManager;
    }

    /**
     * Returns the furniture catalog controller managed by this controller.
     * @return {FurnitureCatalogController}
     */
    public getFurnitureCatalogController(): FurnitureCatalogController {
        if (this.furnitureCatalogController == null){
            this.furnitureCatalogController = new FurnitureCatalogController(this.preferences.getFurnitureCatalog(), this.preferences, this.viewFactory, this.contentManager);
        }
        return this.furnitureCatalogController;
    }

    /**
     * Returns the furniture controller managed by this controller.
     * @return {FurnitureController}
     */
    public getFurnitureController(): FurnitureController {
        if (this.furnitureController == null){
            this.furnitureController = new FurnitureController(this.home, this.preferences, this.viewFactory, this.contentManager, this.getUndoableEditSupport());
        }
        return this.furnitureController;
    }

    /**
     * Returns the controller of home plan.
     * @return {PlanController}
     */
    public getPlanController(): PlanController {
        if (this.planController == null){
            this.planController = new PlanController(this.home, this.preferences, this.viewFactory, this.contentManager, this.getUndoableEditSupport());
        }
        return this.planController;
    }

    /**
     * Returns the controller of home 3D view.
     * @return {HomeController3D}
     */
    public getHomeController3D(): HomeController3D {
        if (this.homeController3D == null){
            this.homeController3D = new HomeController3D(this.home, this.getPlanController(), this.preferences, this.viewFactory, this.contentManager, this.getUndoableEditSupport());
        }
        return this.homeController3D;
    }

    /**
     * Returns the undoable edit support managed by this controller.
     * @return {javax.swing.undo.UndoableEditSupport}
     */
    getUndoableEditSupport(): javax.swing.undo.UndoableEditSupport {
        return this.undoSupport;
    }

    /**
     * Adds listeners that updates the enabled / disabled state of actions.
     * @private
     */
    addListeners() {
        this.preferences.getFurnitureCatalog().addFurnitureListener(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(new HomeController.FurnitureCatalogChangeListener(this)));
        this.preferences.getTexturesCatalog().addTexturesListener(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(new HomeController.TexturesCatalogChangeListener(this)));
        this.preferences.addPropertyChangeListener(new HomeController.UserPreferencesPropertiesChangeListener(this));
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
     * @private
     */
    addCatalogSelectionListener() {
        this.getFurnitureCatalogController().addSelectionListener(new HomeController.HomeController$1(this));
    }

    /**
     * Adds a property change listener to <code>preferences</code> to update
     * undo and redo presentation names when preferred language changes.
     * @private
     */
    addLanguageListener() {
        this.preferences.addPropertyChangeListener("LANGUAGE", new HomeController.LanguageChangeListener(this));
    }

    /**
     * Adds a selection listener to home that enables / disables actions on selection.
     * @private
     */
    addHomeSelectionListener() {
        if (this.home != null){
            this.home.addSelectionListener(new HomeController.HomeController$2(this));
        }
    }

    /**
     * Adds a property change listener to home that enables / disables sort order action.
     * @private
     */
    addFurnitureSortListener() {
        if (this.home != null){
            this.home.addPropertyChangeListener("FURNITURE_SORTED_PROPERTY", new HomeController.HomeController$3(this));
        }
    }

    /**
     * Adds a property change listener to home that enables / disables background image actions.
     * @private
     */
    addHomeBackgroundImageListener() {
        if (this.home != null){
            this.home.addPropertyChangeListener("BACKGROUND_IMAGE", new HomeController.HomeController$4(this));
        }
    }

    /**
     * Enables background image actions.
     * @param {Object} homeView
     * @param {BackgroundImage} backgroundImage
     * @private
     */
    enableBackgroungImageActions(homeView: HomeView, backgroundImage: BackgroundImage) {
        const selectedLevel: Level = this.home.getSelectedLevel();
        const homeHasBackgroundImage: boolean = backgroundImage != null && (selectedLevel == null || selectedLevel.isViewable());
        this.getView().setEnabled(HomeView.ActionType.IMPORT_BACKGROUND_IMAGE, !homeHasBackgroundImage);
        this.getView().setEnabled(HomeView.ActionType.MODIFY_BACKGROUND_IMAGE, homeHasBackgroundImage);
        this.getView().setEnabled(HomeView.ActionType.HIDE_BACKGROUND_IMAGE, homeHasBackgroundImage && backgroundImage.isVisible());
        this.getView().setEnabled(HomeView.ActionType.SHOW_BACKGROUND_IMAGE, homeHasBackgroundImage && !backgroundImage.isVisible());
        this.getView().setEnabled(HomeView.ActionType.DELETE_BACKGROUND_IMAGE, homeHasBackgroundImage);
    }

    /**
     * Adds listeners to track property changes that are not undoable.
     * @private
     */
    addNotUndoableModificationListeners() {
        if (this.home != null){
            const notUndoableModificationListener: PropertyChangeListener = new HomeController.HomeController$5(this);
            this.home.addPropertyChangeListener("STORED_CAMERAS", notUndoableModificationListener);
            this.home.getEnvironment().addPropertyChangeListener("OBSERVER_CAMERA_ELEVATION_ADJUSTED", notUndoableModificationListener);
            this.home.getEnvironment().addPropertyChangeListener("VIDEO_WIDTH", notUndoableModificationListener);
            this.home.getEnvironment().addPropertyChangeListener("VIDEO_ASPECT_RATIO", notUndoableModificationListener);
            this.home.getEnvironment().addPropertyChangeListener("VIDEO_FRAME_RATE", notUndoableModificationListener);
            this.home.getEnvironment().addPropertyChangeListener("VIDEO_QUALITY", notUndoableModificationListener);
            this.home.getEnvironment().addPropertyChangeListener("VIDEO_CAMERA_PATH", notUndoableModificationListener);
            this.home.getEnvironment().addPropertyChangeListener("CEILING_LIGHT_COLOR", notUndoableModificationListener);
            this.home.getEnvironment().addPropertyChangeListener("PHOTO_QUALITY", notUndoableModificationListener);
            this.home.getEnvironment().addPropertyChangeListener("PHOTO_ASPECT_RATIO", notUndoableModificationListener);
            const photoSizeModificationListener: PropertyChangeListener = new HomeController.HomeController$6(this, notUndoableModificationListener);
            this.home.getEnvironment().addPropertyChangeListener("PHOTO_WIDTH", photoSizeModificationListener);
            this.home.getEnvironment().addPropertyChangeListener("PHOTO_HEIGHT", photoSizeModificationListener);
            const timeOrLensModificationListener: PropertyChangeListener = new HomeController.HomeController$7(this, notUndoableModificationListener);
            this.home.getObserverCamera().addPropertyChangeListener(timeOrLensModificationListener);
            this.home.getTopCamera().addPropertyChangeListener(timeOrLensModificationListener);
        }
    }

    /**
     * Enables or disables action bound to selection.
     * This method will be called when selection in plan or in catalog changes and when
     * focused component or modification state in plan changes.
     */
    enableActionsBoundToSelection() {
        const modificationState: boolean = this.getPlanController().isModificationState();
        const catalogSelectedItems: Array<CatalogPieceOfFurniture> = this.getFurnitureCatalogController().getSelectedFurniture();
        const catalogSelectionContainsFurniture: boolean = !/* isEmpty */(catalogSelectedItems.length == 0);
        const catalogSelectionContainsOneModifiablePiece: boolean = /* size */(<number>catalogSelectedItems.length) === 1 && /* get */catalogSelectedItems[0].isModifiable();
        const selectedItems: Array<Selectable> = this.home.getSelectedItems();
        let homeSelectionContainsDeletableItems: boolean = false;
        let homeSelectionContainsFurniture: boolean = false;
        let homeSelectionContainsDeletableFurniture: boolean = false;
        let homeSelectionContainsOneCopiableItemOrMore: boolean = false;
        let homeSelectionContainsOneMovablePieceOfFurnitureOrMore: boolean = false;
        let homeSelectionContainsTwoMovablePiecesOfFurnitureOrMore: boolean = false;
        let homeSelectionContainsTwoMovableGroupablePiecesOfFurnitureOrMore: boolean = false;
        let homeSelectionContainsThreeMovablePiecesOfFurnitureOrMore: boolean = false;
        const homeSelectionContainsOnlyOneGroup: boolean = /* size */(<number>selectedItems.length) === 1 && (/* get */selectedItems[0] != null && /* get */selectedItems[0] instanceof <any>HomeFurnitureGroup);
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
            for(let index = 0; index < selectedItems.length; index++) {
                let item = selectedItems[index];
                {
                    if (this.getPlanController().isItemDeletable(item)){
                        homeSelectionContainsDeletableItems = true;
                        break;
                    }
                }
            }
            const selectedFurniture: Array<HomePieceOfFurniture> = Home.getFurnitureSubList(selectedItems);
            homeSelectionContainsFurniture = !/* isEmpty */(selectedFurniture.length == 0);
            for(let index = 0; index < selectedFurniture.length; index++) {
                let piece = selectedFurniture[index];
                {
                    if (furnitureController.isPieceOfFurnitureDeletable(piece)){
                        homeSelectionContainsDeletableFurniture = true;
                        break;
                    }
                }
            }
            for(let index = 0; index < selectedFurniture.length; index++) {
                let piece = selectedFurniture[index];
                {
                    if (piece != null && piece instanceof <any>HomeFurnitureGroup){
                        homeSelectionContainsFurnitureGroup = true;
                        break;
                    }
                }
            }
            let movablePiecesOfFurnitureCount: number = 0;
            for(let index = 0; index < selectedFurniture.length; index++) {
                let piece = selectedFurniture[index];
                {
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
            }
            if (homeSelectionContainsTwoMovablePiecesOfFurnitureOrMore){
                homeSelectionContainsTwoMovableGroupablePiecesOfFurnitureOrMore = true;
                const furniture: Array<HomePieceOfFurniture> = this.home.getFurniture();
                for(let index = 0; index < selectedFurniture.length; index++) {
                    let piece = selectedFurniture[index];
                    {
                        if (!furnitureController.isPieceOfFurnitureMovable(piece) || !/* contains */(furniture.indexOf(<any>(piece)) >= 0)){
                            homeSelectionContainsTwoMovableGroupablePiecesOfFurnitureOrMore = false;
                            break;
                        }
                    }
                }
            }
            const selectedWalls: Array<Wall> = Home.getWallsSubList(selectedItems);
            homeSelectionContainsWalls = !/* isEmpty */(selectedWalls.length == 0);
            homeSelectionContainsOneWall = /* size */(<number>selectedWalls.length) === 1;
            if (/* size */(<number>selectedWalls.length) >= 2){
                const wallsWithFreeEnd: Wall[] = [null, null, null];
                for(let index = 0; index < selectedWalls.length; index++) {
                    let wall = selectedWalls[index];
                    {
                        if ((wall.getArcExtent() == null || wall.getArcExtent() === 0.0) && (wall.getWallAtStart() == null || wall.getWallAtEnd() == null)){
                            for(let i: number = 0; i < wallsWithFreeEnd.length; i++) {{
                                if (wallsWithFreeEnd[i] == null){
                                    wallsWithFreeEnd[i] = wall;
                                    break;
                                }
                            };}
                            if (wallsWithFreeEnd[2] != null){
                                break;
                            }
                        }
                    }
                }
                homeSelectionContainsOneOrTwoWallsWithOneFreeEnd = wallsWithFreeEnd[2] == null && wallsWithFreeEnd[0] != null && (wallsWithFreeEnd[1] == null && !/* contains */(selectedWalls.indexOf(<any>(wallsWithFreeEnd[0].getWallAtStart())) >= 0) && !/* contains */(selectedWalls.indexOf(<any>(wallsWithFreeEnd[0].getWallAtEnd())) >= 0) || wallsWithFreeEnd[0].getWallAtEnd() !== wallsWithFreeEnd[1] && wallsWithFreeEnd[0].getWallAtStart() !== wallsWithFreeEnd[1]);
            }
            const selectedRooms: Array<Room> = Home.getRoomsSubList(selectedItems);
            homeSelectionContainsRooms = !/* isEmpty */(selectedRooms.length == 0);
            homeSelectionContainsOnlyOneRoom = /* size */(<number>selectedItems.length) === 1 && /* size */(<number>selectedRooms.length) === 1;
            homeSelectionContainsOnlyOneRoomWithFourPointsOrMore = homeSelectionContainsOnlyOneRoom && /* get */selectedRooms[0].getPointCount() >= 4;
            homeSelectionContainsDimensionLines = !/* isEmpty */(Home.getDimensionLinesSubList(selectedItems).length == 0);
            homeSelectionContainsPolylines = !/* isEmpty */(Home.getPolylinesSubList(selectedItems).length == 0);
            homeSelectionContainsLabels = !/* isEmpty */(Home.getLabelsSubList(selectedItems).length == 0);
            homeSelectionContainsCompass = /* contains */(selectedItems.indexOf(<any>(this.home.getCompass())) >= 0);
            homeSelectionContainsOneCopiableItemOrMore = homeSelectionContainsFurniture || homeSelectionContainsWalls || homeSelectionContainsRooms || homeSelectionContainsDimensionLines || homeSelectionContainsPolylines || homeSelectionContainsLabels || homeSelectionContainsCompass;
            homeSelectionContainsItemsWithText = homeSelectionContainsFurniture || homeSelectionContainsRooms || homeSelectionContainsDimensionLines || homeSelectionContainsLabels;
        }
        const view: HomeView = this.getView();
        if (this.focusedView === this.getFurnitureCatalogController().getView()){
            view.setEnabled(HomeView.ActionType.COPY, !modificationState && catalogSelectionContainsFurniture);
            view.setEnabled(HomeView.ActionType.CUT, false);
            view.setEnabled(HomeView.ActionType.DELETE, false);
            for(let index = 0; index < catalogSelectedItems.length; index++) {
                let piece = catalogSelectedItems[index];
                {
                    if (piece.isModifiable()){
                        view.setEnabled(HomeView.ActionType.DELETE, true);
                        break;
                    }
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
        const selectedLevel: Level = this.home.getSelectedLevel();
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
    public enablePasteAction() {
        const view: HomeView = this.getView();
        let pasteEnabled: boolean = false;
        if (this.focusedView === this.getFurnitureController().getView() || this.focusedView === this.getPlanController().getView() || this.focusedView === this.getHomeController3D().getView() && this.preferences.isEditingIn3DViewEnabled()){
            const selectedLevel: Level = this.home.getSelectedLevel();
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
    enablePasteToGroupAction() {
        const view: HomeView = this.getView();
        let pasteToGroupEnabled: boolean = false;
        if (this.focusedView === this.getFurnitureController().getView() || this.focusedView === this.getPlanController().getView()){
            const selectedLevel: Level = this.home.getSelectedLevel();
            if ((selectedLevel == null || selectedLevel.isViewable()) && !this.getPlanController().isModificationState()){
                const selectedItems: Array<Selectable> = this.home.getSelectedItems();
                if (/* size */(<number>selectedItems.length) === 1 && (/* get */selectedItems[0] != null && /* get */selectedItems[0] instanceof <any>HomeFurnitureGroup)){
                    const clipboardItems: Array<Selectable> = view.getClipboardItems();
                    if (clipboardItems != null){
                        pasteToGroupEnabled = true;
                        for(let index = 0; index < clipboardItems.length; index++) {
                            let item = clipboardItems[index];
                            {
                                if (!(item != null && item instanceof <any>HomePieceOfFurniture)){
                                    pasteToGroupEnabled = false;
                                    break;
                                }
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
    enablePasteStyleAction() {
        const view: HomeView = this.getView();
        let pasteStyleEnabled: boolean = false;
        if ((this.focusedView === this.getFurnitureController().getView() || this.focusedView === this.getPlanController().getView() || this.focusedView === this.getHomeController3D().getView() && this.preferences.isEditingIn3DViewEnabled()) && !this.getPlanController().isModificationState()){
            const clipboardItems: Array<Selectable> = view.getClipboardItems();
            if (clipboardItems != null && /* size */(<number>clipboardItems.length) === 1){
                const clipboardItem: Selectable = /* get */clipboardItems[0];
                {
                    let array = this.home.getSelectedItems();
                    for(let index = 0; index < array.length; index++) {
                        let item = array[index];
                        {
                            if ((item != null && item instanceof <any>HomePieceOfFurniture) && (clipboardItem != null && clipboardItem instanceof <any>HomePieceOfFurniture) || (item != null && item instanceof <any>Wall) && (clipboardItem != null && clipboardItem instanceof <any>Wall) || (item != null && item instanceof <any>Room) && (clipboardItem != null && clipboardItem instanceof <any>Room) || (item != null && item instanceof <any>Polyline) && (clipboardItem != null && clipboardItem instanceof <any>Polyline) || (item != null && item instanceof <any>Label) && (clipboardItem != null && clipboardItem instanceof <any>Label)){
                                pasteStyleEnabled = true;
                                break;
                            }
                        }
                    }
                }
            }
        }
        view.setEnabled(HomeView.ActionType.PASTE_STYLE, pasteStyleEnabled);
    }

    /**
     * Enables select all action if home isn't empty.
     */
    enableSelectAllAction() {
        const view: HomeView = this.getView();
        const modificationState: boolean = this.getPlanController().isModificationState();
        if (this.focusedView === this.getFurnitureController().getView()){
            view.setEnabled(HomeView.ActionType.SELECT_ALL, !modificationState && /* size */(<number>this.home.getFurniture().length) > 0);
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
    enableZoomActions() {
        const planController: PlanController = this.getPlanController();
        const scale: number = planController.getScale();
        const view: HomeView = this.getView();
        view.setEnabled(HomeView.ActionType.ZOOM_IN, scale < planController.getMaximumScale());
        view.setEnabled(HomeView.ActionType.ZOOM_OUT, scale > planController.getMinimumScale());
    }

    /**
     * Adds undoable edit listener to undo support that enables Undo action.
     * @private
     */
    addUndoSupportListener() {
        this.getUndoableEditSupport().addUndoableEditListener(new HomeController.HomeController$8(this));
        this.home.addPropertyChangeListener("MODIFIED", new HomeController.HomeController$9(this));
    }

    /**
     * Adds a furniture listener to home that enables / disables actions on furniture list change.
     * @private
     */
    addHomeItemsListener() {
        const homeItemsListener: CollectionListener<any> = (ev: CollectionEvent<any>) => {
            if (ev.getType() === CollectionEvent.Type.ADD || ev.getType() === CollectionEvent.Type.DELETE){
                this.enableSelectAllAction();
            }
        };
        this.home.addFurnitureListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(homeItemsListener)))));
        this.home.addWallsListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(homeItemsListener)))));
        this.home.addRoomsListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(homeItemsListener)))));
        this.home.addPolylinesListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(homeItemsListener)))));
        this.home.addDimensionLinesListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(homeItemsListener)))));
        this.home.addLabelsListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(homeItemsListener)))));
        this.home.getCompass().addPropertyChangeListener(new HomeController.HomeController$10(this));
        this.home.addPropertyChangeListener("CAMERA", new HomeController.HomeController$11(this));
    }

    /**
     * Adds a property change listener to home to
     * enable/disable authorized actions according to selected level.
     * @private
     */
    addLevelListeners() {
        const selectedLevelListener: PropertyChangeListener = new HomeController.HomeController$12(this);
        this.home.addPropertyChangeListener("SELECTED_LEVEL", selectedLevelListener);
        const backgroundImageChangeListener: PropertyChangeListener = new HomeController.HomeController$13(this);
        {
            let array = this.home.getLevels();
            for(let index = 0; index < array.length; index++) {
                let level = array[index];
                {
                    level.addPropertyChangeListener(backgroundImageChangeListener);
                }
            }
        }
        this.home.addLevelsListener((ev: CollectionEvent<Level>) => {
            switch((ev.getType())) {
            case CollectionEvent.Type.ADD:
                this.home.setSelectedLevel(ev.getItem());
                ev.getItem().addPropertyChangeListener(backgroundImageChangeListener);
                break;
            case CollectionEvent.Type.DELETE:
                selectedLevelListener.propertyChange(null);
                ev.getItem().removePropertyChangeListener(backgroundImageChangeListener);
                break;
            }
        });
    }

    /**
     * Adds a property change listener to home to
     * enable/disable authorized actions according to stored cameras change.
     * @private
     */
    addStoredCamerasListener() {
        this.home.addPropertyChangeListener("STORED_CAMERAS", new HomeController.HomeController$14(this));
    }

    /**
     * Adds a property change listener to plan controller to
     * enable/disable authorized actions according to its modification state and the plan scale.
     * @private
     */
    addPlanControllerListeners() {
        this.getPlanController().addPropertyChangeListener("MODIFICATION_STATE", new HomeController.HomeController$15(this));
        this.getPlanController().addPropertyChangeListener("MODE", new HomeController.HomeController$16(this));
        this.getPlanController().addPropertyChangeListener("SCALE", new HomeController.HomeController$17(this));
    }

    /**
     * Adds the selected furniture in catalog to home and selects it.
     */
    public addHomeFurniture() {
        this.addFurniture(null);
    }

    /**
     * Adds the selected furniture in catalog to the selected group and selects it.
     */
    public addFurnitureToGroup() {
        this.addFurniture(this.getFirstSelectedGroup());
    }

    /**
     * Returns the first selected item cast to a furniture group, as Java's <code>(HomeFurnitureGroup)home.getSelectedItems().get(0)</code> does.
     */
    getFirstSelectedGroup(): HomeFurnitureGroup {
        const selectedItems: Array<Selectable> = this.home.getSelectedItems();
        if (selectedItems.length === 0){
            throw new IndexOutOfBoundsException("Index 0 out of bounds for length 0");
        }
        const item: Selectable = selectedItems[0];
        if (!(item instanceof HomeFurnitureGroup)){
            throw ClassCastException.cannotCast((item.constructor as unknown as { __class: string }).__class, "com.eteks.sweethome3d.model.HomeFurnitureGroup");
        }
        return item;
    }

    addFurniture(group: HomeFurnitureGroup) {
        this.getPlanController().setMode(PlanController.Mode.SELECTION_$LI$());
        const selectedFurniture: Array<CatalogPieceOfFurniture> = this.getFurnitureCatalogController().getSelectedFurniture();
        if (!/* isEmpty */(selectedFurniture.length == 0)){
            const addedFurniture: Array<HomePieceOfFurniture> = <any>([]);
            for(let index = 0; index < selectedFurniture.length; index++) {
                let piece = selectedFurniture[index];
                {
                    /* add */(addedFurniture.push(this.getFurnitureController().createHomePieceOfFurniture(piece))>0);
                }
            }
            if (group != null){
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
    public modifySelectedFurniture() {
        if (this.focusedView === this.getFurnitureCatalogController().getView()){
            this.getFurnitureCatalogController().modifySelectedFurniture();
        } else if (this.focusedView === this.getFurnitureController().getView() || this.focusedView === this.getPlanController().getView() || this.focusedView === this.getHomeController3D().getView()){
            this.getFurnitureController().modifySelectedFurniture();
        }
    }

    public importLanguageLibrary$() {
        this.getView().invokeLater(() => {
            const languageLibraryName: string = this.getView().showImportLanguageLibraryDialog();
            if (languageLibraryName != null){
                this.importLanguageLibrary$java_lang_String(languageLibraryName);
            }
        });
    }

    public importLanguageLibrary$java_lang_String(languageLibraryName: string) {
        try {
            if (!this.preferences.languageLibraryExists(languageLibraryName) || this.getView().confirmReplaceLanguageLibrary(languageLibraryName)){
                this.preferences.addLanguageLibrary(languageLibraryName);
            }
        } catch(ex) {
            if (!(ex instanceof RecorderException)){
                throw ex;
            }
            const message: string = this.preferences.getLocalizedString(HomeController, "importLanguageLibraryError", languageLibraryName);
            this.getView().showError(message);
        }
    }

    /**
     * Imports a given language library.
     * @param {string} languageLibraryName
     */
    public importLanguageLibrary(languageLibraryName?: any) {
        if (((typeof languageLibraryName === 'string') || languageLibraryName === null)) {
            return <any>this.importLanguageLibrary$java_lang_String(languageLibraryName);
        } else if (languageLibraryName === undefined) {
            return <any>this.importLanguageLibrary$();
        } else throw new Error('invalid overload');
    }

    /**
     * Imports furniture to the catalog or home depending on the focused view.
     */
    public importFurniture() {
        this.getPlanController().setMode(PlanController.Mode.SELECTION_$LI$());
        if (this.focusedView === this.getFurnitureCatalogController().getView()){
            this.getFurnitureCatalogController().importFurniture();
        } else {
            this.getFurnitureController().importFurniture();
        }
    }

    public importFurnitureLibrary$() {
        this.getView().invokeLater(() => {
            const furnitureLibraryName: string = this.getView().showImportFurnitureLibraryDialog();
            if (furnitureLibraryName != null){
                this.importFurnitureLibrary$java_lang_String(furnitureLibraryName);
            }
        });
    }

    public importFurnitureLibrary$java_lang_String(furnitureLibraryName: string) {
        try {
            if (!this.preferences.furnitureLibraryExists(furnitureLibraryName) || this.getView().confirmReplaceFurnitureLibrary(furnitureLibraryName)){
                this.preferences.addFurnitureLibrary(furnitureLibraryName);
                this.getView().showMessage(this.preferences.getLocalizedString(HomeController, "importedFurnitureLibraryMessage", this.contentManager != null ? this.contentManager.getPresentationName(furnitureLibraryName, ContentManager.ContentType.FURNITURE_LIBRARY) : furnitureLibraryName));
            }
        } catch(ex) {
            if (!(ex instanceof RecorderException)){
                throw ex;
            }
            const message: string = this.preferences.getLocalizedString(HomeController, "importFurnitureLibraryError", furnitureLibraryName);
            this.getView().showError(message);
        }
    }

    /**
     * Imports a given furniture library.
     * @param {string} furnitureLibraryName
     */
    public importFurnitureLibrary(furnitureLibraryName?: any) {
        if (((typeof furnitureLibraryName === 'string') || furnitureLibraryName === null)) {
            return <any>this.importFurnitureLibrary$java_lang_String(furnitureLibraryName);
        } else if (furnitureLibraryName === undefined) {
            return <any>this.importFurnitureLibrary$();
        } else throw new Error('invalid overload');
    }

    /**
     * Imports a texture to the texture catalog.
     */
    public importTexture() {
        new ImportedTextureWizardController(this.preferences, this.viewFactory, this.contentManager).displayView(this.getView());
    }

    public importTexturesLibrary$() {
        this.getView().invokeLater(() => {
            const texturesLibraryName: string = this.getView().showImportTexturesLibraryDialog();
            if (texturesLibraryName != null){
                this.importTexturesLibrary$java_lang_String(texturesLibraryName);
            }
        });
    }

    public importTexturesLibrary$java_lang_String(texturesLibraryName: string) {
        try {
            if (!this.preferences.texturesLibraryExists(texturesLibraryName) || this.getView().confirmReplaceTexturesLibrary(texturesLibraryName)){
                this.preferences.addTexturesLibrary(texturesLibraryName);
                this.getView().showMessage(this.preferences.getLocalizedString(HomeController, "importedTexturesLibraryMessage", this.contentManager != null ? this.contentManager.getPresentationName(texturesLibraryName, ContentManager.ContentType.TEXTURES_LIBRARY) : texturesLibraryName));
            }
        } catch(ex) {
            if (!(ex instanceof RecorderException)){
                throw ex;
            }
            const message: string = this.preferences.getLocalizedString(HomeController, "importTexturesLibraryError", texturesLibraryName);
            this.getView().showError(message);
        }
    }

    /**
     * Imports a given textures library.
     * @param {string} texturesLibraryName
     */
    public importTexturesLibrary(texturesLibraryName?: any) {
        if (((typeof texturesLibraryName === 'string') || texturesLibraryName === null)) {
            return <any>this.importTexturesLibrary$java_lang_String(texturesLibraryName);
        } else if (texturesLibraryName === undefined) {
            return <any>this.importTexturesLibrary$();
        } else throw new Error('invalid overload');
    }

    /**
     * Undoes last operation.
     */
    public undo() {
        this.undoManager.undo();
        const view: HomeView = this.getView();
        const moreUndo: boolean = this.undoManager.canUndo();
        view.setEnabled(HomeView.ActionType.UNDO, moreUndo);
        view.setEnabled(HomeView.ActionType.REDO, true);
        if (moreUndo){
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
    public redo() {
        this.undoManager.redo();
        const view: HomeView = this.getView();
        const moreRedo: boolean = this.undoManager.canRedo();
        view.setEnabled(HomeView.ActionType.UNDO, true);
        view.setEnabled(HomeView.ActionType.REDO, moreRedo);
        if (moreRedo){
            view.setUndoRedoName(this.undoManager.getUndoPresentationName(), this.undoManager.getRedoPresentationName());
        } else {
            view.setUndoRedoName(this.undoManager.getUndoPresentationName(), null);
        }
        this.saveUndoLevel++;
        this.home.setModified(this.saveUndoLevel !== 0 || this.notUndoableModifications);
    }

    /**
     * Deletes items and post a cut operation to undo support.
     * @param {? extends com.eteks.sweethome3d.model.Selectable[]} items
     */
    public cut(items: Array<any>) {
        const undoSupport: javax.swing.undo.UndoableEditSupport = this.getUndoableEditSupport();
        undoSupport.beginUpdate();
        this.getPlanController().deleteItems(items);
        undoSupport.postEdit(new LocalizedUndoableEdit(this.preferences, HomeController, "undoCutName"));
        undoSupport.endUpdate();
    }

    /**
     * Adds items to home and posts a paste operation to undo support.
     * @param {? extends com.eteks.sweethome3d.model.Selectable[]} items
     */
    public paste(items: Array<any>) {
        const selectedItems: Array<Selectable> = this.home.getSelectedItems();
        let pastedItemsDelta: number = 0;
        if (/* size */(<number>items.length) === /* size */(<number>selectedItems.length)){
            pastedItemsDelta = 20;
            for(let index = 0; index < items.length; index++) {
                let pastedItem = items[index];
                {
                    const pastedItemPoints: number[][] = pastedItem.getPoints();
                    let pastedItemOverlapSelectedItem: boolean = false;
                    for(let index1 = 0; index1 < selectedItems.length; index1++) {
                        let selectedItem = selectedItems[index1];
                        {
                            if (Arrays.deepEquals(pastedItemPoints, selectedItem.getPoints())){
                                pastedItemOverlapSelectedItem = true;
                                break;
                            }
                        }
                    }
                    if (!pastedItemOverlapSelectedItem){
                        pastedItemsDelta = 0;
                        break;
                    }
                }
            }
        }
        this.addPastedItems(items, null, pastedItemsDelta, pastedItemsDelta, null, "undoPasteName");
    }

    public drop$java_util_List$float$float(items: Array<any>, dx: number, dy: number) {
        this.drop$java_util_List$com_eteks_sweethome3d_viewcontroller_View$float$float(items, null, dx, dy);
    }

    public drop$java_util_List$com_eteks_sweethome3d_viewcontroller_View$float$float(items: Array<any>, destinationView: View, dx: number, dy: number) {
        this.addPastedItems(items, destinationView, dx, dy, null, "undoDropName");
    }

    public drop$java_util_List$com_eteks_sweethome3d_viewcontroller_View$com_eteks_sweethome3d_model_Level$float$float$java_lang_Float(items: Array<any>, destinationView: View, level: Level, dx: number, dy: number, dz: number) {
        const oldSelectedLevel: Level = this.home.getSelectedLevel();
        if (level !== oldSelectedLevel || dz != null && /* size */(<number>items.length) === 1 && (/* get */items[0] != null && /* get */items[0] instanceof <any>HomePieceOfFurniture) && this.application.getUserPreferences().isMagnetismEnabled()){
            const undoSupport: javax.swing.undo.UndoableEditSupport = this.getUndoableEditSupport();
            undoSupport.beginUpdate();
            if (items.length === 0){
                throw new IndexOutOfBoundsException("Index 0 out of bounds for length 0");
            }
            const first: unknown = items[0];
            if (first != null && !(first instanceof HomePieceOfFurniture)){
                throw ClassCastException.cannotCast((first.constructor as unknown as { __class: string }).__class, "com.eteks.sweethome3d.model.HomePieceOfFurniture");
            }
            const piece: HomePieceOfFurniture = <HomePieceOfFurniture>first;
            if (dz == null){
                throw new TypeError('Cannot invoke "java.lang.Float.floatValue()" because "dz" is null');
            }
            if (piece == null){
                throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.HomePieceOfFurniture.setElevation(float)" because "piece" is null');
            }
            piece.setElevation(<number>Math.max(0, dz));
            if (level !== oldSelectedLevel){
                const selection: Array<Selectable> = this.home.getSelectedItems();
                const selectedItems: Selectable[] = /* toArray */selection.slice(0);
                const allLevelsSelection: boolean = this.home.isAllLevelsSelection();
                this.home.setSelectedLevel(level);
                undoSupport.postEdit(new HomeController.LevelModificationUndoableEdit(this.home, this.preferences, oldSelectedLevel, level, selectedItems, allLevelsSelection));
            }
            this.drop$java_util_List$com_eteks_sweethome3d_viewcontroller_View$float$float(items, destinationView, dx, dy);
            undoSupport.postEdit(new LocalizedUndoableEdit(this.preferences, HomeController, "undoDropName"));
            undoSupport.endUpdate();
        } else {
            this.drop$java_util_List$com_eteks_sweethome3d_viewcontroller_View$float$float(items, destinationView, dx, dy);
        }
    }

    /**
     * Adds items to home, moves them of (dx, dy, dz) delta vector
     * and posts a drop operation to undo support.
     * @param {? extends com.eteks.sweethome3d.model.Selectable[]} items
     * @param {Object} destinationView
     * @param {Level} level
     * @param {number} dx
     * @param {number} dy
     * @param {number} dz
     */
    public drop(items?: any, destinationView?: any, level?: any, dx?: any, dy?: any, dz?: any) {
        if (((items != null && (items instanceof Array)) || items === null) && ((destinationView != null && (destinationView.constructor != null && destinationView.constructor["__interfaces"] != null && destinationView.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.View") >= 0)) || destinationView === null) && ((level != null && level instanceof <any>Level) || level === null) && ((typeof dx === 'number') || dx === null) && ((typeof dy === 'number') || dy === null) && ((typeof dz === 'number') || dz === null)) {
            return <any>this.drop$java_util_List$com_eteks_sweethome3d_viewcontroller_View$com_eteks_sweethome3d_model_Level$float$float$java_lang_Float(items, destinationView, level, dx, dy, dz);
        } else if (((items != null && (items instanceof Array)) || items === null) && ((destinationView != null && (destinationView.constructor != null && destinationView.constructor["__interfaces"] != null && destinationView.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.View") >= 0)) || destinationView === null) && ((typeof level === 'number') || level === null) && ((typeof dx === 'number') || dx === null) && dy === undefined && dz === undefined) {
            return <any>this.drop$java_util_List$com_eteks_sweethome3d_viewcontroller_View$float$float(items, destinationView, level, dx);
        } else if (((items != null && (items instanceof Array)) || items === null) && ((destinationView != null && (destinationView.constructor != null && destinationView.constructor["__interfaces"] != null && destinationView.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.View") >= 0)) || destinationView === null) && ((level != null && (level.constructor != null && level.constructor["__interfaces"] != null && level.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Selectable") >= 0)) || level === null) && dx === undefined && dy === undefined && dz === undefined) {
            return <any>this.drop$java_util_List$com_eteks_sweethome3d_viewcontroller_View$com_eteks_sweethome3d_model_Selectable(items, destinationView, level);
        } else if (((items != null && (items instanceof Array)) || items === null) && ((typeof destinationView === 'number') || destinationView === null) && ((typeof level === 'number') || level === null) && dx === undefined && dy === undefined && dz === undefined) {
            return <any>this.drop$java_util_List$float$float(items, destinationView, level);
        } else throw new Error('invalid overload');
    }

    public drop$java_util_List$com_eteks_sweethome3d_viewcontroller_View$com_eteks_sweethome3d_model_Selectable(items: Array<any>, destinationView: View, beforeItem: Selectable) {
        this.addPastedItems(items, destinationView, 0, 0, beforeItem, "undoDropName");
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
    addPastedItems(items: Array<any>, destinationView: View, dx: number, dy: number, beforeItem: Selectable, presentationNameKey: string) {
        if (/* size */(<number>items.length) > 1 || (/* size */(<number>items.length) === 1 && !(/* get */items[0] != null && /* get */items[0] instanceof <any>Compass))){
            const compassList: Array<Compass> = Home.getSubList<any>(items, Compass);
            if (/* size */(<number>compassList.length) !== 0){
                items = <any>(items.slice(0));
                /* removeAll */((a, r) => { let b=false; for(let i=0;i<r.length;i++) { let ndx=a.indexOf(r[i]); if(ndx>=0) { a.splice(ndx, 1); b=true; } } return b; })(items,compassList);
            }
            this.getPlanController().setMode(PlanController.Mode.SELECTION_$LI$());
            const undoSupport: javax.swing.undo.UndoableEditSupport = this.getUndoableEditSupport();
            undoSupport.beginUpdate();
            if (destinationView != null && destinationView === this.getFurnitureController().getView()){
                this.getFurnitureController().addFurniture(Home.getFurnitureSubList(items), <HomePieceOfFurniture><any>beforeItem);
            } else {
                this.getPlanController().addItems(items);
            }
            const addedFurniture: Array<HomePieceOfFurniture> = Home.getFurnitureSubList(items);
            this.adjustFurnitureSizeAndElevation(addedFurniture, dx === 0 && dy === 0 && destinationView == null);
            this.getPlanController().moveItems(items, dx, dy);
            if (destinationView === this.getPlanController().getView() || destinationView === this.getHomeController3D().getView()){
                if (this.preferences.isMagnetismEnabled() && /* size */(<number>items.length) === 1 && /* size */(<number>addedFurniture.length) === 1){
                    this.getPlanController().adjustMagnetizedPieceOfFurniture(<any>/* get */items[0], dx, dy);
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
    adjustFurnitureSizeAndElevation(furniture: Array<HomePieceOfFurniture>, keepDoorAndWindowDepth: boolean) {
        if (this.preferences.isMagnetismEnabled()){
            for(let index = 0; index < furniture.length; index++) {
                let piece = furniture[index];
                {
                    if (!(piece != null && piece instanceof <any>HomeFurnitureGroup) && piece.isResizable()){
                        piece.setWidth(this.preferences.getLengthUnit().getMagnetizedLength(piece.getWidth(), 0.1));
                        if (!(piece != null && piece instanceof <any>HomeDoorOrWindow) || !keepDoorAndWindowDepth){
                            piece.setDepth(this.preferences.getLengthUnit().getMagnetizedLength(piece.getDepth(), 0.1));
                        }
                        piece.setHeight(this.preferences.getLengthUnit().getMagnetizedLength(piece.getHeight(), 0.1));
                    }
                    piece.setElevation(this.preferences.getLengthUnit().getMagnetizedLength(piece.getElevation(), 0.1));
                }
            }
        }
    }

    /**
     * Adds imported models to home, moves them of (dx, dy)
     * and post a drop operation to undo support.
     * @param {string[]} importableModels
     * @param {number} dx
     * @param {number} dy
     */
    public dropFiles(importableModels: Array<string>, dx: number, dy: number) {
        this.getPlanController().setMode(PlanController.Mode.SELECTION_$LI$());
        const importedFurniture: Array<HomePieceOfFurniture> = <any>([]);
        const addedFurnitureListener: CollectionListener<HomePieceOfFurniture> = (ev: CollectionEvent<HomePieceOfFurniture>) => {
            /* add */(importedFurniture.push(ev.getItem())>0);
        };
        this.home.addFurnitureListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(addedFurnitureListener)));
        const undoSupport: javax.swing.undo.UndoableEditSupport = this.getUndoableEditSupport();
        undoSupport.beginUpdate();
        for(let index = 0; index < importableModels.length; index++) {
            let model = importableModels[index];
            {
                this.getFurnitureController().importFurniture(model);
            }
        }
        this.home.removeFurnitureListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(addedFurnitureListener)));
        if (/* size */(<number>importedFurniture.length) > 0){
            this.getPlanController().moveItems(importedFurniture, dx, dy);
            this.home.setSelectedItems(importedFurniture);
            undoSupport.postEdit(new HomeController.DroppingEndUndoableEdit(this.home, this.preferences, /* toArray */importedFurniture.slice(0)));
        }
        undoSupport.endUpdate();
    }

    /**
     * Paste the furniture in clipboard to the selected group in home.
     */
    public pasteToGroup() {
        const undoSupport: javax.swing.undo.UndoableEditSupport = this.getUndoableEditSupport();
        undoSupport.beginUpdate();
        const addedFurniture: Array<HomePieceOfFurniture> = Home.getFurnitureSubList(this.getView().getClipboardItems());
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
        if (clipboardItem != null && clipboardItem instanceof <any>HomePieceOfFurniture){
            const clipboardPiece: HomePieceOfFurniture = <HomePieceOfFurniture><any>clipboardItem;
            const furnitureController: HomeFurnitureController = new HomeFurnitureController(this.home, this.preferences, this.viewFactory, this.contentManager, undoSupport);
            const materials: HomeMaterial[] = clipboardPiece.getModelMaterials();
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
            const shininess: number = clipboardPiece.getShininess();
            furnitureController.setShininess(shininess == null ? HomeFurnitureController.FurnitureShininess.DEFAULT : (/* floatValue */shininess === 0 ? HomeFurnitureController.FurnitureShininess.MATT : HomeFurnitureController.FurnitureShininess.SHINY));
            furnitureController.modifyFurniture();
        } else if (clipboardItem != null && clipboardItem instanceof <any>Wall){
            const clipboardWall: Wall = <Wall><any>clipboardItem;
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
        } else if (clipboardItem != null && clipboardItem instanceof <any>Room){
            const clipboardRoom: Room = <Room><any>clipboardItem;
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
        } else if (clipboardItem != null && clipboardItem instanceof <any>Polyline){
            const clipboardPolyline: Polyline = <Polyline><any>clipboardItem;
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
        } else if (clipboardItem != null && clipboardItem instanceof <any>Label){
            const clipboardLabel: Label = <Label><any>clipboardItem;
            const labelController: LabelController = new LabelController(this.home, this.preferences, this.viewFactory, undoSupport);
            labelController.setColor(clipboardLabel.getColor());
            const labelStyle: TextStyle = clipboardLabel.getStyle();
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
        undoSupport.postEdit(new HomeController.PastingStyleEndUndoableEdit(this.home, this.preferences, /* toArray */selectedItems.slice(0)));
        undoSupport.endUpdate();
    }

    /**
     * Returns the transfer data matching the requested types.
     * @param {Object} observer
     * @param {com.eteks.sweethome3d.viewcontroller.TransferableView.DataType[]} dataTypes
     */
    public createTransferData(observer: TransferableView.TransferObserver, ...dataTypes: TransferableView.DataType[]) {
        const data: Array<any> = <any>([]);
        for(let i: number = 0; i < dataTypes.length; i++) {{
            if (this.childControllers == null){
                this.childControllers = <any>([]);
                /* add */(this.childControllers.push(this.getFurnitureCatalogController())>0);
                /* add */(this.childControllers.push(this.getFurnitureController())>0);
                /* add */(this.childControllers.push(this.getPlanController())>0);
                /* add */(this.childControllers.push(this.getHomeController3D())>0);
            }
            for(let index = 0; index < this.childControllers.length; index++) {
                let childController = this.childControllers[index];
                {
                    if (childController.getView() != null && (childController.getView().constructor != null && childController.getView().constructor["__interfaces"] != null && childController.getView().constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.TransferableView") >= 0)){
                        /* add */(data.push((<TransferableView><any>childController.getView()).createTransferData(dataTypes[i]))>0);
                    }
                }
            }
        };}
        observer.dataReady(/* toArray */data.slice(0));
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
    public newHome() {
        let home: Home;
        if (this.application != null){
            home = this.application.createHome();
        } else {
            home = new Home(this.preferences.getNewWallHeight());
        }
        this.application.addHome(home);
    }

    public newHomeFromExample()
    {
    }


    /**
     * Returns a map with entries containing furniture name associated to their id.
     * @param {FurnitureCatalog} catalog
     * @return {Object}
     * @private
     */
    getCatalogFurnitureNames(catalog: FurnitureCatalog): any {
        const furnitureNames: any = <any>({});
        {
            let array = catalog.getCategories();
            for(let index = 0; index < array.length; index++) {
                let category = array[index];
                {
                    {
                        let array1 = category.getFurniture();
                        for(let index1 = 0; index1 < array1.length; index1++) {
                            let piece = array1[index1];
                            {
                                if (piece.getId() != null){
                                    /* put */(furnitureNames[piece.getId()] = piece.getName());
                                }
                            }
                        }
                    }
                }
            }
        }
        return furnitureNames;
    }

    /**
     * Renames the given <code>piece</code> from the piece name with the same id in <code>furnitureNames</code>.
     * @param {HomePieceOfFurniture} piece
     * @param {Object} furnitureNames
     * @param {string} groupName
     * @private
     */
    renameToCatalogName(piece: HomePieceOfFurniture, furnitureNames: any, groupName: string) {
        if (piece != null && piece instanceof <any>HomeFurnitureGroup){
            piece.setName(groupName);
            {
                let array = (<HomeFurnitureGroup>piece).getFurniture();
                for(let index = 0; index < array.length; index++) {
                    let groupPiece = array[index];
                    {
                        this.renameToCatalogName(groupPiece, furnitureNames, groupName);
                    }
                }
            }
        } else {
            const id: string = piece.getCatalogId();
            if (id != null){
                piece.setName(/* get */((m,k) => m[k]===undefined?null:m[k])(furnitureNames, id));
            }
        }
    }

    public open()
    {
    }


    /**
     * Adds the given home to application.
     * @param {Home} home
     * @private
     */
    addHomeToApplication(home: Home) {
        this.getView().invokeLater(() => {
            this.application.addHome(home);
        });
    }

    /**
     * Updates user preferences <code>recentHomes</code> and write preferences.
     * @param {string[]} recentHomes
     * @private
     */
    updateUserPreferencesRecentHomes(recentHomes: Array<string>) {
        if (this.application != null){
            for(let i: number = /* size */(<number>recentHomes.length) - 1; i >= 0; i--) {{
                try {
                    if (true /*erased method exists(java.lang.String)*/){
                        /* remove */recentHomes.splice(i, 1)[0];
                    }
                } catch(ex) {
                }
            };}
            this.preferences.setRecentHomes(recentHomes);
        }
    }

    /**
     * Returns a list of displayable recent homes.
     * @return {string[]}
     */
    public getRecentHomes(): Array<string> {
        if (this.application != null){
            const recentHomes: Array<string> = <any>([]);
            {
                let array = this.preferences.getRecentHomes();
                for(let index = 0; index < array.length; index++) {
                    let homeName = array[index];
                    {
                        try {
                            if (false /*erased method exists(java.lang.String)*/){
                                /* add */(recentHomes.push(homeName)>0);
                                if (/* size */(<number>recentHomes.length) === this.preferences.getRecentHomesMaxCount()){
                                    break;
                                }
                            }
                        } catch(ex) {
                        }
                    }
                }
            }
            this.getView().setEnabled(HomeView.ActionType.DELETE_RECENT_HOMES, !/* isEmpty */(recentHomes.length == 0));
            return /* unmodifiableList */recentHomes.slice(0);
        } else {
            return <any>([]);
        }
    }

    /**
     * Returns the version of the application for display purpose.
     * @return {string}
     */
    public getVersion(): string {
        if (this.application != null){
            let applicationVersion: string = this.application.getVersion();
            try {
                const deploymentInformation: string = 'JS';
                if (deploymentInformation != null){
                    applicationVersion += " " + deploymentInformation;
                }
            } catch(ex) {
            }
            return applicationVersion;
        } else {
            return "";
        }
    }

    /**
     * Deletes the list of recent homes in user preferences.
     */
    public deleteRecentHomes() {
        this.updateUserPreferencesRecentHomes(<any>([]));
        this.getView().setEnabled(HomeView.ActionType.DELETE_RECENT_HOMES, false);
    }

    public close()
    {
    }


    public save()
    {
    }


    public saveAs()
    {
    }


    public saveAndCompress()
    {
    }


    public saveAsAndCompress()
    {
    }


    /**
     * Updates the saved home and executes <code>postSaveTask</code>
     * if it's not <code>null</code>.
     * @param {string} homeName
     * @param {number} savedVersion
     * @param {() => void} postSaveTask
     * @private
     */
    updateSavedHome(homeName: string, savedVersion: number, postSaveTask: () => void) {
        this.getView().invokeLater(() => {
            this.home.setName(homeName);
            this.home.setModified(false);
            this.home.setRecovered(false);
            this.home.setRepaired(false);
            this.home.setVersion(savedVersion);
            const recentHomes: Array<string> = <any>(this.preferences.getRecentHomes().slice(0));
            const homeNameIndex: number = recentHomes.indexOf(homeName);
            if (homeNameIndex >= 0){
                /* remove */recentHomes.splice(homeNameIndex, 1)[0];
            }
            /* add */recentHomes.splice(0, 0, homeName);
            this.updateUserPreferencesRecentHomes(recentHomes);
            if (postSaveTask != null){
                (target => (typeof target === 'function') ? target() : (<any>target).run())(postSaveTask);
            }
        });
    }

    public exportToCSV()
    {
    }


    public exportToSVG()
    {
    }


    public exportToOBJ()
    {
    }


    public createPhotos()
    {
    }


    public createPhoto()
    {
    }


    public createVideo()
    {
    }


    public setupPage()
    {
    }


    public previewPrint()
    {
    }


    public print()
    {
    }


    public printToPDF()
    {
    }


    /**
     * Controls application exit. If any home in application homes list is modified,
     * the user will be {@link HomeView#confirmExit() prompted} in view whether he wants
     * to discard his modifications or not.
     */
    public exit() {
        {
            let array = this.application.getHomes();
            for(let index = 0; index < array.length; index++) {
                let home = array[index];
                {
                    if (home.isModified() || home.isRecovered() || home.isRepaired()){
                        if (this.getView().confirmExit()){
                            break;
                        } else {
                            return;
                        }
                    }
                }
            }
        }
        {
            let array = this.application.getHomes();
            for(let index = 0; index < array.length; index++) {
                let home = array[index];
                {
                    home.setRecovered(false);
                    this.application.deleteHome(home);
                }
            }
        }
    }

    /**
     * Edits preferences and changes them if user agrees.
     */
    public editPreferences() {
        new UserPreferencesController(this.preferences, this.viewFactory, this.contentManager, this).displayView(this.getView());
    }

    /**
     * Enables magnetism in preferences.
     */
    public enableMagnetism() {
        this.preferences.setMagnetismEnabled(true);
    }

    /**
     * Disables magnetism in preferences.
     */
    public disableMagnetism() {
        this.preferences.setMagnetismEnabled(false);
    }

    /**
     * Displays a tip message dialog depending on the given mode and
     * sets the active mode of the plan controller.
     * @param {PlanController.Mode} mode
     */
    public setMode(mode: PlanController.Mode) {
        if (this.getPlanController().getMode() !== mode){
            let actionKey: string;
            if (mode === PlanController.Mode.WALL_CREATION_$LI$()){
                actionKey = /* Enum.name */HomeView.ActionType[HomeView.ActionType.CREATE_WALLS];
            } else if (mode === PlanController.Mode.ROOM_CREATION_$LI$()){
                actionKey = /* Enum.name */HomeView.ActionType[HomeView.ActionType.CREATE_ROOMS];
            } else if (mode === PlanController.Mode.POLYLINE_CREATION_$LI$()){
                actionKey = /* Enum.name */HomeView.ActionType[HomeView.ActionType.CREATE_POLYLINES];
            } else if (mode === PlanController.Mode.DIMENSION_LINE_CREATION_$LI$()){
                actionKey = /* Enum.name */HomeView.ActionType[HomeView.ActionType.CREATE_DIMENSION_LINES];
            } else if (mode === PlanController.Mode.LABEL_CREATION_$LI$()){
                actionKey = /* Enum.name */HomeView.ActionType[HomeView.ActionType.CREATE_LABELS];
            } else {
                actionKey = null;
            }
            if (actionKey != null && !this.preferences.isActionTipIgnored(actionKey)){
                this.getView().invokeLater(() => {
                    if (this.getView().showActionTipMessage(actionKey)){
                        this.preferences.setActionTipIgnored(actionKey);
                    }
                });
            }
            this.getPlanController().setMode(mode);
        }
    }

    /**
     * Displays the wizard that helps to import home background image.
     */
    public importBackgroundImage() {
        new BackgroundImageWizardController(this.home, this.preferences, this.viewFactory, this.contentManager, this.getUndoableEditSupport()).displayView(this.getView());
    }

    /**
     * Displays the wizard that helps to change home background image.
     */
    public modifyBackgroundImage() {
        this.importBackgroundImage();
    }

    /**
     * Hides the home background image.
     */
    public hideBackgroundImage() {
        this.toggleBackgroundImageVisibility("undoHideBackgroundImageName");
    }

    /**
     * Shows the home background image.
     */
    public showBackgroundImage() {
        this.toggleBackgroundImageVisibility("undoShowBackgroundImageName");
    }

    /**
     * Toggles visibility of the background image and posts an undoable operation.
     * @param {string} presentationName
     * @private
     */
    toggleBackgroundImageVisibility(presentationName: string) {
        const selectedLevel: Level = this.home.getSelectedLevel();
        HomeController.doToggleBackgroundImageVisibility(this.home);
        this.getUndoableEditSupport().postEdit(new HomeController.BackgroundImageVisibilityTogglingUndoableEdit(this.home, this.preferences, presentationName, selectedLevel));
    }

    /**
     * Toggles visibility of the background image.
     * @param {Home} home
     * @private
     */
    static doToggleBackgroundImageVisibility(home: Home) {
        let backgroundImage: BackgroundImage = home.getSelectedLevel() != null ? home.getSelectedLevel().getBackgroundImage() : home.getBackgroundImage();
        backgroundImage = new BackgroundImage(backgroundImage.getImage(), backgroundImage.getScaleDistance(), backgroundImage.getScaleDistanceXStart(), backgroundImage.getScaleDistanceYStart(), backgroundImage.getScaleDistanceXEnd(), backgroundImage.getScaleDistanceYEnd(), backgroundImage.getXOrigin(), backgroundImage.getYOrigin(), !backgroundImage.isVisible());
        if (home.getSelectedLevel() != null){
            home.getSelectedLevel().setBackgroundImage(backgroundImage);
        } else {
            home.setBackgroundImage(backgroundImage);
        }
    }

    /**
     * Deletes home background image and posts and posts an undoable operation.
     */
    public deleteBackgroundImage() {
        const selectedLevel: Level = this.home.getSelectedLevel();
        let oldImage: BackgroundImage;
        if (selectedLevel != null){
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
    public zoomOut() {
        const planController: PlanController = this.getPlanController();
        const newScale: number = Math.fround(planController.getScale() / 1.5);
        planController.setScale(newScale);
        planController.getView().makeSelectionVisible();
    }

    /**
     * Zooms in in plan.
     */
    public zoomIn() {
        const planController: PlanController = this.getPlanController();
        const newScale: number = Math.fround(planController.getScale() * 1.5);
        planController.setScale(newScale);
        planController.getView().makeSelectionVisible();
    }

    /**
     * Prompts a name for the current camera and stores it in home.
     */
    public storeCamera() {
        const now: string = new Date().toLocaleDateString(this.preferences.getLanguage().replace('_', '-'));
        const name: string = this.getView().showStoreCameraDialog(now);
        if (name != null){
            this.getHomeController3D().storeCamera(name);
        }
    }

    /**
     * Prompts stored cameras in home to be deleted and deletes the ones selected by the user.
     */
    public deleteCameras() {
        const deletedCameras: Array<Camera> = this.getView().showDeletedCamerasDialog();
        if (deletedCameras != null){
            this.getHomeController3D().deleteCameras(deletedCameras);
        }
    }

    /**
     * Detaches the given <code>view</code> from home view.
     * @param {Object} view
     */
    public detachView(view: View) {
        if (view != null){
            this.getView().detachView(view);
            this.notUndoableModifications = true;
            this.home.setModified(true);
        }
    }

    /**
     * Attaches the given <code>view</code> to home view.
     * @param {Object} view
     */
    public attachView(view: View) {
        if (view != null){
            this.getView().attachView(view);
            this.notUndoableModifications = true;
            this.home.setModified(true);
        }
    }

    public help()
    {
    }


    /**
     * Displays about dialog.
     */
    public about() {
        this.getView().showAboutDialog();
    }

    /**
     * Controls the change of value of a visual property in home.
     * @deprecated {@link #setVisualProperty(String, Object) setVisualProperty} should be replaced by a call to
     * {@link #setHomeProperty(String, String)} to ensure the property can be easily saved and read.
     * @param {string} propertyName
     * @param {Object} propertyValue
     */
    public setVisualProperty(propertyName: string, propertyValue: any) {
        this.home.setVisualProperty(propertyName, propertyValue);
    }

    /**
     * Controls the change of value of a property in home.
     * @param {string} propertyName
     * @param {string} propertyValue
     */
    public setHomeProperty(propertyName: string, propertyValue: string) {
        this.home.setProperty(propertyName, propertyValue);
    }
}
HomeController["__class"] = "com.eteks.sweethome3d.viewcontroller.HomeController";
HomeController["__interfaces"] = ["com.eteks.sweethome3d.viewcontroller.Controller"];



namespace HomeController {

    /**
     * Super class of catalog listeners that writes preferences each time a piece of furniture or a texture
     * is deleted or added in furniture or textures catalog.
     * @class
     */
    export abstract class UserPreferencesChangeListener {
        static writingPreferences: Array<any>; public static writingPreferences_$LI$(): Array<any> { if (UserPreferencesChangeListener.writingPreferences == null) { UserPreferencesChangeListener.writingPreferences = <any>([]); }  return UserPreferencesChangeListener.writingPreferences; }

        public writePreferences(controller: HomeController) {
            if (!/* contains */(UserPreferencesChangeListener.writingPreferences_$LI$().indexOf(<any>(controller.preferences)) >= 0)){
                /* add */((s, e) => { if(s.indexOf(e)==-1) { s.push(e); return true; } else { return false; } })(UserPreferencesChangeListener.writingPreferences_$LI$(), controller.preferences);
                controller.getView().invokeLater(() => {
                    try {
                        controller.preferences.write();
                        /* remove */(a => { let index = a.indexOf(controller.preferences); if(index>=0) { a.splice(index, 1); return true; } else { return false; }})(UserPreferencesChangeListener.writingPreferences_$LI$());
                    } catch(ex) {
                        if (!(ex instanceof RecorderException)){
                            throw ex;
                        }
                        controller.getView().showError(controller.preferences.getLocalizedString(HomeController, "savePreferencesError"));
                    }
                });
            }
        }

        constructor() {
        }
    }
    UserPreferencesChangeListener["__class"] = "com.eteks.sweethome3d.viewcontroller.HomeController.UserPreferencesChangeListener";


    /**
     * Preferences property listener bound to this component with a weak reference to avoid
     * strong link between preferences and this component.
     * @param {HomeController} homeController
     * @class
     */
    export class LanguageChangeListener {
        homeController: HomeController;

        public constructor(homeController: HomeController) {
            if (this.homeController === undefined) { this.homeController = null; }
            this.homeController = <any>(homeController);
        }

        public propertyChange(ev: PropertyChangeEvent) {
            const homeController: HomeController = /* get */this.homeController;
            if (homeController == null){
                (ev.getSource()).removePropertyChangeListener("LANGUAGE", this);
            } else {
                homeController.getView().setUndoRedoName(homeController.undoManager.canUndo() ? homeController.undoManager.getUndoPresentationName() : null, homeController.undoManager.canRedo() ? homeController.undoManager.getRedoPresentationName() : null);
            }
        }
    }
    LanguageChangeListener["__class"] = "com.eteks.sweethome3d.viewcontroller.HomeController.LanguageChangeListener";


    /**
     * Undoable edit for level modification.
     * @extends LocalizedUndoableEdit
     * @class
     */
    export class LevelModificationUndoableEdit extends LocalizedUndoableEdit {
        home: Home;

        oldSelectedLevel: Level;

        selectedLevel: Level;

        selectedItems: Selectable[];

        allLevelsSelection: boolean;

        constructor(home: Home, preferences: any, oldSelectedLevel: Level, selectedLevel: Level, selectedItems: Selectable[], allLevelsSelection: boolean) {
            super(preferences, HomeController, "undoDropName");
            if (this.home === undefined) { this.home = null; }
            if (this.oldSelectedLevel === undefined) { this.oldSelectedLevel = null; }
            if (this.selectedLevel === undefined) { this.selectedLevel = null; }
            if (this.selectedItems === undefined) { this.selectedItems = null; }
            if (this.allLevelsSelection === undefined) { this.allLevelsSelection = false; }
            this.home = home;
            this.oldSelectedLevel = oldSelectedLevel;
            this.selectedLevel = selectedLevel;
            this.selectedItems = selectedItems;
            this.allLevelsSelection = allLevelsSelection;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            if (this.allLevelsSelection){
                this.home.setAllLevelsSelection(this.allLevelsSelection);
            } else {
                this.home.setSelectedLevel(this.oldSelectedLevel);
            }
            this.home.setSelectedItems(/* asList */this.selectedItems.slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.home.setSelectedLevel(this.selectedLevel);
        }
    }
    LevelModificationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.HomeController.LevelModificationUndoableEdit";
    LevelModificationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for dropping end.
     * @param {Home} home
     * @param {UserPreferences} preferences
     * @param {com.eteks.sweethome3d.model.HomePieceOfFurniture[]} importedFurniture
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class DroppingEndUndoableEdit extends LocalizedUndoableEdit {
        home: Home;

        importedFurniture: HomePieceOfFurniture[];

        public constructor(home: Home, preferences: any, importedFurniture: HomePieceOfFurniture[]) {
            super(preferences, HomeController, "undoDropName");
            if (this.home === undefined) { this.home = null; }
            if (this.importedFurniture === undefined) { this.importedFurniture = null; }
            this.home = home;
            this.importedFurniture = importedFurniture;
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.home.setSelectedItems(/* asList */this.importedFurniture.slice(0));
        }
    }
    DroppingEndUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.HomeController.DroppingEndUndoableEdit";
    DroppingEndUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for pasting style end.
     * @param {Home} home
     * @param {UserPreferences} preferences
     * @param {com.eteks.sweethome3d.model.Selectable[]} selectedItems
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class PastingStyleEndUndoableEdit extends LocalizedUndoableEdit {
        home: Home;

        selectedItems: Selectable[];

        public constructor(home: Home, preferences: any, selectedItems: Selectable[]) {
            super(preferences, HomeController, "undoPasteStyleName");
            if (this.home === undefined) { this.home = null; }
            if (this.selectedItems === undefined) { this.selectedItems = null; }
            this.home = home;
            this.selectedItems = selectedItems;
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.home.setSelectedItems(/* asList */this.selectedItems.slice(0));
        }
    }
    PastingStyleEndUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.HomeController.PastingStyleEndUndoableEdit";
    PastingStyleEndUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for toggling background image visibility.
     * @extends LocalizedUndoableEdit
     * @class
     */
    export class BackgroundImageVisibilityTogglingUndoableEdit extends LocalizedUndoableEdit {
        home: Home;

        selectedLevel: Level;

        constructor(home: Home, preferences: any, presentationName: string, selectedLevel: Level) {
            super(preferences, HomeController, presentationName);
            if (this.home === undefined) { this.home = null; }
            if (this.selectedLevel === undefined) { this.selectedLevel = null; }
            this.home = home;
            this.selectedLevel = selectedLevel;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.home.setSelectedLevel(this.selectedLevel);
            HomeController.doToggleBackgroundImageVisibility(this.home);
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.home.setSelectedLevel(this.selectedLevel);
            HomeController.doToggleBackgroundImageVisibility(this.home);
        }
    }
    BackgroundImageVisibilityTogglingUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.HomeController.BackgroundImageVisibilityTogglingUndoableEdit";
    BackgroundImageVisibilityTogglingUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for background image deletion.
     * @extends LocalizedUndoableEdit
     * @class
     */
    export class BackgroundImageDeletionUndoableEdit extends LocalizedUndoableEdit {
        home: Home;

        selectedLevel: Level;

        oldImage: BackgroundImage;

        constructor(home: Home, preferences: any, selectedLevel: Level, oldImage: BackgroundImage) {
            super(preferences, HomeController, "undoDeleteBackgroundImageName");
            if (this.home === undefined) { this.home = null; }
            if (this.selectedLevel === undefined) { this.selectedLevel = null; }
            if (this.oldImage === undefined) { this.oldImage = null; }
            this.home = home;
            this.oldImage = oldImage;
            this.selectedLevel = selectedLevel;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.home.setSelectedLevel(this.selectedLevel);
            if (this.selectedLevel != null){
                this.selectedLevel.setBackgroundImage(this.oldImage);
            } else {
                this.home.setBackgroundImage(this.oldImage);
            }
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.home.setSelectedLevel(this.selectedLevel);
            if (this.selectedLevel != null){
                this.selectedLevel.setBackgroundImage(null);
            } else {
                this.home.setBackgroundImage(null);
            }
        }
    }
    BackgroundImageDeletionUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.HomeController.BackgroundImageDeletionUndoableEdit";
    BackgroundImageDeletionUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Furniture catalog listener that writes preferences each time a piece of furniture
     * is deleted or added in furniture catalog. This listener is bound to this controller
     * with a weak reference to avoid strong link between catalog and this controller.
     * @param {HomeController} homeController
     * @class
     * @extends HomeController.UserPreferencesChangeListener
     */
    export class FurnitureCatalogChangeListener extends HomeController.UserPreferencesChangeListener {
        homeController: HomeController;

        public constructor(homeController: HomeController) {
            super();
            if (this.homeController === undefined) { this.homeController = null; }
            this.homeController = <any>(homeController);
        }

        public collectionChanged(ev: CollectionEvent<CatalogPieceOfFurniture>) {
            const controller: HomeController = /* get */this.homeController;
            if (controller == null){
                (<FurnitureCatalog>ev.getSource()).removeFurnitureListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(this)));
            } else {
                this.writePreferences(controller);
            }
        }
    }
    FurnitureCatalogChangeListener["__class"] = "com.eteks.sweethome3d.viewcontroller.HomeController.FurnitureCatalogChangeListener";
    FurnitureCatalogChangeListener["__interfaces"] = ["com.eteks.sweethome3d.model.CollectionListener"];



    /**
     * Textures catalog listener that writes preferences each time a texture
     * is deleted or added in textures catalog. This listener is bound to this controller
     * with a weak reference to avoid strong link between catalog and this controller.
     * @param {HomeController} homeController
     * @class
     * @extends HomeController.UserPreferencesChangeListener
     */
    export class TexturesCatalogChangeListener extends HomeController.UserPreferencesChangeListener {
        homeController: HomeController;

        public constructor(homeController: HomeController) {
            super();
            if (this.homeController === undefined) { this.homeController = null; }
            this.homeController = <any>(homeController);
        }

        public collectionChanged(ev: CollectionEvent<CatalogTexture>) {
            const controller: HomeController = /* get */this.homeController;
            if (controller == null){
                (<TexturesCatalog>ev.getSource()).removeTexturesListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(this)));
            } else {
                this.writePreferences(controller);
            }
        }
    }
    TexturesCatalogChangeListener["__class"] = "com.eteks.sweethome3d.viewcontroller.HomeController.TexturesCatalogChangeListener";
    TexturesCatalogChangeListener["__interfaces"] = ["com.eteks.sweethome3d.model.CollectionListener"];



    /**
     * Properties listener that writes preferences each time the value of one of its properties changes.
     * This listener is bound to this controller with a weak reference to avoid strong link
     * between catalog and this controller.
     * @param {HomeController} homeController
     * @class
     * @extends HomeController.UserPreferencesChangeListener
     */
    export class UserPreferencesPropertiesChangeListener extends HomeController.UserPreferencesChangeListener {
        homeController: HomeController;

        public constructor(homeController: HomeController) {
            super();
            if (this.homeController === undefined) { this.homeController = null; }
            this.homeController = <any>(homeController);
        }

        public propertyChange(ev: PropertyChangeEvent) {
            const controller: HomeController = /* get */this.homeController;
            if (controller == null){
                (ev.getSource()).removePropertyChangeListener(/* valueOf */ev.getPropertyName(), this);
            } else {
                this.writePreferences(controller);
            }
        }
    }
    UserPreferencesPropertiesChangeListener["__class"] = "com.eteks.sweethome3d.viewcontroller.HomeController.UserPreferencesPropertiesChangeListener";


    export class HomeController$0 extends javax.swing.undo.UndoableEditSupport {
        public __parent: any;
        /**
         * 
         * @param {Object} edit
         */
        _postEdit(edit: javax.swing.undo.UndoableEdit) {
            if (!(edit != null && edit instanceof <any>javax.swing.undo.CompoundEdit) || edit.isSignificant()){
                super._postEdit(edit);
            }
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
        }
    }


    export class HomeController$1 implements SelectionListener {
        public __parent: any;
        public selectionChanged(ev: SelectionEvent) {
            this.__parent.enableActionsBoundToSelection();
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }
    HomeController$1["__interfaces"] = ["com.eteks.sweethome3d.model.SelectionListener"];



    export class HomeController$2 implements SelectionListener {
        public __parent: any;
        public selectionChanged(ev: SelectionEvent) {
            this.__parent.enableActionsBoundToSelection();
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }
    HomeController$2["__interfaces"] = ["com.eteks.sweethome3d.model.SelectionListener"];



    export class HomeController$3 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            this.__parent.getView().setEnabled(HomeView.ActionType.SORT_HOME_FURNITURE_BY_DESCENDING_ORDER, ev.getNewValue() != null);
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }


    export class HomeController$4 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            this.__parent.enableBackgroungImageActions(this.__parent.getView(), <BackgroundImage>ev.getNewValue());
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }


    export class HomeController$5 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            this.__parent.notUndoableModifications = true;
            this.__parent.home.setModified(true);
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }


    export class HomeController$6 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            if (this.__parent.home.getEnvironment().getPhotoAspectRatio() !== AspectRatio.VIEW_3D_RATIO){
                this.notUndoableModificationListener.propertyChange(ev);
            }
        }

        constructor(__parent: any, private notUndoableModificationListener: any) {
            this.__parent = __parent;
        }
    }


    export class HomeController$7 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            if ((ev.getPropertyName() === /* name */"TIME") || (ev.getPropertyName() === /* name */"LENS")){
                this.notUndoableModificationListener.propertyChange(ev);
            }
        }

        constructor(__parent: any, private notUndoableModificationListener: any) {
            this.__parent = __parent;
        }
    }


    export class HomeController$8 implements javax.swing.event.UndoableEditListener {
        public __parent: any;
        public undoableEditHappened(ev: javax.swing.event.UndoableEditEvent) {
            const view: HomeView = this.__parent.getView();
            view.setEnabled(HomeView.ActionType.UNDO, !this.__parent.getPlanController().isModificationState());
            view.setEnabled(HomeView.ActionType.REDO, false);
            view.setUndoRedoName(ev.getEdit().getUndoPresentationName(), null);
            this.__parent.saveUndoLevel++;
            this.__parent.home.setModified(true);
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }
    HomeController$8["__interfaces"] = ["javax.swing.event.UndoableEditListener"];



    export class HomeController$9 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            if (!this.__parent.home.isModified()){
                this.__parent.saveUndoLevel = 0;
                this.__parent.notUndoableModifications = false;
            }
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }


    export class HomeController$10 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            if (/* name */"VISIBLE" === ev.getPropertyName()){
                this.__parent.enableSelectAllAction();
            }
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }


    export class HomeController$11 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            this.__parent.getView().setEnabled(HomeView.ActionType.MODIFY_OBSERVER, this.__parent.home.getCamera() === this.__parent.home.getObserverCamera());
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }


    export class HomeController$12 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            const selectedLevel: Level = this.__parent.home.getSelectedLevel();
            if (!this.__parent.home.isAllLevelsSelection()){
                const selectedItemsAtLevel: Array<Selectable> = <any>([]);
                {
                    let array = this.__parent.home.getSelectedItems();
                    for(let index = 0; index < array.length; index++) {
                        let item = array[index];
                        {
                            if (!(item != null && (item.constructor != null && item.constructor["__interfaces"] != null && item.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Elevatable") >= 0)) || (<Elevatable><any>item).isAtLevel(selectedLevel)){
                                /* add */(selectedItemsAtLevel.push(item)>0);
                            }
                        }
                    }
                }
                this.__parent.home.setSelectedItems(selectedItemsAtLevel);
            }
            const view: HomeView = this.__parent.getView();
            this.__parent.enableCreationToolsActions(view);
            this.__parent.enableBackgroungImageActions(view, selectedLevel == null ? this.__parent.home.getBackgroundImage() : selectedLevel.getBackgroundImage());
            this.__parent.enableLevelActions(view);
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }


    export class HomeController$13 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            if (/* name */"BACKGROUND_IMAGE" === ev.getPropertyName()){
                this.__parent.enableBackgroungImageActions(this.__parent.getView(), <BackgroundImage>ev.getNewValue());
            } else if (/* name */"VIEWABLE" === ev.getPropertyName()){
                this.__parent.enableCreationToolsActions(this.__parent.getView());
                this.__parent.enableActionsBoundToSelection();
                if (!<boolean>ev.getNewValue()){
                    const mode: PlanController.Mode = this.__parent.getPlanController().getMode();
                    if (mode !== PlanController.Mode.SELECTION_$LI$() && mode !== PlanController.Mode.PANNING_$LI$()){
                        this.__parent.getPlanController().setMode(PlanController.Mode.SELECTION_$LI$());
                    }
                }
            }
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }


    export class HomeController$14 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            const emptyStoredCameras: boolean = /* isEmpty */(this.__parent.home.getStoredCameras().length == 0);
            this.__parent.getView().setEnabled(HomeView.ActionType.DELETE_POINTS_OF_VIEW, !emptyStoredCameras);
            this.__parent.getView().setEnabled(HomeView.ActionType.CREATE_PHOTOS_AT_POINTS_OF_VIEW, !emptyStoredCameras);
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }


    export class HomeController$15 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            this.__parent.enableActionsBoundToSelection();
            this.__parent.enableSelectAllAction();
            const view: HomeView = this.__parent.getView();
            this.__parent.enableLevelActions(view);
            const modificationState: boolean = this.__parent.getPlanController().isModificationState();
            if (modificationState){
                view.setEnabled(HomeView.ActionType.PASTE, false);
                view.setEnabled(HomeView.ActionType.UNDO, false);
                view.setEnabled(HomeView.ActionType.REDO, false);
            } else {
                this.__parent.enablePasteAction();
                view.setEnabled(HomeView.ActionType.UNDO, this.__parent.undoManager.canUndo());
                view.setEnabled(HomeView.ActionType.REDO, this.__parent.undoManager.canRedo());
            }
            view.setEnabled(HomeView.ActionType.LOCK_BASE_PLAN, !modificationState);
            view.setEnabled(HomeView.ActionType.UNLOCK_BASE_PLAN, !modificationState);
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }


    export class HomeController$16 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            this.__parent.enableActionsBoundToSelection();
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }


    export class HomeController$17 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            this.__parent.enableZoomActions();
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }

}


