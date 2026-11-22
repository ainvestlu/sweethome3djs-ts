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
 * Creates a label with the given <code>text</code>.
 * @param {string} id
 * @param {string} text
 * @param {number} x
 * @param {number} y
 * @class
 * @extends HomeObject
 * @author Emmanuel Puybaret
 */
class Label extends HomeObject implements Selectable, Elevatable {
    static TWICE_PI: number; public static TWICE_PI_$LI$(): number { if (Label.TWICE_PI == null) { Label.TWICE_PI = 2 * Math.PI; }  return Label.TWICE_PI; }

    /*private*/ text: string;

    /*private*/ x: number;

    /*private*/ y: number;

    /*private*/ style: TextStyle;

    /*private*/ color: number;

    /*private*/ outlineColor: number;

    /*private*/ angle: number;

    /*private*/ pitch: number;

    /*private*/ elevation: number;

    /*private*/ level: Level;

    public constructor(id?: any, text?: any, x?: any, y?: any) {
        if (((typeof id === 'string') || id === null) && ((typeof text === 'string') || text === null) && ((typeof x === 'number') || x === null) && ((typeof y === 'number') || y === null)) {
            let __args = arguments;
            super(id);
            if (this.text === undefined) { this.text = null; } 
            if (this.x === undefined) { this.x = 0; } 
            if (this.y === undefined) { this.y = 0; } 
            if (this.style === undefined) { this.style = null; } 
            if (this.color === undefined) { this.color = null; } 
            if (this.outlineColor === undefined) { this.outlineColor = null; } 
            if (this.angle === undefined) { this.angle = 0; } 
            if (this.pitch === undefined) { this.pitch = null; } 
            if (this.elevation === undefined) { this.elevation = 0; } 
            if (this.level === undefined) { this.level = null; } 
            this.text = text;
            this.x = x;
            this.y = y;
        } else if (((typeof id === 'string') || id === null) && ((typeof text === 'number') || text === null) && ((typeof x === 'number') || x === null) && y === undefined) {
            let __args = arguments;
            let text: any = __args[0];
            let x: any = __args[1];
            let y: any = __args[2];
            {
                let __args = arguments;
                let id: any = HomeObject.createId("label");
                super(id);
                if (this.text === undefined) { this.text = null; } 
                if (this.x === undefined) { this.x = 0; } 
                if (this.y === undefined) { this.y = 0; } 
                if (this.style === undefined) { this.style = null; } 
                if (this.color === undefined) { this.color = null; } 
                if (this.outlineColor === undefined) { this.outlineColor = null; } 
                if (this.angle === undefined) { this.angle = 0; } 
                if (this.pitch === undefined) { this.pitch = null; } 
                if (this.elevation === undefined) { this.elevation = 0; } 
                if (this.level === undefined) { this.level = null; } 
                this.text = text;
                this.x = x;
                this.y = y;
            }
            if (this.text === undefined) { this.text = null; } 
            if (this.x === undefined) { this.x = 0; } 
            if (this.y === undefined) { this.y = 0; } 
            if (this.style === undefined) { this.style = null; } 
            if (this.color === undefined) { this.color = null; } 
            if (this.outlineColor === undefined) { this.outlineColor = null; } 
            if (this.angle === undefined) { this.angle = 0; } 
            if (this.pitch === undefined) { this.pitch = null; } 
            if (this.elevation === undefined) { this.elevation = 0; } 
            if (this.level === undefined) { this.level = null; } 
        } else throw new Error('invalid overload');
    }

    /**
     * Returns the text of this label.
     * @return {string}
     */
    public getText(): string {
        return this.text;
    }

    /**
     * Sets the text of this label. Once this label is updated,
     * listeners added to this label will receive a change notification.
     * @param {string} text
     */
    public setText(text: string) {
        if (text !== this.text && (text == null || !(text === this.text))){
            const oldText: string = this.text;
            this.text = text;
            this.firePropertyChange(/* name */"TEXT", oldText, text);
        }
    }

    /**
     * Returns the abscissa of the text of this label.
     * @return {number}
     */
    public getX(): number {
        return this.x;
    }

