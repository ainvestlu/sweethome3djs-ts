/*
 * Converted from Sweet Home 3D JS 7.5.2's HomeComponent3D.js on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * HomeComponent3D.js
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
 * The arrows shown over the 3D view: each acts as a key as long as it is pressed.
 */
class View3DNavigationPanel {
    /** The time between two moves while an arrow is pressed. */
    private static readonly REPEAT_DELAY: number = 80; // ms
    private static readonly ARROWS: { keyName: string; coords: string }[] = [
        {keyName: "UP", coords: "28,4,33,8,33,19,22,19,22,8,29,4"},
        {keyName: "LEFT", coords: "4,28,8,23,19,23,19,34,8,34,4,29"},
        {keyName: "DOWN", coords: "28,54,33,50,33,39,22,39,22,50,29,54"},
        {keyName: "RIGHT", coords: "51,28,47,23,36,23,36,34,47,34,51,29"},
        {keyName: "PAGE_UP", coords: "28,22,33,26,33,28,22,28,22,26,29,22"},
        {keyName: "PAGE_DOWN", coords: "28,36,33,32,33,30,22,30,22,32,29,36"}
    ];

    private readonly canvas: HTMLElement;
    private readonly input: View3DInput;
    private readonly callAction: (ev: Event, keyStroke: string) => void;
    private readonly panel: HTMLElement;

    /**
     * @param input  what a press beside the arrows is given to, and each release
     * @param callAction  runs what a key does
     */
    public constructor(canvas: HTMLElement, input: View3DInput, callAction: (ev: Event, keyStroke: string) => void) {
        this.canvas = canvas;
        this.input = input;
        this.callAction = callAction;
        const image = Dom.element("img", {className: "navigation-panel-image"});
        image.src = ZIPTools.getScriptFolder() + "navigationPanel.png";
        image.useMap = "#navigationPanelMap";
        const map = Dom.element("map", {id: "navigationPanelMap"}, View3DNavigationPanel.ARROWS.map(({keyName, coords}) => this.createArrow(keyName, coords)));
        map.name = "navigationPanelMap";
        this.panel = Dom.element("div", {}, [image, map]);
        this.panel.style.position = "absolute";
        this.panel.style.zIndex = String(View3DNavigationPanel.zIndexOf(canvas) + 1);
        this.panel.style.visibility = "hidden";
        document.body.insertBefore(this.panel, document.body.firstChild);
        // Redirect mouse clicks out of the arrows to the view
        this.panel.addEventListener("mousedown", (ev) => input.mousePressed(ev));
    }

    private createArrow(keyName: string, coords: string): HTMLAreaElement {
        const area = Dom.element("area");
        area.shape = "poly";
        area.coords = coords;
        area.setAttribute("data-simulated-key", keyName);
        const pressed = (ev: MouseEvent | TouchEvent): void => this.arrowPressed(area, keyName, ev);
        if (Gestures.usesPointerEvents()) {
            // Multi touch support for IE and Edge
            area.addEventListener("pointerdown", pressed);
            // Required to avoid click simulation
            area.addEventListener("mousedown", (ev) => ev.stopPropagation());
        } else {
            area.addEventListener("touchstart", (ev) => {
                // Prevent default behavior to avoid local zooming under iOS >= 15
                ev.preventDefault();
                pressed(ev);
            });
            area.addEventListener("mousedown", pressed);
        }
        return area;
    }

    /** Does what the key does, and again until the arrow is released or left. */
    private arrowPressed(area: HTMLAreaElement, keyName: string, ev: MouseEvent | TouchEvent): void {
        const keyStroke = (ev.ctrlKey ? "control " : "") + (ev.altKey ? "alt " : "") + (ev.metaKey ? "meta " : "") + (ev.shiftKey ? "shift " : "") + "pressed " + keyName;
        const act = (): void => this.callAction(ev, keyStroke);
        const ends: ("pointerup" | "pointerleave" | "touchend" | "mouseup" | "mouseleave")[] = Gestures.usesPointerEvents()
            ? ["pointerup", "pointerleave"]
            : ["touchend", "mouseup", "mouseleave"];
        act();
        const interval = window.setInterval(act, View3DNavigationPanel.REPEAT_DELAY);
        const released = (end: MouseEvent | TouchEvent): void => {
            window.clearInterval(interval);
            for (const type of ends) {
                area.removeEventListener(type, released);
            }
            this.input.windowMouseReleased(end);
            end.stopPropagation();
        };
        for (const type of ends) {
            area.addEventListener(type, released);
        }
    }

    /** Returns the first layer given to <code>element</code> or an element around it, 0 without one. */
    private static zIndexOf(element: HTMLElement): number {
        for (let parent: HTMLElement | null = element; parent != null; parent = parent.parentElement) {
            const zIndex = parseInt(parent.style.zIndex);
            if (!isNaN(zIndex)) {
                return zIndex;
            }
        }
        return 0;
    }

    public setVisible(visible: boolean): void {
        this.panel.style.visibility = visible ? "visible" : "hidden";
    }

    /** Puts the panel in the top left corner of the view. */
    public updateLocation(): void {
        const canvasBounds = this.canvas.getBoundingClientRect();
        this.panel.style.left = (canvasBounds.left + window.pageXOffset) + "px";
        this.panel.style.top = (canvasBounds.top + window.pageYOffset) + "px";
    }

    public dispose(): void {
        document.body.removeChild(this.panel);
    }
}
