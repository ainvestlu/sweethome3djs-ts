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
 * The buttons of the tool bar, in groups, and the button of the application menu.
 */
class HomeToolBar {
    private readonly home: Home;
    private readonly preferences: UserPreferences;
    private readonly actions: HomeActions;
    private readonly element: HTMLElement;
    private readonly menuElement: HTMLElement | null;
    /** The button of the application menu, null on a page without one. */
    public readonly menuButton: HTMLButtonElement | null;
    /** What the page itself has in its tool bar. */
    private readonly pageChildren: Element[];
    private readonly magnetismListener: () => void;

    public constructor(home: Home, preferences: UserPreferences, actions: HomeActions) {
        this.home = home;
        this.preferences = preferences;
        this.actions = actions;
        this.menuElement = document.getElementById("application-menu-toolbar");
        this.menuButton = this.menuElement == null ? null : this.createButton(actions.get("SHOW_APPLICATION_MENU"));
        if (this.menuElement != null && this.menuButton != null) {
            this.menuElement.appendChild(HomeToolBar.createGroup([this.menuButton]));
        }
        this.element = Dom.byId("home-pane-toolbar");
        this.pageChildren = HomeToolBar.childrenOf(this.element);

        const ActionType = HomeView.ActionType;
        const files = this.getFileTypes();
        if (files.length > 0) {
            this.addGroup(files);
        }
        if (this.element.classList.contains("computer-files") && actions.find("OPEN_FROM_COMPUTER") != null) {
            // The files that go to and come from the user's computer, in their own group
            this.addGroup(["OPEN_FROM_COMPUTER", "SAVE_TO_COMPUTER", ActionType.IMPORT_TEXTURE, ActionType.IMPORT_FURNITURE, ActionType.EXPORT_TO_CSV, "EXPORT_TO_DXF"]);
        }
        this.addGroup([ActionType.VIEW_FROM_TOP, ActionType.VIEW_FROM_OBSERVER]);
        this.addGroup([ActionType.UNDO, ActionType.REDO]);
        this.addGroup([ActionType.DELETE_SELECTION, ActionType.CUT, ActionType.COPY, ActionType.PASTE]);
        this.addGroup([ActionType.ADD_HOME_FURNITURE, "JOIN_SHELLS", "TURN_SHELLS"]);
        this.addGroup(HomeActions.TOOLS.map((tool: HomeActions.Tool): HomeView.ActionType => tool.type));
        const magnetism = this.createPairButton(ActionType.DISABLE_MAGNETISM, ActionType.ENABLE_MAGNETISM, (): boolean => preferences.isMagnetismEnabled());
        this.magnetismListener = magnetism.update;
        preferences.addPropertyChangeListener("MAGNETISM_ENABLED", magnetism.update);
        const lock = this.createPairButton(ActionType.UNLOCK_BASE_PLAN, ActionType.LOCK_BASE_PLAN, (): boolean => home.isBasePlanLocked());
        home.addPropertyChangeListener("BASE_PLAN_LOCKED", lock.update);
        this.addButtons([magnetism.button, lock.button, this.createTypeButton(ActionType.FLIP_HORIZONTALLY), this.createTypeButton(ActionType.FLIP_VERTICALLY)]);
        this.addGroup([ActionType.INCREASE_TEXT_SIZE, ActionType.DECREASE_TEXT_SIZE, ActionType.TOGGLE_BOLD_STYLE, ActionType.TOGGLE_ITALIC_STYLE]);
        this.addGroup([ActionType.ZOOM_IN, ActionType.ZOOM_OUT]);
        if (!this.isMenuUsed()) {
            this.addGroup([ActionType.ABOUT]);
        }
        this.addGroup([ActionType.PREFERENCES]);
    }

    /** Whether the menu of the menu button replaces the right-click menus: on a touch screen. */
    public isMenuUsed(): boolean {
        return this.menuButton != null && HomeMenuBar.isTouchScreen();
    }

    /** Returns the actions on files the page asks for, with the classes of its tool bar. */
    public getFileTypes(): HomeView.ActionType[] {
        const files: [string, HomeView.ActionType][] = [["new-home", HomeView.ActionType.NEW_HOME], ["open", HomeView.ActionType.OPEN], ["save", HomeView.ActionType.SAVE],
            ["save-as", HomeView.ActionType.SAVE_AS]];
        return files.filter((file: [string, HomeView.ActionType]): boolean => this.element.classList.contains(file[0]))
            .map((file: [string, HomeView.ActionType]): HomeView.ActionType => file[1]);
    }

    public getElement(): HTMLElement {
        return this.element;
    }

