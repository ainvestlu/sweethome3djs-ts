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
 * A MVC controller for home levels view.
 * @author Emmanuel Puybaret
 */
class LevelController implements Controller {
    public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.LevelController";

    public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.viewcontroller.Controller"];

    private readonly home: Home;

    private readonly preferences: UserPreferences;

    private readonly viewFactory: ViewFactory;

    private readonly undoSupport: javax.swing.undo.UndoableEditSupport | null;

    private readonly propertyChangeSupport: PropertyChangeSupport;

    private homeLevelView: DialogView | null = null;

    private name: string | null = null;

    private viewable: boolean | null = null;

    private elevation: number | null = null;

    private elevationIndex: number | null = null;

    private floorThickness: number | null = null;

    private height: number | null = null;

    private levels: Level[] = [];

    private selectedLevelIndex: number | null = null;

    /** Creates the controller of home levels view with undo support. */
    public constructor(home: Home, preferences: UserPreferences, viewFactory: ViewFactory, undoSupport: javax.swing.undo.UndoableEditSupport | null) {
        this.home = home;
        this.preferences = preferences;
        this.viewFactory = viewFactory;
        this.undoSupport = undoSupport;
        this.propertyChangeSupport = new PropertyChangeSupport(this);
        this.updateProperties();
    }

    /** Returns the view associated with this controller. */
    public getView(): DialogView {
        // Create view lazily only once it's needed
        if (this.homeLevelView == null) {
            this.homeLevelView = this.viewFactory.createLevelView(this.preferences, this);
        }
        return this.homeLevelView;
    }

    /** Displays the view controlled by this controller. */
    public displayView(parentView: View): void {
        this.getView().displayView(parentView);
    }

