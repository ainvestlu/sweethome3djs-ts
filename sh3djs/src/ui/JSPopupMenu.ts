/*
 * Converted from Sweet Home 3D JS 7.5.2's toolkit.js (JSPopupMenu) on 2026-12-24, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * toolkit.js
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
 * Class handling context menus and the menus of the menu bar. What it decides without the DOM (the separators, the item an arrow reaches, where a menu is placed,
 * how a shortcut is written) is <code>PopupMenuModel</code>'s.
 * @author Louis Grignon
 * @author Renaud Pawlak
 */
class JSPopupMenu extends JSComponent {
    /** The menu that is open, if any (a holder: a static field is never reassigned). */
    private static readonly opened: { menu: JSPopupMenu | null } = { menu: null };

    private readonly build: (builder: JSPopupMenu.Builder, sourceElement: HTMLElement) => void;
    private readonly options: JSPopupMenu.Options;
    private readonly menuBar: boolean;
    private menuItemListeners: (() => void)[] = [];

    /**
     * @param preferences the current user preferences
     * @param sourceElements context menu will show when right click on this element. Cannot be null for the root node
     * @param build function called with a builder, and with the source element (which was right clicked, to show this menu)
     * @param options
     *    - menuBar: true for a menu of the menu bar (the Modern menu mode): it is not shown by a right click but by <code>show</code>,
     *      it draws the disabled actions greyed (choosing one does nothing) with the shortcut of each action, its items have the ARIA roles of a menu
     *      and it answers the arrow, Home, End, Enter, Space and Tab keys,
     *    - onClose: called each time the menu closes (whatever the reason), with true when the keyboard focus was in the menu,
     *    - onHorizontalKey: called with -1 or +1 when the left or right arrow is pressed in the menu and no sub menu takes it.
     */
    public constructor(preferences: UserPreferences, sourceElements: HTMLElement | HTMLElement[], build: (builder: JSPopupMenu.Builder, sourceElement: HTMLElement) => void,
                       options?: JSPopupMenu.Options) {
        super(preferences, null);
        if (sourceElements == null || Array.isArray(sourceElements) && sourceElements.length === 0) {
            throw new IllegalArgumentError("Cannot register a context menu on an empty list of elements");
        }
        this.build = build;
        this.options = options !== undefined ? options : {};
        this.menuBar = this.options.menuBar === true;
        this.getHTMLElement().classList.add("popup-menu");
        if (this.menuBar) {
            this.getHTMLElement().classList.add("menu-bar");
        }

        document.body.appendChild(this.getHTMLElement());

        if (this.menuBar) {
            // The browser's own menu stays away from the buttons of the menu bar; the menu is shown by show()
            this.registerEventListener(sourceElements, "contextmenu", (ev: Event): void => ev.preventDefault());
            this.registerEventListener(this.getHTMLElement(), "keydown", (ev: Event): void => {
                if (ev instanceof KeyboardEvent) {
                    this.keyDown(ev);
                }
            });
        } else {
            this.registerEventListener(sourceElements, "contextmenu", (ev: Event): void => {
                ev.preventDefault();
                if (JSPopupMenu.current != null) {
                    JSPopupMenu.current.close();
                }
                if (ev instanceof MouseEvent && ev.currentTarget instanceof HTMLElement) {
                    this.showSourceElement(ev.currentTarget, ev.clientX, ev.clientY);
                }
            });
        }
    }

    /** The menu that is open, if any. */
    public static get current(): JSPopupMenu | null {
        return JSPopupMenu.opened.menu;
    }

    /**
     * Closes currently displayed context menu if any.
     * @return <code>true</code> if a menu was open
     */
    public static closeOpenedMenu(): boolean {
        if (JSPopupMenu.current != null) {
            JSPopupMenu.current.close();
            return true;
        }
        return false;
    }

