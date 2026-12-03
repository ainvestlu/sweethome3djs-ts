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
 * The <code>HashMap&lt;HomeFurnitureGroup, TreeMap&lt;Integer, ...&gt;&gt;</code> the group, ungroup and delete edits build (FC:367-368, 836-837, 1055-1056):
 * keys compared by identity (HomePieceOfFurniture has no <code>equals</code>), null being a key like another. A <code>HashMap</code> iterates the
 * null key first (its bucket 0), the groups after it in the order of their identity hashes, which a JS edition cannot reproduce: they come in the
 * order they were met (docs/FORK.md, defect 418).
 */
class GroupHashMap {
    private readonly pairs: Array<{ key: any, value: any, getKey: () => any, getValue: () => any }> = [];

    private pairOf(key: any) {
        const found = this.pairs.filter((p) => p.key === key);
        return found.length === 0 ? null : found[0];
    }

    public get(key: any): any {
        const pair = this.pairOf(key);
        return pair === null ? null : pair.value;
    }

    public put(key: any, value: any) {
        const pair = this.pairOf(key);
        if (pair !== null) {
            pair.value = value;
        } else {
            this.pairs.push({ key, value, getKey() { return this.key; }, getValue() { return this.value; } });
        }
    }

    public entrySet(): Array<{ getKey: () => any, getValue: () => any }> {
        return this.pairs.filter((p) => p.key == null).concat(this.pairs.filter((p) => p.key != null));
    }
}

/**
 * Creates the controller of home furniture view with undo support.
 * @param {Home} home
 * @param {UserPreferences} preferences
 * @param {Object} viewFactory
 * @param {Object} contentManager
 * @param {javax.swing.undo.UndoableEditSupport} undoSupport
 * @class
 * @author Emmanuel Puybaret
 */
class FurnitureController implements Controller {
    /*private*/ home: Home;

    /*private*/ preferences: any;

    /*private*/ viewFactory: ViewFactory;

    /*private*/ contentManager: ContentManager;

    /*private*/ undoSupport: javax.swing.undo.UndoableEditSupport;

    /*private*/ furnitureView: View;

    /*private*/ leadSelectedPieceOfFurniture: HomePieceOfFurniture;

