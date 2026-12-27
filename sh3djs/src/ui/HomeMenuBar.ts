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
 * The menu bar above the tool bar: six buttons, each with its menu, used with the mouse or with the keyboard. It is there in the Modern menu mode, on a page that has a place
 * for it and that is not used with fingers.
 */
class HomeMenuBar {
    private readonly preferences: UserPreferences;
    private readonly menus: HomeMenus;
    private entries: HomeMenuBar.Entry[] = [];

    public constructor(preferences: UserPreferences, menus: HomeMenus) {
        this.preferences = preferences;
        this.menus = menus;
    }

    private static getElement(): HTMLElement | null {
        return document.getElementById("home-pane-menubar");
    }

    /** Whether the page is used with fingers: it has a menu button and no right click. */
    public static isTouchScreen(): boolean {
        return window.matchMedia("(hover: none), (pointer: coarse)").matches;
    }

    /** Shows the bar, and answers whether it was not there before. */
    public show(): boolean {
        const bar = HomeMenuBar.getElement();
        if (bar == null || this.entries.length > 0 || HomeMenuBar.isTouchScreen()) {
            return false;
        }
        bar.setAttribute("aria-label", this.preferences.getLocalizedString("HomePane", "menuBar.accessibleName"));
        this.entries = HomeMenus.BAR_MENUS.map((name: HomeMenus.BarMenu, index: number): HomeMenuBar.Entry => this.createEntry(name, index));
        for (const entry of this.entries) {
            bar.appendChild(entry.button);
        }
        Dom.parentOf(bar).classList.add("menubar-on");
        return true;
    }

    /** Takes the bar away, and answers whether it was there. */
    public hide(): boolean {
        const bar = HomeMenuBar.getElement();
        if (bar == null || this.entries.length === 0) {
            return false;
        }
        for (const entry of this.entries) {
            if (JSPopupMenu.current === entry.menu) {
                JSPopupMenu.closeOpenedMenu();
            }
            entry.menu.dispose();
            document.body.removeChild(entry.menu.getHTMLElement());
            bar.removeChild(entry.button);
        }
        this.entries = [];
        bar.removeAttribute("aria-label");
        Dom.parentOf(bar).classList.remove("menubar-on");
        return true;
    }

    /** Returns the width the bar needs to show its six buttons, 0 without a bar. */
    public getMinWidth(): number {
        const bar = HomeMenuBar.getElement();
        if (bar == null || this.entries.length === 0) {
            return 0;
        }
        const style = window.getComputedStyle(bar);
        const gap = parseFloat(style.columnGap);
        let width = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) + (isNaN(gap) ? 0 : gap * (this.entries.length - 1));
        for (const entry of this.entries) {
            width += entry.button.offsetWidth;
        }
        return Math.ceil(width);
    }

    private createEntry(name: HomeMenus.BarMenu, index: number): HomeMenuBar.Entry {
        const button = Dom.element("button", { className: "menubar-button", id: "home-pane-menubar-button-" + index, type: "button", role: "menuitem" },
            [this.menus.getTitle(name).getText(AbstractAction.NAME)]);
        button.setAttribute("aria-haspopup", "menu");
        button.setAttribute("aria-expanded", "false");
        const menu = new JSPopupMenu(this.preferences, button, (builder: JSPopupMenu.Builder): void => this.menus.buildBarMenu(name, builder), {
            menuBar: true,
            // The menu closes in several ways (Escape, a click outside, an item, another menu): its button follows, and gets the focus back when the focus was in the menu
            onClose: (focusInside: boolean): void => {
                entry.openedByPointer = false;
                button.classList.remove("open");
                button.setAttribute("aria-expanded", "false");
                if (focusInside) {
                    button.focus();
                }
            },
            onHorizontalKey: (direction: number): void => this.open(this.neighbour(index, direction), "first")
        });
        menu.getHTMLElement().setAttribute("aria-labelledby", button.id);
        const entry: HomeMenuBar.Entry = { button, menu, openedByPointer: false };
        button.addEventListener("click", (ev: MouseEvent): void => this.clicked(ev, entry));
        button.addEventListener("keydown", (ev: KeyboardEvent): void => {
            if (!ev.altKey && !ev.ctrlKey && !ev.metaKey && this.keyPressed(ev.key, entry, index)) {
                ev.preventDefault();
                ev.stopPropagation();
            }
        });
        // While a menu of the bar is open, pointing at another button opens that one
        button.addEventListener("mouseenter", (): void => {
            const current = JSPopupMenu.current;
            if (current !== menu && this.entries.some((other: HomeMenuBar.Entry): boolean => other.menu === current)) {
                this.open(entry, null);
                entry.openedByPointer = true;
            }
        });
        button.addEventListener("mouseleave", (): void => {
            entry.openedByPointer = false;
        });
        return entry;
    }

    /** Opens a menu (the one that is open closes), at the bottom left of its button; with the keyboard, on one of its items. */
    private open(entry: HomeMenuBar.Entry, item: "first" | "last" | null): void {
        const rect = entry.button.getBoundingClientRect();
        entry.menu.show(entry.button, rect.left, rect.bottom);
        entry.button.classList.add("open");
        entry.button.setAttribute("aria-expanded", "true");
        if (item != null) {
            entry.menu.focusItem(item === "last");
        }
    }

    /** The menu next to the one at <code>index</code> (-1 the previous, 1 the next), the bar being a ring. */
    private neighbour(index: number, direction: number): HomeMenuBar.Entry {
        return this.entries[(index + direction + this.entries.length) % this.entries.length];
    }

    private clicked(ev: MouseEvent, entry: HomeMenuBar.Entry): void {
        // The click is handled here alone: the page's click closer would close the menu just opened
        ev.stopPropagation();
        if (entry.openedByPointer) {
            // Pointing at the button opened this menu a moment ago: the click that follows keeps it open
            entry.openedByPointer = false;
        } else if (JSPopupMenu.current === entry.menu) {
            JSPopupMenu.closeOpenedMenu();
        } else {
            // A click made by the keyboard (Enter, Space) has no detail: it opens the menu on its first item
            this.open(entry, ev.detail === 0 ? "first" : null);
        }
    }

    /** Answers a key pressed on a button of the bar, and whether the bar uses it. */
    private keyPressed(key: string, entry: HomeMenuBar.Entry, index: number): boolean {
        switch (key) {
            case "ArrowDown":
                this.open(entry, "first");
                return true;
            case "ArrowUp":
                this.open(entry, "last");
                return true;
            case "ArrowRight":
                this.neighbour(index, 1).button.focus();
                return true;
            case "ArrowLeft":
                this.neighbour(index, -1).button.focus();
                return true;
            default:
                return false;
        }
    }
}

namespace HomeMenuBar {
    export interface Entry {
        readonly button: HTMLButtonElement;
        readonly menu: JSPopupMenu;
        /** Set when pointing at the button opened the menu, until the click that may follow. */
        openedByPointer: boolean;
    }
}
