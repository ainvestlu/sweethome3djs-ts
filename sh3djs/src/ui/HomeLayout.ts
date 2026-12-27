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
 * The places of the four panes of a home: three splitters, and the edge of the left column, which the style sheet needs in the Modern menu mode.
 */
class HomeLayout {
    private readonly container: HTMLElement;
    private readonly views: HomeViews;
    private readonly toolBar: HTMLElement;
    private readonly columnSplitter: HomeSplitter;
    private readonly planSplitter: HomeSplitter;
    private readonly catalogSplitter: HomeSplitter;
    /** Whether the 3D view comes before the plan. */
    private view3DFirst: boolean = false;

    public constructor(home: Home, controller: HomeController, container: HTMLElement, views: HomeViews, toolBar: HTMLElement, menuBar: HomeMenuBar) {
        this.container = container;
        this.views = views;
        this.toolBar = toolBar;
        const visual = "com.eteks.sweethome3d.SweetHome3D.";
        const column = Dom.byId("catalog-furniture-pane");
        const right = Dom.byId("plan-3D-view-pane");
        this.columnSplitter = new HomeSplitter(home, controller, {
            element: Dom.byId("furniture-plan-splitter"),
            propertyName: visual + "MainPaneDividerLocation",
            getGroups: (): [HTMLElement, HTMLElement] => [column, right],
            // In the Modern menu mode the menu bar starts at this splitter's right side: the six buttons must stay inside the window
            getReserved: (): number => menuBar.getMinWidth(),
            moved: (): void => {
                if (this.updateColumnEdge()) {
                    this.planSplitter.update();
                }
                views.revalidate();
            }
        });
        this.planSplitter = new HomeSplitter(home, controller, {
            element: Dom.byId("plan-3D-view-splitter"),
            propertyName: visual + "PlanPaneDividerLocation",
            getGroups: (): [HTMLElement, HTMLElement] => {
                const plan = views.plan.getHTMLElement();
                const view3D = views.view3D.getHTMLElement();
                return this.view3DFirst ? [view3D, plan] : [plan, view3D];
            },
            getReserved: (): number => 0,
            moved: (): void => views.revalidate()
        });
        this.catalogSplitter = new HomeSplitter(home, controller, {
            element: Dom.byId("catalog-furniture-splitter"),
            propertyName: visual + "CatalogPaneDividerLocation",
            getGroups: (): [HTMLElement, HTMLElement] => [views.catalog.getHTMLElement(), views.furniture.getHTMLElement()],
            getReserved: (): number => 0,
            moved: (): void => {}
        });
        this.updateSplitters();
        HomeLayout.sendResize();
        window.addEventListener("resize", this.windowResized);
    }

    public dispose(): void {
        window.removeEventListener("resize", this.windowResized);
        for (const splitter of [this.columnSplitter, this.planSplitter, this.catalogSplitter]) {
            splitter.dispose();
        }
        this.container.style.removeProperty("--column-edge");
        this.container.style.removeProperty("--toolbar-bottom");
    }

    /** Places the panes again after the menu bar came or went, and tells the page. */
    public changed(): void {
        this.updateSplitters();
        this.views.revalidate();
        HomeLayout.sendResize();
    }

    /** Tells the elements in the panes that their size may have changed. */
    private static sendResize(): void {
        window.dispatchEvent(new Event("resize", { bubbles: true, cancelable: true }));
    }

    private updateSplitters(): void {
        // In a high window the style sheet puts the 3D view above the catalogue
        this.view3DFirst = this.views.catalog.getHTMLElement().getBoundingClientRect().top > this.views.view3D.getHTMLElement().getBoundingClientRect().top + 10;
        this.planSplitter.update();
        this.columnSplitter.update();
        this.catalogSplitter.update();
        if (this.updateColumnEdge()) {
            // the tool bar took another number of rows: the plan and the 3D view start elsewhere
            this.planSplitter.update();
        }
    }

    /**
     * Tells the style sheet where the left column ends and where the tool bar ends: in the Modern menu mode (the class <code>menubar-on</code> of <code>#home-pane</code>)
     * the column runs the full height, the menu bar and the tool bar start at the right side of the column's splitter (<code>--column-edge</code>) and the tool bar, narrower
     * than the window by the column, may need a second row, below which the plan and the 3D view start (<code>--toolbar-bottom</code>). Both are removed when there is no menu
     * bar.
     * @return <code>true</code> if the place of the panes below the tool bar changed
     */
    private updateColumnEdge(): boolean {
        const style = this.container.style;
        const before = style.getPropertyValue("--toolbar-bottom");
        const splitter = this.columnSplitter.getElement();
        if (this.container.classList.contains("menubar-on") && this.columnSplitter.isDisplayed()) {
            style.setProperty("--column-edge", (splitter.offsetLeft + splitter.offsetWidth) + "px");
            // the tool bar's own width changed with the edge: read its height after that
            style.setProperty("--toolbar-bottom", (this.toolBar.offsetTop + this.toolBar.offsetHeight) + "px");
        } else {
            style.removeProperty("--column-edge");
            style.removeProperty("--toolbar-bottom");
        }
        return before !== style.getPropertyValue("--toolbar-bottom");
    }

    private readonly windowResized = (): void => {
        // after the splitters' own resize listeners, which may move the column's splitter back inside the window
        window.requestAnimationFrame((): void => {
            const edge = this.container.style.getPropertyValue("--column-edge");
            const changed = this.updateColumnEdge();
            if (edge !== this.container.style.getPropertyValue("--column-edge") && JSPopupMenu.closeOpenedMenu()) {
                // the column moved with the window: the menu that was open would have stayed where the column was; wider than the window now, it may have scrolled the page sideways
                document.body.scrollLeft = 0;
                document.documentElement.scrollLeft = 0;
            }
            if (changed) {
                this.changed();
            }
        });
        if (HomeMenuBar.isTouchScreen()) {
            // The screen was turned
            this.planSplitter.getElement().removeAttribute("style");
            this.views.plan.getHTMLElement().removeAttribute("style");
            this.views.view3D.getHTMLElement().removeAttribute("style");
            this.views.revalidate();
            setTimeout((): void => this.updateSplitters(), 100);
        }
    };
}
