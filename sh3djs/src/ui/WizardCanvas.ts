/*
 * Converted from Sweet Home 3D JS 7.5.2's JSViewFactory.js (createBackgroundImageWizardStepsView) on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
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
 * The image of a step of the background image wizard with what is drawn on it, larger or smaller with two buttons, and the pointer on it.
 * @author Louis Grignon
 */
class WizardCanvas {
    private static readonly MINIMUM_WIDTH = 25;
    private static readonly MAXIMUM_WIDTH = 6400;
    private static readonly PREFERRED_WIDTH = 400;

    private readonly canvas: HTMLCanvasElement;
    private readonly draw: WizardCanvas.Drawing;
    private image: HTMLImageElement | null = null;

    /**
     * @param step the query of the panel of the step
     * @param draw draws over the image; its scale is the one of the image
     */
    public constructor(component: JSComponent, form: FormControls, step: string, draw: WizardCanvas.Drawing) {
        this.canvas = form.canvas(step + " [preview] canvas");
        this.draw = draw;
        for (const [query, key, factor] of [["[previewZoomIn]", "ZOOM_IN", 2], ["[previewZoomOut]", "ZOOM_OUT", 0.5]] as const) {
            const button = form.find(step + " " + query);
            const name = component.getLocalizedLabelText("HomePane", key + ".Name");
            button.title = name;
            button.setAttribute("aria-label", name);
            const action = new ResourceAction(component.getUserPreferences(), "BackgroundImageWizardStepsPanel", key, true);
            button.style.backgroundImage = "url('" + action.getURL(AbstractAction.SMALL_ICON) + "')";
            component.registerEventListener(button, "click", (): void => this.zoom(factor));
        }
    }

    /** Calls <code>pointer</code> as the mouse or a finger is pressed, moved and released on the image. */
    public listen(component: JSComponent, pointer: WizardCanvas.Pointer): void {
        // a finger draws instead of moving the page
        this.canvas.style.touchAction = "none";
        for (const type of ["mousedown", "touchstart"]) {
            component.registerEventListener(this.canvas, type, (ev): void => this.locate(ev, pointer.pressed));
        }
        for (const type of ["mousemove", "touchmove"]) {
            component.registerEventListener(this.canvas, type, (ev): void => this.locate(ev, pointer.moved));
        }
        component.registerEventListener(this.canvas, "mouseup", pointer.released);
        component.registerEventListener(this.canvas, "touchend", pointer.released);
    }

    public setCursor(cursor: string): void {
        this.canvas.style.cursor = cursor;
    }

    public setImage(image: HTMLImageElement): void {
        this.image = image;
        if (image.width > WizardCanvas.PREFERRED_WIDTH) {
            this.canvas.width = WizardCanvas.PREFERRED_WIDTH;
        }
        this.repaint();
    }

    public repaint(): void {
        const image = this.image;
        if (image == null) {
            return;
        }
        const canvas = this.canvas;
        canvas.height = image.height / image.width * canvas.width;
        const graphics = new Graphics2D(canvas);
        graphics.drawImageWithSize(image, 0, 0, canvas.width, canvas.height);
        graphics.setColor("blue");
        const transform = graphics.getTransform();
        this.draw(graphics, canvas.width / image.width);
        graphics.setTransform(transform);
    }

    private zoom(factor: number): void {
        const width = this.canvas.width * factor;
        if (width >= WizardCanvas.MINIMUM_WIDTH && width <= WizardCanvas.MAXIMUM_WIDTH) {
            this.canvas.width = width;
            this.repaint();
        }
    }

    private locate(ev: Event, listener: (at: WizardCanvas.Position) => void): void {
        ev.stopImmediatePropagation();
        const image = this.image;
        const point = WizardCanvas.pointOf(ev);
        if (image != null && point != null) {
            const area = this.canvas.getBoundingClientRect();
            listener({ x: point.clientX - area.left, y: point.clientY - area.top, scale: this.canvas.width / image.width, straight: ev instanceof MouseEvent && ev.shiftKey });
        }
    }

    private static pointOf(ev: Event): { readonly clientX: number; readonly clientY: number } | null {
        if (ev instanceof MouseEvent) {
            return ev;
        }
        const touches = (ev as TouchEvent).touches;
        return touches.length > 0 ? touches[0] : null;
    }
}

namespace WizardCanvas {
    export type Drawing = (graphics: Graphics2D, scale: number) => void;

    /** Where the pointer is on the canvas, the scale of the image there and whether a straight line is asked for. */
    export interface Position {
        readonly x: number;
        readonly y: number;
        readonly scale: number;
        readonly straight: boolean;
    }

    export interface Pointer {
        readonly pressed: (at: Position) => void;
        readonly moved: (at: Position) => void;
        readonly released: () => void;
    }
}
