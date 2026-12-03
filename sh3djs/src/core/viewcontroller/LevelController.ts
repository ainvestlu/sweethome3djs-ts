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
 * Creates the controller of home levels view with undo support.
 * @param {Home} home
 * @param {UserPreferences} preferences
 * @param {Object} viewFactory
 * @param {javax.swing.undo.UndoableEditSupport} undoSupport
 * @class
 * @author Emmanuel Puybaret
 */
class LevelController implements Controller {
    /*private*/ home: Home;

    /*private*/ preferences: any;

    /*private*/ viewFactory: ViewFactory;

    /*private*/ undoSupport: javax.swing.undo.UndoableEditSupport;

    /*private*/ propertyChangeSupport: PropertyChangeSupport;

    /*private*/ homeLevelView: DialogView;

    /*private*/ name: string;

    /*private*/ viewable: boolean;

    /*private*/ elevation: number;

    /*private*/ elevationIndex: number;

    /*private*/ floorThickness: number;

    /*private*/ height: number;

    /*private*/ levels: Level[];

    /*private*/ selectedLevelIndex: number;

    public constructor(home: Home, preferences: any, viewFactory: ViewFactory, undoSupport: javax.swing.undo.UndoableEditSupport) {
        if (this.home === undefined) { this.home = null; }
        if (this.preferences === undefined) { this.preferences = null; }
        if (this.viewFactory === undefined) { this.viewFactory = null; }
        if (this.undoSupport === undefined) { this.undoSupport = null; }
        if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; }
        if (this.homeLevelView === undefined) { this.homeLevelView = null; }
        if (this.name === undefined) { this.name = null; }
        if (this.viewable === undefined) { this.viewable = null; }
        if (this.elevation === undefined) { this.elevation = null; }
        if (this.elevationIndex === undefined) { this.elevationIndex = null; }
        if (this.floorThickness === undefined) { this.floorThickness = null; }
        if (this.height === undefined) { this.height = null; }
        if (this.levels === undefined) { this.levels = null; }
        if (this.selectedLevelIndex === undefined) { this.selectedLevelIndex = null; }
        this.home = home;
        this.preferences = preferences;
        this.viewFactory = viewFactory;
        this.undoSupport = undoSupport;
        this.propertyChangeSupport = new PropertyChangeSupport(this);
        this.updateProperties();
    }

    /**
     * Returns the view associated with this controller.
     * @return {Object}
     */
    public getView(): DialogView {
        if (this.homeLevelView == null){
            this.homeLevelView = this.viewFactory.createLevelView(this.preferences, this);
        }
        return this.homeLevelView;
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
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.LevelController$Property.name()" because "property" is null'); // defect 358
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
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.LevelController$Property.name()" because "property" is null'); // defect 358
        }
        this.propertyChangeSupport.removePropertyChangeListener(/* name */property, listener);
    }

    /**
     * Updates edited properties from selected level in the home edited by this controller.
     */
    updateProperties() {
        const selectedLevel: Level = this.home.getSelectedLevel();
        this.setLevels(this.clone(/* toArray */((a1, a2) => { if(a1.length >= a2.length) { a1.length=0; a1.push.apply(a1, a2); return a1; } else { return a2.slice(0); } })([], this.home.getLevels())));
        if (selectedLevel == null){
            this.setSelectedLevelIndex(null);
            this.setName(null);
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

    /**
     * Returns the edited level at <code>index</code>: Java reads an array, which throws an ArrayIndexOutOfBoundsException for an index out of
     * range, as the selected level index -1 of a selected level the home does not hold (defect 357).
     */
    private levelAt(index: number): Level {
        return this.levels[Objects.checkArrayIndex(index, this.levels.length)];
    }

    clone(levels: Level[]): Level[] {
        for(let i: number = 0; i < levels.length; i++) {{
            levels[i] = /* clone *//* clone */((o: any) => { if (o.clone != undefined) { return (<any>o).clone(); } else { let clone = Object.create(o); for(let p in o) { if (o.hasOwnProperty(p)) clone[p] = o[p]; } return clone; } })(levels[i]);
        };}
        return levels;
    }

    /**
     * Returns <code>true</code> if the given <code>property</code> is editable.
     * Depending on whether a property is editable or not, the view associated to this controller
     * may render it differently.
     * The implementation of this method always returns <code>true</code>.
     * @param {string} property
     * @return {boolean}
     */
    public isPropertyEditable(property: any): boolean {
        return true;
    }

    /**
     * Sets the edited name.
     * @param {string} name
     */
    public setName(name: string) {
        if (name !== this.name){
            const oldName: string = this.name;
            this.name = name;
            this.propertyChangeSupport.firePropertyChange(/* name */"NAME", oldName, name);
            if (this.selectedLevelIndex != null){
                this.levelAt(this.selectedLevelIndex).setName(name);
                this.propertyChangeSupport.firePropertyChange(/* name */"LEVELS", null, this.levels);
            }
        }
    }

    /**
     * Returns the edited name.
     * @return {string}
     */
    public getName(): string {
        return this.name;
    }

    /**
     * Sets the edited viewable attribute.
     * @param {boolean} viewable
     */
    public setViewable(viewable: boolean) {
        if (viewable !== this.viewable){
            const oldViewable: boolean = viewable;
            this.viewable = viewable;
            this.propertyChangeSupport.firePropertyChange(/* name */"VIEWABLE", oldViewable, viewable);
            if (viewable != null && this.selectedLevelIndex != null){
                this.levelAt(this.selectedLevelIndex).setViewable(viewable);
                this.propertyChangeSupport.firePropertyChange(/* name */"LEVELS", null, this.levels);
            }
        }
    }

    /**
     * Returns the edited viewable attribute.
     * @return {boolean}
     */
    public getViewable(): boolean {
        return this.viewable;
    }

    public setElevation(elevation: number, updateLevels: boolean = true) {
        if (elevation != null) {
            elevation = Math.fround(elevation); // Java's Float holds a float (defect 355)
        }
        if (!Object.is(elevation, this.elevation)){
            const oldElevation: number = this.elevation;
            this.elevation = elevation;
            this.propertyChangeSupport.firePropertyChange(/* name */"ELEVATION", oldElevation, elevation);
            if (updateLevels && elevation != null && this.selectedLevelIndex != null){
                const elevationIndex: number = LevelController.updateLevelElevation(this.levelAt(this.selectedLevelIndex), elevation, /* asList */this.levels.slice(0));
                this.setElevationIndex(elevationIndex, false);
                this.updateLevels();
            }
        }
    }

    /**
     * Updates the elevation of the given <code>level</code> and modifies the
     * elevation index of other levels if necessary.
     * @param {Level} level
     * @param {number} elevation
     * @param {Level[]} levels
     * @return {number}
     * @private
     */
    static updateLevelElevation(level: Level, elevation: number, levels: Array<Level>): number {
        let levelIndex: number = /* size */(<number>levels.length);
        let elevationIndex: number = 0;
        for(let i: number = 0; i < /* size */(<number>levels.length); i++) {{
            const homeLevel: Level = /* get */levels[i];
            if (homeLevel === level){
                levelIndex = i;
            } else {
                if (homeLevel.getElevation() === elevation){
                    elevationIndex = (homeLevel.getElevationIndex() + 1) | 0; // a Java int wraps (defect 356)
                } else if (i > levelIndex && homeLevel.getElevation() === level.getElevation()){
                    homeLevel.setElevationIndex((homeLevel.getElevationIndex() - 1) | 0);
                }
            }
        };}
        level.setElevation(elevation);
        level.setElevationIndex(elevationIndex);
        return elevationIndex;
    }

    /**
     * Returns the edited elevation.
     * @return {number}
     */
    public getElevation(): number {
        return this.elevation;
    }

    public setElevationIndex(elevationIndex: number, updateLevels: boolean = true) {
        if (elevationIndex !== this.elevationIndex){
            const oldElevationIndex: number = this.elevationIndex;
            this.elevationIndex = elevationIndex;
            this.propertyChangeSupport.firePropertyChange(/* name */"ELEVATION_INDEX", oldElevationIndex, elevationIndex);
            if (updateLevels && elevationIndex != null && this.selectedLevelIndex != null){
                LevelController.updateLevelElevationIndex(this.levelAt(this.selectedLevelIndex), elevationIndex, /* asList */this.levels.slice(0));
                this.updateLevels();
            }
        }
    }

    /**
     * Updates the elevation index of the given <code>level</code> and modifies the
     * elevation index of other levels at same elevation if necessary.
     * @param {Level} level
     * @param {number} elevationIndex
     * @param {Level[]} levels
     * @private
     */
    static updateLevelElevationIndex(level: Level, elevationIndex: number, levels: Array<Level>) {
        const elevationIndexSignum: number = /* signum */(f => { if (f > 0) { return 1; } else if (f < 0) { return -1; } else { return 0; } })((elevationIndex - level.getElevationIndex()) | 0);
        for(let index = 0; index < levels.length; index++) {
            let homeLevel = levels[index];
            {
                if (homeLevel !== level && homeLevel.getElevation() === level.getElevation() && /* signum */(f => { if (f > 0) { return 1; } else if (f < 0) { return -1; } else { return 0; } })((homeLevel.getElevationIndex() - level.getElevationIndex()) | 0) === elevationIndexSignum && /* signum */(f => { if (f > 0) { return 1; } else if (f < 0) { return -1; } else { return 0; } })((homeLevel.getElevationIndex() - elevationIndex) | 0) !== elevationIndexSignum){
                    homeLevel.setElevationIndex((homeLevel.getElevationIndex() - (<number>elevationIndexSignum|0)) | 0);
                } else if (homeLevel.getElevation() > level.getElevation()){
                    break;
                }
            }
        }
        level.setElevationIndex(elevationIndex);
    }

    updateLevels() {
        const tempHome: Home = new Home();
        const selectedLevel: Level = this.levelAt(this.selectedLevelIndex);
        for(let index = 0; index < this.levels.length; index++) {
            let homeLevel = this.levels[index];
            {
                tempHome.addLevel(homeLevel);
            }
        }
        const updatedLevels: Array<Level> = tempHome.getLevels();
        this.setLevels(/* toArray */updatedLevels.slice(0));
        this.setSelectedLevelIndex(updatedLevels.indexOf(selectedLevel));
    }

    /**
     * Returns the edited elevation index.
     * @return {number}
     */
    public getElevationIndex(): number {
        return this.elevationIndex;
    }

    /**
     * Sets the edited floor thickness.
     * @param {number} floorThickness
     */
    public setFloorThickness(floorThickness: number) {
        if (floorThickness != null) {
            floorThickness = Math.fround(floorThickness); // Java's Float holds a float (defect 355)
        }
        if (!Object.is(floorThickness, this.floorThickness)){
            const oldFloorThickness: number = this.floorThickness;
            this.floorThickness = floorThickness;
            this.propertyChangeSupport.firePropertyChange(/* name */"FLOOR_THICKNESS", oldFloorThickness, floorThickness);
            if (floorThickness != null && this.selectedLevelIndex != null){
                this.levelAt(this.selectedLevelIndex).setFloorThickness(floorThickness);
                this.propertyChangeSupport.firePropertyChange(/* name */"LEVELS", null, this.levels);
            }
        }
    }

    /**
     * Returns the edited floor thickness.
     * @return {number}
     */
    public getFloorThickness(): number {
        return this.floorThickness;
    }

    /**
     * Sets the edited height.
     * @param {number} height
     */
    public setHeight(height: number) {
        if (height != null) {
            height = Math.fround(height); // Java's Float holds a float (defect 355)
        }
        if (!Object.is(height, this.height)){
            const oldHeight: number = this.height;
            this.height = height;
            this.propertyChangeSupport.firePropertyChange(/* name */"HEIGHT", oldHeight, height);
            if (height != null && this.selectedLevelIndex != null){
                this.levelAt(this.selectedLevelIndex).setHeight(height);
                this.propertyChangeSupport.firePropertyChange(/* name */"LEVELS", null, this.levels);
            }
        }
    }

    /**
     * Returns the edited height.
     * @return {number}
     */
    public getHeight(): number {
        return this.height;
    }

    /**
     * Sets home levels.
     * @param {com.eteks.sweethome3d.model.Level[]} levels
     * @private
     */
    setLevels(levels: Level[]) {
        if (levels !== this.levels){
            const oldLevels: Level[] = this.levels;
            this.levels = levels;
            this.propertyChangeSupport.firePropertyChange(/* name */"LEVELS", oldLevels, levels);
        }
    }

    /**
     * Returns a copy of home levels.
     * @return {com.eteks.sweethome3d.model.Level[]}
     */
    public getLevels(): Level[] {
        return /* clone */this.levels.slice(0);
    }

    /**
     * Sets the selected level index.
     * @param {number} selectedLevelIndex
     * @private
     */
    setSelectedLevelIndex(selectedLevelIndex: number) {
        if (selectedLevelIndex !== this.selectedLevelIndex){
            const oldSelectedLevelIndex: number = this.selectedLevelIndex;
            this.selectedLevelIndex = selectedLevelIndex;
            this.propertyChangeSupport.firePropertyChange(/* name */"SELECT_LEVEL_INDEX", oldSelectedLevelIndex, selectedLevelIndex);
        }
    }

    /**
     * Returns the selected level index.
     * @return {number}
     */
    public getSelectedLevelIndex(): number {
        return this.selectedLevelIndex;
    }

    /**
     * Controls the modification of selected level in the edited home.
     */
    public modifyLevels() {
        const selectedLevel: Level = this.home.getSelectedLevel();
        if (selectedLevel != null){
            const oldSelection: Array<Selectable> = this.home.getSelectedItems();
            const name: string = this.getName();
            const viewable: boolean = this.getViewable();
            const elevation: number = this.getElevation();
            const floorThickness: number = this.getFloorThickness();
            const height: number = this.getHeight();
            const elevationIndex: number = this.getElevationIndex();
            const modifiedLevel: LevelController.ModifiedLevel = new LevelController.ModifiedLevel(selectedLevel);
            LevelController.doModifyLevel(this.home, modifiedLevel, name, viewable, elevation, floorThickness, height, elevationIndex);
            if (this.undoSupport != null){
                const undoableEdit: javax.swing.undo.UndoableEdit = new LevelController.LevelModificationUndoableEdit(this.home, this.preferences, /* toArray */oldSelection.slice(0), modifiedLevel, name, viewable, elevation, floorThickness, height, elevationIndex);
                this.undoSupport.postEdit(undoableEdit);
            }
            if (name != null){
                this.preferences.addAutoCompletionString("LevelName", name);
            }
        }
    }

    /**
     * Modifies level properties with the values in parameter.
     * @param {Home} home
     * @param {LevelController.ModifiedLevel} modifiedLevel
     * @param {string} name
     * @param {boolean} viewable
     * @param {number} elevation
     * @param {number} floorThickness
     * @param {number} height
     * @param {number} elevationIndex
     * @private
     */
    static doModifyLevel(home: Home, modifiedLevel: LevelController.ModifiedLevel, name: string, viewable: boolean, elevation: number, floorThickness: number, height: number, elevationIndex: number) {
        const level: Level = modifiedLevel.getLevel();
        if (name != null){
            level.setName(name);
        }
        if (viewable != null){
            const selectedItems: Array<Selectable> = home.getSelectedItems();
            level.setViewable(viewable);
            home.setSelectedItems(LevelController.getViewableSublist(selectedItems));
        }
        if (elevation != null && elevation !== level.getElevation()){
            LevelController.updateLevelElevation(level, elevation, home.getLevels());
        }
        if (elevationIndex != null){
            LevelController.updateLevelElevationIndex(level, elevationIndex, home.getLevels());
        }
        if (!home.getEnvironment().isAllLevelsVisible()){
            const selectedLevel: Level = home.getSelectedLevel();
            let visible: boolean = true;
            {
                let array = home.getLevels();
                for(let index = 0; index < array.length; index++) {
                    let homeLevel = array[index];
                    {
                        homeLevel.setVisible(visible);
                        if (homeLevel === selectedLevel){
                            visible = false;
                        }
                    }
                }
            }
        }
        if (floorThickness != null){
            level.setFloorThickness(floorThickness);
        }
        if (height != null){
            level.setHeight(height);
        }
    }

    /**
     * Returns a sub list of <code>items</code> that are at a viewable level.
     * @param {? extends com.eteks.sweethome3d.model.Selectable[]} items
     * @return {*[]}
     * @private
     */
    static getViewableSublist(items: Array<any>): Array<Selectable> {
        const viewableItems: Array<Selectable> = <any>([]);
        for(let index = 0; index < items.length; index++) {
            let item = items[index];
            {
                if (!(item != null && (item.constructor != null && item.constructor["__interfaces"] != null && item.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Elevatable") >= 0)) || (<Elevatable><any>item).getLevel().isViewable()){
                    /* add */(viewableItems.push(item)>0);
                }
            }
        }
        return viewableItems;
    }

    /**
     * Restores level properties from the values stored in <code>modifiedLevel</code>.
     * @param {Home} home
     * @param {LevelController.ModifiedLevel} modifiedLevel
     * @private
     */
    static undoModifyLevel(home: Home, modifiedLevel: LevelController.ModifiedLevel) {
        modifiedLevel.reset();
        const level: Level = modifiedLevel.getLevel();
        if (modifiedLevel.getElevation() !== level.getElevation()){
            LevelController.updateLevelElevation(level, modifiedLevel.getElevation(), home.getLevels());
        }
        if (modifiedLevel.getElevationIndex() !== level.getElevationIndex()){
            LevelController.updateLevelElevationIndex(level, modifiedLevel.getElevationIndex(), home.getLevels());
        }
    }
}
LevelController["__class"] = "com.eteks.sweethome3d.viewcontroller.LevelController";
LevelController["__interfaces"] = ["com.eteks.sweethome3d.viewcontroller.Controller"];



namespace LevelController {

    /**
     * Undoable edit for level modification. This class isn't anonymous to avoid
     * being bound to controller and its view.
     * @extends LocalizedUndoableEdit
     * @class
     */
    export class LevelModificationUndoableEdit extends LocalizedUndoableEdit {
        home: Home;

        oldSelection: Selectable[];

        modifiedLevel: LevelController.ModifiedLevel;

        name: string;

        viewable: boolean;

        elevation: number;

        floorThickness: number;

        height: number;

        elevationIndex: number;

        constructor(home: Home, preferences: any, oldSelection: Selectable[], modifiedLevel: LevelController.ModifiedLevel, name: string, viewable: boolean, elevation: number, floorThickness: number, height: number, elevationIndex: number) {
            super(preferences, LevelController, "undoModifyLevelName");
            if (this.home === undefined) { this.home = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.modifiedLevel === undefined) { this.modifiedLevel = null; }
            if (this.name === undefined) { this.name = null; }
            if (this.viewable === undefined) { this.viewable = null; }
            if (this.elevation === undefined) { this.elevation = null; }
            if (this.floorThickness === undefined) { this.floorThickness = null; }
            if (this.height === undefined) { this.height = null; }
            if (this.elevationIndex === undefined) { this.elevationIndex = null; }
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

        /**
         * 
         */
        public undo() {
            super.undo();
            LevelController.undoModifyLevel(this.home, this.modifiedLevel);
            this.home.setSelectedLevel(this.modifiedLevel.getLevel());
            this.home.setSelectedItems(/* asList */this.oldSelection.slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.home.setSelectedLevel(this.modifiedLevel.getLevel());
            LevelController.doModifyLevel(this.home, this.modifiedLevel, this.name, this.viewable, this.elevation, this.floorThickness, this.height, this.elevationIndex);
        }
    }
    LevelModificationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.LevelController.LevelModificationUndoableEdit";
    LevelModificationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Stores the current properties values of a modified level.
     * @param {Level} level
     * @class
     */
    export class ModifiedLevel {
        level: Level;

        name: string;

        viewable: boolean;

        elevation: number;

        floorThickness: number;

        height: number;

        elevationIndex: number;

        public constructor(level: Level) {
            if (this.level === undefined) { this.level = null; }
            if (this.name === undefined) { this.name = null; }
            if (this.viewable === undefined) { this.viewable = false; }
            if (this.elevation === undefined) { this.elevation = 0; }
            if (this.floorThickness === undefined) { this.floorThickness = 0; }
            if (this.height === undefined) { this.height = 0; }
            if (this.elevationIndex === undefined) { this.elevationIndex = 0; }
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

        public reset() {
            this.level.setName(this.name);
            this.level.setViewable(this.viewable);
            this.level.setFloorThickness(this.floorThickness);
            this.level.setHeight(this.height);
        }
    }
    ModifiedLevel["__class"] = "com.eteks.sweethome3d.viewcontroller.LevelController.ModifiedLevel";

}