    /**
     * Shows this menu with its top left corner at the given point of the window, after closing the menu that is open if any.
     * @param sourceElement the element this menu belongs to
     */
    public show(sourceElement: HTMLElement, x: number, y: number): void {
        if (JSPopupMenu.current != null) {
            JSPopupMenu.current.close();
        }
        this.showSourceElement(sourceElement, x, y);
    }

    private showSourceElement(sourceElement: HTMLElement, x: number, y: number): void {
        this.menuItemListeners = [];

        const builder = new JSPopupMenu.Builder(this.menuBar);
        this.build(builder, sourceElement);

        const menuElement = this.createMenuElement(PopupMenuModel.visibleItems(builder.items), 1000);
        const root = this.getHTMLElement();
        root.appendChild(menuElement);

        // Accept focus
        root.setAttribute("tabindex", "1000");
        root.style.outline = "none";
        root.style.outlineWidth = "0";

        // Temporarily use hidden visibility to get element's height
        root.style.visibility = "hidden";
        root.classList.add("visible");

        // Adjust top/left and display
        const placement = PopupMenuModel.menuPlacement({ x, y }, { width: menuElement.clientWidth, height: menuElement.clientHeight },
            { width: window.innerWidth, height: window.innerHeight }, this.menuBar);
        if (placement.maxHeight != null) {
            // A menu of the bar hangs under its button, whatever its height: a menu that does not fit scrolls (it never covers the bar)
            root.style.maxHeight = placement.maxHeight + "px";
        }

        root.style.visibility = "visible";
        root.style.left = placement.left + "px";
        root.style.top = placement.top + "px";
        // Request focus to receive esc key press
        root.focus();

        JSPopupMenu.opened.menu = this;
    }

    /**
     * @param items the entries of the menu
     * @param zIndex the stacking order of the menu
     * @return menu root html element (`<ul>`)
     */
    private createMenuElement(items: JSPopupMenu.Entry[], zIndex: number): HTMLElement {
        const menuElement = document.createElement("ul");
        menuElement.classList.add("items");
        menuElement.style.zIndex = String(zIndex);
        if (this.menuBar) {
            menuElement.setAttribute("role", "menu");
        }
        menuElement.addEventListener("contextmenu", (ev: Event): void => ev.preventDefault());

        const backElement = document.createElement("li");
        backElement.classList.add("item");
        backElement.classList.add("back");
        backElement.textContent = "\u00d7";
        if (this.menuBar) {
            backElement.setAttribute("aria-hidden", "true");
        }
        this.registerMenuListener(backElement, "click", (ev: Event): void => {
            const parent = menuElement.parentElement;
            const isRootMenu = parent == null || parent.tagName.toLowerCase() !== "li";
            if (isRootMenu) {
                JSPopupMenu.closeOpenedMenu();
            } else {
                menuElement.classList.remove("visible");
                ev.stopPropagation();
            }
        });
        menuElement.appendChild(backElement);

        for (const item of items) {
            const itemElement = document.createElement("li");
            if (item.separator === true) {
                itemElement.classList.add("separator");
                if (this.menuBar) {
                    itemElement.setAttribute("role", "separator");
                }
            } else {
                this.initMenuItemElement(itemElement, item, zIndex);
            }
            menuElement.appendChild(itemElement);
        }

        return menuElement;
    }

