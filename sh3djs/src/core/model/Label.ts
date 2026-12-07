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
 * A free label.
 * @author Emmanuel Puybaret
 */
class Label extends HomeObject implements Selectable, Elevatable {
    public static readonly __class: string = "com.eteks.sweethome3d.model.Label";

    public static __interfaces: string[];

    /** The fields the recorders leave out of a saved home (Java's <code>transient</code>). */
    public static readonly __transients: string[] = ['propertyChangeSupport'];

    private static readonly TWICE_PI: number = 2 * Math.PI;

    private text: string | null;

    private x: number;

    private y: number;

    private style: TextStyle | null;

    private color: number | null;

    private outlineColor: number | null;

    private angle: number;

    private pitch: number | null;

    private elevation: number;

    private level: Level | null;

    /**
     * Creates a label with the given <code>text</code> and a new ID.
     * @java Label(java.lang.String,float,float)
     */
    public constructor(text: string | null, x: number, y: number);
    /**
     * Creates a label with the given <code>text</code>.
     * @throws IllegalArgumentException if <code>id</code> is null
     * @java Label(java.lang.String,java.lang.String,float,float)
     */
    public constructor(id: string | null, text: string | null, x: number, y: number);
    public constructor(idOrText: string | null, textOrX: string | number | null, xOrY: number, y?: number) {
        // super(...) in each branch (docs/AUDIT.md, form 2), so the fields set from no parameter are assigned after the chain:
        // TypeScript refuses field initializers there (TS2401)
        if (arguments.length === 3) {
            super(HomeObject.createId("label"));
            this.text = idOrText;
            this.x = Math.fround(textOrX as number); // Java's float parameters (Label.java:62, defect 327)
            this.y = Math.fround(xOrY);
        } else {
            super(idOrText);
            this.text = textOrX as string | null;
            this.x = Math.fround(xOrY);
            this.y = Math.fround(y as number);
        }
        this.style = null;
        this.color = null;
        this.outlineColor = null;
        this.angle = 0;
        this.pitch = null;
        this.elevation = 0;
        this.level = null;
    }

    /** Returns the text of this label. */
    public getText(): string | null {
        return this.text;
    }

    /** Sets the text of this label and fires a <code>TEXT</code> change when it is another one. */
    public setText(text: string | null): void {
        if (text !== this.text) {
            const oldText = this.text;
            this.text = text;
            this.firePropertyChange("TEXT", oldText, text);
        }
    }

    /** Returns the abscissa of the text of this label. */
    public getX(): number {
        return this.x;
    }

    /** Sets the abscissa of the text of this label and fires an <code>X</code> change when it is another one. */
    public setX(x: number): void {
        x = Math.fround(x); // Java's float parameter (defect 327)
        if (x !== this.x) {
            const oldX = this.x;
            this.x = x;
            this.firePropertyChange("X", oldX, x);
        }
    }

    /** Returns the ordinate of the text of this label. */
    public getY(): number {
        return this.y;
    }

    /** Sets the ordinate of the text of this label and fires a <code>Y</code> change when it is another one. */
    public setY(y: number): void {
        y = Math.fround(y); // Java's float parameter (defect 327)
        if (y !== this.y) {
            const oldY = this.y;
            this.y = y;
            this.firePropertyChange("Y", oldY, y);
        }
    }

    /** Returns the elevation of this label from the ground: its own elevation plus the elevation of its level. */
    public getGroundElevation(): number {
        // a float sum, as Java's (defect 218)
        return this.level != null ? Math.fround(this.elevation + this.level.getElevation()) : this.elevation;
    }

    /**
     * Returns the elevation of this label on its level.
     * @see #getPitch()
     */
    public getElevation(): number {
        return this.elevation;
    }

    /** Sets the elevation of this label on its level and fires an <code>ELEVATION</code> change when it is another one. */
    public setElevation(elevation: number): void {
        elevation = Math.fround(elevation); // Java's float parameter (defect 327)
        if (elevation !== this.elevation) {
            const oldElevation = this.elevation;
            this.elevation = elevation;
            this.firePropertyChange("ELEVATION", oldElevation, elevation);
        }
    }

    /** Returns the style used to display the text of this label. */
    public getStyle(): TextStyle | null {
        return this.style;
    }

    /** Sets the style used to display the text of this label and fires a <code>STYLE</code> change when it is another one. */
    public setStyle(style: TextStyle | null): void {
        if (style !== this.style) {
            const oldStyle = this.style;
            this.style = style;
            this.firePropertyChange("STYLE", oldStyle, style);
        }
    }

    /** Returns the color used to display the text of this label. */
    public getColor(): number | null {
        return this.color;
    }

    /** Sets the color used to display the text of this label and fires a <code>COLOR</code> change when it is another one. */
    public setColor(color: number | null): void {
        if (color !== this.color) {
            const oldColor = this.color;
            this.color = color;
            this.firePropertyChange("COLOR", oldColor, color);
        }
    }

    /** Returns the color used to outline the text of this label. */
    public getOutlineColor(): number | null {
        return this.outlineColor;
    }

