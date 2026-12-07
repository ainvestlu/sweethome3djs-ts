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
 * A level in a home.
 * @author Emmanuel Puybaret
 */
class Level extends HomeObject {
    public static readonly __class: string = "com.eteks.sweethome3d.model.Level";

    /** The fields the recorders leave out of a saved home (Java's <code>transient</code>). */
    public static readonly __transients: string[] = ["propertyChangeSupport"];

    private name: string | null;

    private elevation: number;

    private floorThickness: number;

    private height: number;

    private backgroundImage: BackgroundImage | null;

    private visible: boolean;

    private viewable: boolean;

    private elevationIndex: number;

    /**
     * Creates a home level with a new ID.
     * @param name the name of the level
     * @param elevation the elevation of the bottom of the level
     * @param floorThickness the floor thickness of the level
     * @param height the height of the level
     * @java Level(java.lang.String,float,float,float)
     */
    public constructor(name: string | null, elevation: number, floorThickness: number, height: number);
    /**
     * Creates a home level, visible and viewable, with no elevation index (-1).
     * @param id the ID of the level
     * @param name the name of the level
     * @param elevation the elevation of the bottom of the level
     * @param floorThickness the floor thickness of the level
     * @param height the height of the level
     * @throws IllegalArgumentException if <code>id</code> is null
     * @java Level(java.lang.String,java.lang.String,float,float,float)
     */
    public constructor(id: string | null, name: string | null, elevation: number, floorThickness: number, height: number);
    public constructor(idOrName: string | null, nameOrElevation: string | number | null, elevationOrFloorThickness: number,
                       floorThicknessOrHeight: number, height?: number) {
        // super(...) in each branch (docs/AUDIT.md, form 2), so the fields set from no parameter are assigned after the chain:
        // TypeScript refuses field initializers there (TS2401)
        if (arguments.length === 4) {
            super(HomeObject.createId("level"));
            this.name = idOrName;
            this.elevation = Math.fround(nameOrElevation as number);
            this.floorThickness = Math.fround(elevationOrFloorThickness);
            this.height = Math.fround(floorThicknessOrHeight);
        } else {
            super(idOrName);
            this.name = nameOrElevation as string | null;
            this.elevation = Math.fround(elevationOrFloorThickness);
            this.floorThickness = Math.fround(floorThicknessOrHeight);
            this.height = Math.fround(height as number);
        }
        this.backgroundImage = null;
        this.visible = true;
        this.viewable = true;
        this.elevationIndex = -1;
    }

    /** Returns the name of this level. */
    public getName(): string | null {
        return this.name;
    }

    /** Sets the name of this level and fires a <code>NAME</code> change when it is another one. */
    public setName(name: string | null): void {
        if (name !== this.name) {
            const oldName = this.name;
            this.name = name;
            this.firePropertyChange("NAME", oldName, name);
        }
    }

    /** Returns the elevation of the bottom of this level. */
    public getElevation(): number {
        return this.elevation;
    }

    /** Sets the elevation of this level and fires an <code>ELEVATION</code> change when it is another one. */
    public setElevation(elevation: number): void {
        elevation = Math.fround(elevation);
        if (elevation !== this.elevation) {
            const oldElevation = this.elevation;
            this.elevation = elevation;
            this.firePropertyChange("ELEVATION", oldElevation, elevation);
        }
    }

    /** Returns the floor thickness of this level. */
    public getFloorThickness(): number {
        return this.floorThickness;
    }

    /** Sets the floor thickness of this level and fires a <code>FLOOR_THICKNESS</code> change when it is another one. */
    public setFloorThickness(floorThickness: number): void {
        floorThickness = Math.fround(floorThickness);
        if (floorThickness !== this.floorThickness) {
            const oldFloorThickness = this.floorThickness;
            this.floorThickness = floorThickness;
            this.firePropertyChange("FLOOR_THICKNESS", oldFloorThickness, floorThickness);
        }
    }

    /** Returns the height of this level. */
    public getHeight(): number {
        return this.height;
    }

    /** Sets the height of this level and fires a <code>HEIGHT</code> change when it is another one. */
    public setHeight(height: number): void {
        height = Math.fround(height);
        if (height !== this.height) {
            const oldHeight = this.height;
            this.height = height;
            this.firePropertyChange("HEIGHT", oldHeight, height);
        }
    }

    /** Returns the plan background image of this level. */
    public getBackgroundImage(): BackgroundImage | null {
        return this.backgroundImage;
    }

    /** Sets the plan background image of this level and fires a <code>BACKGROUND_IMAGE</code> change when it is another one. */
    public setBackgroundImage(backgroundImage: BackgroundImage | null): void {
        if (backgroundImage !== this.backgroundImage) {
            const oldBackgroundImage = this.backgroundImage;
            this.backgroundImage = backgroundImage;
            this.firePropertyChange("BACKGROUND_IMAGE", oldBackgroundImage, backgroundImage);
        }
    }

    /** Returns <code>true</code> if this level is visible. */
    public isVisible(): boolean {
        return this.visible;
    }

    /** Sets whether this level is visible or not and fires a <code>VISIBLE</code> change when it changes. */
    public setVisible(visible: boolean): void {
        if (visible !== this.visible) {
            this.visible = visible;
            this.firePropertyChange("VISIBLE", !visible, visible);
        }
    }

    /** Returns <code>true</code> if this level is viewable. */
    public isViewable(): boolean {
        return this.viewable;
    }

    /** Sets whether this level is viewable or not and fires a <code>VIEWABLE</code> change when it changes. */
    public setViewable(viewable: boolean): void {
        if (viewable !== this.viewable) {
            this.viewable = viewable;
            this.firePropertyChange("VIEWABLE", !viewable, viewable);
        }
    }

    /** Returns <code>true</code> if this level is viewable and visible. */
    public isViewableAndVisible(): boolean {
        return this.viewable && this.visible;
    }

    /** Returns the index of this level used to order levels at the same elevation. */
    public getElevationIndex(): number {
        return this.elevationIndex;
    }

    /**
     * Sets the index of this level used to order levels at the same elevation and fires an <code>ELEVATION_INDEX</code> change
     * when it is another one.
     */
    public setElevationIndex(elevationIndex: number): void {
        if (elevationIndex !== this.elevationIndex) {
            const oldElevationIndex = this.elevationIndex;
            this.elevationIndex = elevationIndex;
            this.firePropertyChange("ELEVATION_INDEX", oldElevationIndex, elevationIndex);
        }
    }

    /** Returns a clone of this level. */
    public clone(): Level {
        return super.clone() as Level;
    }
}
