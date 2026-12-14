/*
 * Converted from Sweet Home 3D JS 7.5.2's graphics2d.js on 2026-12-14, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * graphics2d.js
 *
 * Sweet Home 3D, Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com>
 *
 * Copyright (c) 1997, 2013, Oracle and/or its affiliates. All rights reserved.
 * DO NOT ALTER OR REMOVE COPYRIGHT NOTICES OR THIS FILE HEADER.
 *
 * This code is free software; you can redistribute it and/or modify it
 * under the terms of the GNU General Public License version 2 only, as
 * published by the Free Software Foundation.  Oracle designates this
 * particular file as subject to the "Classpath" exception as provided
 * by Oracle in the LICENSE file that accompanied OpenJDK 8 source code.
 *
 * This code is distributed in the hope that it will be useful, but WITHOUT
 * ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or
 * FITNESS FOR A PARTICULAR PURPOSE.  See the GNU General Public License
 * version 2 for more details (a copy is included in the LICENSE file that
 * accompanied this code).
 *
 * You should have received a copy of the GNU General Public License
 * along with this program; if not, write to the Free Software
 * Foundation, Inc., 59 Temple Place, Suite 330, Boston, MA  02111-1307  USA
 */

// Graphics classes of OpenJDK 8 translated to Javascript

/**
 * This class is a wrapper that implements 2D drawing functions on a canvas.
 * Creates a new instance wrapping the given HTML canvas.
 * @author Renaud Pawlak
 * @author Emmanuel Puybaret
 */
class Graphics2D {
    private readonly context: CanvasRenderingContext2D;

    /**
     * The current transform, which Graphics2D stores beside the context's own because context.currentTransform isn't supported under all browsers.
     */
    private readonly currentTransform: AffineTransform = new AffineTransform(1, 0, 0, 1, 0, 0);

    private color: string;

    private background: string;

    /** The clip set by the last call to clip, which is also what the context's state saved by that call stands for; null while no clip is set. */
    private clipZone: Shape | null = null;

    public constructor(canvas: HTMLCanvasElement) {
        const context = canvas.getContext("2d");
        if (context == null) {
            throw new TypeError("The canvas has no 2D context");
        }
        this.context = context;
        this.context.imageSmoothingEnabled = true;
        this.context.setTransform(1, 0, 0, 1, 0, 0);
        const computedStyle = window.getComputedStyle(canvas);
        this.context.font = computedStyle.font;
        this.color = computedStyle.color;
        this.background = computedStyle.background;
    }

    /**
     * Clears the canvas.
     */
    public clear(): void {
        this.context.clearRect(0, 0, this.context.canvas.width, this.context.canvas.height);
    }

    /**
     * Gets the wrapped canvas context.
     */
    public getContext(): CanvasRenderingContext2D {
        return this.context;
    }

    /**
     * Draws a shape on the canvas using the current stroke.
     * @param shape the shape to be drawn
     */
    public draw(shape: Shape): void {
        this.createPathFromShape(shape);
        this.context.stroke();
    }

    /**
     * @param s the shape to create a path from
     */
    private createPathFromShape(s: Shape): void {
        this.context.beginPath();
        const it = s.getPathIterator(AffineTransform.getTranslateInstance(0, 0));
        const coords = [0, 0, 0, 0, 0, 0];
        while (!it.isDone()) {
            switch (it.currentSegment(coords)) {
                case PathIterator.SEG_MOVETO:
                    this.context.moveTo(coords[0], coords[1]);
                    break;
                case PathIterator.SEG_LINETO:
                    this.context.lineTo(coords[0], coords[1]);
                    break;
                case PathIterator.SEG_QUADTO:
                    this.context.quadraticCurveTo(coords[0], coords[1], coords[2], coords[3]);
                    break;
                case PathIterator.SEG_CUBICTO:
                    this.context.bezierCurveTo(coords[0], coords[1], coords[2], coords[3], coords[4], coords[5]);
                    break;
                case PathIterator.SEG_CLOSE:
                    this.context.closePath();
                    break;
            }
            it.next();
        }
    }

