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
 * The four views of a home with what the home's pane needs of them: their element, and the methods a <code>View</code> of Sweet Home 3D does not declare.
 */
class HomeViews {
    public readonly catalog: HomeViews.Pane;
    public readonly furniture: HomeViews.Pane;
    public readonly plan: HomeViews.Plan;
    public readonly view3D: HomeComponent3D;

    public constructor(controller: HomeController) {
        // The order in which the views come to life: the furniture list last
        const view3D = controller.getHomeController3D().getView();
        const plan = controller.getPlanController().getView();
        const catalog = controller.getFurnitureCatalogController().getView();
        const furniture = controller.getFurnitureController().getView();
        if (!(view3D instanceof HomeComponent3D) || !HomeViews.isPlan(plan) || !HomeViews.isPane(catalog) || !HomeViews.isPane(furniture)) {
            throw new IllegalStateError("The pane of a home shows the four views of this page");
        }
        this.view3D = view3D;
        this.plan = plan;
        this.catalog = catalog;
        this.furniture = furniture;
    }

    private static isPane(view: object): view is HomeViews.Pane {
        return "getHTMLElement" in view;
    }

    private static isPlan(view: object): view is HomeViews.Plan {
        return "scrollPane" in view && view.scrollPane != null;
    }

    /** Draws the plan and the 3D view again at the size they have now. */
    public revalidate(): void {
        this.plan.revalidate();
        this.view3D.revalidate();
    }

    public dispose(): void {
        this.view3D.dispose();
        this.plan.dispose();
        this.furniture.dispose();
        this.catalog.dispose();
    }

    /** Whether <code>point</code>, in the window, is in <code>element</code>. */
    public static contains(element: Element, point: HomeViews.Point): boolean {
        const rect = element.getBoundingClientRect();
        return point.clientX >= rect.left && point.clientX < rect.left + rect.width && point.clientY >= rect.top && point.clientY < rect.top + rect.height;
    }
}

namespace HomeViews {
    export interface Pane extends View {
        getHTMLElement(): HTMLElement;
        dispose(): void;
    }

    export interface Plan extends Pane, PlanView {
        readonly scrollPane: HTMLElement;
        revalidate(): void;
        setCursor(cursor: PlanView.CursorType | string): void;
    }

    /** A place in the window. */
    export interface Point {
        readonly clientX: number;
        readonly clientY: number;
    }
}
