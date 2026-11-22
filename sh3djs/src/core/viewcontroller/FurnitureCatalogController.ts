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

    /*private*/ selectionListeners: Array<SelectionListener>;

    /*private*/ selectedFurniture: Array<CatalogPieceOfFurniture>;

    /*private*/ catalogView: View;

    public constructor(catalog?: any, preferences?: any, viewFactory?: any, contentManager?: any) {
        if (((catalog != null && catalog instanceof <any>FurnitureCatalog) || catalog === null) && ((preferences != null && preferences instanceof <any>UserPreferences) || preferences === null) && ((viewFactory != null && (viewFactory.constructor != null && viewFactory.constructor["__interfaces"] != null && viewFactory.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ViewFactory") >= 0)) || viewFactory === null) && ((contentManager != null && (contentManager.constructor != null && contentManager.constructor["__interfaces"] != null && contentManager.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ContentManager") >= 0)) || contentManager === null)) {
            let __args = arguments;
            if (this.catalog === undefined) { this.catalog = null; } 
            if (this.preferences === undefined) { this.preferences = null; } 
            if (this.viewFactory === undefined) { this.viewFactory = null; } 
            if (this.contentManager === undefined) { this.contentManager = null; } 
            if (this.selectionListeners === undefined) { this.selectionListeners = null; } 
            if (this.selectedFurniture === undefined) { this.selectedFurniture = null; } 
            if (this.catalogView === undefined) { this.catalogView = null; } 
            this.catalog = catalog;
            this.preferences = preferences;
            this.viewFactory = viewFactory;
            this.contentManager = contentManager;
            this.selectionListeners = <any>([]);
            this.selectedFurniture = /* emptyList */[];
            this.catalog.addFurnitureListener(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(new FurnitureCatalogController.FurnitureCatalogChangeListener(this)));
            if (preferences != null){
                preferences.addPropertyChangeListener("FURNITURE_CATALOG_VIEWED_IN_TREE", new FurnitureCatalogController.FurnitureCatalogViewChangeListener(this));
            }
        } else if (((catalog != null && catalog instanceof <any>FurnitureCatalog) || catalog === null) && ((preferences != null && (preferences.constructor != null && preferences.constructor["__interfaces"] != null && preferences.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ViewFactory") >= 0)) || preferences === null) && viewFactory === undefined && contentManager === undefined) {
            let __args = arguments;
            let viewFactory: any = __args[1];
            {
                let __args = arguments;
                let preferences: any = null;
                let contentManager: any = null;
                if (this.catalog === undefined) { this.catalog = null; } 
                if (this.preferences === undefined) { this.preferences = null; } 
                if (this.viewFactory === undefined) { this.viewFactory = null; } 
                if (this.contentManager === undefined) { this.contentManager = null; } 
                if (this.selectionListeners === undefined) { this.selectionListeners = null; } 
                if (this.selectedFurniture === undefined) { this.selectedFurniture = null; } 
                if (this.catalogView === undefined) { this.catalogView = null; } 
                this.catalog = catalog;
                this.preferences = preferences;
                this.viewFactory = viewFactory;
                this.contentManager = contentManager;
                this.selectionListeners = <any>([]);
                this.selectedFurniture = /* emptyList */[];
                this.catalog.addFurnitureListener(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(new FurnitureCatalogController.FurnitureCatalogChangeListener(this)));
                if (preferences != null){
                    preferences.addPropertyChangeListener("FURNITURE_CATALOG_VIEWED_IN_TREE", new FurnitureCatalogController.FurnitureCatalogViewChangeListener(this));
                }
            }
            if (this.catalog === undefined) { this.catalog = null; } 
            if (this.preferences === undefined) { this.preferences = null; } 
            if (this.viewFactory === undefined) { this.viewFactory = null; } 
            if (this.contentManager === undefined) { this.contentManager = null; } 
            if (this.selectionListeners === undefined) { this.selectionListeners = null; } 
            if (this.selectedFurniture === undefined) { this.selectedFurniture = null; } 
            if (this.catalogView === undefined) { this.catalogView = null; } 
        } else throw new Error('invalid overload');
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
        /* remove */(a => { let index = a.indexOf(listener); if(index>=0) { a.splice(index, 1); return true; } else { return false; }})(this.selectionListeners);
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
                    this.preferences.getFurnitureCatalog().addFurnitureListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(addedFurnitureListener)));
                    new ImportedFurnitureWizardController(piece, this.preferences, this.viewFactory, this.contentManager).displayView(this.getView());
                    addedFurnitureListener.selectAddedFurniture();
                    this.preferences.getFurnitureCatalog().removeFurnitureListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(addedFurnitureListener)));
                }
            }
        }
    }

    public importFurniture$() {
        if (this.preferences != null){
            const addedFurnitureListener: FurnitureCatalogController.AddedFurnitureSelector = new FurnitureCatalogController.AddedFurnitureSelector(this);
            this.preferences.getFurnitureCatalog().addFurnitureListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(addedFurnitureListener)));
            new ImportedFurnitureWizardController(this.preferences, this.viewFactory, this.contentManager).displayView(this.getView());
            addedFurnitureListener.selectAddedFurniture();
            this.preferences.getFurnitureCatalog().removeFurnitureListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(addedFurnitureListener)));
        }
    }

    public importFurniture$java_lang_String(modelName: string) {
        if (this.preferences != null){
            new ImportedFurnitureWizardController(modelName, this.preferences, this.viewFactory, this.contentManager).displayView(this.getView());
        }
    }

    /**
     * Displays the wizard that helps to import furniture to catalog.
     * @param {string} modelName
     * @private
     */
    public importFurniture(modelName?: any) {
        if (((typeof modelName === 'string') || modelName === null)) {
            return <any>this.importFurniture$java_lang_String(modelName);
        } else if (modelName === undefined) {
            return <any>this.importFurniture$();
        } else throw new Error('invalid overload');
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
        this.preferences.getFurnitureCatalog().addFurnitureListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(addedFurnitureListener)));
        for(let index = 0; index < importableModels.length; index++) {
            let model = importableModels[index];
            {
                this.importFurniture$java_lang_String(model);
            }
        }
        addedFurnitureListener.selectAddedFurniture();
        this.preferences.getFurnitureCatalog().removeFurnitureListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(addedFurnitureListener)));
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
            if (this.furnitureCatalogController === undefined) { this.furnitureCatalogController = null; }
            this.furnitureCatalogController = <any>(furnitureCatalogController);
        }

        public collectionChanged(ev: CollectionEvent<CatalogPieceOfFurniture>) {
            const controller: FurnitureCatalogController = /* get */this.furnitureCatalogController;
            if (controller == null){
                (<FurnitureCatalog>ev.getSource()).removeFurnitureListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(this)));
            } else if (ev.getType() === CollectionEvent.Type.DELETE){
                controller.deselectPieceOfFurniture(ev.getItem());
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
            if (this.controller === undefined) { this.controller = null; }
            this.controller = <any>(controller);
        }

        public propertyChange(ev: PropertyChangeEvent) {
            const controller: FurnitureCatalogController = /* get */this.controller;
            if (controller == null){
                (ev.getSource()).removePropertyChangeListener("FURNITURE_CATALOG_VIEWED_IN_TREE", this);
            } else {
                controller.catalogView = null;
            }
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