    /**
     * Fills a shape on the canvas using the current paint.
     * @param s the shape to be filled
     */
    public fill(s: Shape): void {
        this.createPathFromShape(s);
        this.context.fill();
    }

    /**
     * Draws an image on the canvas.
     * @param img the image to be drawn
     * @param x
     * @param y
     */
    public drawImage(img: CanvasImageSource, x: number, y: number): void {
        this.context.drawImage(img, x, y);
    }

    /**
     * Draws an image on the canvas.
     * @param img the image to be drawn
     * @param x
     * @param y
     * @param width
     * @param height
     */
    public drawImageWithSize(img: CanvasImageSource, x: number, y: number, width: number, height: number): void {
        this.context.drawImage(img, x, y, width, height);
    }

    /**
     * Gets the current clip.
     * @return the clip as a shape
     */
    public getClip(): Shape | null {
        return this.clipZone;
    }

    /**
     * Sets the current clip.
     * @param clip the clip as a shape
     */
    public setClip(clip: Shape | null): void {
        if (this.clipZone != null) {
            this.context.restore();
            this.clipZone = null;
        }
        if (clip != null) {
            this.clip(clip);
        }
    }

    /**
     * Adds the given clip to the current clip.
     * @param clip the added clip as a shape
     */
    public clip(clip: Shape): void {
        if (this.clipZone == null) {
            // Save current clipping zone
            this.context.save();
        }
        this.clipZone = clip;
        this.createPathFromShape(clip);
        this.context.clip();
    }

    /**
     * Sets the current clip as a rectangle region.
     * @param x
     * @param y
     * @param width
     * @param height
     */
    public clipRect(x: number, y: number, width: number, height: number): void {
        this.setClip(new Rectangle2D.Double(x, y, width, height));
    }

    /**
     * Translates the canvas transform matrix.
     * @param x
     * @param y
     */
    public translate(x: number, y: number): void {
        this.currentTransform.translate(x, y);
        this.context.translate(x, y);
    }

    /**
     * Draws a string outline with the current stroke.
     * @param str
     * @param x
     * @param y
     */
    public drawStringOutline(str: string, x: number, y: number): void {
        this.context.strokeText(str, x, y);
    }

    /**
     * Draws a string with the current paint.
     * @param str
     * @param x
     * @param y
     */
    public drawString(str: string, x: number, y: number): void {
        this.context.fillText(str, x, y);
    }

    /**
     * Fills the given rectangular region with the current paint.
     * @param x
     * @param y
     * @param width
     * @param height
     */
    public fillRect(x: number, y: number, width: number, height: number): void {
        this.context.fillRect(x, y, width, height);
    }

    /**
     * Sets the current stroke and fill style as a CSS style.
     * @param color a CSS style
     */
    public setColor(color: string): void {
        this.color = color;
        this.context.strokeStyle = color;
        this.context.fillStyle = color;
    }

    /**
     * Gets the current color.
     */
    public getColor(): string {
        return this.color;
    }

    /**
     * Sets the alpha component for all subsequent drawing and fill operations.
     * @param alpha
     */
    public setAlpha(alpha: number): void {
        this.context.globalAlpha = alpha;
    }

    /**
     * Gets the alpha component of the canvas.
     */
    public getAlpha(): number {
        return this.context.globalAlpha;
    }

    /**
     * Rotates the canvas current transform matrix.
     * @param theta the rotation angle
     * @param x the rotation origin (x)
     * @param y the rotation origin (y)
     */
    public rotate(theta: number): void;
    public rotate(theta: number, x: number, y: number): void;
    public rotate(theta: number, x?: number, y?: number): void {
        if (typeof x === "number" && typeof y === "number") {
            this.currentTransform.rotate(theta, x, y);
            this.context.translate(x, y);
            this.context.rotate(theta);
            this.context.translate(-x, -y);
        } else {
            this.currentTransform.rotate(theta);
            this.context.rotate(theta);
        }
    }

