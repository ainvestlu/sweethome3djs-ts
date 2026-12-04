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
 * A MVC controller for the home furniture table.
 * @author Emmanuel Puybaret
 */
class FurnitureController implements Controller {
    /** Not readonly: PlanController, a subclass, assigns its own (JSweet's way). */
    public static __class: string = "com.eteks.sweethome3d.viewcontroller.FurnitureController";

    public static __interfaces: string[] = ["com.eteks.sweethome3d.viewcontroller.Controller"];

    private readonly home: Home;

    private readonly preferences: UserPreferences;

    private readonly viewFactory: ViewFactory;

    private readonly contentManager: ContentManager | null;

    private readonly undoSupport: javax.swing.undo.UndoableEditSupport | null;

    private furnitureView: View | null = null;

    private leadSelectedPieceOfFurniture: HomePieceOfFurniture | null = null;

    /**
     * Creates the controller of home furniture view, with undo support when <code>undoSupport</code> is given.
     * @param home the home edited by this controller and its view
     * @param preferences the preferences of the application
     * @param viewFactory a factory able to create the furniture view managed by this controller
     * @java FurnitureController(com.eteks.sweethome3d.model.Home,com.eteks.sweethome3d.model.UserPreferences,com.eteks.sweethome3d.viewcontroller.ViewFactory)
     * @java FurnitureController(com.eteks.sweethome3d.model.Home,com.eteks.sweethome3d.model.UserPreferences,com.eteks.sweethome3d.viewcontroller.ViewFactory,com.eteks.sweethome3d.viewcontroller.ContentManager,javax.swing.undo.UndoableEditSupport)
     */
    public constructor(home: Home, preferences: UserPreferences, viewFactory: ViewFactory, contentManager: ContentManager | null = null,
                       undoSupport: javax.swing.undo.UndoableEditSupport | null = null) {
        this.home = home;
        this.preferences = preferences;
        this.viewFactory = viewFactory;
        this.undoSupport = undoSupport;
        this.contentManager = contentManager;
        this.addModelListeners();
    }

    /** Returns the view associated with this controller. */
    public getView(): View {
        // Create view lazily only once it's needed
        if (this.furnitureView == null) {
            this.furnitureView = this.viewFactory.createFurnitureView(this.home, this.preferences, this);
        }
        return this.furnitureView;
    }

    private addModelListeners(): void {
        // Add a selection listener that gets the lead selected piece in home
        this.home.addSelectionListener({
            selectionChanged: () => {
                const selectedFurniture = Home.getFurnitureSubList(this.home.getSelectedItems());
                if (selectedFurniture.length === 0) {
                    this.leadSelectedPieceOfFurniture = null;
                } else if (this.leadSelectedPieceOfFurniture == null || selectedFurniture.length === 1
                           || selectedFurniture.indexOf(this.leadSelectedPieceOfFurniture) === -1) {
                    this.leadSelectedPieceOfFurniture = selectedFurniture[0];
                }
            }
        });

        // Add listener to update base plan lock when furniture movability changes
        const furnitureChangeListener = (ev: PropertyChangeEvent): void => {
            if ("MOVABLE" === ev.getPropertyName()) {
                // Remove non movable pieces from selection when base plan is locked
                const piece = ev.getSource() as HomePieceOfFurniture;
                if (this.home.isBasePlanLocked() && this.isPieceOfFurniturePartOfBasePlan(piece)) {
                    let selectedItems: Selectable[] = this.home.getSelectedItems();
                    if (selectedItems.indexOf(piece) >= 0) {
                        selectedItems = selectedItems.slice(0);
                        selectedItems.splice(selectedItems.indexOf(piece), 1);
                        this.home.setSelectedItems(selectedItems);
                    }
                }
            }
        };
        for (const piece of this.home.getFurniture()) {
            piece.addPropertyChangeListener(furnitureChangeListener);
            if (piece instanceof HomeFurnitureGroup) {
                for (const childPiece of piece.getAllFurniture()) {
                    childPiece.addPropertyChangeListener(furnitureChangeListener);
                }
            }
        }
        this.home.addFurnitureListener((ev: CollectionEvent<HomePieceOfFurniture>): void => {
            const piece = ev.getItem();
            if (ev.getType() === CollectionEvent.Type.ADD) {
                piece.addPropertyChangeListener(furnitureChangeListener);
                if (piece instanceof HomeFurnitureGroup) {
                    for (const childPiece of piece.getAllFurniture()) {
                        childPiece.addPropertyChangeListener(furnitureChangeListener);
                    }
                }
            } else if (ev.getType() === CollectionEvent.Type.DELETE) {
                piece.removePropertyChangeListener(furnitureChangeListener);
                if (piece instanceof HomeFurnitureGroup) {
                    for (const childPiece of piece.getAllFurniture()) {
                        childPiece.removePropertyChangeListener(furnitureChangeListener);
                    }
                }
            }
        });
    }

    /**
     * Controls new furniture added to home, before <code>beforePiece</code> when it is given.
     * Once added the furniture will be selected in view
     * and undo support will receive a new undoable edit.
     * @param furniture the furniture to add.
     * @param beforePiece the piece before which the furniture will be added
     * @java addFurniture(java.util.List)
     * @java addFurniture(java.util.List,com.eteks.sweethome3d.model.HomePieceOfFurniture)
     */
    public addFurniture(furniture: HomePieceOfFurniture[], beforePiece: HomePieceOfFurniture | null = null): void {
        this.addFurnitureWithFurnitureLevels(furniture, null, null, beforePiece);
    }

    /**
     * Controls new furniture added to the given group.
     * Once added the furniture will be selected in view
     * and undo support will receive a new undoable edit.
     * @param furniture the furniture to add.
     * @param group     the group to which furniture will be added.
     */
    public addFurnitureToGroup(furniture: HomePieceOfFurniture[], group: HomeFurnitureGroup): void {
        if (group == null) {
            throw new IllegalArgumentException("Group shouldn't be null");
        }
        this.addFurnitureWithFurnitureLevels(furniture, null, group, null);
    }

    /** @java addFurniture(java.util.List,com.eteks.sweethome3d.model.Level[],com.eteks.sweethome3d.model.HomeFurnitureGroup,com.eteks.sweethome3d.model.HomePieceOfFurniture) */
    private addFurnitureWithFurnitureLevels(furniture: HomePieceOfFurniture[], furnitureLevels: Array<Level | null> | null,
                                            group: HomeFurnitureGroup | null, beforePiece: HomePieceOfFurniture | null): void {
        const oldBasePlanLocked = this.home.isBasePlanLocked();
        const allLevelsSelection = this.home.isAllLevelsSelection();
        const oldSelection = this.home.getSelectedItems();
        const newFurniture = furniture.slice(0);
        // Get indices of added furniture
        const newFurnitureIndex = new Array<number>(furniture.length);
        let insertIndex = group == null ? this.home.getFurniture().length : group.getFurniture().length;
        if (beforePiece != null) {
            let parentFurniture = this.home.getFurniture();
            group = FurnitureController.getPieceOfFurnitureGroup(beforePiece, null, parentFurniture);
            if (group != null) {
                parentFurniture = group.getFurniture();
            }
            insertIndex = parentFurniture.indexOf(beforePiece);
        }
        const newFurnitureGroups = group != null ? new Array<HomeFurnitureGroup | null>(furniture.length) : null;
        let basePlanLocked = oldBasePlanLocked;
        let levelUpdated = group != null || furnitureLevels == null;
        for (let i = 0; i < newFurnitureIndex.length; i++) {
            newFurnitureIndex[i] = insertIndex++;
            // Unlock base plan if the piece is a part of it
            basePlanLocked = !this.isPieceOfFurniturePartOfBasePlan(newFurniture[i]) && basePlanLocked;
            if (furnitureLevels != null) {
                levelUpdated = furnitureLevels[i] == null || levelUpdated;
            }
            if (newFurnitureGroups != null) {
                newFurnitureGroups[i] = group;
            }
        }
        const newFurnitureLevels = levelUpdated ? null : furnitureLevels;
        const newBasePlanLocked = basePlanLocked;
        const furnitureLevel = group != null ? group.getLevel() : this.home.getSelectedLevel();

        FurnitureController.doAddFurniture(this.home, newFurniture, newFurnitureGroups, newFurnitureIndex, furnitureLevel, newFurnitureLevels, newBasePlanLocked, false);
        if (this.undoSupport != null) {
            this.undoSupport.postEdit(new FurnitureController.FurnitureAdditionUndoableEdit(this.home, this.preferences,
                oldSelection.slice(0), oldBasePlanLocked, allLevelsSelection, newFurniture,
                newFurnitureIndex, newFurnitureGroups, newFurnitureLevels, furnitureLevel, newBasePlanLocked));
        }
    }

    /** Adds the furniture to home; public (Java's private static) because the undoable edits call it. */
    public static doAddFurniture(home: Home, furniture: HomePieceOfFurniture[], furnitureGroups: Array<HomeFurnitureGroup | null> | null,
                                 furnitureIndex: number[], furnitureLevel: Level | null, furnitureLevels: Array<Level | null> | null,
                                 basePlanLocked: boolean, allLevelsSelection: boolean): void {
        for (let i = 0; i < furnitureIndex.length; i++) {
            const furnitureGroup = furnitureGroups != null ? furnitureGroups[i] : null;
            if (furnitureGroup != null) {
                home.addPieceOfFurnitureToGroup(furniture[i], furnitureGroup, furnitureIndex[i]);
                furniture[i].setVisible(furnitureGroup.isVisible());
            } else {
                home.addPieceOfFurniture(furniture[i], furnitureIndex[i]);
            }
            furniture[i].setLevel(furnitureLevels != null ? furnitureLevels[i] : furnitureLevel);
        }
        home.setBasePlanLocked(basePlanLocked);
        home.setSelectedItems(furniture.slice(0));
        home.setAllLevelsSelection(allLevelsSelection);
    }

    /**
     * Controls the deletion of the current selected furniture in home.
     * Once the selected furniture is deleted, undo support will receive a new undoable edit.
     */
    public deleteSelection(): void {
        this.deleteFurniture(Home.getFurnitureSubList(this.home.getSelectedItems()));
    }

    /**
     * Deletes the furniture of <code>deletedFurniture</code> from home.
     * Once the selected furniture is deleted, undo support will receive a new undoable edit.
     */
    public deleteFurniture(deletedFurniture: HomePieceOfFurniture[]): void {
        const basePlanLocked = this.home.isBasePlanLocked();
        const allLevelsSelection = this.home.isAllLevelsSelection();
        const oldSelection = this.home.getSelectedItems();
        const homeFurniture = this.home.getFurniture();

        // Replace pieces by their group when they have to be all deleted
        deletedFurniture = deletedFurniture.slice(0);
        const homeGroups: HomeFurnitureGroup[] = [];
        FurnitureController.searchGroups(homeFurniture, homeGroups);
        let updated: boolean;
        do {
            updated = false;
            for (const group of homeGroups) {
                const groupFurniture = group.getFurniture();
                if (groupFurniture.every((groupPiece) => deletedFurniture.indexOf(groupPiece) >= 0)) {
                    // removeAll removes every occurrence (defect 424, FC:359)
                    deletedFurniture = deletedFurniture.filter((deleted) => groupFurniture.indexOf(deleted) < 0);
                    deletedFurniture.push(group);
                    updated = true;
                }
            }
        } while (updated);

        // Sort the deletable furniture in the ascending order of their index in home or their group
        const deletablePieces = deletedFurniture.filter((piece) => this.isPieceOfFurnitureDeletable(piece));
        // Java sizes the arrays by the pieces counted, the entries of a piece that shares its index with another leave a slot empty
        const furniture = new Array<HomePieceOfFurniture>(deletablePieces.length);
        const furnitureIndex = new Array<number>(deletablePieces.length);
        const furnitureLevels = new Array<Level | null>(deletablePieces.length);
        const furnitureGroups = new Array<HomeFurnitureGroup | null>(deletablePieces.length);
        let i = 0;
        for (const { group, entries } of FurnitureController.sortedByIndexInGroup(deletablePieces, homeFurniture)) {
            for (const { index, piece } of entries) {
                furniture[i] = piece;
                furnitureIndex[i] = index;
                furnitureLevels[i] = piece.getLevel();
                furnitureGroups[i++] = group;
            }
        }
        FurnitureController.doDeleteFurniture(this.home, furniture, basePlanLocked, false);
        if (this.undoSupport != null) {
            this.undoSupport.postEdit(new FurnitureController.FurnitureDeletionUndoableEdit(this.home, this.preferences,
                oldSelection.slice(0), basePlanLocked, allLevelsSelection,
                furniture, furnitureIndex, furnitureGroups, furnitureLevels));
        }
    }