    /**
     * Initializes a menu item element for the given item descriptor (model).
     * @param itemElement
     * @param item an item from <code>JSPopupMenu.Builder.items</code>
     * @param zIndex current menu z-index
     */
    private initMenuItemElement(itemElement: HTMLElement, item: JSPopupMenu.Item, zIndex: number): void {
        let itemIconElement: HTMLElement = document.createElement("img");
        if (item.iconPath != null && itemIconElement instanceof HTMLImageElement) {
            itemIconElement.src = item.iconPath;
            itemIconElement.classList.add("visible");
        }

        if (item.mode !== undefined) {
            itemElement.classList.add("checkable");
            if (item.selected === true) {
                itemElement.classList.add("selected");
            }
            if (item.iconPath == null) {
                itemIconElement = document.createElement("span");
                itemIconElement.textContent = item.selected === true ? "\u2713" : "\u00a0";
                itemIconElement.classList.add("visible");
            }
        }

        const itemLabelElement = document.createElement("span");
        itemLabelElement.textContent = JSComponent.substituteWithLocale(this.getUserPreferences(), item.label);
        itemElement.classList.add("item");
        itemIconElement.classList.add("icon");
        itemElement.appendChild(itemIconElement);
        itemElement.appendChild(itemLabelElement);
        if (this.menuBar) {
            this.initMenuBarItemElement(itemElement, itemIconElement, item);
        }
        if (item.subItems !== undefined) {
            itemElement.classList.add("sub-menu");

            const subMenuElement = this.createMenuElement(item.subItems, zIndex + 1);
            if (item.disabled === true) {
                // A disabled sub menu is drawn greyed and does not open
                itemElement.appendChild(subMenuElement);
                return;
            }
            this.registerMenuListener(itemElement, "click", (): void => subMenuElement.classList.add("visible"));
            this.registerMenuListener(itemElement, "mouseover", (): void => {
                const itemRect = itemElement.getBoundingClientRect();
                subMenuElement.style.position = "fixed";
                // In the menu bar the size counts the borders (clientHeight leaves them out: a sub menu overflowed the window by 2 px)
                const subMenuRect = subMenuElement.getBoundingClientRect();
                const position = PopupMenuModel.subMenuPosition({ right: itemRect.left + itemElement.clientWidth, top: itemRect.top },
                    this.menuBar ? { width: subMenuRect.width, height: subMenuRect.height } : { width: subMenuElement.clientWidth, height: subMenuElement.clientHeight },
                    { width: window.innerWidth, height: window.innerHeight });
                // (the right-click menus have always given these two as numbers, which a style ignores: they stay as they are)
                const unit = this.menuBar ? "px" : "";
                subMenuElement.style.left = position.x + unit;
                subMenuElement.style.top = position.y + unit;
            });

            itemElement.appendChild(subMenuElement);
        }

        const itemSelectedListener = item.itemSelectedListener;
        if (itemSelectedListener !== undefined && item.disabled !== true) {
            const listener = (): void => {
                this.close();
                setTimeout((): void => itemSelectedListener(), 50);
            };
            itemElement.addEventListener("click", listener);
            itemElement.addEventListener("mouseup", listener);
            this.menuItemListeners.push((): void => {
                itemElement.removeEventListener("click", listener);
                itemElement.removeEventListener("mouseup", listener);
            });
        }
    }

    /**
     * Adds a listener that lasts until the menu closes: <code>close()</code> removes it (the menu's items are built again at each opening).
     */
    private registerMenuListener(element: HTMLElement, eventName: string, listener: (ev: Event) => void): void {
        element.addEventListener(eventName, listener, false);
        this.menuItemListeners.push((): void => element.removeEventListener(eventName, listener, false));
    }

    /**
     * Closes the context menu.
     */
    public close(): void {
        const root = this.getHTMLElement();
        const focusInside = JSComponent.isElementContained(document.activeElement, root);
        root.removeAttribute("tabindex");
        root.classList.remove("visible");
        JSPopupMenu.opened.menu = null;

        for (const removeListener of this.menuItemListeners) {
            removeListener();
        }

        this.menuItemListeners = [];
        Dom.clear(root);
        if (this.options.onClose !== undefined) {
            this.options.onClose(focusInside);
        }
    }

