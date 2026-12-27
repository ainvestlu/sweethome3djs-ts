/*
 * Converted from Sweet Home 3D JS 7.5.2's HomePane.js on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * HomePane.js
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
 * A bar between two groups of panes that the user drags, vertical or horizontal as the style sheet gives it. Its place is kept in a property of the home.
 */
class HomeSplitter {
    private readonly home: Home;
    private readonly controller: HomeController;
    private readonly parts: HomeSplitter.Parts;
    private horizontal: boolean = false;
    /** The start of the pane that holds the groups, and of the first group in it. */
    private origin: number = 0;
    private firstOffset: number = 0;
    private container: HTMLElement | null = null;
    private position: number = 0;

    public constructor(home: Home, controller: HomeController, parts: HomeSplitter.Parts) {
        this.home = home;
        this.controller = controller;
        this.parts = parts;
        parts.element.addEventListener("mousedown", this.pressed, true);
        parts.element.addEventListener("touchstart", this.pressed, true);
        // Ensure splitter doesn't disappear after a window resize
        window.addEventListener("resize", this.windowResized);
    }

    public dispose(): void {
        this.parts.element.removeEventListener("mousedown", this.pressed, true);
        this.parts.element.removeEventListener("touchstart", this.pressed, true);
        window.removeEventListener("resize", this.windowResized);
    }

    public isDisplayed(): boolean {
        return this.parts.element.clientWidth > 0;
    }

    public getElement(): HTMLElement {
        return this.parts.element;
    }

    /** Gives the splitter and its groups the place the style sheet says, then the one the home remembers. */
    public update(): void {
        const element = this.parts.element;
        const [first, second] = this.parts.getGroups();
        element.style.display = "";
        element.style.top = "";
        element.style.left = "";
        for (const group of [first, second]) {
            group.style.left = "";
            group.style.top = "";
            group.style.width = "";
            group.style.height = "";
        }
        const displayed = this.isDisplayed();
        element.style.display = displayed ? "block" : "none";

        this.horizontal = element.clientWidth > element.clientHeight;
        element.classList.remove(this.horizontal ? "vertical" : "horizontal");
        element.classList.add(this.horizontal ? "horizontal" : "vertical");

        const parent = first.offsetParent;
        this.container = parent instanceof HTMLElement ? parent : null;
        this.origin = this.container == null ? 0 : this.startOf(this.container);
        this.firstOffset = this.container === document.body ? this.startOf(first) - this.origin : 0;

        const position = this.home.getNumericProperty(this.parts.propertyName);
        if (position != null) {
            if (displayed) {
                this.setPosition(position);
            }
            this.parts.moved();
        }
    }

    private startOf(element: HTMLElement): number {
        return this.horizontal ? element.offsetTop : element.offsetLeft;
    }

    private sizeOf(element: HTMLElement): number {
        return this.horizontal ? element.clientHeight : element.clientWidth;
    }

    /** The farthest place that keeps the splitter, and what must stay after it, inside the pane. */
    private getLimit(): number {
        const available = this.container == null ? 0 : this.sizeOf(this.container);
        return Math.max(this.firstOffset, available - this.sizeOf(this.parts.element) - this.parts.getReserved());
    }

    private setPosition(wanted: number): void {
        const position = Math.min(Math.max(wanted, this.firstOffset), this.getLimit());
        const [first, second] = this.parts.getGroups();
        const start = this.horizontal ? "top" : "left";
        const size = this.horizontal ? "height" : "width";
        const end = position + this.sizeOf(this.parts.element);
        first.style[size] = (position - this.firstOffset) + "px";
        this.parts.element.style[start] = position + "px";
        second.style[start] = end + "px";
        second.style[size] = "calc(100% - " + end + "px)";
    }

    private readPosition(ev: MouseEvent | TouchEvent): void {
        const point = "touches" in ev && ev.touches.length > 0 ? ev.touches[0] : ev;
        if ("clientX" in point) {
            this.position = (this.horizontal ? point.clientY : point.clientX) - this.origin;
        }
    }

    private readonly pressed = (ev: MouseEvent | TouchEvent): void => {
        ev.preventDefault();
        ev.stopImmediatePropagation();
        this.readPosition(ev);
        this.parts.element.classList.add("moving");
        window.addEventListener("mousemove", this.dragged, true);
        window.addEventListener("touchmove", this.dragged, true);
        window.addEventListener("mouseup", this.released, true);
        window.addEventListener("touchend", this.released, true);
    };

    private readonly dragged = (ev: MouseEvent | TouchEvent): void => {
        ev.stopImmediatePropagation();
        this.readPosition(ev);
        this.setPosition(this.position);
        this.parts.moved();
    };

    private readonly released = (ev: Event): void => {
        ev.stopImmediatePropagation();
        this.parts.element.classList.remove("moving");
        window.removeEventListener("mousemove", this.dragged, true);
        window.removeEventListener("touchmove", this.dragged, true);
        window.removeEventListener("mouseup", this.released, true);
        window.removeEventListener("touchend", this.released, true);
        this.controller.setHomeProperty(this.parts.propertyName, this.position.toString());
        this.parts.moved();
    };

    private readonly windowResized = (): void => {
        const style = window.getComputedStyle(this.parts.element);
        // "auto" for a splitter that was never moved: not a number, and not beyond the limit
        if (parseFloat(this.horizontal ? style.top : style.left) > this.getLimit()) {
            this.setPosition(this.getLimit());
        }
    };
}

namespace HomeSplitter {
    export interface Parts {
        readonly element: HTMLElement;
        readonly propertyName: string;
        /** The two groups, the one before the splitter first. */
        getGroups(): [HTMLElement, HTMLElement];
        /** The width to keep free after the splitter. */
        getReserved(): number;
        /** Told each time the splitter has moved. */
        moved(): void;
    }
}