    /** Adds the property change <code>listener</code> in parameter to this controller. */
    public addPropertyChangeListener(property: LevelController.Property, listener: Home.Listener): void {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.LevelController$Property.name()" because "property" is null'); // defect 358
        }
        this.propertyChangeSupport.addPropertyChangeListener(property, listener);
    }

    /** Removes the property change <code>listener</code> in parameter from this controller. */
    public removePropertyChangeListener(property: LevelController.Property, listener: Home.Listener): void {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.LevelController$Property.name()" because "property" is null'); // defect 358
        }
        this.propertyChangeSupport.removePropertyChangeListener(property, listener);
    }

    /** Updates edited properties from selected level in the home edited by this controller. */
    protected updateProperties(): void {
        const selectedLevel = this.home.getSelectedLevel();
        this.setLevels(this.clone(this.home.getLevels().slice(0)));
        if (selectedLevel == null) {
            this.setSelectedLevelIndex(null);
            this.setName(null); // Nothing to edit
            this.setViewable(true);
            this.setElevation(null, false);
            this.setFloorThickness(null);
            this.setHeight(null);
            this.setElevationIndex(null, false);
        } else {
            this.setSelectedLevelIndex(this.home.getLevels().indexOf(selectedLevel));
            this.setName(selectedLevel.getName());
            this.setViewable(selectedLevel.isViewable());
            this.setElevation(selectedLevel.getElevation(), false);
            this.setFloorThickness(selectedLevel.getFloorThickness());
            this.setHeight(selectedLevel.getHeight());
            this.setElevationIndex(selectedLevel.getElevationIndex(), false);
        }
    }

    private clone(levels: Level[]): Level[] {
        for (let i = 0; i < levels.length; i++) {
            levels[i] = levels[i].clone();
        }
        return levels;
    }

    /**
     * Returns the edited level at <code>index</code>: Java reads an array, which throws an ArrayIndexOutOfBoundsException for an index out of
     * range, as the selected level index -1 of a selected level the home does not hold (defect 357).
     */
    private levelAt(index: number): Level {
        return this.levels[Objects.checkArrayIndex(index, this.levels.length)];
    }

    /**
     * Returns <code>true</code> if the given <code>property</code> is editable.
     * Depending on whether a property is editable or not, the view associated to this controller
     * may render it differently.
     * The implementation of this method always returns <code>true</code>.
     */
    public isPropertyEditable(property: LevelController.Property): boolean {
        return true;
    }

    /** Sets the edited name. */
    public setName(name: string | null): void {
        if (name !== this.name) {
            const oldName = this.name;
            this.name = name;
            this.propertyChangeSupport.firePropertyChange("NAME", oldName, name);
            if (this.selectedLevelIndex != null) {
                this.levelAt(this.selectedLevelIndex).setName(name);
                this.propertyChangeSupport.firePropertyChange("LEVELS", null, this.levels);
            }
        }
    }

    /** Returns the edited name. */
    public getName(): string | null {
        return this.name;
    }

    /** Sets the edited viewable attribute. */
    public setViewable(viewable: boolean | null): void {
        if (viewable !== this.viewable) {
            const oldViewable = viewable; // Java reads the new value here (LevelController.java:183)
            this.viewable = viewable;
            this.propertyChangeSupport.firePropertyChange("VIEWABLE", oldViewable, viewable);
            if (viewable != null && this.selectedLevelIndex != null) {
                this.levelAt(this.selectedLevelIndex).setViewable(viewable);
                this.propertyChangeSupport.firePropertyChange("LEVELS", null, this.levels);
            }
        }
    }

    /** Returns the edited viewable attribute. */
    public getViewable(): boolean | null {
        return this.viewable;
    }

    /**
     * Sets the edited elevation, a Java <code>Float</code>: the float of the number, compared as <code>Float.equals</code> does (defect 355).
     * Java's <code>setElevation(Float)</code> and the private <code>setElevation(Float, boolean)</code> are this one method.
     */
    public setElevation(elevation: number | null, updateLevels: boolean = true): void {
        if (elevation != null) {
            elevation = Math.fround(elevation);
        }
        if (!Object.is(elevation, this.elevation)) {
            const oldElevation = this.elevation;
            this.elevation = elevation;
            this.propertyChangeSupport.firePropertyChange("ELEVATION", oldElevation, elevation);

            if (updateLevels && elevation != null && this.selectedLevelIndex != null) {
                const elevationIndex = LevelController.updateLevelElevation(this.levelAt(this.selectedLevelIndex), elevation, this.levels);
                this.setElevationIndex(elevationIndex, false);
                this.updateLevels(this.selectedLevelIndex);
            }
        }
    }

    /**
     * Updates the elevation of the given <code>level</code> and modifies the
     * elevation index of other levels if necessary. Java's private static method, the nested classes' use.
     */
    public static updateLevelElevation(level: Level, elevation: number, levels: ReadonlyArray<Level>): number {
        // Search biggest elevation index at the given elevation
        // and update elevation index of other levels at the current elevation of the modified level
        let levelIndex = levels.length;
        let elevationIndex = 0;
        for (let i = 0; i < levels.length; i++) {
            const homeLevel = levels[i];
            if (homeLevel === level) {
                levelIndex = i;
            } else {
                if (homeLevel.getElevation() === elevation) {
                    elevationIndex = (homeLevel.getElevationIndex() + 1) | 0; // Java's int wraps (defect 356)
                } else if (i > levelIndex
                    && homeLevel.getElevation() === level.getElevation()) {
                    homeLevel.setElevationIndex((homeLevel.getElevationIndex() - 1) | 0);
                }
            }
        }
        level.setElevation(elevation);
        level.setElevationIndex(elevationIndex);
        return elevationIndex;
    }

    /** Returns the edited elevation. */
    public getElevation(): number | null {
        return this.elevation;
    }

    /**
     * Sets the edited elevation index. Java's <code>setElevationIndex(Integer)</code> and the private
     * <code>setElevationIndex(Integer, boolean)</code> are this one method.
     */
    public setElevationIndex(elevationIndex: number | null, updateLevels: boolean = true): void {
        if (elevationIndex !== this.elevationIndex) {
            const oldElevationIndex = this.elevationIndex;
            this.elevationIndex = elevationIndex;
            this.propertyChangeSupport.firePropertyChange("ELEVATION_INDEX", oldElevationIndex, elevationIndex);

            if (updateLevels && elevationIndex != null && this.selectedLevelIndex != null) {
                LevelController.updateLevelElevationIndex(this.levelAt(this.selectedLevelIndex), elevationIndex, this.levels);
                this.updateLevels(this.selectedLevelIndex);
            }
        }
    }

    /**
     * Updates the elevation index of the given <code>level</code> and modifies the
     * elevation index of other levels at same elevation if necessary. Java's private static method, the nested classes' use.
     */
    public static updateLevelElevationIndex(level: Level, elevationIndex: number, levels: ReadonlyArray<Level>): void {
        // Update elevation index of levels with a value between selected level index and new index
        const elevationIndexSignum = Math.signum((elevationIndex - level.getElevationIndex()) | 0);
        for (const homeLevel of levels) {
            if (homeLevel !== level
                && homeLevel.getElevation() === level.getElevation()
                && Math.signum((homeLevel.getElevationIndex() - level.getElevationIndex()) | 0) === elevationIndexSignum
                && Math.signum((homeLevel.getElevationIndex() - elevationIndex) | 0) !== elevationIndexSignum) {
                homeLevel.setElevationIndex((homeLevel.getElevationIndex() - (elevationIndexSignum | 0)) | 0);
            } else if (homeLevel.getElevation() > level.getElevation()) {
                break;
            }
        }
        level.setElevationIndex(elevationIndex);
    }

    /** Orders the edited levels again (Java's <code>updateLevels()</code>, which reads <code>selectedLevelIndex</code> itself; its callers pass it). */
    private updateLevels(selectedLevelIndex: number): void {
        // Create a temporary home with levels to update their order
        const tempHome = new Home();
        const selectedLevel = this.levelAt(selectedLevelIndex);
        for (const homeLevel of this.levels) {
            tempHome.addLevel(homeLevel);
        }
        const updatedLevels = tempHome.getLevels();
        this.setLevels(updatedLevels.slice(0));
        this.setSelectedLevelIndex(updatedLevels.indexOf(selectedLevel));
    }

    /** Returns the edited elevation index. */
    public getElevationIndex(): number | null {
        return this.elevationIndex;
    }

    /** Sets the edited floor thickness, a Java <code>Float</code> (defect 355). */
    public setFloorThickness(floorThickness: number | null): void {
        if (floorThickness != null) {
            floorThickness = Math.fround(floorThickness);
        }
        if (!Object.is(floorThickness, this.floorThickness)) {
            const oldFloorThickness = this.floorThickness;
            this.floorThickness = floorThickness;
            this.propertyChangeSupport.firePropertyChange("FLOOR_THICKNESS", oldFloorThickness, floorThickness);
            if (floorThickness != null && this.selectedLevelIndex != null) {
                this.levelAt(this.selectedLevelIndex).setFloorThickness(floorThickness);
                this.propertyChangeSupport.firePropertyChange("LEVELS", null, this.levels);
            }
        }
    }

    /** Returns the edited floor thickness. */
    public getFloorThickness(): number | null {
        return this.floorThickness;
    }

    /** Sets the edited height, a Java <code>Float</code> (defect 355). */
    public setHeight(height: number | null): void {
        if (height != null) {
            height = Math.fround(height);
        }
        if (!Object.is(height, this.height)) {
            const oldHeight = this.height;
            this.height = height;
            this.propertyChangeSupport.firePropertyChange("HEIGHT", oldHeight, height);
            if (height != null && this.selectedLevelIndex != null) {
                this.levelAt(this.selectedLevelIndex).setHeight(height);
                this.propertyChangeSupport.firePropertyChange("LEVELS", null, this.levels);
            }
        }
    }

    /** Returns the edited height. */
    public getHeight(): number | null {
        return this.height;
    }

    /** Sets home levels. */
    private setLevels(levels: Level[]): void {
        if (levels !== this.levels) {
            const oldLevels = this.levels;
            this.levels = levels;
            this.propertyChangeSupport.firePropertyChange("LEVELS", oldLevels, levels);
        }
    }

    /** Returns a copy of home levels. */
    public getLevels(): Level[] {
        return this.levels.slice(0);
    }

    /** Sets the selected level index. */
    private setSelectedLevelIndex(selectedLevelIndex: number | null): void {
        if (selectedLevelIndex !== this.selectedLevelIndex) {
            const oldSelectedLevelIndex = this.selectedLevelIndex;
            this.selectedLevelIndex = selectedLevelIndex;
            this.propertyChangeSupport.firePropertyChange("SELECT_LEVEL_INDEX", oldSelectedLevelIndex, selectedLevelIndex);
        }
    }

    /** Returns the selected level index. */
    public getSelectedLevelIndex(): number | null {
        return this.selectedLevelIndex;
    }

    /** Controls the modification of selected level in the edited home. */
    public modifyLevels(): void {
        const selectedLevel = this.home.getSelectedLevel();
        if (selectedLevel != null) {
            const oldSelection = this.home.getSelectedItems();
            const name = this.getName();
            const viewable = this.getViewable();
            const elevation = this.getElevation();
            const floorThickness = this.getFloorThickness();
            const height = this.getHeight();
            const elevationIndex = this.getElevationIndex();

            const modifiedLevel = new LevelController.ModifiedLevel(selectedLevel);
            // Apply modification
            LevelController.doModifyLevel(this.home, modifiedLevel, name, viewable, elevation, floorThickness, height, elevationIndex);
            if (this.undoSupport != null) {
                const undoableEdit = new LevelController.LevelModificationUndoableEdit(this.home, this.preferences, oldSelection.slice(0),
                    modifiedLevel, name, viewable, elevation, floorThickness, height, elevationIndex);
                this.undoSupport.postEdit(undoableEdit);
            }
            if (name != null) {
                this.preferences.addAutoCompletionString("LevelName", name);
            }
        }
    }

    /** Modifies level properties with the values in parameter. Java's private static method, the nested classes' use. */
    public static doModifyLevel(home: Home, modifiedLevel: LevelController.ModifiedLevel,
                                name: string | null, viewable: boolean | null, elevation: number | null,
                                floorThickness: number | null, height: number | null,
                                elevationIndex: number | null): void {
        const level = modifiedLevel.getLevel();
        if (name != null) {
            level.setName(name);
        }
        if (viewable != null) {
            const selectedItems = home.getSelectedItems();
            level.setViewable(viewable);
            home.setSelectedItems(LevelController.getViewableSublist(selectedItems));
        }
        if (elevation != null
            && elevation !== level.getElevation()) {
            LevelController.updateLevelElevation(level, elevation, home.getLevels());
        }
        if (elevationIndex != null) {
            LevelController.updateLevelElevationIndex(level, elevationIndex, home.getLevels());
        }
        if (!home.getEnvironment().isAllLevelsVisible()) {
            // Update visibility of levels
            const selectedLevel = home.getSelectedLevel();
            let visible = true;
            for (const homeLevel of home.getLevels()) {
                homeLevel.setVisible(visible);
                if (homeLevel === selectedLevel) {
                    visible = false;
                }
            }
        }
        if (floorThickness != null) {
            level.setFloorThickness(floorThickness);
        }
        if (height != null) {
            level.setHeight(height);
        }
    }

    /** Returns a sub list of <code>items</code> that are at a viewable level. */
    private static getViewableSublist(items: ReadonlyArray<Selectable>): Selectable[] {
        const viewableItems: Selectable[] = [];
        for (const item of items) {
            if (!LevelController.isElevatable(item)) {
                viewableItems.push(item);
            } else {
                const itemLevel = item.getLevel();
                if (itemLevel == null) {
                    throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.Level.isViewable()" because the return value of "com.eteks.sweethome3d.model.Elevatable.getLevel()" is null');
                }
                if (itemLevel.isViewable()) {
                    viewableItems.push(item);
                }
            }
        }
        return viewableItems;
    }

    /** Returns <code>true</code> if the class of <code>item</code> lists the interface Elevatable, as Java's <code>item instanceof Elevatable</code> does. */
    private static isElevatable(item: Selectable): item is Selectable & Elevatable {
        const type = item != null ? item.constructor as HomeObject.JavaClass : null;
        return type != null && type.__interfaces != null && type.__interfaces.indexOf("com.eteks.sweethome3d.model.Elevatable") >= 0;
    }

    /** Restores level properties from the values stored in <code>modifiedLevel</code>. Java's private static method, the nested classes' use. */
    public static undoModifyLevel(home: Home, modifiedLevel: LevelController.ModifiedLevel): void {
        modifiedLevel.reset();
        const level = modifiedLevel.getLevel();
        if (modifiedLevel.getElevation() !== level.getElevation()) {
            LevelController.updateLevelElevation(level, modifiedLevel.getElevation(), home.getLevels());
        }
        if (modifiedLevel.getElevationIndex() !== level.getElevationIndex()) {
            LevelController.updateLevelElevationIndex(level, modifiedLevel.getElevationIndex(), home.getLevels());
        }
    }
}