    /**
     * Gives an item of a menu of the menu bar its ARIA role and state, makes it reachable by the keyboard and adds the shortcut of its action.
     */
    private initMenuBarItemElement(itemElement: HTMLElement, itemIconElement: HTMLElement, item: JSPopupMenu.Item): void {
        let role = "menuitem";
        if (item.mode === "radiobutton") {
            role = "menuitemradio";
        } else if (item.mode === "checkbox") {
            role = "menuitemcheckbox";
        }
        itemElement.setAttribute("role", role);
        itemElement.setAttribute("tabindex", "-1");
        if (item.mode !== undefined) {
            itemElement.setAttribute("aria-checked", item.selected === true ? "true" : "false");
        }
        if (item.disabled === true) {
            itemElement.classList.add("disabled");
            itemElement.setAttribute("aria-disabled", "true");
        }
        if (item.subItems !== undefined) {
            itemElement.setAttribute("aria-haspopup", "menu");
        }
        if (itemIconElement.tagName.toLowerCase() === "img") {
            itemIconElement.setAttribute("alt", "");
        } else {
            itemIconElement.setAttribute("aria-hidden", "true");
        }
        if (item.actionName !== undefined) {
            itemElement.setAttribute("data-action", item.actionName);
        }
        if (item.shortcut != null) {
            const shortcutElement = document.createElement("span");
            shortcutElement.classList.add("shortcut");
            shortcutElement.textContent = item.shortcut;
            // The shortcut is the item's ARIA key shortcut, not a part of its name
            shortcutElement.setAttribute("aria-hidden", "true");
            itemElement.setAttribute("aria-keyshortcuts", PopupMenuModel.ariaShortcut(item.shortcut));
            itemElement.appendChild(shortcutElement);
        }
    }

    /**
     * Returns the items (not the separators nor the back item) of the menu list <code>listElement</code>.
     * @param listElement a <code>ul</code> of this menu
     */
    private getListItems(listElement: Element): HTMLElement[] {
        const items: HTMLElement[] = [];
        for (let i = 0; i < listElement.children.length; i++) {
            const child = listElement.children[i];
            if (child instanceof HTMLElement && child.classList.contains("item") && !child.classList.contains("back")) {
                items.push(child);
            }
        }
        return items;
    }

    /**
     * Gives the keyboard focus to the first enabled item of the menu (the first item when none is enabled), or to the last one.
     * @param last true to give it to the last enabled item
     */
    public focusItem(last?: boolean): void {
        const listElement = this.getHTMLElement().querySelector("ul.items");
        if (listElement == null) {
            return;
        }
        const entries: HTMLElement[] = [];
        for (let i = 0; i < listElement.children.length; i++) {
            const child = listElement.children[i];
            if (child instanceof HTMLElement && !child.classList.contains("back")) {
                entries.push(child);
            }
        }
        const reached = PopupMenuModel.nextEnabled(entries.map((entry: HTMLElement): PopupMenuModel.Item => ({
            separator: entry.classList.contains("separator"), disabled: entry.classList.contains("disabled") })),
            last === true ? entries.length : -1, last === true ? -1 : 1);
        if (reached >= 0) {
            entries[reached].focus();
        } else {
            const items = this.getListItems(listElement);
            if (items.length > 0) {
                items[last === true ? items.length - 1 : 0].focus();
            }
        }
    }