    /** Sets the color used to outline the text of this label and fires an <code>OUTLINE_COLOR</code> change when it is another one. */
    public setOutlineColor(outlineColor: number | null): void {
        if (outlineColor !== this.outlineColor) {
            const oldOutlineColor = this.outlineColor;
            this.outlineColor = outlineColor;
            this.firePropertyChange("OUTLINE_COLOR", oldOutlineColor, outlineColor);
        }
    }

    /** Returns the angle in radians around vertical axis used to display this label. */
    public getAngle(): number {
        return this.angle;
    }

    /**
     * Sets the angle in radians around vertical axis used to display this label, brought between 0 and 2 PI, and fires an
     * <code>ANGLE</code> change when it is another one.
     */
    public setAngle(angle: number): void {
        const positiveAngle = Label.toPositiveAngle(angle);
        if (positiveAngle !== this.angle) {
            const oldAngle = this.angle;
            this.angle = positiveAngle;
            this.firePropertyChange("ANGLE", oldAngle, positiveAngle);
        }
    }

    /**
     * Returns the pitch angle in radians used to rotate this label around horizontal axis in 3D, or <code>null</code> if the
     * label shouldn't be displayed in 3D. A pitch angle equal to 0 should make this label fully visible when seen from top.
     */
    public getPitch(): number | null {
        return this.pitch;
    }

    /**
     * Sets the angle in radians used to rotate this label around horizontal axis in 3D (its horizontal transverse axis), brought
     * between 0 and 2 PI, or <code>null</code>, and fires a <code>PITCH</code> change when it is another one.
     */
    public setPitch(pitch: number | null): void {
        const positivePitch = pitch != null ? Label.toPositiveAngle(pitch) : pitch;
        if (!Float.equals(positivePitch, this.pitch)) {
            const oldPitch = this.pitch;
            this.pitch = positivePitch;
            this.firePropertyChange("PITCH", oldPitch, positivePitch);
        }
    }

    /**
     * Returns <code>angle</code> between 0 and 2 PI, <code>(float)</code> as Java casts it (LB:238 for the angle, defect 260; LB:265
     * for the pitch, defect 261), of the float the parameter holds (LB:236, :262, defect 327).
     */
    private static toPositiveAngle(angle: number): number {
        angle = Math.fround(angle);
        return Math.fround((angle % Label.TWICE_PI + Label.TWICE_PI) % Label.TWICE_PI);
    }

    /** Returns the level which this label belongs to. */
    public getLevel(): Level | null {
        return this.level;
    }

    /** Sets the level of this label and fires a <code>LEVEL</code> change when it is another one. */
    public setLevel(level: Level | null): void {
        if (level !== this.level) {
            const oldLevel = this.level;
            this.level = level;
            this.firePropertyChange("LEVEL", oldLevel, level);
        }
    }

    /**
     * Returns <code>true</code> if this label is at the given <code>level</code> or at a level with the same elevation and a
     * smaller elevation index, or if the elevation of this label is higher than <code>level</code> elevation (a float sum, defect 104).
     */
    public isAtLevel(level: Level | null): boolean {
        if (this.level === level) {
            return true;
        } else if (this.level != null && level != null) {
            const labelLevelElevation = this.level.getElevation();
            const levelElevation = level.getElevation();
            return labelLevelElevation === levelElevation && this.level.getElevationIndex() < level.getElevationIndex()
                || labelLevelElevation < levelElevation && Math.fround(labelLevelElevation + this.elevation) > levelElevation;
        } else {
            return false;
        }
    }

    /** Returns the point of this label: an array of the (x,y) coordinates of this label. */
    public getPoints(): number[][] {
        return [[this.x, this.y]];
    }

    /**
     * Returns <code>true</code> if the point of this label is contained in the horizontal rectangle which opposite corners are
     * at points (<code>x0</code>, <code>y0</code>) and (<code>x1</code>, <code>y1</code>).
     */
    public intersectsRectangle(x0: number, y0: number, x1: number, y1: number): boolean {
        // the rectangle Java stores in floats (defect 214)
        const rectangle = Path2DFloat.spanningRectangle(x0, y0, x1, y1);
        return rectangle.contains(this.x, this.y);
    }

    /**
     * Returns <code>true</code> if this text is at the point at (<code>x</code>, <code>y</code>) with a given
     * <code>margin</code>, each difference a float as Java's (defect 141).
     */
    public containsPoint(x: number, y: number, margin: number): boolean {
        x = Math.fround(x); // Java's float parameters (Label.java:341, defect 486)
        y = Math.fround(y);
        margin = Math.fround(margin);
        return Math.abs(Math.fround(x - this.x)) <= margin && Math.abs(Math.fround(y - this.y)) <= margin;
    }

    /** Moves this label of (<code>dx</code>, <code>dy</code>) units, its point the float sums Java stores (LB:348-351, defect 280). */
    public move(dx: number, dy: number): void {
        dx = Math.fround(dx); // Java's float parameters (Label.java:348, defect 327)
        dy = Math.fround(dy);
        this.setX(Math.fround(this.getX() + dx));
        this.setY(Math.fround(this.getY() + dy));
    }

    /** Returns a clone of this label, which belongs to no level. */
    public clone(): Label {
        const clone = super.clone() as Label;
        clone.level = null;
        return clone;
    }
}
Label["__interfaces"] = ["com.eteks.sweethome3d.model.Selectable", "com.eteks.sweethome3d.model.Elevatable"];
