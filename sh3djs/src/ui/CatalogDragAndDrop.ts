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
 * The drag of a piece of the furniture catalogue to the plan or to the 3D view, with the mouse or with a finger.
 */
class CatalogDragAndDrop {
    private readonly home: Home;
    private readonly preferences: UserPreferences;
    private readonly controller: HomeController;
    private readonly views: HomeViews;
    private readonly pieceWalls: PieceWalls;
    private enabled: boolean = false;
    private drag: CatalogDragAndDrop.Drag | null = null;
    /** Set when the menu of the catalogue is asked for: nothing is dragged until the button is released. */
    private menuShown: boolean = false;

    public constructor(home: Home, preferences: UserPreferences, controller: HomeController, views: HomeViews) {
        this.home = home;
        this.preferences = preferences;
        this.controller = controller;
        this.views = views;
        this.pieceWalls = new PieceWalls(home, preferences, controller);
    }

    public setEnabled(enabled: boolean): void {
        if (enabled === this.enabled) {
            return;
        }
        this.enabled = enabled;
        const catalog = this.views.catalog.getHTMLElement();
        const listen = (target: EventTarget, type: string, listener: (ev: Event) => void): void => {
            if (enabled) {
                target.addEventListener(type, listener);
            } else {
                target.removeEventListener(type, listener);
            }
        };
        if (Gestures.usesPointerEvents()) {
            // The legacy Edge: its fingers do not drag from the catalogue
            listen(catalog, "pointerdown", this.pressed);
            listen(window, "pointermove", this.dragged);
            listen(window, "pointerup", this.released);
        } else {
            listen(catalog, "touchstart", this.pressed);
            listen(window, "touchmove", this.dragged);
            listen(window, "touchend", this.released);
            listen(catalog, "mousedown", this.pressed);
            listen(window, "mousemove", this.dragged);
            listen(window, "mouseup", this.released);
        }
        listen(catalog, "contextmenu", this.menuDisplayed);
    }

    /** Gives up the drag, until the button is released, and answers whether there was one. */
    public escape(): boolean {
        const drag = this.drag;
        if (drag == null) {
            return false;
        }
        if (!drag.escaped) {
            this.leavePlan(drag);
            this.removeImage(drag);
            drag.escaped = true;
        }
        return true;
    }

    /** Returns where <code>ev</code> happened, for the button or for a finger that can drag; null for another event. */
    private static read(ev: Event): CatalogDragAndDrop.Pointer | null {
        if ("targetTouches" in ev) {
            const touch = ev as TouchEvent;
            return { point: touch.targetTouches.length > 0 ? touch.targetTouches[0] : touch.changedTouches[0], pressed: true, main: true };
        }
        if (!(ev instanceof MouseEvent) || "pointerType" in ev && ev.pointerType !== "mouse") {
            return null;
        }
        return { point: ev, pressed: (ev.buttons & 1) === 1, main: ev.button === 0 };
    }

    private readonly menuDisplayed = (): void => {
        this.menuShown = true;
    };

    private readonly pressed = (ev: Event): void => {
        const pointer = CatalogDragAndDrop.read(ev);
        if (this.menuShown || pointer == null || !pointer.main || !(ev.target instanceof Element) || !ev.target.classList.contains("selected")) {
            return;
        }
        ev.preventDefault();
        ev.stopPropagation();
        const pieces = this.controller.getFurnitureCatalogController().getSelectedFurniture();
        if (pieces.length > 0) {
            this.drag = { piece: pieces[0], image: null, inPlan: false, escaped: false };
        }
    };

    private readonly dragged = (ev: Event): void => {
        const drag = this.drag;
        const pointer = CatalogDragAndDrop.read(ev);
        if (this.menuShown || drag == null || pointer == null || !pointer.pressed) {
            return;
        }
        ev.preventDefault();
        ev.stopPropagation();
        if (drag.escaped) {
            return;
        }
        this.showImage(drag, pointer.point);
        if (this.isLevelViewable()) {
            this.moveInPlan(drag, pointer.point);
        }
    };

    private readonly released = (ev: Event): void => {
        const pointer = CatalogDragAndDrop.read(ev);
        if (pointer == null) {
            return;
        }
        const drag = this.drag;
        if (drag != null) {
            this.removeImage(drag);
            if (!this.menuShown && pointer.main) {
                ev.preventDefault();
                if (!drag.escaped && this.isLevelViewable()) {
                    this.drop(drag, pointer.point);
                }
            }
        }
        this.drag = null;
        this.menuShown = false;
    };