    /**
     * Handles the keys of a menu of the menu bar: the arrows move between the items, open and close the sub menus or ask the bar for the next
     * or previous menu; Home and End go to the first and last items; Enter and Space choose the focused item (a disabled one does nothing);
     * Tab closes the menu. Escape is the page's own, for every menu.
     */
    private keyDown(ev: KeyboardEvent): void {
        if (ev.altKey || ev.ctrlKey || ev.metaKey) {
            return;
        }
        const rootElement = this.getHTMLElement();
        const active = document.activeElement;
        const activeItem = active instanceof HTMLElement && active.classList.contains("item") && rootElement.contains(active) ? active : null;
        const listElement = activeItem != null ? activeItem.parentElement : rootElement.querySelector("ul.items");
        if (listElement == null) {
            return;
        }
        const isRootList = listElement.parentElement === rootElement;
        const items = this.getListItems(listElement);
        const index = activeItem != null ? items.indexOf(activeItem) : -1;
        let handled = true;
        switch (ev.key) {
            case "ArrowDown":
                if (items.length > 0) {
                    items[PopupMenuModel.wrap(items.length, index, 1)].focus();
                }
                break;
            case "ArrowUp":
                if (items.length > 0) {
                    items[PopupMenuModel.wrap(items.length, index, -1)].focus();
                }
                break;
            case "Home":
                if (items.length > 0) {
                    items[0].focus();
                }
                break;
            case "End":
                if (items.length > 0) {
                    items[items.length - 1].focus();
                }
                break;
            case "ArrowRight":
                if (activeItem != null && activeItem.classList.contains("sub-menu")) {
                    this.openSubMenu(activeItem);
                } else if (this.options.onHorizontalKey !== undefined) {
                    this.options.onHorizontalKey(1);
                }
                break;
            case "ArrowLeft":
                if (!isRootList) {
                    listElement.classList.remove("visible");
                    if (listElement.parentElement instanceof HTMLElement) {
                        listElement.parentElement.focus();
                    }
                } else if (this.options.onHorizontalKey !== undefined) {
                    this.options.onHorizontalKey(-1);
                }
                break;
            case "Enter":
            case " ":
                if (activeItem != null) {
                    if (activeItem.classList.contains("sub-menu")) {
                        this.openSubMenu(activeItem);
                    } else {
                        // A disabled item has no listener: the click does nothing
                        activeItem.click();
                    }
                }
                break;
            case "Tab":
                JSPopupMenu.closeOpenedMenu();
                break;
            default:
                handled = false;
        }
        if (handled) {
            // The page's own key handling (the arrows move the selection of the plan) must not see them
            ev.preventDefault();
            ev.stopPropagation();
        }
    }

    /**
     * Opens the sub menu of <code>itemElement</code> and gives the focus to its first item. A disabled sub menu does not open.
     */
    private openSubMenu(itemElement: HTMLElement): void {
        if (!itemElement.classList.contains("disabled")) {
            itemElement.click();
            itemElement.dispatchEvent(new MouseEvent("mouseover"));
            const subMenu = itemElement.querySelector(":scope > ul.items");
            const subItems = subMenu != null ? this.getListItems(subMenu) : [];
            if (subItems.length > 0) {
                subItems[0].focus();
            }
        }
    }
}

namespace JSPopupMenu {
    /** What a menu of the menu bar adds to a context menu: see the constructor. */
    export interface Options {
        menuBar?: boolean;
        onClose?: (focusInside: boolean) => void;
        onHorizontalKey?: (direction: number) => void;
    }

    /** A separator of a menu. */
    export interface Separator extends PopupMenuModel.Item {
        readonly separator: true;
    }

    /** An item of a menu: what the menu shows of it and does when it is chosen. The page's menu bar code names its action (<code>actionName</code>) and turns it into a check box. */
    export interface Item extends PopupMenuModel.Item {
        readonly separator?: false;
        label: string;
        iconPath?: string | null;
        itemSelectedListener?: () => void;
        selected?: boolean;
        mode?: "radiobutton" | "checkbox";
        /** An item drawn greyed that does nothing (menu bar only). */
        disabled?: boolean;
        /** The text of the item's key stroke (menu bar only). */
        shortcut?: string;
        subItems?: Entry[];
        actionName?: string;
    }

    export type Entry = Item | Separator;

    /**
     * Builds items of a context menu which is about to be shown.
     */
    export class Builder {
        public readonly items: Entry[] = [];
        /** true for a menu of the menu bar: disabled actions are drawn greyed instead of left out, with their shortcut */
        public readonly menuBar: boolean;

        public constructor(menuBar: boolean) {
            this.menuBar = menuBar;
        }

        /**
         * Add a checkable item
         */
        public addCheckBoxItem(label: string, itemSelectedListener?: () => void, checked?: boolean): void {
            this.addNewMenuItem(label, undefined, itemSelectedListener, checked === true, "checkbox");
        }

