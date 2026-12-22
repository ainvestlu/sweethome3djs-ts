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
 * A MVC controller for the furniture catalog.
 * @author Emmanuel Puybaret
 */
class FurnitureCatalogController implements Controller {
    public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.FurnitureCatalogController";

    public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.viewcontroller.Controller"];

    private readonly catalog: FurnitureCatalog;

    private readonly preferences: UserPreferences | null;

    private readonly viewFactory: ViewFactory;

    private readonly contentManager: ContentManager | null;

    private readonly selectionListeners: SelectionListener[] = [];

    private selectedFurniture: CatalogPieceOfFurniture[] = [];

    /** Package-private in Java: the preferences listener forgets the view (FurnitureCatalogViewChangeListener). */
    catalogView: View | null = null;

    /**
     * Creates a controller of the furniture catalog view.
     * @param catalog the furniture catalog of the application
     * @param viewFactory a factory able to create the furniture view managed by this controller
     * @java FurnitureCatalogController(com.eteks.sweethome3d.model.FurnitureCatalog,com.eteks.sweethome3d.viewcontroller.ViewFactory)
     */
    public constructor(...args: FurnitureCatalogController.ViewFactoryArguments);
    /**
     * Creates a controller of the furniture catalog view.
     * @param catalog the furniture catalog of the application
     * @param preferences application user preferences
     * @param viewFactory a factory able to create the furniture view managed by this controller
     * @param contentManager content manager for furniture import
     * @java FurnitureCatalogController(com.eteks.sweethome3d.model.FurnitureCatalog,com.eteks.sweethome3d.model.UserPreferences,com.eteks.sweethome3d.viewcontroller.ViewFactory,com.eteks.sweethome3d.viewcontroller.ContentManager)
     */
    public constructor(...args: FurnitureCatalogController.PreferencesArguments);
    public constructor(...args: FurnitureCatalogController.Arguments) {
        // form 2 (docs/AUDIT.md): the two-argument shape is this(catalog, null, viewFactory, null) (FCC:56-58)
        if (args.length === 2) {
            const [catalog, viewFactory] = args;
            this.catalog = catalog;
            this.preferences = null;
            this.viewFactory = viewFactory;
            this.contentManager = null;
        } else {
            const [catalog, preferences, viewFactory, contentManager] = args;
            this.catalog = catalog;
            this.preferences = preferences;
            this.viewFactory = viewFactory;
            this.contentManager = contentManager;
        }
        this.catalog.addFurnitureListener(new FurnitureCatalogController.FurnitureCatalogChangeListener(this));
        if (this.preferences != null) {
            this.preferences.addPropertyChangeListener("FURNITURE_CATALOG_VIEWED_IN_TREE",
                new FurnitureCatalogController.FurnitureCatalogViewChangeListener(this));
        }
    }

    /** Returns the view associated with this controller. */
    public getView(): View {
        if (this.catalogView == null) {
            this.catalogView = this.viewFactory.createFurnitureCatalogView(this.catalog, this.preferences, this);
        }
        return this.catalogView;
    }

    /** Adds the selection <code>listener</code> in parameter to this controller. */
    public addSelectionListener(listener: SelectionListener): void {
        this.selectionListeners.push(listener);
    }

    /** Removes the selection <code>listener</code> in parameter from this controller. */
    public removeSelectionListener(listener: SelectionListener): void {
        const index = this.selectionListeners.indexOf(listener);
        if (index >= 0) {
            this.selectionListeners.splice(index, 1);
        }
    }

    /** Returns a list of the selected furniture in catalog. */
    public getSelectedFurniture(): CatalogPieceOfFurniture[] {
        return this.selectedFurniture.slice(0);
    }

    /** Updates the selected furniture in catalog and notifies listeners selection change. */
    public setSelectedFurniture(selectedFurniture: CatalogPieceOfFurniture[]): void {
        this.selectedFurniture = selectedFurniture.slice(0);
        if (this.selectionListeners.length !== 0) {
            const selectionEvent = new SelectionEvent(this, this.getSelectedFurniture());
            // Work on a copy of selectionListeners to ensure a listener can modify safely listeners list
            const listeners = this.selectionListeners.slice(0);
            for (const listener of listeners) {
                listener.selectionChanged(selectionEvent);
            }
        }
    }

    /** Removes <code>piece</code> from selected furniture (private in Java: the catalog listener calls it). */
    public deselectPieceOfFurniture(piece: CatalogPieceOfFurniture): void {
        const pieceSelectionIndex = this.selectedFurniture.indexOf(piece);
        if (pieceSelectionIndex !== -1) {
            const selectedItems = this.getSelectedFurniture();
            selectedItems.splice(pieceSelectionIndex, 1);
            this.setSelectedFurniture(selectedItems);
        }
    }

    /** Displays the wizard that helps to change the selected piece of furniture. */
    public modifySelectedFurniture(): void {
        if (this.preferences != null) {
            if (this.selectedFurniture.length > 0) {
                const piece = this.selectedFurniture[0];
                if (piece.isModifiable()) {
                    const addedFurnitureListener = new FurnitureCatalogController.AddedFurnitureSelector(this);
                    this.preferences.getFurnitureCatalog().addFurnitureListener(addedFurnitureListener);
                    const catalog = this.preferences.getFurnitureCatalog();
                    const wizard = new ImportedFurnitureWizardController(piece, this.preferences, this.viewFactory, this.contentManager);
                    // Java's displayView blocks: the browser's returns at once, so the two statements that follow it in Java run when the
                    // wizard is closed (queued before displayView, so that a view that closes at once runs them too)
                    wizard.afterViewClosed(() => {
                        addedFurnitureListener.selectAddedFurniture();
                        catalog.removeFurnitureListener(addedFurnitureListener);
                    });
                    wizard.displayView(this.getView());
                }
            }
        }
    }