    /**
     * Sets the abscissa of the text of this label. Once this label is updated,
     * listeners added to this label will receive a change notification.
     * @param {number} x
     */
    public setX(x: number) {
        if (x !== this.x){
            const oldX: number = this.x;
            this.x = x;
            this.firePropertyChange(/* name */"X", oldX, x);
        }
    }

    /**
     * Returns the ordinate of the text of this label.
     * @return {number}
     */
    public getY(): number {
        return this.y;
    }

    /**
     * Sets the ordinate of the text of this label. Once this label is updated,
     * listeners added to this label will receive a change notification.
     * @param {number} y
     */
    public setY(y: number) {
        if (y !== this.y){
            const oldY: number = this.y;
            this.y = y;
            this.firePropertyChange(/* name */"Y", oldY, y);
        }
    }

    /**
     * Returns the elevation of this label
     * from the ground according to the elevation of its level.
     * @return {number}
     */
    public getGroundElevation(): number {
        if (this.level != null){
            return this.elevation + this.level.getElevation();
        } else {
            return this.elevation;
        }
    }

    /**
     * Returns the elevation of this label on its level.
     * @see #getPitch()
     * @return {number}
     */
    public getElevation(): number {
        return this.elevation;
    }

    /**
     * Sets the elevation of this label on its level. Once this label is updated,
     * listeners added to this label will receive a change notification.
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
     * Returns the style used to display the text of this label.
     * @return {TextStyle}
     */
    public getStyle(): TextStyle {
        return this.style;
    }

    /**
     * Sets the style used to display the text of this label.
     * Once this label is updated, listeners added to this label will receive a change notification.
     * @param {TextStyle} style
     */
    public setStyle(style: TextStyle) {
        if (style !== this.style){
            const oldStyle: TextStyle = this.style;
            this.style = style;
            this.firePropertyChange(/* name */"STYLE", oldStyle, style);
        }
    }

    /**
     * Returns the color used to display the text of this label.
     * @return {number}
     */
    public getColor(): number {
        return this.color;
    }

    /**
     * Sets the color used to display the text of this label.
     * Once this label is updated, listeners added to this label will receive a change notification.
     * @param {number} color
     */
    public setColor(color: number) {
        if (color !== this.color){
            const oldColor: number = this.color;
            this.color = color;
            this.firePropertyChange(/* name */"COLOR", oldColor, color);
        }
    }

    /**
     * Returns the color used to outline the text of this label.
     * @return {number}
     */
    public getOutlineColor(): number {
        return this.outlineColor;
    }

    /**
     * Sets the color used to outline the text of this label.
     * Once this label is updated, listeners added to this label will receive a change notification.
     * @param {number} outlineColor
     */
    public setOutlineColor(outlineColor: number) {
        if (outlineColor !== this.outlineColor){
            const oldOutlineColor: number = this.outlineColor;
            this.outlineColor = outlineColor;
            this.firePropertyChange(/* name */"OUTLINE_COLOR", oldOutlineColor, outlineColor);
        }
    }

    /**
     * Returns the angle in radians around vertical axis used to display this label.
     * @return {number}
     */
    public getAngle(): number {
        return this.angle;
    }

    /**
     * Sets the angle in radians around vertical axis used to display this label. Once this label is updated,
     * listeners added to this label will receive a change notification.
     * @param {number} angle
     */
    public setAngle(angle: number) {
        angle = <number>((angle % Label.TWICE_PI_$LI$() + Label.TWICE_PI_$LI$()) % Label.TWICE_PI_$LI$());
        if (angle !== this.angle){
            const oldAngle: number = this.angle;
            this.angle = angle;
            this.firePropertyChange(/* name */"ANGLE", oldAngle, angle);
        }
    }

    /**
     * Returns the pitch angle in radians used to rotate this label around horizontal axis in 3D.
     * @return {number} an angle in radians or <code>null</code> if the label shouldn't be displayed in 3D.
     * A pitch angle equal to 0 should make this label fully visible when seen from top.
     */
    public getPitch(): number {
        return this.pitch;
    }

