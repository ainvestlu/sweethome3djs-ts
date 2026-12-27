/*
 * Converted from Sweet Home 3D JS 7.5.2's JSViewFactory.js (createPolylineView, the drawings of its lists) on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * JSViewFactory.js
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
 * The drawings of the lists of a polyline's dialog: arrows, joins and dashes.
 * @author Renaud Pawlak
 */
namespace PolylineStyleDrawings {
    /** The arrows at both ends of a polyline. */
    export interface Arrows {
        readonly startStyle: Polyline.ArrowStyle;
        readonly endStyle: Polyline.ArrowStyle;
    }

    export const ARROW_STYLES: readonly Polyline.ArrowStyle[] = [Polyline.ArrowStyle.NONE, Polyline.ArrowStyle.DELTA, Polyline.ArrowStyle.OPEN, Polyline.ArrowStyle.DISC];
    export const JOIN_STYLES: Polyline.JoinStyle[] = [Polyline.JoinStyle.BEVEL, Polyline.JoinStyle.MITER, Polyline.JoinStyle.ROUND, Polyline.JoinStyle.CURVED];
    export const DASH_STYLES: readonly Polyline.DashStyle[] = [Polyline.DashStyle.SOLID, Polyline.DashStyle.DOT, Polyline.DashStyle.DASH, Polyline.DashStyle.DASH_DOT,
        Polyline.DashStyle.DASH_DOT_DOT, Polyline.DashStyle.CUSTOMIZED];

    /** The width the arrows are drawn in. */
    const ICON_WIDTH = 64;

    /** Makes the canvas of a drawing in <code>element</code>. */
    function canvasIn(element: HTMLElement, width: number, height: number): HTMLCanvasElement {
        element.style.border = "none";
        element.style.textAlign = "center";
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        canvas.style.maxWidth = "100%";
        canvas.style.height = "1em";
        element.appendChild(canvas);
        return canvas;
    }

    /** Returns the path through <code>points</code>. */
    function path(points: readonly (readonly [number, number])[], closed: boolean): GeneralPath {
        const drawn = new GeneralPath();
        points.forEach(([x, y], index): void => {
            if (index === 0) {
                drawn.moveTo(x, y);
            } else {
                drawn.lineTo(x, y);
            }
        });
        if (closed) {
            drawn.closePath();
        }
        return drawn;
    }

    /** Draws an arrow at the left end, or at the right one. */
    function drawArrow(graphics: Graphics2D, style: Polyline.ArrowStyle, atEnd: boolean): void {
        switch (style) {
            case Polyline.ArrowStyle.DISC:
                graphics.fill(new Ellipse2D.Float(atEnd ? ICON_WIDTH - 12 : 4, 4, 9, 9));
                break;
            case Polyline.ArrowStyle.OPEN:
                graphics.draw(path(atEnd ? [[ICON_WIDTH - 14, 4], [ICON_WIDTH - 4, 8], [ICON_WIDTH - 14, 12]] : [[15, 4], [5, 8], [15, 12]], false));
                break;
            case Polyline.ArrowStyle.DELTA:
                graphics.fill(path(atEnd ? [[ICON_WIDTH - 2, 8], [ICON_WIDTH - 14, 3], [ICON_WIDTH - 14, 13]] : [[3, 8], [15, 3], [15, 13]], true));
                break;
            default:
                break;
        }
    }

    /** Draws a line with <code>arrows</code> in <code>element</code>. */
    export function drawArrows(arrows: Arrows | null, element: HTMLElement): void {
        element.style.maxWidth = "6em";
        element.style.margin = "auto";
        const canvas = canvasIn(element, 200, 50);
        if (arrows != null) {
            const graphics = new Graphics2D(canvas);
            graphics.scale(canvas.width / ICON_WIDTH, canvas.width / ICON_WIDTH);
            graphics.setStroke(new BasicStroke(2));
            graphics.draw(new Line2D.Float(6, 8, ICON_WIDTH - 6, 8));
            drawArrow(graphics, arrows.startStyle, false);
            drawArrow(graphics, arrows.endStyle, true);
        }
    }

    /** Draws two lines joined in <code>style</code> in <code>element</code>. */
    export function drawJoin(style: Polyline.JoinStyle | null, element: HTMLElement): void {
        const canvas = canvasIn(element, 100, 40);
        if (style != null) {
            const graphics = new Graphics2D(canvas);
            graphics.setStroke(ShapeTools.getStroke(8, Polyline.CapStyle.BUTT, style, null, 0));
            graphics.draw(style === Polyline.JoinStyle.CURVED ? new Arc2D.Float(10, 20, 80, 20, 0, 180, Arc2D.OPEN) : path([[10, 10], [80, 10], [50, 35]], false));
        }
    }

    /** Draws a line of <code>dashPattern</code> in <code>element</code> (none for a null pattern). */
    export function drawDash(dashPattern: number[] | null, dashOffset: number, element: HTMLElement): void {
        element.style.maxHeight = "2em";
        element.style.minWidth = "4em";
        const canvas = canvasIn(element, 500, 100);
        if (dashPattern != null) {
            const graphics = new Graphics2D(canvas);
            graphics.setStroke(ShapeTools.getStroke(12, Polyline.CapStyle.BUTT, Polyline.JoinStyle.MITER, dashPattern, dashOffset));
            graphics.draw(new Line2D.Float(20, canvas.height / 2, canvas.width - 60, canvas.height / 2));
        }
    }
}