namespace LevelController {
    /** The properties that may be edited by the view associated to this controller. */
    export type Property = "VIEWABLE" | "NAME" | "ELEVATION" | "ELEVATION_INDEX" | "FLOOR_THICKNESS" | "HEIGHT" | "LEVELS" | "SELECT_LEVEL_INDEX";

    /**
     * Undoable edit for level modification. This class isn't anonymous to avoid
     * being bound to controller and its view.
     */
    export class LevelModificationUndoableEdit extends LocalizedUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.LevelController.LevelModificationUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        private readonly home: Home;

        private readonly oldSelection: Selectable[];

        private readonly modifiedLevel: ModifiedLevel;

        private readonly name: string | null;

        private readonly viewable: boolean | null;

        private readonly elevation: number | null;

        private readonly floorThickness: number | null;

        private readonly height: number | null;

        private readonly elevationIndex: number | null;

        public constructor(home: Home, preferences: UserPreferences, oldSelection: Selectable[], modifiedLevel: ModifiedLevel,
                           name: string | null, viewable: boolean | null, elevation: number | null, floorThickness: number | null,
                           height: number | null, elevationIndex: number | null) {
            super(preferences, LevelController, "undoModifyLevelName");
            this.home = home;
            this.oldSelection = oldSelection;
            this.modifiedLevel = modifiedLevel;
            this.name = name;
            this.viewable = viewable;
            this.elevation = elevation;
            this.floorThickness = floorThickness;
            this.height = height;
            this.elevationIndex = elevationIndex;
        }