    public constructor(home?: any, preferences?: any, viewFactory?: any, contentManager?: any, undoSupport?: any) {
        if (((home != null && home instanceof <any>Home) || home === null) && ((preferences != null && preferences instanceof <any>UserPreferences) || preferences === null) && ((viewFactory != null && (viewFactory.constructor != null && viewFactory.constructor["__interfaces"] != null && viewFactory.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ViewFactory") >= 0)) || viewFactory === null) && ((contentManager != null && (contentManager.constructor != null && contentManager.constructor["__interfaces"] != null && contentManager.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ContentManager") >= 0)) || contentManager === null) && ((undoSupport != null && undoSupport instanceof <any>javax.swing.undo.UndoableEditSupport) || undoSupport === null)) {
            let __args = arguments;
            if (this.home === undefined) { this.home = null; } 
            if (this.preferences === undefined) { this.preferences = null; } 
            if (this.viewFactory === undefined) { this.viewFactory = null; } 
            if (this.contentManager === undefined) { this.contentManager = null; } 
            if (this.undoSupport === undefined) { this.undoSupport = null; } 
            if (this.furnitureView === undefined) { this.furnitureView = null; } 
            if (this.leadSelectedPieceOfFurniture === undefined) { this.leadSelectedPieceOfFurniture = null; } 
            this.home = home;
            this.preferences = preferences;
            this.viewFactory = viewFactory;
            this.undoSupport = undoSupport;
            this.contentManager = contentManager;
            this.addModelListeners();
        } else if (((home != null && home instanceof <any>Home) || home === null) && ((preferences != null && preferences instanceof <any>UserPreferences) || preferences === null) && ((viewFactory != null && (viewFactory.constructor != null && viewFactory.constructor["__interfaces"] != null && viewFactory.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ViewFactory") >= 0)) || viewFactory === null) && contentManager === undefined && undoSupport === undefined) {
            let __args = arguments;
            {
                let __args = arguments;
                let contentManager: any = null;
                let undoSupport: any = null;
                if (this.home === undefined) { this.home = null; } 
                if (this.preferences === undefined) { this.preferences = null; } 
                if (this.viewFactory === undefined) { this.viewFactory = null; } 
                if (this.contentManager === undefined) { this.contentManager = null; } 
                if (this.undoSupport === undefined) { this.undoSupport = null; } 
                if (this.furnitureView === undefined) { this.furnitureView = null; } 
                if (this.leadSelectedPieceOfFurniture === undefined) { this.leadSelectedPieceOfFurniture = null; } 
                this.home = home;
                this.preferences = preferences;
                this.viewFactory = viewFactory;
                this.undoSupport = undoSupport;
                this.contentManager = contentManager;
                this.addModelListeners();
            }
            if (this.home === undefined) { this.home = null; } 
            if (this.preferences === undefined) { this.preferences = null; } 
            if (this.viewFactory === undefined) { this.viewFactory = null; } 
            if (this.contentManager === undefined) { this.contentManager = null; } 
            if (this.undoSupport === undefined) { this.undoSupport = null; } 
            if (this.furnitureView === undefined) { this.furnitureView = null; } 
            if (this.leadSelectedPieceOfFurniture === undefined) { this.leadSelectedPieceOfFurniture = null; } 
        } else throw new Error('invalid overload');
    }

    /**
     * Returns the view associated with this controller.
     * @return {Object}
     */
    public getView(): View {
        if (this.furnitureView == null){
            this.furnitureView = this.viewFactory.createFurnitureView(this.home, this.preferences, this);
        }
        return this.furnitureView;
    }

    addModelListeners() {
        this.home.addSelectionListener(new FurnitureController.FurnitureController$0(this));
        const furnitureChangeListener: PropertyChangeListener = new FurnitureController.FurnitureController$1(this);
        {
            let array = this.home.getFurniture();
            for(let index = 0; index < array.length; index++) {
                let piece = array[index];
                {
                    piece.addPropertyChangeListener(furnitureChangeListener);
                    if (piece != null && piece instanceof <any>HomeFurnitureGroup){
                        {
                            let array1 = (<HomeFurnitureGroup>piece).getAllFurniture();
                            for(let index1 = 0; index1 < array1.length; index1++) {
                                let childPiece = array1[index1];
                                {
                                    childPiece.addPropertyChangeListener(furnitureChangeListener);
                                }
                            }
                        }
                    }
                }
            }
        }
        this.home.addFurnitureListener((ev: CollectionEvent<HomePieceOfFurniture>) => {
            const piece: HomePieceOfFurniture = ev.getItem();
            if (ev.getType() === CollectionEvent.Type.ADD){
                piece.addPropertyChangeListener(furnitureChangeListener);
                if (piece != null && piece instanceof <any>HomeFurnitureGroup){
                    {
                        let array = (<HomeFurnitureGroup>piece).getAllFurniture();
                        for(let index = 0; index < array.length; index++) {
                            let childPiece = array[index];
                            {
                                childPiece.addPropertyChangeListener(furnitureChangeListener);
                            }
                        }
                    }
                }
            } else if (ev.getType() === CollectionEvent.Type.DELETE){
                piece.removePropertyChangeListener(furnitureChangeListener);
                if (piece != null && piece instanceof <any>HomeFurnitureGroup){
                    {
                        let array = (<HomeFurnitureGroup>piece).getAllFurniture();
                        for(let index = 0; index < array.length; index++) {
                            let childPiece = array[index];
                            {
                                childPiece.removePropertyChangeListener(furnitureChangeListener);
                            }
                        }
                    }
                }
            }
        });
    }

    public addFurniture$java_util_List(furniture: Array<HomePieceOfFurniture>) {
        this.addFurniture$java_util_List$com_eteks_sweethome3d_model_Level_A$com_eteks_sweethome3d_model_HomeFurnitureGroup$com_eteks_sweethome3d_model_HomePieceOfFurniture(furniture, null, null, null);
    }

    public addFurniture$java_util_List$com_eteks_sweethome3d_model_HomePieceOfFurniture(furniture: Array<HomePieceOfFurniture>, beforePiece: HomePieceOfFurniture) {
        this.addFurniture$java_util_List$com_eteks_sweethome3d_model_Level_A$com_eteks_sweethome3d_model_HomeFurnitureGroup$com_eteks_sweethome3d_model_HomePieceOfFurniture(furniture, null, null, beforePiece);
    }

    /**
     * Controls new furniture added to the given group.
     * Once added the furniture will be selected in view
     * and undo support will receive a new undoable edit.
     * @param {HomePieceOfFurniture[]} furniture the furniture to add.
     * @param {HomeFurnitureGroup} group     the group to which furniture will be added.
     */
    public addFurnitureToGroup(furniture: Array<HomePieceOfFurniture>, group: HomeFurnitureGroup) {
        if (group == null){
            throw new IllegalArgumentException("Group shouldn\'t be null");
        }
        this.addFurniture$java_util_List$com_eteks_sweethome3d_model_Level_A$com_eteks_sweethome3d_model_HomeFurnitureGroup$com_eteks_sweethome3d_model_HomePieceOfFurniture(furniture, null, group, null);
    }

    public addFurniture$java_util_List$com_eteks_sweethome3d_model_Level_A$com_eteks_sweethome3d_model_HomeFurnitureGroup$com_eteks_sweethome3d_model_HomePieceOfFurniture(furniture: Array<HomePieceOfFurniture>, furnitureLevels: Level[], group: HomeFurnitureGroup, beforePiece: HomePieceOfFurniture) {
        const oldBasePlanLocked: boolean = this.home.isBasePlanLocked();
        const allLevelsSelection: boolean = this.home.isAllLevelsSelection();
        const oldSelection: Array<Selectable> = this.home.getSelectedItems();
        const newFurniture: HomePieceOfFurniture[] = /* toArray */furniture.slice(0);
        const newFurnitureIndex: number[] = (s => { let a=[]; while(s-->0) a.push(0); return a; })(/* size */(<number>furniture.length));
        let insertIndex: number = group == null ? /* size */(<number>this.home.getFurniture().length) : /* size */(<number>group.getFurniture().length);
        if (beforePiece != null){
            let parentFurniture: Array<HomePieceOfFurniture> = this.home.getFurniture();
            group = FurnitureController.getPieceOfFurnitureGroup(beforePiece, null, parentFurniture);
            if (group != null){
                parentFurniture = group.getFurniture();
            }
            insertIndex = parentFurniture.indexOf(beforePiece);
        }
        const newFurnitureGroups: HomeFurnitureGroup[] = group != null ? (s => { let a=[]; while(s-->0) a.push(null); return a; })(/* size */(<number>furniture.length)) : null;
        let basePlanLocked: boolean = oldBasePlanLocked;
        let levelUpdated: boolean = group != null || furnitureLevels == null;
        for(let i: number = 0; i < newFurnitureIndex.length; i++) {{
            newFurnitureIndex[i] = insertIndex++;
            basePlanLocked = !this.isPieceOfFurniturePartOfBasePlan(newFurniture[i]) && basePlanLocked;
            if (furnitureLevels != null){
                levelUpdated = furnitureLevels[i] == null || levelUpdated;
            }
            if (newFurnitureGroups != null){
                newFurnitureGroups[i] = group;
            }
        };}
        const newFurnitureLevels: Level[] = levelUpdated ? null : furnitureLevels;
        const newBasePlanLocked: boolean = basePlanLocked;
        const furnitureLevel: Level = group != null ? group.getLevel() : this.home.getSelectedLevel();
        FurnitureController.doAddFurniture(this.home, newFurniture, newFurnitureGroups, newFurnitureIndex, furnitureLevel, newFurnitureLevels, newBasePlanLocked, false);
        if (this.undoSupport != null){
            this.undoSupport.postEdit(new FurnitureController.FurnitureAdditionUndoableEdit(this.home, this.preferences, /* toArray */oldSelection.slice(0), oldBasePlanLocked, allLevelsSelection, newFurniture, newFurnitureIndex, newFurnitureGroups, newFurnitureLevels, furnitureLevel, newBasePlanLocked));
        }
    }

    public addFurniture(furniture?: any, furnitureLevels?: any, group?: any, beforePiece?: any) {
        if (((furniture != null && (furniture instanceof Array)) || furniture === null) && ((furnitureLevels != null && furnitureLevels instanceof <any>Array && (furnitureLevels.length == 0 || furnitureLevels[0] == null ||(furnitureLevels[0] != null && furnitureLevels[0] instanceof <any>Level))) || furnitureLevels === null) && ((group != null && group instanceof <any>HomeFurnitureGroup) || group === null) && ((beforePiece != null && beforePiece instanceof <any>HomePieceOfFurniture) || beforePiece === null)) {
            return <any>this.addFurniture$java_util_List$com_eteks_sweethome3d_model_Level_A$com_eteks_sweethome3d_model_HomeFurnitureGroup$com_eteks_sweethome3d_model_HomePieceOfFurniture(furniture, furnitureLevels, group, beforePiece);
        } else if (((furniture != null && (furniture instanceof Array)) || furniture === null) && ((furnitureLevels != null && furnitureLevels instanceof <any>HomePieceOfFurniture) || furnitureLevels === null) && group === undefined && beforePiece === undefined) {
            return <any>this.addFurniture$java_util_List$com_eteks_sweethome3d_model_HomePieceOfFurniture(furniture, furnitureLevels);
        } else if (((furniture != null && (furniture instanceof Array)) || furniture === null) && furnitureLevels === undefined && group === undefined && beforePiece === undefined) {
            return <any>this.addFurniture$java_util_List(furniture);
        } else throw new Error('invalid overload');
    }

    static doAddFurniture(home: Home, furniture: HomePieceOfFurniture[], furnitureGroups: HomeFurnitureGroup[], furnitureIndex: number[], furnitureLevel: Level, furnitureLevels: Level[], basePlanLocked: boolean, allLevelsSelection: boolean) {
        for(let i: number = 0; i < furnitureIndex.length; i++) {{
            if (furnitureGroups != null && furnitureGroups[i] != null){
                home.addPieceOfFurnitureToGroup(furniture[i], furnitureGroups[i], furnitureIndex[i]);
                furniture[i].setVisible(furnitureGroups[i].isVisible());
            } else {
                home.addPieceOfFurniture(furniture[i], furnitureIndex[i]);
            }
            furniture[i].setLevel(furnitureLevels != null ? furnitureLevels[i] : furnitureLevel);
        };}
        home.setBasePlanLocked(basePlanLocked);
        home.setSelectedItems(/* asList */furniture.slice(0));
        home.setAllLevelsSelection(allLevelsSelection);
    }

    /**
     * Controls the deletion of the current selected furniture in home.
     * Once the selected furniture is deleted, undo support will receive a new undoable edit.
     */
    public deleteSelection() {
        this.deleteFurniture(Home.getFurnitureSubList(this.home.getSelectedItems()));
    }

    /**
     * Deletes the furniture of <code>deletedFurniture</code> from home.
     * Once the selected furniture is deleted, undo support will receive a new undoable edit.
     * @param {HomePieceOfFurniture[]} deletedFurniture
     */
    public deleteFurniture(deletedFurniture: Array<HomePieceOfFurniture>) {
        const basePlanLocked: boolean = this.home.isBasePlanLocked();
        const allLevelsSelection: boolean = this.home.isAllLevelsSelection();
        const oldSelection: Array<Selectable> = this.home.getSelectedItems();
        const homeFurniture: Array<HomePieceOfFurniture> = this.home.getFurniture();
        deletedFurniture = <any>(deletedFurniture.slice(0));
        const homeGroups: Array<HomeFurnitureGroup> = <any>([]);
        FurnitureController.searchGroups(homeFurniture, homeGroups);
        let updated: boolean;
        do {{
            updated = false;
            for(let index = 0; index < homeGroups.length; index++) {
                let group = homeGroups[index];
                {
                    const groupFurniture: Array<HomePieceOfFurniture> = group.getFurniture();
                    if (/* containsAll */((a, r) => { for(let i=0;i<r.length;i++) { if(a.indexOf(<any>r[i])<0) return false; } return true; } )(deletedFurniture,groupFurniture)){
                        /* removeAll */((a, r) => { let b=false; for(let i=0;i<r.length;i++) { let ndx=a.indexOf(r[i]); if(ndx>=0) { a.splice(ndx, 1); b=true; } } return b; })(deletedFurniture,groupFurniture);
                        /* add */(deletedFurniture.push(group)>0);
                        updated = true;
                    }
                }
            }
        }} while((updated));
        const deletedFurnitureMap: any = new GroupHashMap();
        let deletedFurnitureCount: number = 0;
        for(let index = 0; index < deletedFurniture.length; index++) {
            let piece = deletedFurniture[index];
            {
                if (this.isPieceOfFurnitureDeletable(piece)){
                    const group: HomeFurnitureGroup = FurnitureController.getPieceOfFurnitureGroup(piece, null, homeFurniture);
                    let sortedMap: any = deletedFurnitureMap.get(group);
                    if (sortedMap == null){
                        sortedMap = <any>({});
                        deletedFurnitureMap.put(group, sortedMap);
                    }
                    if (group == null){
                        /* put */(function (m, k, v) {if (m.entries == null) m.entries = [];for (var i = 0; i < m.entries.length; i++)  if (m.entries[i].key.equals != null        && m.entries[i].key.equals(k)      || m.entries[i].key === k) {     var pv = m.entries[i].value;     m.entries[i].value = v;     return pv;   }m.entries.push({ key: k, value: v, getKey: function () { return this.key; }, getValue: function () { return this.value; } });m.entries.sort(function(e1, e2) { return (e1.key.compareTo != null) ? e1.key.compareTo(e2) : (e1.key - e2.key); });return null;})(sortedMap,homeFurniture.indexOf(piece), piece);
                    } else {
                        /* put */(function (m, k, v) {if (m.entries == null) m.entries = [];for (var i = 0; i < m.entries.length; i++)  if (m.entries[i].key.equals != null        && m.entries[i].key.equals(k)      || m.entries[i].key === k) {     var pv = m.entries[i].value;     m.entries[i].value = v;     return pv;   }m.entries.push({ key: k, value: v, getKey: function () { return this.key; }, getValue: function () { return this.value; } });m.entries.sort(function(e1, e2) { return (e1.key.compareTo != null) ? e1.key.compareTo(e2) : (e1.key - e2.key); });return null;})(sortedMap,group.getFurniture().indexOf(piece), piece);
                    }
                    deletedFurnitureCount++;
                }
            }
        }
        const furniture: HomePieceOfFurniture[] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(deletedFurnitureCount);
        const furnitureIndex: number[] = (s => { let a=[]; while(s-->0) a.push(0); return a; })(furniture.length);
        const furnitureLevels: Level[] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(furniture.length);
        const furnitureGroups: HomeFurnitureGroup[] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(furniture.length);
        let i: number = 0;
        {
            let array = deletedFurnitureMap.entrySet();
            for(let index = 0; index < array.length; index++) {
                let sortedMapEntry = array[index];
                {
                    {
                        let array1 = /* entrySet */((m) => { if(m.entries==null) m.entries=[]; return m.entries; })(<any>sortedMapEntry.getValue());
                        for(let index1 = 0; index1 < array1.length; index1++) {
                            let pieceEntry = array1[index1];
                            {
                                furniture[i] = pieceEntry.getValue();
                                furnitureIndex[i] = pieceEntry.getKey();
                                furnitureLevels[i] = furniture[i].getLevel();
                                furnitureGroups[i++] = sortedMapEntry.getKey();
                            }
                        }
                    }
                }
            }
        }
        FurnitureController.doDeleteFurniture(this.home, furniture, basePlanLocked, false);
        if (this.undoSupport != null){
            this.undoSupport.postEdit(new FurnitureController.FurnitureDeletionUndoableEdit(this.home, this.preferences, /* toArray */oldSelection.slice(0), basePlanLocked, allLevelsSelection, furniture, furnitureIndex, furnitureGroups, furnitureLevels));
        }
    }

    static doDeleteFurniture(home: Home, furniture: HomePieceOfFurniture[], basePlanLocked: boolean, allLevelsSelection: boolean) {
        for(let index = 0; index < furniture.length; index++) {
            let piece = furniture[index];
            {
                home.deletePieceOfFurniture(piece);
            }
        }
        home.setBasePlanLocked(basePlanLocked);
        home.setAllLevelsSelection(allLevelsSelection);
    }

    /**
     * Searches all the groups among furniture and its children.
     * @param {HomePieceOfFurniture[]} furniture
     * @param {HomeFurnitureGroup[]} groups
     * @private
     */
    static searchGroups(furniture: Array<HomePieceOfFurniture>, groups: Array<HomeFurnitureGroup>) {
        for(let index = 0; index < furniture.length; index++) {
            let piece = furniture[index];
            {
                if (piece != null && piece instanceof <any>HomeFurnitureGroup){
                    /* add */(groups.push(<HomeFurnitureGroup>piece)>0);
                    FurnitureController.searchGroups((<HomeFurnitureGroup>piece).getFurniture(), groups);
                }
            }
        }
    }

    /**
     * Returns the furniture group that contains the given <code>piece</code> or <code>null</code> if it can't be found.
     * @param {HomePieceOfFurniture} piece
     * @param {HomeFurnitureGroup} furnitureGroup
     * @param {HomePieceOfFurniture[]} furniture
     * @return {HomeFurnitureGroup}
     * @private
     */
    static getPieceOfFurnitureGroup(piece: HomePieceOfFurniture, furnitureGroup: HomeFurnitureGroup, furniture: Array<HomePieceOfFurniture>): HomeFurnitureGroup {
        for(let index = 0; index < furniture.length; index++) {
            let homePiece = furniture[index];
            {
                if (/* equals */(<any>((o1: any, o2: any) => { if (o1 && o1.equals) { return o1.equals(o2); } else { return o1 === o2; } })(homePiece,piece))){
                    return furnitureGroup;
                } else if (homePiece != null && homePiece instanceof <any>HomeFurnitureGroup){
                    const group: HomeFurnitureGroup = FurnitureController.getPieceOfFurnitureGroup(piece, <HomeFurnitureGroup>homePiece, (<HomeFurnitureGroup>homePiece).getFurniture());
                    if (group != null){
                        return group;
                    }
                }
            }
        }
        return null;
    }

    /**
     * Reorders the selected furniture in home to place it before the given piece.
     * @param {HomePieceOfFurniture} beforePiece
     */
    public moveSelectedFurnitureBefore(beforePiece: HomePieceOfFurniture) {
        const movedFurniture: Array<HomePieceOfFurniture> = Home.getFurnitureSubList(this.home.getSelectedItems());
        if (!/* isEmpty */(movedFurniture.length == 0)){
            const furnitureLevels: Level[] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(/* size */(<number>movedFurniture.length));
            for(let i: number = 0; i < furnitureLevels.length; i++) {{
                furnitureLevels[i] = /* get */movedFurniture[i].getLevel();
            };}
            this.undoSupport.beginUpdate();
            this.deleteFurniture(movedFurniture);
            this.addFurniture$java_util_List$com_eteks_sweethome3d_model_Level_A$com_eteks_sweethome3d_model_HomeFurnitureGroup$com_eteks_sweethome3d_model_HomePieceOfFurniture(movedFurniture, furnitureLevels, null, beforePiece);
            this.undoSupport.postEdit(new LocalizedUndoableEdit(this.preferences, FurnitureController, "undoReorderName"));
            this.undoSupport.endUpdate();
        }
    }

    public setSelectedFurniture$java_util_List(selectedFurniture: Array<HomePieceOfFurniture>) {
        this.setSelectedFurniture$java_util_List$boolean(selectedFurniture, true);
    }

    public setSelectedFurniture$java_util_List$boolean(selectedFurniture: Array<HomePieceOfFurniture>, resetSelection: boolean) {
        if (this.home.isBasePlanLocked()){
            selectedFurniture = this.getFurnitureNotPartOfBasePlan(selectedFurniture);
        }
        if (resetSelection){
            this.home.setSelectedItems(selectedFurniture);
            this.home.setAllLevelsSelection(false);
        } else {
            const selectedItems: Array<Selectable> = <any>(this.home.getSelectedItems().slice(0));
            selectedFurniture = <any>(selectedFurniture.slice(0));
            for(let i: number = /* size */(<number>selectedItems.length) - 1; i >= 0; i--) {{
                const item: Selectable = /* get */selectedItems[i];
                if (item != null && item instanceof <any>HomePieceOfFurniture){
                    const index: number = selectedFurniture.indexOf(<HomePieceOfFurniture><any>item);
                    if (index >= 0){
                        /* remove */selectedFurniture.splice(index, 1)[0];
                    } else {
                        /* remove */selectedItems.splice(i, 1)[0];
                    }
                }
            };}
            /* addAll */((l1, l2) => l1.push.apply(l1, l2))(selectedItems, selectedFurniture);
            this.home.setSelectedItems(selectedItems);
        }
    }

    /**
     * Updates the selected furniture in home, unselecting all other kinds of selected objects
     * when <code>resetSelection</code> is <code>true</code>.
     * @param {HomePieceOfFurniture[]} selectedFurniture
     * @param {boolean} resetSelection
     */
    public setSelectedFurniture(selectedFurniture?: any, resetSelection?: any) {
        if (((selectedFurniture != null && (selectedFurniture instanceof Array)) || selectedFurniture === null) && ((typeof resetSelection === 'boolean') || resetSelection === null)) {
            return <any>this.setSelectedFurniture$java_util_List$boolean(selectedFurniture, resetSelection);
        } else if (((selectedFurniture != null && (selectedFurniture instanceof Array)) || selectedFurniture === null) && resetSelection === undefined) {
            return <any>this.setSelectedFurniture$java_util_List(selectedFurniture);
        } else throw new Error('invalid overload');
    }

    /**
     * Selects all furniture in home.
     */
    public selectAll() {
        this.setSelectedFurniture$java_util_List(this.home.getFurniture());
    }

    /**
     * Returns <code>true</code> if the given <code>piece</code> isn't movable.
     * @param {HomePieceOfFurniture} piece
     * @return {boolean}
     */
    isPieceOfFurniturePartOfBasePlan(piece: HomePieceOfFurniture): boolean {
        return !piece.isMovable() || piece.isDoorOrWindow();
    }

    /**
     * Returns <code>true</code> if the given <code>piece</code> may be moved.
     * Default implementation always returns <code>true</code>.
     * @param {HomePieceOfFurniture} piece
     * @return {boolean}
     */
    isPieceOfFurnitureMovable(piece: HomePieceOfFurniture): boolean {
        return true;
    }

    /**
     * Returns <code>true</code> if the given <code>piece</code> may be deleted.
     * Default implementation always returns <code>true</code>.
     * @param {HomePieceOfFurniture} piece
     * @return {boolean}
     */
    isPieceOfFurnitureDeletable(piece: HomePieceOfFurniture): boolean {
        return true;
    }

    /**
     * Returns a new home piece of furniture created from an other given <code>piece</code> of furniture.
     * @param {Object} piece
     * @return {HomePieceOfFurniture}
     */
    public createHomePieceOfFurniture(piece: PieceOfFurniture): HomePieceOfFurniture {
        const properties: Array<string> = <any>(piece.getPropertyNames().slice(0));
        for(let i: number = /* size */(<number>properties.length) - 1; i >= 0; i--) {{
            const property: string = /* get */properties[i];
            if (/* startsWith */((str, searchString, position = 0) => str.substr(position, searchString.length) === searchString)(property, "modelPresetTransformationsName_") || /* startsWith */((str, searchString, position = 0) => str.substr(position, searchString.length) === searchString)(property, "modelPresetTransformations_")){
                /* remove */properties.splice(i, 1)[0];
            }
        };}
        const copiedProperties: string[] = /* toArray */properties.slice(0);
        if (piece != null && (piece.constructor != null && piece.constructor["__interfaces"] != null && piece.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.DoorOrWindow") >= 0)){
            return new HomeDoorOrWindow(<DoorOrWindow><any>piece, copiedProperties);
        } else if (piece != null && (piece.constructor != null && piece.constructor["__interfaces"] != null && piece.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Light") >= 0)){
            return new HomeLight(<Light><any>piece, copiedProperties);
        } else if (piece != null && (piece.constructor != null && piece.constructor["__interfaces"] != null && piece.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.ShelfUnit") >= 0)){
            return new HomeShelfUnit(<ShelfUnit><any>piece, copiedProperties);
        } else {
            return new HomePieceOfFurniture(piece, copiedProperties);
        }
    }

    /**
     * Returns the furniture among the given list that are not part of the base plan.
     * @param {HomePieceOfFurniture[]} furniture
     * @return {HomePieceOfFurniture[]}
     * @private
     */
    getFurnitureNotPartOfBasePlan(furniture: Array<HomePieceOfFurniture>): Array<HomePieceOfFurniture> {
        const furnitureNotPartOfBasePlan: Array<HomePieceOfFurniture> = <any>([]);
        for(let index = 0; index < furniture.length; index++) {
            let piece = furniture[index];
            {
                if (!this.isPieceOfFurniturePartOfBasePlan(piece)){
                    /* add */(furnitureNotPartOfBasePlan.push(piece)>0);
                }
            }
        }
        return furnitureNotPartOfBasePlan;
    }

    public toggleFurnitureSort$java_lang_String(furniturePropertyName: string) {
        if (furniturePropertyName == null){
            throw new TypeError('Cannot invoke "String.equals(Object)" because "furniturePropertyName" is null'); // defect 417 (FC:632)
        }
        if (furniturePropertyName === this.home.getFurnitureSortedPropertyName()){
            this.home.setFurnitureSortedPropertyName(null);
        } else {
            this.home.setFurnitureSortedPropertyName(furniturePropertyName);
        }
    }

    /**
     * Uses <code>furniturePropertyName</code> to sort home furniture
     * or cancels home furniture sort if home is already sorted on <code>furnitureProperty</code>
     * @param {string} furniturePropertyName a property of {@link HomePieceOfFurniture} class.
     */
    public toggleFurnitureSort(furniturePropertyName?: any) {
        if (((typeof furniturePropertyName === 'string') || furniturePropertyName === null)) {
            return <any>this.toggleFurnitureSort$java_lang_String(furniturePropertyName);
        } else if (((typeof furniturePropertyName === 'number') || furniturePropertyName === null)) {
            return <any>this.toggleFurnitureSort$com_eteks_sweethome3d_model_HomePieceOfFurniture_SortableProperty(furniturePropertyName);
        } else throw new Error('invalid overload');
    }

    public toggleFurnitureSort$com_eteks_sweethome3d_model_HomePieceOfFurniture_SortableProperty(furnitureProperty: any) {
        if (/* equals */(furnitureProperty == this.home.getFurnitureSortedProperty())){
            this.home.setFurnitureSortedProperty(null);
        } else {
            this.home.setFurnitureSortedProperty(furnitureProperty);
        }
    }

    /**
     * Toggles home furniture sort order.
     */
    public toggleFurnitureSortOrder() {
        this.home.setFurnitureDescendingSorted(!this.home.isFurnitureDescendingSorted());
    }

    public sortFurniture$java_lang_String(furniturePropertyName: string) {
        const oldPropertyName: string = this.home.getFurnitureSortedPropertyName();
        const oldDescending: boolean = this.home.isFurnitureDescendingSorted();
        let descending: boolean = false;
        if (furniturePropertyName == null){
            throw new TypeError('Cannot invoke "String.equals(Object)" because "furniturePropertyName" is null'); // defect 417 (FC:678)
        }
        if (furniturePropertyName === oldPropertyName){
            if (oldDescending){
                furniturePropertyName = null;
            } else {
                descending = true;
            }
        }
        this.home.setFurnitureSortedPropertyName(furniturePropertyName);
        this.home.setFurnitureDescendingSorted(descending);
    }

    /**
     * Controls the sort of the furniture in home. If home furniture isn't sorted
     * or is sorted on an other property, it will be sorted on the given
     * <code>furnitureProperty</code> in ascending order. If home furniture is already
     * sorted on the given <code>furnitureProperty</code>, it will be sorted in descending
     * order, if the sort is in ascending order, otherwise it won't be sorted at all
     * and home furniture will be listed in insertion order.
     * @param {string} furniturePropertyName  the furniture property on which the view wants
     * to sort the furniture it displays.
     */
    public sortFurniture(furniturePropertyName?: any) {
        if (((typeof furniturePropertyName === 'string') || furniturePropertyName === null)) {
            return <any>this.sortFurniture$java_lang_String(furniturePropertyName);
        } else if (((typeof furniturePropertyName === 'number') || furniturePropertyName === null)) {
            return <any>this.sortFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture_SortableProperty(furniturePropertyName);
        } else throw new Error('invalid overload');
    }

    public sortFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture_SortableProperty(furnitureProperty: any) {
        const oldProperty: any = this.home.getFurnitureSortedProperty();
        const oldDescending: boolean = this.home.isFurnitureDescendingSorted();
        let descending: boolean = false;
        if (/* equals */(furnitureProperty == oldProperty)){
            if (oldDescending){
                furnitureProperty = null;
            } else {
                descending = true;
            }
        }
        this.home.setFurnitureSortedProperty(furnitureProperty);
        this.home.setFurnitureDescendingSorted(descending);
    }

    /**
     * Updates the furniture visible properties in home.
     * @param {string[]} furnitureVisiblePropertyNames
     */
    public setFurnitureVisiblePropertyNames(furnitureVisiblePropertyNames: Array<string>) {
        this.home.setFurnitureVisiblePropertyNames(furnitureVisiblePropertyNames);
    }

    /**
     * Updates the furniture visible properties in home.
     * @deprecated {@link #setFurnitureVisibleProperties(List<HomePieceOfFurniture.SortableProperty>)}
     * should be replaced by calls to {@link #setFurnitureVisiblePropertyNames(List<String>)}
     * to allow displaying additional properties.
     * @param {string[]} furnitureVisibleProperties
     */
    public setFurnitureVisibleProperties(furnitureVisibleProperties: Array<any>) {
        this.home.setFurnitureVisibleProperties(furnitureVisibleProperties);
    }

    public toggleFurnitureVisibleProperty$java_lang_String(furniturePropertyName: string) {
        if (furniturePropertyName == null){
            // a null cannot tell its Java shape: it is the SortableProperty one's, which throws (FC:800), where the String one's would insert a null name (FC:733)
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.HomePieceOfFurniture$SortableProperty.name()" because "furnitureProperty" is null'); // defect 417
        }
        const furnitureVisiblePropertyNames: Array<string> = <any>(this.home.getFurnitureVisiblePropertyNames().slice(0));
        if (/* contains */(furnitureVisiblePropertyNames.indexOf(<any>(furniturePropertyName)) >= 0)){
            /* remove */(a => { let index = a.indexOf(furniturePropertyName); if(index>=0) { a.splice(index, 1); return true; } else { return false; }})(furnitureVisiblePropertyNames);
            if (/* isEmpty */(furnitureVisiblePropertyNames.length == 0)){
                /* add */(furnitureVisiblePropertyNames.push(/* name */"NAME")>0);
            }
        } else {
            const propertiesOrder: Array<string> = <any>(/* asList */[/* name */"CATALOG_ID", /* name */"NAME", /* name */"DESCRIPTION", /* name */"CREATOR", /* name */"LICENSE", /* name */"WIDTH", /* name */"DEPTH", /* name */"HEIGHT", /* name */"X", /* name */"Y", /* name */"ELEVATION", /* name */"ANGLE", /* name */"LEVEL", /* name */"MODEL_SIZE", /* name */"COLOR", /* name */"TEXTURE", /* name */"MOVABLE", /* name */"DOOR_OR_WINDOW", /* name */"VISIBLE", /* name */"PRICE", /* name */"VALUE_ADDED_TAX_PERCENTAGE", /* name */"VALUE_ADDED_TAX", /* name */"PRICE_VALUE_ADDED_TAX_INCLUDED"].slice(0).slice(0));
            {
                let array = this.home.getFurnitureAdditionalProperties();
                for(let index = 0; index < array.length; index++) {
                    let property = array[index];
                    {
                        /* add */(propertiesOrder.push(property.getName())>0);
                    }
                }
            }
            let propertyIndex: number = propertiesOrder.indexOf(furniturePropertyName) - 1;
            if (propertyIndex > 0){
                while((propertyIndex > 0)) {{
                    const visiblePropertyIndex: number = furnitureVisiblePropertyNames.indexOf(/* get */propertiesOrder[propertyIndex]);
                    if (visiblePropertyIndex >= 0){
                        propertyIndex = visiblePropertyIndex + 1;
                        break;
                    } else {
                        propertyIndex--;
                    }
                }};
            }
            if (propertyIndex < 0){
                propertyIndex = 0;
            }
            /* add */furnitureVisiblePropertyNames.splice(propertyIndex, 0, furniturePropertyName);
        }
        this.home.setFurnitureVisiblePropertyNames(furnitureVisiblePropertyNames);
    }

    /**
     * Toggles furniture property visibility in home.
     * @param {string} furniturePropertyName
     */
    public toggleFurnitureVisibleProperty(furniturePropertyName?: any) {
        if (((typeof furniturePropertyName === 'string') || furniturePropertyName === null)) {
            return <any>this.toggleFurnitureVisibleProperty$java_lang_String(furniturePropertyName);
        } else if (((typeof furniturePropertyName === 'number') || furniturePropertyName === null)) {
            return <any>this.toggleFurnitureVisibleProperty$com_eteks_sweethome3d_model_HomePieceOfFurniture_SortableProperty(furniturePropertyName);
        } else throw new Error('invalid overload');
    }

    public toggleFurnitureVisibleProperty$com_eteks_sweethome3d_model_HomePieceOfFurniture_SortableProperty(furnitureProperty: any) {
        this.toggleFurnitureVisibleProperty$java_lang_String(/* name */furnitureProperty);
    }

    /**
     * Controls the modification of selected furniture.
     */
    public modifySelectedFurniture() {
        if (!/* isEmpty */(Home.getFurnitureSubList(this.home.getSelectedItems()).length == 0)){
            new HomeFurnitureController(this.home, this.preferences, this.viewFactory, this.contentManager, this.undoSupport).displayView(this.getView());
        }
    }

    /**
     * Controls the modification of the visibility of the selected piece of furniture.
     */
    public toggleSelectedFurnitureVisibility() {
        if (/* size */(<number>Home.getFurnitureSubList(this.home.getSelectedItems()).length) === 1){
            const controller: HomeFurnitureController = new HomeFurnitureController(this.home, this.preferences, this.viewFactory, this.contentManager, this.undoSupport);
            controller.setVisible(!controller.getVisible());
            controller.modifyFurniture();
        }
    }

    /**
     * Groups the selected furniture as one piece of furniture.
     */
    public groupSelectedFurniture() {
        const selectedFurniture: HomePieceOfFurniture[] = this.getMovableSelectedFurniture();
        if (selectedFurniture.length > 0){
            const basePlanLocked: boolean = this.home.isBasePlanLocked();
            const allLevelsSelection: boolean = this.home.isAllLevelsSelection();
            const oldSelection: Array<Selectable> = this.home.getSelectedItems();
            const homeFurniture: Array<HomePieceOfFurniture> = this.home.getFurniture();
            const groupedFurnitureMap: any = new GroupHashMap();
            let groupedFurnitureCount: number = 0;
            for(let index = 0; index < selectedFurniture.length; index++) {
                let piece = selectedFurniture[index];
                {
                    const group: HomeFurnitureGroup = FurnitureController.getPieceOfFurnitureGroup(piece, null, homeFurniture);
                    let sortedMap: any = groupedFurnitureMap.get(group);
                    if (sortedMap == null){
                        sortedMap = <any>({});
                        groupedFurnitureMap.put(group, sortedMap);
                    }
                    if (group == null){
                        /* put */(function (m, k, v) {if (m.entries == null) m.entries = [];for (var i = 0; i < m.entries.length; i++)  if (m.entries[i].key.equals != null        && m.entries[i].key.equals(k)      || m.entries[i].key === k) {     var pv = m.entries[i].value;     m.entries[i].value = v;     return pv;   }m.entries.push({ key: k, value: v, getKey: function () { return this.key; }, getValue: function () { return this.value; } });m.entries.sort(function(e1, e2) { return (e1.key.compareTo != null) ? e1.key.compareTo(e2) : (e1.key - e2.key); });return null;})(sortedMap,homeFurniture.indexOf(piece), piece);
                    } else {
                        /* put */(function (m, k, v) {if (m.entries == null) m.entries = [];for (var i = 0; i < m.entries.length; i++)  if (m.entries[i].key.equals != null        && m.entries[i].key.equals(k)      || m.entries[i].key === k) {     var pv = m.entries[i].value;     m.entries[i].value = v;     return pv;   }m.entries.push({ key: k, value: v, getKey: function () { return this.key; }, getValue: function () { return this.value; } });m.entries.sort(function(e1, e2) { return (e1.key.compareTo != null) ? e1.key.compareTo(e2) : (e1.key - e2.key); });return null;})(sortedMap,group.getFurniture().indexOf(piece), piece);
                    }
                    groupedFurnitureCount++;
                }
            }
            const groupedPieces: HomePieceOfFurniture[] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(groupedFurnitureCount);
            const groupedPiecesIndex: number[] = (s => { let a=[]; while(s-->0) a.push(0); return a; })(groupedPieces.length);
            const groupedPiecesLevel: Level[] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(groupedPieces.length);
            const groupedPiecesElevation: number[] = (s => { let a=[]; while(s-->0) a.push(0); return a; })(groupedPieces.length);
            const groupedPiecesVisible: boolean[] = (s => { let a=[]; while(s-->0) a.push(false); return a; })(groupedPieces.length);
            const groupedPiecesGroups: HomeFurnitureGroup[] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(groupedPieces.length);
            let minLevel: Level = this.home.getSelectedLevel();
            let i: number = 0;
            {
                let array = groupedFurnitureMap.entrySet();
                for(let index = 0; index < array.length; index++) {
                    let sortedMapEntry = array[index];
                    {
                        {
                            let array1 = /* entrySet */((m) => { if(m.entries==null) m.entries=[]; return m.entries; })(<any>sortedMapEntry.getValue());
                            for(let index1 = 0; index1 < array1.length; index1++) {
                                let pieceEntry = array1[index1];
                                {
                                    const piece: HomePieceOfFurniture = pieceEntry.getValue();
                                    groupedPieces[i] = piece;
                                    groupedPiecesIndex[i] = pieceEntry.getKey();
                                    groupedPiecesLevel[i] = piece.getLevel();
                                    groupedPiecesElevation[i] = piece.getElevation();
                                    groupedPiecesVisible[i] = piece.isVisible();
                                    groupedPiecesGroups[i] = sortedMapEntry.getKey();
                                    if (groupedPiecesLevel[i] != null){
                                        if (minLevel == null || groupedPiecesLevel[i].getElevation() < minLevel.getElevation()){
                                            minLevel = groupedPiecesLevel[i];
                                        }
                                    }
                                    i++;
                                }
                            }
                        }
                    }
                }
            }
            let newGroup: HomeFurnitureGroup;
            const groupedFurniture: Array<HomePieceOfFurniture> = /* asList */groupedPieces.slice(0);
            if (groupedFurniture.indexOf(this.leadSelectedPieceOfFurniture) > 0){
                newGroup = this.createHomeFurnitureGroup$java_util_List$com_eteks_sweethome3d_model_HomePieceOfFurniture(groupedFurniture, this.leadSelectedPieceOfFurniture);
            } else {
                newGroup = this.createHomeFurnitureGroup$java_util_List(groupedFurniture);
            }
            const groupPiecesNewElevation: number[] = (s => { let a=[]; while(s-->0) a.push(0); return a; })(groupedPieces.length);
            i = 0;
            for(let index = 0; index < groupedPieces.length; index++) {
                let piece = groupedPieces[index];
                {
                    groupPiecesNewElevation[i++] = piece.getElevation();
                }
            }
            const homeSortedMap: any = groupedFurnitureMap.get(null);
            const groupIndex: number = homeSortedMap != null ? /* lastKey */(function(map) {  return map.entries[map.entries.length - 1].key;})(homeSortedMap) + 1 - groupedPieces.length : /* size */(<number>homeFurniture.length);
            const movable: boolean = newGroup.isMovable();
            const groupLevel: Level = minLevel;
            FurnitureController.doGroupFurniture(this.home, groupedPieces, [newGroup], null, [groupIndex], [groupLevel], basePlanLocked, false);
            if (this.undoSupport != null){
                this.undoSupport.postEdit(new FurnitureController.FurnitureGroupingUndoableEdit(this.home, this.preferences, /* toArray */oldSelection.slice(0), basePlanLocked, allLevelsSelection, groupedPieces, groupedPiecesIndex, groupedPiecesGroups, groupedPiecesLevel, groupedPiecesElevation, groupedPiecesVisible, newGroup, groupIndex, groupLevel, groupPiecesNewElevation, movable));
            }
        }
    }

    createHomeFurnitureGroup$java_util_List(furniture: Array<HomePieceOfFurniture>): HomeFurnitureGroup {
        return this.createHomeFurnitureGroup$java_util_List$com_eteks_sweethome3d_model_HomePieceOfFurniture(furniture, /* get */furniture[0]);
    }

    public createHomeFurnitureGroup$java_util_List$com_eteks_sweethome3d_model_HomePieceOfFurniture(furniture: Array<HomePieceOfFurniture>, leadingPiece: HomePieceOfFurniture): HomeFurnitureGroup {
        const furnitureGroupName: string = this.preferences.getLocalizedString(FurnitureController, "groupName", FurnitureController.getFurnitureGroupCount(this.home.getFurniture()) + 1);
        const furnitureGroup: HomeFurnitureGroup = new HomeFurnitureGroup(furniture, leadingPiece, furnitureGroupName);
        return furnitureGroup;
    }

    /**
     * Returns a new furniture group for the given furniture list.
     * @param {HomePieceOfFurniture[]} furniture
     * @param {HomePieceOfFurniture} leadingPiece
     * @return {HomeFurnitureGroup}
     */
    public createHomeFurnitureGroup(furniture?: any, leadingPiece?: any): HomeFurnitureGroup {
        if (((furniture != null && (furniture instanceof Array)) || furniture === null) && ((leadingPiece != null && leadingPiece instanceof <any>HomePieceOfFurniture) || leadingPiece === null)) {
            return <any>this.createHomeFurnitureGroup$java_util_List$com_eteks_sweethome3d_model_HomePieceOfFurniture(furniture, leadingPiece);
        } else if (((furniture != null && (furniture instanceof Array)) || furniture === null) && leadingPiece === undefined) {
            return <any>this.createHomeFurnitureGroup$java_util_List(furniture);
        } else throw new Error('invalid overload');
    }

    /**
     * Returns the count of furniture groups among the given list.
     * @param {HomePieceOfFurniture[]} furniture
     * @return {number}
     * @private
     */
    static getFurnitureGroupCount(furniture: Array<HomePieceOfFurniture>): number {
        let i: number = 0;
        for(let index = 0; index < furniture.length; index++) {
            let piece = furniture[index];
            {
                if (piece != null && piece instanceof <any>HomeFurnitureGroup){
                    i += 1 + FurnitureController.getFurnitureGroupCount((<HomeFurnitureGroup>piece).getFurniture());
                }
            }
        }
        return i;
    }

    static doGroupFurniture(home: Home, groupedPieces: HomePieceOfFurniture[], groups: HomeFurnitureGroup[], groupsGroups: HomeFurnitureGroup[], groupsIndex: number[], groupsLevels: Level[], basePlanLocked: boolean, allLevelsSelection: boolean) {
        FurnitureController.doDeleteFurniture(home, groupedPieces, basePlanLocked, allLevelsSelection);
        FurnitureController.doAddFurniture(home, groups, groupsGroups, groupsIndex, null, groupsLevels, basePlanLocked, allLevelsSelection);
    }

    static doUngroupFurniture(home: Home, groups: HomeFurnitureGroup[], ungroupedPieces: HomePieceOfFurniture[], ungroupedPiecesGroups: HomeFurnitureGroup[], ungroupedPiecesIndex: number[], ungroupedPiecesLevels: Level[], basePlanLocked: boolean, allLevelsSelection: boolean) {
        FurnitureController.doDeleteFurniture(home, groups, basePlanLocked, allLevelsSelection);
        FurnitureController.doAddFurniture(home, ungroupedPieces, ungroupedPiecesGroups, ungroupedPiecesIndex, null, ungroupedPiecesLevels, basePlanLocked, allLevelsSelection);
    }

    /**
     * Ungroups the selected groups of furniture.
     */
    public ungroupSelectedFurniture() {
        const movableSelectedFurnitureGroups: Array<HomeFurnitureGroup> = <any>([]);
        {
            let array = this.home.getSelectedItems();
            for(let index = 0; index < array.length; index++) {
                let item = array[index];
                {
                    if (item != null && item instanceof <any>HomeFurnitureGroup){
                        const group: HomeFurnitureGroup = <HomeFurnitureGroup><any>item;
                        if (this.isPieceOfFurnitureMovable(group)){
                            /* add */(movableSelectedFurnitureGroups.push(group)>0);
                        }
                    }
                }
            }
        }
        if (!/* isEmpty */(movableSelectedFurnitureGroups.length == 0)){
            const homeFurniture: Array<HomePieceOfFurniture> = this.home.getFurniture();
            const oldBasePlanLocked: boolean = this.home.isBasePlanLocked();
            const allLevelsSelection: boolean = this.home.isAllLevelsSelection();
            const oldSelection: Array<Selectable> = this.home.getSelectedItems();
            const groupsMap: any = new GroupHashMap();
            let groupsCount: number = 0;
            for(let index = 0; index < movableSelectedFurnitureGroups.length; index++) {
                let piece = movableSelectedFurnitureGroups[index];
                {
                    const groupGroup: HomeFurnitureGroup = FurnitureController.getPieceOfFurnitureGroup(piece, null, homeFurniture);
                    let sortedMap: any = groupsMap.get(groupGroup);
                    if (sortedMap == null){
                        sortedMap = <any>({});
                        groupsMap.put(groupGroup, sortedMap);
                    }
                    if (groupGroup == null){
                        /* put */(function (m, k, v) {if (m.entries == null) m.entries = [];for (var i = 0; i < m.entries.length; i++)  if (m.entries[i].key.equals != null        && m.entries[i].key.equals(k)      || m.entries[i].key === k) {     var pv = m.entries[i].value;     m.entries[i].value = v;     return pv;   }m.entries.push({ key: k, value: v, getKey: function () { return this.key; }, getValue: function () { return this.value; } });m.entries.sort(function(e1, e2) { return (e1.key.compareTo != null) ? e1.key.compareTo(e2) : (e1.key - e2.key); });return null;})(sortedMap,homeFurniture.indexOf(piece), piece);
                    } else {
                        /* put */(function (m, k, v) {if (m.entries == null) m.entries = [];for (var i = 0; i < m.entries.length; i++)  if (m.entries[i].key.equals != null        && m.entries[i].key.equals(k)      || m.entries[i].key === k) {     var pv = m.entries[i].value;     m.entries[i].value = v;     return pv;   }m.entries.push({ key: k, value: v, getKey: function () { return this.key; }, getValue: function () { return this.value; } });m.entries.sort(function(e1, e2) { return (e1.key.compareTo != null) ? e1.key.compareTo(e2) : (e1.key - e2.key); });return null;})(sortedMap,groupGroup.getFurniture().indexOf(piece), piece);
                    }
                    groupsCount++;
                }
            }
            const groups: HomeFurnitureGroup[] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(groupsCount);
            const groupsGroups: HomeFurnitureGroup[] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(groups.length);
            const groupsIndex: number[] = (s => { let a=[]; while(s-->0) a.push(0); return a; })(groups.length);
            const groupsLevels: Level[] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(groups.length);
            let i: number = 0;
            const ungroupedPiecesList: Array<HomePieceOfFurniture> = <any>([]);
            const ungroupedPiecesIndexList: Array<number> = <any>([]);
            const ungroupedPiecesGroupsList: Array<HomeFurnitureGroup> = <any>([]);
            {
                let array = groupsMap.entrySet();
                for(let index = 0; index < array.length; index++) {
                    let sortedMapEntry = array[index];
                    {
                        const sortedMap: any = sortedMapEntry.getValue();
                        let endIndex: number = /* lastKey */(function(map) {  return map.entries[map.entries.length - 1].key;})(sortedMap) + 1 - /* size */((m) => { if(m.entries==null) m.entries=[]; return m.entries.length; })(<any>sortedMap);
                        {
                            let array1 = /* entrySet */((m) => { if(m.entries==null) m.entries=[]; return m.entries; })(<any>sortedMap);
                            for(let index1 = 0; index1 < array1.length; index1++) {
                                let groupEntry = array1[index1];
                                {
                                    const group: HomeFurnitureGroup = groupEntry.getValue();
                                    groups[i] = group;
                                    groupsGroups[i] = sortedMapEntry.getKey();
                                    groupsIndex[i] = groupEntry.getKey();
                                    groupsLevels[i++] = group.getLevel();
                                    {
                                        let array2 = group.getFurniture();
                                        for(let index2 = 0; index2 < array2.length; index2++) {
                                            let groupPiece = array2[index2];
                                            {
                                                /* add */(ungroupedPiecesList.push(groupPiece)>0);
                                                /* add */(ungroupedPiecesGroupsList.push(sortedMapEntry.getKey())>0);
                                                /* add */(ungroupedPiecesIndexList.push(endIndex++)>0);
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
            const ungroupedPieces: HomePieceOfFurniture[] = /* toArray */ungroupedPiecesList.slice(0);
            const ungroupedPiecesGroups: HomeFurnitureGroup[] = /* toArray */ungroupedPiecesGroupsList.slice(0);
            const ungroupedPiecesIndex: number[] = (s => { let a=[]; while(s-->0) a.push(0); return a; })(ungroupedPieces.length);
            const ungroupedPiecesLevels: Level[] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(ungroupedPieces.length);
            let basePlanLocked: boolean = oldBasePlanLocked;
            for(i = 0; i < ungroupedPieces.length; i++) {{
                ungroupedPiecesIndex[i] = /* get */ungroupedPiecesIndexList[i];
                ungroupedPiecesLevels[i] = ungroupedPieces[i].getLevel();
                basePlanLocked = !this.isPieceOfFurniturePartOfBasePlan(ungroupedPieces[i]) && basePlanLocked;
            };}
            const newBasePlanLocked: boolean = basePlanLocked;
            FurnitureController.doUngroupFurniture(this.home, groups, ungroupedPieces, ungroupedPiecesGroups, ungroupedPiecesIndex, ungroupedPiecesLevels, newBasePlanLocked, false);
            if (this.undoSupport != null){
                this.undoSupport.postEdit(new FurnitureController.FurnitureUngroupingUndoableEdit(this.home, this.preferences, /* toArray */oldSelection.slice(0), oldBasePlanLocked, allLevelsSelection, groups, groupsIndex, groupsGroups, groupsLevels, ungroupedPieces, ungroupedPiecesIndex, ungroupedPiecesGroups, ungroupedPiecesLevels, newBasePlanLocked));
            }
        }
    }

    public importFurniture$() {
        new ImportedFurnitureWizardController(this.home, this.preferences, this, this.viewFactory, this.contentManager, this.undoSupport).displayView(this.getView());
    }

    public importFurniture$java_lang_String(modelName: string) {
        new ImportedFurnitureWizardController(this.home, modelName, this.preferences, this, this.viewFactory, this.contentManager, this.undoSupport).displayView(this.getView());
    }

    /**
     * Displays the wizard that helps to import furniture to home with a
     * given model name.
     * @param {string} modelName
     */
    public importFurniture(modelName?: any) {
        if (((typeof modelName === 'string') || modelName === null)) {
            return <any>this.importFurniture$java_lang_String(modelName);
        } else if (modelName === undefined) {
            return <any>this.importFurniture$();
        } else throw new Error('invalid overload');
    }

    /**
     * Controls the alignment of selected furniture on top of the first selected piece.
     */
    public alignSelectedFurnitureOnTop() {
        const oldSelection: Array<Selectable> = this.home.getSelectedItems();
        this.alignSelectedFurniture(new FurnitureController.FurnitureTopAlignmentUndoableEdit(this.home, this.preferences, /* toArray */oldSelection.slice(0), this.getMovableSelectedFurniture(), this.leadSelectedPieceOfFurniture));
    }

    /**
     * Controls the alignment of selected furniture on bottom of the first selected piece.
     */
    public alignSelectedFurnitureOnBottom() {
        const oldSelection: Array<Selectable> = this.home.getSelectedItems();
        this.alignSelectedFurniture(new FurnitureController.FurnitureBottomAlignmentUndoableEdit(this.home, this.preferences, /* toArray */oldSelection.slice(0), this.getMovableSelectedFurniture(), this.leadSelectedPieceOfFurniture));
    }

    /**
     * Controls the alignment of selected furniture on left of the first selected piece.
     */
    public alignSelectedFurnitureOnLeft() {
        const oldSelection: Array<Selectable> = this.home.getSelectedItems();
        this.alignSelectedFurniture(new FurnitureController.FurnitureLeftAlignmentUndoableEdit(this.home, this.preferences, /* toArray */oldSelection.slice(0), this.getMovableSelectedFurniture(), this.leadSelectedPieceOfFurniture));
    }

    /**
     * Controls the alignment of selected furniture on right of the first selected piece.
     */
    public alignSelectedFurnitureOnRight() {
        const oldSelection: Array<Selectable> = this.home.getSelectedItems();
        this.alignSelectedFurniture(new FurnitureController.FurnitureRightAlignmentUndoableEdit(this.home, this.preferences, /* toArray */oldSelection.slice(0), this.getMovableSelectedFurniture(), this.leadSelectedPieceOfFurniture));
    }

    /**
     * Controls the alignment of selected furniture on the front side of the first selected piece.
     */
    public alignSelectedFurnitureOnFrontSide() {
        const oldSelection: Array<Selectable> = this.home.getSelectedItems();
        this.alignSelectedFurniture(new FurnitureController.FurnitureFrontSideAlignmentUndoableEdit(this.home, this.preferences, /* toArray */oldSelection.slice(0), this.getMovableSelectedFurniture(), this.leadSelectedPieceOfFurniture));
    }

    /**
     * Controls the alignment of selected furniture on the back side of the first selected piece.
     */
    public alignSelectedFurnitureOnBackSide() {
        const oldSelection: Array<Selectable> = this.home.getSelectedItems();
        this.alignSelectedFurniture(new FurnitureController.FurnitureBackSideAlignmentUndoableEdit(this.home, this.preferences, /* toArray */oldSelection.slice(0), this.getMovableSelectedFurniture(), this.leadSelectedPieceOfFurniture));
    }

    /**
     * Controls the alignment of selected furniture on the left side of the first selected piece.
     */
    public alignSelectedFurnitureOnLeftSide() {
        const oldSelection: Array<Selectable> = this.home.getSelectedItems();
        this.alignSelectedFurniture(new FurnitureController.FurnitureLeftSideAlignmentUndoableEdit(this.home, this.preferences, /* toArray */oldSelection.slice(0), this.getMovableSelectedFurniture(), this.leadSelectedPieceOfFurniture));
    }

    /**
     * Controls the alignment of selected furniture on the right side of the first selected piece.
     */
    public alignSelectedFurnitureOnRightSide() {
        const oldSelection: Array<Selectable> = this.home.getSelectedItems();
        this.alignSelectedFurniture(new FurnitureController.FurnitureRightSideAlignmentUndoableEdit(this.home, this.preferences, /* toArray */oldSelection.slice(0), this.getMovableSelectedFurniture(), this.leadSelectedPieceOfFurniture));
    }

    /**
     * Controls the alignment of selected furniture on the sides of the first selected piece.
     */
    public alignSelectedFurnitureSideBySide() {
        const oldSelection: Array<Selectable> = this.home.getSelectedItems();
        this.alignSelectedFurniture(new FurnitureController.FurnitureSideBySideAlignmentUndoableEdit(this.home, this.preferences, /* toArray */oldSelection.slice(0), this.getMovableSelectedFurniture(), this.leadSelectedPieceOfFurniture));
    }

    /**
     * Returns a list containing aligned furniture and lead piece sorted in the order of their distribution along
     * a line orthogonal to the given axis.
     * @param {com.eteks.sweethome3d.model.HomePieceOfFurniture[]} furniture
     * @param {HomePieceOfFurniture} leadPiece
     * @param {java.awt.geom.Line2D} orthogonalAxis
     * @return {HomePieceOfFurniture[]}
     * @private
     */
    static sortFurniture(furniture: HomePieceOfFurniture[], leadPiece: HomePieceOfFurniture, orthogonalAxis: java.awt.geom.Line2D): Array<HomePieceOfFurniture> {
        const sortedFurniture: Array<HomePieceOfFurniture> = <any>([]);
        if (leadPiece != null){
            /* add */(sortedFurniture.push(leadPiece)>0);
        }
        /* addAll */((l1, l2) => l1.push.apply(l1, l2))(sortedFurniture, /* asList */furniture.slice(0));
        /* sort */((l,c) => { if((<any>c).compare) l.sort((e1,e2)=>(<any>c).compare(e1,e2)); else l.sort(<any>c); })(sortedFurniture,new FurnitureController.FurnitureController$2(orthogonalAxis));
        return sortedFurniture;
    }

    /**
     * Aligns the given <code>piece</code> along the front or back side of the lead piece and its left or right side
     * at a distance equal to <code>sideDistance</code>, and returns the width of the bounding box of
     * the <code>piece</code> along the back side axis.
     * @param {HomePieceOfFurniture} piece
     * @param {HomePieceOfFurniture} leadPiece
     * @param {java.awt.geom.Line2D} frontOrBackLine
     * @param {boolean} frontLine
     * @param {java.awt.geom.Line2D} centerLine
     * @param {number} sideDistance
     * @return {number}
     * @private
     */
    static alignPieceOfFurnitureAlongSides(piece: HomePieceOfFurniture, leadPiece: HomePieceOfFurniture, frontOrBackLine: java.awt.geom.Line2D, frontLine: boolean, centerLine: java.awt.geom.Line2D, sideDistance: number): number {
        let distance: number = frontOrBackLine.relativeCCW(piece.getX(), piece.getY()) * frontOrBackLine.ptLineDist(piece.getX(), piece.getY()) + FurnitureController.getPieceBoundingRectangleHeight(piece, -leadPiece.getAngle()) / 2;
        if (frontLine){
            distance = -distance;
        }
        const sinLeadPieceAngle: number = Math.sin(leadPiece.getAngle());
        const cosLeadPieceAngle: number = Math.cos(leadPiece.getAngle());
        let deltaX: number = Math.fround(-distance * sinLeadPieceAngle); // defect 421 (FC:1488)
        let deltaY: number = Math.fround(distance * cosLeadPieceAngle); // defect 421 (FC:1489)
        const rotatedBoundingBoxWidth: number = FurnitureController.getPieceBoundingRectangleWidth(piece, -leadPiece.getAngle());
        if (centerLine != null){
            let location: number = centerLine.relativeCCW(piece.getX(), piece.getY());
            if (location === 0){
                location = frontLine ? 1 : -1;
            }
            distance = sideDistance + location * (centerLine.ptLineDist(piece.getX(), piece.getY()) - rotatedBoundingBoxWidth / 2);
            deltaX += Math.fround(distance * cosLeadPieceAngle); // defect 421 (FC:1500; the sum is rounded by move)
            deltaY += Math.fround(distance * sinLeadPieceAngle); // defect 421 (FC:1501; the sum is rounded by move)
        }
        piece.move(deltaX, deltaY);
        return rotatedBoundingBoxWidth;
    }

    /**
     * Aligns the given <code>piece</code> along the left or right side of the lead piece.
     * @param {HomePieceOfFurniture} piece
     * @param {HomePieceOfFurniture} leadPiece
     * @param {java.awt.geom.Line2D} leftOrRightLine
     * @param {boolean} rightLine
     * @private
     */
    static alignPieceOfFurnitureAlongLeftOrRightSides(piece: HomePieceOfFurniture, leadPiece: HomePieceOfFurniture, leftOrRightLine: java.awt.geom.Line2D, rightLine: boolean) {
        let distance: number = leftOrRightLine.relativeCCW(piece.getX(), piece.getY()) * leftOrRightLine.ptLineDist(piece.getX(), piece.getY()) + FurnitureController.getPieceBoundingRectangleWidth(piece, -leadPiece.getAngle()) / 2;
        if (rightLine){
            distance = -distance;
        }
        piece.move(<number>(distance * Math.cos(leadPiece.getAngle())), <number>(distance * Math.sin(leadPiece.getAngle())));
    }

    /**
     * Returns the bounding box width of the given piece when it's rotated of an additional angle.
     * @param {HomePieceOfFurniture} piece
     * @param {number} additionalAngle
     * @return {number}
     * @private
     */
    static getPieceBoundingRectangleWidth(piece: HomePieceOfFurniture, additionalAngle: number): number {
        return Math.abs(piece.getWidthInPlan() * Math.cos(Math.fround(additionalAngle + piece.getAngle()))) + Math.abs(piece.getDepthInPlan() * Math.sin(Math.fround(additionalAngle + piece.getAngle()))) // defect 421 (FC:1526-1527);
    }

    /**
     * Returns the bounding box height of the given piece when it's rotated of an additional angle.
     * @param {HomePieceOfFurniture} piece
     * @param {number} additionalAngle
     * @return {number}
     * @private
     */
    static getPieceBoundingRectangleHeight(piece: HomePieceOfFurniture, additionalAngle: number): number {
        return Math.abs(piece.getWidthInPlan() * Math.sin(Math.fround(additionalAngle + piece.getAngle()))) + Math.abs(piece.getDepthInPlan() * Math.cos(Math.fround(additionalAngle + piece.getAngle()))) // defect 421 (FC:1534-1535);
    }

    /**
     * Controls the alignment of selected furniture.
     * @param {FurnitureController.FurnitureAlignmentUndoableEdit} alignmentEdit
     * @private
     */
    alignSelectedFurniture(alignmentEdit: FurnitureController.FurnitureAlignmentUndoableEdit) {
        const selectedFurniture: HomePieceOfFurniture[] = this.getMovableSelectedFurniture();
        if (selectedFurniture.length >= 2){
            this.home.setSelectedItems(/* asList */selectedFurniture.slice(0));
            alignmentEdit.alignFurniture$();
            if (this.undoSupport != null){
                this.undoSupport.postEdit(alignmentEdit);
            }
        }
    }

    getMovableSelectedFurniture(): HomePieceOfFurniture[] {
        const movableSelectedFurniture: Array<HomePieceOfFurniture> = <any>([]);
        {
            let array = this.home.getSelectedItems();
            for(let index = 0; index < array.length; index++) {
                let item = array[index];
                {
                    if (item != null && item instanceof <any>HomePieceOfFurniture){
                        const piece: HomePieceOfFurniture = <HomePieceOfFurniture><any>item;
                        if (this.isPieceOfFurnitureMovable(piece)){
                            /* add */(movableSelectedFurniture.push(piece)>0);
                        }
                    }
                }
            }
        }
        return /* toArray */movableSelectedFurniture.slice(0);
    }

    static undoAlignFurniture(alignedFurniture: HomePieceOfFurniture[], x: number[], y: number[]) {
        for(let i: number = 0; i < alignedFurniture.length; i++) {{
            const piece: HomePieceOfFurniture = alignedFurniture[i];
            piece.setX(x[i]);
            piece.setY(y[i]);
        };}
    }

    /**
     * Returns the minimum abscissa of the vertices of <code>piece</code>.
     * @param {HomePieceOfFurniture} piece
     * @return {number}
     * @private
     */
    static getMinX(piece: HomePieceOfFurniture): number {
        const points: number[][] = piece.getPoints();
        let minX: number = Infinity;
        for(let index = 0; index < points.length; index++) {
            let point = points[index];
            {
                minX = Math.min(minX, point[0]);
            }
        }
        return minX;
    }

    /**
     * Returns the maximum abscissa of the vertices of <code>piece</code>.
     * @param {HomePieceOfFurniture} piece
     * @return {number}
     * @private
     */
    static getMaxX(piece: HomePieceOfFurniture): number {
        const points: number[][] = piece.getPoints();
        let maxX: number = -Infinity;
        for(let index = 0; index < points.length; index++) {
            let point = points[index];
            {
                maxX = Math.max(maxX, point[0]);
            }
        }
        return maxX;
    }

    /**
     * Returns the minimum ordinate of the vertices of <code>piece</code>.
     * @param {HomePieceOfFurniture} piece
     * @return {number}
     * @private
     */
    static getMinY(piece: HomePieceOfFurniture): number {
        const points: number[][] = piece.getPoints();
        let minY: number = Infinity;
        for(let index = 0; index < points.length; index++) {
            let point = points[index];
            {
                minY = Math.min(minY, point[1]);
            }
        }
        return minY;
    }

    /**
     * Returns the maximum ordinate of the vertices of <code>piece</code>.
     * @param {HomePieceOfFurniture} piece
     * @return {number}
     * @private
     */
    static getMaxY(piece: HomePieceOfFurniture): number {
        const points: number[][] = piece.getPoints();
        let maxY: number = -Infinity;
        for(let index = 0; index < points.length; index++) {
            let point = points[index];
            {
                maxY = Math.max(maxY, point[1]);
            }
        }
        return maxY;
    }

    /**
     * Controls the distribution of the selected furniture along horizontal axis.
     */
    public distributeSelectedFurnitureHorizontally() {
        this.distributeSelectedFurniture(true);
    }

    /**
     * Controls the distribution of the selected furniture along vertical axis.
     */
    public distributeSelectedFurnitureVertically() {
        this.distributeSelectedFurniture(false);
    }

    /**
     * Controls the distribution of the selected furniture along the axis orthogonal to the given one.
     * @param {boolean} horizontal
     */
    public distributeSelectedFurniture(horizontal: boolean) {
        const alignedFurniture: HomePieceOfFurniture[] = this.getMovableSelectedFurniture();
        if (alignedFurniture.length >= 3){
            const oldSelection: Array<Selectable> = this.home.getSelectedItems();
            const oldX: number[] = (s => { let a=[]; while(s-->0) a.push(0); return a; })(alignedFurniture.length);
            const oldY: number[] = (s => { let a=[]; while(s-->0) a.push(0); return a; })(alignedFurniture.length);
            for(let i: number = 0; i < alignedFurniture.length; i++) {{
                oldX[i] = alignedFurniture[i].getX();
                oldY[i] = alignedFurniture[i].getY();
            };}
            this.home.setSelectedItems(/* asList */alignedFurniture.slice(0));
            FurnitureController.doDistributeFurnitureAlongAxis(alignedFurniture, horizontal);
            if (this.undoSupport != null){
                this.undoSupport.postEdit(new FurnitureController.FurnitureDistributionUndoableEdit(this.home, this.preferences, /* toArray */oldSelection.slice(0), oldX, oldY, alignedFurniture, horizontal));
            }
        }
    }

    static doDistributeFurnitureAlongAxis(alignedFurniture: HomePieceOfFurniture[], horizontal: boolean) {
        const orthogonalAxis: java.awt.geom.Line2D = horizontal ? new java.awt.geom.Line2D.Float(0, 0, 0, -1) : new java.awt.geom.Line2D.Float(0, 0, 1, 0);
        const furnitureHorizontallySorted: Array<HomePieceOfFurniture> = FurnitureController.sortFurniture(alignedFurniture, null, orthogonalAxis);
        const axisAngle: number = Math.fround(horizontal ? 0 : Math.PI / 2); // defect 422 (FC:1756)
        const firstPiece: HomePieceOfFurniture = /* get */furnitureHorizontallySorted[0];
        const firstPieceBoundingRectangleHalfWidth: number = FurnitureController.getPieceBoundingRectangleWidth(firstPiece, axisAngle) / 2;
        const lastPiece: HomePieceOfFurniture = /* get */furnitureHorizontallySorted[/* size */(<number>furnitureHorizontallySorted.length) - 1];
        const lastPieceBoundingRectangleHalfWidth: number = FurnitureController.getPieceBoundingRectangleWidth(lastPiece, axisAngle) / 2;
        let gap: number = Math.abs(orthogonalAxis.ptLineDist(lastPiece.getX(), lastPiece.getY()) * orthogonalAxis.relativeCCW(lastPiece.getX(), lastPiece.getY()) - orthogonalAxis.ptLineDist(firstPiece.getX(), firstPiece.getY()) * orthogonalAxis.relativeCCW(firstPiece.getX(), firstPiece.getY())) - lastPieceBoundingRectangleHalfWidth - firstPieceBoundingRectangleHalfWidth;
        const furnitureWidthsAlongAxis: number[] = (s => { let a=[]; while(s-->0) a.push(0); return a; })(/* size */(<number>furnitureHorizontallySorted.length) - 2);
        for(let i: number = 1; i < /* size */(<number>furnitureHorizontallySorted.length) - 1; i++) {{
            const piece: HomePieceOfFurniture = /* get */furnitureHorizontallySorted[i];
            furnitureWidthsAlongAxis[i - 1] = FurnitureController.getPieceBoundingRectangleWidth(piece, axisAngle);
            gap -= furnitureWidthsAlongAxis[i - 1];
        };}
        gap /= /* size */(<number>furnitureHorizontallySorted.length) - 1;
        let xOrY: number = Math.fround((horizontal ? firstPiece.getX() : firstPiece.getY()) + Math.fround(firstPieceBoundingRectangleHalfWidth + gap)); // defect 422 (FC:1775-1776)
        for(let i: number = 1; i < /* size */(<number>furnitureHorizontallySorted.length) - 1; i++) {{
            const piece: HomePieceOfFurniture = /* get */furnitureHorizontallySorted[i];
            if (horizontal){
                piece.setX(<number>(xOrY + furnitureWidthsAlongAxis[i - 1] / 2));
            } else {
                piece.setY(<number>(xOrY + furnitureWidthsAlongAxis[i - 1] / 2));
            }
            xOrY = Math.fround(xOrY + (gap + furnitureWidthsAlongAxis[i - 1])); // defect 422 (FC:1784)
        };}
    }

    /**
     * Resets the elevation of the selected furniture to its default elevation.
     */
    public resetFurnitureElevation() {
        const selectedFurniture: HomePieceOfFurniture[] = this.getMovableSelectedFurniture();
        if (selectedFurniture.length >= 1){
            const oldSelection: Array<Selectable> = this.home.getSelectedItems();
            const furnitureOldElevation: number[] = (s => { let a=[]; while(s-->0) a.push(0); return a; })(selectedFurniture.length);
            const furnitureNewElevation: number[] = (s => { let a=[]; while(s-->0) a.push(0); return a; })(selectedFurniture.length);
            for(let i: number = 0; i < selectedFurniture.length; i++) {{
                const piece: HomePieceOfFurniture = selectedFurniture[i];
                furnitureOldElevation[i] = piece.getElevation();
                const highestSurroundingPiece: HomePieceOfFurniture = this.getHighestSurroundingPieceOfFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture$java_util_List(piece, /* asList */selectedFurniture.slice(0));
                if (highestSurroundingPiece != null){
                    let elevation: number = highestSurroundingPiece.getElevation();
                    if (highestSurroundingPiece.isHorizontallyRotated()){
                        elevation = Math.fround(elevation + highestSurroundingPiece.getHeightInPlan()); // defect 423 (FC:1805)
                    } else {
                        elevation = Math.fround(elevation + Math.fround(highestSurroundingPiece.getHeight() * highestSurroundingPiece.getDropOnTopElevation())); // defect 423 (FC:1807)
                    }
                    if (highestSurroundingPiece.getLevel() != null){
                        elevation += Math.fround(highestSurroundingPiece.getLevel().getElevation() - piece.getLevel().getElevation()); // defect 423 (FC:1810; the sum is rounded by setElevation)
                    }
                    furnitureNewElevation[i] = Math.max(0, elevation);
                } else {
                    furnitureNewElevation[i] = 0;
                }
            };}
            this.home.setSelectedItems(/* asList */selectedFurniture.slice(0));
            FurnitureController.doSetFurnitureElevation(selectedFurniture, furnitureNewElevation);
            if (this.undoSupport != null){
                this.undoSupport.postEdit(new FurnitureController.FurnitureElevationResetUndoableEdit(this.home, this.preferences, /* toArray */oldSelection.slice(0), furnitureOldElevation, selectedFurniture, furnitureNewElevation));
            }
        }
    }

    static doSetFurnitureElevation(selectedFurniture: HomePieceOfFurniture[], furnitureNewElevation: number[]) {
        for(let i: number = 0; i < selectedFurniture.length; i++) {{
            selectedFurniture[i].setElevation(furnitureNewElevation[i]);
        };}
    }

    getHighestSurroundingPieceOfFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture(piece: HomePieceOfFurniture): HomePieceOfFurniture {
        const ignoredFurniture: Array<HomePieceOfFurniture> = /* emptyList */[];
        return this.getHighestSurroundingPieceOfFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture$java_util_List(piece, ignoredFurniture);
    }

    public getHighestSurroundingPieceOfFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture$java_util_List(piece: HomePieceOfFurniture, ignoredFurniture: Array<HomePieceOfFurniture>): HomePieceOfFurniture {
        let highestSurroundingPiece: HomePieceOfFurniture = null;
        let highestElevation: number = Math.fround(1.4E-45); // defect 423 (FC:1881: Float.MIN_VALUE)
        {
            let array = this.getSurroundingFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture$java_util_List$float$boolean(piece, ignoredFurniture, 0.05, false);
            for(let index = 0; index < array.length; index++) {
                let surroundingPiece = array[index];
                {
                    let elevation: number = surroundingPiece.getElevation();
                    if (surroundingPiece.isHorizontallyRotated()){
                        elevation = Math.fround(elevation + surroundingPiece.getHeightInPlan()); // defect 423 (FC:1885)
                    } else {
                        elevation = Math.fround(elevation + Math.fround(surroundingPiece.getHeight() * surroundingPiece.getDropOnTopElevation())); // defect 423 (FC:1887)
                    }
                    if (elevation > highestElevation){
                        highestElevation = elevation;
                        highestSurroundingPiece = surroundingPiece;
                    }
                }
            }
        }
        return highestSurroundingPiece;
    }

    public getHighestSurroundingPieceOfFurniture(piece?: any, ignoredFurniture?: any): HomePieceOfFurniture {
        if (((piece != null && piece instanceof <any>HomePieceOfFurniture) || piece === null) && ((ignoredFurniture != null && (ignoredFurniture instanceof Array)) || ignoredFurniture === null)) {
            return <any>this.getHighestSurroundingPieceOfFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture$java_util_List(piece, ignoredFurniture);
        } else if (((piece != null && piece instanceof <any>HomePieceOfFurniture) || piece === null) && ignoredFurniture === undefined) {
            return <any>this.getHighestSurroundingPieceOfFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture(piece);
        } else throw new Error('invalid overload');
    }

    getSurroundingFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture(piece: HomePieceOfFurniture): Array<HomePieceOfFurniture> {
        const ignoredFurniture: Array<HomePieceOfFurniture> = /* emptyList */[];
        return this.getSurroundingFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture$java_util_List$float$boolean(piece, ignoredFurniture, 0.2, true);
    }

    public getSurroundingFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture$java_util_List$float$boolean(piece: HomePieceOfFurniture, ignoredFurniture: Array<HomePieceOfFurniture>, marginError: number, includeShelfUnits: boolean): Array<HomePieceOfFurniture> {
        const piecePoints: number[][] = piece.getPoints();
        const margin: number = Math.fround(Math.min(piece.getWidthInPlan(), piece.getDepthInPlan()) * Math.fround(marginError)); // defect 423 (FC:1912)
        const surroundingFurniture: Array<HomePieceOfFurniture> = <any>([]);
        {
            let array = this.getFurnitureInSameGroup(piece);
            for(let index = 0; index < array.length; index++) {
                let homePiece = array[index];
                {
                    if (homePiece !== piece && !/* contains */(ignoredFurniture.indexOf(<any>(homePiece)) >= 0) && this.isPieceOfFurnitureVisibleAtSelectedLevel(homePiece) && (homePiece.getDropOnTopElevation() >= 0 || (includeShelfUnits && (homePiece != null && homePiece instanceof <any>HomeShelfUnit)))){
                        let surroundingPieceContainsPiece: boolean = true;
                        for(let index1 = 0; index1 < piecePoints.length; index1++) {
                            let point = piecePoints[index1];
                            {
                                if (!homePiece.containsPoint(point[0], point[1], margin)){
                                    surroundingPieceContainsPiece = false;
                                    break;
                                }
                            }
                        }
                        if (surroundingPieceContainsPiece){
                            /* add */(surroundingFurniture.push(homePiece)>0);
                        }
                    }
                }
            }
        }
        return surroundingFurniture;
    }

    public getSurroundingFurniture(piece?: any, ignoredFurniture?: any, marginError?: any, includeShelfUnits?: any): Array<HomePieceOfFurniture> {
        if (((piece != null && piece instanceof <any>HomePieceOfFurniture) || piece === null) && ((ignoredFurniture != null && (ignoredFurniture instanceof Array)) || ignoredFurniture === null) && ((typeof marginError === 'number') || marginError === null) && ((typeof includeShelfUnits === 'boolean') || includeShelfUnits === null)) {
            return <any>this.getSurroundingFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture$java_util_List$float$boolean(piece, ignoredFurniture, marginError, includeShelfUnits);
        } else if (((piece != null && piece instanceof <any>HomePieceOfFurniture) || piece === null) && ignoredFurniture === undefined && marginError === undefined && includeShelfUnits === undefined) {
            return <any>this.getSurroundingFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture(piece);
        } else throw new Error('invalid overload');
    }

    /**
     * Returns the furniture list of the given <code>piece</code> which belongs to same group
     * or home furniture if it doesn't belong to home furniture.
     * @param {HomePieceOfFurniture} piece
     * @return {HomePieceOfFurniture[]}
     */
    getFurnitureInSameGroup(piece: HomePieceOfFurniture): Array<HomePieceOfFurniture> {
        const homeFurniture: Array<HomePieceOfFurniture> = this.home.getFurniture();
        const furnitureInSameGroup: Array<HomePieceOfFurniture> = FurnitureController.getFurnitureInSameGroup(piece, homeFurniture);
        if (furnitureInSameGroup != null){
            return furnitureInSameGroup;
        } else {
            return homeFurniture;
        }
    }

    static getFurnitureInSameGroup(piece: HomePieceOfFurniture, furniture: Array<HomePieceOfFurniture>): Array<HomePieceOfFurniture> {
        for(let index = 0; index < furniture.length; index++) {
            let piece2 = furniture[index];
            {
                if (piece2 === piece){
                    return furniture;
                } else if (piece2 != null && piece2 instanceof <any>HomeFurnitureGroup){
                    const siblingFurniture: Array<HomePieceOfFurniture> = FurnitureController.getFurnitureInSameGroup(piece, (<HomeFurnitureGroup>piece2).getFurniture());
                    if (siblingFurniture != null){
                        return siblingFurniture;
                    }
                }
            }
        }
        return null;
    }

    /**
     * Returns <code>true</code> if the given piece is viewable and
     * its height and elevation make it viewable at the selected level in home.
     * @param {HomePieceOfFurniture} piece
     * @return {boolean}
     */
    isPieceOfFurnitureVisibleAtSelectedLevel(piece: HomePieceOfFurniture): boolean {
        const selectedLevel: Level = this.home.getSelectedLevel();
        return piece.isVisible() && (piece.getLevel() == null || piece.getLevel().isViewable()) && (piece.getLevel() === selectedLevel || piece.isAtLevel(selectedLevel));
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
FurnitureController["__class"] = "com.eteks.sweethome3d.viewcontroller.FurnitureController";
FurnitureController["__interfaces"] = ["com.eteks.sweethome3d.viewcontroller.Controller"];



namespace FurnitureController {

    /**
     * Undoable edit for furniture added to home.
     * @param {Home} home
     * @param {UserPreferences} preferences
     * @param {com.eteks.sweethome3d.model.Selectable[]} oldSelection
     * @param {boolean} oldBasePlanLocked
     * @param {boolean} allLevelsSelection
     * @param {com.eteks.sweethome3d.model.HomePieceOfFurniture[]} newFurniture
     * @param {int[]} newFurnitureIndex
     * @param {com.eteks.sweethome3d.model.HomeFurnitureGroup[]} newFurnitureGroups
     * @param {com.eteks.sweethome3d.model.Level[]} newFurnitureLevels
     * @param {Level} furnitureLevel
     * @param {boolean} newBasePlanLocked
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class FurnitureAdditionUndoableEdit extends LocalizedUndoableEdit {
        home: Home;

        allLevelsSelection: boolean;

        oldSelection: Selectable[];

        oldBasePlanLocked: boolean;

        newFurniture: HomePieceOfFurniture[];

        newFurnitureIndex: number[];

        newFurnitureGroups: HomeFurnitureGroup[];

        newFurnitureLevels: Level[];

        furnitureLevel: Level;

        newBasePlanLocked: boolean;

        public constructor(home: Home, preferences: any, oldSelection: Selectable[], oldBasePlanLocked: boolean, allLevelsSelection: boolean, newFurniture: HomePieceOfFurniture[], newFurnitureIndex: number[], newFurnitureGroups: HomeFurnitureGroup[], newFurnitureLevels: Level[], furnitureLevel: Level, newBasePlanLocked: boolean) {
            super(preferences, FurnitureController, "undoAddFurnitureName");
            if (this.home === undefined) { this.home = null; }
            if (this.allLevelsSelection === undefined) { this.allLevelsSelection = false; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.oldBasePlanLocked === undefined) { this.oldBasePlanLocked = false; }
            if (this.newFurniture === undefined) { this.newFurniture = null; }
            if (this.newFurnitureIndex === undefined) { this.newFurnitureIndex = null; }
            if (this.newFurnitureGroups === undefined) { this.newFurnitureGroups = null; }
            if (this.newFurnitureLevels === undefined) { this.newFurnitureLevels = null; }
            if (this.furnitureLevel === undefined) { this.furnitureLevel = null; }
            if (this.newBasePlanLocked === undefined) { this.newBasePlanLocked = false; }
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

        /**
         * 
         */
        public undo() {
            super.undo();
            FurnitureController.doDeleteFurniture(this.home, this.newFurniture, this.oldBasePlanLocked, this.allLevelsSelection);
            this.home.setSelectedItems(/* asList */this.oldSelection.slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            FurnitureController.doAddFurniture(this.home, this.newFurniture, this.newFurnitureGroups, this.newFurnitureIndex, this.furnitureLevel, this.newFurnitureLevels, this.newBasePlanLocked, false);
        }
    }
    FurnitureAdditionUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.FurnitureController.FurnitureAdditionUndoableEdit";
    FurnitureAdditionUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for furniture deleted from home.
     * @param {Home} home
     * @param {UserPreferences} preferences
     * @param {com.eteks.sweethome3d.model.Selectable[]} oldSelection
     * @param {boolean} basePlanLocked
     * @param {boolean} allLevelsSelection
     * @param {com.eteks.sweethome3d.model.HomePieceOfFurniture[]} furniture
     * @param {int[]} furnitureIndex
     * @param {com.eteks.sweethome3d.model.HomeFurnitureGroup[]} furnitureGroups
     * @param {com.eteks.sweethome3d.model.Level[]} furnitureLevels
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class FurnitureDeletionUndoableEdit extends LocalizedUndoableEdit {
        home: Home;

        oldSelection: Selectable[];

        basePlanLocked: boolean;

        allLevelsSelection: boolean;

        furniture: HomePieceOfFurniture[];

        furnitureIndex: number[];

        furnitureGroups: HomeFurnitureGroup[];

        furnitureLevels: Level[];

        public constructor(home: Home, preferences: any, oldSelection: Selectable[], basePlanLocked: boolean, allLevelsSelection: boolean, furniture: HomePieceOfFurniture[], furnitureIndex: number[], furnitureGroups: HomeFurnitureGroup[], furnitureLevels: Level[]) {
            super(preferences, FurnitureController, "undoDeleteSelectionName");
            if (this.home === undefined) { this.home = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.basePlanLocked === undefined) { this.basePlanLocked = false; }
            if (this.allLevelsSelection === undefined) { this.allLevelsSelection = false; }
            if (this.furniture === undefined) { this.furniture = null; }
            if (this.furnitureIndex === undefined) { this.furnitureIndex = null; }
            if (this.furnitureGroups === undefined) { this.furnitureGroups = null; }
            if (this.furnitureLevels === undefined) { this.furnitureLevels = null; }
            this.home = home;
            this.oldSelection = oldSelection;
            this.basePlanLocked = basePlanLocked;
            this.allLevelsSelection = allLevelsSelection;
            this.furniture = furniture;
            this.furnitureIndex = furnitureIndex;
            this.furnitureGroups = furnitureGroups;
            this.furnitureLevels = furnitureLevels;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            FurnitureController.doAddFurniture(this.home, this.furniture, this.furnitureGroups, this.furnitureIndex, null, this.furnitureLevels, this.basePlanLocked, this.allLevelsSelection);
            this.home.setSelectedItems(/* asList */this.oldSelection.slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.home.setSelectedItems(/* asList */this.furniture.slice(0));
            FurnitureController.doDeleteFurniture(this.home, this.furniture, this.basePlanLocked, false);
        }
    }
    FurnitureDeletionUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.FurnitureController.FurnitureDeletionUndoableEdit";
    FurnitureDeletionUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for furniture grouping.
     * @param {Home} home
     * @param {UserPreferences} preferences
     * @param {com.eteks.sweethome3d.model.Selectable[]} oldSelection
     * @param {boolean} basePlanLocked
     * @param {boolean} allLevelsSelection
     * @param {com.eteks.sweethome3d.model.HomePieceOfFurniture[]} groupedPieces
     * @param {int[]} groupedPiecesIndex
     * @param {com.eteks.sweethome3d.model.HomeFurnitureGroup[]} groupedPiecesGroups
     * @param {com.eteks.sweethome3d.model.Level[]} groupedPiecesLevel
     * @param {float[]} groupedPiecesElevation
     * @param {boolean[]} groupedPiecesVisible
     * @param {HomeFurnitureGroup} newGroup
     * @param {number} groupIndex
     * @param {Level} groupLevel
     * @param {float[]} groupPiecesNewElevation
     * @param {boolean} movable
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class FurnitureGroupingUndoableEdit extends LocalizedUndoableEdit {
        home: Home;

        oldSelection: Selectable[];

        basePlanLocked: boolean;

        allLevelsSelection: boolean;

        groupedPieces: HomePieceOfFurniture[];

        groupedPiecesIndex: number[];

        groupedPiecesGroups: HomeFurnitureGroup[];

        groupedPiecesLevel: Level[];

        groupedPiecesElevation: number[];

        groupedPiecesVisible: boolean[];

        newGroup: HomeFurnitureGroup;

        groupIndex: number;

        groupLevel: Level;

        groupPiecesNewElevation: number[];

        movable: boolean;

        public constructor(home: Home, preferences: any, oldSelection: Selectable[], basePlanLocked: boolean, allLevelsSelection: boolean, groupedPieces: HomePieceOfFurniture[], groupedPiecesIndex: number[], groupedPiecesGroups: HomeFurnitureGroup[], groupedPiecesLevel: Level[], groupedPiecesElevation: number[], groupedPiecesVisible: boolean[], newGroup: HomeFurnitureGroup, groupIndex: number, groupLevel: Level, groupPiecesNewElevation: number[], movable: boolean) {
            super(preferences, FurnitureController, "undoGroupName");
            if (this.home === undefined) { this.home = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.basePlanLocked === undefined) { this.basePlanLocked = false; }
            if (this.allLevelsSelection === undefined) { this.allLevelsSelection = false; }
            if (this.groupedPieces === undefined) { this.groupedPieces = null; }
            if (this.groupedPiecesIndex === undefined) { this.groupedPiecesIndex = null; }
            if (this.groupedPiecesGroups === undefined) { this.groupedPiecesGroups = null; }
            if (this.groupedPiecesLevel === undefined) { this.groupedPiecesLevel = null; }
            if (this.groupedPiecesElevation === undefined) { this.groupedPiecesElevation = null; }
            if (this.groupedPiecesVisible === undefined) { this.groupedPiecesVisible = null; }
            if (this.newGroup === undefined) { this.newGroup = null; }
            if (this.groupIndex === undefined) { this.groupIndex = 0; }
            if (this.groupLevel === undefined) { this.groupLevel = null; }
            if (this.groupPiecesNewElevation === undefined) { this.groupPiecesNewElevation = null; }
            if (this.movable === undefined) { this.movable = false; }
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

        /**
         * 
         */
        public undo() {
            super.undo();
            FurnitureController.doUngroupFurniture(this.home, [this.newGroup], this.groupedPieces, this.groupedPiecesGroups, this.groupedPiecesIndex, this.groupedPiecesLevel, this.basePlanLocked, this.allLevelsSelection);
            for(let i: number = 0; i < this.groupedPieces.length; i++) {{
                this.groupedPieces[i].setElevation(this.groupedPiecesElevation[i]);
                this.groupedPieces[i].setVisible(this.groupedPiecesVisible[i]);
            };}
            this.home.setSelectedItems(/* asList */this.oldSelection.slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            for(let i: number = 0; i < this.groupedPieces.length; i++) {{
                this.groupedPieces[i].setElevation(this.groupPiecesNewElevation[i]);
                this.groupedPieces[i].setLevel(null);
            };}
            this.newGroup.setMovable(this.movable);
            this.newGroup.setVisible(true);
            FurnitureController.doGroupFurniture(this.home, this.groupedPieces, [this.newGroup], null, [this.groupIndex], [this.groupLevel], this.basePlanLocked, false);
        }
    }
    FurnitureGroupingUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.FurnitureController.FurnitureGroupingUndoableEdit";
    FurnitureGroupingUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for furniture ungrouping.
     * @param {Home} home
     * @param {UserPreferences} preferences
     * @param {com.eteks.sweethome3d.model.Selectable[]} oldSelection
     * @param {boolean} oldBasePlanLocked
     * @param {boolean} allLevelsSelection
     * @param {com.eteks.sweethome3d.model.HomeFurnitureGroup[]} groups
     * @param {int[]} groupsIndex
     * @param {com.eteks.sweethome3d.model.HomeFurnitureGroup[]} groupsGroups
     * @param {com.eteks.sweethome3d.model.Level[]} groupsLevels
     * @param {com.eteks.sweethome3d.model.HomePieceOfFurniture[]} ungroupedPieces
     * @param {int[]} ungroupedPiecesIndex
     * @param {com.eteks.sweethome3d.model.HomeFurnitureGroup[]} ungroupedPiecesGroups
     * @param {com.eteks.sweethome3d.model.Level[]} ungroupedPiecesLevels
     * @param {boolean} newBasePlanLocked
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class FurnitureUngroupingUndoableEdit extends LocalizedUndoableEdit {
        home: Home;

        oldBasePlanLocked: boolean;

        oldSelection: Selectable[];

        allLevelsSelection: boolean;

        groups: HomeFurnitureGroup[];

        groupsIndex: number[];

        groupsGroups: HomeFurnitureGroup[];

        groupsLevels: Level[];

        ungroupedPieces: HomePieceOfFurniture[];

        ungroupedPiecesIndex: number[];

        ungroupedPiecesGroups: HomeFurnitureGroup[];

        ungroupedPiecesLevels: Level[];

        newBasePlanLocked: boolean;

        public constructor(home: Home, preferences: any, oldSelection: Selectable[], oldBasePlanLocked: boolean, allLevelsSelection: boolean, groups: HomeFurnitureGroup[], groupsIndex: number[], groupsGroups: HomeFurnitureGroup[], groupsLevels: Level[], ungroupedPieces: HomePieceOfFurniture[], ungroupedPiecesIndex: number[], ungroupedPiecesGroups: HomeFurnitureGroup[], ungroupedPiecesLevels: Level[], newBasePlanLocked: boolean) {
            super(preferences, FurnitureController, "undoUngroupName");
            if (this.home === undefined) { this.home = null; }
            if (this.oldBasePlanLocked === undefined) { this.oldBasePlanLocked = false; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.allLevelsSelection === undefined) { this.allLevelsSelection = false; }
            if (this.groups === undefined) { this.groups = null; }
            if (this.groupsIndex === undefined) { this.groupsIndex = null; }
            if (this.groupsGroups === undefined) { this.groupsGroups = null; }
            if (this.groupsLevels === undefined) { this.groupsLevels = null; }
            if (this.ungroupedPieces === undefined) { this.ungroupedPieces = null; }
            if (this.ungroupedPiecesIndex === undefined) { this.ungroupedPiecesIndex = null; }
            if (this.ungroupedPiecesGroups === undefined) { this.ungroupedPiecesGroups = null; }
            if (this.ungroupedPiecesLevels === undefined) { this.ungroupedPiecesLevels = null; }
            if (this.newBasePlanLocked === undefined) { this.newBasePlanLocked = false; }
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

        /**
         * 
         */
        public undo() {
            super.undo();
            FurnitureController.doGroupFurniture(this.home, this.ungroupedPieces, this.groups, this.groupsGroups, this.groupsIndex, this.groupsLevels, this.oldBasePlanLocked, this.allLevelsSelection);
            this.home.setSelectedItems(/* asList */this.oldSelection.slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            FurnitureController.doUngroupFurniture(this.home, this.groups, this.ungroupedPieces, this.ungroupedPiecesGroups, this.ungroupedPiecesIndex, this.ungroupedPiecesLevels, this.newBasePlanLocked, false);
        }
    }
    FurnitureUngroupingUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.FurnitureController.FurnitureUngroupingUndoableEdit";
    FurnitureUngroupingUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for furniture alignment.
     * @param {Home} home
     * @param {UserPreferences} preferences
     * @param {com.eteks.sweethome3d.model.Selectable[]} oldSelection
     * @param {com.eteks.sweethome3d.model.HomePieceOfFurniture[]} selectedFurniture
     * @param {HomePieceOfFurniture} leadPiece
     * @class
     * @extends LocalizedUndoableEdit
     */
    export abstract class FurnitureAlignmentUndoableEdit extends LocalizedUndoableEdit {
        home: Home;

        oldSelection: Selectable[];

        selectedFurniture: HomePieceOfFurniture[];

        leadPiece: HomePieceOfFurniture;

        alignedFurniture: HomePieceOfFurniture[];

        oldX: number[];

        oldY: number[];

        public constructor(home: Home, preferences: any, oldSelection: Selectable[], selectedFurniture: HomePieceOfFurniture[], leadPiece: HomePieceOfFurniture) {
            super(preferences, FurnitureController, "undoAlignName");
            if (this.home === undefined) { this.home = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.selectedFurniture === undefined) { this.selectedFurniture = null; }
            if (this.leadPiece === undefined) { this.leadPiece = null; }
            if (this.alignedFurniture === undefined) { this.alignedFurniture = null; }
            if (this.oldX === undefined) { this.oldX = null; }
            if (this.oldY === undefined) { this.oldY = null; }
            this.home = home;
            this.oldSelection = oldSelection;
            this.selectedFurniture = selectedFurniture;
            this.leadPiece = leadPiece;
            this.alignedFurniture = (s => { let a=[]; while(s-->0) a.push(null); return a; })(leadPiece == null ? selectedFurniture.length : selectedFurniture.length - 1);
            this.oldX = (s => { let a=[]; while(s-->0) a.push(0); return a; })(this.alignedFurniture.length);
            this.oldY = (s => { let a=[]; while(s-->0) a.push(0); return a; })(this.alignedFurniture.length);
            let i: number = 0;
            for(let index = 0; index < selectedFurniture.length; index++) {
                let piece = selectedFurniture[index];
                {
                    if (piece !== leadPiece){
                        this.alignedFurniture[i] = piece;
                        this.oldX[i] = piece.getX();
                        this.oldY[i] = piece.getY();
                        i++;
                    }
                }
            }
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            FurnitureController.undoAlignFurniture(this.alignedFurniture, this.oldX, this.oldY);
            this.home.setSelectedItems(/* asList */this.oldSelection.slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.home.setSelectedItems(/* asList */this.selectedFurniture.slice(0));
            this.alignFurniture$();
        }

        public alignFurniture$() {
            this.alignFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture_A$com_eteks_sweethome3d_model_HomePieceOfFurniture(this.alignedFurniture, this.leadPiece);
        }

        public alignFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture_A$com_eteks_sweethome3d_model_HomePieceOfFurniture(alignedFurniture: HomePieceOfFurniture[], leadPiece: HomePieceOfFurniture) { throw new Error('cannot invoke abstract overloaded method... check your argument(s) type(s)'); }

        public alignFurniture(alignedFurniture?: any, leadPiece?: any) {
            if (((alignedFurniture != null && alignedFurniture instanceof <any>Array && (alignedFurniture.length == 0 || alignedFurniture[0] == null ||(alignedFurniture[0] != null && alignedFurniture[0] instanceof <any>HomePieceOfFurniture))) || alignedFurniture === null) && ((leadPiece != null && leadPiece instanceof <any>HomePieceOfFurniture) || leadPiece === null)) {
                return <any>this.alignFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture_A$com_eteks_sweethome3d_model_HomePieceOfFurniture(alignedFurniture, leadPiece);
            } else if (alignedFurniture === undefined && leadPiece === undefined) {
                return <any>this.alignFurniture$();
            } else throw new Error('invalid overload');
        }
    }
    FurnitureAlignmentUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.FurnitureController.FurnitureAlignmentUndoableEdit";
    FurnitureAlignmentUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for furniture distribution.
     * @param {Home} home
     * @param {UserPreferences} preferences
     * @param {com.eteks.sweethome3d.model.Selectable[]} oldSelection
     * @param {float[]} oldX
     * @param {float[]} oldY
     * @param {com.eteks.sweethome3d.model.HomePieceOfFurniture[]} alignedFurniture
     * @param {boolean} horizontal
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class FurnitureDistributionUndoableEdit extends LocalizedUndoableEdit {
        home: Home;

        oldSelection: Selectable[];

        oldX: number[];

        oldY: number[];

        alignedFurniture: HomePieceOfFurniture[];

        horizontal: boolean;

        public constructor(home: Home, preferences: any, oldSelection: Selectable[], oldX: number[], oldY: number[], alignedFurniture: HomePieceOfFurniture[], horizontal: boolean) {
            super(preferences, FurnitureController, "undoDistributeName");
            if (this.home === undefined) { this.home = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.oldX === undefined) { this.oldX = null; }
            if (this.oldY === undefined) { this.oldY = null; }
            if (this.alignedFurniture === undefined) { this.alignedFurniture = null; }
            if (this.horizontal === undefined) { this.horizontal = false; }
            this.home = home;
            this.oldSelection = oldSelection;
            this.oldX = oldX;
            this.oldY = oldY;
            this.alignedFurniture = alignedFurniture;
            this.horizontal = horizontal;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            FurnitureController.undoAlignFurniture(this.alignedFurniture, this.oldX, this.oldY);
            this.home.setSelectedItems(/* asList */this.oldSelection.slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.home.setSelectedItems(/* asList */this.alignedFurniture.slice(0));
            FurnitureController.doDistributeFurnitureAlongAxis(this.alignedFurniture, this.horizontal);
        }
    }
    FurnitureDistributionUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.FurnitureController.FurnitureDistributionUndoableEdit";
    FurnitureDistributionUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for furniture elevation reset.
     * @param {Home} home
     * @param {UserPreferences} preferences
     * @param {com.eteks.sweethome3d.model.Selectable[]} oldSelection
     * @param {float[]} furnitureOldElevation
     * @param {com.eteks.sweethome3d.model.HomePieceOfFurniture[]} selectedFurniture
     * @param {float[]} furnitureNewElevation
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class FurnitureElevationResetUndoableEdit extends LocalizedUndoableEdit {
        home: Home;

        oldSelection: Selectable[];

        furnitureOldElevation: number[];

        selectedFurniture: HomePieceOfFurniture[];

        furnitureNewElevation: number[];

        public constructor(home: Home, preferences: any, oldSelection: Selectable[], furnitureOldElevation: number[], selectedFurniture: HomePieceOfFurniture[], furnitureNewElevation: number[]) {
            super(preferences, FurnitureController, "undoResetElevation");
            if (this.home === undefined) { this.home = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.furnitureOldElevation === undefined) { this.furnitureOldElevation = null; }
            if (this.selectedFurniture === undefined) { this.selectedFurniture = null; }
            if (this.furnitureNewElevation === undefined) { this.furnitureNewElevation = null; }
            this.home = home;
            this.oldSelection = oldSelection;
            this.furnitureOldElevation = furnitureOldElevation;
            this.selectedFurniture = selectedFurniture;
            this.furnitureNewElevation = furnitureNewElevation;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            FurnitureController.doSetFurnitureElevation(this.selectedFurniture, this.furnitureOldElevation);
            this.home.setSelectedItems(/* asList */this.oldSelection.slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.home.setSelectedItems(/* asList */this.selectedFurniture.slice(0));
            FurnitureController.doSetFurnitureElevation(this.selectedFurniture, this.furnitureNewElevation);
        }
    }
    FurnitureElevationResetUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.FurnitureController.FurnitureElevationResetUndoableEdit";
    FurnitureElevationResetUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    export class FurnitureTopAlignmentUndoableEdit extends FurnitureController.FurnitureAlignmentUndoableEdit {
        public constructor(home: Home, preferences: any, oldSelection: Selectable[], selectedFurniture: HomePieceOfFurniture[], leadPiece: HomePieceOfFurniture) {
            super(home, preferences, oldSelection, selectedFurniture, leadPiece);
        }

        public alignFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture_A$com_eteks_sweethome3d_model_HomePieceOfFurniture(alignedFurniture: HomePieceOfFurniture[], leadPiece: HomePieceOfFurniture) {
            const minYLeadPiece: number = FurnitureController.getMinY(leadPiece);
            for(let index = 0; index < alignedFurniture.length; index++) {
                let piece = alignedFurniture[index];
                {
                    const minY: number = FurnitureController.getMinY(piece);
                    piece.setY(Math.fround(piece.getY() + minYLeadPiece) - minY); // defect 420 (FC:1218)
                }
            }
        }

        /**
         * 
         * @param {com.eteks.sweethome3d.model.HomePieceOfFurniture[]} alignedFurniture
         * @param {HomePieceOfFurniture} leadPiece
         * @private
         */
        public alignFurniture(alignedFurniture?: any, leadPiece?: any) {
            if (((alignedFurniture != null && alignedFurniture instanceof <any>Array && (alignedFurniture.length == 0 || alignedFurniture[0] == null ||(alignedFurniture[0] != null && alignedFurniture[0] instanceof <any>HomePieceOfFurniture))) || alignedFurniture === null) && ((leadPiece != null && leadPiece instanceof <any>HomePieceOfFurniture) || leadPiece === null)) {
                return <any>this.alignFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture_A$com_eteks_sweethome3d_model_HomePieceOfFurniture(alignedFurniture, leadPiece);
            } else if (alignedFurniture === undefined && leadPiece === undefined) {
                return <any>this.alignFurniture$();
            } else throw new Error('invalid overload');
        }
    }
    FurnitureTopAlignmentUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.FurnitureController.FurnitureTopAlignmentUndoableEdit";
    FurnitureTopAlignmentUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    export class FurnitureBottomAlignmentUndoableEdit extends FurnitureController.FurnitureAlignmentUndoableEdit {
        public constructor(home: Home, preferences: any, oldSelection: Selectable[], selectedFurniture: HomePieceOfFurniture[], leadPiece: HomePieceOfFurniture) {
            super(home, preferences, oldSelection, selectedFurniture, leadPiece);
        }

        public alignFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture_A$com_eteks_sweethome3d_model_HomePieceOfFurniture(alignedFurniture: HomePieceOfFurniture[], leadPiece: HomePieceOfFurniture) {
            const maxYLeadPiece: number = FurnitureController.getMaxY(leadPiece);
            for(let index = 0; index < alignedFurniture.length; index++) {
                let piece = alignedFurniture[index];
                {
                    const maxY: number = FurnitureController.getMaxY(piece);
                    piece.setY(Math.fround(piece.getY() + maxYLeadPiece) - maxY); // defect 420 (FC:1245)
                }
            }
        }

        /**
         * 
         * @param {com.eteks.sweethome3d.model.HomePieceOfFurniture[]} alignedFurniture
         * @param {HomePieceOfFurniture} leadPiece
         * @private
         */
        public alignFurniture(alignedFurniture?: any, leadPiece?: any) {
            if (((alignedFurniture != null && alignedFurniture instanceof <any>Array && (alignedFurniture.length == 0 || alignedFurniture[0] == null ||(alignedFurniture[0] != null && alignedFurniture[0] instanceof <any>HomePieceOfFurniture))) || alignedFurniture === null) && ((leadPiece != null && leadPiece instanceof <any>HomePieceOfFurniture) || leadPiece === null)) {
                return <any>this.alignFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture_A$com_eteks_sweethome3d_model_HomePieceOfFurniture(alignedFurniture, leadPiece);
            } else if (alignedFurniture === undefined && leadPiece === undefined) {
                return <any>this.alignFurniture$();
            } else throw new Error('invalid overload');
        }
    }
    FurnitureBottomAlignmentUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.FurnitureController.FurnitureBottomAlignmentUndoableEdit";
    FurnitureBottomAlignmentUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    export class FurnitureLeftAlignmentUndoableEdit extends FurnitureController.FurnitureAlignmentUndoableEdit {
        public constructor(home: Home, preferences: any, oldSelection: Selectable[], selectedFurniture: HomePieceOfFurniture[], leadPiece: HomePieceOfFurniture) {
            super(home, preferences, oldSelection, selectedFurniture, leadPiece);
        }

        public alignFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture_A$com_eteks_sweethome3d_model_HomePieceOfFurniture(alignedFurniture: HomePieceOfFurniture[], leadPiece: HomePieceOfFurniture) {
            const minXLeadPiece: number = FurnitureController.getMinX(leadPiece);
            for(let index = 0; index < alignedFurniture.length; index++) {
                let piece = alignedFurniture[index];
                {
                    const minX: number = FurnitureController.getMinX(piece);
                    piece.setX(Math.fround(piece.getX() + minXLeadPiece) - minX); // defect 420 (FC:1272)
                }
            }
        }

        /**
         * 
         * @param {com.eteks.sweethome3d.model.HomePieceOfFurniture[]} alignedFurniture
         * @param {HomePieceOfFurniture} leadPiece
         * @private
         */
        public alignFurniture(alignedFurniture?: any, leadPiece?: any) {
            if (((alignedFurniture != null && alignedFurniture instanceof <any>Array && (alignedFurniture.length == 0 || alignedFurniture[0] == null ||(alignedFurniture[0] != null && alignedFurniture[0] instanceof <any>HomePieceOfFurniture))) || alignedFurniture === null) && ((leadPiece != null && leadPiece instanceof <any>HomePieceOfFurniture) || leadPiece === null)) {
                return <any>this.alignFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture_A$com_eteks_sweethome3d_model_HomePieceOfFurniture(alignedFurniture, leadPiece);
            } else if (alignedFurniture === undefined && leadPiece === undefined) {
                return <any>this.alignFurniture$();
            } else throw new Error('invalid overload');
        }
    }
    FurnitureLeftAlignmentUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.FurnitureController.FurnitureLeftAlignmentUndoableEdit";
    FurnitureLeftAlignmentUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    export class FurnitureRightAlignmentUndoableEdit extends FurnitureController.FurnitureAlignmentUndoableEdit {
        public constructor(home: Home, preferences: any, oldSelection: Selectable[], selectedFurniture: HomePieceOfFurniture[], leadPiece: HomePieceOfFurniture) {
            super(home, preferences, oldSelection, selectedFurniture, leadPiece);
        }

        public alignFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture_A$com_eteks_sweethome3d_model_HomePieceOfFurniture(alignedFurniture: HomePieceOfFurniture[], leadPiece: HomePieceOfFurniture) {
            const maxXLeadPiece: number = FurnitureController.getMaxX(leadPiece);
            for(let index = 0; index < alignedFurniture.length; index++) {
                let piece = alignedFurniture[index];
                {
                    const maxX: number = FurnitureController.getMaxX(piece);
                    piece.setX(Math.fround(piece.getX() + maxXLeadPiece) - maxX); // defect 420 (FC:1299)
                }
            }
        }

        /**
         * 
         * @param {com.eteks.sweethome3d.model.HomePieceOfFurniture[]} alignedFurniture
         * @param {HomePieceOfFurniture} leadPiece
         * @private
         */
        public alignFurniture(alignedFurniture?: any, leadPiece?: any) {
            if (((alignedFurniture != null && alignedFurniture instanceof <any>Array && (alignedFurniture.length == 0 || alignedFurniture[0] == null ||(alignedFurniture[0] != null && alignedFurniture[0] instanceof <any>HomePieceOfFurniture))) || alignedFurniture === null) && ((leadPiece != null && leadPiece instanceof <any>HomePieceOfFurniture) || leadPiece === null)) {
                return <any>this.alignFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture_A$com_eteks_sweethome3d_model_HomePieceOfFurniture(alignedFurniture, leadPiece);
            } else if (alignedFurniture === undefined && leadPiece === undefined) {
                return <any>this.alignFurniture$();
            } else throw new Error('invalid overload');
        }
    }
    FurnitureRightAlignmentUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.FurnitureController.FurnitureRightAlignmentUndoableEdit";
    FurnitureRightAlignmentUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    export class FurnitureFrontSideAlignmentUndoableEdit extends FurnitureController.FurnitureAlignmentUndoableEdit {
        public constructor(home: Home, preferences: any, oldSelection: Selectable[], selectedFurniture: HomePieceOfFurniture[], leadPiece: HomePieceOfFurniture) {
            super(home, preferences, oldSelection, selectedFurniture, leadPiece);
        }

        public alignFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture_A$com_eteks_sweethome3d_model_HomePieceOfFurniture(alignedFurniture: HomePieceOfFurniture[], leadPiece: HomePieceOfFurniture) {
            const points: number[][] = leadPiece.getPoints();
            const frontLine: java.awt.geom.Line2D = new java.awt.geom.Line2D.Float(points[2][0], points[2][1], points[3][0], points[3][1]);
            for(let index = 0; index < alignedFurniture.length; index++) {
                let piece = alignedFurniture[index];
                {
                    FurnitureController.alignPieceOfFurnitureAlongSides(piece, leadPiece, frontLine, true, null, 0);
                }
            }
        }

        /**
         * 
         * @param {com.eteks.sweethome3d.model.HomePieceOfFurniture[]} alignedFurniture
         * @param {HomePieceOfFurniture} leadPiece
         * @private
         */
        public alignFurniture(alignedFurniture?: any, leadPiece?: any) {
            if (((alignedFurniture != null && alignedFurniture instanceof <any>Array && (alignedFurniture.length == 0 || alignedFurniture[0] == null ||(alignedFurniture[0] != null && alignedFurniture[0] instanceof <any>HomePieceOfFurniture))) || alignedFurniture === null) && ((leadPiece != null && leadPiece instanceof <any>HomePieceOfFurniture) || leadPiece === null)) {
                return <any>this.alignFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture_A$com_eteks_sweethome3d_model_HomePieceOfFurniture(alignedFurniture, leadPiece);
            } else if (alignedFurniture === undefined && leadPiece === undefined) {
                return <any>this.alignFurniture$();
            } else throw new Error('invalid overload');
        }
    }
    FurnitureFrontSideAlignmentUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.FurnitureController.FurnitureFrontSideAlignmentUndoableEdit";
    FurnitureFrontSideAlignmentUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    export class FurnitureBackSideAlignmentUndoableEdit extends FurnitureController.FurnitureAlignmentUndoableEdit {
        public constructor(home: Home, preferences: any, oldSelection: Selectable[], selectedFurniture: HomePieceOfFurniture[], leadPiece: HomePieceOfFurniture) {
            super(home, preferences, oldSelection, selectedFurniture, leadPiece);
        }

        public alignFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture_A$com_eteks_sweethome3d_model_HomePieceOfFurniture(alignedFurniture: HomePieceOfFurniture[], leadPiece: HomePieceOfFurniture) {
            const points: number[][] = leadPiece.getPoints();
            const backLine: java.awt.geom.Line2D = new java.awt.geom.Line2D.Float(points[0][0], points[0][1], points[1][0], points[1][1]);
            for(let index = 0; index < alignedFurniture.length; index++) {
                let piece = alignedFurniture[index];
                {
                    FurnitureController.alignPieceOfFurnitureAlongSides(piece, leadPiece, backLine, false, null, 0);
                }
            }
        }

        /**
         * 
         * @param {com.eteks.sweethome3d.model.HomePieceOfFurniture[]} alignedFurniture
         * @param {HomePieceOfFurniture} leadPiece
         * @private
         */
        public alignFurniture(alignedFurniture?: any, leadPiece?: any) {
            if (((alignedFurniture != null && alignedFurniture instanceof <any>Array && (alignedFurniture.length == 0 || alignedFurniture[0] == null ||(alignedFurniture[0] != null && alignedFurniture[0] instanceof <any>HomePieceOfFurniture))) || alignedFurniture === null) && ((leadPiece != null && leadPiece instanceof <any>HomePieceOfFurniture) || leadPiece === null)) {
                return <any>this.alignFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture_A$com_eteks_sweethome3d_model_HomePieceOfFurniture(alignedFurniture, leadPiece);
            } else if (alignedFurniture === undefined && leadPiece === undefined) {
                return <any>this.alignFurniture$();
            } else throw new Error('invalid overload');
        }
    }
    FurnitureBackSideAlignmentUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.FurnitureController.FurnitureBackSideAlignmentUndoableEdit";
    FurnitureBackSideAlignmentUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    export class FurnitureLeftSideAlignmentUndoableEdit extends FurnitureController.FurnitureAlignmentUndoableEdit {
        public constructor(home: Home, preferences: any, oldSelection: Selectable[], selectedFurniture: HomePieceOfFurniture[], leadPiece: HomePieceOfFurniture) {
            super(home, preferences, oldSelection, selectedFurniture, leadPiece);
        }

        public alignFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture_A$com_eteks_sweethome3d_model_HomePieceOfFurniture(alignedFurniture: HomePieceOfFurniture[], leadPiece: HomePieceOfFurniture) {
            const points: number[][] = leadPiece.getPoints();
            const leftLine: java.awt.geom.Line2D = new java.awt.geom.Line2D.Float(points[3][0], points[3][1], points[0][0], points[0][1]);
            for(let index = 0; index < alignedFurniture.length; index++) {
                let piece = alignedFurniture[index];
                {
                    FurnitureController.alignPieceOfFurnitureAlongLeftOrRightSides(piece, leadPiece, leftLine, false);
                }
            }
        }

        /**
         * 
         * @param {com.eteks.sweethome3d.model.HomePieceOfFurniture[]} alignedFurniture
         * @param {HomePieceOfFurniture} leadPiece
         * @private
         */
        public alignFurniture(alignedFurniture?: any, leadPiece?: any) {
            if (((alignedFurniture != null && alignedFurniture instanceof <any>Array && (alignedFurniture.length == 0 || alignedFurniture[0] == null ||(alignedFurniture[0] != null && alignedFurniture[0] instanceof <any>HomePieceOfFurniture))) || alignedFurniture === null) && ((leadPiece != null && leadPiece instanceof <any>HomePieceOfFurniture) || leadPiece === null)) {
                return <any>this.alignFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture_A$com_eteks_sweethome3d_model_HomePieceOfFurniture(alignedFurniture, leadPiece);
            } else if (alignedFurniture === undefined && leadPiece === undefined) {
                return <any>this.alignFurniture$();
            } else throw new Error('invalid overload');
        }
    }
    FurnitureLeftSideAlignmentUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.FurnitureController.FurnitureLeftSideAlignmentUndoableEdit";
    FurnitureLeftSideAlignmentUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    export class FurnitureRightSideAlignmentUndoableEdit extends FurnitureController.FurnitureAlignmentUndoableEdit {
        public constructor(home: Home, preferences: any, oldSelection: Selectable[], selectedFurniture: HomePieceOfFurniture[], leadPiece: HomePieceOfFurniture) {
            super(home, preferences, oldSelection, selectedFurniture, leadPiece);
        }

        public alignFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture_A$com_eteks_sweethome3d_model_HomePieceOfFurniture(alignedFurniture: HomePieceOfFurniture[], leadPiece: HomePieceOfFurniture) {
            const points: number[][] = leadPiece.getPoints();
            const rightLine: java.awt.geom.Line2D = new java.awt.geom.Line2D.Float(points[1][0], points[1][1], points[2][0], points[2][1]);
            for(let index = 0; index < alignedFurniture.length; index++) {
                let alignedPiece = alignedFurniture[index];
                {
                    FurnitureController.alignPieceOfFurnitureAlongLeftOrRightSides(alignedPiece, leadPiece, rightLine, true);
                }
            }
        }

        /**
         * 
         * @param {com.eteks.sweethome3d.model.HomePieceOfFurniture[]} alignedFurniture
         * @param {HomePieceOfFurniture} leadPiece
         * @private
         */
        public alignFurniture(alignedFurniture?: any, leadPiece?: any) {
            if (((alignedFurniture != null && alignedFurniture instanceof <any>Array && (alignedFurniture.length == 0 || alignedFurniture[0] == null ||(alignedFurniture[0] != null && alignedFurniture[0] instanceof <any>HomePieceOfFurniture))) || alignedFurniture === null) && ((leadPiece != null && leadPiece instanceof <any>HomePieceOfFurniture) || leadPiece === null)) {
                return <any>this.alignFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture_A$com_eteks_sweethome3d_model_HomePieceOfFurniture(alignedFurniture, leadPiece);
            } else if (alignedFurniture === undefined && leadPiece === undefined) {
                return <any>this.alignFurniture$();
            } else throw new Error('invalid overload');
        }
    }
    FurnitureRightSideAlignmentUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.FurnitureController.FurnitureRightSideAlignmentUndoableEdit";
    FurnitureRightSideAlignmentUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    export class FurnitureSideBySideAlignmentUndoableEdit extends FurnitureController.FurnitureAlignmentUndoableEdit {
        public constructor(home: Home, preferences: any, oldSelection: Selectable[], selectedFurniture: HomePieceOfFurniture[], leadPiece: HomePieceOfFurniture) {
            super(home, preferences, oldSelection, selectedFurniture, leadPiece);
        }

        public alignFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture_A$com_eteks_sweethome3d_model_HomePieceOfFurniture(alignedFurniture: HomePieceOfFurniture[], leadPiece: HomePieceOfFurniture) {
            const points: number[][] = leadPiece.getPoints();
            const centerLine: java.awt.geom.Line2D = new java.awt.geom.Line2D.Float(leadPiece.getX(), leadPiece.getY(), Math.fround(points[0][0] + points[1][0]) / 2, Math.fround(points[0][1] + points[1][1]) / 2); // defect 421 (FC:1433)
            const furnitureSortedAlongBackLine: Array<HomePieceOfFurniture> = FurnitureController.sortFurniture(alignedFurniture, leadPiece, centerLine);
            const leadPieceIndex: number = furnitureSortedAlongBackLine.indexOf(leadPiece);
            const backLine: java.awt.geom.Line2D = new java.awt.geom.Line2D.Float(points[0][0], points[0][1], points[1][0], points[1][1]);
            let sideDistance: number = leadPiece.getWidthInPlan() / 2;
            for(let i: number = leadPieceIndex + 1; i < /* size */(<number>furnitureSortedAlongBackLine.length); i++) {{
                sideDistance = Math.fround(sideDistance + FurnitureController.alignPieceOfFurnitureAlongSides(/* get */furnitureSortedAlongBackLine[i], leadPiece, backLine, false, centerLine, sideDistance)); // defect 421 (FC:1440)
            };}
            sideDistance = -leadPiece.getWidthInPlan() / 2;
            for(let i: number = leadPieceIndex - 1; i >= 0; i--) {{
                sideDistance = Math.fround(sideDistance - FurnitureController.alignPieceOfFurnitureAlongSides(/* get */furnitureSortedAlongBackLine[i], leadPiece, backLine, false, centerLine, sideDistance)); // defect 421 (FC:1445)
            };}
        }

        /**
         * 
         * @param {com.eteks.sweethome3d.model.HomePieceOfFurniture[]} alignedFurniture
         * @param {HomePieceOfFurniture} leadPiece
         * @private
         */
        public alignFurniture(alignedFurniture?: any, leadPiece?: any) {
            if (((alignedFurniture != null && alignedFurniture instanceof <any>Array && (alignedFurniture.length == 0 || alignedFurniture[0] == null ||(alignedFurniture[0] != null && alignedFurniture[0] instanceof <any>HomePieceOfFurniture))) || alignedFurniture === null) && ((leadPiece != null && leadPiece instanceof <any>HomePieceOfFurniture) || leadPiece === null)) {
                return <any>this.alignFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture_A$com_eteks_sweethome3d_model_HomePieceOfFurniture(alignedFurniture, leadPiece);
            } else if (alignedFurniture === undefined && leadPiece === undefined) {
                return <any>this.alignFurniture$();
            } else throw new Error('invalid overload');
        }
    }
    FurnitureSideBySideAlignmentUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.FurnitureController.FurnitureSideBySideAlignmentUndoableEdit";
    FurnitureSideBySideAlignmentUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    export class FurnitureController$0 implements SelectionListener {
        public __parent: any;
        public selectionChanged(ev: SelectionEvent) {
            const selectedFurniture: Array<HomePieceOfFurniture> = Home.getFurnitureSubList(this.__parent.home.getSelectedItems());
            if (/* isEmpty */(selectedFurniture.length == 0)){
                this.__parent.leadSelectedPieceOfFurniture = null;
            } else if (this.__parent.leadSelectedPieceOfFurniture == null || /* size */(<number>selectedFurniture.length) === 1 || selectedFurniture.indexOf(this.__parent.leadSelectedPieceOfFurniture) === -1){
                this.__parent.leadSelectedPieceOfFurniture = /* get */selectedFurniture[0];
            }
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }
    FurnitureController$0["__interfaces"] = ["com.eteks.sweethome3d.model.SelectionListener"];



    export class FurnitureController$1 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            if (/* name */"MOVABLE" === ev.getPropertyName()){
                const piece: HomePieceOfFurniture = <HomePieceOfFurniture>ev.getSource();
                if (this.__parent.home.isBasePlanLocked() && this.__parent.isPieceOfFurniturePartOfBasePlan(piece)){
                    let selectedItems: Array<Selectable> = this.__parent.home.getSelectedItems();
                    if (/* contains */(selectedItems.indexOf(<any>(piece)) >= 0)){
                        selectedItems = <any>(selectedItems.slice(0));
                        /* remove */(a => { let index = a.indexOf(piece); if(index>=0) { a.splice(index, 1); return true; } else { return false; }})(selectedItems);
                        this.__parent.home.setSelectedItems(selectedItems);
                    }
                }
            }
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }


    export class FurnitureController$2 {
        public compare(p1: HomePieceOfFurniture, p2: HomePieceOfFurniture): number {
            return Double.compare(this.orthogonalAxis.ptLineDistSq(p2.getX(), p2.getY()) * this.orthogonalAxis.relativeCCW(p2.getX(), p2.getY()), this.orthogonalAxis.ptLineDistSq(p1.getX(), p1.getY()) * this.orthogonalAxis.relativeCCW(p1.getX(), p1.getY())); // defect 419 (FC:1465-1466)
        }

        constructor(private orthogonalAxis: any) {
        }
    }

}