    /** Deletes the furniture from home; public (Java's private static) because the undoable edits call it. */
    public static doDeleteFurniture(home: Home, furniture: HomePieceOfFurniture[], basePlanLocked: boolean, allLevelsSelection: boolean): void {
        for (const piece of furniture) {
            home.deletePieceOfFurniture(piece);
        }
        home.setBasePlanLocked(basePlanLocked);
        home.setAllLevelsSelection(allLevelsSelection);
    }

    /**
     * Searches all the groups among furniture and its children.
     * @java searchGroups(java.util.List,java.util.List)
     */
    private static searchGroups(furniture: HomePieceOfFurniture[], groups: HomeFurnitureGroup[]): void {
        for (const piece of furniture) {
            if (piece instanceof HomeFurnitureGroup) {
                groups.push(piece);
                FurnitureController.searchGroups(piece.getFurniture(), groups);
            }
        }
    }

    /**
     * The pieces grouped by the group that contains them (null for home), the pieces of each sorted in the ascending order of their index in it:
     * what the group, ungroup and delete edits build in Java as a <code>HashMap&lt;HomeFurnitureGroup, TreeMap&lt;Integer, ...&gt;&gt;</code> (FC:367-368,
     * 836-837, 1055-1056). A <code>TreeMap</code> keeps one piece per index (the last put), and a <code>HashMap</code> iterates its null key first (its
     * bucket 0) and the groups after it in the order of their identity hashes, which a JS edition cannot reproduce: they come in the order they were
     * met (defect 418).
     */
    private static sortedByIndexInGroup<T extends HomePieceOfFurniture>(pieces: T[], homeFurniture: HomePieceOfFurniture[]): Array<FurnitureController.PiecesOfGroup<T>> {
        const groups: Array<FurnitureController.PiecesOfGroup<T>> = [];
        for (const piece of pieces) {
            const group = FurnitureController.getPieceOfFurnitureGroup(piece, null, homeFurniture);
            let piecesOfGroup = groups.filter((candidate) => candidate.group === group)[0];
            if (piecesOfGroup === undefined) {
                piecesOfGroup = { group, entries: [] };
                groups.push(piecesOfGroup);
            }
            const index = group == null ? homeFurniture.indexOf(piece) : group.getFurniture().indexOf(piece);
            const sameIndex = piecesOfGroup.entries.filter((entry) => entry.index === index)[0];
            if (sameIndex === undefined) {
                piecesOfGroup.entries.push({ index, piece });
            } else {
                sameIndex.piece = piece;
            }
        }
        for (const { entries } of groups) {
            entries.sort((entry1, entry2) => entry1.index - entry2.index);
        }
        return groups.filter((piecesOfGroup) => piecesOfGroup.group == null).concat(groups.filter((piecesOfGroup) => piecesOfGroup.group != null));
    }

    /**
     * Returns the furniture group that contains the given <code>piece</code> or <code>null</code> if it can't be found.
     * @java getPieceOfFurnitureGroup(com.eteks.sweethome3d.model.HomePieceOfFurniture,com.eteks.sweethome3d.model.HomeFurnitureGroup,java.util.List)
     */
    private static getPieceOfFurnitureGroup(piece: HomePieceOfFurniture, furnitureGroup: HomeFurnitureGroup | null,
                                            furniture: HomePieceOfFurniture[]): HomeFurnitureGroup | null {
        for (const homePiece of furniture) {
            if (homePiece === piece) {
                return furnitureGroup;
            } else if (homePiece instanceof HomeFurnitureGroup) {
                const group = FurnitureController.getPieceOfFurnitureGroup(piece, homePiece, homePiece.getFurniture());
                if (group != null) {
                    return group;
                }
            }
        }
        return null;
    }

    /** Reorders the selected furniture in home to place it before the given piece. */
    public moveSelectedFurnitureBefore(beforePiece: HomePieceOfFurniture | null): void {
        const movedFurniture = Home.getFurnitureSubList(this.home.getSelectedItems());
        if (movedFurniture.length !== 0) {
            // Store current level of the furniture
            const furnitureLevels = movedFurniture.map((piece) => piece.getLevel());
            const undoSupport = this.undoSupport;
            if (undoSupport == null) {
                throw new TypeError('Cannot invoke "javax.swing.undo.UndoableEditSupport.beginUpdate()" because "this.undoSupport" is null');
            }
            undoSupport.beginUpdate();
            this.deleteFurniture(movedFurniture);
            this.addFurnitureWithFurnitureLevels(movedFurniture, furnitureLevels, null, beforePiece);
            undoSupport.postEdit(new LocalizedUndoableEdit(this.preferences, FurnitureController, "undoReorderName"));
            // End compound edit
            undoSupport.endUpdate();
        }
    }

    /**
     * Updates the selected furniture in home, unselecting all other kinds of selected objects
     * when <code>resetSelection</code> is <code>true</code>.
     * @java setSelectedFurniture(java.util.List)
     * @java setSelectedFurniture(java.util.List,boolean)
     */
    public setSelectedFurniture(selectedFurniture: HomePieceOfFurniture[], resetSelection: boolean = true): void {
        if (this.home.isBasePlanLocked()) {
            selectedFurniture = this.getFurnitureNotPartOfBasePlan(selectedFurniture);
        }
        if (resetSelection) {
            this.home.setSelectedItems(selectedFurniture);
            this.home.setAllLevelsSelection(false);
        } else {
            const selectedItems = this.home.getSelectedItems().slice(0);
            selectedFurniture = selectedFurniture.slice(0);
            for (let i = selectedItems.length - 1; i >= 0; i--) {
                const item = selectedItems[i];
                if (item instanceof HomePieceOfFurniture) {
                    const index = selectedFurniture.indexOf(item);
                    if (index >= 0) {
                        selectedFurniture.splice(index, 1);
                    } else {
                        selectedItems.splice(i, 1);
                    }
                }
            }
            this.home.setSelectedItems(selectedItems.concat(selectedFurniture));
        }
    }

    /** Selects all furniture in home. */
    public selectAll(): void {
        this.setSelectedFurniture(this.home.getFurniture());
    }

    /** Returns <code>true</code> if the given <code>piece</code> isn't movable. */
    protected isPieceOfFurniturePartOfBasePlan(piece: HomePieceOfFurniture): boolean {
        return !piece.isMovable() || piece.isDoorOrWindow();
    }

    /**
     * Returns <code>true</code> if the given <code>piece</code> may be moved.
     * Default implementation always returns <code>true</code>.
     * Protected in Java, public here: HomeController, of the same package, calls it.
     */
    public isPieceOfFurnitureMovable(piece: HomePieceOfFurniture): boolean {
        return true;
    }

    /**
     * Returns <code>true</code> if the given <code>piece</code> may be deleted.
     * Default implementation always returns <code>true</code>.
     * Protected in Java, public here: HomeController, of the same package, calls it.
     */
    public isPieceOfFurnitureDeletable(piece: HomePieceOfFurniture): boolean {
        return true;
    }

    /** Returns a new home piece of furniture created from an other given <code>piece</code> of furniture. */
    public createHomePieceOfFurniture(piece: PieceOfFurniture): HomePieceOfFurniture {
        // Don't copy the model preset deformations properties
        const copiedProperties: string[] = [];
        for (const names = piece.getPropertyNames().iterator(); names.hasNext();) {
            const property = names.next();
            if (property == null) {
                throw new TypeError('Cannot invoke "String.startsWith(String)" because "property" is null');
            }
            if (property.indexOf("modelPresetTransformationsName_") !== 0 && property.indexOf("modelPresetTransformations_") !== 0) {
                copiedProperties.push(property);
            }
        }

        if (FurnitureController.implementsInterface(piece, "com.eteks.sweethome3d.model.DoorOrWindow")) {
            return new HomeDoorOrWindow(piece as DoorOrWindow, copiedProperties);
        } else if (FurnitureController.implementsInterface(piece, "com.eteks.sweethome3d.model.Light")) {
            return new HomeLight(piece as Light, copiedProperties);
        } else if (FurnitureController.implementsInterface(piece, "com.eteks.sweethome3d.model.ShelfUnit")) {
            return new HomeShelfUnit(piece as ShelfUnit, copiedProperties);
        } else {
            return new HomePieceOfFurniture(piece, copiedProperties);
        }
    }

    /** Whether <code>piece</code> is an instance of the Java interface named <code>name</code>, as JSweet marks the classes that implement it. */
    private static implementsInterface(piece: PieceOfFurniture, name: string): boolean {
        const interfaces = (piece.constructor as { __interfaces?: string[] }).__interfaces;
        return interfaces != null && interfaces.indexOf(name) >= 0;
    }

    /** Returns the furniture among the given list that are not part of the base plan. */
    private getFurnitureNotPartOfBasePlan(furniture: HomePieceOfFurniture[]): HomePieceOfFurniture[] {
        return furniture.filter((piece) => !this.isPieceOfFurniturePartOfBasePlan(piece));
    }

    /**
     * Uses <code>furniturePropertyName</code> to sort home furniture
     * or cancels home furniture sort if home is already sorted on <code>furnitureProperty</code>
     * (a <code>HomePieceOfFurniture.SortableProperty</code> is its name, a string, in the JS edition). A null name throws the
     * NullPointerException of Java's String shape (defect 417: both shapes throw, with another receiver's name).
     * @java toggleFurnitureSort(java.lang.String)
     * @java toggleFurnitureSort(com.eteks.sweethome3d.model.HomePieceOfFurniture.SortableProperty)
     */
    public toggleFurnitureSort(furniturePropertyName: string): void {
        if (furniturePropertyName == null) {
            throw new TypeError('Cannot invoke "String.equals(Object)" because "furniturePropertyName" is null'); // defect 417 (FC:632)
        }
        if (furniturePropertyName === this.home.getFurnitureSortedPropertyName()) {
            this.home.setFurnitureSortedPropertyName(null);
        } else {
            this.home.setFurnitureSortedPropertyName(furniturePropertyName);
        }
    }

    /** Toggles home furniture sort order. */
    public toggleFurnitureSortOrder(): void {
        this.home.setFurnitureDescendingSorted(!this.home.isFurnitureDescendingSorted());
    }