    /**
     * Scales the canvas current transform matrix.
     * @param sx the x scale factor
     * @param sy the y scale factor
     */
    public scale(sx: number, sy: number): void {
        this.currentTransform.scale(sx, sy);
        this.context.scale(sx, sy);
    }

    /**
     * Shears the canvas current transform matrix.
     * @param shx the x shear factor
     * @param shy the y shear factor
     */
    public shear(shx: number, shy: number): void {
        this.currentTransform.shear(shx, shy);
        this.context.transform(1, shy, shx, 1, 0, 0);
    }

    /**
     * Releases the resources of this graphics: none.
     */
    public dispose(): void {
    }

    /**
     * Sets the current font.
     * @param font a CSS font descriptor
     */
    public setFont(font: string): void {
        this.context.font = font;
    }

    /**
     * Gets the current font.
     * @return a CSS font descriptor
     */
    public getFont(): string {
        return this.context.font;
    }

    /**
     * Gets the fill style.
     * @return a CSS color descriptor
     */
    public getBackground(): string {
        return this.background;
    }

    /**
     * Sets (overrides) the current transform matrix.
     * @param transform the new transform matrix
     */
    public setTransform(transform: AffineTransform): void {
        this.currentTransform.setTransform(transform);
        this.context.setTransform(transform.getScaleX(), transform.getShearY(), transform.getShearX(), transform.getScaleY(), transform.getTranslateX(), transform.getTranslateY());
    }

    /**
     * Gets the current transform matrix.
     * @return the current transform matrix
     */
    public getTransform(): AffineTransform {
        return new AffineTransform(this.currentTransform);
    }

    /**
     * Applies the given transform matrix to the current transform matrix.
     * @param transform the transform matrix to be applied
     */
    public transform(transform: AffineTransform): void {
        this.currentTransform.concatenate(transform);
        this.context.transform(transform.getScaleX(), transform.getShearY(), transform.getShearX(), transform.getScaleY(), transform.getTranslateX(), transform.getTranslateY());
    }

    /**
     * Gets the current paint.
     */
    public getPaint(): string {
        return this.color;
    }

    /**
     * Sets the current paint.
     * @param paint
     */
    public setPaint(paint: string | CanvasPattern | null): void {
        if (typeof paint === "string") {
            this.setColor(paint);
        } else if (paint != null) {
            this.context.strokeStyle = paint;
            this.context.fillStyle = paint;
        }
    }

    /**
     * Sets the current stroke.
     */
    public setStroke(s: BasicStroke): void {
        this.context.lineWidth = s.getLineWidth();
        const dashArray = s.getDashArray();
        if (dashArray != null) {
            this.context.setLineDash(dashArray);
            this.context.lineDashOffset = s.getDashPhase();
        } else {
            this.context.setLineDash([]);
        }
        switch (s.getLineJoin()) {
            case BasicStroke.JOIN_BEVEL:
                this.context.lineJoin = "bevel";
                break;
            case BasicStroke.JOIN_MITER:
                this.context.lineJoin = "miter";
                break;
            case BasicStroke.JOIN_ROUND:
                this.context.lineJoin = "round";
                break;
        }
        switch (s.getEndCap()) {
            case BasicStroke.CAP_BUTT:
                this.context.lineCap = "butt";
                break;
            case BasicStroke.CAP_ROUND:
                this.context.lineCap = "round";
                break;
            case BasicStroke.CAP_SQUARE:
                this.context.lineCap = "square";
                break;
        }
        this.context.miterLimit = s.getMiterLimit();
    }

    /**
     * Creates a pattern from an image.
     * @param image
     */
    public createPattern(image: CanvasImageSource): CanvasPattern | null {
        return this.context.createPattern(image, "repeat");
    }
}
