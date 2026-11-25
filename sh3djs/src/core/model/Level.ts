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
 * Creates a home level.
 * @param {string} id    the ID of the level
 * @param {string} name  the name of the level
 * @param {number} elevation the elevation of the bottom of the level
 * @param {number} floorThickness the floor thickness of the level
 * @param {number} height the height of the level
 * @class
 * @extends HomeObject
 * @author Emmanuel Puybaret
 */
class Level extends HomeObject {
    /*private*/ name: string;

    /*private*/ elevation: number;

    /*private*/ floorThickness: number;

    /*private*/ height: number;

    /*private*/ backgroundImage: BackgroundImage;

    /*private*/ visible: boolean;

    /*private*/ viewable: boolean;

    /*private*/ elevationIndex: number;

    /**
     * Creates a home level with a new ID.
     * @param {string} name  the name of the level
     * @param {number} elevation the elevation of the bottom of the level
     * @param {number} floorThickness the floor thickness of the level
     * @param {number} height the height of the level
     * @java Level(java.lang.String,float,float,float)
     */
    public constructor(name: string, elevation: number, floorThickness: number, height: number);
    /**
     * Creates a home level.
     * @param {string} id    the ID of the level
     * @param {string} name  the name of the level
     * @param {number} elevation the elevation of the bottom of the level
     * @param {number} floorThickness the floor thickness of the level
     * @param {number} height the height of the level
     * @java Level(java.lang.String,java.lang.String,float,float,float)
     */
    public constructor(id: string, name: string, elevation: number, floorThickness: number, height: number);
    public constructor(idOrName: any, nameOrElevation: any, elevationOrFloorThickness: number, floorThicknessOrHeight: number, height?: number) {
        if (arguments.length === 4) {
            super(HomeObject.createId("level"));
            this.name = idOrName;
            this.elevation = nameOrElevation;
            this.floorThickness = elevationOrFloorThickness;
            this.height = floorThicknessOrHeight;
        } else {
            super(idOrName);
            this.name = nameOrElevation;
            this.elevation = elevationOrFloorThickness;
            this.floorThickness = floorThicknessOrHeight;
            this.height = height;
        }
        this.backgroundImage = null;
        this.visible = true;
        this.viewable = true;
        this.elevationIndex = -1;
    }

    /**
     * Returns the name of this level.
     * @return {string}
     */
    public getName(): string {
        return this.name;
    }

    /**
     * Sets the name of this level. Once this level
     * is updated, listeners added to this level will receive a change notification.
     * @param {string} name
     */
    public setName(name: string) {
        if (name !== this.name && (name == null || !(name === this.name))){
            const oldName: string = this.name;
            this.name = name;
            this.firePropertyChange(/* name */"NAME", oldName, name);
        }
    }

    /**
     * Returns the elevation of the bottom of this level.
     * @return {number}
     */
    public getElevation(): number {
        return this.elevation;
    }

    /**
     * Sets the elevation of this level. Once this level is updated,
     * listeners added to this level will receive a change notification.
     * @param {number} elevation
     */
    public setElevation(elevation: number) {
        if (elevation !== this.elevation){
            const oldElevation: number = this.elevation;
            this.elevation = elevation;
            this.firePropertyChange(/* name */"ELEVATION", oldElevation, elevation);
        }
    }

    /**
     * Returns the floor thickness of this level.
     * @return {number}
     */
    public getFloorThickness(): number {
        return this.floorThickness;
    }

    /**
     * Sets the floor thickness of this level. Once this level is updated,
     * listeners added to this level will receive a change notification.
     * @param {number} floorThickness
     */
    public setFloorThickness(floorThickness: number) {
        if (floorThickness !== this.floorThickness){
            const oldFloorThickness: number = this.floorThickness;
            this.floorThickness = floorThickness;
            this.firePropertyChange(/* name */"FLOOR_THICKNESS", oldFloorThickness, floorThickness);
        }
    }

    /**
     * Returns the height of this level.
     * @return {number}
     */
    public getHeight(): number {
        return this.height;
    }

    /**
     * Sets the height of this level. Once this level is updated,
     * listeners added to this level will receive a change notification.
     * @param {number} height
     */
    public setHeight(height: number) {
        if (height !== this.height){
            const oldHeight: number = this.height;
            this.height = height;
            this.firePropertyChange(/* name */"HEIGHT", oldHeight, height);
        }
    }

    /**
     * Returns the plan background image of this level.
     * @return {BackgroundImage}
     */
    public getBackgroundImage(): BackgroundImage {
        return this.backgroundImage;
    }

    /**
     * Sets the plan background image of this level and fires a <code>PropertyChangeEvent</code>.
     * @param {BackgroundImage} backgroundImage
     */
    public setBackgroundImage(backgroundImage: BackgroundImage) {
        if (backgroundImage !== this.backgroundImage){
            const oldBackgroundImage: BackgroundImage = this.backgroundImage;
            this.backgroundImage = backgroundImage;
            this.firePropertyChange(/* name */"BACKGROUND_IMAGE", oldBackgroundImage, backgroundImage);
        }
    }

    /**
     * Returns <code>true</code> if this level is visible.
     * @return {boolean}
     */
    public isVisible(): boolean {
        return this.visible;
    }

    /**
     * Sets whether this level is visible or not. Once this level is updated,
     * listeners added to this level will receive a change notification.
     * @param {boolean} visible
     */
    public setVisible(visible: boolean) {
        if (visible !== this.visible){
            this.visible = visible;
            this.firePropertyChange(/* name */"VISIBLE", !visible, visible);
        }
    }

    /**
     * Returns <code>true</code> if this level is viewable.
     * @return {boolean}
     */
    public isViewable(): boolean {
        return this.viewable;
    }

    /**
     * Sets whether this level is viewable or not. Once this level is updated,
     * listeners added to this level will receive a change notification.
     * @param {boolean} viewable
     */
    public setViewable(viewable: boolean) {
        if (viewable !== this.viewable){
            this.viewable = viewable;
            this.firePropertyChange(/* name */"VIEWABLE", !viewable, viewable);
        }
    }

    /**
     * Returns <code>true</code> if this level is viewable and visible.
     * @return {boolean}
     */
    public isViewableAndVisible(): boolean {
        return this.viewable && this.visible;
    }

    /**
     * Returns the index of this level used to order levels at the same elevation.
     * @return {number}
     */
    public getElevationIndex(): number {
        return this.elevationIndex;
    }

    /**
     * Sets the index of this level used to order levels at the same elevation.
     * @param {number} elevationIndex
     */
    public setElevationIndex(elevationIndex: number) {
        if (elevationIndex !== this.elevationIndex){
            const oldElevationIndex: number = this.elevationIndex;
            this.elevationIndex = elevationIndex;
            this.firePropertyChange(/* name */"ELEVATION_INDEX", oldElevationIndex, elevationIndex);
        }
    }

    /**
     * Returns a clone of this level.
     * @return {Level}
     */
    public clone(): Level {
        return <Level>super.clone();
    }
}
Level["__class"] = "com.eteks.sweethome3d.model.Level";
Level['__transients'] = ['propertyChangeSupport'];

