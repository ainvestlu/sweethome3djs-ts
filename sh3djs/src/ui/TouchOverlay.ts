/*
 * Converted from Sweet Home 3D JS 7.5.2's PlanComponent.js on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * PlanComponent.js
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
 * The disc the plan and the 3D view show above a finger: the time left before a long touch counts, or what a drag of the touched handle does.
 */
class TouchOverlay {
    /** The arrow of the shift key: a long touch in selection mode acts as that key. */
    public static readonly SHIFT_KEY: string = "\u21EA";

    private readonly canvas: HTMLCanvasElement;
    private readonly tooltip: HTMLElement | null;
    private readonly content: HTMLElement;
    private readonly overlay: HTMLElement;
    private postTask: number | undefined;

    /**
     * @param canvas   the canvas the places are relative to
     * @param tooltip  the tool tip of the plan, which moves up when the disc would cover it; <code>null</code> without one
     * @param foreground  the colour of the text
     */
    public constructor(canvas: HTMLCanvasElement, tooltip: HTMLElement | null, foreground: string) {
        this.canvas = canvas;
        this.tooltip = tooltip;
        this.content = Dom.element("div", {className: "touch-overlay-timer-content"});
        this.content.style.color = foreground;
        const parts = [this.content];
        for (const className of ["touch-overlay-timer-bg", "touch-overlay-timer-hidder", "touch-overlay-timer-loader1", "touch-overlay-timer-loader2"]) {
            parts.push(Dom.element("div", {className: className}));
        }
        for (const part of parts) {
            part.style.animationDuration = PlanComponent.LONG_TOUCH_DURATION_AFTER_DELAY + "ms";
        }
        this.overlay = Dom.element("div", {className: "touch-overlay-timer"}, parts);
        this.overlay.style.position = "absolute";
        this.overlay.style.top = "0px";
        this.overlay.style.left = "0px";
        document.body.appendChild(this.overlay);
    }

    public isVisible(): boolean {
        return this.overlay.style.visibility === "visible";
    }

    /**
     * Starts the animation of a long touch at the given point of the canvas.
     * @param character  what the disc shows
     * @param postTask   called when the touch has lasted long enough
     */
    public startLongTouch(x: number, y: number, character: string, postTask?: () => void): void {
        this.show(x, y, Dom.element("span", {
            className: character === TouchOverlay.SHIFT_KEY ? "touch-overlay-timer-glyph" : "touch-overlay-timer-character"
        }, [character]), "animated", "indicator");
        if (postTask !== undefined) {
            this.postTask = window.setTimeout(postTask, PlanComponent.LONG_TOUCH_DURATION_AFTER_DELAY);
        }
    }

    /** Shows the picture of a cursor above the given point of the canvas. */
    public startIndicator(x: number, y: number, indicator: string): void {
        const picture = Dom.element("img");
        picture.src = ZIPTools.getScriptFolder() + "resources/cursors/" + indicator + "32x32.png";
        this.show(x, y, picture, "indicator", "animated");
    }

    private show(x: number, y: number, content: HTMLElement, addedClass: string, removedClass: string): void {
        this.overlay.style.visibility = "visible";
        Dom.clear(this.content);
        this.content.appendChild(content);
        const canvasBounds = this.canvas.getBoundingClientRect();
        this.overlay.style.left = (canvasBounds.left + x - this.overlay.clientWidth / 2) + "px";
        this.overlay.style.top = (canvasBounds.top + y - this.overlay.clientHeight - 40) + "px";
        if (this.tooltip != null
                && this.tooltip.style.visibility === "visible"
                && this.tooltip.getBoundingClientRect().top < canvasBounds.top + y) {
            this.tooltip.style.marginTop = -(this.tooltip.clientHeight + 70) + "px";
        }
        for (const part of this.parts()) {
            part.classList.remove(removedClass);
            part.classList.add(addedClass);
        }
    }

    /** Hides the disc and forgets the task of the long touch. */
    public stopLongTouch(): void {
        this.stopIndicator();
        if (this.postTask !== undefined) {
            window.clearTimeout(this.postTask);
            this.postTask = undefined;
        }
    }

    /** Hides the disc; a long touch under way still ends with its task. */
    public stopIndicator(): void {
        this.overlay.style.visibility = "hidden";
        for (const part of this.parts()) {
            part.classList.remove("animated");
            part.classList.remove("indicator");
        }
    }

    public dispose(): void {
        document.body.removeChild(this.overlay);
    }

    private parts(): Element[] {
        return Array.prototype.slice.call(this.overlay.children);
    }
}