        public undo(): void {
            super.undo();
            LevelController.undoModifyLevel(this.home, this.modifiedLevel);
            this.home.setSelectedLevel(this.modifiedLevel.getLevel());
            this.home.setSelectedItems(this.oldSelection.slice(0));
        }

        public redo(): void {
            super.redo();
            this.home.setSelectedLevel(this.modifiedLevel.getLevel());
            LevelController.doModifyLevel(this.home, this.modifiedLevel, this.name, this.viewable,
                this.elevation, this.floorThickness, this.height, this.elevationIndex);
        }
    }

    /** Stores the current properties values of a modified level. */
    export class ModifiedLevel {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.LevelController.ModifiedLevel";

        private readonly level: Level;

        private readonly name: string | null;

        private readonly viewable: boolean;

        private readonly elevation: number;

        private readonly floorThickness: number;

        private readonly height: number;

        private readonly elevationIndex: number;

        public constructor(level: Level) {
            this.level = level;
            this.name = level.getName();
            this.viewable = level.isViewable();
            this.elevation = level.getElevation();
            this.floorThickness = level.getFloorThickness();
            this.height = level.getHeight();
            this.elevationIndex = level.getElevationIndex();
        }

        public getLevel(): Level {
            return this.level;
        }

        public getElevation(): number {
            return this.elevation;
        }

        public getElevationIndex(): number {
            return this.elevationIndex;
        }

        public reset(): void {
            this.level.setName(this.name);
            this.level.setViewable(this.viewable);
            this.level.setFloorThickness(this.floorThickness);
            this.level.setHeight(this.height);
        }
    }
}