    /**
     * Controls the sort of the furniture in home. If home furniture isn't sorted
     * or is sorted on an other property, it will be sorted on the given
     * <code>furnitureProperty</code> in ascending order. If home furniture is already
     * sorted on the given <code>furnitureProperty</code>, it will be sorted in descending
     * order, if the sort is in ascending order, otherwise it won't be sorted at all
     * and home furniture will be listed in insertion order.
     * @param furniturePropertyName  the furniture property on which the view wants
     *          to sort the furniture it displays.
     * @java sortFurniture(java.lang.String)
     * @java sortFurniture(com.eteks.sweethome3d.model.HomePieceOfFurniture.SortableProperty)
     */
    public sortFurniture(furniturePropertyName: string): void {
        // Compute sort algorithm described in javadoc
        const oldPropertyName = this.home.getFurnitureSortedPropertyName();
        const oldDescending = this.home.isFurnitureDescendingSorted();
        let descending = false;
        if (furniturePropertyName == null) {
            throw new TypeError('Cannot invoke "String.equals(Object)" because "furniturePropertyName" is null'); // defect 417 (FC:678)
        }
        let sortedPropertyName: string | null = furniturePropertyName;
        if (furniturePropertyName === oldPropertyName) {
            if (oldDescending) {
                sortedPropertyName = null;
            } else {
                descending = true;
            }
        }
        this.home.setFurnitureSortedPropertyName(sortedPropertyName);
        this.home.setFurnitureDescendingSorted(descending);
    }

    /** Updates the furniture visible properties in home. */
    public setFurnitureVisiblePropertyNames(furnitureVisiblePropertyNames: string[]): void {
        this.home.setFurnitureVisiblePropertyNames(furnitureVisiblePropertyNames);
    }

    /**
     * Updates the furniture visible properties in home.
     * @deprecated {@link #setFurnitureVisibleProperties(List<HomePieceOfFurniture.SortableProperty>)}
     *     should be replaced by calls to {@link #setFurnitureVisiblePropertyNames(List<String>)}
     *     to allow displaying additional properties.
     */
    public setFurnitureVisibleProperties(furnitureVisibleProperties: string[]): void {
        this.home.setFurnitureVisibleProperties(furnitureVisibleProperties);
    }

    /**
     * Toggles furniture property visibility in home. A null name is the String shape's: it is added as a column name, then
     * <code>Home.setFurnitureVisiblePropertyNames</code> stores it and throws the NullPointerException of
     * <code>SortableProperty.valueOf(null)</code> (<code>Home.java:1602-1606</code>, "Name is null"); the SortableProperty shape would
     * throw at <code>furnitureProperty.name()</code> (FC:800), and a null cannot tell its shape (V3-T5-F1).
     * @java toggleFurnitureVisibleProperty(java.lang.String)
     * @java toggleFurnitureVisibleProperty(com.eteks.sweethome3d.model.HomePieceOfFurniture.SortableProperty)
     */
    public toggleFurnitureVisibleProperty(furniturePropertyName: string): void {
        const furnitureVisiblePropertyNames = this.home.getFurnitureVisiblePropertyNames().slice(0);
        if (furnitureVisiblePropertyNames.indexOf(furniturePropertyName) >= 0) {
            furnitureVisiblePropertyNames.splice(furnitureVisiblePropertyNames.indexOf(furniturePropertyName), 1);
            // Ensure at least one column is visible
            if (furnitureVisiblePropertyNames.length === 0) {
                furnitureVisiblePropertyNames.push("NAME");
            }
        } else {
            // Add furniture property after the visible property that has the previous index in
            // the following list
            const propertiesOrder: Array<string | null> = ["CATALOG_ID", "NAME", "DESCRIPTION", "CREATOR", "LICENSE", "WIDTH", "DEPTH", "HEIGHT", "X", "Y", "ELEVATION",
                "ANGLE", "LEVEL", "MODEL_SIZE", "COLOR", "TEXTURE", "MOVABLE", "DOOR_OR_WINDOW", "VISIBLE", "PRICE", "VALUE_ADDED_TAX_PERCENTAGE",
                "VALUE_ADDED_TAX", "PRICE_VALUE_ADDED_TAX_INCLUDED"];
            for (const property of this.home.getFurnitureAdditionalProperties()) {
                propertiesOrder.push(property.getName());
            }
            let propertyIndex = propertiesOrder.indexOf(furniturePropertyName) - 1;
            if (propertyIndex > 0) {
                while (propertyIndex > 0) {
                    const visiblePropertyIndex = furnitureVisiblePropertyNames.indexOf(propertiesOrder[propertyIndex]);
                    if (visiblePropertyIndex >= 0) {
                        propertyIndex = visiblePropertyIndex + 1;
                        break;
                    } else {
                        propertyIndex--;
                    }
                }
            }
            if (propertyIndex < 0) {
                propertyIndex = 0;
            }
            furnitureVisiblePropertyNames.splice(propertyIndex, 0, furniturePropertyName);
        }
        this.home.setFurnitureVisiblePropertyNames(furnitureVisiblePropertyNames);
    }

    /** Controls the modification of selected furniture. */
    public modifySelectedFurniture(): void {
        if (Home.getFurnitureSubList(this.home.getSelectedItems()).length !== 0) {
            new HomeFurnitureController(this.home, this.preferences, this.viewFactory, this.contentManager, this.undoSupport).displayView(this.getView());
        }
    }

    /** Controls the modification of the visibility of the selected piece of furniture. */
    public toggleSelectedFurnitureVisibility(): void {
        if (Home.getFurnitureSubList(this.home.getSelectedItems()).length === 1) {
            const controller = new HomeFurnitureController(this.home, this.preferences, this.viewFactory, this.contentManager, this.undoSupport);
            controller.setVisible(!controller.getVisible());
            controller.modifyFurniture();
        }
    }

    /** Groups the selected furniture as one piece of furniture. */
    public groupSelectedFurniture(): void {
        const selectedFurniture = this.getMovableSelectedFurniture();
        if (selectedFurniture.length > 0) {
            const basePlanLocked = this.home.isBasePlanLocked();
            const allLevelsSelection = this.home.isAllLevelsSelection();
            const oldSelection = this.home.getSelectedItems();
            const homeFurniture = this.home.getFurniture();
            // Sort the grouped furniture in the ascending order of their index in home or their group
            const groupedFurnitureByGroup = FurnitureController.sortedByIndexInGroup(selectedFurniture, homeFurniture);
            // Java sizes the arrays by the pieces counted, the entries of a piece that shares its index with another leave a slot empty
            const groupedPieces = new Array<HomePieceOfFurniture>(selectedFurniture.length);
            const groupedPiecesIndex = new Array<number>(selectedFurniture.length);
            const groupedPiecesLevel = new Array<Level | null>(selectedFurniture.length);
            const groupedPiecesElevation = new Array<number>(selectedFurniture.length);
            const groupedPiecesVisible = new Array<boolean>(selectedFurniture.length);
            const groupedPiecesGroups = new Array<HomeFurnitureGroup | null>(selectedFurniture.length);
            let minLevel = this.home.getSelectedLevel();
            let i = 0;
            for (const { group, entries } of groupedFurnitureByGroup) {
                for (const { index, piece } of entries) {
                    groupedPieces[i] = piece;
                    groupedPiecesIndex[i] = index;
                    groupedPiecesLevel[i] = piece.getLevel();
                    groupedPiecesElevation[i] = piece.getElevation();
                    groupedPiecesVisible[i] = piece.isVisible();
                    groupedPiecesGroups[i] = group;
                    const pieceLevel = groupedPiecesLevel[i];
                    if (pieceLevel != null) {
                        if (minLevel == null || pieceLevel.getElevation() < minLevel.getElevation()) {
                            minLevel = pieceLevel;
                        }
                    }
                    i++;
                }
            }
            const groupedFurniture = groupedPieces.slice(0);
            const leadPiece = this.leadSelectedPieceOfFurniture;
            const newGroup = leadPiece != null && groupedFurniture.indexOf(leadPiece) > 0
                ? this.createHomeFurnitureGroup(groupedFurniture, leadPiece)
                : this.createHomeFurnitureGroup(groupedFurniture);
            // Store piece elevation that could have been updated during grouping
            const groupPiecesNewElevation = groupedPieces.map((piece) => piece.getElevation());
            const homeEntries = groupedFurnitureByGroup.filter((piecesOfGroup) => piecesOfGroup.group == null)[0];
            const groupIndex = homeEntries !== undefined
                ? homeEntries.entries[homeEntries.entries.length - 1].index + 1 - groupedPieces.length
                : homeFurniture.length;
            const movable = newGroup.isMovable();
            const groupLevel = minLevel;

            FurnitureController.doGroupFurniture(this.home, groupedPieces, [newGroup], null, [groupIndex], [groupLevel], basePlanLocked, false);
            if (this.undoSupport != null) {
                this.undoSupport.postEdit(new FurnitureController.FurnitureGroupingUndoableEdit(this.home, this.preferences,
                    oldSelection.slice(0), basePlanLocked, allLevelsSelection,
                    groupedPieces, groupedPiecesIndex, groupedPiecesGroups, groupedPiecesLevel, groupedPiecesElevation, groupedPiecesVisible,
                    newGroup, groupIndex, groupLevel, groupPiecesNewElevation, movable));
            }
        }
    }

    /**
     * Returns a new furniture group for the given furniture list, led by its first piece.
     * @java createHomeFurnitureGroup(java.util.List)
     */
    protected createHomeFurnitureGroup(furniture: HomePieceOfFurniture[]): HomeFurnitureGroup;
    /**
     * Returns a new furniture group for the given furniture list.
     * @since 4.5
     * @java createHomeFurnitureGroup(java.util.List,com.eteks.sweethome3d.model.HomePieceOfFurniture)
     */
    protected createHomeFurnitureGroup(furniture: HomePieceOfFurniture[], leadingPiece: HomePieceOfFurniture | null): HomeFurnitureGroup;
    protected createHomeFurnitureGroup(furniture: HomePieceOfFurniture[], ...rest: [] | [leadingPiece: HomePieceOfFurniture | null]): HomeFurnitureGroup {
        if (rest.length === 0) {
            return this.createHomeFurnitureGroup(furniture, furniture[0]);
        } else {
            const furnitureGroupName = this.preferences.getLocalizedString(FurnitureController, "groupName", FurnitureController.getFurnitureGroupCount(this.home.getFurniture()) + 1);
            const leadingPiece = rest[0];
            if (leadingPiece == null) {
                // the group's constructor reads the leading piece's angle (HomeFurnitureGroup.java:80)
                throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.HomePieceOfFurniture.getAngle()" because "leadingPiece" is null');
            }
            return new HomeFurnitureGroup(furniture, leadingPiece, furnitureGroupName);
        }
    }

    /** Returns the count of furniture groups among the given list. */
    private static getFurnitureGroupCount(furniture: HomePieceOfFurniture[]): number {
        let i = 0;
        for (const piece of furniture) {
            if (piece instanceof HomeFurnitureGroup) {
                i += 1 + FurnitureController.getFurnitureGroupCount(piece.getFurniture());
            }
        }
        return i;
    }

    /** Groups the pieces; public (Java's private static) because the undoable edits call it. */
    public static doGroupFurniture(home: Home, groupedPieces: HomePieceOfFurniture[], groups: HomeFurnitureGroup[],
                                   groupsGroups: Array<HomeFurnitureGroup | null> | null, groupsIndex: number[], groupsLevels: Array<Level | null>,
                                   basePlanLocked: boolean, allLevelsSelection: boolean): void {
        FurnitureController.doDeleteFurniture(home, groupedPieces, basePlanLocked, allLevelsSelection);
        FurnitureController.doAddFurniture(home, groups, groupsGroups, groupsIndex, null, groupsLevels, basePlanLocked, allLevelsSelection);
    }

