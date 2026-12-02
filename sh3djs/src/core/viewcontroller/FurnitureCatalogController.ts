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
 * Creates a controller of the furniture catalog view.
 * @param {FurnitureCatalog} catalog the furniture catalog of the application
 * @param {UserPreferences} preferences application user preferences
 * @param {Object} viewFactory a factory able to create the furniture view managed by this controller
 * @param {Object} contentManager content manager for furniture import
 * @class
 * @author Emmanuel Puybaret
 */
class FurnitureCatalogController implements Controller {
    /*private*/ catalog: FurnitureCatalog;

    /*private*/ preferences: any;

    /*private*/ viewFactory: ViewFactory;

    /*private*/ contentManager: ContentManager;

    /*private*/ selectionListeners: Array<SelectionListener> = [];

    /*private*/ selectedFurniture: Array<CatalogPieceOfFurniture> = [];

    /*private*/ catalogView: View = null;

    /**
     * Creates a controller of the furniture catalog view.
     * @param {FurnitureCatalog} catalog the furniture catalog of the application
     * @param {Object} viewFactory a factory able to create the furniture view managed by this controller
     * @java FurnitureCatalogController(com.eteks.sweethome3d.model.FurnitureCatalog,com.eteks.sweethome3d.viewcontroller.ViewFactory)
     */
    public constructor(catalog: FurnitureCatalog, viewFactory: ViewFactory);
    /**
     * Creates a controller of the furniture catalog view.
     * @param {FurnitureCatalog} catalog the furniture catalog of the application
     * @param {UserPreferences} preferences application user preferences
     * @param {Object} viewFactory a factory able to create the furniture view managed by this controller
     * @param {Object} contentManager content manager for furniture import
     * @java FurnitureCatalogController(com.eteks.sweethome3d.model.FurnitureCatalog,com.eteks.sweethome3d.model.UserPreferences,com.eteks.sweethome3d.viewcontroller.ViewFactory,com.eteks.sweethome3d.viewcontroller.ContentManager)
     */
    public constructor(catalog: FurnitureCatalog, preferences: any, viewFactory: ViewFactory, contentManager: ContentManager);
    public constructor(catalog: FurnitureCatalog, preferencesOrViewFactory: any, viewFactory?: ViewFactory, contentManager?: ContentManager) {
        // form 2 (docs/AUDIT.md): the two-argument shape is this(catalog, null, viewFactory, null) (FCC:56-58)
        if (arguments.length === 2) {
            this.preferences = null;
            this.viewFactory = preferencesOrViewFactory;
            this.contentManager = null;
        } else {
            this.preferences = preferencesOrViewFactory;
            this.viewFactory = viewFactory;
            this.contentManager = contentManager;
        }
        this.catalog = catalog;
        this.catalog.addFurnitureListener(new FurnitureCatalogController.FurnitureCatalogChangeListener(this));
        if (this.preferences != null) {
            this.preferences.addPropertyChangeListener("FURNITURE_CATALOG_VIEWED_IN_TREE", new FurnitureCatalogController.FurnitureCatalogViewChangeListener(this));
        }
    }

    /**
     * Returns the view associated with this controller.
     * @return {Object}
     */
    public getView(): View {
        if (this.catalogView == null){
            this.catalogView = this.viewFactory.createFurnitureCatalogView(this.catalog, this.preferences, this);
        }
        return this.catalogView;
    }

    /**
     * Adds the selection <code>listener</code> in parameter to this controller.
     * @param {Object} listener
     */
    public addSelectionListener(listener: SelectionListener) {
        /* add */(this.selectionListeners.push(listener)>0);
    }

    /**
     * Removes the selection <code>listener</code> in parameter from this controller.
     * @param {Object} listener
     */
    public removeSelectionListener(listener: SelectionListener) {
        const index = this.selectionListeners.indexOf(listener);
        if (index >= 0) {
            this.selectionListeners.splice(index, 1);
        }
    }

    /**
     * Returns a list of the selected furniture in catalog.
     * @return {CatalogPieceOfFurniture[]}
     */
    public getSelectedFurniture(): Array<CatalogPieceOfFurniture> {
        return /* unmodifiableList */this.selectedFurniture.slice(0);
    }

    /**
     * Updates the selected furniture in catalog and notifies listeners selection change.
     * @param {CatalogPieceOfFurniture[]} selectedFurniture
     */
    public setSelectedFurniture(selectedFurniture: Array<CatalogPieceOfFurniture>) {
        this.selectedFurniture = <any>(selectedFurniture.slice(0));
        if (!/* isEmpty */(this.selectionListeners.length == 0)){
            const selectionEvent: SelectionEvent = new SelectionEvent(this, this.getSelectedFurniture());
            const listeners: SelectionListener[] = /* toArray */this.selectionListeners.slice(0);
            for(let index = 0; index < listeners.length; index++) {
                let listener = listeners[index];
                {
                    listener.selectionChanged(selectionEvent);
                }
            }
        }
    }

    /**
     * Removes <code>piece</code> from selected furniture.
     * @param {CatalogPieceOfFurniture} piece
     * @private
     */
    deselectPieceOfFurniture(piece: CatalogPieceOfFurniture) {
        const pieceSelectionIndex: number = this.selectedFurniture.indexOf(piece);
        if (pieceSelectionIndex !== -1){
            const selectedItems: Array<CatalogPieceOfFurniture> = <any>(this.getSelectedFurniture().slice(0));
            /* remove */selectedItems.splice(pieceSelectionIndex, 1)[0];
            this.setSelectedFurniture(selectedItems);
        }
    }