    private isLevelViewable(): boolean {
        const level = this.home.getSelectedLevel();
        return level == null || level.isViewable();
    }

    private createPiece(drag: CatalogDragAndDrop.Drag): HomePieceOfFurniture {
        return this.controller.getFurnitureController().createHomePieceOfFurniture(drag.piece);
    }

    /** The icon of the piece follows the pointer. */
    private showImage(drag: CatalogDragAndDrop.Drag, point: HomeViews.Point): void {
        if (drag.image == null) {
            const icon = this.views.catalog.getHTMLElement().querySelector<HTMLImageElement>(".furniture.selected .furniture-icon");
            if (icon == null) {
                return;
            }
            const style = window.getComputedStyle(icon);
            drag.image = Dom.element("img");
            drag.image.src = icon.src;
            drag.image.style.width = style.width;
            drag.image.style.height = style.height;
            drag.image.style.position = "absolute";
            drag.image.style.opacity = "0.6";
            drag.image.style.zIndex = "105";
            document.body.appendChild(drag.image);
        }
        drag.image.style.left = point.clientX + "px";
        drag.image.style.top = point.clientY + "px";
    }

    private removeImage(drag: CatalogDragAndDrop.Drag): void {
        if (drag.image != null) {
            document.body.removeChild(drag.image);
            drag.image = null;
        }
    }

    private getPointInPlan(point: HomeViews.Point): [number, number] | null {
        const plan = this.views.plan;
        const element = plan.getHTMLElement();
        if (!HomeViews.contains(element, point)) {
            return null;
        }
        const rect = element.getBoundingClientRect();
        return [plan.convertXPixelToModel(point.clientX - rect.left), plan.convertYPixelToModel(point.clientY - rect.top)];
    }

    /** The plan shows the piece while the pointer is over it. */
    private moveInPlan(drag: CatalogDragAndDrop.Drag, point: HomeViews.Point): void {
        const planController = this.controller.getPlanController();
        const place = this.getPointInPlan(point);
        if (place == null) {
            this.leavePlan(drag);
        } else if (drag.inPlan) {
            planController.moveMouse(place[0], place[1]);
        } else {
            drag.inPlan = true;
            this.views.plan.setCursor("copy");
            planController.startDraggedItems([this.createPiece(drag)], place[0], place[1]);
        }
    }

    private leavePlan(drag: CatalogDragAndDrop.Drag): void {
        if (drag.inPlan) {
            drag.inPlan = false;
            this.controller.getPlanController().stopDraggedItems();
            this.views.plan.setCursor("default");
        }
    }

    private drop(drag: CatalogDragAndDrop.Drag, point: HomeViews.Point): void {
        const { plan, view3D } = this.views;
        const place = this.getPointInPlan(point);
        if (place != null) {
            this.controller.getPlanController().stopDraggedItems();
            this.pieceWalls.place([drag.piece], (): void => this.controller.drop([this.createPiece(drag)], plan, place[0], place[1]));
            plan.setCursor("default");
        } else if (this.preferences.isEditingIn3DViewEnabled() && HomeViews.contains(view3D.getHTMLElement(), point)) {
            const rect = view3D.getHTMLElement().getBoundingClientRect();
            const piece = this.createPiece(drag);
            const location = new View3DDropLocation(this.home, view3D, piece, point.clientX - rect.left, point.clientY - rect.top);
            this.pieceWalls.place([drag.piece], (): void => this.controller.drop([piece], view3D, location.level, location.x, location.y, location.elevation));
        }
    }
}

namespace CatalogDragAndDrop {
    export interface Drag {
        readonly piece: CatalogPieceOfFurniture;
        /** The icon that follows the pointer, from the first move on. */
        image: HTMLImageElement | null;
        /** Whether the plan shows the piece. */
        inPlan: boolean;
        escaped: boolean;
    }

    export interface Pointer {
        readonly point: HomeViews.Point;
        /** Whether the main button, or a finger, is down. */
        readonly pressed: boolean;
        /** Whether the event is of the main button, or of a finger. */
        readonly main: boolean;
    }
}