    /** Ungroups the pieces; public (Java's private static) because the undoable edits call it. */
    public static doUngroupFurniture(home: Home, groups: HomeFurnitureGroup[], ungroupedPieces: HomePieceOfFurniture[],
                                     ungroupedPiecesGroups: Array<HomeFurnitureGroup | null>, ungroupedPiecesIndex: number[],
                                     ungroupedPiecesLevels: Array<Level | null>, basePlanLocked: boolean, allLevelsSelection: boolean): void {
        FurnitureController.doDeleteFurniture(home, groups, basePlanLocked, allLevelsSelection);
        FurnitureController.doAddFurniture(home, ungroupedPieces, ungroupedPiecesGroups, ungroupedPiecesIndex, null, ungroupedPiecesLevels, basePlanLocked, allLevelsSelection);
    }

    /** Ungroups the selected groups of furniture. */
    public ungroupSelectedFurniture(): void {
        const movableSelectedFurnitureGroups: HomeFurnitureGroup[] = [];
        for (const item of this.home.getSelectedItems()) {
            if (item instanceof HomeFurnitureGroup) {
                if (this.isPieceOfFurnitureMovable(item)) {
                    movableSelectedFurnitureGroups.push(item);
                }
            }
        }
        if (movableSelectedFurnitureGroups.length !== 0) {
            const homeFurniture = this.home.getFurniture();
            const oldBasePlanLocked = this.home.isBasePlanLocked();
            const allLevelsSelection = this.home.isAllLevelsSelection();
            const oldSelection = this.home.getSelectedItems();
            // Sort the groups in the ascending order of their index in home or their group
            const groupsByGroup = FurnitureController.sortedByIndexInGroup(movableSelectedFurnitureGroups, homeFurniture);
            // Java sizes the arrays by the groups counted, the entries of a group that shares its index with another leave a slot empty
            const groups = new Array<HomeFurnitureGroup>(movableSelectedFurnitureGroups.length);
            const groupsGroups = new Array<HomeFurnitureGroup | null>(groups.length);
            const groupsIndex = new Array<number>(groups.length);
            const groupsLevels = new Array<Level | null>(groups.length);
            let i = 0;
            const ungroupedPiecesList: HomePieceOfFurniture[] = [];
            const ungroupedPiecesIndexList: number[] = [];
            const ungroupedPiecesGroupsList: Array<HomeFurnitureGroup | null> = [];
            for (const { group: groupGroup, entries } of groupsByGroup) {
                let endIndex = entries[entries.length - 1].index + 1 - entries.length;
                for (const { index, piece: group } of entries) {
                    groups[i] = group;
                    groupsGroups[i] = groupGroup;
                    groupsIndex[i] = index;
                    groupsLevels[i++] = group.getLevel();
                    for (const groupPiece of group.getFurniture()) {
                        ungroupedPiecesList.push(groupPiece);
                        ungroupedPiecesGroupsList.push(groupGroup);
                        ungroupedPiecesIndexList.push(endIndex++);
                    }
                }
            }
            const ungroupedPieces = ungroupedPiecesList.slice(0);
            const ungroupedPiecesGroups = ungroupedPiecesGroupsList.slice(0);
            const ungroupedPiecesIndex = new Array<number>(ungroupedPieces.length);
            const ungroupedPiecesLevels = new Array<Level | null>(ungroupedPieces.length);
            let basePlanLocked = oldBasePlanLocked;
            for (i = 0; i < ungroupedPieces.length; i++) {
                ungroupedPiecesIndex[i] = ungroupedPiecesIndexList[i];
                ungroupedPiecesLevels[i] = ungroupedPieces[i].getLevel();
                // Unlock base plan if the piece is a part of it
                basePlanLocked = !this.isPieceOfFurniturePartOfBasePlan(ungroupedPieces[i]) && basePlanLocked;
            }
            const newBasePlanLocked = basePlanLocked;

            FurnitureController.doUngroupFurniture(this.home, groups, ungroupedPieces, ungroupedPiecesGroups,
                ungroupedPiecesIndex, ungroupedPiecesLevels, newBasePlanLocked, false);
            if (this.undoSupport != null) {
                this.undoSupport.postEdit(new FurnitureController.FurnitureUngroupingUndoableEdit(this.home, this.preferences,
                    oldSelection.slice(0), oldBasePlanLocked, allLevelsSelection,
                    groups, groupsIndex, groupsGroups, groupsLevels, ungroupedPieces, ungroupedPiecesIndex,
                    ungroupedPiecesGroups, ungroupedPiecesLevels, newBasePlanLocked));
            }
        }
    }

    /**
     * Displays the wizard that helps to import furniture to home.
     * @java importFurniture()
     */
    public importFurniture(): void;
    /**
     * Displays the wizard that helps to import furniture to home with a given model name (null included: Java's second shape takes it).
     * @java importFurniture(java.lang.String)
     */
    public importFurniture(modelName: string | null): void;
    public importFurniture(...args: [] | [modelName: string | null]): void {
        if (args.length === 0) {
            new ImportedFurnitureWizardController(this.home, this.preferences, this, this.viewFactory, this.contentManager, this.undoSupport).displayView(this.getView());
        } else {
            new ImportedFurnitureWizardController(this.home, args[0], this.preferences, this, this.viewFactory, this.contentManager, this.undoSupport).displayView(this.getView());
        }
    }

    /** Controls the alignment of selected furniture on top of the first selected piece. */
    public alignSelectedFurnitureOnTop(): void {
        this.alignSelectedFurniture(new FurnitureController.FurnitureTopAlignmentUndoableEdit(this.home, this.preferences,
            this.home.getSelectedItems().slice(0), this.getMovableSelectedFurniture(), this.leadSelectedPieceOfFurniture));
    }

    /** Controls the alignment of selected furniture on bottom of the first selected piece. */
    public alignSelectedFurnitureOnBottom(): void {
        this.alignSelectedFurniture(new FurnitureController.FurnitureBottomAlignmentUndoableEdit(this.home, this.preferences,
            this.home.getSelectedItems().slice(0), this.getMovableSelectedFurniture(), this.leadSelectedPieceOfFurniture));
    }

    /** Controls the alignment of selected furniture on left of the first selected piece. */
    public alignSelectedFurnitureOnLeft(): void {
        this.alignSelectedFurniture(new FurnitureController.FurnitureLeftAlignmentUndoableEdit(this.home, this.preferences,
            this.home.getSelectedItems().slice(0), this.getMovableSelectedFurniture(), this.leadSelectedPieceOfFurniture));
    }

    /** Controls the alignment of selected furniture on right of the first selected piece. */
    public alignSelectedFurnitureOnRight(): void {
        this.alignSelectedFurniture(new FurnitureController.FurnitureRightAlignmentUndoableEdit(this.home, this.preferences,
            this.home.getSelectedItems().slice(0), this.getMovableSelectedFurniture(), this.leadSelectedPieceOfFurniture));
    }

    /** Controls the alignment of selected furniture on the front side of the first selected piece. */
    public alignSelectedFurnitureOnFrontSide(): void {
        this.alignSelectedFurniture(new FurnitureController.FurnitureFrontSideAlignmentUndoableEdit(this.home, this.preferences,
            this.home.getSelectedItems().slice(0), this.getMovableSelectedFurniture(), this.leadSelectedPieceOfFurniture));
    }

    /** Controls the alignment of selected furniture on the back side of the first selected piece. */
    public alignSelectedFurnitureOnBackSide(): void {
        this.alignSelectedFurniture(new FurnitureController.FurnitureBackSideAlignmentUndoableEdit(this.home, this.preferences,
            this.home.getSelectedItems().slice(0), this.getMovableSelectedFurniture(), this.leadSelectedPieceOfFurniture));
    }

    /** Controls the alignment of selected furniture on the left side of the first selected piece. */
    public alignSelectedFurnitureOnLeftSide(): void {
        this.alignSelectedFurniture(new FurnitureController.FurnitureLeftSideAlignmentUndoableEdit(this.home, this.preferences,
            this.home.getSelectedItems().slice(0), this.getMovableSelectedFurniture(), this.leadSelectedPieceOfFurniture));
    }

    /** Controls the alignment of selected furniture on the right side of the first selected piece. */
    public alignSelectedFurnitureOnRightSide(): void {
        this.alignSelectedFurniture(new FurnitureController.FurnitureRightSideAlignmentUndoableEdit(this.home, this.preferences,
            this.home.getSelectedItems().slice(0), this.getMovableSelectedFurniture(), this.leadSelectedPieceOfFurniture));
    }

    /** Controls the alignment of selected furniture on the sides of the first selected piece. */
    public alignSelectedFurnitureSideBySide(): void {
        this.alignSelectedFurniture(new FurnitureController.FurnitureSideBySideAlignmentUndoableEdit(this.home, this.preferences,
            this.home.getSelectedItems().slice(0), this.getMovableSelectedFurniture(), this.leadSelectedPieceOfFurniture));
    }

    /**
     * Returns a list containing aligned furniture and lead piece sorted in the order of their distribution along
     * a line orthogonal to the given axis. Public (Java's private static) because the side by side alignment calls it.
     * @java sortFurniture(com.eteks.sweethome3d.model.HomePieceOfFurniture[],com.eteks.sweethome3d.model.HomePieceOfFurniture,java.awt.geom.Line2D)
     */
    public static sortFurnitureWithFurniture(furniture: HomePieceOfFurniture[], leadPiece: HomePieceOfFurniture | null,
                                             orthogonalAxis: java.awt.geom.Line2D): HomePieceOfFurniture[] {
        const sortedFurniture: HomePieceOfFurniture[] = [];
        if (leadPiece != null) {
            sortedFurniture.push(leadPiece);
        }
        sortedFurniture.push(...furniture);
        // Double.compare orders a signed zero (defect 419, FC:1465-1466)
        sortedFurniture.sort((p1, p2) => Double.compare(orthogonalAxis.ptLineDistSq(p2.getX(), p2.getY()) * orthogonalAxis.relativeCCW(p2.getX(), p2.getY()),
            orthogonalAxis.ptLineDistSq(p1.getX(), p1.getY()) * orthogonalAxis.relativeCCW(p1.getX(), p1.getY())));
        return sortedFurniture;
    }

    /**
     * Aligns the given <code>piece</code> along the front or back side of the lead piece and its left or right side
     * at a distance equal to <code>sideDistance</code>, and returns the width of the bounding box of
     * the <code>piece</code> along the back side axis. Public (Java's private static) because the side by side alignment calls it.
     */
    public static alignPieceOfFurnitureAlongSides(piece: HomePieceOfFurniture, leadPiece: HomePieceOfFurniture, frontOrBackLine: java.awt.geom.Line2D,
                                                  frontLine: boolean, centerLine: java.awt.geom.Line2D | null, sideDistance: number): number {
        // Search the distance required to align piece on the front or back side
        let distance = frontOrBackLine.relativeCCW(piece.getX(), piece.getY()) * frontOrBackLine.ptLineDist(piece.getX(), piece.getY())
            + FurnitureController.getPieceBoundingRectangleHeight(piece, -leadPiece.getAngle()) / 2;
        if (frontLine) {
            distance = -distance;
        }
        const sinLeadPieceAngle = Math.sin(leadPiece.getAngle());
        const cosLeadPieceAngle = Math.cos(leadPiece.getAngle());
        // the deltas are float sums of float casts (defect 421, FC:1488-1489, 1500-1501; move rounds their sum)
        let deltaX = Math.fround(-distance * sinLeadPieceAngle);
        let deltaY = Math.fround(distance * cosLeadPieceAngle);

        const rotatedBoundingBoxWidth = FurnitureController.getPieceBoundingRectangleWidth(piece, -leadPiece.getAngle());
        if (centerLine != null) {
            // Search the distance required to align piece on the side of the previous piece
            let location = centerLine.relativeCCW(piece.getX(), piece.getY());
            if (location === 0) {
                location = frontLine ? 1 : -1;
            }
            distance = sideDistance + location * (centerLine.ptLineDist(piece.getX(), piece.getY()) - rotatedBoundingBoxWidth / 2);
            deltaX += Math.fround(distance * cosLeadPieceAngle);
            deltaY += Math.fround(distance * sinLeadPieceAngle);
        }

        piece.move(deltaX, deltaY);
        return rotatedBoundingBoxWidth;
    }