    /**
     * Sets the angle in radians used to rotate this label around horizontal axis in 3D. Once this label is updated,
     * listeners added to this label will receive a change notification.
     * Pitch axis is horizontal transverse axis.
     * @param {number} pitch
     */
    public setPitch(pitch: number) {
        if (pitch != null){
            pitch = <number>((pitch % Label.TWICE_PI_$LI$() + Label.TWICE_PI_$LI$()) % Label.TWICE_PI_$LI$());
        }
        if (pitch !== this.pitch && (pitch == null || !(pitch === this.pitch))){
            const oldPitch: number = this.pitch;
            this.pitch = pitch;
            this.firePropertyChange(/* name */"PITCH", oldPitch, pitch);
        }
    }

    /**
     * Returns the level which this label belongs to.
     * @return {Level}
     */
    public getLevel(): Level {
        return this.level;
    }

    /**
     * Sets the level of this label. Once this label is updated,
     * listeners added to this label will receive a change notification.
     * @param {Level} level
     */
    public setLevel(level: Level) {
        if (level !== this.level){
            const oldLevel: Level = this.level;
            this.level = level;
            this.firePropertyChange(/* name */"LEVEL", oldLevel, level);
        }
    }

    /**
     * Returns <code>true</code> if this label is at the given <code>level</code>
     * or at a level with the same elevation and a smaller elevation index
     * or if the elevation of this label is higher than <code>level</code> elevation.
     * @param {Level} level
     * @return {boolean}
     */
    public isAtLevel(level: Level): boolean {
        if (this.level === level){
            return true;
        } else if (this.level != null && level != null){
            const labelLevelElevation: number = this.level.getElevation();
            const levelElevation: number = level.getElevation();
            return labelLevelElevation === levelElevation && this.level.getElevationIndex() < level.getElevationIndex() || labelLevelElevation < levelElevation && labelLevelElevation + this.elevation > levelElevation;
        } else {
            return false;
        }
    }

    /**
     * Returns the point of this label.
     * @return {float[][]} an array of the (x,y) coordinates of this label.
     */
    public getPoints(): number[][] {
        return [[this.x, this.y]];
    }

    /**
     * Returns <code>true</code> if the point of this label is contained
     * in the horizontal rectangle which opposite corners are at points
     * (<code>x0</code>, <code>y0</code>) and (<code>x1</code>, <code>y1</code>).
     * @param {number} x0
     * @param {number} y0
     * @param {number} x1
     * @param {number} y1
     * @return {boolean}
     */
    public intersectsRectangle(x0: number, y0: number, x1: number, y1: number): boolean {
        const rectangle: java.awt.geom.Rectangle2D = new java.awt.geom.Rectangle2D.Float(x0, y0, 0, 0);
        rectangle.add(x1, y1);
        return rectangle.contains(this.x, this.y);
    }

    /**
     * Returns <code>true</code> if this text is at the point at (<code>x</code>, <code>y</code>)
     * with a given <code>margin</code>.
     * @param {number} x
     * @param {number} y
     * @param {number} margin
     * @return {boolean}
     */
    public containsPoint(x: number, y: number, margin: number): boolean {
        return Math.abs(x - this.x) <= margin && Math.abs(y - this.y) <= margin;
    }

    /**
     * Moves this label of (<code>dx</code>, <code>dy</code>) units.
     * @param {number} dx
     * @param {number} dy
     */
    public move(dx: number, dy: number) {
        this.setX(this.getX() + dx);
        this.setY(this.getY() + dy);
    }

    /**
     * Returns a clone of this label.
     * @return {Label}
     */
    public clone(): Label {
        const clone: Label = <Label>/* clone *//* clone */((o: any) => { if (super.clone != undefined) { return super.clone(); } else { let clone = Object.create(o); for(let p in o) { if (o.hasOwnProperty(p)) clone[p] = o[p]; } return clone; } })(this);
        clone.level = null;
        return clone;
    }
}
Label["__class"] = "com.eteks.sweethome3d.model.Label";
Label["__interfaces"] = ["com.eteks.sweethome3d.model.Selectable","com.eteks.sweethome3d.model.Elevatable"];

Label['__transients'] = ['propertyChangeSupport'];