        /**
         * Add a radio button item
         */
        public addRadioButtonItem(label: string, itemSelectedListener?: () => void, checked?: boolean): void {
            this.addNewMenuItem(label, undefined, itemSelectedListener, checked === true, "radiobutton");
        }

        /**
         * Adds an item to this menu using either a ResourceAction, or a label and a callback:
         * 1) builder.addMenuItem(pane.getAction(MyPane.ActionType.MY_ACTION))
         * 2) builder.addMenuItem("myitem", function() { console.log('my item clicked') })
         */
        public addMenuItem(action: ResourceAction): Builder;
        public addMenuItem(label: string, itemSelectedListener: () => void): Builder;
        public addMenuItem(actionOrLabel: ResourceAction | string, itemSelectedListener?: () => void): Builder {
            if (typeof actionOrLabel === "string") {
                this.addNewMenuItem(actionOrLabel, null, itemSelectedListener, undefined, undefined, false, null);
                return this;
            }
            const action = actionOrLabel;
            // Do no show item if action is disabled, except in the menu bar, which draws it greyed
            if (action.getValue(ResourceAction.VISIBLE) === false || !action.isEnabled() && !this.menuBar) {
                return this;
            }
            // Defined only for a toggle action that says whether it is selected
            let selected: boolean | undefined = undefined;
            let mode: "radiobutton" | undefined = undefined;
            if (action.getValue(ResourceAction.TOGGLE_BUTTON_GROUP)) {
                const value = action.getValue(AbstractAction.SELECTED_KEY);
                if (value !== undefined) {
                    selected = value === true;
                    mode = "radiobutton";
                }
            }
            this.addNewMenuItem(Builder.labelOf(action), action.getURL(AbstractAction.SMALL_ICON), (): void => {
                    // The action may have been disabled since the menu was built (a shortcut, a selection change while the menu stayed open)
                    if (action.isEnabled()) {
                        action.actionPerformed();
                    }
                }, selected, mode, !action.isEnabled(), this.menuBar ? PopupMenuModel.formatShortcut(action.getValue(AbstractAction.ACCELERATOR_KEY)) : null);
            return this;
        }

        private static labelOf(action: ResourceAction): string {
            const label = action.getValue(ResourceAction.POPUP) || action.getValue(AbstractAction.NAME);
            return typeof label === "string" ? label : "";
        }

        private addNewMenuItem(label: string, iconPath?: string | null, itemSelectedListener?: () => void, selected?: boolean, mode?: "radiobutton" | "checkbox",
                               disabled?: boolean, shortcut?: string | null): void {
            const item: Item = { label, iconPath, itemSelectedListener, selected, mode };
            if (disabled === true) {
                item.disabled = true;
            }
            if (shortcut != null) {
                item.shortcut = shortcut;
            }
            this.items.push(item);
        }

        /**
         * Adds a sub menu to this menu.
         */
        public addSubMenu(action: ResourceAction, buildSubMenu: (builder: Builder) => void): Builder {
            // Do no show item if action is disabled, except in the menu bar, which draws it greyed
            if (action.isEnabled() || this.menuBar) {
                const subMenuBuilder = new Builder(this.menuBar);
                buildSubMenu(subMenuBuilder);
                const subItems = subMenuBuilder.items;
                if (subItems.length > 0 || this.menuBar) {
                    const item: Item = { label: Builder.labelOf(action), iconPath: action.getURL(AbstractAction.SMALL_ICON), subItems };
                    if (!action.isEnabled() || subItems.every((subItem: Entry): boolean => subItem.disabled === true || subItem.separator === true)) {
                        // Nothing in a sub menu of the menu bar can be chosen: it is drawn greyed
                        item.disabled = true;
                    }
                    this.items.push(item);
                }
            }
            return this;
        }

        /**
         * Adds a separator after previous items.
         * Does nothing if there are no items yet or if the latest added item is already a separator.
         */
        public addSeparator(): Builder {
            if (PopupMenuModel.canAddSeparator(this.items)) {
                this.items.push({ separator: true });
            }
            return this;
        }
    }
}