    /** Aligns the given <code>piece</code> along the left or right side of the lead piece; public (Java's private static) because the side alignment edits call it. */
    public static alignPieceOfFurnitureAlongLeftOrRightSides(piece: HomePieceOfFurniture, leadPiece: HomePieceOfFurniture,
                                                              leftOrRightLine: java.awt.geom.Line2D, rightLine: boolean): void {
        // Search the distance required to align piece on the side of the lead piece
        let distance = leftOrRightLine.relativeCCW(piece.getX(), piece.getY()) * leftOrRightLine.ptLineDist(piece.getX(), piece.getY())
            + FurnitureController.getPieceBoundingRectangleWidth(piece, -leadPiece.getAngle()) / 2;
        if (rightLine) {
            distance = -distance;
        }
        piece.move(distance * Math.cos(leadPiece.getAngle()), distance * Math.sin(leadPiece.getAngle()));
    }

    /** Returns the bounding box width of the given piece when it's rotated of an additional angle (a float, as the sum with the piece's angle: defect 421, FC:1526-1527). */
    private static getPieceBoundingRectangleWidth(piece: HomePieceOfFurniture, additionalAngle: number): number {
        return Math.abs(piece.getWidthInPlan() * Math.cos(Math.fround(additionalAngle + piece.getAngle())))
            + Math.abs(piece.getDepthInPlan() * Math.sin(Math.fround(additionalAngle + piece.getAngle())));
    }

    /** Returns the bounding box height of the given piece when it's rotated of an additional angle (defect 421, FC:1534-1535). */
    private static getPieceBoundingRectangleHeight(piece: HomePieceOfFurniture, additionalAngle: number): number {
        return Math.abs(piece.getWidthInPlan() * Math.sin(Math.fround(additionalAngle + piece.getAngle())))
            + Math.abs(piece.getDepthInPlan() * Math.cos(Math.fround(additionalAngle + piece.getAngle())));
    }

    /** Controls the alignment of selected furniture. */
    private alignSelectedFurniture(alignmentEdit: FurnitureController.FurnitureAlignmentUndoableEdit): void {
        const selectedFurniture = this.getMovableSelectedFurniture();
        if (selectedFurniture.length >= 2) {
            this.home.setSelectedItems(selectedFurniture.slice(0));
            alignmentEdit.alignFurniture();
            if (this.undoSupport != null) {
                this.undoSupport.postEdit(alignmentEdit);
            }
        }
    }

    private getMovableSelectedFurniture(): HomePieceOfFurniture[] {
        const movableSelectedFurniture: HomePieceOfFurniture[] = [];
        for (const item of this.home.getSelectedItems()) {
            if (item instanceof HomePieceOfFurniture) {
                if (this.isPieceOfFurnitureMovable(item)) {
                    movableSelectedFurniture.push(item);
                }
            }
        }
        return movableSelectedFurniture;
    }

    /** Restores the positions; public (Java's private static) because the undoable edits call it. */
    public static undoAlignFurniture(alignedFurniture: HomePieceOfFurniture[], x: number[], y: number[]): void {
        for (let i = 0; i < alignedFurniture.length; i++) {
            const piece = alignedFurniture[i];
            piece.setX(x[i]);
            piece.setY(y[i]);
        }
    }

    /** Returns the minimum abscissa of the vertices of <code>piece</code>; public (Java's private static) because the alignment edits call it. */
    public static getMinX(piece: HomePieceOfFurniture): number {
        const points = piece.getPoints();
        let minX = Number.POSITIVE_INFINITY;
        for (const point of points) {
            minX = Math.min(minX, point[0]);
        }
        return minX;
    }

    /** Returns the maximum abscissa of the vertices of <code>piece</code>; public (Java's private static) because the alignment edits call it. */
    public static getMaxX(piece: HomePieceOfFurniture): number {
        const points = piece.getPoints();
        let maxX = Number.NEGATIVE_INFINITY;
        for (const point of points) {
            maxX = Math.max(maxX, point[0]);
        }
        return maxX;
    }

    /** Returns the minimum ordinate of the vertices of <code>piece</code>; public (Java's private static) because the alignment edits call it. */
    public static getMinY(piece: HomePieceOfFurniture): number {
        const points = piece.getPoints();
        let minY = Number.POSITIVE_INFINITY;
        for (const point of points) {
            minY = Math.min(minY, point[1]);
        }
        return minY;
    }

    /** Returns the maximum ordinate of the vertices of <code>piece</code>; public (Java's private static) because the alignment edits call it. */
    public static getMaxY(piece: HomePieceOfFurniture): number {
        const points = piece.getPoints();
        let maxY = Number.NEGATIVE_INFINITY;
        for (const point of points) {
            maxY = Math.max(maxY, point[1]);
        }
        return maxY;
    }

    /** Controls the distribution of the selected furniture along horizontal axis. */
    public distributeSelectedFurnitureHorizontally(): void {
        this.distributeSelectedFurniture(true);
    }

    /** Controls the distribution of the selected furniture along vertical axis. */
    public distributeSelectedFurnitureVertically(): void {
        this.distributeSelectedFurniture(false);
    }

    /** Controls the distribution of the selected furniture along the axis orthogonal to the given one. */
    public distributeSelectedFurniture(horizontal: boolean): void {
        const alignedFurniture = this.getMovableSelectedFurniture();
        if (alignedFurniture.length >= 3) {
            const oldSelection = this.home.getSelectedItems();
            const oldX = alignedFurniture.map((piece) => piece.getX());
            const oldY = alignedFurniture.map((piece) => piece.getY());
            this.home.setSelectedItems(alignedFurniture.slice(0));
            FurnitureController.doDistributeFurnitureAlongAxis(alignedFurniture, horizontal);
            if (this.undoSupport != null) {
                this.undoSupport.postEdit(new FurnitureController.FurnitureDistributionUndoableEdit(this.home, this.preferences,
                    oldSelection.slice(0), oldX, oldY, alignedFurniture, horizontal));
            }
        }
    }

    /** Distributes the pieces; public (Java's private static) because the undoable edit calls it. */
    public static doDistributeFurnitureAlongAxis(alignedFurniture: HomePieceOfFurniture[], horizontal: boolean): void {
        const orthogonalAxis = horizontal ? new java.awt.geom.Line2D.Float(0, 0, 0, -1) : new java.awt.geom.Line2D.Float(0, 0, 1, 0);
        const furnitureHorizontallySorted = FurnitureController.sortFurnitureWithFurniture(alignedFurniture, null, orthogonalAxis);
        const axisAngle = Math.fround(horizontal ? 0 : Math.PI / 2); // a float (defect 422, FC:1756)
        const firstPiece = furnitureHorizontallySorted[0];
        const firstPieceBoundingRectangleHalfWidth = FurnitureController.getPieceBoundingRectangleWidth(firstPiece, axisAngle) / 2;
        const lastPiece = furnitureHorizontallySorted[furnitureHorizontallySorted.length - 1];
        const lastPieceBoundingRectangleHalfWidth = FurnitureController.getPieceBoundingRectangleWidth(lastPiece, axisAngle) / 2;
        let gap = Math.abs(
              orthogonalAxis.ptLineDist(lastPiece.getX(), lastPiece.getY())
              * orthogonalAxis.relativeCCW(lastPiece.getX(), lastPiece.getY())
            - orthogonalAxis.ptLineDist(firstPiece.getX(), firstPiece.getY())
              * orthogonalAxis.relativeCCW(firstPiece.getX(), firstPiece.getY()))
            - lastPieceBoundingRectangleHalfWidth
            - firstPieceBoundingRectangleHalfWidth;
        const furnitureWidthsAlongAxis = new Array<number>(furnitureHorizontallySorted.length - 2);
        for (let i = 1; i < furnitureHorizontallySorted.length - 1; i++) {
            const piece = furnitureHorizontallySorted[i];
            furnitureWidthsAlongAxis[i - 1] = FurnitureController.getPieceBoundingRectangleWidth(piece, axisAngle);
            gap -= furnitureWidthsAlongAxis[i - 1];
        }
        gap /= furnitureHorizontallySorted.length - 1;
        // a float that starts from a float sum and grows by the double gap plus a width (defect 422, FC:1775-1776, 1784)
        let xOrY = Math.fround((horizontal ? firstPiece.getX() : firstPiece.getY()) + Math.fround(firstPieceBoundingRectangleHalfWidth + gap));
        for (let i = 1; i < furnitureHorizontallySorted.length - 1; i++) {
            const piece = furnitureHorizontallySorted[i];
            if (horizontal) {
                piece.setX(xOrY + furnitureWidthsAlongAxis[i - 1] / 2);
            } else {
                piece.setY(xOrY + furnitureWidthsAlongAxis[i - 1] / 2);
            }
            xOrY = Math.fround(xOrY + (gap + furnitureWidthsAlongAxis[i - 1]));
        }
    }

    /**
     * Resets the elevation of the selected furniture to its default elevation.
     * @since 4.4
     */
    public resetFurnitureElevation(): void {
        const selectedFurniture = this.getMovableSelectedFurniture();
        if (selectedFurniture.length >= 1) {
            const oldSelection = this.home.getSelectedItems();
            const furnitureOldElevation = new Array<number>(selectedFurniture.length);
            const furnitureNewElevation = new Array<number>(selectedFurniture.length);
            for (let i = 0; i < selectedFurniture.length; i++) {
                const piece = selectedFurniture[i];
                furnitureOldElevation[i] = piece.getElevation();
                const highestSurroundingPiece = this.getHighestSurroundingPieceOfFurnitureWithIgnoredFurniture(piece, selectedFurniture.slice(0));
                if (highestSurroundingPiece != null) {
                    // float sums and a float product (defect 423, FC:1805-1810; setElevation rounds the last sum)
                    let elevation = highestSurroundingPiece.getElevation();
                    if (highestSurroundingPiece.isHorizontallyRotated()) {
                        elevation = Math.fround(elevation + highestSurroundingPiece.getHeightInPlan());
                    } else {
                        elevation = Math.fround(elevation + Math.fround(highestSurroundingPiece.getHeight() * highestSurroundingPiece.getDropOnTopElevation()));
                    }
                    const highestSurroundingPieceLevel = highestSurroundingPiece.getLevel();
                    if (highestSurroundingPieceLevel != null) {
                        const pieceLevel = piece.getLevel();
                        if (pieceLevel == null) {
                            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.Level.getElevation()" because the return value of "com.eteks.sweethome3d.model.HomePieceOfFurniture.getLevel()" is null');
                        }
                        elevation += Math.fround(highestSurroundingPieceLevel.getElevation() - pieceLevel.getElevation());
                    }
                    furnitureNewElevation[i] = Math.max(0, elevation);
                } else {
                    furnitureNewElevation[i] = 0;
                }
            }
            this.home.setSelectedItems(selectedFurniture.slice(0));
            FurnitureController.doSetFurnitureElevation(selectedFurniture, furnitureNewElevation);
            if (this.undoSupport != null) {
                this.undoSupport.postEdit(new FurnitureController.FurnitureElevationResetUndoableEdit(this.home, this.preferences,
                    oldSelection.slice(0), furnitureOldElevation, selectedFurniture, furnitureNewElevation));
            }
        }
    }