    /** Displays the wizard that helps to import furniture to catalog. */
    public importFurniture(): void {
        if (this.preferences != null) {
            const addedFurnitureListener = new FurnitureCatalogController.AddedFurnitureSelector(this);
            this.preferences.getFurnitureCatalog().addFurnitureListener(addedFurnitureListener);
            const catalog = this.preferences.getFurnitureCatalog();
            const wizard = new ImportedFurnitureWizardController(this.preferences, this.viewFactory, this.contentManager);
            // Java's displayView blocks: the browser's returns at once, so the two statements that follow it in Java run when the
            // wizard is closed (queued before displayView, so that a view that closes at once runs them too)
            wizard.afterViewClosed(() => {
                addedFurnitureListener.selectAddedFurniture();
                catalog.removeFurnitureListener(addedFurnitureListener);
            });
            wizard.displayView(this.getView());
        }
    }

    /** Displays the wizard that helps to import furniture to catalog (private in Java: <code>dropFiles</code> calls it). */
    private importFurnitureModel(modelName: string | null): void {
        if (this.preferences != null) {
            new ImportedFurnitureWizardController(modelName, this.preferences, this.viewFactory, this.contentManager).displayView(this.getView());
        }
    }

    /** Deletes selected catalog furniture. */
    public deleteSelection(): void {
        for (const piece of this.selectedFurniture) {
            if (piece.isModifiable()) {
                this.catalog.delete(piece);
            }
        }
    }

    /** Adds dropped files to catalog. */
    public dropFiles(importableModels: (string | null)[]): void {
        if (this.preferences == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.UserPreferences.getFurnitureCatalog()" because "this.preferences" is null');
        }
        const addedFurnitureListener = new FurnitureCatalogController.AddedFurnitureSelector(this);
        this.preferences.getFurnitureCatalog().addFurnitureListener(addedFurnitureListener);
        // Import furniture
        for (const model of importableModels) {
            this.importFurnitureModel(model);
        }
        addedFurnitureListener.selectAddedFurniture();
        this.preferences.getFurnitureCatalog().removeFurnitureListener(addedFurnitureListener);
    }
}

namespace FurnitureCatalogController {
    /** FCC:56. */
    export type ViewFactoryArguments = [catalog: FurnitureCatalog, viewFactory: ViewFactory];

    /** FCC:68. */
    export type PreferencesArguments = [catalog: FurnitureCatalog, preferences: UserPreferences | null, viewFactory: ViewFactory,
        contentManager: ContentManager | null];

    /** The arguments of any of the constructors. */
    export type Arguments = ViewFactoryArguments | PreferencesArguments;

    /**
     * Furniture catalog listener that deselects a piece removed from catalog. Java holds the controller by a weak reference and
     * removes the listener once it is collected: the core holds it strongly.
     */
    export class FurnitureCatalogChangeListener implements CollectionListenerObject<CatalogPieceOfFurniture> {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.FurnitureCatalogController.FurnitureCatalogChangeListener";

        public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.model.CollectionListener"];

        furnitureCatalogController: FurnitureCatalogController;

        public constructor(furnitureCatalogController: FurnitureCatalogController) {
            this.furnitureCatalogController = furnitureCatalogController;
        }

        public collectionChanged(ev: CollectionEvent<CatalogPieceOfFurniture>): void {
            if (ev.getType() === CollectionEvent.Type.DELETE) {
                this.furnitureCatalogController.deselectPieceOfFurniture(ev.getItem());
            }
        }
    }

    /** Preferences listener that reset view when furniture catalog view should change (weak reference, as above). */
    export class FurnitureCatalogViewChangeListener {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.FurnitureCatalogController.FurnitureCatalogViewChangeListener";

        controller: FurnitureCatalogController;

        public constructor(controller: FurnitureCatalogController) {
            this.controller = controller;
        }

        public propertyChange(ev: PropertyChangeEvent): void {
            // Forgot current view and create a new one at next getView call
            this.controller.catalogView = null;
        }
    }

    /** Listener that keeps track of the furniture added to catalog (an inner class in Java: <code>__parent</code> is the controller). */
    export class AddedFurnitureSelector implements CollectionListenerObject<CatalogPieceOfFurniture> {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.FurnitureCatalogController.AddedFurnitureSelector";

        public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.model.CollectionListener"];

        private readonly __parent: FurnitureCatalogController;

        private readonly addedFurniture: CatalogPieceOfFurniture[] = [];

        public constructor(__parent: FurnitureCatalogController) {
            this.__parent = __parent;
        }

        public collectionChanged(ev: CollectionEvent<CatalogPieceOfFurniture>): void {
            if (ev.getType() === CollectionEvent.Type.ADD) {
                this.addedFurniture.push(ev.getItem());
            }
        }

        public selectAddedFurniture(): void {
            if (this.addedFurniture.length > 0) {
                this.__parent.setSelectedFurniture(this.addedFurniture);
            }
        }
    }
}