    /**
     * Displays the wizard that helps to change the selected piece of furniture.
     */
    public modifySelectedFurniture() {
        if (this.preferences != null){
            if (/* size */(<number>this.selectedFurniture.length) > 0){
                const piece: CatalogPieceOfFurniture = /* get */this.selectedFurniture[0];
                if (piece.isModifiable()){
                    const addedFurnitureListener: FurnitureCatalogController.AddedFurnitureSelector = new FurnitureCatalogController.AddedFurnitureSelector(this);
                    this.preferences.getFurnitureCatalog().addFurnitureListener(addedFurnitureListener);
                    new ImportedFurnitureWizardController(piece, this.preferences, this.viewFactory, this.contentManager).displayView(this.getView());
                    addedFurnitureListener.selectAddedFurniture();
                    this.preferences.getFurnitureCatalog().removeFurnitureListener(addedFurnitureListener);
                }
            }
        }
    }

    /**
     * Displays the wizard that helps to import furniture to catalog.
     */
    public importFurniture() {
        if (this.preferences != null){
            const addedFurnitureListener: FurnitureCatalogController.AddedFurnitureSelector = new FurnitureCatalogController.AddedFurnitureSelector(this);
            this.preferences.getFurnitureCatalog().addFurnitureListener(addedFurnitureListener);
            new ImportedFurnitureWizardController(this.preferences, this.viewFactory, this.contentManager).displayView(this.getView());
            addedFurnitureListener.selectAddedFurniture();
            this.preferences.getFurnitureCatalog().removeFurnitureListener(addedFurnitureListener);
        }
    }

    /**
     * Displays the wizard that helps to import furniture to catalog (private in Java: reached by <code>dropFiles</code>).
     * @param {string} modelName
     * @private
     */
    private importFurnitureModel(modelName: string) {
        if (this.preferences != null){
            new ImportedFurnitureWizardController(modelName, this.preferences, this.viewFactory, this.contentManager).displayView(this.getView());
        }
    }

    /**
     * Deletes selected catalog furniture.
     */
    public deleteSelection() {
        for(let index = 0; index < this.selectedFurniture.length; index++) {
            let piece = this.selectedFurniture[index];
            {
                if (piece.isModifiable()){
                    this.catalog.delete(piece);
                }
            }
        }
    }

    /**
     * Adds dropped files to catalog.
     * @param {string[]} importableModels
     */
    public dropFiles(importableModels: Array<string>) {
        const addedFurnitureListener: FurnitureCatalogController.AddedFurnitureSelector = new FurnitureCatalogController.AddedFurnitureSelector(this);
        this.preferences.getFurnitureCatalog().addFurnitureListener(addedFurnitureListener);
        for(let index = 0; index < importableModels.length; index++) {
            let model = importableModels[index];
            {
                this.importFurnitureModel(model);
            }
        }
        addedFurnitureListener.selectAddedFurniture();
        this.preferences.getFurnitureCatalog().removeFurnitureListener(addedFurnitureListener);
    }
}
FurnitureCatalogController["__class"] = "com.eteks.sweethome3d.viewcontroller.FurnitureCatalogController";
FurnitureCatalogController["__interfaces"] = ["com.eteks.sweethome3d.viewcontroller.Controller"];



namespace FurnitureCatalogController {

    /**
     * Furniture catalog listener that deselects a piece removed from catalog.
     * @param {FurnitureCatalogController} furnitureCatalogController
     * @class
     */
    export class FurnitureCatalogChangeListener {
        furnitureCatalogController: FurnitureCatalogController;

        public constructor(furnitureCatalogController: FurnitureCatalogController) {
            this.furnitureCatalogController = furnitureCatalogController;
        }

        public collectionChanged(ev: CollectionEvent<CatalogPieceOfFurniture>) {
            if (ev.getType() === CollectionEvent.Type.DELETE){
                this.furnitureCatalogController.deselectPieceOfFurniture(ev.getItem());
            }
        }
    }
    FurnitureCatalogChangeListener["__class"] = "com.eteks.sweethome3d.viewcontroller.FurnitureCatalogController.FurnitureCatalogChangeListener";
    FurnitureCatalogChangeListener["__interfaces"] = ["com.eteks.sweethome3d.model.CollectionListener"];



    /**
     * Preferences listener that reset view when furniture catalog view should change.
     * @param {FurnitureCatalogController} controller
     * @class
     */
    export class FurnitureCatalogViewChangeListener {
        controller: FurnitureCatalogController;

        public constructor(controller: FurnitureCatalogController) {
            this.controller = controller;
        }

        public propertyChange(ev: PropertyChangeEvent) {
            // Forgot current view and create a new one at next getView call
            this.controller.catalogView = null;
        }
    }
    FurnitureCatalogViewChangeListener["__class"] = "com.eteks.sweethome3d.viewcontroller.FurnitureCatalogController.FurnitureCatalogViewChangeListener";


    /**
     * Listener that keeps track of the furniture added to catalog.
     * @class
     */
    export class AddedFurnitureSelector {
        public __parent: any;
        addedFurniture: Array<CatalogPieceOfFurniture>;

        public collectionChanged(ev: CollectionEvent<CatalogPieceOfFurniture>) {
            if (ev.getType() === CollectionEvent.Type.ADD){
                /* add */(this.addedFurniture.push(ev.getItem())>0);
            }
        }

        public selectAddedFurniture() {
            if (/* size */(<number>this.addedFurniture.length) > 0){
                this.__parent.setSelectedFurniture(this.addedFurniture);
            }
        }

        constructor(__parent: any) {
            this.__parent = __parent;
            this.addedFurniture = <any>([]);
        }
    }
    AddedFurnitureSelector["__class"] = "com.eteks.sweethome3d.viewcontroller.FurnitureCatalogController.AddedFurnitureSelector";
    AddedFurnitureSelector["__interfaces"] = ["com.eteks.sweethome3d.model.CollectionListener"];


}