    /** Sets the elevations; public (Java's private static) because the undoable edit calls it. */
    public static doSetFurnitureElevation(selectedFurniture: HomePieceOfFurniture[], furnitureNewElevation: number[]): void {
        for (let i = 0; i < selectedFurniture.length; i++) {
            selectedFurniture[i].setElevation(furnitureNewElevation[i]);
        }
    }

    /**
     * Returns the highest piece of furniture that includes the given <code>piece</code>
     * with a margin error of 5% of the smallest side length.
     * @since 4.4
     */
    protected getHighestSurroundingPieceOfFurniture(piece: HomePieceOfFurniture): HomePieceOfFurniture | null {
        return this.getHighestSurroundingPieceOfFurnitureWithIgnoredFurniture(piece, []);
    }

    /** @java getHighestSurroundingPieceOfFurniture(com.eteks.sweethome3d.model.HomePieceOfFurniture,java.util.List) */
    private getHighestSurroundingPieceOfFurnitureWithIgnoredFurniture(piece: HomePieceOfFurniture, ignoredFurniture: HomePieceOfFurniture[]): HomePieceOfFurniture | null {
        let highestSurroundingPiece: HomePieceOfFurniture | null = null;
        let highestElevation = Math.fround(1.4E-45); // Float.MIN_VALUE, 1.4E-45 as a float (defect 423, FC:1881)
        for (const surroundingPiece of this.getSurroundingFurnitureWithIgnoredFurniture(piece, ignoredFurniture, 0.05, false)) {
            let elevation = surroundingPiece.getElevation();
            if (surroundingPiece.isHorizontallyRotated()) {
                elevation = Math.fround(elevation + surroundingPiece.getHeightInPlan());
            } else {
                elevation = Math.fround(elevation + Math.fround(surroundingPiece.getHeight() * surroundingPiece.getDropOnTopElevation()));
            }
            if (elevation > highestElevation) {
                highestElevation = elevation;
                highestSurroundingPiece = surroundingPiece;
            }
        }
        return highestSurroundingPiece;
    }

    /**
     * Returns the shelf units which include the given <code>piece</code>
     * with a margin error of 20% of the smallest side length.
     * @since 7.2
     */
    protected getSurroundingFurniture(piece: HomePieceOfFurniture): HomePieceOfFurniture[] {
        return this.getSurroundingFurnitureWithIgnoredFurniture(piece, [], 0.2, true);
    }

    /** @java getSurroundingFurniture(com.eteks.sweethome3d.model.HomePieceOfFurniture,java.util.List,float,boolean) */
    private getSurroundingFurnitureWithIgnoredFurniture(piece: HomePieceOfFurniture, ignoredFurniture: HomePieceOfFurniture[], marginError: number,
                                                        includeShelfUnits: boolean): HomePieceOfFurniture[] {
        const piecePoints = piece.getPoints();
        // a float product of the smallest side and the float marginError (defect 423, FC:1912)
        const margin = Math.fround(Math.min(piece.getWidthInPlan(), piece.getDepthInPlan()) * Math.fround(marginError));
        const surroundingFurniture: HomePieceOfFurniture[] = [];
        for (const homePiece of this.getFurnitureInSameGroup(piece)) {
            if (homePiece !== piece
                && ignoredFurniture.indexOf(homePiece) < 0
                && this.isPieceOfFurnitureVisibleAtSelectedLevel(homePiece)
                && (homePiece.getDropOnTopElevation() >= 0
                    || (includeShelfUnits && homePiece instanceof HomeShelfUnit))) {
                let surroundingPieceContainsPiece = true;
                for (const point of piecePoints) {
                    if (!homePiece.containsPoint(point[0], point[1], margin)) {
                        surroundingPieceContainsPiece = false;
                        break;
                    }
                }
                if (surroundingPieceContainsPiece) {
                    surroundingFurniture.push(homePiece);
                }
            }
        }
        return surroundingFurniture;
    }

    /**
     * Returns the furniture list of the given <code>piece</code> which belongs to same group
     * or home furniture if it doesn't belong to home furniture.
     * @since 5.0
     */
    protected getFurnitureInSameGroup(piece: HomePieceOfFurniture): HomePieceOfFurniture[] {
        const homeFurniture = this.home.getFurniture();
        const furnitureInSameGroup = FurnitureController.getFurnitureInSameGroupWithFurniture(piece, homeFurniture);
        if (furnitureInSameGroup != null) {
            return furnitureInSameGroup;
        } else {
            return homeFurniture;
        }
    }

    /** @java getFurnitureInSameGroup(com.eteks.sweethome3d.model.HomePieceOfFurniture,java.util.List) */
    private static getFurnitureInSameGroupWithFurniture(piece: HomePieceOfFurniture, furniture: HomePieceOfFurniture[]): HomePieceOfFurniture[] | null {
        for (const piece2 of furniture) {
            if (piece2 === piece) {
                return furniture;
            } else if (piece2 instanceof HomeFurnitureGroup) {
                const siblingFurniture = FurnitureController.getFurnitureInSameGroupWithFurniture(piece, piece2.getFurniture());
                if (siblingFurniture != null) {
                    return siblingFurniture;
                }
            }
        }
        return null;
    }

    /**
     * Returns <code>true</code> if the given piece is viewable and
     * its height and elevation make it viewable at the selected level in home.
     * @since 4.4
     */
    protected isPieceOfFurnitureVisibleAtSelectedLevel(piece: HomePieceOfFurniture): boolean {
        const selectedLevel = this.home.getSelectedLevel();
        const pieceLevel = piece.getLevel();
        return piece.isVisible()
            && (pieceLevel == null || pieceLevel.isViewable())
            && (pieceLevel === selectedLevel || piece.isAtLevel(selectedLevel));
    }

    /**
     * Controls the change of value of a visual property in home.
     * @deprecated {@link #setVisualProperty(String, Object) setVisualProperty} should be replaced by a call to
     * {@link #setHomeProperty(String, String)} to ensure the property can be easily saved and read.
     * @since 5.0
     */
    public setVisualProperty(propertyName: string, propertyValue: unknown): void {
        this.home.setVisualProperty(propertyName, propertyValue);
    }

    /**
     * Controls the change of value of a property in home.
     * @since 5.2
     */
    public setHomeProperty(propertyName: string, propertyValue: string): void {
        this.home.setProperty(propertyName, propertyValue);
    }
}

namespace FurnitureController {
    /** The pieces of one group (null for home), each with its index in it, sorted in the ascending order of their index. */
    export interface PiecesOfGroup<T extends HomePieceOfFurniture> {
        group: HomeFurnitureGroup | null;
        entries: Array<{ index: number, piece: T }>;
    }

    /** Undoable edit for furniture added to home. */
    export class FurnitureAdditionUndoableEdit extends LocalizedUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.FurnitureController.FurnitureAdditionUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        private readonly home: Home;

        private readonly allLevelsSelection: boolean;

        private readonly oldSelection: Selectable[];

        private readonly oldBasePlanLocked: boolean;

        private readonly newFurniture: HomePieceOfFurniture[];

        private readonly newFurnitureIndex: number[];

        private readonly newFurnitureGroups: Array<HomeFurnitureGroup | null> | null;

        private readonly newFurnitureLevels: Array<Level | null> | null;

        private readonly furnitureLevel: Level | null;

        private readonly newBasePlanLocked: boolean;

        public constructor(home: Home, preferences: UserPreferences, oldSelection: Selectable[], oldBasePlanLocked: boolean, allLevelsSelection: boolean,
                           newFurniture: HomePieceOfFurniture[], newFurnitureIndex: number[], newFurnitureGroups: Array<HomeFurnitureGroup | null> | null,
                           newFurnitureLevels: Array<Level | null> | null, furnitureLevel: Level | null, newBasePlanLocked: boolean) {
            super(preferences, FurnitureController, "undoAddFurnitureName");
            this.home = home;
            this.oldSelection = oldSelection;
            this.oldBasePlanLocked = oldBasePlanLocked;
            this.allLevelsSelection = allLevelsSelection;
            this.newFurniture = newFurniture;
            this.newFurnitureIndex = newFurnitureIndex;
            this.newFurnitureGroups = newFurnitureGroups;
            this.newFurnitureLevels = newFurnitureLevels;
            this.furnitureLevel = furnitureLevel;
            this.newBasePlanLocked = newBasePlanLocked;
        }

        public undo(): void {
            super.undo();
            FurnitureController.doDeleteFurniture(this.home, this.newFurniture, this.oldBasePlanLocked, this.allLevelsSelection);
            this.home.setSelectedItems(this.oldSelection.slice(0));
        }