    public dispose(): void {
        this.preferences.removePropertyChangeListener("MAGNETISM_ENABLED", this.magnetismListener);
        if (this.menuElement != null) {
            Dom.clear(this.menuElement);
        }
        for (const child of HomeToolBar.childrenOf(this.element)) {
            if (this.pageChildren.indexOf(child) < 0) {
                this.element.removeChild(child);
            }
        }
    }

    private static childrenOf(element: Element): Element[] {
        const children: Element[] = [];
        for (let i = 0; i < element.children.length; i++) {
            children.push(element.children[i]);
        }
        return children;
    }

    private static createGroup(buttons: HTMLButtonElement[]): HTMLElement {
        return Dom.element("span", { className: "toolbar-button-group" }, buttons);
    }

    private addButtons(buttons: HTMLButtonElement[]): void {
        this.element.appendChild(HomeToolBar.createGroup(buttons));
    }

    private addGroup(types: HomeActions.Type[]): void {
        this.addButtons(types.map((type: HomeActions.Type): HTMLButtonElement => this.createTypeButton(type)));
    }

    /** Returns the button of <code>type</code>: one that stays pressed for an action that is on or off, and one a narrow window leaves out for an optional action. */
    private createTypeButton(type: HomeActions.Type): HTMLButtonElement {
        const ActionType = HomeView.ActionType;
        const action = this.actions.get(type);
        const button = this.createButton(action);
        if ([ActionType.CUT, ActionType.ADD_HOME_FURNITURE, ActionType.PAN, ActionType.ZOOM_IN, ActionType.ZOOM_OUT].some((optional: HomeView.ActionType): boolean => optional === type)) {
            button.classList.add("toolbar-optional");
        }
        if (action.isInGroup() || type === ActionType.TOGGLE_BOLD_STYLE || type === ActionType.TOGGLE_ITALIC_STYLE) {
            HomeToolBar.makeToggle(button, action);
        }
        return button;
    }

    private static makeToggle(button: HTMLButtonElement, action: HomeAction): void {
        const update = (): void => {
            if (action.isSelected()) {
                button.classList.add("selected");
            } else {
                button.classList.remove("selected");
            }
        };
        update();
        action.addPropertyChangeListener((ev: PropertyChangeEvent): void => {
            if (ev.getPropertyName() === AbstractAction.SELECTED_KEY) {
                update();
            }
        });
        button.addEventListener("click", (): void => action.setSelected(action.isInGroup() || !action.isSelected()));
    }

    private createButton(action: HomeAction): HTMLButtonElement {
        const button = this.createEmptyButton(action);
        HomeToolBar.showAction(button, action);
        button.addEventListener("click", (ev: MouseEvent): void => {
            action.actionPerformed(ev);
        });
        return button;
    }

    /** Returns a button that shows and runs <code>on</code> while <code>isOn</code> answers true and <code>off</code> otherwise. */
    private createPairButton(on: HomeView.ActionType, off: HomeView.ActionType, isOn: () => boolean): HomeToolBar.PairButton {
        const current = (): HomeAction => this.actions.get(isOn() ? on : off);
        const button = this.createEmptyButton(current());
        const update = (): void => HomeToolBar.showAction(button, current());
        update();
        button.addEventListener("click", (ev: MouseEvent): void => {
            current().actionPerformed(ev);
        });
        return { button, update };
    }

    private createEmptyButton(action: HomeAction): HTMLButtonElement {
        const button = Dom.element("button", { className: action.isInGroup() ? "toolbar-button toggle" : "toolbar-button",
            id: "toolbar-button-" + action.getText(ResourceAction.RESOURCE_PREFIX), tabIndex: -1 });
        button.disabled = !action.isEnabled();
        button.hidden = action.getValue(ResourceAction.VISIBLE) === false;
        action.addPropertyChangeListener((ev: PropertyChangeEvent): void => {
            if (ev.getPropertyName() === "enabled") {
                button.disabled = !action.isEnabled();
            } else if (ev.getPropertyName() === ResourceAction.VISIBLE) {
                button.hidden = !action.isVisible();
            } else if (ev.getPropertyName() === AbstractAction.SHORT_DESCRIPTION) {
                button.title = action.getText(AbstractAction.SHORT_DESCRIPTION);
            }
        });
        return button;
    }

    private static showAction(button: HTMLButtonElement, action: HomeAction): void {
        button.style.backgroundImage = "url('" + action.getURL(AbstractAction.SMALL_ICON) + "')";
        button.style.backgroundPosition = "center";
        button.style.backgroundRepeat = "no-repeat";
        const description = action.getText(AbstractAction.SHORT_DESCRIPTION);
        if (description !== "") {
            button.title = description;
        }
    }
}

namespace HomeToolBar {
    export interface PairButton {
        readonly button: HTMLButtonElement;
        readonly update: () => void;
    }
}