        public redo(): void {
            super.redo();
            FurnitureController.doAddFurniture(this.home, this.newFurniture, this.newFurnitureGroups, this.newFurnitureIndex, this.furnitureLevel,
                this.newFurnitureLevels, this.newBasePlanLocked, false);
        }
    }

    /** Undoable edit for furniture deleted from home. */
    export class FurnitureDeletionUndoableEdit extends LocalizedUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.FurnitureController.FurnitureDeletionUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        private readonly home: Home;

        private readonly oldSelection: Selectable[];

        private readonly basePlanLocked: boolean;

        private readonly allLevelsSelection: boolean;

        private readonly furniture: HomePieceOfFurniture[];

        private readonly furnitureIndex: number[];

        private readonly furnitureGroups: Array<HomeFurnitureGroup | null>;

        private readonly furnitureLevels: Array<Level | null>;

        public constructor(home: Home, preferences: UserPreferences, oldSelection: Selectable[], basePlanLocked: boolean, allLevelsSelection: boolean,
                           furniture: HomePieceOfFurniture[], furnitureIndex: number[], furnitureGroups: Array<HomeFurnitureGroup | null>,
                           furnitureLevels: Array<Level | null>) {
            super(preferences, FurnitureController, "undoDeleteSelectionName");
            this.home = home;
            this.oldSelection = oldSelection;
            this.basePlanLocked = basePlanLocked;
            this.allLevelsSelection = allLevelsSelection;
            this.furniture = furniture;
            this.furnitureIndex = furnitureIndex;
            this.furnitureGroups = furnitureGroups;
            this.furnitureLevels = furnitureLevels;
        }

        public undo(): void {
            super.undo();
            FurnitureController.doAddFurniture(this.home, this.furniture, this.furnitureGroups, this.furnitureIndex, null,
                this.furnitureLevels, this.basePlanLocked, this.allLevelsSelection);
            this.home.setSelectedItems(this.oldSelection.slice(0));
        }

        public redo(): void {
            super.redo();
            this.home.setSelectedItems(this.furniture.slice(0));
            FurnitureController.doDeleteFurniture(this.home, this.furniture, this.basePlanLocked, false);
        }
    }

    /** Undoable edit for furniture grouping. */
    export class FurnitureGroupingUndoableEdit extends LocalizedUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.FurnitureController.FurnitureGroupingUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        private readonly home: Home;

        private readonly oldSelection: Selectable[];

        private readonly basePlanLocked: boolean;

        private readonly allLevelsSelection: boolean;

        private readonly groupedPieces: HomePieceOfFurniture[];

        private readonly groupedPiecesIndex: number[];

        private readonly groupedPiecesGroups: Array<HomeFurnitureGroup | null>;

        private readonly groupedPiecesLevel: Array<Level | null>;

        private readonly groupedPiecesElevation: number[];

        private readonly groupedPiecesVisible: boolean[];

        private readonly newGroup: HomeFurnitureGroup;

        private readonly groupIndex: number;

        private readonly groupLevel: Level | null;

        private readonly groupPiecesNewElevation: number[];

        private readonly movable: boolean;

        public constructor(home: Home, preferences: UserPreferences, oldSelection: Selectable[], basePlanLocked: boolean, allLevelsSelection: boolean,
                           groupedPieces: HomePieceOfFurniture[], groupedPiecesIndex: number[], groupedPiecesGroups: Array<HomeFurnitureGroup | null>,
                           groupedPiecesLevel: Array<Level | null>, groupedPiecesElevation: number[], groupedPiecesVisible: boolean[],
                           newGroup: HomeFurnitureGroup, groupIndex: number, groupLevel: Level | null, groupPiecesNewElevation: number[], movable: boolean) {
            super(preferences, FurnitureController, "undoGroupName");
            this.home = home;
            this.basePlanLocked = basePlanLocked;
            this.oldSelection = oldSelection;
            this.allLevelsSelection = allLevelsSelection;
            this.groupedPieces = groupedPieces;
            this.groupedPiecesIndex = groupedPiecesIndex;
            this.groupedPiecesGroups = groupedPiecesGroups;
            this.groupedPiecesLevel = groupedPiecesLevel;
            this.groupedPiecesElevation = groupedPiecesElevation;
            this.groupedPiecesVisible = groupedPiecesVisible;
            this.newGroup = newGroup;
            this.groupIndex = groupIndex;
            this.groupLevel = groupLevel;
            this.groupPiecesNewElevation = groupPiecesNewElevation;
            this.movable = movable;
        }

        public undo(): void {
            super.undo();
            FurnitureController.doUngroupFurniture(this.home, [this.newGroup], this.groupedPieces,
                this.groupedPiecesGroups, this.groupedPiecesIndex, this.groupedPiecesLevel, this.basePlanLocked, this.allLevelsSelection);
            for (let i = 0; i < this.groupedPieces.length; i++) {
                this.groupedPieces[i].setElevation(this.groupedPiecesElevation[i]);
                this.groupedPieces[i].setVisible(this.groupedPiecesVisible[i]);
            }
            this.home.setSelectedItems(this.oldSelection.slice(0));
        }

        public redo(): void {
            super.redo();
            for (let i = 0; i < this.groupedPieces.length; i++) {
                this.groupedPieces[i].setElevation(this.groupPiecesNewElevation[i]);
                this.groupedPieces[i].setLevel(null);
            }
            this.newGroup.setMovable(this.movable);
            this.newGroup.setVisible(true);
            FurnitureController.doGroupFurniture(this.home, this.groupedPieces, [this.newGroup], null, [this.groupIndex], [this.groupLevel],
                this.basePlanLocked, false);
        }
    }

    /** Undoable edit for furniture ungrouping. */
    export class FurnitureUngroupingUndoableEdit extends LocalizedUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.FurnitureController.FurnitureUngroupingUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        private readonly home: Home;

        private readonly oldBasePlanLocked: boolean;

        private readonly oldSelection: Selectable[];

        private readonly allLevelsSelection: boolean;

        private readonly groups: HomeFurnitureGroup[];

        private readonly groupsIndex: number[];

        private readonly groupsGroups: Array<HomeFurnitureGroup | null>;

        private readonly groupsLevels: Array<Level | null>;

        private readonly ungroupedPieces: HomePieceOfFurniture[];

        private readonly ungroupedPiecesIndex: number[];

        private readonly ungroupedPiecesGroups: Array<HomeFurnitureGroup | null>;

        private readonly ungroupedPiecesLevels: Array<Level | null>;

        private readonly newBasePlanLocked: boolean;

        public constructor(home: Home, preferences: UserPreferences, oldSelection: Selectable[], oldBasePlanLocked: boolean, allLevelsSelection: boolean,
                           groups: HomeFurnitureGroup[], groupsIndex: number[], groupsGroups: Array<HomeFurnitureGroup | null>,
                           groupsLevels: Array<Level | null>, ungroupedPieces: HomePieceOfFurniture[], ungroupedPiecesIndex: number[],
                           ungroupedPiecesGroups: Array<HomeFurnitureGroup | null>, ungroupedPiecesLevels: Array<Level | null>, newBasePlanLocked: boolean) {
            super(preferences, FurnitureController, "undoUngroupName");
            this.home = home;
            this.oldSelection = oldSelection;
            this.oldBasePlanLocked = oldBasePlanLocked;
            this.allLevelsSelection = allLevelsSelection;
            this.groups = groups;
            this.groupsIndex = groupsIndex;
            this.groupsGroups = groupsGroups;
            this.groupsLevels = groupsLevels;
            this.ungroupedPieces = ungroupedPieces;
            this.ungroupedPiecesIndex = ungroupedPiecesIndex;
            this.ungroupedPiecesGroups = ungroupedPiecesGroups;
            this.ungroupedPiecesLevels = ungroupedPiecesLevels;
            this.newBasePlanLocked = newBasePlanLocked;
        }

        public undo(): void {
            super.undo();
            FurnitureController.doGroupFurniture(this.home, this.ungroupedPieces, this.groups, this.groupsGroups, this.groupsIndex, this.groupsLevels,
                this.oldBasePlanLocked, this.allLevelsSelection);
            this.home.setSelectedItems(this.oldSelection.slice(0));
        }

        public redo(): void {
            super.redo();
            FurnitureController.doUngroupFurniture(this.home, this.groups, this.ungroupedPieces, this.ungroupedPiecesGroups, this.ungroupedPiecesIndex,
                this.ungroupedPiecesLevels, this.newBasePlanLocked, false);
        }
    }

    /** Undoable edit for furniture alignment. */
    export abstract class FurnitureAlignmentUndoableEdit extends LocalizedUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.FurnitureController.FurnitureAlignmentUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        private readonly home: Home;

        private readonly oldSelection: Selectable[];

        private readonly selectedFurniture: HomePieceOfFurniture[];

        private readonly leadPiece: HomePieceOfFurniture | null;

        private readonly alignedFurniture: HomePieceOfFurniture[];

        private readonly oldX: number[];

        private readonly oldY: number[];

        public constructor(home: Home, preferences: UserPreferences, oldSelection: Selectable[], selectedFurniture: HomePieceOfFurniture[],
                           leadPiece: HomePieceOfFurniture | null) {
            super(preferences, FurnitureController, "undoAlignName");
            this.home = home;
            this.oldSelection = oldSelection;
            this.selectedFurniture = selectedFurniture;
            this.leadPiece = leadPiece;
            this.alignedFurniture = new Array<HomePieceOfFurniture>(leadPiece == null ? selectedFurniture.length : selectedFurniture.length - 1);
            this.oldX = new Array<number>(this.alignedFurniture.length);
            this.oldY = new Array<number>(this.alignedFurniture.length);
            let i = 0;
            for (const piece of selectedFurniture) {
                if (piece !== leadPiece) {
                    this.alignedFurniture[i] = piece;
                    this.oldX[i] = piece.getX();
                    this.oldY[i] = piece.getY();
                    i++;
                }
            }
        }

        public undo(): void {
            super.undo();
            FurnitureController.undoAlignFurniture(this.alignedFurniture, this.oldX, this.oldY);
            this.home.setSelectedItems(this.oldSelection.slice(0));
        }

        public redo(): void {
            super.redo();
            this.home.setSelectedItems(this.selectedFurniture.slice(0));
            this.alignFurniture();
        }

        /**
         * The lead piece, null when the controller did not see the selection: Java then throws reading its points, in <code>getMinX</code> and its
         * siblings (the parameter is named <code>piece</code>) or in the side alignments (<code>leadPiece</code>).
         */
        protected static nonNullLeadPiece(leadPiece: HomePieceOfFurniture | null, parameter: "piece" | "leadPiece"): HomePieceOfFurniture {
            if (leadPiece == null) {
                throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.HomePieceOfFurniture.getPoints()" because "' + parameter + '" is null');
            }
            return leadPiece;
        }

        /** @java alignFurniture() */
        public alignFurniture(): void {
            this.alignFurnitureWithAlignedFurniture(this.alignedFurniture, this.leadPiece);
        }

        /**
         * Aligns the pieces on the lead piece, null when the controller did not see the selection (Java then throws a NullPointerException
         * reading the lead piece).
         * @java alignFurniture(com.eteks.sweethome3d.model.HomePieceOfFurniture[],com.eteks.sweethome3d.model.HomePieceOfFurniture)
         */
        public abstract alignFurnitureWithAlignedFurniture(alignedFurniture: HomePieceOfFurniture[], leadPiece: HomePieceOfFurniture | null): void;
    }

    /** Undoable edit for furniture distribution. */
    export class FurnitureDistributionUndoableEdit extends LocalizedUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.FurnitureController.FurnitureDistributionUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        private readonly home: Home;

        private readonly oldSelection: Selectable[];

        private readonly oldX: number[];

        private readonly oldY: number[];

        private readonly alignedFurniture: HomePieceOfFurniture[];

        private readonly horizontal: boolean;

        public constructor(home: Home, preferences: UserPreferences, oldSelection: Selectable[], oldX: number[], oldY: number[],
                           alignedFurniture: HomePieceOfFurniture[], horizontal: boolean) {
            super(preferences, FurnitureController, "undoDistributeName");
            this.home = home;
            this.oldSelection = oldSelection;
            this.oldX = oldX;
            this.oldY = oldY;
            this.alignedFurniture = alignedFurniture;
            this.horizontal = horizontal;
        }

        public undo(): void {
            super.undo();
            FurnitureController.undoAlignFurniture(this.alignedFurniture, this.oldX, this.oldY);
            this.home.setSelectedItems(this.oldSelection.slice(0));
        }

        public redo(): void {
            super.redo();
            this.home.setSelectedItems(this.alignedFurniture.slice(0));
            FurnitureController.doDistributeFurnitureAlongAxis(this.alignedFurniture, this.horizontal);
        }
    }

    /** Undoable edit for furniture elevation reset. */
    export class FurnitureElevationResetUndoableEdit extends LocalizedUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.FurnitureController.FurnitureElevationResetUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        private readonly home: Home;

        private readonly oldSelection: Selectable[];

        private readonly furnitureOldElevation: number[];

        private readonly selectedFurniture: HomePieceOfFurniture[];

        private readonly furnitureNewElevation: number[];

        public constructor(home: Home, preferences: UserPreferences, oldSelection: Selectable[], furnitureOldElevation: number[],
                           selectedFurniture: HomePieceOfFurniture[], furnitureNewElevation: number[]) {
            super(preferences, FurnitureController, "undoResetElevation");
            this.home = home;
            this.oldSelection = oldSelection;
            this.furnitureOldElevation = furnitureOldElevation;
            this.selectedFurniture = selectedFurniture;
            this.furnitureNewElevation = furnitureNewElevation;
        }

        public undo(): void {
            super.undo();
            FurnitureController.doSetFurnitureElevation(this.selectedFurniture, this.furnitureOldElevation);
            this.home.setSelectedItems(this.oldSelection.slice(0));
        }

        public redo(): void {
            super.redo();
            this.home.setSelectedItems(this.selectedFurniture.slice(0));
            FurnitureController.doSetFurnitureElevation(this.selectedFurniture, this.furnitureNewElevation);
        }
    }

    export class FurnitureTopAlignmentUndoableEdit extends FurnitureAlignmentUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.FurnitureController.FurnitureTopAlignmentUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        public constructor(home: Home, preferences: UserPreferences, oldSelection: Selectable[], selectedFurniture: HomePieceOfFurniture[],
                           leadPiece: HomePieceOfFurniture | null) {
            super(home, preferences, oldSelection, selectedFurniture, leadPiece);
        }

        /** @java alignFurniture(com.eteks.sweethome3d.model.HomePieceOfFurniture[],com.eteks.sweethome3d.model.HomePieceOfFurniture) */
        public alignFurnitureWithAlignedFurniture(alignedFurniture: HomePieceOfFurniture[], leadPiece: HomePieceOfFurniture | null): void {
            const minYLeadPiece = FurnitureController.getMinY(FurnitureAlignmentUndoableEdit.nonNullLeadPiece(leadPiece, "piece"));
            for (const piece of alignedFurniture) {
                const minY = FurnitureController.getMinY(piece);
                // a float sum, rounded before the difference (defect 420, FC:1218)
                piece.setY(Math.fround(piece.getY() + minYLeadPiece) - minY);
            }
        }
    }

    export class FurnitureBottomAlignmentUndoableEdit extends FurnitureAlignmentUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.FurnitureController.FurnitureBottomAlignmentUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        public constructor(home: Home, preferences: UserPreferences, oldSelection: Selectable[], selectedFurniture: HomePieceOfFurniture[],
                           leadPiece: HomePieceOfFurniture | null) {
            super(home, preferences, oldSelection, selectedFurniture, leadPiece);
        }

        /** @java alignFurniture(com.eteks.sweethome3d.model.HomePieceOfFurniture[],com.eteks.sweethome3d.model.HomePieceOfFurniture) */
        public alignFurnitureWithAlignedFurniture(alignedFurniture: HomePieceOfFurniture[], leadPiece: HomePieceOfFurniture | null): void {
            const maxYLeadPiece = FurnitureController.getMaxY(FurnitureAlignmentUndoableEdit.nonNullLeadPiece(leadPiece, "piece"));
            for (const piece of alignedFurniture) {
                const maxY = FurnitureController.getMaxY(piece);
                piece.setY(Math.fround(piece.getY() + maxYLeadPiece) - maxY); // defect 420 (FC:1245)
            }
        }
    }

    export class FurnitureLeftAlignmentUndoableEdit extends FurnitureAlignmentUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.FurnitureController.FurnitureLeftAlignmentUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        public constructor(home: Home, preferences: UserPreferences, oldSelection: Selectable[], selectedFurniture: HomePieceOfFurniture[],
                           leadPiece: HomePieceOfFurniture | null) {
            super(home, preferences, oldSelection, selectedFurniture, leadPiece);
        }

        /** @java alignFurniture(com.eteks.sweethome3d.model.HomePieceOfFurniture[],com.eteks.sweethome3d.model.HomePieceOfFurniture) */
        public alignFurnitureWithAlignedFurniture(alignedFurniture: HomePieceOfFurniture[], leadPiece: HomePieceOfFurniture | null): void {
            const minXLeadPiece = FurnitureController.getMinX(FurnitureAlignmentUndoableEdit.nonNullLeadPiece(leadPiece, "piece"));
            for (const piece of alignedFurniture) {
                const minX = FurnitureController.getMinX(piece);
                piece.setX(Math.fround(piece.getX() + minXLeadPiece) - minX); // defect 420 (FC:1272)
            }
        }
    }

    export class FurnitureRightAlignmentUndoableEdit extends FurnitureAlignmentUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.FurnitureController.FurnitureRightAlignmentUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        public constructor(home: Home, preferences: UserPreferences, oldSelection: Selectable[], selectedFurniture: HomePieceOfFurniture[],
                           leadPiece: HomePieceOfFurniture | null) {
            super(home, preferences, oldSelection, selectedFurniture, leadPiece);
        }

        /** @java alignFurniture(com.eteks.sweethome3d.model.HomePieceOfFurniture[],com.eteks.sweethome3d.model.HomePieceOfFurniture) */
        public alignFurnitureWithAlignedFurniture(alignedFurniture: HomePieceOfFurniture[], leadPiece: HomePieceOfFurniture | null): void {
            const maxXLeadPiece = FurnitureController.getMaxX(FurnitureAlignmentUndoableEdit.nonNullLeadPiece(leadPiece, "piece"));
            for (const piece of alignedFurniture) {
                const maxX = FurnitureController.getMaxX(piece);
                piece.setX(Math.fround(piece.getX() + maxXLeadPiece) - maxX); // defect 420 (FC:1299)
            }
        }
    }

    export class FurnitureFrontSideAlignmentUndoableEdit extends FurnitureAlignmentUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.FurnitureController.FurnitureFrontSideAlignmentUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        public constructor(home: Home, preferences: UserPreferences, oldSelection: Selectable[], selectedFurniture: HomePieceOfFurniture[],
                           leadPiece: HomePieceOfFurniture | null) {
            super(home, preferences, oldSelection, selectedFurniture, leadPiece);
        }

        /** @java alignFurniture(com.eteks.sweethome3d.model.HomePieceOfFurniture[],com.eteks.sweethome3d.model.HomePieceOfFurniture) */
        public alignFurnitureWithAlignedFurniture(alignedFurniture: HomePieceOfFurniture[], leadPiece: HomePieceOfFurniture | null): void {
            const lead = FurnitureAlignmentUndoableEdit.nonNullLeadPiece(leadPiece, "leadPiece");
            const points = lead.getPoints();
            const frontLine = new java.awt.geom.Line2D.Float(points[2][0], points[2][1], points[3][0], points[3][1]);
            for (const piece of alignedFurniture) {
                FurnitureController.alignPieceOfFurnitureAlongSides(piece, lead, frontLine, true, null, 0);
            }
        }
    }

    export class FurnitureBackSideAlignmentUndoableEdit extends FurnitureAlignmentUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.FurnitureController.FurnitureBackSideAlignmentUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        public constructor(home: Home, preferences: UserPreferences, oldSelection: Selectable[], selectedFurniture: HomePieceOfFurniture[],
                           leadPiece: HomePieceOfFurniture | null) {
            super(home, preferences, oldSelection, selectedFurniture, leadPiece);
        }

        /** @java alignFurniture(com.eteks.sweethome3d.model.HomePieceOfFurniture[],com.eteks.sweethome3d.model.HomePieceOfFurniture) */
        public alignFurnitureWithAlignedFurniture(alignedFurniture: HomePieceOfFurniture[], leadPiece: HomePieceOfFurniture | null): void {
            const lead = FurnitureAlignmentUndoableEdit.nonNullLeadPiece(leadPiece, "leadPiece");
            const points = lead.getPoints();
            const backLine = new java.awt.geom.Line2D.Float(points[0][0], points[0][1], points[1][0], points[1][1]);
            for (const piece of alignedFurniture) {
                FurnitureController.alignPieceOfFurnitureAlongSides(piece, lead, backLine, false, null, 0);
            }
        }
    }

    export class FurnitureLeftSideAlignmentUndoableEdit extends FurnitureAlignmentUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.FurnitureController.FurnitureLeftSideAlignmentUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        public constructor(home: Home, preferences: UserPreferences, oldSelection: Selectable[], selectedFurniture: HomePieceOfFurniture[],
                           leadPiece: HomePieceOfFurniture | null) {
            super(home, preferences, oldSelection, selectedFurniture, leadPiece);
        }

        /** @java alignFurniture(com.eteks.sweethome3d.model.HomePieceOfFurniture[],com.eteks.sweethome3d.model.HomePieceOfFurniture) */
        public alignFurnitureWithAlignedFurniture(alignedFurniture: HomePieceOfFurniture[], leadPiece: HomePieceOfFurniture | null): void {
            const lead = FurnitureAlignmentUndoableEdit.nonNullLeadPiece(leadPiece, "leadPiece");
            const points = lead.getPoints();
            const leftLine = new java.awt.geom.Line2D.Float(points[3][0], points[3][1], points[0][0], points[0][1]);
            for (const piece of alignedFurniture) {
                FurnitureController.alignPieceOfFurnitureAlongLeftOrRightSides(piece, lead, leftLine, false);
            }
        }
    }

    export class FurnitureRightSideAlignmentUndoableEdit extends FurnitureAlignmentUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.FurnitureController.FurnitureRightSideAlignmentUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        public constructor(home: Home, preferences: UserPreferences, oldSelection: Selectable[], selectedFurniture: HomePieceOfFurniture[],
                           leadPiece: HomePieceOfFurniture | null) {
            super(home, preferences, oldSelection, selectedFurniture, leadPiece);
        }

        /** @java alignFurniture(com.eteks.sweethome3d.model.HomePieceOfFurniture[],com.eteks.sweethome3d.model.HomePieceOfFurniture) */
        public alignFurnitureWithAlignedFurniture(alignedFurniture: HomePieceOfFurniture[], leadPiece: HomePieceOfFurniture | null): void {
            const lead = FurnitureAlignmentUndoableEdit.nonNullLeadPiece(leadPiece, "leadPiece");
            const points = lead.getPoints();
            const rightLine = new java.awt.geom.Line2D.Float(points[1][0], points[1][1], points[2][0], points[2][1]);
            for (const alignedPiece of alignedFurniture) {
                FurnitureController.alignPieceOfFurnitureAlongLeftOrRightSides(alignedPiece, lead, rightLine, true);
            }
        }
    }

    export class FurnitureSideBySideAlignmentUndoableEdit extends FurnitureAlignmentUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.FurnitureController.FurnitureSideBySideAlignmentUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        public constructor(home: Home, preferences: UserPreferences, oldSelection: Selectable[], selectedFurniture: HomePieceOfFurniture[],
                           leadPiece: HomePieceOfFurniture | null) {
            super(home, preferences, oldSelection, selectedFurniture, leadPiece);
        }

        /** @java alignFurniture(com.eteks.sweethome3d.model.HomePieceOfFurniture[],com.eteks.sweethome3d.model.HomePieceOfFurniture) */
        public alignFurnitureWithAlignedFurniture(alignedFurniture: HomePieceOfFurniture[], leadPiece: HomePieceOfFurniture | null): void {
            const lead = FurnitureAlignmentUndoableEdit.nonNullLeadPiece(leadPiece, "leadPiece");
            const points = lead.getPoints();
            // the midpoint of the back line: a float sum, then halved (defect 421, FC:1433)
            const centerLine = new java.awt.geom.Line2D.Float(lead.getX(), lead.getY(),
                Math.fround(points[0][0] + points[1][0]) / 2, Math.fround(points[0][1] + points[1][1]) / 2);
            const furnitureSortedAlongBackLine = FurnitureController.sortFurnitureWithFurniture(alignedFurniture, lead, centerLine);

            const leadPieceIndex = furnitureSortedAlongBackLine.indexOf(lead);
            const backLine = new java.awt.geom.Line2D.Float(points[0][0], points[0][1], points[1][0], points[1][1]);
            // a float that grows by each piece's double width, rounded at each step (defect 421, FC:1440, 1445)
            let sideDistance = lead.getWidthInPlan() / 2;
            for (let i = leadPieceIndex + 1; i < furnitureSortedAlongBackLine.length; i++) {
                sideDistance = Math.fround(sideDistance + FurnitureController.alignPieceOfFurnitureAlongSides(furnitureSortedAlongBackLine[i],
                    lead, backLine, false, centerLine, sideDistance));
            }
            sideDistance = -lead.getWidthInPlan() / 2;
            for (let i = leadPieceIndex - 1; i >= 0; i--) {
                sideDistance = Math.fround(sideDistance - FurnitureController.alignPieceOfFurnitureAlongSides(furnitureSortedAlongBackLine[i],
                    lead, backLine, false, centerLine, sideDistance));
            }
        }
    }
}
